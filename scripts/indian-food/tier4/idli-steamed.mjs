// Tier 4, South Indian tiffin: idli, rava idli, appam, idiyappam, puttu and kuzhi paniyaram. Read by
// scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier4/idli-steamed.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g a tablespoon and 4.5 g a teaspoon, ghee 12.8 g and 4.3 g, salt 6 g a teaspoon, sugar 4.2 g a
// teaspoon, yogurt 245 g a cup, mustard seed 2.0 g, cumin 2.1 g, fenugreek 3.7 g a teaspoon, baking soda 4.6 g a
// teaspoon, an Indian green chilli about 4 g); any other measure names its USDA food. Cups are 240 ml unless a recipe
// says otherwise. Water is never an ingredient: it only changes the cooked weight (`yield`). Greasing oil for idli
// moulds and steamer plates is left out (a smear that stays on the plate), as in tier 1's steamed farsan.
//
// Soaked grains and pulses bring their soak water into a ground batter. As in tier 1's steamed farsan, a pulse is
// taken to take up 77% of its dry weight (Pathan et al. 2023, Scientific Reports, doi:10.1038/s41598-023-33802-y,
// Table 1: untreated chickpeas, 9 h soak; urad assumed alike) and rice a quarter of its weight (assumed: no published
// figure). Fermentation changes nothing the build counts (it turns a little starch into acids and gas; the weights,
// the water and the USDA values stay as they are). A steamed batter keeps its weight (FSANZ AUSNUT weight-change factor
// for cake-type desserts and puddings, steamed, +1%, taken as 0, as for khaman). Oil with no kind named is sunflower
// oil in tier 4 (assumed); coconut oil where a recipe names it.

// yeast_active_dry is for appam, defined exactly as tier 3's breads-1.mjs defines it for naan.
export const NEW_INGREDIENTS = {
  yeast_active_dry: { fdc: 175043, water: 5.08, rf: 'none' }, // Leavening agents, yeast, baker's, active dry
};

const PATHAN = { cite: 'Pathan et al., Scientific Reports 2023, doi:10.1038/s41598-023-33802-y (untreated chickpeas gain 75.65–77.75% in a 9 h soak, Table 1)', url: 'https://www.ebi.ac.uk/europepmc/webservices/rest/PMC10185522/fullTextXML' };
const FSANZ_STEAMED = { cite: 'FSANZ AUSNUT weight-change factors: cake-type desserts and puddings, steamed, +1%' };

