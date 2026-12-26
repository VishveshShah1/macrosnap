// Tier 4, everything else: Indo-Chinese noodles and fried rice (veg and chicken hakka noodles; veg, chicken and Schezwan
// fried rice). Read by scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier4/indochinese-1.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g a tablespoon and 4.5 g a teaspoon; salt 6 g a teaspoon; chilli powder 1.8 g a teaspoon; sugar
// 4.2 g a teaspoon; onion 110 g medium; an Indian green chilli about 4 g; a garlic clove 3 g; cups of 240 ml). Other
// USDA SR Legacy measures, each named where used: garlic 2.8 g and ginger 2 g a tsp (8.4 g and 6 g a tbsp); soy sauce
// 16 g a tbsp and 5.3 g a tsp (174277); distilled vinegar 14.9 g a tbsp and 5 g a tsp (172237; rice vinegar and rice
// wine are counted as it); tomato ketchup 17 g a tbsp (168556); black pepper 2.3 g a tsp ground, 2.9 g whole (crushed);
// red chilli powder 5.3 g a tbsp (cayenne, 170932); spring onions 6 g a tbsp chopped, 100 g a cup, 5 g a small and 15 g
// a medium one (170005); cabbage 70 g a cup shredded, 89 g chopped (169975); carrots 128 g a cup chopped, 122 g in
// strips, 50 g a small and 61 g a medium one (170393); green capsicum 149 g a cup chopped, 92 g sliced, 74 g a small and
// 119 g a medium one (170427); French beans 100 g a cup of pieces, 5.5 g a bean (10 beans 55 g, 169961); white
// mushrooms 70 g a cup of pieces, 18 g a medium one (169251); celery 7.5 g a tbsp (169988); raw peas 145 g a cup; a
// sun-dried red chilli 0.5 g (168570); oyster sauce 18 g a tbsp (174529); sriracha 6.5 g a tsp (171186); a large egg
// 50 g (171287). A piece the recipe doesn't weigh is USDA's size (piece size assumed); a range counts at its middle.
// Ginger "1 inch" is 6 g (assumed, as tiers 1 and 2 do). Whole spices under about 1 g (star anise, Sichuan peppercorns)
// and ready-made five-spice or garam masala (no USDA entry) are left out and named in each dish's notes.
//
// Oil: every recipe here says "oil", "refined oil" or "toasted sesame oil or any neutral oil", so the fat is
// `sunflower_oil`, the refined oil both recipes of each pair allow (tier 4; assumed), with sesame grams counted as it.
// Oil tossed onto drained noodles stays on them and counts with the stir-fry oil (Indian Healthy Recipes' own 2¼ tbsp
// includes it). Salt, oil and vinegar put in the water the noodles or rice are boiled in drain away with it and are not
// ingredients. Heavy is ×2 (assumed): the only restaurant figures found, USDA's analysed US Chinese-restaurant fried rice
// without meat (FDC 167668, 2.96 g fat per 100 g) and vegetable lo mein (FDC 167677, 2.35 g), are below these home
// recipes' normal level, so they can't set a heavier one.
//
// Noodles are `noodles_wheat` (USDA's dry unenriched pasta), weighed dry. Boiled, they take up water until they are
// USDA's cooked pasta: dry pasta is 9.9% water and cooked pasta 62.1% (FDC 168927 and 168928), so 1 g dry becomes
// (100 − 9.9) ÷ (100 − 62.1) = 2.377 g; stir-frying the drained noodles then loses 5% (FSANZ AUSNUT weight-change
// factors: previously cooked noodles, heated, −5%): 2.258. The water they take up is given as `water_g` for the build's
// check. Rice is `rice_cooked`, raw grams the build turns into USDA's cooked rice (2.81× by energy). Every recipe here
// but Fun Food Frolic (which starts from cooked rice) boils the rice in plenty of water and drains it (Bognár 2002: long-grain polished rice, boiled, 2.98 ± 0.05, n = 140;
// Tea for Turmeric weighs its own at 235 g raw to 710 g, 3.02), then stir-fries it; FSANZ's −5% for previously cooked
// pasta and noodles, heated, is taken for the rice too (assumed): 2.98 × 0.95 = 2.83, within 1% of USDA's cooked weight,
// so the rice counts at that weight (factor 1). Vegetables keep Bognár 2002's yields for each cooked in little fat
// (stewed): white cabbage 0.93, carrot 0.96, paprika (capsicum) 0.74, green beans 0.93, green peas 0.92, mushroom 0.82;
// onion, spring onion, garlic, ginger, green chilli and celery, fried first, 0.83 (onion, transparent, roasted). Chicken
// breast keeps 0.80 (Bognár 2002, escallop of chicken breast, pan fried) and egg 0.91 (Bognár 2002, scrambled eggs).
// Sauces, spices and salt keep their weight.
//
// Retention: vegetables `veg_stirfry`; noodles, a boiled wheat dough, `flour_boiled`; egg `egg_scrambled`. Chicken takes
// `poultry_braised` (browned, with drippings), not `poultry_roasted`: in a wok the juices the chicken lets out stay in the
// pan and coat the noodles or rice, while USDA's roasted row counts the drippings as lost.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

