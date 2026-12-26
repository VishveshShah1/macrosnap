// Tier 3, Punjabi: tandoor, chicken and fish (the chicken dishes). Read by scripts/build-indian-dishes.mjs (check with
// --only scripts/indian-food/tier3/chicken.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 4.5 g a teaspoon and 13.6 g a tablespoon, mustard oil included; salt 6 g a teaspoon; turmeric 3.0 g, chilli
// powder 1.8 g, coriander powder 1.8 g and cumin 2.1 g a teaspoon; yogurt 245 g a cup; sugar 4.2 g a teaspoon; onion
// 110 g medium; a garlic clove 3 g; an Indian green chilli about 4 g; cups of 240 ml). Other USDA measures used, as tier
// 2 uses them: chopped onion 160 g a cup and sliced onion 115 g; chopped green capsicum 149 g a cup; a medium tomato
// 123 g (piece size assumed); tomato paste 16 g a tbsp (USDA SR Legacy 170459); catsup 17 g a tbsp (168556); butter
// 14.2 g a tbsp (173410); heavy cream 238 g a cup, 15 g a tbsp (170859); lemon juice 15.25 g and lime juice 15.1 g a
// tbsp; ginger 2 g and garlic 2.8 g a tsp; black pepper 2.3 g a tsp ground, 2.9 g whole; coriander seed 1.8 g a tsp
// (170922); fennel seed 2 g a tsp whole (171323); a sun-dried red chilli 0.5 g (168570); cashews 137 g a cup, halves
// and whole (170571, dry-roasted: USDA gives raw cashews no cup). Ginger-garlic paste is half ginger and half garlic by
// volume and ginger "1 inch" is 6 g (both assumed, as tier 2 does). Kashmiri chilli powder counts as chilli powder.
// "Oil" with no kind is sunflower oil (RECIPE-SPEC, tier 3; assumed). Kosher salt is lighter than table salt and the
// US recipes don't say which brand: it is counted at 3.8 g a teaspoon, the middle of two USDA branded labels, Morton
// coarse kosher salt (FDC 2617978, 1.2 g per ¼ tsp) and Diamond Crystal kosher salt (FDC 2571981, 0.7 g per ¼ tsp)
// (assumed). Greek yogurt (hung curd) is `greek_yogurt` below. Garam masala, chaat masala and kasuri methi (no USDA
// entries), and whole spices under about 1 g a batch (cinnamon stick, cloves, cardamom, bay leaf, a few peppercorns),
// are left out and named in each dish's notes, as tier 2 does. Coriander leaves the recipes put on as a garnish, lemon
// wedges and sliced onion served alongside are left out (RECIPE-SPEC: garnishes and things served alongside don't
// count).
//
// The chicken: `chicken_leg` (below) for tandoori chicken's bone-in legs, `chicken_thigh` for boneless pieces (tikka,
// butter chicken, tikka masala: each pair of recipes allows thighs, so thighs are taken, as RECIPE-SPEC takes the fat
// both recipes allow), and `chicken` (meat only, the whole bird) for kadai chicken's curry cut and boneless pieces.
// Meat on the bone (RECIPE-SPEC) counts only the meat: the recipe's grams times the edible share from USDA SR Legacy
// refuse for the closest cut, from the SR28 page reports for poultry (sr28fg05). The cooked weights and every serving
// of those dishes are then without bones.
//
// Cooked weight: the tandoor dishes use FSANZ's weight-change factor for chicken, grilled (−27%), which USDA's own
// water for the same cut raw and roasted confirms (see each dish). The curries use FSANZ's factor for poultry dishes
// with gravy, chicken curries and traditional South Asian foods (−19%, for fried, stir-fried, grilled and stewed
// chicken), as tier 2's chicken curry does.

export const NEW_INGREDIENTS = {
  // Chicken legs (thigh with drumstick), skinless, meat only, raw: the food SR28's leg refuse (NDB 05080) describes.
  chicken_leg: { fdc: 173619, water: 76.4, rf: 'poultry' }, // Chicken, broilers or fryers, leg, meat only, raw (SR Legacy, 50 of 50 columns)
  // Greek yogurt, the strained yogurt (hung curd) tandoor marinades call for. USDA Foundation 2259794 was measured for
  // 25 of 50 columns; plain whole-milk yogurt (171284, the same food before straining) fills ONLY the columns it lacks
  // (fibre, omega-3, PUFA, selenium, vitamins C, E and B12, folate, pantothenic acid, choline, carotenoids and the
  // amino acids). Straining concentrates the protein about 2.5 times, so the filled amino acids per 100 g understate
  // Greek yogurt's; in these dishes the yogurt carries under a tenth of the protein, so the dish's amino acids are a few
  // percent low.
  greek_yogurt: { fdc: 2259794, water: 81.3, fill: 171284, rf: 'dairy' }, // Yogurt, Greek, plain, whole milk
};

