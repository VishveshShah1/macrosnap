import type { UserProfile, WeightEntry } from './types';
import { clampLeanRate } from './nutrition';
import { paceFromHistory } from './goal';
import { getExercises, getRoutines, saveRoutine } from './db';
import type { LeanBulkProgram } from './routines';
import { SEED_EXERCISES, type MuscleGroup } from './exercises';

/**
 * Lean bulk guidance: categorised tips, a live check-in against your weight
 * trend, and the logic that turns a recommended program into real routines.
 */

export type TipCategory =
  | 'training'
  | 'aesthetics'
  | 'food'
  | 'cardio'
  | 'recovery'
  | 'tracking';

export const TIP_CATEGORY_LABEL: Record<TipCategory, string> = {
  training: 'Training',
  aesthetics: 'Aesthetics',
  food: 'Food',
  cardio: 'Cardio',
  recovery: 'Recovery',
  tracking: 'Tracking',
};

export interface Tip {
  title: string;
  detail: string;
}

/**
 * Supplements are left out on purpose. The evidence-backed ones are fine for
 * most adults, but this app does not know enough about the person holding it —
 * age especially — to recommend them responsibly. Food covers what matters.
 */
export function leanBulkTips(profile: UserProfile | null): Record<TipCategory, Tip[]> {
  const proteinG = profile ? Math.round(profile.weightKg * 2) : null;
  const teen = profile ? profile.age < 18 : false;

  return {
    training: [
      {
        title: 'Beat last week',
        detail:
          'Add a rep, or the smallest weight jump, on your main lifts. The "Last time" card and PR badges show the number to beat.',
      },
      {
        title: '10–20 hard sets per muscle, per week',
        detail: 'Enough volume to grow without running up recovery debt. Warm-up sets do not count.',
      },
      {
        title: 'Mostly 6–12 reps, 1–3 short of failure',
        detail: 'Close enough to failure to count, far enough to keep your form and recover.',
      },
      {
        title: 'Compound lifts first',
        detail: 'Squats, presses, rows and deadlifts while you are fresh; isolation work after.',
      },
      {
        title: 'Bring up your weakest muscle',
        detail: 'Train it first in the session, or add 2–4 extra sets for it each week.',
      },
      {
        title: 'Deload every 6–8 weeks',
        detail: 'One lighter week — about half the sets — lets joints recover so you keep progressing.',
      },
    ],
    aesthetics: [
      {
        title: 'Build the V-taper',
        detail:
          'Wide shoulders and lats over a narrow waist is what reads as "aesthetic". Give those muscles the most attention; the V-taper programs are built around them.',
      },
      {
        title: 'Side delts add width fastest',
        detail:
          'Lateral raises 3–4 times a week, 12–20 reps, light and slow. Nothing widens your frame quicker, and they recover fast enough to train often.',
      },
      {
        title: 'Vertical pulls for width, rows for thickness',
        detail:
          'Pull-ups and pulldowns widen the lats. Rows thicken the middle of the back. You want both, but width matters more for the taper.',
      },
      {
        title: 'Prioritise the upper chest',
        detail:
          'Incline pressing fills out the top of the chest, which is the part that shows in a t-shirt. Lead your chest days with an incline movement.',
      },
      {
        title: 'Don’t skip rear delts',
        detail:
          'They finish the shoulder from the side and back, and pull your shoulders into a posture that looks broader.',
      },
      {
        title: 'Arms: train the long heads',
        detail:
          'Triceps are about two-thirds of your upper arm. Overhead extensions and incline curls stretch the muscle under load, which builds the most size.',
      },
      {
        title: 'Keep the waist tight',
        detail:
          'Train abs for a flat, defined midsection, but skip heavy weighted side bends; they build width exactly where a V-taper wants the least.',
      },
      {
        title: 'Don’t skip legs',
        detail:
          'A big upper body on thin legs looks unbalanced. Keep two leg days and train calves, which most people neglect.',
      },
      {
        title: 'Fix imbalances one side at a time',
        detail:
          'Dumbbells and single-arm or single-leg work stop your stronger side doing all the lifting. Start each set with your weaker side.',
      },
      {
        title: 'Staying lean is half of it',
        detail:
          'Muscle definition only shows at a lower body fat. A slow, lean bulk means you look better as you grow, not just bigger. That’s why your rate is capped.',
      },
    ],
    food: [
      {
        title: proteinG ? `Protein: about ${proteinG} g a day` : 'Protein: about 2 g per kg a day',
        detail: 'Spread over 3–5 meals. Your daily target is already set to this.',
      },
      {
        title: 'Carbs around training',
        detail: 'A carb-rich meal 1–3 hours before and after lifting fuels harder sessions.',
      },
      {
        title: 'Easy calories, real food',
        detail:
          'Oats, rice, potatoes, whole milk, Greek yogurt, peanut butter, olive oil, bananas. Saved meals make repeats one tap.',
      },
      {
        title: 'Drink some calories — the right ones',
        detail: 'Milk or a homemade smoothie beats soda: same energy, plus protein and potassium.',
      },
      {
        title: 'Eat the same on rest days',
        detail: 'Muscle is built during recovery, so keep the surplus steady all week.',
      },
      {
        title: 'Adjust in small steps',
        detail: 'If the trend is off for two weeks, move calories by 100–150 a day — never big jumps.',
      },
    ],
    cardio: [
      {
        title: '2–3 short sessions a week',
        detail: '20–30 minutes of easy cardio keeps you lean on a surplus and helps recovery.',
      },
      {
        title: 'Keep it easy',
        detail: 'You should be able to hold a conversation. Hard intervals eat into leg recovery.',
      },
      {
        title: 'Separate it from leg day',
        detail: 'Do cardio after lifting or on another day, never right before heavy legs.',
      },
      {
        title: 'Walk every day',
        detail: 'Steps are the easiest way to stay lean without affecting your lifting.',
      },
    ],
    recovery: [
      {
        title: teen ? 'Sleep 8–10 hours' : 'Sleep 7–9 hours',
        detail: teen
          ? 'Teens need more than adults, and most of your muscle repair happens asleep.'
          : 'Short sleep lowers strength and shifts weight gain toward fat.',
      },
      {
        title: 'Rest days are part of the plan',
        detail: 'At least one full rest day a week; growth happens between sessions, not during.',
      },
      {
        title: 'Take the full rest between sets',
        detail: '2–3 minutes on big lifts, 1–2 on smaller ones. The rest timer handles it.',
      },
      {
        title: 'Back off when something hurts',
        detail: 'Sharp or joint pain is a signal to swap the exercise, not to push through.',
      },
    ],
    tracking: [
      {
        title: 'Weigh in 3–4 mornings a week',
        detail: 'After the bathroom, before eating. One weigh-in is noise; the weekly trend is signal.',
      },
      {
        title: 'Judge by the trend, not the day',
        detail: 'Water and salt swing the scale 1–2 kg overnight. The check-in uses your average.',
      },
      {
        title: 'Log every working set',
        detail: 'PRs and the progression graphs only work if the data is there.',
      },
      {
        title: 'Monthly progress photos',
        detail: 'Same light, same pose. The mirror shows a lean bulk better than the scale does.',
      },
    ],
  };
}

