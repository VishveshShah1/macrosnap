// Tier 4, everything else: sambar, rasam and the kuzhambus, kootu and kadala curry (DISHES.md group 34). Read by
// scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier4/sambar-rasam.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 4.5 g a teaspoon and 13.6 g a tablespoon; ghee 12.8 g a tablespoon; salt 6 g a teaspoon; turmeric 3.0 g,
// chilli powder 1.8 g, coriander powder 1.8 g, cumin 2.1 g, mustard seed 2.0 g and fenugreek seed 3.7 g a teaspoon;
// jaggery packed 4.6 g a teaspoon; yogurt 245 g a cup; a green chilli 4 g; a garlic clove 3 g; a pinch 0.4 g; cups of
// 240 ml). Other USDA measures used: raw pigeon peas (toor dal) 205 g a cup; raw mung beans (moong dal) 207 g a cup;
// raw mungo beans (urad dal) 207 g a cup; raw chickpeas (chana dal, kala chana) 200 g a cup and 12.5 g a tablespoon;
// raw rice 185 g and rice flour 158 g a cup; tamarind pulp 120 g a cup (7.5 g a tablespoon); coriander seed 5 g a
// tablespoon; whole cumin 6 g a tablespoon; whole black peppercorns 2.9 g a teaspoon, ground pepper 2.3 g; fennel seed
// 2 g a teaspoon; ground nutmeg 2.2 g a teaspoon; a sun-dried red chilli 0.5 g; grated fresh coconut 80 g a cup;
// coriander leaves 4 g per ¼ cup (1 g a tablespoon); ginger 2 g a teaspoon; garlic 2.8 g a teaspoon; a medium onion
// 110 g, sliced onion 115 g a cup; a medium tomato 123 g, chopped tomato 180 g a cup; a medium carrot 61 g; eggplant
// cubes 82 g a cup; bottle gourd 58 g per ½ cup; wax gourd (ash gourd) cubes 132 g a cup; chopped shallot 10 g a
// tablespoon. Ginger "1 inch" is 6 g, as tier 1 does (assumed). "Oil" with no kind is refined sunflower oil
// (RECIPE-SPEC, tier 4; assumed).
//
// Sambar powder: each recipe's tablespoons are split by that author's own powder recipe (its ingredients on the same
// page, or the author's own sambar powder page), and a tablespoon of powder weighs 6.3 g, USDA's curry powder (170924,
// the closest ground spice blend; assumed). Roasted and ground dals in a powder or paste are the raw keys (chana dal
// `chickpeas_raw`, urad dal `urad_raw`, toor dal `tuvar_raw` from tier 1's farsan-steamed), boiled with the dish.
//
// Left out everywhere, and named in each dish: curry leaves and hing (under 1 g, no USDA entry), garam masala (no USDA
// entry) and whole spices of a pod or two (cardamom, cloves, a cinnamon piece: under 1 g and unweighed).
//
// Dal and kala chana are weighed dry: the build turns them into USDA's cooked forms. Water is never an ingredient; it
// only changes the cooked weight (`yield`). Every water amount a recipe lists counts (a range at its middle); water "as
// needed" with no amount counts as none.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

const FSANZ_LEGUME_DISH =
  'FSANZ AUSNUT weight-change factors: dishes where mature legumes are the major ingredient (bean stew, lentil stew, chilli con carne), boiled, pressure cooked or fried, −10%';
const CURRY_POWDER_TBSP = 'USDA SR Legacy 170924 Spices, curry powder: 1 tbsp = 6.3 g (the weight of a tablespoon of sambar powder; assumed)';

export const NEW_INGREDIENTS = {
  // Ash gourd (white pumpkin, vellai poosanikai, boodu kumbalakai, petha) is the wax gourd. USDA's raw wax gourd lacks
  // sugar, vitamin E and K and a few others; the boiled wax gourd fills only those columns.
  ash_gourd: { fdc: 170069, water: 96.1, fill: 170475, rf: 'veg' }, // Waxgourd (chinese preserving melon), raw
  // The same definition as tier4/south-rice.mjs (a key two files add must match exactly).
  shallots: { fdc: 170499, water: 79.8, rf: 'veg' }, // Shallots, raw (small onions, sambar onions, chinna vengayam)
};

