# GYM (map key: gym)

_Written 2026-11-25 by a read-only reader of the code, for the Talk to MacroSnap build. Verify details against the source before relying on them._

## Summary

GYM map for the voice assistant (read-only pass; no files changed). Every weight is stored in kg; units.ts converts only at the display edge (kgToUnit/unitToKg at :12/:16, barStep 2.5 kg / 5 lb at :39).

TABLES
- workout_sets: exercise_id, day, timestamp = Date.now(), set_index, weight_kg, reps, set_type, rpe, superset, duration_s, added_kg, bodyweight_kg.
  - weight_kg is the load that counts. reps is 0 for timed holds. set_type is normal|warmup|drop|failure.
- workout_sessions: day, start_ts, end_ts (NULL = live), name, planned JSON.
- routines: name, days JSON (1 = Mon … 7 = Sun), exercise_ids, target_sets. There is NO reps field.
- cardio_entries: a separate table; cardio never uses sets.
- A set belongs to a session ONLY through day = session.day and a timestamp inside [start_ts, end_ts ?? now]. There is no session_id.

TYPES
- WorkoutSession {id, day, startTs, endTs|null, name|null, planned: PlannedExercise[]} (workout.ts:25).
- PlannedExercise {exerciseId, sets, reps, note?} (workout.ts:18).
- SessionSummary (workout.ts:95).
- Suggestion {weight in DISPLAY unit, reps, seconds?, reason} (workout.ts:148).
- WorkoutSet (types.ts:200), Exercise (types.ts:182), ExerciseSession (types.ts:226), Routine (types.ts:260).
- ExerciseKind = weight|bodyweight|assisted|timed (exercises.ts:11).

HOW A SET IS LOGGED TODAY
This happens only inside StrengthPanel in log-exercise.tsx, in the logSet closure (:223):
1. Compute the load: effectiveLoadKg for bodyweight/assisted, plus the addedKg/bodyweightKg/durationS extras.
2. addWorkoutSet(..., useApp().day, extra).
3. Reset the set type and RPE chips.
4. Reload the panel.
5. Bump restSignal. RestTimer then calls scheduleRestAlert with the saved rest length; on Android that refreshes the widget through onRestChange and schedules the notification and lock-screen countdown.
6. void updateGymWidget().

What does NOT happen when a set is logged:
- No haptic.
- No PR event (PR is display only).
- No store refresh.
- No Health Connect write; workouts go out only in sync(), which runs hourly from autoSync on the Today tab, or manually.

"Say your set" (onSpoken, :262) calls parseSpokenSet. Words that weren't said are filled from the on-screen ruler; reps/seconds are filled only when "same" was said. Missing reps or hold time makes it ask; it never guesses. It then logs and shows Undo, which calls deleteWorkoutSet and updateGymWidget and does NOT cancel the rest.

SESSIONS (session.tsx)
- Start: empty, from an AI plan, or through the ?start=1 deep link.
- Finish: finishSession, then updateGymWidget, then router.replace to the summary.
- Discard: confirmDestructive, then discardSession.

NOT IN THE APP (the assistant needs small new helpers for these):
- Starting a routine as a session.
- Computing a "next exercise".
- Reopening a session.
- A "last set" query.
- Telling open gym screens about writes made elsewhere.

TODAY'S PLAN
The plan is the first routine scheduled today, by NAME order. Only when no routine has any day does it fall back to the label-only split from suggestSplit(getPersonal()). gymSummary.ts:48-64 defines "next" the same way, starting tomorrow once a working set exists today.

REST STATE
Rest state lives in restAlert.ts module memory (activeRest() answers "how long left"). The web build keeps only that memory: no notifications, and the widget functions are no-ops.

SCREEN OPEN VS ANYWHERE
Every db, workout and restAlert function works from anywhere. Only these need the Log sets screen open:
- The ruler values ("same again" fallback).
- The on-screen RestTimer countdown and buzz.
- The Undo chip.
- An up-to-date display.

An open Log sets screen is never told about writes made outside it. The AI bubble is hidden on /session.

## Functions

### getActiveSession — src/lib/workout.ts:53

```ts
export async function getActiveSession(): Promise<WorkoutSession | null>
```

**Purpose:** Returns the live session: the newest by start_ts that has end_ts IS NULL.

**Side effects:** Read-only. Works from anywhere. gymSummary uses it for the widget's Start/Resume button.

**Undo:** none (read)

### startSession — src/lib/workout.ts:59

```ts
export async function startSession(name: string | null = null, planned: PlannedExercise[] = []): Promise<WorkoutSession>
```

**Purpose:** Creates a live session for today (day = dayKey(), start_ts = now, planned stored as JSON) and returns it.

**Side effects:** It FIRST runs UPDATE workout_sessions SET end_ts = now WHERE end_ts IS NULL (:63), silently finishing any live session. That session then counts as finished for XP and Health Connect. The caller must then run void updateGymWidget() (session.tsx:156/208). It does not navigate; /session shows the session on its next focus. No Health Connect write.

**Undo:** discardSession(s.id) + void updateGymWidget(). This is exact only if no session was live beforehand: an auto-closed session cannot be reopened with existing code.

### finishSession — src/lib/workout.ts:68

```ts
export async function finishSession(id: number): Promise<void>
```

**Purpose:** Sets end_ts = Date.now() for that session id.

**Side effects:** There is no guard: an already-finished id gets a later end_ts. Steps that should follow: void updateGymWidget(); getSession(id) then sessionSummary() for the speech; the UI path is router.replace({pathname:'/session', params:{summary:String(id)}}) (session.tsx:280-282). Adds 25 XP through trainingStats (sessionsFinished). The session reaches Health Connect only on the next sync(), and only if it lasted at least 60 s (workout.ts:576).

**Undo:** No function exists. New code would run UPDATE workout_sessions SET end_ts = NULL WHERE id = ? (only when no other session is live), then updateGymWidget().

### discardSession — src/lib/workout.ts:74

```ts
export async function discardSession(id: number): Promise<void>
```

**Purpose:** Deletes the session row. Sets logged during it stay in the log and become loose sets for Health Connect.

**Side effects:** The caller runs void updateGymWidget(). The UI path is confirmDestructive, then discard, then router.back() (session.tsx:289-292). By voice this is a delete and needs a spoken confirm, except when it is the immediate Undo of a session the assistant just started.

**Undo:** none (the row is gone; restoring it would need a re-insert with the same day, start_ts, name and planned)

### getSession — src/lib/workout.ts:79

```ts
export async function getSession(id: number): Promise<WorkoutSession | null>
```

**Purpose:** Returns one session by id, finished or live.

**Side effects:** Read-only. Call it after finishSession so endTs is real before calling sessionSummary.

**Undo:** none

### sessionSummary — src/lib/workout.ts:106

```ts
export async function sessionSummary(s: WorkoutSession): Promise<SessionSummary>
```

**Purpose:** Summarises the sets where day = s.day and s.startTs <= timestamp <= (s.endTs ?? now). Returns {minutes (at least 1), exercises[{exercise, sets (working sets), best: WorkoutSet|null, pr}], workSets, warmups, volumeKg (sum of weight_kg × reps over working sets), prs, muscles (MUSCLE_LABEL names)}.

**Side effects:** Read-only. A PR here means the best working weight is strictly above MAX(weight_kg) of non-warm-up sets before startTs (timed: duration). A first-ever exercise is never a PR, and rep-only gains don't count. Convert volume with Math.round(kgToUnit(volumeKg, unit)) before speaking (session.tsx:122). Cardio is excluded.

**Undo:** none

### suggestNext — src/lib/workout.ts:175

```ts
export function suggestNext(lastSets: WorkoutSet[], unit: WeightUnit, kind: ExerciseKind = 'weight'): Suggestion | null
```

