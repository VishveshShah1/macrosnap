# Body and health tracking: weight, built-in and custom health trackers, blood sugar and insulin, fasting, GLP-1 doses and side effects, and how Health Connect interacts with all of them (map key: health)

_Written 2026-11-25 by a read-only reader of the code, for the Talk to MacroSnap build. Verify details against the source before relying on them._

## Summary

Weight has its own table, `weights`: one row per local day (day is UNIQUE), stored in kg, with `source` NULL for your own rows or 'hc' for Health Connect (db.ts:98-103, 279). Every other reading is a row in `tracker_entries` (tracker id, day, value, value2, text, timestamp, source; db.ts:201-209, 263). The tracker ids come from `TRACKERS` (trackers.ts:36-66) plus the `custom_trackers` table. Blood sugar is tracker 'glucose', stored in mmol/L, with the context tag id in `text`. Insulin is tracker 'insulin', in units, with its tag in `text`. Fasting is the `fasts` table, where the one row with end_ts NULL is the active fast. GLP-1 uses the `med_doses` and `side_effects` tables plus the `macrosnap.glp1` JSON pref.

Three gaps matter for a voice assistant:
- **No checks in the library.** None of the library functions validate or convert anything. Ranges, unit conversion and the low-glucose, teen-fasting and severe-side-effect warnings all live in the screens.
- **No row ids for Undo.** addTrackerEntry, logDose and startFast all return Promise<void>.
- **No exported inverse for several writes.** There is no deleteWeight. recordWeight upserts by day and forces source to NULL. Nothing reopens a fast.

None of this data is held in the useApp store, and neither home-screen widget shows it. Every screen and Today card that shows it reloads only in useFocusEffect.

Only fasts (the 'Fast complete' alert) and GLP-1 settings (the dose reminder text includes settings.doseMg) need rescheduleAll(). It does nothing on the web build.

Health Connect imports are marked source='hc' and replaced on every sync. If you entered your own steps or sleep for a day, the sync skips importing that day. recordWeightFromHealth never overwrites a weigh-in you entered, but recordWeight does overwrite an 'hc' row and turns it into your own.

The app never computes or suggests a GLP-1 or insulin dose; it only records one.

## Functions

### recordWeight — src/lib/db.ts:658

```ts
export async function recordWeight(weightKg: number, day: string = dayKey()): Promise<void>
```

**Purpose:** Saves a weigh-in in kg as an upsert on day (weights.day is UNIQUE, db.ts:100): INSERT ... ON CONFLICT(day) DO UPDATE SET weight_kg, timestamp = Date.now(), source = NULL (db.ts:660-664). There is one weigh-in per day, so a second one the same day replaces the first.

**Side effects:** The caller converts first: kg = unitToKg(value, unit). Nothing is validated inside. Trends only checks > 0 (trends.tsx:57); onboarding treats 30-300 kg as realistic (onboarding.tsx:107). It overwrites an existing same-day row, including a Health Connect one, and turns it into your own row (source NULL). The next HC sync then writes it to HC (healthConnect.ts:364-372) and stops importing HC weight for that day (db.ts:674). timestamp is always Date.now(), even for a back-dated day (db.ts:663), and HC receives that timestamp (healthConnect.ts:368). It does NOT touch profile.weightKg or any calorie target; only saveProfile writes the profile (db.ts:374-412). Trends follows it with `await load(); await refresh();` (trends.tsx:62-65), but refresh() does not re-read weights. These read it on their next focus: the Trends chart, WeightPlateauCard (plateau.ts:301), ProteinSpreadCard (via currentBodyweightKg), the lean-bulk card, the goal screen, GLP-1 weightSinceStart (glp1.ts:185-197), the adaptive check-in, the coach context, and the load of later bodyweight sets.

**Undo:** There is no exported inverse. Before writing, read the day's row via appDb(): SELECT weight_kg, timestamp, source FROM weights WHERE day = ? (getWeights and WeightEntry don't include source). If a row existed, undo with UPDATE weights SET weight_kg = ?, timestamp = ?, source = ? WHERE day = ? using the snapshot. Don't use recordWeight here: it would turn an 'hc' row into your own row. If no row existed, undo with DELETE FROM weights WHERE day = ?. HC is corrected on the next sync, which deletes MacroSnap's own Weight records for the window and rewrites them from getOwnWeightsSince.

### getWeights — src/lib/db.ts:694

```ts
export async function getWeights(limit = 90): Promise<WeightEntry[]>
```

**Purpose:** Returns the newest `limit` weigh-ins, oldest first (ORDER BY day DESC, then .reverse(), db.ts:697-702), so the last element is the latest. WeightEntry is {id, day, weightKg, timestamp} (types.ts:139-144), with no source.

**Side effects:** Read-only. Use getWeights(1) for 'what did I weigh' and to check how far a new spoken value is from the last one.

**Undo:** none

### getOwnWeightsSince — src/lib/db.ts:685

```ts
export async function getOwnWeightsSince(fromDay: string): Promise<WeightEntry[]>
```

**Purpose:** Weigh-ins you entered in the app (source IS NULL) from fromDay on, oldest first. Health Connect's write step uses it (healthConnect.ts:366).

**Side effects:** Read-only.

**Undo:** none

### recordWeightFromHealth — src/lib/db.ts:671

```ts
export async function recordWeightFromHealth(weightKg: number, day: string, timestamp: number): Promise<boolean>
```

**Purpose:** Health Connect import path only. Writes with source='hc'. If the day already has a row you entered, it returns false and writes nothing (db.ts:674).

**Side effects:** Never call it from voice. It also can't restore an 'hc' row that recordWeight overwrote, because that row now counts as your own.

**Undo:** n/a

### currentBodyweightKg — src/lib/db.ts:910

```ts
export async function currentBodyweightKg(): Promise<number | null>
```

**Purpose:** The latest weigh-in, or the profile weight if there is none (bodyweightOn, db.ts:900-907).

**Side effects:** Read-only.

**Undo:** none

### appDb — src/lib/db.ts:52

```ts
export function appDb(): Promise<SQLite.SQLiteDatabase>
```

**Purpose:** The shared expo-sqlite connection; migrations run once. Feature modules use it for their own tables. The missing helpers (delete or restore a weight row, reopen a fast) need it.

**Side effects:** runAsync returns {lastInsertRowId, changes}, as addWorkoutSet uses (db.ts:1009-1019).

**Undo:** n/a

### getWeightUnit — src/lib/settings.ts:72

```ts
export async function getWeightUnit(): Promise<WeightUnit>
```

**Purpose:** The display unit, 'kg' or 'lb', from kv macrosnap.weightUnit; any value other than 'lb' means 'kg'. Inside components the same value is useApp().unit (store.tsx:28, 63).

**Side effects:** Read-only. Voice must never call setWeightUnitPref.

**Undo:** none

### getHeightUnit — src/lib/settings.ts:81

```ts
export async function getHeightUnit(): Promise<HeightUnit>
```

**Purpose:** 'cm' or 'ftin'. This decides whether body-measurement trackers are entered and shown in inches (tracker.tsx:31-32: imperial = heightUnit === 'ftin'). It is not the weight unit.

**Side effects:** Read-only. Components use useApp().heightUnit.

**Undo:** none

### unitToKg — src/lib/units.ts:16

```ts
export function unitToKg(value: number, unit: WeightUnit): number
```

