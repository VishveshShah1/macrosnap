import { appDb } from './db';
import { dayKey } from './day';
import { GLUCOSE_TAGS, INSULIN_TAGS, MGDL_PER_MMOL, tagLabel } from './glucose';

/**
 * Health trackers: everything MyNetDiary tracks beyond food — body
 * measurements, vitals, lab values, medications, symptoms, sleep, steps — plus
 * any custom number you want to follow. Body weight keeps its own table (it
 * drives targets and the adaptive check-in).
 *
 * Lengths are stored in cm and glucose/ketones/cholesterol in mmol/L; screens
 * convert at the edge, like weights.
 */
export type TrackerKind = 'number' | 'pair' | 'text' | 'scale';

export interface TrackerDef {
  id: string;
  label: string;
  group: 'body' | 'activity' | 'vitals' | 'labs' | 'meds' | 'wellbeing' | 'custom';
  kind: TrackerKind;
  unit: string;
  /** Second value for pairs (blood pressure diastolic). */
  unit2?: string;
  /** Plausible range, for input checks. */
  min?: number;
  max?: number;
  /** For lengths: true if the value is a body length in cm (shown in inches for imperial users). */
  length?: boolean;
  help?: string;
  /** Text trackers: what the text field is for. */
  textLabel?: string;
  /** Number trackers with a context picked per reading (stored in `text`). */
  tags?: readonly { id: string; label: string }[];
}

export const TRACKERS: TrackerDef[] = [
  // Body
  { id: 'body_fat', label: 'Body fat', group: 'body', kind: 'number', unit: '%', min: 2, max: 70, help: 'From a scale, calipers or a scan. Enables the Katch-McArdle method.' },
  { id: 'waist', label: 'Waist', group: 'body', kind: 'number', unit: 'cm', length: true, min: 40, max: 200, help: 'At the navel, relaxed.' },
  { id: 'hips', label: 'Hips', group: 'body', kind: 'number', unit: 'cm', length: true, min: 50, max: 200 },
  { id: 'chest', label: 'Chest', group: 'body', kind: 'number', unit: 'cm', length: true, min: 50, max: 200 },
  { id: 'shoulders', label: 'Shoulders', group: 'body', kind: 'number', unit: 'cm', length: true, min: 60, max: 200 },
  { id: 'neck', label: 'Neck', group: 'body', kind: 'number', unit: 'cm', length: true, min: 20, max: 70 },
  { id: 'arm', label: 'Arm (flexed)', group: 'body', kind: 'number', unit: 'cm', length: true, min: 15, max: 70 },
  { id: 'thigh', label: 'Thigh', group: 'body', kind: 'number', unit: 'cm', length: true, min: 30, max: 100 },
  { id: 'calf', label: 'Calf', group: 'body', kind: 'number', unit: 'cm', length: true, min: 20, max: 70 },
  // Activity
  { id: 'steps', label: 'Steps', group: 'activity', kind: 'number', unit: 'steps', min: 0, max: 100000 },
  { id: 'sleep', label: 'Sleep', group: 'activity', kind: 'number', unit: 'hours', min: 0, max: 24 },
  // Vitals
  { id: 'resting_hr', label: 'Resting heart rate', group: 'vitals', kind: 'number', unit: 'bpm', min: 25, max: 200 },
  { id: 'blood_pressure', label: 'Blood pressure', group: 'vitals', kind: 'pair', unit: 'mmHg', unit2: 'mmHg', min: 50, max: 250, help: 'Systolic / diastolic.' },
  // Labs
  { id: 'glucose', label: 'Blood glucose', group: 'labs', kind: 'number', unit: 'mmol/L', min: 1, max: 35, tags: GLUCOSE_TAGS, help: 'Pick when you took it, so it is judged against the right range. Units are set in Blood sugar.' },
  { id: 'ketones', label: 'Ketones', group: 'labs', kind: 'number', unit: 'mmol/L', min: 0, max: 10 },
  { id: 'a1c', label: 'A1C', group: 'labs', kind: 'number', unit: '%', min: 3, max: 20 },
  { id: 'cholesterol', label: 'Total cholesterol', group: 'labs', kind: 'number', unit: 'mmol/L', min: 1, max: 20 },
  // Medications and supplements
  { id: 'insulin', label: 'Insulin', group: 'meds', kind: 'number', unit: 'units', min: 0, max: 300, tags: INSULIN_TAGS, help: 'A record of what you took. MacroSnap never works out a dose.' },
  { id: 'medication', label: 'Medication / supplement', group: 'meds', kind: 'text', unit: '', textLabel: 'Name and dose (e.g. creatine 5 g)' },
  // Wellbeing
  { id: 'energy', label: 'Energy', group: 'wellbeing', kind: 'scale', unit: '/5', min: 1, max: 5 },
  { id: 'mood', label: 'Mood', group: 'wellbeing', kind: 'scale', unit: '/5', min: 1, max: 5 },
  { id: 'hunger', label: 'Hunger', group: 'wellbeing', kind: 'scale', unit: '/5', min: 1, max: 5 },
  { id: 'symptom', label: 'Symptom', group: 'wellbeing', kind: 'text', unit: '', textLabel: 'What and how bad (e.g. bloating, mild)' },
];

