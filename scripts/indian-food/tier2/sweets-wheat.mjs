// Tier 2, Hindi-belt North Indian sweets from wheat and dal: moong dal halwa, atte ke ladoo, churma and thekua. Read
// by scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier2/sweets-wheat.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (atta 120 g a cup, sugar 200 g a cup and 4.2 g a teaspoon, ghee 12.8 g a tablespoon and 0.8533 g a ml, milk
// 244 g a cup, and so on); any other measure names its USDA food. Cups are 240 ml. Powdered sugar is ground sugar in
// India, so it counts as `sugar`: weighed as granulated (200 g a cup) when the recipe measures the sugar and then
// grinds it, and by USDA's powdered-sugar cup (169656, 120 g unsifted) when it measures the powder, as tier 1 does.
//
// Not built (deep-fried, with no published fat figure for the item itself; the candidates need the user's yes):
// - Malpua: no ready-to-eat label (USDA branded and Open Food Facts searched as malpua and mal pua, FNDDS as malpua
//   and pua) and no analysis of the fried, syrup-soaked pancake. Veg Recipes of India and Indian Healthy Recipes fry
//   it in a measured 3–4 tbsp of ghee in a pan, but both then soak it in sugar syrup and no source gives the syrup it
//   takes up (the gap that holds tier 1's jalebi); Cook with Manali fries in unmeasured oil or ghee and soaks it too.
//   Candidate for the fat: Gupta et al. 2024 (Processes 12(12):2662, doi:10.3390/pr12122662), deep-fried "malpoa"
//   balls of maida, milk powder and sugar, whose fat rose from 10.24% to 13.98–41.65% over 2–10 minutes at 170–190 °C:
//   a dough ball, not the batter pancake, and a kinetic range rather than a product figure.
// - Gujiya: a trial build of the mawa gujiya from Indian Healthy Recipes and Cook with Manali (both weigh their maida,
//   khoya and most of the filling) carries 23.1 g of fat per 100 g of base before frying (dough ghee, khoya, nuts,
//   coconut). Of the ready-to-eat labels on Open Food Facts, "Gujiya" 8904063213297 (21.28 g fat) is below that, Chitale
//   Bandhu's karanji 0846203004793 (24 g) only just above it (about 1 g of frying oil per 100 g, so a leaner coconut
//   recipe), and only Haldiram's coconut dry fruit gujia 8904508701402 (31 g) clearly above; with one label, light at
//   0.8× (24.8 g) leaves almost no frying oil, the same test that held tier 1's ghughra. Vadilal's "Kesar Gujiya"
//   8901777594100 (8.6 g fat, 214 kcal) reads as a frozen dessert, not a fried gujiya. USDA branded has no gujiya, gujia,
//   karanji or ghughra, FNDDS no gujiya, and no lab analysis was found.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

