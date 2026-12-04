import { structured } from './ai';
import { aiKeyReady } from './aiReady';
import { appDb, currentBodyweightKg, getMealsInRange, getProfile, getWeights, weekdayOf } from './db';
import { addDays, dayKey } from './day';
import { MUSCLE_NAME } from '@/data/exerciseGuides';
import { TARGET_MUSCLES, VOLUME_TARGET, weeklyMuscleSets, type MuscleSets } from './muscleVolume';
import { getPersonal, personalContext } from './personal';
import { detectPlateaus } from './plateau';
import { proteinSpread } from './proteinSpread';
import { getJsonPref, setJsonPref } from './settings';
import { getEntriesInRange } from './trackers';
import { trendWeights } from './trendWeight';
import type { Goal, MealEntry } from './types';
import { kgToUnit, type WeightUnit } from './units';

/**
 * The weekly review, every Sunday: your week in numbers, then what went well
 * and the three changes that would matter most next week. The AI writes it
 * from the numbers below (and only those); without a key, rules write a plainer
 * version from the same numbers. Reviews are kept on the phone, newest 8.
 *
 * Never medical: no medication or dose talk, no calorie cuts below the target
 * that's set, and none at all for under-18s.
 */

export interface WeekStats {
  start: string;
  end: string;
  goal: Goal;
  age: number;
  daysLogged: number;
  /** Days with at least half the target logged; the averages use these. */
  completeDays: number;
  avgKcal: number | null;
  calorieTarget: number;
  avgProtein: number | null;
  proteinTarget: number;
  daysOnCalories: number;
  daysHitProtein: number;
  weekendKcal: number | null;
  weekdayKcal: number | null;
  /** Meals reaching ~0.4 g protein per kg, out of meals logged. */
  proteinMealsHit: number;
  proteinMealsLogged: number;
  trendStart: number | null;
  trendEnd: number | null;
  weighIns: number;
  workouts: number;
  workSets: number;
  volumeKg: number;
  cardioMinutes: number;
  /** New bests this week: kg (or seconds held) against the best before it. */
  prs: { name: string; timed: boolean; best: number; before: number }[];
  muscleSets: MuscleSets;
  sleepAvg: number | null;
  stepsAvg: number | null;
  plateaus: string[];
  previous: { daysLogged: number; avgKcal: number | null; avgProtein: number | null; workouts: number; workSets: number } | null;
}

export interface ReviewText {
  headline: string;
  wins: { title: string; detail: string }[];
  changes: { title: string; why: string; how: string }[];
  focus: string;
}

export interface WeeklyReview {
  week: string;
  generatedAt: number;
  source: 'ai' | 'rules';
  stats: WeekStats;
  review: ReviewText;
}

const KEY = 'macrosnap.weeklyReviews';
const DISMISSED_KEY = 'macrosnap.weeklyReviewDismissed';
const KEEP = 8;

/** The week to review: this one on Sunday (Mon–today), otherwise the last full Mon–Sun. */
export function reviewWeek(today = dayKey()): { start: string; end: string } {
  const wd = weekdayOf(today);
  const end = wd === 7 ? today : addDays(today, -wd);
  return { start: addDays(end, -6), end };
}

/** Sunday, Monday or Tuesday: when the review card shows on Today. */
export const reviewCardDay = (today = dayKey()) => [7, 1, 2].includes(weekdayOf(today));

/* ------------------------------------------------------------- the numbers */

const avg = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null);

function dailyIntake(meals: MealEntry[]) {
  const days = new Map<string, { kcal: number; protein: number; entries: MealEntry[] }>();
  for (const m of meals) {
    const d = days.get(m.day) ?? { kcal: 0, protein: 0, entries: [] };
    d.kcal += m.totals.calories;
    d.protein += m.totals.protein_g;
    d.entries.push(m);
    days.set(m.day, d);
  }
  return days;
}

async function training(start: string, end: string) {
  const db = await appDb();
  const sets = await db.getAllAsync<{ exercise_id: number; name: string; kind: string | null; day: string; weight_kg: number; reps: number; duration_s: number | null }>(
    `SELECT s.exercise_id, e.name, e.kind, s.day, s.weight_kg, s.reps, s.duration_s FROM workout_sets s JOIN exercises e ON e.id = s.exercise_id
      WHERE s.day >= ? AND s.day <= ? AND s.set_type != 'warmup' AND e.muscle_group != 'cardio'`,
    [start, end],
  );
  return {
    sets,
    workouts: new Set(sets.map((s) => s.day)).size,
    workSets: sets.length,
    volumeKg: sets.reduce((a, s) => a + s.weight_kg * s.reps, 0),
  };
}