export const DISHES = [
  {
    id: 'idli',
    name: 'Idli',
    aliases: [
      'idly', 'iddli', 'itli', 'plain idli', 'steamed idli', 'rice idli', 'soft idli', 'idli rice cake',
      'இட்லி', 'ಇಡ್ಲಿ', 'ఇడ్లీ', 'ഇഡ്ഡലി', 'इडली',
    ],
    group: 'South Indian tiffin',
    processing: 'processed',
    refined_carbs: true, // most of the carbohydrate is white (parboiled) rice
    // Per 2 cups idli rice, the batch in both recipes (Veg Recipes of India A, 240 ml cup stated; Padhu's Kitchen B,
    // cup unstated, so 240 ml): USDA parboiled rice, dry, 185 g a cup, 370 g, so B needs no scaling. Urad dal: ½ cup in
    // both, which A weighs itself at 120 g, and B at USDA's raw mungo beans, 207 g a cup, 103.5 g; mean 111.75 g. USDA
    // has whole urad (mungo beans) only, which stands in for the skinned whole urad both use. Thick poha: ¼ cup, which A
    // weighs at 20 g, and ⅓ cup (B, at A's own 80 g a cup, 26.7 g; USDA has no poha); mean 23.3 g. Fenugreek seed ¼ tsp
    // (A) and ½ tsp (B). Salt: 1 tsp rock salt (A) and 2 tsp sea salt (B); mean 9 g.
    batch: [
      ['parboiled_rice', 370], ['urad_raw', 111.75], ['poha', 23.3], ['fenugreek_seed', 1.39], ['salt', 9],
    ],
    cook: { grain: 'flour_boiled', legume: 'legume_boiled' },
    // No fat is cooked on: the moulds are only greased (left out). Chutney, sambar and podi with oil are their own lines.
    fat: null,
    yield: {
      water_g: 491.9,
      loss_pct: 0,
      how: 'Everything plus the water: to grind, ½ cup for the dal and ¾–1 cup for the rice (A, taken as the middle, 330 g) and 1 cup plus 3 tbsp for both (B, 285 g), mean 307.5 g; the 86.0 g the urad takes up in soaking (77% of 111.75 g, Pathan et al. 2023, chickpeas; urad assumed alike); and the 98.3 g the rice and poha take up (a quarter of their weight, assumed). Steamed batter keeps its weight (FSANZ steamed cake-type desserts +1%), as for khaman. The result, about 54% water, sits inside the range two lab studies measured in plain idli (Sridevi et al. 2010, 4:1 rice to dal: about 50–52% on day 1; Chelliah et al. 2017, 3:1 blend: 66%), towards the drier end because both recipes leave the grinding water "as required".',
    },
    servings: [
      { unit: 'idli', label: '1 idli', share: 1 / 30, source: 'Veg Recipes of India: 30 idli from 2 cups idli rice' },
      { unit: 'idli', label: '1 idli (USDA)', g: 38, source: 'USDA FNDDS 2021-2023, food 55702000 Idli (FDC 2708346): 1 item = 38 g' },
    ],
    estimated: 'The batter water includes what the rice and urad take up in soaking (the urad from a study of whole chickpeas, the rice assumed), and both recipes leave the grinding water partly to the cook, so a softer, wetter idli has a little less energy per 100 g than this.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Idli recipe (soft idlis)', url: 'https://www.vegrecipesofindia.com/idli-recipe-how-to-make-soft-idlis/' },
      { cite: "Padhu's Kitchen (Padhu Sankar), Idli dosa batter in a mixie", url: 'https://www.padhuskitchen.com/2018/07/how-to-make-idli-dosa-batter-in-mixie.html' },
      PATHAN,
      FSANZ_STEAMED,
      { cite: 'Sridevi et al., J Food Sci Technol 2010;47(5):557–563, doi:10.1007/s13197-010-0101-6 (moisture of idli, Table 4; a check)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3551100/' },
      { cite: 'Chelliah et al., J Food Sci Technol 2017;54(9):2626–2637, doi:10.1007/s13197-017-2621-9 (moisture of control idli, Table 1b; a check)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5583092/' },
      { cite: 'USDA FNDDS 2021-2023, food 55702000 Idli (FDC 2708346): portion weight', url: 'https://fdc.nal.usda.gov/food-details/2708346/nutrients' },
    ],
  },

  {
    id: 'rava-idli',
    name: 'Rava idli',
    aliases: [
      'rawa idli', 'sooji idli', 'suji idli', 'semolina idli', 'instant rava idli', 'rava idly',
      'ರವೆ ಇಡ್ಲಿ', 'ரவா இட்லி', 'रवा इडली', 'सूजी इडली',
    ],
    group: 'South Indian tiffin',
    processing: 'processed',
    refined_carbs: true, // the semolina is refined wheat
    // Per 175 g rava, Veg Recipes of India's batch (A), which weighs its 1 cup rava at 175 g. Indian Healthy Recipes
    // (B) uses 1 cup, which its author weighs on the page at 160 g, so B is scaled ×1.094. Yogurt ½ cup (A, 122.5 g)
    // and ¾ cup (B, 201 g scaled); mean 161.75 g. Cashews: 7–8 halved (A, taken as 7.5; USDA FNDDS 2707494 Cashews,
    // unroasted, 1 nut = 1.5 g, 11.25 g) and 1 tbsp chopped (marked optional, part of the dish) plus 4 whole set in the
    // moulds (B; USDA SR Legacy 170571 cashews 8.6 g a tbsp, 16.0 g scaled); mean 13.6 g. Chana dal, fried in the
    // tempering, counted as raw chickpeas (USDA 12.5 g a tbsp): 1 tsp (A) and ½ tbsp (B, 6.8 g scaled). Mustard seed
    // ½ tsp in both; cumin ½ tsp (A) and ¼ tsp (B). Ginger 1 tsp (A) and ¾ tsp (B; USDA 2 g a tsp). Green chilli 1 (A)
    // and 2 (B). Carrot, grated, marked optional in both but part of the dish: 2 tbsp (A) and 1 tsp (B; USDA 110 g a
    // cup grated). Coriander leaves 2 tbsp (A) and 2–3 tbsp (B, taken as the middle; USDA ¼ cup = 4 g). Salt ½ tsp (A)
    // and ⅓ tsp (B). ENO 1 tsp in both, counted by each card's own swap as ¼ tsp baking soda (1.15 g); B's lemon juice
    // is only for the soda version, so it is left out. Left out: curry leaves and hing.
    batch: [
      ['semolina', 175], ['yogurt', 161.75], ['cashews', 13.6], ['chickpeas_raw', 5.5], ['mustard_seed', 1.05],
      ['cumin', 0.81], ['ginger', 1.82], ['green_chilli', 6.4], ['carrot', 8.1], ['coriander_leaves', 2.37],
      ['salt', 2.6], ['baking_soda', 1.2],
    ],
    cook: { bread: 'flour_boiled', dairy: 'milk_heated', legume: 'legume_fried', veg: 'veg_steamed' },
    // The ghee that fries the tempering and roasts the rava is the cooking fat: 2 tbsp in both (A 25.6 g; B 25.6 g,
    // 28.0 g scaled); mean 26.8 g. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'ghee', g: 26.8, heavy_factor: 2 },
    yield: {
      water_g: 161.2,
      loss_pct: 0,
      how: 'Everything plus the water: ½–¾ cup (A, taken as the middle, 150 g) and ½ cup plus 2–3 tbsp (B, taken as the middle, 157.5 g, 172.3 g scaled), mean 161.2 g. Steamed batter keeps its weight (FSANZ steamed cake-type desserts +1%), as for tier 1’s rava dhokla.',
    },
    servings: [
      { unit: 'idli', label: '1 rava idli', share: 1 / 10, source: 'Veg Recipes of India: 10 rava idli from 175 g rava' },
      { unit: 'idli', label: '1 large rava idli', share: 1 / 8.75, source: 'Indian Healthy Recipes: 8 rava idli from 160 g rava, 8.75 per 175 g' },
    ],
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Rava idli (quick rava idli)', url: 'https://www.vegrecipesofindia.com/rava-idli-recipe-quick-rava-idli/' },
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Rava idli', url: 'https://www.indianhealthyrecipes.com/rava-idli-recipe/' },
      FSANZ_STEAMED,
      { cite: 'USDA FNDDS 2021-2023, food 2707494 Cashews, unroasted: 1 nut = 1.5 g', url: 'https://fdc.nal.usda.gov/food-details/2707494/measures' },
    ],
  },

  {
    id: 'appam',
    name: 'Appam',
    aliases: [
      'kerala appam', 'palappam', 'paalappam', 'vellayappam', 'vellappam', 'lace appam', 'hoppers', 'rice hoppers',
      'അപ്പം', 'പാലപ്പം', 'ஆப்பம்', 'अप्पम',
    ],
    group: 'South Indian tiffin',
    processing: 'processed',
    refined_carbs: true, // white rice and sugar
    // Per 1.5 cups raw rice, Veg Recipes of India's batch (A, 240 ml cup stated; USDA raw long-grain rice 185 g a cup,
    // 277.5 g). Kannamma Cooks (B) uses 2 cups (its author says on the page that her cup is 240 ml; 370 g), so B is scaled ×0.75. Thick poha ¼ cup (A only, at A's own
    // weight from its idli card, 20 g), counted at half. Fresh coconut ½ cup in both (USDA shredded 80 g a cup; 40 g and
    // 30 g scaled); B blends it with water and strains it into coconut milk, counted here as the coconut itself.
    // Sugar 2 tbsp in both (25.2 g; 18.9 g scaled). Salt ½ tsp (A) and 1½ tsp (B, 6.75 g scaled). Yeast ½ tsp instant
    // (A) and ¾ tsp active dry (B; USDA active dry yeast 4 g a tsp, 2.25 g scaled), both counted as USDA's active dry.
    batch: [
      ['rice', 277.5], ['poha', 10], ['coconut_fresh', 35], ['sugar', 22.05], ['salt', 4.9], ['yeast_active_dry', 2.1],
    ],
    cook: { grain: 'flour_baked' },
    // No fat in either recipe: B cooks dry, and A smears a little oil on the pan only for a pan that isn't non-stick
    // (unmeasured, left out like a steamer plate's greasing).
    fat: null,
    yield: {
      eaten_change_pct: -11,
      water_g: 521.9,
      how: 'Everything plus the water: A grinds with ¾ cup (180 g) and its rice takes up 74 g in soaking (a quarter of the rice and poha, assumed), 254 g; B grinds with 1 cup, cooks 1 cup into the porridge, proofs the yeast in ½ cup and strains the coconut with 1½ cups (960 g, all taken to reach the batter, assumed), plus 92.5 g taken up in soaking, 789 g scaled; mean 521.9 g. Cooked covered in the pan, it loses 11% of that weight: FSANZ AUSNUT pancakes and crepes, fried, −11%, the same as Bognár 2002’s wheat pancake pan-fried (0.89). Appam is a pancake of another batter, so the factor is a neighbour, used as an assumption.',
    },
    servings: [
      { unit: 'piece', label: '1 appam', share: 1 / 15, source: 'Veg Recipes of India: 15 appam from 1.5 cups rice; Kannamma Cooks: 20 from 2 cups, the same' },
    ],
    estimated: 'The two recipes thin the batter very differently (B with almost three times A’s water), so the cooked weight, and with it the energy per 100 g, rests on their mean and on a pancake factor; a single appam is better set, since both recipes make 15 from 277.5 g rice.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Appam (Kerala appam)', url: 'https://www.vegrecipesofindia.com/appam-recipe-kerala-appam/' },
      { cite: 'Kannamma Cooks, Kerala appam (palappam)', url: 'https://www.kannammacooks.com/kerala-appam-kerala-palappam-recipe/' },
      { cite: 'Veg Recipes of India, Idli recipe: thick poha, ¼ cup = 20 g', url: 'https://www.vegrecipesofindia.com/idli-recipe-how-to-make-soft-idlis/' },
      { cite: 'FSANZ AUSNUT weight-change factors: pancakes and crepes, sweet, savoury or stuffed, fried, −11%' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): pancake, wheat flour, pan fried, 0.89' },
    ],
  },

  {
    id: 'idiyappam',
    name: 'Idiyappam',
    aliases: [
      'idiappam', 'idiyapam', 'string hoppers', 'string hopper', 'nool puttu', 'noolputtu', 'noolappam',
      'rice sevai', 'akki shavige', 'ottu shavige', 'இடியாப்பம்', 'ഇടിയപ്പം', 'इडियप्पम',
    ],
    group: 'South Indian tiffin',
    processing: 'processed',
    refined_carbs: true, // white rice flour
    // Per 130 g rice flour, Veg Recipes of India's batch (A), which weighs its 1 cup at 130 g. Hebbar's Kitchen (B)
    // uses 2 cups (USDA rice flour 158 g a cup, 316 g), so B is scaled ×0.411. Salt ¼ tsp (A) and ½ tsp (B, 1.23 g
    // scaled). Oil boiled in the water is part of the dough: none (A) and 1 tsp (B, 1.85 g scaled), counted at half.
    // A's grated coconut is an optional topping sprinkled on the nests, so it is left out.
    batch: [['rice_flour', 130], ['oil_in_dough_sunflower', 0.93], ['salt', 1.37]],
    cook: { flour: 'flour_boiled' },
    // No fat is cooked on: the press and the plates are only greased (left out).
    fat: null,
    yield: {
      water_g: 301,
      loss_pct: 0,
      how: 'Everything plus the hot water kneaded in: 1.25–1.3 cups (A, taken as the middle, 306 g) and 3 cups added until the dough is moist (B, 720 g, 296 g scaled), mean 301 g; the steamed dough keeps its weight (FSANZ steamed cake-type desserts +1%, taken as 0; what boils off while the water heats is taken as nothing, assumed). The result, about 73% water, matches USDA’s analysed cooked rice noodles (SR Legacy 168914, 73.8%), the nearest food.',
    },
    servings: [
      { unit: 'piece', label: '1 idiyappam (one nest)', share: 1 / 12, source: 'Veg Recipes of India: 12 idiyappam from 130 g rice flour' },
    ],
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Idiyappam (nool puttu)', url: 'https://www.vegrecipesofindia.com/idiyappam-recipe-nool-puttu/' },
      { cite: "Hebbar's Kitchen, Idiyappam (string hoppers)", url: 'https://hebbarskitchen.com/idiyappam-recipe-string-hopper-recipe/' },
      FSANZ_STEAMED,
      { cite: 'USDA SR Legacy 168914 Rice noodles, cooked: 73.8% water (a check)' },
    ],
  },

  {
    id: 'puttu',
    name: 'Puttu',
    aliases: [
      'kerala puttu', 'rice puttu', 'arisi puttu', 'steamed rice and coconut cylinders',
      'പുട്ട്', 'புட்டு', 'पुट्टू',
    ],
    group: 'South Indian tiffin',
    processing: 'processed',
    refined_carbs: true, // white rice flour
    // Per 1 cup puttu flour (roasted rice flour, USDA rice flour 158 g a cup), Veg Recipes of India's batch (A).
    // Hebbar's Kitchen (B) uses 2 cups, so B is scaled ×0.5. Fresh coconut layered through the puttu: ½ cup (A) and 1
    // cup (B, 40 g scaled; USDA shredded coconut meat 80 g a cup); 40 g in both. Salt ⅓ tsp (A, 2 g) and ¼ tsp (B,
    // 0.75 g scaled).
    batch: [['rice_flour', 158], ['coconut_fresh', 40], ['salt', 1.38]],
    cook: { flour: 'flour_boiled' },
    fat: null, // steamed; nothing is cooked on
    yield: {
      water_g: 92.5,
      loss_pct: 0,
      how: 'Everything plus the water sprinkled into the flour: ⅓ cup (A, 80 g) and ¾–1 cup (B, taken as the middle, 210 g, 105 g scaled), mean 92.5 g. Steamed, it keeps its weight (FSANZ steamed cake-type desserts +1%, taken as 0, as for khaman).',
    },
    servings: [
      { unit: 'piece', label: '1 puttu (one log from the maker)', share: 1 / 2, source: "Veg Recipes of India: 2 large puttu from 1 cup flour; Hebbar's Kitchen: 4 from 2 cups" },
    ],
    estimated: 'Puttu flour is roasted, so it is a little drier than the raw rice flour USDA analysed: the puttu may carry slightly more energy per 100 g than this.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Puttu', url: 'https://www.vegrecipesofindia.com/puttu-recipe/' },
      { cite: "Hebbar's Kitchen, Kerala puttu in a puttu maker", url: 'https://hebbarskitchen.com/kerala-puttu-recipe-puttu-maker/' },
      FSANZ_STEAMED,
    ],
  },

  {
    id: 'kuzhi-paniyaram',
    name: 'Kuzhi paniyaram',
    aliases: [
      'kuzhipaniyaram', 'paniyaram', 'kara paniyaram', 'kara kuzhi paniyaram', 'masala paniyaram',
      'paddu', 'guliyappa', 'gunta ponganalu', 'ponganalu', 'appe', 'savoury appe',
      'குழிப்பணியாரம்', 'ಪಡ್ಡು', 'पनियारम',
    ],
    group: 'South Indian tiffin',
    processing: 'processed',
    refined_carbs: true, // white rice
    // Two recipes that grind their own batter from rice and urad and measure the oil in the pan. Per 185 g rice,
    // Subbu's Kitchen's batch (A: ½ cup raw and ½ cup parboiled rice, USDA 185 g a cup for both). Kannamma Cooks (B)
    // uses ¾ cup idli rice and ¼ cup raw rice in its stated 250 ml cup (192.7 g), so B is scaled ×0.960. Parboiled
    // rice 92.5 g (A) and 138.7 g (B scaled); raw rice 92.5 g and 46.3 g. Urad dal ¼ cup (A) and ⅓ cup (B; USDA raw
    // mungo beans 207 g a cup, the whole urad standing in for both; 69.0 g scaled); mean 60.4 g. Fenugreek ¼ tsp in
    // both. Salt: A's is "as needed", so B's 1 tsp. Onion 1 in both (USDA medium 110 g). Green chilli 2 (A) and 3 (B).
    // Chana dal, fried in the tempering, as raw chickpeas (USDA 12.5 g a tbsp): 1 tbsp (A) and 1 tsp (B). Mustard
    // seed 1 tsp (A) and ¼ tsp (B). B alone, each at half: cumin ¼ tsp, ½ cup shredded coconut (USDA 80 g a 240 ml
    // cup), 4 sprigs coriander (USDA 9 sprigs = 20 g), and ⅓ cup each of carrot (USDA chopped 128 g a cup), beans
    // (USDA 100 g a cup) and peas (USDA 145 g a cup), boiled before they go in. The tempering oil is part of the
    // batter: 1 tsp oil (A, 4.5 g) and 1 tbsp coconut oil (B, 13.1 g scaled), mean 8.8 g, counted as sunflower oil,
    // the oil most paniyaram recipes name ("oil"). Curry leaves and hing are left out.
    batch: [
      ['parboiled_rice', 115.6], ['rice', 69.4], ['urad_raw', 60.4], ['fenugreek_seed', 0.91], ['salt', 5.76],
      ['onion', 107.8], ['green_chilli', 9.76], ['chickpeas_raw', 8.25], ['mustard_seed', 1.24], ['cumin', 0.25],
      ['coconut_fresh', 20], ['coriander_leaves', 4.3], ['carrot', 21.3, 'veg_boiled_drained'],
      ['green_beans', 16.7, 'veg_boiled_drained'], ['peas', 24.2, 'veg_boiled_drained'],
      ['oil_in_base_sunflower', 8.8],
    ],
    cook: { grain: 'flour_sauteed', legume: 'legume_fried', veg: 'veg_stirfry' },
    // The oil in the pan's holes is the oil level: A lists ¼ cup for cooking the paniyaram (54.4 g; its method puts
    // ½ tsp in each hole) and B puts ¾ tsp in each of 40–45 holes (taken as the middle, 42.5: 143.4 g, 137.7 g scaled);
    // mean 96.0 g. A names sesame (gingelly) oil and B only vegetable oil, so the named fat is taken: sesame oil, with
    // B's grams counted as it. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'sesame_oil', g: 96, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -11,
      water_g: 242.2,
      how: 'Neither recipe measures the water the batter is ground with, so it is taken from this file’s idli, the same batter: the two idli recipes grind with 307.5 g of water per 505 g of rice, urad and poha (0.609 g a gram, assumed alike here), 149.4 g for 245.4 g; plus what the grains take up in soaking, 46.3 g for the rice (a quarter, assumed) and 46.5 g for the urad (77%, Pathan et al. 2023, chickpeas; urad assumed alike); 242.2 g. Everything that goes in, the oil included, then loses 11%: FSANZ AUSNUT pancakes and crepes, fried, −11%, a pan-cooked batter, used here as an assumption (a neighbour, not paniyaram itself).',
    },
    servings: [
      { unit: 'piece', label: '1 paniyaram', share: 1 / 40.8, source: 'Kannamma Cooks: 40–45 paniyaram from 192.7 g rice, 40.8 per 185 g' },
      { unit: 'plate', label: '1 plate', share: 1 / 4, source: "Subbu's Kitchen: serves 4 from 185 g rice" },
    ],
    estimated: 'The batter water is borrowed from the idli recipes (neither paniyaram recipe measures it), and the cooking loss is a pancake factor, so the energy per 100 g is less certain than the oil per paniyaram. The two recipes put different amounts of oil in each hole (A ½ tsp, B ¾ tsp) and list very different totals (A ¼ cup for the batch, B ¾ tsp × 40–45 holes), so normal is their mean and heavy (×2) goes beyond either.',
    sources: [
      { cite: "Subbu's Kitchen, Kuzhi paniyaram", url: 'https://www.subbuskitchen.com/kuzhi-paniyaram/' },
      { cite: 'Kannamma Cooks, Vegetable kuzhi paniyaram (paniyaram batter)', url: 'https://www.kannammacooks.com/kuzhi-paniyaram-paniyaram-batter-recipe/' },
      PATHAN,
      { cite: 'FSANZ AUSNUT weight-change factors: pancakes and crepes, sweet, savoury or stuffed, fried, −11%' },
    ],
  },
];
