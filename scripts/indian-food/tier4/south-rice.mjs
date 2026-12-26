// Tier 4, everything else: South Indian rice (bisi bele bath, curd rice, lemon rice, puliyogare, coconut rice, tomato
// rice, vangi bath). Read by scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier4/south-rice.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g a tablespoon and 4.5 g a teaspoon, sesame and coconut oil included; ghee 12.8 g and 4.3 g; salt
// 6 g a teaspoon; turmeric 3.0 g, chilli powder 1.8 g, coriander powder 1.8 g, cumin 2.1 g, mustard seed 2.0 g and
// fenugreek seed 3.7 g a teaspoon; an Indian green chilli about 4 g; the juice of one lemon 47 g; yogurt 245 g and
// milk 244 g a cup; peanuts 146 g a cup; sesame 9 g a tablespoon; cups of 240 ml unless the recipe states its own);
// any other measure names its USDA food: lemon juice 244 g a cup, chopped green chilli 75 g per ½ cup, ginger 2 g a
// tsp, coriander seed 5 g a tbsp, black pepper 2.9 g a tsp whole, cumin seed 6 g a tbsp, raw grated coconut 80 g a
// cup, tamarind pulp 120 g a cup, cashews 8.6 g a tbsp (USDA SR Legacy 170571) or 1.5 g a nut (USDA FNDDS 2707494,
// "1 nut"), a sun-dried red chilli 0.5 g (USDA 168570).
//
// Tempering and spice-powder dals are fried or roasted, not boiled, so they count as the raw pulses, as tier 1 does:
// urad dal as raw mungo beans (`urad_raw`, USDA 207 g a cup) and chana dal as raw chickpeas (`chickpeas_raw`, USDA
// 200 g a cup), with the fried-legume retention class (boiled in bisi bele bath, where the powder simmers in the pot);
// peanuts are raw peanuts fried in the same oil. Coriander seed uses the `coriander_powder` key (USDA's coriander
// seed). Curry leaves, hing and marathi moggu are left out (under about 1 g a batch, no USDA entry) and named in each
// dish's notes.
//
// Rice: a cup of raw rice is weighed by the recipe's own site where it weighs one (Indian Healthy Recipes: 1½ cups of
// aged basmati at 275 g; Veg Recipes of India: a heaped cup of basmati at 200 g, of sona masuri at 225–230 g).
// Otherwise a level cup is USDA's: long-grain 185 g (SR Legacy 169756) for basmati, medium-grain 195 g (SR Legacy
// 169760) for sona masuri and ponni, the short- and medium-grain rices South Indian kitchens use. Every rice counts
// as USDA's white long-grain rice: the dry grams are turned into USDA's own cooked rice by the build (`rice_cooked`),
// as tier 1's bhaat and tier 2's jeera rice do. The mixed rices (lemon, coconut, puliyogare, vangi bath) fold the
// cooked rice into a tempering, and tomato rice cooks it in the masala's water, so the rice counts at USDA's cooked
// weight; curd rice and bisi bele bath cook it soft in far more water, so their yields count that water.
//
// "Oil" with no kind is refined sunflower oil (tier 4; assumed). When the two recipes name different fats, the dish
// takes the one both allow (RECIPE-SPEC averaging rule 8) and the comment says which. No restaurant or caterer figure
// was searched for (the search went to the home recipes), so heavy is ×2 (assumed) throughout.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

const BOGNAR = 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03)';
const IHR_RICE = { cite: 'Indian Healthy Recipes, Peas pulao: 1½ cups aged basmati weighed at 275 g (the site’s cup of rice)', url: 'https://www.indianhealthyrecipes.com/peas-pulao-recipe-matar-pulao/' };
const VROI_HEAPED = { cite: 'Veg Recipes of India, Vangi bath: 1 heaped cup of sona masuri weighed at 225 g (the site’s heaped cup of short-grain rice)', url: 'https://www.vegrecipesofindia.com/vangi-bhath-recipe/' };
const RICE_KATORI = 'a mixed rice, about 0.67 g/ml as USDA cooked rice (158 g per cup), as tier 2’s jeera rice';

export const NEW_INGREDIENTS = {
  // Small onions (sambar onions, chinna vengayam, the "shallots" or "baby onions" of South Indian recipes): USDA's
  // shallots, raw (SR Legacy, 49 of 50 columns), which are denser than common onion (72 against 40 kcal per 100 g).
  shallots: { fdc: 170499, water: 79.8, rf: 'veg' }, // Shallots, raw
};

