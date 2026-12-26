# MacroSnap — working notes

Photo calorie tracker. Personal sideload to a Pixel 9 over USB. Not a Play Store app.

## Expo has changed

Read the exact versioned docs at <https://docs.expo.dev/versions/v57.0.0/> before writing any code.
Several APIs moved recently and training priors are stale:

- `expo-image-manipulator` — `manipulateAsync()` is **deprecated**. Use the context API:
  `ImageManipulator.manipulate(uri)` → `.resize({width})` → `await ctx.renderAsync()` →
  `await img.saveAsync({format, base64: true})`.
- `expo-camera` — `CameraView` + `useCameraPermissions`, not the old `Camera` component.
- `expo-file-system` — the `File`/`Directory` API replaced the old function-based one. Only native
  code uses it (machine photos, backups); image data otherwise flows through `expo-image-manipulator`.

## Stack (pinned)

Expo SDK 57 · React Native 0.86.2 · React 19.2.3 · TypeScript 6.0 · expo-router (typed routes) ·
expo-sqlite · expo-secure-store · react-native-svg.

Source lives under `src/`, with `@/` aliased to `src/`.

## Vision API conventions

**`@anthropic-ai/sdk` cannot be used in this project.** Its credential chain and file store import
`node:fs`, and it ships no react-native entry point, so Metro fails with `UnableToResolveError` and
the app renders a blank screen with *no* JavaScript error. `src/lib/claude.ts` calls
`POST /v1/messages` with plain `fetch` instead. Do not "restore the SDK".

- Two providers sit behind `analysePhoto()` in `src/lib/vision.ts`: Anthropic and Google Gemini.
  Both share the prompt and schema in `src/lib/visionPrompt.ts` so their output is interchangeable.
- Model ids carry **no date suffix**: `claude-sonnet-5`, `claude-opus-5`, `claude-haiku-4-5`.
- Structured output comes from **forced strict tool use** — `strict: true`,
  `additionalProperties: false`, plus `tool_choice: {type: 'tool', name: 'log_meal'}`. Gemini uses
  the equivalent `response_format` schema. Do not hand-roll JSON parsing or add a regex fallback.
- `budget_tokens` is removed on current models. Use `output_config: {effort}` to trade latency
  against depth. Scans run at `medium`.
- Errors carry an HTTP status on `VisionApiError` and are mapped in `describeApiError()`, never by
  string-matching messages.
- **The model never estimates vitamins or minerals.** It returns `usda_query` per item (the food in
  USDA SR Legacy naming), and the app looks it up in the bundled database. Do not add micronutrient
  fields back to the schema.

## Invariants worth preserving

- **Every AI estimate passes through `guardAnalysis()` before the user sees it.** The guard is the
  difference between a usable tracker and one that silently logs a 60 kcal bunch of grapes.
- **Nothing is logged without review.** The review card is the only path into the database for scans.
- **Editing grams rescales macros proportionally** from the original estimate — portion is where the
  model is weakest and the ratios are usually sound.
- API keys live in `expo-secure-store`, never in `app.json`, `.env`, or git. The web build is the one
  exception (`kv.web.ts`, localStorage), which is why its CSP allows no third-party script.
- **Weights are stored in kilograms**, always. `src/lib/units.ts` converts at the display edge only.
- **List rows that contain a text input must not key on the text being edited.** Doing so remounts
  the input on every keystroke and steals focus — see the `Row` type in `review.tsx`.
- Sugar and sodium are shown **without** daily targets on purpose; a daily allowance for either
  reads as permission to consume it. Potassium gets a target because most people fall short.
- **Lean bulk has no fixed calorie delta.** Its surplus is derived from the user's chosen rate
  (`profile.leanRateKgPerWeek`, stored in kg/week) — always go through `dailyDeltaFor()`, never
  read `GOAL_DELTAS.lean_bulk` directly. The rate is capped at 0.5 kg/week because faster than
  that is mostly fat, which defeats the goal.

## Micronutrients

Every vitamin/mineral figure comes from a database: USDA FoodData Central (Foundation + SR Legacy,
bundled as `src/data/usda-foods.json`, lazily imported) or the product label (barcodes, branded USDA
results). Rebuild instructions: `scripts/usda/README.md`.

- **A missing key in `item.micros` means "not measured", never 0.** The report's data-quality score
  (calorie-weighted coverage) depends on that distinction.
- `microMatch.ensureMicros()` runs inside every save in `db.ts` (meals, saved meals, recipes), so no
  logging path can skip it. Hints it resolves: `usda_parts` (curated, from `src/data/libraryUsda.ts`
  for the menu library, or USDA search ids) and `usda_query` (scans; auto-attached only at score
  >= `AUTO_MATCH_SCORE`, otherwise the user picks on the review card).
- Anything that copies or rebuilds a `FoodItem` must carry `micros`, `microSource`, `usda_query` and
  `usda_parts` (`guardItem` once silently dropped them). Scale portions with `scaleItem()` only.
- Targets are life-stage DRIs (`dri.ts`): teens 14-18 differ from adults. ULs are applied only where
  they cover food (not magnesium, niacin, folate, vitamin E, or vitamin A as RAE).

## Indian dishes (2026-12)

`src/data/indianDishes.ts` is **generated** (1374 entries) by `scripts/build-indian-dishes.mjs` from the specs in
`scripts/indian-food/`; never hand-edit it. Method, list and spec guide: `docs/indian-food/`. After a change run the build, then
`node scripts/indian-food/doc-tables.mjs`, then `node e2e/unit.js` (it catches a name on two dishes).

