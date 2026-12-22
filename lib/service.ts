import { notices } from "./family.mjs";
import { z } from "zod";
import { buildPushPayload } from "@block65/webcrypto-web-push";
type Env = Record<string, any>;
const dateTime = () =>
  new Date(Date.now() + 19800000).toISOString().slice(0, 16);
const text = z.string().max(180);
const photo = z
  .string()
  .max(24000)
  .regex(/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/)
  .or(z.literal(""))
  .optional();
const phone = z.string().regex(/^(?:\+?\d{7,15})?$/);
const contact = z.object({
  id: text,
  name: text,
  photo,
  relation: text,
  priority: text,
  phone,
  wa: phone.optional(),
  email: text.optional(),
  address: text.optional(),
  available: text.optional(),
  link: text.optional(),
  topics: z.array(text),
});
const schema = z.object({
  profile: z
    .object({
      name: text,
      threshold: z.coerce.number().int().min(0).max(90),
      phone: z.string().regex(/^(?:\+?\d{7,15})?$/),
      language: z.enum(["English", "বাংলা", "हिन्दी"]),
      region: text,
      diet: text,
      pantry: text,
      exclude: text,
      budget: z.coerce.number().positive(),
      plan: text,
      contact: text,
      visit: text,
      age: text,
      type: text,
      city: text,
      anchor: text.optional(),
      contacts: z.array(contact).max(16).optional(),
      photo,
      doctorPhone: phone.optional(),
      easy: z.boolean().optional(),
      sos: z.number().optional(),
    })
    .passthrough(),
  meds: z
    .array(
      z.object({
        id: text,
        name: text,
        time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
        units: z.number().int().positive().max(100),
        count: z.number().int().min(0).max(1e7),
        status: text,
        start: text.optional(),
        photo,
        expiry: text.optional(),
        barcode: text.optional(),
        batch: text.optional(),
      }),
    )
    .max(90),
  readings: z
    .array(
      z.object({
        time: z.string().regex(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/),
        value: z.number().positive().max(9999),
        context: text,
        note: text,
      }),
    )
    .max(3000),
  notes: z.array(z.string().max(500)),
  events: z.array(z.string().max(500)),
  documents: z.array(
    z.object({
      text: z.string().max(8000),
      name: text,
      kind: text,
      date: text,
    }),
  ),
  meals: z.record(z.number().int()),
  eaten: z.record(text),
  log: z.record(text),
  access: z.object({ Family: z.boolean(), Doctor: z.boolean() }),
  demo: z.boolean(),
  lifestyle: z.record(z.record(text)).optional(),
  refills: z
    .array(
      z.object({ name: text, date: text, qty: z.number(), price: z.number() }),
    )
    .optional(),
});
function json(data: any, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "private,no-store" },
  });
}
const fail = (error: string, status = 400) => json({ error }, status);
const due = (m: any, p: any) => Math.floor(m.count / m.units) <= p.threshold;
export function project(d: any, role: string, member = "") {
  if (role === "Family")
    return {
      alerts: notices(d, dateTime(), member),
      name: d.profile.name,
      confirmed: d.meds.filter(
        (m: any) => d.log[dateTime().slice(0, 10) + m.id] === "Taken",
      ).length,
      total: d.meds.length,
      refills: d.meds
        .filter((m: any) => due(m, d.profile))
        .map(({ id, name, count, status }: any) => ({
          id,
          name,
          count,
          status,
        })),
    };
  if (role === "Doctor")
    return {
      name: d.profile.name,
      type: d.profile.type,
      plan: d.profile.plan,
      meds: d.meds.map(({ name, time, units }: any) => ({ name, time, units })),
      readings: [...d.readings]
        .sort((a, b) => b.time.localeCompare(a.time))
        .slice(0, 30),
      notes: d.notes.slice(0, 8),
    };
  return null;
}
function settings(env: Env, id: string) {
  const sms =
    env.TWILIO_ACCOUNT_SID &&
    env.TWILIO_AUTH_TOKEN &&
    env.NOTIFY_TO &&
    env.NOTIFY_ACCOUNT === id;
  return {
    sms: !!(sms && env.SMS_FROM && env.SMS_TEMPLATE),
    whatsapp: !!(sms && env.WA_FROM && env.WA_TEMPLATE),
    push:
      (env.VAPID_PRIVATE_KEY && env.VAPID_SUBJECT && env.VAPID_PUBLIC_KEY) ||
      "",
    scan: !!(env.GEMINI_API_KEY && env.GEMINI_MODEL),
    scheduler: !!env.ENABLE_ALERTS && env.ENABLE_ALERTS === "yes",
  };
}
function validSubscription(s: any) {
  try {
    const u = new URL(s.endpoint);
    return (
      u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      !u.port &&
      /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|(?:[a-z0-9-]+\.)?push\.apple\.com|(?:[a-z0-9-]+\.)?notify\.windows\.com)$/.test(
        u.hostname,
      ) &&
      typeof s.keys.auth === "string" &&
      typeof s.keys.p256dh === "string"
    );
  } catch {
    return false;
  }
}
export async function care(req: Request, env: Env, id: string) {
  if (!id) return fail("Sign in required", 401);
  const db = env.DB,
    sql = (q: string, ...args: any[]) => db.prepare(q).bind(...args),
    caps = settings(env, id);
  const read = (account: string) =>
    sql("SELECT revision,data FROM care WHERE owner=?", account).first();
  const now = Date.now();
  if (req.method === "GET") {
    const row = await read(id);
    return json({
      revision: row?.revision || 0,
      data: row ? JSON.parse(row.data) : null,
      scan: caps.scan,
      scope: id,
      local: env.LOCAL === true,
    });
  }
  if (req.method !== "POST" || req.headers.get("x-glyco") !== "1")
    return fail("Request refused", 403);
  const a: any = await req.json();
  if (a?.scope && a.scope !== id) return fail("Different active account", 409);
  if (!a || typeof a !== "object") return fail("Missing request");
  if (!a.action) {
    const parsed = schema.safeParse(a.data);
    if (
      !parsed.success ||
      JSON.stringify(a.data).length > 1150000 ||
      !Number.isSafeInteger(a.revision)
    )
      return fail("Check fields or reduce the document size");
    const body = JSON.stringify(parsed.data);
    const q =
      a.revision === 0
        ? sql("INSERT OR IGNORE INTO care VALUES (?,1,?)", id, body)
        : sql(
            "UPDATE care SET data=?,revision=revision+1 WHERE owner=? AND revision=?",
            body,
            id,
            a.revision,
          );
    const batch = [q];
    if (a.reset)
      batch.push(
        sql("DELETE FROM connections WHERE owner=? AND changes()=1", id),
      );
    const [result] = await db.batch(batch);
    return result.meta.changes
      ? json({ revision: a.revision + 1 })
      : fail("Diary changed in another session", 409);
  }
  const memberships = async () =>
    (
      await sql(
        "SELECT * FROM connections WHERE (owner=? OR member=?) AND expires>?",
        id,
        id,
        now,
      ).all()
    ).results;
  if (a.action === "team") {
    const all = await memberships(),
      out = [],
      incoming = [];
    for (const m of all) {
      const brief = {
        id: m.id,
        role: m.role,
        expires: m.expires,
        label: m.label,
      };
      if (m.owner === id) out.push(brief);
      else {
        const row = await read(m.owner);
        if (row)
          incoming.push({
            ...brief,
            revision: row.revision,
            shared: project(JSON.parse(row.data), m.role, m.id),
          });
      }
    }
    const dest = await sql(
      "SELECT preferences FROM destinations WHERE account=?",
      id,
    ).first();
    const prefs = JSON.parse(dest?.preferences || "{}");
    return json({
      out,
      incoming,
      caps,
      enabled: {
        push: !!prefs.push,
        sms: !!prefs.sms,
        whatsapp: !!prefs.whatsapp,
      },
    });
  }
  if (a.action === "code") {
    const code = crypto.randomUUID();
    await db.batch([
      sql("DELETE FROM pairing WHERE member=? OR expires<=?", id, now),
      sql("INSERT INTO pairing VALUES (?,?,?)", code, id, now + 900000),
    ]);
    return json({ code });
  }
  if (a.action === "grant") {
    if (
      !["Doctor", "Family"].includes(a.role) ||
      !text.safeParse(a.label).success ||
      !a.label.trim() ||
      typeof a.code !== "string" ||
      ![1, 7, 30].includes(a.days)
    )
      return fail("Check the sharing form");
    const pair = await sql(
      "SELECT * FROM pairing WHERE code=? AND member!=? AND expires>?",
      a.code,
      id,
      now,
    ).first();
    if (!pair) return fail("Invalid, expired or own code");
    if ((await memberships()).length >= 12)
      return fail("Remove a connection first");
    const r = await sql(
      "INSERT INTO connections(id,owner,member,role,expires,label) SELECT ?,?,member,?,?,? FROM pairing WHERE code=? AND expires>? AND NOT EXISTS(SELECT 1 FROM connections WHERE id=?)",
      a.code,
      id,
      a.role,
      now + 86400000 * a.days,
      a.label,
      a.code,
      now,
      a.code,
    ).run();
    await sql("DELETE FROM pairing WHERE code=?", a.code).run();
    return r.meta.changes ? json({ ok: true }) : fail("Code already used");
  }
  if (a.action === "revoke") {
    await sql(
      "DELETE FROM connections WHERE id=? AND (owner=? OR member=?)",
      a.id,
      id,
      id,
    ).run();
    return json({ ok: true });
  }
  if (a.action === "claim" || a.action === "review") {
    const link = await sql(
      "SELECT * FROM connections WHERE id=? AND member=? AND expires>?",
      a.id,
      id,
      now,
    ).first();
    if (!link || link.role !== (a.action === "claim" ? "Family" : "Doctor"))
      return fail("No permission", 403);
    const row = await read(link.owner);
    if (!row || row.revision !== a.revision)
      return fail("Refresh to see the latest changes", 409);
    const d = JSON.parse(row.data);
    if (a.action === "claim") {
      const m = d.meds.find((m: any) => m.id === a.med && due(m, d.profile));
      if (!m || m.status) return fail("Refill no longer available", 409);
      m.status = "Family arranging refill";
    } else {
      if (!text.safeParse(a.note).success || !a.note.trim())
        return fail("Enter a short note");
      d.notes.unshift(
        dateTime() + " · Reviewer " + link.label + " · " + a.note,
      );
    }
    d.events = [
      dateTime() +
        " · " +
        link.role +
        (a.action === "claim" ? " claimed a refill" : " added a review"),
      ...d.events,
    ].slice(0, 60);
    const res = await sql(
      "UPDATE care SET data=?,revision=revision+1 WHERE owner=? AND revision=? AND EXISTS(SELECT 1 FROM connections WHERE id=? AND member=? AND expires>?)",
      JSON.stringify(d),
      link.owner,
      row.revision,
      link.id,
      id,
      Date.now(),
    ).run();
    return res.meta.changes
      ? json({ ok: true })
      : fail("Access changed, refresh", 409);
  }
  if (a.action === "notify") {
    const previous = await sql(
      "SELECT preferences FROM destinations WHERE account=?",
      id,
    ).first();
    const prefs = JSON.parse(previous?.preferences || "{}");
    if (!["sms", "whatsapp", "push"].includes(a.channel))
      return fail("Unknown channel");
    if (!a.value) delete prefs[a.channel];
    else {
      if (!caps.scheduler || !(caps as any)[a.channel])
        return fail("Delivery not configured");
      if (a.channel === "push" && !validSubscription(a.value))
        return fail("Unsupported push endpoint");
      prefs[a.channel] = a.channel === "push" ? a.value : true;
    }
    await sql(
      "INSERT OR REPLACE INTO destinations(account,preferences) VALUES(?,?)",
      id,
      JSON.stringify(prefs),
    ).run();
    return json({ ok: true });
  }
  return fail("Unknown action");
}

