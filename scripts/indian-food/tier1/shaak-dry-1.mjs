// Tier 1, Gujarati: dry shaak, part 1. Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier1/shaak-dry-1.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g a tablespoon and 4.5 g a teaspoon, ghee 12.8 g a tablespoon, salt 6 g a teaspoon, an Indian green
// chilli about 4 g, cups of 240 ml); any other measure names its USDA food. "Dhana jeeru" (coriander-cumin powder) is
// counted as half coriander and half cumin (assumed split, as in pilot.mjs). Hing, curry leaves, bay leaf and garam
// masala are left out (under about 1 g, or no USDA entry) and named in each dish's notes.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

export const NEW_INGREDIENTS = {
  potato_flakes: { fdc: 170445, water: 6.58, rf: 'none' }, // Potatoes, mashed, dehydrated, flakes without milk, dry form (instant mash)
};

export const DISHES = [
  {
    id: 'kobi-nu-shaak',
    name: 'Kobi nu shaak',
    aliases: [
      'kobi nu shak', 'kobi shaak', 'kobi nu saak', 'cabbage nu shaak', 'cabbage shaak', 'cabbage sabzi', 'patta gobhi sabzi',
      'patta gobi sabzi', 'patta gobhi ki sabzi', 'band gobhi sabzi', 'cabbage tomato sabzi', 'કોબીનું શાક', 'કોબી નું શાક',
      'पत्ता गोभी की सब्जी', 'बंद गोभी की सब्जी', 'kobi bateta', 'kobi bhaji', 'kobi bateta nu shaak'],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g cabbage. J Cooking Odyssey (A) uses 1 head of white cabbage, counted as USDA's medium head, 908 g
    // (piece size assumed; the core is not taken off); Archana's Kitchen (B) weighs 300 g, so B is scaled ×3.03, then
    // both ×0.551 to 500 g. Tomato: 2 in each (USDA medium, 123 g); B has twice A's tomato for its cabbage, so the
    // mean is 273 g. Green chilli: 1 tbsp crushed (A; USDA ½ cup chopped = 75 g) and 2 (B, 4 g each). A alone has
    // 1 tbsp ginger (USDA 2 g a tsp), at half. Mustard seed ½ tbsp (A) and ¼ tsp (B); cumin from A's 1 tbsp dhana
    // jeeru (half of it) and B's ¼ tsp seed; coriander powder from A's dhana jeeru and B's ½ tsp. Chilli powder ½ tbsp
    // (A) and ½ tsp (B); turmeric ½ tbsp (A) and ½ tsp (B). Coriander leaves: 4 sprigs (B only; USDA 9 sprigs = 20 g),
    // at half. Salt: both say "to taste", so 7 g, about 1% of the cooked weight (salt assumed). Left out: hing
    // (optional in A) and B's bay leaf.
    batch: [
      ['cabbage', 500], ['tomato', 273], ['green_chilli', 9.25], ['ginger', 1.65], ['mustard_seed', 1.24],
      ['cumin', 1.3], ['coriander_powder', 1.49], ['chilli_powder', 1.49], ['turmeric', 2.49], ['coriander_leaves', 7.4],
      ['salt', 7],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: 2 tbsp (A, 27.2 g, 3.0% of its cabbage) and ½ tsp (B, 2.25 g, 0.75%); the mean per 500 g, 9.4 g. No kind
    // named, so groundnut oil. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 9.4, heavy_factor: 2 },
    yield: {
      factors: { cabbage: 0.93, tomato: 0.76, green_chilli: 0.76, ginger: 0.76 },
      water_g: 12.5,
      how: 'Both recipes cook the cabbage covered in its own steam (A in a pan, B in a pressure cooker), so white cabbage keeps 93% of its weight (Bognár 2002, white cabbage stewed, 0.93 ± 0.11; FSANZ gives brassicas stewed −2%, and stir-fried cabbage −30%, an open-pan method neither recipe uses). Tomato and aromatics keep 76% (Bognár 2002, fruit vegetables stewed); spices and salt keep theirs. B’s 1 tbsp of water (×3.03, ×0.551, at half: 12.5 g) and the cabbage’s own juice are within those factors.',
    },
    servings: [katori(125, 'cooked shredded cabbage 75 g per ½ cup (USDA SR Legacy 169976), 0.63 g/ml')],
    sources: [
      { cite: 'J Cooking Odyssey, Indian cabbage curry', url: 'https://www.jcookingodyssey.com/cabbage-curry/' },
      { cite: "Archana's Kitchen, Patta gobhi ki sabji (cabbage tomato sabzi)", url: 'https://www.archanaskitchen.com/patta-gobhi-ki-sabji-recipe-cabbage-tomato-sabzi' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): white cabbage stewed; fruit vegetables stewed' },
      { cite: 'FSANZ AUSNUT weight-change factors: brassica vegetables stewed −2%; cabbage and bok choy stir fried −30% (cross-check)' },
    ],
  },

  {
    id: 'kobi-vatana-nu-shaak',
    name: 'Kobi vatana nu shaak',
    aliases: [
      'kobi vatana nu shak', 'kobi vatana', 'kobi vatana shaak', 'cabbage vatana nu shaak', 'cabbage vatana', 'cabbage peas sabzi',
      'cabbage and peas', 'cabbage matar', 'cabbage matar sabzi', 'patta gobhi matar', 'patta gobi matar', 'bandh gobhi matar',
      'કોબી વટાણાનું શાક', 'કોબી વટાણા નું શાક', 'पत्ता गोभी मटर', 'पत्ता गोभी मटर की सब्जी',
    ],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g cabbage. Both recipes weigh it: Maayeka (A) 400 g, Cook with Manali (B) 300 g, so B is scaled ×1.333,
    // then both ×1.25. Peas: 1 cup (A, fresh or frozen; USDA raw 145 g a cup) and ½ cup frozen (B; USDA frozen 134 g a
    // cup, 67 g), both counted as raw peas. Green chilli: 2 (A) and 1 (B), 4 g each. Ginger: 1 tsp minced (A; USDA 2 g a
    // tsp) and "1 inch" (B, taken as 6 g, assumed as in pilot.mjs). Turmeric ¾ tsp (A) and ½ tsp (B); coriander powder
    // 1 tsp (A) and ½ tsp (B); mustard seed 1 tsp (A) and ¾ tsp (B). Only in A, each at half: 1 medium tomato (USDA
    // 123 g), 1 tsp chilli powder, ⅓ tsp sugar, ½ tsp cumin seed, ⅓ cup coriander leaves (USDA ¼ cup = 4 g). Only in B,
    // at half: 1 medium onion (USDA 110 g). Salt: A says "to taste", so B's ½–¾ tsp (taken as ⅝ tsp, 3.75 g) is used for
    // both. Left out: hing and curry leaves (both), A's 1 tsp amchoor (about 2 g; USDA has no dried mango powder), B's
    // ¼ tsp garam masala and its lemon juice (no amount given).
    batch: [
      ['cabbage', 500], ['peas', 146], ['tomato', 77], ['onion', 92], ['green_chilli', 8.3], ['ginger', 6.25],
      ['turmeric', 2.66], ['chilli_powder', 1.13], ['coriander_powder', 1.87], ['mustard_seed', 2.5], ['cumin', 0.66],
      ['sugar', 0.88], ['coriander_leaves', 3.3], ['salt', 6.25],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: 4 tbsp (A, 54.4 g, 13.6% of its cabbage) and 2 tsp (B, 9 g, 3.0%, ×1.333 = 12 g); the mean per 500 g,
    // 41.5 g. No kind named, so groundnut oil. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 41.5, heavy_factor: 2 },
    yield: {
      factors: { cabbage: 0.93, peas: 0.92, tomato: 0.76, green_chilli: 0.76, ginger: 0.76, onion: 0.87 },
      water_g: 25,
      how: 'Both cook covered (A on low heat in its own moisture, B in a pressure cooker). White cabbage keeps 93% of its weight (Bognár 2002, white cabbage stewed, 0.93 ± 0.11) and peas 92% (Bognár 2002, green peas stewed, 0.92 ± 0.02); tomato and aromatics 76% (Bognár 2002, fruit vegetables stewed); onion 87% (FSANZ AUSNUT, onion cooked transparent, −13%). Spices, sugar and salt keep theirs. B’s 2 tbsp of water (×1.333, ×1.25, at half: 25 g) is within those factors.',
    },
    servings: [katori(128, 'about 0.64 g/ml: cooked shredded cabbage is 150 g a cup (USDA 169976, 0.63 g/ml) and boiled peas 160 g a cup (USDA 170420, 0.67 g/ml)')],
    sources: [
      { cite: 'Maayeka, Patta gobhi matar (cabbage matar ki sabji)', url: 'https://maayeka.com/2026/03/patta-gobhi-matar-cabbage-matar-ki-sabji.html' },
      { cite: 'Cook with Manali, Instant Pot patta gobhi matar', url: 'https://www.cookwithmanali.com/instant-pot-patta-gobhi-matar/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): white cabbage stewed; green peas stewed; fruit vegetables stewed' },
      { cite: 'FSANZ AUSNUT weight-change factors: onion (cooked transparent), pan fried or stewed, −13%' },
    ],
  },

  {
    id: 'flower-nu-shaak',
    name: 'Flower nu shaak',
    aliases: [
      'flower nu shak', 'flower shaak', 'fulavar nu shaak', 'fulavar nu shak', 'fulevar nu shaak', 'phool kobi nu shaak',
      'phulkobi nu shaak', 'cauliflower nu shaak', 'cauliflower shaak', 'cauliflower sabzi', 'gobi sabzi', 'gobhi sabzi',
      'phool gobi sabzi', 'phool gobhi ki sabzi', 'masala gobhi', 'dry cauliflower sabzi', 'ફ્લાવરનું શાક', 'ફૂલકોબીનું શાક',
      'फूल गोभी की सब्जी', 'गोभी की सब्जी', 'gobi masala'],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g cauliflower, Mayuri's Jikoni's batch (A), which weighs it; Saathee (B) uses 2 cups of florets (USDA
    // 1 cup chopped = 107 g, 214 g), so B is scaled ×2.336. Mustard seed ½ tsp in both; chilli powder 1 tsp (A) and
    // ½ tsp (B); turmeric ½ tsp (A) and ¼ tsp (B); coriander leaves 2 tbsp in both (USDA ¼ cup = 4 g). Only in A, each
    // at half: 2 medium tomatoes (USDA 123 g each), 1 medium onion (110 g), 5–6 garlic cloves (taken as 5.5, 3 g each),
    // 1 tsp ginger paste (USDA 2 g a tsp), 1 green chilli, and 1 tsp urad dal fried in the vaghar (USDA mungo beans
    // 207 g a cup, 4.3 g a tsp). Only in B, at half: ½ tsp cumin seed and 1 tsp dhana jeeru, ¼ tsp sugar. Salt: A's 1 tsp
    // (6 g); B says "to taste", so A's is used for both. Left out: hing and curry leaves (A), and A's ½ tsp sambar
    // powder (about 1 g, no USDA entry).
    batch: [
      ['cauliflower', 500], ['tomato', 123], ['onion', 55], ['garlic', 8.25], ['ginger', 1], ['green_chilli', 2],
      ['urad_raw', 2.15], ['mustard_seed', 1.67], ['cumin', 2.45], ['coriander_powder', 1.05], ['chilli_powder', 1.95],
      ['turmeric', 1.63], ['sugar', 1.23], ['coriander_leaves', 3.3], ['salt', 6],
    ],
    cook: { veg: 'veg_boiled', legume: 'legume_fried' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: 2 tbsp (A, 27.2 g, 5.4% of the cauliflower) and 1 tbsp "ghee or oil" (B, 13.6 g, 6.4%; ×2.336 = 31.8 g); the
    // mean, 29.5 g. A names no kind (its author used sunflower) and B offers oil, so groundnut oil. Heavy is ×2
    // (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 29.5, heavy_factor: 2 },
    yield: {
      factors: { cauliflower: 0.92, tomato: 0.76, onion: 0.87, garlic: 0.87, ginger: 0.76, green_chilli: 0.76 },
      water_g: 100,
      how: 'Cauliflower keeps 92% of its weight (Bognár 2002, cauliflower stewed with salt and spice, 0.92 ± 0.02, n = 12): B steams it covered in a little water and A boils or steams it before the masala (Bognár boiled 1.00, steamed 0.95). Tomato and aromatics keep 76% (Bognár 2002, fruit vegetables stewed); onion and garlic 87% (FSANZ AUSNUT, onion cooked transparent, leek and garlic, −13%). Spices, dal, sugar and salt keep theirs. The water (¼ cup in each; B’s ×2.336; mean 100 g) is within those factors.',
    },
    servings: [katori(105, 'boiled cauliflower 62 g per ½ cup of 1 in pieces (USDA SR Legacy 170397), 0.52 g/ml')],
    sources: [
      { cite: "Mayuri's Jikoni, Masala gobhi (masala cauliflower)", url: 'https://mayuris-jikoni.com/2014/03/04/masala-gobhi-masala-cauliflower/' },
      { cite: 'Saathee (Taige Shukla), Gujarati cauliflower shaak', url: 'https://saathee.com/saathee-recipe-gujarati-cauliflower-shaak/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): cauliflower stewed, boiled, steamed; fruit vegetables stewed' },
      { cite: 'FSANZ AUSNUT weight-change factors: onion (cooked transparent), leek and garlic, −13%' },
    ],
  },

  {
    id: 'flower-bateta-nu-shaak',
    name: 'Flower bateta nu shaak',
    aliases: [
      'flower bateta nu shak', 'flower bateta', 'flower batata nu shaak', 'flower bataka nu shaak', 'fulavar bateta nu shaak',
      'fulavar bataka nu shaak', 'phool kobi ane bateta nu shaak', 'phool kobi bateta', 'cauliflower potato shaak',
      'cauliflower and potato nu shaak', 'ફ્લાવર બટેટાનું શાક', 'ફ્લાવર બટાકાનું શાક',
    ], // its Hindi names (aloo gobi …) moved to tier 2's aloo-gobi on 2026-12-06
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g cauliflower. Mayuri's Jikoni (A) weighs 250 g of cauliflower; Vina Patel's recipe in Food and Travel
    // (B) uses 1 cauliflower, counted as USDA's medium head, 588 g (piece size assumed), so B is scaled ×0.425, then
    // both ×2. Potatoes, peeled and cooked raw in both, use an Indian recipe's own weighing, 125 g for a medium
    // (Indian Healthy Recipes, as in pilot.mjs), less USDA's skin share (38 of 213 g): A's 1 large (125 g × USDA's
    // large-to-medium 369/213, assumed) is 178 g peeled, B's 2 (size not given, taken as medium) 205 g. Mustard seed
    // ½ tsp (A) and 1½ tsp (B); turmeric ¼ tsp (A) and 1½ tsp (B); sugar ¼ tsp (A) and 1½ tsp (B). Coriander-cumin
    // powder 1 tsp (A, split half and half) and 1 tbsp (B, split 3:1 as B's own blend, 75 g coriander to 25 g cumin);
    // A also has 1 tsp cumin seed. Only in A, each at half: 1 tbsp sesame seed (9 g), 1 tsp ginger paste (USDA 2 g a
    // tsp), 1 green chilli, 1 tsp lemon juice (USDA 244 g a cup), 2 tbsp coriander leaves (USDA ¼ cup = 4 g). Only in
    // B, at half: 1 tbsp chilli powder. Salt: A's 1 tsp; B lists none, so A's is used for both. Left out: hing (both).
    batch: [
      ['cauliflower', 500], ['potato', 266, 'potato_fried'], ['sesame', 9], ['ginger', 2], ['green_chilli', 4],
      ['lemon_juice', 5.1], ['mustard_seed', 2.28], ['cumin', 3.82], ['coriander_powder', 2.62], ['chilli_powder', 2.3],
      ['turmeric', 2.66], ['sugar', 3.73], ['coriander_leaves', 2], ['salt', 12],
    ],
    cook: { veg: 'veg_stirfry' },
    // Oil: 2 tbsp (A, 27.2 g, 10.9% of its cauliflower) and 5–6 tbsp (B, taken as 5.5, 74.8 g, 12.7%; ×0.425 = 31.8 g);
    // the mean per 500 g, 59 g. Neither names a kind, so groundnut oil. Heavy is ×2 (assumed: no published restaurant
    // figure found).
    fat: { type: 'groundnut_oil', g: 59, heavy_factor: 2 },
    yield: {
      factors: { cauliflower: 0.92, ginger: 0.76, green_chilli: 0.76 },
      how: 'Both cook the vegetables in oil with the pan covered or half covered and add no water. Cauliflower keeps 92% of its weight (Bognár 2002, cauliflower stewed with salt and spice, 0.92 ± 0.02). Peeled potato keeps all of its weight (Bognár 2002: potato without peel boiled 1.00, stewed 1.05; no figure for raw cubes cooked in a covered pan, so this is the nearest). Aromatics keep 76% (Bognár 2002, fruit vegetables stewed); spices, seeds, sugar and salt keep theirs.',
    },
    servings: [katori(115, 'about 0.57 g/ml, judged: boiled potato is 156 g a cup (USDA 170440, 0.65 g/ml) and boiled cauliflower 124 g a cup (USDA 170397, 0.52 g/ml); the batch is about two parts cauliflower to one of potato')],
    sources: [
      { cite: "Mayuri's Jikoni, Stir-fried cauliflower and potato (phool kobi ane bateta nu shaak)", url: 'https://mayuris-jikoni.com/2012/05/01/phool-kobi-ane-bateta-nu-shaak/' },
      { cite: 'Food and Travel, Cauliflower and potato nu shaak, from Vina Patel, From Gujarat with Love (Pavilion)', url: 'https://foodandtravel.com/food/recipes/cauliflower-and-potato-nu-shaak' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): cauliflower stewed; potato without peel boiled and stewed; fruit vegetables stewed' },
      { cite: 'Indian Healthy Recipes, Samosa: 4 medium potatoes weighed at 500 g (the potato size)', url: 'https://www.indianhealthyrecipes.com/samosa-recipe-make-samosa/' },
    ],
  },

  {
    id: 'bateta-nu-sukhu-shaak',
    name: 'Bateta nu sukhu shaak',
    aliases: [
      'bateta nu sukhu shak', 'bataka nu sukhu shaak', 'batata nu sukhu shaak', 'sukhu bateta nu shaak', 'koru bateta nu shaak',
      'koru bataka nu shaak', 'sukhi bhaji', 'sukhi aloo bhaji', 'sukhi aloo', 'dry aloo sabzi', 'dry potato sabzi',
      'dry potato shaak', 'aloo ki sukhi sabzi', 'batata bhaji', 'બટેટાનું સૂકું શાક', 'બટાકાનું સૂકું શાક', 'સૂકી ભાજી',
      'सूखी आलू भाजी', 'सूखी आलू की सब्जी', 'bataka ni sukhi bhaji', 'bateta ni sukhi bhaji'],
    group: 'Shaak, dry',
    processing: 'whole', // a spoon each of ketchup, tomato purée and instant mash (A) are under 3% of the batch
    refined_carbs: false,
    // Per 500 g potatoes as bought. Both recipes cook the potatoes whole in their skins (A microwaves or steams them,
    // B pressure cooks them), then peel them: the peeled cooked potato is 0.80 of the raw weight (Bognár 2002, potato
    // with peel boiled or steamed, edible part), so 400 g. Sanjana Feasts (A) weighs 1 kg; J Cooking Odyssey (B) uses
    // 8 large, counted at 217 g each (Indian Healthy Recipes' 125 g medium × USDA's large-to-medium 369/213, assumed),
    // 1733 g, so B is scaled ×0.577; then both ×0.5. Cumin seed 2 tsp (A) and 1 tbsp "cumin or mustard" (B, taken as
    // cumin). Ginger 1 tbsp in both (USDA 2 g a tsp). Green chilli: 2 (A); 2 tbsp minced (B, USDA ½ cup chopped =
    // 75 g) plus 2 slit (marked optional, part of the dish). Turmeric ¼ tsp (A) and 1 tbsp (B). Sugar 2 tsp (A) and
    // 2 tbsp (B). Salt 1½ tsp (A) and 1 tbsp (B). Coriander leaves 50 g (A, weighed) and 6 tbsp (B, USDA ¼ cup = 4 g).
    // Only in A, each at half: 20 cashews (USDA 18 kernels = 1 oz, 28.35 g; 31.5 g), 2 tbsp tomato ketchup (USDA 17 g a
    // tbsp), 1 tbsp tomato purée, the UK's name for paste (USDA 16 g a tbsp), 2 tbsp instant mashed potato (USDA flakes
    // 60 g a cup) and 1 tsp black pepper (USDA 2.3 g). Only in B, at half: 2 tbsp lemon juice (USDA 244 g a cup).
    // Left out: hing and curry leaves (both).
    batch: [
      ['potato', 400, 'potato_boiled_skin'], ['cashews', 7.9], ['tomato_ketchup', 8.5], ['tomato_paste', 4],
      ['potato_flakes', 1.9], ['green_chilli', 5.9], ['ginger', 2.4], ['cumin', 2], ['turmeric', 1.5], ['black_pepper', 0.6],
      ['sugar', 5.7], ['lemon_juice', 4.4], ['coriander_leaves', 13.4], ['salt', 4.85],
    ],
    cook: { veg: 'veg_stirfry' },
    // The fat: 3 tbsp ghee (A, 38.4 g, 3.8% of the raw potato) and 5 tbsp oil (B, 68 g, 3.9%; ×0.577 = 39.2 g); the
    // mean per 500 g, 19.4 g. The two recipes use different fats; it is counted as groundnut oil, B's unnamed oil and
    // the everyday fat for this shaak (ghee would add saturated fat, not energy). Heavy is ×2 (assumed: no published
    // restaurant figure found).
    fat: { type: 'groundnut_oil', g: 19.4, heavy_factor: 2 },
    yield: {
      factor: 0.76,
      of: ['green_chilli', 'ginger'],
      water_g: 25,
      how: 'The potato is already cooked and peeled in the batch (0.80 of the raw weight, Bognár 2002, potato with peel boiled or steamed, edible part 0.80 ± 0.02) and is only tossed in the tempering, so it keeps that weight. Aromatics keep 76% (Bognár 2002, fruit vegetables stewed); nuts, spices, sugar and salt keep theirs. A’s 100 ml of water (at half, ×0.5: 25 g) cooks into the masala and is within the factor.',
    },
    servings: [katori(130, 'boiled peeled potato 78 g per ½ cup (USDA SR Legacy 170440), 0.65 g/ml')],
    sources: [
      { cite: 'Sanjana Feasts, Gujarati koru bateta nu shaak', url: 'https://www.sanjanafeasts.co.uk/wprm_print/gujarati-koru-bateta-nu-shaak' },
      { cite: 'J Cooking Odyssey, Sukhi bhaji', url: 'https://www.jcookingodyssey.com/sukhi-bhaji/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): potato with peel boiled and steamed, edible part' },
      { cite: 'Indian Healthy Recipes, Samosa: 4 medium potatoes weighed at 500 g (the potato size)', url: 'https://www.indianhealthyrecipes.com/samosa-recipe-make-samosa/' },
    ],
  },

  {
    id: 'tindora-nu-shaak',
    name: 'Tindora nu shaak',
    aliases: [
      'tindora nu shak', 'tindora shaak', 'tindora sabzi', 'tindora sabji', 'tindora stir fry', 'tendli sabzi', 'tendli bhaji',
      'tondli bhaji', 'kundru ki sabzi', 'kundru sabzi', 'ivy gourd sabzi', 'ivy gourd stir fry', 'ટીંડોળાનું શાક',
      'ટીંડોરાનું શાક', 'કુંદરુ નું શાક', 'कुंदरू की सब्जी', 'टिंडोरा की सब्जी', 'तोंडली भाजी',
    ],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g tindora. Both weigh it: J Cooking Odyssey (A) 250 g, Mayuri's Jikoni (B) 500 g, so B is scaled ×0.5,
    // then both ×2. Mustard seed: ½ tsp "mustard or cumin or both" (A, taken as mustard) and 1 tsp (B). Green chilli and
    // ginger: A's 1 tsp crushed together, taken as 1 g of each (assumed split); B's 1 tsp each of chilli paste (USDA
    // ½ cup chopped = 75 g, 3.1 g a tsp) and ginger paste (USDA 2 g a tsp). Cumin: ½ tsp ground (A), 1 tsp seed and
    // half of 1 tsp dhana jeeru (B). Chilli powder 1 tsp (A) and ½ tsp (B); turmeric ½ tsp in both; coriander powder
    // 1 tsp (A) and half of B's dhana jeeru. Coriander leaves 1 tbsp (A) and 2 tbsp (B; USDA ¼ cup = 4 g). Only in A,
    // at half: 1 tsp lemon juice (USDA 244 g a cup) and 1 tsp sugar. Salt: A says "to taste", so B's 1–1¼ tsp (taken as
    // 1⅛ tsp, 6.75 g) is used for both. Left out: hing (both) and A's ¼ tsp garam masala (optional).
    batch: [
      ['ivy_gourd', 500], ['green_chilli', 2.56], ['ginger', 2], ['mustard_seed', 2], ['cumin', 2.63], ['coriander_powder', 2.25],
      ['chilli_powder', 2.25], ['turmeric', 2.25], ['lemon_juice', 5.1], ['sugar', 4.2], ['coriander_leaves', 2], ['salt', 6.75],
    ],
    cook: { veg: 'veg_stirfry' },
    // Oil: 2 tbsp in both (27.2 g): 10.9% of A's tindora and 5.4% of B's; the mean per 500 g, 40.8 g. Neither names a
    // kind, so groundnut oil. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 40.8, heavy_factor: 2 },
    yield: {
      factor: 0.76,
      of: ['ivy_gourd', 'green_chilli', 'ginger'],
      water_g: 18.8,
      how: 'Both stir-fry the tindora and then cook it covered on low heat in its own steam, so it keeps 76% of its weight (Bognár 2002, fruit vegetables stewed, 0.76 ± 0.09, the figure the spec uses for gourds); spices, sugar and salt keep theirs. B’s 2–3 tbsp of water (2.5 tbsp, ×0.5, ×2, at half: 18.8 g) is within that factor.',
    },
    servings: [katori(120, 'about 0.6 g/ml, judged: tindora strips sit between cooked okra (160 g a cup, USDA 169261, 0.68 g/ml) and cut green beans (125 g a cup, USDA 169141, 0.53 g/ml)')],
    estimated: 'Tindora (ivy gourd) is counted as cucumber with its peel: USDA has no ivy gourd. It is almost all of the dish, so fibre, vitamins and minerals are the least certain numbers; the energy comes mostly from the oil.',
    sources: [
      { cite: 'J Cooking Odyssey, Tindora nu shaak', url: 'https://www.jcookingodyssey.com/tindora-nu-shaak/' },
      { cite: "Mayuri's Jikoni, Tindora nu shaak (stir-fried ivy gourd)", url: 'https://mayuris-jikoni.com/wprm_print/tindora-nu-shaak-stir-fried-ivy-gourd' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): fruit vegetables stewed' },
    ],
  },

  {
    id: 'guvar-nu-shaak',
    name: 'Guvar nu shaak',
    aliases: [
      'guvar nu shak', 'guvar shaak', 'gavar nu shaak', 'gavar nu shak', 'guar nu shaak', 'guvarfali nu shaak',
      'guvar ni sabzi', 'gawar ki sabzi', 'gavar ki sabzi', 'guar ki sabzi', 'gawar phali ki sabzi', 'cluster beans sabzi',
      'cluster beans curry', 'cluster beans stir fry', 'ગુવારનું શાક', 'ગુવાર નું શાક', 'ग्वार की सब्जी', 'ग्वार फली की सब्जी',
    ],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g cluster beans. Both weigh them: Pepkitchen (A) 350 g, Foodviva (B) 250 g, so B is scaled ×1.4, then
    // both ×1.429. Ginger-garlic paste 2 tsp (A) and 1 tsp (B), split half ginger (USDA 2 g a tsp) and half garlic
    // (2.8 g a tsp; assumed split). Turmeric ¼ tsp in both; chilli powder 1 tsp (A) and ½ tsp (B); coriander-cumin
    // powder 2 tsp (A) and 1 tsp (B), split half and half; B also has ½ tsp cumin seed. Only in A, at half: 1 tsp sugar,
    // 2 tbsp coriander leaves (USDA ¼ cup = 4 g). Only in B, at half: 1 medium potato, peeled (Indian Healthy Recipes'
    // 125 g medium less USDA's skin share, 38 of 213 g: 103 g), 1 small tomato (USDA 91 g) and ¼ tsp mustard seed.
    // Salt: both say "to taste", so 6.5 g, about 1% of the cooked weight (salt assumed). Left out: A's ¼ tsp ajwain
    // (under 1 g, no USDA entry) and hing (both).
    batch: [
      ['cluster_beans', 500], ['potato', 103, 'potato_boiled'], ['tomato', 91], ['ginger', 2.43], ['garlic', 3.4],
      ['mustard_seed', 0.5], ['cumin', 3.6], ['coriander_powder', 2.19], ['chilli_powder', 2.19], ['turmeric', 1.29],
      ['sugar', 3], ['coriander_leaves', 1.4], ['salt', 6.5],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: 1 tbsp (A, 13.6 g, 3.9% of its beans) and 2 tbsp (B, 27.2 g, 10.9%; ×1.4 = 38.1 g); the mean per 500 g,
    // 36.9 g. Neither names a kind, so groundnut oil. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 36.9, heavy_factor: 2 },
    yield: {
      factors: { cluster_beans: 0.93, tomato: 0.76, ginger: 0.76, garlic: 0.87 },
      water_g: 163,
      how: 'Both pressure cook the beans with a little water. Cluster beans keep 93% of their weight, as green beans stewed (Bognár 2002, 0.93 ± 0.02, n = 55; boiled is also 0.93), the closest pods he gives. Peeled potato keeps all of its weight (Bognár 2002, potato without peel boiled 1.00); tomato and ginger 76% (Bognár 2002, fruit vegetables stewed); garlic 87% (FSANZ AUSNUT, onion cooked transparent, leek and garlic, −13%); spices, sugar and salt keep theirs. The water (¼ cup in A, ½ cup in B; ×1.4, ×1.429, mean 163 g) cooks into the beans and is taken to be within those factors.',
    },
    servings: [katori(105, 'boiled green beans 125 g per cup (USDA SR Legacy 169141), 0.53 g/ml')],
    estimated: 'Cluster beans are counted as green beans (USDA has no guvar). They are most of the dish, so fibre, vitamins and minerals are the least certain numbers.',
    sources: [
      { cite: 'Pepkitchen, Guar nu shaak (cluster beans fry, gavar ki subji)', url: 'https://pepkitchen.com/recipe/guar-nu-shaak-cluster-beans-fry-gavar-ki-subji/' },
      { cite: 'Foodviva, Gawar ki sabzi', url: 'https://foodviva.com/curry-recipes/gawar-ki-sabzi' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): green beans stewed and boiled; potato without peel boiled; fruit vegetables stewed' },
      { cite: 'FSANZ AUSNUT weight-change factors: onion (cooked transparent), leek and garlic, −13%' },
      { cite: 'Indian Healthy Recipes, Samosa: 4 medium potatoes weighed at 500 g (the potato size)', url: 'https://www.indianhealthyrecipes.com/samosa-recipe-make-samosa/' },
    ],
  },

  {
    id: 'bharela-bhinda',
    name: 'Bharela bhinda',
    aliases: [
      'bharela bhinda nu shaak', 'bharela bhinda nu shak', 'bharela bhindi', 'bharwa bhindi', 'bharwan bhindi', 'bharva bhindi',
      'stuffed bhindi', 'stuffed bhinda', 'stuffed okra', 'stuffed okra shaak', 'ભરેલા ભીંડા', 'ભરેલા ભીંડાનું શાક',
      'भरवां भिंडी', 'भरवा भिंडी',
    ],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g okra as bought, less 14% stem and tip (USDA refuse for okra, as in gujarati.mjs): 430 g. Both weigh it:
    // Mayuri's Jikoni (A) 250 g, Indiaphile (B) 1 lb (454 g), so B is scaled ×0.551, then both ×2. The stuffing:
    // besan ¼ cup (A) and ½ cup (B), at the spec's 92 g a cup; peanuts ¼ cup coarse powder (A, counted at whole
    // peanuts' 146 g a cup, assumed) and ¾ cup raw nuts (B, taken as peanuts); dhana jeeru 1 tbsp (A) and 2 tbsp (B),
    // split half and half, plus cumin seed 1 tsp (A, stuffing and vaghar) and 2 tsp (B). Turmeric ¾ tsp (A) and ½ tsp
    // (B); chilli powder ½ tsp (A) and 1 tsp (B); green chilli ½ tsp paste (A; USDA ½ cup chopped = 75 g, 3.1 g a tsp)
    // and 1 (B); ginger 1 tsp paste (A) and ½ tsp grated (B; USDA 2 g a tsp); coriander leaves 3½ tbsp (A, 2–3 tbsp
    // in the stuffing plus 1 tbsp on top) and ¼ cup (B; USDA ¼ cup = 4 g); salt 1 tsp (A) and ½ tsp (B). Only in A,
    // each at half: 2 tbsp sesame (9 g a tbsp), 1 tsp mustard seed, ½ tsp sugar and 1 tbsp lemon juice (USDA 244 g a
    // cup). Left out: A's ¾ tsp ajwain (no USDA entry) and hing.
    batch: [
      ['okra', 430], ['besan', 48.3], ['peanuts', 96.8], ['sesame', 18], ['turmeric', 3.08], ['coriander_powder', 5.67],
      ['cumin', 11], ['chilli_powder', 1.89], ['green_chilli', 3.77], ['mustard_seed', 2], ['ginger', 2.55], ['sugar', 2.1],
      ['salt', 7.65], ['coriander_leaves', 5.7], ['lemon_juice', 15.3],
      // A mixes 4 tbsp of oil into its stuffing (54.4 g; B none, so at half, ×2): oil inside the filling, like moin in a
      // dough, so it sits in the base and does not change with the light, normal and heavy levels.
      ['oil_in_base', 54.4],
    ],
    cook: { veg: 'veg_stirfry', flour: 'flour_sauteed', legume: 'legume_fried' },
    // Cooking oil: 2 tbsp (A, 27.2 g, 10.9% of its okra) and 3 tbsp (B, 40.8 g, 9.0%; its method says 2 tbsp, the
    // list value is used); the mean per 500 g, 49.7 g. Neither names a kind, so groundnut oil. Heavy is ×2 (assumed:
    // no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 49.7, heavy_factor: 2 },
    yield: {
      factor: 0.76,
      of: ['okra', 'green_chilli', 'ginger'],
      how: 'Both cook the stuffed pods in a pan on low heat, partly covered, with no water, so okra keeps 76% of its weight (Bognár 2002, fruit vegetables stewed, 0.76 ± 0.09, the spec’s figure for okra); the stuffing’s besan, peanuts, spices, sugar, lemon juice and salt keep theirs.',
    },
    servings: [katori(135, 'cooked okra 160 g per cup (USDA SR Legacy 169261), 0.68 g/ml')],
    sources: [
      { cite: "Mayuri's Jikoni, Stuffed bhindi (bharela bhinda)", url: 'https://mayuris-jikoni.com/wprm_print/stuffed-bhindi-or-bharela-bhinda' },
      { cite: 'Indiaphile, Bharwa bhindi (bharela bhinda nu shaak, stuffed okra)', url: 'https://indiaphile.info/wprm_print/17632' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): fruit vegetables stewed' },
    ],
  },

  {
    id: 'bharela-ringan',
    name: 'Bharela ringan',
    aliases: [
      'bharela ringan nu shaak', 'bharela ringan nu shak', 'bharela ringna', 'bharela ringna nu shaak', 'bharela ringad',
      'bharela ringad nu shaak', 'bharwan baingan', 'bharwa baingan', 'bharva baingan', 'stuffed baingan', 'stuffed brinjal',
      'stuffed baby brinjal', 'stuffed baby eggplant', 'ભરેલા રીંગણ', 'ભરેલા રીંગણનું શાક', 'भरवां बैंगन',
      'भरवा बैंगन',
    ],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g baby brinjal. Neither recipe weighs them: Mayuri's Jikoni (A) uses 12 small, Binjal's Veg Kitchen (B)
    // 5–6 baby ones (5.5), each counted at 45.8 g from Indian Healthy Recipes' "6 small = 250–300 g" (piece size
    // assumed; the stalk is small and is not taken off), so A has 550 g and B 252 g; B is scaled ×2.18, then both
    // ×0.909. Besan ¼ cup (A) and ½ cup (B), at the spec's 92 g a cup. Peanuts ¼ cup (A, counted raw; USDA 146 g a cup)
    // and 3–4 tbsp crushed roasted (B, dry-roasted, same cup), each at half as different foods. Grated coconut ¼ cup
    // (A) and 2–3 tbsp (B, taken as fresh, assumed; USDA shredded 80 g a cup). Sesame 2 tbsp (A) and 1 tsp (B), 9 g a
    // tbsp. Coriander powder: half of A's 2 tbsp dhana jeeru and B's 2 tsp; cumin: the other half of A's dhana jeeru
    // and its ½ tsp seed (B has none, so at half). Chilli powder ½ tsp (A) and 1 tsp (B); turmeric ¼ tsp in both.
    // Salt: A's ½–¾ tsp plus ½ tsp (6.75 g); B gives no amount, so A's is used for both. Only in A, each at half:
    // 1 cup fresh tomato purée (counted as raw tomato at USDA canned purée's 250 g a cup, density assumed), ¼ cup fresh
    // fenugreek leaves (spinach proxy, USDA 30 g a cup), 1½ tsp jaggery (USDA brown sugar 4.6 g a tsp packed), 1 tsp
    // each of ginger (2 g) and garlic paste (2.8 g), ½ tsp green chilli paste (3.1 g a tsp), 2 tsp lemon juice (USDA
    // 244 g a cup), ½ tsp mustard seed and 2 tbsp coriander leaves (USDA ¼ cup = 4 g). Only in B, at half: 1 tsp sugar
    // (marked optional; A sweetens too). Left out: B's 1 tsp garam masala and 1 tsp amchoor (no USDA entry), A's ¼ tsp
    // fenugreek seed (under 1 g) and hing (both).
    batch: [
      ['brinjal', 500], ['besan', 56.1], ['peanuts', 16.6], ['peanuts_roasted', 31.7], ['coconut_fresh', 21.5], ['sesame', 11.2],
      ['tomato', 114], ['methi_leaves', 3.41], ['turmeric', 1.08], ['coriander_powder', 6.02], ['cumin', 3.34],
      ['chilli_powder', 2.19], ['green_chilli', 0.71], ['ginger', 0.91], ['garlic', 1.27], ['jaggery', 3.14], ['sugar', 4.17],
      ['lemon_juice', 4.62], ['mustard_seed', 0.45], ['coriander_leaves', 0.91], ['salt', 6.13],
      // Both mix oil into the stuffing: 2–3 tbsp (A, 34 g, 6.2% of its brinjal) and 1 tbsp (B, 13.6 g, 5.4%); the mean
      // per 500 g, 28.9 g. Oil inside the filling, like moin in a dough, so it sits in the base and does not change with
      // the light, normal and heavy levels.
      ['oil_in_base', 28.9],
    ],
    cook: { veg: 'veg_stirfry', flour: 'flour_sauteed', legume: 'legume_fried', leafy: 'greens_stirfry' },
    rf: { tomato: 'tomato_boiled' },
    // Cooking oil: 2 tbsp (A, 27.2 g, 4.9% of its brinjal) and 2–3 tbsp (B, 34 g, 13.5%); the mean per 500 g, 46.1 g.
    // Neither names a kind, so groundnut oil. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 46.1, heavy_factor: 2 },
    yield: {
      factors: { brinjal: 0.76, tomato: 0.76, ginger: 0.76, green_chilli: 0.76, garlic: 0.87, methi_leaves: 0.86 },
      how: 'Both cook the stuffed brinjals covered on low heat in oil, with no water (A adds ¼ cup only if they stick), so brinjal keeps 76% of its weight (Bognár 2002, fruit vegetables stewed, 0.76 ± 0.09, the spec’s figure for brinjal; his egg-plants stewed is 0.80), and so do the tomato purée, ginger and chilli. Garlic keeps 87% (FSANZ AUSNUT, onion cooked transparent, leek and garlic, −13%) and fenugreek leaves 86% (FSANZ AUSNUT, leafy vegetables stewed, −14%). The stuffing’s besan, peanuts, coconut, sesame, spices, sweetener, lemon juice and salt keep theirs.',
    },
    servings: [katori(110, 'about 0.55 g/ml, judged: whole stuffed brinjals in their masala sit between boiled brinjal cubes (99 g a cup, USDA 169229, 0.42 g/ml) and cooked okra (160 g a cup, USDA 169261, 0.68 g/ml)')],
    sources: [
      { cite: "Mayuri's Jikoni, Bharela ringad nu shaak (stuffed brinjals)", url: 'https://mayuris-jikoni.com/wprm_print/bharela-ringad-nu-shaak-stuffed-brinjals' },
      { cite: "Binjal's Veg Kitchen, Bharwan baingan (Gujarati bharela ringan nu shaak)", url: 'https://binjalsvegkitchen.com/wprm_print/bharwan-baingan-gujarati-bharela-ringan-nu-shaak' },
      { cite: 'Indian Healthy Recipes, Eggplant curry: 250–300 g = 4 medium or 6 small eggplants (the piece size)', url: 'https://www.indianhealthyrecipes.com/eggplant-curry/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): fruit vegetables stewed' },
      { cite: 'FSANZ AUSNUT weight-change factors: onion (cooked transparent), leek and garlic, −13%; leafy vegetables stewed −14%' },
    ],
  },

  {
    id: 'ringan-no-olo',
    name: 'Ringan no olo',
    aliases: [
      'ringna no olo', 'ringan nu olo', 'ringan no oro', 'ringna no oro', 'ringan no bharto', 'ringan nu bharthu',
      'kathiawadi olo', 'kathiyawadi ringan no olo', 'baingan bharta', 'baingan ka bharta', 'baigan bharta', 'brinjal bharta',
      'eggplant bharta', 'roasted brinjal mash', 'roasted eggplant mash', 'રીંગણનો ઓળો', 'રીંગણ નો ઓળો', 'રીંગણાનો ઓળો',
      'बैंगन का भरता', 'बैंगन भरता', 'bharit', 'vangyache bharit', 'begun pora'],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g brinjal as bought. Mayuri's Jikoni (A) weighs about 300 g; Archana's Kitchen (B) uses 2 brinjals,
    // counted as USDA's 548 g eggplant each (piece size assumed), 1096 g. That agrees with B's own note that they give
    // about 2 cups of roasted pulp: 1096 g, peeled, less 40% on roasting is 550 g, about 2⅓ cups of mash at 1 g/ml.
    // B is scaled ×0.274, then both ×1.667. Both roast the brinjal and throw away the skin, so the batch holds the
    // peeled flesh: 500 g less USDA's peel share (458 of 548 g), 418 g (assumed to hold for a roasted skin). Onion:
    // 1 cup chopped (A, USDA 160 g) and 2 (B, medium, 110 g each); tomato 1 cup chopped (A, USDA 180 g) and 2 (B, USDA
    // medium, 123 g each); garlic 1 tbsp paste (A, USDA 2.8 g a tsp) and 4 cloves (B, 3 g each); ginger 1 tsp paste (A,
    // USDA 2 g) and "1 inch" grated (B, taken as 6 g, assumed as in pilot.mjs); green chilli 1 tsp paste (A, USDA ½ cup
    // chopped = 75 g, 3.1 g a tsp) and 3 (B, 4 g each). Chilli powder 1 tsp in both; turmeric ½ tsp (A) and ¼ tsp (B);
    // cumin 1 tsp seed (A) and ¼ tsp ground (B; its method also uses cumin seed, with no amount). Coriander leaves
    // 3 tbsp (A, USDA ¼ cup = 4 g) and 6 sprigs (B, USDA 9 sprigs = 20 g). Salt: A's 1–1½ tsp (7.5 g); B says "to
    // taste", so A's is used for both. Only in A, at half: ½ tsp mustard seed. Only in B, at half: 1 tsp coriander
    // powder and 2 tbsp curd (USDA whole-milk yogurt 245 g a cup). Left out: garam masala, A's ¼ tsp fenugreek seed
    // and hing, B's bay leaves and cinnamon, and A's unmeasured oil rubbed on the brinjal before roasting (most of it
    // goes with the skin).
    batch: [
      ['brinjal', 418], ['onion', 184], ['tomato', 206], ['garlic', 9.74], ['ginger', 3.04], ['green_chilli', 5.34],
      ['chilli_powder', 1.91], ['turmeric', 1.42], ['cumin', 1.87], ['mustard_seed', 0.83], ['coriander_powder', 0.41],
      ['yogurt', 3.49], ['coriander_leaves', 5.53], ['salt', 12.5],
      // A cooks in two fats, 1 tbsp oil and 2 tbsp ghee; the smaller, the oil (13.6 g; B has none, so at half, ×1.667),
      // goes in the base, as the spec says for two cooking fats.
      ['oil_in_base', 11.3],
    ],
    cook: { veg: 'veg_stirfry', dairy: 'milk_heated' },
    rf: { brinjal: 'veg_baked', tomato: 'tomato_boiled' },
    // Ghee: 2 tbsp in both (25.6 g): 8.5% of A's brinjal and 2.3% of B's; the mean per 500 g, 27.2 g. Heavy is ×2
    // (assumed: no published restaurant figure found).
    fat: { type: 'ghee', g: 27.2, heavy_factor: 2 },
    yield: {
      factors: { brinjal: 0.6, onion: 0.87, garlic: 0.87, tomato: 0.76, ginger: 0.76, green_chilli: 0.76 },
      water_g: 100,
      how: 'The brinjal is roasted (A in the oven, B in the oven or on a flame), so its flesh keeps 60% of its weight (FSANZ AUSNUT, eggplant grilled, −40%); the mash then only warms through in the masala. Onion and garlic keep 87% (FSANZ AUSNUT, onion cooked transparent, leek and garlic, −13%), tomato, ginger and chilli 76% (Bognár 2002, fruit vegetables stewed); spices, curd and salt keep theirs. A’s ½ cup of water (at half, ×1.667: 100 g) is taken to cook off.',
    },
    servings: [katori(195, 'mashed boiled hubbard squash 236 g per cup (USDA SR Legacy 169297), about 0.98 g/ml, the closest analysed vegetable mash')],
    sources: [
      { cite: "Mayuri's Jikoni, Baigan bharta (mashed eggplant curry)", url: 'https://mayuris-jikoni.com/2019/01/12/eggplant-curry-baigan-bharta/' },
      { cite: "Archana's Kitchen, Ringna no olo (Kathiawadi roasted eggplant)", url: 'https://www.archanaskitchen.com/ringna-no-olo-a-kathiawadi-gujarati-style-roasted-eggplant' },
      { cite: 'FSANZ AUSNUT weight-change factors: eggplant grilled −40%; onion (cooked transparent), leek and garlic, −13%' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): fruit vegetables stewed' },
    ],
  },
];