/** Muscle groups in display order, for the weekly volume breakdown. */
export const VOLUME_GROUPS: { key: MuscleGroup; label: string }[] = [
  { key: 'shoulders', label: 'Shoulders' },
  { key: 'back', label: 'Back' },
  { key: 'chest', label: 'Chest' },
  { key: 'arms', label: 'Arms' },
  { key: 'legs', label: 'Legs' },
  { key: 'core', label: 'Core' },
];

const MUSCLE_BY_NAME = new Map(SEED_EXERCISES.map((e) => [e.name, e.muscleGroup]));

/**
 * Hard sets per muscle group per week for a program. This is the quickest way
 * to tell whether a program is actually built for aesthetics: a V-taper program
 * should show shoulders and back on top, not legs.
 */
export function weeklySetsByMuscle(program: LeanBulkProgram): Record<MuscleGroup, number> {
  const out: Record<MuscleGroup, number> = {
    chest: 0,
    back: 0,
    shoulders: 0,
    legs: 0,
    arms: 0,
    core: 0,
    cardio: 0,
  };
  for (const day of program.days) {
    for (const item of day.exercises) {
      const group = MUSCLE_BY_NAME.get(item.name);
      if (group) out[group] += item.sets;
    }
  }
  return out;
}

export type CheckInStatus = 'no-data' | 'too-slow' | 'on-track' | 'too-fast' | 'losing';

