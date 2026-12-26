// Tier 1, Gujarati: fried farsan (sev, Bhavnagari gathiya, fafda, chakri, methi na gota and moong dal vada).
// Not built (no honest basis found this round): vanela gathiya (no label with figures, no recipes), gathiya nu shaak
// (one recipe only), kaju gathiya nu shaak (no recipe), bajri na vada (no published fat figure for a fried bajra patty).
// The second pass built gathiya nu shaak and kaju gathiya nu shaak (pass2-shaak.mjs); vanela gathiya and bajri na vada
// still have no fat figure of their own (pass2-farsan-sweets.mjs lists the neighbours' figures on offer).
// Read by scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier1/farsan-fried-1.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (besan 92 g a cup unless the recipe weighs it, oil 13.6 g a tablespoon and 4.5 g a teaspoon, salt 6 g a
// teaspoon, and so on); any other measure names its USDA food. Ajwain has no USDA entry: where a recipe uses more than
// a pinch it is counted as cumin seed (the nearest USDA seed spice, as shaak-dry-2.mjs does). Hing is always left out
// (under 1 g). Papad khar (an alkaline salt) is counted as baking soda, the raising agent the recipes offer in its
// place (assumed).
//
// Fried items take their fat from ready-to-eat labels (USDA branded fdcIds, Open Food Facts barcodes) or lab analyses,
// as the fried food's total fat (`total_fat_pct`): normal is the mean of the figures, light the lowest, heavy the
// highest. Their cooked weight is the finished snack's water share (`moisture_pct`).

