import type { FoodItem, UserProfile } from './types';
import { potassiumTarget } from './nutrition';
import { MICRO_DEFS, type MicroDef, type MicroKey, type NutrientKey } from './micros';
import { targetFor, type Target, type TargetContext } from './dri';

/**
 * The daily nutrient report: totals against Dietary Reference Intakes, the
 * Cronometer-style group scores, and — the part most apps skip — how much of
 * the day each total actually covers.
 *
 * Coverage is calorie-weighted: if a Big Mac with no vitamin D data was 40% of
 * the day's calories, vitamin D covers 60% of the day, and the report says so
 * instead of showing a confidently low number.
 */

export interface NutrientRow {
  def: MicroDef;
  amount: number;
  target: Target;
  /** amount / target, uncapped; null when there is no target. */
  ratio: number | null;
  /** Share of the day's calories that had this nutrient measured, 0–1. */
  coverage: number;
  /** Above the Tolerable Upper Intake Level (only where a food-based UL exists). */
  overUl: boolean;
}

export interface GroupScore {
  id: string;
  label: string;
  description: string;
  keys: NutrientKey[];
  /** Mean of min(1, intake/target) across the group, 0–100. */
  score: number;
  /** Mean coverage across the group, 0–100. */
  quality: number;
}

export interface MissingFood {
  name: string;
  calories: number;
  /** 'none' = no micronutrient data at all; 'label' = only what a label lists. */
  kind: 'none' | 'label' | 'estimate';
}

export interface NutrientReport {
  rows: Record<NutrientKey, NutrientRow>;
  groups: GroupScore[];
  /** Overall share of tracked nutrients × calories with real data, 0–100. */
  quality: number;
  missing: MissingFood[];
  totalCalories: number;
}

export const GROUPS: Omit<GroupScore, 'score' | 'quality'>[] = [
  {
    id: 'all',
    label: 'All targets',
    description: 'Every nutrient with an official daily target.',
    keys: [],
  },
  {
    id: 'vitamins',
    label: 'Vitamins',
    description: 'Organic compounds your body needs in small amounts and mostly cannot make itself.',
    keys: MICRO_DEFS.filter((d) => d.group === 'vitamin').map((d) => d.key),
  },
  {
    id: 'minerals',
    label: 'Minerals',
    description: 'Elements your body needs in small amounts, for bones, blood, nerves and enzymes.',
    keys: MICRO_DEFS.filter((d) => d.group === 'mineral').map((d) => d.key),
  },
  {
    id: 'electrolytes',
    label: 'Electrolytes',
    description: 'Carry nerve signals and balance fluid and blood pressure. Sodium is shown but has no goal.',
    keys: ['calcium_mg', 'magnesium_mg', 'potassium_mg', 'sodium_mg'],
  },
  {
    id: 'immune',
    label: 'Immune support',
    description: 'Help your body fight infection and balance inflammation.',
    keys: ['vitamin_b12_ug', 'folate_ug', 'vitamin_a_ug', 'vitamin_c_mg', 'vitamin_d_ug', 'copper_mg', 'zinc_mg', 'omega3_g', 'omega6_g'],
  },
  {
    id: 'antioxidants',
    label: 'Antioxidants',
    description: 'Protect cells from oxidative damage. Carotenoids are shown but have no official target.',
    keys: ['vitamin_c_mg', 'vitamin_e_mg', 'riboflavin_mg', 'copper_mg', 'zinc_mg', 'manganese_mg', 'selenium_ug', 'beta_carotene_ug', 'lutein_zeaxanthin_ug', 'lycopene_ug'],
  },
  {
    id: 'bone',
    label: 'Bone health',
    description: 'Build and maintain your skeleton and the muscles anchored to it.',
    keys: ['calcium_mg', 'phosphorus_mg', 'magnesium_mg', 'vitamin_d_ug', 'vitamin_k_ug', 'manganese_mg', 'potassium_mg'],
  },
  {
    id: 'metabolism',
    label: 'Metabolism support',
    description: 'Help enzymes turn food into energy and into the building blocks of tissue.',
    keys: ['thiamin_mg', 'riboflavin_mg', 'niacin_mg', 'pantothenic_mg', 'vitamin_b6_mg', 'choline_mg', 'iron_mg', 'magnesium_mg', 'manganese_mg'],
  },
];

