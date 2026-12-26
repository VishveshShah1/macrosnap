// Tier 4, everything else: Maharashtrian, part 1 (kanda poha, pav bhaji, misal, amti). Read by
// scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier4/maha-1.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g a tablespoon and 4.5 g a teaspoon; salt 6 g a teaspoon and 18 g a tablespoon; turmeric 3.0 g,
// chilli powder 1.8 g, coriander powder 1.8 g, cumin 2.1 g and mustard seed 2.0 g a teaspoon; jaggery 4.6 g a packed
// teaspoon; peanuts 146 g a cup; onion 110 g medium, 70 g small, 150 g large; an Indian green chilli about 4 g; a
// garlic clove 3 g; the juice of one lemon 47 g; cups of 240 ml); any other measure names its USDA food: butter
// 14.2 g a tbsp (SR Legacy 173410), chopped onion 160 g a cup, chopped tomato 180 g a cup and a medium tomato 123 g,
// chopped green pepper 149 g a cup, frozen peas 134 g a cup (170016), chopped green chilli 75 g per ½ cup, coriander
// leaves 4 g per ¼ cup, ginger 2 g and garlic 2.8 g a tsp, canned tomato puree 250 g a cup (170460), tamarind pulp
// 120 g a cup, shredded desiccated coconut 93 g a cup (168586, the only dried-coconut cup USDA gives), raw grated
// coconut 80 g a cup, raw urad 207 g a cup, dry moth beans 196 g a cup (172425), curry powder 2 g a tsp and 6.3 g a
// tbsp (170924, also the spoon weight of the two masalas it stands in for). Ginger "1 inch" is 6 g (assumed, as tiers
// 1 and 2 do); ginger-garlic paste is half ginger and half garlic by volume (assumed, as tiers 1 and 2 do). A piece
// whose size the recipe doesn't give takes USDA's medium (piece size assumed).
//
// Left out everywhere, and named in each dish: hing, curry leaves, kokum, kasuri methi (dried fenugreek leaves, about
// 1 g a batch, no USDA entry) and garnishes served on top (coriander, lemon wedges) unless a recipe stirs them in.
// "Oil" with no kind is refined sunflower oil (tier 4; assumed). No restaurant or caterer recipe with measured fat was
// looked for or found, so heavy is ×2 (assumed) throughout.
//
// The two Maharashtrian masalas: goda masala (amti, misal) and pav bhaji masala go in by the tablespoon, so they are a
// real part of the dish, not an "under 1 g" leave-out. USDA has neither; its curry powder, the one analysed ground
// spice blend (coriander, cumin, chilli and turmeric lead it, as they lead both masalas), stands in for both under
// their own keys, as methi_leaves stands in with spinach (assumed proxy).

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

const FSANZ_LEGUME_DISH =
  'FSANZ AUSNUT weight-change factors: dishes where mature legumes are the major ingredient (bean stew, lentil stew, chilli con carne), boiled, pressure cooked or fried, −10%';
const CURRY_POWDER = 'USDA SR Legacy 170924 Spices, curry powder (2 g a tsp, 6.3 g a tbsp), the stand-in for goda masala and pav bhaji masala';

export const NEW_INGREDIENTS = {
  // Goda masala (kala masala): USDA has no Maharashtrian spice blend. Curry powder, the one ground spice blend USDA
  // analysed (SR Legacy, 50 of 50 columns), stands in; goda masala also roasts in dry coconut and sesame, so its real
  // fat is likely a little higher.
  goda_masala: {
    fdc: 170924,
    water: 8.8,
    rf: 'none',
    proxy: 'Spices, curry powder: USDA has no goda masala; both are ground blends led by coriander seed, cumin and chilli',
  },
  // Pav bhaji masala: the same stand-in. Its coriander, cumin, chilli, fennel, black pepper and amchur sit closer to
  // curry powder than to any single spice USDA analysed.
  pav_bhaji_masala: {
    fdc: 170924,
    water: 8.8,
    rf: 'none',
    proxy: 'Spices, curry powder: USDA has no pav bhaji masala; both are ground blends led by coriander seed, cumin and chilli',
  },
  // Store-bought tomato puree (Cook with Manali's pav bhaji): copied exactly from tier3/dal.mjs, which defines the same
  // key the same way.
  tomato_puree_canned: { fdc: 170460, water: 87.9, rf: 'veg' }, // Tomato products, canned, puree, without salt added
};

