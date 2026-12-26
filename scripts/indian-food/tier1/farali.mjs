// Tier 1, Farali (fasting food). Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier1/farali.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g and ghee 12.8 g a tablespoon, salt 6 g a teaspoon, roasted peanuts 146 g a cup, and so on); any
// other measure names its USDA food. Cups are 240 ml. Rock salt (sendha namak), the fasting salt, is counted as table
// salt by the teaspoon (assumed: it is sold ground fine in India). A "chilli-ginger paste" with no split given is taken
// as half chopped green chilli (USDA ½ cup chopped = 75 g) and half ginger (USDA 2 g a teaspoon) by volume (assumed).
//
// Not built from this group (no published fat figure for the fried food itself; see the group's report): sabudana
// vada and rajgira ni puri. Farali pattice was built in the second pass, in pass2-farsan-sweets.mjs, from two recipes
// that cook it in a pan with a little oil (Veg Recipes of India pan-fries it; Cooking Carnival uses an appe pan).

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

export const DISHES = [
  {
    id: 'sabudana-khichdi',
    name: 'Sabudana khichdi',
    aliases: [
      'sabudana khichadi', 'sabudana ni khichdi', 'sabudana khichri', 'sabudana kichdi', 'sabudane ki khichdi',
      'sago khichdi', 'sago khichadi', 'tapioca khichdi', 'tapioca pearl khichdi', 'farali sabudana khichdi',
      'સાબુદાણાની ખીચડી', 'સાબુદાણા ખીચડી', 'साबूदाना खिचड़ी', 'साबुदाना खिचड़ी',
    ],
    group: 'Farali',
    processing: 'whole',
    refined_carbs: true, // nearly all the carbohydrate is sabudana, a refined tapioca starch
    // Per 300 g dry sabudana, Sanjana Feasts' batch (A), which weighs everything. J Cooking Odyssey (B) measures 2 cups
    // of soaked sabudana; its own soaking note says 1 cup of dry pearls gives almost 2 cups soaked, so 1 cup dry (USDA
    // pearl tapioca 152 g a cup), and B is scaled ×1.974. Potato: A fries 500 g of potatoes, peeled and cubed raw (taken
    // as the weight before peeling, as the pilot's samosa does: USDA's skin share, 38 of a 213 g medium potato, leaves
    // 410.8 g); B uses ¾ cup of boiled, peeled cubes (USDA ½ cup = 78 g, so 117 g; peeled potato keeps all its weight
    // when boiled, Bognár 2002, so 117 g raw), ×1.974 = 230.9 g. The mean, 320.9 g, is entered as each recipe's half
    // with its own cooking: fried (A) and boiled then browned (B). Roasted peanuts: 80 g (A) and ½ cup crushed plus 1
    // tbsp whole (B, 73 + 9.1 g), ×1.974 = 162.1 g; the mean, 121.1 g. Ginger: 1 tbsp minced (A, 6 g) and B's
    // 2 tbsp chilli-ginger paste split as above (6 g ginger, 9.4 g chilli, ×1.974). Green chilli: 3 (A, 12 g). Cumin
    // seed 2 tsp (A) and 1 tsp (B). Coriander leaves 2–3 tbsp (A, taken as 2.5; USDA ¼ cup = 4 g) and 2 tbsp (B). Salt:
    // 1½ tsp (A) and 2 tsp (B) rock salt. A alone soaks the pearls with 50 g yogurt and adds 1 tsp black pepper (USDA
    // 2.3 g a tsp); B alone adds 2 tbsp powdered sugar (USDA 8 g a tbsp unsifted); each counts at half. Lemon juice: B's
    // 1 tbsp (USDA 244 g a cup), ×1.974; A says only "a squeeze", so B's amount is used for both. Left out: curry
    // leaves.
    batch: [
      ['sabudana', 300], ['potato', 205.4, 'potato_fried'], ['potato', 115.5, 'potato_boiled_browned'],
      ['peanuts_roasted', 121.1], ['yogurt', 25], ['ginger', 8.9], ['green_chilli', 15.3], ['cumin', 4.2],
      ['sugar', 15.8], ['lemon_juice', 30.1], ['black_pepper', 1.15], ['coriander_leaves', 3.2], ['salt', 16.3],
    ],
    cook: { grain: 'flour_sauteed', veg: 'veg_stirfry', dairy: 'milk_heated' },
    // Fat: 65 g ghee (A) and 3 tbsp "oil or ghee" (B; weighed as the oil it names first, 40.8 g, ×1.974 = 80.5 g); the
    // mean, 72.8 g. Ghee, A's fat and B's second choice; B's grams are counted as ghee. Heavy is ×2 (assumed: no
    // published restaurant figure found).
    fat: { type: 'ghee', g: 72.8, heavy_factor: 2 },
    yield: {
      water_g: 125,
      loss_pct: 10,
      how: 'Everything plus the soak water: A soaks the pearls in 125 ml of water with the yogurt and drains nothing; B soaks them in water just to cover and gives no amount, so A’s is used for both. Less 10% (assumed): the potatoes fry in the open pan, then everything cooks 15 minutes covered on low heat. Neither Bognár 2002 nor FSANZ gives a weight change for soaked tapioca.',
    },
    servings: [
      katori(132, 'about 0.66 g/ml, judged: USDA cooked rice is 158 g a cup (0.67 g/ml) and boiled potato 156 g a cup (0.66 g/ml), and the soft pearls, potato and peanuts pack about as loosely'),
      { unit: 'plate', label: '1 plate', share: 1 / 4, source: 'Sanjana Feasts: 4 servings from 300 g sabudana' },
      { unit: 'plate', label: '1 small plate', share: 1 / 7.9, source: 'J Cooking Odyssey: 4 servings from about 152 g dry sabudana, so 7.9 per 300 g' },
    ],
    estimated: 'No published weight change exists for soaked sabudana, so the cooked weight rests on one recipe’s measured soak water (125 ml on 300 g, about 40%) and an assumed 10% loss. A first washes the pearls in a sieve until the water runs clear, and the water they keep from that wash isn’t counted, so the numbers per 100 g and per katori are likely high, perhaps by a fifth; the plate servings are shares of the batch and are not affected.',
    sources: [
      { cite: 'Sanjana Feasts, Classic sabudana khichdi', url: 'https://www.sanjanafeasts.co.uk/2022/07/classic-sabudana-khichdi/' },
      { cite: 'J Cooking Odyssey (Hayley Dhanecha), Sabudana khichdi', url: 'https://www.jcookingodyssey.com/wprm_print/sabudana-khichdi' },
      { cite: 'J Cooking Odyssey, Sabudana khichdi post: 1 cup dry sabudana gives almost 2 cups soaked (the conversion)', url: 'https://www.jcookingodyssey.com/sabudana-khichdi-spicy-sago-or-topioca/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): potato without peel boiled, 1.00' },
    ],
  },

  {
    id: 'moraiyo',
    name: 'Moraiyo',
    aliases: [
      'moraiyo khichdi', 'moriyo', 'moriyo khichdi', 'moraiya', 'moriya', 'samo', 'samo khichdi', 'sama khichdi',
      'sama rice', 'sama rice khichdi', 'sama chawal', 'sama ke chawal', 'samak rice', 'samak chawal', 'samvat rice',
      'barnyard millet khichdi', 'farali moraiyo', 'મોરૈયો', 'મોરિયો', 'સામો', 'સામાની ખીચડી', 'सामक चावल', 'समा के चावल',
      'मोरैया', 'millet khichdi'],
    group: 'Farali',
    processing: 'whole',
    refined_carbs: false,
    // Per 1 cup of sama (barnyard millet), Indiaphile's batch (A), weighed by USDA's cup of millet, 200 g (assumed for
    // sama: USDA has no barnyard millet). J Cooking Odyssey (B) uses ½ cup, so it is scaled ×2. Raw peanuts: ¼ cup (A)
    // and 3 tbsp (B; USDA 146 g a cup). Cumin seed 1½ tsp (A) and 1 tsp (B). Green chilli: 1 (A, 4 g); B's 2 tbsp
    // chilli-ginger paste split as above (9.4 g chilli, 6 g ginger), ×2. Ginger 1 tsp grated (A, 2 g). Salt ½ tsp (A)
    // and 1 tsp rock salt (B). A alone adds 1 small potato (USDA small, 92 g; piece size assumed) and ½ cup yogurt
    // (245 g a cup); B alone adds ¼ cup par-boiled suran ("yam/potatoes", marked optional but named in the post's title,
    // so counted as yam: USDA cooked yam cubes 68 g a ½ cup, so 34 g, which is 35.8 g raw at Bognár's 0.95 for boiled
    // roots) and ½ tsp crushed black pepper (USDA whole 2.9 g a tsp); each counts at half. Lemon juice: B's 1 tbsp (USDA
    // 244 g a cup), ×2; A says only "a squeeze", so B's amount is used for both. Left out: 4 cloves, a small piece of
    // cinnamon and 1–2 red chillies (A; taken as dried, each under 1 g), curry leaves, and B's coriander garnish.
    batch: [
      ['millet_grain', 200], ['potato', 46], ['yam', 35.8], ['peanuts', 45.6], ['yogurt', 61.3], ['green_chilli', 11.4],
      ['ginger', 7], ['cumin', 3.7], ['black_pepper', 1.45], ['lemon_juice', 30.5], ['salt', 7.5],
    ],
    cook: { grain: 'rice_water_used', veg: 'veg_boiled', root: 'root_boiled', legume: 'legume_boiled', dairy: 'milk_heated' },
    rf: { potato: 'potato_boiled' },
    // Fat: 2 tbsp "ghee or oil" (A; as ghee, 25.6 g) and 2 tbsp oil (B, 27.2 g, ×2 = 54.4 g); the mean, 40.0 g. Ghee,
    // A's first choice and the usual fasting fat; B's oil is counted as the same grams of ghee. Heavy is ×2 (assumed:
    // no published restaurant figure found).
    fat: { type: 'ghee', g: 40, heavy_factor: 2 },
    yield: {
      water_g: 1080,
      loss_pct: 10,
      how: 'Everything plus the cooking water (5 cups in A, 2 cups in B ×2; mean 1080 g), less 10% boiled off in the simmer of about 20 minutes (assumed, as for dal). Both recipes cook it soft and wet: plain millet boiled to a dry grain weighs 2.40 times the raw grain (Bognár 2002, millet boiled or stewed, 2.40 ± 0.02; FSANZ millet boiled +140%), and this pot holds far more water than that.',
    },
    servings: [
      katori(170, 'about 0.85 g/ml, judged: a soft, porridge-like khichdi, wetter than USDA cooked millet (174 g a cup, 0.73 g/ml)'),
      { unit: 'serving', label: '1 serving', share: 1 / 4, source: 'both recipes: 4 servings per cup of sama (Indiaphile 4 from 1 cup, J Cooking Odyssey 2 from ½ cup)' },
    ],
    estimated: 'Sama (barnyard millet) is counted as USDA’s millet, a different species, by USDA millet’s own cup (200 g). The cooked weight rests on the recipes’ water and an assumed 10% boil-off.',
    sources: [
      { cite: 'Indiaphile, Moriyo (sama khichdi)', url: 'https://indiaphile.info/wprm_print/17477' },
      { cite: 'J Cooking Odyssey (Hayley Dhanecha), Moraiyo (samo khichdi) with suran and peanuts', url: 'https://www.jcookingodyssey.com/?p=620' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): millet boiled or stewed, 2.40; root and tuber vegetables boiled, 0.95' },
      { cite: 'FSANZ AUSNUT weight-change factors: millet, boiled or stewed, +140%' },
    ],
  },

  {
    id: 'farali-bateta-nu-shaak',
    name: 'Farali bateta nu shaak',
    aliases: [
      'farali bateta nu shaak with peanuts', 'farali bateta nu shak', 'farali bataka nu shaak', 'farali batata nu shaak',
      'farari bateta nu shaak', 'farali bateta', 'farali bataka', 'farali aloo', 'farali aloo sabzi', 'farali aloo ki sabzi',
      'farali potato peanut bhaji', 'farali potatoes', 'vrat ke aloo', 'vrat wale aloo', 'upvas aloo', 'aloo peanut sabzi',
      'potato peanut stir fry', 'ફરાળી બટેટાનું શાક', 'ફરાળી બટાકાનું શાક', 'व्रत के आलू', 'फलाहारी आलू की सब्जी',
    ],
    group: 'Farali',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g potatoes as bought: J Cooking Odyssey's 4 potatoes (A), counted as medium, 125 g each (Indian Healthy
    // Recipes weighs 4 medium potatoes at 500 g; the size is assumed). Sanjeev Kapoor (B) uses 4 large (125 g × USDA's
    // large-to-medium ratio 369/213, 216.5 g each, assumed: 866 g), so B is scaled ×0.577. Both boil the potatoes in
    // their skins and peel them: the peeled boiled flesh is 0.80 of the as-bought weight (Bognár 2002, potato with peel
    // boiled, edible part), 400 g. Roasted crushed peanuts: ½ cup (A, USDA dry-roasted 146 g a cup) and 4 tbsp (B), mean
    // 47.1 g. Green chilli: A's 2–3 tbsp chilli-ginger paste (taken as 2.5, split as above: 11.7 g chilli, 7.5 g ginger)
    // and 2 chillies (B, 8 g). Cumin seed ½ tsp in both; sugar 1 tsp (A) and ½ tsp (B). A alone adds ginger, ¼ tsp
    // turmeric and 1 tsp lemon juice (USDA 244 g a cup); B alone ¼ cup fresh coconut, scraped (USDA shredded 80 g a cup);
    // each counts at half. Coriander leaves: B's 2 tbsp (USDA ¼ cup = 4 g); A gives no amount, so B's is used for both.
    // Salt: both say "to taste", so 5 g, about 1% of the cooked weight (salt assumed). Left out: curry leaves (A).
    batch: [
      ['potato', 400, 'potato_boiled_skin'], ['peanuts_roasted', 47.1], ['green_chilli', 8.2], ['ginger', 3.75],
      ['cumin', 0.8], ['turmeric', 0.4], ['sugar', 2.7], ['lemon_juice', 2.5], ['coconut_fresh', 5.8],
      ['coriander_leaves', 1.15], ['salt', 5],
    ],
    cook: { veg: 'veg_stirfry' },
    // Fat: 2–3 tbsp oil (A, taken as 2.5: 34 g) and 1 tbsp ghee (B, 12.8 g, ×0.577 = 7.4 g); the mean, 20.7 g.
    // Groundnut oil, A's unnamed oil and the larger share; B's ghee is counted as the same grams of oil. Heavy is ×2
    // (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 20.7, heavy_factor: 2 },
    yield: {
      factor: 1,
      of: ['potato'],
      how: 'The batch’s potato is already the boiled, peeled flesh, 0.80 of the as-bought weight (Bognár 2002, potato with peel boiled, edible part 0.80 ± 0.02). Neither recipe adds water, and the few minutes of stir-frying afterwards are taken to lose nothing more (assumed); everything else keeps its weight.',
    },
    servings: [
      katori(132, 'about 0.66 g/ml: USDA boiled potato is 156 g a cup'),
      { unit: 'serving', label: '1 serving', share: 1 / 4, source: 'J Cooking Odyssey: 4 servings from 4 potatoes (500 g)' },
    ],
    sources: [
      { cite: 'J Cooking Odyssey (Hayley Dhanecha), Farali potato peanut bhaji', url: 'https://www.jcookingodyssey.com/farali-aloo-peanut-bhaji-sabji/' },
      { cite: 'Sanjeev Kapoor, Farali aloo ki sabzi', url: 'https://www.sanjeevkapoor.com/Recipe/Farali-Aloo-ki-Sabzi.html' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): potato with peel boiled, edible part 0.80' },
      { cite: 'Indian Healthy Recipes, Samosa: 4 medium potatoes weighed at 500 g (the potato size)', url: 'https://www.indianhealthyrecipes.com/samosa-recipe-make-samosa/' },
    ],
  },

  {
    id: 'suran-nu-shaak',
    name: 'Suran nu shaak',
    aliases: [
      'suran nu shak', 'suran nu shaak elephant foot yam', 'suran nu khatu', 'suran nu khatu shaak', 'farali suran',
      'suran ki sabzi', 'suran ki sabji', 'suran sabzi', 'jimikand ki sabzi', 'jimikand sabzi', 'elephant foot yam sabzi',
      'elephant yam curry', 'elephant foot yam curry', 'સૂરણનું શાક', 'સુરણનું શાક', 'सूरन की सब्जी', 'जिमीकंद की सब्जी',
    ],
    group: 'Farali',
    processing: 'whole',
    refined_carbs: false,
    // Both recipes boil peeled suran, drain it and toss it in a tempered yogurt masala, with no onion or garlic. Per 750 g
    // peeled suran, Maayeka's batch (A: 1 kg whole suran, which the recipe says peels to about 750 g of pieces). Bhavna's
    // Kitchen (B) uses 3 cups of boiled suran (USDA cooked yam cubes 136 g a cup, 408 g, which is 429.5 g raw at Bognár's
    // 0.95), so B is scaled ×1.746. Yogurt: ½ cup (A) and 1 cup (B; USDA 245 g a cup), mean 275.3 g. Turmeric ½ tsp (A)
    // and a pinch (B, taken as 1/16 tsp, assumed). Coriander powder 2 tsp (A) and 1 tsp (B). A alone adds 2 tsp chilli
    // flakes (counted as chilli powder by USDA's cayenne teaspoon, 1.8 g; flakes are lighter, assumed), 1 tsp cumin seed
    // and 4 tbsp coriander leaves (USDA ¼ cup = 4 g); B alone 1 tsp each of ginger paste (USDA 2 g a tsp), green chilli
    // paste (USDA chopped chilli 75 g a ½ cup, 3.1 g a tsp), mustard seed and sugar; each counts at half. Salt: B's 1 tsp;
    // A says "to taste", so B's is used for both. Left out (no USDA entry, each about 2 g or less at half): A's 1½ tsp
    // amchoor, ⅓ tsp garam masala and ½ tsp ajwain, B's 2 tbsp kasoori methi (dried fenugreek leaves); and hing, 2 cloves
    // (A) and a dried red chilli (B).
    batch: [
      ['yam', 750], ['yogurt', 275.3], ['turmeric', 0.9], ['chilli_powder', 1.8], ['coriander_powder', 3.4],
      ['cumin', 1.05], ['mustard_seed', 1.75], ['ginger', 1.75], ['green_chilli', 2.7], ['sugar', 3.7],
      ['coriander_leaves', 2], ['salt', 10.5],
    ],
    cook: { root: 'root_boiled', dairy: 'milk_heated', veg: 'veg_stirfry' },
    // Oil: 5 tbsp in A (mustard oil, 68 g, 9.1% of the suran). B heats oil for the tempering but gives no amount (its
    // printed card has no oil line either), so A's is used for both (assumed, by the spec's rule for an ingredient "to
    // taste"): normal rests on A alone, and A is generous. Groundnut oil: B's unnamed oil, the Gujarati default (mustard
    // oil is A's North Indian choice). Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 68, heavy_factor: 2 },
    yield: {
      factor: 0.95,
      of: ['yam'],
      how: 'Peeled suran boiled and drained keeps 95% of its weight (Bognár 2002, root and tuber vegetables boiled, 0.95 ± 0.02; FSANZ gives root vegetables other than sweet potato boiled −8%). The boiling water is drained, and the yogurt masala it is tossed in simmers only 2–4 minutes, so it is taken to keep its weight (assumed).',
    },
    servings: [
      katori(140, 'about 0.70 g/ml, judged: USDA cooked yam cubes are 136 g a cup (0.57 g/ml), and the yogurt masala fills the gaps between them'),
      { unit: 'serving', label: '1 serving', share: 1 / 5, source: 'Maayeka: 5 servings from 1 kg suran (750 g peeled)' },
      { unit: 'serving', label: '1 small serving', share: 1 / 8.7, source: 'Bhavna’s Kitchen: 5 servings from 3 cups boiled suran, so 8.7 per 750 g peeled' },
    ],
    estimated: 'Suran (elephant foot yam, Amorphophallus) is counted as USDA’s yam (Dioscorea), a different plant: the energy and carbohydrate are close, the vitamins and minerals are the yam’s. The oil is one recipe’s amount: the other gives none.',
    sources: [
      { cite: 'Maayeka (Anjana Chaturvedi), Suran ki sabzi (yam stir fry)', url: 'https://maayeka.com/2020/08/suran-ki-sabzi-yam-stir-fry.html' },
      { cite: 'Bhavna’s Kitchen, Elephant yam curry (suran nu khatu)', url: 'https://bhavnaskitchen.com/elephant-yam-curry-suran-nu-khatu/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): root and tuber vegetables boiled, 0.95' },
      { cite: 'FSANZ AUSNUT weight-change factors: root vegetables other than sweet potato, boiled, −8%' },
    ],
  },
];
