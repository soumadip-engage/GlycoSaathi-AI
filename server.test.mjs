import { Readable } from "node:stream";
import assert from "node:assert/strict";
import { seed } from "./lib/diary.ts";
import { handler } from "./server.mjs";
let cookie = "";
async function test(url, data, status) {
  const req = Readable.from(data ? [JSON.stringify(data)] : []);
  Object.assign(req, {
    method: data ? "POST" : "GET",
    url,
    headers: { host: "127.0.0.1:8787", cookie, "x-glyco": "1" },
  });
  let body;
  const res = {
    setHeader(k, v) {
      if (k === "Set-Cookie") cookie = v.split(";")[0];
    },
    writeHead(code) {
      assert.equal(code, status);
    },
    end(r) {
      body = r;
    },
  };

  await handler(req, res);
  return url.includes("/api/") ? JSON.parse(body) : body;
}
await test("/", null, 200);
await test("/bundle.js", null, 200);
await test("/ocr/eng.traineddata.gz", null, 200);
await test("/api/care", null, 401);
const auth = { name: "sample_" + Date.now(), pass: crypto.randomUUID() };
await test("/api/auth", { ...auth, operation: "register" }, 200);
await test("/api/care", { revision: 0, data: seed() }, 200);
await test("/api/auth", { operation: "logout" }, 200);
await test("/api/care", null, 401);
await test("/api/auth", { ...auth, operation: "login" }, 200);
const row = await test("/api/care", null, 200);
assert.equal(row.data.profile.name, "Ananya Sen");
console.log(
  "Fresh install, UI assets, local sign-in, save, logout and sign-in checks passed",
);
