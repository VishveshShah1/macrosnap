// Tier 2, Hindi-belt North Indian: dry sabzi, part 2. Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier2/sabzi-dry-2.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g a tablespoon and 4.5 g a teaspoon, salt 6 g a teaspoon, sugar 12.5 g a tablespoon, jaggery
// 4.6 g a packed teaspoon, turmeric 3.0 g, chilli powder and coriander powder 1.8 g, cumin 2.1 g, mustard seed 2.0 g,
// fenugreek seed 3.7 g a teaspoon, an Indian green chilli about 4 g, cups of 240 ml); any other measure names its
// USDA food. Ginger is 6 g an inch (assumed, as tier 1's pilot) and 2 g a teaspoon (USDA); fennel seed 2 g a
// teaspoon (USDA); a dried red chilli 0.5 g of chilli powder and crushed coriander seed counted as coriander powder
// (assumed, as tier 1 does); ajwain, which has no USDA entry, is counted as cumin seed where a recipe uses a teaspoon
// or so (as tier 1's farsan-fried-1). Amchur, garam masala, kasuri methi, hing, bay leaf and whole spices that stay in
// the pot are left out (no USDA entry, or under about 1 g a batch) and named in each dish's notes. "Oil" with no kind
// is refined sunflower oil (tier 2; assumed). No refuse share is taken off a vegetable that a recipe peels or trims
// unless a source gives it: trimmings are counted as weighed (assumed).
//
// Potatoes and taro boiled in their skins and then peeled are 0.80 of their raw weight (Bognár 2002, potato with peel
// boiled, edible part 0.80 ± 0.02, as tier 1's bateta-nu-sukhu-shaak and tier 2's jeera aloo; for taro the potato's
// share is assumed, since Bognár has no taro row). A medium potato is 125 g (Indian Healthy Recipes weighs 4 medium
// at 500 g, RECIPE-SPEC).

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

const BOGNAR = 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03)';
const FSANZ = 'FSANZ AUSNUT weight-change factors';
const FSANZ_ONION = `${FSANZ}: onion (cooked transparent), leek and garlic, −13%`;

export const NEW_INGREDIENTS = {
  radish_leaves: { fdc: 170061, water: 89.7, rf: 'leafy', proxy: 'Turnip greens, raw: USDA has no radish leaves (mooli ke patte); turnip and radish are both leafy greens of the mustard family (Brassicaceae)' },
};

