# Talk to MacroSnap — build brief (v2, after the design review)

Project: `/Users/shah/StartUP website/macrosnap` (Expo SDK 57, React Native 0.86, expo-router with typedRoutes, TypeScript;
`@/` = `src/`). The person approved this mockup: `docs/ui-mockups/voice/voice-board.png` (source `voice.html`, single
screens `voice-1.png` … `voice-4.png`). Build what it shows, in the app's flat Liftoff look (`src/lib/theme.ts`,
`src/components/kit.tsx`), with the deliberate changes listed under D.

## Read first
1. `src/lib/assistantTypes.ts` — THE CONTRACT (v2). Actions and their meanings (ACTION_DOCS), the strict PLANNER_SCHEMA and
   wire format, which id prefixes each action accepts, allowed options, CONTROLLER/GYM/CARD action lists, PlannedAction,
   PlanResult (with app `notes`), Pending* (askedTurn, promptSpokenAt), ActionOutcome, ActionEnv (getViewedDay getter),
   SCREENS + `screenHref()` + `APP_ROUTES` + `AppHref`, VoiceModeState, and the exact module surfaces (PlannerModule,
   ActionsModule, GymActionsModule, VoiceModuleSurface, SpeechModule, KeepAwakeModule, VoiceModeModule). Do not edit it.
   If it is wrong or missing something, work around it locally and say so in your report.
2. `src/lib/assistantLogic.ts` — pure, unit-tested (348 checks): `normalisePlan` (the validation boundary), `localIntent`,
   `localPhrase`, `WORKOUT_DONE_WORDS`, `hasYesPhrase`, `hasLocalIntentPhrase`, `PLAN_NOTES`, `numbersIn`, `bestMatch`,
   `resolveDay`, `parseClock`, `sayClock`, `toMl`, `toKg`, `toSeconds`, `toHours`, `toMmol`, `splitItems`, `forSpeech`,
   `isEcho(heard, said, msSinceSpeechEnd)`. Use them; do not re-implement. Do not edit.
3. `src/lib/voiceRegistry.ts` (Log sets screen handle) and `src/lib/dataVersion.ts` (`bumpDataVersion`, `useDataVersion`). Do not edit.
4. Code maps (written by read-only readers of this exact code; verify a detail against the source before relying on it):
   `docs/voice/map/food.md`, `health.md`, `gym.md`, `nav.md`, `shell.md`, `speech.md`, `tests.md`, `ai.md`.
5. `docs/voice/critique.md` — the design review this brief answers (read the issues for your area).
6. CLAUDE.md and AGENTS.md (in your context): the invariants and teen-safety rules are non-negotiable.

## Rules for every builder
- Edit ONLY files you own (table below). Others are editing other files in the same folder at the same time.
- Do NOT run `npm install`/`ci`, `expo`, `npm run build:web`, gradle, adb or any browser e2e suite (`node e2e/<suite>.js`); `dist/`
  must not change. You MAY run `source ~/.zshrc >/dev/null 2>&1; npx tsc --noEmit` and `node e2e/unit.js [file]`. tsc shows errors in
  other builders' half-written files: fix only errors in YOUR files. Budget: be efficient (usage limits are real); read your maps'
  Summary/Gotchas/Recommendations first and open source files for specifics.
- No new npm packages; no app.json / plugin / permission changes (they force a prebuild). Native code changes only in the local
  module `modules/macrosnap-native` (Speech builder).
- Match the codebase: comment style (plain words, why not what), its helpers (`useTheme`, `kit.tsx`, `kv`, `appDb`, `dayKey`,
  `formatWeight`…), Ionicons, no emojis, no new design tokens. Spoken/on-screen text: plain, short, friendly.
- Never push a route built from text: only `screenHref()` / `APP_ROUTES` values, via `router.push(href as never)`.
- Spoken questions the app asks (and any sentence spoken while something is pending) must pass `!hasLocalIntentPhrase(text)`.
  The planner prompt tells the model never to claim results and never to ask yes/no questions.
- Every write returns a DoneChip whose `undo` removes only rows it created or restores the exact value it replaced, and the
  outcome sets `changed: true`. Read back logged numbers in the person's unit ("Logged 72.4 kilos").
- Each module ends with `export const xModule = { … } satisfies XModule;` against its contract interface.