**Purpose:** Converts lb to kg (value * KG_PER_LB, where KG_PER_LB = 0.45359237, units.ts:10). A kg value passes through unchanged.

**Side effects:** Pure.

**Undo:** none

### formatWeight — src/lib/units.ts:25

```ts
export function formatWeight(kg: number, unit: WeightUnit, decimals = 1): string
```

**Purpose:** Spoken or shown read-back such as '160.0 lb'. kgToUnit(kg, unit) (units.ts:12) gives the bare number.

**Side effects:** Pure.

**Undo:** none

### allTrackers — src/lib/trackers.ts:94

```ts
export async function allTrackers(): Promise<TrackerDef[]>
```

**Purpose:** The built-in TRACKERS (trackers.ts:36-66) plus custom trackers. A TrackerDef has id, label, group, kind ('number' | 'pair' | 'text' | 'scale'), unit, and optionally unit2, min, max, length, help, textLabel and tags (trackers.ts:16-34).

**Side effects:** Read-only. Pass the ids, labels and units to the prompt so the model picks from a closed list. Resolve custom trackers by label here.

**Undo:** none

### getCustomTrackers — src/lib/trackers.ts:88

```ts
export async function getCustomTrackers(): Promise<TrackerDef[]>
```

**Purpose:** Rows of custom_trackers, returned as {id: 'custom_<base36 ms>', label, unit, group: 'custom', kind: 'number'}. They have no min, max or tags.

**Side effects:** Read-only.

**Undo:** none

### addCustomTracker — src/lib/trackers.ts:98

```ts
export async function addCustomTracker(label: string, unit: string): Promise<string>
```

**Purpose:** Creates a number tracker with id = `custom_${Date.now().toString(36)}`, trims the label and unit, and returns the id.

**Side effects:** It doesn't check whether the label already exists, so duplicate labels are possible. The screen then pushes /tracker?id (trackers.tsx:43-51).

**Undo:** Call deleteCustomTracker(id) straight away; there are no entries yet.

### deleteCustomTracker — src/lib/trackers.ts:105

```ts
export async function deleteCustomTracker(id: string): Promise<void>
```

**Purpose:** Deletes the custom_trackers row AND every tracker_entries row for that tracker.

**Side effects:** Destructive. The screen confirms first (tracker.tsx:207-208). Voice needs a spoken confirm.

**Undo:** Only possible with a snapshot taken before the delete: SELECT * FROM custom_trackers WHERE id = ? and SELECT * FROM tracker_entries WHERE tracker = ?. Then re-INSERT both via appDb() with the same id; addCustomTracker would create a new id. Better not to offer this by voice.

### addTrackerEntry — src/lib/trackers.ts:111

```ts
export async function addTrackerEntry(e: {
  tracker: string;
  day?: string;
  value?: number | null;
  value2?: number | null;
  text?: string | null;
  timestamp?: number;
  source?: 'hc' | null;
}): Promise<void>
```

**Purpose:** Inserts one reading into tracker_entries. Defaults: day = dayKey() (today), timestamp = Date.now(), value/value2/text = null, source = null (trackers.ts:121-129).

**Side effects:** Nothing is validated or converted inside. The caller checks def.min and def.max in stored units and converts first (tracker.tsx:66, 82; glucose.tsx:76-77, 96). Stored units: lengths in cm; glucose, ketones and cholesterol in mmol/L. It returns void, so there is no id for Undo. For body_fat, also call setBodyFatPct(stored) (tracker.tsx:91). For a back-dated day, also pass timestamp: timestampForDay(day); otherwise latestEntries() (which uses MAX(timestamp)) treats the entry as the newest reading. Never pass source from voice. No store refresh or widget update is needed; the tracker, trackers and glucose screens and the GlucoseCard reload on focus.

**Undo:** Undo is deleteTrackerEntry(id), which needs the id. Either change the function to `return (await db.runAsync(...)).lastInsertRowId` (the addWorkoutSet pattern, db.ts:1018-1019), or right after inserting run SELECT id FROM tracker_entries WHERE tracker = ? AND timestamp = ? AND source IS NULL ORDER BY id DESC LIMIT 1 with an explicit timestamp you passed in. For body_fat, also call setBodyFatPct with the value getBodyFatPct() returned before the write.

### deleteTrackerEntry — src/lib/trackers.ts:140

```ts
export async function deleteTrackerEntry(id: number): Promise<void>
```

**Purpose:** DELETE FROM tracker_entries WHERE id = ?.

**Side effects:** The screen confirms first (tracker.tsx:193-196). A delete the user asks for needs a spoken confirm; undoing the assistant's own insert does not. Deleting an 'hc' row achieves nothing: the next sync re-imports it within its 7- or 14-day window (healthConnect.ts:135-149). Only target rows with source IS NULL.

**Undo:** Snapshot the row first (SELECT * FROM tracker_entries WHERE id = ?), then call addTrackerEntry({tracker, day, value, value2, text, timestamp, source}). The data is the same; the id is new.

### getEntriesForDay — src/lib/trackers.ts:161

```ts
export async function getEntriesForDay(day: string): Promise<TrackerEntry[]>
```

**Purpose:** Every tracker row for one day, oldest first. glucose.tsx:54 filters it to glucose and insulin.

**Side effects:** Read-only. The TrackerEntry type (trackers.ts:78-86) has no `source` field, but SELECT * returns it at runtime, so cast to read it.

**Undo:** none

### getTrackerEntries — src/lib/trackers.ts:145

```ts
export async function getTrackerEntries(tracker: string, limit = 120): Promise<TrackerEntry[]>
```

**Purpose:** One tracker's rows, newest first (ORDER BY day DESC, timestamp DESC). Element [0] is the latest, e.g. for 'delete my last blood pressure'.

**Side effects:** Read-only. It can include 'hc' rows.

**Undo:** none

### getEntriesInRange — src/lib/trackers.ts:133

```ts
export async function getEntriesInRange(fromDay: string, toDay: string, tracker?: string): Promise<TrackerEntry[]>
```

**Purpose:** Rows between two days inclusive, oldest first. The plateau detector and the weekly review read sleep and steps this way and keep the MAX per day (plateau.ts:319-324, weeklyReview.ts:176-180).

**Side effects:** Read-only.

**Undo:** none

### latestEntries — src/lib/trackers.ts:151

```ts
export async function latestEntries(): Promise<Record<string, TrackerEntry>>
```

**Purpose:** The most recent row per tracker by MAX(timestamp). Used by the trackers overview and the coach context (coach.ts:164-174).

**Side effects:** Read-only. It orders by timestamp, not by day.

**Undo:** none

### formatEntry — src/lib/trackers.ts:166

```ts
export function formatEntry(def: TrackerDef, e: TrackerEntry, imperial: boolean): string
```

**Purpose:** Display string for read-back. Text kinds give the text; pairs give 'v/v2 mmHg'; lengths are in inches when imperial is true; glucose gives '5.6 mmol/L (101 mg/dL) · Before a meal'; everything else gives 'value unit · tag'.

**Side effects:** Pure. imperial = heightUnit === 'ftin'.

**Undo:** none

### setBodyFatPct — src/lib/targets.ts:139

```ts
export const setBodyFatPct = (v: number) => setNumberPref(KEY_BODY_FAT, v);
```

