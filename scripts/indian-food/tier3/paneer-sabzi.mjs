// Tier 3, Punjabi: paneer and sabzi. Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier3/paneer-sabzi.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 4.5 g a teaspoon and 13.6 g a tablespoon; ghee 4.3 g and 12.8 g; salt 6 g a teaspoon; turmeric 3.0 g,
// chilli powder 1.8 g, coriander powder 1.8 g and cumin 2.1 g a teaspoon; yogurt 245 g a cup; milk 244 g a cup; a
// garlic clove 3 g; an Indian green chilli about 4 g; cups of 240 ml). Other USDA measures used: chopped onion 160 g a
// cup; chopped tomato 180 g a cup; chopped green capsicum 149 g a cup (9.3 g a tbsp); ginger 2 g and garlic 2.8 g a
// tsp; coriander leaves 4 g per ¼ cup (1 g a tbsp); lemon juice 15.25 g a tbsp; heavy cream 15 g a tbsp (238 g a
// cup); raw peas 145 g a cup; cashews 137 g a cup and 8.6 g a tbsp (USDA dry-roasted cashews, 170571, the cashew
// entry with cup and spoon measures) and 1.575 g a kernel (USDA oil-roasted cashews, 18 kernels an ounce); butter
// 14.2 g a tbsp. Ginger "1 inch" is 6 g, as tier 1 does (assumed). Ginger-garlic paste is counted as half ginger and
// half garlic by volume (assumed, as tier 2 does). "Oil" with no kind is sunflower oil (RECIPE-SPEC, tier 3; assumed).
// Paneer is the `paneer` key (queso fresco with a paneer label's sodium; RECIPE-SPEC), weighed as the recipe gives it.
// Garam masala, kasuri methi, hing and whole spices under about 1 g a batch (bay leaf, cloves, cardamom, cinnamon
// stick) are left out (no USDA entry, or too little to matter) and named in each dish's notes.
//
// Not built (2026-12-08): Malai kofta. Its koftas (paneer and potato, bound with cornflour or maida) are deep-fried,
// and no published fat figure for the fried kofta itself was found: USDA FoodData Central branded and FNDDS searches
// ("malai kofta", "paneer kofta", "kofta", "vegetable kofta"), Open Food Facts ("malai kofta", "paneer kofta", "veg
// kofta") and two web searches for a lab analysis. The labels found are for the whole curry, which can't separate the
// kofta's frying oil from the gravy's fat; they are candidates only.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

export const NEW_INGREDIENTS = {
  pineapple_raw: { fdc: 169124, water: 86, rf: 'none' }, // Pineapple, raw, all varieties (ananas), in navratan korma
  // Baby corn: USDA never analysed the whole immature ear; raw sweet corn, the same plant picked later, stands in.
  baby_corn: {
    fdc: 169998,
    water: 76.0,
    rf: 'veg',
    proxy: 'Corn, sweet, yellow, raw: USDA has no baby corn (the whole young ear, picked before the kernels fill), so this overstates its starch',
  },
};

const PANEER_NOTE =
  'Paneer is counted as USDA queso fresco (the closest fresh cheese on water, protein and fat) with the sodium of a paneer label, since USDA never analysed paneer; its amino acids show as not measured.';

