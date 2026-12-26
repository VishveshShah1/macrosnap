// Tier 4, everything else: curries from across India, the restaurant five (chicken vindaloo, chicken xacuti, chicken
// jalfrezi, chicken madras, dhansak). Read by scripts/build-indian-dishes.mjs (check with
// --only scripts/indian-food/tier4/restaurant-curries.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 4.5 g a teaspoon and 13.6 g a tablespoon; ghee 4.3 g and 12.8 g; salt 6 g a teaspoon; turmeric 3.0 g,
// chilli powder 1.8 g, coriander powder 1.8 g, cumin 2.1 g, mustard seed 2.0 g and cinnamon 2.6 g a teaspoon; sugar
// 4.2 g a teaspoon; onion 110 g medium, 150 g large; a garlic clove 3 g; an Indian green chilli about 4 g; juice of one
// lemon 47 g; a pinch 0.4 g; cups of 240 ml). Other USDA SR Legacy measures used (`usda-measures.mjs`): chopped onion
// 160 g a cup, sliced 115 g; chopped tomato 180 g a cup, a small tomato 91 g, a medium one 123 g, a large one 182 g;
// canned tomato puree 250 g a cup (170460); tomato paste 16 g a tbsp (170459); distilled vinegar 14.9 g a tbsp, 238 g
// a cup (172237); coconut milk 240 g a cup (170172); grated fresh coconut 80 g a cup (170169); curry powder 2 g a tsp,
// 6.3 g a tbsp (170924); coriander seed 1.8 g a tsp, 5 g a tbsp (170922); fennel seed 2 g a tsp whole (171323); poppy
// seed 2.8 g a tsp, 8.8 g a tbsp (171330); nutmeg 2.2 g a tsp (171326); ground ginger 1.8 g a tsp (170926); paprika
// 2.3 g a tsp (171329); a sun-dried red chilli 0.5 g (168570); tamarind pulp 120 g a cup, 7.5 g a tbsp (167763, as
// tier 1 counts tamarind paste); chopped green capsicum 149 g a cup, a small one 74 g; a small carrot 50 g; pumpkin in
// 1-inch cubes 116 g a cup (168448); brinjal cubes 82 g a cup (169228); spinach 30 g a cup (168462, the methi proxy);
// spearmint 5.7 g a tbsp (173475, 11.4 g per 2 tbsp); coriander leaves 4 g per ¼ cup (1 g a tbsp); ginger 2 g and
// garlic 2.8 g a tsp; black pepper 2.3 g a tsp ground, 2.9 g whole; dry dals: pigeon peas 205 g a cup (172436), lentils 12 g a tbsp
// and 192 g a cup (172420), mung beans 13 g a tbsp and 207 g a cup (174256), chickpeas 12.5 g a tbsp (173756, for chana
// dal). Ginger-garlic paste is half ginger and half garlic by volume, and ginger "1 inch" is 6 g (both assumed, as
// tiers 1 to 3 do). Kashmiri chilli powder counts as chilli powder. Water is never an ingredient: it only changes the
// cooked weight (`yield`).
//
// "Oil" with no kind is refined sunflower oil (tier 4; assumed). When one recipe names a fat and the other says only
// oil, the named fat is taken (RECIPE-SPEC averaging rule 8), and each dish says which. Garam masala and kasuri methi
// have no USDA entry and are left out, as tiers 2 and 3 leave garam masala out (a bought dhansak masala is counted as
// curry powder, `dhansak_masala` below, as tier4/maha-1.mjs counts goda masala); whole spices under
// about 1 g a batch or with no USDA piece weight (cloves, cardamom pods, cinnamon stick, star anise, mace, bay leaf, a
// few peppercorns), ajwain, curry leaves and hing are left out too. Each dish names what it leaves out. Coriander leaves
// a recipe puts on only as a garnish are left out (RECIPE-SPEC: garnishes don't count). No restaurant or caterer fat
// figure was searched for, so heavy is ×2 (assumed) throughout.
//
// The chicken. A recipe that lists bone-in curry cut first is counted bone-in, one that lists boneless first as
// boneless, whatever alternative it offers (as tier 3's kadai chicken does). Meat on the bone (RECIPE-SPEC) counts only
// the meat: skinless curry cut is 0.60 meat, from USDA SR28's refuse for NDB 05011 (Chicken, broilers or fryers, meat
// only, raw, the `chicken` key's own food: 52% refuse, 32% bone, 12% skin, 8% separable fat, so 48 / (48 + 32)), the
// figure tier2/nonveg.mjs and tier3/chicken.mjs cite (not re-read here). Bone-in meat is the `chicken` key (whole-bird
// meat); boneless thighs and breasts are `chicken_thigh` and `chicken_breast`. The cooked weights and the servings of
// bone-in dishes are then without bones. A katori of bone-in curry holds bones too: its bone-free grams are 200 ml at
// about 1.03 g/ml (assumed, as tier 2's chicken curry: pieces in a gravy that fills the gaps) times the batch's
// bone-free share by weight, cooked weight ÷ (cooked weight + the bones, taken to keep their raw weight; assumed).
//
// Cooked weight: every curry here uses FSANZ's weight-change factor for poultry dishes with gravy, chicken curries and
// traditional South Asian foods (−19%), as tiers 2 and 3 do, applied to what went in (meat without bones, water and
// the cooking fat).

