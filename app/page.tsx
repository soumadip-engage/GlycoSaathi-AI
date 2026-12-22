"use client";
import { translate } from "./labels";
import { api, Login, Team } from "./Sharing";
import { Kitchen, Portion } from "./Kitchen";
import { Labs, MedReview, Patterns, ocr } from "./Review";
import {
  Contact,
  People,
  Patient,
  Personal,
  HealthCard,
  Face,
  Scanner,
  Help,
} from "./Care";
import { notices, directory, expiration, calendarAge } from "../lib/family.mjs";
import { useEffect, useRef, useState } from "react";
import {
  LayoutDashboard,
  Droplet,
  Pill,
  Utensils,
  Users,
  Files,
  ChartNoAxesCombined,
  Settings,
  Bell,
  ChevronRight,
  ChevronDown,
  Plus,
  Check,
  CalendarDays,
  ArrowRight,
  HeartPulse,
  Mic,
  Volume2,
  X,
  Phone,
  BookOpen,
  MessageCircle,
  Trash2,
  Printer,
  RefreshCw,
  ShoppingBasket,
  Menu,
  Activity,
  FilePlus,
  Stethoscope,
  Clock,
} from "lucide-react";
import {
  calendar,
  day,
  now,
  slots,
  contexts,
  seed,
  links,
  choices,
  food,
  dateLabel,
} from "../lib/diary";
const nav = [
  "Overview",
  "Glucose",
  "Medicines",
  "Meal planner",
  "Care circle",
  "Documents",
  "Reports",
  "Care guide",
  "Research",
  "Profile",
];
const icons = [
  LayoutDashboard,
  Droplet,
  Pill,
  Utensils,
  Users,
  Files,
  ChartNoAxesCombined,
  MessageCircle,
  BookOpen,
  Settings,
];
const format = (t: string) =>
  ((+t.slice(0, 2) + 11) % 12) +
  1 +
  t.slice(2) +
  (+t.slice(0, 2) >= 12 ? " PM" : " AM");
