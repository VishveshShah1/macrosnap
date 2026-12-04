import { structured } from './ai';
import { getPersonal, personalContext } from './personal';
import { appDb, estimate1RM, getExercises, getProfile, getWeights, toSet, type SetRow } from './db';
import { addDays, dayKey } from './day';
import { MUSCLE_LABEL, type ExerciseKind, type MuscleGroup } from './exercises';
import { bestOf, formatDuration, setLabel } from './setFormat';
import { barStep, kgToUnit, unitToKg, type WeightUnit } from './units';
import type { Exercise, WorkoutSet } from './types';

/**
 * Workout features beyond logging sets: live sessions, auto progression,
 * plate maths, muscle recovery, ranks, XP and badges, and AI-planned sessions.
 * Warm-up sets never count toward volume, PRs, ranks or XP.
 */

/* ------------------------------------------------------------- sessions */

export interface PlannedExercise {
  exerciseId: number;
  sets: number;
  reps: number;
  note?: string;
}

export interface WorkoutSession {
  id: number;
  day: string;
  startTs: number;
  endTs: number | null;
  name: string | null;
  planned: PlannedExercise[];
}

/** A workout_sessions row as stored (toSession drops `notes`). */
export interface SessionRow {
  id: number;
  day: string;
  start_ts: number;
  end_ts: number | null;
  name: string | null;
  planned: string | null;
  notes?: string | null;
}

const toSession = (r: SessionRow): WorkoutSession => {
  let planned: PlannedExercise[] = [];
  try {
    planned = r.planned ? (JSON.parse(r.planned) as PlannedExercise[]) : [];
  } catch {
    planned = [];
  }
  return { id: r.id, day: r.day, startTs: r.start_ts, endTs: r.end_ts, name: r.name, planned };
};

export async function getActiveSession(): Promise<WorkoutSession | null> {
  const db = await appDb();
  const row = await db.getFirstAsync<SessionRow>('SELECT * FROM workout_sessions WHERE end_ts IS NULL ORDER BY start_ts DESC LIMIT 1');
  return row ? toSession(row) : null;
}

export async function startSession(name: string | null = null, planned: PlannedExercise[] = []): Promise<WorkoutSession> {
  const db = await appDb();
  const now = Date.now();
  // Only one live session at a time; starting a new one closes any forgotten one.
  await db.runAsync('UPDATE workout_sessions SET end_ts = ? WHERE end_ts IS NULL', [now]);
  const r = await db.runAsync('INSERT INTO workout_sessions (day, start_ts, name, planned) VALUES (?, ?, ?, ?)', [dayKey(), now, name, JSON.stringify(planned)]);
  return { id: r.lastInsertRowId, day: dayKey(), startTs: now, endTs: null, name, planned };
}

export async function finishSession(id: number): Promise<void> {
  const db = await appDb();
  await db.runAsync('UPDATE workout_sessions SET end_ts = ? WHERE id = ?', [Date.now(), id]);
}

/** Throws the session away; any sets you logged stay in your log. */
export async function discardSession(id: number): Promise<void> {
  const db = await appDb();
  await db.runAsync('DELETE FROM workout_sessions WHERE id = ?', [id]);
}

/**
 * Makes a finished session live again: the Undo of a voice "finish my workout". Only while no other session is live
 * (the app assumes one live session at a time), so it returns false when that isn't safe.
 */
export async function reopenSession(id: number): Promise<boolean> {
  const db = await appDb();
  const live = await db.getFirstAsync<{ id: number }>('SELECT id FROM workout_sessions WHERE end_ts IS NULL LIMIT 1');
  if (live) return live.id === id;
  const r = await db.runAsync('UPDATE workout_sessions SET end_ts = NULL WHERE id = ?', [id]);
  return r.changes > 0;
}

export async function getSession(id: number): Promise<WorkoutSession | null> {
  const db = await appDb();
  const row = await db.getFirstAsync<SessionRow>('SELECT * FROM workout_sessions WHERE id = ?', [id]);
  return row ? toSession(row) : null;
}

