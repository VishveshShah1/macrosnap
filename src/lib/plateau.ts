import { appDb, currentBodyweightKg, estimate1RM, getMealsInRange, getProfile, getWeights, toSet, type SetRow } from './db';
import { addDays, dayKey } from './day';
import type { ExerciseKind } from './exercises';
import { MUSCLE_NAME } from '@/data/exerciseGuides';
import { musclesFor, tallyMuscleSets, VOLUME_TARGET } from './muscleVolume';
import { getEntriesInRange } from './trackers';
import { trendWeights, weeklyRate } from './trendWeight';
import type { Goal, WeightEntry, WorkoutSet } from './types';

/**
 * Plateau detector: spots a stall in body weight (against your goal) or in a
 * lift, then explains it from your own logs — calories, logging gaps, weekend
 * eating, sleep, steps, protein, weekly sets, effort. Deterministic: no AI, so
 * it works without a key and every number it quotes is one you logged.
 *
 * - Weight: the trend (not the scale) moving less than 0.1 kg a week toward
 *   your goal over the last 3 weeks, with enough weigh-ins to be sure.
 * - A lift: no new best estimated 1-rep max (longest hold, for planks) in 3+
 *   sessions over 2.5+ weeks, while you're still training it.
 *
 * It never suggests a calorie target: target changes go through the weekly
 * check-in, which keeps the safe floor.
 */

export interface PlateauReason {
  id: string;
  text: string;
}

export interface WeightPlateau {
  key: string;
  direction: 'lose' | 'gain';
  weeks: number;
  /** Trend change per week over the window (kg). */
  rateKgPerWeek: number;
  reasons: PlateauReason[];
}

export interface LiftPlateau {
  key: string;
  exerciseId: number;
  name: string;
  kind: ExerciseKind;
  /** The best set, for display with setLabel(). */
  best: WorkoutSet;
  prDay: string;
  sessionsSince: number;
  weeks: number;
  reasons: PlateauReason[];
}

export interface DayIntake {
  day: string;
  kcal: number;
  protein: number;
}

export interface PlateauSet extends WorkoutSet {
  name: string;
  group: string;
  kind: ExerciseKind;
}

export interface PlateauInput {
  today: string;
  goal: Goal;
  calorieTarget: number;
  bodyweightKg: number;
  weights: WeightEntry[];
  /** Food per day (days with anything logged), last 4 weeks. */
  intake: DayIntake[];
  sleep: { day: string; hours: number }[];
  steps: { day: string; steps: number }[];
  /** Working sets (no warm-ups, no cardio), last 90 days. */
  sets: PlateauSet[];
}

const WINDOW = 21;
const DAY_MS = 86_400_000;

const toMs = (d: string) => {
  const [y, m, dd] = d.split('-').map(Number);
  return new Date(y, m - 1, dd).getTime();
};
const daysBetween = (a: string, b: string) => Math.round((toMs(b) - toMs(a)) / DAY_MS);
const avg = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);
const round10 = (n: number) => Math.round(n / 10) * 10;
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
const one = (n: number) => (Math.round(n * 10) / 10).toString();

/** Calories and protein over the last 3 weeks (today left out: it isn't over). */
export function intakeStats(input: PlateauInput) {
  const from = addDays(input.today, -WINDOW);
  const to = addDays(input.today, -1);
  const logged = input.intake.filter((d) => d.day >= from && d.day <= to);
  // Days with under half the target logged are usually unfinished logs; they'd drag the average down.
  const complete = logged.filter((d) => d.kcal >= input.calorieTarget * 0.5);
  const weekend = complete.filter((d) => [0, 5, 6].includes(new Date(toMs(d.day)).getDay()));
  const weekday = complete.filter((d) => ![0, 5, 6].includes(new Date(toMs(d.day)).getDay()));
  return {
    daysLogged: logged.length,
    completeDays: complete.length,
    avgKcal: avg(complete.map((d) => d.kcal)),
    avgProtein: avg(complete.map((d) => d.protein)),
    weekendKcal: weekend.length >= 2 ? avg(weekend.map((d) => d.kcal)) : null,
    weekdayKcal: weekday.length >= 3 ? avg(weekday.map((d) => d.kcal)) : null,
  };
}

function sleepAvg(input: PlateauInput): number | null {
  const from = addDays(input.today, -WINDOW);
  const nights = input.sleep.filter((s) => s.day >= from && s.hours > 0);
  return nights.length >= 5 ? avg(nights.map((s) => s.hours)) : null;
}

