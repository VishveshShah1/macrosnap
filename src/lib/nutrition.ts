import type { Activity, Goal, Sex, FoodItem, Totals, UserProfile } from './types';
import type { MicroKey } from './micros';
import { EMPTY_TOTALS } from './types';
import { potassiumBaseline } from './dri';

/** Mifflin-St Jeor. The most widely validated BMR estimator for the general population. */
export function bmr(sex: Sex, weightKg: number, heightCm: number, age: number): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === 'male' ? base + 5 : base - 161;
}

export const ACTIVITY_FACTORS: Record<Activity, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export const ACTIVITY_LABELS: Record<Activity, string> = {
  sedentary: 'Sedentary — desk job, little exercise',
  light: 'Light — exercise 1-3 days/week',
  moderate: 'Moderate — exercise 3-5 days/week',
  active: 'Active — exercise 6-7 days/week',
  very_active: 'Very active — physical job or 2x/day training',
};

/**
 * Lean bulk: gaining at a rate you choose, slow enough that most of it is muscle.
 *
 * The rate is what defines a lean bulk, so unlike the other goals it has no fixed
 * calorie delta — the surplus is derived from the rate. The ceiling is
 * deliberately modest: past roughly half a kilo a week, the extra weight is
 * overwhelmingly fat no matter how hard you train, which is the opposite of lean.
 */
export const LEAN_BULK = {
  minKgPerWeek: 0.05,
  maxKgPerWeek: 0.5,
  defaultKgPerWeek: 0.2,
} as const;

/** 7700 kcal ~= 1 kg of body mass, spread across 7 days. */
const KCAL_PER_KG_PER_DAY = 7700 / 7;

/** kcal/day applied on top of TDEE. 7700 kcal ~= 1 kg of body mass. */
export const GOAL_DELTAS: Record<Goal, number> = {
  lose: -500,
  lose_slow: -250,
  maintain: 0,
  gain_slow: 250,
  gain: 500,
  // Placeholder at the default rate; always read through dailyDeltaFor().
  lean_bulk: Math.round(LEAN_BULK.defaultKgPerWeek * KCAL_PER_KG_PER_DAY),
};

export const GOAL_LABELS: Record<Goal, string> = {
  lose: 'Lose weight — about 0.5 kg/week',
  lose_slow: 'Lose slowly — about 0.25 kg/week',
  maintain: 'Maintain current weight',
  gain_slow: 'Gain slowly — about 0.25 kg/week',
  gain: 'Gain weight — about 0.5 kg/week',
  lean_bulk: 'Lean bulk — build muscle, keep fat gain minimal',
};

export function clampLeanRate(kgPerWeek: number | undefined): number {
  const rate = Number.isFinite(kgPerWeek) ? (kgPerWeek as number) : LEAN_BULK.defaultKgPerWeek;
  return Math.min(LEAN_BULK.maxKgPerWeek, Math.max(LEAN_BULK.minKgPerWeek, rate));
}

/** The daily calorie delta a goal implies. Lean bulk reads it from the rate. */
export function dailyDeltaFor(goal: Goal, leanRateKgPerWeek?: number): number {
  if (goal !== 'lean_bulk') return GOAL_DELTAS[goal];
  return Math.round(clampLeanRate(leanRateKgPerWeek) * KCAL_PER_KG_PER_DAY);
}

export type LeanBand = 'slow' | 'lean' | 'fast' | 'aggressive';

/**
 * How "lean" a chosen rate actually is, judged against bodyweight rather than a
 * flat number — half a kilo a month is a crawl for a 100 kg lifter and a
 * reasonable pace for a 55 kg one. Bands follow the usual guidance of roughly
 * 0.5–1% of bodyweight per month for a lean gain.
 */
export function leanBulkBand(
  kgPerWeek: number,
  weightKg: number,
): { band: LeanBand; percentPerMonth: number; label: string; detail: string } {
  const perMonthKg = kgPerWeek * (30.4 / 7);
  const percentPerMonth = weightKg > 0 ? (perMonthKg / weightKg) * 100 : 0;

  if (percentPerMonth < 0.5) {
    return {
      band: 'slow',
      percentPerMonth,
      label: 'Very lean',
      detail: 'Minimal fat gain, but muscle comes slowly. Suits experienced lifters.',
    };
  }
  if (percentPerMonth <= 1.0) {
    return {
      band: 'lean',
      percentPerMonth,
      label: 'Lean — the sweet spot',
      detail: 'Enough surplus to build muscle steadily while keeping fat gain low.',
    };
  }
  if (percentPerMonth <= 1.5) {
    return {
      band: 'fast',
      percentPerMonth,
      label: 'Fast lean bulk',
      detail: 'Works best if you are fairly new to lifting and gain muscle quickly.',
    };
  }
  return {
    band: 'aggressive',
    percentPerMonth,
    label: 'Faster than lean',
    detail: 'At this pace a noticeable share of the gain will be fat. Slow it down to stay lean.',
  };
}