/** The raw row, `notes` included (discard_workout keeps it for an exact Undo). */
export async function getSessionRow(id: number): Promise<SessionRow | null> {
  const db = await appDb();
  return db.getFirstAsync<SessionRow>('SELECT * FROM workout_sessions WHERE id = ?', [id]);
}

/**
 * discard_workout's Undo: the live session back with its id. False while any session is live or the id exists, since
 * the app keeps one live session at a time.
 */
export async function restoreSession(r: SessionRow): Promise<boolean> {
  const db = await appDb();
  const res = await db.runAsync(
    `INSERT INTO workout_sessions (id, day, start_ts, end_ts, name, planned, notes)
     SELECT ?, ?, ?, NULL, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM workout_sessions WHERE id = ? OR end_ts IS NULL)`,
    [r.id, r.day, r.start_ts, r.name ?? null, r.planned ?? null, r.notes ?? null, r.id],
  );
  return res.changes > 0;
}

export async function recentSessions(limit = 20): Promise<WorkoutSession[]> {
  const db = await appDb();
  const rows = await db.getAllAsync<SessionRow>('SELECT * FROM workout_sessions WHERE end_ts IS NOT NULL ORDER BY start_ts DESC LIMIT ?', [limit]);
  return rows.map(toSession);
}

type RawSet = SetRow & { set_type: string | null; superset: string | null; duration_s: number | null };

const work = (s: RawSet) => s.set_type !== 'warmup';

export interface SessionSummary {
  minutes: number;
  exercises: { exercise: Exercise; sets: number; best: WorkoutSet | null; pr: boolean }[];
  workSets: number;
  warmups: number;
  volumeKg: number;
  prs: number;
  muscles: string[];
}

/** Everything logged during a session (sets on its day, between start and end). */
export async function sessionSummary(s: WorkoutSession): Promise<SessionSummary> {
  const db = await appDb();
  const end = s.endTs ?? Date.now();
  const sets = await db.getAllAsync<RawSet>('SELECT * FROM workout_sets WHERE day = ? AND timestamp >= ? AND timestamp <= ? ORDER BY timestamp', [s.day, s.startTs, end]);
  const byId = new Map((await getExercises()).map((e) => [e.id, e]));
  const groups = new Map<number, RawSet[]>();
  for (const x of sets) groups.set(x.exercise_id, [...(groups.get(x.exercise_id) ?? []), x]);
  const exercises: SessionSummary['exercises'] = [];
  for (const [exId, list] of groups) {
    const exercise = byId.get(exId);
    if (!exercise) continue;
    const best = bestOf(list.filter(work).map(toSet), exercise.kind);
    let pr = false;
    if (best && exercise.kind === 'timed' && (best.durationS ?? 0) > 0) {
      const before = await db.getFirstAsync<{ d: number | null }>(
        "SELECT MAX(duration_s) AS d FROM workout_sets WHERE exercise_id = ? AND timestamp < ? AND set_type != 'warmup'",
        [exId, s.startTs],
      );
      pr = before?.d == null ? false : (best.durationS ?? 0) > before.d;
    } else if (best && best.weightKg > 0) {
      const before = await db.getFirstAsync<{ w: number | null }>(
        "SELECT MAX(weight_kg) AS w FROM workout_sets WHERE exercise_id = ? AND timestamp < ? AND set_type != 'warmup'",
        [exId, s.startTs],
      );
      pr = before?.w == null ? false : best.weightKg > before.w;
    }
    exercises.push({ exercise, sets: list.filter(work).length, best, pr });
  }
  const workSets = sets.filter(work);
  return {
    minutes: Math.max(1, Math.round((end - s.startTs) / 60000)),
    exercises,
    workSets: workSets.length,
    warmups: sets.length - workSets.length,
    volumeKg: workSets.reduce((a, x) => a + x.weight_kg * x.reps, 0),
    prs: exercises.filter((e) => e.pr).length,
    muscles: [...new Set(exercises.map((e) => MUSCLE_LABEL[e.exercise.muscleGroup as MuscleGroup] ?? e.exercise.muscleGroup))],
  };
}

/* ----------------------------------------------------------------- rest */

/** The rest timer's range: the slider on Log sets and the voice assistant (getRestSeconds() clamps reads the same way). */
export const REST_MIN_SECONDS = 90;
export const REST_MAX_SECONDS = 300;