const BOGNAR = 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03)';
const FSANZ = 'FSANZ AUSNUT weight-change factors';
const NOODLE_KATORI = katori(113, 'a stir-fried noodle dish, about 0.567 g/ml as USDA’s analysed restaurant vegetable lo mein (FDC 167677, 136 g a cup)');
const RICE_KATORI = katori(114, 'a fried rice, about 0.571 g/ml as USDA’s analysed restaurant Chinese fried rice (FDC 167668, 137 g a cup)');
const NOODLE_YIELD_SRC = { cite: 'USDA FoodData Central, SR Legacy: Pasta, dry, unenriched (FDC 168927), 9.9% water; Pasta, cooked, unenriched, without added salt (FDC 168928), 62.1% water' };
const CHILLI_SAUCE_SRC = { cite: "Open Food Facts, Ching's Red Chilli Sauce, 8901595862740: sodium 1.179 g per 100 g (red_chilli_sauce's sodium)", url: 'https://world.openfoodfacts.org/product/8901595862740' };

export const NEW_INGREDIENTS = {
  celery: { fdc: 169988, water: 95.4, rf: 'veg' }, // Celery, raw (Indo-Chinese stir-fries and Schezwan sauce)
  // Indian red chilli sauce (Ching's and the like): USDA never analysed it. Sriracha is the closest analysed bottled
  // chilli sauce (chilli, sugar, garlic, vinegar, salt): 93 kcal and 15.1 g sugar per 100 g, against Ching's Red Chilli
  // Sauce label at 107 kcal and 20 g sugar (Open Food Facts 8901595862740). Sriracha is saltier (2124 mg sodium), so
  // sodium is set from that label (1179 mg). Also stands in for a chilli-garlic sauce and a red chilli paste.
  red_chilli_sauce: {
    fdc: 171186, // Sauce, hot chile, sriracha
    water: 71.8,
    rf: 'none',
    set: { sodium_mg: 1179 },
    proxy: "Sauce, hot chile, sriracha: USDA has no Indian red chilli sauce; sodium from Ching's Red Chilli Sauce label (Open Food Facts 8901595862740)",
  },
  oyster_sauce: { fdc: 174529, water: 80, rf: 'none' }, // Sauce, oyster, ready-to-serve
  chicken_bouillon_powder: { fdc: 171562, water: 2.27, rf: 'none' }, // Soup, chicken broth or bouillon, dry (chicken powder, a crumbled stock cube)
};

