import type { AnalysisResult, FoodItem } from './types';

export interface Warning {
  itemIndex: number | null;
  level: 'warn' | 'error';
  message: string;
}

/** Energy per gram of the macronutrients, used to cross-check the model's own arithmetic. */
const KCAL = { protein: 4, carb: 4, fat: 9 } as const;

/**
 * Nothing edible exceeds ~9 kcal/g (pure fat). Anything above this is an
 * arithmetic slip or a hallucinated portion, not a real food.
 */
const MAX_KCAL_PER_G = 9.5;
const MAX_ITEM_GRAMS = 2500;
const MAX_ITEM_KCAL = 3000;

function clampNonNegative(n: unknown): number {
  const v = typeof n === 'number' && Number.isFinite(n) ? n : 0;
  return v < 0 ? 0 : v;
}

/**
 * Sanity-check and repair a single item.
 *
 * The dominant failure mode of vision models on food photos is not misnaming the
 * dish, it is portion size — and a single bad portion can distort a whole day.
 * Where the stated calories disagree with the stated macros by more than a
 * quarter, we trust the macros, because those are what the app actually totals.
 */
function guardItem(item: FoodItem, index: number): { item: FoodItem; warnings: Warning[] } {
  const warnings: Warning[] = [];

  const cleaned: FoodItem = {
    name: (item.name || 'Unknown item').trim(),
    estimated_grams: clampNonNegative(item.estimated_grams),
    calories: clampNonNegative(item.calories),
    protein_g: clampNonNegative(item.protein_g),
    carbs_g: clampNonNegative(item.carbs_g),
    fat_g: clampNonNegative(item.fat_g),
    sugar_g: clampNonNegative(item.sugar_g),
    sodium_mg: clampNonNegative(item.sodium_mg),
    potassium_mg: clampNonNegative(item.potassium_mg),
    processing: item.processing ?? 'processed',
    refined_carbs: item.refined_carbs ?? false,
  };
  // Database hints must survive the clean-up, or scans arrive with no way to
  // look up their vitamins and minerals.
  if (typeof item.usda_query === 'string' && item.usda_query.trim()) cleaned.usda_query = item.usda_query.trim();
  if (item.indian) {
    cleaned.indian = item.indian;
    if (item.sugar_g === undefined) delete cleaned.sugar_g;
    if (item.sodium_mg === undefined) delete cleaned.sodium_mg;
    if (item.potassium_mg === undefined) delete cleaned.potassium_mg;
  }
  if (item.micros) cleaned.micros = item.micros;
  if (item.microSource) cleaned.microSource = item.microSource;
  if (item.usda_parts) cleaned.usda_parts = item.usda_parts;
  if (item.macrosFromUsda) cleaned.macrosFromUsda = true;

  // Sugar is a subset of carbohydrate; more sugar than carbs is arithmetically
  // impossible and usually means the model double-counted.
  if ((cleaned.sugar_g ?? 0) > cleaned.carbs_g + 1) {
    cleaned.sugar_g = cleaned.carbs_g;
  }

  const fromMacros =
    cleaned.protein_g * KCAL.protein + cleaned.carbs_g * KCAL.carb + cleaned.fat_g * KCAL.fat;

  if (fromMacros > 0) {
    const drift = Math.abs(cleaned.calories - fromMacros) / fromMacros;
    if (drift > 0.25) {
      warnings.push({
        itemIndex: index,
        level: 'warn',
        message: `"${cleaned.name}": stated ${Math.round(cleaned.calories)} kcal but its macros work out to ${Math.round(fromMacros)} kcal. Using the macro figure.`,
      });
      cleaned.calories = Math.round(fromMacros);
    }
  } else if (cleaned.calories > 0) {
    warnings.push({
      itemIndex: index,
      level: 'warn',
      message: `"${cleaned.name}": calories given with no macros to back them up.`,
    });
  }

  if (cleaned.estimated_grams > 0) {
    const density = cleaned.calories / cleaned.estimated_grams;
    if (density > MAX_KCAL_PER_G) {
      warnings.push({
        itemIndex: index,
        level: 'error',
        message: `"${cleaned.name}": ${density.toFixed(1)} kcal/g is denser than pure fat. Portion or calories are wrong — check this one.`,
      });
    }
  }

  if (cleaned.estimated_grams > MAX_ITEM_GRAMS) {
    warnings.push({
      itemIndex: index,
      level: 'error',
      message: `"${cleaned.name}": ${Math.round(cleaned.estimated_grams)} g is an implausible single portion.`,
    });
  }

  if (cleaned.calories > MAX_ITEM_KCAL) {
    warnings.push({
      itemIndex: index,
      level: 'error',
      message: `"${cleaned.name}": ${Math.round(cleaned.calories)} kcal in one item — verify before saving.`,
    });
  }

  return { item: cleaned, warnings };
}

