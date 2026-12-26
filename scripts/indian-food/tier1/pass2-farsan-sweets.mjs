// Tier 1, second pass: the last Gujarati farsan, street snacks, farali and sweets. Read by
// scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier1/pass2-farsan-sweets.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow
// docs/indian-food/RECIPE-SPEC.md (oil 13.6 g and ghee 12.8 g a tablespoon, salt 6 g a teaspoon, sugar 200 g a cup and
// 4.2 g a teaspoon, and so on); any other measure names its USDA food. Cups are 240 ml. A ginger-chilli paste with no
// split given is half ginger (USDA 2 g a tsp) and half chopped green chilli (USDA ½ cup = 75 g, 3.1 g a tsp) by
// volume, and a ginger-garlic paste half ginger and half garlic (USDA 2.8 g a tsp), as in the other tier 1 files
// (assumed). Fruit salt (ENO) counts as its baking soda, 1 tsp = 1.5 g, as in farsan-steamed.mjs. Greasing oil,
// garam masala, hing and curry leaves are left out (the last three have no USDA entry).
//
// Not built (deep-fried, with no published fat figure for the fried item itself; each candidate below is a figure
// for a different snack, so it needs the user's yes before it is used):
// - Vanela gathiya: the Open Food Facts entries for it carry no nutrition values, and no study measured it. Candidates:
//   the seven Bhavnagari gathiya labels (farsan-fried-1.mjs: 42.18 / 45.52 / 50 g fat per 100 g), or Balaji's plain
//   "Gathiya" label at 39.9 (Open Food Facts 8906010500429).
// - Methi muthiya, deep-fried: no label or study. Candidate: Kumar et al. 2019's onion pakoda, 22.33 / 27.33 / 32.33
//   (as methi na gota and the bhajiya use).
// - Bajri na vada: no label or study. Candidate: the same Kumar et al. 2019 pakoda figures.
// - Mathiya and Chorafali: only labels of the uncooked discs and strips (0 g fat; see nasto.mjs), no study.
//   Candidate: the fried-papad figures in sides-2.mjs (19.0 / 21.6 / 28.57), a thin pulse-flour disc fried the same way.
// - Sabudana vada: no study. Two labels were found: Bedekar (Open Food Facts 0694642906440) is a frozen product, which
//   gives the fat before frying, and Taste Of Kerala (0982263572015, 31.7 g) could not be confirmed as a ready-to-eat
//   sabudana vada. Candidate: the bateta vada figures in farsan-fried-2.mjs (21.93 / 27.41 / 34.26).
// - Rajgira ni puri: no study or label. Candidate: Murthy 2015's measured uptake for wheat puri (gujarati.mjs puri:
//   6.5 / 7.9 / 14.5 % of the eaten weight), likely low for a rajgira dough.
// - Ghughra (sweet): as sweets-1.mjs says, only one ready-to-eat label (Haldiram's 8904508701402, 31 g) sits above the
//   fat its dough and filling carry before frying (about 27 g per 100 g), and its 0.8× light level falls below that.
// - Churma na ladoo: the home recipes deep-fry the dough fists and no label or uptake study exists. Candidate: build
//   the no-fry version instead, from J Cooking Odyssey's microwave churma ladoo
//   (https://www.jcookingodyssey.com/churma-ladoo-no-frying/) and Archana's Kitchen's baked one
//   (https://www.archanaskitchen.com/recipe/churma-ladoo-recipe-traditional-rajasthani-gujarati-sweet-ladoo-with-wheat-jaggery-ghee).
// - Undhiyu: its fried methi muthiya have no fat figure (above).

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

