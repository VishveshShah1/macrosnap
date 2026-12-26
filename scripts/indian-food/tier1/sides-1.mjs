// Tier 1, Gujarati: chutneys, pickles and sides (part 1). Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier1/sides-1.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow
// docs/indian-food/RECIPE-SPEC.md (oil 13.6 g a tablespoon, salt 6 g a teaspoon, and so on); any other measure names
// the USDA food it was weighed by. Raw parts (chutneys, kachumber, raita) map to 'none' in `cook`.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

export const NEW_INGREDIENTS = {
  // Plain salted boondi, bought ready to eat (the kind stirred into raita): a sub-recipe from two Haldiram's labels on
  // Open Food Facts, Boondi Plain (barcode 8904063200464: 39 g fat, 11 g protein, 45 g carbohydrate, 360 mg sodium per
  // 100 g) and Boondi salted (8904063253248: 40 g, 11.4 g, 45.7 g, 600 mg). Both list chickpea flour at 50%, then oil,
  // sago starch and salt. Besan 50 g gives the labels' protein (11.2 g); sago (USDA pearl tapioca) makes up the rest of
  // their carbohydrate, mean 45.4 g; oil brings the fat to their mean, 39.5 g (the labels name cottonseed, corn, palm
  // and peanut oil; counted as groundnut oil, as for sev); salt gives their mean sodium, 480 mg, less the besan's own.
  // The parts weigh 105.9 g: the 5.9 g over 100 is water fried out, leaving about 1.3 g, a crisp snack's moisture.
  boondi_plain: {
    per100g: [
      ['besan', 50],
      ['sabudana', 18.5],
      ['groundnut_oil', 36.2],
      ['salt', 1.2],
    ],
    rf: 'none',
    note: 'Sub-recipe: besan and sago fried to 39.5% fat (Open Food Facts labels for Haldiram’s plain and salted boondi, barcodes 8904063200464 and 8904063253248)',
  },
  red_chilli_dried: { fdc: 168570, water: 7.15, rf: 'none' }, // Peppers, hot chile, sun-dried (whole dried red chillies)
};

