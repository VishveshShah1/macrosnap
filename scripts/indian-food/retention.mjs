// USDA Table of Nutrient Retention Factors, Release 6 (2007), public domain (CC0).
// https://www.ars.usda.gov/ARSUserFiles/80400535/Data/retn/retn06.pdf · doi:10.15482/USDA.ADC/1409034
// The rows below are copied from USDA's retn06.txt, as percentages, by a one-off script; don't hand-edit them.
//
// A true-retention factor is the share of a nutrient in the raw food that is still in the cooked food, so
// nutrient per 100 g cooked = sum of (raw grams × raw value per gram × factor) ÷ cooked weight. Columns the table
// doesn't cover (vitamins D, E and K, pantothenic acid, selenium, manganese, the fats and the amino acids) keep a
// factor of 1. Vitamin A uses USDA's RE factor; beta-carotene, lycopene and lutein + zeaxanthin their own.
// Each class name says the food and the method; the USDA code and row name follow.
const COLUMNS = ['calcium_mg', 'iron_mg', 'magnesium_mg', 'phosphorus_mg', 'potassium_mg', 'sodium_mg', 'zinc_mg', 'copper_mg', 'vitamin_c_mg', 'thiamin_mg', 'riboflavin_mg', 'niacin_mg', 'vitamin_b6_mg', 'folate_ug', 'choline_mg', 'vitamin_b12_ug', 'vitamin_a_ug', 'beta_carotene_ug', 'lycopene_ug', 'lutein_zeaxanthin_ug'];
const ROWS = {
  veg_stirfry: { code: 3785, label: 'VEG,OTHER,STIR FRY', f: [100, 100, 100, 100, 100, 100, 100, 100, 85, 90, 95, 95, 95, 80, 90, 100, 90, 90, 90, 90] },
  veg_boiled: { code: 3776, label: 'VEG,OTHER,BLD,WATER USED', f: [100, 100, 100, 100, 100, 100, 100, 100, 85, 90, 95, 95, 90, 85, 100, 100, 95, 95, 95, 95] },
  veg_boiled_drained: { code: 3774, label: 'VEG,OTHER,BLD,LITTLE WATER,DRAINED', f: [95, 95, 95, 90, 90, 95, 95, 95, 80, 85, 95, 90, 90, 70, 100, 100, 90, 90, 90, 90] },
  veg_steamed: { code: 3784, label: 'VEG,OTHER,STEAMED', f: [100, 100, 100, 100, 100, 100, 100, 100, 85, 90, 95, 95, 90, 85, 100, 100, 95, 95, 95, 95] },
  veg_fried: { code: 3780, label: 'VEG,OTHER,FRIED', f: [100, 100, 100, 100, 100, 100, 100, 100, 85, 85, 95, 90, 90, 70, 90, 100, 85, 85, 85, 85] },
  veg_baked: { code: 3771, label: 'VEG,OTHER,BAKED', f: [100, 100, 100, 100, 100, 100, 100, 100, 85, 90, 95, 95, 95, 85, 100, 100, 95, 95, 95, 95] },
  tomato_boiled: { code: 3751, label: 'TOMATOES,BOILED/BAKED', f: [100, 100, 100, 100, 100, 100, 100, 100, 95, 95, 95, 95, 95, 70, 90, 100, 95, 95, 95, 95] },
  tomato_fried: { code: 3752, label: 'TOMATOES,FRIED/BROILED', f: [100, 100, 100, 100, 100, 100, 100, 100, 95, 95, 95, 95, 95, 70, 90, 100, 90, 90, 90, 90] },
  greens_stirfry: { code: 3015, label: 'VEG,GREENS,STIR FRY', f: [100, 100, 100, 100, 100, 100, 100, 100, 85, 90, 95, 95, 95, 85, 100, 100, 90, 90, 90, 90] },
  greens_boiled: { code: 3006, label: 'VEG,GREENS,BOILED,WATER USED', f: [100, 100, 100, 100, 100, 100, 100, 100, 70, 90, 95, 95, 95, 75, 100, 100, 95, 95, 95, 95] },
  root_boiled: { code: 3456, label: 'VEG,ROOTS,ETC,BOILED,WATER USED', f: [100, 100, 100, 100, 100, 100, 100, 100, 75, 90, 95, 95, 95, 80, 100, 100, 90, 90, 90, 90] },
  root_sauteed: { code: 3460, label: 'VEG,ROOTS,ETC,SAUTEED', f: [100, 100, 100, 100, 100, 100, 100, 100, 75, 85, 95, 95, 95, 70, 100, 100, 85, 85, 85, 85] },
  root_steamed: { code: 3464, label: 'VEG,ROOTS,ETC,STEAMED', f: [100, 100, 100, 100, 100, 100, 100, 100, 75, 90, 95, 95, 95, 80, 100, 100, 90, 90, 90, 90] },
  root_stirfry: { code: 3465, label: 'VEG,ROOTS,ETC,STIR FRY', f: [100, 100, 100, 100, 100, 100, 100, 100, 80, 90, 95, 95, 95, 80, 100, 100, 90, 90, 90, 90] },
  root_baked: { code: 3451, label: 'VEG,ROOTS,ETC,BAKED', f: [100, 100, 100, 100, 100, 100, 100, 100, 75, 90, 95, 95, 95, 80, 100, 100, 95, 95, 95, 95] },
  potato_boiled_skin: { code: 3307, label: 'POTATOES,BOILED IN SKIN', f: [95, 95, 95, 95, 90, 95, 95, 95, 75, 80, 95, 95, 95, 90, 100, 100, 100, 100, 100, 100] },
  potato_boiled: { code: 3309, label: 'POTATOES,BOILED(PARED) WATER USED', f: [100, 100, 100, 100, 100, 100, 100, 100, 80, 80, 95, 95, 95, 90, 100, 100, 100, 100, 100, 100] },
  potato_boiled_browned: { code: 3310, label: 'POTATOES,BOILED,BROWNED', f: [95, 95, 95, 95, 90, 95, 95, 95, 60, 65, 90, 90, 90, 65, 100, 100, 100, 100, 100, 100] },
  potato_fried: { code: 3315, label: 'POTATOES,FRIED', f: [100, 100, 100, 100, 100, 100, 100, 100, 80, 80, 95, 95, 95, 75, 95, 100, 100, 100, 100, 100] },
  sweetpotato_fried: { code: 3710, label: 'SWEETPOTATOES,FRIED', f: [100, 100, 100, 100, 100, 100, 100, 100, 80, 80, 95, 95, 95, 75, 95, 100, 80, 80, 80, 80] },
  legume_boiled: { code: 502, label: 'LEGUMES,CKD 15/20MIN,BLD,WATER USED', f: [90, 90, 85, 95, 80, 95, 90, 75, 70, 70, 80, 75, 75, 65, 100, 100, 90, 90, 90, 90] },
  legume_45_boiled: { code: 522, label: 'LEGUMES,CKD 45/75MIN,BLD,WATER USED', f: [90, 85, 80, 90, 75, 95, 90, 70, 70, 65, 75, 70, 70, 50, 100, 100, 90, 90, 90, 90] },
  legume_2h_boiled: { code: 542, label: 'LEGUMES,CKD 2/2.5HRS,BLD,WATER USED', f: [90, 80, 75, 85, 70, 95, 90, 60, 70, 45, 80, 60, 55, 35, 100, 100, 90, 90, 90, 90] },
  legume_fried: { code: 506, label: 'LEGUMES,CKD 15/20MIN,BOILED+FRIED', f: [90, 90, 85, 95, 80, 95, 90, 75, 65, 65, 75, 70, 70, 60, 100, 100, 85, 85, 85, 85] },
  flour_baked: { code: 301, label: 'FLOUR/MEAL,BAKED', f: [100, 100, 100, 100, 100, 100, 100, 100, 80, 80, 90, 90, 90, 70, 95, 100, 90, 90, 90, 90] },
  flour_boiled: { code: 302, label: 'FLOUR/MEAL,BOILED,STEAMED', f: [100, 100, 100, 100, 100, 100, 100, 100, 80, 80, 90, 90, 90, 70, 95, 100, 90, 90, 90, 90] },
  flour_sauteed: { code: 305, label: 'FLOUR/MEAL,SAUTEED', f: [100, 100, 100, 100, 100, 100, 100, 100, 80, 75, 90, 90, 90, 65, 95, 100, 85, 85, 85, 85] },
  rice_water_used: { code: 432, label: 'RICE,WHITE/BROWN,COOKED,WATER USED', f: [100, 95, 100, 95, 95, 100, 100, 95, 80, 80, 90, 100, 95, 70, 100, 100, 95, 95, 95, 95] },
  rice_sauteed_simmered: { code: 433, label: 'RICE,WHITE/BROWN,SAUTEED+SIMMERED', f: [100, 95, 100, 95, 95, 100, 100, 95, 70, 75, 85, 100, 90, 60, 100, 100, 90, 90, 90, 90] },
  milk_heated: { code: 2151, label: 'MILK,HEATED APPROX 10MIN', f: [100, 100, 100, 100, 100, 100, 100, 100, 85, 90, 100, 100, 90, 85, 90, 80, 100, 100, 100, 100] },
  milk_30min: { code: 2152, label: 'MILK,HEATED APPROX 30MIN', f: [100, 100, 100, 100, 100, 100, 100, 100, 65, 75, 100, 100, 75, 80, 75, 55, 100, 100, 100, 100] },
  milk_1h: { code: 2153, label: 'MILK,HEATED APPROX 1 HOUR', f: [100, 100, 100, 100, 100, 100, 100, 100, 45, 60, 100, 100, 55, 70, 60, 30, 100, 100, 100, 100] },
  nuts_roasted: { code: 2203, label: 'NUTS,ROASTED', f: [100, 100, 100, 80, 100, 95, 100, 100, 80, 85, 95, 95, 95, 80, 100, 100, 80, 80, 80, 80] },
  fruit_stewed: { code: 155, label: 'FRUITS,FRESH(NOT CITRUS),STEWED', f: [95, 100, 100, 100, 90, 100, 100, 90, 70, 80, 90, 90, 90, 50, 100, 100, 75, 75, 75, 75] },
  fruit_sauteed: { code: 153, label: 'FRUITS,FRESH(NOT CITRUS),SAUTEED', f: [95, 100, 100, 100, 90, 100, 100, 90, 70, 80, 90, 90, 90, 50, 100, 100, 75, 75, 75, 75] },
  fruit_baked: { code: 151, label: 'FRUITS,FRESH(NOT CITRUS),BAKED', f: [95, 100, 100, 100, 90, 100, 100, 90, 80, 80, 95, 90, 95, 60, 100, 100, 85, 85, 85, 85] },
  // Tier 2 (2026-12-06), from the same retn06.txt by the same kind of one-off script: curries brown the meat and
  // simmer it, and the gravy is eaten, so the rows "with drippings". Mince has no lamb row; beef mince stands in.
  poultry_braised: { code: 852, label: 'CHICKEN,BROWN,SIMMER,W/DRIPPINGS', f: [100, 100, 100, 100, 100, 100, 100, 100, 85, 75, 100, 95, 65, 70, 70, 65, 80, 80, 80, 80] },
  lamb_braised: { code: 1052, label: 'LAMB,BROWN,SIMMER,W/DRIPPINGS', f: [100, 100, 100, 100, 100, 100, 100, 100, 85, 45, 85, 95, 70, 65, 90, 75, 80, 80, 80, 80] },
  ground_meat_braised: { code: 752, label: 'BEEF,GROUND,BRWN,SIMMER,W/DRIPPINGS', f: [100, 100, 100, 100, 100, 100, 100, 100, 85, 60, 100, 90, 50, 70, 90, 75, 80, 80, 80, 80] },
  egg_scrambled: { code: 103, label: 'EGGS,FRIED,SCRAMBLED', f: [100, 100, 100, 100, 100, 100, 100, 100, 80, 85, 95, 95, 95, 75, 85, 85, 100, 100, 100, 100] },
  egg_hard_cooked: { code: 105, label: 'EGGS,HARD COOKED', f: [100, 100, 100, 100, 100, 100, 100, 100, 80, 85, 95, 95, 95, 75, 80, 85, 100, 100, 100, 100] },
  // Tier 3 (2026-12-08), same table and script: tandoori and tikka chicken are roasted with the drippings lost, seekh
  // kebab is grilled mince, Amritsari fish is coated and fried, and paneer is a fresh cheese simmered in a gravy or grilled.
  poultry_roasted: { code: 805, label: 'CHICKEN,ROASTED', f: [95, 90, 75, 80, 80, 80, 100, 95, 80, 70, 90, 80, 80, 60, 70, 65, 75, 75, 75, 75] },
  lamb_ground_broiled: { code: 1003, label: 'LAMB,GROUND,BROILED', f: [90, 95, 80, 85, 85, 80, 100, 75, 80, 70, 80, 85, 75, 70, 90, 75, 75, 75, 75, 75] },
  fish_lean_fried_coated: { code: 2310, label: 'FINFISH,<5%FAT,FRIED,W/COATING', f: [100, 100, 100, 100, 100, 100, 100, 100, 80, 85, 95, 100, 90, 90, 100, 90, 85, 85, 85, 85] },
  cheese_cooked: { code: 5, label: 'CHEESE,COOKED W/LIQUID', f: [100, 100, 100, 100, 100, 100, 100, 100, 65, 75, 100, 100, 75, 80, 75, 55, 100, 100, 100, 100] },
  cheese_broiled: { code: 3, label: 'CHEESE,BROILED', f: [100, 100, 100, 100, 100, 100, 100, 100, 65, 75, 100, 100, 75, 80, 75, 55, 100, 100, 100, 100] },
  // Tier 4 (2026-12-08), same table and script: fish and prawns simmered in a curry (gravy eaten), and fish fried without a
  // batter (tawa fish fry, the fish fried before a Bengali jhol). USDA's carp, shad, Spanish mackerel and butterfish are over 5% fat; tilapia is under.
  fish_lean_simmered: { code: 2402, label: 'FINFISH,<5%FAT,SIMMERED,W/DRIPPINGS', f: [80, 80, 80, 80, 80, 80, 80, 80, 80, 90, 100, 95, 90, 90, 100, 95, 90, 90, 90, 90] },
  fish_fatty_simmered: { code: 2552, label: 'FINFISH,>5%FAT,SIMMERED,W/DRIP', f: [100, 100, 100, 100, 100, 100, 100, 100, 80, 90, 100, 95, 90, 90, 100, 95, 95, 95, 95, 95] },
  fish_lean_fried: { code: 2309, label: 'FINFISH,<5%FAT,FRIED,WO/COATING', f: [100, 100, 100, 100, 100, 100, 100, 100, 80, 85, 95, 100, 90, 90, 100, 90, 85, 85, 85, 85] },
  fish_fatty_fried: { code: 2459, label: 'FINFISH,>5%FAT,FRIED,WO/COATING', f: [100, 100, 100, 100, 100, 100, 100, 100, 80, 85, 100, 100, 90, 90, 100, 75, 85, 85, 85, 85] },
  shellfish_simmered: { code: 2762, label: 'SHELLFISH,WO/SHELL,SIMMERED,W/DRIP', f: [100, 100, 100, 90, 100, 100, 100, 95, 80, 95, 95, 95, 90, 75, 100, 90, 90, 90, 90, 90] },
};

/** class name → { column: factor 0–1 }, plus the USDA code and label for METHOD.md. */
export const RETENTION = Object.fromEntries(
  Object.entries(ROWS).map(([k, { code, label, f }]) => [k, Object.assign(Object.fromEntries(COLUMNS.map((c, i) => [c, f[i] / 100])), { code, label })]),
);
