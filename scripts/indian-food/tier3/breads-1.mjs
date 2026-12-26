// Tier 3, Punjabi breads, part 1: naan, garlic naan, tandoori roti, kulcha and Amritsari kulcha (DISHES.md group 28).
// Read by scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier3/breads-1.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (whole-wheat flour 120 g a cup, oil 4.5 g a teaspoon and 13.6 g a tablespoon, ghee 4.3 and 12.8 g, sugar 4.2 g
// and salt 6 g a teaspoon, yogurt 245 g a cup, baking soda 4.6 g a teaspoon, a pinch 0.4 g, a green chilli 4 g, a
// garlic clove 3 g, a medium potato 125 g, a medium onion 110 g, coriander seed and chilli powder 1.8 g and cumin
// 2.1 g a teaspoon); cups are 240 ml. Other USDA measures: all-purpose flour (maida) 125 g a cup, milk 15 g a
// tablespoon and 244 g a cup, baking powder 4.6 g a teaspoon, butter 14.2 g a tablespoon, sesame 9 g a tablespoon,
// minced garlic 2.8 g a teaspoon, coriander leaves 4 g a ¼ cup. A yogurt tablespoon is a sixteenth of the cup, 15.3 g.
// Flour dusted on while rolling is left out (most of it falls off, and no recipe weighs it). "Oil" with no kind is
// sunflower oil (tier 3 follows tier 2; assumed).
//
// Butter on top: plain naan, tandoori roti and kulcha are built without it. "Butter naan" and "tandoori roti with
// butter" are logged as the bread plus tier 1's "Butter on top" add-on (DISHES.md, "Covered by an earlier line"), so
// the butter or ghee the recipes brush on after cooking is left out of those three, and they have no cooking fat
// (`fat: null`): each is cooked on a dry tawa and over the flame. Oil kneaded into a dough is part of the bread
// (`oil_in_dough_sunflower`, `ghee_in_dough`). Garlic naan and Amritsari kulcha always carry their garlic butter or
// butter, so that is their cooking fat.
//
// Cooked weight: the plain breads take the water share of USDA's analysed bread closest to them (`moisture_pct`), with
// the water that went in as `water_g` so the build can check the yield. USDA analysed commercial naan and chapati, not
// home ones; each dish compares the loss this implies with FSANZ's weight-change factor for the nearest bread.

const FSANZ_PIZZA_THIN = 'FSANZ AUSNUT 2011–13 recipe weight-change factors: bread, pizza base, thin, baked from raw ingredients, −15% (the cross-check for the naan doughs’ loss)';

export const NEW_INGREDIENTS = {
  // Active dry baker's yeast, for the yeasted naan dough. USDA SR Legacy, 49 of 50 columns.
  yeast_active_dry: { fdc: 175043, water: 5.08, rf: 'none' }, // Leavening agents, yeast, baker's, active dry
};

