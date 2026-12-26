// Tier 4, street food and chaat (part 2): samosa chaat, aloo chaat, kathi rolls and the Bombay sandwich. Read by
// scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier4/chaat-2.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 4.5 g a teaspoon and 13.6 g a tablespoon, salt 6 g a teaspoon, sugar 4.2 g a teaspoon, chilli powder,
// coriander powder 1.8 g and cumin 2.1 g a teaspoon, turmeric 3.0 g, yogurt 245 g a cup, an Indian green chilli about
// 4 g, a garlic clove 3 g); cups are 240 ml; any other measure names its USDA food or label. Chaat masala, amchur,
// garam masala, kasuri methi, ajwain and hing have no USDA entry and are left out, named in each dish. "Oil" with no
// kind is refined sunflower oil (tier 4; assumed).
//
// Chutneys and other built dishes go in as dishes (`['@lili-chutney', g]`), at their normal-oil numbers, with the spoon
// weights their own specs give: lili chutney 15 g a tablespoon (240 g a cup), khajur ambli ni chutney 19 g a
// tablespoon (304 g a cup). Sev is tier 1's sub-recipe at 55 g a cup, the mean of two Haldiram plain bhujia labels
// (USDA branded FDC 484246, 35 g a cup; 904996, 50 g per ⅔ cup).
//
// Not built:
// - Raj kachori: its big hollow shell is deep-fried, and no published fat figure for the fried shell was found (no
//   USDA branded, FNDDS or Open Food Facts product named raj kachori, and no study). The nearest figures are other
//   snacks and stay candidates: Gupta et al. 2016's street kachori, 31.99 (rural) and 46.61 (urban) g fat per 100 g,
//   a filled kachori (tier 2's khasta kachori uses them); tier 1's dry kachori labels; Murthy et al. 2015's oil
//   uptake for a wheat puri (6.5 / 7.9% of the eaten weight, as gujarati.mjs's puri).

const BOGNAR = 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03)';
const SEV_CUP = 'USDA branded FDC 484246 and 904996, Haldiram plain bhujia: 35 g a cup and 50 g per ⅔ cup (the cup of sev, 55 g)';

