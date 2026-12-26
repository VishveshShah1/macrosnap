// Tier 4, street food and chaat (part 1): pani puri, bhel puri, sev puri, dahi puri, jhalmuri. Read by
// scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier4/chaat-1.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 4.5 g a teaspoon and 13.6 g a tablespoon, salt 6 g a teaspoon, sugar 4.2 g a teaspoon, jaggery 4.6 g a
// teaspoon packed, chilli powder 1.8 g, cumin 2.1 g a teaspoon, yogurt 245 g a cup, a green chilli 4 g, a medium
// potato 125 g, onion 70 g small, 110 g medium); any other measure names its USDA food. Cups are 240 ml. Ginger by
// the inch is 6 g an inch (assumed, as tier 1 does). Black salt counts as table salt (assumed, as tier 2 does).
// Chaat masala, amchur, pani puri masala and muri masala have no USDA entry and are left out, named in each dish.
//
// Everything here is assembled, not cooked together, so no cooking fat is cooked on (`fat: null`), except jhalmuri's
// raw mustard oil, which is its oil level. The deep-fried parts are bought ready to eat and enter as sub-recipes
// built from their labels: plain sev (`sev`, ingredients.mjs), flat chaat papdi (`chaat_papdi`, tier2/fried-snacks.mjs),
// and below the puffed pani puri shell and chanachur. Their fat is fixed by the labels, so the oil level does not move
// them. The chutneys are tier 1's dishes, named as dishes: `@lili-chutney` (mint-coriander, 15 g a tablespoon:
// USDA SR Legacy 171824 salsa verde, 2 tbsp = 30 g), `@khajur-ambli-ni-chutney` (tamarind-date, 19 g a tablespoon:
// USDA 172879 plum sauce, 1 tbsp = 19 g) and `@lasan-ni-chutney` (red garlic-chilli, 6.5 g a teaspoon: USDA 171186
// sriracha, 1 tsp = 6.5 g). A recipe's own homemade chutney counts as the tier 1 chutney of that kind (assumed).
//
// Piece and cup weights of the bought parts, from labels fetched for this file: flat papdi 5.12 g a piece, the mean
// of GolGappa Factory chaat papri (Open Food Facts 0627843688419: 11 pieces = 54 g) and Haldiram's chat papdi
// (8906109110508: 3 pieces = 16 g); nylon sev 55 g a cup, the mean of two Haldiram's plain bhujia labels (USDA
// branded FDC 484246: 1 cup = 35 g; FDC 904996: 2/3 cup = 50 g); puffed rice 18.67 g a cup (USDA 171651 QUAKER
// Puffed Rice: 3/4 cup = 14 g; no recipe found weighs its puffed rice).