const low = (m: any, p: any) => Math.floor(m.count / m.units) <= p.threshold;
const tr: any = {
  English: [
    "Today",
    "Log glucose",
    "Medicines",
    "Meals",
    "Taken",
    "Refill",
    "Glucose",
  ],
  বাংলা: ["আজ", "শর্করা লিখুন", "ওষুধ", "খাবার", "নিয়েছি", "রিফিল", "শর্করা"],
  हिन्दी: ["आज", "शुगर दर्ज करें", "दवाइयाँ", "भोजन", "ले लिया", "रिफिल", "शुगर"],
};
const field = (
  label: string,
  key: string,
  value: any = "",
  type = "text",
  opt: any = {},
) => (
  <label>
    {label}
    <input
      name={key}
      type={type}
      defaultValue={value}
      maxLength={140}
      {...opt}
    />
  </label>
);
const select = (label: string, key: string, list: string[], value?: string) => (
  <label>
    {label}
    <select name={key} defaultValue={value}>
      {list.map((t) => (
        <option key={t}>{t}</option>
      ))}
    </select>
  </label>
);
function Graph({ rows, span }: any) {
  const days = Array.from({ length: span }, (_, i) => day(i - span + 1));
  const data = days.map((d) => {
    let a = rows.filter((r: any) => r.time.startsWith(d));
    return a.length
      ? Math.round(a.reduce((v: number, r: any) => v + r.value, 0) / a.length)
      : null;
  });
  const vals = data.filter((x) => x !== null) as number[];
  if (!vals.length)
    return <p>No readings in this period. Log a reading to start the chart.</p>;
  const min = Math.max(0, Math.floor((Math.min(...vals) - 10) / 20) * 20),
    step = Math.max(10, Math.ceil((Math.max(...vals) + 6 - min) / 40) * 10);
  const x = (i: number) => 6 + (i * 88) / (span - 1),
    y = (v: number) => 92 - ((v - min) / step) * 21;
  return (
    <div className="graph">
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} style={{ top: 8 + i * 21 + "%" }}>
          <small>{min + (4 - i) * step}</small>
        </div>
      ))}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id="fill" x2="0" y2="1">
            <stop stopColor="#4dc9ac" stopOpacity=".35" />
            <stop offset="1" stopColor="#4dc9ac" stopOpacity=".01" />
          </linearGradient>
        </defs>
        {data.map((v, i) => {
          const a = data[i - 1];
          if (v == null || a == null) return null;
          const c = (x(i - 1) + x(i)) / 2,
            d =
              "M" +
              x(i - 1) +
              " " +
              y(a) +
              " C" +
              c +
              " " +
              y(a) +
              " " +
              c +
              " " +
              y(v) +
              " " +
              x(i) +
              " " +
              y(v);
          return (
            <g key={i}>
              <path d={d + " V96 H" + x(i - 1) + " Z"} fill="url(#fill)" />
              <path
                d={d}
                stroke="#098577"
                strokeWidth="3"
                fill="none"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          );
        })}
      </svg>
      {days.map((d, i) => (
        <span key={d}>
          {data[i] != null && (
            <b
              title={d + " · " + data[i] + " mg/dL"}
              style={{ left: x(i) + "%", top: y(data[i]!) + "%" }}
            />
          )}
          {(span === 7 || i % Math.ceil(span / 6) === 0) && (
            <small style={{ left: x(i) + "%" }}>
              {span === 7
                ? new Date(d + "T12:00").toLocaleDateString("en", {
                    weekday: "short",
                  })
                : dateLabel(d)}
            </small>
          )}
        </span>
      ))}
    </div>
  );
}
export default function Page() {
  const [s, set] = useState<any>(),
    [page, go] = useState(0),
    [modal, open] = useState(""),
    [menu, toggle] = useState(false),
    [status, state] = useState("Loading diary…"),
    [scan, enable] = useState(false),
    [msg, tell] = useState(""),
    [span, range] = useState(7),
    [filter, by] = useState("All"),
    [offset, move] = useState(0),
    [role, view] = useState("Family"),
    [idx, pick] = useState(0),
    [doc, edit] = useState(""),
    [q, ask] = useState(""),
    [answer, reply] = useState(""),
    [tick, update] = useState(""),
    [busy, wait] = useState(false);
  const [person, choosePerson] = useState<any>(null);
  const version = useRef(0),
    pending = useRef(Promise.resolve()),
    conflict = useRef(false);
  const [local, isLocal] = useState(false),
    [login, sign] = useState(false),
    [scope, identify] = useState(""),
    [ctx, context] = useState("Fasting"),
    [voiceValue, heard] = useState(""),
    [large, enlarge] = useState(false);
  const dirty = useRef<any>(null),
    saving = useRef(false),
    account = useRef("");
  async function flush() {
    if (saving.current || conflict.current || !dirty.current) return;
    saving.current = true;
    while (dirty.current) {
      const patch = dirty.current;
      try {
        const r = await fetch("/api/care", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-glyco": "1" },
          body: JSON.stringify({
            ...patch,
            revision: version.current,
            scope: account.current,
          }),
        });
        if (!r.ok) {
          conflict.current = true;
          state(
            r.status === 409
              ? "Changed elsewhere · reload"
              : r.status === 401
                ? "Sign in again"
                : "Unable to save · check details",
          );
          break;
        }
        version.current = ((await r.json()) as any).revision;
        if (dirty.current === patch) dirty.current = null;
        state("Private workspace");
      } catch {
        state("Offline · changes pending");
        break;
      }
    }
    saving.current = false;
  }
  useEffect(() => {
    let done = false;
    const refresh = async () => {
      if (dirty.current) {
        await flush();
        return;
      }
      try {
        const r = await fetch("/api/care", { cache: "no-store" });
        const value: any = await r.json();
        if (done || dirty.current) return;
        if (!r.ok) {
          if (value.local) {
            sign(true);
            return;
          }
          throw Error();
        }
        if (account.current && account.current !== value.scope) {
          location.reload();
          return;
        }
        if (!account.current || value.revision > version.current) {
          const initial = !account.current;
          account.current = value.scope;
          identify(value.scope);
          version.current = value.revision;
          set(value.data || seed());
          enable(value.scan);
          isLocal(!!value.local);
          state("Private workspace");
          if (initial && value.local && !value.data) open("Welcome");
        }
      } catch {
        if (!account.current)
          state("Cannot open diary. Check your connection and reload.");
      }
    };
    const guard = (e: BeforeUnloadEvent) => {
      if (dirty.current) {
        e.preventDefault();
        e.returnValue = true;
      }
    };
    const t = setInterval(() => {
      update(now());
      refresh();
    }, 20000);
    window.addEventListener("online", refresh);
    window.addEventListener("beforeunload", guard);
    navigator.serviceWorker?.register("/sw.js").catch(() => {});
    update(now());
    refresh();
    return () => {
      done = true;
      clearInterval(t);
      window.removeEventListener("online", refresh);
      window.removeEventListener("beforeunload", guard);
    };
  }, []);
  useEffect(() => {
    if (!s) return;
    for (const m of s.meds) {
      const key = day() + m.id;
      const mins =
        (Date.parse(now() + "Z") - Date.parse(day() + "T" + m.time + "Z")) /
        60000;
      const token = account.current + key + (mins >= 30 ? "followup" : "first");
      if (
        (mins === 0 || mins === 30) &&
        !s.log[key] &&
        !sessionStorage[token]
      ) {
        sessionStorage[token] = "1";
        tell("Scheduled reminder · " + m.name);
        if (s.profile.easy && window.speechSynthesis) {
          const u = new SpeechSynthesisUtterance(
            s.profile.language === "বাংলা"
              ? "ওষুধের সময় দেখুন"
              : s.profile.language === "हिन्दी"
                ? "दवा का समय देखें"
                : "Check your medicine schedule",
          );
          u.lang =
            s.profile.language === "বাংলা"
              ? "bn-IN"
              : s.profile.language === "हिन्दी"
                ? "hi-IN"
                : "en-IN";
          speechSynthesis.speak(u);
        }
        if ("Notification" in window && Notification.permission === "granted")
          try {
            new Notification("GlycoSaathi • Check your medicine schedule");
          } catch {}
      }
    }
  }, [s, tick]);
  useEffect(() => {
    if (msg) {
      const t = setTimeout(() => tell(""), 4200);
      return () => clearTimeout(t);
    }
  }, [msg]);
  if (login) return <Login />;
  if (!s)
    return (
      <main>
        <section>{status}</section>
      </main>
    );
  const p = s.profile,
    t = tr[p.language],
    date = day(offset),
    today = day(),
    meds = [...s.meds].sort((a, b) => a.time.localeCompare(b.time)),
    due = meds.filter((m) => low(m, p)),
    taken = meds.filter((m) => s.log[today + m.id] === "Taken").length;
  const readings = [...s.readings].sort((a, b) => b.time.localeCompare(a.time)),
    rows = readings.filter((r) => filter === "All" || r.context === filter),
    latest = rows[0];
  const l = (key: string) => translate(p.language, key);
  const contacts = directory(p);
  function editPerson(c: any) {
    choosePerson(c);
    open(c ? "Edit contact" : "Add contact");
  }
  function storeContacts(list: any[]) {
    if (list.length > 16) return tell("Limit of 16 contacts");
    save(
      { profile: { ...p, contacts: list, contact: "", phone: "" } },
      "Contacts updated",
    );
  }
  const alerts = [
    ...notices(s, now()).map((a: any) => a.message),
    ...due.map(
      (m) =>
        m.name +
        " · " +
        Math.floor(m.count / m.units) +
        " days left · " +
        (m.status || "Refill due"),
    ),
    ...meds
      .filter((m) => !s.log[today + m.id] && m.time <= now().slice(11))
      .map((m) => m.name + " · unconfirmed at " + format(m.time)),
    ...(p.visit ? ["Appointment · " + p.visit] : []),
  ];
  const dish = (d: string, i: number) => {
    const list = choices(p, i),
      a = s.meals[d + i];
    return list.includes(a)
      ? a
      : list[
          (p.anchor
            ? Math.abs(
                Math.round((Date.parse(d) - Date.parse(p.anchor)) / 86400000),
              )
            : 0) % list.length
        ];
  };
  function save(patch: any, note: string) {
    const next = {
      ...s,
      ...patch,
      events: [now().replace("T", " ") + " · " + note, ...s.events].slice(
        0,
        60,
      ),
    };
    if (JSON.stringify(next).length > 1150000)
      return tell("Diary full. Remove a photo or document.");
    if (conflict.current) {
      tell("Resolve the save conflict first");
      return;
    }
    set(next);
    open("");
    tell(note);
    dirty.current = {
      data: next,
      reset: note === "Diary reset" || dirty.current?.reset,
    };
    state("Saving…");
    flush();
  }
  function navTo(i: number) {
    go(i);
    toggle(false);
    open("");
    by("All");
    move(0);
    window.scrollTo(0, 0);
  }
  function change(m: any, patch: any, note: string) {
    save(
      {
        meds: s.meds.map((a: any) => (a.id === m.id ? { ...a, ...patch } : a)),
      },
      note,
    );
  }
  function exportCalendar() {
    const url = URL.createObjectURL(
      new Blob([calendar(meds)], { type: "text/calendar" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "GlycoSaathi.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  async function requestRefill() {
    const text =
      "Could you help me arrange a medicine refill? Please call me to confirm.";
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        tell("Request copied. Paste it in your family chat.");
      }
    } catch {
      tell("No request shared.");
    }
  }
  function dose(m: any) {
    const key = today + m.id,
      undo = s.log[key];
    if (!undo && m.expiry && m.expiry < today)
      return tell("Expired stock. Check the pack with your pharmacist.");
    if (!undo && m.count < m.units) {
      tell("Check your inventory and record the refill first");
      return;
    }
    save(
      {
        log: { ...s.log, [key]: undo ? undefined : "Taken" },
        meds: s.meds.map((a: any) =>
          a.id === m.id
            ? { ...a, count: a.count + (undo ? 1 : -1) * a.units }
            : a,
        ),
      },
      undo ? "Confirmation undone" : "Dose recorded",
    );
  }
  function title(name: string, i: number) {
    return (
      <div className="line">
        <h2>{name}</h2>
        <button className="link" onClick={() => navTo(i)}>
          {l("View all")}
        </button>
      </div>
    );
  }
  const logBtn = (
    <button
      className="primary"
      onClick={() => {
        heard("");
        open("Log glucose");
      }}
    >
      <Plus />
      {t[1]}
    </button>
  );
  const chart = (
    <section className="chart">
      <div className="line">
        <h2>
          <Droplet />
          {l("Glucose trends")}
        </h2>
        <select
          aria-label="Period"
          value={span}
          onChange={(e) => range(+e.target.value)}
        >
          {[7, 14, 30].map((n) => (
            <option key={n} value={n}>
              {n} days
            </option>
          ))}
        </select>
      </div>
      {latest && (
        <>
          <div className="stat">
            {latest.value} <small>mg/dL</small>
            <span className="badge">{l(latest.context)}</span>
          </div>
          <small>
            Last reading · {dateLabel(latest.time.slice(0, 10))},{" "}
            {format(latest.time.slice(11))} IST
          </small>
        </>
      )}
      <Graph rows={rows} span={span} />
      <div className="line foot">
        <small>Daily average · mg/dL</small>
        <button
          className="link"
          onClick={() => (page === 0 ? navTo(1) : open("Log glucose"))}
        >
          {l(page === 0 ? "See history" : "Add reading")}
        </button>
      </div>
    </section>
  );
  const schedule = (
    <section>
      {title(t[2], 2)}
      <div className="progress">
        <div style={{ width: (100 * taken) / (meds.length || 1) + "%" }} />
      </div>
      <small>
        {taken} of {meds.length} doses confirmed today
      </small>
      {meds.slice(0, 3).map((m, i) => (
        <div className="item" key={m.id}>
          <i className={"tone" + i}>
            <Pill />
          </i>
          <div className="grow">
            <strong>{m.name}</strong>
            <small>
              {format(m.time)} · {m.units} tab
            </small>
          </div>
          <button
            className={s.log[today + m.id] ? "done" : "outline"}
            onClick={() => dose(m)}
          >
            {s.log[today + m.id] ? (
              <>
                <Check />
                {t[4]}
              </>
            ) : (
              l("Mark taken")
            )}
          </button>
        </div>
      ))}
      {!meds.length && (
        <button onClick={() => open("Add medicine")}>
          {l("Add medicine")}
        </button>
      )}
      {due.length > 0 && (
        <button className="warning" onClick={() => navTo(2)}>
          <RefreshCw />
          {due.length} {t[5].toLowerCase()} due
        </button>
      )}
    </section>
  );
  function meals() {
    return (
      <section>
        {title(
          page === 0 ? l("Today’s meals") : dateLabel(date) + " · Meal plan",
          3,
        )}
        <div className="mealgrid">
          {slots.map((a, i) => {
            let j = dish(date, i),
              f = food[j];
            return (
              <button
                key={i}
                onClick={() => {
                  pick(i);
                  open(a);
                }}
              >
                {j < 4 ? (
                  <img src={"/dish" + j + ".webp"} alt="" />
                ) : (
                  <i className={"tone" + i}>
                    <Utensils />
                  </i>
                )}
                <div>
                  <small>
                    {l(a)} {s.eaten[date + i] ? "✓" : ""}
                  </small>
                  <strong>{f?.[0] || "No match"}</strong>
                  <small>
                    {f ? "₹" + f[3] + " estimate" : "Review preferences"}
                  </small>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    );
  }
  const docs = (
    <>
      {s.documents.map((d: any, i: number) => (
        <section key={i}>
          <div className="line">
            <h3>{d.name}</h3>
            {page === 5 && (
              <button
                onClick={() =>
                  save(
                    {
                      documents: s.documents.filter(
                        (_: any, j: number) => i !== j,
                      ),
                    },
                    "Entry removed",
                  )
                }
              >
                <Trash2 />
              </button>
            )}
          </div>
          <small>
            {d.kind} · {d.date}
          </small>
          <p className="pre">{d.text}</p>
        </section>
      ))}
    </>
  );
  const report = (
    <>
      <section>
        <h2>
          {p.name} · {p.type}
        </h2>
        <p>
          {p.city} · Age {p.age || "—"} · {today} IST
        </p>
        <p>Next appointment · {p.visit || "Unscheduled"}</p>
        <p>Care plan · {p.plan || "No instructions recorded"}</p>
        <p>Food exclusions · {p.exclude || "None entered"}</p>
        <h3>
          Confirmed today · {taken}/{meds.length}
        </h3>
        {meds.map((m) => (
          <p key={m.id}>
            {m.name} · {m.time} · {s.log[today + m.id] || "Unconfirmed"}
          </p>
        ))}
      </section>
      <section>
        <h2>Last 7 days</h2>
        {contexts.map((c) => {
          const list = readings.filter(
            (r) => r.time.slice(0, 10) >= day(-6) && r.context === c,
          );
          return list.length ? (
            <p key={c}>
              {c} · average{" "}
              {Math.round(list.reduce((a, r) => a + r.value, 0) / list.length)}{" "}
              mg/dL across {list.length} entries
            </p>
          ) : null;
        })}
        <h3>Meals & readings</h3>
        <p>
          Same-day entries only. Timing and other factors matter. This
          comparison cannot establish cause.
        </p>
        {Array.from({ length: 7 }, (_, i) => day(-i)).map((d) => (
          <div className="item" key={d}>
            <b>{dateLabel(d)}</b>
            <div>
              {slots
                .map((_, i) => s.eaten[d + i])
                .filter(Boolean)
                .join(", ") || "No meals logged"}
              <small>
                {readings
                  .filter((r) => r.time.startsWith(d))
                  .map(
                    (r) =>
                      r.time.slice(11) +
                      " " +
                      r.context +
                      " " +
                      r.value +
                      " mg/dL " +
                      r.note,
                  )
                  .join(" · ")}
              </small>
            </div>
          </div>
        ))}
      </section>
      {s.notes.map((a: string, i: number) => (
        <section key={i}>{a}</section>
      ))}
    </>
  );
  function guide(input: string) {
    const k = input.toLowerCase(),
      lang = p.language;
    const value = k.match(
      /(?:log glucose|शुगर दर्ज करें|শর্করা লিখুন)\s+([0-9]{1,4})/,
    );
    if (value) {
      heard(value[1]);
      open("Log glucose");
      return;
    }
    const lines =
      lang === "বাংলা"
        ? [
            "সর্বশেষ শর্করা",
            "ওষুধ",
            "অবশিষ্ট",
            "আজকের খাবার",
            "শর্করা, ওষুধ বা খাবার সম্পর্কে জিজ্ঞাসা করুন।",
          ]
        : lang === "हिन्दी"
          ? [
              "पिछली शुगर",
              "दवाइयाँ",
              "शेष",
              "आज का भोजन",
              "शुगर, दवा या भोजन के बारे में पूछें।",
            ]
          : [
              "Latest glucose",
              "Schedule",
              "Remaining",
              "Today’s meals",
              "Ask about glucose, medicines, refills or meals. For treatment questions, consult your clinician.",
            ];
    reply(
      /sugar|glucose|শর্করা|শुगर|शुगर/.test(k)
        ? lines[0] + " · " + (readings[0]?.value || "—") + " mg/dL"
        : /refill|stock|left|বাকি|রিফিল|बाकी/.test(k)
          ? lines[2] +
            " · " +
            meds.map((m) => m.name + " × " + m.count).join(", ")
          : /medicine|pill|dose|ওষুধ|दवा/.test(k)
            ? lines[1] +
              " · " +
              meds.map((m) => m.time + " " + m.name).join(", ")
            : /meal|food|খাবার|भोजन/.test(k)
              ? lines[3] +
                " · " +
                slots.map((_, i) => food[dish(today, i)]?.[0]).join(", ")
              : lines[4],
    );
  }
  const locale =
    p.language === "বাংলা"
      ? "bn-IN"
      : p.language === "हिन्दी"
        ? "hi-IN"
        : "en-IN";
  function voice() {
    const w = window as any,
      R = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!R) return tell("Voice input unavailable in this browser");
    const r = new R();
    r.lang = locale;
    r.onresult = (e: any) => {
      const a = e.results[0][0].transcript;
      ask(a);
      guide(a);
    };
    r.onerror = () => tell("Microphone or voice recognition unavailable");
    r.start();
    tell("Listening…");
  }
  const filename = s.demo ? "Fictional demo" : "Test profile";
  const j = dish(date, idx),
    f = food[j];
  function submit(e: any) {
    e.preventDefault();
    const a: any = Object.fromEntries(new FormData(e.currentTarget));
    if (modal === "Add contact" || modal === "Edit contact") {
      const existing = modal === "Edit contact" ? person : null;
      const entry = {
        ...a,
        id: existing?.id || crypto.randomUUID(),
        topics: new FormData(e.currentTarget).getAll("topics"),
      };
      if (
        a.link &&
        contacts.some((v: any) => v.id !== entry.id && v.link === a.link)
      )
        return tell("Account already linked to a contact");
      storeContacts([...contacts.filter((v: any) => v.id !== entry.id), entry]);
      return;
    }
    if (modal === "Profile") {
      if (a.dob) {
        const age = calendarAge(a.dob, today);
        if (age < 18 || age > 120) return tell("Use an adult demo profile");
        a.age = String(age);
      }
      if (a.lower && a.upper && +a.lower >= +a.upper)
        return tell("Check the order of the range");
    }
    if (modal === "Daily check-in")
      save({ lifestyle: { ...s.lifestyle, [today]: a } }, "Check-in saved");
    if (modal === "Log glucose") {
      if (a.context === "After meal" && a.meal && a.meal !== "None")
        a.note = "[" + a.meal + "] " + a.note;
      heard("");
      save(
        { readings: [...s.readings, { ...a, value: +a.value }] },
        "Glucose saved",
      );
      by("All");
    }
    if (modal === "Edit medicine" || modal === "Add medicine") {
      const existing = modal === "Edit medicine" ? meds[idx] : null;
      if (
        !a.name.trim() ||
        meds.some(
          (m) =>
            m.id !== existing?.id &&
            m.name.trim().toLowerCase() === a.name.trim().toLowerCase() &&
            m.time === a.time,
        )
      )
        return tell("Enter a unique medicine and time");
      if (existing && s.log[today + existing.id] && +a.units !== existing.units)
        return tell("Cannot edit quantity after confirmation today");
      const item = {
        ...existing,
        ...a,
        id: existing?.id || crypto.randomUUID(),
        start: existing?.start || today,
        units: +a.units,
        count: +a.count,
        status: existing?.status || "",
      };
      save(
        {
          meds: existing
            ? meds.map((m) => (m.id === existing.id ? item : m))
            : [...s.meds, item],
        },
        "Medicine saved",
      );
    }
    if (modal === "Record refill")
      save(
        {
          meds: meds.map((m: any, i: number) =>
            i === idx
              ? {
                  ...m,
                  count: m.count + +a.qty,
                  expiry: a.expiry,
                  batch: a.batch,
                  status: "",
                }
              : m,
          ),
          refills: [
            { name: meds[idx].name, qty: +a.qty, date: today, price: +a.price },
            ...(s.refills || []),
          ],
        },
        "Refill recorded",
      );
    if (modal === "Profile" || modal === "Food preferences")
      save({ profile: { ...p, ...a } }, "Preferences saved");
    if (modal === "Add document")
      save(
        {
          documents: [
            { name: a.name, text: doc, kind: a.kind, date: a.date },
            ...s.documents,
          ],
        },
        "Reviewed text saved",
      );
    if (modal === "Doctor note")
      save(
        {
          notes: [today + " · " + a.note, ...s.notes],
          profile: { ...p, plan: a.plan },
        },
        "Demo care plan saved",
      );
  }
  async function analyze() {
    const el = document.querySelector("#upload") as HTMLInputElement,
      file = el.files?.[0];
    if (!file || file.size > 3000000)
      return tell("Select a JPG, PNG or PDF under 3 MB");
    const kind = (
      document.querySelector('[name="kind"]') as unknown as HTMLSelectElement
    ).value;
    if (
      !confirm(
        "Send this fictional file to Google Gemini for extraction? Never send personal records.",
      )
    )
      return;
    wait(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await fetch("/api/scan", {
          method: "POST",
          headers: { "x-glyco": "1", "Content-Type": "application/json" },
          body: JSON.stringify({
            kind,
            mimeType: file.type,
            data: String(reader.result).split(",")[1],
          }),
        });
        if (!res.ok) throw Error();
        edit(((await res.json()) as any).result.slice(0, 8000));
      } catch {
        tell("Could not read file. Enter text manually.");
      } finally {
        wait(false);
      }
    };
    reader.onerror = () => wait(false);
    reader.readAsDataURL(file);
  }
  const foodForm = (
    <>
      {select(
        "Regional preference",
        "region",
        ["Mixed", "Bengal", "North", "South", "West"],
        p.region,
      )}
      {select(
        "Food preference",
        "diet",
        ["Vegetarian", "Includes fish", "Vegan", "Jain-style"],
        p.diet,
      )}
      {field("Maximum ₹ per dish", "budget", p.budget, "number", {
        min: 1,
        required: true,
      })}
      {field("Exclude keywords, separated by commas", "exclude", p.exclude)}
      {field("Ingredients at home, separated by commas", "pantry", p.pantry)}
      <small>
        Jain-style filters common roots and sprouts by name. Keyword filters use
        abbreviated ingredient lists. Check every ingredient for allergies
        before use.
      </small>
    </>
  );
  const saveBtn = (
    <button className="primary" disabled={busy}>
      {l("Save changes")}
    </button>
  );
  return (
    <div
      lang={locale}
      className={(large || p.easy ? "large " : "") + (p.easy ? "senior" : "")}
    >
      <aside className={menu ? "show" : ""}>
        <div className="brand">
          <img src="/favicon.svg" />
          GlycoSaathi
        </div>
        {nav.map((n, i) => {
          const Icon = icons[i];
          return (
            <div key={n}>
              {[0, 4, 7].includes(i) && (
                <small className="caption">
                  {l(
                    i === 0
                      ? "My health"
                      : i === 4
                        ? "Care & records"
                        : "Support",
                  )}
                </small>
              )}
              <button
                className={page === i ? "active" : ""}
                onClick={() => navTo(i)}
              >
                <Icon />
                {i === 3 ? t[3] : l(n)}
                {i === 2 && due.length > 0 && <em>{due.length}</em>}
              </button>
            </div>
          );
        })}
        <div className="bottom">
          <button onClick={() => open("Emergency help")}>
            <Phone />
            {l("Emergency help")}
          </button>
          <small>{status}</small>
        </div>
      </aside>
      {menu && <div className="shade" onClick={() => toggle(false)} />}
      <main>
        <header>
          <button
            className="mobile"
            aria-label="Menu"
            onClick={() => toggle(true)}
          >
            <Menu />
          </button>
          <b>{l(nav[page])}</b>
          <div className="grow" />
          <small className="demo">{l(filename)}</small>
          <select
            className="locale"
            aria-label="Quick language"
            value={p.language}
            onChange={(e) =>
              save(
                { profile: { ...p, language: e.target.value } },
                "Language updated",
              )
            }
          >
            <option value="English">EN</option>
            <option value="বাংলা">বাংলা</option>
            <option value="हिन्दी">हिन्दी</option>
          </select>
          <button
            className="sos headSOS"
            onClick={() => open("Emergency help")}
          >
            SOS
          </button>
          <button
            className="bell"
            aria-label="Notifications"
            onClick={() => open("Notifications")}
          >
            <Bell />
            {!!alerts.length && <u />}
          </button>
          <button onClick={() => navTo(9)}>
            <i className="avatar">
              {p.name
                .split(" ")
                .map((a: string) => a[0])
                .join("")
                .slice(0, 2)}
            </i>
            <span>{p.name}</span>
            <ChevronDown />
          </button>
        </header>
        <article key={page}>
          {dirty.current && status !== "Saving…" && (
            <section className="warning">
              {status}. Keep this tab open.{" "}
              <button
                onClick={() => {
                  const a = document.createElement("a");
                  a.href = URL.createObjectURL(
                    new Blob([JSON.stringify(s, null, 2)], {
                      type: "application/json",
                    }),
                  );
                  a.download = "unsaved-diary.json";
                  a.click();
                  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
                }}
              >
                Export pending copy
              </button>
              <button
                onClick={() => (conflict.current ? location.reload() : flush())}
              >
                {conflict.current ? "Reload" : "Retry"}
              </button>
            </section>
          )}
          {page === 0 ? (
            <>
              <div className="hero">
                <div>
                  <CalendarDays />
                  {new Date(today + "T12:00").toLocaleDateString("en-IN", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </div>
                <h1>
                  {l("Namaste")}, {p.name.split(" ")[0]}!
                </h1>
                <p>{l("Here’s your health overview for today.")}</p>
                <div>
                  {logBtn}
                  <button onClick={() => open("Quick log")}>
                    {l("Quick log")} <ChevronDown />
                  </button>
                </div>
              </div>
              <Patient {...{ s, open, navTo, meds, dose, save, tell }} />
              <div className="grid">
                {chart}
                {schedule}
              </div>
              {meals()}
            </>
          ) : (
            <div className="line">
              <h1>{l(nav[page])}</h1>
              {page === 1 ? (
                logBtn
              ) : page === 2 ? (
                <button
                  className="primary"
                  onClick={() => open("Add medicine")}
                >
                  <Plus />
                  {l("Add medicine")}
                </button>
              ) : page === 3 ? (
                <button onClick={() => open("Food preferences")}>
                  <Settings />
                  {l("Preferences")}
                </button>
              ) : page === 6 ? (
                <button onClick={() => window.print()}>
                  <Printer />
                  {l("Print / PDF")}
                </button>
              ) : null}
            </div>
          )}
          {page === 1 && (
            <>
              <div className="tabs">
                {["All", ...contexts].map((c) => (
                  <button
                    className={filter === c ? "active" : ""}
                    key={c}
                    onClick={() => by(c)}
                  >
                    {l(c)}
                  </button>
                ))}
              </div>
              {chart}
              <Patterns readings={readings} s={s} />
              <section>
                <h2>{l("Reading history")}</h2>
                {!rows.length && <p>No entries yet.</p>}
                {rows.map((r, i) => (
                  <div className="item" key={i}>
                    <Droplet />
                    <div className="grow">
                      <strong>
                        {r.value} mg/dL · {r.context}
                      </strong>
                      <small>
                        {r.time.replace("T", " ")} IST · {r.note}
                      </small>
                    </div>
                    <button
                      aria-label="Delete reading"
                      onClick={() =>
                        confirm("Remove this reading?") &&
                        save(
                          { readings: s.readings.filter((a: any) => a !== r) },
                          "Reading removed",
                        )
                      }
                    >
                      <Trash2 />
                    </button>
                  </div>
                ))}
              </section>
            </>
          )}
          {page === 2 && (
            <>
              <section>
                <h2>Daily reminders</h2>
                <p>
                  One fixed daily time per medicine, in IST. Keep this tab
                  active for reminders. Confirm only doses actually taken.
                  Unconfirmed entries never reduce inventory.
                </p>
                <button
                  onClick={async () =>
                    tell(
                      "Notification" in window
                        ? "Notifications · " +
                            (await Notification.requestPermission())
                        : "Browser notifications unavailable",
                    )
                  }
                >
                  Enable browser alerts
                </button>{" "}
                {!!meds.length && (
                  <button onClick={exportCalendar}>
                    Export calendar (.ics)
                  </button>
                )}
                <p>
                  Import into a calendar that supports alerts. Check the times
                  and remove old reminders manually after schedule changes.
                </p>
                {!!due.length && (
                  <button onClick={requestRefill}>Share refill request</button>
                )}
              </section>
              {meds.map((m, i) => (
                <section key={m.id}>
                  <div className="line">
                    <h2>
                      <Face data={m} medicine />
                      {m.name}
                    </h2>
                    <button
                      onClick={() => {
                        pick(i);
                        open("Edit medicine");
                      }}
                    >
                      Edit pack
                    </button>
                    <button
                      aria-label="Remove schedule"
                      onClick={() =>
                        confirm("Remove this schedule?") &&
                        save(
                          { meds: meds.filter((a) => a !== m) },
                          "Schedule removed",
                        )
                      }
                    >
                      <Trash2 />
                    </button>
                  </div>
                  <p>
                    {format(m.time)} · {m.units} tablet(s) daily · {m.count} in
                    stock · about {Math.floor(m.count / m.units)} days left
                  </p>
                  <small>
                    {m.batch && "Batch " + m.batch + " · "}
                    {m.barcode && "Code " + m.barcode + " · "}
                    {m.expiry && "Expiry " + m.expiry}
                  </small>
                  {expiration(m, today) && (
                    <div className="warning">{expiration(m, today)}</div>
                  )}
                  <div className="tabs">
                    <button className="primary" onClick={() => dose(m)}>
                      {s.log[today + m.id]
                        ? l("Undo confirmation")
                        : l("Mark taken")}
                    </button>
                    <button
                      onClick={() => {
                        pick(i);
                        open("Record refill");
                      }}
                    >
                      {l("Record refill")}
                    </button>
                    {low(m, p) && (
                      <span className="warning">
                        {m.status || "Refill due"}
                      </span>
                    )}
                  </div>
                </section>
              ))}
            </>
          )}
          {page === 2 && (
            <>
              <MedReview s={s} />
              <Team tell={tell} mode="alerts" scope={scope} />
            </>
          )}
          {page === 3 && (
            <>
              <div className="tabs">
                {Array.from({ length: 7 }, (_, i) => (
                  <button
                    key={i}
                    className={offset === i ? "active" : ""}
                    onClick={() => move(i)}
                  >
                    {i ? dateLabel(day(i)) : t[0]}
                  </button>
                ))}
              </div>
              {meals()}
              <section>
                <h2>
                  <ShoppingBasket />
                  Shopping list · ₹
                  {slots.reduce(
                    (a, _, i) => a + (food[dish(date, i)]?.[3] || 0),
                    0,
                  )}{" "}
                  estimated
                </h2>
                <p>
                  {Array.from(
                    new Set(
                      slots.flatMap(
                        (_, i) => food[dish(date, i)]?.[2].split(", ") || [],
                      ),
                    ),
                  ).join(" · ")}
                </p>
                <small>
                  {p.region} · {p.diet} · ₹{p.budget} max per dish. Photos are
                  illustrative. Tap a dish to review, swap or log it.
                </small>
              </section>
              <section>
                <h2>Glucose & food diary</h2>
                <p>
                  {p.plan || "Use your agreed portion plan."} Review same-day
                  glucose and food entries together. No automatic diet changes
                  are made from readings.
                </p>
                <button onClick={() => navTo(6)}>See patterns</button>
              </section>
              <Kitchen dish={dish} />
            </>
          )}
          {page === 4 && (
            <>
              <People p={p} edit={editPerson} />
              <Team tell={tell} scope={scope} />
              <section>
                <h2>
                  <Users />
                  Demo role previews
                </h2>
                <p>
                  Private role simulation. Toggle which information appears in
                  each preview. No invitations or messages are sent.
                </p>
                {["Family", "Doctor"].map((r) => (
                  <div className="item" key={r}>
                    <strong className="grow">
                      {r} preview {r === "Family" && p.contact}
                    </strong>
                    <button
                      onClick={() =>
                        save(
                          { access: { ...s.access, [r]: !s.access[r] } },
                          r + " permission changed",
                        )
                      }
                    >
                      {s.access[r] ? "Hide preview" : "Show preview"}
                    </button>
                  </div>
                ))}
              </section>
              <div className="tabs">
                {["Family", "Doctor"].map((r) => (
                  <button
                    key={r}
                    className={role === r ? "active" : ""}
                    onClick={() => view(r)}
                  >
                    {r} view
                  </button>
                ))}
              </div>
              {!s.access[role] ? (
                <section>Access disabled</section>
              ) : role === "Family" ? (
                <section>
                  <h2>
                    {p.name} · {taken}/{meds.length} confirmed
                  </h2>
                  {!due.length && <p>No refills due.</p>}
                  {due.map((m) => (
                    <div key={m.id} className="item">
                      <div className="grow">
                        {m.name}
                        <small>{m.count} tablets left</small>
                      </div>
                      <button
                        onClick={() =>
                          change(
                            m,
                            {
                              status: m.status ? "" : "Family arranging refill",
                            },
                            "Refill status updated",
                          )
                        }
                      >
                        {m.status ? "Release request" : "I’ll arrange it"}
                      </button>
                    </div>
                  ))}
                </section>
              ) : (
                <>
                  <button onClick={() => open("Doctor note")}>
                    <Stethoscope />
                    Add review
                  </button>
                  {report}
                  {docs}
                </>
              )}
            </>
          )}
          {page === 5 && (
            <>
              <section>
                <h2>
                  <FilePlus />
                  Document journal
                </h2>
                <p>
                  Keep reviewed prescription, food and lab notes. Only text is
                  saved. Use fictional records.
                </p>
                <button
                  className="primary"
                  onClick={() => {
                    edit("");
                    open("Add document");
                  }}
                >
                  {l("Add document")}
                </button>
              </section>
              <Labs docs={s.documents} />
              {docs}
            </>
          )}
          {page === 6 && (
            <>
              {report}
              {chart}
              <Patterns s={s} readings={readings} />
              <section>
                <h2>Daily check-ins</h2>
                {Object.keys(s.lifestyle || {})
                  .sort()
                  .reverse()
                  .slice(0, 7)
                  .map((d) => (
                    <p key={d}>
                      {d} · {s.lifestyle[d].steps} steps ·{" "}
                      {s.lifestyle[d].sleep} h sleep · {s.lifestyle[d].water} ml
                      water
                    </p>
                  ))}
                <button onClick={() => open("Daily check-in")}>
                  Update today
                </button>
              </section>
              <section>
                <h2>Activity timeline</h2>
                {s.events.map((a: string, i: number) => (
                  <p key={i}>{a}</p>
                ))}
              </section>
            </>
          )}
          {page === 7 && (
            <section>
              <h2>
                <MessageCircle />
                Ask your diary
              </h2>
              <p>
                Keyword search in English, हिन्दी and বাংলা. Voice availability
                depends on your browser. Speech may be processed by its
                provider.
              </p>
              <div className="tabs">
                {["Glucose", "Medicines", "Refills", "Meals"].map((a) => (
                  <button
                    key={a}
                    onClick={() => {
                      ask(a);
                      guide(a);
                    }}
                  >
                    {a}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  guide(q);
                }}
              >
                <input
                  placeholder="How many tablets are left?"
                  value={q}
                  onChange={(e) => ask(e.target.value)}
                />
                <div className="tabs">
                  <button className="primary">Ask</button>
                  <button type="button" onClick={voice}>
                    <Mic />
                    Speak
                  </button>
                </div>
              </form>
              {scan && (
                <button
                  disabled={busy || !q.trim()}
                  onClick={async () => {
                    if (
                      !confirm(
                        "Send this app question to Gemini? Use fictional details only.",
                      )
                    )
                      return;
                    wait(true);
                    try {
                      reply(
                        (await api({ kind: "Guide", query: q }, "/api/scan"))
                          .result,
                      );
                    } catch {
                      tell("AI request failed");
                    } finally {
                      wait(false);
                    }
                  }}
                >
                  Ask Gemini about the app
                </button>
              )}
              {answer && (
                <div className="response">
                  {answer}
                  <button
                    onClick={() => {
                      if (!window.speechSynthesis)
                        return tell("Speech unavailable");
                      const u = new SpeechSynthesisUtterance(answer);
                      u.lang = locale;
                      speechSynthesis.speak(u);
                    }}
                  >
                    <Volume2 />
                    Read aloud
                  </button>
                </div>
              )}
            </section>
          )}
          {page === 8 && (
            <>
              <section>
                <h2>Designing for Indian households</h2>
                <p>
                  Our working hypothesis is that a shared refill task, a
                  familiar kitchen and one daily diary make coordination easier.
                  Test this with fictional profiles before considering any
                  patient study. No clinical outcomes or user interviews are
                  claimed.
                </p>
              </section>
              {links.map(([name, url, info]) => (
                <section key={url}>
                  <h2>{name}</h2>
                  <p>{info}</p>
                  <a href={url} target="_blank" rel="noreferrer">
                    Open source
                  </a>
                </section>
              ))}
            </>
          )}
          {page === 9 && (
            <>
              <section>
                <h2>
                  <Face data={p} />
                  {p.name}
                </h2>
                <p>
                  {p.age} · {p.city} · {p.type} · {p.language}
                </p>
                <div className="tabs">
                  <button onClick={() => open("Profile")}>
                    {l("Edit profile")}
                  </button>
                  <button onClick={() => open("Food preferences")}>
                    {l("Food preferences")}
                  </button>
                  <button onClick={() => enlarge(!large)}>
                    Toggle large text
                  </button>
                  <button
                    onClick={() =>
                      save({ profile: { ...p, easy: !p.easy } }, "View changed")
                    }
                  >
                    {p.easy ? "Standard view" : "Senior mode"}
                  </button>
                </div>
                <details>
                  <summary>Personal and medical history</summary>
                  {Object.entries({
                    Birth: p.dob,
                    Gender: p.gender,
                    Blood: p.blood,
                    Height: p.height,
                    Weight: p.weight,
                    Phone: p.mobile,
                    Email: p.email,
                    Address: [p.address, p.district, p.state, p.pin]
                      .filter(Boolean)
                      .join(", "),
                    Diagnosed: p.diagnosed,
                    Conditions: p.conditions,
                    "Medicine allergies": p.allergies,
                    "Food allergies": p.foodAllergy,
                    Surgeries: p.surgery,
                    History: p.history,
                    Doctor: p.doctor,
                    Hospital: p.hospital,
                    Plan: p.plan,
                    Medicines: meds.map((m) => m.name).join(", "),
                  }).map(([k, v]) =>
                    v ? (
                      <p key={k}>
                        <b>{k}</b> · {String(v)}
                      </p>
                    ) : null,
                  )}
                </details>
                <HealthCard p={p} meds={meds} />
              </section>
              <People p={p} edit={editPerson} />
              <section>
                <h2>Demo workspace</h2>
                <p>
                  Navigation, quick actions and voice queries support English,
                  বাংলা and हिन्दी. Detailed guidance remains in English.
                </p>
                {local && (
                  <button
                    onClick={async () => {
                      if (dirty.current) return tell("Save changes first");
                      await api({ operation: "logout" }, "/api/auth");
                      location.reload();
                    }}
                  >
                    Sign out
                  </button>
                )}
                <p>
                  {status} · Use fictional records only. Reset replaces your
                  current diary. Printed files and previously shared messages
                  stay outside the app.
                </p>
                <div className="tabs">
                  {[false, true].map((a) => (
                    <button
                      key={String(a)}
                      onClick={() => {
                        if (
                          confirm(
                            "Replace all current entries and revoke outgoing connections?",
                          )
                        ) {
                          save(seed(a), "Diary reset");
                          reply("");
                          ask("");
                          edit("");
                          navTo(0);
                        }
                      }}
                    >
                      {a ? "Restore demo" : "Start empty"}
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}
          <footer>
            Fictional records only · {status} · India (IST) · No medical advice
          </footer>
        </article>
      </main>
      {modal && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !busy) open("");
          }}
        >
          <section role="dialog" aria-modal="true" aria-label={modal}>
            <div className="line">
              <h2>{l(modal)}</h2>
              <button
                disabled={busy}
                aria-label="Close"
                onClick={() => open("")}
              >
                <X />
              </button>
            </div>
            <form key={modal} onSubmit={submit}>
              {(modal === "Add contact" || modal === "Edit contact") && (
                <Contact
                  field={field}
                  select={select}
                  c={modal === "Add contact" ? {} : person}
                  remove={() => {
                    if (
                      confirm(
                        "Remove this contact? Any account access must be revoked separately in Care circle.",
                      )
                    )
                      storeContacts(
                        contacts.filter((v: any) => v.id !== person.id),
                      );
                  }}
                />
              )}
              {modal === "Welcome" && (
                <>
                  <p>
                    Use only invented details. Start a blank diary or explore
                    Ananya’s example records. Reset later in Profile.
                  </p>
                  <button
                    type="button"
                    className="primary"
                    onClick={() => {
                      save(seed(false), "Diary reset");
                      open("Profile");
                    }}
                  >
                    Start blank
                  </button>
                  <button
                    type="button"
                    onClick={() => save(seed(), "Start demo")}
                  >
                    Explore sample diary
                  </button>
                </>
              )}
              {modal === "Daily check-in" && (
                <>
                  {field(
                    "Steps",
                    "steps",
                    s.lifestyle?.[today]?.steps || "",
                    "number",
                    { min: 0, max: 200000, required: true },
                  )}
                  {field(
                    "Hours slept",
                    "sleep",
                    s.lifestyle?.[today]?.sleep || "",
                    "number",
                    { min: 0, max: 24, step: 0.1, required: true },
                  )}
                  {field(
                    "Water (ml)",
                    "water",
                    s.lifestyle?.[today]?.water || "",
                    "number",
                    { min: 0, max: 50000, required: true },
                  )}
                  {saveBtn}
                </>
              )}
              {modal === "Log glucose" && (
                <>
                  {field(
                    "Blood glucose (mg/dL)",
                    "value",
                    voiceValue,
                    "number",
                    { required: true, min: 1, max: 9999, step: "any" },
                  )}
                  <label>
                    {l("Context")}
                    <select
                      name="context"
                      value={ctx}
                      onChange={(e) => context(e.target.value)}
                    >
                      {contexts.map((a) => (
                        <option value={a} key={a}>
                          {l(a)}
                        </option>
                      ))}
                    </select>
                  </label>
                  {ctx === "After meal" &&
                    select("Match meal on this date", "meal", [
                      "None",
                      ...slots,
                    ])}
                  {field("Date & time (IST)", "time", now(), "datetime-local", {
                    required: true,
                    max: now(),
                  })}
                  {field("Note or meal", "note")}
                  <small>
                    This diary does not monitor emergencies or interpret
                    results. Follow your clinician’s action plan.
                  </small>
                  <button className="primary">{l("Save reading")}</button>
                </>
              )}
              {modal === "Quick log" && (
                <>
                  {[
                    "Log glucose",
                    "Add medicine",
                    "Daily check-in",
                    "Add document",
                  ].map((a) => (
                    <button
                      type="button"
                      key={a}
                      onClick={() => {
                        edit("");
                        open(a);
                      }}
                    >
                      {l(a)}
                    </button>
                  ))}
                  <button type="button" onClick={() => navTo(3)}>
                    {l("Log a meal")}
                  </button>
                </>
              )}
              {(modal === "Add medicine" || modal === "Edit medicine") && (
                <Scanner
                  m={modal === "Add medicine" ? {} : meds[idx]}
                  {...{ meds, field, wait, busy }}
                />
              )}
              {modal === "Record refill" && (
                <>
                  {field("Tablets received", "qty", "", "number", {
                    min: 1,
                    max: 10000,
                    required: true,
                  })}
                  {field("New batch", "batch")}
                  {field("New expiry", "expiry", "", "date", { min: today })}
                  <small>
                    Record a new batch after using the previous one. This
                    replaces the tracked batch and expiry.
                  </small>
                  {field("Refill cost (₹)", "price", 0, "number", {
                    min: 0,
                    step: 0.01,
                    max: 1000000,
                  })}
                  {saveBtn}
                </>
              )}
              {modal === "Profile" && (
                <>
                  {field("Fictional name", "name", p.name, "text", {
                    required: true,
                  })}
                  {field("Age", "age", p.age, "number", { min: 18, max: 120 })}
                  {field("City", "city", p.city)}
                  {select(
                    "Diabetes type",
                    "type",
                    ["Type 2", "Type 1", "Other", "Unspecified"],
                    p.type,
                  )}
                  {select(
                    "Voice and quick labels",
                    "language",
                    Object.keys(tr),
                    p.language,
                  )}
                  <Personal {...{ p, field, select }} />
                  {field(
                    "Refill lead time (days)",
                    "threshold",
                    p.threshold,
                    "number",
                    { required: true, min: 0, max: 90 },
                  )}
                  {field("Next appointment", "visit", p.visit, "date")}
                  {field("Care plan notes", "plan", p.plan)}
                  {saveBtn}
                </>
              )}
              {modal === "Food preferences" && (
                <>
                  {foodForm}
                  {saveBtn}
                </>
              )}
              {modal === "Doctor note" && (
                <>
                  {field("Review", "note", "", "text", { required: true })}
                  {field("Care plan notes", "plan", p.plan)}
                  {saveBtn}
                </>
              )}
              {slots.includes(modal) && (
                <>
                  {f && (
                    <>
                      <h3>{f[0]}</h3>
                      <Portion index={j} />
                      <small>
                        {f[2]} · ₹{f[3]} estimate
                      </small>
                      {!offset && (
                        <button
                          type="button"
                          className="primary"
                          onClick={() =>
                            save(
                              {
                                eaten: {
                                  ...s.eaten,
                                  [date + idx]: s.eaten[date + idx]
                                    ? undefined
                                    : f[0],
                                },
                              },
                              s.eaten[date + idx]
                                ? "Meal removed"
                                : "Meal logged",
                            )
                          }
                        >
                          {s.eaten[date + idx]
                            ? "Undo · " + s.eaten[date + idx]
                            : l("Log this meal")}
                        </button>
                      )}
                    </>
                  )}
                  <strong>Swap dish</strong>
                  {choices(p, idx)
                    .filter((a) => a !== j)
                    .map((a) => (
                      <button
                        type="button"
                        key={a}
                        onClick={() =>
                          save(
                            { meals: { ...s.meals, [date + idx]: a } },
                            "Plan updated",
                          )
                        }
                      >
                        {food[a][0]} · ₹{food[a][3]}
                      </button>
                    ))}
                  <button
                    type="button"
                    onClick={() => open("Food preferences")}
                  >
                    Edit preferences
                  </button>
                </>
              )}
              {modal === "Notifications" && (
                <>
                  {alerts.length
                    ? alerts.map((a) => <div key={a}>{a}</div>)
                    : "No pending alerts"}
                  <button type="button" onClick={() => navTo(2)}>
                    Check medicines
                  </button>
                </>
              )}
              {modal === "Emergency help" && <Help {...{ s, save, tell }} />}
              {modal === "Add document" && (
                <>
                  {field("Title", "name", "", "text", { required: true })}
                  {select("Type", "kind", [
                    "Prescription",
                    "Lab report",
                    "Food",
                  ])}
                  {field("Record date", "date", today, "date", {
                    required: true,
                    max: today,
                  })}
                  <label>
                    Printed English text · local scan
                    <input
                      type="file"
                      accept="image/png,image/jpeg"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        wait(true);
                        try {
                          const text = await ocr(file);
                          if (text.trim()) edit(text);
                          else tell("No readable text detected");
                        } catch {
                          tell(
                            "Scan unavailable. Use a clear JPG or PNG under 5 MB.",
                          );
                        } finally {
                          wait(false);
                        }
                      }}
                    />
                  </label>
                  <small>
                    {busy
                      ? "Reading file…"
                      : "Check names, quantities and all units. OCR can misread print. No schedule is created automatically."}
                  </small>
                  {scan ? (
                    <>
                      <input
                        type="file"
                        id="upload"
                        accept="image/jpeg,image/png,application/pdf"
                      />
                      <button disabled={busy} type="button" onClick={analyze}>
                        {busy ? "Reading…" : "Extract with Gemini"}
                      </button>
                    </>
                  ) : (
                    <small>
                      Gemini photo and PDF analysis is off. Local OCR and text
                      import work without a key.
                    </small>
                  )}
                  <input
                    type="file"
                    accept=".txt"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) edit((await file.text()).slice(0, 8000));
                    }}
                  />
                  <label>
                    Review and correct text before saving
                    <textarea
                      required
                      rows={6}
                      value={doc}
                      maxLength={8000}
                      onChange={(e) => edit(e.target.value)}
                    />
                  </label>
                  {saveBtn}
                </>
              )}
            </form>
          </section>
        </div>
      )}
      {msg && <div role="status">{msg}</div>}
    </div>
  );
}
