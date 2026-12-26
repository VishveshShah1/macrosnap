// Tier 4, everything else: Hyderabadi salans and Sindhi kadhi (DISHES.md group 39, Curries from across India). Read by
// scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier4/hyd-sindhi.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g a tablespoon, ghee 12.8 g; salt 6 g a teaspoon; turmeric 3.0 g, chilli and coriander powder 1.8 g,
// cumin 2.1 g, mustard seed 2.0 g and fenugreek seed 3.7 g a teaspoon; sesame 9 g a tablespoon; peanuts 146 g a cup;
// an Indian green chilli about 4 g, a garlic clove 3 g, a small Indian brinjal 45.8 g; cups of 240 ml). Other measures
// are USDA's: onion 160 g a cup chopped and 115 g sliced, 110 g a medium onion; desiccated coconut 93 g a cup (USDA's
// shredded desiccated coconut, 168586, as tier 1 weighs it); tamarind pulp 120 g a cup, so 7.5 g a tablespoon and 2.5 g
// a teaspoon; garlic 2.8 g and ginger 2 g a chopped teaspoon; whole black pepper 2.9 g and poppy seed 2.8 g a teaspoon;
// coriander leaves 4 g a quarter cup and 20 g for 9 sprigs; brown sugar (jaggery) 4.6 g a packed teaspoon. Ginger by the
// inch is 6 g an inch (assumed, as tiers 1 and 2 do). "Oil" with no kind is sunflower oil (tier 4, assumed).
//
// Tamarind: tamarind soaked and squeezed, tamarind paste and tamarind pulp are all counted as USDA's raw tamarind pulp
// at the weights above (assumed, as tier 1 does); what is strained off is counted as eaten, a few grams of fibre at most.
// A measure a recipe gives two ways ("⅓ cup sliced onion or 1 medium onion") counts by the first-listed one. One
// exception, named in the dish: Veg Recipes of India's mirchi ka salan offers 10–12 green chillies or 5–6 large ones,
// and the large count is used, since the dish is made with large chillies and the author weighs those elsewhere.
//
// Left out, and named in each dish: hing, curry leaves, garam masala and nigella seed (kalonji; no USDA entry, and under
// about 1 g a batch), caraway seed (shahi jeera, half a teaspoon, no ingredient key) and the whole spices ground into a
// paste where USDA gives no weight for them (a cinnamon stick, two or three cloves, a bay leaf, an optional black
// cardamom), each under about 1 to 2 g a batch.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

const FSANZ_VEG_CURRY = 'FSANZ AUSNUT weight-change factors: vegetable bake, casserole, chilli or curry, baked or stewed, −21%';

