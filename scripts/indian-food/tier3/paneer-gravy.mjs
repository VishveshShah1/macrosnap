// Tier 3, Punjabi: paneer in gravy (palak, shahi, butter masala, kadai, matar). Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier3/paneer-gravy.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Every batch is per 250 g paneer, the
// main ingredient: each recipe is scaled so its paneer weighs 250 g, then the two are averaged (RECIPE-SPEC). Ranges
// count at their middle. Conversions follow RECIPE-SPEC.md's table (oil 4.5 g a teaspoon and 13.6 g a tablespoon; ghee
// 4.3 g and 12.8 g; salt 6 g a teaspoon; turmeric 3.0 g, chilli powder 1.8 g, coriander powder 1.8 g and cumin 2.1 g a
// teaspoon; sugar 4.2 g a teaspoon; yogurt 245 g a cup; onion 110 g medium and 150 g large; a garlic clove 3 g; an
// Indian green chilli about 4 g; cups of 240 ml). Other USDA measures used: chopped onion 160 g a cup; chopped tomato
// 180 g a cup and a medium tomato 123 g (piece size assumed); ginger 2 g and garlic 2.8 g a teaspoon; heavy and light
// cream 15 g a tablespoon; butter 14.2 g a tablespoon; tomato paste 16 g a tablespoon; coriander seed 5 g a tablespoon;
// fennel seed 2 g a teaspoon; raw peas 145 g a cup; chopped green pepper 149 g a cup and sliced 92 g a cup, a large one
// 164 g; coriander leaves 4 g per ¼ cup (1 g a tablespoon). Ginger "1 inch" is 6 g, as tiers 1 and 2 take it
// (assumed), unless a recipe weighs it. Ginger-garlic paste is half ginger and half garlic by volume (assumed, as tier 2
// does). Whole cashews: USDA's raw cashew has no per-nut weight, so Indian Healthy Recipes' own weighing is used (12 for
// 23 g in its shahi paneer, 1.92 g each) wherever a recipe counts them. Almonds 1.2 g each (USDA).
//
// Fats (RECIPE-SPEC, tier 3): each recipe's fats are kept as it names them and each fat is averaged on its own (a fat
// only one recipe uses counts at half). The larger mean is the oil level; the smaller goes in the batch as part of the
// base (`oil_in_base_sunflower`, `ghee_in_dough`, `butter_unsalted`). "Oil" with no kind, and Cook with Manali's avocado
// oil, count as sunflower oil (tier 3; assumed). Cream and cashew or almond paste are base, never the oil level. Heavy is
// ×2 everywhere (assumed: no published restaurant figure).
//
// Paneer is the `paneer` key (queso fresco standing in, with a paneer label's sodium), simmered in the gravy:
// rf cheese_cooked. Left out of every dish (no USDA entry, or under about 1 g a batch): garam masala, kasuri methi
// (about 1 g a batch, left out as tier 1 leaves out curry leaves), hing, bay leaf, kewra water, saffron strands, and
// the whole spices of a tempering (cloves, cardamom pods, cinnamon stick, peppercorns); each dish names its own.
// Garnishes (coriander leaves on top, ginger julienne, a swirl of cream, lemon wedges) are left out.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });
const PANEER_NOTE =
  'Paneer is counted as USDA queso fresco (USDA never analysed paneer; queso fresco is the closest fresh cheese on water, protein and fat) with the sodium of a paneer label, so its vitamins and minerals are a cheese’s, not paneer’s own, and its amino acids show as not measured.';