export const DISHES = [
  {
    id: 'moong-dal-halwa',
    name: 'Moong dal halwa',
    aliases: [
      'moong dal ka halwa', 'moong ki dal ka halwa', 'moong daal halwa', 'mung dal halwa', 'moong halwa',
      'moong dal sheera', 'मूंग दाल हलवा', 'मूंग दाल का हलवा', 'मूंग की दाल का हलवा', 'yellow lentil halwa',
      'mung lentil halwa', 'split mung bean pudding', 'dal ka halwa'],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true, // the added sugar is over half the carbohydrate
    // The soaked-and-ground style the brief names, from the two recipes fetched that soak the dal, grind it with a little
    // water and roast the paste in ghee: Cook with Manali (A) and Veg Recipes of India (B, chosen over Indian Healthy
    // Recipes because it states its cup, 240 ml). Per 120 g dal, A's own weighing of its ½ cup; B's 1 cup is USDA's raw
    // mung beans, 207 g, so B is scaled ×0.580. Sugar: ½ cup (A, 100 g; its "1–2 tbsp more" is optional) and 1–1¼ cups
    // (B, the middle, 225 g, ×0.580 = 130.4 g); mean 115.2 g. Milk: 2 cups plus 2 tbsp to soak the saffron (A, 518.5 g)
    // and 1 cup (B, ×0.580 = 141.5 g); mean 330.0 g. Cardamom: 4–5 pods (A) and 4 (B), which B equates with ¼–⅓ tsp of
    // powder (USDA 2 g a tsp: 0.58 g, so 0.146 g a pod); 0.66 g and 0.34 g, mean 0.50 g. B alone stirs in 10–12
    // pistachios (11 at USDA's 0.7 g a kernel, ×0.580 = 4.5 g) and 1 tbsp golden raisins (counted as raisins, USDA 145 g
    // a cup, ×0.580 = 5.3 g), each at half. A alone adds a pinch of saffron (0.044 g as in tier 1's sweets), at half. A's
    // nuts go on top as a garnish and are left out.
    batch: [
      ['moong_raw', 120], ['sugar', 115.2], ['milk', 330.0], ['pistachios', 2.23], ['raisins', 2.63], ['cardamom', 0.5],
      ['saffron', 0.02],
    ],
    cook: { legume: 'legume_fried', dairy: 'milk_30min' }, // the paste is roasted in the ghee, then simmered in milk
    // The ghee is structural: the dal paste is roasted in it for 20–30 minutes until it turns grainy and lets the ghee
    // out. Normal: ½ cup (A, 102.4 g) and 9–10 tbsp (B, the middle, 121.6 g, ×0.580 = 70.5 g); the mean, 86.45 g.
    // Heavy: a richer published recipe, not a halwai figure. Three of the pages fetched use 1 cup of ghee to 1 cup of
    // dal (Whisk Affair, which also adds khoya, not counted here; Spice Up the Curry; Ministry of Curry); the first two
    // describe the dish as one made for festivals and weddings. Whisk Affair's 1 cup (204.8 g) to 1 cup (USDA 207 g) is
    // 118.7 g for 120 g dal. (A's own weighing puts its ½ cup of dal at 120 g, 240 g a cup; B and the heavy level use
    // USDA's 207 g a cup, assumed.)
    fat: { type: 'ghee', g: 86.45, heavy_g: 118.7 },
    yield: {
      water_g: 274.3, moisture_pct: 28.1,
      how: 'Both recipes cook the halwa until the liquid is gone, it leaves the sides of the pan and the ghee separates, so the yield is set by that end point, not by the liquid that went in. Taken to be 28.1% water (assumed: a much leaner halwa’s analysed water applied as eaten to this one): the mean of four halwas (from wheat, ragi and sorghum mixes) cooked with ghee until chewy and analysed by AOAC methods, 27.8, 26.0, 31.0 and 27.5% (Itagi et al. 2013, J Food Sci Technol 50(5):879, Table 4), the nearest analysed halwa found. The water that went in: B’s grinding water (¼–⅓ cup) and its 2 cups of water mixed with the milk (550 g, ×0.580 = 318.8 g) and A’s 3 tbsp for grinding (45 g), mean 181.9 g; plus the soak water the dal brings in, 77% of its dry weight, 92.4 g (Pathan et al. 2023, Sci Rep, doi:10.1038/s41598-023-33802-y, measured for chickpeas, assumed for moong).',
    },
    servings: [
      { unit: 'serving', label: '1 serving', share: 1 / 3, source: 'Cook with Manali: 3 servings from 120 g moong dal' },
      katori(180, 'about 0.9 g/ml, judged as for dudhi no halvo: a soft, moist halwa, a little denser than sheero (0.85 g/ml) and lighter than USDA cooked Cream of Wheat (1.02 g/ml)'),
    ],
    estimated: 'The cooked weight uses the analysed water of a different halwa (cereal mixes, about 8% fat); no analysis of moong dal halwa was found. A halwa cooked drier is richer per 100 g than shown.',
    sources: [
      { cite: 'Cook with Manali, Moong dal halwa', url: 'https://www.cookwithmanali.com/moong-dal-halwa/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Moong dal halwa', url: 'https://www.vegrecipesofindia.com/moong-dal-halwa-recipe-halwa-recipes/' },
      { cite: 'Whisk Affair, Moong dal halwa (1 cup ghee to 1 cup dal): heavy ghee', url: 'https://www.whiskaffair.com/moong-dal-halwa/' },
      { cite: 'Itagi, Singh, Indiramma and Prakash 2013, Shelf stable multigrain halwa mixes, J Food Sci Technol 50(5):879, doi:10.1007/s13197-011-0423-z (moisture of cooked halwa, Table 4)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3722393/' },
      { cite: 'Pathan et al. 2023, Sci Rep, doi:10.1038/s41598-023-33802-y (soak water taken up, Table 1)' },
    ],
  },

  {
    id: 'atte-ke-ladoo',
    name: 'Atte ke ladoo',
    aliases: [
      'atte ke laddu', 'aate ke ladoo', 'aate ke laddu', 'atte ka ladoo', 'aate ka laddu', 'atta ladoo', 'atta laddu',
      'aata ladoo', 'atta ladu', 'gehun ke ladoo', 'gehu ke laddu', 'आटे के लड्डू', 'आटा लड्डू', 'गेहूं के आटे के लड्डू',
      'wheat flour ladoo', 'whole wheat ladoo', 'wheat ladoo', 'wheat laddu',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: false, // the added sugar is just under half the carbohydrate (about 49%); the rest is whole-wheat atta
    // Per 120 g atta: Veg Recipes of India (A) weighs its cup of atta at 120 g, and Indian Healthy Recipes (B) uses 1 cup
    // (120 g), so nothing is scaled. Sugar, ground before it goes in: 60 g (A, its own weight) and ½ cup + 2 tbsp
    // (B, 100 + 25.2 g; B names jaggery as the other choice); mean 92.6 g. B alone stirs in ⅓ cup chopped almonds and
    // cashews, split evenly (assumed): almonds at USDA's slivered cup, 108 g (no chopped measure), 18.0 g, and cashews
    // at USDA's dry-roasted cup, 137 g, 22.8 g; each at half. A alone adds 1 tbsp raisins (marked optional, but stirred
    // into the ladoo; USDA 145 g a cup, 9.1 g), at half. Cardamom ½ tsp (B, USDA 2 g a tsp), at half.
    batch: [['atta', 120], ['sugar', 92.6], ['almonds', 9.0], ['cashews', 11.4], ['raisins', 4.5], ['cardamom', 0.5]],
    cook: { bread: 'flour_sauteed' },
    // The ghee is structural: the atta is roasted deep in it and it holds the ladoo together. Normal: 65 g (A, its own
    // weight) and ¼ cup (B, 51.2 g; its "2 tbsp more if needed" is left out); the mean, 58.1 g. Heavy ×1.5 (assumed: site
    // searches of Ranveer Brar, Nisha Madhulika, Kunal Kapur, Archana's Kitchen and Maayeka turned up no sweet-shop or
    // festive atta ladoo with measured ghee).
    fat: { type: 'ghee', g: 58.1, heavy_factor: 1.5 },
    yield: {
      water_g: 0, moisture_pct: 3.6,
      how: 'No water goes in and the atta is roasted dry in the ghee, so the ladoo is taken to be 3.6% water, as USDA’s analysed plain shortbread (FDC 174967), the nearest food of flour, fat and sugar cooked dry (as for besan na ladoo and sukhdi).',
    },
    servings: [
      { unit: 'ladoo', label: '1 ladoo', share: 1 / 10, source: 'Veg Recipes of India and Indian Healthy Recipes: 10 ladoos each from 120 g atta' },
    ],
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Atta laddu (wheat ladoo)', url: 'https://www.vegrecipesofindia.com/atta-ladoo-recipe/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Atta ladoo', url: 'https://www.indianhealthyrecipes.com/atta-ladoo-recipe-wheat-flour-laddu/' },
    ],
  },

  {
    id: 'churma',
    name: 'Churma',
    aliases: [
      'choorma', 'rajasthani churma', 'meetha churma', 'baked churma', 'wheat churma', 'rajasthani sweet churma',
      'चूरमा', 'राजस्थानी चूरमा', 'बाटी का चूरमा', 'मीठा चूरमा', 'sweet crushed baati', 'sweet wheat crumble',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: false, // the added sugar is just under half the carbohydrate (about 45%); the rest is whole wheat
    // Baked dough only, as the brief asks (a churma of deep-fried dough fists is a fried item with no published fat
    // figure; Archana's Kitchen's own dal baaple churma page fries them and is not used). Both recipes bake whole-wheat
    // dough, grind it coarse and mix in ghee, sugar and nuts. Per 120 g atta, Archana's Kitchen's churma (A, Dhara Shah,
    // baked 15 + 15 minutes): 1 cup atta, ¼ cup semolina (USDA 167 g a cup), 4 tbsp melted ghee and ½ cup caster sugar
    // (USDA granulated, 200 g a cup), 1 tbsp each of chopped almonds (USDA slivered, 108 g a cup) and pistachios (USDA
    // 123 g a cup). A puts its ghee both into the dough and into the ground churma without saying how much where, so it
    // is split evenly (assumed): 25.6 g in the dough, 25.6 g stirred in. Spice Up the Curry (B) grinds 4 of the baati from
    // its own dal bati recipe, which makes 12–13 (the middle, 12.5) from 1½ cups atta, 6 tbsp ghee, ¼ tsp baking soda
    // (USDA 4.6 g a tsp) and 7–8 tbsp water, baked 40–45 minutes: so 57.6 g atta, 24.6 g dough ghee, 0.37 g soda and 36 g
    // water, scaled ×2.083 to 120 g atta. Into them go 4 tbsp ghee, ¼ cup powdered sugar (USDA powdered, 120 g a cup,
    // as tier 1's sweets count it; 30 g), ¼ tsp cardamom (USDA 2 g a tsp) and 6–7 each of almonds (USDA 1.2 g each) and
    // pistachios (USDA 0.7 g a kernel), the middle 6.5. Dough ghee: 25.6 g (A) and 51.2 g (B); mean 38.4 g. Sugar: 100 g
    // (A) and 62.5 g (B); mean 81.25 g. Almonds 6.75 and 16.25 g, mean 11.5 g; pistachios 7.7 and 9.5 g, mean 8.6 g.
    // Semolina (A) and soda and cardamom (B) count at half. B's salt is "to taste" and A puts none in its churma dough,
    // so none is counted. The nuts B sprinkles on top are a garnish, left out.
    batch: [
      ['atta', 120], ['semolina', 20.9], ['ghee_in_dough', 38.4], ['baking_soda', 0.38], ['sugar', 81.25],
      ['almonds', 11.5], ['pistachios', 8.6], ['cardamom', 0.52],
    ],
    cook: { bread: 'flour_baked' },
    // The ghee stirred into the ground baati is structural: it binds and moistens the crumbs. Normal: 25.6 g (A, half of
    // its 4 tbsp, assumed split) and 4 tbsp (B, 51.2 g, ×2.083 = 106.7 g); the mean, 66.15 g. Heavy ×1.5 (assumed: no
    // halwai or festive churma with measured ghee was found).
    fat: { type: 'ghee', g: 66.15, heavy_factor: 1.5 },
    yield: {
      base_g: 305.6,
      water_g: 75,
      how: 'The dough (atta, semolina, dough ghee and soda, 179.7 g, plus B’s 7–8 tbsp water ×4/12.5 ×2.083 = 75 g, used for A too since A gives no amount; 254.7 g) loses 20% in the oven, as the baati in breads.mjs: FSANZ AUSNUT’s weight-change factor for scones and for short-crust and flaky biscuits, baked from raw ingredients, −20%, and Bognár 2002 (Table 31) short-crust biscuits, 0.80 (the category is assumed). That gives 203.7 g of baked dough. The sugar, nuts and cardamom stirred in afterwards keep their weight (101.9 g). Given as base_g because the ghee stirred in after baking must not lose 20%. About 11% water as eaten (no analysed churma found).',
    },
    servings: [
      { unit: 'serving', label: '1 serving', share: 1 / 6.25, source: 'Spice Up the Curry: 3 servings from 4 baati (57.6 g atta), 6.25 per 120 g atta' },
    ],
    estimated: 'The oven weight loss borrows the factor for scones and short-crust biscuits, and one recipe’s ghee is split between dough and churma by assumption; no analysed churma was found.',
    sources: [
      { cite: "Archana's Kitchen (Dhara Shah), Baked stuffed baati with churma and panchratna dal (the churma)", url: 'https://www.archanaskitchen.com/recipe/baked-stuffed-baati-with-churma-and-panchratna-dal-recipe' },
      { cite: 'Spice Up the Curry (Kanan Patel), Churma recipe', url: 'https://www.spiceupthecurry.com/churma-recipe/' },
      { cite: 'Spice Up the Curry (Kanan Patel), Dal bati: the baati the churma is ground from', url: 'https://www.spiceupthecurry.com/dal-bati-recipe/' },
      { cite: 'FSANZ AUSNUT 2011–13 recipe weight-change factors: scones, baked from raw ingredients, −20% (short-crust and flaky biscuits, baked, also −20%)' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents, Table 31: biscuits (short crust paste), baked, yield 0.80' },
    ],
  },

  {
    id: 'thekua',
    name: 'Thekua',
    aliases: [
      'thekwa', 'thekuwa', 'khajuria', 'khajoor thekua', 'bihari thekua', 'chhath thekua', 'gud thekua', 'thekua mithai',
      'ठेकुआ', 'ठेकुवा', 'खजूरिया', 'बिहारी ठेकुआ', 'bihari fried wheat cookie', 'fried wheat jaggery cookie',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: false, // jaggery and sugar are about 40% of the carbohydrate; the rest is whole-wheat atta
    // Per 157.5 g atta, Veg Recipes of India's batch (A), which weighs its 1¼ cups at 155–160 g (the middle) and also
    // weighs its ghee (3 tbsp, 25 g) and jaggery (½ cup, 85 g); Hebbar's Kitchen (B, 1¾ cups, 210 g) is scaled ×0.75.
    // Ghee rubbed into the dough (part of the thekua): 25 g (A) and 3 tbsp (B, 38.4 g, ×0.75 = 28.8 g); mean 26.9 g.
    // Sweetener, each at half since each recipe uses one: A's jaggery, 85 g, and B's sugar, ½ cup (100 g, ×0.75 = 75 g).
    // Coconut, each at half: 1 tbsp fresh grated (A; USDA shredded raw coconut 80 g a cup, 5 g) and 3 tbsp grated dry
    // coconut (B; USDA shredded desiccated coconut 93 g a cup, as tier 1 counts it, 17.4 g, ×0.75 = 13.1 g). Fennel seed
    // 1 tsp in both (USDA 2 g a tsp) and cardamom ½ tsp in both (USDA 2 g a tsp). B alone: 2 tbsp fine semolina (USDA
    // 167 g a cup, 20.9 g, ×0.75 = 15.7 g), at half. A alone: a pinch of salt (0.4 g), at half. The water the jaggery or
    // sugar is melted in (¼ cup in A; ½ cup in B, ×0.75 = 90 ml; mean 75 g) goes in the yield. B adds its sugar water
    // "as required"; all of it, and so all 75 g of the sugar, is taken as used (assumed).
    batch: [
      ['atta', 157.5], ['ghee_in_dough', 26.9], ['jaggery', 42.5], ['sugar', 37.5], ['coconut_fresh', 2.5],
      ['coconut_dry', 6.55], ['semolina', 7.85], ['fennel_seed', 1.75], ['cardamom', 0.875], ['salt', 0.2],
    ],
    cook: { bread: 'flour_sauteed' },
    // Deep-fried: the thekua's TOTAL fat, % of the weight as eaten, from the one lab analysis found: Dangal et al. 2021
    // made thekua from white wheat flour, semolina, sugar, refined sunflower oil (the only oil the study lists) and
    // water; its mix carries about 12% fat (20 g oil in 170 g), against 27% analysed in the fried thekua. Only the plain
    // wheat control (sample A, 27.05% crude fat) is used: the study's other set swaps 6.25% of the flour for germinated
    // finger millet, a different recipe, so it is a neighbour and not applied. One published figure, so light is 0.8× and
    // heavy 1.25× it (assumed, RECIPE-SPEC). "Oil" with no kind in both recipes (B also allows ghee), so sunflower oil,
    // the oil the study used.
    fat: { type: 'sunflower_oil', total_fat_pct: { light: 21.64, normal: 27.05, heavy: 33.81 } },
    yield: {
      water_g: 75, moisture_pct: 4.12,
      how: 'Fried crisp, so the thekua is taken to be 4.12% water, the analysed plain wheat control (Dangal et al. 2021, Table 4, sample A). The water that went in (75 g, mean of the two recipes) feeds the build’s check.',
    },
    servings: [
      { unit: 'thekua', label: '1 thekua', share: 1 / 10.5, source: "Hebbar's Kitchen: 14 thekua from 210 g atta, 10.5 per 157.5 g" },
      { unit: 'thekua', label: '1 small thekua', share: 1 / 20, source: 'Veg Recipes of India: 20 thekua from 157.5 g atta' },
    ],
    estimated: 'The fat and water come from one lab study of thekua made with white flour and sugar; home thekua of atta and jaggery may take up more or less oil, and the light and heavy levels (two samples from that one study) barely differ.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Thekua (Chhath puja sweet)', url: 'https://www.vegrecipesofindia.com/thekua-recipe/' },
      { cite: "Hebbar's Kitchen, Thekua (Bihari khasta thekua, khajur)", url: 'https://hebbarskitchen.com/bihari-thekua-recipe-khajur-recipe/' },
      { cite: 'Dangal A, Dhakal A et al. 2021, Preparation and quality evaluation of thekua incorporated with germinated finger millet (ragi) flour, J Food Technol Res 8(2):50–57, doi:10.18488/journal.58.2021.82.50.57 (Table 4: crude fat and moisture of fried thekua)', url: 'https://archive.conscientiabeam.com/index.php/58/article/view/1613' },
    ],
  },
];
