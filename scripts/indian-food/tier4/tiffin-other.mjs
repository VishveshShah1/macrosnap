// Tier 4, everything else: South Indian tiffin (onion uttapam, pesarattu, adai, rava upma, ven pongal). Read by
// scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier4/tiffin-other.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 4.5 g a teaspoon and 13.6 g a tablespoon; ghee 4.3 g and 12.8 g; salt 6 g a teaspoon; turmeric 3.0 g,
// chilli powder 1.8 g, cumin 2.1 g, mustard seed 2.0 g and fenugreek seed 3.7 g a teaspoon; an Indian green chilli
// about 4 g; a medium onion 110 g, a large one 150 g; cups of 240 ml unless the page states its own cup). Other USDA
// measures used: raw long-grain rice and parboiled rice 185 g a cup; raw mung beans 207 g a cup and 13 g a tablespoon;
// raw mungo beans (urad) 207 g a cup; raw pigeon peas (toor dal) 205 g a cup; raw chickpeas (chana dal) 200 g a cup and
// 12.5 g a tablespoon; semolina 167 g a cup; chopped onion 160 g a cup and 10 g a tablespoon; ginger 2 g a teaspoon;
// black pepper 2.9 g a teaspoon whole; a cashew kernel 1.575 g (USDA oil-roasted cashews, 18 kernels an ounce). Ginger
// "1 inch" is 6 g, as tier 1 does (assumed). Curry leaves and hing are left out (under 1 g a batch, no USDA entry).
// "Oil" with no kind is refined sunflower oil (RECIPE-SPEC, tier 4; assumed). Water is never an ingredient: it only
// changes the cooked weight (`yield`).
//
// Rice and moong dal that are boiled soft (pongal) are weighed dry and turned into USDA's cooked forms by the build
// (`rice_cooked`, `moong_dal`), as tier 1's khichdi does. Pulses soaked and ground raw into a batter (pesarattu, adai,
// uttapam) take USDA's raw forms instead, because they are never boiled: `moong_raw` (whole green moong), `urad_raw`
// (urad dal; USDA has whole urad only), `chickpeas_raw` (chana dal, the split Bengal gram) and `tuvar_raw` (toor dal,
// defined in tier1/farsan-steamed.mjs); `tuvar_dal` and `chana_dal` are USDA's boiled forms and would count the
// leaching of a boil the batter never has. Soaked grains bring water into a batter: soaked pulses take up 77% of their
// dry weight (Pathan et al. 2023, Sci Rep, doi:10.1038/s41598-023-33802-y, Table 1, untreated chickpeas soaked 9 h;
// other pulses assumed alike, as RECIPE-SPEC says) and rice a quarter (assumed). That water only enters `water_g`.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

const CFTRI = {
  cite: 'Venkateshmurthy K, Raghavarao KSMS. Analysis of modes of heat transfer in baking Indian rice pan cake (dosa), a breakfast food. J Food Sci Technol 2015;52(8):5357–5363, doi:10.1007/s13197-010-0204-0 (fermented rice-urad batter 65% water, baked dosa 35%; dosas 2–4 mm thick; 0.1 kg or 100 ml of batter a dosa)',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4519496/',
};
const SOAK = 'Pathan et al., Scientific Reports 2023, doi:10.1038/s41598-023-33802-y (untreated chickpeas gain 75.65–77.75% in a 9 h soak, Table 1)';