export const DISHES = [
  {
    id: 'naan',
    name: 'Naan',
    aliases: [
      'nan bread', 'plain naan', 'tandoori naan', 'naan bread', 'maida naan', 'tawa naan', 'नान', 'सादा नान', 'तंदूरी नान',
      'ਨਾਨ', 'ਤੰਦੂਰੀ ਨਾਨ',
    ],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: true,
    // Per 250 g maida. Cook with Manali's yeasted naan (A) weighs everything: 423 g of flour plus 3–4 tbsp (24–32 g, the
    // middle, 28 g) kneaded in, 451 g in all, so it is scaled ×0.554 (250/451). Indian Healthy Recipes' naan (B) is
    // leavened with baking powder and soda and uses 250 g (weighed), so it is not scaled. Per 250 g: salt 7 g (A, ×0.554,
    // 3.88 g) and ½–¾ tsp (B, the middle, 3.75 g); sugar 13 g (A, 7.21 g) and 2 tsp (B, 8.4 g); oil kneaded in, 3 tbsp
    // (A, 40.8 g, ×0.554 = 22.6 g; avocado oil, counted as sunflower) and 2 tbsp (B, 27.2 g; oil or melted butter, taken
    // as oil); milk ⅓ cup (A, 80 ml, 81.3 g, ×0.554 = 45.1 g; 1% milk, counted as whole milk) and 6–8 tbsp (B, the
    // middle, 7 tbsp, 105 g); yogurt 30 g (A, weighed, 16.6 g) and ½ cup (B, 122.5 g). A alone: 7 g active dry yeast
    // (3.88 g after scaling); B alone: ½ tsp baking powder and ¼ tsp baking soda; each at half. Left out: B's optional
    // grated garlic in the dough and its "For toppings" group (sliced garlic, coriander, kalonji and butter: that is its
    // garlic naan, below), A's optional nigella seeds, and the butter both brush on after cooking (the add-on).
    batch: [
      ['maida', 250], ['oil_in_dough_sunflower', 24.91], ['milk', 75.04], ['yogurt', 69.57], ['sugar', 7.8],
      ['salt', 3.82], ['yeast_active_dry', 1.94], ['baking_powder', 1.15], ['baking_soda', 0.58],
    ],
    cook: { bread: 'flour_baked', dairy: 'milk_heated' },
    // No fat is cooked on: A cooks its naan in a dry cast-iron skillet and then over the flame, B on a dry griddle and
    // then over the flame.
    fat: null,
    yield: {
      moisture_pct: 32.6,
      water_g: 66.5,
      how: 'A cooked naan is taken to be 32.6% water, USDA’s analysed plain naan (FDC 171845, commercially prepared, refrigerated): no analysed home or tandoor naan was found. Water in: 1 cup (A, 240 g, ×0.554 = 133 g) and none in B, which kneads with milk only; mean 66.5 g. Check: the dough weighs about 501 g raw and about 412 g cooked, an 18% loss, close to FSANZ’s −15% for a thin pizza base baked from raw ingredients (34.9% water if used instead).',
    },
    servings: [
      { unit: 'naan', label: '1 naan (restaurant size, 10–12 in long)', share: 56.4 / 250, source: 'Cook with Manali: 8 naan of 10–12 in by 6–7 in from 451 g flour, 56.4 g flour each' },
      { unit: 'naan', label: '1 smaller naan (8–9 in long)', share: 1 / 7, source: 'Indian Healthy Recipes: 6 to 8 naan of 8–9 in from 250 g flour (the middle, 7)' },
    ],
    sources: [
      { cite: 'Cook with Manali, Butter naan (the naan dough; its butter is the add-on)', url: 'https://www.cookwithmanali.com/butter-naan/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Naan', url: 'https://www.indianhealthyrecipes.com/naan/' },
      { cite: 'USDA SR Legacy 171845 Bread, naan, plain, commercially prepared, refrigerated: water 32.6 g per 100 g (the moisture)' },
      { cite: FSANZ_PIZZA_THIN },
    ],
  },

  {
    id: 'garlic-naan',
    name: 'Garlic naan',
    aliases: [
      'garlic nan', 'garlic butter naan', 'garlic naan bread', 'lahsuni naan', 'lehsuni naan', 'lasuni naan',
      'गार्लिक नान', 'लहसुनी नान', 'लहसुन नान', 'ਗਾਰਲਿਕ ਨਾਨ',
    ],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: true,
    // Both recipes are the naan above with garlic added: Cook with Manali's garlic naan (A) is the same dough as its
    // butter naan (its 423 g + 27–36 g of flour, the middle 454.5 g, scaled ×0.550 to 250 g), with 2 large cloves grated
    // into it; Indian Healthy Recipes' naan (B) is the same page, made with its garlic. So the batch is one whole batch
    // of the naan (per 250 g maida, 411.9 g cooked) plus the garlic and coriander. Garlic: 2 large cloves in A's dough
    // (taken as 3 g each; the size isn't weighed, assumed) and 2 tsp minced in its garlic butter (5.6 g), ×0.550 =
    // 6.38 g; 1–1½ tsp grated in B's dough (the middle, 3.5 g) and 5–6 cloves sliced and pressed on top (the middle,
    // 16.5 g), 20.0 g; the mean, 13.19 g. Coriander leaves: 3 tbsp in A's garlic butter (3 g, ×0.550 = 1.65 g) and ¼ cup
    // on B's naan (4 g); the mean, 2.83 g. Left out: kalonji (optional in both).
    batch: [['@naan', 411.9], ['garlic', 13.19], ['coriander_leaves', 2.83]],
    cook: { veg: 'veg_baked' },
    // The butter brushed on after cooking: 3 tbsp in A's garlic butter (42.6 g, ×0.550 = 23.43 g; unsalted) and 3 tbsp
    // melted butter brushed on B's naan (42.6 g); the mean, 33.0 g. Counted as salted butter (FATS.butter), the butter
    // most Indian kitchens and restaurants use. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'butter', g: 33.0, heavy_factor: 2 },
    yield: {
      factors: {},
      water_g: 0,
      how: 'The cooked naan (411.9 g, see Naan) plus the garlic and coriander at their raw weight: no factor is applied to them (assumed; they are 4% of the bread, so a few grams of water lost from them changes little). The butter goes on after cooking.',
    },
    servings: [
      { unit: 'naan', label: '1 garlic naan (restaurant size, 10–12 in long)', share: 56.8 / 250, source: 'Cook with Manali: 8 garlic naan of 10–12 in from 454.5 g flour, 56.8 g flour each' },
      { unit: 'naan', label: '1 smaller garlic naan (8–9 in long)', share: 1 / 7, source: 'Indian Healthy Recipes: 6 to 8 naan of 8–9 in from 250 g flour (the middle, 7)' },
    ],
    sources: [
      { cite: 'Cook with Manali, Restaurant style garlic naan', url: 'https://www.cookwithmanali.com/restaurant-style-garlic-naan/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Naan (made with its garlic, coriander and butter)', url: 'https://www.indianhealthyrecipes.com/naan/' },
      { cite: 'The naan dough: this file’s Naan (Cook with Manali, Butter naan, and Indian Healthy Recipes, Naan)', url: 'https://www.cookwithmanali.com/butter-naan/' },
    ],
  },

  {
    id: 'tandoori-roti',
    name: 'Tandoori roti',
    aliases: [
      'tandoori rotti', 'tandoor roti', 'tandoori roti whole wheat', 'atta tandoori roti', 'tawa tandoori roti',
      'तंदूरी रोटी', 'तन्दूरी रोटी', 'ਤੰਦੂਰੀ ਰੋਟੀ',
    ],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: false,
    // Per 270 g atta: Indian Healthy Recipes (A: 2¼ cups, at 120 g a cup) and Cook with Manali (B: 2 cups, which it
    // weighs at 270 g) use the same amount, so neither is scaled. Salt ½ tsp (A, 3 g) and ¾ tsp (B, 4.5 g). Baking soda
    // ¼ tsp (A, 1.15 g) and a generous pinch (B, taken as a pinch, 0.4 g). Yogurt ½ cup (A, 122.5 g) and 3 tbsp (B,
    // 45.9 g). Oil kneaded in: 1 tbsp (A, 13.6 g) and 2 tbsp (B, 27.2 g). B alone: ¾ tsp baking powder and ½ tsp sugar,
    // each at half. Left out: the few drops of oil both smear on the resting dough (unmeasured) and the butter (A) or
    // ghee (B) brushed on the cooked roti (the add-on).
    batch: [
      ['atta', 270], ['oil_in_dough_sunflower', 20.4], ['yogurt', 84.22], ['salt', 3.75], ['baking_soda', 0.78],
      ['baking_powder', 1.73], ['sugar', 1.05],
    ],
    cook: { bread: 'flour_baked', dairy: 'milk_heated' },
    // No fat is cooked on: both stick the wetted roti to a dry tawa (or wok) and then turn it upside down over the flame.
    fat: null,
    yield: {
      moisture_pct: 35.4,
      water_g: 131.25,
      how: 'A cooked tandoori roti is taken to be 35.4% water, USDA’s analysed whole-wheat chapati (FDC 174075, commercially prepared, frozen), the closest analysed whole-wheat flatbread; no analysed tandoori roti was found. Water in: ½ cup (A, 120 g, “plus more as required”) and ½ cup + 1–2 tbsp (B, the middle, 142.5 g); mean 131.25 g. Check: B’s dough comes to 496 g, which matches its 8 balls of 60–65 g; the mean dough weighs about 513 g and about 432 g cooked, a 16% loss, close to FSANZ’s −15% for a thin pizza base baked from raw ingredients.',
    },
    servings: [
      { unit: 'roti', label: '1 tandoori roti (5–6 in)', share: 1 / 8, source: 'Indian Healthy Recipes and Cook with Manali: 8 rotis of 5–6 in from 270 g atta' },
    ],
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Tandoori roti', url: 'https://www.indianhealthyrecipes.com/tandoori-roti/' },
      { cite: 'Cook with Manali, Tandoori roti', url: 'https://www.cookwithmanali.com/tandoori-roti/' },
      { cite: 'USDA SR Legacy 174075 Bread, chapati or roti, whole wheat, commercially prepared, frozen: water 35.4 g per 100 g (the moisture)' },
      { cite: FSANZ_PIZZA_THIN },
    ],
  },

  {
    id: 'kulcha',
    name: 'Kulcha',
    aliases: [
      'plain kulcha', 'kulche', 'plain kulche', 'maida kulcha', 'tawa kulcha', 'kulcha bread', 'kulcha naan',
      'कुलचा', 'कुल्चा', 'कुलचे', 'सादा कुलचा', 'ਕੁਲਚਾ', 'ਕੁਲਚੇ',
    ],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: true,
    // The plain kulcha eaten with chole. Per 250 g maida: Hebbar's Kitchen (B, 2 cups) is not scaled; Veg Recipes of
    // India (A, 2½ cups, 312.5 g) is scaled ×0.8. Yogurt 4 tbsp (A, 61.25 g, ×0.8 = 49 g) and ¼ cup (B, 61.25 g). Baking
    // powder ½ tsp (A, 2.3 g, ×0.8) and 1 tsp (B, 4.6 g). Baking soda ¼ tsp in both (1.15 g; A ×0.8). Sugar 2–2½ tsp (A,
    // the middle, 9.45 g, ×0.8 = 7.56 g) and 1 tsp (B, 4.2 g). Salt ¾ tsp (A, 4.5 g, ×0.8) and ½ tsp (B, 3 g). Oil
    // kneaded in: 2½ tbsp (A, oil or ghee, taken as oil, 34 g, ×0.8 = 27.2 g) and 2 tsp (B, 9 g). Seeds pressed on top,
    // part of the kulcha and well over 1 g: 1–2 tbsp nigella or sesame (A, the middle, 1½ tbsp, taken as sesame, the seed
    // both allow, 13.5 g, ×0.8 = 10.8 g) and 4 tsp black sesame (B, 12 g). B alone presses on ¼ cup coriander leaves
    // (4 g), at half.
    batch: [
      ['maida', 250], ['oil_in_dough_sunflower', 18.1], ['yogurt', 55.13], ['sugar', 5.88], ['salt', 3.3],
      ['baking_powder', 3.22], ['baking_soda', 1.04], ['sesame', 11.4], ['coriander_leaves', 2],
    ],
    cook: { bread: 'flour_baked', dairy: 'milk_heated' },
    // No fat is cooked on: B cooks its kulcha on a dry tawa and then over the flame, and brushes 2 tbsp of butter on
    // afterwards (the add-on, left out). A roasts its kulcha with oil or ghee on both sides, unmeasured and optional
    // ("you can skip"), so B's none is used.
    fat: null,
    yield: {
      moisture_pct: 32.6,
      water_g: 162,
      how: 'A cooked kulcha is taken to be 32.6% water, USDA’s analysed plain naan (FDC 171845, commercially prepared, refrigerated): a kulcha is a leavened maida flatbread like naan, rolled a little thicker, and no analysed kulcha was found (assumed). Water in: ¾ cup in both (180 g; A ×0.8 = 144 g); mean 162 g. Check: the dough weighs about 512 g raw and about 400 g cooked, a 22% loss, more than FSANZ’s −15% for a thin pizza base baked from raw ingredients (38.1% water if that were used instead).',
    },
    servings: [
      { unit: 'kulcha', label: '1 kulcha', share: 1 / 8, source: 'Hebbar’s Kitchen: 8 kulcha from 2 cups maida; Veg Recipes of India: 10 from 2½ cups, the same 31 g of flour each' },
    ],
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Kulcha', url: 'https://www.vegrecipesofindia.com/kulcha/' },
      { cite: 'Hebbar’s Kitchen, Kulcha naan (plain kulcha on tawa)', url: 'https://hebbarskitchen.com/kulcha-naan-recipe-plain-kulcha-tawa/' },
      { cite: 'USDA SR Legacy 171845 Bread, naan, plain, commercially prepared, refrigerated: water 32.6 g per 100 g (the moisture)' },
      { cite: FSANZ_PIZZA_THIN },
    ],
  },

  {
    id: 'amritsari-kulcha',
    name: 'Amritsari kulcha',
    aliases: [
      'amritsari kulche', 'amritsari aloo kulcha', 'amritsari naan', 'aloo kulcha', 'aalu kulcha', 'alu kulcha',
      'aloo kulche', 'potato kulcha', 'potato stuffed kulcha', 'अमृतसरी कुलचा', 'अमृतसरी कुलचे', 'आलू कुलचा',
      'ਅੰਮ੍ਰਿਤਸਰੀ ਕੁਲਚਾ', 'ਆਲੂ ਕੁਲਚਾ',
    ],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: true,
    // A maida dough stuffed with spiced potato, cooked on a hot tawa and finished with butter. Per 300 g maida: Anjum
    // Anand's Amritsari kulcha on SBS Food (A, from her book I Love India) weighs its flour, water and potatoes and is not
    // scaled; Archana's Kitchen's aloo kulcha (B, 3 cups, 375 g) is scaled ×0.8. Potato, as boiled and peeled: 650 g
    // cooked (A, weighed) and 4 boiled and peeled potatoes (B, 125 g each, piece size assumed, ×0.80 for the peel and
    // boiling, 400 g, ×0.8 = 320 g); the mean, 485 g. Fat in the bread (part of the base): A kneads 2 tbsp ghee into the
    // dough, mixes 1 tbsp into the filling and smears ½ tsp on each of its 10 rounds before the filling goes in (25.6 +
    // 12.8 + 21.5 g = 59.9 g, ghee_in_dough); B kneads in 1 tbsp oil (13.6 g, ×0.8 = 10.88 g); each at half. Sugar 1 tsp
    // in both (B ×0.8). Baking powder ¼ tsp (A, 1.15 g) and ½ tsp (B, 2.3 g, ×0.8). Salt: 1 tsp in A’s dough (6 g; B’s
    // is "to taste", so A’s is used for both) and ½ tsp in B’s filling (3 g, ×0.8 = 2.4 g; A’s is "to taste", so B’s is
    // used for both); 8.4 g. Green chilli ½–1 (A, the middle, 3 g) and 2 (B, 8 g, ×0.8 = 6.4 g). Coriander seed 2 tsp
    // (A, 3.6 g) and coriander powder 1 tsp (B, 1.8 g, ×0.8). Cumin ½ tsp in both (B ×0.8). Ajwain is part of this bread
    // (½ tsp in A’s filling, 1 tsp pressed on B’s kulchas, ×0.8; 1.37 g), so it is counted as cumin seed (assumed proxy,
    // as tier 2’s missi roti does: USDA has no ajwain); cumin 2.31 g in all. Coriander leaves: ¼ cup (B, 4 g, ×0.8 =
    // 3.2 g); A’s "large handful" is unmeasured, so half of B’s, 1.6 g. A alone: ½ red onion (55 g, half a medium onion,
    // piece size assumed); B alone: 3 tbsp hung curd (45.9 g at the yogurt tablespoon, as greek_yogurt, ×0.8), ⅓ tsp
    // baking soda (1.53 g, ×0.8), 1 inch ginger (6 g, assumed as in tier 2, ×0.8) and ½ tsp chilli powder (×0.8); each
    // at half. Left out: garam masala (½ tsp in A, ¼ tsp in B, about 0.7 g after averaging; no USDA entry) and B’s
    // ½ tsp chaat masala (at half, under 1 g).
    batch: [
      ['maida', 300], ['ghee_in_dough', 29.95], ['oil_in_dough_sunflower', 5.44], ['greek_yogurt', 18.36],
      ['sugar', 3.78], ['salt', 8.4], ['baking_powder', 1.5], ['baking_soda', 0.61],
      ['potato', 485, 'potato_boiled_skin'], ['onion', 27.5], ['green_chilli', 4.7], ['ginger', 2.4],
      ['coriander_leaves', 1.6], ['coriander_powder', 2.52], ['cumin', 2.31], ['chilli_powder', 0.36],
    ],
    cook: { bread: 'flour_baked', dairy: 'milk_heated', veg: 'veg_baked' },
    // The butter on top: B brushes its cooked kulchas liberally with butter or ghee and lists ½ cup ghee for it (120 ml
    // at 0.8533 g/ml, 102.4 g, ×0.8 = 81.9 g); A drizzles "a little" ghee on each side as it cooks, unmeasured, so it
    // takes B’s amount and normal rests on one recipe. Counted as ghee: A cooks with ghee and B allows butter or ghee
    // (RECIPE-SPEC rule 8: the fat both allow), though restaurants often finish it with butter. Heavy is ×2 (assumed:
    // no published restaurant or dhaba figure found).
    fat: { type: 'ghee', g: 81.9, heavy_factor: 2 },
    yield: {
      base_g: 977.7,
      water_g: 180,
      how: 'Everything that goes in (894.4 g) plus the kneading water (175–185 ml in A, the middle, 180 g; B kneads with water "as needed", so it takes A’s; mean 180 g), less 9% on the tawa: FSANZ AUSNUT’s weight-change factor for savoury filled breads (bread with vegetables etc.), baked from raw ingredients, −9%, as tier 2’s litti uses (the category is assumed: an Amritsari kulcha is a tandoor bread, made at home on a hot tawa and over the flame). Given as base_g because the butter goes on after cooking and must not lose 9%. About 57% water before the butter: wetter than a plain bread because the potato filling keeps most of its water inside the dough.',
    },
    servings: [
      { unit: 'kulcha', label: '1 Amritsari kulcha', share: 1 / 10, source: 'Anjum Anand (SBS Food): 10 kulchas from 300 g flour' },
      { unit: 'kulcha', label: '1 large Amritsari kulcha', share: 46.9 / 300, source: 'Archana’s Kitchen: 8 kulchas from 3 cups maida (375 g), 46.9 g flour each' },
    ],
    estimated: 'The butter rests on one recipe (Archana’s Kitchen’s ½ cup of ghee for brushing); the other cooks with an unmeasured “little” ghee. The two recipes’ potato differs about twofold per gram of flour (650 g cooked per 300 g, against four unsized potatoes per 375 g, taken as 125 g each), and the weight lost on the tawa borrows FSANZ’s factor for baked filled breads; no analysed kulcha was found.',
    sources: [
      { cite: 'Anjum Anand, Spiced potato-stuffed Amritsari kulcha bread (from I Love India), SBS Food', url: 'https://www.sbs.com.au/food/recipe/spiced-potato-stuffed-amritsari-kulcha-bread/qzqjz2dea' },
      { cite: 'Archana’s Kitchen, Aloo kulcha (spiced potato stuffed Indian flat bread)', url: 'https://www.archanaskitchen.com/recipe/aloo-kulcha-recipe-spiced-potato-stuffed-indian-flat-bread' },
      { cite: 'FSANZ AUSNUT 2011–13 recipe weight-change factors: savoury filled or topped breads (bread with cheese, bacon, vegetables, fruit etc.), baked from raw ingredients, −9%' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents, Table 21: potato with peel, boiled, edible part 0.80 of the raw weight' },
    ],
  },
];
