// Tier 2, Hindi-belt North Indian: rice (jeera rice, matar pulao, tehri) and breakfast, chaat and snacks (Indori poha,
// bhutte ka kees, moong dal chilla, namkeen daliya, dahi chura, chana chaat). Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier2/rice-breakfast.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g a tablespoon and 4.5 g a teaspoon, ghee 12.8 g a tablespoon, salt 6 g a teaspoon, sugar 4.2 g a
// teaspoon, turmeric 3.0 g, chilli powder and coriander powder 1.8 g, cumin 2.1 g and mustard seed 2.0 g a teaspoon, an
// Indian green chilli about 4 g, a garlic clove 3 g, the juice of one lemon 47 g, milk 244 g and yogurt 245 g a cup,
// cups of 240 ml); any other measure names its USDA food or label. Ginger-garlic paste is split half ginger (USDA 2 g a
// tsp) and half garlic (USDA 2.8 g a tsp) by volume (assumed, as tier 1 does). Ground cumin is counted as cumin seed and
// a dried red chilli as 0.5 g of chilli powder (assumed, as tier 1 does). Whole spices that are not eaten (bay leaf,
// cardamom, cloves, cinnamon stick, star anise, mace, peppercorns), hing, curry leaves, ajwain, amchur, chaat masala,
// kewra water and jeeravan masala are left out (under about 1 g a batch, or no USDA entry) and named in each dish's
// notes. "Oil" with no kind is refined sunflower oil (tier 2; assumed). When a recipe offers two fats ("oil or ghee"),
// its first-named fat is weighed; when the two recipes name different fats, the dish takes one and the comment says
// which.
//
// Rice: basmati is counted as USDA's white long-grain rice, raw grams turned into USDA's own cooked rice by the build
// (`rice_cooked`), as tier 1's bhaat and vegetable pulav do. A level cup of raw rice is 185 g (USDA SR Legacy 169756)
// unless the recipe's site weighs its own cup.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

const BOGNAR = 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03)';

export const NEW_INGREDIENTS = {
  // White chickpeas (kabuli chana, chole) for chana chaat. USDA's only cooked chickpea is this one, the same food
  // ingredients.mjs maps `kala_chana` to (its description names garbanzo and Bengal gram together); a separate key keeps
  // the white-chickpea dishes named for what they use. The batch gives dry grams and the build converts them (cookedOf).
  kabuli_chana: { fdc: 173757, water: 60.2, cookedOf: 173756, rf: 'none' }, // Chickpeas (garbanzo beans, bengal gram), mature seeds, cooked, boiled, without salt
};