function stepsChange(input: PlateauInput): { before: number; after: number } | null {
  const recentFrom = addDays(input.today, -6);
  const beforeFrom = addDays(input.today, -27);
  const recent = input.steps.filter((s) => s.day >= recentFrom);
  const before = input.steps.filter((s) => s.day >= beforeFrom && s.day < recentFrom);
  if (recent.length < 4 || before.length < 7) return null;
  return { before: avg(before.map((s) => s.steps)), after: avg(recent.map((s) => s.steps)) };
}

const SLEEP_TEXT = (h: number) =>
  `You averaged ${one(h)} h of sleep. Short sleep raises appetite, and in a controlled study dieters sleeping 5.5 h lost about half as much fat as on 8.5 h (Nedeltcheva 2010).`;

/* ---------------------------------------------------------------- weight */

export function weightPlateau(input: PlateauInput): WeightPlateau | null {
  const lose = input.goal === 'lose' || input.goal === 'lose_slow';
  const gain = input.goal === 'gain' || input.goal === 'gain_slow' || input.goal === 'lean_bulk';
  if (!lose && !gain) return null;

  const recent = input.weights.filter((w) => daysBetween(w.day, input.today) <= WINDOW + 3);
  if (recent.length < 4) return null;
  if (daysBetween(recent[0].day, recent[recent.length - 1].day) < 14) return null;
  const points = trendWeights(input.weights.filter((w) => daysBetween(w.day, input.today) <= 70));
  const rate = weeklyRate(points, WINDOW);
  if (rate === null) return null;
  if (lose && rate <= -0.1) return null;
  if (gain && rate >= 0.05) return null;

  const reasons: PlateauReason[] = [];
  const s = intakeStats(input);
  if (s.daysLogged < 15) {
    reasons.push({ id: 'gaps', text: `You logged food on ${s.daysLogged} of the last ${WINDOW} days. Unlogged days are where extra calories usually hide, so the numbers below can't see them.` });
  }
  if (s.completeDays >= 7) {
    const diff = s.avgKcal - input.calorieTarget;
    if (lose && diff > 100) {
      reasons.push({ id: 'over', text: `You averaged ${fmt(s.avgKcal)} kcal a day, ${fmt(diff)} over your ${fmt(input.calorieTarget)} target.` });
    } else if (gain && diff < -100) {
      reasons.push({ id: 'under', text: `You averaged ${fmt(s.avgKcal)} kcal a day, ${fmt(-diff)} under your ${fmt(input.calorieTarget)} target. Gaining needs the surplus every day.` });
    }
    if (s.weekendKcal !== null && s.weekdayKcal !== null && s.weekendKcal - s.weekdayKcal > 300) {
      const extra = s.weekendKcal - s.weekdayKcal;
      reasons.push({
        id: 'weekend',
        text: `Fridays to Sundays average ${fmt(extra)} kcal more than weekdays (${fmt(s.weekendKcal)} vs ${fmt(s.weekdayKcal)}). That's about ${fmt(round10(extra * 3))} kcal a week.`,
      });
    }
  }
  const steps = stepsChange(input);
  if (steps && steps.before - steps.after >= 2000) {
    const kcal = round10((steps.before - steps.after) * 0.04 * (input.bodyweightKg / 70));
    reasons.push({ id: 'steps', text: `Your steps dropped from ${fmt(steps.before)} to ${fmt(steps.after)} a day this week, roughly ${fmt(kcal)} kcal less burned daily.` });
  }
  const sleep = sleepAvg(input);
  if (sleep !== null && sleep < 7) reasons.push({ id: 'sleep', text: SLEEP_TEXT(sleep) });
  if (s.completeDays >= 10 && s.daysLogged >= 15) {
    // Energy balance: what you eat minus what's being stored is what you burn.
    const burn = s.avgKcal - (rate * 7700) / 7;
    if (lose && s.avgKcal <= input.calorieTarget + 100) {
      reasons.push({
        id: 'maintenance',
        text: `Your logs and weight say you burn about ${fmt(round10(burn))} kcal a day, close to what you eat. This target has become your maintenance: the weekly check-in can lower it safely, or add about 3,000 steps a day.`,
      });
    } else if (gain && s.avgKcal >= input.calorieTarget - 100) {
      reasons.push({
        id: 'maintenance',
        text: `Your logs and weight say you burn about ${fmt(round10(burn))} kcal a day, as much as you eat. Add about 150–200 kcal a day (a glass of milk and a banana) and check again in two weeks.`,
      });
    }
  }
  if (!reasons.length) {
    reasons.push({
      id: 'patience',
      text: lose
        ? 'Everything you logged looks on plan. Water can hide fat loss for two or three weeks; give it one more week before changing anything.'
        : 'Your logging looks on plan. Add about 150–200 kcal a day and check again in two weeks.',
    });
  }
  const weeks = Math.max(2, Math.round(daysBetween(recent[0].day, input.today) / 7));
  return { key: `weight:${addDays(input.today, -((new Date(toMs(input.today)).getDay() + 6) % 7))}`, direction: lose ? 'lose' : 'gain', weeks: Math.min(3, weeks), rateKgPerWeek: rate, reasons: reasons.slice(0, 4) };
}