export const DISHES = [
  {
    id: 'mirchi-ka-salan',
    name: 'Mirchi ka salan',
    aliases: [
      'mirchi ka saalan', 'mirch ka salan', 'mirchi salan', 'mirchon ka salan', 'hyderabadi mirchi ka salan',
      'hyderabadi mirchi salan', 'biryani salan', 'salan for biryani', 'मिर्ची का सालन', 'मिर्च का सालन', 'مرچ کا سالن',
      'green chilli curry', 'green chili curry', 'chilli pepper curry', 'hyderabadi chilli curry',
    ],
    group: 'Curries from across India',
    processing: 'whole',
    refined_carbs: false,
    // Large, mild green chillies blistered in oil and simmered in a roasted peanut, sesame and coconut gravy soured with
    // tamarind. Per 120 g chillies, Indian Healthy Recipes' batch (A, Swasthi, weighed). Veg Recipes of India (B, Dassana
    // Amit) uses 10–12 green chillies or 5–6 large ones; the dish is made with large chillies, so its large count is
    // used, weighed by the same author's mirchi bajji page (200 g = 8–9 large green chillies, 23.5 g each): 5.5 large,
    // 129.4 g, so B is scaled ×0.9273.
    // Peanuts: 45 g raw, dry-roasted in the pan (A) and ¼ cup roasted (B, USDA dry-roasted, 36.5 g), counted at half each
    // as different foods (as tier 1's bharela ringan does). Sesame 20 g (A, weighed) and 1½ tbsp (B). Desiccated coconut
    // 25 g (A, weighed) and ¼ cup (B). Onion 100 g (A, weighed) and ⅓ cup sliced (B). Ginger 10 g (A) and 1 inch (B).
    // Garlic 13 g (A) and 2–3 cloves (B, taken as 2½). Tamarind 25 g (A, weighed) and 1 tbsp (B). Mustard seed ¾ tsp (A)
    // and ½ tsp (B); cumin seed 1 tsp (A) and ½ tsp (B); turmeric ½ tsp in both; chilli powder 1 tsp (A) and ½ tsp (B).
    // Salt: 1 tsp (A); B salts "as required", so A's is used for both. A alone: 1 tbsp jaggery, at half. Left out: garam
    // masala (1 tsp in A, ½ tsp in B), nigella seed (optional ¼ tsp in A, ½ tsp in B), curry leaves (both), and B's
    // chopped coriander leaves (a garnish).
    batch: [
      ['green_chilli', 120], ['peanuts', 22.5], ['peanuts_roasted', 16.92], ['sesame', 16.26], ['coconut_dry', 23.28],
      ['onion', 67.77], ['ginger', 7.78], ['garlic', 9.98], ['tamarind', 15.98], ['jaggery', 6.9], ['mustard_seed', 1.21],
      ['cumin', 1.54], ['turmeric', 1.45], ['chilli_powder', 1.32], ['salt', 6],
    ],
    // The chillies are blistered in the oil and then simmered in the gravy, which is eaten; the onion is fried and ground
    // into the gravy. A's raw peanuts are dry-roasted.
    cook: { veg: 'veg_boiled', legume: 'nuts_roasted' },
    // The oil fries the onion, blisters the chillies and tempers the gravy, all of it kept in the dish: ¼–½ cup (A, taken
    // as ⅜ cup, 81.6 g) and 5 tbsp (B, 68 g, ×0.9273 = 63.05 g); mean 72.33 g. Neither names a kind, so sunflower oil
    // (tier 4, assumed). Heavy is ×2 (assumed: no published restaurant figure found; A's own upper end, ½ cup "for a layer
    // of oil on top", is 108.8 g).
    fat: { type: 'sunflower_oil', g: 72.33, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -21,
      water_g: 707.45,
      how: 'Everything in the pot, plus the oil and the water, less 21% as eaten (FSANZ AUSNUT weight-change factors: vegetable bake, casserole, chilli or curry, stewed, −21%; that a nut-thickened salan, simmered until thick with oil on top, loses what FSANZ’s stewed vegetable curry does is assumed). Water: A’s 1 cup to blend the paste, ½ cup to soak the tamarind and 2 cups to cook the salan (840 g); B’s ½ cup to grind, ⅓ cup to soak the tamarind and 1½–2 cups (taken as 1¾) to simmer (620 g, ×0.9273 = 574.9 g); mean 707.45 g. Water added only "as needed" is not counted.',
    },
    servings: [
      katori(200, 'a thick nut gravy round whole chillies, about 1.0 g/ml (assumed)'),
      { unit: 'serving', label: '1 serving (a side with biryani)', share: 1 / 4.5, source: 'Indian Healthy Recipes: 4 to 5 servings from 120 g chillies (taken as 4.5)' },
    ],
    estimated: 'The large mild chillies (bhavnagri, bajji mirchi) are counted as USDA’s hot green chilli; USDA’s Hungarian pepper (168578), closer in size and heat, has about a quarter less energy, a small share of this dish. The cooked weight uses FSANZ’s general factor for a stewed vegetable curry.',
    sources: [
      { cite: "Swasthi's Recipes (Indian Healthy Recipes), Mirchi ka salan (biryani salan)", url: 'https://www.indianhealthyrecipes.com/mirchi-ka-salan-recipe-for-biryani/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Hyderabadi mirchi ka salan', url: 'https://www.vegrecipesofindia.com/hyderabadi-mirchi-ka-salan-recipe/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Mirchi bajji: 200 g bajji chillies = 8 to 9 large green chillies (the piece size)', url: 'https://www.vegrecipesofindia.com/mirchi-bajji-recip/' },
      { cite: FSANZ_VEG_CURRY },
    ],
  },

  {
    id: 'bagara-baingan',
    name: 'Bagara baingan',
    aliases: [
      'baghare baingan', 'bagare baingan', 'baghara baingan', 'bagara baigan', 'baghare baigan', 'hyderabadi bagara baingan',
      'hyderabadi baghare baingan', 'बघारे बैंगन', 'बगारा बैंगन', 'بگھارے بینگن', 'hyderabadi eggplant curry',
      'hyderabadi brinjal curry', 'eggplant curry for biryani', 'brinjal curry for biryani',
    ],
    group: 'Curries from across India',
    processing: 'whole',
    refined_carbs: false,
    // Small brinjals cooked in oil until tender, then simmered in a peanut, sesame and coconut gravy with tamarind. Per
    // 250 g brinjal, Veg Recipes of India's batch (A, Dassana Amit, weighed). Spice Up the Curry (B, Kanan Patel) uses 6
    // small brinjals, 274.8 g at 45.8 g each (Indian Healthy Recipes: 6 small weigh 250–300 g; piece size from that
    // page), so B is scaled ×0.9098. Indian Healthy Recipes' own bagara baingan was not used: it pours the frying oil off
    // after the brinjals and keeps 2 tbsp, so the oil left in the dish is not measured.
    // Raw peanuts 2 tbsp in both. Desiccated coconut 2 tbsp in both. Sesame 2 tbsp (A) and 1 tbsp (B). Onion ½ cup
    // chopped (A) and 1 medium (B). Garlic 1 tsp chopped (A) and 2 cloves (B). Ginger 2 tsp chopped (A) and ½ inch (B).
    // Green chillies 2–3 (A, taken as 2½) and 3 small (B). Coriander leaves: 1 tbsp in the paste and 2 tbsp stirred in
    // at the end (A, USDA ¼ cup = 4 g) and 10–12 sprigs in the paste (B, taken as 11; USDA 9 sprigs = 20 g); B's 2–3 tbsp
    // garnish is left out. Tamarind 1 tbsp (A, packed) and 1 tbsp paste (B). Coriander seed 1 tsp in both, plus 1 tsp
    // coriander powder in B. Cumin seed ½ tsp roasted and ½ tsp in the tempering (A) and 1 tsp in the paste and 1 tsp in
    // the tempering (B). Chilli powder 1 tsp in both. Salt: A's 1 tsp with the brinjals (it says "as required" in its
    // list, and the brinjals' soaking brine is drained); B salts to taste, so A's is used for both. A alone, each at
    // half: 1 tsp poppy seed, ½ tsp black peppercorns and ¼ tsp turmeric. Left out: A's cinnamon stick, 2–3 cloves, bay
    // leaf, ½ tsp caraway seed and optional black cardamom (ground into its paste; no USDA weight or no key, a gram or
    // two in all), its optional curry leaves, and the nigella and fenugreek seeds it offers as a choice.
    batch: [
      ['brinjal', 250], ['onion', 90.04], ['garlic', 4.13], ['ginger', 3.36], ['green_chilli', 10.46],
      ['coriander_leaves', 12.62], ['peanuts', 17.43], ['coconut_dry', 11.1], ['sesame', 13.09], ['poppy_seed', 1.4],
      ['coriander_powder', 2.54], ['cumin', 2.96], ['black_pepper', 0.73], ['tamarind', 7.16], ['turmeric', 0.38],
      ['chilli_powder', 1.72], ['salt', 6],
    ],
    // The brinjals are cooked in the oil and then simmered in the gravy, which is eaten; the ground paste (onion and
    // aromatics in it) is fried and simmered. A roasts the peanuts; B grinds them raw and fries the paste.
    cook: { veg: 'veg_boiled', legume: 'nuts_roasted' },
    // Oil, all of it kept in the dish: 2 tbsp for the brinjals and 2 tbsp for the tempering (A, 54.4 g) and 2 tbsp for
    // the brinjals and 1 tbsp for the tempering (B, 40.8 g, ×0.9098 = 37.12 g); mean 45.76 g. Neither names a kind, so
    // sunflower oil (tier 4, assumed). Heavy is ×2 (assumed: no published restaurant figure found; the traditional way
    // deep-fries the brinjals first, which these home recipes don't).
    fat: { type: 'sunflower_oil', g: 45.76, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -21,
      water_g: 386.45,
      how: 'Everything in the pot, plus the oil and the water, less 21% as eaten (FSANZ AUSNUT weight-change factors: vegetable bake, casserole, chilli or curry, stewed, −21%; that a nut-thickened brinjal curry, its paste fried dry and then simmered until oil shows, loses what FSANZ’s stewed vegetable curry does is assumed). Water: A’s ½–⅔ cup to grind (taken as 7⁄12 cup, 140 g) and 1½ cups for the gravy (500 g); B’s ¼ cup to grind and 1 cup for the gravy (300 g, ×0.9098 = 272.9 g); mean 386.45 g. The salted water the brinjals soak in is drained.',
    },
    servings: [
      katori(170, 'brinjal pieces in a thick gravy, about 0.85 g/ml, judged between cooked okra (160 g a cup, 0.68 g/ml, USDA) and a thick gravy (about 1.0 g/ml)'),
      { unit: 'serving', label: '1 serving (a side with biryani)', share: 1 / 4, source: 'Veg Recipes of India: 4 servings from 250 g brinjal' },
    ],
    estimated: 'The cooked weight uses FSANZ’s general factor for a stewed vegetable curry.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Bagara baingan (eggplant curry for biryani)', url: 'https://www.vegrecipesofindia.com/bagara-baingan/' },
      { cite: 'Spice Up the Curry (Kanan Patel), Bagara baingan', url: 'https://www.spiceupthecurry.com/bagara-baingan-recipe/' },
      { cite: 'Indian Healthy Recipes, Bharwa baingan: 250–300 g = 4 medium or 6 small eggplants (the piece size)', url: 'https://www.indianhealthyrecipes.com/eggplant-curry/' },
      { cite: FSANZ_VEG_CURRY },
    ],
  },

  {
    id: 'sindhi-kadhi',
    name: 'Sindhi kadhi',
    aliases: [
      'sindhi kadi', 'sindhi curry', 'sindhi vegetable kadhi', 'sindhi besan curry', 'सिंधी कढ़ी', 'सिंधी करी', 'sindhi gram flour curry',
    ],
    group: 'Curries from across India',
    processing: 'whole',
    refined_carbs: false,
    // Besan roasted golden in oil, whisked into water with tamarind and simmered with vegetables; no yogurt. Per 46 g
    // besan (½ cup at USDA's 92 g a cup), Whisk Affair's batch (A, Neha Mathur); Tarla Dalal (B) uses 4 tbsp, 23 g, so it
    // is scaled ×2.
    // Vegetables: A lists 3 cups of mixed potato, carrot, drumstick, pumpkin, okra and brinjal; its method names pieces
    // (1 small potato, ½ carrot, ½ drumstick, a small piece of pumpkin, 3–4 okra, 1–2 small brinjals), but the pumpkin
    // has no size, so the measured 3 cups are used and taken as ½ cup of each (assumed), weighed by USDA's cups: diced
    // potato 150 g, chopped carrot 128 g, drumstick slices 100 g, pumpkin cubes 116 g, okra 100 g, brinjal cubes 82 g a
    // cup. B: ¼ cup cluster beans (USDA snap beans, 100 g a cup), ½ cup peeled cubed potato and ¼ cup okra. Potato and okra are in both; the rest at half. Tomato: ½ cup grated (A,
    // USDA chopped tomato 180 g a cup, grated assumed alike), at half; B has none.
    // Cumin seed 2 tsp and ½ tsp in the ghee tempering (A) and ½ tsp (B). Fenugreek seed ¼ tsp (A) and ½ tsp (B). Ginger
    // 2 tsp chopped (A) and 1 tsp grated (B). Green chillies 2 tsp chopped in both (USDA ½ cup chopped hot chilli = 75 g,
    // 3.1 g a tsp). Turmeric ½ tsp (A) and ¼ tsp (B). Chilli powder 1 tsp and 1 tsp in the tempering (A) and 2 tsp (B).
    // Tamarind: 2 tsp paste (A) and the 1½ tbsp tamarind B's method squeezes into ¼ cup of water (its list says 1–2 tbsp
    // pulp, the same middle). Salt ½ tsp with the vegetables and 2 tsp (A); B salts to taste, so A's is used for both.
    // A alone, each at half: 1 tsp jaggery and ½ tsp mustard seed. Left out: hing and curry leaves (both), and A's
    // chopped coriander (a garnish).
    batch: [
      ['besan', 46], ['potato', 112.5], ['okra', 50], ['cluster_beans', 25], ['carrot', 32], ['drumstick', 25],
      ['pumpkin', 29], ['brinjal', 20.5], ['tomato', 45], ['cumin', 3.68], ['fenugreek_seed', 2.31], ['ginger', 4],
      ['green_chilli', 9.38], ['turmeric', 1.5], ['chilli_powder', 5.4], ['tamarind', 13.75], ['jaggery', 2.3],
      ['mustard_seed', 0.5], ['salt', 15],
      // A's second fat, 2 tbsp ghee for the final tempering (25.6 g), is the smaller of the two (only A uses it, so it
      // counts at half against the oil's mean of 68 g): it stays in the base, 12.8 g.
      ['ghee_in_dough', 12.8],
    ],
    cook: { veg: 'veg_boiled', flour: 'flour_boiled' },
    rf: { potato: 'potato_boiled', tomato: 'tomato_boiled' },
    // The oil the besan is roasted in: 4 tbsp (A, 54.4 g) and 3 tbsp (B, 40.8 g, ×2 = 81.6 g; 1 tbsp of it first
    // sautés the okra); mean 68 g. Neither names a kind, so sunflower oil (tier 4, assumed). Heavy is ×2 (assumed: no
    // published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 68, heavy_factor: 2 },
    yield: {
      water_g: 1800,
      loss_pct: 10,
      how: 'Everything plus the water, less 10% boiled off (assumed, as tier 1’s Gujarati kadhi: A simmers it covered for 20–25 minutes, B until slightly thick). Water: A’s 6 cups of boiling water and the ½ cup its vegetables pressure cook in, taken as going in with them (assumed; 1560 g); B’s 4 cups and the ¼ cup it soaks the tamarind in (1020 g, ×2 = 2040 g; the water B boils its vegetables in is drained and not counted); mean 1800 g.',
    },
    servings: [
      katori(205, 'a thin kadhi with vegetable pieces, about 1.03 g/ml (assumed, as tier 1’s Gujarati kadhi)'),
      { unit: 'bowl', label: '1 bowl (a sixth of the pot)', share: 1 / 6, source: 'Whisk Affair: 6 servings from ½ cup besan' },
    ],
    estimated: 'Whisk Affair measures its vegetables as 3 cups mixed (its method names pieces, one of them unsized), so the split between them is assumed, and neither recipe weighs them. This pair has less tomato than many Sindhi kadhis (Tarla Dalal adds none).',
    sources: [
      { cite: 'Whisk Affair (Neha Mathur), Sindhi kadhi', url: 'https://www.whiskaffair.com/sindhi-kadhi-recipe/' },
      { cite: 'Tarla Dalal, Sindhi kadhi (Sindhi kadhi chawal)', url: 'https://www.tarladalal.com/sindhi-kadhi-4359r' },
    ],
  },
];
