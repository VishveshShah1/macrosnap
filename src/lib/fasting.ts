import { appDb } from './db';
import { dayKey } from './day';
import { kv } from './kv';

/**
 * Intermittent fasting: a timer you start at your last bite and stop at your
 * first. Common protocols are presets; any length works.
 */
export interface FastProtocol {
  id: string;
  label: string;
  hours: number;
  detail: string;
}

export const FAST_PROTOCOLS: FastProtocol[] = [
  { id: '13:11', label: '13:11', hours: 13, detail: 'Gentle start — basically overnight plus skipping a late snack.' },
  { id: '14:10', label: '14:10', hours: 14, detail: 'An easy daily rhythm.' },
  { id: '16:8', label: '16:8', hours: 16, detail: 'The most popular. Eat within an 8-hour window.' },
  { id: '18:6', label: '18:6', hours: 18, detail: 'Two meals in a 6-hour window.' },
  { id: '20:4', label: '20:4', hours: 20, detail: 'A 4-hour eating window. Hard to hit protein targets.' },
  { id: 'omad', label: 'OMAD', hours: 23, detail: 'One meal a day. Not recommended while bulking or for teens.' },
  { id: '36h', label: '36 h', hours: 36, detail: 'An occasional extended fast. Talk to a doctor first.' },
];

export interface Fast {
  id: number;
  startTs: number;
  endTs: number | null;
  targetHours: number;
  protocol: string;
}

interface FastRow {
  id: number;
  start_ts: number;
  end_ts: number | null;
  target_hours: number;
  protocol: string;
}

const toFast = (r: FastRow): Fast => ({ id: r.id, startTs: r.start_ts, endTs: r.end_ts, targetHours: r.target_hours, protocol: r.protocol });

const KEY_PROTOCOL = 'macrosnap.fastingProtocol';
export async function getDefaultProtocol(): Promise<FastProtocol> {
  const id = await kv.get(KEY_PROTOCOL);
  return FAST_PROTOCOLS.find((p) => p.id === id) ?? FAST_PROTOCOLS[2];
}
export const setDefaultProtocol = (id: string) => kv.set(KEY_PROTOCOL, id);

/**
 * The usual protocol as the voice assistant sets it (batch 2b): never one over 16 h for anyone under 18 or with no age
 * set, enforced here rather than by the caller. False when refused or unknown. The screen's own chips keep using
 * setDefaultProtocol (they show a warning instead); voice code may only call this.
 */
export async function setUsualFastProtocol(id: string, age: number | null | undefined): Promise<boolean> {
  const p = FAST_PROTOCOLS.find((x) => x.id === id);
  if (!p) return false;
  const adult = typeof age === 'number' && Number.isFinite(age) && age >= 18;
  if (!adult && p.hours > 16) return false;
  await setDefaultProtocol(id);
  return true;
}

export async function getActiveFast(): Promise<Fast | null> {
  const db = await appDb();
  const row = await db.getFirstAsync<FastRow>('SELECT * FROM fasts WHERE end_ts IS NULL ORDER BY start_ts DESC LIMIT 1');
  return row ? toFast(row) : null;
}

/** Starts a fast and returns its id (so an Undo can delete exactly that fast). */
export async function startFast(protocol: FastProtocol, startTs = Date.now()): Promise<number> {
  const db = await appDb();
  // Only one fast at a time.
  await db.runAsync('UPDATE fasts SET end_ts = ? WHERE end_ts IS NULL', [startTs]);
  const r = await db.runAsync('INSERT INTO fasts (start_ts, end_ts, target_hours, protocol) VALUES (?, NULL, ?, ?)', [
    startTs,
    protocol.hours,
    protocol.id,
  ]);
  return r.lastInsertRowId;
}

export async function endFast(id: number, endTs = Date.now()): Promise<void> {
  const db = await appDb();
  await db.runAsync('UPDATE fasts SET end_ts = ? WHERE id = ?', [endTs, id]);
}

/**
 * Undoes endFast(): the fast runs again from its original start. Only while no other fast is running, because the
 * app keeps one fast at a time. Returns false when it could not reopen.
 */
export async function reopenFast(id: number): Promise<boolean> {
  const db = await appDb();
  const r = await db.runAsync(
    'UPDATE fasts SET end_ts = NULL WHERE id = ? AND end_ts IS NOT NULL AND NOT EXISTS (SELECT 1 FROM fasts WHERE end_ts IS NULL)',
    [id],
  );
  return r.changes > 0;
}

export async function deleteFast(id: number): Promise<void> {
  const db = await appDb();
  await db.runAsync('DELETE FROM fasts WHERE id = ?', [id]);
}

export async function getFast(id: number): Promise<Fast | null> {
  const db = await appDb();
  const row = await db.getFirstAsync<FastRow>('SELECT * FROM fasts WHERE id = ?', [id]);
  return row ? toFast(row) : null;
}

/** delete_fast's Undo: a FINISHED fast back with its id (never a running one); false when that id exists. */
export async function restoreFast(f: Fast): Promise<boolean> {
  if (f.endTs == null) return false;
  const db = await appDb();
  const r = await db.runAsync(
    `INSERT INTO fasts (id, start_ts, end_ts, target_hours, protocol)
     SELECT ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM fasts WHERE id = ?)`,
    [f.id, f.startTs, f.endTs, f.targetHours, f.protocol, f.id],
  );
  return r.changes > 0;
}

export async function getFastHistory(limit = 60): Promise<Fast[]> {
  const db = await appDb();
  const rows = await db.getAllAsync<FastRow>('SELECT * FROM fasts WHERE end_ts IS NOT NULL ORDER BY start_ts DESC LIMIT ?', [limit]);
  return rows.map(toFast);
}

export const fastHours = (f: Fast, now = Date.now()) => ((f.endTs ?? now) - f.startTs) / 3_600_000;
export const reachedGoal = (f: Fast, now = Date.now()) => fastHours(f, now) >= f.targetHours;

/** Consecutive days (ending today or yesterday) with a completed fast that hit its goal. */
export function fastingStreak(history: Fast[], today = dayKey()): number {
  const days = new Set(history.filter((f) => reachedGoal(f)).map((f) => dayKey(new Date(f.endTs!))));
  let streak = 0;
  const d = new Date(`${today}T12:00:00`);
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while (days.has(dayKey(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

/** Rough metabolic stage for a fast of this length — labels, not medical claims. */
export function fastStage(hours: number): string {
  if (hours < 4) return 'Digesting';
  if (hours < 12) return 'Blood sugar settling';
  if (hours < 18) return 'Fat burning ramps up';
  if (hours < 24) return 'Deep fast';
  return 'Extended fast';
}

export function formatDuration(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.floor((hours - h) * 60);
  return `${h}h ${String(m).padStart(2, '0')}m`;
}