**Purpose:** Double progression from the previous session's sets (pass getLastSessionFor(...).sets). Returns {weight (DISPLAY unit: the load, the weight added, or the assist), reps, seconds? (timed), reason (a speakable sentence)}.
- Weight moves: 8-12 reps, then +2.5 kg / 5 lb.
- Bodyweight moves: reps up to 15 before adding weight.
- Assisted: 5 kg / 10 lb less assist.
- Timed: +5 s, or +10 s past 60 s.
- A last set at RPE 10 holds the weight. Warm-ups are ignored.

**Side effects:** Pure. Convert to kg with suggestionKg(s, unit) (workout.ts:523). For bodyweight and assisted moves that kg is still the ENTERED amount, so it must go through effectiveLoadKg before being stored.

**Undo:** none

### platesPerSide — src/lib/workout.ts:227

```ts
export function platesPerSide(total: number, unit: WeightUnit, bar = BAR[unit]): { plates: number[]; rest: number }
```

**Purpose:** Works out the plates per side for a barbell total given in the display unit.
- BAR = {kg: 20, lb: 45} (:224).
- kg plates: 25/20/15/10/5/2.5/1.25. lb plates: 45/35/25/10/5/2.5.
- rest is the weight that can't be made.

**Side effects:** Pure. Log sets shows it only for kind 'weight' on barbell or smith equipment when the weight exceeds the bar (log-exercise.tsx:535).

**Undo:** none

### planWorkout — src/lib/workout.ts:488

```ts
export async function planWorkout(focus: PlanFocus, minutes: number): Promise<{ name: string; planned: PlannedExercise[] }>
```

**Purpose:** Plans a session with AI (structured(), toolName 'plan_workout'). Only real non-cardio exercise ids survive. Sets are clamped to 1-6 and reps to 1-30 (reps mean seconds for timed moves). PlanFocus = 'auto'|'push'|'pull'|'legs'|'upper'|'full'.

**Side effects:** This is a SECOND AI call and needs a key. It throws 'The AI did not return any exercises from your list...' when nothing valid comes back. It writes nothing: session.tsx shows the plan and starts it only on 'Start this workout' (:194-209). By voice, read the plan back and wait for a yes.

**Undo:** none (nothing written)

### getExercises — src/lib/db.ts:940

```ts
export async function getExercises(): Promise<Exercise[]>
```

**Purpose:** Returns all exercises ordered by name: {id, name, muscleGroup, equipment, kind ('weight' if unset), isCustom, photoUri}.

**Side effects:** Read-only. Resolve spoken names with matchesSearch (search.ts:27), or give the AI an id | name | kind list and validate the ids it returns.

**Undo:** none

### findExerciseIdsByName — src/lib/db.ts:1684

```ts
export async function findExerciseIdsByName(names: string[]): Promise<number[]>
```

**Purpose:** Maps exact full names to ids, case-insensitively, in input order. Unknown names are silently dropped. It exists for seeding preset routines.

**Side effects:** Read-only. Useless for partial spoken names: 'bench' returns [].

**Undo:** none

### addWorkoutSet — src/lib/db.ts:998

```ts
export async function addWorkoutSet(exerciseId: number, weightKg: number, reps: number, day: string = dayKey(), extra: SetExtras = {}): Promise<number>   [multi-line in source; SetExtras at db.ts:985 = { setType?: SetType; rpe?: number | null; superset?: string | null; durationS?: number | null; addedKg?: number | null; bodyweightKg?: number | null }]
```