export function tdee(sex: Sex, weightKg: number, heightCm: number, age: number, activity: Activity): number {
  return bmr(sex, weightKg, heightCm, age) * ACTIVITY_FACTORS[activity];
}

/**
 * Never prescribe a target below a safe floor, even if the goal delta asks for it.
 * A very light person on an aggressive cut can otherwise be handed a dangerous number.
 */
export function safeFloor(sex: Sex): number {
  return sex === 'male' ? 1500 : 1200;
}

export function buildTargets(input: {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activity: Activity;
  goal: Goal;
  /** Required for 'lean_bulk'; ignored otherwise. */
  leanRateKgPerWeek?: number;
  /** Maintenance from another estimation method (targets.ts); Mifflin-St Jeor when absent. */
  maintenanceOverride?: { bmr: number; tdee: number };
  /** Protein/carbs/fat as % of calories (a diet preset); per-kg protein when absent. */
  split?: [number, number, number];
}): Pick<
  UserProfile,
  'calorieTarget' | 'proteinTarget' | 'carbTarget' | 'fatTarget' | 'potassiumTarget'
> & {
  tdee: number;
  bmr: number;
  flooredAt: number | null;
  /** kcal/day applied on top of maintenance, after any lean-bulk rate. */
  dailyDelta: number;
} {
  const { sex, age, heightCm, weightKg, activity, goal, leanRateKgPerWeek } = input;
  const basal = input.maintenanceOverride?.bmr ?? bmr(sex, weightKg, heightCm, age);
  const maintenance = input.maintenanceOverride?.tdee ?? basal * ACTIVITY_FACTORS[activity];
  const dailyDelta = dailyDeltaFor(goal, leanRateKgPerWeek);
  const raw = maintenance + dailyDelta;
  const floor = safeFloor(sex);
  const calorieTarget = Math.round(Math.max(raw, floor));
  const flooredAt = raw < floor ? floor : null;

  // Protein is set per kg of bodyweight. It is highest on a deficit (protecting
  // lean mass) and on a lean bulk (the whole point is building it); fat gets a
  // fixed share of energy, and carbohydrate — the fuel for training — takes the
  // remainder.
  const proteinPerKg =
    goal === 'lose' || goal === 'lose_slow' || goal === 'lean_bulk' ? 2.0 : 1.8;
  let proteinTarget = Math.round(weightKg * proteinPerKg);
  let fatTarget = Math.round((calorieTarget * 0.27) / 9);
  let carbTarget = Math.max(0, Math.round((calorieTarget - proteinTarget * 4 - fatTarget * 9) / 4));
  if (input.split) {
    // A diet preset fixes the shares instead.
    proteinTarget = Math.round((calorieTarget * input.split[0]) / 400);
    carbTarget = Math.round((calorieTarget * input.split[1]) / 400);
    fatTarget = Math.round((calorieTarget * input.split[2]) / 900);
  }

  return {
    calorieTarget,
    proteinTarget,
    carbTarget,
    fatTarget,
    potassiumTarget: potassiumTarget(sex, weightKg, heightCm, age),
    tdee: maintenance,
    bmr: basal,
    flooredAt,
    dailyDelta,
  };
}

/** Weeks of projection for the onboarding "here's your plan" curve. */
export function projectWeight(weightKg: number, dailyDelta: number, weeks = 12): { week: number; kg: number }[] {
  const perWeekKg = (dailyDelta * 7) / 7700;
  return Array.from({ length: weeks + 1 }, (_, w) => ({
    week: w,
    kg: Math.round((weightKg + perWeekKg * w) * 10) / 10,
  }));
}

export function sumItems(items: FoodItem[]): Totals {
  return items.reduce<Totals>(
    (acc, it) => ({
      calories: acc.calories + (it.calories || 0),
      protein_g: acc.protein_g + (it.protein_g || 0),
      carbs_g: acc.carbs_g + (it.carbs_g || 0),
      fat_g: acc.fat_g + (it.fat_g || 0),
      sugar_g: acc.sugar_g + (it.sugar_g || 0),
      sodium_mg: acc.sodium_mg + (it.sodium_mg || 0),
      potassium_mg: acc.potassium_mg + (it.potassium_mg || 0),
    }),
    { ...EMPTY_TOTALS },
  );
}

