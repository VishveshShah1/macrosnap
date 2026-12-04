# Talk to MacroSnap: voice batch 2 (2026-12-01)

The rest of the coverage list in `review-2026-11-27.md`: everything still open after batch 1 that is safe to do by voice.
Built in three waves (each type-checked, unit-tested and voice-checked before the next), plus one wave left out on
purpose. The design was checked with the advisor before any code; its corrections are folded in below.

## What you can now say

| Ask | Action | Asks first? | Undo |
|---|---|---|---|
| "Tick off eggs and milk", "untick the bread", "tick everything" | `edit_shopping` tick/untick | no | puts each tick back, only while unchanged |
| "Take milk off the list", "clear the ticked ones" | `edit_shopping` remove / clear_ticked | yes | the same rows back, same ids |
| "Add everything I planned this week" | `edit_shopping` from_plan (planner.tsx's own range: today + 6) | no | deletes exactly the lines it added |
| "What's on my shopping list?", "What's planned for dinner tomorrow?" | answered from CONTEXT | n/a | n/a |
| "Take the pasta off Thursday" | `plan_meal` option remove | yes | the same plan row back, same id |
| "Only remind me to weigh in on weekdays" | `set_reminder` + `days` | no | the reminder as it was |
| "Turn off the fast-finished alert", "turn on the GLP-1 dose alert" | `set_reminder` (the two alerts, on/off only) | no | the switch as it was |
| "Delete the creatine reminder" | `set_reminder` option delete (custom reminders only) | yes | back at the same place in the list |
| "2.5 mg in my left thigh" | `log_glp1_dose` option = site (only a site they named: part and side) | no | as before |
| "The nausea is gone" | `log_side_effect` option none | no | the severity it had |
| "My glass is 500 ml" | `set_glass_size` (100 ml to 1 L) | no | the old size |
| "Make a routine called arms with curls and pushdowns on Monday and Thursday" | `edit_routine` create | no | deletes it while unchanged |
| "Add face pulls to my pull day", "take pushdowns out of arms" | `edit_routine` add_exercise / remove_exercise | no | the routine as it was, while unchanged |
| "Put legs on Friday", "take legs off Friday", "move legs to Monday and Thursday" | `edit_routine` add_days / remove_days / set_days | no | same |
| "Give me a four-day split" | `edit_routine` split (Routines' "Use this split"; adds, never removes) | no | deletes the routines it made, while unchanged |
| "Delete my arms routine" | `edit_routine` delete | yes | the same row back, same id |
| "Add an exercise called hack squat machine for legs" | `create_exercise` (equipment and kind from their words) | no | removes it only while no set uses it |
| "Make a tracker for grip strength in kilos" | `create_tracker` | no | removes it only while it has no readings |
| "Auto-log my protein shake every morning" | `set_autolog` (on asks first; off runs at once) | yes (on) | the rules exactly as they were |
| "Log my creatine every day", "stop logging it daily" | `edit_supplement` daily_on / daily_off | no | the switch as it was |
| "Add a supplement: vitamin D3, 1000 IU" | `edit_supplement` add | yes | deletes it while unchanged |
| "Delete my creatine" | `edit_supplement` delete | yes | the same row back, same id |
| "Plan my meals for the rest of the week" / "for next week" | `plan_week` (lib/weekPlanFill.ts, shared with the planner screen) | no | deletes what it planned, unless one was logged since |
| "Plan me a 45 minute leg workout" | `plan_workout` (read back, starts on a yes) | yes | start_workout's Undo |
| "What should I have for dinner?" | `suggest_meal` (the best idea on a food card) | yes (the card) | as a food card |
| Yesterday's meals, goal-weight progress, what's in a routine, fasting streak, the next set on Log sets | answered from CONTEXT | n/a | n/a |
| Past tracker readings ("my blood pressure last week"), badges | `ask_coach` (coach.ts gets 30 days of the built-in number trackers and the badges earned) | n/a | n/a |

## Rules kept (and how)

- **The contract stays the boundary.** 10 new action types (48 to 58; the advisor's limit), everything else folded into options
  on existing types. One new wire field, `days` (weekday words exactly as said), kept by normalisePlan only on the actions that
  read it (`set_reminder`, `edit_routine`, `set_autolog`) and only when a weekday word was said this turn (`dayWordSaid`);
  `parseWeekdays` returns null for anything else in it, so a misheard word asks instead of saving the wrong days.
- **Asking first by option.** `isCardAction(action)` replaces the type-only check in normalisePlan and voiceMode:
  `CARD_OPTIONS` lists plan_meal remove, edit_shopping remove/clear_ticked, set_reminder delete, edit_routine delete and
  edit_supplement add/delete; set_autolog asks first unless `on` is off; plan_workout and suggest_meal are card types.
  Still one per turn, last.
- **Numbers only as said.** glass size (a number said, ml/l/fl oz/oz), split days a week (2 to 7, said), supplement amounts
  (every number in the text said this turn), the minutes of a planned workout (said, or "an hour"; else the screen's 45).
  The GLP-1 site counts only when its body part and side were both said (`siteSaid`); "none" for a side effect only with their
  own word for it (`goneSaid`).
- **Undo never destroys what was there.** Custom exercise: an existing name is said back with no chip, and the Undo refuses
  once any set uses it (`deleteCustomExercise` deletes sets). Custom tracker: the Undo refuses once it has a reading
  (`deleteCustomTracker` deletes readings). Routines and the split: every Undo compares the routine with what it wrote.
  Deletes keep a row snapshot and put it back with its id (`restorePlanRow`, `restoreShoppingRows`, `restoreRoutineRow`,
  `restoreSupplementRow`, all `INSERT … SELECT … WHERE NOT EXISTS`, checked in `sql.check.mjs`).
- **Supplements are converted in code.** `parseSupplementText` (assistantActions.ts) reads "vitamin D 1000 IU, zinc 15 mg"
  into app amounts with the screen's `toAppAmount` (1000 IU of vitamin D = 25 µg), reads an amount alone as the serving,
  and sends vitamin A and folate to the Supplements screen (their conversion depends on the form). It asks before saving,
  because a saved supplement can be logged every day.
- **Echo safety.** Every new fixed sentence and question passes `hasLocalIntentPhrase` (checked); names the person typed go
  through `speakableName`. Two phrases were changed for it: "add it" (a yes phrase) and "delete that" (an undo phrase).
- **Teen safety and targets.** The weight goal reaches the planner as weights and dates only (`buildGoalPlan`'s calorie fields
  are dropped). Targets, goals, keys, the AI model, GLP-1 settings, backup/restore, reset and onboarding stay hand-only.
- **AI inside actions.** `plan_week` 45 s, `plan_workout` and `suggest_meal` 35 s (`AI_ACTION_TIMEOUT_MS` in voiceMode.ts;
  others keep 20 s). The turn's signal reaches `planWeek`, `planWorkout` and `suggestMeals` (new optional parameter), nothing is
  written after an abort, and a failure is spoken through `spokenError` (key, quota, time limit). Only real options reach a
  plan or a card (saved meals, recipes, the menu library; real exercise ids); the coach's free-text ideas and reasons are never
  read out.
- **Screens share the code.** The meal plan's "Plan empty days" now calls `fillEmptyDays` (lib/weekPlanFill.ts), so the screen
  and voice plan the same way.

## Batch 2b (the same day, at the user's request: "build the rest")

The four items first left out, each on a narrow path so the safety rules still hold:
- **The usual fast** (`set_fast_protocol`, option = a FAST_PROTOCOLS id the person named; `protocolSaid`). The teen limit
  is enforced inside the setter: `setUsualFastProtocol(id, age)` in fasting.ts refuses anything over 16 h for anyone
  under 18 or with no age set, and voice code calls only that. `setDefaultProtocol` stays on the safety test's banned
  list (the screen's chips still use it, with their warning). For a 17-year-old, "make 18:6 my usual" gets the screen's
  own teen words and nothing changes.
- **The full vitamin and mineral panel** (`set_nutrient_panel`, on/off): the store's `setHardcoreMode` through the
  controller's bridge (`ActionEnv.setHardcoreMode`), so Today re-renders at once. `setHardcore` stays banned. It only
  shows or hides the panel on Today.
- **Health Connect "Sync now"** (`health_sync`): Android only, and only once it is connected in Settings; it calls the
  card's own `sync(30)` and never `connect()` (which asks for permissions). No Undo (imports follow the card's rules);
  its summary is said only when no word in it could answer a question. 45 s limit.
- **"Rest's over. Time for your next set."** (voiceMode.ts `REST_OVER_LINE`): said when a rest runs out while the sheet
  or the hands-free bar shows, between turns. Never for a rest stopped early or replaced by the next set's rest, never
  with the sheet closed, never over a reply that is playing, the person mid-sentence, a typed message or a screen mic. A
  listen that was running is cancelled first and starts again after it (`batch2-rest.test.js`, both fakes).

61 action types now. Checks added: unit `batch2.test.js` 171 (incl. the setter refusing 18:6 at 17, 20:4 with no age and
unknown ids), smoke 863, `batch2-rest` 11 per fake.

## Left out, and why

- (Done in batch 2b, above: the usual fast, the panel switch, Health Connect sync and the spoken rest-over line.)
- **Voice replies on/off by voice.** By design (coverage-24's refuter): hands-free keeps replies on, and "quiet" closes the
  sheet.
- **Never by voice (unchanged):** calorie and macro targets, goals, API keys and the AI model, GLP-1 settings, backup,
  restore and erase, onboarding.

## Size

`PLANNER_SYSTEM` 17,140 to 22,276 characters (about +1,300 tokens); the schema 3,104 to 3,401. CONTEXT grows with the
person's data (the plan for 7 days, the shopping list up to 40 lines, yesterday's meals, each routine's exercises).

## Review (one fresh reviewer, 2026-12-01)

An independent reviewer read the whole diff against the rules above and confirmed 9 bugs with probe scripts; all are
fixed, each with a check:
1. **Undoing a custom exercise could orphan cardio sessions** (and routine slots): its Undo checked sets only. Now
   `exerciseInUse` (sets + cardio sessions + routines) blocks it (`batch2-gym`, `sql.check.mjs`).
2. **The GLP-1 read-back said "right"** (a yes word) for a right-side site. Only the body part is spoken now ("in your
   thigh"); the chip keeps "Thigh, right" (`actions.smoke`, every right-side site).
3. **"Monday-Friday" was saved as Monday and Friday** (the dash was dropped). A dash between two day words is a range
   (`batch2.test.js`).
4. **The supplement question rounded amounts** ("2.4 mcg" asked as "2 micrograms"). Amounts are said with up to 2
   decimals and thousands commas, and "1 milligram" is singular.
5. **The injection site counted any "left" or "right"** ("thigh right now", "two doses left in the pen"). The side must
   sit next to the part now ("left thigh", "right side of my belly", "belly, right side").
6. **A custom exercise's equipment and kind came from the whole utterance** ("…and start a 90 seconds rest" made it a
   timed hold). Only the clause that names it counts (`clauseNaming`).
7. **Common supplement phrasings were refused**: "1,000 IU", "creatine, 5 grams", "EPA and DHA 1000 mg", and B2/B3/B5
   (which matched "Vitamin A"). Thousands commas stay one number, "and" splits only between two amounts, a name alone
   joins its amount, and "vitamin <letter>" is decided by the letter (B7/biotin is untracked; B9 goes to the screen).
8. **Taking a planned meal off could ask "Pasta on Friday or Pasta on Friday?"** The choices name the meal slot, and the
   same meal twice in one slot is one entry.
9. **A symptom that isn't a GLP-1 side effect got the "GLP-1 mode off" message** with the mode on. It has its own
   sentence now.

Also fixed from its "risky" list: `dayWordSaid` counts whole day names only ("I sat down", "sun cream" no longer
count); each supplement amount must be said with its unit ("15 mg" can't come back as "15 g",
`supplementAmountsSaid`); a week plan stopped part-way takes back what it wrote; the coach's step and sleep summaries
count each day once; the goal's "at this pace" date comes from the measured pace (the goal plan's own date uses its
capped pace). Left as is: from_plan's Undo, like add_shopping's, deletes the lines it added without a check.

## Screens and the controller (the advisor's final pass)

- **Screens that refresh after a voice change.** Batch 2 writes to screens batch 1 never touched, and no check runs a
  screen under the sheet, so each one was read for `useDataVersion()`. Routines, the Targets glass chips and the Gym
  exercise picker read nothing, and the shopping tab only listed the version (the React Compiler drops a dependency
  nothing reads). All four read it now. Today's glass size, the Gym tab, the Saved panel's auto-log icon, Supplements,
  Reminders, Trackers, GLP-1, the session and the meal plan already did. The routine builder is a form and is left
  alone, so a voice edit never wipes what is being typed: saving it wins, and the voice Undo then says it changed.
- **"Remove that" after a removal.** The controller sends "delete/remove that" to the planner when the newest change is
  itself a delete, recognised by chip titles starting "Deleted" or "Discarded". Batch 2's shopping and meal-plan chips
  say "Removed …", so the check now includes "Removed" (one word in voiceMode.ts). Without it, "remove that" right after
  taking milk off the list would have put the milk back (`batch2-controller.test.js` fails on the old line).
- **One ask-first action through the real controller.** `batch2-controller.test.js` drives edit_routine delete through
  the real voiceMode and gymActions: the question, a heard yes, the delete, a spoken undo (the same routine back).
- `lib/weekPlanFill.ts` is in the safety test's scanned files, and CONTEXT maps routine exercises from the list already
  read instead of reading every exercise once per routine.

## Checks (wave by wave)

- `npx tsc --noEmit` clean after each wave.
- Unit: new `e2e/unit/batch2.test.js` (139: weekdays, sites, "gone", isCardAction, every new normalisePlan rule, echo safety
  of every note); `assistantPlan.test.js` +12 context checks (324); the rest unchanged and passing.
- Executors: `e2e/voicecheck/actions.smoke.js` +180 (802: shopping, plan removal, glass, reminders and alerts, GLP-1 site,
  side effects, trackers, auto-log, supplements, week plan, meal ideas); new `e2e/review/batch2-gym.test.js` (62 on the web
  and the Android fakes: routines, the split, custom exercises, the workout plan); `sql.check.mjs` +11 (the new restores).
- After the review fixes: unit 156 (`batch2.test.js`), smoke 839, `batch2-gym` 67 on each fake, SQL 109.
- The full voice gate (`node e2e/voicechecks.js`): 173/173 after wave 1, 175/175 after wave 3; the final count is in
  STATUS.md.
- Browser suites: all 11 pass on the wave 3 build. `e2e/gym.js` first failed its calendar step: on the 1st of a month
  its workouts (1 to 4 days ago) sat in the previous month while the calendar opened on this one. The test now moves
  them into one month near a month's start and steps back a month; the app was fine.
