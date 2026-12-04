import { structured } from './ai';
import { addMeal, appDb } from './db';
import { lifeStage } from './dri';
import { timestampForDay } from './logging';
import { getJsonPref, setJsonPref } from './settings';
import type { MicroKey, NutrientKey } from './micros';
import type { FoodItem } from './types';

/**
 * Supplements that count toward your vitamins and minerals, the way Cronometer
 * does it: each one is saved once (from its Supplement Facts label or typed
 * in), and logging it adds a zero-calorie entry under "Supplements" on Today
 * whose nutrients flow into every total, report and Health Connect sync.
 *
 * Amounts come from the label, never from the model's memory, and units are
 * converted here (IU to µg or mg, folic acid to DFE) rather than by the AI.
 *
 * Several Tolerable Upper Intake Levels apply to supplements only (magnesium,
 * niacin, folic acid, vitamin E, preformed vitamin A). The nutrient report
 * leaves those out for food; supplementWarnings() checks them here.
 */

export interface Supplement {
  id: number;
  name: string;
  /** "1 capsule", "2 gummies"… */
  serving: string;
  /** One serving, as a log entry item. */
  item: FoodItem;
  /** Logged automatically every day. */
  daily: boolean;
}

/** Nutrients a supplement can carry, with the unit the app stores. */
export const SUPPLEMENT_NUTRIENTS: { key: NutrientKey; label: string; unit: 'mg' | 'µg' | 'g'; iu?: boolean }[] = [
  { key: 'vitamin_d_ug', label: 'Vitamin D', unit: 'µg', iu: true },
  { key: 'vitamin_c_mg', label: 'Vitamin C', unit: 'mg' },
  { key: 'vitamin_b12_ug', label: 'Vitamin B12', unit: 'µg' },
  { key: 'iron_mg', label: 'Iron', unit: 'mg' },
  { key: 'zinc_mg', label: 'Zinc', unit: 'mg' },
  { key: 'magnesium_mg', label: 'Magnesium', unit: 'mg' },
  { key: 'calcium_mg', label: 'Calcium', unit: 'mg' },
  { key: 'omega3_g', label: 'Omega-3 (EPA + DHA)', unit: 'g' },
  { key: 'vitamin_a_ug', label: 'Vitamin A', unit: 'µg', iu: true },
  { key: 'vitamin_e_mg', label: 'Vitamin E', unit: 'mg', iu: true },
  { key: 'vitamin_k_ug', label: 'Vitamin K', unit: 'µg' },
  { key: 'vitamin_b6_mg', label: 'Vitamin B6', unit: 'mg' },
  { key: 'folate_ug', label: 'Folate (DFE)', unit: 'µg' },
  { key: 'thiamin_mg', label: 'Thiamin (B1)', unit: 'mg' },
  { key: 'riboflavin_mg', label: 'Riboflavin (B2)', unit: 'mg' },
  { key: 'niacin_mg', label: 'Niacin (B3)', unit: 'mg' },
  { key: 'pantothenic_mg', label: 'Pantothenic acid (B5)', unit: 'mg' },
  { key: 'selenium_ug', label: 'Selenium', unit: 'µg' },
  { key: 'copper_mg', label: 'Copper', unit: 'mg' },
  { key: 'manganese_mg', label: 'Manganese', unit: 'mg' },
  { key: 'potassium_mg', label: 'Potassium', unit: 'mg' },
  { key: 'choline_mg', label: 'Choline', unit: 'mg' },
  { key: 'caffeine_mg', label: 'Caffeine', unit: 'mg' },
];

export type LabelUnit = 'g' | 'mg' | 'mcg' | 'IU' | 'mcg_DFE' | 'mcg_RAE';

/**
 * Converts an amount as printed to the app's unit for that nutrient.
 * IU: vitamin D 40 IU = 1 µg; vitamin E 1 IU = 0.67 mg for natural (d-alpha)
 * and 0.45 mg for synthetic (dl-alpha) tocopherol; vitamin A 1 IU = 0.3 µg RAE
 * as retinol, 0.15 µg RAE as supplemental beta-carotene (NIH ODS fact sheets).
 * Plain folic acid in µg becomes DFE at 1.7×.
 */
