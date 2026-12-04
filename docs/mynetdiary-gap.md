# MacroSnap vs MyNetDiary — gap list and build plan

## Build status (2026-10-23): all 25 gaps built, tested and deployed
Every numbered item below is ✅. Plus water goal + cup sizes. End-to-end tests (headless Chrome,
iPhone viewport, faked AI responses) cover every feature: 39 checks across four suites plus the
camera test. Not tested on a real iPhone or with a real AI key.

Research date: 2026-10-22. Sources: MyNetDiary's App Store listing (Free / Premium / Premium Plus
feature lists and prices), mynetdiary.com (free tracker page, Premium Plus & PlateAI page, GLP-1
page, Cronometer comparison), and independent reviews (FeastGood, caloriappdirectory,
GarageGymReviews). Prices: Premium about $59.99/yr; Premium Plus $14.99/mo or $99.99/yr.

Status key: ✅ built · 🟡 partial · ⛔ not realistic (reason given)

## Already equal or ahead
- AI photo logging (MND: Premium) — ours runs on your own Claude/Gemini key.
- Verified database + barcode — USDA lab data bundled offline, Open Food Facts barcodes.
- Fast-food menu library with per-item counts.
- Micronutrients with targets, scores and **data-quality coverage** (MND has no coverage report).
- Strength training: machines, sets, PRs, progression, routines, programs (MND: basic exercise log).
- Lean-bulk planning, weight goal with date, kg/lb, streaks, offline use, web + Android, backups.

## Gaps to close (what MND has that we don't)

### Logging speed (MND free tier)
1. ✅ Describe a meal in words / by voice → AI parses → USDA-matched review card. (MND: voice logging free, AI voice logging Premium Plus)
2. ✅ Recent foods with one-tap re-log, and "copy meals from another day".
3. ✅ Log to any day (past or future), not just today.
4. ✅ Nutrition-label scan: photograph a Nutrition Facts panel → exact custom food.

### Targets (MND free + Premium)
5. ✅ Custom macro targets in grams or % of calories.
6. ✅ Energy-estimation methods: Mifflin-St Jeor, Harris-Benedict, Katch-McArdle (body fat %), and the IOM Estimated Energy Requirement.
7. ✅ Exercise calorie add-back, adjustable 0–100%.
8. ✅ Adaptive TDEE ("Advanced Autopilot"): weekly check-in that recomputes maintenance from logged intake and weight trend.
9. ✅ Calorie and macro cycling by weekday, tied to your gym routine (training vs rest days).
10. ✅ Diet presets: balanced, high-protein, low-carb, keto, low-fat, Mediterranean.

### Fasting, habits, planning (MND Premium)
11. ✅ Intermittent fasting timer: 14:10, 16:8, 18:6, 20:4, OMAD, custom; history and streak.
12. ✅ Auto-log regular meals (e.g. morning coffee).
13. ✅ Meal planner for future days, filled from saved meals, recipes and the menu library.
14. ✅ Shopping list, generated from planned recipes plus manual items.
15. ✅ Recipe import by pasting the recipe text (AI parses → USDA matched).

### Health tracking (MND free + Premium)
16. ✅ Trackers: body measurements (waist, hips, chest, arms, thighs, neck), body fat %, steps, sleep, resting heart rate, blood pressure, blood glucose, ketones, cholesterol, A1C, medications/doses, symptoms, and custom trackers — each with a chart.
17. ✅ Progress photos with side-by-side comparison and the weight on that date.

### Analysis (MND free + Premium)
18. ✅ Food score per food (MND "Food Grade"; we use the published Nutri-Score algorithm).
19. ✅ Nutrient contributors: which foods supplied each nutrient.
20. ✅ Reports over any date range: averages for calories, macros and micros (7 / 30 / 90 days, custom).
21. ✅ Daily analysis and coaching tips on the Today screen.
22. ✅ Net carbs, and more nutrients (trans fat, mono/polyunsaturated fat, caffeine, alcohol, amino acids…).

### AI (MND Premium Plus)
23. ✅ AI Coach chat that reads your log, targets and trends.
24. ✅ AI meal suggestions for the rest of the day.
25. ✅ AI restaurant menu scan: photograph a menu → dishes that fit your remaining budget.

## Round 2 (2026-10-24): the remaining realistic gaps
26. ✅ Edit a meal's time and day (review card "When" picker; Today shows each meal's time).
27. ✅ Exports: CSV food diary, daily nutrition, health readings, workouts; PDF nutrition report and a
    health summary for a doctor (`src/lib/pdf.ts` is a dependency-free PDF writer, same on Android and web).
28. ✅ GLP-1 mode: medication, schedule, dose log with injection-site rotation, next-dose countdown,
    side-effect check-in (severe → pancreatitis/dehydration warning), weight since starting, protein tips.
    Records only; never suggests a dose or what to do about a missed one.
29. ✅ Blood sugar: readings tagged fasting / before / after meal / bedtime, Diabetes Canada 2018 default
    ranges (editable), time in range, lows/highs, estimated A1C (ADAG, only with 2+ weeks and 20+
    readings), insulin log (record only, no dose maths), carbs by meal with optional budgets.
30. ✅ Reminders (Android, expo-notifications): meals, water, weigh-in, custom, fast complete, GLP-1 dose.
    The iPhone web app cannot schedule notifications (no push server); the screen says so.
31. ✅ Health Connect (Android): imports steps, weight, body fat, sleep, resting HR, blood pressure,
    glucose; writes meals with nutrients, water and weigh-ins. Auto-syncs the last week on open (hourly max).

Still open: more nutrients (~45 now vs 108 in MND) needs the USDA CSVs re-downloaded to rebuild the
database; MND's 2M-item curated database is content, not code.

## Not realistic here (and why)
- ⛔ Apple Health / Apple Watch / home-screen widgets on iPhone — a home-screen web app cannot access HealthKit or provide widgets.
- ⛔ Fitbit / Garmin / Withings sync — needs OAuth with each company and a server.
- ⛔ Friends, groups, food sharing, Professional Connect — needs accounts and a server holding health data.
- ⛔ 600+ dietitian-written recipes and menus — that is content, not code; AI suggestions and the planner cover the use case.
- ⛔ Push reminders on iPhone — iOS web push needs a push server. Built for Android (item 30).
- ✅ Health Connect (Android) — built (item 31); not possible in the web build.
