"use client";
import { useState } from "react";
import { contexts, day, now, slots, dateLabel } from "../lib/diary";
import { clusters, medicineChecks, lab } from "../lib/insights";
import {
  Pill,
  Activity,
  FileText,
  ShieldCheck,
  HeartPulse,
  CheckCircle2,
} from "lucide-react";
export function Patterns({ readings, s }: any) {
  const [type, choose] = useState("");
  const current = type || readings[0]?.context || contexts[0];
  const points = readings.filter(
    (a: any) => a.context === current && a.time.slice(0, 10) >= day(-29),
  );
  const groups = clusters(points.map((a: any) => a.value));
  const meals = new Map<string, number[]>();
  const lunch = readings.filter(
    (r: any) => r.context === "After meal" && r.time.slice(0, 10) >= day(-29),
  );
  for (const r of lunch) {
    const slot = slots.findIndex((a) => r.note?.startsWith("[" + a + "]"));
    const dish = slot < 0 ? "" : s.eaten[r.time.slice(0, 10) + slot];
    if (dish) meals.set(dish, [...(meals.get(dish) || []), r.value]);
  }
  return (
    <section>
      <div className="line">
        <h2>
          <Activity />
          30-day patterns
        </h2>
        <select
          aria-label="Compare context"
          value={current}
          onChange={(e) => choose(e.target.value)}
        >
          {contexts.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </div>
      <p>
        {points.length} {current.toLowerCase()} readings ·{" "}
        {points.length
          ? "average " +
            Math.round(
              points.reduce((v: number, r: any) => v + r.value, 0) /
                points.length,
            ) +
            " mg/dL"
          : "add a reading to compare"}
      </p>
      {groups ? (
        <>
          <div className="two">
            {groups.map((g, i) => (
              <div className="sub" key={i}>
                <small>
                  Group {i + 1} · {g.n} readings
                </small>
                <h2>{g.mean} mg/dL</h2>
                <small>Group average</small>
              </div>
            ))}
          </div>
          <p>
            Two-means clustering splits similar entries by value, even when
            there is no meaningful pattern. These groups have no clinical
            thresholds or predictive meaning.
          </p>
        </>
      ) : (
        <small>
          Clustering needs at least eight entries with differing values in one
          context.
        </small>
      )}
      <h3>After-meal diary</h3>
      {meals.size ? (
        Array.from(meals.entries()).map(([dish, values]) => (
          <p key={dish}>
            {dish} · {values.length} linked · mean{" "}
            {Math.round(values.reduce((n, a) => n + a, 0) / values.length)}{" "}
            mg/dL
          </p>
        ))
      ) : (
        <p>
          Log a meal, then select “After meal” and the matching meal when
          logging glucose.
        </p>
      )}
      <small>
        Based on the recorded day and meal label. Timing, portions and activity
        can differ. Discuss patterns with your clinician.
      </small>
    </section>
  );
}
export function MedReview({ s, open }: any) {
  const [extra, check] = useState("");
  const hits = medicineChecks([
    ...s.meds.map((m: any) => m.name),
    ...extra.split(","),
  ]);
  const days = Array.from({ length: 7 }, (_, i) => day(i - 6));
  const history = days.map((d) => {
    const entries = s.meds.filter(
      (m: any) =>
        d >= (m.start || s.profile.anchor || day()) &&
        (d < day() || m.time <= now().slice(11) || s.log[d + m.id]),
    );
    return {
      d,
      total: entries.length,
      count: entries.filter((m: any) => s.log[d + m.id] === "Taken").length,
    };
  });
  const total = history.reduce((n, a) => n + a.total, 0),
    count = history.reduce((n, a) => n + a.count, 0);
  return (
    <>
      <section>
        <h2>
          <CheckCircle2 />
          Dose confirmations · {count}/{total}
        </h2>
        <div className="week">
          {history.map(({ d, total, count }) => (
            <div key={d}>
              <small>{dateLabel(d)}</small>
              <div className="progress">
                <div
                  style={{ width: (total ? (100 * count) / total : 0) + "%" }}
                />
              </div>
              {total ? count + "/" + total : "—"}
            </div>
          ))}
        </div>
        <small>
          Current schedules only, through now. An unconfirmed dose is not proof
          that it was missed.
        </small>
        <p>
          Recorded refill spending · ₹
          {(s.refills || [])
            .filter((r: any) => r.date.slice(0, 7) === day().slice(0, 7))
            .reduce((v: number, r: any) => v + r.price, 0)
            .toFixed(2)}{" "}
          this month
        </p>
        <details>
          <summary>Refill history</summary>
          {(s.refills || []).map((r: any, i: number) => (
            <p key={i}>
              {r.date} · {r.name} × {r.qty} · ₹{r.price}
            </p>
          ))}
        </details>
      </section>
      <section>
        <h2>
          <ShieldCheck />
          Pharmacist review prompts
        </h2>
        <p>
          Checks exact generic names for repeats and six selected pairs only.
          Enter any extra medicines separated by commas.
        </p>
        <input
          aria-label="Extra medicines"
          value={extra}
          onChange={(e) => check(e.target.value)}
          placeholder="Generic names"
        />
        {hits.map((h) => (
          <div key={h.pair} className="warning">
            {h.pair} · discuss with a pharmacist{" "}
            <a href={h.url} target="_blank" rel="noreferrer">
              Source
            </a>
          </div>
        ))}
        <p>
          {!hits.length ? "No listed match. " : ""}This does not clear
          combinations as safe. Do not change treatment based on this list.
        </p>
        <details>
          <summary>Coverage</summary>Metformin with prednisolone or furosemide.
          Atorvastatin with erythromycin, clarithromycin, warfarin or fusidic
          acid. Brand names can be missed.
        </details>
      </section>
    </>
  );
}
let loading: Promise<void> | undefined;
export async function ocr(file: File) {
  if (
    !file ||
    file.size > 5500000 ||
    !["image/png", "image/jpeg"].includes(file.type)
  )
    throw Error("Select a JPG or PNG up to 5 MB");
  const w = window as any;
  if (!w.Tesseract) {
    loading ??= new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "/ocr/tesseract.min.js";
      script.onload = () => resolve();
      script.onerror = () => {
        loading = undefined;
        reject(Error("OCR assets unavailable"));
      };
      document.head.appendChild(script);
    });
    await loading;
  }
  const base = location.origin + "/ocr/";
  const worker = await w.Tesseract.createWorker("eng", 1, {
    workerPath: base + "worker.min.js",
    workerBlobURL: false,
    corePath: base + "tesseract-core-lstm.wasm.js",
    langPath: base.slice(0, -1),
    gzip: true,
  });
  try {
    return (await worker.recognize(file)).data.text.slice(0, 8000);
  } finally {
    await worker.terminate();
  }
}
export function Labs({ docs }: any) {
  const results = docs
    .filter((d: any) => d.kind === "Lab report")
    .flatMap((d: any) =>
      lab(d.text).map((v) => ({ ...v, date: d.date, source: d.name })),
    )
    .sort((a: any, b: any) => b.date.localeCompare(a.date));
  return (
    <section>
      <h2>
        <FileText />
        Report comparison
      </h2>
      <p>
        Recognises labelled values with units in reviewed text. Check them
        against the original before use.
      </p>
      {results.length ? (
        results.map((r: any, i: number) => (
          <div key={i} className="item">
            <div className="grow">
              {r.name}
              <small>
                {r.date} · {r.source}
              </small>
            </div>
            <b>
              {r.result} {r.unit}
            </b>
          </div>
        ))
      ) : (
        <small>
          Save a Lab report with text such as “HbA1c: 6.8%” to compare dates.
        </small>
      )}
      <details>
        <summary>What does HbA1c mean?</summary>
        <p>
          It reflects average blood glucose over roughly three months. Ask your
          care team to interpret the result.{" "}
          <a
            href="https://www.cdc.gov/diabetes/diabetes-testing/prediabetes-a1c-test.html"
            target="_blank"
            rel="noreferrer"
          >
            CDC guide
          </a>
        </p>
      </details>
    </section>
  );
}