export const DISHES = [
  {
    id: 'sambar',
    name: 'Sambar',
    aliases: [
      'sambhar', 'saambar', 'sambaar', 'vegetable sambar', 'mixed vegetable sambar', 'mix veg sambar', 'toor dal sambar',
      'south indian sambar', 'tamil sambar', 'homestyle sambar', 'drumstick sambar', 'murungakkai sambar', 'சாம்பார்',
      'ಸಾಂಬಾರ್', 'సాంబార్', 'സാമ്പാർ', 'सांबर', 'सांभर',
    ],
    group: 'Sambar, rasam and sides',
    processing: 'whole',
    refined_carbs: false,
    // Toor dal with vegetables, tamarind and sambar powder, finished with a ghee tadka. Per 100 g dry toor dal.
    // Swasthi's Recipes (A, Indian Healthy Recipes): ¾ cup toor dal (USDA 205 g a cup, 153.75 g), scaled ×0.650. Cook
    // with Manali (B): 1 cup (205 g), scaled ×0.488. Vegetables: A weighs its onion (150 g), tomato (100 g), drumstick
    // (8–10 pieces, 100 g) and okra (50 g), plus 1 medium carrot (USDA 61 g; piece size assumed) and 1 green chilli;
    // B: ½ cup chopped eggplant (41 g), 2 medium carrots (122 g), 7–8 drumstick pieces (7.5, at A's 100 g per 9 pieces,
    // assumed: 83.3 g) and 1 medium tomato (123 g). Tamarind 1–2 tbsp (A, taken as 1½, 11.25 g) and 1 tbsp (B, 7.5 g). Jaggery
    // 1 tbsp (A, 13.8 g) and 2–3 tsp (B, taken as 2½, 11.5 g). Salt ¾ tbsp (A, 13.5 g) and 1 tsp with the dal plus ½ tsp
    // with the vegetables (B, 9 g). Turmeric ¼ tsp (A) and ½ tsp (B); chilli powder ½–¾ tsp (A, taken as ⅝) and ½ tsp
    // Kashmiri (B); coriander leaves ¼ cup (A, 4 g) and 1 tbsp (B, 1 g).
    // Sambar powder: A grinds its own on the card (1 tbsp coriander seed 5 g, 1 tbsp chana dal 12.5 g, 1 tsp urad dal
    // 4.3 g, ¼–½ tsp fenugreek taken as ⅜, ½ tsp cumin, 4–5 dried red chillies taken as 4.5). B uses 2 tbsp (12.6 g)
    // split by the homemade powder on its page (1 tbsp chana dal, 1 tbsp coriander seed, 2 dried red chillies, ½ tsp
    // cumin, ½ tsp mustard; its 1 clove left out). The tadka: ½ tsp cumin, ½ tsp mustard, a pinch of fenugreek and 1–2
    // dried chillies (A, taken as 1.5); ¾ tsp mustard (B). Left out: hing and curry leaves (both) and B's clove.
    batch: [
      ['tuvar_dal', 100], ['onion', 48.78], ['tomato', 62.52], ['carrot', 49.59], ['drumstick', 52.85], ['okra', 16.26],
      ['brinjal', 10], ['green_chilli', 1.3], ['tamarind', 5.49], ['jaggery', 7.29], ['turmeric', 0.61],
      ['chilli_powder', 0.59], ['coriander_powder', 2.37], ['chickpeas_raw', 5.93], ['urad_raw', 1.4], ['cumin', 0.84],
      ['mustard_seed', 0.84], ['fenugreek_seed', 0.58], ['red_chilli_dried', 1.13], ['coriander_leaves', 1.55],
      ['salt', 6.59], ['oil_in_base_sunflower', 3.66],
    ],
    cook: { veg: 'veg_boiled', legume: 'legume_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // Two fats: the ghee tadka (the oil level) and the oil the vegetables are first sautéed in (in the base, as
    // RECIPE-SPEC says for the smaller of two fats): 1 tsp (A, in its method; 4.5 g) and 2 tsp (B, 9 g), neither named,
    // so sunflower oil. The tadka is 1 tbsp ghee in both (12.8 g; both allow oil), so 8.33 g (A) and 6.24 g (B) per
    // 100 g dal; the mean, 7.29 g. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'ghee', g: 7.29, heavy_factor: 2 },
    yield: {
      water_g: 839,
      loss_pct: 10,
      how: 'Everything plus the water (A: 2 cups for the dal and 4 cups for the vegetables, its tamarind soaked in ¼ cup taken from them, 1440 g; B: 3 cups for the dal, ⅓ cup for the tamarind and 3 cups for the vegetables, 1520 g; per 100 g dal 936.6 g and 741.5 g, mean 839 g), less 10% boiled off in the simmer (assumed, as tier 1’s and tier 2’s dals; FSANZ gives −10% for dishes where mature legumes are the major ingredient).',
    },
    servings: [katori(205, 'a thin dal with vegetables, about 1.03 g/ml (assumed: it is mostly water, as the Gujarati dal)')],
    estimated: 'The sambar powder’s weight is taken from USDA’s curry powder (6.3 g a tablespoon) and split by each author’s own powder recipe. Drumstick is counted as weighed, with the stringy skin that is chewed and left on the plate.',
    sources: [
      { cite: "Swasthi's Recipes (Indian Healthy Recipes), Sambar recipe", url: 'https://www.indianhealthyrecipes.com/andhra-sambar-recipe-how-to-make-south-indian-sambar/' },
      { cite: 'Cook with Manali (Manali Singh), Simple sambar recipe (with its homemade sambar powder)', url: 'https://www.cookwithmanali.com/sambar/' },
      { cite: CURRY_POWDER_TBSP },
    ],
  },

  {
    id: 'tomato-rasam',
    name: 'Tomato rasam',
    aliases: [
      'thakkali rasam', 'tomato rasam soup', 'tamatar rasam', 'tomato saaru', 'tomato charu', 'tomato chaaru',
      'tomato pepper rasam', 'south indian tomato soup', 'தக்காளி ரசம்', 'ಟೊಮೆಟೊ ಸಾರು', 'టమాటా చారు', 'തക്കാളി രസം',
      'टमाटर रसम', 'rasam', 'tomato saar'],
    group: 'Sambar, rasam and sides',
    processing: 'whole',
    refined_carbs: false,
    // A thin tomato broth with freshly ground cumin and pepper and a tadka; neither recipe adds dal water. Per 250 g
    // tomato. Swasthi's Recipes (A, Indian Healthy Recipes): 2–3 medium tomatoes or 1–1½ cups chopped, taken as 1¼ cups
    // (USDA 180 g a cup, 225 g; assumed: Indian tomatoes are small, so the cup beats USDA's medium tomato), scaled ×1.111. Veg
    // Recipes of India (B, Dassana Amit): 275 g, weighed, scaled ×0.909. Garlic: 3–4 cloves (A, taken as 3.5) and 7–8
    // (B, taken as 7.5), 3 g each. Cumin: ½ tsp in the tadka plus 1½ tsp ground (A) and 2 tsp ground (B). Black
    // peppercorns ¼–½ tsp (A, taken as ⅜) and ¼ tsp (B), USDA whole 2.9 g a tsp. Dried red chillies: 1 in the tadka and
    // 1 small ground (A) and 1–2 (B, taken as 1.5). Mustard ½ tsp in both; turmeric ⅛ tsp (A) and ¼ tsp (B). Coriander:
    // ¼ cup leaves and stems (A, 4 g) and ⅓ cup stems ground in plus 2–3 tbsp leaves (B, 5.3 g and 2.5 g). A alone, at
    // half: 1–2 tbsp jaggery (taken as 1½, 20.7 g; A makes it sweet as hotels do), 1 tsp tamarind (2.5 g) and ¼ tsp
    // fenugreek. B alone, at half: 1 inch ginger and ½ tsp urad dal (fried in the tadka). Salt: B says "as needed", so
    // A's ½–¾ tsp (taken as ⅝, 3.75 g) is used for both. Left out: hing and curry leaves (both).
    batch: [
      ['tomato', 250], ['garlic', 16.06], ['ginger', 2.73], ['jaggery', 11.5], ['tamarind', 1.39], ['cumin', 4.24],
      ['black_pepper', 0.93], ['red_chilli_dried', 0.9], ['mustard_seed', 1.01], ['fenugreek_seed', 0.51],
      ['urad_raw', 0.98], ['turmeric', 0.55], ['coriander_leaves', 5.78], ['salt', 4.17],
    ],
    cook: { veg: 'veg_boiled', legume: 'legume_fried' },
    rf: { tomato: 'tomato_boiled' },
    // The tadka: 1½ tbsp oil (A, 20.4 g, "or ghee") and 1 tbsp (B, 13.6 g; gingelly, sunflower or peanut), so 22.67 g
    // and 12.36 g per 250 g tomato; the mean, 17.5 g. Both allow plain oil, so sunflower oil (tier 4's default,
    // assumed). Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 17.5, heavy_factor: 2 },
    yield: {
      water_g: 530.3,
      loss_pct: 10,
      how: 'Everything plus the water (A: 2½–3 cups, taken as 2¾, 660 g; B: 1½ cups, 360 g; per 250 g tomato 733.3 g and 327.3 g, mean 530.3 g), less 10% boiled off in a short simmer (assumed: A simmers 5 minutes after the boil and B 9–10; FSANZ’s tomato-based soup from raw ingredients, simmered longer, loses 19%).',
    },
    servings: [katori(200, 'a thin broth, about 1.0 g/ml (assumed: it is mostly water)')],
    estimated: 'The two recipes differ in sweetness: A adds jaggery as hotels do and B none, so the batch carries half of A’s. A rasam made without jaggery has about 6 kcal less per 100 g.',
    sources: [
      { cite: "Swasthi's Recipes (Indian Healthy Recipes), Rasam recipe (South Indian hotel style tomato rasam)", url: 'https://www.indianhealthyrecipes.com/tomato-rasam-recipe/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Tomato rasam', url: 'https://www.vegrecipesofindia.com/tomato-rasam-recipe/' },
    ],
  },

  {
    id: 'mor-kuzhambu',
    name: 'Mor kuzhambu',
    aliases: [
      'mor kulambu', 'mor kozhambu', 'more kuzhambu', 'more kulambu', 'moru kuzhambu', 'moru kulambu', 'majjige huli',
      'majjige pulusu', 'buttermilk kuzhambu', 'buttermilk kulambu', 'poosanikai mor kuzhambu', 'ash gourd mor kuzhambu',
      'south indian yogurt curry', 'மோர் குழம்பு', 'ಮಜ್ಜಿಗೆ ಹುಳಿ', 'మజ్జిగ పులుసు', 'मोर कुलम्बु',
    ],
    group: 'Sambar, rasam and sides',
    processing: 'whole',
    refined_carbs: false,
    // Ash gourd simmered in curd thinned with water and a ground paste of coconut, soaked toor dal, rice, coriander
    // seed, cumin and green chilli, brought just to a simmer, then tempered. Per 1 cup (245 g) of curd, the amount both
    // recipes use, so neither is scaled. Veg Recipes of India (A, Dassana Amit) and Hebbar's Kitchen (B). Ash gourd
    // (white pumpkin) 1½ cups chopped in both (USDA wax gourd cubes 132 g a cup, 198 g; B lists pumpkin, ash gourd or
    // cucumber, and its Tamil and Kannada names are ash gourd). Coconut, fresh grated: ¼ cup (A, 20 g) and ½ cup (B,
    // 40 g). Paste: toor dal 1 tbsp (A, 12.8 g) and 1 tsp (B, 4.3 g); raw rice ½ tsp in both (1.9 g); coriander seed 1 tsp
    // (A) and 2 tsp (B); cumin ½ tsp (A) and 1 tsp (B); green chillies 3–4 (A, taken as 3.5) and 3 (B). Turmeric ¼ tsp
    // (A) and ½ tsp (B); mustard seed ½ tsp (A) and 1 tsp (B). A alone, at half: 1 inch ginger, ¼ tsp fenugreek and 1–2
    // dried red chillies (taken as 1.5). Salt: both say "to taste", so about 1% of the cooked weight (salt assumed).
    // Left out: curry leaves and hing (both).
    batch: [
      ['yogurt', 245], ['ash_gourd', 198], ['coconut_fresh', 30], ['tuvar_raw', 8.54], ['rice', 1.93],
      ['coriander_powder', 2.7], ['cumin', 1.58], ['green_chilli', 13], ['ginger', 3], ['turmeric', 1.13],
      ['mustard_seed', 1.5], ['fenugreek_seed', 0.46], ['red_chilli_dried', 0.38], ['salt', 8.6],
    ],
    cook: { dairy: 'milk_heated', veg: 'veg_boiled', legume: 'legume_boiled', grain: 'rice_water_used' },
    // The tempering: 1–1½ tbsp (A, taken as 1¼, 17.0 g; sesame oil first, or sunflower oil, ghee or a neutral oil) and
    // 2 tsp (B, 9.0 g; coconut oil or any cooking oil); the mean, 13.0 g. Sesame (gingelly) oil is the fat both allow
    // (RECIPE-SPEC averaging rule 8: A names it, B takes any cooking oil); B, and the Padhu's Kitchen and Kannamma
    // Cooks recipes read beside them, temper in coconut oil, which has far more saturated fat. Heavy is ×2 (assumed: no
    // published restaurant figure found).
    fat: { type: 'sesame_oil', g: 13.0, heavy_factor: 2 },
    yield: {
      water_g: 390,
      loss_pct: 5,
      how: 'Everything plus the water (A: ¼ cup the paste soaks and is ground in, 1 cup stirred into the curd and 1 cup for the ash gourd, 540 g; B: ½ cup the paste soaks in, taken as ground in with it (assumed: the method doesn’t drain it), and ½ cup for the ash gourd, 240 g; mean 390 g), less 5% (assumed: the ash gourd cooks covered and the kuzhambu is only brought to a simmer, so the curd doesn’t split).',
    },
    servings: [katori(205, 'a thin yogurt gravy, about 1.03 g/ml (assumed, as the Gujarati kadhi)')],
    estimated: 'Ash gourd is counted as USDA’s raw wax gourd (the same vegetable). Salt is assumed at about 1% of the cooked weight because neither recipe gives an amount.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Mor kulambu (mor kuzhambu)', url: 'https://www.vegrecipesofindia.com/mor-kulambu-recipe/' },
      { cite: "Hebbar's Kitchen, Mor kuzhambu (more kulambu)", url: 'https://hebbarskitchen.com/mor-kuzhambu-recipe-kulambu-mor-kulambu/' },
    ],
  },

  {
    id: 'vatha-kuzhambu',
    name: 'Vatha kuzhambu',
    aliases: [
      'vatha kulambu', 'vatha kozhambu', 'vathal kuzhambu', 'vathal kulambu', 'vatral kuzhambu', 'kara kuzhambu',
      'kara kulambu', 'manathakkali vathal kuzhambu', 'manathakkali vatha kuzhambu', 'sundakkai vathal kuzhambu',
      'sundakkai vatha kuzhambu', 'tamarind kuzhambu', 'வத்தக் குழம்பு', 'வத்தல் குழம்பு', 'காரக் குழம்பு', 'वत्तल कुलम्बु',
    ],
    group: 'Sambar, rasam and sides',
    processing: 'whole',
    refined_carbs: false,
    // Sun-dried berries (vathal) and a tempering fried in sesame oil, then simmered with tamarind water and sambar
    // powder until thick and the oil shows. Per the tamarind both recipes use: Veg Recipes of India (A, Dassana Amit)
    // gives a lemon-sized ball or 1 tbsp tightly packed tamarind, and Padhu's Kitchen (B) a lemon-sized ball, so both
    // are counted as 1 tbsp (assumed: B's ball taken at A's own equivalence) and neither is scaled. The packed tablespoon
    // is weighed as USDA's loose tamarind pulp, 120 g a cup, 7.5 g (assumed: packed tamarind weighs more).
    // Sambar powder: 1½–2 tbsp (A, taken as 1¾, 11.0 g) split by A's author's sambar powder (40 g coriander seed, 2 tbsp
    // cumin, 16–18 dried red chillies taken as 17, 1½ tsp fenugreek, 1 tbsp black peppercorns, 2 tbsp chana dal, 1 tbsp
    // urad dal, ½ tbsp mustard, ½ tbsp turmeric; curry leaves and hing left out), and 2 tbsp (B, 12.6 g) split by B's
    // author's own (350 g coriander seed, 250 g dried red chillies, 250 g toor dal, 85 g black pepper, 75 g cumin, 2 tsp
    // fenugreek; its 10–12 turmeric pieces are unweighed and left out). Tempering: mustard ½ tsp (A) and 1 tsp (B);
    // fenugreek ½ tsp in both; dried red chillies 1–2 (A, taken as 1.5) and 2 (B). A alone, at half: 1 tsp rice flour
    // and ½ tsp jaggery (both marked optional). Salt: both say "as required", so about 1% of the cooked weight (salt
    // assumed). Left out: the vathal, 3 tbsp in both (manathakkali or sundakkai berries: no USDA entry, and neither
    // recipe weighs them), curry leaves and hing.
    batch: [
      ['tamarind', 7.5], ['coriander_powder', 4.0], ['red_chilli_dried', 2.81], ['cumin', 1.02], ['black_pepper', 0.93],
      ['fenugreek_seed', 2.15], ['mustard_seed', 1.64], ['chickpeas_raw', 1.15], ['urad_raw', 0.59], ['tuvar_raw', 1.55],
      ['turmeric', 0.21], ['rice_flour', 1.65], ['jaggery', 1.15], ['salt', 6.8],
    ],
    cook: { legume: 'legume_boiled', flour: 'flour_boiled' },
    // The oil the vathal and spices are fried in: 3 tbsp sesame (gingelly) oil in both (40.8 g); both name it. It is a
    // lot of oil for the batch (a layer floats on top when done), so heavy is ×2 (assumed: no published restaurant
    // figure found).
    fat: { type: 'sesame_oil', g: 40.8, heavy_factor: 2 },
    yield: {
      water_g: 780,
      eaten_change_pct: -20,
      how: 'Everything in the pot plus the oil and the water (A: 1 cup for the tamarind and 2 cups more, 720 g; B: about 3½ cups for the tamarind, 840 g; mean 780 g), less 20% (FSANZ AUSNUT, gravy from raw ingredients, simmered): A simmers 30–35 minutes and B boils it down to a sauce; FSANZ gives a vegetable curry, stewed, −21%.',
    },
    servings: [
      katori(205, 'a thin gravy, about 1.03 g/ml (assumed, as the dals)'),
      { unit: 'serving', label: '1 serving', share: 1 / 4, source: 'Veg Recipes of India: 4 servings a batch (Padhu’s Kitchen: 3–4)' },
    ],
    estimated: 'The sun-dried berries are left out (no USDA entry). The sambar powder’s weight is taken from USDA’s curry powder (6.3 g a tablespoon) and split by each author’s own powder recipe. The packed tamarind is weighed as loose pulp. Both the tamarind and the missing berries can only push the numbers up. Most of the energy is the sesame oil.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Vatha kulambu (vatha kuzhambu)', url: 'https://www.vegrecipesofindia.com/vathal-kuzhambu-recipe/' },
      { cite: "Padhu's Kitchen, Vatha kulambu (sundakkai vathal kulambu)", url: 'https://www.padhuskitchen.com/2011/02/vatha-kulambu-vatha-kuzhambu-recipe.html' },
      { cite: 'Veg Recipes of India (Dassana Amit), Sambar powder recipe (A’s powder)', url: 'https://www.vegrecipesofindia.com/sambar-powder-recipe-homemade-sambar-powder/' },
      { cite: "Padhu's Kitchen, Recipe for sambar powder and rasam powder (B's powder, her mother's recipe)", url: 'https://www.padhuskitchen.com/2009/08/recipe-for-sambar-powder-and-rasam.html' },
      { cite: CURRY_POWDER_TBSP },
      { cite: 'FSANZ AUSNUT weight-change factors: gravy, from raw ingredients, simmered, −20%' },
    ],
  },

  {
    id: 'kootu',
    name: 'Kootu',
    aliases: [
      'koottu', 'sorakkai kootu', 'suraikkai kootu', 'bottle gourd kootu', 'lauki kootu', 'paruppu kootu',
      'pasi paruppu kootu', 'moong dal kootu', 'vegetable kootu', 'கூட்டு', 'சுரைக்காய் கூட்டு', 'ಕೂಟು', 'कूटु',
    ],
    group: 'Sambar, rasam and sides',
    processing: 'whole',
    refined_carbs: false,
    // A vegetable cooked soft with moong dal and finished with a ground coconut paste and a tempering. The batch is a
    // bottle gourd (sorakkai) kootu, the kind both recipes make, standing in for kootu in general. Per 100 g dry moong
    // dal. Swasthi's Recipes (A, Indian Healthy Recipes) and Yummy Tummy (B, Aarthi) both use ½ cup moong dal (USDA raw
    // mung beans 207 g a cup, 103.5 g), so neither is scaled; the batch is their mean ×0.966. Bottle gourd 1½ cups (A)
    // and 3 cups (B) chopped (USDA 58 g per ½ cup: 174 g and 348 g). Coconut, grated: 3–4 tbsp (A, taken as 3½, 17.5 g)
    // and ¾ cup (B, 60 g). Dried red chillies ground in: 2–5 (A, taken as 3.5) and 2 (B); plus ½–1 in A's tempering
    // (taken as ¾). Cumin ½–¾ tsp (A, taken as ⅝) and 1 tsp (B). Mustard seed ½ tsp (A) and 1 tsp (B). Salt ½ tsp (A)
    // and 1 tsp (B). A alone, at half: ½–1 tbsp tamarind (taken as ¾, 5.6 g) and 1–1½ tbsp chana dal roasted for the
    // paste (taken as 1¼, 15.6 g). B alone, at half: 2 tsp rice flour. Turmeric: 1 tsp (B); A adds it without an amount,
    // so it counts at half of B's. Left out: curry leaves (both), hing and the tempering's cumin (A, no amount).
    batch: [
      ['moong_dal', 100], ['bottle_gourd', 252.17], ['coconut_fresh', 37.44], ['chickpeas_raw', 7.55], ['rice_flour', 3.18],
      ['tamarind', 2.72], ['red_chilli_dried', 1.51], ['cumin', 1.65], ['mustard_seed', 1.45], ['turmeric', 1.45],
      ['salt', 4.35],
    ],
    cook: { veg: 'veg_boiled', legume: 'legume_boiled', flour: 'flour_boiled' },
    // The tempering: 1 tbsp ghee "or oil" (A) and 1 tsp coconut oil (B). Coconut oil is the fat both allow (RECIPE-SPEC
    // averaging rule 8), so A's tablespoon is counted as oil, 13.6 g, and B's teaspoon is 4.5 g; the mean, 9.05 g per
    // 103.5 g dal, 8.74 g per 100 g. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'coconut_oil', g: 8.74, heavy_factor: 2 },
    yield: {
      water_g: 463.8,
      loss_pct: 10,
      how: 'Everything plus the water (A: 1½–2 cups to cook the dal and gourd, taken as 1¾, and ¼ cup for the tamarind, 480 g; B: 2 cups, 480 g; the water for grinding the paste and A’s “more hot water if required” have no amount; per 100 g dal 463.8 g), less 10% boiled off (assumed, as tier 1’s and tier 2’s dals; FSANZ gives −10% for dishes where mature legumes are the major ingredient).',
    },
    servings: [katori(210, 'a thick dal with vegetables, about 1.05 g/ml (assumed, as tier 2’s chana dal)')],
    estimated: 'Split moong dal is counted as cooked whole mung beans (USDA has no split moong). The batch is a bottle gourd kootu; kootu made with chayote, cabbage or other vegetables differs a little.',
    sources: [
      { cite: "Swasthi's Recipes (Indian Healthy Recipes), Sorakkai kootu (bottle gourd kootu)", url: 'https://www.indianhealthyrecipes.com/sorakkai-kootu-bottle-gourd-kootu/' },
      { cite: 'Yummy Tummy (Aarthi), Sorakkai kootu (bottle gourd kootu)', url: 'https://www.yummytummyaarthi.com/sorakkai-kootu-bottle-gourd-kootu-lauki/' },
    ],
  },

  {
    id: 'kadala-curry',
    name: 'Kadala curry',
    aliases: [
      'kerala kadala curry', 'kadala kari', 'kadalakari', 'kadala curry kerala style', 'kerala black chana curry',
      'kerala kala chana curry', 'kerala black chickpea curry', 'kadala masala curry', 'കടല കറി', 'കടലക്കറി', 'कडला करी',
    ],
    group: 'Sambar, rasam and sides',
    processing: 'whole',
    refined_carbs: false,
    // Kerala's black chickpea curry: soaked kala chana pressure cooked with an onion-tomato masala, then simmered with
    // coconut roasted with whole spices and ground, and finished with shallots fried in coconut oil. Per 1 cup (200 g,
    // USDA raw chickpeas; assumed) of dry black chickpeas, the amount both recipes use, so neither is scaled. Swasthi's Recipes
    // (A, Indian Healthy Recipes) and Hebbar's Kitchen (B). Onion: 1 medium, about ½–¾ cup sliced (A, taken as ⅝ cup,
    // 71.9 g) and ½ onion (B, 55 g; USDA medium, piece size assumed). Tomato 1 medium in both (USDA 123 g; piece size
    // assumed). Coconut ½ cup grated in both (40 g). Ginger ¾ tbsp (A, 4.5 g) and 1 inch (B, 6 g); garlic 1 tbsp (A,
    // 8.4 g) and 2 cloves (B, 6 g); green chilli 1 in both. Coriander powder 1 tbsp (A) and 1 tsp (B); Kashmiri chilli
    // powder ¾–1 tsp (A, taken as ⅞) and ½ tsp (B); turmeric ¼ tsp in both; fennel seed 1 tsp in both. Tempering:
    // mustard ½ tsp (A) and 1 tsp (B); dried red chillies 1–2 (A, taken as 1.5) and 1 (B); shallots 3, which A equates
    // with 3 tbsp sliced (USDA 10 g a tbsp, 30 g), and 5 (B, 50 g at A's 10 g a shallot). A alone, at half: ¼ tsp black
    // pepper and ⅛–¼ tsp nutmeg (taken as 3/16). Salt: A gives no amount, so B's ½ tsp in the cooker and ½ tsp in the
    // curry (6 g) is used for both. Left out: the whole spices (A: 3 cardamoms, 4 cloves, a 2-inch cinnamon piece; B: 2
    // cardamoms, 3 cloves, ½ inch cinnamon), B's ½ tsp garam masala, and curry leaves.
    batch: [
      ['kala_chana', 200], ['onion', 63.44], ['tomato', 123], ['shallots', 40], ['coconut_fresh', 40], ['ginger', 5.25],
      ['garlic', 7.2], ['green_chilli', 4], ['coriander_powder', 3.6], ['chilli_powder', 1.24], ['turmeric', 0.75],
      ['fennel_seed', 2], ['black_pepper', 0.29], ['nutmeg', 0.21], ['mustard_seed', 1.5], ['red_chilli_dried', 0.63],
      ['salt', 6],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled', shallots: 'veg_stirfry' },
    // Coconut oil: A sautés the masala in 1 tbsp of oil with no kind named and tempers in 1½ tbsp coconut oil; B does both
    // in coconut oil (1 tsp each). A's plain oil is counted as coconut oil, the fat B uses for the same step (RECIPE-SPEC
    // averaging rule 8), so 34.0 g (A) and 9.0 g (B); the mean, 21.5 g. Heavy is ×2 (assumed: no published restaurant
    // figure found).
    fat: { type: 'coconut_oil', g: 21.5, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -10,
      water_g: 754,
      how: 'Everything in the pot, plus the cooking fat and all its water, less 10% (FSANZ AUSNUT, dishes where mature legumes are the major ingredient, boiled or pressure cooked), as tier 1’s desi chana nu shaak. A pressure cooks the chana in the masala with 2 cups of water (480 g), which stays in the curry, and grinds the coconut with ½ cup (120 g). B pressure cooks in 4 cups but never says whether that water goes into the curry (it adds the cooked chana and adjusts the consistency), so A’s 480 g is used for B too (assumed), plus B’s own ½ cup for grinding (120 g). Both soak the chana overnight and drain it, so it carries in 77% of its 200 g dry weight, 154 g (Pathan et al. 2023, Sci Rep, Table 1: untreated chickpeas, 9 h soak): 754 g in each.',
    },
    servings: [katori(212, 'beans in a gravy, about 1.06 g/ml: USDA canned baked beans, plain (175182), 254 g a cup, as tier 1’s desi chana nu shaak')],
    estimated: 'B’s cooking water is unclear, so A’s is used for both; a thinner kadala curry made with all of B’s 4 cups would have fewer calories per 100 g.',
    sources: [
      { cite: "Swasthi's Recipes (Indian Healthy Recipes), Kadala curry", url: 'https://www.indianhealthyrecipes.com/kadala-curry/' },
      { cite: "Hebbar's Kitchen, Kadala curry (puttu kadala curry)", url: 'https://hebbarskitchen.com/kadala-curry-recipe-puttu-kadala-curry/' },
      { cite: FSANZ_LEGUME_DISH },
      { cite: 'Pathan et al., Scientific Reports 2023, doi:10.1038/s41598-023-33802-y (untreated chickpeas gain 75.65–77.75% in a 9 h soak, Table 1)' },
    ],
  },
];