**Purpose:** The pref macrosnap.bodyFatPct, the input to the Katch-McArdle energy method. The tracker screen copies every body_fat entry into it (tracker.tsx:91). Read it back with `export const getBodyFatPct = () => getNumberPref(KEY_BODY_FAT, 0);` (targets.ts:138), where 0 means it was never set.

**Side effects:** It does not change profile.calorieTarget. Targets are recomputed only by targets.tsx and onboarding (buildTargetsWithPrefs, targets.ts:229-232) and compared in the check-in card (today-cards.tsx:123), each only when the user taps Apply. The pref is backed up (settings.ts:162).

**Undo:** Call setBodyFatPct with the value getBodyFatPct() returned before the write. Restoring 0 is the same as unset, since maintenance() ignores values <= 2 (targets.ts:80).

### getGlucoseSettings — src/lib/glucose.ts:50

```ts
export function getGlucoseSettings(): Promise<GlucoseSettings>
```

**Purpose:** Returns {enabled, unit: 'mmol' | 'mgdl', preLow 4.0, preHigh 7.0, postLow 5.0, postHigh 10.0, carbBudget} (glucose.ts:36-48). When the user names no unit, this unit is the default.

**Side effects:** Read-only. Voice must never call setGlucoseSettings (unit, ranges, carb budgets, Show on Today).

**Undo:** none

### statusOf — src/lib/glucose.ts:73

```ts
export function statusOf(mmol: number, tag: string | null | undefined, s: GlucoseSettings): ReadingStatus
```

**Purpose:** Returns 'low', 'in' or 'high' against rangeFor(tag) (glucose.ts:67-69). 'after_meal' uses the after-meal range; every other tag, and null, uses the before-meal range.

**Side effects:** Pure. It decides the spoken result and whether the low-sugar safety text is needed.

**Undo:** none

### formatGlucose — src/lib/glucose.ts:60

```ts
export function formatGlucose(mmol: number, unit: GlucoseSettings['unit']): string
```

**Purpose:** Read-back in the user's unit: '101 mg/dL' (Math.round(mmol * 18.016)) or '5.6 mmol/L'. The constant is MGDL_PER_MMOL = 18.016 (glucose.ts:58).

**Side effects:** Pure.

**Undo:** none

### tagLabel — src/lib/glucose.ts:32

```ts
export function tagLabel(id: string | null | undefined): string
```

**Purpose:** The label for a glucose or insulin tag id, e.g. 'before_meal' gives 'Before a meal'. Unknown ids give ''.

**Side effects:** Pure.

**Undo:** none

### getReadings — src/lib/glucose.ts:87

```ts
export async function getReadings(fromDay: string, toDay: string = dayKey()): Promise<Reading[]>
```

**Purpose:** Glucose rows with a value, as {id, day, timestamp, mmol, tag}, oldest first. GlucoseCard uses getReadings(today, today).

**Side effects:** Read-only.

**Undo:** none

### getDefaultProtocol — src/lib/fasting.ts:45

```ts
export async function getDefaultProtocol(): Promise<FastProtocol>
```

**Purpose:** The saved protocol (kv macrosnap.fastingProtocol), or FAST_PROTOCOLS[2], which is 16:8.

**Side effects:** Read-only. setDefaultProtocol (fasting.ts:49) is only called when the user taps a protocol chip (fasting.tsx:59-62). A spoken 'start an 18 hour fast' must not change the default.

**Undo:** none

### getActiveFast — src/lib/fasting.ts:51

```ts
export async function getActiveFast(): Promise<Fast | null>
```

**Purpose:** The open fast (end_ts IS NULL, newest start). A Fast is {id, startTs, endTs, targetHours, protocol} (fasting.ts:26-32).

**Side effects:** Read-only. Call it before startFast, to refuse or ask if a fast is already running and to snapshot it. Call it again right after startFast to get the new id.

**Undo:** none

### startFast — src/lib/fasting.ts:57

```ts
export async function startFast(protocol: FastProtocol, startTs = Date.now()): Promise<void>
```

**Purpose:** First ends EVERY open fast at startTs (UPDATE fasts SET end_ts = ? WHERE end_ts IS NULL, fasting.ts:60), then inserts a new row {start_ts, end_ts NULL, target_hours = protocol.hours, protocol = protocol.id}.

**Side effects:** Follow it with `await rescheduleAll().catch(() => undefined)` to arm the 'Fast complete' alert (fasting.tsx:65-67; reminders.ts:101-111; does nothing on web). The screen never calls it while a fast is running: the start buttons only render when !active (fasting.tsx:98-112). It returns void, so get the new id with getActiveFast(). For teens, the screen warns when profile.age < 18 and protocol.hours > 16 (fasting.tsx:83, 130-134). The Today FastingCard and the fasting screen reload only on focus; the screen's 15-second timer only updates `now`.

**Undo:** Capture id = (await getActiveFast())!.id right after the start, then deleteFast(id). If a fast was open before (from the getActiveFast() snapshot taken earlier), reopen it with UPDATE fasts SET end_ts = NULL WHERE id = ? via appDb(); no exported function does this, and endFast only takes a number for endTs. Then call rescheduleAll().catch(() => undefined).

### endFast — src/lib/fasting.ts:68

```ts
export async function endFast(id: number, endTs = Date.now()): Promise<void>
```

**Purpose:** Closes a fast: UPDATE fasts SET end_ts = ? WHERE id = ?.

**Side effects:** Follow it with rescheduleAll().catch(() => undefined) to cancel the alert (fasting.tsx:73-74). The fast then counts in getFastHistory and the streak.

**Undo:** Reopen with UPDATE fasts SET end_ts = NULL WHERE id = ? via appDb(). This needs a new helper, and should run only while getActiveFast() still returns null. Then call rescheduleAll().catch(() => undefined).

### deleteFast — src/lib/fasting.ts:73

```ts
export async function deleteFast(id: number): Promise<void>
```

**Purpose:** DELETE FROM fasts WHERE id = ?.

**Side effects:** The screen deletes finished fasts on long-press, with a confirm and without rescheduleAll (fasting.tsx:153-156). If you delete the active fast (as when undoing a start), call rescheduleAll() so its alert is cancelled. A delete the user asks for needs a spoken confirm.

**Undo:** Snapshot the Fast first, then re-insert it via appDb(): INSERT INTO fasts (start_ts, end_ts, target_hours, protocol) VALUES (?, ?, ?, ?). The id will be new. Call rescheduleAll() if end_ts is NULL. startFast can't restore a finished fast.

### getFastHistory — src/lib/fasting.ts:78

```ts
export async function getFastHistory(limit = 60): Promise<Fast[]>
```

**Purpose:** Finished fasts, newest first.

**Side effects:** Read-only. fastingStreak(history) (fasting.ts:88) answers 'what's my streak'.

**Undo:** none

### fastHours — src/lib/fasting.ts:84

```ts
export const fastHours = (f: Fast, now = Date.now()) => ((f.endTs ?? now) - f.startTs) / 3_600_000;
```

**Purpose:** Hours elapsed. For the spoken reply, combine it with formatDuration(hours) (gives e.g. '15h 04m', fasting.ts:109), fastStage(hours) (fasting.ts:101) and reachedGoal(f) (fasting.ts:85).

**Side effects:** Pure.

**Undo:** none

### rescheduleAll — src/lib/reminders.ts:77

```ts
export async function rescheduleAll(): Promise<number>
```