/** A rest length the timer can run: whole seconds inside its range. */
export function clampRestSeconds(seconds: number): number {
  return Math.min(REST_MAX_SECONDS, Math.max(REST_MIN_SECONDS, Math.round(seconds)));
}

/* ---------------------------------------------------------- progression */

export interface Suggestion {
  /**
   * What to put on the weight ruler, in the display unit: the load for weight
   * moves, the weight added for bodyweight moves and holds, the assist for
   * assisted machines.
   */
  weight: number;
  reps: number;
  /** Seconds to hold, for timed moves. */
  seconds?: number;
  reason: string;
}

export const REP_RANGE = { low: 8, high: 12 };
/** Bodyweight moves add weight later: reps first, up to 15. */
const BODYWEIGHT_TOP = 15;

const toStep = (kg: number, unit: WeightUnit) => Math.round(kgToUnit(kg, unit) / barStep(unit)) * barStep(unit);

/**
 * Double progression, the standard method for hypertrophy: stay at a weight
 * and add reps until the top of the range (12), then add the smallest jump
 * (2.5 kg / 5 lb) and drop back to the bottom (8). A last set rated RPE 10
 * (failure) holds the weight even at the top of the range. Bodyweight moves
 * climb to 15 reps before adding weight; assisted machines take assist away;
 * timed holds add 5 seconds (10 past a minute).
 */
export function suggestNext(lastSets: WorkoutSet[], unit: WeightUnit, kind: ExerciseKind = 'weight'): Suggestion | null {
  const sets = lastSets.filter((s) => s.setType !== 'warmup');
  if (!sets.length) return null;
  const top = bestOf(sets, kind);
  if (!top) return null;
  const step = barStep(unit);

  if (kind === 'timed') {
    const held = top.durationS ?? 0;
    if (held <= 0) return null;
    const next = held + (held >= 60 ? 10 : 5);
    return { weight: toStep(top.weightKg, unit), reps: 0, seconds: next, reason: `Hold ${next - held} s longer than last time (${formatDuration(held)} → ${formatDuration(next)}).` };
  }

  if (kind === 'bodyweight' && top.bodyweightKg != null) {
    const added = toStep(top.addedKg ?? 0, unit);
    if (top.reps >= BODYWEIGHT_TOP && (top.rpe ?? 0) < 10) {
      return { weight: added + step, reps: REP_RANGE.low, reason: `You hit ${top.reps} reps — add ${step} ${unit} (belt or dumbbell) and start at ${REP_RANGE.low}.` };
    }
    return { weight: added, reps: top.reps + 1, reason: `One more rep than last time (${top.reps} → ${top.reps + 1}). Add weight once you reach ${BODYWEIGHT_TOP}.` };
  }

  if (kind === 'assisted' && top.bodyweightKg != null) {
    const assist = toStep(top.addedKg ?? 0, unit);
    const jump = unit === 'kg' ? 5 : 10; // assist stacks usually move in 5 kg / 10 lb plates
    if (top.reps >= REP_RANGE.high && (top.rpe ?? 0) < 10 && assist > 0) {
      const next = Math.max(0, assist - jump);
      return {
        weight: next,
        reps: REP_RANGE.low,
        reason: next === 0 ? `You hit ${top.reps} reps — try it with no assist at all.` : `You hit ${top.reps} reps — take ${jump} ${unit} off the assist and start at ${REP_RANGE.low}.`,
      };
    }
    if (top.reps < REP_RANGE.low) return { weight: assist, reps: REP_RANGE.low, reason: `Same assist; aim for ${REP_RANGE.low} reps.` };
    return { weight: assist, reps: top.reps + 1, reason: `Same assist, one more rep (${top.reps} → ${top.reps + 1}). Less assist at ${REP_RANGE.high}.` };
  }

  const w = toStep(top.weightKg, unit);
  if (top.weightKg <= 0) return { weight: 0, reps: top.reps + 1, reason: `Bodyweight: one more rep than last time (${top.reps}).` };
  if (top.reps >= REP_RANGE.high && (top.rpe ?? 0) < 10) {
    return { weight: w + step, reps: REP_RANGE.low, reason: `You hit ${top.reps} reps last time — go up ${step} ${unit} and start at ${REP_RANGE.low}.` };
  }
  if (top.reps < REP_RANGE.low) return { weight: w, reps: REP_RANGE.low, reason: `Same weight; aim for ${REP_RANGE.low} reps.` };
  return { weight: w, reps: top.reps + 1, reason: `Same weight, one more rep (${top.reps} → ${top.reps + 1}). Add weight at ${REP_RANGE.high}.` };
}

