// Tier 4, everything else: Bengali vegetarian dishes. Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier4/bengali-veg.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 4.5 g a teaspoon and 13.6 g a tablespoon, mustard oil included; ghee 4.3 g and 12.8 g; salt 6 g and sugar
// 4.2 g a teaspoon; turmeric 3.0 g, chilli powder and coriander powder 1.8 g, cumin 2.1 g, mustard seed 2.0 g and
// fenugreek seed 3.7 g a teaspoon; an Indian green chilli about 4 g; cups of 240 ml); any other measure names its USDA
// food. Bong Eats weighs nearly everything in grams, so it is recipe A wherever it has the dish. A dried red chilli is
// counted as 0.5 g of chilli powder (assumed, as tiers 1 and 2 do). Ginger paste is counted as ginger (assumed: a paste
// of fresh ginger with little water). Left out, and named in each dish: hing, garam masala, nigella seed (kalonji, no
// USDA entry), radhuni (wild celery seed, no USDA entry), bay leaves and the whole spices of a tempering (cinnamon,
// cardamom, cloves), each under about 1 g a batch or with no USDA entry. "Oil" with no kind is sunflower oil (tier 4,
// assumed), but where one recipe names mustard oil for the same step and the other says only oil, the named fat is
// taken (RECIPE-SPEC, averaging rule 8).
//
// Potatoes weighed before peeling lose USDA's skin share, one skin of 38 g (SR Legacy 170032) from a 213 g medium
// (170028), as tiers 1 and 2 do.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

const BOGNAR = 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03)';
const SKIN = 'USDA SR Legacy 170032 and 170028: one potato skin, 38 g, from a 213 g medium potato (the peel share)';
const SOAK = 'Pathan et al. 2023, Sci Rep, doi:10.1038/s41598-023-33802-y, Table 1: untreated chickpeas take up 77% of their dry weight in a 9-hour soak (the figure as RECIPE-SPEC.md gives it)';

