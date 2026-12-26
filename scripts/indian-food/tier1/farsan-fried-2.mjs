// Tier 1, Gujarati: fried farsan, second group (patti samosa, two kachoris, bateta vada and three bhajiya).
// Read by scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier1/farsan-fried-2.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g a tablespoon and 4.5 g a teaspoon, salt 6 g a teaspoon and 18 g a tablespoon, sugar 4.2 g a
// teaspoon, an Indian green chilli 4 g, a garlic clove 3 g); any other measure names its USDA food. Maida is USDA's
// all-purpose flour, 125 g a cup. Every fried dish here takes its frying fat from published total-fat figures
// (papers or ready-to-eat labels), never from a recipe card.

export const DISHES = [
  {
    id: 'dry-kachori',
    name: 'Dry kachori',
    aliases: [
      'dry kachori', 'dry kachodi', 'dry kachoris', 'sukhi kachori', 'suki kachori', 'jamnagari kachori',
      'jamnagar kachori', 'jamnagar dry kachori', 'farsan kachori', 'dry fruit kachori', 'dryfruit kachori',
      'dry fruit masala kachori', 'mini dry kachori', 'ડ્રાય કચોરી', 'સૂકી કચોરી', 'જામનગરી કચોરી', 'ड्राई कचौरी',
      'सूखी कचौरी', 'ड्राई फ्रूट कचौरी',
    ],
    group: 'Farsan, fried',
    processing: 'processed',
    refined_carbs: true, // the shell is maida, and the filling adds sugar
    // The long-keeping farsan-shop kachori: a maida shell round a dry, sweet-sour-hot masala of sev, seeds and dry
    // fruit. Per 250 g maida: J Cooking Odyssey (A, 3½ cups, 437.5 g, scaled ×0.571) and Smitha Kalluraya (B, 1½ cups,
    // 187.5 g, scaled ×1.333). Dough: oil 6 tbsp (A; its card also says "or 15 teaspoon", so the mean of the two,
    // 74.6 g) and 2 tbsp oil or ghee (B, counted as oil); salt 1 tsp in each; B's 1 tbsp sooji (USDA 167 g a cup) at
    // half. Filling, A then B before scaling: sev or gathiya 3 cups and ½ cup, weighed by the two USDA labels the
    // sev sub-recipe is built from (Haldiram's plain bhujia: 1 cup = 35 g, FDC 484246; ⅔ cup = 50 g, FDC 904996;
    // mean 55 g a cup); coriander seed 3 tbsp and 1 tbsp (USDA 5 g a tbsp); fennel 3 tbsp and 1 tbsp (USDA 5.8 g a
    // tbsp, whole); sesame 5 tbsp and 1 tsp (USDA 9 g a tbsp); Kashmiri chilli powder 5 tbsp and 2–3 tsp (taken as
    // 2½; USDA cayenne 5.3 g a tbsp, 1.8 g a tsp); turmeric 1 tsp and ¼ tsp; sugar 4 tbsp and 1–2 tsp powdered
    // (taken as 1½); almonds 3 tbsp and 2 tbsp (USDA whole almonds 143 g a cup, 8.9 g a tbsp, for roughly chopped
    // nuts); cashews 3 tbsp and 2–3 tbsp (taken as 2½; USDA cashews 8.6 g a tbsp); raisins 3 tbsp and 2–3 tbsp (2½;
    // USDA 145 g a cup); oil 2 tbsp and 2 tsp, the oil the masala is cooked in (the smaller fat, oil_in_base);
    // tamarind pulp 4 tbsp (A) and 1 tbsp tamarind-date chutney (B), both counted as tamarind (USDA pulp 120 g a
    // cup; the chutney as tamarind is assumed). A alone: cumin seed 1½ tbsp (USDA 6 g a tbsp), dry ginger 1 tbsp
    // (marked optional; USDA 5.2 g), each at half. B alone: dry grated coconut 2–3 tbsp (2½; USDA shredded coconut
    // 93 g a cup, as the measure for desiccated) and poppy seed ½ tsp (USDA 2.8 g a tsp), each at half. Garam masala,
    // 2 tbsp (A) and ½ tsp (B), has no USDA entry; it is weighed as coriander seed (5 g a tbsp, 1.8 g a tsp; assumed)
    // and counted half coriander, half cumin (assumed proxy): 3.5 g. Salt in the masala: A's 1 tbsp; B's is "to
    // taste", so A's is used for both. Left out: amchur (½ tsp in B, no USDA entry), ajwain (¼ tsp in B) and hing.
    batch: [
      ['maida', 250], ['semolina', 7], ['oil_in_dough', 39.4], ['sev', 65.5], ['coriander_powder', 9.35],
      ['cumin', 4.3], ['fennel_seed', 8.84], ['sesame', 14.86], ['chilli_powder', 10.57], ['turmeric', 1.36],
      ['dry_ginger', 1.49], ['sugar', 18.6], ['almonds', 19.58], ['cashews', 21.7], ['raisins', 22.87],
      ['coconut_dry', 9.69], ['poppy_seed', 0.93], ['tamarind', 13.57], ['oil_in_base', 13.77], ['salt', 16],
    ],
    cook: { bread: 'flour_sauteed' },
    // Deep-fried, sold ready to eat, so the labels of the same packaged snack count: total fat as eaten, % of the
    // weight. Six labels (Open Food Facts barcodes): Garvi Gujarat Dry Kachori 27.78 (0723246290553; 0723246287638
    // carries the same panel and is counted once), Dry Kachori 27.27 (0051179277199), Dry Kachori 25.0
    // (8906084382037), Haldiram's Kachori crispy stuffed snack 30.0 (8904063253217; its ingredients are the same
    // maida shell and dry sweet-sour masala), IKC Dry Fruit Kachori 29.0 (8906080234224) and Bikanerwala Dry Fruit
    // Kachori 29.5 (8901414058316). Normal is their mean, 28.09; light the lowest, 25.0; heavy the highest, 30.0.
    // Left out: Gopal Dry fruit Kachori 19.15 (8906078721316) and Radhe Prem ni Mithaas Dryfruit Kachori 17.14
    // (8906140881405, 22% dates and raisins): both are below the 23.5 g of fat per 100 g this recipe's oily dough and
    // its sev, sesame and nut filling carry before frying, so they are a leaner product. Gupta et al.'s street kachori
    // (32.0 and 46.6) is a fresh kachori, not the dry one, so it is not used here.
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 25.0, normal: 28.09, heavy: 30.0 } },
    yield: {
      moisture_pct: 3.14,
      how: 'A dry kachori is taken to be 3.14% water, as USDA’s analysed standard snack cracker (FDC 174982), the closest crisp, fat-rich wheat snack; the farsan-shop kachori keeps for weeks in a tin.',
    },
    servings: [
      { unit: 'kachori', label: '1 dry kachori', share: 1 / 20.57, source: 'J Cooking Odyssey: 36 kachoris from 3½ cups maida, 20.6 per 250 g' },
      { unit: 'kachori', label: '1 small dry kachori', share: 1 / 26.67, source: 'Smitha Kalluraya: 20 kachoris from 1½ cups maida, 26.7 per 250 g' },
      { unit: 'kachori', label: '1 shop kachori (packet)', g: 18, source: 'Garvi Gujarat Dry Kachori label (Open Food Facts 0723246290553): 2 pieces = 36 g' },
    ],
    estimated: 'The two home recipes already carry 23.5% fat before frying (an oily dough and a filling of sev, sesame and nuts), close to the shop labels’ 25–30%, so the oil level moves this kachori little. Garam masala is counted as coriander and cumin.',
    sources: [
      { cite: 'J Cooking Odyssey (Hayley Dhanecha), Dry fruit masala kachori', url: 'https://www.jcookingodyssey.com/?p=822' },
      { cite: 'Smitha Kalluraya, Dry fruit kachori (dry kachori)', url: 'https://smithakalluraya.com/dry-fruit-kachori-dry-kachori-recipe/' },
      { cite: 'USDA branded FDC 484246 and 904996, Haldiram’s plain bhujia (cup weights for the sev)' },
      { cite: 'USDA SR Legacy 174982, Crackers, standard snack-type, regular: water 3.14 g per 100 g' },
    ],
  },
  {
    id: 'lilva-kachori',
    name: 'Lilva kachori',
    aliases: [
      'lilva ni kachori', 'lilva kachodi', 'lilva kachoris', 'tuvar lilva kachori', 'tuver lilva kachori',
      'toovar lilva kachori', 'lili tuvar kachori', 'lili tuver ni kachori', 'tuvar na lilva ni kachori',
      'fresh toovar kachori', 'green pigeon pea kachori', 'pigeon pea kachori', 'garlic lilva kachori',
      'લીલવા કચોરી', 'લીલવાની કચોરી', 'લીલી તુવેરની કચોરી', 'लिलवा कचौरी', 'तुवर लिलवा कचौरी', 'हरी तुअर कचौरी',
    ],
    group: 'Farsan, fried',
    processing: 'processed',
    refined_carbs: true, // most of the carbohydrate is the maida shell
    // Per 1 cup of lilva: both recipes use 1 cup fresh or frozen lilva (USDA immature pigeon peas 154 g a cup) and
    // 1 cup green peas (USDA raw peas 145 g a cup), so neither is scaled: J Cooking Odyssey (A) and Palak Patel on
    // Food Network (B). Shell: 1 cup plain flour and 1 cup chapati flour (A), 2 cups all-purpose flour (B), so maida
    // 125 and 250 g and A's atta (120 g a cup) at half; oil kneaded in, 4 tbsp (A) and 2 tbsp (B); water ¾ cup (B,
    // 180 g; A's is "as needed", so B's is used for both) and B's juice of ½ lime. Filling: oil to cook it in, 1 tbsp
    // (A) and 2 tbsp (B), the smaller cooking fat (oil_in_base); A's 2–3 tbsp ginger-garlic-chilli paste (taken as
    // 2½ tbsp at 6 g a tbsp, USDA grated ginger 2 g a tsp, and split equally three ways: assumed), beside B's 1 tbsp
    // grated ginger (6 g) and 2 Thai chillies (4 g each, the Indian green chilli's weight: assumed); coconut, 1 tbsp
    // desiccated (A) and ¼ cup shredded (B), weighed by USDA's shredded coconut, 93 g a cup; ground cumin and
    // coriander, A's 2 tsp dhana jeeru counted as 1 tsp of each, B's ½ tsp cumin and ¼ tsp coriander; chilli powder
    // 1 tsp (A) and ¼ tsp cayenne (B); sugar 1 tbsp (A) and a pinch (B, taken as none). A alone: mustard seed 1 tsp,
    // fennel 1 tsp, sesame 1 tsp; B alone: the juice of another ½ lime (USDA one lime yields 44 g), ¼ cup coriander
    // leaves (USDA 4 g), 2 tbsp roasted cashews (USDA 8.6 g a tbsp) and ¼ tsp turmeric; each at half. Salt: neither
    // gives an amount, so 7 g, about 1% of the cooked weight (salt assumed). Left out: garam masala (1 tsp in A, ½ tsp
    // in B), amchur (1 tsp in A), each with no USDA entry, and hing and B's pinch of cinnamon.
    batch: [
      ['maida', 187.5], ['atta', 60], ['oil_in_dough', 40.8], ['lime_juice', 22], ['pigeon_peas_green', 154],
      ['peas', 145], ['oil_in_base', 20.4], ['ginger', 5.5], ['garlic', 2.5], ['green_chilli', 6.5],
      ['coconut_dry', 14.53], ['cumin', 1.58], ['coriander_powder', 1.12], ['chilli_powder', 1.12], ['sugar', 6.3],
      ['mustard_seed', 1], ['fennel_seed', 1], ['sesame', 1.5], ['turmeric', 0.38], ['coriander_leaves', 2],
      ['cashews', 8.6], ['salt', 7],
    ],
    cook: { bread: 'flour_sauteed', veg: 'veg_stirfry' },
    // Deep-fried: the fried kachori's TOTAL fat, % of the weight as eaten. The only lab figures for a kachori are
    // Gupta et al. 2016's fresh street kachoris (deep-fried wheat-flour kachoris, bought hot from vendors and analysed
    // by AOAC 996.06): 31.99 in rural Haryana and 46.61 in an urban Delhi slum, two sample sets from one paper. Normal
    // is their mean, 39.30; light the lower, 31.99; heavy the higher, 46.61. No packaged lilva kachori counts: the one
    // label found (Garvi Gujarat) is a frozen kachori sold for frying at home.
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 31.99, normal: 39.3, heavy: 46.61 } },
    yield: {
      eaten_change_pct: -15,
      water_g: 180,
      how: 'Everything that goes in, plus the dough water (¾ cup in B, used for both), loses 15% as eaten: FSANZ AUSNUT weight-change factor for savoury pastry pies, rolls, samosas and envelopes, fried (the oil taken up is inside that figure).',
    },
    servings: [
      { unit: 'kachori', label: '1 lilva kachori', share: 1 / 15, source: 'J Cooking Odyssey: 15 kachoris from 1 cup lilva' },
      { unit: 'kachori', label: '1 small lilva kachori', share: 1 / 17.5, source: 'Food Network (Palak Patel): 15 to 20 pieces from 1 cup lilva, taken as 17.5' },
    ],
    estimated: 'The fat comes from street kachoris (Gupta 2016: puffed, deep-fried wheat kachoris, filling not described), not from a lilva kachori with a moist pea filling, which likely takes up less oil: light may be nearer a home lilva kachori.',
    sources: [
      { cite: 'J Cooking Odyssey (Hayley Dhanecha), Garlic lilva kachori', url: 'https://www.jcookingodyssey.com/?p=116' },
      { cite: 'Food Network, Lilva kachori (recipe courtesy of Palak Patel)', url: 'https://www.foodnetwork.com/recipes/lilva-kachori-13172378' },
      { cite: 'Gupta et al., J Nutr Educ Behav 2016;48(4):269–279.e1, doi:10.1016/j.jneb.2015.11.006 (kachori total fat, Tables 1 and 2)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4826272/' },
      { cite: 'FSANZ AUSNUT weight-change factors: savoury pastry, pies, rolls, samosas and envelopes, baked or fried, −15%' },
    ],
  },
  {
    id: 'patti-samosa',
    name: 'Patti samosa',
    aliases: [
      'patti samosas', 'pati samosa', 'patti wala samosa', 'onion samosa', 'onion samosas', 'irani samosa',
      'chota samosa', 'theatre samosa', 'kanda samosa', 'kanda poha samosa', 'onion poha samosa', 'pyaz samosa',
      'pyaaz samosa', 'પટ્ટી સમોસા', 'પટ્ટી સમોસો', 'ડુંગળીના સમોસા', 'पट्टी समोसा', 'प्याज समोसा', 'ईरानी समोसा',
    ],
    group: 'Farsan, fried',
    processing: 'processed',
    refined_carbs: true, // most of the carbohydrate is the maida (and some atta) pastry
    // The thin, layered pastry version, filled with raw onion and poha that cook inside as it fries. Per 260 g of
    // pastry flour, Subbu's Kitchen's batch (A: 2 cups maida, of the recipe's own 250 ml cup, so 260 g at USDA's 125 g
    // per 240 ml); Hebbar's Kitchen (B: ½ cup atta and ½ cup maida, 122.5 g) is scaled ×2.126. Pastry: maida 260 g (A)
    // and 62.5 g (B), and B's atta (120 g a cup) at half; oil kneaded in, 2 tbsp in both (A's is sesame oil; its
    // method kneads in ½ + ½ tbsp, but the list says 2 tbsp, which is used). Filling: onions, 2 (A) and 1 (B), no size
    // given, so USDA's medium onion, 110 g (piece size assumed); poha ½ cup in both (thin poha, weighed by Cook with
    // Manali at 3 cups = 200 g, 66.7 g a cup; A's cup is 250 ml); chilli powder ½ tsp (A) and 1 tsp Kashmiri (B);
    // coriander leaves 2 tbsp (A) and 3 tbsp (B, USDA ¼ cup = 4 g). A alone: 2 green chillies and ½ tsp coriander
    // powder; B alone: 1 inch ginger (taken as 6 g an inch, assumed); each at half. Salt: A's 1 tsp in the pastry and
    // ½ tsp in the filling; B's are "to taste", so A's 9 g is used for both. Left out: garam masala (¼ tsp in each)
    // and amchur (¼ tsp in B), under 1 g each with no USDA entry; B's pinch of sugar; and the flour-and-water paste
    // that seals the folds (2 tbsp maida in each), most of which is left over.
    batch: [
      ['maida', 196.6], ['atta', 63.8], ['oil_in_dough', 42.5], ['onion', 226.9], ['poha', 52.8],
      ['green_chilli', 4], ['chilli_powder', 2.36], ['coriander_powder', 0.45], ['ginger', 6.4],
      ['coriander_leaves', 4.19], ['salt', 9],
    ],
    cook: { bread: 'flour_sauteed', grain: 'flour_sauteed', veg: 'veg_fried' },
    // Deep-fried: the fried samosa's TOTAL fat, % of the weight as eaten. No analysis of a patti samosa was found, so
    // these are the samosa's published figures (the same three as the Samosa dish): Gupta et al. 2016, potato samosas
    // bought fresh from street vendors, 29.62 (rural Haryana) and 29.19 (urban Delhi slum), two sample sets from one
    // paper; USDA FNDDS 2021-2023 food 58124500 (Samosa, pastry with potatoes and peas), 17.47. Normal is their mean,
    // 25.43; light the lowest, 17.47; heavy the highest, 29.62.
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 17.47, normal: 25.43, heavy: 29.62 } },
    yield: {
      eaten_change_pct: -15,
      water_g: 166.7,
      how: 'Everything that goes in, plus the dough water, loses 15% as eaten: FSANZ AUSNUT weight-change factor for savoury pastry pies, rolls, samosas and envelopes, fried (the oil taken up is inside that figure). Neither recipe measures its dough water, so it is taken from Onmanorama’s samosa-sheet dough, ½ cup water to 1½ cups flour, 0.64 g a gram: 166.7 g for 260 g flour (assumed).',
    },
    servings: [
      { unit: 'samosa', label: '1 patti samosa', share: 1 / 15, source: 'Subbu’s Kitchen: 15 samosas from 2 cups (260 g) maida' },
    ],
    estimated: 'The fat figures are for thick-pastry potato samosas; no patti samosa has been analysed. Its thin layered pastry has more crisp surface per gram, so the real figure may sit nearer heavy. The dough water is assumed.',
    sources: [
      { cite: 'Subbu’s Kitchen (Sowmya Venkatachalam), Onion samosa (theatre samosa, patti samosa)', url: 'https://www.subbuskitchen.com/wprm_print/onion-samosa-theatre-samosa-patti-samosa-tea-kadai-samosa' },
      { cite: "Hebbar's Kitchen, Onion samosa (Irani samosa, patti samosa)", url: 'https://hebbarskitchen.com/wprm_print/38229' },
      { cite: 'Cook with Manali, Roasted poha chivda: 3 cups thin poha = 200 g (the poha cup weight)', url: 'https://www.cookwithmanali.com/roasted-poha-chivda/' },
      { cite: 'Onmanorama, How to make samosa sheets at home: ½ cup water to 1½ cups flour (the dough water)', url: 'https://www.onmanorama.com/food/recipe/2020/05/06/how-to-make-samosa-sheets-at-home-recipe.html' },
      { cite: 'Gupta et al., J Nutr Educ Behav 2016;48(4):269–279.e1, doi:10.1016/j.jneb.2015.11.006 (samosa total fat, Tables 1 and 2)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4826272/' },
      { cite: 'USDA FNDDS 2021-2023, food 58124500 Samosa (FDC 2708730): 17.47 g fat per 100 g', url: 'https://fdc.nal.usda.gov/food-details/2708730/nutrients' },
      { cite: 'FSANZ AUSNUT weight-change factors: savoury pastry, pies, rolls, samosas and envelopes, baked or fried, −15%' },
    ],
  },
  {
    id: 'bateta-vada',
    name: 'Bateta vada',
    aliases: [
      'bataka vada', 'batata vada', 'bateta vadas', 'bataka vadas', 'batata vadas', 'batata wada', 'bateta na vada',
      'bataka na vada', 'gujarati batata vada', 'aloo vada', 'aloo bonda', 'potato vada', 'potato bonda',
      'બટેટા વડા', 'બટાકા વડા', 'બટાટા વડા', 'बटाटा वडा', 'आलू वड़ा', 'आलू बोंडा',
    ],
    group: 'Farsan, fried',
    processing: 'processed',
    refined_carbs: false, // the carbohydrate is mostly potato and besan
    // Gujarati batata vada: mashed potato with a sweet, hot masala, dipped in besan batter and deep-fried. Per 500 g
    // potatoes as bought, J Cooking Odyssey's batch (A); Indiaphile (B: 2 lb of potatoes already boiled and peeled,
    // 907 g) is scaled ×0.441. A's raw potatoes are boiled and peeled for the filling: the peeled cooked potato is 0.80
    // of the raw weight (Bognár 2002, edible part of potato boiled in its peel), so 400 g, as in the pilot's samosa;
    // B's peeled boiled weight needs no factor (Bognár: peeled potato boiled, 1.00). Filling: oil to temper, 2 tsp (A)
    // and 2 tbsp (B), the smaller cooking fat (oil_in_base); mustard seed 1 tsp and ½ tsp (USDA 2 g a tsp); A's 2 tbsp
    // crushed ginger and green chilli, split equally (6 g a tbsp, USDA grated ginger 2 g a tsp; split assumed), beside
    // B's 1 tbsp ginger-garlic paste, also split equally (assumed), and 1 serrano (USDA 6.1 g); A's 1 tbsp crushed
    // fennel, coriander seed and black pepper, split equally three ways (assumed), so black pepper (USDA 6.9 g a tbsp)
    // is in both with B's ¼ tsp (2.3 g a tsp); lemon juice 1 tbsp in each (USDA 244 g a cup); coriander leaves 3 tbsp
    // (A) and ¼ cup packed (B), USDA ¼ cup = 4 g. A alone, each at half: cashews 2 tbsp (USDA 8.6 g a tbsp), raisins
    // 2 tbsp (USDA 145 g a cup), sesame 1 tbsp (9 g), powdered sugar 2 tbsp (USDA 8 g a tbsp, unsifted), fennel and
    // coriander seed. B alone, each at half: garlic, cumin seed 1 tsp (2.1 g), turmeric ½ tsp in the filling and ½ tsp
    // in the batter (3 g a tsp), chilli powder ½ tsp (USDA cayenne 1.8 g a tsp) and rice flour 2 tbsp (USDA 158 g a
    // cup). Batter: besan 200 g (A) and 1 cup (B, USDA 92 g a cup). Salt: A gives no amount; B's 2 tsp in the filling
    // and ½ tsp in the batter, 15 g, scaled to 6.61 g, is used for both. Left out: garam masala 1 tsp (A, no USDA
    // entry), B's 3 tbsp pomegranate arils (about 7 g once scaled and halved; not in the shared ingredient table), and
    // the hing and curry leaves.
    batch: [
      ['potato', 400, 'potato_boiled_skin'], ['oil_in_base', 10.5], ['mustard_seed', 1.22], ['ginger', 3.66],
      ['garlic', 0.66], ['green_chilli', 4.35], ['black_pepper', 1.28], ['fennel_seed', 0.97],
      ['coriander_powder', 0.83], ['lemon_juice', 10.99], ['coriander_leaves', 2.38], ['cashews', 8.6],
      ['raisins', 9.06], ['sesame', 4.5], ['sugar', 8], ['cumin', 0.46], ['turmeric', 0.66], ['chilli_powder', 0.2],
      ['besan', 120.28], ['rice_flour', 4.35], ['salt', 6.61],
    ],
    cook: { veg: 'veg_fried', flour: 'flour_sauteed' },
    // Deep-fried: the vada's TOTAL fat, % of the weight as eaten. No analysis of a besan-coated potato vada counts, so
    // the one figure is Gupta et al. 2016's aloo tikki, a fried potato patty bought from Delhi street vendors, 27.41.
    // With one figure, light is 0.8× (21.93, assumed) and heavy 1.25× (34.26, assumed). Left out: Joshee et al. 2019's
    // three batata vadas, 3.137 to 9.42 g per 100 g (sums of fatty acids; only the range is printed). The same paper's
    // samosas, 6.747 to 8.672, sit far below every other samosa analysis (Gupta 29.19 and 29.62, FNDDS 17.47), and its
    // low end is under the 5.9% fat this recipe carries before frying.
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 21.93, normal: 27.41, heavy: 34.26 } },
    yield: {
      eaten_change_pct: -27,
      water_g: 79.4,
      how: 'Everything that goes in, plus the batter water, loses 27% as eaten: Bognár 2002, potato croquette, deep-fried, 0.73 ± 0.01, the nearest fried potato ball in his tables (the oil taken up is inside his factor). The water is B’s ¾ cup (180 g) scaled to 79.4 g; A does not measure its batter water, so B’s is used for both.',
    },
    servings: [
      { unit: 'vada', label: '1 bateta vada', share: 1 / 15, source: 'J Cooking Odyssey: 15 vadas from 500 g potatoes' },
      { unit: 'vada', label: '1 small bateta vada', share: 1 / 18.74, source: 'Indiaphile: 40 to 45 fritters (taken as 42.5) from 2 lb boiled potatoes, 18.7 at this batch' },
    ],
    estimated: 'The fat rests on one figure for a related snack, a fried potato patty (aloo tikki), with light and heavy set at 0.8× and 1.25×; a vada’s besan coat may take up a different amount of oil.',
    sources: [
      { cite: 'J Cooking Odyssey (Hayley Dhanecha), Batata vada, Gujarati style', url: 'https://www.jcookingodyssey.com/batata-vada-gujarati-style-deep-fried/' },
      { cite: 'Indiaphile (Puja), Spicy potato fritters (batata vada)', url: 'https://indiaphile.info/spicy-potato-fritters-batata-vada/' },
      { cite: 'Gupta et al., J Nutr Educ Behav 2016;48(4):269–279.e1, doi:10.1016/j.jneb.2015.11.006 (aloo tikki total fat, Table 2)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4826272/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): potato boiled with and without peel; potato croquette, deep-fried' },
    ],
  },
  {
    id: 'kanda-bhajiya',
    name: 'Kanda bhajiya',
    aliases: [
      'kanda bhaji', 'kanda bhajia', 'kanda na bhajiya', 'kanda na bhajia', 'kanda bhajji', 'dungli na bhajiya',
      'dungri na bhajiya', 'onion bhajiya', 'onion bhaji', 'onion bhajia', 'onion pakoda', 'onion pakora',
      'pyaz pakoda', 'pyaz ke pakode', 'pyaaz pakora', 'onion fritters', 'કાંદા ભજીયા', 'કાંદાના ભજીયા',
      'ડુંગળીના ભજીયા', 'कांदा भजी', 'प्याज पकोड़ा', 'प्याज के पकोड़े',
    ],
    group: 'Farsan, fried',
    processing: 'processed',
    refined_carbs: false, // besan and onion
    // Thinly sliced onion bound with spiced besan and deep-fried. Per 2 medium onions, J Cooking Odyssey's batch (A: "2
    // medium or 1 large", weighed at USDA's medium onion, 110 g, so 220 g: piece size assumed); Hebbar's Kitchen (B:
    // 400 g onion) is scaled ×0.55. Besan 1 cup (A) and 1½ cups (B), USDA 92 g a cup; rice flour ¼ cup in each (USDA
    // 158 g a cup); green chilli, A's card says 1 big and its method 2 small, taken as 2 (4 g each), and B's 3;
    // coriander leaves 2 tbsp in each (USDA ¼ cup = 4 g); ginger paste 1 tsp in each (USDA 2 g a tsp); salt 1 tsp (A)
    // and ¾ tsp (B); chilli powder 1 tsp in each (USDA cayenne 1.8 g a tsp); cumin, 1 tsp seed (A, 2.1 g) and ¼ tsp
    // ground (B); turmeric ½ tsp (A) and ¼ tsp (B), 3 g a tsp. A alone, each at half: garlic paste 1 tsp (USDA 2.8 g)
    // and ground coriander 1 tsp (1.8 g). Left out: A's ¼ tsp garam masala and pinch of soda, B's ¼ tsp ajwain and
    // curry leaves. A's 2–3 tbsp of water (B adds none) does not enter the yield, which is set by moisture.
    batch: [
      ['onion', 220], ['besan', 83.95], ['rice_flour', 30.61], ['green_chilli', 7.3], ['coriander_leaves', 1.55],
      ['ginger', 1.55], ['garlic', 1.4], ['salt', 4.24], ['chilli_powder', 1.4], ['cumin', 1.19], ['turmeric', 0.96],
      ['coriander_powder', 0.9],
    ],
    cook: { veg: 'veg_fried', flour: 'flour_sauteed' },
    // Deep-fried: the bhajiya's TOTAL fat, % of the weight as eaten. Kumar et al. 2019 analysed onion pakoda: 22.33
    // made in their machine and 32.33 bought at a market, two separately analysed samples from one paper (the abstract
    // does not state the basis; taken as as eaten). Normal is their mean, 27.33; light the lower, 22.33; heavy the
    // higher, 32.33. Left out: Gupta et al. 2016's "Pakoras" (30.59), which the paper describes as besan-coated bread
    // triangles, not a vegetable bhajiya; Joshee et al. 2019's three "Bhaji", 3.637 to 10.67 g per 100 g (sums of fatty
    // acids; only the range is printed), because the same paper's samosas, 6.747 to 8.672, sit far below every other
    // samosa analysis (Gupta 29.19 and 29.62, FNDDS 17.47); USDA FNDDS 75440400 Pakora (FDC 2710066, 4.77), which keeps
    // all 355 g of its batter water (moisture change 0%, 72% water), so it is not the fried snack as eaten; and the UK
    // supermarket onion bhajis on Open Food Facts (about 4 to 20), a larger, softer British product (a judgement call).
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 22.33, normal: 27.33, heavy: 32.33 } },
    yield: {
      moisture_pct: 32.9,
      how: 'A kanda bhajiya is taken to be 32.9% water as eaten, as USDA’s analysed family-style restaurant onion rings (SR Legacy 169027), battered and deep-fried onion; USDA’s other analysed onion rings run 24.5 to 36.7%.',
    },
    servings: [
      { unit: 'bhajiya', label: '1 kanda bhajiya', share: 1 / 16, source: 'J Cooking Odyssey: 16 bhajis from 2 medium onions' },
      { unit: 'plate', label: '1 plate', share: 1 / 1.65, source: 'Hebbar’s Kitchen: 3 servings from 400 g onion, 1.65 at this batch' },
    ],
    estimated: 'The fat rests on one paper’s two onion pakoda samples; the water is borrowed from onion rings, and the onion size is assumed.',
    sources: [
      { cite: 'J Cooking Odyssey (Hayley Dhanecha), Onion bhaji', url: 'https://www.jcookingodyssey.com/onion-bhaji/' },
      { cite: "Hebbar's Kitchen, Onion pakoda (kanda bhaji)", url: 'https://hebbarskitchen.com/onion-pakoda-recipe-kanda-bhaji/' },
      { cite: 'Kumar A, Sehrawat R, Saxena DC. J Inst Eng India Ser A 2019;100:593–599 (onion pakoda fat, machine-made and market)', url: 'https://doi.org/10.1007/s40030-019-00385-9' },
      { cite: 'USDA SR Legacy 169027, Restaurant, family style, onion rings: water 32.9 g per 100 g' },
    ],
  },
  {
    id: 'bateta-na-bhajiya',
    name: 'Bateta na bhajiya',
    aliases: [
      'bateta bhajiya', 'bateta na bhajia', 'bataka na bhajiya', 'bataka na bhajia', 'bataka bhajiya',
      'batata na bhajiya', 'batata bhajiya', 'aloo pakora', 'aloo pakoda', 'aloo ke pakode', 'aloo bajji',
      'potato bajji', 'potato pakora', 'potato bhajiya', 'potato slice bhajiya', 'potato fritters', 'બટેટાના ભજીયા',
      'બટાકાના ભજીયા', 'બટાકા ભજીયા', 'आलू पकोड़ा', 'आलू के पकोड़े', 'आलू भजिया',
    ],
    group: 'Farsan, fried',
    processing: 'processed',
    refined_carbs: false, // potato and besan
    // Thin potato slices dipped in a spiced besan batter and deep-fried. Per 1 lb (453.6 g) of potatoes, Indiaphile's
    // batch (A, weighed as listed); Hebbar's Kitchen (B: 2 potatoes, weighed at Indian Healthy Recipes' medium potato,
    // 125 g, so 250 g: piece size assumed) is scaled ×1.814. Besan 1 cup in each (USDA 92 g a cup); rice flour 3 tbsp
    // (A) and 2 tbsp (B), USDA 158 g a cup; salt ½ tsp in each; turmeric ½ tsp (A) and ¼ tsp (B), 3 g a tsp; chilli
    // powder ½ tsp in each (USDA cayenne 1.8 g a tsp). B alone, each at half: coriander leaves 2 tbsp (USDA ¼ cup =
    // 4 g) and baking soda ¼ tsp (USDA 4.6 g a tsp). Water: A's ½ cup "up to 1 cup", a range taken at its middle, ¾
    // cup (180 g); B's is "as required", so A's is used for both. Left out: garam masala ½ tsp in each (no USDA entry)
    // and B's hing.
    batch: [
      ['potato', 453.6, 'potato_fried'], ['besan', 129.46], ['rice_flour', 32.73], ['salt', 4.22], ['turmeric', 1.43],
      ['chilli_powder', 1.27], ['coriander_leaves', 1.81], ['baking_soda', 1.04],
    ],
    cook: { veg: 'veg_fried', flour: 'flour_sauteed' },
    // Deep-fried: total fat as eaten, the same figures as Kanda bhajiya (Kumar et al. 2019's onion pakoda, 22.33 and
    // 32.33; what was left out, and why, is listed there): normal 27.33, light 22.33, heavy 32.33. No analysis of a
    // potato bhajiya was found.
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 22.33, normal: 27.33, heavy: 32.33 } },
    yield: {
      eaten_change_pct: -26,
      water_g: 180,
      how: 'Everything that goes in, plus the batter water, loses 26% as eaten: Bognár 2002, potato pancake, deep-fried, 0.74 ± 0.02, a potato-and-batter item fried the same way (the oil taken up is inside his factor).',
    },
    servings: [
      { unit: 'plate', label: '1 small plate', share: 1 / 6, source: 'Indiaphile: 6 servings from 1 lb potatoes' },
      { unit: 'plate', label: '1 plate', share: 1 / 5.44, source: 'Hebbar’s Kitchen: 3 servings from 2 potatoes, 5.44 at this batch' },
    ],
    estimated: 'The fat figures are for onion pakoda, used here for potato slices; Hebbar’s potato size is assumed.',
    sources: [
      { cite: 'Indiaphile (Puja), Batata na bhajiya', url: 'https://indiaphile.info/batata-na-bhajiya/' },
      { cite: "Hebbar's Kitchen, Aloo pakora (potato bajji)", url: 'https://hebbarskitchen.com/aloo-pakora-recipe-potato-bajji-recipe/' },
      { cite: 'Indian Healthy Recipes, Samosa: 4 medium potatoes weighed at 500 g (the potato size)', url: 'https://www.indianhealthyrecipes.com/samosa-recipe-make-samosa/' },
      { cite: 'Kumar A, Sehrawat R, Saxena DC. J Inst Eng India Ser A 2019;100:593–599 (onion pakoda fat)', url: 'https://doi.org/10.1007/s40030-019-00385-9' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): potato pancake, deep-fried' },
    ],
  },
  {
    id: 'marcha-na-bhajiya',
    name: 'Marcha na bhajiya',
    aliases: [
      'marcha bhajiya', 'marcha na bhajia', 'marcha bhajia', 'mirchi bhajiya', 'mirchi bhajia', 'mirchi bajji',
      'mirchi pakoda', 'mirchi pakora', 'chilli bhajia', 'chilli bhajiya', 'green chilli bhajia', 'green chili pakoda',
      'chilli pakora', 'mirapakaya bajji', 'milagai bajji', 'bhavnagri marcha bhajiya', 'bhavnagri mirchi pakoda',
      'મરચાના ભજીયા', 'મરચાં ભજીયા', 'ભાવનગરી મરચાના ભજીયા', 'मिर्ची पकोड़ा', 'मिर्च के पकोड़े', 'मिर्ची बज्जी',
    ],
    group: 'Farsan, fried',
    processing: 'processed',
    refined_carbs: false, // besan, rice flour and chilli
    // Long, mild green chillies coated in besan batter and deep-fried. Per Mayuri's Jikoni's batch (A: 12 to 15 long
    // green chillies, taken as 13.5); Foodviva (B: 6, stuffed) is scaled ×2.25. Neither weighs its chillies, so each is
    // USDA's hot green chilli, 1 pepper = 45 g (piece size assumed): 607.5 g. Batter: besan ½ cup (A, which allows moong
    // flour instead) and ½ cup + 2 tbsp (B), USDA 92 g a cup; rice flour 2 tbsp (A) and ¼ cup (B), 158 g a cup; chilli
    // powder ½ tsp (A) and ¼ tsp (B), USDA cayenne 1.8 g a tsp; water ½ to ⅔ cup (A, a range taken at its middle,
    // 140 g) and ½ cup (B, 120 g; B's card lists it under the stuffing and its method uses about ½ cup for the batter,
    // counted once: assumed). Salt: A's ½ to ¾ tsp (taken as ⅝, 3.75 g); B's is "to taste", so A's is used for both.
    // A alone, at half: turmeric ¼ tsp and 1 tsp of hot oil rubbed into the batter (oil_in_dough). B's stuffing, each
    // at half: roasted chana dal 2 tbsp, weighed and counted as raw chickpeas (USDA 12.5 g a tbsp; proxy assumed),
    // sesame ½ tbsp (9 g a tbsp), coriander seed 1 tbsp (5 g), dry coconut powder 2 tbsp (USDA shredded coconut 93 g a
    // cup) and lemon juice ½ tbsp (244 g a cup). Left out: ajwain ¼ tsp in each, and the hing and soda.
    batch: [
      ['green_chilli', 607.5], ['besan', 87.69], ['rice_flour', 54.31], ['chilli_powder', 0.96], ['salt', 3.75],
      ['turmeric', 0.38], ['oil_in_dough', 2.25], ['chickpeas_raw', 28.12], ['sesame', 5.06],
      ['coriander_powder', 5.62], ['coconut_dry', 13.08], ['lemon_juice', 8.58],
    ],
    cook: { veg: 'veg_fried', flour: 'flour_sauteed', legume: 'legume_fried' },
    // Deep-fried: total fat as eaten, the same figures as Kanda bhajiya (Kumar et al. 2019's onion pakoda, 22.33 and
    // 32.33; what was left out, and why, is listed there): normal 27.33, light 22.33, heavy 32.33. No analysis of a
    // chilli bhajiya was found.
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 22.33, normal: 27.33, heavy: 32.33 } },
    yield: {
      eaten_change_pct: -25,
      water_g: 205,
      how: 'Everything that goes in, plus the batter water (140 g in A, 120 g scaled to 270 g in B; mean 205 g), loses 25% as eaten: FSANZ AUSNUT weight-change factor for eggplant or green pepper, floured or battered, shallow fried, the nearest battered pepper (the oil taken up is inside that figure).',
    },
    servings: [
      { unit: 'bhajiya', label: '1 marcha bhajiya', share: 1 / 13.5, source: 'Mayuri’s Jikoni: 12 to 15 bhajias (taken as 13.5) per batch' },
      { unit: 'plate', label: '1 plate (3 bhajiya)', share: 1 / 4.5, source: 'Foodviva: 2 servings from 6 chillies, 4.5 at this batch' },
    ],
    estimated: 'The chilli weight is USDA’s, not the recipes’, and it sets most of the batch; the fat figures are for onion pakoda, used here for chillies.',
    sources: [
      { cite: 'Mayuri’s Jikoni (Mayuri Patel), Green chilli bhajia (bajji)', url: 'https://mayuris-jikoni.com/2014/07/28/423-green-chilli-bhajia-bajji/' },
      { cite: 'Foodviva (Foram), Mirchi bajji (stuffed)', url: 'https://foodviva.com/snacks-recipes/mirchi-bajji/' },
      { cite: 'USDA SR Legacy 170497, Peppers, hot chili, green, raw: 1 pepper = 45 g (the chilli size)' },
      { cite: 'Kumar A, Sehrawat R, Saxena DC. J Inst Eng India Ser A 2019;100:593–599 (onion pakoda fat)', url: 'https://doi.org/10.1007/s40030-019-00385-9' },
      { cite: 'FSANZ AUSNUT weight-change factors: eggplant, green pepper, floured or battered, shallow fried, −25%' },
    ],
  },
];