/* --------------------------------------------------------------- plates */

const PLATES = { kg: [25, 20, 15, 10, 5, 2.5, 1.25], lb: [45, 35, 25, 10, 5, 2.5] };
export const BAR = { kg: 20, lb: 45 };

/** Plates per side for a barbell total, standard bar. `rest` is what cannot be made. */
export function platesPerSide(total: number, unit: WeightUnit, bar = BAR[unit]): { plates: number[]; rest: number } {
  let side = (total - bar) / 2;
  const plates: number[] = [];
  if (side <= 0) return { plates, rest: Math.max(0, total - bar) };
  for (const p of PLATES[unit]) {
    while (side >= p - 1e-9) {
      plates.push(p);
      side -= p;
    }
  }
  return { plates, rest: Math.round(side * 2 * 100) / 100 };
}

/* ------------------------------------------------------- muscle recovery */

export type BodyPart = 'chest' | 'back' | 'shoulders' | 'arms' | 'legs' | 'core';
export const BODY_PARTS: BodyPart[] = ['chest', 'back', 'shoulders', 'arms', 'legs', 'core'];

export interface MuscleLoad {
  part: BodyPart;
  setsThisWeek: number;
  lastTrained: number | null;
  /** 0 = just trained, 1 = recovered (72 h, the common guideline for a muscle group). */
  recovery: number;
}

export async function muscleLoads(now = Date.now()): Promise<MuscleLoad[]> {
  const db = await appDb();
  const since = addDays(dayKey(), -6);
  const rows = await db.getAllAsync<{ muscle_group: string; sets: number; last: number }>(
    `SELECT e.muscle_group, COUNT(*) AS sets, MAX(s.timestamp) AS last FROM workout_sets s
       JOIN exercises e ON e.id = s.exercise_id
       WHERE s.day >= ? AND s.set_type != 'warmup' GROUP BY e.muscle_group`,
    [since],
  );
  const lastEver = await db.getAllAsync<{ muscle_group: string; last: number }>(
    `SELECT e.muscle_group, MAX(s.timestamp) AS last FROM workout_sets s JOIN exercises e ON e.id = s.exercise_id GROUP BY e.muscle_group`,
  );
  return BODY_PARTS.map((part) => {
    const r = rows.find((x) => x.muscle_group === part);
    const last = lastEver.find((x) => x.muscle_group === part)?.last ?? null;
    return { part, setsThisWeek: r?.sets ?? 0, lastTrained: last, recovery: last ? Math.min(1, (now - last) / (72 * 3_600_000)) : 1 };
  });
}

/* ---------------------------------------------------------------- ranks */

export const TIERS = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Champion'] as const;
export type Tier = (typeof TIERS)[number];
export const TIER_COLOUR: Record<Tier, string> = {
  Bronze: '#E0894A',
  Silver: '#3DDC97',
  Gold: '#FFD23F',
  Platinum: '#3CC3F4',
  Diamond: '#C67ADD',
  Champion: '#E5322D',
};

/**
 * Gold ≈ an "intermediate" estimated 1RM as a multiple of bodyweight for the
 * group's typical lift (bench ~1.0×, row/pulldown ~1.0×, overhead press ~0.65×,
 * squat ~1.5×, curl ~0.45×), from common strength-standard tables. The other
 * tiers scale from it. Machine numbers read heavier than free weights, so
 * treat ranks as a game, not a test.
 */
const GOLD_RATIO: Record<Exclude<BodyPart, 'core'>, number> = { chest: 1.0, back: 1.0, shoulders: 0.65, legs: 1.5, arms: 0.45 };
const TIER_AT = [0.35, 0.65, 1.0, 1.3, 1.6, 2.0]; // × gold ratio
const FEMALE_FACTOR = 0.65;