## Module ownership (exactly one owner per file)
| Builder | Owns |
|---|---|
| A Planner | `src/lib/assistant.ts` (new), `src/lib/ai.ts`, `src/lib/claude.ts`, `src/lib/gemini.ts`, `src/lib/coach.ts` (only: export the rules block as `COACH_RULES` and use it in COACH_PROMPT), `e2e/unit/assistantPlan.test.js` (new), and the one-line `useDataVersion()` additions to the focus loaders of `src/app/(tabs)/index.tsx`, `src/components/today-cards.tsx`, `src/app/(tabs)/workouts.tsx`, `src/app/(tabs)/trends.tsx`, `src/app/session.tsx`, `src/app/fasting.tsx`, `src/app/planner.tsx`, `src/app/reminders.tsx`, `src/app/supplements.tsx`, `src/app/trackers.tsx`, `src/app/tracker.tsx`, `src/app/glucose.tsx`, `src/app/glp1.tsx`, `src/lib/targets.ts` (useDayTargets) — import from `@/lib/dataVersion`, add to the useCallback/useFocusEffect deps only, change nothing else |
| B1 Actions | `src/lib/assistantActions.ts` (new) and these additive lib changes (existing callers must keep working): `db.ts` (get/restore a day's weight row), `trackers.ts` (addTrackerEntry returns the new id), `fasting.ts` (startFast returns the id; `reopenFast(id)`), `glp1.ts` (logDose returns the id), `planner.ts` (addPlanEntry / addShoppingItem return ids), `logging.ts` (copyMeals returns the new ids), `remindersCore.ts` / `reminders.ts` (only if a snapshot/restore helper is needed) |
| B2 Gym | `src/lib/gymActions.ts` (new), `src/app/log-exercise.tsx`, `src/components/rest-timer.tsx`, `src/lib/restAlert.ts`, `src/lib/restAlert.web.ts`, `src/lib/workout.ts` |
| C Speech | `src/lib/voice.ts`, `src/lib/voice.web.ts`, `src/lib/speech.ts`, `src/lib/speech.web.ts`, `src/lib/keepAwake.ts`, `src/lib/keepAwake.web.ts` (all speech/keepAwake new), `src/lib/macrosnapNative.ts`, `modules/macrosnap-native/**` |
| D Voice mode | `src/lib/voiceMode.ts` (new), `src/components/voice-mode.tsx` (new), `src/components/ai-bubble.tsx`, `src/app/_layout.tsx`, `src/app/coach.tsx`, `src/components/kit.tsx` (Screen bottom room while the bar shows) |
| (Integration, later) | `e2e/voice.js` (new), `e2e/assistant.js` (the bubble now opens voice), `e2e/lib.js` |

Who calls whom: D calls A (`planTurn`, `spokenError`), B1 (ActionsModule), C (VoiceModuleSurface functions from `@/lib/voice`,
SpeechModule from `@/lib/speech`, `setKeepScreenOn` from `@/lib/keepAwake`). B1's `executeAction` forwards GYM_ACTION_TYPES to B2's
`executeGymAction` and implements none of them. A and B2 read `getExerciseScreen()`. Code against the contract names even before
the other file exists; integration fixes small mismatches.

## A — Planner (`src/lib/assistant.ts`; ai.ts, claude.ts, gemini.ts, coach.ts)
- `StructuredRequest` gains `signal?: AbortSignal` (passed to fetch in claude.ts and gemini.ts) and `quick?: boolean` (gemini.ts: no
  retry sleeps and no model fallback; one try of the chosen model). Existing callers unchanged. ai.ts `structured()` passes them through.
- `planTurn(input, signal)`: one `structured()` with `{ system, parts, schema: PLANNER_SCHEMA, toolName: 'plan_voice_turn',
  toolDescription, effort: 'low', quick: true, signal, maxTokens ~1200 }`, then `normalisePlan(raw, { ids, utterance, pendingKind })`
  where `ids` is every target id the context listed. The controller owns the timeout/abort; planTurn just honours `signal`.
- Prompt: static `system` = role, COACH_RULES word for word (export them from coach.ts:197-201 as `COACH_RULES` and use them in
  COACH_PROMPT unchanged), "Records only — never advise on dosing.", the action catalogue from ACTION_DOCS (wire names), the
  options per action (ACTION_OPTIONS), the screen list from SCREENS, the sentinel rules ('' / -1 / 'none'), "amounts exactly as
  spoken, in the spoken unit; never guess reps or a dose", "ids only from CONTEXT, copied exactly", "no calorie or macro target
  numbers; to change targets open the targets screen", "never claim an action is done (the app reports results)", "never ask a
  yes/no question (the app asks)", "if CONTEXT lacks the answer use ask_coach or say you do not know", "under 18: never suggest
  cutting, skipping meals or fasting". Per-turn `parts`: CONTEXT text, then the pending summary, then the last 6 turns, and the
  utterance ALONE as the LAST text part (tests route on it).
- `buildVoiceContext(input)`: reads in parallel, each part best-effort (a failing read just omits its section); returns
  `{ text, ids }`. Keep the text builder pure (`formatVoiceContext(data)`, exported, unit-tested) and the reads separate.
  Contents (ai.md rec. 4): person line (age, sex, goal, "under 18: yes/no"); local time, today, the viewed day; targets and eaten so far;
  today's meals `meal-<id> | title | category | kcal`; water today; weight unit + latest weight; saved meals `saved-<id> | name`
  and recipes `recipe-<id> | name` (recent first, cap 30 each); supplements `supp-<id> | name`; today's open planned meals
  `plan-<id> | meal | title`; trackers `tracker-<id> | label | unit` (custom ones too); routines `routine-<id> | name | days`;
  exercises `ex-<id> | name | kind` (all, compact); reminders `reminder-<id> | label | time | on/off`; live session (name, minutes,
  current exercise from getExerciseScreen()) and rest remaining (restAlert.activeRest); GLP-1 on/off + medication label (NO dose,
  no past doses, no insulin amounts). Menu/library items are not listed (too many): the model returns log_saved/plan_meal with `name`.
  Batch 1 (2026-11-28, `docs/voice/BATCH1.md` 3.2) added: each meal row's foods with integer grams (supplement entries print `-`),
  a "Recent foods" table after Recipes (`recent-<id> | name | grams | kcal`, up to 15 rows, newest first, supplements left out; the id
  hashes the name and rounded grams, so it stays stable across turns), and a cardio heading that says machines take sessions,
  never sets.
- `spokenError(e)`: MissingApiKeyError -> { "You haven't added an AI key yet.", openKeys: true, fatal: true }; VisionApiError by
  status: 0 offline; 401/403 key problem (fatal); 429 rate limit/quota (fatal); >=500 busy; 200 bad answer; AbortError -> "That took
  too long." (not fatal). Import error classes from `@/lib/vision`. Messages pass `!hasLocalIntentPhrase`.
- `e2e/unit/assistantPlan.test.js`: formatVoiceContext output (ids present, no dose, under-18 line), and that the prompt contains
  COACH_RULES and every ACTION_TYPES name. Do not await stubbed modules in unit tests (e2e/unit.js stubs never settle).

## B1 — Actions (`src/lib/assistantActions.ts` + lib id returns)
Implement ActionsModule. `executeAction(action, env, pending)` handles every type except CONTROLLER_ACTION_TYPES (return ok:false
if one arrives) and forwards GYM_ACTION_TYPES to `executeGymAction`. Use food.md, health.md, nav.md. Rules:
- log_food: `describeMeal(text)` -> PendingFood { analysis: result, guardWarnings: warnings, source 'ai', notes: result.notes ?? null,
  meal (spoken, else guessCategory()), day (resolveDay; spoken, else dayKey()), description: text, errorsAcknowledged false,
  previous [], askedTurn/promptSpokenAt 0 (the controller sets them) }. Empty items -> ok:false with result.notes. Outcome `say`
  = a short read-back ("Two eggs and a slice of toast: about 236 calories and 17 grams of protein.") — the controller adds the question.
- `pendingQuestion(p)`: food -> "Should I add this to <meal>?" (+ " That's an estimate." for estimated library items; for an
  error-level warning not yet acknowledged, read the first error first); confirm -> its question. Must pass `!hasLocalIntentPhrase`.
- confirmPending(food): if diet-quality or guard warnings have level 'error' and !errorsAcknowledged -> return the card again with
  errorsAcknowledged true and say the error ("…Say log it anyway to save it.") [the controller only accepts the next yes from a
  later listening session]. Else save EXACTLY like review.tsx:235-244: `addMeal({ category: p.meal, title: a.dish_name.trim() ||
  'Meal', items: a.items, photoUri: null, source: p.source, confidence: a.confidence, timestamp: timestampForDay(p.day) })`; chip
  (undo = deleteMeal(id)), clearPending, changed; say the day if it is not today.
- confirmPending(confirm): `await p.run()`. cancelPending: `{ ok: true, clearPending: true, say: 'Okay, I left it.' }` (the
  controller words a close-time cancel itself).
- fixPendingFood: fixAnalysis({ title, items, correction }) on the CURRENT card; new card replaces it with the old analysis pushed
  onto `previous`; empty result -> ok:false with result.notes.
- openFullCard: `setPendingScan({ title: a.dish_name, items: a.items, photoUri: null, confidence: a.confidence, source: p.source,
  category: p.meal, warnings: p.guardWarnings, notes: p.notes ?? a.notes, day: p.day })` (check pending.ts's exact PendingScan
  fields) then `{ ok: true, navigate: APP_ROUTES.review, clearPending: true, handOff: true }`.
- log_saved: saved-/recipe- (or a clear bestMatch name among saved meals and recipes) log AT ONCE: saved meal via logFoods (as
  SavedPanel), recipe via scaleRecipe + addMeal; undo deleteMeal(id). lib- or a clear name among ALL_LIBRARY_ITEMS -> a PendingFood
  card built from libraryItemToFood(item, servings) with source 'manual' and the menus panel's note text (menus-panel.tsx:43-56); say
  "that's an estimate" when item.estimated. Not clear -> ok:false and ask with the top 2-3 candidate names. Batch 1: option
  `usual` ("my usual oats", "oats again", "same coffee as yesterday") also searches the recent foods (`recent-` ids, kept only
  with a usual word or a from_day) and re-logs one at once with logFoods as RecentPanel does, read back with its grams; undo
  deleteMeal(id). A usual word counts only for the food it was said next to (BATCH1.md 4.1 and Revision 3).
- log_planned: getPlan(today) open entries (loggedId null) by target_id or meal; logPlanEntry; refuse future days; undo deleteMeal.
- plan_meal: only saved/recipe/library items (target_id or clear name), never describeMeal; addPlanEntry with scaled items; undo
  deletePlanEntry(id). add_shopping: splitItems(text) then addShoppingItem each; undo deletes exactly those ids.
- copy_meals: copyMeals returns the new ids (change it to); never copy the 'supplements' category; undo deletes exactly those ids.
- add_water: toMl(amount, unit, await getWaterCupMl()), cap 3000 ml per action; addWater(day, ml); undo addWater(day, -applied);
  say the new day total in litres.
- log_supplement: logSupplement; then supplementWarnings(today's items, profile.age) and speak any warning that is new.
- delete_meal: find the meal (target_id meal-<id>; else clear bestMatch on today's titles; else the latest today excluding
  supplements) -> PendingConfirm { question: "Delete <title>, <kcal> calories, from <today/that day>?", run: snapshot getMealById,
  deleteMeal, return chip whose undo re-adds the snapshot with addMeal }. Batch 1: the undo re-inserts the snapshot under the
  same id (`restoreMeal`), the pick skips meals logged earlier in the same turn, and an exact title logged twice means the later one.
- scan_food -> `{ navigate: APP_ROUTES.scan, handOff: true }`; scan_barcode -> APP_ROUTES.barcode, handOff.
- show_day: prev = env.getViewedDay(); env.setDay(resolved); navigate APP_ROUTES.today; undo env.setDay(prev).
- open_screen: screenHref(screen, resolved id): tracker id must be in allTrackers(); exercise id must exist (getExercises), else
  ok:false. Chip kind 'open' with openHref.
- log_weight: toKg; valid 20-400 kg; snapshot the day's existing row first (new db helper returning { weightKg, timestamp, source }
  or null); recordWeight; undo restores exactly that row (or deletes the new row if there was none); read back with formatWeight.
- log_tracker: ALWAYS insert a new manual row (addTrackerEntry, now returning the id); validate against the TrackerDef min/max (convert
  in/cm, kg/lb as trackers.ts does); never update or delete other rows (imported 'hc' rows or the person's own); undo
  deleteTrackerEntry(id). Steps/sleep: what they said is the day's total; if Health Connect already supplies that day, say so.
- log_glucose: toMmol; 1-35 mmol/L; option = GLUCOSE tag; insert like the glucose screen; undo delete by id.
- start_fast: refuse if a fast is running; hours must equal a FAST_PROTOCOLS preset (else ask which: 13, 14, 16, 18, 20); if
  profile.age < 18 and hours > 16: do not start, say the fasting screen's warning and offer 14 hours; startFast returns the id; call
  rescheduleAll as fasting.tsx does; undo deleteFast(id) + rescheduleAll. end_fast: endFast; undo reopenFast(id) + rescheduleAll.
- log_glp1_dose: only when GLP-1 mode is on (else say how to turn it on); exactly `logDose({ medication: settings.medication,
  doseMg: amount, site: null })` (returns the id); never setGlp1Settings, suggestSite, settings.doseMg or an earlier dose; undo
  deleteDose(id). log_side_effect: setSideEffect for the day; undo restores the previous value.
- set_reminder: snapshot getReminderPrefs() for undo; built-ins by id; custom with the person's label; never touch the rest alert;
  rescheduleAll as the screen does. set_units via env.setUnit (snapshot for undo); set_appearance via setAppearance (snapshot).
- ask_coach: askCoach(env.profile, env.targets, text) and return its reply as `say` (it is also saved in the coach chat).
- prepareActions: `void loadNutrientDb()`; never throws.
- Ambiguity or a missing number: never guess; ok:false + a short question that passes `!hasLocalIntentPhrase`.

## B2 — Gym (`src/lib/gymActions.ts`, log-exercise.tsx, rest-timer.tsx, restAlert(.web).ts, workout.ts)
Follow gym.md and critique items on the handle (integration 5, 9; safety 10).
- Extract log-exercise.tsx's set logging into `logSetFor({ exercise, enteredKg, reps, seconds, setType, rpe, day })` in gymActions:
  the bodyweight/assisted/timed load rules (body weight via currentBodyweightKg()), superset carry-over, PR read BEFORE insert,
  addWorkoutSet, updateGymWidget, rest alert start; returns VoiceSetOutcome (isPR = beats prior best, never for warm-ups). The
  screen calls it (identical behaviour on screen; Say your set keeps working; parser tests keep passing).
- StrengthPanel registers a ref-backed ExerciseScreenHandle (methods read refs updated every render; re-register when the exercise
  changes); cardio exercises register nothing (still true after batch 1, but `log_cardio` now logs a session by `ex-` id or machine
  name, at once with Undo). Add `useDataVersion()` to the screen's focus loader deps.
- RestTimer: add prop `command?: { n: number; action: 'start' | 'stop'; seconds?: number }` and subscribe to restAlert.onRestChange
  (add the listener to restAlert.web.ts too) so a rest started/stopped from outside stays in sync.
- `executeGymAction(action, env)`:
  - start_workout: refuse if a session is live ("Finish or discard the one that's running first."; kept in batch 1, where
    `discard_workout` makes it true: it asks first, then discardSession, and its Undo restores the same session row); routine by
    target_id/clear name,
    else today's planned day, else empty; undo = discardSession + updateGymWidget. Say "<name> started" and navigate to
    APP_ROUTES.session.
  - log_set: resolve the exercise (target_id, else clear bestMatch, else the open screen when target and name are both null). Use the
    registry handle ONLY when handle.exerciseId equals the resolved id (or both target and name are null); otherwise
    parseSpokenSet + logSetFor. Missing reps -> ok:false "How many reps?". Cardio -> ok:false with a plain reason (batch 1: words
    that parse as a session go to the cardio logger, their minutes bound to what was said this turn through `ActionEnv.heard`;
    otherwise "<machine> is cardio: tell me the minutes, like 30 minutes, 5 k."). Day: the open
    screen's day, else today. Read back "80 kilos for 6" (+ ", a new best" if isPR). Undo = handle.undoSet / delete that set +
    updateGymWidget (+ cancel the rest it started).
  - repeat_set: handle.repeatLast() or the last set today for that exercise via logSetFor.
  - start_rest / stop_rest: clamp to REST_MIN_SECONDS..REST_MAX_SECONDS and speak the clamped value; handle first, else restAlert
    functions; capture activeRest() for undo. rest_status reads restAlert.activeRest().
  - next_exercise: the next planned exercise in the live session -> screenHref('exercise', id) (call setDay(dayKey()) first as
    session.tsx does).
  - finish_workout: finishSession + sessionSummary read-back ("Push done: 52 minutes, 18 sets, 2 new bests"; warm-ups never counted);
    navigate to the summary as session.tsx does (if only via a route param, use APP_ROUTES.session); undo reopens if safe, else none.
  - set_rest_length: clamp as the ruler does; snapshot for undo.
- `prepareGym()` warms the exercise list. Run `node e2e/unit.js` (voiceset parser tests must pass).

## C — Speech (voice.ts/.web.ts, speech.ts/.web.ts, keepAwake.ts/.web.ts, macrosnapNative.ts, native module)
Implement VoiceModuleSurface, SpeechModule and KeepAwakeModule exactly (speech.md has the native details; Events() REPLACES the
event list, so list all old and new events in one Events() call).
- voice.ts / voice.web.ts: ONE live session at a time with an owner ('assistant' | 'screen', default 'screen'). A 'screen' start
  preempts an assistant session by ending it through its own `onEnd('', 'preempted')` (never a silent cancel: MicButton/SayYourSet
  reset only in onEnd). An 'assistant' start while a 'screen' session is live resolves null. `voiceBusy()`, `onVoiceIdle(cb)`,
  `ensureMicPermission()` (Android permission request; web true), `onReady` (native onSpeechStart / web onstart), error `kind`
  ('silence' for no-speech/no-match, 'permission', 'unavailable', 'other') as onError's 2nd argument, onEnd `reason`
  ('done' | 'silence' | 'error' | 'preempted'), web onEnd falling back to the last interim text. On web, startVoice must call
  rec.start() synchronously when itself called synchronously (no await before it). Existing callers behave exactly as before.
- Android TextToSpeech in MacroSnapNativeModule: lazy init with a pending-utterance queue until onInit; QUEUE_FLUSH; audio attributes
  USAGE_ASSISTANT + CONTENT_TYPE_SPEECH; transient may-duck audio focus held only while speaking; onSpeakStart/onSpeakDone/
  onSpeakError events keyed by utteranceId; stopSpeaking; shutdown in OnDestroy; `speechOutAvailable` true only after a successful
  init. `<queries><intent><action android:name="android.intent.action.TTS_SERVICE"/></intent></queries>` in the module manifest.
  keepScreenOn(on) via appContext.currentActivity window FLAG_KEEP_SCREEN_ON on the main thread. Typings in macrosnapNative.ts
  null-safe (older APKs lack these functions: `speechOutAvailable()` false then).
- speech.ts: SpeechModule over the native module; `speak` resolves on done/error/stop or a length-based watchdog (never hangs).
  speech.web.ts: window.speechSynthesis; `primeSpeech()` speaks an empty utterance synchronously (iOS gesture); pick an English voice;
  resolve on end/error/cancel; watchdog. keepAwake.ts native flag; keepAwake.web.ts `navigator.wakeLock` kept while wanted,
  re-acquired on visibilitychange.

## D — Voice mode (voiceMode.ts, voice-mode.tsx, bubble, layout, coach, kit, loaders)
Store on the theme.ts useSyncExternalStore pattern; state = contract `VoiceModeState`; API = `VoiceModeModule`. VoiceLayer
(`voice-mode.tsx`) mounts in `_layout.tsx` as a SIBLING of `<AiBubble />` (never inside it), on every route except onboarding,
and keeps `envRef.current` (ActionEnv from useApp: profile, targets via useDayTargets, unit, getViewedDay, pathname, refresh,
setUnit, setDay) updated every render; the controller re-reads it before every action.

Phases and inputs (turnId increments on every listen start, typed send, close and app background; every async continuation
— startVoice resolution, onText/onEnd, planTurn result, each action, speak resolution, settle timers — checks its captured turnId
and stops if stale; a stale startVoice handle is cancelled at once):
| input \ phase | idle / paused | listening | thinking | speaking |
|---|---|---|---|---|
| tapOrb | listen | handle.stop() (finish the phrase) | ignored | stopSpeaking(), then listen (barge-in) |
| submitText | run turn (typed) | cancel mic, run turn | ignored | stopSpeaking(), run turn |
| closeVoice | close | cancel mic, close | discard the plan (no actions run), close | stop, close |
Every listen: `stopSpeaking()` first, then `startVoice(cb, { single: true, owner: 'assistant' })`, starting no sooner than 700 ms
after the last speak() resolved. Never listen while speaking. On onEnd reason 'preempted' -> phase 'paused', notice "Paused while
you use the mic"; resume from onVoiceIdle only if hands-free is on. Never auto-listen while voiceBusy() === 'screen'.

Each final utterance:
1. Empty -> silence: conversation mode goes idle ("Tap to talk"); hands-free keeps listening (see hands-free rules).
2. `isEcho(heard, lastSpoken, msSinceSpeechEnd)` -> ignore, listen again.
3. Local intents (`localIntent`): 
   - 'stop' -> close (but while a workout is live, WORKOUT_DONE_WORDS go to the planner instead).
   - 'undo' -> if a food card with `previous` is pending, revert it one step; else run the newest chip's undo that is not undone
     (mark undone, drop the undo); nothing -> "There's nothing to undo." Never falls through to the planner. (Batch 1, criterion K
     tightened: with nothing waiting, a delete/remove verb ("delete that", "remove the last one") goes to the planner when there is
     nothing to reverse or the newest undoable chip is itself a delete or discard (title "Deleted …" / "Discarded …"); "undo",
     "scratch that" and "take it back" still reverse it, and every delete asks first.)
   - 'yes'/'no' -> only when a pending exists AND pending.askedTurn is the latest assistant turn AND this listening session started
     after pending.promptSpokenAt AND the card is visible (sheet open, app active). Then confirmPending/cancelPending. A
     PendingConfirm resolves ONLY this way (or by tap). Otherwise -> the planner. (Batch 1: "discard it", "throw it away" and "get
     rid of it" said to a waiting delete question ask it again instead of cancelling it; a food card still takes them as no.)
   - In hands-free, a non-local utterance shorter than 2 words is ignored (noise). (Batch 1: not when nothing waits and the app's
     last reply asked something ("?") or was a "Say …" statement; then a one-word answer goes to the planner. No number exemption.)
4. Planner: `planTurn({ …, pending: summarisePending(p) }, controller.signal)` with an AbortController aborted after 12 s, on close, on
   stop, or on a newer turn. Errors -> spokenError: say it; openKeys -> chip "Set up AI key" (openHref APP_ROUTES.keys); fatal ->
   hands-free off.
5. Run plan.actions in order (re-read envRef each time). Intercept CONTROLLER_ACTION_TYPES: confirm -> confirmPending (normalisePlan
   already required a yes for food; it never passes confirm for a PendingConfirm); cancel -> cancelPending; fix_food -> fixPendingFood;
   edit_card -> openFullCard; undo -> as 3; hands_free -> setHandsFree (refused on web); stop -> close after speaking. Everything else
   -> executeAction(action, env, pending). If a pending was already created this turn, skip later card actions with a note. Apply
   outcomes: chips onto this assistant turn; pending replace/clear (a new pending gets askedTurn = this turn and UNDOCKS/opens the
   sheet); remember navigate/handOff/fatal; if any outcome changed -> after the last action, `envRef.current.refresh()` once and
   `bumpDataVersion()` once.
6. Reply: shown text = plan.say + outcome says + plan.notes. Spoken = `forSpeech(plan.say + outcome says + notes, 300 −
   question length)` + `pendingQuestion(pending)` LAST and untrimmed whenever a pending exists at the end of the turn (this also
   re-asks after a dropped confirm). When speaking ends: set pending.promptSpokenAt = Date.now().
7. After speaking: close / hand off (cancel any pending with "Left the card unsaved.", close, stop mic, hands-free off) / navigate
   (close or dock the sheet first, then `router.push(href as never)`; never dock while a pending waits: the sheet stays open and the
   navigation happens underneath) / else listen again: conversation mode after a SPOKEN turn = one more listen; after a TYPED turn
   never; hands-free = always.

Hands-free rules (Android only: on web hide the switch and refuse hands_free with "Hands-free isn't available here yet."):
on -> setKeepScreenOn(true), voice replies forced on (toggle disabled), dock the sheet into the bar when nothing is pending.
Pause hands-free (phase 'paused', notice "Paused hands-free. Tap to resume.", keep-awake off) after 3 turns in a row with no
action and no pending, after 20 planner calls in 10 minutes, after silence of 2 minutes (while a workout is live: the rest length
+ 60 s), on routes scan/capture/onboarding/keys/review (resume when leaving; scan added after review regress-1: the bar
sat over the shutter), and on a fatal error (switch off).

Lifecycle: openVoice always starts with pending = null and checks aiKeyReady() IN PARALLEL with the first listen (web: startVoice
is called synchronously inside the tap — nothing awaited before it); no key -> cancel the listen and show the key card ("Talk to
MacroSnap needs an AI key." + button 'Set up AI key' that closes the sheet and pushes APP_ROUTES.keys; no mic, no speech).
Native first open: await ensureMicPermission() before the first listen and ignore AppState changes while that dialog is up;
denied/unavailable (or error kind 'permission'/'unavailable') -> typed mode with "The microphone is off for MacroSnap. Type
instead, or allow it in Settings." + 'Try the mic again'. `!voiceSupported()` -> typed mode, orb and hands-free hidden, line
"Voice isn't available in this browser. Type instead." An automatic (not tapped) listen that fails on web -> quietly idle.
AppState 'background': bump turnId, cancel mic, stopSpeaking, phase 'paused' (keep handsFree and the keep-awake wish). 'active':
hands-free on and route allows -> setKeepScreenOn(true) again and listen (native) / "Tap to resume" (web); else idle.
closeVoice: cancel a pending with "Left the card unsaved." (shown; spoken only if it was mid-conversation), stop mic and speech,
keep-awake off, close. Android back while the sheet is open: BackHandler 'hardwareBackPress' closes it (or docks when hands-free and
nothing is pending) and returns true; never intercept back while docked. Chip Open: close or dock first, then push.

UI (match the mockup, with these deliberate changes):
- Opaque sheet on `t.surface` over a `t.overlay` scrim (tap scrim = close, or dock when hands-free), top radius RADIUS.xl.
- First view: header "● Listening" (red #FF3B5C, the app's mic-live colour) only while listening; big gradient orb (level ring on
  native; a timed pulse on web) labelled 'Talk to MacroSnap' / 'Stop MacroSnap listening'; live transcript (finished words white,
  in-progress dim); "Try saying" chips (tap = submitText for questions and screen opens; an example that would log or
  start something only fills the text box, after review writes-6); Hands-free row with a Switch (label 'Hands-free', native only).
- Conversation view: header gradient dot + "MacroSnap"; buttons: voice replies (label 'Voice replies', shown once a conversation
  exists), type instead (label 'Type instead' -> inline TextInput label 'Voice message' + 'Send'), close ('Close voice assistant').
  User bubbles right (cardAlt); assistant lines left; done chips (check, title, detail, `Undo ${title}` / `Open ${title}` buttons;
  undone chips show "Undone"); the food card (label 'Food card': meal + kcal, items with grams and kcal, P/C/F dots, warnings, the
  note "Nothing is saved until you say yes", buttons 'Log it' / 'Edit on full card' / 'Cancel food' — an addition to the mockup); a
  delete question card with 'Confirm' / 'Keep it'; the key card ('Set up AI key'); the listening pill at the bottom (red dot +
  "Listening" + hint "say “yes” or “make it three eggs”" or "Stops when you go quiet"; the mini orb toggles the mic).
- Docked bar (hands-free, nothing pending, sheet unmounted so labels stay unique): label 'Open voice assistant', at most two rows
  (mini orb + "Hands-free ● listening" + Switch; one line with the last heard text or the last chip and its Undo); on tab routes it
  sits above the floating tab bar (bottom = TAB_BAR_CLEARANCE); it exports its height and kit.tsx's Screen adds that much bottom room
  while it shows. Optional one row of hint chips.
- Expose the phase as `accessibilityValue={{ text: phase }}` on the sheet ('Voice assistant') and the bar.
- Bubble: keeps label 'Open AI assistant'; onPress = `primeSpeech()` synchronously, then `openVoice({ source: 'bubble' })`; hidden
  while the sheet or bar shows. coach.tsx `voice=1` (the "Ask AI" shortcut; keep its URI) -> clear the param, openVoice, leave the
  coach screen (replace '/(tabs)'), and remove ChatTab's autoVoice.
- (The `useDataVersion()` loader edits belong to A.)

## Report (your final answer)
Files created/changed; each export; deviations from this brief or the contract and why; anything unfinished; tsc status for your
files; unit tests you ran and their results.