export async function weekStats(start: string, end: string): Promise<WeekStats | null> {
  const profile = await getProfile();
  if (!profile) return null;
  const db = await appDb();
  const prevStart = addDays(start, -7);
  const prevEnd = addDays(start, -1);
  const [meals, prevMeals, weights, bw, sleep, steps, muscleSets, plateaus, train, prevTrain, cardio] = await Promise.all([
    getMealsInRange(start, end),
    getMealsInRange(prevStart, prevEnd),
    getWeights(120),
    currentBodyweightKg(),
    getEntriesInRange(start, end, 'sleep'),
    getEntriesInRange(start, end, 'steps'),
    weeklyMuscleSets(end, 7),
    detectPlateaus().catch(() => ({ weight: null, lifts: [] })),
    training(start, end),
    training(prevStart, prevEnd),
    db.getFirstAsync<{ m: number | null }>('SELECT SUM(minutes) AS m FROM cardio_entries WHERE day >= ? AND day <= ?', [start, end]),
  ]);

  const days = dailyIntake(meals);
  const complete = [...days.entries()].filter(([, d]) => d.kcal >= profile.calorieTarget * 0.5);
  const isWeekend = (day: string) => [5, 6, 7].includes(weekdayOf(day));
  const weekendK = complete.filter(([d]) => isWeekend(d)).map(([, d]) => d.kcal);
  const weekdayK = complete.filter(([d]) => !isWeekend(d)).map(([, d]) => d.kcal);
  let proteinMealsHit = 0;
  let proteinMealsLogged = 0;
  for (const [, d] of days) {
    const s = proteinSpread(d.entries, bw ?? profile.weightKg);
    proteinMealsHit += s.hits;
    proteinMealsLogged += s.logged;
  }

  const trend = trendWeights(weights);
  const at = (day: string) => [...trend].reverse().find((p) => p.day <= day)?.trendKg ?? null;

  // A PR: this week's heaviest (longest, for holds) beats everything before the week.
  const prs: WeekStats['prs'] = [];
  const byExercise = new Map<number, typeof train.sets>();
  for (const s of train.sets) byExercise.set(s.exercise_id, [...(byExercise.get(s.exercise_id) ?? []), s]);
  for (const [id, list] of byExercise) {
    const timed = list[0].kind === 'timed';
    const before = await db.getFirstAsync<{ w: number | null; d: number | null }>(
      "SELECT MAX(weight_kg) AS w, MAX(duration_s) AS d FROM workout_sets WHERE exercise_id = ? AND day < ? AND set_type != 'warmup'",
      [id, start],
    );
    if (timed) {
      const best = Math.max(...list.map((s) => s.duration_s ?? 0));
      if (before?.d != null && best > before.d) prs.push({ name: list[0].name, timed: true, best, before: before.d });
    } else {
      const best = Math.max(...list.map((s) => s.weight_kg));
      if (before?.w != null && best > before.w) prs.push({ name: list[0].name, timed: false, best, before: before.w });
    }
  }

  const perDayMax = (entries: { day: string; value: number | null }[]) => {
    const m = new Map<string, number>();
    for (const e of entries) if (e.value != null) m.set(e.day, Math.max(m.get(e.day) ?? 0, e.value));
    return [...m.values()];
  };
  const prevDays = dailyIntake(prevMeals);
  const prevComplete = [...prevDays.values()].filter((d) => d.kcal >= profile.calorieTarget * 0.5);

  return {
    start,
    end,
    goal: profile.goal,
    age: profile.age,
    daysLogged: days.size,
    completeDays: complete.length,
    avgKcal: avg(complete.map(([, d]) => d.kcal)),
    calorieTarget: profile.calorieTarget,
    avgProtein: avg(complete.map(([, d]) => d.protein)),
    proteinTarget: profile.proteinTarget,
    daysOnCalories: complete.filter(([, d]) => Math.abs(d.kcal - profile.calorieTarget) <= profile.calorieTarget * 0.1).length,
    daysHitProtein: complete.filter(([, d]) => d.protein >= profile.proteinTarget * 0.9).length,
    weekendKcal: weekendK.length >= 1 ? avg(weekendK) : null,
    weekdayKcal: weekdayK.length >= 2 ? avg(weekdayK) : null,
    proteinMealsHit,
    proteinMealsLogged,
    trendStart: at(addDays(start, -1)),
    trendEnd: at(end),
    weighIns: weights.filter((w) => w.day >= start && w.day <= end).length,
    workouts: train.workouts,
    workSets: train.workSets,
    volumeKg: train.volumeKg,
    cardioMinutes: cardio?.m ?? 0,
    prs,
    muscleSets,
    sleepAvg: avg(perDayMax(sleep)),
    stepsAvg: avg(perDayMax(steps)),
    plateaus: [
      ...(plateaus.weight ? [`Body weight stalled ${plateaus.weight.weeks} weeks: ${plateaus.weight.reasons.map((r) => r.text).join(' ')}`] : []),
      ...plateaus.lifts.map((l) => `${l.name}: no new best in ${l.sessionsSince} sessions. ${l.reasons.map((r) => r.text).join(' ')}`),
    ],
    previous:
      prevDays.size || prevTrain.workSets
        ? { daysLogged: prevDays.size, avgKcal: avg(prevComplete.map((d) => d.kcal)), avgProtein: avg(prevComplete.map((d) => d.protein)), workouts: prevTrain.workouts, workSets: prevTrain.workSets }
        : null,
  };
}