**Purpose:** Cancels every scheduled notification and rebuilds them from prefs: meal reminders, the GLP-1 dose reminder (its text includes settings.doseMg, reminders.ts:95-99) and the 'Fast complete' alert for the active fast (reminders.ts:101-111).

**Side effects:** Needed after startFast, endFast, deleting an active fast, the undo of any of these, and any GLP-1 settings change. Not needed after tracker entries, weights, doses or side effects; reminders never read doses. On the web build it does nothing and returns 0 (reminders.web.ts:12-14). Screens wrap it in .catch(() => undefined).

**Undo:** Idempotent: just call it again after the undo.

### getGlp1Settings — src/lib/glp1.ts:51

```ts
export function getGlp1Settings(): Promise<Glp1Settings>
```

**Purpose:** Returns {enabled, medication (a GLP1_MEDS id), doseMg (the dose the prescriber set; the screen pre-fills it), doseDay (1 = Monday … 7 = Sunday), doseMinutes, startDay} (glp1.ts:35-49).

**Side effects:** Read-only. If enabled is false, the screen shows no dose log (glp1.tsx:160). Voice should then not log anything and should point the user to /glp1. Voice must never use doseMg as a dose.

**Undo:** none

### setGlp1Settings — src/lib/glp1.ts:55

```ts
export function setGlp1Settings(s: Glp1Settings): Promise<void>
```

**Purpose:** Writes the whole settings object (setJsonPref).

**Side effects:** On the screen, update() follows it with rescheduleAll() (glp1.tsx:72-77). Voice should only use it to set startDay when it is null, and to restore a snapshot on Undo. Never use it for medication, schedule, enabled or doseMg.

**Undo:** Call setGlp1Settings(snapshot). Also call rescheduleAll() if doseMg, medication or the schedule differed.

### logDose — src/lib/glp1.ts:97

```ts
export async function logDose(d: { medication: string; doseMg: number | null; site: string | null; note?: string; timestamp?: number }): Promise<void>
```

**Purpose:** Inserts into med_doses: timestamp (default now), day = dayKey(new Date(ts)), medication, dose_mg, site, and note (trimmed, or null) (glp1.ts:98-107).

**Side effects:** Required keys:
- medication: the screen always passes settings.medication.
- doseMg: a number in mg, or null.
- site: a SITES id, or null; it is null when medById(medication).injection is false.

After logging, the screen's submitDose also patches settings: startDay when it is null, and doseMg when the logged mg differs. Both go through update(), which calls setGlp1Settings and then rescheduleAll() (glp1.tsx:91-102). settings.doseMg feeds the reminder text.

Nothing range-checks the dose. The function returns void, so there is no id. Glp1Card and the GLP-1 screen reload on focus.

**Undo:** Call deleteDose(id). Get the id from lastInsertRowId after changing the function, or with SELECT id FROM med_doses WHERE timestamp = ? ORDER BY id DESC LIMIT 1 using an explicit timestamp you passed in. If voice set startDay, also call setGlp1Settings(snapshot). No rescheduleAll is needed when only startDay changed.

### deleteDose — src/lib/glp1.ts:110

```ts
export async function deleteDose(id: number): Promise<void>
```

**Purpose:** DELETE FROM med_doses WHERE id = ?.

**Side effects:** The screen confirms first (glp1.tsx:308-311). A delete the user asks for needs a spoken confirm.

**Undo:** Snapshot the Dose from getDoses() first, then re-log it: logDose({medication, doseMg, site, note: note ?? undefined, timestamp}).

### getDoses — src/lib/glp1.ts:115

```ts
export async function getDoses(limit = 200): Promise<Dose[]>
```

**Purpose:** Doses, newest first: {id, timestamp, day, medication, doseMg, site, note}.

**Side effects:** Read-only. Never use the last dose to fill in a missing one.

**Undo:** none

### suggestSite — src/lib/glp1.ts:125

```ts
export function suggestSite(doses: Dose[]): SiteId
```

**Purpose:** Site rotation: the site you have gone longest without using. The screen pre-selects it (glp1.tsx:58).

**Side effects:** Pure. Voice should record a site only when the user says one. Recording this suggestion would store a site the user never stated.

**Undo:** none

### nextDose — src/lib/glp1.ts:155

```ts
export function nextDose(s: Glp1Settings, doses: Dose[], now = new Date()): NextDose
```

**Purpose:** When the next dose is due on the prescriber's schedule: {due, daysAway, takenThisPeriod}. It is a read-only answer to 'when is my next shot'.

**Side effects:** Pure. If the dose is overdue, reuse the screen's fixed sentence (glp1.tsx:146-149): missed-dose rules differ between medications, so follow the leaflet or ask your pharmacist. Never give missed-dose advice.

**Undo:** none

### getSideEffectsForDay — src/lib/glp1.ts:216

```ts
export async function getSideEffectsForDay(day: string): Promise<Record<string, number>>
```

**Purpose:** Maps each symptom id to its severity for one day.

**Side effects:** Read-only. Read it before a write so Undo can restore the old severity.

**Undo:** none

### setSideEffect — src/lib/glp1.ts:223

```ts
export async function setSideEffect(day: string, symptom: string, severity: number): Promise<void>
```

**Purpose:** One severity per symptom per day: deletes the day+symptom row, then inserts a new one if severity > 0 (so 0 clears it). symptom is a SIDE_EFFECTS id (glp1.ts:201-212). severity is a SEVERITY index: 0 None, 1 Mild, 2 Moderate, 3 Severe (glp1.ts:214).

**Side effects:** No rescheduleAll needed. The screen calls setSideEffect(dayKey(), id, i) (glp1.tsx:210-213) and shows a danger banner when any severity is 3 or more (glp1.tsx:223-228). That card only renders while GLP-1 mode is on. The data feeds the doctor report (sideEffectSummary).

**Undo:** Read prev = (await getSideEffectsForDay(day))[symptom] ?? 0 before the write; undo is setSideEffect(day, symptom, prev). The severity comes back, but with a new row id and timestamp (harmless).

### timestampForDay — src/lib/logging.ts:13

```ts
export function timestampForDay(day: string): number
```

**Purpose:** Returns Date.now() for today; for another day, that day at the current clock time.

**Side effects:** Pure. Pass it with every back-dated addTrackerEntry so that anything sorted by timestamp (latestEntries, histories) stays in order.

**Undo:** none

### dayKey — src/lib/day.ts:3

```ts
export function dayKey(d: Date = new Date()): string
```

**Purpose:** The local calendar day as 'YYYY-MM-DD'. Use addDays(key, delta) (day.ts:10) for 'yesterday'.

**Side effects:** Pure.

**Undo:** none

### useApp().refresh — src/lib/store.tsx:99

```ts
refresh: () => Promise<void>;
```

**Purpose:** Re-reads the viewing day's food log and the streak, then calls updateWidget() (store.tsx:99-105).

**Side effects:** The store holds no weight, tracker, fast or dose state. Neither widget reads them: the Calories widget shows calories and macros (src/widget/summary.ts), and the Gym widget shows gym info (gymSummary). Calling refresh() after these actions does no harm, but it updates nothing in this area.

**Undo:** n/a

### confirmDestructive — src/lib/confirm.ts:11

```ts
export function confirmDestructive(
  title: string,
  message: string,
  actionLabel: string,
  onConfirm: () => void | Promise<void>,
): void
```