// Whole dried red chillies use `red_chilli_dried`, defined in tier1/sides-1.mjs (USDA 168570).

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });
const katoriNoBones = (grams, how) => ({ unit: 'katori', label: '1 katori (200 ml) of bone-in curry, without bones', g: grams, source: `${DGI}; ${how}` });

const KOSHER = {
  cite: 'Kosher salt, USDA FoodData Central branded labels: Morton kosher coarse salt, FDC 2617978 (1.2 g per ¼ tsp); Diamond Crystal kosher salt, FDC 2571981 (0.7 g per ¼ tsp); counted at their middle, 3.8 g a tsp',
};
const FSANZ_GRILLED = 'FSANZ AUSNUT weight-change factors: chicken, grilled, −27% (roasted or baked −33%; microwaved −22%)';
const FSANZ_CURRY =
  'FSANZ AUSNUT weight-change factors: poultry or game stew, casserole or stir fry with gravy or sauce only, dishes including chicken curries and traditional South Asian foods (fried, stir fried, grilled, stewed), −19%';
const SR28_LEG = {
  cite: 'USDA SR28 page reports, Poultry products: NDB 05080 Chicken, broilers or fryers, leg, meat only, raw, refuse 43% (27% bone, 11% skin, 5% separable fat)',
  url: 'https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg05.pdf',
};

