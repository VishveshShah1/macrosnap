// Tier 4, everything else: breads (Malabar parotta, pav, thalipeeth, Maharashtrian puran poli) and one Maharashtrian
// sweet (ukadiche modak). Read by scripts/build-indian-dishes.mjs (check with
// --only scripts/indian-food/tier4/breads-t4.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (atta 120 g a cup; oil 4.5 g a teaspoon and 13.6 g a tablespoon; ghee 4.3 g and 12.8 g; sugar 4.2 g and salt
// 6 g a teaspoon; turmeric 3.0 g a teaspoon; jaggery loosely filled 145 g a cup; a pinch 0.4 g; a medium onion 110 g;
// an Indian green chilli about 4 g; cups of 240 ml unless the page states its own cup). Other USDA measures used:
// all-purpose flour (maida) 125 g a cup; rice flour 158 g a cup (9.9 g a tablespoon); millet flour 119 g, sorghum
// flour 121 g and chickpea flour 92 g a cup; coriander seed 5 g a tablespoon; chopped onion 160 g a cup; coriander
// leaves 1 g a tablespoon and 4 g a quarter cup; cardamom 2.0 g, nutmeg 2.2 g, fennel seed 2.0 g, dry ginger 1.8 g and
// poppy seed 2.8 g a teaspoon; baking powder 4.6 g a teaspoon; water 14.8 g a tablespoon. "Oil" with no kind is refined
// sunflower oil (RECIPE-SPEC, tier 4; assumed), and so is oil kneaded into or spread through a dough
// (`oil_in_dough_sunflower`), except in thalipeeth, whose recipes' oil is groundnut (`oil_in_dough`). Flour dusted on while rolling is left out: most of it falls off, and no recipe weighs
// it. Water is never an ingredient: it only changes the cooked weight (`yield`).
//
// The fat level is the cooking fat: the oil or ghee on the tawa. Oil or ghee kneaded into a dough, spread between a
// parotta's layers or stirred into a sweet filling stays in the bread (base). Ghee or butter put on a finished bread or
// a modak at the table is the add-on (`ghee-on-top`, `butter-on-top`), logged on its own.

const PARATHA_MOISTURE = 'USDA SR Legacy 174076 Bread, paratha, whole wheat, commercially prepared, frozen: water 33.5 g per 100 g (the moisture)';