**Purpose:** The tap-to-confirm dialog every delete in this area uses: Alert on native, window.confirm on web.

**Side effects:** Voice uses a spoken confirm instead, but can reuse the screens' wording: 'Remove this entry?', 'Remove this fast from your history?', 'Remove this dose from the log?'.

**Undo:** n/a

## Sequences

### Log weight from speech, e.g. 'I weigh 160 pounds' or '72.4', with Undo

1. The model returns {type: 'log_weight', value: 160, unit: 'lb' | 'kg' | null, day?} with the number exactly as spoken. App code converts; the model never does.
2. unit = action.unit ?? useApp().unit (or await getWeightUnit(), settings.ts:72). Then kg = unitToKg(value, unit) (units.ts:16): 160 lb gives 72.57 kg, and '72.4' with the setting at kg gives 72.4.
3. Check 30 <= kg <= 300 (onboarding.tsx:107; Trends itself only checks > 0). If the value fails in this unit but would pass in the other (e.g. unit kg and the user said 160), ask 'Was that pounds?' rather than guessing. Optional jump check: last = (await getWeights(1))[0]; if the new kg differs from last.weightKg by more than about 10%, ask the user to confirm.
4. day = dayKey(), or addDays(dayKey(), -1) for 'yesterday'. Snapshot via appDb(): prev = SELECT weight_kg, timestamp, source FROM weights WHERE day = ?.
5. await recordWeight(kg, day) (db.ts:658). This replaces any same-day row and sets source to NULL.
6. Tell the views that load on focus to reload: Trends, WeightPlateauCard, ProteinSpreadCard, and the lean-bulk, goal and GLP-1 screens. useApp().refresh() is optional, since the store holds no weight state.
7. If prev existed, say `Updated today's weight from ${formatWeight(prev.weight_kg, unit)} to ${formatWeight(kg, unit)}`; otherwise say `Logged ${formatWeight(kg, unit)}`. Show Undo either way.
8. Undo: if prev existed, UPDATE weights SET weight_kg = ?, timestamp = ?, source = ? WHERE day = ? with the snapshot; if not, DELETE FROM weights WHERE day = ?. Both need new db.ts helpers over appDb(). Then tell the views to reload. Health Connect catches up on its next sync.

### Log sleep hours, e.g. 'I slept 7 and a half hours', with Undo

1. The model returns {type: 'log_tracker', tracker: 'sleep', value: 7.5}. 'From 11 to 6:30' is plain arithmetic and also gives 7.5.
2. Check 0 <= value <= 24 (trackers.ts:49).
3. day = dayKey(). Sleep is filed under the morning it ended, the same rule the HC import uses (healthConnect.ts:246-253), so 'last night' means today.
4. Sleep is a daily total: downstream code keeps the MAX per day (plateau.ts:319-324, weeklyReview.ts:176-180). So 'I napped another hour' must not be logged as 1. Either add it to today's own total and log the sum, or ask for the total. Also, any own sleep row for the day makes the HC sync skip that day and drop its 'hc' row (healthConnect.ts:248, 254).
5. id = await addTrackerEntry({ tracker: 'sleep', day, value: 7.5, timestamp: timestampForDay(day) }). This needs the lastInsertRowId change.
6. Say 'Logged 7.5 hours of sleep' and show Undo. Tell the views to reload.
7. Undo: deleteTrackerEntry(id).

### Log steps, e.g. 'I did 9,000 steps today', with Undo

1. The model returns {tracker: 'steps', value: 9000}. Check 0..100000 (trackers.ts:48).
2. Steps are a daily total (downstream takes the MAX per day). An own steps row for a day makes the next HC sync skip that day and delete its HC total (healthConnect.ts:211-220). So a partial count like '3,000 on my walk' would replace the phone's full count.
3. If (await getHcPrefs()).enabled and today already has an 'hc' steps row, tell the user steps come from Health Connect and ask before overriding them. For 'another N steps', ask for the day's total.
4. id = await addTrackerEntry({ tracker: 'steps', value: 9000 }). Say it back and show Undo.
5. Undo: deleteTrackerEntry(id). The HC total comes back at the next sync once the own row is gone.

### Log mood, energy or hunger on a 1-5 scale, with Undo

1. The model returns tracker 'mood', 'energy' or 'hunger' with an integer only when the user said a number. Otherwise app code maps a fixed word list (e.g. awful 1, bad 2, okay 3, good 4, great 5) or asks 'On a scale of 1 to 5?'.
2. Check it is an integer from 1 to 5 (def.min/def.max, trackers.ts:62-64).
3. id = await addTrackerEntry({ tracker: 'mood', value: 4 }). text stays null; these trackers have no tags.
4. Say 'Mood 4 out of 5' and show Undo: deleteTrackerEntry(id).

### Log blood pressure, e.g. '120 over 80', with Undo

1. The model returns {tracker: 'blood_pressure', value: 120, value2: 80}. value is systolic and value2 is diastolic, both in mmHg (trackers.ts:52).
2. Check systolic is within 50..250. The screen checks only the first number (tracker.tsx:82). Also check the diastolic, and that systolic is higher than diastolic. If either check fails or a number is missing, ask.
3. id = await addTrackerEntry({ tracker: 'blood_pressure', value: 120, value2: 80 }). text stays null.
4. Say '120 over 80 logged' (formatEntry gives '120/80 mmHg') and show Undo: deleteTrackerEntry(id). Any HC blood-pressure rows for the same day stay alongside; BP imports don't skip days you logged.

### Log resting heart rate, with Undo

1. The model returns {tracker: 'resting_hr', value: 58}. Spoken forms: 'resting heart rate', 'pulse', 'RHR'.
2. Check 25..200 bpm (trackers.ts:51).
3. id = await addTrackerEntry({ tracker: 'resting_hr', value: 58 }).
4. Say it back and show Undo: deleteTrackerEntry(id). HC's daily averages stay alongside as 'hc' rows.

### Log body fat, with Undo

1. The model returns {tracker: 'body_fat', value: 18.5}. Check 2..70% (trackers.ts:38).
2. prevBf = await getBodyFatPct() (targets.ts:138).
3. id = await addTrackerEntry({ tracker: 'body_fat', value: 18.5 }). Then await setBodyFatPct(18.5), as the screen does (tracker.tsx:89-91). This only changes the Katch-McArdle input, never profile.calorieTarget directly.
4. Say it back and show Undo: deleteTrackerEntry(id), then setBodyFatPct(prevBf).

### Log a body measurement (waist, hips, chest, shoulders, neck, arm, thigh, calf), with Undo

1. The model returns the value and the unit the user said: 'cm', 'in' or null.
2. Storage is in cm: cm = unit === 'in' ? value * 2.54 : value. When no unit was said, use inches if useApp().heightUnit === 'ftin', else cm (tracker.tsx:31-32, 66). This follows the height unit, not the weight unit.
3. Check def.min..def.max in cm (e.g. waist 40..200).
4. id = await addTrackerEntry({ tracker: 'waist', value: cm }). Read it back with formatEntry(def, entry, imperial). Undo: deleteTrackerEntry(id).

### Log any custom tracker by name, e.g. 'grip strength 45', with Undo