export const DISHES = [
  {
    id: 'aloo-posto',
    name: 'Aloo posto',
    aliases: [
      'alu posto', 'aloo posta', 'alu posta', 'aloo poshto', 'alur posto', 'aloor posto', 'aloo posto bengali',
      'bengali aloo posto', 'আলু পোস্ত', 'आलू पोस्तो', 'आलू पोस्ता', 'potatoes in poppy seed paste',
      'potato poppy seed curry', 'aloo khus khus', 'aloo khaskhas',
    ],
    group: 'Bengali',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g potatoes as weighed, before peeling: Bong Eats (A) weighs 500 g and Veg Recipes of India (B) 300 g (2
    // large), so B is scaled ×1.6667. Both peel them, so the batch has 500 g less the skin share: 410.8 g. Poppy seed:
    // 50 g (A) and 3 tbsp (B, USDA 8.8 g a tbsp, 26.4 g; ×1.6667 = 44.0 g); mean 47.0 g. Green chillies: 4 (A, 2 ground
    // into the paste and 2 at the end) and 3 (B, 1 ground and 2 whole); 16 g and 20 g scaled, mean 18 g. A alone, at
    // half: 2 dried red chillies (1.0 g chilli powder). B alone, at half: ¼ tsp turmeric (optional but cooked in;
    // ×1.6667 = 1.25 g). Sugar 8 g (A) and ¼ tsp (B, optional, 1.05 g; ×1.6667 = 1.75 g); mean 4.88 g. Salt: B says to
    // taste, so A's 12 g is used for both. Left out: nigella seed (¼ tsp A, ½ tsp B; no USDA entry), and A's 25 g of
    // onion, which A fries and drains only as its family's variation of a dish it says is cooked without onion.
    batch: [
      ['potato', 410.8, 'potato_boiled'], ['poppy_seed', 47.0], ['green_chilli', 18], ['chilli_powder', 0.5],
      ['turmeric', 0.63], ['sugar', 4.88], ['salt', 12],
    ],
    cook: { veg: 'veg_boiled' },
    // Mustard oil: 60 g (A, its one measure; the teaspoon it stirs in at the end is taken to be inside it, assumed; 12% of
    // its potatoes as weighed) and 2 tbsp (B, 27.2 g, 9.1%; ×1.6667 = 45.3 g); mean 52.7 g. Both name mustard oil. Heavy is
    // ×2 (assumed: no published restaurant figure found).
    fat: { type: 'mustard_oil', g: 52.7, heavy_factor: 2 },
    yield: {
      factors: { green_chilli: 0.76 },
      water_g: 166.7,
      how: 'Both cook the raw potato cubes in the oil, then covered in the poppy paste until soft and dry (B until the water it adds has dried up; A adds a splash of water when the pan runs dry). Raw peeled potato keeps all of its weight (Bognár 2002: potato without peel boiled 1.00, stewed 1.05; the nearest rows, as tier 2’s aloo gobi); green chilli keeps 76% (Bognár 2002, fruit vegetables stewed, 0.76 ± 0.09); the poppy seed, salt, sugar and spices keep theirs, the grinding water cooking off. The water that goes in (75 g in A’s paste; 1 tbsp in B’s paste and ½–⅔ cup, taken as 140 g, so 155 g, ×1.6667 = 258.3 g; mean 166.7 g) is within those factors, which Bognár gives without cooking water.',
    },
    servings: [
      katori(140, 'about 0.70 g/ml, judged: USDA boiled potato is 156 g a cup (0.66 g/ml), and the poppy paste fills the gaps between the cubes'),
      { unit: 'serving', label: '1 serving', share: 1 / 5, source: 'Bong Eats: 5 servings from 500 g potatoes' },
    ],
    // About 190 kcal per 100 g, above the usual band for a dry vegetable dish: the poppy seed (about a tenth of the
    // potato's weight) and the mustard oil carry it, not a unit error. The sodium (about 870 mg per 100 g) is A's 12 g of
    // salt, used for both recipes.
    estimated: 'Peeled potato is counted as USDA’s potato with skin, as in every potato dish.',
    sources: [
      { cite: 'Bong Eats, Alu posto', url: 'https://www.bongeats.com/recipe/alu-posto/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Aloo posto', url: 'https://www.vegrecipesofindia.com/aloo-posto-recipe/' },
      { cite: `${BOGNAR}: potato without peel, boiled and stewed; fruit vegetables stewed` },
      { cite: SKIN },
    ],
  },

  {
    id: 'shukto',
    name: 'Shukto',
    aliases: [
      'sukto', 'shukto bengali', 'bengali shukto', 'shukto torkari', 'niramish shukto',
      'শুক্তো', 'शुक्तो', 'bengali mixed vegetable stew', 'bengali mixed vegetables with bitter gourd',
      'bitter gourd mixed vegetable stew',
    ],
    group: 'Bengali',
    processing: 'whole',
    refined_carbs: false,
    // Per 930 g of vegetables, Bong Eats' batch (A, which weighs each: drumstick 160 g, sweet potato 120 g, flat beans
    // (sheem, the hyacinth bean, Lablab, as tier 1's valor_papdi) 100 g, brinjal 100 g, bitter gourd 50 g, potato 100 g,
    // green banana 150 g, green papaya 150 g). Veg Recipes of India (B) counts its vegetables in cups and pieces, at
    // USDA's cup weights (piece size assumed): bitter gourd ¾ cup (93 g a cup), green plantain 1 cup (USDA yellow
    // plantain sliced, 148 g a cup, the nearest cup measure), potato 1 cup (75 g per ½ cup diced), sweet potato ¾ cup
    // (133 g a cup), 3 small brinjals (45.8 g each, RECIPE-SPEC), French beans ½ cup (100 g a cup) and drumsticks 1 cup
    // (100 g a cup of slices): 754.9 g, so B is scaled ×1.2320. Vegetables only one recipe uses count at half (A's flat
    // beans and green papaya; B's French beans). Ginger: 35 g paste (A) and 2 tsp chopped (B, USDA 2 g a tsp). Mustard:
    // A's 25 g of fresh mustard paste is counted as half seed, half water (assumed: no page gives its seed share), and B
    // grinds 1 tbsp yellow mustard seed and tempers 1 tsp black (2.0 g a tsp, RECIPE-SPEC). Panch phoron, ½ tsp (A) and
    // 1 tsp (B), is split as Bong Eats' own panch phoron, equal parts fennel, radhuni, mustard, fenugreek and nigella:
    // its fennel, mustard and fenugreek are counted (2.0, 2.0 and 3.7 g a tsp), radhuni and nigella left out (no USDA
    // entry). Milk: 100 g (A) and ½ cup whole milk (B, USDA 244 g a cup). Sugar 22 g (A) and 1 tsp (B). Salt: A's 20 g;
    // B gives a few pinches and then "as required", so A's is used for both. A alone, at half: 15 g grated coconut and
    // ¼ tsp maida (USDA 125 g a cup). B alone, at half: 2 tbsp poppy seed (USDA 8.8 g a tbsp), 1 tsp each of fennel and
    // cumin seed, 2 green chillies and 2 dried red chillies. Left out: the bori, sun-dried lentil dumplings in both (10
    // in A, 10–12 in B), because neither recipe weighs them and no page found gives a bori's weight; radhuni (½ tsp A,
    // 1 tsp B, no USDA entry), bay leaves and B's hing.
    // Two fats (RECIPE-SPEC): ghee stirred in at the end, 10 g (A) and 1 tsp (B, 4.3 g; ×1.232 = 5.3 g), mean 7.65 g, is
    // the smaller and goes in the base.
    batch: [
      ['drumstick', 141.6], ['sweet_potato', 121.44], ['valor_papdi', 50], ['green_beans', 30.8],
      ['brinjal', 134.64, 'veg_fried'], ['bitter_gourd', 67.96, 'veg_fried'], ['potato', 142.4, 'potato_boiled'],
      ['raw_banana', 166.16, 'root_sauteed'], ['papaya', 75, 'fruit_stewed'], ['ginger', 19.96], ['mustard_seed', 11.53],
      ['poppy_seed', 10.84], ['fennel_seed', 1.58], ['fenugreek_seed', 0.64], ['cumin', 1.29], ['chilli_powder', 0.62],
      ['green_chilli', 4.93], ['coconut_fresh', 7.5], ['milk', 125.15], ['maida', 0.33], ['sugar', 13.59],
      ['salt', 20], ['ghee_in_dough', 7.65],
    ],
    cook: { veg: 'veg_boiled', root: 'root_boiled', dairy: 'milk_heated', bread: 'flour_boiled' },
    // Oil: 60 g "vegetable oil" (A) and 4–5 tbsp mustard oil (B, taken as 4½, 61.2 g; ×1.232 = 75.4 g; B's extra
    // tablespoon "if needed" is not counted); mean 67.7 g. B names mustard oil for the same frying and tempering, so A's
    // grams count as mustard oil (RECIPE-SPEC, averaging rule 8). Both fry the brinjal, green banana, bitter gourd and
    // bori in it and temper the paste in what is left, so all of it stays in the dish. Heavy is ×2 (assumed: no
    // published restaurant figure found).
    fat: { type: 'mustard_oil', g: 67.7, heavy_factor: 2 },
    yield: {
      water_g: 665,
      loss_pct: 10,
      how: 'Everything plus the water, less 10% (assumed, as tier 2’s gravy sabzi for a short simmer; the water the fried vegetables lose in the pan is taken to be within it). The water: A parboils its vegetables in 600 g and pours that water back into the curry; B adds 2 cups to simmer the vegetables plus 4 tbsp to grind the paste and 3–4 tbsp (taken as 3½) to fry it, 592.5 g, ×1.232 = 729.9 g. Mean 665 g.',
    },
    servings: [
      katori(190, 'about 0.95 g/ml, judged: large vegetable pieces in a thin milky gravy, a little lighter than tier 2’s 1.03 g/ml gravy sabzi because the pieces leave gaps'),
      { unit: 'serving', label: '1 serving', share: 1 / 6, source: 'Bong Eats: 6 servings from 930 g of vegetables' },
    ],
    estimated: 'Both recipes’ bori (fried lentil dumplings, 10–12 a batch) are not counted, because no source gives their weight: protein and energy are a little under the real dish. Green papaya is counted as USDA’s ripe papaya (no green papaya in USDA), flat beans as hyacinth beans, and A’s mustard paste as half seed (assumed). Green banana is USDA’s raw green plantain, which was analysed for only 28 of the 50 columns, and it is just over a tenth of the dish, so vitamins A, D, E, K and B12, selenium, choline and the amino acids show as not measured.',
    sources: [
      { cite: 'Bong Eats, Shukto', url: 'https://www.bongeats.com/recipe/shukto/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Shukto', url: 'https://www.vegrecipesofindia.com/shukto/' },
      { cite: 'Bong Eats, Panch phoron: equal parts fennel, radhuni, mustard, fenugreek and nigella (the split used for it)', url: 'https://www.bongeats.com/recipe/panch-phoron/' },
    ],
  },

  {
    id: 'begun-bhaja',
    name: 'Begun bhaja',
    aliases: [
      'begun bhaja bengali', 'bengali begun bhaja', 'baingan bhaja', 'brinjal bhaja',
      'shallow fried brinjal', 'fried brinjal slices', 'fried eggplant slices', 'bengali fried brinjal',
      'বেগুন ভাজা', 'बेगुन भाजा', 'बैंगन भाजा',
    ],
    group: 'Bengali',
    processing: 'whole',
    refined_carbs: true, // the rice-flour coating (counted in full) and the sugar are just over half the carbohydrate
    // Per large brinjal: Veg Recipes of India (B) weighs its large one at 350–375 g (taken as 362.5 g), and Bong Eats' "1
    // large brinjal" (A) is taken at that weight (piece size from B, assumed), so neither is scaled. Turmeric ¼ tsp (A)
    // and ½ tsp (B). Chilli powder: a pinch (A) and 1 tsp Kashmiri (B). Sugar 1½ tsp (A) and ½ tsp (B, optional but in
    // the coating). Salt: A's ¾ tsp; B says "as required", so A's is used for both. A alone, at half: ¾ tsp atta (USDA
    // 120 g a cup) in the coating. B alone, at half: 5–6 tbsp rice flour to dredge the slices (taken as 5½, USDA 158 g a
    // cup, 54.3 g); B dusts off the excess but doesn't measure it, so all of it is counted (an upper bound). Left out:
    // B's optional ½ tsp garam masala and 1 tsp amchur (no USDA entry).
    batch: [
      ['brinjal', 362.5], ['turmeric', 1.13], ['chilli_powder', 1.1], ['sugar', 4.2], ['salt', 4.5], ['atta', 0.94],
      ['rice_flour', 27.16],
    ],
    cook: { veg: 'veg_fried', flour: 'flour_sauteed', bread: 'flour_sauteed' },
    // Mustard oil, both shallow-frying (A in a skillet with oil at least 1 cm deep, B in 3–4 tbsp a batch): about 80 g
    // (A) and 6–7 tbsp (B, taken as 6½, 88.4 g); mean 84.2 g, 23% of the brinjal. Both lift the slices out and drain
    // them, so some of this oil stays in the pan: neither recipe measures what is left, and this is the oil the recipes
    // measure, which RECIPE-SPEC takes as the fat of a shallow-fried dish, so normal is an upper bound and light may be
    // nearer a drained slice.
    // Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'mustard_oil', g: 84.2, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -25,
      water_g: 0,
      how: 'Everything that goes in, plus the oil, loses 25% as eaten: FSANZ AUSNUT weight-change factor for eggplant or green pepper, floured or battered, shallow fried (both coat the slices, B in rice flour and A with a little atta in its spice rub). The build takes the oil back out to give the base. As a cross-check only, the result is about 60% water, as USDA FNDDS’s fried eggplant (2710048, 59.9%; a battered American dish, not used for any number).',
    },
    servings: [
      { unit: 'slice', label: '1 slice (2 cm thick)', share: 1 / 6, source: 'Bong Eats: a large brinjal gives about 6 slices, 2 cm thick' },
      { unit: 'serving', label: '1 serving', share: 1 / 4, source: 'Veg Recipes of India: 4 servings from one 350–375 g brinjal' },
    ],
    estimated: 'The fat is all the oil both recipes put in the pan, though each drains the slices and some oil is left behind; no study of a drained begun bhaja was found, so the real slice may carry less (nearer light). The large brinjal’s weight is B’s, used for A too.',
    sources: [
      { cite: 'Bong Eats, Begun bhaja', url: 'https://www.bongeats.com/recipe/begun-bhaja/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Begun bhaja (baingan bhaja)', url: 'https://www.vegrecipesofindia.com/baingan-fry-baingan-bhaja-eggplant-fries/' },
      { cite: 'FSANZ AUSNUT weight-change factors: eggplant, green pepper, floured or battered, shallow fried, −25%' },
      { cite: 'USDA FoodData Central, FNDDS 2710048, Fried eggplant: 59.86% water (moisture cross-check only)', url: 'https://fdc.nal.usda.gov/portal-data/external/2710048' },
    ],
  },

  {
    id: 'cholar-dal',
    name: 'Cholar dal',
    aliases: [
      'cholar daal', 'chholar dal', 'cholar dal bengali', 'bengali cholar dal', 'bengali chana dal', 'bengali chana daal',
      'narkel diye cholar dal', 'cholar dal with coconut', 'chana dal with coconut', 'ছোলার ডাল', 'छोलार दाल',
      'बंगाली चना दाल', 'bengali style chana dal', 'split bengal gram with coconut',
    ],
    group: 'Bengali',
    processing: 'whole',
    refined_carbs: false,
    // Per 200 g dry chana dal: Bong Eats (A) weighs 200 g, and Whisk Affair's 1 cup (B) is USDA's raw chickpeas, 200 g a
    // cup, so neither is scaled. Coconut, thinly sliced and fried: 20 g (A) and ¼ cup (B, USDA shredded fresh coconut
    // 80 g a cup, 20 g). Raisins 20 g (A) and 2 tbsp (B, USDA 145 g a cup, 18.1 g). Sugar 24 g (A) and 1 tsp (B). Salt
    // 18 g (A, 6 g in the boiling water and 12 g after) and 1 tsp (B). Ginger: 30 g paste (A) and 1 tsp grated (B, USDA
    // 2 g). Green chillies: 6 (A, 24 g) and 1 tsp chopped (B, USDA 75 g per ½ cup, 3.1 g). Turmeric 2 g (A) and ½ tsp
    // (B). Coriander powder ½ tsp (A) and 1 tsp (B). Cumin: ½ tsp seed and 3 g ground (A, 4.05 g), 1 tsp seed and ½ tsp
    // ground (B, 3.15 g). Dried red chillies 2 (A) and 4–5 (B, taken as 4.5). Left out: hing (both), ¼ tsp garam masala
    // (both), and the whole spices and bay leaves (A: a cinnamon piece, 5 cardamoms, 3 cloves, 4 bay leaves; B: 3–4
    // cloves, an inch of cinnamon, 2–3 cardamoms, 2 bay leaves).
    // Two fats (RECIPE-SPEC): A tempers in 20 g mustard oil and stirs in 5 g ghee at the end; B tempers in 3 tbsp ghee
    // (38.4 g; it allows mustard oil only for a vegan dal). Each averaged on its own: ghee (5 + 38.4) ÷ 2 = 21.7 g, mustard
    // oil only in A, at half, 10 g. Ghee is the larger, so it is the fat level; the mustard oil is in the base.
    batch: [
      ['chana_dal', 200], ['coconut_fresh', 20], ['raisins', 19.06], ['sugar', 14.1], ['salt', 12], ['ginger', 16],
      ['green_chilli', 13.56], ['turmeric', 1.75], ['coriander_powder', 1.35], ['cumin', 3.6], ['chilli_powder', 1.63],
      ['mustard_oil_in_base', 10],
    ],
    cook: { veg: 'veg_boiled' },
    // Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'ghee', g: 21.7, heavy_factor: 2 },
    yield: {
      water_g: 889,
      loss_pct: 10,
      how: 'Everything plus the water, less 10% boiled off (assumed, as tier 1 and 2’s dals; FSANZ gives −10% for dishes where mature legumes are the major ingredient). The water: A boils the dal in 700 g and adds 50 g in its spice slurry; B pressure-cooks it in 3 cups (720 g). Both soak the dal and drain it first (A 2 hours, B 30 minutes), so each also brings 77% of the dal’s dry weight as soak water, 154 g (Pathan et al. 2023, untreated chickpeas in a 9-hour soak; taken for these shorter soaks of split dal too, assumed, so an upper bound). Mean (904 + 874) ÷ 2 = 889 g.',
    },
    servings: [
      katori(210, 'a medium-thick dal, about 1.05 g/ml (assumed, as tier 2’s chana dal)'),
      { unit: 'serving', label: '1 serving', share: 1 / 6, source: 'Bong Eats: 6 servings from 200 g chana dal' },
    ],
    estimated: 'Chana dal is counted as cooked whole chickpeas (USDA has no split Bengal gram): close, with a little more fibre. The soak water is a 9-hour figure used for a 30-minute to 2-hour soak, so the dal may be a little thicker (and denser in energy) than counted.',
    sources: [
      { cite: 'Bong Eats, Chholar dal', url: 'https://www.bongeats.com/recipe/cholar-dal/' },
      { cite: 'Whisk Affair (Neha Mathur), Cholar dal (Bengali-style chana dal)', url: 'https://www.whiskaffair.com/bengali-style-cholar-dal-recipe/' },
      { cite: SOAK },
      { cite: 'FSANZ AUSNUT weight-change factors: mixed dishes where mature legumes are the major ingredient, boiled or pressure cooked, −10%' },
    ],
  },

  {
    id: 'bhoger-khichuri',
    name: 'Bhoger khichuri',
    aliases: [
      'bhoger khichdi', 'bhog er khichuri', 'bhog khichuri', 'bhog khichdi', 'bhoger khichudi', 'bengali khichuri',
      'bengali khichdi', 'bengali bhoger khichuri', 'niramish khichuri', 'pujo khichuri', 'durga puja khichuri',
      'puja bhog khichuri', 'ভোগের খিচুড়ি', 'भोग की खिचड़ी', 'भोगेर खिचुड़ी', 'बंगाली खिचड़ी',
      'bengali moong dal khichuri with vegetables', 'khichuri', 'khechudi', 'khechdi odia', 'jagannath khechudi'],
    group: 'Bengali',
    processing: 'whole',
    refined_carbs: true, // the white rice and the sugar are just over half the carbohydrate
    // Roasted moong dal and gobindobhog rice cooked loose with vegetables. Per 200 g dry moong dal: Bong Eats (A) weighs
    // 200 g; Maayeka's 1 cup (B) is USDA's raw mung beans, 207 g a cup, so B is scaled ×0.9662. Rice: 200 g gobindobhog
    // (A) and 1 cup gobindobhog or short-grain rice (B, USDA raw short-grain 200 g a cup), counted as USDA's raw
    // long-grain white rice (USDA has no gobindobhog, an aromatic short-grain rice). Potato: 200 g (A, not said to be
    // peeled, counted as weighed) and 1 medium, peeled (B, the spec's 125 g medium less the skin share, 102.7 g).
    // Cauliflower: 200 g (A) and 8 florets (B, USDA 13 g a floweret). Peas: 80 g (A) and ½ cup (B, USDA 145 g a cup).
    // Ginger: 40 g paste (A) and 1 tbsp (B, USDA 2 g a tsp). Grated coconut: 40 g (A) and 2 tbsp (B, USDA 80 g a cup
    // shredded). Turmeric 5 g (A) and 1 tsp plus a pinch for frying the vegetables (B). Cumin: 2 g seed and 5 g ground
    // (A), 1 tsp seed (B). Chilli: 3 dried red chillies (A) and 2 plus ½ tsp chilli powder (B). Green chillies 5 (A) and
    // 4 (B). Sugar 50 g (A) and 1 tsp (B). Salt: A's 25 g; B says to taste, so A's is used for both. A alone, at half:
    // 100 g tomato. B alone, at half: 1 tbsp cashews (USDA 8.6 g a tbsp). Left out: garam masala (½ tsp A, ¼ tsp B),
    // the whole spices and bay leaves (A: 3 cardamoms, a cinnamon piece, 3 cloves, 4 bay leaves; B: 4 cardamoms, ½ inch
    // of cinnamon, 2 cloves, 2 bay leaves), and B's tablespoon of ghee spooned on top at the table (the ghee add-on).
    // Two fats (RECIPE-SPEC). Oil: A fries the rice and the potatoes and cauliflower in 20 g "vegetable oil" and tempers
    // in 15 g mustard oil; B fries the vegetables in 3 tbsp mustard oil (40.8 g; ×0.9662 = 39.4 g). B names mustard oil
    // for the same frying, so A's 20 g count as mustard oil too (averaging rule 8): 35 g and 39.4 g, mean 37.2 g. Ghee:
    // A stirs in 10 g at the end and B tempers in 3 tbsp (38.4 g; ×0.9662 = 37.1 g), mean 23.55 g. The mustard oil is
    // the larger, so it is the fat level; the ghee is in the base.
    batch: [
      ['rice', 196.62], ['moong_dal', 200], ['potato', 149.61, 'potato_fried'], ['cauliflower', 150.24, 'veg_fried'],
      ['tomato', 50], ['peas', 75.02], ['ginger', 22.9], ['coconut_fresh', 24.83], ['turmeric', 4.14], ['cumin', 4.51],
      ['chilli_powder', 1.67], ['green_chilli', 17.73], ['sugar', 27.03], ['salt', 25], ['cashews', 4.15],
      ['ghee_in_dough', 23.55],
    ],
    cook: { veg: 'veg_boiled', grain: 'rice_sauteed_simmered' },
    rf: { tomato: 'tomato_boiled' },
    // Heavy is ×2 (assumed: no published restaurant or puja-kitchen figure found).
    fat: { type: 'mustard_oil', g: 37.2, heavy_factor: 2 },
    yield: {
      water_g: 1837.8,
      loss_pct: 5,
      how: 'Everything plus the water, less 5% (assumed: both simmer it with the lid on, as tier 1’s khichdi). The water: A adds 1.8 litres of hot water and 50 g in its spice paste, and neither washes nor soaks long enough to count (1850 g); B adds 7 cups (1680 g, ×0.9662 = 1623.2 g; its 2 more cups "if it becomes dry" are not counted) and soaks both the roasted dal and the rice, so it also brings 77% of the dal’s dry weight (154 g; Pathan et al. 2023, chickpeas in a 9-hour soak, taken for moong, assumed) and 25% of the rice’s (48.3 g, assumed, RECIPE-SPEC), 1825.5 g. Mean 1837.8 g.',
    },
    servings: [
      katori(196, 'about 0.98 g/ml, judged: a loose, porridge-like khichuri with no air in it, near USDA cooked oatmeal (234 g a cup, 0.99 g/ml) and wetter than tier 1’s khichdi (0.83 g/ml)'),
      { unit: 'plate', label: '1 plate', share: 1 / 6, source: 'Bong Eats: 6 servings from 200 g each of moong dal and rice' },
    ],
    estimated: 'Gobindobhog rice is counted as USDA’s long-grain white rice, and split moong dal as cooked whole mung beans (USDA has neither): a little more fibre than the real dish.',
    sources: [
      { cite: 'Bong Eats, Khichuri (bhoger khichuri, with roasted moong dal and gobindobhog rice)', url: 'https://www.bongeats.com/recipe/khichuri/' },
      { cite: 'Maayeka (Anjana Chaturvedi), Bengali bhoger khichuri', url: 'https://maayeka.com/2019/10/bengali-bhoger-khichuri.html' },
      { cite: SKIN },
      { cite: SOAK },
    ],
  },
];