export function guardAnalysis(result: AnalysisResult): { result: AnalysisResult; warnings: Warning[] } {
  const warnings: Warning[] = [];
  const items: FoodItem[] = [];

  for (let i = 0; i < result.items.length; i++) {
    const { item, warnings: w } = guardItem(result.items[i], i);
    items.push(item);
    warnings.push(...w);
  }

  if (items.length === 0) {
    warnings.push({
      itemIndex: null,
      level: 'error',
      message: 'No food was identified in this photo. Try again with better lighting, or log it manually.',
    });
  }

  const confidence = result.confidence === null ? null : Math.min(1, Math.max(0, result.confidence ?? 0));
  if (confidence !== null && confidence < 0.5 && items.length > 0) {
    warnings.push({
      itemIndex: null,
      level: 'warn',
      message: 'Low confidence on this photo — the numbers are a rough guess. Adjust before saving.',
    });
  }

  return { result: { ...result, items, confidence }, warnings };
}

/**
 * Food-quality flags for a single entry, shown on the review card before saving.
 *
 * These are deliberately about the food in front of you rather than a daily
 * score — a warning you see while deciding to log something is more useful than
 * a verdict at midnight. Thresholds are per-entry, not per-day.
 */
export function dietQualityWarnings(items: FoodItem[]): Warning[] {
  const warnings: Warning[] = [];
  if (items.length === 0) return warnings;

  const sugar = items.reduce((s, i) => s + (i.sugar_g ?? 0), 0);
  const sodium = items.reduce((s, i) => s + (i.sodium_mg ?? 0), 0);

  const ultra = items.filter((i) => i.processing === 'ultra_processed');
  const refined = items.filter((i) => i.refined_carbs);

  if (sugar >= 25) {
    warnings.push({
      itemIndex: null,
      level: sugar >= 40 ? 'error' : 'warn',
      message: `${Math.round(sugar)} g of sugar in this entry — around ${Math.round(sugar / 4)} teaspoons. Large sugar hits spike blood glucose and leave you hungry sooner.`,
    });
  }

  if (sodium >= 1200) {
    warnings.push({
      itemIndex: null,
      level: sodium >= 2000 ? 'error' : 'warn',
      message: `${Math.round(sodium)} mg of sodium here, against a common daily ceiling of ${2300} mg for the whole day.`,
    });
  }

  if (ultra.length > 0) {
    const names = ultra.slice(0, 3).map((i) => i.name).join(', ');
    warnings.push({
      itemIndex: null,
      level: 'warn',
      message: `Ultra-processed: ${names}${ultra.length > 3 ? ` and ${ultra.length - 3} more` : ''}. These are engineered to be easy to overeat and tend to displace food with actual nutrients.`,
    });
  }

  if (refined.length > 0 && ultra.length === 0) {
    const names = refined.slice(0, 3).map((i) => i.name).join(', ');
    warnings.push({
      itemIndex: null,
      level: 'warn',
      message: `Refined carbs: ${names}. Swapping for a wholegrain version keeps you full longer for the same calories.`,
    });
  }

  return warnings;
}

/** Day-level nutrition warnings for the dashboard. */
export function dayQualityWarnings(totals: {
  sugar_g: number;
  sodium_mg: number;
}): Warning[] {
  const out: Warning[] = [];
  if (totals.sugar_g > 50) {
    out.push({
      itemIndex: null,
      level: totals.sugar_g > 80 ? 'error' : 'warn',
      message: `${Math.round(totals.sugar_g)} g of sugar today. Worth easing off for the rest of the day.`,
    });
  }
  if (totals.sodium_mg > 2300) {
    out.push({
      itemIndex: null,
      level: totals.sodium_mg > 3500 ? 'error' : 'warn',
      message: `${Math.round(totals.sodium_mg)} mg of sodium today, above the usual 2300 mg ceiling. Drink water and go lighter on salt tomorrow.`,
    });
  }
  return out;
}

/** Day-level guard: catches the case where one bad scan blows out the daily total. */
export function guardDayTotal(totalCalories: number, target: number): Warning | null {
  if (target <= 0) return null;
  if (totalCalories > target * 2.5) {
    return {
      itemIndex: null,
      level: 'warn',
      message: `Today's total is ${Math.round(totalCalories)} kcal against a ${target} kcal target. One of these entries is probably wrong.`,
    };
  }
  return null;
}
