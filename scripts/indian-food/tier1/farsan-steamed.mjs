// Tier 1, Gujarati: steamed and pan-cooked farsan. Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier1/farsan-steamed.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g a tablespoon and 4.5 g a teaspoon, mustard seed 2.0 g a teaspoon, turmeric 3.0 g, baking soda
// 4.6 g, yogurt 245 g a cup, so 15.3 g a tablespoon); any other measure names its USDA food. Cups are 240 ml unless a
// recipe says otherwise. Greasing oil for a steamer plate is left out of every steamed dish (a smear that stays on the
// plate), as in khaman; handvo's 2 tbsp in the baking tin fries its crust, so that one is counted. Fruit salt (ENO) is counted as its baking soda by Foodviva's own swap: 1 tsp ENO or ⅓ tsp soda (1.5 g).
// Ginger-green chilli paste is counted as half ginger and half chilli (assumed split), at USDA's ginger 2 g a
// teaspoon, so 6 g a tablespoon (as the pilot weighs ginger paste).
//
// Soaked pulses: a soaked dal takes up water before it is ground, and that water is in the batter. Pathan et al.
// 2023 (Scientific Reports, doi:10.1038/s41598-023-33802-y, Table 1) soaked six untreated chickpea cultivars in water
// at room temperature for 9 h: they gained 75.65–77.75% of their dry weight, mean 77.0%. Every soaked dal here is
// taken to take up 77% of its dry weight (urad, moong and toor assumed alike). Those were whole seeds; split dal hydrates faster, so a 4–8 h soak is taken
// to reach about the same (assumed). Soaked rice is taken to take up a quarter of its dry weight (assumed: no
// published figure was found). Steamed batter then keeps its weight (FSANZ AUSNUT weight-change factor for
// cake-type desserts and puddings, steamed, +1%; taken as 0, as for khaman).

// tuvar_raw is the raw form for a batter that is ground, not boiled, patterned on moong_raw and urad_raw in
// ingredients.mjs; baking_powder is for handvo and dudhi muthiya.
export const NEW_INGREDIENTS = {
  tuvar_raw: { fdc: 172436, water: 10.6, rf: 'legume' }, // Pigeon peas (red gram), mature seeds, raw (tuvar dal soaked and ground)
  baking_powder: { fdc: 172803, water: 5, rf: 'none' }, // Leavening agents, baking powder, double-acting, sodium aluminum sulfate
};