export const DISHES = [
  {
    id: 'jeera-rice',
    name: 'Jeera rice',
    aliases: [
      'jeera rice', 'jira rice', 'zeera rice', 'jeera chawal', 'jeera wale chawal', 'jeere wale chawal', 'jeera pulao',
      'jeera pulav', 'जीरा राइस', 'जीरा चावल', 'जीरे वाले चावल', 'जीरा पुलाव', 'cumin rice', 'cumin pulao',
    ],
    group: 'Rice',
    processing: 'whole',
    refined_carbs: true,
    // Per 200 g raw basmati rice. Veg Recipes of India (A): 1 level cup, 185 g (USDA; the same site's matar pulao weighs a
    // heaped cup at 200 g, so its level cup is taken at USDA's weight), scaled ×1.081. Indian Healthy Recipes (B): 1½ cups,
    // weighed at 275 g by the same site's peas pulao (same aged basmati), scaled ×0.727. Cumin seed 2 tsp in both. B alone
    // has 1 green chilli, slit and cooked in (optional, but part of the dish), at half. Salt: A says "as required", so B's
    // ½–¾ tsp (taken as ⅝, 3.75 g; 2.73 g per 200 g rice) is used for both. Left out: A's 1–2 tbsp coriander leaves on
    // top (optional garnish) and the whole spices both temper and leave in the pot (A: cinnamon, black and green cardamom,
    // bay leaf, cloves, peppercorns, mace, star anise; B: bay leaf, green cardamom, cinnamon, cloves, mace).
    batch: [['rice_cooked', 200], ['cumin', 3.8], ['green_chilli', 1.45], ['salt', 2.73]],
    cook: { veg: 'veg_boiled' }, // the chilli cooks in the rice water, which the rice takes up
    // Fat: 2 tbsp in both. A names oil first ("oil or ghee", 27.2 g; 29.4 g per 200 g rice), B ghee first ("ghee or oil or
    // butter", 25.6 g; 18.6 g per 200 g rice); the mean, 24.0 g. Counted as ghee, which both recipes allow (the dish takes
    // B's first choice). Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'ghee', g: 24, heavy_factor: 2 },
    yield: {
      factor: 1,
      of: ['rice_cooked'],
      water_g: 445,
      how: 'The rice counts at USDA’s own cooked weight, as tier 1’s bhaat does (100 g raw to about 281 g by energy; Bognár 2002 gives long-grain polished rice stewed 2.94). The water (1½–2 cups for 1 cup of soaked rice in A, taken as 1¾; 2½ cups to pressure cook 1½ cups in B; mean 445 g per 200 g rice) is what the rice takes up, inside that cooked weight; cumin, chilli and salt keep their weight.',
    },
    servings: [
      katori(135, 'a pulao, about 0.67 g/ml as USDA cooked rice (158 g per cup), as tier 1’s vegetable pulav'),
      { unit: 'plate', label: '1 plate', share: 185 / 3 / 200, source: 'Veg Recipes of India: 3 servings from 1 cup (185 g) of rice' },
    ],
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Jeera rice recipe (restaurant jeera pulao)', url: 'https://www.vegrecipesofindia.com/jeera-rice-recipe-cumin-rice/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Jeera rice recipe', url: 'https://www.indianhealthyrecipes.com/jeera-rice-recipe/' },
      { cite: 'Indian Healthy Recipes, Peas pulao: 1½ cups aged basmati weighed at 275 g (the cup of rice)', url: 'https://www.indianhealthyrecipes.com/peas-pulao-recipe-matar-pulao/' },
      { cite: `${BOGNAR}: rice, long corn, polished, stewed` },
    ],
  },

  {
    id: 'matar-pulao',
    name: 'Matar pulao',
    aliases: [
      'matar pulao', 'mattar pulao', 'mutter pulao', 'matar pulav', 'matar ka pulao', 'matar wale chawal', 'matar chawal',
      'मटर पुलाव', 'मटर का पुलाव', 'मटर वाले चावल', 'मटर चावल', 'peas pulao', 'pea pulao', 'peas pulav', 'green peas pulao',
      'green pea pulao', 'peas rice', 'green peas rice',
    ],
    group: 'Rice',
    processing: 'whole',
    refined_carbs: true,
    // Per 200 g raw basmati rice. Veg Recipes of India (A) weighs its heaped cup of rice at 200 g, so it is not scaled;
    // Indian Healthy Recipes (B) weighs 1½ cups at 275 g, scaled ×0.727. Peas: ¾ cup (A, USDA raw peas 145 g a cup,
    // 108.8 g) and B's own 160 g (116.4 g scaled). Onion: ½ cup sliced (A, USDA 115 g a cup, 57.5 g) and B's own 100 g
    // (72.7 g scaled; optional in B, but part of the dish). Cumin seed 1 tsp in both. B alone, each at half: 1–2 green
    // chillies (taken as 1.5, 4 g each), 1 tbsp ginger-garlic paste (split), and ¼ cup mint leaves (USDA spearmint 2 tbsp
    // = 11.4 g, so 22.8 g). Salt: A says "as required", so B's ¾ tsp (4.5 g; 3.27 g per 200 g rice) is used for both.
    // Left out: B's 10 cashews (optional; USDA gives no weight per nut), and the whole spices both leave in the pot (A:
    // cinnamon, black and green cardamom, cloves, mace, bay leaf; B: green cardamom, cloves, bay leaf, cinnamon, star
    // anise, mace).
    batch: [
      ['rice_cooked', 200], ['peas', 112.56], ['onion', 65.12], ['green_chilli', 2.18], ['ginger', 1.09],
      ['garlic', 1.53], ['mint', 8.29], ['cumin', 1.82], ['salt', 3.27],
    ],
    cook: { veg: 'veg_boiled' }, // the peas and aromatics cook in the rice water, which the rice takes up
    // Fat: A 3 tbsp, its first-named fat oil (40.8 g); B 2 tbsp (30 ml) ghee, its first choice (25.6 g; 18.6 g per 200 g
    // rice); the mean, 29.7 g. Counted as ghee, which both recipes allow (as jeera rice). Heavy is ×2 (assumed: no
    // published restaurant figure found).
    fat: { type: 'ghee', g: 29.7, heavy_factor: 2 },
    yield: {
      factors: { peas: 0.92, onion: 0.83, green_chilli: 0.83, ginger: 0.83, garlic: 0.83 },
      water_g: 428,
      how: 'The rice counts at USDA’s own cooked weight, as tier 1’s vegetable pulav (100 g raw to about 281 g; Bognár 2002 gives long-grain polished rice stewed 2.94). Green peas keep 92% (Bognár 2002, green peas stewed); the onion and aromatics, sautéed first, keep 83% (Bognár 2002, onion, transparent, roasted), as tier 1’s vegetable pulav; mint, cumin and salt keep theirs. The water (1¾ cups in A for the pressure cooker; 2½ cups in B for a stovetop pressure cooker, ×0.727; mean 428 g) is what the rice takes up, inside USDA’s cooked weight.',
    },
    servings: [
      katori(135, 'a pulao, about 0.67 g/ml as USDA cooked rice (158 g per cup), as tier 1’s vegetable pulav'),
      { unit: 'plate', label: '1 plate', share: 1 / 3, source: 'Veg Recipes of India: 3 servings from 200 g of rice' },
    ],
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Peas pulao recipe (matar pulao)', url: 'https://www.vegrecipesofindia.com/matar-pulao-peas-pulao-recipe/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Peas pulao (matar pulao recipe)', url: 'https://www.indianhealthyrecipes.com/peas-pulao-recipe-matar-pulao/' },
      { cite: `${BOGNAR}: rice, long corn, polished, stewed; green peas stewed; onion, transparent, roasted` },
    ],
  },

  {
    id: 'tehri',
    name: 'Tehri',
    aliases: [
      'tehri', 'tahri', 'tahari', 'tehari', 'taheri', 'tahiri', 'veg tehri', 'vegetable tehri', 'veg tahari',
      'vegetable tahari', 'aloo matar tehri', 'tehri chawal', 'तहरी', 'तेहरी', 'तहारी', 'तहिरी', 'वेज तहरी', 'आलू मटर तहरी',
      'up tehri', 'lucknowi tehri', 'up spiced vegetable rice', 'up style vegetable rice', 'spiced vegetable rice',
    ],
    group: 'Rice',
    processing: 'whole',
    refined_carbs: true,
    // Per 200 g raw basmati rice. Cook with Manali (B, UP style) weighs 1 cup at 200 g, so it is not scaled; Veg Recipes
    // of India (A) weighs 1½ cups at 300 g, scaled ×⅔. Potato: A's 200–210 g chopped (the middle, 205 g) and B's 1
    // medium at 180–200 g (190 g); neither says peeled, so both are taken as weighed. Onion: A's 175 g sliced and B's 1 cup
    // chopped (USDA 160 g a cup). Peas ½ cup in both (USDA 145 g a cup). Garlic: in A's 1 tbsp ginger-garlic paste
    // (split) and B's 3–4 cloves (3.5, 3 g each). Green chillies 3 (A) and 1 (B). Turmeric ½ tsp in both. Chilli: A's
    // 1 tsp chilli powder and B's 2 dried red chillies (1 g). A alone, each at half: cauliflower 205 g (the middle of
    // 200–210 g), carrot 115 g, French beans 50 g and tomato 155 g (all weighed), the ginger of its paste, 1 tbsp
    // chopped mint (USDA spearmint 2 tbsp = 11.4 g), 3 tbsp coriander leaves (USDA ¼ cup = 4 g), 1 tsp coriander powder
    // and ½ tbsp lemon juice (USDA 244 g a cup). B alone: ½ tsp cumin seed, at half. Salt: A says "as required", so B's
    // ¾ tsp (4.5 g) is used for both. Left out: A's kewra water (optional, no USDA entry), B's hing, the cilantro B
    // puts on top (no amount) and both recipes' whole spices (bay leaf, green and black cardamom, cloves, cinnamon; B also
    // mace and peppercorns).
    batch: [
      ['rice_cooked', 200], ['potato', 163.33, 'potato_boiled'], ['cauliflower', 68.33], ['carrot', 38.33],
      ['green_beans', 16.67], ['peas', 60.42], ['onion', 138.33], ['tomato', 51.67, 'tomato_boiled'], ['ginger', 1],
      ['garlic', 6.65], ['green_chilli', 6], ['mint', 1.9], ['coriander_leaves', 1], ['chilli_powder', 1.1],
      ['coriander_powder', 0.6], ['turmeric', 1.25], ['cumin', 0.53], ['lemon_juice', 2.54], ['salt', 4.5],
    ],
    cook: { veg: 'veg_boiled' }, // the vegetables cook in the rice water, which the rice takes up
    // Fat: 3 tbsp ghee (A, 38.4 g; 25.6 g per 200 g rice) and 1½ tbsp mustard oil "or any oil" (B, 20.4 g); the mean,
    // 23.0 g. Counted as ghee: A names only ghee, while B allows any oil. Heavy is ×2 (assumed: no published restaurant
    // figure found).
    fat: { type: 'ghee', g: 23, heavy_factor: 2 },
    yield: {
      factors: {
        potato: 1.0, cauliflower: 0.92, carrot: 0.96, green_beans: 0.93, peas: 0.92, onion: 0.83, garlic: 0.83, ginger: 0.83,
        green_chilli: 0.83, tomato: 0.76,
      },
      water_g: 400,
      how: 'The rice counts at USDA’s own cooked weight, as tier 1’s vegetable pulav (100 g raw to about 281 g). Raw potato cubes cooked in the rice water keep their weight (Bognár 2002, potato without peel boiled, 1.00); cauliflower 0.92, carrot 0.96, French beans 0.93 and green peas 0.92 (Bognár 2002, each stewed, as tier 1’s vegetable pulav); onion and aromatics, sautéed first, 0.83 (Bognár 2002, onion, transparent, roasted); tomato 0.76 (Bognár 2002, fruit vegetables stewed); herbs, spices, lemon and salt keep theirs. The water (2½–3 cups in A, taken as 2¾, ×⅔; 1½ cups in B; mean 400 g) is what the rice takes up, inside USDA’s cooked weight.',
    },
    servings: [
      katori(135, 'a pulao, about 0.67 g/ml as USDA cooked rice (158 g per cup), as tier 1’s vegetable pulav'),
      { unit: 'plate', label: '1 plate', share: 1 / 3, source: 'Cook with Manali: 3 servings from 200 g of rice' },
    ],
    sources: [
      { cite: 'Cook with Manali, Tehri recipe (tahri, UP style vegetable rice)', url: 'https://www.cookwithmanali.com/aloo-matar-tehri/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Tehri recipe (tahari)', url: 'https://www.vegrecipesofindia.com/vegetable-tahiri-recipe-tehri-recipe/' },
      { cite: `${BOGNAR}: rice, long corn, polished, stewed; potato without peel, boiled; cauliflower, carrot, green beans and green peas, stewed; onion, transparent, roasted; fruit vegetables stewed` },
    ],
  },

  {
    id: 'indori-poha',
    name: 'Indori poha',
    aliases: [
      'indori poha', 'indore poha', 'indori pohe', 'indori poha sev', 'indori poha with sev', 'indore wala poha',
      'malwa poha', 'इंदौरी पोहा', 'इन्दौरी पोहा', 'इंदौर पोहा', 'इंदौरी पोहे', 'steamed poha', 'indore style poha',
      'indore steamed poha',
    ],
    group: 'Breakfast, chaat and snacks',
    processing: 'processed', // topped with bought sev and boondi
    refined_carbs: true, // poha is flattened white rice; sugar
    // Per 2 cups thick poha: both recipes use 2 cups, so neither is scaled. A cup of thick poha is 120 g by the label of
    // Deep Foods (Bansi) thick poha, USDA branded FDC 2265565 (30 g per ¼ cup), as tier 1's batata poha: 240 g.
    // Veg Recipes of India (A) tempers mustard and fennel seed and green chilli, steams the poha covered, and tops it with
    // raw onion; Kunal Kapur (B) tempers peanuts, mustard, cumin and fennel seed, cooks the onion in the tempering, then
    // steams the poha with ½ cup water. Turmeric ¼ tsp (A) and ¾ + ½ tsp (B). Sugar 2–3 tsp (A, taken as 2½) and 2 + 1 tsp
    // (B, marked optional but part of the dish). Mustard seed 1 tsp (A) and 2 tsp (B); fennel seed 1 tsp (A) and 2 tsp (B),
    // USDA 2 g a tsp. Green chilli 1 in both. Onion: ¼–⅓ cup chopped, raw on top (A, the middle, USDA 160 g a cup: 46.7 g)
    // and ½ cup chopped, cooked (B, 80 g); each counted at half in its own way. Coriander leaves ¼ cup (A, USDA 4 g); B's
    // "handful" takes A's amount. Lemon: B squeezes ½ lemon into the pan (23.5 g), at half; A's unmeasured squeeze on
    // the plate is a serving touch and is not counted (as for bhutte ka kees). Sev, on top in both: ¼ cup (A) and ½ cup Ratlami sev (B), at 55 g a cup, the mean of two Haldiram's
    // plain bhujia labels (USDA branded FDC 484246, 35 g a cup; 904996, 50 g per ⅔ cup), as tier 1's dabeli; Ratlami and
    // Indori sev are a thicker besan noodle, so the cup weight is assumed the same. B alone: ¼ cup raw peanuts fried in
    // the tempering (USDA 146 g a cup) and 2 tsp cumin seed, at half. A alone: ¼ cup masala boondi on top (nukti; A says
    // it may be left out if unavailable, but it is part of the dish), counted as plain salted boondi at Haldiram's boondi
    // label weight (USDA branded FDC 510972, 1 cup = 35 g), at half. Salt: A says "as required"; B measures ½ tsp
    // (3 g) and adds more "to taste", so 3 g is used for both (the sev and boondi bring more). Left out: the jeeravan
    // masala sprinkled on top (under 1 g a plate; B's batch recipe for it is not counted), hing and curry leaves, A's
    // pomegranate (optional), and B's garnish of pomegranate, roasted peanuts and coriander ("handful", for serving).
    batch: [
      ['poha', 240], ['turmeric', 2.25], ['sugar', 11.55], ['salt', 3], ['mustard_seed', 3], ['fennel_seed', 3],
      ['cumin', 2.1], ['green_chilli', 4], ['onion', 40], ['onion', 23.33, 'none'], ['peanuts', 18.25],
      ['coriander_leaves', 4], ['lemon_juice', 11.75], ['sev', 20.63], ['boondi_plain', 4.38],
    ],
    cook: { grain: 'flour_boiled', veg: 'veg_stirfry', legume: 'nuts_roasted' },
    // Oil: 2 tbsp (A, 27.2 g) and 4 tbsp (B, 54.4 g) per 240 g poha; the mean, 40.8 g. No kind named, so sunflower oil
    // (tier 2). Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 40.8, heavy_factor: 2 },
    yield: {
      water_g: 300,
      loss_pct: 5,
      how: 'Assumed, as tier 1’s batata poha: no published yield or moisture for cooked poha was found. The rinsed poha is taken to take up its own weight of water (240 g), plus B’s ½ cup of water for steaming, at half (60 g); 5% of the pot is taken to steam off in the covered pan.',
    },
    servings: [
      { unit: 'plate', label: '1 plate', share: 1 / 3, source: 'Veg Recipes of India: 3 servings from 2 cups poha' },
      { unit: 'plate', label: '1 small plate', share: 1 / 4, source: 'Kunal Kapur: 4 servings from 2 cups poha' },
      katori(110, 'about 0.55 g/ml, judged as tier 1’s batata poha: USDA cooked rice is 158 g a cup (0.67 g/ml); poha flakes and the crisp toppings pack more loosely'),
    ],
    estimated: 'The water the poha takes up is assumed (its own weight), as for batata poha: no lab figure for cooked poha was found. The sev and boondi are counted from plain bhujia and plain boondi labels; the jeeravan masala on top is not counted.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Indori poha (Indore street food)', url: 'https://www.vegrecipesofindia.com/indori-poha-recipe/' },
      { cite: 'Chef Kunal Kapur, Indori poha', url: 'https://www.chefkunalkapur.com/recipe/indori-poha/' },
      { cite: 'USDA branded FDC 2265565, Deep Foods (Bansi) thick poha: ¼ cup = 30 g (the cup of poha)' },
      { cite: 'USDA branded FDC 484246 and 904996, Haldiram’s plain bhujia: 35 g a cup and 50 g per ⅔ cup (the cup of sev)' },
      { cite: 'USDA branded FDC 510972, Haldiram’s boondi masala: 1 cup = 35 g (the cup of boondi)' },
    ],
  },

  {
    id: 'bhutte-ka-kees',
    name: 'Bhutte ka kees',
    aliases: [
      'bhutte ka kees', 'bhutte ka khees', 'bhutte ki kees', 'bhutte ka kis', 'bhutta kees', 'bhutta ka kees',
      'makai ka kees', 'makki ka kees', 'indori bhutte ka kees', 'भुट्टे का कीस', 'भुट्टे की कीस', 'भुट्टा कीस',
      'मक्के का कीस', 'मक्की का कीस', 'corn kees', 'indori grated corn', 'indori corn kees', 'grated corn kees',
      'grated sweet corn snack',
    ],
    group: 'Breakfast, chaat and snacks',
    processing: 'whole',
    refined_carbs: false,
    // Per 400 g sweet corn kernels. Veg Recipes of India (A): 3 medium-to-large cobs, grated, counted at 122.5 g of kernels
    // each, the middle of USDA's medium (102 g) and large (143 g) ear yields (piece size assumed): 367.5 g, scaled ×1.088.
    // Kunal Kapur (B, his "Bhutte ka kees | Chatpata corn khees" page; his second page, "Bhutte ka khees", is the same
    // author and not used): 4 cups of niblets ground coarse (USDA 145 g a cup, 580 g), scaled ×0.690. Milk: ½ cup (A) and
    // 1½ cups "milk or water" (B; milk is the dish's liquid in both, so counted as milk). Mustard seed ¼ tsp (A) and 2 tsp
    // (B); cumin seed ½ tsp (A) and 2 tsp (B); chopped ginger 1 tsp (A) and 2 tsp (B), USDA 2 g a tsp; green chilli 1 in
    // both; turmeric ¼ tsp (A) and ½ tsp (B); chilli powder ¼ tsp Kashmiri (A, optional but part of the dish) and 1 tsp
    // (B). A alone: ¼ tsp coriander powder (optional), at half. B alone: ½ lemon squeezed in at the end (23.5 g), at half.
    // Salt: A says "as required" and B "to taste", so about 1% of the cooked weight, 5.7 g (salt assumed). Left out: hing
    // (both), B's curry leaves and pinch of sugar (optional), and the garnish both put on top: grated coconut (some, A;
    // ¼ cup, B), coriander leaves and, in A, lemon juice.
    batch: [
      ['corn', 400], ['milk', 192.6], ['mustard_seed', 1.65], ['cumin', 2.02], ['ginger', 2.47], ['green_chilli', 3.56],
      ['turmeric', 0.93], ['chilli_powder', 0.87], ['coriander_powder', 0.25], ['lemon_juice', 8.11], ['salt', 5.7],
    ],
    cook: { veg: 'veg_boiled', dairy: 'milk_heated' }, // simmered in the milk, which is eaten
    // Fat: 1 tbsp oil (A, 13.6 g; 14.8 g per 400 g corn) and 3 tbsp ghee (B, 38.4 g; 26.5 g per 400 g corn); the mean,
    // 20.6 g. The two differ: the dish takes B's ghee and counts A's grams as ghee (the energy per gram is about the
    // same). Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'ghee', g: 20.6, heavy_factor: 2 },
    yield: {
      water_g: 0,
      loss_pct: 10,
      how: 'Assumed: everything (the milk is an ingredient, no water is added) less 10% boiled off in the simmer, the first ten dishes’ figure for a short simmer. A simmers 10–11 minutes, partly covered, until thick and slightly dry; B 5–7 minutes until thick. Bognár 2002 gives seed vegetables (sweet corn among them) stewed 0.92, so the corn alone loses about 8%.',
    },
    servings: [
      katori(180, 'about 0.9 g/ml, judged: USDA canned cream-style corn is 256 g a cup (1.07 g/ml); kees is cooked down thicker and lumpier'),
      { unit: 'bowl', label: '1 bowl', share: 367.5 / 2 / 400, source: 'Veg Recipes of India: 2 servings from 3 cobs (367.5 g of kernels)' },
    ],
    estimated: 'The boil-off (10%) is assumed: no published yield for corn simmered in milk was found. The cob size in one recipe is assumed from USDA ear sizes.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Bhutte ka kees', url: 'https://www.vegrecipesofindia.com/bhutte-ka-kees-recipe/' },
      { cite: 'Chef Kunal Kapur, Bhutte ka kees (chatpata corn khees)', url: 'https://www.chefkunalkapur.com/recipe/bhutte-ka-kees/' },
      { cite: `${BOGNAR}: seed vegetables, stewed, 0.92` },
    ],
  },

  {
    id: 'moong-dal-chilla',
    name: 'Moong dal chilla',
    aliases: [
      'moong dal chilla', 'moong dal cheela', 'moong dal ka chilla', 'moong dal ka cheela', 'moong dal chila',
      'moong chilla', 'moong cheela', 'mung dal chilla', 'mung dal cheela', 'yellow moong dal chilla', 'dhuli moong dal chilla',
      'मूंग दाल चीला', 'मूंग दाल का चीला', 'मूंग दाल चिल्ला', 'मूंग दाल का चिल्ला', 'मूंग चीला', 'moong dal pancake',
      'moong lentil pancake', 'yellow lentil pancake', 'moong dal dosa'],
    group: 'Breakfast, chaat and snacks',
    processing: 'whole',
    refined_carbs: false,
    // Per 200 g dry split yellow moong dal, soaked and ground. Cook with Manali (B) weighs 1 cup at 200 g, so it is not
    // scaled; Veg Recipes of India (A) uses 1 cup, counted at USDA's raw mung bean cup (207 g), scaled ×0.966. Onion: ¼ cup
    // (A) and ⅓ cup red onion (B), chopped (USDA 160 g a cup). Coriander leaves ¼ cup in both (USDA 4 g). Ginger: 1 tsp
    // grated (A, USDA 2 g a tsp) and ½ inch (B, taken as 6 g an inch, assumed as tier 1's ragda). Green chillies: 1–2 (A)
    // and 1–2 (B), each taken as 1.5 (4 g each). Cumin: ½ tsp roasted cumin powder (A) and 1 tsp cumin seed (B). Turmeric
    // ¼ tsp (A) and ⅛ tsp (B). Salt 1 tsp (A) and ¾–1 tsp (B, ⅞). A alone: ¼ tsp chilli powder, at half. B alone: ¼ cup
    // grated carrot (USDA 110 g a cup), at half. Left out: hing (A) and ajwain (⅛ tsp, B), no USDA entries.
    batch: [
      ['moong_raw', 200], ['onion', 45.99], ['carrot', 13.75], ['coriander_leaves', 3.93], ['ginger', 2.47],
      ['green_chilli', 5.9], ['cumin', 1.56], ['turmeric', 0.55], ['chilli_powder', 0.22], ['salt', 5.52],
    ],
    cook: { legume: 'legume_fried', veg: 'veg_stirfry' },
    // Oil on the tawa: 2–3 tbsp for 12 chillas (A, taken as 2½, 34 g; 32.9 g per 200 g dal) and 1–1½ tsp a chilla for 8
    // (B, taken as 1¼, 45 g); the mean, 38.9 g. A names no kind and B uses avocado oil, so sunflower oil (tier 2). Heavy is
    // ×2 (assumed: no published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 38.9, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -11,
      water_g: 276.7,
      how: 'Everything that goes in, plus the water and the tawa oil, loses 11% as eaten: FSANZ AUSNUT weight-change factor for pancakes and crepes, savoury, fried, as tier 1’s besan pudla. The water: the soaked dal brings in 77% of its dry weight (154 g), as RECIPE-SPEC gives from Pathan et al. 2023 (Sci Rep, doi:10.1038/s41598-023-33802-y, Table 1: chickpeas soaked 9 h), assumed for moong dal; plus the grinding water, ¼ cup (A, 60 g, ×0.966) and ½ cup + 4–5 tbsp (B, 187.5 g), mean 122.7 g.',
    },
    servings: [
      { unit: 'chilla', label: '1 chilla', share: 1 / 8, source: 'Cook with Manali: 8 chillas from 200 g moong dal' },
      { unit: 'chilla', label: '1 thin chilla', share: 207 / 12 / 200, source: 'Veg Recipes of India: 12 chillas from 1 cup (207 g) moong dal' },
    ],
    estimated: 'The water the soaked dal takes up is measured for chickpeas (77%) and assumed for moong dal. Split moong is counted as USDA’s whole raw mung beans, which carry a little more fibre.',
    sources: [
      { cite: 'Cook with Manali, Moong dal chilla', url: 'https://www.cookwithmanali.com/moong-dal-chilla/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Moong dal chilla recipe', url: 'https://www.vegrecipesofindia.com/moong-dal-chilla-recipe/' },
      { cite: 'FSANZ AUSNUT weight-change factors: pancakes and crepes, sweet, savoury or stuffed, fried, −11%' },
    ],
  },

  {
    id: 'namkeen-daliya',
    name: 'Namkeen daliya',
    aliases: [
      'namkeen daliya', 'namkeen dalia', 'namkin daliya', 'vegetable daliya', 'vegetable dalia', 'veg daliya', 'veg dalia',
      'masala daliya', 'masala dalia', 'daliya khichdi', 'dalia khichdi', 'sabzi wala daliya', 'नमकीन दलिया', 'वेज दलिया',
      'सब्जी वाला दलिया', 'मसाला दलिया', 'दलिया खिचड़ी', 'savoury daliya', 'savory dalia', 'savoury cracked wheat',
      'broken wheat khichdi', 'cracked wheat khichdi', 'vegetable broken wheat porridge', 'veg dalia', 'vegetable dalia', 'dalia khichdi', 'veg daliya', 'masala dalia'],
    group: 'Breakfast, chaat and snacks',
    processing: 'whole',
    refined_carbs: false,
    // Per 100 g dry cracked wheat (dalia). Cook with Manali (B) weighs ½ cup at 97 g, scaled ×1.031. Veg Recipes of India
    // (A) uses 1 cup, counted at 160 g by two cracked-wheat labels (USDA branded FDC 2164586, Deer Brand, and 2072188,
    // Ziyad: 40 g per ¼ cup), scaled ×0.625. Onion: ⅓ cup chopped (A, USDA 160 g a cup) and 1 medium red onion (B,
    // 110 g). Chopped ginger 1 tsp (A) and 2 tsp (B), USDA 2 g a tsp. Green chilli: ½–1 tsp chopped (A, taken as ¾; USDA
    // ½ cup chopped = 75 g, 3.1 g a tsp) and 1 (B, optional but part of the dish). Carrot: ½ cup chopped (A, USDA 128 g a
    // cup) and 2 medium (B, USDA 61 g each; piece size assumed). Peas ½ cup in both (USDA raw peas 145 g a cup; B's are
    // frozen). Cumin seed 1 tsp (A) and ½ tsp (B; the card's list, though its steps say ¾). A alone, at half: ½ cup
    // chopped tomato (USDA 180 g a cup) and ½ cup chopped potato (USDA ½ cup diced = 75 g). B alone: ¼ tsp turmeric, at
    // half. Salt: A says "as required", so B's ½ + ⅛ tsp (3.75 g; 3.87 g per 100 g dalia) is used for both. Left out: the
    // cilantro and lemon wedge B serves it with.
    batch: [
      ['fada_cracked_wheat', 100], ['onion', 73.37], ['carrot', 82.89], ['peas', 60.03], ['tomato', 28.13, 'tomato_boiled'],
      ['potato', 23.44, 'potato_boiled'], ['ginger', 2.69], ['green_chilli', 2.79], ['cumin', 1.2], ['turmeric', 0.39],
      ['salt', 3.87],
    ],
    cook: { grain: 'rice_water_used', veg: 'veg_boiled' }, // pressure cooked in water that is eaten (USDA's rice row, the nearest grain)
    // Oil: 1 tbsp (A, its first-named fat, "oil or ghee", 13.6 g; 8.5 g per 100 g dalia) and 2 tsp (B, 9 g; 9.3 g per
    // 100 g dalia); the mean, 8.9 g. No kind named, so sunflower oil (tier 2). Heavy is ×2 (assumed: no published
    // restaurant figure found).
    fat: { type: 'sunflower_oil', g: 8.9, heavy_factor: 2 },
    yield: {
      water_g: 547.4,
      loss_pct: 5,
      how: 'Everything plus the water (4 cups in A, ×0.625; 2 cups in B, ×1.031; mean 547.4 g), less 5% (assumed: both pressure cook it with the lid on, the first ten dishes’ figure for that, as vaghareli khichdi). Both aim for a soft, porridge-like daliya.',
    },
    servings: [
      katori(190, 'a soft porridge, about 0.95 g/ml, judged: between USDA cooked bulgur (182 g a cup, 0.76 g/ml) and instant oats prepared with water (234 g a cup, 0.98 g/ml), nearer the oats as both recipes cook it porridge-like'),
      { unit: 'bowl', label: '1 bowl', share: 97 / 2 / 100, source: 'Cook with Manali: 2 servings from ½ cup (97 g) dalia' },
    ],
    estimated: 'Cracked wheat is counted as bulgur (USDA has no raw dalia), which is parboiled. The boil-off under the pressure-cooker lid (5%) is assumed.',
    sources: [
      { cite: 'Cook with Manali, Instant Pot vegetable daliya (broken wheat khichdi)', url: 'https://www.cookwithmanali.com/instant-pot-vegetable-daliya/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Dalia recipe (daliya khichdi)', url: 'https://www.vegrecipesofindia.com/dalia-recipe/' },
      { cite: 'USDA branded FDC 2164586 (Deer Brand) and 2072188 (Ziyad), cracked wheat: ¼ cup = 40 g (the cup of dalia)' },
    ],
  },

  {
    id: 'dahi-chura',
    name: 'Dahi chura',
    aliases: [
      'dahi chura', 'dahi chuda', 'dahi choora', 'dahi chooda', 'dahi chiwda', 'dahi chivda', 'dahi chiura', 'chura dahi',
      'chuda dahi', 'dahi chura gur', 'bihari dahi chura', 'दही चूड़ा', 'दही चुरा', 'दही चूरा', 'दही चिउड़ा', 'चूड़ा दही',
      'curd chura', 'bihari flattened rice with curd', 'curd and flattened rice', 'flattened rice with curd and jaggery',
    ],
    group: 'Breakfast, chaat and snacks',
    processing: 'whole',
    refined_carbs: true, // poha is flattened white rice, sweetened with jaggery
    // Per 1 cup of yogurt (245 g): both recipes use 1 cup, so neither is scaled. Blend with Spices (A, a Bihari
    // breakfast): ¾ cup poha and 3 tbsp jaggery. Mayuri's Jikoni (B): 1 cup thick yogurt (counted as plain whole-milk
    // yogurt), ½ cup rice flakes and 2–3 tbsp jaggery powder (taken as 2½). Poha at 120 g a cup by the Deep Foods (Bansi)
    // thick poha label (USDA branded FDC 2265565, 30 g per ¼ cup), as tier 1's batata poha; B uses the thin, broad flakes,
    // so its cup weight is assumed the same. Jaggery at 13.8 g a tbsp (USDA brown sugar, packed, 4.6 g a tsp). Left out:
    // the fruit and nuts both add as optional toppings (A: "to garnish"; B: fruit of your choice, nuts and seeds), and B's
    // 2–3 tsp milk for a yogurt that is too thick. No salt and no fat in either.
    batch: [['yogurt', 245], ['poha', 75], ['jaggery', 37.95]],
    cook: { dairy: 'none', grain: 'none' }, // nothing is cooked: the flakes are only rinsed
    fat: null,
    yield: {
      water_g: 75,
      loss_pct: 0,
      how: 'Assumed: the rinsed flakes are taken to take up their own weight of water (75 g), as tier 1’s batata poha; nothing is cooked, so nothing is lost.',
    },
    servings: [
      { unit: 'bowl', label: '1 bowl', share: 1 / 2, source: 'Blend with Spices: 2 servings from 1 cup yogurt and ¾ cup poha' },
      { unit: 'bowl', label: '1 large bowl', share: 1, source: "Mayuri's Jikoni: 1 serving from 1 cup yogurt and ½ cup rice flakes" },
    ],
    estimated: 'The water the rinsed flakes take up is assumed (their own weight), and the cup of thin chura is counted at a thick-poha label’s weight.',
    sources: [
      { cite: 'Blend with Spices, Dahi chura: a Bihari breakfast recipe', url: 'https://www.blendwithspices.com/dahi-choora-dahi-chura-recipe/' },
      { cite: "Mayuri's Jikoni, Dahi chura", url: 'https://mayuris-jikoni.com/2018/01/01/736-dahi-chura/' },
      { cite: 'USDA branded FDC 2265565, Deep Foods (Bansi) thick poha: ¼ cup = 30 g (the cup of poha)' },
    ],
  },

  {
    id: 'chana-chaat',
    name: 'Chana chaat',
    aliases: [
      'chana chaat', 'chana chat', 'chane ki chaat', 'kabuli chana chaat', 'chole chaat', 'chhole chaat', 'safed chana chaat',
      'चना चाट', 'चने की चाट', 'काबुली चना चाट', 'छोले चाट', 'chickpea chaat', 'chickpea chaat salad', 'chana salad',
      'chickpea salad indian',
    ],
    group: 'Breakfast, chaat and snacks',
    processing: 'whole',
    refined_carbs: false,
    // Per 100 g dried white chickpeas, soaked, pressure cooked and drained. Indian Healthy Recipes (B) uses ½ cup and Veg
    // Recipes of India (A) 1 cup, at USDA's raw chickpea cup (200 g): B is not scaled, A is scaled ×0.5. Onion: 1 medium
    // (A, 110 g) and 1 small (B, 70 g). Tomato: 1 medium (A, USDA 123 g) and 1 small, deseeded (B, USDA 91 g; the seeds are
    // not taken out of the weight); piece sizes assumed. Green chilli: 1 (A, optional but part of the dish) and 1–2 (B,
    // 1.5), 4 g each. Roasted cumin powder 1 tsp (A) and ½ tsp (B, optional). Lemon juice: 1–2 tsp (A, 1½; USDA 244 g a
    // cup) and B's 1–2 tbsp "tamarind chutney or lemon juice" (1½ tbsp), counted as lemon juice, the choice that matches
    // A. Coriander leaves: 2–3 tbsp (A, 2½; USDA ¼ cup = 4 g) and 2 sprigs (B, USDA 9 sprigs = 20 g). A alone: 1 tsp
    // Kashmiri chilli powder, at half. B alone: ¼ cup chopped cucumber (optional; USDA ½ cup slices = 52 g), at half.
    // Salt: A's ½ tsp (it goes into the cooking water, which is drained; the salt A adds to taste at the end has no
    // amount, so the ½ tsp stands for both) and ¼–⅓ tsp (B, the middle). Left out: chaat masala (1 tsp A, ½ tsp B) and
    // amchur (½ tsp A, optional), which have no USDA entry (so the black salt in chaat masala is not counted); A's
    // optional potato, crushed papdi and sev, and B's optional block (sev, curd, green chutney, potato): a potato makes it
    // aloo chana chaat, and the rest are toppings.
    batch: [
      ['kabuli_chana', 100], ['onion', 62.5], ['tomato', 76.25], ['cucumber', 13], ['green_chilli', 4],
      ['coriander_leaves', 2.85], ['cumin', 1.05], ['chilli_powder', 0.45], ['lemon_juice', 13.34], ['salt', 1.63],
    ],
    cook: { veg: 'none' }, // onion, tomato and chilli go in raw
    fat: null,
    yield: {
      factor: 1,
      of: ['kabuli_chana'],
      water_g: 0,
      how: 'The chickpeas count at USDA’s own cooked weight (FDC 173757, 60.2% water: 100 g dry becomes 230 g by energy), as the tier 2 sookhe kale chane; the cooking water is drained, and the soak water is inside that cooked weight. The raw vegetables, lemon, spices and salt keep their weight. (FSANZ gives dried chickpeas boiled +183%, a wetter bean than USDA analysed.)',
    },
    servings: [
      katori(140, 'about 0.70 g/ml, judged: USDA cooked chickpeas are 164 g a cup (0.68 g/ml), with chopped onion and tomato'),
      { unit: 'plate', label: '1 plate', share: 1 / 2, source: 'Indian Healthy Recipes: 2 servings from ½ cup dried chickpeas (Veg Recipes of India: 4 from 1 cup, the same)' },
    ],
    estimated: 'Chaat masala is not counted (USDA has no entry), so sodium is lower than a plate seasoned with it.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Chana chaat recipe (chickpea chaat)', url: 'https://www.indianhealthyrecipes.com/chana-chaat-recipe/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Chana chaat recipe (chickpea chaat snack)', url: 'https://www.vegrecipesofindia.com/chana-chaat-recipe-chana-chaat/' },
      { cite: 'FSANZ AUSNUT weight-change factors: chickpea, common beans, split peas, whole lentils etc., dried, boiled, +183%' },
    ],
  },
];
