import type { Sex, UserProfile, WeightEntry, WeightGoal } from './types';
import { safeFloor, tdee } from './nutrition';
import { dayKey } from './day';

/** Energy equivalent of one kilogram of body mass, the standard planning figure. */
export const KCAL_PER_KG = 7700;

export type Feasibility = 'comfortable' | 'aggressive' | 'unsafe' | 'past' | 'reached';

export interface GoalPlan {
  daysRemaining: number;
  kgToGo: number;
  requiredKgPerWeek: number;
  /** kcal/day relative to maintenance. Negative means a deficit. */
  requiredDailyDelta: number;
  maintenance: number;
  /** What the daily target becomes once safety limits are applied. */
  adjustedCalorieTarget: number;
  feasibility: Feasibility;
  cappedBy: 'safe-rate' | 'calorie-floor' | null;
  /** Pace from actual weigh-ins, kg/week. Null until there are two spread far enough apart. */
  actualKgPerWeek: number | null;
  projectedDate: string | null;
  onTrack: boolean | null;
  headline: string;
  detail: string;
}

/**
 * Safe rates of change. Losing faster than about 1% of bodyweight per week costs
 * lean mass; gaining faster than ~0.5 kg/week is mostly fat. These are the limits
 * the planner refuses to exceed no matter what date is chosen.
 */
export function safeLossKgPerWeek(weightKg: number): number {
  return Math.min(weightKg * 0.01, 1.0);
}
export const SAFE_GAIN_KG_PER_WEEK = 0.5;

function daysBetween(from: string, to: string): number {
  const [fy, fm, fd] = from.split('-').map(Number);
  const [ty, tm, td] = to.split('-').map(Number);
  const a = new Date(fy, fm - 1, fd).getTime();
  const b = new Date(ty, tm - 1, td).getTime();
  return Math.round((b - a) / 86_400_000);
}

function addDaysToKey(key: string, delta: number): string {
  const [y, m, d] = key.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + delta);
  return dayKey(date);
}

/** Least-squares slope over recent weigh-ins, converted to kg/week. */
export function paceFromHistory(weights: WeightEntry[]): number | null {
  if (weights.length < 2) return null;
  const recent = weights.slice(-14);
  const first = recent[0];
  const spanDays = daysBetween(first.day, recent[recent.length - 1].day);
  // Under a week of data says more about hydration than about fat mass.
  if (spanDays < 7) return null;

  const xs = recent.map((w) => daysBetween(first.day, w.day));
  const ys = recent.map((w) => w.weightKg);
  const n = xs.length;
  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - meanX) * (ys[i] - meanY);
    den += (xs[i] - meanX) ** 2;
  }
  if (den === 0) return null;
  return (num / den) * 7;
}

