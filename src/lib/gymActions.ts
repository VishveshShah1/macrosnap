import {
  APP_ROUTES,
  screenHref,
  sessionSummaryHref,
  type ActionEnv,
  type ActionOutcome,
  type GymActionsModule,
  type PendingConfirm,
  type PlannedAction,
} from './assistantTypes';
import {
  bestMatch,
  cardioBound,
  dayTail,
  dayWord,
  hasLocalIntentPhrase,
  listWords,
  normalizeSpeech,
  onDay,
  parseClock,
  parseSpokenCardio,
  parseWeekdays,
  resolveDay,
  sayClock,
  speakableName,
  toSeconds,
  type SpokenCardio,
} from './assistantLogic';
import {
  addCardioEntry,
  addCustomExercise,
  addWorkoutSet,
  currentBodyweightKg,
  deleteCardioEntry,
  deleteCustomExercise,
  deleteRoutine,
  deleteWorkoutSet,
  exerciseInUse,
  findExerciseIdsByName,
  getCardioEntry,
  getCardioForDay,
  getExercisePR,
  getExercises,
  getLastSessionFor,
  getRecentExerciseIds,
  getRoutineExercises,
  getRoutineRow,
  getRoutines,
  getRoutinesForDay,
  getWorkoutForDay,
  getWorkoutSetById,
  restoreCardioEntry,
  restoreRoutineRow,
  restoreWorkoutSet,
  saveRoutine,
  updateRoutine,
  weekdayOf,
  type SetExtras,
} from './db';
import { spokenError } from './assistant';
import { addDays, dayKey } from './day';
import { EQUIPMENT_LABEL, MUSCLE_LABEL, bodyweightShare, type Equipment, type ExerciseKind, type MuscleGroup } from './exercises';
import { hearExercise, resolveExercise, type ResolvedExercise } from './gymHearing';
import { addProgramToRoutines } from './leanBulk';
import { LEAN_BULK_PROGRAMS, SPLIT_TEMPLATES, type LeanBulkProgram } from './routines';
import { getPersonal, suggestSplit } from './personal';
import { activeRest, cancelRestAlert, scheduleRestAlert } from './restAlert';
import { getRestSeconds, getWeightUnit, setRestSeconds } from './settings';
import { beats, effectiveLoadKg, setLabel } from './setFormat';
import type { CardioEntry, Exercise, Routine, SetType, WorkoutSet } from './types';
import { kgToUnit, type WeightUnit } from './units';
import { getCardioScreen, getExerciseScreen, type CardioScreenHandle, type ExerciseScreenHandle, type VoiceSetOutcome } from './voiceRegistry';
import { parseSpokenSet, voiceExample, type SpokenSet } from './voiceSet';
import {
  BAR,
  clampRestSeconds,
  discardSession,
  finishSession,
  getActiveSession,
  getSession,
  getSessionRow,
  planWorkout,
  platesPerSide,
  reopenSession,
  REP_RANGE,
  REST_MIN_SECONDS,
  restoreSession,
  sessionSummary,
  startSession,
  suggestNext,
  type PlanFocus,
  type PlannedExercise,
  type SessionRow,
} from './workout';
import { updateGymWidget } from '@/widget/update';

/**
 * The gym half of Talk to MacroSnap, and the set-saving rules the Log sets screen shares with it.
 *
 * logSetFor() is the one place a set is saved: Log sets calls it for Add set and Say your set, and the assistant
 * calls it for an exercise that isn't open on screen. So the load that counts (body weight for bodyweight and
 * assisted moves, the hold for timed ones), the superset label, the PR check and the rest that follows can't drift
 * apart. When Log sets is open on the exercise being talked about, the assistant goes through the screen's registered
 * handle instead (voiceRegistry.ts), so its rulers, rest timer and Undo line update as if the set had been said there.
 *
 * Everything said back is short and never contains a word the conversation would hear as a yes, no, undo or stop
 * (hasLocalIntentPhrase): it can be spoken while a food card waits for an answer.
 */

/* ------------------------------------------------------------ saving a set */

export interface LogSetInput {
  exercise: Exercise;
  /** What was entered, in kg: the load (weight and timed moves), the weight added (bodyweight) or the assist (assisted). */
  enteredKg: number;
  reps: number;
  /** Seconds held (timed moves). */
  seconds: number;
  setType: SetType;
  rpe: number | null;
  /** YYYY-MM-DD */
  day: string;
  /** Display unit for the label. Default: the saved unit. */
  unit?: WeightUnit;
  /** Superset label to store. Default: the label this exercise's sets already carry that day. */
  superset?: string | null;
  /** Rest to start after the set, in seconds. Default: the saved rest length. */
  restSeconds?: number;
  /** False when the voice assistant logs the set: no notification permission dialog mid-conversation. */
  askPermission?: boolean;
}

const round3 = (n: number) => Math.round(n * 1000) / 1000;

// The rest each recent set started (set id -> end time), so undoing a set stops its rest only while that rest runs.
const restBySet = new Map<number, number>();

function rememberRest(setId: number, endsAt: number): void {
  restBySet.set(setId, endsAt);
  for (const key of restBySet.keys()) {
    if (restBySet.size <= 20) break;
    restBySet.delete(key);
  }
}

/** logSetFor, plus the saved row, so the assistant can read the set back without another query. */
async function saveSet(input: LogSetInput): Promise<{ outcome: VoiceSetOutcome; saved: WorkoutSet | null }> {
  const { exercise, day } = input;
  const kind = exercise.kind;
  const timed = kind === 'timed';
  const bodyKind = kind === 'bodyweight' || kind === 'assisted';
  const no = (error: string) => ({ outcome: { ok: false as const, error }, saved: null });
  // Cardio machines log time and distance on their own panel; a "set" there would be meaningless.
  if (exercise.muscleGroup === 'cardio') return no(cardioReason(exercise));
  if (timed ? !(input.seconds > 0) : !(input.reps > 0)) return no(timed ? 'How long did you hold it?' : 'How many reps?');
  if (!Number.isFinite(input.enteredKg)) return no('What weight was it?');

  // The best set so far is read BEFORE the insert, so the new set can't count as the record it is compared with.
  const [bodyweight, prior, unit, daySets] = await Promise.all([
    bodyKind ? currentBodyweightKg() : Promise.resolve(null),
    getExercisePR(exercise.id),
    input.unit ? Promise.resolve(input.unit) : getWeightUnit(),
    input.superset === undefined ? getWorkoutForDay(day) : Promise.resolve(null),
  ]);
  if (bodyKind && bodyweight == null) return no('Log your body weight first: it counts toward the load.');

  // A pairing carries over to every set of the exercise that day (the Superset chips on Log sets).
  const superset =
    input.superset !== undefined
      ? input.superset
      : (daySets?.find((g) => g.exercise.id === exercise.id)?.sets.find((x) => x.superset)?.superset ?? null);

  let loadKg = input.enteredKg;
  const extra: SetExtras = { setType: input.setType, rpe: input.rpe, superset };
  if (bodyKind && bodyweight != null) {
    // The load that counts includes your body weight (less the assist).
    loadKg = effectiveLoadKg(kind, input.enteredKg, bodyweight, bodyweightShare(exercise.name));
    extra.addedKg = round3(input.enteredKg);
    extra.bodyweightKg = bodyweight;
  }
  if (timed) {
    extra.durationS = input.seconds;
    extra.addedKg = input.enteredKg > 0 ? round3(input.enteredKg) : null;
  }
  const reps = timed ? 0 : input.reps;
  const id = await addWorkoutSet(exercise.id, round3(loadKg), reps, day, extra);

  // Starting rest the moment the set is logged is the whole point. Not awaited: on Android it can wait on the
  // notification permission dialog, and the rest state (what timers and the widget read) is set before that.
  const restSeconds = input.restSeconds ?? (await getRestSeconds());
  const endsAt = Date.now() + restSeconds * 1000;
  void scheduleRestAlert(endsAt, exercise.name, { askPermission: input.askPermission ?? true });
  rememberRest(id, endsAt);
  void updateGymWidget();

  const saved: WorkoutSet = {
    id,
    exerciseId: exercise.id,
    day,
    timestamp: Date.now(),
    setIndex: 0,
    weightKg: round3(loadKg),
    reps,
    durationS: extra.durationS ?? null,
    addedKg: extra.addedKg ?? null,
    bodyweightKg: extra.bodyweightKg ?? null,
    setType: input.setType,
    rpe: input.rpe,
    superset,
  };
  // A new best only beats an earlier best: a first-ever set isn't a record, and warm-ups never count.
  const isPR = input.setType !== 'warmup' && prior != null && beats(saved, prior, kind);
  return { outcome: { ok: true, id, label: setLabel(saved, kind, unit), isPR, restSeconds }, saved };
}

/**
 * Saves one set with the app's rules: the load that counts for bodyweight, assisted and timed moves (body weight from
 * currentBodyweightKg()), the day's superset label, the PR check against the best set before it, then the rest timer
 * and the Gym widget. The Log sets screen and the voice assistant both save through here.
 */
export async function logSetFor(input: LogSetInput): Promise<VoiceSetOutcome> {
  return (await saveSet(input)).outcome;
}

/** Removes a set logged by voice, and stops the rest that set started if it is still the one running. */
export async function undoLoggedSet(id: number): Promise<void> {
  await deleteWorkoutSet(id);
  void updateGymWidget();
  const endsAt = restBySet.get(id);
  restBySet.delete(id);
  if (endsAt !== undefined && activeRest()?.endsAt === endsAt) await cancelRestAlert();
}

/* ------------------------------------------------------------ words */

const r1 = (n: number) => Math.round(n * 10) / 10;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`;

function weightWords(kg: number, unit: WeightUnit): string {
  const n = r1(kgToUnit(kg, unit));
  return unit === 'kg' ? `${n} ${n === 1 ? 'kilo' : 'kilos'}` : `${n} ${n === 1 ? 'pound' : 'pounds'}`;
}

/** "45 seconds", "2 minutes", "1 minute 30 seconds". */
function durationWords(total: number): string {
  const s = Math.max(0, Math.round(total));
  const m = Math.floor(s / 60);
  if (!m) return plural(s, 'second');
  return s % 60 ? `${plural(m, 'minute')} ${plural(s % 60, 'second')}` : plural(m, 'minute');
}

/** A set as it should sound (setLabel is written for the screen: "×", "BW", "1:30"). */
function sayableSet(s: WorkoutSet, kind: ExerciseKind, unit: WeightUnit): string {
  if (kind === 'timed' && s.durationS != null) {
    return `${durationWords(s.durationS)}${s.weightKg > 0 ? ` with ${weightWords(s.weightKg, unit)} added` : ''}`;
  }
  if (kind === 'bodyweight' && s.bodyweightKg != null) {
    const added = s.addedKg ?? 0;
    if (added > 0) return `bodyweight plus ${weightWords(added, unit)} for ${s.reps}`;
    if (added < 0) return `bodyweight minus ${weightWords(-added, unit)} for ${s.reps}`;
    return `bodyweight for ${s.reps}`;
  }
  if (kind === 'assisted' && s.bodyweightKg != null) {
    const assist = s.addedKg ?? 0;
    return assist > 0 ? `${weightWords(assist, unit)} of assist for ${s.reps}` : `${plural(s.reps, 'rep')} without assist`;
  }
  return s.weightKg > 0 ? `${weightWords(s.weightKg, unit)} for ${s.reps}` : plural(s.reps, 'rep');
}

/** "A", "A or B", "A, B or C" (and with "and" for allOf). */
function joinWords(names: string[], last: 'or' | 'and'): string {
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} ${last} ${names[names.length - 1]}`;
}
const oneOf = (names: string[]) => joinWords(names, 'or');
const allOf = (names: string[]) => joinWords(names, 'and');

/**
 * A problem with a spoken set, in words safe to say back. The set parser's own messages (Log sets shows them as they
 * are) can contain "right", which the conversation would hear back as a yes, so those get plainer wording.
 */
function setProblem(message: string, kind: ExerciseKind, unit: WeightUnit): string {
  return hasLocalIntentPhrase(message) ? `That set sounded off. Say it again, like ${voiceExample(kind, unit)}.` : message;
}