export const DISHES = [
  {
    id: 'paneer-bhurji',
    name: 'Paneer bhurji',
    aliases: [
      'paneer bhurjee', 'paneer burji', 'paneer bhurji masala', 'paneer di bhurji', 'paneer ki bhurji', 'punjabi paneer bhurji',
      'ਪਨੀਰ ਭੁਰਜੀ', 'पनीर भुर्जी', 'पनीर की भुर्जी', 'scrambled paneer', 'scrambled cottage cheese', 'indian scrambled paneer',
    ],
    group: 'Paneer and sabzi',
    processing: 'whole',
    refined_carbs: false,
    // Per 200 g paneer, the dry pan bhurji. Both recipes weigh the paneer: Veg Recipes of India (A) 200–250 g (taken
    // at its middle, 225 g), ×0.8889; Indian Healthy Recipes (B) 200 g, ×1. Onion: ½ cup chopped in both (80 g; A
    // ×0.8889 = 71.1 g), mean 75.6 g. Tomato: 1 cup chopped (A, 180 g; ×0.8889 = 160 g) and ⅓ cup (B, 60 g), mean
    // 110 g. Garlic: 3–4 small cloves (A, 3.5 × 3 g = 10.5 g; ×0.8889 = 9.33 g) and the garlic half of B's 1 tsp
    // ginger-garlic paste (1.4 g). Ginger: 1 inch (A, 6 g; ×0.8889 = 5.33 g) and the ginger half of B's paste (1 g).
    // Green chillies 1–2 (A, taken as 1.5) and 1 (B). Cumin seed ½ tsp in both. Turmeric ¼ tsp (A) and ⅛ tsp (B);
    // chilli powder ½ tsp (A) and ½–¾ tsp (B, taken as ⅝). Coriander leaves stirred in at the end: 3 tbsp (A) and
    // 2 tbsp (B). Only in A, at half: ½ tsp coriander powder. Only in B, at half: ¼ cup chopped capsicum (B's optional
    // vegetable, cooked in, so it counts) and 1 tsp lemon juice sprinkled on before serving. Salt: A says "as
    // required", so B's ¼ tsp is used for both. Left out: A's ¼–½ tsp garam masala, B's ¾ tsp garam masala and ½ tsp
    // kasuri methi (no USDA entries).
    batch: [
      ['paneer', 200], ['onion', 75.56], ['tomato', 110], ['bell_pepper', 18.63], ['garlic', 5.37], ['ginger', 3.17],
      ['green_chilli', 4.67], ['cumin', 0.99], ['turmeric', 0.52], ['chilli_powder', 0.96], ['coriander_powder', 0.4],
      ['coriander_leaves', 2.33], ['lemon_juice', 2.54], ['salt', 1.5],
    ],
    // Bhurji is scrambled in the pan and only warmed through for 1–2 minutes, but USDA's retention table has no
    // scrambled-cheese class, so the paneer takes cheese_cooked (RECIPE-SPEC's class for paneer cooked in a dish).
    cook: { veg: 'veg_stirfry' },
    rf: { paneer: 'cheese_cooked', tomato: 'tomato_fried' },
    // Oil: 3 tbsp (A, 40.8 g, 18.1% of its paneer; ×0.8889 = 36.3 g) and 1½ tbsp (B, 20.4 g, 10.2%); mean 28.3 g. A
    // says oil (or ghee or butter) and B oil, so sunflower oil (assumed). Heavy is ×2 (assumed: no published
    // restaurant figure).
    fat: { type: 'sunflower_oil', g: 28.33, heavy_factor: 2 },
    yield: {
      factors: { onion: 0.715, tomato: 0.76, bell_pepper: 0.76, green_chilli: 0.76, ginger: 0.76, garlic: 0.87 },
      water_g: 0,
      how: 'No water is added. Onion: A cooks it until translucent (FSANZ AUSNUT, onion cooked transparent, −13%) and B until golden to light brown (FSANZ AUSNUT, onion cooked brown, pan-fried, −44%); the mean of the two, 0.715, is taken (assumed blend). Tomato, capsicum, chilli and ginger keep 76% (Bognár 2002, fruit vegetables stewed, 0.76 ± 0.09); garlic 87% (FSANZ AUSNUT, onion cooked transparent, leek and garlic, −13%). The paneer is only warmed through for 1–2 minutes and is taken to keep all of its weight (assumed: neither table has a paneer or fresh-cheese row; FSANZ’s tofu pan-fried, −27%, is a browned, longer fry). Spices, lemon juice and salt keep theirs.',
    },
    servings: [
      { unit: 'serving', label: '1 serving (¼ of a 200 g paneer batch)', share: 1 / 4, source: 'Indian Healthy Recipes: 200 g paneer serves 4' },
      katori(144, 'about 0.72 g/ml (judged: between crumbled queso fresco, 122 g a cup or 0.52 g/ml, and scrambled egg, 220 g a cup or 0.92 g/ml, USDA SR Legacy 172223 and 172187; bhurji is crumbled paneer bound by a moist masala)'),
    ],
    estimated: PANEER_NOTE,
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Paneer bhurji', url: 'https://www.vegrecipesofindia.com/paneer-bhurji-scrambled-cottage-cheese-with-spices/' },
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Paneer bhurji', url: 'https://www.indianhealthyrecipes.com/paneer-bhurji-recipe/' },
      { cite: 'FSANZ AUSNUT weight-change factors: onion cooked transparent, leek and garlic −13%; onion cooked brown, pan-fried −44%' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): fruit vegetables stewed 0.76' },
    ],
  },

  {
    id: 'methi-malai-matar',
    name: 'Methi malai matar',
    aliases: [
      'methi matar malai', 'methi mutter malai', 'methi malai mutter', 'malai methi matar', 'methi malai matar curry',
      'methi matar malai sabzi', 'ਮੇਥੀ ਮਲਾਈ ਮਟਰ', 'ਮੇਥੀ ਮਟਰ ਮਲਾਈ', 'मेथी मलाई मटर', 'मेथी मटर मलाई',
      'fenugreek peas in cream', 'creamy methi peas', 'methi peas curry', 'fenugreek and green peas curry', 'methi malai paneer'],
    group: 'Paneer and sabzi',
    processing: 'whole',
    refined_carbs: false,
    // Per 150 g green peas, both the white gravy of onion and cashews ground to a paste, with cream. Hebbar's Kitchen
    // (A) uses 1 cup peas (USDA raw peas 145 g a cup), ×1.0345; Cook with Manali (B) ¾ cup frozen peas (USDA frozen
    // peas 134 g a cup, 100.5 g), counted as raw peas, ×1.4925. Methi: 2 cups (A) and 1½ cups (B) chopped, at USDA's
    // 30 g a cup for raw spinach, the proxy's own measure (neither recipe weighs it; assumed for chopped methi): 62.1 g
    // and 67.2 g, mean 64.6 g. Onion 1 in A and 1 medium in B (110 g each). Cashews: ¼ cup (A; USDA dry-roasted 137 g a cup) and
    // 1½ tbsp broken (B; USDA 8.6 g a tbsp). Cream ½ cup in both (USDA heavy cream 238 g a cup; A says cream, B heavy
    // cream). Green chillies 2 (A) and 1 (B). Ginger: the ginger half of A's 1 tsp ginger-garlic paste (1 g) and ½ inch
    // (B, 3 g, assumed as half of tier 1's 1 inch). Garlic: the garlic half of A's paste (1.4 g) and 2–3 large cloves
    // (B, taken as 2.5). Cumin seed 1 tsp in both. Only in A, at half: ½ tsp sugar. Only in B, at half: 1 tsp poppy
    // seeds (USDA 2.8 g a tsp) ground into the paste and ¼ cup milk. Salt: ¾ tsp (A) and about ½ tsp (B, as it says).
    // Left out: A's ¼ tsp garam masala, B's 2 green cardamom pods and its garam masala sprinkled on top.
    batch: [
      ['peas', 150], ['methi_leaves', 64.62], ['onion', 138.99], ['cashews', 27.34], ['cream', 150.36], ['milk', 45.52],
      ['green_chilli', 7.12], ['ginger', 2.76], ['garlic', 6.32], ['cumin', 2.65], ['poppy_seed', 2.09], ['sugar', 1.09],
      ['salt', 4.57],
    ],
    cook: { veg: 'veg_boiled', leafy: 'greens_boiled', dairy: 'milk_heated' },
    // Oil: 2 tsp for the paste and 3 tsp for the gravy (A, 22.5 g, 15.5% of its peas; ×1.0345 = 23.3 g) and 3 tsp
    // (B, 13.5 g, 13.4%; ×1.4925 = 20.1 g); mean 21.7 g. A says oil and B oil or ghee, so sunflower oil (assumed).
    // Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'sunflower_oil', g: 21.72, heavy_factor: 2 },
    yield: {
      water_g: 213.7,
      loss_pct: 10,
      how: 'Everything plus the gravy water (1 cup in A, ×1.0345 = 248.3 g; ½ cup in B, ×1.4925 = 179.1 g; mean 213.7 g), less 10% boiled off in the covered simmer (A 8–10 minutes, B 4–5; assumed, as for tier 2’s gravy sabzi). Neither gives the water for grinding the paste, so none is counted.',
    },
    servings: [katori(205, 'about 1.03 g/ml (assumed: peas in a creamy gravy, as tier 2’s gravy sabzi)')],
    estimated:
      'Fresh methi (fenugreek leaves) is counted as USDA raw spinach, since USDA never analysed methi, and its cup weight is spinach’s (30 g a cup; neither recipe weighs it). The cream is counted as USDA heavy whipping cream; Indian fresh cream is usually thinner, so the dish may be a little lighter.',
    sources: [
      { cite: "Hebbar's Kitchen, Methi matar malai", url: 'https://hebbarskitchen.com/wprm_print/methi-matar-malai-recipe-methi-mutter-malai-methi-malai-matar' },
      { cite: 'Cook with Manali, Methi matar malai', url: 'https://www.cookwithmanali.com/methi-matar-malai/' },
    ],
  },

  {
    id: 'punjabi-mix-veg',
    name: 'Punjabi mix veg',
    aliases: [
      'punjabi mix veg curry', 'punjabi mix veg sabzi', 'punjabi mixed vegetables', 'punjabi mixed veg', 'mix veg curry',
      'mix vegetable curry', 'mixed vegetable curry', 'mixed veg curry', 'mix veg masala', 'mix veg gravy',
      'restaurant mix veg', 'restaurant style mix veg', 'dhaba style mix veg', 'ਪੰਜਾਬੀ ਮਿਕਸ ਵੈੱਜ', 'पंजाबी मिक्स वेज',
      'मिक्स वेज करी', 'मिक्स वेज मसाला', 'mix veg', 'mixed veg', 'mix veg sabzi'],
    group: 'Paneer and sabzi',
    processing: 'whole',
    refined_carbs: false,
    // Per 300 g vegetables (onion and tomato are the masala, not counted in the 300 g), both restaurant-style, the
    // vegetables cooked in an onion-tomato masala (neither deep-fries them: A sautés them in its measured oil, B
    // microwaves them). Cook with Manali (A): 1 cup cauliflower (USDA chopped 107 g a cup), ½ cup French beans (USDA
    // ½-inch pieces 100 g a cup), ½ cup diced carrot (USDA chopped 128 g a cup) and ½ cup frozen peas (USDA frozen
    // 134 g a cup, counted as raw peas), 288 g, ×1.0417. Spice Up the Curry (B): ⅓ cup each of potato (USDA diced
    // 150 g a cup), French beans, carrot strips (USDA strips 122 g a cup), cauliflower, peas (USDA raw 145 g a cup) and
    // capsicum strips (USDA sliced 92 g a cup), 238.7 g, ×1.2568. Potato and capsicum are only in B, so at half.
    // Onion: 1 medium (A, 110 g) and ¾ cup chopped (B, its own measure, 120 g). Tomato: 1 large, which A weighs at
    // 140 g, and 1 cup puree from 2 medium (B), weighed at USDA's 242 g a cup for canned crushed tomato (the nearest
    // pureed tomato; assumed, as tier 2 does). Ginger 1 inch (A, 6 g) and ½ inch (B, 3 g); garlic 3–4 large cloves (A,
    // taken as 3.5) and 2 (B); green chillies 1–2 (A, taken as 1.5) and 1 (B). Coriander: 2 tsp seeds roasted and
    // crushed (A) and 1 tsp powder (B), all as coriander seed. Turmeric ¼ tsp in both. Chilli: ½ tsp Kashmiri powder
    // (A); ½ tsp chilli powder and 2 Kashmiri dried red chillies ground into the cashew paste (B; 0.5 g each, as tier 2
    // takes a sun-dried red chilli; counted as chilli powder). Only in A, at half: 1½ tbsp tomato paste (USDA 16 g a
    // tbsp), ½ tsp sugar and 1 tbsp coriander leaves cooked in. Only in B, at half: 6 cashews ground into the gravy
    // (1.575 g each: USDA oil-roasted cashews, 18 kernels an ounce) and ½ tsp cumin seed. Salt: B says "to taste", so
    // A's ½ tsp is used for both. Left out: A's 2 cloves, 1 tsp kasuri methi, ¼ tsp garam masala and its paneer
    // garnish; B's cinnamon stick, bay leaf, ½ tsp garam masala and ½ tsp kasoori methi.
    batch: [
      ['cauliflower', 78.15], ['green_beans', 46.99], ['carrot', 58.89], ['peas', 65.27], ['potato', 31.42, 'potato_boiled'],
      ['bell_pepper', 19.27], ['onion', 132.7], ['tomato', 224.99], ['tomato_paste', 12.5], ['ginger', 5.01],
      ['garlic', 9.24], ['green_chilli', 5.64], ['coriander_powder', 3.01], ['turmeric', 0.86], ['chilli_powder', 1.66],
      ['cumin', 0.66], ['cashews', 5.94], ['sugar', 1.09], ['coriander_leaves', 0.52], ['butter_salted', 3.7],
      ['salt', 3.13],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: 2 tbsp in each (27.2 g; A ×1.0417 = 28.3 g, B ×1.2568 = 34.2 g); mean 31.3 g. A says oil (it used avocado
    // oil) and B oil, so sunflower oil (assumed). A also stirs in ½ tbsp salted butter at the end (USDA 14.2 g a tbsp,
    // 7.1 g, ×1.0417 = 7.4 g): the smaller of its two fats, it goes in the batch, at half since B has none. Heavy is ×2
    // (assumed: no published restaurant figure).
    fat: { type: 'sunflower_oil', g: 31.26, heavy_factor: 2 },
    yield: {
      water_g: 228.9,
      loss_pct: 10,
      how: 'Everything plus the water (2 tbsp and ½ cup in A, 150 g, ×1.0417 = 156.3 g; 1 cup in B, ×1.2568 = 301.6 g; mean 228.9 g), less 10% boiled off in the short simmer (assumed, as for tier 2’s gravy sabzi; FSANZ gives a long-stewed vegetable curry −21%). B’s water for soaking and grinding the pastes is not given, so none is counted.',
    },
    servings: [katori(205, 'about 1.03 g/ml (assumed: vegetables in a thick onion-tomato gravy, as tier 2’s gravy sabzi)')],
    sources: [
      { cite: 'Cook with Manali, Mixed veg (restaurant style)', url: 'https://www.cookwithmanali.com/mixed-veg-recipe/' },
      { cite: 'Spice Up the Curry (Kanan), Mixed vegetable curry', url: 'https://www.spiceupthecurry.com/mixed-vegetable-curry-recipe/' },
    ],
  },

  {
    id: 'navratan-korma',
    name: 'Navratan korma',
    aliases: [
      'navrattan korma', 'navaratan korma', 'navaratna korma', 'navratna korma', 'nauratan korma', 'navratan kurma',
      'navratan korma curry', 'mughlai navratan korma', 'ਨਵਰਤਨ ਕੋਰਮਾ', 'नवरतन कोरमा', 'नवरत्न कोरमा',
      'navratan curry', 'nine gem curry', 'nine jewel korma', 'nine jewel vegetable curry',
    ],
    group: 'Paneer and sabzi',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g vegetables, both without paneer: vegetables in a white gravy of onion and a ground nut-and-poppy-seed
    // paste, with cream, finished with nuts and raisins fried in ghee and pineapple. Neither deep-fries anything. Veg
    // Recipes of India (A) weighs most of its vegetables: carrot 70 g, potato 150 g, beans 40–50 g (taken as 45 g);
    // ½ cup peas (USDA raw 145 g a cup), 1 cup cauliflower (USDA chopped 107 g a cup; optional but cooked in, so it
    // counts) and 8–9 baby corn (optional, cooked in; taken as 8.5 at 18.2 g each, as the same author weighs 10–12 baby
    // corn at 200 g in her baby corn sabji), 599.0 g, ×0.8347. Cook with Manali (B): 1 medium potato (125 g, RECIPE-SPEC),
    // 1 cup cauliflower, 1 large carrot (USDA 72 g), 12–14 beans (taken as 13; USDA 10 beans = 55 g) and ⅓ cup frozen
    // peas (USDA frozen 134 g a cup), 420.2 g, ×1.1900. Onion: 2 medium in both (110 g each; A's alternative "½ cup
    // sliced" is far less than two onions, so its first measure is used). Cashews (USDA oil-roasted cashews, 18 kernels
    // an ounce, 1.575 g each): 10–12 in A's paste and 10 fried on top; 15–20 in B's paste and 5–6 fried; each range at
    // its middle. Poppy seeds 1 tbsp in both (USDA 8.8 g a tbsp). Ginger: the ginger half of A's ½ tbsp ginger-garlic
    // paste plus 2 tsp julienne fried on top (USDA 2 g a tsp), and 1 inch (B, 6 g); garlic: the garlic half of A's
    // paste and 4 large cloves (B). Green chillies 2–3 (A, taken as 2.5) and 1 (B). Chilli powder 1 tsp (A) and ¼ tsp
    // (B). Raisins 1 tbsp (A) and 2 tsp golden (B), both as USDA dark raisins (145 g a cup). Pineapple: ½ cup chopped
    // (A) and 2 tbsp (B), at USDA's 165 g a cup for raw chunks (neither says canned, so fresh, assumed). A saffron pinch
    // in both (0.044 g). Only in A, at half: ½ cup curd, which A weighs at 100 g; ⅓ cup low-fat cream (USDA light cream,
    // 240 g a cup, as tier 2 takes "low fat cream"); 17.5 almonds (10–12 in the paste and 6–7 on top; USDA 1.2 g each);
    // 1½ tbsp melon seeds (magaz; USDA watermelon seed kernels 108 g a cup); 10 pistachios (USDA 0.7 g a kernel); 10
    // walnut halves (USDA 50 halves = 100 g); ½ tsp turmeric and 1 tbsp mint leaves (USDA 2 tbsp = 11.4 g). Only in B,
    // at half: ¼ cup heavy cream (USDA 238 g a cup), 1 tbsp milk for the saffron, 1 tbsp pomegranate arils stirred in
    // (USDA ½ cup = 87 g), 1 tsp coriander powder, ½ tsp cumin powder, ¾ tsp sugar and a pinch of cardamom powder
    // (0.4 g). Salt: A says "as required", so B's 1 tsp is used for both. Left out: the whole spices in both (green and
    // black cardamom, cloves, cinnamon, bay leaf, mace) and the garam masala in both; B's oil is in the batch (below).
    batch: [
      ['potato', 136.97, 'potato_boiled'], ['cauliflower', 108.32], ['carrot', 72.05], ['green_beans', 61.32],
      ['peas', 56.83], ['baby_corn', 64.5], ['onion', 222.71], ['green_chilli', 6.55], ['ginger', 5.87], ['garlic', 8.02],
      ['yogurt', 41.73], ['light_cream', 33.39], ['cream', 35.4], ['milk', 9.07], ['cashews', 35.36], ['almonds', 8.76],
      ['pistachios', 2.92], ['walnuts', 8.35], ['melon_seeds', 4.23], ['poppy_seed', 8.91], ['raisins', 7.38],
      ['pineapple_raw', 46.7], ['pomegranate_seeds', 6.47], ['mint', 2.38], ['turmeric', 0.63], ['chilli_powder', 1.02],
      ['coriander_powder', 1.07], ['cumin', 0.62], ['cardamom', 0.24], ['saffron', 0.04], ['sugar', 1.87],
      ['oil_in_base_sunflower', 8.09], ['salt', 7.14],
    ],
    cook: { veg: 'veg_boiled', dairy: 'milk_heated' },
    // Ghee: 2 tbsp for the gravy and 1 tbsp to fry the nuts, pineapple and ginger on top (A, 38.4 g; ×0.8347 =
    // 32.1 g); 1 tbsp for the gravy and ½ tsp to fry the cashews and raisins (B, 14.95 g; ×1.19 = 17.8 g); mean
    // 24.9 g. The nuts fried in it are part of the dish, so that ghee is cooking fat too. B also cooks in 1 tbsp oil
    // (13.6 g, ×1.19 = 16.2 g, sunflower, assumed), the smaller of its two fats: it goes in the batch, at half since A
    // has none. Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'ghee', g: 24.92, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -21,
      water_g: 660.7,
      how: 'Everything that goes in, the ghee and the water included, less 21% as eaten: FSANZ AUSNUT weight-change factor for a vegetable curry or casserole, stewed. The water: A’s 1 cup for the gravy and ¼ cup for grinding the paste (300 g, ×0.8347 = 250.4 g); B boils its onion-cashew paste in 3 cups of water for 15–20 minutes and blends it all, then adds ¾ cup (900 g, ×1.19 = 1071.0 g); mean 660.7 g. B boils its vegetables separately and drains them, so that water is not counted.',
    },
    servings: [katori(205, 'about 1.03 g/ml (assumed: vegetables in a thick, creamy gravy, as tier 2’s gravy sabzi)')],
    estimated:
      'Baby corn (about an eighth of the vegetables) is counted as USDA raw sweet corn, the same plant picked later, which overstates its starch. The nuts are counted at USDA’s per-nut weights, since neither recipe weighs them.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Navratan korma', url: 'https://www.vegrecipesofindia.com/navratan-korma-recipe-navratan-korma/' },
      { cite: 'Cook with Manali, Navratan korma', url: 'https://www.cookwithmanali.com/navratan-korma/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Baby corn sabji: 10–12 baby corn weigh 200 g', url: 'https://www.vegrecipesofindia.com/baby-corn-sabji/' },
      { cite: 'FSANZ AUSNUT weight-change factors: vegetable bake, casserole, chilli or curry, baked or stewed, −21%' },
    ],
  },
];
