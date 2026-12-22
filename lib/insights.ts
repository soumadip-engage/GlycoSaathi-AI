export function clusters(values: number[]) {
  if (values.length < 8 || Math.min(...values) === Math.max(...values))
    return null;
  let centres = [Math.min(...values), Math.max(...values)];
  for (let step = 0; step < 25; step++) {
    const groups: number[][] = [[], []];
    values.forEach((v) =>
      groups[Number(v > (centres[0] + centres[1]) / 2)].push(v),
    );
    if (!groups.every((a) => a.length)) return null;
    const next = groups.map((g) => g.reduce((s, v) => s + v, 0) / g.length);
    if (next.every((c, i) => c === centres[i]))
      return next.map((v, i) => ({ mean: Math.round(v), n: groups[i].length }));
    centres = next;
  }
  return null;
}
export const references = [
  "https://www2.hse.ie/medicines/metformin/taking-metformin-with-other-medicines/",
  "https://www.nhs.uk/medicines/atorvastatin/",
];
export function medicineChecks(names: string[]) {
  const pairs = [
    ["metformin", "prednisolone", "furosemide"],
    [
      "atorvastatin",
      "erythromycin",
      "clarithromycin",
      "warfarin",
      "fusidic acid",
    ],
  ];
  const clean = names
    .map((n) =>
      n
        .toLowerCase()
        .replace(/\d+(?:\.\d+)?\s*(mg|mcg|ml|g|iu)?/g, "")
        .trim(),
    )
    .filter(Boolean);
  const hits: { pair: string; url: string }[] = [];
  for (const n of new Set(clean))
    if (clean.filter((v) => v === n).length > 1)
      hits.push({
        pair: "Repeated name · " + n,
        url: "https://medlineplus.gov/ency/patientinstructions/000883.htm",
      });
  const present = (s: string) =>
    clean.some((t) => new RegExp("\\b" + s + "\\b").test(t));
  pairs.forEach(([main, ...others], i) => {
    if (present(main))
      others
        .filter(present)
        .forEach((a) =>
          hits.push({ pair: main + " + " + a, url: references[i] }),
        );
  });
  return hits;
}
export function lab(text: string) {
  return Array.from(
    text.matchAll(
      /\b(hba1c|a1c|fasting glucose|fasting blood sugar|fbs|glucose|ldl|hdl|triglycerides|creatinine)\b[\s:=-]{1,12}(\d+(?:\.\d+)?)\s*(%|mg\/dl|mmol\/l)/gi,
    ),
    (m) => ({
      name: m[1].toUpperCase(),
      result: m[2],
      unit: m[3].toLowerCase(),
    }),
  );
}
