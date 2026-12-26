// Tier 4, everything else: the coastal and South Indian curries of "Curries from across India" (chicken chettinad,
// Kerala egg roast, Kerala fish curry, Goan fish curry, fish fry). Read by scripts/build-indian-dishes.mjs (check with
// --only scripts/indian-food/tier4/coastal.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g a tablespoon and 4.5 g a teaspoon, sesame and coconut oil included; salt 6 g a teaspoon; turmeric
// 3.0 g, chilli powder 1.8 g, coriander powder 1.8 g, cumin 2.1 g and mustard seed 2.0 g a teaspoon; an Indian green
// chilli about 4 g; a garlic clove 3 g; cups of 240 ml). Any other measure names its USDA food: chopped onion 160 g a
// cup, sliced onion 115 g; chopped or sliced tomato 180 g a cup; shallots 10 g a tbsp chopped (160 g a cup; sliced
// shallots are taken at the chopped weight, assumed); ginger 2 g and garlic 2.8 g a tsp; lemon juice 15.25 g and lime
// juice 15.1 g a tbsp; black pepper 2.3 g a tsp ground, 2.9 g whole; fennel seed 2 g a tsp whole; poppy seed 2.8 g a
// tsp; ground cloves 2.1 g a tsp (taken for whole cloves too, assumed); coriander leaves 1 g a tbsp; grated fresh
// coconut 80 g a cup (USDA shredded raw coconut); tamarind pulp 120 g a cup (7.5 g a tbsp); a sun-dried red chilli 0.5 g
// (USDA 168570); a cashew 1.575 g (USDA SR Legacy 170572: 18 kernels to the ounce). Ginger-garlic paste is half ginger
// and half garlic by volume and ginger "1 inch" is 6 g (both assumed, as tiers 2 and 3 do). Kashmiri and Guntur chilli
// powder count as chilli powder; coriander seed uses the `coriander_powder` key (USDA's coriander seed). Curry leaves,
// hing, kalpasi (stone flower), star anise, bay leaf and garam masala (no USDA entries, about 1 g or less a batch) are
// left out and named in each dish's notes. `shallots` (USDA's shallots, for the small onions of Kerala and Tamil
// cooking) comes from tier4/south-rice.mjs and tier4/sambar-rasam.mjs; `red_chilli_dried` from tier1/sides-1.mjs.
//
// "Oil" with no kind is refined sunflower oil (tier 4; assumed); coconut oil or gingelly (sesame) oil where a recipe
// names it. When the two recipes name different fats, the dish takes the one both allow (RECIPE-SPEC averaging rule 8).
// No restaurant or caterer recipe with measured fat was found for these dishes, so heavy is ×2 (assumed) throughout.
//
// Meat on the bone (RECIPE-SPEC): curry-cut chicken is weighed with the bone, so only the meat counts, at the 0.60 meat
// share tier 2 takes from USDA's SR28 refuse for a whole broiler (NDB 05011, chicken meat only, raw: 32% bone, 12% skin,
// 8% separable fat; skinless curry cut is meat and bone, 48 / (48 + 32)). The cooked weight and the servings are then
// without bones. Fish steaks are the same: only 86% of a steak is eaten (North Carolina Sea Grant's edible yield for
// steaks, a general figure for any large fish, not one for seer); a boneless fillet counts whole. A recipe that weighs
// fish without naming the cut is taken as steaks (assumed: the usual cut of seer for a curry or a fry).

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katoriNoBones = (grams, how) => ({ unit: 'katori', label: '1 katori (200 ml) of bone-in curry, without bones', g: grams, source: `${DGI}; ${how}` });

