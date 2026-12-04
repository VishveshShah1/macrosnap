import type { FoodItem } from './types';

/**
 * Food grade (MyNetDiary's "Food Grade") using the published Nutri-Score 2023
 * algorithm for general foods — Santé publique France, "Nutri-Score Questions
 * & Answers" (updated algorithm), Tables 5 and 6; grade cut-offs from the
 * Scientific Committee report.
 *
 * Scored per 100 g. Drinks, and fats/oils/nuts/seeds, use different official
 * tables that could not be verified, so they are left unscored rather than
 * graded on the wrong scale (general-food rules would call olive oil an E and
 * a cola a C).
 */
export type Grade = 'A' | 'B' | 'C' | 'D' | 'E';

export interface FoodScore {
  scored: boolean;
  grade?: Grade;
  points?: number;
  /** Why it was not scored, or a caveat about the score. */
  note?: string;
}

// Lower bounds: points = number of thresholds the value is strictly above.
const ENERGY_KJ = [335, 670, 1005, 1340, 1675, 2010, 2345, 2680, 3015, 3350];
const SAT_FAT_G = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const SUGARS_G = [3.4, 6.8, 10, 14, 17, 20, 24, 27, 31, 34, 37, 41, 44, 48, 51];
const SALT_G = [0.2, 0.4, 0.6, 0.8, 1, 1.2, 1.4, 1.6, 1.8, 2, 2.2, 2.4, 2.6, 2.8, 3, 3.2, 3.4, 3.6, 3.8, 4];
const PROTEIN_G = [2.4, 4.8, 7.2, 9.6, 12, 14, 17];
const FIBRE_G = [3.0, 4.1, 5.2, 6.3, 7.4];

const points = (value: number, thresholds: number[]) => thresholds.filter((t) => value > t).length;

function fvlPoints(pct: number): number {
  if (pct > 80) return 5;
  if (pct > 60) return 2;
  if (pct > 40) return 1;
  return 0;
}

function gradeFor(score: number): Grade {
  if (score <= 0) return 'A';
  if (score <= 2) return 'B';
  if (score <= 10) return 'C';
  if (score <= 18) return 'D';
  return 'E';
}

/** USDA categories whose foods count as 100% fruit, vegetables or legumes. */
const FVL_CATEGORIES = new Set(['Fruits and Fruit Juices', 'Vegetables and Vegetable Products', 'Legumes and Legume Products']);
const RED_MEAT_CATEGORIES = new Set(['Beef Products', 'Pork Products', 'Lamb, Veal, and Game Products', 'Sausages and Luncheon Meats']);
const UNSCORED_CATEGORIES: Record<string, string> = {
  Beverages: 'Drinks use a separate Nutri-Score scale.',
  'Alcoholic Beverages': 'Drinks use a separate Nutri-Score scale.',
  'Fats and Oils': 'Fats and oils use a separate Nutri-Score scale.',
  'Nut and Seed Products': 'Nuts and seeds use a separate Nutri-Score scale.',
};
const DRINK_WORDS = /\b(coffee|latte|cappuccino|espresso|tea|juice|soda|cola|pop|milk|smoothie|shake|beer|wine|drink|water|capp|frappuccino|americano|cold brew|root beer|double double)\b/i;

/**
 * Scores one food item. `category` is the USDA food category of its match, when
 * known; it decides drinks, fats, red meat and the fruit/vegetable share.
 */
export function scoreFood(item: FoodItem, category?: string): FoodScore {
  const grams = item.estimated_grams;
  if (!grams || grams <= 0) return { scored: false, note: 'No portion weight.' };

  const unscored = category ? UNSCORED_CATEGORIES[category] : undefined;
  if (unscored) return { scored: false, note: unscored };
  const isJuice = category === 'Fruits and Fruit Juices' && /juice|nectar/i.test(item.name);
  if (isJuice || (!category && DRINK_WORDS.test(item.name))) return { scored: false, note: 'Drinks use a separate Nutri-Score scale.' };

  const per100 = (v: number | undefined) => ((v ?? 0) * 100) / grams;
  const satFat = item.micros?.saturated_fat_g;
  if (satFat === undefined && item.fat_g > 1) return { scored: false, note: 'Saturated fat is not known for this food.' };

  const kj = per100(item.calories) * 4.184;
  const salt = (per100(item.sodium_mg) * 2.5) / 1000;
  const n =
    points(kj, ENERGY_KJ) +
    points(per100(satFat), SAT_FAT_G) +
    points(per100(item.sugar_g), SUGARS_G) +
    points(salt, SALT_G);

  const isCheese = /^cheese\b/i.test(category ? item.microSource?.kind === 'usda' ? item.microSource.name : item.name : item.name);
  const isRedMeat = category ? RED_MEAT_CATEGORIES.has(category) : false;
  let protein = points(per100(item.protein_g), PROTEIN_G);
  if (isRedMeat) protein = Math.min(protein, 2);
  const fibre = points(per100(item.micros?.fiber_g), FIBRE_G);
  const fvl = fvlPoints(category && FVL_CATEGORIES.has(category) ? 100 : 0);

  // With 11+ unfavourable points, protein no longer offsets them (cheese excepted).
  const score = n >= 11 && !isCheese ? n - fibre - fvl : n - protein - fibre - fvl;
  return {
    scored: true,
    grade: gradeFor(score),
    points: score,
    note:
      item.micros?.fiber_g === undefined
        ? 'Fibre unknown, counted as zero.'
        : !category
          ? 'Fruit and vegetable share unknown, counted as zero.'
          : undefined,
  };
}

export const GRADE_COLOUR: Record<Grade, string> = {
  A: '#038141',
  B: '#85BB2F',
  C: '#FECB02',
  D: '#EE8100',
  E: '#E63E11',
};