**Purpose:** Inserts one set and returns the new row id.
- weightKg is the load that counts: the effectiveLoadKg result for bodyweight/assisted, the added weight for timed.
- reps is 0 for timed holds.
- set_index = COUNT(that exercise's sets that day) + 1.
- timestamp is always Date.now().
- set_type defaults to 'normal'.

**Side effects:** Does NOTHING else and validates nothing. The caller must:
- replicate log-exercise.tsx:223-238: round3; addedKg + bodyweightKg for bodyweight/assisted; durationS + addedKg for timed; carry over today's superset label;
- start the rest (scheduleRestAlert, or the screen's restSignal);
- run void updateGymWidget();
- re-read any visible gym screen.
Not needed: useApp().refresh(), microMatch, timestampForDay (those are food-only), and any Health Connect call (it is picked up on the next sync). No haptic.

**Undo:** deleteWorkoutSet(id) + void updateGymWidget(). Optionally also cancelRestAlert() if this set's rest is still the active one; the screen's undoSpoken does not cancel it.

### deleteWorkoutSet — src/lib/db.ts:1028

```ts
export async function deleteWorkoutSet(id: number): Promise<void>
```

**Purpose:** Deletes one set row.

**Side effects:** The caller runs void updateGymWidget() and re-reads screens. Remaining set_index values are not renumbered. The set leaves Health Connect on the next sync (records are deleted and re-inserted). By voice it is immediate only as the Undo of the assistant's own set; any other deletion needs a spoken confirm.

**Undo:** No exact restore: addWorkoutSet creates a new id, timestamp and set_index. Keep the full WorkoutSet if 'undo the undo' is needed.

### setSupersetFor — src/lib/db.ts:1023

```ts
export async function setSupersetFor(exerciseId: number, day: string, label: string | null): Promise<void>
```

**Purpose:** Relabels all of an exercise's sets on a day with a superset label ('A'|'B'|'C'|null).

**Side effects:** A set logged by voice should carry the label that exercise's sets already have today. StrengthPanel does this (log-exercise.tsx:180, 226).

**Undo:** setSupersetFor(exerciseId, day, previousLabel)

### getWorkoutForDay — src/lib/db.ts:1073

```ts
export async function getWorkoutForDay(day: string): Promise<ExerciseSession[]>
```

**Purpose:** Returns the day's sets grouped by exercise, groups ordered by each exercise's first set: {exercise, sets (ALL, warm-ups included, timestamp ascending), volume (working sets, kg), bestSet}.

**Side effects:** Read-only. It is the source for:
- 'same again' (the last non-warm-up set of an exercise);
- 'last set today' (the highest timestamp across groups);
- next-exercise done counts (keep sets with timestamp >= session.startTs, as session.tsx:87 does).

**Undo:** none

### getLastSessionFor — src/lib/db.ts:1109

```ts
export async function getLastSessionFor(exerciseId: number, beforeDay: string): Promise<{ day: string; sets: WorkoutSet[] } | null>   [multi-line in source]
```

**Purpose:** Returns the most recent day strictly before beforeDay on which the exercise was trained, with that day's sets ordered by set_index (warm-ups included).

**Side effects:** Read-only. Feed .sets to suggestNext.

**Undo:** none

### getExercisePR — src/lib/db.ts:1130

```ts
export async function getExercisePR(exerciseId: number): Promise<WorkoutSet | null>
```

**Purpose:** Returns the best non-warm-up set ever: weight_kg DESC then reps DESC (timed: duration_s DESC then weight_kg DESC).

**Side effects:** Read-only. To announce a new PR, call it BEFORE addWorkoutSet and test beats(saved, prior, kind). A null prior means a first-time lift, not a PR.

**Undo:** none

### getRoutines — src/lib/db.ts:1552

```ts
export async function getRoutines(): Promise<Routine[]>
```

**Purpose:** Returns all routines ORDER BY name: {id, name, days (1 = Mon … 7 = Sun; [] = unscheduled), exerciseIds, targetSets: Record<number, number> (missing = no target), isPreset, createdAt}. There is no reps field.

**Side effects:** Read-only. Duplicate names are normal.

**Undo:** none

### getRoutinesForDay — src/lib/db.ts:1670

```ts
export async function getRoutinesForDay(day: string): Promise<Routine[]>
```

**Purpose:** Returns the routines whose days include weekdayOf(day). The order is by NAME; the comment at db.ts:1669 says creation order, which is wrong.

**Side effects:** Read-only.

**Undo:** none

### getRoutineExercises — src/lib/db.ts:1677

```ts
export async function getRoutineExercises(routine: Routine): Promise<Exercise[]>
```

**Purpose:** Returns a routine's exercises in routine order, dropping deleted ids.

**Side effects:** Read-only. The list may include cardio exercises.

**Undo:** none

### getTargetSetsFor — src/lib/db.ts:1652

```ts
export async function getTargetSetsFor(exerciseId: number, day: string): Promise<{ target: number; routineName: string } | null>   [multi-line in source]
```

**Purpose:** Returns the target set count for an exercise. It prefers a routine scheduled on that weekday with a target above 0, and otherwise uses any routine with a target. Log sets shows it as 'N more to finish <routine>'.

**Side effects:** Read-only.

**Undo:** none

### currentBodyweightKg — src/lib/db.ts:910

```ts
export async function currentBodyweightKg(): Promise<number | null>
```

**Purpose:** Returns the latest weigh-in by day (Health Connect imports included), else the profile weight, in kg; null when neither exists.

**Side effects:** Read-only. Bodyweight and assisted sets require a non-null value, which is stored on each set as bodyweightKg.

**Undo:** none

### weekdayOf — src/lib/db.ts:1639

```ts
export function weekdayOf(day: string): number
```

**Purpose:** Returns 1 = Monday … 7 = Sunday for a YYYY-MM-DD key. Routine days use this numbering.

**Side effects:** Pure.

**Undo:** none

### addCardioEntry / deleteCardioEntry — src/lib/db.ts:1415

```ts
export async function addCardioEntry(exerciseId: number, entry: NewCardio, day: string): Promise<void>   [multi-line in source]; export async function deleteCardioEntry(id: number): Promise<void> (db.ts:1449)
```

**Purpose:** Cardio exercises (muscleGroup 'cardio') never take sets. They log NewCardio {minutes, distanceKm?, level?, calories?, floors?, feet?}.

**Side effects:** Returns NO id. Calories feed DayLog.burnedCalories, so call useApp().refresh(), which also refreshes both widgets. If the user's exercise add-back is above 0%, logging cardio raises the day's calorie target (targets.ts:212). Sessions and planned rows never count cardio.

**Undo:** No exact undo: there is no returned id. New code must return lastInsertRowId (or query the newest row); then deleteCardioEntry(id) + refresh().

### bodyweightShare — src/lib/exercises.ts:37

```ts
export function bodyweightShare(name: string): number
```

**Purpose:** Returns the share of body weight a move lifts: 'Push-Up' 0.64, everything else (custom exercises included) 1.

**Side effects:** Pure. Pass it to effectiveLoadKg for bodyweight AND assisted kinds.

**Undo:** none

### effectiveLoadKg — src/lib/setFormat.ts:65

```ts
export function effectiveLoadKg(kind: ExerciseKind, enteredKg: number, bodyweightKg: number, share: number): number
```

**Purpose:** Computes the stored load:
- bodyweight: max(0, bw × share + entered);
- assisted: max(0, bw × share − entered);
- weight and timed: max(0, entered).

**Side effects:** Pure.

**Undo:** none

### setLabel (+ loadLabel, formatDuration) — src/lib/setFormat.ts:37

```ts
export function setLabel(s: WorkoutSet, kind: ExerciseKind, unit: WeightUnit): string
```

**Purpose:** Formats a set as '60 kg × 8', 'BW + 10 kg × 8', 'Assist 20 kg × 10', 'No assist × 10', '12 reps', '1:30' or '45 s · +10 kg'. Helpers: loadLabel (:23), formatDuration (:13).

**Side effects:** Pure. The text is for screens, not text-to-speech ('×', 'BW').

**Undo:** none

### beats — src/lib/setFormat.ts:47

```ts
export function beats(a: WorkoutSet, b: WorkoutSet, kind: ExerciseKind): boolean
```

**Purpose:** Strictly true when a beats b. Timed: the longer hold wins, ties go to the heavier. Otherwise the heavier set wins, ties go to more reps.

**Side effects:** Pure. It ignores set_type, so filter warm-ups yourself.

**Undo:** none

### bestOf — src/lib/setFormat.ts:57

```ts
export function bestOf(sets: WorkoutSet[], kind: ExerciseKind): WorkoutSet | null
```

**Purpose:** Returns the best non-warm-up set according to beats().

**Side effects:** Pure.

**Undo:** none

### parseSpokenSet — src/lib/voiceSet.ts:147

```ts
export function parseSpokenSet(said: string, opts: { unit: WeightUnit; kind: ExerciseKind }): SpokenSetResult
```

**Purpose:** Turns spoken set words into {ok:true, set: SpokenSet} or {ok:false, message}.

SpokenSet fields:
- weightKg: number|null. The ENTERED amount (load / weight added / assist) in kg, 3 dp; 0 = bodyweight only or no assist.
- reps: number|null (floored).
- seconds: number|null.
- setType: SetType|null.
- rpe: number|null (1-10 in 0.5 steps).
- same: boolean.

It fails only for:
- reps outside 1-100;
- seconds outside 1-3600;
- weight above 500 kg / 1100 lb in the SPOKEN unit;
- nothing recognised ('Didn’t catch a set in that.').

Missing reps or weight come back as null, not as an error. 'same again' gives {same:true, everything else null}; 'same weight for 10' gives {same:true, reps:10}.

**Side effects:** Pure and never guesses reps. The caller fills nulls and asks for missing reps or seconds (log-exercise.tsx:267-276). Pass it ONLY the set words: number words or digits in exercise names corrupt the weight. Its cases are tested in e2e/unit/voiceset.test.js.

**Undo:** none

### voiceExample — src/lib/voiceSet.ts:263

```ts
export function voiceExample(kind: ExerciseKind, unit: WeightUnit): string
```

**Purpose:** Returns an example phrase for each kind and unit, e.g. 80 kilos for 8, 185 pounds for 5, bodyweight for 12, assist 30 for 10, 45 seconds. The screen appends 'Try <example>.' to every error.

**Side effects:** Pure.

**Undo:** none

### logSet (component-internal, NOT exported) — src/app/log-exercise.tsx:223

```ts
const logSet = async (v: { enteredKg: number; reps: number; seconds: number; type: SetType; rpe: number | null }) => {   // returns { id, label: setLabel(saved, kind, unit) }
```

**Purpose:** The single set-saving path on Log sets, a closure inside StrengthPanel. In order:
1. round3 the values.
2. Bodyweight/assisted: loadKg = effectiveLoadKg(kind, entered, bodyweight, share), plus addedKg and bodyweightKg.
3. Timed: durationS, and addedKg when above 0.
4. reps = 0 for timed.
5. addWorkoutSet(exercise.id, round3(loadKg), reps, day, extra), where day = useApp().day.
6. setSetType('normal') and setRpe(null).
7. await load().
8. setRestSignal(n+1), which makes RestTimer.start call scheduleRestAlert(now + restSeconds, exercise.name).
9. void updateGymWidget().

**Side effects:** No haptic, no PR event, no store refresh, no Health Connect write. It cannot be called from outside the component: replicate it or expose it (see recommendations).

**Undo:** deleteWorkoutSet(id) + load() + updateGymWidget() (what undoSpoken does)

### onSpoken (component-internal, NOT exported) — src/app/log-exercise.tsx:262

```ts
const onSpoken = async (heard: string) => {
```

**Purpose:** The 'Say your set' handler. In order:
1. parseSpokenSet(heard, {unit, kind}). !ok shows the error plus 'Try <example>.'
2. No body weight for a bodyweight/assisted kind: show the refusal.
3. Weight: p.weightKg, else the on-screen ruler (the ruler even without 'same'; 0 when empty).
4. Reps/seconds: p.reps, else the field ONLY if p.same. If missing, ask 'How many reps?' or 'How long did you hold it?' and keep the heard weight on the ruler.
5. Write the fields back, so 'same again' repeats this set.
6. logSet with type p.setType ?? the chip and rpe p.rpe ?? the chip.
7. Show 'Logged <label>' with Undo.

**Side effects:** Returns nothing. The result is only in component state (setSpoken), so a voice assistant cannot read back what happened. Fed by SayYourSet (log-exercise.tsx:678) through startVoice(cb, {single:true}).

**Undo:** undoSpoken (log-exercise.tsx:284): deleteWorkoutSet(loggedId), setSpoken(null), load(), void updateGymWidget(). It leaves the rest countdown running.

### RestTimer (component) — src/components/rest-timer.tsx:39

```ts
export function RestTimer({ seconds, onChangeSeconds, restartSignal, label }: RestTimerProps)
```

**Purpose:** The on-screen rest countdown on Log sets.
- Its internal start(duration) calls scheduleRestAlert(endAt, label) (:56-65).
- Its internal stop() calls cancelRestAlert() (:67-71).
- It restarts when restartSignal changes (:74-80).
- At 0 it calls restDoneBuzz() (:82-94).
- It resumes activeRest() ONLY at mount (:42-45).
- It marks setRestTimerOnScreen(true) while focused (:49-54).
- Slider range 90-300 s in 15 s steps (REST_MIN/MAX_SECONDS :12-13).

**Side effects:** start and stop are closures and cannot be called from outside. It never sees a rest started or stopped elsewhere while mounted.

**Undo:** n/a

### scheduleRestAlert — src/lib/restAlert.ts:72

```ts
export async function scheduleRestAlert(endsAt: number, exercise?: string): Promise<void>
```

**Purpose:** Starts a rest ending at endsAt (ms) and never throws.

On Android:
- sets restEndsAt and restLabel;
- fires onRestChange listeners, which run updateGymWidget through update.tsx:31 (again about 1 s after the end);
- cancels the previous alert;
- asks for notification permission if needed;
- schedules 'Rest’s up' (id 'macrosnap-rest', channel 'rest-timer', DATE trigger);
- shows the lock-screen countdown (nativeModule.showRestCountdown).

On web (restAlert.web.ts:27) it only records the end time in memory.

**Side effects:** - Does not reach an on-screen RestTimer.
- If Log sets is focused, the notification is shown silently (reminders.ts:23), so nothing alerts at zero.
- May pop the permission dialog. If permission is denied it returns after updating state and the widget.
- Use getRestSeconds() for the length unless one was spoken.

**Undo:** cancelRestAlert(), or scheduleRestAlert(previous.endsAt, previous.label) if a rest was running before (capture activeRest() first).

### cancelRestAlert — src/lib/restAlert.ts:100

```ts
export async function cancelRestAlert(): Promise<void>
```

**Purpose:** Clears the rest state and fires onRestChange (widget). On Android it also cancels and dismisses the notification and clears the native countdown. On web it clears memory only.

**Side effects:** An on-screen RestTimer keeps counting and still buzzes at zero; stopping it needs a bridge to its stop().

**Undo:** scheduleRestAlert(prev.endsAt, prev.label ?? undefined) when prev.endsAt > Date.now()

### activeRest — src/lib/restAlert.ts:46

```ts
export function activeRest(): { endsAt: number; label: string | null } | null
```

**Purpose:** Returns the running rest (endsAt > now) or null. Answers 'how long left?' as Math.ceil((endsAt - Date.now())/1000). Identical on web (restAlert.web.ts:12).

**Side effects:** Read-only. Module memory only: lost if the JS runtime restarts.

**Undo:** none

### onRestChange — src/lib/restAlert.ts:26

```ts
export function onRestChange(fn: () => void): () => void
```

**Purpose:** Subscribes to rest start, stop and run-out; returns an unsubscribe. The Gym widget already uses it (update.tsx:31). On web it is a no-op (restAlert.web.ts:19).

**Side effects:** Usable on Android to keep RestTimer or the assistant in sync. It cannot be used for this on web.

**Undo:** call the returned unsubscribe

### inAppTimerHandlesAlert / setRestTimerOnScreen — src/lib/restAlert.ts:55

```ts
export function inAppTimerHandlesAlert(): boolean   |   export function setRestTimerOnScreen(onScreen: boolean): void (restAlert.ts:50)
```

**Purpose:** inAppTimerHandlesAlert() is true when timerOnScreen is set and AppState is active. The notification handler then shows the rest alert with no banner, list entry or sound (reminders.ts:19-26). RestTimer sets the flag on focus and clears it on blur. On web the check is always true and the setter is a no-op.

**Side effects:** An assistant that speaks 'rest's up' itself could set the flag, but RestTimer's blur cleanup resets it to false.

**Undo:** setRestTimerOnScreen(previous)

### getRestSeconds / setRestSeconds — src/lib/settings.ts:126

```ts
export async function getRestSeconds(): Promise<number>   |   export async function setRestSeconds(seconds: number): Promise<void> (settings.ts:133)
```

**Purpose:** The default rest length, stored under key 'macrosnap.restSeconds' (backed up). Reads default to 120 and are clamped to 90-300. Writes store Math.round(seconds) without clamping.

**Side effects:** An open Log sets keeps the value it loaded at mount (log-exercise.tsx:189). A value outside 90-300 is silently clamped on the next read.

**Undo:** setRestSeconds(previous)

### getWeightUnit — src/lib/settings.ts:72

```ts
export async function getWeightUnit(): Promise<WeightUnit>
```

**Purpose:** The display unit outside React; inside components use useApp().unit. Stored values are always kg.

**Side effects:** Read-only. Pass it as parseSpokenSet's unit and use it to format speech.

**Undo:** none

### updateGymWidget — src/widget/update.tsx:21

```ts
export async function updateGymWidget(): Promise<void>
```

**Purpose:** Recomputes gymSummary() and re-renders the Android 'Gym' widget. Never throws. On web it is a no-op (update.web.ts:3).

**Side effects:** - Call void updateGymWidget() after every set add or delete and every session start, finish or discard.
- Rest changes trigger it automatically through onRestChange.
- useApp().refresh() also runs it via updateWidget() (store.tsx:104), but sets don't need refresh().

**Undo:** none (idempotent)

### gymSummary — src/widget/gymSummary.ts:41

```ts
export async function gymSummary(today = dayKey()): Promise<GymSummary>
```

**Purpose:** The Gym widget's data:
- next: the first routine by name scheduled on a day from today up to +7 days. The search starts tomorrow once a non-warm-up set exists today (:43-55). Only when NO routine has any day does it use the suggestSplit slot label (:56-64).
- last: splitName of the last strength day, with an agoLabel.
- weekDays/weekSets since Monday (non-warm-up, non-cardio).
- restEndsAt/restLabel from activeRest().
- live session {name, startTs}.

**Side effects:** Read-only. The title and when strings are speakable, so it can serve as 'what's next / status' context for the assistant.

**Undo:** none

### suggestSplit (+ getPersonal) — src/lib/personal.ts:122

```ts
export function suggestSplit(p: Personal): SplitPlan   |   export const getPersonal = () => getJsonPref<Personal>(PERSONAL_KEY, DEFAULT_PERSONAL); (personal.ts:43)
```

**Purpose:** The split from onboarding answers: SplitPlan {name, days: {weekday: 'Mon'..'Sat', label}[], why}.
- Days per week are clamped to 2-6; weekday table at :113.
- Labels include 'Full body', 'Upper', 'Lower', 'Push', 'Pull', 'Legs', 'Chest', 'Squat + bench', 'Bench focus' and similar.
- Today's slot: days.find(d => d.weekday === ['', 'Mon', ..., 'Sun'][weekdayOf(today)]) (gymSummary.ts:24, 61).

**Side effects:** suggestSplit is pure; getPersonal reads a pref. A slot is only a label with no exercises, and there is never a Sunday slot.

**Undo:** none

### splitName — src/lib/split.ts:9

```ts
export function splitName(sessions: ExerciseSession[]): string
```

**Purpose:** Names a LOGGED day by the muscle groups it hit: Push, Pull, Legs, Upper body, Full body, Arms, Core, Cardio or Workout. Used for the widget's 'last workout'. It is NOT the planned split.

**Side effects:** Pure.

**Undo:** none

### restDoneBuzz — src/lib/buzz.ts:4

```ts
export function restDoneBuzz(): void
```

**Purpose:** Vibrates [0,400,200,400,200,400]. On web it calls navigator.vibrate and plays a 3-note chime, but only if an earlier tap unlocked audio (buzz.web.ts:31-51). Only RestTimer calls it, at zero.

**Side effects:** Does nothing else. When no RestTimer is mounted (and always on web), the assistant must call it and speak the alert itself.

**Undo:** none

### matchesSearch — src/lib/search.ts:27

```ts
export function matchesSearch(haystack: string, query: string): boolean
```

**Purpose:** Token-subset name matching with a run-together fallback ('legpress'). ExercisePicker uses it (workouts.tsx:421). It works as a candidate filter for spoken exercise and routine names.

**Side effects:** Pure.

**Undo:** none

## Sequences

### Start a workout from a spoken routine name, and undo it

1. [anywhere] const live = await getActiveSession() (src/lib/workout.ts:53). If one is live, do NOT call startSession: it would silently end it at workout.ts:63 and that can't be reversed. Say '<live.name ?? Workout> has been going N min. Finish it first?' and stop.
2. [anywhere] const routines = await getRoutines() (db.ts:1552, sorted by name). Get candidates with matchesSearch(r.name, spokenName) (search.ts:27), or have the AI return routine_id from a provided id|name list and check that the id exists.
3. [anywhere] Several matches are normal: 'Push' exists in lib/routines.ts:160 and :203, and applySplit never dedupes (routines.tsx:59-73). Prefer r.days.includes(weekdayOf(dayKey())) (db.ts:1639); if still ambiguous, ask. If nothing matches, say so and read out the names.
4. [anywhere] const exs = await getRoutineExercises(routine) (db.ts:1677; keeps routine order and drops deleted ids).
5. [needs new code] Build planned: PlannedExercise[] yourself; no existing code converts a routine. Each item is { exerciseId: e.id, sets: routine.targetSets[e.id] || DEFAULT, reps: ... }. sets must be at least 1, because session.tsx:226 marks 0 as complete. Routine has no reps, so e.g. use suggestNext((await getLastSessionFor(e.id, dayKey()))?.sets ?? [], unit, e.kind)?.reps ?? REP_RANGE.low (8); for timed moves use suggestion.seconds or a fixed hold. Decide whether to drop cardio exercises: cardio entries never count as done in a session.
6. [anywhere] const s = await startSession(routine.name, planned) (workout.ts:59); void updateGymWidget() (src/widget/update.tsx:21).
7. [UI, optional] router.push('/session') shows the clock and plan; the screen loads on focus. The AI bubble is hidden there (ai-bubble.tsx:18). An already-open /session won't refresh until it is refocused.
8. [anywhere] Say: 'Started <name>, <n> exercises. First up: <exs[0].name>, <sets> sets of <reps>.'
9. [anywhere] UNDO: await discardSession(s.id) (workout.ts:74); void updateGymWidget(); if /session is showing it, router.back() (as session.tsx:292). This is exact only because step 1 refused to auto-close a live session.

### Start today's planned day (routine or split), and undo it

1. [anywhere] Check getActiveSession() exactly as in the routine flow.
2. [anywhere] const today = dayKey(); const todays = await getRoutinesForDay(today) (db.ts:1670). The order is BY NAME, which is the same first-by-name pick the widget makes (gymSummary.ts:53). One routine: use it. Several: ask, or take todays[0] to match the widget. Then continue with routine-flow steps 4-9.
3. [anywhere] If todays is empty but some routine has days, today is a rest day in the user's plan. Say 'Rest day. Next is <(await gymSummary()).next.title> <when>' (gymSummary.ts:41) and offer an empty workout. The split is the fallback only when NO routine has any day (gymSummary.ts:50, 56).
4. [anywhere] Split fallback: const split = suggestSplit(await getPersonal()) (personal.ts:122/43); const slot = split.days.find(d => d.weekday === ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][weekdayOf(today)]) (gymSummary.ts:24, 61). With no slot (always the case on Sunday, personal.ts:113) say 'Rest day today'.
5. [needs new code] A slot is only a label (e.g. 'Push', 'Upper', 'Full body', 'Squat + bench'), with no exercises. Either:
- startSession(slot.label, []) followed by void updateGymWidget(); or
- planWorkout(focus, minutes) (workout.ts:488). This is a SECOND AI call. Map Push to 'push', Pull to 'pull', Legs/Lower to 'legs', Upper to 'upper', Full body to 'full', and anything else to 'auto'. Read the plan back and only after a spoken yes call startSession(plan.name, plan.planned), as session.tsx:194-209 does.
6. [anywhere] UNDO: discardSession(s.id) + void updateGymWidget().

### Start an empty workout, and undo it

1. [anywhere] Check getActiveSession(); if a session is live, offer to resume it (router.push('/session')) instead.
2. [anywhere] const s = await startSession(); void updateGymWidget() (as session.tsx:156). The UI equivalent is router.push({ pathname: '/session', params: { start: '1' } }): session.tsx:77-83 starts a session only when none is live and refreshes the widget.
3. [anywhere] UNDO: discardSession(s.id) + void updateGymWidget().

### Log a set for an exercise named in speech ('bench 80 for 8') from anywhere, and undo it

1. [anywhere] const all = await getExercises() (db.ts:940). findExerciseIdsByName is exact full-name only (db.ts:1684), so 'bench' fails. Get candidates with matchesSearch(e.name, 'bench') (search.ts:27), or have the AI return exercise_id from an id | name | kind list and validate it, as planWorkout does (workout.ts:514-516). Rank candidates: in the active session's plan, then today's routine (getRoutinesForDay(dayKey())), then trained most recently (getWorkoutForDay(dayKey()) / getLastSessionFor). Still ambiguous: ask.
2. [anywhere] If exercise.muscleGroup === 'cardio', this is not a set. Use addCardioEntry(id, {minutes, distanceKm, level, calories, floors, feet}, day) (db.ts:1415; returns no id) plus useApp().refresh() for burnedCalories, then stop.
3. [anywhere] const r = parseSpokenSet(setWordsOnly, { unit, kind: exercise.kind }) (voiceSet.ts:147). Strip the exercise words first: in 'one arm row 30 for 10' the weight becomes 1. If !r.ok, say r.message + ' Try ' + voiceExample(kind, unit).
4. [anywhere] For kind 'bodyweight' or 'assisted': const bw = await currentBodyweightKg() (db.ts:910). If it is null, say 'Log your body weight first: it counts toward the load.' (log-exercise.tsx:265) and stop.
5. [anywhere] Fill the nulls. Away from the screen there are no rulers.
- day = dayKey(); sets = (await getWorkoutForDay(day)).find(g => g.exercise.id === id)?.sets ?? [].
- source = the last non-warm-up set in sets (same rule as log-exercise.tsx:210).
- enteredKg = r.set.weightKg ?? (source ? (bodyKind && source.bodyweightKg != null ? (source.addedKg ?? 0) : source.weightKg) : ASK) (rule from log-exercise.tsx:195).
- reps = r.set.reps ?? (r.set.same ? source?.reps : null); timed: seconds = r.set.seconds ?? (r.set.same ? source?.durationS : null).
- Missing reps: ask 'How many reps?'. Missing seconds (timed): ask 'How long did you hold it?'. Never guess (log-exercise.tsx:271-276).
- No weight and no source set: ask, never log a silent 0 kg.
6. [anywhere] const prior = await getExercisePR(id) (db.ts:1130). Read it BEFORE inserting.
7. [anywhere] Replicate logSet (log-exercise.tsx:223-238):
- round3 = n => Math.round(n*1000)/1000; loadKg = enteredKg.
- extra: SetExtras = { setType: r.set.setType ?? 'normal', rpe: r.set.rpe ?? null, superset: sets.find(x => x.superset)?.superset ?? null }.
- Bodyweight/assisted: loadKg = effectiveLoadKg(kind, enteredKg, bw, bodyweightShare(exercise.name)); extra.addedKg = round3(enteredKg); extra.bodyweightKg = bw.
- Timed: extra.durationS = seconds; extra.addedKg = enteredKg > 0 ? round3(enteredKg) : null; reps = 0.
- const setId = await addWorkoutSet(id, round3(loadKg), reps, day, extra) (db.ts:998).
8. [anywhere, see the Log sets caveat] const before = activeRest(); const endsAt = Date.now() + (await getRestSeconds()) * 1000; await scheduleRestAlert(endsAt, exercise.name) (restAlert.ts:72). On Android this also refreshes the widget and sets up the notification and lock-screen countdown. On web nothing will alert at zero, so the assistant must run its own countdown that calls restDoneBuzz() and speaks. If Log sets is open for this exercise, restart ITS timer instead (needs new code); a direct call leaves the on-screen timer idle and the notification silent (reminders.ts:23).
9. [anywhere] void updateGymWidget() (update.tsx:21). Not needed: useApp().refresh(), microMatch, timestampForDay (food only), and any Health Connect call (sent on the next sync).
10. [anywhere] Build saved: WorkoutSet like log-exercise.tsx:246-250. Speak a TTS-friendly version of setLabel(saved, kind, unit), e.g. 'Logged 80 kilos for 8'. Add a PR line when prior && saved.setType !== 'warmup' && beats(saved, prior, kind). With no prior, say 'first time logged'. In a live planned session add 'set k of n'.
11. [anywhere] UNDO (immediate, no confirm): await deleteWorkoutSet(setId) (db.ts:1028); void updateGymWidget(); if activeRest()?.endsAt === endsAt, either cancelRestAlert() or restore `before` (the screen's undo leaves the rest running; pick one behaviour); re-read any visible gym screen (needs new code).

### Log a set for the exercise currently open on Log sets

1. [needs new code] Detect the open screen. Today nothing exposes it: usePathname() === '/log-exercise' plus useGlobalSearchParams().id would work, but no component reads global params. Better: StrengthPanel registers a sink while mounted, holding exerciseId, day, kind, onSpoken, undo, restartRest/stopRest and the current field values.
2. [needs Log sets] Pass the raw set words to the sink's onSpoken(heard) (log-exercise.tsx:262). It parses with the screen's unit and kind; takes weight from the ruler even without 'same' and reps/seconds from the fields only with 'same'; refuses without body weight; logs through logSet to useApp().day (possibly a browsed past day); restarts RestTimer through restSignal (scheduleRestAlert with the saved length); runs updateGymWidget; reloads; and shows 'Logged <label>' with Undo. onSpoken must be changed to return { loggedId, label } | { error } so the assistant can speak the result (today it only sets state).
3. [needs Log sets] UNDO: the screen's undoSpoken (log-exercise.tsx:284) runs deleteWorkoutSet(loggedId) + load() + updateGymWidget(). The rest keeps running.
4. [anywhere, fallback] With no sink, use the 'from anywhere' flow with day = useApp().day. The open screen stays stale until it remounts, and its RestTimer neither shows nor buzzes the new rest.

### 'Same again'

1. [needs Log sets] On screen: onSpoken('same again') gets {same:true} and reuses the weight and reps/seconds currently on the rulers. After a set is logged they hold that set (log-exercise.tsx:277-280); otherwise they were prefilled from the last working set today or the suggestion (:208-214). Set type and RPE come from the chips, which reset to normal/none after each set (:239-241).
2. [anywhere] Off screen, find the exercise: the one named, else the exercise of the newest set today. There is no helper: take the highest timestamp across (await getWorkoutForDay(dayKey())) groups (new code). Nothing today: say 'Nothing to repeat yet'.
3. [anywhere] Source = the last non-warm-up set of that exercise today. enteredKg follows the rule at log-exercise.tsx:195; reps = source.reps (timed: seconds = source.durationS); setType 'normal'; rpe null. Then follow the 'from anywhere' flow steps 6-11: PR read, insert, rest, widget, speech, undo.
4. [anywhere] Parser note: 'same', 'repeat', 'ditto', 'again' or 'another' anywhere in the phrase sets same: true (voiceSet.ts:161). Numbers that were said still override, so 'another one, 85 for 6' logs 85 × 6.

### Rest timer: start, stop, 'how long left?', change the default

1. [anywhere] START: const before = activeRest(); secs = the spoken length or await getRestSeconds() (settings.ts:126; default 120, reads clamped to 90-300); await scheduleRestAlert(Date.now() + secs*1000, exerciseName?) (restAlert.ts:72). Android refreshes the widget through onRestChange and schedules the notification and lock-screen countdown; it may ask for notification permission. Web keeps memory only, so the assistant needs its own timer that calls restDoneBuzz() and speaks. [needs Log sets bridge] If Log sets is focused, call its restart instead, or nothing alerts at zero (reminders.ts:23). UNDO: cancelRestAlert(), or scheduleRestAlert(before.endsAt, before.label) when before was running.
2. [anywhere] STOP: const before = activeRest(); await cancelRestAlert() (restAlert.ts:100). This clears state, the notification and the countdown, and refreshes the widget. [needs Log sets bridge] An open RestTimer keeps counting and buzzes unless its stop() is called. UNDO: scheduleRestAlert(before.endsAt, before.label ?? undefined) if before.endsAt > Date.now().
3. [anywhere] HOW LONG LEFT: const r = activeRest() (restAlert.ts:46). If null, say 'No rest running'. Otherwise secs = Math.ceil((r.endsAt - Date.now())/1000); say m:ss plus the r.label exercise, e.g. '1 minute 12 left before your next set of Lat Pulldown'. This works on Android and web.
4. [anywhere] CHANGE DEFAULT: const prev = await getRestSeconds(); await setRestSeconds(n) (settings.ts:133). Values outside 90-300 are stored but clamped on read, so tell the user. An open Log sets keeps its old slider value until it remounts. UNDO: setRestSeconds(prev).

### 'Next exercise' in the active session or today's routine

1. [anywhere] const a = await getActiveSession(). If a?.planned.length:
- logged = (await getWorkoutForDay(a.day)), with each group's sets filtered to timestamp >= a.startTs (session.tsx:87);
- done(exId) = that exercise's non-warm-up count;
- next = a.planned.find(p => done(p.exerciseId) < p.sets) (new helper; mirrors session.tsx:224-226).
No next: say 'Plan done. Finish the workout?'
2. [anywhere] No plan (empty session, or no session): routine = (await getRoutinesForDay(dayKey()))[0]. Walk routine.exerciseIds in order with target = routine.targetSets[id] (or getTargetSetsFor(id, dayKey()), db.ts:1652) and done from getWorkoutForDay(dayKey()). next = the first with done < (target || 1). No routine today: say there's no plan and suggest naming an exercise.
3. [anywhere] Speak: the exercise name, 'set <done+1> of <p.sets>, target <p.reps> reps' (seconds for timed), plus suggestNext((await getLastSessionFor(next.exerciseId, dayKey()))?.sets ?? [], unit, kind)?.reason.
4. [UI] Open it the way session.tsx:102-106 does: setDay(dayKey()); router.push({ pathname: '/log-exercise', params: { id: String(next.exerciseId) } }). Navigation only: the undo is router.back().

### Finish the workout and speak the summary (and discard)

1. [anywhere] const a = await getActiveSession(). If none, say 'No workout running'. finishSession itself doesn't check (workout.ts:68-71).
2. [anywhere] await finishSession(a.id); void updateGymWidget(); const s = await getSession(a.id) (gives the real endTs); const sum = await sessionSummary(s!) (workout.ts:106).
3. [anywhere] Speak: '<s.name ?? Workout> done: <sum.minutes> minutes, <sum.workSets> sets, <Math.round(kgToUnit(sum.volumeKg, unit))> <unit> of volume'. Add '<sum.prs> PRs: <sum.exercises.filter(e => e.pr) names>' and optionally the muscles (sum.muscles). Each exercise's best can be spoken from setLabel(e.best, e.exercise.kind, unit). With no sets, say 'No sets logged' (session.tsx:118). The +25 XP for finishing (xpFor, workout.ts:417) is not in the summary.
4. [UI] router.replace({ pathname: '/session', params: { summary: String(a.id) } }) (session.tsx:282) shows the same summary.
5. [needs new code] UNDO finish: none exists. A reopenSession(id) would run UPDATE workout_sessions SET end_ts = NULL WHERE id = ?, only when no other session is live, then updateGymWidget(). Health Connect needs no step: the session goes out only on the next sync.
6. [anywhere] DISCARD is a delete. Ask for a spoken yes first; confirmDestructive (lib/confirm.ts:11) is a visual dialog voice can't answer. Then discardSession(a.id) + void updateGymWidget(); sets stay in the log. Undo: none (the row is deleted).

### Undo the last set / delete a set

1. [anywhere] If the assistant logged the set: pop {setId, endsAt, before} from its undo stack. deleteWorkoutSet(setId) (db.ts:1028); void updateGymWidget(); optionally restore or cancel the rest when activeRest()?.endsAt === endsAt; refresh visible screens (new emitter). No confirm is needed: this is the Undo of an exact-number action.
2. [needs new code] 'Delete my last set' for a set the user logged by tapping: no helper exists. Take the highest timestamp across getWorkoutForDay(dayKey()), or add SELECT * FROM workout_sets ORDER BY timestamp DESC LIMIT 1. Say '<exercise>: <setLabel> — delete it?' and wait for a spoken yes (any delete needs one). Then deleteWorkoutSet(id) + void updateGymWidget().
3. [anywhere] There is no exact re-insert: addWorkoutSet gives a new id, timestamp and set_index. Keep the deleted WorkoutSet in memory if 'undo that' should re-add it as a new row.

## Gotchas

- startSession() silently ends any live session first (workout.ts:63). That session then counts as finished: +25 XP and badges via trainingStats (workout.ts:400-408), an entry in recentSessions, and export to Health Connect as a workout. discardSession(newId) does not reopen it, so 'undo start' is only exact if starting is refused while getActiveSession() is non-null.
- Nothing starts a routine as a session.
- routines.tsx has no Start button.
- The Gym tab's 'Start workout' only opens /session (workouts.tsx:183).
- session.tsx starts sessions only empty, through ?start=1, or from planWorkout (AI).
Routine has no reps and targetSets may be missing, while PlannedExercise requires both sets and reps. A planned item with sets 0 shows as complete (session.tsx:226).
- getRoutinesForDay() returns routines in NAME order: getRoutines uses ORDER BY name (db.ts:1554). Its comment 'in the order they were created' (db.ts:1669) is wrong. gymSummary also picks the first by name (gymSummary.ts:53).
Duplicate routine names are normal: 'Push' exists in the ppl-5 split (lib/routines.ts:160) and as a standalone template (:203), and applySplit never dedupes (routines.tsx:59-73).
- A split day from suggestSplit (personal.ts:122):
- is only a label, with no exercises;
- never falls on Sunday (the weekday table at personal.ts:113 stops at Sat);
- uses days per week clamped to 2-6;
- is used by the widget only when NO routine has any scheduled day (gymSummary.ts:50, 56).
splitName() in split.ts names a LOGGED day; it is not the plan.
- Which day a set lands on:
- Log sets uses useApp().day (log-exercise.tsx:51, 238). That day is shared with the Today and Gym tabs and can be a browsed past day.
- session.tsx forces setDay(dayKey()) before opening an exercise (:104).
- addWorkoutSet always stamps timestamp = Date.now() (db.ts:1014), whatever the day.
Sets join a session only through day = session.day plus the timestamp window (workout.ts:109, session.tsx:87); there is no session_id. So past-day sets never join a session, and sets logged after midnight can drop out of a session that started before midnight.
- Open screens go stale:
- StrengthPanel re-reads only on mount, when [exercise.id, day] changes, and after its own actions (log-exercise.tsx:168-190). It does not re-read on focus.
- The Gym tab (workouts.tsx:84) and session screen (session.tsx:91) re-read only on focus.
- There is no event bus anywhere in src.
A voice write while one of these screens is visible does not show until it remounts or regains focus.
- RestTimer reads activeRest() only at mount (rest-timer.tsx:42-45) and restarts only when the parent bumps restartSignal (:74-80).
- scheduleRestAlert() called from outside while Log sets is focused: the on-screen timer stays idle, and inAppTimerHandlesAlert() is true, so the 'Rest’s up' notification shows silently (reminders.ts:19-26). Nothing alerts at zero.
- cancelRestAlert() called from outside: the on-screen countdown keeps running and still buzzes at zero (rest-timer.tsx:82-94).
- Web build:
- restAlert.web.ts keeps the end time in memory only: no notification, no lock-screen countdown.
- onRestChange is a no-op and inAppTimerHandlesAlert() is always true.
- The only rest-end signal is a mounted RestTimer calling restDoneBuzz(). Its chime plays only if an earlier tap unlocked audio (buzz.web.ts:31-51).
- updateWidget and updateGymWidget are no-ops (update.web.ts).
- scheduleRestAlert() can open Android's notification-permission dialog mid-conversation (restAlert.ts:78-80). If permission is denied it returns quietly after setting state and refreshing the widget, with no alert and no lock-screen countdown.
- Logging a set or setting a PR fires no haptic or buzz; log-exercise.tsx imports no haptics. The only buzz is restDoneBuzz() at rest end, called from RestTimer (rest-timer.tsx:89). PR is display only: the PR card and badge come from re-reading getExercisePR after load (log-exercise.tsx:172, 630).
- PR definitions disagree:
- getExercisePR/beats: heaviest, then most reps (timed: longest, then heaviest); warm-ups excluded (db.ts:1130, setFormat.ts:47).
- Log sets badge: the set whose id equals the current PR (log-exercise.tsx:630). The trend arrow means 'beats any set from last session' (:629).
- sessionSummary: best working weight strictly above MAX(weight_kg) before the session. Reps are ignored and a first-ever exercise is never a PR (workout.ts:117-131).
- trainingStats: weight (or duration) strictly above the previous best (workout.ts:367-376).
For a 'new PR' line at log time, read getExercisePR() BEFORE the insert.
- Health Connect is never written when a set is logged or undone, or when a session starts or finishes. Workouts go out only in sync():
- autoSync() on Today-tab mount: at most hourly, last 7 days, only if enabled ((tabs)/index.tsx:58, healthConnect.ts:401-411);
- manual Sync now: 30 days (components/health-connect-card.tsx:85-118).
Each sync deletes this app's ExerciseSession records for the range and re-inserts them (healthConnect.ts:374-389), so undos and deletes propagate with no extra step. A live (unfinished) session exports as loose sets; sessions under 60 s are skipped (workout.ts:576).
- Sets live outside the store. useApp().refresh() re-reads meals, water and cardio calories (DayLog, db.ts:611-619) and calls updateWidget().
- After a strength set it is NOT needed; call updateGymWidget().
- After a cardio entry it IS needed (burnedCalories).
Cardio calories also raise the day's calorie target when the user's exercise add-back is above 0% (targets.ts:154, 212). That is a side effect of logging, not a target edit.
- The X on a set in Log sets' 'Today' list deletes without refreshing the widget (log-exercise.tsx:653-657), unlike undoSpoken (:289). Voice deletes should call updateGymWidget().
deleteWorkoutSet doesn't renumber set_index, and addWorkoutSet uses COUNT + 1 (db.ts:1006-1014), so set_index can repeat after a delete. Screens number sets by list position.
- parseSpokenSet:
- weightKg is the ENTERED amount: the load for weight/timed, the weight ADDED for bodyweight, the ASSIST for assisted. The stored weight_kg must go through effectiveLoadKg(kind, entered, bw, bodyweightShare(name)).
- A unit word in speech overrides the display unit ('185 pounds' in kg mode gives 83.9 kg).
- 'same', 'repeat', 'ditto', 'again' or 'another' anywhere sets same: true (voiceSet.ts:161).
- A lone number is reps, except for kind 'weight' when it is above 30 or fractional (voiceSet.ts:221-225).
- m:ss means seconds only for timed kinds (voiceSet.ts:128-130).
- Give parseSpokenSet ONLY the set words. It ignores exercise words but not numbers inside them: 'one arm dumbbell row 30 for 10' becomes weight 1, because 'one' turns into 1 and the bare numbers are [1, 30] (voiceSet.ts:204-236). Custom names with digits break it the same way.
- Log sets fills an unspoken weight from the ruler even without 'same' (log-exercise.tsx:267; an empty ruler gives 0 kg). It takes reps/seconds from the fields ONLY with 'same' (:268-269). Missing reps asks 'How many reps?' and a missing hold asks 'How long did you hold it?' (:271-276). Away from the screen there are no fields, so don't reproduce the silent 0 kg: ask for the weight when there is no source set.
- Bodyweight and assisted sets refuse to log without a body weight (log-exercise.tsx:219, 265). currentBodyweightKg() uses the latest weigh-in by day (Health Connect imports included), else the profile (db.ts:900-912). Timed sets don't need body weight.
- findExerciseIdsByName matches exact full names only (db.ts:1684-1688), so 'bench' finds nothing. With matchesSearch (search.ts:27), 'bench' matches Barbell, Dumbbell, Incline Barbell, Smith Machine and Close-Grip Bench Press.
- Cardio exercises (muscleGroup 'cardio') never take sets: Log sets shows CardioPanel for them (log-exercise.tsx:78, 110-112). addCardioEntry returns void (db.ts:1415-1437), so an exact undo has no id to work with. A cardio exercise inside a planned session never shows as done, because the session only counts workout_sets.
- finishSession() has no guard: an already-finished id gets a later end_ts, which widens its window. There is no reopen function. sessionSummary uses s.endTs ?? Date.now() (workout.ts:108), so re-fetch with getSession(id) after finishing. discardSession deletes the row irreversibly; its sets stay as loose sets.
- Rest length:
- getRestSeconds() clamps to 90-300 s on read, default 120 (settings.ts:126-131). setRestSeconds() stores any rounded value (:133).
- scheduleRestAlert accepts any end time, so a one-off '60 second rest' works but can't become the default.
- An open Log sets keeps the rest length it loaded at mount (log-exercise.tsx:189).
- The screen's undoSpoken leaves the rest countdown running.
- The AI bubble is hidden on /session, as well as /coach, /onboarding, /capture, /scan, /review and /keys (ai-bubble.tsx:18). It is shown on /log-exercise, /routines and the Gym tab. Nothing in src/app or src/components reads global route params (no useGlobalSearchParams or useSegments), so the assistant can't currently tell which exercise Log sets has open.
- Voice input:
- voiceSupported() in voice.ts works only with the Android native module (voice.ts:58-65); the web build uses voice.web.ts.
- startVoice does not guard against a second session: two sessions share the native recogniser's events. Hands-free listening must release the mic before SayYourSet starts, and resume after.
- A session is capped at 3 minutes (voice.ts:56).
- setLabel output is written for the screen, not for speech: '80 kg × 8', 'BW + 10 kg × 8', 'Assist 20 kg × 10', 'No assist × 10', '1:30', '45 s · +10 kg' (setFormat.ts:23-44).
- Units: everything is stored in kg.
- Suggestion.weight is in the display unit (suggestionKg converts it, workout.ts:523).
- platesPerSide takes a display-unit total and BAR[unit].
- Speak volume as Math.round(kgToUnit(volumeKg, unit)), as session.tsx:122 does.

## Recommendations

- Add src/lib/gymActions.ts (new) with plain async functions that both the assistant and StrengthPanel call, so the logic can't drift:
- logSetFor({ exercise, enteredKg, reps, seconds, setType, rpe, day }): copies log-exercise.tsx:223-251 (bodyweight check, effectiveLoadKg, extras, superset carry-over, round3, PR read before insert, addWorkoutSet, updateGymWidget) and returns { id, saved, label, isPR }.
- undoSet(id).
- lastSetToday().
- sameAgainSource(exerciseId, day).
- startRoutineSession(routine, unit).
- nextPlannedExercise().
- reopenSession(id): UPDATE workout_sessions SET end_ts = NULL WHERE id = ?, only when no other session is live.
- Add a small module-level 'gym changed' emitter, on the same pattern as onRestChange, fired by those actions. StrengthPanel, the Gym tab and session.tsx re-run load() when it fires.
RestTimer should re-sync from activeRest() whenever the rest changes: on Android through onRestChange; on web a listener must be added to restAlert.web.ts. That keeps a rest started or stopped from outside, the on-screen countdown and the silenced notification consistent.
- Let StrengthPanel register itself in a small registry while mounted: exerciseId, day, kind, onSpoken, undo, restartRest, stopRest and the current field values. Route 'log a set' and 'same again' for the open exercise through it. Change onSpoken to return { loggedId, label } | { error } so the result can be spoken. Fall back to gymActions when nothing is registered.
- Gym part of the {say, actions[]} schema:
- Give the model the exercise list (id | name | kind | group), routines (id | name | days), the active session (name, plan with done counts), the rest time remaining and the display unit.
- Actions carry exercise_id/routine_id plus the verbatim set words. Validate the ids against getExercises/getRoutines, as planWorkout does (workout.ts:514-516).
- The app runs parseSpokenSet itself. Never let the model fill in reps or seconds the user didn't say.
- Refuse to start a session while getActiveSession() is non-null ('finish or discard it first'). Undo-start is then exactly discardSession + updateGymWidget.
Treat discard, and deleting any set other than the assistant's own just-logged set, as deletes that need a spoken yes. confirmDestructive is a visual dialog and can't be answered by voice.
- Decide the routine-to-plan defaults once and document them:
- sets = targetSets[id] || 3;
- reps = suggestNext(last.sets, unit, kind)?.reps ?? REP_RANGE.low (timed: suggestion.seconds ?? 30);
- cardio either excluded or counted from cardio_entries.
For split-only days, prefer an empty session named after the slot. Use planWorkout only when asked, since it is a second AI call.
- Rest by voice:
- If Log sets is registered, call its restartRest/stopRest.
- Otherwise use scheduleRestAlert/cancelRestAlert and, while the assistant is active, run its own countdown to activeRest().endsAt that calls restDoneBuzz() and says 'Rest’s up'. This is required on web, where nothing else fires.
- Capture activeRest() before any change so Undo can restore it.
- Speak sets through a formatter over setLabel/formatDuration: '80 kilos for 8', 'bodyweight plus 10 kilos for 8', 'assist 20 kilos for 10', '1 minute 30 seconds'. Add the PR line only when beats(saved, priorPR, kind) and saved.setType !== 'warmup'.
- Log voice sets to dayKey() unless a registered Log sets screen supplies its own day. Before navigating to an exercise, call setDay(dayKey()), as session.tsx:104 does.
- After every set add or delete and every session start, finish or discard, call void updateGymWidget(). Call useApp().refresh() only for cardio. No Health Connect call is needed.
- Finish summary: getSession, then sessionSummary, then speak '<name> done: <minutes> minutes, <workSets> sets, <volume in unit> volume, <prs> PRs (<names>)'. Then router.replace to the summary screen (session.tsx:282).
- After changing the parser or gym logic, run node e2e/unit.js (parser cases in e2e/unit/voiceset.test.js) and the gym/round4/round5 e2e suites. Add parser cases for the name-stripped phrases the assistant will send.
