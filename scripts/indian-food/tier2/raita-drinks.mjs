// Tier 2, Hindi-belt North Indian: raita, chokha and chutneys, and drinks. Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier2/raita-drinks.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g a tablespoon and 4.5 g a teaspoon, salt 6 g a teaspoon, sugar 4.2 g a teaspoon, turmeric 3.0 g,
// chilli powder 1.8 g, cumin 2.1 g a teaspoon, yogurt 245 g and milk 244 g a cup, an Indian green chilli about 4 g, a
// garlic clove 3 g, a pinch 0.4 g but a pinch of saffron 1/16 of USDA's 0.7 g teaspoon (0.044 g), cups of 240 ml);
// any other measure names its USDA food. Ground or roasted cumin is counted as cumin seed and black salt (kala namak) as table salt
// (assumed, as tier 1 does). Hing, curry leaves, amchur, garam masala, chaat masala, achar masala, rose petals and
// rose water are left out (under about 1 g a batch, or no USDA entry) and named in each dish's notes. "Oil" with no
// kind is refined sunflower oil (tier 2; assumed). Raw parts (raita, chokha, the drinks) map to 'none' in `cook`.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

const FSANZ_SQUASH = 'FSANZ AUSNUT weight-change factors: zucchini, squash and choko, boiled or stewed, −20%';

export const NEW_INGREDIENTS = {
  // Melon seed kernels (magaz, char magaz) for thandai. USDA has no muskmelon kernels; its watermelon seed kernels,
  // dried (169407, 37 of 50 columns), the same family and used the same way, stand in. Pumpkin and squash seed
  // kernels, dried (170556, 50 of 50, another cucurbit kernel) fill ONLY the columns watermelon kernels were never
  // measured for.
  melon_seeds: {
    fdc: 169407,
    water: 5.05,
    fill: 170556,
    rf: 'none',
    proxy: 'Seeds, watermelon seed kernels, dried: USDA has no muskmelon seed kernels (magaz, char magaz)',
  },
};

