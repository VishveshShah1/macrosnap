import type { FoodItem } from './types';
import type { MicroKey } from './micros';
import {
  AUTO_MATCH_SCORE,
  loadNutrientDb,
  microsForFood,
  searchIndex,
  type DbFood,
  type Match,
  type NutrientIndex,
} from './nutrientDb';

/**
 * Turns database hints on a food item into measured micronutrients.
 *
 *  - `usda_parts` (menu library, USDA search): exact, curated matches.
 *  - `usda_query` (photo scans): the model's USDA-style description, matched
 *    against the bundled database. Attached automatically only when the match
 *    is strong; otherwise left for the user to pick on the review card.
 *
 * Runs before every save (db.ts), so no logging path can skip it.
 */

/** A part this small (a pinch of sugar in a coffee) may lack a nutrient without voiding it. */
const MINOR_SHARE = 0.1;

function partMicros(index: NutrientIndex, parts: [number, number, number?][], grams: number) {
  const totals: Partial<Record<MicroKey, number>> = {};
  const unmeasured = new Set<MicroKey>();
  let potassium: number | undefined = 0;
  const names: string[] = [];
  let first: DbFood | undefined;

  for (const [fdcId, share, fillId] of parts) {
    const food = index.byId.get(fdcId);
    if (!food) continue;
    first ??= food;
    names.push(food.name);
    const fill = fillId ? index.byId.get(fillId) : undefined;
    const g = grams * share;
    // The fill food only covers nutrients the primary was never measured for.
    const merged = { ...(fill ? microsForFood(fill, g) : {}), ...microsForFood(food, g) };
    for (const [k, v] of Object.entries(merged)) totals[k as MicroKey] = (totals[k as MicroKey] ?? 0) + (v ?? 0);

    // A nutrient a major ingredient lacks cannot be reported as a total.
    if (share >= MINOR_SHARE) for (const key of index.microKeys) if (!(key in merged)) unmeasured.add(key);

    const k100 = food.per100.potassium_mg ?? fill?.per100.potassium_mg;
    potassium = k100 === undefined || potassium === undefined ? undefined : potassium + (k100 * g) / 100;
  }
  for (const key of unmeasured) delete totals[key];
  // Summing parts leaves float noise (0.0951999…); keep three significant figures.
  for (const [k, v] of Object.entries(totals)) totals[k as MicroKey] = sig3(v ?? 0);
  return { micros: totals, potassium, first, composite: parts.length > 1, names };
}

function sig3(x: number): number {
  if (x === 0) return 0;
  const digits = Math.max(0, 3 - Math.floor(Math.log10(Math.abs(x))) - 1);
  return Math.round(x * 10 ** digits) / 10 ** digits;
}

/** Attaches a chosen database food to an item, scaled to its grams. */
export function attachFood(item: FoodItem, food: DbFood, opts: { replacePotassium?: boolean } = {}): FoodItem {
  const grams = item.estimated_grams;
  const next: FoodItem = {
    ...item,
    micros: microsForFood(food, grams),
    microSource: { kind: 'usda', fdcId: food.fdcId, name: food.name },
    usda_parts: [[food.fdcId, 1]],
  };
  delete next.indian;
  // A photo estimate of potassium is a guess; the database figure is measured.
  if (opts.replacePotassium && food.per100.potassium_mg !== undefined) {
    next.potassium_mg = Math.round((food.per100.potassium_mg * grams) / 100);
  }
  return next;
}

/**
 * Takes calories and macros from the database food as well. Used where the
 * person stated the amount (described meals, recipes): the model's job there is
 * only to name the food and convert the portion to grams, and USDA's measured
 * composition beats the model's arithmetic.
 */
export function withDatabaseMacros(item: FoodItem, food: DbFood): FoodItem {
  const p = food.per100;
  if (p.kcal === undefined || p.protein_g === undefined || p.fat_g === undefined || p.carbs_g === undefined) {
    return item;
  }
  const f = item.estimated_grams / 100;
  const r1 = (v: number) => Math.round(v * f * 10) / 10;
  return {
    ...item,
    calories: Math.round(p.kcal * f),
    protein_g: r1(p.protein_g),
    carbs_g: r1(p.carbs_g),
    fat_g: r1(p.fat_g),
    ...(p.sugar_g !== undefined ? { sugar_g: r1(p.sugar_g) } : null),
    ...(p.sodium_mg !== undefined ? { sodium_mg: Math.round(p.sodium_mg * f) } : null),
    macrosFromUsda: true,
  };
}

/**
 * For foods described in words: attach the USDA match (micros, potassium and
 * macros) wherever it is strong. Weak matches are left for the review card.
 */
export async function matchDescribedItems(items: FoodItem[]): Promise<FoodItem[]> {
  try {
    const index = await loadNutrientDb();
    return items.map((item) => {
      if (item.indian || !item.usda_query) return item;
      const top = searchIndex(index, item.usda_query, 1)[0];
      if (!top || top.score < AUTO_MATCH_SCORE) return item;
      return withDatabaseMacros(attachFood(item, top.food, { replacePotassium: true }), top.food);
    });
  } catch {
    return items;
  }
}

/** Removes a database match, leaving the item with no micronutrient data. */
export function detachFood(item: FoodItem): FoodItem {
  const { indian: _dish, micros: _m, microSource: _s, usda_parts: _p, macrosFromUsda: _u, ...rest } = item;
  return rest;
}

export function resolveWithIndex(index: NutrientIndex, item: FoodItem): FoodItem {
  if (item.micros && item.microSource) return item;
  if (item.usda_parts?.length) {
    const r = partMicros(index, item.usda_parts, item.estimated_grams);
    if (!r.first) {
      // Newer than the bundled snapshot: keep the values the live USDA API returned.
      return item.micros
        ? { ...item, microSource: { kind: 'usda', fdcId: item.usda_parts[0][0], name: item.name } }
        : item;
    }
    return {
      ...item,
      micros: r.micros,
      // The menu library marks unpublished potassium as 0; the database knows better.
      ...(!item.potassium_mg && r.potassium !== undefined ? { potassium_mg: Math.round(r.potassium) } : null),
      microSource: {
        kind: 'usda',
        fdcId: r.first.fdcId,
        name: r.composite ? r.names.join(' + ') : r.first.name,
        ...(r.composite ? { composite: true } : null),
      },
    };
  }
  // Legacy entries: micros with no recorded source were AI estimates.
  if (item.micros) return { ...item, microSource: { kind: 'estimate' } };
  if (item.usda_query) {
    const top = searchIndex(index, item.usda_query, 1)[0];
    if (top && top.score >= AUTO_MATCH_SCORE) return attachFood(item, top.food, { replacePotassium: true });
  }
  return item;
}

/** Fills in micros wherever a database hint allows. Never throws: logging must not fail on this. */
export async function ensureMicros(items: FoodItem[]): Promise<FoodItem[]> {
  if (!items.some((i) => !i.microSource && (i.usda_parts?.length || i.usda_query || i.micros))) return items;
  try {
    const index = await loadNutrientDb();
    return items.map((i) => resolveWithIndex(index, i));
  } catch {
    return items;
  }
}

/** Candidates for the review card's "pick a match" list. */
export async function suggestMatches(query: string, limit = 6): Promise<Match[]> {
  if (query.trim().length < 2) return [];
  const index = await loadNutrientDb();
  return searchIndex(index, query, limit);
}

export { AUTO_MATCH_SCORE };
