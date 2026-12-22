import { seed, calendar, choices, food, day } from "./lib/diary.ts";
import assert from "node:assert/strict";
const { profile, meds } = seed();
assert.equal(seed(false).meds.length, 0);
assert.equal(seed(false).readings.length, 0);
for (let i = 0; i < 4; i++) {
  assert.equal(choices(profile, i)[0], i);
  assert(!choices(profile, i).some((j) => food[j][2].includes("fish")));
  assert(!choices({ ...profile, budget: 10 }, i).length);
  assert(
    !choices({ ...profile, exclude: "milk" }, i).some((j) =>
      food[j][2].includes("milk"),
    ),
  );
}
assert.equal(choices({ ...profile, region: "Bengal" }, 0)[0], 8);
const ics = calendar(meds);
assert.equal(ics.match(/RRULE:FREQ=DAILY/g).length, 3);
assert(ics.includes("T023000Z"));
assert(!ics.includes(meds[0].name));
console.log("Calendar, meal matching and empty profile checks passed");
