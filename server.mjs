import { extname } from "node:path";
import "./build.mjs";
import { createServer } from "node:http";
import { readFileSync, mkdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { care, alerts } from "./lib/service.ts";
import { analyze } from "./lib/ai.ts";
import { database, account } from "./local.mjs";
const testing = !!process.env.NODE_TEST_CONTEXT;
if (!testing) mkdirSync("data", { recursive: true });
const env = {
  ...process.env,
  LOCAL: true,
  DB: testing ? database() : database("data/diary.sqlite"),
};
const sessions = new Map(),
  tries = [];
if (!testing && env.ENABLE_ALERTS === "yes")
  setInterval(
    () => alerts(env).catch(() => console.error("Check alert configuration")),
    30000,
  );
const port = 8787,
  host = "127.0.0.1:" + port;
const mime = {
  ".js": "text/javascript",
  ".css": "text/css",
  ".html": "text/html",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".gz": "application/octet-stream",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
};
export async function handler(req, res) {
  const send = (code, data) => {
    res.writeHead(code, {
      "content-type": "application/json",
      "cache-control": "no-store",
    });
    res.end(JSON.stringify(data));
  };
  try {
    if (
      req.headers.host !== host ||
      (req.headers.origin && req.headers.origin !== "http://" + host)
    )
      return send(403, {});
    const path = new URL(req.url, "http://" + host).pathname;
    if (path.startsWith("/api/")) {
      let raw = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 4400000) return send(413, {});
      }
      if (req.method === "POST" && req.headers["x-glyco"] !== "1")
        return send(403, {});
      const token = (req.headers.cookie || "").match(
        /(?:^|; )glyco=([a-f0-9-]+)/,
      )?.[1];
      const session = sessions.get(token);
      if (path === "/api/auth" && req.method === "POST") {
        const a = JSON.parse(raw);
        if (a.operation === "logout") {
          sessions.delete(token);
          res.setHeader(
            "Set-Cookie",
            "glyco=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0",
          );
          return send(200, { ok: true });
        }
        while (tries.length && tries[0] < Date.now() - 60000) tries.shift();
        if (tries.length >= 12)
          return send(429, { error: "Wait one minute and try again" });
        tries.push(Date.now());
        const id = account(env.DB, a);
        if (!id)
          return send(400, {
            error: "Check your credentials or choose an unused username",
          });
        const key = randomUUID();
        sessions.set(key, { id, expires: Date.now() + 8 * 3600000 });
        res.setHeader(
          "Set-Cookie",
          "glyco=" + key + "; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800",
        );
        return send(200, { ok: true });
      }
      if (!session || session.expires < Date.now())
        return send(401, { local: true });
      const request = new Request("http://" + host + path, {
        method: req.method,
        headers: { "x-glyco": "1" },
        body: raw || undefined,
      });
      const handler =
        path === "/api/care" ? care : path === "/api/scan" ? analyze : null;
      if (!handler) return send(404, {});
      const result = await handler(request, env, session.id);
      return send(result.status, await result.json().catch(() => ({})));
    }
    const file = path === "/" ? "/index.html" : path;
    if (
      !/^\/[\w.-]+(?:\/[\w.-]+)*$/.test(file) ||
      file.includes("..") ||
      !mime[extname(file)]
    )
      return send(404, {});
    const bytes = readFileSync("dist" + file);
    res.writeHead(200, {
      "content-type": mime[extname(file)],
      "x-content-type-options": "nosniff",
      "cache-control": "no-cache",
    });
    res.end(bytes);
  } catch (e) {
    send(e.code === "ENOENT" ? 404 : 400, { error: "Request failed" });
  }
}
if (!testing)
  createServer(handler).listen(port, "127.0.0.1", () =>
    console.log("GlycoSaathi running at http://" + host),
  );