export const GROUP_LABELS: Record<TrackerDef['group'], string> = {
  body: 'Body measurements',
  activity: 'Activity & sleep',
  vitals: 'Vitals',
  labs: 'Lab values',
  meds: 'Medications & supplements',
  wellbeing: 'How you feel',
  custom: 'Your trackers',
};

export interface TrackerEntry {
  id: number;
  tracker: string;
  day: string;
  value: number | null;
  value2: number | null;
  text: string | null;
  timestamp: number;
  /** null for entered in the app, 'hc' for imported from Health Connect. */
  source?: string | null;
}

export async function getCustomTrackers(): Promise<TrackerDef[]> {
  const db = await appDb();
  const rows = await db.getAllAsync<{ id: string; label: string; unit: string }>('SELECT * FROM custom_trackers ORDER BY created_at');
  return rows.map((r) => ({ id: r.id, label: r.label, unit: r.unit, group: 'custom', kind: 'number' }));
}

export async function allTrackers(): Promise<TrackerDef[]> {
  return [...TRACKERS, ...(await getCustomTrackers())];
}

export async function addCustomTracker(label: string, unit: string): Promise<string> {
  const db = await appDb();
  const id = `custom_${Date.now().toString(36)}`;
  await db.runAsync('INSERT INTO custom_trackers (id, label, unit, created_at) VALUES (?, ?, ?, ?)', [id, label.trim(), unit.trim(), Date.now()]);
  return id;
}

/** True when a tracker has any reading (a custom tracker with readings is never removed by a voice Undo). */
export async function trackerHasEntries(id: string): Promise<boolean> {
  const db = await appDb();
  return !!(await db.getFirstAsync<{ hit: number }>('SELECT 1 AS hit FROM tracker_entries WHERE tracker = ? LIMIT 1', [id]));
}

export async function deleteCustomTracker(id: string): Promise<void> {
  const db = await appDb();
  await db.runAsync('DELETE FROM custom_trackers WHERE id = ?', [id]);
  await db.runAsync('DELETE FROM tracker_entries WHERE tracker = ?', [id]);
}

/** Inserts one reading and returns its id (an Undo deletes exactly that row and nothing else). */
export async function addTrackerEntry(e: {
  tracker: string;
  day?: string;
  value?: number | null;
  value2?: number | null;
  text?: string | null;
  timestamp?: number;
  source?: 'hc' | null;
}): Promise<number> {
  const db = await appDb();
  const r = await db.runAsync('INSERT INTO tracker_entries (tracker, day, value, value2, text, timestamp, source) VALUES (?, ?, ?, ?, ?, ?, ?)', [
    e.tracker,
    e.day ?? dayKey(),
    e.value ?? null,
    e.value2 ?? null,
    e.text ?? null,
    e.timestamp ?? Date.now(),
    e.source ?? null,
  ]);
  return r.lastInsertRowId;
}

/** Entries between two days inclusive, oldest first (exports and reports). */
export async function getEntriesInRange(fromDay: string, toDay: string, tracker?: string): Promise<TrackerEntry[]> {
  const db = await appDb();
  return tracker
    ? db.getAllAsync<TrackerEntry>('SELECT * FROM tracker_entries WHERE tracker = ? AND day >= ? AND day <= ? ORDER BY timestamp', [tracker, fromDay, toDay])
    : db.getAllAsync<TrackerEntry>('SELECT * FROM tracker_entries WHERE day >= ? AND day <= ? ORDER BY timestamp', [fromDay, toDay]);
}

