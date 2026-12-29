import http from "node:http";
import { createReadStream } from "node:fs";
http
  .createServer((req, res) => {
    if (req.url != "/students") {
      res.writeHead(404);
      res.end(Buffer.from("Use /students"));
      return;
    }
    res.setHeader("Content-Type", "application/json");
    createReadStream(new URL("./students.json", import.meta.url)).pipe(res);
  })
  .listen(3000, "127.0.0.1");