1. defs = await allTrackers(). Put the custom labels and units in the prompt and match the label case-insensitively. Custom ids are opaque ('custom_<base36>').
2. Custom trackers are kind 'number' with no min, max or tags (trackers.ts:91). Only check Number.isFinite. def.unit is free text, so there's no conversion.
3. If no label matches, ask; don't create a tracker silently. Creating one by voice is optional: addCustomTracker(label, unit) returns the id, and Undo is deleteCustomTracker(id).
4. id = await addTrackerEntry({ tracker: def.id, value: 45 }). Say `${def.label}: 45 ${def.unit}`. Undo: deleteTrackerEntry(id).

### Log blood sugar in mmol/L or mg/dL with a context, e.g. '6.2 before breakfast' or '110 two hours after lunch', with Undo

1. The model returns {type: 'log_glucose', value, unit: 'mmol' | 'mgdl' | null, context: 'fasting' | 'before_meal' | 'after_meal' | 'bedtime' | 'other' | null}.
2. s = await getGlucoseSettings(); unit = action.unit ?? s.unit.
3. mmol = unit === 'mgdl' ? Math.round((value / MGDL_PER_MMOL) * 10) / 10 : value. This is the same rounding the screens use (glucose.tsx:76, tracker.tsx:66); MGDL_PER_MMOL = 18.016 (glucose.ts:58).
4. Check 1 <= mmol <= 35 (glucose.tsx:77, trackers.ts:54). If the value fails in this unit but would pass in the other (e.g. '110' with the unit set to mmol), ask which unit was meant. Never convert automatically: 25 could be 25 mmol/L (very high) or 25 mg/dL (dangerously low).
5. Map the context to a GLUCOSE_TAGS id (glucose.ts:17-23):
- 'before breakfast/lunch/dinner', 'before a meal': before_meal
- 'after a meal', '2 hours after lunch': after_meal
- 'fasting', 'when I woke up': fasting
- 'bedtime', 'before bed': bedtime
- any other stated context: other
- nothing said: null, or ask.
The tracker screen stores null when no chip is picked (tracker.tsx:40), while the glucose screen defaults to before_meal (glucose.tsx:42). Don't invent a context.
6. id = await addTrackerEntry({ tracker: 'glucose', value: mmol, text: tag }). The day is today; if the user gave a time, pass that timestamp with day = dayKey(new Date(ts)).
7. st = statusOf(mmol, tag, s). Say formatGlucose(mmol, s.unit) followed by 'in range' or 'above your target range'. If st is 'low', speak the app's fixed text from glucose.tsx:86 (follow your low-blood-sugar plan: 15 g of fast sugar, recheck in 15 minutes), not text the model wrote.
8. Undo: deleteTrackerEntry(id). The GlucoseCard (shown when s.enabled) and the glucose screen reload on focus.

### Log insulin, e.g. '6 units of rapid' (record only)

1. Log it only when the user says the number of units. Never compute, suggest or fill it in (glucose.tsx:149 labels it 'A RECORD ONLY'; trackers.ts:59 help text).
2. Check 0 < n <= 300 (glucose.tsx:96).
3. Set a tag only if the user says one: 'rapid'/'mealtime' gives rapid, 'long-acting'/'basal' gives long, 'premixed' gives mixed (INSULIN_TAGS, glucose.ts:26-30). Otherwise null; the glucose screen defaults to rapid (glucose.tsx:44).
4. id = await addTrackerEntry({ tracker: 'insulin', value: n, text: tag }). Say `${n} units logged` and show Undo: deleteTrackerEntry(id). Never answer 'how much should I take'.

### Start a fast with the default protocol or a stated length, e.g. '16 hour fast', with Undo

1. active = await getActiveFast(). If a fast is running, say `You're already ${formatDuration(fastHours(active))} into a ${active.targetHours} h fast` and ask before restarting. The screen never starts over a running fast, and startFast would silently end it (fasting.ts:60).
2. Choose the protocol (presets in fasting.ts:16-24):
- Nothing stated: await getDefaultProtocol() (16:8 unless the user changed it).
- Hours stated: FAST_PROTOCOLS.find(p => p.hours === n). Presets: 13 = '13:11', 14 = '14:10', 16 = '16:8', 18 = '18:6', 20 = '20:4', 23 = 'omad', 36 = '36h'.
- 'OMAD' or 'one meal a day': omad.
- Any other n: { id: `${n}h`, label: `${n} h`, hours: n, detail: '' }. This works because the id is only printed, and the Today card falls back to `${targetHours} h` (today-cards.tsx:93).
Do NOT call setDefaultProtocol.
3. Teen guard: if (profile?.age ?? 30) < 18 and protocol.hours > 16, speak the screen's warning (fasting.tsx:130-134) and require a spoken yes. The model must never propose a fast like this to a teen.
4. startTs is one of: Date.now(); a stated time ('since 8 pm' means that time today, or yesterday if it would be in the future); or for 'from my last meal', the latest timestamp in (await getDayLog(dayKey())).entries (fasting.tsx:45-47).
5. await startFast(protocol, startTs). Then newId = (await getActiveFast())!.id, and await rescheduleAll().catch(() => undefined) (fasting.tsx:65-67).
6. Say `Started a ${protocol.label} fast` (the goal is startTs + hours) and show Undo. Tell FastingCard and the fasting screen to reload.
7. Undo: deleteFast(newId). If step 1 found a running fast that the user chose to restart, reopen it with UPDATE fasts SET end_ts = NULL WHERE id = ? (appDb(); needs a new helper). Then rescheduleAll().catch(() => undefined).

### End a fast, e.g. 'I'm breaking my fast' or 'I ate at 7', with Undo

1. active = await getActiveFast(). If it is null, say 'You're not fasting.'
2. endTs = Date.now(), or the time the user said; it must be >= active.startTs.
3. await endFast(active.id, endTs); then await rescheduleAll().catch(() => undefined) (fasting.tsx:73-74).
4. Say `${formatDuration(fastHours({ ...active, endTs }))}, goal ${reachedGoal({ ...active, endTs }) ? 'reached' : 'not reached'} (${active.targetHours} h)` and show Undo.
5. Undo, only while getActiveFast() is still null: UPDATE fasts SET end_ts = NULL WHERE id = active.id via appDb() (no exported function does this). Then rescheduleAll().catch(() => undefined).

### Record a GLP-1 dose only when the dose is stated, with Undo

1. s = await getGlp1Settings(). If s.enabled is false, don't log anything. Say GLP-1 mode is off and offer to open /glp1. Turning it on sets the schedule (glp1.tsx:123), so that isn't done by voice.
2. Fields logDose needs:
- medication = s.medication (a GLP1_MEDS id). If the user names a different drug (e.g. 'Mounjaro' while settings say semaglutide), tell them to change it on the GLP-1 screen; don't switch settings by voice.
- doseMg = the number the user said, in mg (e.g. 0.25 or 2.5).
- site = a SITES id, or null.
- note: optional.
- timestamp: now, or the time the user said.
3. If the dose is missing (e.g. 'I took my shot'), ask 'What dose did you take, in milligrams?' and log nothing until the user says a number.
- Never fill it from s.doseMg (the screen pre-fills from it, glp1.tsx:57) or from the last dose, and don't offer either one as a prompt.
- Micrograms are fine as an explicit conversion (500 mcg = 0.5 mg).
- 'Clicks' or 'units' are not mg: ask for mg and never convert them.
4. Site: record one only if the user said it. Belly/stomach/abdomen, thigh or upper arm, plus left/right, map to abdomen_left/right, thigh_left/right or arm_left/right (glp1.ts:61-68). If none was said, use null; don't record suggestSite(). Force null when !medById(s.medication).injection (the Rybelsus tablet).
5. snapshot = { ...s }. Then id = await logDose({ medication: s.medication, doseMg, site, note, timestamp }). This needs the lastInsertRowId change.
6. If s.startDay is null, await setGlp1Settings({ ...s, startDay: dayKey() }), as the screen does (glp1.tsx:96). Do NOT write s.doseMg from voice, even though the screen does (glp1.tsx:97): it changes the reminder text (reminders.ts:97), so a misheard number would stick. Since doseMg isn't written, no rescheduleAll is needed.
7. Read it back: `Logged ${doseMg} mg of ${medById(s.medication).label.split(' (')[0]}${site ? ', ' + siteLabel(site) : ''}`, and show Undo.
8. Undo: deleteDose(id). If startDay was set in the earlier step, also call setGlp1Settings(snapshot).