// Misal: the kat (the curry) and the plate's toppings, kept apart so the boil-off touches only what is in the pot
// (see the misal spec for where each number comes from).
const MISAL_CURRY = [
  ['moth_beans', 98], ['mustard_seed', 1.75], ['cumin', 1.84], ['onion', 135], ['garlic', 8.25], ['ginger', 9],
  ['coconut_dry', 17.44], ['tomato', 129], ['salt', 8.63], ['turmeric', 1.13], ['chilli_powder', 2.03],
  ['coriander_powder', 0.9], ['goda_masala', 10.45], ['jaggery', 6.9], ['tamarind', 1.25],
];
const MISAL_TOPPINGS = [['sev', 68.75], ['onion', 47.5, 'none']];
const MISAL_WATER = 1502; // see yield.how
const MISAL_OIL = 48.7;
const MISAL_CURRY_RAW = MISAL_CURRY.reduce((a, [, g]) => a + g, 0);
const MISAL_BASE_G = Math.round(((MISAL_CURRY_RAW + MISAL_WATER + MISAL_OIL) * 0.9 - MISAL_OIL + MISAL_TOPPINGS.reduce((a, [, g]) => a + g, 0)) * 10) / 10;

export const DISHES = [
  {
    id: 'kanda-poha',
    name: 'Kanda poha',
    aliases: [
      'kande pohe', 'kanda pohe', 'kande poha', 'onion poha', 'maharashtrian poha', 'maharashtrian kanda poha',
      'maharashtrian kande pohe', 'कांदे पोहे', 'कांदा पोहे', 'कांदा पोहा', 'प्याज पोहा', 'प्याज वाला पोहा', 'pohe', 'avalakki', 'avalakki bath', 'aval upma'],
    group: 'Maharashtrian',
    processing: 'whole',
    refined_carbs: true, // poha is flattened white rice
    // The Maharashtrian onion poha: no potato (tier 1's batata poha has it). Per 2 cups poha: both recipes use 2 cups,
    // so neither is scaled. A cup of thick poha is 120 g by the label of Deep Foods (Bansi) thick poha, USDA branded
    // FDC 2265565 (30 g per ¼ cup), as tier 1's batata poha and tier 2's Indori poha; Yummy Tummy Aarthi doesn't say
    // which flakes, so the same cup is used (assumed): 240 g. Madhura's Recipe (A, Madhura Bachal) and Yummy Tummy
    // Aarthi (B, Aarthi Satheesh). Oil-fried raw peanuts 2 tbsp (A) and 1 tbsp (B), at 146 g a cup. Mustard seed ½ tsp
    // (A) and 1 tsp (B). Onion: 2 (A, size not given, medium assumed, 220 g) and 1 large (B, 150 g). Green chillies 3
    // (A) and 3–5 (B, taken as 4). Turmeric ½ tsp (A) and ½ + ½ tsp (B). A alone ½ tsp cumin seed, at half; B alone 1 tsp
    // urad dal fried in the tempering (raw mungo beans, 207 g a cup), at half. Salt: both say "to taste", so about 1% of
    // the cooked weight (salt assumed). Sugar: A adds it "to taste" and B's method adds "a little"; neither measures it,
    // so none is counted. Left out: hing and curry leaves (both), B's lemon juice ("to taste"), and the coriander
    // leaves both stir in without an amount.
    batch: [
      ['poha', 240], ['peanuts', 13.69], ['urad_raw', 2.16], ['mustard_seed', 1.5], ['cumin', 0.53], ['onion', 185],
      ['green_chilli', 14], ['turmeric', 2.25], ['salt', 6.3],
    ],
    cook: { grain: 'flour_boiled', veg: 'veg_stirfry', legume: 'legume_fried' },
    rf: { peanuts: 'nuts_roasted' },
    // Oil: 2 tbsp (A, 27.2 g) and 1 tbsp (B, 13.6 g) per 240 g poha; the mean, 20.4 g. No kind named, so sunflower oil
    // (tier 4; assumed). Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 20.4, heavy_factor: 2 },
    yield: {
      water_g: 180,
      loss_pct: 5,
      how: 'Assumed, as tier 1’s batata poha and tier 2’s Indori poha: no published yield or moisture for cooked poha was found. A rinses the poha and rests it, taken to take up its own weight of water (240 g, assumed); B mixes it with ½ cup of water (120 g, measured); the mean, 180 g. 5% of the pot is taken to steam off in the covered pan (assumed).',
    },
    servings: [
      { unit: 'plate', label: '1 plate', share: 1 / 4, source: 'Madhura’s Recipe and Yummy Tummy Aarthi: 4 servings from 2 cups poha' },
      katori(110, 'about 0.55 g/ml, judged as tier 1’s batata poha: USDA cooked rice is 158 g a cup (0.67 g/ml); poha flakes pack more loosely'),
    ],
    estimated: 'The water the poha takes up rests on one measured recipe and one assumption (its own weight), as for batata poha: no lab figure for cooked poha was found. The salt is assumed at 1% because neither recipe measures it.',
    sources: [
      { cite: 'Madhura’s Recipe (Madhura Bachal), Maharashtra special kande pohe', url: 'https://madhurasrecipe.com/maharashtra-special-kande-pohe/' },
      { cite: 'Yummy Tummy Aarthi, Onion poha (kanda poha)', url: 'https://www.yummytummyaarthi.com/kanda-poha-recipe-onion-poha-recipe/' },
      { cite: 'USDA branded FDC 2265565, Deep Foods (Bansi) thick poha: ¼ cup = 30 g (the cup of poha)' },
    ],
  },

  {
    id: 'pav-bhaji',
    name: 'Bhaji (for pav bhaji)', // the plate with its pav and butter is plates.mjs
    aliases: [
      'pav bhaji bhaji', 'bhaji of pav bhaji', 'pav bhaji curry', 'bhaji without pav', 'pav bhaji without pav', 'mumbai bhaji',
      'bombay bhaji', 'पाव भाजी की भाजी', 'પાવભાજી ની ભાજી',
    ],
    group: 'Maharashtrian',
    processing: 'whole',
    refined_carbs: false,
    // The bhaji only: the pav and the butter put on the pav or on top at the table are their own lines. Per 500 g
    // potato. Both recipes weigh their vegetables: Cook with Manali (A, Manali Singh) 385 g potato, 215 g cauliflower,
    // 135 g green pepper, 230 g onion, 24 g ginger, 20 g garlic and 425 g tomato, scaled ×1.2987; Indian Healthy Recipes
    // (B, Swasthi) 300 g potato, 100 g cauliflower, 75 g peas, 75 g carrot, 125 g onion and 125 g tomato, scaled
    // ×1.6667. Both count as USDA potato with its skin (assumed, as tier 2's aloo matar). Capsicum: A's weighed 135 g
    // and B's ½ cup chopped (74.5 g). Peas: ½ cup frozen (A, USDA frozen peas 134 g a cup) and B's 75 g, both counted as
    // raw green peas. B's cauliflower and carrot are marked optional, but both are part of the bhaji as B makes it, so
    // they count (the carrot, B's alone, at half). Ginger and garlic: A's weighed 24 g and 20 g; B's 1 tbsp ginger-garlic
    // paste, split half and half. Green chillies 2 (A) and 1 (B). Chilli powder: 2 tsp Kashmiri + ½ tsp hot (A) and
    // 1–1½ tsp Kashmiri (B, taken as 1¼). Pav bhaji masala 1 tbsp + 1 tsp (A) and 1–1½ tbsp (B, taken as 1¼), at curry
    // powder's spoon weights. Salt 1¼ tsp (A) and 1 tsp (B). A alone, each at half: ⅓ cup store-bought tomato puree,
    // 1 tsp cumin seed, 3 tbsp coriander leaves and the juice of 1 large lemon (taken as one lemon, 47 g), both stirred
    // into the pot. B alone: ¼ tsp turmeric, at half. Left out: kasuri methi (both, about 1 g, no USDA entry), A's
    // optional ½ tsp sugar, and the onion, coriander, lemon and butter served on top.
    batch: [
      ['potato', 500], ['cauliflower', 222.94], ['bell_pepper', 149.75], ['peas', 106.01], ['carrot', 62.5],
      ['onion', 253.52], ['ginger', 18.08], ['garlic', 16.49], ['green_chilli', 8.53], ['tomato', 380.14],
      ['tomato_puree_canned', 54.11], ['cumin', 1.36], ['turmeric', 0.62], ['chilli_powder', 4.8],
      ['pav_bhaji_masala', 11.95], ['salt', 9.87], ['coriander_leaves', 1.95], ['lemon_juice', 30.52],
      // Second cooking fat: 1 tbsp oil in both, cooked with the butter (A 17.66 g, B 22.67 g scaled); the mean, 20.16 g.
      // The butter's mean is larger, so the butter is the oil level and this oil stays in the base (RECIPE-SPEC, two
      // cooking fats).
      ['oil_in_base_sunflower', 20.16],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { potato: 'potato_boiled', tomato: 'tomato_boiled' },
    // Butter cooked into the bhaji: 3 tbsp in A (1 tbsp with the onions, 2 tbsp stirred in at the end; 55.32 g scaled,
    // USDA 14.2 g a tbsp) and 1 tbsp in B (23.67 g scaled); the mean, 39.5 g. B's 2 tbsp butter "divided between
    // servings" goes on top at the table, the Butter on top line. Counted as USDA's salted butter, the one butter fat
    // (A says unsalted, B doesn't say). Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'butter', g: 39.5, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -21,
      water_g: 619.81,
      how: 'Everything in the pot, plus the cooking butter and the water, less 21% (FSANZ AUSNUT weight-change factors: vegetable bake, casserole, chilli or curry, baked or stewed, −21%). Water: A boils or steams its vegetables apart and gives no water for that, so none is counted (assumed), then adds the 1¼ cups it lists (300 g, ×1.2987 = 389.6 g); B keeps the 1½ cups its vegetables pressure cook in and adds ½–¾ cup more (taken as ⅝), 510 g, ×1.6667 = 850 g; the mean, 619.8 g.',
    },
    servings: [
      { unit: 'plate', label: '1 plate (bhaji only)', share: 0.152, source: 'Cook with Manali: 5 servings from 385 g potato (0.154 of this batch); Indian Healthy Recipes: 4 servings from 300 g potato (0.150); their mean' },
      katori(180, 'about 0.9 g/ml, judged: USDA home-made mashed potato is 210 g a cup (0.89 g/ml), and the bhaji is a mash of the same thickness'),
    ],
    estimated: 'Pav bhaji masala is counted as USDA curry powder (USDA has no pav bhaji masala). The cooked weight uses FSANZ’s general factor for a stewed vegetable curry; a bhaji cooked down thicker carries more per 100 g. The butter is counted as salted butter.',
    sources: [
      { cite: 'Cook with Manali (Manali Singh), Pav bhaji (Mumbai style)', url: 'https://www.cookwithmanali.com/pav-bhaji/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Pav bhaji recipe (Mumbai street style)', url: 'https://www.indianhealthyrecipes.com/pav-bhaji-recipe-how-to-make-pav-bhaji-step-by-step-pictures/' },
      { cite: CURRY_POWDER },
      { cite: 'FSANZ AUSNUT weight-change factors: vegetable bake, casserole, chilli or curry, baked or stewed, −21%' },
    ],
  },

  {
    id: 'misal',
    name: 'Misal',
    aliases: [
      'missal', 'misal usal', 'matki misal', 'misal with farsan', 'maharashtrian misal', 'mumbai misal', 'spicy misal',
      'misal kat', 'misal rassa', 'मिसळ', 'मिसल', 'मटकी मिसळ',
    ],
    group: 'Maharashtrian',
    processing: 'processed', // topped with fried farsan
    refined_carbs: false,
    // The misal of misal pav, as both recipes plate it: sprouted matki in its thin, spicy kat, topped with farsan
    // and raw onion. The pav is its own line; the coriander and lemon squeezed on top are garnish, not counted.
    // Per 2 cups of matki sprouts, 250 g: Indian Healthy Recipes (A, Swasthi) weighs its 2 cups at 250 g and says they
    // come from ½ cup dried beans, 98 g (USDA moth beans 196 g a cup), so the beans count as 98 g dry, turned into
    // USDA's cooked moth beans by the build, and the 152 g of water the sprouts carry goes into the yield. Hebbar's
    // Kitchen (B) uses 2 cups of sprouts with no weight, taken at A's 250 g (assumed), so neither is scaled. Both
    // cook one pot (sprouts simmered in the masala and water), not a separate usal and kat.
    // Masala: onion 1 cup chopped (A, 160 g) and 1 (B, medium assumed, 110 g); tomato ¾ cup chopped (A, 135 g) and 1
    // (B, medium, 123 g); garlic 3–4 cloves (A, taken as 3½) and 2 (B); ginger 1 inch (A, 6 g) and 2 inch (B, 12 g);
    // desiccated or dry coconut 2 tbsp (A) and ¼ cup (B), at USDA shredded coconut's 93 g a cup. Mustard seed ¾ tsp
    // (A) and 1 tsp (B); cumin seed ¾ tsp (A) and 1 tsp (B); turmeric ¼ tsp (A) and ¼ + ¼ tsp (B); chilli powder
    // 1–1½ tsp (A, taken as 1¼) and 1 tsp Kashmiri (B). Goda masala 2–4 tbsp (A, "goda or misal masala", taken as
    // 3 tbsp) and 1 tsp (B, "garam masala / goda masala": goda masala is the one both name), at curry powder's spoon
    // weights. Jaggery 1 tbsp (A, 13.8 g packed; marked optional but part of the dish) and "a small piece" (B,
    // unmeasured), so half of A's. Salt ½–¾ tbsp (A, taken as ⅝, 11.25 g) and ½ + ½ tsp (B, 6 g). A alone 1 tsp
    // tamarind paste (2.5 g at USDA's pulp weight), at half; B alone 1 tsp coriander powder, at half. Left out: hing
    // and curry leaves (both).
    // Toppings: farsan ½ cup (A, "farsan / thick sev") and 2 cups (B, "farsan / mixture"), counted as the sev
    // sub-recipe at 55 g a cup, the mean of two Haldiram's plain bhujia labels (USDA branded FDC 484246, 1 cup =
    // 35 g; 904996, ⅔ cup = 50 g), as tier 2's Indori poha (a cup of farsan assumed the same). Two mixed-farsan labels
    // on Open Food Facts give 42.3 g fat, 13.6 g protein and 38.7 g carbohydrate (8904071702349, Mix Farsan) and
    // 36.3 g, 11.5 g and 46.5 g (8908018963572, Babus LaxmiNarayan farsan) per 100 g; the sev sub-recipe (about 42 g
    // fat, 15 g protein, 38 g carbohydrate) sits at the first label, so a lighter farsan would carry a little less
    // fat. Raw onion on top: ¼ cup chopped (A, 40 g) and ½ onion (B, medium assumed, 55 g).
    batch: [...MISAL_CURRY, ...MISAL_TOPPINGS],
    cook: { veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: 3–4 tbsp (A, taken as 3½, 47.6 g) and 2 tsp for the masala paste plus 3 tbsp for the tempering (B,
    // 49.8 g); the mean, 48.7 g. No kind named, so sunflower oil (tier 4; assumed). Heavy is ×2 (assumed: no published
    // restaurant figure found).
    fat: { type: 'sunflower_oil', g: MISAL_OIL, heavy_factor: 2 },
    yield: {
      base_g: MISAL_BASE_G,
      water_g: MISAL_WATER,
      how: 'The pot: everything in it, plus the oil and all its water, less 10% (FSANZ AUSNUT, dishes where mature legumes are the major ingredient, boiled or pressure cooked), less the oil; then the farsan and raw onion added on the plate at their own weight. Water: A pours 5 cups into the pot (its method says it used 5; 1200 g); B pressure cooks the sprouts in 1 cup and adds them as cooked, without saying to drain them, so that cup is counted (assumed), grinds the masala with ¼ cup and adds 5 cups (1500 g); each plus the 152 g the sprouts carry in (A’s 250 g of sprouts from 98 g of dry beans); the mean, 1502 g.',
    },
    servings: [
      { unit: 'plate', label: '1 plate (misal only)', share: 1 / 4, source: 'Indian Healthy Recipes: 4 bowls from 2 cups sprouts' },
      { unit: 'plate', label: '1 large plate (misal only)', share: 1 / 3, source: 'Hebbar’s Kitchen: 3 servings from 2 cups sprouts' },
      katori(190, 'about 0.95 g/ml, judged: a thin kat like a dal (about 1.03 g/ml) under lighter farsan'),
    ],
    estimated: 'Goda masala is counted as USDA curry powder (USDA has no goda masala), the farsan as plain besan sev, and the sprouted matki from its dry weight as USDA’s boiled moth beans; fibre, sugars and a few vitamins in moth beans come from mung beans (USDA never measured them).',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Misal pav recipe', url: 'https://www.indianhealthyrecipes.com/misal-pav-recipe/' },
      { cite: 'Hebbar’s Kitchen, Misal pav recipe (Maharashtrian misal pav)', url: 'https://hebbarskitchen.com/spicy-maharashtrian-misal-pav-recipe/' },
      { cite: 'USDA SR Legacy 172425 Mothbeans, mature seeds, raw: 196 g a cup (the ½ cup of dried beans)' },
      { cite: 'USDA branded FDC 484246 and 904996, Haldiram’s plain bhujia: 35 g a cup and 50 g per ⅔ cup (the cup of farsan)' },
      { cite: 'Open Food Facts 8904071702349 (Mix Farsan) and 8908018963572 (Babus LaxmiNarayan farsan): fat, protein and carbohydrate per 100 g, the check on counting farsan as sev' },
      { cite: CURRY_POWDER },
      { cite: FSANZ_LEGUME_DISH },
    ],
  },

  {
    id: 'amti',
    name: 'Amti',
    aliases: [
      'aamti', 'amti dal', 'aamti dal', 'maharashtrian amti', 'maharashtrian dal', 'maharashtrian toor dal',
      'toor dal amti', 'tur dal amti', 'tuvar dal amti', 'goda masala dal', 'आमटी', 'तुरीच्या डाळीची आमटी', 'आमटी दाल',
    ],
    group: 'Maharashtrian',
    processing: 'whole',
    refined_carbs: false,
    // Per ½ cup dry toor dal, 95 g: both recipes use ½ cup, so neither is scaled. Veg Recipes of India's own toor dal
    // recipe weighs a cup at 190 g; Spice Up the Curry (B) gives no weight, so its cup is taken at the same 190 g
    // (assumed). Veg Recipes of India (A, Dassana Amit) and Spice Up the Curry (B, Kanan Patel). Turmeric: a pinch with
    // the dal and ¼ tsp in the tempering (A, 1.15 g), ¼ tsp (B). Goda masala 1½–2 tsp (A, taken as 1¾) and 1 tsp (B), at
    // curry powder's 2 g a tsp. Jaggery: ½ tbsp powdered (A, 6.9 g packed) and 1 tbsp (B, 13.8 g). Mustard seed ½ tsp (A)
    // and 1 tsp (B). Green chillies 1–2 (A, taken as 1½) and 2 (B). Sourness: A's first choice is 2 kokum petals (left
    // out, no USDA entry); B's 2 tsp tamarind paste (5 g at USDA's pulp weight) counts at half. A alone: 1–1½ tbsp
    // grated coconut (optional, but part of the dish; taken as 1¼ tbsp, raw grated coconut 80 g a cup, 6.25 g), at half.
    // Salt: both say "to taste", so about 1% of the cooked weight (salt assumed). Left out: hing and curry leaves (A and
    // B), A's ½ tbsp coriander leaves stirred in (marked optional, under 1 g) and the coriander on top. B soaks the dal
    // 30 minutes and drains it; the little water a short soak leaves in split dal is not counted (as tier 2's panchmel
    // dal).
    batch: [
      ['tuvar_dal', 95], ['turmeric', 0.95], ['goda_masala', 2.75], ['jaggery', 10.35], ['mustard_seed', 1.5],
      ['green_chilli', 7], ['tamarind', 2.5], ['coconut_fresh', 3.13], ['salt', 7],
    ],
    cook: { veg: 'veg_boiled' },
    // The tempering: A lists 1½–2 tbsp oil "or ghee" (oil named first) and its method heats 1½ tbsp, which is used, as
    // for its water (20.4 g); B 1 tbsp oil (13.6 g); the mean, 17.0 g. No kind named, so sunflower oil (tier 4;
    // assumed). Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 17.0, heavy_factor: 2 },
    yield: {
      water_g: 630,
      loss_pct: 10,
      how: 'Everything plus the water (A: 1½–2 cups to pressure cook, taken as 1¾, and the 1 cup its method adds, 660 g; B: 1½ cups to pressure cook and the 1 cup it adds, 600 g; mean 630 g), less 10% boiled off in the 10–12 minute simmer (assumed, as tier 1’s and tier 2’s dals; FSANZ gives −10% for dishes where mature legumes are the major ingredient).',
    },
    servings: [
      katori(205, 'a thin dal, about 1.03 g/ml (assumed: it is mostly water, as tier 1’s Gujarati dal)'),
      { unit: 'bowl', label: '1 bowl', share: 1 / 3, source: 'Veg Recipes of India: 3 servings from ½ cup toor dal' },
    ],
    estimated: 'Goda masala is counted as USDA curry powder (USDA has no goda masala), and Spice Up the Curry’s cup of dal at Veg Recipes of India’s 190 g; the salt is assumed at 1% because neither recipe measures it.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Amti (Maharashtrian amti dal)', url: 'https://www.vegrecipesofindia.com/amti-recipe-maharashtrian-amti-recipe/' },
      { cite: 'Spice Up the Curry (Kanan Patel), Amti recipe (amti dal)', url: 'https://www.spiceupthecurry.com/amti-recipe-maharashtrian-amti-dal-recipe/' },
      { cite: 'Veg Recipes of India, Toor dal: 1 cup toor dal weighed at 190 g (the cup of dal)', url: 'https://www.vegrecipesofindia.com/toor-dal-arhar-dal/' },
      { cite: CURRY_POWDER },
      { cite: FSANZ_LEGUME_DISH },
    ],
  },
];
