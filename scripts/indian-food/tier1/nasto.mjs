// Tier 1, Nasto (dry snacks for the tin) and the fried Farali snacks. Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier1/nasto.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g a tablespoon, salt 6 g a teaspoon, sugar 4.2 g a teaspoon, and so on); any other measure names
// its USDA food. Fried snacks take their fat from measured figures: nutrition labels of the same ready-to-eat snack
// (Open Food Facts barcodes, USDA branded fdcIds), USDA's analysed foods and Gupta et al. 2016. Each label was checked
// before it became a figure: 4P + 4C + 9F within 15% of its kcal, macros that add up to a dry snack, one figure per
// product (not per barcode; a brand with several barcodes for the same plain snack counts once, at their mean), and
// only the plain snack (no flavoured or baked versions).
//
// Not built (no published fat figure for the fried snack): Mathiya and Chorafali. The only labels with values are the
// uncooked discs and strips sold for frying at home (0 g fat, 300–310 kcal per 100 g: Yash mathiya 8906085460000,
// Swad chorafali 0051179932043), and no fetchable home recipe for mathiya was found.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

// cornstarch is defined exactly as breakfast.mjs defines it (the build accepts a repeated key only when identical).
export const NEW_INGREDIENTS = {
};

export const DISHES = [
  {
    id: 'chevdo',
    name: 'Chevdo',
    aliases: [
      'chevda', 'poha chevdo', 'poha chevda', 'poha chivda', 'poha chiwda', 'poha no chevdo', 'pauva no chevdo',
      'pauaa no chevdo', 'patla poha chevdo', 'nylon poha chevdo', 'roasted poha chivda', 'thin poha chivda',
      'ચેવડો', 'પૌંઆનો ચેવડો', 'પૌવાનો ચેવડો', 'पोहा चिवड़ा', 'पोहे का चिवड़ा', 'chivda', 'chiwda'],
    group: 'Nasto',
    processing: 'processed',
    refined_carbs: true, // poha
    // The everyday home chevdo: thin poha roasted dry (oven or pan, no oil), then tossed in a tempering. Both recipes
    // make it this way; deep-fried thick-poha chevdo is the farsan-shop version (see heavy below). Per 200 g poha,
    // Cook with Manali's batch (A), which weighs its poha and nuts; Indian Healthy Recipes (B, 250 g poha, its
    // roasted method) is scaled ×0.8. Peanuts 50 g (A) and ¼ cup (B, USDA 146 g a cup); cashews 50 g (A) and ¼ cup (B,
    // USDA 137 g a cup); raisins 2 tbsp in both (USDA 145 g a cup). Turmeric ½ tsp (A) and ¼ tsp (B); chilli powder ⅜
    // tsp (A) and ¼–½ tsp (B, taken as ⅜); salt ½–¾ tsp (A, taken as ⅝) and ½ tsp (B). A alone: ⅜ tsp black pepper
    // (USDA 2.3 g a tsp) and 2 tsp powdered sugar (USDA 2.5 g a tsp). B alone, each at half (B marks some optional, but
    // they are part of the dish): 2 tbsp roasted gram (counted as raw chickpeas, USDA 12.5 g a tbsp), ¼ cup sliced dry
    // coconut (USDA shredded coconut 93 g a cup, the only coconut cup weight USDA gives), 4 garlic cloves, 2–4 green
    // chillies (taken as 3), 1 tbsp jaggery (packed, 4.6 g a tsp) and ¼ tsp cumin. Left out: curry leaves, hing.
    batch: [
      ['poha', 200], ['peanuts', 39.6], ['cashews', 38.7, 'nuts_roasted'], ['raisins', 16.3], ['chickpeas_raw', 10],
      ['coconut_dry', 9.3], ['garlic', 4.8], ['green_chilli', 4.8], ['turmeric', 1.05], ['chilli_powder', 0.6],
      ['black_pepper', 0.4], ['cumin', 0.2], ['sugar', 2.5], ['jaggery', 5.5], ['salt', 3.1],
    ],
    cook: { grain: 'flour_baked', legume: 'nuts_roasted', veg: 'veg_fried' },
    // The tempering oil: 2½ tbsp (37 ml) in A, 34 g, and 2–3 tbsp in B (taken as 2½), 34 g, ×0.8 = 27.2 g; the mean,
    // 30.6 g. No kind named, so groundnut oil. Heavy is ×2 (assumed: no published figure for a roasted chevdo with
    // more oil). As a cross-check, heavy comes to about 28 g fat per 100 g as eaten, and the bought deep-fried poha
    // chivda label of Chheda's says 31 g (Open Food Facts 8904071703179).
    fat: { type: 'groundnut_oil', g: 30.6, heavy_factor: 2 },
    yield: {
      water_g: 0, moisture_pct: 3.91,
      how: 'Roasted chevdo is taken to be 3.91% water, as USDA’s analysed puffed rice cereal (FDC 171651, QUAKER Puffed Rice), the closest crisp, dry rice snack; the poha goes in at 11.6% (raw rice).',
    },
    servings: [
      { unit: 'katori', label: '1 katori (200 ml)', share: 200 / 960, source: `${DGI}; Cook with Manali: the batch makes 4 cups (960 ml)` },
      { unit: 'serving', label: '1 serving', share: 1 / 8, source: 'Indian Healthy Recipes: 10 servings from 250 g poha, 8 per 200 g' },
    ],
    estimated: 'Poha is counted as raw white rice (USDA has no flattened rice), and roasted gram as raw chickpeas.',
    sources: [
      { cite: 'Cook with Manali, Roasted poha chivda', url: 'https://www.cookwithmanali.com/roasted-poha-chivda/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Poha chivda (roasted method)', url: 'https://www.indianhealthyrecipes.com/wprm_print/poha-chivda-recipe' },
      { cite: 'USDA SR Legacy 171651 QUAKER Puffed Rice: water 3.91 g per 100 g (moisture)' },
      { cite: "Open Food Facts 8904071703179, Chheda's poha chivda: 31 g fat per 100 g (cross-check for heavy only)" },
    ],
  },

  {
    id: 'sev-mamra',
    name: 'Sev mamra',
    aliases: [
      'sev mumra', 'sev murmura', 'sev kurmura', 'sev mamara', 'sev mamra mix', 'masala sev mamra', 'sev puffed rice',
      'સેવ મમરા', 'સેવ મમરો', 'सेव मुरमुरा', 'सेव कुरमुरा', 'सेव ममरा',
    ],
    group: 'Nasto',
    processing: 'processed', // the sev is a fried, salted snack
    refined_carbs: true, // puffed white rice, and besan sev
    // Per 250 g mamra, Mayuri's Jikoni's batch (A), which weighs its mamra; Vaya (B, Suman Bagga: 4 cups puffed rice,
    // USDA 14 g per ¾ cup, 74.7 g) is scaled ×3.35. Sev, the central sub-recipe: A makes its own from 1½ cups besan
    // (92 g a cup) and 2 tbsp rice flour (158 g a cup), 157.8 g of flour, which is 239 g of sev at the sub-recipe's
    // 65.9 g flour per 100 g; B uses 1 cup bought sev, taken as 55 g (assumed: the two Haldiram's bhujia labels the sev
    // sub-recipe uses give their cup as 35 g, FDC 484246, and 75 g, FDC 904996; this is their mean), ×3.35 = 184 g.
    // Turmeric ½ tsp in both. Chilli powder 1–2 tbsp (A, taken as 1½) and ¼ tsp (B). Salt: A's 1 tsp (B says "to
    // taste"). A alone: 1 tbsp powdered sugar (USDA 8 g a tbsp), 1 tsp mustard seed and 1 tsp cumin, each at half.
    // Left out: hing (optional in A), curry leaves (B). Neither recipe adds peanuts.
    batch: [
      ['puffed_rice', 250], ['sev', 211.8], ['turmeric', 3.3], ['chilli_powder', 4.8], ['mustard_seed', 1],
      ['cumin', 1.05], ['sugar', 4], ['salt', 6],
    ],
    // The tempering oil: 2 tbsp in A, 27.2 g, and 1 tbsp in B, 13.6 g, ×3.35 = 45.5 g; the mean, 36.4 g. No kind named,
    // so groundnut oil. Heavy is ×2 (assumed: no published figure for a tempered sev mamra with more oil). As a
    // cross-check, heavy comes to about 30 g fat per 100 g as eaten; bought sev mamra labels give 29.5 (Yellow Diamond
    // plain, Open Food Facts 8906004562389) and 30 (Cofresh, with peanuts, 5026489477503).
    fat: { type: 'groundnut_oil', g: 36.4, heavy_factor: 2 },
    yield: {
      factor: 1,
      of: ['puffed_rice'],
      how: 'Everything keeps its weight (assumed): the mamra (3.9% water, USDA) and the sev are already dry and are only tossed in the hot tempering for a few minutes, with no water added.',
    },
    servings: [
      { unit: 'katori', label: '1 katori (200 ml)', share: 200 / 1920, source: `${DGI}; Mayuri's Jikoni: the batch makes 8 cups (240 ml cups assumed; the recipe gives no cup size)` },
    ],
    sources: [
      { cite: "Mayuri's Jikoni, Sev mumra", url: 'https://mayuris-jikoni.com/wprm_print/sev-mumra' },
      { cite: 'Vaya (Suman Bagga), Sev mamra', url: 'https://vaya.in/recipes/details/sev-mamra/?amp' },
      { cite: "USDA branded FDC 484246 and 904996, Haldiram's plain bhujia: household cup weights (35 g a cup; 50 g per ⅔ cup)" },
      { cite: 'Open Food Facts 8906004562389 (Yellow Diamond plain sev mamra) and 5026489477503 (Cofresh sev mamra): cross-check for heavy only' },
    ],
  },

  {
    id: 'bhakharwadi',
    name: 'Bhakharwadi',
    aliases: [
      'bhakarwadi', 'bakarwadi', 'bakharwadi', 'bhakharvadi', 'bhakarvadi', 'bhakar wadi', 'bhakhar wadi',
      'mini bhakarwadi', 'ભાખરવડી', 'ભાકરવડી', 'भाकरवडी', 'भाखरवड़ी', 'बाकरवडी',
    ],
    group: 'Nasto',
    processing: 'processed',
    refined_carbs: true, // maida and sugar
    // Per 195 g maida, Cook with Manali's batch (A), which weighs its flours; Hebbar's Kitchen (B, 1 cup maida, USDA
    // 125 g) is scaled ×1.56. Dough: besan 27 g (A) and 2 tbsp (B, 92 g a cup); oil kneaded in, 2½ tbsp (A) and 2 tbsp
    // (B), part of the base; salt ¾ tsp in A's dough and ¾ tsp in its filling, ½ + ½ tsp in B's. Filling: desiccated
    // coconut ¾–1 cup (A, taken as ⅞) and ¼ cup sliced dry coconut (B), both at 93 g a cup (USDA shredded desiccated
    // coconut, the only coconut cup weight USDA gives; assumed for unsweetened); sesame 2 tbsp (A) and 2 tsp (B), 9 g a
    // tbsp; poppy seed 2 tsp (A) and 1 tsp (B), USDA 2.8 g a tsp; fennel 1½ tsp (A) and 1 tsp (B), USDA 2 g a tsp; cumin
    // 1½ tsp (A) and 1 tsp (B); coriander powder 1 tsp (A) and coriander seed 1 tsp (B); Kashmiri chilli powder 1 tsp in
    // both; sugar 2 tbsp (A) and 2 tsp (B). B alone: turmeric ¼ + ¼ tsp, and 2 tsp tamarind chutney, counted as tamarind
    // at 10 g (assumed: about 1 g/ml), each at half. Left out: garam masala (¾ tsp, A) and amchur (1 tsp A, ½ tsp B), no
    // USDA entry; hing.
    batch: [
      ['maida', 195], ['besan', 22.5], ['oil_in_dough', 38.2], ['coconut_dry', 58.8], ['sesame', 13.7],
      ['poppy_seed', 5], ['fennel_seed', 3.1], ['cumin', 3.2], ['coriander_powder', 2.3], ['chilli_powder', 2.3],
      ['turmeric', 1.2], ['sugar', 19.2], ['tamarind', 7.8], ['salt', 9.2],
    ],
    cook: { bread: 'flour_sauteed', flour: 'flour_sauteed' },
    // Deep-fried: the bought snack's TOTAL fat, g per 100 g as eaten, from six labels of plain bhakarwadi (one figure
    // per product, Open Food Facts): Kohinoor 26.0 (8901047912504), Jaimin 27.87 (8906077362237), Garvi Gujarat 28.13
    // (0723246288246), Jaimin mini 29.43 (8906077360097), Shakini mini 30.0 (0068656021060), Haldiram's mini 34.22
    // (8904004402513). Light is the lowest, heavy the highest, normal the mean (29.27). Left out: Anand mini, 25.0
    // (0878776007543), because this batch's dough oil, coconut and sesame alone already come to 25 g fat per 100 g of
    // base, so that label can't describe it (as the samosa leaves out labels below its own dough's fat); a methi
    // bhakarwadi (a flavour); and a "Small Bhakarwadi" (8904071701090) whose protein, carbohydrate and fat add up to
    // under half its weight.
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 26.0, normal: 29.27, heavy: 34.22 } },
    yield: {
      moisture_pct: 3.14,
      how: 'A fried bhakarwadi is taken to be 3.14% water, as USDA’s analysed standard snack crackers (FDC 174982), the closest crisp wheat-flour snack with fat in it.',
    },
    servings: [
      { unit: 'piece', label: '1 bhakharwadi', share: 1 / 30, source: 'Cook with Manali: 30 pieces from 195 g maida (Hebbar’s 20 from 125 g is the same size)' },
    ],
    estimated: 'The coconut, about a fifth of the filling and dough, is weighed with USDA’s cup of shredded coconut, so the base fat could be a few grams off; the base already carries most of the fat the leanest label shows.',
    sources: [
      { cite: 'Cook with Manali, Bhakarwadi', url: 'https://cookwithmanali.com/bhakarwadi-recipe' },
      { cite: "Hebbar's Kitchen, Bhakarwadi", url: 'https://hebbarskitchen.com/wprm_print/bhakarwadi-recipe-how-to-make-maharashtrian-bhakarwadi-snack' },
      { cite: 'Open Food Facts labels, bhakarwadi (total fat): barcodes 8901047912504, 8906077362237, 0723246288246, 8906077360097, 0068656021060, 8904004402513', url: 'https://world.openfoodfacts.org/cgi/search.pl?search_terms=bhakarwadi' },
      { cite: 'USDA SR Legacy 174982 Crackers, standard snack-type, regular: water 3.14 g per 100 g (moisture)' },
    ],
  },

  {
    id: 'makai-no-chevdo',
    name: 'Makai no chevdo',
    aliases: [
      'makai chevdo', 'makai chevda', 'makai chivda', 'makka chivda', 'makai poha chevdo', 'makai poha chivda',
      'cornflakes chevdo', 'cornflake chevdo', 'cornflakes chivda', 'corn flakes chivda', 'cornflakes chevda',
      'cornflakes mixture', 'corn flakes mixture', 'cornflakes namkeen', 'મકાઈનો ચેવડો', 'મકાઈ ચેવડો', 'मक्का चिवड़ा',
      'कॉर्नफ्लेक्स चिवड़ा', 'कॉर्नफ्लेक्स मिक्सचर',
    ],
    group: 'Nasto',
    processing: 'processed',
    refined_carbs: true, // corn flakes (degermed corn) and added sugar
    // Raw makai poha deep-fried until it puffs, with fried nuts, then spiced. Per 250 g makai poha, J Cooking Odyssey's
    // batch (A), which weighs its flakes, nuts and raisins; Hebbar's Kitchen (B, 400 g makai poha) is scaled ×0.625.
    // Nuts: A's 250 g of peanuts and cashews, no split given, so half each (assumed); B's ½ cup peanuts (USDA 146 g a
    // cup) and ¼ cup cashews (USDA 137 g a cup). Raisins 50 g (A) and 2 tbsp (B, USDA 145 g a cup). Chilli powder 3
    // tbsp (A) and 2 tsp (B); turmeric 1 tbsp (A, USDA 9.4 g) and 1 tsp (B); sugar, 6 tbsp caster (A) and 2 tbsp
    // powdered (B, USDA 8 g a tbsp). Salt: B's 1 tsp (A says "to taste"). A alone, at half: 3 large green chillies
    // (4 g each, piece size assumed) and 2 tbsp whole spices (cinnamon, cloves and black pepper, taken as 2 tsp each at
    // USDA's teaspoon weights; split assumed). B alone, at half: ¼ cup roasted gram (counted as raw chickpeas, USDA 200 g
    // a cup), ¼ cup whole almonds (USDA 143 g a cup), ½ cup sliced dry coconut (USDA shredded coconut 93 g a cup, the
    // only coconut cup weight USDA gives) and ½ tsp pepper powder. Left out: citric acid (1 tbsp, A; no USDA entry),
    // chaat masala (1 tsp, B; no USDA entry), dried red chillies (B, under 1 g at half), curry leaves, hing.
    batch: [
      ['corn_flakes', 250], ['peanuts', 85.3], ['cashews', 73.2, 'nuts_roasted'], ['almonds', 11.2, 'nuts_roasted'],
      ['chickpeas_raw', 15.6], ['raisins', 30.7], ['coconut_dry', 14.5], ['green_chilli', 6], ['cinnamon', 2.6],
      ['cloves', 2.1], ['black_pepper', 3.3], ['chilli_powder', 9.2], ['turmeric', 5.6], ['sugar', 42.8],
      ['salt', 3.75],
    ],
    cook: { legume: 'nuts_roasted', veg: 'veg_fried' },
    // Deep-fried: the bought snack's TOTAL fat, g per 100 g as eaten, from eight labels of cornflakes chivda or
    // mixture (Open Food Facts): Makai Chevda 26.0 (0203731018379), Raju makkai chevda 26.67 (8904214503017), Chheda's
    // 28.0 (8904071700895), Haldiram's Nagpur 28.79 (the mean of 8904063200105 and 8904063230133, one product), Haldiram's
    // Delhi 31.27 (8904004401981), Cornflakes mixture 36.0 (0890023001142), Kozhi Koden's 39.29 (8906064701230) and a
    // Special cornflakes mixture 42.86 (0878776005266). Light is the lowest, heavy the highest, normal the mean. Left
    // out: a papad makai chevda (0011433163163, a different mix).
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 26.0, normal: 32.36, heavy: 42.86 } },
    yield: {
      water_g: 0, moisture_pct: 1.07,
      how: 'Fried makai chevdo is taken to be 1.07% water, as USDA’s analysed plain fried corn chips (FDC 167537, Snacks, corn-based, extruded, chips, plain), the closest fried corn snack.',
    },
    servings: [
      { unit: 'serving', label: '1 serving', share: 1 / 30, source: 'J Cooking Odyssey: 30 servings from 250 g makai poha' },
    ],
    estimated: 'Raw makai poha is counted as ready-to-eat US corn flakes (USDA has no makai poha), which are salted and fortified: sodium (about half of it comes from the flakes), iron and the B vitamins read high.',
    sources: [
      { cite: 'J Cooking Odyssey, Makai no chevdo (spiced cornflakes mix)', url: 'https://www.jcookingodyssey.com/makai-no-chevdo-spiced-cornflakes-mix' },
      { cite: "Hebbar's Kitchen, Cornflakes mixture (makai poha chivda)", url: 'https://hebbarskitchen.com/wprm_print/cornflakes-mixture-recipe-cornflakes-chiwda-makai-poha-chivda' },
      { cite: 'Open Food Facts labels, cornflakes chivda and mixture (total fat): barcodes 0203731018379, 8904214503017, 8904071700895, 8904063200105, 8904063230133, 8904004401981, 0890023001142, 8906064701230, 0878776005266', url: 'https://world.openfoodfacts.org/cgi/search.pl?search_terms=cornflakes+mixture' },
      { cite: 'USDA SR Legacy 167537 Snacks, corn-based, extruded, chips, plain: water 1.07 g per 100 g (moisture)' },
    ],
  },

  {
    id: 'farsi-puri',
    name: 'Farsi puri',
    aliases: [
      'farsi poori', 'farshi puri', 'farshi poori', 'farsi puree', 'gujarati farsi puri', 'mari farsi puri',
      'ફરસી પુરી', 'ફરસી પૂરી', 'फरसी पूरी', 'फरसी पुरी', 'satpadi', 'satpadi puri', 'saat padi puri', 'suvali'],
    group: 'Nasto',
    processing: 'processed',
    refined_carbs: true, // maida
    // Per 3 cups maida (USDA 125 g a cup, 375 g), J Cooking Odyssey's batch (A); Foodviva (B, 1½ cups) is scaled ×2.
    // Semolina 9 tbsp (A) and 3 tbsp (B), USDA 167 g a cup. Ghee rubbed into the dough (moin, part of the base): 12 tbsp
    // melted (A) and 3 tbsp (B, ghee its first choice), 12.8 g a tbsp. Black pepper: 3 tbsp crushed (A) and 1 tbsp whole
    // (B), at USDA's tablespoon of ground (6.9 g) and whole (8.7 g) pepper. Cumin seed 2 tbsp (A, USDA 6 g a tbsp) and 1
    // tsp (B). Salt: A says "to taste" and B gives no amount, so 7 g, about 1% of the cooked weight (salt assumed).
    batch: [
      ['maida', 375], ['semolina', 78.3], ['ghee_in_dough', 115.2], ['black_pepper', 19], ['cumin', 8.1], ['salt', 7],
    ],
    cook: { bread: 'flour_sauteed' },
    // Deep-fried: the fried snack's TOTAL fat, g per 100 g as eaten. No farsi puri label with values was found, so the
    // figures are mathri, the same flaky fried maida disc with fat rubbed into the dough: Gupta et al. 2016's
    // lab-analysed mathri from urban Delhi, 38.5 (Table 2), and three plain mathri labels (Open Food Facts): Haldiram's
    // Delhi 33.44 (8904004404319), Haldiram's Nagpur 35.71 (8904063253293), Jabson's 42.86 (8904067704920). Light is
    // the lowest, heavy the highest, normal the mean. Gupta's rural mathri, 57.2, is left out: it would put heavy near
    // 690 kcal per 100 g, over the build's 650 kcal ceiling for any oil level. Methi, atta and baked mathri are left out
    // (other snacks).
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 33.44, normal: 37.63, heavy: 42.86 } },
    yield: {
      moisture_pct: 3.14,
      how: 'A fried farsi puri is taken to be 3.14% water, as USDA’s analysed standard snack crackers (FDC 174982), the closest crisp wheat-flour snack with fat in it.',
    },
    servings: [
      { unit: 'puri', label: '1 farsi puri', share: 1 / 25, source: 'J Cooking Odyssey: 25 puris from 375 g maida' },
      { unit: 'serving', label: '1 serving', share: 1 / 12, source: 'Foodviva: 6 servings from 1½ cups maida, 12 per 375 g' },
    ],
    sources: [
      { cite: 'J Cooking Odyssey, Farsi puri', url: 'https://www.jcookingodyssey.com/wprm_print/farsi-puri-recipe-gujarati-snack-for-diwali' },
      { cite: 'Foodviva, Farsi puri', url: 'https://foodviva.com/snacks-recipes/farsi-puri-recipe/' },
      { cite: 'Gupta et al., J Nutr Educ Behav 2016;48(4):269–279.e1, doi:10.1016/j.jneb.2015.11.006 (mathri total fat)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4826272/' },
      { cite: "Open Food Facts labels, plain mathri (total fat): barcodes 8904004404319, 8904063253293, 8904067704920", url: 'https://world.openfoodfacts.org/cgi/search.pl?search_terms=mathri' },
      { cite: 'USDA SR Legacy 174982 Crackers, standard snack-type, regular: water 3.14 g per 100 g (moisture)' },
    ],
  },

  {
    id: 'farali-chevdo',
    name: 'Farali chevdo',
    aliases: [
      'farali chevda', 'farali chivda', 'farari chevdo', 'farari chevda', 'farali potato chivda', 'farali bateta chevdo',
      'potato chevdo', 'potato chivda', 'aloo chivda', 'bateta no chevdo', 'bataka no chevdo', 'aloo lachha chivda',
      'ફરાળી ચેવડો', 'બટેટાનો ચેવડો',
      'आलू चिवड़ा', 'फराली चिवड़ा',
    ],
    group: 'Farali',
    processing: 'processed',
    refined_carbs: false, // potato
    // Grated potato deep-fried into straws, with fried nuts, then seasoned. Per 500 g potatoes as bought, Maayeka's
    // batch (A), which weighs them; Hebbar's Kitchen's aloo lachha chivda (B, the same snack seasoned for every day:
    // 3 potatoes, taken as medium, 125 g each as Indian Healthy Recipes weighs them, 375 g) is scaled ×1.33. Both peel
    // the potatoes (B assumed): 410.8 g, less USDA's skin share (38 of 213 g), as the pilot's ringan bateta does.
    // Peanuts ¾ cup (A) and ¼ cup (B), USDA 146 g a cup; cashews ¾ cup (A) and ¼ cup (B), USDA 137 g a cup; pepper 1
    // tsp ground (A) and ½ tsp crushed (B), USDA 2.3 g a tsp. Salt: B's ½ tsp (A says rock salt "to taste"; counted as
    // table salt). A alone, at half: 2 tbsp raisins (USDA 145 g a cup), 2 tsp chopped green chilli (USDA ½ cup = 75 g)
    // and 1½ tsp caster sugar. B alone, at half: 2 tbsp corn flour (cornstarch, USDA 128 g a cup), 2 tbsp dry coconut
    // (USDA shredded coconut 93 g a cup), ¼ tsp turmeric and ½ tsp Kashmiri chilli powder. Left out: citric acid (¼ tsp,
    // A), amchur (½ tsp, B) and dried red chillies (B), under 1 g at half or no USDA entry; curry leaves.
    batch: [
      ['potato', 410.8, 'potato_fried'], ['peanuts', 79.1], ['cashews', 74.2, 'nuts_roasted'], ['raisins', 9.05],
      ['cornstarch', 10.7], ['coconut_dry', 7.75], ['green_chilli', 3.1], ['black_pepper', 1.9], ['turmeric', 0.5],
      ['chilli_powder', 0.6], ['sugar', 3.15], ['salt', 4],
    ],
    cook: { legume: 'nuts_roasted', veg: 'veg_fried', flour: 'flour_sauteed' },
    // Deep-fried: the bought snack's TOTAL fat, g per 100 g as eaten, from four labels of farali potato chivda (Open
    // Food Facts): Chheda's farali potato chivda 34.07 (8904071700376), Kailas Bhel farali potato chivda 35.3
    // (8908016531117), Swad farali chivda (spicy) 40.0 (0051179277809), Samrat farari chevda tikha 40.0
    // (0839423003158). Light is the lowest, heavy the highest, normal the mean. Left out: Balaji farali chivda and Raj
    // farali tikha chevda (their carbohydrate, 8 and 5 g, can't be right: 4P + 4C + 9F misses their kcal by over 15%),
    // Gopal farali chivda (protein given as 0), and falahari mixes whose base isn't potato.
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 34.07, normal: 37.34, heavy: 40.0 } },
    yield: {
      water_g: 0, moisture_pct: 2.2,
      how: 'Farali chevdo is taken to be 2.2% water, as USDA’s analysed potato sticks (FDC 168854), the same fried potato straws that make up most of it.',
    },
    servings: [
      katori(50, 'judged 0.25 g/ml: USDA potato sticks are 18 g per ½ cup (0.15 g/ml), and the nuts and raisins make the chevdo denser'),
      { unit: 'oz', label: '1 handful (1 oz)', g: 28, source: 'USDA SR Legacy: potato sticks, 1 oz = 28.35 g' },
    ],
    sources: [
      { cite: 'Maayeka, Aloo chivda (vrat ki falahari namkeen)', url: 'https://maayeka.com/wprm_print/aloo-chivda-vrat-ki-falahari-namkeen' },
      { cite: "Hebbar's Kitchen, Aloo lachha namkeen (potato lachha chivda)", url: 'https://hebbarskitchen.com/wprm_print/aloo-lachha-namkeen-aloo-lacha-chivda-potato-lachha-potato-sticks?wprm_public_post=48767' },
      { cite: 'Open Food Facts labels, farali potato chivda (total fat): barcodes 8904071700376, 8908016531117, 0051179277809, 0839423003158', url: 'https://world.openfoodfacts.org/cgi/search.pl?search_terms=farali+chivda' },
      { cite: 'USDA SR Legacy 168854 Snacks, potato sticks: water 2.2 g per 100 g (moisture)' },
      { cite: 'Indian Healthy Recipes, Samosa: 4 medium potatoes weighed at 500 g (the potato size)', url: 'https://www.indianhealthyrecipes.com/samosa-recipe-make-samosa/' },
    ],
  },

  {
    id: 'bateta-ni-wafer',
    name: 'Bateta ni wafer',
    aliases: [
      'bataka ni wafer', 'batata ni wafer', 'bateta wafer', 'bataka wafer', 'bateta ni wafers', 'potato wafers',
      'potato chips', 'aloo chips', 'aloo wafers', 'salted potato chips', 'sun dried potato chips',
      'બટેટાની વેફર', 'બટાકાની વેફર', 'બટાકા વેફર', 'आलू चिप्स', 'आलू के चिप्स', 'आलू वेफर्स',
    ],
    group: 'Farali',
    processing: 'ultra_processed', // usually bought as packaged wafers
    refined_carbs: false,
    // Rebuilt from raw potato, as RECIPE-SPEC.md asks for a food USDA analysed. Per 500 g potatoes as bought, Maayeka's
    // sun-dried wafers (A, 2 kg weighed, ×0.25); Hebbar's Kitchen (B, 3 large potatoes: 125 g medium as Indian Healthy
    // Recipes weighs it × USDA's large-to-medium ratio 369/213, 217 g each, assumed, as the pilot does; 650 g) is
    // scaled ×0.77. Both peel: 410.8 g, less USDA's skin share (38 of 213 g). Chilli powder 2 tsp (A) and 1 tsp (B).
    // Salt: B's ½ tsp (A says "to taste"). Left out: alum (¼ tsp per 2 kg in A, a firming agent with no USDA entry).
    batch: [['potato', 410.8, 'potato_fried'], ['chilli_powder', 1.1], ['salt', 2.3]],
    cook: { veg: 'veg_fried' },
    // Deep-fried: the wafers' TOTAL fat, g per 100 g as eaten. USDA's analysed salted potato chips (FDC 169677), 34.0,
    // and six labels of plain salted potato wafers (Open Food Facts): Balaji simply salted 32.9 (8906010500016), Budhani
    // Bros 33.89 (the mean of 8906010450021 and 8906010450236), Bingo salted 34.9 (8901725007096), Lay's India classic
    // salted 35.5 (8901491101837), Manohar 36.7 (8906065580131), Modern Kitchens salted 37.56 (8901576010122). Light is
    // the lowest, heavy the highest, normal the mean. Left out: flavoured wafers, stacked chips made from potato flakes,
    // and one label whose protein, carbohydrate and fat add up to more than 100 g.
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 32.9, normal: 35.06, heavy: 37.56 } },
    yield: {
      water_g: 0, moisture_pct: 1.86,
      how: 'Wafers are 1.86% water, USDA’s analysed salted potato chips (FDC 169677).',
    },
    servings: [
      { unit: 'oz', label: '1 handful (1 oz, about 22 wafers)', g: 28, source: 'USDA SR Legacy: potato chips, 1 oz = 28 g = 22 chips' },
    ],
    sources: [
      { cite: 'Maayeka, Sun-dried potato chips', url: 'https://maayeka.com/wprm_print/sun-dried-potato-chips' },
      { cite: "Hebbar's Kitchen, Potato chips (aloo chips)", url: 'https://hebbarskitchen.com/wprm_print/potato-chips-recipe-aloo-chips-recipe-homemade-potato-chips?wprm_public_post=120962' },
      { cite: 'USDA SR Legacy 169677 Snacks, potato chips, plain, salted: 34.0 g fat and 1.86 g water per 100 g' },
      { cite: 'Open Food Facts labels, plain salted potato wafers (total fat): barcodes 8906010500016, 8906010450021, 8906010450236, 8901725007096, 8901491101837, 8906065580131, 8901576010122', url: 'https://world.openfoodfacts.org/cgi/search.pl?search_terms=potato+wafers' },
      { cite: 'Indian Healthy Recipes, Samosa: 4 medium potatoes weighed at 500 g (the potato size)', url: 'https://www.indianhealthyrecipes.com/samosa-recipe-make-samosa/' },
    ],
  },

  {
    id: 'kela-ni-wafer',
    name: 'Kela ni wafer',
    aliases: [
      'kela wafer', 'kela wafers', 'kela ni wafers', 'kela chips', 'banana wafers', 'banana chips', 'raw banana chips',
      'kacha kela wafer', 'kerala banana chips', 'nendran chips', 'plantain chips', 'kele ke chips', 'કેળાની વેફર',
      'કેળા વેફર', 'केले के चिप्स', 'केला चिप्स',
    ],
    group: 'Farali',
    processing: 'ultra_processed', // usually bought as packaged wafers
    refined_carbs: false,
    // Rebuilt from raw banana, as RECIPE-SPEC.md asks for a food USDA analysed. Neither recipe weighs its bananas, so
    // each is USDA's green plantain, 267 g (piece size assumed). Per 500 g peeled raw banana: Hebbar's Kitchen (A, 2
    // large, 534 g, ×0.94) and Padhu's Kitchen (B, 3 nendran, 801 g, ×0.62). Salt 1 tsp in both; turmeric ½ tsp (A) and
    // ¼ tsp (B). Both fry in coconut oil; see `estimated`.
    batch: [['raw_banana', 500, 'potato_fried'], ['turmeric', 0.95], ['salt', 4.7]],
    // Deep-fried: the wafers' TOTAL fat, g per 100 g as eaten. USDA's analysed banana chips (FDC 168849), 33.6, and six
    // brands of plain salted banana chips (Open Food Facts; a brand's several barcodes count once, at their mean):
    // Noice Kerala nendran 22.43 (00184849), Beyond Snack Kerala 26.28 (0793591862453, 8908023145062, 0793591862460,
    // 8908023145284), Chheda's 29.6 (8904071702196, 8904071704527, 8904071708778, 8904071704572), Balaji banana wafers
    // 37.06 (8906010500153, 8906010500177, 8906010504441), Sweet Karam Coffee nendran 37.6 (8906169990157,
    // 8906169991345), Haldiram's 40.0 (8904063206336). Light is the lowest, heavy the highest, normal the mean. Left
    // out: sweetened Western banana chips, flavoured ones, and Garvi Gujarat's (4P + 4C + 9F misses its kcal by 15%).
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 22.43, normal: 32.37, heavy: 40.0 } },
    yield: {
      water_g: 0, moisture_pct: 4.3,
      how: 'Wafers are 4.3% water, USDA’s analysed banana chips (FDC 168849).',
    },
    servings: [
      { unit: 'oz', label: '1 handful (1 oz)', g: 28, source: 'USDA SR Legacy: banana chips, 1 oz = 28.35 g' },
    ],
    estimated: 'Both recipes fry in coconut oil, which the app has no entry for, so groundnut oil stands in: the energy and total fat are right, but the saturated fat is far too low. Raw banana is counted as USDA’s green plantain, the same cooking banana.',
    sources: [
      { cite: "Hebbar's Kitchen, Banana chips (kele ke chips)", url: 'https://hebbarskitchen.com/wprm_print/banana-chips-recipe-homemade-dried-banana-wafers-kele-ke-chips?wprm_public_post=54523' },
      { cite: "Padhu's Kitchen, Nendran chips (Kerala banana chips)", url: 'https://www.padhuskitchen.com/2015/10/nendran-chips-kerala-banana-chips.html' },
      { cite: 'USDA SR Legacy 168849 Snacks, banana chips: 33.6 g fat and 4.3 g water per 100 g' },
      { cite: 'Open Food Facts labels, plain banana chips (total fat): barcodes 00184849, 0793591862453, 8908023145062, 0793591862460, 8908023145284, 8904071702196, 8904071704527, 8904071708778, 8904071704572, 8906010500153, 8906010500177, 8906010504441, 8906169990157, 8906169991345, 8904063206336', url: 'https://world.openfoodfacts.org/cgi/search.pl?search_terms=banana+chips' },
    ],
  },
];
