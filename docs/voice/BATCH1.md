# Talk to MacroSnap: batch 1 implementation spec (nine new voice abilities)

_Written 2026-11-28 by the designer pass. This file is the single source of truth for the batch 1 implementers. Read
`src/lib/assistantTypes.ts` (the contract) first, then this file top to bottom. Line numbers are 2026-11-28's._

Batch 1 = review coverage-3, -4, -5, -6, -7, -8, -10, -15 and the "delete a fast" part of -23
(`docs/voice/review-2026-11-27.md`):

| # | Ability | Example | Action | Module | Asks first? |
|---|---|---|---|---|---|
| 1 | Re-log a food eaten before | "Log my usual oats", "log my oats again", "same coffee as yesterday" | `log_saved` (new `recent-` ids, option `usual`) | assistantActions | no (at once, Undo) |
| 2 | Change a logged meal | "Change my lunch rice to 300 grams", "Move the coffee to breakfast", "That pasta was yesterday" | `edit_meal` | assistantActions | no (at once, Undo) |
| 3 | Save a logged meal as a saved meal | "Save my lunch as a meal called chicken bowl", "Add it and save it as my usual breakfast" | `save_meal` | assistantActions | no (at once, Undo) |
| 4 | Delete a workout set | "Delete my last bench set, I logged it twice" | `delete_set` | gymActions | yes (card action) |
| 5 | Delete a tracker reading (blood sugar too) | "Delete that last blood sugar reading, it was a bad strip" | `delete_reading` | assistantActions | yes (card action) |
| 6 | Delete a GLP-1 dose | "I logged my shot twice, delete the second one" | `delete_dose` | assistantActions | yes (card action) |
| 7 | Delete a finished fast | "Delete yesterday's fast" | `delete_fast` | assistantActions | yes (card action) |
| 8 | Discard the running workout | "Cancel this workout, I'm going home" | `discard_workout` | gymActions | yes (card action) |
| 9 | Log a cardio session | "I did 30 minutes on the treadmill, 5 k, 320 calories" | `log_cardio` | gymActions | no (at once, Undo) |

Hard rules that apply to every section below:

- No schema migration, no native packages, no app.json / plugin / permission changes (G). Every new SQL statement is
  plain DML against existing columns.
- No new visuals (C). Delete questions use the existing ConfirmCard (voice-mode.tsx:663-676) with text only.
- The gate is not redesigned (J). Every action that asks first is in `CARD_ACTION_TYPES`. An at-once action (edit, save,
  re-log, cardio) NEVER returns a `PendingConfirm`; where it needs more information it returns an open or choice
  question (`ok: false`) and changes nothing.
- Every new app string passes `hasLocalIntentPhrase === false`, raw and after `forSpeech` (D). Names the person typed go
  through `speakableName`. Word lists that contain intent words (e.g. "right") must be regex literals, not arrays of
  string literals, because `assistantActionsText.test.js` checks every string literal in `assistantActions.ts` on its own.
- A delete's own outcome `say` never contains "?" (it would set `mixedAsk`); the question lives only in
  `PendingConfirm.question`. Every `run()` path returns `clearPending: true`; a path that wrote returns `changed: true`.

---------------------------------------------------------------------------------------------------------------------

## 0. Decisions changed from the brief (and why)

1. **Health Connect rows (5):** the delete skips `source = 'hc'` rows and picks the newest of the person's OWN readings;
   it refuses (with the HC copy) only when every candidate is an HC row. Refusing whenever the newest row is HC would
   make the feature unusable for anyone whose meter or CGM syncs through Health Connect, and the question reads back
   the reading's value and time (for insulin, medication, symptom and custom trackers, never the value: their type, or
   the person's own word for a medication or symptom note, plus the time), so a wrong pick is caught before anything is
   deleted. HC rows are never deleted. Own rows are read with an own-only query (section 6), so a CGM's hundreds of
   daily HC rows never crowd them out.