/* ------------------------------------------------------------------ lifts */

const score = (s: WorkoutSet, kind: ExerciseKind) => (kind === 'timed' ? (s.durationS ?? 0) : estimate1RM(s.weightKg, s.reps));

export function liftPlateaus(input: PlateauInput): LiftPlateau[] {
  const byExercise = new Map<number, PlateauSet[]>();
  for (const s of input.sets) byExercise.set(s.exerciseId, [...(byExercise.get(s.exerciseId) ?? []), s]);
  const intake = intakeStats(input);
  const sleep = sleepAvg(input);
  const lose = input.goal === 'lose' || input.goal === 'lose_slow';
  const recentFrom = addDays(input.today, -(WINDOW - 1));
  const recentSets = input.sets.filter((s) => s.day >= recentFrom);
  const weekly = tallyMuscleSets(
    [...recentSets.reduce((m, s) => m.set(s.exerciseId, { name: s.name, muscle_group: s.group, n: (m.get(s.exerciseId)?.n ?? 0) + 1 }), new Map<number, { name: string; muscle_group: string; n: number }>()).values()],
  );

  const out: LiftPlateau[] = [];
  for (const [exerciseId, sets] of byExercise) {
    const { name, kind, group } = sets[0];
    // Best score per training day.
    const days = new Map<string, { score: number; best: PlateauSet; sets: PlateauSet[] }>();
    for (const s of sets) {
      const sc = score(s, kind);
      const d = days.get(s.day) ?? { score: -1, best: s, sets: [] };
      d.sets.push(s);
      if (sc > d.score) {
        d.score = sc;
        d.best = s;
      }
      days.set(s.day, d);
    }
    const sessions = [...days.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1));
    if (sessions.length < 4) continue;
    let prIndex = 0;
    sessions.forEach(([, d], i) => {
      if (d.score > sessions[prIndex][1].score) prIndex = i;
    });
    const [prDay, pr] = sessions[prIndex];
    if (pr.score <= 0) continue;
    const since = sessions.length - 1 - prIndex;
    const age = daysBetween(prDay, input.today);
    const lastDay = sessions[sessions.length - 1][0];
    if (since < 3 || age < 18 || daysBetween(lastDay, input.today) > 10) continue;

    const reasons: PlateauReason[] = [];
    if (lose) reasons.push({ id: 'cut', text: 'You’re eating in a calorie deficit, so holding your strength is a good result. Progress usually comes back at maintenance.' });

    const primary = musclesFor(name, group).primary;
    for (const m of primary.slice(0, 2)) {
      const perWeek = (weekly[m] ?? 0) / 3;
      if (perWeek < VOLUME_TARGET.low) {
        reasons.push({ id: `low-${m}`, text: `${MUSCLE_NAME[m]} averaged ${one(perWeek)} working sets a week, under the 10–20 most growth research supports. Add 2–4 sets a week.` });
        break;
      }
      if (perWeek > VOLUME_TARGET.high + 2) {
        reasons.push({ id: `high-${m}`, text: `${MUSCLE_NAME[m]} got about ${Math.round(perWeek)} sets a week. Past about 20, extra sets stop paying off and recovery suffers: try a lighter week, then about 15.` });
        break;
      }
    }

    if (intake.completeDays >= 7 && input.bodyweightKg > 0) {
      const gPerKg = intake.avgProtein / input.bodyweightKg;
      if (gPerKg < 1.6) {
        reasons.push({ id: 'protein', text: `You averaged ${Math.round(intake.avgProtein)} g of protein a day (${one(gPerKg)} g per kg). The benefit for muscle levels off around 1.6 g per kg (Morton 2018).` });
      }
      if (!lose && intake.avgKcal < input.calorieTarget - 300) {
        reasons.push({ id: 'underfed', text: `You averaged ${fmt(intake.avgKcal)} kcal, ${fmt(input.calorieTarget - intake.avgKcal)} under your target. It's hard to get stronger under-fed.` });
      }
    }
    if (sleep !== null && sleep < 7) reasons.push({ id: 'sleep', text: `You averaged ${one(sleep)} h of sleep. Strength and recovery both drop below 7 hours.` });

    const after = sessions.slice(prIndex + 1).flatMap(([, d]) => d.sets);
    const rpes = after.map((s) => s.rpe).filter((r): r is number => r != null);
    if (rpes.length >= 3) {
      const r = avg(rpes);
      if (r >= 9.5) reasons.push({ id: 'rpe-high', text: `Your recent sets averaged RPE ${one(r)}: nothing left in the tank, every time. That builds fatigue; a lighter week often unlocks the next PR.` });
      else if (r <= 7) reasons.push({ id: 'rpe-low', text: `Your recent sets averaged RPE ${one(r)} (3+ reps left). Take working sets closer to failure, 1–2 reps short.` });
    }
    const loads = new Set(sessions.slice(prIndex).map(([, d]) => Math.round(d.best.weightKg * 10)));
    if (kind !== 'timed' && loads.size === 1) {
      reasons.push({ id: 'same', text: `Same weight for ${since + 1} sessions. Switch rep range for 3–4 weeks (6–8 if you've been doing 10–12, or the reverse) or a similar exercise.` });
    }
    if (primary.length) {
      const trainedDays = new Set(recentSets.filter((s) => musclesFor(s.name, s.group).primary.some((m) => primary.includes(m))).map((s) => s.day));
      if (trainedDays.size / 3 < 1.5) {
        reasons.push({ id: 'frequency', text: `You trained ${MUSCLE_NAME[primary[0]].toLowerCase()} about once a week. Twice a week tends to build more muscle from the same weekly sets (Schoenfeld 2016).` });
      }
    }
    if (!reasons.length) reasons.push({ id: 'deload', text: 'Your volume, food and sleep look fine. A lighter week (half the sets) usually lets fatigue clear and the next PR show up.' });

    out.push({ key: `lift:${exerciseId}:${prDay}`, exerciseId, name, kind, best: pr.best, prDay, sessionsSince: since, weeks: Math.floor(age / 7), reasons: reasons.slice(0, lose ? 4 : 3) }); // on a cut the first one is context, not a fix
  }
  return out.sort((a, b) => b.sessionsSince - a.sessionsSince).slice(0, 3);
}

