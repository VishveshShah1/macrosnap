// Tier 4, everything else: the Kerala and Tamil vegetable sides of "Sambar, rasam and sides" (avial, beans poriyal,
// cabbage thoran, Kerala vegetable stew). Read by scripts/build-indian-dishes.mjs (check with
// --only scripts/indian-food/tier4/kerala-veg.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil and coconut oil 13.6 g a tablespoon and 4.5 g a teaspoon; salt 6 g a teaspoon; turmeric 3.0 g, chilli
// powder 1.8 g, cumin 2.1 g and mustard seed 2.0 g a teaspoon; an Indian green chilli about 4 g; a garlic clove 3 g;
// yogurt 245 g a cup; cups of 240 ml). Any other measure names its USDA food: grated fresh coconut 80 g a cup (USDA
// shredded raw coconut, so 5 g a tablespoon), coconut milk 240 g a cup, urad dal 207 g a cup (USDA raw mungo beans,
// 4.3 g a teaspoon) and chana dal 200 g a cup (USDA raw chickpeas, 4.2 g a teaspoon), a sun-dried red chilli 0.5 g,
// black pepper 2.3 g a teaspoon ground, an inch of ginger 6 g (assumed; USDA weighs ginger by the teaspoon or slice).
// Chopped vegetables by USDA's cup: wax gourd (ash gourd) cubes 132 g, pumpkin cubes 116 g, sliced drumstick 100 g,
// yam cubes 150 g, sliced cucumber 104 g (52 g a half cup), sliced plantain 148 g (USDA's yellow plantain: the green
// one has no cup weight), green beans in ½-inch pieces 100 g, chopped carrot 128 g, diced potato 150 g, peas 145 g,
// chopped cabbage 89 g, sliced onion 115 g.
//
// Indian pieces, where a fetched page weighs them: a medium potato 125 g (RECIPE-SPEC, from Indian Healthy Recipes);
// a raw banana 200 g (Hebbar's Kitchen peels 2 raw bananas, about 400 g); a drumstick piece 11.1 g and a small onion
// (shallot) 11.1 g (Indian Healthy Recipes' sambar: 1–2 drumsticks, 8–10 pieces, weigh 100 g, and 12–15 shallots stand
// in for its 150 g onion); a small brinjal 45.8 g (RECIPE-SPEC). Others are USDA's size, marked "piece size assumed".
//
// Tempering dals are fried, not boiled, so they count as the raw pulses (`urad_raw`, `chickpeas_raw`) with the fried
// legume class, as tier4/south-rice.mjs does. Curry leaves, hing and whole spices steeped in a gravy (cinnamon stick,
// cloves, cardamom pods, whole peppercorns) are left out (about 1 g or less, or not eaten), as tiers 1 and 3 do.
// `ash_gourd` comes from tier4/sambar-rasam.mjs and `shallots` from tier4/south-rice.mjs; `chayote` is new here.
//
// "Oil" with no kind is refined sunflower oil (tier 4; assumed); coconut oil where the recipes name it. No restaurant
// or caterer recipe with measured fat was found for these dishes, so heavy is ×2 (assumed) throughout.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

const BOGNAR = 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03)';
const FSANZ = 'FSANZ AUSNUT weight-change factors';
const IHR_SAMBAR = {
  cite: 'Indian Healthy Recipes (Swasthi), Sambar: 1–2 drumsticks in 8–10 pieces weigh 100 g; 12–15 shallots stand in for a 150 g onion (the piece weights)',
  url: 'https://www.indianhealthyrecipes.com/andhra-sambar-recipe-how-to-make-south-indian-sambar/',
};

export const NEW_INGREDIENTS = {
  chayote: { fdc: 170402, water: 94.2, rf: 'veg' }, // Chayote, fruit, raw (chow chow, chou chou, bangalore kathrikai)
};

