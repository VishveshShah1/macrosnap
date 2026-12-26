// Tier 4, Sambar, rasam and sides: the chutneys served with idli and dosa (coconut, tomato and peanut chutney). Idli
// podi is written out at the bottom but held out of DISHES (see the note there). Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier4/south-chutneys.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g a tablespoon and 4.5 g a teaspoon, salt 6 g a teaspoon, sugar 4.2 g a teaspoon, sesame 9 g a
// tablespoon, mustard seed 2.0 g and cumin 2.1 g a teaspoon, an Indian green chilli about 4 g, a garlic clove 3 g, a
// medium onion 110 g); any other measure names its USDA food or the recipe that weighed it. Cups are 240 ml unless a
// recipe says otherwise. Water is never an ingredient: it only changes the cooked weight (`yield`). Curry leaves and
// hing are left out (under 1 g, no USDA entry). Oil with no kind named is sunflower oil in tier 4 (assumed). Raw parts
// of a chutney map to 'none'; the tempering (mustard seed, urad dal and curry leaves fried in oil) is the cooking fat,
// and a chutney whose base is sautéed in the same oil before grinding counts both pours as one fat, as tier 2's dals do.
// Dry-roasted dals, seeds and nuts take USDA's roasted-nut retention class, the nearest dry-roast class.
// `red_chilli_dried` is tier 1's key (tier1/sides-1.mjs, USDA sun-dried hot chile).