### Record a GLP-1 side effect, e.g. 'I feel moderately nauseous', with Undo

1. Map the symptom to a SIDE_EFFECTS id (glp1.ts:201-212): nausea, vomiting ('throwing up'), diarrhea, constipation, reflux ('heartburn'), bloating, fatigue ('tired'), headache, dizziness ('dizzy'), site_reaction ('injection site sore/red/itchy'). Map severity: mild 1, moderate 2, severe or 'really bad' 3 (SEVERITY, glp1.ts:214). If no severity was said, ask.
2. If GLP-1 mode is off, or the symptom isn't in that list, log the text tracker instead: addTrackerEntry({ tracker: 'symptom', text: 'headache, mild' }).
3. day = dayKey(); prev = (await getSideEffectsForDay(day))[symptom] ?? 0.
4. await setSideEffect(day, symptom, severity).
5. If severity >= 3, speak the screen's fixed banner text (glp1.tsx:224-227): severe stomach pain can be pancreatitis, repeated vomiting or diarrhea can dehydrate you, so contact your doctor or get urgent care.
6. Undo: setSideEffect(day, symptom, prev). 'No more nausea' is setSideEffect(day, symptom, 0), which clears it.

### Delete an entry, weight, fast or dose by voice: spoken confirm first, then Undo

1. Find the row:
- Tracker entry: (await getTrackerEntries(id, 5)), keeping only source IS NULL rows ('hc' rows come back on the next sync).
- Weight: SELECT * FROM weights WHERE day = ? (your own rows only).
- Fast: getFastHistory()[0], or getActiveFast().
- Dose: (await getDoses(1))[0].
2. Read the row back and wait for a spoken yes. Reuse the screens' wording: 'Remove this entry?', 'Remove this fast from your history?', 'Remove this dose from the log?'.
3. Snapshot the whole row, then delete it:
- Tracker entry: deleteTrackerEntry(id).
- Weight: DELETE FROM weights WHERE day = ? (needs a new helper).
- Fast: deleteFast(id), plus rescheduleAll() if it was the active fast.
- Dose: deleteDose(id).
4. Undo, by type:
- Tracker entry: addTrackerEntry({...snapshot}).
- Weight: restore the row via appDb().
- Fast: INSERT INTO fasts ... via appDb(), plus rescheduleAll() if it was still open.
- Dose: logDose({...snapshot}).

### Every tracker id: meaning, stored unit, how value/value2/text are used, plausible range, and the spoken aliases to expect

1. body_fat: number, %, value; 2-70; also call setBodyFatPct. Aliases: 'body fat', 'body fat percentage', 'BF', 'fat percent'.
2. waist: number, cm (a length: entered in inches when heightUnit is 'ftin'); 40-200. Aliases: 'waist', 'waistline', 'waist size'.
3. hips: cm, 50-200. Aliases: 'hips', 'hip'.
4. chest: cm, 50-200. Alias: 'chest'.
5. shoulders: cm, 60-200. Aliases: 'shoulders', 'shoulder width'.
6. neck: cm, 20-70. Alias: 'neck'.
7. arm (label 'Arm (flexed)'): cm, 15-70. Aliases: 'arm', 'arms', 'bicep', 'biceps', 'flexed arm'.
8. thigh: cm, 30-100. Aliases: 'thigh', 'thighs', 'leg'.
9. calf: cm, 20-70. Aliases: 'calf', 'calves'.
10. steps: count, 0-100000; a daily total (downstream takes the max per day); imported from HC. Aliases: 'steps', 'walked N steps', 'step count'.
11. sleep: hours, 0-24; a daily total, filed under the morning it ended; imported from HC. Aliases: 'sleep', 'slept', 'hours of sleep', 'nap' (add it to the total).
12. resting_hr: bpm, 25-200; imported from HC. Aliases: 'resting heart rate', 'heart rate', 'pulse', 'RHR', 'resting pulse'.
13. blood_pressure: a pair in mmHg, value = systolic and value2 = diastolic; 50-250 (only the systolic is checked); imported from HC. Aliases: 'blood pressure', 'BP', 'N over M'.
14. glucose: mmol/L, 1-35; text = a GLUCOSE_TAGS id (fasting, before_meal, after_meal, bedtime, other); mg/dL converted with 18.016; imported from HC. Aliases: 'blood sugar', 'blood glucose', 'glucose', 'sugar', 'BG', 'my levels'.
15. ketones: mmol/L, 0-10. Aliases: 'ketones', 'ketone level', 'BHB'.
16. a1c: %, 3-20. Aliases: 'A1C', 'A one C', 'HbA1c', 'hemoglobin A1C', 'lab A1C'.
17. cholesterol: total cholesterol in mmol/L, 1-20. The code has no mg/dL path, so a US-style value like 190 fails the range: ask, or add a conversion. Aliases: 'cholesterol', 'total cholesterol'.
18. insulin: units, 0-300 (the glucose screen requires > 0); text = an INSULIN_TAGS id (rapid, long, mixed); record only. Aliases: 'insulin', 'units of insulin', 'bolus', 'basal', 'rapid-acting', 'long-acting'.
19. medication: text, labelled 'Name and dose (e.g. creatine 5 g)'; value is null; record only. Aliases: 'medication', 'meds', 'pill', 'took my <name>'. GLP-1 drugs go to logDose instead, and supplements from a label are a separate meal-logging feature (supplements.ts).
20. energy: scale 1-5. Aliases: 'energy', 'energy level', 'tired', 'energetic'.
21. mood: scale 1-5. Aliases: 'mood', 'I feel', 'feeling'.
22. hunger: scale 1-5. Aliases: 'hunger', 'how hungry'.
23. symptom: text, labelled 'What and how bad (e.g. bloating, mild)'. Aliases: 'symptom', 'I have a headache', 'I feel bloated'. For GLP-1 users, use SIDE_EFFECTS via setSideEffect when the symptom is on that list.
24. custom_<base36>: number in def.unit (free text), no range. Matched by its label.
25. Not trackers: body weight goes to recordWeight (the weights table; trackers.tsx:56), fasting goes to the fasts table, and GLP-1 doses and side effects go to glp1.ts.

## Gotchas

