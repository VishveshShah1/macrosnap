import { addDays, dayKey } from './day';
import { getDailyCalories, getWeights } from './db';
import { dailyDeltaFor, safeFloor } from './nutrition';
import { getJsonPref, setJsonPref } from './settings';
import type { UserProfile } from './types';

/**
 * Adaptive maintenance — MyNetDiary's "Advanced Autopilot", MacroFactor's core.
 *
 * Formulas estimate what you burn; your own log measures it. Over a few weeks,
 * energy balance says: maintenance = average intake − (weight change × 7700
 * kcal/kg) / days. Weight comes from a least-squares trend line, not the first
 * and last weigh-in, so a salty dinner or a big glass of water before stepping
 * on the scale does not swing the answer.
 *
 * Deliberately conservative: it needs at least two weeks of logging and a
 * spread of weigh-ins, blends toward the formula when data is thin, ignores
 * days that look half-logged, moves the target by at most 250 kcal per weekly
 * check-in, and never goes below the safety floor.
 */
export const WINDOW_DAYS = 28;
export const MIN_LOGGED_DAYS = 10;
export const MIN_WEIGH_INS = 3;
export const MIN_WEIGH_SPAN_DAYS = 10;
export const MAX_WEEKLY_CHANGE = 250;
const KCAL_PER_KG = 7700;

export interface AdaptiveEstimate {
  ok: boolean;
  /** Why there is no estimate yet, or caveats about the one given. */
  reasons: string[];
  loggedDays: number;
  weighIns: number;
  avgIntake: number;
  /** Trend weight change per week, kg (negative = losing). */
  trendKgPerWeek: number;
  /** Maintenance measured from your data alone. */
  measuredTdee: number;
  /** Measured blended with the formula, by how much data there is. */
  tdee: number;
  currentTarget: number;
  /** New target: tdee + your goal's delta, capped and floored. */
  suggestedTarget: number;
}

function slopePerDay(points: { x: number; y: number }[]): number {
  const n = points.length;
  const mx = points.reduce((s, p) => s + p.x, 0) / n;
  const my = points.reduce((s, p) => s + p.y, 0) / n;
  let num = 0;
  let den = 0;
  for (const p of points) {
    num += (p.x - mx) * (p.y - my);
    den += (p.x - mx) ** 2;
  }
  return den === 0 ? 0 : num / den;
}

function dayIndex(day: string, origin: string): number {
  return Math.round((Date.parse(`${day}T12:00:00`) - Date.parse(`${origin}T12:00:00`)) / 86_400_000);
}

export async function estimateMaintenance(profile: UserProfile, formulaTdee: number, today = dayKey()): Promise<AdaptiveEstimate> {
  // The window ends yesterday: today's log is still being filled in.
  const end = addDays(today, -1);
  const start = addDays(end, -(WINDOW_DAYS - 1));
  const days = Array.from({ length: WINDOW_DAYS }, (_, i) => addDays(start, i));

  const calories = await getDailyCalories(days);
  // A day far under target is almost always a day that was only half logged;
  // counting it would make maintenance look lower than it is.
  const threshold = profile.calorieTarget * 0.4;
  const logged = days.map((d) => calories[d] ?? 0).filter((c) => c >= threshold);
  const loggedDays = logged.length;
  const avgIntake = loggedDays ? logged.reduce((s, c) => s + c, 0) / loggedDays : 0;

  const weights = (await getWeights(120)).filter((w) => w.day >= addDays(start, -3) && w.day <= today);
  const points = weights.map((w) => ({ x: dayIndex(w.day, start), y: w.weightKg }));
  const span = points.length ? Math.max(...points.map((p) => p.x)) - Math.min(...points.map((p) => p.x)) : 0;

  const reasons: string[] = [];
  if (loggedDays < MIN_LOGGED_DAYS) reasons.push(`Log food on at least ${MIN_LOGGED_DAYS} days (you have ${loggedDays} in the last 4 weeks).`);
  if (points.length < MIN_WEIGH_INS || span < MIN_WEIGH_SPAN_DAYS) {
    reasons.push(`Weigh in at least ${MIN_WEIGH_INS} times across ${MIN_WEIGH_SPAN_DAYS}+ days (Trends tab).`);
  }

  const base = {
    loggedDays,
    weighIns: points.length,
    avgIntake: Math.round(avgIntake),
    currentTarget: profile.calorieTarget,
  };
  if (reasons.length) {
    return { ...base, ok: false, reasons, trendKgPerWeek: 0, measuredTdee: 0, tdee: Math.round(formulaTdee), suggestedTarget: profile.calorieTarget };
  }

  const slope = slopePerDay(points); // kg per day
  const measuredTdee = avgIntake - slope * KCAL_PER_KG;
  // Trust the measurement more as data accumulates (fully at ~3 weeks of logs).
  const w = Math.min(1, loggedDays / 21);
  const tdee = w * measuredTdee + (1 - w) * formulaTdee;

  const goalTarget = tdee + dailyDeltaFor(profile.goal, profile.leanRateKgPerWeek);
  const capped = Math.max(
    profile.calorieTarget - MAX_WEEKLY_CHANGE,
    Math.min(profile.calorieTarget + MAX_WEEKLY_CHANGE, goalTarget),
  );
  const suggestedTarget = Math.round(Math.max(safeFloor(profile.sex), capped) / 10) * 10;

  if (loggedDays < 21) reasons.push('Still blending with the formula estimate — accuracy improves with every week you log.');
  if (Math.abs(goalTarget - capped) > 1) reasons.push(`Capped at ${MAX_WEEKLY_CHANGE} kcal of change per week; next check-in can move it further.`);

  return {
    ...base,
    ok: true,
    reasons,
    trendKgPerWeek: Math.round(slope * 7 * 100) / 100,
    measuredTdee: Math.round(measuredTdee),
    tdee: Math.round(tdee),
    suggestedTarget,
  };
}

/* -------------------------------------------------------- check-ins */

const KEY = 'macrosnap.adaptiveCheckin';

export interface CheckinState {
  enabled: boolean;
  /** Day of the last accepted or dismissed check-in. */
  lastCheckin: string | null;
}

export const getCheckinState = () => getJsonPref<CheckinState>(KEY, { enabled: true, lastCheckin: null });
export const setCheckinState = (s: CheckinState) => setJsonPref(KEY, s);

/** A check-in is due weekly, when enabled and there is a meaningful change to offer. */
export function checkinDue(state: CheckinState, est: AdaptiveEstimate, today = dayKey()): boolean {
  if (!state.enabled || !est.ok) return false;
  if (Math.abs(est.suggestedTarget - est.currentTarget) < 50) return false;
  return !state.lastCheckin || today >= addDays(state.lastCheckin, 7);
}

/**
 * New base macros for a new calorie target: protein stays (it is set by body
 * weight, not by appetite), fat keeps its share of calories, carbs take the rest.
 */
export function rescaleMacros(profile: UserProfile, calories: number) {
  const fatShare = profile.calorieTarget > 0 ? (profile.fatTarget * 9) / profile.calorieTarget : 0.27;
  const fat = Math.round((calories * fatShare) / 9);
  const carbs = Math.max(0, Math.round((calories - profile.proteinTarget * 4 - fat * 9) / 4));
  return { calorieTarget: calories, proteinTarget: profile.proteinTarget, carbTarget: carbs, fatTarget: fat };
}
