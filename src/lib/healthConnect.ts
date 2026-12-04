import {
  aggregateRecord,
  deleteRecordsByTimeRange,
  ExerciseType,
  getGrantedPermissions,
  getSdkStatus,
  initialize,
  insertRecords,
  openHealthConnectSettings,
  readRecords,
  requestPermission,
  SdkAvailabilityStatus,
  type HealthConnectRecord,
  type Permission,
  type RecordType,
} from 'react-native-health-connect';

import { addDays, dayKey } from './day';
import { appDb, getMealsInRange, getOwnWeightsSince, recordWeightFromHealth } from './db';
import { getJsonPref, getWeightUnit, setJsonPref } from './settings';
import type { FoodItem, MealCategory } from './types';
import { workoutsForHealth, type HealthWorkout } from './workout';

/**
 * Health Connect sync (Android). Reads what other apps and devices record —
 * steps, weight, body fat, sleep, resting heart rate, blood pressure, blood
 * glucose — into the trackers, and writes what you log here — meals with their
 * nutrients, water, weigh-ins and workouts (gym sessions and cardio) — so
 * Fitbit, Samsung Health, Google Fit and the rest see them.
 *
 * Idempotent by construction: imported rows carry source 'hc' and are replaced
 * on each sync, never your own entries; and before writing, the app deletes the
 * records it wrote itself for the period (Health Connect only lets an app
 * delete its own data) and writes them again, so edits and deletions carry over.
 */
export const healthConnectSupported = true;

const OWN_PACKAGE = 'com.vishvesh.macrosnap';
const KEY = 'macrosnap.healthConnect';

export interface HcPrefs {
  enabled: boolean;
  lastSync: number | null;
  lastSummary: string | null;
}

export function getHcPrefs(): Promise<HcPrefs> {
  return getJsonPref<HcPrefs>(KEY, { enabled: false, lastSync: null, lastSummary: null });
}

function setHcPrefs(p: HcPrefs): Promise<void> {
  return setJsonPref(KEY, p);
}

const READS: RecordType[] = ['Steps', 'Weight', 'BodyFat', 'SleepSession', 'RestingHeartRate', 'BloodPressure', 'BloodGlucose'];
const WRITES: RecordType[] = ['Nutrition', 'Hydration', 'Weight', 'ExerciseSession'];
const PERMISSIONS: Permission[] = [
  ...READS.map((recordType) => ({ accessType: 'read' as const, recordType })),
  ...WRITES.map((recordType) => ({ accessType: 'write' as const, recordType })),
];

export type HcAvailability = 'available' | 'needs_update' | 'unavailable';

export async function availability(): Promise<HcAvailability> {
  try {
    const status = await getSdkStatus();
    if (status === SdkAvailabilityStatus.SDK_AVAILABLE) return 'available';
    if (status === SdkAvailabilityStatus.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED) return 'needs_update';
    return 'unavailable';
  } catch {
    return 'unavailable';
  }
}

/** Shows Health Connect's permission screen. Returns how many of the permissions were granted. */
export async function connect(): Promise<number> {
  if (!(await initialize())) throw new Error('Health Connect could not start.');
  const granted = await requestPermission(PERMISSIONS);
  const prefs = await getHcPrefs();
  await setHcPrefs({ ...prefs, enabled: granted.length > 0 });
  return granted.length;
}

/** How many of the permissions the app asks for are not granted (new ones appear after updates). */
export async function missingPermissions(): Promise<number> {
  try {
    if (!(await initialize())) return 0;
    const granted = new Set((await getGrantedPermissions()).map((p) => `${p.accessType}:${p.recordType}`));
    return PERMISSIONS.filter((p) => !granted.has(`${p.accessType}:${p.recordType}`)).length;
  } catch {
    return 0;
  }
}

/** Stops syncing. Permissions stay granted until removed in Health Connect itself. */
export async function disconnect(): Promise<void> {
  const prefs = await getHcPrefs();
  await setHcPrefs({ ...prefs, enabled: false });
}

export function openSettings(): void {
  openHealthConnectSettings();
}

/* ------------------------------------------------------------- helpers */

const iso = (ms: number) => new Date(ms).toISOString();
const startOfDay = (day: string) => {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d).getTime();
};
const between = (from: number, to: number) => ({ operator: 'between' as const, startTime: iso(from), endTime: iso(to) });
const fromOthers = <T extends { metadata?: { dataOrigin?: string } }>(records: T[]) => records.filter((r) => r.metadata?.dataOrigin !== OWN_PACKAGE);

async function readAll<T extends RecordType>(type: T, from: number, to: number) {
  const out = [];
  let pageToken: string | undefined;
  do {
    const page = await readRecords(type, { timeRangeFilter: between(from, to), pageToken });
    out.push(...page.records);
    pageToken = page.pageToken || undefined;
  } while (pageToken);
  return out;
}

