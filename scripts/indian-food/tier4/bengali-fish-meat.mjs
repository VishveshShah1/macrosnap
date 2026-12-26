// Tier 4, Bengali: fish, prawns and mutton. Read by scripts/build-indian-dishes.mjs (check with
// --only scripts/indian-food/tier4/bengali-fish-meat.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 4.5 g a teaspoon and 13.6 g a tablespoon, mustard oil included; ghee 4.3 g and 12.8 g; salt 6 g, sugar
// 4.2 g, turmeric 3.0 g, chilli powder 1.8 g, coriander powder 1.8 g, cumin 2.1 g and mustard seed 2.0 g a teaspoon;
// yogurt 245 g a cup; onion 110 g medium; a garlic clove 3 g; an Indian green chilli about 4 g; cups of 240 ml).
// Other measures, as tier 2 uses them: sliced onion 115 g a cup; ginger 2 g and garlic 2.8 g a teaspoon chopped or
// grated, ginger-garlic paste counted as half each by volume (assumed); ginger "1 inch" 6 g (assumed, as tier 1), so
// 2 cm is 4.7 g; a sun-dried red chilli 0.5 g; a medium tomato 123 g (USDA's medium; piece size assumed); a medium
// potato 125 g (Indian Healthy Recipes: 4 medium weigh 500 g). Coconut milk is 240 g a cup (USDA 170172). "Oil" with
// no kind is sunflower oil (RECIPE-SPEC, tier 4; assumed). Garam masala (no USDA entry), nigella seed, and whole spices
// fried in the oil and not eaten (bay leaf, cardamom, cloves, cinnamon) are left out and named in each dish's notes.
//
// Fish and prawns are weighed as bought and only the flesh counts (RECIPE-SPEC, meat on the bone):
//   Fish steaks (rohu, katla, hilsa) are cut from the headless, gutted fish with skin and backbone. Sahoo et al. 2026
//   (catla, Labeo catla, the carp rohu's jhol also uses) report for the stunted group a "fillet cutability" meat yield
//   of 72.12% and bone content of 19.53% (the other group's meat yield was marginally lower), so a steak is taken as
//   72% flesh (assumed: the abstract doesn't say the share is of the headless dressed carcass, though the remaining
//   8% fits the skin). Hilsa has no published figure, so it borrows the carp's, as goat borrows lamb's bone share.
//   Cross-check: Bognár 2002 gives a whole carp, head on, boiled or steamed, a yield of 0.88 with waste and 0.62 for
//   the edible part with skin, 0.70 of the cooked fish; FAO's 54% (carp) and 60% (hilsa) edible flesh are shares of
//   the whole fish with head and guts, so they are not used for steaks.
//   Whole prawns with head and shell: FAO Fisheries Technical Paper 309 selects 57% edible flesh for Penaeus shrimps
//   (its data for P. monodon, the bagda chingri, run 62–70%; for P. indicus from India, 49–55%).
// Fish stands in as USDA's carp (rohu, katla) and American shad (hilsa), the keys' proxies; prawns as USDA's
// mixed-species raw shrimp with untreated shrimp's sodium. The cooked weights and servings are without bones, shells
// and heads.
//
// Mutton on the bone (kosha mangsho) takes tier 2's bone share, from tier2/nonveg.mjs: USDA SR28 page report for NDB
// 17001 (lamb, composite of trimmed retail cuts, the cut the `goat` key fills from), refuse 23% bone, so 0.77 meat.
// That figure was read by the tier 2 agent; it is reused here, not re-fetched.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });
const katoriNoBones = (grams, how) => ({ unit: 'katori', label: '1 katori (200 ml), without bones', g: grams, source: `${DGI}; ${how}` });