export const DISHES = [
  {
    id: 'lemon-rice',
    name: 'Lemon rice',
    aliases: [
      'chitranna', 'chitrannam', 'chithranna', 'ಚಿತ್ರಾನ್ನ', 'elumichai sadam', 'elumichai saadam', 'lemon sadam',
      'எலுமிச்சை சாதம்', 'nimmakaya pulihora', 'nimmakaya annam', 'నిమ్మకాయ పులిహోర', 'nimbu chawal', 'nimbu rice',
      'लेमन राइस', 'नींबू चावल', 'lemon rice south indian', 'south indian lemon rice', 'lime rice',
    ],
    group: 'South Indian rice',
    processing: 'whole',
    refined_carbs: true,
    // Per 250 g raw rice. Indian Healthy Recipes (A): 1½ cups aged basmati, 275 g by the same site's peas pulao,
    // scaled ×0.909. Veg Recipes of India (B): 1 heaped cup of rice, short- or long-grain; taken as the site's heaped
    // cup of sona masuri, 225 g (its vangi bath; its heaped cup of basmati is 200 g), scaled ×1.111 (rice weight
    // assumed). Peanuts ¼ cup in both (optional in B, but part of the dish). Mustard seed ¾ tsp (A) and 1 tsp (B). Urad
    // dal 1 tsp in both. Green chilli: 2 (A) and 1 tsp chopped (B). Turmeric ½ tsp in both. Lemon juice 2–3 tbsp (A,
    // taken as 2½) and 1½–2 tbsp (B, taken as 1¾). A alone, each at half: 1½ tsp chana dal and ½ tbsp chopped ginger;
    // B alone: 2 dried red chillies and 1 tbsp cashews (optional, but fried into the tempering). Salt: B salts the
    // rice water with ¼ tsp and adds more as required, so A's ½ tsp is used for both. Left out: curry leaves and hing
    // (both).
    batch: [
      ['rice_cooked', 250], ['peanuts', 36.87], ['urad_raw', 4.36], ['chickpeas_raw', 2.84], ['cashews', 4.78, 'nuts_roasted'],
      ['green_chilli', 5.37], ['ginger', 1.36], ['red_chilli_dried', 0.56], ['mustard_seed', 1.79], ['turmeric', 1.52],
      ['lemon_juice', 32.16], ['salt', 2.73],
    ],
    cook: { veg: 'veg_stirfry', legume: 'legume_fried' },
    // Fat: 2 tbsp oil, "coconut, gingelly or any other" (A, 27.2 g; 24.7 g per 250 g rice), and 3 tbsp sesame
    // (gingelly) oil "or any neutral oil" (B, 40.8 g; 45.3 g per 250 g rice); the mean, 35.0 g. Counted as sesame oil,
    // which both recipes allow. Heavy is ×2 (assumed; no restaurant figure was searched for).
    fat: { type: 'sesame_oil', g: 35.0, heavy_factor: 2 },
    yield: {
      factors: { green_chilli: 0.83, ginger: 0.83 },
      water_g: 523,
      how: 'The rice is cooked on its own and folded into the tempering, so it counts at USDA’s own cooked weight, as tier 2’s jeera rice (100 g raw to about 281 g by energy; Bognár 2002 gives long-grain polished rice stewed 2.94). Chilli and ginger fried in the tempering keep 83% (Bognár 2002, onion, transparent, roasted, as tier 1’s vaghareli bhaat); peanuts and dals fried in oil, spices, lemon juice and salt keep their weight (assumed). The rice water (2½ cups for 1½ cups of rice in A’s pressure cooker; 1¾–2 cups for 1 heaped cup in B; mean 523 g per 250 g rice) is what the rice takes up, inside that cooked weight.',
    },
    servings: [
      katori(135, RICE_KATORI),
      { unit: 'plate', label: '1 plate', share: 225 / 3 / 250, source: 'Veg Recipes of India: 3 servings from 1 heaped cup (225 g) of rice' },
    ],
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Lemon rice recipe (chitranna)', url: 'https://www.indianhealthyrecipes.com/lemon-rice-recipe/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Lemon rice recipe (chitranna)', url: 'https://www.vegrecipesofindia.com/lemon-rice/' },
      IHR_RICE,
      VROI_HEAPED,
      { cite: `${BOGNAR}: rice, long corn, polished, stewed; onion, transparent, roasted` },
    ],
  },

  {
    id: 'coconut-rice',
    name: 'Coconut rice',
    aliases: [
      'thengai sadam', 'thengai saadam', 'thenga sadam', 'தேங்காய் சாதம்', 'kobbari annam', 'కొబ్బరి అన్నం',
      'kayi anna', 'ಕಾಯಿ ಅನ್ನ', 'thenga choru', 'nariyal chawal', 'nariyal rice',
      'नारियल चावल', 'कोकोनट राइस', 'south indian coconut rice', 'coconut sadam',
    ],
    group: 'South Indian rice',
    processing: 'whole',
    refined_carbs: true,
    // Per 200 g raw rice. Indian Healthy Recipes (A): 1 cup of rice, any kind, ponni or sona masuri in South India,
    // counted at USDA's medium-grain cup (195 g), scaled ×1.026. Veg Recipes of India (B): 1 level cup of basmati,
    // USDA's 185 g (the site weighs only a heaped cup, at 200 g), scaled ×1.081. Grated fresh coconut: 1–1½ cups (A,
    // taken as 1¼) and 1½ cups tightly packed (B), at USDA's shredded raw coconut, 80 g a cup (packing not allowed
    // for: B's coconut may be heavier). Cashews 12–15 (A, taken as 13½) and 10–12 (B, taken as 11), 1.5 g a nut.
    // Chana dal 1 tbsp (A) and ½ tbsp (B); urad dal ½ tbsp in both. Mustard seed ½ tsp (A) and 1 tsp (B). Green
    // chilli 1–2 (A, taken as 1½) and ½–1 tsp chopped (B, taken as ¾). Dried red chilli 1 (A) and 1–2 (B, taken as
    // 1½). A alone, each at half: ½ tsp cumin seed and 1 tsp chopped ginger. Salt: B says "as required", so A's ½ tsp
    // is used for both. Left out: curry leaves and hing (both).
    batch: [
      ['rice_cooked', 200], ['coconut_fresh', 116.15], ['cashews', 19.3, 'nuts_roasted'], ['chickpeas_raw', 9.79],
      ['urad_raw', 6.85], ['green_chilli', 4.34], ['ginger', 1.03], ['red_chilli_dried', 0.66], ['mustard_seed', 1.59],
      ['cumin', 0.54], ['salt', 3.08],
    ],
    cook: { veg: 'veg_stirfry', legume: 'legume_fried' },
    // Fat: 2 tbsp in both: oil "or ghee" (A, 27.2 g; 27.9 g per 200 g rice) and coconut oil "or any neutral oil" (B,
    // 27.2 g; 29.4 g per 200 g rice); the mean, 28.7 g, counted as coconut oil, the fat B names (A names no kind).
    // Heavy is ×2 (assumed; no restaurant figure was searched for).
    fat: { type: 'coconut_oil', g: 28.7, heavy_factor: 2 },
    yield: {
      factors: { green_chilli: 0.83, ginger: 0.83 },
      water_g: 459,
      how: 'The rice is cooked on its own and folded into the tempering, so it counts at USDA’s own cooked weight, as tier 2’s jeera rice (100 g raw to about 281 g by energy; Bognár 2002 gives long-grain polished rice stewed 2.94). Chilli and ginger fried in the tempering keep 83% (Bognár 2002, onion, transparent, roasted); the coconut, stirred in the pan for a minute or two, the nuts and dals fried in oil, and the spices and salt keep their weight (assumed). The rice water (1¾ cups in A’s pressure cooker; 1¾–2 cups in B; mean 459 g per 200 g rice) is what the rice takes up, inside that cooked weight.',
    },
    servings: [
      katori(135, RICE_KATORI),
      { unit: 'plate', label: '1 plate', share: 1 / 3, source: 'Indian Healthy Recipes and Veg Recipes of India: 3 servings from 1 cup of rice' },
    ],
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Coconut rice recipe (thengai sadam)', url: 'https://www.indianhealthyrecipes.com/coconut-rice-recipe/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Coconut rice (South Indian style)', url: 'https://www.vegrecipesofindia.com/coconut-rice-recipe/' },
      { cite: `${BOGNAR}: rice, long corn, polished, stewed; onion, transparent, roasted` },
    ],
  },

  {
    id: 'tomato-rice',
    name: 'Tomato rice',
    aliases: [
      'thakkali sadam', 'thakkali saadam', 'thakali rice', 'thakkali rice', 'தக்காளி சாதம்', 'tomato annam',
      'tamatar chawal', 'tamatar rice', 'टमाटर चावल', 'टोमैटो राइस', 'tomato pulao', 'tomato pulav',
      'south indian tomato rice', 'tomato bath', 'tomato bhath'],
    group: 'South Indian rice',
    processing: 'whole',
    refined_carbs: true,
    // Per 250 g raw basmati rice. Indian Healthy Recipes (A): 1½ cups aged basmati, 275 g by the same site's peas pulao,
    // scaled ×0.909. Veg Recipes of India (B): 1 heaped cup of basmati, 200 g by the same site's matar pulao, scaled
    // ×1.25. Tomato: 1 cup chopped (A, USDA 180 g a cup) and B's own 200 g. Onion: 1 medium (A, 110 g) and ⅓ cup finely
    // chopped (B, USDA 160 g a cup; B also says "1 medium", and its cup measure is taken). Ginger-garlic paste 1 tbsp
    // (A) and 1½ tsp (B), split half ginger (USDA 2 g a tsp) and half garlic (USDA 2.8 g a tsp) by volume (assumed, as
    // tier 2 does). Green chilli 1 (A, optional) and ½ tsp chopped (B). Chilli powder ½–1 tsp (A, taken as ¾) and ½ tsp
    // (B). Turmeric ¼ tsp in both. Cumin ¾ tsp seed (A) and 1 tsp ground (B, counted as seed). Coriander leaves 3 tbsp
    // (A) and ¼ cup (B), USDA ¼ cup = 4 g. A alone, each at half: 12 cashews (optional, but fried into the dish; 1.5 g
    // a nut) and 1 tbsp lemon juice (optional). B alone, each at half: ½ tsp mustard seed, ½ tsp ground black pepper,
    // ½ tsp coriander powder and ½ tbsp chopped mint (USDA spearmint 2 tbsp = 11.4 g). Salt: B says "as required", so
    // A's ¾ tsp is used for both. Left out: A's ¾–1 tsp garam masala (no USDA entry), the whole spices both leave in
    // the pot (bay leaf, cinnamon, green cardamom, cloves), B's 4–5 fenugreek seeds and curry leaves.
    batch: [
      ['rice_cooked', 250], ['tomato', 206.82], ['onion', 83.33], ['ginger', 2.3], ['garlic', 3.22], ['green_chilli', 2.8],
      ['cashews', 8.18, 'nuts_roasted'], ['chilli_powder', 1.18], ['turmeric', 0.81], ['cumin', 2.03],
      ['coriander_powder', 0.56], ['black_pepper', 0.72], ['mustard_seed', 0.63], ['mint', 1.78],
      ['coriander_leaves', 3.86], ['lemon_juice', 6.93], ['salt', 4.09],
    ],
    cook: { veg: 'veg_boiled' }, // the masala vegetables cook on in the rice water, which the rice takes up
    rf: { tomato: 'tomato_boiled' },
    // Fat: 2 tbsp in both: oil "or ghee" (A, 27.2 g; 24.7 g per 250 g rice) and "any neutral oil" (B, 27.2 g; 34.0 g per
    // 250 g rice); the mean, 29.4 g, as sunflower oil (tier 4's "oil"; assumed). Heavy is ×2 (assumed; no restaurant
    // figure was searched for).
    fat: { type: 'sunflower_oil', g: 29.4, heavy_factor: 2 },
    yield: {
      factors: { tomato: 0.76, onion: 0.83, ginger: 0.83, garlic: 0.83, green_chilli: 0.83 },
      water_g: 516,
      how: 'The rice cooks in the masala’s own water and counts at USDA’s cooked weight, as tier 2’s matar pulao and tehri (100 g raw to about 281 g by energy; Bognár 2002 gives long-grain polished rice stewed 2.94). Tomato cooked down keeps 76% (Bognár 2002, fruit vegetables stewed); onion and aromatics sautéed first keep 83% (Bognár 2002, onion, transparent, roasted); herbs, spices, nuts, lemon and salt keep theirs. The water (2½ cups for 1½ cups of rice in A’s pressure cooker; 1½–1¾ cups for a heaped cup in B; mean 516 g per 250 g rice) is what the rice takes up, inside USDA’s cooked weight.',
    },
    servings: [
      katori(135, RICE_KATORI),
      { unit: 'plate', label: '1 plate', share: 200 / 3 / 250, source: 'Veg Recipes of India: 3 servings from 1 heaped cup (200 g) of basmati' },
    ],
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Tomato rice recipe (Indian style)', url: 'https://www.indianhealthyrecipes.com/tomato-rice-recipe/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Tomato rice recipe', url: 'https://www.vegrecipesofindia.com/tomato-rice-recipe-easy-tomato-rice/' },
      IHR_RICE,
      { cite: 'Veg Recipes of India, Peas pulao: 1 heaped cup of basmati weighed at 200 g (the site’s heaped cup)', url: 'https://www.vegrecipesofindia.com/matar-pulao-peas-pulao-recipe/' },
      { cite: `${BOGNAR}: rice, long corn, polished, stewed; fruit vegetables stewed; onion, transparent, roasted` },
    ],
  },

  {
    id: 'puliyogare',
    name: 'Puliyogare',
    aliases: [
      'puliogare', 'puliyogre', 'ಪುಳಿಯೋಗರೆ', 'puliyodharai', 'puliyodarai', 'puliodarai', 'puliyotharai',
      'புளியோதரை', 'puli sadam', 'puli saadam', 'pulihora', 'pulihoura', 'పులిహోర', 'imli chawal', 'imli rice',
      'इमली चावल', 'tamarind rice', 'temple tamarind rice', 'kovil puliyodharai',
    ],
    group: 'South Indian rice',
    processing: 'whole',
    refined_carbs: true,
    // Per 200 g raw rice. Indian Healthy Recipes (A): 1 cup of short-grain rice (sona masuri, ponni), counted at USDA's
    // medium-grain cup (195 g), scaled ×1.026. Veg Recipes of India (B): 1 heaped cup of sona masuri weighed at 230 g,
    // scaled ×0.870. Tamarind: 4 tbsp, "a lemon sized ball" (A, USDA pulp 120 g a cup, 30 g) and B's own 50 g. Jaggery
    // 1 tbsp grated (A, 13.8 g) and 2 tsp powdered (B, 9.2 g), both at RECIPE-SPEC's packed 4.6 g a tsp. Peanuts 2–3 tbsp
    // (A, taken as 2½) and ¼ cup (B), USDA 146 g a cup. Chana dal and urad dal each ½–¾ tbsp in the tempering (A, taken
    // as ⅝) plus ¾ tbsp in the powder (A), and 1 tsp each in the tempering and 1 tsp each in the powder (B). Mustard
    // seed ½ + ½ tsp (A) and 1 tsp (B). Dried red chillies 1 + 2–3 (A, taken as 3½) and 4 + 2–3 (B, taken as 6½), 0.5 g
    // each. Coriander seed 1 tbsp (A) and 2 tsp (B), USDA 5 g a tbsp. Fenugreek seed ¼ tsp in both; peppercorns ¼ tsp
    // in both (USDA 2.9 g a tsp whole). Sesame seeds 1½ tbsp (A) and ½ tsp (B). A alone, each at half: ½ tbsp cumin
    // seed (USDA 6 g a tbsp), 2–3 tbsp dried coconut (copra, taken as 2½, at USDA's shredded desiccated coconut, 93 g a
    // cup, as tier 1 does) and 1–2 green chillies (taken as 1½). Turmeric: B ¼ + ¼ tsp; A stirs some in but gives no
    // amount, so it counts at half of B's. Salt: ½ tsp (A) and ¼–⅓ tsp (B, taken as the middle); each adds more to
    // taste, so sodium may read low. Left out: curry leaves and hing (both), and the extra tablespoon of oil A suggests
    // as an option in its method (not in its ingredients). A says some of its tamarind mix may be left over after the
    // rice is coated; no amount is given, so the whole mix is counted.
    batch: [
      ['rice_cooked', 200], ['tamarind', 37.12], ['jaggery', 11.08], ['peanuts', 27.57], ['chickpeas_raw', 12.44],
      ['urad_raw', 12.87], ['sesame', 7.58], ['coconut_dry', 7.45], ['coriander_powder', 4.13], ['cumin', 1.54],
      ['fenugreek_seed', 0.88], ['black_pepper', 0.69], ['mustard_seed', 1.9], ['red_chilli_dried', 2.31],
      ['green_chilli', 3.08], ['turmeric', 0.65], ['salt', 2.3],
    ],
    cook: { veg: 'veg_stirfry', legume: 'legume_fried' }, // dals and peanuts fried in the tempering or dry-roasted for the powder
    // Fat: 2–3 tbsp oil (A, taken as 2½: 34.0 g; 34.9 g per 200 g rice) and 1 tbsp sesame oil stirred into the rice plus
    // 3 tbsp for the tempering (B, 54.4 g; 47.3 g per 200 g rice); the mean, 41.1 g. Counted as sesame (gingelly) oil, the
    // fat B names (A names no kind). Heavy is ×2 (assumed; no restaurant figure was searched for).
    fat: { type: 'sesame_oil', g: 41.1, heavy_factor: 2 },
    yield: {
      factors: { green_chilli: 0.83 },
      water_g: 793,
      how: 'The rice is cooked on its own and folded into the tamarind mix, so it counts at USDA’s own cooked weight, as tier 2’s jeera rice (100 g raw to about 281 g by energy; Bognár 2002 gives long-grain polished rice stewed 2.94). The tamarind is soaked, squeezed out and boiled down with the jaggery to a thick paste: the soak water is taken to cook off, leaving the tamarind at its weighed pulp weight (assumed). Green chilli fried in the tempering keeps 83% (Bognár 2002, onion, transparent, roasted); nuts, dals, seeds, spices and salt keep theirs. The water (rice: 2 cups in A, 2½ cups in B; tamarind: ½–¾ cup in A, 2 cups in B; mean 793 g per 200 g rice) is either taken up by the rice, inside its cooked weight, or boiled off.',
    },
    servings: [
      katori(135, RICE_KATORI),
      { unit: 'plate', label: '1 plate', share: 230 / 3 / 200, source: 'Veg Recipes of India: 3 servings from 1 heaped cup (230 g) of rice' },
    ],
    estimated: 'Both recipes strain the tamarind and leave its strings, seeds and husk behind, which the build cannot take away, so fibre is a little high; the soak water is assumed to boil off to the pulp’s own weight.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Puliyogare recipe (tamarind rice)', url: 'https://www.indianhealthyrecipes.com/puliyogare-recipe/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Tamarind rice (puliyodharai recipe)', url: 'https://www.vegrecipesofindia.com/tamarind-rice-recipe/' },
      { cite: `${BOGNAR}: rice, long corn, polished, stewed; onion, transparent, roasted` },
    ],
  },

  {
    id: 'vangi-bath',
    name: 'Vangi bath',
    aliases: [
      'vangi bhath', 'vangibath', 'vangi baath', 'vaangi bath', 'vaangi baath', 'ವಾಂಗಿ ಬಾತ್', 'ವಾಂಗೀಬಾತ್',
      'kathirikai sadam', 'kathirikkai sadam', 'கத்திரிக்காய் சாதம்', 'vankaya annam', 'baingan chawal', 'baingan rice',
      'बैंगन चावल', 'वांगी बाथ', 'brinjal rice', 'eggplant rice', 'brinjal bath', 'vangi bhaat'],
    group: 'South Indian rice',
    processing: 'whole',
    refined_carbs: true,
    // Per 300 g raw rice. Indian Healthy Recipes (A): 2 cups of raw rice, basmati as she made it, at the site's 275 g
    // per 1½ cups (366.7 g), scaled ×0.818. Padhu's Kitchen (B): 1 cup of raw rice, "any variety", taken as sona masuri
    // at USDA's medium-grain 195 g a cup (rice kind assumed), scaled ×1.538. Brinjal: 250 g in both, weighed. A grinds
    // its powder in the recipe and stirs all of it in; B stirs in 2 tbsp of her own vangi bhath powder, whose page
    // yields 1 cup, so the dish takes ⅛ of every powder ingredient (by her stated yield). Chana dal: 1 tbsp in the
    // tempering and 1 tbsp in the powder (A); 2 tsp in the tempering and ⅛ of ¼ cup in the powder (B). Urad dal: ½ + ½
    // tbsp (A); 1 tsp in the tempering and ⅛ of 5 tsp in the powder (B). Coriander seed 2 tbsp (A) and ⅛ of ¼ cup (B),
    // USDA 5 g a tbsp. Dried red chillies 4–5 (A, taken as 4½) and ⅛ of 10 (B), 0.5 g each. Dried coconut 1 tbsp (A)
    // and ⅛ of ¼ cup desiccated (B), both at USDA's shredded desiccated coconut, 93 g a cup. Mustard seed ½ tsp (A) and
    // 1 tsp (B). Onion: 1 small (A, optional, 70 g) and 1 (B, a medium 110 g; piece size assumed). Lemon juice 1–2 tbsp
    // (A, taken as 1½) and 1 tbsp (B). A alone, each at half: ½ cup green peas (USDA raw 145 g a cup; A's first choice
    // over ¼ cup peanuts), 1 green chilli, ½ + 1 tsp cumin seed and ¼–½ tsp fenugreek seed (taken as ⅜). B alone, each
    // at half: 1–2 tbsp roasted peanuts (optional in B, but part of the dish; taken as 1½, USDA 146 g a cup), 1 tsp
    // jaggery powder (4.6 g a tsp, as packed jaggery) and a small gooseberry-sized ball of tamarind (10 g, assumed: a
    // third of the lemon-sized 30 g ball Indian Healthy Recipes weighs for puliyogare). Turmeric: B ¼ tsp; A sprinkles
    // some with no amount, so it counts at half of B's. Salt: ½–¾ tsp (A, taken as ⅝); B adds salt as needed, so A's
    // is used for both (sodium may read low). Left out: curry leaves and hing (both), the cloves and cinnamon in A's
    // powder and the cloves, cinnamon, cardamom, ¼ tsp peppercorns and 1 tsp poppy seed in B's (⅛ of B's powder is
    // under 0.5 g of these; USDA weighs the whole spices only ground), and B's coriander-leaf garnish. B stirs in the
    // "needed" cooked rice; no amount is held back, so its whole cup is counted.
    batch: [
      ['rice_cooked', 300], ['brinjal', 294.57], ['onion', 113.25], ['peas', 29.66], ['green_chilli', 1.64],
      ['chickpeas_raw', 21.44], ['urad_raw', 10.68], ['peanuts', 10.53], ['coriander_powder', 6.01],
      ['red_chilli_dried', 1.4], ['cumin', 1.29], ['mustard_seed', 1.95], ['fenugreek_seed', 0.57], ['turmeric', 0.58],
      ['coconut_dry', 4.61], ['tamarind', 7.69], ['jaggery', 3.54], ['lemon_juice', 21.09], ['salt', 3.07],
    ],
    cook: { veg: 'veg_stirfry', legume: 'legume_fried' }, // brinjal and onion fried in the pan; dals and peanuts fried or dry-roasted
    // Fat: 3 tbsp oil (A, 40.8 g; 33.4 g per 300 g rice) and 2½ tbsp oil (B, 34.0 g; 52.3 g per 300 g rice); the mean,
    // 42.8 g, as sunflower oil (neither names a kind; tier 4's "oil", assumed). Heavy is ×2 (assumed; no restaurant
    // figure was searched for).
    fat: { type: 'sunflower_oil', g: 42.8, heavy_factor: 2 },
    yield: {
      factors: { brinjal: 0.76, onion: 0.83, green_chilli: 0.83, peas: 0.92 },
      water_g: 0,
      how: 'The rice is cooked on its own and folded into the brinjal masala, so it counts at USDA’s own cooked weight, as tier 2’s jeera rice (100 g raw to about 281 g by energy). Brinjal cooked until tender keeps 76% (Bognár 2002, fruit vegetables stewed, as the built brinjal dishes use; its own egg-plant row is 0.80); onion and chilli fried first keep 83% (Bognár 2002, onion, transparent, roasted); peas keep 92% (Bognár 2002, green peas stewed); nuts, dals, coconut, spices, lemon and salt keep theirs. B’s tamarind is soaked in ⅓ cup hot water, squeezed out and cooked with the brinjal until its rawness goes: the water is taken to cook off, leaving the tamarind at its own weight (assumed, as for puliyogare). A’s splash of water for the brinjal is within the brinjal’s factor.',
    },
    servings: [
      katori(135, RICE_KATORI),
      { unit: 'plate', label: '1 plate', share: 366.7 / 4 / 300, source: 'Indian Healthy Recipes: 2 cups raw rice (366.7 g) for 4 servings' },
    ],
    estimated: 'B’s tamarind is strained, so fibre is a little high, and its ball of tamarind is weighed by assumption; only A measures its salt (B salts as needed), so sodium may read low.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Vangi bath recipe with homemade powder', url: 'https://www.indianhealthyrecipes.com/vangi-bath-recipe-brinjal-fried-rice-recipe/' },
      { cite: 'Padhu’s Kitchen (Padhu Sankar), Vangi bhath, Karnataka style brinjal rice', url: 'https://www.padhuskitchen.com/2017/12/vangi-bhath-karnataka-style-brinjal.html' },
      { cite: 'Padhu’s Kitchen, Vangi bhath powder (yields 1 cup)', url: 'https://www.padhuskitchen.com/2017/12/vangi-bhath-powder-karnataka-style.html' },
      IHR_RICE,
      { cite: 'Indian Healthy Recipes, Puliyogare: 4 tbsp tamarind for a lemon-sized ball', url: 'https://www.indianhealthyrecipes.com/puliyogare-recipe/' },
      { cite: `${BOGNAR}: rice, long corn, polished, stewed; fruit vegetables stewed; egg-plants, stew; onion, transparent, roasted; green peas stewed` },
    ],
  },

  {
    id: 'curd-rice',
    name: 'Curd rice',
    aliases: [
      'thayir sadam', 'thayir saadam', 'thayir sadham', 'thayir satham', 'தயிர் சாதம்', 'mosaru anna', 'mosaranna',
      'ಮೊಸರನ್ನ', 'ಮೊಸರು ಅನ್ನ', 'daddojanam', 'perugu annam', 'దద్దోజనం', 'perugannam', 'thairu sadam', 'dahi chawal',
      'dahi bhaat', 'dahi bhat', 'दही चावल', 'दही भात', 'yogurt rice', 'curd rice south indian', 'temple curd rice', 'dahi rice'],
    group: 'South Indian rice',
    processing: 'whole',
    refined_carbs: true,
    // Per 100 g raw rice. Veg Recipes of India (A) weighs its ½ cup of short- to medium-grain rice at 100 g and its 1 cup
    // of curd at 250 g, so it is not scaled. Indian Healthy Recipes (B): ½ cup of rice, counted at USDA's medium-grain
    // cup (195 g a cup, 97.5 g; rice type assumed), scaled ×1.026. Curd: A's own 250 g and 1–1½ cups (B, taken as 1¼,
    // 245 g a cup). Green chilli 1 in both (optional in B). Ginger 1 tsp chopped (A) and ½ tsp minced (B), USDA 2 g a
    // tsp. Coriander leaves stirred in: 1 tbsp (A) and 1 tsp (B, optional), USDA ¼ cup = 4 g. Mustard seed ½ tsp in both.
    // Urad dal ½ tsp (A, optional) and ¾–1 tsp (B, taken as ⅞). A alone, at half: ¼ cup milk (optional, but part of
    // A's dish). B alone, each at half: 2 tbsp grated carrot (USDA 110 g a cup), 2 tbsp grated cucumber (USDA ½ cup
    // slices = 52 g, its only cup measure), ½ tsp cumin seed, ¾–1 tsp chana dal (⅞), 1 dried red chilli and 6–8 roasted
    // cashews fried in the tempering (taken as 7, 1.5 g a nut). Salt: A gives no amount, so B's ½ tsp, cooked with the
    // rice, is used for both. Left out: curry leaves and hing (both), and the toppings both name for serving (A's second
    // tablespoon of coriander leaves and 1–2 tbsp pomegranate arils or grapes; B's pomegranate seeds).
    batch: [
      ['rice_cooked', 100], ['yogurt', 282.05], ['milk', 30.5], ['carrot', 7.05], ['cucumber', 6.67],
      ['green_chilli', 4.05], ['ginger', 1.51], ['coriander_leaves', 0.54], ['urad_raw', 3.01], ['chickpeas_raw', 1.87],
      ['cashews', 5.39, 'nuts_roasted'], ['red_chilli_dried', 0.26], ['mustard_seed', 1.01], ['cumin', 0.54], ['salt', 3.08],
    ],
    // The curd, milk, carrot and cucumber are stirred in cold, and A's ginger and chilli go in raw too (B fries its own
    // in the tempering), so the vegetables and dairy keep their raw values; the dals fry in the tempering.
    cook: { veg: 'none', dairy: 'none', legume: 'legume_fried' },
    // Fat: the tempering, 1 tbsp sesame (gingelly) oil (A, 13.6 g) and 1 tsp oil (B, 4.5 g; 4.6 g per 100 g rice); the
    // mean, 9.1 g, counted as sesame oil, the fat A names (B names no kind). Heavy is ×2 (assumed; no restaurant
    // figure was searched for).
    fat: { type: 'sesame_oil', g: 9.1, heavy_factor: 2 },
    yield: {
      water_g: 360,
      loss_pct: 2.85,
      how: 'The rice is pressure cooked much softer than everyday rice, in 1½ cups of water to ½ cup of rice in both recipes (360 g per 100 g rice), until mushy, and mashed: far more water than USDA’s cooked rice holds, so the water counts. The rice pot (100 g rice and 360 g water) loses 5% as steam (assumed: pressure cooked with the lid on, as tier 1’s vaghareli khichdi), 23 g, which is 2.85% of everything plus the water; the curd, milk, vegetables and tempering are stirred in after and keep their weight.',
    },
    servings: [
      katori(165, 'mashed rice in curd, about 0.83 g/ml as tier 1’s vaghareli khichdi (between USDA cooked rice, 158 g per cup, and cooked oats, 234 g per cup; assumed)'),
      { unit: 'serving', label: '1 serving', share: 1 / 3, source: 'Veg Recipes of India: 3 servings from 100 g of rice' },
    ],
    estimated: 'The cooked weight counts all the rice’s cooking water less an assumed 5% steam loss: softer or drier rice moves the kcal per 100 g, which sits below everyday rice because of that water and the curd.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Curd rice recipe (thayir sadam, daddojanam)', url: 'https://www.vegrecipesofindia.com/curd-rice/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Curd rice recipe', url: 'https://www.indianhealthyrecipes.com/curd-rice-recipe/' },
    ],
  },

  {
    id: 'bisi-bele-bath',
    name: 'Bisi bele bath',
    aliases: [
      'bisibelebath', 'bisi bele bhath', 'bisibele bath', 'bisibela bath', 'bisi bela bath',
      'bisi bele baath', 'bisibelabath', 'ಬಿಸಿ ಬೇಳೆ ಬಾತ್', 'ಬಿಸಿಬೇಳೆಬಾತ್', 'बिसी बेले भात', 'बिसिबेले बाथ', 'hot lentil rice',
    ],
    group: 'South Indian rice',
    processing: 'whole',
    refined_carbs: false, // white rice is 47% of the carbohydrate and the jaggery 1.4% (USDA raw carbohydrate by difference, computed from the batch): under half, so false, though near the line; dal, vegetables and tamarind carry the rest
    // Per 150 g raw rice. Indian Healthy Recipes (A): ¾ cup of short-grain rice (the recipe names short-grain; ponni
    // is fine, it says), counted at USDA's medium-grain cup (195 g; 146.3 g), scaled ×1.026. Subbu's Kitchen (B): 1 cup
    // of raw rice in its own 250 ml cup (203.1 g at the same USDA weight), scaled ×0.738; B's other cups are taken as
    // 250 ml too. Toor dal ½ cup in both (USDA raw pigeon peas 205 g a cup). Both grind their own spice powder and stir
    // all of it in: coriander seed 1½ tbsp in both (USDA 5 g a tbsp); chana dal 1 tsp (A) and 1 tbsp (B); dried red
    // chillies 4 + 1 in the tempering (A) and 12 Kashmiri (B), 0.5 g each; fenugreek seed 2 pinches (A, 0.4 g each) and
    // ¼ tsp (B); cumin seed 1 tsp (A) and ½ + 1 tsp (B); dried coconut 1 tbsp in both (USDA shredded desiccated 93 g a
    // cup). Tamarind: 3 tbsp, "a small lemon sized ball" (A, USDA pulp 120 g a cup) and "1 lemon size" (B, taken as 4 tbsp,
    // 30 g, the lemon-sized ball of Indian Healthy Recipes' puliyogare). Vegetables: carrot ½ cup diced (A, USDA
    // chopped 128 g a cup) and 1 (B, USDA medium 61 g); peas ¼ cup in both (USDA 145 g a cup); French beans 5 (A) and
    // 10 (B), USDA 55 g per 10 beans; capsicum ¼ cup cubed (A, optional, USDA chopped 149 g a cup) and 1 (B, USDA medium
    // 119 g); shallots 8 "or 1 medium onion" (A, optional, weighed as its onion, 110 g; assumed) and 1 cup (B, USDA chopped
    // shallot 10 g a tbsp, so a cup of whole small onions counts at the chopped weight; assumed), counted as shallots. Cashews 10 (A, 1.5 g a nut) and 2 tbsp (B, USDA 8.6 g a tbsp). Mustard
    // seed ½ tsp (A) and 1 tsp (B). A alone, each at half: 1 tsp urad dal in the powder and 1½ tsp jaggery (packed,
    // 4.6 g a tsp). B alone, each at half: 1 drumstick (USDA pod 11 g), 1 potato (125 g, Indian Healthy Recipes' medium
    // potato; piece size assumed), ½ tsp fennel seed, ½ tsp peppercorns (USDA 2.9 g a tsp whole) and ¼ tsp turmeric.
    // Salt ½ tsp (A) and 2 tsp (B). Left out: curry leaves and hing (both), marathi moggu (A, optional), the cinnamon,
    // cloves and cardamom ground into both powders (USDA weighs them only ground; under about 1 g each), B's coriander
    // leaves on top, and the extra ghee A spoons on before serving (no amount). B says to add the cooked rice and dal
    // only until the dish is semi-solid; no amount is held back, so all of it is counted.
    batch: [
      ['rice_cooked', 150], ['tuvar_dal', 91.99], ['shallots', 117.95], ['carrot', 55.34], ['bell_pepper', 63.04],
      ['potato', 46.15, 'potato_boiled'], ['green_beans', 34.41], ['peas', 32.53], ['drumstick', 4.06],
      ['tamarind', 22.62], ['jaggery', 3.54], ['chickpeas_raw', 6.75], ['urad_raw', 2.21], ['coriander_powder', 6.62],
      ['red_chilli_dried', 3.5], ['fenugreek_seed', 0.75], ['cumin', 2.24], ['fennel_seed', 0.37], ['black_pepper', 0.54],
      ['coconut_dry', 5.13], ['turmeric', 0.28], ['cashews', 14.04, 'nuts_roasted'], ['mustard_seed', 1.25], ['salt', 5.97],
      // B's vegetable-sauté oil, kept in the base as the second fat (see the fat note below)
      ['oil_in_base_sunflower', 10.04],
    ],
    cook: { veg: 'veg_boiled', legume: 'legume_boiled' }, // everything simmers together; the water is eaten
    // Fat: ghee, the dish's own fat. A cooks the vegetables in 1 tsp ghee and tempers with 1–2 tbsp "ghee or oil" (taken
    // as 1½ tbsp of ghee, its first choice): 23.5 g, 24.1 g per 150 g rice. B tempers with 2 tbsp ghee (25.6 g; 18.9 g per
    // 150 g rice). The mean, 21.5 g, is the oil level. B also sautés its vegetables in 2 tbsp oil (27.2 g, a little more
    // than its ghee): ghee is the fat this dish is known by and A's only fat, so B's oil is kept as the second fat in the
    // base (RECIPE-SPEC "two cooking fats"), as sunflower oil (tier 4's "oil"; assumed), at half since only B uses it.
    // Heavy is ×2 (assumed; no restaurant figure was searched for; A's own extra ghee at the table points the same way).
    fat: { type: 'ghee', g: 21.5, heavy_factor: 2 },
    yield: {
      water_g: 1198,
      loss_pct: 10,
      how: 'Rice and dal are pressure cooked soft, mashed and simmered with the vegetables, tamarind water and powder to a loose porridge, so everything plus the water counts: A 1¾ cups for the rice, 1 cup for the dal, ½ cup for the tamarind, 1 cup for the vegetables and ¾–1¼ cups to thin it (taken as 1), 1292 g per 150 g rice; B 4½ cups for rice and dal and 1 cup for the vegetables (250 ml cups) plus A’s ½ cup for its unmeasured tamarind water, 1104 g per 150 g rice; mean 1198 g. Less 10% boiled off (assumed, as the first ten’s short open simmer after pressure cooking). How thick each cook leaves it moves this most: the yield, and so the kcal per 100 g, rests on this water assumption.',
    },
    servings: [
      katori(165, 'a thick rice-and-dal porridge, about 0.83 g/ml as tier 1’s vaghareli khichdi (assumed)'),
      { unit: 'plate', label: '1 plate', share: 1 / 4, source: 'Indian Healthy Recipes: 4 servings from ¾ cup (146 g) of rice' },
    ],
    estimated: 'The cooked weight rests on the water both recipes add, less an assumed 10% boil-off: a thicker pot is denser in everything. The tamarind is strained, so fibre is a little high. Small onions are counted as USDA shallots.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Bisi bele bath recipe', url: 'https://www.indianhealthyrecipes.com/bisi-bele-bath/' },
      { cite: 'Subbu’s Kitchen, Bisi bele bath recipe (Karnataka style bisibelebath)', url: 'https://www.subbuskitchen.com/bisibela-bath-sambar-rice/' },
      { cite: 'Indian Healthy Recipes, Puliyogare: 4 tbsp tamarind for a lemon-sized ball', url: 'https://www.indianhealthyrecipes.com/puliyogare-recipe/' },
    ],
  },
];