export interface PartRank {
  part: Exclude<BodyPart, 'core'>;
  tier: Tier | null;
  /** 0-1 progress to the next tier. */
  progress: number;
  ratio: number;
  bestExercise: string | null;
  bestE1rmKg: number;
}

export async function partRanks(): Promise<PartRank[]> {
  const db = await appDb();
  const profile = await getProfile();
  const weights = await getWeights(1);
  const bw = weights[weights.length - 1]?.weightKg ?? profile?.weightKg ?? 70;
  const factor = profile?.sex === 'female' ? FEMALE_FACTOR : 1;
  const rows = await db.getAllAsync<{ name: string; muscle_group: string; weight_kg: number; reps: number }>(
    `SELECT e.name, e.muscle_group, s.weight_kg, s.reps FROM workout_sets s JOIN exercises e ON e.id = s.exercise_id
       WHERE s.weight_kg > 0 AND s.set_type != 'warmup' AND s.reps BETWEEN 1 AND 15`,
  );
  return (Object.keys(GOLD_RATIO) as (keyof typeof GOLD_RATIO)[]).map((part) => {
    let best = 0;
    let bestName: string | null = null;
    for (const r of rows) {
      if (r.muscle_group !== part) continue;
      const e = estimate1RM(r.weight_kg, r.reps);
      if (e > best) {
        best = e;
        bestName = r.name;
      }
    }
    const ratio = best / bw;
    const gold = GOLD_RATIO[part] * factor;
    let tierIndex = -1;
    TIER_AT.forEach((m, i) => {
      if (ratio >= gold * m) tierIndex = i;
    });
    const lo = tierIndex >= 0 ? gold * TIER_AT[tierIndex] : 0;
    const hi = tierIndex < TIER_AT.length - 1 ? gold * TIER_AT[tierIndex + 1] : lo;
    return {
      part,
      tier: tierIndex >= 0 ? TIERS[tierIndex] : null,
      progress: hi > lo ? Math.min(1, (ratio - lo) / (hi - lo)) : 1,
      ratio,
      bestExercise: bestName,
      bestE1rmKg: best,
    };
  });
}

/* ------------------------------------------------------- XP and badges */

export interface TrainingStats {
  workouts: number;
  workSets: number;
  volumeKg: number;
  prs: number;
  sessionsFinished: number;
  longestSessionMin: number;
  supersets: number;
  bestWeekDays: number;
  weekStreak: number;
  groupsInAWeek: number;
}

export async function trainingStats(): Promise<TrainingStats> {
  const db = await appDb();
  const sets = await db.getAllAsync<RawSet & { muscle_group: string; kind: string | null }>(
    'SELECT s.*, e.muscle_group, e.kind FROM workout_sets s JOIN exercises e ON e.id = s.exercise_id ORDER BY s.timestamp',
  );
  const days = new Set(sets.map((s) => s.day));
  // PRs: each time a work set beats that exercise's previous heaviest (longest, for holds).
  const best = new Map<number, number>();
  let prs = 0;
  for (const s of sets) {
    const score = s.kind === 'timed' ? (s.duration_s ?? 0) : s.weight_kg;
    if (!work(s) || score <= 0) continue;
    const b = best.get(s.exercise_id);
    if (b !== undefined && score > b) prs++;
    if (b === undefined || score > b) best.set(s.exercise_id, score);
  }
  // Weeks (Monday-based) with training days.
  const weekOf = (d: string) => {
    const [y, m, dd] = d.split('-').map(Number);
    const date = new Date(y, m - 1, dd);
    date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
    return dayKey(date);
  };
  const weeks = new Map<string, { days: Set<string>; groups: Set<string> }>();
  for (const s of sets) {
    const w = weekOf(s.day);
    const entry = weeks.get(w) ?? { days: new Set(), groups: new Set() };
    entry.days.add(s.day);
    if (work(s)) entry.groups.add(s.muscle_group);
    weeks.set(w, entry);
  }
  // Consecutive weeks (ending this week or last) with 3+ training days.
  let weekStreak = 0;
  let cursor = weekOf(dayKey());
  if ((weeks.get(cursor)?.days.size ?? 0) < 3) cursor = addDays(cursor, -7);
  while ((weeks.get(cursor)?.days.size ?? 0) >= 3) {
    weekStreak++;
    cursor = addDays(cursor, -7);
  }
  const sessions = await db.getAllAsync<{ start_ts: number; end_ts: number }>('SELECT start_ts, end_ts FROM workout_sessions WHERE end_ts IS NOT NULL');
  const workSets = sets.filter(work);
  return {
    workouts: days.size,
    workSets: workSets.length,
    volumeKg: workSets.reduce((a, s) => a + s.weight_kg * s.reps, 0),
    prs,
    sessionsFinished: sessions.length,
    longestSessionMin: sessions.reduce((m, s) => Math.max(m, (s.end_ts - s.start_ts) / 60000), 0),
    supersets: new Set(sets.filter((s) => s.superset).map((s) => `${s.day}-${s.superset}`)).size,
    bestWeekDays: Math.max(0, ...[...weeks.values()].map((w) => w.days.size)),
    weekStreak,
    groupsInAWeek: Math.max(0, ...[...weeks.values()].map((w) => [...w.groups].filter((g) => g !== 'cardio').length)),
  };
}