/** True when there's anything to review. */
export const hasData = (s: WeekStats) => s.daysLogged > 0 || s.workSets > 0 || s.weighIns > 0;

/* --------------------------------------------------------------- the words */

const r = Math.round;
const one = (n: number) => Math.round(n * 10) / 10;
const losing = (g: Goal) => g === 'lose' || g === 'lose_slow';
const gaining = (g: Goal) => g === 'gain' || g === 'gain_slow' || g === 'lean_bulk';

/** "Bench Press: 82.5 kg (was 80 kg)", in the reader's unit. */
export function prText(p: WeekStats['prs'][number], unit: WeightUnit): string {
  if (p.timed) return `${p.name}: held ${p.best} s (was ${p.before} s)`;
  const w = (kg: number) => `${one(kgToUnit(kg, unit))} ${unit}`;
  return `${p.name}: ${w(p.best)} (was ${w(p.before)})`;
}

/** The numbers as plain lines, for the AI. */
export function statsText(s: WeekStats): string {
  const lines = [
    `Week: ${s.start} to ${s.end}. Goal: ${s.goal.replace('_', ' ')}. Age: ${s.age}.`,
    `Food logged on ${s.daysLogged}/7 days (${s.completeDays} full days).`,
    s.avgKcal != null ? `Average calories on full days: ${r(s.avgKcal)} (target ${s.calorieTarget}); within 10% of target on ${s.daysOnCalories} days.` : 'No full days of food logged.',
    s.avgProtein != null ? `Average protein: ${r(s.avgProtein)} g (target ${s.proteinTarget} g); hit it on ${s.daysHitProtein} days.` : '',
    s.proteinMealsLogged ? `Meals with ~0.4 g protein per kg body weight: ${s.proteinMealsHit} of ${s.proteinMealsLogged}.` : '',
    s.weekendKcal != null && s.weekdayKcal != null ? `Fri–Sun average ${r(s.weekendKcal)} kcal vs Mon–Thu ${r(s.weekdayKcal)} kcal.` : '',
    s.trendStart != null && s.trendEnd != null ? `Trend weight: ${one(s.trendStart)} → ${one(s.trendEnd)} kg (${s.weighIns} weigh-ins this week).` : `${s.weighIns} weigh-ins this week.`,
    `Strength: ${s.workouts} workout days, ${s.workSets} working sets, ${r(s.volumeKg)} kg volume. Cardio: ${r(s.cardioMinutes)} min.`,
    s.prs.length ? `New personal records: ${s.prs.map((p) => prText(p, 'kg')).join('; ')}.` : 'No new personal records.',
    `Working sets per muscle this week (target 10–20): ${TARGET_MUSCLES.map((m) => `${MUSCLE_NAME[m]} ${one(s.muscleSets[m] ?? 0)}`).join(', ')}.`,
    s.sleepAvg != null ? `Sleep: ${one(s.sleepAvg)} h a night on average.` : 'Sleep not tracked.',
    s.stepsAvg != null ? `Steps: ${r(s.stepsAvg)} a day on average.` : 'Steps not tracked.',
    s.plateaus.length ? `Plateaus detected: ${s.plateaus.join(' | ')}` : '',
    s.previous
      ? `Previous week: food logged ${s.previous.daysLogged}/7 days, ${s.previous.avgKcal != null ? `${r(s.previous.avgKcal)} kcal avg` : 'no full days'}, ${s.previous.avgProtein != null ? `${r(s.previous.avgProtein)} g protein avg` : ''}, ${s.previous.workouts} workouts, ${s.previous.workSets} sets.`
      : 'No data for the previous week.',
  ];
  return lines.filter(Boolean).join('\n');
}

