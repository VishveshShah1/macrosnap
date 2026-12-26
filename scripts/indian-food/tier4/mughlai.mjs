// Tier 4, everything else: curries from across India, the Mughlai, Awadhi and Kashmiri meat dishes (chicken and
// mutton korma, rogan josh, nihari). Haleem and shami kebab are not built here: no second home recipe met the rules
// (see the tier 4 report). Read by scripts/build-indian-dishes.mjs (check with
// --only scripts/indian-food/tier4/mughlai.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 4.5 g a teaspoon and 13.6 g a tablespoon, mustard oil included; ghee 4.3 g and 12.8 g; salt 6 g a
// teaspoon; turmeric 3.0 g, chilli powder 1.8 g, coriander powder 1.8 g and cumin 2.1 g a teaspoon; dry ginger 1.8 g
// a teaspoon; yogurt 245 g a cup; onion 110 g medium and 150 g large; a garlic clove 3 g; an Indian green chilli about
// 4 g; cups of 240 ml). Other USDA measures, as tiers 2 and 3 use them: sliced onion 115 g a cup and chopped onion
// 160 g; ginger 2 g and garlic 2.8 g a tsp; heavy cream 15 g a tbsp (170859); milk 15 g a tbsp; black pepper 2.3 g a
// tsp ground; a sun-dried red chilli 0.5 g (168570); cashews 1.575 g each (USDA 170572, oil-roasted cashews: 1 oz =
// 18 kernels = 28.35 g; USDA gives raw cashews no count). Ginger-garlic paste is half ginger and half garlic by volume,
// and ginger "1 inch" is 6 g (both assumed, as tiers 2 and 3 do). Kashmiri chilli powder counts as chilli powder.
// "Oil" with no kind is sunflower oil (RECIPE-SPEC, tier 4; assumed). Garam masala, korma or nihari masala made of
// whole spices, kewra and rose water (no USDA entries or under about 1 g a batch), whole spices under about 1 g a
// batch (bay leaf, cloves, cardamom pods, cinnamon stick, mace, a few peppercorns) and asafoetida are left out and
// named in each dish's notes. Garnishes the recipes put on top or serve alongside (coriander leaves, ginger
// julienne, lemon wedges, sliced onion) are left out (RECIPE-SPEC).
//
// Meat on the bone (RECIPE-SPEC): curry-cut chicken and mutton are weighed with the bone, so only the meat counts, with
// tier 2's edible shares from the USDA SR28 page reports (not refetched):
//   Chicken: NDB 05011 (the `chicken` key's own food) has refuse of 52% of the whole bird, 32% of it bone, 12% skin and
//   8% separable fat. Indian curry cut is skinless with the loose fat trimmed (assumed, as tier 2), so 48 / (48 + 32)
//   = 0.60 meat.
//   Mutton (goat): USDA has no bone-in goat. The closest cut is the lamb the `goat` key fills from, NDB 17001 (FDC
//   172479), refuse 23% bone, so 0.77 meat.
// The cooked weights and every serving are then without bones. A katori of curry as served holds bones too: its
// bone-free grams are 200 ml at the curry's density times the batch's bone-free share by weight, cooked weight ÷
// (cooked weight + the bones, taken to keep their raw weight; assumed), as tier 2 does.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });
const katoriNoBones = (grams, how) => ({ unit: 'katori', label: '1 katori (200 ml) of bone-in curry, without bones', g: grams, source: `${DGI}; ${how}` });

const SR28_CHICKEN = {
  cite: 'USDA SR28 page reports, Poultry products: NDB 05011 Chicken, broilers or fryers, meat only, raw, refuse 52% (32% bone, 12% skin, 8% separable fat)',
  url: 'https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg05.pdf',
};
const SR28_LAMB = {
  cite: 'USDA SR28 page reports, Lamb, veal and game products: NDB 17001 Lamb, domestic, composite of trimmed retail cuts, separable lean and fat, trimmed to 1/4" fat, choice, raw, refuse 23% bone (closest cut to goat curry cut)',
  url: 'https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg17.pdf',
};
const CASHEW_COUNT = 'USDA SR Legacy 170572 Nuts, cashew nuts, oil roasted: 1 oz (18 kernels) = 28.35 g, 1.575 g a cashew (the count for whole cashews)';
const FSANZ_CURRY =
  'FSANZ AUSNUT weight-change factors: poultry or game stew, casserole or stir fry with gravy or sauce only, dishes including chicken curries and traditional South Asian foods (fried, stir fried, grilled, stewed), −19%';
