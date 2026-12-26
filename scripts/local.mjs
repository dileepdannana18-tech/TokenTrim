import { reports } from "../server/reports.ts";
import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { handle, local } from "../server/intake.ts";
const sqlite = new DatabaseSync(":memory:");
sqlite.exec(readFileSync("drizzle/0000_intake.sql", "utf8"));
sqlite.exec(readFileSync("drizzle/0001_reports.sql", "utf8"));
const db = {
  async batch(statements) {
    sqlite.exec("BEGIN");
    try {
      for (const statement of statements) await statement.run();
      sqlite.exec("COMMIT");
    } catch (error) {
      sqlite.exec("ROLLBACK");
      throw error;
    }
  },
  prepare(sql) {
    const s = sqlite.prepare(sql);
    return {
      bind: (...v) => ({
        first: async () => s.get(...v),
        run: async () => s.run(...v),
      }),
    };
  },
};
const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://localhost").pathname;
    if (path === "/api/status") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end('{"mode":"local","emailConfigured":false}');
      return;
    }
    if (
      path === "/api/intake" ||
      path === "/api/reports" ||
      path.startsWith("/report/")
    ) {
      const host = req.headers.host;
      if (!["localhost:3100", "127.0.0.1:3100"].includes(host)) {
        res.writeHead(403);
        res.end();
        return;
      }
      const request = new Request("http://" + host + path, {
        method: req.method,
        headers: req.headers,
        body: req.method === "POST" ? req : undefined,
        duplex: "half",
      });
      const response =
        path !== "/api/intake"
          ? await reports(request, db, req.socket.remoteAddress)
          : await handle(request, {
              db,
              ip: req.socket.remoteAddress,
              infer: local,
              timeout: 35000,
            });
      res.writeHead(response.status, Object.fromEntries(response.headers));
      res.end(Buffer.from(await response.arrayBuffer()));
      return;
    }
    const name = path === "/" ? "/index.html" : path;
    if (
      !/^\/(index\.html|_next\/static\/[a-zA-Z0-9_./-]+)$/.test(name) ||
      name.includes("..")
    )
      throw Error();
    const file = readFileSync("out" + name);
    res.writeHead(200, {
      "Content-Type": name.endsWith(".js")
        ? "text/javascript"
        : name.endsWith(".css")
          ? "text/css"
          : "text/html",
    });
    res.end(file);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
server.listen(3100, "127.0.0.1", () =>
  console.log("TokenTrim with local Ollama: http://127.0.0.1:3100"),
);