/** A set (log_set's words that aren't a session, repeat_set, a screen save) aimed at a cardio machine. */
export function cardioReason(exercise: { name: string }): string {
  return `${speakableName(exercise.name, 'That machine')} is cardio: tell me the minutes, like 30 minutes, 5 k.`;
}

/** How a set's type is said after the set: " as a warm-up", " as a drop set", " to failure", or nothing. */
function setTypeWords(type: SetType): string {
  return type === 'warmup' ? ' as a warm-up' : type === 'drop' ? ' as a drop set' : type === 'failure' ? ' to failure' : '';
}

/** A time of day as it is said: "8:05 am", "9 pm". */
const clockOf = (ts: number) => sayClock(new Date(ts).getHours() * 60 + new Date(ts).getMinutes());

/** The gym actions' fixed sentences (and the ones that only take a day or a name). Every one passes the echo check. */
export const GYM_TEXT = {
  // Batch 2, wave 2: routines and custom exercises.
  routineWhich: 'Say which routine, by its name.',
  routineGone: "That routine isn't there any more.",
  noRoutines: "There aren't any saved routines yet.",
  routineChanged: 'That routine changed since I asked, so I left it.',
  routineExercisesSay: 'Say the exercises by name.',
  routineDaysSay: 'Say the days, like Monday and Thursday.',
  splitDays: 'Say how many days a week, from 2 to 7.',
  splitFailed: "I couldn't set that split up just now.",
  exerciseGroup: 'Say its muscle group too, like chest, back or legs.',
  exerciseFailed: "I couldn't add that exercise just now.",
  planGone: 'That plan was stopped before it finished.',
  planBusy: 'A workout is already running, so I left the plan.',
  setGone: 'That set was already deleted.',
  setChanged: 'That set changed since I asked, so I left it.',
  noSetsOn: (day: string) => (day === dayKey() ? "There aren't any sets logged today." : `There aren't any sets logged ${onDay(day)}.`),
  noSetOf: (name: string, day: string) =>
    `There isn't a set of ${speakableName(name, 'that exercise')} logged ${day === dayKey() ? 'today' : onDay(day)}.`,
  workoutGone: 'That workout was already discarded.',
  workoutEnded: 'That workout already ended.',
  // log_cardio. Statements, not questions: every measure is bound to the turn it was said in, so a short answer ("the
  // treadmill", "thirty") would carry too little; the whole session is asked for again, and nothing waiting is held.
  whichMachine: 'Say the machine with the session, like 30 minutes on the treadmill, 5 k.',
  notCardio: (e: { name: string; kind: ExerciseKind }, unit: WeightUnit) =>
    `${speakableName(e.name, 'That exercise')} isn't a cardio machine, so it takes sets, like ${voiceExample(e.kind, unit)}.`,
  cardioMinutes: 'Say the whole session with the minutes, like 30 minutes, 5 k.',
  cardioTwice: 'Say the session once, like 30 minutes, 5 k, 320 calories.',
  cardioRange: 'That session sounded off. Say it again, like 30 minutes, 5 k.',
  cardioFuture: 'I can only log cardio for today or earlier.',
  // Batch 3: a cardio session deleted by voice, plate maths and lean bulk programs.
  sessionGone: 'That session was already deleted.',
  sessionChanged: 'That session changed since I asked, so I left it.',
  noSessionOf: (name: string, day: string) => {
    const machine = speakableName(name, 'cardio');
    return `There isn't ${/^[aeiou]/i.test(machine) ? 'an' : 'a'} ${machine} session logged ${day === dayKey() ? 'today' : onDay(day)}.`;
  },
  platesTotal: 'Say the total weight on the bar, like 100 kilos.',
  programWhich: 'Say which lean bulk program, by its name.',
  programThere: 'Those routines are already in your list.',
  programFailed: "I couldn't add that program just now.",
};

/** A cardio session as parseSpokenCardio read it. */
export type CardioSession = Extract<SpokenCardio, { ok: true }>;

/** At most `maxDecimals` decimals, no trailing zeros ("5", "1.61"). */
const fmt = (n: number, maxDecimals = 1) => String(Number(n.toFixed(maxDecimals)));
const kmWords = (km: number) => `${fmt(km, 2)} ${km === 1 ? 'kilometre' : 'kilometres'}`;

/**
 * log_cardio's read-back: every measure said, in the panel's order, then the day when it isn't today ("Logged Treadmill:
 * 30 minutes, 5 kilometres, 320 calories."). Calories only when said: they are never estimated.
 */
export function cardioReadBack(name: string, p: CardioSession, day: string): string {
  const parts = [durationWords(Math.round(p.minutes * 60))];
  if (p.distanceKm) {
    parts.push(
      p.miles != null ? `${fmt(p.miles, 2)} ${p.miles === 1 ? 'mile' : 'miles'} (${kmWords(p.distanceKm)})` : kmWords(p.distanceKm),
    );
  }
  if (p.floors) parts.push(plural(p.floors, 'floor'));
  if (p.feet) parts.push(`${p.feet} ${p.feet === 1 ? 'foot' : 'feet'}`);
  if (p.level) parts.push(`level ${fmt(p.level)}`);
  if (p.kcal) parts.push(plural(p.kcal, 'calorie'));
  return `Logged ${speakableName(name, 'your cardio')}: ${parts.join(', ')}${dayTail(day)}.`;
}

/** log_cardio's chip detail, as the cardio panel writes a row ("30 min · 5 km · 6.0 min/km · 320 kcal"), plus the day. */
export function cardioDetail(p: CardioSession, day: string): string {
  const km = p.distanceKm;
  return [
    `${fmt(p.minutes)} min`,
    p.floors ? `${p.floors} fl` : null,
    p.feet ? `${p.feet} ft` : null,
    km ? `${fmt(km, 2)} km` : null,
    km ? `${(p.minutes / km).toFixed(1)} min/km` : null,
    p.level ? `lvl ${fmt(p.level)}` : null,
    p.kcal ? `${p.kcal} kcal` : null,
    day === dayKey() ? null : dayWord(day),
  ]
    .filter(Boolean)
    .join(' · ');
}

/**
 * delete_set's question: the set's position as Log sets numbers it, the exercise, the set as it should sound, its type
 * and the day ("Delete set 3 of Barbell Bench Press, 80 kilos for 8, from today?").
 */
export function deleteSetQuestion(pos: number, exerciseName: string, set: WorkoutSet, kind: ExerciseKind, unit: WeightUnit, day: string): string {
  const name = speakableName(exerciseName, 'that exercise');
  return `Delete set ${pos} of ${name}, ${sayableSet(set, kind, unit)}${setTypeWords(set.setType)}, from ${dayWord(day)}?`;
}

/** The running workout as it is said: "the Push workout", or "this workout" when it has no name. */
const workoutWords = (name: string | null) => (name ? `the ${speakableName(name, 'running')} workout` : 'this workout');

/** discard_workout's question, from the workout's name and the whole minutes since it started. */
export function discardQuestion(name: string | null, mins: number): string {
  const what = workoutWords(name);
  return mins < 1
    ? `Discard ${what} you just started? The sets you logged stay in your log.`
    : `Discard ${what} you started ${durationWords(mins * 60)} ago? The sets you logged stay in your log.`;
}

/* ------------------------------------------------------------ helpers */

let chipSeq = 0;
const chipId = () => `gym-${Date.now().toString(36)}-${(chipSeq += 1)}`;
const fail = (say: string): ActionOutcome => ({ ok: false, say });

const SET_TYPES: readonly SetType[] = ['normal', 'warmup', 'drop', 'failure'];
const asSetType = (option: string | null): SetType | null => (SET_TYPES.includes(option as SetType) ? (option as SetType) : null);

/** The number in an id from the voice context ("ex-17" -> 17), or null. */
function idOf(targetId: string | null, prefix: string): number | null {
  if (!targetId || !targetId.startsWith(prefix)) return null;
  const n = Number(targetId.slice(prefix.length));
  return Number.isInteger(n) && n > 0 ? n : null;
}