/** 10 XP a work set, 50 a workout day, 100 a PR, 25 a finished session. */
export function xpFor(s: TrainingStats): number {
  return s.workSets * 10 + s.workouts * 50 + s.prs * 100 + s.sessionsFinished * 25;
}

/** Levels get steadily further apart: level n starts at 100·(n−1)² XP. */
export function levelFor(xp: number): { level: number; into: number; span: number } {
  const level = Math.floor(Math.sqrt(xp / 100)) + 1;
  const start = 100 * (level - 1) ** 2;
  const next = 100 * level ** 2;
  return { level, into: xp - start, span: next - start };
}

export interface Badge {
  id: string;
  label: string;
  detail: string;
  icon: string;
  earned: boolean;
}

export function badgesFor(s: TrainingStats): Badge[] {
  const b = (id: string, label: string, detail: string, icon: string, earned: boolean): Badge => ({ id, label, detail, icon, earned });
  return [
    b('first', 'First rep', 'Log your first workout', 'barbell', s.workouts >= 1),
    b('w10', 'Regular', '10 workout days', 'calendar', s.workouts >= 10),
    b('w50', 'Committed', '50 workout days', 'calendar', s.workouts >= 50),
    b('w100', 'Centurion', '100 workout days', 'medal', s.workouts >= 100),
    b('pr1', 'New best', 'Set your first PR', 'trophy', s.prs >= 1),
    b('pr25', 'Record breaker', '25 PRs', 'trophy', s.prs >= 25),
    b('v10k', '10 tonnes', 'Lift 10,000 kg total', 'stats-chart', s.volumeKg >= 10_000),
    b('v100k', '100 tonnes', 'Lift 100,000 kg total', 'stats-chart', s.volumeKg >= 100_000),
    b('streak3', 'Consistent', '3 weeks in a row with 3+ workouts', 'flame', s.weekStreak >= 3),
    b('streak8', 'Locked in', '8 weeks in a row with 3+ workouts', 'flame', s.weekStreak >= 8),
    b('five', 'Five-a-week', '5 workout days in one week', 'flash', s.bestWeekDays >= 5),
    b('allgroups', 'No weak links', 'Train chest, back, shoulders, arms and legs in one week', 'body', s.groupsInAWeek >= 5),
    b('superset', 'Superset', 'Pair two exercises in a superset', 'git-merge', s.supersets >= 1),
    b('session', 'Clocked in', 'Finish a live workout session', 'timer', s.sessionsFinished >= 1),
    b('hour', 'Marathon', 'A session of an hour or more', 'hourglass', s.longestSessionMin >= 60),
  ];
}

/* ------------------------------------------------------- AI workout plan */

const PLAN_PROMPT = `You plan a single gym session for a lifter using ONLY exercises from the provided list (refer to them by their exact numeric id). Choose 4-7 exercises that fit the requested focus and time, favour muscle groups that are recovered, avoid ones trained in the last 48 hours unless the focus requires them, start with compound movements, and use 2-4 working sets of 6-15 reps. For exercises of kind "timed" (holds such as planks), "reps" means seconds to hold (20-90). Keep "note" to one short practical cue. Never invent an id.`;