export const DISHES = [
  {
    id: 'onion-uttapam',
    name: 'Onion uttapam',
    aliases: [
      'uttapam', 'uthappam', 'uttappa', 'oothappam', 'utappam', 'uthapam', 'onion uthappam', 'onion uttappa',
      'onion oothappam', 'onion utappam', 'onion uttapa', 'vengaya uthappam', 'vengaya oothappam', 'onion uttapam dosa',
      'வெங்காய ஊத்தப்பம்', 'ஊத்தப்பம்', 'ಉತ್ತಪ್ಪ', 'उत्तपम', 'प्याज उत्तपम', 'अनियन उत्तपम',
    ],
    group: 'South Indian tiffin',
    processing: 'processed',
    refined_carbs: true, // most of the carbohydrate is white rice
    // A thick round of fermented rice and urad batter topped with chopped onion, green chilli and coriander, cooked with
    // oil on the tawa. Per 400 g rice: both recipes weigh 2 cups of rice at 400 g, so neither is scaled. Rice: idli rice
    // (Veg Recipes of India, A, as `parboiled_rice`) and raw rice, the first of B's choices (Indian Healthy Recipes, B, as
    // `rice`), so half of each. Urad dal 120 g (A) and 100 g (B), both weighed. Fenugreek seed ¼ tsp (A) and ½ tsp (B).
    // Salt: 1 tsp rock salt (A) and ½ tsp (B). B alone, at half: 25 g chana dal and 20 g thick poha in the batter (both
    // weighed, marked optional; part of B's batter). Topping: chopped onion 1 cup (A) and 1 large, "1 cup chopped" (B), each
    // 160 g (USDA chopped onion a cup); green chillies 2–3 in both (2½, 4 g each); coriander leaves ⅓ cup (A) and ¼ cup (B;
    // USDA 4 g a ¼ cup). B alone, at half: ¼ cup grated carrot (USDA 110 g a cup, 27.5 g). Left out: curry leaves (A) and
    // B's tomato, marked optional and not part of an onion uttapam.
    batch: [
      ['parboiled_rice', 200], ['rice', 200], ['urad_raw', 110], ['chickpeas_raw', 12.5], ['poha', 10],
      ['fenugreek_seed', 1.39], ['salt', 4.5], ['onion', 160], ['green_chilli', 10], ['coriander_leaves', 4.67],
      ['carrot', 13.75],
    ],
    cook: { grain: 'flour_baked', legume: 'legume_fried', veg: 'veg_stirfry' },
    rf: { coriander_leaves: 'veg_stirfry' }, // pressed into the batter and cooked with the onion
    // Tawa oil: 2–3 tbsp for 8 uttapams (B, taken as 2½, 34 g). A only says "oil, as required" (with a brush on the tawa
    // and a drizzle over each uttapam), so normal rests on B's amount alone (RECIPE-SPEC: a recipe that gives no amount of
    // fat takes the other's). Both allow oil, ghee or butter; oil with no kind is sunflower (tier 4). Heavy is ×2 (assumed:
    // no published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 34, heavy_factor: 2 },
    yield: {
      moisture_pct: 48.4,
      water_g: 539.3,
      how: 'A thick uttapam is taken to be 48.4% water as eaten, USDA’s analysed griddle pancake (SR Legacy 172771, pancakes, plain, frozen, ready-to-heat), the closest analysed food: a soft, thick round cooked on a hot griddle. Using it for uttapam is an assumption (no analysis of uttapam was found; the 35% measured for a thin crisp dosa does not fit a cake this thick). At that moisture the batter, topping and oil lose about 20% of their weight on the tawa, more than the published pan-fried pancake losses (FSANZ AUSNUT −11%; Bognár 2002, 0.89), since the onion on top is cooked until it browns. Water in, for the check: grinding water ½ + ¾ cup (A, 300 g) and ¾–1 + ½ cup plus the ¼ cup the poha soaks in (B, 390 g; the poha water taken as going in with it, assumed), mean 345 g; plus 77% of the soaked dals (94.3 g; Pathan et al. 2023, chickpeas, assumed alike) and a quarter of the rice (100 g, assumed).',
    },
    servings: [
      { unit: 'uttapam', label: '1 uttapam', share: 1 / 8, source: 'Indian Healthy Recipes: 8 uttapams from 400 g rice' },
    ],
    estimated: 'The moisture (48.4%) is USDA’s analysed pancake, assumed for uttapam; the oil rests on one recipe, as the other says only "as required". Split urad dal is counted as whole urad (USDA has no split urad).',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Onion uttapam (with homemade batter)', url: 'https://www.vegrecipesofindia.com/onion-uttapam/' },
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Uttapam (uthappam)', url: 'https://www.indianhealthyrecipes.com/uttapam-recipe-uthappam/' },
      { cite: 'USDA SR Legacy 172771, Pancakes plain, frozen, ready-to-heat: water 48.4 g per 100 g' },
      { cite: 'FSANZ AUSNUT weight-change factors: pancakes and crepes, sweet, savoury or stuffed, fried, −11%' },
      { cite: SOAK },
    ],
  },

  {
    id: 'pesarattu',
    name: 'Pesarattu',
    aliases: [
      'pesarattu dosa', 'pesara attu', 'pesara dosa', 'pesara dosai', 'andhra pesarattu', 'green moong dosa',
      'green gram dosa', 'whole moong dosa', 'moong dosa', 'mung bean dosa', 'pachai payaru dosai', 'hesaru dosa',
      'పెసరట్టు', 'பெசரட்டு', 'ಹೆಸರು ದೋಸೆ', 'पेसरट्टू', 'मूंग डोसा',
    ],
    group: 'South Indian tiffin',
    processing: 'whole',
    refined_carbs: false, // the whole moong is most of the carbohydrate
    // Whole green moong soaked with a little rice and ground raw with ginger, green chilli, cumin and salt, then spread
    // thin on a hot tawa with oil or ghee. Per 1 cup whole moong (USDA raw mung beans 207 g a cup): both recipes use 1
    // cup, so neither is scaled. Raw rice: 1–2 tbsp (Indian Healthy Recipes, A, marked optional, taken as 1½; USDA raw
    // rice 11.6 g a tbsp, 17.3 g) and ½ cup (Kannamma Cooks, B, 92.5 g). Ginger ¾ inch (A, 4.5 g) and 1 inch (B, 6 g).
    // Green chillies 2 (A) and 3 (B). Cumin seed ½–1 tsp (A, ¾) and 1 tsp (B). Salt ¼ tsp (A) and 1 tsp (B). B alone, at
    // half: ¼ tsp fenugreek seed. Left out: A's optional topping of onion and chilli sautéed in 1 tbsp oil and sprinkled
    // over "as much as you like" (a garnish; B has none).
    batch: [
      ['moong_raw', 207], ['rice', 54.9], ['ginger', 5.25], ['green_chilli', 10], ['cumin', 1.84], ['fenugreek_seed', 0.46],
      ['salt', 3.75],
    ],
    cook: { legume: 'legume_fried', grain: 'flour_baked', veg: 'veg_stirfry' },
    // Tawa fat, each recipe's total from its ingredient list: 2 tbsp ghee "or oil" (A, 25.6 g; its steps say 1 tsp a
    // pesarattu, which for its 14 would be 60 g) and 3 tbsp oil (B, 40.8 g; its steps say ¼ tsp a pesarattu, 28 g for its
    // 25); the mean, 33.2 g. Both allow oil or ghee: oil is the everyday choice and B's first, so A's grams are counted as
    // oil, and oil with no kind is sunflower (tier 4). Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 33.2, heavy_factor: 2 },
    yield: {
      moisture_pct: 35,
      water_g: 413.1,
      how: 'A pesarattu is taken to be 35% water as eaten, the baked rice-urad dosa measured by Venkateshmurthy and Raghavarao 2015 (CFTRI: batter 65%, dosa 35% water), the one measured thin crepe from a tawa; using it for a moong crepe spread as thin is an assumption (no analysis of pesarattu was found): A cooks it until crisp, while B covers it and cooks it about 30 seconds a side, which leaves more water. Water in, for the check: the soaked moong takes up 77% of its weight (159.4 g; Pathan et al. 2023, chickpeas, assumed alike) and the rice a quarter (13.7 g, assumed), plus the grinding water, up to 1 cup in B (240 g), which A leaves unmeasured, so B’s is used for both. The batter is then about 65% water, as the CFTRI batter was.',
    },
    servings: [
      { unit: 'pesarattu', label: '1 pesarattu', share: 150 / 696.1, source: 'Indian Healthy Recipes: ½–¾ cup of batter a pesarattu (the middle, 150 ml), at 1.0 g/ml (CFTRI: 100 ml of dosa batter weighs 0.1 kg); the batch is 696.1 g of batter. Its recipe card’s count of 14 does not fit that ladle and is not used' },
      { unit: 'pesarattu', label: '1 small pesarattu', share: 80 / 696.1, source: 'Kannamma Cooks: ⅓ cup (80 ml) of batter a pesarattu, at 1.0 g/ml (CFTRI); the batch is 696.1 g of batter. Its card’s count of 25 does not fit that ladle and is not used' },
    ],
    estimated: 'The moisture (35%) is measured for a thin crisp rice-urad dosa and assumed for pesarattu: a softer, thicker one holds more water and has fewer calories per 100 g. B uses much more rice than A, so the rice is the mean of a wide range.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Pesarattu (Andhra whole moong dosa)', url: 'https://www.indianhealthyrecipes.com/andhra-pesarattu-whole-moong-dosa/' },
      { cite: 'Kannamma Cooks, Pesarattu (Andhra pesarattu, green moong dal dosa)', url: 'https://www.kannammacooks.com/pesarattu-recipe-andhra-pesarattu/' },
      CFTRI,
      { cite: SOAK },
    ],
  },

  {
    id: 'adai',
    name: 'Adai',
    aliases: [
      'adai dosa', 'adai dosai', 'paruppu adai', 'mixed dal dosa', 'mixed lentil dosa', 'lentil dosa', 'multi dal dosa',
      'protein dosa', 'arisi paruppu adai', 'அடை', 'அடை தோசை', 'अडई', 'अडई डोसा',
    ],
    group: 'South Indian tiffin',
    processing: 'whole',
    refined_carbs: true, // white rice is about 53% of the carbohydrate (as tier 1's handvo, set true at 53%)
    // Rice and mixed dals soaked together and ground coarse with dried red chillies and ginger, onion stirred in, spread on
    // a hot tawa and cooked crisp on both sides with oil. Per 1 cup (185 g) of rice. Indian Healthy Recipes (A) uses ¾ cup
    // idli or parboiled rice (138.75 g), scaled ×1.3333; Padhu's Kitchen (B) uses ½ cup raw rice and ½ cup parboiled rice,
    // not scaled. The dals are ground raw, so they take USDA's raw pulses (see the header): chana dal ¼ cup in both (USDA
    // raw chickpeas 200 g a cup; 66.7 g scaled and 50 g); toor dal ¼ cup (A, 68.3 g scaled) and ½ cup (B, 102.5 g); urad
    // dal 2 tbsp (A, 34.5 g scaled) and 1 tbsp (B, 12.9 g); split moong dal 2 tbsp (A only, USDA raw mung beans 13 g a
    // tbsp, 34.7 g scaled), at half. Dried red chillies 4–5 (A, 4½) and 3 (B), each 0.5 g of chilli powder (assumed, as
    // tier 2 does). Ginger ¾–1 inch (A, 7 g scaled); B's "1 small bit" is unmeasured, so A's amount. Salt ½ tsp (A, 4 g
    // scaled); B says "as required", so A's. Onion: 1 small, "about 2 to 3 tbsp chopped" (A, 25 g; 33.3 g scaled) and 2–3
    // finely chopped (B, taken as 2½ medium, 275 g). A alone, at half: ¾–1 tsp cumin seed and 2 tbsp coriander leaves.
    // B alone, at half: 2 green chillies and 2 tbsp grated coconut (USDA shredded 80 g a cup, 10 g). Left out: hing (both),
    // B's curry leaves, and B's optional half carrot and handful of drumstick leaves (its own additions, not part of a
    // plain adai).
    batch: [
      ['parboiled_rice', 138.75], ['rice', 46.25], ['tuvar_raw', 85.42], ['chickpeas_raw', 58.33], ['urad_raw', 23.72],
      ['moong_raw', 17.33], ['chilli_powder', 2.25], ['green_chilli', 4], ['ginger', 7], ['cumin', 1.23], ['salt', 4],
      ['onion', 154.2], ['coriander_leaves', 1.33], ['coconut_fresh', 5],
    ],
    cook: { grain: 'flour_baked', legume: 'legume_fried', veg: 'veg_stirfry' },
    // Tawa oil: 2 tbsp in A's list (27.2 g; 36.3 g scaled; its steps say ½ tsp an adai, 18 g for its 8); B gives no total,
    // but a tsp around each adai and another after it is flipped (2 tsp, 9 g, for 6–7 adais, taken as 6½: 58.5 g; the
    // little poured into the holes is unmeasured and not counted); the mean, 47.4 g. A says only "oil (or ghee)" and B
    // names sesame (gingelly) oil, the Tamil choice, so the batch takes sesame oil (the named fat, RECIPE-SPEC). Heavy is ×2
    // (assumed: no published restaurant figure found).
    fat: { type: 'sesame_oil', g: 47.4, heavy_factor: 2 },
    yield: {
      moisture_pct: 42,
      water_g: 348.6,
      how: 'An adai is taken to be 42% water as eaten (assumed): it is spread thicker than a dosa and cooked crisp on both sides, so it is placed midway between the two measured tawa foods nearest it, the thin crisp rice-urad dosa at 35% (Venkateshmurthy and Raghavarao 2015, CFTRI) and USDA’s analysed griddle pancake at 48.4% (SR Legacy 172771, pancakes, plain, frozen, ready-to-heat). No analysis of adai was found. Water in, for the check: grinding water ½ cup in A (160 g scaled; B unmeasured, so A’s), the 77% the soaked dals take up (142.3 g; Pathan et al. 2023, chickpeas, assumed alike) and a quarter of the rice (46.3 g, assumed).',
    },
    servings: [
      { unit: 'adai', label: '1 adai', share: 1 / 6.5, source: "Padhu's Kitchen: 6–7 adais from 1 cup of rice" },
      { unit: 'adai', label: '1 thin adai', share: 138.75 / 8 / 185, source: 'Indian Healthy Recipes: 8 adais from ¾ cup (138.75 g) of rice' },
    ],
    estimated: 'The moisture (42%) is assumed between a measured crisp dosa and a measured pancake. Split urad and moong dal are counted as USDA’s whole raw beans, a little more fibre. B stirs in about eight times the onion A does, so the onion is the mean of a wide range.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Adai (adai dosa)', url: 'https://www.indianhealthyrecipes.com/adai-recipe-adai-dosa/' },
      { cite: "Padhu's Kitchen (Padhu Sankar), Adai recipe (adai dosa)", url: 'https://www.padhuskitchen.com/2009/11/protein-and-iron-rich-adai-recipe.html' },
      CFTRI,
      { cite: 'USDA SR Legacy 172771, Pancakes plain, frozen, ready-to-heat: water 48.4 g per 100 g' },
      { cite: SOAK },
    ],
  },

  {
    id: 'rava-upma',
    name: 'Rava upma',
    aliases: [
      'upma', 'sooji upma', 'suji upma', 'semolina upma', 'uppittu', 'rave uppittu', 'rava uppittu',
      'khara bath', 'uppuma', 'rava uppuma', 'uppumavu', 'upeet', 'vegetable upma', 'veg upma', 'ரவா உப்புமா', 'ಉಪ್ಪಿಟ್ಟು',
      'ఉప్మా', 'उपमा', 'रवा उपमा', 'सूजी उपमा',
    ],
    group: 'South Indian tiffin',
    processing: 'whole',
    refined_carbs: true, // the semolina is most of the carbohydrate
    // Semolina dry-roasted, a tempering of mustard seed, urad and chana dal, cashews, ginger, chilli and onion, the
    // vegetables, then water brought to the boil and the semolina stirred in until it is taken up. Per 182 g semolina, the
    // cup Cook with Manali (A) weighs. Indian Healthy Recipes (B) uses 1 cup, counted at USDA's 167 g, scaled ×1.0898.
    // Onion: 1 small, weighed at 70 g (A) and ¼ cup chopped (B, 40 g). Green chilli 1 (A) and 1–2 (B, taken as 1½).
    // Ginger: 1 tsp chopped (A, 2 g) and ½–¾ tsp minced (B, the middle, 1.25 g). Mustard seed 1 tsp (A) and ½ tsp (B).
    // Urad dal 1 tsp in both (USDA raw mungo beans, 4.31 g a tsp). Chana dal 1 tsp (A) and 1½ tsp (B; USDA raw chickpeas
    // 4.17 g a tsp). Cashews 7–8 (A, 7½) and 8–12 (B, 10). Peas: 3 tbsp (A, frozen; USDA 145 g a cup, 27.2 g) and B's
    // ½ cup of mixed carrot, beans and peas (optional, but the vegetables are part of the dish), taken as a third of each
    // by volume (USDA chopped carrot 128 g, green beans 100 g and peas 145 g a cup: 21.3, 16.7 and 24.2 g); the carrot
    // and beans are in B only, at half. Salt ¾ tsp (A) and ½–¾ tsp (B, ⅝). A alone, at half: 1 tbsp coriander leaves
    // (1 g) and 1 tsp lemon juice in the pot (5.1 g). B alone, at half: ½ tsp cumin seed. Ghee stirred in at the end is
    // the smaller of two fats, so it stays in the base: 1 tsp (A, 4.3 g) and 2 tsp (B, optional, 8.6 g; 9.4 g scaled),
    // mean 6.84 g. Left out: hing and curry leaves (both); B's peanuts fried apart to garnish (optional, offered instead of
    // the cashews) and lemon to serve; A's extra coriander to garnish.
    batch: [
      ['semolina', 182], ['onion', 56.8], ['green_chilli', 5.27], ['ginger', 1.68], ['mustard_seed', 1.55],
      ['cumin', 0.57], ['urad_raw', 4.51], ['chickpeas_raw', 5.49], ['cashews', 14.49], ['peas', 26.77],
      ['carrot', 11.62], ['green_beans', 9.08], ['salt', 4.29], ['coriander_leaves', 0.5], ['lemon_juice', 2.54],
      ['ghee_in_dough', 6.84],
    ],
    cook: { bread: 'flour_boiled', veg: 'veg_boiled', legume: 'legume_fried' }, // dals fried in the tempering
    // Oil in the tempering: 1½ tbsp (A, 20.4 g; avocado oil, "or ghee") and 2–2½ tbsp (B, the middle 30.6 g; 33.35 g
    // scaled); the mean, 26.9 g. Neither names a kind, so sunflower oil (tier 4). Heavy is ×2 (assumed: no published
    // restaurant figure found).
    fat: { type: 'sunflower_oil', g: 26.9, heavy_factor: 2 },
    yield: {
      water_g: 747.2,
      loss_pct: 12,
      how: 'Everything plus the water (3 cups, stated as 24 oz, in A: 710 g; 3 cups in B, 720 g, 784.7 g scaled; mean 747.2 g), less 12%: both bring the water to a rolling boil in an open pan, stir the semolina in and cook it covered for 2–4 minutes until the water is taken up. 12% is Bognár 2002’s weight yield for semolina pudding (0.88 ± 0.04), the nearest published figure for semolina cooked thick in liquid; using it for upma is an assumption (FSANZ gives hot porridge from grains other than rice −13%).',
    },
    servings: [
      katori(144, 'USDA FNDDS 2021–2023 food 58174000, Upma: 1 cup cooked = 170 g, 0.72 g/ml'),
      { unit: 'plate', label: '1 plate', share: 1 / 3, source: 'Cook with Manali: 3 servings from 1 cup (182 g) of semolina' },
    ],
    estimated: 'The boil-off (12%) is borrowed from semolina pudding and assumed for upma. Split urad dal is counted as whole urad (USDA has no split urad).',
    sources: [
      { cite: 'Cook with Manali (Manali Singh), Upma (rava upma)', url: 'https://www.cookwithmanali.com/upma/' },
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Upma (rava upma)', url: 'https://www.indianhealthyrecipes.com/upma-recipe/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): semolina pudding, 0.88' },
      { cite: 'USDA FoodData Central, FNDDS 2021–2023 food 58174000 Upma (fdcId 2709128): 1 cup cooked = 170 g (the katori density)', url: 'https://fdc.nal.usda.gov/portal-data/external/2709128' },
    ],
  },

  {
    id: 'ven-pongal',
    name: 'Ven pongal',
    aliases: [
      'venn pongal', 'khara pongal', 'kara pongal', 'ghee pongal', 'milagu pongal', 'pepper pongal',
      'katte pongali', 'pongal', 'savoury pongal', 'savory pongal', 'வெண் பொங்கல்', 'ಖಾರ ಪೊಂಗಲ್', 'కట్టె పొంగలి',
      'वेन पोंगल', 'खारा पोंगल', 'rice and moong dal pongal',
    ],
    group: 'South Indian tiffin',
    processing: 'whole',
    refined_carbs: true, // the white rice is about 60% of the carbohydrate
    // Rice and split yellow moong dal cooked soft, then a ghee tempering of cumin, black pepper, ginger and cashews
    // stirred in. Per 100 g raw rice: both recipes weigh ½ cup rice at 100 g, so neither is scaled. Moong dal 60 g (Veg
    // Recipes of India, A) and 100 g (Indian Healthy Recipes, B). Cumin: ½ tsp in the cooker and 1 tsp in the tempering
    // (A, 3.15 g) and ¾ tsp (B, 1.58 g). Black pepper: 1 tsp whole peppercorns (A, 2.9 g) and ½ tsp lightly crushed
    // (B, counted by the whole-peppercorn teaspoon, 1.45 g). Ginger 1 inch in both (6 g). Cashews: 10–12 (A, taken as
    // 11, 17.3 g) and 10 (B, 15.8 g). Salt: A says "as required", so B's ½ tsp (3 g) is used for both. Left out: hing
    // and curry leaves (both); B's slit green chilli and pinch of turmeric, both marked optional (B notes that green
    // chilli is not traditional in pongal).
    batch: [
      ['rice_cooked', 100], ['moong_dal', 80], ['cumin', 2.36], ['black_pepper', 2.18], ['ginger', 6], ['cashews', 16.5],
      ['salt', 3],
    ],
    cook: { veg: 'veg_boiled' }, // the ginger cooks in the pot (A) or in the tempering stirred in (B)
    // Ghee: 2–3 tbsp in both (each taken as 2½, 32 g), the tempering that fries the cashews and spices and is stirred
    // into the pot. B's extra ½ tbsp spooned over to serve is the ghee-on-top add-on. Heavy is ×2 (assumed: no
    // published restaurant figure found).
    fat: { type: 'ghee', g: 32, heavy_factor: 2 },
    yield: {
      water_g: 785,
      loss_pct: 5,
      how: 'Everything plus the water (3–3¼ cups in A, taken as the middle, 750 g; 800–840 ml in B, the middle 820 g; mean 785 g), less 5% (assumed: pressure cooked with the lid on, as tier 1’s khichdi). Both cook it to a soft, porridge-like pongal; adding hot water to loosen it is optional in both and not counted.',
    },
    servings: [
      katori(165, 'a soft rice and dal porridge, about 0.83 g/ml as tier 1’s khichdi: between USDA cooked rice (158 g per cup) and cooked oats (234 g per cup)'),
      { unit: 'plate', label: '1 plate', share: 1 / 3, source: 'Both recipes: 3 servings from 100 g of rice' },
    ],
    estimated: 'Split moong dal is counted as cooked whole mung beans (USDA has no split moong): a little more fibre than the real dish. The 5% boil-off under the cooker lid is assumed.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Ven pongal (khara pongal)', url: 'https://www.vegrecipesofindia.com/ven-pongal-recipe-khara-pongal-recipe/' },
      { cite: "Indian Healthy Recipes (Swasthi Shreekanth), Ven pongal (khara pongal)", url: 'https://www.indianhealthyrecipes.com/pongal-recipe-venn-pongal/' },
    ],
  },
];
