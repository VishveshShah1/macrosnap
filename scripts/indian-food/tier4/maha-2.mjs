// Tier 4, everything else: Maharashtrian, part 2 (pithla, bharli vangi, masale bhaat, kothimbir vadi, Kolhapuri
// chicken). Read by scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier4/maha-2.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g a tablespoon and 4.5 g a teaspoon; ghee 12.8 g and 4.3 g; salt 6 g a teaspoon; besan 92 g a cup;
// turmeric 3.0 g, chilli powder 1.8 g, coriander powder 1.8 g, cumin 2.1 g and mustard seed 2.0 g a teaspoon; sugar
// 4.2 g a teaspoon; peanuts 146 g a cup; sesame 9 g a tablespoon; onion 110 g medium, 150 g large; an Indian green
// chilli about 4 g; a garlic clove 3 g; a small Indian brinjal 45.8 g; a medium potato 125 g; cups of 240 ml). Other
// USDA SR Legacy measures used: chopped onion 160 g a cup, sliced 115 g; chopped tomato 180 g a cup, a small tomato
// 91 g and a medium one 123 g; chopped cauliflower 107 g a cup; a small carrot 50 g; a small green capsicum 74 g and
// a medium one 119 g; a small potato 92 g; raw peas 145 g a cup; coriander leaves 4 g per ¼ cup (1 g a tbsp); ginger
// 2 g and garlic 2.8 g a tsp, so 6 g and 8.4 g a tbsp; chopped green chilli 75 g per ½ cup (3.1 g a tsp); coriander
// seed 5 g a tbsp; cumin seed 6 g a tbsp; poppy seed 2.8 g a tsp, 8.8 g a tbsp; rice flour 158 g a cup; grated fresh
// coconut 80 g a cup (5 g a tbsp); desiccated coconut 93 g a cup (USDA 168586 shredded, as tier 1 weighs desiccated
// and dry coconut); cashews 8.6 g a tbsp (170571) or 1.5 g a nut (USDA FNDDS 2707494, as tier 4's south-rice.mjs);
// lemon juice 244 g a cup (5.1 g a tsp); a sun-dried red chilli 0.5 g (168570); medium-grain rice 195 g a cup
// (169760). Ginger-garlic paste is half ginger and half garlic by volume, and ginger "1 inch" is 6 g (both assumed, as
// tiers 1 and 2 do). Water is never an ingredient: it only changes the cooked weight (`yield`).
//
// "Oil" with no kind is refined sunflower oil (tier 4; assumed). When the two recipes name different fats, the dish
// takes the one RECIPE-SPEC's averaging rule 8 gives and says which. Goda masala (kala masala), garam masala, stone
// flower and kasuri methi have no USDA entry and are left out, as tiers 2 and 3 leave garam masala and chole masala
// out; whole spices under about 1 g a batch, or with no USDA piece weight (cloves, cardamom pods, cinnamon stick,
// star anise, mace, bay leaf, a few peppercorns), hing and curry leaves are left out too. Each dish names what it
// leaves out. No restaurant or caterer figure was searched for, so heavy is ×2 (assumed) throughout.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

const BOGNAR = 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03)';

