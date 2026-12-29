// Run after npm run build. Starts a temporary in-memory database.
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";
const secret = () => randomBytes(32).toString("hex");
const password = secret();
const backend = spawn(
  process.env.JAVA_HOME ? process.env.JAVA_HOME + "/bin/java" : "java",
  [
    "-jar",
    "../backend/monolith/target/monolith-1.0.jar",
    "--server.port=18090",
    "--server.address=127.0.0.1",
  ],
  {
    env: {
      ...process.env,
      DB_URL: "jdbc:h2:mem:demo",
      DB_PASSWORD: "",
      JWT_SECRET: secret(),
      ADMIN_PASSWORD: password,
      STUDENT_PASSWORD: "demo-read",
    },
    stdio: "inherit",
    windowsHide: true,
  },
);
let browser;
const base = "http://127.0.0.1:18090";
let dir = "react/dist";
const server = createServer(async (req, res) => {
  try {
    let url = req.url.split("?")[0];
    if (url.startsWith("/api/")) {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const r = await fetch(base + req.url.slice(4), {
        method: req.method,
        headers: {
          "Content-Type": "application/json",
          Authorization: req.headers.authorization || "",
        },
        body: chunks.length ? Buffer.concat(chunks) : undefined,
      });
      res.writeHead(r.status, {
        "Content-Type": r.headers.get("content-type") || "text/plain",
      });
      return res.end(await r.text());
    }
    if (!/^\/(?:assets\/)?[\w-]+\.(js|css)$/.test(url)) url = "/index.html";
    res.setHeader(
      "Content-Type",
      url.endsWith(".js")
        ? "application/javascript"
        : url.endsWith(".css")
          ? "text/css"
          : "text/html",
    );
    res.end(await readFile(dir + url));
  } catch (e) {
    res.writeHead(502);
    res.end(String(e));
  }
});
try {
  for (let i = 0; i < 90; i++) {
    if (backend.exitCode !== null) throw Error("Server stopped");
    try {
      if ((await fetch(base + "/students")).status === 401) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  const post = async (path, body, token) =>
    fetch(base + path, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      body: JSON.stringify(body),
    });
  const student = (
    await (
      await post("/students/login", {
        username: "Student",
        password: "demo-read",
      })
    ).json()
  ).token;
  assert.equal((await post("/students", {}, student)).status, 403);
  const admin = (
    await (
      await post("/students/login", { username: "Admin", password })
    ).json()
  ).token;
  for (let [i, studentName] of ["Mira Sen", "Dev Shah", "Noor Ali"].entries())
    assert.equal(
      (
        await post(
          "/students",
          {
            studentName,
            email: "student" + i + "@example.org",
            department: ["Physics", "Design", "Computing"][i],
            marks: 81 + i,
            rollNumber: "S0" + i,
          },
          admin,
        )
      ).status,
      201,
    );
  server.listen(15173, "127.0.0.1");
  browser = await chromium.launch({ channel: "msedge", headless: true });
  const page = await browser.newPage({
    viewport: { width: 1366, height: 900 },
  });
  page.setDefaultTimeout(12000);
  page.on("pageerror", (e) => console.error(e));
  const shot = (name) =>
    page.screenshot({
      path: "../documentation/" + name + ".png",
      fullPage: true,
    });
  for (let angular of [false, true]) {
    if (angular) dir = "dist/angular/browser";
    await page.goto(
      "http://127.0.0.1:15173/" + (angular ? "home" : "students"),
    );
    await page.locator("input[type=password]").fill(password);
    await page.locator("form button").first().click();
    await page.getByText("Mira Sen", { exact: true }).first().waitFor();
    if (angular) {
      await shot("angular");
      await page.getByText("Register", { exact: true }).first().click();
      assert(await page.getByText("Save", { exact: true }).isDisabled());
    } else {
      await page.getByText("Add record").click();
      const inputs = page.locator("form input");
      for (let [i, x] of [
        "Asha Rao",
        "S04",
        "asha@example.org",
        "Mathematics",
        "Female",
        "101",
      ].entries())
        await inputs.nth(i).fill(x);
      assert.equal(
        await inputs.last().evaluate((el) => el.checkValidity()),
        false,
      );
      await inputs.last().fill("95");
      await page.getByText("Save", { exact: true }).click();
      await page.getByText("Asha Rao").waitFor();
      await shot("react");
      await page.locator("article").last().getByText("Edit").click();
      await inputs.last().fill("98");
      await page.getByText("Save", { exact: true }).click();
      await page.getByText("98 / 100").waitFor();
      page.once("dialog", (d) => d.accept());
      await page.locator("article").last().getByText("Delete").click();
      await page.getByText("Asha Rao").waitFor({ state: "detached" });
    }
  }
  console.log("Browser checks passed");
} finally {
  await browser?.close();
  server.close();
  backend.kill();
}
