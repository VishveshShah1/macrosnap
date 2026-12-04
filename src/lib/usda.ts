import type { FoodItem } from './types';
import type { MicroKey } from './micros';
import { getUsdaKey } from './settings';

/**
 * USDA FoodData Central. Free, no cost tier, 1,000 requests/hour on a personal
 * key. Used for verified manual search, and as a sanity reference against the
 * model's own estimates.
 */
const BASE = 'https://api.nal.usda.gov/fdc/v1';

/** Nutrient numbers are stable across FDC datasets; names are not. */
const NUTRIENT = {
  energyKcal: '208',
  /** Foundation foods often report only Atwater energy. */
  energyAtwaterSpecific: '958',
  energyAtwaterGeneral: '957',
  protein: '203',
  fat: '204',
  carbs: '205',
  sugars: '269',
  sodium: '307',
  potassium: '306',
} as const;

interface FdcNutrient {
  nutrientNumber?: string;
  value?: number;
}

interface FdcFood {
  fdcId: number;
  dataType?: string;
  description: string;
  brandOwner?: string;
  brandName?: string;
  servingSize?: number;
  servingSizeUnit?: string;
  foodNutrients?: FdcNutrient[];
}

export interface UsdaResult {
  fdcId: number;
  description: string;
  brand?: string;
  /** Per 100 g, which is how FDC normalises Foundation and SR Legacy data. */
  per100g: {
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
    sugar_g: number;
    sodium_mg: number;
    potassium_mg: number;
  };
  /** Measured micronutrients per 100 g. A missing key was not measured — not 0. */
  micros100g: Partial<Record<MicroKey, number>>;
  /** Branded entries carry only what the label lists; the rest are lab-analysed. */
  branded: boolean;
}

function nutrientValue(food: FdcFood, number: string): number {
  return measured(food, number) ?? 0;
}

function measured(food: FdcFood, number: string): number | undefined {
  const match = food.foodNutrients?.find((n) => n.nutrientNumber === number);
  return typeof match?.value === 'number' ? match.value : undefined;
}

/** FDC nutrient numbers for each micronutrient; alternatives in order of preference. */
const MICRO_NUMBERS: Record<Exclude<MicroKey, 'omega3_g' | 'omega6_g' | 'met_cys_g' | 'phe_tyr_g'>, string[]> = {
  fiber_g: ['291'], saturated_fat_g: ['606'], cholesterol_mg: ['601'],
  calcium_mg: ['301'], copper_mg: ['312'], iron_mg: ['303'], magnesium_mg: ['304'],
  manganese_mg: ['315'], phosphorus_mg: ['305'], selenium_ug: ['317'], zinc_mg: ['309'],
  vitamin_a_ug: ['320'], vitamin_c_mg: ['401'], vitamin_d_ug: ['328'], vitamin_e_mg: ['323'],
  vitamin_k_ug: ['430'], thiamin_mg: ['404'], riboflavin_mg: ['405'], niacin_mg: ['406'],
  pantothenic_mg: ['410'], vitamin_b6_mg: ['415'], folate_ug: ['435', '417'], vitamin_b12_ug: ['418'],
  choline_mg: ['421'], beta_carotene_ug: ['321'], lutein_zeaxanthin_ug: ['338'], lycopene_ug: ['337'],
  trans_fat_g: ['605'], mufa_g: ['645'], pufa_g: ['646'], caffeine_mg: ['262'], alcohol_g: ['221'],
  histidine_g: ['512'], isoleucine_g: ['503'], leucine_g: ['504'], lysine_g: ['505'],
  threonine_g: ['502'], tryptophan_g: ['501'], valine_g: ['510'],
};

function sumOf(food: FdcFood, groups: string[][]): number | undefined {
  const parts = groups.map((alts) => alts.map((n) => measured(food, n)).find((v) => v !== undefined));
  return parts.every((v) => v === undefined) ? undefined : parts.reduce<number>((s, v) => s + (v ?? 0), 0);
}

function microsFrom(food: FdcFood): Partial<Record<MicroKey, number>> {
  const out: Partial<Record<MicroKey, number>> = {};
  for (const [key, numbers] of Object.entries(MICRO_NUMBERS)) {
    const v = numbers.map((n) => measured(food, n)).find((x) => x !== undefined);
    if (v !== undefined) out[key as MicroKey] = v;
  }
  if (out.vitamin_d_ug === undefined) {
    const iu = measured(food, '324');
    if (iu !== undefined) out.vitamin_d_ug = iu / 40;
  }
  const n3 = sumOf(food, [['851', '619'], ['629'], ['631'], ['621']]);
  if (n3 !== undefined) out.omega3_g = n3;
  const n6 = sumOf(food, [['675', '618'], ['620']]);
  if (n6 !== undefined) out.omega6_g = n6;
  // Amino-acid pairs, as the DRIs define them: only when both halves were measured.
  const pair = (a: string, b: string) => {
    const x = measured(food, a);
    const y = measured(food, b);
    return x !== undefined && y !== undefined ? x + y : undefined;
  };
  const mc = pair('506', '507');
  if (mc !== undefined) out.met_cys_g = mc;
  const pt = pair('508', '509');
  if (pt !== undefined) out.phe_tyr_g = pt;
  return out;
}

