// Tier 2, Hindi-belt North Indian: eggs, chicken and mutton. Read by scripts/build-indian-dishes.mjs (check with
// --only scripts/indian-food/tier2/nonveg.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 4.5 g a teaspoon and 13.6 g a tablespoon, mustard oil included; ghee 4.3 g and 12.8 g; salt 6 g a
// teaspoon; turmeric 3.0 g, chilli powder 1.8 g, coriander powder 1.8 g and cumin 2.1 g a teaspoon; yogurt 245 g a
// cup; onion 110 g medium; a garlic clove 3 g; an Indian green chilli about 4 g; cups of 240 ml). Other USDA
// measures used: chopped onion 160 g a cup, 10 g a tbsp, sliced onion 115 g a cup; chopped or sliced tomato 180 g a
// cup, 11.25 g a tbsp, a medium tomato 123 g (USDA's medium; piece size assumed, as for the 110 g medium onion); chopped green chilli 75 g per ½ cup (9.4 g a tbsp, 3.1 g a tsp);
// ginger 2 g and garlic 2.8 g a tsp; coriander leaves 4 g per ¼ cup (1 g a tbsp); raw peas 145 g a cup; milk 15 g
// a tbsp; butter 14.2 g a tbsp; lime juice 242 g and lemon juice 244 g a cup (15.1 and 15.25 g a tbsp); black
// pepper 2.3 g a tsp ground, 2.9 g whole; a sun-dried red chilli 0.5 g; chopped green capsicum 9.3 g a tbsp.
// Ginger-garlic paste is counted as half ginger and half garlic by volume (assumed, as tier 2's other groups do).
// Ginger "1 inch" is 6 g, as tier 1 does (assumed). Eggs: neither recipe weighs them, so each is USDA's large egg,
// 50 g edible (USDA SR Legacy 171287). "Oil" with no kind is sunflower oil (RECIPE-SPEC, tier 2; assumed); where one
// recipe names mustard oil and the other says only oil, mustard oil, the fat a recipe names, is taken as the more
// usual one for meat and egg curries in UP and Bihar homes (assumed) and the other recipe's grams count as it. Garam masala, meat masala,
// pav bhaji masala and kasuri methi (no USDA entries), and whole spices under about 1 g a batch (bay leaf, cloves,
// cardamom, cinnamon stick, mace, a few peppercorns) are left out and named in each dish's notes.
//
// Meat on the bone (RECIPE-SPEC): curry-cut chicken and mutton are weighed with the bone, so only the meat counts.
//   Chicken: USDA SR28 page report for NDB 05011 (FDC 171052, Chicken, broilers or fryers, meat only, raw, the
//   `chicken` key's own food) gives its refuse as 52% of the whole bird: 32% bone, 12% skin, 8% separable fat. Indian
//   curry cut is sold skinless with the loose fat trimmed (assumed), so the pieces are meat and bone: 48 / (48 + 32)
//   = 0.60 meat. (If the separable fat stayed on, 48 / 88 = 0.55.)
//   Mutton (goat): USDA has no bone-in goat; its goat entry (NDB 17168) is boneless meat with 0% refuse. The closest
//   cut is the lamb the `goat` key already fills from, NDB 17001 (FDC 172479, Lamb, domestic, composite of trimmed
//   retail cuts, separable lean and fat, trimmed to 1/4" fat, choice, raw): refuse 23% bone, so 0.77 meat.
// The cooked weights and every serving are then without bones. A katori of curry as served holds bones too: its
// bone-free grams are 200 ml at the curry's density times the batch's bone-free share by weight, cooked weight ÷
// (cooked weight + the bones, taken to keep their raw weight; assumed). The curry is taken at about 1.03 g/ml
// (assumed, as tier 1 takes its thin gravies with pieces, such as drumstick in gravy: the gravy fills the gaps).

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });
const katoriNoBones = (grams, how) => ({ unit: 'katori', label: '1 katori (200 ml), without bones', g: grams, source: `${DGI}; ${how}` });