export const NEW_INGREDIENTS = {
  // Palm oil (palmolein), the frying oil most bought chanachur labels name. USDA SR Legacy, 47 of 50 columns.
  palm_oil: { fdc: 171015, water: 0, rf: 'none' }, // Oil, palm
  // Bought puffed pani puri shells (golgappa puris), fried and sold ready to eat in clamshells. Five labels (Open Food
  // Facts) whose front photos show puffed, fried shells or whose fat shows frying: Frontier Bakery 15.15 g fat per
  // 100 g (0628242841498; Deep's "Pani Puri Golgappa", 0011433119542, carries the identical panel and is counted
  // once), Vidhya 14.49 (0872198003510: semolina, flour, water, soya flour, salt, canola oil; the oil is listed after
  // the salt yet the fat is 14.5%, so it is frying oil taken up), Vidhya "sooji" 22.22 (0872198000052; its 260 g pack
  // 0872198000120 and GolGappa Factory's pani puri 0627843688372 carry the same panel, counted once; GolGappa Factory
  // prints it on its chaat papri too, 0627843688419, so it is likely the brand's generic panel), Satyam 35.0
  // (0837654627334; no photo or ingredients, but 35% fat is only possible fried) and Asian Food Factory 9.4
  // (5028015106024): mean 19.25 g. Salt: 1.89, 1.81, 1.90 and 1.63 (Asian Food Factory gives none), mean 1.81 g. Water
  // 3.14%, as USDA's analysed snack crackers (FDC 174982; assumed, as tier 2's chaat papdi). The flour is semolina and
  // wheat flour 4 to 1 (assumed from Haldiram's pani puri, 8904063257529, whose shell lists semolina 47% and whole
  // wheat flour 12%; the North American labels name all-purpose flour, so the wheat flour is maida). The oil is
  // counted as sunflower oil, tier 4's "oil" (the labels name canola and palmolein). Left out: the Frontier Bakery
  // Costco pack (0628242841153: 3.8 g fat at 447 kcal fails 4/4/9), Haldiram's kits with their sauces in the panel
  // (8904063257529, 8904063257253), V.R. & Sons "Fresh pani puris" (5060008790032: protein, carbohydrate and fat
  // add to 69 g, which no crisp shell leaves room for), and unfried "ready to fry" pellets (1–2 g fat).
  pani_puri_shell: {
    per100g: [
      ['semolina', 70.17],
      ['maida', 17.54],
      ['sunflower_oil', 18.34],
      ['salt', 1.81],
    ],
    rf: 'none',
    note: 'Sub-recipe: semolina and maida fried to 19.25% fat and 3.1% water, salt 1.81% (Open Food Facts pani puri labels 0628242841498, 0872198003510, 0872198000052, 0837654627334, 5028015106024; water as USDA crackers, FDC 174982)',
  },
  // Bought chanachur (Bengali spicy namkeen: fried besan sev, gram pulses, peanuts, flattened rice), from eight labels
  // with a brand or an ingredient list (Open Food Facts): Haldiram's chanachur 22.86 g fat, 14.29 g protein, 57.14 g
  // carbohydrate per 100 g (8904063209672), Suman 35.34 / 14.35 / 38.77 (8908004620229), AFP Alin hot 32 / 18 / 48
  // (8827194380594), Haldiram's jhal 40.52 / 13.4 / 39.32 (8906070320319), Ruchi jhal 31 / 17 / 47 (8941100513255; Ruchi
  // hot, 8941100513125, is a near-identical panel and is counted once), Surja 37.92 / 16.8 / 38.03 (8903023305546; its
  // jhal twin 8903023305553 has the same panel), Prabhuji jhal 42.5 / 12.83 / 39.68 (8901721000626) and Bikaji Kolkata
  // chana chur 39 / 17 / 38 (8906005509260): means 35.14 g fat, 15.46 g protein, 43.24 g carbohydrate. Salt from the
  // six that give it sensibly, mean 1.84 g (Surja gives none; Prabhuji's 0.004 g is a typo). The parts are fitted to
  // those means: peanuts at Bikaji's stated 7%; besan (the gram flour and gram pulses) gives the protein; flattened
  // rice (`poha`, named by Ruchi, Prabhuji and Bikaji) makes up the dry matter; palm oil brings the fat to 35.14 g. The
  // fit's carbohydrate comes to 44.2 g against the labels' 43.2 g, and 106.3 g of parts leave 1.5 g of water, the
  // moisture of the `sev` sub-recipe (assumed). Left out: entries with no brand or ingredients (0011433157995,
  // 0011433161466, 8941100804131, 3163264142835), panels whose energy fails 4/4/9 (8906067920478, 0878776000193), a
  // per-serving panel (8941154031996) and sweet-sour chanachur (8906050631091).
  chanachur: {
    per100g: [
      ['besan', 56.9],
      ['poha', 12.75],
      ['peanuts', 7],
      ['palm_oil', 27.81],
      ['salt', 1.84],
    ],
    rf: 'none',
    note: 'Sub-recipe: besan, flattened rice and peanuts fried to 35.1% fat, salt 1.84% (eight Open Food Facts chanachur labels: 8904063209672, 8908004620229, 8827194380594, 8906070320319, 8941100513255, 8903023305546, 8901721000626, 8906005509260)',
  },
};

const PAPDI_PIECE = 'chaat papdi 5.12 g a piece (Open Food Facts 0627843688419 GolGappa Factory, 11 pieces = 54 g; 8906109110508 Haldiram’s, 3 pieces = 16 g)';
const SEV_CUP = 'USDA branded Haldiram’s plain bhujia, FDC 484246 (1 cup = 35 g) and FDC 904996 (2/3 cup = 50 g): nylon sev 55 g a cup, their mean';
const PUFFED_RICE_CUP = 'USDA SR Legacy 171651 QUAKER Puffed Rice: 3/4 cup = 14 g (puffed rice by the cup)';
const CHUTNEY_SPOONS = 'USDA SR Legacy spoon weights for the chutneys: 171824 salsa verde 2 tbsp = 30 g; 172879 plum sauce 1 tbsp = 19 g; 171186 sriracha 1 tsp = 6.5 g';

