import { appDb, getWeights } from './db';
import { addDays, dayKey } from './day';
import { getJsonPref, setJsonPref } from './settings';

/**
 * GLP-1 mode (MyNetDiary's GLP-1 program): a record of the medication you are
 * prescribed, each dose and injection site, side effects, and the weight change
 * since you started. It records what your prescriber set; it never suggests a
 * dose, a schedule change or what to do about a missed dose.
 */

export type Glp1Frequency = 'weekly' | 'daily';

export interface Glp1Med {
  id: string;
  label: string;
  frequency: Glp1Frequency;
  injection: boolean;
}

export const GLP1_MEDS: Glp1Med[] = [
  { id: 'semaglutide', label: 'Semaglutide injection (Ozempic, Wegovy)', frequency: 'weekly', injection: true },
  { id: 'tirzepatide', label: 'Tirzepatide (Mounjaro, Zepbound)', frequency: 'weekly', injection: true },
  { id: 'dulaglutide', label: 'Dulaglutide (Trulicity)', frequency: 'weekly', injection: true },
  { id: 'liraglutide', label: 'Liraglutide (Victoza, Saxenda)', frequency: 'daily', injection: true },
  { id: 'semaglutide_oral', label: 'Semaglutide tablet (Rybelsus)', frequency: 'daily', injection: false },
  { id: 'other_weekly', label: 'Other, once a week', frequency: 'weekly', injection: true },
  { id: 'other_daily', label: 'Other, once a day', frequency: 'daily', injection: true },
];

export function medById(id: string): Glp1Med {
  return GLP1_MEDS.find((m) => m.id === id) ?? GLP1_MEDS[0];
}

export interface Glp1Settings {
  enabled: boolean;
  medication: string;
  /** The dose your prescriber set, in mg. Pre-fills the dose log. */
  doseMg: number | null;
  /** Weekly doses: 1 = Monday … 7 = Sunday. */
  doseDay: number;
  /** Minutes after midnight. */
  doseMinutes: number;
  /** First dose, for "week N" and weight since starting. */
  startDay: string | null;
}

export const GLP1_KEY = 'macrosnap.glp1';
const DEFAULTS: Glp1Settings = { enabled: false, medication: 'semaglutide', doseMg: null, doseDay: 1, doseMinutes: 9 * 60, startDay: null };

export function getGlp1Settings(): Promise<Glp1Settings> {
  return getJsonPref(GLP1_KEY, DEFAULTS);
}

export function setGlp1Settings(s: Glp1Settings): Promise<void> {
  return setJsonPref(GLP1_KEY, s);
}

/* --------------------------------------------------------------- doses */

export const SITES = [
  { id: 'abdomen_left', label: 'Belly, left' },
  { id: 'abdomen_right', label: 'Belly, right' },
  { id: 'thigh_left', label: 'Thigh, left' },
  { id: 'thigh_right', label: 'Thigh, right' },
  { id: 'arm_left', label: 'Upper arm, left' },
  { id: 'arm_right', label: 'Upper arm, right' },
] as const;
export type SiteId = (typeof SITES)[number]['id'];

export function siteLabel(id: string | null): string {
  return SITES.find((s) => s.id === id)?.label ?? '';
}

export interface Dose {
  id: number;
  timestamp: number;
  day: string;
  medication: string;
  doseMg: number | null;
  site: string | null;
  note: string | null;
}

interface DoseRow {
  id: number;
  timestamp: number;
  day: string;
  medication: string;
  dose_mg: number | null;
  site: string | null;
  note: string | null;
}

const toDose = (r: DoseRow): Dose => ({ id: r.id, timestamp: r.timestamp, day: r.day, medication: r.medication, doseMg: r.dose_mg, site: r.site, note: r.note });

/** Records a dose exactly as given and returns its id (an Undo deletes exactly that dose). */
export async function logDose(d: { medication: string; doseMg: number | null; site: string | null; note?: string; timestamp?: number }): Promise<number> {
  const db = await appDb();
  const ts = d.timestamp ?? Date.now();
  const r = await db.runAsync('INSERT INTO med_doses (timestamp, day, medication, dose_mg, site, note) VALUES (?, ?, ?, ?, ?, ?)', [
    ts,
    dayKey(new Date(ts)),
    d.medication,
    d.doseMg,
    d.site,
    d.note?.trim() || null,
  ]);
  return r.lastInsertRowId;
}

export async function deleteDose(id: number): Promise<void> {
  const db = await appDb();
  await db.runAsync('DELETE FROM med_doses WHERE id = ?', [id]);
}

export async function getDose(id: number): Promise<Dose | null> {
  const db = await appDb();
  const row = await db.getFirstAsync<DoseRow>('SELECT * FROM med_doses WHERE id = ?', [id]);
  return row ? toDose(row) : null;
}

/** delete_dose's Undo: the exact row back with its id (day and note as stored); false when that id exists. */
export async function restoreDose(d: Dose): Promise<boolean> {
  const db = await appDb();
  const r = await db.runAsync(
    `INSERT INTO med_doses (id, timestamp, day, medication, dose_mg, site, note)
     SELECT ?, ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM med_doses WHERE id = ?)`,
    [d.id, d.timestamp, d.day, d.medication, d.doseMg ?? null, d.site ?? null, d.note ?? null, d.id],
  );
  return r.changes > 0;
}

export async function getDoses(limit = 200): Promise<Dose[]> {
  const db = await appDb();
  const rows = await db.getAllAsync<DoseRow>('SELECT * FROM med_doses ORDER BY timestamp DESC LIMIT ?', [limit]);
  return rows.map(toDose);
}

