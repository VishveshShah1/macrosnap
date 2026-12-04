import { Platform } from 'react-native';

import type { FoodItem } from './types';
import type { MicroKey } from './micros';

/**
 * Open Food Facts: free, no key, crowd-sourced, and the best barcode coverage
 * available without a commercial contract. Data quality varies by product, so
 * results are shown to the user for confirmation rather than logged directly.
 */
const BASE = 'https://world.openfoodfacts.org/api/v2';

interface OffProduct {
  product_name?: string;
  brands?: string;
  quantity?: string;
  serving_size?: string;
  serving_quantity?: number | string;
  nova_group?: number;
  nutriments?: Record<string, number | string | undefined>;
}

export interface BarcodeResult {
  barcode: string;
  name: string;
  brand?: string;
  servingGrams: number | null;
  per100g: {
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
    sugar_g: number;
    sodium_mg: number;
    potassium_mg: number;
  };
  /** NOVA group from Open Food Facts, when the product has been classified. */
  novaGroup: number | null;
  /** Whatever the label lists, per 100 g. Labels are partial; absent = not listed. */
  micros100g: Partial<Record<MicroKey, number>>;
}

/**
 * Open Food Facts nutriment keys → our keys. OFF normalises every `_100g`
 * value to grams, so each entry carries the factor into our unit.
 */
const OFF_MICROS: [string, MicroKey, number][] = [
  ['fiber', 'fiber_g', 1],
  ['saturated-fat', 'saturated_fat_g', 1],
  ['cholesterol', 'cholesterol_mg', 1e3],
  ['omega-3-fat', 'omega3_g', 1],
  ['omega-6-fat', 'omega6_g', 1],
  ['calcium', 'calcium_mg', 1e3],
  ['copper', 'copper_mg', 1e3],
  ['iron', 'iron_mg', 1e3],
  ['magnesium', 'magnesium_mg', 1e3],
  ['manganese', 'manganese_mg', 1e3],
  ['phosphorus', 'phosphorus_mg', 1e3],
  ['selenium', 'selenium_ug', 1e6],
  ['zinc', 'zinc_mg', 1e3],
  ['vitamin-a', 'vitamin_a_ug', 1e6],
  ['vitamin-c', 'vitamin_c_mg', 1e3],
  ['vitamin-d', 'vitamin_d_ug', 1e6],
  ['vitamin-e', 'vitamin_e_mg', 1e3],
  ['vitamin-k', 'vitamin_k_ug', 1e6],
  ['vitamin-b1', 'thiamin_mg', 1e3],
  ['vitamin-b2', 'riboflavin_mg', 1e3],
  ['vitamin-pp', 'niacin_mg', 1e3],
  ['pantothenic-acid', 'pantothenic_mg', 1e3],
  ['vitamin-b6', 'vitamin_b6_mg', 1e3],
  ['vitamin-b9', 'folate_ug', 1e6],
  ['vitamin-b12', 'vitamin_b12_ug', 1e6],
  ['choline', 'choline_mg', 1e3],
];

function labelMicros(n: Record<string, number | string | undefined>): Partial<Record<MicroKey, number>> {
  const out: Partial<Record<MicroKey, number>> = {};
  for (const [offKey, key, factor] of OFF_MICROS) {
    const raw = n[`${offKey}_100g`];
    if (raw === undefined || raw === '') continue;
    const v = num(raw);
    if (Number.isFinite(v) && v >= 0) out[key] = v * factor;
  }
  return out;
}

function num(value: number | string | undefined): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (typeof value === 'string') {
    const parsed = parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export async function lookupBarcode(barcode: string, signal?: AbortSignal): Promise<BarcodeResult | null> {
  const clean = barcode.replace(/\D/g, '');
  if (!clean) return null;

  const url = `${BASE}/product/${encodeURIComponent(clean)}?fields=product_name,brands,quantity,serving_size,serving_quantity,nova_group,nutriments`;
  const res = await fetch(url, {
    signal,
    // Open Food Facts asks API consumers to identify themselves. Browsers send
    // their own User-Agent and a custom one would force a CORS preflight.
    headers: Platform.OS === 'web' ? undefined : { 'User-Agent': 'MacroSnap/1.0 (personal sideload)' },
  });

  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Barcode lookup failed (${res.status}).`);

  const json = (await res.json()) as { status?: number; product?: OffProduct };
  if (json.status !== 1 || !json.product) return null;

  const p = json.product;
  const n = p.nutriments ?? {};

  // OFF stores energy in kJ for most European products and kcal for others.
  let calories = num(n['energy-kcal_100g']);
  if (!calories) {
    const kj = num(n['energy_100g']) || num(n['energy-kj_100g']);
    if (kj) calories = kj / 4.184;
  }

  const servingQty = num(p.serving_quantity);

  // Prefer explicit sodium; otherwise derive it from salt (salt = sodium x 2.5).
  const sodiumMg = n.sodium_100g
    ? Math.round(num(n.sodium_100g) * 1000)
    : Math.round((num(n.salt_100g) / 2.5) * 1000);

  return {
    barcode: clean,
    name: p.product_name?.trim() || `Product ${clean}`,
    brand: p.brands?.split(',')[0]?.trim() || undefined,
    servingGrams: servingQty > 0 ? servingQty : null,
    per100g: {
      calories: Math.round(calories),
      protein_g: num(n.proteins_100g),
      carbs_g: num(n.carbohydrates_100g),
      fat_g: num(n.fat_100g),
      sugar_g: num(n.sugars_100g),
      // Open Food Facts stores sodium and potassium in grams, not milligrams.
      sodium_mg: sodiumMg,
      potassium_mg: Math.round(num(n.potassium_100g) * 1000),
    },
    novaGroup: typeof p.nova_group === 'number' ? p.nova_group : null,
    micros100g: labelMicros(n),
  };
}

export function barcodeToItem(result: BarcodeResult, grams: number): FoodItem {
  const factor = grams / 100;
  return {
    name: result.brand ? `${result.name} (${result.brand})` : result.name,
    estimated_grams: Math.round(grams),
    calories: Math.round(result.per100g.calories * factor),
    protein_g: Math.round(result.per100g.protein_g * factor * 10) / 10,
    carbs_g: Math.round(result.per100g.carbs_g * factor * 10) / 10,
    fat_g: Math.round(result.per100g.fat_g * factor * 10) / 10,
    sugar_g: Math.round(result.per100g.sugar_g * factor * 10) / 10,
    sodium_mg: Math.round(result.per100g.sodium_mg * factor),
    potassium_mg: Math.round(result.per100g.potassium_mg * factor),
    // NOVA 4 is the ultra-processed group, which is exactly what we warn on.
    processing:
      result.novaGroup === 4 ? 'ultra_processed' : result.novaGroup === 1 ? 'whole' : 'processed',
    refined_carbs: result.novaGroup === 4 && result.per100g.sugar_g > 10,
    micros: Object.fromEntries(
      Object.entries(result.micros100g).map(([k, v]) => [k, Math.round((v ?? 0) * factor * 1000) / 1000]),
    ) as Partial<Record<MicroKey, number>>,
    microSource: { kind: 'label' },
  };
}