export const DISHES = [
  {
    id: 'tandoori-chicken',
    name: 'Tandoori chicken',
    aliases: [
      'tandoori murgh', 'tandoori murg', 'murgh tandoori', 'tandoori chicken leg', 'tandoori leg piece',
      'ਤੰਦੂਰੀ ਚਿਕਨ', 'ਤੰਦੂਰੀ ਮੁਰਗ', 'तंदूरी चिकन', 'तंदूरी मुर्ग', 'तंदूरी मुर्गा', 'tandoori chicken legs',
      'tandoori chicken leg quarter', 'oven tandoori chicken', 'baked tandoori chicken', 'tandoori chiken', 'tanduri chicken',
    ],
    group: 'Tandoor, chicken and fish',
    processing: 'whole',
    refined_carbs: false,
    // Per 1 kg skinless bone-in chicken legs as bought: 678.6 g of meat. USDA SR28 gives NDB 05080 (leg, meat only,
    // raw, the `chicken_leg` food) a refuse of 43% of the leg with skin: 27% bone, 11% skin, 5% separable fat. Both
    // recipes skin the legs, and the loose fat is taken to go with the skin (assumed, as tier 2's curry cut), so the
    // pieces are meat and bone: 57 / (57 + 27) = 0.679 meat. Tea for Turmeric (A) weighs 5 skinless leg quarters at
    // 1130 g, scaled ×0.885; Indian Healthy Recipes (B) uses ¾ kg skinless bone-in thighs, legs or drumsticks, ×1.333.
    // Greek yogurt: ⅓ cup weighed at 82 g (A; 72.6 g scaled) and ½ cup (B, 122.5 g; 163.3 g scaled), mean 118.0 g.
    // Lemon juice 2 tbsp (A) and 1 tbsp (B). Garlic: 6–8 cloves (A, taken as 7) and half of B's 1 tbsp ginger-garlic
    // paste; ginger 1 inch (A) and the other half of B's paste. Chilli powder: 1 tbsp Kashmiri plus 1½ tsp red chilli
    // (A); 1–2 tsp Kashmiri in the marinade and 1–2 tsp in the basting chilli oil (B, each taken as 1½ tsp). Coriander
    // powder 2 tsp (A) and 1½ tsp (B); cumin powder 2 tsp (A) and ½ tsp (B); turmeric ½ tsp (A) and ¼ tsp (B,
    // optional but stirred in); black pepper ½ tsp (A) and ¼ tsp (B). Only in A, at half: 1 tbsp tomato paste and ⅛ tsp
    // sugar. Salt: 2½ tsp kosher salt (A, 9.5 g at 3.8 g a tsp; 8.4 g scaled) and ½ tsp (B, 3 g; 4.0 g scaled), mean
    // 6.2 g. Butter: A mixes 2 tbsp melted butter into the marinade (28.4 g; 25.1 g scaled); B brushes melted butter on
    // at the end with no amount, so it counts at half of A's (12.6 g). It is the smaller of the two fats, so it goes in
    // the batch. Left out: A's 1 tsp garam masala, 1 tbsp dried fenugreek leaves and optional food colour; B's 1 tsp
    // garam masala, 1 tsp kasuri methi, optional chaat masala and coriander-leaf garnish.
    batch: [
      ['chicken_leg', 678.6], ['greek_yogurt', 117.95], ['lemon_juice', 23.66], ['garlic', 12.09], ['ginger', 4.65],
      ['tomato_paste', 7.08], ['chilli_powder', 7.18], ['coriander_powder', 3.39], ['cumin', 2.56], ['turmeric', 1.16],
      ['black_pepper', 0.89], ['sugar', 0.23], ['salt', 6.2], ['butter_salted', 12.57],
    ],
    cook: { poultry: 'poultry_roasted', veg: 'veg_baked', dairy: 'milk_30min' },
    // Oil: 2 tbsp neutral oil in the marinade (A, 27.2 g; 24.1 g scaled) and 1½ tbsp in the marinade plus 1–2 tbsp in
    // the basting chilli oil (B, taken as 1½; 40.8 g; 54.4 g scaled), mean 39.2 g. Both allow a neutral oil, so
    // sunflower oil (assumed). Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'sunflower_oil', g: 39.2, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -27,
      water_g: 0,
      how: 'What went in (the meat without bones), the oil included, less 27% as eaten: FSANZ AUSNUT weight-change factor for chicken, grilled. USDA’s own water for the same cut agrees: leg meat only, raw 76.4 g per 100 g (173619) and roasted 67.7 g (172380), so if the solids stay, 1 g of raw meat roasts to 0.731 g (−26.9%). FSANZ’s roasted or baked chicken (−33%) was not used: USDA’s skinless leg roasted matches the grilled factor. The marinade is taken to lose the same share as the meat (assumed). No water is added.',
    },
    servings: [
      { unit: 'piece', label: '1 leg quarter, without bones', share: 226 / 1000, source: 'Tea for Turmeric: 5 skinless leg quarters weigh 1130 g with bone, 226 g each, of this 1 kg batch' },
      { unit: 'serving', label: '1 serving, without bones', share: 187.5 / 1000, source: 'Indian Healthy Recipes: ¾ kg of bone-in pieces serves 4, 187.5 g each, of this 1 kg batch' },
    ],
    estimated: 'The meat is 68% of the skinless legs as bought, from USDA’s refuse for chicken legs with the skin and loose fat taken off; drumsticks alone carry more bone. Greek yogurt’s unmeasured columns come from plain yogurt, and kosher salt is counted at the middle of two brands’ weights.',
    sources: [
      { cite: 'Tea for Turmeric (Izzah Cheema), Tandoori chicken', url: 'https://www.teaforturmeric.com/tandoori-chicken/' },
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Tandoori chicken', url: 'https://www.indianhealthyrecipes.com/tandoori-chicken-recipe/' },
      SR28_LEG,
      { cite: FSANZ_GRILLED },
      { cite: 'USDA SR Legacy 173619 and 172380, Chicken, broilers or fryers, leg, meat only, raw (water 76.4 g) and cooked, roasted (67.7 g)' },
      KOSHER,
    ],
  },

  {
    id: 'chicken-tikka',
    name: 'Chicken tikka',
    aliases: [
      'murgh tikka', 'murg tikka', 'tandoori chicken tikka', 'chicken tikka kebab', 'chicken tikka kabab', 'murgh tikka kebab',
      'ਚਿਕਨ ਟਿੱਕਾ', 'ਮੁਰਗ ਟਿੱਕਾ', 'चिकन टिक्का', 'मुर्ग टिक्का', 'तंदूरी चिकन टिक्का', 'चिकन टिक्का कबाब',
      'chicken tikka skewers', 'chicken tikka starter', 'boneless tandoori chicken', 'chiken tikka', 'chicken tika',
    ],
    group: 'Tandoor, chicken and fish',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g boneless chicken. Indian Healthy Recipes (A) uses 1 lb, 450–500 g (taken as 475 g), scaled ×1.053;
    // Piping Pot Curry (B) 1 lb (453.6 g) of thighs, ×1.102. A used breast and allows thigh; B uses thigh, so thigh,
    // which both allow. Greek yogurt ½ cup in both (122.5 g), mean 132.0 g. Ginger and garlic: half each of A's 1½ tbsp
    // ginger-garlic paste; B's ¾ tbsp each, grated and minced. Citrus: 1 tbsp lemon juice (A) and 1 tbsp lime juice (B),
    // each at half. Chilli powder: ½–2 tsp Kashmiri (A, taken as 1¼) and 2–3 tsp (B, taken as 2½). Turmeric ¼ tsp (A)
    // and ½ tsp (B); coriander powder 2 tsp (A) and 1 tsp (B). Only in A, at half: ¾ tsp roasted cumin powder and ½ tsp
    // black pepper (optional, but stirred in). Salt 1 tsp in both. Butter: A brushes 1–2 tbsp (taken as 1½, 21.3 g;
    // 22.4 g scaled) on the cooked tikka; B brushes or sprays oil with no amount, so butter counts at half of A's
    // (11.2 g). It is the smaller of the two fats, so it goes in the batch. The onion and capsicum threaded on the
    // skewers are left out: A marks them optional, and the yield and every serving here are for the chicken. Left out:
    // A's 1–1¼ tsp garam masala, 1 tsp chaat masala and 1 tbsp kasuri methi; B's 1 tsp garam masala and ½ tbsp kasoori
    // methi.
    batch: [
      ['chicken_thigh', 500], ['greek_yogurt', 131.99], ['lemon_juice', 8.03], ['lime_juice', 8.32], ['ginger', 4.85],
      ['garlic', 6.79], ['chilli_powder', 3.66], ['turmeric', 1.22], ['coriander_powder', 2.89], ['cumin', 0.83],
      ['black_pepper', 0.61], ['salt', 6.46], ['butter_salted', 11.21],
    ],
    cook: { poultry: 'poultry_roasted', veg: 'veg_baked', dairy: 'milk_heated' },
    // Mustard oil in the marinade: 1 tbsp in both (A says oil, mustard oil if you have; B names mustard oil), 14.3 g
    // and 15.0 g scaled, mean 14.65 g. Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'mustard_oil', g: 14.65, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -27,
      water_g: 0,
      how: 'What went in, the oil included, less 27% as eaten: FSANZ AUSNUT weight-change factor for chicken, grilled. USDA’s own water for the same cut agrees: thigh meat only, raw 76.2 g per 100 g (173627) and roasted 67.0 g (172388), so if the solids stay, 1 g of raw thigh roasts to 0.721 g (−27.9%). Both recipes bake the skewers at 200–240 °C and broil them. The marinade is taken to lose the same share as the meat (assumed). No water is added.',
    },
    servings: [
      { unit: 'serving', label: '1 serving (a starter plate)', share: 1 / 4, source: 'both recipes serve 4 from about 1 lb (450–500 g) of chicken' },
    ],
    estimated: 'Counted as thigh meat; tikka of breast has less fat (USDA raw breast 2.6 g against thigh 4.1 g per 100 g). Greek yogurt’s unmeasured columns come from plain yogurt.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Chicken tikka (oven)', url: 'https://www.indianhealthyrecipes.com/chicken-tikka-in-oven/' },
      { cite: 'Piping Pot Curry (Meeta Arora), Chicken tikka kebab', url: 'https://pipingpotcurry.com/indian-chicken-tikka-kebab/' },
      { cite: FSANZ_GRILLED },
      { cite: 'USDA SR Legacy 173627 and 172388, Chicken, broilers or fryers, thigh, meat only, raw (water 76.2 g) and cooked, roasted (67.0 g)' },
    ],
  },

  {
    id: 'butter-chicken',
    name: 'Butter chicken',
    aliases: [
      'murgh makhani', 'murg makhani', 'makhani murgh', 'chicken makhani', 'makhan wala chicken', 'butter chicken masala',
      'ਬਟਰ ਚਿਕਨ', 'ਮੁਰਗ ਮੱਖਣੀ', 'बटर चिकन', 'मुर्ग मखनी', 'मुर्ग़ मखनी', 'चिकन मखनी', 'murgh makhanwala',
      'butter chicken curry', 'chicken in butter sauce', 'butter chiken', 'buttur chicken',
    ],
    group: 'Tandoor, chicken and fish',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g boneless chicken. Indian Healthy Recipes (A) uses ½ kg, ×1; My Food Story (B) 1 kg of thighs, ×0.5. A
    // allows thighs or breast, so thighs, which both allow. Both marinate the chicken in yogurt and spices, sear it in a
    // pan (A in butter, B in oil; B may air-fry it instead), then simmer it in a blended tomato-cashew gravy finished with
    // cream. Greek yogurt: ⅓ cup (A, 81.7 g) and ½ cup hung curd or Greek yogurt (B, 122.5 g; 61.3 g scaled). Tomatoes
    // 600 g (A) and about 500 g (B, 250 g scaled), both weighed. Onion: 130 g sliced (A, weighed; optional but blended
    // in) and 1 onion (B, a USDA medium, 110 g; piece size assumed; 55 g scaled). Cashews: 28, weighed at 42 g (A) and ¼
    // cup (B, 34.3 g; 17.1 g scaled). Cream: ⅓ cup heavy cream, 80–100 ml taken as 90 ml (A, 89.3 g), and 3–4 tbsp
    // fresh cream (B, taken as 3½, 52.5 g; 26.3 g scaled). Ginger and garlic: half each of A's ¾ tbsp ginger-garlic
    // paste in the marinade and ¾ tbsp in the gravy; B's 1½ tbsp paste plus 6 garlic cloves. Chilli powder: ½–¾ tsp
    // Kashmiri in the marinade and 1–2 tsp in the gravy (A, at their middles); 1 tbsp Kashmiri and ½ tsp red chilli (B).
    // Coriander powder: 1 tsp in the marinade and 1–1½ tsp in the gravy (A, optional, stirred in); 1 tbsp (B). Turmeric
    // ⅛ tsp (A, optional) and ½ tsp (B). Salt: ¼–⅓ tsp and ½–¾ tsp (A, at their middles, 5.5 g) and 1½ tsp (B, 9 g;
    // 4.5 g scaled). Lemon juice: ¾–1 tbsp (A, only, at half). Only in A, at half: 1–2 green chillies (optional,
    // cooked in; taken as 1½), ½ tsp cumin powder in the marinade and ½ tsp in the gravy (both optional) and 1 tsp
    // sugar. Only in B, at half: 5 dried Kashmiri chillies (blended in) and 2 tbsp ketchup. Oil: ¾–1 tbsp in A's
    // marinade plus 1 tbsp to sauté its onions (25.5 g), and B's 1 tbsp to sear plus 1 tbsp in the gravy (27.2 g; 13.6 g
    // scaled), mean 19.6 g. Butter is the larger of the two fats (below), so the oil goes in the batch. Left out: A's
    // optional whole spices (cinnamon, cardamom, cloves, taken out before serving), 1¾–2½ tsp garam masala, 1 tsp plus ½
    // tbsp kasuri methi, the optional extra butter at the end, the cream and coriander leaves on top; B's 1 inch
    // cinnamon, 2 cardamoms and 3 cloves, 1 tsp garam masala and 1 tbsp kasuri methi.
    batch: [
      ['chicken_thigh', 500], ['greek_yogurt', 71.46], ['lemon_juice', 6.67], ['tomato', 425], ['onion', 92.5],
      ['cashews', 29.56], ['cream', 57.75], ['ginger', 3.38], ['garlic', 9.23], ['green_chilli', 3],
      ['red_chilli_dried', 0.63], ['chilli_powder', 3.49], ['coriander_powder', 3.38], ['cumin', 1.05], ['turmeric', 0.56],
      ['sugar', 2.1], ['tomato_ketchup', 8.5], ['salt', 5], ['oil_in_base_sunflower', 19.55],
    ],
    cook: { poultry: 'poultry_braised', veg: 'veg_boiled', dairy: 'milk_heated' },
    rf: { chicken_thigh: 'poultry_roasted', tomato: 'tomato_boiled' },
    // Butter: 2–3 tbsp butter or ghee, taken as 2½ (A, 35.5 g, to cook the gravy and sear the chicken), and 1 tbsp (B,
    // 14.2 g; 7.1 g scaled), mean 21.3 g, more than the oil's 19.6 g. Heavy is ×2 (assumed: no published restaurant
    // figure).
    fat: { type: 'butter', g: 21.3, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -19,
      water_g: 195,
      how: 'What went in, plus the water (½ cup to blend and 1 cup for the gravy in A, 360 g; ¼ cup in B, 30 g scaled; mean 195 g) and the butter, less 19% as eaten: FSANZ AUSNUT weight-change factor for poultry dishes with gravy, chicken curries and traditional South Asian foods (its methods include grilled and fried chicken).',
    },
    servings: [katori(202, 'about 1.01 g/ml: USDA SR Legacy 172097 canned chili con carne with beans, 242 g a cup, the closest analysed meat in a thick tomato sauce')],
    estimated: 'Counted as thigh meat seared, then simmered; butter chicken of breast has less fat. Greek yogurt’s unmeasured columns come from plain yogurt.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Butter chicken (murgh makhani)', url: 'https://www.indianhealthyrecipes.com/butter-chicken/' },
      { cite: 'My Food Story, Restaurant style butter chicken masala (murgh makhani)', url: 'https://myfoodstory.com/easy-restaurant-style-butter-chicken-masala-murgh-makhani/' },
      { cite: FSANZ_CURRY },
    ],
  },

  {
    id: 'chicken-tikka-masala',
    name: 'Chicken tikka masala',
    aliases: [
      'murgh tikka masala', 'murg tikka masala', 'chicken tikka masala curry', 'chicken tikka gravy', 'tikka masala chicken',
      'ਚਿਕਨ ਟਿੱਕਾ ਮਸਾਲਾ', 'चिकन टिक्का मसाला', 'मुर्ग टिक्का मसाला', 'चिकन टिक्का ग्रेवी', 'chicken tikka masala (CTM)',
      'chicken tika masala', 'chiken tikka masala', 'chicken tikka masla',
    ],
    group: 'Tandoor, chicken and fish',
    processing: 'whole',
    refined_carbs: false,
    // Per 700 g boneless chicken. Indian Healthy Recipes (A) uses 700 g, preferably thighs, ×1; Ministry of Curry (B)
    // 1½ lb (680.4 g) of breasts or thighs, ×1.029. Thighs, which both allow. Both marinate the chicken in yogurt and
    // spices, grill it as tikka on skewers in the oven, and add it to an onion-tomato sauce finished with cream.
    // Yogurt: ½ cup Greek yogurt (A, 122.5 g) and ¼ cup plain whole-milk yogurt (B, 61.3 g; 63.0 g scaled), each at half.
    // Onion: 180 g (A, weighed) and 2 medium diced, "about 2 cups" (B, 320 g at USDA's 160 g a cup; two USDA medium
    // onions would be 220 g; the cups are B's own measure of the same onions, so they are used; 329.2 g scaled), mean
    // 254.6 g. Tomato: 450 g (A, weighed) and 3 plum tomatoes chopped (B, USDA's Italian tomato, 62 g each, piece size
    // assumed; its "or 1½ cups tomato puree" is another product, not a measure of the chopped tomatoes; 191.4 g
    // scaled), mean 320.7 g. Heavy cream ½ cup in both (119 g). Lemon juice 1 tbsp in
    // both. Ginger and garlic: half each of A's 1 tbsp ginger-garlic paste in the marinade and 1 tbsp in the sauce; B's
    // 2 tsp each of ginger and garlic paste in the marinade and 1 tsp each in the sauce. Chilli powder: ½–1 tsp Kashmiri
    // in the marinade and ½–1 tsp in the sauce (A, each taken as ¾), and 2 tsp plus 1–2 tsp (B, taken as 1½). Turmeric:
    // ¼ tsp (A) and ¼ tsp twice (B). Salt: ½ tsp plus 1 tsp (A, 9 g) and 1½ tsp plus 2 tsp kosher salt (B, 13.3 g at
    // 3.8 g a tsp; 13.7 g scaled), mean 11.3 g. Only in A, at half: 1 tsp plus 1 tbsp coriander powder, ½ tsp plus 1–1½
    // tsp cumin powder (taken as 1¼), 1 green chilli (optional, cooked in) and 1–2 tsp sugar (taken as 1½). Left out:
    // A's 1 tsp plus 2 tsp garam masala, 1 tbsp plus ½ tbsp kasuri methi, and the 3 tbsp cream and 3 tbsp coriander
    // leaves on top; B's 1 tsp plus 1 tsp garam masala, 2 tsp plus 1 tbsp kasoori methi, the optional ghee for smoking and
    // the ½ cup cilantro garnish.
    batch: [
      ['chicken_thigh', 700], ['greek_yogurt', 61.25], ['yogurt', 31.51], ['onion', 254.61], ['tomato', 320.68],
      ['cream', 120.71], ['lemon_juice', 15.47], ['ginger', 6.09], ['garlic', 8.52], ['chilli_powder', 4.59],
      ['turmeric', 1.15], ['coriander_powder', 3.6], ['cumin', 1.84], ['green_chilli', 2], ['sugar', 3.15],
      ['salt', 11.34],
    ],
    cook: { poultry: 'poultry_braised', veg: 'veg_boiled', dairy: 'milk_heated' },
    rf: { chicken_thigh: 'poultry_roasted', tomato: 'tomato_boiled' },
    // Oil: 1 tbsp in the marinade and 3 tbsp for the sauce (A, 54.4 g; it allows ghee for the sauce) and 1 tbsp to baste
    // plus 2 tbsp for the sauce (B, 40.8 g; 42.0 g scaled), mean 48.2 g. Both say oil, so sunflower oil (assumed). Heavy
    // is ×2 (assumed: no published restaurant figure).
    fat: { type: 'sunflower_oil', g: 48.2, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -19,
      water_g: 212.6,
      how: 'What went in, plus the water (1 cup in A, 240 g; ¾ cup in B, 185.2 g scaled; mean 212.6 g) and the oil, less 19% as eaten: FSANZ AUSNUT weight-change factor for poultry dishes with gravy, chicken curries and traditional South Asian foods (its methods include grilled chicken).',
    },
    servings: [katori(202, 'about 1.01 g/ml: USDA SR Legacy 172097 canned chili con carne with beans, 242 g a cup, the closest analysed meat in a thick tomato sauce')],
    estimated: 'Counted as thigh meat grilled, then simmered; tikka masala of breast has less fat. Greek yogurt’s unmeasured columns come from plain yogurt, and kosher salt is counted at the middle of two brands’ weights.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Chicken tikka masala', url: 'https://www.indianhealthyrecipes.com/chicken-tikka-masala/' },
      { cite: 'Ministry of Curry (Archana Mundhe), Chicken tikka masala', url: 'https://ministryofcurry.com/chicken-tikka-masala/' },
      { cite: FSANZ_CURRY },
      KOSHER,
    ],
  },

  {
    id: 'kadai-chicken',
    name: 'Kadai chicken',
    aliases: [
      'kadai murgh', 'kadai murg', 'karahi chicken', 'kadhai chicken', 'kadhai murgh', 'chicken kadai', 'chicken kadhai',
      'ਕੜਾਹੀ ਚਿਕਨ', 'ਕੜਾਹੀ ਮੁਰਗ', 'कड़ाही चिकन', 'कढ़ाई चिकन', 'कड़ाही मुर्ग', 'कढ़ाई मुर्ग', 'chicken kadai masala',
      'kadai chicken masala', 'kadai chicken gravy',
    ],
    group: 'Tandoor, chicken and fish',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g of chicken meat. Indian Healthy Recipes (A) uses ½ kg boneless chicken, counted as weighed, ×1 (it allows
    // ¾ kg bone-in curry cut instead). Piping Pot Curry (B) uses 750 g skinless bone-in pieces: 450 g of meat at the
    // 0.60 meat share of skinless curry cut that tier 2 takes from USDA SR28 (NDB 05011, chicken meat only, raw: 32%
    // bone, 12% skin, 8% separable fat, so 48 / (48 + 32)), scaled ×1.111. Both cook the chicken in an onion-tomato
    // masala with a freshly ground kadai masala and finish it with onion petals and capsicum stir-fried apart. Onion:
    // 100 g chopped plus ½ cup cubed (A, 80 g) and 1½ cups chopped plus ¾ cup cubed (B, 360 g; 400 g scaled), mean 290 g.
    // Tomato: 300 g pureed (A, weighed) and 3 medium pureed (B, 369 g; 410 g scaled), mean 355 g. Capsicum: ½ cup cubed
    // (A, 74.5 g; optional, but it is the dish) and ¾ cup (B, 111.8 g; 124.2 g scaled), mean 99.3 g. Yogurt: A finishes
    // with 3 tbsp heavy cream or yogurt (45.9 g), B with ¼ cup yogurt (61.3 g; 68.1 g scaled): yogurt, which both allow,
    // mean 57.0 g. Ginger and garlic: half each of A's ¾ tbsp ginger-garlic paste; B's 1 inch ginger and 5 cloves.
    // Kadai masala: A grinds 1½ tbsp coriander seed (USDA 5 g a tbsp), 1 tsp fennel seed and 1 dried Kashmiri chilli,
    // and adds it all; B grinds 3 tsp coriander seed, 1 tsp each of cumin, fennel and black peppercorns and 2 Kashmiri
    // chillies and adds 4 tsp, counted as ⅔ of each (4 of the 6 tsp of seeds; ground volume taken as the whole seeds'
    // and the chillies' ignored, assumed). Coriander: A's seed (7.5 g) and B's seed share plus 2 tsp powder (7.2 g).
    // Cumin seed: ½ tsp (A, optional, in the tempering) and 1 tsp plus the masala's share (B). Dried red chillies: 1 in
    // the tempering plus 1 in the masala (A) and 3 plus the masala's share (B). Chilli powder ½ tsp (A) and 1 tsp (B),
    // turmeric ¼ tsp (A) and ½ tsp (B), salt ½–¾ tsp (A, taken as ⅝) and 1 tsp (B). Only in B, at half: the
    // peppercorns' share and 1–2 green chillies (taken as 1½). A also stir-fries the capsicum in 1 tbsp butter or ghee
    // (butter, 14.2 g, only in A, at half), the smaller of the dish's two fats, so it goes in the batch. Left out: A's ½
    // to 1 tsp garam masala, 1 tsp kasuri methi, the masala's 2 cloves, ½ inch cinnamon, 3 cardamoms and 2–3
    // peppercorns, and the coriander-leaf garnish; B's ½ tsp garam masala and its cilantro garnish.
    batch: [
      ['chicken', 500], ['onion', 290], ['tomato', 355], ['bell_pepper', 99.33], ['yogurt', 57], ['ginger', 4.46],
      ['garlic', 9.91], ['green_chilli', 3.33], ['coriander_powder', 7.75], ['cumin', 2.47], ['fennel_seed', 1.74],
      ['black_pepper', 1.07], ['red_chilli_dried', 1.7], ['chilli_powder', 1.45], ['turmeric', 1.21], ['salt', 5.21],
      ['butter_salted', 7.1],
    ],
    cook: { poultry: 'poultry_braised', veg: 'veg_boiled', dairy: 'milk_heated' },
    rf: { tomato: 'tomato_boiled', bell_pepper: 'veg_stirfry' },
    // Oil: 2½ tbsp oil or ghee (A, 34 g) and 3 tbsp oil (B, 40.8 g; 45.3 g scaled), mean 39.7 g. Both say oil, so
    // sunflower oil (assumed). Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'sunflower_oil', g: 39.7, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -19,
      water_g: 66.7,
      how: 'What went in (the meat without bones), plus the water (none in A; ½ cup in B, 133.3 g scaled; mean 66.7 g) and the oil, less 19% as eaten: FSANZ AUSNUT weight-change factor for poultry dishes with gravy, chicken curries and traditional South Asian foods.',
    },
    servings: [
      katori(202, 'boneless pieces in a thick masala, about 1.01 g/ml: USDA SR Legacy 172097 canned chili con carne with beans, 242 g a cup, the closest analysed meat in a thick tomato sauce'),
      katoriNoBones(157, '202 g of curry as served (1.01 g/ml, as the boneless katori), of which 78% by weight is curry without bones when the whole batch is bone-in curry cut (1179 g cooked ÷ 1512 g with the 333 g of bones that 500 g of meat carries at a 0.60 meat share; bones assumed to keep their weight)'),
    ],
    estimated: 'B’s meat is 60% of its bone-in curry cut, from USDA’s refuse for a whole broiler less its skin and loose fat; A’s chicken is boneless. The ground kadai masala is counted from its seeds as weighed by volume.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Kadai chicken', url: 'https://www.indianhealthyrecipes.com/kadai-chicken/' },
      { cite: 'Piping Pot Curry (Meeta Arora), Kadai chicken', url: 'https://pipingpotcurry.com/kadai-chicken/' },
      {
        cite: 'USDA SR28 page reports, Poultry products: NDB 05011 Chicken, broilers or fryers, meat only, raw, refuse 52% (32% bone, 12% skin, 8% separable fat)',
        url: 'https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg05.pdf',
      },
      { cite: FSANZ_CURRY },
    ],
  },
];