export const DISHES = [
  {
    id: 'bhel-puri',
    name: 'Bhel puri',
    aliases: [
      'bhel', 'bhelpuri', 'bhel poori', 'bhelpoori', 'bhel puri chaat', 'mumbai bhel', 'bombay bhel', 'mumbai bhel puri',
      'bombay bhel puri', 'ole bhel', 'olli bhel', 'wet bhel', 'chowpatty bhel',
      'भेळ', 'भेळपुरी', 'भेळ पुरी', 'भेल पुरी', 'भेलपुरी', 'भेल',
      'puffed rice chaat', 'bhel chaat',
    ],
    group: 'Street food and chaat',
    processing: 'processed', // bought sev and papdi
    refined_carbs: true, // puffed white rice, maida papdi
    // Per 2 cups puffed rice, which both recipes use for 2 servings, so neither is scaled: Spice Up the Curry (A,
    // its first bhel, the wet one) and Indian Healthy Recipes (B). Puffed rice 37.33 g (USDA 14 g per 3/4 cup).
    // Nylon sev 1 cup (A) and 1/4 cup (B), 55 g a cup. Papdi 8–10 (A, the middle) and 10 (B), 5.12 g each, as
    // `chaat_papdi`. Onion 1/4 cup chopped (A, USDA 160 g a cup) and 2 tbsp (B, USDA 10 g a tbsp). Tomato 1/4 cup
    // (A, USDA 180 g a cup) and 3–4 tbsp (B, the middle, 11.25 g a tbsp). Boiled potato 1/4 cup (A) and 3–4 tbsp
    // (B), at USDA boiled potato 1/2 cup = 78 g (FDC 170440), entered as potato of the same weight (assumed, as tier 2's
    // papdi chaat). Roasted peanuts 2 tbsp in both (USDA 146 g a cup). Coriander leaves 1 tbsp (A) and 2 tbsp (B,
    // USDA 1/4 cup = 4 g). Green chutney 3 tbsp (A) and 1 tbsp (B); tamarind-date chutney 3 tbsp (A) and 3/4–1 tbsp
    // (B, its store-bought amount, the middle). A alone, at half: 1/4 cup sprouted moong (optional, part of A's bhel;
    // USDA 104 g a cup, raw), 2 tbsp chopped raw mango (USDA mango 165 g a cup), 1/2 tsp roasted cumin powder. B
    // alone, at half: 1 green chilli. Red garlic chutney 1–2 tsp (A); B marks its red chutney optional and gives no
    // amount, so it counts at half of A's. Salt: A's is "to taste", so B's 1–2 pinches (0.4 g a pinch) stand for
    // both. Left out: chaat masala (both), A's pomegranate garnish (optional).
    batch: [
      ['puffed_rice', 37.33], ['sev', 34.38], ['chaat_papdi', 48.64], ['onion', 30], ['tomato', 42.19],
      ['potato', 36.56, 'potato_boiled'], ['peanuts_roasted', 18.25], ['moong_sprouts', 13], ['raw_mango', 10.31],
      ['coriander_leaves', 1.5], ['green_chilli', 2], ['cumin', 0.53], ['salt', 0.6],
      ['@lili-chutney', 30], ['@khajur-ambli-ni-chutney', 36.81], ['@lasan-ni-chutney', 4.88],
    ],
    cook: { veg: 'none' }, // onion, tomato, chilli and sprouts go in raw
    fat: null, // nothing is cooked in fat: the oil is inside the bought sev and papdi
    yield: {
      water_g: 0,
      loss_pct: 0,
      how: 'Tossed together from parts already cooked or eaten raw, with no water added, so the bhel weighs what went in (the potato at its boiled weight).',
    },
    servings: [
      { unit: 'plate', label: '1 plate (serving)', share: 1 / 2, source: 'Spice Up the Curry and Indian Healthy Recipes: 2 servings from 2 cups puffed rice' },
    ],
    estimated: 'Sev and papdi fat come from bought-snack labels; a vendor’s fresh sev or papdi may carry more or less. The chutneys are tier 1’s home recipes, and chaat masala is not counted (USDA has no entry).',
    sources: [
      { cite: 'Spice Up the Curry, Bhel puri recipe (recipe 1)', url: 'https://www.spiceupthecurry.com/bhel-puri-recipe/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Bhel puri recipe', url: 'https://www.indianhealthyrecipes.com/bhel-puri/' },
      { cite: PUFFED_RICE_CUP },
      { cite: SEV_CUP },
      { cite: `Open Food Facts labels: ${PAPDI_PIECE}`, url: 'https://world.openfoodfacts.org/product/0627843688419' },
      { cite: CHUTNEY_SPOONS },
    ],
  },

  {
    id: 'sev-puri',
    name: 'Sev puri',
    aliases: [
      'sev poori', 'sevpuri', 'sev puri chaat', 'sev batata puri', 'sev batata poori', 'mumbai sev puri',
      'bombay sev puri',
      'शेव पुरी', 'शेवपुरी', 'शेव बटाटा पुरी', 'सेव पूरी', 'सेव पुरी', 'सेवपुरी',
      'papdi with sev', 'flat puri chaat',
    ],
    group: 'Street food and chaat',
    processing: 'processed', // bought papdi and sev
    refined_carbs: true, // maida papdi and the chutneys' jaggery
    // Per 36 papdi, Veg Recipes of India's batch (A, 6 servings); Spice Up the Curry (B, 28 papdi, 4 servings) is
    // scaled ×1.2857. Papdi at 5.12 g each, as `chaat_papdi`. Potatoes: 2–3 medium to large (A, taken as 2.5 ×
    // 125 g, the medium size; piece size assumed) and 2 medium (B, 250 g). Onion 1 medium (A, 110 g) and 1/2 cup
    // (B, USDA 160 g a cup). Tomato 1 medium (A, optional but part of the topping; USDA 123 g) and 3/4 cup (B, USDA
    // 180 g a cup). Coriander leaves 2–3 tbsp (A) and 1/4 cup (B; USDA 1/4 cup = 4 g). Green chutney 1/3–1/2 cup (A,
    // the middle) and 1 cup (B); tamarind-date chutney the same; red chilli-garlic chutney 1/4–1/3 cup (A) and 1/4 cup
    // (B), at 19.5 g a tbsp. Nylon sev 1/2–3/4 cup (A) and 1 cup (B), 55 g a cup. Chilli powder 1 tsp (A, optional)
    // and 1/4 tsp (B); roasted cumin powder 1–2 tsp (A) and 1/2 tsp (B). Salt: 1/2 tsp black salt (A) and 3/4 tsp
    // (B). Lemon juice 1–2 tsp (A, USDA 244 g a cup) and 1 lime or lemon (B, USDA 1 lime yields 44 g). A alone, at
    // half: 1 green chilli (optional). Left out: chaat masala (both), amchur (B, 1/4 tsp), B's optional spicy chana
    // dal garnish.
    batch: [
      ['chaat_papdi', 184.32], ['potato', 316.96, 'potato_boiled'], ['onion', 106.43], ['tomato', 148.29],
      ['coriander_leaves', 3.82], ['green_chilli', 2], ['sev', 52.54], ['chilli_powder', 1.19], ['cumin', 2.25],
      ['salt', 4.39], ['lemon_juice', 32.1],
      ['@lili-chutney', 204.29], ['@khajur-ambli-ni-chutney', 258.76], ['@lasan-ni-chutney', 95.64],
    ],
    cook: { veg: 'none' }, // onion, tomato and chilli go on raw
    fat: null, // nothing is cooked in fat: the oil is inside the bought papdi and sev
    yield: {
      water_g: 0,
      loss_pct: 0,
      how: 'Assembled on the papdi from parts already cooked or raw, with no water added, so it weighs what went in (the potato at its boiled weight, assumed equal to its raw weight).',
    },
    servings: [
      { unit: 'piece', label: '1 sev puri', share: 1 / 36, source: 'Veg Recipes of India: 36 papdi make 36 sev puri' },
      { unit: 'plate', label: '1 plate (6 sev puri)', share: 6 / 36, source: 'Veg Recipes of India: 6 servings from 36 papdi (Spice Up the Curry: 4 servings from 28, 7 each)' },
    ],
    estimated: 'Papdi and sev fat come from bought-snack labels. The red chutney is counted as tier 1’s garlic-chilli lasan ni chutney, which has no water ground in, so its weight here is a little rich. Chaat masala is not counted.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Sev puri recipe', url: 'https://www.vegrecipesofindia.com/sev-puri-recipe/' },
      { cite: 'Spice Up the Curry, Sev puri recipe', url: 'https://www.spiceupthecurry.com/sev-puri-recipe/' },
      { cite: SEV_CUP },
      { cite: `Open Food Facts labels: ${PAPDI_PIECE}`, url: 'https://world.openfoodfacts.org/product/8906109110508' },
      { cite: CHUTNEY_SPOONS },
    ],
  },

  {
    id: 'jhalmuri',
    name: 'Jhalmuri',
    aliases: [
      'jhal muri', 'jhaal muri', 'jhalmudi', 'jhal mudi', 'jhaalmuri', 'jhal moori', 'jhalmoori', 'kolkata jhalmuri',
      'calcutta jhal muri',
      'ঝালমুড়ি', 'ঝাল মুড়ি', 'झालमुड़ी', 'झाल मुड़ी',
      'bengali spicy puffed rice', 'jhalmuri chaat',
    ],
    group: 'Street food and chaat',
    processing: 'processed', // bought chanachur
    refined_carbs: true, // puffed white rice
    // Per 2 cups puffed rice, Veg Recipes of India's batch (A, 3 servings); Indian Healthy Recipes (B, 2½ cups, 4
    // servings) is scaled ×0.8. Puffed rice 37.33 g (USDA 14 g per 3/4 cup). Onion 1/4 cup chopped (A, USDA 160 g a
    // cup) and 1 small, which B gives as 1/3 cup. Cucumber 1/4 cup in both (USDA 1/2 cup slices = 52 g). Tomato 1/4
    // cup (A) and 1 medium, given as 1/3 cup (B), USDA 180 g a cup. Boiled potato 1/2 cup in both (A; B's 1 large
    // "about 1/2 cup"), USDA boiled potato 1/2 cup = 78 g, entered as potato of the same weight (assumed). Green chillies
    // 1–2 (A) and 2 (B). Roasted peanuts 1/4 cup in both (USDA 146 g a cup). Chanachur: "sev or chana chur" 2–3 tbsp
    // (A) and "chanachur or sev" 1/4 cup (B), counted as chanachur at sev's 55 g a cup, 3.44 g a tablespoon (assumed:
    // both recipes offer the two as the same spoonful; the only chanachur-type label with a cup, Haldiram's Bombay mix,
    // USDA branded FDC 1032627, prints 1 cup = 35 g, the same line Haldiram's prints on its bhujia and boondi, so it
    // reads as a stock serving). Coriander leaves
    // 2–3 tbsp (A) and 3 tbsp (B). Lemon juice 1 tsp (A, USDA 244 g a cup); B's is "as needed", so A's stands for
    // both. Chilli powder 1/2 tsp in both; cumin powder 1/2 tsp (A) and 1 tsp (B). Salt: 1/2 tsp black salt and 1/2 tsp
    // rock salt (A) and 1/4 tsp (B). A alone, at half: 1/2 tsp minced ginger (USDA 2 g a tsp), 1–2 tbsp fresh coconut
    // (optional, part of Kolkata jhalmuri; USDA shredded 80 g a cup), 1/2 tsp coriander powder, 1/4 tsp black pepper
    // (USDA 2.3 g a tsp). Left out: amchur and garam masala (A), chaat masala (B).
    batch: [
      ['puffed_rice', 37.33], ['onion', 41.33], ['cucumber', 23.4], ['tomato', 46.5], ['potato', 70.2, 'potato_boiled'],
      ['green_chilli', 6.2], ['ginger', 0.5], ['peanuts_roasted', 32.85], ['chanachur', 9.8], ['coriander_leaves', 2.45],
      ['lemon_juice', 5.08], ['coconut_fresh', 3.75], ['coriander_powder', 0.45], ['cumin', 1.37], ['black_pepper', 0.29],
      ['chilli_powder', 0.81], ['salt', 3.6],
    ],
    cook: { veg: 'none' }, // onion, tomato, chilli and ginger go in raw
    // The raw mustard oil stirred through is the oil level: 1 tsp (A, 4.5 g) and 1 tbsp (B, 13.6 g, ×0.8 = 10.88 g);
    // the mean, 7.69 g. Heavy ×2 (assumed: no published figure for a vendor's jhalmuri). As a check, Hebbar's Kitchen
    // stirs 2 tbsp into 3 cups of puffed rice, 18.1 g per 2 cups, near the heavy level.
    fat: { type: 'mustard_oil', g: 7.69, heavy_factor: 2 },
    yield: {
      water_g: 0,
      loss_pct: 0,
      how: 'Tossed together raw with the boiled potato and the bought chanachur and peanuts, no water added and nothing cooked, so it weighs what went in.',
    },
    servings: [
      { unit: 'serving', label: '1 serving', share: 1 / 3, source: 'Veg Recipes of India: 3 servings from 2 cups puffed rice (Indian Healthy Recipes: 4 from 2½ cups, 3.2 per 2 cups)' },
    ],
    estimated: 'Chanachur is a sub-recipe fitted to eight bought chanachur labels, weighed by the spoon as sev (assumed). Amchur and the muri masala are not counted (USDA has no entry).',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Jhal muri recipe', url: 'https://www.vegrecipesofindia.com/jhal-muri-recipe/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Jhal muri recipe', url: 'https://www.indianhealthyrecipes.com/jhal-muri-recipe/' },
      { cite: 'Hebbar’s Kitchen, Jhal muri recipe (cross-check for heavy only)', url: 'https://hebbarskitchen.com/jhal-muri-recipe-jhalmuri-jhaal-muri/' },
      { cite: 'Open Food Facts chanachur labels (fat, protein, carbohydrate, salt): 8904063209672, 8908004620229, 8827194380594, 8906070320319, 8941100513255, 8903023305546, 8901721000626, 8906005509260', url: 'https://search.openfoodfacts.org/search?q=chanachur' },
      { cite: SEV_CUP },
      { cite: PUFFED_RICE_CUP },
    ],
  },

  {
    id: 'pani-puri',
    name: 'Pani puri',
    aliases: [
      'golgappe', 'golgappa', 'gol gappe', 'gol gappa', 'puchka', 'phuchka', 'fuchka', 'pani poori', 'panipuri',
      'paani puri', 'pani ke batashe', 'pani patashe', 'gupchup',
      'पानी पूरी', 'पानीपुरी', 'पाणीपुरी', 'गोलगप्पे', 'गोलगप्पा', 'पानी के बताशे', 'ফুচকা',
      'pani puri chaat', 'golgappa chaat',
    ],
    group: 'Street food and chaat',
    processing: 'processed', // bought fried shells
    refined_carbs: true, // semolina shells, jaggery and the sweet chutney
    // Per 27 puris, Veg Recipes of India's batch (A: 24–30 puris for 4 servings, the middle, with the pani made for
    // them); Cooking Carnival (B, 100 puris) is scaled ×0.27. The shells are bought: 27 at 3.34 g, the mean piece
    // weight of four of the labels behind `pani_puri_shell` (Frontier Bakery 10 = 33 g, Vidhya sooji 10 = 35.5 g,
    // Satyam 5 = 20 g, Asian Food Factory 1 = 2.5 g); neither recipe weighs its puris.
    // Filling: potatoes 2–3 medium (A, 125 g each) and 500 g boiled and mashed (B, weighed), entered at their boiled
    // weight (assumed equal to raw). B alone, at half: 1 cup dried kala chana (USDA raw chickpeas 200 g a cup),
    // soaked and pressure-cooked, entered dry. Onion: 1 small to medium (A, optional but part of the filling, taken as
    // 90 g between USDA's sizes); B lists chopped onion with no amount, so it counts at half of A's. Chilli powder
    // 1/4 tsp (A) and 2 tsp (B).
    // Pani: mint 1/2 cup chopped, packed (A) and 2 cups (B), USDA spearmint 2 tbsp = 11.4 g; coriander leaves 1 cup
    // packed plus 1–1.5 tbsp in the filling (A) and 2 cups (B), USDA 1/4 cup = 4 g; ginger 1 inch in both; green
    // chillies 2–3 (A) and 2 (B); cumin 1 tsp in the filling and 1 tsp in the pani (A, roasted powder) and 1 tsp seeds
    // (B). A alone, at half: 1 tbsp packed tamarind (USDA pulp 120 g a cup) and 3.5–4 tbsp jaggery powder (13.8 g a
    // tbsp). B alone, at half: 2 cups sweet chutney blended into the pani (B's method grinds every pani ingredient
    // together), as `@khajur-ambli-ni-chutney` at 19 g a tbsp, and 1 tbsp lemon juice. Salt: B's 2 tsp black salt in
    // the pani stands for A's "as required"; neither measures the filling's salt, so 1% of the filling's weight is
    // added (salt assumed). Left out: chaat masala (A, 2 tsp), pani puri masala (B, 2 tbsp; no USDA entry), A's optional
    // boondi garnish and its optional sweet chutney served alongside.
    batch: [
      ['pani_puri_shell', 90.18], ['potato', 223.75, 'potato_boiled'], ['kala_chana', 27], ['onion', 45],
      ['chilli_powder', 0.71], ['mint', 47.42], ['coriander_leaves', 12.95], ['ginger', 3.81], ['green_chilli', 6.08],
      ['cumin', 2.38], ['tamarind', 3.75], ['jaggery', 25.88], ['@khajur-ambli-ni-chutney', 82.08],
      ['lemon_juice', 2.06], ['salt', 6.55],
    ],
    cook: { veg: 'none' }, // onion, ginger and chilli go in raw; the chana is USDA's own boiled chickpeas
    fat: null, // nothing is cooked in fat: the oil is inside the bought shells
    yield: {
      water_g: 480.23,
      loss_pct: 0,
      how: 'Nothing is cooked down: the dish is the shells, filling and pani as made, so it weighs everything plus the pani’s water, ⅓ cup to blend plus 1–1¼ cups in A (350 g at the middle) and 2 litres in B (×0.27, 540 g), mean 445 g, plus the 35.2 g of water the chana takes up in cooking (USDA’s cooked chickpeas, FDC 173757, weigh 2.305 times the dry; loss_pct counts the chana dry, so its uptake is added here). The whole pani is counted as drunk with the puris it was made for.',
    },
    servings: [
      { unit: 'piece', label: '1 pani puri with its pani', share: 1 / 27, source: 'Veg Recipes of India: 24–30 puris (the middle, 27) with the pani made for them' },
      { unit: 'plate', label: '1 plate (about 7 puris)', share: 1 / 4, source: 'Veg Recipes of India: 4 servings from 24–30 puris' },
    ],
    estimated: 'The whole pani batch is counted as drunk with the puris, so a plate where more pani is poured or left over differs. The shells’ fat is the mean of five bought-shell labels (9.4 to 35 g per 100 g). Chaat masala and pani puri masala are not counted, and the filling’s salt is assumed.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Pani puri recipe (Mumbai style)', url: 'https://www.vegrecipesofindia.com/pani-puri-recipe-mumbai-pani-puri-recipe/' },
      { cite: 'Cooking Carnival (Dhwani Mehta), Pani puri: homemade puri, pani and stuffing', url: 'https://www.cookingcarnival.com/pani-puri/' },
      { cite: 'Open Food Facts pani puri labels (fat, salt, piece weight): 0628242841498, 0011433119542, 0872198003510, 0872198000052, 0872198000120, 0627843688372, 0837654627334, 5028015106024', url: 'https://search.openfoodfacts.org/search?q=pani+puri' },
      { cite: 'USDA SR Legacy 174982 Crackers, standard snack-type, regular: water 3.14 g per 100 g (the shell’s moisture)' },
      { cite: CHUTNEY_SPOONS },
    ],
  },

  {
    id: 'dahi-puri',
    name: 'Dahi puri',
    aliases: [
      'dahi poori', 'dahi batata puri', 'dahi batata poori', 'dahi sev batata puri', 'dsbp', 'dahi puri chaat',
      'dahi golgappa', 'dahi golgappe', 'dahi gol gappe', 'dahi puchka', 'dahi phuchka',
      'दही पुरी', 'दही पूरी', 'दही बटाटा पुरी', 'दही बटाटा पूरी', 'दही गोलगप्पे',
      'curd puri',
    ],
    group: 'Street food and chaat',
    processing: 'processed', // bought shells and sev
    refined_carbs: true, // semolina shells, sugar and the sweet chutney
    // Per 17.5 puris, Cook with Manali's batch (A: 15–20 golgappe, the middle, 4 servings); Spice Up the Curry (B, 28
    // golgappa puris, 4 servings) is scaled ×0.625. Both fill puffed pani puri shells. Shells: A weighs hers at about 4 g
    // each; B's are taken at 3.34 g, the labels' mean piece weight (see pani puri); the mean is counted as
    // `pani_puri_shell`. Yogurt 1½ cups in both (245 g a cup; A uses whole-milk yogurt), sweetened with 2 tsp sugar (A)
    // and 1 tsp (B). Boiled potato 1/2 cup cubed (A, USDA boiled potato 1/2 cup = 78 g) and 2 medium (B, 125 g each),
    // entered at their boiled weight (assumed equal to raw). Onion 1/3 cup (A) and 1/2 cup (B), USDA 160 g a cup. Green
    // chutney and tamarind-date chutney 1/4 cup each (A) and 1 cup each (B). Nylon sev 1 tbsp (A) and 1 cup (B), 55 g a
    // cup. Coriander leaves 1 tbsp (A) and 1/4 cup (B), USDA 1/4 cup = 4 g. B alone, at half: 1/2 cup cooked kala chana
    // (USDA cooked chickpeas 164 g a cup, entered as dry grams by USDA's 2.305 cooked-to-dry ratio) and 1/2 cup tomato
    // (USDA 180 g a cup). A alone, at half: the 4 tbsp of water stirred into the yogurt (in water_g). Salt (1/2 tsp in
    // the yogurt and 1/2 tsp in the filling), chilli powder (1/4 tsp) and roasted cumin (1/2 tsp): B's amounts stand for
    // A's "to sprinkle, as needed". Left out: chaat masala (both), B's optional pomegranate and spicy chana dal garnish.
    batch: [
      ['pani_puri_shell', 64.23], ['yogurt', 298.59], ['sugar', 5.51], ['potato', 117.13, 'potato_boiled'],
      ['kala_chana', 11.12], ['onion', 51.67], ['tomato', 28.13], ['sev', 18.91], ['coriander_leaves', 1.75],
      ['salt', 3.75], ['chilli_powder', 0.28], ['cumin', 0.66],
      ['@lili-chutney', 105], ['@khajur-ambli-ni-chutney', 133],
    ],
    cook: { veg: 'none', dairy: 'none' }, // the yogurt, onion and tomato go on raw
    fat: null, // nothing is cooked in fat: the oil is inside the bought shells and sev
    yield: {
      water_g: 44.51,
      loss_pct: 0,
      how: 'Assembled, nothing cooked down, so it weighs everything plus the water: 30 g stirred into the yogurt (A’s 4 tbsp, at half) and the 14.5 g the chana takes up in cooking (USDA’s cooked chickpeas, FDC 173757, weigh 2.305 times the dry; loss_pct counts the chana dry, so its uptake is added here).',
    },
    servings: [
      { unit: 'piece', label: '1 dahi puri', share: 1 / 17.5, source: 'Cook with Manali: 15–20 golgappe (the middle, 17.5) make the batch' },
      { unit: 'plate', label: '1 plate (4–5 dahi puri)', share: 1 / 4, source: 'Cook with Manali: 4 servings from 15–20 golgappe (Spice Up the Curry: 4 servings from 28)' },
    ],
    estimated: 'The shells’ fat is the mean of five bought-shell labels, and sev’s of two bhujia labels. Chaat masala is not counted.',
    sources: [
      { cite: 'Cook with Manali, Dahi puri', url: 'https://www.cookwithmanali.com/dahi-puri/' },
      { cite: 'Spice Up the Curry, Dahi puri recipe (dahi batata puri)', url: 'https://www.spiceupthecurry.com/dahi-puri-recipe/' },
      { cite: 'Open Food Facts pani puri shell labels (fat, salt, piece weight): 0628242841498, 0872198003510, 0872198000052, 0837654627334, 5028015106024', url: 'https://search.openfoodfacts.org/search?q=pani+puri' },
      { cite: SEV_CUP },
      { cite: CHUTNEY_SPOONS },
    ],
  },
];
