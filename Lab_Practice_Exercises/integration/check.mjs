// From repository root, after packaging backend and copying broker dependencies.
import { spawn, execFileSync } from "node:child_process";
import { writeFileSync, createWriteStream, mkdirSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { readFileSync } from "node:fs";
const java = process.env.JAVA_HOME
  ? resolve(
      process.env.JAVA_HOME,
      "bin",
      process.platform === "win32" ? "java.exe" : "java",
    )
  : "java";
const key = () => randomBytes(32).toString("hex");
const env = {
  ...process.env,
  JWT_SECRET: key(),
  ADMIN_PASSWORD: key(),
  DB_URL: "jdbc:h2:mem:demo",
  DB_PASSWORD: key(),
};
const processes = [];
const folder = resolve("integration/target/run-" + Date.now()).replaceAll(
  "\\",
  "/",
);
mkdirSync(folder, { recursive: true });
const config = folder + "/server.properties";
writeFileSync(
  config,
  `process.roles=broker,controller
node.id=1
controller.quorum.voters=1@127.0.0.1:19093
listeners=PLAINTEXT://127.0.0.1:19092,CONTROLLER://127.0.0.1:19093
advertised.listeners=PLAINTEXT://127.0.0.1:19092
controller.listener.names=CONTROLLER
listener.security.protocol.map=PLAINTEXT:PLAINTEXT,CONTROLLER:PLAINTEXT
log.dirs=${folder}/data
offsets.topic.replication.factor=1
transaction.state.log.replication.factor=1
transaction.state.log.min.isr=1
group.initial.rebalance.delay.ms=0
`,
);
const cp = ["-cp", "integration/target/dependency/*"];
execFileSync(
  java,
  [
    ...cp,
    "kafka.tools.StorageTool",
    "format",
    "-t",
    randomBytes(16).toString("base64url").replace(/^-/, "A"),
    "-c",
    config,
  ],
  { windowsHide: true, stdio: "inherit" },
);
function run(name, args) {
  const log = createWriteStream(folder + "/" + name + ".log");
  const child = spawn(
    java,
    [
      "-Xmx320m",
      "-XX:TieredStopAtLevel=1",
      "-XX:ActiveProcessorCount=2",
      ...args,
    ],
    { env, windowsHide: true },
  );
  child.stdout.pipe(log, { end: false });
  child.stderr.pipe(log, { end: false });
  child.on("close", () => log.end());
  processes.push(child);
  return child;
}
function app(n, suffix = "") {
  return run(n + suffix, [
    "-jar",
    "backend/" + n + "/target/" + n + "-1.0.jar",
    "--server.address=127.0.0.1",
    "--server.port=" + ports[n],
    "--spring.kafka.bootstrap-servers=127.0.0.1:19092",
    "--eureka.client.service-url.defaultZone=http://127.0.0.1:18761/eureka/",
    "--eureka.client.registry-fetch-interval-seconds=3",
    "--eureka.server.response-cache-update-interval-ms=3000",
    "--eureka.instance.hostname=127.0.0.1",
    "--eureka.instance.lease-renewal-interval-in-seconds=5",
  ]);
}
const ports = {
  "eureka-server": 18761,
  "api-gateway": 18080,
  "student-service": 18081,
  "course-service": 18082,
  "marks-service": 18083,
};
const url = (port) => "http://127.0.0.1:" + port;
const base = url(18080) + "/api/";
async function until(title, check, seconds = 180) {
  const end = Date.now() + seconds * 1000;
  while (Date.now() < end) {
    try {
      if (await check()) {
        console.log("PASS", title);
        return;
      }
    } catch {}
    await sleep(1500);
  }
  throw Error("Timed out: " + title + " See " + folder);
}
try {
  console.log(folder);
  run("broker", [...cp, "kafka.Kafka", config]);
  app("eureka-server");
  await until("Eureka", async () => (await fetch(url(18761))).ok);
  let course = app("course-service");
  app("marks-service");
  app("student-service");
  app("api-gateway");
  for (let port of [18081, 18082, 18083]) {
    await until(
      "OpenAPI " + port,
      async () =>
        Object.keys(
          (await (await fetch(url(port) + "/v3/api-docs")).json()).paths,
        ).length >= 2,
      240,
    );
  }
  for (let name of ["students", "courses", "marks"])
    await until(
      "Gateway " + name,
      async () => (await fetch(base + name)).status === 401,
    );
  const values = { base: base.slice(0, -1), password: env.ADMIN_PASSWORD };
  const sub = (s) => s.replace(/{{(\w+)}}/g, (_, k) => values[k]);
  const get = async (path) =>
    fetch(base + path, {
      headers: { Authorization: "Bearer " + values.token },
    });
  const collection = JSON.parse(
    readFileSync("documentation/Campus.postman_collection.json"),
  );
  for (const item of collection.item) {
    let { method, url: address, header, body } = item.request;
    const response = await fetch(sub(address), {
      method,
      headers: Object.fromEntries(header.map((h) => [h.key, sub(h.value)])),
      body: body ? sub(body.raw) : undefined,
    });
    const test = item.event[0].script.exec;
    const content = await response.text();
    assert.equal(
      response.status,
      Number(test[0].match(/HTTP (\d+)/)[1]),
      item.name + " " + content.slice(0, 160),
    );
    if (test[1]) {
      const field = test[1].split("'")[1];
      values[field] = JSON.parse(content)[field];
    }
    console.log("PASS", item.name);
  }
  await until(
    "Kafka registration",
    async () =>
      (await (await get("marks/notifications")).json()).includes(
        "Student registered #" + values.studentId,
      ),
    50,
  );
  await until(
    "Feign",
    async () => Array.isArray(await (await get("students/catalog")).json()),
    60,
  );
  const state = async () => (await get("students/circuit")).text();
  assert.equal(await state(), "CLOSED");
  course.kill();
  await sleep(1500);
  for (let i = 0; i < 5; i++) {
    let result = await (await get("students/catalog")).json();
    assert(result.message);
    if (result.state === "OPEN") break;
  }
  assert.equal(await state(), "OPEN");
  console.log("PASS fallback OPEN");
  app("course-service", "-restart");
  await until("HALF_OPEN", async () => (await state()) === "HALF_OPEN", 30);
  await until(
    "CLOSED",
    async () => {
      await get("students/catalog");
      return (await state()) === "CLOSED";
    },
    120,
  );
} finally {
  for (const child of processes.reverse()) child.kill();
}