export const NEW_INGREDIENTS = {
  // Curry powder (Madras curry powder in the chicken madras recipes): copied exactly from tier3/tandoor-fried.mjs, which
  // defines the same key the same way.
  curry_powder: { fdc: 170924, water: 8.8, rf: 'none' }, // Spices, curry powder (SR Legacy, 50 of 50 columns)
  // Store-bought canned tomato puree (Whisk Affair's vindaloo): copied exactly from tier3/dal.mjs and tier4/maha-1.mjs.
  tomato_puree_canned: { fdc: 170460, water: 87.9, rf: 'veg' }, // Tomato products, canned, puree, without salt added
  // Dhansak masala (Sanjeev Kapoor's bought masala): USDA has no Parsi spice blend. Curry powder, the one ground spice
  // blend USDA analysed, stands in, as tier4/maha-1.mjs does for goda masala; both are ground blends led by coriander
  // seed, cumin, chilli and black pepper.
  dhansak_masala: {
    fdc: 170924,
    water: 8.8,
    rf: 'none',
    proxy: 'Spices, curry powder: USDA has no dhansak masala; both are ground blends led by coriander seed, cumin, chilli and black pepper',
  },
};

// Whole dried red chillies use `red_chilli_dried` (tier1/sides-1.mjs, USDA 168570) and paprika uses `paprika`
// (tier1/rasa.mjs, USDA 171329); both files are built.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });
const katoriNoBones = (grams, how) => ({ unit: 'katori', label: '1 katori (200 ml) of bone-in curry, without bones', g: grams, source: `${DGI}; ${how}` });

const SR28_CHICKEN = {
  cite: 'USDA SR28 page reports, Poultry products: NDB 05011 Chicken, broilers or fryers, meat only, raw, refuse 52% (32% bone, 12% skin, 8% separable fat) (sr28fg05; the figures as tier2/nonveg.mjs and tier3/chicken.mjs cite them, not re-read here)',
};
const FSANZ_CURRY = {
  cite: 'FSANZ AUSNUT weight-change factors: poultry or game stew, casserole or stir fry with gravy or sauce only, dishes including chicken curries and traditional South Asian foods (fried, stir fried, grilled, stewed), −19%',
};