const PLAN_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    name: { type: 'string', description: 'Short session name, e.g. "Push" or "Upper body".' },
    exercises: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          exercise_id: { type: 'integer' },
          sets: { type: 'integer' },
          reps: { type: 'integer' },
          note: { type: 'string' },
        },
        required: ['exercise_id', 'sets', 'reps', 'note'],
        additionalProperties: false,
      },
    },
  },
  required: ['name', 'exercises'],
  additionalProperties: false,
};

export type PlanFocus = 'auto' | 'push' | 'pull' | 'legs' | 'upper' | 'full';

/** Asks the AI (your Claude or Gemini key) for a session. Only real exercise ids survive. */
export async function planWorkout(focus: PlanFocus, minutes: number, signal?: AbortSignal): Promise<{ name: string; planned: PlannedExercise[] }> {
  const exercises = (await getExercises()).filter((e) => e.muscleGroup !== 'cardio');
  const loads = await muscleLoads();
  const db = await appDb();
  const recent = await db.getAllAsync<{ day: string; names: string }>(
    `SELECT s.day, GROUP_CONCAT(DISTINCT e.name) AS names FROM workout_sets s JOIN exercises e ON e.id = s.exercise_id
       WHERE s.day >= ? GROUP BY s.day ORDER BY s.day DESC`,
    [addDays(dayKey(), -10)],
  );
  const list = exercises.map((e) => `${e.id} | ${e.name} | ${e.muscleGroup} | ${e.equipment} | ${e.kind}`).join('\n');
  const recovery = loads
    .map((l) => `${l.part}: ${l.lastTrained ? `${Math.round((Date.now() - l.lastTrained) / 3_600_000)} h ago` : 'not recently'}, ${l.setsThisWeek} sets this week`)
    .join('\n');
  const raw = (await structured({
    system: PLAN_PROMPT,
    parts: [
      {
        type: 'text',
        text: `${personalContext(await getPersonal())}\nFocus: ${focus === 'auto' ? 'pick the best focus from recovery and the physique goal above' : focus}\nTime available: ${minutes} minutes\n\nRECOVERY:\n${recovery}\n\nRECENT SESSIONS:\n${recent.map((r) => `${r.day}: ${r.names}`).join('\n') || 'none'}\n\nEXERCISES (id | name | group | equipment | kind):\n${list}`,
      },
    ],
    schema: PLAN_SCHEMA,
    toolName: 'plan_workout',
    toolDescription: 'Plan one gym session from the listed exercises.',
    maxTokens: 2000,
    signal,
  })) as { name: string; exercises: { exercise_id: number; sets: number; reps: number; note: string }[] };
  const valid = new Set(exercises.map((e) => e.id));
  const planned = (raw.exercises ?? [])
    .filter((x) => valid.has(x.exercise_id))
    .map((x) => ({ exerciseId: x.exercise_id, sets: Math.min(6, Math.max(1, Math.round(x.sets))), reps: Math.min(30, Math.max(1, Math.round(x.reps))), note: x.note }));
  if (!planned.length) throw new Error('The AI did not return any exercises from your list. Try again.');
  return { name: raw.name || 'Workout', planned };
}

/** Converts a suggestion's display-unit weight back to kg for saving. */
export const suggestionKg = (s: Suggestion, unit: WeightUnit) => unitToKg(s.weight, unit);

/* ------------------------------------------------- workouts for Health Connect */

export interface HealthWorkout {
  /** Stable id, so re-syncing replaces rather than duplicates. */
  id: string;
  start: number;
  end: number;
  title: string;
  notes: string;
  /** 'strength', or the cardio machine's name. */
  type: 'strength' | 'Treadmill' | 'Stationary Bike' | 'Elliptical' | 'Rowing Machine' | 'Stair Climber' | 'Assault Bike' | 'cardio';
}

/** Sets more than 90 minutes apart on one day count as separate workouts. */
const SPLIT_GAP_MS = 90 * 60_000;
/** A logged set marks when it ended; this much before the first one is when the workout began. */
const LEAD_IN_MS = 3 * 60_000;

