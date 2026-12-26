// Tier 1, Gujarati: one standard home batch per dish. Read by scripts/build-indian-dishes.mjs.
//
// Only ingredient weights and citations come from the recipes, never their text. Each batch is the two cited
// recipes averaged after converting cups and spoons to grams with USDA portion weights (whole-wheat flour 120 g a
// cup, oil 4.5 g a teaspoon and 13.6 g a tablespoon, ghee 4.3 and 12.8 g, sugar 4.2 g and salt 6 g a teaspoon,
// yogurt 245 g a cup; besan 160 g per 1.5 cups as Cook with Manali weighs it), cups of 240 ml unless a recipe says
// otherwise, an Indian green chilli about 4 g, a garlic clove 3 g, the juice of one lemon 47 g. Water is never an
// ingredient: it carries no nutrients and only changes the cooked weight (`yield`). docs/indian-food/METHOD.md
// explains every field.
//
//   batch   [ingredient, raw grams, retention class override?]
//   cook    which retention class each kind of ingredient takes in this dish (retention.mjs)
//   fat     the cooking fat, kept apart from the base:
//             g            grams in the batch at the normal level; light is half
//             heavy_factor heavy = normal × this (2 = an assumption: no published restaurant figure was found)
//             heavy_g      heavy grams from a published restaurant or festive figure (none yet)
//             absorbed_pct fried food: fat absorbed as % of the eaten weight at each level (published)
//   yield   the cooked weight without the added fat (see baseWeight() in the build)
//   servings  grams as eaten at the normal oil level (g), or a share of the whole batch (share: one rotli's atta over
//             the batch's), each with its source

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