const PROMPT = `You write a weekly check-in for someone using a calorie, protein and gym tracker. Use ONLY the numbers given; never invent data, foods or workouts they didn't log. Write like a good coach texting: plain words, specific numbers, no hype, no emojis, no exclamation marks.
- headline: one sentence summing up the week.
- wins: 2 or 3 real things they did well, each with the number that shows it. If the week was thin, credit what they did do.
- changes: exactly 3, the three that would make the biggest difference next week, most important first. "why" quotes the number that shows the problem; "how" is one concrete action they can do this week (a specific food, set count, reminder, bedtime…).
- focus: one short sentence, the single thing to focus on next week.
Rules: never give medical advice; never mention medication, insulin or GLP-1 doses; never suggest a calorie target below the one they have, skipping meals or fasting harder; if they're under 18, never suggest eating less at all. If food was logged on fewer than 5 days, the first change is to log every day. Respect any dietary restrictions given.`;

const SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    headline: { type: 'string' },
    wins: {
      type: 'array',
      description: '2 or 3 wins.',
      items: { type: 'object', properties: { title: { type: 'string' }, detail: { type: 'string' } }, required: ['title', 'detail'], additionalProperties: false },
    },
    changes: {
      type: 'array',
      description: 'Exactly 3 changes, most important first.',
      items: {
        type: 'object',
        properties: { title: { type: 'string' }, why: { type: 'string' }, how: { type: 'string' } },
        required: ['title', 'why', 'how'],
        additionalProperties: false,
      },
    },
    focus: { type: 'string' },
  },
  required: ['headline', 'wins', 'changes', 'focus'],
  additionalProperties: false,
};

export async function aiReview(s: WeekStats, unit: WeightUnit = 'kg'): Promise<ReviewText> {
  const raw = (await structured({
    system: PROMPT,
    parts: [{ type: 'text', text: `${personalContext(await getPersonal())}\nThey read weights in ${unit}: quote weights in ${unit}.\n\n${statsText(s)}` }],
    schema: SCHEMA,
    toolName: 'weekly_review',
    toolDescription: 'Write the weekly review from the numbers.',
    maxTokens: 1500,
  })) as ReviewText;
  const rules = ruleReview(s, unit);
  const changes = (raw.changes ?? []).filter((c) => c?.title).slice(0, 3);
  // Top up from the rules if the model returned fewer than three.
  for (const c of rules.changes) if (changes.length < 3 && !changes.some((x) => x.title === c.title)) changes.push(c);
  return {
    headline: raw.headline || rules.headline,
    wins: (raw.wins ?? []).filter((w) => w?.title).slice(0, 3),
    changes,
    focus: raw.focus || changes[0]?.title || rules.focus,
  };
}

