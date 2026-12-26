// Tier 1, Gujarati: Kathol, whole pulses and beans. Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier1/kathol.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 4.5 g a teaspoon and 13.6 g a tablespoon, ghee 4.3 and 12.8 g, salt 6 g a teaspoon, turmeric 3.0 g,
// chilli and coriander powder 1.8 g, cumin 2.1 g, mustard seed 2.0 g a teaspoon, besan 92 g a cup, jaggery 4.6 g a
// packed teaspoon, a green chilli 4 g, a garlic clove 3 g, the juice of one lemon 47 g); cups are 240 ml. Any other
// measure names its USDA food. "Dhana jeeru" (coriander-cumin powder) is counted half coriander, half cumin
// (assumed split, as the pilot does). Ginger by the inch is 6 g an inch (assumed, as the pilot does: USDA weighs
// ginger by the teaspoon, 2 g, or the slice). Whole spices that stay in the pot or weigh under about 1 g (cinnamon
// stick, cloves, peppercorns, bay leaf, dried red chilli), and hing, curry leaves, kokum, ajwain and garam masala
// (no USDA entry) are left out and named in each dish.
//
// How the pulses are weighed: the batch gives DRY grams and the build turns them into USDA's own cooked, boiled form
// (raw kcal ÷ cooked kcal: mung 3.31, cowpeas 2.90, hyacinth beans 2.94, chickpeas 2.30, moth beans 2.93). The
// cooked weight then comes from one of two routes:
//   - dry kathol (sukha mag, matki): no liquid is left in the pan, so the pulse counts as USDA analysed it cooked,
//     the way bhaat does, and every other ingredient keeps its weight (`factor: 1`);
//   - kathol with rasa, and the chhuti dal: everything that went in, plus ALL the water in the pot, less FSANZ's
//     weight change for "dishes where mature legumes are the major ingredient, boiled, pressure cooked or fried",
//     −10% (`eaten_change_pct`). The water in the pot counts what the beans carry in: beans boiled and DRAINED
//     arrive at USDA's cooked weight, so the water they took up (dry grams × (raw kcal ÷ cooked kcal − 1)) is added
//     to the water poured in afterwards; beans SOAKED and drained carry 77% of their dry weight in water
//     (Pathan et al. 2023, Sci Rep, doi:10.1038/s41598-023-33802-y, Table 1: untreated chickpeas gained 75.65–77.75%
//     in a 9 h soak; measured for chickpeas, assumed the same for moong and vaal).
// Fangavela mag is the exception: its sprouts are weighed as sprouts (USDA raw mung sprouts), not as dry pulse, and
// lose an assumed 10% in a short steam.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

const FSANZ_LEGUME_DISH =
  'FSANZ AUSNUT weight-change factors: dishes where mature legumes are the major ingredient (bean stew, lentil stew, chilli con carne), boiled, pressure cooked or fried, −10%';
const PULSE_YIELDS =
  'Cross-check for dry pulses: Bognár 2002 (BFE-R-02-03), beans boiled or stewed 2.50 ± 0.10 and lentils 2.73 ± 0.06 times the dry weight; FSANZ AUSNUT, dried chickpeas, beans and lentils boiled +183%';

export const NEW_INGREDIENTS = {
  tomato_sauce_canned: { fdc: 170054, water: 91.3, rf: 'veg' }, // Tomato products, canned, sauce (US "tomato sauce")
  // Mothbeans, mature seeds, cooked, boiled, without salt (matki, math), from 172425 raw; fill Mung beans, mature
  // seeds, cooked, boiled (174257, the same genus, Vigna) ONLY for the columns moth beans were never measured for
  // (fibre, sugars, vitamins E and K, choline, carotenoids, two amino acids).
  moth_beans: { fdc: 172426, water: 69.2, cookedOf: 172425, fill: 174257, rf: 'none' },
};

