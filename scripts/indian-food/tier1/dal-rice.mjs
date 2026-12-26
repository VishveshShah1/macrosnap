// Tier 1, Gujarati: dals, kadhi and rice dishes (DISHES.md groups 4 and 6). Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier1/dal-rice.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g a tablespoon, ghee 12.8 g, salt 6 g a teaspoon, turmeric 3.0 g, and so on); any other measure names
// its USDA food. Cups are 240 ml unless the recipe says otherwise. Dal and rice are weighed dry; the build turns them
// into USDA's cooked forms. Water is never an ingredient: it only changes the cooked weight (`yield`). Boil-off follows
// gujarati.mjs: 10% for a short open simmer after pressure cooking, 5% with the lid on.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

export const DISHES = [
  {
    id: 'mag-ni-dal',
    name: 'Mag ni dal',
    aliases: [
      'mag ni daal', 'mug ni dal', 'mung ni dal', 'moong ni dal', 'gujarati moong dal', 'thin moong dal',
      'yellow moong dal tadka', 'moong dal tadka', 'મગની દાળ', 'મગ ની દાળ', 'मूंग दाल तड़का', 'moong dal', 'mug dal'],
    group: 'Dal and kadhi',
    processing: 'whole',
    refined_carbs: false,
    // The thin, everyday split yellow moong dal (the dry "chhuti" dal is a separate Kathol line). Per 100 g dry dal.
    // Foodviva (A): ½ cup dal, counted at USDA's raw mung bean cup (207 g), so 103.5 g, scaled ×0.966. Cook with Manali
    // (B): 1 cup dal, weighed by the recipe at 200 g, scaled ×0.5. Tomato: ½ (A) and 1 medium (B), USDA medium 123 g
    // (piece size assumed). Garlic: 3–4 cloves (A, taken as 3.5) and 5–6 large cloves (B, taken as 5.5), 3 g each.
    // Turmeric ¼ tsp (A) and ½ tsp (B); chilli powder ½ tsp (A) and ¼ tsp (B); cumin seed 1 tsp (A) and ½ tsp (B).
    // Lemon juice: 1½ tsp (A, USDA 244 g a cup) and the juice of half a lemon (B, 23.5 g). A alone has 2 green chillies,
    // ½ tsp grated ginger (USDA 2 g a tsp) and 1 tsp coriander powder (optional, but part of the dish); B alone ½ tsp
    // mustard seed; each at half. Coriander leaves: A's 1 tbsp (USDA ¼ cup = 4 g); B gives no amount, so A's is used.
    // Salt: A says "to taste", so B's ¾ tsp (4.5 g per 200 g dal) is used for both. Left out: hing (B), curry leaves
    // (both) and one or two dried red chillies (both; under 1 g).
    batch: [
      ['moong_dal', 100], ['tomato', 60.5], ['garlic', 9.2], ['green_chilli', 3.9], ['ginger', 0.5], ['turmeric', 0.74],
      ['chilli_powder', 0.55], ['coriander_powder', 0.87], ['cumin', 1.28], ['mustard_seed', 0.25], ['lemon_juice', 9.6],
      ['coriander_leaves', 0.97], ['salt', 2.25],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // The vaghar: 2 tbsp oil per 103.5 g dal (A, 27.2 g; 26.3 g per 100 g) and 1 tbsp per 200 g (B, 13.6 g; 6.8 g per
    // 100 g). A is about four times as oily, but both are home recipes, so normal is their mean, 16.5 g. "Cooking oil"
    // and "oil" with no kind are groundnut oil. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 16.5, heavy_factor: 2 },
    yield: {
      water_g: 420,
      loss_pct: 10,
      how: 'Everything plus the water (A: 1½ cups to cook and ⅓ cup with the lemon, 440 g per 103.5 g dal; B: 3 cups of 8 fl oz and ½ cup more after cooking, 828 g per 200 g dal; mean 420 g per 100 g dal), less 10% boiled off in the short simmer after pressure cooking (assumed, as for the Gujarati dal; FSANZ gives −10% for dishes where mature legumes are the major ingredient, boiled or pressure cooked).',
    },
    servings: [katori(205, 'a thin dal, about 1.03 g/ml (assumed: it is mostly water, as the Gujarati dal)')],
    estimated: 'Split moong dal is counted as cooked whole mung beans (USDA has no split moong): a little more fibre than the real dish.',
    sources: [
      { cite: 'Foodviva, Moong dal', url: 'https://foodviva.com/daal-kadhi-recipes/moong-dal-recipe/print/' },
      { cite: 'Cook with Manali, Moong dal tadka', url: 'https://www.cookwithmanali.com/wprm_print/moong-dal-tadka' },
      { cite: 'FSANZ AUSNUT weight-change factors: dishes where mature legumes are the major ingredient, boiled or pressure cooked, −10% (support for the 10% boil-off)' },
    ],
  },

  {
    id: 'adad-ni-dal',
    name: 'Adad ni dal',
    aliases: [
      'adad ni daal', 'adad dal', 'kathiyawadi adad ni dal', 'kathiawadi adad ni dal', 'kathiyawadi adad dal',
      'kathiawadi adad dal', 'gujarati urad dal', 'gujarati style urad dal', 'kathiyawadi urad dal', 'અડદની દાળ',
      'અડદ ની દાળ', 'કાઠિયાવાડી અડદની દાળ', 'काठियावाड़ी उड़द दाल', 'गुजराती उड़द दाल',
    ],
    group: 'Dal and kadhi',
    processing: 'whole',
    refined_carbs: false,
    // Per 100 g dry split urad dal. Both recipes use 1 cup of dal, counted at USDA's raw mungo bean cup (207 g), so
    // they need no scaling against each other; the batch is the mean per cup ×0.483. Archana's Kitchen (A) and Binjal's
    // Veg Kitchen (B). Tomato: 2 (A, USDA medium 123 g, piece size assumed) and ½ cup chopped (B, USDA 180 g a cup).
    // Ginger-garlic paste: 1 tsp (A) and 1–2 tbsp (B, taken as 1½), counted as half ginger (USDA 2 g a tsp) and half
    // garlic (USDA 2.8 g a tsp; assumed split). Green chillies: 4 (A) and 2–3 (B, taken as 2.5), 4 g each. Mustard seed
    // 1 tsp (A) and ½ tsp (B); cumin seed ½ tsp in both. Turmeric: A's ½ tsp; B adds turmeric with no amount, so A's is
    // used for both. A alone has ½ tsp chilli powder, at half. Coriander leaves: B's ¼ cup chopped (USDA 4 g); A's "a
    // small bunch" has no amount, so B's is used for both. Salt: neither gives an amount, so 6 g, about 1% of the cooked
    // weight (salt assumed). Left out: A's lemon juice ("to taste", and B has none to borrow), B's souring agent (3–4
    // dried mango slices or kokum, no USDA entry), hing and curry leaves (both).
    batch: [
      ['urad_dal', 100], ['tomato', 81.2], ['ginger', 1.33], ['garlic', 1.86], ['green_chilli', 6.28], ['turmeric', 0.72],
      ['chilli_powder', 0.22], ['mustard_seed', 0.72], ['cumin', 0.51], ['coriander_leaves', 1.93], ['salt', 6],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // The vaghar per cup of dal: 2 tsp ghee (A, 8.6 g) and 2 tbsp oil (B, 27.2 g); the mean, 17.9 g, is 8.65 g per
    // 100 g dal. A's method heats "cooking oil/ghee" and B uses oil, so the type is groundnut oil (oil with no kind
    // named). Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 8.65, heavy_factor: 2 },
    yield: {
      water_g: 464,
      loss_pct: 10,
      how: 'Everything plus the water (4 cups per cup of dal in both, 960 g per 207 g dal, so 464 g per 100 g), less 10% boiled off in the simmer after pressure cooking (assumed, as for the Gujarati dal; FSANZ gives −10% for dishes where mature legumes are the major ingredient, boiled or pressure cooked).',
    },
    servings: [katori(210, 'a medium-thick dal, about 1.05 g/ml (assumed: mostly water, a little thicker than the Gujarati dal)')],
    estimated: 'Split urad dal is counted as cooked whole urad (USDA has no split, skinned urad): a little more fibre than the real dish.',
    sources: [
      { cite: "Archana's Kitchen, Kathiyawadi adad dal", url: 'https://www.archanaskitchen.com/kathiyawadi-adad-dal-recipe' },
      { cite: "Binjal's Veg Kitchen (Binjal Pandya), Gujarati urad dal (adad ni dal)", url: 'https://binjalsvegkitchen.com/wprm_print/gujarati-urad-dal' },
      { cite: 'FSANZ AUSNUT weight-change factors: dishes where mature legumes are the major ingredient, boiled or pressure cooked, −10% (support for the 10% boil-off)' },
    ],
  },

  {
    id: 'dal-dhokli',
    name: 'Dal dhokli',
    aliases: [
      'dal dhokali', 'daal dhokli', 'dal dhokri', 'dal dhokdi', 'gujarati dal dhokli', 'દાળ ઢોકળી', 'દાળઢોકળી',
      'दाल ढोकली', 'दाल ढोकळी',
    ],
    group: 'Dal and kadhi',
    processing: 'processed', // the dhokli are a rolled wheat dough
    refined_carbs: false,
    // Per 100 g dry tuvar dal. Hebbar's Kitchen (A): ½ cup dal (USDA raw pigeon peas 205 g a cup, so 102.5 g), scaled
    // ×0.976. My Ginger Garlic Kitchen (B, Anupama Paliwal): ¾ cup (153.75 g), scaled ×0.650.
    // Dhokli dough: atta 1 cup (A) and 2 cups (B), 120 g a cup (B's 2 tbsp for dusting left out); oil kneaded in, 2 tsp
    // (A, 9 g) and 4 tbsp (B, 54.4 g); turmeric ¼ tsp in both; chilli powder ½ tsp (A) and 1 tsp (B); B alone adds
    // 1 tsp cumin seed and 1 tsp coriander powder.
    // Dal: tomato 1 (A, USDA medium 123 g) and 2 large (B, one in the dal and one in the tempering, USDA large 182 g;
    // piece sizes assumed); turmeric ¼ tsp (A) and ½ tsp (B); chilli powder ¾ tsp (A) and 1 tsp (B); coriander powder
    // ½ tsp (A) and 1 tsp (B); ¼ tsp cumin powder (A only); lemon juice 1 tsp (A) and 2 tsp (B, USDA 244 g a cup).
    // Ginger-garlic: 1 tsp paste (A) and 2 tbsp chopped (B), counted as half ginger (USDA 2 g a tsp) and half garlic
    // (USDA 2.8 g a tsp; assumed split). Tempering: mustard seed 1 tsp in both; cumin seed ½ tsp (A) and 1 tsp (B).
    // Peanuts: A's 2 tbsp (USDA 146 g a cup, 9.1 g); B's "handful" has no amount, so A's is used for both. Jaggery: B's
    // 2 tbsp grated (USDA brown sugar 4.6 g a tsp, 13.8 g); A's "small piece" has no amount, so B's is used for both.
    // Coriander leaves: A's 2 tbsp (USDA ¼ cup = 4 g); B gives no amount, so A's is used. Salt: A's ½ tsp in the dough
    // and ¾ tsp in the dal (7.5 g); B says "to taste" for both, so A's is used for both. A's 1 tsp oil goes into the
    // pressure cooker with the dal, so it is part of the base (oil_in_base), at half. Left out: ajwain (¼ tsp, A),
    // garam masala (¼ tsp in A, ½ tsp in B; no USDA entry), hing, curry leaves and dried red chillies (both).
    batch: [
      ['tuvar_dal', 100], ['atta', 136.6], ['oil_in_dough', 22.1], ['oil_in_base', 2.2], ['tomato', 178.4],
      ['peanuts', 8.9], ['jaggery', 8.98], ['lemon_juice', 5.8], ['ginger', 2.44], ['garlic', 3.42],
      ['turmeric', 1.47], ['chilli_powder', 2.27], ['coriander_powder', 1.61], ['cumin', 2.14], ['mustard_seed', 1.63],
      ['coriander_leaves', 1.95], ['salt', 7.32],
    ],
    cook: { veg: 'veg_boiled', bread: 'flour_boiled', legume: 'legume_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // The vaghar: 1 tsp ghee (A, 4.3 g; 4.2 g per 100 g dal) and 2 tbsp oil or ghee (B, 27.2 g; 17.7 g per 100 g dal);
    // the mean, 10.95 g. B's author cooks it in oil, so the type is groundnut oil. B's 2 tbsp ghee drizzled over the
    // bowl at serving is the ghee-on-top add-on, logged on its own. Heavy is ×2 (assumed: no published restaurant figure
    // found).
    fat: { type: 'groundnut_oil', g: 10.95, heavy_factor: 2 },
    yield: {
      water_g: 878,
      loss_pct: 10,
      how: 'Everything plus the water: A kneads with ½ cup and cooks the dal in 1½ cups plus 1½ cups more (819 g per 100 g dal); B cooks the dal in 4 cups plus 1 cup more, and its dough water (no amount given) is taken at A’s ratio, 1 g per g of atta (937 g per 100 g dal); mean 878 g. Less 10% boiled off in the simmer that cooks the dhokli (assumed, as for the Gujarati dal; FSANZ gives −10% for dishes where mature legumes are the major ingredient, boiled or pressure cooked).',
    },
    servings: [
      katori(210, 'a thick dal with wheat dumplings, about 1.05 g/ml (assumed)'),
      { unit: 'bowl', label: '1 bowl (a meal)', share: 1 / 3.9, source: "Hebbar's Kitchen: 4 servings from ½ cup (102.5 g) toor dal, 3.9 per 100 g" },
    ],
    sources: [
      { cite: "Hebbar's Kitchen, Dal dhokli (traditional Gujarati)", url: 'https://hebbarskitchen.com/wprm_print/dal-dhokli-recipe-how-to-make-traditional-gujarati-dal-dhokli' },
      { cite: 'My Ginger Garlic Kitchen (Anupama Paliwal), Gujarati dal dhokli', url: 'https://mygingergarlickitchen.com/PRINT-RECIPES/RECIPE-PRINT-gujarati-dal-dhokli.html' },
      { cite: 'FSANZ AUSNUT weight-change factors: dishes where mature legumes are the major ingredient, boiled or pressure cooked, −10% (support for the 10% boil-off)' },
    ],
  },

  {
    id: 'bhinda-ni-kadhi',
    name: 'Bhinda ni kadhi',
    aliases: [
      'bhinda ni kadi', 'bhinda kadhi', 'bhindi kadhi', 'bhindi ki kadhi', 'bhindi kadi', 'bhindi ni kadhi',
      'okra kadhi', 'okra yogurt curry', 'ભીંડાની કઢી', 'ભીંડા ની કઢી', 'भिंडी की कढ़ी', 'भिंडी कढ़ी',
    ],
    group: 'Dal and kadhi',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g yogurt (the kadhi is the dish; the okra goes into it). Mayuri's Jikoni (A): 2 cups yogurt (245 g a cup,
    // 490 g), scaled ×1.020. Cooking Carnival (B, Dhwani Mehta): 1½ cups (367.5 g), scaled ×1.361. Both sauté the okra
    // in the pan fat before the yogurt goes in (neither deep-fries it). Okra, sliced or chopped: 250 g (A) and 450 g (B),
    // both weighed by the recipe. Besan 3 tbsp in both (USDA 92 g a cup). Turmeric ¼ tsp (A) and ½ tsp (B); cumin seed
    // 1 tsp in both. B's 1 tbsp dhana jeeru is counted as half coriander and half cumin powder (assumed split), and its
    // 1 tbsp chilli powder counts at half. A alone has ½ tsp mustard seed, 1 tsp ginger paste (USDA 2 g a tsp), 1 tsp
    // green chilli paste (USDA ½ cup chopped = 75 g), 2–4 garlic cloves (taken as 3, 3 g each), 1 tsp jaggery (optional
    // in A, but the usual touch of sweetness; USDA brown sugar 4.6 g a tsp) and 2 tbsp coriander leaves (USDA ¼ cup =
    // 4 g); each at half. Salt: A's 1¼ tsp (7.5 g); B says "to taste", so A's is used for both. Left out: A's ½ tsp ajwain
    // (no USDA entry), 4–6 whole cloves, 8–10 peppercorns and an inch of cinnamon (whole, each under 1 g); B's ½ tsp
    // garam masala (no USDA entry) and 2 dried red chillies; hing and curry leaves.
    batch: [
      ['yogurt', 500], ['okra', 433.7], ['besan', 20.5], ['turmeric', 1.4], ['cumin', 4.65], ['coriander_powder', 1.84],
      ['chilli_powder', 3.68], ['mustard_seed', 0.51], ['ginger', 1.02], ['green_chilli', 1.6], ['garlic', 4.59],
      ['jaggery', 2.35], ['coriander_leaves', 1.02], ['salt', 7.65], ['ghee_in_dough', 2.2],
    ],
    cook: { dairy: 'milk_heated', flour: 'flour_boiled', veg: 'veg_boiled' },
    // The pan fat that cooks the okra and holds the tempering: 1 tbsp oil and 1 tsp ghee (A), 3 + 1 tbsp oil (B, 54.4 g).
    // Oil, the larger fat, is the oil level: 13.9 g (A) and 74.0 g (B) per 500 g yogurt; B is five times as oily, but
    // both are home recipes, so normal is their mean, 43.9 g. A's 1 tsp ghee, the smaller fat, stays in the base
    // (the ghee_in_dough entry, here ghee in the vaghar), at half: 2.2 g. Heavy is ×2 (assumed: no published restaurant
    // figure found).
    fat: { type: 'groundnut_oil', g: 43.9, heavy_factor: 2 },
    yield: {
      water_g: 830,
      loss_pct: 10,
      how: 'Everything plus the water (4 cups in A, 980 g per 500 g yogurt; 500 ml in B, 680 g; mean 830 g), less 10% boiled off (assumed, as for the Gujarati kadhi). The okra’s own loss in the sauté is inside that share.',
    },
    servings: [katori(205, 'a thin kadhi with okra pieces, about 1.03 g/ml (assumed, as the Gujarati kadhi)')],
    sources: [
      { cite: "Mayuri's Jikoni, Bhinda ni kadhi (okra yogurt curry)", url: 'https://mayuris-jikoni.com/wprm_print/bhinda-ni-kadhi-okra-yogurt-curry' },
      { cite: 'Cooking Carnival (Dhwani Mehta), Bhinda ni kadhi', url: 'https://www.cookingcarnival.com/wprm_print/bhinda-ni-kadhi' },
    ],
  },

  {
    id: 'vaghareli-bhaat',
    name: 'Vaghareli bhaat',
    aliases: [
      'vagharelo bhaat', 'vagharela bhaat', 'vaghareli bhat', 'vagharelo bhat', 'vaghareli rice', 'vagharela chawal',
      'gujarati fried rice', 'tempered leftover rice', 'tadka rice', 'વઘારેલો ભાત', 'વઘારેલા ભાત', 'વઘારેલી ભાત',
      'वघारेला भात', 'तड़का चावल',
    ],
    group: 'Rice and khichdi',
    processing: 'whole',
    refined_carbs: true,
    // Leftover bhaat tempered with onion and spices: both recipes start from 2 cups of cooked rice, counted as the
    // bhaat dish (USDA cooked rice 158 g a cup, 316 g), so they need no scaling; the batch is their mean. J Cooking
    // Odyssey (A) and Indiaphile (B). Onion: ¼ cup chopped (A, USDA 160 g a cup) and ½ medium (B, 110 g a medium onion).
    // Garlic: 2 cloves (A) and 3 cloves (B), 3 g each. Green chilli: 2 small (A, 4 g each) and 1 tsp chopped (B, USDA
    // ½ cup chopped = 75 g). Turmeric 1 tsp (A) and ½ tsp (B); chilli powder 2 tsp (A) and ¼ tsp (B); coriander leaves
    // 2 tbsp (A) and 1 tbsp (B, USDA ¼ cup = 4 g). A alone tempers 1 tsp mustard seed and B ½ tsp cumin seed; each at
    // half. Salt: A's method adds "a pinch" and B says "to taste", so neither gives a measured amount: 4 g, about 1% of
    // the cooked weight (salt assumed; the leftover bhaat it starts from is unsalted). Left out: hing and curry leaves
    // (A).
    batch: [
      ['@bhaat', 316], ['onion', 47.5], ['garlic', 7.5], ['green_chilli', 5.56], ['mustard_seed', 1], ['cumin', 0.53],
      ['turmeric', 2.25], ['chilli_powder', 2.03], ['coriander_leaves', 1.5], ['salt', 4],
    ],
    cook: { veg: 'veg_stirfry' },
    // The vaghar: 3 tbsp oil (A, 40.8 g; "olive or peanut oil") and 2 tsp (B, 9 g); the mean, 24.9 g, as groundnut oil.
    // A is four times as oily, but both are home recipes, so normal is their mean. Heavy is ×2 (assumed: no published
    // restaurant figure found).
    fat: { type: 'groundnut_oil', g: 24.9, heavy_factor: 2 },
    yield: {
      factors: { onion: 0.83, garlic: 0.83, green_chilli: 0.83 },
      water_g: 15,
      how: 'Onion, garlic and chilli sautéed until soft keep 83% of their weight (Bognár 2002, onion, transparent, roasted, 0.83 ± 0.02); the cooked rice, spices and salt keep theirs. B’s 2 tbsp of water (none in A, mean 15 g) only steams the rice through and is taken to cook off, within those factors.',
    },
    servings: [
      katori(135, 'tempered cooked rice, about 0.67 g/ml as USDA cooked rice (158 g per cup), with a little oil'),
      { unit: 'serving', label: '1 serving', share: 1 / 4, source: 'J Cooking Odyssey and Indiaphile: 4 servings from 2 cups of cooked rice' },
    ],
    sources: [
      { cite: 'J Cooking Odyssey, Indian fried rice (vagharelo bhaat)', url: 'https://www.jcookingodyssey.com/indian-fried-rice/' },
      { cite: 'Indiaphile, Vagharelo bhaat (Indian fried rice)', url: 'https://indiaphile.info/indian-fried-rice/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): onion, transparent, roasted, 0.83' },
    ],
  },

  {
    id: 'vegetable-pulav',
    name: 'Vegetable pulav',
    aliases: [
      'veg pulav', 'veg pulao', 'vegetable pulao', 'vegetable pulau', 'vegetable pilau', 'vegetable pilaf',
      'mixed vegetable pulao', 'veg pulaav', 'શાકભાજી પુલાવ', 'વેજ પુલાવ', 'वेज पुलाव', 'सब्जी पुलाव', 'pulao', 'pulav'],
    group: 'Rice and khichdi',
    processing: 'whole',
    refined_carbs: true,
    // Per 100 g raw basmati rice. J Cooking Odyssey (A): 2 cups rice (USDA raw long-grain rice 185 g a cup, 370 g),
    // scaled ×0.270. Indiaphile (B): 1½ cups (277.5 g), scaled ×0.360. Onion: 1 in both (110 g a medium onion). Garlic:
    // A's 2 tbsp ginger-garlic paste is counted as half ginger (USDA 2 g a tsp) and half garlic (USDA 2.8 g a tsp;
    // assumed split); B's 3 cloves, 3 g each. Carrot: 1 (A, USDA medium 61 g, piece size assumed) and ½ cup chopped
    // (B, USDA 128 g a cup). Peas ¼ cup (A) and ½ cup (B), USDA raw peas 145 g a cup. Cauliflower 1 cup in both (USDA
    // 107 g a cup). Cumin seed 1 tsp in both. A alone: 3 green chillies (4 g each), ½ cup green beans (USDA 100 g a cup),
    // 4 tbsp chopped coriander and mint (taken as half each: coriander USDA ¼ cup = 4 g, spearmint USDA 2 tbsp =
    // 11.4 g) and 1 tbsp lemon juice (USDA 244 g a cup). B alone: ½ tsp chilli powder, 1 tsp turmeric and 2 tbsp
    // cashews (optional in B, but toasted and stirred in; USDA cashews 8.6 g a tbsp). Each counts at half. Salt: both
    // say "to taste", so 4 g, about 1% of the cooked weight (salt assumed). Left out: the whole spices (A: 1 black and
    // 5 green cardamom, a star anise, a bay leaf and 5 cloves; B: 3 cloves), each under 1 g and mostly not eaten.
    batch: [
      ['rice_cooked', 100], ['onion', 34.7], ['garlic', 2.76], ['ginger', 0.81], ['green_chilli', 1.62],
      ['carrot', 19.78], ['green_beans', 6.76], ['peas', 17.97], ['cauliflower', 33.74], ['cumin', 0.66],
      ['chilli_powder', 0.16], ['turmeric', 0.54], ['cashews', 3.1], ['coriander_leaves', 0.27], ['mint', 1.54],
      ['lemon_juice', 2.06], ['salt', 4],
    ],
    cook: { veg: 'veg_boiled' }, // the vegetables cook in the rice water, which the rice takes up
    // Oil: 4 tbsp (A, 54.4 g; 14.7 g per 100 g rice) and 1 tbsp (B, 13.6 g; 4.9 g per 100 g rice); the mean, 9.8 g.
    // Both name oil first ("oil or ghee or butter", "vegetable oil or ghee"), so the type is groundnut oil. Heavy is
    // ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 9.8, heavy_factor: 2 },
    yield: {
      factors: {
        onion: 0.83, garlic: 0.83, ginger: 0.83, green_chilli: 0.83, carrot: 0.96, cauliflower: 0.92, peas: 0.92,
        green_beans: 0.93,
      },
      water_g: 195,
      how: 'The rice counts at USDA’s own cooked weight, as the bhaat does (100 g raw to about 281 g; Bognár 2002 gives long-grain polished rice stewed 2.94, FSANZ boiled rice +170%). Onion and aromatics sautéed keep 83% (Bognár 2002, onion, transparent, roasted); carrot 0.96, cauliflower 0.92, green peas 0.92 and green beans 0.93 (Bognár 2002, each stewed). The water (2 cups for soaked rice in A, 3 cups in B; mean 195 g per 100 g rice) is what the rice takes up, inside USDA’s cooked weight.',
    },
    servings: [
      katori(135, 'a pulao, about 0.67 g/ml as USDA cooked rice (158 g per cup)'),
      { unit: 'plate', label: '1 plate', share: 1 / 2.16, source: 'Indiaphile: 6 servings from 1½ cups (277.5 g) of rice, 2.16 per 100 g' },
    ],
    sources: [
      { cite: 'J Cooking Odyssey, Vegetable pulao', url: 'https://www.jcookingodyssey.com/indian-winter-vegetable-pulao-pilaf/' },
      { cite: 'Indiaphile, Vegetable pulao (Indian rice pilaf)', url: 'https://indiaphile.info/pulao-recipe-indian-rice-pilaf/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): onion, transparent, roasted; carrot, cauliflower, green peas and green beans, stewed; rice, long corn, polished, stewed' },
    ],
  },

  {
    id: 'khichdi',
    name: 'Khichdi',
    aliases: [
      'khichadi', 'khichri', 'kichdi', 'kitchari', 'khichdee', 'plain khichdi', 'sadi khichdi', 'moong dal khichdi',
      'mag ni dal ni khichdi', 'mag ni khichdi', 'dal khichdi', 'tuvar dal khichdi', 'toor dal khichdi', 'ખીચડી',
      'મગની દાળની ખીચડી', 'खिचड़ी', 'मूंग दाल खिचड़ी',
    ],
    group: 'Rice and khichdi',
    processing: 'whole',
    refined_carbs: true, // the white rice is about 70% of the carbohydrate
    // Plain khichdi: rice and moong dal cooked soft with ghee, no vegetables and no masala (the tempered one with
    // vegetables is Vaghareli khichdi). Per 100 g raw rice. Foodviva (A): ⅔ cup rice (USDA raw long-grain rice 185 g a
    // cup, 123.3 g), scaled ×0.811; ⅓ cup moong dal with its skin (USDA raw mung beans 207 g a cup, 69 g). Indiaphile
    // (B): 1 cup rice (185 g), scaled ×0.541; ½ cup mung dal (103.5 g). Both use twice as much rice as dal by volume, so
    // the dal is 56 g per 100 g rice in each. A alone adds ⅛ tsp turmeric (at half) and 1 tsp oil in the cooker
    // (optional, but part of the dish; at half, kept in the base as the smaller fat). Salt: B's "1 pinch" and A's "to
    // taste" give no measured amount, so 6.3 g, about 1% of the cooked weight (salt assumed).
    batch: [['rice_cooked', 100], ['moong_dal', 56], ['turmeric', 0.15], ['oil_in_base', 1.82], ['salt', 6.3]],
    // Ghee: 2 tbsp mixed into the pot once the cooker is opened (A, 25.6 g; 20.8 g per 100 g rice) and 2 tsp in the cooker (B, 8.6 g;
    // 4.65 g per 100 g rice); the mean, 12.7 g. Ghee spooned over a plate at the table is the ghee-on-top add-on.
    // Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'ghee', g: 12.7, heavy_factor: 2 },
    yield: {
      water_g: 503,
      loss_pct: 5,
      how: 'Everything plus the water (3½ cups in A, 681 g per 100 g rice; 2½ cups in B, 324 g; mean 503 g), less 5% (assumed: pressure cooked with the lid on, as the vaghareli khichdi).',
    },
    servings: [
      katori(165, 'a soft khichdi, about 0.83 g/ml as the vaghareli khichdi: between USDA cooked rice (158 g per cup) and cooked oats (234 g per cup)'),
      { unit: 'plate', label: '1 plate', share: 1 / 2.16, source: 'Indiaphile: 4 servings from 1 cup (185 g) of rice, 2.16 per 100 g' },
    ],
    estimated: 'Moong dal is counted as cooked whole mung beans (USDA has no split moong): close for A’s dal with its skin, a little more fibre than skinned dal. The batch is the moong version; a tuvar dal khichdi is near it.',
    sources: [
      { cite: 'Foodviva, Simple rice khichdi (plain moong dal khichdi)', url: 'https://foodviva.com/rice-recipes/khichdi-recipe/' },
      { cite: 'Indiaphile, Khichdi and chaas', url: 'https://indiaphile.info/rice-lentils-yogurt-drink-kichidi-chaas/' },
    ],
  },
];