export const GUJARATI = [
  {
    id: 'bhinda-nu-shaak',
    name: 'Bhinda nu shaak',
    aliases: [
      'bhindi', 'bhindi fry', 'bendakaya fry', 'bendakaya vepudu', 'vendakkai poriyal', 'bhindi nu shaak', 'bhinda nu shak', 'bhinda shaak', 'bhindi sabzi', 'bhindi ki sabzi', 'okra shaak',
      'okra sabzi', 'ભીંડાનું શાક', 'ભીંડા નું શાક', 'भिंडी की सब्जी', 'bhendi fry'],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // 500 g okra as bought, less 14% stem and tip (USDA refuse for okra). Hing is left out (under 1 g).
    batch: [
      ['okra', 430], ['turmeric', 1.5], ['chilli_powder', 1.2], ['coriander_powder', 5], ['cumin', 4],
      ['mustard_seed', 1], ['salt', 5], ['coriander_leaves', 2],
    ],
    cook: { veg: 'veg_stirfry' },
    // Oil: 8.2% (Mayuri's Jikoni) and 3.0% (Indiaphile) of the okra's weight as bought; the mean, 5.6% of 500 g.
    fat: { type: 'groundnut_oil', g: 28, heavy_factor: 2 },
    yield: {
      factor: 0.76,
      of: ['okra'],
      how: 'Okra keeps 76% of its weight (Bognár 2002, fruit vegetables stewed, 0.76 ± 0.09); spices and salt keep all of theirs.',
    },
    servings: [katori(135, 'cooked okra 160 g per cup (USDA SR Legacy), 0.68 g/ml')],
    sources: [
      { cite: "Mayuri's Jikoni, Bhinda nu shaak (stir-fried okra)", url: 'https://mayuris-jikoni.com/wprm_print/bhinda-nu-shaak-stir-fried-okra' },
      { cite: 'Indiaphile, Simple okra shaak', url: 'https://indiaphile.info/simple-okra-shaak' },
    ],
  },

  {
    id: 'sev-tameta-nu-shaak',
    name: 'Sev tameta nu shaak',
    aliases: [
      'sev tameta', 'sev tamatar', 'sev tamatar ki sabzi', 'sev tameta shaak', 'sev tameta nu shak', 'sev tomato sabzi',
      'સેવ ટમેટાનું શાક', 'સેવ ટામેટાનું શાક', 'सेव टमाटर की सब्जी',
    ],
    group: 'Shaak with rasa',
    processing: 'processed', // the sev is a fried, salted snack
    refined_carbs: false,
    // J Cooking Odyssey's batch (500 g tomato), with Foodviva's sev-to-tomato ratio averaged in. Hing is left out.
    batch: [
      ['tomato', 500], ['sev', 75], ['jaggery', 15], ['salt', 6], ['garlic', 7], ['ginger', 2.5], ['green_chilli', 5.6],
      ['chilli_powder', 1.25], ['turmeric', 1.05], ['coriander_powder', 1.6], ['cumin', 2.5], ['mustard_seed', 2],
      ['coriander_leaves', 2],
    ],
    cook: { veg: 'veg_stirfry' },
    rf: { tomato: 'tomato_boiled' },
    // Oil per 500 g tomato: Foodviva 22 g (4.4%) and J Cooking Odyssey 68 g (its author says to add oil generously).
    // Both are home recipes, so normal is their mean, as for every dish, and heavy is ×2 (assumed).
    fat: { type: 'groundnut_oil', g: 45, heavy_factor: 2 },
    yield: {
      factor: 0.76,
      of: ['tomato', 'garlic', 'ginger', 'green_chilli'],
      water_g: 48,
      how: 'Tomato and aromatics keep 76% of their weight (Bognár 2002, fruit vegetables stewed); the sev, sugar, salt and spices keep theirs. The 48 g of water added is within that factor (Bognár weighs raw food without cooking water).',
    },
    servings: [katori(200, 'a tomato gravy with sev, about 1.0 g/ml (USDA stewed tomatoes 255 g per cup, 1.08 g/ml; the sev is lighter)')],
    sources: [
      { cite: 'J Cooking Odyssey, Sev tameta nu shaak', url: 'https://www.jcookingodyssey.com/?p=911' },
      { cite: 'Foodviva, Sev tameta nu shaak', url: 'https://foodviva.com/gujarati-recipes/sev-tameta-nu-shaak' },
    ],
  },

  {
    id: 'gujarati-dal',
    name: 'Gujarati dal',
    aliases: [
      'gujarati daal', 'gujarati tuvar dal', 'gujarati toor dal', 'khatti meethi dal', 'khatti mithi dal',
      'khatti mithi daal', 'ગુજરાતી દાળ', 'गुजराती दाल',
    ],
    group: 'Dal and kadhi',
    processing: 'whole',
    refined_carbs: false,
    // Per 100 g dry tuvar dal. Kokum, curry leaves and hing are left out (under 1 g, or no USDA entry).
    batch: [
      ['tuvar_dal', 100], ['tomato', 60], ['peanuts', 13], ['jaggery', 8.5], ['lemon_juice', 12], ['ginger', 4],
      ['green_chilli', 2], ['turmeric', 0.75], ['chilli_powder', 0.7], ['coriander_powder', 0.45], ['cumin', 1.3],
      ['mustard_seed', 2], ['fenugreek_seed', 0.55], ['cinnamon', 0.75], ['coriander_leaves', 2.5], ['salt', 6],
    ],
    cook: { veg: 'veg_boiled', legume: 'legume_boiled' },
    fat: { type: 'ghee', g: 7.6, heavy_factor: 2 }, // the vaghar; ghee on top is an add-on
    yield: {
      water_g: 570,
      loss_pct: 10,
      how: 'Everything plus 570 g of water, less 10% boiled off in the simmer after pressure cooking (an assumption; FSANZ gives a stewed curry, which simmers far longer, 21%).',
    },
    servings: [katori(205, 'a thin dal, about 1.03 g/ml (assumed: it is mostly water)')],
    sources: [
      { cite: "Archana's Kitchen, Gujarati dal", url: 'https://archanaskitchen.com/gujarati-dal-sweet-tangy-and-spicy-lentil-curry' },
      { cite: "Hebbar's Kitchen, Gujarati dal", url: 'https://hebbarskitchen.com/wprm_print/recipe/47595' },
    ],
  },

  {
    id: 'gujarati-kadhi',
    name: 'Gujarati kadhi',
    aliases: ['gujarati kadi', 'kathiyawadi kadhi', 'gujrati kadhi', 'meethi kadhi', 'mithi kadhi', 'sweet kadhi', 'ગુજરાતી કઢી', 'गुजराती कढ़ी', 'kadhi'],
    group: 'Dal and kadhi',
    processing: 'whole',
    refined_carbs: true, // more than half its carbohydrate is added sugar
    // Per 300 g yogurt. Curry leaves and hing are left out.
    batch: [
      ['yogurt', 300], ['besan', 27.6], ['sugar', 37.8], ['ginger', 6.2], ['green_chilli', 8], ['garlic', 3.4],
      ['turmeric', 0.65], ['cumin', 1.1], ['mustard_seed', 0.7], ['fenugreek_seed', 1.1], ['cloves', 0.35],
      ['cinnamon', 0.7], ['coriander_leaves', 2.7], ['salt', 5.1],
    ],
    cook: { dairy: 'milk_heated', flour: 'flour_boiled', veg: 'veg_boiled' },
    fat: { type: 'ghee', g: 21, heavy_factor: 2 },
    yield: {
      water_g: 890,
      loss_pct: 10,
      how: 'Everything plus 890 g of water, less 10% boiled off (an assumption, the same as dal).',
    },
    servings: [katori(205, 'a thin kadhi, about 1.03 g/ml (assumed: it is mostly water)')],
    sources: [
      { cite: 'J Cooking Odyssey, Gujarati kadhi', url: 'https://www.jcookingodyssey.com/gujarati-kadhi/' },
      { cite: 'Sanjana Feasts, Gujarati kadhi', url: 'https://www.sanjanafeasts.co.uk/2021/04/gujarati-kadhi/' },
    ],
  },

  {
    id: 'rotli',
    name: 'Rotli',
    aliases: ['roti', 'chapati', 'chapatti', 'phulka', 'fulka', 'gujarati roti', 'gujarati rotli', 'રોટલી', 'रोटी', 'चपाती', 'फुलका', 'tawa roti'],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: false,
    // Per cup (120 g) of atta. Salt: Tarla Dalal's ¼ tsp per cup (Cook's Hideout says "to taste"). Oil kneaded into
    // the dough, 3.75% of the atta in both recipes, is part of the rotli. No fat is cooked on: the oil level doesn't
    // apply, and ghee on top is the add-on, logged on its own.
    batch: [['atta', 120], ['oil_in_dough', 4.5], ['salt', 1.5]],
    cook: { bread: 'flour_baked' },
    fat: null,
    yield: {
      moisture_pct: 34.2,
      how: 'A cooked rotli is 34.2% water: the mean of USDA’s two analysed chapatis (FDC 174075, 35.4%; 171844, 33.0%).',
    },
    servings: [
      { unit: 'rotli', label: '1 rotli', share: 18 / 120, source: "Cook's Hideout: 18 g atta per rotli" },
      { unit: 'rotli', label: '1 small rotli (5 in)', share: 15 / 120, source: 'Tarla Dalal: 8 rotlis of 5 in per cup of atta, 15 g each' },
    ],
    sources: [
      { cite: 'Tarla Dalal, Gujarati roti', url: 'https://www.tarladalal.com/gujarati-roti/' },
      { cite: "Cook's Hideout, Rotlis (Gujarati rotis)", url: 'https://www.cookshideout.com/rotlis-gujarati-rotis-recipe' },
    ],
  },

  {
    id: 'thepla',
    name: 'Thepla',
    aliases: ['methi thepla', 'methi na thepla', 'theplu', 'theplas', 'મેથીના થેપલા', 'થેપલા', 'थेपला', 'मेथी थेपला', 'dudhi thepla', 'dudhi na thepla'],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: false,
    // A batch of 10. Hing and ajwain are left out (under 1 g).
    batch: [
      ['atta', 222], ['methi_leaves', 36], ['yogurt', 48], ['sesame', 3.3], ['ginger', 2.2], ['garlic', 1.2],
      ['green_chilli', 3.3], ['chilli_powder', 2.7], ['turmeric', 1.9], ['coriander_powder', 1.7],
      ['coriander_leaves', 2.8], ['salt', 2.8], ['oil_in_dough', 23],
    ],
    cook: { bread: 'flour_baked', leafy: 'greens_stirfry', dairy: 'milk_heated', veg: 'veg_stirfry' },
    // Per thepla, the mean of both recipes: 2.3 g oil kneaded in (part of the thepla) and 3.5 g on the tawa (the
    // oil level).
    fat: { type: 'groundnut_oil', g: 35, heavy_factor: 2 },
    yield: {
      moisture_pct: 33.5,
      how: 'A cooked thepla is taken to be 33.5% water, as USDA’s analysed whole-wheat paratha (FDC 174076), the closest bread.',
    },
    servings: [{ unit: 'thepla', label: '1 thepla', share: 1 / 10, source: 'both recipes: a batch of 10 from about 220 g atta' }],
    estimated: 'Methi leaves are counted as spinach (USDA has no fenugreek leaves). They are a tenth of the dough, so vitamins A and K and folate are the least certain numbers.',
    sources: [
      { cite: 'J Cooking Odyssey, Methi thepla', url: 'https://www.jcookingodyssey.com/?p=970' },
      { cite: 'Foodviva, Thepla', url: 'https://foodviva.com/gujarati-recipes/thepla-recipe' },
    ],
  },

  {
    id: 'bhaat',
    name: 'Bhaat',
    aliases: ['bhat', 'plain rice', 'steamed rice', 'boiled rice', 'chawal', 'ભાત', 'चावल', 'भात'],
    group: 'Rice and khichdi',
    processing: 'whole',
    refined_carbs: true,
    // Plain rice: USDA's own cooked long-grain white rice, unenriched, no salt (neither recipe adds salt or fat).
    batch: [['rice_cooked', 100]],
    fat: null,
    yield: {
      factor: 1,
      of: ['rice_cooked'],
      how: 'USDA cooked rice as analysed: 100 g raw becomes 281 g (by energy). Bognár gives 2.94 by absorption, FSANZ 2.70.',
    },
    servings: [
      katori(133, 'cooked rice 158 g per cup (USDA SR Legacy), 0.67 g/ml'),
      { unit: 'cup', label: '1 cup', g: 158, source: 'USDA SR Legacy: rice, white, long-grain, cooked, 158 g per cup' },
    ],
    sources: [
      { cite: 'Tarla Dalal, Basmati rice in a pressure cooker', url: 'https://www.tarladalal.com/how-to-make-basmati-rice-in-a-pressure-cooker-indian-style-42237r' },
      { cite: 'Simple Indian Recipes, White rice', url: 'https://simpleindianrecipes.com/Home/White-Rice.aspx' },
    ],
  },

  {
    id: 'vaghareli-khichdi',
    name: 'Vaghareli khichdi',
    aliases: [
      'vagharela khichdi', 'masala khichdi', 'vegetable khichdi', 'veg khichdi', 'tadka khichdi',
      'વઘારેલી ખીચડી', 'मसाला खिचड़ी', 'वेज खिचड़ी',
    ],
    group: 'Rice and khichdi',
    processing: 'whole',
    refined_carbs: false,
    // Per 150 g rice and 150 g moong dal, dry. Salt: neither recipe gives an amount, so 2 tsp (12 g), about 1 tsp per
    // 150 g of grain, close to the salt share of the Gujarati dal. Hing, curry leaves and bay leaf are left out.
    batch: [
      ['rice_cooked', 150], ['moong_dal', 150], ['potato', 115], ['peas', 55], ['carrot', 48], ['bell_pepper', 57],
      ['tomato', 69], ['cauliflower', 80], ['peanuts', 27], ['ginger', 2.7], ['green_chilli', 9.2], ['turmeric', 2.3],
      ['chilli_powder', 1.4], ['cumin', 1.6], ['mustard_seed', 3.2], ['cloves', 0.4], ['cinnamon', 0.8],
      ['coriander_leaves', 1.5], ['salt', 12],
    ],
    cook: { veg: 'veg_boiled', legume: 'legume_boiled' },
    // Both recipes use about a fifth of the grain's weight in ghee (Maayeka, Simply Tadka): rich for an everyday
    // khichdi, so light may be nearer what many homes cook.
    fat: { type: 'ghee', g: 65, heavy_factor: 2 },
    yield: {
      water_g: 1000,
      loss_pct: 5,
      how: 'Everything plus 1000 g of water, less 5% (assumed: pressure cooked with the lid on).',
    },
    servings: [katori(165, 'a soft khichdi, about 0.83 g/ml: between USDA cooked rice (158 g per cup) and cooked oats (234 g per cup)')],
    estimated: 'Split moong dal is counted as cooked whole mung beans (USDA has no split moong): a little more fibre than the real dish.',
    sources: [
      { cite: 'Maayeka, Vaghareli khichdi', url: 'https://maayeka.com/wprm_print/13649' },
      { cite: 'Simply Tadka, Masala khichdi', url: 'https://simplytadka.com/wprm_print/recipe/6060' },
    ],
  },

  {
    id: 'puri',
    name: 'Puri',
    aliases: ['poori', 'puri bread', 'fried puri', 'પૂરી', 'पूरी'],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: false,
    // Per cup (120 g) of atta; the oil kneaded in stays in the base (only frying oil changes with the level).
    batch: [['atta', 120], ['oil_in_dough', 11.3], ['salt', 1.5]],
    cook: { bread: 'flour_sauteed' },
    // Frying oil absorbed, % of the eaten weight. Murthy et al. 2015 fried puris from atta, salt and water only and
    // measured their TOTAL fat (Soxhlet, dry basis): mean 13.4%, lowest 11.57%, at 27.8% water. Taking out the
    // atta's own fat (USDA 2.5 g per 100 g) leaves the oil absorbed: 7.9% of the eaten weight (normal) and 6.5%
    // (light). Heavy: USDA FNDDS 2021-2023 food 51300180 (Bread, puri) lists 50.3 g of frying oil in a recipe that
    // cooks to 348 g, 14.5%.
    fat: { type: 'groundnut_oil', absorbed_pct: { light: 6.5, normal: 7.9, heavy: 14.5 } },
    yield: {
      moisture_pct: 27.8,
      how: 'A fried puri is 27.8% water (Murthy et al. 2015, mean of 23.0–32.1%); USDA FNDDS’s puri recipe loses water to the same level.',
    },
    servings: [
      { unit: 'puri', label: '1 puri', share: 13.3 / 120, source: 'J Cooking Odyssey: 13.3 g atta per puri' },
      { unit: 'puri', label: '1 small puri', share: 10 / 120, source: 'Tarla Dalal: 10 g atta per puri' },
    ],
    sources: [
      { cite: 'Tarla Dalal, Puri', url: 'https://www.tarladalal.com/puri/' },
      { cite: 'J Cooking Odyssey, Puri', url: 'https://www.jcookingodyssey.com/?p=644' },
      { cite: 'Murthy et al., Journal of Food Science and Technology 2015: oil uptake and moisture of poori', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4486596/' },
      { cite: 'USDA FNDDS 2021-2023, food 51300180 Bread, puri (ingredients)', url: 'https://www.ars.usda.gov/ARSUserFiles/80400530/apps/2021-2023%20FNDDS%20At%20A%20Glance%20-%20FNDDS%20Ingredients.xlsx' },
    ],
  },

  {
    id: 'khaman',
    name: 'Khaman',
    aliases: ['khaman dhokla', 'nylon khaman', 'besan khaman', 'ખમણ', 'ખમણ ઢોકળા', 'खमण', 'खमण ढोकला'],
    group: 'Farsan, steamed',
    processing: 'processed',
    refined_carbs: false,
    // Per 160 g besan (1.5 cups), batter plus tempering. Fruit salt (ENO) is counted as its baking soda; citric acid
    // as lemon juice. Curry leaves and hing are left out.
    batch: [
      ['besan', 160], ['semolina', 17.5], ['sugar', 23], ['salt', 6.4], ['baking_soda', 3.7], ['lemon_juice', 5],
      ['ginger', 3.1], ['green_chilli', 7.6], ['turmeric', 0.4], ['mustard_seed', 2.5], ['sesame', 1.5],
      ['coriander_leaves', 2], ['coconut_fresh', 2.5], ['oil_in_dough', 10.1],
    ],
    cook: { flour: 'flour_boiled', bread: 'flour_boiled', veg: 'veg_boiled' },
    // Oil in the batter is part of the khaman: none (Tarla Dalal) and 1½ tbsp, 20.2 g (Cook with Manali), mean 10.1 g.
    // The vaghar is the oil level: 3 tsp, 13.5 g, and 2 tsp, 9.0 g, mean 11.25 g.
    fat: { type: 'groundnut_oil', g: 11.25, heavy_factor: 2 },
    yield: {
      water_g: 308,
      loss_pct: 0,
      how: 'Everything plus 308 g of water (batter and the sugar water poured over): steamed batter keeps its weight (FSANZ steamed cake +1%) and khaman soaks up the tempering water.',
    },
    servings: [{ unit: 'piece', label: '1 piece', share: 1 / 15, source: 'Tarla Dalal cuts a 160 g-besan batch into 15 pieces' }],
    sources: [
      { cite: 'Tarla Dalal, Khaman dhokla', url: 'https://www.tarladalal.com/khaman-dhokla-soft-gujarat-khaman-dhokla-33269r' },
      { cite: 'Cook with Manali, Khaman dhokla', url: 'https://cookwithmanali.com/khaman-dhokla' },
    ],
  },
];

// Add-ons: logged on their own, never part of a dish. Each is one cooking fat (`fat`) or one plain ingredient
// (`ingredient`), by the spoon.
export const ADDONS = [
  {
    id: 'ghee-on-top',
    name: 'Ghee on top',
    aliases: ['ghee', 'ghee on rotli', 'ghee on dal', 'ghee on khichdi', 'ghee on bhaat', 'ઘી', 'घी'],
    fat: 'ghee',
    servings: [
      { unit: 'chamchi', label: '1 chamchi (teaspoon)', g: 4.3, source: 'USDA SR Legacy: ghee, 1 tsp = 4.3 g' },
      { unit: 'chamcho', label: '1 tablespoon', g: 12.8, source: 'USDA SR Legacy: ghee, 1 tbsp = 12.8 g' },
    ],
    sources: ['USDA SR Legacy 171314 Butter, clarified butter (ghee), filled from 173412 Butter oil, anhydrous'],
  },
  {
    id: 'butter-on-top',
    name: 'Butter on top',
    aliases: ['butter', 'amul butter', 'butter on pav', 'butter on dabeli', 'butter on toast', 'salted butter', 'બટર', 'बटर'],
    ingredient: 'butter_salted',
    servings: [
      { unit: 'chamchi', label: '1 chamchi (teaspoon)', g: 4.7, source: 'USDA SR Legacy: butter, 1 tbsp = 14.2 g, so 1 tsp = 4.7 g' },
      { unit: 'pat', label: '1 pat', g: 5, source: 'USDA SR Legacy: butter, 1 pat (1 in square, 1/3 in high) = 5 g' },
      { unit: 'chamcho', label: '1 tablespoon', g: 14.2, source: 'USDA SR Legacy: butter, 1 tbsp = 14.2 g' },
    ],
    sources: ['USDA SR Legacy 173410 Butter, salted'],
  },
  {
    id: 'makhan',
    name: 'Makhan',
    aliases: ['white butter', 'safed makhan', 'homemade butter', 'makhan on rotlo', 'loni', 'માખણ', 'मक्खन', 'सफेद मक्खन'],
    ingredient: 'butter_unsalted',
    servings: [
      { unit: 'chamchi', label: '1 chamchi (teaspoon)', g: 4.7, source: 'USDA SR Legacy: butter without salt, 1 tbsp = 14.2 g, so 1 tsp = 4.7 g' },
      { unit: 'chamcho', label: '1 tablespoon', g: 14.2, source: 'USDA SR Legacy: butter without salt, 1 tbsp = 14.2 g' },
    ],
    estimated: 'Counted as unsalted butter. Homemade makhan is churned from curd and keeps more buttermilk, so it may be a little lower in fat and energy.',
    sources: ['USDA SR Legacy 173430 Butter, without salt'],
  },
  {
    id: 'gol',
    name: 'Gol',
    aliases: ['jaggery', 'gud', 'gur', 'gol with rotlo', 'gol with dal', 'jaggery piece', 'ગોળ', 'गुड़', 'गुड'],
    ingredient: 'jaggery',
    servings: [
      { unit: 'chamchi', label: '1 chamchi, grated (teaspoon)', g: 4.6, source: 'USDA SR Legacy: brown sugar, 1 tsp packed = 4.6 g' },
      { unit: 'chamcho', label: '1 tablespoon, grated', g: 13.8, source: 'USDA SR Legacy: brown sugar, 1 tsp packed = 4.6 g, × 3' },
    ],
    estimated: 'Counted as brown sugar: USDA has no jaggery. The sugar and energy match; jaggery has more iron, potassium and magnesium than this shows.',
    sources: ['USDA SR Legacy 168833 Sugars, brown (standing in for jaggery)'],
  },
];