const DENSITY_THICK = 'about 1.01 g/ml: USDA SR Legacy 172097 canned chili con carne with beans, 242 g a cup, the closest analysed meat in a thick sauce (as tier 3’s butter chicken)';

export const DISHES = [
  {
    id: 'chicken-korma',
    name: 'Chicken korma',
    aliases: [
      'murgh korma', 'murg korma', 'murgh qorma', 'chicken qorma', 'chicken korma curry', 'mughlai chicken korma',
      'shahi chicken korma', 'चिकन कोरमा', 'मुर्ग कोरमा', 'मुर्ग़ कोरमा', 'چکن قورمہ', 'مرغ قورمہ', 'chicken korma gravy',
      'chiken korma', 'chicken kormah',
    ],
    group: 'Curries from across India',
    processing: 'whole',
    refined_carbs: false,
    // Per 300 g of chicken meat. Indian Healthy Recipes (A) uses ½ kg skinless curry-cut chicken on the bone (its
    // preferred choice), 300 g of meat (file header), ×1; My Food Story (B) 1 kg boneless skinless thighs, ×0.3. The
    // two cuts are different ingredients, so each counts at half: `chicken` (A's whole-bird meat) and `chicken_thigh`
    // (B's), 150 g each. Both brown sliced onions in the fat, grind them with cashews (A with its yogurt, B with
    // ginger, garlic and green chilli), and simmer the marinated chicken in the paste. Onion: 1 cup sliced (A, USDA
    // 115 g; its "2 medium" is a description, not the measure: the same author weighs 2 cups sliced onion at 240 g and
    // 250 g on her mutton korma and nihari pages, about USDA’s cup) and 4 large (B, 600 g; 180 g scaled), mean 147.5 g.
    // Cashews: 10 in both (15.75 g; B 4.73 g scaled), mean 10.24 g. Yogurt: 3 tbsp in A's marinade plus ¼ cup in its
    // paste (107.2 g) and ½ cup (B, 122.5 g; 36.75 g scaled), mean 71.96 g. Ginger and garlic: half each of A's 1 tbsp
    // ginger-garlic paste (3 g ginger, 4.2 g garlic); B's 1 inch ginger and 6 cloves (1.8 g and 5.4 g scaled). Green
    // chillies 1–2 (A, optional but cooked in; taken as 1½) and 3 (B; 3.6 g scaled). Chilli powder: 1–1¼ tsp Kashmiri in
    // A's marinade (taken as 1⅛) plus ¼ tsp in the gravy (optional, stirred in), and ½ tsp (B). Coriander powder 1½ tsp
    // (A) and 1 tsp (B). Only in A, at half: ¼ tsp turmeric. Only in B, at half: 1 tsp ground black pepper and 3 tbsp
    // cream (45 g). Salt: ½ tsp in A's marinade and ¼ tsp in its gravy (4.5 g), and 2 tsp divided (B, 12 g; 3.6 g
    // scaled), mean 4.05 g. Left out: A's ¾–1 tsp garam masala in the marinade and ½–¾ tsp in the gravy, its
    // cardamoms, bay leaf, cloves and cinnamon (optional) and its coriander-leaf garnish; B's cardamom pods, bay leaf,
    // cloves, cinnamon and ½ tsp garam masala.
    batch: [
      ['chicken', 150], ['chicken_thigh', 150], ['yogurt', 71.96], ['onion', 147.5], ['cashews', 10.24],
      ['ginger', 2.4], ['garlic', 4.8], ['green_chilli', 4.8], ['chilli_powder', 1.37], ['coriander_powder', 1.62],
      ['turmeric', 0.38], ['black_pepper', 0.35], ['cream', 6.75], ['salt', 4.05],
    ],
    cook: { poultry: 'poultry_braised', veg: 'veg_boiled', dairy: 'milk_heated' },
    // Ghee: 1½ tbsp to brown the onions plus 1–2 tbsp (taken as 1½) to cook the chicken (A, 3 tbsp of oil or ghee,
    // 38.4 g, 12.8% of its meat) and 4 tbsp (B, 51.2 g; 15.36 g scaled, 5.1%), mean 26.88 g. B names ghee and A allows
    // oil or ghee, so ghee, the fat both allow. Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'ghee', g: 26.88, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -19,
      water_g: 78,
      how: 'What went in (the meat without bones), plus the water (½ cup in A, 120 g; ½ cup in B, 36 g scaled; mean 78 g) and the ghee, less 19% as eaten: FSANZ AUSNUT weight-change factor for poultry dishes with gravy, chicken curries and traditional South Asian foods, as tiers 2 and 3 use it.',
    },
    servings: [
      katori(202, `${DENSITY_THICK}; korma of boneless chicken`),
      katoriNoBones(147, '200 ml of korma made with curry cut as A makes it, at about 1.01 g/ml (as the boneless katori) = 202 g, of which 73% by weight is korma without bones (536 g cooked ÷ 736 g with the 200 g of bones that 300 g of curry-cut meat carries; bones assumed to keep their weight)'),
      { unit: 'serving', label: '1 serving, without bones', share: 1 / 4, source: 'Indian Healthy Recipes: ½ kg of curry-cut chicken (300 g of meat) serves 4' },
    ],
    estimated: 'Half the meat is counted as whole-bird curry cut (60% of it meat, from USDA’s refuse for a broiler less its skin and loose fat) and half as boneless thigh, as the two recipes use.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Chicken korma', url: 'https://www.indianhealthyrecipes.com/chicken-korma-recipe/' },
      { cite: 'My Food Story (Richa Gupta), Easy chicken korma', url: 'https://myfoodstory.com/easy-chicken-korma-recipe/' },
      SR28_CHICKEN,
      { cite: CASHEW_COUNT },
      { cite: FSANZ_CURRY },
    ],
  },
  {
    id: 'mutton-korma',
    name: 'Mutton korma',
    aliases: [
      'gosht korma', 'gosht qorma', 'mutton qorma', 'lucknowi gosht korma', 'lucknowi mutton korma', 'awadhi mutton korma',
      'shahi mutton korma', 'मटन कोरमा', 'गोश्त कोरमा', 'मटन क़ोरमा', 'مٹن قورمہ', 'گوشت قورمہ', 'lamb korma', 'goat korma',
      'mutton korma curry',
    ],
    group: 'Curries from across India',
    processing: 'whole',
    refined_carbs: false,
    // Per 1 kg mutton (goat) on the bone as bought: 770 g of meat (file header). Cubes n Juliennes (A) uses 1 kg
    // mutton on the bone, ×1; Indian Healthy Recipes (B) 500 g bone-in mutton (its meat falls off the bone), ×2. Both
    // brown sliced onions in fat that stays in the pot (A in oil, B in ghee) and grind them (A with dry-roasted cashews,
    // poppy seeds and whole spices), then cook the meat with yogurt and the onion paste. Onion: 3 large (A, 450 g) and
    // 2 cups sliced, weighed at 240 g (B; 480 g scaled), mean 465 g. Yogurt: 250 g (A) and 1 cup (B, 245 g; 490 g
    // scaled), mean 370 g. Ginger 1 tbsp paste and garlic 1 tbsp paste (A, USDA 6 g and 8.4 g); half each of B's 1 tbsp
    // ginger-garlic paste (3 g and 4.2 g; 6 g and 8.4 g scaled). Coriander powder 1 tbsp in both (B 10.8 g scaled).
    // Chilli powder: ¾ tbsp Kashmiri (A, 4.05 g) and 1–1½ tsp Kashmiri (B, taken as 1¼; 4.5 g scaled). Nutmeg ¼ tsp
    // ground (A, USDA 2.2 g a tsp) and ⅛ tsp (B; 0.55 g scaled). Only in A, at half: 10 cashews (its list allows
    // almonds or cashews, its steps roast cashews; 15.75 g), 1 tsp poppy seeds (USDA 2.8 g) and the 3 tbsp warm milk its
    // saffron soaks in (45 g). Only in B, at half: ¼ tsp turmeric (optional, mixed in), 1 green chilli (optional,
    // cooked in), ½ tsp black pepper (USDA 2.3 g a tsp) and ¼ tsp cardamom powder (USDA 2 g a tsp). Salt: A adds salt
    // with no amount, so B's ½–¾ tsp (taken as ⅝, 3.75 g; 7.5 g scaled) for both. Left out: A's cinnamon, cardamoms,
    // cloves, peppercorns and black cardamoms (dry-roasted into the paste, under about 1 g each a batch), its ¼ tsp mace
    // (no USDA entry), kewra and the pinch of saffron; B's cloves, cinnamon, cardamoms, black cardamoms, ⅛ tsp mace and
    // kewra water.
    // Two fats: A fries its onions in 5 tbsp oil (in its steps; 68 g, all counted: A says the oil left after frying
    // can go into the korma) and cooks the korma in 7 tbsp ghee (89.6 g); B
    // shallow-fries its onions in ¼–⅓ cup ghee (taken as the middle, 59.7 g; 119.5 g scaled) and cooks the meat in 3
    // tbsp of that same ghee (its top-up "if required" is unmeasured and not counted). Ghee: mean 104.5 g. Oil, only in
    // A, at half: 34 g. The ghee is the larger, so it is the fat level and the oil goes in the batch.
    batch: [
      ['goat', 770], ['onion', 465], ['yogurt', 370], ['ginger', 6], ['garlic', 8.4], ['coriander_powder', 8.1],
      ['chilli_powder', 4.28], ['nutmeg', 0.55], ['cashews', 7.88], ['poppy_seed', 1.4], ['milk', 22.5],
      ['turmeric', 0.75], ['green_chilli', 4], ['black_pepper', 1.15], ['cardamom', 0.5], ['salt', 7.5],
      ['oil_in_base_sunflower', 34],
    ],
    cook: { meat: 'lamb_braised', veg: 'veg_boiled', dairy: 'milk_heated' },
    // Ghee: 7 tbsp (A, 89.6 g, 11.6% of its meat) and ¼–⅓ cup (B, 59.7 g; 119.5 g scaled, 15.5%), mean 104.5 g.
    // Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'ghee', g: 104.5, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -22,
      water_g: 435,
      how: 'What went in (the meat without bones), plus the water (450 ml in A; ¾–1 cup in B, taken as ⅞, 210 g; 420 g scaled; mean 435 g) and the ghee, less 22% as eaten: FSANZ AUSNUT weight-change factor for red meat mixed dishes with gravy or sauce only, from raw ingredients, stewed or simmered, as tier 2’s mutton curry uses it. A pressure-cooks the meat; B simmers it covered for about 1¾ hours.',
    },
    servings: [
      katoriNoBones(179, '200 ml of korma as served at about 1.01 g/ml (as chicken korma) = 202 g, of which 88% by weight is korma without bones (1756 g cooked ÷ 1986 g with the 230 g of bones a batch carries; bones assumed to keep their weight)'),
      { unit: 'serving', label: '1 serving, without bones', share: 1 / 8, source: 'Cubes n Juliennes: 1 kg on the bone serves 8; Indian Healthy Recipes: 500 g serves 4' },
    ],
    estimated: 'USDA has no bone-in goat, so the meat share (77%) is lamb’s, the closest cut. The meat is USDA’s lean raw goat; Indian curry cut with its fat left on would be richer.',
    sources: [
      { cite: 'Cubes n Juliennes (Farrukh Aziz Ansari), Mutton korma (Lucknowi gosht korma)', url: 'https://www.cubesnjuliennes.com/lucknowi-gosht-korma-awadhi-mutton-korma/' },
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Mutton korma (goat korma)', url: 'https://www.indianhealthyrecipes.com/mutton-korma-recipe/' },
      SR28_LAMB,
      { cite: CASHEW_COUNT },
      { cite: 'FSANZ AUSNUT weight-change factors: unspecified red meat, mixed dish, meat with gravy or sauce only, from raw ingredients, stewed, simmered or stir fried, −22%' },
    ],
  },
  {
    id: 'rogan-josh',
    name: 'Rogan josh',
    aliases: [
      'roghan josh', 'rogan gosht', 'roghan gosht', 'mutton rogan josh', 'kashmiri rogan josh', 'kashmiri mutton rogan josh',
      'रोगन जोश', 'रोग़न जोश', 'मटन रोगन जोश', 'روغن جوش', 'lamb rogan josh', 'goat rogan josh', 'rogan josh curry',
      'roganjosh', 'rogan josht',
    ],
    group: 'Curries from across India',
    processing: 'whole',
    refined_carbs: false,
    // Kashmiri style: meat cooked in yogurt with Kashmiri chilli, fennel and dry ginger, no onion or tomato. Per 1 kg
    // mutton (goat) on the bone as bought: 770 g of meat (file header). Whisk Affair (A) uses 1 kg bone-in goat, ×1;
    // Indian Healthy Recipes (B) 500 g bone-in mutton, ×2. B’s optional shallot paste (1¼ cup, browned in 1½ tbsp
    // oil) is left out with its oil: B says onions are not used in the traditional dish and were added only to thicken
    // it, so the Kashmiri pair stays without them. Yogurt: ¾ cup (A, 183.75 g) and ½ cup (B, 122.5 g; 245 g scaled),
    // mean 214.4 g. Kashmiri chilli powder: 3 tbsp (A, 16.2 g) and 1–1½ tbsp (B, taken as 1¼, 6.75 g; 13.5 g scaled),
    // mean 14.85 g. Fennel powder: 3 tsp (A, USDA 2 g a tsp, 6 g) and 2 tsp (B; 8 g scaled). Dry ginger powder: 1 tbsp
    // (A, 5.4 g) and 1 tsp (B; 3.6 g scaled). Only in A, at half: 1 tbsp coriander powder, 1 tsp cumin powder plus 1
    // tsp cumin seeds, 4–5 dried red chillies (taken as 4½, 2.25 g) and the 2 tbsp hot milk its saffron soaks in (30 g).
    // Salt: 2 tsp (A, 12 g) and ¾ tsp (B, 4.5 g; 9 g scaled), mean 10.5 g. Left out: asafoetida (both), A’s pinch of
    // saffron, black and green cardamoms, cloves, peppercorns, mace, bay leaves, 1 tsp garam masala and the ratan jot
    // root that colours its ghee (no USDA entry); B’s bay leaf, cloves, cinnamon, cardamoms and its optional garam
    // masala.
    // Two fats: A cooks in 5 tbsp mustard oil (or ghee; 68 g) and pours ¼ cup ghee, reddened with ratan jot, over the
    // finished curry (51.2 g; optional, but A calls that red layer the rogan, the dish’s signature, so it counts); B cooks
    // in 2–3 tbsp ghee (or mustard oil; taken as 2½), counted as mustard oil, the fat A names and B allows, at oil’s
    // 13.6 g a tbsp (34 g; 68 g scaled). Cooking fat: mean 68 g. Ghee poured on, only in A, at half: 25.6 g. The mustard oil is the larger, so it is
    // the fat level and the ghee goes in the batch.
    batch: [
      ['goat', 770], ['yogurt', 214.4], ['chilli_powder', 14.85], ['fennel_seed', 7], ['dry_ginger', 4.5],
      ['coriander_powder', 2.7], ['cumin', 2.1], ['red_chilli_dried', 1.13], ['milk', 15], ['salt', 10.5],
      ['ghee_in_dough', 25.6],
    ],
    cook: { meat: 'lamb_braised', dairy: 'milk_heated' },
    // Mustard oil: 5 tbsp (A, 68 g, 8.8% of its meat) and 2½ tbsp ghee or mustard oil (B, 68 g scaled, 8.8%), mean
    // 68 g. Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'mustard_oil', g: 68, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -22,
      water_g: 360,
      how: 'What went in (the meat without bones), plus the water (1 cup in A, 240 g; 1 cup in B, 480 g scaled, with more “if required” not counted; mean 360 g) and the mustard oil, less 22% as eaten: FSANZ AUSNUT weight-change factor for red meat mixed dishes with gravy or sauce only, from raw ingredients, stewed or simmered, as tier 2’s mutton curry uses it. A pressure-cooks the meat; B simmers it covered for about 2 hours.',
    },
    servings: [
      katoriNoBones(172, '200 ml of curry as served at about 1.03 g/ml (assumed: pieces in a thin gravy that fills the gaps, as tier 2 takes its mutton curry) = 206 g, of which 84% by weight is curry without bones (1167 g cooked ÷ 1397 g with the 230 g of bones a batch carries; bones assumed to keep their weight)'),
      { unit: 'serving', label: '1 serving, without bones', share: 1 / 6, source: 'Whisk Affair: 1 kg on the bone serves 6; Indian Healthy Recipes: 500 g serves 3' },
    ],
    estimated: 'USDA has no bone-in goat, so the meat share (77%) is lamb’s, the closest cut. The meat is USDA’s lean raw goat; Indian curry cut with its fat left on would be richer.',
    sources: [
      { cite: 'Whisk Affair (Neha Mathur), Rogan josh (authentic Kashmiri style)', url: 'https://www.whiskaffair.com/mutton-rogan-josh-recipe/' },
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Rogan josh (lamb rogan josh)', url: 'https://www.indianhealthyrecipes.com/rogan-josh/' },
      SR28_LAMB,
      { cite: 'FSANZ AUSNUT weight-change factors: unspecified red meat, mixed dish, meat with gravy or sauce only, from raw ingredients, stewed, simmered or stir fried, −22%' },
    ],
  },
  {
    id: 'nihari',
    name: 'Nihari',
    aliases: [
      'nahari', 'nehari', 'mutton nihari', 'nalli nihari', 'nihari gosht', 'lucknowi nihari', 'dilli ki nihari',
      'निहारी', 'नहारी', 'मटन निहारी', 'نہاری', 'نِہاری', 'lamb nihari', 'goat nihari', 'nihari stew',
    ],
    group: 'Curries from across India',
    processing: 'whole',
    refined_carbs: false,
    // Per 1 kg mutton (goat) on the bone as bought: 770 g of meat (file header). Indian Healthy Recipes (A) uses ½ kg
    // bone-in mutton, ×2; Ranveer Brar (B) 1 kg lamb or mutton, ×1, taken as on the bone as A’s is and as nihari is
    // made (assumed: B doesn’t say). Both brown sliced onions in the fat, cook the meat with yogurt and spices in water
    // until tender, thicken it with a wheat-flour slurry, and B pours a ghee tarka (tira) over the top. Onion: 2 cups,
    // weighed at 250 g (A; 500 g scaled) and 700 g (B, weighed), mean 600 g. Yogurt: ½–¾ cup (A, taken as ⅝, 153.1 g;
    // 306.3 g scaled) and 1½ cups (B, 367.5 g), mean 336.9 g. Whole-wheat flour: ¼ cup (A, 30 g; 60 g scaled) and 2
    // tbsp (B, 15 g), mean 37.5 g. Ginger ¾ tbsp and garlic ¾ tbsp (A, 4.5 g and 6.3 g; 9 g and 12.6 g scaled); half
    // each of B’s 1 tbsp ginger-garlic paste (3 g and 4.2 g) plus its 1 tbsp garlic juice, counted as garlic at USDA’s
    // 8.4 g a tbsp (assumed); means 6 g and 12.6 g. Chilli powder: 1½ tsp Kashmiri (A, 2.7 g; 5.4 g scaled) and 5 g
    // (B, weighed; the 1½ tbsp in its tira is strained out with the masala), mean 5.2 g. Turmeric: ½ tsp (A, 1.5 g; 3 g
    // scaled) and 15 g (B, weighed), mean 9 g. Coriander: 1½ tbsp coriander seed in A’s nihari masala (USDA 5 g a tbsp,
    // 7.5 g; 15 g scaled; all of A’s masala goes in) and 12–15 g coriander powder (B, taken as 13.5 g), mean 14.25 g.
    // Only in A, at half, the rest of its weighed masala: 3 g black pepper, 2 g cinnamon, 2 g fennel, 1 g green and 1 g
    // black cardamom, and ¼ tsp nutmeg (USDA 2.2 g a tsp). Salt: B says “to taste”, so A’s 1½ tsp (18 g scaled) for
    // both. Left out: A’s bay leaves, 2 g shahi jeera, star anise, mace, allspice, long pepper, stone flower, rose
    // petals, galangal and vetiver (each about 2 g or less and no USDA entry), and its garnish of ginger, coriander,
    // green chillies and lemon; B’s bay leaves, cloves and black cardamoms, its 3 tbsp nihari masala (a ground mix of
    // whole spices, about half of it black pepper; no USDA entry), kewra water and its garnish.
    // Two fats: A cooks in ¼ cup ghee or mustard oil, counted as mustard oil, the fat B names and A allows (54.4 g;
    // 108.8 g scaled); B in ½ cup mustard oil (108.8 g), mean 108.8 g. B’s tira is ½ cup ghee (102.4 g), only in B, at
    // half: 51.2 g. The mustard oil is the larger, so it is the fat level and the ghee goes in the batch.
    batch: [
      ['goat', 770], ['onion', 600], ['yogurt', 336.9], ['atta', 37.5], ['ginger', 6], ['garlic', 12.6],
      ['chilli_powder', 5.2], ['turmeric', 9], ['coriander_powder', 14.25], ['black_pepper', 3], ['cinnamon', 2],
      ['fennel_seed', 2], ['cardamom', 2], ['nutmeg', 0.55], ['salt', 18], ['ghee_in_dough', 51.2],
    ],
    cook: { meat: 'lamb_braised', veg: 'veg_boiled', dairy: 'milk_30min', bread: 'flour_boiled' },
    // Mustard oil: ¼ cup (A, 108.8 g scaled, 14.1% of the meat) and ½ cup (B, 108.8 g), mean 108.8 g. Heavy is ×2
    // (assumed: no published restaurant figure).
    fat: { type: 'mustard_oil', g: 108.8, heavy_factor: 2 },
    yield: {
      moisture_pct: 79.2,
      water_g: 3360,
      how: 'Cooked to an end point (A: until slightly thick yet pourable, with fat showing on top; B: until the gravy thickens), with water that only A measures (5–6 cups to simmer the meat for about 2 hours plus 1 cup for the slurry, 7 cups in all as A says it uses; 3360 g scaled, used for both, as B gives none). Neither recipe gives its end weight or volume, and no analysed nihari was found, so the moisture is that of the closest food USDA analysed, a mutton stew with a wheat dumpling: SR Legacy 168042, Stew, dumpling with mutton (Navajo), 79.2% water (assumed to match nihari). The water and the fat on top are counted in that share.',
    },
    servings: [
      katoriNoBones(189, '200 ml of nihari as served at about 1.03 g/ml (assumed: pieces in a thin gravy that fills the gaps, as tier 2 takes its mutton curry) = 206 g, of which 92% by weight is nihari without bones (2617 g cooked ÷ 2847 g with the 230 g of bones a batch carries; bones assumed to keep their weight)'),
      { unit: 'serving', label: '1 serving, without bones', share: 1 / 8, source: 'Indian Healthy Recipes: ½ kg on the bone serves 4' },
    ],
    estimated: 'The cooked weight is the shakiest number: neither recipe weighs the finished nihari and Ranveer Brar gives no water, so the moisture is taken from USDA’s analysed mutton-and-dumpling stew (79.2%), which puts nihari at about 113 kcal per 100 g, thinner than a dry meat curry. FSANZ’s red-meat-curry factor (−22%) applied to all 7 cups of water would give about 70 kcal, and the moisture of USDA’s canned chili con carne (75.7%) about 130 kcal. USDA has no bone-in goat, so the meat share (77%) is lamb’s, and the meat is USDA’s lean raw goat; nihari of fatty shank would be richer.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Nihari', url: 'https://www.indianhealthyrecipes.com/nihari/' },
      { cite: 'Ranveer Brar, Lucknow special nahari', url: 'https://ranveerbrar.com/recipes/lucknow-special-nahari/' },
      SR28_LAMB,
      { cite: 'USDA SR Legacy 168042, Stew, dumpling with mutton (Navajo): water 79.2 g per 100 g (the closest analysed food for the end moisture)' },
    ],
  },
];