export const DISHES = [
  {
    id: 'chicken-vindaloo',
    name: 'Chicken vindaloo',
    aliases: [
      'murgh vindaloo', 'murg vindaloo', 'kombdi vindaloo', 'goan chicken vindaloo', 'chicken vindalho',
      'चिकन विंडालू', 'चिकन विंदालू', 'मुर्ग विंडालू', 'vindaloo chicken', 'chicken vindaloo curry',
      'restaurant style chicken vindaloo', 'chicken vindalu', 'chicken vindalo', 'chiken vindaloo',
    ],
    group: 'Curries from across India',
    processing: 'whole',
    refined_carbs: false,
    // Goan-style vindaloo: chicken marinated or cooked in a paste of dried Kashmiri chillies, vinegar and whole spices.
    // Per 1 kg skinless bone-in curry cut, 600 g of meat (file header). Indian Healthy Recipes (A) lists 2 lb (907.2 g)
    // skinless bone-in chicken first (544.3 g of meat; its alternative is 1½ lb boneless), scaled ×1.1023; Whisk Affair (B)
    // lists 1 kg bone-in skinless chicken first (600 g of meat; its alternative is 500 g boneless thighs), ×1. Onion: 2 cups weighed at 250 g (A; 275.6 g scaled) and 2 cups chopped (B,
    // 320 g), mean 297.8 g. Garlic: 10 cloves weighed at 25 g (A) and 8–10 cloves (B, taken as 9, 27 g). Ginger: 1½ inch
    // weighed at 25 g (A) and 1 inch (B, 6 g). Vinegar: ¼–⅓ cup, 60–80 ml (A, taken as 70 ml, 69.4 g; 76.5 g scaled; its
    // optional vinegar to deglaze is an alternative to water and is not counted) and 1 tbsp (B, 14.9 g), mean 45.7 g.
    // Dried Kashmiri chillies: 20 (A) and 10–12 (B, taken as 11). Coriander seed 1½ tbsp (A) and 2 tbsp (B); cumin seed
    // 1½ tsp (A) and 1 tsp (B); mustard seed ½ tsp (A) and 1 tsp (B); turmeric ½ tsp (A) and 1 tsp (B). Tomato: A's 2
    // small tomatoes, pureed (optional, cooked in; 182 g, 200.6 g scaled) and B's 1 cup canned tomato puree (250 g),
    // each only in one recipe, at half. Only in B, at half: 1½ tbsp tamarind paste. Sugar: 1 tsp (A, optional, stirred
    // in) and ½ tsp (B). Salt: ¾–1 tsp (A, taken as ⅞, 5.25 g; 5.8 g scaled) and 2 tsp (B). Left out: both recipes'
    // cinnamon, cloves, peppercorns and cardamoms (A's 6 cloves, 10 peppercorns, 2 inches of cinnamon and 2 optional
    // cardamoms; B's 3–4 cloves, 1 inch of cinnamon, 2–3 cardamoms and 8–10 peppercorns).
    batch: [
      ['chicken', 600], ['onion', 297.79], ['garlic', 27.28], ['ginger', 16.78], ['vinegar', 45.71],
      ['red_chilli_dried', 8.26], ['coriander_powder', 9.13], ['cumin', 2.79], ['mustard_seed', 1.55], ['turmeric', 2.33],
      ['tomato', 100.31], ['tomato_puree_canned', 125], ['tamarind', 5.62], ['sugar', 3.36], ['salt', 8.89],
    ],
    cook: { poultry: 'poultry_braised', veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled', tomato_puree_canned: 'tomato_boiled' },
    // Oil: 3 tbsp (A, 40.8 g; 45.0 g scaled, 7.5% of the meat) and 6 tbsp (B, 81.6 g, 13.6%), mean 63.3 g. A lists oil
    // and names coconut oil as the one it uses, B says only cooking oil, so coconut oil, the fat a recipe names, as Goan
    // cooking uses it (RECIPE-SPEC rule 8; RECIPE-SPEC takes coconut oil where a recipe names it, Konkan included).
    // Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'coconut_oil', g: 63.3, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -19,
      water_g: 279.2,
      how: 'What went in (the meat without bones), plus the water and the oil, less 19% as eaten: FSANZ AUSNUT weight-change factor for poultry dishes with gravy, chicken curries and traditional South Asian foods. The water: A’s ¼ cup to soak the chillies, 2 tbsp to deglaze and ¼–½ cup to simmer (taken as ⅜ cup), 180 g (198.4 g scaled), and B’s ½ cup to grind the paste plus 1 cup in the pot, 360 g; mean 279.2 g.',
    },
    servings: [
      katoriNoBones(157, '200 ml of curry as served at about 1.03 g/ml (assumed, as tier 2’s chicken curry) = 206 g, of which 76% by weight is curry without bones (1293 g cooked ÷ 1693 g with the 400 g of bones a batch carries; bones taken to keep their weight)'),
      { unit: 'serving', label: '1 serving, without bones', share: 1 / 4, source: 'Whisk Affair: 1 kg bone-in chicken serves 4 (Indian Healthy Recipes: 2 lb serves 4)' },
    ],
    estimated: 'The meat is 60% of the curry cut as bought, from USDA’s refuse for a whole broiler less its skin and loose fat; pieces with more bone carry less meat. The coconut oil is the fat one recipe names; a restaurant using a refined oil changes the fatty acids, not the energy. A katori is taken to hold bones in the batch’s proportion.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Chicken vindaloo (restaurant style)', url: 'https://www.indianhealthyrecipes.com/chicken-vindaloo/' },
      { cite: 'Whisk Affair (Neha Mathur), Chicken vindaloo', url: 'https://www.whiskaffair.com/chicken-vindaloo/' },
      SR28_CHICKEN,
      FSANZ_CURRY,
    ],
  },
  {
    id: 'chicken-xacuti',
    name: 'Chicken xacuti',
    aliases: [
      'xacuti de galinha', 'galinha xacuti', 'kombdi xacuti', 'chicken shagoti', 'chicken sagoti', 'chicken shakuti',
      'goan chicken xacuti', 'chicken xacuti curry', 'xacuti chicken', 'chicken xacuti masala',
      'chicken chacuti', 'chicken xacutti', 'xacuti'],
    group: 'Curries from across India',
    processing: 'whole',
    refined_carbs: false,
    // Goan xacuti: chicken in a masala of roasted coconut, poppy seed and whole spices. Per 1 kg skinless bone-in curry
    // cut, 600 g of meat (file header). Yummy Tummy Aarthi (A) uses 1 kg bone-in curry cut (600 g of meat), ×1; Sanjeev
    // Kapoor (B) 750 g chicken on the bone, taken as skinless as Indian curry cut is sold (assumed; 450 g of meat),
    // ×1.3333. Both roast grated fresh coconut and poppy seed with spices and grind them. Fresh coconut 1 cup in both
    // (USDA 80 g; 106.7 g scaled), mean 93.3 g. Poppy seed 2 tbsp (A, 17.6 g) and 1 tbsp (B, 8.8 g; 11.7 g scaled).
    // Onion: 2 large (A, 300 g) and 3 medium (B, 330 g; 440 g scaled), mean 370 g. Ginger 2 inch (A, 12 g) and 1 inch
    // (B, 6 g). Coriander powder 2 tbsp (A) and 1 tsp (B); chilli powder 2 tbsp Kashmiri (A) and 1 tsp (B); turmeric
    // 1 tsp (A) and ½ tsp (B); tamarind pulp 2 tbsp in both; cumin seed and fennel seed 1 tsp each in both; nutmeg ¼ tsp
    // in both. Only in A, at half: 8 garlic cloves, 1 tsp whole black pepper, 6 dried red chillies, and its marinade of
    // 1 cup coriander leaves, 2 green chillies and 2 tbsp lemon juice ground to a chutney. Only in B, at half: 2 cups
    // thick coconut milk (480 g; 640 g scaled) and ½ tsp fenugreek seed. Salt: A's 2 tsp; B says "to taste", so A's for
    // both. Left out: A's 1 tsp ajwain (no USDA entry), 4 cloves, a piece of cinnamon, 6 cardamoms and a star anise; B's
    // 3–4 cloves, 3–4 peppercorns, a star anise, 1 inch cinnamon, 4–5 cardamoms and ½ tsp garam masala.
    batch: [
      ['chicken', 600], ['onion', 370], ['coconut_fresh', 93.33], ['poppy_seed', 14.67], ['coconut_milk', 320],
      ['garlic', 12], ['ginger', 10], ['coriander_powder', 6.6], ['chilli_powder', 6.6], ['turmeric', 2.5],
      ['tamarind', 17.5], ['cumin', 2.45], ['fennel_seed', 2.33], ['nutmeg', 0.64], ['black_pepper', 1.45],
      ['red_chilli_dried', 1.5], ['fenugreek_seed', 1.23], ['coriander_leaves', 8], ['green_chilli', 4],
      ['lemon_juice', 15.25], ['salt', 12],
    ],
    cook: { poultry: 'poultry_braised', veg: 'veg_boiled' },
    // Oil: 4 tbsp coconut oil plus 1 tsp oil to roast the spices (A, 58.9 g, 9.8% of the meat) and 2 tbsp plus 1½ tsp
    // oil over three steps (B, 34.0 g; 45.3 g scaled, 7.5%), mean 52.1 g. A names coconut oil, B says only oil, so
    // coconut oil (RECIPE-SPEC rule 8). Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'coconut_oil', g: 52.1, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -19,
      water_g: 200,
      how: 'What went in (the meat without bones), plus the water and the oil, less 19% as eaten: FSANZ AUSNUT weight-change factor for poultry dishes with gravy, chicken curries and traditional South Asian foods. Neither recipe measures its water (A grinds the masala with some and adds more to simmer the curry 30–40 minutes until the oil separates; B grinds with a little and adds a little to cook the chicken, its liquid being the coconut milk), so 1 cup in A (240 g) and ½ cup in B (120 g; 160 g scaled) are assumed; mean 200 g, assumed.',
    },
    servings: [
      katoriNoBones(161, '200 ml of curry as served at about 1.03 g/ml (assumed, as tier 2’s chicken curry) = 206 g, of which 78% by weight is curry without bones (1421 g cooked ÷ 1821 g with the 400 g of bones a batch carries; bones taken to keep their weight)'),
      { unit: 'serving', label: '1 serving, without bones', share: 1 / 6, source: 'Yummy Tummy Aarthi: 1 kg bone-in chicken serves 6' },
    ],
    estimated: 'Neither recipe measures its water, so the cooked weight rests on an assumed 200 g of water. Sanjeev Kapoor’s 2 cups of thick coconut milk (counted at half, as USDA’s raw coconut milk) carry over a quarter of the energy; a xacuti made without coconut milk is leaner. The meat is 60% of the curry cut as bought (USDA refuse for a skinless broiler); a katori is taken to hold bones in the batch’s proportion.',
    sources: [
      { cite: 'Yummy Tummy Aarthi (Aarthi), Goan chicken xacuti', url: 'https://www.yummytummyaarthi.com/goan-chicken-xacuti-recipe/' },
      { cite: 'Sanjeev Kapoor, Chicken xacuti', url: 'https://www.sanjeevkapoor.com/Recipe/Chicken-Xacuti.html' },
      SR28_CHICKEN,
      FSANZ_CURRY,
    ],
  },
  {
    id: 'chicken-jalfrezi',
    name: 'Chicken jalfrezi',
    aliases: [
      'murgh jalfrezi', 'murg jalfrezi', 'chicken jhalfrezi', 'chicken jalfraizi', 'chicken jalfreezi',
      'चिकन जलफ्रेज़ी', 'चिकन जालफ्रेज़ी', 'मुर्ग जलफ्रेज़ी', 'jalfrezi chicken', 'chicken jalfrezi curry',
      'restaurant style chicken jalfrezi', 'chicken jalfrazi', 'chiken jalfrezi',
    ],
    group: 'Curries from across India',
    processing: 'whole',
    refined_carbs: false,
    // Chicken stir-fried with capsicum and onion in a thick, spiced tomato sauce. Per 500 g boneless chicken. Indian
    // Healthy Recipes (A) uses 500–600 g boneless chicken, taken as 550 g, ×0.9091; Tea for Turmeric (B) 1 lb (453.6 g)
    // boneless thighs, ×1.1023. A names no cut, so thighs, which both allow (as tier 3's butter chicken takes them).
    // Capsicum: 1½ cups weighed at 130–140 g (A, taken as 135 g; 122.7 g scaled) and 1 small green and 1 small red (B,
    // USDA small, 74 g each; 163.1 g scaled), mean 142.9 g; all counted as green capsicum, the one key. Onion: 100 g
    // chopped plus 45 g diced, both weighed (A; 131.8 g scaled), and 1 medium plus ½ small, optional but stir-fried in
    // (B, 145 g; 159.8 g scaled), mean 145.8 g. Tomato: A's ¾ cup passata or 250 g fresh tomatoes pureed (its weighed
    // option is taken, 227.3 g scaled; its 1 tsp sugar is only for passata, so it is left out) and B's 3 small Roma
    // tomatoes pureed (USDA plum tomato 62 g each, piece size assumed; 205.0 g scaled), mean 216.2 g. Ginger ½ tbsp grated
    // plus 1 inch in juliennes (A, optional but cooked in) and 1 inch (B). Garlic ½–¾ tbsp grated (A, taken as ⅝) and
    // 5–6 cloves (B, taken as 5½). Chilli powder ½ tsp plus 1 tsp Kashmiri (A) and 1 tsp Kashmiri plus ½ tsp (B).
    // Coriander powder 1–1½ tsp (A, taken as 1¼) and 2 tsp (B); cumin ½ tsp powder (A) and 1 tsp seed (B); turmeric ¼
    // tsp (A) and ½ tsp (B); black pepper ¼ tsp in both; green chilli 1 (A) and 1–2 (B, taken as 1½); lemon juice 2 tsp
    // (A) and 1 tsp (B); soy sauce 1 tbsp in both (optional in A, counted because B uses it). Salt: ¼ tsp (A, its only
    // measured salt) and 1⅛ tsp sea salt (B, at 6 g a tsp). Only in A, at half: ½ tsp fennel powder (optional, cooked in)
    // and 1 dried red chilli (optional). Only in B, at half: 2 tsp tomato paste (optional, cooked in), 1 tbsp ketchup
    // and 1 tsp vinegar. Left out: A's ¾–1 tsp garam masala, 1 tbsp kasuri methi and coriander-leaf garnish; B's ¼–½ tsp
    // garam masala and cilantro garnish.
    batch: [
      ['chicken_thigh', 500], ['bell_pepper', 142.93], ['onion', 145.83], ['tomato', 216.15], ['ginger', 7.4],
      ['garlic', 11.48], ['chilli_powder', 2.72], ['coriander_powder', 3.01], ['cumin', 1.63], ['turmeric', 1.17],
      ['black_pepper', 0.58], ['green_chilli', 5.13], ['lemon_juice', 7.42], ['soy_sauce', 16.09], ['fennel_seed', 0.45],
      ['red_chilli_dried', 0.23], ['tomato_paste', 5.88], ['tomato_ketchup', 9.37], ['vinegar', 2.76], ['salt', 4.4],
    ],
    cook: { poultry: 'poultry_braised', veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled', bell_pepper: 'veg_stirfry' },
    // Oil: 2 tbsp for the sauce plus 1–2 tbsp ghee or oil to stir-fry the capsicum and onion (A, taken as 1½; counted
    // as oil, which A allows; 47.6 g, 43.3 g scaled, 8.7% of the chicken) and ¼ cup (B, 54.4 g; 60.0 g scaled, 12.0%),
    // mean 51.6 g. Neither names a kind, so sunflower oil (tier 4; assumed). Heavy is ×2 (assumed: no published
    // restaurant figure).
    fat: { type: 'sunflower_oil', g: 51.6, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -19,
      water_g: 60.3,
      how: 'What went in, plus the water and the oil, less 19% as eaten: FSANZ AUSNUT weight-change factor for poultry dishes with gravy, chicken curries and traditional South Asian foods (fried, stir fried, grilled, stewed). The water: ¼ cup in A (54.5 g scaled) and B’s ¼ cup added if the curry dries, counted (66.1 g scaled); mean 60.3 g.',
    },
    servings: [
      katori(202, 'boneless pieces in a thick sauce, about 1.01 g/ml: USDA SR Legacy 172097 canned chili con carne with beans, 242 g a cup, the closest analysed meat in a thick tomato sauce (as tier 3’s chicken curries)'),
      { unit: 'serving', label: '1 serving', share: 1 / 4, source: 'Tea for Turmeric: 1 lb chicken serves 4 (Indian Healthy Recipes: 500–600 g serves 4 to 5)' },
    ],
    estimated: 'Counted as thigh meat; jalfrezi of breast has less fat. Red and yellow capsicum are counted as green, so vitamins A and C read low.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Chicken jalfrezi (restaurant style)', url: 'https://www.indianhealthyrecipes.com/chicken-jalfrezi/' },
      { cite: 'Tea for Turmeric (Izza), Chicken jalfrezi', url: 'https://www.teaforturmeric.com/chicken-jalfrezi/' },
      FSANZ_CURRY,
    ],
  },
  {
    id: 'chicken-madras',
    name: 'Chicken madras',
    aliases: [
      'murgh madras', 'murg madras', 'madras chicken', 'chicken madras curry', 'madras curry chicken',
      'चिकन मद्रास', 'मुर्ग मद्रास', 'चिकन मद्रास करी', 'british indian chicken madras', 'restaurant style chicken madras',
      'hot chicken madras', 'chiken madras', 'chicken madrass',
    ],
    group: 'Curries from across India',
    processing: 'whole',
    refined_carbs: false,
    // The British-Indian restaurant madras: chicken in a hot sauce of Madras curry powder, chilli and tomato, finished
    // with coconut milk. Two recipes of that curry with coconut milk and weighed chicken: Indian Healthy Recipes (A,
    // restaurant style) and Table for Two (B). Not used: Kannamma Cooks' madras chicken curry (a Tamil kari kuzhambu, not
    // the restaurant curry), BBC Good Food's (chicken by the breast, no salt amount, no coconut), Glebe Kitchen's
    // restaurant madras (built on a separate curry base, with coconut milk powder) and its 30-minute madras (no coconut).
    // Per 500 g boneless chicken. A uses 1.1 lb (½ kg) of breasts or thighs, ×1; B 4 breasts, "about 2 pounds" (907.2 g),
    // ×0.5511. Breast, which both allow. Tomato: 200 g fresh, weighed (A), and a 28-oz can of diced tomatoes (B, 793.8 g,
    // counted as USDA's canned crushed tomatoes; 437.5 g scaled), each only in one recipe, at half. Coconut milk: ½ cup
    // (A, optional, counted because the dish is defined by it; 120 g) and a 14-oz can (B, 396.9 g; 218.8 g scaled), mean
    // 169.4 g, both counted as full-fat (thick) coconut milk (assumed). Onion: 100 g, weighed (A), and 1 medium (B, 110 g;
    // 60.6 g scaled). Garlic: half of A's 1 tbsp ginger-garlic plus 3 cloves weighed at 7.5 g, and 4 cloves (B). Madras
    // curry powder 1 tbsp in the marinade plus 1 tbsp in the sauce (A) and 1 tbsp (B), counted as USDA's curry powder.
    // Chilli powder: ½–1 tsp Kashmiri twice (A, each taken as ¾) and ½ tsp plus a pinch of cayenne (B). Sugar: ½–1 tbsp
    // (A, taken as ¾) and 1 tbsp (B). Only in A, at half: its fresh ginger (half of the 1 tbsp ginger-garlic, plus ½ inch
    // weighed at 4 g), carrot and red capsicum (35–50 g each, weighed, taken as 42.5 g; the capsicum optional but blended
    // in; counted as green capsicum, the one key), ½–1½ tbsp tamarind paste (taken as 1), 1½ tbsp lemon juice and 2 tbsp
    // coriander leaves in the marinade. Only in B, at half: ½ tsp ground ginger, ½ tsp smoked paprika, ½ tsp black pepper,
    // ½ tsp cinnamon and ¼ tsp ground cloves. Salt: ½ tsp plus ¼ tsp (A); B lists none, so A's for both. Left out: A's
    // 1 tsp garam masala and its coriander-leaf garnish.
    batch: [
      ['chicken_breast', 500], ['tomato', 100], ['tomato_crushed_canned', 218.75], ['coconut_milk', 169.38],
      ['onion', 80.31], ['garlic', 9.16], ['curry_powder', 8.04], ['chilli_powder', 1.71], ['sugar', 8.2], ['ginger', 3.5],
      ['carrot', 21.25], ['bell_pepper', 21.25], ['tamarind', 3.75], ['lemon_juice', 11.44], ['coriander_leaves', 1],
      ['dry_ginger', 0.25], ['paprika', 0.32], ['black_pepper', 0.32], ['cinnamon', 0.36], ['cloves', 0.14], ['salt', 4.5],
    ],
    cook: { poultry: 'poultry_braised', veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled', tomato_crushed_canned: 'tomato_boiled' },
    // Fat: 3 tbsp ghee (A, 38.4 g, 7.7% of the chicken; it allows half ghee and half oil) and 2 tbsp oil (B, 27.2 g;
    // 15.0 g scaled, 3.0%), mean 26.7 g. A names ghee and B says only oil, so ghee (RECIPE-SPEC rule 8). Heavy is ×2
    // (assumed: no published restaurant figure).
    fat: { type: 'ghee', g: 26.7, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -19,
      water_g: 180,
      how: 'What went in, plus the water and the ghee, less 19% as eaten: FSANZ AUSNUT weight-change factor for poultry dishes with gravy, chicken curries and traditional South Asian foods. The water: 1½ cups in A (360 g, to cook the vegetables and then the chicken) and none in B (its liquid is the canned tomatoes and coconut milk); mean 180 g.',
    },
    servings: [
      katori(202, 'boneless pieces in a thick sauce, about 1.01 g/ml: USDA SR Legacy 172097 canned chili con carne with beans, 242 g a cup, the closest analysed meat in a thick tomato sauce (as tier 3’s chicken curries)'),
      { unit: 'serving', label: '1 serving', share: 1 / 4, source: 'Indian Healthy Recipes: ½ kg chicken serves 4' },
    ],
    estimated: 'Counted as breast meat; madras of thigh has more fat. Madras curry powder is USDA’s curry powder, and both cans of coconut milk are taken as full-fat; a light can would take off about a fifth of the energy.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Chicken madras curry', url: 'https://www.indianhealthyrecipes.com/chicken-madras-curry/' },
      { cite: 'Table for Two (Julie Chiou), Madras curry', url: 'https://www.tablefortwoblog.com/madras-curry/' },
      FSANZ_CURRY,
    ],
  },
  {
    id: 'dhansak',
    name: 'Dhansak',
    aliases: [
      'chicken dhansak', 'parsi dhansak', 'parsi chicken dhansak', 'dhansaak', 'dhaansak', 'dhan saak', 'dhansak dal',
      'धानसाक', 'धनसाक', 'चिकन धानसाक', 'chicken dhansak curry', 'chicken dhansaak', 'dhanshak', 'mutton dhansak'],
    group: 'Curries from across India',
    processing: 'whole',
    refined_carbs: false,
    // Parsi dhansak of chicken: chicken cooked with tuvar and other dals mashed with pumpkin, brinjal, methi and mint.
    // Both recipes use chicken. Per 500 g of chicken meat. Sanjeev Kapoor (A) uses 500 g chicken on the bone, taken as
    // skinless as Indian curry cut is sold (assumed; 300 g of meat), ×1.6667, counted as `chicken` (whole-bird meat);
    // The Yummy Delights (B) 600 g boneless breasts, ×0.8333, counted as `chicken_breast`; each cut only in one recipe,
    // at half. Dals, dry, each soaked first: tuvar 2 tbsp (A, 25.6 g at 205 g a cup) and ¼ cup (B, 51.3 g); masoor 2 tbsp
    // (A, 24 g) and ¼ cup (B, 48 g); moong 2 tbsp (A, 26 g) and ¼ cup (B, 51.8 g); chana 2 tbsp (A only, 25 g, at
    // half). A's tablespoons are read as dry measures, soaked afterwards (assumed). Pumpkin: 100 g, weighed (A; 166.7 g
    // scaled) and ¾ cup (B, 87 g; 72.5 g scaled). Brinjal: 3–4 small (A, taken as 3½ at RECIPE-SPEC's 45.8 g; 267.2 g
    // scaled) and ½ cup cubes (B, 41 g; 34.2 g scaled). Onion: 2 medium (A) and ½ cup plus 1 cup chopped (B). Tomato: 2
    // medium (A) and 1 cup chopped (B). Methi leaves: A's "½ bunch" has no weight, so B's ½ cup (15 g as USDA's spinach,
    // the methi proxy; 12.5 g scaled) is used for both (assumed). Mint ¼ cup in both (A also adds "a few" leaves, not
    // counted). Garlic 5–6 cloves (A, taken as 5½) and half of B's 2 tbsp ginger-garlic paste; ginger 1 inch (A) and the
    // other half of the paste (B). Turmeric ¼ tsp twice (A) and ½ tsp (B); chilli powder ½ tsp twice (A) and 2 tsp
    // Kashmiri plus 1 tsp (B); cumin seed ½ tsp (A) and B's share of its masala. B grinds a dhansak masala of 1½ tbsp
    // coriander seed, 1 tsp cumin, 1 tsp peppercorns and whole spices and adds 3 tsp: counted as 3 / 6.5 of each measured
    // seed (the ground volume taken as the seeds', assumed). Only in A, at half: 1 large potato (125 g, Indian Healthy
    // Recipes' medium, × USDA's large-to-medium ratio 369 / 213, 216.5 g, piece size assumed as the tier 1 pilot does) and
    // 2 green chillies. Only in B, at half: its masala's coriander seed and pepper, ½ cup coriander leaves cooked into
    // the dal and 1 tbsp tamarind paste. B also cooks in 2 tbsp ghee beside its 1 tbsp oil: ghee's mean (only B, at
    // half, 10.7 g) is smaller than the oil's, so the ghee goes in the batch (RECIPE-SPEC "two cooking fats"). Salt: both
    // say "to taste", so about 1% of the dish as eaten (salt assumed). Dhansak masala: A adds 1½ tbsp of bought masala to
    // the dal and 1½ tbsp to the chicken (3 tbsp at curry powder's 6.3 g a tbsp, 18.9 g; 31.5 g scaled), only in A, at
    // half, as `dhansak_masala` (above); B's own masala is counted from its seeds. Left out: B's whole spices in its
    // masala (star anise, cardamoms, cloves, cinnamon, bay leaf, nutmeg), no USDA piece weights or under about 1 g; B's
    // coriander-leaf garnish.
    batch: [
      ['chicken', 250], ['chicken_breast', 250], ['tuvar_dal', 42.69], ['masoor_dal', 40], ['moong_dal', 43.23],
      ['chana_dal', 20.83], ['pumpkin', 119.58], ['brinjal', 150.67], ['potato', 180.46], ['methi_leaves', 12.5],
      ['mint', 28.5], ['onion', 283.33], ['tomato', 280], ['garlic', 17.25], ['ginger', 7.5], ['green_chilli', 6.67],
      ['turmeric', 1.88], ['chilli_powder', 3.75], ['cumin', 1.28], ['coriander_powder', 1.44], ['black_pepper', 0.56],
      ['coriander_leaves', 3.33], ['tamarind', 3.13], ['dhansak_masala', 15.75], ['ghee_in_dough', 10.67], ['salt', 24.6],
    ],
    cook: { poultry: 'poultry_braised', veg: 'veg_boiled', leafy: 'greens_boiled' },
    rf: { tomato: 'tomato_boiled', potato: 'potato_boiled' },
    // Oil: 3 tbsp for the dal plus 2 tbsp for the chicken (A, 68 g; 113.3 g scaled, 22.7% of the meat) and 1 tbsp (B,
    // 13.6 g; 11.3 g scaled), mean 62.3 g. Neither names a kind, so sunflower oil (tier 4; assumed). Heavy is ×2
    // (assumed: no published restaurant figure).
    fat: { type: 'sunflower_oil', g: 62.3, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -19,
      water_g: 1169.2,
      how: 'What went in (the meat without bones; the dals at their dry weight), plus the water and the oil, less 19% as eaten: FSANZ AUSNUT weight-change factor for poultry dishes with gravy, chicken curries and traditional South Asian foods. Chicken is the largest part (500 g of meat against 147 g of dry dals), so FSANZ’s −10% for dishes where mature legumes are the major ingredient is not used. The water: 3 cups for the dal and ¼ cup for the chicken in A (780 g; 1300 g scaled) and 3½ cups for the dal, ¼ cup for the chicken and 2–3 tbsp twice for the masala (taken as 2½) in B (975 g; 812.5 g scaled), mean 1056.3 g; plus the dals’ soak water, 77% of their dry weight (113.0 g; Pathan et al. 2023 for chickpeas, other pulses taken as the same, assumed, as RECIPE-SPEC says); 1169.2 g in all.',
    },
    servings: [
      katori(202, 'boneless pieces in a thick dal gravy, about 1.01 g/ml: USDA SR Legacy 172097 canned chili con carne with beans, 242 g a cup, the closest analysed meat stewed with a pulse (as tier 2’s keema matar)'),
      katoriNoBones(181, '200 ml of curry as served at about 1.03 g/ml (assumed, as tier 2’s chicken curry) = 206 g, of which 88% by weight is curry without bones when the whole batch is bone-in curry cut (2455 g cooked ÷ 2788 g with the 333 g of bones that 500 g of meat carries at a 0.60 meat share; bones taken to keep their weight)'),
    ],
    estimated: 'Half the meat is curry cut on the bone (A, 60% meat from USDA refuse for a skinless broiler) and half boneless breast (B). A’s bought dhansak masala is counted as USDA’s curry powder, B’s whole spices not at all, and methi is spinach, USDA having no fenugreek leaves; A’s “½ bunch” of methi is taken at B’s amount. Salt is assumed at 1% of the dish.',
    sources: [
      { cite: 'Sanjeev Kapoor, Chicken dhansak', url: 'https://www.sanjeevkapoor.com/Recipe/Chicken-Dhansak.html' },
      { cite: 'The Yummy Delights, Chicken dhansak', url: 'https://theyummydelights.com/chicken-dhansak-recipe' },
      SR28_CHICKEN,
      FSANZ_CURRY,
      { cite: 'Pathan et al. 2023, Sci Rep, doi:10.1038/s41598-023-33802-y, Table 1: untreated chickpeas take up 77% of their dry weight in a 9-hour soak (other pulses taken as the same, assumed) (as RECIPE-SPEC cites it, not re-read here)' },
    ],
  },
];