export function toAppAmount(key: NutrientKey, amount: number, unit: LabelUnit, form = ''): number | null {
  if (!(amount >= 0)) return null;
  const def = SUPPLEMENT_NUTRIENTS.find((n) => n.key === key);
  if (!def) return null;
  const f = form.toLowerCase();
  if (unit === 'IU') {
    if (key === 'vitamin_d_ug') return amount / 40;
    if (key === 'vitamin_e_mg') return amount * (/\bdl-|synthetic|all-rac/.test(f) ? 0.45 : 0.67);
    if (key === 'vitamin_a_ug') return amount * (/carotene/.test(f) && !/retin/.test(f) ? 0.15 : 0.3);
    return null;
  }
  const grams = unit === 'g' ? amount : unit === 'mg' ? amount / 1000 : amount / 1_000_000;
  const asApp = def.unit === 'g' ? grams : def.unit === 'mg' ? grams * 1000 : grams * 1_000_000;
  if (key === 'folate_ug' && unit === 'mcg' && /folic/.test(f)) return asApp * 1.7;
  return asApp;
}

/** Builds the log item for one serving. */
export function supplementItem(name: string, nutrients: Partial<Record<NutrientKey, number>>, extra: { calories?: number; sugarG?: number; folicAcidUg?: number; preformedVitaminAUg?: number } = {}): FoodItem {
  const micros: Partial<Record<MicroKey, number>> = {};
  let potassium: number | undefined;
  for (const [k, v] of Object.entries(nutrients) as [NutrientKey, number][]) {
    if (typeof v !== 'number' || !(v > 0)) continue;
    const rounded = Math.round(v * 1000) / 1000;
    if (k === 'potassium_mg') potassium = rounded;
    else if (k !== 'sodium_mg') micros[k as MicroKey] = rounded;
  }
  return {
    name,
    // One serving; never rescaled by grams, so the mass is nominal.
    estimated_grams: 1,
    calories: Math.max(0, Math.round(extra.calories ?? 0)),
    protein_g: 0,
    carbs_g: extra.sugarG ?? 0,
    fat_g: 0,
    sugar_g: extra.sugarG,
    potassium_mg: potassium,
    processing: 'processed',
    refined_carbs: false,
    micros,
    microSource: { kind: 'label' },
    supplement: {
      folicAcidUg: extra.folicAcidUg,
      preformedVitaminAUg: extra.preformedVitaminAUg,
    },
  };
}

/* ---------------------------------------------------------------- storage */

/** The supplements table is created with the rest of the schema (db.ts). */
const table = () => appDb();

export async function getSupplements(): Promise<Supplement[]> {
  const db = await table();
  const rows = await db.getAllAsync<{ id: number; name: string; serving: string; item: string; daily: number }>('SELECT * FROM supplements ORDER BY name COLLATE NOCASE');
  return rows.flatMap((r) => {
    try {
      return [{ id: r.id, name: r.name, serving: r.serving, item: JSON.parse(r.item) as FoodItem, daily: r.daily === 1 }];
    } catch {
      return [];
    }
  });
}

export async function saveSupplement(s: Omit<Supplement, 'id'>): Promise<number> {
  const db = await table();
  const r = await db.runAsync('INSERT INTO supplements (name, serving, item, daily, created_at) VALUES (?, ?, ?, ?, ?)', [
    s.name.trim() || 'Supplement',
    s.serving.trim(),
    JSON.stringify({ ...s.item, name: s.name.trim() || 'Supplement' }),
    s.daily ? 1 : 0,
    Date.now(),
  ]);
  return r.lastInsertRowId;
}

export async function setSupplementDaily(id: number, daily: boolean): Promise<void> {
  const db = await table();
  await db.runAsync('UPDATE supplements SET daily = ? WHERE id = ?', [daily ? 1 : 0, id]);
}

export async function deleteSupplement(id: number): Promise<void> {
  const db = await table();
  await db.runAsync('DELETE FROM supplements WHERE id = ?', [id]);
}

