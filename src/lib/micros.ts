/**
 * The micronutrient panel.
 *
 * Every figure comes from a database, never from the vision model: USDA
 * FoodData Central (lab-measured, bundled in src/data/usda-foods.json) for
 * whole foods, scans and menu items, or the product label for barcodes. A key
 * missing from an item's `micros` means "not measured", which is different
 * from 0, and the report says how much of the day each total actually covers.
 *
 * Keys double as column names in the bundled USDA database.
 */
export type MicroKey =
  | 'fiber_g'
  | 'saturated_fat_g'
  | 'cholesterol_mg'
  | 'omega3_g'
  | 'omega6_g'
  | 'calcium_mg'
  | 'copper_mg'
  | 'iron_mg'
  | 'magnesium_mg'
  | 'manganese_mg'
  | 'phosphorus_mg'
  | 'selenium_ug'
  | 'zinc_mg'
  | 'vitamin_a_ug'
  | 'vitamin_c_mg'
  | 'vitamin_d_ug'
  | 'vitamin_e_mg'
  | 'vitamin_k_ug'
  | 'thiamin_mg'
  | 'riboflavin_mg'
  | 'niacin_mg'
  | 'pantothenic_mg'
  | 'vitamin_b6_mg'
  | 'folate_ug'
  | 'vitamin_b12_ug'
  | 'choline_mg'
  | 'beta_carotene_ug'
  | 'lutein_zeaxanthin_ug'
  | 'lycopene_ug'
  | 'trans_fat_g'
  | 'mufa_g'
  | 'pufa_g'
  | 'caffeine_mg'
  | 'alcohol_g'
  | 'histidine_g'
  | 'isoleucine_g'
  | 'leucine_g'
  | 'lysine_g'
  | 'met_cys_g'
  | 'phe_tyr_g'
  | 'threonine_g'
  | 'tryptophan_g'
  | 'valine_g';

/**
 * Potassium and sodium live on the item itself (`potassium_mg`, `sodium_mg`)
 * because the Today screen has always tracked them; the report folds them in
 * under these pseudo-keys.
 */
export type NutrientKey = MicroKey | 'potassium_mg' | 'sodium_mg';

export type MicroGroup = 'detail' | 'mineral' | 'vitamin' | 'antioxidant' | 'amino';

export interface MicroDef {
  key: NutrientKey;
  label: string;
  unit: 'g' | 'mg' | 'µg';
  group: MicroGroup;
  /** Shown under the name when the common name differs from the official one. */
  note?: string;
}

