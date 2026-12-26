# Talk to MacroSnap: voice batch 3 (2026-12-05)

The user asked (12-05): "make the rest of the app voice activated". This batch is everything still missing that is
inside the voice contract: batch 1's follow-ups and the review's lower-value list. Checked with the advisor first.

**Not in this batch, waiting for the user's own yes** (they are on the written never-by-voice list: the contract
header, AGENTS.md and `e2e/unit/assistantSafety.test.js`'s FORBIDDEN list): calorie and macro targets (incl. the
check-in Apply and the weight goal, whose save calls `updateCalorieTarget`), the AI model, GLP-1 settings, blood-sugar
settings and backup export. Also voice on the photo review screen (the bubble is hidden there and hands-free pauses
there on purpose; showing them is a visual change, so a mockup first). **Off for good:** API keys (said aloud), restore
(replaces everything from a file), erase all data (no undo), onboarding and profile (no screen edits them after
onboarding). **Skipped:** a hold stopwatch (its "stop" is the assistant's stop word) and editing old readings, doses
or fasts (no screen edits them; undo and say it again, or delete it and log it).

## What you can now say

| Ask | Action | Asks first? | Undo |
|---|---|---|---|
| (on a cardio machine's Log sets screen) "30 minutes, 5 k" | `log_cardio` with no name = the open machine | no | as before |
| "Delete my treadmill session" | `delete_set` on a cardio machine deletes a session | yes | same row back, same id |
| "What plates for 100 kilos?", "plates for 225 on a 15 kilo bar" | `plates` (new type, answer only) | n/a | n/a |
| "Add the upper lower lean bulk program" | `edit_routine` option `program` (target_id `lb-…`) | no | deletes the routines it added, while unchanged |
| "Log yesterday's chicken bowl again", "have the chicken bowl again for dinner" | `copy_meals` with target_id `meal-…` (or name + from_day) | no | deletes the copy |
| "200 grams of my overnight oats" | `log_saved` amount + mass unit (saved meals, recipes, recent foods) | no | as before |
| "I had 2 servings of the chili" | `edit_meal` option `servings` | no | exact old items back, while unchanged |
| "Take the toast out of my breakfast" | `edit_meal` option `remove_item` | yes | exact old items back, while unchanged |
| "Move the coffee to snacks" | `edit_meal` option `move_item` | no | new entry deleted, old items back, while unchanged |
| "Show my report for the last 30 days", "what minerals am I low on" | `open_screen` report_30 / report_90 / nutrients_vitamins / _minerals / _electrolytes | n/a | n/a |
| "Export my food diary for the last month", "make a PDF for my doctor" | `open_screen` export_* (+ amount = days) | n/a | n/a |
| "Send me a test notification" | `set_reminder` option `test` | no | n/a |
| "Clear the coach chat" | `ask_coach` option `clear` | yes | the messages back, while still empty |
| "Move the bubble to the top left" | `set_appearance` option `bubble_tl/tr/bl/br` | no | the old corner |

## 1. Contract (assistantTypes.ts, wave 0, done by the session)

- `ACTION_TYPES` + `plates` (62 types). `plates` is in `GYM_ACTION_TYPES`.
- `ACTION_OPTIONS`: `set_reminder` + `test`; `set_appearance` + `bubble_tl`, `bubble_tr`, `bubble_bl`, `bubble_br`;
  `ask_coach: ['clear']` (new); `edit_routine` + `program`; `edit_meal: ['servings', 'remove_item', 'move_item']` (new).
- `CARD_OPTIONS`: `ask_coach: ['clear']`, `edit_meal: ['remove_item']`.
- `ACTION_TARGET_PREFIXES`: `copy_meals: ['meal-']`, `edit_routine: ['routine-', 'lb-']`, `plates: []`.
- `SCREEN_IDS`/`SCREENS` + `report_30` (`/report?range=30`), `report_90` (`/report?range=90`), `nutrients_vitamins`,
  `nutrients_minerals`, `nutrients_electrolytes` (`/nutrients?group=…`), and `export_nutrition_pdf`, `export_doctor_pdf`,
  `export_diary`, `export_daily`, `export_health`, `export_workouts` (`/export?kind=…`). `EXPORT_DAYS = [7, 30, 90, 365]`
  and `exportHref(screen, days)` builds `/export?kind=…&days=N` from those fixed values only (never model text).
- `ACTION_DOCS`: new and changed entries for every item below (the planner prompt is built from them).

## 2. normalisePlan rules (assistantLogic.ts, writer L)

Every new sentence goes in `PLAN_NOTES` and must pass `hasLocalIntentPhrase() === false` (the unit test checks every
note). "Said this turn" means in `ctx.utterance`.

- **plates**: `amount` kept only when that number was said (`numbersIn`, plus lifting talk: "two twenty five" = 225,
  "a hundred and forty" = 140; reuse what `voiceSet.ts` does for lifting talk if `numbersIn` lacks it). No amount:
  drop the action, note `plates` "Say the total weight on the bar, like 100 kilos.". `unit` only kg or lb (else none).
  `amount2` (the bar) kept only when said; else -1.
- **log_saved with a mass unit** (g, kg, lb, oz): keep amount + unit only when `massUnitSaid(amount, unit, utterance)`;
  otherwise drop the action, note `savedAmount` "Say how much, like 200 grams or 2 servings.".
- **edit_meal option servings**: amount kept only when said next to a servings word (new exported `servingsSaid(n,
  utterance)`: the number, as digits or words incl. "half" = 0.5, "one and a half" = 1.5, "a" / "one" = 1, followed
  within two words by serving(s), portion(s) or helping(s)); range 0.25 to 10. Else drop, note `servings` "Say how many
  servings, like 2 servings.".
- **edit_meal option remove_item**: needs `text` (the food); else drop, note `removeWhich` "Say which food to take
  out, and from which meal.". It is a card action (`isCardAction`), so the one-card-per-turn rule applies as is.
- **edit_meal option move_item**: needs `text` and at least one of meal, day, time; else drop, note `moveWhere` "Say the
  food and where it goes, like the coffee to snacks.".
- The existing edit_meal rules stay (while a food card waits, edit_meal needs a listed `meal-` id; grams need a mass
  unit said). Options servings/remove_item/move_item ignore amount/unit except servings' amount.
- **copy_meals with target_id `meal-…`** is allowed (prefix list); `name` + `from_day` also mean one logged entry (the
  executor decides). Nothing new to drop.
- **open_screen export_***: `amount` kept only when it is one of `EXPORT_DAYS` and that number, or its span word, was
  said: 7 = "week", 30 = "month", 90 = "three months" / "3 months" / "quarter", 365 = "year" / "12 months". Any other
  amount on an export screen is dropped with note `exportDays` "Exports cover 7, 30 or 90 days, or a year, so it's the
  last 30 days.". On every other screen amount is dropped silently (as today).
- **set_reminder option test**: no other field needed (target, name, time, days ignored).
- **ask_coach option clear**: kept only when a clear word (clear, delete, wipe, erase, reset, empty) AND a chat word
  (chat, coach, history, conversation, messages) were said this turn; otherwise the whole action is dropped with note
  `coachClear` "I left the coach chat as it is.".
- **set_appearance bubble_***: kept only when the corner was said: (top|upper) or (bottom|lower), with left or right,
  matching the option. Else drop, note `bubbleCorner` "Say which corner, like top left.".
- **edit_routine option program**: needs target_id `lb-…` (listed in CONTEXT) or name; else drop, note `programWhich`
  "Say which lean bulk program, by its name.".
- Unit tests: new `e2e/unit/batch3.test.js` (every rule above, both ways, and every new note's echo safety).

## 3. Executors

Read-backs, questions and chip titles never contain a yes/no/undo/stop phrase (`hasLocalIntentPhrase`): no "right",
"done", "okay", "sure", "nothing", "close", "remove that", "delete that". Names the person typed go through
`speakableName`. Questions are open or a choice, never yes/no, and contain no local-intent words. Every write returns a
chip with an exact Undo; an Undo that finds things changed since resolves `false`. New rows go into
`env.createdThisTurn` ('meal:<id>', 'cardio:<id>').

### Writer A: assistantActions.ts (+ coach.ts)

- **copy_meals, one entry** (`copyMealsAction`): with target_id `meal-…`, or `name` (+ `from_day`, default the last 14
  days, newest first, `mealByTitle`), copy that one entry: the same items (FoodItem copies keep `micros`, `microSource`,
  `usda_query`, `usda_parts`; never rebuild them), title, source and photoUri null, confidence as stored, to `day`
  (default today; `timestampForDay`) in `meal` (default the entry's own slot). A supplements entry is refused ("That's a
  supplement. Log it with its name, like log my creatine."). Read back "Logged Chicken bowl again for dinner today,
  640 kcal." Undo deletes the copy (only that id). Without a meal- id or name, copy_meals works exactly as before.
- **log_saved by mass** (`logSaved` / `logRecent`): when unit is g/kg/lb/oz (normalisePlan kept it), convert to grams
  (`toGrams`). Saved meal: servings = grams ÷ the sum of its items' `estimated_grams`; recipe: grams ÷ (its total grams ÷
  `servings`); recent food: scale that item with `scaleItem(item, grams / item.estimated_grams)`. A saved meal or recipe
  with no weights says "That one has no weights saved, so say servings, like 2 servings." Menu items (lib-) say "Menu
  items go by servings, like 2 servings." Servings round to 2 decimals and must land between 0.05 and 20. Read back
  with grams: "Logged 200 g of Overnight oats for breakfast, 312 kcal."
- **edit_meal option servings** (`editMealAction`): current servings = k when the entry's title equals (case-insensitive,
  trimmed) a saved meal's or recipe's name and its total grams are k × that meal's per-serving grams within 3% for k a
  multiple of 0.25; else 1. Factor = new ÷ current; every item `scaleItem(item, factor)`; `updateMeal` keeps the id.
  Read back "Chili is now 2 servings, 840 kcal." Undo restores the exact old items while the entry is unchanged.
- **edit_meal option remove_item** (card): find the entry (`findEditEntry`) and the item (`editItemIndex`). If it is the
  only item: "It's the only food in Breakfast. To take it out, delete the whole meal." (no pending). Otherwise a
  PendingConfirm, question "Take the toast out of Breakfast, today?" (with the day words when not today). On yes:
  `updateMeal` without that item (totals from `sumItems`); chip "Removed toast from Breakfast" (the controller's
  remove-after-remove rule already treats "Removed" chips as deletes). Undo restores the exact old items while unchanged.
- **edit_meal option move_item**: find the entry and item. Only item: move the whole entry (the existing meal/day/time
  move). Otherwise create a new entry with that one item (title = the item's name, same source, photoUri null) on `day`
  (default the entry's day) at `time` (default the entry's time) in `meal` (default the entry's slot), and update the old
  entry without it. Read back "Moved coffee to snacks." ('meal:<newId>' into createdThisTurn). Undo deletes the new
  entry and restores the old items, only while both are unchanged (else false).
- **open_screen export_***: `navigate: exportHref(screen, amount)` (amount null = no days param). The chip/label come
  from SCREENS. The export screen does the rest (section 4). report_* and nutrients_* use `screenHref` as every screen.
- **set_reminder option test**: on web (`remindersSupported()` false) "Notifications can't be sent from the web app."
  If notification permission is not granted, don't ask for it (the dialog would background the app): "Notifications
  are off for MacroSnap. Turn them on in Reminders." with an Open chip to SCREENS reminders. Else `sendTest()`; say "A
  test notification is on its way."; chip "Test notification sent" (no undo).
- **ask_coach option clear** (card): history empty → "The coach chat is already empty." Else PendingConfirm "Clear all
  12 messages in the coach chat?" (no yes/no words; check). On yes: snapshot, `clearCoachHistory()`, chip "Cleared the
  coach chat" with Undo → `restoreCoachHistory(snapshot)` (new in coach.ts: writes the messages back) only while the
  history is still empty, else false. `changed: true`.
- **set_appearance bubble_***: write the corner ('tl'|'tr'|'bl'|'br') to kv `macrosnap.aiCorner` (the bubble's key);
  say "Moved the AI bubble." (never the corner words: "right" is a yes word); chip "Moved the AI bubble" (detail may
  name the corner; chip details are not spoken, but keep the title free of local-intent words because "Undone: …"
  reuses it). Undo writes the old corner back (or deletes the key if there was none).
- Checks: add cases to `e2e/voicecheck/actions.smoke.js` for every item (incl. echo safety of each new sentence and
  question, Undo exactness, the refusals).

### Writer G: gymActions.ts (+ voiceRegistry.ts, log-exercise.tsx, db.ts, leanBulk.ts, lean-bulk.tsx)

- **Cardio screen handle** (voiceRegistry.ts API added by the session in wave 0):
  `export interface CardioScreenHandle { exerciseId: number; name: string; day: string }`,
  `registerCardioScreen(h): () => void` and `getCardioScreen(): CardioScreenHandle | null` (same ref-backed pattern as
  the strength handle; separate slot). log-exercise.tsx's `CardioPanel` registers on mount and when its exercise or day
  changes, and unregisters on unmount. Its session list already reloads on the data version; keep it.
- **log_cardio** with no target_id and no name while `getCardioScreen()` is set: that machine, on the handle's day
  unless a day was said. (Today it says "Say the machine with the session…".) Strength handle and cardio handle never
  both exist (one panel per screen), but if a strength handle is open, nothing changes.
- **delete_set on a cardio machine**: the exercise resolves as today (target ex-, name, or none = the open screen,
  strength or cardio). If it is a cardio machine: pick that machine's newest session on the day (the handle's day or
  today; a day said wins; `time` said → nearest by clock), skipping 'cardio:<id>' rows in createdThisTurn; amount (set
  number) is ignored. PendingConfirm "Delete the 30 minute treadmill session from today?" (cardioDetail-style words, no
  yes/no words). On yes: snapshot (`getCardioEntry`), `deleteCardioEntry`, chip "Deleted treadmill session" with Undo →
  `restoreCardioEntry(snapshot)` (same id; `INSERT … SELECT … WHERE NOT EXISTS`, resolves false if the id exists).
  log_cardio adds 'cardio:<id>' to createdThisTurn.
- **db.ts**: `getCardioEntry(id)` and `restoreCardioEntry(e)` (+ a case in `e2e/voicecheck/sql.check.mjs`).
- **plates** (new type): total in kg or lb (unit said, else the display unit `env.unit`); bar = amount2 in the same unit
  if said, else `BAR[unit]` (workout.ts; export it if needed). total ≤ bar → "That's no more than the bar, which is 20
  kilos." Else `platesPerSide(total, unit, bar)`; group equal plates: "For 100 kilos on a 20 kilo bar, put 25, 15 and
  2.5 kilos on each side." / "two 20s and a 5 on each side" style is fine, but say each plate's weight. rest > 0: "The
  closest is 97.5 kilos: …". Pounds read "pounds". ok true, no chip, nothing changes. Never the model's arithmetic.
- **edit_routine option program**: target_id `lb-<id>` (or name matched against `LEAN_BULK_PROGRAMS` labels with
  `bestMatch`; an unclear match asks "Which program: Full body ×2 or Full body ×3?" in words without "×": "full body
  twice a week or three times a week?"). `addProgramToRoutines` gains ids: change it to return the new routine ids
  (number[]) and update its one caller in lean-bulk.tsx (`added.length`). Nothing added → "Those routines are already
  in your list." Read back "Added the Upper / Lower lean bulk program: 4 routines." (say the label without symbols:
  "Upper Lower, four days"). Undo deletes exactly the routines it added, each only while unchanged (as applySplitAction's
  Undo does).
- Checks: new `e2e/review/batch3-gym.test.js` (run on both fakes by voicechecks: the cardio handle, cardio delete +
  Undo + same id, plates in kg and lb incl. a bar said and an impossible total, the program add + Undo).

### Writer S: assistant.ts (planner CONTEXT) + screens

- **CONTEXT**: when `getCardioScreen()` is set: "Log sets screen: open on Treadmill (ex-12, cardio machine): a
  session they say goes to log_cardio with no name; delete_set with no name deletes its newest session." Add one line
  listing the lean bulk programs: "Lean bulk programs (edit_routine option program): lb-full-2 Full body ×2; …" and put
  every `lb-` id into the ids set normalisePlan checks. The planner rules get one line each for: plates ("plate maths
  is the plates action, never your own arithmetic"), exports ("an export or PDF is open_screen export_*, with amount =
  days only if they said a span"), servings/remove/move on edit_meal, and re-logging a whole earlier meal with
  copy_meals target_id meal-…. Keep the prompt short.
- **report.tsx**: reads `?range=` (7, 30 or 90) on every arrival, applies it, then clears it with the screen's own
  `navigation.setParams({ range: undefined })` (never `router.setParams`: fixreview-4). Its loader reads
  `useDataVersion()` (`if (dataVersion < 0) return;` and lists it).
- **nutrients.tsx**: applies `?group=` on every arrival (not only as the initial state), then clears it the same way.
- **export.tsx**: on arrival with `?kind=` (one of its Kinds) and optional `?days=` (7, 30, 90 or 365): set the range,
  run `make(kind)` once (Android opens the share sheet as after a tap; web shows "Save or share"), clear both params
  with `navigation.setParams`. A ref keyed on the params makes sure it runs once per arrival.
- **coach.tsx**: its history loader reads `useDataVersion()` so a voice clear (and its Undo) shows under the sheet.
- **ai-bubble.tsx**: re-read the corner from kv when the voice sheet closes (`voice.open` turns false), so a voice move
  or its Undo shows; nothing else changes (HIDDEN stays as is).
- Checks: `e2e/unit/assistantPlan.test.js` context cases (cardio line, programs line, lb- ids). Browser: one step in
  `e2e/voice.js` per screen param if cheap (report_30 opens on 30 days; export_diary opens with the diary being made).

## 4. Waves

- Wave 0 (session): the contract above and this spec.
- Wave 1, in parallel, one writer per file group: L (assistantLogic.ts, batch3.test.js), A (assistantActions.ts,
  coach.ts, actions.smoke.js), G (gymActions.ts, voiceRegistry.ts, log-exercise.tsx, db.ts, leanBulk.ts, lean-bulk.tsx,
  batch3-gym.test.js, sql.check.mjs), S (assistant.ts, report.tsx, nutrients.tsx, export.tsx, coach.tsx, ai-bubble.tsx,
  assistantPlan.test.js, voice.js). Nobody edits another group's files; a needed change elsewhere goes in the report.
- Then the session: `npx tsc --noEmit`, `node e2e/unit.js`, `node e2e/voicechecks.js`; one fresh review; fixes; a web
  build with voice.js, assistant.js and core.js; the APK. No install, deploy, commit or push without the user's word.

## As built (2026-12-05)

Built as planned: wave 0 by the session, then four writers in parallel, each in its own files. 62 action types
(`plates` is new); the new options are listed in section 1. Nothing committed.

- **L, `assistantLogic.ts`:** the normalisePlan cases of section 2 and the helpers `servingsSaid`, `exportDaysSaid`,
  `bubbleCornerSaid`, `coachClearSaid`, `liftingNumbersIn`, `weightNumberSaid`; notes plates, savedAmount, servings,
  removeWhich, moveWhere, exportDays, coachClear, bubbleCorner, programWhich. Choices beyond the spec: log_saved takes
  the unit from their words when the model leaves it out; lifting talk ("two twenty five") is read with voiceSet.ts's
  parser on each run of number words (up to 1100; "four oh five" isn't read); lb- ids are dropped on every edit_routine
  option but program and routine- ids on program; the two corner words must be next to each other; "2 more servings"
  is never a total, "1/2" is read.
- **A, `assistantActions.ts` (+ `coach.ts` `restoreCoachHistory`, `reminders(.web).ts` `notificationsAllowed`, which
  reads the permission and never asks):** copyOneMeal (a no-from_day copy looks back 14 days and never asks "copy
  to"), logByMass, editServingsAction with heldServings, removeItemAction (asks first) and moveItemAction, the export
  branch of openScreen (no handOff: the reply is said before the screen opens, and the Android share sheet then only
  pauses hands-free, which resumes when the person comes back), testNotification, setBubbleCorner, clearCoachAction.
  Choices: read-backs say "calories" and "grams"; a weight logs exact grams (the servings figure, to 2 decimals, is only
  for the 0.05–20 check and the labels); the servings edit reads logSaved's labels back ("0.83 × Oats", "Chili (0.83
  servings)") and rewrites them; move_item keeps the confidence; the remove question names the day; two lines were
  reworded for the echo check.
- **G, `gymActions.ts` (+ `db.ts` getCardioEntry/restoreCardioEntry, `leanBulk.ts` returning the new ids,
  `log-exercise.tsx`, `lean-bulk.tsx`):** CardioPanel registers its handle on focus and drops it on blur (name and day
  read live); log_cardio, log_set and repeat_set with no name go to the open machine on the screen's day (never a
  future one); deleteCardioAction asks first and its Undo puts the same row back; plates uses workout.ts's
  `platesPerSide` and `BAR` (a total the plates can't make: the closest below; "15 kilos is less than the bar, which is
  20 kilos."; "20 kilos is the bar on its own."); addProgramAction's Undo deletes exactly the routines it added, while
  each is unchanged. The spec's 100 kg example was wrong: it is a 25 and a 15 on each side.
- **S, `assistant.ts` + screens:** CONTEXT gains the open cardio machine and the 15 lean bulk programs with lb- ids
  (about 590 characters a turn; PLANNER_SYSTEM 25,130 → 25,620 characters); report `?range=`, nutrients `?group=` and
  export `?kind=&days=` apply on every arrival and are cleared with the screen's own `navigation.setParams`; the coach
  chat reloads on the data version (not while a typed question is on its way); the bubble re-reads its corner when the
  sheet closes (no saved corner = bottom right).

**Review** (one fresh reviewer over the whole diff, 12 findings, no break of the safety rules). Fixed by the session,
each with a check:
1. Servings on a "2 × Oats" entry (logRecent, the menu card and panel) counted as 1 serving, so 3 servings logged 6.
   heldServings now reads the title's count and the edit rewrites it ("3 × Oats"; at 1 the count goes) and says the
   bare name. Found after the review, the same way: logSaved's own labels (a recipe's "(1.5 servings)", the items'
   "2 × ") counted as 1 once their recipe or saved meal was deleted, renamed or edited; they now give the count too.
2. copy_meals whose target_id normalisePlan dropped (a saved- or recent- id, an unlisted meal- id) but whose from_day
   stayed copied that whole day. Now it asks "Which logged meal should I copy?", unless a title is left to copy by.
3. delete_set always lost the clock, so "the 7 am session" never reached the executor. A time that parses is kept (it
   only selects; strength sets never read it), and ACTION_DOCS names the field. The gym check now goes through
   normalisePlan.
4. A meal word as copy_meals' name ("copy yesterday's breakfast") was looked up as a title. It is the slot now (a
   listed entry keeps a slot said as where it goes).
5. Plates: the unit is the one in their words, for the total and the bar alike (none: their own unit; never the
   model's). Kilos and pounds both said: `platesUnit` asks for one unit instead of guessing which goes with which.
6. "Delete that" right after "Cleared the coach chat" undid the clear. `Cleared` joins the delete chip words in
   voiceMode.ts, so it goes to the planner; "undo" still brings the chat back.
7. An export range nobody said ("export my food diary", the model sends 14) spoke the range note and forced 30. With
   no range words at all, the screen keeps its own range and nothing is said.
8. A bare "history" counted as the coach chat ("delete my weight history"). A chat, coach, conversation or messages
   word is needed.

Left as follow-ups: remove_item doesn't use a slot word as where to look (it asks first and names the meal);
away from a machine's screen with no session that day the old "You can remove a session on its screen." is said;
"add a lean bulk program" with no name takes the model's pick (it runs at once; Undo works); "this month", "this week"
and "a year and a half" count as 30, 7 and 365 days. Older than this batch: `weekPlanFill.ts` fillEmptyDays doesn't
check the abort signal after its loop; a logged chip's Undo (`deleteMeal`) doesn't check that the meal is unchanged;
delete_set by name doesn't use log_cardio's aliases ("rower").

Checks after the fixes: see STATUS.md "Current build". Phone-only, not verified: the Android share sheet after a voice
export and hands-free resuming after it, the test notification, the cardio handle on a real Log sets screen, and how
the new lines sound.