// Called by the optional private worker. No patient identifiers in outbound messages.
export async function alerts(env: Env, send: typeof fetch = fetch) {
  if (env.ENABLE_ALERTS !== "yes") return 0;
  const db = env.DB,
    now = dateTime(),
    day = now.slice(0, 10),
    time = now.slice(11);
  await db
    .prepare("DELETE FROM deliveries WHERE sent<?")
    .bind(Date.now() - 10 * 86400000)
    .run();
  let sent = 0;
  const { results } = await db.prepare("SELECT * FROM destinations").all();
  for (const dest of results) {
    const prefs = JSON.parse(dest.preferences),
      id = dest.account,
      caps: any = settings(env, id);
    if (!Object.keys(prefs).length) continue;
    const rows = await db
      .prepare(
        "SELECT data,owner FROM care WHERE owner=? OR owner IN (SELECT owner FROM connections WHERE role='Family' AND member=? AND expires>?)",
      )
      .bind(id, id, Date.now())
      .all();
    const events = new Set<string>();
    for (const row of rows.results) {
      const d = JSON.parse(row.data);
      const permitted =
        id === row.owner
          ? [{ id: null }]
          : (
              await db
                .prepare(
                  "SELECT id FROM connections WHERE role='Family' AND member=? AND owner=? AND expires>?",
                )
                .bind(id, row.owner, Date.now())
                .all()
            ).results;
      for (const connection of permitted)
        for (const item of notices(d, now, connection.id))
          if (item.topic === "sos" || (time >= "09:00" && time < "20:00"))
            events.add(
              item.topic === "sos" ? "sos" + d.profile.sos : item.topic,
            );
      for (const m of d.meds) {
        if (
          id === row.owner &&
          Date.parse(now + "Z") - Date.parse(day + "T" + m.time + "Z") ===
            1800000 &&
          !d.log[day + m.id]
        )
          events.add("followup" + time);
        if (id === row.owner && m.time === time && !d.log[day + m.id])
          events.add("dose" + time);
        if (due(m, d.profile) && !m.status && time >= "09:00" && time < "20:00")
          events.add("refill");
      }
    }
    for (const event of events)
      for (const channel of Object.keys(prefs)) {
        if (!caps[channel]) continue;
        const key = JSON.stringify([day, id, channel, event]);
        const lock = await db
          .prepare("INSERT OR IGNORE INTO deliveries VALUES(?,?,?)")
          .bind(key, Date.now(), "pending")
          .run();
        if (!lock.meta.changes) continue;
        let ok = false;
        try {
          if (channel === "push" && validSubscription(prefs.push)) {
            const payload = await buildPushPayload(
              {
                data: { kind: event === "refill" ? "refill" : "schedule" },
                options: { ttl: 300 },
              },
              prefs.push,
              {
                subject: env.VAPID_SUBJECT,
                publicKey: caps.push,
                privateKey: env.VAPID_PRIVATE_KEY,
              },
            );
            ok = (
              await send(prefs.push.endpoint, { ...payload, redirect: "error" })
            ).ok;
          } else if (channel === "sms" || channel === "whatsapp") {
            const wa = channel === "whatsapp";
            const content = new URLSearchParams({
              To: (wa ? "whatsapp:" : "") + env.NOTIFY_TO,
              From: wa ? "whatsapp:" + env.WA_FROM : env.SMS_FROM,
              ContentSid: wa ? env.WA_TEMPLATE : env.SMS_TEMPLATE,
            });
            ok = (
              await send(
                "https://api.twilio.com/2010-04-01/Accounts/" +
                  encodeURIComponent(env.TWILIO_ACCOUNT_SID) +
                  "/Messages.json",
                {
                  method: "POST",
                  body: content,
                  headers: {
                    Authorization:
                      "Basic " +
                      btoa(
                        env.TWILIO_ACCOUNT_SID + ":" + env.TWILIO_AUTH_TOKEN,
                      ),
                  },
                  redirect: "error",
                },
              )
            ).ok;
          }
        } catch {}
        if (ok) sent++;
        await db
          .prepare("UPDATE deliveries SET status=? WHERE id=?")
          .bind(ok ? "accepted" : "failed", key)
          .run();
      }
  }
  return sent;
}