export const DISHES = [
  {
    id: 'kaddu-ki-sabzi',
    name: 'Kaddu ki sabzi',
    aliases: [
      'kaddu ki sabzi', 'kaddu ki sabji', 'kaddu ki subzi', 'kaddu sabzi', 'khatta meetha kaddu', 'khatti meethi kaddu',
      'khatta meetha kaddu ki sabzi', 'kaddu ki khatti meethi sabzi', 'sitaphal ki sabzi', 'sitafal ki sabzi',
      'pethe ki sabzi', 'kashiphal ki sabzi', 'bhandare wale kaddu', 'poori wala kaddu', 'कद्दू की सब्जी',
      'खट्टा मीठा कद्दू', 'खट्टी मीठी कद्दू की सब्जी', 'सीताफल की सब्जी', 'पेठे की सब्जी', 'sweet and sour pumpkin',
      'pumpkin sabzi', 'sweet sour pumpkin curry', 'indian pumpkin stir fry', 'kaddu nu shaak', 'kolu nu shaak'],
    group: 'Sabzi, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g pumpkin, cut. Maayeka (A) weighs 400 g, scaled ×1.25; Hebbar's Kitchen (B) weighs 600 g, scaled ×0.833.
    // Turmeric ½ tsp (A) and ¼ tsp (B). Chilli: 1 tsp powder and 2 dried red chillies (A) and 1 tsp Kashmiri powder (B).
    // Green chilli 2 in both. Ginger: ½ in chopped (A, 3 g) and 1 tsp paste (B, USDA 2 g a tsp). Fenugreek seed ¾ tsp
    // (A) and ¼ tsp (B). The sweet and the sour differ: A has 2½ tbsp sugar and 2½ tbsp chopped raw mango (USDA mango
    // pieces, 165 g a cup), B 1 tsp jaggery and 1 tsp amchur; each counts at half as only one recipe uses it, and the
    // amchur is left out (no USDA entry). Only in A, at half: 1 tsp mustard seed, ½ tsp fennel seed. Only in B, at
    // half: 1 tsp cumin seed, ½ tsp coriander powder, 2 tbsp coriander leaves (USDA ¼ cup = 4 g). Salt 1 tsp (A) and
    // ¾ tsp (B). Left out: hing (both), A's 1 clove and 6 mint leaves (USDA 2 leaves = 0.3 g), B's bay leaf and ½ tsp
    // garam masala.
    batch: [
      ['pumpkin', 500], ['raw_mango', 16.1], ['sugar', 19.53], ['jaggery', 1.92], ['green_chilli', 8.33], ['ginger', 2.71],
      ['turmeric', 1.25], ['chilli_powder', 2.5], ['fenugreek_seed', 2.12], ['mustard_seed', 1.25], ['fennel_seed', 0.63],
      ['cumin', 0.88], ['coriander_powder', 0.38], ['coriander_leaves', 0.83], ['salt', 5.63],
    ],
    cook: { veg: 'veg_boiled' },
    // Oil: 3 tbsp (A, 40.8 g, 10.2% of its pumpkin) and 4 tsp (B, 18 g, 3.0%); per 500 g pumpkin 51.0 g and 15.0 g, the
    // mean 33 g. Neither names a kind, so sunflower oil. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 33, heavy_factor: 2 },
    yield: {
      factors: { pumpkin: 1.13, green_chilli: 0.76, ginger: 0.76 },
      water_g: 162.5,
      how: 'Both cook the pumpkin covered in a little water until soft and keep that water in the sabzi (A pressure-cooks it with ¾ cup, then simmers it covered; B adds ¼ cup twice and cooks it until the pumpkin takes it up; scaled, mean 162.5 g). Bognár 2002 has its own rows for pumpkin: stewed 1.13 ± 0.07 (n = 5), boiled 0.92 ± 0.10; the stewed row, which keeps some of the cooking water, is the one these recipes match. Ginger and chilli keep 76% (Bognár 2002, fruit vegetables stewed); sugar, mango, spices and salt keep theirs.',
    },
    servings: [katori(170, 'about 0.85 g/ml, judged: mashed boiled pumpkin is 245 g a cup (USDA SR Legacy 168449, 1.02 g/ml); this sabzi is soft chunks, part mashed, with air between them')],
    sources: [
      { cite: 'Maayeka, Khatti meethi kaddu ki sabzi (sweet and sour pumpkin)', url: 'https://maayeka.com/2015/10/khatta-meetha-kaddu-sweet-sour.html' },
      { cite: "Hebbar's Kitchen, Kaddu ki sabji (pethe ki sabji)", url: 'https://hebbarskitchen.com/kaddu-ki-sabji-recipe-pethe-ki-sabji/' },
      { cite: `${BOGNAR}: pumpkin (squash) stewed and boiled; fruit vegetables stewed` },
    ],
  },

  {
    id: 'tinde-ki-sabzi',
    name: 'Tinde ki sabzi',
    aliases: [
      'tinde ki sabzi', 'tinde ki sabji', 'tinde ki subzi', 'tinda ki sabzi', 'tinda ki sabji', 'tinda sabzi', 'tinda sabji',
      'tinda masala', 'tinde masala', 'tinday ki sabzi', 'tinday ki subji', 'tinda tamatar', 'tinde tamatar ki sabzi',
      'टिंडे की सब्जी', 'टिंडा की सब्जी', 'टिंडा मसाला', 'टिंडे का मसाला', 'round gourd sabzi', 'round gourd curry',
      'apple gourd curry', 'apple gourd sabzi', 'indian round gourd curry', 'tinda with tomato',
    ],
    group: 'Sabzi, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g tinda: both recipes weigh 500 g (as bought; both peel it, and the peel is not taken off: no published
    // share, assumed), so neither is scaled. Tomato: 250 g (Maayeka, A) and 200 g (Nisha Madhulika, B), both weighed.
    // Green chilli: 1 tsp chopped (A; USDA ½ cup chopped = 75 g) and 1–2 (B, taken as 1½). Chilli powder ¼ tsp and
    // cumin seed ½ tsp in both. Fennel: ⅓ tsp seed (A) and 1 tsp powder (B). Coriander leaves 2 tbsp (A) and 2–3 tbsp
    // (B, taken as 2½; USDA ¼ cup = 4 g). Only in B, each at half: ½ in ginger, ¼ tsp turmeric, ¼ tsp coriander powder.
    // B's method calls for more cumin and turmeric than its list; the list is used. Salt: A's is "to taste", so B's
    // 1 tsp is used for both. Left out: hing (both).
    batch: [
      ['tinda', 500], ['tomato', 225], ['green_chilli', 4.56], ['ginger', 1.5], ['chilli_powder', 0.45], ['cumin', 1.05],
      ['fennel_seed', 1.33], ['turmeric', 0.38], ['coriander_powder', 0.23], ['coriander_leaves', 2.25], ['salt', 6],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: 3 tbsp (A, 40.8 g) and 2–3 tbsp (B, taken as 2½, 34 g; its method splits the oil between two pans without
    // amounts, so the list is used); the mean per 500 g tinda, 37.4 g. Neither names a kind, so sunflower oil. Heavy is
    // ×2 (assumed: no published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 37.4, heavy_factor: 2 },
    yield: {
      water_g: 130,
      loss_pct: 10,
      how: 'Both cook the tinda in water and keep it in a tomato masala gravy: A pressure-cooks it with ⅓ cup of water, B simmers it covered with ¼ cup and stirs it into a masala thinned with ½ cup more (mean 130 g of water). So it is everything plus the water, less 10% (assumed, as for a short simmer; the masala is fried down before the water goes in), as tier 1’s dudhi nu shaak does for a gourd served with its juices. The published squash rows (Bognár 2002, zucchini stew 0.73 ± 0.03; FSANZ AUSNUT, zucchini and squash boiled or stewed, −20%) count the vegetable cooked dry, without the gravy both recipes keep.',
    },
    servings: [katori(150, 'cooked summer squash 180 g per cup sliced (USDA SR Legacy 170488, the proxy), 0.75 g/ml')],
    estimated: 'Tinda is counted as USDA’s summer squash: USDA never analysed round gourd, so every number rests on a proxy. How much of the cooking water stays is assumed.',
    sources: [
      { cite: 'Maayeka, Tinda recipe (tinday ki sabji)', url: 'https://maayeka.com/2017/04/tinda-sabzi-recipe.html' },
      { cite: 'Nisha Madhulika, Tinda masala recipe (tinda with tomato)', url: 'https://www.nishamadhulika.com/en/1166-tinda-masala-recipe-tinda-with-tomato-recipes.html' },
      { cite: `${BOGNAR}: zucchini stew (cross-check)` },
      { cite: `${FSANZ}: zucchini, squash and choko, boiled, stewed −20% (cross-check)` },
    ],
  },

  {
    id: 'arbi-ki-sabzi',
    name: 'Arbi ki sabzi',
    aliases: [
      'arbi ki sabzi', 'arbi ki sabji', 'arbi ki subzi', 'arbi ki sukhi sabzi', 'arbi ki sookhi sabzi', 'sookhi arbi',
      'sukhi arbi', 'dry arbi', 'masala arbi', 'ajwaini arbi', 'arbi fry', 'arvi ki sabzi', 'arvi fry', 'arvi masala',
      'ghuiya ki sabzi', 'ghuiyan ki sabzi', 'ghuiya ki sabji', 'अरबी की सब्जी', 'सूखी अरबी', 'अरबी फ्राई', 'अरवी की सब्जी',
      'घुइयां की सब्जी', 'घुइया की सब्जी', 'taro root stir fry', 'taro root fry', 'colocasia fry', 'colocasia root stir fry',
      'dry taro sabzi',
    ],
    group: 'Sabzi, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g arbi as bought. Maayeka (A) weighs 450 g, scaled ×1.111; Cook with Manali (B) weighs its 12 large arbi
    // at 700–800 g, taken as 750 g, scaled ×0.667. Both boil the arbi whole in its skin, peel it and then fry it in
    // the pan, so the batch has its boiled, peeled weight: 0.80 of the raw (the header's potato share, assumed for
    // taro), 400 g. Cumin ½ tsp in both, plus ajwain 1 tsp (A) and ¼ tsp (B), counted as cumin seed. Ginger 1 tbsp
    // grated (A, 6 g) and 1 in (B, 6 g). Green chilli 2 (A) and 1 (B). Turmeric ¾ tsp (A) and ¼ tsp (B); chilli powder
    // 1 tsp (A) and ⅛ tsp (B); coriander powder 1½ tsp (A) and ½ tsp (B). Only in A, at half: 2 tbsp coriander leaves
    // (USDA ¼ cup = 4 g); its 1 tbsp mint is offered instead of the coriander, so it is not added. Salt: A's is "to
    // taste", so B's ½ tsp is used for both. Left out: amchur (1½ tsp A, ¼ tsp B), A's ¼ tsp garam masala and pinch of
    // clove, hing (A) and curry leaves (B), and B's cilantro garnish (no amount).
    batch: [
      ['taro', 400], ['green_chilli', 5.78], ['ginger', 5.33], ['cumin', 2.28], ['turmeric', 1.5], ['chilli_powder', 1.08],
      ['coriander_powder', 1.8], ['coriander_leaves', 1.11], ['salt', 2],
    ],
    cook: { root: 'root_sauteed', veg: 'veg_stirfry' },
    // Oil: 5 tbsp (A, 68 g, 15.1% of its raw arbi) and 2½ tbsp (B, 34 g, 4.5%); per 500 g arbi 75.6 g and 22.7 g, the
    // mean 49.1 g. A names no kind and B used avocado oil, so sunflower oil (the tier 2 default). The arbi is pan-fried
    // in this oil, never deep-fried, so it is a cooked dish. Heavy is ×2 (assumed: no published restaurant figure
    // found).
    fat: { type: 'sunflower_oil', g: 49.1, heavy_factor: 2 },
    yield: {
      factor: 0.76,
      of: ['green_chilli', 'ginger'],
      water_g: 0,
      how: 'The arbi is already its boiled, peeled weight in the batch (0.80 of the raw, Bognár 2002’s potato with peel boiled, edible part 0.80 ± 0.02, assumed for taro) and keeps it while it is fried in the pan (A 7–9 minutes, B about 13, browning the slices), as tier 2’s jeera aloo keeps its boiled potato; any further drying is not counted (assumed). The two published taro figures disagree, so neither is used: USDA’s boiled taro (SR Legacy 168486, 142 kcal) is denser than its raw (169308, 112 kcal), which would mean it loses about a fifth of its weight, while FSANZ AUSNUT gives taro boiled +22%. Ginger and chilli keep 76% (Bognár 2002, fruit vegetables stewed); spices, coriander leaves and salt keep theirs. B’s 1–2 tsp of water is left out.',
    },
    servings: [katori(110, 'cooked sliced taro 132 g per cup (USDA SR Legacy 168486), 0.55 g/ml')],
    estimated: 'How much of the raw arbi is left after boiling and peeling is the potato’s share (Bognár), assumed: no source weighs it for taro.',
    sources: [
      { cite: 'Maayeka, Arbi ki sookhi subzi (dry masala arbi)', url: 'https://maayeka.com/2014/08/arbi-ki-sookhi-sabzi.html' },
      { cite: 'Cook with Manali, Simple arbi fry', url: 'https://www.cookwithmanali.com/arbi-fry/' },
      { cite: `${BOGNAR}: potato with peel, boiled, edible part; fruit vegetables stewed` },
      { cite: `${FSANZ}: taro, boiled (not used; named in the yield)` },
    ],
  },

  {
    id: 'kathal-ki-sabzi',
    name: 'Kathal ki sabzi',
    aliases: [
      'kathal ki sabzi', 'kathal ki sabji', 'kathal ki subzi', 'kathal sabzi', 'kathal ki sukhi sabzi', 'sookhi kathal',
      'kathal masala', 'kathal fry', 'katahal ki sabzi', 'katahal ki sabji', 'kathal ki bhujia', 'कटहल की सब्जी',
      'कटहल की सूखी सब्जी', 'कटहल मसाला', 'कटहल फ्राई', 'raw jackfruit sabzi', 'raw jackfruit curry', 'jackfruit sabzi',
      'jackfruit curry', 'jackfruit stir fry', 'jackfruit fry',
    ],
    group: 'Sabzi, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g peeled raw jackfruit, Maayeka's batch (A, weighed after peeling; its seeds stay in and are counted as
    // jackfruit). Veg Recipes of India (B) uses 3 cups chopped (USDA 151 g a cup of 1-in pieces, 453 g), scaled ×1.104.
    // Yogurt: 4 tbsp (A) and ¼ cup (B; USDA 245 g a cup). Ginger: 1 tbsp grated (A, 6 g) and 1 tsp chopped (B: its list
    // gives 1 in or 1 tsp chopped, and its method uses the teaspoon, as for garlic below). Cumin seed 1 tsp (A) and 1 tsp shahi jeera (B, counted as cumin). Chilli powder 1½ tsp (A)
    // and ½ tsp (B); coriander powder 1½ tsp (A) and 1 tsp (B); turmeric ½ tsp (A) and ¼ tsp (B). Only in A, at half:
    // ¼ tsp ground cloves (USDA 2.1 g a tsp). Only in B, each at half, as its method measures them: ½ cup chopped onion
    // (USDA 160 g a cup), ⅓ cup chopped tomato (USDA 180 g a cup), 1 tsp chopped garlic (the list's alternate to 6–7 cloves,
    // the amount its method uses; USDA 2.8 g a tsp), 1–2 green
    // chillies (taken as 1½), 2 tbsp mint (USDA 11.4 g) and coriander leaves, ¼ cup ground in plus 1–2 tbsp at the end
    // (USDA ¼ cup = 4 g). Salt: "to taste" in A and "as required" in B, so 7 g, about 1% of the cooked weight (salt
    // assumed). A's ½ tsp turmeric and salt in the boiling water go out with it. Left out: amchur (1½ tsp A), garam
    // masala (½ tsp A, ¼ tsp B), hing (A), B's ½ tsp kasuri methi and its whole spices (cinnamon, 4 cloves, bay leaf,
    // 3 cardamoms, star anise, 4–5 peppercorns), which stay in the pot.
    batch: [
      ['jackfruit', 500], ['yogurt', 64.4], ['onion', 44.2], ['tomato', 33.1], ['ginger', 4.11], ['garlic', 1.55],
      ['green_chilli', 3.31], ['mint', 6.29], ['coriander_leaves', 3.04], ['cumin', 2.21], ['cloves', 0.26],
      ['chilli_powder', 1.85], ['coriander_powder', 2.35], ['turmeric', 1.17], ['salt', 7],
    ],
    cook: { veg: 'veg_boiled', dairy: 'milk_heated' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: ½ cup (A, 8 tbsp, 108.8 g, 21.8% of its jackfruit) and 2 tbsp (B, 27.2 g, 6.0%; ×1.104 = 30.0 g); the mean
    // per 500 g jackfruit, 69.4 g. A's oil is all in the pan with the boiled jackfruit (nothing is deep-fried or drained),
    // so it is a cooked dish. Neither names a kind, so sunflower oil. Heavy is ×2 (assumed: no published restaurant
    // figure found).
    fat: { type: 'sunflower_oil', g: 69.4, heavy_factor: 2 },
    yield: {
      factors: { jackfruit: 0.95, onion: 0.87, garlic: 0.87, tomato: 0.76, ginger: 0.76, green_chilli: 0.76 },
      water_g: 87,
      how: 'A boils the jackfruit in water, drains and gently squeezes it, then fries it for a few minutes in the masala and yogurt; B pressure-cooks it in the masala with a little water and cooks off any that is left. Neither Bognár 2002 nor FSANZ has a jackfruit row; it keeps 95% of its weight, FSANZ AUSNUT’s other vegetables (other than corn and mushrooms) boiled or steamed, −5%, the nearest published row for a dense vegetable cooked in water (Bognár’s fruit vegetables stewed, 0.76, is for watery vegetables cooked down in their own juice). Onion and garlic keep 87% (FSANZ AUSNUT, onion cooked transparent, leek and garlic, −13%); tomato, ginger and chilli 76% (Bognár 2002, fruit vegetables stewed); yogurt, herbs, spices and salt keep theirs. B’s ½ cup of water and 2–3 tbsp for grinding (×1.104, at half: 87 g) are within those factors; A’s boiling water is drained.',
    },
    servings: [katori(130, 'about 0.65 g/ml, judged: raw jackfruit is 151 g a cup of 1-in pieces (USDA SR Legacy 174687, 0.63 g/ml), here coated in a little masala')],
    estimated: 'USDA analysed only ripe jackfruit, which has more sugar than the unripe kathal cooked as a vegetable, so the carbohydrate and energy are likely high. B measures its jackfruit in cups, and no source gives the weight it keeps when cooked (the nearest vegetable row is used).',
    sources: [
      { cite: 'Maayeka, Kathal ki subzi (jackfruit fry)', url: 'https://maayeka.com/2012/06/kathal-sabzi-jackfruit-fry.html' },
      { cite: "Veg Recipes of India (Dassana's Veg Recipes), Kathal ki sabji", url: 'https://www.vegrecipesofindia.com/kathal-ki-sabji-recipe/' },
      { cite: `${BOGNAR}: fruit vegetables stewed` },
      { cite: FSANZ_ONION },
    ],
  },

  {
    id: 'mooli-ki-bhujia',
    name: 'Mooli ki bhujia',
    aliases: [
      'mooli ki bhujia', 'mooli ki bhujiya', 'mooli bhujia', 'mooli bhujiya', 'mooli ki sabzi', 'mooli ki sabji',
      'mooli ki subzi', 'mooli ki bhurji', 'mooli bhurji', 'punjabi mooli bhurji', 'muli ki bhujia', 'muli ki sabzi',
      'muli ki bhurji', 'mooli patte wali sabzi', 'मूली की भुजिया', 'मूली भुजिया', 'मूली की सब्जी', 'मूली की भुर्जी',
      'radish stir fry', 'radish sabzi', 'stir fried radish', 'radish and radish greens stir fry', 'daikon stir fry',
    ],
    group: 'Sabzi, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g radish root. Neither recipe weighs it. Maayeka (A) uses 3 big radishes, counted at USDA's 7-in oriental
    // radish, 338 g (piece size assumed, as tier 2's mooli paratha), 1014 g, scaled ×0.493; Veg Recipes of India (B)
    // 2 cups finely chopped, at USDA's 116 g a cup of slices, 232 g, scaled ×2.155 (B allows the leaves in or out;
    // its cups are counted as root). Only A adds the leaves, 5 cups chopped (turnip greens, the proxy, 55 g a cup),
    // at half. A's 2 medium potatoes, which it marks optional, are part of its sabzi and count at half (as tier 2's
    // palak aloo counts a listed optional), at 125 g each (the header). Green chilli 4 (A) and 1–2 (B, taken as 1½).
    // Ajwain 1 tsp (A) and ½ tsp (B), counted as cumin seed, plus A's ⅓ tsp cumin seed. Only in A, at half: ½ tsp
    // turmeric, 1½ tbsp coriander powder, 1½ tsp chilli powder. Salt: "to taste" in A and "as required" in B, so 6 g,
    // about 1% of the cooked weight (salt assumed). Left out: A's 1½ tsp amchur and hing (both).
    batch: [
      ['radish', 500], ['radish_leaves', 67.8], ['potato', 61.6, 'potato_fried'], ['green_chilli', 10.41], ['cumin', 1.82],
      ['turmeric', 0.37], ['coriander_powder', 2], ['chilli_powder', 0.67], ['salt', 6],
    ],
    cook: { root: 'root_stirfry', leafy: 'greens_stirfry', veg: 'veg_stirfry' },
    // Mustard oil, named by both: 4 tbsp (A, 54.4 g, 5.4% of its radish) and 1½ tbsp (B, 20.4 g, 8.8%); per 500 g
    // radish 26.8 g and 44.0 g, the mean 35.4 g. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'mustard_oil', g: 35.4, heavy_factor: 2 },
    yield: {
      factors: { radish: 0.92, radish_leaves: 0.84, green_chilli: 0.76 },
      water_g: 0,
      how: 'A cooks the chopped radish, leaves and potato covered on low until soft and the leaves’ water has nearly dried off, then fries in the spices until dry; B cooks the radish uncovered, stirring, until the juices it lets out have evaporated and the sabzi is dry. Radish keeps 92% of its weight (FSANZ AUSNUT, root vegetables other than sweet potato, boiled, baked or stewed, −8%; Bognár 2002 has no radish row; cooked fully dry it may lose more, not counted); the leaves 84% (Bognár 2002, spinach stewed, 0.84 ± 0.03, as tier 2’s palak aloo; FSANZ gives leafy vegetables −14%); raw potato keeps all of its weight (Bognár 2002: potato without peel boiled 1.00, stewed 1.05; the nearest rows, as aloo gobi); chilli 76% (Bognár 2002, fruit vegetables stewed); spices and salt keep theirs. Neither adds water.',
    },
    servings: [katori(125, 'about 0.62 g/ml, judged: boiled radish slices are 147 g a cup (USDA SR Legacy 168452, 0.61 g/ml) and boiled chopped turnip greens 144 g a cup (USDA 170466, 0.60 g/ml); the bhujia is finely chopped')],
    estimated: 'Neither recipe weighs its radish (pieces and cups at USDA sizes), and the leaves are counted as turnip greens: USDA never analysed radish leaves.',
    sources: [
      { cite: 'Maayeka, Mooli ki subzi, bhujiya (stir-fried radish)', url: 'https://maayeka.com/2013/12/mooli-ki-bhujiya.html' },
      { cite: "Veg Recipes of India (Dassana's Veg Recipes), Mooli ki bhurji (Punjabi mooli bhurji)", url: 'https://www.vegrecipesofindia.com/mooli-ki-bhurji-punjabi-mooli-bhurji/' },
      { cite: `${FSANZ}: root vegetables other than sweet potato, boiled, baked, stewed −8%; leafy vegetables −14% (cross-check)` },
      { cite: `${BOGNAR}: spinach stewed; potato without peel boiled and stewed; fruit vegetables stewed` },
    ],
  },

  {
    id: 'bharwa-shimla-mirch',
    name: 'Bharwa shimla mirch',
    aliases: [
      'bharwa shimla mirch', 'bharwan shimla mirch', 'bharva shimla mirch', 'bharwa simla mirch', 'stuffed shimla mirch',
      'aloo bharwa shimla mirch', 'bharwa capsicum', 'bharwan capsicum', 'stuffed capsicum', 'aloo stuffed capsicum',
      'potato stuffed capsicum', 'stuffed capsicum with potato', 'भरवां शिमला मिर्च', 'भरवा शिमला मिर्च', 'भरवाँ शिमला मिर्च',
      'आलू भरी शिमला मिर्च', 'potato stuffed bell peppers', 'indian stuffed peppers', 'indian stuffed bell peppers',
    ],
    group: 'Sabzi, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g potatoes as bought. Both boil the potatoes in their skins, peel and mash them, so the batch has the
    // peeled, boiled weight, 0.80 of the raw (the header), 400 g. Cook with Manali (A) weighs 400 g, scaled ×1.25 (its
    // "400 grams potatoes (boiled & mashed)" is read as the raw weight it then boils: assumed); Maayeka (B) weighs ½ kg. Capsicums: A's 6–7 small, which it weighs at 75–80 g each (taken as 6½ at 77.5 g, 504 g,
    // so 8.1 capsicums and 630 g after scaling), and B's 12, whose size it doesn't give: counted as small at A's own
    // weighing (assumed), 930 g; mean 780 g, 10.06 capsicums. A cuts off the tops and seeds; they are not taken off
    // (no published share; assumed). Cumin seed 1 tsp in both (B uses its one teaspoon in the filling and the pan).
    // Coriander: 1 tsp crushed seed and 1 tsp powder (A) and 1 tbsp powder (B). Chilli powder ¼ tsp (A) and 1 tbsp (B).
    // Coriander leaves 1–2 tbsp (A, taken as 1½) and 1 tbsp (B) (USDA ¼ cup = 4 g). Only in A, at half: 1 medium onion
    // (110 g), 1 green chilli, ¾ tsp fennel seed. Only in B, at half: ½ tsp turmeric. Salt: B's is "to taste", so A's
    // ¾ tsp is used for both. Left out: amchur (½ tsp A, 1 tbsp B: about 6 g, no USDA entry), A's ½ tsp garam masala,
    // hing (both).
    batch: [
      ['potato', 400, 'potato_boiled_skin'], ['bell_pepper', 779.8], ['onion', 68.75], ['green_chilli', 2.5],
      ['cumin', 2.36], ['fennel_seed', 0.94], ['coriander_powder', 4.95], ['chilli_powder', 2.98], ['turmeric', 0.75],
      ['coriander_leaves', 1.44], ['salt', 5.63],
      // The oil the filling is fried in: 1 tbsp (A, ×1.25 = 17.0 g) and 3 tbsp (B, 40.8 g); the mean, 28.9 g. It is in
      // the base, not the oil level (RECIPE-SPEC: oil mixed into a stuffing); no kind named, so sunflower.
      ['oil_in_base_sunflower', 28.9],
    ],
    cook: { veg: 'veg_stirfry' },
    // The pan oil the stuffed capsicums cook in: 2 tbsp (A, 27.2 g; ×1.25 = 34.0 g) and 3 tbsp (B, 40.8 g); the mean
    // per 500 g potatoes, 37.4 g. Neither names a kind (A used avocado oil), so sunflower oil. Heavy is ×2 (assumed: no
    // published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 37.4, heavy_factor: 2 },
    yield: {
      factors: { bell_pepper: 0.74, onion: 0.87, green_chilli: 0.76 },
      water_g: 0,
      how: 'Both fill the capsicums with the cooked potato and cook them covered in the pan oil, turning them, until the skins soften and brown (A 20–25 minutes on low). Capsicum keeps 74% of its weight (Bognár 2002, paprika stew, 0.74 ± 0.03, as tier 2’s aloo shimla mirch). The potato is already its boiled, peeled weight and keeps it (fried in the filling for a few minutes; as jeera aloo). Onion keeps 87% (FSANZ AUSNUT, onion cooked transparent, −13%), chilli 76% (Bognár 2002, fruit vegetables stewed); spices, coriander leaves, salt and the filling’s oil keep theirs. No water is added. The whole-dish rows, Bognár 2002 paprika filled 0.79 ± 0.03 and FSANZ AUSNUT stuffed vegetables from raw ingredients pan-fried −20%, are for raw fillings and would count the potato’s cooking loss twice, so they are a cross-check only.',
    },
    servings: [
      { unit: 'capsicum', label: '1 stuffed capsicum (small, 75–80 g raw)', share: 1 / 10.06, source: 'Cook with Manali fills 6–7 small capsicums from 400 g potatoes, Maayeka 12 from ½ kg; scaled to the same potatoes, the mean is 10.06 a batch' },
    ],
    estimated: 'Maayeka doesn’t say how big its 12 capsicums are; they are counted at Cook with Manali’s weighed small capsicum, which sets both the capsicum in the batch and the size of one piece.',
    sources: [
      { cite: 'Cook with Manali, Bharwa shimla mirch', url: 'https://www.cookwithmanali.com/bharwa-shimla-mirch/' },
      { cite: 'Maayeka, Stuffed capsicum (bharwa shimla mirch)', url: 'https://maayeka.com/2020/06/stuffed-capsicum-bharwa-shimla-mirch.html' },
      { cite: `${BOGNAR}: paprika stew; potato with peel, boiled, edible part; fruit vegetables stewed; paprika filled (cross-check)` },
      { cite: `${FSANZ}: onion (cooked transparent) −13%; stuffed vegetables from raw ingredients, pan-fried −20% (cross-check)` },
    ],
  },
];