export const DISHES = [
  {
    id: 'mag-sukha',
    name: 'Mag, sukha',
    aliases: [
      'sukha mag', 'suka mag', 'sukha mug', 'sukha moong', 'sukha mung', 'sookha moong', 'sukhe moong', 'dry moong',
      'dry mag', 'dry whole moong', 'dry moong sabzi', 'sukha moong sabzi', 'vaghareli mag', 'vagharela mag',
      'vagharela mung', 'mag nu sukhu shaak', 'સૂકા મગ', 'વઘારેલા મગ', 'સુકા મગ', 'सूखे मूंग', 'सूखी मूंग की सब्जी',
    ],
    group: 'Kathol',
    processing: 'whole',
    refined_carbs: false,
    // Per 1 cup (207 g, USDA raw mung beans) of dry whole moong: both recipes use 1 cup, so neither is scaled.
    // Archana's Kitchen's Jain vaghareli mag (A) soaks overnight and pressure cooks; Bliss of Cooking (B) soaks
    // 30 minutes and pressure cooks with 2 cups water, boiling off any left. Ginger: 2 inch (A, 12 g) and 1 tsp
    // chopped (B, 2 g). Green chilli 1 in both. Turmeric ½ tsp in both. Cumin seed 1 tsp in both, plus B's 1 tsp
    // ground cumin. B alone: 1 tsp coriander powder, ½ tsp chilli powder and 1 tbsp chopped garlic (marked optional
    // but cooked in the vaghar; USDA 2.8 g a tsp, 8.4 g), each at half. Lemon: 1 lemon's juice (A, 47 g) and 1 tsp
    // (B, USDA 244 g a cup, 5.1 g). Coriander leaves: 6 sprigs (A, USDA 9 sprigs = 20 g, 13.3 g) and 1 tbsp (B,
    // USDA ¼ cup = 4 g). Salt: A's 1 tsp (B says "to taste"). Left out: curry leaves (A) and hing (B).
    batch: [
      ['moong_whole', 207], ['ginger', 7], ['green_chilli', 4], ['garlic', 4.2], ['turmeric', 1.5], ['cumin', 3.15],
      ['coriander_powder', 0.9], ['chilli_powder', 0.45], ['lemon_juice', 26], ['coriander_leaves', 7.15],
      ['salt', 6],
    ],
    cook: { veg: 'veg_stirfry' },
    // Fat: 1 tsp oil (A, 4.5 g) and 2 tbsp ghee (B: 1 tbsp to fry the moong before cooking, 1 tbsp for the vaghar,
    // 25.6 g); the mean, 15.05 g, counted as ghee, which is most of it. Heavy is ×2 (assumed: no published restaurant
    // figure found).
    fat: { type: 'ghee', g: 15.05, heavy_factor: 2 },
    yield: {
      factor: 1,
      of: ['moong_whole'],
      water_g: 480,
      how: 'No liquid is left in the pan, so the moong counts as USDA’s cooked mung beans as analysed (FDC 174257, 72.7% water): 207 g dry becomes 684 g by energy. B’s 2 cups of water (480 g; A gives no amount) plus the dry moong is 687 g, just what that cooked weight needs, so nothing is left to drain. The other ingredients keep their weight. Bognár’s 2.50 for beans and FSANZ’s +183% are lower than mung’s 3.31: mung takes up more water, as USDA’s own analysis shows.',
    },
    servings: [katori(168, 'cooked whole mung beans 202 g per cup (USDA SR Legacy 174257), 0.84 g/ml')],
    sources: [
      { cite: "Archana's Kitchen (Archana Doshi), Jain style whole green moong dal sabzi (Gujarati vaghareli mag)", url: 'https://www.archanaskitchen.com/jain-style-whole-green-moong-dal-subzi-recipe-gujarati-vaghareli-mag' },
      { cite: 'Bliss of Cooking (Sangita Agrawal), Sukha moong sabzi', url: 'https://www.blissofcooking.com/?p=14232' },
      { cite: 'USDA SR Legacy 174257 Mung beans, mature seeds, cooked, boiled, without salt (72.7% water), from 174256 raw' },
      { cite: PULSE_YIELDS },
    ],
  },

  {
    id: 'mag-rasawala',
    name: 'Mag, rasawala',
    aliases: [
      'rasawala mag', 'rasavala mag', 'rasawala mung', 'rasawala moong', 'mag nu shaak', 'mag nu shak', 'mag nu saak',
      'mag nu rasawalu shaak', 'mag nu rasavalu saak', 'lasanwala mag', 'gujarati mag', 'whole moong curry',
      'green moong curry', 'moong bean curry', 'mung bean curry', 'sabut moong dal', 'whole green moong dal',
      'રસાવાળા મગ', 'મગનું શાક', 'મગ નું શાક', 'साबुत मूंग दाल', 'रसेदार मूंग', 'mag'],
    group: 'Kathol',
    processing: 'whole',
    refined_carbs: false,
    // Per 250 g dry whole moong, J Cooking Odyssey's batch (A, weighed); MySpicyKitchen (B, ½ cup, USDA raw mung
    // 207 g a cup, 103.5 g) is scaled ×2.4155. A is the tomato-garlic rasa; B has no tomato or garlic. A alone:
    // 150 g tinned tomatoes, 4 garlic cloves, 1 tsp chilli powder, ½ tsp turmeric and 2 tbsp coriander leaves (USDA
    // ¼ cup = 4 g), each at half. Green chilli: 4 (A) and 4–5 small (B, taken as 4.5 × 4 g). Ginger: 1 inch (A, 6 g)
    // and 1 tsp chopped (B, 2 g). Coriander powder 1 tsp (A) and ½ tsp (B). Cumin: ½ tsp ground (A) and ¼ tsp seed
    // (B). Mustard seed ½ tsp (A) and ¼ tsp (B). Lime juice 1–2 tsp (B only, taken as 1½ tsp; USDA lime juice 242 g a
    // cup), at half. Salt: B's ¾ tsp (A says "to taste"). Left out: curry leaves and ¼ tsp garam masala (A); hing,
    // 2 cloves, ½ inch cinnamon stick, 2 optional cardamom pods and ¼–½ tsp garam masala (B); B's jaggery is optional
    // and its author skips it.
    batch: [
      ['moong_whole', 250], ['tomato_crushed_canned', 75], ['garlic', 6], ['green_chilli', 29.7], ['ginger', 5.4],
      ['chilli_powder', 0.9], ['turmeric', 0.75], ['coriander_powder', 1.99], ['cumin', 1.16], ['mustard_seed', 1.1],
      ['coriander_leaves', 1], ['lime_juice', 9.1], ['salt', 10.9],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { tomato_crushed_canned: 'tomato_boiled' },
    // Fat: 3 tbsp oil (A, 40.8 g) and 1 tbsp oil + 1 tsp ghee (B, 17.9 g; its author used butter), ×2.4155 = 43.2 g;
    // the mean, 42.0 g, counted as groundnut oil (B's 4.3 g of ghee folded in). Heavy is ×2 (assumed: no published
    // restaurant figure found).
    fat: { type: 'groundnut_oil', g: 42, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -10,
      water_g: 1065.8,
      how: 'Everything in the pot, plus the cooking fat and all its water, less 10% (FSANZ AUSNUT, dishes where mature legumes are the major ingredient, boiled or pressure cooked). Water: A pressure cooks in 2–3 cups and adds ½–1 cup to the rasa (taken as 2½ and ¾, 780 g; A’s soak is optional, so none is counted). B soaks 2–3 hours, then cooks in 1 cup and adds about 1 more (480 g, ×2.4155 = 1159 g), plus the water the soaked moong carries in, 77% of its 250 g dry weight, 192.5 g (Pathan et al. 2023’s chickpea figure, assumed for moong). The mean is 1065.8 g. Unlike sukha mag, a thin rasa is left around the cooked moong.',
    },
    servings: [katori(205, 'a thin, dal-like rasa, about 1.03 g/ml (assumed, as the Gujarati dal: it is mostly water)')],
    estimated: 'The water the soaked moong takes up before cooking is taken from a chickpea soaking study (77% of the dry weight); no one has measured it for moong.',
    sources: [
      { cite: 'J Cooking Odyssey (Jagruti), Mag nu saak (mung bean curry)', url: 'https://www.jcookingodyssey.com/?p=905' },
      { cite: 'MySpicyKitchen (Usha Rao), Moong bean dal, Gujarati mag', url: 'https://www.myspicykitchen.net/?p=16744' },
      { cite: FSANZ_LEGUME_DISH },
    ],
  },

  {
    id: 'fangavela-mag',
    name: 'Fangavela mag',
    aliases: [
      'fangavela mung', 'fangavela moong', 'fangaavela mag', 'fangavela mag nu shaak', 'ugadela mag', 'ugadela mug',
      'ugadela moong', 'sprouted moong sabzi', 'moong sprouts sabzi',
      'mung sprouts sabzi', 'moong sprouts stir fry', 'sprouted green moong stir fry', 'ફણગાવેલા મગ', 'ઉગાડેલા મગ',
      'अंकुरित मूंग की सब्जी', 'मूंग स्प्राउट्स की सब्जी',
    ],
    group: 'Kathol',
    processing: 'whole',
    refined_carbs: false,
    // Per 250 g moong sprouts, Indian Healthy Recipes' batch (A), which weighs its 3 cups of sprouts at 250 g;
    // Indiaphile (B, 1 cup) is scaled ×3 by that same weighing (83.3 g a cup; USDA's 104 g a cup is for long bean
    // sprouts). Ranges in A count at their middle. Cumin seed ½–¾ tsp (A) and 1 tsp (B). Garlic 3–4 cloves (A) and
    // 2 (B). Turmeric ¼ tsp in both (marked optional in B). A alone: ¼–½ tsp mustard seed, 1 tsp skinned urad dal
    // fried in the vaghar (USDA raw mungo beans 207 g a cup, 4.3 g), 1–2 green chillies, ½–¾ inch ginger, ¼ cup grated
    // fresh coconut (USDA shredded 80 g a cup, 20 g), 2 tbsp coriander leaves and ¾–1 tbsp lemon juice; B alone ½ tsp
    // chilli powder; each at half. Salt: A's ⅓ tsp (B says "to taste"). Left out: dried red chillies, curry leaves
    // and hing (A), and A's optional crushed sesame garnish. Indian Healthy Recipes is Andhra-style (coconut, urad
    // dal); Archana's Kitchen's Gujarati vagharela mag was fetched but not used: its card asks for the juice of 2
    // lemons for 1 cup of sprouts, more juice than sprouts.
    batch: [
      ['moong_sprouts', 250], ['urad_raw', 2.15], ['garlic', 14.25], ['ginger', 1.9], ['green_chilli', 3],
      ['coconut_fresh', 10], ['cumin', 3.8], ['mustard_seed', 0.38], ['turmeric', 1.5], ['chilli_powder', 1.35],
      ['coriander_leaves', 1], ['lemon_juice', 6.65], ['salt', 2],
    ],
    cook: { veg: 'veg_stirfry', legume: 'legume_fried' },
    // Fat: 1–1½ tbsp ghee or oil (A, 16 g) and 1 tsp oil per cup (B, 4.5 g, ×3 = 13.5 g); the mean, 14.75 g, counted
    // as groundnut oil (A offers oil in place of its ghee, B uses oil). Heavy is ×2 (assumed: no published restaurant
    // figure found).
    fat: { type: 'groundnut_oil', g: 14.75, heavy_factor: 2 },
    yield: {
      water_g: 52.5,
      loss_pct: 10,
      how: 'Everything plus the water (3–4 tbsp in A, 52.5 g; B’s “splash” is taken as the same), less 10% (assumed, as for a short simmer: the sprouts steam 2–4 minutes). FSANZ gives mung and other sprouts pressure-cooked +37%, so sprouts take water up rather than lose it.',
    },
    servings: [katori(104, 'stir-fried mung bean sprouts 124 g per cup (USDA SR Legacy 169138), 0.52 g/ml')],
    estimated: 'USDA’s only raw mung sprouts (FDC 169957) are the long bean sprouts, 90% water. The short-tailed sprouts cooked in Indian homes are denser, so energy, protein and carbohydrate here are likely too low, perhaps by a lot: treat them as a floor.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Sprouted green moong stir fry (sprouts weighed: 3 cups = 250 g)', url: 'https://www.indianhealthyrecipes.com/wprm_print/sprouted-green-moong-stir-fry' },
      { cite: 'Indiaphile (Puja), Simple mung bean sprout sauté (ugadela mug)', url: 'https://indiaphile.info/moong-bean-saute' },
      { cite: 'FSANZ AUSNUT weight-change factors: mung bean sprouts, horse gram sprouts and other sprouts, pressure cooker stewed, +37%' },
      { cite: 'USDA SR Legacy 169957 Mung beans, mature seeds, sprouted, raw (90.4% water)' },
    ],
  },

  {
    id: 'mag-ni-chhuti-dal',
    name: 'Mag ni chhuti dal',
    aliases: [
      'mag ni chuti dal', 'mag ni chutti dal', 'mag ni chhuti daal', 'mag ni chuti daal', 'mug ni chutti dal',
      'chhuti mag ni dal', 'chutti moong dal', 'chhuti moong dal', 'chhuta moong dal', 'dry moong dal',
      'dry yellow moong dal', 'sukhi moong dal', 'sookhi moong dal', 'sukhi mung dal', 'મગની છૂટી દાળ',
      'મગ ની છુટ્ટી દાળ', 'सूखी मूंग दाल', 'सूखी मूंग की दाल',
    ],
    group: 'Kathol',
    processing: 'whole',
    refined_carbs: false,
    // Per 1 cup of split yellow moong dal in both recipes, so neither is scaled; a cup is taken as 207 g, USDA's raw
    // whole mung beans (assumed for the split dal: USDA has no split moong). Mayuri's Jikoni (A) soaks the dal in
    // 1 cup of water and cooks it in that same water, lid on, until the grains are just done; J Cooking Odyssey (B)
    // soaks and drains it and cooks it in "a small amount" of water. Cumin seed 1 tsp (A) and ½ tsp (B), plus A's
    // 1 tsp dhana jeeru. Turmeric ¼ tsp (A) and ½ tsp (B). Chilli powder ½ tsp (A) and 1 tsp (B). Green chilli and
    // ginger: 1 tsp chilli paste (USDA ½ cup chopped = 75 g, 3.1 g) and 1 tsp ginger paste (2 g) in A; ½ tsp of the
    // two crushed together in B, taken as half each. Coriander leaves 2–3 tbsp (A) and 2 tbsp (B), USDA ¼ cup = 4 g.
    // A alone ½ tsp mustard seed, B alone 1 tsp lemon juice (USDA 244 g a cup), each at half. Salt: A's 1 tsp (B
    // gives no amount). Left out: hing (both) and B's dried red chilli. Water: A soaks the dal in 1 cup and cooks it in
    // that same cup (240 g, all of the water); B soaks, drains and adds "a small amount", so neither its soak uptake
    // nor its cooking water is known, and A's whole cup stands in for both.
    batch: [
      ['moong_dal', 207], ['green_chilli', 1.94], ['ginger', 1.25], ['turmeric', 1.13], ['chilli_powder', 1.35],
      ['cumin', 2.1], ['coriander_powder', 0.45], ['mustard_seed', 0.5], ['lemon_juice', 2.55],
      ['coriander_leaves', 2.25], ['salt', 6],
    ],
    cook: { veg: 'veg_boiled' },
    // Fat: 1 tbsp oil (A, 13.6 g) and 2 tbsp (B, 27.2 g); the mean, 20.4 g. Heavy is ×2 (assumed: no published
    // restaurant figure found).
    fat: { type: 'groundnut_oil', g: 20.4, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -10,
      water_g: 240,
      how: 'Everything in the pan plus the cooking fat and A’s 1 cup of water (240 g; B gives no amount), less 10% (FSANZ AUSNUT, dishes where mature legumes are the major ingredient, boiled). The dal takes up all the water and none is drained, so it ends far drier than USDA’s boiled mung beans (72.7% water): that is what keeps the grains separate.',
    },
    servings: [katori(150, 'separate, just-cooked grains, about 0.75 g/ml, judged: between USDA cooked rice (158 g a cup, 0.67 g/ml) and cooked mung beans (202 g a cup, 0.84 g/ml)')],
    estimated: 'Split moong dal is counted as cooked whole mung beans (USDA has no split moong): a little more fibre than the real dish.',
    sources: [
      { cite: "Mayuri's Jikoni, Mag ni dal (Gujarati mag ni chutti dal)", url: 'https://mayuris-jikoni.com/wprm_print/mag-ni-dal-gujarati-mag-ni-chutti-dal' },
      { cite: 'J Cooking Odyssey (Jagruti), Mag ni dal (mag ni chutti dal)', url: 'https://www.jcookingodyssey.com/?p=419' },
      { cite: FSANZ_LEGUME_DISH },
    ],
  },

  {
    id: 'chora-nu-shaak',
    name: 'Chora nu shaak',
    aliases: [
      'chora nu shak', 'chora nu saak', 'chora nu rasawalu shaak', 'chawli nu shaak', 'chavli nu shaak', 'chawli curry',
      'lobia curry', 'lobia masala', 'lobia ki sabzi', 'black eyed peas curry', 'black eyed beans curry',
      'black-eyed pea curry', 'cowpea curry', 'ચોળાનું શાક', 'ચોળા નું શાક', 'लोबिया की सब्जी',
      'चवली की सब्जी',
    ],
    group: 'Kathol',
    processing: 'whole',
    refined_carbs: false,
    // Per 1 cup of dried black-eyed peas in both recipes (USDA raw cowpeas 167 g a cup), so neither is scaled. Both
    // boil the peas and DRAIN them, then simmer them in a masala with fresh water. Tomato: ½ cup fresh tomato purée
    // (Mayuri's Jikoni, A; 125 g, taken at the density of USDA canned purée, 250 g a cup) and ½ cup canned tomato
    // sauce (Indiaphile, B; USDA 245 g a cup), each at half. Besan 2 tbsp (A) and 1 tbsp (B). Jaggery: B's 1 tbsp
    // packed (13.8 g); A adds jaggery in its method with no amount, so B's is used for both. Ginger 1 tsp in both.
    // Cumin: ½ tsp seed and ½ tsp of dhana jeeru's cumin (A), 1 tsp seed and 1 tsp roasted cumin powder (B).
    // Coriander powder: the other ½ tsp of A's dhana jeeru and B's 1 tsp. Turmeric ½ tsp in both. Chilli powder
    // ½ tsp (A) and 1 tsp (B). A alone 1 tsp minced green chilli (USDA ½ cup chopped = 75 g) and ½ tsp mustard seed;
    // B alone 6 garlic cloves; each at half. Coriander leaves: A's 2 tbsp (B: "to taste"). Salt: A's 1½ tsp (B: "to
    // taste"); ½ tsp of it goes into the boiling water that is drained, counted as if it all stayed. Left out:
    // cinnamon stick, cloves, peppercorns, dried red chilli, kokum, ajwain and hing (A); ajwain (1 tsp), hing, bay
    // leaf, dried red chilli and ½ tsp garam masala (B); B's lemon juice "to taste" (no amount in either).
    batch: [
      ['cowpeas', 167], ['tomato', 62.5], ['tomato_sauce_canned', 61.25], ['besan', 8.63], ['jaggery', 13.8],
      ['ginger', 2], ['green_chilli', 1.55], ['garlic', 9], ['turmeric', 1.5], ['chilli_powder', 1.35],
      ['coriander_powder', 1.35], ['cumin', 3.15], ['mustard_seed', 0.5], ['coriander_leaves', 2], ['salt', 9],
    ],
    cook: { veg: 'veg_boiled', flour: 'flour_boiled' },
    rf: { tomato: 'tomato_boiled', tomato_sauce_canned: 'tomato_boiled' },
    // Fat: 1 tbsp oil and 1 tbsp ghee (A, the ghee marked optional; 26.4 g) and 3 tbsp oil (B, 40.8 g); the mean,
    // 33.6 g, counted as groundnut oil (A's ghee folded in). Heavy is ×2 (assumed: no published restaurant figure
    // found).
    fat: { type: 'groundnut_oil', g: 33.6, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -10,
      water_g: 617,
      how: 'Everything in the pot, plus the cooking fat and its water, less 10% (FSANZ AUSNUT, dishes where mature legumes are the major ingredient, boiled or pressure cooked). The peas are drained, so they arrive at USDA’s cooked weight and carry the water they took up: 167 g dry × (336 ÷ 116 kcal − 1) = 317 g. The water poured in afterwards is 2 cups (A) and ½ cup (B, which says to add more to taste), mean 300 g; 617 g in all.',
    },
    servings: [katori(212, 'beans in a thick gravy, about 1.06 g/ml: USDA canned baked beans, plain (175182), 254 g a cup')],
    sources: [
      { cite: "Mayuri's Jikoni, Chora nu shaak, Gujarati style", url: 'https://mayuris-jikoni.com/wprm_print/chora-nu-shaak-gujarati-style' },
      { cite: 'Indiaphile, Chora nu shaak (Gujarati-style black-eyed peas)', url: 'https://indiaphile.info/wprm_print/14827' },
      { cite: FSANZ_LEGUME_DISH },
      { cite: 'USDA SR Legacy 173759 Cowpeas, common, mature seeds, cooked, boiled, without salt, from 173758 raw (the water drained peas carry)' },
    ],
  },

  {
    id: 'vaal-nu-shaak',
    name: 'Vaal nu shaak',
    aliases: [
      'vaal nu shak', 'vaal nu saak', 'vaal nu rasawalu shaak', 'vaal curry', 'vaal sabzi', 'field beans curry',
      'dried field beans curry', 'butter beans curry', 'lima beans curry', 'gujarati lima beans curry', 'વાલનું શાક',
      'વાલ નું શાક', 'वाल की सब्जी', 'वाल का शाक', 'vaal', 'val nu shaak'],
    group: 'Kathol',
    processing: 'whole',
    refined_carbs: false,
    // Per 2 cups of dried vaal, Mayuri's Jikoni's batch (A); Indiaphile (B, 1 cup) is scaled ×2. A cup is taken as
    // 210 g, USDA's raw hyacinth beans, the vaal this spec counts (assumed: both authors cook abroad and name the bean
    // lima, which USDA weighs at 178 g a cup). A soaks, boils in 3 cups of water and DRAINS, then simmers the beans
    // in a fresh gravy; B soaks, drains, pressure cooks in 3 cups of water and keeps it. Tomato: ¼ cup passata (A,
    // counted as USDA crushed canned tomato, ½ cup = 121 g, so 60.5 g) and ½ cup canned tomato sauce (B, USDA 245 g a
    // cup), each at half. Besan 2 tbsp (A) and 1 tbsp (B, ×2). Jaggery 1 tbsp (A) and 1½ tbsp (B), packed. Dhana
    // jeeru 1 tbsp in both. Turmeric ½ tsp in both (A's in two lots). Chilli powder ¼ tsp (A) and 1½ tsp Kashmiri
    // (B). Ginger: 1 tbsp paste (A, 6 g) and 1 tsp grated (B). A alone 1 tsp green chilli paste (USDA ½ cup chopped =
    // 75 g) and 1 tsp mustard seed; B alone 8 garlic cloves and 2 tbsp tamarind pulp (USDA raw tamarind pulp 120 g a
    // cup, 15 g); each at half. Coriander leaves: A's ¼ cup (USDA 4 g; B gives no amount). Salt: A's 1½ tsp (B's list
    // says "to taste"; its ½ tsp is only what goes in with the beans). Left out: cinnamon stick, cloves, peppercorns,
    // kokum, dried red chilli, ½ tsp ajwain and hing (A); 1½ tsp ajwain, hing, cinnamon, cloves, bay leaf, dried red
    // chilli and 1 tsp garam masala (B).
    batch: [
      ['vaal', 420], ['tomato_crushed_canned', 30.25], ['tomato_sauce_canned', 122.5], ['besan', 11.5],
      ['jaggery', 27.6], ['tamarind', 15], ['ginger', 5], ['green_chilli', 1.55], ['garlic', 24], ['turmeric', 2.25],
      ['chilli_powder', 2.93], ['coriander_powder', 4.05], ['cumin', 4.73], ['mustard_seed', 1],
      ['coriander_leaves', 4], ['salt', 9],
    ],
    cook: { veg: 'veg_boiled', flour: 'flour_boiled' },
    rf: { tomato_crushed_canned: 'tomato_boiled', tomato_sauce_canned: 'tomato_boiled' },
    // Fat: 3 tbsp oil (A, 40.8 g) and ¼ cup + 1 tbsp (B, 68 g, ×2 = 136 g); the mean, 88.4 g. B is generous, but
    // normal is always the mean of the two home recipes. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 88.4, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -10,
      water_g: 1559.2,
      how: 'Everything in the pot, plus the cooking fat and all its water, less 10% (FSANZ AUSNUT, dishes where mature legumes are the major ingredient, boiled or pressure cooked). A drains its beans, so they arrive at USDA’s cooked weight carrying 420 g × (344 ÷ 117 kcal − 1) = 815 g of water, and the gravy gets 1–1½ cups more (taken as 1¼, 300 g): 1115 g. B keeps its 3 cups of cooking water and adds ½ cup for the tamarind (840 g, ×2 = 1680 g), plus the water the soaked beans carry in, 77% of their 420 g dry weight, 323.4 g (Pathan et al. 2023’s chickpea figure, assumed for these beans): 2003.4 g. The mean is 1559.2 g.',
    },
    servings: [katori(212, 'beans in a thick gravy, about 1.06 g/ml: USDA canned baked beans, plain (175182), 254 g a cup')],
    estimated: 'Vaal is counted as USDA’s hyacinth beans (field beans); both recipes cook dried lima beans in its place, which are close in energy (115 against 117 kcal per 100 g cooked), and fibre, sugars and a few vitamins come from lima beans because hyacinth beans were never measured for them. The water the soaked beans of B take up is taken from a chickpea soaking study (77% of the dry weight).',
    sources: [
      { cite: "Mayuri's Jikoni, Vaal nu shaak (Gujarati-style lima bean curry)", url: 'https://mayuris-jikoni.com/wprm_print/vaal-nu-shaak-gujarati-style-lima-bean-curry' },
      { cite: 'Indiaphile, Vaal nu shaak (lima beans curry)', url: 'https://indiaphile.info/wprm_print/15801' },
      { cite: FSANZ_LEGUME_DISH },
      { cite: 'USDA SR Legacy 175211 Hyacinth beans, mature seeds, cooked, boiled, without salt, from 175210 raw (210 g a cup); fill 174253 Lima beans, large, mature seeds, cooked, boiled, without salt' },
    ],
  },

  {
    id: 'desi-chana-nu-shaak',
    name: 'Desi chana nu shaak',
    aliases: [
      'desi chana nu shak', 'desi chana nu saak', 'kala chana nu shaak', 'kala chana nu shak', 'kala chana nu saak',
      'rasadar kala chana', 'rasawala chana', 'rasawala kala chana', 'kala chana curry', 'kala chana sabzi',
      'black chana curry', 'black chickpea curry', 'brown chickpea curry', 'દેશી ચણાનું શાક', 'કાળા ચણાનું શાક',
      'काले चने की सब्जी', 'काला चना करी', 'chana nu shaak', 'desi chana', 'kala chana', 'black chana'],
    group: 'Kathol',
    processing: 'whole',
    refined_carbs: false,
    // Per 250 g dry kala chana, J Cooking Odyssey's batch (A, weighed before soaking); Ministry of Curry (B, 1 cup,
    // USDA raw chickpeas 200 g a cup) is scaled ×1.25. Both soak and drain the chana, then pressure cook it in water
    // that stays in the dish. A alone: 100 g passata (counted as USDA crushed canned tomato), 1 tbsp green chilli and
    // ginger paste (taken as half each: USDA ½ cup chopped chilli = 75 g, ginger 2 g a tsp), 1 tsp cumin seed and
    // 2 tbsp tamarind (USDA raw tamarind pulp 120 g a cup, 15 g), each at half. Dhana jeeru 3 tsp (A) and 1 tsp (B).
    // Chilli powder 2 tsp (A) and 1 tsp Kashmiri (B). Turmeric 1 tsp (A) and ¼ tsp (B). Jaggery 2 tbsp (A) and ½ tbsp
    // (B, marked optional), packed. B alone: 2 tbsp besan, ¾ tsp mustard seed and the juice of ½ lemon (23.5 g), each
    // at half. Coriander leaves: B's ¼ cup (USDA 4 g; A gives no amount). Salt: B's 2 tsp kosher salt, weighed by the
    // label of Morton coarse kosher salt (USDA branded FDC 2013041: ¼ tsp = 1.2 g), 9.6 g, ×1.25 = 12 g (A says "to
    // taste"). Left out: hing, 2 cloves, a piece of cinnamon, curry leaves and ½ tsp garam masala (A); hing (B).
    batch: [
      ['kala_chana', 250], ['tomato_crushed_canned', 50], ['besan', 7.19], ['jaggery', 18.1], ['tamarind', 7.5],
      ['lemon_juice', 14.7], ['green_chilli', 2.35], ['ginger', 1.5], ['turmeric', 1.97], ['chilli_powder', 2.93],
      ['coriander_powder', 1.91], ['cumin', 3.28], ['mustard_seed', 0.94], ['coriander_leaves', 5], ['salt', 12],
    ],
    cook: { veg: 'veg_boiled', flour: 'flour_boiled' },
    rf: { tomato_crushed_canned: 'tomato_boiled' },
    // Fat: 3 tbsp oil (A, 40.8 g) and 2 tbsp (B, 27.2 g, ×1.25 = 34 g); the mean, 37.4 g. Heavy is ×2 (assumed: no
    // published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 37.4, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -10,
      water_g: 642.5,
      how: 'Everything in the pot, plus the cooking fat and all its water, less 10% (FSANZ AUSNUT, dishes where mature legumes are the major ingredient, boiled or pressure cooked). B pressure cooks in 1½ cups of water (360 g, ×1.25 = 450 g) and keeps it; A says only to cover the chana, so B’s water is used for both. The soaked chana carries in 77% of its 250 g dry weight, 192.5 g (Pathan et al. 2023, Sci Rep, Table 1: untreated chickpeas, 9 h soak): 642.5 g in all.',
    },
    servings: [katori(212, 'beans in a thick gravy, about 1.06 g/ml: USDA canned baked beans, plain (175182), 254 g a cup')],
    estimated: 'A’s chana water is unmeasured, so B’s is used for both.',
    sources: [
      { cite: 'J Cooking Odyssey (Jagruti), Rasadar kala chana nu saak (Gujarati)', url: 'https://www.jcookingodyssey.com/rasadar-kala-chana-nu-saak-gujarati/' },
      { cite: 'Ministry of Curry (Archana Mundhe), Kala chana curry (Gujarati rasawala kala chana nu shak)', url: 'https://ministryofcurry.com/kala-chana-curry/' },
      { cite: FSANZ_LEGUME_DISH },
      { cite: 'USDA branded FDC 2013041, Morton coarse kosher salt (¼ tsp = 1.2 g), for B’s kosher salt' },
    ],
  },

  {
    id: 'matki-nu-shaak',
    name: 'Matki nu shaak',
    aliases: [
      'matki nu shak', 'mataki nu shaak', 'math nu shaak', 'math nu shak', 'math nu saak', 'math nu sukhu shaak',
      'matki sabzi', 'matki ki sabzi', 'moth beans sabzi', 'moth bean curry', 'moth beans curry',
      'ugadela math', 'મઠનું શાક', 'મઠ નું શાક', 'ઉગાડેલા મઠ', 'मटकी की सब्जी', 'मोठ की सब्जी',
      'मटकी उसल',
    ],
    group: 'Kathol',
    processing: 'whole',
    refined_carbs: false,
    // The dry Gujarati math nu shaak. Per 1 cup of dry moth beans, Cooking Carnival's batch (A; USDA raw moth beans
    // 196 g a cup), soaked overnight and cooked in oil with water until tender and dry. Mayuri's Jikoni (B) starts
    // from 4 cups of sprouted math with no dry weight; A says 1 cup of dry beans gives 3 cups once soaked, so B's
    // 4 cups are taken as 1⅓ cups dry, 261 g (assumed: sprouting adds a little more volume than soaking), and B is
    // scaled ×0.75. Turmeric ½ tsp in both. Dhana jeeru 1 tbsp in both. A alone 1 tbsp chilli powder and 2 tbsp lemon
    // juice (USDA 244 g a cup); B alone ½ tsp mustard seed, 1 tsp cumin seed, 1 tsp each green chilli paste (USDA
    // ½ cup chopped = 75 g) and ginger paste (2 g), 1 tsp sugar, ½ tsp ground cinnamon and ¼ tsp ground cloves; each
    // at half. Salt: B's 1–1½ tsp, taken as 1¼ (7.5 g, ×0.75; A says "to taste"). Left out: hing (both), and B's
    // cinnamon stick, 4–6 cloves and 6–8 peppercorns (whole); A's coriander garnish has no amount.
    batch: [
      ['moth_beans', 196], ['green_chilli', 1.17], ['ginger', 0.75], ['turmeric', 1.31], ['chilli_powder', 2.7],
      ['coriander_powder', 2.36], ['cumin', 3.54], ['mustard_seed', 0.38], ['cinnamon', 0.49], ['cloves', 0.2],
      ['sugar', 1.58], ['lemon_juice', 15.25], ['salt', 5.63],
    ],
    cook: { veg: 'veg_stirfry' },
    // Fat: 3 tbsp oil (A, 40.8 g) and 2 tbsp (B, 27.2 g, ×0.75 = 20.4 g); the mean, 30.6 g. Heavy is ×2 (assumed: no
    // published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 30.6, heavy_factor: 2 },
    yield: {
      factor: 1,
      of: ['moth_beans'],
      water_g: 298,
      how: 'No liquid is left in the pan, so the beans count as USDA’s cooked moth beans as analysed (FDC 172426, 69.2% water): 196 g dry becomes 575 g by energy. The other ingredients keep their weight. The water (500–600 ml in A, taken as 550 g, on soaked beans; ¼ cup in B, ×0.75, on sprouts; mean 298 g) only feeds the build’s check. Bognár gives dried beans boiled 2.50 and FSANZ +183%, a little under moth’s 2.93.',
    },
    servings: [katori(148, 'cooked moth beans 177 g per cup (USDA SR Legacy 172426), 0.74 g/ml')],
    estimated: 'B’s sprouted beans are counted from a dry weight worked out from A’s soaking volume (assumed). Fibre, sugars and a few vitamins come from mung beans: USDA never measured them for moth beans.',
    sources: [
      { cite: 'Cooking Carnival (Dhwani Mehta), Math nu shaak (moth beans sabzi)', url: 'https://www.cookingcarnival.com/math-nu-shaak/' },
      { cite: "Mayuri's Jikoni, Ugadela math (sprouted math stir fry)", url: 'https://mayuris-jikoni.com/wprm_print/ugadela-math-sprouted-math-stir-fry' },
      { cite: 'USDA SR Legacy 172426 Mothbeans, mature seeds, cooked, boiled, without salt (69.2% water), from 172425 raw (196 g a cup); fill 174257 Mung beans, cooked' },
      { cite: PULSE_YIELDS },
    ],
  },
];
