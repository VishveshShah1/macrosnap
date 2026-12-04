import type { NutrientKey } from './micros';
import type { Sex } from './types';

/**
 * Daily targets from the US/Canadian Dietary Reference Intakes, by sex and
 * life stage — National Academies, Appendix J of "Dietary Reference Intakes
 * for Sodium and Potassium" (2019), cross-checked against Health Canada's DRI
 * reference-value tables. Teenagers have their own row: a 17-year-old needs
 * 1300 mg calcium and 1250 mg phosphorus, not the adult 1000 / 700.
 *
 * `kind` matters for how a row reads:
 *  - rda / ai: a goal to reach (an AI is the best estimate where no RDA exists)
 *  - limit:    a ceiling, shown as "keep under"
 *  - none:     tracked, no official number (sodium by the user's choice;
 *              cholesterol and carotenoids have no DRI)
 *
 * `ul` is the Tolerable Upper Intake Level, included ONLY where it applies to
 * total intake from food. The ULs for magnesium, niacin, folate and vitamin E
 * cover supplements and fortificants only, and vitamin A's covers preformed
 * retinol only; flagging food totals against those would be wrong.
 */
type Band = 0 | 1 | 2 | 3 | 4 | 5; // 9-13, 14-18, 19-30, 31-50, 51-70, 71+
type Row = [number, number, number, number, number, number];

export function lifeStage(age: number): Band {
  if (age <= 13) return 0;
  if (age <= 18) return 1;
  if (age <= 30) return 2;
  if (age <= 50) return 3;
  if (age <= 70) return 4;
  return 5;
}

export const LIFE_STAGE_LABEL = ['9–13', '14–18', '19–30', '31–50', '51–70', '71+'];

interface Spec {
  kind: 'rda' | 'ai';
  male: Row;
  female: Row;
  ul?: Row;
}

const same = (r: Row) => ({ male: r, female: r });

const SPECS: Partial<Record<NutrientKey, Spec>> = {
  // Vitamins
  vitamin_a_ug: { kind: 'rda', male: [600, 900, 900, 900, 900, 900], female: [600, 700, 700, 700, 700, 700] },
  vitamin_c_mg: { kind: 'rda', male: [45, 75, 90, 90, 90, 90], female: [45, 65, 75, 75, 75, 75], ul: [1200, 1800, 2000, 2000, 2000, 2000] },
  vitamin_d_ug: { kind: 'rda', ...same([15, 15, 15, 15, 15, 20]), ul: [100, 100, 100, 100, 100, 100] },
  vitamin_e_mg: { kind: 'rda', ...same([11, 15, 15, 15, 15, 15]) },
  vitamin_k_ug: { kind: 'ai', male: [60, 75, 120, 120, 120, 120], female: [60, 75, 90, 90, 90, 90] },
  thiamin_mg: { kind: 'rda', male: [0.9, 1.2, 1.2, 1.2, 1.2, 1.2], female: [0.9, 1.0, 1.1, 1.1, 1.1, 1.1] },
  riboflavin_mg: { kind: 'rda', male: [0.9, 1.3, 1.3, 1.3, 1.3, 1.3], female: [0.9, 1.0, 1.1, 1.1, 1.1, 1.1] },
  niacin_mg: { kind: 'rda', male: [12, 16, 16, 16, 16, 16], female: [12, 14, 14, 14, 14, 14] },
  pantothenic_mg: { kind: 'ai', ...same([4, 5, 5, 5, 5, 5]) },
  vitamin_b6_mg: { kind: 'rda', male: [1.0, 1.3, 1.3, 1.3, 1.7, 1.7], female: [1.0, 1.2, 1.3, 1.3, 1.5, 1.5], ul: [60, 80, 100, 100, 100, 100] },
  folate_ug: { kind: 'rda', ...same([300, 400, 400, 400, 400, 400]) },
  vitamin_b12_ug: { kind: 'rda', ...same([1.8, 2.4, 2.4, 2.4, 2.4, 2.4]) },
  choline_mg: { kind: 'ai', male: [375, 550, 550, 550, 550, 550], female: [375, 400, 425, 425, 425, 425], ul: [2000, 3000, 3500, 3500, 3500, 3500] },

  // Minerals
  calcium_mg: { kind: 'rda', male: [1300, 1300, 1000, 1000, 1000, 1200], female: [1300, 1300, 1000, 1000, 1200, 1200], ul: [3000, 3000, 2500, 2500, 2000, 2000] },
  copper_mg: { kind: 'rda', ...same([0.7, 0.89, 0.9, 0.9, 0.9, 0.9]), ul: [5, 8, 10, 10, 10, 10] },
  iron_mg: { kind: 'rda', male: [8, 11, 8, 8, 8, 8], female: [8, 15, 18, 18, 8, 8], ul: [40, 45, 45, 45, 45, 45] },
  magnesium_mg: { kind: 'rda', male: [240, 410, 400, 420, 420, 420], female: [240, 360, 310, 320, 320, 320] },
  manganese_mg: { kind: 'ai', male: [1.9, 2.2, 2.3, 2.3, 2.3, 2.3], female: [1.6, 1.6, 1.8, 1.8, 1.8, 1.8], ul: [6, 9, 11, 11, 11, 11] },
  phosphorus_mg: { kind: 'rda', ...same([1250, 1250, 700, 700, 700, 700]), ul: [4000, 4000, 4000, 4000, 4000, 3000] },
  selenium_ug: { kind: 'rda', ...same([40, 55, 55, 55, 55, 55]), ul: [280, 400, 400, 400, 400, 400] },
  zinc_mg: { kind: 'rda', male: [8, 11, 11, 11, 11, 11], female: [8, 9, 8, 8, 8, 8], ul: [23, 34, 40, 40, 40, 40] },

  // Beyond the macros (Adequate Intakes from the 2005 macronutrient DRIs)
  fiber_g: { kind: 'ai', male: [31, 38, 38, 38, 30, 30], female: [26, 26, 25, 25, 21, 21] },
  // The AIs are for ALA and linoleic acid, the essential fatty acids.
  omega3_g: { kind: 'ai', male: [1.2, 1.6, 1.6, 1.6, 1.6, 1.6], female: [1.0, 1.1, 1.1, 1.1, 1.1, 1.1] },
  omega6_g: { kind: 'ai', male: [12, 16, 17, 17, 14, 14], female: [10, 11, 12, 12, 11, 11] },
};

