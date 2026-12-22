export const topics = {
  sos: "Help requests",
  missed: "Repeated unconfirmed doses",
  expiry: "Medicine expiry",
  visit: "Appointments",
  glucose: "Glucose review prompts",
};
export const priorities = ["Primary", "Secondary", "Nearby", "Medical"];
export function directory(p) {
  const list =
    p.contacts ??
    (p.contact || p.phone
      ? [
          {
            id: "original",
            name: p.contact || "Caregiver",
            relation: "Caregiver",
            priority: "Primary",
            phone: p.phone,
            topics: [],
          },
        ]
      : []);
  return [...list].sort(
    (a, b) => priorities.indexOf(a.priority) - priorities.indexOf(b.priority),
  );
}
export function expiration(m, today) {
  if (!m.expiry) return "";
  const delta = Math.round(
    (Date.parse(m.expiry) - Date.parse(today)) / 86400000,
  );
  return delta < 0
    ? "Expired · " + m.expiry
    : delta === 0
      ? "Expiry today"
      : delta <= 30
        ? "Expires in " + delta + " days"
        : "";
}
/** @param {any} s @param {string} clock @param {string|null} [member] */
export function notices(s, clock, member = null) {
  const today = clock.slice(0, 10),
    time = clock.slice(11),
    p = s.profile,
    items = [];
  const allowed =
    member === null
      ? Object.keys(topics)
      : directory(p)
          .filter((c) => member && c.link === member)
          .flatMap((c) => c.topics || []);
  function add(topic, message) {
    if (allowed.includes(topic)) items.push({ topic, message });
  }
  if (p.sos && Number(p.sos) > Date.now() - 3600000)
    add("sos", "Help requested · please call now");
  const exp = s.meds.filter((m) => expiration(m, today));
  if (exp.length)
    add(
      "expiry",
      member === null
        ? exp.map((m) => m.name + " · " + expiration(m, today)).join(" / ")
        : "Check medicine expiry dates together.",
    );
  if (
    p.visit >= today &&
    Date.parse(p.visit) - Date.parse(today) <= 2 * 86400000
  )
    add("visit", "Appointment · " + p.visit);
  const latest = s.readings
    .filter((r) => r.time.startsWith(today))
    .sort((a, b) => b.time.localeCompare(a.time))[0];
  if (
    latest &&
    ((+p.lower > 0 && latest.value < +p.lower) ||
      (+p.upper > 0 && latest.value > +p.upper))
  )
    add(
      "glucose",
      "Latest reading outside the entered range. Review the care plan.",
    );
  const overdue = s.meds.filter(
    (m) =>
      (m.start || p.anchor || today) <= today &&
      !s.log[today + m.id] &&
      Date.parse(clock + "Z") - Date.parse(today + "T" + m.time + "Z") >=
        1800000,
  );
  if (overdue.length >= 2)
    add(
      "missed",
      "At least two scheduled doses remain unconfirmed today. Check in before making assumptions.",
    );
  return items;
}
export function labelFields(text) {
  const name =
    text
      .split(/\r?\n/)
      .find((x) =>
        /\b[a-z][\w-]+.*?\d+(?:\.\d+)?\s*(?:mcg|mg|iu|ml|g)\b/i.test(x),
      )
      ?.trim()
      .slice(0, 130) || "";
  const batch =
    text.match(
      /\b(?:batch|lot|b\.?\s*no)\.?\s*(?:no\.?)?\s*[:#.-]?\s*([A-Za-z0-9-]{2,32})/i,
    )?.[1] || "";
  const expiry =
    text.match(
      /\b(?:exp(?:iry|ires)?|use before)\.?\s*(?:date)?\s*[:.-]?\s*(\d{1,2}[.\/-]\d{1,2}[.\/-]\d{2,4}|\d{1,2}[.\/-]\d{2,4}|[a-z]{3,9}[ -]\d{2,4})\b/i,
    )?.[1] || "";
  return { name, batch, expiry };
}
export function unpack(code) {
  const raw = code.trim().replace(/^\]d2/, "");
  const match = raw.match(/^(?:01|\(01\))(\d{14})(?:(?:17|\(17\))(\d{6}))?/);
  const result = {
    barcode: match?.[1] || raw.replace(/[\x00-\x1f]/g, "").slice(0, 100),
    expiry: "",
  };
  const d = match?.[2];
  if (d) {
    const iso = "20" + d.slice(0, 2) + "-" + d.slice(2, 4) + "-" + d.slice(4);
    if (
      Number.isFinite(Date.parse(iso)) &&
      new Date(iso).toISOString().startsWith(iso)
    )
      result.expiry = iso;
  }
  return result;
}
export function calendarAge(dob, date) {
  return (
    Number(date.slice(0, 4)) -
    Number(dob.slice(0, 4)) -
    Number(date.slice(5) < dob.slice(5))
  );
}