/** The same review from rules, for when there's no AI key (or the AI fails). */
export function ruleReview(s: WeekStats, unit: WeightUnit = 'kg'): ReviewText {
  const wins: ReviewText['wins'] = [];
  const changes: ReviewText['changes'] = [];
  const kcalOff = s.avgKcal != null ? s.avgKcal - s.calorieTarget : null;
  const trendDelta = s.trendStart != null && s.trendEnd != null ? s.trendEnd - s.trendStart : null;
  const under = TARGET_MUSCLES.filter((m) => (s.muscleSets[m] ?? 0) < VOLUME_TARGET.low).sort((a, b) => (s.muscleSets[a] ?? 0) - (s.muscleSets[b] ?? 0));

  if (s.daysLogged >= 6) wins.push({ title: `Logged ${s.daysLogged} of 7 days`, detail: 'Consistent logging is what makes every other number trustworthy.' });
  if (s.avgProtein != null && s.daysHitProtein >= 4) wins.push({ title: `Hit protein on ${s.daysHitProtein} days`, detail: `Averaged ${r(s.avgProtein)} g against a ${s.proteinTarget} g target.` });
  if (kcalOff != null && Math.abs(kcalOff) <= s.calorieTarget * 0.08) wins.push({ title: 'Calories on target', detail: `Averaged ${r(s.avgKcal as number)} kcal against ${s.calorieTarget}.` });
  if (s.workouts >= 3) wins.push({ title: `${s.workouts} workouts`, detail: `${s.workSets} working sets this week.` });
  if (s.prs.length) wins.push({ title: s.prs.length === 1 ? 'A new personal record' : `${s.prs.length} new personal records`, detail: s.prs.slice(0, 2).map((p) => prText(p, unit)).join('; ') });
  if (trendDelta != null && ((losing(s.goal) && trendDelta <= -0.1) || (gaining(s.goal) && trendDelta >= 0.05))) {
    wins.push({ title: `Trend weight ${trendDelta < 0 ? 'down' : 'up'} ${one(kgToUnit(Math.abs(trendDelta), unit))} ${unit}`, detail: 'Moving the right way for your goal.' });
  }
  if (s.sleepAvg != null && s.sleepAvg >= 7.5) wins.push({ title: `${one(s.sleepAvg)} h of sleep a night`, detail: 'Good sleep makes hunger, training and recovery easier.' });
  if (!wins.length) wins.push({ title: 'You kept going', detail: `${s.daysLogged ? `${s.daysLogged} days logged` : 'You checked in'}: the habit is what everything else builds on.` });

  if (s.daysLogged < 5) changes.push({ title: 'Log every day', why: `Food was logged on ${s.daysLogged} of 7 days, so the real numbers are hidden.`, how: 'Turn on the dinner reminder, and snap a photo before you eat.' });
  if (s.avgProtein != null && s.avgProtein < s.proteinTarget * 0.9) {
    changes.push({ title: `Get protein to ${s.proteinTarget} g`, why: `You averaged ${r(s.avgProtein)} g, ${r(s.proteinTarget - s.avgProtein)} g short.`, how: 'Add a protein food at breakfast: 3 eggs, a cup of Greek yogurt, or a shake.' });
  }
  if (kcalOff != null && !(s.age < 18 && kcalOff > 0) && losing(s.goal) && kcalOff > s.calorieTarget * 0.1) {
    changes.push({ title: 'Bring calories back to target', why: `You averaged ${r(s.avgKcal as number)} kcal, ${r(kcalOff)} over ${s.calorieTarget}.`, how: 'Plan tomorrow’s food the night before in the Planner, snacks included.' });
  }
  if (kcalOff != null && gaining(s.goal) && kcalOff < -s.calorieTarget * 0.1) {
    changes.push({ title: 'Eat up to your target', why: `You averaged ${r(s.avgKcal as number)} kcal, ${r(-kcalOff)} under ${s.calorieTarget}.`, how: 'Add a glass of milk and a handful of nuts each day, about 350 kcal.' });
  }
  if (s.workouts > 0 && under.length) {
    const names = under.slice(0, 2).map((m) => MUSCLE_NAME[m].toLowerCase());
    changes.push({
      title: `More sets for ${names.join(' and ')}`,
      why: `${under.slice(0, 2).map((m) => `${MUSCLE_NAME[m]} ${one(s.muscleSets[m] ?? 0)}`).join(', ')} sets this week, under the 10–20 that grows muscle.`,
      how: `Add 2–3 sets for ${names.join(' and ')} to two of your sessions.`,
    });
  }
  if (s.workouts < 2 && (s.previous?.workouts ?? 0) >= 2) changes.push({ title: 'Get back to 3 workouts', why: `${s.workouts} this week, down from ${s.previous?.workouts}.`, how: 'Put three sessions in your calendar now, even short ones.' });
  if (s.sleepAvg != null && s.sleepAvg < 7) changes.push({ title: 'Sleep 7+ hours', why: `You averaged ${one(s.sleepAvg)} h a night.`, how: 'Pick a lights-out time 8 hours before you get up, and keep it for a week.' });
  if (s.weekendKcal != null && s.weekdayKcal != null && s.weekendKcal - s.weekdayKcal > 300) {
    changes.push({ title: 'Plan the weekend', why: `Fridays to Sundays averaged ${r(s.weekendKcal - s.weekdayKcal)} kcal more than weekdays.`, how: 'Decide Saturday’s meals on Friday, and log them before you eat.' });
  }
  if (s.stepsAvg != null && s.stepsAvg < 6000) changes.push({ title: 'Walk more', why: `You averaged ${r(s.stepsAvg)} steps a day.`, how: 'Add a 15-minute walk after dinner: about 2,000 steps.' });
  const fillers: ReviewText['changes'] = [
    { title: 'Keep the plan', why: 'Your numbers are on track.', how: 'Repeat this week: same targets, same training.' },
    { title: 'Add a vegetable a day', why: 'Fibre and potassium are where most diets fall short.', how: 'Add one serving at lunch or dinner.' },
    { title: 'Weigh in 3 times', why: s.weighIns < 3 ? `${s.weighIns} weigh-ins this week; the trend needs more to be reliable.` : 'Regular weigh-ins keep the trend accurate.', how: 'Weigh in Monday, Wednesday and Friday mornings, after the bathroom.' },
  ];
  for (const f of fillers) if (changes.length < 3) changes.push(f);

  const headline =
    s.daysLogged === 0 && s.workSets === 0
      ? 'A quiet week: let’s get the logging going.'
      : `${s.daysLogged} days logged${s.workouts ? `, ${s.workouts} workout${s.workouts === 1 ? '' : 's'}` : ''}${s.avgKcal != null ? `, ${r(s.avgKcal)} kcal a day` : ''}.`;
  return { headline, wins: wins.slice(0, 3), changes: changes.slice(0, 3), focus: changes[0].title };
}