export async function deleteTrackerEntry(id: number): Promise<void> {
  const db = await appDb();
  await db.runAsync('DELETE FROM tracker_entries WHERE id = ?', [id]);
}

export async function getTrackerEntries(tracker: string, limit = 120): Promise<TrackerEntry[]> {
  const db = await appDb();
  return db.getAllAsync<TrackerEntry>('SELECT * FROM tracker_entries WHERE tracker = ? ORDER BY day DESC, timestamp DESC LIMIT ?', [tracker, limit]);
}

/** delete_reading's rows: the person's own entries only (Health Connect rows never crowd them out), newest first. */
export async function getOwnTrackerEntries(tracker: string, day: string | null, limit = 200): Promise<TrackerEntry[]> {
  const db = await appDb();
  return day != null
    ? db.getAllAsync<TrackerEntry>(
        "SELECT * FROM tracker_entries WHERE tracker = ? AND (source IS NULL OR source <> 'hc') AND day = ? ORDER BY day DESC, timestamp DESC, id DESC LIMIT ?",
        [tracker, day, limit],
      )
    : db.getAllAsync<TrackerEntry>(
        "SELECT * FROM tracker_entries WHERE tracker = ? AND (source IS NULL OR source <> 'hc') ORDER BY day DESC, timestamp DESC, id DESC LIMIT ?",
        [tracker, limit],
      );
}

/** True when Health Connect imported a row for that tracker (on that day, when given): readingHc and hcRefill only. */
export async function hasImportedEntry(tracker: string, day: string | null): Promise<boolean> {
  const db = await appDb();
  const row =
    day != null
      ? await db.getFirstAsync<{ hit: number }>("SELECT 1 AS hit FROM tracker_entries WHERE tracker = ? AND source = 'hc' AND day = ? LIMIT 1", [tracker, day])
      : await db.getFirstAsync<{ hit: number }>("SELECT 1 AS hit FROM tracker_entries WHERE tracker = ? AND source = 'hc' LIMIT 1", [tracker]);
  return row != null;
}

export async function getTrackerEntry(id: number): Promise<TrackerEntry | null> {
  const db = await appDb();
  return db.getFirstAsync<TrackerEntry>('SELECT * FROM tracker_entries WHERE id = ?', [id]);
}

/** delete_reading's Undo: the exact row back with its id; false when that id exists. */
export async function restoreTrackerEntry(e: TrackerEntry): Promise<boolean> {
  const db = await appDb();
  const r = await db.runAsync(
    `INSERT INTO tracker_entries (id, tracker, day, value, value2, text, timestamp, source)
     SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM tracker_entries WHERE id = ?)`,
    [e.id, e.tracker, e.day, e.value ?? null, e.value2 ?? null, e.text ?? null, e.timestamp, e.source ?? null, e.id],
  );
  return r.changes > 0;
}

/** Most recent entry per tracker, for the overview list. */
export async function latestEntries(): Promise<Record<string, TrackerEntry>> {
  const db = await appDb();
  const rows = await db.getAllAsync<TrackerEntry>(
    `SELECT t.* FROM tracker_entries t
       JOIN (SELECT tracker, MAX(timestamp) AS ts FROM tracker_entries GROUP BY tracker) m
         ON m.tracker = t.tracker AND m.ts = t.timestamp`,
  );
  return Object.fromEntries(rows.map((r) => [r.tracker, r]));
}

export async function getEntriesForDay(day: string): Promise<TrackerEntry[]> {
  const db = await appDb();
  return db.getAllAsync<TrackerEntry>('SELECT * FROM tracker_entries WHERE day = ? ORDER BY timestamp', [day]);
}

export function formatEntry(def: TrackerDef, e: TrackerEntry, imperial: boolean): string {
  if (def.kind === 'text') return e.text ?? '';
  if (def.kind === 'pair') return `${e.value ?? '–'}/${e.value2 ?? '–'} ${def.unit}`;
  if (def.length && imperial && e.value != null) return `${(e.value / 2.54).toFixed(1)} in`;
  const tag = def.tags && e.text ? ` · ${tagLabel(e.text)}` : '';
  if (def.id === 'glucose' && e.value != null) return `${e.value.toFixed(1)} mmol/L (${Math.round(e.value * MGDL_PER_MMOL)} mg/dL)${tag}`;
  return `${e.value ?? '–'} ${def.unit}${tag}`.trim();
}
