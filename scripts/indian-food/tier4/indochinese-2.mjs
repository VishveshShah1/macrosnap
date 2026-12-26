// Tier 4, everything else: Indo-Chinese chilli paneer and the soups (hot and sour, manchow, sweet corn, thukpa). Read
// by scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier4/indochinese-2.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g a tablespoon and 4.5 g a teaspoon; salt 6 g a teaspoon; sugar 4.2 g a teaspoon; chilli powder 1.8 g
// and turmeric 3.0 g a teaspoon; cumin 2.1 g a teaspoon, taken for ground cumin too; onion 110 g medium; an Indian green
// chilli about 4 g; cups of 240 ml). Other USDA SR Legacy measures, each looked up with usda-measures.mjs: soy sauce 16 g
// a tbsp and 5.3 g a tsp (174277); distilled vinegar 14.9 g a tbsp and 5 g a tsp (172237; rice and apple cider vinegar
// are counted as it); ketchup 17 g a tbsp (168556); sriracha 6.5 g a tsp (171186; a tbsp taken as 3 tsp, 19.5 g);
// cornstarch 128 g a cup, 8 g a tbsp, 2.67 g a tsp (169698); all-purpose flour 125 g a cup, 7.81 g a tbsp (169761);
// black pepper 2.3 g a tsp ground, 2.9 g whole (taken for crushed) (170931); garlic 2.8 g and ginger 2 g a tsp (169230,
// 169231; 8.4 g and 6 g a tbsp; ginger or garlic paste counted as the root by volume); chopped onion 160 g a cup (170000);
// spring onions 6 g a tbsp chopped, 100 g a cup, 15 g a medium one (170005); green capsicum 149 g a cup chopped, 92 g
// sliced, 119 g a medium one (170427), and red capsicum the same (170108); cabbage 70 g a cup shredded, 89 g chopped
// (169975); carrot 128 g a cup chopped, 110 g grated, 122 g sliced, 61 g a medium one (170393); green beans 100 g a cup
// of pieces (169961); white mushrooms 70 g a cup sliced, 18 g a medium one (169251); celery 7.5 g a tbsp (169988); raw
// sweet corn 145 g a cup (169998) and canned drained kernels 164 g a cup (169214); raw peas 145 g a cup (170419);
// chopped green chilli 3.1 g a tsp (75 g per ½ cup, as tier 2's nonveg file takes it); coriander leaves 1 g a tbsp
// (4 g per ¼ cup, 169997). Ginger "1 inch" is 6 g (assumed, as tiers 1 and 2 do). A piece the recipe doesn't weigh is
// USDA's size (piece size assumed); a range counts at its middle.
//
// Oil: every recipe here says "oil", "vegetable refined oil", "any oil" or "sesame oil or any other oil", so the fat is
// `sunflower_oil`, the refined oil both recipes of each pair allow (tier 4; assumed). Heavy is ×2 (assumed): no published
// restaurant figure was found for these dishes. USDA's analysed US Chinese-restaurant hot and sour soup (FDC 174808,
// 1.21 g fat per 100 g) is below the home soups' normal level, so it can't set a heavier one.
//
// Water and stock: recipes that offer "water or vegetable stock" (and Fun Food Frolic's homemade stock) are counted as
// water: a strained vegetable stock carries little but flavour, and no recipe here weighs what goes into its stock
// (assumed). Water is never an ingredient; it goes in `yield.water_g`, slurry water included.
//
// Shared keys: `celery` and `red_chilli_sauce` come from tier4/indochinese-1.mjs's NEW_INGREDIENTS (red chilli sauce is
// USDA sriracha with the sodium of Ching's Red Chilli Sauce label; it also stands in here for "chilli sauce" and a
// bottled hot sauce). This file adds red capsicum and canned corn below.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

const BOGNAR = 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03)';
const PANEER_NOTE =
  'Paneer is counted as USDA queso fresco (USDA never analysed paneer; queso fresco is the closest fresh cheese on water, protein and fat) with the sodium of a paneer label, so its vitamins and minerals are a cheese’s, not paneer’s own, and its amino acids show as not measured.';
