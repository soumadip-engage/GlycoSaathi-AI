# GlycoSaathi AI

A diabetes diary for Indian households. Track scheduled tablets and stock, pair a caregiver for refills, compare meals with glucose entries and print a weekly review. This software-only hackathon demo uses **fictional records only**. It does not prescribe treatment, monitor emergencies or verify clinician credentials.

![GlycoSaathi morning illustration](public/morning.webp)

## Run on Windows, macOS or Linux

Install Node.js 24 LTS. In PowerShell or a terminal, run

~~~sh
git clone https://github.com/soumadip-engage/GlycoSaathi-AI.git
cd GlycoSaathi-AI
npm ci
npm test
npm start
~~~

If you have the ZIP, extract it, open the folder containing package.json and start with npm ci. For PowerShell execution-policy errors use npm.cmd in place of npm. Open http://127.0.0.1:8787 and select **Create a local account**. Use a new test password of 12 or more characters and choose Explore sample diary. Stop with Ctrl+C. After setup, npm start works without internet for the core diary and printed English OCR.

The local application runs on one machine. Sessions are in memory and expire after eight hours or a restart. SQLite records persist in data/diary.sqlite. The hosted private site uses a separate identity system and database. Neither copy transfers diary records to GitHub.

## Three-minute demonstration

1. In Overview, log a glucose reading with its time and context. Open Glucose to filter the 7, 14 or 30-day graph.
2. Confirm a scheduled tablet and inspect stock and refill lead time. Use Record refill to log the quantity actually received and the cost. Export the reminder calendar if desired.
3. In a separate browser profile create a second account. Select Care circle and Get my pairing code. In the patient account open Share my diary, paste that code, give the recipient a label and choose Family. Select Refresh on the second account, claim the refill and return to the patient account. Updates poll every 20 seconds. Revoke access after the demo.
4. A fresh code can grant Doctor access for 1, 7 or 30 days. That role can review recent readings and append a note. Family has access to low-stock details and confirmation counts only. The separately labelled demo previews are simulations.
5. Under Meals, change the region to Bengal, set the budget and select a dish to compare amounts. Log it. When saving an After meal reading select the same meal and date. See Glucose and Reports for the linked comparison.
6. In Documents try printed English OCR with a fictional PNG or JPG. Correct every line before saving. Example lab text is HbA1c: 6.8%. Reports can be printed to PDF. Use Profile to reset a diary.

## What runs without keys

- React and TypeScript interface, Node HTTP server and SQLite. Local registration uses salted scrypt passwords and HTTP-only session cookies.
- IST reminders in the active tab, ICS calendar export, one daily time per schedule, logged dose history, refill acknowledgments and spending.
- 56 regional meal choices, keyword exclusions, pantry ranking, weekly grocery checklist, 525 ingredient entries and portion scaling.
- In-browser English OCR with Tesseract.js, manual text import, lab-value extraction and QR emergency card. Original images are not stored.
- A two-means clustering demo groups same-context readings when at least eight differing observations are available. No predictive or clinical claims. The voice guide uses keyword matching with browser-dependent voice support. Voice input may be processed by the browser vendor.
- A limited six-pair pharmacist review prompt and repeated-name checks. Never rely on it to exclude interactions.

## Optional services

Copy .env.example to .env only if configuring providers. Keep credentials server-side. Restart after edits. No live provider is required to run the tests.

- GEMINI_API_KEY and GEMINI_MODEL enable optional document, food image and app-navigation assistance. Choose a currently available multimodal model for the Gemini generateContent API. Uploading requires explicit confirmation. Never use identifiable medical files. No extracted item creates a prescription.
- ENABLE_ALERTS=yes enables a local 30-second worker while the server is running. For Web Push use VAPID_SUBJECT, VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY from an established Web Push setup. Use a compatible browser with notification permission. Browser and OS restrictions may delay or suppress alerts.
- SMS and WhatsApp require a verified Twilio sender, approved generic templates without variables and an explicitly consenting test recipient. Bind NOTIFY_ACCOUNT to that local account ID from Medicines, and NOTIFY_TO to its own verified E.164 number. Set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN. Set SMS_FROM and SMS_TEMPLATE or WA_FROM and WA_TEMPLATE for the corresponding channel. Use a plain sender number for WA_FROM and a Content SID for each template. Check provider requirements for your region before any use. Enable each delivery method separately in Medicines. A provider may charge. Only one account is configured for phone delivery per server.
- The worker checks scheduled times by minute and low stock from 09:00 to 20:00 IST. A delivery is attempted at most once per channel and event for that day. Failed sends do not retry. Calendar events are separate copies. Do not depend on the demo for medical reminders.

## Boundaries and deployment

The GitHub package is a loopback demo. Keep the terminal running. Do not deploy it as a static site or expose the local server to the internet. Real patient use would require clinical validation, identity and professional verification, recovery flows, an audited production database, secure backups, retention and consent policies, accessibility testing and reliable delivery infrastructure. Treat the local database, QR display, exports and printouts as sensitive. Only synthetic test records belong here.

See [Research and assumptions](RESEARCH.md) for sources, estimates and validation scope.

## Language and offline scope

English, Bengali and Hindi are available for navigation, core actions and the voice shortcuts. Some guidance, recipe names, source material and forms remain in English. The local server and SQLite work without internet once dependencies are installed. The hosted edition retries edits while the page is open. It does not store a persistent offline medical record on the device.

## V3 • Patient and family care

Open Profile for a fictional photo, address, medical history, allergies, care team and emergency card. Use Senior mode on Overview for larger controls, spoken reminders, voice navigation and direct calling. Voice capabilities depend on browser support. No automatic emergency dispatch occurs.

In Care circle, add up to 16 contacts. A phone contact does not grant diary access. Pair an account first, select it on the contact and choose which extra alerts to share. Revoking account access and removing the phone contact are separate actions. Help requests are visible for one hour in connected diaries and do not guarantee a response. A clinic review prompt uses only the range entered on the profile. Appointment notices cover the next two days, expiry warnings cover 30 days, and dose follow-ups appear after 30 minutes. Repeated unconfirmed doses refer to two or more today. All times are IST.

Scan medicine accepts a camera image or file. Review the printed text and manually verify every schedule. ZXing reads compatible barcodes and looks up matches in the current diary. No external product database, authenticity verification or automatic prescribing. Simple GS1 codes with leading 01 followed by 17 can prefill a date for review. Stock tracks one batch per schedule. Use a separate entry if batches differ and do not use this demo for actual care.
