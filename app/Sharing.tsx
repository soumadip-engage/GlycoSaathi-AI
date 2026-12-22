"use client";
import { useEffect, useState } from "react";
import {
  UserPlus,
  Users,
  Stethoscope,
  CalendarDays,
  LockKeyhole,
  Check,
  Copy,
} from "lucide-react";
export async function api(body: any, endpoint = "/api/care") {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json", "x-glyco": "1" },
    body: JSON.stringify(body),
  });
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok)
    throw Error(
      data.error || "Connection unavailable. Refresh and check sign-in.",
    );
  return data;
}
export function Login() {
  const [error, show] = useState(""),
    [create, flip] = useState(false);
  return (
    <div className="auth">
      <section>
        <div className="brand">
          <img src="/favicon.svg" />
          GlycoSaathi
        </div>
        <h1>{create ? "Create an account" : "Welcome back"}</h1>
        <p>
          Local demo · Fictional records only. Each account can manage its own
          diary and accept access to another one.
        </p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await api(
                {
                  ...Object.fromEntries(new FormData(e.currentTarget)),
                  operation: create ? "register" : "login",
                },
                "/api/auth",
              );
              location.reload();
            } catch (e: any) {
              show(e.message);
            }
          }}
        >
          <label>
            Username
            <input
              required
              name="name"
              pattern="[a-zA-Z0-9_]{3,30}"
              autoComplete="username"
              minLength={3}
              maxLength={30}
              placeholder="Use letters, numbers or _"
            />
          </label>
          <label>
            Password
            <input
              required
              name="pass"
              type="password"
              autoComplete={create ? "new-password" : "current-password"}
              minLength={12}
              maxLength={120}
              placeholder="At least 12 characters"
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <button className="primary">
            {create ? "Create local account" : "Sign in"}
          </button>
          <button
            type="button"
            onClick={() => {
              flip(!create);
              show("");
            }}
          >
            {create ? "Already registered? Sign in" : "Create a local account"}
          </button>
        </form>
      </section>
    </div>
  );
}
export function Team({ tell, mode, scope }: any) {
  const [info, set] = useState<any>(),
    [code, pair] = useState(""),
    [error, warn] = useState(""),
    [role, as] = useState("Family"),
    [busy, lock] = useState(false);
  async function load() {
    try {
      set(await api({ action: "team" }));
      warn("");
    } catch (e: any) {
      set(null);
      warn(e.message);
    }
  }
  useEffect(() => {
    load();
    const id = setInterval(load, 20000);
    return () => clearInterval(id);
  }, []);
  async function run(body: any) {
    lock(true);
    try {
      const a = await api(body);
      if (a.code) pair(a.code);
      else tell("Updated");
      await load();
    } catch (e: any) {
      tell(e.message);
      await load();
    } finally {
      lock(false);
    }
  }
  if (!info)
    return (
      <section>
        {error || "Checking connections…"}{" "}
        <button onClick={load}>Refresh</button>
      </section>
    );
  const { out, incoming, caps, enabled } = info;
  async function change(channel: string) {
    let value: any = !enabled[channel];
    if (
      value &&
      !confirm(
        "Enable recurring " +
          channel +
          " alerts on your own configured device? Messages are generic. Provider charges may apply.",
      )
    )
      return;
    try {
      if (channel === "push") {
        if (!navigator.serviceWorker || !window.PushManager)
          throw Error("Push unavailable on this browser");
        const worker = await navigator.serviceWorker.register("/sw.js");
        await navigator.serviceWorker.ready;
        const old = await worker.pushManager.getSubscription();
        if (value) {
          const sub =
            old ||
            (await worker.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: caps.push,
            }));
          value = sub.toJSON();
        } else await old?.unsubscribe();
      }
      await run({ action: "notify", channel, value });
    } catch (e: any) {
      tell(e.message);
    }
  }
  if (mode === "alerts")
    return (
      <section>
        <h2>Background alerts</h2>
        <p>
          Opt-in dose reminders and daily low-stock alerts. Family members see
          refill alerts and any extra alerts explicitly shared with their
          account. The delivery service must be running.
        </p>
        {["push", "sms", "whatsapp"].map((key) => (
          <div className="item" key={key}>
            <strong className="grow">
              {{ push: "Web Push", sms: "SMS", whatsapp: "WhatsApp" }[key]}
            </strong>
            {enabled[key] || (caps[key] && caps.scheduler) ? (
              <button disabled={busy} onClick={() => change(key)}>
                {enabled[key] ? "Disable" : "Enable"}
              </button>
            ) : (
              <small>Setup required</small>
            )}
          </div>
        ))}
        <small>
          SMS and WhatsApp require the operator to bind your verified recipient
          number to this account. Never enter a secret here.
        </small>
        <details>
          <summary>Account for configuration</summary>
          <code>{scope}</code>
        </details>
      </section>
    );
  return (
    <>
      <section>
        <h2>
          <Users />
          Connected diaries
        </h2>
        <p>
          Only signed-in accounts with site access can connect. Use fictional
          details. A reviewer role does not verify medical qualifications.
        </p>
        <div className="tabs">
          <button onClick={() => run({ action: "code" })}>
            <UserPlus />
            Get my pairing code
          </button>
          <button onClick={load}>Refresh</button>
        </div>
        {code && (
          <div className="response">
            <b>{code}</b>
            <small>
              Give this single-use code privately to the person sharing their
              diary with you. Expires in 15 minutes.
            </small>
            <button
              onClick={() =>
                navigator.clipboard
                  .writeText(code)
                  .then(() => tell("Code copied"))
                  .catch(() => tell("Select and copy the code"))
              }
            >
              <Copy />
              Copy
            </button>
          </div>
        )}
        <details>
          <summary>Share my diary</summary>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const a = Object.fromEntries(new FormData(e.currentTarget));
              if (
                confirm(
                  "Share the listed details with the account that generated this code?",
                )
              ) {
                run({
                  ...a,
                  code: String(a.code).trim(),
                  days: Number(a.days),
                  action: "grant",
                  role,
                });
                e.currentTarget.reset();
              }
            }}
          >
            <label>
              Recipient’s pairing code
              <input
                required
                name="code"
                placeholder="Code from the other account"
              />
            </label>
            <label>
              Recipient label
              <input required name="label" maxLength={50} />
            </label>
            <div className="two">
              <label>
                Role
                <select value={role} onChange={(e) => as(e.target.value)}>
                  <option>Family</option>
                  <option>Doctor</option>
                </select>
              </label>
              <label>
                Expires in
                <select name="days">
                  {[1, 7, 30].map((n) => (
                    <option key={n} value={n}>
                      {n} day{n === 1 ? "" : "s"}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <small>
              {role === "Family"
                ? "Shares name, daily confirmation count and low-stock medicines. The recipient can claim refills."
                : "Shares name, diabetes type, care plan, medicines, latest 30 glucose entries including notes and last 8 reviews. Recipient can append a note."}{" "}
              Files and personal contact details are excluded. Revoke to stop
              future access.
            </small>
            <button disabled={busy} className="primary">
              <LockKeyhole />
              Grant access
            </button>
          </form>
        </details>
        {out.map((a: any) => (
          <div className="item" key={a.id}>
            <div className="grow">
              <b>
                {a.label} · {a.role}
              </b>
              <small>Until {new Date(a.expires).toLocaleString("en-IN")}</small>
            </div>
            <button onClick={() => run({ action: "revoke", id: a.id })}>
              Revoke
            </button>
          </div>
        ))}
        {!out.length && !incoming.length && <p>No active connections yet.</p>}
      </section>
      {incoming.map(({ shared: d, id, role, revision, expires }: any) => (
        <section key={id}>
          <h2>
            {role === "Family" ? <Users /> : <Stethoscope />}
            {d.name} · {role}
          </h2>
          <small>Shared until {new Date(expires).toLocaleDateString()}</small>
          {role === "Family" ? (
            <>
              {d.alerts?.map((v: any) => (
                <div key={v.topic} className="warning">
                  {v.message}
                </div>
              ))}
              <p>
                {d.confirmed}/{d.total} confirmed today
              </p>
              {!d.refills.length && <small>No refills due.</small>}
              {d.refills.map((m: any) => (
                <div className="item" key={m.id}>
                  <div className="grow">
                    {m.name}
                    <small>{m.count} left</small>
                  </div>
                  {m.status || (
                    <button
                      onClick={() =>
                        run({ action: "claim", id, med: m.id, revision })
                      }
                    >
                      I’ll arrange it
                    </button>
                  )}
                </div>
              ))}
            </>
          ) : (
            <>
              <p>
                {d.type} · {d.plan || "No plan notes"}
              </p>
              {d.meds.map((m: any, i: number) => (
                <div key={i}>
                  {m.name} · {m.time} IST × {m.units}
                </div>
              ))}
              <details>
                <summary>Recent glucose entries</summary>
                {d.readings.map((r: any, i: number) => (
                  <p key={i}>
                    {r.time} · {r.context} · {r.value} mg/dL · {r.note}
                  </p>
                ))}
              </details>
              {d.notes.map((n: string, i: number) => (
                <p key={i}>{n}</p>
              ))}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  run({
                    action: "review",
                    id,
                    revision,
                    note: new FormData(e.currentTarget).get("note"),
                  });
                  e.currentTarget.reset();
                }}
              >
                <label>
                  Review note
                  <input
                    required
                    name="note"
                    maxLength={170}
                    placeholder="Fictional review only"
                  />
                </label>
                <button disabled={busy}>Append review</button>
              </form>
            </>
          )}
          <button onClick={() => run({ action: "revoke", id })}>
            Leave diary
          </button>
        </section>
      ))}
    </>
  );
}