- `indianFood.ts` matches names and works out portions at an oil level. **Plates** (`plate` on a dish: pav bhaji, dal
  bhaat, thalis) are logged as their parts through `plateItems()`; anything new that puts a library food on a card must use
  `libraryItemToFoods()` (plural). Meals go through `openPlates()`, so a part named or seen beside its plate isn't counted twice.
- A meal with one unknown food goes whole to the AI estimator; never drop the unknown part.
- The build writes the list in parts of 250: `tsc` fails on one array literal of more than about a thousand dishes (TS2590).

## MyNetDiary-parity features (2026-10)

Gap list and status: `docs/mynetdiary-gap.md`. Where things live:

- AI beyond the photo scan: `ai.ts` (provider-agnostic `structured()` / `chat()` over
  `claudeStructured`/`geminiStructured`), prompts and schemas in `aiFeatures.ts` (describe a meal,
  label, recipe import, menu scan, suggestions) and `coach.ts`. Described foods and recipes take
  **macros from USDA too** (`withDatabaseMacros`, flagged `macrosFromUsda`); photo scans keep the
  model's macros. Suggestions may only reference real option ids (saved meals, recipes, library)
  so what gets logged has real numbers.
- Targets: `targets.ts` (4 energy methods incl. IOM teen EER, diet presets, custom macros,
  cycling, cardio add-back, water) → `useDayTargets()` is what Today shows. `adaptive.ts` is the
  weekly maintenance check-in (min 10 logged days + 3 weigh-ins over 10 days, ±250 kcal/week cap,
  never below `safeFloor`, nothing changes without Apply).
- `fasting.ts`, `trackers.ts`, `progressPhotos.ts` (+ `photoStore(.web).ts`), `planner.ts`
  (plan + shopping), `logging.ts` (recent, copy day, `timestampForDay`, autolog), `foodScore.ts`
  (Nutri-Score 2023 general foods only — drinks, fats/oils/nuts deliberately unscored).
- Tables `fasts`, `tracker_entries`, `custom_trackers`, `progress_photos`, `plan_entries`,
  `shopping_items` are backed up generically via `EXTRA_TABLES`; prefs via the allow-list in
  `settings.ts` (`BACKED_UP_PREFS`) — **never add an API key to that list**.
- Logging day: the Add screen sets `setLogDay()`; the Scan tab resets it to today. Anything new
  that logs food must pass `timestamp: timestampForDay(day)`.
- Native stills (labels, menus, progress photos) use `/capture` via `pickPhotoUri()`; web uses
  the system camera. In tap handlers, call `pickPhotoUri` before any other `await` (web gesture rule).

## Round 2 (2026-10-24): exports, GLP-1, blood sugar, reminders, Health Connect

- `exports.ts` builds CSVs (RFC 4180 + BOM) and PDFs with `pdf.ts` (Helvetica/WinAnsi only: non-Latin-1
  text prints as "?"). `shareFile(.web).ts` is the same two-step prepare → share as backups (Safari
  only opens a share sheet from a tap).
- `glp1.ts` (tables `med_doses`, `side_effects`) and `glucose.ts` (readings are the `glucose` tracker in
  mmol/L, context tag in `text`). **Neither ever computes or suggests a dose.** Keep it that way.
- `reminders.ts` rebuilds every notification from settings (`remindersCore.ts`) on each change and
  on launch; `reminders.web.ts` is a no-op stub. Expo weekdays are 1 = Sunday, the app's are 1 = Monday.
- `healthConnect.ts` (Android) / `.web.ts` stub. Imported rows are marked `source = 'hc'`
  (`tracker_entries`, `weights`) and replaced each sync; your own rows are never overwritten. Writes
  delete this app's own records for the period first, then re-insert, so edits and deletes propagate.
- Native modules mean `npx expo prebuild --platform android` before Gradle. It regenerates `android/`
  (with `CI=1` it clears it), which is fine: nothing in `android/` is hand-edited. If clearing fails
  with EBUSY (a shell or editor sitting in `android/`), add `--no-clean` to apply plugins in place.

## Design: Liftoff style (2026-11-12; was Liquid Glass)

Now flat Liftoff-style: pure black `bg`, solid dark `card`/`cardAlt`, no shadows; the Backdrop glows are
"off" (glow colours = bg). The glass plumbing below still exists. Originally chosen from four mockups (`docs/ui-mockups/`). Tokens in `theme.ts`; the look comes from `kit.tsx`:
`Screen` paints `Backdrop` (three SVG radial glows over near-black), `Card` is translucent glass with
a lighter top edge (`highlight`). Rules:

- `card`/`cardAlt` are **translucent**: only over the backdrop. Anything floating over other content
  (sheets, menus, bars) uses `surface` (opaque).
- No Android `elevation` on glass (it shows through translucent fills); use `glassShadow`. Real blur
  only on web (`webBlur()`), native relies on the smooth backdrop.
- The tab bar floats (absolute pill). Tab screens get bottom room from `TAB_BAR_CLEARANCE` in `Screen`;
  custom full-screen layouts (scan controls) must clear it themselves.
- Calorie ring uses `GRADIENT`; macro colours unchanged in meaning (protein red, carbs blue, fat yellow).

## Round 3 (2026-11-10): lifting + nutrition extras

- Sets carry `set_type` (normal/warmup/drop/failure), `rpe`, `superset`. **Warm-ups never count**
  toward volume, PRs, ranks or XP — every new query on `workout_sets` must filter `set_type != 'warmup'`.