interface Imported {
  day: string;
  timestamp: number;
  value: number;
  value2?: number | null;
  text?: string | null;
}

/** Replaces the Health Connect rows of one tracker from `fromDay` on. Your own entries are untouched. */
async function replaceImported(tracker: string, fromDay: string, rows: Imported[]): Promise<number> {
  const db = await appDb();
  await db.runAsync("DELETE FROM tracker_entries WHERE tracker = ? AND source = 'hc' AND day >= ?", [tracker, fromDay]);
  for (const r of rows) {
    await db.runAsync("INSERT INTO tracker_entries (tracker, day, value, value2, text, timestamp, source) VALUES (?, ?, ?, ?, ?, ?, 'hc')", [
      tracker,
      r.day,
      r.value,
      r.value2 ?? null,
      r.text ?? null,
      r.timestamp,
    ]);
  }
  return rows.length;
}

/** Days that already have a reading you entered yourself (imports skip them for daily totals). */
async function ownDays(tracker: string, fromDay: string): Promise<Set<string>> {
  const db = await appDb();
  const rows = await db.getAllAsync<{ day: string }>('SELECT DISTINCT day FROM tracker_entries WHERE tracker = ? AND source IS NULL AND day >= ?', [tracker, fromDay]);
  return new Set(rows.map((r) => r.day));
}

const MEAL_TYPE: Record<MealCategory, number> = { breakfast: 1, lunch: 2, dinner: 3, snack: 4, uncategorized: 0, supplements: 0 };
const EXERCISE_TYPE: Record<HealthWorkout['type'], number> = {
  strength: ExerciseType.STRENGTH_TRAINING,
  Treadmill: ExerciseType.RUNNING_TREADMILL,
  'Stationary Bike': ExerciseType.BIKING_STATIONARY,
  'Assault Bike': ExerciseType.BIKING_STATIONARY,
  Elliptical: ExerciseType.ELLIPTICAL,
  'Rowing Machine': ExerciseType.ROWING_MACHINE,
  'Stair Climber': ExerciseType.STAIR_CLIMBING_MACHINE,
  cardio: ExerciseType.OTHER_WORKOUT,
};
const GLUCOSE_RELATION: Record<number, string> = { 2: 'fasting', 3: 'before_meal', 4: 'after_meal' };

function sumMicro(items: FoodItem[], key: keyof NonNullable<FoodItem['micros']>): number | null {
  let any = false;
  let total = 0;
  for (const i of items) {
    const v = i.micros?.[key];
    if (typeof v === 'number') {
      any = true;
      total += v;
    }
  }
  return any ? total : null;
}

const grams = (value: number | null) => (value === null ? undefined : { value: Math.max(0, value), unit: 'grams' as const });
const mg = (value: number | null) => (value === null ? undefined : { value: Math.max(0, value), unit: 'milligrams' as const });
const ug = (value: number | null) => (value === null ? undefined : { value: Math.max(0, value), unit: 'micrograms' as const });

/* ---------------------------------------------------------------- sync */

export interface SyncResult {
  imported: Record<string, number>;
  written: Record<string, number>;
  summary: string;
}