const STEAK_FLESH = {
  cite: 'Sahoo P.R., Das P.C., Tanuja S., Mohanta K.N., Mohanty S. 2026, Carcass and nutritional traits of stunted catla (Labeo catla) reared in ponds, Fishery Technology 63(1):104–112, doi:10.56093/ft.v63i1.167910 (abstract: fillet cutability, meat yield 72.12% and bone 19.53% in the stunted group)',
  url: 'https://epubs.icar.org.in/index.php/FT/article/view/167910',
};
const BOGNAR_CARP = { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03), Table 13: carp blue (whole), boiled or steamed: yield 0.88 with waste, 0.62 edible part with skin (cross-check of the steak flesh share)' };
const FAO_SHRIMP = {
  cite: 'Torry Research Station, Yield and nutritional value of the commercially more important fish species, FAO Fisheries Technical Paper 309 (1989), monograph Penaeus shrimps: edible flesh 57% of the whole shrimp',
  url: 'https://www.fao.org/3/t0219e/T0219E05.htm',
};
const SR28_LAMB = {
  cite: 'USDA SR28 page reports, Lamb, veal and game products: NDB 17001 Lamb, domestic, composite of trimmed retail cuts, separable lean and fat, trimmed to 1/4" fat, choice, raw, refuse 23% bone (closest cut to goat curry cut; as cited in tier2/nonveg.mjs)',
  url: 'https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg17.pdf',
};
const BONG_EATS_PIECES = {
  cite: 'Bong Eats (Insiya Poonawala and Saptarshi Chakraborty) in Gulf News, Fulkopi diye katla macher jhol: 400 g = 5 large pieces of catla or rohu (80 g a piece), and 125 g = 1 large potato (piece weights only)',
  url: 'https://gulfnews.com/food/cooking-cuisines/fulkopi-diye-katla-macher-jhol-catlarohu-fish-curry-with-seasonal-cauliflower-1.1612797439917',
};

// Whole dried red chillies use `red_chilli_dried` (tier1/sides-1.mjs, USDA 168570); pointed gourd (potol) uses
// `pointed_gourd` (tier1/shaak-dry-2.mjs, ridge gourd as its proxy).