- `workout.ts`: live sessions (`workout_sessions`), double-progression suggestion (8-12 reps, +1 step at
  12), plate maths, 72 h muscle recovery, ranks (e1RM ÷ bodyweight vs rough standards; a game, says so),
  XP/levels/badges, and `planWorkout()` (AI may only use real exercise ids). Screens: `session.tsx`,
  `ranks.tsx`; `components/muscle-map.tsx`, `ruler-picker.tsx`, `workout-calendar.tsx`.
- `trendWeight.ts` (10%/day EWMA), `foodSuggestions.ts` (common foods only, density × √amount),
  `planWeek()` in aiFeatures (real option ids only, fills empty days).
- Manual appearance: `setAppearance()` in theme.ts, saved as `macrosnap.appearance`.
- Android widget: `react-native-android-widget`; entry is `index.js` (registers the headless handler,
  then `expo-router/entry`). `src/widget/`; the store calls `updateWidget()` after every refresh.
  Widget component files start with `'use no memo';`: the library calls components as plain functions, outside
  React, so a React Compiler memo hook throws there (`useMemoCache` of null) and the widget never redraws
  (`e2e/unit/widgetCompiler.test.js` compiles them with Expo's compiler options). Never use a `<>…</>` fragment in a
  widget: buildWidgetTree calls each element's type as a function, so a fragment throws and the handler draws the
  "set up" fallback (`e2e/unit/widgetTree.test.js` builds both widgets with the library's own tree builder).

## Personalised onboarding + body map (2026-11-12)

- `onboarding.tsx` is a one-question-per-screen wizard (`STEPS`), ending in the plan screen
  (targets + `PlanExtras`: split + meal ideas). Answers live in `personal.ts` (`macrosnap.personal`,
  backed up): physique, focus muscles, days, experience, location, restrictions, kitchen, pantry.
- `personal.ts`: `suggestSplit()` (standard templates by days × physique), `exercisesFor()` (seeded
  exercise names only), `mealIdeas()` — templates whose macros come from **USDA per ingredient**
  (every query verified to an exact USDA match; restrictions → tag bans), `personalContext()` is
  appended to the AI planners' prompts.
- `components/body-map.tsx` renders the Liftoff-style anatomy chart: a light body, white seams
  between muscles, white fibre lines over them, coloured muscles with a radial shade, unranked ones
  light grey. The artwork (paths) lives in `components/body-art.ts`, in a 200 × 440 box, drawn for
  the viewer's left half and mirrored; neighbouring muscles share edges so only a thin seam shows.
  Sub-muscles share a group id (three quad heads + sartorius are `quads`, serratus is `obliques`).
- `muscle-map.tsx` → `BodyPanel` (Rank / Recovery / Volume) on the Gym tab: figures sized to the card
  (`onLayout`), in Rank mode the emblem sits between the heads and `LevelRing` (level + ring to the
  next level, from the `xp` prop) sits between the figures. `components/rank-emblem.tsx` is the rank
  badge: a faceted gem in a metal hexagon, bat-style wings growing with the tier (`level` 0 Bronze …
  5 Champion: none → full wings + horns + spike), grey and wingless when `muted` (unranked).
- To iterate on those SVGs without a web build: `node e2e/svg-preview.js [light] [one] [idle]
  [--ref a.png,b.png --ref-h 464]` renders the real components to `e2e/out/svg-preview.png`
  (TypeScript transpile + react-dom/server, react-native-svg shimmed to DOM SVG); `--ref` puts
  reference images beside the figures for side-by-side comparison.

## Round 4 (2026-11-13): holds, bodyweight sets, voice, supplements, shortcuts

- **Exercise kinds** (`exercises.kind`, `ExerciseKind` in exercises.ts): `weight` (default), `bodyweight`
  (body weight + added), `assisted` (body weight − machine assist), `timed` (seconds held, optional added
  weight). `workout_sets.weight_kg` is ALWAYS the load that counts (volume, PRs, e1RM, ranks); bodyweight
  kinds store it as body weight × `bodyweightShare()` (push-up 0.64, others 1) ± what was entered, plus
  `added_kg` (as entered) and `bodyweight_kg` (snapshot). Timed sets store `duration_s`, reps 0.
  `backfillBodyweightSets()` rewrites old rows once (bodyweight_kg IS NULL) on every open and after a restore.
  Display and "which set wins" live in `setFormat.ts` (`setLabel`, `beats`, `bestOf`); use them, don't
  hand-format "kg × reps". Suggestions are kind-aware (`suggestNext(sets, unit, kind)`).
- **How-to guides**: `src/data/exerciseGuides.ts` has steps, key cue and primary/secondary muscles for every
  built-in strength exercise (95; checked: none missing). New seed exercises need a
  guide. Rendered by `components/exercise-guide.tsx` with a mini BodyMap.
- **Local native module** `modules/macrosnap-native` (Kotlin, autolinked from `./modules`, no npm package):
  SpeechRecognizer voice typing with partial results, and the rest-timer countdown notification (Android draws
  the chronometer). JS: `lib/macrosnapNative.ts` (null on builds without it), `lib/voice.ts` / `voice.web.ts`
  (Web Speech API), `components/mic-button.tsx` (`useVoiceInput`, `MicButton`, `VoiceStatus`). The web CSP
  header allows `microphone=(self)`.
- **Rest alert** (`lib/restAlert.ts`): logging a set schedules a "Rest's up" notification (identifier
  `macrosnap-rest`, channel `rest-timer`, exact alarms via USE_EXACT_ALARM) and the lock-screen countdown.
  `reminders.ts`'s handler silences it while the Log sets screen is focused; `rescheduleAll()` must never
  cancel it.
- **Health Connect** also writes workouts (`ExerciseSession`): live sessions, loose sets grouped by >90 min
  gaps, cardio by minutes (`workoutsForHealth()` in workout.ts). New permission WRITE_EXERCISE; the HC card
  offers "Allow new data" when a permission is missing.
- **Fix this**: `fixAnalysis()` in aiFeatures.ts re-estimates a scan from the person's correction (with the
  photo when there is one); still goes through `guardAnalysis()` and the review card.
- **Supplements** (`lib/supplements.ts`, `app/supplements.tsx`, table `supplements`, backed up): saved from a
  Supplement Facts label (AI transcribes; units converted in code: IU→µg/mg, folic acid→DFE) or typed in;
  logged as meals with category `supplements` / source `supplement`, items carry `supplement` (folic acid,
  preformed vitamin A). `supplementWarnings()` checks the supplement-only ULs (Mg 350, niacin, folic acid,
  vitamin E, retinol). `MEAL_CATEGORIES` stays food-only for pickers; Today renders `DAY_SECTIONS`.
- **App shortcuts**: `plugins/withAndroidShortcuts.js` writes static shortcuts (Scan food, Log water, Start
  workout, Ask AI) into android/ at prebuild; deep links `macrosnap://?addWater=1`, `session?start=1`,
  `coach?voice=1` are handled in index.tsx, session.tsx and coach.tsx.
- **Restaurants**: Wendy's uses the Canadian nutrition panels (order.wendys.com/ca item pages; serving grams
  approximate). Mary Brown's (July 2026), Booster Juice (Sept 2026) and Pizza Hut Canada (Nov 2026) come
  from their official PDFs (read with `pdftotext -raw`; -layout scrambles the columns). Every row must pass
  an Atwater check (4P + 4C + 9F within 15% of the listed kcal): rows that fail are official typos and are
  left out, not "fixed". Dairy Queen's site is bot-protected; Popeyes Canada didn't load.

