# Research and assumptions

## Household routines

A shared refill task may make it easier for a household to coordinate supplies. A single diary might reduce duplicate entry. These are hypotheses. No patient interviews, efficacy study or adherence improvement are claimed. Adult examples and rupee prices are invented. A usability pilot should measure diary completion, confirmation mistakes, refill handoff time, translation clarity and whether users can revoke access. Start with fictional cases.

## Nutrition

[ICMR–NIN dietary guidance](https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf) and [ICMR type 2 diabetes guidance](https://www.icmr.gov.in/icmrobject/custom_data/pdf/resource-guidelines/ICMR_GuidelinesType2diabetes2018_0.pdf) inform the use of familiar food groups. The [Indian Nutrient Databank paper](https://doi.org/10.1016/j.cdnut.2024.103790) describes a larger recipe-level approach. Its recipes were not imported.

The 525-entry table is a subset of [Indian Food Composition Tables 2017](https://www.nin.res.in/ebooks/IFCT2017_16122024.pdf) via [@ifct2017/compositions 2.0.9](https://www.npmjs.com/package/@ifct2017/compositions/v/2.0.9). See [MIT notice](IFCT-LICENSE.txt). The original transcription has 542 rows. The app omits 14 rows with zero energy and three arecanut entries. Each row stores name, food group, energy in kJ, available carbohydrate, protein, fat and fibre per 100 g of listed edible ingredient. Energy in kcal equals kJ divided by 4.184. Other nutrients use grams.

The 56 sample recipes combine example ingredient weights. The totals omit unlisted extras such as cooking oil and seasonings. Milk approximates curd, and some flours use the parent grain. Preparation, edible portions, fermentation and added ingredients change the result. Prices are illustrative, not market quotes. Filters match words against short lists. These are not validated allergy, religious, renal, pregnancy or therapeutic menus. Never use them for medication or insulin calculations.

## Observations and safety

[CDC monitoring](https://www.cdc.gov/diabetes/diabetes-testing/monitoring-blood-sugar.html) and [meal planning](https://www.cdc.gov/diabetes/healthy-eating/diabetes-meal-planning.html) motivate recording context and dates. Graphs average entries by day. The clustering algorithm uses the minimum and maximum as initial centres, alternating assignment and averaging. A forced split may be meaningless. Associations with meal labels do not imply cause. [A1C background](https://www.cdc.gov/diabetes/diabetes-testing/prediabetes-a1c-test.html) informs terminology only. Extraction looks for explicit names, results and units. OCR can misread decimals, names and quantities.

The generic-name screen uses [HSE metformin information](https://www2.hse.ie/medicines/metformin/taking-metformin-with-other-medicines/), [NHS atorvastatin information](https://www.nhs.uk/medicines/atorvastatin/) and [MedlinePlus](https://medlineplus.gov/ency/patientinstructions/000883.htm). It is intentionally incomplete. Ask a qualified pharmacist to review all medicines. Never change a dose from an app prompt.

[ABDM guidance](https://abdm.gov.in/strapicms/uploads/HIP_HIU_Guidelines_f85df336ec.pdf) informed limited sharing and withdrawal controls. There is no ABHA integration or regulatory certification. Revocation prevents subsequent reads, not copies previously made. The [112 service](https://112.gov.in/) opens a telephone dialler only. No emergency dispatch occurs inside the application.
