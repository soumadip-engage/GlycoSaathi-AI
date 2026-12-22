import { test } from "node:test";
import assert from "node:assert/strict";
import { database, account } from "./local.mjs";
import { care, alerts } from "./lib/service.ts";
import { seed, choices, food, day, now } from "./lib/diary.ts";
import { clusters, lab, medicineChecks } from "./lib/insights.ts";
import { readFileSync } from "node:fs";
function setup() {
  const env = { DB: database() };
  const call = async (id, data, status = 200) => {
    const res = await care(
      new Request("http://localhost/api/care", {
        method: data ? "POST" : "GET",
        headers: { "x-glyco": "1" },
        body: data ? JSON.stringify(data) : undefined,
      }),
      env,
      id,
    );
    const result = await res.json();
    assert.equal(res.status, status, JSON.stringify(result).slice(0, 100));
    return result;
  };
  return { env, call };
}
test("Local credentials and isolation", () => {
  const db = database(),
    a = { name: "testaccount", pass: crypto.randomUUID() };
  const id = account(db, { ...a, operation: "register" });
  assert(id);
  assert.equal(account(db, { ...a, operation: "register" }), null);
  assert.equal(account(db, { ...a, operation: "login" }), id);
  assert.equal(
    account(db, { ...a, operation: "login", pass: crypto.randomUUID() }),
    null,
  );
});
test("Signed-in owner, input validation, isolation & revision conflict", async () => {
  const { call } = setup();
  await call("", null, 401);
  const data = seed();
  await call("a", { revision: 0, data });
  await call("a", { revision: 0, data }, 409);
  await call("a", { revision: 1, data, scope: "b" }, 409);
  assert.equal((await call("b")).data, null);
  data.meds[0].count = -5;
  await call("a", { revision: 1, data }, 400);
  assert.equal((await call("a")).revision, 1);
});
test("Limited sharing, one use, caregiver claim, clinician notes, revocation and reset", async () => {
  const { call } = setup(),
    data = seed();
  data.profile.phone = "9999999999";
  data.documents = [
    { name: "Lab", kind: "Lab report", date: day(), text: "private" },
  ];
  await call("p", { data, revision: 0 });
  for (const [id, role] of [
    ["fam", "Family"],
    ["doc", "Doctor"],
  ]) {
    const { code } = await call(id, { action: "code" });
    const body = { code, role, days: 7, label: id, action: "grant" };
    await call("p", body);
    await call("p", body, 400);
    const {
      incoming: [item],
    } = await call(id, { action: "team" });
    assert(!("documents" in item.shared));
    assert(!JSON.stringify(item).includes("9999999999"));
    if (id === "fam") {
      assert.equal(item.shared.readings, undefined);
      await call(
        id,
        { action: "review", id: code, note: "x", revision: 1 },
        403,
      );
      await call(
        "outsider",
        { action: "claim", id: code, med: "rx1", revision: 1 },
        403,
      );
      await call(id, { action: "claim", id: code, med: "rx1", revision: 1 });
      assert.equal(
        (await call("p")).data.meds[1].status,
        "Family arranging refill",
      );
      await call("p", { action: "revoke", id: code });
      assert.deepEqual((await call(id, { action: "team" })).incoming, []);
    } else {
      assert(item.shared.readings.length);
      await call(id, { action: "claim", id: code, revision: 2 }, 403);
      await call(id, {
        action: "review",
        id: code,
        revision: 2,
        note: "reviewed",
      });
      assert.match((await call("p")).data.notes[0], /reviewed/);
      await call("p", { data: seed(false), revision: 3, reset: true });
      assert.deepEqual((await call(id, { action: "team" })).incoming, []);
    }
  }
});
test("Clustering and reviewed lab text", () => {
  assert.equal(clusters([125, 120]), null);
  assert.deepEqual(clusters([110, 110, 110, 110, 140, 140, 140, 140]), [
    { mean: 110, n: 4 },
    { mean: 140, n: 4 },
  ]);
  assert.equal(lab("HbA1c: 6.8% LDL 101 mg/dL").length, 2);
  assert.equal(medicineChecks(["Metformin 500 mg", "Prednisolone"]).length, 1);
  assert.equal(medicineChecks(["Atorvastatin", "clarithromycin"]).length, 1);
  assert.equal(medicineChecks(["test", "test"]).length, 1);
});
test("Recipe codes, weights, filter and source coverage", () => {
  const db = JSON.parse(readFileSync("lib/foods.json"));
  assert.equal(Object.keys(db).length, 525);
  const lines = readFileSync("app/Kitchen.tsx", "utf8")
    .split(/const recipes\s*=\s*\[/)[1]
    .split("]")[0]
    .match(/['"][A-Z]\d{3}:\d+[^'"]*['"]/g);
  assert.equal(lines.length, food.length);
  for (const line of lines)
    for (const a of line.slice(1, -1).split(" "))
      assert(db[a.split(":")[0]] && +a.split(":")[1] > 0, a);
  const p = seed().profile;
  for (let i = 0; i < 4; i++)
    assert(
      !choices({ ...p, diet: "Vegan" }, i).some((n) =>
        /milk|fish/.test(food[n][2]),
      ),
    );
});
test("Delivery off by default, opt-in and idempotent with a mock provider", async () => {
  const { call, env } = setup(),
    data = seed();
  data.meds[1].time = now().slice(11);
  data.meds[1].count = 50;
  await call("a", { revision: 0, data });
  await call("a", { action: "notify", channel: "sms", value: true }, 400);
  assert.equal(await alerts(env), 0);
  Object.assign(env, {
    NOTIFY_ACCOUNT: "a",
    NOTIFY_TO: "test",
    TWILIO_ACCOUNT_SID: "test",
    TWILIO_AUTH_TOKEN: "test",
    SMS_FROM: "test",
    SMS_TEMPLATE: "test",
    ENABLE_ALERTS: "yes",
  });
  await call("a", { action: "notify", channel: "sms", value: true });
  const mock = async (url, o) => {
    assert(!o.body.toString().includes(data.profile.name));
    return new Response("ok");
  };
  assert.equal(await alerts(env, mock), 1);
  assert.equal(await alerts(env, mock), 0);
});

import {
  directory,
  unpack,
  labelFields,
  calendarAge,
  notices,
  expiration,
} from "./lib/family.mjs";
test("Pack text, date handling and GS1 lookup", () => {
  assert.equal(calendarAge("1950-05-03", "2026-05-02"), 75);
  assert.deepEqual(unpack("(01)01234567890128(17)281231"), {
    barcode: "01234567890128",
    expiry: "2028-12-31",
  });
  assert.equal(unpack("010123456789012817280231").expiry, "");
  assert.deepEqual(labelFields("Sample 500 mg\nBatch: XY72\nEXP 11/28"), {
    name: "Sample 500 mg",
    batch: "XY72",
    expiry: "11/28",
  });
  assert.match(expiration({ expiry: "2026-01-01" }, "2026-02-01"), /Expired/);
});
test("Priority, consent-scoped alerts and persisted family contacts", async () => {
  const { call } = setup(),
    data = seed();
  const { code } = await call("child", { action: "code" });
  await call("p", {
    code,
    label: "Test",
    days: 1,
    role: "Family",
    action: "grant",
  });
  data.profile.contacts = [
    {
      id: "1",
      name: "Contact",
      relation: "Neighbour",
      priority: "Nearby",
      phone: "",
      topics: [],
    },
    {
      id: "2",
      name: "Child",
      relation: "Son",
      phone: "",
      priority: "Primary",
      link: code,
      topics: ["sos", "expiry"],
    },
  ];
  data.profile.sos = Date.now();
  data.meds[0].expiry = day(15);
  assert.equal(directory(data.profile)[0].relation, "Son");
  assert.equal(notices(data, now(), "unknown").length, 0);
  await call("p", { data, revision: 0 });
  const incoming = (await call("child", { action: "team" })).incoming[0].shared;
  assert.deepEqual(
    incoming.alerts.map((a) => a.topic),
    ["sos", "expiry"],
  );
  assert(!JSON.stringify(incoming).includes("Neighbour"));
  assert.equal((await call("p")).data.profile.contacts.length, 2);
});
