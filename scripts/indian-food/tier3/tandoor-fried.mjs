// Tier 3, Punjabi: paneer tikka, seekh kebab and paneer tikka masala. Read by scripts/build-indian-dishes.mjs (check
// with --only scripts/indian-food/tier3/tandoor-fried.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 4.5 g a teaspoon and 13.6 g a tablespoon, mustard oil included; ghee 12.8 g a tablespoon; salt 6 g a
// teaspoon; turmeric 3.0 g, chilli powder 1.8 g, coriander powder 1.8 g and cumin 2.1 g a teaspoon; sugar 4.2 g a
// teaspoon; yogurt 245 g a cup; onion 110 g medium and 150 g large; a garlic clove 3 g; an Indian green chilli about
// 4 g; the juice of one lemon 47 g; cups of 240 ml). Other USDA measures used: a green sweet pepper 164 g large and
// 119 g medium (170427); spearmint 11.4 g per 2 tbsp (173475); coriander leaves 1 g a tbsp (4 g per ¼ cup, 169997);
// besan 92 g a cup (174288); heavy cream 15 g a tbsp (170859); butter 14.2 g a tbsp (173410); lemon juice 244 g a cup,
// 5.1 g a tsp (167747); the juice of a lime 44 g (168156); ginger 2 g and garlic 2.8 g a tsp; black pepper 2.3 g a tsp
// ground; curry powder 2 g a tsp (170924); mashed papaya 230 g a cup, 14.4 g a tbsp (169926). Greek yogurt and hung
// curd take the yogurt cup (245 g), as tier 3's chicken dishes do. Ginger-garlic paste is half ginger and half garlic
// by volume, and ginger "1 inch" is 6 g (both assumed, as tiers 1 and 2 do). Kashmiri chilli powder counts as chilli
// powder, black salt as salt (USDA has no kala namak; assumed). "Oil" with no kind is sunflower oil (RECIPE-SPEC,
// tier 3; assumed). Left out (no USDA entry, or under about 1 g a batch): garam masala, chaat masala, kasuri methi,
// amchur, ajwain, saffron and nutmeg, a cinnamon stick taken out before blending, and garnishes (lemon squeezed on at
// the table, coriander on top). Each dish names its own.
//
// Paneer is the `paneer` key (queso fresco standing in, with a paneer label's sodium). Greek yogurt is `greek_yogurt`,
// defined in tier3/chicken.mjs.
//
// Not built here (no published fat figure for the fried item itself; see the report): Amritsari fish and paneer
// pakora.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });
const PANEER_NOTE =
  'Paneer is counted as USDA queso fresco (USDA never analysed paneer; queso fresco is the closest fresh cheese on water, protein and fat) with the sodium of a paneer label, so its vitamins and minerals are a cheese’s, not paneer’s own, and its amino acids show as not measured.';
const AHUJA = {
  cite: 'Ahuja KK, Goyal GK. Combined effect of vacuum packaging and refrigerated storage on the chemical quality of paneer tikka. J Food Sci Technol 2013;50(3):620–623, doi:10.1007/s13197-012-0688-x (Table 1: moisture of freshly baked paneer tikka 46.8 ± 0.09%, day 0)',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3602555/',
};
const FSANZ_TOMATO_GRILLED = 'FSANZ AUSNUT weight-change factors: tomato, boiled or grilled, −20%';

export const NEW_INGREDIENTS = {
  // The lamb fat that renders out of fatty mince as it cooks and stays behind in the pan or drips off the grill, taken
  // back out with negative grams, as acid_whey is for hung curd. USDA has no rendered lamb or mutton fat; beef tallow
  // (rendered beef fat, about 100% fat, no water) stands in for it.
  lamb_drippings: { fdc: 171400, water: 0, rf: 'none', subtract: true, proxy: 'Fat, beef tallow: USDA has no rendered lamb fat' },
  // Curry powder, the blend Cook with Manali's paneer tikka masala gravy uses; no key had it.
  curry_powder: { fdc: 170924, water: 8.8, rf: 'none' }, // Spices, curry powder (SR Legacy, 50 of 50 columns)
};