export const DISHES = [
  {
    id: 'dahi',
    name: 'Dahi',
    aliases: [
      'dahi homemade', 'homemade dahi', 'homemade curd', 'home made curd', 'ghar nu dahi', 'ghar ka dahi', 'plain dahi',
      'plain curd', 'curd', 'indian curd', 'indian yogurt', 'whole milk curd', 'દહીં', 'દહી', 'दही', 'घर का दही', 'yogurt', 'plain yogurt'],
    group: 'Chutneys, pickles and sides',
    processing: 'whole',
    refined_carbs: false,
    // Both recipes set whole milk with a spoon of the last batch and add nothing else to eat: Indian Healthy Recipes
    // (A) sets 1 litre of full-fat milk with 1 tsp starter, Indian Veggie Delight (B) 4 cups of whole milk with 1 tbsp
    // yogurt. So the dish is USDA's own analysed plain whole-milk yogurt, as bhaat is USDA's cooked rice.
    batch: [['yogurt', 100]],
    cook: { dairy: 'none' },
    fat: null,
    yield: {
      factor: 1,
      of: ['yogurt'],
      how: 'The set curd is eaten as it is: USDA’s analysed plain whole-milk yogurt (FDC 171284), weight for weight.',
    },
    servings: [
      katori(204, 'plain whole-milk yogurt 245 g per cup of 240 ml (USDA SR Legacy 171284), 1.02 g/ml'),
      { unit: 'cup', label: '1 cup', g: 245, source: 'USDA SR Legacy: yogurt, plain, whole milk, 1 cup (8 fl oz) = 245 g' },
    ],
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), How to make curd (dahi)', url: 'https://indianhealthyrecipes.com/how-to-make-thick-curd-at-home/' },
      { cite: 'Indian Veggie Delight (Bhavana Patil), How to make curd (dahi)', url: 'https://www.indianveggiedelight.com/how-to-make-curd-dahi-homemade-curd-dahi/' },
      { cite: 'USDA SR Legacy 171284 Yogurt, plain, whole milk' },
    ],
  },

  {
    id: 'lili-chutney',
    name: 'Lili chutney',
    aliases: [
      'lili chutni', 'leeli chutney', 'lili chatni', 'lilli chutney', 'gujarati green chutney', 'green chutney',
      'hari chutney', 'hari chatni', 'coriander mint chutney', 'mint coriander chutney', 'cilantro mint chutney',
      'dhaniya pudina chutney', 'kothmir pudina chutney', 'લીલી ચટણી', 'હરી ચટણી', 'हरी चटनी', 'धनिया पुदीना चटनी',
    ],
    group: 'Chutneys, pickles and sides',
    processing: 'whole',
    refined_carbs: false, // the sugar is just under half the carbohydrate
    // Per 150 g coriander, J Cooking Odyssey's batch (A), which weighs its leaves: coriander 150 g and mint 50 g.
    // Sanjana Feasts (B) weighs 85 g coriander with its stalks and 15 g mint, so B is scaled ×1.765. Green chilli 3–4
    // (A, taken as 3.5 × 4 g) and 3 (B). Lemon juice 2 tbsp in both (USDA 244 g a cup, 30.5 g). Sugar: 2–3 tbsp (A,
    // marked optional but part of this sweet-hot chutney; taken as 2½ tbsp, 31.5 g) and 2 tsp (B). B alone: 30 cashews
    // soaked and ground in (USDA oil-roasted cashews, 1 oz = 18 kernels = 28.35 g, so 47.3 g) and 1 large garlic clove
    // (3 g); A alone: 1 inch ginger, taken as 6 g (assumed; USDA weighs ginger by the teaspoon or the slice); each at
    // half. Salt: A gives no amount, so B's ½ tsp is used for both. No oil.
    batch: [
      ['coriander_leaves', 150], ['mint', 38.2], ['green_chilli', 17.6], ['lemon_juice', 42.2], ['sugar', 23.2],
      ['cashews', 41.7], ['garlic', 2.65], ['ginger', 3], ['salt', 5.3],
    ],
    cook: { veg: 'none' },
    fat: null,
    yield: {
      water_g: 115,
      loss_pct: 0,
      how: 'Everything plus the water ground in (65 ml ice water in B, ×1.765; A gives no amount, so B’s is used): ground raw, so nothing is lost.',
    },
    servings: [
      { unit: 'chamchi', label: '1 chamchi (teaspoon)', g: 5, source: 'USDA SR Legacy: salsa verde, a ground green sauce, 2 tbsp = 30 g, so 1 tsp = 5 g' },
      { unit: 'chamcho', label: '1 tablespoon', g: 15, source: 'USDA SR Legacy: salsa verde, 2 tbsp = 30 g' },
    ],
    sources: [
      { cite: 'J Cooking Odyssey, Green chutney (mint coriander chutney)', url: 'https://www.jcookingodyssey.com/green-mint-coriander-chaat-chutney/' },
      { cite: 'Sanjana Feasts, 4 street-style Indian chutneys: mint and coriander chutney (green)', url: 'https://www.sanjanafeasts.co.uk/2020/06/4-street-style-indian-chutneys/' },
      { cite: 'USDA SR Legacy 170572 cashew nuts, oil roasted: 1 oz = 18 kernels = 28.35 g (the cashew count)' },
    ],
  },

  {
    id: 'kakdi-raita',
    name: 'Kakdi raita',
    aliases: [
      'kakdi nu raitu', 'kakdi raitu', 'kakdi nu raita', 'kakdi ka raita', 'kakri raita', 'cucumber raita', 'kheera raita',
      'kheere ka raita', 'khira raita', 'khire ka raita', 'cucumber yogurt raita', 'કાકડીનું રાઇતું', 'કાકડી રાઇતું',
      'खीरे का रायता', 'ककड़ी का रायता', 'खीरा रायता',
    ],
    group: 'Chutneys, pickles and sides',
    processing: 'whole',
    refined_carbs: false,
    // Per 360 g whole-milk yogurt, Cook with Manali's batch (A), which weighs its yogurt and its cucumber (300 g).
    // Foodviva (B) uses 1 cup thick curd (245 g) and ½ small cucumber (USDA small peeled cucumber 158 g, so 79 g;
    // piece size assumed), scaled ×1.469. Neither squeezes the cucumber's water out, and neither tempers it in oil.
    // Cumin powder ½ tsp in both. Salt: A's ¼ tsp black salt (counted as table salt) and ⅛ tsp salt; B's is "to
    // taste", so A's is used for both. A alone: 2 tbsp chopped mint (USDA spearmint, 2 tbsp = 11.4 g); B alone: 1
    // green chilli and 1 tbsp coriander leaves (USDA ¼ cup = 4 g); each at half. Left out: A's ¼ tsp chaat masala
    // (under 1 g, no USDA entry) and the chilli powder dusted on top.
    batch: [
      ['yogurt', 360], ['cucumber', 208.1], ['mint', 5.7], ['green_chilli', 2.9], ['coriander_leaves', 0.7],
      ['cumin', 1.3], ['salt', 2.25],
    ],
    cook: { dairy: 'none', veg: 'none' },
    fat: null,
    yield: {
      water_g: 0,
      loss_pct: 0,
      how: 'Grated cucumber stirred into curd, not cooked: the dish weighs what went in.',
    },
    servings: [
      katori(200, 'about 1.0 g/ml: USDA plain whole-milk yogurt 245 g per cup (1.02 g/ml), thinned by grated cucumber, which is 95% water'),
      { unit: 'serving', label: '1 serving', share: 1 / 4.4, source: 'Foodviva: 3 servings from 1 cup curd, 4.4 per 360 g' },
    ],
    sources: [
      { cite: 'Cook with Manali, Cucumber raita', url: 'https://www.cookwithmanali.com/wprm_print/cucumber-raita' },
      { cite: 'Foodviva, Cucumber raita', url: 'https://foodviva.com/chutney-raita-recipes/cucumber-raita-recipe' },
    ],
  },

  {
    id: 'boondi-raita',
    name: 'Boondi raita',
    aliases: [
      'raita', 'raitu', 'bundi raita', 'boondi nu raitu', 'boondi raitu', 'bundi nu raitu', 'boondi nu raita', 'boondi ka raita',
      'bundi ka raita', 'boondi curd', 'બુંદી રાઇતું', 'બુંદીનું રાઇતું', 'बूंदी रायता', 'बूंदी का रायता',
    ],
    group: 'Chutneys, pickles and sides',
    processing: 'processed', // the boondi is a bought, fried snack
    refined_carbs: false,
    // Per cup of curd (245 g) in both, so neither recipe is scaled: Foodviva (A) and Indian Healthy Recipes (B).
    // Boondi: ½ cup (A) and ⅓ cup (B, its first choice; "¾ cup for a softer raita" is the alternative), weighed by
    // Haldiram's boondi label (USDA branded FDC 510972: 1 cup = 35 g), so 17.5 g and 11.7 g. Roasted cumin powder ½ tsp
    // and chilli powder ¼ tsp in both. Coriander leaves 1 tbsp (A) and 2 tbsp (B; USDA ¼ cup = 4 g). Salt: A's is "to
    // taste", so B's ¼ tsp is used for both. Left out: B's optional pinches of black pepper and chaat masala, and the
    // optional water for soaking the boondi (B squeezes it out again).
    batch: [
      ['yogurt', 245], ['boondi_plain', 14.6], ['cumin', 1.05], ['chilli_powder', 0.45], ['coriander_leaves', 1.5],
      ['salt', 1.5],
    ],
    cook: { dairy: 'none' },
    fat: null, // the boondi's frying oil is inside the sub-recipe; nothing is cooked here
    yield: {
      water_g: 0,
      loss_pct: 0,
      how: 'Boondi and spices stirred into curd, not cooked: the dish weighs what went in.',
    },
    servings: [
      katori(200, 'about 1.0 g/ml: USDA plain whole-milk yogurt 245 g per cup (1.02 g/ml), with a little softened boondi'),
      { unit: 'serving', label: '1 serving', share: 1 / 2, source: 'Indian Healthy Recipes: 2 servings from 1 cup curd' },
    ],
    sources: [
      { cite: 'Foodviva, Boondi raita', url: 'https://foodviva.com/aloo-curry-recipes/boondi-raita-recipe' },
      { cite: 'Indian Healthy Recipes (Swasthi), Boondi raita', url: 'https://www.indianhealthyrecipes.com/boondi-raita/' },
      { cite: 'USDA branded FDC 510972, Haldiram’s boondi masala: 1 cup = 35 g (the boondi’s cup weight)' },
      { cite: 'Open Food Facts 8904063200464 (Haldiram’s Boondi Plain) and 8904063253248 (Haldiram’s Boondi salted): the boondi sub-recipe' },
    ],
  },

  {
    id: 'fafda-ni-kadhi',
    name: 'Fafda ni kadhi',
    aliases: [
      'fafda kadhi', 'fafda ni kadi', 'fafda kadi', 'fafda chutney', 'fafda ni chutney', 'fafda chatni',
      'fafda gathiya chutney', 'besan kadhi chutney', 'besan ni chutney', 'kadhi chutney', 'ફાફડાની કઢી', 'ફાફડાની ચટણી',
      'ફાફડા ચટણી', 'फाफड़ा चटनी', 'फाफड़ा कढ़ी',
    ],
    group: 'Chutneys, pickles and sides',
    processing: 'whole',
    refined_carbs: true, // the jaggery and sugar are just over half the carbohydrate
    // Per ¼ cup besan in both (USDA 92 g a cup, 23 g; B's 4 tbsp is the same), so neither recipe is scaled: Foodviva
    // (A) and J Cooking Odyssey (B). Sour curd ¼ cup in both (245 g a cup). Mustard seed ½ tsp (A, optional but part of
    // the vaghar) and 1 tsp (B). Sweetening: 1 tsp sugar (A, optional) and 3 tbsp jaggery (B's first choice; 4.6 g a
    // tsp), each at half. A alone: 2 green chillies, 1 tsp chopped ginger (USDA 2 g a tsp), 2 tbsp coriander leaves
    // (USDA ¼ cup = 4 g) and 1 tbsp mint (USDA spearmint 2 tbsp = 11.4 g); B instead stirs in ¼ cup of green mint and
    // coriander chutney, counted as this file's Lili chutney (60 g at USDA salsa verde's 15 g a tbsp); each at half.
    // Salt: black salt ¼ tsp (A) and ½ tsp (B), counted as table salt, plus salt "to taste" in both; the total is set at
    // about 1% of the cooked weight (salt assumed). Left out: a pinch of hing in both.
    batch: [
      ['besan', 23], ['yogurt', 61.25], ['mustard_seed', 1.5], ['sugar', 2.1], ['jaggery', 20.7], ['green_chilli', 4],
      ['ginger', 1], ['coriander_leaves', 1], ['mint', 2.85], ['@lili-chutney', 30], ['salt', 5],
    ],
    cook: { flour: 'flour_boiled', dairy: 'milk_heated', veg: 'veg_boiled' },
    // The vaghar: 1 tbsp oil in both (13.6 g); no kind named, so groundnut oil. Heavy is ×2 (assumed: no published
    // restaurant figure found).
    fat: { type: 'groundnut_oil', g: 13.6, heavy_factor: 2 },
    yield: {
      water_g: 420,
      loss_pct: 10,
      how: 'Everything plus the water (2 cups in A, 1½ cups in B; mean 420 g), less 10% boiled off in the short simmer (A boils it 5–7 minutes; assumed, as for the Gujarati kadhi and dal).',
    },
    servings: [
      { unit: 'serving', label: '1 serving (with fafda)', share: 1 / 4, source: 'Foodviva and J Cooking Odyssey: 4 servings from ¼ cup besan' },
      katori(205, 'a thin kadhi, about 1.03 g/ml (assumed: it is mostly water, as the Gujarati kadhi)'),
    ],
    sources: [
      { cite: 'Foodviva, Fafda chutney (spicy besan chutney for fafda gathiya)', url: 'https://foodviva.com/chutney-raita-recipes/fafda-chutney-recipe/' },
      { cite: 'J Cooking Odyssey, Fafda chutney (besan kadhi chutney)', url: 'https://www.jcookingodyssey.com/fafda-chutney-kadhi-ane-kacha-papya-no/' },
    ],
  },

  {
    id: 'papaiya-no-sambharo',
    name: 'Papaiya no sambharo',
    aliases: [
      'papaya no sambharo', 'papaiya sambharo', 'papaya sambharo', 'kacha papaya no sambharo', 'kacha papaiya no sambharo',
      'kachi papaya sambharo', 'raw papaya sambharo', 'green papaya sambharo', 'papaya sambhara', 'raw papaya salad gujarati',
      'પપૈયાનો સંભારો', 'કાચા પપૈયાનો સંભારો', 'પપૈયા સંભારો', 'कच्चे पपीते का संभारा', 'पपीता संभारो',
    ],
    group: 'Chutneys, pickles and sides',
    processing: 'whole',
    refined_carbs: false,
    // Per 2 cups grated raw papaya, Cooking Carnival's batch (A, "full packed"); Foodviva (B) grates 1 cup, so B is
    // scaled ×2. Neither weighs the papaya: a cup of grated papaya is counted as USDA's grated carrot, 110 g (a firm
    // grated vegetable; USDA's papaya measures are for ripe fruit, mashed or in pieces), so 220 g; A packs its cups, so
    // its papaya is probably heavier (assumed). Green chilli 1 (A) and 3–4 (B, taken as 3.5). Mustard seed 1 tsp (A)
    // and ¼ tsp (B). A alone: ⅛ tsp turmeric (B's pinch is optional), ½ tbsp sugar and ½ tbsp lemon juice (USDA 244 g a
    // cup), each at half. Salt: "to taste" in both, so about 1% of the cooked weight (salt assumed). Left out: curry
    // leaves (A) and a pinch of hing (B).
    batch: [
      ['papaya', 220], ['green_chilli', 16], ['mustard_seed', 1.5], ['turmeric', 0.19], ['sugar', 3.15],
      ['lemon_juice', 3.8], ['salt', 2.5],
    ],
    cook: { veg: 'veg_stirfry' },
    rf: { papaya: 'veg_stirfry' },
    // The vaghar: 1 tbsp oil in both (13.6 g; B's ×2 is 27.2 g); the mean, 20.4 g. No kind named, so groundnut oil.
    // Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 20.4, heavy_factor: 2 },
    yield: {
      factor: 0.96,
      of: ['papaya', 'green_chilli'],
      water_g: 30,
      how: 'The papaya and chillies keep 96% of their weight: Bognár 2002 gives carrot stewed 0.96 ± 0.01, used here by analogy for a grated firm vegetable tossed in the vaghar for 3–5 minutes (A 3–4 minutes, B 4–5 minutes covered); assumed, as Bognár has no papaya. The splash of water (2 tbsp in B, ×2; mean 30 g) is within the factor.',
    },
    servings: [
      { unit: 'serving', label: '1 serving (with fafda)', share: 1 / 5, source: 'Cooking Carnival: 5 servings from 2 cups grated papaya' },
      { unit: 'serving', label: '1 small serving', share: 1 / 8, source: 'Foodviva: 4 servings from 1 cup grated papaya, 8 per 2 cups' },
    ],
    estimated: 'Raw papaya is counted as ripe papaya (USDA has no green papaya), and it is the whole dish: green papaya has less sugar and vitamin C and more starch than these numbers show. Neither recipe weighs its papaya, so its weight is a cup measure.',
    sources: [
      { cite: 'Cooking Carnival (Dhwani Mehta), Kacha papaya no sambharo', url: 'https://www.cookingcarnival.com/papaya-no-sambharo/' },
      { cite: 'Foodviva, Papaya chutney (raw green papaya; papaya sambharo)', url: 'https://foodviva.com/chutney-raita-recipes/papaya-chutney-recipe/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): carrot stewed, 0.96' },
      { cite: 'USDA SR Legacy 170393 carrots, raw: 1 cup grated = 110 g (the grated papaya’s cup weight)' },
    ],
  },

  {
    id: 'lasan-ni-chutney',
    name: 'Lasan ni chutney',
    aliases: [
      'lasan ni chutni', 'lasan ni chatni', 'lasan chutney', 'lasun chutney', 'lahsun chutney', 'lahsun ki chutney',
      'lehsun ki chutney', 'garlic chutney', 'red garlic chutney', 'garlic chilli chutney', 'kathiyawadi lasan chutney',
      'kathiawadi garlic chutney', 'લસણની ચટણી', 'લસણ ની ચટણી', 'લસણ ચટણી', 'लहसुन की चटनी', 'लहसुन चटनी',
    ],
    group: 'Chutneys, pickles and sides',
    processing: 'whole',
    refined_carbs: false,
    // Per 75 g peeled garlic, Cooking Carnival's batch (A), which weighs it; J Cooking Odyssey (B) uses 10–12 cloves
    // (taken as 11 × 3 g, 33 g), so B is scaled ×2.273. Red chilli: A grinds 25 g dried Kashmiri chillies (USDA
    // sun-dried hot chile), B stirs in 2 tbsp chilli powder (USDA cayenne 5.3 g a tbsp, 10.6 g); each form counts at
    // half, so the chilli totals the mean of the two. A alone: 2 tbsp lemon juice (USDA 244 g a cup); B alone: 1 tbsp
    // sesame (9 g); each at half. Salt: 1 tsp (A); B's is "to taste", so A's is used for both. Neither adds oil or water
    // (B suggests a splash of either at the end, if you like).
    batch: [
      ['garlic', 75], ['red_chilli_dried', 12.5], ['chilli_powder', 12.05], ['sesame', 10.2], ['lemon_juice', 15.25],
      ['salt', 6],
    ],
    cook: { veg: 'none' },
    fat: null,
    yield: {
      water_g: 0,
      loss_pct: 0,
      how: 'Ground raw, not cooked: the chutney weighs what went in.',
    },
    servings: [
      { unit: 'chamchi', label: '1 chamchi (teaspoon)', g: 6.5, source: 'USDA SR Legacy: sriracha, a ground chilli and garlic sauce, 1 tsp = 6.5 g' },
    ],
    sources: [
      { cite: 'Cooking Carnival (Dhwani Mehta), Garlic chutney (lahsun ki chutney)', url: 'https://www.cookingcarnival.com/garlic-chutney/' },
      { cite: 'J Cooking Odyssey, Gujarati lasan ni chutney', url: 'https://www.jcookingodyssey.com/garlic-chutney-lasan-ni-chutney/' },
    ],
  },

  {
    id: 'khajur-ambli-ni-chutney',
    name: 'Khajur ambli ni chutney',
    aliases: [
      'khajur ambli chutney', 'khajur amli ni chutney', 'khajur ambli ni chatni', 'khajur imli chutney',
      'khajur imli ki chutney', 'khajoor imli chutney', 'imli khajur chutney', 'date tamarind chutney',
      'tamarind date chutney', 'date and tamarind chutney', 'meethi chutney', 'mithi chutney', 'khatti meethi chutney',
      'ખજૂર આમલીની ચટણી', 'ખજૂર આંબલીની ચટણી', 'ખજૂર આમલી ચટણી', 'खजूर इमली की चटनी', 'इमली खजूर चटनी', 'मीठी चटनी',
    ],
    group: 'Chutneys, pickles and sides',
    processing: 'whole',
    refined_carbs: true, // about half the carbohydrate is jaggery
    // The main ingredient is the fruit, dates and tamarind together: 175 g in J Cooking Odyssey's batch (A), which
    // weighs everything: tamarind pulp 100 g, dates 75 g, jaggery 100 g (A says to take out any seeds; its weights are
    // taken as what is eaten, assumed). Foodviva (B) uses ¼ cup seedless tamarind (USDA tamarind pulp 120 g a cup,
    // 30 g), ½ cup seedless dates (USDA chopped dates 147 g a cup, 73.5 g) and ½ cup jaggery (220 g a cup, 110 g):
    // 103.5 g of fruit, so B is scaled ×1.691. Chilli powder ½ tsp in both. A's 1 tsp dhana jeeru is counted as half
    // cumin, half coriander (assumed split); B has ½ tsp cumin and 1 tsp coriander powder. Salt: a pinch (A) and "to
    // taste" (B), so about 1% of the cooked weight (salt assumed). Left out: B's optional garam masala and its optional
    // vaghar (1½ tsp oil with chilli, cumin, sesame and ginger-garlic), so no fat is cooked on.
    batch: [
      ['tamarind', 75.4, 'fruit_stewed'], ['dates', 99.6, 'fruit_stewed'], ['jaggery', 143], ['chilli_powder', 1.21],
      ['cumin', 1.41], ['coriander_powder', 1.97], ['salt', 6],
    ],
    fat: null,
    yield: {
      moisture_pct: 53.7,
      water_g: 709,
      how: 'Both recipes simmer the fruit in water (200 ml in A; 3 cups in B, ×1.691; mean 709 g), sieve it and cook it down to a thick pouring sauce, so the finished chutney is taken to be 53.7% water, as USDA’s analysed plum sauce (FDC 172879), the closest sweet-sour fruit sauce (assumed). Check: B says its batch makes about 1½ cups; its solids at 53.7% water and plum sauce’s 19 g a tbsp come to about 1⅓ cups.',
    },
    servings: [
      { unit: 'chamchi', label: '1 chamchi (teaspoon)', g: 6.3, source: 'USDA SR Legacy: plum sauce, a sweet-sour fruit sauce, 1 tbsp = 19 g, so 1 tsp = 6.3 g' },
      { unit: 'chamcho', label: '1 tablespoon', g: 19, source: 'USDA SR Legacy: plum sauce, 1 tbsp = 19 g' },
    ],
    estimated: 'Both recipes sieve out the tamarind’s strings and seeds, which the build cannot take away, so fibre is a little high. Jaggery is counted as brown sugar (USDA has no jaggery).',
    sources: [
      { cite: 'J Cooking Odyssey, Sweet imli khajur chutney', url: 'https://www.jcookingodyssey.com/gujarati-imli-chutney/' },
      { cite: 'Foodviva, Date tamarind chutney (khajur imli ki chutney)', url: 'https://foodviva.com/chutney-raita-recipes/date-tamarind-chutney-recipe/' },
      { cite: 'USDA SR Legacy 172879 Sauce, plum, ready-to-serve: water 53.7 g per 100 g, 1 tbsp = 19 g (the finished moisture)' },
    ],
  },

  {
    id: 'chhundo',
    name: 'Chhundo',
    aliases: [
      'chundo', 'chhunda', 'chunda', 'keri no chhundo', 'keri no chundo', 'kairi no chhundo', 'aam ka chunda',
      'aam ka chhunda', 'mango chunda', 'mango chhundo', 'sweet grated mango pickle', 'grated mango pickle',
      'છુંદો', 'કેરીનો છુંદો', 'છૂંદો', 'छुंदा', 'आम का छुंदा', 'आम का चुंदा',
    ],
    group: 'Chutneys, pickles and sides',
    processing: 'processed', // a sugar preserve
    refined_carbs: true,
    // Per 500 g grated raw mango, J Cooking Odyssey's batch (A); Cooking Carnival (B) uses 1 kg, so B is scaled ×0.5.
    // B's card says 1 kg raw mango and then peels and grates it; its 1 kg is read as grated weight, like A's (assumed:
    // both keep the classic one-to-one ratio of mango to sugar). Sugar 500–600 g (A, taken as 550 g) and 1 kg (B).
    // Kashmiri chilli powder 1–2 tbsp (A, taken as 1½; USDA cayenne 5.3 g a tbsp) and 1 tbsp (B). Salt 25 g (A) and 2
    // tsp (B). A alone: 2 tbsp crushed cumin seed (USDA 6 g a tbsp) and 1 dried red chilli (USDA 0.5 g); B alone: 1 tsp
    // turmeric; each at half. Left out: a pinch of hing (A). A cooks it on the stove to a two-thread syrup, B in the sun
    // for three days to about one thread.
    batch: [
      ['raw_mango', 500, 'fruit_stewed'], ['sugar', 525], ['chilli_powder', 5.3], ['cumin', 6], ['salt', 15.5],
      ['turmeric', 0.75], ['red_chilli_dried', 0.25],
    ],
    // A's vaghar: 1 tbsp oil (13.6 g) for the dried chilli and hing; B uses none. The mean, 6.8 g; no kind named, so
    // groundnut oil. Heavy is ×2 (assumed: no published figure found).
    fat: { type: 'groundnut_oil', g: 6.8, heavy_factor: 2 },
    yield: {
      water_g: 0,
      loss_pct: 14,
      how: 'Mango and sugar cooked down to a thick syrup lose 14% of their weight: FSANZ AUSNUT weight-change factor for jams and conserves from raw ingredients, boiled or simmered, −14%; Bognár 2002 gives 0.85–0.86 for jams of one part fruit to one part sugar. Check: the result is about 30% water, as USDA’s analysed jams and preserves (FDC 169641, 30.5%).',
    },
    servings: [
      { unit: 'chamchi', label: '1 chamchi (teaspoon)', g: 6.7, source: 'USDA SR Legacy: jams and preserves, 1 tbsp = 20 g, so 1 tsp = 6.7 g' },
      { unit: 'chamcho', label: '1 tablespoon', g: 20, source: 'USDA SR Legacy: jams and preserves, 1 tbsp = 20 g' },
    ],
    estimated: 'Raw mango is counted as ripe mango (USDA has no green mango): raw keri has less sugar and more acid, but here the added sugar is most of the dish. Cooking Carnival’s 1 kg of mango is read as grated weight.',
    sources: [
      { cite: 'J Cooking Odyssey, Keri no chundo (chunda)', url: 'https://www.jcookingodyssey.com/instant-keri-no-chundo-gujarati-style/' },
      { cite: 'Cooking Carnival (Dhwani Mehta), Gujarati keri no chundo', url: 'https://www.cookingcarnival.com/chundo-chunda-recipe/' },
      { cite: 'FSANZ AUSNUT weight-change factors: jams and conserves, from raw ingredients, boiled or simmered, −14%' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): jams, fruit to sugar 1:1, 0.85–0.86' },
    ],
  },

  {
    id: 'methia-keri',
    name: 'Methia keri',
    aliases: [
      'methiya keri', 'methi keri', 'methia keri nu athanu', 'methiya keri nu athanu', 'methi keri nu athanu',
      'methia nu athanu', 'methia keri pickle', 'gujarati mango pickle', 'gujarati aam ka achar', 'methi aam ka achar',
      'mango methi pickle', 'મેથીયા કેરી', 'મેથિયા કેરી', 'મેથીયા કેરીનું અથાણું', 'મેથી કેરીનું અથાણું', 'मेथी आम का अचार',
      'गुजराती आम का अचार', 'athanu', 'keri nu athanu'],
    group: 'Chutneys, pickles and sides',
    processing: 'processed', // salted and preserved in oil
    refined_carbs: false,
    // Per 1 kg raw mango. Cooking Carnival (A) weighs a 3 kg batch (÷3); Mayuri's Jikoni (B) uses ¾ cup chopped peeled
    // mango (USDA mango pieces 165 g a cup, 123.75 g), scaled ×8.08. Both weights are read as cut mango (assumed; A
    // does not say whether its 3 kg is before or after taking out the stones). Fenugreek: A 750 g whole (soaked, then
    // dried completely) and 250 g split (methi kuria), 333 g in all; B 1 tbsp whole (USDA 11.1 g). Chilli powder 350 g
    // (A) and 1 tsp (B). Salt: A 150 g to draw water from the mango and 400 g in the masala; B 1 tsp. A alone: 500 g
    // split mustard (rai kuria, counted as USDA ground mustard seed) and 7 tbsp turmeric (USDA 9.4 g a tbsp); B alone:
    // 1 tbsp each of ginger and garlic paste (USDA 2 g and 2.8 g a tsp); each at half. Left out: A's 3 tbsp hing (no
    // USDA entry, well under 1% of the batch) and B's 1 tsp ready-made pickle masala (its makeup isn't given).
    batch: [
      ['raw_mango', 1000], ['fenugreek_seed', 211.5], ['mustard_seed', 83.3], ['chilli_powder', 65.6],
      ['turmeric', 11], ['ginger', 24.2], ['garlic', 33.9], ['salt', 115.9],
    ],
    cook: { veg: 'none' },
    // The oil is the fat: A heats 150 ml for the masala and 600 ml to cover the jar, 750 ml in all (13.6 g a tbsp of
    // 14.8 ml: 690 g, 23% of the mango); B heats ¼ cup (54.4 g, 44% of its mango). The mean, 334.8 g per kg. A names
    // peanut oil; B names none, so groundnut oil. Heavy is ×2 (assumed: no published figure found).
    fat: { type: 'groundnut_oil', g: 334.8, heavy_factor: 2 },
    yield: {
      factors: { raw_mango: 0.81 },
      how: 'The mango keeps 81% of its weight, the mean of the two recipes: A salts its mango, drains the water and air-dries it, and says the batch makes about 5 kg, so from 3 kg of mango, 2.47 kg of spices and salt and 0.69 kg of oil its mango keeps about 0.61 of its weight; B neither salts nor drains its mango and doesn’t cook it (1.0). The spices, salt and garlic keep all of theirs.',
    },
    servings: [
      { unit: 'chamchi', label: '1 chamchi (teaspoon)', g: 5, source: 'USDA SR Legacy: sweet pickle relish, chopped pickle, 1 tbsp = 15 g, so 1 tsp = 5 g' },
    ],
    estimated: 'Raw mango is counted as ripe mango (USDA has no green mango): raw keri has less sugar and more acid. How much water the mango loses comes from Cooking Carnival’s rounded “about 5 kg” and a no-drain recipe averaged together, and the oil level counts all the oil in the jar, including what is left behind.',
    sources: [
      { cite: 'Cooking Carnival (Dhwani Mehta), Gujarati methia keri nu athanu', url: 'https://www.cookingcarnival.com/mango-pickle-methia-keri-nu-athanu/' },
      { cite: "Mayuri's Jikoni, Methi keri nu athanu", url: 'https://mayuris-jikoni.com/2014/02/11/369-methi-keri-nu-athanu/' },
    ],
  },

  {
    id: 'gol-keri',
    name: 'Gol keri',
    aliases: [
      'gor keri', 'gol keri nu athanu', 'gor keri nu athanu', 'golkeri', 'gorkeri', 'gol keri pickle', 'katki keri',
      'kairi ni katki', 'katki kairi', 'jaggery mango pickle', 'gud aam ka achar', 'gur aam ka achar',
      'ગોળ કેરી', 'ગોળકેરી', 'ગોળ કેરીનું અથાણું', 'ગોર કેરી', 'गुड़ आम का अचार', 'गोल केरी',
    ],
    group: 'Chutneys, pickles and sides',
    processing: 'processed',
    refined_carbs: true, // most of the carbohydrate is jaggery
    // Per 250 g raw mango, J Cooking Odyssey's instant gor keri (A); Maayeka's kairi ni katki (B, a Gujarati sweet
    // mango pickle made with an equal weight of jaggery) uses ½ kg, so B is scaled ×0.5. Both weights are read as cut
    // mango (assumed). Jaggery 250 g in A and ½ kg in B. Chilli powder 3 tbsp (A; USDA cayenne 5.3 g a tbsp) and 2 tsp
    // (B). Turmeric 1 tsp (A) and ¾ tsp (B). Mustard: A's 50 g split mustard (rai kuria) and B's ½ tsp mustard seed,
    // both counted as USDA ground mustard seed. A alone: 6–8 dried dates (kharek, optional; taken as 7 × USDA's pitted
    // deglet noor date, 7.1 g), 1 tbsp crushed coriander seed (USDA 5 g), 1 tbsp whole black pepper (USDA 2.9 g a tsp),
    // 1 tsp fennel (2 g) and 1 tsp cloves (2.1 g); B alone: ½ tsp cumin and 4 dried red chillies (USDA 0.5 g each);
    // each at half. Salt: 25 g (A); B's is "to taste", so A's is used for both. Left out: hing (½ tsp in A, ¼ tsp in B)
    // and B's whole spices with no USDA piece weight (8 peppercorns, 4 cloves, ½ inch cinnamon, 1 black cardamom).
    batch: [
      ['raw_mango', 250, 'fruit_stewed'], ['jaggery', 250], ['dates', 24.85], ['mustard_seed', 25.25],
      ['chilli_powder', 8.85], ['turmeric', 2.06], ['coriander_powder', 2.5], ['black_pepper', 4.35],
      ['fennel_seed', 1], ['cloves', 1.05], ['cumin', 0.26], ['red_chilli_dried', 0.5], ['salt', 25],
    ],
    // The oil: 4 tbsp in A (1 tbsp with the mustard, 3 tbsp heated and cooled and poured in; 54.4 g) and 3 tbsp in B's
    // vaghar (40.8 g, ×0.5 = 20.4 g); the mean, 37.4 g. A names no kind and B mustard oil; counted as groundnut oil,
    // the usual Gujarati pickle oil (assumed). Heavy is ×2 (assumed: no published figure found).
    fat: { type: 'groundnut_oil', g: 37.4, heavy_factor: 2 },
    yield: {
      water_g: 0,
      loss_pct: 14,
      how: 'Mango cooked with an equal weight of jaggery loses 14% of its weight, as a jam: FSANZ AUSNUT weight-change factor for jams and conserves from raw ingredients, boiled or simmered, −14%. Both recipes cook it only briefly (A steams the salted mango for 3–4 minutes and drains it; B simmers it a few minutes until the jaggery melts, leaving a thin syrup), so the factor is an analogy (assumed).',
    },
    servings: [
      { unit: 'chamchi', label: '1 chamchi (teaspoon)', g: 6.7, source: 'USDA SR Legacy: jams and preserves, fruit in a thick sugar syrup, 1 tbsp = 20 g, so 1 tsp = 6.7 g' },
    ],
    estimated: 'Raw mango is counted as ripe mango (USDA has no green mango) and jaggery as brown sugar (USDA has no jaggery). The water lost is a jam factor, not measured for this pickle.',
    sources: [
      { cite: 'J Cooking Odyssey, Instant gor keri (sweet and spicy mango pickle)', url: 'https://www.jcookingodyssey.com/instant-raiti-gor-keri-gujarati-sweet/' },
      { cite: 'Maayeka, Kairi ni katki (sweet mango pickle)', url: 'https://maayeka.com/2018/06/kairi-ni-katki-achar.html' },
      { cite: 'FSANZ AUSNUT weight-change factors: jams and conserves, from raw ingredients, boiled or simmered, −14%' },
    ],
  },
];