- The library does no checking. addTrackerEntry, recordWeight, logDose and startFast accept any number. Ranges and unit conversion live only in the screens (tracker.tsx:66, 82; glucose.tsx:76-77, 96; trends.tsx:57; onboarding.tsx:107).
- No row ids come back for Undo. addTrackerEntry, logDose and startFast all return Promise<void>; only addCustomTracker returns an id. Looking up 'the latest row' instead breaks when a timestamp is back-dated or an 'hc' row is newer.
- There is no deleteWeight anywhere. The only DELETE FROM weights statements are in the restore and erase-all paths (db.ts:1829, 2001). recordWeight upserts by day and sets source to NULL, so it silently replaces a same-day weigh-in, including a Health Connect one, and turns it into your own row.
- recordWeight always stores Date.now() as the timestamp, even for a past day (db.ts:663), and HC receives that timestamp (healthConnect.ts:368). So a back-dated weigh-in shows up in HC on today's date.
- startFast ends every open fast (fasting.ts:60), and nothing exported reopens one: endFast's endTs is typed as a number. Undoing an end or a restart needs a new helper.
- The useApp store holds none of this data, and refresh() only reloads the day log and streak and calls updateWidget (store.tsx:99-105). Every view loads in useFocusEffect: tracker.tsx:50, trackers.tsx:34, glucose.tsx:57, fasting.tsx:49, glp1.tsx:63, trends.tsx:49, FastingCard/Glp1Card/GlucoseCard (today-cards.tsx:65, 280, 314), WeightPlateauCard (plateau-cards.tsx:71) and ProteinSpreadCard (protein-spread.tsx:19). A voice overlay that doesn't navigate leaves all of them stale. /coach, /fasting, /tracker, /glp1 and /glucose are modal routes, so dismissing one does refocus the screen underneath.
- Units: weights are kg. Lengths are cm, shown in inches only when heightUnit === 'ftin'; this follows the height unit, not the weight unit. Glucose, ketones and cholesterol are mmol/L, and only glucose has an mg/dL path (rounded to 0.1 mmol/L). Cholesterol in mg/dL is not supported.
- Glucose context: null and every tag except after_meal are judged against the before-meal range (glucose.ts:67-69). The glucose screen defaults the tag to 'before_meal' (glucose.tsx:42), while the tracker screen leaves it null (tracker.tsx:40).
- Steps and sleep are daily totals, and downstream code takes the MAX per day. Your own row for a day makes Health Connect skip that day and drop its import (healthConnect.ts:152-156, 211-220, 248-258). Body fat, resting heart rate, blood pressure and glucose imports sit alongside your rows. For weight, an import never overwrites your own row (db.ts:674).
- 'hc' rows are replaced on every sync; autoSync runs at most once an hour on launch (index.tsx:56-60, sync(7)). So deleting one by voice is undone at the next sync. The TrackerEntry type has no source field (trackers.ts:78-86), even though the rows carry one.
- Body fat has a hidden side effect: setBodyFatPct (tracker.tsx:91), which Undo must restore. It does not change calorie targets until the user recalculates and taps Apply.
- The GLP-1 screen does three things voice should not copy: it pre-fills the dose from settings.doseMg (glp1.tsx:57), pre-selects suggestSite() (glp1.tsx:58), and rewrites settings.doseMg when the logged dose differs (glp1.tsx:97), which changes the reminder text (reminders.ts:97). The dose log and the side-effect card only render while s.enabled is true (glp1.tsx:160, 197).
- rescheduleAll is only needed for fasts and GLP-1 settings changes. It does nothing on web, and reminders never read doses. The screen's deleteFast skips rescheduleAll, which is fine for finished fasts but not for the active one.
- Teens: the fasting screen warns when age < 18 and the fast is over 16 h (fasting.tsx:130-134), and the OMAD and 36 h descriptions also warn (fasting.ts:22-23). The CLAUDE.md teen-safety rules (no long fasts or aggressive cuts for under-18s) apply to anything the assistant suggests.
- latestEntries orders by MAX(timestamp), not by day. A back-dated entry needs timestamp: timestampForDay(day) (logging.ts:13), or it shows up as the latest reading.
- Blood pressure: the screen range-checks only the systolic (tracker.tsx:82). The diastolic is never checked.
- Custom trackers: labels aren't unique, ids are opaque, and there's no min or max. deleteCustomTracker also deletes every entry for that tracker.
- Safety text is fixed app copy and should be spoken word for word, not rewritten by the model: low glucose (glucose.tsx:86), severe side effects (glp1.tsx:224-227), missed dose (glp1.tsx:148) and teen fasting (fasting.tsx:132).
- Insulin and the 'medication' tracker are record-only, the same rule as GLP-1 (trackers.ts:59, glucose.tsx:149, glucose.ts:6-11).
- dayKey is the local calendar day, and sleep belongs to the morning it ended (the HC convention).
- Settings voice must not write in this area: setWeightUnitPref, setGlucoseSettings, setGlp1Settings (except setting startDay or restoring a snapshot on Undo), setDefaultProtocol and setEnergyMethod.

## Recommendations

- Make three small library changes first. addTrackerEntry, logDose and startFast should return `r.lastInsertRowId` as Promise<number>; existing callers ignore the result, so nothing breaks. This is the addWorkoutSet pattern (db.ts:1018-1019) that SayYourSet's Undo relies on (log-exercise.tsx:284-290).
- Add helpers to db.ts: getWeightRow(day), returning {weightKg, timestamp, source} or null; deleteWeight(day); and restoreWeightRow(day, row). Add reopenFast(id) to fasting.ts (UPDATE fasts SET end_ts = NULL WHERE id = ?). If voice supports back-dated weigh-ins, also give recordWeight an optional timestamp parameter fed by timestampForDay(day).
- Give voice one shared validation table: the TRACKERS min/max (trackers.ts:36-66), weight 30-300 kg, glucose 1-35 mmol/L, insulin 0 < n <= 300, and a diastolic check. The model returns the number and unit as spoken; app code converts with unitToKg, MGDL_PER_MMOL or CM_PER_INCH, and asks when the number only makes sense in the other unit.
- In the structured() schema, make the allTrackers() ids (custom ones included), GLUCOSE_TAGS, INSULIN_TAGS, SIDE_EFFECTS, SITES and FAST_PROTOCOLS ids into enums. Then actions can only name real ids, the same rule AI suggestions follow.
- Add a small 'data changed' signal: for example a healthVersion counter in the store, or an event emitter. Bump it after every voice write and every Undo, and add it to the dependencies of the focus loaders listed in the gotchas. The alternative is to run the assistant on a route so screens refocus when it closes.
- GLP-1: log by voice only when the user says a dose in mg. Use settings.medication, record a site only if spoken, set startDay when it is null, and never write settings.doseMg, the medication or the schedule. Refuse when GLP-1 mode is off. When the dose is missing, ask for it; never fill it in.
- Fasting: when a fast is already running, ask instead of starting another. Never call setDefaultProtocol. For a teen asking for more than 16 h, speak the screen's warning and require a spoken yes. Always call rescheduleAll after a start, an end, or the Undo of either.
- Voice deletes and corrections should only touch your own rows (source IS NULL). Don't offer deleting a custom tracker by voice, or snapshot both tables before doing it.
- Steps and sleep: treat what the user says as the day's total. For 'another N', ask for the total, and say so when Health Connect already supplies that day's steps.
- Read every logged value back in the user's unit (formatWeight, formatGlucose, formatEntry) along with the Undo, because speech recognition mishears numbers (0.25 vs 25).