export const DISHES = [
  {
    id: 'paneer-tikka',
    name: 'Paneer tikka',
    aliases: [
      'paneer tikka kebab', 'paneer tikka kabab', 'tandoori paneer tikka', 'tandoori paneer', 'panir tikka', 'paneer tikka dry',
      'ਪਨੀਰ ਟਿੱਕਾ', 'ਤੰਦੂਰੀ ਪਨੀਰ ਟਿੱਕਾ', 'पनीर टिक्का', 'तंदूरी पनीर टिक्का', 'पनीर टिक्का कबाब', 'paneer tikka skewers',
      'grilled paneer tikka', 'paneer tikka starter', 'cottage cheese tikka', 'paneer tika',
    ],
    group: 'Tandoor, chicken and fish',
    processing: 'whole',
    refined_carbs: false,
    // Per 300 g paneer. Cook with Manali (A) weighs 300 g paneer, ×1; Indian Healthy Recipes (B) 200 g, ×1.5. Both
    // marinate paneer, onion and capsicum in a thick-yogurt marinade with mustard oil, thread them on skewers and bake at
    // 230 °C (450 °F) for about 10 minutes, then broil 2–3 minutes (B also gives tawa and air-fryer methods; the oven one
    // is taken, as both give it). Greek yogurt: 150 g, weighed (A), and 6 tbsp (B, 91.9 g; 137.8 g scaled), mean 143.9 g.
    // Onion: 1 large in both (150 g; B 225 g scaled), mean 187.5 g. Capsicum: 1 large (A, 164 g) and 1 red plus 1 green
    // (B, two USDA medium, 238 g; 357 g scaled; piece size assumed), mean 260.5 g, counted as green sweet pepper. Ginger
    // and garlic: half each of A's 1 tbsp ginger-garlic paste and B's 1¼ tsp. Coriander powder 2 tsp (A) and 1–1½ tsp
    // (B, optional, stirred in; taken as 1¼). Chilli powder: 1 tsp Kashmiri plus ¼ tsp red chilli (A) and 1–1½ tsp
    // (B, taken as 1¼). Salt ½ tsp (A) and ½–¾ tsp (B, taken as ⅝). Only in A, at half: the juice of 1 small lemon (taken
    // as the table's 47 g; piece size assumed), 2 tbsp each of chopped coriander and mint in the marinade. Only in B, at
    // half: ¼ tsp turmeric and 1 tbsp besan (optional, roasted in the marinade oil and stirred in). Left out: A's 1 tsp
    // chaat masala, ¾ tsp garam masala and 1 tsp kasuri methi, the lemon squeezed on after baking; B's 1 tsp garam
    // masala, 1 tsp chaat masala and 1 tsp kasuri methi (all no USDA entry) and ¼–½ tsp ajwain (optional; 0.6 g at half).
    batch: [
      ['paneer', 300], ['greek_yogurt', 143.91], ['onion', 187.5], ['bell_pepper', 260.5], ['ginger', 2.44], ['garlic', 3.41],
      ['coriander_powder', 3.49], ['chilli_powder', 2.81], ['turmeric', 0.56], ['salt', 4.31], ['lemon_juice', 23.5],
      ['coriander_leaves', 1.0], ['mint', 5.7], ['besan', 4.31],
    ],
    cook: { veg: 'veg_baked', dairy: 'milk_heated', flour: 'flour_baked' },
    rf: { paneer: 'cheese_broiled' },
    // Mustard oil, both recipes' fat: in the marinade, 2 tbsp, which A gives as 30 ml (27.2 g), and 1½ tbsp (B, 20.4 g;
    // 30.6 g scaled), mean 28.9 g; brushed on the baked tikka, 1 tbsp mustard oil or butter (B only, mustard oil, 20.4 g
    // scaled, at half: 10.2 g). Both spray the skewers with oil before baking, with no amount: left out. 39.1 g in all.
    // Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'mustard_oil', g: 39.1, heavy_factor: 2 },
    yield: {
      base_g: 744.3,
      how: 'Two parts. The paneer and its marinade (495.4 g, 191.8 g of it dry matter) bake to the analysed moisture of paneer tikka: 46.8% (Ahuja and Goyal 2013, paneer cubes in a curd marinade baked at 200 °C for 22–24 minutes), counting the 28.9 g of marinade oil as part of the baked pieces: (191.8 + 0.468 × 28.9) ÷ (1 − 0.468) = 385.9 g, a loss of 22%. The recipes bake for 12–13 minutes at 230 °C, so their pieces may stay a little moister (not adjusted). The onion and capsicum (448 g) keep 80% of their weight: FSANZ AUSNUT gives tomato grilled −20%, and the other fruiting vegetables and onion grilled on the same skewers are taken to lose the same (assumed; FSANZ and Bognár 2002 have no grilled capsicum or onion): 358.4 g. Base 744.3 g, without the 39.1 g of oil.',
    },
    servings: [
      { unit: 'skewer', label: '1 large skewer', share: 66.67 / 300, source: 'Indian Healthy Recipes: 200 g paneer fills 3 large skewers, 66.7 g of paneer each, with its onion and capsicum' },
      { unit: 'serving', label: '1 serving (a starter plate)', share: 1 / 5, source: 'Cook with Manali: 300 g paneer serves 5' },
    ],
    estimated: `${PANEER_NOTE} The paneer and marinade are taken to dry to the moisture measured in a lab-baked paneer tikka, and the onion and capsicum to lose what grilled tomato loses (assumed). Greek yogurt’s unmeasured columns come from plain yogurt.`,
    sources: [
      { cite: 'Cook with Manali, Paneer tikka', url: 'https://www.cookwithmanali.com/paneer-tikka/' },
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Paneer tikka in oven, air fryer or stovetop', url: 'https://www.indianhealthyrecipes.com/paneer-tikka-on-stove-top/' },
      AHUJA,
      { cite: FSANZ_TOMATO_GRILLED },
    ],
  },
  {
    id: 'seekh-kebab',
    name: 'Seekh kebab',
    aliases: [
      'seekh kabab', 'sheekh kebab', 'sheek kebab', 'seek kebab', 'seekh kebob', 'seekh kabob', 'mutton seekh kebab',
      'mutton seekh kabab', 'lamb seekh kebab', 'gosht seekh kebab', 'ਸੀਖ ਕਬਾਬ', 'ਮਟਨ ਸੀਖ ਕਬਾਬ', 'सीख कबाब', 'मटन सीख कबाब',
    ],
    group: 'Tandoor, chicken and fish',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g lamb mince; both recipes weigh 500 g (Your Food Lab's is mutton keema, counted as lamb mince), ×1 each.
    // Both cook the shaped skewers on a pan or griddle until browned (A also suggests a barbecue). Garlic: 4 cloves (A,
    // 12 g) and 8–10 (B, taken as 9, 27 g), mean 19.5 g. Ginger: a 10 cm piece (A, 23.6 g at 6 g an inch, taken as
    // written) and 1 inch (B, 6 g), mean 14.8 g. Green chilli: 1 (A, 4 g) and 3–4 (B, taken as 3.5, 14 g), mean 9 g.
    // Cumin: 1 tsp seeds (A) and 1 tsp ground (B), 2.1 g. Chilli powder: 1 tsp Kashmiri (A, 1.8 g) and 1 tbsp (B,
    // 5.4 g), mean 3.6 g. Salt: 1 tsp (A, 6 g); B has 1 tsp black salt (6 g, counted as salt) and salt to taste, which
    // takes A's 6 g, so 12 g; mean 9 g. Coriander leaves: a handful, unmeasured (A), and 2 tbsp (B, 2 g): half of B's,
    // 1 g. Only in B, at half: 1–2 medium onions (taken as 1.5, 165 g; chopped and squeezed in a cloth, the squeezed-out
    // juice not subtracted: unmeasured, assumed small), 1 tbsp coriander powder, ½ tsp turmeric, ½ tsp black pepper,
    // 2 tbsp mint, 2 tbsp raw papaya paste (`papaya`, ripe papaya standing in) and 2 tbsp ghee mixed into the mince
    // (25.6 g; `ghee_in_dough`, as fat in a stuffing). Left out: garam masala (both, 1 tsp; no USDA entry), B's 1 tsp
    // amchur (no USDA entry), the few drops of ghee burnt on the charcoal to smoke the mince and the melted butter brushed
    // on to serve (unmeasured, and A has neither), and the besan B allows for binding (optional, unmeasured).
    // Drippings: USDA's ground lamb loses 9.87 g of fat per 100 g raw when broiled: 23.4 g fat raw (174370), and
    // 313 g broiled (172544, 19.6 g fat per 100 g) from 1 lb (453.6 g) raw, so 23.4 − 0.690 × 19.6. The kebab is taken
    // to lose the same share of its lamb's fat, left in the pan (assumed): 49.4 g for 500 g.
    batch: [
      ['lamb_mince', 500], ['onion', 82.5], ['garlic', 19.5], ['ginger', 14.8], ['green_chilli', 9], ['cumin', 2.1],
      ['chilli_powder', 3.6], ['coriander_powder', 2.7], ['turmeric', 0.75], ['black_pepper', 0.58], ['coriander_leaves', 1.0],
      ['mint', 5.7], ['papaya', 14.4], ['salt', 9], ['ghee_in_dough', 12.8], ['lamb_drippings', -49.4],
    ],
    cook: { meat: 'lamb_ground_broiled', veg: 'veg_baked' },
    // Ghee: 1 tbsp ghee in the pan (B, 12.8 g) and 1 tbsp oil for the hands and the pan (A, 13.6 g, counted as ghee,
    // the fat B names), mean 13.2 g. Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'ghee', g: 13.2, heavy_factor: 2 },
    yield: {
      base_g: 515.6,
      how: 'FSANZ AUSNUT weight-change factors: lamb kebab, traditional South Asian food, grilled, −24%, applied to the raw kebab mixture (678.4 g, the drippings not counted): 678.4 × 0.76 = 515.6 g, without the 13.2 g of pan fat, which is added on top, as for Bognár’s fried-food factors. Both recipes cook the skewers on a pan, not a grill; the grilled factor is taken for the pan (assumed), and the fat that renders out is taken as left behind in the pan (the drippings line). USDA’s broiled ground lamb patties lose 31% (313 g from 1 lb), more than this mixture of lamb, onion and herbs.',
    },
    servings: [
      { unit: 'kebab', label: '1 small kebab (3–4 in)', share: 453.6 / 16 / 500, source: 'Food Network Kitchen, Seekh kebabs: about sixteen 3–4 inch cylinders from 1 lb of meat (a piece-size reference only; its weights are not used); a restaurant seekh is often about twice this' },
      { unit: 'serving', label: '1 serving', share: 1 / 4, source: 'Hari Ghotra and Your Food Lab: 500 g mince serves 4' },
    ],
    estimated: 'USDA’s ground lamb (23% fat raw) is fattier than most Indian mutton keema, so this is a fatty-lamb kebab. The fat that cooks out is taken to be the same share of the lamb’s fat as USDA measured for broiled lamb patties, and is counted as beef tallow (USDA has no lamb fat); the FSANZ grilled factor is used for a pan-cooked kebab (assumed).',
    sources: [
      { cite: 'Hari Ghotra, Seekh kebabs', url: 'https://www.harighotra.co.uk/seekh-kebabs-recipe' },
      { cite: 'Your Food Lab (Chef Sanjyot Keer), Mutton seekh kabab: ingredients listed under the video', url: 'https://www.youtube.com/watch?v=tVf043w3Xn4' },
      { cite: 'FSANZ AUSNUT weight-change factors: lamb kebab, traditional South Asian food, grilled, −24%' },
      { cite: 'USDA FoodData Central SR Legacy 174370 (Lamb, ground, raw) and 172544 (Lamb, ground, cooked, broiled; 313 g from 1 lb raw): the fat that cooks out' },
      { cite: 'Food Network Kitchen, Seekh kebabs (piece count only)', url: 'https://www.foodnetwork.com/recipes/food-network-kitchen/seekh-kebabs-10035458' },
    ],
  },
  {
    id: 'paneer-tikka-masala',
    name: 'Paneer tikka masala',
    aliases: [
      'paneer tikka masala curry', 'paneer tikka gravy', 'tikka masala paneer', 'panir tikka masala', 'paneer tikka curry',
      'ਪਨੀਰ ਟਿੱਕਾ ਮਸਾਲਾ', 'पनीर टिक्का मसाला', 'पनीर टिक्का ग्रेवी', 'paneer tikka masala (restaurant style)',
    ],
    group: 'Paneer and sabzi',
    processing: 'whole',
    refined_carbs: false,
    // Per 250 g paneer. Veg Recipes of India (A) 250–300 g (taken as 275 g), ×0.9091; Cook with Manali (B) 225 g,
    // ×1.1111. Each makes its own tikka (paneer, onion and capsicum in a thick-yogurt marinade, grilled in the oven or on a
    // grill pan) and stirs it into an onion-tomato gravy finished with cream. The two recipes' own tikka is used rather
    // than the paneer-tikka dish above, which carries about 60% more onion and capsicum per gram of paneer.
    // Tikka: hung curd or Greek yogurt 6 tbsp (A, 91.9 g) and ⅓ cup + 1 tbsp (B, 97.0 g), mean 95.6 g scaled. Onion
    // 1 medium (both, 110 g) and capsicum 1 medium (both, 119 g, counted as green sweet pepper). Ginger-garlic paste 1 tsp
    // (A) and 1½ tsp (B), half ginger and half garlic. Lemon juice 1 tsp (A, 5.1 g) and the juice of ½ lime (B, 22 g from
    // USDA's 44 g a lime, counted as lemon juice; assumed). Kashmiri chilli ½ tsp (A) and ½ tsp Kashmiri plus ¼ tsp red
    // chilli (B). Coriander powder ½ tsp (A, optional) and 1 tsp (B). Salt ½ tsp (A) and ¼ tsp (B). Only in A, at half:
    // ¼ tsp turmeric and 1 tbsp gram flour. Left out: ½ tsp garam masala (both), A's nutmeg pinches and saffron strands.
    // Gravy: onion 100 g (A, weighed) and 150 g (B, weighed); tomato 200 g (A) and 400 g (B), both weighed.
    // Ginger-garlic paste 1 tsp (A); 1 inch ginger and 3–4 large garlic cloves (B, taken as 3.5 at 3 g). Cumin: ½ tsp
    // ground (A, optional) and ½ tsp seeds (B). Chilli powder ½ tsp (A) and ¾ tsp Kashmiri (B). Cream: A offers 3–4 tbsp
    // light cream or 1–2 tbsp heavy cream (the heavy option, 1½ tbsp, 22.5 g, matches the `cream` key); B 2–3 tbsp heavy
    // cream (37.5 g). Salt: ¾ tsp (B); A's "as required" takes B's. Sugar ½–1 tsp (A, optional) and 1 tbsp (B). Only in
    // A, at half: 2–2½ tbsp curd, 1 tsp coriander powder, ¼ tsp turmeric. Only in B, at half: 1½ tsp curry powder and
    // 1 tbsp coriander leaves cooked in. Left out: A's ½ tsp garam masala and ½ tsp kasuri methi, B's cinnamon stick
    // (taken out before blending), the coriander on top (A), and A's pinch of salt in the blanching water (drained).
    // Butter: 2 tbsp (B only, 1 tbsp to start the gravy and 1 tbsp at the end; 28.4 g, ×1.1111 = 31.6 g), at half 15.8 g;
    // the smaller of the two fats, so it goes in the base as butter.
    batch: [
      ['paneer', 250], ['greek_yogurt', 95.64], ['onion', 239.9], ['bell_pepper', 120.2], ['tomato', 313.13], ['ginger', 5.08],
      ['garlic', 8.27], ['lemon_juice', 14.53], ['chilli_powder', 2.32], ['coriander_powder', 2.23], ['turmeric', 0.68],
      ['besan', 2.61], ['salt', 7.2], ['yogurt', 15.66], ['cumin', 1.06], ['curry_powder', 1.67], ['cream', 31.06],
      ['sugar', 8.43], ['coriander_leaves', 0.56], ['butter_unsalted', 15.78],
    ],
    cook: { veg: 'veg_boiled', dairy: 'milk_heated', flour: 'flour_baked' },
    rf: { paneer: 'cheese_broiled', bell_pepper: 'veg_baked', tomato: 'tomato_boiled' },
    // Oil: A has 2 tbsp in the gravy (it allows butter instead; 27.2 g) and 1–2 tsp brushed on the tikka for the oven
    // (taken as 1½ tsp, 6.75 g): 34.0 g, ×0.9091 = 30.9 g. B has 1 tbsp in the gravy (13.6 g, ×1.1111 = 15.1 g) and sprays
    // the grill pan with no amount, which takes A's 6.1 g: 21.2 g. Mean 26.1 g, as sunflower oil (B uses avocado oil;
    // assumed). A's list also has 4 tbsp oil "for pan frying" the tikka, but its method pan-fries in 1–2 tbsp only as the
    // alternative to the oven; the oven method, which both give, is used. Heavy is ×2 (assumed).
    fat: { type: 'sunflower_oil', g: 26.1, heavy_factor: 2 },
    yield: {
      base_g: 1119.4,
      how: 'Three parts. The tikka’s paneer and marinade (371.0 g, 148.7 g of it dry matter) bake to the analysed moisture of paneer tikka, 46.8% (Ahuja and Goyal 2013, baked at 200 °C for 22–24 minutes; A grills at 200 °C for 15–20 minutes), counting the 6.1 g of tikka oil as part of the pieces: (148.7 + 0.468 × 6.1) ÷ 0.532 = 284.9 g. The tikka’s onion and capsicum (231.3 g) keep 80% (FSANZ AUSNUT tomato grilled −20%, taken for them; assumed): 185.1 g. The gravy (533.7 g with the butter, plus 187.9 g of water: ½ cup in A, 1 cup in B, scaled) loses 10% in the simmer (assumed, as for tier 3’s other paneer gravies): 649.4 g. Base 1119.4 g, without the 26.1 g of oil.',
    },
    servings: [katori(205, 'about 1.03 g/ml (assumed: paneer cubes in a thick puréed gravy, as tier 3’s other paneer gravies)')],
    estimated: `${PANEER_NOTE} The tikka is taken to dry to the moisture measured in a lab-baked paneer tikka, its onion and capsicum to lose what grilled tomato loses, and the gravy to lose a tenth of its weight in the simmer (all assumed). Greek yogurt’s unmeasured columns come from plain yogurt.`,
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Paneer tikka masala (restaurant style)', url: 'https://www.vegrecipesofindia.com/paneer-tikka-masala-recipe/' },
      { cite: 'Cook with Manali, Paneer tikka masala', url: 'https://www.cookwithmanali.com/paneer-tikka-masala/' },
      AHUJA,
      { cite: FSANZ_TOMATO_GRILLED },
    ],
  },
];