export function buildGoalPlan(
  profile: UserProfile,
  goal: WeightGoal,
  currentWeightKg: number,
  weights: WeightEntry[],
): GoalPlan {
  const today = dayKey();
  const daysRemaining = daysBetween(today, goal.targetDate);
  const kgToGo = goal.targetWeightKg - currentWeightKg;
  const losing = kgToGo < 0;

  const maintenance = tdee(
    profile.sex,
    currentWeightKg,
    profile.heightCm,
    profile.age,
    profile.activity,
  );
  const floor = safeFloor(profile.sex as Sex);

  const actualKgPerWeek = paceFromHistory(weights);

  // Goal already met, within a small tolerance.
  if (Math.abs(kgToGo) < 0.3) {
    return {
      daysRemaining,
      kgToGo,
      requiredKgPerWeek: 0,
      requiredDailyDelta: 0,
      maintenance,
      adjustedCalorieTarget: Math.round(maintenance),
      feasibility: 'reached',
      cappedBy: null,
      actualKgPerWeek,
      projectedDate: null,
      onTrack: true,
      headline: 'Goal reached',
      detail: `You are at your target of ${goal.targetWeightKg} kg. Target set to maintenance.`,
    };
  }

  if (daysRemaining <= 0) {
    return {
      daysRemaining,
      kgToGo,
      requiredKgPerWeek: 0,
      requiredDailyDelta: 0,
      maintenance,
      adjustedCalorieTarget: profile.calorieTarget,
      feasibility: 'past',
      cappedBy: null,
      actualKgPerWeek,
      projectedDate: null,
      onTrack: false,
      headline: 'Target date has passed',
      detail: `Still ${Math.abs(kgToGo).toFixed(1)} kg to go. Pick a new date to get a fresh plan.`,
    };
  }

  const weeksRemaining = daysRemaining / 7;
  const rawKgPerWeek = kgToGo / weeksRemaining;

  const limit = losing ? -safeLossKgPerWeek(currentWeightKg) : SAFE_GAIN_KG_PER_WEEK;
  const exceedsSafeRate = losing ? rawKgPerWeek < limit : rawKgPerWeek > limit;
  const cappedKgPerWeek = exceedsSafeRate ? limit : rawKgPerWeek;

  const rawDailyDelta = (cappedKgPerWeek * KCAL_PER_KG) / 7;
  let adjusted = maintenance + rawDailyDelta;
  let cappedBy: GoalPlan['cappedBy'] = exceedsSafeRate ? 'safe-rate' : null;

  if (adjusted < floor) {
    adjusted = floor;
    cappedBy = 'calorie-floor';
  }

  // What the capped plan actually delivers, which is what we report.
  const achievableDailyDelta = adjusted - maintenance;
  const achievableKgPerWeek = (achievableDailyDelta * 7) / KCAL_PER_KG;

  const projectedDate =
    achievableKgPerWeek !== 0 && Math.sign(achievableKgPerWeek) === Math.sign(kgToGo)
      ? addDaysToKey(today, Math.round((kgToGo / achievableKgPerWeek) * 7))
      : null;

  const feasibility: Feasibility = exceedsSafeRate
    ? 'unsafe'
    : Math.abs(rawKgPerWeek) > Math.abs(limit) * 0.75
      ? 'aggressive'
      : 'comfortable';

  const onTrack =
    actualKgPerWeek === null
      ? null
      : losing
        ? actualKgPerWeek <= achievableKgPerWeek * 0.7
        : actualKgPerWeek >= achievableKgPerWeek * 0.7;

  const verb = losing ? 'lose' : 'gain';
  const headline = `${Math.abs(kgToGo).toFixed(1)} kg to ${verb} in ${daysRemaining} days`;

  let detail: string;
  if (cappedBy === 'safe-rate') {
    detail = `That pace needs ${Math.abs(rawKgPerWeek).toFixed(2)} kg/week, which is faster than is safe. Capped at ${Math.abs(limit).toFixed(2)} kg/week${projectedDate ? `, reaching your goal around ${projectedDate}` : ''}.`;
  } else if (cappedBy === 'calorie-floor') {
    detail = `Hitting that date would need fewer than ${floor} kcal/day, which is not safe to hold. Held at ${floor}${projectedDate ? `, reaching your goal around ${projectedDate}` : ''}.`;
  } else {
    detail = `Eat ${Math.round(adjusted)} kcal/day — ${achievableDailyDelta < 0 ? 'a deficit of' : 'a surplus of'} ${Math.abs(Math.round(achievableDailyDelta))} kcal against your ${Math.round(maintenance)} kcal maintenance.`;
  }

  return {
    daysRemaining,
    kgToGo,
    requiredKgPerWeek: cappedKgPerWeek,
    requiredDailyDelta: achievableDailyDelta,
    maintenance,
    adjustedCalorieTarget: Math.round(adjusted),
    feasibility,
    cappedBy,
    actualKgPerWeek,
    projectedDate,
    onTrack,
    headline,
    detail,
  };
}