/** The eight shown on the Today card, as in Cronometer's "Highlighted targets". */
export const HIGHLIGHTED: NutrientKey[] = [
  'fiber_g', 'vitamin_c_mg', 'iron_mg', 'vitamin_b12_ug', 'calcium_mg', 'folate_ug', 'vitamin_a_ug', 'potassium_mg',
];

function amountOf(item: FoodItem, key: NutrientKey): number | undefined {
  if (key === 'potassium_mg') return item.potassium_mg;
  if (key === 'sodium_mg') return item.sodium_mg;
  return item.micros?.[key as MicroKey];
}

export function buildReport(items: FoodItem[], ctx: TargetContext): NutrientReport {
  const totalCalories = items.reduce((s, i) => s + Math.max(0, i.calories), 0);
  const rows = {} as Record<NutrientKey, NutrientRow>;

  for (const def of MICRO_DEFS) {
    let amount = 0;
    let coveredKcal = 0;
    for (const item of items) {
      const v = amountOf(item, def.key);
      if (v === undefined) continue;
      amount += v;
      coveredKcal += Math.max(0, item.calories);
    }
    const target = targetFor(def.key, ctx);
    const goal = target.kind === 'rda' || target.kind === 'ai' || target.kind === 'limit' ? target.amount : undefined;
    rows[def.key] = {
      def,
      amount,
      target,
      ratio: goal ? amount / goal : null,
      // An empty day is fully "covered": there is nothing unaccounted for.
      coverage: totalCalories > 0 ? coveredKcal / totalCalories : 1,
      overUl: target.ul !== undefined && amount > target.ul,
    };
  }

  const scored = (keys: NutrientKey[]) =>
    keys.map((k) => rows[k]).filter((r) => r.target.kind === 'rda' || r.target.kind === 'ai');

  const groups: GroupScore[] = GROUPS.map((g) => {
    const keys = g.id === 'all' ? (Object.keys(rows) as NutrientKey[]) : g.keys;
    const counted = scored(keys);
    const score = counted.length ? (counted.reduce((s, r) => s + Math.min(1, r.ratio ?? 0), 0) / counted.length) * 100 : 0;
    const quality = counted.length ? (counted.reduce((s, r) => s + r.coverage, 0) / counted.length) * 100 : 100;
    return { ...g, keys, score, quality };
  });

  const missing: MissingFood[] = [];
  for (const item of items) {
    // Supplements carry exactly what their label lists; they aren't foods missing data.
    if (item.calories <= 0 || item.supplement) continue;
    const kind = !item.micros ? 'none' : item.microSource?.kind === 'label' ? 'label' : item.microSource?.kind === 'estimate' ? 'estimate' : null;
    if (kind) missing.push({ name: item.name, calories: item.calories, kind });
  }
  missing.sort((a, b) => b.calories - a.calories);

  return { rows, groups, quality: groups[0].quality, missing, totalCalories };
}

/**
 * Targets for this person. Potassium is recomputed rather than read from the
 * stored profile, so profiles created before life-stage targets existed get
 * the teen/adult value that actually applies to them.
 */
export function targetContext(profile: UserProfile): TargetContext {
  return {
    sex: profile.sex,
    age: profile.age,
    calorieTarget: profile.calorieTarget,
    potassiumTarget: potassiumTarget(profile.sex, profile.weightKg, profile.heightCm, profile.age),
    weightKg: profile.weightKg,
  };
}

export interface Contributor {
  name: string;
  amount: number;
  /** Share of the nutrient's total, 0-1. */
  share: number;
}

/**
 * Which foods supplied a nutrient (MyNetDiary's nutrient contributors). Foods
 * logged more than once are combined by name.
 */
export function contributors(items: FoodItem[], key: NutrientKey, limit = 5): Contributor[] {
  const byName = new Map<string, number>();
  for (const item of items) {
    const v = amountOf(item, key);
    if (!v || v <= 0) continue;
    const name = item.name.replace(/^\d+(?:\.\d+)? × /, '');
    byName.set(name, (byName.get(name) ?? 0) + v);
  }
  const total = [...byName.values()].reduce((a, b) => a + b, 0);
  return [...byName.entries()]
    .map(([name, amount]) => ({ name, amount, share: total > 0 ? amount / total : 0 }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, limit);
}