export async function searchUsda(query: string, signal?: AbortSignal): Promise<UsdaResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const key = await getUsdaKey();
  const url =
    `${BASE}/foods/search?api_key=${encodeURIComponent(key)}` +
    `&query=${encodeURIComponent(trimmed)}` +
    `&pageSize=25&dataType=${encodeURIComponent('Foundation,SR Legacy,Branded')}`;

  const res = await fetch(url, { signal });
  if (res.status === 429) {
    throw new Error('USDA rate limit reached. Add your own free key in Settings.');
  }
  if (!res.ok) {
    throw new Error(`USDA search failed (${res.status}).`);
  }

  const json = (await res.json()) as { foods?: FdcFood[] };
  return (json.foods ?? []).map((food) => ({
    fdcId: food.fdcId,
    description: food.description,
    brand: food.brandName || food.brandOwner,
    branded: food.dataType === 'Branded',
    per100g: {
      calories:
        measured(food, NUTRIENT.energyKcal) ??
        measured(food, NUTRIENT.energyAtwaterSpecific) ??
        nutrientValue(food, NUTRIENT.energyAtwaterGeneral),
      protein_g: nutrientValue(food, NUTRIENT.protein),
      carbs_g: nutrientValue(food, NUTRIENT.carbs),
      fat_g: nutrientValue(food, NUTRIENT.fat),
      sugar_g: nutrientValue(food, NUTRIENT.sugars),
      // FDC reports sodium and potassium in milligrams already.
      sodium_mg: nutrientValue(food, NUTRIENT.sodium),
      potassium_mg: nutrientValue(food, NUTRIENT.potassium),
    },
    micros100g: microsFrom(food),
  }));
}

/**
 * Minimum characters before a query is worth spending a request on. Two letters
 * matches thousands of foods and burns quota for a useless result list.
 */
export const MIN_QUERY_LENGTH = 3;

/** Debounce before firing. Long enough that typing a word costs one request. */
export const SEARCH_DEBOUNCE_MS = 650;

const CACHE_TTL_MS = 10 * 60 * 1000;
const CACHE_LIMIT = 60;
const cache = new Map<string, { at: number; results: UsdaResult[] }>();

/**
 * Same as `searchUsda` but remembers recent queries.
 *
 * Backspacing through a word re-issues prefixes you already searched; without a
 * cache each one is a fresh request against an hourly quota.
 */
export async function searchUsdaCached(query: string, signal?: AbortSignal): Promise<UsdaResult[]> {
  const key = query.trim().toLowerCase();
  if (key.length < MIN_QUERY_LENGTH) return [];

  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
    // Refresh recency so the most-used queries survive eviction.
    cache.delete(key);
    cache.set(key, hit);
    return hit.results;
  }

  const results = await searchUsda(query, signal);
  cache.set(key, { at: Date.now(), results });
  if (cache.size > CACHE_LIMIT) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  return results;
}

/** Scales a per-100g USDA result to an actual portion. */
export function usdaToItem(result: UsdaResult, grams: number): FoodItem {
  const factor = grams / 100;
  return {
    name: result.brand ? `${result.description} (${result.brand})` : result.description,
    estimated_grams: Math.round(grams),
    calories: Math.round(result.per100g.calories * factor),
    protein_g: Math.round(result.per100g.protein_g * factor * 10) / 10,
    carbs_g: Math.round(result.per100g.carbs_g * factor * 10) / 10,
    fat_g: Math.round(result.per100g.fat_g * factor * 10) / 10,
    sugar_g: Math.round(result.per100g.sugar_g * factor * 10) / 10,
    sodium_mg: Math.round(result.per100g.sodium_mg * factor),
    potassium_mg: Math.round(result.per100g.potassium_mg * factor),
    // Database entries carry no processing signal, so stay neutral rather than
    // guessing and firing a misleading warning.
    processing: 'processed',
    refined_carbs: false,
    micros: Object.fromEntries(
      Object.entries(result.micros100g).map(([key, per100]) => [
        key,
        Math.round((per100 ?? 0) * factor * 1000) / 1000,
      ]),
    ) as Partial<Record<MicroKey, number>>,
    // Branded foods: label values only. Lab-analysed foods are re-read from the
    // bundled copy of the same USDA data when saved, so every food uses one set
    // of derivations (folate as DFE, vitamin A as RAE, omega-3 totals).
    ...(result.branded
      ? { microSource: { kind: 'label' as const } }
      : { usda_parts: [[result.fdcId, 1]] as [number, number][] }),
  };
}