/**
 * Your training from `fromDay` to `toDay`, shaped as workouts for Health
 * Connect: live sessions as they ran, sets logged outside a session grouped
 * into workouts by time, and cardio entries by their minutes. Each carries a
 * summary of what you did.
 */
export async function workoutsForHealth(fromDay: string, toDay: string, unit: WeightUnit): Promise<HealthWorkout[]> {
  const db = await appDb();
  const byId = new Map((await getExercises()).map((e) => [e.id, e]));
  const sets = (await db.getAllAsync<RawSet>('SELECT * FROM workout_sets WHERE day >= ? AND day <= ? ORDER BY timestamp', [fromDay, toDay])).map(toSet);
  const sessions = await db.getAllAsync<SessionRow>('SELECT * FROM workout_sessions WHERE end_ts IS NOT NULL AND day >= ? AND day <= ? ORDER BY start_ts', [fromDay, toDay]);

  const describe = (list: WorkoutSet[]) => {
    const groups = new Map<number, WorkoutSet[]>();
    for (const s of list) groups.set(s.exerciseId, [...(groups.get(s.exerciseId) ?? []), s]);
    return [...groups.entries()]
      .map(([exId, ss]) => {
        const ex = byId.get(exId);
        if (!ex) return null;
        const work = ss.filter((s) => s.setType !== 'warmup');
        const best = bestOf(work, ex.kind);
        return `${ex.name}: ${work.length} set${work.length === 1 ? '' : 's'}${best ? ` (best ${setLabel(best, ex.kind, unit)})` : ''}`;
      })
      .filter(Boolean)
      .join('\n');
  };

  const out: HealthWorkout[] = [];
  const claimed = new Set<number>();
  for (const s of sessions) {
    const end = s.end_ts as number;
    const inside = sets.filter((x) => x.day === s.day && x.timestamp >= s.start_ts && x.timestamp <= end);
    inside.forEach((x) => claimed.add(x.id));
    if (end - s.start_ts < 60_000) continue;
    out.push({ id: `macrosnap-session-${s.id}`, start: s.start_ts, end, title: s.name || 'Strength training', notes: describe(inside), type: 'strength' });
  }

  // Sets logged without a live session, grouped into workouts by time.
  let group: WorkoutSet[] = [];
  const flush = () => {
    if (!group.length) return;
    const first = group[0];
    const last = group[group.length - 1];
    out.push({
      id: `macrosnap-sets-${first.id}`,
      start: first.timestamp - LEAD_IN_MS,
      end: Math.max(last.timestamp, first.timestamp) + 60_000,
      title: 'Strength training',
      notes: describe(group),
      type: 'strength',
    });
    group = [];
  };
  for (const s of sets.filter((x) => !claimed.has(x.id))) {
    const prev = group[group.length - 1];
    if (prev && (s.day !== prev.day || s.timestamp - prev.timestamp > SPLIT_GAP_MS)) flush();
    group.push(s);
  }
  flush();

  const cardio = await db.getAllAsync<{ id: number; exercise_id: number; timestamp: number; minutes: number; distance_km: number; calories: number }>(
    'SELECT id, exercise_id, timestamp, minutes, distance_km, calories FROM cardio_entries WHERE day >= ? AND day <= ? AND minutes > 0',
    [fromDay, toDay],
  );
  for (const c of cardio) {
    const name = byId.get(c.exercise_id)?.name ?? 'Cardio';
    const known = ['Treadmill', 'Stationary Bike', 'Elliptical', 'Rowing Machine', 'Stair Climber', 'Assault Bike'] as const;
    const type = (known as readonly string[]).includes(name) ? (name as HealthWorkout['type']) : 'cardio';
    const bits = [`${c.minutes} min`, c.distance_km ? `${c.distance_km} km` : '', c.calories ? `${c.calories} kcal on the console` : ''].filter(Boolean);
    out.push({ id: `macrosnap-cardio-${c.id}`, start: c.timestamp - c.minutes * 60_000, end: c.timestamp, title: name, notes: bits.join(' · '), type });
  }
  return out.sort((a, b) => a.start - b.start);
}
