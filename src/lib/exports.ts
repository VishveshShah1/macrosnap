import { addDays, dayKey } from './day';
import { appDb, getMealsInRange, getWeights } from './db';
import { getFastHistory, fastHours } from './fasting';
import { getDoses, getGlp1Settings, medById, sideEffectLabel, sideEffectSummary, siteLabel, weightSinceStart } from './glp1';
import { formatGlucose, getGlucoseSettings, getReadings, glucoseStats, statusOf, tagLabel } from './glucose';
import { buildReport, targetContext } from './microReport';
import { formatAmount, MICRO_DEFS, type NutrientKey } from './micros';
import { sumItems } from './nutrition';
import { CONTENT_W, DIM, MARGIN, PdfDoc } from './pdf';
import { allTrackers, getEntriesInRange, formatEntry } from './trackers';
import { CATEGORY_LABEL, type FoodItem, type MealEntry, type UserProfile } from './types';
import { kgToUnit, type WeightUnit } from './units';

/**
 * Everything you can take out of the app: spreadsheets (CSV) of the food
 * diary, daily nutrition, health readings and workouts, plus two PDF reports —
 * a nutrition summary, and a health summary to bring to a doctor or dietitian.
 */

/* ------------------------------------------------------------------ CSV */

function cell(v: unknown): string {
  if (v === null || v === undefined) return '';
  const s = typeof v === 'number' ? (Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100)) : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** RFC 4180 CSV with a BOM, so Excel reads accents and "µg" correctly. */
export function toCsv(header: string[], rows: unknown[][]): string {
  return '﻿' + [header, ...rows].map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
}

