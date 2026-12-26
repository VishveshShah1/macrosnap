// Tier 1 pilot: five dishes written to RECIPE-SPEC.md before the rest of the Gujarati list is handed out.
// Read by scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier1/pilot.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow the spec's
// table (oil 13.6 g a tablespoon, salt 6 g a teaspoon, and so on); any other measure names its USDA food.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

export const NEW_INGREDIENTS = {
};

export const DISHES = [
  {
    id: 'ringan-bateta-nu-shaak',
    name: 'Ringan bateta nu shaak',
    aliases: [
      'ringan batata nu shaak', 'ringan bataka nu shaak', 'ringna bateta nu shaak', 'ringna batata nu shaak',
      'ringan bateta nu shak', 'ringan bateta', 'ringna bateta', 'ringan batata', 'aloo baingan', 'aloo baingan sabzi',
      'baingan aloo', 'brinjal potato sabzi', 'eggplant potato curry', 'aubergine potato curry',
      'રીંગણ બટેટાનું શાક', 'રીંગણ બટાકાનું શાક', 'आलू बैंगन', 'आलू बैंगन की सब्जी',
    ],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Both recipes count their vegetables in pieces and give no weights (A's card has a metric toggle, but it shows
    // pieces too). Potatoes use an Indian recipe's own weighing: Indian Healthy Recipes' samosa weighs 4 medium
    // potatoes at 500 g, 125 g each, far below USDA's 213 g. The brinjal and tomato are USDA sizes (assumed).
    // Per one big brinjal: both recipes use one, counted as USDA's whole eggplant, unpeeled, 548 g, so recipe B
    // needs no scaling. Potato: J Cooking Odyssey (A) peels 3 medium (125 g each, less USDA's skin share, 38 of
    // 213 g: 308 g); Bhavna's Kitchen (B) chops 1 big, unpeeled (125 g × USDA's large-to-medium ratio 369/213:
    // 217 g, assumed); mean 262 g. Tomato: A uses
    // ⅓ cup tinned crushed tomato (USDA ½ cup = 121 g, so 81 g), B one big fresh tomato (USDA large, 182 g); each
    // counts at half. Garlic: 3 cloves (A, 9 g) and 1 tsp paste (B, USDA 2.8 g). Ginger: 1 tbsp paste (B, USDA 2 g a
    // tsp, 6 g); A's "1 inch" is taken as the same 6 g (assumed). Dhana jeeru, 3 tsp in both, is counted as half
    // coriander and half cumin (assumed split). Mustard seed 1 tsp (A) and ½ tbsp (B). Turmeric 1 tsp (A) and ½ tsp
    // (B). B's chilli powder and green chilli are "to taste", so A's amounts are used for both (2 tsp; 2 chillies),
    // as the spec does for salt. Sugar: B's first choice, 1½ tbsp brown sugar packed (USDA 4.6 g a tsp, 20.7 g),
    // counted at half. Coriander leaves: A's 3 tbsp chopped (USDA ¼ cup = 4 g); B gives no amount, so A's is used.
    // Salt: both say "to taste", so 10 g, about 1% of the cooked weight (salt assumed). Left out: hing (½ tsp in A,
    // a pinch in B), ¼ tsp garam masala (A, no USDA entry), and B's whole dried chillies ("if available").
    batch: [
      ['brinjal', 548], ['potato', 262, 'potato_boiled'], ['tomato', 91], ['tomato_crushed_canned', 40.4],
      ['garlic', 5.9], ['ginger', 6], ['green_chilli', 8], ['turmeric', 2.25], ['chilli_powder', 3.6],
      ['coriander_powder', 2.7], ['cumin', 3.15], ['mustard_seed', 2.5], ['jaggery', 10.35], ['coriander_leaves', 3],
      ['salt', 10],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled', tomato_crushed_canned: 'tomato_boiled' },
    // Oil: 3 tbsp (40.8 g) in both recipes, 4.1% of the vegetables; no kind named, so groundnut oil. Heavy is ×2
    // (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 40.8, heavy_factor: 2 },
    yield: {
      factor: 0.76,
      of: ['brinjal', 'tomato', 'tomato_crushed_canned', 'garlic', 'ginger', 'green_chilli'],
      water_g: 90,
      how: 'Brinjal, tomato and the aromatics keep 76% of their weight (Bognár 2002, fruit vegetables stewed, 0.76 ± 0.09; his egg-plant row alone is 0.80 ± 0.05). Peeled potato keeps all of its weight (Bognár 2002: potato without peel boiled 1.00, stewed 1.05); spices, sugar and salt keep theirs. The water (¼ cup in A’s Instant Pot method, ½ cup in B; mean 90 g) is within those factors, which Bognár gives without cooking water.',
    },
    servings: [
      katori(132, 'about 0.66 g/ml, judged: USDA boiled potato is 156 g a cup (0.66 g/ml) and cooked eggplant cubes 99 g a cup (0.41 g/ml), but the brinjal softens into the masala and fills the gaps'),
    ],
    sources: [
      { cite: 'J Cooking Odyssey, Ringan bateta nu shaak', url: 'https://www.jcookingodyssey.com/ringan-bateta-nu-shaak/' },
      { cite: "Bhavna's Kitchen, Ringan bateta nu shaak", url: 'https://bhavnaskitchen.com/wprm_print/11533' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): fruit vegetables and egg-plants stewed; potato boiled and stewed' },
      { cite: 'Indian Healthy Recipes, Samosa: 4 medium potatoes weighed at 500 g (the potato size)', url: 'https://www.indianhealthyrecipes.com/samosa-recipe-make-samosa/' },
    ],
  },

  {
    id: 'samosa',
    name: 'Samosa',
    aliases: [
      'samosas', 'samoosa', 'aloo samosa', 'punjabi samosa', 'potato samosa', 'aloo matar samosa', 'potato pea samosa',
      'bateta samosa', 'batata samosa', 'સમોસા', 'સમોસો', 'समोसा', 'आलू समोसा', 'पंजाबी समोसा',
    ],
    group: 'Farsan, fried',
    processing: 'processed',
    refined_carbs: true, // about two thirds of the carbohydrate is maida
    // Per 500 g potatoes as bought, Indian Healthy Recipes' batch (A); Ministry of Curry (B, 454 g) is scaled ×1.101.
    // Both peel their potatoes (A before or after boiling, B after steaming): the peeled cooked potato is 0.80 of the
    // raw weight, Bognár 2002's edible-part yield for potato boiled in its peel, so 400 g. Dough: maida 250 g (A) and
    // 240 g (B), both weighed by the recipe; fat kneaded in, ¼ cup oil (A, 54.4 g) and 4 tbsp ghee (B, 51.2 g), each
    // counting at half as its own ingredient; water 6 tbsp (A, 90 ml) and ½ cup (B, 100 ml); B's 1 tbsp fine sooji
    // (USDA 167 g a cup). Filling: ½ cup peas in both (USDA raw peas 145 g a cup; B marks them optional, but they
    // are half the dish's name); 1 tbsp oil to temper the filling in both (the smaller cooking fat, oil_in_base);
    // ginger 1 tbsp (A) and 2 tsp (B, USDA 2 g a tsp); green chilli 1–2 (A, taken as 1.5 × 4 g) and 2 tsp minced (B,
    // USDA ½ cup chopped = 75 g); coriander leaves 4 tbsp (A) and 2 tbsp (B, USDA ¼ cup = 4 g); lemon juice 1 tsp (A)
    // and 1 tbsp (B, USDA 244 g a cup); cumin ¾ tsp seed and ½ tsp ground (A), 1 tsp seed (B); fennel ½ tsp ground (A,
    // optional) and 1 tsp seed (B); chilli powder ¾ tsp (A) and ½ tsp (B); coriander seed 1 tsp and turmeric ¼ tsp
    // (B only, at half). Salt: ¾ + ½ tsp table salt (A, 7.5 g); B's 1 + 1½ tsp is kosher salt, weighed by the label
    // of Morton coarse kosher salt (USDA branded FDC 2013041: ¼ tsp = 1.2 g), 12 g. Left out: ajwain (¾ tsp in A, ½ tsp
    // in B; no USDA entry), garam masala (under 1 tsp in each, no USDA entry) and hing.
    batch: [
      ['maida', 257.2], ['semolina', 5.8], ['oil_in_dough', 27.2], ['ghee_in_dough', 28.2],
      ['potato', 400, 'potato_boiled_skin'], ['peas', 76.2], ['oil_in_base', 14.3], ['ginger', 5.2],
      ['green_chilli', 6.4], ['coriander_leaves', 3.1], ['lemon_juice', 11], ['cumin', 2.5], ['fennel_seed', 1.6],
      ['chilli_powder', 1.2], ['coriander_powder', 1], ['turmeric', 0.4], ['salt', 10.4],
    ],
    cook: { bread: 'flour_sauteed', veg: 'veg_stirfry' },
    // Deep-fried: the fried samosa's TOTAL fat, % of the weight as eaten. Normal is the mean of three published
    // figures, light the lowest, heavy the highest: Gupta et al. 2016 lab-analysed potato samosas bought fresh from
    // street vendors, 29.62 (rural Haryana) and 29.19 (urban Delhi slum), two figures from one paper; USDA FNDDS 2021-2023 food 58124500
    // (Samosa, pastry with potatoes and peas), 17.47, a recipe with 100 g of frying oil in 846 g. Frozen samosa labels
    // (USDA branded and Open Food Facts, about 4–16% fat) are left out: they give the product as packaged, before the
    // buyer bakes or fries it, not as eaten, and most are below the fat this recipe's dough and filling already carry.
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 17.47, normal: 25.43, heavy: 29.62 } },
    yield: {
      eaten_change_pct: -15,
      water_g: 100,
      how: 'Everything that goes in, plus the dough water (90 ml in A, 100 ml in B, mean 100 g), loses 15% as eaten: FSANZ AUSNUT weight-change factor for savoury pastry pies, rolls, samosas and envelopes, fried (the oil taken up is inside that figure).',
    },
    servings: [
      { unit: 'samosa', label: '1 large samosa', share: 1 / 10, source: 'Indian Healthy Recipes: 10 large samosas from 500 g potatoes' },
      { unit: 'samosa', label: '1 samosa', share: 1 / 13.2, source: 'Ministry of Curry: 12 samosas from 454 g potatoes, 13.2 per 500 g' },
    ],
    estimated: 'Normal fat leans towards street samosas: two of the three published figures are street samples (about 29.5%), one a USDA recipe (17.5%). A lightly fried home samosa is nearer light.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Samosa recipe (Punjabi potato samosa)', url: 'https://www.indianhealthyrecipes.com/samosa-recipe-make-samosa/' },
      { cite: 'Ministry of Curry (Archana Mundhe), Punjabi samosa', url: 'https://ministryofcurry.com/punjabi-samosa/' },
      { cite: 'Gupta et al., J Nutr Educ Behav 2016;48(4):269–279.e1, doi:10.1016/j.jneb.2015.11.006 (samosa total fat, Tables 1 and 2)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4826272/' },
      { cite: 'USDA FNDDS 2021-2023, food 58124500 Samosa (FDC 2708730): 17.47 g fat per 100 g', url: 'https://fdc.nal.usda.gov/food-details/2708730/nutrients' },
      { cite: 'FSANZ AUSNUT weight-change factors: savoury pastry, pies, rolls, samosas and envelopes, baked or fried, −15%' },
      { cite: 'USDA branded FDC 2013041, Morton coarse kosher salt (¼ tsp = 1.2 g), for B’s kosher salt' },
    ],
  },

  {
    id: 'sooji-no-sheero',
    name: 'Sooji no sheero',
    aliases: [
      'sooji no siro', 'sooji no shiro', 'suji no sheero', 'rava no sheero', 'rava sheero', 'rava sheera',
      'sooji sheera', 'suji sheera', 'sooji halwa', 'suji halwa', 'suji ka halwa', 'sooji ka halwa', 'semolina halwa',
      'semolina sheera', 'સોજીનો શીરો', 'રવાનો શીરો', 'सूजी का हलवा', 'रवा शीरा', 'sheero', 'sheera', 'shiro'],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true,
    // Per 90 g sooji, Cook with Manali's batch (A), which weighs its sooji and sugar; Mayuri's Jikoni (B, ½ cup sooji,
    // USDA 167 g a cup, 83.5 g) is scaled ×1.078. Liquid: ¾ cup milk and ¾ cup water (A; USDA milk 244 g a cup) and
    // 1½ cups milk (B). Sugar: 75 g (A) and ⅓ cup (B, 200 g a cup). Cardamom ⅛ tsp (A) and ½ tsp (B). B alone adds
    // 2 tbsp each of slivered almonds (USDA 108 g a cup slivered), pistachio slivers (USDA 123 g a cup of kernels)
    // and raisins (USDA 145 g a cup), and ⅛ tsp saffron (USDA 0.7 g a tsp), each at half. A's cashews are an
    // optional garnish, left out.
    batch: [
      ['semolina', 90], ['milk', 288.8], ['sugar', 73.5], ['almonds', 7.3], ['pistachios', 8.3], ['raisins', 9.8],
      ['cardamom', 0.7], ['saffron', 0.05],
    ],
    cook: { bread: 'flour_sauteed', dairy: 'milk_heated' },
    // The ghee is structural. Normal: ½ cup (A, the first choice on the card; 12.8 g a tbsp, 102.4 g) and ¼–⅓ cup
    // (B, taken as the middle, 59.7 g, ×1.078 = 64.4 g); the mean, 83.4 g. Heavy: J Cooking Odyssey's Satyanarayan
    // prasad siro, a festive recipe, uses a cup of ghee to a cup of semolina (204.8 g to 167 g), so 110.4 g for 90 g
    // sooji. Ministry of Curry and Herbivore Cucina also describe equal sooji and ghee as the puja version.
    fat: { type: 'ghee', g: 83.4, heavy_g: 110.4 },
    yield: {
      water_g: 90,
      loss_pct: 12,
      how: 'Everything plus the water (¾ cup in A, none in B, mean 90 g), less 12% boiled off: Bognár 2002 gives semolina pudding 0.88 ± 0.04, the nearest published figure. It is a thinner German milk pudding and Bognár leaves cooking water out, so applying it to the sheero’s milk and water together is an assumption.',
    },
    servings: [
      { unit: 'serving', label: '1 serving', share: 1 / 4, source: 'Cook with Manali: 4 servings from 90 g sooji' },
      katori(170, 'about 0.85 g/ml, judged: USDA cooked Cream of Wheat, a smooth semolina porridge, is 245 g a cup (1.02 g/ml); sheero is stiffer, with separate grains'),
    ],
    sources: [
      { cite: 'Cook with Manali, Sooji halwa', url: 'https://www.cookwithmanali.com/wprm_print/sooji-halwa-easy-20-minute-recipe' },
      { cite: "Mayuri's Jikoni, Sheero (sooji ka halwa)", url: 'https://mayuris-jikoni.com/wprm_print/sheero-sooji-ka-halwa' },
      { cite: 'J Cooking Odyssey, Sooji no siro (Satyanarayan prasad): heavy ghee', url: 'https://www.jcookingodyssey.com/sooji-no-siro-satyanarayan/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): semolina pudding, 0.88' },
    ],
  },

  {
    id: 'vaghareli-rotli',
    name: 'Vaghareli rotli',
    aliases: [
      'vagharela rotli', 'vagharel rotli', 'vaghareli roti', 'vagharela roti', 'vagharelu rotli', 'dahiwali roti',
      'dahi wali roti', 'curd roti', 'leftover roti in yogurt', 'વઘારેલી રોટલી', 'વઘારેલ રોટલી', 'दही वाली रोटी', 'वघारेली रोटी',
    ],
    group: 'Breakfast and street snacks',
    processing: 'processed',
    refined_carbs: false,
    // The usual Gujarati version: torn rotli simmered in a thin, tempered yogurt gravy (Mayuri's Jikoni, Indiaphile,
    // Sanjeev Kapoor and Tarla Dalal all make it this way; the dry, poha-like version is a different dish). Per 7
    // rotli, Mayuri's Jikoni's batch (A: 6–8, taken as 7); Indiaphile (B: "about 3–4", taken as 3.5) is scaled ×2.
    // A rotli is the rotli dish's own 1 rotli: 18 g atta, 25.8 g cooked. Yogurt: 1 cup (A, 245 g) and ¼ cup (B).
    // Garlic: 4–6 cloves (A, taken as 5) and 4 cloves (B). Green chilli: 1–2 (A, 1.5) and 1 (B). Cumin seed ½ tsp (A)
    // and 1 tsp (B); turmeric ¼ tsp (A) and ½ tsp (B). A alone has 1 tsp ginger paste and ½ tsp mustard seed; B alone
    // 1½ tbsp besan (92 g a cup) and ½ tsp chilli powder; each at half. Salt: A's ¾–1 tsp (5.25 g); B lists none, so
    // A's is used for both. Coriander leaves: A's 3 tbsp (USDA ¼ cup = 4 g); B gives no amount, so A's is used.
    // Left out: hing (optional in A), curry leaves (B).
    batch: [
      ['@rotli', 180.6], ['yogurt', 183.8], ['besan', 8.6], ['garlic', 19.5], ['ginger', 1], ['green_chilli', 7],
      ['cumin', 2.6], ['mustard_seed', 0.5], ['turmeric', 1.9], ['chilli_powder', 0.9], ['coriander_leaves', 3],
      ['salt', 5.25],
    ],
    cook: { dairy: 'milk_heated', flour: 'flour_boiled', veg: 'veg_boiled' },
    // The vaghar: 1 tbsp oil in both (13.6 g; B's ×2 is 27.2 g); the mean, 20.4 g. No kind named, so groundnut oil.
    // Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 20.4, heavy_factor: 2 },
    yield: {
      water_g: 660,
      loss_pct: 10,
      how: 'Everything plus the water (2–3 cups in A, taken as 2½; 1½ cups in B, ×2; mean 660 g), less 10% boiled off in the short simmer (assumed, as for dal and kadhi).',
    },
    servings: [
      katori(205, 'about 1.03 g/ml (assumed: a thin yogurt gravy, as the kadhi, with soaked rotli pieces)'),
      { unit: 'rotli', label: 'made from 1 rotli', share: 1 / 7, source: "Mayuri's Jikoni's batch is 7 rotli (6–8)" },
    ],
    sources: [
      { cite: "Mayuri's Jikoni, Vaghareli rotli", url: 'https://mayuris-jikoni.com/wprm_print/vaghareli-rotli' },
      { cite: 'Indiaphile, Vaghareli rotli', url: 'https://indiaphile.info/wprm_print/15426' },
    ],
  },

  {
    id: 'chhaas',
    name: 'Chhaas',
    aliases: [
      'chaas', 'chhash', 'chaach', 'chhachh', 'masala chaas', 'masala chhaas', 'masala chaach', 'spiced buttermilk',
      'masala buttermilk', 'indian buttermilk', 'mattha', 'છાશ', 'મસાલા છાશ', 'छाछ', 'मसाला छाछ', 'मट्ठा', 'sambharam', 'buttermilk'],
    group: 'Drinks',
    processing: 'whole',
    refined_carbs: false,
    // Per 1 cup yogurt (245 g), Indian Veggie Delight's batch (A); Indian Healthy Recipes (B, ¾ cup) is scaled ×4/3.
    // Both are untempered: plain yogurt blended with water and seasoning, so there is no cooking fat. Water: 2 cups (A)
    // and 1¾ cups (B). Mint: 2–3 leaves (A, USDA 2 leaves = 0.3 g) and ¼ cup (B, weighed by the recipe at 4–5 g).
    // Coriander leaves 1 tbsp in both (USDA ¼ cup = 4 g). Green chilli: ½ (A, optional) and 1 small (B), 4 g each.
    // Ginger: ½ inch (A) and ½–¾ inch (B), taken as 6 g an inch (assumed; USDA weighs ginger by the teaspoon or the
    // slice). Roasted cumin powder ½ tsp (A) and ¾ tsp (B). Salt: ½ tsp black salt and ¼ tsp salt (A), ⅓ tsp black
    // salt and ¼ tsp salt (B); black salt is counted as table salt (assumed). B alone adds 1–2 tbsp lemon juice (optional, "skip if the
    // yogurt is sour"; taken as 1½ tbsp, USDA 244 g a cup), at half. Left out: chaat masala (optional in both, under
    // 1 g, no USDA entry).
    batch: [
      ['yogurt', 245], ['mint', 3.2], ['coriander_leaves', 1.2], ['green_chilli', 3.7], ['ginger', 4], ['cumin', 1.6],
      ['lemon_juice', 15.3], ['salt', 4.6],
    ],
    cook: { dairy: 'none', veg: 'none' },
    fat: null,
    yield: {
      water_g: 520,
      loss_pct: 0,
      how: 'Everything plus the water (2 cups in A, 1¾ cups in B ×4/3; mean 520 g): blended, not cooked, so nothing is lost.',
    },
    servings: [
      { unit: 'glass', label: '1 glass', share: 1 / 3, source: 'Indian Veggie Delight: 3 servings from 1 cup yogurt' },
      { unit: 'cup', label: '1 cup (240 ml)', g: 245, source: 'USDA SR Legacy: whole buttermilk, 1 cup = 245 g (a thin cultured-milk drink, the same density)' },
    ],
    sources: [
      { cite: 'Indian Veggie Delight (Bhavana Patil), Masala chaas', url: 'https://www.indianveggiedelight.com/masala-chaas/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Chaas recipe (Indian buttermilk)', url: 'https://www.indianhealthyrecipes.com/wprm_print/chaas-recipe-indian-buttermilk' },
    ],
  },
];
