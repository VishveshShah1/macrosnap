// Tier 3, Punjabi: sarson da saag, shalgam di sabzi and sabut masoor di dal. Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier3/saag-sabzi.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 4.5 g a teaspoon and 13.6 g a tablespoon, mustard oil included; ghee 4.3 g and 12.8 g; salt 6 g a
// teaspoon; turmeric 3.0 g, chilli powder 1.8 g, coriander powder 1.8 g and cumin 2.1 g a teaspoon; a garlic clove
// 3 g; an Indian green chilli about 4 g; jaggery 4.6 g a teaspoon; onion 110 g medium and 150 g large; cups of
// 240 ml); any other measure names its USDA food. Ginger by the inch is 6 g an inch (assumed, as tiers 1 and 2 do);
// ginger-garlic paste is half ginger (USDA 2 g a tsp) and half garlic (USDA 2.8 g a tsp), the split tier 2 assumes.
// "Oil" with no kind is sunflower oil (RECIPE-SPEC, tier 3; assumed). Hing, garam masala, kasuri methi, amchur, bay
// leaf and one to three dried red chillies are left out (no USDA entry, or under about 1 g) and named in each dish.
//
// Not built (2026-12-08): Aloo wadiyan. Every recipe found counts its Amritsari wadis by the piece (Piping Pot Curry
// 2, about ¾ cup crushed; Chefadora 2 with 500 g potato; Maayeka 4; Ranveer Brar 4–5; Sanjeev Kapoor 5–6 and 8–10;
// Aahaaram 8–10 one-inch wadis), and no page gives a wadi's weight: not the recipes' full text, no USDA branded or
// Open Food Facts product with a piece serving, and three web searches. Without it the wadi, the dish's protein, can't
// be put in grams.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

export const NEW_INGREDIENTS = {
  turnip: { fdc: 170465, water: 91.9, rf: 'root' }, // Turnips, raw (shalgam)
};