// A cornstarch-thickened soup weighs about what USDA's analysed restaurant hot and sour soup does.
const SOUP_DENSITY = 'about 0.97 g/ml, as USDA’s analysed Chinese-restaurant hot and sour soup (FDC 174808, 233 g a cup)';
const SOUP_CUP = { unit: 'bowl', label: '1 soup bowl (1 cup, 240 ml)', g: 233, source: 'USDA SR Legacy 174808 Soup, hot and sour, Chinese restaurant: 1 cup = 233 g' };

export const NEW_INGREDIENTS = {
  // Copied exactly from indochinese-1.mjs, so this file loads on its own.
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
  bell_pepper_red: { fdc: 170108, water: 92.2, rf: 'veg' }, // Peppers, sweet, red, raw (red, yellow and orange capsicum)
  corn_canned_drained: { fdc: 169214, water: 81.4, rf: 'none' }, // Corn, sweet, yellow, canned, whole kernel, drained solids (already cooked)
};

export const DISHES = [
  {
    id: 'chilli-paneer',
    name: 'Chilli paneer',
    aliases: [
      'chili paneer', 'chilly paneer', 'paneer chilli', 'paneer chili', 'paneer chilly', 'chilli paneer dry',
      'dry chilli paneer', 'indo chinese chilli paneer', 'restaurant style chilli paneer', 'चिली पनीर', 'पनीर चिली',
    ],
    group: 'Indo-Chinese',
    processing: 'processed', // the paneer is fried in a maida and cornflour batter
    refined_carbs: true, // maida, cornstarch and sugar are about half the carbohydrate, the ketchup's and sauce's sugars most of the rest
    // Per 200 g paneer. Both recipes coat paneer cubes in a cornflour and maida batter and pan-fry them in a few
    // spoons of oil (neither deep-fries), then stir-fry capsicum and onion with bottled sauces. Spice Up the Curry (A)
    // uses 200 g paneer, ×1; Veg Recipes of India (B) 200–250 g, taken as 225 g, ×0.8889.
    // Batter: A 2 tbsp maida (15.6 g), 1 tbsp cornflour (8 g), ¼ tsp pepper and 1 tsp soy sauce; B 3 tbsp maida
    // (23.4 g), 2 tbsp cornstarch (16 g), ½ tsp each of ginger and garlic paste, ¼ tsp crushed pepper and ¼ tsp Kashmiri
    // chilli powder (B's steps put 2 tsp of chopped ginger and garlic in the batter, but its ingredient list gives the
    // ½ tsp pastes and keeps the chopped ones for the sauce; the list is used).
    // Sauce: garlic and ginger 2 tsp each chopped in both; green chillies 2 (A) and 2–3 (B, 2.5); onion ½ cup in big
    // chunks (A, taken at USDA's chopped cup, 80 g; only in A, so at half, 40 g); spring onions ⅓ cup chopped plus 2–3 tbsp
    // greens stirred in (B, 33.3 + 15 g, ×0.8889 = 43.0 g; only in B, so at half, 21.5 g); capsicum ½ cup in chunks (A, chopped cup, 74.5 g) and ½ cup sliced (B, 46 g); soy sauce 1 tbsp (A)
    // and 2 tsp (B); chilli sauce 1 tbsp (A, 19.5 g) and red chilli sauce 1 tsp (B, 6.5 g); vinegar 1 tsp (A) and ¼–½ tsp
    // (B, 0.375 tsp; optional, but part of the dish); black pepper ¼ tsp in both; only in A, at half: 2½ tbsp ketchup
    // (42.5 g); only in B, at half: ½ tsp Kashmiri chilli powder, ½–1 tsp sugar (0.75 tsp) and 1 tbsp cornstarch for the
    // sauce. Salt: both say "to taste" or "as required", so salt is assumed at about 1% of the cooked weight (4.9 g).
    batch: [
      ['paneer', 200], ['maida', 18.23], ['cornstarch', 14.67], ['bell_pepper', 57.69], ['onion', 40],
      ['spring_onion', 21.48], ['green_chilli', 8.44], ['garlic', 5.91], ['ginger', 4.22], ['soy_sauce', 15.36],
      ['tomato_ketchup', 21.25], ['red_chilli_sauce', 12.64], ['vinegar', 3.33], ['sugar', 1.4], ['black_pepper', 1.15],
      ['chilli_powder', 0.6], ['salt', 4.9],
    ],
    cook: { veg: 'veg_stirfry', bread: 'flour_sauteed', flour: 'flour_sauteed' },
    rf: { paneer: 'cheese_cooked' },
    // Oil: A 1–2 tbsp to pan-fry the paneer (1.5 tbsp, 20.4 g) plus 1 tbsp for the sauce, 34.0 g; B 3 tbsp (40.8 g) to
    // pan-fry, the sauce cooked in what is left in the pan (×0.8889 = 36.3 g); mean 35.1 g. Heavy ×2 (assumed): the
    // restaurant dish is usually deep-fried, and no measured restaurant figure was found.
    fat: { type: 'sunflower_oil', g: 35.1, heavy_factor: 2 },
    yield: {
      water_g: 128.1,
      loss_pct: 18,
      how: 'Everything plus the water (A: 3 tbsp in the batter, 45 g; B: ¼ cup in the batter, ½–⅔ cup for the sauce and 2–3 tbsp for the slurry, 237.5 g, ×0.8889 = 211.1 g; mean 128.1 g), less 18% (assumed): the batter water (mean 49.2 g) is taken to fry off as the coating crisps, and the rest loses 10% in the stir-fry and short simmer (assumed, as the first ten take a short simmer); 49.2 g + 10% of the remaining 510 g is 18% of the 559 g that went in.',
    },
    servings: [
      { unit: 'serving', label: '1 serving (a third of the batch)', share: 1 / 3, source: 'Spice Up the Curry: 200 g paneer serves 3 (Veg Recipes of India: 200–250 g serves 3)' },
      katori(170, 'about 0.85 g/ml, judged as for kadai paneer: paneer cubes, capsicum and onion in a thick sauce'),
    ],
    estimated: `${PANEER_NOTE} Neither recipe measures its salt, so the 4.9 g (1% of the cooked weight, assumed) gives about 60% of the sodium.`,
    sources: [
      { cite: 'Spice Up the Curry (Kanan Patel), Chilli paneer dry', url: 'https://www.spiceupthecurry.com/chilli-paneer-dry-recipe/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Chilli paneer (restaurant style)', url: 'https://www.vegrecipesofindia.com/chilli-paneer-restaurant-style-recipe/' },
    ],
  },

  {
    id: 'hot-and-sour-soup',
    name: 'Hot and sour soup',
    aliases: [
      'hot n sour soup', 'hot & sour soup', 'hot and sour', 'veg hot and sour soup', 'vegetable hot and sour soup',
      'hot and sour vegetable soup', 'indo chinese hot and sour soup', 'हॉट एंड सॉर सूप', 'हॉट एंड सोर सूप',
    ],
    group: 'Indo-Chinese',
    processing: 'whole', // the bottled sauces are condiments here, like the ketchup in butter chicken
    refined_carbs: false,
    // A soup has no single main ingredient, so each recipe is scaled on its vegetables (everything but the ginger,
    // garlic and chilli): per 500 g vegetables. Cook with Manali (A) weighs hers: 130 g carrot, 180 g cabbage, 65 g green
    // beans, 60 g green pepper and 60 g red pepper, 495 g, ×1.0101. Veg Recipes of India (B): 1 small carrot (about 50 g,
    // its own figure), ¾ cup sliced mushrooms (52.5 g), ¼ cup shredded cabbage (17.5 g), ¼ cup chopped French beans
    // (25 g), a small onion that it gives as ¼ cup chopped (40 g) and 2 tsp chopped celery (5 g; optional, but part of
    // the soup), 190 g, ×2.6316. Ginger 1½ inch (A, 9 g) and 1 tsp (B); garlic 2½ tsp (A) and 1 tsp (B); 2 green chillies
    // only in A, at half. Soy sauce 2 tbsp (A) and 3 tsp (B); vinegar 1½ tbsp (A) and 2 tsp rice vinegar (B); black
    // pepper ¼–½ tsp (A, ⅜ tsp) and ¾ tsp (B); cornstarch 3 tsp (A) and 4–5 tsp (B, 4½). A's 1 tsp hot sauce is counted as
    // red chilli sauce (6.5 g, at half). Salt: A's 1 tsp; B says "as required", so A's is used for both. Left out:
    // the green onions and coriander leaves both use as a garnish. Red pepper is its own key (A names it).
    batch: [
      ['carrot', 131.45], ['cabbage', 113.94], ['mushroom', 69.08], ['green_beans', 65.72], ['onion', 52.63],
      ['bell_pepper', 30.3], ['bell_pepper_red', 30.3], ['celery', 6.58], ['ginger', 7.18], ['garlic', 7.22],
      ['green_chilli', 4.04], ['soy_sauce', 37.08], ['vinegar', 24.45], ['red_chilli_sauce', 3.28], ['black_pepper', 2.71],
      ['cornstarch', 19.83], ['salt', 6.06],
    ],
    cook: { veg: 'veg_boiled', flour: 'flour_boiled' },
    // Oil: 1½ tbsp (A, 20.4 g, ×1.0101 = 20.6 g) and 1 tbsp (B, 13.6 g, ×2.6316 = 35.8 g); mean 28.2 g.
    fat: { type: 'sunflower_oil', g: 28.2, heavy_factor: 2 },
    yield: {
      water_g: 1539.5,
      loss_pct: 10,
      how: 'Everything plus the water (A: 6 cups, which it gives as about 1.4 L, taken as 1440 g, and 3 tbsp for the slurry, 1485 g, ×1.0101 = 1500 g; B: 2½ cups, 600 g, ×2.6316 = 1578.9 g, its slurry water unmeasured and not counted; mean 1539.5 g), less 10% boiled off (assumed, as the first ten take a short simmer: A boils 5 minutes and 2 more after the slurry, B simmers until it thickens). FSANZ gives a homemade vegetable soup, simmered longer, −19%.',
    },
    servings: [katori(194, SOUP_DENSITY), SOUP_CUP],
    sources: [
      { cite: 'Cook with Manali, Vegetarian hot and sour soup', url: 'https://www.cookwithmanali.com/vegetarian-hot-and-sour-soup/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Hot and sour soup', url: 'https://www.vegrecipesofindia.com/veg-hot-and-sour-soup-recipe/' },
      { cite: 'FSANZ AUSNUT weight-change factors: soup, vegetable-based, including leek, carrots etc., simmered, −19% (for comparison)' },
      { cite: 'USDA SR Legacy 174808 Soup, hot and sour, Chinese restaurant: 233 g a cup, 1.21 g fat per 100 g' },
    ],
  },

  {
    id: 'sweet-corn-soup',
    name: 'Sweet corn soup',
    aliases: [
      'sweetcorn soup', 'veg sweet corn soup', 'vegetable sweet corn soup', 'sweet corn veg soup', 'corn soup',
      'chinese corn soup', 'indo chinese sweet corn soup', 'स्वीट कॉर्न सूप', 'स्वीटकॉर्न सूप',
    ],
    group: 'Indo-Chinese',
    processing: 'whole',
    refined_carbs: false,
    // Per 290 g sweet corn. Both recipes blend part of the corn to a puree, simmer the rest whole with carrot and spring
    // onion, and thicken with cornstarch; neither uses cream-style corn. Indian Healthy Recipes (A): 1½ cups kernels plus
    // ½ cup blended (optional, but part of the soup), 2 cups at USDA's raw 145 g, 290 g, ×1. Cook with Manali (B): 1 cup
    // canned kernels, ½ blended, at USDA's drained canned 164 g a cup, ×1.7683; canned corn is its own key, already cooked.
    // Carrots ¼–⅓ cup chopped (A, 7/24 cup, 37.3 g) and ⅓ cup (B, 42.7 g). Spring onions: 3 sprigs, whites and greens both
    // cooked in (A, USDA medium 15 g each, 45 g); B's 2 stalks go in as whites only, the greens a garnish (the whites
    // taken as half the 30 g, assumed). Garlic ½–¾ tbsp minced (A, ⅝ tbsp, 5.25 g) and 7 g (B, weighed); ginger ½–¾ tbsp
    // (A, optional, ⅝ tbsp, 3.75 g) and 6 g (B, weighed); 1 green chilli in both. Only in A, at half: ¼ cup French beans
    // (25 g). Only in B, at half: ¼ cup frozen peas (counted as raw peas, 36.25 g) and ½–¾ tsp soy sauce (⅝ tsp).
    // Cornstarch 1½ tbsp (A, 12 g) and 4 tsp (B, 10.7 g); sugar ½ tsp (A) and 1 tsp (B); vinegar 1 tsp (A, optional) and
    // 1½ tsp (B); salt ⅓ tsp (A) and about ¾ tsp (B); black pepper ¼ tsp crushed (A, 0.73 g; B says "to taste", so A's
    // is used for both).
    batch: [
      ['corn', 145], ['corn_canned_drained', 145], ['carrot', 56.39], ['spring_onion', 35.76], ['peas', 32.05],
      ['green_beans', 12.5], ['garlic', 8.81], ['ginger', 7.18], ['green_chilli', 5.54], ['cornstarch', 15.43],
      ['sugar', 4.76], ['vinegar', 9.13], ['soy_sauce', 2.93], ['salt', 4.98], ['black_pepper', 0.73],
    ],
    cook: { veg: 'veg_boiled', flour: 'flour_boiled' },
    // Oil: 1 tbsp (A, 13.6 g; "or butter") and 2 tsp (B, 9 g, ×1.7683 = 15.9 g); mean 14.8 g.
    fat: { type: 'sunflower_oil', g: 14.8, heavy_factor: 2 },
    yield: {
      water_g: 1298.8,
      loss_pct: 10,
      how: 'Everything plus the water (A: 3–3½ cups, 780 g, 4 tbsp to blend the corn and 4 tbsp for the slurry, 900 g; B: ½ cup to blend, 3 cups and ½ cup for the slurry, 960 g, ×1.7683 = 1697.6 g; mean 1298.8 g), less 10% boiled off (assumed, as the first ten take a short simmer: A boils 2 minutes and again after the slurry, B cooks the vegetables covered, then simmers 2–3 minutes). FSANZ gives a homemade vegetable soup, simmered longer, −19%.',
    },
    servings: [katori(194, `${SOUP_DENSITY}, the closest analysed cornstarch-thickened soup`), SOUP_CUP],
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Sweet corn soup', url: 'https://www.indianhealthyrecipes.com/sweet-corn-soup-recipe/' },
      { cite: 'Cook with Manali, Sweet corn soup', url: 'https://www.cookwithmanali.com/sweet-corn-soup/' },
      { cite: 'FSANZ AUSNUT weight-change factors: soup, vegetable-based, including leek, carrots etc., simmered, −19% (for comparison)' },
    ],
  },

  {
    id: 'manchow-soup',
    name: 'Manchow soup',
    aliases: [
      'manchow', 'veg manchow soup', 'vegetable manchow soup', 'veg manchow', 'manchao soup', 'manchaw soup',
      'मनचाउ सूप', 'मंचाउ सूप', 'मनचो सूप', 'मंचो सूप',
    ],
    group: 'Indo-Chinese',
    processing: 'whole', // the bottled soy sauce is a condiment here, like the ketchup in butter chicken
    refined_carbs: false,
    // The soup without its crisp fried noodles. Both recipes put deep-fried noodles on top (A optionally, ⅓ cup boiled
    // noodles fried; B ½ cup), and a deep-fried part needs a published fat figure for itself. The nearest is USDA's
    // analysed fried chow mein noodles (SR Legacy 168905, 21.2 g fat per 100 g), canned crisp noodles rather than boiled
    // noodles coated in cornflour and fried at home: a neighbour, not a source. So the noodles are a topping, not in this
    // batch.
    // Per 200 g vegetables (everything but the ginger, garlic and chilli). Veg Recipes of India (A): ¼ cup each of chopped
    // onion (40 g), French beans (25 g), shredded cabbage (17.5 g), grated carrot (27.5 g) and chopped capsicum (37.25 g),
    // ¼–⅓ cup sliced mushrooms (7/24 cup, 20.4 g) and 1 tsp celery (optional), 170.2 g, ×1.1753. Spice Up the Curry (B):
    // 2–3 tbsp spring onion whites (2.5 tbsp, 15 g), 1 tbsp celery, ¼ cup each of chopped cabbage (22.25 g), carrot
    // (32 g), capsicum (37.25 g) and French beans (25 g), 139 g, ×1.4388. Ginger 1 tsp (A) and 1½ tsp (B); garlic the
    // same; chilli ½–1 tsp chopped fresh red chilli (A, ¾ tsp, 2.3 g, counted as green chilli) and 1 green chilli (B).
    // Black pepper ¼ tsp in both; soy sauce 2 tsp (A) and 2–3 tsp (B, 2.5); cornstarch 2 tbsp (A) and 1 tbsp (B); vinegar
    // ½ tsp rice vinegar (A, optional) and 1 tsp (B). Salt: both say "to taste" or "as required", so salt is assumed at
    // about 1% of the cooked weight (10 g). Left out: coriander leaves and spring onion greens, a garnish in both.
    batch: [
      ['bell_pepper', 48.69], ['carrot', 39.18], ['green_beans', 32.68], ['cabbage', 26.29], ['onion', 23.51],
      ['mushroom', 12], ['spring_onion', 10.79], ['celery', 6.86], ['garlic', 4.67], ['ginger', 3.33],
      ['green_chilli', 4.26], ['soy_sauce', 15.76], ['cornstarch', 15.16], ['vinegar', 5.07], ['black_pepper', 0.75],
      ['salt', 10],
    ],
    cook: { veg: 'veg_boiled', flour: 'flour_boiled' },
    // Oil: 1 tbsp in both (A names sesame oil "or any other oil", B says oil), ×1.1753 = 16.0 g and ×1.4388 = 19.6 g;
    // mean 17.8 g.
    fat: { type: 'sunflower_oil', g: 17.8, heavy_factor: 2 },
    yield: {
      water_g: 829.2,
      loss_pct: 10,
      how: 'Everything plus the water (A: 3 cups and 2 tbsp for the slurry, 750 g, ×1.1753 = 881.5 g; B: 2 cups and ¼ cup for the slurry, 540 g, ×1.4388 = 777.0 g; mean 829.2 g), less 10% boiled off (assumed, as the first ten take a short simmer: B simmers 2 minutes, then 5–6 more with the slurry). FSANZ gives a homemade vegetable soup, simmered longer, −19%.',
    },
    servings: [katori(194, SOUP_DENSITY), SOUP_CUP],
    estimated: 'This is the soup without the crisp fried noodles served on top: they are deep-fried, and no published fat figure for them was found, so they are not counted. Neither recipe measures its salt, so the 10 g (1% of the cooked weight, assumed) gives about 80% of the sodium.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Manchow soup', url: 'https://www.vegrecipesofindia.com/veg-manchow-soup-recipe/' },
      { cite: 'Spice Up the Curry (Kanan Patel), Veg manchow soup', url: 'https://www.spiceupthecurry.com/veg-manchow-soup-recipe/' },
      { cite: 'FSANZ AUSNUT weight-change factors: soup, vegetable-based, including leek, carrots etc., simmered, −19% (for comparison)' },
    ],
  },

  {
    id: 'thukpa',
    name: 'Thukpa',
    aliases: [
      'veg thukpa', 'vegetable thukpa', 'thukpa soup', 'veg thukpa soup', 'vegetable thukpa soup', 'thupka',
      'tibetan noodle soup', 'थुकपा', 'थुक्पा',
    ],
    group: 'Indo-Chinese',
    processing: 'processed', // bought dry wheat noodles (as in hakka noodles)
    refined_carbs: true, // most of the carbohydrate is the refined-flour noodles
    // Veg thukpa (both recipes are vegetarian). Per 150 g dry hakka noodles. Fun Food Frolic (A) weighs 150 g dry and
    // cooks them in the stock, ×1; My Ginger Garlic Kitchen (B) boils a 200 g packet separately and ladles the soup
    // over, ×0.75. Noodles are `noodles_wheat`, weighed dry (USDA dry pasta).
    // A: 1 medium red onion, sliced (110 g); ½ cup each of shredded cabbage (35 g), sliced red pepper (46 g), sliced
    // capsicum (46 g) and sliced carrot (61 g); garlic and ginger 1 tbsp each minced; 2 green chillies; 1 tbsp coriander
    // stalks (1 g); 1 tbsp dark soy sauce; 1 tsp black pepper; ½ tsp salt; 2 spring onions chopped (USDA medium, 30 g).
    // B: ½ onion (55 g); 1 tomato (USDA medium 123 g; piece size assumed); 1 carrot (USDA medium 61 g); half each of a red,
    // an orange and a yellow pepper (USDA medium 119 g, 59.5 g each; orange and yellow counted as red, assumed); 4–5
    // mushrooms (4.5 at USDA medium 18 g); ½ cup sliced cabbage (35 g); garlic and ginger 1 tbsp each chopped; 2 small
    // green chillies; 1 tbsp soy sauce; ½ tsp pepper; 1 tbsp vinegar (or lime juice); ¼ tsp turmeric, 1 tsp Kashmiri
    // chilli powder and 1 tsp cumin powder. B's coriander stalks and spring onion greens ("a handful") are unmeasured, so
    // each counts at half of A's. Only in B, at half: the tomato, mushrooms, vinegar and the three spices. Salt: B says
    // "to taste", so A's ½ tsp is used for both. Left out: A's handful of coriander leaves and B's handful of spinach
    // (no amounts), B's ½ tsp garam masala (no USDA entry) and its 4–5 ladles of noodle water (unmeasured), and what B
    // serves on top or beside (momo chutney, chilli oil).
    batch: [
      ['noodles_wheat', 150], ['bell_pepper_red', 89.94], ['onion', 75.63], ['carrot', 53.38], ['tomato', 46.13],
      ['cabbage', 30.63], ['mushroom', 30.38], ['bell_pepper', 23], ['spring_onion', 15], ['garlic', 7.35],
      ['ginger', 5.25], ['green_chilli', 7], ['coriander_leaves', 0.5], ['soy_sauce', 14], ['vinegar', 5.59],
      ['black_pepper', 1.58], ['chilli_powder', 0.68], ['cumin', 0.79], ['turmeric', 0.28], ['salt', 3],
    ],
    cook: { grain: 'flour_boiled', veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: 2 tbsp (A, 27.2 g, "vegetable refined oil"); B 2 tbsp for the soup and 1 tbsp tossed through the drained
    // noodles, which stays on them (40.8 g, ×0.75 = 30.6 g); mean 28.9 g.
    fat: { type: 'sunflower_oil', g: 28.9, heavy_factor: 2 },
    yield: {
      water_g: 943.3,
      loss_pct: 10,
      how: 'Everything plus the water: the stock (4 cups in both, counted as water; A 960 g, B ×0.75 = 720 g) and, for B, the water its noodles take up while boiled apart: dry pasta is 9.9% water and cooked pasta 62.1% (USDA FDC 168927 and 168928), so 1 g dry becomes 90.1 ÷ 37.9 = 2.377 g and takes up 1.377 g (200 g: 275.5 g, ×0.75 = 206.6 g). A’s noodles cook in the stock, so that water is already counted. Mean 943.3 g, less 10% boiled off (assumed, as the first ten take a short simmer: A simmers until the noodles are done, B boils 2–3 minutes after the vegetables go in).',
    },
    servings: [
      { unit: 'bowl', label: '1 bowl', share: 40 / 150, source: 'My Ginger Garlic Kitchen: a 200 g packet of noodles serves 5, 40 g dry noodles a bowl' },
      katori(204, 'about 1.02 g/ml, as USDA’s analysed ready-to-serve chicken noodle soup (FDC 174064, 245 g a cup): noodles and vegetables in a thin broth'),
    ],
    sources: [
      { cite: 'Fun Food Frolic, Veg thukpa', url: 'https://www.funfoodfrolic.com/wprm_print/veg-thukpa-recipe' },
      { cite: 'My Ginger Garlic Kitchen, Veg thukpa soup', url: 'https://mygingergarlickitchen.com/PRINT-RECIPES/RECIPE-PRINT-veg-thukpa-soup.html' },
      { cite: 'USDA FoodData Central, SR Legacy: Pasta, dry, unenriched (FDC 168927), 9.9% water; Pasta, cooked, unenriched, without added salt (FDC 168928), 62.1% water' },
    ],
  },
];