/* --------------------------------------------------------------- from logs */

export async function plateauInput(today = dayKey()): Promise<PlateauInput | null> {
  const profile = await getProfile();
  if (!profile) return null;
  const from28 = addDays(today, -27);
  const db = await appDb();
  const [weights, meals, sleep, steps, bw, rows] = await Promise.all([
    getWeights(120),
    getMealsInRange(from28, today),
    getEntriesInRange(from28, today, 'sleep'),
    getEntriesInRange(from28, today, 'steps'),
    currentBodyweightKg(),
    db.getAllAsync<SetRow & { name: string; muscle_group: string; kind: string | null }>(
      `SELECT s.*, e.name, e.muscle_group, e.kind FROM workout_sets s JOIN exercises e ON e.id = s.exercise_id
        WHERE s.day >= ? AND s.set_type != 'warmup' AND e.muscle_group != 'cardio' ORDER BY s.timestamp`,
      [addDays(today, -90)],
    ),
  ]);
  const intake = new Map<string, DayIntake>();
  for (const m of meals) {
    const d = intake.get(m.day) ?? { day: m.day, kcal: 0, protein: 0 };
    d.kcal += m.totals.calories;
    d.protein += m.totals.protein_g;
    intake.set(m.day, d);
  }
  // Several sources can log the same night or day (Health Connect + typed in): keep the larger.
  const perDay = (entries: { day: string; value: number | null }[]) => {
    const out = new Map<string, number>();
    for (const e of entries) if (e.value != null) out.set(e.day, Math.max(out.get(e.day) ?? 0, e.value));
    return [...out.entries()];
  };
  return {
    today,
    goal: profile.goal,
    calorieTarget: profile.calorieTarget,
    bodyweightKg: bw ?? profile.weightKg,
    weights,
    intake: [...intake.values()],
    sleep: perDay(sleep).map(([day, hours]) => ({ day, hours })),
    steps: perDay(steps).map(([day, n]) => ({ day, steps: n })),
    sets: rows.map((r) => ({ ...toSet(r), name: r.name, group: r.muscle_group, kind: (r.kind as ExerciseKind) || 'weight' })),
  };
}

export async function detectPlateaus(today = dayKey()): Promise<{ weight: WeightPlateau | null; lifts: LiftPlateau[] }> {
  const input = await plateauInput(today);
  if (!input) return { weight: null, lifts: [] };
  return { weight: weightPlateau(input), lifts: liftPlateaus(input) };
}