export const DISHES = [
  {
    id: 'sev',
    name: 'Sev',
    aliases: [
      'plain besan sev', 'plain sev', 'besan sev', 'sadi sev', 'nylon sev', 'zini sev', 'jhini sev', 'barik sev',
      'besan ki sev', 'gujarati sev', 'સેવ', 'સાદી સેવ', 'ઝીણી સેવ', 'बेसन सेव', 'नमकीन सेव', 'बेसन की सेव',
    ],
    group: 'Farsan, fried',
    processing: 'processed',
    refined_carbs: false,
    // Per 2 cups besan, Herbivore Cucina's batch (A: USDA 92 g a cup, 184 g); Foodviva (B: 2 cups, which Foodviva
    // itself puts at 100 g a cup, 200 g) is scaled ×0.92. Both are besan-only doughs. Oil kneaded in (part of the
    // sev): 3 tbsp (A, 40.8 g) and 1 tsp (B, 4.5 g, ×0.92); the mean, 22.5 g. Turmeric ½ tsp (A) and ⅓ tsp (B); chilli
    // powder 1 tsp (A) and ½ tsp (B). B alone adds ⅓ tsp black pepper (USDA 2.3 g a tsp, optional but part of the
    // dough), at half. Salt: A's 1 tsp; B says only "salt", so A's is used for both. Left out: hing (a pinch in both).
    batch: [
      ['besan', 184], ['oil_in_dough', 22.5], ['turmeric', 1.2], ['chilli_powder', 1.3], ['black_pepper', 0.35],
      ['salt', 6],
    ],
    cook: { flour: 'flour_sauteed' },
    // Deep-fried: total fat as eaten from the two USDA branded labels the central `sev` sub-recipe uses (ingredients.mjs,
    // also inside sev tameta), so the two agree: Haldiram's plain bhujia namkeen, FDC 484246, 40 g per 100 g, and
    // Haldiram's plain bhujia, FDC 904996, 44 g; normal is their mean, 42. Both labels are thin fried gram-flour
    // noodles (mostly moth-bean flour with some besan).
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 40, normal: 42, heavy: 44 } },
    yield: {
      moisture_pct: 1.5,
      how: 'Fried sev is taken to be 1.5% water, the moisture the central sev sub-recipe implies (besan at USDA’s 10.3% water losing about 8% of its weight in the fryer), so this dish and the sev in sev tameta agree. USDA’s fried wheat sesame sticks (SR Legacy 168856) are 2.0%, close by.',
    },
    servings: [
      { unit: 'serving', label: '1 serving', share: 1 / 6, source: 'Foodviva: 6 servings from 2 cups besan' },
      { unit: 'serving', label: '1 snack serving (35 g)', g: 35, source: "USDA branded FDC 484246, Haldiram's plain bhujia: serving 35 g" },
    ],
    sources: [
      { cite: 'Herbivore Cucina, Gujarati sev (fried chickpea noodles)', url: 'https://herbivorecucina.com/gujarati-sev-fried-chickpea-noodles/' },
      { cite: 'Foodviva, Sev recipe', url: 'https://foodviva.com/snacks-recipes/sev-recipe/' },
      { cite: "USDA branded FDC 484246, Haldiram's plain bhujia namkeen: 40 g fat per 100 g", url: 'https://fdc.nal.usda.gov/food-details/484246/nutrients' },
      { cite: "USDA branded FDC 904996, Haldiram's plain bhujia: 44 g fat per 100 g", url: 'https://fdc.nal.usda.gov/food-details/904996/nutrients' },
    ],
  },

  {
    id: 'bhavnagari-gathiya',
    name: 'Bhavnagari gathiya',
    aliases: [
      'bhavnagri gathiya', 'bhavnagari ganthiya', 'bhavnagri ganthiya', 'bhavnagari gathia', 'bhavnagri gathia',
      'bhavnagari ganthia', 'bhavnagari gathiya namkeen', 'ભાવનગરી ગાંઠિયા', 'भावनगरी गाठिया', 'भावनगरी गांठिया',
    ],
    group: 'Farsan, fried',
    processing: 'processed',
    refined_carbs: false,
    // Per 250 g besan, Nisha Madhulika's batch (A), which weighs its besan (2 cups, 250 g) and oil; Hebbar's Kitchen
    // (B: 2 cups, USDA 92 g a cup, 184 g) is scaled ×1.359. The oil whisked into the dough is part of the gathiya:
    // 100 g (A, weighed) and ½ cup (B, USDA 218 g a cup, 109 g, ×1.359 = 148 g); the mean, 124 g. Baking soda ½ tsp in
    // both (USDA 2.3 g). Salt 1½ tsp (A, 9 g) and 1 tsp (B, 6 g, ×1.359). Black pepper 1½ tsp coarsely ground (A) and
    // ½ tsp crushed (B), at USDA's 2.3 g a tsp ground. Ajwain 1 tsp (A) and ½ tsp (B), counted as cumin seed (USDA 2.1 g
    // a tsp). Left out: hing (a pinch in both) and the dough water (¾ cup in A, ½ cup + 2 tbsp in B; it fries off).
    batch: [
      ['besan', 250], ['oil_in_dough', 123.9], ['baking_soda', 2.7], ['salt', 8.6], ['black_pepper', 2.5], ['cumin', 1.8],
    ],
    cook: { flour: 'flour_sauteed' },
    // Deep-fried: total fat as eaten, from Open Food Facts labels of packaged Bhavnagari gathiya, g per 100 g:
    // Namaskaram 46.4 (8904272906157), Gopal 42.2 (8906078722207), Swad 50 (0051179277168), Surati 44 (0068656001154,
    // Surati's company prefix), Garvi Gujarat 47.1 (0723246288215), Haldiram's 45 (8904063213884), and an unbranded
    // pack sold in France 43.9 (7232462233396; its protein and carbohydrate differ from Garvi Gujarat's, so it is a
    // separate label). Normal is the mean of the seven, 45.5; light the lowest, heavy the highest. Left out: an
    // unbranded pack sold in Spain at 34.1 (6146568000008, no brand or ingredient list), which is below the fat the two
    // recipes' doughs already carry before frying (about 38%), and packs named only gathiya, papdi, tikha or nylon
    // gathiya, which are other shapes and doughs.
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 42.18, normal: 45.52, heavy: 50 } },
    yield: {
      moisture_pct: 2.0,
      how: 'Fried gathiya are taken to be 2.0% water, as USDA’s analysed fried wheat sesame sticks (SR Legacy 168856), the closest fried dough stick; packaged gathiya keep for months, so they are as dry as other namkeen.',
    },
    servings: [
      { unit: 'serving', label: '1 snack serving (28 g)', g: 28, source: 'Namaskaram Bhavnagri gathiya label (Open Food Facts 8904272906157): serving 28 g' },
      { unit: 'serving', label: '1 large serving (40 g)', g: 40, source: 'Swad Bhavnagri gathiya label (Open Food Facts 0051179277168): serving 40 g' },
    ],
    sources: [
      { cite: 'Nisha Madhulika, Bhavnagari gathiya', url: 'https://www.nishamadhulika.com/en/1720-bhavnagari_gathiya.html' },
      { cite: "Hebbar's Kitchen, Gathiya (Bhavnagari tikha gathia sev)", url: 'https://hebbarskitchen.com/wprm_print/gathiya-recipe-bhavnagari-tikha-gathia-sev-recipe' },
      { cite: 'Open Food Facts labels, Bhavnagari gathiya total fat: 8904272906157 (Namaskaram), 8906078722207 (Gopal), 0051179277168 (Swad), 0068656001154 (Surati), 0723246288215 (Garvi Gujarat), 8904063213884 (Haldiram’s), 7232462233396', url: 'https://world.openfoodfacts.org/product/8904272906157' },
      { cite: 'USDA SR Legacy 168856, Snacks, sesame sticks, wheat-based, salted: 2.0 g water per 100 g (the moisture)' },
    ],
  },

  {
    id: 'fafda',
    name: 'Fafda',
    aliases: [
      'fafda gathiya', 'fafada', 'phafda', 'fafda namkeen', 'gujarati fafda', 'ફાફડા', 'ફાફડા ગાંઠિયા', 'फाफड़ा', 'फाफडा',
    ],
    group: 'Farsan, fried',
    processing: 'processed',
    refined_carbs: false,
    // Per 250 g besan, Nisha Madhulika's batch (A), which weighs its besan (2 cups, 250 g); Archana's Kitchen (B: 1 cup,
    // USDA 92 g a cup) is scaled ×2.717. Oil rubbed into the dough (part of the fafda): 4–5 tbsp (A, taken as the
    // middle, 61.2 g) and 1 tbsp (B, 13.6 g, ×2.717 = 37.0 g); the mean, 49.1 g. Baking soda ½ tsp (A) and ¼ tsp (B)
    // (USDA 4.6 g a tsp). Ajwain ½ tsp (A) and ¼ tsp (B), counted as cumin seed (USDA 2.1 g a tsp). B alone adds ¼ tsp
    // ground black pepper (USDA 2.3 g a tsp) and A alone "under ¼ tsp" chilli powder (optional, taken as ¼ tsp), each
    // at half. Salt: A's ½ tsp (it says "to taste, ½ tsp"); B says "to taste", so A's is used for both. Left out: the
    // kneading water (it fries off).
    batch: [
      ['besan', 250], ['oil_in_dough', 49.1], ['baking_soda', 2.7], ['cumin', 1.2], ['black_pepper', 0.8],
      ['chilli_powder', 0.2], ['salt', 3],
    ],
    cook: { flour: 'flour_sauteed' },
    // Deep-fried: total fat as eaten, from Open Food Facts labels of packaged fafda, g per 100 g: 43 (8906095373864),
    // 35.7 (00052085) and Surati 40 (0068656001505, Surati's company prefix). Normal is the mean, 39.6; light the
    // lowest, heavy the highest. Left out: Deep's fafda (0011433151023, 32.9), whose pack and label also hold a dry kadhi
    // chutney mix (besan and sugar), so its figure is not the fafda alone. No USDA branded fafda label was found.
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 35.71, normal: 39.57, heavy: 43 } },
    yield: {
      moisture_pct: 2.0,
      how: 'Fafda as sold in packs are taken to be 2.0% water, as USDA’s analysed fried wheat sesame sticks (SR Legacy 168856), the closest fried dough snack. Fafda eaten hot from the fryer hold a little more water (assumed: no analysis found).',
    },
    servings: [
      { unit: 'serving', label: '1 serving', share: 92 / 250 / 6, source: "Archana's Kitchen: 6 servings from 1 cup besan" },
    ],
    sources: [
      { cite: 'Nisha Madhulika, Fafda recipe', url: 'https://www.nishamadhulika.com/535-fafda-recipe.html' },
      { cite: "Archana's Kitchen, Gujarati fafda", url: 'https://www.archanaskitchen.com/recipe/gujarati-fafda-a-delicious-gram-flour-snack' },
      { cite: 'Open Food Facts labels, fafda total fat: 8906095373864, 00052085, 0068656001505 (Surati)', url: 'https://world.openfoodfacts.org/product/0068656001505' },
      { cite: 'USDA SR Legacy 168856, Snacks, sesame sticks, wheat-based, salted: 2.0 g water per 100 g (the moisture)' },
    ],
  },

  {
    id: 'chakri',
    name: 'Chakri',
    aliases: [
      'chakli', 'chakri namkeen', 'rice chakri', 'rice chakli', 'chokha ni chakri', 'chokha na lot ni chakri',
      'gujarati chakri', 'ચકરી', 'ચોખાની ચકરી', 'चकली', 'चकरी',
    ],
    group: 'Farsan, fried',
    processing: 'processed',
    refined_carbs: true, // white rice flour and maida
    // Per 1 kg rice flour, Sanjana Feasts' batch (A), which weighs its flour, sesame and butter; Mayuri's Jikoni (B: 225 g
    // rice flour and 50 g plain flour, both weighed) is scaled ×4.444. Both are Gujarati rice-flour chakri. Butter rubbed
    // into the dough (part of the chakri): 150 g salted (A) and 2 tbsp (B, USDA 14.2 g a tbsp, ×4.444 = 126 g); the
    // mean, 138 g. Sesame 100 g (A) and 1 tbsp (B, 9 g). Ginger 2 tbsp grated (A) and ½ tbsp paste (B), at USDA's 2 g a
    // tsp. Green chilli 2 tbsp minced (A) and ½–1 tbsp paste (B, taken as ¾), at USDA's ½ cup chopped = 75 g. Salt 1½
    // tbsp (A, 27 g) and 1–1½ tsp (B, taken as 1¼). Sugar 3½ tbsp (A) and 1 tbsp (B). Ajwain 1 tsp (A) and ¼ tsp (B),
    // counted as cumin seed. A alone: ½ tsp turmeric and 2 tsp black pepper; B alone: the plain flour (maida), 1 tsp
    // chilli powder, 1 tbsp lemon juice (USDA 244 g a cup) and 2 tbsp chopped coriander (USDA ¼ cup = 4 g); each at half.
    // Left out: A's 1 tsp citric acid (no USDA entry) and optional food colour, and the water (750 ml in A, ⅔–¾ cup in
    // B; it fries off).
    batch: [
      ['rice_flour', 1000], ['maida', 111.1], ['butter_salted', 138.1], ['sesame', 70], ['ginger', 12.7],
      ['green_chilli', 25], ['salt', 30.2], ['sugar', 50.1], ['cumin', 2.2], ['turmeric', 0.75], ['black_pepper', 2.3],
      ['chilli_powder', 4], ['lemon_juice', 33.9], ['coriander_leaves', 4.4],
    ],
    cook: { flour: 'flour_sauteed', bread: 'flour_sauteed', veg: 'veg_fried' },
    // Deep-fried: total fat as eaten, from Open Food Facts labels of packaged chakri, g per 100 g: Surati chakri 26
    // (0068656001338), Surati chakri sticks 28 (0068656002977, Canada) and 26.7 (0068656002663, US; two label versions),
    // Cofresh rice stick chakri 26 (5026489470962; rice flour first), Swad masala chakri 27.3 (0051179276000), Garvi
    // Gujarat Gujarati chakri 29.4 (0723246288284) and Gharana jalapeño chakri 30 (0689076424660). Normal is the mean of
    // the seven, 27.6; light the lowest, heavy the highest. Left out: a second Cofresh entry (5026489483764) with the same
    // fat but mis-keyed protein and salt; an unbranded entry at 14.7 g fat and 294 kcal (0689076785327), too little for
    // a fried dry snack; and wheat-flour chakri (Bikaji, 0906005503938, wheat flour first; Gupta et al. 2016's Delhi
    // "wheat cracker" chakri, 36.8), which are a different dough from these rice-flour recipes.
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 26, normal: 27.63, heavy: 30 } },
    yield: {
      moisture_pct: 2.0,
      how: 'Chakri are taken to be 2.0% water, as USDA’s analysed fried wheat sesame sticks (SR Legacy 168856), the closest fried, extruded dough snack.',
    },
    servings: [
      { unit: 'chakri', label: '1 chakri', share: 1 / 50, source: 'Sanjana Feasts: yield 50 pieces from 1 kg rice flour' },
      { unit: 'serving', label: '1 snack serving (30 g)', g: 30, source: 'Swad masala chakri label (Open Food Facts 0051179276000): 6 pieces, 30 g' },
    ],
    sources: [
      { cite: 'Sanjana Feasts, Perfect chakri', url: 'https://www.sanjanafeasts.co.uk/2022/10/perfect-chakri/' },
      { cite: "Mayuri's Jikoni, Chakri", url: 'https://mayuris-jikoni.com/2014/10/03/437-chakri/' },
      { cite: 'Open Food Facts labels, chakri total fat: 0068656001338 and 0068656002977 and 0068656002663 (Surati), 5026489470962 (Cofresh), 0051179276000 (Swad), 0723246288284 (Garvi Gujarat), 0689076424660 (Gharana)', url: 'https://world.openfoodfacts.org/product/0723246288284' },
      { cite: 'USDA SR Legacy 168856, Snacks, sesame sticks, wheat-based, salted: 2.0 g water per 100 g (the moisture)' },
    ],
  },

  {
    id: 'methi-na-gota',
    name: 'Methi na gota',
    aliases: [
      'dakor na gota', 'dakor gota', 'dakor na gota pakoda', 'methi gota', 'methi na gota pakoda', 'methi na bhajiya',
      'methi na bhajia', 'methi bhajiya', 'methi pakoda', 'methi pakora', 'methi ke pakode', 'fenugreek fritters',
      'મેથીના ગોટા', 'ડાકોરના ગોટા', 'મેથીના ભજીયા', 'मेथी के पकोड़े', 'मेथी पकोड़ा', 'मेथी के गोटे',
    ],
    group: 'Farsan, fried',
    processing: 'processed',
    refined_carbs: false,
    // Per 2 cups besan (USDA 92 g a cup, 184 g), J Cooking Odyssey's batch (A); Mayuri's Jikoni (B, 1½ cups) is scaled
    // ×1.333. Methi leaves 1 cup in both (counted as spinach, USDA 30 g a cup). Green chilli 3 tbsp chopped (A, USDA ½
    // cup = 75 g) and 2–3 chillies (B, taken as 2.5 × 4 g). Black pepper 1 tbsp crushed (A) and ½ tsp (B), at USDA's
    // 6.9 g a tbsp and 2.3 g a tsp. Coriander seed 1 tbsp (A, USDA 5 g) and 1 tsp (B, 1.8 g). Salt 1 tsp (A) and ½ tsp
    // (B). Baking soda ½ tsp (A) and ¼ tsp (B). B alone: ½ cup semolina (USDA 167 g a cup), 2 tsp sugar, ¼ tsp ajwain
    // (as cumin) and 3 tbsp hot oil stirred into the batter (part of the gota, oil_in_dough); A alone: 1 tsp rice flour
    // (optional, USDA 158 g a cup) and 1 tsp lemon juice; each at half. Left out: the batter water (it is in the yield).
    batch: [
      ['besan', 184], ['methi_leaves', 35], ['semolina', 55.7], ['rice_flour', 1.65], ['green_chilli', 20.7],
      ['black_pepper', 4.2], ['coriander_powder', 3.7], ['salt', 5], ['baking_soda', 1.9], ['lemon_juice', 2.5],
      ['sugar', 5.6], ['cumin', 0.35], ['oil_in_dough', 27.2],
    ],
    cook: { flour: 'flour_sauteed', bread: 'flour_sauteed', leafy: 'greens_stirfry', veg: 'veg_fried' },
    // Deep-fried: total fat as eaten, the same figures as every besan-batter fritter here (kanda bhajiya and the other
    // bhajiyas in farsan-fried-2.mjs): Kumar et al. 2019's onion pakoda, 22.33 (machine-made) and 32.33 (market), two
    // separately analysed samples from one paper; normal is their mean, 27.33. The abstract gives bare percentages, so
    // "as eaten" is assumed. Not used: Gupta et al. 2016's "Pakoras" (30.59), which the paper's own table describes as
    // besan-coated bread triangles.
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 22.33, normal: 27.33, heavy: 32.33 } },
    yield: {
      moisture_pct: 36.6,
      how: 'Fried gota are taken to be 36.6% water, as USDA’s analysed fast-food hush puppies (SR Legacy 170301), the closest fried batter ball.',
    },
    servings: [
      { unit: 'gota', label: '1 gota', share: 1 / 20, source: 'J Cooking Odyssey: 20 gota from 2 cups besan' },
      { unit: 'serving', label: '1 serving', share: 0.75 / 4, source: "Mayuri's Jikoni: 4 servings from 1½ cups besan" },
    ],
    estimated: 'The fat rests on one paper’s two onion pakoda samples (basis assumed as eaten), not on gota themselves. Methi leaves are counted as spinach (USDA has no fenugreek leaves).',
    sources: [
      { cite: 'J Cooking Odyssey, Methi na gota', url: 'https://www.jcookingodyssey.com/methi-na-gota/' },
      { cite: "Mayuri's Jikoni, Gujarati thali: methi na gota", url: 'https://mayuris-jikoni.com/2020/09/14/gujarati-thali-methi-na-gota/' },
      { cite: 'Kumar A, Sehrawat R, Saxena DC. J Inst Eng India Ser A 2019;100:593–599 (onion pakoda fat, machine-made 22.33% and market 32.33%; basis not stated in the abstract, taken as eaten)', url: 'https://doi.org/10.1007/s40030-019-00385-9' },
      { cite: 'USDA SR Legacy 170301, Fast foods, hush puppies: 36.6 g water per 100 g (the moisture)' },
    ],
  },

  {
    id: 'dal-vada',
    name: 'Dal vada',
    aliases: [
      'moong dal vada', 'gujarati dal vada', 'dal vada gujarati', 'mag ni dal na vada', 'mag na vada', 'moong vada',
      'chilka moong dal vada', 'mogar dal vada', 'moong dal pakoda', 'moong dal pakora', 'moong dal bhajiya',
      'દાળવડા', 'દાળ વડા', 'મગની દાળના વડા', 'दाल वड़ा', 'दालवड़ा', 'मूंग दाल वड़ा', 'मूंग दाल पकोड़ा',
    ],
    group: 'Farsan, fried',
    processing: 'processed',
    refined_carbs: false,
    // Per 3 cups dry moong dal (USDA raw mung beans 207 g a cup, 621 g), Cooking Carnival's batch (A, split moong with
    // skin); Foodviva (B, 1 cup) is scaled ×3. Both are Gujarati, soaked and coarsely ground. Onion 1 cup finely chopped
    // (A, USDA 160 g) and 1 medium (B, 110 g). Ginger 2 inches (A, taken as 6 g an inch, assumed) and 1 tsp chopped (B,
    // USDA 2 g). Green chilli 5–6 (A, taken as 5.5) and 2 (B), 4 g each. Coriander leaves ¾ cup (A) and 2–4 tbsp (B,
    // taken as 3), at USDA's ¼ cup = 4 g. Cumin seed 2 tsp (A) and 1 tsp (B). B alone adds ⅛ tsp baking soda, at half.
    // Salt: A's 2 tsp; B says "to taste", so A's is used for both. Left out: hing (¼ tsp in A).
    batch: [
      ['moong_raw', 621], ['onion', 245], ['ginger', 9], ['green_chilli', 23], ['coriander_leaves', 10.5], ['cumin', 5.3],
      ['salt', 12], ['baking_soda', 0.9],
    ],
    cook: { legume: 'legume_fried', veg: 'veg_fried' },
    // Deep-fried: total fat as eaten, the same figures as every besan-batter fritter here (kanda bhajiya and the other
    // bhajiyas in farsan-fried-2.mjs): Kumar et al. 2019's onion pakoda, 22.33 (machine-made) and 32.33 (market), two
    // separately analysed samples from one paper; normal is their mean, 27.33. The abstract gives bare percentages, so
    // "as eaten" is assumed. Not used: Gupta et al. 2016's "Pakoras" (30.59), which the paper's own table describes as
    // besan-coated bread triangles.
    // Not used either: USDA FNDDS 58175000 Vada
    // (9.73 g): its fat is not measured but computed from a recipe (generic raw lentils with an assumed 68.2 g oil per
    // 384 g), so it is a modelling assumption rather than an analysis of a fried moong fritter.
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 22.33, normal: 27.33, heavy: 32.33 } },
    yield: {
      moisture_pct: 34.6,
      how: 'Fried dal vada are taken to be 34.6% water, as USDA’s falafel, home-prepared (SR Legacy 172455): soaked, ground pulses fried the same way (Cooking Carnival likens the two).',
    },
    servings: [
      { unit: 'serving', label: '1 serving', share: 1 / 12, source: 'Cooking Carnival: 12 servings from 3 cups moong dal (Foodviva: 4 from 1 cup)' },
    ],
    estimated: 'The fat rests on one paper’s two onion pakoda samples (basis assumed as eaten); none measured moong dal vada itself. Split moong is counted as whole mung beans.',
    sources: [
      { cite: 'Cooking Carnival, Gujarati dal vada', url: 'https://www.cookingcarnival.com/dal-vada/' },
      { cite: 'Foodviva, Moong dal vada (pakoda)', url: 'https://foodviva.com/snacks-recipes/moong-dal-vada-pakoda/' },
      { cite: 'Kumar A, Sehrawat R, Saxena DC. J Inst Eng India Ser A 2019;100:593–599 (onion pakoda fat, machine-made 22.33% and market 32.33%; basis not stated in the abstract, taken as eaten)', url: 'https://doi.org/10.1007/s40030-019-00385-9' },
      { cite: 'USDA SR Legacy 172455, Falafel, home-prepared: 34.6 g water per 100 g (the moisture)' },
    ],
  },
];