export const DISHES = [
  {
    id: 'sarson-da-saag',
    name: 'Sarson da saag',
    aliases: [
      'sarson ka saag', 'sarson da sag', 'sarson ka sag', 'sarson saag', 'sarson ki saag', 'sarso ka saag', 'sarson da saag punjabi',
      'punjabi sarson ka saag', 'ਸਰ੍ਹੋਂ ਦਾ ਸਾਗ', 'सरसों का साग', 'सरसों दा साग', 'mustard greens saag', 'mustard greens curry',
      'mustard leaves curry', 'punjabi mustard greens',
    ],
    group: 'Paneer and sabzi',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g mustard greens, pressure cooked with water, blended coarse, thickened with makki atta and finished with a
    // ghee tadka. Both weigh the greens. Cook with Manali (A): 250 g mustard greens and 250 g "mixed greens" (its author
    // used spinach, turnip greens and collards, with no split), scaled ×2; all of the mixed greens count as spinach
    // (assumed). Spice Up the Curry (B): 1 lb mustard leaves, ½ lb spinach and ½ lb bathua (453.6 g and 226.8 g each),
    // scaled ×1.1023; bathua has no USDA entry and counts as spinach (the closest analysed tender leaf). So the other
    // greens are 500 g in both. Onion: 1 medium in the saag and 1 medium in the tadka (A, 220 g, ×2 = 440 g) and 1
    // medium, 1 cup chopped, in the tadka (B, USDA 160 g a cup, ×1.1023 = 176.4 g); mean 308.2 g. Garlic: 5–6 large
    // cloves in the saag and 3–4 in the tadka (A, taken as 9 cloves, 27 g, ×2 = 54 g) and 7–8 plus 4 cloves (B, 11.5
    // cloves, 34.5 g, ×1.1023 = 38.0 g); mean 46.0 g. Ginger 1 inch in both (6 g; ×2 = 12 g and ×1.1023 = 6.6 g). Green
    // chillies 2 (A, ×2 = 16 g) and 5–6 (B, 22 g, ×1.1023 = 24.3 g). Makki atta (maize flour, USDA corn flour 117 g a
    // cup, 7.3 g a tbsp): 2 tbsp (A, in its method, ×2 = 29.3 g) and ¼ cup (B, 29.3 g, ×1.1023 = 32.2 g); mean 30.75 g.
    // Salt 1 tsp (A, ×2 = 12 g) and 1¼ tsp (B, 7.5 g, ×1.1023 = 8.3 g). A alone, each at half: 2 medium tomatoes (USDA
    // 123 g each, piece size assumed, ×2 = 492 g), 3 inches of white radish, which A gives as about ½ cup chopped (USDA oriental radish
    // 116 g a cup, ×2 = 116 g), ½ tsp chilli powder and ½ tsp coriander powder (×2 = 1.8 g each). B alone, at half:
    // 1½ tsp jaggery (6.9 g, ×1.1023 = 7.6 g) and 1 tsp cumin seed (×1.1023 = 2.3 g). Left out: hing (both), A's ½ tsp
    // garam masala, and the dried red chillies (2 in A, 3 in B).
    batch: [
      ['mustard_greens', 500], ['spinach', 500], ['onion', 308.2], ['garlic', 46.02], ['ginger', 9.31],
      ['green_chilli', 20.13], ['tomato', 246], ['radish', 58], ['maize_flour', 30.75], ['jaggery', 3.81],
      ['chilli_powder', 0.9], ['coriander_powder', 0.9], ['cumin', 1.16], ['salt', 10.14],
    ],
    cook: { leafy: 'greens_boiled', veg: 'veg_boiled', root: 'root_boiled', bread: 'flour_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // The ghee tadka is the cooking fat: 2–3 tbsp (A, taken as 2½, 32 g, ×2 = 64 g) and 3–4 tbsp (B, taken as 3½,
    // 44.8 g, ×1.1023 = 49.4 g); mean 56.7 g. White butter (makhan) put on top at the table is not part of the dish: it
    // is the separate Makhan add-on (tier 1 ADDONS), logged on its own. Heavy is ×2 (assumed: no published restaurant
    // figure found).
    fat: { type: 'ghee', g: 56.69, heavy_factor: 2 },
    yield: {
      water_g: 459.2,
      loss_pct: 10,
      how: 'Everything plus the water the greens are pressure cooked in (A 1½ cups, ×2 = 720 g; B ¾ cup, ×1.1023 = 198.4 g; mean 459.2 g), which stays in the saag, less 10% boiled off (assumed, as for tier 2’s gravy sabzis). A simmers the blended saag 20–25 minutes and B 5 minutes; FSANZ AUSNUT gives −21% for a long-stewed vegetable curry, which would make the saag about 14% denser than counted here (about 65 kcal per 100 g instead of 57).',
    },
    servings: [katori(200, 'a smooth, thick greens purée, about 1.0 g/ml (assumed: it holds no air, unlike USDA’s cooked leaves at 0.76–0.79 g/ml)')],
    estimated: 'All the greens other than mustard count as spinach: bathua (B) has no USDA entry, and A’s “mixed greens” (spinach, turnip greens and collards) give no split, so vitamins A and K, folate and calcium are the least certain numbers. The boil-off is assumed.',
    sources: [
      { cite: 'Cook with Manali (Manali Singh), Sarson ka saag', url: 'https://www.cookwithmanali.com/sarson-ka-saag/' },
      { cite: 'Spice Up the Curry (Kanan Patel), Sarson ka saag', url: 'https://www.spiceupthecurry.com/sarson-ka-saag-recipe/' },
    ],
  },

  {
    id: 'shalgam-di-sabzi',
    name: 'Shalgam di sabzi',
    aliases: [
      'shalgam', 'shalgam ki sabzi', 'shalgam ki sabji', 'shalgam ki subzi', 'shalgam sabzi', 'shalgam di sabji', 'shaljam ki sabzi',
      'gonglu', 'gongloo', 'gonglu di sabzi', 'ਸ਼ਲਗਮ ਦੀ ਸਬਜ਼ੀ', 'ਗੋਂਗਲੂ', 'शलगम की सब्जी', 'शलजम की सब्जी', 'turnip sabzi',
      'turnip sabji', 'turnip curry', 'punjabi turnip curry',
    ],
    group: 'Paneer and sabzi',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g turnip, cubed and cooked soft in an onion-tomato masala. Both weigh the turnip, and both are the Punjabi
    // onion-tomato style (Maayeka's, also weighed, has no onion and adds sugar and lemon). Veg Recipes of India (A):
    // 500 g peeled and diced, ×1. Fun Food Frolic (B, Hina Gujral): 250 g, ×2. Onion: A gives "1½ cups or 3 medium"
    // finely chopped, taken by the cup (USDA 160 g a cup, 240 g); B 2 large (300 g, ×2 = 600 g); mean 420 g. Tomato:
    // A "1 cup or 2 medium", by the cup (USDA 180 g a cup chopped); B 2 tomatoes (USDA medium 123 g, piece size assumed, ×2 = 492 g); mean
    // 336 g. Ginger-garlic: A's 2 tsp paste is 2 g ginger and 2.8 g garlic; B's 1 inch ginger (6 g) and 3–4 garlic
    // cloves (taken as 3.5, 10.5 g), ×2 = 12 g and 21 g. Green chillies 2 in both (8 g; ×2 = 16 g in B). Turmeric ½ tsp
    // (A) and 1 tsp (B, ×2 = 6 g); chilli powder 1 tsp Kashmiri (A) and 1 tsp (B, ×2 = 3.6 g); coriander powder 2 tsp
    // (A) and 1 tsp (B, ×2 = 3.6 g). A alone, at half: ½ tsp ground cumin (1.05 g) and 3 tbsp coriander leaves stirred in
    // at the end (USDA ¼ cup = 4 g, so 3 g; B's coriander is a garnish). B alone, at half: ⅓ cup green peas (USDA raw
    // peas 145 g a cup, 48.3 g, ×2 = 96.7 g). Salt: A says "as needed" and B "to taste", so 15 g, about 1% of the cooked
    // weight (salt assumed). Left out: A's ½ tsp garam masala and 2 tsp kasuri methi, B's 1 tsp garam masala and bay
    // leaf.
    batch: [
      ['turnip', 500], ['onion', 420], ['tomato', 336], ['ginger', 7], ['garlic', 11.9], ['green_chilli', 12],
      ['peas', 48.35, 'veg_boiled'], ['turmeric', 3.75], ['chilli_powder', 2.7], ['coriander_powder', 3.6],
      ['cumin', 0.53], ['coriander_leaves', 1.5], ['salt', 15],
    ],
    cook: { root: 'root_boiled', veg: 'veg_fried' }, // the onion masala is fried brown; the turnip simmers in the gravy
    rf: { tomato: 'tomato_fried' },
    // Oil: 4 tbsp mustard oil (A, 54.4 g, 10.9% of its turnip) and 2 tbsp cooking oil (B, 27.2 g, 10.9%; ×2 = 54.4 g);
    // mean 54.4 g. The recipes use different fats: mustard oil, the one A names and the usual fat of a Punjabi winter
    // sabzi, is taken, and B's grams count as mustard oil. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'mustard_oil', g: 54.4, heavy_factor: 2 },
    yield: {
      water_g: 300,
      loss_pct: 10,
      how: 'Everything plus the water (A 2 cups, 480 g; B about ¼ cup, ×2 = 120 g; mean 300 g), which stays as gravy, less 10% boiled off in the covered simmer (assumed, as for tier 2’s gravy sabzis). Bognár 2002 has no turnip row; its root and tuber vegetables (stewed 1.02 ± 0.17, stew 0.97 ± 0.13) and FSANZ’s root vegetables stewed (−8%) weigh the vegetable without its cooking water, so they can’t count the gravy here.',
    },
    servings: [katori(194, 'about 0.97 g/ml: USDA cooked turnips, mashed, 230 g per cup (turnip pieces in a gravy fill the cup the same way; assumed)')],
    estimated: 'B weighs its turnip but counts its onions by the piece (2 large for 250 g turnip), so after scaling the onion weighs nearly as much as the turnip; with less onion the sabzi would have a little less energy and sugar. The boil-off is assumed.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Turnip curry (shalgam ki sabji)', url: 'https://www.vegrecipesofindia.com/turnip-curry/' },
      { cite: 'Fun Food Frolic (Hina Gujral), Shalgam ki sabzi (shalgam aur matar)', url: 'https://www.funfoodfrolic.com/shalgam-aur-matar-ki-subzi/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03), Table 17: root and tuber vegetables (no turnip row)' },
    ],
  },

  {
    id: 'sabut-masoor-di-dal',
    name: 'Sabut masoor di dal',
    aliases: [
      'sabut masoor dal', 'sabut masoor ki dal', 'sabut masoor', 'sabut masoor daal', 'sabat masoor dal', 'sabat masoor di dal',
      'saboot masoor dal', 'kali masoor dal', 'साबुत मसूर दाल', 'साबुत मसूर की दाल', 'काली मसूर दाल', 'whole masoor dal',
      'whole masoor', 'brown lentil dal', 'brown lentil curry', 'whole brown lentils',
    ],
    group: 'Dal, chole and rajma',
    processing: 'whole',
    refined_carbs: false,
    // Whole brown lentils, pressure cooked and finished with an onion-tomato tadka. Per 100 g dry lentils. Here
    // `masoor_dal`, USDA's cooked lentils, is the lentil itself: USDA's lentils are whole brown lentils (sabut masoor),
    // so its note about split red dal doesn't apply to this dish. Veg Recipes of India (A): ½ cup weighed at 120 g,
    // ×0.8333. Fun Food Frolic (B, Hina Gujral): 1 cup (USDA raw lentils 192 g a cup), ×0.5208. Onion: 50–60 g (A,
    // weighed, taken as 55 g, ×0.8333 = 45.8 g) and 1 large (B, 150 g, ×0.5208 = 78.1 g); mean 62.0 g. Tomato: 130 g
    // (A, weighed, ×0.8333 = 108.3 g) and 1 medium (B, USDA 123 g, piece size assumed, ×0.5208 = 64.1 g); mean 86.2 g. Ginger-garlic: A's
    // 1 tsp paste is 1 g ginger and 1.4 g garlic; B's ½ inch ginger (3 g) and 4 garlic cloves (12 g). Green chilli 1 in
    // both (4 g). Turmeric ½ tsp (A) and 1 tsp (B); chilli powder ½ tsp and cumin seed ½ tsp in both. B alone, at half:
    // ½ tsp coriander powder. A alone, at half: 2–3 tbsp cream (optional, stirred in at the end; A's method names light
    // cream, USDA 15 g a tbsp; taken as 2½ tbsp, 37.5 g, ×0.8333 = 31.3 g). Coriander leaves: 1–2 tbsp in A (taken as
    // 1½, USDA ¼ cup = 4 g, so 1.5 g, ×0.8333 = 1.25 g); B's handful is not measured, so it counts at half of A's. Salt:
    // A says "as required" and B gives no amount, so 8 g, about 1% of the cooked weight (salt assumed). Left out: hing
    // (B), garam masala (½ tsp in both), A's ½ tsp kasuri methi and B's ½ tsp amchur.
    batch: [
      ['masoor_dal', 100], ['onion', 61.98], ['tomato', 86.2], ['garlic', 3.71], ['ginger', 1.2], ['green_chilli', 2.71],
      ['turmeric', 1.41], ['chilli_powder', 0.61], ['cumin', 0.71], ['coriander_powder', 0.23], ['light_cream', 15.63],
      ['coriander_leaves', 0.63], ['salt', 8],
    ],
    cook: { veg: 'veg_stirfry', dairy: 'milk_heated' }, // onion, garlic and chilli fried in the tadka; the tomato cooks with the dal
    rf: { tomato: 'tomato_boiled' },
    // Fat: 2 tbsp oil (A, 27.2 g, 22.7% of its dal, ×0.8333 = 22.7 g; A says ghee or butter can be used) and 4 tbsp
    // ghee (B, 51.2 g, 26.7%, ×0.5208 = 26.7 g); mean 24.67 g per 100 g dal. Both recipes allow ghee, so the type is
    // ghee and A's grams count as ghee. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'ghee', g: 24.67, heavy_factor: 2 },
    yield: {
      water_g: 575,
      loss_pct: 10,
      how: 'Everything plus the water (A: 2–2¼ cups to pressure cook and 1½–2 cups to simmer, taken as 2⅛ and 1¾, 930 g, ×0.8333 = 775 g; B: 3 cups, 720 g, ×0.5208 = 375 g, and its unmeasured splash of hot water counts as none; mean 575 g per 100 g dal), less 10% (FSANZ AUSNUT, dishes where mature legumes are the major ingredient, boiled or pressure cooked), as tier 2’s masoor dal. B soaks the lentils 15–20 minutes and drains them; the water a short soak leaves in is not counted (assumed, as tier 2’s panchmel dal: RECIPE-SPEC’s 77% is for chickpeas soaked 9 hours). A’s soak is optional.',
    },
    servings: [katori(205, 'a medium dal, about 1.03 g/ml (assumed: it is mostly water, as tier 2’s masoor dal)')],
    estimated: 'A is a thin dal with twice B’s water for its lentils; the water a short soak leaves in the lentils is not counted.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Whole masoor (sabut masoor dal)', url: 'https://www.vegrecipesofindia.com/brown-lentils/' },
      { cite: 'Fun Food Frolic (Hina Gujral), Whole masoor dal', url: 'https://www.funfoodfrolic.com/whole-masoor-dal-recipe/' },
      { cite: 'FSANZ AUSNUT weight-change factors: dishes where mature legumes are the major ingredient (bean stew, lentil stew, chilli con carne), boiled, pressure cooked or fried, −10%' },
    ],
  },
];