export function addTotals(a: Totals, b: Totals): Totals {
  return {
    calories: a.calories + b.calories,
    protein_g: a.protein_g + b.protein_g,
    carbs_g: a.carbs_g + b.carbs_g,
    fat_g: a.fat_g + b.fat_g,
    sugar_g: a.sugar_g + b.sugar_g,
    sodium_mg: a.sodium_mg + b.sodium_mg,
    potassium_mg: a.potassium_mg + b.potassium_mg,
  };
}

export function roundTotals(t: Totals): Totals {
  return {
    calories: Math.round(t.calories),
    protein_g: Math.round(t.protein_g),
    carbs_g: Math.round(t.carbs_g),
    fat_g: Math.round(t.fat_g),
    sugar_g: Math.round(t.sugar_g),
    sodium_mg: Math.round(t.sodium_mg),
    potassium_mg: Math.round(t.potassium_mg),
  };
}

/**
 * Scales every quantity on an item — macros, sugar, sodium, potassium and the
 * micronutrient panel — by the same factor. One function so nothing gets left
 * behind: grams edits on the review card and recipe servings both use it.
 */
export function scaleItem(item: FoodItem, factor: number): FoodItem {
  const r1 = (v: number) => Math.round(v * factor * 10) / 10;
  const out: FoodItem = {
    ...item,
    estimated_grams: Math.round(item.estimated_grams * factor * 10) / 10,
    calories: Math.round(item.calories * factor),
    protein_g: r1(item.protein_g),
    carbs_g: r1(item.carbs_g),
    fat_g: r1(item.fat_g),
  };
  if (item.indian) out.indian = { ...item.indian, amount: item.indian.amount * factor };
  if (item.sugar_g !== undefined) out.sugar_g = r1(item.sugar_g);
  if (item.sodium_mg !== undefined) out.sodium_mg = Math.round(item.sodium_mg * factor);
  if (item.potassium_mg !== undefined) out.potassium_mg = Math.round(item.potassium_mg * factor);
  if (item.micros) {
    out.micros = Object.fromEntries(
      Object.entries(item.micros).map(([k, v]) => [k, Math.round((v ?? 0) * factor * 1000) / 1000]),
    ) as Partial<Record<MicroKey, number>>;
  }
  return out;
}

/** Adds up the detailed micronutrient panel across a set of items. */
export function sumMicros(items: FoodItem[]): Partial<Record<MicroKey, number>> {
  const out: Partial<Record<MicroKey, number>> = {};
  for (const item of items) {
    if (!item.micros) continue;
    for (const [key, value] of Object.entries(item.micros)) {
      if (typeof value !== 'number' || !Number.isFinite(value)) continue;
      const k = key as MicroKey;
      out[k] = (out[k] ?? 0) + value;
    }
  }
  return out;
}

/**
 * Potassium target.
 *
 * The official figure is an Adequate Intake, not an RDA, and it is a flat number
 * per sex — 3400 mg for men and 2600 mg for women (NASEM, 2019). There is no
 * accepted weight-based formula, so rather than invent one, the AI is scaled by
 * body surface area against a reference adult and held within a sane band. A
 * bigger body eats more food and therefore more potassium; the scaling reflects
 * that without pretending to a precision the evidence does not support.
 */
export function potassiumTarget(sex: Sex, weightKg: number, heightCm: number, age = 30): number {
  // The AI itself depends on life stage: 3000 mg for boys 14-18, 3400 for men.
  const baseline = potassiumBaseline(sex, age);

  // Du Bois body surface area.
  const bsa = 0.007184 * Math.pow(heightCm, 0.725) * Math.pow(weightKg, 0.425);
  const referenceBsa =
    sex === 'male'
      ? 0.007184 * Math.pow(175, 0.725) * Math.pow(70, 0.425)
      : 0.007184 * Math.pow(162, 0.725) * Math.pow(60, 0.425);

  const factor = Math.min(1.25, Math.max(0.85, bsa / referenceBsa));
  // Round to the nearest 50 mg so the target reads like a target, not a measurement.
  return Math.round((baseline * factor) / 50) * 50;
}

/**
 * Reference ceilings used only for warnings — deliberately not shown as goals,
 * because a daily "target" for sugar or salt invites people to eat up to it.
 */
export const SUGAR_WARN_G = 50; // WHO free-sugar guidance sits near 25-50 g
export const SODIUM_WARN_MG = 2300; // Common upper limit for adults