/** A supplement's row exactly as stored, so a voice delete's Undo can put it back with its id. */
export interface SupplementRowSnapshot {
  id: number;
  name: string;
  serving: string;
  item: string;
  daily: number;
  created_at: number;
}

export async function getSupplementRow(id: number): Promise<SupplementRowSnapshot | null> {
  const db = await table();
  return (await db.getFirstAsync<SupplementRowSnapshot>('SELECT id, name, serving, item, daily, created_at FROM supplements WHERE id = ?', [id])) ?? null;
}

/** Puts a deleted supplement back with the same id; false when that id is in use again. */
export async function restoreSupplementRow(r: SupplementRowSnapshot): Promise<boolean> {
  const db = await table();
  const res = await db.runAsync(
    'INSERT INTO supplements (id, name, serving, item, daily, created_at) SELECT ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM supplements WHERE id = ?)',
    [r.id, r.name, r.serving, r.item, r.daily, r.created_at, r.id],
  );
  return res.changes > 0;
}

/** Logs one serving on a day. Returns the new entry's id. */
export async function logSupplement(s: Supplement, day: string, servings = 1): Promise<number> {
  const scaled: FoodItem = servings === 1 ? s.item : scaleSupplement(s.item, servings);
  return addMeal({
    category: 'supplements',
    title: servings === 1 ? s.name : `${s.name} ×${servings}`,
    items: [{ ...scaled, name: s.name }],
    source: 'supplement',
    photoUri: null,
    confidence: null,
    timestamp: timestampForDay(day),
  });
}

function scaleSupplement(item: FoodItem, k: number): FoodItem {
  const micros: Partial<Record<MicroKey, number>> = {};
  for (const [key, v] of Object.entries(item.micros ?? {})) micros[key as MicroKey] = (v as number) * k;
  return {
    ...item,
    calories: item.calories * k,
    carbs_g: item.carbs_g * k,
    sugar_g: item.sugar_g != null ? item.sugar_g * k : undefined,
    potassium_mg: item.potassium_mg != null ? item.potassium_mg * k : undefined,
    micros,
    supplement: item.supplement && {
      folicAcidUg: item.supplement.folicAcidUg != null ? item.supplement.folicAcidUg * k : undefined,
      preformedVitaminAUg: item.supplement.preformedVitaminAUg != null ? item.supplement.preformedVitaminAUg * k : undefined,
    },
  };
}

/** Supplements marked "every day" that aren't logged on `day` yet. */
export async function dailySupplementsToLog(day: string): Promise<Supplement[]> {
  const daily = (await getSupplements()).filter((s) => s.daily);
  if (!daily.length) return [];
  const db = await appDb();
  const logged = await db.getAllAsync<{ title: string }>("SELECT title FROM meals WHERE day = ? AND category = 'supplements'", [day]);
  const names = new Set(logged.map((r) => r.title));
  return daily.filter((s) => !names.has(s.name));
}

/**
 * Logs today's "every day" supplements, once per day. Deleting one afterwards
 * (you didn't take it) sticks: it is not logged again until tomorrow.
 */
export async function runSupplementAutolog(today: string): Promise<{ names: string[]; mealIds: number[] }> {
  const KEY = 'macrosnap.supplementAutolog';
  const state = await getJsonPref<{ lastRunDay: string | null }>(KEY, { lastRunDay: null });
  if (state.lastRunDay === today) return { names: [], mealIds: [] };
  const due = await dailySupplementsToLog(today);
  const names: string[] = [];
  const mealIds: number[] = [];
  for (const s of due) {
    mealIds.push(await logSupplement(s, today));
    names.push(s.name);
  }
  await setJsonPref(KEY, { lastRunDay: today });
  return { names, mealIds };
}

/* ------------------------------------------------------- upper limits */

/**
 * Tolerable Upper Intake Levels that apply to supplements (and fortificants)
 * only, by life stage 9-13 / 14-18 / 19+ (US/Canadian DRIs, Institute of
 * Medicine). Above these, side effects become likely; they are limits, not targets.
 */
