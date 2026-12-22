"use client";
import { useState, useEffect } from "react";
import {
  Phone,
  UserRoundPlus,
  HeartPulse,
  ScanLine,
  Plus,
  Volume2,
  Mic,
  CalendarDays,
  Activity,
  FileText,
  Users,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { day, now } from "../lib/diary";
import { api } from "./Sharing";
import { ocr } from "./Review";
import {
  directory,
  priorities,
  topics,
  expiration,
  labelFields,
  unpack,
  notices,
} from "../lib/family.mjs";
export function Face({ data, medicine = false }: any) {
  return data.photo ? (
    <img
      className={medicine ? "portrait pack" : "portrait"}
      src={data.photo}
      alt={medicine ? "Pack photo" : "Profile"}
    />
  ) : (
    <i className="avatar">{data.name?.slice(0, 1) || "+"}</i>
  );
}
function Photo({ value = "", set }: any) {
  const [error, warn] = useState("");
  return (
    <div className="item">
      {value && <img className="portrait" src={value} alt="Selected" />}
      <label className="grow">
        Photo · fictional profiles only
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            try {
              if (f.size > 8000000) throw Error();
              const b = await createImageBitmap(f),
                c = document.createElement("canvas");
              c.width = c.height = 144;
              const n = Math.min(b.width, b.height);
              c.getContext("2d")!.drawImage(
                b,
                (b.width - n) / 2,
                (b.height - n) / 2,
                n,
                n,
                0,
                0,
                144,
                144,
              );
              b.close();
              const url = c.toDataURL("image/jpeg", 0.6);
              if (url.length > 24000) throw Error();
              set(url);
              warn("");
            } catch {
              warn("Choose a smaller JPG or PNG under 8 MB.");
            }
          }}
        />
      </label>
      {value && (
        <button type="button" onClick={() => set("")}>
          Remove
        </button>
      )}
      {error}
    </div>
  );
}
export function Personal({ p, field, select }: any) {
  const [photo, set] = useState(p.photo || "");
  return (
    <>
      <Photo value={photo} set={set} />
      <input type="hidden" name="photo" value={photo} />
      <div className="two">
        {field("Date of birth", "dob", p.dob, "date", { max: day() })}
        {select(
          "Gender",
          "gender",
          ["Unspecified", "Female", "Male", "Other"],
          p.gender,
        )}
        {select(
          "Blood group",
          "blood",
          ["Unknown", "A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"],
          p.blood,
        )}
        {field("Height (cm)", "height", p.height, "number", {
          min: 1,
          max: 300,
          step: 0.1,
        })}
        {field("Weight (kg)", "weight", p.weight, "number", {
          min: 1,
          max: 700,
          step: 0.1,
        })}
        {field("Mobile", "mobile", p.mobile, "tel", {
          pattern: "[+]?[0-9]{7,15}",
        })}
      </div>
      {field("Email", "email", p.email, "email")}
      {field("Home address", "address", p.address)}
      <div className="two">
        {field("State", "state", p.state)}
        {field("District", "district", p.district)}
        {field("PIN code", "pin", p.pin, "text", { pattern: "[0-9]{6}" })}
        {field("Diagnosis date", "diagnosed", p.diagnosed, "date", {
          max: day(),
        })}
      </div>
      {field("Other conditions", "conditions", p.conditions)}
      {field("Medicine allergies", "allergies", p.allergies)}
      {field("Food allergies", "foodAllergy", p.foodAllergy)}
      {field("Previous surgeries", "surgery", p.surgery)}
      {field("Medical history", "history", p.history)}
      {field("Doctor", "doctor", p.doctor)}
      {field("Doctor phone", "doctorPhone", p.doctorPhone, "tel", {
        pattern: "[+]?[0-9]{7,15}",
      })}
      {field("Hospital", "hospital", p.hospital)}
      <small>
        Optional review range from a clinician, mg/dL. No automatic medical
        advice.
      </small>
      <div className="two">
        {field("Lower", "lower", p.lower, "number", { min: 1 })}
        {field("Upper", "upper", p.upper, "number", { min: 1 })}
      </div>
    </>
  );
}
export function People({ p, edit }: any) {
  const list = directory(p);
  return (
    <section>
      <div className="line">
        <h2>
          <Users />
          Family & emergency contacts
        </h2>
        <button className="primary" onClick={() => edit(null)}>
          <UserRoundPlus />
          Add contact
        </button>
      </div>
      {!list.length && (
        <p>
          Add a child, relative, neighbour or doctor to call from the dashboard.
        </p>
      )}
      {list.map((c: any) => (
        <div className="item" key={c.id}>
          <Face data={c} />
          <div className="grow">
            <strong>
              {c.name} · {c.relation}
            </strong>
            <small>
              {c.priority} · {c.phone || "Add phone"} {c.available}
            </small>
            <small>
              {c.address} {c.email}
            </small>
            {c.link && <small>Check linked access in Care circle</small>}
          </div>
          {c.phone && (
            <a href={"tel:" + c.phone}>
              <Phone />
              Call
            </a>
          )}
          {c.wa && (
            <a
              href={"https://wa.me/" + c.wa.replace("+", "")}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp
            </a>
          )}
          <button onClick={() => edit(c)}>Edit</button>
        </div>
      ))}
      <small>
        Contacts do not automatically receive diary access. Pair an account
        under Care circle before enabling additional alerts.
      </small>
    </section>
  );
}
export function Contact({ c, field, select, remove }: any) {
  const [photo, set] = useState(c.photo || ""),
    [links, load] = useState<any[]>([]),
    [link, choose] = useState(c.link || "");
  useEffect(() => {
    api({ action: "team" })
      .then((a) => load(a.out.filter((v: any) => v.role === "Family")))
      .catch(() => {});
  }, []);
  return (
    <>
      <Photo value={photo} set={set} />
      <input type="hidden" name="photo" value={photo} />
      {field("Name", "name", c.name, "text", {
        required: true,
        pattern: ".*[^ ].*",
      })}
      <div className="two">
        {select(
          "Relationship",
          "relation",
          [
            "Son",
            "Daughter",
            "Spouse",
            "Parent",
            "Sibling",
            "Doctor",
            "Neighbour",
            "Caregiver",
            "Friend",
            "Other",
          ],
          c.relation,
        )}
        {select("Priority", "priority", priorities, c.priority)}
      </div>
      {field("Phone with country code", "phone", c.phone, "tel", {
        required: true,
        pattern: "[+]?[0-9]{7,15}",
        placeholder: "+91…",
      })}
      {field("WhatsApp with country code", "wa", c.wa, "tel", {
        pattern: "[+]?[0-9]{7,15}",
      })}
      {field("Email", "email", c.email, "email")}
      {field("Address", "address", c.address)}
      {field("Availability", "available", c.available)}
      <label>
        Paired family account
        <select
          name="link"
          value={link}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">No extra sharing</option>
          {links.map((v) => (
            <option key={v.id} value={v.id}>
              {v.label}
            </option>
          ))}
        </select>
      </label>
      {link && links.some((v) => v.id === link) && (
        <>
          <small>
            Allow this account to see selected alerts in Care circle. Base
            refill access remains until revoked there.
          </small>
          {Object.entries(topics).map(([k, v]) => (
            <label className="checkrow" key={k}>
              <input
                type="checkbox"
                name="topics"
                value={k}
                defaultChecked={c.topics?.includes(k)}
              />
              {v}
            </label>
          ))}
        </>
      )}
      <button className="primary">Save contact</button>
      {c.id && (
        <button type="button" onClick={remove}>
          Remove contact
        </button>
      )}
    </>
  );
}
export function HealthCard({ p, meds }: any) {
  const contacts = directory(p);
  const fields: any = {
    Patient: [p.name, p.age, p.type].filter(Boolean).join(" · "),
    "Blood group": p.blood,
    Conditions: p.conditions,
    Allergies: [p.allergies, p.foodAllergy].filter(Boolean).join(", "),
    Medicines: meds.map((m: any) => m.name).join(", "),
    "Emergency contacts": contacts
      .filter((c: any) => c.phone)
      .map((c: any) => c.name + " " + c.phone)
      .join(", "),
    Doctor: [p.doctor, p.doctorPhone, p.hospital].filter(Boolean).join(" "),
  };
  const [chosen, select] = useState(["Patient", "Emergency contacts"]);
  const data = Object.entries(fields)
    .filter(([k, v]) => v && chosen.includes(k))
    .map(([k, v]) => k + ": " + v)
    .join("\n");
  return (
    <details className="health">
      <summary>Emergency health card & QR</summary>
      <Face data={p} />
      <p>
        Choose what the QR shares. Anyone scanning can read the selected text.
        Photo stays on screen.
      </p>
      {Object.keys(fields)
        .filter((k) => fields[k])
        .map((k) => (
          <label className="checkrow" key={k}>
            <input
              type="checkbox"
              checked={chosen.includes(k)}
              onChange={() =>
                select(
                  chosen.includes(k)
                    ? chosen.filter((a) => a !== k)
                    : [...chosen, k],
                )
              }
            />
            {k} · {fields[k]}
          </label>
        ))}
      {data && new TextEncoder().encode(data).length < 1200 ? (
        <QRCodeSVG value={data} size={255} marginSize={4} />
      ) : (
        <small>Select one or more short fields.</small>
      )}
    </details>
  );
}
export function Help({ s, save, tell }: any) {
  const p = s.profile,
    list = directory(p);
  const [active, check] = useState<string[]>([]);
  useEffect(() => {
    api({ action: "team" })
      .then((a) =>
        check(
          a.out.filter((v: any) => v.role === "Family").map((v: any) => v.id),
        ),
      )
      .catch(() => {});
  }, []);
  const targets = list.filter(
    (c: any) => active.includes(c.link) && c.topics?.includes("sos"),
  );
  return (
    <>
      <a className="sos" href="tel:112">
        <Phone />
        Call 112 in India
      </a>
      <small>
        Calls open the dialler. Never wait for a diary response in an emergency.
      </small>
      {list
        .filter((c: any) => c.phone)
        .map((c: any) => (
          <a key={c.id} className="call" href={"tel:" + c.phone}>
            <Phone />
            {c.name} · {c.relation}
          </a>
        ))}
      {p.doctorPhone && (
        <a className="call" href={"tel:" + p.doctorPhone}>
          Call doctor · {p.doctor}
        </a>
      )}
      {targets.length > 0 && (
        <button
          type="button"
          onClick={() =>
            save(
              { profile: { ...p, sos: Date.now() } },
              "Help request saved to diary",
            )
          }
        >
          Post a one-hour in-app request for{" "}
          {targets.map((v: any) => v.name).join(", ")}
        </button>
      )}
      {p.sos > Date.now() - 3600000 && (
        <button
          type="button"
          onClick={() =>
            save({ profile: { ...p, sos: 0 } }, "Help request cleared")
          }
        >
          Clear help request
        </button>
      )}
      <button
        type="button"
        onClick={() =>
          navigator.geolocation
            ? navigator.geolocation.getCurrentPosition(
                async (a) => {
                  const text =
                    "Please check on me. https://maps.google.com/?q=" +
                    a.coords.latitude +
                    "," +
                    a.coords.longitude;
                  try {
                    if (navigator.share) await navigator.share({ text });
                    else {
                      await navigator.clipboard.writeText(text);
                      tell("Location message copied. Paste into chat.");
                    }
                  } catch {
                    tell("No message sent");
                  }
                },
                () => tell("Location unavailable"),
              )
            : tell("Location unavailable")
        }
      >
        Share current location
      </button>
      <small>
        Choose a recipient yourself. No automatic SMS, ambulance dispatch or
        live tracking.
      </small>
      <HealthCard p={p} meds={s.meds} />
      <a
        href="https://www.google.com/maps/search/hospital+near+me/"
        target="_blank"
        rel="noreferrer"
      >
        Find hospitals
      </a>
      <a
        href="https://www.google.com/maps/search/pharmacy+near+me/"
        target="_blank"
        rel="noreferrer"
      >
        Find pharmacies
      </a>
    </>
  );
}
async function decode(file: File) {
  const w = window as any;
  if (!w.ZXing)
    await new Promise((resolve, reject) => {
      const tag = document.createElement("script");
      tag.src = "/ocr/zxing.js";
      tag.onload = resolve;
      tag.onerror = reject;
      document.head.appendChild(tag);
    });
  const z = w.ZXing,
    b = await createImageBitmap(file),
    canvas = document.createElement("canvas"),
    scale = Math.min(1, 1900 / Math.max(b.width, b.height));
  canvas.width = b.width * scale;
  canvas.height = b.height * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(b, 0, 0, canvas.width, canvas.height);
  b.close();
  const raw = ctx.getImageData(0, 0, canvas.width, canvas.height).data,
    gray = new Uint8ClampedArray(raw.length / 4);
  for (let i = 0; i < gray.length; i++)
    gray[i] = (raw[i * 4] + raw[i * 4 + 1] * 2 + raw[i * 4 + 2]) >> 2;
  return new z.MultiFormatReader()
    .decode(
      new z.BinaryBitmap(
        new z.HybridBinarizer(
          new z.RGBLuminanceSource(gray, canvas.width, canvas.height),
        ),
      ),
      new Map([[z.DecodeHintType.TRY_HARDER, true]]),
    )
    .getText();
}
export function Scanner({ m, meds, field, wait, busy }: any) {
  const [name, setName] = useState(m.name || ""),
    [batch, setBatch] = useState(m.batch || ""),
    [expiry, setExpiry] = useState(m.expiry || ""),
    [photo, set] = useState(m.photo || ""),
    [code, barcode] = useState(m.barcode || ""),
    [note, show] = useState(""),
    [raw, read] = useState(""),
    [kind, mode] = useState("Strip");
  const match =
    code && meds.find((v: any) => v.barcode === code && v.id !== m.id);
  async function scan(file?: File) {
    if (!file) return;
    if (file.size > 5500000) return show("Choose a clear image under 5 MB.");
    wait(true);
    show("Reading on this device…");
    try {
      if (kind === "Barcode") {
        const result = unpack(await decode(file));
        barcode(result.barcode);
        if (result.expiry) setExpiry(result.expiry);
        show("Code read. Check the pack and verify the date.");
      } else {
        const text = await ocr(file);
        read(text);
        const guess = labelFields(text);
        if (guess.name) setName(guess.name);
        if (guess.batch) setBatch(guess.batch);
        show(
          guess.expiry
            ? "Printed expiry candidate: " +
                guess.expiry +
                ". Verify and enter the date below."
            : "Check the extracted text against the original.",
        );
      }
    } catch {
      show(
        "Could not read this image. Try a clear, level crop or enter details manually.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <div className="tabs">
        {["Strip", "Prescription", "Barcode", "Manual"].map((k) => (
          <button
            type="button"
            key={k}
            className={kind === k ? "active" : ""}
            onClick={() => mode(k)}
          >
            {k}
          </button>
        ))}
      </div>
      {kind !== "Manual" && (
        <>
          <small>
            {kind === "Barcode"
              ? "Scan a product barcode to match your saved inventory. No national catalogue lookup."
              : "Printed English only. Enter one medicine at a time. Do not rely on handwriting recognition."}
          </small>
          <div className="two">
            {["Camera", "Upload image"].map((a, i) => (
              <label key={a}>
                {a}
                <input
                  type="file"
                  disabled={busy}
                  capture={i ? undefined : "environment"}
                  accept="image/png,image/jpeg"
                  onChange={(e) => {
                    scan(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>
            ))}
          </div>
        </>
      )}
      {note && <p>{note}</p>}
      {raw && (
        <label>
          Extracted label
          <textarea readOnly rows={4} value={raw} />
        </label>
      )}
      <label>
        Barcode
        <input
          name="barcode"
          maxLength={100}
          value={code}
          onChange={(e) => barcode(e.target.value.trim())}
        />
      </label>
      {match ? (
        <button type="button" onClick={() => setName(match.name)}>
          Use saved name · {match.name}
        </button>
      ) : code ? (
        <small>
          No other match in this diary. Verify the product manually.
        </small>
      ) : null}
      <label>
        Medicine and strength
        <input
          required
          name="name"
          maxLength={140}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <div className="two">
        <label>
          Batch
          <input
            name="batch"
            value={batch}
            maxLength={50}
            onChange={(e) => setBatch(e.target.value)}
          />
        </label>
        <label>
          Verified expiry
          <input
            type="date"
            name="expiry"
            value={expiry}
            onChange={(e) => setExpiry(e.target.value)}
          />
        </label>
      </div>
      <Photo value={photo} set={set} />
      {field("Prescribed daily time (IST)", "time", m.time || "", "time", {
        required: true,
      })}
      <div className="two">
        {field("Tablets at this time", "units", m.units || "", "number", {
          min: 1,
          max: 100,
          required: true,
        })}
        {field("Current stock", "count", m.count ?? 0, "number", {
          min: 0,
          max: 100000,
          required: true,
        })}
      </div>
      <label className="checkrow">
        <input required type="checkbox" />I checked the product, date and
        schedule against the pack and prescription.
      </label>
      <button disabled={busy} className="primary">
        Save medicine
      </button>
    </>
  );
}
export function Patient({ s, open, navTo, meds, dose, save, tell }: any) {
  const p = s.profile,
    d = day(),
    life = s.lifestyle?.[d] || {},
    c = directory(p).filter((x: any) => x.phone),
    taken = meds.filter((m: any) => s.log[d + m.id]).length;
  const alert = notices(s, now());
  const lang = p.language === "বাংলা" ? 1 : p.language === "हिन्दी" ? 2 : 0;
  const t = (en: string, bn: string, hi: string) => [en, bn, hi][lang];
  const numbers = ["en-IN", "bn-IN", "hi-IN"];
  function speak() {
    if (!window.speechSynthesis) return tell("Speech unavailable");
    const text = meds
      .map(
        (m: any) =>
          m.time +
          " " +
          m.name +
          " " +
          (s.log[d + m.id]
            ? t("Confirmed", "নিশ্চিত", "पुष्टि हुई")
            : t("Unconfirmed", "অনিশ্চিত", "पुष्टि बाकी")),
      )
      .join(". ");
    const u = new SpeechSynthesisUtterance(
      text || t("No reminders", "কোনও রিমাইন্ডার নেই", "कोई रिमाइंडर नहीं"),
    );
    u.lang = numbers[lang];
    u.rate = 0.8;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }
  function listen() {
    const R =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!R) return tell("Voice navigation unavailable");
    const rec = new R();
    rec.lang = numbers[lang];
    rec.onerror = () => tell("Voice input unavailable");
    rec.onresult = (e: any) => {
      const q = e.results[0][0].transcript.toLowerCase();
      const n = [
        /home|হোম|होम/,
        /glucose|sugar|শর্করা|शुगर/,
        /medicine|ওষুধ|दवा/,
        /meal|খাবার|भोजन/,
        /family|পরিবার|परिवार/,
        /document|নথি|दस्तावेज/,
        /report|রিপোর্ট|रिपोर्ट/,
      ].findIndex((x) => x.test(q));
      if (n >= 0) navTo(n);
      else if (/help|sos|সাহায্য|मदद/.test(q)) open("Emergency help");
      else tell("Say medicine, family, reports or help");
    };
    rec.start();
    tell("Listening…");
  }
  return (
    <>
      <section className="patient">
        <div className="line">
          <button className="identity" onClick={() => navTo(9)}>
            <Face data={p} />
            <span>
              {p.name}
              <small>
                {[p.age, p.city, p.type].filter(Boolean).join(" · ")}
              </small>
            </span>
          </button>
          <div className="tabs">
            <button
              onClick={() =>
                save({ profile: { ...p, easy: !p.easy } }, "View changed")
              }
            >
              {p.easy
                ? t("Standard view", "সাধারণ", "सामान्य")
                : t("Senior mode", "সহজ মোড", "सरल मोड")}
            </button>
            <button onClick={() => open("Add medicine")}>
              <ScanLine />
              Scan medicine
            </button>
            <button className="sos" onClick={() => open("Emergency help")}>
              <Phone />
              SOS
            </button>
          </div>
        </div>
        {alert.map((a: any) => (
          <div className="warning" key={a.topic}>
            {a.message} {a.topic === "glucose" && p.plan}
          </div>
        ))}
        {p.easy && (
          <>
            <div className="tabs">
              <button onClick={speak}>
                <Volume2 />
                {t("Read schedule", "শুনুন", "सुनें")}
              </button>
              <button onClick={listen}>
                <Mic />
                {t("Voice navigation", "কথা বলুন", "बोलें")}
              </button>
            </div>
            <small>
              Say medicines, sugar, family or help. Voice may use your browser
              provider.
            </small>
            {meds.map((m: any) => (
              <div className="item" key={m.id}>
                <Face data={m} medicine />
                <div className="grow">
                  {m.time} · {m.name}
                  <small>
                    {m.count} left · {expiration(m, d)}
                  </small>
                </div>
                <button onClick={() => dose(m)}>
                  {s.log[d + m.id]
                    ? t("Undo", "ফিরিয়ে নিন", "हटाएँ")
                    : t("Mark taken", "নিয়েছি", "ले लिया")}
                </button>
              </div>
            ))}
          </>
        )}
        <div className="vitals">
          <button onClick={() => navTo(2)}>
            <HeartPulse />
            <span>
              {meds.length
                ? Math.round((taken * 100) / meds.length) + "%"
                : "—"}
              <small>Confirmed today</small>
            </span>
          </button>
          <button onClick={() => open("Daily check-in")}>
            <Activity />
            <span>
              {life.steps || "—"} steps
              <small>
                {life.sleep || "—"} h sleep · {life.water || "—"} ml
              </small>
            </span>
          </button>
          <button onClick={() => open("Profile")}>
            <CalendarDays />
            <span>
              {p.visit || "Add visit"}
              <small>{p.doctor || "Appointment"}</small>
            </span>
          </button>
          <button onClick={() => navTo(5)}>
            <FileText />
            <span>
              {s.documents.length} records
              <small>{s.documents[0]?.name || "Recent reports"}</small>
            </span>
          </button>
        </div>
        <div className="tabs">
          <button onClick={() => navTo(4)}>
            <Users />
            {t("Family", "পরিবার", "परिवार")}
          </button>
          {c.slice(0, p.easy ? 10 : 3).map((v: any) => (
            <a className="call" key={v.id} href={"tel:" + v.phone}>
              <Phone />
              {v.name} · {v.relation}
            </a>
          ))}
          {!c.length && (
            <button onClick={() => open("Add contact")}>Add contact</button>
          )}
        </div>
      </section>
    </>
  );
}
