// Tier 2, Hindi-belt North Indian fried snacks and chaat. Read by scripts/build-indian-dishes.mjs (check with
// --only scripts/indian-food/tier2/fried-snacks.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (maida 125 g a cup, atta 120 g, besan 92 g, oil 4.5 g a teaspoon and 13.6 g a tablespoon, ghee 12.8 g a
// tablespoon, salt 6 g a teaspoon, sugar 4.2 g a teaspoon, chilli powder 1.8 g, coriander powder 1.8 g, cumin 2.1 g,
// turmeric 3.0 g a teaspoon, a green chilli 4 g); any other measure names its USDA food. Cups are 240 ml, a
// tablespoon of water 15 g. Ajwain over a pinch counts as cumin seed, as in tier 1. Spices with no USDA entry
// (amchur, garam masala, chaat masala, kasuri methi, hing) and baking soda by the pinch are left out and named in
// each dish. "Oil" with no kind is sunflower oil in tier 2; oil or ghee kneaded into a dough is part of the snack
// (`oil_in_dough_sunflower`, `ghee_in_dough`).
//
// Deep-fried snacks carry the published TOTAL fat of the fried item (`total_fat_pct`): a study that analysed it or
// labels of the ready-to-eat product. Light is the lowest figure, heavy the highest, normal the mean, unless a dish
// says otherwise.
//
// Not built (deep-fried, with no published fat figure for the fried item itself; each candidate below is a figure for
// a different snack or one that can't be confirmed, so it needs the user's yes before it is used):
// - Bedmi poori (urad dal in a wheat dough): no study, and the only Open Food Facts entry is a flour mix with no values
//   (GM Foods Bedmi Puri Atta, 8908004643013); nothing in USDA branded or FNDDS. Candidate: Murthy 2015's measured oil
//   uptake for wheat puri (gujarati.mjs puri: 6.5 / 7.9 / 14.5% of the eaten weight), likely low for a dough with
//   ground dal in it. Recipes found: https://www.vegrecipesofindia.com/bedmi-puri-recipe/ and
//   https://www.spiceupthecurry.com/bedmi-puri-crispy-urad-dal-puri/.
// - Dahi bhalla (fried urad dal vadas, soaked, squeezed, in yogurt): no study of fried urad vada with free full text;
//   Indira T. N., J Food Sci Technol 1996;33(2):133–137, measured urd vada's moisture loss and oil uptake (vada mix
//   dough in a model fryer), but the full text is for registered users only
//   (http://ir.cftri.res.in/id/eprint/3675/1/JFST_1996_33_2_133-137.pdf). Candidates: FNDDS 58175000 Vada (FDC
//   2709130), 9.73 g fat and 41.97% water, which is calculated from a whole-lentil recipe with 68.2 g oil and no
//   moisture loss, not measured on urad vada; labels whose ready-to-eat status can't be confirmed (frozen lines don't
//   count): Deep "Dahi Vada" 21.57 (Open Food Facts 0011433161947), a Haldiram's-prefix "Medu Vada" 20.69
//   (8904063209818), Udupi "Mendu vada" 13.79 (0011433150248); Kumar et al. 2019's onion pakoda (22.33 / 27.33 /
//   32.33), as tier 1's dal vada uses. Recipes found: https://www.vegrecipesofindia.com/dahi-vada-recipe/ and
//   https://hebbarskitchen.com/dahi-papdi-chaat-recipe-dahi-bhalla/.

export const NEW_INGREDIENTS = {
  bread_crumbs_dry: { fdc: 174928, water: 6.51, rf: 'bread' }, // Bread, crumbs, dry, grated, plain (aloo tikki binder)
  // Bought chaat papdi (papri), the flat fried maida crisps under papdi chaat. Five labels of plain chaat papdi (Open
  // Food Facts) give total fat 32.0 (Three Rivers, 0793283755001), 24.0 (8964002842780), 22.22 (GolGappa Factory,
  // 0627843688419), 25.93 (8906005503336) and 31.25 (Haldiram's, 8906109110508), mean 27.08 g per 100 g, and salt
  // 0.75, 1.75, 1.90, 1.02 and 1.56, mean 1.40 g. The rest is maida, at 3.14% water as USDA's analysed snack crackers
  // (FDC 174982; assumed, as tier 1's fried maida snacks). Left out: SWAD "plain papdi" (44.3 g fat), a besan papdi
  // gathiya, another snack.
  chaat_papdi: {
    per100g: [
      ['maida', 78.49],
      ['sunflower_oil', 26.31],
      ['salt', 1.4],
    ],
    rf: 'none',
    note: 'Sub-recipe: maida fried to 27.1% fat and 3.1% water, salt 1.4% (five Open Food Facts chaat papdi labels: 0793283755001, 8964002842780, 0627843688419, 8906005503336, 8906109110508; water as USDA crackers, FDC 174982)',
  },
};

