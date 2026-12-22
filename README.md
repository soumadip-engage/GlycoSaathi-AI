# GlycoSaathi AI

A software-only diabetes care diary for Indian households. Explore glucose trends, confirm scheduled tablets, coordinate refills, plan regional meals and print a seven-day review. Use fictional data only. This hackathon demo does not diagnose, prescribe or monitor emergencies.

## Run on Windows, macOS or Linux

Install Node.js 24 LTS. Open the project folder in a terminal and run

```sh
npm ci
npm test
npm start
```

Open http://127.0.0.1:8787. Ctrl+C stops the server. The local build uses React, TypeScript, Node and SQLite. Keep it on loopback. Do not expose this development server to the internet. Local data lives in the ignored data directory.

## Try the demo

- Add a reading and reload to check persistence.
- Mark a dose, open Care circle and accept a refill request.
- Pick Bengal in meal preferences, swap a dish and open Reports.
- Choose Profile to reset the fictional diary.

The hosted edition uses a private managed identity and D1 database. This independent local edition has no connection to hosted records. Calendar exports must be imported by the user. Role previews, browser voice features and optional services have limitations. Review the in-app Research section.
