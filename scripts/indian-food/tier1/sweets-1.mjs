// Tier 1, Gujarati sweets (part 1): shrikhand, amrakhand, basundi, doodh pak, kansar, lapsi, sukhdi, mohanthal,
// besan na ladoo and magas. Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier1/sweets-1.mjs).
//
// Not built: ghughra (sweet) and churma na ladoo, both deep-fried with no usable published fat figure. Ghughra's
// three ready-to-eat labels (Open Food Facts 8904063213297, 21.28 g fat; 8904508701402 Haldiram's, 31 g;
// 0846203004793 Chitale Bandhu, 24 g) sit below the fat its home dough and filling already carry before frying
// (about 27 g per 100 g in a rough trial build), so the frying oil would come out negative. Churma's fried muthiya
// has no label (USDA branded and Open Food Facts, searched as churma, choorma and ladva) and no measured oil uptake.
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow
// docs/indian-food/RECIPE-SPEC.md (sugar 4.2 g a tsp and 200 g a cup, ghee 4.3 g a tsp and 12.8 g a tbsp, milk
// 244 g a cup, and so on); any other measure names its USDA food. Powdered sugar is ground sugar in India, so it
// counts as `sugar`, weighed by USDA's powdered-sugar measures (169656: 120 g a cup unsifted, 8 g a tbsp). A pinch
// of saffron is taken as 1/16 tsp, 0.044 g (USDA 0.7 g a tsp; pinch size assumed): it changes nothing shown.

// Hung curd (chakka) for shrikhand and amrakhand: the curd keeps 40% of its weight once the whey drains off, the mean
// of the three recipes fetched that weigh both: Veg Recipes of India 1⅛ kg curd to 425 g (37.8%), Bigger Bolder
// Baking 675 g to 340 g (50.4%) and Kali Mirch by Smita 800 g to 250 g (31.3%).
const STRAINED = 'Hung curd: the curd keeps 40% of its weight once the whey drains off, the mean of three published weighings (Veg Recipes of India: 1⅛ kg curd gave 425 g hung curd, 37.8%; Bigger Bolder Baking: 675 g gave 340 g, 50.4%; Kali Mirch by Smita: 800 g gave 250 g, 31.3%). The other 60% leaves as whey, entered as minus that weight of USDA acid whey (FDC 170885) so its lactose, protein and minerals leave with it and the fat stays in the curd. Everything else is stirred in afterwards and keeps all of its weight.';

export const NEW_INGREDIENTS = {
  // Lapsi's fada (cracked wheat, dalia). USDA has no raw cracked wheat; bulgur is the same whole wheat, cracked, but
  // parboiled first. SR Legacy's entry (49 of 50 columns) is used rather than the Foundation one (17).
  fada_cracked_wheat: { fdc: 170688, water: 9, rf: 'grain', proxy: 'Bulgur, dry: USDA has no raw cracked wheat (fada, dalia); bulgur is whole wheat cracked after parboiling' },
};

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