const SUPPLEMENT_UL: { label: string; ul: [number, number, number]; unit: string; amount: (items: FoodItem[]) => number; why: string }[] = [
  {
    label: 'Magnesium',
    ul: [350, 350, 350],
    unit: 'mg',
    amount: (items) => sum(items, (i) => i.micros?.magnesium_mg),
    why: 'supplemental magnesium above this commonly causes diarrhoea and cramps',
  },
  {
    label: 'Niacin',
    ul: [20, 30, 35],
    unit: 'mg',
    amount: (items) => sum(items, (i) => i.micros?.niacin_mg),
    why: 'more than this from supplements causes skin flushing',
  },
  {
    label: 'Folic acid',
    ul: [600, 800, 1000],
    unit: 'µg',
    amount: (items) => sum(items, (i) => i.supplement?.folicAcidUg ?? (i.micros?.folate_ug != null ? i.micros.folate_ug / 1.7 : undefined)),
    why: 'high folic acid can mask a vitamin B12 deficiency',
  },
  {
    label: 'Vitamin E',
    ul: [600, 800, 1000],
    unit: 'mg',
    amount: (items) => sum(items, (i) => i.micros?.vitamin_e_mg),
    why: 'high-dose vitamin E raises bleeding risk',
  },
  {
    label: 'Vitamin A (retinol)',
    ul: [1700, 2800, 3000],
    unit: 'µg',
    amount: (items) => sum(items, (i) => i.supplement?.preformedVitaminAUg ?? i.micros?.vitamin_a_ug),
    why: 'too much preformed vitamin A can harm the liver and bones',
  },
];

function sum(items: FoodItem[], pick: (i: FoodItem) => number | undefined): number {
  return items.reduce((a, i) => a + (pick(i) ?? 0), 0);
}

export interface SupplementWarning {
  label: string;
  amount: number;
  ul: number;
  unit: string;
  message: string;
}

/** Checks a day's supplement items against the supplement-only upper limits. */
export function supplementWarnings(items: FoodItem[], age: number): SupplementWarning[] {
  const supps = items.filter((i) => i.supplement);
  if (!supps.length) return [];
  const stage = lifeStage(age);
  const idx = stage === 0 ? 0 : stage === 1 ? 1 : 2;
  const out: SupplementWarning[] = [];
  for (const rule of SUPPLEMENT_UL) {
    const amount = rule.amount(supps);
    const ul = rule.ul[idx];
    if (amount > ul) {
      out.push({
        label: rule.label,
        amount,
        ul,
        unit: rule.unit,
        message: `Your supplements today give ${Math.round(amount)} ${rule.unit} of ${rule.label.toLowerCase()}, over the ${ul} ${rule.unit} upper limit for supplements at your age: ${rule.why}. Check the dose with a pharmacist or doctor.`,
      });
    }
  }
  return out;
}

/* ------------------------------------------------------- label reading */

const LABEL_KEYS = SUPPLEMENT_NUTRIENTS.map((n) => n.key);

const SUPPLEMENT_PROMPT = `You read Supplement Facts / Medicinal Ingredients panels from photographs of vitamin and supplement packaging and transcribe them exactly. You are an OCR tool, not an estimator.

Rules:
- Report what ONE serving contains, exactly as printed. Never estimate or fill in a value that isn't printed.
- For each listed nutrient you recognise, give the amount and the unit exactly as printed: "mcg" (also µg), "mg", "g", "IU", "mcg_DFE" for folate printed as mcg DFE, "mcg_RAE" for vitamin A printed as mcg RAE.
- "form" is the chemical form if printed, e.g. "cholecalciferol", "d-alpha tocopherol", "dl-alpha tocopheryl acetate", "retinyl palmitate", "beta-carotene", "folic acid", "methylfolate", "magnesium citrate". Empty string if not printed.
- Omega-3: report EPA + DHA combined in grams as omega3_g if both are listed.
- folic_acid_mcg: the folic acid amount in mcg if printed separately (often in brackets after the DFE amount), else -1.
- vitamin_a_preformed_mcg: the part of vitamin A that is retinol/retinyl (not beta-carotene) in mcg RAE if you can tell, else -1.
- Ignore ingredients that aren't in the allowed list (herbs, creatine, probiotics…).
- If the photo is not a supplement label or is unreadable, set readable to false and explain in notes.`;