export const DISHES = [
  {
    id: 'lauki-raita',
    name: 'Lauki raita',
    aliases: [
      'lauki ka raita', 'lauki ka rayta', 'lauki raitha', 'ghiya raita', 'ghiya ka raita', 'ghia ka raita',
      'dudhi raita', 'doodhi raita', 'dudhi ka raita', 'लौकी का रायता', 'लौकी रायता',
      'घिया का रायता', 'bottle gourd raita', 'bottle gourd yogurt', 'bottle gourd curd', 'calabash raita',
    ],
    group: 'Raita, chokha and chutneys',
    processing: 'whole',
    refined_carbs: false,
    // Per 245 g whole-milk yogurt: Veg Recipes of India (A) uses 1 cup, 240–250 g (the middle); Maayeka (B) uses 2
    // cups (USDA 245 g a cup, 490 g), so B is scaled ×0.5. Bottle gourd, peeled and grated: A weighs 100–125 g (the
    // middle, 112.5 g); B weighs 250 g, ×0.5 = 125 g (taken as the grated weight, assumed: the page doesn't say before
    // or after peeling). Green chilli: A's ½–1 tsp chopped (taken as ¾; USDA ½ cup chopped = 75 g, 3.1 g a tsp), at
    // half. Chilli powder: B's ½ tsp in the curd and a pinch in the tempering, at half. Cumin: A's ½ tsp roasted
    // ground and B's ½ tsp seed (×0.5). Salt: B's ⅓ tsp salt and ¼ tsp black salt (×0.5: 1.75 g); A's is "as
    // required", so B's is used for both (A's ⅛ tsp in the cooking water is strained away and not counted, assumed).
    // Left out: B's 8 curry leaves, A's optional pinch of garam masala, and the coriander A offers as a garnish.
    batch: [
      ['yogurt', 245], ['bottle_gourd', 118.75], ['green_chilli', 1.17], ['chilli_powder', 0.33], ['cumin', 0.79],
      ['salt', 1.75],
    ],
    cook: { dairy: 'none', veg: 'none' },
    rf: { bottle_gourd: 'veg_boiled_drained' }, // the gourd is boiled and drained; everything else goes in raw
    // The tempering: B's 1 tsp of oil or ghee (4.5 g, ×0.5 = 2.25 g) with the cumin seed; A has none. The mean,
    // 1.13 g; "cooking oil" first, so sunflower oil. Heavy is ×2 (assumed: no published figure found).
    fat: { type: 'sunflower_oil', g: 1.13, heavy_factor: 2 },
    yield: {
      factors: { bottle_gourd: 0.8 },
      water_g: 255,
      how: 'The grated gourd keeps 80% of its weight (FSANZ AUSNUT, zucchini, squash and choko boiled, −20%): A boils it in an open pan and presses the water out, B pressure-cooks it and stirs in some of its cooking water (unmeasured), so the one loses a little more and the other a little less (assumed to even out). Yogurt, spices and salt keep their weight. The cooking water (A 1–1¼ cups, B 1 cup ×0.5; mean 255 g) is drained off or within that factor.',
    },
    servings: [
      katori(200, 'about 1.0 g/ml: USDA plain whole-milk yogurt 245 g per cup (1.02 g/ml), with soft boiled gourd, 95% water, stirred in'),
      { unit: 'serving', label: '1 serving', share: 1 / 3, source: 'Veg Recipes of India: 3 servings from 1 cup curd' },
    ],
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Lauki raita (dudhi raita)', url: 'https://www.vegrecipesofindia.com/lauki-raita-recipe-dudhi-raita/' },
      { cite: 'Maayeka (Anjana Chaturvedi), Lauki ka raita', url: 'https://maayeka.com/2020/04/lauki-ka-raita' },
      { cite: FSANZ_SQUASH },
    ],
  },

  {
    id: 'aloo-raita',
    name: 'Aloo raita',
    aliases: [
      'aloo ka raita', 'alu raita', 'aalu raita', 'aalu ka raita', 'alu ka raita', 'aloo raitha', 'aloo ka rayta',
      'आलू का रायता', 'आलू रायता', 'potato raita', 'potato yogurt raita', 'boiled potato raita', 'potato curd raita',
    ],
    group: 'Raita, chokha and chutneys',
    processing: 'whole',
    refined_carbs: false,
    // Per 250 g whole-milk yogurt, which both recipes weigh: Veg Recipes of India (A) and Whisk Affair (B), so neither
    // is scaled. Potato, boiled in its skin, peeled and cubed: A gives 125–150 g of potato (the middle, 137.5 g, read
    // as raw weight: its other measure, ⅔–¾ cup of chopped boiled potato, is 104–117 g by USDA's 78 g per ½ cup, the
    // same as 0.80 of 125–150 g), so 110 g boiled and peeled (0.80, Bognár 2002, as the header of
    // tier2/sabzi-dry-1.mjs says); B measures ½ cup boiled, peeled and cubed (USDA boiled potato flesh, 78 g). The
    // mean, 94 g of boiled peeled potato. Roasted cumin powder ½ tsp in both; B also crackles 1 tsp cumin seed in its
    // tempering. Chilli powder ¼ tsp in both. Mint ½ tbsp (A) and 1 tbsp (B), chopped (USDA spearmint 2 tbsp = 11.4 g).
    // Coriander leaves 1 tbsp in both (USDA ¼ cup = 4 g). Only in B, at half: ½ tsp chopped green chilli (USDA ½ cup
    // chopped = 75 g, 3.1 g a tsp) and 2 dried red chillies in the tempering (USDA 0.5 g each). Salt: B's ½ tsp black
    // salt and ¼ tsp salt (4.5 g); A's is "as required", so B's is used for both. Left out: A's ¼–½ tsp chaat masala
    // (no USDA entry), B's 10–12 curry leaves, and the water B stirs in only if the raita is too thick.
    batch: [
      ['yogurt', 250], ['potato', 94, 'potato_boiled_skin'], ['cumin', 2.1], ['chilli_powder', 0.45], ['mint', 4.28],
      ['coriander_leaves', 1], ['green_chilli', 0.78], ['red_chilli_dried', 0.5], ['salt', 4.5],
    ],
    cook: { dairy: 'none', veg: 'none' },
    // The tempering: B's 1 tbsp oil (13.6 g); A has none. The mean, 6.8 g; no kind named, so sunflower oil. Heavy is
    // ×2 (assumed: no published figure found).
    fat: { type: 'sunflower_oil', g: 6.8, heavy_factor: 2 },
    yield: {
      water_g: 0,
      loss_pct: 0,
      how: 'The potato is already boiled and peeled in the batch (0.80 of its raw weight, Bognár 2002, potato with peel boiled, edible part 0.80 ± 0.02); it and the spices are stirred into curd, not cooked, so the dish weighs what went in.',
    },
    servings: [
      katori(200, 'about 1.0 g/ml: USDA plain whole-milk yogurt 245 g per cup (1.02 g/ml), with soft potato cubes stirred in'),
      { unit: 'serving', label: '1 serving', share: 1 / 3, source: 'Veg Recipes of India: 3 servings from 1 cup (250 g) curd' },
    ],
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Aloo raita (potato raita)', url: 'https://www.vegrecipesofindia.com/aloo-raita-recipe-potato-raita/' },
      { cite: 'Whisk Affair (Neha Mathur), Aloo raita (potato raita)', url: 'https://www.whiskaffair.com/aloo-raita-recipe/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): potato with peel, boiled, edible part 0.80' },
    ],
  },

  {
    id: 'baingan-chokha',
    name: 'Baingan chokha',
    aliases: [
      'baingan ka chokha', 'baigan chokha', 'baigan ka chokha', 'bengan ka chokha', 'baingan choka', 'bhanta chokha',
      'bhanta ka chokha', 'bihari baingan chokha', 'litti wala baingan chokha', 'बैंगन का चोखा', 'बैंगन चोखा', 'भंटा चोखा',
      'भंटा का चोखा', 'brinjal chokha', 'eggplant chokha', 'roasted brinjal chokha', 'bihari roasted eggplant mash', 'bengena pitika', 'begun bhorta', 'begun bharta'],
    group: 'Raita, chokha and chutneys',
    processing: 'whole',
    refined_carbs: false,
    // Per 420 g brinjal as bought. Veg Recipes of India (A, the "For Baingan Chokha" part of its litti chokha card)
    // weighs 420 g, "or 1 large bharta baingan"; Sanjeev Kapoor (B) uses 1 large green brinjal, so A's own weight of
    // one large baingan is used for it and neither recipe is scaled. Both roast the brinjal whole on the flame and peel
    // off the charred skin, so the batch holds the flesh: 420 g less USDA's peel share (458 of 548 g), 351 g (assumed to
    // hold for a roasted skin, as tier 1's ringan no olo does). Onion, raw: A weighs 50 g; B's 1 medium is 110 g.
    // Garlic: A's ½ tsp chopped (USDA 2.8 g a tsp) stirred in raw; B's 3–4 cloves (3 g each) roasted inside the
    // brinjal. Green chilli: A's ½ tsp chopped (USDA ½ cup chopped = 75 g, 3.1 g a tsp) and B's 2. Coriander leaves
    // 1–2 tbsp (A) and 3 tbsp (B; USDA ¼ cup = 4 g). Only in B, at half: 2 medium tomatoes, flame-roasted and peeled
    // (USDA 123 g each). Salt: "as required" (A) and "to taste" (B), so about 1% of the cooked weight (salt assumed).
    // Left out: A's optional ¼–½ tsp lemon juice (under 1 g at half).
    batch: [
      ['brinjal', 351], ['onion', 80], ['garlic', 5.95], ['tomato', 123], ['green_chilli', 4.78],
      ['coriander_leaves', 2.25], ['salt', 4],
    ],
    cook: { veg: 'none' }, // onion, garlic and chilli go in raw
    rf: { brinjal: 'veg_baked', tomato: 'tomato_fried' }, // flame-roasted
    // The raw mustard oil stirred in at the end is the fat: 1 tsp (A, 4.5 g) and 2 tbsp (B, 27.2 g); the mean, 15.85 g.
    // Both name mustard oil. Heavy is ×2 (assumed: no published figure found).
    fat: { type: 'mustard_oil', g: 15.85, heavy_factor: 2 },
    yield: {
      factors: { brinjal: 0.6, tomato: 0.8 },
      how: 'The roasted brinjal flesh keeps 60% of its weight (FSANZ AUSNUT, eggplant grilled, −40%, as tier 1’s ringan no olo) and the roasted tomato 80% (FSANZ AUSNUT, tomato grilled, −20%); B’s few garlic cloves roast inside the brinjal and are counted at their raw weight (assumed: under 2 g of difference). Onion, chilli, coriander and salt go in raw and keep their weight.',
    },
    servings: [katori(195, 'mashed boiled hubbard squash 236 g per cup (USDA SR Legacy 169297), about 0.98 g/ml, the closest analysed vegetable mash (as tier 1’s ringan no olo)')],
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Litti chokha: the baingan chokha part of the card', url: 'https://www.vegrecipesofindia.com/litti-chokha-recipe/' },
      { cite: 'Sanjeev Kapoor (Sanjeev Kapoor Khazana), Baingan ka chokha', url: 'https://www.sanjeevkapoor.com/Recipe/baingan-ka-chokha-7251605' },
      { cite: 'FSANZ AUSNUT weight-change factors: eggplant, grilled, −40%; tomato, boiled or grilled, −20%' },
    ],
  },

  {
    id: 'aloo-chokha',
    name: 'Aloo chokha',
    aliases: [
      'aloo ka chokha', 'alu chokha', 'aalu chokha', 'aalu ka chokha', 'alu ka chokha', 'aloo choka', 'bihari aloo chokha',
      'litti wala aloo chokha', 'आलू का चोखा', 'आलू चोखा', 'potato chokha', 'bihari mashed potato',
      'mashed potato with mustard oil', 'spiced mashed potato with mustard oil',
    ],
    group: 'Raita, chokha and chutneys',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g potatoes as bought, Cook with Manali's batch (B), which weighs them; Veg Recipes of India (A) weighs
    // 160 g ("2 medium"), so A is scaled ×3.125. Both boil the potatoes in their skins (B halves them first) and peel
    // them, so the batch holds 0.80 of the raw weight, 400 g (Bognár 2002, potato with peel boiled, edible part). Onion,
    // raw: A weighs 50 g; B's 1 small is 70 g. Green chilli: A's ½ tsp chopped (USDA ½ cup chopped = 75 g, 3.1 g a
    // tsp) and B's 1–2 (taken as 1½, 4 g each). Coriander leaves 2–3 tsp (A) and 2–3 tbsp (B), the middles (USDA ¼ cup
    // = 4 g). Only in A, at half: ½ tsp chopped garlic (USDA 2.8 g a tsp) and ½ tsp lemon juice (USDA 244 g a cup).
    // Salt: B's ½ tsp; A's is "as required", so B's is used for both. Left out: B's 1½ tsp achar masala (the spice
    // mix from a jar of pickle; its makeup isn't given).
    batch: [
      ['potato', 400, 'potato_boiled_skin'], ['onion', 113.1], ['green_chilli', 5.44], ['coriander_leaves', 2.55],
      ['garlic', 2.19], ['lemon_juice', 3.97], ['salt', 3],
    ],
    cook: { veg: 'none' }, // onion, garlic and chilli go in raw
    // The raw mustard oil mixed in is the fat: ½ tsp (A, 2.25 g, ×3.125 = 7.03 g) and 1¼ tsp (B, 5.63 g); the mean,
    // 6.33 g. Both name mustard oil. Heavy is ×2 (assumed: no published figure found).
    fat: { type: 'mustard_oil', g: 6.33, heavy_factor: 2 },
    yield: {
      water_g: 0,
      loss_pct: 0,
      how: 'The potato is already boiled and peeled in the batch (0.80 of its raw weight, Bognár 2002, potato with peel boiled, edible part 0.80 ± 0.02); it is mashed with raw onion, chilli and seasoning, not cooked again, so the dish weighs what went in.',
    },
    servings: [
      katori(175, 'home-mashed potato 210 g per cup (USDA SR Legacy 170493), 0.875 g/ml'),
      { unit: 'serving', label: '1 serving', share: 1 / 4, source: 'Cook with Manali: 4 servings from 500 g potatoes' },
    ],
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Aloo chokha', url: 'https://www.vegrecipesofindia.com/aloo-chokha-recipe/' },
      { cite: 'Cook with Manali (Manali Singh), Aloo chokha', url: 'https://www.cookwithmanali.com/aloo-chokha/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): potato with peel, boiled, edible part 0.80' },
    ],
  },

  {
    id: 'shikanji',
    name: 'Shikanji',
    aliases: [
      'shikanjvi', 'shikanjavi', 'shikanjbi', 'shikanji nimbu pani', 'masala shikanji', 'masala nimbu pani',
      'masala nimbu paani', 'शिकंजी', 'शिकंजवी', 'मसाला शिकंजी', 'मसाला नींबू पानी', 'shikanji lemonade', 'masala lemonade',
      'spiced lemonade', 'spiced indian lemonade', 'cumin lemonade',
    ],
    group: 'Drinks',
    processing: 'whole',
    refined_carbs: true, // the carbohydrate is almost all added sugar
    // Per 3½ tbsp lemon juice (USDA 30.5 g a fl oz: 53.4 g), Spice Up the Curry's batch of 2 glasses (A, 3–4 tbsp, the
    // middle); Piping Pot Curry (B, also 2 glasses) squeezes 1 lime (USDA: 1 lime yields 44 g of juice), so B is
    // scaled ×1.214. Lime juice is counted as lemon juice (as tier 1's limbu sharbat: USDA's two are near alike).
    // Sugar 2 tbsp in both. Black salt ¼ tsp in both (counted as table salt); A's other salt is "to taste" and B has
    // none, so none. Roasted cumin powder ½ tsp (A) and 1 tsp (B). Black pepper, optional in both but part of the
    // masala: ¼ tsp (A) and ⅛ tsp (B), ground (USDA 2.3 g a tsp). Water 2½ cups in both. Left out: the juice A squeezes
    // from ½ inch of grated ginger (about a gram, the pulp thrown away), B's optional ¼ tsp chaat masala (no USDA entry),
    // the ice, and the lemon slice and mint garnish.
    batch: [['lemon_juice', 53.4], ['sugar', 27.9], ['salt', 1.66], ['cumin', 1.8], ['black_pepper', 0.46]],
    fat: null,
    yield: {
      water_g: 664,
      loss_pct: 0,
      how: 'Everything plus the water (2½ cups in A; 2½ cups in B, ×1.214; mean 664 g): stirred, not cooked, so nothing is lost.',
    },
    servings: [
      { unit: 'glass', label: '1 glass (as A pours it)', g: 341, source: 'Spice Up the Curry: 2 glasses from about 682 g of water, juice, sugar and spices' },
      { unit: 'glass', label: '1 glass (8 fl oz)', g: 247, source: 'USDA SR Legacy 173667: pink lemonade from frozen concentrate, made with water, 8 fl oz = 247 g (a thin sweet drink, the same density)' },
    ],
    sources: [
      { cite: 'Spice Up the Curry (Kanan Patel), Shikanji (spiced Indian lemonade)', url: 'https://www.spiceupthecurry.com/shikanji-recipe-shikanjvi/' },
      { cite: 'Piping Pot Curry (Meeta Arora), Shikanji nimbu pani (Indian lemonade)', url: 'https://pipingpotcurry.com/shikhanji-nimbu-pani/' },
    ],
  },

  {
    id: 'jaljeera',
    name: 'Jaljeera',
    aliases: [
      'jal jeera', 'jal jira', 'jaljira', 'jaljeera pani', 'jal jeera pani', 'जलजीरा', 'जल जीरा', 'जलजीरा पानी',
      'jaljeera drink', 'cumin mint drink', 'cumin water drink', 'mint cumin cooler', 'indian cumin cooler', 'jeera water drink'],
    group: 'Drinks',
    processing: 'whole',
    refined_carbs: false, // spices, souring and a little sugar: the sugar is under half the carbohydrate
    // Per ½ cup mint leaves, which both recipes use: Whisk Affair (A) and Maayeka (B), so neither is scaled. Both
    // grind the leaves and spices to a paste and stir it into the water unstrained (B only offers straining), so all
    // of it counts. Mint ½ cup in both and coriander leaves ½ cup (A) and ¼ cup (B), counted at USDA's coriander
    // leaves, ¼ cup = 4 g (USDA weighs spearmint only chopped; as tier 1's keri no baflo). Ginger ½ inch in both (6 g
    // an inch, assumed as tier 1's chhaas). Roasted cumin powder ½ tsp (A) and 2 tsp (B). Black pepper ¼ tsp (A) and
    // ½ tsp (B), ground (USDA 2.3 g a tsp). Sugar 1 tsp (A) and 1½ tsp (B). Salt: 2 tsp black salt in both (counted as
    // table salt) and A's ½ tsp salt; B's is "to taste", so A's is used for both. Only in A, at half: 2 tbsp lime juice
    // (USDA 30.8 g a fl oz) and 1 tbsp tamarind paste (counted as USDA tamarind pulp, 120 g a cup, assumed). Only in
    // B, at half: 2 tsp lemon juice (USDA 244 g a cup), ¼ cup raw mango paste (taken as 60 g, about 1 g/ml with no air
    // gaps, assumed; USDA's 165 g a cup is loose pieces) and ½ green chilli (marked optional, ground into the paste).
    // Left out: A's 2 tsp amchur (no USDA entry), the hing in both, B's fried boondi on top and the ice.
    batch: [
      ['mint', 8], ['coriander_leaves', 6], ['ginger', 3], ['cumin', 2.63], ['black_pepper', 0.86], ['sugar', 5.25],
      ['salt', 15], ['lime_juice', 15.4], ['tamarind', 3.75], ['lemon_juice', 5.1], ['raw_mango', 30],
      ['green_chilli', 1],
    ],
    cook: { veg: 'none' },
    fat: null,
    yield: {
      water_g: 1020,
      loss_pct: 0,
      how: 'Everything plus the water (4 cups in A, its ½ cup for grinding included; ½ cup for grinding and 4 cups in B; mean 1020 g): ground and stirred, not cooked, so nothing is lost.',
    },
    servings: [
      { unit: 'glass', label: '1 glass', share: 1 / 4, source: 'Whisk Affair: 4 glasses from 4 cups of water' },
      { unit: 'glass', label: '1 glass (8 fl oz)', g: 247, source: 'USDA SR Legacy 173667: pink lemonade from frozen concentrate, made with water, 8 fl oz = 247 g (a thin drink, the same density)' },
    ],
    estimated: 'Mint is weighed at coriander leaves’ cup weight (USDA weighs spearmint only chopped), and tamarind paste and raw mango paste are converted by judgement; raw mango is counted as ripe mango (USDA has no green mango). The drink is about 98% water, so these change little but the salt, which is both recipes’ own 2 tsp of black salt.',
    sources: [
      { cite: 'Whisk Affair (Neha Mathur), Jaljeera (Indian mint cumin lemonade)', url: 'https://www.whiskaffair.com/jal-jeera-indian-mint-cumin-lemonade/' },
      { cite: 'Maayeka (Anjana Chaturvedi), Jaljeera (cumin lemonade)', url: 'https://maayeka.com/2026/06/jal-jeera-recipe-cumin-lemonade' },
    ],
  },

  {
    id: 'sattu-sharbat',
    name: 'Sattu sharbat',
    aliases: [
      'sattu ka sharbat', 'sattu sarbat', 'sweet sattu sharbat', 'meetha sattu sharbat', 'sattu ghol', 'sattu pani',
      'सत्तू शरबत', 'सत्तू का शरबत', 'मीठा सत्तू शरबत', 'सत्तू ड्रिंक', 'sattu drink', 'chana sattu drink', 'sattu sherbet',
      'roasted gram flour drink', 'sweet sattu drink',
    ],
    group: 'Drinks',
    processing: 'whole',
    refined_carbs: true, // more than half the carbohydrate is added sugar
    // The sweet kind, as both recipes make it (Chef Kunal Kapur's page also has a salted card; its sweet card is used,
    // since the salted one gives no water). Per 6 tbsp sattu (USDA besan 92 g a cup: 34.5 g), Veg Recipes of India's
    // batch of 3 glasses (A); Kunal Kapur's sweet card (B) uses 2 tbsp for 1 glass, so B is scaled ×3. Sugar 4–6 tbsp
    // (A's ingredient list, the middle; its steps say 2–3 tsp a glass) and 1 tbsp (B). Only in B, at half: the juice
    // of ½ lemon (47 g a lemon). Only in A, at half: ¼ tsp black salt (marked optional; counted as table salt). Water:
    // 1½ litres (A) and 1¼ cups (B, ×3 = 900 g); the mean, 1200 g. Left out: the ice in B.
    batch: [['sattu', 34.5], ['sugar', 50.4], ['lemon_juice', 35.25], ['salt', 0.75]],
    cook: { flour: 'none' }, // sattu is already roasted and is stirred in raw
    fat: null,
    yield: {
      water_g: 1200,
      loss_pct: 0,
      how: 'Everything plus the water (1½ litres in A; 1¼ cups in B, ×3; mean 1200 g): stirred, not cooked, so nothing is lost.',
    },
    servings: [
      { unit: 'glass', label: '1 glass', share: 1 / 3, source: 'Both recipes: one glass per 2 tbsp of sattu (A pours 3 from 6 tbsp, B 1 from 2 tbsp)' },
      { unit: 'glass', label: '1 glass (8 fl oz)', g: 247, source: 'USDA SR Legacy 173667: pink lemonade from frozen concentrate, made with water, 8 fl oz = 247 g (a thin sweet drink, about the same density)' },
    ],
    estimated: 'Sattu (roasted Bengal gram flour) is counted as besan (raw chickpea flour): USDA has no sattu. Roasting dries the flour a little, so protein and energy per gram of sattu may be slightly higher than shown.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Sattu drink (sattu sharbat)', url: 'https://www.vegrecipesofindia.com/sattu-drink-recipe-sattu-sharbat/' },
      { cite: 'Chef Kunal Kapur, Chana sattu drink: the sweet sattu card', url: 'https://www.chefkunalkapur.com/recipe/chana-sattu-drink/' },
    ],
  },

  {
    id: 'badam-doodh',
    name: 'Badam doodh',
    aliases: [
      'badam dudh', 'badam ka doodh', 'kesar badam doodh', 'kesar badam dudh', 'badam wala doodh', 'बादाम दूध',
      'बादाम का दूध', 'केसर बादाम दूध', 'केसर बादाम मिल्क', 'badam milk', 'kesar badam milk', 'badam kesar milk',
      'saffron almond milk', 'kesar almond milk', 'indian almond milk', 'almond saffron milk',
    ],
    group: 'Drinks',
    processing: 'whole',
    refined_carbs: true, // the added sugar (56 g) is just over half the carbohydrate; the milk's lactose is most of the rest
    // Per 35 almonds, which both recipes use: Cook with Manali (A) weighs them at 40 g, and that weight is used for
    // Veg Recipes of India (B) too, so neither is scaled. Both soak, peel and grind the almonds with a little of the
    // milk (the skins, a few percent of the weight, are counted in). Milk: 1 litre (A; USDA whole milk, 976 g a quart,
    // 1031 g) and 2¼ cups (B, 549 g, its grinding and rinsing milk included); the mean, 790 g. Sugar 50–75 g (A, the
    // middle) and 4 tbsp (B). Green cardamom seeds from 5–6 pods (A) and 4 pods (B), at ⅛ tsp ground from 2 pods (as
    // Indian Healthy Recipes' badam milk measures it; USDA cardamom 2 g a tsp, 0.125 g a pod). Saffron, a pinch in
    // both (B marks it optional), at 1/16 tsp of USDA's 0.7 g a tsp. Left out: A's optional ½ tsp rose water (no USDA
    // entry) and B's optional garnishes.
    batch: [['milk', 790], ['almonds', 40], ['sugar', 56.45], ['cardamom', 0.59], ['saffron', 0.044]],
    cook: { dairy: 'milk_heated' },
    fat: null,
    yield: {
      water_g: 0,
      loss_pct: 2.5,
      how: 'Everything less 2.5%, the mean of B, which only heats the milk until hot (no loss, assumed), and A, which simmers it 15–20 minutes after it boils (0.95: Bognár 2002, vanilla blancmange boiled, the nearest milk dish). The almond soaking water is drained off and not counted.',
    },
    servings: [
      { unit: 'glass', label: '1 glass', g: 213, source: 'Veg Recipes of India: 3 glasses from 2¼ cups milk, 35 almonds and 4 tbsp sugar, about 640 g' },
      { unit: 'cup', label: '1 cup (240 ml)', g: 250, source: 'USDA SR Legacy 172217: whole milk, 1 cup = 244 g, with sugar and ground almond dissolved in it (judged, about 1.04 g/ml)' },
    ],
    sources: [
      { cite: 'Cook with Manali (Manali Singh), Badam milk', url: 'https://www.cookwithmanali.com/badam-milk/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Badam milk with saffron and cardamom', url: 'https://www.vegrecipesofindia.com/badam-milk-recipe/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Badam milk: ⅛ tsp cardamom powder from 2 pods (the pod weight)', url: 'https://www.indianhealthyrecipes.com/badam-milk/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): vanilla blancmange, boiled, 0.95' },
    ],
  },

  {
    id: 'thandai',
    name: 'Thandai',
    aliases: [
      'thandaai', 'thandayi', 'kesar thandai', 'kesariya thandai', 'badam thandai', 'holi thandai', 'sardai', 'ठंडाई',
      'केसर ठंडाई', 'केसरिया ठंडाई', 'बादाम ठंडाई', 'होली ठंडाई', 'thandai drink', 'thandai milk', 'spiced nut milk',
      'indian spiced almond milk drink',
    ],
    group: 'Drinks',
    processing: 'whole',
    refined_carbs: false, // the added sugar is a little under half the carbohydrate; the milk's lactose is most of the rest
    // Per 8 cups of milk (1952 g), Veg Recipes of India's batch of 8 glasses (A). Ministry of Curry (B) blends 8 tbsp
    // of its thandai powder into 4 cups of milk; the powder recipe makes about 2 cups (32 tbsp), so a drink takes a
    // quarter of it, and B is scaled ×2. Neither strains the drink (B only offers to), so all of the paste counts. A
    // weighs almonds 30 g, pistachios 20 g, melon seeds 30 g (¼ cup) and sugar 100 g; it also grinds in 2 tbsp poppy
    // seed (USDA 8.8 g a tbsp), 1 tbsp fennel (USDA 5.8 g), ½ tsp black peppercorns (USDA 2.9 g a tsp whole), seeds from
    // 3–4 cardamoms (0.125 g a pod, as Indian Healthy Recipes' badam milk measures it) and a pinch of saffron (marked
    // optional; 1/16 tsp of USDA's 0.7 g a tsp), with its 1 cup of soaking water. B's powder (×½ for the drink, scaled):
    // ⅓ cup almonds (USDA 143 g a cup), ⅓ cup cashews (only in B, so at half; USDA whole cashews 129 g a cup), ¼ cup
    // pistachios (USDA 123 g a cup), 2 tbsp melon seeds (USDA watermelon kernels 108 g a cup), 2 tbsp poppy seed, 1 tbsp
    // fennel, 2 tsp peppercorns, 20 cardamoms given as 2 tsp (USDA ground cardamom 2 g a tsp) and 1 tsp saffron; then 4
    // tbsp sugar per 4 cups of milk. Left out: the dried rose petals in both and B's rose water (no USDA entry), B's
    // cup of ice blended in and A's optional ice (as tier 1's drinks), and the garnishes.
    batch: [
      ['milk', 1952], ['almonds', 26.92], ['pistachios', 17.69], ['cashews', 10.75], ['melon_seeds', 18.38],
      ['poppy_seed', 13.2], ['fennel_seed', 4.35], ['black_pepper', 2.18], ['cardamom', 1.22], ['saffron', 0.2],
      ['sugar', 100.4],
    ],
    cook: { dairy: 'none' }, // both stir the paste into cold milk
    fat: null,
    yield: {
      water_g: 120,
      loss_pct: 0,
      how: 'Everything plus A’s cup of soaking water, ground into its paste (240 g; B adds none, so at half): blended and stirred, not cooked, so nothing is lost.',
    },
    servings: [
      { unit: 'glass', label: '1 glass', share: 1 / 8, source: 'Both recipes: one glass per cup of milk (A pours 8 glasses from 8 cups, B 4 from 4 cups)' },
    ],
    estimated: 'Melon seed kernels (magaz) are counted as USDA’s watermelon seed kernels, the closest analysed melon kernel. Ministry of Curry’s share of powder rests on its own “makes about 2 cups” yield.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Thandai (traditional Holi drink)', url: 'https://www.vegrecipesofindia.com/thandai-recipe/' },
      { cite: 'Ministry of Curry (Archana Mundhe), Easy thandai with homemade thandai masala powder', url: 'https://ministryofcurry.com/thandai/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Badam milk: ⅛ tsp cardamom powder from 2 pods (the pod weight)', url: 'https://www.indianhealthyrecipes.com/badam-milk/' },
    ],
  },
  {
    id: 'aam-panna',
    // The Hindi names that were tier 1's keri-no-baflo aliases (aam panna, aam ka panna …) moved here on 2026-12-06.
    name: 'Aam panna',
    aliases: [
      'aam ka panna', 'aam panha', 'kairi panna', 'kairi ka panna', 'kacche aam ka panna', 'आम पन्ना', 'आम का पन्ना',
      'कैरी का पन्ना', 'aam pana', 'aampanna', 'aam ka pana', 'kairi panha', 'kairi ka pana', 'kachche aam ka panna', 'kacha aam panna',
      'kachi kairi panna', 'कच्चे आम का पन्ना', 'आम पना', 'कैरी पन्ना', 'कच्ची कैरी का पन्ना', 'aam panna drink',
      'raw mango panna', 'green mango panna',
    ],
    group: 'Drinks',
    processing: 'whole',
    refined_carbs: true, // most of the carbohydrate is added sugar
    // Per 180 g of boiled raw mango pulp. Veg Recipes of India (A, its first card, boiled aam panna) boils 400 g of
    // whole green mangoes and scrapes out about ¾ cup of pulp, taken as 180 g (about 1 g/ml, assumed), 45% of the whole
    // fruit. Whisk Affair (B) peels, stones and pressure-cooks 500 g of green mangoes as bought; the same share (assumed)
    // gives 225 g of flesh, so B is scaled ×0.8. Sugar: A weighs 325 g; B uses 1 cup (200 g). Roasted cumin powder 1 tsp
    // (A) and 2 tsp (B). Black salt 2 tsp (A) and 4 tsp (B), counted as table salt. Only in A, at half: 1 tsp cardamom
    // powder (USDA 2 g a tsp) and ¼ tsp black pepper powder (marked optional; USDA 2.3 g a tsp). Only in B, at half: 1 cup
    // packed mint leaves, blended in (counted at USDA's coriander leaves, ¼ cup = 4 g, as tier 1's keri no baflo). Left
    // out: A's mint or coriander garnish and the ice.
    batch: [
      ['raw_mango', 180, 'fruit_stewed'], ['sugar', 242.5], ['cumin', 2.73], ['salt', 15.6], ['cardamom', 1],
      ['black_pepper', 0.29], ['mint', 6.4],
    ],
    fat: null,
    yield: {
      water_g: 2768,
      loss_pct: 0,
      how: 'Everything plus all the water in the glasses as served. A: its syrup makes 12 drinks, and 3 of them take 1 litre of water, so 4000 g (its 2 cups of mango cooking water stand in for part of it, assumed). B: 2 cups to cook the mango, blended in with it (assumed), and 6 cups of chilled water, 1920 g, ×0.8 = 1536 g. Mean 2768 g; mixed, not cooked further, so nothing is counted as lost.',
    },
    servings: [
      { unit: 'glass', label: '1 glass', g: 299, source: 'Whisk Affair: 8 glasses from about 2390 g of mango, sugar, mint, spices and water' },
      { unit: 'glass', label: '1 large glass', g: 377, source: 'Veg Recipes of India: 12 glasses from about 4520 g (3 glasses per litre of water)' },
      { unit: 'glass', label: '1 glass (8 fl oz)', g: 247, source: 'USDA SR Legacy 173667: pink lemonade from frozen concentrate, made with water, 8 fl oz = 247 g (a thin sweet drink, the same density)' },
    ],
    estimated: 'Raw mango is counted as ripe mango (USDA has no green mango), which has more sugar and less acid. The pulp is A’s measured ¾ cup taken at about 1 g/ml, and B’s share of flesh is assumed to be the same as A’s.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Aam panna: Recipe 1, boiled aam panna', url: 'https://www.vegrecipesofindia.com/aam-panna-recipe-aam-panna/' },
      { cite: 'Whisk Affair (Neha Mathur), Aam panna (Indian raw mango drink)', url: 'https://www.whiskaffair.com/aam-panna/' },
    ],
  },
  {
    id: 'aam-ka-achar',
    name: 'Aam ka achar',
    aliases: [
      'aam ka achaar', 'aam ka aachar', 'aam achar', 'aam ka athana', 'kairi ka achar', 'keri ka achar',
      'punjabi aam ka achar', 'rajasthani aam ka achar', 'aam ka tel wala achar', 'आम का अचार', 'आम अचार', 'कैरी का अचार',
      'पंजाबी आम का अचार', 'north indian mango pickle', 'mustard oil mango pickle', 'mango pickle in mustard oil',
      'punjabi mango pickle', 'mango pickle', 'avakaya', 'avakai'],
    group: 'Raita, chokha and chutneys',
    processing: 'processed', // salted and preserved in oil
    refined_carbs: false,
    // Per 1 kg raw mango. Whisk Affair's Rajasthani aam ka achar (B) weighs 1 kg; Maayeka's Punjabi mango pickle (A)
    // weighs 3 kg, so A is scaled ×⅓. Both cut the mango into pieces; neither says whether the stone is in the weight,
    // so both are read as cut mango (assumed, as tier 1's methia keri). Both weigh their seeds: fenugreek 250 g (A) and
    // 20 g (B), mustard seed 150 g and 20 g (counted as USDA ground mustard seed), fennel 250 g and 20 g. Nigella 4 tsp
    // (A) and 4 g (B), and A's 3 tsp ajwain (at half), counted as cumin seed (no USDA entry for either; tier 1 counts
    // ajwain the same way; USDA cumin 2.1 g a tsp). Chilli powder 8 tbsp (A; USDA cayenne 5.3 g a tbsp) and 20 g (B).
    // Turmeric 7 tsp (A) and 20 g (B). Salt 300 g (A) and 100 g (B). Only in A, at half: 3 tbsp black peppercorns (USDA
    // 2.9 g a tsp whole). Left out: A's 3 tsp hing (no USDA entry) and its 1 cup of sliced mango kernels (no USDA entry).
    batch: [
      ['raw_mango', 1000], ['fenugreek_seed', 51.67], ['mustard_seed', 35], ['fennel_seed', 51.67], ['cumin', 4.45],
      ['chilli_powder', 17.07], ['turmeric', 13.5], ['black_pepper', 4.35], ['salt', 100],
    ],
    // The oil is the fat, all of it, as tier 1's methia keri counts the oil in the jar: A pours about 1 litre over its
    // 3 kg (an inch above the pickle; at USDA's 13.6 g a tbsp, 919 g, ×⅓ = 306.3 g) and B 3 cups over 1 kg (652.8 g);
    // the mean, 479.6 g. Both name mustard oil. Heavy is ×2 (assumed: no published figure found).
    fat: { type: 'mustard_oil', g: 479.6, heavy_factor: 2 },
    yield: {
      water_g: 0,
      loss_pct: 0,
      how: 'Nothing counted as lost: A says its batch makes about 5 kg, which is what goes in (3 kg mango, about 1.06 kg of spices and salt, 0.92 kg of oil), so its mango keeps its weight under a day of sun; B dries the cut pieces on a towel for 3–4 hours and keeps the jar in the sun under oil for 3–4 days, a loss it doesn’t measure (taken as none, assumed). No brine is drained in either.',
    },
    servings: [
      { unit: 'chamchi', label: '1 chamchi (teaspoon)', g: 5, source: 'USDA SR Legacy: sweet pickle relish, chopped pickle, 1 tbsp = 15 g, so 1 tsp = 5 g (as tier 1’s methia keri)' },
      { unit: 'chamcho', label: '1 tablespoon', g: 15, source: 'USDA SR Legacy: sweet pickle relish, chopped pickle, 1 tbsp = 15 g' },
    ],
    estimated: 'Raw mango is counted as ripe mango (USDA has no green mango): raw kairi has less sugar and more acid. Nigella and ajwain are counted as cumin seed (no USDA entry). The oil level counts all the oil in the jar, including what is left behind, and neither recipe says whether its mango weight has the stone in it.',
    sources: [
      { cite: 'Maayeka (Anjana Chaturvedi), Punjabi mango pickle', url: 'https://maayeka.com/2014/04/punjabi-mango-pickle' },
      { cite: 'Whisk Affair (Neha Mathur), Rajasthani aam ka achar', url: 'https://www.whiskaffair.com/rajasthani-aam-ka-achar-recipe/' },
    ],
  },
];