export const DISHES = [
  {
    id: 'pithla',
    name: 'Pithla',
    aliases: [
      'pitla', 'pithle', 'pithala', 'pitle', 'besan pithla', 'pithla bhaji', 'pitla bhaji', 'maharashtrian pithla',
      'kanda pithla', 'patal pithla', 'पिठलं', 'पिठला', 'पिठले', 'बेसन पिठला',
    ],
    group: 'Maharashtrian',
    processing: 'whole',
    refined_carbs: false,
    // Both recipes make pithla, the soft, pourable besan dish (zunka is the dry one, cooked down with far less water;
    // it is not this batch). Per 1 cup besan (92 g, USDA). Hebbar's Kitchen (A) uses ½ cup, scaled ×2; Madhura's
    // Recipe (B) 1 cup, ×1. A: ¾ tsp turmeric (½ in the batter, ¼ in the tempering), ¼ tsp chilli powder, 1 tsp
    // mustard seed, ½ tsp cumin, 3 green chillies, 1 tbsp grated ginger-garlic, ½ onion (55 g), 1 tsp salt and 2 tbsp
    // coriander leaves. B: 6 green chillies, 4 garlic cloves, 1 onion (110 g), 1 tsp each of mustard and cumin seed. B
    // gives no amount of salt, so A's is used for both; B uses turmeric and coriander leaves without an amount, so each
    // counts at half of A's (RECIPE-SPEC averaging rule 7). Only in A, at half: chilli powder and ginger. Left out: hing
    // and curry leaves (A).
    batch: [
      ['besan', 92], ['onion', 110], ['green_chilli', 24], ['garlic', 10.2], ['ginger', 3], ['turmeric', 3.38],
      ['chilli_powder', 0.45], ['mustard_seed', 3], ['cumin', 2.1], ['coriander_leaves', 3], ['salt', 12],
    ],
    cook: { flour: 'flour_boiled', veg: 'veg_boiled' },
    // Oil, the tempering: 2 tbsp for ½ cup besan (A, 27.2 g; 54.4 g per cup) and 3 tsp for 1 cup (B, 13.5 g); the mean,
    // 34.0 g. Neither names a kind, so sunflower oil (tier 4; assumed). Heavy is ×2 (assumed).
    fat: { type: 'sunflower_oil', g: 34.0, heavy_factor: 2 },
    yield: {
      water_g: 1080,
      loss_pct: 12,
      how: 'Everything plus the water, less 12% boiled off: Bognár 2002 gives semolina pudding, a flour stirred into hot liquid and cooked until it thickens, a yield of 0.88 of what went in, the closest analysed dish to besan cooked thick in water (FSANZ gives cornmeal polenta, simmered, −5%). The water: A lists 3 cups but its steps pour in ½ cup for the batter and 2 cups more, so the 2½ cups the method uses are counted (600 g; 1200 g per cup of besan); B 4 cups (960 g); mean 1080 g.',
    },
    servings: [
      katori(203, 'a thick besan porridge, about 1.01 g/ml as USDA cooked farina (SR Legacy 171659, 240 g a cup)'),
      { unit: 'serving', label: '1 serving', share: 1 / 8, source: "Hebbar's Kitchen: 4 servings from ½ cup besan" },
    ],
    estimated: 'The cooked weight is the recipes’ own water less a published loss for a cereal pudding: pithla cooked down thicker (or zunka, the dry version) has more energy per 100 g. Besan is USDA chickpea flour.',
    sources: [
      { cite: "Hebbar's Kitchen, Pithla recipe (Maharashtrian pitla bhaji)", url: 'https://hebbarskitchen.com/pithla-recipe-maharashtrian-pitla-bhaji/' },
      { cite: "Madhura's Recipe, Maharashtrian pithla", url: 'https://madhurasrecipe.com/veg/maharashtrian-pithla' },
      { cite: `${BOGNAR}: semolina pudding, stewed, yield 0.88` },
      { cite: 'FSANZ AUSNUT weight-change factors: cornmeal (polenta), prepared, simmered, −5%' },
      { cite: 'USDA SR Legacy 171659 Cereals, farina, cooked with water: 1 cup = 240 g (the katori’s density)' },
    ],
  },

  {
    id: 'bharli-vangi',
    name: 'Bharli vangi',
    aliases: [
      'bharli wangi', 'bharleli vangi', 'bharli vangi bhaji', 'bharli vangi masala', 'masala vangi', 'bharli vangyachi bhaji',
      'भरली वांगी', 'भरलेली वांगी', 'भरली वांग्याची भाजी', 'maharashtrian stuffed brinjal', 'maharashtrian stuffed eggplant',
      'maharashtrian bharwa baingan', 'stuffed brinjal in peanut coconut gravy',
    ],
    group: 'Maharashtrian',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g small brinjals. Veg Recipes of India (A) weighs 250 g, scaled ×2; Hebbar's Kitchen (B) uses 9 small,
    // each counted at 45.8 g (RECIPE-SPEC's small Indian brinjal; piece size assumed), 412 g, scaled ×1.213. Both dry-
    // roast ¼ cup peanuts (dry-roasted peanuts, USDA 146 g a cup), sesame and dried coconut for the stuffing and grind
    // it with no oil. Coconut: ½ cup desiccated (A) and 3 tbsp dry coconut (B), both at 93 g a cup. Sesame 1 tbsp (A)
    // and 2 tbsp (B). Garlic 5–6 cloves (A, taken as 5.5) and 3 (B); ginger 1 inch in both. Onion: ¼ cup ground into the
    // paste and ¼ cup in the gravy (A, 80 g at 160 g a cup) and 1 onion (B, 110 g). Tomato ½ cup chopped (A, 90 g) and 1
    // (B, 123 g). Turmeric ½ tsp (A) and ¼ + ¼ tsp (B); chilli powder ½ tsp Kashmiri (A) and 1 + ½ tsp (B); cumin ½ tsp
    // ground (A, at the seed's 2.1 g a tsp) and 1 tsp in the stuffing plus 1 tsp in the tempering (B). Coriander leaves
    // 2–3 tbsp (A, 2.5 g) and 3 + 2 tbsp (B). Only in A, at half: ½ tsp coriander powder. Only in B, at half: 1 tsp
    // mustard seed and ½ tsp jaggery (USDA brown sugar 4.6 g a tsp). Salt: A says "as required", so B's ½ + ½ tsp is
    // used for both. Left out: goda masala (2 tsp, A; 1 tbsp, B; no USDA entry), B's small piece of tamarind (no
    // amount, and only in B) and hing (both).
    batch: [
      ['brinjal', 500], ['peanuts_roasted', 58.6], ['coconut_dry', 57.1], ['sesame', 19.9], ['onion', 146.7],
      ['tomato', 164.6], ['garlic', 22.0], ['ginger', 9.64], ['turmeric', 2.41], ['chilli_powder', 2.54],
      ['coriander_powder', 0.9], ['cumin', 3.6], ['mustard_seed', 1.21], ['jaggery', 1.4], ['coriander_leaves', 5.54],
      ['salt', 7.28],
    ],
    cook: { veg: 'veg_boiled' }, // the stuffed brinjals and the masala simmer covered in water that stays in the gravy
    rf: { tomato: 'tomato_boiled' },
    // Oil: 3–4 tbsp (A, 47.6 g at the middle; 95.2 g per 500 g, 19% of its brinjal) and 2 tbsp (B, 27.2 g; 33.0 g per
    // 500 g); the mean, 64.1 g. A names peanut oil (sunflower allowed) and B says only oil, so groundnut oil, the fat a
    // recipe names (RECIPE-SPEC averaging rule 8). Heavy is ×2 (assumed).
    fat: { type: 'groundnut_oil', g: 64.1, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -21,
      water_g: 453.1,
      how: 'What went in, plus the water and the oil, less 21% as eaten: FSANZ AUSNUT weight-change factor for a vegetable curry, stewed (as tier 2’s anda curry uses for its gravy). Both simmer the stuffed brinjals covered in a gravy for 10–22 minutes. The water: A’s 4–5 tbsp to grind the paste (taken as 4½, 67.5 g) and 1 cup in the pot, 615 g per 500 g brinjal; B’s 1 cup, 291 g per 500 g; mean 453 g.',
    },
    servings: [
      katori(200, 'about 1.0 g/ml, judged: whole stuffed brinjals in a thick gravy that fills the gaps (tier 2 takes its curries with pieces at 1.03 g/ml)'),
      { unit: 'piece', label: '1 stuffed brinjal with its gravy', share: 45.8 / 500, source: "Hebbar's Kitchen: 9 small brinjals for 4, each counted at 45.8 g of the 500 g batch" },
    ],
    estimated: 'Goda masala (2 tsp to 1 tbsp a batch) is not counted: USDA has no entry. Neither recipe gives a brinjal count and weight together, so the piece size is RECIPE-SPEC’s small Indian brinjal.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Bharli vangi (stuffed brinjal)', url: 'https://www.vegrecipesofindia.com/bharli-vangi-recipe-bharli-vangi/' },
      { cite: "Hebbar's Kitchen, Bharli vangi recipe (masala vangi)", url: 'https://hebbarskitchen.com/bharli-vangi-recipe-masala-vangi-bharli/' },
      { cite: 'Indian Healthy Recipes, Eggplant curry: 250–300 g = 4 medium or 6 small eggplants (the piece size)', url: 'https://www.indianhealthyrecipes.com/eggplant-curry/' },
      { cite: 'FSANZ AUSNUT weight-change factors: vegetable bake, casserole, chilli or curry, baked or stewed, −21%' },
    ],
  },

  {
    id: 'masale-bhaat',
    name: 'Masale bhaat',
    aliases: [
      'masale bhat', 'masala bhaat', 'masala bhat', 'masale bhath', 'maharashtrian masale bhat', 'maharashtrian masala bhat',
      'maharashtrian masala rice', 'goda masala rice', 'masale bhat with vegetables', 'मसाले भात', 'मसालेभात', 'मसाला भात',
    ],
    group: 'Maharashtrian',
    processing: 'whole',
    refined_carbs: true,
    // Per 1 cup of raw rice: both recipes use 1 cup, so neither is scaled. Veg Recipes of India (A) uses "regular
    // rice" and Hebbar's Kitchen (B) sona masuri, both short- or medium-grain, each counted at USDA's level cup of
    // medium-grain rice, 195 g (169760; A says 1 cup, not heaped). A: 1 cup chopped cauliflower (107 g), 1 small carrot
    // (50 g), 2 small brinjals (45.8 g each), 1 small-to-medium capsicum (96.5 g, between USDA's small and medium), 1
    // small potato (92 g; marked optional, but part of the dish), 1 small-to-medium tomato (107 g), ½ tsp Kashmiri
    // chilli powder, 1 tsp mustard seed. B: ½ onion (55 g), 2 green chillies, 1 inch ginger, ½ tsp turmeric, 1 tsp
    // chilli powder, 1 tsp each of mustard and cumin seed, 10 tindora, ½ potato (62.5 g), 3 tbsp peas (27.2 g), 1
    // brinjal (45.8 g), ½ tsp jaggery, 1 tsp salt. Each vegetable only one recipe uses counts at half. Tindora: no page
    // weighs one, so each is counted at 12 g (assumed). Both finish with cashews and grated coconut: A's 15–20 cashews
    // roasted on top (17.5 at 1.5 g a nut) and B's 2 tbsp chopped cashews fried in the tempering (8.6 g a tbsp), counted
    // as raw cashews roasted; coconut 1 tbsp (A) and 2 tbsp (B), fresh; coriander leaves 1 tbsp (A) and 2 tbsp (B). A
    // lists these under "garnish", but B puts the same things in the dish, so they count as part of it (RECIPE-SPEC
    // averaging rule 5). Salt: A says "as required", so B's 1 tsp is used for both. Left out: goda masala (3–4 tsp, A;
    // 1 tbsp, B) and B's 1 tsp garam masala (no USDA entries), B's bay leaf, cinnamon, cardamom and cloves, A's bay
    // leaf or curry leaves, hing (both).
    batch: [
      ['rice_cooked', 195], ['cauliflower', 53.5], ['carrot', 25], ['brinjal', 68.7], ['bell_pepper', 48.25],
      ['potato', 77.25, 'potato_boiled'], ['tomato', 53.5], ['ivy_gourd', 60], ['peas', 13.6], ['onion', 27.5],
      ['green_chilli', 4], ['ginger', 3], ['turmeric', 0.75], ['chilli_powder', 1.35], ['mustard_seed', 2],
      ['cumin', 1.05], ['cashews', 21.7, 'nuts_roasted'], ['coconut_fresh', 7.5], ['coriander_leaves', 1.5],
      ['jaggery', 1.15], ['salt', 6],
      // Ghee, the second fat: 1 tsp sprinkled on the cooked rice (A, 4.3 g) and 2 tbsp simmered with it (B, 25.6 g),
      // mean 14.95 g. Smaller than the oil's mean (27.2 g), so it stays in the base (RECIPE-SPEC "two cooking fats").
      ['ghee_in_dough', 14.95],
    ],
    cook: { veg: 'veg_boiled' }, // the vegetables are sautéed briefly, then cook on in the rice water the rice takes up
    rf: { tomato: 'tomato_boiled' },
    // Oil: 2 tbsp in both (27.2 g), for the tempering and the vegetables. Neither names a kind, so sunflower oil (tier 4;
    // assumed). Heavy is ×2 (assumed).
    fat: { type: 'sunflower_oil', g: 27.2, heavy_factor: 2 },
    yield: {
      factors: {
        cauliflower: 0.92, carrot: 0.96, peas: 0.92, potato: 1.0, brinjal: 0.76, tomato: 0.76, ivy_gourd: 0.76,
        bell_pepper: 0.74, onion: 0.83, green_chilli: 0.83, ginger: 0.83,
      },
      water_g: 660,
      how: 'The rice counts at USDA’s own cooked weight, as tier 1’s vegetable pulav and tier 2’s tehri (100 g raw to about 281 g by energy; Bognár 2002 gives long-grain polished rice stewed 2.94). Raw potato cooked in the rice water keeps its weight (Bognár 2002, potato boiled, 1.00); cauliflower 0.92, carrot 0.96 and green peas 0.92 (Bognár 2002, each stewed); brinjal, tomato and tindora 0.76 (Bognár 2002, fruit vegetables stewed, the spec’s figure for brinjal and gourds); capsicum 0.74 (Bognár 2002, paprika stewed); onion and aromatics sautéed first 0.83 (Bognár 2002, onion, transparent, roasted); nuts, coconut, spices and salt keep theirs. The water (2½ cups in A, 3 cups in B; mean 660 g) is what the rice takes up, inside USDA’s cooked weight.',
    },
    servings: [
      katori(133, 'a mixed rice, about 0.67 g/ml as USDA cooked rice (158 g per cup), as tier 2’s jeera rice'),
      { unit: 'plate', label: '1 plate', share: 1 / 3, source: "Veg Recipes of India and Hebbar's Kitchen: 3 servings from 1 cup of rice" },
    ],
    estimated: 'Goda masala (1 tbsp or more a batch) and garam masala are not counted: USDA has no entry. Tindora, in one recipe, is counted at an assumed 12 g a piece, as USDA towelgourd (it has no ivy gourd).',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Masale bhat recipe (Maharashtrian masala bhat)', url: 'https://www.vegrecipesofindia.com/masala-bhaat-recipe-masale-bhat/' },
      { cite: "Hebbar's Kitchen, Maharashtrian masale bhat recipe", url: 'https://hebbarskitchen.com/maharashtrian-masale-bhat-recipe/' },
      { cite: `${BOGNAR}: rice, long corn, polished, stewed; potato boiled; cauliflower, carrot and green peas stewed; fruit vegetables stewed; paprika stewed; onion, transparent, roasted` },
    ],
  },

  {
    id: 'kothimbir-vadi',
    name: 'Kothimbir vadi',
    aliases: [
      'kothimbir wadi', 'kothambir vadi', 'kothambir wadi', 'kothmir vadi', 'kothmir wadi', 'kothimbir vadya',
      'kothimbirichi vadi', 'कोथिंबीर वडी', 'कोथिंबिर वडी', 'कोथिंबीरीची वडी', 'coriander vadi', 'cilantro vadi',
      'coriander wadi', 'maharashtrian coriander fritters', 'steamed coriander cake', 'cilantro cakes',
    ],
    group: 'Maharashtrian',
    processing: 'processed',
    refined_carbs: false,
    // Per 1 cup besan (92 g, USDA): both recipes use 1 cup, so neither is scaled. Both mix chopped coriander and besan
    // into a stiff dough, steam it, slice it and pan-fry the slices in a little oil. Coriander leaves: 2 cups finely
    // chopped in both (Ministry of Curry's packed), each at USDA's 4 g per ¼ cup, 32 g. Veg Recipes of India (A): ¼ cup
    // peanuts dry-roasted and ground (USDA dry-roasted 146 g a cup), 1 tsp each of ginger and garlic, 2 green chillies,
    // ¼ tsp each of turmeric and chilli powder, ½ tsp each of ground coriander and cumin, 1 tbsp sesame, ½ tsp sugar
    // (marked optional, but in the dough). Ministry of Curry (B): 3 tbsp rice flour (158 g a cup), 1 tsp kosher salt
    // (3.8 g, the middle of two USDA branded kosher salt labels, as tier 3 counts it), ½ tsp turmeric, 2 tsp green chilli
    // paste (3.1 g a tsp), 1 tbsp garlic paste, 1½ tbsp sesame. Garlic, green chilli, turmeric and sesame are averaged;
    // the rest are in one recipe each and count at half. Salt: A says "as required", so B's is used for both. B oils
    // its dough with 2 tsp of its 2 tbsp oil (9.0 g), part of the vadi (`oil_in_dough_sunflower`, at half). Left out:
    // B's 1 tsp ajwain (no USDA entry; about 1 g after halving) and A's optional hing.
    batch: [
      ['besan', 92], ['coriander_leaves', 32], ['peanuts_roasted', 18.25], ['rice_flour', 14.8], ['sesame', 11.25],
      ['garlic', 5.6], ['ginger', 1], ['green_chilli', 7.13], ['turmeric', 1.13], ['chilli_powder', 0.23],
      ['coriander_powder', 0.45], ['cumin', 0.53], ['sugar', 1.05], ['salt', 3.8], ['oil_in_dough_sunflower', 4.5],
    ],
    // Steamed through, then browned in a pan on the cut faces, so the steamed classes (A notes the vadi can be
    // deep-fried instead; both recipes pan-fry, so this batch is the pan-fried one).
    cook: { flour: 'flour_boiled', veg: 'veg_steamed' },
    rf: { coriander_leaves: 'veg_steamed' },
    // Pan-frying oil: 3 tbsp (A, 40.8 g) and the rest of B's 2 tbsp after the dough's 2 tsp, 4 tsp (18.0 g; B says only
    // "a thin layer", so the split is assumed, and a little also oils its palms and steamer rack); the mean, 29.4 g.
    // Neither names a kind, so sunflower oil (tier 4; assumed). A drains the slices on paper, so less may stay on them.
    // Heavy is ×2 (assumed).
    fat: { type: 'sunflower_oil', g: 29.4, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -11,
      water_g: 111.25,
      how: 'Everything plus the dough water (½ cup and 1–2 tbsp for the chillies in A, 142.5 g; ⅓ cup in B, 80 g; mean 111 g) and the frying oil, less 11% as eaten. The steamed roll keeps its weight (FSANZ AUSNUT, steamed cake-type puddings, +1%, taken as none, as tier 1’s khaman), and the pan-frying is counted as FSANZ’s savoury pancake, fried, −11% (Bognár 2002 gives pan-fried pancakes 0.89, the same), the nearest analysed besan or flour batter browned in a thin layer of oil (assumed for a steamed slice).',
    },
    servings: [
      { unit: 'serving', label: '1 serving', share: 1 / 3, source: 'Veg Recipes of India: 3 servings from 1 cup besan' },
      { unit: 'serving', label: '1 small serving', share: 1 / 6, source: 'Ministry of Curry: 6 servings from 1 cup besan' },
    ],
    estimated: 'Chopped coriander is counted at USDA’s cup weight for loose leaves (16 g a cup); packed and finely chopped it weighs more (Indian Healthy Recipes weighs 3 cups of leaves with tender stalks at 75 g), so the vadi may carry more coriander, water and vitamin K than shown. The pan-frying loss is a savoury pancake’s, not measured for this dish.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Kothimbir vadi recipe', url: 'https://www.vegrecipesofindia.com/kothimbir-vadi-maharashtrian-kothimbir-vadi/' },
      { cite: 'Ministry of Curry (Archana Mundhe), My mother-in-law’s famous kothimbir vadi', url: 'https://ministryofcurry.com/kothimbir-vadi/' },
      { cite: 'Kosher salt, USDA FoodData Central branded labels: Morton kosher coarse salt, FDC 2617978 (1.2 g per ¼ tsp); Diamond Crystal kosher salt, FDC 2571981 (0.7 g per ¼ tsp); counted at their middle, 3.8 g a tsp (as tier 3’s chicken.mjs)' },
      { cite: 'Indian Healthy Recipes, Cilantro chutney: 3 cups of coriander leaves with tender stalks weighed at 75 g', url: 'https://www.indianhealthyrecipes.com/cilantro-chutney/' },
      { cite: 'FSANZ AUSNUT weight-change factors: pancakes and crepes, sweet, savoury or stuffed, fried, −11%; cake-type desserts and puddings, steamed, +1%' },
      { cite: `${BOGNAR}: pancake, wheat flour, pan fried, 0.89` },
    ],
  },

  {
    id: 'kolhapuri-chicken',
    name: 'Kolhapuri chicken',
    aliases: [
      'chicken kolhapuri', 'kolhapuri chicken curry', 'kolhapuri chicken masala', 'chicken kolhapuri masala',
      'kolhapuri style chicken', 'kolhapuri murgh', 'kolhapuri chicken rassa', 'kolhapuri kombdi', 'kombdi kolhapuri',
      'कोल्हापुरी चिकन', 'चिकन कोल्हापुरी', 'कोल्हापुरी कोंबडी', 'spicy kolhapuri chicken',
    ],
    group: 'Maharashtrian',
    processing: 'whole',
    refined_carbs: false,
    // Per 600 g of chicken meat, the meat of 1 kg skinless curry cut. Meat on the bone (RECIPE-SPEC) counts only the
    // meat, from USDA SR28 refuse as the repo's tier 2 and tier 3 files cite it: curry cut (whole bird less skin and
    // loose fat) 0.60 meat (NDB 05011: 52% refuse, 32% bone, 12% skin, 8% fat; 48 / 80), and legs 0.679 (NDB 05080:
    // 43% refuse, 27% bone, 11% skin, 5% fat; 57 / 84). Indian Healthy Recipes (A) uses 500 g chicken, "bone-in or
    // boneless": taken as bone-in curry cut, since its own doneness test is the meat coming off the bone (skinless
    // assumed), 300 g of meat, scaled ×2 (read as boneless, A would scale ×1.2 and ghee would edge out oil as the
    // fat). Ranveer Brar (B) uses 1 kg thighs and drumsticks, taken as skinless as Indian chicken is sold (assumed),
    // 679 g of meat, scaled ×0.8837. Both meats are
    // counted as the `chicken` key (whole-bird meat), the key this dish was given; leg meat differs little from it.
    // Both grind a roasted masala of coriander seed (2 tbsp, A; 3 tbsp, B), cumin seed (1 tsp; 1½ tbsp), dried red
    // chillies (4–5, A; 20–25 Kashmiri, B; at the middle, 0.5 g each), poppy seed (1½ tbsp; 1 tsp), white sesame (1
    // tbsp; ¾ tbsp) and dried coconut (¼ cup desiccated or copra, A; 2 tbsp sliced, B; both at 93 g a cup) with onion
    // and ginger-garlic. Onion: ¾–1 cup sliced (A, ⅞ cup at 115 g a cup, 100.6 g; A also says "1 large", and its cup
    // measure is taken) and 2½ medium plus ½ medium (B, 330 g). Tomato: ¾ cup chopped (A, 135 g) and 2 medium (B,
    // 246 g). Ginger ¾ tbsp and garlic ¾ tbsp chopped (A, 6 g and 8.4 g a tbsp); B ½ inch ginger (3 g), 3–4 garlic
    // cloves (3.5) and 1 tbsp ginger-garlic paste (half each). Turmeric ¼ tsp (A) and ½ tsp (B). Coriander leaves ¼
    // cup cooked in (A) and 1–2 tbsp tender stems (B). Only in B, at half: 1–2 green chillies (1.5), 1 tsp degi chilli
    // powder (counted as chilli powder) and 1 tsp lemon juice. Salt: A's ½ tsp; B says "to taste" throughout, so A's
    // is used for both. Left out: A's ¼ tsp nutmeg, 4 cloves, a strand of mace, 4–5 peppercorns, cinnamon and three
    // cardamoms; B's stone flower, mace, nutmeg, kasuri methi, hing, 19–20 peppercorns, cloves, black and green
    // cardamoms, star anise and cinnamon (no USDA piece weights, or under about 1 g), and both garnishes.
    batch: [
      ['chicken', 600], ['onion', 246.4], ['tomato', 243.7], ['ginger', 7.15], ['garlic', 12.8], ['green_chilli', 2.65],
      ['coriander_powder', 16.63], ['cumin', 6.08], ['red_chilli_dried', 7.22], ['poppy_seed', 14.44], ['sesame', 11.98],
      ['coconut_dry', 28.39], ['turmeric', 1.41], ['chilli_powder', 0.8], ['lemon_juice', 2.25], ['coriander_leaves', 4.66],
      ['salt', 6],
      // Ghee, the second fat: only B cooks in it, 7 tbsp over three steps (2 + 2½ + 1½ + 1 tbsp, ranges at their
      // middle; 89.6 g, 79.2 g scaled), so 39.6 g at half. The oil's mean is larger, so the ghee stays in the base
      // (RECIPE-SPEC "two cooking fats").
      ['ghee_in_dough', 39.6],
    ],
    cook: { poultry: 'poultry_braised', veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: 3 tbsp (A, 40.8 g; 81.6 g per 600 g of meat, 14%) and 2 tbsp to roast B's masala (27.2 g; 24.0 g scaled);
    // the mean, 52.8 g. Neither names a kind, so sunflower oil (tier 4; assumed). Heavy is ×2 (assumed).
    fat: { type: 'sunflower_oil', g: 52.8, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -19,
      water_g: 385.1,
      how: 'What went in (the meat without bones), plus the water and the oil, less 19% as eaten: FSANZ AUSNUT weight-change factor for poultry dishes with gravy, chicken curries and traditional South Asian foods, as tier 2’s chicken curry. The water: ½ cup to start in A (A adds more only if the curry gets too thick; 240 g scaled) and 2–3 cups in B (taken as 2½, 530 g scaled; its "little water" to half-cook the chicken has no amount); mean 385 g.',
    },
    servings: [
      { unit: 'katori', label: '1 katori (200 ml) of bone-in curry, without bones', g: 165, source: `${DGI}; 200 ml of curry as served at about 1.03 g/ml (assumed, as tier 2’s chicken curry) = 206 g, of which 80% by weight is curry without bones (1369 g cooked ÷ 1711 g with the 342 g of bones a batch carries, the mean of A’s 400 g and B’s 284 g; bones taken to keep their weight)` },
      { unit: 'serving', label: '1 serving, without bones', share: 1 / 6, source: 'Indian Healthy Recipes: 3 servings from 500 g chicken' },
    ],
    estimated: 'The meat is the cut as bought times USDA’s edible share for a skinless curry cut (A) or skinless legs (B); A allows either and is taken as bone-in, B’s legs as skinless, and pieces with more bone carry less meat. Leg meat is counted as whole-bird meat. Ranveer Brar’s whole spices (stone flower, cardamoms, peppercorns, star anise, mace) are not counted. A katori is taken to hold bones in the batch’s proportion.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Chicken kolhapuri', url: 'https://www.indianhealthyrecipes.com/kolhapuri-chicken-recipe/' },
      { cite: 'Ranveer Brar, Kolhapuri chicken (authentic spicy chicken recipe)', url: 'https://ranveerbrar.com/recipes/kolhapuri-chicken-curry/' },
      { cite: 'USDA SR28 page reports, Poultry products: NDB 05011 Chicken, broilers or fryers, meat only, raw, refuse 52% (32% bone, 12% skin, 8% separable fat); NDB 05080 Chicken, broilers or fryers, leg, meat only, raw, refuse 43% (27% bone, 11% skin, 5% separable fat) (sr28fg05; the figures as tier2/nonveg.mjs and tier3/chicken.mjs cite them, not re-read here)' },
      { cite: 'FSANZ AUSNUT weight-change factors: poultry or game stew, casserole or stir fry with gravy or sauce only, dishes including chicken curries and traditional South Asian foods, −19%' },
    ],
  },
];