// Kachumber: USDA's raw tomato, cucumber and lemon carry fibre inside their carbohydrate, so plain 4/4/9 reads ~20%
// over its energy; the build's energy check also accepts fibre at 2 kcal/g, which it meets.
const KACHUMBER = {
  id: 'kachumber',
  name: 'Kachumber',
  aliases: [
    'kachumbar', 'kachumber salad', 'kachumbar salad', 'kachumber salaad', 'cachumber', 'kuchumber', 'kachoombar',
    'onion tomato cucumber salad', 'cucumber tomato onion salad', 'indian chopped salad', 'કચુંબર', 'कचुंबर', 'कचूमर',
    'कचुंबर सलाद', 'green salad', 'onion salad', 'salad', 'kheera salad', 'veg salad', 'vegetable salad', 'mixed salad', 'garden salad', 'cucumber tomato salad', 'salad plate'],
  group: 'Chutneys, pickles and sides',
  processing: 'whole',
  refined_carbs: false,
  // The main ingredient is the three chopped vegetables together, 450 g in Indian Healthy Recipes' batch (A), which
  // weighs them: cucumber 250 g, tomato 150 g, onion 50 g. J Cooking Odyssey (B) measures by the cup: 1 cup chopped
  // tomato (USDA 180 g), 1 cup chopped cucumber (USDA peeled cucumber, 1 cup pared and chopped = 133 g, the only
  // chopped cucumber measure) and ½ cup chopped onion (USDA 160 g a cup, 80 g); 393 g, so B is scaled ×1.145.
  // Coriander leaves ¼ cup in both (USDA 4 g). Lemon: one small lemon in A, counted as the spec's 47 g of juice
  // (piece size assumed), and 1 tbsp juice in B (USDA 244 g a cup, 15.25 g). Salt ¼ tsp (A; Himalayan salt counted
  // as table salt) and ½ tsp (B). Roasted cumin powder ½ tsp (A); B's 1 tsp ground cumin and coriander is counted
  // half each (assumed split). A alone: 1 green chilli and ¼ tsp ground black pepper (USDA 2.3 g a tsp), each at half.
  // Left out: A's ⅛ tsp chilli powder sprinkled on top (a garnish). Neither adds oil.
  batch: [
    ['cucumber', 201.2], ['tomato', 178.1], ['onion', 70.8], ['green_chilli', 2], ['lemon_juice', 32.2],
    ['coriander_leaves', 4.3], ['cumin', 1.13], ['coriander_powder', 0.52], ['black_pepper', 0.29], ['salt', 2.47],
  ],
  cook: { veg: 'none' },
  fat: null,
  yield: {
    water_g: 0,
    loss_pct: 0,
    how: 'Chopped and dressed raw, not cooked: the dish weighs what went in.',
  },
  servings: [
    { unit: 'serving', label: '1 serving', share: 1 / 4, source: 'Indian Healthy Recipes: 4 servings from 450 g of vegetables' },
    katori(130, 'about 0.65 g/ml: USDA chopped raw tomato 180 g, onion 160 g and peeled cucumber 133 g per cup, weighted by the batch'),
  ],
  sources: [
    { cite: 'Indian Healthy Recipes (Swasthi), Kachumber salad', url: 'https://www.indianhealthyrecipes.com/kachumber/' },
    { cite: 'J Cooking Odyssey, Kachumber salad (Indian side salad)', url: 'https://www.jcookingodyssey.com/kachumber-salad-indian-side-salad/' },
  ],
};

DISHES.push(KACHUMBER);