const BOGNAR = 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03)';
const FSANZ = 'FSANZ AUSNUT weight-change factors';
const SR28_CHICKEN = {
  cite: 'USDA SR28 page reports, Poultry products: NDB 05011 Chicken, broilers or fryers, meat only, raw, refuse 52% (32% bone, 12% skin, 8% separable fat); skinless curry cut taken as 0.60 meat, as tier 2 does',
  url: 'https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg05.pdf',
};
const EGG_SIZE = 'USDA SR Legacy 171287 Egg, whole, raw, fresh: 1 large = 50 g (neither recipe weighs its eggs)';
const STEAK = {
  cite: 'North Carolina Sea Grant, Mariner’s Menu, Market forms of fresh fish and cleaning methods: steaks (cross-sectional slices of large fish) have an edible yield of about 86%; fillets are usually boneless with no waste',
  url: 'https://ncseagrant.ncsu.edu/mariners-menu/market-forms-of-fresh-fish-and-cleaning-methods/',
};
const SHALLOT_PIECE = {
  cite: 'Indian Healthy Recipes (Swasthi), Andhra sambar: 12 to 15 shallots weigh 150 g, so a shallot is taken as 11.1 g',
  url: 'https://www.indianhealthyrecipes.com/andhra-sambar-recipe-how-to-make-south-indian-sambar/',
};
const SEER = 'Seer fish (surmai, neymeen) stands in as USDA’s Spanish mackerel (`fish_seer`, 6.3% fat), a fish of the same genus';

