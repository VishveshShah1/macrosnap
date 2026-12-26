// Tier 1, Gujarati: mixed and leafy shaak, and the methi muthiya family. Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier1/shaak-mixed.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g a tablespoon, salt 6 g a teaspoon, an Indian green chilli about 4 g, a garlic clove 3 g, and so
// on); any other measure names its USDA food. Dhana jeeru (coriander-cumin powder) is counted as half coriander and
// half cumin, as the pilot does (assumed split).

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

export const NEW_INGREDIENTS = {
};

export const DISHES = [
  {
    id: 'methi-bateta-nu-shaak',
    name: 'Methi bateta nu shaak',
    aliases: [
      'methi bateta nu shak', 'methi bataka nu shaak', 'methi batata nu shaak', 'methi bateta', 'methi bataka',
      'methi batata', 'fenugreek leaves and potato', 'aloo methi', 'aloo methi sabzi', 'methi aloo', 'methi aloo sabzi', 'potato fenugreek sabzi',
      'fenugreek potato curry', 'મેથી બટેટાનું શાક', 'મેથી બટાકાનું શાક', 'आलू मेथी', 'आलू मेथी की सब्जी', 'मेथी आलू',
    ],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 750 g potatoes as bought, Sanjana Feasts' batch (A), which weighs both its potatoes and its methi;
    // Indiaphile (B, 1 lb = 453.6 g potatoes) is scaled ×1.653. Both cook the potatoes whole in their skins (B boils
    // them, A microwaves them, counted as steaming in the peel) and peel them afterwards: Bognár 2002 gives the
    // edible part of a potato boiled or steamed in its peel as 0.80 of the raw weight, so 600 g of cooked, peeled
    // potato. Methi leaves: 100 g (A) and "about 1 cup" (B, USDA raw spinach 30 g a cup, 49.6 g scaled). Cumin seed
    // 1 tsp in both. B alone: ½ tsp turmeric and ½ tsp dhana jeeru, at half. A alone: 1 tsp mustard seed, 2 garlic
    // cloves, and a 4 cm piece of fresh turmeric, counted as raw ginger (USDA has no fresh turmeric; both are fresh
    // rhizomes) at 6 g an inch (assumed), each at half; and 1 large tomato (USDA large, 182 g) at half. Green chilli:
    // 2–3 (A, taken as 2.5) and 1 (B). Chilli powder ½ tsp in both (optional in A, counted). Salt: ½ tsp (A) and ¾ tsp
    // (B). Left out: hing (A) and A's optional garam masala (½ tsp, no USDA entry).
    batch: [
      ['potato', 600, 'potato_boiled_skin'], ['methi_leaves', 74.8], ['tomato', 91], ['ginger', 4.7], ['garlic', 3],
      ['green_chilli', 8.3], ['turmeric', 1.24], ['chilli_powder', 1.2], ['cumin', 3.22], ['coriander_powder', 0.37],
      ['mustard_seed', 1], ['salt', 5.2],
    ],
    cook: { veg: 'veg_stirfry', leafy: 'greens_stirfry' },
    rf: { tomato: 'tomato_fried' },
    // Oil: 2 tbsp in both (27.2 g; B's ×1.653 is 45.0 g); the mean, 36.1 g, 4.8% of the potatoes. A names "oil or
    // ghee" and B oil of no kind, so groundnut oil. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 36.1, heavy_factor: 2 },
    yield: {
      factors: { methi_leaves: 0.84, tomato: 0.76, ginger: 0.76, garlic: 0.76, green_chilli: 0.76 },
      how: 'The potato is already its cooked, peeled weight (Bognár 2002: potato boiled or steamed in its peel, edible part 0.80 of the raw weight), and it is only tossed in the pan afterwards. Methi keeps 84% (Bognár 2002, spinach stewed without other ingredients, 0.84 ± 0.03); tomato and the aromatics keep 76% (Bognár 2002, fruit vegetables stewed, 0.76 ± 0.09); spices and salt keep all of theirs. Neither recipe adds water beyond a splash if it sticks.',
    },
    servings: [katori(132, 'about 0.66 g/ml: USDA boiled potato, 156 g a cup')],
    estimated: 'Methi leaves are counted as spinach (USDA has no fenugreek leaves). They are about a tenth of the dish, so vitamins A and K and folate are the least certain numbers.',
    sources: [
      { cite: 'Sanjana Feasts, 20-minute aloo methi', url: 'https://www.sanjanafeasts.co.uk/2021/03/20-minute-aloo-methi/' },
      { cite: 'Indiaphile, Aloo methi (methi batata nu shaak)', url: 'https://indiaphile.info/wprm_print/17545' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): potato with peel, boiled and steamed (edible part); spinach stewed; fruit vegetables stewed' },
    ],
  },

  {
    id: 'mix-vegetable-shaak',
    name: 'Mix vegetable shaak',
    aliases: [
      'mix veg shaak', 'mix vegetable shak', 'mixed vegetable shaak', 'mix veg nu shaak', 'mix shaak',
      'mix veg sabji', 'mixed vegetable sabzi', 'gujarati mix veg', 'gujarati mixed vegetables', 'મિક્સ વેજ શાક',
      'મિક્સ શાક', 'मिक्स वेज सब्जी', 'मिक्स वेज',
    ],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Both recipes count their vegetables in cups (USDA cup weights: potato 150 g, carrot chopped 128 g, cauliflower
    // 107 g, green beans 100 g, peas 145 g, corn 145 g, brinjal cubes 82 g; ivy gourd has no USDA measure, so the
    // towelgourd's 95 g is used, and cluster beans take the green beans' 100 g). Per 775 g of vegetables, J Cooking
    // Odyssey's six cups (A: potato, carrot, cauliflower, green beans, peas, sweetcorn); Zayka Ka Tadka's Gujarati mix
    // veg (B: six cups of French beans, peas, cluster beans, ivy gourd, brinjal and potato, 672 g) is scaled ×1.153.
    // Vegetables only one recipe uses count at half. Tomato: 1 cup chopped (A, 180 g) and 2 grated (B, USDA medium
    // 123 g each). A alone: 1 cup chopped onion (160 g), 2 tbsp minced garlic (USDA 2.8 g a tsp, 16.8 g), 2 green
    // chillies, 1 tsp turmeric, each at half. B alone: 1 tsp mustard seed, at half. Cumin: 1 tbsp seed plus the cumin
    // half of 2 tbsp dhana jeeru (A), and 1 tsp seed plus 1 tsp roasted cumin powder (B). Coriander powder: the other
    // half of A's dhana jeeru, and 2 tsp (B). Chilli powder 1 tbsp (A) and 1 tsp (B). Salt: 1 tbsp (A, 18 g); B says
    // to taste, so A's is used for both. Coriander leaves: A's 2 tbsp (USDA ¼ cup = 4 g); B's "a handful" has no
    // weight, so A's is used. Left out: hing (B), A's kasoori methi (1 tbsp dried, about 1 g, optional in its notes;
    // no USDA entry) and ½ tsp garam masala (no USDA entry).
    batch: [
      ['potato', 161.5, 'potato_boiled'], ['carrot', 64], ['cauliflower', 53.5], ['green_beans', 107.7], ['peas', 156.1],
      ['corn', 72.5], ['cluster_beans', 57.7], ['ivy_gourd', 54.8], ['brinjal', 47.3], ['tomato', 231.9],
      ['onion', 80], ['garlic', 8.4], ['green_chilli', 4], ['cumin', 8.72], ['coriander_powder', 4.78],
      ['chilli_powder', 3.74], ['turmeric', 1.5], ['mustard_seed', 1.15], ['salt', 18], ['coriander_leaves', 2],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: ¼ cup (A, 54.4 g) and 2 tbsp (B, 27.2 g; ×1.153 is 31.4 g); the mean, 42.9 g, 5.5% of the vegetables. No
    // kind named, so groundnut oil. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 42.9, heavy_factor: 2 },
    yield: {
      factors: {
        carrot: 0.96, cauliflower: 0.92, green_beans: 0.93, cluster_beans: 0.93, peas: 0.92, corn: 0.96,
        brinjal: 0.8, ivy_gourd: 0.76, tomato: 0.76, garlic: 0.76, green_chilli: 0.76, onion: 0.87,
      },
      how: 'Each vegetable keeps its own share, all from Bognár 2002 stewed with salt and spice unless noted: carrot 0.96 ± 0.01, cauliflower 0.92 ± 0.02, green beans 0.93 ± 0.02 (also used for cluster beans), green peas 0.92 ± 0.02, egg-plants stewed 0.80 ± 0.05, fruit vegetables stewed 0.76 ± 0.09 for tomato, ivy gourd, garlic and chilli. Corn kernels 0.96 (FSANZ weight-change factor, corn kernels boiled or steamed −4%) and onion 0.87 (FSANZ, onion cooked transparent −13%). Peeled potato keeps all of its weight (Bognár: potato without peel boiled 1.00). Spices and salt keep theirs. The ¼ cup of water in A (B only steams under a lid) is within those factors, which Bognár gives without cooking water.',
    },
    servings: [katori(154, 'about 0.77 g/ml: USDA mixed vegetables, cooked and drained, 182 g a cup')],
    estimated: 'B’s cluster beans and ivy gourd have no USDA entry and are counted as green beans and towelgourd; each is about a fourteenth of the vegetables.',
    sources: [
      { cite: 'J Cooking Odyssey, Indian vegetable curry (mixed vegetable shaak)', url: 'https://www.jcookingodyssey.com/wprm_print/indian-vegetable-curry' },
      { cite: 'Zayka Ka Tadka (Shraddha Thakrar), Gujarati style mix veg sabji', url: 'https://www.zaykakatadka.com/recipe/gujarati-style-mix-veg-sabji' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): carrot, cauliflower, green beans, green peas, egg-plants and fruit vegetables stewed; potato boiled' },
      { cite: 'FSANZ AUSNUT weight-change factors: corn kernels boiled or steamed −4%; onion cooked transparent −13%' },
    ],
  },

  {
    id: 'kobi-gajar-no-sambharo',
    name: 'Kobi gajar no sambharo',
    aliases: [
      'kobi gajar sambharo', 'kobi gajar nu sambharo', 'kobi no sambharo', 'cabbage carrot sambharo', 'cabbage sambharo',
      'gujarati cabbage sambharo', 'cobi gajar sambharo', 'patta gobhi gajar sambharo', 'cabbage carrot stir fry gujarati', 'quick stir-fried cabbage and carrot',
      'કોબી ગાજરનો સંભારો', 'કોબીનો સંભારો', 'पत्ता गोभी गाजर का संभारा', 'गोभी गाजर संभारो', 'sambharo'],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g cabbage, Mayuri's Jikoni's batch (A), which weighs its cabbage; Indiaphile (B: ½ cabbage, counted as
    // half of USDA's medium head, 908 g, so 454 g; piece size assumed) is scaled ×1.101. Carrot: 2 medium (A) and 1
    // (B), USDA medium 61 g each (piece size assumed). Green chilli: 2 (A) and 1 serrano (B, its first choice; USDA
    // 6.1 g a pepper). Mustard seed ½ tsp and turmeric ¼ tsp in both. Salt: ¾–1 tsp (A, taken as ⅞ tsp, 5.25 g) and
    // 2 tsp (B). Lemon juice: 1 tbsp (A) and 2 tbsp (B), USDA 244 g a cup. A alone: ¼ tsp fenugreek seed, 1 tsp sugar
    // and 2 tbsp coriander leaves (USDA ¼ cup = 4 g), each at half. Left out: hing (both) and B's optional curry
    // leaves.
    batch: [
      ['cabbage', 500], ['carrot', 94.6], ['green_chilli', 7.35], ['mustard_seed', 1.05], ['turmeric', 0.79],
      ['fenugreek_seed', 0.46], ['sugar', 2.1], ['lemon_juice', 24.4], ['coriander_leaves', 1], ['salt', 9.23],
    ],
    cook: { veg: 'veg_stirfry' },
    // Oil: 2 tbsp (A, 27.2 g) and 1 tbsp (B, 13.6 g; ×1.101 is 15.0 g); the mean, 21.1 g, 4.2% of the cabbage. No kind
    // named, so groundnut oil. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 21.1, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -30,
      how: 'Everything that goes in, with the oil, loses 30% as eaten: FSANZ AUSNUT weight-change factor for cabbage and bok choy, stir fried (−30%), applied to the carrot cooked in the same pan too (assumed). Neither recipe adds water: A covers the pan for 3–4 minutes, B covers it and then cooks off the liquid.',
    },
    servings: [katori(127, 'about 0.63 g/ml: USDA boiled shredded cabbage, 75 g a half cup')],
    sources: [
      { cite: "Mayuri's Jikoni, Gujarati sambharo (cabbage and carrot)", url: 'https://mayuris-jikoni.com/2014/09/29/436-gujarati-sambharo/' },
      { cite: 'Indiaphile, Cabbage sauté with mustard and asafoetida (sambharo)', url: 'https://indiaphile.info/cabbage-saute-with-mustard-and-asafoetida-sambharo/' },
      { cite: 'FSANZ AUSNUT weight-change factors: cabbage and bok choy, stir fried, −30%' },
    ],
  },

  {
    id: 'bharelu-shaak',
    name: 'Bharelu shaak',
    aliases: [
      'bharelu shak', 'bharelu shaak gujarati', 'bharela ringan bateta', 'bharela ringan bateta nu shaak',
      'bharela ringna bateta nu shaak', 'bharela ringana bateta nu shaak', 'bharela ringan batata nu shaak',
      'ringan batata nu bharelu shaak', 'kathiyawadi bharelu shaak', 'stuffed ringan bateta kanda marcha', 'stuffed brinjal and potato curry',
      'stuffed eggplant potato curry', 'bharwa baingan aloo', 'bharwan aloo baingan', 'ભરેલું શાક', 'ભરેલા રીંગણ બટેટાનું શાક',
      'भरवां बैंगन आलू', 'भरवा आलू बैंगन',
    ],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 600 g of brinjal and potato as bought, Cooking Carnival's stovetop batch (A: 300 g baby brinjal and 300 g baby
    // potatoes, both weighed, both stuffed). Zayka Ka Tadka's Kathiyawadi bharelu shaak (B) counts 3 brinjals and 2
    // potatoes: brinjals at 45.8 g each, from Indian Healthy Recipes' "6 small = 250–300 g" (size assumed: B gives
    // none), potatoes at the spec's Indian medium, 125 g; 387.5 g, so B is scaled ×1.548. Both peel their potatoes:
    // less USDA's skin share (one skin 38 g of a 213 g medium potato), so 246.5 g (A) and 318.0 g (B). Onion: 1 cup
    // sliced (A, USDA 115 g) and 1 medium (B, optional, counted; USDA 110 g). Tomato: 1 cup chopped (A, 180 g) and 1
    // (B, USDA medium 123 g). Garlic: 2 tbsp crushed (A, USDA 2.8 g a tsp) and 2 cloves (B, optional, counted). Peanuts:
    // ¼ cup crushed (A) and 2 tbsp ground (B), counted as dry-roasted (assumed), USDA 146 g a cup. Dhana jeeru, 3 tbsp
    // in A, is half coriander and half cumin; B has 1 tsp coriander powder and 1 tsp roasted cumin powder plus ½ tsp
    // cumin seed. Chilli powder 2 tbsp (A) and 1 tsp (B). Turmeric ¼ tsp (A) and ½ tsp (B). A alone, at half: ¼ cup
    // besan and 2 tbsp jaggery (USDA brown sugar packed, 4.6 g a tsp). B alone, at half: 2 tbsp ground sesame (USDA
    // 9 g a tbsp), 1 green chilli and ½ tsp mustard seed. Coriander leaves: A's "1 bunch" has no weight, so it is taken
    // from the same author's Instant Pot version, 1½ cups (USDA ¼ cup = 4 g) per 900 g of vegetables, 16 g per 600 g
    // (assumed); B's "handful" takes A's amount. Salt: both say to taste, so about 1% of the dish as eaten (salt
    // assumed). Left out: garam masala (1 tsp in A, ½ tsp in B; no USDA entry) and hing.
    batch: [
      ['brinjal', 256.4], ['potato', 282.3, 'potato_boiled'], ['onion', 142.7], ['tomato', 185.2], ['besan', 11.5],
      ['peanuts_roasted', 25.3], ['sesame', 13.9], ['coriander_leaves', 16], ['coriander_powder', 5.44], ['cumin', 7.16],
      ['chilli_powder', 6.79], ['turmeric', 1.54], ['garlic', 13.05], ['green_chilli', 3.1], ['mustard_seed', 0.77],
      ['jaggery', 13.8], ['salt', 10.3],
      // A mixes 2 tbsp oil (27.2 g) into the stuffing and B none; at half, 13.6 g. Oil inside the filling sits in the
      // base, as in bharela-ringan, and does not change with the light, normal and heavy levels.
      ['oil_in_base', 13.6],
    ],
    cook: { veg: 'veg_boiled', flour: 'flour_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // Cooking oil: 4 tbsp (A, 54.4 g) and 2 tbsp (B, 27.2 g; ×1.548 is 42.1 g); the mean, 48.3 g. Neither names a
    // kind, so groundnut oil. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 48.3, heavy_factor: 2 },
    yield: {
      water_g: 237,
      eaten_change_pct: -20,
      how: 'Everything that goes in, with the oil and A’s 1 cup of water (USDA 237 g; B adds water "as required", so A’s amount), weighs 20% less as eaten: FSANZ AUSNUT weight-change factor for stuffed vegetables and vegetable dishes from raw ingredients, pan-fried (−20%). A simmers covered for about 10 minutes; B pressure-cooks.',
    },
    servings: [katori(108, 'about 0.54 g/ml, judged: halfway between USDA boiled eggplant cubes (99 g a cup, 0.42 g/ml) and boiled potato (156 g a cup, 0.66 g/ml), as the dish is about half each')],
    estimated: 'B’s brinjal size, its potato size and A’s coriander leaves are assumed, and salt is assumed at 1%. Neither recipe stuffs onion (kanda) or chillies (marcha): A cooks sliced onion in the gravy and B grinds onion and chilli into the masala; B also chops its potatoes instead of stuffing them.',
    sources: [
      { cite: 'Cooking Carnival, Bharela ringana bateta nu shaak (stovetop)', url: 'https://www.cookingcarnival.com/wprm_print/bharela-ringana-bateta-nu-shaak' },
      { cite: 'Zayka Ka Tadka (Shraddha Thakrar), Kathiyawadi ringan batata nu bharelu shaak', url: 'https://www.zaykakatadka.com/recipe/kathiyavadi-ringan-batata-nu-bharelu-shaak/' },
      { cite: 'Cooking Carnival, Instant Pot stuffed eggplant potato curry (coriander leaves only)', url: 'https://www.cookingcarnival.com/instant-pot-stuffed-eggplant-potato-curry/' },
      { cite: 'Indian Healthy Recipes, Eggplant curry: 250–300 g = 6 small eggplants (the piece size)', url: 'https://www.indianhealthyrecipes.com/eggplant-curry/' },
      { cite: 'FSANZ AUSNUT weight-change factors: stuffed vegetables and vegetable dishes from raw ingredients, pan-fried, −20%' },
    ],
  },

  {
    id: 'methi-muthiya-steamed',
    name: 'Methi muthiya, steamed and tempered',
    aliases: [
      'steamed methi muthiya', 'steamed methi muthia', 'methi muthiya steamed', 'methi na bafela muthiya',
      'bafela methi muthiya', 'vagharela methi muthiya', 'bajra methi muthiya', 'bajra methi na muthiya',
      'bajre methi ke muthiya', 'મેથીના બાફેલા મુઠીયા', 'બાજરી મેથીના મુઠીયા', 'स्टीम्ड मेथी मुठिया', 'बाजरा मेथी मुठिया', 'methi muthiya'],
    group: 'Farsan, steamed',
    processing: 'processed',
    refined_carbs: false, // whole-grain flours carry most of the carbohydrate; white rice and sugar are a small part
    // Per 238 g of flour, Mayuri's Jikoni's bajra methi muthiya (A: 2 cups bajra flour, USDA millet flour 119 g a cup).
    // Zayka Ka Tadka's (Bharti Mehta) steamed methi muthiya (B) uses ½ cup each of maize flour (USDA whole-grain corn
    // flour 117 g a cup), besan (92 g), jowar flour (USDA sorghum flour 121 g) and atta (120 g), 225 g in all, so B is
    // scaled ×1.058. Each flour is in one recipe only, so each counts at half; the total stays 238 g. B alone: 1 cup
    // cooked rice (USDA 158 g a cup), counted as dry rice at USDA's 2.81 cooked-to-raw ratio (by energy), at half
    // (29.8 g dry, 83.6 g cooked); 1 cup coriander leaves (USDA ¼ cup = 4 g) at half; ½ tsp cumin seed at half; 5 dry
    // red chillies (USDA sun-dried hot chile, 0.5 g each), counted as chilli powder, at half. A alone: ¼ tsp fenugreek
    // seed at half; garlic, 1 tsp paste in the dough (USDA 2.8 g a tsp) and 2–3 cloves in the tempering (taken as
    // 2.5), at half. Methi leaves: 1 cup (A) and 3 cups (B), USDA raw spinach 30 g a cup. Yogurt: ½ cup sour yogurt (A)
    // and 1 cup curd (B), 245 g a cup. Ginger and green chilli paste: 1 tsp each (A); B's 2 tsp of ginger-chilli paste
    // is split evenly (assumed split); ginger at USDA raw ginger's 2 g a tsp, chilli at USDA green chilli's 75 g a half
    // cup chopped (3.1 g a tsp). Lemon juice: 1 tbsp (A) and half a lemon (B, USDA 48 g of juice a lemon). Salt: 1–1¼
    // tsp (A, taken as 1⅛ tsp, 6.75 g); B says to taste, so A's amount. Sugar 1 tsp (A) and 2 tsp (B). Turmeric ¼ tsp in
    // both. Mustard seed ½ tsp in both. Sesame: 1 tbsp in A's tempering (USDA 9 g a tbsp) and 1½ tsp in B (dough and
    // tempering). Leavening: ¼ tsp baking soda (A, 4.6 g a tsp); B's 1 packet of fruit salt is a 5 g sachet holding
    // 2.91 g of sodium bicarbonate (Open Beauty Facts barcode 8901571010790), counted as baking soda as gujarati.mjs
    // does; its 2.04 g of citric acid and B's pinch of soda (no amount) are left out. Water: 1–2 tbsp (A, taken as
    // 1½; USDA water 29.6 g a fl oz, 14.8 g a tbsp) and 1 tbsp (B). Oil in the dough is part of the muthiya: 1 tbsp
    // (A, 13.6 g) and 2 tbsp (B, 28.8 g scaled); mean 21.2 g. Left out: A's ¼ tsp ajwain, hing (both, optional in A)
    // and B's optional 1 tsp achar masala (no USDA entries).
    batch: [
      ['bajra_flour', 119], ['maize_flour', 30.94], ['besan', 24.33], ['jowar_flour', 32], ['atta', 31.73],
      ['rice_cooked', 29.76], ['methi_leaves', 62.6], ['yogurt', 190.8], ['coriander_leaves', 8.46], ['ginger', 2.06],
      ['green_chilli', 3.22], ['garlic', 5.15], ['chilli_powder', 1.32], ['sesame', 6.88], ['mustard_seed', 1.03],
      ['fenugreek_seed', 0.46], ['cumin', 0.56], ['turmeric', 0.77], ['salt', 6.75], ['sugar', 6.54],
      ['lemon_juice', 20.3], ['baking_soda', 2.11], ['oil_in_dough', 21.2],
    ],
    cook: { bread: 'flour_boiled', flour: 'flour_boiled', leafy: 'greens_boiled', veg: 'veg_steamed', dairy: 'milk_heated' },
    // The tempering the steamed slices are tossed in is the oil level: 2 tbsp (A, 27.2 g) and 1 tbsp (B, 14.4 g
    // scaled); mean 20.8 g. No kind named, so groundnut oil. Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'groundnut_oil', g: 20.8, heavy_factor: 2 },
    yield: {
      water_g: 72.7,
      loss_pct: 0,
      how: 'Everything plus the water: the 18.9 g kneaded into the dough (mean of A and B) and the 53.8 g the half share of B’s cooked rice already holds (83.6 g cooked from 29.8 g dry). The steamed logs keep their weight (FSANZ AUSNUT weight-change factors: cake-type desserts and puddings, steamed, +1%), as for khaman and dudhi muthiya; the short toss in the tempering is taken to change nothing (assumed).',
    },
    servings: [{ unit: 'serving', label: '1 serving', share: 1 / 4, source: "Mayuri's Jikoni: 4 servings from 238 g bajra flour" }],
    estimated: 'Methi leaves are counted as spinach (USDA has no fenugreek leaves) and bajra as USDA’s unnamed millet flour. Methi is about a tenth of the dough, so vitamin K and folate are the least certain numbers.',
    sources: [
      { cite: "Mayuri's Jikoni, Bajra methi muthiya", url: 'https://mayuris-jikoni.com/wprm_print/bajra-methi-muthiya-bajre-methi-ke-muthiya' },
      { cite: 'Zayka Ka Tadka (Bharti Mehta), Steamed methi muthiya', url: 'https://www.zaykakatadka.com/recipe/methi-muthiya-steamed-methi-muthiya/' },
      { cite: 'Open Beauty Facts barcode 8901571010790: ENO fruit salt, 5 g sachet, 2.91 g sodium bicarbonate' },
      { cite: 'FSANZ AUSNUT weight-change factors: cake-type desserts and puddings, steamed, +1%' },
    ],
  },
];