export const DISHES = [
  {
    id: 'sev-usal',
    name: 'Sev usal',
    aliases: [
      'sev usaal', 'sev ussal', 'sev usad', 'sev usar', 'vadodara sev usal', 'baroda sev usal', 'sev usal curry',
      'સેવ ઉસળ', 'સેવ ઉસલ', 'सेव उसल', 'सेव उसळ',
    ],
    group: 'Breakfast and street snacks',
    processing: 'processed', // topped with sev
    refined_carbs: false,
    // Per 1 cup dried peas in both recipes, so no scaling: Pep Kitchen's dried green peas (A) and Slurrp's dried white
    // peas (B), both counted as USDA split peas (white_peas, 196 g a cup, dry grams). Onion: 3 small (A, 70 g each)
    // and 2 (B, counted as medium, 110 g); tomato: 2 (A) and 3 (B), USDA medium 123 g. Garlic: 1 tbsp paste, which A
    // puts at 7–8 big cloves (7.5 × 3 g), and 3–4 cloves (B, 3.5 × 3 g). Ginger: half of A's 1 tsp ginger-chilli
    // paste (1 g) and 1 piece (B, taken as 6 g, assumed). Green chilli: the other half of A's paste (1.55 g) and 2 (B,
    // 4 g each). Mustard seed 1 tsp in both. Cumin: half of A's 2 tsp dhana jeeru (2.1 g) and B's 1 tsp cumin seed plus
    // 1 tsp ground cumin (4.2 g). Coriander powder: the other half of A's dhana jeeru and B's 1 tsp. Turmeric ½ tsp in
    // both. Chilli powder 2 tsp (A) and 1 tsp (B). A alone stirs in 1 tbsp lemon juice and ¼ cup chopped coriander
    // (USDA 4 g), each at half. Sev: 2 tbsp a bowl for 4 bowls (A, ½ cup) and 1 cup (B), at 55 g a cup as in
    // nasto.mjs. Salt: both say "to taste", so 16.7 g, about 1% of the cooked weight (salt assumed). Left out: A's
    // garam masala; A's tari (a garlic-chilli oil spooned on at the table) and the two chutneys, which are condiments;
    // B's chopped onion and tomato garnish.
    batch: [
      ['white_peas', 196], ['onion', 215], ['tomato', 307.5], ['garlic', 16.5], ['ginger', 3.5], ['green_chilli', 4.78],
      ['mustard_seed', 2], ['cumin', 3.15], ['coriander_powder', 1.8], ['turmeric', 1.5], ['chilli_powder', 2.7],
      ['lemon_juice', 7.63], ['coriander_leaves', 2], ['sev', 41.25], ['salt', 16.7],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // The vaghar: 3 tbsp (A, 40.8 g) and 2 tbsp (B, 27.2 g), mean 34.0 g; no kind named, so groundnut oil. Heavy is
    // ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 34.0, heavy_factor: 2 },
    yield: {
      base_g: 1675.9,
      water_g: 1035.5,
      how: 'The usal and the sev are counted apart. Usal: everything in it but the sev (780.8 g, the peas as dry weight), plus the water: 2½ + 3 cups (A, 1320 g) and the 151 g the peas take up in A’s 8-hour soak (77% of 196 g: Pathan et al. 2023, Sci Rep, doi:10.1038/s41598-023-33802-y, measured for chickpeas, assumed for peas), and 2–3 cups (B, no soak, 600 g); mean 1035.5 g. Less 10% as eaten, the FSANZ AUSNUT weight-change factor for dishes where mature legumes are the major ingredient, boiled or pressure cooked, as for ragda pattice: 1634.6 g. The sev goes on at the table and keeps its weight: 41.25 g.',
    },
    servings: [
      katori(205, 'about 1.03 g/ml (assumed: peas in a thin gravy, as the dal; the sev on top is a small share)'),
      { unit: 'bowl', label: '1 bowl (a quarter of the pot)', share: 1 / 4, source: 'Pep Kitchen: serves 4 from 1 cup dried peas' },
    ],
    estimated: 'Whole dried peas are counted as USDA split peas, and the soak water is from a chickpea study. Pav, the chutneys and the garlic tari are not counted: log them on their own.',
    sources: [
      { cite: 'Pep Kitchen (Swapna), Sev usal', url: 'https://pepkitchen.com/recipe/sev-usal-spiced-dried-peas-curry-gujarat-street-food/' },
      { cite: 'Slurrp (Suprita Mitter), Gujarati sev usal', url: 'https://www.slurrp.com/web-stories/quick-and-easy-recipe-to-make-gujarati-sev-usal/' },
      { cite: 'Pathan et al., Scientific Reports 2023, doi:10.1038/s41598-023-33802-y (untreated chickpeas gain 75.65–77.75% in a 9 h soak, Table 1)' },
      { cite: 'FSANZ AUSNUT weight-change factors: dishes where mature legumes are the major ingredient, boiled or pressure cooked, −10%' },
    ],
  },

  {
    id: 'sev-khamani',
    name: 'Sev khamani',
    aliases: [
      'sev khamni', 'sev khamani chaat', 'khamani', 'khamni', 'amiri khaman', 'amiri khamani', 'surti sev khamani',
      'vati dal ni khamani', 'chana dal khamani', 'સેવ ખમણી', 'ખમણી', 'અમીરી ખમણ', 'सेव खमणी', 'सेव खमनी', 'अमीरी खमण',
    ],
    group: 'Breakfast and street snacks',
    processing: 'processed', // topped with sev
    refined_carbs: false,
    // Built from raw chana dal, not from @vatidal-khaman: both recipes steam a plain, untempered cake and crumble it
    // into the khamani's own tempering, so that dish's vaghar would be counted twice.
    // Per 2 cups chana dal, Pep Kitchen's batch (A, counted as USDA raw chickpeas, 200 g a cup: 400 g); Zayka Ka
    // Tadka's guest recipe (B, 1 cup) is scaled ×2. Green chilli: 6 in the batter, 3 chopped and ½ tbsp paste in the
    // tempering (A, 40.65 g at 4 g each and 3.1 g a tsp) and 3–4 in the batter (B, 3.5, ×2 = 28 g; its chutney's are
    // not counted). Ginger: 1 inch (A, 6 g, assumed as in other files) plus half of A's 1½ tbsp ginger-garlic paste
    // (4.5 g), and 1 small piece (B, taken as 6 g, assumed; ×2 = 12 g). Garlic: 5 cloves plus the other half of the
    // paste (A, 21.3 g), at half. Turmeric ½ tsp (A) and a pinch (B, 0.4 g, ×2). Raising agent: 3 tsp fruit salt (A,
    // 4.5 g soda) and a pinch of soda (B, ×2). Mustard seed 3 tsp (A) and 1 tsp (B, ×2); sesame 1 tbsp (A, 9 g) and
    // 1 tsp (B, ×2). Sugar 8 tsp (A, 33.6 g) and 3 tbsp (B, 37.8 g, ×2). Lemon juice 2 tbsp (A) and 3 tbsp (B, ×2).
    // A alone mixes in 4 tbsp chopped coriander (USDA ¼ cup = 4 g); B alone grinds ½ cup curd into the batter (245 g a
    // cup) and adds 3 tbsp chopped cashews and raisins (taken as half each: cashews 8.6 g and raisins 9.06 g a tbsp,
    // USDA), each at half. Sev: 4 tbsp (A, 55 g a cup as in nasto.mjs); B says "as required", so A's. Salt: both say
    // "to taste", so 13 g, about 1% of the cooked weight (salt assumed). Left out: the coconut and pomegranate garnish
    // (A), the onion and pomegranate garnish and green chutney (B).
    batch: [
      ['chickpeas_raw', 400], ['green_chilli', 34.33], ['ginger', 11.25], ['garlic', 10.65], ['turmeric', 1.15],
      ['baking_soda', 2.65], ['mustard_seed', 5], ['sesame', 7.5], ['sugar', 54.6], ['lemon_juice', 61],
      ['coriander_leaves', 2], ['yogurt', 122.5], ['cashews', 12.9], ['raisins', 13.6], ['sev', 13.75], ['salt', 13],
    ],
    cook: { legume: 'legume_boiled', dairy: 'milk_heated', veg: 'veg_boiled' },
    // The tempering is the oil level: ½ cup (A, 108.8 g) and 3 tbsp (B, 40.8 g, ×2 = 81.6 g), mean 95.2 g; no kind
    // named, so groundnut oil. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 95.2, heavy_factor: 2 },
    yield: {
      water_g: 447.7,
      loss_pct: 0,
      how: 'Everything plus the water: 4 tsp in the batter and ½ cup in the tempering (A, 139.7 g; B says "as required", so A’s), and the 308 g the dal takes up in soaking (77% of 400 g, Pathan et al. 2023, whole chickpeas soaked 9 h; split dal assumed alike). Steamed batter keeps its weight (FSANZ steamed cake-type desserts +1%), and the crumbled cake soaks up the tempering water, as for khaman (assumed: nothing boils off).',
    },
    servings: [
      { unit: 'plate', label: '1 small plate', share: 1 / 10, source: 'Pep Kitchen: serves 10 from 2 cups chana dal' },
      { unit: 'plate', label: '1 large plate', share: 1 / 4, source: 'Zayka Ka Tadka: serves 2 from 1 cup chana dal' },
    ],
    estimated: 'The water the dal takes up in soaking comes from a whole-chickpea study, and nothing is taken to boil off the tempering.',
    sources: [
      { cite: 'Pep Kitchen (Swapna), Sev khamani', url: 'https://pepkitchen.com/recipe/sev-khamani/' },
      { cite: 'Zayka Ka Tadka (guest recipe), Sev khamani', url: 'https://www.zaykakatadka.com/recipe/sev-khamani/' },
      { cite: 'Pathan et al., Scientific Reports 2023, doi:10.1038/s41598-023-33802-y (untreated chickpeas gain 75.65–77.75% in a 9 h soak, Table 1)' },
      { cite: 'FSANZ AUSNUT weight-change factors: cake-type desserts and puddings, steamed, +1%' },
    ],
  },

  {
    id: 'shakkarpara',
    name: 'Shakkarpara (sweet)',
    aliases: [
      'shakkarpara', 'shakkar para', 'shakkarpare', 'shakkar pare', 'shakarpara', 'shakarpare', 'shakar para',
      'sakarpara', 'sakkarpara', 'sweet shakarpara', 'meetha shakarpara', 'shankarpali', 'shankarpale', 'sweet shankarpali',
      'શક્કરપારા', 'શકરપારા', 'शक्करपारा', 'शक्करपारे', 'शकरपारे', 'शंकरपाळी', 'शंकरपाली', 'khurma', 'khurmi'],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true, // maida and sugar
    // Per 270 g maida, Cook with Manali's batch (A, which weighs its flour, sugar and water); Hebbar's Kitchen (B: 2
    // cups, USDA 125 g a cup, 250 g) is scaled ×1.08. Sugar 100 g (A, weighed) and ½ cup (B, 100 g, ×1.08 = 108 g),
    // dissolved in the kneading water (A) or ground into the flour (B). Ghee rubbed into the flour (part of the
    // dough): 4 tbsp (A, 51.2 g) and ¼ cup (B, 51.2 g, ×1.08 = 55.3 g). Salt a pinch (A, 0.4 g) and ½ tsp (B, 3 g,
    // ×1.08 = 3.24 g). B alone adds 2 tbsp semolina (USDA 167 g a cup, 20.9 g, ×1.08), at half.
    batch: [['maida', 270], ['sugar', 104], ['semolina', 11.3], ['ghee_in_dough', 53.25], ['salt', 1.82]],
    cook: { bread: 'flour_sauteed' },
    // Deep-fried: total fat as eaten, from Open Food Facts labels of packaged sweet shakkarpara, g per 100 g: "Sweet
    // sakarpara" 22 (0051179274747), "Shakkar para" 28 (8906005508249) and Cofresh Sweet Sakar Para 41
    // (5026489465364). Normal is the mean, 30.33; light the lowest, heavy the highest. Left out: "Sweet shakkar Para"
    // at 8.93 (0718122210992), below the fat the dough already carries before frying (about 13%). Namak para, the
    // salted snack, is a different dough and is not used.
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 22, normal: 30.33, heavy: 41 } },
    yield: {
      water_g: 80, moisture_pct: 3.6,
      how: 'Fried shakkarpara are taken to be 3.6% water, as USDA’s analysed plain shortbread (FDC 174967), the nearest food of flour, fat and sugar cooked dry; they keep for weeks in a tin. The kneading water, ⅓ cup (A, 80 ml; B says "for kneading", so A’s), fries off.',
    },
    servings: [
      { unit: 'serving', label: '1 snack serving (28 g)', g: 28, source: 'Cofresh Sweet Sakar Para label (Open Food Facts 5026489465364): serving 28 g' },
      { unit: 'cup', label: '1 cup', share: 1 / 3, source: 'Cook with Manali: 3 cups from 270 g maida' },
    ],
    estimated: 'The fat comes from three packaged shakkarpara labels, which differ a lot (22 to 41 g per 100 g); home frying may sit anywhere in that range.',
    sources: [
      { cite: 'Cook with Manali, Shakarpara', url: 'https://www.cookwithmanali.com/shakarpara-recipe/' },
      { cite: "Hebbar's Kitchen, Sweet shankarpali (shakarpara)", url: 'https://hebbarskitchen.com/sweet-shankarpali-recipe-shakarpara/' },
      { cite: 'Open Food Facts labels, sweet shakkarpara total fat: 0051179274747, 8906005508249, 5026489465364 (Cofresh)', url: 'https://world.openfoodfacts.org/product/5026489465364' },
      { cite: 'USDA SR Legacy 174967, Cookies, shortbread, commercial, plain: 3.6 g water per 100 g (the moisture)' },
    ],
  },

  {
    id: 'farali-pattice',
    name: 'Farali pattice',
    aliases: [
      'farali patties', 'farali pattis', 'farali petis', 'farali pettis', 'farali pettice', 'farari pattice',
      'farari pattis', 'faradi pattice', 'upvas pattice', 'upvas patties', 'farali aloo pattice',
      'ફરાળી પેટીસ', 'ફરાળી પેટિસ', 'फराली पैटीस', 'फराली पेटिस',
    ],
    group: 'Farali',
    processing: 'processed',
    refined_carbs: false, // arrowroot and sugar are about two fifths of the carbohydrate; potato is the rest
    // Shallow-fried on a tawa (A) or in an appe pan (B), so a cooked dish. Per 350 g potatoes as bought, Veg Recipes of
    // India's batch (A); Cooking Carnival (B) uses 4 medium potatoes (125 g each, as Indian Healthy Recipes weighs
    // them; size assumed) and 1 small (USDA small, 92 g; size assumed), 592 g, so B is scaled ×0.5912. Both boil the
    // potatoes and peel them: the peeled flesh is 0.80 of the as-bought weight (Bognár 2002, potato boiled in its peel,
    // edible part), 280 g. Arrowroot flour in the dough: 3 tbsp (A, USDA 128 g a cup, 24 g) and 1 cup (B, 128 g,
    // ×0.5912 = 75.7 g); the arrowroot both roll the pattice in before frying is unmeasured and left out (A marks it
    // optional). Filling: grated coconut ¼ cup packed (A) and 2 cups (B), at USDA's 80 g a cup shredded (packing
    // assumed); cashews 3 tbsp (A) and 1 tbsp, half of B's 2 tbsp cashews and raisins (8.6 g a tbsp); raisins 2 tbsp
    // (A) and 1 tbsp (B), at 145 g a cup; sugar ½ tsp (A) and 3 tbsp (B); lemon juice 1 tsp (A) and 3 tbsp (B). A
    // alone adds 3 tbsp roasted peanuts (USDA dry-roasted, 146 g a cup) and 2–2½ tbsp chopped coriander (2.25 tbsp,
    // USDA ¼ cup = 4 g), each at half; B's peanuts are in its curd chutney, not counted. Green chilli: ½ tsp paste (A,
    // in the filling) and half of B's 1 tbsp ginger-chilli paste (in the dough), and B's ginger at half; all counted
    // with the filling (a few grams either way). Salt: both say "to taste", so 3.7 g, about 1% of the cooked weight
    // (salt assumed). Left out: B's garam masala (optional) and its curd chutney (a side).
    batch: [
      ['potato', 280, 'potato_boiled_browned'], ['arrowroot_flour', 49.84], ['salt', 3.7], ['coconut_fresh', 57.3],
      ['peanuts_roasted', 13.69], ['cashews', 15.44], ['raisins', 11.74], ['sugar', 12.23], ['lemon_juice', 16.07],
      ['coriander_leaves', 1.13], ['green_chilli', 2.15], ['ginger', 0.89],
    ],
    cook: { flour: 'flour_sauteed', veg: 'veg_fried' },
    // The frying oil: 3 tbsp peanut oil (A, 40.8 g). B oils the appe pan without an amount, so it takes A's and normal
    // rests on one recipe. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 40.8, heavy_factor: 2 },
    yield: {
      base_g: 330.0,
      water_g: 0,
      how: 'The potato shell and the filling are counted apart. Shell: the boiled, peeled potato, arrowroot and salt (333.5 g) keep 72%, Bognár 2002’s yield for fried potatoes (Rösti) made from boiled potato, pan-fried, which includes the fat taken up, as for ragda pattice: 240.1 g as eaten, less the 40.8 g of oil: 199.3 g. The filling (130.6 g) is sealed inside and is taken to keep its weight (assumed). That puts the pattice at about 40% water as eaten, a little drier than USDA’s analysed home-prepared potato pancakes (47.8%, FDC 170092), as the dry filling would make it.',
    },
    servings: [
      { unit: 'serving', label: '1 serving', share: 1 / 4, source: 'Veg Recipes of India: 4 servings from 350 g potatoes' },
    ],
    estimated: 'This is the pan-fried home version; deep-fried farali pattice (no published fat figure) would carry more fat. The potato shell’s weight change is Bognár’s for rösti, the filling is taken to lose nothing, and normal oil rests on one recipe (B gives no amount).',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Farali pattice', url: 'https://www.vegrecipesofindia.com/farali-pattice-recipe/' },
      { cite: 'Cooking Carnival, Farali pattice', url: 'https://www.cookingcarnival.com/farali-pattice/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): potato boiled in its peel, edible part 0.80; fried potatoes (Rösti) from boiled potato, pan-fried, 0.72' },
      { cite: 'USDA SR Legacy 170684, Arrowroot flour (the farali binder; 128 g a cup)' },
    ],
  },

  {
    id: 'ghari',
    name: 'Ghari',
    aliases: [
      'surti ghari', 'surati ghari', 'ghari mithai', 'surti ghari mithai', 'ghaari', 'surti ghaari', 'kesar ghari',
      'badam pista ghari', 'mawa ghari', 'સુરતી ઘારી', 'ઘારી', 'सूरती घारी', 'सुरती घारी', 'घारी',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true, // sugar and maida carry most of the carbohydrate
    // Per 250 g khoya, Nisha Madhulika's batch (A, which weighs it). My Vegetarian Roots (B) makes its mawa from 2 cups
    // milk powder (USDA whole milk powder 128 g a cup, 256 g); it is scaled by milk solids, as penda is: A's khoya
    // 157.75 g (63.1% solids, see khoya_from_milk in sweets-2.mjs) against B's powder 249.6 g (97.5%), ×0.632. Khoya
    // (A) and milk powder (B) each count at half, and so does B's milk (½ cup in the filling and ¾ cup in the dough,
    // 305 g, ×0.632). Dough: maida 150 g (A, weighed) and 1 cup (B, 125 g, ×0.632); ghee rubbed in, 1 tbsp (A) and ¼
    // cup (B, 51.2 g, ×0.632 = 32.4 g). Filling: besan 20 g (A) and ¼ cup coarse ladoo besan (B, USDA 92 g a cup,
    // ×0.632); ghee 1 tbsp (A) and 4 tbsp (B, ×0.632 = 32.4 g); almonds 30 g ground (A) and ¼ cup chopped (B, taken at
    // USDA's whole-almond 143 g a cup, assumed; ×0.632); pistachios 30 g ground (A) and ¼ cup chopped (B, 123 g a cup,
    // ×0.632); cardamom ½ tsp (A) and 1 tsp (B, ×0.632). Sugar, powdered (USDA 120 g a cup unsifted): "a little less
    // than 1 cup" in the filling (A, taken as ⅞ cup, 105 g, assumed) and ½ cup grainy powdered sugar (B, 60 g,
    // ×0.632 = 37.9 g); A alone coats the fried ghari in ½ cup more (60 g), at half. Left out: saffron (20–25
    // threads, A; a pinch, B), A's ¼ cup dough water (it fries off) and the 4 tbsp ghee A mixes into the coating sugar,
    // which the fat figure below covers.
    batch: [
      ['khoya_from_milk', 125], ['milk_powder', 80.9], ['milk', 96.4], ['maida', 114.5], ['besan', 17.27],
      ['almonds', 26.3], ['pistachios', 24.72], ['cardamom', 1.13], ['sugar', 101.46], ['ghee_in_dough', 45.16],
    ],
    cook: { dairy: 'milk_heated', bread: 'flour_sauteed', flour: 'flour_sauteed' },
    rf: { khoya_from_milk: 'milk_1h' },
    // Deep-fried in ghee (both recipes): total fat as eaten from the one label found for ready-to-eat ghari, Krishbhog
    // Ghari, 42 g per 100 g (Open Food Facts 8906094320548; its ingredients are mawa, sugar, ghee, besan, almond,
    // pistachio, cardamom, saffron and maida, the same sweet). With one figure, light is 0.8× and heavy 1.25×
    // (assumed). The dough and filling carry about 24 g fat per 100 g before frying, below light.
    fat: { type: 'ghee', total_fat_pct: { light: 33.6, normal: 42, heavy: 52.5 } },
    yield: {
      water_g: 30, moisture_pct: 7.99,
      how: 'Taken to be 7.99% water, as USDA’s analysed vanilla fudge with nuts (FDC 167580), judged the closest food: milk solids, sugar and nuts cooked until they set, as adadiya pak takes it. Assumed: USDA has analysed no ghari. The Krishbhog label’s water by difference is 5–12%, depending on whether its carbohydrate includes the fibre, which brackets this. The water that goes in is A’s ¼ cup of dough water at half; the milk is in the batch.',
    },
    servings: [
      { unit: 'piece', label: '1 ghari', g: 86, source: 'My Vegetarian Roots: 10 ghari from a batch that comes to about 860 g at this fat and moisture (644 g of solids, 215 g of them fat), so about 86 g each' },
    ],
    estimated: 'The fat comes from a single packaged ghari label, so the light and heavy levels are assumed. The khoya is built from milk, and the moisture is a nut fudge’s, not measured on ghari.',
    sources: [
      { cite: 'Nisha Madhulika, Surti ghari mithai', url: 'https://nishamadhulika.com/en/2026-how_to_make_surti_ghari_mithai.html' },
      { cite: 'My Vegetarian Roots (Hetal Desai), Surati ghari', url: 'https://myvegetarianroots.com/surati-ghari/' },
      { cite: 'Open Food Facts label, Krishbhog Ghari: total fat 42 g per 100 g (8906094320548)', url: 'https://world.openfoodfacts.org/product/8906094320548' },
      { cite: 'USDA SR Legacy 167580, Candies, fudge, vanilla with nuts: 7.99 g water per 100 g (the moisture)' },
    ],
  },
];