export const DISHES = [
  {
    id: 'veg-hakka-noodles',
    name: 'Veg hakka noodles',
    aliases: [
      'veg hakka noodles', 'vegetable hakka noodles', 'veg hakka noodle', 'hakka noodles', 'hakka noodle', 'veg noodles',
      'vegetable noodles', 'veg chowmein', 'veg chow mein', 'vegetable chow mein', 'vegetable chowmein', 'chowmein',
      'chow mein', 'वेज हक्का नूडल्स', 'हक्का नूडल्स', 'वेज नूडल्स', 'वेज चाउमीन', 'चाउमीन', 'chinese noodles',
    ],
    group: 'Indo-Chinese',
    processing: 'processed', // the noodles are a bought dry pasta
    refined_carbs: true,
    // Per 200 g dry noodles. Indian Healthy Recipes (A) cooks 150 g, scaled ×4/3; Veg Recipes of India (B) cooks 200 g,
    // not scaled. Vegetables: A weighs onion 50 g, carrot 50 g, capsicum 80 g and cabbage 60 g, and counts 2–3 spring
    // onions (USDA medium, 15 g each) and 6 French beans (33 g). B counts 3–4 small spring onions (USDA small, 5 g each),
    // 8–10 French beans (49.5 g), 4–5 button mushrooms (USDA medium, 18 g each: 81 g), a small-to-medium carrot (55.5 g)
    // and capsicum (96.5 g), and ½ cup chopped cabbage (44.5 g). Garlic 1 tbsp (A, 8.4 g) and 1½ tsp (B, 4.2 g). A alone,
    // at half: ½ tbsp ginger (3 g), the onion and 1 green chilli. B alone, at half: 2–3 dry red chillies (1.25 g), the
    // mushrooms and 1 tsp celery (2.5 g). Soy sauce 1¼ tbsp (A, 20 g) and 1½ tsp (B, 7.95 g); rice vinegar 1 tsp (A,
    // 5 g) and ¼ tsp (B, 1.25 g). Salt and black pepper: A's ¼–½ tsp (2.25 g) and ¼ tsp (0.575 g); B says "as required",
    // so A's are used for both (assumed). Left out: A's optional hot sauce and chilli oil (listed apart as optional), and B's
    // spring-onion greens for garnish.
    batch: [
      ['noodles_wheat', 200], ['cabbage', 62.25], ['carrot', 61.08], ['bell_pepper', 101.58], ['green_beans', 46.75],
      ['mushroom', 40.5], ['onion', 33.33], ['spring_onion', 33.75], ['garlic', 7.7], ['ginger', 2], ['green_chilli', 2.67],
      ['celery', 1.25], ['red_chilli_dried', 0.63], ['soy_sauce', 17.31], ['vinegar', 3.96], ['black_pepper', 0.77],
      ['salt', 3],
    ],
    cook: { veg: 'veg_stirfry', grain: 'flour_boiled' },
    // Oil: A 2¼ tbsp, ¼ tbsp of it tossed on the drained noodles (30.6 g; 40.8 g per 200 g noodles); B 1½ tsp toasted
    // sesame oil tossed on the noodles plus 2 tbsp sunflower oil for the wok (33.95 g); the mean, 37.4 g.
    fat: { type: 'sunflower_oil', g: 37.4, heavy_factor: 2 },
    yield: {
      factors: {
        noodles_wheat: 2.258, cabbage: 0.93, carrot: 0.96, bell_pepper: 0.74, green_beans: 0.93, mushroom: 0.82,
        onion: 0.83, spring_onion: 0.83, garlic: 0.83, ginger: 0.83, green_chilli: 0.83, celery: 0.83,
      },
      water_g: 275.4,
      how: 'The dry noodles take up water as they boil to USDA’s cooked pasta (9.9% to 62.1% water: 2.377× their dry weight, the 275.4 g of water given) and lose 5% in the wok (FSANZ AUSNUT, previously cooked noodles, heated): 2.258×. Cabbage keeps 0.93, carrot 0.96, capsicum 0.74, French beans 0.93 and mushrooms 0.82 (Bognár 2002, each stewed); onion, spring onion, garlic, ginger, green chilli and celery, fried first, 0.83 (Bognár 2002, onion, transparent, roasted); sauces, spices and salt keep theirs.',
    },
    servings: [
      NOODLE_KATORI,
      { unit: 'plate', label: '1 plate', share: 75 / 200, source: 'Indian Healthy Recipes: 2 servings from 150 g dry noodles' },
    ],
    estimated: 'Hakka noodles are counted as USDA’s dry unenriched pasta (wheat flour and water), the closest analysed dry noodle.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Hakka noodles recipe', url: 'https://www.indianhealthyrecipes.com/hakka-noodles-recipe/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Hakka noodles recipe (vegetable hakka noodles)', url: 'https://www.vegrecipesofindia.com/vegetable-hakka-noodles-recipe/' },
      NOODLE_YIELD_SRC,
      { cite: `${FSANZ}: previously cooked noodles, including Asian style, heated, −5%` },
      { cite: `${BOGNAR}: white cabbage, carrot, paprika, green beans and mushroom, stewed; onion, transparent, roasted` },
    ],
  },

  {
    id: 'veg-fried-rice',
    name: 'Veg fried rice',
    aliases: [
      'veg fried rice', 'vegetable fried rice', 'fried rice', 'veg fry rice', 'veg chinese fried rice',
      'chinese veg fried rice', 'vegetable fry rice', 'वेज फ्राइड राइस', 'फ्राइड राइस', 'वेज फ्राइड चावल',
    ],
    group: 'Indo-Chinese',
    processing: 'whole',
    refined_carbs: true,
    // Per 200 g raw rice. Indian Healthy Recipes (A) cooks 1 cup, no weight given, so USDA's 185 g a level cup (SR Legacy
    // 169756), scaled ×1.081; Veg Recipes of India (B) weighs its cup at 190–200 g (195 g), scaled ×1.026. Vegetables, by
    // the cup (USDA chopped weights): carrots ¼–½ cup (A, 48 g) and ¼ cup (B, 32 g); capsicum ¼ cup in both (37.25 g);
    // French beans ¼ cup in both (25 g); spring onions ¼ cup (A, 25 g) and ¼ cup whites plus 2 tbsp greens (B, 37 g);
    // cabbage ¼ cup (A, 22.25 g) and ¼–½ cup (B, 33.4 g). Garlic 1 tbsp (A, 8.4 g) and ¾–1 tsp (B, 2.45 g). A alone, at
    // half: 1 green chilli (optional, part of the dish). B alone, at half: ½ tsp ginger (1 g), 1 cup chopped button
    // mushrooms (70 g) and 1 tbsp celery (7.5 g). Soy sauce 1 tbsp (A, 16 g) and ½ tbsp (B, 8 g); vinegar 1 tsp in both
    // (5 g); black pepper ½ tsp, coarsely crushed in A (1.45 g, whole) and ground in B (1.15 g). Salt: A uses ¼ tsp
    // (1.5 g); B says "as required", so A's is used for both (assumed). Left out: B's star anise (one, under 1 g) and the salt and
    // drops of oil in B's rice water, which drains away.
    batch: [
      ['rice_cooked', 200], ['carrot', 42.36], ['bell_pepper', 39.24], ['green_beans', 26.33], ['cabbage', 29.14],
      ['mushroom', 35.9], ['spring_onion', 32.49], ['garlic', 5.8], ['ginger', 0.51], ['green_chilli', 2.16],
      ['celery', 3.85], ['soy_sauce', 12.75], ['vinegar', 5.27], ['black_pepper', 1.37], ['salt', 1.62],
    ],
    cook: { veg: 'veg_stirfry' },
    // Oil: 2 tbsp (A, 27.2 g; 29.4 g per 200 g rice) and 3 tbsp (B, 40.8 g; 41.85 g per 200 g rice); the mean, 35.6 g.
    fat: { type: 'sunflower_oil', g: 35.6, heavy_factor: 2 },
    yield: {
      factors: {
        rice_cooked: 1, cabbage: 0.93, carrot: 0.96, bell_pepper: 0.74, green_beans: 0.93, mushroom: 0.82,
        spring_onion: 0.83, garlic: 0.83, ginger: 0.83, green_chilli: 0.83, celery: 0.83,
      },
      water_g: 0,
      how: 'The rice counts at USDA’s cooked weight (100 g raw to about 281 g by energy): both recipes boil it in plenty of water and drain it (Bognár 2002, long-grain polished rice boiled, 2.98) and then stir-fry it, taken to lose 5% as FSANZ gives for previously cooked pasta and noodles, heated (assumed for rice): 2.83, within 1% of USDA’s. Cabbage keeps 0.93, carrot 0.96, capsicum 0.74, French beans 0.93 and mushrooms 0.82 (Bognár 2002, each stewed); spring onion, garlic, ginger, chilli and celery, fried first, 0.83 (Bognár 2002, onion, transparent, roasted); sauces, pepper and salt keep theirs. The drained rice water never reaches the plate.',
    },
    servings: [
      RICE_KATORI,
      { unit: 'plate', label: '1 plate', share: 92.5 / 200, source: 'Indian Healthy Recipes: 2 servings from 1 cup (185 g) of rice' },
    ],
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Veg fried rice recipe (vegetable fried rice)', url: 'https://www.indianhealthyrecipes.com/vegetable-fried-rice-indian-style/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Veg fried rice recipe', url: 'https://www.vegrecipesofindia.com/veg-fried-rice-recipe/' },
      { cite: `${BOGNAR}: rice, long corn, polished, boiled; white cabbage, carrot, paprika, green beans and mushroom, stewed; onion, transparent, roasted` },
      { cite: `${FSANZ}: previously cooked pasta, heated, −5%; previously cooked noodles, heated, −5%` },
    ],
  },

  {
    id: 'chicken-hakka-noodles',
    name: 'Chicken hakka noodles',
    aliases: [
      'chicken hakka noodles', 'chicken hakka noodle', 'chicken noodles', 'chicken chowmein', 'chicken chow mein',
      'चिकन हक्का नूडल्स', 'चिकन नूडल्स', 'चिकन चाउमीन',
    ],
    group: 'Indo-Chinese',
    processing: 'processed', // the noodles are a bought dry pasta
    refined_carbs: true,
    // Per 200 g dry noodles. Whisk Affair (A) cooks 200 g egg noodles with 300 g boneless chicken breast, not scaled;
    // Indian Healthy Recipes (B) cooks 150 g noodles with 200 g boneless chicken (breast, assumed), ×4/3. Chicken marinade: A ¼ tsp
    // salt, ¼ tsp pepper, 1 tsp soy sauce, 1 tsp vinegar and ¼ tsp baking soda (1.15 g, USDA 4.6 g a tsp); B ⅛ tsp salt,
    // ¼ tsp pepper and 1 tsp soy sauce. Wok: garlic 1 tbsp (A, 8.4 g) and 2 cloves (B, 6 g); spring onion 4 tbsp (A,
    // 24 g, the garnish left out) and 2 tbsp whites plus ¼ cup greens (B, 37 g); cabbage 1 cup shredded (A, 70 g) and ¼
    // cup (B, 17.5 g); carrots 1 cup julienned (A, 122 g) and ¼ cup (B, 30.5 g); capsicum 1 cup sliced (A, 92 g) and ¼
    // cup (B, 23 g). A alone, at half: 1 tbsp ginger (6 g) and the vinegar (2 tsp in all). Sauces: soy sauce 3 tsp (A,
    // 15.9 g) and 1 tsp plus 1 tbsp (B, 21.3 g); chilli sauce 1 tsp (A, hot or red chilli sauce, 6.5 g) and 1½ tbsp (B,
    // 29.25 g), as `red_chilli_sauce`. Salt in the wok: A ½ tsp; B "if needed", so A's ½ tsp (scaled to B's noodles) is
    // used (assumed). Left out: B's five-spice or garam masala (½–1 tsp, no USDA entry), and the salt and oil in both recipes'
    // noodle water, which drains away.
    batch: [
      ['noodles_wheat', 200], ['chicken_breast', 283.33], ['cabbage', 46.67], ['carrot', 81.33], ['bell_pepper', 61.33],
      ['spring_onion', 36.67], ['garlic', 8.2], ['ginger', 3], ['soy_sauce', 22.15], ['vinegar', 5],
      ['red_chilli_sauce', 22.75], ['black_pepper', 0.96], ['baking_soda', 0.57], ['salt', 4.25],
    ],
    cook: { veg: 'veg_stirfry', grain: 'flour_boiled', poultry: 'poultry_braised' },
    // Oil: A 2 tsp tossed on the drained noodles plus 2 tbsp for the wok (36.2 g); B 1–2 tsp to coat the noodles plus
    // 2 tbsp sesame or any oil (33.95 g; 45.27 g per 200 g noodles); the mean, 40.7 g.
    fat: { type: 'sunflower_oil', g: 40.7, heavy_factor: 2 },
    yield: {
      factors: {
        noodles_wheat: 2.258, chicken_breast: 0.8, cabbage: 0.93, carrot: 0.96, bell_pepper: 0.74,
        spring_onion: 0.83, garlic: 0.83, ginger: 0.83,
      },
      water_g: 275.4,
      how: 'The dry noodles take up water as they boil to USDA’s cooked pasta (9.9% to 62.1% water: 2.377× their dry weight, the 275.4 g of water given) and lose 5% in the wok (FSANZ AUSNUT, previously cooked noodles, heated): 2.258×. The chicken strips keep 0.80 (Bognár 2002, escallop of chicken breast, pan fried). Cabbage keeps 0.93, carrot 0.96 and capsicum 0.74 (Bognár 2002, each stewed); spring onion, garlic and ginger, fried first, 0.83 (Bognár 2002, onion, transparent, roasted); sauces, spices and salt keep theirs.',
    },
    servings: [
      NOODLE_KATORI,
      { unit: 'plate', label: '1 plate', share: 75 / 200, source: 'Indian Healthy Recipes: 2 servings from 150 g dry noodles' },
    ],
    estimated: 'The noodles (egg noodles in one recipe) are counted as USDA’s dry unenriched pasta; the red chilli sauce is counted as USDA’s sriracha with a Ching’s Red Chilli Sauce label’s sodium.',
    sources: [
      { cite: 'Whisk Affair (Neha Mathur), Chicken hakka noodles recipe', url: 'https://www.whiskaffair.com/chicken-hakka-noodles-recipe/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Chicken noodles recipe', url: 'https://www.indianhealthyrecipes.com/chicken-noodles-recipe/' },
      NOODLE_YIELD_SRC,
      CHILLI_SAUCE_SRC,
      { cite: `${FSANZ}: previously cooked noodles, including Asian style, heated, −5%` },
      { cite: `${BOGNAR}: escallop of chicken breast, pan fried; white cabbage, carrot and paprika, stewed; onion, transparent, roasted` },
    ],
  },

  {
    id: 'chicken-fried-rice',
    name: 'Chicken fried rice',
    aliases: [
      'chicken fried rice', 'chicken fry rice', 'chicken chinese fried rice', 'indo chinese chicken fried rice',
      'चिकन फ्राइड राइस', 'चिकन फ्राइड चावल',
    ],
    group: 'Indo-Chinese',
    processing: 'whole',
    refined_carbs: true,
    // Per 200 g raw rice. Tea for Turmeric (A) weighs 235 g raw basmati, scaled ×0.851. Fun Food Frolic (B) uses 2½ cups
    // cooked rice: USDA's 158 g a cup is 395 g cooked, back to raw with USDA's waters (68.4% cooked, 11.6% raw) 141.2 g,
    // scaled ×1.416. Chicken: A 170 g breast, B 200 g boneless breast or thigh (counted as breast, assumed). Eggs: A 1, B 2 (USDA
    // large, 50 g). Sauces: A 1½–2 tsp oyster sauce (10.5 g), 1 tsp chilli garlic sauce (6.5 g), ½ + 1 tsp soy sauce
    // (7.95 g) and 1 tsp chicken powder (3 g, its own weight); B ¼ cup light soy sauce (63.75 g, USDA 255 g a cup), 2 tbsp
    // vinegar (29.8 g) and 1 tbsp red chilli paste (19.5 g). Both chilli sauces are `red_chilli_sauce`. Garlic 4 cloves
    // (A, 12 g) and 2 tbsp (B, 16.8 g); ginger ½ inch (A, 3 g) and 2 tbsp (B, 12 g); spring onions 25 g in A (its own
    // weight) and ¼ cup (B, 25 g). Vegetables, A by its own weights: cabbage 90 g, frozen peas 65 g (counted as raw peas),
    // carrot 70 g; B: ½ cup chopped onion (80 g), 1 tbsp celery (7.5 g) and 1 cup mixed capsicum, beans and carrot, taken
    // as a third of a cup of each (assumed: 49.7 g, 33.3 g and 42.7 g). Red chilli flakes 1 tsp (B, counted as chilli
    // powder, 1.8 g). Salt: A ⅛ + ¼ tsp (2.25 g), B 1½ tsp (9 g). Pepper: A ⅛ + ½ tsp black and ¼ tsp white (counted as
    // black, 2.01 g), B 1½ tsp (3.45 g). Left out: the salt, oil and vinegar in A's rice water, which drains away.
    batch: [
      ['rice_cooked', 200], ['chicken_breast', 213.98], ['egg', 92.1], ['cabbage', 38.3], ['peas', 27.66], ['carrot', 60],
      ['onion', 56.66], ['bell_pepper', 35.17], ['green_beans', 23.61], ['spring_onion', 28.34], ['garlic', 17],
      ['ginger', 9.78], ['celery', 5.31], ['soy_sauce', 48.53], ['oyster_sauce', 4.47], ['red_chilli_sauce', 16.58],
      ['vinegar', 21.1], ['chicken_bouillon_powder', 1.28], ['chilli_powder', 1.27], ['black_pepper', 3.3], ['salt', 7.33],
    ],
    cook: { veg: 'veg_stirfry', poultry: 'poultry_braised', egg: 'egg_scrambled' },
    // Oil: A 3 tbsp + 1 tsp for the wok and ¼ tsp sesame oil in the sauce (46.4 g; 39.5 g per 200 g rice); B 2 tbsp
    // refined oil for the eggs and 4 tbsp sesame or vegetable oil for the stir-fry, all of it staying in the dish (81.6 g;
    // 115.6 g per 200 g rice); the mean, 77.5 g.
    fat: { type: 'sunflower_oil', g: 77.5, heavy_factor: 2 },
    yield: {
      factors: {
        rice_cooked: 1, chicken_breast: 0.8, egg: 0.91, cabbage: 0.93, peas: 0.92, carrot: 0.96, bell_pepper: 0.74,
        green_beans: 0.93, onion: 0.83, spring_onion: 0.83, garlic: 0.83, ginger: 0.83, celery: 0.83,
      },
      water_g: 0,
      how: 'The rice counts at USDA’s cooked weight (100 g raw to about 281 g by energy): Tea for Turmeric boils it in plenty of water and drains it (its own 235 g raw to 710 g, 3.02; Bognár 2002, long-grain polished rice boiled, 2.98) and Fun Food Frolic starts from cooked rice; stir-frying it is taken to lose 5% as FSANZ gives for previously cooked pasta and noodles, heated (assumed for rice): 2.83, within 1% of USDA’s. The chicken keeps 0.80 (Bognár 2002, escallop of chicken breast, pan fried) and the egg 0.91 (Bognár 2002, scrambled eggs). Cabbage keeps 0.93, peas 0.92, carrot 0.96, capsicum 0.74 and beans 0.93 (Bognár 2002, each stewed); onion, spring onion, garlic, ginger and celery, fried first, 0.83 (Bognár 2002, onion, transparent, roasted); sauces, spices and salt keep theirs.',
    },
    servings: [
      RICE_KATORI,
      { unit: 'plate', label: '1 plate', share: 58.75 / 200, source: 'Tea for Turmeric: 4 servings from 235 g raw rice' },
    ],
    estimated: 'The red chilli sauce (a chilli garlic sauce in one recipe, a red chilli paste in the other) is counted as USDA’s sriracha with a Ching’s Red Chilli Sauce label’s sodium; the chicken powder as USDA’s dry chicken bouillon. The two recipes are about 3× apart in oil (40 g and 116 g per 200 g of raw rice, all kept in the wok), so normal, their mean, is uncertain.',
    sources: [
      { cite: 'Tea for Turmeric (Izzah Cheema), Indo Chinese fried rice (basmati fried rice, with chicken)', url: 'https://www.teaforturmeric.com/indo-chinese-fried-rice/' },
      { cite: 'Fun Food Frolic (Hina Gujral), Chicken fried rice recipe', url: 'https://www.funfoodfrolic.com/chicken-fried-rice/' },
      { cite: 'USDA FoodData Central, SR Legacy: Rice, white, long-grain, regular, raw (FDC 169756), 11.6% water; cooked (FDC 169757), 68.4% water, 158 g a cup' },
      CHILLI_SAUCE_SRC,
      { cite: `${BOGNAR}: rice, long corn, polished, boiled; escallop of chicken breast, pan fried; scrambled eggs; white cabbage, green peas, carrot, paprika and green beans, stewed; onion, transparent, roasted` },
      { cite: `${FSANZ}: previously cooked pasta, heated, −5%; previously cooked noodles, heated, −5%` },
    ],
  },

  {
    id: 'schezwan-fried-rice',
    name: 'Schezwan fried rice',
    aliases: [
      'schezwan fried rice', 'szechuan fried rice', 'sichuan fried rice', 'schezwan rice', 'shezwan fried rice',
      'schezuan fried rice', 'veg schezwan fried rice', 'schezwan veg fried rice', 'शेज़वान फ्राइड राइस',
      'शेजवान फ्राइड राइस', 'शेजवान राइस',
    ],
    group: 'Indo-Chinese',
    processing: 'whole',
    refined_carbs: true,
    // Per 200 g raw rice. Indian Healthy Recipes (A) cooks 1½ cups, no weight given, so USDA's 185 g a cup (277.5 g),
    // scaled ×0.721, and makes its Schezwan sauce in the pan. Veg Recipes of India (B) weighs 200 g, not scaled, and adds
    // 2 tbsp ready Schezwan sauce, which it doesn't break down: it is built from Indian Healthy Recipes' own Schezwan
    // sauce, which yields 180 ml, so 2 tbsp (30 ml) is a sixth of each of its ingredients: 25–28 dried red chillies
    // (USDA 0.5 g each), ¼ cup oil, 2 tbsp garlic, 1 tbsp ginger, 3 tbsp onion (30 g, USDA 10 g a tbsp), ¼ cup celery
    // (25.25 g, USDA 101 g a cup), 1–1½ tbsp sugar, ¾–1 tsp salt, ¾–1 tbsp each of soy sauce and vinegar, ¼ tsp pepper
    // and 2 tbsp ketchup. Vegetables, A by the cup where it gives both cups and pieces (USDA chopped weights): spring
    // onions ¼ cup (25 g), carrots ¾ cup (96 g), French beans ¾ cup (75 g), capsicum ¾ cup (111.75 g), 1 medium onion
    // (110 g), 2 tbsp celery (15 g); B: 1–2 spring onions (USDA medium, 22.5 g), 1 tsp celery, 7–8 French beans (41.25 g),
    // ⅓–½ cup carrots (53.3 g), ⅓ cup capsicum (49.7 g), and, B alone at half, ½ cup cabbage (44.5 g) and 1 cup button
    // mushrooms (70 g). Garlic 1 tbsp (A, 8.4 g) and ½ tsp (B, 1.4 g); ginger ½ tbsp (A, 3 g). A's sauce: soy sauce 1½
    // tbsp (24 g), ketchup 1 tbsp (17 g), vinegar ½–¾ tbsp (9.3 g), red chilli powder ¾–1 tbsp (4.64 g), sugar ½ tbsp
    // (6.3 g), salt ½–¾ tsp (3.75 g), and ½ tsp black pepper, A's own stand-in for its Sichuan peppercorns. B adds ¼ tsp
    // pepper and ½ tsp vinegar; for its "salt as required" A's salt is used (assumed: 2.7 g per 200 g rice) besides the sauce's.
    // Left out: the Sichuan peppercorns (under 1 g; A's black pepper stands in), the salt and oil in B's rice water,
    // which drains away, B's 1–2 tbsp spring-onion greens for garnish, and the water the sauces are cooked in, which
    // boils off.
    batch: [
      ['rice_cooked', 200], ['carrot', 61.26], ['bell_pepper', 65.1], ['green_beans', 47.65], ['cabbage', 22.25],
      ['mushroom', 35], ['onion', 42.14], ['spring_onion', 20.26], ['garlic', 5.13], ['ginger', 1.58], ['celery', 8.76],
      ['red_chilli_dried', 1.1], ['chilli_powder', 1.67], ['soy_sauce', 9.82], ['tomato_ketchup', 8.96],
      ['vinegar', 5.69], ['sugar', 3.58], ['black_pepper', 0.75], ['salt', 3.14],
    ],
    cook: { veg: 'veg_stirfry' },
    // Oil: A 1½ tbsp for the vegetables and 1½ tbsp for the sauce (40.8 g; 29.4 g per 200 g rice); B 2 tbsp toasted
    // sesame or neutral oil (27.2 g) plus a sixth of the sauce's ¼ cup (9.07 g): 36.3 g; the mean, 32.8 g.
    fat: { type: 'sunflower_oil', g: 32.8, heavy_factor: 2 },
    yield: {
      factors: {
        rice_cooked: 1, carrot: 0.96, bell_pepper: 0.74, green_beans: 0.93, cabbage: 0.93, mushroom: 0.82,
        onion: 0.83, spring_onion: 0.83, garlic: 0.83, ginger: 0.83, celery: 0.83,
      },
      water_g: 0,
      how: 'The rice counts at USDA’s cooked weight (100 g raw to about 281 g by energy): both recipes boil it in plenty of water and drain it (Bognár 2002, long-grain polished rice boiled, 2.98) and then stir-fry it, taken to lose 5% as FSANZ gives for previously cooked pasta and noodles, heated (assumed for rice): 2.83, within 1% of USDA’s. Carrot keeps 0.96, capsicum 0.74, French beans and cabbage 0.93 and mushrooms 0.82 (Bognár 2002, each stewed); onion, spring onion, garlic, ginger and celery, fried first, 0.83 (Bognár 2002, onion, transparent, roasted); sauces, spices and salt keep theirs, the sauce water boiling off.',
    },
    servings: [
      RICE_KATORI,
      { unit: 'plate', label: '1 plate', share: 92.5 / 200, source: 'Indian Healthy Recipes: 3 servings from 1½ cups (277.5 g) of rice' },
    ],
    estimated: 'The ready Schezwan sauce in one recipe is counted as a sixth of Indian Healthy Recipes’ own Schezwan sauce (180 ml from its listed ingredients).',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Schezwan fried rice recipe', url: 'https://www.indianhealthyrecipes.com/schezwan-fried-rice-recipe/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Schezwan fried rice (veg schezwan fried rice)', url: 'https://www.vegrecipesofindia.com/veg-schezwan-fried-rice-recipe/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Schezwan sauce recipe: 180 ml (its ingredients build the second recipe’s 2 tbsp)', url: 'https://www.indianhealthyrecipes.com/schezwan-sauce-recipe/' },
      { cite: `${BOGNAR}: rice, long corn, polished, boiled; carrot, paprika, green beans, white cabbage and mushroom, stewed; onion, transparent, roasted` },
      { cite: `${FSANZ}: previously cooked pasta, heated, −5%; previously cooked noodles, heated, −5%` },
    ],
  },
];
