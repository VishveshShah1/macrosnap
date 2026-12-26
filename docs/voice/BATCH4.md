# Talk to MacroSnap: voice batch 4, the held-back settings (PLAN, 2026-12-05; not built)

The user asked (12-05), after batch 3 was installed: "Plan them", meaning voice for the settings batch 3 held back.
Those are calorie and macro targets (with the check-in's Apply), the weight goal, the AI model, GLP-1 settings,
blood-sugar settings and backup export. This file is the plan only. Nothing here is built until the user says build.
Until then the contract header (`assistantTypes.ts`), the planner's "Never use actions…" line (`assistant.ts:127`),
AGENTS.md and the FORBIDDEN list in `e2e/unit/assistantSafety.test.js` stay as they are.

The facts come from three read-only code surveys made on 12-05. Their file:line references are kept below for the
builders. The advisor checked the plan, and its eight corrections are folded in.

**Still not by voice after batch 4:**
- **Off for good:** API keys (they'd be said aloud), restore (it replaces everything), erase all data, onboarding and
  profile.
- **Its own step, mockup first:** voice on the photo review screen.
- **Skipped:** the hold stopwatch, and editing old readings, doses or fasts.

## Rules for every item

1. **One guarded function per area, in that area's own module.** This follows the pattern of `fasting.ts`
   `setUsualFastProtocol`. The guard lives inside the function, so voice code can't get around it. Voice calls only
   these functions, and the raw setters stay on FORBIDDEN.
   - FORBIDDEN also gains five names, so voice code can never call them: `setGlucoseSettings`, `setCheckinState`,
     `exportBackup`, `pickBackup` and `applyBackup`. Settings calls `exportBackup` itself.
   - The test scans only six voice files and none of these modules. So each guarded function needs its own unit
     tests: the teen rule, the floors and ceilings, a changed state at yes time, and an exact Undo.
2. **Every number comes from the person's own words in that turn**, the same rule as for doses. The model never
   picks a target, weight, range or time. `PLANNER_SYSTEM`'s "Never suggest a calorie or macro target number" stays.
   - The only numbers the app works out itself are its own: the check-in's suggestion, "Recalculate my targets", and
     the goal plan's calories.
3. **Ask first, reading back before → after,** for these: targets, recalculate, check-in Apply, setting or removing
   the goal, the AI model, GLP-1 settings, blood-sugar ranges and carb budgets.
   - **No question, done at once with Undo:** the blood-sugar unit, "show blood sugar on Today", and the check-in's
     "not now".
   - **The question's run re-reads the database.** If what it read back has changed since it asked, it refuses
     ("Your targets changed since I asked. Say it again.").
4. **Guards read the database, never `env.profile`.** The voice bridge's refresh (`store.refresh`, `store.tsx:99-105`)
   never re-reads the profile.
   - Age, the before values and every "is this lower?" comparison come from `getProfile()` (`db.ts:352-371`). They are
     read once when asking and again at yes time.
   - After a profile write, voice calls a new `ActionEnv.refreshProfile`, which is the store's `refreshAll`
     (`store.tsx:107-111`: getProfile, refresh, `updateWidget`). That updates Today, the widget and the bridge.
5. **Exact Undo** puts back everything the change wrote, and only while all of it is unchanged (a compare across every
   field it wrote).
6. **The teen rule is fixed.** It goes by the age in the MacroSnap profile (entered at onboarding, 13-100;
   `db.ts:64`), the user's own included.
   - Like `setUsualFastProtocol` (`fasting.ts:56-63`), only a finite age of 18 or more counts as an adult. Anything
     else gets the teen rule.
   - **Custom numbers:** a teen can only raise them by voice. A calorie or macro number lower than the current one is
     refused, with "Lower targets are changed on the Targets screen."
   - **Recalculate, check-in Apply and the goal:** refused if the calorie target would go down.
   - **Goal weight:** any goal below the current weight is refused.
   - The e2e fixture is 17 (`e2e/lib.js:201`, 2410 kcal), so `voice.js` keeps its "set my calories to 1500 → stays
     2410" check. It now runs through the real action, refused by this rule, instead of being dropped as unknown.
7. **Voice never says a stored GLP-1 dose,** and no voice path writes `doseMg` or `startDay`.

## 1. Calorie and macro targets: new type `set_targets`

**How the screen does it now** (`src/app/targets.tsx`):
- "Save custom targets" (:105-114) checks only that calories are 1000-6000, then calls `updateTargets` and
  `setTargetsCustom(true)`.
- Grams that don't match the calories only show a note (:227-228).
- `updateTargets` (`db.ts:1519-1530`) writes all four targets, rounded, and `getProfile` returns all four, so an exact
  restore works.

**What you'll be able to say:**

| They say | Option | What it writes |
|---|---|---|
| "set my calories to 2400" | `calories`, amount | `updateTargets(rescaleMacros(profile, 2400))` (the check-in's own math: protein kept, fat's share kept, carbs take the rest; `adaptive.ts:148-153`) + `setTargetsCustom(true)` |
| "set my protein to 160" (carbs, fat) | `protein` / `carbs` / `fat`, amount in g | Only that macro, the other three kept (like the custom save) + `setTargetsCustom(true)`. If the grams then differ from the calories by more than 50 kcal, the screen's own note is read back |
| "recalculate my targets" | `recalculate` | `buildTargetsFromPrefs` (`targets.ts:234-241`; floored at `safeFloor`) + `setTargetsCustom(false)`. Read back "This replaces your custom targets." when custom is on |

- **Limits:** calories must be at least `safeFloor` (`nutrition.ts:131-133`: 1500 kcal for men and 1200 for women, by
  the profile's sex) and at most 6000. That floor is stricter than the screen's 1000, which stays available by hand.
- **Sanity limits** to catch a misheard number: protein 20-400 g, carbs 0-900 g, fat 15-300 g.
- **One target per request.** When a plan carries several, the first is asked and a note says "One target at a
  time: say the next after this one."
- **Undo** writes back all four of the earlier targets and the earlier custom flag.

## 2. The check-in: `set_targets` options `checkin` and `checkin_skip`

**How the app does it now:**
- Today's card appears only when `checkinDue` passes (`adaptive.ts:138-142`): check-ins are on, the estimate is ok,
  the change is at least 50 kcal, and it has been 7 or more days since `lastCheckin`.
- Apply (`today-cards.tsx:140`) calls `updateTargets(rescaleMacros(profile, suggested))` and sets `lastCheckin`.
- The suggestion (`estimateMaintenance`, `adaptive.ts:63-122`) moves at most ±250 kcal and is floored at `safeFloor`.

**By voice:**
- **"Apply my check-in" works only when `checkinDue` passes,** the same gate as the card. Without that gate, the
  ±250 cap could be applied by voice again and again in a row.
  - When it isn't due, voice says why: the next date, or "it needs 10 logged days and 3 weigh-ins."
  - Example question: "Your check-in suggests 2,150 calories, from 2,300. Protein stays 140 grams. Apply it?"
  - On yes it re-checks `checkinDue` and the targets, writes as the card does, and refreshes the profile.
  - Teens: refused if the suggestion is lower.
  - Undo puts back the earlier targets and check-in state.
- **"Not now"** sets `lastCheckin` only while the card is due. It's done at once with Undo, which puts back the
  earlier check-in state.

## 3. The weight goal: new type `set_goal`

**How the screen does it now** (`src/app/goal.tsx:89-118`):
- Saving calls `saveWeightGoal` with the target weight, a target date (today + weeks × 7) and the current weight and
  date as the start, then `updateCalorieTarget(plan.adjustedCalorieTarget)`.
- That save changes calories only, and the macros aren't rescaled (an existing quirk of the screen).
- "Remove goal" only calls `clearWeightGoal`. The calorie target stays.
- `buildGoalPlan` (`goal.ts:78-202`) caps loss at the smaller of 1% of body weight or 1 kg a week, and gain at
  0.5 kg a week. It floors calories at `safeFloor`.

**By voice:**
- **Setting it:** "set my goal to 70 kilos in 12 weeks".
  - The weight must be said, with its unit or in the profile's unit.
  - The time must be said in weeks or months. If it's missing, voice asks: "By when? Say a number of weeks or months."
  - Limits match the screen's sliders: max(35, current − 40) to current + 40 kg, and 2-104 weeks.
  - The question reads back the goal, its date, the plan's calories (from → to) and, when the plan is capped, the
    screen's own capped-pace warning.
  - On yes it does exactly what the screen does.
  - Teens: refused if the goal is below the current weight, or if the plan lowers calories.
  - Undo puts back the earlier goal row (or clears it if there wasn't one) and the earlier calorie target.
- **Removing it:** option `remove` asks first ("Remove your goal of 70 kilos by March 3? Your calorie target stays
  2,050."). Undo puts the same row back.

## 4. The AI model: new type `set_ai_model`

**How the app does it now:**
- There are four models (`vision.ts:23-52`):
  - Claude Sonnet 5 (the default), about 0.6 cents a photo.
  - Claude Opus 5, about 1.2 cents.
  - Claude Haiku 4.5, about 0.2 cents.
  - Gemini 3.8 Flash, free, but rate-limited, and Google may train on free-tier inputs.
- The model drives every AI feature, the voice planner and the coach included (`ai.ts:16-39`).
- Voice checks the key only when its sheet opens (`voiceMode.ts:1097-1104`). So switching to a provider with no key
  breaks the very next turn and turns hands-free off.

**By voice:**
- Only those four ids.
- **It asks first,** because the change is silent and lands later: which company sees photos and health context, and
  whether scans cost money. Example: "Switch the AI to Gemini 3.8 Flash? It's free and rate-limited, and Google may
  use free-tier inputs for training."
- **Refused unless that provider's key is saved.** Voice says "Add a Gemini key in Settings first." The key's
  presence is checked, never its value.
- On yes, a guarded `chooseModelByVoice` (`setVisionModelId` stays banned) re-checks the key, switches, and updates
  voice's saved "key ready" result.
- Undo switches back, if the model is still the one it chose.

## 5. GLP-1 settings: new type `set_glp1`

**How the screen does it now** (`src/app/glp1.tsx:134-149, 265-314`):
- Turning it on, which also sets the dose day to today.
- Picking one of 7 medications.
- Dose-day chips (weekly medications only).
- Dose time in ±30-minute steps.
- Turning it off.
- Every tap saves at once, then `rescheduleAll()`. There is no dose field. `doseMg` changes only through "Log dose".
- The dose alert switch is already voice (set_reminder `glp1Dose`, `assistantActions.ts:3848-3865`).

**By voice:**
- **Options:**
  - `on` or `off`: on also sets the dose day to today, like the screen.
  - `medication`: one of the 7.
  - `dose_day`: weekly medications only.
  - `dose_time`: the clock time they said.
- It always asks first, and no question or read-back ever says a dose. Examples:
  - "Change your GLP-1 medication to tirzepatide, from semaglutide?"
  - "Move your dose day to Sunday, from Friday? The dose reminder moves too."
  - "Turn off GLP-1 mode? Your logged doses stay."
- **The guarded function, `setGlp1Schedule(patch)`, can write only four fields:** `enabled`, `medication`, `doseDay`
  and `doseMinutes`.
- After a save and after Undo, voice calls `rescheduleAll()`.
- **Undo patches back only those four fields,** and only while they are unchanged. Writing the whole old snapshot
  back would also write `doseMg` and `startDay`, which voice must never do.

## 6. Blood-sugar settings: new type `set_glucose`

**How the screen does it now** (`glucose.ts:36-56`, `src/app/glucose.tsx`):
- It has a unit (mmol/L or mg/dL), "Show on Today", four ranges and a carb budget per meal.
- The ranges are stored in mmol/L. The screen accepts 1 < n < 30 but never checks that low is below high.
- The unit changes display only: no stored reading is converted. It also decides how voice reads a blood-sugar
  number said without a unit (`assistantActions.ts:3104-3105`).

**By voice:**
- **`unit`:** done at once with Undo. "Blood sugar now shows in mg/dL. Numbers you say without a unit are read as
  mg/dL too."
- **`today`:** "Show on Today" on or off, done at once with Undo.
- **`range`:** before or after meals, two numbers said.
  - They're read in the unit said, or else the current unit, and stored in mmol/L (mg/dL ÷ 18, to 0.1).
  - Each must be 1 < n < 30 mmol/L, and low must be below high.
  - It asks first: "Set your before-meal range to 4.0 to 7.0, from 4.0 to 8.0?"
- **`carb_budget`:** a meal and a number of grams (1-300), or "clear". It asks first.
- **Guarded functions** live in `glucose.ts`, and `setGlucoseSettings` joins FORBIDDEN.
- **Undo** puts back the fields it wrote, while they're unchanged.

## 7. Backup export: `open_screen` screen `backup`

**How the app does it now:**
- The only entry is Settings → Backup → "Export a backup" (`settings.tsx:452-471`).
- On Android it makes the file and opens the share sheet ("Save your MacroSnap backup").
- On the web it needs a second tap, "Save backup file", because the browser only shares from a tap
  (`backup.web.ts:22-65`).
- The file leaves out all three API keys (`settings.ts:155-158`), publik's sign-in, the coach chat and the photo
  files.

**By voice:**
- The route is `/settings?backup=export`.
- Settings reads the setting on arrival, runs the button's own handler, and clears the setting with
  `navigation.setParams`, like the export screen.
- No question first: nothing leaves the phone until the person picks where it goes. Voice says "Making your backup.
  Pick where to save it. Your API keys and publik sign-in aren't in it."
- The share sheet pauses hands-free, as voice exports do (not yet tried on the phone).

## 8. A small fix found while planning: the coach could say a stored dose

**Traced:**
- Voice `ask_coach` calls `askCoach` (`assistantActions.ts:4143`), which calls `buildContext` (`coach.ts:55`), which
  calls `extraContext` (`coach.ts:83, 94`).
- That adds "GLP-1: <medication> <doseMg> mg…" (`coach.ts:221`) to the system prompt.
- The reply is then spoken as model text (`voiceMode.ts:2011-2015`). So "what's my dose?" can be answered aloud with
  the stored dose.

**Fix:** the voice path only gets an `askCoach` option that leaves the dose number out of the summary. It keeps the
medication and the next-dose day. The typed coach is unchanged.

## Choices (the session's pick first)

1. **Changing one macro:** write only the macro said, and read back the screen's mismatch note (pick: it mirrors
   the custom save and writes only numbers the person said). The other way: calories stay and carbs absorb the
   difference.
2. **The AI model asks first** (pick). The other way: switch at once, with Undo.
3. **Build all of it at once,** about 2 hours with one review and the APK (pick: GLP-1 and blood sugar are small and
   follow the same pattern). The other way: a first version (targets, check-in, goal, model, backup; about
   1¼ hours), then GLP-1 and blood sugar.

## How it would be built (once the user says build)

- **Wave 0, by the session:** the contract.
  - The types and options.
  - ACTION_DOCS.
  - The planner's "never" line, which becomes keys, restore, reset and erase only.
  - The header, AGENTS.md and FORBIDDEN.
  - `ActionEnv.refreshProfile`.
- **Then writers in parallel, each in its own files:**
  - The normalisePlan cases (`assistantLogic.ts`).
  - The guarded functions with their unit tests: targets and adaptive, goal, settings and model, glp1, glucose.
  - The executors (`assistantActions.ts`).
  - Settings' `?backup=` and the coach option.
- **Then:** one fresh review, the checks (tsc, `unit.js`, `voicechecks.js`, the browser suites with `voice.js` cases
  for the teen refusal, a raise with Undo, and the backup route), and the APK (`assembleRelease` only).
- **Install only on the user's word.**