function supplementSchema(): Record<string, unknown> {
  return {
    type: 'object',
    properties: {
      readable: { type: 'boolean' },
      product_name: { type: 'string', description: 'Product name if visible, else a short description such as "Vitamin D3 1000 IU".' },
      serving_description: { type: 'string', description: 'The serving as printed, e.g. "1 softgel".' },
      calories: { type: 'number', description: 'kcal per serving if printed, else -1.' },
      sugar_g: { type: 'number', description: 'Sugars per serving in g if printed (gummies), else -1.' },
      folic_acid_mcg: { type: 'number' },
      vitamin_a_preformed_mcg: { type: 'number' },
      nutrients: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            nutrient: { type: 'string', enum: LABEL_KEYS },
            amount: { type: 'number' },
            unit: { type: 'string', enum: ['g', 'mg', 'mcg', 'IU', 'mcg_DFE', 'mcg_RAE'] },
            form: { type: 'string' },
          },
          required: ['nutrient', 'amount', 'unit', 'form'],
          additionalProperties: false,
        },
      },
      notes: { type: 'string' },
    },
    required: ['readable', 'product_name', 'serving_description', 'calories', 'sugar_g', 'folic_acid_mcg', 'vitamin_a_preformed_mcg', 'nutrients', 'notes'],
    additionalProperties: false,
  };
}

export interface ReadSupplement {
  name: string;
  serving: string;
  item: FoodItem;
  /** What was read, as printed, for the review screen. */
  lines: { label: string; amount: number; unit: string }[];
  notes: string;
}

export async function readSupplementLabel(base64: string): Promise<ReadSupplement> {
  const raw = (await structured({
    system: SUPPLEMENT_PROMPT,
    parts: [
      { type: 'image', base64, mediaType: 'image/jpeg' },
      { type: 'text', text: 'Transcribe this supplement label.' },
    ],
    schema: supplementSchema(),
    toolName: 'read_supplement',
    toolDescription: 'Transcribe the Supplement Facts panel for one serving.',
  })) as {
    readable: boolean;
    product_name: string;
    serving_description: string;
    calories: number;
    sugar_g: number;
    folic_acid_mcg: number;
    vitamin_a_preformed_mcg: number;
    nutrients: { nutrient: NutrientKey; amount: number; unit: LabelUnit; form: string }[];
    notes: string;
  };
  if (!raw.readable) throw new Error(raw.notes || 'That doesn’t look like a readable supplement label.');

  const amounts: Partial<Record<NutrientKey, number>> = {};
  const lines: ReadSupplement['lines'] = [];
  for (const n of raw.nutrients ?? []) {
    const value = toAppAmount(n.nutrient, n.amount, n.unit, n.form);
    const def = SUPPLEMENT_NUTRIENTS.find((d) => d.key === n.nutrient);
    if (value == null || !def) continue;
    amounts[n.nutrient] = (amounts[n.nutrient] ?? 0) + value;
    lines.push({ label: def.label, amount: Math.round(value * 100) / 100, unit: def.unit });
  }
  if (!lines.length) throw new Error('No vitamins or minerals the app tracks were found on that label.');
  const name = raw.product_name?.trim() || 'Supplement';
  const folic = raw.folic_acid_mcg >= 0 ? raw.folic_acid_mcg : undefined;
  const preformed = raw.vitamin_a_preformed_mcg >= 0 ? raw.vitamin_a_preformed_mcg : undefined;
  return {
    name,
    serving: raw.serving_description?.trim() || '1 serving',
    item: supplementItem(name, amounts, {
      calories: raw.calories >= 0 ? raw.calories : 0,
      sugarG: raw.sugar_g >= 0 ? raw.sugar_g : undefined,
      folicAcidUg: folic,
      preformedVitaminAUg: preformed,
    }),
    lines,
    notes: raw.notes ?? '',
  };
}