export const DISHES = [
  {
    id: 'coconut-chutney',
    name: 'Coconut chutney',
    aliases: [
      'thengai chutney', 'thengai chutni', 'thenga chutney', 'kobbari chutney', 'kobbari pachadi', 'kayi chutney',
      'kai chutney', 'white coconut chutney', 'coconut chutney for idli', 'coconut chutney for dosa',
      'south indian coconut chutney', 'nariyal chutney', 'nariyal ki chutney', 'nariyal chatni',
      'தேங்காய் சட்னி', 'కొబ్బరి చట్నీ', 'ಕಾಯಿ ಚಟ್ನಿ', 'नारियल की चटनी', 'नारियल चटनी',
    ],
    group: 'Sambar, rasam and sides',
    processing: 'whole',
    refined_carbs: false,
    // Fresh coconut ground raw with roasted gram (dalia, pottukadalai), green chilli and ginger, then tempered. Per
    // 100 g fresh grated coconut. Neither recipe weighs it, so both cups are weighed by USDA's shredded fresh coconut,
    // 80 g a cup: ½ cup (Veg Recipes of India, A; "tightly packed", so probably heavier; assumed) = 40 g, scaled ×2.5,
    // and ¾ cup (Piping Pot Curry, B) = 60 g, scaled ×1.667. Roasted gram 2 tbsp in both (A marks it optional; part of
    // this chutney), weighed as USDA raw chickpeas, 12.5 g a tbsp (assumed: USDA has no roasted gram, which is a
    // little lighter by the spoon), and counted as raw chickpeas with the dry-roast retention class. Green chillies 1–2
    // (A, taken as 1.5) and 1 (B). Ginger ½ inch in both (5 g, as Indian Healthy Recipes weighs ½ inch). Tempering:
    // mustard seed ½ tsp and urad dal ½ tsp (USDA raw mungo beans 207 g a cup) in both, dried red chillies 1 (A) and
    // 1–2 (B, taken as 1.5; USDA 0.5 g a sun-dried chile); cumin ½ tsp in A's tempering (marked optional) and in B's
    // grind. B alone: ½ tsp sugar (marked optional) and 1 tsp lemon juice (USDA 244 g a cup); each at half. Salt: A's is
    // "as per taste", so B's ½ tsp (5 g scaled) is used for both.
    batch: [
      ['coconut_fresh', 100], ['chickpeas_raw', 52.08, 'nuts_roasted'], ['green_chilli', 10.83], ['ginger', 10.42],
      ['cumin', 2.19], ['mustard_seed', 2.08], ['urad_raw', 4.49], ['red_chilli_dried', 1.25], ['sugar', 1.75],
      ['lemon_juice', 4.24], ['salt', 5],
    ],
    cook: { veg: 'none', legume: 'legume_fried' }, // the urad dal fries in the tempering; the rest is ground raw
    // The tempering: ½ tbsp oil (A, 6.8 g, ×2.5 = 17 g) and 1 tbsp ghee or oil (B, 13.6 g, ×1.667 = 22.67 g); mean
    // 19.83 g. A allows any neutral oil and B oil or ghee, so oil, counted as sunflower oil (tier 4 default, assumed).
    // Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 19.83, heavy_factor: 2 },
    yield: {
      water_g: 165.6,
      loss_pct: 0,
      how: 'Everything plus the grinding water (3–4 tbsp in A, taken as 3½, 52.5 g, ×2.5 = 131.3 g; ½ cup in B, 120 g, ×1.667 = 200 g; mean 165.6 g): ground raw, and the tempering is poured over, so nothing is lost.',
    },
    servings: [
      { unit: 'chamchi', label: '1 chamchi (teaspoon)', g: 5, source: 'USDA SR Legacy 174289: hummus, a thick ground paste, 1 tbsp = 15 g, so 1 tsp = 5 g' },
      { unit: 'chamcho', label: '1 tablespoon', g: 15, source: 'USDA SR Legacy 174289: hummus, 1 tbsp = 15 g' },
      { unit: 'serving', label: '1 serving (with idli or dosa)', share: 1 / 7.5, source: 'Veg Recipes of India: 3 servings from ½ cup coconut, 7.5 per 100 g' },
    ],
    estimated: 'Neither recipe weighs its coconut, and USDA’s cup of shredded coconut (80 g) is lighter than a cup of fresh grated coconut as Indian cooks pack it (Indian Healthy Recipes weighs a loosely filled cup at 100 g, Cook with Manali 1½ cups at 190 g), so the real chutney probably has more coconut and fat, and less roasted gram, than these numbers show. Roasted gram is counted as raw chickpeas (USDA has no roasted gram).',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Coconut chutney (South Indian classic)', url: 'https://www.vegrecipesofindia.com/coconut-chutney-recipe-coconut-chutney/' },
      { cite: 'Piping Pot Curry, Coconut chutney (nariyal chutney)', url: 'https://pipingpotcurry.com/coconut-chutney/' },
      { cite: 'USDA SR Legacy 170169 coconut meat, raw: 1 cup shredded = 80 g (the cup weight)' },
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Tomato chutney: ½ inch ginger = 5 g (the ginger’s weight)', url: 'https://www.indianhealthyrecipes.com/onion-tomato-chutney-recipe/' },
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Idli chutney: 1 cup fresh grated coconut, loosely measured = 100 g (the cup-weight caveat)', url: 'https://www.indianhealthyrecipes.com/coconut-chutney-recipe-idli-dosa-chutney/' },
      { cite: 'Cook with Manali (Manali Singh), Coconut chutney: 1½ cups grated fresh coconut = 190 g (the cup-weight caveat)', url: 'https://www.cookwithmanali.com/coconut-chutney/' },
    ],
  },

  {
    id: 'peanut-chutney',
    name: 'Peanut chutney',
    aliases: [
      'verkadalai chutney', 'verkadalai chutni', 'palli chutney', 'pallila chutney', 'verusenaga chutney',
      'verusenaga pachadi', 'kadlekai chutney', 'shenga chutney', 'groundnut chutney', 'peanut chutney for idli',
      'peanut chutney for dosa', 'moongphali chutney', 'moongphali ki chutney', 'mungfali ki chutney',
      'வேர்க்கடலை சட்னி', 'పల్లి చట్నీ', 'ಕಡಲೆಕಾಯಿ ಚಟ್ನಿ', 'मूंगफली की चटनी',
    ],
    group: 'Sambar, rasam and sides',
    processing: 'whole',
    refined_carbs: false,
    // Per 80 g raw peanuts, Veg Recipes of India's batch (A), which weighs them; Cook with Manali (B) weighs its ½ cup
    // of raw peanuts at 60 g, so B is scaled ×1.333. Both roast the raw peanuts in the pan; they are entered as USDA's
    // dry-roasted peanuts at the same dry matter (raw 6.5% water, dry-roasted 1.81%: 80 g raw is 76.18 g roasted).
    // Chana dal, fried golden in the oil and ground in, counted as raw chickpeas: 2 tbsp, which A weighs at 20 g, and 1
    // tbsp (B; USDA raw chickpeas 12.5 g a tbsp, 16.67 g scaled). Green chillies 2–3 (A, taken as 2.5) and 1 (B). A
    // alone: 2 garlic cloves (its card says "2 inches", its method 2 cloves) and 1 tbsp sesame, which it weighs at 10 g;
    // B alone: ½ tsp cumin, ½ inch ginger (5 g, as Indian Healthy Recipes weighs ½ inch), ¼ tsp mustard seed in the
    // tempering and 2 tsp tamarind concentrate (counted as tamarind pulp, USDA 120 g a cup, 5 g; assumed); each at half.
    // Salt: A's is "as required", so B's ½ tsp (4 g scaled) is used for both.
    batch: [
      ['peanuts_roasted', 76.18], ['chickpeas_raw', 18.33], ['green_chilli', 7.67], ['garlic', 3], ['sesame', 5, 'nuts_roasted'],
      ['cumin', 0.7], ['ginger', 3.33], ['tamarind', 3.33], ['mustard_seed', 0.33], ['salt', 4],
    ],
    cook: { legume: 'legume_fried', veg: 'veg_stirfry' },
    rf: { ginger: 'none' }, // B grinds its ginger raw
    // The fat: 1 tbsp oil to roast the dal and peanuts (A, 13.6 g; no tempering) and 1 tbsp to roast plus 1½ tsp to
    // temper (B, 20.35 g, ×1.333 = 27.13 g); mean 20.37 g. A allows any neutral oil and B names none, so sunflower oil
    // (tier 4 default, assumed). Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 20.37, heavy_factor: 2 },
    yield: {
      water_g: 195,
      loss_pct: 0,
      how: 'Everything plus the grinding water (¾ cup in A, 180 g; ½ cup plus 2–3 tbsp in B, taken as 2½ tbsp, 157.5 g, ×1.333 = 210 g; mean 195 g): the roasted parts are ground with the water, so nothing more is lost. The peanuts’ roasting loss is already in their dry-roasted weight; the minute’s sauté of the chillies and garlic in A is taken as no loss (assumed). Check: B says its batch makes 1 cup; its parts and water come to about 265 g, about a cup at hummus’s 1.03 g/ml.',
    },
    servings: [
      { unit: 'chamchi', label: '1 chamchi (teaspoon)', g: 5, source: 'USDA SR Legacy 174289: hummus, a thick ground paste, 1 tbsp = 15 g, so 1 tsp = 5 g' },
      { unit: 'chamcho', label: '1 tablespoon', g: 15, source: 'USDA SR Legacy 174289: hummus, 1 tbsp = 15 g' },
      { unit: 'serving', label: '1 serving (with idli or dosa)', share: 1 / 4, source: 'Veg Recipes of India: 4 servings from 80 g peanuts' },
    ],
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Peanut chutney (groundnut chutney)', url: 'https://www.vegrecipesofindia.com/peanut-chutney/' },
      { cite: 'Cook with Manali (Manali Singh), Peanut chutney', url: 'https://www.cookwithmanali.com/peanut-chutney/' },
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Tomato chutney: ½ inch ginger = 5 g (the ginger’s weight)', url: 'https://www.indianhealthyrecipes.com/onion-tomato-chutney-recipe/' },
      { cite: 'USDA SR Legacy 172430 peanuts, raw (6.5% water) and 173806 peanuts, dry-roasted (1.81% water): the roasting conversion' },
    ],
  },

  {
    id: 'tomato-chutney',
    name: 'Tomato chutney',
    aliases: [
      'thakkali chutney', 'thakkali chutni', 'thakali chutney', 'tomato pachadi', 'tamata pachadi', 'tomato pachchadi',
      'tomato onion chutney', 'onion tomato chutney', 'red chutney for idli', 'tomato chutney for idli',
      'tomato chutney for dosa', 'south indian tomato chutney', 'tamatar ki chutney', 'tamatar chutney',
      'தக்காளி சட்னி', 'టమాటా పచ్చడి', 'ಟೊಮೆಟೊ ಚಟ್ನಿ', 'टमाटर की चटनी',
    ],
    group: 'Sambar, rasam and sides',
    processing: 'whole',
    refined_carbs: false,
    // Tomato and onion sautéed in oil with dal and dried chillies until soft, then ground and tempered. Per 330 g
    // tomatoes, Indian Healthy Recipes' batch (A), which weighs everything: tomatoes 330 g (from 3 medium, so a medium
    // tomato is 110 g), onion 110 g, garlic 7 g, ginger 5 g, chana dal 6 g, urad dal 12 g and dried red chillies 12 g.
    // Padhu's Kitchen (B) uses 4 ripe tomatoes, counted as medium at A's 110 g (440 g; piece size assumed), so B is
    // scaled ×0.75; and 1 medium onion (110 g). Urad dal: 12 g plus ¼ tsp in the tempering (A, marked optional; USDA
    // raw mungo beans 207 g a cup) and ¾ tsp in the tempering (B), counted as raw urad fried in the oil. Dried red
    // chillies: 12 g plus 1–2 in the tempering (A, taken as 1.5) and 4–5 (B, taken as 4.5), the unweighed ones at USDA's
    // 0.5 g a sun-dried chile. Mustard seed ⅓ tsp (A) and 1 tsp (B). A alone: the garlic, ginger and chana dal (chana
    // dal counted as raw chickpeas), ¾ tsp cumin and ¼ tsp turmeric (marked optional); each at half. Salt: ¾ tsp (A);
    // B's is "as required", so A's is used for both.
    batch: [
      ['tomato', 330], ['onion', 96.25], ['garlic', 3.5], ['ginger', 2.5], ['chickpeas_raw', 3], ['urad_raw', 7.75],
      ['red_chilli_dried', 7.22], ['cumin', 0.79], ['turmeric', 0.38], ['mustard_seed', 1.08], ['salt', 4.5],
    ],
    cook: { veg: 'veg_stirfry', legume: 'legume_fried' },
    rf: { tomato: 'tomato_fried' },
    // The fat: 1½ tbsp to sauté (A gives 22 ml; 20.4 g) plus 1½ tsp to temper (6.75 g), 27.15 g; and 2–2½ tbsp to sauté
    // (B, taken as 2¼, 30.6 g) plus 1 tsp to temper (4.5 g), 35.1 g, ×0.75 = 26.33 g. Mean 26.74 g; neither names a
    // kind, so sunflower oil (tier 4 default, assumed). Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 26.74, heavy_factor: 2 },
    yield: {
      factors: { tomato: 0.76, onion: 0.83 },
      how: 'The tomatoes keep 76% of their weight (Bognár 2002, fruit vegetables stewed, 0.76 ± 0.09) and the onion 83% (Bognár 2002, onion sautéed until transparent, 0.83 ± 0.02); both recipes cook them down until mushy and then grind them with no water (each allows a spoon or two only if the pan dries out or the blender sticks: left out, assumed). The dals, chillies and spices keep their weight.',
    },
    servings: [
      { unit: 'chamchi', label: '1 chamchi (teaspoon)', g: 6, source: 'USDA SR Legacy 174524: salsa, a tomato sauce, 2 tbsp = 36 g, so 1 tsp = 6 g' },
      { unit: 'chamcho', label: '1 tablespoon', g: 18, source: 'USDA SR Legacy 174524: salsa, 2 tbsp = 36 g' },
      { unit: 'serving', label: '1 serving (with idli or dosa)', share: 1 / 4, source: 'Indian Healthy Recipes: 4 servings from 330 g tomatoes' },
    ],
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Tomato chutney (restaurant style)', url: 'https://www.indianhealthyrecipes.com/onion-tomato-chutney-recipe/' },
      { cite: "Padhu's Kitchen (Padhu Sankar), Tomato chutney (without garlic)", url: 'https://www.padhuskitchen.com/2009/08/tomato-chutney.html' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): fruit vegetables stewed 0.76; onion, transparent, roasted 0.83' },
    ],
  },
  {
    id: 'idli-podi',
    name: 'Idli podi',
    aliases: [
      'idly podi', 'idli milagai podi', 'idly milagai podi', 'milagai podi', 'molaga podi', 'molagapodi', 'gunpowder',
      'gun powder', 'idli gunpowder', 'idli karam podi', 'idli karam', 'chutney powder for idli', 'இட்லி மிளகாய் பொடி', 'இட்லி பொடி', 'इडली पोडी',
    ],
    group: 'Sambar, rasam and sides',
    processing: 'whole',
    refined_carbs: false,
    // Urad and chana dal, sesame and dried red chillies roasted and ground with salt; eaten mixed with sesame oil or
    // ghee. Per 100 g
    // of dal (urad and chana together). Veg Recipes of India (A) uses ¼ cup urad dal and ¼ cup chana dal (USDA raw
    // mungo beans 207 g a cup and raw chickpeas 200 g a cup: 51.75 g and 50 g), scaled ×0.983; Kannamma Cooks (B) ½ cup
    // urad and ¼ cup chana (103.5 g and 50 g), scaled ×0.651. Sesame 2 tbsp (A) and ½ cup (B). Dried red chillies 4–5
    // (A, taken as 4.5) and 10 (B), at USDA's 0.5 g a sun-dried chile. Salt 1–1½ tsp (A, taken as 1¼) and 1 tsp (B).
    // B alone: 2 tsp jaggery (USDA brown sugar, packed, 4.6 g a tsp), at half. The roasting oil, ½ tsp for the chillies
    // (A, marked optional) and 1 tsp each for the chana, urad and sesame (B, 3 tsp, "vegetable or peanut oil"), is the
    // smaller of the two fats, so it stays in the base as sunflower oil. Both roast the dals and sesame dry or in that
    // spoon of oil until golden, so they take the dry-roast retention class. Left out: hing (½ tsp in A, ¼ tsp in B,
    // about 1 g a batch) and curry leaves.
    batch: [
      ['urad_raw', 59.15, 'nuts_roasted'], ['chickpeas_raw', 40.86, 'nuts_roasted'], ['sesame', 32.3, 'nuts_roasted'],
      ['red_chilli_dried', 2.73], ['salt', 5.64], ['jaggery', 3.0], ['oil_in_base_sunflower', 5.5],
    ],
    // Built as the powder alone, so `fat` is null. The sesame oil or ghee it is mixed with goes in as its own line (ghee:
    // the Ghee on top add-on). With the oil as the oil level it would be 629 kcal per 100 g at normal, and the highest
    // measured ratio (Kannamma Cooks' podi idli, 4 tsp oil to 4 tsp podi, 129%) gives 683 kcal and 64 g fat, over the
    // build's 650 kcal / 60 g cap: whether to build it that way is the user's call (METHOD.md, tier 4 status). The
    // measured ratios: Veg Recipes of India's podi idli ½ tbsp sesame oil or ghee to 2 tbsp podi (32.5% by weight), and
    // Kannamma Cooks' 4 tsp to 4 tsp (129.1%), the podi weighed at 0.697 g/ml from B's batch and its 1½-cup yield.
    fat: null,
    yield: {
      factors: { urad_raw: 0.9419, chickpeas_raw: 0.9749, sesame: 0.9856 },
      how: 'Roasting dries the dals and sesame: each keeps the share of its weight that leaves its dry matter at the water of the roasted food USDA analysed: the dals from raw (urad 10.8%, chickpeas 7.68%) to 5.3% (USDA Foundation 2779255, chickpeas, puffed, the roasted chickpea it lists: 0.942 and 0.975), the sesame from 4.69% to 3.3% (USDA SR Legacy 170151, sesame seeds, roasted and toasted: 0.986). Nothing else is lost; the chillies, salt, jaggery and roasting oil keep their weight.',
    },
    // Shares of the 144.3 g batch of podi (the powder only).
    servings: [
      { unit: 'chamchi', label: '1 chamchi (teaspoon) podi', share: 3.48 / 144.3, source: 'Kannamma Cooks: 1½ cups of podi from its batch, so 1 tsp (5 ml) of podi = 3.48 g' },
      { unit: 'chamcho', label: '1 tablespoon podi', share: 10.45 / 144.3, source: 'Kannamma Cooks: 25 servings from 1½ cups, about 1 tbsp (15 ml, 10.45 g) of podi each' },
      { unit: 'serving', label: '1 serving (2–3 tbsp podi)', share: 26.13 / 144.3, source: 'Veg Recipes of India: 2 to 3 tbsp of podi for one serving, taken as 2½ (26.13 g)' },
    ],
    estimated: 'The powder alone: the sesame oil or ghee it is eaten with is not counted here (log it as its own line). Roasting losses come from USDA roasted chickpeas and sesame. Hing is left out.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Idli podi (idli milagai podi)', url: 'https://www.vegrecipesofindia.com/idli-podi-recipe-milagai-podi/' },
      { cite: 'Kannamma Cooks (Suguna Vinodh), Idli podi (idli milagai podi)', url: 'https://www.kannammacooks.com/idli-podi-idli-milagai-podi-recipe/' },
      { cite: 'USDA Foundation 2779255 Chickpeas, puffed: water 5.3 g per 100 g (the roasted dals’ water)', url: 'https://fdc.nal.usda.gov/food-details/2779255/nutrients' },
      { cite: 'USDA SR Legacy 170151 Seeds, sesame seeds, whole, roasted and toasted: water 3.3 g per 100 g (the roasted sesame’s water)' },
    ],
  },
];
