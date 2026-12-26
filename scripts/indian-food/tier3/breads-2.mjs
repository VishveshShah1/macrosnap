// Tier 3, Punjabi breads (second file): bhatura, lachha paratha and paneer paratha. Read by
// scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier3/breads-2.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (atta 120 g a cup; oil 4.5 g a teaspoon and 13.6 g a tablespoon; ghee 4.3 g and 12.8 g; sugar 4.2 g and salt
// 6 g a teaspoon; chilli powder 1.8 g and cumin 2.1 g a teaspoon; dry ginger 1.8 g a teaspoon; baking soda 4.6 g a
// teaspoon; a pinch 0.4 g; yogurt 245 g a cup; milk 244 g a cup; an Indian green chilli about 4 g; cups of 240 ml).
// Other USDA measures used: all-purpose flour (maida) 125 g a cup; semolina 167 g a cup (10.44 g a tablespoon); baking
// powder 2.3 g per ½ teaspoon; milk 15 g a tablespoon; water 14.8 g a tablespoon; butter 14.2 g a tablespoon (4.7 g a
// teaspoon); coriander leaves 4 g per ¼ cup (1 g a tablespoon). "Oil" with no kind is sunflower oil (RECIPE-SPEC, tier
// 3; assumed), and so is the oil kneaded into a dough (`oil_in_dough_sunflower`). Flour dusted on while rolling is left
// out: most of it falls off, and no recipe weighs it. Spices with no USDA entry and under about 1 g a batch after
// averaging (garam masala, amchur, ajwain, kasuri methi) are left out and named in each dish.
//
// The fat level is the cooking fat: the frying oil for bhatura, the ghee on the tawa for the parathas. Oil or ghee
// kneaded into a dough, ghee or butter spread between a lachha paratha's layers, and oil spread inside a paratha before
// its filling goes in are part of the bread (base). Butter or ghee put on a finished bread at the table is the add-on
// (`ghee-on-top`, `butter-on-top`, `makhan`).

const PANEER_NOTE =
  'Paneer is counted as USDA queso fresco (the closest fresh cheese on water, protein and fat) with the sodium of a paneer label, since USDA never analysed paneer; its amino acids show as not measured.';

const GUPTA =
  'Gupta et al. 2016, Unhealthy fat in street and snack foods in low-socioeconomic settings in India, J Nutr Educ Behav 48(4):269–279.e1, Tables 1 and 2 (bhatura, lab-analysed total fat per 100 g as sold: 10.00 rural, 19.60 urban)';
const PARATHA_MOISTURE = 'USDA SR Legacy 174076 Bread, paratha, whole wheat, commercially prepared, frozen: water 33.5 g per 100 g (the moisture)';