export interface CheckIn {
  status: CheckInStatus;
  targetKgPerWeek: number;
  actualKgPerWeek: number | null;
  /** Suggested change to the daily calorie target, 0 when none is needed. */
  adjustKcal: number;
  headline: string;
  detail: string;
}

/** kcal/day per kg/week of change: 7700 kcal per kg, over 7 days. */
const KCAL_PER_KG_WEEK = 1100;

function roundTo50(n: number): number {
  return Math.round(n / 50) * 50;
}

/**
 * Compares the real weight trend to the chosen rate and suggests a nudge.
 * Adjustments are capped at 250 kcal so one noisy fortnight cannot swing the
 * plan; the advice is to move in small steps and check again.
 */
export function leanBulkCheckIn(profile: UserProfile, weights: WeightEntry[]): CheckIn {
  const target = clampLeanRate(profile.leanRateKgPerWeek);
  const actual = paceFromHistory(weights);

  if (actual === null) {
    return {
      status: 'no-data',
      targetKgPerWeek: target,
      actualKgPerWeek: null,
      adjustKcal: 0,
      headline: 'Not enough weigh-ins yet',
      detail:
        'Log your weight in Trends a few mornings a week. After about two weeks this check-in will tell you whether to adjust.',
    };
  }

  const gap = target - actual;
  const raw = Math.min(250, Math.max(-250, gap * KCAL_PER_KG_WEEK));
  const adjust = roundTo50(raw);

  if (actual < 0) {
    return {
      status: 'losing',
      targetKgPerWeek: target,
      actualKgPerWeek: actual,
      adjustKcal: Math.max(150, adjust),
      headline: 'You are losing weight, not gaining',
      detail: `Your intake is below maintenance. Add about ${Math.max(150, adjust)} kcal a day and check again in two weeks.`,
    };
  }
  if (actual < target * 0.5) {
    return {
      status: 'too-slow',
      targetKgPerWeek: target,
      actualKgPerWeek: actual,
      adjustKcal: Math.max(100, adjust),
      headline: 'Gaining slower than planned',
      detail: `Add about ${Math.max(100, adjust)} kcal a day — a glass of milk or a spoon of peanut butter covers it.`,
    };
  }
  if (actual > target * 1.5) {
    return {
      status: 'too-fast',
      targetKgPerWeek: target,
      actualKgPerWeek: actual,
      adjustKcal: Math.min(-100, adjust),
      headline: 'Gaining faster than planned',
      detail: `Some of that is likely fat. Trim about ${Math.abs(Math.min(-100, adjust))} kcal a day to stay lean.`,
    };
  }
  return {
    status: 'on-track',
    targetKgPerWeek: target,
    actualKgPerWeek: actual,
    adjustKcal: 0,
    headline: 'Right on track',
    detail: 'Your trend matches your target. Keep eating and training exactly as you are.',
  };
}

/**
 * Turns a recommended program into saved routines with set targets. Days that
 * already exist by name are skipped, so adding the same program twice is safe.
 * Returns the new routines' ids (empty when nothing was added): the voice
 * assistant's Undo deletes exactly those.
 */
export async function addProgramToRoutines(program: LeanBulkProgram): Promise<number[]> {
  const [exercises, existing] = await Promise.all([getExercises(), getRoutines()]);
  const idByName = new Map(exercises.map((e) => [e.name.toLowerCase(), e.id]));
  const existingNames = new Set(existing.map((r) => r.name));

  const added: number[] = [];
  for (const day of program.days) {
    if (existingNames.has(day.name)) continue;
    const ids: number[] = [];
    const sets: Record<number, number> = {};
    for (const item of day.exercises) {
      const id = idByName.get(item.name.toLowerCase());
      if (id == null) continue;
      ids.push(id);
      sets[id] = item.sets;
    }
    if (ids.length > 0) {
      added.push(await saveRoutine(day.name, [day.dayOfWeek], ids, sets, true));
    }
  }
  return added;
}