const time = (ts: number) => {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

const microHeader = MICRO_DEFS.map((d) => `${d.label} (${d.unit})`);

function microValue(items: FoodItem[], key: NutrientKey): number | null {
  if (key === 'sodium_mg' || key === 'potassium_mg') return items.reduce((s, i) => s + (i[key] ?? 0), 0);
  let any = false;
  let sum = 0;
  for (const i of items) {
    const v = i.micros?.[key];
    if (typeof v === 'number') {
      any = true;
      sum += v;
    }
  }
  return any ? sum : null;
}

/** One row per food, the way Cronometer's "Food & Recipe Entries" export reads. */
export async function foodDiaryCsv(from: string, to: string): Promise<string> {
  const meals = await getMealsInRange(from, to);
  const rows: unknown[][] = [];
  for (const m of meals) {
    for (const i of m.items) {
      rows.push([
        m.day, time(m.timestamp), CATEGORY_LABEL[m.category], m.title, i.name, Math.round(i.estimated_grams),
        i.calories, i.protein_g, i.carbs_g, i.fat_g, i.sugar_g ?? null, i.sodium_mg ?? null, i.potassium_mg ?? null,
        ...MICRO_DEFS.filter((d) => d.key !== 'sodium_mg' && d.key !== 'potassium_mg').map((d) => i.micros?.[d.key as keyof NonNullable<FoodItem['micros']>] ?? null),
        i.microSource?.kind === 'usda' ? `USDA ${i.microSource.fdcId}` : i.microSource?.kind ?? '',
      ]);
    }
  }
  const micro = MICRO_DEFS.filter((d) => d.key !== 'sodium_mg' && d.key !== 'potassium_mg').map((d) => `${d.label} (${d.unit})`);
  return toCsv(
    ['Date', 'Time', 'Meal', 'Entry', 'Food', 'Grams', 'Calories', 'Protein (g)', 'Carbs (g)', 'Fat (g)', 'Sugar (g)', 'Sodium (mg)', 'Potassium (mg)', ...micro, 'Vitamin data'],
    rows,
  );
}

async function waterByDay(from: string, to: string): Promise<Map<string, number>> {
  const db = await appDb();
  const rows = await db.getAllAsync<{ day: string; ml: number }>('SELECT day, ml FROM water WHERE day >= ? AND day <= ?', [from, to]);
  return new Map(rows.map((r) => [r.day, r.ml]));
}

async function exerciseKcalByDay(from: string, to: string): Promise<Map<string, number>> {
  const db = await appDb();
  const rows = await db.getAllAsync<{ day: string; kcal: number }>('SELECT day, SUM(calories) AS kcal FROM cardio_entries WHERE day >= ? AND day <= ? GROUP BY day', [from, to]);
  return new Map(rows.map((r) => [r.day, r.kcal]));
}

function daysBetween(from: string, to: string): string[] {
  const out: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
}

function groupByDay(meals: MealEntry[]): Map<string, FoodItem[]> {
  const by = new Map<string, FoodItem[]>();
  for (const m of meals) by.set(m.day, [...(by.get(m.day) ?? []), ...m.items]);
  return by;
}

/** One row per day: energy, macros, water, weight, exercise and every nutrient. */
export async function dailyNutritionCsv(from: string, to: string, unit: WeightUnit): Promise<string> {
  const [meals, water, burned, weights] = await Promise.all([getMealsInRange(from, to), waterByDay(from, to), exerciseKcalByDay(from, to), getWeights(2000)]);
  const byDay = groupByDay(meals);
  const weightByDay = new Map(weights.map((w) => [w.day, w.weightKg]));
  const rows = daysBetween(from, to)
    .filter((d) => byDay.has(d) || water.has(d) || weightByDay.has(d))
    .map((d) => {
      const items = byDay.get(d) ?? [];
      const t = sumItems(items);
      const kg = weightByDay.get(d);
      return [
        d, items.length ? Math.round(t.calories) : null, t.protein_g, t.carbs_g, t.fat_g,
        water.get(d) ?? null, burned.get(d) ?? null, kg !== undefined ? kgToUnit(kg, unit) : null,
        ...MICRO_DEFS.map((def) => (items.length ? microValue(items, def.key) : null)),
      ];
    });
  return toCsv(['Date', 'Calories', 'Protein (g)', 'Carbs (g)', 'Fat (g)', 'Water (ml)', 'Exercise (kcal)', `Weight (${unit})`, ...microHeader], rows);
}

/** Weigh-ins, every health tracker reading, GLP-1 doses, side effects and fasts. */
export async function healthCsv(from: string, to: string, unit: WeightUnit): Promise<string> {
  const [weights, entries, defs, doses, fasts] = await Promise.all([getWeights(2000), getEntriesInRange(from, to), allTrackers(), getDoses(2000), getFastHistory(2000)]);
  const db = await appDb();
  const effects = await db.getAllAsync<{ day: string; symptom: string; severity: number; timestamp: number }>(
    'SELECT * FROM side_effects WHERE day >= ? AND day <= ? ORDER BY timestamp',
    [from, to],
  );
  const defById = new Map(defs.map((d) => [d.id, d]));
  const rows: unknown[][] = [];
  for (const w of weights) if (w.day >= from && w.day <= to) rows.push([w.day, time(w.timestamp), 'Weight', kgToUnit(w.weightKg, unit), null, unit, '']);
  for (const e of entries) {
    const def = defById.get(e.tracker);
    rows.push([e.day, time(e.timestamp), def?.label ?? e.tracker, e.value, e.value2, def?.unit ?? '', e.text ?? '']);
  }
  for (const d of doses) {
    if (d.day < from || d.day > to) continue;
    rows.push([d.day, time(d.timestamp), `Dose: ${medById(d.medication).label}`, d.doseMg, null, d.doseMg !== null ? 'mg' : '', [siteLabel(d.site), d.note].filter(Boolean).join(' · ')]);
  }
  for (const s of effects) rows.push([s.day, time(s.timestamp), `Side effect: ${sideEffectLabel(s.symptom)}`, s.severity, null, '1-3', '']);
  for (const f of fasts) {
    const day = dayKey(new Date(f.startTs));
    if (day < from || day > to) continue;
    rows.push([day, time(f.startTs), `Fast (${f.protocol})`, Math.round(fastHours(f) * 10) / 10, f.targetHours, 'hours', '']);
  }
  rows.sort((a, b) => `${a[0]} ${a[1]}`.localeCompare(`${b[0]} ${b[1]}`));
  return toCsv(['Date', 'Time', 'What', 'Value', 'Value 2', 'Unit', 'Note'], rows);
}

/** Strength sets and cardio sessions. */
export async function workoutsCsv(from: string, to: string, unit: WeightUnit): Promise<string> {
  const db = await appDb();
  const sets = await db.getAllAsync<{ day: string; timestamp: number; name: string; set_index: number; weight_kg: number; reps: number; duration_s: number | null; added_kg: number | null; kind: string | null }>(
    `SELECT s.day, s.timestamp, e.name, s.set_index, s.weight_kg, s.reps, s.duration_s, s.added_kg, e.kind FROM workout_sets s
       JOIN exercises e ON e.id = s.exercise_id WHERE s.day >= ? AND s.day <= ? ORDER BY s.timestamp`,
    [from, to],
  );
  const extra = (s: (typeof sets)[number]) =>
    s.kind === 'bodyweight' && s.added_kg != null ? `incl. body weight; added ${kgToUnit(s.added_kg, unit)} ${unit}`
    : s.kind === 'assisted' && s.added_kg != null ? `incl. body weight; assist ${kgToUnit(s.added_kg, unit)} ${unit}`
    : null;
  const cardio = await db.getAllAsync<{ day: string; timestamp: number; name: string; minutes: number; distance_km: number; calories: number }>(
    `SELECT c.day, c.timestamp, e.name, c.minutes, c.distance_km, c.calories FROM cardio_entries c
       JOIN exercises e ON e.id = c.exercise_id WHERE c.day >= ? AND c.day <= ? ORDER BY c.timestamp`,
    [from, to],
  );
  const rows: unknown[][] = [
    ...sets.map((s) => [
      s.day, time(s.timestamp), s.name, s.kind === 'timed' ? 'Hold' : 'Strength', s.set_index + 1, kgToUnit(s.weight_kg, unit),
      s.kind === 'timed' ? null : s.reps, s.duration_s ?? null, null, null, null, extra(s),
    ]),
    ...cardio.map((c) => [c.day, time(c.timestamp), c.name, 'Cardio', null, null, null, null, c.minutes, c.distance_km || null, c.calories || null, null]),
  ];
  rows.sort((a, b) => `${a[0]} ${a[1]}`.localeCompare(`${b[0]} ${b[1]}`));
  return toCsv(['Date', 'Time', 'Exercise', 'Type', 'Set', `Weight (${unit})`, 'Reps', 'Seconds', 'Minutes', 'Distance (km)', 'Calories', 'Note'], rows);
}

/* ------------------------------------------------------------------ PDF */

const fmtDay = (d: string) => {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(y, m - 1, day).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};
const range = (from: string, to: string) => `${fmtDay(from)} – ${fmtDay(to)}`;
const generated = () => `Generated ${new Date().toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}`;

interface NutritionSummary {
  loggedDays: number;
  daily: { day: string; items: FoodItem[] }[];
  avg: { calories: number; protein_g: number; carbs_g: number; fat_g: number; sugar_g: number; sodium_mg: number };
  report: ReturnType<typeof buildReport>;
}

async function summarise(from: string, to: string, profile: UserProfile): Promise<NutritionSummary> {
  const meals = await getMealsInRange(from, to);
  const byDay = groupByDay(meals);
  const daily = daysBetween(from, to).map((day) => ({ day, items: byDay.get(day) ?? [] }));
  const logged = daily.filter((d) => d.items.length);
  const n = logged.length || 1;
  const totals = logged.map((d) => sumItems(d.items));
  const avg = (k: 'calories' | 'protein_g' | 'carbs_g' | 'fat_g' | 'sugar_g' | 'sodium_mg') => totals.reduce((s, t) => s + t[k], 0) / n;
  return {
    loggedDays: logged.length,
    daily,
    avg: { calories: avg('calories'), protein_g: avg('protein_g'), carbs_g: avg('carbs_g'), fat_g: avg('fat_g'), sugar_g: avg('sugar_g'), sodium_mg: avg('sodium_mg') },
    report: buildReport(logged.flatMap((d) => d.items), targetContext(profile)),
  };
}

function nutrientTable(doc: PdfDoc, s: NutritionSummary, keys?: NutrientKey[]): void {
  const n = s.loggedDays || 1;
  const rows = MICRO_DEFS.filter((d) => (keys ? keys.includes(d.key) : true))
    .map((d) => s.report.rows[d.key])
    .filter((r) => r && (r.target.amount !== undefined || keys))
    .map((r) => {
      const amount = r.amount / n;
      const goal = r.target.amount;
      return [
        r.def.label,
        // No food in the period had it measured: unknown, not zero.
        r.coverage === 0 ? '—' : `${formatAmount(amount)} ${r.def.unit}`,
        goal !== undefined ? `${formatAmount(goal)} ${r.def.unit}${r.target.kind === 'limit' ? ' max' : ''}` : '—',
        goal ? `${Math.round((amount / goal) * 100)}%` : '',
        `${Math.round(r.coverage * 100)}%`,
      ];
    });
  doc.table(
    [
      { label: 'Nutrient', width: 3 },
      { label: 'Daily average', width: 2, align: 'right' },
      { label: 'Target', width: 2, align: 'right' },
      { label: '% of target', width: 1.4, align: 'right' },
      { label: 'Data coverage', width: 1.6, align: 'right' },
    ],
    rows,
  );
}

/** Nutrition report: averages, the daily log, every nutrient against its target, top foods. */
export async function nutritionReportPdf(from: string, to: string, profile: UserProfile, unit: WeightUnit): Promise<Uint8Array> {
  const s = await summarise(from, to, profile);
  const weights = (await getWeights(2000)).filter((w) => w.day >= from && w.day <= to);
  const water = await waterByDay(from, to);
  const doc = new PdfDoc('Nutrition report', `MacroSnap · ${range(from, to)} · ${generated()}`);
  doc.header(`${range(from, to)} · ${s.loggedDays} of ${s.daily.length} days logged`);

  doc.heading('Daily averages (logged days)');
  doc.facts([
    ['Calories', `${Math.round(s.avg.calories)} / ${profile.calorieTarget} kcal`],
    ['Protein', `${Math.round(s.avg.protein_g)} / ${profile.proteinTarget} g`],
    ['Carbohydrate', `${Math.round(s.avg.carbs_g)} / ${profile.carbTarget} g`],
    ['Fat', `${Math.round(s.avg.fat_g)} / ${profile.fatTarget} g`],
    ['Sugar', `${Math.round(s.avg.sugar_g)} g`],
    ['Sodium', `${Math.round(s.avg.sodium_mg)} mg`],
    ['Vitamin data quality', `${Math.round(s.report.quality)}%`],
    [
      'Weight change',
      weights.length >= 2 ? `${(kgToUnit(weights[weights.length - 1].weightKg, unit) - kgToUnit(weights[0].weightKg, unit)).toFixed(1)} ${unit}` : '—',
    ],
  ]);

  if (weights.length >= 2) {
    doc.heading(`Weight (${unit})`);
    const byDay = new Map(weights.map((w) => [w.day, kgToUnit(w.weightKg, unit)]));
    doc.chart(s.daily.map((d) => byDay.get(d.day) ?? null), { format: (v) => v.toFixed(1), connectGaps: true });
  }

  doc.heading('Day by day');
  const weightByDay = new Map(weights.map((w) => [w.day, kgToUnit(w.weightKg, unit)]));
  doc.table(
    [
      { label: 'Date', width: 2.2 },
      { label: 'kcal', width: 1, align: 'right' },
      { label: 'Protein', width: 1.1, align: 'right' },
      { label: 'Carbs', width: 1.1, align: 'right' },
      { label: 'Fat', width: 1, align: 'right' },
      { label: 'Fibre', width: 1, align: 'right' },
      { label: 'Water', width: 1.1, align: 'right' },
      { label: `Weight`, width: 1.2, align: 'right' },
    ],
    s.daily
      .filter((d) => d.items.length || water.has(d.day) || weightByDay.has(d.day))
      .map((d) => {
        const t = sumItems(d.items);
        const fibre = microValue(d.items, 'fiber_g');
        return [
          fmtDay(d.day),
          d.items.length ? String(Math.round(t.calories)) : '—',
          d.items.length ? `${Math.round(t.protein_g)} g` : '',
          d.items.length ? `${Math.round(t.carbs_g)} g` : '',
          d.items.length ? `${Math.round(t.fat_g)} g` : '',
          fibre !== null ? `${Math.round(fibre)} g` : '',
          water.has(d.day) ? `${((water.get(d.day) ?? 0) / 1000).toFixed(1)} L` : '',
          weightByDay.has(d.day) ? `${weightByDay.get(d.day)!.toFixed(1)} ${unit}` : '',
        ];
      }),
  );

  doc.heading('Vitamins, minerals and more (daily average)');
  doc.paragraph('Values come from USDA FoodData Central lab data or product labels, never estimated. "Data coverage" is the share of calories whose food had that nutrient measured; low coverage means the real total is likely higher.', { size: 8, color: DIM });
  nutrientTable(doc, s);

  doc.heading('Top foods by calories');
  const foods = new Map<string, number>();
  const all = s.daily.flatMap((d) => d.items);
  for (const i of all) foods.set(i.name, (foods.get(i.name) ?? 0) + i.calories);
  const total = all.reduce((sum, i) => sum + i.calories, 0) || 1;
  doc.table(
    [
      { label: 'Food', width: 5 },
      { label: 'Calories', width: 1.5, align: 'right' },
      { label: 'Share', width: 1, align: 'right' },
    ],
    [...foods.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15)
      .map(([name, kcal]) => [name, String(Math.round(kcal)), `${Math.round((kcal / total) * 100)}%`]),
  );
  return doc.toBytes();
}

/**
 * Health summary for a doctor, dietitian or diabetes educator: weight, blood
 * pressure, blood sugar, A1C, medications and GLP-1 doses with side effects,
 * then a short nutrition summary. Self-recorded data, and it says so.
 */
export async function doctorReportPdf(from: string, to: string, profile: UserProfile, unit: WeightUnit): Promise<Uint8Array> {
  const [s, weightsAll, entries, defs, glucose, glp1, doses] = await Promise.all([
    summarise(from, to, profile),
    getWeights(2000),
    getEntriesInRange(from, to),
    allTrackers(),
    getGlucoseSettings(),
    getGlp1Settings(),
    getDoses(2000),
  ]);
  const weights = weightsAll.filter((w) => w.day >= from && w.day <= to);
  const defById = new Map(defs.map((d) => [d.id, d]));
  const doc = new PdfDoc('Health summary', `MacroSnap · self-recorded by the patient · ${generated()}`);
  doc.header(`${range(from, to)} · recorded by the patient in the MacroSnap app`);

  doc.facts([
    ['Name', '________________________'],
    ['Age / sex', `${profile.age} / ${profile.sex === 'male' ? 'Male' : 'Female'}`],
    ['Height', `${Math.round(profile.heightCm)} cm`],
    ['Current weight', weights.length ? `${kgToUnit(weights[weights.length - 1].weightKg, unit).toFixed(1)} ${unit}` : `${kgToUnit(profile.weightKg, unit).toFixed(1)} ${unit}`],
  ]);

  // Weight
  doc.heading('Weight');
  if (weights.length >= 2) {
    const first = weights[0];
    const last = weights[weights.length - 1];
    const bmi = last.weightKg / (profile.heightCm / 100) ** 2;
    doc.facts([
      ['Start', `${kgToUnit(first.weightKg, unit).toFixed(1)} ${unit} (${fmtDay(first.day)})`],
      ['Latest', `${kgToUnit(last.weightKg, unit).toFixed(1)} ${unit} (${fmtDay(last.day)})`],
      ['Change', `${(kgToUnit(last.weightKg, unit) - kgToUnit(first.weightKg, unit)).toFixed(1)} ${unit}`],
      ['BMI (latest)', profile.age < 20 ? `${bmi.toFixed(1)} (use BMI-for-age under 20)` : bmi.toFixed(1)],
    ]);
    const byDay = new Map(weights.map((w) => [w.day, kgToUnit(w.weightKg, unit)]));
    doc.chart(daysBetween(from, to).map((d) => byDay.get(d) ?? null), { height: 90, format: (v) => v.toFixed(1), connectGaps: true });
  } else doc.paragraph('Fewer than two weigh-ins in this period.', { color: DIM });

  // Blood pressure
  const bp = entries.filter((e) => e.tracker === 'blood_pressure' && e.value !== null && e.value2 !== null);
  if (bp.length) {
    doc.heading('Blood pressure');
    const avgSys = bp.reduce((a, e) => a + (e.value ?? 0), 0) / bp.length;
    const avgDia = bp.reduce((a, e) => a + (e.value2 ?? 0), 0) / bp.length;
    doc.facts([
      ['Readings', String(bp.length)],
      ['Average', `${Math.round(avgSys)}/${Math.round(avgDia)} mmHg`],
    ]);
    doc.table(
      [
        { label: 'Date', width: 2 },
        { label: 'Time', width: 1 },
        { label: 'Systolic / diastolic', width: 2, align: 'right' },
      ],
      bp.slice(-30).map((e) => [fmtDay(e.day), time(e.timestamp), `${e.value}/${e.value2} mmHg`]),
    );
  }

  // Blood sugar
  const readings = await getReadings(from, to);
  const a1cLabs = entries.filter((e) => e.tracker === 'a1c' && e.value !== null);
  if (readings.length || a1cLabs.length) {
    doc.heading('Blood sugar');
    const stats = glucoseStats(readings, glucose);
    if (stats) {
      doc.facts([
        ['Readings', `${stats.count} on ${stats.days} days`],
        ['Average', formatGlucose(stats.mean, glucose.unit)],
        ['In target range', `${Math.round(stats.inRangePct)}%`],
        ['Low / high readings', `${stats.lows} / ${stats.highs}`],
        ['Targets used', `${glucose.preLow.toFixed(1)}–${glucose.preHigh.toFixed(1)} before meals, ${glucose.postLow.toFixed(1)}–${glucose.postHigh.toFixed(1)} after (mmol/L)`],
        ['Estimated A1C (ADAG)', stats.estimatedA1c !== null ? `${stats.estimatedA1c.toFixed(1)}%` : 'Needs 2+ weeks and 20+ readings'],
      ]);
      doc.chart(readings.map((r) => (glucose.unit === 'mgdl' ? r.mmol * 18.016 : r.mmol)), {
        height: 90,
        band: glucose.unit === 'mgdl' ? [glucose.preLow * 18.016, glucose.postHigh * 18.016] : [glucose.preLow, glucose.postHigh],
        format: (v) => (glucose.unit === 'mgdl' ? String(Math.round(v)) : v.toFixed(1)),
      });
      doc.table(
        [
          { label: 'Date', width: 2 },
          { label: 'Time', width: 1 },
          { label: 'When', width: 2 },
          { label: 'Reading', width: 1.6, align: 'right' },
          { label: '', width: 0.9, align: 'right' },
        ],
        readings.slice(-40).map((r) => {
          const st = statusOf(r.mmol, r.tag, glucose);
          return [fmtDay(r.day), time(r.timestamp), tagLabel(r.tag) || '—', formatGlucose(r.mmol, glucose.unit), st === 'in' ? '' : st === 'low' ? 'LOW' : 'HIGH'];
        }),
      );
    }
    if (a1cLabs.length) {
      doc.table(
        [
          { label: 'Lab A1C date', width: 2 },
          { label: 'A1C', width: 1, align: 'right' },
        ],
        a1cLabs.map((e) => [fmtDay(e.day), `${e.value}%`]),
      );
    }
    const insulin = entries.filter((e) => e.tracker === 'insulin');
    if (insulin.length) {
      doc.table(
        [
          { label: 'Insulin date', width: 2 },
          { label: 'Time', width: 1 },
          { label: 'Type', width: 2 },
          { label: 'Units', width: 1, align: 'right' },
        ],
        insulin.slice(-40).map((e) => [fmtDay(e.day), time(e.timestamp), tagLabel(e.text) || '—', String(e.value ?? '')]),
      );
    }
  }

  // GLP-1
  const periodDoses = doses.filter((d) => d.day >= from && d.day <= to).reverse();
  if (glp1.enabled || periodDoses.length) {
    doc.heading('GLP-1 medication');
    const since = await weightSinceStart(glp1, doses);
    doc.facts([
      ['Medication', medById(glp1.medication).label],
      ['Prescribed dose', glp1.doseMg !== null ? `${glp1.doseMg} mg` : '—'],
      ['Doses logged (period)', String(periodDoses.length)],
      ['Weight since starting', since ? `${(kgToUnit(since.nowKg, unit) - kgToUnit(since.startKg, unit)).toFixed(1)} ${unit} since ${fmtDay(since.startDay)}` : '—'],
    ]);
    if (periodDoses.length) {
      doc.table(
        [
          { label: 'Date', width: 2 },
          { label: 'Time', width: 1 },
          { label: 'Dose', width: 1.2, align: 'right' },
          { label: 'Site', width: 2 },
          { label: 'Note', width: 2.4 },
        ],
        periodDoses.map((d) => [fmtDay(d.day), time(d.timestamp), d.doseMg !== null ? `${d.doseMg} mg` : '—', siteLabel(d.site) || '—', d.note ?? '']),
      );
    }
    const effects = await sideEffectSummary(from, to);
    if (effects.length) {
      doc.table(
        [
          { label: 'Side effect', width: 3 },
          { label: 'Days reported', width: 1.5, align: 'right' },
          { label: 'Worst', width: 1.5, align: 'right' },
        ],
        effects.map((e) => [sideEffectLabel(e.symptom), String(e.days), ['', 'Mild', 'Moderate', 'Severe'][e.worst] ?? String(e.worst)]),
      );
    }
  }

  // Medications, supplements, symptoms, other readings
  const notes = entries.filter((e) => ['medication', 'symptom'].includes(e.tracker));
  if (notes.length) {
    doc.heading('Medications, supplements and symptoms');
    doc.table(
      [
        { label: 'Date', width: 2 },
        { label: 'Type', width: 1.6 },
        { label: 'Entry', width: 5 },
      ],
      notes.slice(-40).map((e) => [fmtDay(e.day), defById.get(e.tracker)?.label.split(' /')[0] ?? e.tracker, e.text ?? '']),
    );
  }
  const others = ['resting_hr', 'cholesterol', 'ketones', 'waist', 'body_fat', 'sleep', 'steps']
    .map((id) => ({ def: defById.get(id), list: entries.filter((e) => e.tracker === id) }))
    .filter((x) => x.def && x.list.length);
  if (others.length) {
    doc.heading('Other readings');
    doc.table(
      [
        { label: 'Measure', width: 2.4 },
        { label: 'Readings', width: 1, align: 'right' },
        { label: 'Average', width: 1.6, align: 'right' },
        { label: 'Latest', width: 2.4, align: 'right' },
      ],
      others.map(({ def, list }) => {
        const avg = list.reduce((a, e) => a + (e.value ?? 0), 0) / list.length;
        const latest = list[list.length - 1];
        return [def!.label, String(list.length), `${avg >= 100 ? Math.round(avg) : avg.toFixed(1)} ${def!.unit}`, `${formatEntry(def!, latest, false)} (${fmtDay(latest.day)})`];
      }),
    );
  }

  // Nutrition
  doc.heading('Nutrition (daily average of logged days)');
  doc.facts([
    ['Days logged', `${s.loggedDays} of ${s.daily.length}`],
    ['Calories', `${Math.round(s.avg.calories)} kcal`],
    ['Carbohydrate', `${Math.round(s.avg.carbs_g)} g`],
    ['Protein', `${Math.round(s.avg.protein_g)} g`],
    ['Fat', `${Math.round(s.avg.fat_g)} g`],
    ['Sugar', `${Math.round(s.avg.sugar_g)} g`],
  ]);
  nutrientTable(doc, s, ['fiber_g', 'saturated_fat_g', 'sodium_mg', 'potassium_mg', 'calcium_mg', 'iron_mg', 'vitamin_d_ug', 'vitamin_b12_ug', 'cholesterol_mg', 'caffeine_mg', 'alcohol_g']);

  doc.ensure(60);
  doc.y += 6;
  doc.line(MARGIN, doc.y, MARGIN + CONTENT_W, doc.y);
  doc.y += 8;
  doc.paragraph(
    'Self-recorded by the patient. Food values come from photo or text estimates matched to USDA data and product labels, so treat calorie figures as approximate. Readings are as entered, or imported from Health Connect. This summary is not a diagnosis.',
    { size: 8, color: DIM },
  );
  return doc.toBytes();
}

export function exportFileName(kind: string, from: string, to: string, ext: 'csv' | 'pdf'): string {
  return `macrosnap-${kind}-${from}-to-${to}.${ext}`;
}
