// Tier 2, Hindi-belt North Indian breads: the stuffed parathas, missi roti, baati and litti. Read by
// scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier2/breads.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (atta 120 g a cup, besan 92 g a cup, oil 4.5 g a teaspoon and 13.6 g a tablespoon, ghee 4.3 and 12.8 g, salt
// 6 g a teaspoon, chilli powder 1.8 g, coriander powder 1.8 g, cumin 2.1 g, turmeric 3.0 g a teaspoon, a green chilli
// 4 g, a garlic clove 3 g, a medium onion 110 g); any other measure names its USDA food. Cups are 240 ml. Flour dusted
// on while rolling is left out: most of it falls off, and no recipe weighs it. Spices with no USDA entry and under
// about 1 g a batch after averaging (ajwain, garam masala, amchur, chaat masala, kasuri methi, hing) are left out and
// named in each dish.
//
// The fat level is the ghee or oil put on the tawa (or, for baati and litti, the ghee they are dipped in). Oil or
// ghee kneaded into the dough is part of the bread (`oil_in_dough_sunflower`, `ghee_in_dough`), and so is oil spread
// inside a paratha before the stuffing goes in (`oil_in_base_sunflower`). "Oil" with no kind is sunflower oil in tier
// 2 (RECIPE-SPEC), and every dough oil here is unnamed but one: Cook with Manali's gobi paratha used avocado oil,
// counted as sunflower with the other recipe's. Butter or ghee put on a finished bread at the table is the
// add-on (`ghee-on-top`, `butter-on-top`, `makhan`).
//
// Cooked weight. The plain breads take the water share of the closest analysed bread (`moisture_pct`), as tier 1's
// breads do. A paratha stuffed with a wet filling (potato, cauliflower, radish, onion) can't: the dry paratha's
// 33.5% would squeeze most of the filling's water out of it, a loss of about a third of the raw paratha's weight on
// the tawa. Those take FSANZ's published weight-change factor for savoury filled breads with vegetables, pan-fried,
// −19% (AUSNUT 2011–13 recipe weight-change factors), applied to everything that goes in, kneading water and tawa
// fat included (`eaten_change_pct`). Boiled potatoes count at their peeled weight, 0.80 of the raw weight (Bognár
// 2002, Table 21: potato boiled in its peel, edible part).

// Mustard oil mixed into a sattu filling (sattu paratha, litti): part of the bread, like oil_in_base_sunflower, but
// the oil the recipes name. Same food and fill as FATS.mustard_oil in ingredients.mjs.
export const NEW_INGREDIENTS = {
  mustard_oil_in_base: { fdc: 172337, water: 0, fill: 171410, rf: 'none' }, // Oil, mustard; fill Oil, peanut
};

const FSANZ_FILLED ='FSANZ AUSNUT 2011–13 recipe weight-change factors: savoury filled or topped breads (bread with cheese, bacon, vegetables, fruit etc.), pan-fried, −19%';
const BOGNAR_POTATO = 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents, Table 21: potato with peel, boiled, edible part 0.80 of the raw weight';