/** What a logged set had on the weight ruler: the load, the weight added, or the assist (as Log sets fills it). */
function enteredOf(s: WorkoutSet, kind: ExerciseKind): number {
  return (kind === 'bodyweight' || kind === 'assisted') && s.bodyweightKg != null ? (s.addedKg ?? 0) : s.weightKg;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * The set words alone. parseSpokenSet reads every number, so "one arm row 30 for 10" would log 1 kg: the exercise's
 * name (as said, and as stored) is cut out wherever it appears whole. Other words are ignored by the parser anyway.
 */
function setWordsOnly(text: string, names: (string | null)[]): string {
  let out = text;
  for (const name of names) {
    const words = (name ?? '').toLowerCase().replace(/['’]/g, '').split(/[^a-z0-9]+/).filter(Boolean);
    if (!words.length) continue;
    out = out.replace(new RegExp(`\\b${words.map(escapeRe).join("[\\s\\-'’]*")}\\b`, 'gi'), ' ');
  }
  return out.replace(/\s+/g, ' ').trim();
}

/** The day a set goes on: the day said, else the open Log sets screen's day, else today. Never a future day. */
function dayForSet(action: PlannedAction, handle: ExerciseScreenHandle | null, today: string): { day: string } | { error: string } {
  const day = action.day ? resolveDay(action.day, today) : (handle?.day ?? today);
  if (!day) return { error: 'Which day was that?' };
  if (day > today) return { error: 'I can only log sets for today or earlier.' };
  return { day };
}

/** How far back "the one they do" looks: about a training block. */
const LATELY_DAYS = 60;

/**
 * Exercises "in play", strongest first, to settle a close or misheard name ("bench": barbell or dumbbell?): the one
 * open on Log sets, the running workout's plan, what was trained today, today's routines, then what they have done lately.
 */
async function exercisesInPlay(handle: ExerciseScreenHandle | null): Promise<Set<number>[]> {
  const today = dayKey();
  const [live, trained, routines, lately] = await Promise.all([
    getActiveSession(),
    getWorkoutForDay(today),
    getRoutinesForDay(today),
    getRecentExerciseIds(addDays(today, -LATELY_DAYS)),
  ]);
  const open = handle?.exerciseId ?? getCardioScreen()?.exerciseId;
  return [
    new Set(open != null ? [open] : []),
    new Set(live?.planned.map((p) => p.exerciseId) ?? []),
    new Set(trained.map((g) => g.exercise.id)),
    new Set(routines.flatMap((r) => r.exerciseIds)),
    new Set(lately),
  ];
}

/** An exercise by the name heard, misheard or not (gymHearing.ts), with what they are doing to settle a close one. */
export async function exerciseHeard(name: string, all: readonly Exercise[]): Promise<ResolvedExercise<Exercise>> {
  return resolveExercise(name, all, await exercisesInPlay(getExerciseScreen()));
}

/** What to say when a name could not be settled: the choices, or the one name that comes closest. */
export function whichExerciseSay(name: string, options: readonly Exercise[]): string {
  if (options.length > 1) return `Which one: ${oneOf(options.slice(0, 3).map((e) => e.name))}?`;
  const heard = speakableName(name, 'that');
  return options.length ? `I couldn't find ${heard}. The closest is ${options[0].name}.` : `I couldn't find an exercise called ${heard}.`;
}

type Found = { exercise: Exercise; named: boolean } | { error: string };

/**
 * target_id (ex-…), else a clear name, else the exercise open on Log sets (only when neither was given): its strength
 * screen's, else the cardio machine it shows (batch 3), so a session or a delete said there needs no name.
 * A misheard name is worked out by its sound for logging, which is read back with an Undo; never for a delete (`exact`).
 */
async function findExercise(action: PlannedAction, handle: ExerciseScreenHandle | null, exact = false): Promise<Found> {
  const all = await getExercises();
  if (action.targetId) {
    const id = idOf(action.targetId, 'ex-');
    const exercise = id != null ? all.find((e) => e.id === id) : undefined;
    return exercise ? { exercise, named: true } : { error: "I couldn't find that exercise." };
  }
  if (action.name && !exact) {
    const { exercise, options } = await exerciseHeard(action.name, all);
    return exercise ? { exercise, named: true } : { error: whichExerciseSay(action.name, options) };
  }
  if (action.name) {
    const m = bestMatch(action.name, all, (e) => e.name);
    if (!m.best) return { error: `I couldn't find an exercise called ${action.name}.` };
    if (m.clear) return { exercise: m.best, named: true };
    const close = m.candidates.filter((c) => c.score >= m.score - 0.1).map((c) => c.item);
    // Without the last set, what was done lately: a delete is only about the exercise at hand.
    for (const ids of (await exercisesInPlay(handle)).slice(0, -1)) {
      const hits = close.filter((e) => ids.has(e.id));
      if (hits.length === 1) return { exercise: hits[0], named: true };
    }
    return { error: `Which one: ${oneOf(m.candidates.slice(0, 3).map((c) => c.item.name))}?` };
  }
  const openId = handle ? handle.exerciseId : getCardioScreen()?.exerciseId;
  const open = openId != null ? all.find((e) => e.id === openId) : undefined;
  return open ? { exercise: open, named: false } : { error: 'Which exercise was that for?' };
}

/** The cardio handle when Log sets shows this machine (and no strength screen is open), else null. */
function cardioScreenOn(exercise: Exercise): CardioScreenHandle | null {
  const screen = getExerciseScreen() ? null : getCardioScreen();
  return screen && screen.exerciseId === exercise.id ? screen : null;
}

/** Fills what wasn't said from the exercise's last working set that day (there are no rulers away from the screen). */
async function fillSpokenSet(
  p: SpokenSet,
  exercise: Exercise,
  day: string,
): Promise<{ enteredKg: number; reps: number; seconds: number } | { error: string }> {
  const kind = exercise.kind;
  const sets = (await getWorkoutForDay(day)).find((g) => g.exercise.id === exercise.id)?.sets ?? [];
  const source = [...sets].reverse().find((s) => s.setType !== 'warmup') ?? null;
  if (p.same && !source) return { error: `I can't find an earlier set of ${exercise.name} to repeat.` };
  let enteredKg = p.weightKg;
  if (enteredKg == null) {
    if (source) enteredKg = enteredOf(source, kind);
    // Nothing added is the usual bodyweight set or hold; the load still counts body weight. Never a silent 0 kg
    // for a weight or an assist, though: those are asked for.
    else if (kind === 'bodyweight' || kind === 'timed') enteredKg = 0;
    else return { error: kind === 'assisted' ? 'How much assist was it?' : 'What weight was it?' };
  }
  const reps = p.reps ?? (p.same && source ? source.reps : null);
  const seconds = p.seconds ?? (p.same && source ? source.durationS : null);
  if (kind === 'timed' ? !seconds || seconds <= 0 : !reps || reps <= 0) {
    return { error: kind === 'timed' ? 'How long did you hold it?' : 'How many reps?' };
  }
  return { enteredKg, reps: reps ?? 0, seconds: seconds ?? 0 };
}

/** Undo for a set the assistant logged: through the screen when it's open on that exercise (it reloads), else directly. */
async function undoSetAnywhere(exerciseId: number, id: number): Promise<void> {
  const screen = getExerciseScreen();
  if (screen && screen.exerciseId === exerciseId) await screen.undoSet(id);
  else await undoLoggedSet(id);
}

/**
 * The read-back and the done chip for a logged set. `created` is the turn's createdThisTurn: the new set goes in it, so
 * a delete_set later in the same plan never picks the set this turn just logged.
 */
async function setLogged(
  r: Extract<VoiceSetOutcome, { ok: true }>,
  saved: WorkoutSet | null,
  exercise: Exercise,
  day: string,
  unit: WeightUnit,
  named: boolean,
  onScreen: boolean,
  created?: Set<string>,
): Promise<ActionOutcome> {
  created?.add(`set:${r.id}`);
  // Through the screen only the label comes back; the row has the exact numbers to say. The set is already saved,
  // so a failed read falls back to the label rather than reporting a failure (which invites a duplicate).
  const set =
    saved ??
    (await getWorkoutForDay(day).catch(() => [])).find((g) => g.exercise.id === exercise.id)?.sets.find((s) => s.id === r.id) ??
    null;
  const words = set ? sayableSet(set, exercise.kind, unit) : r.label;
  const typeWords = setTypeWords(set?.setType ?? 'normal');
  const detail = [exercise.name, r.isPR ? 'new best' : null, r.restSeconds ? `${clock(r.restSeconds)} rest` : null].filter(Boolean).join(' · ');
  return {
    ok: true,
    say: `Logged ${named ? `${exercise.name}, ` : ''}${words}${typeWords}${r.isPR ? ', a new best' : ''}.`,
    chip: {
      id: chipId(),
      kind: 'gym',
      title: `Logged ${r.label}`,
      detail,
      undo: () => undoSetAnywhere(exercise.id, r.id),
      openHref: onScreen ? undefined : (screenHref('exercise', exercise.id) ?? undefined),
    },
    changed: true,
  };
}

/* ------------------------------------------------------------ sets */

async function logSetAction(action: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  const today = dayKey();
  const handle = getExerciseScreen();
  const found = await findExercise(action, handle);
  if ('error' in found) return fail(found.error);
  const { exercise, named } = found;
  if (exercise.muscleGroup === 'cardio') {
    // Only the app knows this exercise is a cardio machine, so words that read as a session go to the cardio logger.
    // normalisePlan could only bind a pure-time text's other measures (it can't tell a session from a hold): the
    // minutes are bound to this turn's words here, so "log my treadmill session" never logs 30 minutes nobody said.
    const words = setWordsOnly(action.text ?? '', [action.name, exercise.name]);
    if (!parseSpokenCardio(words).ok) return fail(cardioReason(exercise));
    if (env.heard !== undefined && !cardioBound(words, env.heard, 'said')) return fail(GYM_TEXT.cardioMinutes);
    const at = cardioDay(action, today, cardioScreenOn(exercise)?.day ?? null);
    if ('error' in at) return fail(at.error);
    return logCardioFor(exercise, words, at.day, env.createdThisTurn);
  }
  const when = dayForSet(action, handle, today);
  if ('error' in when) return fail(when.error);
  const { day } = when;
  const unit = env.unit;
  const text = setWordsOnly(action.text ?? '', [action.name, exercise.name]);
  if (!text) return fail(`Tell me the set, like ${voiceExample(exercise.kind, unit)}.`);
  const option = asSetType(action.option);

  // The screen only for its own exercise and day: a plan like [open bench, log squats] must never land on bench.
  const screen = handle && handle.exerciseId === exercise.id && handle.day === day ? handle : null;
  if (screen) {
    // With the unit this turn is using: after "switch to pounds" earlier in the same plan, the screen hasn't
    // re-rendered yet and would read "135" in its old unit.
    const r = await screen.logSpoken(text, option, unit);
    return r.ok ? setLogged(r, null, exercise, day, unit, named, true, env.createdThisTurn) : fail(setProblem(r.error, exercise.kind, unit));
  }
  const parsed = parseSpokenSet(text, { unit, kind: exercise.kind });
  if (!parsed.ok) return fail(setProblem(`${parsed.message} Try ${voiceExample(exercise.kind, unit)}.`, exercise.kind, unit));
  const filled = await fillSpokenSet(parsed.set, exercise, day);
  if ('error' in filled) return fail(filled.error);
  const { outcome, saved } = await saveSet({
    exercise,
    ...filled,
    setType: parsed.set.setType ?? option ?? 'normal',
    rpe: parsed.set.rpe,
    day,
    unit,
    askPermission: false,
  });
  return outcome.ok
    ? setLogged(outcome, saved, exercise, day, unit, named, false, env.createdThisTurn)
    : fail(setProblem(outcome.error, exercise.kind, unit));
}

async function repeatSetAction(action: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  const today = dayKey();
  const handle = getExerciseScreen();
  const option = asSetType(action.option);
  let exercise: Exercise | null = null;
  let named = false;
  if (action.targetId || action.name) {
    const found = await findExercise(action, handle);
    if ('error' in found) return fail(found.error);
    ({ exercise, named } = found);
  } else if (handle) {
    exercise = (await getExercises()).find((e) => e.id === handle.exerciseId) ?? null;
  } else {
    // Log sets open on a cardio machine: that machine (refused below, as cardio), never another exercise's set.
    const cardio = getCardioScreen();
    if (cardio) exercise = (await getExercises()).find((e) => e.id === cardio.exerciseId) ?? null;
  }
  const when = dayForSet(action, handle, today);
  if ('error' in when) return fail(when.error);
  const { day } = when;
  const groups = await getWorkoutForDay(day);
  if (!exercise) {
    // Away from Log sets with no name: the exercise of the newest set that day.
    let newest: WorkoutSet | null = null;
    for (const g of groups) {
      const last = g.sets[g.sets.length - 1];
      if (last && (!newest || last.timestamp > newest.timestamp)) {
        newest = last;
        exercise = g.exercise;
      }
    }
    if (!exercise) return fail(day === today ? "There isn't a set to repeat today." : "There isn't a set to repeat on that day.");
    named = true;
  }
  if (exercise.muscleGroup === 'cardio') return fail(cardioReason(exercise));
  const unit = env.unit;

  // The screen's repeatLast keeps the last set's type, so a type said aloud ("same again as a warm-up") goes the
  // direct way; the screen reloads when the turn ends (data version).
  const screen = handle && handle.exerciseId === exercise.id && handle.day === day ? handle : null;
  if (screen && option == null) {
    const r = await screen.repeatLast(unit);
    return r.ok ? setLogged(r, null, exercise, day, unit, named, true, env.createdThisTurn) : fail(setProblem(r.error, exercise.kind, unit));
  }
  const mine = groups.find((g) => g.exercise.id === exercise.id)?.sets ?? [];
  const source = mine[mine.length - 1];
  if (!source) return fail(`There isn't a set of ${exercise.name} to repeat yet.`);
  const { outcome, saved } = await saveSet({
    exercise,
    enteredKg: enteredOf(source, exercise.kind),
    reps: source.reps,
    seconds: source.durationS ?? 0,
    // The same kind of set unless another was said; how hard it felt (RPE) belongs to the earlier one.
    setType: option ?? source.setType,
    rpe: null,
    day,
    unit,
    askPermission: false,
  });
  return outcome.ok
    ? setLogged(outcome, saved, exercise, day, unit, named, !!screen, env.createdThisTurn)
    : fail(setProblem(outcome.error, exercise.kind, unit));
}

/** Every column of a set: one edited, or deleted and logged again, since the question is left alone. */
function sameSet(a: WorkoutSet, b: WorkoutSet): boolean {
  const same = (x: unknown, y: unknown) => (x ?? null) === (y ?? null);
  return (
    a.exerciseId === b.exerciseId &&
    a.day === b.day &&
    a.timestamp === b.timestamp &&
    a.setIndex === b.setIndex &&
    a.weightKg === b.weightKg &&
    a.reps === b.reps &&
    same(a.durationS, b.durationS) &&
    same(a.addedKg, b.addedKg) &&
    same(a.bodyweightKg, b.bodyweightKg) &&
    same(a.setType, b.setType) &&
    same(a.rpe, b.rpe) &&
    same(a.superset, b.superset)
  );
}

/** Newest first: by time, then by id (two sets in the same millisecond). */
const newestFirst = (a: WorkoutSet, b: WorkoutSet) => b.timestamp - a.timestamp || b.id - a.id;

/**
 * Asks before deleting one logged set. The set is picked now and fixed in the question: the set number they said, as
 * Log sets numbers the day's sets (warm-ups included), else the exercise's newest set that this turn didn't log, so
 * "delete my last bench set, it was 80 for 8" after logging 80 for 8 in the same plan means the set before it.
 */
async function deleteSetAction(action: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  const today = dayKey();
  const handle = getExerciseScreen();
  // A future day simply has no sets.
  const day = action.day ? resolveDay(action.day, today) : (handle?.day ?? today);
  if (!day) return fail('Which day was that?');
  const created = env.createdThisTurn;
  const notThisTurn = (s: WorkoutSet) => !created?.has(`set:${s.id}`);
  const groups = await getWorkoutForDay(day);

  // The exercise said, else the one open on Log sets, else the one of the day's newest set from before this turn.
  let picked: Exercise | null = null;
  if (action.targetId || action.name) {
    const found = await findExercise(action, handle, true);
    if ('error' in found) return fail(found.error);
    picked = found.exercise;
  } else if (handle) {
    picked = (await getExercises()).find((e) => e.id === handle.exerciseId) ?? null;
  } else {
    // Log sets open on a cardio machine (batch 3): its newest session.
    const cardio = getCardioScreen();
    if (cardio) picked = (await getExercises()).find((e) => e.id === cardio.exerciseId) ?? null;
  }
  if (!picked) {
    const newest = groups
      .flatMap((g) => g.sets)
      .filter(notThisTurn)
      .sort(newestFirst)[0];
    picked = newest ? (groups.find((g) => g.exercise.id === newest.exerciseId)?.exercise ?? null) : null;
    if (!picked) return fail(GYM_TEXT.noSetsOn(day));
  }
  const exercise = picked;
  if (exercise.muscleGroup === 'cardio') return deleteCardioAction(action, env, exercise, today);

  const kind = exercise.kind;
  const unit = env.unit;
  // In the screen's order: Log sets shows "Set {i + 1}" over the day's sets by time (never set_index, which repeats or
  // skips after deletes).
  const sets = groups.find((g) => g.exercise.id === exercise.id)?.sets ?? [];
  const n = action.amount;
  let target: WorkoutSet | undefined;
  if (n != null && Number.isInteger(n) && n >= 1) {
    // A set number they said (normalisePlan checked): it may name a set from this turn.
    if (!sets.length) return fail(GYM_TEXT.noSetOf(exercise.name, day));
    if (n > sets.length) {
      const count = sets.length === 1 ? 'is 1 set' : `are ${sets.length} sets`;
      const dayText = day === today ? 'today' : onDay(day);
      return fail(`There ${count} of ${speakableName(exercise.name, 'that exercise')} ${dayText}. Which set number was it?`);
    }
    target = sets[n - 1];
  } else {
    target = sets.filter(notThisTurn).sort(newestFirst)[0];
    if (!target) return fail(GYM_TEXT.noSetOf(exercise.name, day));
  }
  const pos = sets.indexOf(target) + 1;
  const snap: WorkoutSet = { ...target };

  const confirm: PendingConfirm = {
    kind: 'confirm',
    id: `confirm-${chipId()}`,
    question: deleteSetQuestion(pos, exercise.name, snap, kind, unit, day),
    askedTurn: 0,
    promptSpokenAt: 0,
    run: async () => {
      const cur = await getWorkoutSetById(snap.id);
      if (!cur) return { ok: false, clearPending: true, say: GYM_TEXT.setGone };
      if (!sameSet(cur, snap)) return { ok: false, clearPending: true, say: GYM_TEXT.setChanged };
      // The rest timer is left alone, as the screen's own delete leaves it.
      await deleteWorkoutSet(snap.id);
      void updateGymWidget();
      return {
        ok: true,
        clearPending: true,
        changed: true,
        say: `Deleted set ${pos} of ${speakableName(exercise.name, 'that exercise')}.`,
        chip: {
          id: chipId(),
          kind: 'gym',
          title: `Deleted ${setLabel(snap, kind, unit)}`,
          detail: `${exercise.name} · set ${pos} · ${dayWord(day)}`,
          // The exact row back (same id, time and set_index) without saving a new set: no rest, no PR check, no XP.
          undo: async () => {
            // Deleting a custom exercise removes its sets: its set never comes back without it.
            if (!(await getExercises()).some((e) => e.id === snap.exerciseId)) return false;
            if (!(await restoreWorkoutSet(snap))) return false;
            void updateGymWidget();
            return true;
          },
        },
      };
    },
  };
  return { ok: true, pending: confirm };
}

/* ------------------------------------------------------------ cardio */

/**
 * The day a cardio session goes on: the day said, else the day of the Log sets screen showing that machine (`screenDay`,
 * batch 3), else today; never a strength screen's day. Never a future day, the screen's included.
 */
function cardioDay(action: PlannedAction, today: string, screenDay: string | null = null): { day: string } | { error: string } {
  const day = action.day ? resolveDay(action.day, today) : (screenDay ?? today);
  if (!day) return { error: 'Which day was that?' };
  if (day > today) return { error: GYM_TEXT.cardioFuture };
  return { day };
}

// What people call the machines (normalizeSpeech form) -> the built-in machine's name; used only when it exists.
const CARDIO_ALIASES: Record<string, string> = {
  rower: 'Rowing Machine',
  rowing: 'Rowing Machine',
  row: 'Rowing Machine',
  stairs: 'Stair Climber',
  stairmaster: 'Stair Climber',
  'stair master': 'Stair Climber',
  stepper: 'Stair Climber',
  'step machine': 'Stair Climber',
  'cross trainer': 'Elliptical',
  'exercise bike': 'Stationary Bike',
  'spin bike': 'Stationary Bike',
  'air bike': 'Assault Bike',
};

/** A cardio machine by spoken name: an alias, else a clear match among the cardio machines. */
async function findCardio(name: string, unit: WeightUnit): Promise<{ exercise: Exercise } | { error: string }> {
  const all = await getExercises();
  const cardio = all.filter((e) => e.muscleGroup === 'cardio');
  const spoken = normalizeSpeech(name).replace(/^(?:the|my|a|an) /, '');
  const alias = CARDIO_ALIASES[spoken];
  const aliased = alias ? cardio.find((e) => normalizeSpeech(e.name) === normalizeSpeech(alias)) : undefined;
  if (aliased) return { exercise: aliased };
  const m = bestMatch(name, cardio, (e) => e.name);
  if (m.best && m.clear) return { exercise: m.best };
  const sounds = hearExercise(name, cardio, (e) => e.name).sure;
  if (sounds) return { exercise: sounds };
  if (m.best) {
    // A statement, not a question: the answer "the treadmill" would carry no minutes, and the session said this turn
    // is no longer bound in the next one, so the whole session is asked for again.
    const names = m.candidates
      .slice(0, 3)
      .map((c) => speakableName(c.item.name, ''))
      .filter(Boolean);
    if (!names.length) return { error: GYM_TEXT.whichMachine };
    return { error: `That could be ${listWords(names, 'or')}. Say the session again with the machine, like 30 minutes on the ${names[0]}.` };
  }
  const other = bestMatch(
    name,
    all.filter((e) => e.muscleGroup !== 'cardio'),
    (e) => e.name,
  );
  if (other.best && other.clear) return { error: GYM_TEXT.notCardio(other.best, unit) };
  return { error: `I couldn't find a cardio machine called ${speakableName(name, 'that')}.` };
}

/**
 * Saves one cardio session from the words said (log_cardio, and a log_set that reached a cardio machine). The minutes
 * are required; distance, level, floors, feet and calories only when said. Calories are never estimated: 0 is the
 * panel's "not entered".
 */
async function logCardioFor(exercise: Exercise, text: string, day: string, created?: Set<string>): Promise<ActionOutcome> {
  const p = parseSpokenCardio(setWordsOnly(text, [exercise.name]));
  if (!p.ok) {
    return fail(p.reason === 'minutes' ? GYM_TEXT.cardioMinutes : p.reason === 'twice' ? GYM_TEXT.cardioTwice : GYM_TEXT.cardioRange);
  }
  const id = await addCardioEntry(
    exercise.id,
    { minutes: p.minutes, distanceKm: p.distanceKm ?? 0, level: p.level ?? 0, calories: p.kcal ?? 0, floors: p.floors ?? 0, feet: p.feet ?? 0 },
    day,
  );
  // A delete later in the same plan never picks the session this plan just logged.
  created?.add(`cardio:${id}`);
  return {
    ok: true,
    say: cardioReadBack(exercise.name, p, day),
    chip: {
      id: chipId(),
      kind: 'gym',
      title: `Logged ${exercise.name}, ${fmt(p.minutes)} min`,
      detail: cardioDetail(p, day),
      // False when the session was already removed (on its screen): the controller then says it was left.
      undo: () => deleteCardioEntry(id),
      openHref: screenHref('exercise', exercise.id) ?? undefined,
    },
    changed: true,
  };
}

/**
 * Logs a cardio machine session at once, with Undo. The machine by ex- id or name (cardio machines only), else the one
 * Log sets shows (batch 3), on that screen's day unless a day was said.
 */
async function logCardioAction(action: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  let exercise: Exercise;
  if (action.targetId) {
    const id = idOf(action.targetId, 'ex-');
    const hit = id != null ? (await getExercises()).find((e) => e.id === id) : undefined;
    if (!hit) return fail("I couldn't find that exercise.");
    // Cardio machines have kind 'weight': only the muscle group tells them apart.
    if (hit.muscleGroup !== 'cardio') return fail(GYM_TEXT.notCardio(hit, env.unit));
    exercise = hit;
  } else if (action.name) {
    const found = await findCardio(action.name, env.unit);
    if ('error' in found) return fail(found.error);
    exercise = found.exercise;
  } else {
    // No machine said: the cardio machine open on Log sets. A strength screen never takes a session.
    const screen = getExerciseScreen() ? null : getCardioScreen();
    const open = screen ? (await getExercises()).find((e) => e.id === screen.exerciseId && e.muscleGroup === 'cardio') : undefined;
    if (!open) return fail(GYM_TEXT.whichMachine);
    exercise = open;
  }
  const at = cardioDay(action, dayKey(), cardioScreenOn(exercise)?.day ?? null);
  if ('error' in at) return fail(at.error);
  return logCardioFor(exercise, setWordsOnly(action.text ?? '', [action.name, exercise.name]), at.day, env.createdThisTurn);
}

/** A cardio row as a spoken session (cardioDetail's input): 0 is the panel's "not entered". */
const asSession = (e: CardioEntry): CardioSession => ({
  ok: true,
  minutes: e.minutes,
  distanceKm: e.distanceKm || null,
  miles: null,
  kcal: e.calories || null,
  level: e.level || null,
  floors: e.floors || null,
  feet: e.feet || null,
});

/** Every column of a cardio session: one edited, or deleted and logged again, since the question is left alone. */
function sameCardio(a: CardioEntry, b: CardioEntry): boolean {
  return (
    a.exerciseId === b.exerciseId &&
    a.day === b.day &&
    a.timestamp === b.timestamp &&
    a.minutes === b.minutes &&
    a.distanceKm === b.distanceKm &&
    a.level === b.level &&
    a.calories === b.calories &&
    a.floors === b.floors &&
    a.feet === b.feet
  );
}

/** A session as it is said before its machine's name: "30 minute", "30 minute, 5 kilometre", "20 minute, 60 floor". */
function sessionWords(e: CardioEntry): string {
  const parts = [`${fmt(e.minutes)} minute`];
  if (e.distanceKm > 0) parts.push(`${fmt(e.distanceKm, 2)} kilometre`);
  else if (e.floors > 0) parts.push(`${e.floors} floor`);
  return parts.join(', ');
}

/**
 * delete_set's question for a cardio session: its minutes (and distance or floors), the machine, the clock time when
 * the time picked it or the machine has more than one session that day, and the day ("Delete the 30 minute Treadmill
 * session from today?").
 */
export function deleteCardioQuestion(name: string, e: CardioEntry, day: string, withTime: boolean): string {
  const when = withTime ? `${clockOf(e.timestamp)} ${dayWord(day)}` : dayWord(day);
  return `Delete the ${sessionWords(e)} ${speakableName(name, 'cardio')} session from ${when}?`;
}

/** Minutes after midnight of a timestamp (to compare with a clock time said). */
const minuteOfDay = (ts: number) => new Date(ts).getHours() * 60 + new Date(ts).getMinutes();
const newestEntry = (a: CardioEntry, b: CardioEntry) => b.timestamp - a.timestamp || b.id - a.id;

/**
 * delete_set on a cardio machine (batch 3): asks before deleting one session. It is picked now and fixed in the
 * question: the one nearest the clock time said, else the machine's newest that this turn didn't log, on the day said,
 * else the day of the Log sets screen showing the machine, else today. A set number means nothing here.
 */
async function deleteCardioAction(action: PlannedAction, env: ActionEnv, exercise: Exercise, today: string): Promise<ActionOutcome> {
  const screen = cardioScreenOn(exercise);
  // A future day simply has no sessions. Never a strength screen's day.
  const day = action.day ? resolveDay(action.day, today) : (screen?.day ?? today);
  if (!day) return fail('Which day was that?');
  const created = env.createdThisTurn;
  const all = (await getCardioForDay(day)).find((g) => g.exercise.id === exercise.id)?.entries ?? [];
  const entries = all.filter((e) => !created?.has(`cardio:${e.id}`));
  if (!entries.length) {
    if (screen) return fail(GYM_TEXT.noSessionOf(exercise.name, day));
    // Away from its screen, batch 1's answer stands, with a chip that opens the machine's screen.
    const href = screenHref('exercise', exercise.id);
    return {
      ok: false,
      say: `${speakableName(exercise.name, 'That machine')} logs cardio sessions, not sets. You can remove a session on its screen.`,
      chip: href ? { id: chipId(), kind: 'open', title: exercise.name, openHref: href } : undefined,
    };
  }
  const at = parseClock(action.time);
  const byTime = (a: CardioEntry, b: CardioEntry) =>
    Math.abs(minuteOfDay(a.timestamp) - (at ?? 0)) - Math.abs(minuteOfDay(b.timestamp) - (at ?? 0)) || newestEntry(a, b);
  const asked: CardioEntry = { ...[...entries].sort(at === null ? newestEntry : byTime)[0] };
  const name = speakableName(exercise.name, 'cardio');

  const confirm: PendingConfirm = {
    kind: 'confirm',
    id: `confirm-${chipId()}`,
    question: deleteCardioQuestion(exercise.name, asked, day, at !== null || all.length > 1),
    askedTurn: 0,
    promptSpokenAt: 0,
    run: async () => {
      // The row as it is at the yes: kept whole for the Undo.
      const snap = await getCardioEntry(asked.id);
      if (!snap) return { ok: false, clearPending: true, say: GYM_TEXT.sessionGone };
      if (!sameCardio(snap, asked)) return { ok: false, clearPending: true, say: GYM_TEXT.sessionChanged };
      if (!(await deleteCardioEntry(snap.id))) return { ok: false, clearPending: true, say: GYM_TEXT.sessionGone };
      return {
        ok: true,
        clearPending: true,
        changed: true,
        say: `Deleted the ${sessionWords(snap)} ${name} session${day === today ? '' : ` from ${dayWord(day)}`}.`,
        chip: {
          id: chipId(),
          kind: 'gym',
          title: `Deleted ${name} session`,
          detail: cardioDetail(asSession(snap), day),
          // The exact row back (same id, time and measures), never a new session; false when that id exists.
          undo: async () => {
            // Deleting a custom machine removes its sessions: its session never comes back without it.
            if (!(await getExercises()).some((e) => e.id === snap.exerciseId)) return false;
            return restoreCardioEntry(snap);
          },
        },
      };
    },
  };
  return { ok: true, pending: confirm };
}

/* ------------------------------------------------------------ rest */

/** Seconds from the action, clamped to the timer's range, with a note when it had to be moved. */
function restLength(action: PlannedAction): { seconds: number; note: string } | null {
  const raw = toSeconds(action.amount, action.unit);
  if (raw == null) return null;
  const seconds = clampRestSeconds(raw);
  const moved = seconds !== Math.round(raw);
  const note = !moved ? '' : seconds === REST_MIN_SECONDS ? ' That is the shortest the timer goes.' : ' That is the longest the timer goes.';
  return { seconds, note };
}

/** Puts back the rest that ran before (if it still has time left), else stops the timer. */
async function restoreRest(before: { endsAt: number; label: string | null } | null): Promise<void> {
  if (before && before.endsAt > Date.now() + 1000) {
    // An open rest timer follows through onRestChange.
    await scheduleRestAlert(before.endsAt, before.label ?? undefined, { askPermission: false });
    return;
  }
  const screen = getExerciseScreen();
  if (screen) screen.stopRest();
  else await cancelRestAlert();
}

async function startRestAction(action: PlannedAction): Promise<ActionOutcome> {
  let seconds: number;
  let note = '';
  if (action.amount != null) {
    const length = restLength(action);
    if (!length) return fail('How long a rest? Say it in seconds or minutes.');
    ({ seconds, note } = length);
  } else {
    seconds = await getRestSeconds();
  }
  const before = activeRest();
  const handle = getExerciseScreen();
  const endsAt = Date.now() + seconds * 1000;
  // Log sets' own timer when it's open (countdown, buzz, quiet notification); else the rest runs in restAlert.
  if (handle) handle.startRest(seconds);
  else void scheduleRestAlert(endsAt, before?.label ?? undefined, { askPermission: false });
  return {
    ok: true,
    say: `Resting for ${durationWords(seconds)}.${note}`,
    chip: {
      id: chipId(),
      kind: 'gym',
      title: `Rest ${clock(seconds)}`,
      detail: 'Rest timer started',
      undo: async () => {
        // Only while it is still this rest (the screen's timer may start it a moment later): one that already ran out
        // or a newer one is left alone, and the controller says so instead of "Undone".
        const now = activeRest();
        if (!now || Math.abs(now.endsAt - endsAt) > 2000) return false;
        await restoreRest(before);
        return true;
      },
    },
  };
}

async function stopRestAction(): Promise<ActionOutcome> {
  const before = activeRest();
  if (!before) return { ok: true, say: "The rest timer isn't running." };
  const handle = getExerciseScreen();
  if (handle) handle.stopRest();
  else await cancelRestAlert();
  return {
    ok: true,
    say: 'Rest stopped.',
    chip: {
      id: chipId(),
      kind: 'gym',
      title: 'Rest stopped',
      detail: before.label ?? undefined,
      undo: async () => {
        // Back on, with the time it had left, unless another rest started since or it would have ended by now.
        if (activeRest() || before.endsAt <= Date.now() + 1000) return false;
        await scheduleRestAlert(before.endsAt, before.label ?? undefined, { askPermission: false });
        return true;
      },
    },
  };
}

function restStatusAction(): ActionOutcome {
  const rest = activeRest();
  if (!rest) return { ok: true, say: "The rest timer isn't running." };
  const left = Math.max(1, Math.ceil((rest.endsAt - Date.now()) / 1000));
  return { ok: true, say: `${durationWords(left)} left${rest.label ? ` before your next set of ${rest.label}` : ''}.` };
}

async function setRestLengthAction(action: PlannedAction): Promise<ActionOutcome> {
  const length = restLength(action);
  if (!length) return fail('How long should the rest be?');
  const { seconds, note } = length;
  const previous = await getRestSeconds();
  await setRestSeconds(seconds);
  return {
    ok: true,
    say: `Default rest set to ${durationWords(seconds)}.${note}`,
    chip: {
      id: chipId(),
      kind: 'settings',
      title: `Default rest ${clock(seconds)}`,
      detail: `Was ${clock(previous)}`,
      undo: async () => {
        // Only while the default is still the length this set: one changed by hand since (the slider on Log sets) stays.
        if ((await getRestSeconds()) !== seconds) return false;
        await setRestSeconds(previous);
        return true;
      },
    },
    changed: true,
  };
}

/* ------------------------------------------------------------ sessions */

const SHORT_DAYS = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
// Names that mean "a workout" rather than a routine, and the ones that ask for an empty one.
const GENERIC_NAMES = new Set(['workout', 'a workout', 'my workout', 'the workout', 'todays workout', 'gym', 'session', 'training', 'lifting', 'today']);
const EMPTY_NAMES = new Set(['empty', 'empty workout', 'an empty workout', 'empty session', 'blank', 'blank workout', 'new workout', 'quick workout', 'freestyle']);

/**
 * A routine as a session plan: its strength exercises in order, its target sets (3 when it has none), and reps from
 * the usual progression (8 with no history; seconds for holds). Cardio stays out: a session only counts sets, so a
 * cardio row would never show as done and "next exercise" would stop on it.
 */
async function routinePlan(routine: Routine, unit: WeightUnit): Promise<PlannedExercise[]> {
  const today = dayKey();
  const list = (await getRoutineExercises(routine)).filter((e) => e.muscleGroup !== 'cardio');
  return Promise.all(
    list.map(async (e) => {
      const last = await getLastSessionFor(e.id, today);
      const sg = last ? suggestNext(last.sets, unit, e.kind) : null;
      const reps = e.kind === 'timed' ? (sg?.seconds ?? 30) : (sg?.reps ?? REP_RANGE.low);
      const target = routine.targetSets[e.id];
      return { exerciseId: e.id, sets: target && target > 0 ? Math.round(target) : 3, reps: Math.max(1, Math.round(reps)) };
    }),
  );
}

type Pick = { routine: Routine } | { label: string } | { error: string };

/** A routine by spoken name. Duplicate names are normal (a split and a template can both have "Push"): one on today's schedule wins. */
async function pickRoutine(name: string, routines: Routine[], today: string): Promise<Pick> {
  if (!routines.length) {
    // No routines: a day of the onboarding split ("start push") is a workout with that name and no plan.
    const labels = [...new Set(suggestSplit(await getPersonal()).days.map((d) => d.label))];
    const m = bestMatch(name, labels, (l) => l);
    if (m.best && m.clear) return { label: m.best };
    return { error: 'There aren\'t any saved routines yet. Say "start an empty workout" to begin one.' };
  }
  const m = bestMatch(name, routines, (r) => r.name);
  if (!m.best) {
    const names = [...new Set(routines.map((r) => r.name))].slice(0, 4);
    return { error: `I couldn't find a routine called ${name}. You have ${allOf(names)}.` };
  }
  const best = m.best;
  const bestName = normalizeSpeech(best.name);
  const same = m.candidates.filter((c) => normalizeSpeech(c.item.name) === bestName).map((c) => c.item);
  const closeNames = new Set(m.candidates.filter((c) => c.score >= m.score - 0.1).map((c) => normalizeSpeech(c.item.name)));
  if (m.clear || closeNames.size === 1) {
    return { routine: same.find((r) => r.days.includes(weekdayOf(today))) ?? best };
  }
  return { error: `Which routine: ${oneOf([...new Set(m.candidates.map((c) => c.item.name))].slice(0, 3))}?` };
}

async function startWorkoutAction(action: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  // startSession() would silently finish a live session, which can't be undone: refuse instead.
  if (await getActiveSession()) return fail("Finish or discard the one that's running first.");
  const today = dayKey();
  const routines = await getRoutines();
  const spoken = action.name ? normalizeSpeech(action.name) : '';
  const wantsEmpty = EMPTY_NAMES.has(spoken);
  let routine: Routine | null = null;
  let name: string | null = null;

  if (action.targetId) {
    const id = idOf(action.targetId, 'routine-');
    routine = routines.find((r) => r.id === id) ?? null;
    if (!routine) return fail("I couldn't find that routine.");
  } else if (action.name && spoken && !wantsEmpty && !GENERIC_NAMES.has(spoken)) {
    const pick = await pickRoutine(action.name, routines, today);
    if ('error' in pick) return fail(pick.error);
    if ('routine' in pick) routine = pick.routine;
    else name = pick.label;
  } else if (!wantsEmpty) {
    // Today's planned day, picked like the Gym widget: the first routine on today's schedule by name; the onboarding
    // split's slot only when no routine has a day at all. A rest day in the plan starts an empty workout.
    const scheduled = routines.filter((r) => r.days.includes(weekdayOf(today)));
    if (scheduled.length) routine = scheduled[0];
    else if (!routines.some((r) => r.days.length)) {
      name = suggestSplit(await getPersonal()).days.find((d) => d.weekday === SHORT_DAYS[weekdayOf(today)])?.label ?? null;
    }
  }

  const planned = routine ? await routinePlan(routine, env.unit) : [];
  if (routine) name = routine.name;
  const session = await startSession(name, planned);
  void updateGymWidget();
  const title = name ?? 'Workout';
  const first = planned.length ? (await getExercises()).find((e) => e.id === planned[0].exerciseId)?.name : undefined;
  return {
    ok: true,
    say: `${title} started.${first ? ` First up: ${first}.` : ''}`,
    chip: {
      id: chipId(),
      kind: 'gym',
      title: `Started ${title}`,
      detail: planned.length ? plural(planned.length, 'exercise') : 'Empty workout',
      // Exact because a live session was refused above: this removes only the session row it created. Only while that
      // workout is still running with nothing logged in it: once it was finished by hand or a set went in (warm-ups
      // too), the session's name, plan and summary stay, and the controller says it was left.
      undo: async () => {
        const now = await getSession(session.id);
        if (!now || now.endTs != null) return false;
        const sinceStart = (await getWorkoutForDay(now.day)).some((g) => g.sets.some((s) => s.timestamp >= now.startTs));
        if (sinceStart) return false;
        await discardSession(session.id);
        void updateGymWidget();
        return true;
      },
      openHref: APP_ROUTES.session,
    },
    navigate: APP_ROUTES.session,
    changed: true,
  };
}

async function nextExerciseAction(env: ActionEnv): Promise<ActionOutcome> {
  const live = await getActiveSession();
  if (!live) return fail("There isn't a workout running. Start one first.");
  if (!live.planned.length) return fail("This workout doesn't have a plan. Tell me which exercise to open.");
  const [groups, all] = await Promise.all([getWorkoutForDay(live.day), getExercises()]);
  const byId = new Map(all.map((e) => [e.id, e]));
  // Done = working sets since the session started, the way the session screen ticks them off.
  const done = (id: number) =>
    groups.find((g) => g.exercise.id === id)?.sets.filter((s) => s.timestamp >= live.startTs && s.setType !== 'warmup').length ?? 0;
  const plan = live.planned.filter((p) => byId.has(p.exerciseId));
  // From the exercise open now, the next one with sets left (wrapping round), the open one last.
  const handle = getExerciseScreen();
  const at = handle ? plan.findIndex((p) => p.exerciseId === handle.exerciseId) : -1;
  const order = at >= 0 ? [...plan.slice(at + 1), ...plan.slice(0, at), plan[at]] : plan;
  const next = order.find((p) => done(p.exerciseId) < p.sets);
  const exercise = next ? byId.get(next.exerciseId) : undefined;
  if (!next || !exercise) return { ok: true, say: 'Every planned set is in. Say finish my workout when you want the summary.' };
  const setNo = done(next.exerciseId) + 1;
  const target = `${next.reps} ${exercise.kind === 'timed' ? 'seconds' : 'reps'}`;
  if (at >= 0 && next === plan[at]) {
    return { ok: true, say: `${exercise.name} is the last one with sets left: set ${setNo} of ${next.sets}, ${target}.` };
  }
  const href = screenHref('exercise', exercise.id);
  if (!href) return fail("I couldn't open that exercise.");
  // Sessions log to today, whatever day the Gym tab was showing (as the session screen does before opening one).
  env.setDay(dayKey());
  return {
    ok: true,
    say: `Next: ${exercise.name}, set ${setNo} of ${next.sets}, ${target}.`,
    chip: { id: chipId(), kind: 'open', title: exercise.name, detail: `Set ${setNo} of ${next.sets}`, openHref: href },
    navigate: href,
  };
}

async function finishWorkoutAction(): Promise<ActionOutcome> {
  const live = await getActiveSession();
  if (!live) return fail("There isn't a workout running.");
  await finishSession(live.id);
  void updateGymWidget();
  // Re-read for the real end time; the summary counts working sets only (warm-ups never count).
  const session = (await getSession(live.id)) ?? live;
  const sum = await sessionSummary(session);
  const title = session.name ?? 'Workout';
  const bests = sum.prs ? `, ${plural(sum.prs, 'new best')}` : '';
  const say = sum.workSets
    ? `${title} finished: ${plural(sum.minutes, 'minute')}, ${plural(sum.workSets, 'set')}${bests}.`
    : `${title} finished after ${plural(sum.minutes, 'minute')}, without any sets logged.`;
  return {
    ok: true,
    say,
    chip: {
      id: chipId(),
      kind: 'gym',
      title: `Finished ${title}`,
      detail: `${sum.minutes} min · ${plural(sum.workSets, 'set')}${sum.prs ? ` · ${sum.prs} PR${sum.prs === 1 ? '' : 's'}` : ''}`,
      // Live again only while no other session is (reopenSession checks); otherwise it stays finished, and resolving
      // false lets the controller say so instead of "Undone".
      undo: async () => {
        const reopened = await reopenSession(live.id);
        if (reopened) void updateGymWidget();
        return reopened;
      },
    },
    // This workout's summary, as the session screen's own Finish shows it (not the empty "Start a workout" view).
    navigate: sessionSummaryHref(live.id) ?? APP_ROUTES.session,
    changed: true,
  };
}

/**
 * Asks before discarding the running workout, as the session screen's own Stop does: the session row goes, every set
 * logged in it stays in the log. The Undo puts the same row back (same id, notes included), live again, while no other
 * workout is running, so the start chip's Undo and the session summary link still mean this workout.
 */
async function discardWorkoutAction(): Promise<ActionOutcome> {
  const live = await getActiveSession();
  if (!live) return fail("There isn't a workout running.");
  const row = await getSessionRow(live.id);
  if (!row) return fail("There isn't a workout running.");
  const what = workoutWords(live.name);
  const mins = Math.round((Date.now() - live.startTs) / 60_000);
  const confirm: PendingConfirm = {
    kind: 'confirm',
    id: `confirm-${chipId()}`,
    question: discardQuestion(live.name, mins),
    askedTurn: 0,
    promptSpokenAt: 0,
    run: async () => {
      const cur = await getSessionRow(row.id);
      if (!cur) return { ok: false, clearPending: true, say: GYM_TEXT.workoutGone };
      if (cur.end_ts != null) return { ok: false, clearPending: true, say: GYM_TEXT.workoutEnded };
      // The sets logged since it started, warm-ups included: they all stay.
      const kept = (await getWorkoutForDay(cur.day)).reduce((sum, g) => sum + g.sets.filter((s) => s.timestamp >= cur.start_ts).length, 0);
      const snap: SessionRow = { ...cur };
      await discardSession(cur.id);
      void updateGymWidget();
      return {
        ok: true,
        clearPending: true,
        changed: true,
        say: `Discarded ${what}. The sets you logged stay in your log.`,
        chip: {
          id: chipId(),
          kind: 'gym',
          title: `Discarded ${live.name || 'workout'}`,
          detail: `Started ${clockOf(cur.start_ts)} · ${plural(kept, 'set')} kept`,
          undo: async () => {
            if (!(await restoreSession(snap))) return false;
            void updateGymWidget();
            return true;
          },
        },
      };
    },
  };
  return { ok: true, pending: confirm };
}

/* ------------------------------------------------------------ routines and custom exercises (batch 2) */

const WEEKDAY_FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** A routine's days in words: "Monday and Thursday", "weekdays", "every day", or "" for none. */
function routineDaysWords(days: readonly number[]): string {
  const key = [...days].sort((x, y) => x - y).join(',');
  if (key === '1,2,3,4,5,6,7') return 'every day';
  if (key === '1,2,3,4,5') return 'weekdays';
  if (key === '6,7') return 'weekends';
  return listWords([...days].sort((x, y) => x - y).map((d) => WEEKDAY_FULL[d - 1]).filter(Boolean));
}

/** A name as said, with its first letter up ("arms" -> "Arms"), capped. */
const titleOf = (raw: string) => {
  const t = raw.replace(/\s+/g, ' ').trim().slice(0, 60);
  return t ? t[0].toUpperCase() + t.slice(1) : t;
};

const sameRoutine = (r: Routine, name: string, days: readonly number[], ids: readonly number[], targets: Record<number, number>) =>
  r.name === name && r.days.join(',') === days.join(',') && r.exerciseIds.join(',') === ids.join(',') && JSON.stringify(r.targetSets) === JSON.stringify(targets);

async function routineNow(id: number): Promise<Routine | null> {
  return (await getRoutines()).find((r) => r.id === id) ?? null;
}

/** The routine a request names: its routine- id, else a clear match on its name. */
async function routineFor(action: PlannedAction): Promise<{ routine: Routine } | { outcome: ActionOutcome }> {
  const routines = await getRoutines();
  const id = idOf(action.targetId, 'routine-');
  if (id !== null) {
    const hit = routines.find((r) => r.id === id);
    return hit ? { routine: hit } : { outcome: fail(GYM_TEXT.routineGone) };
  }
  if (!action.name) return { outcome: fail(GYM_TEXT.routineWhich) };
  if (!routines.length) return { outcome: fail(GYM_TEXT.noRoutines) };
  const m = bestMatch(action.name, routines, (r) => r.name);
  if (m.clear && m.best) return { routine: m.best };
  if (m.candidates.length > 1) {
    return { outcome: fail(`Which routine: ${listWords(m.candidates.slice(0, 3).map((c) => speakableName(c.item.name, 'that one')), 'or')}?`) };
  }
  return { outcome: fail(`I can't find a routine called ${speakableName(action.name, 'that')}.`) };
}

/**
 * Exercise names as said ("face pulls and curls"), each matched to one exercise; any that aren't found are named back.
 * `exact`: by their words only, never by sound (taking exercises out of a routine).
 */
async function exercisesNamed(text: string, exact = false): Promise<{ exercises: Exercise[] } | { outcome: ActionOutcome }> {
  const all = await getExercises();
  const names = text
    .split(/,|;|\band\b|\bplus\b|\n/i)
    .map((x) => x.trim())
    .filter(Boolean)
    .slice(0, 15);
  const out: Exercise[] = [];
  const missing: string[] = [];
  for (const n of names) {
    const m = bestMatch(n, all, (e) => e.name);
    const hit = m.clear && m.best ? m.best : exact ? null : hearExercise(n, all, (e) => e.name).sure;
    if (hit) {
      if (!out.some((e) => e.id === hit.id)) out.push(hit);
      continue;
    }
    if (m.candidates.length > 1) {
      return { outcome: fail(`Which ${speakableName(n, 'exercise')}: ${listWords(m.candidates.slice(0, 3).map((c) => speakableName(c.item.name, 'that one')), 'or')}?`) };
    }
    missing.push(speakableName(n, 'that'));
  }
  if (missing.length) {
    return { outcome: fail(`I can't find ${listWords(missing)} in your exercises. You can make ${missing.length === 1 ? 'it a custom exercise' : 'them custom exercises'}.`) };
  }
  if (!out.length) return { outcome: fail(GYM_TEXT.routineExercisesSay) };
  return { exercises: out };
}

function routineChip(title: string, detail: string, undo: () => Promise<boolean>) {
  return { id: chipId(), kind: 'gym' as const, title, detail, undo };
}

/** edit_routine create: a new routine from exercises said, on the days said; Undo deletes it while unchanged. */
async function createRoutineAction(action: PlannedAction): Promise<ActionOutcome> {
  const name = titleOf(action.name ?? '');
  if (!name) return fail(GYM_TEXT.routineWhich);
  const routines = await getRoutines();
  if (routines.some((r) => normalizeSpeech(r.name) === normalizeSpeech(name))) return fail(`You already have a routine called ${speakableName(name, 'that')}.`);
  let ids: number[] = [];
  if (action.text) {
    const named = await exercisesNamed(action.text);
    if ('outcome' in named) return named.outcome;
    ids = named.exercises.map((e) => e.id);
  }
  const parsed = action.days != null ? parseWeekdays(action.days) : null;
  const days = parsed === null ? [] : parsed.length ? parsed : [1, 2, 3, 4, 5, 6, 7];
  const id = await saveRoutine(name, days, ids, {}, false);
  void updateGymWidget();
  const spoken = speakableName(name, 'new');
  const parts = [ids.length ? `with ${plural(ids.length, 'exercise')}` : 'with no exercises yet', days.length ? `on ${routineDaysWords(days)}` : ''].filter(Boolean);
  return {
    ok: true,
    changed: true,
    say: `Made a routine called ${spoken}, ${parts.join(', ')}.`,
    chip: routineChip(`New routine ${name}`, [plural(ids.length, 'exercise'), days.length ? routineDaysWords(days) : 'any day'].join(' · '), async () => {
      const cur = await routineNow(id);
      if (!cur || !sameRoutine(cur, name, days, ids, {})) return false;
      await deleteRoutine(id);
      void updateGymWidget();
      return true;
    }),
  };
}

/** edit_routine split: Routines' "Use this split" for that many days a week; Undo deletes the routines it made, unchanged. */
async function applySplitAction(action: PlannedAction): Promise<ActionOutcome> {
  const split = SPLIT_TEMPLATES.find((t) => t.daysPerWeek === action.amount);
  if (!split) return fail(GYM_TEXT.splitDays);
  const made: { id: number; name: string; days: number[]; ids: number[] }[] = [];
  for (const t of split.routines) {
    const ids = await findExerciseIdsByName(t.exercises);
    if (!ids.length) continue;
    const id = await saveRoutine(t.name, [t.dayOfWeek], ids, {}, true);
    made.push({ id, name: t.name, days: [t.dayOfWeek], ids });
  }
  if (!made.length) return fail(GYM_TEXT.splitFailed);
  void updateGymWidget();
  const where = made.map((m) => `${speakableName(m.name, 'a routine')} on ${WEEKDAY_FULL[m.days[0] - 1]}`);
  return {
    ok: true,
    changed: true,
    say: `Set up a ${split.daysPerWeek}-day split: ${listWords(where)}.`,
    chip: routineChip(`${split.daysPerWeek}-day split`, made.map((m) => m.name).join(', '), async () => {
      const now = await getRoutines();
      if (!made.every((m) => now.some((r) => r.id === m.id && sameRoutine(r, m.name, m.days, m.ids, {})))) return false;
      for (const m of made) await deleteRoutine(m.id);
      void updateGymWidget();
      return true;
    }),
  };
}

const COUNT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const countWord = (n: number) => COUNT_WORDS[n] ?? String(n);
const daysAWeek = (n: number) => `${countWord(n)} ${n === 1 ? 'day' : 'days'} a week`;

/**
 * A lean bulk program's name as it is said: its label without the "×4" and the symbols ("Upper / Lower ×4" -> "Upper
 * Lower", "Glutes & legs focus ×4" -> "Glutes and legs focus"). Speech reads "×" as "for".
 */
export function programName(p: LeanBulkProgram): string {
  const plain = p.label
    .replace(/\s*×\s*\d+/g, ' ')
    .replace(/&/g, ' and ')
    .replace(/[/+—–·]/g, ' ')
    .replace(/([a-z])-([a-z])/gi, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
  return speakableName(plain, 'lean bulk');
}

// Said around a program's name without naming it ("the four day lean bulk program").
const PROGRAM_FILLER = new Set([
  'lean', 'bulk', 'bulking', 'program', 'programme', 'programs', 'plan', 'routine', 'routines', 'workout', 'workouts', 'the', 'my',
  'a', 'an', 'one', 'that', 'this', 'day', 'days', 'week', 'weeks', 'weekly', 'per', 'time', 'times', 'x', 'add', 'please',
]);

/** A spoken program name split into its words and the days a week said with it ("full body three days" -> full body, 3). */
function programQuery(name: string): { text: string; days: number | null } {
  let t = ` ${normalizeSpeech(name)} `
    .replace(/\bppl\b/g, ' push pull legs ')
    .replace(/\bbro\b/g, ' body part ')
    .replace(/\b(\d)\s*x\b/g, ' $1 ')
    .replace(/\bx\s*(\d)\b/g, ' $1 ')
    .replace(/\btwice\b/g, ' 2 ')
    .replace(/\bthrice\b/g, ' 3 ');
  COUNT_WORDS.forEach((w, n) => {
    if (n >= 2 && n <= 7) t = t.replace(new RegExp(`\\b${w}\\b`, 'g'), ` ${n} `);
  });
  const said = t.match(/\b([2-7])\b/);
  const words = t.split(' ').filter((w) => w && !/^\d+$/.test(w) && !PROGRAM_FILLER.has(w));
  return { text: words.join(' '), days: said ? Number(said[1]) : null };
}

/** "Which Full body program: two or three days a week?", or the names (with their days where two share one). */
function whichProgram(list: LeanBulkProgram[]): string {
  const names = list.map(programName);
  if (names.every((n) => n === names[0])) {
    return `Which ${names[0]} program: ${listWords(list.map((p) => countWord(p.daysPerWeek)), 'or')} days a week?`;
  }
  const said = list.map((p, i) => (names.filter((n) => n === names[i]).length > 1 ? `${names[i]} ${daysAWeek(p.daysPerWeek)}` : names[i]));
  return `Which program: ${listWords(said, 'or')}?`;
}

/** The program a request names: its lb- id, else its name (and the days a week said with it). */
function pickProgram(action: PlannedAction): { program: LeanBulkProgram } | { say: string } {
  if (action.targetId) {
    const hit = LEAN_BULK_PROGRAMS.find((p) => p.id === action.targetId);
    if (hit) return { program: hit };
  }
  if (!action.name) return { say: GYM_TEXT.programWhich };
  const { text, days } = programQuery(action.name);
  const withDays = days === null ? [] : LEAN_BULK_PROGRAMS.filter((p) => p.daysPerWeek === days);
  if (!text) {
    if (withDays.length === 1) return { program: withDays[0] };
    return { say: withDays.length ? whichProgram(withDays.slice(0, 5)) : GYM_TEXT.programWhich };
  }
  // The days said narrow the match; a name they don't fit ("push pull legs twice": ×2) is matched on its own.
  for (const pool of withDays.length ? [withDays, LEAN_BULK_PROGRAMS] : [LEAN_BULK_PROGRAMS]) {
    const m = bestMatch(text, pool, programName);
    if (!m.best || m.score < 0.6) continue;
    const close = m.candidates.filter((c) => c.score >= m.score - 0.1).map((c) => c.item);
    return close.length === 1 ? { program: close[0] } : { say: whichProgram(close) };
  }
  return { say: `I can't find a lean bulk program called ${speakableName(action.name, 'that')}.` };
}

/**
 * edit_routine program (batch 3): the Lean bulk screen's "Add to my routines" (addProgramToRoutines: days already in
 * the list by name are skipped). Undo deletes exactly the routines it added, and only while every one is unchanged.
 */
async function addProgramAction(action: PlannedAction): Promise<ActionOutcome> {
  const picked = pickProgram(action);
  if ('say' in picked) return fail(picked.say);
  const program = picked.program;
  const name = programName(program);
  const had = new Set((await getRoutines()).map((r) => r.name));
  const already = program.days.filter((d) => had.has(d.name)).length;
  const ids = await addProgramToRoutines(program);
  if (!ids.length) return already ? { ok: true, say: GYM_TEXT.programThere } : fail(GYM_TEXT.programFailed);
  void updateGymWidget();
  // The rows as saved, for the Undo's "unchanged" check.
  const saved = await getRoutines();
  const made = ids.map((id) => saved.find((r) => r.id === id)).filter((r): r is Routine => !!r);
  const n = ids.length;
  const rest = !already ? '' : already === 1 ? ' One of its routines was already in your list.' : ` ${already} of its routines were already in your list.`;
  return {
    ok: true,
    changed: true,
    say: `Added the ${name} lean bulk program, ${daysAWeek(program.daysPerWeek)}: ${plural(n, 'routine')}.${rest}`,
    chip: routineChip(`${name} program`, [plural(n, 'routine'), made.map((r) => r.name.replace(/^Lean Bulk · /, '')).join(', ')].join(' · '), async () => {
      const now = await getRoutines();
      const unchanged = (m: Routine) => now.some((r) => r.id === m.id && sameRoutine(r, m.name, m.days, m.exerciseIds, m.targetSets));
      if (made.length !== n || !made.every(unchanged)) return false;
      for (const m of made) await deleteRoutine(m.id);
      void updateGymWidget();
      return true;
    }),
  };
}

/** edit_routine delete: asks first; Undo puts back the same row (id, days, exercises, targets). Logged sets never change. */
function deleteRoutineConfirm(r: Routine): ActionOutcome {
  const asked = { ...r, days: [...r.days], exerciseIds: [...r.exerciseIds], targetSets: { ...r.targetSets } };
  const name = speakableName(r.name, 'that');
  const confirm: PendingConfirm = {
    kind: 'confirm',
    id: `confirm-${chipId()}`,
    question: `Delete the ${name} routine? Your logged sets stay.`,
    askedTurn: 0,
    promptSpokenAt: 0,
    run: async () => {
      const cur = await routineNow(asked.id);
      const snap = await getRoutineRow(asked.id);
      if (!cur || !snap) return { ok: false, clearPending: true, say: GYM_TEXT.routineGone };
      if (!sameRoutine(cur, asked.name, asked.days, asked.exerciseIds, asked.targetSets)) return { ok: false, clearPending: true, say: GYM_TEXT.routineChanged };
      await deleteRoutine(asked.id);
      void updateGymWidget();
      return {
        ok: true,
        clearPending: true,
        changed: true,
        say: `Deleted the ${name} routine.`,
        chip: routineChip(`Deleted ${asked.name}`, [plural(asked.exerciseIds.length, 'exercise'), asked.days.length ? routineDaysWords(asked.days) : 'any day'].join(' · '), async () => {
          if (!(await restoreRoutineRow(snap))) return false;
          void updateGymWidget();
          return true;
        }),
      };
    },
  };
  return { ok: true, pending: confirm };
}

/** edit_routine: create, split, a lean bulk program, delete, or change a routine's exercises or days (at once, read back, with Undo). */
async function editRoutineAction(action: PlannedAction): Promise<ActionOutcome> {
  if (action.option === 'program') return addProgramAction(action);
  if (action.option === 'create') return createRoutineAction(action);
  if (action.option === 'split') return applySplitAction(action);
  const found = await routineFor(action);
  if ('outcome' in found) return found.outcome;
  const r = found.routine;
  if (action.option === 'delete') return deleteRoutineConfirm(r);
  const name = speakableName(r.name, 'that routine');
  let days = [...r.days];
  let ids = [...r.exerciseIds];
  let targets = { ...r.targetSets };
  let say: string;
  let title: string;
  if (action.option === 'add_exercise' || action.option === 'remove_exercise') {
    const named = await exercisesNamed(action.text ?? '', action.option === 'remove_exercise');
    if ('outcome' in named) return named.outcome;
    const ex = named.exercises;
    const spoken = (list: Exercise[]) => listWords(list.map((e) => speakableName(e.name, 'that one')));
    if (action.option === 'add_exercise') {
      const fresh = ex.filter((e) => !ids.includes(e.id));
      if (!fresh.length) return { ok: true, say: `${spoken(ex)} ${ex.length === 1 ? 'is' : 'are'} already in ${name}.` };
      ids = [...ids, ...fresh.map((e) => e.id)];
      say = `Added ${spoken(fresh)} to ${name}.`;
      title = `${r.name} +${fresh.length}`;
    } else {
      const inIt = ex.filter((e) => ids.includes(e.id));
      if (!inIt.length) return fail(`${spoken(ex)} ${ex.length === 1 ? "isn't" : "aren't"} in ${name}.`);
      ids = ids.filter((id) => !inIt.some((e) => e.id === id));
      targets = Object.fromEntries(Object.entries(targets).filter(([k]) => ids.includes(Number(k))));
      say = `Took ${spoken(inIt)} out of ${name}.`;
      title = `${r.name} −${inIt.length}`;
    }
  } else {
    const parsed = parseWeekdays(action.days ?? '');
    if (parsed === null) return fail(GYM_TEXT.routineDaysSay);
    const list = parsed.length ? parsed : [1, 2, 3, 4, 5, 6, 7];
    if (action.option === 'add_days') days = [...new Set([...days, ...list])].sort((x, y) => x - y);
    else if (action.option === 'remove_days') days = days.filter((d) => !list.includes(d));
    else days = [...list].sort((x, y) => x - y);
    if (days.join(',') === r.days.join(',')) {
      return { ok: true, say: days.length ? `${name} is already on ${routineDaysWords(days)}.` : `${name} isn't on any day already.` };
    }
    say = days.length ? `${name} is now on ${routineDaysWords(days)}.` : `${name} isn't on any day now, so you start it when you like.`;
    title = `${r.name}: ${days.length ? routineDaysWords(days) : 'any day'}`;
  }
  const before = { days: [...r.days], ids: [...r.exerciseIds], targets: { ...r.targetSets } };
  await updateRoutine(r.id, r.name, days, ids, targets);
  void updateGymWidget();
  return {
    ok: true,
    changed: true,
    say,
    chip: routineChip(title, [plural(ids.length, 'exercise'), days.length ? routineDaysWords(days) : 'any day'].join(' · '), async () => {
      const cur = await routineNow(r.id);
      if (!cur || !sameRoutine(cur, r.name, days, ids, targets)) return false;
      await updateRoutine(r.id, r.name, before.days, before.ids, before.targets);
      void updateGymWidget();
      return true;
    }),
  };
}

const KIND_WORDS: Record<ExerciseKind, string> = { weight: 'weight and reps', bodyweight: 'bodyweight', assisted: 'assisted', timed: 'timed hold' };

/**
 * The part of what they said that names the new exercise ("add a bodyweight exercise called pistol squat"), so the
 * words of another request in the same breath ("…and start a 90 seconds rest") never decide how it is measured.
 */
export function clauseNaming(name: string, heard: string): string {
  const first = normalizeSpeech(name).split(' ')[0];
  if (!first) return '';
  const clauses = normalizeSpeech(heard.replace(/[,.;!?]/g, ' | ')).split(/\s*\|\s*|\s+(?:and|then|also|plus)\s+/);
  return clauses.find((c) => c.split(' ').includes(first)) ?? '';
}

/**
 * create_exercise: the Gym picker's "Add your own", with the equipment and how it is measured read from their words
 * (default machine, weight and reps, as the form starts). An exercise that already exists is said, never added or
 * undone; the Undo removes the new one only while no set uses it (deleteCustomExercise also deletes its sets).
 */
async function createExerciseAction(action: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  const name = titleOf(action.name ?? '');
  if (!name) return fail(GYM_TEXT.exerciseFailed);
  const group = (action.option as MuscleGroup | null) ?? null;
  const all = await getExercises();
  const existing = all.find((e) => normalizeSpeech(e.name) === normalizeSpeech(name));
  if (existing) return { ok: true, say: `You already have ${speakableName(existing.name, 'that exercise')}.` };
  if (!group) return fail(GYM_TEXT.exerciseGroup);
  const words = normalizeSpeech(`${action.name ?? ''} ${clauseNaming(action.name ?? '', env.heard ?? '')}`);
  const equipment: Equipment = /\bsmith\b/.test(words)
    ? 'smith'
    : /\bcables?\b/.test(words)
      ? 'cable'
      : /\bbarbell\b/.test(words)
        ? 'barbell'
        : /\bdumbbells?\b/.test(words)
          ? 'dumbbell'
          : /\b(bodyweight|body weight)\b/.test(words)
            ? 'bodyweight'
            : 'machine';
  const kind: ExerciseKind =
    group === 'cardio'
      ? 'weight'
      : /\bassisted\b/.test(words)
        ? 'assisted'
        : /\b(timed|hold|holds|seconds)\b/.test(words)
          ? 'timed'
          : /\b(bodyweight|body weight)\b/.test(words)
            ? 'bodyweight'
            : 'weight';
  await addCustomExercise(name, group, equipment, kind);
  const made = (await getExercises()).find((e) => e.isCustom && normalizeSpeech(e.name) === normalizeSpeech(name));
  if (!made) return fail(GYM_TEXT.exerciseFailed);
  const how = [MUSCLE_LABEL[group].toLowerCase(), EQUIPMENT_LABEL[equipment].toLowerCase(), kind !== 'weight' ? KIND_WORDS[kind] : ''].filter(Boolean).join(', ');
  return {
    ok: true,
    changed: true,
    say: `Added ${speakableName(name, 'it')} to your exercises: ${how}.`,
    chip: {
      id: chipId(),
      kind: 'gym',
      title: `New exercise ${name}`,
      detail: how,
      undo: async () => {
        if (await exerciseInUse(made.id)) return false;
        await deleteCustomExercise(made.id);
        return true;
      },
    },
  };
}

/** The session screen's "Plan it with AI" lengths. */
const PLAN_MINUTES = [30, 45, 60, 75, 90];

/**
 * plan_workout: the session screen's "Plan it with AI" (planWorkout: real exercise ids only), read back and started
 * only on a yes, refused while a workout runs (as start_workout is). Its Undo is start_workout's.
 */
async function planWorkoutAction(action: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  if (await getActiveSession()) return fail("Finish or discard the one that's running first.");
  const focus = (action.option as PlanFocus | null) ?? 'auto';
  let minutes = 45;
  if (action.amount !== null) {
    const asked = action.unit === 'h' ? action.amount * 60 : action.amount;
    minutes = PLAN_MINUTES.reduce((best, x) => (Math.abs(x - asked) < Math.abs(best - asked) ? x : best), 45);
  }
  let plan: Awaited<ReturnType<typeof planWorkout>>;
  try {
    plan = await planWorkout(focus, minutes, env.signal);
  } catch (e) {
    // The key, quota and time-limit messages the planner uses (spokenError), never a bare "couldn't".
    const err = spokenError(e);
    return { ok: false, say: err.say, fatal: err.fatal, chip: err.openKeys ? { id: chipId(), kind: 'open', title: 'Set up AI key', openHref: APP_ROUTES.keys } : undefined };
  }
  if (env.signal?.aborted) return fail(GYM_TEXT.planGone);
  const all = await getExercises();
  const names = plan.planned.map((p) => all.find((e) => e.id === p.exerciseId)?.name).filter((n): n is string => !!n);
  const spoken = names.slice(0, 5).map((n) => speakableName(n, 'an exercise'));
  const list = names.length > 5 ? listWords([...spoken, `${names.length - 5} more`]) : listWords(spoken);
  const title = plan.name || 'Workout';
  const confirm: PendingConfirm = {
    kind: 'confirm',
    id: `confirm-${chipId()}`,
    question: `I planned ${speakableName(title, 'a workout')}, about ${minutes} minutes: ${list}. Start it now?`,
    askedTurn: 0,
    promptSpokenAt: 0,
    run: async () => {
      if (await getActiveSession()) return { ok: false, clearPending: true, say: GYM_TEXT.planBusy };
      const session = await startSession(title, plan.planned);
      void updateGymWidget();
      return {
        ok: true,
        clearPending: true,
        changed: true,
        say: `${speakableName(title, 'Your workout')} started.${names[0] ? ` First up: ${speakableName(names[0], 'the first exercise')}.` : ''}`,
        chip: {
          id: chipId(),
          kind: 'gym',
          title: `Started ${title}`,
          detail: `${plural(plan.planned.length, 'exercise')} · planned with AI`,
          // start_workout's Undo: only while it runs with nothing logged in it.
          undo: async () => {
            const now = await getSession(session.id);
            if (!now || now.endTs != null) return false;
            const sinceStart = (await getWorkoutForDay(now.day)).some((g) => g.sets.some((s) => s.timestamp >= now.startTs));
            if (sinceStart) return false;
            await discardSession(session.id);
            void updateGymWidget();
            return true;
          },
          openHref: APP_ROUTES.session,
        },
        navigate: APP_ROUTES.session,
      };
    },
  };
  return { ok: true, pending: confirm };
}

/* ------------------------------------------------------------ plates (batch 3) */

/** A weight in the unit it was said in, never converted: "100 kilos", "225 pounds", "102.5 kilos". */
function amountWords(n: number, unit: WeightUnit): string {
  const s = fmt(n, 2);
  return unit === 'kg' ? `${s} ${n === 1 ? 'kilo' : 'kilos'}` : `${s} ${n === 1 ? 'pound' : 'pounds'}`;
}

/** "a" or "an" before a number as it is read ("an 8", "an 18", "a 20"). */
const article = (num: string) => (/^8|^1[18](?:\.|$)/.test(num) ? 'an' : 'a');

/** One side's plates, heaviest first, equal ones grouped: "two 25 kilo plates and a 10 kilo plate". */
export function plateWords(plates: readonly number[], unit: WeightUnit): string {
  const groups: { weight: number; count: number }[] = [];
  for (const p of plates) {
    const g = groups.find((x) => x.weight === p);
    if (g) g.count += 1;
    else groups.push({ weight: p, count: 1 });
  }
  const u = unit === 'kg' ? 'kilo' : 'pound';
  return listWords(
    groups.map(({ weight, count }) => {
      const w = fmt(weight, 2);
      return count === 1 ? `${article(w)} ${w} ${u} plate` : `${countWord(count)} ${w} ${u} plates`;
    }),
  );
}

/**
 * The plates action's answer, from workout.ts's platesPerSide (never the model's arithmetic), in the unit said: "For 140
 * kilos on a 20 kilo bar, put two 25 kilo plates and a 10 kilo plate on each side." A total the plates can't make gives
 * the closest one below it.
 */
export function platesAnswer(total: number, unit: WeightUnit, bar: number): string {
  const said = amountWords(total, unit);
  if (total < bar) return `${said} is less than the bar, which is ${amountWords(bar, unit)}.`;
  if (total === bar) return `${said} is the bar on its own.`;
  const b = fmt(bar, 2);
  const onBar = `on ${article(b)} ${b} ${unit === 'kg' ? 'kilo' : 'pound'} bar`;
  const { plates, rest } = platesPerSide(total, unit, bar);
  if (!plates.length) return `The closest to ${said} is the bar on its own, ${amountWords(bar, unit)}.`;
  if (rest > 0) {
    const closest = Math.round((total - rest) * 100) / 100;
    return `The closest to ${said} ${onBar} is ${amountWords(closest, unit)}: put ${plateWords(plates, unit)} on each side.`;
  }
  return `For ${said} ${onBar}, put ${plateWords(plates, unit)} on each side.`;
}

/**
 * plates: what goes on each side for a total (the unit said, else theirs) and a bar (the one said, in the same unit,
 * else the standard one). normalisePlan keeps amount2 only when a bar was said: null or -1 otherwise.
 */
function platesAction(action: PlannedAction, env: ActionEnv): ActionOutcome {
  const total = action.amount;
  if (total === null || !Number.isFinite(total) || total <= 0) return fail(GYM_TEXT.platesTotal);
  const unit: WeightUnit = action.unit === 'kg' || action.unit === 'lb' ? action.unit : env.unit;
  const said = action.amount2;
  const bar = said !== null && Number.isFinite(said) && said > 0 ? said : BAR[unit];
  // A question only: nothing is saved, so there is no chip and no Undo.
  return { ok: true, say: platesAnswer(total, unit, bar) };
}

/* ------------------------------------------------------------ module */

/** Carries out one gym action (assistantActions.executeAction forwards GYM_ACTION_TYPES here). Never throws. */
export async function executeGymAction(action: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  try {
    switch (action.type) {
      case 'start_workout':
        return await startWorkoutAction(action, env);
      case 'log_set':
        return await logSetAction(action, env);
      case 'repeat_set':
        return await repeatSetAction(action, env);
      case 'start_rest':
        return await startRestAction(action);
      case 'stop_rest':
        return await stopRestAction();
      case 'rest_status':
        return restStatusAction();
      case 'next_exercise':
        return await nextExerciseAction(env);
      case 'finish_workout':
        return await finishWorkoutAction();
      case 'discard_workout':
        return await discardWorkoutAction();
      case 'delete_set':
        return await deleteSetAction(action, env);
      case 'log_cardio':
        return await logCardioAction(action, env);
      case 'set_rest_length':
        return await setRestLengthAction(action);
      case 'edit_routine':
        return await editRoutineAction(action);
      case 'create_exercise':
        return await createExerciseAction(action, env);
      case 'plan_workout':
        return await planWorkoutAction(action, env);
      case 'plates':
        return platesAction(action, env);
      default:
        return fail("That isn't a gym action.");
    }
  } catch {
    return fail("I couldn't do that just now.");
  }
}

/** Warms the exercise and routine reads when the sheet opens, so the first gym action answers quickly. Never throws. */
export async function prepareGym(): Promise<void> {
  try {
    await Promise.all([getExercises(), getRoutines()]);
  } catch {
    // Only a warm-up: every action reads again when it runs.
  }
}

export const gymActionsModule = { executeGymAction, prepareGym } satisfies GymActionsModule;