## Round 5 (2026-11-13): voice sets, weekly review, protein spread, sets per muscle, plateaus, Gym widget

- **Voice set logging**: `lib/voiceSet.ts` `parseSpokenSet(text, {unit, kind})` turns "80 kilos for 8", "bodyweight
  for 12", "assist 30 for 10", "45 seconds", "warm up 60 for 10", "100 by 5 at RPE 8", "same again" into a set.
  It handles number words and lifting talk ("two twenty-five" = 225), "for" misheard as 4 ("80 4 8", "80 kilos 48"),
  and never guesses reps (missing pieces come back null; the screen asks). `SayYourSet` in `log-exercise.tsx` listens
  with `startVoice(cb, {single: true})` (stops after one phrase), logs immediately and offers Undo
  (`addWorkoutSet` now returns the new id). Parser cases: `e2e/unit/voiceset.test.js`.
- **Sets per muscle**: `lib/muscleVolume.ts`. Working sets count 1 for an exercise's primary muscles and ½ for
  secondary ones (`EXERCISE_GUIDES`; custom exercises are guessed from group + name). Target 10–20/week for
  `TARGET_MUSCLES`. The BodyPanel Volume mode colours each muscle by its own count and lists bars with the band.
- **Protein spread**: `lib/proteinSpread.ts` + `components/protein-spread.tsx` on Today: grams per meal against
  0.4 g/kg body weight (Schoenfeld & Aragon 2018), within 10% counts; uncategorized goes with snacks.
- **Plateau detector**: `lib/plateau.ts`, deterministic (no AI). Weight: trend moving < 0.1 kg/week toward the goal
  over 21 days (needs 4+ weigh-ins spanning 14+ days; maintain never plateaus). Lift: no new best e1RM (longest hold
  for timed) in 3+ sessions, 18+ days since the best, trained in the last 10 days. Reasons come from the logs
  (logging gaps, calories vs target, weekend split, steps drop, sleep, maintenance from energy balance, sets per
  muscle, protein g/kg, RPE, same weight, frequency). **It never suggests a calorie target**: lowering one goes
  through the weekly check-in (safe floor). Cards in `components/plateau-cards.tsx` (Today: weight, Gym: lifts);
  Hide = 14 days (`macrosnap.plateauDismissed`). The coach context gets plateaus and sets per muscle.
- **Weekly review**: `lib/weeklyReview.ts`. `reviewWeek()`: on Sunday this Mon–Sun, otherwise the last full week.
  `weekStats()` → the AI (`structured()`, only the stats text + personal context) writes headline, 2–3 wins,
  exactly 3 changes (why + how), focus; `ruleReview()` writes it without a key or when the AI fails. Under-18s are
  never told to eat less; no medication/dose talk. Saved in `macrosnap.weeklyReviews` (backed up, newest 8).
  Screen `app/week.tsx`; Today card Sun–Tue (`components/weekly-review-card.tsx`); "Week review" in the tools row;
  Sunday 6 pm reminder `weekly-review` (on by default) carries `data.url = '/week'`, and
  `lib/notificationLinks.ts` opens a tapped notification's `data.url`.
- **Gym widget**: `src/widget/GymWidget.tsx` + `gymSummary.ts` (next routine or split day, last workout, this week,
  "Rest until 5:42 PM" or Start/Resume). The handler switches on `widgetInfo.widgetName`; `updateWidget()`
  refreshes both widgets, `updateGymWidget()` runs after sets and session changes, and `restAlert.onRestChange`
  refreshes it when a rest starts, stops or runs out. Registered as `Gym` in the app.json widget plugin.