export const DISHES = [
  {
    id: 'aloo-paratha',
    name: 'Aloo paratha',
    aliases: [
      'aloo ka paratha', 'aalu paratha', 'aalu ka paratha', 'alu paratha', 'aloo parantha', 'aloo parotha',
      'aloo ke parathe', 'potato paratha', 'potato stuffed paratha', 'stuffed potato paratha', 'bateta paratha',
      'batata paratha', 'आलू पराठा', 'आलू का पराठा', 'आलू के पराठे', 'બટાકા પરોઠા', 'આલૂ પરાઠા',
    ],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: false,
    // Per 240 g atta, Indian Healthy Recipes' batch (A, which weighs its atta and potatoes); Cook with Manali (B, 260 g
    // atta, also weighed) is scaled ×0.923. Potatoes, weighed raw: 350 g (A) and 400–450 g (B, the middle, 425 g,
    // ×0.923 = 392.3 g); the mean, 371.2 g raw, is 296.9 g boiled and peeled (Bognár's 0.80). Oil kneaded in: 1 tbsp
    // (A, 13.6 g; marked optional but part of the dough) and 2 tsp (B, 9 g, ×0.923); the mean, 10.96 g. B alone spreads
    // ½ tsp oil on each of its 8 rolled discs before the filling goes in (18 g, ×0.923), counted at half and kept in the
    // paratha as oil_in_base_sunflower. Salt, dough and filling: ¼ + ½ tsp (A, 4.5 g) and ½ + ½ tsp (B, 6 g, ×0.923); the mean,
    // 5.02 g. Green chilli 1 in both. Coriander leaves 2 tbsp in both (USDA ¼ cup = 4 g). Chilli powder ½ tsp (A) and
    // ¼ tsp (B). A alone: ¾ tsp grated ginger (USDA 2 g a tsp), ¾–1 tsp coriander powder (the middle, ⅞ tsp) and ½ tsp
    // fennel powder (USDA fennel seed 2 g a tsp); B alone: ½ tsp cumin powder; each at half. Left out: garam masala
    // (A ½–¾ tsp, B ¼ tsp), A's chaat masala and kasuri methi, B's amchur and both recipes' ¼ tsp ajwain.
    batch: [
      ['atta', 240], ['oil_in_dough_sunflower', 10.96], ['oil_in_base_sunflower', 8.31],
      ['potato', 296.9, 'potato_boiled_skin'], ['green_chilli', 3.85], ['ginger', 0.75], ['coriander_leaves', 1.92], ['chilli_powder', 0.66],
      ['coriander_powder', 0.79], ['cumin', 0.48], ['fennel_seed', 0.5], ['salt', 5.02],
    ],
    cook: { bread: 'flour_baked', veg: 'veg_steamed' },
    // The ghee on the tawa: 4 tbsp for A's 8 parathas (51.2 g); B puts about ½ tsp of oil or ghee on each side of each
    // of its 8 (8 tsp, counted as ghee, 34.4 g, ×0.923 = 31.75 g). The mean, 41.5 g. A names ghee first and B allows
    // it, so ghee. Heavy is ×2 (assumed: no published restaurant or dhaba figure found).
    fat: { type: 'ghee', g: 41.5, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -19,
      water_g: 198.5,
      how: 'Everything that goes in (the boiled and peeled potato, 296.9 g, at Bognár 2002’s 0.80 of its raw weight), plus the kneading water (¾ cup + 2 tbsp in A, 210 g; ¾ cup + 1–2 tbsp in B, the middle 202.5 g, ×0.923; mean 198.5 g), plus the tawa ghee, less 19% as eaten: FSANZ AUSNUT’s weight-change factor for savoury filled breads with vegetables, pan-fried. One paratha comes to about 82 g, 45–50% water: wetter than a plain paratha (USDA 33.5%) because the potato filling keeps most of its water inside the dough.',
    },
    servings: [
      { unit: 'paratha', label: '1 aloo paratha (8–9 in)', share: 1 / 8, source: 'Indian Healthy Recipes: 8 parathas of 8–9 in from 240 g atta; Cook with Manali also makes 8, of 7–8 in' },
      { unit: 'paratha', label: '1 large aloo paratha', share: 1 / 6, source: 'Indian Healthy Recipes: the two-disc method makes 6 large parathas from the same batch' },
    ],
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Aloo paratha', url: 'https://www.indianhealthyrecipes.com/aloo-paratha/' },
      { cite: 'Cook with Manali, Aloo paratha', url: 'https://www.cookwithmanali.com/aloo-paratha/' },
      { cite: FSANZ_FILLED },
      { cite: BOGNAR_POTATO },
    ],
  },

  {
    id: 'gobhi-paratha',
    name: 'Gobhi paratha',
    aliases: [
      'gobi paratha', 'gobhi ka paratha', 'gobi ka paratha', 'gobhi ke parathe', 'gobi parantha', 'gobhi parantha',
      'phool gobhi paratha', 'phool gobi paratha', 'phool gobhi ka paratha', 'cauliflower paratha',
      'stuffed cauliflower paratha', 'cauliflower stuffed paratha', 'गोभी पराठा', 'गोभी का पराठा', 'फूल गोभी का पराठा',
      'गोभी के पराठे',
    ],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: false,
    // Per 240 g atta (2 cups), Whisk Affair's batch (A); Cook with Manali (B, 1 cup) is scaled ×2. Both stuff the
    // paratha with grated raw cauliflower, salted only as it is stuffed and not squeezed, so all of it goes in: 2 cups
    // (A) and 1 cup (B), at 100 g a cup grated (Indian Healthy Recipes' gobi paratha: 450 g of florets grate to about
    // 4½ cups); 200 g in both after scaling. Oil kneaded in: 1 tbsp (A, 13.6 g) and 1 tsp (B, 4.5 g, ×2); the mean,
    // 11.3 g. Salt: ½ tsp in A's dough and 1 tsp in its filling (9 g); ¼ tsp in B's dough (×2, 3 g), and B salts the
    // filling "to taste", so A's 6 g is used: 9 g in both. Green chilli: 2 tsp chopped (A, USDA ½ cup = 75 g, so
    // 3.1 g a tsp) and 1 (B, ×2). Coriander leaves 2 tbsp in both (USDA ¼ cup = 4 g). A alone mixes in 1 cup grated
    // boiled potato (USDA boiled potato ½ cup = 78 g, the grated cup taken as the same, assumed) and 2 tsp grated
    // ginger (USDA 2 g a tsp); B alone, ½ tsp coriander powder; each at half. Left out: A's ½ tsp garam masala (B
    // sprinkles it unmeasured) and B's ¼ tsp ajwain. B's "little oil (optional)" on the disc is unmeasured, so none.
    batch: [
      ['atta', 240], ['oil_in_dough_sunflower', 11.3], ['cauliflower', 200], ['potato', 78, 'potato_boiled_skin'],
      ['green_chilli', 7.13], ['ginger', 2], ['coriander_leaves', 3], ['coriander_powder', 0.9], ['salt', 9],
    ],
    cook: { bread: 'flour_baked', veg: 'veg_steamed' },
    // The ghee on the tawa: 1 tsp on each side of each of A's 8 parathas (16 tsp of ghee or oil, 68.8 g as ghee) and
    // about ¼ tsp of oil on each side of each of B's 4 (2 tsp, ×2 = 4 tsp, counted as ghee, 17.2 g). The mean, 43.0 g.
    // Ghee: A names it first, B says ghee is the usual fat and uses oil herself. Heavy is ×2 (assumed: no published
    // restaurant or dhaba figure found).
    fat: { type: 'ghee', g: 43.0, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -19,
      water_g: 210,
      how: 'Everything that goes in (the raw cauliflower, nothing squeezed out), plus the kneading water (about ¾ cup in A, 180 g; ½ cup per cup of atta in B, ×2 = 240 g; mean 210 g), plus the tawa ghee, less 19% as eaten: FSANZ AUSNUT’s weight-change factor for savoury filled breads with vegetables, pan-fried, as for aloo paratha.',
    },
    servings: [
      { unit: 'paratha', label: '1 gobhi paratha (6–8 in)', share: 1 / 8, source: 'Whisk Affair: 8 parathas of 6 in from 2 cups atta; Cook with Manali: 4 of 7–8 in from 1 cup' },
    ],
    sources: [
      { cite: 'Whisk Affair (Neha Mathur), Gobi paratha', url: 'https://www.whiskaffair.com/gobhi-ka-paratha-cauliflower-flatbread/' },
      { cite: 'Cook with Manali, Gobi paratha', url: 'https://www.cookwithmanali.com/gobi-paratha/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Gobi paratha: 450 g florets grate to about 4½ cups (the cup weight only)', url: 'https://www.indianhealthyrecipes.com/gobi-paratha/' },
      { cite: FSANZ_FILLED },
    ],
  },

  {
    id: 'mooli-paratha',
    name: 'Mooli paratha',
    aliases: [
      'mooli ka paratha', 'mooli ke parathe', 'muli paratha', 'muli ka paratha', 'mooli parantha', 'mooli ke paranthe',
      'radish paratha', 'stuffed radish paratha', 'radish stuffed paratha', 'daikon paratha', 'मूली पराठा',
      'मूली का पराठा', 'मूली के पराठे',
    ],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: false,
    // Per 240 g atta (2 cups): Indian Healthy Recipes (A) and Piping Pot Curry (B) both use 2 cups, so neither is
    // scaled. Both grate the radish, salt it and squeeze out its juice; only the radish that stays in the paratha is
    // counted. A weighs it: 400 g grated, from which she squeezed 1.5 cups (360 g) of juice and kneaded the dough
    // with ½ cup + 2 tbsp (150 g) of it, keeping the rest for another day; so 40 g of squeezed radish plus 150 g of
    // juice stay, 190 g, and no water is added. B grates 1 large radish (USDA oriental radish, 7 in long, 338 g; piece
    // size assumed), squeezes it and throws the juice away; it is taken to lose the same 90% as A's (assumed: B
    // gives no amount), leaving 33.8 g, and B kneads with ¾ cup water. The mean, 111.9 g. Oil kneaded in: 1 tsp (A,
    // marked optional, 4.5 g) and 1 tbsp (B's ingredient list, 13.6 g; its method says 1 tsp); the mean, 9.05 g. Salt:
    // ½–¾ tsp on the radish (A, the middle, 3.75 g; some of it leaves with the surplus juice, which is not counted) and
    // ½ + ½ tsp (B, 6 g); the mean, 4.88 g. Ginger ½–¾ inch (A, taken as 6 g an inch, assumed, so 3.75 g) and 1 tsp
    // grated (B, USDA 2 g a tsp). Green chilli 1–2 in both (1.5 × 4 g). Coriander leaves 3–4 tbsp (A) and 2 tbsp (B), at
    // USDA's ¼ cup = 4 g. Chilli powder ⅓–½ tsp (A) and ½ tsp (B). Cumin powder ½ tsp in both. A alone: ⅛ tsp
    // turmeric, at half. Left out: A's garam masala and optional chaat masala, and both recipes' ajwain.
    batch: [
      ['atta', 240], ['oil_in_dough_sunflower', 9.05], ['radish', 111.9], ['ginger', 2.88], ['green_chilli', 6],
      ['coriander_leaves', 2.75], ['turmeric', 0.19], ['chilli_powder', 0.83], ['cumin', 1.05], ['salt', 4.88],
    ],
    cook: { bread: 'flour_baked', root: 'root_steamed', veg: 'veg_steamed' },
    // The ghee on the tawa: 2–3 tbsp for A's 8 parathas (the middle, 32 g) and 4 tbsp of ghee or oil for B's 8
    // (51.2 g as ghee). The mean, 41.6 g. Both name ghee first. Heavy is ×2 (assumed: no published restaurant or dhaba
    // figure found).
    fat: { type: 'ghee', g: 41.6, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -19,
      water_g: 90,
      how: 'Everything that stays in the paratha (the squeezed radish and the radish juice A kneads into its dough, counted as radish), plus the kneading water (none in A, which uses the juice; ¾ cup in B, 180 g; mean 90 g), plus the tawa ghee, less 19% as eaten: FSANZ AUSNUT’s weight-change factor for savoury filled breads with vegetables, pan-fried, as for aloo paratha.',
    },
    servings: [
      { unit: 'paratha', label: '1 mooli paratha (6–8 in)', share: 1 / 8, source: 'Indian Healthy Recipes: 8 parathas of 5–6 in from 2 cups atta; Piping Pot Curry: 8 of 7–8 in from 2 cups' },
    ],
    estimated: 'How much radish stays after squeezing is measured only in one recipe (A keeps about half of hers, as juice in the dough); the other is assumed to squeeze as hard. The squeezed-out juice is counted as having the radish’s own make-up, so fibre may be a little low.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Mooli paratha', url: 'https://www.indianhealthyrecipes.com/mooli-paratha/' },
      { cite: 'Piping Pot Curry (Meeta Arora), Mooli paratha', url: 'https://pipingpotcurry.com/mooli-paratha/' },
      { cite: FSANZ_FILLED },
    ],
  },

  {
    id: 'pyaz-paratha',
    name: 'Pyaz paratha',
    aliases: [
      'pyaz ka paratha', 'pyaaz paratha', 'pyaaz ka paratha', 'pyaj paratha', 'pyaj ka paratha', 'pyaz ke parathe',
      'onion paratha', 'onion stuffed paratha', 'stuffed onion paratha', 'onion parantha', 'kanda paratha',
      'प्याज पराठा', 'प्याज़ पराठा', 'प्याज का पराठा', 'प्याज़ का पराठा',
    ],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: false,
    // Per 240 g atta (2 cups), Veg Recipes of India's batch (A); Tarla Dalal (B, 1 cup) is scaled ×2. Both stuff the
    // paratha with raw, finely chopped onion: 1 large (A, 150 g) and ¾ cup (B, USDA chopped onion 160 g a cup, 120 g,
    // ×2 = 240 g); the mean, 195 g. Oil kneaded in: 1–2 tsp (A, marked optional; the middle, 6.75 g) and 1 tsp (B,
    // ×2 = 9 g); the mean, 7.88 g. Green chilli: 1–2 (A, 6 g) and 1 tsp chopped (B, USDA ½ cup = 75 g, so 3.1 g a tsp,
    // ×2). A's garam masala and chilli powder are "as required", so B's amounts are used for both: ¾ tsp garam masala
    // and ½ tsp chilli powder per cup (×2). Garam masala has no USDA entry; at 2.7 g it is more than a pinch, so it is
    // weighed as coriander seed (1.8 g a tsp) and counted half coriander, half cumin (assumed proxy), as tier 1's
    // kachori does. B alone: 2 tbsp coriander leaves (USDA ¼ cup = 4 g) and ¼ tsp turmeric (×2), each at half. Salt:
    // A's ½ tsp in the dough (3 g; B's is "to taste", so A's is used); neither measures the filling's, so the total is
    // set at about 1% of the cooked weight, 4.9 g (salt assumed). Left out: B's ½ tsp ajwain.
    batch: [
      ['atta', 240], ['oil_in_dough_sunflower', 7.88], ['onion', 195], ['green_chilli', 6.13], ['coriander_leaves', 2],
      ['coriander_powder', 1.35], ['cumin', 1.35], ['chilli_powder', 1.8], ['turmeric', 0.75], ['salt', 4.9],
    ],
    cook: { bread: 'flour_baked', veg: 'veg_steamed' },
    // The oil on the tawa: A drizzles 1–2 tsp of oil or ghee on each of its 9 parathas, read as the total for both
    // sides (the middle, 1½ tsp, 13.5 tsp, 60.75 g as oil); B smears ½ tsp of oil or ghee on each side of each of its
    // 4 (2 tsp, ×2 = 4 tsp, 18 g). The mean, 39.4 g. Both name oil first, with no kind, so sunflower oil (tier 2's
    // default, assumed). Heavy is ×2 (assumed: no published restaurant or dhaba figure found).
    fat: { type: 'sunflower_oil', g: 39.4, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -19,
      water_g: 100,
      how: 'Everything that goes in (the raw onion, nothing squeezed out), plus the kneading water (⅓–½ cup in A, the middle, 100 g; B says "enough", so A’s is used), plus the tawa oil, less 19% as eaten: FSANZ AUSNUT’s weight-change factor for savoury filled breads with vegetables, pan-fried, as for aloo paratha.',
    },
    servings: [
      { unit: 'paratha', label: '1 pyaz paratha (6 in)', share: 1 / 8, source: 'Tarla Dalal: 4 parathas of 6 in from 1 cup atta' },
      { unit: 'paratha', label: '1 small pyaz paratha', share: 1 / 9, source: 'Veg Recipes of India: 9 parathas from 2 cups atta' },
    ],
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Onion paratha (pyaz paratha)', url: 'https://www.vegrecipesofindia.com/onion-paratha-recipe/' },
      { cite: 'Tarla Dalal, Onion paratha (pyaz ka paratha)', url: 'https://www.tarladalal.com/onion-paratha-recipe-pyaaz-ka-paratha-42146r' },
      { cite: FSANZ_FILLED },
    ],
  },

  {
    id: 'sattu-paratha',
    name: 'Sattu paratha',
    aliases: [
      'sattu ka paratha', 'sattu ke parathe', 'sattu parantha', 'sattu bhara paratha', 'bihari sattu paratha',
      'stuffed sattu paratha', 'sattu stuffed paratha', 'roasted gram flour paratha', 'सत्तू पराठा', 'सत्तू का पराठा',
      'सत्तू के पराठे', 'सत्तू भरा पराठा',
    ],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: false,
    // Per 260 g atta, Cook with Manali's batch (A, which weighs its atta and sattu); Tarla Dalal (B, 1 cup, 120 g) is
    // scaled ×2.167. Sattu: 150 g (A, weighed) and ¾ cup (B, at Veg Recipes of India's weighed 130 g a cup, 97.5 g,
    // ×2.167 = 211.3 g); the mean, 180.6 g. Mustard oil mixed into the filling (part of the paratha,
    // mustard_oil_in_base): 1 tbsp + 2 tsp (A, 22.6 g) and 1 tbsp plus 1 tsp of pickle oil, taken as mustard oil (B,
    // 18.1 g, ×2.167 = 39.2 g); the mean, 30.9 g. Onion 1 small in both (70 g). Green chilli 2 in both. Coriander
    // leaves 3 tbsp (A) and 2 tbsp (B), at USDA's ¼ cup = 4 g. Lemon juice 2 tsp (A, USDA 244 g a cup, 10.2 g) and
    // half a lemon (B, 23.5 g, ×2.167). Salt: ½ + ½ tsp (A, 6 g) and ¼ tsp in B's dough (×2.167, 3.25 g) plus, for its
    // filling "to taste", A's 3 g. A alone: 2 tsp minced garlic (USDA 2.8 g a tsp) and 1 tbsp pickle masala, which has
    // no USDA entry and is counted as ground mustard seed (USDA 6.3 g a tbsp; assumed proxy: the masala of a mango
    // pickle is mostly split mustard seed); B alone: 1 tsp oil kneaded in, 1 tsp grated ginger (USDA 2 g a tsp) and
    // ½ tsp roasted cumin powder; each at half. Left out: ajwain and kalonji (both recipes, under 1 g each) and B's
    // 1 tsp amchur (no USDA entry; 2.7 g at half after scaling, a few kcal).
    batch: [
      ['atta', 260], ['oil_in_dough_sunflower', 4.88], ['sattu', 180.6], ['mustard_oil_in_base', 30.9],
      ['onion', 110.8], ['green_chilli', 12.67], ['coriander_leaves', 3.67], ['lemon_juice', 30.55], ['garlic', 2.8],
      ['ginger', 2.17], ['cumin', 1.14], ['mustard_seed', 3.15], ['salt', 6.13],
    ],
    cook: { bread: 'flour_baked', flour: 'flour_baked', veg: 'veg_steamed' },
    // The ghee on the tawa: ½–1 tsp of oil or ghee on each side of each of A's 8 parathas (the middle, ¾ tsp, 12 tsp,
    // 51.6 g as ghee) and B's 2 tbsp of ghee for its 4 (25.6 g, ×2.167 = 55.5 g). The mean, 53.5 g. B names ghee,
    // and A allows it. Heavy is ×2 (assumed: no published restaurant or dhaba figure found).
    fat: { type: 'ghee', g: 53.5, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -19,
      water_g: 301.9,
      how: 'Everything that goes in, plus the water (1 cup for A’s dough and 1½ tbsp to wet its filling, 262.5 g; about ½ cup for B’s dough and 2–3 tbsp for its filling, the middle 157.5 g, ×2.167 = 341.3 g; mean 301.9 g), plus the tawa ghee, less 19% as eaten: FSANZ AUSNUT’s weight-change factor for savoury filled breads, pan-fried, as for the other stuffed parathas.',
    },
    servings: [
      { unit: 'paratha', label: '1 sattu paratha', share: 1 / 8, source: 'Cook with Manali: 8 parathas from 260 g atta (dough balls of 50–60 g); Tarla Dalal makes them about the same size, 4 from 120 g' },
    ],
    estimated: 'Sattu (roasted Bengal gram flour) is counted as USDA’s chickpea flour (besan), which is not roasted; it is most of the filling and about two fifths of the flour, so protein and fibre lean on that match. The pickle masala is counted as mustard seed.',
    sources: [
      { cite: 'Cook with Manali, Sattu paratha', url: 'https://www.cookwithmanali.com/sattu-paratha/' },
      { cite: 'Tarla Dalal, Sattu paratha', url: 'https://www.tarladalal.com/sattu-paratha-7933r' },
      { cite: 'Veg Recipes of India, Sattu paratha: 1 cup of sattu weighed at 130 g (the cup weight only)', url: 'https://www.vegrecipesofindia.com/sattu-paratha/' },
      { cite: FSANZ_FILLED },
    ],
  },

  {
    id: 'missi-roti',
    name: 'Missi roti',
    aliases: [
      'missi rotti', 'missi chapati', 'besan roti', 'besan ki roti', 'besan wali roti', 'rajasthani missi roti',
      'punjabi missi roti', 'gram flour roti', 'chickpea flour roti', 'मिस्सी रोटी', 'बेसन की रोटी', 'बेसन रोटी',
    ],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: false,
    // Per 240 g atta, Veg Recipes of India's batch (A, which weighs its atta, besan and onion); Cook with Manali (B,
    // 1½ cups, 180 g) is scaled ×1.333. Besan: 100 g (A, weighed) and ¾ cup (B, USDA 92 g a cup, 69 g, ×1.333 =
    // 92 g); the mean, 96 g. Ajwain is part of this bread (1 tsp in A, ½ tsp in B, more than a pinch), so it is counted
    // as cumin seed (2.1 g a tsp; assumed proxy, as tier 1's methi na gota does: USDA has no ajwain). Salt 1 tsp (A)
    // and ½ tsp (B). A alone: 1–2 green chillies (1.5 × 4 g), 50 g chopped onion and 3 tsp oil kneaded in; B alone:
    // ½ tsp turmeric, ½ tsp chilli powder, 1 tbsp yogurt (USDA 245 g a cup) and 2 tbsp chopped coriander (USDA ¼ cup
    // = 4 g); each at half. Left out: A's pinch of hing.
    batch: [
      ['atta', 240], ['besan', 96], ['cumin', 1.75], ['salt', 5], ['green_chilli', 3], ['onion', 25],
      ['oil_in_dough_sunflower', 6.75], ['turmeric', 1], ['chilli_powder', 0.6], ['yogurt', 10.2],
      ['coriander_leaves', 1.33],
    ],
    cook: { bread: 'flour_baked', flour: 'flour_baked', veg: 'veg_baked', dairy: 'milk_heated' },
    // No fat is cooked on in the batch: A spreads "some" ghee or oil on each side on the tawa and B cooks the roti dry
    // and brushes it with ghee to serve, neither with an amount. So fat is null, and the ghee is tier 1's add-on
    // (Ghee on top), logged on its own.
    fat: null,
    yield: {
      moisture_pct: 34.2,
      water_g: 231.5,
      how: 'A cooked missi roti is taken to be 34.2% water, the mean of USDA’s two analysed chapatis (FDC 174075, 35.4%; 171844, 33.0%), as for rotli: no analysed besan bread is in USDA, and missi roti is rolled and cooked on the tawa like a roti (assumed). Water in: ⅔–¾ cup (A, the middle, 170 g) and a little less than 1 cup (B, taken as 220 g, assumed, ×1.333 = 293 g); mean 231.5 g.',
    },
    servings: [
      { unit: 'roti', label: '1 missi roti (5–6 in)', share: 22.5 / 240, source: 'Cook with Manali: 8 rotis of 5–6 in from 180 g atta, 22.5 g atta each (Veg Recipes of India rolls the same size)' },
    ],
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Missi roti', url: 'https://www.vegrecipesofindia.com/missi-roti-recipe/' },
      { cite: 'Cook with Manali, Missi roti', url: 'https://www.cookwithmanali.com/missi-roti/' },
      { cite: 'USDA SR Legacy 174075 and 171844, chapati or roti: water 35.4 and 33.0 g per 100 g (the moisture)' },
    ],
  },

  {
    id: 'baati',
    name: 'Baati',
    aliases: [
      'bati', 'baatti', 'baati roti', 'rajasthani baati', 'rajasthani bati', 'baked baati', 'oven baati', 'ghee baati',
      'बाटी', 'बाती', 'राजस्थानी बाटी', 'घी बाटी', 'rajasthani baked wheat dough ball', 'baked wheat dough balls',
    ],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: false,
    // Baked baati only (a deep-fried baati or bafla is a fried item with no published fat figure). Per 180 g atta, Spice
    // Up the Curry's batch (A, 1½ cups at 120 g a cup); Cook with Manali (B, 1 cup) is scaled ×1.5. Ghee rubbed into the
    // flour (the moin, part of the baati): 6 tbsp (A, 76.8 g) and ⅓ cup (B, 68.3 g at 0.8533 g a ml, ×1.5 = 102.4 g);
    // the mean, 89.6 g. Salt "to taste" in A takes B's ½ tsp (×1.5, 4.5 g). Baking soda ¼ tsp (A, USDA 4.6 g a tsp,
    // 1.15 g) and a pinch (B, 0.4 g, ×1.5); the mean, 0.88 g. B alone: ¼ cup semolina (USDA 167 g a cup), 2 tbsp besan,
    // ¼ tsp fennel powder (USDA fennel seed 2 g a tsp), ⅛ tsp chilli powder and ¼ cup + 1 tbsp milk to bind the dough
    // (USDA 244 g a cup, 76.25 g); each ×1.5 and at half. A binds with water instead (in the yield). Left out: B's ¼ tsp
    // ajwain (0.4 g after scaling and halving) and the ghee B brushes on before baking (no amount).
    batch: [
      ['atta', 180], ['ghee_in_dough', 89.6], ['semolina', 31.3], ['besan', 8.63], ['milk', 57.2], ['salt', 4.5],
      ['baking_soda', 0.88], ['fennel_seed', 0.38], ['chilli_powder', 0.17],
    ],
    cook: { bread: 'flour_baked', flour: 'flour_baked', dairy: 'milk_heated' },
    // The ghee the baked baati go into: B serves its 8 with ¼ cup of melted ghee (51.2 g, ×1.5 = 76.8 g), poured over
    // the crushed baati with the dal. A says baati are traditionally dipped in a bowl of ghee but skips the dip and puts
    // "a couple of teaspoons" on top without saying for how many, so it takes B's amount and normal rests on one
    // recipe. Heavy is ×2 (assumed: the dipping bowls in other recipes are what's set out, not what a baati soaks up,
    // and no measured uptake was found).
    fat: { type: 'ghee', g: 76.8, heavy_factor: 2 },
    yield: {
      base_g: 343.1,
      water_g: 56.25,
      how: 'Everything that goes in (372.7 g) plus A’s water at half (7–8 tbsp, 112.5 g, B uses only milk; 56.25 g), less 20% in the oven: FSANZ AUSNUT’s weight-change factor for scones, baked from raw ingredients, −20%, the same as its factor for short-crust and flaky biscuits, and Bognár 2002 (Table 31) gives short-crust biscuits a yield of 0.80; a baati is a scone-like dough of flour rubbed with fat and bound with a little liquid, baked 30–45 minutes (A 40–45 minutes at 180 °C, B 30–36 minutes at 190 °C; the category is assumed). Given as base_g because the ghee dip goes on after baking and must not lose 20%. About 13% water before the dip (no analysed baati found).',
    },
    servings: [
      { unit: 'baati', label: '1 baati', share: 1 / 12, source: 'Cook with Manali: 8 baati from 120 g atta (15 g atta each, so 12 per 180 g); Spice Up the Curry makes 12–13 from 180 g, the same size. About 29 g before the ghee' },
    ],
    estimated: 'The ghee a baati is served with is measured in one recipe only (the other skips the traditional dip), and the oven weight loss borrows the factor for scones and short-crust biscuits; no analysed baati was found.',
    sources: [
      { cite: 'Spice Up the Curry (Kanan Patel), Dal bati', url: 'https://www.spiceupthecurry.com/dal-bati-recipe/' },
      { cite: 'Cook with Manali, Rajasthani dal bati', url: 'https://www.cookwithmanali.com/rajasthani-dal-bati/' },
      { cite: 'FSANZ AUSNUT 2011–13 recipe weight-change factors: scones, baked from raw ingredients, −20% (short-crust and flaky biscuits, baked, also −20%)' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents, Table 31: biscuits (short crust paste), baked, yield 0.80' },
    ],
  },

  {
    id: 'litti',
    name: 'Litti',
    aliases: [
      'litti roti', 'sattu litti', 'bihari litti', 'baked litti', 'sattu bhari litti', 'litthi', 'लिट्टी', 'सत्तू लिट्टी',
      'बिहारी लिट्टी', 'सत्तू भरी लिट्टी', 'sattu stuffed wheat balls', 'bihari stuffed wheat dough balls',
    ],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: false,
    // Baked litti only (a deep-fried litti is a fried item with no published fat figure). Both recipes use 240 g atta
    // (Veg Recipes of India, A, weighs it; Cook with Manali, B, 2 cups) and 1 cup of sattu (130 g, the cup weight Veg
    // Recipes of India weighed on its sattu paratha page), so nothing is scaled. Ghee rubbed into the dough (part of
    // the litti): 1 tbsp (A, 12.8 g) and 2 tbsp (B, 25.6 g); the mean, 19.2 g. Mustard oil in the filling: 2 tsp in both
    // (9 g, mustard_oil_in_base). Coriander leaves 2 tbsp in both (USDA ¼ cup = 4 g). Green chilli 1–2 tsp chopped (A,
    // the middle, 1.5 tsp at USDA 3.1 g a tsp) and 1 chilli (B, 4 g). Ginger 1 tsp chopped (A, USDA 2 g a tsp) and 1 in
    // grated (B, 6 g, assumed as in tier 1). Garlic 1 tsp chopped (A, USDA 2.8 g a tsp) and 4–5 cloves (B, 4.5 × 3 g).
    // A alone: ½ tsp each of cumin seed, fennel seed and chilli powder and 2 tsp lemon juice (USDA 244 g a cup); B
    // alone: 2 tbsp yogurt in the dough (USDA 245 g a cup), 1 medium onion (110 g) and 2 tbsp pickle masala, counted as
    // ground mustard seed (USDA 6.3 g a tbsp; assumed proxy, as in sattu paratha); each at half. Salt: ¼ tsp (A) and ½
    // tsp (B) in the dough, plus A's ¼ tsp black salt (counted as salt, at half); the filling is salted "to taste" in
    // both, so 3.5 g more is added to bring the total to about 1% of the cooked weight (salt assumed). Left out: ajwain
    // and kalonji (½ tsp of each in both, about 1 g each) and B's ½ tsp amchur.
    batch: [
      ['atta', 240], ['ghee_in_dough', 19.2], ['yogurt', 15.3], ['sattu', 130], ['mustard_oil_in_base', 9],
      ['onion', 55], ['green_chilli', 4.33], ['ginger', 4], ['garlic', 8.15], ['coriander_leaves', 2], ['cumin', 0.53],
      ['fennel_seed', 0.5], ['chilli_powder', 0.45], ['lemon_juice', 5.08], ['mustard_seed', 6.3], ['salt', 6.5],
    ],
    cook: { bread: 'flour_baked', flour: 'flour_baked', veg: 'veg_baked', dairy: 'milk_heated' },
    // The melted ghee the baked litti are broken into and dipped in: ¼ cup "or as required" (A, 51.2 g at 0.8533 g a
    // ml) and ½ cup (B, 102.4 g), each for the same 240 g atta batch. The mean, 76.8 g, taken as all eaten (assumed: the
    // recipes set it out for the batch and no measured uptake was found). Heavy is ×2 (assumed: no published figure
    // found). The ghee A brushes on before charring the litti over a flame is optional and unmeasured: left out.
    fat: { type: 'ghee', g: 76.8, heavy_factor: 2 },
    yield: {
      base_g: 648.5,
      water_g: 206.25,
      how: 'Everything that goes in (506.3 g) plus the water (¾ cup for A’s dough, 180 g, which B, kneading with water “as needed”, takes too; 1–2 tbsp to dampen A’s filling and 2 tbsp for B’s, mean 26.25 g), less 9% in the oven: FSANZ AUSNUT’s weight-change factor for savoury filled breads (bread with vegetables etc.), baked from raw ingredients, −9%, the baked form of the factor the stuffed parathas use (both bake about 40 minutes at about 200 °C; the category is assumed). Given as base_g because the ghee dip goes on after baking and must not lose 9%. About 40% water before the dip (no analysed litti found).',
    },
    servings: [
      { unit: 'litti', label: '1 litti', share: 1 / 8, source: 'Cook with Manali: 8 litti from 240 g atta and 1 cup sattu; Veg Recipes of India uses the same batch for 4 servings, rolling 5–6 in circles. About 81 g before the ghee' },
    ],
    estimated: 'Sattu (roasted Bengal gram flour) is counted as USDA’s chickpea flour (besan), which is not roasted; it is the whole filling, so protein and fibre lean on that match. The pickle masala is counted as mustard seed.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Litti chokha', url: 'https://www.vegrecipesofindia.com/litti-chokha-recipe/' },
      { cite: 'Cook with Manali, Litti chokha', url: 'https://www.cookwithmanali.com/litti-chokha/' },
      { cite: 'Veg Recipes of India, Sattu paratha: 1 cup of sattu weighed at 130 g (the cup weight only)', url: 'https://www.vegrecipesofindia.com/sattu-paratha/' },
      { cite: 'FSANZ AUSNUT 2011–13 recipe weight-change factors: savoury filled or topped breads (bread with cheese, bacon, vegetables, fruit etc.), baked from raw ingredients, −9%' },
    ],
  },
];