/**
 * Rotation: the site you have gone longest without using (never-used sites
 * first, in list order). Injecting the same spot repeatedly irritates it.
 */
export function suggestSite(doses: Dose[]): SiteId {
  const last = new Map<string, number>();
  for (const d of doses) if (d.site && !last.has(d.site)) last.set(d.site, d.timestamp);
  let best: SiteId = SITES[0].id;
  let bestTs = Infinity;
  for (const s of SITES) {
    const ts = last.get(s.id) ?? -1;
    if (ts < bestTs) {
      best = s.id;
      bestTs = ts;
    }
  }
  return best;
}

export interface NextDose {
  /** When the next dose is due by your schedule. */
  due: Date;
  /** Whole days until due; 0 = today, negative = overdue. */
  daysAway: number;
  /** A dose was already logged for the current period. */
  takenThisPeriod: boolean;
}

/**
 * When the next dose is due, from the schedule and the last logged dose.
 * Weekly: the first scheduled weekday at least 4 days after the last dose (so a
 * dose taken a day late does not make the next one due 6 days later). Daily:
 * the day after the last dose. Before any dose: the next scheduled slot.
 */
export function nextDose(s: Glp1Settings, doses: Dose[], now = new Date()): NextDose {
  const last = doses[0];
  const startOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const today = startOf(now);
  const plus = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const lastDay = last ? startOf(new Date(last.timestamp)) : null;

  let dueDay: Date;
  if (medById(s.medication).frequency === 'daily') {
    dueDay = lastDay ? plus(lastDay, 1) : today;
  } else {
    let d = lastDay ? plus(lastDay, 4) : today;
    while (((d.getDay() + 6) % 7) + 1 !== s.doseDay) d = plus(d, 1);
    dueDay = d;
  }
  const due = new Date(dueDay.getFullYear(), dueDay.getMonth(), dueDay.getDate(), Math.floor(s.doseMinutes / 60), s.doseMinutes % 60);
  const daysAway = Math.round((dueDay.getTime() - today.getTime()) / 86_400_000);
  return { due, daysAway, takenThisPeriod: !!last && daysAway > 0 };
}

/** "Week 6" — counted from the first dose. */
export function treatmentWeek(s: Glp1Settings, doses: Dose[]): number | null {
  const start = s.startDay ?? doses[doses.length - 1]?.day ?? null;
  if (!start) return null;
  const [y, m, d] = start.split('-').map(Number);
  const days = Math.floor((Date.now() - new Date(y, m - 1, d).getTime()) / 86_400_000);
  return days < 0 ? null : Math.floor(days / 7) + 1;
}

/** Weight change since the first dose (or the start date), in kg. */
export async function weightSinceStart(s: Glp1Settings, doses: Dose[]): Promise<{ startKg: number; nowKg: number; startDay: string } | null> {
  const start = s.startDay ?? doses[doses.length - 1]?.day ?? null;
  if (!start) return null;
  const weights = await getWeights(800);
  if (weights.length < 2) return null;
  // The last weigh-in on or before the start, or the first after it within a week.
  const before = [...weights].reverse().find((w) => w.day <= start);
  const after = weights.find((w) => w.day > start && w.day <= addDays(start, 7));
  const base = before ?? after;
  const latest = weights[weights.length - 1];
  if (!base || latest.day <= base.day) return null;
  return { startKg: base.weightKg, nowKg: latest.weightKg, startDay: base.day };
}

/* -------------------------------------------------------- side effects */

export const SIDE_EFFECTS = [
  { id: 'nausea', label: 'Nausea' },
  { id: 'vomiting', label: 'Vomiting' },
  { id: 'diarrhea', label: 'Diarrhea' },
  { id: 'constipation', label: 'Constipation' },
  { id: 'reflux', label: 'Heartburn / reflux' },
  { id: 'bloating', label: 'Bloating' },
  { id: 'fatigue', label: 'Tiredness' },
  { id: 'headache', label: 'Headache' },
  { id: 'dizziness', label: 'Dizziness' },
  { id: 'site_reaction', label: 'Injection-site reaction' },
] as const;

export const SEVERITY = ['None', 'Mild', 'Moderate', 'Severe'] as const;

export async function getSideEffectsForDay(day: string): Promise<Record<string, number>> {
  const db = await appDb();
  const rows = await db.getAllAsync<{ symptom: string; severity: number }>('SELECT symptom, severity FROM side_effects WHERE day = ?', [day]);
  return Object.fromEntries(rows.map((r) => [r.symptom, r.severity]));
}

/** One severity per symptom per day; 0 clears it. */
export async function setSideEffect(day: string, symptom: string, severity: number): Promise<void> {
  const db = await appDb();
  await db.runAsync('DELETE FROM side_effects WHERE day = ? AND symptom = ?', [day, symptom]);
  if (severity > 0) {
    await db.runAsync('INSERT INTO side_effects (day, symptom, severity, timestamp) VALUES (?, ?, ?, ?)', [day, symptom, severity, Date.now()]);
  }
}

/** Days with each symptom, and the worst severity, between two days inclusive. */
export async function sideEffectSummary(fromDay: string, toDay: string): Promise<{ symptom: string; days: number; worst: number }[]> {
  const db = await appDb();
  const rows = await db.getAllAsync<{ symptom: string; days: number; worst: number }>(
    'SELECT symptom, COUNT(*) AS days, MAX(severity) AS worst FROM side_effects WHERE day >= ? AND day <= ? GROUP BY symptom ORDER BY days DESC',
    [fromDay, toDay],
  );
  return rows;
}

export function sideEffectLabel(id: string): string {
  return SIDE_EFFECTS.find((s) => s.id === id)?.label ?? id;
}