## Key setup guide (2026-11-13)

`app/keys.tsx` (route `/keys`, full-screen): one action per screen for people who have never seen an API
key. Free path (Google Gemini: AI Studio, Create API key, copy, paste) or paid (Claude: console, Billing,
API keys at platform.claude.com/settings/keys, paste), then the optional free USDA key. `lib/keyCheck.ts`
verifies before saving: free model-list calls for Gemini and Anthropic, plus a 1-token `claude-haiku-4-5`
message to catch "credit balance is too low", and a 1-result USDA search. Saving a key also points the scanner
at a provider that has one. Entry points: onboarding sends key-less users there (`aiKeyReady()` in
`lib/aiReady.ts`), a Today card while the selected provider has no key, Settings, and the scan error.
Test: `e2e/keys.js` (starts with `withKey: false`; the services are faked in the page).

## AI bubble

`components/ai-bubble.tsx`, mounted in the root layout: draggable, snaps to the nearest of four corners
(`macrosnap.aiCorner`), and a tap opens the voice assistant (below; since 2026-11-27 — it used to open `/coach`).
Hidden on coach/onboarding/capture/scan/session/review and while voice is open. The coach is still a screen
(Today's tools row, the "Ask AI" shortcut via `coach?voice=1` now opens voice, "open the coach" by voice).
`coach.ts` `extraContext()` gives the coach everything (meals, week, workouts, recovery, ranks,
trackers, glucose, GLP-1, personal answers), each section best-effort.

## Talk to MacroSnap (2026-11-27): the voice assistant

Speak (or type) and the app answers out loud and does it. Approved mockup `docs/ui-mockups/voice/voice-board.png`;
design docs, build brief, the batch 1 spec and record (`BATCH1.md`, 2026-11-28) and status in `docs/voice/`. Android
adds hands-free (a docked bar that listens again after
each reply and keeps the screen on); the web build listens per tap.

- **One AI call per utterance.** `assistant.ts` `planTurn()` builds a CONTEXT (today's numbers and meals with the foods
  and grams inside, sugar and sodium eaten with no targets, water against the water goal, the logging streak, saved
  meals, recipes, up to 15 recent foods (`recent-` ids, no supplements), supplements, trackers, routines, exercises,
  reminders, each with an id; never a tracker value, a dose or the id of a reading, dose, fast or set) and calls
  `structured()` with the
  static `PLANNER_SYSTEM` (COACH_RULES word for word + the action catalogue from `ACTION_DOCS`) and the strict
  `PLANNER_SCHEMA` → `{say, actions[]}`. Effort low, one quick attempt (no Gemini fallback chain), 12 s timeout, aborted
  on stop/close/a newer turn. Errors are spoken through `spokenError()`.
- **`assistantLogic.ts` `normalisePlan()` is the boundary between the model and the app.** Unknown types/options, ids
  not listed in that turn's CONTEXT (or with the wrong prefix), missing fields, a GLP-1 dose or insulin units not said
  with their unit in the person's own words ("2.5 mg", "10 units"; a count, a clock time or mg/dL never counts), a
  weight or blood sugar with no number said this turn, more than 5 actions or a second action that asks first (a food
  card or a delete) are dropped with a spoken note; a confirm beside fix_food, edit_card or cancel is dropped silently
  (the change runs instead). Batch 1 adds: a usual re-log (option usual, a `recent-` id) only for the food a usual word
  was said next to, or with a from_day; edit_meal grams only with a mass unit said; delete_set's number only when said
  as a set number; every cardio measure bound to what was said this turn; a medication or symptom note named only by
  the person's word from this turn; while a food card waits, save_meal loses any slot, day or name. Every
  model-to-app path must go through it. The contract (action list, wire format, screens, module interfaces) is
  `assistantTypes.ts`; its header lists the safety rules.
- **Actions run in code, never in the model.** `assistantActions.ts` (gym ones in `gymActions.ts`; the Log sets screen
  registers a handle in `voiceRegistry.ts`, and both save through `logSetFor()`). AI food goes describeMeal →
  `guardAnalysis()` → the food card in the sheet → a spoken yes or Log it → exactly review.tsx's `addMeal` call;
  "make it three eggs" re-estimates through `fixAnalysis`; Edit on full card opens `/review`. Deletes ask first (a
  local yes or Confirm): a meal, a set, a tracker reading (blood sugar and insulin too; never a Health Connect row), a
  GLP-1 dose, a finished fast, and discarding the running workout; so does a weigh-in more than 10% from the last one.
  Their Undo puts back the exact row with its id (delete_meal's too, `restoreMeal`). Changing a logged meal
  (edit_meal), keeping one as a saved meal (save_meal), re-logging a food eaten before ("my usual oats") and logging a
  cardio session (log_cardio) apply at once, read back, with Undo. Custom trackers, medication and symptom notes,
  insulin and doses never have a stored value or text read out; a note is picked by the person's own word.
  `ActionEnv.createdThisTurn` (one Set per planner turn) keeps a delete from picking a row the same plan just wrote;
  `ActionEnv.heard` (the utterance) binds a cardio session logged through log_set. Every change shows a chip with an
  exact Undo; a spoken "undo" reverses the newest thing done, in order, where putting up or fixing the waiting card or
  question counts as a thing done (`orderSeq`/`chipOrder`/`pendingOrder` in voiceMode.ts): a voice write made after
  the item is reversed first; otherwise a fixed card steps back a version, a fresh card is left unsaved and a delete
  question is asked again. The planner's `undo` never turns a card down (that is its `cancel`). An undo that finds
  things changed since resolves false and says "That changed since, so I left it." instead of "Undone". AI calls
  inside actions get the turn's `ActionEnv.signal`. Under-18s are never offered, started into or put back into (by an
  Undo) a fast over 16 hours, or one that began 16 or more hours ago. The executors' own questions are open or a choice, never yes/no, and a
  unit question asks for the number with it ("How much was that, in kilos or pounds?"), since normalisePlan drops a
  weight or blood sugar said without a number.
- **`voiceMode.ts` is the controller** (a store + the turn pipeline, no React). yes/no/undo/stop are matched in code
  (whole utterance) with no AI call. With nothing waiting, a delete/remove verb ("delete that") goes to the planner
  instead of undoing when there is nothing to reverse or the newest change is itself a delete or discard; "discard it",
  "throw it away" and "get rid of it" ask a waiting delete question again; hands-free passes a one-word answer to the
  planner only when nothing waits and the last reply asked ("?") or said "Say …" (batch 1). A yes counts only for the
  latest question, from a listening session that began
  after that question was spoken (echo safety); it never listens while speaking and starts listening 700 ms after
  speech ends. Mic ownership: a screen mic (Say your set, voice typing) preempts the assistant, and nothing is spoken
  while one listens (the reply is only shown, and its question doesn't count as heard). A newer turn, stop, close or
  backgrounding makes older async work stale (turnId) and aborts the running action; each action also gets 20 s (then
  1.5 s to stop by itself). A late outcome is never said, opened or asked (`applyStaleOutcome`): a late card is left
  unsaved, a late chip stays only in the session it was made in. Tapping the orb mid-reply counts as hearing only a
  food card that reply put up. **The gate (round 6):** every word of a reply is shown. While something waits, a reply
  that also asks or invites something else makes a plain yes or no ambiguous. That means any "?" in it (the app's
  too), or the model's words inviting an answer: `invitesAnswer` in assistantLogic.ts ("Say yes…", "Let me know if…",
  "I can add…", "Happy to…", a yes word other than a leading "Sure,"). Such a yes or no answers nothing: "That could
  answer either question." and the item's question is asked again on its own, and only the next yes or no counts.
  The planner's `confirm`/`cancel` go through the same gate (`mixedAsk`, set in finishTurn), and a card later in the
  same plan doesn't replace the held item. The app's own offers are worded as questions so the gate sees them ("Want
  a 14 hour fast instead?", "Did you mean X?"). A food card never shows an AI note that asks or explicitly asks for
  an answer (`statementsOnly` with the narrow `asksForReply`: "Let me know if it was skim."); assumption notes stay
  ("not sure of the size"), and the review screen gets the whole note. The planner prompt keeps `say` to one plain
  statement while a card waits. There is no sentence classifier: the rounds 3–5 filter that removed "yes/no
  questions" kept breaking. Out loud (`spokenReply`, strict priorities):
  1. The app's own sentences (read-backs, fixed safety copy) are said first and whole, up to 600 characters.
  2. The model's words (the planner's lead, the coach's answer: an outcome with `modelSay`) are said whole or not at
     all, for length and for echo. A coach answer gets 800 characters; while something waits, a leading "Sure," is
     dropped and a sentence an echo could answer withholds the whole part.
  3. "The rest is on screen." follows when some were withheld. The sheet then stays: hands-free keeps it open until
     after the next reply, and a screen the same reply opens goes underneath it.

  Hands-free pauses (and the bar hides) on scan, capture, onboarding, keys and review.
  `components/voice-mode.tsx` renders the sheet, the food/confirm cards and the bar ("Try saying" examples that would
  log or start something only fill the text box); it is mounted in `_layout.tsx` over the Stack.
- **Speech**: `speech(.web).ts` (Android TextToSpeech in the local Kotlin module; Web Speech synthesis; primed in the tap
  for iPhone), `keepAwake(.web).ts`, `voice(.web).ts` (recognition with owners). Spoken replies are capped at ~300
  characters; a waiting question is always said last and never cut. If the Android engine itself refuses to speak,
  the Kotlin module shuts it down (at most once every 10 s) so the next reply binds a fresh one.
- **Batch 2 (2026-12-01, `docs/voice/BATCH2.md`):** 10 more action types (58 in all): `edit_shopping`,
  `set_glass_size`, `edit_routine`, `create_exercise`, `create_tracker`, `set_autolog`, `edit_supplement`, `plan_week`,
  `plan_workout`, `suggest_meal`; plus options on old ones (plan_meal remove, set_reminder days / the two alerts /
  delete, log_glp1_dose site, log_side_effect none). One new wire field, `days` (weekday words as said, kept only on
  set_reminder, edit_routine and set_autolog and only when a weekday word was said; `parseWeekdays`, 1 = Monday …
  7 = Sunday; autolog rules store 0 = Sunday). Asking first is decided by `isCardAction(action)` (`CARD_OPTIONS` for the
  option-based ones; set_autolog asks unless `on` is off), still one per turn. Every new delete keeps a row snapshot and
  its Undo puts the same id back; a custom exercise's or tracker's Undo refuses once it has sets or readings (their
  delete functions remove those too); an existing name is said back with no chip. Supplement amounts are converted in
  code (`parseSupplementText`, the screen's `toAppAmount`; vitamin A and folate go to the screen). The AI actions get
  longer limits (`AI_ACTION_TIMEOUT_MS`: plan_week 45 s, the others 35 s), the turn's signal, and spoken errors; the
  meal plan screen and plan_week share `lib/weekPlanFill.ts`. CONTEXT adds the 7-day plan, the shopping list
  (`shop-` ids), yesterday's meals, the weight goal (weights and dates only), each routine's exercises, the fasting
  streak and the Log sets suggestion; the coach gets 30 days of the built-in number trackers and the badges.
  Batch 2b (61 types): `set_fast_protocol` (only through fasting.ts `setUsualFastProtocol`, which refuses over 16 h
  under 18 or with no age), `set_nutrient_panel` (the store's `setHardcoreMode` via `ActionEnv`), `health_sync` (once
  connected; never `connect()`), and `REST_OVER_LINE` said by the controller when a rest runs out between turns.
- **Batch 3 (2026-12-05, `docs/voice/BATCH3.md`):** 62 action types. New: `plates` (an answer only: workout.ts's
  `platesPerSide` and `BAR`; the unit is the one in their words for the total and the bar, both said = asked for one
  unit). New options: edit_meal `servings` / `remove_item` (asks first) / `move_item`, copy_meals of ONE earlier entry
  (`meal-` id or its title; a meal word as the name is the slot; a dropped id never becomes a whole-day copy),
  log_saved by weight, open_screen exports with a range (`exportHref`, `EXPORT_DAYS` 7/30/90/365; no range said = the
  screen's own) and report_30/90, nutrients_vitamins/minerals/electrolytes, set_reminder `test` (never asks for the
  permission), ask_coach `clear` (asks first; Undo while still empty), set_appearance `bubble_tl/tr/bl/br`,
  edit_routine `program` (`lb-` ids; Undo deletes exactly the routines added). On a cardio machine's Log sets screen
  (CardioPanel registers a handle on focus, `voiceRegistry.ts`), log_cardio/log_set with no name go to that machine,
  and delete_set deletes a session (asks first; a clock said picks one; exact Undo). report, nutrients and export take
  their setting from the link on every arrival and clear it with their own `navigation.setParams`; the export screen
  makes the file at once (Android then opens the share sheet, which pauses hands-free). The coach chat and the bubble
  re-read after a voice change.
- **Misheard gym commands (2026-12-26, `docs/voice/VOICE-TEST.md`):** `gymHearing.ts` `resolveExercise()` matches an
  exercise name by its words, then its sound, then what is in play (open, planned, done today, today's routine, done in the
  last 60 days: `exercisesInPlay`; the last three only with a `telling` likeness, or "sissy squat" is logged as Smith Machine
  Squat). Logging and opening use it; `delete_set` and a routine's remove_exercise match by words only. The planner
  gets the same picture in CONTEXT plus the recogniser's other guesses (`otherReadings`: same numbers, no added or lost
  yes/no/undo/delete). Numbers and answers are never worked out from a near match
  (one exception, `repCountsHeard`: "egg wraps" = 8 reps). Real mishearings go in
  `e2e/unit/gymHearing.test.js`.
- **Never by voice:** targets, goals, keys, the AI model, GLP-1 settings, backups/restore, reset, onboarding
  (`e2e/unit/assistantSafety.test.js` bans those calls statically; `setDefaultProtocol` and `setHardcore` are on its list
  too: voice reaches them only through the guarded `setUsualFastProtocol` and the store's `setHardcoreMode`). App-spoken text never contains yes/no/stop/undo
  words (`hasLocalIntentPhrase` checks in the unit suites), so an echo of the app can't answer its own question.
- **Screens refresh after a voice change** via `dataVersion.ts`: focus loaders read `useDataVersion()`. With the React
  Compiler a value only listed in a dependency array is dropped from the memo, so loaders read it
  (`if (dataVersion < 0) return;`) as well as listing it.
- Tests: `node e2e/unit.js` (assistantLogic, assistantPlan, assistantActionsText, assistantSafety), `node
  e2e/voicechecks.js` (controller harness `e2e/voicemode/`, builders' checks `e2e/voicecheck/`, review checks
  `e2e/review/`, batch 1's in `batch1-*.test.js`, batch 2's gym ones in `batch2-gym.test.js`, batch 3's in
  `batch3-gym.test.js`; batch 2's and batch 3's pure rules in `e2e/unit/batch2.test.js` and `batch3.test.js`), and the
  browser suite `node e2e/voice.js` (fake mic, speech and AI; data checked in a backup export).

## End-to-end tests

`e2e/` (own package.json; `cd e2e && npm i` once). After `npm run build:web`, from macrosnap/:
`node e2e/core.js`, `round2.js`, `round3.js`, `round4.js`, `round5.js`, `keys.js`, `gym.js`, `onboarding.js`, `assistant.js`, `voice.js`, `tour.js [light]` (screenshots to `e2e/out/`).
`node e2e/unit.js` runs the pure-logic unit tests (`e2e/unit/*.test.js`: voice parser, plateaus, protein spread, sets per muscle, rule review, the voice assistant's logic) without a build; `node e2e/voicechecks.js` runs the voice assistant's other no-browser checks.
`start({ withKey: false })` starts a suite with no AI key; `onboard({ until })` waits for a screen other than Today.
round4 fakes the browser's speech recogniser (both `SpeechRecognition` and `webkitSpeechRecognition`); voice.js uses a push-driven one (`window.__hear(text)`) plus a fake `speechSynthesis`.
AI is faked by wrapping `fetch` in the page (puppeteer request interception stalls the SQLite worker).
On the Mac, Chrome's renderer sometimes crashes right after a page load while the machine is busy: lib.js's `p.goto` reloads a crashed tab (at most twice) and lists it under PROBLEMS. Run suites one at a time (ports: onboarding.js and round4.js share 8816).
On Windows the Chrome profile went on D: because C: was nearly full and Chrome then refuses site storage (lib.js still uses D: when it exists).

## Web build (iOS home-screen app)

`npm run build:web` (expo export + `scripts/pwa-postbuild.js`), deployed as a static-assets-only
Cloudflare Worker (`wrangler.jsonc`, `npx wrangler@4.129.0 deploy`, never a dependency). Live at
`https://macrosnap.vishvesh380.workers.dev`. Platform splits live in `*.web.ts` files.

- expo-sqlite web needs COOP/COEP (`public/_headers`, `require-corp` because Safari lacks
  `credentialless`) and holds exclusive OPFS handles: one tab only. `dbOpen.web.ts` takes a Web Lock
  and auto-reloads if a reload races the old page's worker.
- Never unmount the root `<Stack>` (e.g. to show an error): expo-router then falls back to the first
  route alphabetically and rewrites the URL. Overlay instead (`DbErrorGate`).
- iOS cannot keep camera permission for home-screen apps, so the web build never opens a live camera:
  `pickPhoto.web.ts` uses the system camera via a file input, and barcodes decode from the still with
  the self-hosted ZXing wasm (`/vendor`).
- A `.web.ts` file cannot import its native sibling as `./name` (Metro resolves it to itself).
- Browser `<input>`s in flex rows need `minWidth: 0` or a fixed width.

## Toolchain on this machine (the Mac, since 2026-11-21)

Node 24 via fnm (`source ~/.zshrc` in non-interactive shells so `node`/`npx` resolve); JDK 17 at
`/opt/homebrew/opt/openjdk@17`; Android SDK at `~/Library/Android/sdk` (`ANDROID_HOME` exported in `~/.zshrc`; there is
no `android/local.properties`); adb from the SDK's platform-tools. The Gradle wrapper downloads its own Gradle.
Build the phone app with the release flow in CLAUDE.md (`./gradlew assembleRelease` + `adb install -r`), never a debug
build (`npx expo run:android --device` streams JS from Metro and breaks away from the Mac).
(Windows, until 2026-11-21: JDK 17 at `C:\Program Files\Microsoft\jdk-17.0.20.8-hotspot`, SDK at `%LOCALAPPDATA%\Android\Sdk`.)

Run `npx tsc --noEmit` before considering a change done.

## publik (2026-12-04)

MacroSnap is listed on publik (publikhq.com) as an Android phone app that people build from source. Every app there
opens with Sign in with publik; publik counts signed-in users.

- `src/publik/publik.ts` is publik's React Native module (publikhq.com/sdk/publik.rn.md), kept as one file: publik's
  scan reads it for `/api/v1/installs`, `/api/v1/telemetry`, `app_opened` and `APP_SLUG = "macrosnap"` in code.
  `USES_AI = false`: MacroSnap's AI stays on the person's own keys, and publik only signs in and counts use. The one
  MacroSnap addition is `countUseOn()` for Settings. `PublikSignIn.tsx` is publik's in-app web view, unchanged.
- `PublikGate` wraps the root `<Stack>`, `AiBubble` and `VoiceLayer` inside `DbErrorGate` in `_layout.tsx`. The
  navigator mounts once, after the gate (like a font-loading gate), and is never unmounted afterwards, so the
  never-unmount rule above still holds: `signOut()` takes effect at the next start. `useNotificationLinks` already
  waits for the navigator. On every launch the gate reads `GET /wallet` (15 s deadline); a phone that signed in
  before opens at once when publik can't be reached.
- The web build has no gate: `PublikGate.web.tsx` passes straight through and `account.web.ts` hides the Settings
  card, so the iPhone PWA and the browser suites are unchanged.
- Settings (Android): **Count app use** (`setCountUse`) and **Sign out of publik** (`signOut`, asks first).
- App token: `EXPO_PUBLIC_PUBLIK_APP_TOKEN` in the committed `.env`. It is public by design and baked into the bundle at
  build time. **Never put a private key in `.env`**: the file is committed, and every `EXPO_PUBLIC_` value is baked into
  the APK and the web bundle (`settings.ts` reads `EXPO_PUBLIC_USDA_API_KEY`, so a real USDA key there would ship).
- Proof: a release build opens on **Sign in with publik** (phones have no `PUBLIK_SELF_TEST`); in a development build,
  `console.log(await selfTest())` prints `publik self-test: ok macrosnap 1.0.0`. Never print or log a `pk_` key.

publik's standard block, for reference (MacroSnap does not call publik API):

## publik API
- Base URL: https://publikhq.com/api/v1 (OpenAI Chat Completions, Responses, Anthropic Messages)
- Models: publik-fast, publik-balanced, publik-smart or a vendor/model name from GET /models; never a bare model name
- Sign in with publik: the publik module's gate runs at start-up, before the first screen; it also sends usage telemetry. The sign-in runs inside the app (embed_url), never in a browser
- Key: per-install `pk_` from POST /installs, stored in expo-secure-store by the module
- App token: EXPO_PUBLIC_PUBLIK_APP_TOKEN in the committed .env (public by design)
- 402: show error.message; a phone app shows no plan and no price
- Show use: GET /wallet used_percent or prepaid_remaining_percent, never money
- Never print or log a key
- Docs: https://publikhq.com/llms.txt, https://publikhq.com/developers, https://publikhq.com/skills/api.md