export const DISHES = [
  {
    id: 'bhatura',
    name: 'Bhatura',
    aliases: [
      'bhature', 'bhatoora', 'bhatoore', 'batura', 'bathura', 'bhatura bread', 'punjabi bhatura', 'instant bhatura',
      'quick bhatura', 'no yeast bhatura', 'ਭਟੂਰਾ', 'ਭਟੂਰੇ', 'भटूरा', 'भटूरे', 'fried leavened bread', 'puffed fried bread',
    ],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: true,
    // Per 260 g maida, Cook with Manali's batch (A, which weighs its 2 cups of flour at 260 g); Veg Recipes of India (B,
    // 1½ cups, at USDA's 125 g a cup 187.5 g) is scaled ×1.387. Both are quick bhature leavened with curd and baking
    // powder, no yeast. Semolina: 1½ tbsp (A, 15.66 g) and 7 tbsp (B, 73.06 g, ×1.387 = 101.32 g); the mean, 58.49 g.
    // Sugar: 1½ tsp (A, 6.3 g) and 1 tbsp (B, 12.6 g, ×1.387 = 17.47 g); the mean, 11.89 g. Salt ½ tsp in both (3 g;
    // B ×1.387 = 4.16 g); the mean, 3.58 g. Baking powder ½ tsp in both (2.3 g; B ×1.387); the mean, 2.75 g. Baking
    // soda: 2 pinches (A, 0.8 g) and ¼ tsp (B, 1.15 g, ×1.387 = 1.6 g); the mean, 1.2 g. Oil kneaded in (part of the
    // bhatura): 2 tbsp in both (27.2 g; B's "oil or ghee" taken as oil, ×1.387 = 37.72 g); the mean, 32.46 g. Curd ½
    // cup in both (122.5 g; B ×1.387 = 169.87 g); the mean, 146.18 g. A alone binds with 3–4 tbsp milk (the middle,
    // 3½ tbsp, 52.5 g), at half; B binds with water instead (in the yield).
    batch: [
      ['maida', 260], ['semolina', 58.49], ['sugar', 11.89], ['salt', 3.58], ['baking_powder', 2.75], ['baking_soda', 1.2],
      ['oil_in_dough_sunflower', 32.46], ['yogurt', 146.18], ['milk', 26.25],
    ],
    cook: { bread: 'flour_sauteed', dairy: 'milk_heated' },
    // The fried bhatura's total fat, % of the weight as eaten. Gupta et al. 2016 lab-analysed bhatura bought fresh from
    // vendors, two separately analysed sample sets in one paper: 10.00 g per 100 g in the villages (Table 1) and 19.60 g
    // in the urban slum (Table 2). Normal is their mean, 14.8; light the lower, 10.0; heavy the higher, 19.6. The build
    // takes out the dough's own fat (the kneaded oil, the curd's and the flour's), so only the frying oil changes with
    // the level. "Oil" for deep frying with no kind (A says vegetable or canola), so sunflower oil (assumed). Not used:
    // three Open Food Facts labels for bhatura sold in the US (Haldiram's 8904063224699, 10.8 g fat; Deep 0011433150286,
    // 14.5 g; Laxmi 0723246288895, 18.5 g per 100 g). Their records don't say whether the bread is sold fried or as
    // frozen dough to fry at home, so they stay candidates (they fall inside the 10.0–19.6 range).
    fat: { type: 'sunflower_oil', total_fat_pct: { light: 10.0, normal: 14.8, heavy: 19.6 } },
    yield: {
      moisture_pct: 32.4,
      water_g: 35.9,
      how: 'A fried bhatura is taken to be 32.4% water, the mean of USDA’s two analysed frybreads (SR Legacy 167635 Navajo, 31.6%; 167655 Apache, 33.1%): like bhatura they are soft white-flour doughs leavened with baking powder, rolled into rounds and deep-fried until puffed (the closest analysed food; the match is assumed, and no analysed bhatura was found). USDA FNDDS’s puri (2707714), a thinner unleavened whole-wheat bread, is 28.0% water. Water in: B’s 3–4 tbsp (the middle, 51.8 g, ×1.387 = 71.8 g), at half, 35.9 g; A binds with milk.',
    },
    servings: [
      { unit: 'bhatura', label: '1 bhatura', share: 1 / 8, source: 'Cook with Manali and Veg Recipes of India: 8 bhature per batch' },
      { unit: 'bhatura', label: '1 bhatura (street stall)', g: 52, source: 'Gupta et al. 2016, Table 2: a bhatura as sold by urban vendors weighed 52.04 g' },
    ],
    estimated: 'The frying fat comes from two street samples in one study (10.0 and 19.6 g per 100 g), not from home-fried bhature. The moisture is that of USDA’s analysed frybread, the closest leavened deep-fried white-flour bread; no analysed bhatura was found.',
    sources: [
      { cite: 'Cook with Manali, How to make bhatura', url: 'https://www.cookwithmanali.com/how-to-make-bhatura/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Bhatura recipe (quick bhature)', url: 'https://www.vegrecipesofindia.com/bhatura-recipe-bhature-bhatura/' },
      { cite: GUPTA, url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4826272/' },
      { cite: 'USDA SR Legacy 167635 Frybread, made with lard (Navajo), water 31.6 g, and 167655 Frybread, made with lard (Apache), water 33.1 g per 100 g (the moisture)' },
    ],
  },

  {
    id: 'lachha-paratha',
    name: 'Lachha paratha',
    aliases: [
      'laccha paratha', 'lacha paratha', 'lachha parantha', 'laccha parantha', 'lachha parotha', 'lachedar paratha',
      'lachhedar paratha', 'lachchedar paratha', 'punjabi lachha paratha', 'whole wheat lachha paratha', 'ਲੱਛਾ ਪਰੌਂਠਾ',
      'ਲੱਛੇਦਾਰ ਪਰੌਂਠਾ', 'लच्छा पराठा', 'लच्छेदार पराठा', 'multi-layered paratha', 'pleated paratha', 'tandoori paratha', 'pudina paratha'],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: false,
    // Per 240 g atta (2 cups), Tarla Dalal's batch (A); Tea for Turmeric (B, which weighs its 2 cups of atta at 280 g,
    // its salt at 3 g and its water at 227 g) is scaled ×0.857. Both are all-atta doughs. Fat that stays in the bread:
    // A rubs 2 tbsp ghee into the dough (25.6 g) and spreads 1 tsp ghee on each of its 7 rolled circles before pleating
    // (7 tsp, 30.1 g), 55.7 g of ghee_in_dough; B kneads in none and spreads about 2 tsp of salted butter on each of its
    // 6 (12 tsp, 56.4 g, ×0.857 = 48.34 g). Each fat is its own ingredient, used by one recipe, so each counts at half,
    // as tier 1's bhakhri does: 27.85 g ghee and 24.17 g butter. Salt: A's is "to taste", so B's weighed 3 g (×0.857 =
    // 2.57 g) is used for both.
    batch: [['atta', 240], ['ghee_in_dough', 27.85], ['butter_salted', 24.17], ['salt', 2.57]],
    cook: { bread: 'flour_baked' },
    // The ghee on the tawa: 1 tsp for each of A's 7 parathas (A lists 7 tsp for cooking, 30.1 g). B puts 1–2 tsp of
    // butter on top of each of its 6 as it goes on the tawa (the middle, 1½ tsp), flips it and butters the other side;
    // the second side is taken to get the same (assumed: B gives no second amount), so 3 tsp a paratha, 18 tsp, counted
    // as ghee at 4.3 g a tsp, 77.4 g, ×0.857 = 66.34 g. The mean, 48.22 g. The butter B adds to dry spots "as needed" is
    // not counted. A names ghee, and B allows ghee in place of butter, so ghee. Heavy is ×2 (assumed: no published
    // restaurant or dhaba figure found).
    fat: { type: 'ghee', g: 48.22, heavy_factor: 2 },
    yield: {
      moisture_pct: 33.5,
      water_g: 157.3,
      how: 'A cooked lachha paratha is taken to be 33.5% water, as USDA’s analysed whole-wheat paratha (FDC 174076), a layered, commercially made frozen paratha and the closest analysed bread. Water in: about ½ cup in A (120 g) and B’s weighed 227 g (×0.857 = 194.6 g); mean 157.3 g.',
    },
    servings: [
      { unit: 'paratha', label: '1 lachha paratha (6 in)', share: 1 / 7, source: 'Tarla Dalal: 7 lachha parathas of 6 in from 2 cups (240 g) atta' },
      { unit: 'paratha', label: '1 large lachha paratha', share: 46.67 / 240, source: 'Tea for Turmeric: 6 parathas from 280 g atta, 46.7 g atta each' },
    ],
    estimated: 'Tea for Turmeric measures the butter for one side of each paratha on the tawa (1–2 tsp); the second side is assumed to get the same, and its butter is counted as ghee. The two recipes’ tawa fat differs about twofold, so normal sits between a lean and a rich home paratha.',
    sources: [
      { cite: 'Tarla Dalal, Lachha paratha (Punjabi lachedar paratha)', url: 'https://www.tarladalal.com/lachha-paratha/' },
      { cite: 'Tea for Turmeric, Easy lachha paratha (homestyle)', url: 'https://www.teaforturmeric.com/lachha-paratha/' },
      { cite: PARATHA_MOISTURE },
    ],
  },

  {
    id: 'paneer-paratha',
    name: 'Paneer paratha',
    aliases: [
      'paneer parantha', 'paneer parotha', 'paneer ka paratha', 'paneer da paratha', 'paneer de parathe', 'paneer ke parathe',
      'punjabi paneer paratha', 'stuffed paneer paratha', 'paneer stuffed paratha', 'ਪਨੀਰ ਪਰੌਂਠਾ', 'ਪਨੀਰ ਦਾ ਪਰੌਂਠਾ',
      'पनीर पराठा', 'पनीर का पराठा', 'पनीर के पराठे', 'cottage cheese paratha', 'cottage cheese stuffed paratha',
    ],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: false,
    // Per 250 g atta, Indian Healthy Recipes' batch (A, which weighs its atta and paneer); Cook with Manali (B, 260 g
    // atta and 200 g paneer, both weighed) is scaled ×0.9615. Paneer, grated or crumbled raw into the filling: 250 g (A)
    // and 200 g (B, ×0.9615 = 192.3 g); the mean, 221.15 g. Oil kneaded in: 1 tbsp (A, 13.6 g) and 2 tsp (B, 9 g, its
    // avocado oil counted as sunflower as tier 2 does, ×0.9615 = 8.65 g); the mean, 11.13 g. B alone spreads ¼ tsp oil on
    // each of its 8 rolled discs before the filling goes in (2 tsp, 9 g, ×0.9615 = 8.65 g), counted at half and kept in
    // the paratha as oil_in_base_sunflower: 4.33 g. Salt, dough and filling: ¼ + ½ tsp (A, 4.5 g) and ½ + ⅜ tsp (B,
    // 5.25 g, ×0.9615 = 5.05 g); the mean, 4.77 g. Coriander leaves 3 tbsp (A, 3 g) and 2 tbsp (B, 2 g, ×0.9615); the
    // mean, 2.46 g. Green chilli 1–2 (A, 6 g) and 1 (B, 4 g, ×0.9615); the mean, 4.92 g. A alone: ½–¾ tsp Kashmiri chilli
    // powder (the middle, 1.13 g), ¾ tsp roasted cumin powder (1.58 g) and ⅓ tsp dry ginger (0.6 g); each at half. Left
    // out: garam masala (A ¾–1 tsp, B ¼ tsp; about 1 g after averaging), A's amchur and its optional ajwain and kasuri
    // methi, and B's ⅛ tsp ajwain.
    batch: [
      ['atta', 250], ['oil_in_dough_sunflower', 11.13], ['oil_in_base_sunflower', 4.33], ['paneer', 221.15],
      ['coriander_leaves', 2.46], ['green_chilli', 4.92], ['chilli_powder', 0.56], ['cumin', 0.79], ['dry_ginger', 0.3],
      ['salt', 4.77],
    ],
    cook: { bread: 'flour_baked', veg: 'veg_steamed' },
    // Paneer cooked inside the dough on the tawa: USDA's retention table has no class for that, so its closest, cheese
    // cooked with liquid (the filling steams in its own moisture inside the paratha), is used.
    rf: { paneer: 'cheese_cooked' },
    // The ghee on the tawa: 2–3 tbsp of ghee for A's 8 parathas (the middle, 2½ tbsp, 32 g); B applies about ¼ tsp of
    // oil to the first side of each of its 8 and oil "on the other side as well", taken as the same ¼ tsp (assumed), so
    // 4 tsp, counted as ghee at 4.3 g a tsp, 17.2 g, ×0.9615 = 16.54 g. The mean, 24.27 g. A names ghee; B's oil is
    // counted as ghee, the usual fat for a Punjabi paratha. Heavy is ×2 (assumed: no published restaurant or dhaba figure
    // found).
    fat: { type: 'ghee', g: 24.27, heavy_factor: 2 },
    yield: {
      moisture_pct: 33.5,
      water_g: 191.5,
      how: 'A cooked paneer paratha is taken to be 33.5% water, as USDA’s analysed whole-wheat paratha (FDC 174076), the closest analysed bread. The paneer filling is far drier than a potato or radish one, and FSANZ AUSNUT’s weight-change factor for savoury filled breads (bread with cheese etc.), pan-fried, −19%, applied to everything that goes in with the kneading water and tawa ghee gives about the same, 35% water. Water in: ½–¾ cup in A’s list, of which she says she uses 210 ml (210 g), and about ¾ cup in B (180 g, ×0.9615 = 173 g); mean 191.5 g.',
    },
    servings: [
      { unit: 'paratha', label: '1 paneer paratha', share: 1 / 8, source: 'Indian Healthy Recipes and Cook with Manali: 8 parathas from 250–260 g atta' },
      { unit: 'paratha', label: '1 large paneer paratha', share: 1 / 6, source: 'Indian Healthy Recipes: the two-disc method makes 6 large parathas from the same batch' },
    ],
    estimated: `${PANEER_NOTE} The paneer's vitamin losses use USDA's class for cheese cooked with liquid, the closest to a filling steamed inside the dough on the tawa.`,
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Paneer paratha', url: 'https://www.indianhealthyrecipes.com/paneer-paratha/' },
      { cite: 'Cook with Manali, Paneer paratha', url: 'https://www.cookwithmanali.com/paneer-paratha/' },
      { cite: PARATHA_MOISTURE },
      { cite: 'FSANZ AUSNUT 2011–13 recipe weight-change factors: savoury filled or topped breads (bread with cheese, bacon, vegetables, fruit etc.), pan-fried, −19% (a cross-check of the moisture)' },
    ],
  },
];
