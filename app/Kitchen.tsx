"use client";
import { useState } from "react";
import raw from "../lib/foods.json";
import { food, day, slots } from "../lib/diary";
import {
  Search,
  ShoppingBasket,
  SlidersHorizontal,
  BookOpen,
} from "lucide-react";
const table: Record<string, any[]> = raw;
const recipes = [
  "A015:40 B003:12 H007:12",
  "A015:45 B021:30 D049:50 F002:40",
  "B002:30",
  "A019:55 C033:90 L003:50",
  "A011:45 D061:30 H012:8",
  "D004:40 F006:55 A015:40 H013:2 L002:30",
  "D043:100 D075:50",
  "A015:40 B010:25 D061:40",
  "A011:40 L002:100",
  "A015:40 B021:25 D066:50",
  "L002:90",
  "A005:55 B013:30",
  "B001:55 D075:30 G017:20",
  "B020:35 A015:40 D075:40",
  "E028:100",
  "S006:75 H013:3 F006:40 A015:45",
  "A010:45 B003:15",
  "S006:75 H007:15 A015:40",
  "B011:25 D043:40",
  "D007:100 A019:50",
  "A021:50 D061:25 F002:35",
  "B016:40 A005:45",
  "L002:100",
  "H007:10 L002:40 F002:50 A015:40",
  "A022:50 D061:25 F002:30",
  "B002:40 A019:45 D075:30 G017:20",
  "E001:100 H001:12",
  "B013:35 A015:40 D075:40",
  "B001:55 H013:2",
  "A003:55 D031:90 D075:30",
  "E049:120",
  "D036:80 D061:35 A019:50",
  "B010:50 G017:20 D075:30",
  "B001:35 A015:40 H007:8",
  "A012:30 H012:8 D043:20 G017:10 H013:2",
  "A015:50 D061:30 F002:35 D049:40",
  "B011:45 A015:10 G017:20",
  "A015:45 L002:90 H013:2",
  "E034:100",
  "B001:25 C015:80 A015:45",
  "B002:35",
  "B005:40 A019:50 D075:30",
  "K002:150",
  "A005:55 F002:35 D036:50 D049:40",
  "A021:45 F002:35 D061:30",
  "A010:50 B021:25 D066:40",
  "E051:100",
  "C033:75 B010:30 A015:40",
  "B002:40 H007:10 H013:1",
  "A015:50 D075:80 G017:20 H013:1",
  "E047:110",
  "B024:30 A019:45 F002:35 D061:20",
  "L003:45 A019:45 D075:40",
  "F001:75 H007:10 A015:45",
  "F002:90",
  "D031:90 G017:25 A019:50 H013:2",
];
function Nutrients({ parts, scale = 1 }: any) {
  const items = parts.split(" ").map((a: string) => a.split(":"));
  const values = [2, 3, 4, 5, 6].map(
    (k) =>
      (items.reduce(
        (v: number, [key, g]: any) => v + (table[key][k] * g) / 100,
        0,
      ) *
        scale) /
      (k === 2 ? 4.184 : 1),
  );
  return (
    <>
      <div className="macros">
        {["kcal", "Carbs g", "Protein g", "Fat g", "Fibre g"].map((n, i) => (
          <div key={i}>
            <b>{values[i].toFixed(i ? 1 : 0)}</b>
            <small>{n}</small>
          </div>
        ))}
      </div>
      <details>
        <summary>Ingredient weights & sources</summary>
        {items.map(([key, g]: any) => (
          <small key={key}>
            {key} · {table[key][0]} · {Number((g * scale).toFixed(1))} g
          </small>
        ))}
        <p>
          IFCT 2017 via @ifct2017/compositions. Weights refer to the listed
          ingredients before cooking unless specified. Cow milk approximates
          plain curd. Gram and flour estimates use their source grains. Carbs
          are available carbohydrate.
        </p>
      </details>
    </>
  );
}
export function Portion({ index }: { index: number }) {
  const [scale, set] = useState(1);
  if (!recipes[index]) return null;
  return (
    <div className="sub">
      <label>
        Compare recipe amounts
        <select value={scale} onChange={(e) => set(+e.target.value)}>
          {[0.5, 1, 1.5, 2].map((n) => (
            <option key={n} value={n}>
              {n} × example recipe
            </option>
          ))}
        </select>
      </label>
      <Nutrients parts={recipes[index]} scale={scale} />
      <small>
        Modelled ingredients only. Excludes added oils and extras. Not for
        insulin dosing or allergy decisions.
      </small>
    </div>
  );
}
export function Kitchen({ dish }: any) {
  const [query, set] = useState(""),
    [entry, choose] = useState("A015"),
    [grams, weigh] = useState("100"),
    [list, check] = useState<string[]>([]);
  const matches = Object.keys(table).filter((k) =>
    (k + " " + table[k][0] + " " + table[k][1])
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const week = Array.from({ length: 7 }, (_, d) =>
    slots.map((_, i) => food[dish(day(d), i)]),
  )
    .flat()
    .filter(Boolean);
  const groceries = Array.from(
    new Set(week.flatMap((f) => f[2].split(", "))),
  ).sort();
  return (
    <>
      <section>
        <h2>
          <Search />
          Indian food explorer
        </h2>
        <p>
          {Object.keys(table).length} ingredients · IFCT 2017 · values scaled by
          edible weight
        </p>
        <div className="two">
          <label>
            Search
            <input
              type="search"
              placeholder="Try rice, paneer or guava"
              value={query}
              onChange={(e) => {
                const v = e.target.value;
                set(v);
                choose(
                  Object.keys(table).find((k) =>
                    (k + " " + table[k][0] + " " + table[k][1])
                      .toLowerCase()
                      .includes(v.toLowerCase()),
                  ) || "",
                );
              }}
            />
          </label>
          <label>
            Weight (g)
            <input
              type="number"
              min="1"
              max="5000"
              value={grams}
              onChange={(e) => weigh(e.target.value)}
            />
          </label>
        </div>
        {matches.length ? (
          <>
            <label>
              Ingredient
              <select value={entry} onChange={(e) => choose(e.target.value)}>
                {matches.map((k) => (
                  <option key={k} value={k}>
                    {table[k][0]} · {k}
                  </option>
                ))}
              </select>
            </label>
            {+grams > 0 && +grams <= 5000 ? (
              <Nutrients parts={entry + ":" + grams} />
            ) : (
              <p>Enter 1–5,000 grams.</p>
            )}
          </>
        ) : (
          <p>No results. Try another ingredient.</p>
        )}
      </section>
      <section>
        <h2>
          <ShoppingBasket />
          Weekly basket · ₹{week.reduce((a, v) => a + v[3], 0)} estimate
        </h2>
        <p>{week.length}/28 meal slots filled · tap to check off ingredients</p>
        <div className="tabs">
          {groceries.map((v) => (
            <button
              key={v}
              className={list.includes(v) ? "done checked" : ""}
              onClick={() =>
                check(
                  list.includes(v) ? list.filter((x) => x !== v) : [...list, v],
                )
              }
            >
              {v}
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
