import { addDays, dayKey } from './day';
import { getJsonPref, setJsonPref } from './settings';
import { appDb } from './db';
import type { MealCategory } from './types';

/**
 * Blood sugar tools (MyNetDiary's diabetes tracker). Readings are the
 * `glucose` health tracker, stored in mmol/L, with the reading's context
 * ("before a meal"…) in the entry's text field. Insulin is the `insulin`
 * tracker. Nothing here calculates a dose.
 *
 * Default ranges are Diabetes Canada's 2018 targets for most adults with
 * diabetes: 4.0-7.0 mmol/L fasting or before meals, 5.0-10.0 two hours after.
 * Targets are individual, so they are editable.
 */

export const GLUCOSE_TAGS = [
  { id: 'fasting', label: 'Fasting' },
  { id: 'before_meal', label: 'Before a meal' },
  { id: 'after_meal', label: '2 h after a meal' },
  { id: 'bedtime', label: 'Bedtime' },
  { id: 'other', label: 'Other' },
] as const;
export type GlucoseTag = (typeof GLUCOSE_TAGS)[number]['id'];

export const INSULIN_TAGS = [
  { id: 'rapid', label: 'Rapid / mealtime' },
  { id: 'long', label: 'Long-acting' },
  { id: 'mixed', label: 'Premixed' },
] as const;

export function tagLabel(id: string | null | undefined): string {
  return [...GLUCOSE_TAGS, ...INSULIN_TAGS].find((t) => t.id === id)?.label ?? '';
}

export interface GlucoseSettings {
  enabled: boolean;
  unit: 'mmol' | 'mgdl';
  preLow: number;
  preHigh: number;
  postLow: number;
  postHigh: number;
  /** Optional carb budget per meal, in grams; null = no budget for that meal. */
  carbBudget: Partial<Record<MealCategory, number | null>>;
}

export const GLUCOSE_KEY = 'macrosnap.glucose';
const DEFAULTS: GlucoseSettings = { enabled: false, unit: 'mmol', preLow: 4.0, preHigh: 7.0, postLow: 5.0, postHigh: 10.0, carbBudget: {} };

export function getGlucoseSettings(): Promise<GlucoseSettings> {
  return getJsonPref(GLUCOSE_KEY, DEFAULTS);
}

export function setGlucoseSettings(s: GlucoseSettings): Promise<void> {
  return setJsonPref(GLUCOSE_KEY, s);
}

export const MGDL_PER_MMOL = 18.016;

export function formatGlucose(mmol: number, unit: GlucoseSettings['unit']): string {
  return unit === 'mgdl' ? `${Math.round(mmol * MGDL_PER_MMOL)} mg/dL` : `${mmol.toFixed(1)} mmol/L`;
}

/** Below 4.0 mmol/L is hypoglycemia (Diabetes Canada). */
export const LOW_MMOL = 4.0;

export function rangeFor(tag: string | null | undefined, s: GlucoseSettings): [number, number] {
  return tag === 'after_meal' ? [s.postLow, s.postHigh] : [s.preLow, s.preHigh];
}

export type ReadingStatus = 'low' | 'in' | 'high';

export function statusOf(mmol: number, tag: string | null | undefined, s: GlucoseSettings): ReadingStatus {
  const [lo, hi] = rangeFor(tag, s);
  if (mmol < lo) return 'low';
  return mmol > hi ? 'high' : 'in';
}

export interface Reading {
  id: number;
  day: string;
  timestamp: number;
  mmol: number;
  tag: string | null;
}

export async function getReadings(fromDay: string, toDay: string = dayKey()): Promise<Reading[]> {
  const db = await appDb();
  const rows = await db.getAllAsync<{ id: number; day: string; timestamp: number; value: number; text: string | null }>(
    "SELECT id, day, timestamp, value, text FROM tracker_entries WHERE tracker = 'glucose' AND value IS NOT NULL AND day >= ? AND day <= ? ORDER BY timestamp",
    [fromDay, toDay],
  );
  return rows.map((r) => ({ id: r.id, day: r.day, timestamp: r.timestamp, mmol: r.value, tag: r.text }));
}

export interface GlucoseStats {
  count: number;
  days: number;
  mean: number;
  inRangePct: number;
  lows: number;
  highs: number;
  /**
   * Estimated A1C from the average, by the ADAG formula (Nathan et al., Diabetes
   * Care 2008): eAG mg/dL = 28.7 × A1C − 46.7. Only offered with at least two
   * weeks and 20 readings; fingersticks cluster around meals, so a lab A1C wins.
   */
  estimatedA1c: number | null;
}

export function glucoseStats(readings: Reading[], s: GlucoseSettings): GlucoseStats | null {
  if (!readings.length) return null;
  const mean = readings.reduce((sum, r) => sum + r.mmol, 0) / readings.length;
  const statuses = readings.map((r) => statusOf(r.mmol, r.tag, s));
  const days = new Set(readings.map((r) => r.day));
  const first = readings[0].day;
  const last = readings[readings.length - 1].day;
  const spanDays = Math.round((Date.parse(last) - Date.parse(first)) / 86_400_000) + 1;
  const estimatedA1c = spanDays >= 14 && readings.length >= 20 ? (mean * MGDL_PER_MMOL + 46.7) / 28.7 : null;
  return {
    count: readings.length,
    days: days.size,
    mean,
    inRangePct: (statuses.filter((x) => x === 'in').length / readings.length) * 100,
    lows: statuses.filter((x) => x === 'low').length,
    highs: statuses.filter((x) => x === 'high').length,
    estimatedA1c,
  };
}

/** Readings over the last N days (inclusive of today). */
export function lastDays(n: number): [string, string] {
  const today = dayKey();
  return [addDays(today, -(n - 1)), today];
}