/* ------------------------------------------------------------- the archive */

export async function savedReviews(): Promise<WeeklyReview[]> {
  const all = await getJsonPref<Record<string, WeeklyReview>>(KEY, {});
  return Object.values(all).sort((a, b) => (a.week < b.week ? 1 : -1));
}

export async function savedReview(week: string): Promise<WeeklyReview | null> {
  return (await getJsonPref<Record<string, WeeklyReview>>(KEY, {}))[week] ?? null;
}

async function save(review: WeeklyReview): Promise<void> {
  const all = await getJsonPref<Record<string, WeeklyReview>>(KEY, {});
  all[review.week] = review;
  const kept = Object.values(all).sort((a, b) => (a.week < b.week ? 1 : -1)).slice(0, KEEP);
  await setJsonPref(KEY, Object.fromEntries(kept.map((x) => [x.week, x])));
}

/**
 * Builds (or rebuilds) the review for a week. With an AI key the AI writes it;
 * if that fails, or there's no key, the rules do. Returns null when there's
 * nothing logged to review.
 */
export async function buildReview(week = reviewWeek(), unit: WeightUnit = 'kg'): Promise<{ review: WeeklyReview | null; aiError: string | null }> {
  const stats = await weekStats(week.start, week.end);
  if (!stats || !hasData(stats)) return { review: null, aiError: null };
  let text: ReviewText;
  let source: WeeklyReview['source'] = 'rules';
  let aiError: string | null = null;
  if (await aiKeyReady()) {
    try {
      text = await aiReview(stats, unit);
      source = 'ai';
    } catch (e) {
      aiError = e instanceof Error ? e.message : 'The AI could not write the review.';
      text = ruleReview(stats, unit);
    }
  } else {
    text = ruleReview(stats, unit);
  }
  const review: WeeklyReview = { week: week.start, generatedAt: Date.now(), source, stats, review: text };
  await save(review);
  return { review, aiError };
}

export async function reviewDismissed(week: string): Promise<boolean> {
  return (await getJsonPref<{ week: string | null }>(DISMISSED_KEY, { week: null })).week === week;
}

export async function dismissReview(week: string): Promise<void> {
  await setJsonPref(DISMISSED_KEY, { week });
}

/** Cheap check for the Today card: anything logged that week at all. */
export async function weekHasData(start: string, end: string): Promise<boolean> {
  const db = await appDb();
  const row = await db.getFirstAsync<{ n: number }>(
    `SELECT (SELECT COUNT(*) FROM meals WHERE day >= ? AND day <= ?) + (SELECT COUNT(*) FROM workout_sets WHERE day >= ? AND day <= ?) AS n`,
    [start, end, start, end],
  );
  return (row?.n ?? 0) > 0;
}

/** "Nov 9 – 15", or "Oct 27 – Nov 2" across months. */
export function weekLabel(start: string): string {
  const end = addDays(start, 6);
  const d = (k: string) => {
    const [y, m, dd] = k.split('-').map(Number);
    return new Date(y, m - 1, dd);
  };
  const month = (k: string) => d(k).toLocaleDateString('en-US', { month: 'short' });
  return month(start) === month(end) ? `${month(start)} ${d(start).getDate()} – ${d(end).getDate()}` : `${month(start)} ${d(start).getDate()} – ${month(end)} ${d(end).getDate()}`;
}