export const MICRO_DEFS: MicroDef[] = [
  // Beyond the macros
  { key: 'fiber_g', label: 'Fibre', unit: 'g', group: 'detail' },
  { key: 'saturated_fat_g', label: 'Saturated fat', unit: 'g', group: 'detail', note: 'limit, not a goal' },
  { key: 'cholesterol_mg', label: 'Cholesterol', unit: 'mg', group: 'detail', note: 'no official limit' },
  { key: 'omega3_g', label: 'Omega-3', unit: 'g', group: 'detail', note: 'ALA + EPA + DPA + DHA' },
  { key: 'omega6_g', label: 'Omega-6', unit: 'g', group: 'detail', note: 'linoleic + arachidonic acid' },
  { key: 'trans_fat_g', label: 'Trans fat', unit: 'g', group: 'detail', note: 'keep as low as possible' },
  { key: 'mufa_g', label: 'Monounsaturated fat', unit: 'g', group: 'detail' },
  { key: 'pufa_g', label: 'Polyunsaturated fat', unit: 'g', group: 'detail' },
  { key: 'caffeine_mg', label: 'Caffeine', unit: 'mg', group: 'detail', note: 'Health Canada limit' },
  { key: 'alcohol_g', label: 'Alcohol', unit: 'g', group: 'detail', note: 'no safe target' },

  // Minerals
  { key: 'calcium_mg', label: 'Calcium', unit: 'mg', group: 'mineral' },
  { key: 'copper_mg', label: 'Copper', unit: 'mg', group: 'mineral' },
  { key: 'iron_mg', label: 'Iron', unit: 'mg', group: 'mineral' },
  { key: 'magnesium_mg', label: 'Magnesium', unit: 'mg', group: 'mineral' },
  { key: 'manganese_mg', label: 'Manganese', unit: 'mg', group: 'mineral' },
  { key: 'phosphorus_mg', label: 'Phosphorus', unit: 'mg', group: 'mineral' },
  { key: 'potassium_mg', label: 'Potassium', unit: 'mg', group: 'mineral' },
  { key: 'selenium_ug', label: 'Selenium', unit: 'µg', group: 'mineral' },
  { key: 'sodium_mg', label: 'Sodium', unit: 'mg', group: 'mineral', note: 'tracked, no goal' },
  { key: 'zinc_mg', label: 'Zinc', unit: 'mg', group: 'mineral' },

  // Vitamins
  { key: 'thiamin_mg', label: 'B1 (Thiamin)', unit: 'mg', group: 'vitamin' },
  { key: 'riboflavin_mg', label: 'B2 (Riboflavin)', unit: 'mg', group: 'vitamin' },
  { key: 'niacin_mg', label: 'B3 (Niacin)', unit: 'mg', group: 'vitamin' },
  { key: 'pantothenic_mg', label: 'B5 (Pantothenic acid)', unit: 'mg', group: 'vitamin' },
  { key: 'vitamin_b6_mg', label: 'B6 (Pyridoxine)', unit: 'mg', group: 'vitamin' },
  { key: 'vitamin_b12_ug', label: 'B12 (Cobalamin)', unit: 'µg', group: 'vitamin' },
  { key: 'choline_mg', label: 'Choline', unit: 'mg', group: 'vitamin' },
  { key: 'folate_ug', label: 'Folate', unit: 'µg', group: 'vitamin', note: 'dietary folate equivalents' },
  { key: 'vitamin_a_ug', label: 'Vitamin A', unit: 'µg', group: 'vitamin', note: 'retinol activity equivalents' },
  { key: 'vitamin_c_mg', label: 'Vitamin C', unit: 'mg', group: 'vitamin' },
  { key: 'vitamin_d_ug', label: 'Vitamin D', unit: 'µg', group: 'vitamin', note: 'D2 + D3; 1 µg = 40 IU' },
  { key: 'vitamin_e_mg', label: 'Vitamin E', unit: 'mg', group: 'vitamin', note: 'alpha-tocopherol' },
  { key: 'vitamin_k_ug', label: 'Vitamin K', unit: 'µg', group: 'vitamin', note: 'K1; K2 is rarely measured' },

  // Antioxidants with no official intake target
  { key: 'beta_carotene_ug', label: 'Beta-carotene', unit: 'µg', group: 'antioxidant' },
  { key: 'lutein_zeaxanthin_ug', label: 'Lutein + zeaxanthin', unit: 'µg', group: 'antioxidant' },
  { key: 'lycopene_ug', label: 'Lycopene', unit: 'µg', group: 'antioxidant' },

  // Essential amino acids (RDAs scale with body weight)
  { key: 'leucine_g', label: 'Leucine', unit: 'g', group: 'amino', note: 'the main trigger for muscle building' },
  { key: 'isoleucine_g', label: 'Isoleucine', unit: 'g', group: 'amino' },
  { key: 'valine_g', label: 'Valine', unit: 'g', group: 'amino' },
  { key: 'lysine_g', label: 'Lysine', unit: 'g', group: 'amino' },
  { key: 'met_cys_g', label: 'Methionine + cysteine', unit: 'g', group: 'amino' },
  { key: 'phe_tyr_g', label: 'Phenylalanine + tyrosine', unit: 'g', group: 'amino' },
  { key: 'threonine_g', label: 'Threonine', unit: 'g', group: 'amino' },
  { key: 'tryptophan_g', label: 'Tryptophan', unit: 'g', group: 'amino' },
  { key: 'histidine_g', label: 'Histidine', unit: 'g', group: 'amino' },
];

/** Keys stored in an item's `micros` map (everything except potassium and sodium). */
export const MICRO_KEYS: MicroKey[] = MICRO_DEFS.map((d) => d.key).filter(
  (k): k is MicroKey => k !== 'potassium_mg' && k !== 'sodium_mg',
);

export const GROUP_LABEL: Record<MicroGroup, string> = {
  detail: 'Beyond the macros',
  mineral: 'Minerals',
  vitamin: 'Vitamins',
  antioxidant: 'Antioxidants',
  amino: 'Essential amino acids',
};

export function microDef(key: NutrientKey): MicroDef {
  return MICRO_DEFS.find((d) => d.key === key)!;
}

/** Formats an amount with sensible precision for its size. */
export function formatAmount(value: number): string {
  if (value >= 100) return String(Math.round(value));
  if (value >= 10) return value.toFixed(1).replace(/\.0$/, '');
  if (value >= 1) return value.toFixed(1);
  return value.toFixed(2).replace(/0$/, '');
}