/** Potassium AI by life stage; the app scales it by body size (see nutrition.ts). */
export function potassiumBaseline(sex: Sex, age: number): number {
  const male: Row = [2500, 3000, 3400, 3400, 3400, 3400];
  const female: Row = [2300, 2300, 2600, 2600, 2600, 2600];
  return (sex === 'male' ? male : female)[lifeStage(age)];
}

export interface Target {
  kind: 'rda' | 'ai' | 'limit' | 'none';
  /** The goal (rda/ai) or ceiling (limit). Absent for 'none'. */
  amount?: number;
  /** Tolerable Upper Intake Level, where it applies to food. */
  ul?: number;
}

export interface TargetContext {
  sex: Sex;
  age: number;
  calorieTarget: number;
  potassiumTarget: number;
  /** Body weight, for targets set per kg (amino acids, teen caffeine). */
  weightKg: number;
}

/**
 * Indispensable amino acid RDAs in mg per kg of body weight per day (IOM 2002,
 * Dietary Reference Intakes for Protein and Amino Acids), for bands 9-13,
 * 14-18 and 19+.
 */
const AMINO_RDA: Record<string, { male: [number, number, number]; female: [number, number, number] }> = {
  histidine_g: { male: [17, 15, 14], female: [15, 14, 14] },
  isoleucine_g: { male: [22, 21, 19], female: [21, 19, 19] },
  leucine_g: { male: [49, 47, 42], female: [47, 44, 42] },
  lysine_g: { male: [46, 43, 38], female: [43, 40, 38] },
  met_cys_g: { male: [22, 21, 19], female: [21, 19, 19] },
  phe_tyr_g: { male: [41, 38, 33], female: [38, 35, 33] },
  threonine_g: { male: [24, 22, 20], female: [22, 21, 20] },
  tryptophan_g: { male: [6, 6, 5], female: [6, 5, 5] },
  valine_g: { male: [28, 27, 24], female: [27, 24, 24] },
};

export function targetFor(key: NutrientKey, ctx: TargetContext): Target {
  if (key === 'potassium_mg') return { kind: 'ai', amount: ctx.potassiumTarget };
  // Sodium is tracked without a goal on purpose: a daily allowance reads as
  // permission to eat up to it.
  if (key === 'sodium_mg') return { kind: 'none' };
  // Saturated fat: under 10% of calories (Dietary Guidelines for Americans).
  if (key === 'saturated_fat_g') return { kind: 'limit', amount: Math.round((ctx.calorieTarget * 0.1) / 9) };
  // Caffeine: Health Canada's maximums — 2.5 mg/kg/day for under-19s, 400 mg for adults.
  if (key === 'caffeine_mg') {
    return { kind: 'limit', amount: ctx.age < 19 ? Math.round(2.5 * ctx.weightKg) : 400 };
  }
  const amino = AMINO_RDA[key];
  if (amino) {
    const band = ctx.age <= 13 ? 0 : ctx.age <= 18 ? 1 : 2;
    const mgPerKg = (ctx.sex === 'male' ? amino.male : amino.female)[band];
    return { kind: 'rda', amount: Math.round(mgPerKg * ctx.weightKg) / 1000 };
  }
  const spec = SPECS[key];
  if (!spec) return { kind: 'none' };
  const band = lifeStage(ctx.age);
  return {
    kind: spec.kind,
    amount: (ctx.sex === 'male' ? spec.male : spec.female)[band],
    ul: spec.ul?.[band],
  };
}
