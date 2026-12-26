// Tier 1, group 10: breakfast and street snacks (vaghareli rotli is in pilot.mjs).
// Read by scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier1/breakfast.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g a tablespoon, salt 6 g a teaspoon, and so on); any other measure names its USDA food or label.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

export const NEW_INGREDIENTS = {
  // Dried white peas (safed vatana) for ragda and usal. USDA has only split green peas among dried peas, analysed
  // cooked; the batch gives dry grams and the build converts them (cookedOf).
  white_peas: {
    fdc: 172429, // Peas, split, mature seeds, cooked, boiled, without salt
    water: 69.5,
    cookedOf: 172428, // Peas, green, split, mature seeds, raw
    rf: 'none',
    proxy: 'Peas, split, cooked: USDA has no whole dried white peas (safed vatana); split dried peas are the same seed, dehulled',
  },
  pomegranate_seeds: { fdc: 169134, water: 77.9, rf: 'none' }, // Pomegranates, raw (dadam)
  fruit_jam: { fdc: 169641, water: 30.5, rf: 'none' }, // Jams and preserves (mixed fruit jam)
};

export const DISHES = [
  {
    id: 'batata-poha',
    name: 'Batata poha',
    aliases: [
      'bateta poha', 'bataka poha', 'batata pauva', 'bateta pauva', 'bataka pauva', 'aloo poha', 'alu poha', 'potato poha',
      'kanda batata poha', 'gujarati poha', 'બટાકા પૌંઆ', 'બટેટા પૌંઆ', 'आलू पोहा', 'बटाटा पोहा', 'poha', 'batata pohe'],
    group: 'Breakfast and street snacks',
    processing: 'whole',
    refined_carbs: true, // poha is flattened white rice
    // Per 2 cups thick poha: both recipes use 2 cups, so neither is scaled. A cup of thick poha is 120 g by the label of
    // Deep Foods (Bansi) thick poha, USDA branded FDC 2265565 (30 g per ¼ cup), so 240 g. J Cooking Odyssey (A) is the
    // Gujarati way, without onion; Herbivore Cucina (B) adds a medium onion, counted at half. Potato: 1 cup peeled and
    // chopped (A; USDA ½ cup diced = 75 g, so 150 g) and 1 medium peeled (B; Indian Healthy Recipes' 125 g medium
    // potato, less USDA's skin share of 38 g in 213 g: 102.7 g); both cook it raw in the oil. Peanuts ¼ cup in both
    // (146 g a cup): raw and fried in the oil in A, roasted in B, each counted at half as its own food. Mustard seed
    // 1 tbsp (A) and ½ tsp (B); turmeric 1 tbsp (A) and ½ tsp (B). Green chilli: 2 tbsp chopped (A; USDA ½ cup chopped =
    // 75 g) and 2 (B, 4 g each). Sugar 2 tbsp (A, marked optional but part of the dish) and 1½ tsp (B). Lemon juice
    // 1 tbsp (A; USDA 244 g a cup) and lime juice 1 tsp (B; USDA 242 g a cup), each at half. Coriander leaves: 1 tbsp
    // (A; USDA ¼ cup = 4 g) and 2–3 stalks (B, taken as 2.5 of USDA's sprigs, 9 = 20 g; a stalk as a sprig is assumed).
    // Cumin ½ tsp (B only, at half).
    // Salt: A says only "salt", so B's 1¼ tsp (7.5 g) is used for both. Left out: hing and curry leaves (both), and the
    // toppings: A lists coriander, pomegranate, sev and tomato as optional garnish; B lists 4 tbsp sev with no role, left
    // out by judgment as the same topping.
    batch: [
      ['poha', 240], ['potato', 126.4, 'potato_fried'], ['onion', 55], ['peanuts', 18.25], ['peanuts_roasted', 18.25],
      ['mustard_seed', 3.5], ['cumin', 0.5], ['turmeric', 5.25], ['green_chilli', 8.7], ['sugar', 15.8],
      ['lemon_juice', 7.6], ['lime_juice', 2.5], ['coriander_leaves', 3.3], ['salt', 7.5],
    ],
    cook: { grain: 'flour_boiled', veg: 'veg_stirfry', legume: 'nuts_roasted' },
    // Oil: ¼ cup (A, 54.4 g) and 2 tbsp (B, 27.2 g) per 240 g poha; the mean, 40.8 g (17% of the poha). No kind named,
    // so groundnut oil. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 40.8, heavy_factor: 2 },
    yield: {
      water_g: 262,
      loss_pct: 5,
      how: 'Assumed: no published yield or moisture for cooked poha was found. Rinsed poha is taken to take up its own weight of water (240 g), plus A’s few tablespoons of water for steaming (taken as 3 tbsp, at half: 22 g); 5% of the pot is taken to steam off.',
    },
    servings: [
      { unit: 'plate', label: '1 plate', share: 1 / 4, source: 'Herbivore Cucina: 4 servings from 2 cups poha' },
      { unit: 'plate', label: '1 small plate', share: 1 / 6, source: 'J Cooking Odyssey: 6 servings from 2 cups poha' },
      katori(110, 'about 0.55 g/ml, judged: USDA cooked rice is 158 g a cup (0.67 g/ml); poha flakes pack more loosely'),
    ],
    estimated: 'The water the poha takes up is assumed (its own weight): no lab figure for cooked poha was found. Each 10 points of moisture either way moves the energy per 100 g by roughly a fifth; a serving counted as a share of the batch changes less.',
    sources: [
      { cite: 'J Cooking Odyssey, Gujarati bateta poha', url: 'https://www.jcookingodyssey.com/?p=990' },
      { cite: 'Herbivore Cucina, Quick and easy batata poha', url: 'https://herbivorecucina.com/wprm_print/quick-and-easy-batata-poha' },
      { cite: 'USDA branded FDC 2265565, Deep Foods (Bansi) thick poha: ¼ cup = 30 g (the cup of poha)' },
      { cite: 'Indian Healthy Recipes, Samosa: 4 medium potatoes weighed at 500 g (the potato size)', url: 'https://www.indianhealthyrecipes.com/samosa-recipe-make-samosa/' },
    ],
  },

  {
    id: 'ragda-pattice',
    name: 'Ragda pattice',
    aliases: [
      'ragda patties', 'ragda patis', 'ragda pattis', 'ragda petis', 'ragda pettis', 'ragda pattice chaat',
      'ragda patties chaat', 'ragada pattice', 'ragada patties', 'રગડા પેટીસ', 'રગડા પેટિસ', 'रगड़ा पैटीस', 'रगडा पॅटिस',
    ],
    group: 'Breakfast and street snacks',
    processing: 'whole',
    refined_carbs: false,
    // The ragda (white peas) and the pattice (potato patties), per 200 g dried white peas: Indian Healthy Recipes' batch
    // (A, which weighs 1 cup of peas at 200 g and its potatoes at 500 g); Cook with Manali (B, 300 g peas, about 650 g
    // potatoes, both weighed) is scaled ×2/3.
    // Ragda: ginger 1 tsp (A, USDA 2 g a tsp) and 1½ inch (B, taken as 6 g an inch, assumed); garlic 3 medium cloves
    // (A) and 4–5 large (B, taken as 4.5 at 3 g each; the large size assumed the same); green chilli 1 (A) and 1–2 (B, 1.5), 4 g each; turmeric ¼–⅓ tsp
    // (A, the middle) and ½ tsp (B); chilli powder ¼ tsp in both; jaggery 1 tbsp (A) and 2 tsp powder (B; USDA brown
    // sugar packed, 4.6 g a tsp); tamarind paste 1 tbsp (A) and 2 tsp (B), counted as tamarind pulp (USDA 120 g a cup).
    // B alone: 1 tsp coriander powder, ½ tsp each of cumin seed and ground cumin, at half.
    // Pattice: potatoes boiled and peeled, counted as Bognár 2002's edible part of potato boiled in its peel, 0.80 of
    // the raw weight (466.7 g raw, 373.3 g). Poha ½ cup (A, powdered poha or crumbs; taken as flakes) and ¾ cup (B), at
    // 120 g a cup (Deep Foods thick poha label, USDA branded FDC 2265565; A's powdered poha counted as flakes, assumed):
    // 60 g in both after scaling. B alone binds with
    // 2 tbsp cornstarch (USDA 128 g a cup), at half. Ginger 1 tsp (A) and 2 tsp (B); green chilli 1 (A) and 1–2 (B);
    // coriander leaves 1 tbsp (A only, USDA ¼ cup = 4 g, at half).
    // Salt, both parts: ½ + ½ tsp (A, 6 g) and 1½ + ⅝ tsp (B, 12.75 g, ×2/3 = 8.5 g). Left out: garam masala (½–¾ tsp,
    // A), chaat masala (1 tsp, A's pattice) and hing (no USDA entries). The chutneys, onion, tomato, coriander and sev
    // that both put on top to serve are not counted: they are garnish here, and the chutneys are their own dishes.
    // Two cooking fats: the pattice's frying oil (the larger) is the oil level; the ragda's vaghar, 1½ tsp (A, 6.75 g)
    // and 1 tbsp (B, 13.6 g, ×2/3 = 9.07 g), mean 7.9 g, stays in the base as oil_in_base.
    batch: [
      ['white_peas', 200], ['ginger', 6.33], ['garlic', 9], ['green_chilli', 8], ['turmeric', 0.94],
      ['chilli_powder', 0.4], ['coriander_powder', 0.6], ['cumin', 0.7], ['jaggery', 9.97], ['tamarind', 5.42],
      ['oil_in_base', 7.9], ['potato', 373.3, 'potato_boiled_browned'], ['poha', 60], ['cornstarch', 5.33],
      ['coriander_leaves', 0.5], ['salt', 7.25],
    ],
    cook: { veg: 'veg_boiled', grain: 'flour_sauteed', flour: 'flour_sauteed' },
    // The pattice oil: 2 tbsp to pan-fry (A, the card's first choice; 27.2 g) and 3–4 tbsp to shallow-fry (B, 47.6 g,
    // ×2/3 = 31.7 g); the mean, 29.5 g. B names vegetable oil and A just oil, so groundnut oil. Heavy is ×2 (assumed:
    // no published restaurant figure found); the levels change only this oil, not the vaghar.
    fat: { type: 'groundnut_oil', g: 29.5, heavy_factor: 2 },
    yield: {
      base_g: 1257.6,
      water_g: 824,
      how: 'The two parts are cooked differently, so the base is their sum. Ragda: everything in it (247 g of peas, aromatics, spices, jaggery, tamarind and the vaghar oil), plus the cooking water (2¾–3 cups in A, the middle; 4 cups of 32 oz plus 2 tbsp in B, ×2/3; mean 670 g), plus 154 g the peas take up while soaking (77% of their 200 g dry weight: Pathan et al. 2023, Sci Rep, doi:10.1038/s41598-023-33802-y, measured for chickpeas, assumed for peas; neither recipe weighs the soaked peas), less 10% as eaten: FSANZ AUSNUT weight-change factor for dishes where mature legumes are the major ingredient, boiled or pressure cooked: 964.6 g. Pattice: the boiled, peeled potato, poha, cornstarch and seasoning (448 g) keep 72%, Bognár 2002’s yield for fried potatoes (Rösti) made from boiled potato, pan-fried, which includes the fat taken up: 323 g as eaten, less the 29.5 g of oil: 293 g. That puts the pattice at about 49% water, close to USDA’s analysed home-prepared potato pancakes (47.8%, FDC 170092) and hash browns (47.2%, FDC 170036).',
    },
    servings: [
      { unit: 'plate', label: '1 plate (2 pattice with ragda)', share: 1 / 4, source: 'Indian Healthy Recipes: 4 servings of 2 pattice from 200 g peas (Cook with Manali: 6 from 300 g, also 4 per 200 g)' },
      { unit: 'pattice', label: '1 pattice with its ragda', share: 1 / 8, source: 'Indian Healthy Recipes: 8 pattice from 500 g potatoes' },
    ],
    estimated: 'The water the soaked peas take up comes from a chickpea soaking study (77%), assumed for peas. The chutneys, sev and onion on top are not counted: log lili chutney or khajur ambli ni chutney on their own.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Ragda patties', url: 'https://www.indianhealthyrecipes.com/ragda-patties/' },
      { cite: 'Cook with Manali, Ragda patties', url: 'https://www.cookwithmanali.com/ragda-patties/' },
      { cite: 'FSANZ AUSNUT weight-change factors: dishes where mature legumes are the major ingredient, boiled or pressure cooked, −10%' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): potato boiled in its peel, edible part 0.80; fried potatoes (Rösti) from boiled potato, pan-fried, 0.72' },
      { cite: 'USDA branded FDC 2265565, Deep Foods (Bansi) thick poha: ¼ cup = 30 g (the cup of poha)' },
    ],
  },

  {
    id: 'besan-pudla',
    name: 'Besan pudla',
    aliases: [
      'besan na pudla', 'besan pudlo', 'besan puda', 'besan chilla', 'besan cheela', 'besan ka chilla', 'besan ka cheela',
      'gram flour pancake', 'chickpea flour pancake', 'besan pancake', 'બેસન પુડલા', 'ચણાના લોટના પુડલા', 'बेसन चीला',
      'बेसन का चीला', 'बेसन चिल्ला', 'pudla', 'chilla', 'cheela', 'pudlo'],
    group: 'Breakfast and street snacks',
    processing: 'whole',
    refined_carbs: false,
    // Per 1 cup besan (92 g, USDA): both recipes use 1 cup, so neither is scaled. Foodviva (A) stirs chopped onion and
    // tomato into the batter, each "1 medium, about ⅓ cup" (USDA chopped onion 160 g and tomato 180 g a cup: 53 g and
    // 60 g), with 1 green chilli (4 g), ¼ cup coriander leaves (USDA 4 g), ½ tsp chilli powder, 1 tsp coriander powder
    // and ¼ tsp turmeric. Mayuri's Jikoni (B) adds 2 tbsp rice flour (158 g a cup), ½ cup yogurt, ½–1 cup chopped
    // fenugreek leaves (taken as ¾ cup, counted as spinach, USDA 30 g a cup), 1 tsp each of ginger and green chilli paste
    // (USDA ginger 2 g a tsp; chilli ½ cup chopped = 75 g, so 3.1 g a tsp), ½ tsp garlic paste (USDA 2.8 g a tsp), ¼ tsp
    // turmeric, ⅛ tsp baking soda and 1 tbsp oil in the batter (13.6 g, part of the pudla: oil_in_dough). Ingredients
    // in only one recipe count at half. Salt: A says "to taste", so B's ½ tsp (3 g) is used for both. Left out: ajwain
    // (¼ tsp in both, optional in A; no USDA entry).
    batch: [
      ['besan', 92], ['rice_flour', 4.94], ['yogurt', 61.25], ['onion', 26.7], ['tomato', 30], ['green_chilli', 3.55],
      ['ginger', 1], ['garlic', 0.7], ['methi_leaves', 11.25], ['coriander_leaves', 2], ['chilli_powder', 0.45],
      ['coriander_powder', 0.9], ['turmeric', 0.75], ['baking_soda', 0.29], ['salt', 3], ['oil_in_dough', 6.8],
    ],
    cook: { flour: 'flour_baked', veg: 'veg_stirfry', leafy: 'greens_stirfry', dairy: 'milk_heated' },
    // Oil on the tawa: ½ tsp to start and 1 tsp a pudla for 6 (A, 6.5 tsp, 29.3 g); 1 tsp to start and about 1 tsp a
    // pudla for 8 (B, 9 tsp, 40.5 g); the mean, 34.9 g. No kind named, so groundnut oil. Heavy is ×2 (assumed: no
    // published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 34.9, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -11,
      water_g: 205,
      how: 'Everything that goes in, plus the batter water (⅔ to 1 cup in A and ¾ to 1 cup in B, each at its middle: 200 g and 210 g, mean 205 g) and the tawa oil, loses 11% as eaten: FSANZ AUSNUT weight-change factor for pancakes and crepes, savoury, fried. Bognár 2002 gives pan-fried pancakes 0.89, the same.',
    },
    servings: [
      { unit: 'pudla', label: '1 pudla', share: 1 / 6, source: 'Foodviva: 6 chilla from 1 cup besan' },
      { unit: 'pudla', label: '1 thin pudla', share: 1 / 8, source: "Mayuri's Jikoni: 8 pudla from 1 cup besan" },
    ],
    estimated: 'Fenugreek leaves (in one recipe) are counted as spinach: USDA has no fenugreek leaves.',
    sources: [
      { cite: 'Foodviva, Besan chilla', url: 'https://foodviva.com/breakfast-recipes/besan-chilla/' },
      { cite: "Mayuri's Jikoni, Instant pudla (puda, chila)", url: 'https://mayuris-jikoni.com/2013/12/22/351-instant-pudla-puda-chila/' },
      { cite: 'FSANZ AUSNUT weight-change factors: pancakes and crepes, sweet, savoury or stuffed, fried, −11%' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): pancake, wheat flour, pan fried, 0.89' },
    ],
  },

  {
    id: 'dabeli',
    name: 'Dabeli',
    aliases: [
      'kutchi dabeli', 'kachchhi dabeli', 'kacchi dabeli', 'kachchi dabeli', 'dabeli pav', 'dabeli bun', 'dabeli burger',
      'દાબેલી', 'કચ્છી દાબેલી', 'दाबेली', 'कच्छी दाबेली', 'kaccha dabeli', 'kachi dabeli'],
    group: 'Breakfast and street snacks',
    processing: 'processed', // bought pav and sev
    refined_carbs: true, // the pav is maida; sugar and sweet chutneys
    // A batch of 12: J Cooking Odyssey (A) and Mayuri's Jikoni (B) both fill 12 buns, so neither is scaled.
    // Pav: 39 g each, The Health Factory Bombay pav label (Open Food Facts 8908009059208, 1 pav = 39 g; Britannia pav,
    // 8901063338494, gives a 35 g serving); A uses soft baps and B small pav, so piece size assumed. Potato: 6 medium in
    // both (B: about 3 cups mashed), 125 g each (Indian Healthy Recipes), boiled and peeled at Bognár 2002's 0.80: 600 g.
    // Filling oil: 4 tbsp in both, plus A's masala peanuts' own coating (2 tbsp oil per 2 cups, so 6.8 g for ½ cup):
    // oil_in_base, part of the dabeli. Sugar 4 tbsp (A only) and the peanuts' 2 tbsp per 2 cups (A, ¼ of it); salt 2 tsp
    // (A) and 1½ tsp (B). Roasted peanuts ½ cup (146 g a cup) and pomegranate 1 cup (USDA ½ cup arils = 87 g) in both;
    // coriander leaves ½ cup in both (USDA ¼ cup = 4 g); red onion ½ cup (A) and 1 cup (B), chopped (USDA 160 g a cup).
    // Sev: ½ cup (A) and 2–3 cups (B, taken as 2.5), at 55 g a cup, the mean of the two Haldiram plain bhujia labels the
    // sev sub-recipe uses (USDA branded FDC 484246, 35 g a cup; 904996, 50 g per ⅔ cup). A's 2 tbsp Kashmiri chilli
    // powder (5.3 g a tbsp) and B's ¼ tsp turmeric and 2 tbsp tamarind paste (USDA tamarind pulp 120 g a cup).
    // Dabeli masala, assumed spread over each recipe's own make-up by the share used: A uses 4 tbsp of a 12⅓-tbsp batch
    // (coriander seed, chilli powder, cumin, black pepper, cloves, cinnamon, fennel, amchur), B 2 tbsp of a batch of
    // about 2½ tbsp (2 tbsp coriander seed, 1 tsp cumin, a little cinnamon, cloves, pepper and chilli), at USDA spoon
    // weights; plus B's 1 tsp cumin seed. Amchur, star anise, mace, black cardamom and hing are left out (no USDA entry).
    // Chutneys: A's dabeli chutney (½ cup of its 5 tbsp jam and 10 tbsp ketchup, USDA 20 g and 17 g a tbsp, with 1 tsp
    // chilli; so 53.3 g jam and 90.7 g ketchup), only in A. Sweet chutney: ½ cup imli chutney (A) and 4 tbsp plus 1 cup
    // date-tamarind chutney (B, no recipe, so counted as A's), mean 210 g at 240 g a cup (assumed, as USDA ketchup). A's
    // imli chutney is 100 g tamarind, 75 g dates, 100 g jaggery, 1 tsp cumin-coriander, ½ tsp chilli and 200 ml water,
    // simmered 5–8 minutes (10% taken to boil off, assumed): 210 g holds 48.9 g tamarind, 36.7 g dates, 48.9 g jaggery
    // and 74.5 g water. Garlic chutney: ¼ cup (A) and ¼–½ cup (B, ⅜) of A's recipe, 9 garlic cloves (8–10) and ¼ cup
    // chilli powder blended with water; its jar is taken as ½ cup with 70 g water (assumed).
    // Ingredients in only one recipe count at half.
    batch: [
      ['pav', 468], ['potato', 600, 'potato_boiled_skin'], ['oil_in_base', 57.8], ['peanuts_roasted', 73],
      ['pomegranate_seeds', 174], ['sev', 82.5], ['onion', 120], ['coriander_leaves', 8], ['sugar', 28.35],
      ['salt', 11.8], ['chilli_powder', 22.64], ['coriander_powder', 7.69], ['cumin', 3.41], ['black_pepper', 1.55],
      ['cloves', 1.2], ['cinnamon', 1.75], ['fennel_seed', 0.33], ['turmeric', 0.38], ['garlic', 16.9],
      ['fruit_jam', 26.65], ['tomato_ketchup', 45.35], ['tamarind', 56.4], ['dates', 36.7], ['jaggery', 48.9],
    ],
    cook: { veg: 'none' },
    // Butter on the tawa: A toasts the 12 filled buns in 12 tbsp butter or oil (14.2 g a tbsp, 170.4 g, 1 tbsp a
    // dabeli); B butters them "lightly" with no amount, so A's is used for both. Heavy is ×2 (assumed: no published
    // restaurant figure found). Butter spread on top after toasting is the separate add-on (butter on top).
    fat: { type: 'butter', g: 170.4, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -10,
      water_g: 133.5,
      how: 'Everything that goes in (the pav and potato as above), plus the water (A’s couple of spoons in the filling, taken as 2 tbsp; the garlic chutney’s, assumed; the imli chutney’s 74.5 g; mean 133.5 g) and the butter, loses 10% as eaten: FSANZ AUSNUT weight-change factor for savoury filled or topped bread rolls, toasted or grilled.',
    },
    servings: [{ unit: 'dabeli', label: '1 dabeli', share: 1 / 12, source: "J Cooking Odyssey and Mayuri's Jikoni: 12 dabeli a batch" }],
    estimated: 'The pav size comes from a label, not the recipes; the sweet and garlic chutneys’ water and the dabeli masala are assumed; normal butter rests on one recipe (1 tbsp a dabeli), as the other gives no amount.',
    sources: [
      { cite: 'J Cooking Odyssey, Gujarati Kutchi dabeli (with its linked dabeli masala, imli chutney, red garlic chutney, mixed fruit jam chutney and masala peanuts)', url: 'https://www.jcookingodyssey.com/gujarati-kutchi-dabeli/' },
      { cite: "Mayuri's Jikoni, Dabeli", url: 'https://mayuris-jikoni.com/2013/05/16/266-dabeli/' },
      { cite: 'J Cooking Odyssey, Gujarati imli chutney', url: 'https://www.jcookingodyssey.com/gujarati-imli-chutney/' },
      { cite: 'J Cooking Odyssey, Dabeli masala', url: 'https://www.jcookingodyssey.com/dabeli-masala/' },
      { cite: 'J Cooking Odyssey, Red garlic chutney', url: 'https://www.jcookingodyssey.com/red-garlic-chutney-chutney-for-chaat/' },
      { cite: 'J Cooking Odyssey, Mixed fruit jam chutney (dabeli chutney)', url: 'https://www.jcookingodyssey.com/versatile-mixed-fruit-jam-chutney-dip/' },
      { cite: 'J Cooking Odyssey, Masala peanuts', url: 'https://www.jcookingodyssey.com/chatpata-nuts-indian-masala-flavoured/' },
      { cite: 'Open Food Facts 8908009059208, The Health Factory Bombay pav: 1 pav = 39 g (the pav size)', url: 'https://world.openfoodfacts.org/product/8908009059208' },
      { cite: 'USDA branded FDC 484246 and 904996, Haldiram plain bhujia: 35 g a cup and 50 g per ⅔ cup (the cup of sev)' },
      { cite: 'FSANZ AUSNUT weight-change factors: savoury filled or topped breads and bread rolls, toasted or grilled, −10%' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): potato boiled in its peel, edible part 0.80' },
    ],
  },
];