export const DISHES = [
  {
    id: 'samosa-chaat',
    name: 'Samosa chaat',
    aliases: [
      'samosa chat', 'samosa chole chaat', 'chole samosa chaat', 'chhole samosa chaat', 'samosa chana chaat',
      'chana samosa chaat', 'samosa chaat with chole', 'dahi samosa chaat', 'समोसा चाट', 'छोले समोसा चाट',
      'समोसा छोले चाट', 'smashed samosa chaat',
    ],
    group: 'Street food and chaat',
    processing: 'processed', // fried samosa and bought sev
    refined_carbs: false, // the samosa's maida, the chutneys' jaggery and the sugar are under half the carbohydrate
    // Assembled: broken samosas on a bed of chole, topped with yogurt, chutneys, onion, coriander and sev. Both recipes
    // make the chole from 1 cup dried chickpeas and use 8 samosas, so neither is scaled. The chole is counted as tier 3's
    // chole, which is also made from 1 cup (200 g) dried chickpeas. Ministry of Curry (B) spoons all of its chole over
    // the samosas: one whole batch, 1188.7 g as eaten (assumed to cook down like tier 3's). Spice Up the Curry (A) makes
    // a batch but puts ⅓–½ cup on each of its 8 plates (the middle, 3⅓ cups; its other per-plate amounts add up to its
    // ingredient list), at the chole's own katori density, 1.06 g/ml (254.4 g a cup): 848.0 g. Mean 1018.4 g.
    // Samosas: 8 large Punjabi samosas (A) and 8 medium (B's first choice; it also allows 4 large), at tier 1 samosa's
    // own serving weights, 80.9 g large (Indian Healthy Recipes) and 61.3 g medium
    // (Ministry of Curry's own samosa): 647.2 g and 490.4 g, mean 568.8 g. Yogurt 1 cup in both. Green chutney 1 cup
    // (A, 240 g) and ½ cup (B, 120 g); sweet tamarind-date chutney 1–1½ cups (A, the middle, 380 g) and ½ cup (B,
    // 152 g). Sev: 1 cup nylon sev (A) and ½ cup thin sev (B). Red onion, chopped: 1 cup (A) and ½ cup (B), USDA 160 g a
    // cup. Coriander leaves ¼ cup (A) and ½ cup (B), USDA ¼ cup = 4 g. A alone, at half: 1 tbsp chilli powder. B alone,
    // at half: 2 tsp sugar beaten into the yogurt. Salt: B's 1 tsp kosher salt in the yogurt, weighed by the label of
    // Morton coarse kosher salt (USDA branded FDC 2013041: ¼ tsp = 1.2 g), 4.8 g; A salts its yogurt with no amount, so
    // it takes B's. Pomegranate arils: ½ cup in both (A: "if using", B: a plain topping), USDA ½ cup = 87 g. Left out:
    // chaat masala (2 tbsp A, 2 tsp B; no USDA entry).
    batch: [
      ['@chole', 1018.4], ['@samosa', 568.8], ['yogurt', 245], ['@lili-chutney', 180], ['@khajur-ambli-ni-chutney', 266],
      ['sev', 41.25], ['onion', 120], ['pomegranate_seeds', 87], ['coriander_leaves', 6], ['chilli_powder', 2.7],
      ['sugar', 4.2], ['salt', 4.8],
    ],
    cook: { veg: 'none', dairy: 'none' }, // the onion and yogurt go on raw
    fat: null, // nothing is cooked in fat here: the oil is inside the samosa and the chole, at their normal levels
    yield: {
      factor: 1,
      of: ['yogurt'],
      water_g: 0,
      how: 'Assembled from parts already cooked or eaten raw, so each keeps its weight: the chole and samosa as built, the chutneys and sev as made, the yogurt, onion and coriander raw.',
    },
    servings: [
      { unit: 'plate', label: '1 plate (1 samosa)', share: 1 / 8, source: 'Spice Up the Curry: 8 servings, one large samosa each, from 8 samosas' },
      { unit: 'plate', label: '1 big plate (a quarter of the batch)', share: 1 / 4, source: 'Ministry of Curry: 4 servings from 8 medium samosas and 1 cup dried chickpeas' },
    ],
    estimated: 'The chole is tier 3’s chole, made from the same cup of dried chickpeas as both recipes, not their own; how much of it goes on (a whole batch, or ⅓–½ cup a samosa) differs between them. Chaat masala (about 2 tbsp in one recipe) is not counted (USDA has no entry), so sodium is lower than a plate seasoned with it.',
    sources: [
      { cite: 'Spice Up the Curry (Kanan Patel), Samosa chaat recipe', url: 'https://www.spiceupthecurry.com/samosa-chaat/' },
      { cite: 'Ministry of Curry (Archana Mundhe), My signature samosa chaat', url: 'https://ministryofcurry.com/samosa-chaat/' },
      { cite: 'USDA branded FDC 2013041, Morton coarse kosher salt: ¼ tsp = 1.2 g (B’s kosher salt)' },
      { cite: SEV_CUP },
    ],
  },
  {
    id: 'aloo-chaat',
    name: 'Aloo chaat',
    aliases: [
      'alu chaat', 'aloo chat', 'alu chat', 'aloo ki chaat', 'delhi aloo chaat', 'delhi style aloo chaat',
      'fried aloo chaat', 'street style aloo chaat', 'आलू चाट', 'आलू की चाट', 'potato chaat',
      'fried potato chaat', 'spicy potato chaat',
    ],
    group: 'Street food and chaat',
    processing: 'processed', // the bought sev
    refined_carbs: false,
    // Delhi-style: boiled potatoes, cubed or halved, shallow-fried on a pan until crisp, then tossed with spices, lemon
    // and tamarind chutney. Both recipes use 4 medium potatoes, boiled and peeled, so neither is scaled: 125 g each
    // (Indian Healthy Recipes weighs 4 medium at 500 g), 500 g raw, and boiled in their skins and peeled, Bognár
    // 2002's edible part 0.80: 400 g. Onion: 2 tbsp chopped (A, USDA 10 g a tbsp) and 1 small, sliced (B, USDA 70 g).
    // Cumin: ½ tsp (A) and 1½ tsp (B), roasted and ground. Coriander leaves: 1 tbsp (A, USDA ¼ cup = 4 g); B's "a few
    // leaves" count at half of A's. Chilli powder: 1 tsp (B); A's "as required" takes B's. Lemon or lime juice: 1½
    // tsp lime juice (B, USDA 242 g a cup); A's lemon juice "as needed" takes B's amount (USDA 244 g a cup); each half.
    // Salt: ½ tsp salt and ½ tsp black salt (B, the black salt counted as table salt; assumed, as tier 2's papdi
    // chaat); A's black salt "to taste" takes B's. Sweet tamarind chutney: 2 tbsp (B, as `@khajur-ambli-ni-chutney`
    // at 19 g a tbsp); A lists meethi chutney with no amount, so it counts at half of B's. Nylon sev: ¼ cup (B, marked
    // optional but a usual topping; 55 g a cup); A's fine sev "as needed" takes B's. A alone, at half: 1 green chilli
    // (4 g) and ½ tsp crushed roasted coriander seed. Left out: chaat masala (both) and amchur (B), which have no USDA
    // entry; A's green chutney, listed with no amount in either recipe; A's pomegranate garnish.
    batch: [
      ['potato', 400, 'potato_boiled_browned'], ['onion', 45], ['coriander_leaves', 0.5], ['green_chilli', 2],
      ['cumin', 2.1], ['coriander_powder', 0.45], ['chilli_powder', 1.8], ['lemon_juice', 3.8], ['lime_juice', 3.78],
      ['salt', 6], ['@khajur-ambli-ni-chutney', 19], ['sev', 13.75],
    ],
    cook: { veg: 'none' }, // the onion and chilli go on raw; the potato's own class is set in its entry
    // The frying fat: 1–2 tbsp oil (A, the middle, 20.4 g) and 3–4 tbsp ghee or vegetable oil (B, the middle, 47.6 g as
    // oil), mean 34.0 g; B allows oil, so both count as sunflower oil. Heavy is ×2 (assumed: no published figure for a
    // street or restaurant aloo chaat; the street one is often deep-fried).
    fat: { type: 'sunflower_oil', g: 34, heavy_factor: 2 },
    yield: {
      base_g: 372.2,
      water_g: 0,
      how: 'The boiled, peeled potato (400 g) keeps 77% as eaten, Bognár 2002’s yield for roasted potatoes made from fresh boiled potato, fried in a pan with fat (0.77 ± 0.02), a factor that counts the fat taken up and is reckoned without the frying fat, as tier 2’s aloo tikki uses Bognár’s Rösti row: 308 g, less the 34 g of oil, 274 g. The onion, spices, lemon, salt, chutney and sev go on afterwards and keep their weight (98.2 g).',
    },
    servings: [
      { unit: 'plate', label: '1 plate', share: 1 / 4, source: 'Cubes n Juliennes and My Food Story: 4 servings from 4 medium potatoes' },
    ],
    estimated: 'The potato size is Indian Healthy Recipes’ weighed medium potato; neither recipe weighs its own. Chaat masala and amchur are not counted (USDA has no entry).',
    sources: [
      { cite: 'Cubes n Juliennes, Aloo chaat recipe (spicy aloo chaat)', url: 'https://www.cubesnjuliennes.com/spicy-aloo-chaat-recipe/' },
      { cite: 'My Food Story, Easy aloo chaat (Delhi style)', url: 'https://myfoodstory.com/easy-aloo-chaat-recipe/' },
      { cite: `${BOGNAR}: potato with peel, boiled, edible part 0.80; roasted potatoes from fresh boiled potato, fried in a pan with fat, 0.77` },
      { cite: 'Indian Healthy Recipes (Swasthi), Samosa recipe: 4 medium potatoes weighed at 500 g (the potato size)', url: 'https://www.indianhealthyrecipes.com/samosa-recipe-make-samosa/' },
      { cite: SEV_CUP },
    ],
  },
  {
    id: 'chicken-kathi-roll',
    name: 'Chicken kathi roll',
    aliases: [
      'chicken kati roll', 'chicken kathi rolls', 'chicken kati rolls', 'kolkata chicken kathi roll', 'chicken frankie',
      'chicken roll', 'chicken tikka roll', 'chicken tikka wrap', 'chicken paratha roll', 'চিকেন কাঠি রোল', 'চিকেন রোল',
      'चिकन काठी रोल', 'चिकन रोल', 'चिकन फ्रेंकी',
    ],
    group: 'Street food and chaat',
    processing: 'processed', // the paratha
    refined_carbs: true, // most of the carbohydrate is the maida paratha
    // Marinated chicken breast pan-fried with sliced onion and peppers, rolled in a flaky paratha with raw onion and
    // green chutney. Per 300 g boneless chicken breast, Indian Healthy Recipes' batch (A, weighed, 3 rolls); Ministry of
    // Curry (B, 1 lb, 453.6 g, 8 rolls) is scaled ×0.6614.
    // Marinade: Greek yogurt 2 tbsp (A) and plain yogurt 2 tbsp (B), 245 g a cup, each its own ingredient at half;
    // Kashmiri chilli powder ¾–1 tsp (A, the middle) and 1–2 tsp (B, the middle); lemon juice 1 tsp (A) and 1 tbsp (B),
    // USDA 244 g a cup. Salt: ½ tsp (A) and ½ tsp kosher salt with the vegetables plus 1 tsp in the marinade (B), weighed
    // by the label of Morton coarse kosher salt (USDA branded FDC 2013041: ¼ tsp = 1.2 g). B alone, at half: 1 tsp grated
    // ginger (USDA 2 g a tsp), 1 tsp pressed garlic (USDA 2.8 g a tsp), ¼ tsp turmeric.
    // Filling vegetables, cooked: sliced onion ¾ cup (A, USDA 115 g a cup sliced) and 1 medium red onion (B, USDA 110 g);
    // bell peppers 1 cup sliced (A, USDA 92 g) and 1 small red plus 1 small green (B, USDA 74 g each; piece size
    // assumed). B alone, at half: ½ cup chopped coriander stirred in (USDA ¼ cup = 4 g).
    // To roll, raw: sliced onion ⅓–½ cup (A, the middle) and 1 medium red onion (B); green chutney 2–3 tbsp (A, the
    // middle; A offers red chilli sauce, mint or coriander chutney or ketchup, and the coriander chutney B uses is taken)
    // and ½ cup (B), as `@lili-chutney` at 15 g a tbsp. A alone, at half: 2 green chillies (4 g each) and the juice of
    // 1 small lemon (47 g, RECIPE-SPEC's lemon; the small size assumed the same).
    // The paratha, as tier 4's Malabar parotta, the built flaky maida paratha (`@malabar-parotta`, which makes 500 g
    // from 250 g maida: 2.0 g of parotta per g of flour): A makes its own flaky parotta, 1 cup maida and ¾ cup atta
    // (125 g a cup and 120 g a cup, 215 g) for 4, of which a roll takes one, 53.75 g of flour, so 107.5 g each, 322.5 g
    // for 3 (A's layering and tawa oil are "generous", with no amount, so the parotta's own measured oil stands in;
    // assumed); B uses 8 frozen Kawan parathas, counted as Malabar parotta's own 62.5 g piece (Veg Recipes of India's 8
    // from 250 g maida; assumed for Kawan's), 500 g, ×0.6614 = 330.7 g. Mean 326.6 g. Its oil stays at the parotta's
    // normal level.
    // Left out: garam masala (both), kasuri methi (both) and chaat masala (A), which have no USDA entry; A's optional
    // egg (1–2 per roll, cooked onto the paratha), which makes it an egg chicken roll.
    batch: [
      ['chicken_breast', 300], ['greek_yogurt', 15.31], ['yogurt', 10.13], ['chilli_powder', 1.68], ['salt', 3.88],
      ['ginger', 0.66], ['garlic', 0.93], ['turmeric', 0.25], ['lemon_juice', 31.08], ['onion', 79.5],
      ['bell_pepper', 94.94], ['coriander_leaves', 2.65], ['onion', 60.33, 'none'], ['green_chilli', 4, 'none'],
      ['@lili-chutney', 58.43], ['@malabar-parotta', 326.6],
    ],
    cook: { poultry: 'poultry_roasted', veg: 'veg_stirfry', dairy: 'milk_heated' }, // pan-fried, dry heat
    // The filling's oil: 1 tbsp in A's marinade plus 1½ tbsp to cook the vegetables and chicken (34.0 g), and 2 tbsp in B
    // (27.2 g, ×0.6614 = 18.0 g); mean 26.0 g. Both say oil, so sunflower oil. Heavy is ×2 (assumed: no published
    // restaurant figure found). The paratha's own tawa oil is inside `@malabar-parotta` and doesn't change with the level.
    fat: { type: 'sunflower_oil', g: 26, heavy_factor: 2 },
    yield: {
      base_g: 885.2,
      water_g: 0,
      how: 'Sum of the parts, each cooked differently. The chicken and its wet marinade (yogurts, the marinade lemon juice, ginger, garlic: 334.6 g) keep 80%, Bognár 2002’s yield for escallop of chicken breast, pan fried (0.80 ± 0.02): 267.7 g; the spices and salt keep theirs (5.8 g). The onion cooked in the filling keeps 83% (Bognár 2002, onion, transparent, fried in a pan with fat, 0.83 ± 0.02): 66.0 g; the peppers 74% (Bognár 2002, paprika stew, 0.74 ± 0.03; taken for a short sauté, assumed): 70.3 g. The coriander, the raw onion, chilli and lemon juice, the chutney and the paratha go in as they are (475.5 g). The filling’s oil is added on top, as all of it stays in the pan-fried filling.',
    },
    servings: [
      { unit: 'roll', label: '1 large roll', share: 1 / 3, source: 'Indian Healthy Recipes: 3 rolls from 300 g chicken breast' },
      { unit: 'roll', label: '1 roll', share: 1 / 5.29, source: 'Ministry of Curry: 8 rolls from 1 lb chicken breast, 5.29 per 300 g' },
    ],
    estimated: 'The paratha is tier 4’s Malabar parotta, at its own normal tawa oil: one recipe’s paratha is bought and the other’s oil is not measured, and their piece weights are assumed. The oil level changes only the filling’s oil.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Chicken kathi roll (chicken frankie), with its parotta', url: 'https://www.indianhealthyrecipes.com/chicken-kathi-roll/' },
      { cite: 'Ministry of Curry (Archana Mundhe), The best chicken kathi rolls', url: 'https://ministryofcurry.com/chicken-kathi-rolls/' },
      { cite: `${BOGNAR}: escallop of chicken (breast), pan fried, 0.80; onion, transparent, roasted (pan-fried with fat), 0.83; paprika, stew, 0.74` },
      { cite: 'USDA branded FDC 2013041, Morton coarse kosher salt: ¼ tsp = 1.2 g (B’s kosher salt)' },
    ],
  },

  {
    id: 'paneer-kathi-roll',
    name: 'Paneer kathi roll',
    aliases: [
      'paneer kati roll', 'paneer kathi rolls', 'paneer kati rolls', 'paneer frankie', 'paneer roll', 'paneer tikka roll',
      'paneer tikka wrap', 'paneer paratha roll', 'পনির কাঠি রোল', 'পনির রোল', 'पनीर काठी रोल', 'पनीर रोल',
      'पनीर फ्रेंकी', 'cottage cheese kathi roll',
    ],
    group: 'Street food and chaat',
    processing: 'processed', // the paratha
    refined_carbs: false, // the lachha paratha is whole wheat
    // Marinated paneer pan-fried with sliced onion and peppers, rolled in a paratha with raw onion and green chutney.
    // Both recipes weigh 250 g paneer and make 4 rolls, so neither is scaled: Whisk Affair (A) and Indian Healthy
    // Recipes (B, 4 large or 6 medium; the first is taken).
    // Marinade: plain yogurt 3 tbsp (A) and Greek yogurt 2 tbsp (B), 245 g a cup, each its own ingredient at half;
    // Kashmiri chilli powder 1 tbsp (A) and 1 tsp (B); ginger-garlic paste 1 tbsp (A) and 1 tsp (B, optional but stirred
    // in), split half ginger (USDA 2 g a tsp) and half garlic (USDA 2.8 g a tsp) by volume (assumed, as tier 2 does);
    // salt 1 tsp (A) and ⅓–½ tsp (B, the middle). A alone, at half: ½ tsp turmeric and 1 tbsp lime juice (USDA 242 g a
    // cup). B alone, at half: 1 tsp coriander powder, ½ tsp cumin powder and 1 tsp lemon juice.
    // Filling vegetables, cooked: sliced onion ½ cup (A) and 1 cup (B), USDA 115 g a cup; bell peppers, ¼ cup each of
    // red, green and yellow (A) and 1 cup (B), sliced, USDA 92 g a cup. A alone, at half: ¼ cup sliced tomato (USDA
    // 180 g a cup; its seeds are not taken out of the weight) and 1 tbsp ketchup (USDA 17 g).
    // To roll, raw: sliced onion ½ cup (A) and ¼ cup (B, optional but part of the roll); green chutney ¼ cup (A) and 2
    // tbsp (B), as `@lili-chutney` at 15 g a tbsp. A alone, at half: 1 tbsp lime juice and 2 tbsp chopped coriander
    // (USDA ¼ cup = 4 g). B alone, at half: 2 green chillies (4 g each) and the juice of 1 small lemon (47 g, RECIPE-SPEC's
    // lemon; the small size assumed the same), both marked optional but part of the roll.
    // The paratha: A uses 4 lachha parathas (fresh or frozen) and B 4 large parathas (bought, or its own flaky parotta),
    // so tier 3's lachha paratha, the bread both allow (`@lachha-paratha`): A's at its 6-inch piece, 67.3 g (Tarla Dalal;
    // assumed for A's), B's at its large piece, 91.5 g (Tea for Turmeric; assumed for B's); 269.2 g and 366.0 g, mean
    // 317.6 g. Its ghee stays at the paratha's normal level.
    // Left out: garam masala (both), kasuri methi (both) and chaat masala (both), which have no USDA entry; A's optional
    // coal smoking with 1 tsp ghee; B's optional ½ cup carrot in the filling.
    batch: [
      ['paneer', 250], ['yogurt', 22.97], ['greek_yogurt', 15.31], ['chilli_powder', 3.6], ['turmeric', 0.75],
      ['coriander_powder', 0.9], ['cumin', 0.53], ['ginger', 2], ['garlic', 2.8], ['salt', 4.25], ['lime_juice', 15.12],
      ['lemon_juice', 26.04], ['onion', 86.25], ['bell_pepper', 80.5], ['tomato', 22.5], ['tomato_ketchup', 8.5],
      ['onion', 43.13, 'none'], ['green_chilli', 4, 'none'], ['coriander_leaves', 1], ['@lili-chutney', 45],
      ['@lachha-paratha', 317.6],
    ],
    cook: { veg: 'veg_stirfry', dairy: 'milk_heated' },
    rf: { paneer: 'cheese_broiled', tomato: 'tomato_fried' }, // seared like a tikka
    // The filling's oil: 1 tbsp in A's marinade (mustard oil "or any other cooking oil") plus 2 tsp in the pan (22.6 g),
    // and 1 tbsp in B's marinade plus 1 tbsp in the pan (27.2 g); mean 24.9 g. A names mustard oil and B’s “oil” allows
    // it, so mustard oil (RECIPE-SPEC averaging rule 8: the named fat both allow). Heavy is ×2 (assumed: no published restaurant figure found). The paratha's ghee is inside
    // `@lachha-paratha` and doesn't change with the level.
    fat: { type: 'mustard_oil', g: 24.9, heavy_factor: 2 },
    yield: {
      base_g: 911.8,
      water_g: 0,
      how: 'Sum of the parts. The paneer and its marinade (321.7 g, with the ketchup) are seared for a few minutes (A 1–2, B 4–5) and are taken to keep their weight (assumed, as tier 3’s kadai paneer: no table has paneer pan-fried). The onion cooked in the filling keeps 83% (Bognár 2002, onion, transparent, fried in a pan with fat, 0.83 ± 0.02): 71.6 g; the peppers 74% (Bognár 2002, paprika stew, 0.74 ± 0.03; taken for a short sauté, assumed): 59.6 g; the tomato 76% (Bognár 2002, fruit vegetables stewed, 0.76 ± 0.09): 17.1 g. The raw onion, chilli, lime and lemon juice, coriander, chutney and paratha go in as they are (441.8 g). The filling’s oil is added on top.',
    },
    servings: [
      { unit: 'roll', label: '1 roll', share: 1 / 4, source: 'Whisk Affair and Indian Healthy Recipes: 4 rolls from 250 g paneer' },
    ],
    estimated: 'Paneer is counted as queso fresco with a paneer label’s sodium (USDA has no paneer). The paratha is tier 3’s lachha paratha at its own normal ghee, and both recipes’ paratha sizes are assumed; the oil level changes only the filling’s oil.',
    sources: [
      { cite: 'Whisk Affair (Neha Mathur), Paneer kathi roll recipe', url: 'https://www.whiskaffair.com/paneer-kathi-roll-recipe/' },
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Paneer kathi roll recipe', url: 'https://www.indianhealthyrecipes.com/paneer-kathi-roll/' },
      { cite: `${BOGNAR}: onion, transparent, roasted (pan-fried with fat), 0.83; paprika, stew, 0.74; fruit vegetables stewed, 0.76` },
    ],
  },
  {
    id: 'bombay-sandwich',
    name: 'Bombay sandwich',
    aliases: [
      'bombay grilled sandwich', 'bombay veg grilled sandwich', 'bombay vegetable grilled sandwich', 'bombay veg sandwich',
      'mumbai sandwich', 'mumbai grilled sandwich', 'mumbai veg sandwich', 'बॉम्बे सैंडविच', 'मुंबई सैंडविच',
      'बॉम्बे ग्रिल्ड सैंडविच', 'वेज ग्रिल्ड सैंडविच', 'veg grilled sandwich', 'vegetable grilled sandwich',
      'grilled veg sandwich', 'grilled vegetable sandwich',
    ],
    group: 'Street food and chaat',
    processing: 'processed', // sliced white bread
    refined_carbs: true, // white bread
    // Built grilled (the DISHES.md line: veg grilled sandwich): white bread spread with butter and green chutney, layered
    // with steamed potato and beetroot and raw cucumber, tomato, onion and green pepper, buttered outside and grilled.
    // Per 4 slices, 2 sandwiches, in both: Indian Healthy Recipes (A, Bombay veg grilled sandwich) and Ministry of Curry
    // (B, Bombay sandwich, grilled or classic; its grilled version is taken). Bread at 27 g a slice, the mean of USDA's
    // two slice weights (25 and 29 g; assumed, as tier 2's bread pakora): 108 g.
    // Potato: 1 potato (A, taken as medium, Indian Healthy Recipes' 125 g) and 1 small (B, USDA 92 g; piece size
    // assumed); both steam it (A on a rack in the cooker) and peel it, keeping 80% (Bognár 2002, potato with peel,
    // steamed, edible part 0.80 ± 0.02): 100 g and 73.6 g, mean 86.8 g. Beetroot: 1 small in both (A marks it optional
    // and B lists it with the main vegetables, so it counts), USDA's 2-inch beet, 82 g (piece size assumed), steamed and
    // peeled at 80% (Bognár 2002, beetroots with skin, steamed, edible part 0.80 ± 0.02): 65.6 g.
    // Raw: onion 1 medium (A, USDA 110 g) and 1 small (B, 70 g); tomato 1 large (A, USDA 182 g) and 1 (B, taken as
    // medium, 123 g); cucumber 1 medium (A, USDA's only whole cucumber, 301 g; piece size assumed) and 1 Persian
    // cucumber (B, 85 g, the label of Smart & Final mini Persian cucumbers, USDA branded FDC 2611809); green pepper ¼
    // (A, taken as medium, USDA 119 g) and 1 small (B, USDA 74 g), optional in both but in both: 29.8 g and 74 g, mean
    // 51.9 g. Green chutney: ¼ cup (B), as `@lili-chutney` at 15 g a tbsp, 60 g; A makes its own coriander chutney and
    // spreads it "as needed", so it takes B's amount.
    // Left out: sandwich masala or chaat masala (A ½–¾ tsp plus a sprinkle, B 2 tsp), which has no USDA entry; the
    // cheese (optional in both: it makes a cheese grilled sandwich); B's ¼ cup ketchup (served with it, or spread on one
    // slice instead of chutney).
    batch: [
      ['white_bread', 108], ['potato', 86.8, 'potato_boiled_skin'], ['beetroot', 65.6], ['onion', 90],
      ['tomato', 152.5], ['cucumber', 193], ['bell_pepper', 51.9], ['@lili-chutney', 60],
    ],
    cook: { bread: 'flour_baked', root: 'root_steamed', veg: 'none' }, // the bread toasts; the vegetables only warm through
    // Butter: 2 tbsp in both (USDA 14.2 g a tbsp, 28.4 g), spread inside and out (A butters both sides of each slice; B
    // spreads a little under the chutney and butters the outside to grill), so it is the cooking fat. B says salted
    // butter; A says butter. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'butter', g: 28.4, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -18,
      water_g: 0,
      how: 'Everything that goes in (the potato and beetroot already steamed and peeled, as above) plus the butter loses 18% as eaten: FSANZ AUSNUT weight-change factor for sandwiches, grilled.',
    },
    servings: [
      { unit: 'sandwich', label: '1 sandwich', share: 1 / 2, source: 'Indian Healthy Recipes and Ministry of Curry: 2 sandwiches from 4 slices of bread' },
    ],
    estimated: 'The vegetable sizes are assumed (USDA’s, apart from Indian Healthy Recipes’ weighed medium potato and a Persian cucumber label); one recipe spreads its chutney “as needed”, so both take the other’s ¼ cup. Sandwich masala is not counted (USDA has no entry), so sodium is lower than a sandwich seasoned with it. The grill loss is FSANZ’s for grilled sandwiches in general. Both recipes’ whole vegetables are counted (neither says any is left over), so the sandwich is heavier and wetter than a street one, and its calories per 100 g are low; a sandwich’s calories are less affected.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Veg grilled sandwich (Bombay grilled sandwich)', url: 'https://www.indianhealthyrecipes.com/bombay-veg-grilled-sandwich-recipe/' },
      { cite: 'Ministry of Curry (Archana Mundhe), Authentic Bombay sandwich (grilled or classic)', url: 'https://ministryofcurry.com/bombay-sandwich/' },
      { cite: `${BOGNAR}: potato with peel, steamed, edible part 0.80; beetroots with skin, steamed, edible part 0.80` },
      { cite: 'FSANZ AUSNUT weight-change factors: sandwiches, grilled, −18%' },
      { cite: 'USDA branded FDC 2611809, Smart & Final mini Persian cucumbers: 1 mini cucumber = 85 g (B’s Persian cucumber)' },
      { cite: 'Indian Healthy Recipes (Swasthi), Samosa recipe: 4 medium potatoes weighed at 500 g (the potato size)', url: 'https://www.indianhealthyrecipes.com/samosa-recipe-make-samosa/' },
    ],
  },
];