2. **`save_meal` with no target, no slot, no name and no from_day (3)** saves the meal logged MOST RECENTLY (highest meal
   id, any day, supplements left out), not "the newest meal logged today". It also covers a card confirmed for another
   day ("add it for yesterday and save it") and needs no created-row plumbing through `answerPending` for this case. A
   name (the logged meal's title) or a from_day picks among that day's meals instead (4.3); the latest-meal fallback
   never runs when the person identified a meal some other way.
3. **`save_meal`'s `meal` field is the SOURCE slot** (save everything logged in that slot that day as one saved meal:
   "save my breakfast as my usual breakfast" when breakfast is oats + coffee). The saved meal's default slot follows the
   source (the slot, or the single entry's category). In a plan `[confirm, save_meal]` normalisePlan clears the slot,
   from_day and name, so the save is the card just accepted (2.8 rule 4): "add it and save it as my usual breakfast"
   must never combine the card with the coffee already in breakfast.
4. **Cardio numbers are bound by measure, not by bare number (9).** A number-was-said check would pass model text
   "30 minutes, 5 k, 30 calories" for an utterance "30 minutes, 5 k". `cardioBound()` requires every non-time measure
   the text parses to (km, kcal, level, floors, feet) to be a measure the utterance itself parses to ("5 k" matches
   "5 km"; calories only with a calorie word, same value). Time is looser on purpose: for `log_cardio` the minutes must
   match a time measure in the utterance OR be a number said this turn WITHOUT a unit or level word ("half an hour"
   matches "30 minutes"; the 8 of "level 8" or the 20 of "20 k" is never the minutes). Every measure is bound to THIS
   turn, so a follow-up must carry the whole session: the cardio note says so ("Say the whole session with the minutes,
   like 30 minutes, 5 k."), because a bare "30" after "I ran 5 k" leaves the model either carrying "5 k" from history
   (dropped again) or losing it. For a `log_set` the boundary binds the non-time measures, and its time too when the
   text has any non-time measure; a pure timed hold ("plank for 90" -> "90 seconds", "one thirty" -> "1 minute 30
   seconds") stays exactly as trusted as set numbers are today. A `log_set` that reaches the cardio logger (an exercise
   only the executor knows is a cardio machine) binds its minutes as `log_cardio` does, against `ActionEnv.heard`
   (decision 11), so "log my treadmill session" can never log 30 minutes nobody said.
5. **Usual-mode matching of recent items needs the label to cover every word said** (`coversWords`), so "my usual chicken
   bowl" can never log the lone "Chicken" item of a meal titled "Chicken bowl". Whole logged entries are not re-logged by
   name in batch 1 (see "Not in batch 1").
6. **`delete_set.amount` is a set number only when it was said as one** (`setNumberSaid`, 2.3): right after "set"/"number"
   ("set 3"), an ordinal word or digit ordinal within the 3 words before "set" ("the third set", "the 3rd set", "my second
   squat set"), or the whole answer is just the number ("two", "the second one", "number 2": the answer to the app's
   "Which set number was it?"). Otherwise it is dropped and the newest set is meant. "Delete my last bench set, it was 80
   for 8" must never become set 8.
7. **Exact undo everywhere.** The five deletes re-insert the row with the SAME id through a raw insert (AUTOINCREMENT
   tables never reuse ids, so a same-id insert can only fail when the row is back already, which resolves false). Earlier
   chips that hold that id (a log chip's `deleteTrackerEntry(id)`, `deleteDose(id)`, `reopenFast(id)`,
   `undoSetAnywhere(…, id)`, the session chips) keep pointing at the right row. `edit_meal`'s Undo writes the snapshot
   back raw (`restoreMealFields`, no `ensureMicros`), not through `updateMeal`. `delete_meal`'s Undo moves to the same
   pattern (`restoreMeal`, same id, 4.10): today it re-adds the meal under a NEW id, so undoing in order (the delete, then
   the original log chip) runs `deleteMeal(oldId)` on nothing, says "Undone: Logged …" and leaves the meal logged.
8. **`delete_meal` gets the same-turn exclusion too** (criterion B says every delete): meal writers add `meal:<id>` keys,
   and `runAction('confirm')` passes the turn's set into `answerPending` so a food card saved earlier in the same plan is
   keyed. Without this, "yes, and delete my earlier toast" with no name deletes the card just saved.
9. **`edit_meal` while a food card waits requires a `meal-` id** (else a plain statement, `PLAN_NOTES.editCard`: answer the
   card first, then say the change again). Without the id, "make the rice 300 grams" meant for the card could edit a
   logged meal that also has rice. The note is a statement, not a choice question: a meal on an unlisted day can never
   get an id, so a question would loop, and its "?" would hold the card's next yes at the gate.
10. **`speakableName`, `spokenTitle`, `dayWord`, `onDay`, `dayTail` move to `assistantLogic.ts`** (pure) and are imported back
    (and `speakableName` re-exported) by `assistantActions.ts`, so `gymActions.ts` can use them without an import cycle
    (`assistantActions` imports `gymActions`).
11. **No new `PendingConfirm`/`DoneChip` fields.** The question can be exactly what the model sees, because no question
    carries a stored insulin amount, medication text, custom-tracker value or dose (section 8). Two optional `ActionEnv`
    fields are added: `createdThisTurn` (criterion B) and `heard` (the turn's utterance, so the log_set-to-cardio route
    can bind its minutes; decision 4).
12. **Local delete words, narrowed (criterion K, no gate change).** Two concrete failures in the local word lists:
    (a) Right after a voice delete, the newest undoable chip IS that delete, so a bare "delete the last one" (the natural
    words of someone who logged a set three times) ran the delete's Undo and put the record back. The planner route of
    5.3 therefore also applies when the newest undoable chip is itself a delete or discard (title starts "Deleted " or
    "Discarded "). Plain "undo", "scratch that", "take it back" still reverse it.
    (b) "discard it", "throw it away" and "get rid of it" are whole-phrase NO words. As answers to "Discard this workout
    …?" or "Delete the …?" they mean yes, so a delete question waiting on one of them is asked again (never cancelled,
    never run). A food card keeps today's meaning (they turn it down).
13. **Custom trackers and notes never read their value out (criterion A).** A custom tracker's label and unit are the
    person's own free text ("Lantus" in "u", "Wegovy" with no unit, "Metformin" in "pills"), so no pattern can tell a
    medication from anything else: every custom tracker is treated as medication-like (4.5). Medication and symptom notes
    are picked by the person's own word for what they took or felt ("delete my metformin note"), never by stored note
    text, and the question names only that word.

## Not in batch 1 (follow-ups, write them into STATUS.md "Known, not fixed")

- A cardio handle for the Log sets screen (CardioPanel registers nothing; `log_cardio` needs a target or a name; with
  neither it says `GYM_TEXT.whichMachine`, "Say the machine with the session, …").
- Re-logging a whole earlier entry by its title ("log my chicken bowl again" when "Chicken bowl" was only ever an entry,
  not a saved meal). `copy_meals` still copies whole slots.
- Deleting a cardio session; deleting a side effect; editing a reading, dose or fast; splitting one item out of an entry.
- Servings edits ("make it 2 servings"), volume edits ("2 cups"): the app asks for grams.
- `report.tsx` not reloading under the sheet (pre-existing, not in criterion I's list).
- The STATUS.md:182 class (a log chip's Undo says "Undone" when its row was already gone) for rows outside batch 1.
- `MSG.leftUnsaved` / `MSG.replacedCard` say "card" for delete questions too (pre-existing wording).

---------------------------------------------------------------------------------------------------------------------

## 1. Contract changes (`src/lib/assistantTypes.ts`)

### 1.1 ACTION_TYPES (insert, keep order elsewhere)

- Food: after `'delete_meal'` add `'edit_meal'`, `'save_meal'`.
- Body and health: after `'log_side_effect'` add `'delete_reading'`, `'delete_dose'`, `'delete_fast'`.
- Gym: after `'finish_workout'` add `'discard_workout'`, `'log_cardio'`, `'delete_set'`.

### 1.2 Groups

```ts
export const GYM_ACTION_TYPES = [
  'start_workout', 'log_set', 'repeat_set', 'start_rest', 'stop_rest', 'rest_status', 'next_exercise', 'finish_workout',
  'set_rest_length', 'discard_workout', 'log_cardio', 'delete_set',
] as const satisfies readonly ActionType[];

/** Actions that leave something waiting for an answer (a food card or a delete question). normalisePlan keeps only the
 *  first per turn and puts it last; the controller runs at most one per turn. */
export const CARD_ACTION_TYPES = [
  'log_food', 'delete_meal', 'delete_set', 'delete_reading', 'delete_dose', 'delete_fast', 'discard_workout',
] as const satisfies readonly ActionType[];
```

`edit_meal`, `save_meal`, `delete_reading`, `delete_dose`, `delete_fast` are implemented in `assistantActions.ts`;
`delete_set`, `discard_workout`, `log_cardio` in `gymActions.ts`. `CONTROLLER_ACTION_TYPES` is unchanged.

### 1.3 ACTION_OPTIONS

Add `log_saved: ['usual'],` (the catalogue line then ends "Options: usual.").

### 1.4 ACTION_TARGET_PREFIXES

```ts
log_saved: ['saved-', 'recipe-', 'recent-', 'lib-'],
edit_meal: ['meal-'],
save_meal: ['meal-'],
delete_reading: ['tracker-'],
delete_dose: [],
delete_fast: [],
discard_workout: [],
log_cardio: ['ex-'],
delete_set: ['ex-'],
```

`plan_meal` stays `['saved-', 'recipe-', 'lib-']` (planMeal cannot plan a recent item: `suggestionOptions()` has no
recent ids). `delete_meal` stays `['meal-']`.

### 1.5 ACTION_DOCS (exact text; the prompt is built from these and `assistantPlan.test.js` checks each verbatim)

Replace `log_saved` and `cancel`, add the eight new entries:

```ts
log_saved:
  'Log a saved meal or recipe at once (target_id saved-/recipe-), or put a menu/restaurant item on a card to accept (target_id lib- or name). amount = servings (default 1); meal; day = the day they eat it now. option usual when they mean a food they have had before ("my usual oats", "oats again", "same coffee as yesterday"): a recent food (target_id recent-) only then; name is then the food alone and from_day the day they had it before, if said.',
cancel: 'They turn down the card or question that is waiting. Never for the running workout (discard_workout).',
edit_meal:
  'Change a meal already logged, at once (the app reads it back with Undo). target_id (meal-…), or name = its title with from_day = its day when it is not listed. text = the food inside it whose amount changes, amount + unit = its new amount as said (g, kg, lb or oz); meal, day, time = where it moves to. Never for the waiting food card (that is fix_food).',
save_meal:
  'Keep a meal already logged as a saved meal, at once. target_id (meal-…), or name = the logged meal\'s title with from_day = its day, or meal = everything logged in that slot (today, or from_day), never the slot named in the new meal\'s name; none = the meal logged most recently. text = the new name they give it. Never the waiting food card: to accept it and keep it, return confirm, then save_meal with only text.',
delete_reading:
  'Delete a tracker reading, blood sugar and insulin included; the app picks it and asks first. target_id (tracker-…) or name; day and time if they said them or picked one from the app\'s question (none = their newest reading in it). For a medication or symptom note: target_id tracker-medication or tracker-symptom, and name = what they took or felt, in their words ("metformin"). One per request.',
delete_dose:
  'Delete a GLP-1 dose logged by mistake (GLP-1 mode on only); the app picks it and asks first. day and time if they said them or picked one from the app\'s question (none = the newest dose). One per request.',
delete_fast:
  'Delete a finished fast; the app asks first. day = the day it began, time = the clock it began if they said one or picked one from the app\'s question (none = the newest finished fast). A running fast is ended with end_fast, never deleted. One per request.',
discard_workout:
  'Throw away the running workout without keeping it ("cancel this workout", "scrap it"); its sets stay in the log; the app asks first.',
log_cardio:
  'Log a cardio machine session at once. target_id (ex-… from Cardio machines) or name ("treadmill", "rower"); text = the session exactly as spoken, units included ("30 minutes, 5 k, 320 calories", "20 minutes at level 8", "25 minutes, 60 floors"); day. Needs the minutes; calories only if they said them.',
delete_set:
  'Delete a logged workout set; the app picks it and asks first. target_id (ex-…) or name; none = the exercise open on screen, else their newest set. amount = the set number on the Log sets screen if they said one ("set 3"), never its weight or reps; day. One per request.',
```

None of these contains a date or "saved-1" (assistantPlan.test.js:226). The escaped `\'` are single-quoted TS literals;
use template literals or double quotes if the file's style prefers.

### 1.6 Wire schema descriptions (PLANNER_SCHEMA)

- `from_day.description` becomes:
  `"copy_meals: the day to copy from; log_saved with option usual: the day they had it before; edit_meal and save_meal: the day the logged meal is on (same formats), or ''."`
- Everything else unchanged (the enums follow ACTION_TYPES automatically). Checked against assistantTypes.ts:445-457: the
  generic `name` ("A name to look up when no id in CONTEXT fits"), `day` and `time` ("'HH:MM', 24-hour") descriptions
  already fit save_meal's logged-meal title, a note's medication or symptom word and the clock a fast began.

### 1.7 Comments

- `PlannedAction.targetId` comment: add `'recent-k3x9q'` to the example ids. `fromDay` gets a comment:
  `/** copy_meals: the source day; log_saved usual: the day they had it before; edit_meal/save_meal: the logged meal's day. */`
- Header line 31 becomes: `- Exact numbers (water, weight, sets, cardio sessions, trackers, saved meals, recipes and recent foods) are logged at once, read back, with Undo; so are changes to a logged meal and copies of one into the saved meals.`
- Header line 32 gains: `Deletes put back the exact row, with its id.`

### 1.8 ActionEnv (two new optional fields)

```ts
  /**
   * Rows this turn's actions created, as 'set:<id>', 'tracker:<id>', 'dose:<id>' and 'meal:<id>'. One Set per turn,
   * shared by every action in it (the controller keeps it on the turn). A delete never picks a row listed here: the
   * card action runs last (normalisePlan), so "delete my last bench set, it was 80 for 8" would otherwise pick the set
   * just written. Creating executors add their new row's key; absent outside a planner turn (a local yes, a tap, tests).
   */
  createdThisTurn?: Set<string>;
  /**
   * What the person said this turn (the planner turn's utterance). Only the log_set route to the cardio logger reads
   * it: normalisePlan can't tell a cardio machine from a hold, so the executor binds that session's minutes to these
   * words (cardioBound 'said'). Absent outside a planner turn; then the check is skipped.
   */
  heard?: string;
```

Both must stay optional: `actions.smoke.js`, `joins-gym.js` `gymEnv()`, the copied review envs and the harness bridge build
envs without them.

### 1.9 SCREENS (IN: serves ability 3; from the brief's optional list)

Add to `SCREEN_IDS` after `'add_label'`: `'meal_builder'`, `'recipe_builder'`, and to `SCREENS`:

```ts
meal_builder: { href: '/builder?kind=meal', label: 'New saved meal', say: 'make a new saved meal by hand' },
recipe_builder: { href: '/builder?kind=recipe', label: 'New recipe', say: 'new recipe, write a recipe by hand' },
```

builder.tsx reads `kind` (34-36); no id is ever passed. Known and accepted: `screenName()` (assistant.ts) labels any
`/builder` path "New saved meal"; with `kind=recipe` and no id the builder consumes a leftover `takePendingRecipe()`
exactly as tapping "New recipe" does today.

No other contract type changes: `PendingConfirm`, `PendingFood`, `DoneChip`, `ActionOutcome`, `NormaliseContext`,
`PlanInput`, `PendingSummary` stay as they are.

---------------------------------------------------------------------------------------------------------------------

## 2. `src/lib/assistantLogic.ts`

### 2.1 Moved here from `assistantActions.ts` (exported, bodies unchanged)

`spokenTitle`, `speakableName`, `dayWord`, `onDay`, `dayTail` (and the `WEEKDAY_NAMES` / `MONTH_NAMES` arrays `dayWord`
needs; import `dayKey` from `./day` beside `addDays`). `assistantActions.ts` deletes its copies, imports them, and keeps
`export { speakableName } from './assistantLogic';` so `A.speakableName` (assistantActionsText.test.js:54-58) still works.

### 2.2 SpokenNumber gets its start index

`interface SpokenNumber { value: number; start: number; next: number }` — `start` = index of the number's first token.
Set it in every `out.push` of `spokenNumbers`. `saidWithUnit` and `numbersIn` are unchanged in behaviour.

### 2.3 New pure helpers (exported unless noted)

```ts
/** getRecentFoods' dedupe key, exactly (logging.ts imports this; the two must never drift). */
export function recentFoodKey(name: string, grams: number): string {
  return `${name.trim().toLowerCase()}|${Math.round(grams)}`;
}

/** A recent food's id in CONTEXT: FNV-1a of its key, base 36. Stable across turns and across a plan that logs other
 *  food first (never a list index). A collision resolves to the first (most recent) match. */
export function recentFoodId(name: string, grams: number): string {
  const key = recentFoodKey(name, grams);
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return `recent-${(h >>> 0).toString(36)}`;
}

/** True when every word they said (match stop words and plurals aside, as nameScore reads them) is in the label. */
export function coversWords(query: string, label: string): boolean  // uses the private tokens()

/** Words that mean "a food I have had before". Regex literal on purpose (see the D rule above). */
export const USUAL_WORDS = /\b(usual|usually|again|same|as always|like always|my regular)\b/i;

/** The food alone: usual words, day words and fillers removed ("my usual oats" -> "oats",
 *  "same coffee as yesterday" -> "coffee", "oats again" -> "oats"). */
export function stripUsualWords(name: string): string
//   remove, whole words, case-insensitive: my, usual, usually, again, same, as, always, like, regular, before,
//   yesterday, today, the, last time, this morning; collapse spaces; trim.

/** A usual word within 3 words before the food's first word or 3 words after its last, in what they said
 *  ("log my usual oats and a big mac": true for "oats", false for "big mac"). */
export function usualMeant(name: string, utterance: string): boolean
//   words = normalizeSpeech(utterance).split(' '); food = tokens of stripUsualWords(name) (non-stop words, unsingularised
//   match on normalizeSpeech words); find the first index where food[0] occurs; usual hit if any of the 3 words before
//   it or the 3 after the last food word is one of usual/usually/again/same, or the pair "my regular", "as always" or
//   "like always". A bare "regular" never counts: it is a menu size ("a regular McFlurry", the Booster Juice smoothies
//   and "Onion Rings, regular" in foodLibrary.ts), and usual mode would hide those library rows.

/** A supplement entry, also one moved into a food slot on the review card (Today opens /review?editId for every entry,
 *  and review.tsx's slot picker offers MEAL_CATEGORIES): its items carry `supplement`. Used by 3.2, 4.1, 4.2 and 4.3, so
 *  voice never lists, re-logs, scales (scaleItem leaves `supplement.folicAcidUg`/`preformedVitaminAUg` unscaled) or saves
 *  supplement items as food, which would skip the supplement upper-limit read-out. */
export const isSupplementEntry = (e: { category: string; source?: string; items: { supplement?: unknown }[] }): boolean =>
  e.category === 'supplements' || e.source === 'supplement' || e.items.some((i) => !!i.supplement);
//   supplements.ts builds every supplement item with a `supplement` object (it survives JSON as {}), logSupplement saves
//   source 'supplement', and updateMeal never rewrites source: any one of the three marks the entry.

/** Grams from a spoken mass; null for any other unit (a volume or a serving is never converted). */
export function toGrams(amount: number | null, unit: ActionUnit | null): number | null
//   g x1; kg x1000; lb x453.59237; oz x28.349523125 (for edit_meal 'oz' is a mass ounce); anything else null;
//   amount <= 0 or not finite -> null.

/** The set number they said, if any. Used only for delete_set.amount. True when n was said as a set number:
 *  (a) a number right after "set" or "number" ("set 3", "set number 3");
 *  (b) an ordinal within the 3 words before "set": a word first..tenth (1..10) or a digit ordinal, i.e. a number token
 *      followed by st/nd/rd/th (speechTokens splits "3rd" into "3 rd") ("the third set", "the 3rd set", "my second
 *      squat set");
 *  (c) the whole answer is the number: localPhrase(utterance) with the words set, number, the, it, its, was, is removed
 *      is exactly one spoken number equal to n ("one", "two", "set two", "number 2", "it was set 2"), or one ordinal,
 *      optionally followed by "one" ("second", "the second one", "the first one"). The number is matched BEFORE any
 *      trailing "one" is treated as filler, so a bare "one" is 1.
 *  Numbers in a set description stay false ("80 for 8", "it was 80 kilos for 8"). */
export function setNumberSaid(n: number, utterance: string): boolean
```

### 2.4 Cardio parsing (pure, unit-tested; `gymActions.ts` and `normaliseAction` both use it)

```ts
export type CardioField = 'minutes' | 'km' | 'kcal' | 'level' | 'floors' | 'feet';
export interface CardioMeasure {
  field: CardioField;
  value: number;
  miles?: boolean;
  /** Time only: the spoken numbers the run was built from ("1 hour 15" -> [1, 15]). */
  parts?: number[];
}

/** Every measure in the words, in order, duplicates kept. */
export function parseCardioMeasures(text: string): CardioMeasure[]

export type SpokenCardio =
  | { ok: true; minutes: number; distanceKm: number | null; miles: number | null; kcal: number | null;
      level: number | null; floors: number | null; feet: number | null }
  | { ok: false; reason: 'minutes' | 'twice' | 'range' };

/** One session: minutes required, every other field optional, each field at most once, all within bounds. */
export function parseSpokenCardio(text: string): SpokenCardio

/**
 * The boundary for log_cardio and for a log_set that reads as a timed session. Every NON-time measure the text parses
 * to must equal a measure the utterance parses to (same field, value within 0.01; km compared after conversion).
 * Time: 'said' accepts a time measure equal to one in the utterance, or whose minutes value is a BARE number of the
 * utterance, or whose every `parts` number is a bare number of the utterance; 'free' does not bind time.
 * A bare number = a spokenNumbers entry of the utterance that parseCardioMeasures did not use: the token at its `next`
 * (after skipping up to two of a, an, of) is no unit word of any field, and the token at `start - 1` is not level, lvl,
 * resistance, incline or at. So the 8 of "level 8", the 20 of "20 k" and the 6 of "at 6" are never minutes, while the
 * answer "30" and the digits of "1 15" are.
 * Callers: log_cardio 'said'; log_set 'said' when the text has any non-time measure, else 'free' (2.7); the log_set
 * route to the cardio logger 'said' against ActionEnv.heard (4.9).
 */
export function cardioBound(text: string, utterance: string, time: 'said' | 'free'): boolean
```

Grammar of `parseCardioMeasures` (over `speechTokens(text)` and `spokenNumbers(tokens)`):

- Unit words (the token at a number's `next`, after skipping up to two of `a`, `an`, `of`):
  - hours `h hr hrs hour hours`; minutes `min mins minute minutes`; seconds `s sec secs second seconds`;
  - km `k km kms kilometre kilometres kilometer kilometers`; miles `mi mile miles` (km = v x 1.609344, `miles: true`);
    metres `metre metres meter meters` (km = v / 1000). A bare `m` is NOT a unit (typed "30m" must never become 30 metres);
  - kcal `cal cals calorie calories kcal kcals kilocalorie kilocalories`;
  - floors `floor floors flight flights`; feet `ft feet foot`.
- Level: a number whose previous token (`start - 1`) is `level`, `lvl`, `resistance` or `incline` is a level, whatever
  follows it. This check runs before the unit lookup.
- "a"/"an" + a time unit with no number before it is 1 of that unit ("an hour", "a minute"). "half an hour" is the number
  0.5 (spokenNumbers) followed by the skipped "an" and "hour".
- Time is one measure per run: an hours, minutes or seconds unit, followed (directly or after "and") by another time unit,
  adds to the same measure. "and a half" straight after a time unit adds half of that unit ("an hour and a half" = 90).
  A bare number straight after an hours unit is minutes ("1 hour 15" = 75); straight after a minutes unit it is seconds
  ("a minute thirty" = 1.5). The measure value is minutes.
- Numbers with no unit and no level word are ignored ("at 6 am", "on machine 2").
- Speed is not a distance. A distance measure whose unit is followed by `h`, `hr`, `hour`, `an hour`, `a hour`,
  `per hour` or `per h` ("6 km/h" tokenises to "6 km h"; "10 k an hour"; "6 miles per hour") is a speed: it is dropped,
  and the time words after it are consumed (never a time measure, so never a second minutes measure). A number followed by
  `mph` or `kph` is a speed too and is dropped; `mph` and `kph` are never units.
- Rounding: minutes to 0.01, km to 0.01, kcal, floors and feet to whole numbers, level to 0.1.

`parseSpokenCardio`: any field with more than one measure -> `{ ok: false, reason: 'twice' }`; no minutes measure or
minutes <= 0 -> `'minutes'`; out of bounds -> `'range'`. Bounds: minutes <= 600; 0 < km <= 200; kcal <= 5000;
level <= 100; floors <= 1000; feet <= 50000. `miles` carries the spoken miles value when the distance was said in miles.

### 2.5 PLAN_NOTES additions (exact; the existing loop at assistantLogic.test.js:179-180 echo-checks them)

```ts
  editWhich: 'Which meal should I change?',
  editWhat: 'What should I change: the grams, the meal, the day or the time?',
  grams: 'Say the new amount with its unit, like 300 grams.',
  editCard: 'A food card is waiting. Answer it first, then tell me the change to the logged meal again.',
  saveAfterCard: 'Once the card is logged, ask me again to keep it as a saved meal.',
  saveWhich: 'Which logged meal should I keep?',
  cardio: 'Say the whole session with the minutes, like 30 minutes, 5 k.',
  whichReading: 'Which tracker was the reading in?',
  describeFood: "Tell me the food and how much, and I'll estimate it.",
```

`grams`, `editCard` and `cardio` are statements on purpose. Every amount they answer must be said with its unit (or the
whole session said again) THIS turn, so a question inviting a bare "300" or "30" would loop, and a "?" in a note holds a
waiting item's next yes at the gate (`asksSomethingElse`). Known friction, accepted: after "Which meal: lunch or dinner?"
for a grams change, the answer "lunch" carries no grams, so the `grams` note follows once and "300 grams" then completes it.

### 2.6 Mass words (module-private, beside MG_WORDS)

```ts
const MASS_WORDS: Record<'g' | 'kg' | 'lb' | 'oz', ReadonlySet<string>> = {
  g: new Set(['g', 'gs', 'gram', 'grams', 'gramme', 'grammes']),
  kg: new Set(['kg', 'kgs', 'kilo', 'kilos', 'kilogram', 'kilograms', 'kilogramme', 'kilogrammes']),
  lb: new Set(['lb', 'lbs', 'pound', 'pounds']),
  oz: new Set(['oz', 'ounce', 'ounces']),
};
const MASS_GAP = new Set(['a', 'an', 'of']);
/** The mass unit `amount` was said with this turn ('300 grams', '300g'), checked against the model's unit when it sent
 *  one; null when the number was not said with a mass word. */
function massUnitSaid(amount: number, unit: ActionUnit | null, utterance: string): 'g' | 'kg' | 'lb' | 'oz' | null
//   unit given: it must be a MASS_WORDS key and saidWithUnit(amount, utterance, MASS_WORDS[unit], MASS_GAP), else null.
//   unit null: the first of g, kg, lb, oz for which saidWithUnit holds, else null.
```

### 2.7 normaliseAction rules (new and changed cases; everything else unchanged)

The generic target-id check (prefix + `ctx.ids`) runs first as today.

```ts
case 'log_saved':
case 'log_supplement':
  if (!has(a.targetId, a.name)) return { note: null };   // unchanged; the usual marking is in normalisePlan
  break;

case 'edit_meal': {
  // A change said while a food card waits is the card's (fix_food) unless it names a logged meal by its listed id.
  if (ctx.pendingKind === 'food' && !a.targetId) return { note: PLAN_NOTES.editCard };
  if (!has(a.targetId, a.name, a.text)) return { note: PLAN_NOTES.editWhich };
  if (a.amount !== null) {
    const unit = massUnitSaid(a.amount, a.unit, ctx.utterance);
    if (!unit) return { note: PLAN_NOTES.grams };   // "change the eggs to 3", "2 cups", fl_oz, servings
    a.unit = unit;
  } else a.unit = null;
  if (a.time !== null && parseClock(a.time) === null) return { note: PLAN_NOTES.time };
  if (a.amount === null && !a.meal && !a.day && a.time === null) return { note: PLAN_NOTES.editWhat };
  a.amount2 = null; a.option = null; a.on = null; a.screen = null;
  break;
}

case 'save_meal':
  // text = the new saved meal's name; name = the logged meal's title (a source, 4.3). A wrong-prefix or unlisted id
  // (a recent- or saved- id for the food) is not "no target": it would fall back to the latest meal and save the wrong one.
  if (str(r.target_id, 60) && !a.targetId) return { note: PLAN_NOTES.saveWhich };
  if (!a.fromDay && a.day) a.fromDay = a.day;   // save_meal has no destination day: a day said is the logged meal's
  a.day = null; a.time = null; a.amount = null; a.amount2 = null; a.unit = null; a.option = null; a.on = null; a.screen = null;
  break;

case 'delete_reading':
  if (!has(a.targetId, a.name)) return { note: PLAN_NOTES.whichReading };
  if (a.time !== null && parseClock(a.time) === null) a.time = null;
  // A note is picked by what they took or felt, in their own words this turn; never a name the model made up, which
  // could probe stored note text (criterion A).
  if ((a.targetId === 'tracker-medication' || a.targetId === 'tracker-symptom') && a.name && !coversWords(a.name, ctx.utterance)) a.name = null;
  a.text = null; a.amount = null; a.amount2 = null; a.unit = null; a.option = null; a.meal = null; a.fromDay = null; a.on = null; a.screen = null;
  break;

case 'delete_dose':
  if (a.time !== null && parseClock(a.time) === null) a.time = null;
  a.targetId = null; a.name = null; a.text = null; a.amount = null; a.amount2 = null; a.unit = null; a.option = null; a.meal = null; a.fromDay = null; a.on = null; a.screen = null;
  break;

case 'delete_fast':
  // Only the day and the clock it began select a fast (the clock answers the app's "Which fast: …?"); a number never does.
  if (a.time !== null && parseClock(a.time) === null) a.time = null;
  a.targetId = null; a.name = null; a.text = null; a.amount = null; a.amount2 = null; a.unit = null; a.option = null; a.meal = null; a.fromDay = null; a.on = null; a.screen = null;
  break;

case 'discard_workout':
  // Nothing the model says selects the record: it is the running workout.
  a.targetId = null; a.name = null; a.text = null; a.day = null; a.time = null; a.amount = null; a.amount2 = null; a.unit = null; a.option = null; a.meal = null; a.fromDay = null; a.on = null; a.screen = null;
  break;

case 'delete_set':
  // amount is a set number only when they said it as one ("set 3"); a weight or reps never selects a set.
  if (a.amount !== null && !(Number.isInteger(a.amount) && a.amount >= 1 && a.amount <= 50 && setNumberSaid(a.amount, ctx.utterance))) a.amount = null;
  a.text = null; a.amount2 = null; a.unit = null; a.option = null; a.time = null; a.meal = null; a.fromDay = null; a.on = null; a.screen = null;
  break;

case 'log_cardio': {
  if (!a.text) return { note: PLAN_NOTES.cardio };
  const p = parseSpokenCardio(a.text);
  if (!p.ok && p.reason === 'minutes') return { note: PLAN_NOTES.cardio };
  // Every non-time measure must be one they said this turn (calories only with a calorie word, the same value); the
  // minutes must match their time words or be a bare number they said ("30", never the 8 of "level 8").
  if (!cardioBound(a.text, ctx.utterance, 'said')) return { note: PLAN_NOTES.cardio };
  a.amount = null; a.amount2 = null; a.unit = null; a.option = null; a.time = null; a.meal = null; a.fromDay = null; a.on = null; a.screen = null;
  break;   // 'twice' and 'range' are kept: the executor says what was wrong
}

case 'log_set': {
  if (!a.text) return { note: null };
  // A set text that reads as a timed session (a cardio session sent as log_set, or a hold in minutes/seconds) may carry
  // no distance, calories, level, floors or feet they didn't say. With any such measure it is a session, so its time is
  // bound too ("I ran 5 k" -> "30 minutes, 5 k" is dropped). A pure hold keeps today's trust ("plank for 90" ->
  // "90 seconds", "plank one thirty" -> "1 minute 30 seconds"); a pure-time log_set that turns out to be a cardio
  // machine is bound in the executor instead (4.9, ActionEnv.heard).
  const timeMode = parseCardioMeasures(a.text).some((m) => m.field !== 'minutes') ? 'said' : 'free';
  if (parseSpokenCardio(a.text).ok && !cardioBound(a.text, ctx.utterance, timeMode)) return { note: null };
  break;
}
```

### 2.8 normalisePlan additions (after the existing loop, before building `kept`)

1. **Usual marking for log_saved.** For every kept `log_saved` with no `targetId`:
   `const noId = actions.filter((x) => x.type === 'log_saved' && !x.targetId);` then for each `x` in `noId` with
   `x.option !== 'usual'`, set `x.option = 'usual'` when
   `(x.name && USUAL_WORDS.test(x.name)) || usualMeant(x.name ?? '', ctx.utterance) || (noId.length === 1 && USUAL_WORDS.test(ctx.utterance)) || !!x.fromDay`
   (from_day means something only in usual mode: "log the coffee I had yesterday" is yesterday's coffee, not a generic
   library coffee on a card).
   A `log_saved` with a `saved-`/`recipe-`/`lib-` target id keeps whatever option it has (the id decides).
   Cases this covers: model name "usual oats", no option (name test); model name "oats", no option, "log my usual oats"
   (single-action test); "log my usual oats and a big mac" with names "oats" and "Big Mac" (window test marks only oats);
   name "coffee" + from_day "yesterday" (from_day test); "log a regular McFlurry" is NOT marked (bare "regular" is a size).
   If the model returns `log_food` for "log my usual oats", it stays a fresh estimate on a food card that waits for a yes
   (nothing is saved unasked; the prompt and the Recent foods list make this unlikely; not converted, because a
   converted "same salad but with chicken" would lose the AI estimate it needs).
1a. **Recent ids only for a food had before.** A kept `log_saved` whose `targetId` starts with `recent-` gets
   `option = 'usual'` when `USUAL_WORDS.test(ctx.utterance) || !!x.fromDay`; otherwise it is dropped with
   `PLAN_NOTES.describeFood`, even when the model itself sent `option: 'usual'` (the person's words decide, not the model's
   option). (A recent row logs at once with no estimate and reads `amount` as servings of its listed
   grams: "I had 3 eggs" matched to a recent "Eggs | 100 g" row would log 300 g at once, never through describeMeal or a
   card. A described food is log_food, even when it is listed.)
2. **save_meal beside a new food card.** If `card?.type === 'log_food'`, drop every kept `save_meal` that has no
   `meal-` `targetId` (with or without a slot), and add `PLAN_NOTES.saveAfterCard` once. (It would run before the card
   exists: it would save an older meal, or a slot without the new food. `[log_saved lib-…, save_meal]` needs no rule
   here: order is kept, and save_meal's executor refuses while the menu card waits.)
3. The card collection already handles the five new card types (first kept, moved last, `PLAN_NOTES.oneCard` for more).
4. **save_meal after a confirm.** When the kept actions contain a `confirm` and a LATER `save_meal` with no `meal-`
   `targetId`, that save_meal gets `meal = null`, `fromDay = null`, and `text = text ?? name`, `name = null`: it saves the
   card just accepted (the latest meal, 4.3 path 5). The model fills `meal` from the new name ("my usual breakfast" ->
   meal 'breakfast'), and as a source slot that would combine the card with everything else in breakfast today and save
   it at once under a read-back ("Saved your breakfast as …") that never lists the extra foods.

---------------------------------------------------------------------------------------------------------------------

## 3. Planner prompt and CONTEXT (`src/lib/assistant.ts`)

### 3.1 PLANNER_SYSTEM: exact replacements and additions

Import `CARD_ACTION_TYPES` from `./assistantTypes`.

**The reply (say)** — REPLACE

> - When a food card goes up or is waiting, say is one short plain statement: no question, no offer, no "let me know". The card's own question follows it, and anything else that invites an answer makes the person's yes count for nothing.

WITH

```
- When a food card or a question (a delete, a big weigh-in change) goes up or is waiting, say is one short plain statement: no question, no offer, no "let me know". The app's own question follows it, and anything else that invites an answer makes the person's yes count for nothing.
```

**Fields** — REPLACE

> - At most 5 actions, in the order they should run, and at most one log_food or delete_meal per request.

WITH (template literal; the list follows the contract)

```
- At most 5 actions, in the order they should run, and at most one action that asks first (${CARD_ACTION_TYPES.join(', ')}) per request.
- Deletes find the record from target_id or name, day and time. Never put an amount from CONTEXT or the conversation into a delete; the only numbers a delete takes are a set number they said (delete_set's amount) and a clock time they said or chose from the app's own "Which …" question (time).
```

**Choosing actions** — REPLACE the first bullet

> - Food they describe goes to log_food (text = the food in their words, with amounts); the app estimates it and shows a card. Saved meals and recipes go to log_saved with their id; menu and restaurant items to log_saved with name. Water goes to add_water; any other drink is food.

WITH

```
- Food they describe goes to log_food (text = the food in their words, with amounts); the app estimates it and shows a card. Saved meals and recipes go to log_saved with their id; menu and restaurant items to log_saved with name. Water goes to add_water; any other drink is food.
- A food they have had before ("log my usual oats", "oats again", "same coffee as yesterday") is log_saved with option usual: the id from Recent foods, Saved meals or Recipes when one fits, else name = the food alone; from_day = the day they had it before, day = the day they eat it now ('' for today).
- Recent foods are only for a food they say they have had before (usual, again, same, my regular, as always); any other food they describe is log_food, even when it is listed.
- A change to a meal already logged (the grams of one food in it, its meal, its day or its time) is edit_meal with its meal- id and text = that food. A change to the waiting food card is fix_food.
- Keeping a logged meal as a saved meal is save_meal (text = the new name they give it; name = the logged meal's title only when it has no id). Accepting the waiting card and keeping it ("add it and save it as my usual breakfast") is confirm, then save_meal with only text (no target_id, no meal).
```

REPLACE the second bullet

> - Blood sugar goes to log_glucose, body weight to log_weight, a set to log_set (text = the set exactly as spoken). When the Log sets screen is open and they name no exercise, leave target_id and name empty.

WITH

```
- Blood sugar goes to log_glucose, body weight to log_weight, a set to log_set (text = the set exactly as spoken). When the Log sets screen is open and they name no exercise, leave target_id and name empty.
- Time, distance or calories on a cardio machine is log_cardio, never log_set. Ending the running workout without keeping it ("cancel this workout", "scrap my workout") is discard_workout, never cancel; finishing it ("I'm finished", "that's my workout") is finish_workout.
- Deleting a set, a tracker or blood sugar reading, a GLP-1 dose or a finished fast is delete_set, delete_reading, delete_dose or delete_fast; the app finds the record and asks first. Blood sugar is tracker-glucose. An insulin shot is delete_reading with tracker-insulin; delete_dose is only for a GLP-1 dose.
- "Delete that" or "delete the last one" reaches you only when the app had nothing of its own left to reverse, or its newest change was a delete: it never means undo; it means a record named in RECENT CONVERSATION; when it is unclear which, ask a short open question.
```

REPLACE

> - A question is waiting (such as deleting a meal): only the person's own yes answers it, so never return confirm for it. Turning it down means cancel; anything else is a new request.

WITH

```
- A question is waiting (such as a delete): only the person's own yes answers it, so never return confirm for it. Turning it down means cancel; anything else is a new request.
```

Everything else in PLANNER_SYSTEM is unchanged. The rule substrings pinned by assistantPlan.test.js:207-224 are all
kept. The prompt must still contain no `YYYY-MM-DD` and no `saved-1` (assistantPlan.test.js:226).

### 3.2 CONTEXT changes (formatVoiceContext / buildVoiceContext)

**VoiceContextData** gains `recentFoods?: RecentFood[];` (type-only import from `./logging`; the doc comment: "Foods
from recent meals, most recent first, supplements already left out by the read.").

**buildVoiceContext** adds one parallel read: `attempt(() => getRecentFoods(40, { skipSupplements: true }))` and passes
it as `recentFoods`.

**Meal rows** (both tables) gain a fifth cell and a new heading:

```
Meals today (id | title | meal | kcal | foods with grams):
meal-88 | Porridge | breakfast | 350 | Oats 40 g; Milk 200 g
meal-91 | Creatine | supplements | 0 | -
```

```ts
const foods = (e: MealEntry) => {   // isSupplementEntry from ./assistantLogic (2.3)
  if (isSupplementEntry(e) || !e.items.length) return '-';
  const shown = e.items.slice(0, 8).map((i) => `${cell(i.name, 40).replace(/;/g, ',')} ${round(i.estimated_grams)} g`);
  return shown.join('; ') + (e.items.length > 8 ? `; +${e.items.length - 8} more` : '');
};
// mealRows: cells: [cell(e.title), e.category, round(e.totals.calories), foods(e)]
// headings: 'Meals today (id | title | meal | kcal | foods with grams)' and `Meals ${viewedWords} (id | title | meal | kcal | foods with grams)`
```

Grams are always integers here (no decimals: assistantPlan.test.js:123 bans "2.5"). Supplement entries (`isSupplementEntry`,
including one moved into a food slot) never list items.

**Recent foods** — a new table right after "Recipes":

```
Recent foods (id | name | grams | kcal), newest first:
recent-1x8k2ab | Oats | 40 | 150
recent-0zq77d1 | Coffee with milk | 250 | 45
```

```ts
const RECENT_CAP = 15;
if (data.recentFoods) {
  const rows = data.recentFoods
    .filter((r) => !r.item.supplement)
    .slice(0, RECENT_CAP)
    .map((r) => ({ id: recentFoodId(r.item.name, r.item.estimated_grams), cells: [cell(r.item.name, 40), round(r.item.estimated_grams), round(r.item.calories)] }));
  table('Recent foods (id | name | grams | kcal), newest first', rows, 'none');
}
```

**Cardio heading** (criterion H):

```ts
// Cardio machines log sessions (minutes, distance, calories) on their own panel, never sets (log-exercise.tsx isCardio).
const CARDIO_HEADING = 'Cardio machines (sessions: minutes, distance and calories, never sets)';
```

**Unchanged, and must NOT appear anywhere in CONTEXT:** any GLP-1 dose (or the word "dose" or "mg": assistantPlan.test.js:123),
any tracker value (insulin units, medication text, blood sugar, steps…), ids for individual readings, doses, fasts, sets,
cardio sessions or workouts, supplement items or supplement recents, fast history. Deletes resolve their row inside the
app from tracker + day + time (+ set number), so the model never needs a record id or a stored amount.

---------------------------------------------------------------------------------------------------------------------

## 4. The abilities

Every executor below lives where section 1.2 says. Strings are exact; `${…}` parts are numbers, day words from
`dayWord`/`onDay`/`dayTail`, clocks from `sayClock`, or names passed through `speakableName(name, fallback)`. Fixed
sentences go into `ACTION_TEXT` (assistantActions.ts) or a new exported `GYM_TEXT` const (gymActions.ts).

Shared helper (assistantActions.ts and gymActions.ts each keep a private copy; pure):
`clockOf(ts) = sayClock(new Date(ts).getHours() * 60 + new Date(ts).getMinutes())` ("8:05 am").
`whenWords(day, ts) = \`${dayWord(day)} at ${clockOf(ts)}\`` ("today at 8:05 am", "yesterday at 9 pm", "November 20 at 12 pm").

### 4.1 Ability 1: re-log a food eaten before (`log_saved`, assistantActions.ts)

**FoodRef** gains a kind: `| { kind: 'recent'; id: string; label: string; item: FoodItem }` where `label` is the item's
name and the question label is `${item.name}, ${Math.round(item.estimated_grams)} grams` (two "Oats" at different grams
then read differently in `whichOne`, which collapses identical labels; the usual-mode statements of steps 2 and 7 list
distinct names instead). Every `switch (ref.kind)` gets a case.

**resolveFood(a, mode: 'log' | 'plan')** (planMeal passes 'plan', logSaved passes 'log'):

- `'plan'`: exactly today's pool and behaviour (saved, recipes, library).
- `'log'` and `a.option !== 'usual'`: today's behaviour. A `recent-` id never arrives here (normalisePlan 2.8 rule 1a marks
  it usual or drops it); names never match recents outside usual mode, so "log a Big Mac" keeps its menu card.
- `'log'` and `a.option === 'usual'` (never library or menu rows). A `recent-` id resolves against
  `getRecentFoods(200, { skipSupplements: true })` (first item whose `recentFoodId` equals it):
  1. `saved-`/`recipe-` target id -> that ref.
  2. `a.fromDay` set: `day = resolveDay(a.fromDay, today, 'past')` (null -> `ask(ACTION_TEXT.whichDay)`). The candidates
     are the items of that day's meals (`getMealsForDay(day)`, newest meal first) that are not `isSupplementEntry` (2.3),
     each item with `!item.supplement`, deduped by `recentFoodKey`. The food is
     `q = stripUsualWords(a.name ?? <the target recent item's name> ?? '')`; empty -> `ask(ACTION_TEXT.whichAgain)`.
     Keep items with `coversWords(q, item.name)`. One key -> it. Several: the FIRST (newest meal) whose
     `nameScore(q, name) === 1` -> it (the same food at two gram amounts: the newer one, read back with its grams);
     else the statement `That could be ${listWords(distinct names via speakableName, up to 3, 'or')}. Say it again with its name, like my ${speakableName(first name, 'usual')} from ${dayWord(day)} again.`
     (`ok: false`, nothing logged). None -> `I can't find ${speakableName(q, 'that')} logged ${onDay(day)}.`
  3. `recent-` target id -> that recent item (if it is gone, carry on with the name).
  4. `q = stripUsualWords(a.name ?? '')`; empty -> `ask(ACTION_TEXT.whichAgain)`.
  5. Pool, in this order: saved meals (newest first), recipes (newest first), recent items (most recent first,
     `!item.supplement`).
  6. Exact: the first ref in pool order with `nameScore(q, ref.label) === 1`.
  7. Else `bestMatch(q, pool.filter((r) => r.kind !== 'recent' || coversWords(q, r.label)), (r) => r.label)`: clear -> it;
     candidates -> the statement `That could be ${listWords(distinct candidate labels via speakableName, up to 3, 'or')}. Say it again with its name, like my usual ${speakableName(first label, 'one')}.`
     (`ok: false`, nothing logged); none ->
     `I can't find ${speakableName(q, 'that')} in your recent foods, saved meals or recipes.`

  **Why statements, not "Which one?" (revision 2):** every answer must carry a usual word or a from_day, or normalisePlan
  2.8 rule 1a drops a `recent-` id with `describeFood` and a bare name falls to the library path. The natural answer to a
  "Which one: A or B?" question ("the latte", "the 40 gram one") carries neither, so it would be a dead end. The
  statement asks for the whole thing again in one go, as the grams and cardio notes do (2.5).

Hand-checked: "my usual oats" with recent "Oats" and saved "Protein Oats" -> exact recent Oats (step 6). "usual chicken
bowl" with only a recent "Chicken" -> not covered, no saved match -> refusal (never the lone chicken). "my usual coffee"
with saved "Coffee cake" and recent "Coffee" -> exact recent Coffee. Two saved oats meals and no exact name -> question
(assistantLogic.test.js:34-35 keeps passing).

**Logging a recent ref** (in logSaved, after `servingsOf(a, 20)`, `pickDay(a.day, { ahead: 30 })`, `meal = a.meal ?? guessCategory()`):

```ts
const items = n === 1 ? [ref.item] : [scaleItem(ref.item, n)];        // the grams carry the amount; the name stays
const title = n === 1 ? ref.item.name : `${fmt(n, 2)} × ${ref.item.name}`;
const id = await logFoods(day, meal, title, items);                    // RecentPanel's call (add-panels.tsx:177-183)
env.createdThisTurn?.add(`meal:${id}`);
const grams = Math.round(items[0].estimated_grams);
```

- Read-back (grams said, so a wrong pick is caught):
  n = 1: `Logged ${speakableName(ref.item.name, 'it')}, ${grams} grams, to ${MEAL_WORD[meal]}${dayTail(day)}, ${kcal} calories.`
  n != 1: `Logged ${fmt(n, 2)} servings of ${speakableName(ref.item.name, 'it')}, ${grams} grams, to ${MEAL_WORD[meal]}${dayTail(day)}, ${kcal} calories.`
- Chip: exactly logSaved's (`title: \`Logged ${title}\``, `detail: \`${kcal} kcal · ${CATEGORY_LABEL[meal]}\`` + `· ${dayWord(day)}` when not today, `undo: () => deleteMeal(id)`).
- Outcome: `{ ok: true, changed: true, say, chip }`, exactly as logSaved's existing branches (assistantActions.ts:697), so
  the store refreshes and the data version moves (criterion I). Every refusal or question has no `changed`.
- Saved and recipe logs in logSaved also `env.createdThisTurn?.add(\`meal:${id}\`)` (decision 8).
- New ACTION_TEXT: `whichAgain: 'Say the food you had before, like my usual oats.'` (a statement; revision 2).
- Reload: Today via the store; RecentPanel / SavedPanel / RecipesPanel via the data version (section 7).

### 4.2 Ability 2: change a logged meal (`edit_meal`, assistantActions.ts, at once)

**Find the entry**

1. `meal-` id -> `getMealById`; null -> `{ ok: false, say: ACTION_TEXT.alreadyGone }`.
2. Else the days: `a.fromDay` ? `[resolveDay(a.fromDay, today, 'past')]` (null -> `ask(ACTION_TEXT.whichDay)`) :
   unique `[today, env.getViewedDay()]`. Entries = those days' meals that are not `isSupplementEntry` (2.3).
3. `a.name`: `bestMatch(a.name, entries, (e) => e.title)` with deleteMealAction's same-title rule (duplicates of the top
   title, clear by the 0.6 / 0.15 rule, -> the latest by timestamp). Clear -> it. Candidates -> `ask(whichMeal(candidates))`.
   No candidate -> go on to 4 with `q = a.text ?? a.name`.
4. Item search (`q = a.text ?? a.name`, when no entry yet): entries having an item with `nameScore(q, item.name) >= 0.6`.
   One -> it. Several -> `ask(whichMeal(hits))`. None -> `I can't find ${speakableName(q, 'that')} in a meal logged ${onDay(days[0])}.`
5. Nothing to search by -> `ask(ACTION_TEXT.editWhich)`.

`whichMeal(entries)`: labels are the entries' `MEAL_WORD[category]` when all differ ("Which meal: lunch or dinner?"),
else their titles, else `${title} at ${clockOf(timestamp)}`; asked as `Which meal: ${listWords(labels.map((l) => speakableName(l, 'that one')), 'or')}?`
(at most 3 labels).

**Refusals** (exact): `isSupplementEntry(entry)` (also a `meal-` id target, and a supplement entry moved into a food slot)
-> ACTION_TEXT `editSupplement: "That's a supplement entry, so I can't change it."`.

**The change** (snapshot first: `snap = structuredClone(meal)` or a JSON copy):

- Grams (`a.amount !== null`; normalisePlan guaranteed a mass unit said this turn):
  - `newG = toGrams(a.amount, a.unit)`, rounded to 0.1. `null` -> `ask(ACTION_TEXT.gramsHow)`; `newG < 1` -> `ask(ACTION_TEXT.gramsHow)`;
    `newG > 3000` -> `ask(ACTION_TEXT.gramsTooMuch)`.
  - The item: `a.text` -> `bestMatch(a.text, meal.items, (i) => i.name)`: clear -> it; candidates -> the statement
    `That could be ${listWords(names, 'or')} in ${speakableName(meal.title, 'that meal')}. Say the food with the new amount, like ${names[0]}, 300 grams.`
    (names = up to 3 candidate item names through speakableName; `ok: false`, nothing changed); none -> `I can't find ${speakableName(a.text, 'that')} in ${speakableName(meal.title, 'that meal')}.`
    No `a.text`: one item -> it; several -> the same statement over the first 3 items. (Revision 2: a "Which food …?"
    question invites "the rice", which carries no grams, so normalisePlan drops the amount and a second round follows;
    the statement gets food and grams in one answer.)
  - `old.estimated_grams` not > 0 -> `${speakableName(old.name, 'That food')} doesn't have a gram amount, so I can't scale it.`
  - Exactly review.tsx's setGrams (152-170): `{ ...scaleItem(old, newG / old.estimated_grams), name: old.name, estimated_grams: newG }`.
- Slot: `category = a.meal ?? meal.category`.
- Day: `a.day` -> `pickDay(a.day, { ahead: 30 })` (its error outcomes as they are); the clock time is KEPT (WhenPicker's
  day arrows): `ts = new Date(y, m - 1, d, old.getHours(), old.getMinutes(), old.getSeconds(), old.getMilliseconds()).getTime()`.
- Time: `a.time` -> `parseClock` minutes on the (new or current) day, seconds 0.
- Nothing differs from the entry -> `That's how ${speakableName(meal.title, 'it')} is logged already.`
- Save: `await updateMeal(meal.id, { category, title: meal.title, items, timestamp: dayOrTimeChanged ? ts : undefined })`
  (the review card's save; the title is never changed), then `after = await getMealById(meal.id)` (the stored form:
  `ensureMicros` may have rewritten legacy items, so compare against what was stored, never against what was passed).

**Read-back** (exact). `T = speakableName(meal.title, 'it')`, `I = speakableName(old.name, 'it')`,
`kcal = Math.round(after.totals.calories)`, `oldG = fmt(old.estimated_grams)`, `newGs = fmt(newG)`:

- grams only: `Changed ${I} in ${T} from ${oldG} to ${newGs} grams. It's ${kcal} calories now.`
- move only: `Moved ${T} ${where}.`
- both: `Changed ${I} in ${T} from ${oldG} to ${newGs} grams and moved it ${where}. It's ${kcal} calories now.`

`where`: slot changed -> `to ${MEAL_WORD[category]}`, then ` ${onDay(newDay)}` if the day changed, then ` at ${clock}` if
the time changed; else day changed -> `to ${dayWord(newDay)}`, then ` at ${clock}` if the time changed; else
`to ${clock}`. ("Moved Coffee to breakfast." "Moved Pasta to yesterday." "Moved Pasta to dinner yesterday at 7 pm."
"Moved Pasta to 7 pm.")

**Outcome:** `{ ok: true, changed: true, say: <read-back>, chip }`. `changed: true` is what makes the controller refresh the
store and bump the data version (Today, the Calories widget; criterion I). Every refusal and question has no `changed`.

**Chip:** `{ kind: 'food', title: \`Changed ${meal.title}\`, detail, undo }` with `detail` = the parts that apply, joined
`' · '`: `${old.name} ${oldG} g → ${newGs} g`, `${kcal} kcal`, `${CATEGORY_LABEL[category]}` (slot moved),
`${dayWord(newDay)} ${clockOf(ts)}` (day or time moved).

**Undo** (exact snapshot, like saveWeight's):

```ts
undo: async () => {
  const cur = await getMealById(meal.id);
  if (!cur || !sameMeal(cur, after)) return false;     // edited, moved or deleted since: left alone
  return restoreMealFields(snap);                       // raw write of the snapshot; false if the row is gone
},
```

`sameMeal(x, y)` compares `category`, `title`, `timestamp`, `day` and `JSON.stringify(items)`.

**Copy** (new ACTION_TEXT): `editWhich: 'Which meal should I change?'`, `gramsHow: 'Say the amount with its unit, like 300 grams.'`,
`gramsTooMuch: "That's more than 3 kilos for one food. Say the amount with its unit, like 300 grams."`, `editSupplement`
(above). The grams copy is a statement that asks for the unit: normalisePlan keeps an amount only when it was said with
a mass word this turn, so "How many grams…?" would invite a bare "300" that is dropped again (2.5).

Known and accepted: an item named "2 × Oats" (a saved meal logged as 2 servings) keeps its stale count in the name after
scaling, as the review card does.

### 4.3 Ability 3: save a logged meal (`save_meal`, assistantActions.ts, at once)

`executeAction` passes `pending` to it: `case 'save_meal': return await saveMealAction(action, env, pending);`

**The name:** `name = a.text` (only text: `a.name` is a source, below) with a leading "my ", "the ", "a " or "an " removed,
trimmed, first letter upper-cased, at most 60 characters; null when empty.

**The source entries**

1. `meal-` id -> that entry (`getMealById`; null -> `ACTION_TEXT.alreadyGone`).
2. `a.meal` (a slot): `day = a.fromDay ? resolveDay(a.fromDay, today, 'past') : today` (null -> `ask(ACTION_TEXT.whichDay)`).
   If `pending?.kind === 'food' && pending.meal === a.meal && pending.day === day` -> `ACTION_TEXT.saveCardWaiting`.
   Entries = that day's meals in that slot. None -> `I can't find anything logged for ${MEAL_WORD[a.meal]} ${onDay(day)}.`
3. `a.name` (the logged meal's title): `days = a.fromDay ? [resolveDay(a.fromDay, today, 'past')]` (null ->
   `ask(ACTION_TEXT.whichDay)`) `: unique [today, env.getViewedDay()]`; candidates = those days' meals that are not
   `isSupplementEntry`; `bestMatch(a.name, candidates, (e) => e.title)` with deleteMealAction's same-title rule (the latest
   of duplicate titles). Clear -> it; candidates -> `ask(whichMeal(candidates))` (4.2); none ->
   `I can't find ${speakableName(a.name, 'that')} logged ${onDay(days[0])}.`
4. `a.fromDay` alone: `day = resolveDay(a.fromDay, today, 'past')` (null -> `ask(ACTION_TEXT.whichDay)`); that day's meals
   that are not `isSupplementEntry`: one -> it; several -> `ask(whichMeal(meals))` (at most 3 labels, as 4.2); none ->
   `I can't find a meal logged ${onDay(day)}.`
5. None of these (no id, no slot, no name, no from_day): `pending?.kind === 'food'` -> `ACTION_TEXT.saveCardWaiting` (the
   card keeps waiting; nothing saved). Else `getLatestMeal()` (highest id, supplements left out); null ->
   `ACTION_TEXT.saveNothing`. In a plan `[confirm, save_meal]` the confirm has already saved and cleared the card
   (runAction re-reads `state.pending`), and normalisePlan cleared the slot, from_day and name (2.8 rule 4), so this path
   runs and the latest meal IS the card just saved, on whatever day it was for.

**Checks:** any source entry `isSupplementEntry` (also `getLatestMeal()`'s result, which skips only the supplements
category) -> `ACTION_TEXT.saveSupplement`. No name: one entry -> its title; several ->
`ask(ACTION_TEXT.saveName)`. A saved meal whose `normalizeSpeech(name)` equals the new one's ->
`ask(\`You already have a saved meal called ${speakableName(name, 'that')}. Say it again with another name.\`)`.
(Revision 2: both are statements. A "What should …?" question invites a bare name, and if the model then drops the
slot or from_day it carried, path 5 saves the latest meal under that name at once: the wrong source.)

**Save:** `items = entries.flatMap((e) => e.items)`;
`category = a.meal ?? (MEAL_CATEGORIES.includes(entries[0].category) ? entries[0].category : 'snack')`;
`id = await saveMeal(name, items, category)`; `saved = (await getSavedMeals()).find((s) => s.id === id)` (the stored
form, for the Undo check).

**Read-back:** one entry and `normalizeSpeech(name) === normalizeSpeech(entry.title)` -> `Saved ${speakableName(entry.title, 'it')} as a meal.`;
one entry otherwise -> `Saved ${speakableName(entry.title, 'it')} as a meal called ${speakableName(name, 'that')}.`;
a slot with several -> `Saved your ${MEAL_WORD[a.meal]} as a meal called ${speakableName(name, 'that')}.`

**Outcome:** `{ ok: true, changed: true, say: <read-back>, chip }` (criterion I: SavedPanel and the store reload). Every
refusal and question has no `changed`.

**Chip:** `{ kind: 'food', title: \`Saved meal ${name}\`, detail: \`${kcal} kcal · ${items.length} ${items.length === 1 ? 'food' : 'foods'}\`, openHref: screenHref('add_saved') ?? undefined, undo }`

**Undo:** `cur = (await getSavedMeals()).find((s) => s.id === id)`; `!cur` or `cur.name !== saved.name` or items JSON
differs -> `false`; else `deleteSavedMeal(id)`, `true`.

**Copy** (new ACTION_TEXT):
`saveCardWaiting: "That food card isn't logged yet. Once it's in your log, I can keep it as a saved meal."`,
`saveNothing: "I can't find a logged meal to save."`,
`saveSupplement: 'That entry is a supplement. Supplements are kept on the Supplements screen.'`,
`saveName: 'Say it again with a name, like save my breakfast as oat breakfast.'`.

Never: a saved meal from a waiting card (saved meals later log at once with no card, so an unaccepted estimate would
skip review forever).

### 4.4 Ability 4: delete a workout set (`delete_set`, gymActions.ts, card action)

gymActions imports `speakableName`, `dayWord`, `onDay`, `dayTail`, `sayClock` from `./assistantLogic` (decision 10).
Extract the type words `setLogged` uses into `setTypeWords(type: SetType): string` (' as a warm-up', ' as a drop set',
' to failure', '') and use it in both places.

**Pick the set (at ask time; the id is fixed in the question)**

1. Day: `action.day ? resolveDay(action.day, today) : (handle?.day ?? today)`; null -> `fail('Which day was that?')`.
   (A future day simply finds no sets.)
2. `created = env.createdThisTurn`; `groups = await getWorkoutForDay(day)` (sets in timestamp order: the screen's order).
3. Exercise: target id or name -> `findExercise(action, handle)` (its error copy as is); else the open Log sets
   exercise (`handle`); else the exercise of the day's newest set not in `created` (newest by timestamp, then id);
   none -> `fail(GYM_TEXT.noSetsOn(day))`.
4. Cardio machine -> `fail(\`${speakableName(exercise.name, 'That machine')} logs cardio sessions, not sets. You can remove a session on its screen.\`)`
   with an `open` chip to `screenHref('exercise', exercise.id)`.
5. `sets` = that exercise's sets that day (timestamp order). Position N = index + 1, warm-ups included (log-exercise.tsx:727-734
   numbers "Set {i + 1}"; never `set_index`, which repeats or skips after deletes).
   - `action.amount` (a set number, guaranteed said by normalisePlan): no sets -> `noSetOf`; `amount > sets.length` ->
     `fail(\`There are ${sets.length} sets of ${speakableName(exercise.name, 'that exercise')} ${dayText}. Which set number was it?\`)`
     (`dayText` = 'today' or `onDay(day)`); else that set (an explicit number may name a set from this turn).
   - No number: the newest set not in `created` (sort by timestamp, then id); none -> `noSetOf`.
6. `kind = exercise.kind`, `unit = env.unit`.

**Question:** `Delete set ${pos} of ${speakableName(exercise.name, 'that exercise')}, ${sayableSet(target, kind, unit)}${setTypeWords(target.setType)}, from ${dayWord(day)}?`
("Delete set 3 of Barbell Bench Press, 80 kilos for 8, from today?") Returned as `{ ok: true, pending: confirm }` with
`confirm = { kind: 'confirm', id: \`confirm-${chipId()}\`, question, askedTurn: 0, promptSpokenAt: 0, run }`.

**run()**

```ts
const cur = await getWorkoutSetById(target.id);
if (!cur) return { ok: false, clearPending: true, say: GYM_TEXT.setGone };
if (!sameSet(cur, target)) return { ok: false, clearPending: true, say: GYM_TEXT.setChanged };
await deleteWorkoutSet(target.id);
void updateGymWidget();
return {
  ok: true, clearPending: true, changed: true,
  say: `Deleted set ${pos} of ${speakableName(exercise.name, 'that exercise')}.`,
  chip: { id: chipId(), kind: 'gym', title: `Deleted ${setLabel(target, kind, unit)}`,
          detail: `${exercise.name} · set ${pos} · ${dayWord(day)}`, undo },
};
```

`sameSet` compares every column: exerciseId, day, timestamp, setIndex, weightKg, reps, durationS, addedKg, bodyweightKg,
setType, rpe, superset. The rest timer is left alone (the screen's × leaves it too).

**Undo:** the exercise must still exist (`(await getExercises()).some((e) => e.id === target.exerciseId)`, else `false`:
`deleteCustomExercise` removes its sets), then `if (!(await restoreWorkoutSet(target))) return false; void updateGymWidget(); return true;`
No `saveSet`/`logSetFor`/`addWorkoutSet`: no rest timer, no PR check or toast, no XP side effect (XP and PRs are
derived on read), the original timestamp and set_index come back.

**GYM_TEXT** (exported const in gymActions.ts):
`setGone: 'That set was already deleted.'`, `setChanged: 'That set changed since I asked, so I left it.'`,
`noSetsOn(day)` = `day === today ? "There aren't any sets logged today." : \`There aren't any sets logged ${onDay(day)}.\``,
`noSetOf(name, day)` = `\`There isn't a set of ${speakableName(name, 'that exercise')} logged ${day === today ? 'today' : onDay(day)}.\``.
(Function-valued entries are fine; gym.check.js calls them.)

Reload: StrengthPanel's load reads the data version (log-exercise.tsx:176-201); the Gym tab and session screen too.

### 4.5 Ability 5: delete a tracker reading (`delete_reading`, assistantActions.ts, card action)

`assistantLogic.ts` exports its three private regexes under new names and normaliseAction uses the exported ones:
`export const INSULIN_RE = /\binsulin\b/i; export const MEDICATION_RE = /\b(medication|medicine|meds|pill|pills|tablet)\b/i;
export const GLUCOSE_RE = /\b(glucose|blood sugar|sugar level)\b/i;` ("blood sugar" ties with blood pressure in bestMatch:
0.50 each, so the alias must win first).

**Pick the reading**

1. Tracker: `tracker-` id; else name: `GLUCOSE_RE` -> 'glucose', `INSULIN_RE` -> 'insulin', `MEDICATION_RE` ->
   'medication', else `bestMatch(name, defs, (d) => d.label)`: clear -> it; candidates -> `ask(whichOne(labels))`;
   none -> `ask(ACTION_TEXT.whichTracker)`.
2. Day (only when said): sleep with `/night/i` day words -> today (as logTracker); else `resolveDay(a.day, today, 'past')`;
   null -> `ask(ACTION_TEXT.whichDay)`.
3. Rows: `own = getOwnTrackerEntries(def.id, saidDay, 200)` (section 6: the person's own rows only, `source` null or not
   'hc', day DESC, timestamp DESC, id DESC for one-second timestamp ties; `saidDay` = the said day, else null). Reading
   own rows directly matters: Health Connect imports every BloodGlucose record from other apps for 14 days, so a CGM's
   ~288 rows a day would fill a mixed 500-row read and hide every own reading older than about 1.7 days. Glucose keeps
   `value !== null`; drop every row whose `tracker:${id}` is in `env.createdThisTurn`.
3a. **Text trackers (medication, symptom): pick by the person's word, never by stored text.**
   `rest` = `normalizeSpeech(a.name ?? '')` with the `MEDICATION_RE` words and `symptom`, `note`, `notes`, `entry` removed,
   spaces collapsed (`a.name` is the person's own words this turn: normaliseAction drops it otherwise, 2.7).
   - `rest` non-empty: keep own rows where `coversWords(rest, row.text ?? '') || nameScore(rest, row.text ?? '') >= 0.6`.
     None -> `I can't find a ${noun} for ${speakableName(rest, 'that')}${a.day ? ` ${onDay(day)}` : ''}.` Otherwise go on to
     step 4 with these rows (same-name rows are the double-log case: step 4 takes the newest).
   - `rest` empty: the candidates are the own rows on the said day (else on `own[0].day`), and with a time only those
     within 90 minutes of it. Two or more -> `ask(ACTION_TEXT.whichMedication)` / `ask(ACTION_TEXT.whichSymptom)`; one -> it
     (skip step 4); none -> step 5. Never ask by clock: notes logged back to back share a minute, and the question can't show the text.
   This runs BEFORE step 4's same-clock rule, so a time plus two same-minute notes ("Metformin 500 mg" and "Creatine 5 g",
   both 8:05 am) never silently deletes the other one.
4. With a time (`a.time`; the day is the said day or today): the own row on that day nearest the clock (minutes of day),
   within 90 minutes. Two equally near: when `clockOf(x) !== clockOf(y)` ->
   `ask(\`Which reading: ${clockOf(x)} or ${clockOf(y)}?\`)`; when their clock words are the same (the same minute: the
   advertised double-log case), take the newer (timestamp DESC, id DESC), as with no time, since a question listing two
   identical clocks could never be answered. Without a time: `own[0]`.
5. No own row: if `hasImportedEntry(def.id, saidDay)` -> `ACTION_TEXT.readingHc`; else
   with a time `I can't find ${aNoun} near ${sayClock(parseClock(a.time))}${dayTail(day)}.`, with a day `I can't find ${aNoun} ${onDay(day)}.`,
   else `I can't find ${aNoun} to delete.` HC rows are never deleted.

**Words for the record** (pure exported builders, so the unit test can check them: `readingNoun(def, row)`,
`readingQuestion(def, row, glucoseUnit, imperial, said?)`, where `said` is step 3a's `rest` when a note was picked by name):

- `medsLike(def)` = `def.group === 'meds' || def.group === 'custom'`. Every custom tracker counts: its label and unit are
  the person's own free text and custom trackers are always kind 'number' (trackers.ts getCustomTrackers), so no pattern
  can tell "Lantus" in "u", "Wegovy" with no unit or "Metformin" in "pills" from a non-medication tracker (a regex on
  `\b(mg|…|µg)\b` also never matches "µg": `\b` can't sit before µ). Text trackers (medication, symptom) and medsLike
  trackers never have their value or text read out, anywhere (criterion A).
- Noun: glucose `blood sugar reading`; insulin `${INSULIN_WORDS[row.text] ? INSULIN_WORDS[row.text] + ' ' : ''}insulin entry`;
  medication `medication note`; symptom `symptom note`; any custom tracker `${speakableName(def.label, 'tracker')} entry`;
  everything else `${trackerName(def)} reading`. `aNoun` = "a"/"an" by the noun's first letter (vowel -> "an").
- Value words (non-medsLike, non-text, so never a custom tracker): glucose `glucoseWords(value, settings.unit)`; pair
  `${fmt(v, 0)} over ${fmt(v2, 0)}`; scale `${v} out of ${def.max ?? 5}`; steps `${withCommas(v)} steps`; sleep
  `${fmt(v, 2)} hours`; length trackers `${fmt(v)} centimetres` or (height unit ft/in) `${fmt(v / CM_PER_INCH)} inches`;
  others `${fmt(v, 2)}` + ` ${UNIT_WORDS[def.unit] ?? def.unit}` when non-empty.
- When: steps, sleep and length trackers (day totals and measurements) `dayWord(row.day)`; all others `whenWords(row.day, row.timestamp)`.
- For: when `said` is non-empty (a note picked by the person's word), `forWords = \` for ${speakableName(said, 'that')}\``,
  else ''. Only the person's word from this turn, never `row.text`.

**Question:** value kinds `Delete the ${noun}, ${valueWords}, from ${when}?`; medsLike and text kinds
`Delete the ${noun}${forWords} from ${when}?` ("Delete the blood sugar reading, 6.2 millimoles per litre, from today at 8:05 am?",
"Delete the rapid-acting insulin entry from today at 10 pm?", "Delete the medication note for metformin from today at 8:05 am?",
"Delete the Lantus entry from today at 10 pm?").

**run()**

```ts
const cur = await getTrackerEntry(row.id);
if (!cur) return { ok: false, clearPending: true, say: ACTION_TEXT.readingGone };
if (!sameReading(cur, row)) return { ok: false, clearPending: true, say: ACTION_TEXT.readingChanged };   // tracker, day, value, value2, text, timestamp, source
await deleteTrackerEntry(row.id);
return { ok: true, clearPending: true, changed: true, say: `Deleted the ${noun}${forWords} from ${when}.${refill}`, chip };
```

`refill` = ` ${ACTION_TEXT.hcRefill}` for steps or sleep when `hasImportedEntry(def.id, row.day)` (computed at ask time),
else ''.
Chip: `{ kind: def.group === 'body' ? 'body' : 'health', title: \`Deleted ${noun}\`, detail, undo }`; detail =
non-medsLike value kinds `${formatEntry(def, row, imperial)} · ${when}`, all others (insulin, medication, symptom, every
custom tracker) `when` only (formatEntry prints insulin units, medication text and custom values: never for those).

**Undo:** `if (!(await allTrackers()).some((d) => d.id === row.tracker)) return false;` (a deleted custom tracker took its
rows with it) then `return restoreTrackerEntry(row);` (same id, every column, `source` null). No `setBodyFatPct`, no Health
Connect call, no `rescheduleAll`.

**ACTION_TEXT:** `readingGone: 'That reading was already deleted.'`,
`readingChanged: 'That reading changed since I asked, so I left it.'`,
`readingHc: 'That reading came from Health Connect, so it would come back at the next sync. Delete it in the app that recorded it.'`,
`hcRefill: 'Health Connect may fill that day in at its next sync.'`, `whichMedication: 'Which medication was it?'`,
`whichSymptom: 'Which symptom was it?'`.

`logTracker(a, env)`, `logGlucose(a, env)` (and logTracker's glucose branch passes `env` on) and `logSideEffect(a, env)`'s
symptom fallback add `tracker:${id}` to `env.createdThisTurn`. Reload: tracker.tsx, trackers.tsx, glucose.tsx and the
Today GlucoseCard already read the data version.

### 4.6 Ability 6: delete a GLP-1 dose (`delete_dose`, assistantActions.ts, card action)

1. `settings = await getGlp1Settings()`; off -> `{ ok: false, say: ACTION_TEXT.glp1OffDelete, chip: open 'Open GLP-1' (as logGlp1Dose) }`.
2. `doses = await getDoses(500)`, sorted timestamp DESC then id DESC. None at all -> `ACTION_TEXT.noDoses`.
3. Said day only (`resolveDay(a.day, today, 'past')`, null -> whichDay); drop `dose:${id}` keys in `env.createdThisTurn`;
   a time -> the nearest within 90 minutes on that day (or today); two equally near -> `Which dose: ${clockOf(x)} or ${clockOf(y)}?`
   only when `clockOf(x) !== clockOf(y)`; the same clock words (a dose logged twice in one minute) -> the newer
   (timestamp DESC, id DESC), never a question listing two identical clocks.
   "Delete the second one" = the newest after the exclusion.
4. None -> with a time `I can't find a GLP-1 dose near ${clock}${dayTail(day)}.`, else `I can't find a GLP-1 dose ${onDay(day)}.`
5. `med` from the DOSE's own medication, never `medById` (it falls back to semaglutide): `m = GLP1_MEDS.find((x) => x.id === dose.medication)`;
   `!m || dose.medication.startsWith('other')` -> 'your medication', else `m.label.split(' (')[0]`.

**Question** (pure exported builder `doseQuestion(dose)`): `Delete the dose of ${med} from ${whenWords(dose.day, dose.timestamp)}?`
— never `doseMg`, the site (site labels contain "right") or the note.

**run():** mode off now -> `{ ok: false, clearPending: true, say: ACTION_TEXT.glp1OffDelete }`; `cur = await getDose(dose.id)`;
missing -> `doseGone`; any of timestamp, day, medication, doseMg, site, note differ -> `doseChanged`; else
`deleteDose(dose.id)` -> `{ ok: true, clearPending: true, changed: true, say: \`Deleted the GLP-1 dose from ${when}.\`, chip: { kind: 'health', title: 'Deleted GLP-1 dose', detail: \`${med} · ${dayWord(dose.day)} ${clockOf(dose.timestamp)}\`, undo: () => restoreDose(dose) } }`.
No settings write (setGlp1Settings is banned), no `rescheduleAll` (the dose reminder is schedule-only, reminders.ts:95-99).
Nothing is recorded, computed or suggested (F).

**ACTION_TEXT:** `glp1OffDelete: "GLP-1 mode is off, so I can't change the dose log. You can turn it on from the GLP-1 screen."`,
`noDoses: "There isn't a GLP-1 dose logged yet."`, `doseGone: 'That dose was already deleted.'`,
`doseChanged: 'That dose changed since I asked, so I left it.'`.

`logGlp1Dose(a, env)` adds `dose:${id}`. Reload: glp1.tsx (`load(false)` keeps a half-typed dose) and the Today Glp1Card.

### 4.7 Ability 7: delete a finished fast (`delete_fast`, assistantActions.ts, card action)

A fast belongs to the day it BEGAN (the History list labels it so, fasting.tsx:163); when none began that day, the day
it ended.

1. Day said: `resolveDay(a.day, today, 'past')`; null -> `ask(ACTION_TEXT.whichFastDay)`.
2. `active = await getActiveFast()`; `history = await getFastHistory(500)` (finished only, start DESC).
3. No day and no time: `history[0]`; else `active` -> `ACTION_TEXT.fastRunning`; else `ACTION_TEXT.noFinishedFast`.
   A time with no day: the candidates are the finished fasts that began today or yesterday (the app's "Which fast"
   question only ever lists one day's fasts, and the model may drop the day when it answers); go on to step 4's time pick.
4. Day: `began` = history started that day. If none began and the running fast began that day -> `fastRunning`.
   Candidates = `began`, else history ended that day. None -> `I can't find a fast that began ${onDay(day)}.`
   With a time (`a.time`): the candidate whose start clock (minutes of day) is nearest, within 90 minutes; two equally
   near -> the newer; none within 90 minutes -> `I can't find a fast that began near ${sayClock(parseClock(a.time))}${a.day ? ` ${onDay(day)}` : ''}.`
   No time and more than one -> `Which fast: the one that began ${clockWords(x.startTs)} or the one that began ${clockWords(y.startTs)}?`
   (newest two). Its answer ("the 8 am one") comes back as `time` (kept by normaliseAction, 2.7), so it can't loop.
5. No same-turn exclusion for fasts: only finished fasts are candidates, so "end my fast and delete it"
   (`[end_fast, delete_fast]`) deletes the fast ended this turn, as meant.

**Question** (pure exported builder `fastQuestion(fast)`): `Delete the fast that began ${clockWords(f.startTs)} and lasted ${durationWords(fastHours(f))}?`

**run():** `cur = await getFast(f.id)`; missing -> `fastGone`; `cur.endTs === null` (reopened by end_fast's Undo
meanwhile) -> `fastRunning`; startTs, endTs, targetHours or protocol differ -> `fastChanged`; else `deleteFast(f.id)` ->
`say: \`Deleted the fast that began ${clockWords(f.startTs)}.\``, chip `{ kind: 'health', title: 'Deleted fast', detail: \`${durationWords(fastHours(f))} · began ${clockWords(f.startTs)}\`, undo: () => restoreFast(f) }`.
No `rescheduleAll` (finished fasts never drive reminders). Undo restores it FINISHED (end_ts set): never `startFast`,
never running, so the teen rules are untouched (F). Undo order then works: the delete's Undo restores the fast, end_fast's
Undo after it reopens it under its own teen guard (assistantActions.ts:1498).

**ACTION_TEXT:** `fastGone: 'That fast was already deleted.'`, `fastChanged: 'That fast changed since I asked, so I left it.'`,
`fastRunning: 'That fast is still running. Only a finished fast can be deleted, so end it first.'`,
`noFinishedFast: "I can't find a finished fast to delete."`, `whichFastDay: 'Which day did the fast begin?'`.

Reload: fasting.tsx and the Today FastingCard read the data version.

### 4.8 Ability 8: discard the running workout (`discard_workout`, gymActions.ts, card action)

1. `live = await getActiveSession()`; none -> `fail("There isn't a workout running.")`.
2. `row = await getSessionRow(live.id)` (raw, with `notes`: `toSession` drops it).
3. `what = live.name ? \`the ${speakableName(live.name, 'running')} workout\` : 'this workout'`;
   `mins = Math.round((Date.now() - live.startTs) / 60_000)`.

**Question:** `mins < 1` -> `Discard ${what} you just started? The sets you logged stay in your log.`; else
`Discard ${what} you started ${durationWords(mins * 60)} ago? The sets you logged stay in your log.` (The screen's own
"Stop this session?" fails the echo check: never reuse it.)

**run():** `cur = await getSessionRow(row.id)`; missing -> `fail`-shaped `{ ok: false, clearPending: true, say: GYM_TEXT.workoutGone }`;
`cur.end_ts !== null` -> `workoutEnded`; else count the sets kept (`sets` of `cur.day` with `timestamp >= cur.start_ts`,
warm-ups included), `await discardSession(cur.id); void updateGymWidget();` ->
`say: \`Discarded ${what}. The sets you logged stay in your log.\``, chip
`{ id: chipId(), kind: 'gym', title: \`Discarded ${live.name ?? 'workout'}\`, detail: \`Started ${clockOf(cur.start_ts)} · ${plural(kept, 'set')} kept\`, undo }`.

**Undo:** `if (!(await restoreSession(cur))) return false; void updateGymWidget(); return true;` — false when any session
is live now or the id exists. Same id, so the start chip's Undo and `sessionSummaryHref(id)` still mean this session.

**GYM_TEXT:** `workoutGone: 'That workout was already discarded.'`, `workoutEnded: 'That workout already ended.'`.

`start_workout`'s refusal "Finish or discard the one that's running first." is accurate now and stays (criterion H checked).
Never word anything "Finish it or throw it away first." ("throw it away" is a NO phrase).

Reload: session.tsx and workouts.tsx read the data version; session.tsx gets the auto-start fix in section 7.

### 4.9 Ability 9: log a cardio session (`log_cardio`, gymActions.ts, at once)

**Exercise** (cardio machines only: `muscleGroup === 'cardio'`; they have kind 'weight', so never test kind):

- `ex-` id: not found -> `fail("I couldn't find that exercise.")`; not cardio -> `fail(GYM_TEXT.notCardio(exercise, env.unit))`.
- name: an alias first (normalizeSpeech of the name): `rower`, `rowing`, `row` -> 'Rowing Machine'; `stairs`, `stairmaster`,
  `stair master`, `stepper`, `step machine` -> 'Stair Climber'; `cross trainer` -> 'Elliptical'; `exercise bike`,
  `spin bike` -> 'Stationary Bike'; `air bike` -> 'Assault Bike' (each only when that machine exists). Else
  `bestMatch(name, cardio, (e) => e.name)`: clear -> it; candidates ->
  `fail(\`That could be ${listWords(names via speakableName, 'or')}. Say the session again with the machine, like 30 minutes on the ${first name}.\`)`
  (up to 3; a statement, revision 2: the answer "the treadmill" would carry no minutes, and the session said in the
  earlier turn is no longer bound, so a question would cost two more rounds);
  none: a clear match among non-cardio exercises -> `fail(GYM_TEXT.notCardio(that, env.unit))`, else
  `fail(\`I couldn't find a cardio machine called ${speakableName(name, 'that')}.\`)`.
- neither -> `fail(GYM_TEXT.whichMachine)`. (No cardio screen handle in batch 1.)

**Day:** `action.day ? resolveDay(action.day, today) : today`; null -> `fail('Which day was that?')`; future ->
`fail(GYM_TEXT.cardioFuture)`.

**Shared logger** (also used by the log_set route below):

```ts
async function logCardioFor(exercise: Exercise, text: string, day: string): Promise<ActionOutcome> {
  const p = parseSpokenCardio(setWordsOnly(text, [exercise.name]));
  if (!p.ok) return fail(p.reason === 'minutes' ? GYM_TEXT.cardioMinutes : p.reason === 'twice' ? GYM_TEXT.cardioTwice : GYM_TEXT.cardioRange);
  const id = await addCardioEntry(exercise.id, { minutes: p.minutes, distanceKm: p.distanceKm ?? 0, level: p.level ?? 0,
    calories: p.kcal ?? 0, floors: p.floors ?? 0, feet: p.feet ?? 0 }, day);   // kcal 0 = not entered; never estimated
  ...
}
```

(`logCardioAction` first strips the spoken name too: `setWordsOnly(action.text ?? '', [action.name, exercise.name])`.)

**Read-back** `Logged ${speakableName(exercise.name, 'your cardio')}: ${parts.join(', ')}${dayTail(day)}.` where parts, in
order and only when present: `durationWords(Math.round(p.minutes * 60))`; distance — said in miles
`${fmt(p.miles, 2)} ${p.miles === 1 ? 'mile' : 'miles'} (${fmt(km, 2)} ${km === 1 ? 'kilometre' : 'kilometres'})`, else
`${fmt(km, 2)} ${km === 1 ? 'kilometre' : 'kilometres'}`; `${floors} floors`; `${feet} feet`; `level ${fmt(level)}`;
`${kcal} calories`. ("Logged Treadmill: 30 minutes, 5 kilometres, 320 calories.")

**Chip** `{ id: chipId(), kind: 'gym', title: \`Logged ${exercise.name}, ${fmt(p.minutes)} min\`, detail, undo: () => deleteCardioEntry(id), openHref: screenHref('exercise', exercise.id) ?? undefined }`,
`changed: true`. Detail = the panel's row format joined `' · '`: `${fmt(min)} min`, `${floors} fl`, `${feet} ft`,
`${fmt(km, 2)} km`, `${(min / km).toFixed(1)} min/km` (with a distance), `lvl ${fmt(level)}`, `${kcal} kcal`, and
`dayWord(day)` when not today. `deleteCardioEntry` now returns `false` when the row is already gone (section 6).

**log_set and repeat_set aimed at a cardio machine** (criterion H; replaces `cardioReason` at gymActions.ts:108, 406, 469):

- `logSetAction`: after `findExercise`, if cardio: `text = setWordsOnly(action.text ?? '', [action.name, exercise.name])`;
  `parseSpokenCardio(text).ok` -> first
  `if (env.heard !== undefined && !cardioBound(text, env.heard, 'said')) return fail(GYM_TEXT.cardioMinutes);`
  (normalisePlan bound only the non-time measures of a pure-time text, because it can't tell a cardio machine from a
  hold: "log my treadmill session" -> log_set "30 minutes" must never log 30 minutes nobody said; decision 4), then day as
  above (said day, else today; future -> cardioFuture) and `return logCardioFor(exercise, text, day)`; else
  `fail(cardioReason(exercise))`. Holds on non-cardio exercises never reach this check.
- `repeatSetAction` and `saveSet` on cardio -> `fail(cardioReason(exercise))` / `no(cardioReason(exercise))`.
- `cardioReason(exercise)` = `${speakableName(exercise.name, 'That machine')} is cardio: tell me the minutes, like 30 minutes, 5 k.`

**GYM_TEXT:** `whichMachine: 'Say the machine with the session, like 30 minutes on the treadmill, 5 k.'` (a statement,
revision 2, for the same reason),
`notCardio(e, unit)` = `${speakableName(e.name, 'That exercise')} isn't a cardio machine, so it takes sets, like ${voiceExample(e.kind, unit)}.`
(`unit` = `env.unit`), `cardioMinutes: 'Say the whole session with the minutes, like 30 minutes, 5 k.'` (the same words as
`PLAN_NOTES.cardio`: every measure is bound to this turn, so the answer must carry all of them; a statement, so nothing
waiting is held at the gate),
`cardioTwice: 'Say the session once, like 30 minutes, 5 k, 320 calories.'`,
`cardioRange: 'That session sounded off. Say it again, like 30 minutes, 5 k.'`,
`cardioFuture: 'I can only log cardio for today or earlier.'`.

Known and kept: `addCardioEntry` stamps `Date.now()` even for a past day (the panel does the same; the Health Connect
export then places a "yesterday" session at today's clock time). Calories never change targets unless the person set
cardio add-back above 0%, and add-back only raises a target (no teen or cut risk).

Reload: CardioPanel gets the data version (section 7); the Gym tab, Today's "Energy burned" card and `useDayTargets`
already reload.

### 4.10 Same-turn keys (criterion B): who adds what

Creating executors add their new row's key to `env.createdThisTurn` (optional chaining: absent outside a planner turn):

| Writer | Key | Change needed |
|---|---|---|
| `setLogged` (log_set and repeat_set, screen path and direct path) | `set:${r.id}` | `logSetAction`/`repeatSetAction` pass `env.createdThisTurn` as a new last parameter `created?: Set<string>` |
| `logTracker` (every tracker, insulin and medication included) | `tracker:${id}` | signature `logTracker(a, env)`; its glucose branch calls `logGlucose({ ...a, option: null }, env)` |
| `logGlucose` | `tracker:${id}` | signature `logGlucose(a, env)` |
| `logSideEffect`, symptom-tracker fallback | `tracker:${id}` | signature `logSideEffect(a, env)` |
| `logGlp1Dose` | `dose:${id}` | signature `logGlp1Dose(a, env)` |
| `confirmPending` (food card saved) | `meal:${id}` | use its `env` argument (rename `_env`) |
| `logSaved` (saved meal, recipe, recent food), `logPlanned`, `copyMealsAction` (every id), `logSupplementAction` | `meal:${id}` | `logPlanned(a, env)`, `copyMealsAction(a, env)` gain env |

`executeAction` passes `env` to each of these. Not keyed: fasts (only finished fasts can be deleted; end_fast creates no
row, start_fast makes a running one, which delete refuses), sessions (discard acts on the running one), cardio and saved
meals (no delete of them in batch 1), edits (not a creation).

**delete_meal (decisions 7 and 8):** `deleteMealAction(a, env)` drops every meal whose `meal:${id}` is in
`env.createdThisTurn` before matching (name path and newest path). An explicit `meal-` id is never from this turn (CONTEXT
was built before it), so it is left as is. Its question and run are unchanged. Its Undo becomes `() => restoreMeal(snap)`
(section 6: the same id, every column exactly as stored, no `ensureMicros`), replacing today's `addMeal` re-add under a new
id. With the new id, undoing in order (the delete, then the original "Logged …" chip) ran `deleteMeal(oldId)` on nothing,
said "Undone: Logged Porridge." and left the restored meal logged; `restoreMeal` resolves `false` when the id exists.

---------------------------------------------------------------------------------------------------------------------

## 5. Controller changes (`src/lib/voiceMode.ts`; minimal, the gate is not redesigned)

1. **createdThisTurn and heard (criterion B; decision 4).** `TurnCtx` gains `created: Set<string>` and `heard: string`;
   `newTurn` sets `created: new Set()` and `heard: ''`, and `beginTurn(text, mode)` sets `ctx.heard = text`.
   `function actionEnv(signal?: AbortSignal, created?: Set<string>, heard?: string)` adds
   `...(created ? { createdThisTurn: created } : {})` and `...(heard ? { heard } : {})`.
   `runAction`'s default branch calls `actionEnv(signal, ctx.created, ctx.heard)`. `answerPending(pending, intent, created?)` builds
   its env with `actionEnv(undefined, created)`; `runAction`'s `'confirm'` case passes `ctx.created` (so a food card saved
   by a planner confirm is keyed `meal:<id>` before a later delete_meal / save_meal in the same plan). `localAnswerTurn`
   and `answerByTap` pass nothing (nothing runs after them in that turn). Executors only ever `add` to the Set.
   Why on the turn: `actionEnv` builds a fresh object for every action (runAction default branch), and a delete's
   `run()` executes in a LATER turn (a local yes or a tap), where it needs no set: the target id was fixed when the
   question was built.
2. **The opened-exercise redirect** in `runActions` (the `opened` variable) extends from `log_set`/`repeat_set` to
   `log_cardio` (any source) and to `delete_set` only when `opened` came from `open_screen` 'exercise', never from
   `next_exercise`: "open bench and delete my last set" must not pick the previous screen's exercise, but normalisePlan
   always moves delete_set last, so "delete my last set and go to the next exercise" arrives as `[next_exercise,
   delete_set]`, and the exercise just moved to has no sets yet. Track the source: `opened = { targetId, name, via: 'open' }`
   from open_screen, `{ …, via: 'next' }` from `nextExerciseOpened` (the `via` field is stripped before spreading into the
   action), and a failure records its source too (`{ failed: true, via }` in place of today's bare `'failed'`). For
   delete_set, anything from next_exercise is ignored, success or failure: the existing "a failed open makes the set wait"
   skip applies to delete_set only after a failed open_screen, never after a next_exercise that couldn't move on (else
   "delete my last set and go to the next exercise" would silently skip the delete). log_set, repeat_set and log_cardio
   keep today's behaviour for both sources. Either way the question names the exercise, so a wrong pick is caught before
   anything is deleted.
3. **Nothing-to-undo routing (criterion K).** In `handleUtterance`, the `'undo'` branch becomes:

   ```ts
   } else if (intent === 'undo') {
     // A delete/remove verb ("delete that", "remove the last one") with nothing waiting goes to the planner as a request
     // to delete a record when the app has nothing of its own to reverse, OR when its newest change is itself a delete or
     // discard: reversing that would put back the record the person just asked to delete (decision 12a). Every delete
     // asks first, so this can't remove anything unasked. Otherwise, and whenever something waits, the words stay a
     // local undo; "undo", "scratch that", "take it back" always do.
     const newest = newestUndoable();
     if (!state.pending && /\b(delete|remove)\b/.test(localPhrase(text)) && (!newest || /^(Deleted|Discarded) /.test(newest.title))) {
       await plannerTurn(text, mode);
       return;
     }
     await localUndoTurn(text, mode);
     return;
   }
   ```

   It must sit before `localUndoTurn` (both it and `plannerTurn` call `beginTurn`; falling through after one would show
   the turn twice). `localPhrase` is already imported from assistantLogic. Every delete and discard chip title in 4.4-4.8
   and delete_meal's (`Deleted ${snap.title}`) starts that way, and no other chip title does today, so no new DoneChip
   field is needed (decision 11). "undo", "scratch that", "revert" with nothing still say "There's nothing to undo."
   writes-2-controller case B ("delete that" with a delete question waiting re-asks) is unchanged.
4. **Discard words answering a delete question (decision 12b).** In `handleUtterance`'s yes/no branch, before
   `localAnswerTurn`: when `intent === 'no'`, `state.pending?.kind === 'confirm'` and `localPhrase(text)` is one of
   `discard it`, `throw it away`, `get rid of it`, run a re-ask turn instead:

   ```ts
   if (intent === 'no' && state.pending?.kind === 'confirm' && CONFIRM_AMBIGUOUS_NO.test(localPhrase(text))) {
     // "Discard this workout …?" -> "discard it" means yes, but the word list says no: ask again, never cancel or run.
     const ctx = beginTurn(text, mode);
     ctx.acted = true;
     addNote(ctx, PLAN_NOTES.reask);   // finishTurn asks the question again, last
     if (isStale(ctx)) return;
     await finishTurn(ctx, mode);
     return;
   }
   ```

   with `const CONFIRM_AMBIGUOUS_NO = /^(discard it|throw it away|get rid of it)$/;` in voiceMode.ts (a regex literal, per
   the D rule on intent words in string literals). `kind === 'confirm'` also covers the big weigh-in question: there too
   these words are re-asked instead of cancelling, which is harmless (nothing runs, and "no" still turns it down). Never
   route this through `localUndoTurn`: when a voice write is newer than the waiting question (`chipNewerThanPending()`), it
   would reverse that unrelated write. A food card keeps today's meaning (cancelPending). Do not add any "delete it"
   phrase to a local set (`readingHc` contains "Delete it").
5. **Hands-free one-word answers.** The stray-word filter (voiceMode.ts:1411) drops every non-intent utterance under 2
   words in hands-free, so a one-word answer to the app's own question ("lunch" to "Which meal: lunch or dinner?", "two"
   to "Which set number was it?", "thirty" to "Say the whole session with the minutes, …") never reaches the planner and
   the app silently listens again. The filter applies only when `state.pending !== null || !lastReplyInvited()`, where
   `lastReplyInvited()` is true when the latest assistant turn's text contains "?" or has a sentence that begins "Say "
   (`/(^|[.!?]\s+)Say /`: the app's own statements that ask for something, 2.5 and section 4). Revision 2: there is NO
   number exemption — "one", "half", "quarter" and recogniser digits are common gym noise, and a number after a reply
   that asked nothing would cost a planner call and a spoken reply on the person's key. Gym noise while a card waits
   still costs no planner call, and android.test.js's "hmm" case (after a non-question reply) still passes.
6. Nothing else changes: `isCardType` reads `CARD_ACTION_TYPES`, so the five new deletes are one-per-turn and skipped after
   `ctx.cardMade` automatically; a planner `confirm` never resolves a PendingConfirm (normalisePlan's reask and
   runAction's `pending.kind !== 'food'`); `bargeIn` stamps only food cards.

---------------------------------------------------------------------------------------------------------------------

## 6. Lib changes (no schema change; every statement goes into `e2e/voicecheck/sql.check.mjs`)

Use each file's own connection helper (`connect()` in db.ts, `appDb()` elsewhere). Every restore returns
`r.changes > 0`.

**db.ts**

```ts
export async function addCardioEntry(exerciseId: number, entry: NewCardio, day: string): Promise<number>   // same INSERT; return r.lastInsertRowId
export async function deleteCardioEntry(id: number): Promise<boolean>    // same DELETE; return r.changes > 0 (CardioPanel ignores it)

/** The newest logged meal by id (the one logged most recently), supplements left out. */
export async function getLatestMeal(): Promise<MealEntry | null>
//   SELECT * FROM meals WHERE category != 'supplements' AND source != 'supplement' ORDER BY id DESC LIMIT 1
//   (map with the existing row mapper; 4.3 still refuses an isSupplementEntry result)
//   meals.source is TEXT NOT NULL (db.ts:88), so `source != 'supplement'` drops no row by NULL (checked, revision 2).

/** delete_meal's Undo: the exact row back with its id (no ensureMicros, no recomputed totals); false when that id exists. */
export async function restoreMeal(m: MealEntry): Promise<boolean>
//   INSERT INTO meals (id, timestamp, day, category, photo_uri, title, items, calories, protein_g, carbs_g, fat_g,
//     sugar_g, sodium_mg, potassium_mg, source, confidence)
//   SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM meals WHERE id = ?)
//   [m.id, m.timestamp, m.day, m.category, m.photoUri ?? null, m.title, JSON.stringify(m.items), m.totals.calories,
//    m.totals.protein_g, m.totals.carbs_g, m.totals.fat_g, m.totals.sugar_g, m.totals.sodium_mg, m.totals.potassium_mg,
//    m.source, m.confidence ?? null, m.id]
//   (the 13 CREATE TABLE columns plus the three addColumnIfMissing ones, db.ts:184-186; deleteMeal leaves the photo file)

/** edit_meal's Undo: writes a snapshot back exactly (no ensureMicros, no recomputed totals). */
export async function restoreMealFields(m: MealEntry): Promise<boolean>
//   UPDATE meals SET category = ?, title = ?, items = ?, calories = ?, protein_g = ?, carbs_g = ?, fat_g = ?,
//     sugar_g = ?, sodium_mg = ?, potassium_mg = ?, timestamp = ?, day = ? WHERE id = ?
//   [m.category, m.title, JSON.stringify(m.items), m.totals.calories, m.totals.protein_g, m.totals.carbs_g, m.totals.fat_g,
//    m.totals.sugar_g, m.totals.sodium_mg, m.totals.potassium_mg, m.timestamp, m.day, m.id]

export async function getWorkoutSetById(id: number): Promise<WorkoutSet | null>
//   SELECT * FROM workout_sets WHERE id = ?   -> toSet(row)

/** delete_set's Undo: the exact row back with its id; false when that id exists. */
export async function restoreWorkoutSet(s: WorkoutSet): Promise<boolean>
//   INSERT INTO workout_sets (id, exercise_id, day, timestamp, set_index, weight_kg, reps, set_type, rpe, superset, duration_s, added_kg, bodyweight_kg)
//   SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM workout_sets WHERE id = ?)
```

**trackers.ts** — `TrackerEntry` gains `source?: string | null;` (the column exists; `SELECT *` already returns it; the cast
at assistantActions.ts:1317 can go). `getTrackerEntries` is unchanged (the screens keep it).

```ts
/** delete_reading's rows: the person's own entries only (Health Connect rows never crowd them out), newest first. */
export async function getOwnTrackerEntries(tracker: string, day: string | null, limit = 200): Promise<TrackerEntry[]>
//   SELECT * FROM tracker_entries WHERE tracker = ? AND (source IS NULL OR source <> 'hc') [AND day = ?]
//     ORDER BY day DESC, timestamp DESC, id DESC LIMIT ?
/** True when Health Connect imported a row for that tracker (on that day, when given): readingHc and hcRefill only. */
export async function hasImportedEntry(tracker: string, day: string | null): Promise<boolean>
//   SELECT 1 FROM tracker_entries WHERE tracker = ? AND source = 'hc' [AND day = ?] LIMIT 1
export async function getTrackerEntry(id: number): Promise<TrackerEntry | null>    // SELECT * FROM tracker_entries WHERE id = ?
export async function restoreTrackerEntry(e: TrackerEntry): Promise<boolean>
//   INSERT INTO tracker_entries (id, tracker, day, value, value2, text, timestamp, source)
//   SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM tracker_entries WHERE id = ?)    (source = e.source ?? null)
```

**glp1.ts**

```ts
export async function getDose(id: number): Promise<Dose | null>     // SELECT * FROM med_doses WHERE id = ?  -> toDose
export async function restoreDose(d: Dose): Promise<boolean>
//   INSERT INTO med_doses (id, timestamp, day, medication, dose_mg, site, note)
//   SELECT ?, ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM med_doses WHERE id = ?)    (day and note exactly as stored)
```

**fasting.ts**

```ts
export async function getFast(id: number): Promise<Fast | null>     // SELECT * FROM fasts WHERE id = ?  -> toFast
/** delete_fast's Undo: a FINISHED fast back with its id (never a running one). */
export async function restoreFast(f: Fast): Promise<boolean>
//   f.endTs === null -> return false
//   INSERT INTO fasts (id, start_ts, end_ts, target_hours, protocol)
//   SELECT ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM fasts WHERE id = ?)
```

**workout.ts**

```ts
export interface SessionRow { id: number; day: string; start_ts: number; end_ts: number | null; name: string | null; planned: string | null; notes?: string | null }
//   (export the existing interface and add `notes`)
export async function getSessionRow(id: number): Promise<SessionRow | null>   // SELECT * FROM workout_sessions WHERE id = ?
/** discard_workout's Undo: the live session back with its id; false while any session is live or the id exists. */
export async function restoreSession(r: SessionRow): Promise<boolean>
//   INSERT INTO workout_sessions (id, day, start_ts, end_ts, name, planned, notes)
//   SELECT ?, ?, ?, NULL, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM workout_sessions WHERE id = ? OR end_ts IS NULL)   (notes = r.notes ?? null)
```

**logging.ts**

```ts
export async function getRecentFoods(limit = 40, opts: { skipSupplements?: boolean } = {}): Promise<RecentFood[]>
//   opts.skipSupplements: 'SELECT items, day FROM meals WHERE category != ? AND source != ? ORDER BY timestamp DESC LIMIT 200'
//   with 'supplements', 'supplement',
//   and items carrying `supplement` are skipped too; otherwise exactly today's query (RecentPanel keeps its default).
//   The dedupe key becomes recentFoodKey(item.name, item.estimated_grams) imported from './assistantLogic'.
```

No other lib file changes. Health Connect: tracker_entries is the only batch 1 table with a `source`; meals, sets, cardio,
sessions, doses and fasts are never imported, and the HC workout export rewrites its range on each sync, so deletes and
restores propagate.

---------------------------------------------------------------------------------------------------------------------

## 7. Screen changes (criterion I; no visual change)

The pattern (React Compiler keeps only deps the callback reads; AGENTS.md):
`const dataVersion = useDataVersion();` and inside the loader `if (dataVersion < 0) return;` with `dataVersion` in its deps.

| Screen | Change | Why |
|---|---|---|
| `src/app/log-exercise.tsx` CardioPanel (937-948) | `load` reads `dataVersion` (deps `[exercise.id, day, dataVersion]`) | a voice cardio log or its Undo shows on an open panel |
| `src/app/log-exercise.tsx` StrengthPanel | after `load()`, clear the Say-your-set result line (`spoken`) when its set id is no longer in today's list | a voice delete of that set left a stale Undo button that, after a voice Undo re-inserted the same id, would delete it again (E) |
| `src/components/add-panels.tsx` RecentPanel (164-221) | `load` reads `dataVersion` | voice re-log / delete under the Add sheet |
| `src/app/(tabs)/search.tsx` SavedPanel (363-367), RecipesPanel (492-495) | their focus loaders read `dataVersion` | voice save_meal and its Undo |
| `src/app/session.tsx` (83-87) | set `autoStarted.current = true` on the first load whenever `params.start === '1'`, whether or not it started one | a voice discard's data-version reload must never auto-start a new empty workout on a screen opened with `start=1` from a stale widget |

Checked, already reload: StrengthPanel set list (176-201), tracker.tsx, trackers.tsx, glucose.tsx, glp1.tsx, fasting.tsx,
session.tsx, workouts.tsx, Today (store refresh + today-cards.tsx FastingCard, Glp1Card, GlucoseCard), index.tsx loaders.

---------------------------------------------------------------------------------------------------------------------

## 8. Model-visible text audit (criterion A)

The planner sees only: PLANNER_SYSTEM (static), CONTEXT, WAITING FOR AN ANSWER (`summarisePending` = the question
verbatim), RECENT CONVERSATION (turn text = every outcome `say`, notes and the question, plus `[Done: chip titles]`;
"Undone: <chip title>." becomes turn text too), and the utterance. Chip `detail` is screen-only.

| Text | Medication / insulin / dose amount? | Contents |
|---|---|---|
| CONTEXT recent foods | no | food name, grams, kcal; supplement entries and items carrying `supplement` left out |
| CONTEXT meal items | no | food names with integer grams; supplement entries print `-` |
| CONTEXT trackers, GLP-1 line | no (unchanged) | ids, labels, units; GLP-1 on/off + label |
| delete_reading question / read-back / chip title, insulin | no | "rapid-acting insulin entry", day, clock |
| same, medication | no | "medication note", day, clock; "for <their word>" only when they named it this turn (never the note's text) |
| same, symptom | no | "symptom note", day, clock; "for <their word>" as above |
| same, any custom tracker | no | "<label> entry", day, clock (never its value or unit: the label and unit are free text) |
| same, glucose / BP / steps / sleep / vitals / body | values allowed | value in words + day (+ clock) |
| delete_reading chip detail | insulin/medication/symptom/every custom tracker: day + clock only | others: formatEntry + when |
| "I can't find a medication note for <their word>" / whichMedication / whichSymptom | no | the person's own word from this turn, or fixed copy |
| delete_dose question / read-back / chip title / detail | no | medication short name (from the dose row), day, clock; "Deleted GLP-1 dose" |
| delete_fast | n/a | start time, duration |
| delete_set, discard_workout, log_cardio, edit_meal, save_meal, re-log | n/a | sets, sessions, foods |
| Refusals (readingGone, readingHc, doseGone, glp1OffDelete, noDoses…) | no | fixed copy |
| "Undone: Deleted insulin entry." etc. | no | built from the chip title |

Pre-existing and out of scope: `log_tracker`/`log_glp1_dose` read-backs and chip titles of a dose the person said in this
session ("Logged 2.5 mg of …"), and the coach's own context (coach.ts:187). Batch 1 adds no stored amount to any of them.

## 9. Echo audit (criterion D)

Every fixed sentence and template in sections 2.5 and 4 was run through the real `hasLocalIntentPhrase`, raw and after
`forSpeech`, with typical values filled in (three scratch runs on 2026-11-28, 170 strings in all, including every string
added after the first run, plus a fourth run in the revision pass: 23 strings, the reworded grams/cardio/editCard copy,
`saveWhich`, `describeFood`, `whichMedication`, `whichSymptom`, the "for <word>" note shapes, the custom-tracker shapes, the
fast-by-time refusal, the save-by-name refusals and the re-asked discard question; all passed). One failed and was
reworded before it went into this spec: "… Log it as sets instead."
("log it" is a YES phrase). Implementers re-check their final strings through the tests in section 10, not by eye. Names the person typed fail on their own
("Done Day" -> "Discard the Done Day workout …" fails), which is why every name goes through `speakableName`; when a whole
question still fails, `pendingQuestion` silently says "Should I carry on with that?" and the read-back is lost, so the
tests below check every question shape with awkward names. Words to keep out of new copy: no, nothing, done, close,
right, wrong, sure, ok, cancel, stop, undo, thanks, "log it", "save it", "add it", "do it", "discard it", "throw it away",
"leave it", "delete that", "remove that", "delete the last one", "take it back", "not now", "dont".

---------------------------------------------------------------------------------------------------------------------

## 10. Tests

Where each kind of check can actually prove something:

- `e2e/unit/*` and `gym.check.js` run only pure, synchronous code (the native stub never settles). Wording checked there
  must come from a pure exported builder (`readingQuestion`, `readingNoun`, `doseQuestion`, `fastQuestion`, the gym
  builders below) or a constant.
- The controller harness (`e2e/voicemode/harness.js`) fakes assistantActions, and its `W.plans` skip `normalisePlan`
  (put the card action last yourself). It proves controller facts only: the Set's identity across a turn's actions,
  routing, the gate, local yes timing.
- `actions.smoke.js` runs the REAL assistantActions on lib fakes: it proves executor facts (exclusion by key, picks,
  copy, run, undo). Same-turn sequences run there by passing ONE env with `createdThisTurn: new Set()` to consecutive
  `executeAction` calls.
- `joins-gym.js` is the only place a real executor runs under the real controller (gym actions): the gym turn-ordering
  cases are proven end to end there.

So each turn-ordering case is three linked checks: (1) unit: normalisePlan moves the delete last; (2) controller: one Set
reaches every action of the turn and a fresh one the next turn; (3) executor: keyed rows are skipped. Gym cases add (4) a
real end-to-end run in joins-gym.

### 10.1 `e2e/unit/assistantLogic.test.js` (wave 0)

- `recentFoodKey/Id`: "  Oats " 40 and "oats" 40.4 give the same id; 41 gives another; id starts with "recent-"; key format
  equals logging.ts's old literal (`name.trim().toLowerCase()|round(grams)`).
- `coversWords`: ("chicken bowl", "Chicken") false; ("oats", "Protein Oats") true; ("coffee", "Coffee with milk") true.
- `stripUsualWords`: "my usual oats" -> "oats"; "same coffee as yesterday" -> "coffee"; "oats again" -> "oats".
- `usualMeant`: ("oats", "log my usual oats and a big mac") true; ("big mac", same) false; ("coffee", "same coffee as yesterday") true;
  ("mcflurry", "log a regular mcflurry") false; ("coffee", "log my regular coffee") true.
- `isSupplementEntry`: category 'supplements' true; a breakfast entry with one item carrying `supplement` (also `{}`) true;
  a breakfast entry with source 'supplement' true; a plain breakfast false.
- `toGrams`: g, kg, lb, oz; cup/ml/fl_oz/serving/null -> null.
- `setNumberSaid`: (3, "delete set 3 of bench") true; (8, "delete my last bench set, it was 80 for 8") false;
  (3, "delete the third set") true; (2, "set number 2") true; (3, "delete the 3rd set") true; (2, "delete my second squat
  set") true; (2, "two") true; (2, "the second one") true; (1, "one") true; (1, "the first one") true; (2, "set two")
  true; (8, "80 for 8") false; (8, "it was 80 kilos for 8") false.
- `parseCardioMeasures` / `parseSpokenCardio` table: "I did 30 minutes on the treadmill, 5 k, 320 calories" -> 30 / 5 km /
  320; "half an hour" -> 30; "an hour and a half" -> 90; "1 hour 15" -> 75; "45 seconds" -> 0.75; "a minute" -> 1;
  "twenty minutes level eight" -> 20 / level 8; "incline 5 for 20 minutes" -> level 5; "25 minutes, 60 floors, 600 feet";
  "3 miles in 30 minutes" -> km 4.83, miles 3; "2000 metres in 8 minutes" -> km 2; "30m" -> no time, no distance
  (bare m is not a unit); "5 k" -> `minutes`; "30 minutes and 40 minutes" -> `twice`; "900 minutes" -> `range`;
  "30 minutes at 6 am" -> 6 ignored; "80 kilos for 8" -> no measures; "30 minutes on the treadmill at 6 km/h" -> 30 / no
  distance; "20 minutes at 10 k an hour" -> 20 / no distance (not `twice`); "30 minutes at 6 miles per hour" -> no
  distance; "30 minutes at 8 mph" -> no distance.
- `cardioBound(…, 'said')`: ("30 minutes, 5 k, 30 calories", "30 minutes, 5 k") false; ("30 minutes", "half an hour")
  true; ("5 km, 30 minutes", "thirty minutes five k") true; ("30 minutes", "30") true (a bare number);
  ("1 hour 15 minutes", "1 15") true (parts); ("30 minutes", "the treadmill") false; ("8 minutes at level 8, 5 k",
  "treadmill at level 8, 5 k") false (the 8 is a level); ("20 minutes, 20 k, level 8", "bike, 20 k, level 8") false (the
  20 is a distance); ("30 minutes, 5 k", "30") false (5 k not said this turn: why the cardio note asks for the whole
  session); ("30 minutes, 5 k", "30 minutes, 5 k") true.
- `cardioBound(…, 'free')`: ("90 seconds", "plank for 90") true; ("1 minute 30 seconds", "plank one thirty") true;
  ("30 minutes, 5 k, 320 calories", "30 minutes, 5 k") false (kcal unbound).
- normalisePlan, edit_meal: "change my lunch rice to 300 grams" with unit none -> kept, unit 'g'; "change the eggs to 3"
  (amount 3, unit g) -> dropped, note `grams`; utterance "300" with amount 300 unit g -> still dropped, note `grams` (why
  the note is a statement asking for the unit); "300 grams" -> kept, unit 'g'; unit 'cup' -> `grams`; 'fl_oz' -> `grams`;
  "6 ounces" with unit oz -> kept; pendingKind 'food' and no targetId -> `editCard` (the statement; also with a from_day);
  nothing to change -> `editWhat`; target 'saved-12' -> id dropped.
- normalisePlan, save_meal: `[log_food, save_meal]` (no target, no meal) -> save dropped, note `saveAfterCard`, log_food
  kept; `[log_food, save_meal(meal breakfast)]` -> also dropped; `[log_food, save_meal(meal-88)]` -> kept; "add it and
  save it as my usual breakfast" with pendingKind 'food' -> `[confirm, save_meal]` both kept in order, and save_meal sent
  with meal 'breakfast' and name 'usual breakfast' comes out with meal null, fromDay null, name null and text 'usual
  breakfast' (rule 4); outside a confirm plan, name 'pasta' + text 'pasta night' keeps both (name is a source); day
  'yesterday' with no from_day -> fromDay 'yesterday', day null; raw target_id 'recent-1x8k2ab' (wrong prefix) -> dropped,
  note `saveWhich`.
- normalisePlan, deletes: `delete_reading`/`delete_dose`/`delete_fast`/`discard_workout` come out with amount, amount2,
  unit and text null (and dose/fast/discard with no target or name); `delete_fast` keeps a parseable time ("8:00") and
  drops "soon"; `discard_workout` comes out with day and time null; `delete_set` keeps amount 3 for "delete set 3 of
  bench" and drops amount 8 for "delete my last bench set, it was 80 for 8"; `delete_reading` with no target or name ->
  `whichReading`; `delete_reading` tracker-medication with name 'metformin' for "delete my metformin note" keeps the name,
  and with name 'metformin' for "delete my last medication note" drops it.
- normalisePlan, ordering: `[delete_set, log_set]` -> `[log_set, delete_set]`; `[delete_reading glucose, log_glucose 6.2]`
  -> `[log_glucose, delete_reading]`; `[end_fast, delete_fast]` keeps that order; two deletes -> first kept + `oneCard`;
  `[log_food, delete_dose]` -> log_food kept, delete dropped, `oneCard`; planner `confirm` with pendingKind 'confirm'
  -> `reask`.
- normalisePlan, cardio: log_cardio kept when bound; invented kcal dropped (`cardio` note); no minutes -> `cardio`;
  log_cardio text "30 minutes" after the utterance "30" -> kept; log_cardio text "30 minutes, 5 k" after the utterance
  "30" -> dropped with the `cardio` note, and after "30 minutes, 5 k" -> kept; log_set "30 minutes, 5 k, 320 calories"
  for "30 minutes, 5 k" -> dropped; log_set "30 minutes, 5 k" for "I ran 5 k on the treadmill" -> dropped (a session's
  time is bound); log_set "80 kilos for 8" untouched; log_set "90 seconds" for "plank for 90" kept; log_set "1 minute 30
  seconds" for "plank one thirty" kept.
- normalisePlan, usual: name "usual oats" -> option usual; name "oats" + "log my usual oats" -> usual; "log my usual oats
  and a big mac" -> oats usual, Big Mac not; name "coffee" + fromDay "yesterday" -> usual; "log a regular mcflurry" with
  name "McFlurry" -> not usual; listed `recent-…` id kept for log_saved with "log my eggs again" (marked usual) and dropped
  with note `describeFood` for "I had 3 eggs"; dropped for delete_meal and plan_meal.
- Contract: `CARD_ACTION_TYPES` contains the five deletes and log_food/delete_meal; the three new gym types are in
  `GYM_ACTION_TYPES`; ACTION_OPTIONS.log_saved is `['usual']`.

### 10.2 `e2e/unit/assistantPlan.test.js` (wave 0)

- Update :117 to `/Cardio machines \(sessions: minutes, distance and calories, never sets\): ex-11 \| Treadmill\./`.
- Update :184 to `'Meals yesterday (id | title | meal | kcal | foods with grams):'`.
- :112 keeps passing (cells are appended). Add fixture meals with items (one with 9 items -> "+1 more"; one supplements
  entry -> `-`) and check the foods cell; item names with `|` or `;` stay one cell.
- Recent foods: ids equal `recentFoodId(name, grams)` and are in `c.ids`; an item carrying `supplement` is left out; capped
  at 15; "none" when empty; the "no dose anywhere" check (:123) still passes with recents and items present.
- Prompt: the new lines of section 3.1 are present verbatim (check the `at most one action that asks first (log_food,
  delete_meal, delete_set, delete_reading, delete_dose, delete_fast, discard_workout)` text, the Fields line on deletes
  (`the only numbers a delete takes are a set number they said (delete_set's amount) and a clock time they said or chose
  from the app's own "Which …" question (time)`, verbatim as 3.1), and the delete, cardio, discard, usual, recent-foods, save and "Delete that" bullets); still no
  date and no "saved-1"; every ACTION_DOCS line and "Options: usual." present (automatic).

### 10.3 `e2e/unit/assistantActionsText.test.js` (waves 2 and 3)

- Automatic: every new ACTION_TEXT value and every literal and template piece added to assistantActions.ts.
- Builders with awkward values: `readingQuestion` for insulin (value 12, tag rapid) contains no digit and no "unit";
  for medication (text "Metformin 500 mg") contains neither "Metformin" nor "500"; for medication with `said` 'metformin'
  and text "Creatine 5 g" is "Delete the medication note for metformin from …?" (no "Creatine", no "5"); for a custom
  tracker labelled "Done right" falls back safely; custom trackers never read a value: {label 'Lantus', unit 'u', value 12}
  -> no "12"; {label 'Wegovy', unit '', value 2.4} -> no "2.4"; {label 'Metformin', unit 'pills', value 2} -> no digit;
  {label 'Mounjaro', unit 'u', value 2.5} -> no "2.5" and no " u"; `doseQuestion` for
  `{ doseMg: 2.5, site: 'belly_right', note: 'left side' }` contains no "2.5", "mg", "right" or "left side";
  `fastQuestion`; every shape echo-safe raw and after forSpeech.
- New ACTION_TEXT values covered automatically: `whichMedication`, `whichSymptom`, the reworded `gramsHow` and
  `gramsTooMuch`; the "for <word>" and "I can't find a … for …" templates through the builders.
- `speakableName` still exported (re-export) and behaving as :54-58.

### 10.4 `e2e/voicecheck/actions.smoke.js` (waves 2 and 3)

Fakes to add (shaped like the real signatures; `db` literal gains nothing new for meals, plus whatever arrays you need):
`'./db'`: `updateMeal` (rewrites category/title/items/totals; timestamp also rewrites day), `getLatestMeal`,
`restoreMealFields`, `restoreMeal` (false when the id exists), `saveMeal` (returns id; stores
`{ id, name, items, defaultCategory, createdAt }`), `deleteSavedMeal`;
`'./trackers'`: `getOwnTrackerEntries` (source not 'hc'; optional day; day DESC, timestamp DESC, id DESC),
`hasImportedEntry`, `getTrackerEntry`, `restoreTrackerEntry` (false when the id exists); `'./glp1'`: `getDoses`, `getDose`, `restoreDose`, and the fake `logDose` must store
`timestamp = d.timestamp ?? Date.now()` and `day = dayKey(new Date(timestamp))`; `'./fasting'`: `getFastHistory`,
`getFast`, `restoreFast` (false when running or the id exists); `'./logging'`: `getRecentFoods(limit, opts)` using
`L.recentFoodKey`. (Any real function left un-faked calls `appDb()` on the fake db and fails quietly as "That didn't work.")

Cases (each `say` also echo-checked):

- delete_reading: newest own glucose picked; a newer HC row skipped (the question names the older own reading's time);
  only HC rows -> `readingHc`; SAME-TURN: one env with a Set, run `log_glucose 6.2` then `delete_reading` (target
  tracker-glucose) -> the question names the earlier reading, not 6.2; a time picks the nearest; a tie asks which; "blood
  sugar" by name resolves to glucose; insulin question and chip carry no amount; yes (`confirmPending`) deletes; Undo
  re-inserts the same id with every field -> true; Undo again -> false; run after a field changed -> `readingChanged`;
  run after a delete -> `readingGone`; custom tracker removed before Undo -> false; a time with two own glucose rows in
  the same minute -> the newer one is asked about, with no tie question; a custom tracker {label 'Lantus', unit 'u'} ->
  the question, read-back and chip detail carry no value; the executor reads `getOwnTrackerEntries` (a fake with 500 HC
  glucose rows newer than an own reading from 2 days ago still finds the own reading; `readingHc` only when
  `hasImportedEntry` and no own row).
- delete_reading, notes: medication notes "Metformin 500 mg" and "Creatine 5 g" (creatine newer, both 8:05 am); name
  'metformin' -> the question is "Delete the medication note for metformin from today at 8:05 am?" (no "Creatine", no
  "500") and yes deletes the metformin row; no name -> `whichMedication`, nothing deleted; no name with time 8:00 ->
  `whichMedication` too (step 3a runs before the same-clock rule); name 'ibuprofen' -> "I can't find a medication note for
  ibuprofen."; symptom notes "headache, bad" and "nausea, mild" with name 'headache' -> the headache row.
- delete_dose: mode off -> `glp1OffDelete` + Open GLP-1 chip; SAME-TURN: `log_glp1_dose 2.5 mg` then `delete_dose` with
  one env -> the earlier dose; question has no mg; Undo same id; mode switched off before the yes -> refused; two doses
  at 9:02 am and a time of 9:00 -> the newer one, no "Which dose: 9:02 am or 9:02 am?".
- delete_fast: only a running fast -> `fastRunning`; SAME-TURN: `end_fast` then `delete_fast` with one env -> the fast
  just ended; day by start day, then by end day; two that day -> which; the answer with a time (day yesterday, time 8:00)
  -> the 8 am fast; a time with no day -> picked among fasts that began today or yesterday; a time with none within 90
  minutes -> "I can't find a fast that began near …"; Undo restores it finished (endTs set) with the same id; run after
  it was reopened -> `fastRunning`.
- delete_meal: SAME-TURN: `log_saved` (saved meal) then `delete_meal` (no name) with one env -> the older meal; a food card
  confirmed through `confirmPending(card, env)` is keyed `meal:<id>`; Undo puts the meal back with the SAME id (`restoreMeal`,
  every column) -> true, Undo again -> false; "log porridge" chip, then delete + yes, then Undo (restored as id 88), then
  the log chip's Undo -> porridge is gone.
- re-log: a listed recent id logs that item exactly (logFoods: title = name, one item, source manual) with grams read
  back and `changed === true`; usual exact name; usual never library (no recents, name "Big Mac" -> the usual refusal);
  "usual chicken bowl" with only a recent "Chicken" -> refusal; from_day path picks yesterday's coffee and never offers a
  supplement item; two different usual matches -> the "That could be … Say it again with its name, like my usual …"
  statement (`ok: false`, no `changed`, nothing logged); from_day with the same food at two gram amounts -> the newer one; 2 servings scale grams; a recent id computed before another meal is logged in the same plan still
  resolves to the same item; Undo deletes the meal.
- edit_meal: grams scale exactly like review.tsx (scaleItem, estimated_grams set exactly, name and title unchanged);
  read-back copy and `changed === true`; unclear item -> "That could be … Say the food with the new amount, …" and nothing changed; two meals with rice ->
  "Which meal: lunch or dinner?"; slot move; day move keeps the clock; time move; supplement refused (category
  supplements, and a breakfast entry with one item carrying `supplement`); no-op refused; > 3000 g refused; 0 g item
  refused; Undo restores the snapshot exactly (items JSON, totals, timestamp, day, category) -> true; Undo after a later
  edit -> false; no `changed` on any refusal or question.
- save_meal: card waiting and no target -> `saveCardWaiting` and nothing saved; after `confirmPending` of a card for
  YESTERDAY, save_meal with no target saves that meal; slot with two entries combines items, default slot = the slot;
  name 'pasta' + from_day 'tuesday' + text 'pasta night' -> Tuesday's pasta saved as "Pasta night" (never today's latest
  meal); from_day alone with two meals that day -> `whichMeal`, nothing saved; name not found -> "I can't find … logged …",
  nothing saved; duplicate name -> the "Say it again with another name." statement; supplement target refused (also a breakfast entry with a supplement
  item); no name for a slot -> `saveName`; success has `changed === true`; Undo deletes; Undo after the saved meal was
  edited -> false.

### 10.5 `e2e/voicecheck/gym.check.js` (waves 2 and 3)

Append to the `__test` export: `setTypeWords`, `deleteSetQuestion` (pure builder of the 4.4 question), `discardQuestion`,
`cardioReadBack`, `cardioDetail`, `cardioReason`, `GYM_TEXT`. Check each with normal and awkward names ("Done Curls",
"Right Arm Row", a routine named "It"): echo-safe raw and after forSpeech, and the exact strings of sections 4.4, 4.8 and
4.9. The literal scan (line 72) misses `question:`, `title:` and `detail:`; the builders cover them.

### 10.6 `e2e/review/joins-gym.js` (waves 2 and 3; shared harness, owned by the gym writer)

- db fake: `getWorkoutSetById`, `restoreWorkoutSet` (false when the id exists), `addCardioEntry` (returns an id; stores a
  `cardio` array on `store`), `deleteCardioEntry` (boolean), `getCardioForDay`.
- misc (workout) fake: `getSessionRow`, `restoreSession` (false while any session is live or the id exists); keep
  `discardSession`.
- The hard-coded `GYM` set (line 113) adds `discard_workout`, `log_cardio`, `delete_set`.

### 10.7 New review checks (each runs on both fakes via voicechecks)

`e2e/review/batch1-controller.test.js` (wave 1; harness with fakes):
1. One Set per turn: a plan of two actions -> `W.execImpl` sees the SAME `env.createdThisTurn` object twice; the next turn
   sees a different, empty one.
2. `runAction('confirm')` passes the turn's Set: override `A.confirmPending` to capture `env`; a local "yes" (localAnswerTurn)
   and a tap pass none.
3. K: "delete that" with nothing undoable and nothing waiting -> a planner call with that utterance; "undo" with nothing
   -> "There's nothing to undo." and no planner call; "delete that" with an undoable chip -> the chip is undone, no planner
   call; "delete that" with a delete question waiting -> the reask (writes-2-controller B still passes); a delete chip
   (title "Deleted 80 kg × 8", 4.4's `Deleted ${setLabel(…)}`) newest and nothing waiting: "delete the last one" -> a planner call and the chip's undo NOT run,
   while "undo" -> the chip is undone.
4. A delete question (kind confirm) asked and spoken, then a spoken "yes" from a listen that began after the stamp -> its
   `run()` runs once and the chip appears; a "yes" from a listen that began before the stamp -> nothing runs.
5. The gate with a delete question: a reply with another "?" beside the question -> a plain "yes" gets "That could answer
   either question." and the question again; the next "yes" runs it.
6. A planner `confirm` while a delete question waits -> reask, `run()` not called.
7. Opened redirect: plan `[open_screen exercise ex-1, delete_set]` -> delete_set reaches execImpl with targetId ex-1;
   plan `[next_exercise, delete_set]` (next_exercise navigates to ex-2) -> delete_set reaches execImpl WITHOUT targetId
   ex-2 (and with no `via` field on the action); `[next_exercise, log_set]` still gets ex-2; a next_exercise that fails
   (nothing to move on to) followed by delete_set -> delete_set still reaches execImpl (not skipped); a failed
   `open_screen` followed by delete_set -> delete_set skipped, as log_set is today.
8. "end my fast and delete it": plan `[end_fast, delete_fast]` -> both actions get the same Set (the pick is proven in
   actions.smoke).
9. "add it and save it as my usual breakfast": a heard food card, plan `[confirm, save_meal]` -> confirmPending runs first,
   then save_meal's execImpl receives `pending === null`.
10. "delete that blood sugar reading, it's actually 6.2": plan `[log_glucose, delete_reading]` -> one Set across both.
11. Discard words (decision 12b): a delete question (kind confirm) waiting and heard, then "discard it" -> the reask note
    and the question again, `run()` not called, `A.cancelPending` not called; then "yes" -> `run()` once. With a water chip
    made AFTER the question (a later turn), "get rid of it" -> the reask, and the water chip is NOT undone. With a food
    card waiting, "discard it" still turns it down (cancelPending once).
12. Hands-free one-word answers (5.5): reply "Which meal: lunch or dinner?" then "lunch" -> one planner call;
    reply "Say the whole session with the minutes, like 30 minutes, 5 k." then "thirty" -> one planner call (a "Say "
    statement); "hmm" after "Added 236 calories to breakfast." -> none (android.test.js's case still passes); "one" after
    "Added 236 calories to breakfast." -> none (no number exemption); "treadmill" while a food card waits -> none.
13. heard: a planner turn's actions get `env.heard` equal to the utterance; a local "yes" and a tap build an env without it.

`e2e/review/batch1-gym.test.js` (wave 2; joins-gym, real gymActions):
1. "delete my last bench set, it was 80 for 8": existing sets 70x8 (set 1) and 75x8 (set 2); plan
   `[log_set bench "80 for 8", delete_set bench]` -> the question names set 2 (75 kilos for 8), not the new set 3; a heard
   "yes" deletes set 2 only; Undo restores set 2 with the same id, timestamp and set_index, starts no rest
   (`store.rest` unchanged) and adds no set; Undo again -> "That changed since, so I left it."
2. "delete set 1 of bench" picks position 1; a number beyond the list asks which; a cardio machine is refused with the
   open chip; nothing logged -> noSetsOn.
3. Next turn, the set logged in the previous turn is deletable (exclusion is per turn).
4. discard_workout: the question; yes -> the session row gone, its sets still there; Undo -> the same id back, live; Undo
   while another session is live -> false; nothing running -> the refusal; a yes after the workout was finished by hand
   -> `workoutEnded`.
5. start_workout's refusal copy is unchanged while one runs.

`e2e/review/batch1-cardio.test.js` (wave 3; joins-gym):
1. log_cardio treadmill "30 minutes, 5 k, 320 calories" -> addCardioEntry with 30 / 5 / 320, the exact read-back, the
   chip; Undo deletes it; Undo again -> false.
2. Miles read back with km; stair climber floors and feet; no minutes -> cardioMinutes; twice -> cardioTwice; future day
   -> cardioFuture; a strength exercise -> notCardio; an unknown machine -> the refusal; no name -> whichMachine (the statement); two close machine names -> the
   "That could be … Say the session again with the machine, …" statement.
3. log_set on the treadmill with "30 minutes, 5 k" for the utterance "30 minutes on the treadmill, 5 k" -> logged as
   cardio; log_set on the treadmill with "30 minutes" for the utterance "log my treadmill session" -> cardioMinutes,
   nothing logged (env.heard binds the minutes); log_set on the treadmill with "80 for 8" -> cardioReason; repeat_set on
   the treadmill -> cardioReason.
4. "open treadmill and log 30 minutes": plan `[open_screen exercise ex-<treadmill>, log_cardio "30 minutes"]` -> logged to
   the treadmill (opened redirect).

### 10.8 Existing tests that must be updated

`assistantPlan.test.js:117` and `:184` (above); `joins-gym.js` (fakes and `GYM`); `actions.smoke.js` fakes (fake
`logDose` day; a `restoreMeal` fake, since the existing "delete undo re-adds" case at :449-453 now goes through it, and that
case also asserts the same id); nothing else pins changed copy (`grep -rn "is cardio\|open only, no sets\|log_food or delete_meal\|| kcal)" e2e`
finds only assistantPlan.test.js:117 and :184). `android.test.js`'s stray-word case ("hmm" after a non-question reply)
keeps passing under 5.5; writes-2 / writes-2-controller case B (a delete question waiting) keeps passing under 5.3 and
5.4. `assistantSafety.test.js` needs no change (no new voice module; `saveMeal`, `updateMeal`, `deleteSavedMeal` and the
restore helpers are allowed). The 15 review files with a copied NAMES block keep passing as long as they call no new
function.

### 10.9 Commands (from macrosnap/, after `source ~/.zshrc`)

- `npx tsc --noEmit` (about 3 s) — note `executeAction`'s `default` hides a missing case from tsc; the smoke and review
  checks catch it.
- `node e2e/unit.js` (about 2 s) or one suite: `node e2e/unit.js e2e/unit/<file>`.
- One check: `node e2e/unit.js e2e/voicecheck/actions.smoke.js`, `node e2e/voicecheck/gym.check.js`,
  `node e2e/voicecheck/sql.check.mjs`, `FAKE_OS=web node e2e/unit.js e2e/review/batch1-gym.test.js` (and `FAKE_OS=android`).
- Everything: `node e2e/voicechecks.js` (about 15-19 minutes; 167 runs today, plus 6 for the three new review files).
  It rewrites `e2e/voicecheck/stub.js`; that is expected.

---------------------------------------------------------------------------------------------------------------------

## 11. Work order and file ownership (criterion L)

Each wave ends with the gate: `npx tsc --noEmit` clean, `node e2e/unit.js` green, `node e2e/voicechecks.js` green.
Within a wave every file has exactly ONE writer; writers in the same wave touch disjoint files. No git commands that
write (macrosnap has no repo of its own).

**Wave 0 — the contract, one writer (C).** Files: `src/lib/assistantTypes.ts` (section 1), `src/lib/assistantLogic.ts`
(section 2, including the moved helpers and the exported regexes), `src/lib/assistant.ts` (section 3),
`src/lib/assistantActions.ts` (ONLY the helper move: delete the moved copies, import them, re-export `speakableName`;
no behaviour change), `src/lib/logging.ts` (the `getRecentFoods` options argument and the `recentFoodKey` import of
section 6, so the CONTEXT read compiles), `e2e/unit/assistantLogic.test.js` (10.1), `e2e/unit/assistantPlan.test.js` (10.2).
No executor exists yet: `executeAction`'s default returns "I couldn't do that." and `executeGymAction`'s "That isn't a gym
action.", so tsc is clean without stubs. Add the skipSupplements recent query to `sql.check.mjs` in wave 1 (L owns it).

**Wave 1 — three writers in parallel.**
- L (lib): `src/lib/db.ts`, `src/lib/trackers.ts`, `src/lib/glp1.ts`, `src/lib/fasting.ts`, `src/lib/workout.ts`,
  `e2e/voicecheck/sql.check.mjs` (copy each table's
  DDL from db.ts, including the added columns; check every restore: same id, `changes` 1 then 0; `restoreSession` refused
  while a session is live; `restoreFast` refused for a running fast; `restoreMeal` with all 16 columns (the three
  `addColumnIfMissing` ones included); `getLatestMeal` skips the supplements category and source 'supplement'; `getOwnTrackerEntries` leaves out `source = 'hc'`
  rows and keeps NULL-source rows, with and without a day; `hasImportedEntry` with and without a day; the
  skipSupplements recent query (both filters); addCardioEntry's `lastInsertRowid`; deleteCardioEntry's `changes`).
- V (controller): `src/lib/voiceMode.ts` (section 5: createdThisTurn and heard, the redirect source, K with the delete-chip
  case, the discard-word re-ask, the hands-free one-word rule), `e2e/review/batch1-controller.test.js` (10.7).
- S (screens): `src/app/log-exercise.tsx`, `src/components/add-panels.tsx`, `src/app/(tabs)/search.tsx`,
  `src/app/session.tsx` (section 7).

**Wave 2 — the five deletes, two writers.**
- H: `src/lib/assistantActions.ts` (4.5, 4.6, 4.7, the env parameters and keys of 4.10, delete_meal's exclusion and its
  `restoreMeal` Undo),
  `e2e/voicecheck/actions.smoke.js` (fakes + the delete cases of 10.4), `e2e/unit/assistantActionsText.test.js` (10.3).
- G: `src/lib/gymActions.ts` (4.4, 4.8, the set keys of 4.10, the moved-helper imports, `GYM_TEXT`),
  `e2e/review/joins-gym.js` (10.6), `e2e/voicecheck/gym.check.js` (10.5), `e2e/review/batch1-gym.test.js` (10.7).

**Wave 3 — the at-once abilities, two writers.**
- F: `src/lib/assistantActions.ts` (4.1, 4.2, 4.3), `e2e/voicecheck/actions.smoke.js` (the re-log, edit and save cases),
  `e2e/unit/assistantActionsText.test.js`.
- K: `src/lib/gymActions.ts` (4.9, the log_set/repeat_set route with its `env.heard` check, the new `cardioReason`), `e2e/review/joins-gym.js`,
  `e2e/voicecheck/gym.check.js`, `e2e/review/batch1-cardio.test.js`.

**Wave 4 — docs and the final run, one writer (D).** Section 12, then the full gate once more.

## 12. Docs to update (wave 4)

- `docs/voice/BRIEF.md`: :75-79 and :107 (log_saved recents and usual), :150 (cardio still registers no handle, but
  `log_cardio` exists), :154 (start_workout's refusal kept, discard_workout exists), :159 (log_set on cardio is routed or
  refused with the new copy), :217 (a local undo with a delete/remove verb and nothing waiting now goes to the planner when
  there is nothing to reverse or the newest change is itself a delete; "discard it", "throw it away" and "get rid of it"
  re-ask a waiting delete question; hands-free passes a one-word answer to the app's own question, or any number, to the
  planner).
- `docs/voice/critique.md:263` (same K change).
- `docs/voice/STATUS.md`: a "Batch 1" round: what shipped, the decisions in section 0, the "Not in batch 1" list into
  "Known, not fixed", the check counts.
- `docs/voice/review-2026-11-27.md`: mark coverage-3, -4, -5, -6, -7, -8, -10, -15 and coverage-23's delete as done
  (batch 1); coverage-10's "no exact Undo" and its suggested "Stop this session?" copy are superseded.
- `docs/voice/map/food.md:479-481`, `AGENTS.md` "Talk to MacroSnap" (deletes now cover sets, readings, doses, fasts and
  the running workout; edits, saves, re-logs and cardio apply at once with Undo; `createdThisTurn` and `heard`; custom
  trackers and notes never read their value out; delete_meal's Undo keeps the id), and the voice line
  of `macrosnap/CLAUDE.md` "What's left to do" (coverage list now 19 items).
- The ACTION_TYPES dispatch count in the review doc's "Covered already" note (now 48 types: executeAction 29,
  executeGymAction 12, controller 7).

---------------------------------------------------------------------------------------------------------------------

## Revision log

_2026-11-28, reviser pass over the safety, controller and data findings. Each finding was checked against the code
(assistantLogic.ts, voiceMode.ts, assistantActions.ts, trackers.ts, healthConnect.ts, db.ts, nutrition.ts, foodLibrary.ts,
review.tsx); every new string was run through the real `hasLocalIntentPhrase`, raw and after `forSpeech` (section 9)._

Applied:
- safety-S1 + data-F1 (merged): every custom tracker is medication-like; no custom value in any question, read-back or
  chip detail (decision 13, 4.5, section 8, 10.3).
- safety-S2: medication and symptom notes picked by the person's own word, which must be said this turn; "Which
  medication was it?" / "Which symptom was it?" instead of a silent newest pick (decision 13, 1.5, 2.7, 4.5 step 3a, 10.1, 10.4).
- safety-S3: `isSupplementEntry` (category, source 'supplement' or a `supplement` item) used by CONTEXT, re-log from_day,
  edit and save; the recent and latest-meal reads also skip source 'supplement' (2.3, 3.2, 4.1-4.3, section 6, 10.1, 10.4).
- safety-S4 + data-F11 (merged): bare-number minutes exclude numbers with a unit or level word; a log_set with any
  non-time measure binds its time; `ActionEnv.heard` binds the log_set-to-cardio route (decisions 4 and 11, 1.8, 2.4,
  2.7, 4.9, 5.1, 10.1, 10.7).
- controller-C1: delete_fast keeps `time`; picks by start clock; time with no day defined (1.5, 2.7, 4.7, 10.1, 10.4).
- controller-C2: same clock words on a tie -> the newer row, never a question with two identical clocks (4.5, 4.6, 10.4).
- controller-C3 + data-F3 (merged): grams copy is a statement asking for the unit (2.5, 4.2, 10.1).
- controller-C4 + data-F10 (merged): `setNumberSaid` accepts bare answers, digit ordinals and ordinals within 3 words of
  "set"; "one" is matched before filler stripping (decision 6, 2.3, 10.1).
- controller-C5: hands-free stray-word filter skips numbers and answers to a reply that asked (5.5, 10.7).
- controller-C6: "discard it" / "throw it away" / "get rid of it" re-ask a waiting delete question through a direct
  re-ask turn, not `localUndoTurn` (it could reverse a newer unrelated chip) (decision 12b, 5.4, 10.7).
- controller-C7: K also routes a delete/remove verb to the planner when the newest undoable chip is itself a delete or
  discard (decision 12a, 3.1, 5.3, 10.7).
- controller-C8: in `[confirm, save_meal]` the save's slot, from_day and name are cleared (decision 3, 1.5, 2.8 rule 4,
  3.1, 10.1).
- controller-C9: `PLAN_NOTES.editCard` is a statement (decision 9, 2.5, 10.1).
- controller-C10: the opened redirect reaches delete_set only from open_screen, never next_exercise, and a failed
  next_exercise never skips the delete (5.2, 10.7).
- controller-C11: the Fields line lets a delete carry a clock time said or chosen from the app's own question (3.1, 10.2).
- controller-C12: delete_meal's Undo re-inserts the same id (`restoreMeal`) (decision 7, 4.10, section 6, 10.4, 10.8, 11).
- data-F2: the cardio note and `cardioMinutes` ask for the whole session as a statement; decision 4's "30 works" claim
  removed (decision 4, 2.5, 4.9, 10.1).
- data-F4: recent ids only on a usual word or a from_day; otherwise dropped with `describeFood` (1.5, 2.8 rule 1a, 3.1,
  4.1, 10.1).
- data-F5: edit_meal, save_meal and the recent re-log return `changed: true` on success only (4.1-4.3, 10.4).
- data-F6: save_meal keeps `name` as a source, maps `day` to `from_day`, refuses a dropped raw id with `saveWhich`, and
  picks by name or from_day before the latest-meal fallback (decision 2, 1.5, 2.5, 2.7, 4.3, 10.1, 10.4).
- data-F8: `getOwnTrackerEntries` and `hasImportedEntry` replace the mixed 500-row read (decision 1, 4.5, section 6, 10.4, 11).
- data-F9: speeds (km/h, k an hour, miles per hour, mph, kph) are never a distance or a second time (2.4, 10.1).
- data-F12: a bare "regular" is not a usual word; from_day alone marks usual (2.3, 2.8 rule 1, 10.1).

Rejected:
- data-F7: covered by controller-C9. The statement form removes the loop, so decision 9 keeps requiring a `meal-` id
  while a card waits rather than also accepting a from_day.

_2026-11-28, revision 2 (main session, after an advisor pass over the revised spec)._

- Dead-end answers: every question an at-once executor asked was traced through 2.7/2.8. Four were dead ends or cost two
  extra rounds, because the natural short answer carries no usual word / no minutes / no grams / no source, and the
  bindings are per turn. They are now statements that ask for the whole thing again: the re-log usual-mode choice
  (4.1 steps 2 and 7) and `whichAgain`; edit_meal's "Which food in …" (4.2); save_meal's `saveName` and duplicate-name
  copy (4.3); the cardio `whichMachine` and machine choice (4.9). `whichMeal` stays a question (a move answer completes
  in one step, a grams answer in two, known and accepted in 2.5; in save_meal its failure is a refusal or the entry's own
  title, read back with Undo). From_day re-log with the same food at two gram amounts takes the newer one.
- Hands-free filter (5.5): no number exemption; the filter is skipped only after a reply that asked ("?") or a "Say …"
  statement.
- SQL: meals.source is NOT NULL, so getLatestMeal and the skipSupplements recent query need no NULL guard.

_2026-11-28, revision 3 (after waves 0-3: one fresh review of the built code plus the writers' own findings). All six
are fixed in code, each with a check._

1. A usual word belongs only to the food it was said next to (`usualMeant`, per action). The whole sentence counts only
   when the request names one food, and a `recent-` id is checked against its food name through the new optional
   `NormaliseContext.labels` (the food name of each listed recent id). So "log my usual oats and a big mac" keeps the
   Big Mac's menu card, and "log my usual oats and 3 eggs" never re-logs 300 g of eggs at once. The model's own `usual`
   option no longer counts.
2. While a food card waits, a save_meal never gets a slot, day or name (only a listed `meal-` id keeps its source), so
   "keep it as my usual breakfast" with the confirm dropped can't save another meal at once. This widens 2.8 rule 4,
   which cleared them only in a `[confirm, save_meal]` plan.
3. A number followed by reps or a load ("the last set, 5 reps") is never a set number (`setNumberSaid`, decision 6).
4. One shared note-word list, `NOTE_WORDS` (assistantLogic.ts), for normaliseAction and the executor, so "metformin
   tablets" finds the metformin note. It replaces 4.5 step 3a's own word list (the `MEDICATION_RE` words plus symptom,
   note, notes, entry) and adds plurals and supplement(s).
5. A medication or symptom note reached by name with no tracker id also needs the person's word said this turn.
6. delete_meal with an exact title logged twice picks the later one.

---------------------------------------------------------------------------------------------------------------------

## As built (2026-11-28, wave 4)

All nine abilities shipped as specified above, with revisions 2 and 3, the small deviations below and the checks at the
end. ACTION_TYPES is 48: executeAction 29, executeGymAction 12, controller 7. The five deletes are in
`CARD_ACTION_TYPES`, and each Undo puts back the exact row with the same id. Status, the decisions and the follow-ups
are in `docs/voice/STATUS.md` ("Batch 1", "Known, not fixed", "Current build").

Spec text above that the build supersedes:
- 1.9's last paragraph says `NormaliseContext` stays as it is. It gained the optional `labels` (Revision 3, item 1).
- 2.8 rule 4 is widened by Revision 3, item 2, and 4.5 step 3a's word list is replaced by `NOTE_WORDS` (item 4).
- Section 12's hands-free wording ("or any number") predates revision 2: there is no number exemption. A one-word answer
  reaches the planner only when nothing waits and the app's last reply asked something ("?") or was a "Say …" statement.
- Section 12's "coverage list now 19 items" counted coverage-23 as closed (only its delete is done) and missed the
  entries closed on 11-27 (coverage-1, -2, -16, -25 and -27). After batch 1, 15 of the 28 are open, 4 of them partly
  (9, 14, 23 and 26). The status note at the top of the coverage lens in `review-2026-11-27.md` lists them.

Writer deviations (each small, kept):
- delete_reading's Health Connect check, given a time and no day, looks at today.
- "supplement" or "supplements" counts as a tracker word in a note name.
- Two fasts that began at the same clock words: the newer one, never a question.
- A dose search emptied by the same-turn exclusion says "I can't find a GLP-1 dose today.".
- A value tracker row with no value uses the no-value question.
- For a one-set list: "There is 1 set of X today. Which set number was it?".
- Cardio read-backs use singulars (1 floor, 1 foot, 1 calorie) and leave out zero floors, feet, level and calories.
- Cardio aliases ignore a leading the, my, a or an.
- A machine name with no speakable words is left out of "That could be …".
- A `lib-` id marked usual stays a menu card.
- A usual re-log of one food logged at several gram amounts takes the newest.
- edit_meal treats a time equal to the stored minute as no change.
- save_meal with no name keeps the entry's title as it is (trimmed, at most 60 characters).

Known, not fixed (also in STATUS.md, with this file's "Not in batch 1" list):
- The echo filter (`isEcho`) ignores a one-word answer said within 2 s of a reply whose last four words contain it
  ("lunch" to "Which meal: lunch or dinner?"), so a quick answer is dropped once and the repeat works. Pre-existing; it
  affects every "A or B?" question on the phone.
- Discard words said to a delete question before it was heard go to the planner, whose cancel turns the question down.
  It fails safe: nothing is deleted.
- A note name like "supplement creatine" with no tracker id gets "Did you mean Medication / supplement?". Safe: no note
  text is shown.
- batch1-controller's hands-free case runs on the Android fake only (the web fake has no hands-free).

Checks (final):
- `npx tsc --noEmit` clean.
- Unit suites: assistantActionsText 783/783, assistantLogic 597/597, assistantPlan 293/293, assistantSafety 100/100,
  voiceset 58/58, insights all passed.
- All 173 voice checks pass. New review files: `e2e/review/batch1-controller.test.js`, `batch1-gym.test.js` and
  `batch1-cardio.test.js`. `actions.smoke.js` has 622 checks, `gym.check.js` 285 and `sql.check.mjs` 95. The wave gates
  ran 167, 169, 171 and 173 checks.
- Browser suites: all 11 pass after `npm run build:web` with no page errors (run on the wave 3 build); after the review fixes, a fresh build reran voice.js, assistant.js, core.js, round5.js and gym.js, all passing with no page errors.
- APK: `android/app/build/outputs/apk/release/app-release.apk`, built 2026-11-28 15:54, 63.3 MB (63,300,650 bytes), SHA-256 `4751c57ba0c36ef1e1ac2814994bcc74587bc3b6725255fda662f4156140c15e`, signed with the in-project key (SHA-1 5e8f1606…, the same as the phone's), its bundle carries the batch 1 strings; a copy is at `/Users/shah/macrosnap-voice-backups/app-release-2026-11-28-batch1.apk`. Installed on the Pixel 2026-11-28 19:49 over USB (`adb install -r`, data kept: firstInstallTime is still 2026-08-21, lastUpdateTime 2026-11-28 19:49:39). It launched with no crash. The home-screen widget error seen at that launch predates batch 1. It was fixed at 19:54 (`'use no memo';` in `src/widget/`), and a second widget bug (a fragment the widget library can't build) at 20:03 (SHA-256 `b1d72fed…`); see STATUS.md "Current build".

Snapshots (`/Users/shah/macrosnap-voice-backups/`): `snap-20261128-before-batch1.tgz` before batch 1;
`snap-20261128-batch1-wave0.tgz` to `snap-20261128-batch1-wave3.tgz` after each wave;
`snap-20261128-batch1-reviewfix.tgz` after Revision 3.

Docs updated in wave 4 (section 12): `docs/voice/BRIEF.md`, `docs/voice/critique.md`, `docs/voice/STATUS.md`,
`docs/voice/review-2026-11-27.md`, `docs/voice/map/food.md`, `AGENTS.md` ("Talk to MacroSnap") and the voice lines of
`CLAUDE.md`.

_2026-11-28, final pass (main session, after an advisor read of the review fixes; each with a unit check):_ (a) the
save rule of revision 3 (2) applies only while a food card waits; with no card, a stray (dropped) confirm leaves
"save my breakfast as oat breakfast" its slot (an earlier draft also cleared it whenever the raw plan held a confirm);
(b) `usualMeant` anchors on any of the food's words they actually said, not the label's first word, so "log my usual
yogurt" re-logs a listed "Greek yogurt" while "log my usual oats and 3 eggs" still never re-logs the eggs. The APK was
rebuilt after these two (SHA-256 `4751c57b…`), the plan-boundary review checks rerun on both fakes, and the full
voicechecks gate rerun on the final code.
