export function now() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 16);
}
export function day(n = 0) {
  return new Date(Date.now() + 19800000 + n * 86400000)
    .toISOString()
    .slice(0, 10);
}
export const dateLabel = (d: string) =>
  new Date(d + "T12:00").toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
export const slots = ["Breakfast", "Lunch", "Snack", "Dinner"];
export const contexts = [
  "Fasting",
  "Before meal",
  "After meal",
  "Bedtime",
  "Other",
];
export const food = [
  ["Idli & chutney", "South", "rice, urad dal, coconut", 30],
  ["Dal & rice thali", "All", "rice, dal, beans, carrot", 55],
  ["Roasted chana", "All", "chickpeas", 15],
  ["Roti & palak paneer", "North", "wheat, spinach, paneer, milk", 65],
  ["Vegetable poha", "West", "rice flakes, peas, peanuts", 25],
  ["Shukto & rice", "Bengal", "bitter gourd, potato, rice, mustard, milk", 40],
  ["Cucumber chaat", "All", "cucumber, lemon, tomato", 15],
  ["Moong dal khichdi", "All", "rice, moong dal, peas", 35],
  ["Chire & doi", "Bengal", "rice flakes, curd, milk", 30],
  ["Sambar rice", "South", "rice, toor dal, pumpkin, tamarind", 40],
  ["Masala chaas", "West", "curd, milk, cumin", 20],
  ["Jowar bhakri & dal", "West", "sorghum, dal, tomato", 45],
  ["Besan chilla", "North", "chickpea flour, tomato, onion", 25],
  ["Rajma chawal", "North", "kidney beans, rice, tomato", 45],
  ["Guava wedges", "All", "guava", 20],
  ["Macher jhol & rice", "Bengal", "fish, mustard, potato, rice", 75],
  ["Ragi dosa", "South", "ragi, urad dal", 25],
  ["Fish curry & rice", "South", "fish, coconut, rice", 80],
  ["Sprout chaat", "All", "mung beans, cucumber, lemon", 20],
  ["Lau ghonto & roti", "Bengal", "bottle gourd, wheat, cumin", 35],
  ["Dalia upma", "All", "wheat, peas, carrot", 20],
  ["Matki usal & bhakri", "West", "moth beans, sorghum", 40],
  ["Plain curd", "All", "milk, curd", 15],
  ["Avial with rice", "South", "coconut, curd, milk, carrot, rice", 50],
  ["Peas upma", "South", "semolina, wheat, peas, carrot", 30],
  ["Chana masala & roti", "North", "chickpeas, wheat, tomato, onion", 50],
  ["Apple & almonds", "North", "apple, almonds, nuts", 45],
  ["Masoor dal & rice", "Bengal", "rice, red lentils, tomato", 40],
  ["Dhokla", "West", "besan, chickpeas, mustard", 30],
  ["Bajra roti & baingan", "West", "pearl millet, brinjal, tomato", 45],
  ["Papaya cubes", "All", "papaya", 15],
  ["Gobi matar & phulka", "North", "cauliflower, peas, wheat", 40],
  ["Moong cheela", "North", "moong dal, onion, tomato", 30],
  ["Cholar dal & rice", "Bengal", "chana dal, chickpeas, rice, coconut", 45],
  ["Jhal muri", "Bengal", "puffed rice, peanuts, cucumber, onion, mustard", 20],
  ["Vegetable pulao", "All", "rice, peas, carrot, beans", 45],
  ["Pesarattu", "South", "whole moong, rice, onion", 30],
  ["Curd rice", "South", "rice, curd, milk, mustard", 30],
  ["Sweet lime", "All", "sweet lime", 25],
  ["Chana dal & cabbage", "All", "chana dal, chickpeas, cabbage, rice", 40],
  ["Sattu drink", "Bengal", "roasted chickpeas, water, lemon", 20],
  ["Lobia & phulka", "North", "cowpeas, wheat, tomato", 45],
  ["Coconut water", "South", "coconut water", 40],
  ["Jowar & mixed sabzi", "West", "sorghum, carrot, cauliflower, beans", 45],
  ["Vegetable dalia", "North", "wheat, carrot, peas", 25],
  ["Ragi mudde & sambar", "South", "ragi, toor dal, pumpkin", 45],
  ["Pear slices", "All", "pear", 30],
  ["Palak dal & rice", "North", "spinach, moong dal, rice", 40],
  ["Chana sundal", "South", "chickpeas, coconut, mustard", 25],
  ["Tomato rice", "South", "rice, tomato, onion, mustard", 30],
  ["Orange wedges", "All", "orange", 20],
  ["Soy & vegetable roti", "All", "soybean, wheat, carrot, peas", 40],
  ["Paneer roti roll", "North", "paneer, milk, wheat, tomato", 50],
  ["Beetroot poriyal & rice", "South", "beetroot, coconut, rice", 40],
  ["Carrot sticks", "All", "carrot", 15],
  ["Brinjal bharta & roti", "Bengal", "brinjal, onion, wheat, mustard", 40],
] as [string, string, string, number][];
export function choices(p: any, i: number) {
  const terms = (s: string) =>
    s
      .toLowerCase()
      .split(",")
      .map((a) => a.trim())
      .filter(Boolean);
  const match = (f: any, t: string) => f.join(" ").toLowerCase().includes(t);
  const score = (f: any) =>
    (p.region === f[1] ? 4 : 0) +
    terms(p.pantry).filter((t) => match(f, t)).length * 5;
  return food
    .map((f, j) => j)
    .filter(
      (j) =>
        j % 4 === i &&
        food[j][3] <= Number(p.budget) &&
        !(p.diet !== "Includes fish" && match(food[j], "fish")) &&
        !(p.diet === "Vegan" && match(food[j], "milk")) &&
        !(
          p.diet === "Jain-style" &&
          /onion|garlic|carrot|potato|beetroot|ginger|sprout/i.test(
            food[j][0] + " " + food[j][2],
          )
        ) &&
        !terms(p.exclude).some(
          (t) =>
            match(food[j], t) ||
            ((t === "dairy" || t === "milk") && match(food[j], "milk")) ||
            (t === "gluten" && match(food[j], "wheat")),
        ),
    )
    .sort((a, b) => score(food[b]) - score(food[a]));
}
export function seed(demo = true): any {
  const profile = {
    anchor: day(),
    name: demo ? "Ananya Sen" : "Guest",
    age: demo ? "54" : "",
    city: demo ? "Kolkata" : "",
    type: "Type 2",
    region: "Mixed",
    diet: "Vegetarian",
    budget: 90,
    exclude: "",
    pantry: "",
    contact: demo ? "Riya" : "",
    phone: "",
    plan: "",
    language: "English",
    visit: "",
    threshold: 3,
  };
  const readings = demo
    ? [124, 140, 132, 115, 126, 134, 118, 108, 128, 142, 121, 136, 112, 124]
        .map((v, i) => ({
          value: v,
          time: day(i - 13) + "T07:15",
          context: "Fasting",
          note: "",
        }))
        .filter((x) => x.time <= now())
    : [];
  const meds = demo
    ? ["Metformin 500 mg", "Vitamin D3", "Atorvastatin 10 mg"].map(
        (name, i) => ({
          name,
          id: "rx" + i,
          time: ["08:00", "13:00", "20:00"][i],
          count: [18, 3, 10][i],
          units: 1,
          status: "",
          start: day(),
        }),
      )
    : [];
  return {
    profile,
    readings,
    meds,
    log: demo ? { [day() + "rx0"]: "Taken" } : {},
    meals: {},
    eaten: {},
    documents: [],
    notes: [],
    access: { Family: demo, Doctor: demo },
    events: [],
    demo,
  };
}
export const links = [
  [
    "ICMR • Type 2 diabetes guidance",
    "https://www.icmr.gov.in/icmrobject/custom_data/pdf/resource-guidelines/ICMR_GuidelinesType2diabetes2018_0.pdf",
    "Regional staples, pulses and vegetable combinations inspired the meal collection. Portions require individual review.",
  ],
  [
    "ICMR–NIN • Dietary Guidelines for Indians, 2024",
    "https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf",
    "Food variety informed the planner. Ingredients are abbreviated and prices are fictional rupee estimates. No dish is allergy-certified.",
  ],
  [
    "CDC • Monitoring blood sugar",
    "https://www.cdc.gov/diabetes/diabetes-testing/monitoring-blood-sugar.html",
    "Record timing, food and context. Several factors affect glucose. A pattern cannot establish what caused a reading.",
  ],
  [
    "CDC • Diabetes meal planning",
    "https://www.cdc.gov/diabetes/healthy-eating/diabetes-meal-planning.html",
    "Agree portions and carbohydrate targets with a dietitian. This diary does not calculate insulin, prescribe food or change treatment.",
  ],
  [
    "ABDM • Health information sharing",
    "https://abdm.gov.in/strapicms/uploads/HIP_HIU_Guidelines_f85df336ec.pdf",
    "Sharing is opt-in, scoped, revocable and time limited. No ABHA connection, professional licence verification or compliance certification.",
  ],
  [
    "ICMR–NIN • Indian Food Composition Tables 2017",
    "https://www.nin.res.in/ebooks/IFCT2017_16122024.pdf",
    "Our ingredient explorer uses the MIT-licensed @ifct2017/compositions transcription. Energy is converted from kJ to kcal. Recipe weights are illustrative and omit extras, oils and seasonings.",
  ],
  [
    "Vijayakumar et al. • Indian Nutrient Databank",
    "https://doi.org/10.1016/j.cdnut.2024.103790",
    "Indian recipe composition depends on measured ingredients. The diary uses its own simplified ingredient models. No INDB recipe values were imported.",
  ],
  [
    "MedlinePlus • Taking multiple medicines",
    "https://medlineplus.gov/ency/patientinstructions/000883.htm",
    "Ask a pharmacist to review your complete medication and supplement list. The limited name checks here cannot rule out interactions.",
  ],
  [
    "CDC • Understanding HbA1c",
    "https://www.cdc.gov/diabetes/diabetes-testing/prediabetes-a1c-test.html",
    "A1C reflects average blood glucose over roughly three months. Extracted report values must be checked against the original.",
  ],
  [
    "India • Emergency Response Support System",
    "https://112.gov.in/",
    "Use 112 for emergencies in India. The app never calls or sends messages automatically.",
  ],
];
export function calendar(meds: any[]) {
  const format = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GlycoSaathi//Daily reminders//EN",
  ];
  for (const m of meds) {
    const dt = new Date(day() + "T" + m.time + ":00+05:30");
    if (dt.getTime() < Date.now()) dt.setUTCDate(dt.getUTCDate() + 1);
    lines.push(
      "BEGIN:VEVENT",
      "UID:" + m.id + "@glycosaathi",
      "DTSTAMP:" + format(new Date()),
      "DTSTART:" + format(dt),
      "DURATION:PT5M",
      "RRULE:FREQ=DAILY",
      "SUMMARY:Review your GlycoSaathi schedule",
      "BEGIN:VALARM",
      "TRIGGER:PT0M",
      "ACTION:DISPLAY",
      "DESCRIPTION:Review your schedule",
      "END:VALARM",
      "END:VEVENT",
    );
  }
  return [...lines, "END:VCALENDAR", ""].join("\r\n");
}