/** Two-way sync of the last `days` days. */
export async function sync(days = 14): Promise<SyncResult> {
  if (!(await initialize())) throw new Error('Health Connect could not start.');
  const granted = new Set((await getGrantedPermissions()).map((p) => `${p.accessType}:${p.recordType}`));
  const can = (access: 'read' | 'write', type: RecordType) => granted.has(`${access}:${type}`);

  const today = dayKey();
  const fromDay = addDays(today, -(days - 1));
  const from = startOfDay(fromDay);
  const now = Date.now();
  const imported: Record<string, number> = {};
  const written: Record<string, number> = {};

  // Steps: one daily total per day (Health Connect de-duplicates phone + watch).
  if (can('read', 'Steps')) {
    const skip = await ownDays('steps', fromDay);
    const rows: Imported[] = [];
    for (let d = fromDay; d <= today; d = addDays(d, 1)) {
      if (skip.has(d)) continue;
      const start = startOfDay(d);
      const end = Math.min(startOfDay(addDays(d, 1)), now);
      const agg = await aggregateRecord({ recordType: 'Steps', timeRangeFilter: between(start, end) });
      if (agg.COUNT_TOTAL > 0) rows.push({ day: d, timestamp: end - 1, value: Math.round(agg.COUNT_TOTAL) });
    }
    imported.steps = await replaceImported('steps', fromDay, rows);
  }

  // Weight: latest per day from other apps (smart scales).
  if (can('read', 'Weight')) {
    const latest = new Map<string, { kg: number; ts: number }>();
    for (const r of fromOthers(await readAll('Weight', from, now))) {
      const ts = Date.parse(r.time);
      const d = dayKey(new Date(ts));
      if ((latest.get(d)?.ts ?? 0) < ts) latest.set(d, { kg: r.weight.inKilograms, ts });
    }
    let n = 0;
    for (const [d, w] of latest) if (await recordWeightFromHealth(Math.round(w.kg * 100) / 100, d, w.ts)) n++;
    imported.weight = n;
  }

  if (can('read', 'BodyFat')) {
    const latest = new Map<string, Imported>();
    for (const r of fromOthers(await readAll('BodyFat', from, now))) {
      const ts = Date.parse(r.time);
      const d = dayKey(new Date(ts));
      if ((latest.get(d)?.timestamp ?? 0) < ts) latest.set(d, { day: d, timestamp: ts, value: Math.round(r.percentage * 10) / 10 });
    }
    imported.body_fat = await replaceImported('body_fat', fromDay, [...latest.values()]);
  }

  // Sleep: total hours per night, filed under the morning it ended.
  if (can('read', 'SleepSession')) {
    const skip = await ownDays('sleep', fromDay);
    const byDay = new Map<string, Imported>();
    for (const r of fromOthers(await readAll('SleepSession', from - 12 * 3_600_000, now))) {
      const end = Date.parse(r.endTime);
      const hours = (end - Date.parse(r.startTime)) / 3_600_000;
      const d = dayKey(new Date(end));
      if (d < fromDay || skip.has(d) || hours <= 0) continue;
      const prev = byDay.get(d);
      byDay.set(d, { day: d, timestamp: Math.max(prev?.timestamp ?? 0, end), value: Math.round(((prev?.value ?? 0) + hours) * 10) / 10 });
    }
    imported.sleep = await replaceImported('sleep', fromDay, [...byDay.values()]);
  }

  if (can('read', 'RestingHeartRate')) {
    const byDay = new Map<string, number[]>();
    for (const r of fromOthers(await readAll('RestingHeartRate', from, now))) {
      const d = dayKey(new Date(Date.parse(r.time)));
      byDay.set(d, [...(byDay.get(d) ?? []), r.beatsPerMinute]);
    }
    imported.resting_hr = await replaceImported(
      'resting_hr',
      fromDay,
      [...byDay.entries()].map(([d, v]) => ({ day: d, timestamp: startOfDay(d) + 8 * 3_600_000, value: Math.round(v.reduce((a, b) => a + b, 0) / v.length) })),
    );
  }

  if (can('read', 'BloodPressure')) {
    imported.blood_pressure = await replaceImported(
      'blood_pressure',
      fromDay,
      fromOthers(await readAll('BloodPressure', from, now)).map((r) => {
        const ts = Date.parse(r.time);
        return { day: dayKey(new Date(ts)), timestamp: ts, value: Math.round(r.systolic.inMillimetersOfMercury), value2: Math.round(r.diastolic.inMillimetersOfMercury) };
      }),
    );
  }

  if (can('read', 'BloodGlucose')) {
    imported.glucose = await replaceImported(
      'glucose',
      fromDay,
      fromOthers(await readAll('BloodGlucose', from, now)).map((r) => {
        const ts = Date.parse(r.time);
        return { day: dayKey(new Date(ts)), timestamp: ts, value: Math.round(r.level.inMillimolesPerLiter * 10) / 10, text: GLUCOSE_RELATION[r.relationToMeal] ?? null };
      }),
    );
  }

  // ---- writes: delete what this app wrote for the period, then write it again.
  const manual = { recordingMethod: 3 };

  if (can('write', 'Nutrition')) {
    await deleteRecordsByTimeRange('Nutrition', between(from, now + 86_400_000));
    const meals = await getMealsInRange(fromDay, today);
    const records: HealthConnectRecord[] = meals.map((m) => {
      const it = m.items;
      return {
        recordType: 'Nutrition',
        startTime: iso(m.timestamp),
        endTime: iso(m.timestamp + 60_000),
        name: m.title,
        mealType: MEAL_TYPE[m.category] ?? 0,
        energy: { value: Math.max(0, m.totals.calories), unit: 'kilocalories' },
        protein: grams(m.totals.protein_g),
        totalCarbohydrate: grams(m.totals.carbs_g),
        totalFat: grams(m.totals.fat_g),
        sugar: grams(m.totals.sugar_g),
        sodium: mg(m.totals.sodium_mg),
        potassium: mg(m.totals.potassium_mg),
        dietaryFiber: grams(sumMicro(it, 'fiber_g')),
        saturatedFat: grams(sumMicro(it, 'saturated_fat_g')),
        transFat: grams(sumMicro(it, 'trans_fat_g')),
        monounsaturatedFat: grams(sumMicro(it, 'mufa_g')),
        polyunsaturatedFat: grams(sumMicro(it, 'pufa_g')),
        cholesterol: mg(sumMicro(it, 'cholesterol_mg')),
        caffeine: mg(sumMicro(it, 'caffeine_mg')),
        calcium: mg(sumMicro(it, 'calcium_mg')),
        iron: mg(sumMicro(it, 'iron_mg')),
        magnesium: mg(sumMicro(it, 'magnesium_mg')),
        zinc: mg(sumMicro(it, 'zinc_mg')),
        phosphorus: mg(sumMicro(it, 'phosphorus_mg')),
        copper: mg(sumMicro(it, 'copper_mg')),
        manganese: mg(sumMicro(it, 'manganese_mg')),
        selenium: ug(sumMicro(it, 'selenium_ug')),
        vitaminA: ug(sumMicro(it, 'vitamin_a_ug')),
        vitaminC: mg(sumMicro(it, 'vitamin_c_mg')),
        vitaminD: ug(sumMicro(it, 'vitamin_d_ug')),
        vitaminE: mg(sumMicro(it, 'vitamin_e_mg')),
        vitaminK: ug(sumMicro(it, 'vitamin_k_ug')),
        thiamin: mg(sumMicro(it, 'thiamin_mg')),
        riboflavin: mg(sumMicro(it, 'riboflavin_mg')),
        niacin: mg(sumMicro(it, 'niacin_mg')),
        pantothenicAcid: mg(sumMicro(it, 'pantothenic_mg')),
        vitaminB6: mg(sumMicro(it, 'vitamin_b6_mg')),
        vitaminB12: ug(sumMicro(it, 'vitamin_b12_ug')),
        folate: ug(sumMicro(it, 'folate_ug')),
        metadata: { ...manual, clientRecordId: `macrosnap-meal-${m.id}` },
      } as HealthConnectRecord;
    });
    if (records.length) await insertRecords(records);
    written.meals = records.length;
  }

  if (can('write', 'Hydration')) {
    await deleteRecordsByTimeRange('Hydration', between(from, now + 86_400_000));
    const db = await appDb();
    const water = await db.getAllAsync<{ day: string; ml: number }>('SELECT day, ml FROM water WHERE day >= ? AND ml > 0', [fromDay]);
    const records: HealthConnectRecord[] = water.map((w) => {
      const start = startOfDay(w.day);
      const end = Math.min(startOfDay(addDays(w.day, 1)) - 1000, Math.max(now, start + 60_000));
      return { recordType: 'Hydration', startTime: iso(start), endTime: iso(end), volume: { value: w.ml, unit: 'milliliters' }, metadata: { ...manual, clientRecordId: `macrosnap-water-${w.day}` } } as HealthConnectRecord;
    });
    if (records.length) await insertRecords(records);
    written.water = records.length;
  }

  if (can('write', 'Weight')) {
    await deleteRecordsByTimeRange('Weight', between(from, now + 86_400_000));
    const own = await getOwnWeightsSince(fromDay);
    const records: HealthConnectRecord[] = own.map(
      (w) => ({ recordType: 'Weight', time: iso(w.timestamp), weight: { value: w.weightKg, unit: 'kilograms' }, metadata: { ...manual, clientRecordId: `macrosnap-weight-${w.day}` } }) as HealthConnectRecord,
    );
    if (records.length) await insertRecords(records);
    written.weight = records.length;
  }

  if (can('write', 'ExerciseSession')) {
    await deleteRecordsByTimeRange('ExerciseSession', between(from, now + 86_400_000));
    const workouts = await workoutsForHealth(fromDay, today, await getWeightUnit());
    const records: HealthConnectRecord[] = workouts.map(
      (w) =>
        ({
          recordType: 'ExerciseSession',
          startTime: iso(w.start),
          endTime: iso(Math.max(w.end, w.start + 60_000)),
          exerciseType: EXERCISE_TYPE[w.type],
          title: w.title,
          notes: w.notes || undefined,
          metadata: { ...manual, clientRecordId: w.id },
        }) as HealthConnectRecord,
    );
    if (records.length) await insertRecords(records);
    written.workouts = records.length;
  }

  const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
  const summary = granted.size === 0 ? 'No permissions granted yet.' : `Imported ${sum(imported)} readings, wrote ${sum(written)} records.`;
  const prefs = await getHcPrefs();
  await setHcPrefs({ ...prefs, lastSync: Date.now(), lastSummary: summary });
  return { imported, written, summary };
}

/** Sync on opening the app, at most once an hour, if it is switched on. True if it synced. */
export async function autoSync(): Promise<boolean> {
  const prefs = await getHcPrefs();
  if (!prefs.enabled) return false;
  if (prefs.lastSync && Date.now() - prefs.lastSync < 3_600_000) return false;
  try {
    await sync(7);
    return true;
  } catch {
    // A failed background sync is retried next time; Settings shows the error on "Sync now".
    return false;
  }
}
