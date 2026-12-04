import type { MealCategory, MealEntry } from './types';

/**
 * Protein spread across the day. Muscle building responds to protein meal by
 * meal, so the research-backed pattern is about 0.4 g per kg of body weight at
 * each of at least four meals, which also adds up to the 1.6 g/kg a day where
 * the benefit levels off (Schoenfeld & Aragon, 2018). Going over at a meal is
 * fine: this only flags meals that fall short.
 */
export const PER_MEAL_G_PER_KG = 0.4;
/** "About" 0.4 g/kg: a meal within 10% counts. */
const CLOSE_ENOUGH = 0.9;

export interface MealProtein {
  category: MealCategory;
  grams: number;
  logged: boolean;
  hit: boolean;
}

export interface ProteinSpread {
  /** Grams per meal to aim for. */
  target: number;
  meals: MealProtein[];
  /** Meals logged so far that reached the target. */
  hits: number;
  logged: number;
}

const MEALS: MealCategory[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export function proteinSpread(entries: MealEntry[], bodyweightKg: number): ProteinSpread {
  const target = Math.round(bodyweightKg * PER_MEAL_G_PER_KG);
  // Old entries without a meal go with snacks rather than vanishing.
  const bucket = (c: MealCategory): MealCategory => (c === 'uncategorized' ? 'snack' : c);
  const meals = MEALS.map((category) => {
    const list = entries.filter((e) => bucket(e.category) === category);
    const grams = list.reduce((s, e) => s + e.totals.protein_g, 0);
    return { category, grams, logged: list.length > 0, hit: list.length > 0 && grams >= target * CLOSE_ENOUGH };
  });
  return { target, meals, hits: meals.filter((m) => m.hit).length, logged: meals.filter((m) => m.logged).length };
}