export const DISHES = [
  {
    id: 'shrikhand',
    name: 'Shrikhand',
    aliases: [
      'shrikand', 'srikhand', 'shreekhand', 'shrikhand kesar elaichi', 'kesar elaichi shrikhand', 'kesar shrikhand',
      'elaichi shrikhand', 'saffron shrikhand', 'saffron cardamom shrikhand',
      'શ્રીખંડ', 'કેસર ઇલાયચી શ્રીખંડ', 'केसर इलायची श्रीखंड', 'श्रीखंड', 'matho'],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true, // most of the carbohydrate is added sugar
    // Per 1125 g curd, Veg Recipes of India's batch (A, "about 1⅛ kg"); Bigger Bolder Baking (B, 675 g, weighed by
    // the recipe) is scaled ×1.667. Sugar: 8–9 tbsp (A, taken as 8½ tbsp, 12.6 g a tbsp, 107.1 g) and 71 g (B, its
    // own weight); mean 112.7 g. Milk for the saffron: ½ tbsp (A) and 2 tbsp (B), USDA 15 g a tbsp. Cardamom ½ tsp
    // (A) and ¼ tsp (B). Saffron: 2 pinches (A) and 1 pinch (B). Left out: the nuts, which both put on top only.
    batch: [['yogurt', 1125], ['acid_whey', -675], ['sugar', 112.7], ['milk', 28.8], ['cardamom', 0.92], ['saffron', 0.08]],
    cook: { dairy: 'none' },
    fat: null,
    yield: {
      water_g: 0,
      loss_pct: 0,
      how: STRAINED,
    },
    servings: [
      { unit: 'serving', label: '1 serving', share: 1 / 4, source: 'Veg Recipes of India: 4 servings from 1⅛ kg curd' },
      katori(210, 'about 1.05 g/ml, judged: USDA whole-milk ricotta, a thick fresh dairy paste, is 246 g a cup (1.04 g/ml), and the dissolved sugar makes shrikhand a little denser'),
    ],
    estimated: 'Hung curd is curd minus acid whey at USDA’s composition; how much lactose a home-strained curd really loses is not measured, so carbohydrate is the least certain number.',
    sources: [
      { cite: "Veg Recipes of India (Dassana Amit), Shrikhand recipe (traditional, with hung curd)", url: 'https://www.vegrecipesofindia.com/wprm_print/shrikhand-recipe-traditional-instant' },
      { cite: 'Veg Recipes of India, Shrikhand recipe: 1⅛ kg curd gave 425 g hung curd (step 7)', url: 'https://www.vegrecipesofindia.com/shrikhand-recipe/' },
      { cite: 'Bigger Bolder Baking (Gemma Stafford), Indian shrikhand: 675 g yogurt gives about 340 g hung curd', url: 'https://www.biggerbolderbaking.com/wprm_print/indian-shrikhand-recipe' },
      { cite: 'Kali Mirch by Smita, Amrakhand: 250 g hung curd from 800 g curd (the third straining weight)', url: 'https://kalimirchbysmita.com/easyrecipe-print/540-0/' },
    ],
  },

  {
    id: 'amrakhand',
    name: 'Amrakhand',
    aliases: [
      'aamrakhand', 'amarkhand', 'mango shrikhand', 'mango srikhand', 'mango shrikand',
      'aam shrikhand', 'keri shrikhand', 'kesar aam shrikhand', 'alphonso shrikhand', 'mango hung curd dessert',
      'આમ્રખંડ', 'કેરીનો શ્રીખંડ', 'आम्रखंड', 'आम श्रीखंड',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: false, // added sugar is about 40% of the carbohydrate; the rest is mango and milk sugar
    // Per 800 g curd, Kali Mirch by Smita's batch (A), which weighs its curd, hung curd (250 g), pulp and sugar; Hebbar's
    // Kitchen (B, 2 cups curd, 245 g a cup, 490 g) is scaled ×1.633. Mango pulp: 200 g (A, bought Alphonso pulp) and
    // 1 cup of fresh ripe pulp (B, taken as 251 g, USDA's canned mango nectar a cup, the nearest smooth purée; assumed);
    // mean 305 g, counted as raw mango. Sugar: 75 g (A) and ¼ cup powdered (B, 30 g); mean 62 g. Milk for the
    // saffron: 1 tbsp (A) and 2 tbsp (B), USDA 15 g a tbsp. Cardamom ½ tsp (A) and ¼ tsp (B). Nutmeg ¼ tsp (A only,
    // USDA 2.2 g a tsp, at half). Nuts stirred in: B's 1 tbsp chopped almonds (USDA 108 g a cup slivered) and 1 tbsp
    // pistachios (USDA 123 g a cup); A lists almonds, pistachios and cashews with no amount, so B's amounts count for
    // both. A alone adds 1 tbsp charoli, at half; USDA has no chironji, so it is counted as almonds, weighed as a small
    // seed at sesame's 9 g a tbsp (assumed). Left out: A's cashews (no amount in either recipe), the 50 g of rabdi or
    // khoa A suggests as an extra (not in its ingredient list) and B's mango pieces on top.
    batch: [
      ['yogurt', 800], ['acid_whey', -480], ['mango', 304.9], ['sugar', 62], ['milk', 32], ['almonds', 15.5], ['pistachios', 12.6],
      ['cardamom', 0.91], ['nutmeg', 0.28], ['saffron', 0.04],
    ],
    cook: { dairy: 'none' },
    fat: null,
    yield: { water_g: 0, loss_pct: 0, how: STRAINED },
    servings: [
      { unit: 'serving', label: '1 serving', share: 1 / 4.5, source: 'Kali Mirch by Smita: 4.5 servings from 800 g curd' },
      katori(210, 'about 1.05 g/ml, judged as for shrikhand: USDA whole-milk ricotta is 246 g a cup (1.04 g/ml)'),
    ],
    estimated: 'Hung curd is curd minus acid whey at USDA’s composition, and A’s bought Alphonso pulp is counted as fresh mango, though many tinned pulps are sweetened. Carbohydrate is the least certain number.',
    sources: [
      { cite: 'Kali Mirch by Smita, Amrakhand (mango shrikhand)', url: 'https://kalimirchbysmita.com/easyrecipe-print/540-0/' },
      { cite: "Hebbar's Kitchen, Mango shrikhand (amrakhand)", url: 'https://hebbarskitchen.com/mango-shrikhand-recipe-amrakhand-recipe/' },
      { cite: 'Veg Recipes of India and Bigger Bolder Baking, shrikhand: hung curd weighed against the curd (straining yield)', url: 'https://www.biggerbolderbaking.com/wprm_print/indian-shrikhand-recipe' },
    ],
  },

  {
    id: 'basundi',
    name: 'Basundi',
    aliases: [
      'basundi sweet', 'basundi dessert', 'gujarati basundi', 'kesar basundi', 'elaichi basundi', 'basoondi',
      'baasundi', 'બાસુંદી', 'बासुंदी', 'बासुन्दी',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: false, // added sugar is about half the carbohydrate, milk sugar the other half
    // Per litre of full-fat milk, Foodviva's batch (A; 1000 ml at USDA's 244 g a 240 ml cup, 1016.7 g); Indian
    // Healthy Recipes' traditional method (B, 4 cups, 976 g) is scaled ×1.042. Both use fresh milk only (B's other
    // card, with condensed milk, is not used). Sugar ¼ cup in both (50 g). Cardamom ¼ tsp in both. B alone adds ⅛ tsp
    // nutmeg (USDA 2.2 g a tsp) and 10 saffron strands (taken as a pinch), each at half. Left out: the almonds,
    // pistachios and A's saffron, which both put on top only.
    batch: [['milk', 1016.7], ['sugar', 51], ['cardamom', 0.51], ['nutmeg', 0.14], ['saffron', 0.02]],
    // Foodviva gives 45 minutes of cooking for its litre; B gives no time for its traditional method. Halving milk on
    // a low flame takes most of an hour, so USDA's 1-hour heated-milk class (nearer than its 30-minute one; assumed).
    cook: { dairy: 'milk_1h' },
    fat: null,
    yield: {
      water_g: 0,
      loss_pct: 46.8,
      how: 'Both recipes simmer the milk down to half its volume before the sugar goes in (A: 1 litre to half; B: 4 cups to about 2). The volume lost is water boiled off, about 500 g per litre in both (A 500 ml; B 480 ml ×1.042), which is 46.8% of everything in the pot (1068 g). The few minutes’ simmer after the sugar is left out.',
    },
    servings: [
      katori(212, 'about 1.06 g/ml, judged: USDA evaporated milk, milk with about 60% of its water boiled off, is 252 g a cup (1.05 g/ml), and basundi carries dissolved sugar as well'),
      { unit: 'serving', label: '1 serving (bowl)', share: 1 / 3, source: 'Indian Healthy Recipes: 3 servings from 4 cups milk (Foodviva serves 2 from a litre)' },
    ],
    sources: [
      { cite: 'Foodviva, Basundi', url: 'https://foodviva.com/dessert-recipes/basundi/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Basundi recipe: traditional method 2', url: 'https://www.indianhealthyrecipes.com/wprm_print/basundi-recipe' },
    ],
  },

  {
    id: 'doodh-pak',
    name: 'Doodh pak',
    aliases: [
      'doodhpak', 'dudh pak', 'dudhpak', 'doodh paak', 'dudh paak', 'gujarati doodh pak',
      'gujarati rice milk pudding', 'દૂધપાક', 'દૂધ પાક', 'दूध पाक', 'दूधपाक',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true, // added sugar is over half the carbohydrate
    // Per 2 litres of whole milk, J Cooking Odyssey's batch (A; USDA 244 g a 240 ml cup, 2033.3 g); Indiaphile (B, 6
    // cups, 1464 g) is scaled ×1.389. Basmati rice: 2 tbsp (A) and 3 tbsp (B), USDA raw long-grain rice 185 g a cup.
    // Sugar: 200 g (A, its own weight) and ½ cup (B, 100 g); mean 169.4 g. Cardamom ¼ tsp (A) and ½ tsp (B); nutmeg
    // ¼ tsp in both (USDA 2.2 g a tsp). B alone stirs in 2 tbsp charoli at the end and a pinch of saffron, each at
    // half; USDA has no chironji, so it is counted as almonds (as B itself suggests), weighed as a small seed at
    // sesame's 9 g a tbsp (assumed). Left out: A's slivered almonds, sprinkled on top.
    batch: [
      ['milk', 2033.3], ['rice', 35.7], ['sugar', 169.4], ['almonds', 12.5], ['cardamom', 0.94], ['nutmeg', 0.66],
      ['saffron', 0.03],
    ],
    // A cooks for an hour (its card), B about 20 minutes after the boil; USDA's 1-hour heated-milk class (assumed).
    cook: { dairy: 'milk_1h', grain: 'rice_water_used' },
    // The ghee coats the soaked rice before it goes in (and B brushes the pan): 1 tbsp (A, 12.8 g) and 2 tsp (B, 8.6 g,
    // ×1.389 = 11.9 g); the mean, 12.4 g. Heavy is ×2 (assumed: no published festive figure found).
    fat: { type: 'ghee', g: 12.4, heavy_factor: 2 },
    yield: {
      water_g: 0,
      loss_pct: 44.4,
      how: 'A simmers its 2 litres down to almost half before the sugar goes in, taken as half (assumed for “almost”): about 1000 ml of water boiled off, 1000 g, which is 44.4% of everything in the pot (2252 g). B gives no volume; it boils for a shorter time, so its own doodh pak is thinner than this.',
    },
    servings: [
      katori(212, 'about 1.06 g/ml, judged as for basundi: USDA evaporated milk is 252 g a cup (1.05 g/ml); the few rice grains change little'),
      { unit: 'serving', label: '1 serving (bowl)', share: 1 / 8, source: 'J Cooking Odyssey: 8 servings from 2 litres milk' },
    ],
    estimated: 'How far the milk is boiled down sets every number per 100 g: this follows J Cooking Odyssey’s “almost half”. A doodh pak boiled for only 20 minutes, as Indiaphile’s is, has fewer calories per katori.',
    sources: [
      { cite: 'J Cooking Odyssey (Hayley Dhanecha), Doodh pak, Gujarati-style rice pudding', url: 'https://www.jcookingodyssey.com/doodh-paak-gujarati-style-rice-pudding/' },
      { cite: 'Indiaphile, Doodh pak', url: 'https://indiaphile.info/doodh-pak/' },
    ],
  },

  {
    id: 'sukhdi',
    name: 'Sukhdi',
    aliases: [
      'sukhadi', 'sukhdi gol papdi', 'gol papdi', 'golpapdi', 'gol papadi', 'gur papdi', 'gud papdi', 'gor papdi',
      'mahudi sukhdi', 'mahudi ni sukhdi', 'સુખડી', 'ગોળ પાપડી', 'सुखड़ी', 'गुड़ पापड़ी', 'गोल पापड़ी',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: false, // jaggery is about 43% of the carbohydrate; the rest is whole-wheat atta
    // Per 130 g atta, Foodviva's batch (A), which weighs its 1 cup of atta (130 g), ½ cup jaggery (70 g) and ½ cup ghee
    // (125 g); J Cooking Odyssey (B, 1 cup atta, 120 g) is scaled ×1.083. Jaggery: 70 g (A) and ½ cup grated (B, not
    // packed: USDA's unpacked brown sugar, 145 g a cup, 72.5 g, close to A's own weighing of the same measure); mean
    // 74.3 g. Left out: the nuts, which both sprinkle on top (optional in both).
    batch: [['atta', 130], ['jaggery', 74.3]],
    cook: { bread: 'flour_sauteed' },
    // The ghee is structural: the atta is roasted in it and it holds the sukhdi together. Normal: 125 g (A, its own
    // weight) and ¾ cup (B, 12 tbsp, 153.6 g, ×1.083 = 166.4 g); the mean, 145.7 g. Heavy ×1.5 (assumed: no published
    // sweet-shop or temple recipe with measured ghee was found; B's ¾ cup is already the richer home recipe).
    fat: { type: 'ghee', g: 145.7, heavy_factor: 1.5 },
    yield: {
      water_g: 0, moisture_pct: 3.6,
      how: 'No water goes in and the atta is roasted dry in the ghee, so the finished sukhdi is taken to be 3.6% water, as USDA’s analysed plain shortbread (FDC 174967), the nearest food made of flour, fat and sugar and cooked dry.',
    },
    servings: [
      { unit: 'piece', label: '1 piece', share: 1 / 27.1, source: 'J Cooking Odyssey: 25 pieces from 120 g atta, 27.1 per 130 g' },
      { unit: 'serving', label: '1 serving', share: 1 / 4, source: 'Foodviva: 4 servings from 130 g atta' },
    ],
    sources: [
      { cite: 'Foodviva, Sukhdi (gol papdi)', url: 'https://foodviva.com/desserts-sweets-recipes/sukhdi/' },
      { cite: 'J Cooking Odyssey, Sukhdi recipe (gol papdi)', url: 'https://www.jcookingodyssey.com/sukhdi/' },
    ],
  },

  {
    id: 'mohanthal',
    name: 'Mohanthal',
    aliases: [
      'mohan thal', 'mohanthaal', 'mohan thaal', 'mohanthar', 'gujarati mohanthal', 'besan mohanthal',
      'chickpea flour fudge with dhabo', 'મોહનથાળ', 'मोहनथाल', 'मोहन थाल', 'monthar', 'monthal'],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true, // added sugar is over half the carbohydrate
    // Per 300 g besan, Foodviva's batch (A), which weighs its besan (300 g) and sugar (225 g) and gives its cups in ml;
    // Cook with Manali (B, 250 g besan, ml given) is scaled ×1.2. Both are the plain style without mawa. Ghee is
    // counted at USDA's 12.8 g a 15 ml tbsp. Dhabo (ghee and milk rubbed into the besan before roasting, part of the
    // base): 3 tbsp ghee (A, 38.4 g) and 22 ml (B, 18.8 g, ×1.2 = 22.5 g); mean 30.5 g. Milk, dhabo plus the milk
    // stirred in while roasting (USDA 244 g a 240 ml cup): ½ cup, 125 ml (A, 127.1 g) and 22 + 120 ml (B, 144.4 g,
    // ×1.2 = 173.3 g); mean 150.2 g. Sugar: 225 g (A) and 200 g (B, ×1.2 = 240 g); mean 232.5 g. Cardamom ½ tsp (A) and
    // 1 tsp (B). B's saffron water counts as a pinch of saffron, at half. Syrup water: 125 ml (A) and 180 ml plus 2 tbsp
    // saffron water (B, ×1.2 = 252 ml); it only changes the cooked weight. Left out: the nuts on top (both).
    batch: [
      ['besan', 300], ['ghee_in_dough', 30.5], ['milk', 150.2], ['sugar', 232.5], ['cardamom', 1.7], ['saffron', 0.03],
    ],
    cook: { flour: 'flour_sauteed', dairy: 'milk_heated' },
    // The roasting ghee is structural. Normal: 1 cup (250 ml) less the 3 tbsp in the dhabo (A, 213.3 − 38.4 = 174.9 g)
    // and ½ cup + 2 tbsp, 150 ml (B, 128 g, ×1.2 = 153.6 g); the mean, 164.3 g. Heavy ×1.5 (assumed: J Cooking Odyssey's
    // festive mohanthal with khoya uses about the same ghee per besan, and no sweet-shop figure was found).
    fat: { type: 'ghee', g: 164.3, heavy_factor: 1.5 },
    yield: {
      water_g: 188.5,
      moisture_pct: 10.8,
      how: 'The milk is cooked into the besan and the syrup boiled to one string, so the set mohanthal is taken to be 10.8% water, as USDA’s analysed vanilla fudge prepared from a recipe (FDC 167579), the nearest food of milk, sugar and fat boiled and set. The syrup water (125 ml in A, 252 ml in B ×1.2; mean 188.5 g) mostly boils off.',
    },
    servings: [
      { unit: 'piece', label: '1 piece', share: 1 / 16, source: 'Foodviva and Cook with Manali: 16 pieces each (from 300 g and 250 g besan); Foodviva’s count' },
    ],
    estimated: 'The water left after the syrup sets is taken from US fudge; a firmer mohanthal is drier, with a little more energy per piece.',
    sources: [
      { cite: 'Foodviva, Mohanthal', url: 'https://foodviva.com/desserts-sweets-recipes/mohanthal/' },
      { cite: 'Cook with Manali, Mohanthal', url: 'https://www.cookwithmanali.com/mohanthal-recipe-traditional-indian-sweet/' },
      { cite: 'J Cooking Odyssey, Mohanthal (festive, with khoya): ghee per besan checked for the heavy level', url: 'https://www.jcookingodyssey.com/mohanthal/' },
    ],
  },

  {
    id: 'besan-na-ladoo',
    name: 'Besan na ladoo',
    aliases: [
      'besan ladoo', 'besan laddu', 'besan ke laddu', 'besan ka ladoo', 'besan ladu', 'besan na ladu', 'besan na ladva',
      'gram flour ladoo', 'chickpea flour ladoo', 'બેસનના લાડુ', 'બેસન લાડુ', 'बेसन के लड्डू', 'बेसन लड्डू',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true, // added sugar is over half the carbohydrate
    // Per 220 g besan, Indian Healthy Recipes' batch (A), which weighs its besan (220 g), ghee (100 g) and sugar (200 g);
    // Cook with Manali (B, 110 g besan, 75 g bura, ghee in ml) is scaled ×2. Sugar, powdered or bura: 200 g (A) and
    // 75 g (B, ×2 = 150 g); mean 175 g. Cardamom ⅔ tsp (A) and ⅜ tsp (B). Cashews stirred in (optional in both, but
    // part of the ladoo): 3–4 tbsp chopped (A, taken as 3½) and 2 tsp chopped nuts (B, counted as cashews), at USDA's
    // 8.6 g a tbsp for cashews (dry-roasted, the cashew entry with a spoon measure); mean 20.8 g.
    batch: [['besan', 220], ['sugar', 175], ['cashews', 20.8], ['cardamom', 1.42]],
    cook: { flour: 'flour_sauteed' },
    // The ghee is structural: the besan is roasted in it and it binds the ladoo. Normal: 100 g (A, its own weight)
    // and ¼ cup, 55 ml (B, at USDA's 12.8 g a 15 ml tbsp, 46.9 g, ×2 = 93.8 g); the mean, 96.9 g. Heavy ×1.5 (assumed:
    // no published sweet-shop recipe with measured ghee was found).
    fat: { type: 'ghee', g: 96.9, heavy_factor: 1.5 },
    yield: {
      water_g: 0, moisture_pct: 3.6,
      how: 'No water goes in and the besan is roasted dry in the ghee, so the ladoo is taken to be 3.6% water, as USDA’s analysed plain shortbread (FDC 174967), the nearest food of flour, fat and sugar cooked dry.',
    },
    servings: [
      { unit: 'ladoo', label: '1 ladoo', share: 1 / 16, source: 'Indian Healthy Recipes: 16 ladoos from 220 g besan (Cook with Manali: 8 from 110 g)' },
    ],
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Besan ladoo recipe', url: 'https://www.indianhealthyrecipes.com/besan-ladoo/' },
      { cite: 'Cook with Manali, Besan ladoo', url: 'https://www.cookwithmanali.com/besan-ladoo/' },
    ],
  },

  {
    id: 'magas',
    name: 'Magas',
    aliases: [
      'magaj', 'magas magaj', 'magas barfi', 'magaj barfi', 'tharelo magas', 'gujarati magas', 'magas pak',
      'મગસ', 'મગજ', 'मगस', 'मगज की बर्फी',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true, // added sugar is over half the carbohydrate
    // Per 500 g coarse besan, J Cooking Odyssey's batch (A), weighed in grams throughout; Mayuri's Jikoni (B, 250 g) is
    // scaled ×2. Powdered sugar: 250 g (A) and 150 g (B, ×2 = 300 g); mean 275 g. B alone makes a dhabo (3 tbsp milk and
    // 2 tbsp ghee rubbed into the besan, the ghee part of the base) and stirs 3 tbsp more milk in while roasting, then
    // ½ cup coarse almond powder (USDA 95 g a cup ground) and a few saffron strands (a pinch); each at half (milk 6 tbsp,
    // USDA 15 g a tbsp). Cardamom 1 tsp and nutmeg ½ tsp in both (USDA 2.2 g a tsp). Left out: B's ¼ tsp mace (under
    // 1 g) and the nut slivers and rose petals both put on top.
    batch: [
      ['besan', 500], ['sugar', 275], ['milk', 90], ['ghee_in_dough', 25.6], ['almonds', 47.5], ['cardamom', 3],
      ['nutmeg', 1.65], ['saffron', 0.04],
    ],
    cook: { flour: 'flour_sauteed', dairy: 'milk_heated' },
    // The roasting ghee is structural. Normal: 250 g (A) and 150 g (B, ×2 = 300 g); the mean, 275 g. Heavy ×1.5
    // (assumed: no published sweet-shop recipe with measured ghee was found; B warns not to cut the ghee).
    fat: { type: 'ghee', g: 275, heavy_factor: 1.5 },
    yield: {
      water_g: 0, moisture_pct: 3.6,
      how: 'The besan is roasted dry in the ghee for 20–35 minutes and the little milk is cooked off, so the set magas is taken to be 3.6% water, as USDA’s analysed plain shortbread (FDC 174967), the nearest food of flour, fat and sugar cooked dry.',
    },
    servings: [
      { unit: 'piece', label: '1 piece', share: 1 / 15, source: 'J Cooking Odyssey: 15 pieces from 500 g besan' },
      { unit: 'piece', label: '1 small piece', share: 1 / 40, source: "Mayuri's Jikoni: 20 pieces from 250 g besan, 40 per 500 g" },
    ],
    sources: [
      { cite: 'J Cooking Odyssey, Gujarati magas (magaj)', url: 'https://www.jcookingodyssey.com/diwali-special-magas-or-magaj-gram/' },
      { cite: "Mayuri's Jikoni, Magas (chickpea flour fudge)", url: 'https://mayuris-jikoni.com/2019/10/21/magas-chickpea-flour-fudge/' },
    ],
  },

  {
    id: 'lapsi',
    name: 'Lapsi',
    aliases: [
      'fada lapsi', 'lapsi fada', 'fada ni lapsi', 'faada lapsi', 'broken wheat lapsi', 'dalia lapsi',
      'cracked wheat lapsi', 'gujarati lapsi', 'લાપસી', 'ફાડા લાપસી', 'लापसी', 'फाडा लापसी',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: false, // added sugar is just under half the carbohydrate; most of the rest is whole wheat
    // Per 1¼ cups cracked wheat, J Cooking Odyssey's batch (A; USDA dry bulgur 140 g a cup, 175 g); Mayuri's Jikoni
    // (B, 1 cup) is scaled ×1.25. Sugar: ¾ cup (A, 150 g) and ½–¾ cup (B, taken as ⅝ cup, 125 g, ×1.25); mean 153.1 g.
    // Raisins cooked in: ⅛ cup (A) and ¼ cup (B), USDA 145 g a cup. A alone fries in ¼ cup cashews (USDA dry-roasted
    // cashews 137 g a cup) and B alone cooks in ¼ cup almond pieces (USDA 108 g a cup slivered), each at half.
    // Cardamom ½ tsp in both. Saffron 8–10 strands (A, a pinch); B adds saffron with no amount, so A's is used.
    // Left out: A's cinnamon bark (whole), and the almonds, pistachios and rose petals both put on top.
    batch: [
      ['fada_cracked_wheat', 175], ['sugar', 153.1], ['raisins', 31.7], ['cashews', 17.1], ['almonds', 16.9],
      ['cardamom', 1.13], ['saffron', 0.04],
    ],
    // Roasted in ghee, then simmered: USDA's sautéed-and-simmered grain class (its rice row, the nearest grain).
    cook: { grain: 'rice_sauteed_simmered' },
    // The ghee is structural: the wheat is roasted in it and it carries the sweet. Normal: ½ cup (A, 102.4 g) and
    // 3 tbsp (B, 38.4 g, ×1.25 = 48 g); the mean, 75.2 g. Heavy ×1.5 (assumed: no published festive or sweet-shop
    // recipe with more ghee was found).
    fat: { type: 'ghee', g: 75.2, heavy_factor: 1.5 },
    yield: {
      factors: { fada_cracked_wheat: 3.0 },
      water_g: 930,
      how: 'The cracked wheat takes up water to three times its dry weight: FSANZ AUSNUT weight-change factor for other grains including wheat, boiled or stewed, +200%. Sugar, raisins, nuts and spices keep their weight. The rest of the water (4 cups in A, 3 cups in B ×1.25; mean 930 g) is cooked off: both stir until the lapsi is dry.',
    },
    servings: [
      { unit: 'serving', label: '1 serving', share: 1 / 8, source: 'J Cooking Odyssey: 8 servings from 1¼ cups cracked wheat' },
      katori(170, 'about 0.85 g/ml, judged: USDA cooked bulgur is 182 g a cup (0.76 g/ml), and the sugar and ghee fill the gaps, as for sooji no sheero'),
    ],
    estimated: 'The cracked wheat is counted as bulgur (USDA has no raw fada), which is parboiled: its B vitamins may differ a little from home-cracked wheat.',
    sources: [
      { cite: 'J Cooking Odyssey, Fada lapsi recipe', url: 'https://www.jcookingodyssey.com/lapsi-recipe/' },
      { cite: "Mayuri's Jikoni, Lapsi", url: 'https://mayuris-jikoni.com/2012/06/12/86-lapsi/' },
      { cite: 'FSANZ AUSNUT weight-change factors: other grains including barley, buckwheat, oat flakes, amaranth, quinoa and wheat, boiled or stewed, +200%' },
    ],
  },

  {
    id: 'kansar',
    name: 'Kansar',
    aliases: [
      'kansaar', 'gujarati kansar', 'kansar patel style', 'patel kansar', 'kansar lagan',
      'wedding kansar', 'કંસાર', 'कंसार',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true, // semolina, jaggery and sugar are most of the carbohydrate
    // Kansar as served: the cooked wheat with ghee poured over and sugar sprinkled on (both recipes serve it so).
    // Per 210 g of coarse wheat, J Cooking Odyssey's batch (A, coarse whole-wheat flour, weighed); Mayuri's Jikoni (B,
    // Patel style, 1 cup medium sooji, USDA 167 g a cup) is scaled ×1.257. Each recipe's grain counts at half: atta from
    // A, semolina from B. Moin, part of the base: 5 tbsp oil rubbed into A's roasted flour (68 g) and 1 tbsp ghee
    // rubbed into B's sooji, each at half. Jaggery: 100 g (A, weighed) and 1 tbsp powder (B, USDA brown sugar 4.6 g a
    // tsp packed, 13.8 g, ×1.257); mean 58.7 g. Sugar sprinkled on: 3 tbsp (A, 37.8 g); B says "some", so A's amount is
    // used. Cardamom ¼ tsp (A) and ½ tsp (B). A alone: 1 tbsp poppy seed (USDA 8.8 g), ½ tsp crushed fennel (USDA 2 g
    // a tsp), ¼ tsp nutmeg, 2 tbsp grated coconut (USDA 80 g a cup shredded) and 3–4 tbsp chopped mixed nuts stirred
    // in (taken as 3½ tbsp, counted as almonds, USDA 108 g a cup slivered); each at half. Left out: A's 2 cloves and
    // inch of cinnamon (whole, in the tempering) and the rose petals on top.
    batch: [
      ['atta', 105], ['semolina', 105], ['oil_in_dough', 34], ['ghee_in_dough', 8.05], ['jaggery', 58.7],
      ['sugar', 37.8], ['almonds', 11.8], ['coconut_fresh', 5], ['poppy_seed', 4.4], ['fennel_seed', 0.5],
      ['cardamom', 0.88], ['nutmeg', 0.28],
    ],
    cook: { bread: 'flour_boiled' },
    // The ghee: A's 5 tbsp (64 g), part in the tempering and the rest poured over at serving; B pours "some" melted
    // ghee over, so A's serving share (2½ tbsp, 32 g) stands for it. The mean, 48 g. This ghee sits on top rather
    // than holding the kansar together, and wedding kansar is served swimming in it: heavy ×2 (assumed: no published
    // figure found).
    fat: { type: 'ghee', g: 48, heavy_factor: 2 },
    yield: {
      water_g: 156.6,
      loss_pct: 5,
      how: 'Everything plus the water (200 ml of jaggery water in A, 90 ml in B ×1.257; mean 156.6 g), less 5%: A cooks it covered on a low flame until the water is taken up and B steams it, so little boils off (assumed, as for a lidded khichdi).',
    },
    servings: [
      { unit: 'serving', label: '1 serving', share: 1 / 4, source: 'J Cooking Odyssey: 4 servings from 210 g coarse wheat flour' },
      katori(140, 'about 0.7 g/ml, judged: USDA cooked couscous, loose cooked wheat grains, is 157 g a cup (0.65 g/ml); the ghee and sugar on top add a little'),
    ],
    estimated: 'The two recipes use different wheat (coarse whole-wheat flour and semolina), so fibre is set halfway between a whole-wheat and a semolina kansar.',
    sources: [
      { cite: 'J Cooking Odyssey, Gujarati kansar', url: 'https://www.jcookingodyssey.com/rajwadi-kansar-lapsi-indian-wheat/' },
      { cite: "Mayuri's Jikoni, Kansar (Patel style)", url: 'https://mayuris-jikoni.com/2019/06/24/kansar-patel-style/' },
    ],
  },
];