export const DISHES = [
  {
    id: 'beans-poriyal',
    name: 'Beans poriyal',
    aliases: [
      'beans poriyal tamil', 'பீன்ஸ் பொரியல்', 'green beans poriyal', 'french beans poriyal',
      'beans palya', 'ಬೀನ್ಸ್ ಪಲ್ಯ', 'beans thoran', 'beans fry', 'beans coconut stir fry', 'green beans coconut stir fry',
      'south indian beans stir fry', 'बीन्स पोरियल', 'बीन्स पोरियाल', 'poriyal'],
    group: 'Sambar, rasam and sides',
    processing: 'whole',
    refined_carbs: false,
    // Per 250 g green beans. Indian Healthy Recipes (A) weighs 250 g; Subbu's Kitchen (B) weighs 500 g, so ×0.5.
    // Grated coconut 3–4 tbsp (A, taken as 3½, 17.5 g) and 2 tsp (B, 3.3 g). Urad dal 1 tsp in both. Mustard seed ¼ tsp
    // (A) and 1 tsp (B). Turmeric ⅛ tsp (A) and ¼ tsp (B). Dried red chilli 1 in both. Salt ⅓ tsp (A, 2 g) and 1 tsp
    // (B, 6 g). A alone, each at half: 1 tsp chana dal (marked optional, but fried into the tempering) and ½ tsp chilli
    // powder (its first choice of sambar powder, chilli powder or a green chilli). Left out: hing and curry leaves (A).
    batch: [
      ['green_beans', 250], ['coconut_fresh', 9.58], ['urad_raw', 3.23], ['chickpeas_raw', 2.08], ['red_chilli_dried', 0.38],
      ['mustard_seed', 0.75], ['turmeric', 0.38], ['chilli_powder', 0.45], ['salt', 2.5],
    ],
    cook: { veg: 'veg_stirfry', legume: 'legume_fried' },
    // Oil: 1–1½ tbsp (A, taken as 1¼, 17.0 g) and 1 tbsp (B, 13.6 g; ×0.5 = 6.8 g); the mean, 11.9 g. Neither names a
    // kind, so sunflower oil (tier 4; assumed). Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 11.9, heavy_factor: 2 },
    yield: {
      factor: 0.93,
      of: ['green_beans'],
      water_g: 11.3,
      how: 'Both cook the cut beans covered on low heat after the tempering, with a sprinkle of water, until soft, so green beans keep 93% of their weight (Bognár 2002, green beans stewed, 0.93 ± 0.02, n = 55; FSANZ gives green beans boiled or steamed −7%, the same), as tier 1’s fansi nu shaak. Coconut, fried dals, spices and salt keep theirs (assumed). A’s 1–2 tbsp of water (B sprinkles an unmeasured amount; at half, 11.3 g) is within the factor.',
    },
    servings: [katori(104, 'cooked green beans 125 g per cup (USDA SR Legacy 169141), 0.52 g/ml, as tier 1’s fansi nu shaak')],
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Beans poriyal (Indian green beans fry)', url: 'https://www.indianhealthyrecipes.com/beans-poriyal-recipe-beans-stir-fry/' },
      { cite: "Subbu's Kitchen, Beans poriyal (beans thoran)", url: 'https://www.subbuskitchen.com/beans-poriyal/' },
      { cite: `${BOGNAR}: green beans stewed, 0.93` },
      { cite: `${FSANZ}: green beans and broad beans boiled or steamed −7% (cross-check)` },
    ],
  },

  {
    id: 'cabbage-thoran',
    name: 'Cabbage thoran',
    aliases: [
      'cabbage thoran kerala', 'kerala cabbage thoran', 'കാബേജ് തോരൻ', 'muttaikose poriyal',
      'muttakose poriyal', 'முட்டைக்கோஸ் பொரியல்', 'cabbage poriyal', 'cabbage palya', 'ಎಲೆಕೋಸು ಪಲ್ಯ',
      'kerala cabbage stir fry', 'cabbage coconut stir fry', 'cabbage with coconut', 'कैबेज थोरन', 'thoran'],
    group: 'Sambar, rasam and sides',
    processing: 'whole',
    refined_carbs: false,
    // Per 300 g cabbage. Subbu's Kitchen (A) weighs 300 g; Yummy Tummy (B) uses 3 cups chopped very finely (USDA
    // chopped cabbage 89 g a cup, 267 g), so ×1.124. Grated coconut ⅓ cup (A, 26.7 g) and 1 cup (B, 80 g). Small onions
    // (shallots) 10 (A) and 4 (B), at 11.1 g each (Indian Healthy Recipes' sambar; piece size assumed). Green chilli 2
    // (A) and 1 (B). Cumin seed 1 tsp and mustard seed 1 tsp in both. Turmeric ¼ tsp (A) and ½ tsp twice, with the
    // cabbage and in the ground coconut (B, 1 tsp). Salt 1 tsp in both. B alone, each at half: 1 tsp urad dal and 1 dried
    // red chilli. Left out: curry leaves (both).
    batch: [
      ['cabbage', 300], ['coconut_fresh', 58.28], ['shallots', 80.52], ['green_chilli', 6.25], ['cumin', 2.23],
      ['mustard_seed', 2.12], ['turmeric', 2.06], ['urad_raw', 2.42], ['red_chilli_dried', 0.28], ['salt', 6.37],
    ],
    cook: { veg: 'veg_stirfry', legume: 'legume_fried' },
    // Fat: coconut oil, 1 tbsp (A, 13.6 g) and 2 tbsp (B, 27.2 g; ×1.124 = 30.6 g); the mean, 22.1 g. Heavy is ×2
    // (assumed: no published restaurant figure found).
    fat: { type: 'coconut_oil', g: 22.1, heavy_factor: 2 },
    yield: {
      factors: { cabbage: 0.93, shallots: 0.66, green_chilli: 0.76 },
      water_g: 33.7,
      how: 'Both stir the cabbage into the tempering and then cook it covered until soft (B with ¼ cup of water), so white cabbage keeps 93% of its weight (Bognár 2002, white cabbage stewed, 0.93 ± 0.11; FSANZ gives brassicas stewed −2%), as tier 1’s kobi nu shaak. The small onions: A browns them in the oil (FSANZ, onion cooked brown, pan fried −44%) and B grinds them into the coconut and steams them (taken as onion cooked transparent, −13%); weighted by each recipe’s share of the batch, 0.66. Green chilli keeps 76% (Bognár 2002, fruit vegetables stewed); coconut, fried dal, spices and salt keep theirs (assumed). B’s ¼ cup of water (×1.124, at half: 33.7 g) is within those factors.',
    },
    servings: [katori(125, 'cooked shredded cabbage 75 g per ½ cup (USDA SR Legacy 169976), 0.63 g/ml, as tier 1’s kobi nu shaak')],
    estimated: 'Small onions (cheriya ulli) are counted as USDA’s shallots, at 11.1 g each from one recipe’s onion-for-shallots swap: they are a sixth of the batch, so the carbohydrate rests partly on that piece size.',
    sources: [
      { cite: "Subbu's Kitchen, Cabbage thoran (Kerala style cabbage stir-fry)", url: 'https://www.subbuskitchen.com/cabbage-thoran-kerala-style-cabbage-stir-fry/' },
      { cite: 'Yummy Tummy (Aarthi), Cabbage thoran', url: 'https://www.yummytummyaarthi.com/cabbage-thoran-cabbage-cooked-in-spicy/' },
      IHR_SAMBAR,
      { cite: `${BOGNAR}: white cabbage stewed; fruit vegetables stewed` },
      { cite: `${FSANZ}: brassica vegetables stewed −2%; onion (cooked brown) pan fried −44%; onion (cooked transparent), leek and garlic −13%` },
    ],
  },

  {
    id: 'kerala-vegetable-stew',
    name: 'Kerala vegetable stew',
    aliases: [
      'ishtu', 'vegetable ishtu', 'veg ishtu', 'kerala ishtu', 'ishtoo', 'vegetable stew kerala', 'kerala veg stew',
      'kerala style vegetable stew', 'kerala stew', 'mixed vegetable stew coconut milk',
      'vegetable coconut stew', 'केरल वेजिटेबल स्टू', 'वेज स्टू',
    ],
    group: 'Sambar, rasam and sides',
    processing: 'whole',
    refined_carbs: false,
    // Per 150 g potato. Veg Recipes of India (A) weighs its potato at 150 g; My Food Story (B) uses ½ cup cubed (USDA
    // diced potato 75 g), so ×2. Carrot: 1 medium (A, USDA 61 g; piece size assumed) and ¼ cup cubed (B, 32 g). Green
    // beans 70–80 g (A, taken as 75) and ¼ cup cut (B, 25 g). Peas ½ cup (A) and ¼ cup (B). Sliced onion ½ cup (A) and ⅓
    // cup (B). Green chilli 2 and ginger 1 inch in both. Salt: B's ½ tsp; A says "as required", so B's is used for both.
    // A alone, each at half: 3–4 garlic cloves (taken as 3½) and 1 tsp crushed black pepper (USDA's ground teaspoon).
    // Coconut milk, counted as USDA's raw coconut milk (the first, thick extract): B uses 1¼ cups thick milk, a quarter
    // cup of it thinned with ¾ cup water to cook the vegetables; A uses 2 cups thin milk and 1 cup thick. A's thin milk
    // is taken at B's own dilution, one part thick to three of water (assumed: A doesn't say how thin, and allows plain
    // water instead), so 2 cups are ½ cup (120 g) of coconut milk and 360 g of water: 360 g in A, 600 g in B (×2), mean
    // 480 g. Left out: cinnamon stick, cloves and cardamom pods (A), cinnamon stick and 5 whole peppercorns (B), curry
    // leaves (both) and A's optional sugar "as required".
    batch: [
      ['potato', 150, 'potato_boiled'], ['carrot', 62.5], ['green_beans', 62.5], ['peas', 72.5], ['onion', 67.08],
      ['garlic', 5.25], ['ginger', 9], ['green_chilli', 12], ['black_pepper', 1.15], ['coconut_milk', 480], ['salt', 6],
    ],
    cook: { veg: 'veg_boiled' },
    // Fat: coconut oil, 2 tbsp (A, 27.2 g) and 2 tsp (B, 9.0 g; ×2 = 18.0 g); the mean, 22.6 g. Heavy is ×2 (assumed:
    // no published restaurant figure found).
    fat: { type: 'coconut_oil', g: 22.6, heavy_factor: 2 },
    yield: {
      water_g: 360,
      loss_pct: 10,
      how: 'Everything plus the water (A’s, inside its thin coconut milk, 360 g; B’s ¾ cup, ×2, 360 g; mean 360 g), less 10% boiled off (assumed: a short simmer, as the first ten use; A cooks under a lid and B simmers 12–15 minutes, and both only warm the thick milk through at the end).',
    },
    servings: [katori(205, 'about 1.03 g/ml (assumed: vegetable pieces in a thin coconut-milk gravy, as tier 2’s gravy sabzi)')],
    estimated: 'Both recipes’ coconut milk is counted as USDA’s raw coconut milk (fresh, first extract); canned milk is a little thinner. A’s thin milk is taken at B’s dilution, one part thick to three of water: richer or thinner milk moves the fat and energy most.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Vegetable stew (Kerala veg stew)', url: 'https://www.vegrecipesofindia.com/kerala-vegetable-stew-recipe/' },
      { cite: 'My Food Story (Richa), Kerala veg stew', url: 'https://myfoodstory.com/kerala-veg-stew/' },
    ],
  },

  {
    id: 'avial',
    name: 'Avial',
    aliases: [
      'aviyal', 'അവിയൽ', 'kerala avial', 'avial kerala style', 'kerala aviyal', 'sadya avial', 'அவியல்',
      'tamil aviyal', 'aviyal tamil style', 'avial curry', 'mixed vegetables in coconut and curd', 'अवियल', 'अवियल सब्जी',
    ],
    group: 'Sambar, rasam and sides',
    processing: 'whole',
    refined_carbs: false,
    // Per 800 g mixed vegetables, the main ingredient taken together. Veg Recipes of India (A, Kerala style) measures
    // seven vegetables in cups (by USDA's cup weights): 1 cup each of ash gourd, pumpkin, drumstick, elephant foot yam,
    // Mangalore cucumber and plantain, and ½ cup green beans, 800 g. Subbu's Kitchen (B) weighs 100 g each of ash gourd
    // and yellow pumpkin and counts the rest: 1 carrot (USDA medium 61 g), 4–5 drumstick pieces (taken as 4½, at
    // 11.1 g), ½ chayote (USDA 203 g each), ½ cucumber (USDA 301 g each), 1 raw banana (200 g, taken as peeled weight: assumed),
    // 1 potato (125 g) and 1 brinjal (45.8 g); carrot, chayote and cucumber are piece size assumed. B's 934 g is scaled ×0.857. Vegetables
    // only one recipe uses count at half. Grated coconut 1 cup (A) and ½ cup (B). Curd 1 cup (A) and ⅓ cup (B). Green
    // chilli 2–3 (A, taken as 2½) and 3 (B). Cumin seed 1 tsp and turmeric ½ tsp in both. Salt: B's 1½ tsp; A says to
    // taste, so B's is used for both. Left out: curry leaves (both).
    batch: [
      ['ash_gourd', 108.84], ['pumpkin', 100.84], ['drumstick', 71.42], ['yam', 75], ['cucumber', 116.47, 'veg_boiled'],
      ['raw_banana', 159.67], ['green_beans', 25], ['carrot', 26.13], ['chayote', 43.48], ['potato', 53.54, 'potato_boiled'],
      ['brinjal', 19.62], ['coconut_fresh', 57.13], ['yogurt', 157.48], ['green_chilli', 10.14], ['cumin', 1.95],
      ['turmeric', 1.39], ['salt', 7.71],
    ],
    cook: { veg: 'veg_boiled', root: 'root_boiled', dairy: 'milk_heated' },
    // Fat: coconut oil stirred in at the end, 1–2 tbsp (A, taken as 1½, 20.4 g) and 1 tbsp (B, 13.6 g; ×0.857 =
    // 11.65 g); the mean, 16.0 g. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'coconut_oil', g: 16.0, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -21,
      water_g: 285.7,
      how: 'A vegetable curry stewed loses 21% of what goes in (FSANZ AUSNUT, vegetable bake, casserole, chilli or curry, baked or stewed, −21%), counted on the vegetables, coconut, curd, spices, the coconut oil and the water: 1 cup to cook the vegetables in both and ⅓–½ cup (A, taken as 5/12 cup) or 2 tbsp (B) to grind the coconut, mean 285.7 g. Cross-check: each vegetable’s Bognár 2002 stewed factor (pumpkin 1.13, potato 1.05, root vegetables 1.02, carrot 0.96, green beans 0.93, fruit vegetables 0.76, with FSANZ’s choko and squash −20%) with all the added water gone gives a cooked weight 6% lower; avial keeps a little of its grinding water.',
    },
    servings: [katori(154, 'about 0.77 g/ml: USDA mixed vegetables, cooked and drained, 182 g a cup (170472), as tier 1’s mix vegetable shaak')],
    estimated: 'Elephant foot yam is counted as USDA’s yam (a different plant), raw banana as green plantain and ash gourd as wax gourd; several of B’s vegetables are at USDA piece sizes. The cooked weight rests on FSANZ’s general factor for a stewed vegetable curry. USDA never measured green plantain for vitamins A, D, E, K and B12, choline or amino acids, so those show as not measured.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Avial (Kerala aviyal)', url: 'https://www.vegrecipesofindia.com/avial-recipe-kerala-avial-recipe/' },
      { cite: "Subbu's Kitchen, Aviyal (avial)", url: 'https://www.subbuskitchen.com/aviyal-recipe-avial-recipe/' },
      IHR_SAMBAR,
      { cite: "Hebbar's Kitchen, Raw banana fry: 2 raw bananas, about 400 g (the piece weight)", url: 'https://hebbarskitchen.com/raw-banana-fry-recipe-vazhakkai-fry/' },
      { cite: `${FSANZ}: vegetable bake, casserole, chilli or curry, baked or stewed −21%; zucchini, squash and choko boiled or stewed −20% (cross-check)` },
      { cite: `${BOGNAR}: pumpkin, potato without peel, root and tuber vegetables, carrot, green beans and fruit vegetables stewed (cross-check)` },
    ],
  },
];