export const DISHES = [
  {
    id: 'malabar-parotta',
    name: 'Malabar parotta',
    aliases: [
      'porotta', 'parotta', 'kerala parotta', 'kerala porotta', 'malabar porotta', 'malabar paratha', 'kerala paratha',
      'barotta', 'parota', 'layered parotta', 'maida parotta', 'south indian parotta', 'പൊറോട്ട', 'பரோட்டா',
      'मालाबार पराठा', 'केरल पराठा', 'केरला परोटा',
    ],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: true, // maida
    // Per 250 g maida, Veg Recipes of India's batch (A, which weighs its 2 cups at 250 g). Kannamma Cooks (B) uses 1 cup
    // of its own 250 ml (USDA all-purpose flour 125 g per 240 ml, so 130.2 g), scaled ×1.920; its page states the 250 ml
    // only for the flour, and the same cup is assumed for its oil and water. Both doughs are maida,
    // water, sugar and salt, rested, oiled, stretched thin and coiled into layers. Sugar: 2 tsp (A, 8.4 g) and ½ tsp (B,
    // 2.1 g, 4.03 g scaled); the mean, 6.22 g. Salt: ½ tsp in both (3 g; B 5.76 g scaled); the mean, 4.38 g. B alone, at
    // half: ¼ tsp baking powder (optional, 1.15 g, 2.21 g scaled). Oil that stays in the bread (layers and dough): A coats
    // its dough balls in 3 tbsp (40.8 g) before stretching them; B kneads in 1½ tsp (6.75 g) and lists ¼ cup of its
    // 250 ml cup (57.48 g) for both rolling and the tawa. Its tawa oil is measured (1 tsp a parotta, 5–6 parottas, the
    // middle 24.75 g), so the rest of the ¼ cup, 32.73 g, is taken as the oil brushed between the stacked discs
    // (assumed: B does not split it). B's oil in the bread is then 39.48 g, 75.81 g scaled; the mean with A, 58.3 g.
    // Both say oil (B: sunflower), so sunflower oil.
    batch: [['maida', 250], ['sugar', 6.22], ['salt', 4.38], ['baking_powder', 1.1], ['oil_in_dough_sunflower', 58.3]],
    cook: { bread: 'flour_baked' },
    // The oil on the tawa: 2½–3 tbsp for A's 8 parottas (the middle, 37.4 g; its method spreads ½ tsp on each side of
    // each, 36 g) and 1 tsp for each of B's 5–6 (24.75 g, 47.52 g scaled); the mean, 42.46 g. A also says any oil left
    // over from coating the balls goes on the tawa for the last parottas; that oil is already counted in the bread.
    // Heavy is ×2 (assumed: no published restaurant or hotel figure found).
    fat: { type: 'sunflower_oil', g: 42.46, heavy_factor: 2 },
    yield: {
      moisture_pct: 33.5,
      water_g: 162.2,
      how: 'A cooked parotta is taken to be 33.5% water, as USDA’s analysed paratha (FDC 174076), a layered, commercially made frozen flatbread and the closest analysed bread (no analysis of Malabar parotta was found). Water in: ½ cup + 3 tbsp (A, 164.4 g) and ⅓ of B’s 250 ml cup (83.3 g, 160.0 g scaled; its "few teaspoons more" left out); mean 162.2 g.',
    },
    servings: [
      { unit: 'parotta', label: '1 parotta', share: 1 / 8, source: 'Veg Recipes of India: 8 parottas from 250 g maida' },
      { unit: 'parotta', label: '1 small parotta', share: 23.67 / 250, source: 'Kannamma Cooks: 5–6 parottas from 1 cup (130.2 g) maida, 23.7 g each' },
    ],
    // Against USDA's paratha (174076: 326 kcal, 13.2 g fat per 100 g), this parotta comes out richer, because both
    // recipes spread a lot of oil through the layers as well as on the tawa; that is the recipes, not a unit error.
    estimated: 'The moisture is that of USDA’s analysed whole-wheat paratha, not measured on parotta. How Kannamma Cooks splits its ¼ cup of oil between the layers and the tawa is inferred from its 1 tsp a parotta on the tawa. Both recipes oil the layers generously, so this parotta is richer in fat than USDA’s paratha (13.2 g per 100 g).',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Kerala parotta (Malabar paratha)', url: 'https://www.vegrecipesofindia.com/kerala-paratha-kerala-parotta/' },
      { cite: 'Kannamma Cooks, Parotta (Kerala parotta)', url: 'https://www.kannammacooks.com/parotta-kerala-parotta-easy-parotta-home/' },
      { cite: `${PARATHA_MOISTURE}; also the comparison: 326 kcal and 13.2 g fat per 100 g` },
    ],
  },

  {
    id: 'pav',
    name: 'Pav',
    aliases: [
      'ladi pav', 'ladi pao', 'pao', 'paav', 'pav bread', 'pav buns', 'pav bun', 'bombay pav', 'mumbai pav',
      'bakery pav', 'white pav', 'पाव', 'लादी पाव', 'पाव ब्रेड',
    ],
    group: 'Breads',
    processing: 'processed', // a bought, yeasted bakery bread
    refined_carbs: true, // maida
    // A bought bread, eaten as it comes: USDA's analysed commercial dinner roll (172793), the `pav` key, stands for it
    // (a soft white yeasted roll baked in a batch, as ladi pav is). Butter on top is tier 1's add-on, logged on its own.
    batch: [['pav', 100]],
    fat: null,
    yield: { base_g: 100, how: 'bought, eaten as is' },
    servings: [
      {
        unit: 'pav',
        label: '1 pav',
        g: 42,
        source: 'Open Food Facts 8901063344235, Britannia Bombay Pav label: 1 pav = 42 g (Frontier Bakery pav bhaji buns, 0628242841320, also 1 bun = 42 g)',
      },
    ],
    estimated: 'Counted as USDA’s commercial dinner roll (310 kcal, 6.5 g fat per 100 g). The Indian pav labels read for its size give less fat and a little less energy (Britannia 288–289 kcal and 3.7 g fat, Modern 261 kcal and 3.0 g, Mr Bakewell 300 kcal and 3.3 g per 100 g), so a pav may carry about 3 g less fat per 100 g than this shows.',
    sources: [
      { cite: 'USDA SR Legacy 172793 Rolls, dinner, plain, commercially prepared (the bread)' },
      { cite: 'Open Food Facts 8901063344235, Britannia Bombay Pav: 1 pav = 42 g (the serving)', url: 'https://world.openfoodfacts.org/product/8901063344235' },
      { cite: 'Open Food Facts 0628242841320, Frontier Bakery Pav Bhaji Buns: 1 bun = 42 g (the serving, a check)', url: 'https://world.openfoodfacts.org/product/0628242841320' },
      { cite: 'Open Food Facts 8901063338494 (Britannia Pav), 8904043553085 (Modern Wow Pav) and 8908014814144 (Mr Bakewell Pav): labels per 100 g (the estimated note)', url: 'https://world.openfoodfacts.org/product/8901063338494' },
    ],
  },

  {
    id: 'thalipeeth',
    name: 'Thalipeeth',
    aliases: [
      'thalipith', 'thalipit', 'thalipeet', 'thaalipeeth', 'thalipeeth bread', 'bhajani thalipeeth', 'bhajaniche thalipeeth',
      'bhajnee thalipeeth', 'maharashtrian thalipeeth', 'multigrain thalipeeth', 'kanda thalipeeth', 'onion thalipeeth',
      'maharashtrian multigrain flatbread', 'थालीपीठ', 'भाजणीचे थालीपीठ', 'भाजणी थालीपीठ',
    ],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: false, // whole millets, sorghum and pulses; the white rice is about a sixth of the flour
    // Per 3 cups of bhajani, Sanjeev Kapoor's batch (A); Goya's family recipe (B, Mrs Shashi Matange's) uses 1 cup, so
    // B is scaled ×3. Bhajani is a flour of grains and dals roasted and ground; B gives its own by weight (1 kg bajra,
    // 500 g each of rice, chana dal and jowar, 250 g skinned moong dal, 300 g skinned urad dal and 250 g coriander seed),
    // and A uses bought bhajani, so B's proportions stand for both (the composition rests on one recipe). No recipe
    // weighs a cup of it: 109.1 g a 240 ml cup (both recipes' cups taken as 240 ml) is assumed, worked out from B's proportions and USDA's cup weights of millet
    // flour (119 g), rice flour (158 g), sorghum flour (121 g), chickpea flour (92 g, standing in for all three dal
    // flours) and coriander seed (80 g, from 5 g a tablespoon). So 327.4 g of bhajani, split by B's proportions; the
    // grains and dals are weighed raw (moong and urad as USDA's whole raw beans, chana dal as raw chickpeas). Onion: 1
    // medium (A, 110 g) and ½ cup chopped (B, 80 g, 240 g scaled); the mean, 175 g. Green chillies: B alone, 2–3 (the
    // middle, 10 g, 30 g scaled), at half. Coriander leaves: 2 tbsp (A, 2 g); B adds some unmeasured, so it counts at
    // half of A's, 1 g. Turmeric: A alone, ½ tsp, at half. Salt: ½ tsp per cup (B, 9 g scaled); A's is "to taste", so it
    // takes B's. Oil kneaded in: A alone, 2 tsp of its 7 tbsp (9 g), at half, part of the base.
    batch: [
      ['bajra_flour', 99.21], ['rice', 49.61], ['chickpeas_raw', 49.61], ['jowar_flour', 49.61], ['moong_raw', 24.8],
      ['urad_raw', 29.76], ['coriander_powder', 24.8], ['onion', 175], ['green_chilli', 15], ['coriander_leaves', 1],
      ['turmeric', 0.75], ['salt', 9], ['oil_in_dough', 4.5],
    ],
    cook: { bread: 'flour_baked', grain: 'flour_baked', legume: 'legume_fried', veg: 'veg_stirfry' },
    // Oil on the tawa: A lists 7 tbsp (95.2 g) and kneads 2 tsp of it into the dough, so 86.2 g goes on the tawa for its
    // 8 thalipeeth (all of it taken as used). B drizzles peanut oil around each one unmeasured, so it takes A's amount (RECIPE-SPEC: a recipe that
    // gives no amount of fat takes the other's): normal rests on A alone. B names peanut oil and A says only oil, so
    // groundnut oil (the dough oil follows it). For scale, Nisha Madhulika's potato and cauliflower thalipeeth puts 3–4
    // tbsp on the tawa per cup of bhajani, more than A's 28.7 g. Heavy is ×2 (assumed: no published restaurant figure
    // found).
    fat: { type: 'groundnut_oil', g: 86.2, heavy_factor: 2 },
    yield: {
      moisture_pct: 33.5,
      water_g: 240,
      how: 'A cooked thalipeeth is taken to be 33.5% water, as USDA’s analysed whole-wheat paratha (FDC 174076), the closest bread, as for tier 1’s dhebra (a millet flatbread cooked with oil on the tava); no analysed thalipeeth was found. Water in: ⅓ cup per cup of bhajani (B, 240 g scaled); A adds water as needed, so it takes B’s.',
    },
    servings: [
      { unit: 'thalipeeth', label: '1 thalipeeth', share: 1 / 8, source: 'Sanjeev Kapoor: 8 thalipeeth from 3 cups of bhajani' },
      { unit: 'thalipeeth', label: '1 small thalipeeth', share: 1 / 12, source: 'Goya (Mrs Shashi Matange’s recipe): 4 thalipeeth from 1 cup of bhajani' },
    ],
    estimated: 'The bhajani’s make-up comes from one recipe and its weight per cup is worked out, not weighed; the tawa oil rests on one recipe, as the other gives no amount. Bajra is counted as USDA’s millet flour and the skinned moong and urad dal as whole raw beans; the moisture is a paratha’s, not measured on thalipeeth.',
    sources: [
      { cite: 'Sanjeev Kapoor, Bhajnee thalipeeth', url: 'https://sanjeevkapoor.com/recipe/Bhajnee-Thalipeeth.html' },
      { cite: 'Goya, How to make traditional Maharashtrian thalipeeth (Mrs Shashi Matange’s thalipeeth bhajani and thalipeeth)', url: 'https://www.goya.in/blog/how-to-make-traditional-maharashtrian-thalipeeth-recipe-gluten-free-multi-grain' },
      { cite: PARATHA_MOISTURE },
      { cite: 'Nisha Madhulika, Thalipeeth recipe (potato and cauliflower; 3–4 tbsp oil per cup of bhajani on the tawa, a check only)', url: 'https://www.nishamadhulika.com/en/1012-thalipeeth-recipe.html' },
    ],
  },

  {
    id: 'maharashtrian-puran-poli',
    name: 'Maharashtrian puran poli',
    aliases: [
      'chana dal puran poli', 'chana dal puranpoli', 'chana dal pooran poli', 'maharashtrian puranpoli',
      'maharashtrian pooran poli', 'marathi puran poli', 'puran poli maharashtrian style', 'holige', 'bele holige',
      'obbattu', 'bele obbattu', 'bobbatlu', 'bobbattu', 'paruppu poli', 'kadalai paruppu poli', 'ಹೋಳಿಗೆ', 'ಒಬ್ಬಟ್ಟು',
      'బొబ్బట్లు', 'महाराष्ट्रीय पुरणपोळी', 'चणा डाळ पुरणपोळी', 'चना दाल पूरन पोली',
    ],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: false, // the jaggery and maida are about two fifths of the carbohydrate; the rest is atta and dal
    // Per 200 g dry chana dal: Indian Healthy Recipes (A) weighs its 1 cup at 200 g, and Veg Recipes of India (B) uses 1
    // cup (USDA raw chickpeas 200 g a cup), so neither is scaled. Filling: jaggery 150 g (A, weighed) and 1 cup of
    // jaggery powder or grated (B, taken loosely filled, 145 g, which A's own weighing of a grated cup supports); the
    // mean, 147.5 g. Ghee stirred into the filling, part of the base (ghee_in_dough): 1 tbsp (A, 12.8 g) and 2 tsp (B,
    // 8.6 g); the mean, 10.7 g. Cardamom ½ tsp in both. Nutmeg ⅛–¼ tsp (A, optional; the middle, 0.41 g) and ¼ tsp (B,
    // 0.55 g). B alone, at half: 1 tsp fennel powder and ¾–1 tsp dry ginger (the middle, 1.58 g). Dough: 240 g atta
    // and 70 g maida (A, weighed in its notes) and 1½ cups atta (180 g) with ½ cup maida (62.5 g) (B). Oil kneaded in,
    // part of the base: 3 tbsp (A, 40.8 g) and 4 tbsp "oil or ghee" (B, taken as oil, 54.4 g); the mean, 47.6 g. Salt:
    // a pinch (A, 0.4 g) and ½ tsp (B, 3 g). Turmeric ¼ tsp in both (optional, for colour). Left out: A's 2 tbsp flour
    // for dusting. The dal is weighed dry; the build counts it as USDA's boiled chickpeas.
    batch: [
      ['chana_dal', 200], ['jaggery', 147.5], ['ghee_in_dough', 10.7], ['cardamom', 1.0], ['nutmeg', 0.48],
      ['fennel_seed', 1.0], ['dry_ginger', 0.79], ['atta', 210], ['maida', 66.25], ['oil_in_dough_sunflower', 47.6],
      ['salt', 1.7], ['turmeric', 0.75],
    ],
    cook: { bread: 'flour_baked' },
    // The ghee each poli is toasted and spread with on the tawa: 3–4 tbsp for A's batch of 12 (the middle, 44.8 g; its
    // method drizzles about 1 tsp on each side). B spreads ghee on both sides "as required", so it takes A's amount
    // (RECIPE-SPEC: a recipe that gives no amount of fat takes the other's): normal rests on A alone. Ghee poured on at
    // the table is the "Ghee on top" add-on. Heavy is ×2 (assumed: no published festive or sweet-shop figure found).
    fat: { type: 'ghee', g: 44.8, heavy_factor: 2 },
    yield: {
      moisture_pct: 33.5,
      water_g: 180,
      how: 'A cooked puran poli is taken to be 33.5% water, as USDA’s analysed whole-wheat paratha (FDC 174076), the closest bread, as for tier 1’s vedmi. Assumed: the sweet dal filling, cooked down until it holds its shape, is as moist as the dough. Water in, for the check: the dough water, ¾ cup (A, 180 g; B adds water as needed, so it takes A’s); the water the dal boils in is counted in USDA’s boiled chickpeas, and the rest is cooked off or drained.',
    },
    servings: [
      { unit: 'poli', label: '1 puran poli', share: 1 / 12, source: 'Indian Healthy Recipes: 12 puran poli from 200 g chana dal' },
      { unit: 'poli', label: '1 large puran poli', share: 1 / 6, source: 'Veg Recipes of India: 6 large puran poli from 1 cup chana dal' },
    ],
    estimated: 'The ghee on the tawa rests on one recipe (Indian Healthy Recipes, also one of tier 1’s vedmi sources), since the other says only "as required". The moisture is a paratha’s, not measured on puran poli. Chana dal is counted as USDA’s boiled whole chickpeas.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Puran poli (chana dal)', url: 'https://www.indianhealthyrecipes.com/puran-poli-recipe/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Puran poli recipe (which it describes as a Maharashtrian sweet flatbread with a chana dal and jaggery filling)', url: 'https://www.vegrecipesofindia.com/puran-poli-recipe/' },
      { cite: PARATHA_MOISTURE },
    ],
  },

  {
    id: 'ukadiche-modak',
    name: 'Ukadiche modak',
    aliases: [
      'ukdiche modak', 'ukadiche modak steamed', 'ukadi modak', 'ukadiche modaka', 'steamed modak', 'modak',
      'rice flour modak', 'coconut jaggery modak', 'naivedya modak', 'modakam', 'modhagam', 'modaka', 'sweet kozhukattai',
      'modhaga kozhukattai', 'pooranam kozhukattai', 'उकडीचे मोदक', 'उकडीचा मोदक', 'मोदक',
    ],
    group: 'Maharashtrian',
    processing: 'processed', // a sweet
    refined_carbs: true, // white rice flour and jaggery
    // Per 150 g rice flour for the shell: Veg Recipes of India (A) and Indian Healthy Recipes (B) both weigh 1 cup of rice
    // flour at 150 g, so neither is scaled. Filling: fresh grated coconut 100 g (A) and 200 g (B), both weighed; jaggery
    // 200 g (A, weighed) and 125–150 g (B, weighed; the middle, 137.5 g). Cardamom 1 tsp (A) and ½ tsp (B). Nutmeg ¼ tsp
    // (A) and ⅛ tsp (B), both optional but part of the filling. A alone, at half: ½ tsp poppy seeds fried in the
    // filling's ghee (optional) and the 1 tbsp rice flour it lets you stir into the filling to dry it (optional, 9.9 g).
    // Salt in the dough water: ¼ tsp (A) and a pinch (B). Ghee is part of the modak, not a cooking fat (ghee_in_dough):
    // ¼ tsp boiled with the dough water (A, "ghee or oil", taken as ghee) and 1 tsp (B); ½ tsp the filling is cooked in
    // (A) and 1 tsp (B). Means: 2.69 g in the dough and 3.23 g in the filling.
    batch: [
      ['rice_flour', 154.94], ['coconut_fresh', 150], ['jaggery', 168.75], ['cardamom', 1.5], ['nutmeg', 0.41],
      ['poppy_seed', 0.7], ['salt', 0.95], ['ghee_in_dough', 5.91],
    ],
    cook: { flour: 'flour_boiled' },
    // No fat is cooked on: the modak is steamed. The mould, hands and steamer basket are only greased (B's 1 tsp "for
    // greasing", left out), and the ghee both recipes pour over the steamed modak is unmeasured ("a few teaspoons" in A,
    // "a few drops" in B): that is the "Ghee on top" add-on, logged on its own.
    fat: null,
    yield: {
      water_g: 318.5,
      loss_pct: 0,
      how: 'Everything plus the water the rice flour is cooked in: 1½ cups (A, 360 g) and 1 cup plus 2–3 tbsp (B, 240 g + 37 g, 277 g), mean 318.5 g. The steamed dough keeps its weight (FSANZ steamed cake-type desserts +1%, taken as 0, as for idiyappam). What boils off while the dough water heats and while the coconut and jaggery filling cooks down is taken as nothing (assumed), so the modak may be a few percent drier, and denser in energy, than this shows.',
    },
    servings: [
      { unit: 'modak', label: '1 modak', share: 1 / 16, source: 'Veg Recipes of India: 16 modak from 150 g rice flour' },
      { unit: 'modak', label: '1 large modak', share: 1 / 11, source: 'Indian Healthy Recipes: 11 modak from 150 g rice flour' },
    ],
    estimated: 'The weight after cooking assumes no water boils off from the dough or the filling; jaggery is counted as brown sugar (USDA has no jaggery).',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Modak recipe (ukadiche modak)', url: 'https://www.vegrecipesofindia.com/modak-recipe-ukadiche-modak-recipe/' },
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Modak recipe (modakam)', url: 'https://www.indianhealthyrecipes.com/modak-recipe-modakam-recipe/' },
      { cite: 'FSANZ AUSNUT weight-change factors: cake-type desserts and puddings, steamed, from raw ingredients, +1%' },
    ],
  },
];