const BOGNAR = 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03)';
const GUPTA ='Gupta et al., J Nutr Educ Behav 2016;48(4):269–279.e1, doi:10.1016/j.jneb.2015.11.006 (fat per 100 g of street snacks analysed in rural Haryana, Table 1, and an urban Delhi slum, Table 2)';
const GUPTA_URL = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4826272/';
const CRACKER_MOISTURE = 'USDA SR Legacy 174982 Crackers, standard snack-type, regular: water 3.14 g per 100 g (moisture)';

export const DISHES = [
  {
    id: 'mathri',
    name: 'Mathri',
    aliases: [
      'mathi', 'matthi', 'mathari', 'mathris', 'namkeen mathri', 'ajwain mathri', 'khasta mathri', 'punjabi mathri',
      'मठरी', 'मठी',
      'flaky mathri', 'mathri snack',
    ],
    group: 'Breakfast, chaat and snacks',
    processing: 'processed',
    refined_carbs: true, // maida
    // Per 250 g maida, Veg Recipes of India's batch (A), which weighs it; Spice Up the Curry (B, 1 cup maida, 125 g) is
    // scaled ×2. A alone, at half: 60 g atta (weighed). B alone, at half: 2 tbsp sooji (×2, USDA semolina 167 g a cup).
    // The fat rubbed into the dough: 3 tbsp ghee (A, 38.4 g) and 3 tbsp oil (B, ×2, 81.6 g), the mean 60 g, all
    // counted as ghee, the usual moin for mathri (RECIPE-SPEC: two different fats take the more usual one). Ajwain
    // 2 tsp (A) and ½ tsp (B, ×2), as cumin seed; A alone adds 1 tsp cumin, at half. Black peppercorns 2 tsp (A) and
    // 1 tsp (B, ×2), both crushed, at USDA's 2.9 g a tsp whole. Kneading water 5–6 tbsp (A) and 4–5 tbsp (B, ×2), the
    // middles averaged: 108.75 g.
    // Salt: both say "as required" or "to taste", so 4.5 g, about 1% of the fried weight (salt assumed). Left out: A's
    // 2 tsp kasuri methi and optional pinch of baking soda.
    batch: [
      ['maida', 250], ['atta', 30], ['semolina', 20.9], ['ghee_in_dough', 60],
      ['cumin', 4.2], ['black_pepper', 5.8], ['salt', 4.5],
    ],
    cook: { bread: 'flour_sauteed' },
    // Deep-fried: the fried mathri's TOTAL fat, g per 100 g as eaten. Gupta et al. 2016's lab-analysed mathri from
    // urban Delhi, 38.50, and four plain mathri labels (Open Food Facts): Haldiram's Nagpur 35.71 (8904063253293; its
    // twins 8904063200662 and 9901863200662 carry the same panel and are counted once), Haldiram's Delhi 33.44
    // (8904004404319; the pack lists a mixed-pickle sachet, kept as tier 1's farsi puri kept it), Jabson's 42.86
    // (8904067704920) and Haldiram's tikoni mathi 30.0 (8904063204738, triangular mathri). Light is the lowest, heavy
    // the highest, normal the mean of the five. Left out: Gupta's rural mathri, 57.18, which would put heavy near 690
    // kcal per 100 g, over the build's 650 ceiling (as in tier 1's farsi puri); methi mathri and baked mathri (other
    // snacks).
    fat: { type: 'sunflower_oil', total_fat_pct: { light: 30.0, normal: 36.1, heavy: 42.86 } },
    yield: {
      water_g: 108.75,
      moisture_pct: 3.14,
      how: 'A fried mathri is taken to be 3.14% water, as USDA’s analysed standard snack crackers (FDC 174982), the closest crisp wheat-flour snack with fat in the dough, as tier 1’s farsi puri does.',
    },
    servings: [
      { unit: 'piece', label: '1 mathri', share: 1 / 30, source: 'Veg Recipes of India: 30 mathri from 250 g maida; Spice Up the Curry: 15 from 1 cup (125 g), the same 30 per 250 g' },
      { unit: 'serving', label: '1 pack serving (3 mathri, 35 g)', g: 35, source: "Jabson's mathri label (Open Food Facts 8904067704920): serving 3 pieces, 35 g" },
    ],
    sources: [
      { cite: 'Veg Recipes of India, Mathri recipe', url: 'https://www.vegrecipesofindia.com/mathri-recipe-mathri/' },
      { cite: 'Spice Up the Curry, Mathri recipe', url: 'https://www.spiceupthecurry.com/mathri-recipe/' },
      { cite: `${GUPTA}: mathri, 38.50`, url: GUPTA_URL },
      { cite: "Open Food Facts labels, plain mathri (total fat): barcodes 8904063253293, 8904004404319, 8904067704920, 8904063204738", url: 'https://world.openfoodfacts.org/cgi/search.pl?search_terms=mathri' },
      { cite: CRACKER_MOISTURE },
    ],
  },

  {
    id: 'namak-pare',
    name: 'Namak pare',
    aliases: [
      'namak para', 'namakpara', 'namakpare', 'namak paray', 'namak paare', 'nimki', 'nimkin', 'namkeen shakarpara',
      'नमक पारे', 'नमकपारे', 'नमक पारा', 'निमकी',
      'salted maida diamonds', 'salty diamond cuts',
    ],
    group: 'Breakfast, chaat and snacks',
    processing: 'processed',
    refined_carbs: true, // maida
    // Per 260 g maida, Cook with Manali's batch (A), which weighs it; Hebbar's Kitchen (B, 2 cups maida, 250 g) is
    // scaled ×1.04. A alone, at half: 56 g sooji (weighed). Ghee rubbed into the dough: 3 tbsp in both (A gives 45 ml),
    // 12.8 g a tbsp. Salt 1 tsp in both. Ajwain 1 tsp (A) and ½ tsp (B), as cumin seed; B alone adds 2 tsp kalonji,
    // at half, also counted as cumin seed (no USDA nigella entry; assumed). Kneading water: A's 120 ml (B gives none).
    batch: [
      ['maida', 260], ['semolina', 28], ['ghee_in_dough', 39.17], ['cumin', 3.78], ['salt', 6.12],
    ],
    cook: { bread: 'flour_sauteed' },
    // Deep-fried: the fried namak pare's TOTAL fat, g per 100 g as eaten. Gupta et al. 2016's lab-analysed namakpara
    // from urban Delhi, 35.00, and four plain namak para labels: Deep 42.86 (Open Food Facts 0011433134880, the same
    // product as USDA branded FDC 1914611), 33.33 (0068656002700, no brand given; Surati's company prefix), Riya's 24.69 (0604052782756) and Daadis 30.6
    // (8906000921968). Light is the lowest, heavy the highest, normal the mean of the five. Left out: an unbranded
    // "salted namak para" at 10.71 (0718122210794), below the fat its own dough carries before frying.
    fat: { type: 'sunflower_oil', total_fat_pct: { light: 24.69, normal: 33.3, heavy: 42.86 } },
    yield: {
      water_g: 120,
      moisture_pct: 3.14,
      how: 'Fried namak pare are taken to be 3.14% water, as USDA’s analysed standard snack crackers (FDC 174982), the closest crisp wheat-flour snack with fat in the dough.',
    },
    servings: [
      { unit: 'serving', label: '1 serving', share: 1 / 6, source: 'Cook with Manali: 6 servings from 260 g maida' },
      { unit: 'serving', label: '1 pack serving (10 pieces, 28 g)', g: 28, source: 'Deep namak para label (Open Food Facts 0011433134880): serving 10 pieces, about 28 g' },
    ],
    sources: [
      { cite: 'Cook with Manali, Namak pare', url: 'https://www.cookwithmanali.com/namak-pare/' },
      { cite: "Hebbar's Kitchen, Namak pare recipe", url: 'https://hebbarskitchen.com/namak-pare-recipe-namak-para/' },
      { cite: `${GUPTA}: namakpara, 35.00`, url: GUPTA_URL },
      { cite: 'Open Food Facts labels, plain namak para (total fat): barcodes 0011433134880, 0068656002700, 0604052782756, 8906000921968', url: 'https://world.openfoodfacts.org/cgi/search.pl?search_terms=namak+para' },
      { cite: 'USDA FoodData Central branded food 1914611, Deep Namak Para', url: 'https://fdc.nal.usda.gov/food-details/1914611/nutrients' },
      { cite: CRACKER_MOISTURE },
    ],
  },

  {
    id: 'aloo-tikki',
    name: 'Aloo tikki',
    aliases: [
      'alu tikki', 'aloo ki tikki', 'aloo tikkia', 'aloo tikia', 'aloo matar tikki', 'matar aloo tikki',
      'आलू टिक्की', 'आलू की टिक्की', 'आलू टिकिया',
      'potato tikki', 'indian potato patties',
    ],
    group: 'Breakfast, chaat and snacks',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g potatoes, Veg Recipes of India's batch (A), which weighs them; Indian Healthy Recipes (B, 4 medium
    // potatoes, 550–600 g by its own weight, the middle 575 g) is scaled ×0.8696. Both boil the potatoes in their
    // skins and peel them: Bognár 2002's edible part of potato boiled in its peel, 0.80 of the raw weight, 400 g.
    // A alone, at half: 100 g green peas (weighed) boiled and mashed as the tikki's stuffing; ¼ cup arrowroot flour
    // (USDA 128 g a cup); ½ tsp each of fennel powder (USDA fennel seed 2 g a tsp) and cumin powder, both marked
    // optional. B alone, at half: 2 tbsp corn flour (cornstarch, USDA 128 g a cup), 1 tbsp ghee in the potato
    // (optional) and 2 tbsp chopped cashews (optional; USDA 137 g a cup). Both: bread crumbs ¼ cup (A) and 4 tbsp (B),
    // USDA dry crumbs 108 g a cup; ginger 2 tsp chopped (A) and 1 tbsp grated (B), USDA 2 g a tsp; green chilli 1 tsp
    // chopped (A, 3.1 g) and 1 (B, 4 g); coriander leaves 4 tbsp (A, USDA ¼ cup = 4 g) and 2 tbsp (B); chilli powder ¾
    // tsp (A) and ½–¾ tsp (B, the middle); coriander powder 1½ tsp (A only, at half). Salt: A says "as required", so
    // it takes B's ¾ tsp (3.9 g after scaling), plus A's own black salt, 2 pinches and ½ tsp (3.8 g, counted as table
    // salt; assumed). B's optional paneer-and-peas stuffing (a stuffed variant) is left out, and so are amchur (A),
    // garam masala (both) and chaat masala (B): no USDA entries.
    batch: [
      ['potato', 400, 'potato_boiled_browned'], ['peas', 50], ['ginger', 4.61], ['green_chilli', 3.29],
      ['coriander_leaves', 2.87], ['chilli_powder', 1.16], ['coriander_powder', 1.35], ['fennel_seed', 0.5],
      ['cumin', 0.53], ['bread_crumbs_dry', 25.24], ['arrowroot_flour', 16], ['cornstarch', 6.96],
      ['ghee_in_dough', 5.57], ['cashews', 7.45], ['salt', 5.81],
    ],
    cook: { veg: 'veg_boiled', bread: 'flour_sauteed', flour: 'flour_sauteed' },
    // Pan-fried on a tawa or skillet in measured oil, so a cooked dish (RECIPE-SPEC): 4–5 tbsp (A, the middle, 61.2 g)
    // and 4–6 tbsp (B, 68 g, ×0.8696 = 59.1 g); the mean, 60.17 g. Both say just oil: sunflower oil. Heavy is street
    // aloo tikki as analysed by Gupta et al. 2016, 27.41 g fat per 100 g (urban Delhi, Table 2): the oil that brings
    // this batch's eaten weight to 27.41% fat: (11.75 g of the mixture's own fat + 105.6) ÷ (322.4 + 105.6).
    fat: { type: 'sunflower_oil', g: 60.17, heavy_g: 105.6 },
    yield: {
      base_g: 322.4,
      water_g: 0,
      how: 'The tikki mixture (531.3 g: boiled, peeled potato, peas, crumbs, binders, spices and salt) keeps 72%, Bognár 2002’s yield for fried potatoes (Rösti) made from boiled potato, pan-fried (0.72 ± 0.02), a factor that counts the fat taken up and is reckoned on the ingredients without the frying fat, as tier 1’s ragda pattice uses it: 382.6 g as eaten, less the 60.17 g of oil.',
    },
    servings: [
      { unit: 'piece', label: '1 aloo tikki', share: 1 / 6, source: 'Veg Recipes of India: 6 tikki from 500 g potatoes (Indian Healthy Recipes: 6 from about 575 g)' },
    ],
    sources: [
      { cite: 'Veg Recipes of India, Aloo tikki recipe', url: 'https://www.vegrecipesofindia.com/aloo-tikki-aloo-pattice-recipe-made-from-leftover-potatoes/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Aloo tikki recipe', url: 'https://www.indianhealthyrecipes.com/aloo-tikki-recipe/' },
      { cite: `${BOGNAR}: potato with peel, boiled, edible part 0.80; fried potatoes (Rösti) from boiled potato, pan-fried, 0.72` },
      { cite: `${GUPTA}: aloo tikki, 27.41 (heavy)`, url: GUPTA_URL },
    ],
  },

  {
    id: 'khasta-kachori',
    name: 'Khasta kachori',
    aliases: [
      'khasta kachauri', 'khasta kachodi', 'moong dal kachori', 'moong dal ki kachori', 'dal kachori', 'dal ki kachori',
      'moong kachori', 'खस्ता कचौरी', 'मूंग दाल कचौरी', 'दाल की कचौरी', 'खस्ता कचोरी',
      'khasta kachori with moong dal', 'flaky lentil kachori', 'kachori'],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: true, // maida
    // Per 250 g maida, Veg Recipes of India's batch (A), which weighs it; Indian Healthy Recipes (B, 150 g, weighed) is
    // scaled ×1.667.
    // Dough: ghee ¼ cup (A, 51.2 g) and 27 g (B, weighed); salt ½ tsp in both; B alone, at half: ½ tsp ajwain, as
    // cumin seed. Kneading water ½ cup (A) and ¼ cup + 1 tbsp (B): 122.5 g.
    // Filling: moong dal ½ cup (A, USDA mung beans 207 g a cup) and 50 g (B, weighed), soaked; the fat it is cooked in,
    // ½ tbsp ghee (A, 6.4 g) and 1½ tbsp oil (B, 20.4 g, 34.0 g scaled), mean 20.2 g, all counted as sunflower oil,
    // the larger share (RECIPE-SPEC: two different fats take the more usual one). Turmeric ¼ tsp in both; chilli powder ½ tsp (A) and ¼ tsp Kashmiri
    // (B); cumin ½ tsp powder (A) and ¾ tsp seed (B); dry ginger ½ tsp in both (USDA ground ginger 1.8 g a tsp);
    // coriander 1 tsp powder (A) and 1 tbsp seed (B, USDA 5 g a tbsp); fennel 1 tsp crushed (A, USDA 2 g a tsp) and
    // ¾–1 tbsp (B, the middle; USDA 5.8 g a tbsp). Salt: A says "as required", so it takes B's ½ tsp. B alone, at
    // half: 25 g besan (weighed), ¼ tsp peppercorns (USDA 2.9 g a tsp whole), 3 dried red chillies (USDA 0.5 g each)
    // and ¾ tsp sugar. Left out: amchur (A), chaat masala, garam masala, kasuri methi and hing (B): no USDA entries.
    batch: [
      ['maida', 250], ['ghee_in_dough', 48.1], ['moong_raw', 93.4], ['oil_in_base_sunflower', 20.2], ['besan', 20.8],
      ['turmeric', 1.0], ['chilli_powder', 0.83], ['cumin', 2.71], ['dry_ginger', 1.2], ['coriander_powder', 5.07],
      ['fennel_seed', 5.23], ['black_pepper', 0.6], ['red_chilli_dried', 1.25], ['sugar', 2.6], ['salt', 9],
    ],
    cook: { bread: 'flour_sauteed', flour: 'flour_sauteed', legume: 'legume_fried' },
    // Deep-fried: the fried kachori's TOTAL fat, g per 100 g as eaten. Gupta et al. 2016 analysed street kachori
    // ("deep-fried, salted, puffed bread made of wheat flour") in rural Haryana, 31.99 (Table 1), and in an urban Delhi
    // slum, 46.61 (Table 2, "kachodi"). Light and heavy are the two, normal their mean, as tier 1's lilva kachori sets
    // them. Four packaged "kachori" labels on Open Food Facts are not used: three name no filling and no ingredients
    // (0878776007628, 25.0; 8904071701212, 30.0; Anand Jolliz 8906069611763, 27.14), so they may be the small dry
    // kachori sold as namkeen (tier 1's dry kachori), and Haldiram's gol kachauri (8904004414509, 25.94) has a
    // besan, sugar and cashew filling and is filed under frozen snacks.
    fat: { type: 'sunflower_oil', total_fat_pct: { light: 31.99, normal: 39.3, heavy: 46.61 } },
    yield: {
      water_g: 194.4,
      moisture_pct: 3.14,
      how: 'A fried khasta kachori is taken to be 3.14% water, as USDA’s analysed standard snack crackers (FDC 174982), as tier 1’s dry kachori and bhakarwadi are: it is fried slowly until crisp through, with a filling cooked dry, and keeps for days. No analysed moisture for kachori was found. FSANZ’s −15% for fried savoury pastries and samosas (tier 1’s lilva kachori) can’t hold with Gupta’s 39.3% fat here: it leaves less than the batch’s dry matter. The water counted in is the kneading water (122.5 g) and what the moong dal takes up while soaking (77% of its 93.4 g dry weight: Pathan et al. 2023, measured for chickpeas, assumed for moong dal).',
    },
    estimated: 'The fried kachori’s water (3.14%) is borrowed from USDA’s snack crackers: no analysed figure for kachori was found.',
    servings: [
      { unit: 'piece', label: '1 khasta kachori', share: 1 / 12, source: 'Veg Recipes of India: 12 kachori from 250 g maida (Indian Healthy Recipes: 8 medium from 150 g, 13.3 per 250 g)' },
    ],
    sources: [
      { cite: 'Veg Recipes of India, Kachori recipe (khasta kachori with moong dal)', url: 'https://www.vegrecipesofindia.com/dal-kachori-recipe/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Khasta kachori', url: 'https://www.indianhealthyrecipes.com/khasta-kachori/' },
      { cite: `${GUPTA}: kachori, 31.99 (rural) and kachodi, 46.61 (urban)`, url: GUPTA_URL },
      { cite: 'Pathan et al. 2023, Sci Rep, doi:10.1038/s41598-023-33802-y (water taken up by soaked chickpeas, 77% of the dry weight)' },
      { cite: CRACKER_MOISTURE },
    ],
  },

  {
    id: 'bread-pakora',
    name: 'Bread pakora',
    aliases: [
      'bread pakoda', 'bread ke pakode', 'bread pakore', 'aloo bread pakora', 'stuffed bread pakora',
      'ब्रेड पकौड़ा', 'ब्रेड पकोड़ा', 'ब्रेड पकौड़े',
      'bread bajji', 'bread fritters', 'potato stuffed bread fritters',
    ],
    group: 'Breakfast, chaat and snacks',
    processing: 'processed', // shop bread
    refined_carbs: true, // white bread
    // Per 4½ slices of bread: Veg Recipes of India (A, 4–5 slices, the middle); Indian Healthy Recipes (B, 6 slices) is
    // scaled ×0.75. Both spread a boiled-potato stuffing between two slices, coat the sandwich in besan batter and
    // fry it. Bread: A lists whole wheat first and B just bread; counted as white bread, the street bread pakora's
    // (assumed), at 27 g a slice, the mean of USDA's two slice weights (25 and 29 g; assumed). Potatoes: 175 g (A,
    // weighed) and 1½ cups cubed (B, USDA 150 g a cup; B also says "3 medium", which by its own aloo tikki page's
    // 550–600 g for 4 medium would be about 430 g, so the line contradicts itself and the cup measure is used), both
    // boiled or steamed and then peeled: Bognár 2002's 0.80 of the raw weight. Green chilli 1 tsp chopped (A, 3.1 g)
    // and 2 (B, 4 g each); coriander leaves 1 tbsp (A) and 3 tbsp (B), USDA ¼ cup = 4 g; chilli powder ¼ + ¼ tsp (A)
    // and ½ + ½ tsp (B); turmeric 1–2 pinches (A, the middle; 0.4 g a pinch) and ⅛ + ⅛ tsp (B); besan 1 cup, which A
    // weighs at 100–110 g (105 g), and ¾ cup (B, 92 g a cup); ajwain ½ tsp (A) and ½–¾ tsp (B), as cumin seed. Salt: A
    // says "as required", so it takes B's ½ + ½ tsp. A alone, at half: 2 tsp chopped mint (optional; USDA spearmint 2
    // tbsp = 11.4 g) and 1–2 tsp hot oil beaten into the batter (`oil_in_dough_sunflower`). B alone, at half: ¼ cup
    // peas (optional; USDA 145 g a cup), 1 tsp ginger paste (USDA 2 g a tsp), 1 tbsp oil the stuffing is tossed in
    // (`oil_in_base_sunflower`), 1 tbsp lemon juice (USDA 244 g a cup) and 2–3 tbsp rice flour (USDA 158 g a cup).
    // Batter water ½–⅔ cup (A, the middle, 140 g; B says "as needed", so A's). Left out: garam masala and amchur (A),
    // hing (both), curry leaves (B) and A's optional pinch or two of baking soda.
    batch: [
      ['white_bread', 121.5], ['potato', 137.5, 'potato_boiled'], ['peas', 13.59], ['oil_in_base_sunflower', 5.1],
      ['green_chilli', 4.55], ['ginger', 0.75], ['coriander_leaves', 1.63], ['mint', 1.9], ['chilli_powder', 1.13],
      ['turmeric', 0.58], ['lemon_juice', 5.72], ['besan', 78.38], ['rice_flour', 9.26], ['cumin', 1.02],
      ['oil_in_dough_sunflower', 3.38], ['salt', 4.5],
    ],
    cook: { veg: 'veg_boiled', bread: 'flour_sauteed', flour: 'flour_sauteed' },
    // Deep-fried (A; B shallow- or deep-fries): the fried bread pakora's TOTAL fat, g per 100 g as eaten, as Gupta et
    // al. 2016 analysed it ("deep-fried graham flour–coated bread triangles"): 47.60 in rural Haryana (Table 1) and
    // 26.40 in an urban Delhi slum (Table 2), and the urban "pakoras", 30.59, which the paper describes the same way
    // (RECIPE-SPEC counts them as bread pakora). Light is the lowest, heavy the highest, normal the mean of the three.
    fat: { type: 'sunflower_oil', total_fat_pct: { light: 26.4, normal: 34.86, heavy: 47.6 } },
    yield: {
      eaten_change_pct: -19,
      water_g: 140,
      how: 'Everything that goes in, plus the batter water (140 g), loses 19% as eaten: FSANZ AUSNUT’s weight-change factor for savoury filled breads (bread with vegetables and the like), pan-fried, the nearest published row for a stuffed, battered bread fried in oil (assumed; FSANZ has no deep-fried filled bread). The oil taken up is inside that figure.',
    },
    servings: [
      { unit: 'piece', label: '1 bread pakora (half a stuffed sandwich)', share: 1 / 4.5, source: 'Indian Healthy Recipes: 6 bread pakora (triangles, each half of a stuffed sandwich) from 6 slices, one per slice of bread; Veg Recipes of India also makes one per slice' },
    ],
    estimated: 'Gupta et al. analysed bread pakora as sold, without saying whether it was stuffed; both recipes stuff it with potato. The yield is FSANZ’s pan-fried filled bread, the nearest published row.',
    sources: [
      { cite: 'Veg Recipes of India, Bread pakora recipe', url: 'https://www.vegrecipesofindia.com/bread-pakora/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Bread pakora recipe', url: 'https://www.indianhealthyrecipes.com/bread-pakora-recipe/' },
      { cite: `${GUPTA}: bread pakora, 47.60 (rural) and 26.40 (urban); pakoras (bread triangles), 30.59 (urban)`, url: GUPTA_URL },
      { cite: 'FSANZ AUSNUT 2011–13 recipe weight-change factors: savoury filled or topped breads (bread with cheese, bacon, vegetables, fruit etc.), pan-fried, −19%' },
      { cite: `${BOGNAR}: potato with peel, boiled, edible part 0.80` },
    ],
  },

  {
    id: 'papdi-chaat',
    name: 'Papdi chaat',
    aliases: [
      'papri chaat', 'papdi chat', 'papri chat', 'dahi papdi chaat', 'dahi papri chaat', 'delhi papdi chaat',
      'पापड़ी चाट', 'दही पापड़ी चाट', 'पापडी चाट',
      'papdi chaat with yogurt', 'papri chaat with curd', 'dahi papdi'],
    group: 'Breakfast, chaat and snacks',
    processing: 'processed', // bought papdi and sev
    refined_carbs: true, // maida papdi
    // Assembled, nothing cooked together. Per 50 papdi, Spice Up the Curry's batch (A, 4 plates of 12–13); Cook with
    // Manali (B, 20–25 papdi, the middle) is scaled ×2.222. Papdi at 5.12 g each, the mean of two labels' piece
    // weights (GolGappa Factory 11 pieces = 54 g, Haldiram's 3 pieces = 16 g; assumed for a papdi of either recipe),
    // as `chaat_papdi`. Yogurt 1½ cups (A) and 1 cup (B), 245 g a cup; sugar ½ tbsp powdered (A, USDA 8 g a tbsp) and
    // 1 tsp (B). Boiled chickpeas 1 cup (A) and ¾ cup (B), USDA 164 g a cup cooked, entered as dry grams (100 g dry
    // makes 230.5 g cooked by energy: 218.7 g cooked, 94.87 g dry). Boiled potato: 1 cup cubed (A, USDA boiled potato
    // ½ cup = 78 g) and 1 medium (B, USDA boiled medium 167 g). Green chutney ¾ cup (A) and ⅓ cup (B), as
    // `@lili-chutney` at 15 g a tbsp; tamarind-date chutney ¾ cup (A) and ⅓ cup (B), as `@khajur-ambli-ni-chutney` at
    // 19 g a tbsp (the tier 1 dishes' own spoon weights). Nylon sev ¾ cup (A, 55 g a cup, as tier 1); B puts sev on
    // without an amount, so it takes A's. Coriander leaves ¼ cup (A, USDA 4 g) and 2–3 tbsp (B). Roasted cumin powder 2
    // tsp (A) and 1 tsp (B); chilli powder 1 tsp (A) and ¼ tsp Kashmiri (B); black salt 1 tsp in both, counted as
    // table salt (assumed). A alone, at half: ½ tsp black pepper. Left out: chaat masala (both; no USDA entry) and the
    // pomegranate garnish (optional in A).
    batch: [
      ['chaat_papdi', 256], ['yogurt', 455.97], ['sugar', 6.67], ['kabuli_chana', 94.87],
      ['potato', 263.6, 'potato_boiled'], ['@lili-chutney', 178.9], ['@khajur-ambli-ni-chutney', 226.6], ['sev', 41.25],
      ['coriander_leaves', 4.78], ['cumin', 4.43], ['chilli_powder', 1.4], ['black_pepper', 0.58], ['salt', 9.67],
    ],
    cook: { veg: 'veg_boiled', dairy: 'none' }, // the yogurt goes on raw
    fat: null, // nothing is cooked in fat: the oil is inside the bought papdi and sev
    yield: {
      factor: 1,
      of: ['kabuli_chana'],
      water_g: 0,
      how: 'Assembled from parts already cooked, so each keeps its weight: the chickpeas at USDA’s own cooked weight (FDC 173757), the potato at its boiled weight, the papdi, sev and chutneys as made.',
    },
    servings: [
      { unit: 'serving', label: '1 serving (about 6 papdi)', share: 1 / 8, source: 'Spice Up the Curry: 8 servings, 4 plates that serve 2 each, from 50 papdi (Cook with Manali: 4 servings from 20–25 papdi, 8.9 per 50)' },
      { unit: 'plate', label: '1 plate for two (12–13 papdi)', share: 1 / 4, source: 'Spice Up the Curry: 4 plates, each of 12–13 papdi and serving 2, from 50 papdi' },
    ],
    estimated: 'The papdi’s fat is the mean of five bought chaat papdi labels; homemade papdi may carry more or less. Chaat masala is not counted (USDA has no entry).',
    sources: [
      { cite: 'Spice Up the Curry, Papdi chaat recipe (dahi papri chaat)', url: 'https://www.spiceupthecurry.com/papdi-chaat-recipe/' },
      { cite: 'Cook with Manali, Papdi chaat', url: 'https://www.cookwithmanali.com/papdi-chaat/' },
      { cite: 'Open Food Facts labels, plain chaat papdi (total fat, salt, piece weight): barcodes 0793283755001, 8964002842780, 0627843688419, 8906005503336, 8906109110508', url: 'https://world.openfoodfacts.org/cgi/search.pl?search_terms=chaat+papdi' },
      { cite: CRACKER_MOISTURE },
    ],
  },
];