const EGG_SIZE = 'USDA SR Legacy 171287 Egg, whole, raw, fresh: 1 large = 50 g (neither recipe weighs its eggs)';
const SR28_CHICKEN = {
  cite: 'USDA SR28 page reports, Poultry products: NDB 05011 Chicken, broilers or fryers, meat only, raw, refuse 52% (32% bone, 12% skin, 8% separable fat)',
  url: 'https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg05.pdf',
};
const SR28_LAMB = {
  cite: 'USDA SR28 page reports, Lamb, veal and game products: NDB 17001 Lamb, domestic, composite of trimmed retail cuts, separable lean and fat, trimmed to 1/4" fat, choice, raw, refuse 23% bone (closest cut to goat curry cut)',
  url: 'https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg17.pdf',
};

// Whole dried red chillies use `red_chilli_dried`, defined in tier1/sides-1.mjs (USDA 168570, sun-dried hot chile).

export const DISHES = [
  {
    id: 'anda-curry',
    name: 'Anda curry',
    aliases: [
      'ande ki curry', 'ande ka salan', 'anda masala curry', 'anda gravy', 'ande wali curry', 'अंडा करी', 'अंडे की करी',
      'अंडा करी मसाला', 'अंडे की सब्जी', 'egg curry', 'egg masala curry', 'boiled egg curry', 'egg gravy',
      'dhaba style egg curry', 'dhaba egg curry',
    ],
    group: 'Eggs, chicken and mutton',
    processing: 'whole',
    refined_carbs: false,
    // Per 4 eggs (200 g, USDA large). Ranveer Brar (A) uses 4 boiled eggs (×1); Whisk Affair (B) 6–8, taken as 7
    // and scaled ×0.5714. B shallow-fries its boiled eggs in 1 tbsp mustard oil, then makes the curry in the same pan
    // with 4 tbsp more, so all 5 tbsp count as the curry's oil. Onion: 1 cup chopped (A, 160 g) and 1½ cups (B,
    // 240 g; 137.1 g scaled), mean 148.6 g. Tomato: A's 1 cup fresh tomato puree, taken as fresh tomato blended at home
    // (assumed) at USDA's 242 g a cup for canned crushed tomato, the nearest pureed tomato; B's 1 cup chopped, 180 g
    // (102.9 g scaled); mean 172.4 g. Green chilli 1 (A) and 2–3 (B, taken as 2.5). Ginger-garlic paste 1 tsp (A) and
    // 1 tbsp (B), half ginger and half garlic. Cumin seed 1 tsp in both. Turmeric: a pinch (A, 0.4 g) and ½ tsp for the
    // eggs plus ½ tsp in the curry (B). Chilli powder: 1 tsp (A) and ½ tsp for the eggs plus 2 tsp Kashmiri (B).
    // Coriander powder 1 tsp (A) and 1½ tsp (B). Only in B, at half: ¼ cup yogurt, ½ tsp black pepper powder and 2–3
    // dried red chillies (taken as 2.5). Salt: A says "to taste", so B's ½ tsp for the eggs and 1 tsp in the curry
    // (5.14 g scaled) is used for both. Coriander leaves: A adds them with no amount, so B's 2 tbsp (1.14 g scaled)
    // for both. Left out: A's 1 tsp garam masala; B's bay leaves, cloves, black cardamoms and peppercorns, ½ tsp garam
    // masala, 1 tbsp kasuri methi and its ginger julienne garnish.
    batch: [
      ['egg', 200], ['onion', 148.6], ['tomato', 172.4], ['green_chilli', 4.86], ['ginger', 1.36], ['garlic', 1.9],
      ['cumin', 1.65], ['turmeric', 1.06], ['chilli_powder', 2.19], ['coriander_powder', 1.67], ['yogurt', 17.5],
      ['black_pepper', 0.33], ['red_chilli_dried', 0.36], ['coriander_leaves', 1.14], ['salt', 5.14],
    ],
    cook: { egg: 'egg_hard_cooked', veg: 'veg_boiled', dairy: 'milk_heated' },
    rf: { tomato: 'tomato_boiled' },
    // Oil per 4 eggs: 2 tbsp (A, 27.2 g) and 5 tbsp mustard oil (B, 68 g; 38.9 g scaled), mean 33.0 g. A says only
    // oil and B names mustard oil, so mustard oil. Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'mustard_oil', g: 33.0, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -21,
      water_g: 192.9,
      how: 'What went in, plus the gravy water (¾ cup in A, 180 g; 1½ cups in B, 205.7 g scaled; mean 192.9 g) and the oil, less 21% as eaten: FSANZ AUSNUT weight-change factor for a vegetable curry, stewed. The gravy is an onion-tomato curry cooked down and simmered; the eggs go in already boiled (Bognár 2002 gives a boiled egg 1.01 with waste and 0.90 for the edible part; the eggs are counted at their raw edible weight and take the batch’s loss).',
    },
    servings: [
      { unit: 'serving', label: '2 eggs with their gravy', share: 2 / 4, source: 'Whisk Affair serves 6–8 eggs to 4, about 2 eggs each; half again what a 200 ml katori holds' },
      katori(205, 'about 1.03 g/ml (assumed: egg halves in a gravy that fills the gaps, as tier 1 takes its thin gravies with pieces); about 1⅓ eggs'),
      { unit: 'egg', label: '1 egg with its gravy', share: 1 / 4, source: 'Ranveer Brar: 4 eggs serve 4' },
    ],
    sources: [
      { cite: 'Ranveer Brar, Easy egg curry (aasan anda curry)', url: 'https://ranveerbrar.com/recipes/easy-egg-curry/' },
      { cite: 'Whisk Affair (Neha Mathur), Dhaba style egg curry', url: 'https://www.whiskaffair.com/dhaba-style-egg-curry-recipe/' },
      { cite: EGG_SIZE },
      { cite: 'FSANZ AUSNUT weight-change factors: vegetable bake, casserole, chilli or curry, baked or stewed, −21%' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): egg, boiled: yield 1.01 with waste (in the shell), 0.90 for the edible part' },
    ],
  },

  {
    id: 'anda-bhurji',
    name: 'Anda bhurji',
    aliases: [
      'ande ki bhurji', 'anda burji', 'anda bhurjee', 'masala anda bhurji', 'अंडा भुर्जी', 'अंडे की भुर्जी', 'एग भुर्जी',
      'egg bhurji', 'egg burji', 'egg bhurjee', 'indian scrambled eggs', 'masala scrambled eggs', 'scrambled eggs', 'scrambled egg'],
    group: 'Eggs, chicken and mutton',
    processing: 'whole',
    refined_carbs: false,
    // Per 4 eggs (200 g, USDA large): both recipes use 4, so neither is scaled. Onion: 1 cup chopped (Ranveer Brar, A,
    // 160 g) and ½ cup (Whisk Affair, B, 80 g), mean 120 g. Tomato ½ cup chopped in both (90 g). Green chilli: 1 tbsp
    // chopped (A, 9.4 g) and 2 tsp (B, 6.25 g). Chilli powder: 1 tsp (A) and ½ tsp Kashmiri (B). Only in B, at half:
    // 1 tsp each of chopped ginger and garlic, 1 tsp coriander powder, ¼ tsp turmeric and 1 tsp lime juice. B also
    // cooks in 1 tbsp butter beside its 2 tbsp oil: the smaller of its two fats, it goes in the batch (14.2 g, at
    // half). Salt: A says "to taste", so B's ½ tsp for both. Coriander leaves: A's "a handful" has no amount, so B's
    // 2 tbsp (2 g) for both. Left out: A's ½ tsp garam masala (optional) and B's 2 tsp pav bhaji masala (no USDA
    // entry).
    batch: [
      ['egg', 200], ['onion', 120], ['tomato', 90], ['green_chilli', 7.81], ['chilli_powder', 1.35], ['ginger', 1],
      ['garlic', 1.4], ['coriander_powder', 0.9], ['turmeric', 0.38], ['lime_juice', 2.52], ['butter_salted', 7.1],
      ['coriander_leaves', 2], ['salt', 3],
    ],
    cook: { egg: 'egg_scrambled', veg: 'veg_stirfry' },
    rf: { tomato: 'tomato_fried' },
    // Oil: 1 tbsp (A, 13.6 g) and 2 tbsp (B, 27.2 g), mean 20.4 g. A says vegetable oil and B oil, so sunflower oil
    // (assumed). Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'sunflower_oil', g: 20.4, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -12,
      water_g: 0,
      how: 'What went in, oil included, less 12% as eaten: FSANZ AUSNUT weight-change factor for eggs fried, boiled or scrambled. The onion and tomato are taken to lose the same share as the eggs (assumed); no water is added.',
    },
    servings: [
      { unit: 'serving', label: 'Bhurji of 2 eggs', share: 2 / 4, source: 'Ranveer Brar: 4 eggs serve 2' },
      katori(185, 'USDA SR Legacy 172187 scrambled egg, 220 g a cup, 0.92 g/ml'),
    ],
    sources: [
      { cite: 'Ranveer Brar, Egg bhurji (anda bhurji)', url: 'https://ranveerbrar.com/recipes/egg-bhurji/' },
      { cite: 'Whisk Affair (Neha Mathur), Egg bhurji (anda bhurji)', url: 'https://www.whiskaffair.com/egg-bhurji-recipe/' },
      { cite: EGG_SIZE },
      { cite: 'FSANZ AUSNUT weight-change factors: eggs, chicken, fried, boiled or scrambled, −12%' },
    ],
  },

  {
    id: 'masala-omelette',
    name: 'Masala omelette',
    aliases: [
      'masala amlet', 'masala omlet', 'anda omelette', 'ande ka omelette', 'ande ka amlet', 'desi omelette',
      'मसाला ऑमलेट', 'मसाला आमलेट', 'अंडे का आमलेट', 'अंडे का ऑमलेट', 'masala omelet', 'masala omlette',
      'indian omelette', 'indian masala omelette', 'onion tomato omelette', 'omelette', 'omlette', 'omelet', 'egg omelette'],
    group: 'Eggs, chicken and mutton',
    processing: 'whole',
    refined_carbs: false,
    // One omelette of 2 eggs (100 g, USDA large): both recipes use 2, so neither is scaled. Onion: 2 tbsp chopped
    // (Whisk Affair, A, 20 g) and 1 tbsp (Indian Healthy Recipes, B, 10 g). Tomato 1 tbsp chopped in both (B's is
    // optional but cooked in). Green chilli: ½ tsp chopped (A, 1.6 g) and 1 chilli (B, 4 g). Coriander leaves 1 tbsp
    // in both. Turmeric ⅛ tsp (A) and a pinch (B). Only in A, at half: 1 tsp chopped ginger, ⅛ tsp chilli powder and
    // 2 tbsp milk. Only in B, at half: 1 tbsp chopped capsicum. Salt: ½ tsp (A) and ⅛ tsp (B). A sautés the vegetables
    // in 1 tbsp butter and then greases the pan with 1 tsp ghee: the ghee, the smaller of its two fats, goes in the
    // batch (4.3 g, at half).
    batch: [
      ['egg', 100], ['onion', 15], ['tomato', 11.25], ['green_chilli', 2.78], ['coriander_leaves', 1],
      ['turmeric', 0.39], ['ginger', 1], ['chilli_powder', 0.11], ['milk', 15], ['bell_pepper', 4.65],
      ['ghee_in_dough', 2.15], ['salt', 1.88],
    ],
    cook: { egg: 'egg_scrambled', veg: 'veg_stirfry', dairy: 'milk_heated' },
    // Fat: 1 tbsp butter in both (14.2 g; B says oil or butter, and butter, the fat both recipes name, is taken).
    // Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'butter', g: 14.2, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -8,
      water_g: 0,
      how: 'What went in, butter included, less 8% as eaten: FSANZ AUSNUT weight-change factor for an omelette, fried. No water is added.',
    },
    servings: [{ unit: 'omelette', label: '1 omelette (2 eggs)', share: 1, source: 'both recipes: one omelette from 2 eggs' }],
    sources: [
      { cite: 'Whisk Affair (Neha Mathur), Masala omelette', url: 'https://www.whiskaffair.com/indian-masala-omelette/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Omelette (masala omelette)', url: 'https://www.indianhealthyrecipes.com/omelette/' },
      { cite: EGG_SIZE },
      { cite: 'FSANZ AUSNUT weight-change factors: eggs, chicken, omelette, fried or baked, −8%' },
    ],
  },

  {
    id: 'chicken-curry',
    name: 'Chicken curry',
    aliases: [
      'murgh curry', 'murg curry', 'murga curry', 'murge ki curry', 'chicken ki curry',
      'ghar wala chicken curry', 'चिकन करी', 'मुर्ग करी', 'मुर्गा करी', 'देसी चिकन करी', 'चिकन की सब्जी',
      'home style chicken curry', 'chicken curry gravy',
    ],
    group: 'Eggs, chicken and mutton',
    processing: 'whole',
    refined_carbs: false,
    // Per 1 kg skinless curry-cut chicken as bought, with bone: 600 g of meat (USDA SR28 refuse, file header). Whisk
    // Affair (A) weighs 2 lb (907 g) of skinless bone-in chicken, scaled ×1.1023; Kunal Kapur (B) 1 kg whole chicken
    // cut into 8–10 pieces, ×1, taken as skinless as Indian curry cut is (assumed). Both are onion-tomato curries.
    // Onion: 1 cup sliced (A, USDA 115 g; 126.8 g scaled) and 1 cup chopped (B, 160 g), mean 143.4 g. Tomato: 1 cup
    // sliced (A, 180 g; 198.4 g scaled) and 1 cup chopped (B, 180 g), mean 189.2 g. Ginger-garlic paste 2 tsp (A, half
    // each); B's ½ tbsp ginger paste and 2½ tsp garlic paste. Green chillies 3–4 (A, taken as 3.5) and 1 (B).
    // Coriander powder 2 tsp (A) and 1½ tbsp (B); chilli powder 2 tsp Kashmiri (A) and 1 tsp (B); turmeric 1 tsp (A)
    // and ¾ tsp (B); cumin seed 1 tsp in both. Only in A, at half: 1 tsp whole peppercorns, 1 tsp sugar and 1 tbsp
    // lime juice. Only in B, at half: ½ cup curd. Salt: B says "to taste", so A's 1 tsp in the marinade and 1 tsp in the
    // curry (13.2 g scaled) for both; coriander leaves likewise A's 2 tbsp (2.2 g scaled). Left out: A's 1 tsp garam
    // masala, cloves, cinnamon, mace and bay leaves; B's ½ tsp methi powder, bay leaf, cloves, peppercorns, black and
    // green cardamoms and cinnamon.
    batch: [
      ['chicken', 600], ['yogurt', 61.25], ['onion', 143.4], ['tomato', 189.2], ['ginger', 2.6], ['garlic', 5.04],
      ['green_chilli', 9.72], ['coriander_powder', 6.03], ['chilli_powder', 2.88], ['turmeric', 2.78], ['cumin', 2.21],
      ['black_pepper', 1.6], ['sugar', 2.32], ['lime_juice', 8.34], ['coriander_leaves', 2.2], ['salt', 13.2],
    ],
    cook: { poultry: 'poultry_braised', veg: 'veg_boiled', dairy: 'milk_heated' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: 6 tbsp mustard oil (A, 81.6 g; 90.0 g scaled, 15% of its meat) and ¼ cup oil (B, 54.4 g, 9%), mean 72.2 g.
    // A names mustard oil and B says only oil, so mustard oil. Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'mustard_oil', g: 72.2, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -19,
      water_g: 492.3,
      how: 'What went in (the meat without bones), plus the water (1 cup in A, 264.6 g scaled; 3 cups in B, 720 g; mean 492.3 g) and the oil, less 19% as eaten: FSANZ AUSNUT weight-change factor for poultry dishes with gravy, chicken curries and traditional South Asian foods.',
    },
    servings: [
      katoriNoBones(158, '200 ml of curry as served at about 1.03 g/ml (assumed: pieces in a gravy that fills the gaps, as tier 1 takes its thin gravies with pieces) = 206 g, of which 77% by weight is curry without bones (1310 g cooked ÷ 1710 g with the 400 g of bones a batch carries; bones assumed to keep their weight)'),
    ],
    estimated: 'The meat is 60% of the curry cut as bought, from USDA’s refuse for a whole broiler less its skin and loose fat; pieces with more bone (back, neck, wings) carry less meat. A katori is taken to hold bones in the batch’s proportion.',
    sources: [
      { cite: 'Whisk Affair (Neha Mathur), Desi chicken curry', url: 'https://www.whiskaffair.com/chicken-curry-recipe/' },
      { cite: 'Kunal Kapur, Chicken curry', url: 'https://www.chefkunalkapur.com/recipe/chicken-curry/' },
      SR28_CHICKEN,
      { cite: 'FSANZ AUSNUT weight-change factors: poultry or game stew, casserole or stir fry with gravy or sauce only, dishes including chicken curries and traditional South Asian foods, −19%' },
    ],
  },

  {
    id: 'mutton-curry',
    name: 'Mutton curry',
    aliases: [
      'mutton ki curry', 'desi mutton curry', 'gosht curry', 'gosht ka salan', 'mutton masala curry',
      'मटन करी', 'मटन की करी', 'गोश्त करी', 'देसी मटन करी', 'home style mutton curry', 'mutton gravy',
      'goat curry', 'goat meat curry',
    ],
    group: 'Eggs, chicken and mutton',
    processing: 'whole',
    refined_carbs: false,
    // Per 1 kg bone-in mutton (goat) as bought: 770 g of meat (closest USDA cut's refuse, file header). Whisk Affair
    // (A) weighs 1 kg bone-in goat mutton, ×1; Piping Pot Curry (B) 1 lb (453.6 g) bone-in mutton, ×2.2046. Both are
    // onion-tomato curries. Onion: 1½ cups chopped (A, 240 g) and one large onion B weighs at about 11 oz (311.8 g;
    // 687.4 g scaled), mean 463.7 g. Tomato: 1 cup chopped (A, 180 g) and 1 medium (B, 123 g; 271.2 g scaled), mean
    // 225.6 g. Ginger-garlic paste 2 tbsp in all (A, half each); B's ½ tbsp each of minced ginger and garlic. Green
    // chillies 2–3 (A, taken as 2.5) and 1 (B, optional but cooked in). Chilli powder 1 tsp plus 1 tbsp Kashmiri (A)
    // and 1 tsp (B); turmeric 1 tsp (A) and ¼ tsp (B); coriander powder 1 tbsp (A) and 2 tsp (B). Only in A, at half:
    // ½ cup yogurt, 1 tbsp lime juice, ½ tsp black pepper powder and 3–4 dried red chillies (taken as 3.5). Only in B,
    // at half: ½ tsp cumin seed and 1 tbsp lemon juice. A finishes with 1 tbsp ghee beside its 5 tbsp mustard oil: the
    // smaller of its two fats, it goes in the batch (12.8 g, at half). Salt 2 tsp (A) and 1 tsp (B). Coriander leaves:
    // A's 2 tbsp; B garnishes with no amount, so A's for both. Left out: A's black cardamoms, bay leaf, cinnamon,
    // cloves, ½ tsp garam masala and 1 tbsp kasuri methi; B's peppercorns, cloves, cinnamon, bay leaf, black
    // cardamoms and 1 tsp garam masala.
    batch: [
      ['goat', 770], ['yogurt', 61.25], ['onion', 463.7], ['tomato', 225.6], ['ginger', 6.31], ['garlic', 8.83],
      ['green_chilli', 9.41], ['chilli_powder', 5.59], ['turmeric', 2.33], ['coriander_powder', 6.67], ['cumin', 1.16],
      ['black_pepper', 0.58], ['red_chilli_dried', 0.88], ['lime_juice', 7.56], ['lemon_juice', 16.81],
      ['ghee_in_dough', 6.4], ['coriander_leaves', 2], ['salt', 12.62],
    ],
    cook: { meat: 'lamb_braised', veg: 'veg_boiled', dairy: 'milk_heated' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: 5 tbsp mustard oil (A, 68 g, 9% of its meat) and 3 tbsp ghee or oil (B, counted as oil, 40.8 g; 90.0 g
    // scaled, 12%), mean 79.0 g. A names mustard oil (B ghee or oil), so mustard oil. Heavy is ×2 (assumed: no
    // published restaurant figure).
    fat: { type: 'mustard_oil', g: 79.0, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -22,
      water_g: 126.2,
      how: 'What went in (the meat without bones), plus the water (½ cup in A, 120 g; B’s ¼ cup “if needed”, counted, 132.3 g scaled; mean 126.2 g) and the oil, less 22% as eaten: FSANZ AUSNUT weight-change factor for red meat mixed dishes with gravy or sauce only, from raw ingredients, stewed or simmered. Both recipes pressure-cook the meat after browning the masala, so the lid stays shut for most of the cooking; FSANZ’s general value for lamb stews with gravy or sauce only (−31%, a value for dishes including Irish stew, Lancashire hotpot and pot roast) was not used.',
    },
    servings: [
      katoriNoBones(177, '200 ml of curry as served at about 1.03 g/ml (assumed: pieces in a gravy that fills the gaps, as tier 1 takes its thin gravies with pieces) = 206 g, of which 86% by weight is curry without bones (1414 g cooked ÷ 1644 g with the 230 g of bones a batch carries; bones assumed to keep their weight)'),
    ],
    estimated: 'USDA has no bone-in goat, so the meat share (77%) is lamb’s, the closest cut; goat carcasses are often bonier. The meat is USDA’s lean raw goat; Indian curry cut with its fat left on would be richer. The cooked weight uses FSANZ’s red-meat-with-gravy factor (−22%); its general lamb-stew value (−31%, Irish stew, hotpot, pot roast) would make the curry about 13% denser in energy.',
    sources: [
      { cite: 'Whisk Affair (Neha Mathur), Punjabi mutton curry', url: 'https://www.whiskaffair.com/punjabi-mutton-curry-recipe/' },
      { cite: 'Piping Pot Curry (Archana Mundhe), Instant Pot goat curry (mutton masala)', url: 'https://pipingpotcurry.com/goat-curry-pressure-cooker/' },
      SR28_LAMB,
      { cite: 'FSANZ AUSNUT weight-change factors: unspecified red meat, mixed dish, meat with gravy or sauce only, from raw ingredients, stewed, simmered or stir fried, −22%' },
    ],
  },

  {
    id: 'keema-matar',
    name: 'Keema matar',
    aliases: [
      'keema mutter', 'kheema matar', 'qeema matar', 'matar keema', 'mutter keema', 'mutton keema matar',
      'keema matar curry', 'कीमा मटर', 'मटर कीमा', 'मटन कीमा मटर', 'खीमा मटर', 'keema peas', 'minced mutton with peas',
      'mutton mince with peas',
    ],
    group: 'Eggs, chicken and mutton',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g mutton mince, counted as goat (Indian mutton keema; both recipes say mutton). Sanjeev Kapoor (A) uses
    // 750 g, scaled ×0.6667; Fun Food Frolic (B) 1 kg, ×0.5. Peas: 1 cup in both (USDA raw peas 145 g; B fresh or
    // frozen), 96.7 g and 72.5 g, mean 84.6 g. Onion: 2 medium (A, 220 g; 146.7 g scaled) and 4 medium (B, 440 g;
    // 220 g scaled), mean 183.3 g. Garlic: 8 cloves (A); B's 6 cloves plus half of its 2 tbsp ginger-garlic paste.
    // Ginger: 1 inch (A); 1 inch plus half the paste (B). Green chillies 2 in both. Coriander powder 1 tsp in both.
    // Chilli powder: ¾ tsp (A) and 1 tsp plus 1 tsp Kashmiri (B). Only in A, at half: 1 tsp cumin powder and 1½ tbsp
    // lemon juice. Only in B, at half: 2 medium tomatoes (USDA 123 g each), ¼ cup curd, 1 tsp turmeric in the marinade
    // and 1 in the curry, and 4 dried red chillies. Salt: A says "to taste", so B's 1 tsp in the marinade and 1 in the
    // curry (6 g scaled) for both; B's "handful" of coriander takes A's 3 tbsp (2 g scaled). Left out: A's 1 tsp garam
    // masala; B's bay leaf, cinnamon stick, cloves, black cardamom and 1 tsp garam masala.
    batch: [
      ['goat', 500], ['peas', 84.6], ['onion', 183.3], ['tomato', 61.5], ['yogurt', 15.31],
      ['garlic', 14.6], ['ginger', 5], ['green_chilli', 4.67], ['coriander_powder', 1.05], ['cumin', 0.7],
      ['chilli_powder', 1.35], ['turmeric', 1.5], ['red_chilli_dried', 0.5], ['lemon_juice', 7.63],
      ['coriander_leaves', 2], ['salt', 6],
    ],
    cook: { meat: 'ground_meat_braised', veg: 'veg_boiled', dairy: 'milk_heated' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: 4 tbsp in both (54.4 g): A's oil (36.3 g scaled) and B's mustard oil (27.2 g scaled), mean 31.7 g. B names
    // mustard oil, so mustard oil. Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'mustard_oil', g: 31.7, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -20,
      water_g: 160,
      how: 'What went in, plus the water (1¼ cups in A, 200 g scaled; 1 cup in B, 120 g scaled; mean 160 g) and the oil, less 20% as eaten: FSANZ AUSNUT weight-change factor for mince dishes (burger, mince, meat ball), stewed, baked or boiled.',
    },
    servings: [katori(200, 'about 1.0 g/ml: USDA SR Legacy 172097 canned chili con carne with beans, 242 g a cup (1.01 g/ml), the closest analysed mince stewed with a pulse')],
    estimated: 'Counted as USDA’s lean raw goat (2% fat). Butcher’s keema is often minced with some fat, so the real dish may carry more fat and energy than shown.',
    sources: [
      { cite: 'Sanjeev Kapoor, Keema matar', url: 'https://www.sanjeevkapoor.com/Recipe/Keema-Matar.html' },
      { cite: 'Fun Food Frolic, Keema matar', url: 'https://www.funfoodfrolic.com/keema-matar-recipe/' },
      { cite: 'FSANZ AUSNUT weight-change factors: unspecified meat mixed dish, burger, mince, meat ball, meat loaf, stewed, baked or boiled, −20%' },
    ],
  },
];