export const DISHES = [
  {
    id: 'chingri-malaikari',
    name: 'Chingri malaikari',
    aliases: [
      'chingri malai curry', 'chingri macher malaikari', 'chingri machher malaikari', 'chingri malai', 'malai chingri',
      'golda chingri malaikari', 'bagda chingri malaikari', 'চিংড়ি মালাইকারি', 'চিংড়ি মাছের মালাইকারি', 'चिंगड़ी मलाईकारी',
      'चिंगरी मलाई करी', 'prawn malai curry', 'prawn malaikari', 'prawns malai curry', 'shrimp malai curry',
      'bengali prawn malai curry', 'bengali prawn curry', 'chungdi malai'],
    group: 'Bengali',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g prawn meat. Bong Eats (A) weighs 1 kg whole bagda or golda prawns, heads and shells left on: 570 g of
    // flesh at FAO's 57% (file header), scaled ×0.8772. Nish Kitchen (B) weighs 700 g deveined prawns with the tails
    // on, counted as peeled meat (the tail shell assumed negligible), ×0.7143. Onion: 200 g as a paste (A, 175.4 g
    // scaled) and 1 onion chopped (B, 110 g; 78.6 g), mean 127.0 g. Ginger: 20 g paste (A) and 2 cm minced (B).
    // Turmeric 4 g (A) and ¾ tsp (B); chilli powder 1 tsp Kashmiri (A) and 1 tsp (B); green chillies 6 (A) and 2 (B).
    // Coconut milk: A's 300 g first-press plus 200 g second-press, the thin milk split 1 part milk to 3 water
    // (RECIPE-SPEC), so 350 g of thick milk (307.0 g scaled); B's ¾ cup, taken as thick (canned full-fat; assumed),
    // 180 g (128.6 g); mean 217.8 g. Only in A, at half: 75 g yogurt and 36 g sugar. Only in B, at half: 2 garlic
    // cloves, ½ tsp cumin seed and 1 tsp ground cumin, and ½ cup canned diced tomatoes weighed as USDA's canned crushed
    // tomato (121 g per ½ cup). Salt: B says "to taste" twice, so A's 24 g (21.05 g scaled) for both. B fries in oil
    // and adds 1 tbsp plus 1 tsp ghee; A fries in 50 g oil and adds 10 g ghee: the ghee, the smaller fat in both
    // (means 10.49 g against 36.5 g), goes in the batch. Left out: garam masala in both; A's dried red chillies, bay
    // leaf, cardamom, cloves and cinnamon (in its method, no amounts); B's bay leaf, cinnamon, cardamoms and cloves, and
    // its coriander garnish.
    batch: [
      ['prawns', 500], ['onion', 127.0], ['ginger', 10.46], ['garlic', 2.14], ['turmeric', 2.56], ['chilli_powder', 1.43],
      ['cumin', 1.13], ['yogurt', 32.89], ['green_chilli', 13.38], ['coconut_milk', 217.8], ['tomato_crushed_canned', 43.21],
      ['sugar', 15.79], ['ghee_in_dough', 10.49], ['salt', 21.05],
    ],
    cook: { fish: 'shellfish_simmered', veg: 'veg_boiled', dairy: 'milk_heated' },
    rf: { tomato_crushed_canned: 'tomato_boiled' },
    // Oil per 500 g prawn meat: 50 g vegetable oil (A, 43.86 g scaled) and 2 tbsp to fry plus 1 tbsp in the curry (B,
    // 40.8 g; 29.14 g scaled), mean 36.5 g. A names vegetable oil and B oil (it suggests mustard oil as an option),
    // so sunflower oil (RECIPE-SPEC, tier 4; assumed). Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'sunflower_oil', g: 36.5, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -17,
      water_g: 108.7,
      how: 'What went in (the prawns without heads and shells), plus the water (A’s thin coconut milk, 150 g of water in its 200 g, 131.6 g scaled; B’s ½ cup, 85.7 g scaled; mean 108.7 g) and the oil, less 17% as eaten: FSANZ AUSNUT weight-change factor for mixed dishes with crustacea or other seafood as the major ingredient, including seafood stir-fries and curries with sauce, fried.',
    },
    servings: [
      katori(206, 'about 1.03 g/ml (assumed: peeled prawns in a coconut gravy that fills the gaps, as tier 2 takes its curries with pieces)'),
      { unit: 'serving', label: '1 serving (about 95 g of prawn meat with its gravy)', share: 95 / 500, source: 'Bong Eats: 1 kg whole prawns (570 g of flesh) serve 6' },
    ],
    estimated: 'The prawns are USDA’s raw mixed-species shrimp with untreated shrimp’s sodium. A’s whole prawns count at FAO’s 57% edible flesh for Penaeus shrimps; golda (freshwater giant prawns) have bigger heads and yield less meat. Coconut milk is USDA’s raw (thick) coconut milk. The salt is A’s alone (B says “to taste”), weighed for shell-on prawns whose shells go with some of it, so sodium (936 mg per 100 g, about 1,900 mg a katori) may read high.',
    sources: [
      { cite: 'Bong Eats (Insiya Poonawala and Saptarshi Chakraborty), Chingri malaikari', url: 'https://www.bongeats.com/recipe/chingri-malaikari/' },
      { cite: 'Nish Kitchen, Prawn malai curry (chingri malai)', url: 'https://nishkitchen.com/wprm_print/prawn-malai-curry-chingri-malai' },
      FAO_SHRIMP,
      { cite: 'FSANZ AUSNUT weight-change factors: mixed dishes with crustacea, molluscs or other seafood products as the major ingredient, includes seafood stir-fries and curries with sauce, fried or baked, −17%' },
    ],
  },

  {
    id: 'kosha-mangsho',
    name: 'Kosha mangsho',
    aliases: [
      'kosha mangsha', 'kosha mangso', 'kasha mangsho', 'kosha mangshow', 'mangsho kosha', 'mutton kosha', 'kosha mutton',
      'কষা মাংস', 'মটন কষা', 'कोशा मंगशो', 'कोशा मांगशो', 'bengali mutton kosha',
      'bengali mutton kasha', 'bengali kosha mutton',
    ],
    group: 'Bengali',
    processing: 'whole',
    refined_carbs: false,
    // Per 1 kg bone-in mutton (goat) as bought: 770 g of meat (tier 2's lamb bone share, file header). Whisk Affair (A)
    // weighs 500 g of bone-in goat, scaled ×2; Bong Eats (B) 1 kg of rib, leg and neck pieces, ×1. Bong Eats calls its
    // version the Calcutta cabin-restaurant style (more onion, a 3-hour braise); its fat is the smaller of the two.
    // Onion: 1½ cups sliced (A, 172.5 g; 345 g scaled) and 100 g in the marinade plus 400 g sliced (B), mean 422.5 g.
    // Yogurt: ¼ cup in the marinade plus ½ cup (A, 183.75 g; 367.5 g) and 100 g plus 150–200 g, taken as 175 g (B,
    // 275 g), mean 321.25 g. Ginger: 2 tsp ginger-garlic paste plus 1 tsp chopped ginger and 1 tsp chopped garlic (A)
    // and 40 g ginger paste with 15 g garlic (B). Coriander powder 2 tsp (A) and 3 g (B); turmeric 1 tsp (A) and 5 g
    // (B); Kashmiri chilli powder 2 tsp (A) and 3 g (B); cumin powder 1 tsp (A) and 3 g (B); sugar 1 tsp (A) and 10 g
    // (B); green chillies 3–4, taken as 3.5 (A), and 20 g (B; its 4 more for garnish are left out); dried red chillies
    // 3–4, taken as 3.5 (A), and 4 (B). Salt 1 tsp (A) and 15 g plus 8 g (B). Only in A, at half: 2–3 medium potatoes,
    // taken as 2.5 (312.5 g; 625 g scaled). Both finish with ghee beside the mustard oil: 1 tbsp (A, 25.6 g scaled) and
    // 5 g (B), mean 15.3 g, the smaller fat, in the batch. Left out: garam masala in both (A ½ tsp, B 3 g shahi), and
    // the whole spices (A's bay leaves, black and green cardamoms, cinnamon, cloves; B's cinnamon, 10 green and 1
    // black cardamom, 10 cloves, 6 bay leaves).
    batch: [
      ['goat', 770], ['onion', 422.5], ['yogurt', 321.25], ['ginger', 24], ['garlic', 13.1], ['potato', 312.5],
      ['coriander_powder', 5.1], ['turmeric', 5.5], ['chilli_powder', 5.1], ['cumin', 3.6], ['sugar', 9.2],
      ['green_chilli', 24], ['red_chilli_dried', 2.75], ['ghee_in_dough', 15.3], ['salt', 17.5],
    ],
    cook: { meat: 'lamb_braised', veg: 'veg_boiled', dairy: 'milk_heated' },
    rf: { potato: 'potato_boiled' },
    // Mustard oil per 1 kg bone-in: 1 tbsp in the marinade plus 4 tbsp (A, 68 g; 136 g scaled, 18% of its meat) and
    // 20 g (B, 3%), mean 78.0 g. Both name mustard oil. Heavy is ×2 (assumed: no published restaurant figure; B's
    // restaurant-style recipe uses less oil, not more).
    fat: { type: 'mustard_oil', g: 78.0, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -31,
      water_g: 105,
      how: 'What went in (the meat without bones), plus the measured water (A’s first splash of 50–60 ml, taken as 55 g, 110 g scaled; the 100 g B stirs into the spices; mean 105 g) and the oil, less 31% as eaten: FSANZ AUSNUT weight-change factor for lamb stews with gravy or sauce only, the general value for Irish stew, hotpot and pot roast (assumed: the closest long open braise; FSANZ’s red-meat-with-gravy value, −22%, fits a pressure-cooked curry). Kosha is cooked to an end point: the splashes of water both recipes keep adding (A’s are unmeasured; B lists about a litre in all, most of it boiled off and the rest added to taste) are taken to boil off and are left out (assumed).',
    },
    servings: [
      katoriNoBones(178, '200 ml as served at about 1.03 g/ml (assumed, as tier 2 takes its curries with pieces) = 206 g, of which 86.5% by weight is curry without bones (1473 g cooked ÷ 1703 g with the 230 g of bones a batch carries; bones assumed to keep their weight)'),
      { unit: 'serving', label: '1 serving, without bones', share: 1 / 6, source: 'Bong Eats: 1 kg mutton serves 6' },
    ],
    estimated: 'USDA has no bone-in goat, so the meat share (77%) is lamb’s, as tier 2 takes it; the meat is USDA’s lean raw goat, and Bengal’s rewaji mutton with its fat on would be richer. The cooked weight uses FSANZ’s lamb-stew factor (−31%); the red-meat-with-gravy value (−22%) would make it about 12% less dense. The two recipes’ oil differs sevenfold (18% and 3% of the meat), so the normal level sits between two very different kitchens.',
    sources: [
      { cite: 'Whisk Affair (Neha Mathur), Kosha mangsho (Bengali mutton kasha)', url: 'https://www.whiskaffair.com/bengali-kosha-mangsho-recipe/' },
      { cite: 'Bong Eats (Insiya Poonawala and Saptarshi Chakraborty), Mutton kosha', url: 'https://www.bongeats.com/recipe/mutton-kosha/' },
      SR28_LAMB,
      { cite: 'FSANZ AUSNUT weight-change factors: lamb stew, casserole or stir fry with gravy or sauce only, general value for dishes including Irish stew, Lancashire hotpot and pot roast, stewed, baked or stir fried, −31%' },
    ],
  },

  {
    id: 'machher-jhol',
    name: 'Machher jhol',
    aliases: [
      'macher jhol', 'maacher jhol', 'machher jhool', 'mach er jhol', 'rui machher jhol', 'rui macher jhol',
      'rui maacher jhol', 'rohu macher jhol', 'katla macher jhol', 'jeere diye macher jhol', 'মাছের ঝোল', 'রুই মাছের ঝোল',
      'माछेर झोल', 'मछेर झोल', 'bengali fish curry', 'bengali fish jhol', 'rohu fish curry', 'bengali rohu fish curry', 'katla curry', 'masor jhol'],
    group: 'Bengali',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g rohu steaks as bought: 360.6 g of flesh at 72% (file header). Bong Eats (A) weighs 500 g, ×1;
    // Pikturenama (B) uses 4 rohu steaks, taken at 80 g a large piece as Bong Eats weighs them in Gulf News (320 g;
    // piece size assumed), ×1.5625. Both fry the fish in mustard oil first and make the jhol in the same oil. Potato:
    // 150 g (A) and 1 large, 125 g as Bong Eats weighs a large potato (B, 195.3 g scaled), mean 172.7 g. Ginger: 10 g
    // paste (A) and 1 tsp grated (B). Cumin: 16 g powder (A) and ½ tsp seed plus 1 tsp powder (B). Turmeric: 4 g plus
    // 1 tsp for the fish (A) and 1 tsp (B). Green chillies 4 in both. Only in A, at half: 150 g potol (pointed gourd),
    // 100 g jhinge (ridge gourd) and ¼ tsp atta. Only in B, at half: 1 tomato (USDA medium, 123 g), ½ tsp chilli
    // powder, ½ tsp coriander powder and 2 dried red chillies. Salt: B says "to taste", so A's 17 g for both. Left out:
    // A's 6 dal'er bori (sun-dried lentil dumplings; no weight given and no USDA entry) and ¼ tsp nigella seed; B's
    // coriander garnish.
    batch: [
      ['fish_carp', 360.6], ['potato', 172.7], ['pointed_gourd', 75], ['ridge_gourd', 50], ['tomato', 96.1],
      ['ginger', 6.56], ['cumin', 10.46], ['turmeric', 5.84], ['chilli_powder', 0.70], ['coriander_powder', 0.70],
      ['red_chilli_dried', 0.78], ['green_chilli', 20.5], ['atta', 0.31], ['salt', 17],
    ],
    cook: { fish: 'fish_fatty_simmered', veg: 'veg_boiled', bread: 'flour_boiled' },
    rf: { potato: 'potato_boiled', tomato: 'tomato_boiled' },
    // Mustard oil per 500 g rohu: 45 g (A: 25 g to fry the bori, fish and potol, then 20 g more) and 2 tbsp (B,
    // 27.2 g; 42.5 g scaled), mean 43.75 g. Both name mustard oil. Heavy is ×2 (assumed: no published restaurant
    // figure).
    fat: { type: 'mustard_oil', g: 43.75, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -17,
      water_g: 485.6,
      how: 'What went in (the fish without bones and skin), plus the water (350 ml in A; B’s 2–3 tbsp for the spice paste, taken as 2.5, plus 1 cup and the ½ cup more it adds if needed, 397.5 g, 621.1 g scaled; mean 485.6 g) and the oil, less 17% as eaten: FSANZ AUSNUT weight-change factor for seafood curries with sauce, fried (the fish is fried, then simmered in the jhol). FSANZ’s fish soup, simmered (−15%) would leave the jhol 2% heavier; its cod fillet with sauce, stewed (−33%) equals Bognár’s fish-part factor for that dish (0.67), so it is taken as the fish alone and not used.',
    },
    servings: [
      katoriNoBones(183, 'a thin jhol with pieces at about 1.03 g/ml (assumed, as tier 2 takes its thin curries with pieces) = 206 g, of which 89% by weight is jhol without bones and skin (1118 g cooked ÷ 1257 g with the 139 g of bone and skin a batch carries; taken to keep their weight)'),
      { unit: 'piece', label: '1 piece of fish with its jhol and vegetables, without bones', share: 80 / 500, source: 'Bong Eats in Gulf News: a large piece of rohu or katla is 80 g as bought' },
    ],
    estimated: 'Rohu stands in as USDA’s common carp (5.6% fat; farmed rohu can carry more). Only 72% of each steak counts as flesh, from a catla carcass study’s meat yield; steaks from the tail or belly differ. Pointed gourd is counted as ridge gourd.',
    sources: [
      { cite: 'Bong Eats (Insiya Poonawala and Saptarshi Chakraborty), Rui machher jhol', url: 'https://www.bongeats.com/recipe/rui-macher-jhol/' },
      { cite: 'Pikturenama (Madhushree Basu Roy and Anindya), Rui macher jhol', url: 'https://pikturenama.com/macher-jhol-bhaat-rui-macher-jhol/' },
      BONG_EATS_PIECES,
      STEAK_FLESH,
      BOGNAR_CARP,
      { cite: 'FSANZ AUSNUT weight-change factors: mixed dishes with crustacea, molluscs or other seafood products as the major ingredient, includes seafood stir-fries and curries with sauce, fried or baked, −17%; soup containing fish or seafood, from raw ingredients, simmered, −15%' },
    ],
  },

  {
    id: 'shorshe-maach',
    name: 'Shorshe maach',
    aliases: [
      'shorshe mach', 'shorshe machh', 'sorshe maach', 'sorshe mach', 'shorshe ilish', 'sorshe ilish', 'shorshe bata ilish',
      'ilish bhapa', 'bhapa ilish', 'shorshe ilish bhapa', 'ilish machher bhapa', 'সর্ষে মাছ', 'সর্ষে ইলিশ', 'ভাপা ইলিশ',
      'शोरशे माछ', 'शोरशे इलिश', 'सरसों वाली मछली', 'sarson wali machhli', 'mustard fish', 'bengali mustard fish',
      'fish in mustard sauce', 'hilsa in mustard sauce', 'steamed hilsa in mustard', 'bengali steamed hilsa',
    ],
    group: 'Bengali',
    processing: 'whole',
    refined_carbs: false,
    // Per 4 hilsa steaks, 250 g as bought: 180.3 g of flesh at 72% (file header). Both recipes coat 4 steaks in a
    // mustard-seed paste and steam them in a closed box or bowl (bhapa). Bong Eats (A) weighs its 4 pieces at 250 g;
    // Archana's Kitchen (B, Sonali Chakraborty) uses 4 large steaks, taken as the same weight (piece size assumed), so
    // neither is scaled. Mustard seed: 40 g (A) and 4 tbsp plus 2 tsp yellow (B, 28 g at RECIPE-SPEC's 2.0 g a teaspoon,
    // a weight for ground mustard: whole seed is denser, so B's mustard may be undercounted; assumed), mean 34.0 g.
    // Yogurt 25 g (A) and 2 tbsp (B, 30.6 g). Green chillies 8 (A) and 4 (B). Turmeric ½ tsp in both. Only in A, at
    // half: 40 g peeled fresh coconut and ¼ tsp sugar. Salt: A lists 22 g, 5.7% of its batch and about four times the
    // share in its own rui machher jhol (17 g for 500 g fish with vegetables and water): taken as a likely misprint
    // (assumed), so B's 1 tsp is used for both, as for an amount "to taste". The mean of the two, 14 g, would put the
    // dish near 1,550 mg sodium per 100 g.
    batch: [
      ['fish_shad', 180.3], ['mustard_seed', 34.0], ['green_chilli', 24], ['coconut_fresh', 20], ['yogurt', 27.8],
      ['turmeric', 1.5], ['sugar', 0.53], ['salt', 6],
    ],
    cook: { fish: 'fish_fatty_simmered', veg: 'veg_steamed', dairy: 'milk_heated' },
    // Mustard oil, mixed into the paste and steamed with the fish, the dish's only fat (the oil level, as for oil on
    // a steamed dish): 20 g (A) and 3 tbsp (B, 40.8 g), mean 30.4 g. B's few more drops before serving have no
    // amount and are left out. Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'mustard_oil', g: 30.4, heavy_factor: 2 },
    yield: {
      water_g: 30,
      loss_pct: 0,
      how: 'Everything plus the water (none in A, whose soak water is strained off, the water the seeds take up in the 2-hour soak not counted; 2 tbsp to grind and the couple of tablespoons B says may be added, 60 g; mean 30 g), with nothing lost (assumed): the fish steams in a closed box or covered bowl, so its juices stay in the sauce. Bognár 2002 (fish fillet steamed, 0.80) and FSANZ (fillets steamed, −16%) weigh the fish alone, its juices lost.',
    },
    servings: [
      { unit: 'piece', label: '1 piece of hilsa with its mustard sauce, without bones', share: 1 / 4, source: 'both recipes: 4 steaks serve 4' },
    ],
    estimated: 'Hilsa stands in as USDA’s American shad, and only 72% of each steak counts as flesh, a carp’s figure (no hilsa steak figure was found). Bong Eats’ 22 g of salt was replaced by Archana’s Kitchen’s 6 g as a likely misprint; B’s mustard seed is weighed as ground mustard.',
    sources: [
      { cite: 'Bong Eats (Insiya Poonawala and Saptarshi Chakraborty), Ilish bhapa', url: 'https://www.bongeats.com/recipe/ilish-bhapa/' },
      { cite: 'Archana’s Kitchen (Sonali Chakraborty), Bhapa ilish (steamed hilsa)', url: 'https://www.archanaskitchen.com/recipe/bhapa-ilish-recipe-steamed-hilsa' },
      STEAK_FLESH,
      BOGNAR_CARP,
      { cite: 'Bognár 2002, Table 13: fish fillet (cod, pollack), steamed, 0.80; FSANZ AUSNUT weight-change factors: fin fish fillets, steamed, boiled or poached, −16% (both for the fish alone, named for comparison)' },
    ],
  },
];