export const DISHES = [
  {
    id: 'palak-paneer',
    name: 'Palak paneer',
    aliases: [
      'saag paneer', 'sag paneer', 'saag panir', 'palak panir', 'paalak paneer', 'palak paneer curry', 'paneer palak',
      'ਪਾਲਕ ਪਨੀਰ', 'ਸਾਗ ਪਨੀਰ', 'पालक पनीर', 'साग पनीर', 'spinach paneer', 'spinach paneer curry',
      'spinach and cottage cheese curry',
    ],
    group: 'Paneer and sabzi',
    processing: 'whole', // paneer is milk curdled with acid, unsalted, cooked at home with fresh vegetables
    refined_carbs: false,
    // Per 250 g paneer. Both recipes weigh spinach and paneer, and both blanch the spinach and drain it before it is
    // puréed. Veg Recipes of India (A): 250 g spinach and 200–250 g paneer (taken as 225 g), ×1.1111. Cook with Manali
    // (B): 350 g spinach and 225 g paneer, ×1.1111. Spinach 277.8 g (A) and 388.9 g (B), mean 333.3 g. Onion: ⅓ cup
    // chopped (A, 53.3 g) and 1 large (B, 150 g). Tomato: ⅓ cup chopped (A, 60 g) and 1 medium (B, 123 g). Garlic: 1–2
    // cloves in A's purée (taken as 1½) and 1 tsp chopped, 7.3 g; 5 large cloves in B, taken at 3 g each (15 g). Ginger
    // 1 inch in both. Green chilli 1–2 (A, taken as 1½) and 1 (B). Turmeric ¼ tsp in both; chilli powder ½ tsp (A) and
    // ¼ tsp (B). Cream: A's "2 tbsp low-fat or 1 tbsp heavy cream" is taken as its heavy option (15 g), so heavy cream
    // covers both recipes; B's 2–3 tbsp heavy cream (37.5 g). Only in A, at half: ½ tsp cumin seed. Only in B, at half:
    // 3 raw cashews blended into the purée (optional, part of the gravy; 5.75 g). Salt: A says "as required", so B's
    // ¾ tsp is used for both; the salt in both recipes' blanching water drains away with it and is left out. Left out:
    // A's bay leaf, hing, ¼–½ tsp garam masala and 1 tsp kasuri methi; B's ¾–1 tsp garam masala, ½ tbsp kasuri methi and
    // its lemon juice "to taste" (no amount in either recipe: A's lemon is a garnish).
    batch: [
      ['paneer', 250], ['spinach', 333.3], ['onion', 112.96], ['tomato', 101.67], ['garlic', 12.39], ['ginger', 6.67],
      ['green_chilli', 5.56], ['cumin', 0.58], ['turmeric', 0.83], ['chilli_powder', 0.75], ['cashews', 3.19],
      ['cream', 29.17], ['salt', 5.0],
    ],
    // The spinach is blanched, its water thrown away, then simmered in the gravy. USDA's leafy classes have no drained
    // row, so greens_boiled (cooking water kept) is used: an upper bound for what leaches into the blanching water.
    cook: { veg: 'veg_boiled', leafy: 'greens_boiled', dairy: 'milk_heated' },
    rf: { paneer: 'cheese_cooked', tomato: 'tomato_boiled' },
    // Oil: 2 tbsp (A, 27.2 g; ×1.1111 = 30.2 g; A says oil, ghee or butter) and 1½ tbsp avocado oil (B, 20.4 g; ×1.1111 =
    // 22.7 g); mean 26.4 g, as sunflower oil (assumed).
    fat: { type: 'sunflower_oil', g: 26.4, heavy_factor: 2 },
    yield: {
      water_g: 116.7,
      loss_pct: 10,
      how: 'Everything plus the gravy water (½ cup in both, ×1.1111 = 133.3 g), less the water the spinach loses in blanching (Bognár 2002, spinach boiled, weight yield 0.95 ± 0.07, n = 6: 5% of 333.3 g = 16.7 g, taken off the water: 116.7 g); then 10% boiled off in the short simmer (6–7 min open in A, 10 min covered in B; assumed, as for tier 2’s gravy sabzi). The blanching and ice-bath water is drained in both, so it is not counted.',
    },
    servings: [katori(205, 'about 1.03 g/ml (assumed: paneer cubes in a thick puréed gravy, as tier 2’s gravy sabzi)')],
    estimated: `${PANEER_NOTE} The spinach’s blanching water is thrown away, but no USDA retention class for greens covers that, so its water-soluble vitamins and minerals are an upper bound.`,
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Palak paneer', url: 'https://www.vegrecipesofindia.com/palak-paneer/' },
      { cite: 'Cook with Manali, Palak paneer (from scratch)', url: 'https://www.cookwithmanali.com/palak-paneer/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): spinach, boiled, 0.95 ± 0.07 (n = 6)' },
    ],
  },

  {
    id: 'shahi-paneer',
    name: 'Shahi paneer',
    aliases: [
      'shahi panir', 'shahi paneer curry', 'shahi paneer masala', 'shahi paneer gravy', 'mughlai shahi paneer',
      'shahi paneer white gravy', 'ਸ਼ਾਹੀ ਪਨੀਰ', 'शाही पनीर', 'royal paneer curry', 'paneer in cashew cream gravy',
    ],
    group: 'Paneer and sabzi',
    processing: 'whole',
    refined_carbs: false,
    // Per 250 g paneer. Both recipes make the white gravy: onion, ginger, garlic, cashews and almonds cooked and ground
    // to a paste, then yogurt and cream (no tomato; Indian Healthy Recipes lists tomato as optional and says it uses
    // none). Indian Healthy Recipes (A) weighs most things: 225–250 g paneer (taken as 237.5 g), ×1.0526; Cook with Manali
    // (B) 225 g paneer, ×1.1111. Onion: 170 g (A) and 1 medium (B, 110 g). Cashews: 12 weighed at 23 g (A) and 10 (B,
    // at A's 1.92 g each). Almonds: 10 weighed at 12 g (A) and 10 (B, USDA 1.2 g each). Ginger 8 g (A) and 1 inch (B);
    // garlic 4 large cloves weighed at 12 g (A) and 4 cloves (B, 12 g). Green chilli 1 in both (A's is optional, cooked
    // in the paste). Yogurt: 130 g (A) and ¼ cup (B). Heavy cream: 3 tbsp (A, optional, stirred in) and 2–2.5 tbsp (B).
    // Chilli powder ¼–½ tsp Kashmiri (A) and ⅛ tsp (B); black pepper ⅛–¼ tsp (A) and ⅛ tsp (B; USDA ground 2.3 g a tsp).
    // Only in A, at half: ½ tsp shahi jeera (A allows cumin, so counted as cumin seed) and ¼ tsp turmeric. Only in B,
    // at half: 1 tsp coriander powder and ¾ tsp sugar. Salt ½ tsp (A) and ½–¾ tsp (B). Left out: the cardamoms (2–3 in
    // A's paste, 4–5 pods boiled into B's, under 1 g), bay leaf, cinnamon and cloves in both, the garam masala (A ¾–1 tsp,
    // B ¼ tsp), B's ⅛ tsp cardamom powder, and the optional saffron and kewra water.
    batch: [
      ['paneer', 250], ['onion', 150.58], ['cashews', 22.75], ['almonds', 12.98], ['ginger', 7.54], ['garlic', 12.98],
      ['green_chilli', 4.33], ['yogurt', 102.45], ['cream', 42.43], ['chilli_powder', 0.48], ['black_pepper', 0.39],
      ['cumin', 0.55], ['turmeric', 0.39], ['coriander_powder', 1.0], ['sugar', 1.75], ['salt', 3.66],
      // B's second fat: it heats 1 tbsp oil with its 1 tbsp ghee. Oil is used only by B, so it counts at half (13.6 g,
      // ×1.1111 = 15.1 g; 7.56 g), the smaller of the two mean fats: part of the base (avocado oil, as sunflower).
      ['oil_in_base_sunflower', 7.56],
    ],
    cook: { veg: 'veg_boiled', dairy: 'milk_heated' },
    rf: { paneer: 'cheese_cooked' },
    // Ghee: A's 3 tbsp "ghee or oil" (1 to fry the nuts and onion, 2 for the gravy) is counted as ghee, the fat it names
    // first and the usual one for this dish (38.4 g; ×1.0526 = 40.4 g); B's 1 tbsp ghee (12.8 g; ×1.1111 = 14.2 g); mean
    // 27.3 g, the larger of the two mean fats.
    fat: { type: 'ghee', g: 27.3, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -14,
      water_g: 613.6,
      how: 'What went in (ingredients, the gravy water and the ghee) less 14% as eaten: FSANZ AUSNUT weight-change factor for oil-, cream- or cheese-based savoury sauces (white sauce, cheese sauce etc.), homemade, simmered; that a cashew, yogurt and cream gravy loses what such a sauce loses is assumed. Both recipes cook the gravy down: A covered until thick with fat showing, B with a 15–20 minute open boil before blending. Water: A ⅓ cup to blend, 3–4 tbsp to deglaze (taken as 3½) and ¾–1 cup for the gravy (taken as ⅞), 342.5 g, ×1.0526 = 360.5 g; B 3–3.5 cups in all (taken as 3¼, 780 g, ×1.1111 = 866.7 g): the 2–2.5 cups the onion and nuts boil in are blended with them (B drains none, so all of it is counted, and the open boil is taken to be within FSANZ’s 14%), then ½–1 cup more. Mean 613.6 g.',
    },
    servings: [katori(205, 'about 1.03 g/ml (assumed: paneer in a smooth cream gravy, as tier 2’s gravy sabzi)')],
    estimated: PANEER_NOTE,
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Shahi paneer (restaurant style)', url: 'https://www.indianhealthyrecipes.com/shahi-paneer-recipe/' },
      { cite: 'Cook with Manali, Shahi paneer', url: 'https://www.cookwithmanali.com/shahi-paneer/' },
      { cite: 'FSANZ AUSNUT weight-change factors: pasta and simmer sauces, oil-, cream- or cheese-based (savoury sauces including white sauce, cheese sauce etc., homemade), simmered, −14%' },
    ],
  },

  {
    id: 'paneer-butter-masala',
    name: 'Paneer butter masala',
    aliases: [
      'paneer makhani', 'paneer makhni', 'makhani paneer', 'butter paneer', 'paneer makhanwala', 'panir butter masala',
      'paneer butter masala curry', 'ਪਨੀਰ ਬਟਰ ਮਸਾਲਾ', 'ਪਨੀਰ ਮੱਖਣੀ', 'पनीर बटर मसाला', 'पनीर मखनी', 'बटर पनीर',
      'पनीर मखनवाला', 'butter paneer masala', 'paneer in butter tomato gravy',
    ],
    group: 'Paneer and sabzi',
    processing: 'whole',
    refined_carbs: false,
    // Per 250 g paneer. Both recipes weigh nearly everything: Indian Healthy Recipes (A) 250–300 g paneer (taken as
    // 275 g), ×0.9091; Cook with Manali (B) 250 g, ×1. Onion and tomato are cooked with the cashews, blended, and
    // simmered in butter. Tomato 350 g (A) and 460 g (B); onion 130 g and 180 g; ginger 10 g and 15 g; garlic 12 g and
    // 25 g. Cashews: 15 weighed at 30 g (A) and 10–15 (B, taken as 12.5, at 1.92 g each). Chilli powder: ¾–1 tsp
    // Kashmiri (A) and ½ tsp each of red and Kashmiri (B). Sugar: 1 tsp jaggery or sugar (A, optional, stirred in;
    // counted as sugar) and 1 tsp (B). Salt 1 tsp (A) and ¾ tsp (B). Heavy cream: 3–4 tbsp in both (taken as 3½, 52.5 g);
    // A keeps 1 tbsp of its cream for garnish, so 2½ tbsp count from A. Only in A, at half: 1 tsp coriander powder
    // (optional, cooked in). Only in B, at half: ½–1 tbsp tomato paste (optional, cooked in; taken as ¾ tbsp, 12 g).
    // Left out: the cardamoms in A, the bay leaf, cinnamon and cloves in both, the garam masala (A ¾–1 tsp, B ½ tsp),
    // B's ¼ tsp cardamom powder, the kasuri methi (A ½ tbsp, B 2 tsp) and the coriander-leaf garnish. A strains its
    // purée into the pan; what stays in the strainer is not taken off (assumed negligible).
    batch: [
      ['paneer', 250], ['tomato', 389.09], ['onion', 149.09], ['ginger', 12.05], ['garlic', 17.95], ['cashews', 25.62],
      ['chilli_powder', 1.62], ['coriander_powder', 0.82], ['tomato_paste', 6.0], ['sugar', 4.01], ['cream', 43.3],
      ['salt', 4.98],
      // The second fat: oil, 1 tbsp in A (13.6 g, ×0.9091 = 12.4 g) to fry the onion and tomato, and 2 tsp of avocado
      // oil in B (9.0 g); mean 10.7 g, smaller than the butter: part of the base, as sunflower oil (assumed).
      ['oil_in_base_sunflower', 10.68],
    ],
    cook: { veg: 'veg_boiled', dairy: 'milk_heated' },
    rf: { paneer: 'cheese_cooked', tomato: 'tomato_boiled' },
    // Butter, the larger fat: 2 tbsp unsalted in both, which A weighs at 30 g (×0.9091 = 27.3 g) and B leaves at USDA's
    // 14.2 g a tbsp (28.4 g); mean 27.8 g. Both use unsalted butter, but the oil levels have only salted butter (USDA
    // 173410), which adds about 180 mg sodium to the batch (under 0.2 g salt against 5 g in it).
    fat: { type: 'butter', g: 27.8, heavy_factor: 2 },
    yield: {
      water_g: 283.6,
      loss_pct: 10,
      how: 'Everything plus the water (A: 1 cup to blend and ½ cup for the gravy, 360 g, ×0.9091 = 327.3 g; B: 1 cup the onion and tomato cook in, 240 g; mean 283.6 g), less 10% boiled off (assumed, as for tier 2’s gravy sabzi): both cook covered, A 10–12 minutes and B 15 minutes before blending.',
    },
    servings: [katori(205, 'about 1.03 g/ml (assumed: paneer in a smooth tomato-cream gravy, as tier 2’s gravy sabzi)')],
    estimated: PANEER_NOTE,
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Paneer butter masala', url: 'https://www.indianhealthyrecipes.com/paneer-butter-masala-restaurant-style/' },
      { cite: 'Cook with Manali, Paneer butter masala', url: 'https://www.cookwithmanali.com/paneer-butter-masala-recipe/' },
    ],
  },

  {
    id: 'kadai-paneer',
    name: 'Kadai paneer',
    aliases: [
      'kadhai paneer', 'karahi paneer', 'kadai panir', 'kadhai panir', 'paneer kadai', 'paneer karahi', 'kadai paneer masala',
      'kadai paneer gravy', 'kadai paneer sabzi', 'ਕੜਾਹੀ ਪਨੀਰ', 'कड़ाही पनीर', 'कढ़ाई पनीर', 'paneer capsicum masala',
      'paneer with peppers and onion',
    ],
    group: 'Paneer and sabzi',
    processing: 'whole',
    refined_carbs: false,
    // Per 250 g paneer. Both recipes grind a kadai masala of coriander seed and dried red chillies, cook chopped onion
    // and tomato down, and add capsicum, paneer and ½ cup water for a semi-dry dish. Veg Recipes of India (A) weighs
    // 250 g paneer, 90 g onion and 400 g tomato, ×1; Cook with Manali (B) 225 g paneer, 150 g onion and 450 g tomato,
    // ×1.1111. Capsicum: ¾–1 cup thinly sliced (A, taken as ⅞ cup, USDA sliced 92 g a cup, 80.5 g) and 1 large green
    // pepper (B, USDA 164 g). Kadai masala: A grinds 1½ tbsp coriander seed and 5–6 Kashmiri dried chillies (taken as
    // 5½, USDA sun-dried chilli 0.5 g each, counted as chilli powder) and uses it all; B grinds 2 tbsp coriander seed,
    // 2 dried chillies, 1 tsp fennel seed, 4 cardamoms and 3 cloves and uses 3–4 tsp of it (taken as 3½ tsp of about 8 tsp
    // the whole spices fill, so 0.4375 of each; the ground masala filling the volume of its seeds is assumed). Ginger-garlic
    // paste 2 tsp in both. Ginger julienne: 1 inch stirred in at the end (A) and half of 1 inch cooked in (B; its other
    // half is a garnish). Green chilli 1–2 (A, taken as 1½) and 1 (B). Chilli powder: B's ¾ tsp Kashmiri beside the
    // chillies of both masalas. Only in A, at half: 2 tbsp coriander leaves stirred in at the end (B's are a garnish).
    // Only in B, at half: 1 tbsp tomato paste (optional, cooked in), 2 tbsp heavy cream, 1 tsp sugar and the fennel of
    // its masala. Salt: A says "as required", so B's ¾ tsp is used for both. Left out: A's ½ tsp and B's ¼ tsp garam
    // masala, the 1 tsp kasuri methi in both, and B's cardamoms and cloves (under 1 g in the share used).
    batch: [
      ['paneer', 250], ['tomato', 450], ['onion', 128.33], ['bell_pepper', 131.36], ['green_chilli', 5.22],
      ['ginger', 6.78], ['garlic', 2.96], ['coriander_powder', 6.18], ['chilli_powder', 2.37], ['fennel_seed', 0.49],
      ['tomato_paste', 8.89], ['cream', 16.67], ['sugar', 2.33], ['coriander_leaves', 1.0], ['salt', 5.0],
      // B's second fat: 1 tbsp unsalted butter melted with its 1 tbsp oil. Butter is used only by B, so it counts at
      // half (14.2 g, ×1.1111 = 15.8 g; 7.89 g), smaller than the mean oil: part of the base.
      ['butter_unsalted', 7.89],
    ],
    cook: { veg: 'veg_stirfry', dairy: 'milk_heated' },
    rf: { paneer: 'cheese_cooked', tomato: 'tomato_fried' },
    // Oil: 3 tbsp (A, 40.8 g) and 1 tbsp avocado oil (B, 13.6 g; ×1.1111 = 15.1 g); mean 28.0 g, as sunflower oil
    // (assumed).
    fat: { type: 'sunflower_oil', g: 28.0, heavy_factor: 2 },
    // A semi-dry dish, so it takes the vegetable factors of tier 2's semi-dry sabzi (aloo shimla mirch) rather than a
    // gravy's water and boil-off.
    yield: {
      factors: { tomato: 0.76, bell_pepper: 0.74, onion: 0.87, garlic: 0.87, ginger: 0.76, green_chilli: 0.76 },
      water_g: 126.7,
      how: 'A cooks its tomatoes down to a paste in the open kadai before the capsicum and ½ cup of water go in; B cooks its tomatoes soft, then covers the capsicum and paneer with ½ cup of water for 5–6 minutes; both end semi-dry. Capsicum keeps 74% of its weight (Bognár 2002, paprika stew, 0.74 ± 0.03); tomato, ginger and chilli 76% (Bognár 2002, fruit vegetables stew, 0.76 ± 0.09); onion and garlic 87% (FSANZ AUSNUT, onion cooked transparent, leek and garlic, −13%); paneer, cream, spices and salt keep theirs. The water (½ cup in both; B ×1.1111 = 133.3 g; mean 126.7 g) is within those factors, as for tier 2’s semi-dry sabzi.',
    },
    servings: [
      katori(170, 'about 0.85 g/ml, judged: paneer, capsicum and onion in a thick masala, denser than cooked chopped green pepper alone (USDA 135 g a cup, 0.57 g/ml) and lighter than a pourable gravy (about 1.03 g/ml)'),
    ],
    estimated: PANEER_NOTE,
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Kadai paneer (restaurant style)', url: 'https://www.vegrecipesofindia.com/kadai-paneer-recipe-kadai-paneer/' },
      { cite: 'Cook with Manali, Kadai paneer', url: 'https://www.cookwithmanali.com/kadai-paneer/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): paprika, stew, 0.74 ± 0.03; fruit vegetables, stew, 0.76 ± 0.09' },
      { cite: 'FSANZ AUSNUT weight-change factors: onion (cooked transparent), leek and garlic, boiled, baked, pan fried, stewed, −13%' },
    ],
  },

  {
    id: 'matar-paneer',
    name: 'Matar paneer',
    aliases: [
      'mutter paneer', 'mattar paneer', 'matar panir', 'mutter panir', 'paneer matar', 'paneer mutter', 'matar paneer curry',
      'matar paneer ki sabzi', 'matar paneer ki sabji', 'punjabi matar paneer', 'ਮਟਰ ਪਨੀਰ', 'मटर पनीर', 'मटर पनीर की सब्जी',
      'peas paneer', 'peas and paneer curry', 'green peas paneer curry',
    ],
    group: 'Paneer and sabzi',
    processing: 'whole',
    refined_carbs: false,
    // Per 250 g paneer: Indian Healthy Recipes (A) and Cook with Manali (B) both use 250 g, so neither is scaled. Both
    // cook onion, tomato and cashews, blend them, fry the paste with spices and simmer it with peas and water. Tomato
    // 340 g (A) and 385 g (B); onion 110 g and 230 g (both weighed). Peas: 1 cup weighed at 160 g (A, fresh or frozen)
    // and ¾ cup frozen (B, USDA frozen peas 134 g a cup, 100.5 g), both counted as raw peas (`peas` key). Cashews: 12
    // weighed at 20 g (A) and 5–6 (B, taken as 5½, at 1.92 g each). Garlic: 3 cloves weighed at 8 g and ginger 8 g (A);
    // 2 tsp ginger-garlic paste (B). Green chilli 1 in both (optional in A). Cumin seed ¾ tsp and turmeric ¼ tsp in both;
    // Kashmiri chilli powder ¾–1 tsp (A) and ¾ tsp (B); coriander powder ½–¾ tsp (A) and 1 tsp (B). Heavy cream: ¼ cup
    // (A, optional, stirred in; 4 tbsp, 60 g) and 1–2 tbsp (B, optional: offered in its last step, next to the garnish, as
    // something to add if you like, but listed as an ingredient and not called a garnish, so counted). Salt: ½ tsp plus ¼–⅓ tsp to adjust
    // at the end (A, both counted, 4.75 g) and 1 tsp (B). Only in A, at half: ¼–⅓ cup yogurt blended into the paste
    // (optional, part of the gravy) and 1 tsp sugar (optional). Only in B, at half: ¼ tsp fennel powder and 1 tbsp tomato
    // paste (optional, cooked in). Left out: A's cardamoms, cinnamon, bay leaf, ¾–1 tsp garam masala, 1 tsp kasuri methi
    // and coriander-leaf garnish; B's ¼ tsp garam masala, cardamom powder, 1 tsp kasuri methi and cilantro garnish; and
    // A's optional step of frying the paneer in ½ tbsp more ghee (a method option, not part of its standard dish).
    batch: [
      ['paneer', 250], ['tomato', 362.5], ['onion', 170], ['peas', 130.25], ['garlic', 5.4], ['ginger', 5.0],
      ['cashews', 15.27], ['green_chilli', 4], ['cumin', 1.58], ['turmeric', 0.75], ['chilli_powder', 1.46],
      ['coriander_powder', 1.46], ['yogurt', 35.73], ['sugar', 2.1], ['fennel_seed', 0.25], ['tomato_paste', 8],
      ['cream', 41.25], ['salt', 5.38],
      // The second fat, ghee: A's 1½ tbsp "ghee or oil" for the gravy, counted as ghee, the fat it names first (19.2 g),
      // and B's 1 tbsp ghee (12.8 g); mean 16.0 g, smaller than the mean oil: part of the base.
      ['ghee_in_dough', 16.0],
    ],
    cook: { veg: 'veg_boiled', dairy: 'milk_heated' },
    rf: { paneer: 'cheese_cooked', tomato: 'tomato_boiled' },
    // Oil: 1 tbsp in A (13.6 g) to fry the onion and tomato, and 2½ tbsp in B (34.0 g, split between the onion and the
    // paste); mean 23.8 g, the larger of the two fats, as sunflower oil (assumed; B's is plain oil).
    fat: { type: 'sunflower_oil', g: 23.8, heavy_factor: 2 },
    yield: {
      water_g: 285,
      loss_pct: 10,
      how: 'Everything plus the gravy water (1–1¼ cups in A, taken as 1⅛, 270 g; 1¼ cups in B, 300 g; mean 285 g), less 10% boiled off (assumed, as for tier 2’s gravy sabzi): A simmers 10–12 minutes partly covered, B 3 minutes.',
    },
    servings: [katori(205, 'about 1.03 g/ml (assumed: paneer and peas in a medium onion-tomato gravy, as tier 2’s gravy sabzi)')],
    estimated: PANEER_NOTE,
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Matar paneer (mutter paneer)', url: 'https://www.indianhealthyrecipes.com/matar-paneer-mutter-masala/' },
      { cite: 'Cook with Manali, Matar paneer', url: 'https://www.cookwithmanali.com/matar-paneer/' },
    ],
  },
];