export const DISHES = [
  {
    id: 'vatidal-khaman',
    name: 'Vatidal khaman',
    aliases: [
      'vati dal khaman', 'vati dal na khaman', 'vatidal na khaman', 'vateli dal na khaman', 'vateli dal khaman',
      'surti khaman', 'surati khaman', 'chana dal khaman', 'chana dal dhokla', 'વાટીદાળ ખમણ', 'વાટી દાળના ખમણ',
      'સુરતી ખમણ', 'वाटी दाल खमण', 'सूरती खमण',
    ],
    group: 'Farsan, steamed',
    processing: 'processed',
    refined_carbs: false,
    // Per 1 cup chana dal in both recipes (Foodviva A, Bhavna's Kitchen B), counted as USDA raw chickpeas, 200 g a
    // cup, so B needs no scaling. Yogurt: 2 tbsp sour curd (A, 30.6 g); B adds 1–1½ tbsp when blending (taken as the
    // middle) and 1 tbsp after fermenting, 2¼ tbsp (34.5 g); mean 32.5 g. Ginger-chilli paste 1 tbsp in both (3 g
    // ginger, 3 g chilli). A's tempering adds 4–5 chopped green chillies (taken as 4.5 × 4 g), counted at half.
    // Lemon juice 1 tsp (A; USDA 244 g a cup) and lime juice 1 tbsp (B, marked optional but part of the batter; USDA
    // 242 g a cup), each at half. Turmeric ⅛ tsp (A); B's pinch takes A's amount. ENO 1 tsp in both. Mustard seed
    // ½ tsp (A) and 1 tbsp (B). Coriander leaves 2 tbsp in both (USDA ¼ cup = 4 g). Oil in the batter is part of the
    // khaman: none (A) and 1½–2 tbsp when blending (taken as 1¾) plus 1½ tbsp after fermenting (B, 44.2 g); mean 22.1
    // g. Salt: both say "to taste", so 6 g, about 1% of the cooked weight (salt assumed). Hing is left out.
    batch: [
      ['chickpeas_raw', 200], ['yogurt', 32.5], ['ginger', 3], ['green_chilli', 12], ['lemon_juice', 2.5],
      ['lime_juice', 7.6], ['turmeric', 0.4], ['baking_soda', 1.5], ['mustard_seed', 3.5], ['coriander_leaves', 2],
      ['salt', 6], ['oil_in_dough', 22.1],
    ],
    cook: { legume: 'legume_boiled', dairy: 'milk_heated', veg: 'veg_boiled' },
    // The vaghar is the oil level: 1 tbsp (A, 13.6 g) and 2 tbsp (B, 27.2 g), mean 20.4 g. No kind named, so
    // groundnut oil. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 20.4, heavy_factor: 2 },
    yield: {
      water_g: 304,
      loss_pct: 0,
      how: 'Everything plus the water: 1 cup to grind (A) and ¼ cup (B), mean 150 g, and the 154 g the dal takes up in soaking (77% of 200 g, Pathan et al. 2023, whole chickpeas soaked 9 h; split dal assumed alike). Steamed batter keeps its weight (FSANZ steamed cake-type desserts +1%), as for khaman.',
    },
    servings: [{ unit: 'plate', label: '1 plate', share: 1 / 4, source: 'Foodviva: serves 4 from 1 cup chana dal' }],
    estimated: 'The batter water includes the water the dal takes up in soaking, taken from a study of whole chickpeas; split chana dal may take up a little more or less.',
    sources: [
      { cite: 'Foodviva, Vati dal khaman dhokla', url: 'https://foodviva.com/snacks-recipes/vati-dal-khaman-dhokla-recipe' },
      { cite: "Bhavna's Kitchen, Vateli dal na khaman", url: 'https://bhavnaskitchen.com/wprm_print/vateli-dal-na-khaman' },
      { cite: 'Pathan et al., Scientific Reports 2023, doi:10.1038/s41598-023-33802-y (untreated chickpeas gain 75.65–77.75% in a 9 h soak, Table 1)', url: 'https://www.ebi.ac.uk/europepmc/webservices/rest/PMC10185522/fullTextXML' },
      { cite: 'FSANZ AUSNUT weight-change factors: cake-type desserts and puddings, steamed, +1%' },
    ],
  },

  {
    id: 'white-dhokla',
    name: 'White dhokla',
    aliases: [
      'idada', 'idra', 'idla', 'idada dhokla', 'khatta dhokla', 'white khatta dhokla', 'safed dhokla', 'rice dhokla',
      'ઈદડા', 'ઇદડા', 'ઈદરા', 'સફેદ ઢોકળા', 'ખાટા ઢોકળા', 'सफेद ढोकला', 'खट्टा ढोकला', 'इदडा',
    ],
    group: 'Farsan, steamed',
    processing: 'processed',
    refined_carbs: true, // most of the carbohydrate is white rice
    // Per ¾ cup rice, Mayuri's Jikoni's batch (A; USDA raw long-grain rice 185 g a cup, 138.8 g). Magic of Indian
    // Rasoi (B) uses 1 cup rice in its own 237 ml cup (182.7 g), so B is scaled ×0.7595. Urad dal ¼ cup (A, USDA raw
    // mungo beans 207 g a cup, 51.8 g) and ½ cup (B, 77.6 g scaled); mean 64.7 g. A alone adds 2 tbsp each of moong
    // dal (USDA 13 g a tbsp) and chana dal (USDA raw chickpeas 12.5 g a tbsp) and ¼ tsp fenugreek seed, each at half.
    // Yogurt ½ cup (A) and ¼ cup (B, 45.9 g scaled). Ginger: 1 tsp paste (A, USDA 2 g a tsp) and 1 inch (B, taken as
    // 6 g an inch as in the pilot's chhaas, assumed; 4.6 g scaled). Green chilli: 1 tsp paste (A, USDA ½ cup chopped
    // = 75 g, so 3.1 g) plus 1 sliced in the tempering (A, marked optional, 4 g), and 2–3 (B, taken as 2.5 × 4 g;
    // 7.6 g scaled). Salt 1 tsp (A) and 1½ tsp (B, 6.8 g scaled). ENO ½ tsp (A) and 1 tsp (B). On top before steaming:
    // ¼–⅓ tsp chilli powder (A, taken as the middle; at half) and ½ tsp coarse black pepper (A, USDA 2.3 g a tsp); B's
    // pepper is "as required", so A's amount is used. Tempering seeds: sesame 1 tbsp, cumin ½ tsp (A only, at half),
    // mustard ½ tsp (A) and ¼ tsp (B). Coriander leaves 2 tbsp in both (USDA ¼ cup = 4 g). Oil in the batter is part
    // of the dhokla: 1 tbsp (A) and 2 tbsp (B, 20.7 g scaled); mean 17.2 g. Left out: hing and curry leaves.
    batch: [
      ['rice', 138.8], ['urad_raw', 64.7], ['moong_raw', 13], ['chickpeas_raw', 12.5], ['fenugreek_seed', 0.5],
      ['yogurt', 84.2], ['ginger', 3.3], ['green_chilli', 7.4], ['salt', 6.4], ['baking_soda', 1],
      ['chilli_powder', 0.3], ['black_pepper', 1.2], ['sesame', 4.5], ['cumin', 0.5], ['mustard_seed', 0.7],
      ['coriander_leaves', 1.8], ['oil_in_dough', 17.2],
    ],
    cook: { grain: 'flour_boiled', legume: 'legume_boiled', dairy: 'milk_heated', veg: 'veg_boiled' },
    // The vaghar poured over the steamed dhokla is the oil level: 2 tbsp (A, 27.2 g) and 4 tbsp (B, 54.4 g, 41.3 g
    // scaled); mean 34.3 g. No kind named, so groundnut oil. Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'groundnut_oil', g: 34.3, heavy_factor: 2 },
    yield: {
      water_g: 222,
      loss_pct: 0,
      how: 'Everything plus the water: to grind, ⅓–½ cup (A, taken as the middle, 100 g) and ¾ cup listed in B’s 237 ml cup (135 g scaled), mean 118 g; the 69 g the three dals take up in soaking (77% of 90 g, Pathan et al. 2023, chickpeas; urad and moong assumed alike); and the 35 g the rice takes up (a quarter of its weight, assumed). Steamed batter keeps its weight (FSANZ steamed cake-type desserts +1%), as for khaman.',
    },
    servings: [{ unit: 'plate', label: '1 plate', share: 1 / 4, source: "Mayuri's Jikoni: serves 4 from ¾ cup rice" }],
    estimated: 'The batter water includes what the rice and dals take up in soaking: the dals from a study of whole chickpeas, the rice assumed. Both recipes leave the grinding water partly to the cook.',
    sources: [
      { cite: "Mayuri's Jikoni, White dhokla (idada, idra)", url: 'https://mayuris-jikoni.com/wprm_print/white-dhokla-idada-idra' },
      { cite: 'Magic of Indian Rasoi, Idla (white dhokla)', url: 'https://www.magicofindianrasoi.com/2018/03/idla-white-dhokla-famous-gujarati-farsan-recipe.html' },
      { cite: 'Pathan et al., Scientific Reports 2023, doi:10.1038/s41598-023-33802-y (untreated chickpeas gain 75.65–77.75% in a 9 h soak, Table 1)', url: 'https://www.ebi.ac.uk/europepmc/webservices/rest/PMC10185522/fullTextXML' },
      { cite: 'FSANZ AUSNUT weight-change factors: cake-type desserts and puddings, steamed, +1%' },
    ],
  },

  {
    id: 'rava-dhokla',
    name: 'Rava dhokla',
    aliases: [
      'rawa dhokla', 'sooji dhokla', 'suji dhokla', 'semolina dhokla', 'instant rava dhokla', 'rava dhokla instant',
      'રવા ઢોકળા', 'રવાના ઢોકળા', 'સોજીના ઢોકળા', 'रवा ढोकला', 'सूजी ढोकला', 'सूजी का ढोकला',
    ],
    group: 'Farsan, steamed',
    processing: 'processed',
    refined_carbs: true, // the semolina is refined wheat
    // Per 180 g rava, Cook with Manali's batch (A), which weighs its rava (1 cup, 180 g) and yogurt (1 cup, 240 g).
    // Foodviva (B, 1 cup rava, USDA semolina 167 g a cup) is scaled ×1.078. Yogurt: 240 g (A) and 1 cup (B, 264 g
    // scaled). Green chilli: 1–2 minced in the batter (taken as 1.5 × 4 g) and 2 sliced in the tadka (A, 14 g), 1
    // small in the tempering (B, 4.3 g scaled). Salt: A's ¾ tsp; B says "to taste", so A's amount. A alone adds 1 tsp
    // minced ginger (USDA 2 g a tsp), ½ tsp sugar and ¼ tsp citric acid, counted by the card's own swap as ½ tbsp lime
    // juice (USDA 242 g a cup), each at half. ENO 1 tsp in both. Tempering seeds: mustard 1 tsp (A) and ½ tsp (B),
    // sesame 1 tsp (A) and ½ tsp (B; USDA 9 g a tbsp), cumin ½ tsp (B only, at half). Coriander leaves 1 tbsp in both
    // (USDA ¼ cup = 4 g). Oil in the batter is part of the dhokla: 2 tsp (A) and 1 tsp (B, 4.9 g scaled); mean 6.9 g.
    // Curry leaves are left out.
    batch: [
      ['semolina', 180], ['yogurt', 252.1], ['ginger', 1], ['green_chilli', 9.2], ['salt', 4.5], ['sugar', 1.05],
      ['lime_juice', 3.8], ['baking_soda', 1.6], ['mustard_seed', 1.5], ['sesame', 2.3], ['cumin', 0.6],
      ['coriander_leaves', 1], ['oil_in_dough', 6.9],
    ],
    cook: { bread: 'flour_boiled', dairy: 'milk_heated', veg: 'veg_boiled' },
    // The tempering is the oil level: 1 tbsp in both (13.6 g; B's ×1.078 is 14.7 g); mean 14.1 g. A names avocado oil
    // for the batter only; the tempering oil has no kind, so groundnut oil. Heavy is ×2 (assumed: no published
    // restaurant figure found).
    fat: { type: 'groundnut_oil', g: 14.1, heavy_factor: 2 },
    yield: {
      water_g: 148,
      loss_pct: 0,
      how: 'Everything plus the water: ¾ cup in the batter and 2 tbsp poured on with the tadka (A, 210 g) and ⅓ cup (B, 86 g scaled), mean 148 g. Steamed batter keeps its weight (FSANZ steamed cake-type desserts +1%), and the tadka water soaks in, as for khaman.',
    },
    servings: [{ unit: 'plate', label: '1 plate', share: 1 / 4, source: 'Cook with Manali: serves 4 from 180 g rava' }],
    sources: [
      { cite: 'Cook with Manali, Soft and fluffy rava dhokla (sooji dhokla)', url: 'https://www.cookwithmanali.com/rava-dhokla/' },
      { cite: 'Foodviva, Rava dhokla', url: 'https://foodviva.com/snacks-recipes/rava-dhokla-recipe' },
      { cite: 'FSANZ AUSNUT weight-change factors: cake-type desserts and puddings, steamed, +1%' },
    ],
  },

  {
    id: 'khandvi',
    name: 'Khandvi',
    aliases: [
      'khandvi rolls', 'gujarati khandvi', 'besan khandvi', 'patuli', 'paturi', 'suralichi vadi', 'surali chi vadi',
      'gram flour rolls', 'chickpea flour rolls', 'ખાંડવી', 'खांडवी', 'सुरळीची वडी', 'पाटुली',
    ],
    group: 'Farsan, steamed',
    processing: 'processed',
    refined_carbs: false,
    // Per 1 cup besan, Mayuri's Jikoni's batch (A; USDA 92 g a cup). Foodviva (B) uses ½ cup in its own 250 ml cup
    // (47.9 g), so B is scaled ×1.92. B's liquid is 1 cup sour buttermilk (USDA buttermilk 245 g a cup, 255 g; 490 g
    // scaled); Gujarati chhaas is curd thinned with water, so it is counted as yogurt and water in the pilot chhaas's
    // proportions, 245 g yogurt to 520 g water (assumed: B doesn't say how thin), 157 g yogurt and 333 g water. A uses
    // 1 cup yogurt (245 g) and 1½ cups water; yogurt mean 201 g. A alone has ¼ tsp garlic paste (USDA 2.8 g a tsp)
    // and 1 tsp ginger (USDA 2 g a tsp), each at half. Green chilli: ½ tsp paste (USDA ½ cup chopped = 75 g, 1.6 g)
    // and 1–2 chopped (taken as 1.5 × 4 g) in A, 1–2 in B (11.5 g scaled). Turmeric ¼ tsp in both. Salt: A's ½–¾ tsp,
    // taken as the middle; B says "to taste", so A's amount. Tempering seeds: mustard 1 tsp (A) and ½ tsp (B),
    // sesame 1 tsp and cumin ½ tsp (B only, at half). Coconut 2 tbsp in both (A's first choice fresh, B scraped:
    // fresh coconut, USDA 80 g a cup shredded, 10 g). Coriander leaves 2 tbsp (A) and 4 tbsp (B; USDA ¼ cup = 4 g).
    // Left out: hing and curry leaves. Oil to grease the plates is left out (neither gives an amount for it).
    batch: [
      ['besan', 92], ['yogurt', 201], ['garlic', 0.35], ['ginger', 1], ['green_chilli', 9.5], ['turmeric', 1.1],
      ['salt', 3.75], ['mustard_seed', 2], ['sesame', 2.9], ['cumin', 1], ['coconut_fresh', 14.6],
      ['coriander_leaves', 4.8],
    ],
    cook: { flour: 'flour_boiled', dairy: 'milk_heated', veg: 'veg_boiled' },
    // The vaghar poured over the rolls is the oil level: 2 tbsp (A, 27.2 g) and 2 tbsp (B, 52.2 g scaled; B's list
    // has 2 tsp more, which its method uses to grease the plate); mean 39.7 g. No kind named, so groundnut oil. Heavy
    // is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 39.7, heavy_factor: 2 },
    yield: {
      water_g: 347,
      loss_pct: 12,
      how: 'Everything plus the water (A’s 1½ cups, 360 g; the water in B’s buttermilk, 333 g; mean 347 g), less 12% boiled off while the batter is stirred thick for 8–15 minutes: Bognár 2002 gives semolina pudding 0.88 ± 0.04, the nearest published figure for a starch batter cooked thick (its use here is an assumption).',
    },
    servings: [{ unit: 'plate', label: '1 plate', share: 1 / 4, source: "Mayuri's Jikoni: serves 4 from 1 cup besan" }],
    sources: [
      { cite: "Mayuri's Jikoni, Khandvi (Gujarati savoury snack)", url: 'https://mayuris-jikoni.com/2013/03/10/khandvi-gujarati-snack/' },
      { cite: 'Foodviva, Khandvi', url: 'https://foodviva.com/snacks-recipes/khandvi-recipe/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): semolina pudding, 0.88' },
    ],
  },

  {
    id: 'handvo',
    name: 'Handvo',
    aliases: [
      'handvo cake', 'gujarati handvo', 'vegetable handvo', 'mixed dal handvo', 'baked handvo', 'handwo',
      'ondhvo', 'savoury lentil cake', 'હાંડવો', 'हांडवो', 'हांडवा',
    ],
    group: 'Farsan, steamed',
    processing: 'processed',
    refined_carbs: true, // white rice, the brown sugar and the semolina are about 53% of the carbohydrate
    // Per 200 g rice, Sanjana Feasts' batch (A), which weighs everything in grams. Foodviva (B, 1 cup rice, USDA raw
    // long-grain 185 g a cup) is scaled ×1.081. Chana dal 100 g (A) and ½ cup (B, USDA raw chickpeas 200 g a cup, 108 g
    // scaled); toor dal 100 g (A) and ¼ cup (B, USDA raw pigeon peas 205 g a cup, 55.4 g scaled); B alone 2 tbsp urad
    // dal (USDA 207 g a cup), at half. Yogurt 200 g (A) and ½ cup (B, 132 g scaled). Lemon juice 1½ tbsp (A) and 1 tsp
    // (B; USDA 244 g a cup). Ginger: 1 tbsp paste (A, 6 g); green chilli: 1 tbsp paste (A, USDA ½ cup chopped = 75 g,
    // so 9.4 g); B's 1 tsp ginger-chilli paste (optional, part of the batter) is 1 g of each. Salt: A's 2 tsp; B says
    // "to taste", so A's amount. Turmeric 1 tsp (A) and ¼ tsp (B). Baking soda 1 tsp (A) and ½ tsp (B). A alone: 3 tbsp
    // brown sugar (USDA 4.6 g a tsp packed; the jaggery key is USDA brown sugar), 1 tbsp coarse semolina (USDA 167 g a
    // cup), 2 garlic cloves (optional), 1 tsp baking powder (USDA 4.6 g a tsp), 1 tbsp besan (USDA 92 g a cup), and
    // 125 g potato, 125 g onion, 30 g sweetcorn and 25 g peanuts (optional), each at half. Vegetables in both: carrot
    // 60 g (A) and 1 grated (B, USDA medium 61 g, 65.9 g scaled); courgette or dudhi 60 g (A) and ½ cup grated bottle
    // gourd (B, USDA ½ cup = 58 g, assumed alike grated; 62.7 g scaled); peas 30 g (A) and ½ cup (B, USDA 145 g a cup,
    // 78.4 g scaled). Tempering seeds: mustard 2 tsp (A) and 1½ tsp (B), sesame 1 tsp (A) and 3 tsp (B), cumin 1½ tsp
    // (B only, at half). Oil stirred into the batter is part of the handvo: 1 tsp (B only, at half). Left out: ten
    // fenugreek seeds (A, well under 1 g), hing and curry leaves.
    batch: [
      ['rice', 200], ['chickpeas_raw', 104.05], ['tuvar_raw', 77.7], ['urad_raw', 7], ['yogurt', 166.2],
      ['lemon_juice', 14.2], ['ginger', 3.5], ['green_chilli', 5.2], ['salt', 12], ['turmeric', 1.9],
      ['baking_soda', 3.5], ['jaggery', 20.7], ['semolina', 5.2], ['garlic', 3], ['baking_powder', 2.3], ['besan', 2.9],
      ['potato', 62.5], ['onion', 62.5], ['corn', 15], ['peanuts', 12.5], ['carrot', 63], ['bottle_gourd', 61.4],
      ['peas', 54.2], ['mustard_seed', 3.6], ['sesame', 6.4], ['cumin', 1.7], ['oil_in_dough', 2.4],
    ],
    cook: { grain: 'flour_baked', legume: 'legume_45_boiled', dairy: 'milk_30min', veg: 'veg_baked', flour: 'flour_baked', bread: 'flour_baked' },
    // The cooking oil is the oil level: A's two temperings (3 + 3 tbsp) and the 2 tbsp that grease the tin it bakes
    // in for 90 minutes, 8 tbsp (108.8 g; the tin oil fries the crust, so it is counted); B's 3 tbsp (40.8 g, 44.1 g
    // scaled; its pan method uses 1 tsp a piece for each tempering, its oven method 2 tbsp). The mean, 76.5 g. No
    // kind named, so groundnut oil. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 76.5, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -11,
      water_g: 232.5,
      how: 'Everything that goes in, the oil included, plus the water (to grind: up to 100 ml in A, taken as the middle, and 1–2 tbsp in B, mean 37 g; the 145 g the dals take up in soaking, 77% of 189 g, Pathan et al. 2023, chickpeas, toor and urad assumed alike; and 50 g the rice takes up, a quarter of its weight, assumed), loses 11%: FSANZ AUSNUT weight-change factor for cakes with no fruit, baked from raw ingredients (handvo is baked or cooked covered in a pan, a thick savoury cake).',
    },
    servings: [
      { unit: 'piece', label: '1 piece', share: 1 / 6.49, source: 'Foodviva: 6 pieces from 185 g rice, 6.49 per 200 g' },
      { unit: 'serving', label: '1 serving', share: 1 / 8, source: 'Sanjana Feasts: 8 servings from 200 g rice' },
    ],
    estimated: 'The batter water includes what the rice and dals take up in soaking: the dals from a study of whole chickpeas, the rice assumed.',
    sources: [
      { cite: 'Sanjana Feasts, Perfect handvo (Gujarati lentil cake)', url: 'https://www.sanjanafeasts.co.uk/2021/07/perfect-handvo-gujarati-lentil-cake/' },
      { cite: 'Foodviva, Handvo', url: 'https://foodviva.com/gujarati-recipes/handvo/' },
      { cite: 'Pathan et al., Scientific Reports 2023, doi:10.1038/s41598-023-33802-y (untreated chickpeas gain 75.65–77.75% in a 9 h soak, Table 1)', url: 'https://www.ebi.ac.uk/europepmc/webservices/rest/PMC10185522/fullTextXML' },
      { cite: 'FSANZ AUSNUT weight-change factors: cakes with no fruit, baked from raw ingredients, −11%' },
    ],
  },

  {
    id: 'dudhi-muthiya',
    name: 'Dudhi muthiya, steamed and tempered',
    aliases: [
      'dudhi muthiya', 'dudhi na muthiya', 'dudhi muthia', 'doodhi muthiya', 'doodhi na muthiya', 'lauki muthiya',
      'lauki ke muthiya', 'bottle gourd muthiya', 'steamed dudhi muthiya', 'દૂધીના મુઠીયા', 'દૂધી મુઠીયા', 'दूधी मुठिया',
      'लौकी मुठिया', 'muthiya'],
    group: 'Farsan, steamed',
    processing: 'processed',
    refined_carbs: false, // about a third of the carbohydrate is semolina, rice and sugar; most is atta and besan
    // Per 426 g of flour, Sanjana Feasts' batch (A: 250 g besan, 150 g atta and 2½ tbsp coarse semolina, USDA 167 g a
    // cup), which weighs in grams. J Cooking Odyssey (B) doesn't weigh its dudhi, so B is scaled by its flour instead:
    // 2 cups atta, 1 cup dhokla flour (counted as B's own swap, ½ cup rice flour and ½ cup besan; USDA rice flour 158 g
    // a cup), ½ cup semolina; 448.5 g, ×0.950. Dudhi: A weighs one grated dudhi at about 400 g, so B's "1 medium" is
    // taken as the same 400 g (380 g scaled). A alone (each at half): 300 g cold cooked rice (counted as 106.8 g dry,
    // USDA's cooked rice is 2.81 times its raw weight), 250 g onion, 100 g carrot, 3 large garlic cloves (3 g each,
    // assumed), the juice of 1 lemon (47 g), ½ tsp baking powder (USDA 4.6 g a tsp). B alone (each at half): 2 tbsp
    // yogurt, 1 tsp each of ground cumin, ground coriander and cumin seed in the tempering. Chilli powder 2 tsp (A) and
    // 1 tbsp (B). Salt: A's 2½ tsp; B says "to taste", so A's amount. Turmeric 1 tsp in both. Sugar 2½ tsp (A) and
    // 3 tbsp (B). Baking soda ¼ tsp (A) and ½ tsp (B, "soda or baking powder", counted as soda). Tempering seeds:
    // mustard 1 tbsp (A) and 1 tsp (B), sesame 1 tbsp in both. Coriander leaves: B's 3 tbsp (USDA ¼ cup = 4 g); A's
    // garnish line is misprinted ("60 g tbsp"), so B's amount is used. Oil in the dough is part of the muthiya: 50 ml
    // (A, USDA oil 13.6 g per 14.8 ml tbsp, 45.9 g) and 4 tbsp (B, 51.7 g scaled); mean 48.8 g. Left out: B's 1 tsp
    // ajwain, ½ tsp amchur, 1 tsp kasoori methi and 1 tbsp achaar masala (no USDA entries; about 3 g at half for the
    // masala), A's optional kasoori methi, B's optional dry chilli and teaspoon of coconut, hing and curry leaves.
    batch: [
      ['bottle_gourd', 390], ['besan', 146.9], ['atta', 189], ['semolina', 52.7], ['rice_flour', 37.5],
      ['rice_cooked', 53.4], ['onion', 125], ['carrot', 50], ['garlic', 4.5], ['lemon_juice', 23.5], ['yogurt', 14.5],
      ['chilli_powder', 4.4], ['salt', 15], ['turmeric', 2.9], ['sugar', 23.2], ['baking_powder', 1.15],
      ['baking_soda', 1.7], ['cumin', 2], ['coriander_powder', 0.9], ['mustard_seed', 3.95], ['sesame', 8.8],
      ['coriander_leaves', 2.85], ['oil_in_dough', 48.8],
    ],
    cook: { veg: 'veg_steamed', flour: 'flour_boiled', bread: 'flour_boiled', dairy: 'milk_heated' },
    // The tempering the steamed slices are tossed in is the oil level: 2 tbsp (A, 27.2 g) and 3 tbsp (B, 38.8 g
    // scaled); mean 33.0 g. No kind named, so groundnut oil. Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'groundnut_oil', g: 33, heavy_factor: 2 },
    yield: {
      water_g: 146.6,
      loss_pct: 0,
      how: 'Everything plus the water: A’s 100 ml stirred in with the tempering (B adds none; mean 50 g), and the 96.6 g of water the half share of A’s cooked rice already holds (150 g cooked from 53.4 g dry). Neither kneads water into the dough: the dudhi’s own water binds it. The steamed logs keep their weight (FSANZ steamed cake-type desserts +1%), and the tempering water soaks in, as for khaman (assumed: some may cook off in the pan).',
    },
    servings: [
      { unit: 'serving', label: '1 serving', share: 1 / 8, source: 'Sanjana Feasts: 8 servings from 426 g flour' },
      { unit: 'serving', label: '1 large serving', share: 1 / 5.7, source: 'J Cooking Odyssey: 6 servings from 448.5 g flour, 5.7 per 426 g' },
    ],
    sources: [
      { cite: 'Sanjana Feasts, Gujarati dudhi muthiya', url: 'https://www.sanjanafeasts.co.uk/2020/03/gujarati-dudhi-muthiya/' },
      { cite: 'J Cooking Odyssey, Dudhi na muthiya', url: 'https://www.jcookingodyssey.com/revealing-secret-with-dudhi-na-muthiya/' },
      { cite: 'FSANZ AUSNUT weight-change factors: cake-type desserts and puddings, steamed, +1%' },
    ],
  },

  {
    id: 'patra',
    name: 'Patra',
    aliases: [
      'patra rolls', 'patra steamed', 'steamed patra', 'colocasia leaf rolls', 'taro leaf rolls', 'arbi patta rolls',
      'arbi ke patte', 'patarveliya', 'patarvelia', 'alu vadi', 'aluvadi', 'timpa', 'પાત્રા', 'પતરવેલિયા',
      'पात्रा', 'पतरवेलिया', 'अळूवडी',
    ],
    group: 'Farsan, steamed',
    processing: 'processed',
    refined_carbs: false, // rice flour and sugar are about 44% of the carbohydrate; the rest is besan
    // Both recipes use 250 g besan, weighed, so neither is scaled (Sanjana Feasts A, J Cooking Odyssey B). Neither
    // weighs its leaves: 5 large (A) and 12–16 medium (B, taken as the middle, 14), each counted as USDA's one taro leaf,
    // 10 g (piece size assumed). Rice flour 40 g (A) and 100 g (B). A alone (each at half): 2 tsp ground cinnamon
    // (USDA 2.6 g a tsp), ¼ tsp ground cloves (2.1 g a tsp), 1 tsp ground fennel (USDA 2 g a tsp) and 100 g jaggery
    // (or brown sugar). B alone (each at half): 1 tsp turmeric, 1 tsp baking soda (A's small pinch is left out), 4 tbsp
    // "sugar or jaggery" in the paste and 1 tbsp sugar in the tempering (counted as sugar, its first choice; 4.2 g a
    // tsp) and 1 tbsp lemon juice in the tempering. Chilli powder 1 tsp (A) and 2 tsp (B). Cumin: ½ tsp ground (A);
    // B's 2 tsp dhana jeeru counted as half coriander, half cumin (assumed split, as in the pilot). Ginger: 2.5 cm (A,
    // taken as 6 g an inch, assumed) and 1½ g in B's 3 tsp ginger-chilli paste. Green chilli: 2 (A) and 1½ g of paste
    // plus 3 slit in the tempering (B). Tamarind: 5 tbsp fresh pulp (A) and 3 tbsp paste (B, its first choice over
    // lemon juice), both at USDA's 120 g a cup of pulp. Salt: A's 1½ tsp; B says "to taste", so A's amount. Mustard
    // seed 1 tbsp in both; sesame 2 tbsp (A) and 3 tbsp (B; USDA 9 g a tbsp). Coriander leaves: A's 2 tbsp (USDA ¼ cup =
    // 4 g); B gives no amount, so A's is used. Left out: B's 1 tsp garam masala and 1 tsp ajwain (no USDA entries), its
    // unmeasured coconut garnish, hing and curry leaves. Neither puts oil in the paste.
    batch: [
      ['taro_leaves', 95], ['besan', 250], ['rice_flour', 70], ['cinnamon', 2.6], ['cloves', 0.3], ['fennel_seed', 1],
      ['chilli_powder', 2.7], ['cumin', 1.6], ['coriander_powder', 0.9], ['turmeric', 1.5], ['salt', 9],
      ['baking_soda', 2.3], ['ginger', 4.5], ['green_chilli', 11.5], ['tamarind', 30], ['jaggery', 50], ['sugar', 31.5],
      ['lemon_juice', 7.6], ['mustard_seed', 6], ['sesame', 22.5], ['coriander_leaves', 2],
    ],
    cook: { leafy: 'greens_boiled', flour: 'flour_boiled', veg: 'veg_steamed' },
    // The tempering the steamed slices are tossed in is the oil level: 3 tbsp (A, 40.8 g; "sunflower or any cooking
    // oil") and 4 tbsp (B, 54.4 g); mean 47.6 g. Counted as groundnut oil, the spec's oil when none is fixed. Heavy is
    // ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 47.6, heavy_factor: 2 },
    yield: {
      water_g: 520,
      loss_pct: 0,
      how: 'Everything plus the water: A’s 400 ml in the paste and 60 ml to melt the jaggery (B adds water to the paste "a little at a time", so A’s 460 ml is used for both, assumed), and B’s ½ cup in the tempering (mean 60 g). The rolled leaves are sealed in paste and steamed, so the roll keeps its weight (FSANZ steamed cake-type desserts +1%; the leaves’ water is taken to stay in the roll, assumed), and the tempering water soaks in, as for khaman.',
    },
    servings: [
      { unit: 'piece', label: '1 piece', share: 1 / 40, source: 'J Cooking Odyssey: 40 pieces from 250 g besan' },
      { unit: 'serving', label: '1 serving', share: 1 / 8, source: 'Sanjana Feasts: 8 servings from 250 g besan' },
    ],
    estimated: 'Neither recipe weighs its taro leaves, so they are counted at USDA’s 10 g a leaf; vitamins A and C and folate, which come mostly from the leaves, are the least certain numbers.',
    sources: [
      { cite: 'Sanjana Feasts, Perfect patra (timpa, alu vadi)', url: 'https://www.sanjanafeasts.co.uk/2020/10/perfect-patra-timpa-alu-vadi/' },
      { cite: 'J Cooking Odyssey, Patra (savoury steamed colocasia leaves)', url: 'https://www.jcookingodyssey.com/patra-savoury-and-steamed-colocasia/' },
      { cite: 'FSANZ AUSNUT weight-change factors: cake-type desserts and puddings, steamed, +1%' },
    ],
  },

  {
    id: 'khichu',
    name: 'Khichu',
    aliases: [
      'khichiyu', 'khichu rice flour', 'rice flour khichu', 'papdi no lot', 'papad no lot', 'chokha no khichu',
      'steamed rice flour dough', 'ખીચું', 'ખીચીયું', 'પાપડીનો લોટ', 'खीचू', 'खिचू',
    ],
    group: 'Farsan, steamed',
    processing: 'processed',
    refined_carbs: true, // white rice flour
    // Per 1 cup rice flour in both (Indiaphile A, Foodviva B; USDA 158 g a cup), so neither is scaled. Green chilli: 2
    // (A, or 2 tsp paste) and 2 crushed (B), 4 g each. Cumin seed 1½ tsp (A) and 1 tsp (B). Baking soda ¼ tsp (A) and
    // ⅛ tsp (B), standing in for papad khar in both. Salt: A's 1¼ tsp in the dough; B says "to taste", so A's amount.
    // A's oil topping adds ¼ tsp black salt (counted as table salt, assumed, as in the pilot's chhaas) and ¼ tsp chilli
    // flakes, and A has ¼ tsp Kashmiri chilli in the dough (both counted as chilli powder, 1.8 g a tsp); each A-only
    // part at half. B alone: 1 tsp sesame seed and 2 tbsp coriander leaves (USDA ¼ cup = 4 g), at half. A's ½ tsp
    // ajwain is left out (about 1 g, no USDA entry).
    batch: [
      ['rice_flour', 158], ['green_chilli', 8], ['cumin', 2.6], ['sesame', 1.5], ['salt', 8.25], ['chilli_powder', 0.45],
      ['baking_soda', 0.9], ['coriander_leaves', 1],
    ],
    cook: { flour: 'flour_boiled', veg: 'veg_boiled' },
    // Khichu has no vaghar: it is eaten with raw oil poured over it, and that oil is the oil level. A: 2 tbsp of oil on
    // top (marked optional, but it is how khichu is served; its other 2 tbsp only grease the steamer and hands, left
    // out). B: 1½ tbsp peanut oil "for greasing and serving", counted whole as oil on top (assumed: greasing takes
    // little). Mean (27.2 + 20.4) / 2 = 23.8 g, groundnut oil (B names peanut oil). Heavy is ×2 (assumed).
    fat: { type: 'groundnut_oil', g: 23.8, heavy_factor: 2 },
    yield: {
      water_g: 540,
      loss_pct: 5,
      how: 'Everything plus the water (2 cups in A, 2½ cups in B; mean 540 g), less 5% boiled off (assumed: the water boils a minute or two before the flour goes in and the dough cooks briefly, then it is steamed, which keeps its weight; the first ten use 5% for a covered pot).',
    },
    servings: [
      { unit: 'serving', label: '1 serving', share: 1 / 4, source: 'Foodviva: serves 4 from 1 cup rice flour' },
      { unit: 'serving', label: '1 small serving', share: 1 / 8, source: 'Indiaphile: serves 8 from 1 cup rice flour' },
    ],
    sources: [
      { cite: 'Indiaphile, Papdi no lot (khichu)', url: 'https://indiaphile.info/papdi-no-lot/' },
      { cite: 'Foodviva, Khichu', url: 'https://foodviva.com/gujarati-recipes/khichu/' },
    ],
  },

  {
    id: 'locho',
    name: 'Locho',
    aliases: [
      'surti locho', 'surati locho', 'surat locho', 'locho surti', 'lochoo', 'લોચો', 'સુરતી લોચો', 'लोचो',
      'सूरती लोचो',
    ],
    group: 'Farsan, steamed',
    processing: 'processed',
    refined_carbs: false,
    // Per 1 cup chana dal, Cooking Carnival's batch (A; USDA raw chickpeas 200 g a cup). Bhavna's Kitchen (B) uses 3
    // cups, so B is scaled ×⅓. Urad dal ⅓ cup (A) and 1 cup (B; USDA 207 g a cup): 69 g in both. Poha 2 tbsp (A) and
    // 1 cup (B), weighed by Cook with Manali's thick poha, 114 g per 1½ cups (76 g a cup). Ginger-chilli paste 2 tsp
    // (A, 2 g each) and green chilli paste 1 tbsp (B, USDA ½ cup chopped = 75 g, 9.4 g; 3.1 g scaled). Turmeric ¼ tsp
    // (A) and 1 tsp (B). Baking soda ¼ tsp (A) and ENO 1 tsp (B, counted as ⅓ tsp soda). Lemon juice ½ tbsp (A; B's
    // 2–3 drops count as none). Chilli powder ½ tsp in B's batter, and A's locho masala, which is part of the dish
    // (sprinkled over it): 1½ tbsp chilli powder, 1½ tsp black salt (counted as table salt, assumed), ½ tsp black
    // pepper (USDA 2.3 g a tsp) and 1 tsp roasted cumin powder, each at half, except the pepper, which B sprinkles
    // without an amount and so takes A's. Topping: B's 2 chopped onions (USDA medium 110 g; raw), and A's diced onion
    // has no amount, so B's is used for both. Salt: both say "to taste", so 13 g in the batter, about 1% of the cooked
    // weight (salt assumed), besides the black salt. Oil stirred into the batter is part of the locho: 1¼ tbsp (A,
    // 17 g; B none), mean 8.5 g. Left out: B's 1 tbsp sev on top (about a gram scaled) and the green chutney served
    // alongside. B's other half tablespoon of oil greases the vessel and is left out, as for every steamer plate here.
    batch: [
      ['chickpeas_raw', 200], ['urad_raw', 69], ['poha', 17.4], ['ginger', 1], ['green_chilli', 2.6], ['turmeric', 0.9],
      ['baking_soda', 0.8], ['lemon_juice', 3.8], ['chilli_powder', 4.2], ['black_pepper', 1.15], ['cumin', 1.05],
      ['salt', 17.5], ['onion', 73.3, 'none'], ['oil_in_dough', 8.5],
    ],
    cook: { legume: 'legume_boiled', grain: 'flour_boiled', veg: 'veg_steamed' },
    // Locho has no vaghar: oil or butter is poured over it as it is served, and that is the oil level. B pours half of
    // its 2 tbsp on top (13.6 g for 3 cups dal, 4.5 g scaled); A says only "melted butter or oil", with no amount, so
    // it takes B's, and normal rests on B alone. Counted as groundnut oil, the fat B measures. Heavy is ×2 (assumed:
    // no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 4.5, heavy_factor: 2 },
    yield: {
      water_g: 957,
      loss_pct: 0,
      how: 'Everything plus the water: A grinds with 1¼ cups and thins the batter with 450 ml more (750 g); B gives no amount, so A’s is used for both (assumed). The two dals take up 207 g in soaking (77% of 269 g, Pathan et al. 2023, chickpeas; urad assumed alike). Steamed batter keeps its weight (FSANZ steamed cake-type desserts +1%), as for khaman.',
    },
    servings: [{ unit: 'plate', label: '1 plate', share: 1 / 8, source: 'Cooking Carnival: serves 8 from 1 cup chana dal' }],
    estimated: 'Only one recipe measures the oil poured on top, and only a tablespoon for a large batch; Surat stalls pour on far more oil or butter, so heavy is nearer street locho. The batter water rests on one recipe too.',
    sources: [
      { cite: 'Cooking Carnival, Surti locho', url: 'https://www.cookingcarnival.com/surti-locho/' },
      { cite: "Bhavna's Kitchen, Surti locho", url: 'https://bhavnaskitchen.com/wprm_print/surti-locho' },
      { cite: 'Cook with Manali, Potato peas poha: 1½ cups thick poha = 114 g (the poha cup weight)', url: 'https://www.cookwithmanali.com/potato-peas-poha/' },
      { cite: 'Pathan et al., Scientific Reports 2023, doi:10.1038/s41598-023-33802-y (untreated chickpeas gain 75.65–77.75% in a 9 h soak, Table 1)', url: 'https://www.ebi.ac.uk/europepmc/webservices/rest/PMC10185522/fullTextXML' },
      { cite: 'FSANZ AUSNUT weight-change factors: cake-type desserts and puddings, steamed, +1%' },
    ],
  },
];