export const DISHES = [
  {
    id: 'chicken-chettinad',
    name: 'Chicken chettinad',
    aliases: [
      'chettinad kozhi kuzhambu', 'kozhi chettinad', 'chettinad kozhi curry', 'chettinadu kozhi kulambu',
      'செட்டிநாடு கோழி குழம்பு', 'செட்டிநாடு சிக்கன்', 'चेट्टिनाड चिकन', 'चिकन चेट्टिनाड', 'murgh chettinad',
      'chettinad chicken', 'chettinad chicken curry', 'chicken chettinad curry', 'chicken chettinadu',
      'chettinad chicken gravy',
    ],
    group: 'Curries from across India',
    processing: 'whole',
    refined_carbs: false,
    // Per 1 kg skinless curry-cut chicken as bought, with bone: 600 g of meat (file header). Indian Healthy Recipes (A)
    // uses ½ kg bone-in chicken, scaled ×2; Whisk Affair (B) 1 kg skinless bone-in pieces, ×1. Both roast whole spices
    // with grated coconut, grind them to a paste and simmer the chicken in it with a shallot-tomato base.
    // Small onions: A's 1 cup of onions or sliced shallots (B names shallots, so shallots, 160 g; 320 g scaled) and B's
    // 1½ cups sliced shallots (240 g), mean 280 g. Tomato: 1½ cups chopped in both (270 g; A 540 g scaled), mean 405 g.
    // Coconut: ¼ cup that A weighs at 35 g (70 g scaled) and 1 cup grated (B, 80 g). The spices, as A weighs them per
    // ½ kg (×2) and B measures them: dried red chillies 4–5 that A weighs at 4 g, and 10–12 (B, taken as 11 at 0.5 g);
    // coriander seed 6 g (A) and 3 tsp (B, 5.4 g); fennel 3 g (A) and 2 tsp (B, 4 g); cumin 2 g (A) and 1 tsp (B);
    // peppercorns 1 g (A) and 2 tsp whole (B, 5.8 g); cardamom 5 pods that A weighs at 1 g, and 3–4 pods (B, taken as
    // 3½ at A's 0.2 g a pod); cinnamon 1 inch in both, which A weighs at 1.5 g. Cloves: B's 1 tsp (2.1 g); A counts 4
    // cloves without a weight, so half of B's (RECIPE-SPEC averaging rule 7). Turmeric ⅛ tsp (A) and ½ tsp (B); chilli
    // powder ¼ tsp (A) and 2 tsp (B). Ginger-garlic paste 1 tbsp in both, half ginger and half garlic; B adds 3–4
    // garlic cloves (taken as 3½). Salt ½ tsp (A) and 2 tsp (B). Only in A, at half: 1 tbsp lemon juice and 8 cashews
    // (12.6 g). Only in B, at half: 2 tbsp lime juice, 2 tsp white poppy seeds, 3–4 green chillies (taken as 3½), 1 tbsp
    // tamarind paste (counted as tamarind pulp) and 2 tbsp coriander leaves. Left out: star anise and kalpasi (both),
    // A's optional bay leaf and its optional curry leaves fried in ghee to pour on top, and curry leaves.
    batch: [
      ['chicken', 600], ['shallots', 280], ['tomato', 405], ['coconut_fresh', 75], ['cashews', 12.6], ['poppy_seed', 2.8],
      ['red_chilli_dried', 6.75], ['coriander_powder', 8.7], ['fennel_seed', 5], ['cumin', 3.05], ['black_pepper', 3.9],
      ['cardamom', 1.35], ['cinnamon', 2.25], ['cloves', 1.05], ['turmeric', 1.13], ['chilli_powder', 2.25],
      ['ginger', 4.5], ['garlic', 11.55], ['green_chilli', 7], ['lemon_juice', 15.25], ['lime_juice', 15.1],
      ['tamarind', 3.75], ['coriander_leaves', 1], ['salt', 9],
    ],
    cook: { poultry: 'poultry_braised', veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: 2–3 tbsp (A, taken as 2½, 34 g; 68 g scaled, 11% of its meat), of which ½ tbsp roasts the coconut, and
    // 6 tbsp gingelly oil (B, 81.6 g, 14%); the mean, 74.8 g. B names gingelly (sesame) oil and A allows it, so sesame
    // oil. Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'sesame_oil', g: 74.8, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -19,
      water_g: 630,
      how: 'What went in (the meat without bones), plus the water (A: ½ cup to grind the paste and ½–1 cup, taken as ¾, to simmer, 600 g scaled; B: 1½ cups to grind, 1 cup to simmer and ¼ cup to rinse the blender, 660 g; mean 630 g) and the oil, less 19% as eaten: FSANZ AUSNUT weight-change factor for poultry dishes with gravy, chicken curries and traditional South Asian foods, as tier 2’s chicken curry.',
    },
    servings: [
      katoriNoBones(168, '200 ml of curry as served at about 1.03 g/ml (assumed: pieces in a gravy that fills the gaps, as tier 2’s chicken curry) = 206 g, of which 81% by weight is curry without bones (1768 g cooked ÷ 2168 g with the 400 g of bones a batch carries; bones assumed to keep their weight)'),
    ],
    estimated: 'The meat is 60% of the curry cut as bought, from USDA’s refuse for a whole broiler less its skin and loose fat; pieces with more bone carry less meat. A katori is taken to hold bones in the batch’s proportion.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Chicken chettinad', url: 'https://www.indianhealthyrecipes.com/chicken-chettinad/' },
      { cite: 'Whisk Affair (Neha Mathur), Chicken chettinad (murgh chettinad)', url: 'https://www.whiskaffair.com/chicken-chettinad/' },
      SR28_CHICKEN,
      { cite: `${FSANZ}: poultry or game stew, casserole or stir fry with gravy or sauce only, dishes including chicken curries and traditional South Asian foods, −19%` },
    ],
  },

  {
    id: 'egg-roast',
    name: 'Egg roast',
    aliases: [
      'mutta roast', 'motta roast', 'nadan mutta roast', 'naadan mutta roast', 'kerala mutta roast', 'മുട്ട റോസ്റ്റ്',
      'एग रोस्ट', 'केरल एग रोस्ट', 'kerala egg roast', 'kerala style egg roast', 'nadan egg roast', 'naadan egg roast',
      'egg roast kerala', 'egg roast kerala style',
    ],
    group: 'Curries from across India',
    processing: 'whole',
    refined_carbs: false,
    // Per 4 eggs (200 g, USDA large). Indian Healthy Recipes (A) uses 4 boiled eggs (×1); My Food Story (B) 5, scaled
    // ×0.8. Both brown sliced onions slowly in the oil, add the spice powders and tomato, cook the masala dry and roll
    // the boiled eggs in it. Onion: 2 cups sliced (A, 230 g) and 1½ cups sliced (B, 172.5 g; 138 g scaled), mean 184 g.
    // Tomato: one medium that A measures as about ⅓ cup (60 g) and ¾ cup chopped (B, 135 g; 108 g scaled), mean 84 g.
    // Ginger: 1 tsp crushed (A, 2 g) and 1½ inches (B, 9 g; 7.2 g scaled). Garlic: 1 tsp crushed (A, 2.8 g) and 10
    // cloves (B, 30 g; 24 g scaled). Chilli powder ¾–1 tsp (A, taken as ⅞) and ½ tsp plus 1½ tbsp Kashmiri (B).
    // Coriander powder 2 tsp (A) and 1 tbsp (B). Black pepper powder ¼–½ tsp (A, taken as ⅜) and ½ tsp (B). Turmeric
    // ¼ tsp, mustard seed ½ tsp and salt ½ tsp in both. Only in A, at half: ½ tsp fennel seed. Only in B, at half: 2
    // dried red chillies and 1 green chilli. Left out: A's 1 tsp garam masala (no USDA entry), B's coriander-leaf
    // garnish (RECIPE-SPEC averaging rule 5) and curry leaves (both).
    batch: [
      ['egg', 200], ['onion', 184], ['tomato', 84], ['ginger', 4.6], ['garlic', 13.4], ['chilli_powder', 4.39],
      ['coriander_powder', 3.96], ['black_pepper', 0.89], ['turmeric', 0.68], ['mustard_seed', 0.9], ['fennel_seed', 0.5],
      ['red_chilli_dried', 0.4], ['green_chilli', 1.6], ['salt', 2.7],
    ],
    cook: { egg: 'egg_hard_cooked', veg: 'veg_fried' },
    rf: { tomato: 'tomato_fried' },
    // Oil: 2 tbsp, preferably coconut oil (A, 27.2 g) and 3 tbsp coconut oil (B, 40.8 g; 32.6 g scaled), mean 29.9 g.
    // Coconut oil, which B names and A prefers. Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'coconut_oil', g: 29.9, heavy_factor: 2 },
    yield: {
      factors: { onion: 0.56, tomato: 0.76 },
      water_g: 30,
      how: 'The onions are browned in the oil before anything else goes in, so they keep 56% of their weight (FSANZ AUSNUT, onion cooked brown, pan fried, −44%); the tomato is cooked down until mushy and keeps 76% (Bognár 2002, fruit vegetables stewed, as RECIPE-SPEC uses for tomato). The eggs go in already boiled and are counted at their raw edible weight: Bognár gives a boiled egg 1.01 with its shell, so boiling barely changes their weight (assumed to hold through the few minutes of roasting). Ginger, garlic, chillies, spices and salt keep their weight (assumed). The water both recipes add to the masala is cooked off (A says until it evaporates): A’s ¼ cup, with B’s unmeasured splash at half (30 g), is within those factors.',
    },
    servings: [
      { unit: 'egg', label: '1 egg with its masala', share: 1 / 4, source: 'Indian Healthy Recipes: 4 eggs serve 4' },
      { unit: 'serving', label: '1 serving (1¼ eggs with masala)', share: 1.25 / 4, source: 'My Food Story: 5 eggs serve 4' },
    ],
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Egg roast (Kerala egg roast)', url: 'https://www.indianhealthyrecipes.com/egg-roast-recipe/' },
      { cite: 'My Food Story (Richa Gupta), Kerala egg roast (mutta roast)', url: 'https://myfoodstory.com/kerala-egg-roast/' },
      { cite: EGG_SIZE },
      { cite: `${FSANZ}: onion (cooked brown), pan fried, −44%` },
      { cite: `${BOGNAR}: fruit vegetables stewed, 0.76; egg, boiled: yield 1.01 with waste (in the shell), 0.90 for the edible part` },
    ],
  },

  {
    id: 'kerala-fish-curry',
    name: 'Kerala fish curry',
    aliases: [
      'meen curry', 'nadan meen curry', 'naadan meen curry', 'kerala meen curry', 'kottayam meen curry',
      'kudampuli meen curry', 'മീൻ കറി', 'നാടൻ മീൻ കറി', 'केरल फिश करी', 'केरल मछली करी', 'kerala style fish curry',
      'kottayam fish curry', 'kottayam style fish curry', 'kudampuli fish curry', 'kerala seer fish curry',
    ],
    group: 'Curries from across India',
    processing: 'whole',
    refined_carbs: false,
    // Per 660 g seer steaks as bought: 567.6 g of flesh at 86% (file header). Indian Healthy Recipes (A) asks for
    // ½–¾ kg of fish cut into 1-inch steaks and weighs its own 6 steaks at 660 g, ×1; Whisk Affair (B) uses 600 g of
    // seer fish (cut not given, taken as steaks), ×1.1. Both cook shallots, ginger and garlic in coconut oil, fry the
    // spice powders, and simmer the fish with kudampuli; A adds canned coconut milk, B cooks it in water.
    // Shallots: 110 g (A, weighed) plus 2–3 tbsp sliced to temper (taken as 2½, 25 g), and 15–20 (B, taken as 17½ at
    // 11.1 g each, 194.3 g; 213.7 g scaled), mean 174.3 g. Ginger: 15 g (A, weighed) and 2 tsp grated (B, 4 g).
    // Garlic: 15 g (A, weighed) and 2 tbsp chopped (B, 16.8 g). Green chillies 2 (A) and 1–2 (B, taken as 1½).
    // Turmeric ½ tsp in both. Kashmiri chilli powder 2–2½ tbsp (A, taken as 2¼) and 2 tbsp (B). Coriander powder
    // 1½ tbsp (A) and 1 tbsp (B). Fenugreek powder ½ tsp (A) and ⅛ tsp (B), at USDA's 3.7 g a tsp. Mustard seed ¼ tsp
    // (A) and ½ tsp (B). Salt 1–1½ tsp (A, taken as 1¼); B salts to taste, so A's for both. Only in A, at half: ½ cup
    // crushed tomato (90 g), 2 dried red chillies and its 270 ml can of coconut milk (canned, so thick `coconut_milk`,
    // 270 g). Only in B, at half: ¼ tsp black pepper powder. Left out: kudampuli (Malabar tamarind, Garcinia gummi-gutta;
    // 3 pieces in A, 2–3 in B, neither weighs them and USDA has no entry; a few grams of dried rind, assumed) and curry
    // leaves (both).
    batch: [
      ['fish_seer', 567.6], ['shallots', 174.3], ['tomato', 45], ['coconut_milk', 135], ['ginger', 9.7],
      ['garlic', 16.74], ['green_chilli', 7.3], ['turmeric', 1.58], ['chilli_powder', 12.02], ['coriander_powder', 7.02],
      ['fenugreek_seed', 1.18], ['black_pepper', 0.32], ['mustard_seed', 0.8], ['red_chilli_dried', 0.5], ['salt', 7.5],
    ],
    cook: { fish: 'fish_fatty_simmered', veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // Coconut oil: 2 tbsp to cook the base and 2 tbsp to temper (A, 54.4 g, 8% of its fish as bought) and 3 tbsp (B,
    // 40.8 g; 44.9 g scaled), mean 49.6 g. Both name coconut oil (A allows any). Heavy is ×2 (assumed: no published
    // restaurant figure).
    fat: { type: 'coconut_oil', g: 49.64, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -17,
      water_g: 384,
      how: 'What went in (the fish without bones), plus the water (A: ¾ cup with the coconut milk and the ¼ cup the kudampuli soaks in, 240 g; B: 2 cups, 528 g scaled; mean 384 g) and the oil, less 17% as eaten: FSANZ AUSNUT weight-change factor for mixed dishes with crustacea, molluscs or other seafood as the major ingredient, including seafood curries with sauce, as tier 4’s machher jhol. FSANZ’s fish fillets steamed, boiled or poached (−16%) is close; its cod fillet with sauce, stewed (−33%) matches Bognár’s factor for the fish part of that dish (0.67) and is not used for the whole curry.',
    },
    servings: [
      katoriNoBones(191, 'a curry with pieces at about 1.03 g/ml (assumed, as tier 2 takes its curries with pieces) = 206 g, of which 93% by weight is curry without bones (1179 g cooked ÷ 1271 g with the 92.4 g of bone a batch carries; taken to keep its weight)'),
      { unit: 'piece', label: '1 steak of fish with its curry, without the bone', share: 1 / 6, source: 'Indian Healthy Recipes: 6 steaks weigh about 660 g (this batch)' },
    ],
    estimated: `${SEER}. Only 86% of each steak counts as flesh (a general figure for steaks); B’s fish is taken as steaks. The kudampuli is left out. Half the coconut milk comes from A alone, so a version with all of A’s can is richer.`,
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Kerala meen (fish) curry', url: 'https://www.indianhealthyrecipes.com/kerala-meen-fish-curry/' },
      { cite: 'Whisk Affair (Neha Mathur), Kerala fish curry (nadan meen curry, Kottayam style)', url: 'https://www.whiskaffair.com/kerala-fish-curry-recipe/' },
      STEAK,
      SHALLOT_PIECE,
      { cite: `${FSANZ}: mixed dishes with crustacea, molluscs or other seafood products as the major ingredient, includes seafood stir-fries and curries with sauce, fried or baked, −17%; fish fillets, steamed, boiled or poached, −16%; cod fillet with sauce, stewed, −33%` },
    ],
  },

  {
    id: 'goan-fish-curry',
    name: 'Goan fish curry',
    aliases: [
      'goan fish curry with coconut', 'goa fish curry', 'goan style fish curry',
      'goan surmai curry', 'goan kingfish curry', 'goan coconut fish curry', 'गोवन फिश करी', 'गोअन फिश करी',
      'गोवा फिश करी',
    ],
    group: 'Curries from across India',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g of fish flesh. Whisk Affair (A) uses 500 g of boneless surmai (seer) in 1-inch pieces, ×1; Kannamma
    // Cooks (B) 500 g of fish steaks (rawas, Indian threadfin), 430 g of flesh at 86% (file header), ×1.163. Both grind
    // coconut with dried red chillies, coriander seed and garlic, cook it down with onion and simmer the fish in it
    // with tamarind; A also adds coconut milk, tomato and whole spices, and fries its fish lightly first.
    // Grated fresh coconut: 1 cup (A, 80 g) and ½ cup (B, 40 g; 46.5 g scaled). Garlic: 5–6 cloves (A, taken as 5½)
    // and 5 (B). Kashmiri or byadagi dried chillies: 8–10 (A, taken as 9) and 7 (B), at 0.5 g. Coriander seed: 2 tbsp
    // whole (A, at USDA's 5 g a tbsp) and 1 tsp (B, 1.8 g). Onion: ½ cup chopped (A, 80 g) and 1 onion, sliced, that
    // B measures as ½ cup (57.5 g). Turmeric ½ tsp in both. Salt: ½ tsp to marinate plus 2 tsp (A, 15 g) and ½ tsp
    // on the fish plus ½ tsp (B, 6 g). Tamarind: 2 tsp paste (A, counted as tamarind pulp, 5 g); B's "half a lime size"
    // ball is not measured, so half of A's (RECIPE-SPEC averaging rule 7). Only in A, at half: 1 tbsp lime juice, 2 tsp
    // cumin seed, 1 tsp whole peppercorns, 1 tsp cloves, 1 inch of cinnamon (1.5 g, as Indian Healthy Recipes weighs
    // it for chettinad), 2–3 green chillies (taken as 2½), ½ cup chopped tomato (90 g), 2 tsp Kashmiri chilli powder
    // and 1 cup of tetra-pack coconut milk (counted as thick `coconut_milk`, 240 g, like canned; assumed). Left out:
    // B's 4 teppal berries (tirphal, Sichuan-pepper kin) and 3 pieces of kodampuli (Malabar tamarind), neither weighed
    // and neither in USDA (a few grams, assumed); A's coriander-leaf garnish.
    batch: [
      ['fish_seer', 500], ['coconut_fresh', 63.26], ['coconut_milk', 120], ['onion', 73.43], ['tomato', 45],
      ['garlic', 16.97], ['red_chilli_dried', 4.29], ['coriander_powder', 6.05], ['turmeric', 1.62], ['cumin', 2.1],
      ['black_pepper', 1.45], ['cloves', 1.05], ['cinnamon', 0.75], ['green_chilli', 5], ['chilli_powder', 1.8],
      ['lime_juice', 7.55], ['tamarind', 2.5], ['salt', 10.99],
    ],
    cook: { fish: 'fish_fatty_simmered', veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: 3 tbsp (A, 40.8 g, 8% of its fish), in which it fries the fish 2–3 minutes a side and then makes the curry,
    // and 2 tbsp coconut oil (B, 27.2 g; 31.6 g scaled), mean 36.2 g. B names coconut oil and A's "oil" allows it
    // (RECIPE-SPEC averaging rule 8), so coconut oil. Heavy is ×2 (assumed: no published restaurant figure). The fish
    // spends far longer simmering than frying, so its retention class is simmered.
    fat: { type: 'coconut_oil', g: 36.2, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -17,
      water_g: 938.4,
      how: 'What went in (the fish without bones), plus the water (A: ¾ cup to grind the masala, 1 cup with the paste and 2 cups with the coconut milk, 900 g; B: ½ cup to grind, 1 cup to rinse the jar, 1 cup to soak the tamarind and 1 cup more, 840 g, 976.7 g scaled; mean 938.4 g) and the oil, less 17% as eaten: FSANZ AUSNUT weight-change factor for mixed dishes with crustacea, molluscs or other seafood as the major ingredient, including seafood curries with sauce, fried (A fries its fish before the curry), as tier 4’s machher jhol. FSANZ’s cod fillet with sauce, stewed (−33%) matches Bognár’s factor for the fish part of that dish and is not used for the whole curry.',
    },
    servings: [
      { unit: 'katori', label: '1 katori (200 ml)', g: 206, source: `${DGI}; a thin curry with pieces at about 1.03 g/ml (assumed, as tier 2 takes its curries with pieces). A’s fish is boneless and B’s steak bones are left on the plate, so a katori is counted without bones` },
      { unit: 'serving', label: '1 serving (a quarter of the pot)', share: 1 / 4, source: 'Whisk Affair: 500 g of boneless fish serves 4' },
    ],
    estimated: `${SEER}; B’s rawas (Indian threadfin) is counted as seer too. B’s steaks are taken to be 86% flesh. Teppal and kodampuli are left out. A large share of the coconut milk and whole spices comes from A alone, at half.`,
    sources: [
      { cite: 'Whisk Affair (Neha Mathur), Goan fish curry', url: 'https://www.whiskaffair.com/goan-fish-curry-recipe/' },
      { cite: 'Kannamma Cooks (Suguna Vinodh), Goan fish curry', url: 'https://www.kannammacooks.com/goan-fish-curry/' },
      STEAK,
      { cite: `${FSANZ}: mixed dishes with crustacea, molluscs or other seafood products as the major ingredient, includes seafood stir-fries and curries with sauce, fried or baked, −17%; cod fillet with sauce, stewed, −33%` },
    ],
  },

  {
    id: 'fish-fry',
    name: 'Fish fry',
    aliases: [
      'meen varuval', 'meen varuthathu', 'meen fry', 'vanjaram meen fry', 'vanjaram fry', 'மீன் வறுவல்', 'വറുത്ത മീൻ',
      'मछली फ्राई', 'फिश फ्राई', 'machli fry', 'machhi fry', 'tawa fish fry', 'fish tawa fry', 'masala fish fry',
      'south indian fish fry', 'kerala fish fry', 'seer fish fry', 'surmai fry', 'surmai tawa fry', 'pan fried fish masala',
    ],
    group: 'Curries from across India',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g of fish flesh. Indian Healthy Recipes (A) uses ½ kg of fish fillets (any firm fish; boneless, so all
    // flesh), ×1; Yummy Tummy (B) 500 g of seer fish cut into slices, taken as steaks (430 g of flesh at 86%, file
    // header), ×1.163. Both rub the fish with a spice paste and fry it on a tawa or flat pan; A adds a second coat of
    // rice flour and besan, B marinates in vinegar. Turmeric ¼ tsp (A) and 1 tsp (B). Chilli powder ½ tsp plus ¼–½ tsp
    // in the coating (A, taken as ⅞ tsp) and 2 tbsp Kashmiri (B). Coriander powder ½ tsp (A, optional but part of the
    // dish) and 1 tbsp (B). Salt: A salts "as needed", so B's 2 tsp for both (RECIPE-SPEC averaging rule 3). Only in A,
    // at half: 1 tbsp ginger-garlic paste, 1½ tbsp rice flour (USDA 158 g a cup) and 1½ tbsp besan (92 g a cup). Only
    // in B, at half: 3 tbsp vinegar (USDA distilled, 14.9 g a tbsp). Left out: garam masala (¾ tsp in A, 1 tsp in B; no
    // USDA entry), A's lemon juice "as needed" (B uses vinegar and no lemon, so there is no amount to take) and curry
    // leaves (both).
    batch: [
      ['fish_seer', 500], ['rice_flour', 7.41], ['besan', 4.31], ['vinegar', 25.99], ['ginger', 1.5], ['garlic', 2.1],
      ['turmeric', 2.12], ['chilli_powder', 7.07], ['coriander_powder', 3.59], ['salt', 13.95],
    ],
    cook: { fish: 'fish_fatty_fried', veg: 'veg_fried', flour: 'flour_sauteed' },
    // Coconut oil per 500 g of flesh: 2 tbsp spread on the tawa (A, 27.2 g, 5% of the fish) and 2 tbsp in the marinade
    // plus ½ cup to pan-fry in (B, 136 g; 158.1 g scaled, 32%), mean 92.7 g. B names coconut oil and A's "oil" allows it
    // (RECIPE-SPEC averaging rule 8). RECIPE-SPEC counts a shallow fry's oil as measured, so all of B's ½ cup counts,
    // though some is left in the pan. Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'coconut_oil', g: 92.67, heavy_factor: 2 },
    yield: {
      base_g: 443.4,
      water_g: 8.72,
      how: 'The fish keeps 80% of its raw weight, without the frying fat: Bognár 2002, fish fillet (cod, red fish, pollack), fried, 0.80 ± 0.02 (n = 10); its breaded fillet, pan fried, is 0.78, close for A’s light flour coat. 400 g of fish, plus the flours, ginger, garlic, spices and salt at their raw weight (42.0 g, assumed to keep it), plus the vinegar’s solids (5.2% of 26.0 g, 1.4 g): its water and B’s tablespoon of water to make the paste (8.7 g at half) are taken to cook off (assumed). Given as base_g so the oil is not counted in the weight that changes. FSANZ’s fin fish, fried (−30%) is as eaten and not used.',
    },
    servings: [
      { unit: 'serving', label: '1 serving (125 g of seer steak as bought)', share: 0.215, source: 'Yummy Tummy: 500 g of seer steaks serves 4, so 107.5 g of flesh each at 86% (share 107.5 / 500)' },
    ],
    estimated: `${SEER}; A’s fish is any firm fish and is counted as seer. B’s slices are taken to be steaks, 86% flesh. Normal counts all the oil both recipes measure, including B’s ½ cup to pan-fry in, so it is likely high: 23% fat as eaten at normal and 16% at light, where USDA’s analysed breaded fried fish carry 12.7–13.8% (croaker 171957, catfish 174187, shark 175143), so light may be nearer what a piece carries.`,
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Fish fry (pan fried crispy fish)', url: 'https://www.indianhealthyrecipes.com/fish-fry-recipe/' },
      { cite: 'Yummy Tummy Aarthi (Aarthi), Vanjaram meen fry (seer fish fry)', url: 'https://www.yummytummyaarthi.com/seer-fish-fry-recipe-fried-king-fish/' },
      STEAK,
      { cite: `${BOGNAR}: fish, fillet (cod, red fish, pollack), fried, 0.80 ± 0.02 (n = 10); fish fillet, breaded, pan fried, 0.78` },
    ],
  },
];
