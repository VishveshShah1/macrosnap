// Tier 2, Hindi-belt North Indian: sabzi with gravy (rasedar). Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier2/sabzi-gravy.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 4.5 g a teaspoon and 13.6 g a tablespoon, mustard oil included; ghee 4.3 g and 12.8 g; salt 6 g a
// teaspoon; turmeric 3.0 g, chilli powder 1.8 g, coriander powder 1.8 g and cumin 2.1 g a teaspoon; yogurt 245 g a
// cup; a garlic clove 3 g; an Indian green chilli about 4 g; cups of 240 ml); any other measure names its USDA food.
// Ginger "1 inch" is taken as 6 g, as tier 1 does (assumed: USDA weighs ginger only by the teaspoon, 2 g). "Oil" with
// no kind is sunflower oil (RECIPE-SPEC, tier 2; assumed). Hing, garam masala, kasuri methi, bay leaf and the whole
// spices of a garam masala (cloves, cardamom, cinnamon) under about 1 g are left out (no USDA entry, or too little to
// matter) and named in each dish's notes.
//
// Not built (2026-12-06): Lauki kofta. Its koftas are deep-fried, and no published fat figure for a fried vegetable
// kofta was found (USDA FoodData Central branded and FNDDS search, Open Food Facts, two web searches for a study).

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

export const NEW_INGREDIENTS = {
  // "Light cream or low fat cream" in Veg Recipes of India's Banarasi dum aloo: USDA's light (table) cream, 19% fat,
  // rather than the heavy whipping cream that `cream` stands for.
  light_cream: { fdc: 170857, water: 73.8, rf: 'dairy' }, // Cream, fluid, light (coffee cream or table cream)
};

export const DISHES = [
  {
    id: 'aloo-matar',
    name: 'Aloo matar',
    aliases: [
      'aloo mutter', 'alu matar', 'aloo matar ki sabzi', 'aloo matar ki sabji', 'aloo matar sabzi', 'aloo matar curry',
      'aloo mutter curry', 'matar aloo', 'mutter aloo', 'matar aloo ki sabzi', 'आलू मटर', 'आलू मटर की सब्जी', 'मटर आलू',
      'आलू मटर करी', 'potato peas curry', 'potato and green peas curry',
    ],
    group: 'Sabzi with gravy',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g potato. Both recipes weigh potato, onion and tomato: Veg Recipes of India (A) 250 g peeled, diced
    // potato, 80 g onion and 150 g tomato, scaled ×2; Cook with Manali (B) about 350 g potato, 180 g onion and 350 g
    // tomato, scaled ×1.4286. Both count as USDA potato with its skin (assumed, as in tier 1's rasa shaak). Onion
    // 160 g (A) and 257.1 g (B), mean 208.6 g; tomato 300 g and 500 g, mean 400 g. Peas: 1 cup fresh or frozen (A;
    // USDA raw peas 145 g a cup, 290 g) and 1 cup frozen (B; USDA frozen peas 134 g a cup, 191.4 g), both counted as
    // raw peas, mean 240.7 g. Ginger and garlic: A gives 1 tsp of each (USDA ginger 2 g, garlic 2.8 g a tsp); B's 2 tsp
    // ginger-garlic paste is counted as 1 tsp of each (assumed split); ginger 4 g and 2.86 g, garlic 5.6 g and 4.0 g.
    // Cumin seed ½ tsp (A) and ¾ tsp (B); chilli powder ½ tsp (A) and 1 tsp Kashmiri (B); turmeric ¼ tsp (A) and ½ tsp
    // (B). Only in B, each at half: 1 green chilli, 2 tsp coriander powder and ½ tbsp tomato paste (optional but
    // cooked in; USDA 16 g a tbsp). Only in A, at half: 1–2 tbsp malai (optional, stirred into the masala; taken as
    // 1½ tbsp of USDA heavy cream, 15 g a tbsp). Coriander leaves 2 tbsp (A) and 1 tbsp (B; USDA ¼ cup = 4 g). Salt:
    // A says "as required", so B's ½–¾ tsp (taken as ⅝ tsp, 3.75 g; ×1.4286 = 5.36 g) is used for both. Left out:
    // hing (both), A's ½ tsp garam masala and B's 1 tsp kasuri methi.
    batch: [
      ['potato', 500, 'potato_boiled'], ['peas', 240.7], ['onion', 208.6], ['tomato', 400], ['tomato_paste', 5.71],
      ['ginger', 3.43], ['garlic', 4.8], ['green_chilli', 2.86], ['cumin', 2.18], ['chilli_powder', 2.19],
      ['turmeric', 1.82], ['coriander_powder', 2.57], ['cream', 22.5], ['coriander_leaves', 2.71], ['salt', 5.36],
    ],
    cook: { veg: 'veg_boiled', dairy: 'milk_heated' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: 2 tbsp (A, 27.2 g, 10.9% of its potato; ×2 = 54.4 g) and 1 tbsp + 1 tsp (B, 18.1 g, 5.2%; ×1.4286 =
    // 25.9 g); mean 40.1 g. A says any neutral oil and B plain oil, so sunflower oil (assumed). Heavy is ×2 (assumed:
    // no published restaurant figure).
    fat: { type: 'sunflower_oil', g: 40.1, heavy_factor: 2 },
    yield: {
      water_g: 745.7,
      loss_pct: 10,
      how: 'Everything plus the gravy water (1½ cups in A, ×2 = 720 g; 2–2½ cups in B, taken as 2¼ cups, ×1.4286 = 771.4 g; mean 745.7 g), less 10% boiled off in the covered simmer (assumed, as for tier 1’s shaak with rasa).',
    },
    servings: [katori(205, 'about 1.03 g/ml (assumed: potato and peas in a medium gravy, as tier 1’s gravy shaak)')],
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Aloo matar (Punjabi aloo mutter)', url: 'https://www.vegrecipesofindia.com/aloo-matar-curry-aloo-matar-gravy/' },
      { cite: 'Cook with Manali, Aloo matar', url: 'https://www.cookwithmanali.com/aloo-matar/' },
    ],
  },

  {
    id: 'aloo-tamatar-ki-sabzi',
    name: 'Aloo tamatar ki sabzi',
    aliases: [
      'aloo tamatar ki sabji', 'aloo tamatar ki subzi', 'aloo tamatar sabzi', 'aloo tamatar', 'alu tamatar ki sabzi',
      'aloo tamatar curry', 'poori wale aloo', 'puri wale aloo', 'poori wali aloo sabzi', 'poori wali aloo ki sabzi',
      'puri wali aloo ki sabji', 'आलू टमाटर की सब्जी', 'आलू टमाटर', 'पूरी वाले आलू', 'पूरी वाली आलू की सब्जी',
      'up style aloo sabzi', 'potato tomato curry for poori',
    ],
    group: 'Sabzi with gravy',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g potato, both recipes the UP thin tomato gravy with hing and cumin, no onion and no sugar. Maayeka (A)
    // weighs 450 g potatoes, boils them in their skins and peels them: the peeled potato is 0.80 of the raw weight
    // (Bognár 2002, potato boiled in its peel, edible part), so 360 g, scaled ×1.3889. Cook with Manali (B) weighs
    // 500 g potatoes, cut and cooked in the gravy, counted as weighed (assumed, as in tier 1's rasa shaak), ×1.
    // Tomato: A's 4 medium tomatoes are taken at B's own medium tomato (3 medium weighed at 350 g, 116.7 g each), so
    // 466.7 g, ×1.3889 = 648.2 g; B 350 g; mean 499.1 g. Green chilli 3 (A) and 1 (B), 4 g each. Ginger: 1 tsp (A; USDA
    // 2 g) and 1 inch (B, 6 g, assumed). Coriander: A's 2 tbsp powder and 1 tsp whole seeds (all counted as coriander
    // seed, 1.8 g a tsp), B's 1 tsp powder. Chilli powder: A's 1 tbsp Kashmiri and 1 tsp red chilli powder, B's ½ tsp
    // Kashmiri. Turmeric ½ tsp and cumin seed 1 tsp in both. Only in A, at half: 3 tbsp yogurt (USDA 245 g a cup) and
    // ¼ tsp black salt (counted as salt, assumed). Only in B, at half: ¼ tsp fenugreek seed and ½ tsp fennel powder
    // (USDA fennel seed 2 g a tsp). Salt: A says "to taste", so B's 1 tsp is used for both. Left out: hing (both); the
    // whole spices of A's tempering (2 cloves, a black cardamom, 6 peppercorns, 2 bay leaves, ¼ inch cinnamon, 3 dried
    // red chillies) and its 1 tbsp kasoori methi (no USDA entry); B's 2 dried red chillies, ½ tsp amchur (no USDA dried
    // mango powder), ½ tsp garam masala and 1½ tsp kasuri methi, and its cilantro garnish.
    batch: [
      ['potato', 500, 'potato_boiled'], ['tomato', 499.1], ['green_chilli', 10.33], ['ginger', 4.39],
      ['coriander_powder', 9.65], ['yogurt', 31.9], ['chilli_powder', 5.45], ['turmeric', 1.79], ['cumin', 2.51],
      ['fenugreek_seed', 0.46], ['fennel_seed', 0.5], ['salt', 7.04],
    ],
    cook: { veg: 'veg_boiled', dairy: 'milk_heated' },
    rf: { tomato: 'tomato_boiled' },
    // Fat: 4 tbsp mustard oil (A, 54.4 g, 15.1% of its peeled potato; ×1.3889 = 75.6 g) and 1½ tbsp ghee (B, 19.2 g,
    // 3.8%); mean 47.4 g. The two recipes use different fats: mustard oil, A's and the usual fat of UP home kitchens,
    // is taken, and B's grams count as mustard oil. Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'mustard_oil', g: 47.4, heavy_factor: 2 },
    yield: {
      water_g: 930,
      loss_pct: 10,
      how: 'Everything plus the gravy water (4½ cups in A’s method, ×1.3889 = 1500 g; 1½ cups in B, 360 g; mean 930 g), less 10% boiled off in the short simmer (assumed, as for tier 1’s shaak with rasa). A’s potato-boiling water is drained, so it is not counted.',
    },
    servings: [katori(205, 'about 1.03 g/ml (assumed: a thin gravy with potato pieces, as tier 1’s rasa shaak)')],
    sources: [
      { cite: 'Maayeka (Anjana Chaturvedi), Poori wali aloo sabji', url: 'https://maayeka.com/2025/10/poori-wali-aloo-sabji-aloo-poori.html' },
      { cite: 'Cook with Manali, Dhaba style aloo rasedar', url: 'https://www.cookwithmanali.com/dhaba-style-aloo-rasedar-instant-pot/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): potato boiled in its peel, edible part 0.80' },
    ],
  },

  {
    id: 'dum-aloo',
    name: 'Dum aloo',
    aliases: [
      'dum aloo banarasi', 'banarasi dum aloo', 'banarsi dum aloo', 'benarasi dum aloo', 'dum aloo up style', 'dum alu',
      'dum aalu', 'dam aloo', 'दम आलू', 'बनारसी दम आलू', 'दम आलू बनारसी', 'dum aloo curry', 'baby potato dum aloo', 'aloor dom', 'alur dum'],
    group: 'Sabzi with gravy',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g baby potato, both Banarasi (yogurt-tomato gravy, no onion), and neither deep-fries the potatoes: Veg
    // Recipes of India (A) boils them, peels them and browns them in 2 of its 3 tbsp of ghee; Ranveer Brar (B) cooks
    // them raw in its ghee before the gravy goes in. A weighs 450–500 g (28–32 baby potatoes; taken as 475 g), and
    // peeled after boiling they are 0.80 of that (Bognár 2002, potato boiled in its peel, edible part): 380 g,
    // ×1.3158. B's 15 baby potatoes are not weighed: at A's 475 g for 30 they are 237.5 g (piece size from A,
    // assumed), unpeeled, ×2.1053. Tomato: A 100 g; B 1 cup tomato puree, taken as fresh tomatoes blended at home
    // (assumed) and weighed at USDA's 242 g a cup for canned crushed tomato (the nearest pureed tomato); 131.6 g and
    // 509.5 g, mean 320.5 g. Yogurt: ½ cup (A) and ¼ cup (B). Ginger 1 inch (6 g, assumed) in both; green chillies
    // 2–3 (A, taken as 2.5) and 2 (B). Coriander powder 2½ tsp (A) and 1 tsp (B); turmeric ¼ tsp in both; Kashmiri
    // chilli powder ½ tsp (A) and 1 tsp (B). The roasted spice powder: cumin 2 tsp (A) and 1 tsp (B), fennel 1½ tsp
    // (A) and 1 tsp (B; USDA 2 g a tsp), fenugreek seed ½ tsp (A) and ¼ tsp (B). Cream: A's 2 tbsp light cream
    // (optional, cooked in; USDA light cream 15 g a tbsp) and B's 1 tbsp cream (USDA heavy cream 15 g a tbsp), each at
    // half. Salt: both say "as required" or "to taste", so 16.5 g, about 1% of the cooked weight (salt assumed). Left
    // out: the cloves, cardamoms and bay leaf in both spice mixes (under 1 g), and A's coriander garnish.
    batch: [
      ['potato', 500, 'potato_boiled'], ['tomato', 320.5], ['yogurt', 145.05], ['ginger', 10.26], ['green_chilli', 15],
      ['coriander_powder', 4.86], ['turmeric', 1.28], ['chilli_powder', 2.49], ['cumin', 4.97], ['fennel_seed', 4.08],
      ['fenugreek_seed', 2.19], ['light_cream', 19.74], ['cream', 15.79], ['salt', 16.5],
    ],
    cook: { veg: 'veg_boiled', dairy: 'milk_heated' },
    rf: { tomato: 'tomato_boiled' },
    // Ghee: 3 tbsp (A, 38.4 g, 10.1% of its peeled potato; ×1.3158 = 50.5 g) and 2 tbsp (B, 25.6 g; ×2.1053 =
    // 53.9 g); mean 52.2 g. Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'ghee', g: 52.2, heavy_factor: 2 },
    yield: {
      water_g: 734.2,
      loss_pct: 10,
      how: 'Everything plus the gravy water (2–2½ cups in A, taken as 2¼, ×1.3158 = 710.5 g; 1½ cups in B, ×2.1053 = 757.9 g; mean 734.2 g), less 10% boiled off in the simmer (assumed, as for tier 1’s shaak with rasa). A’s potato-boiling water is drained, so it is not counted.',
    },
    servings: [katori(205, 'about 1.03 g/ml (assumed: small whole potatoes in a thin yogurt-tomato gravy, as tier 1’s rasa shaak)')],
    estimated: 'One recipe does not weigh its baby potatoes; they are counted at the other recipe’s size (about 16 g each), and baby potatoes run from about 14 g to 36 g in the fetched recipes. Larger ones would mean less ghee and gravy per potato.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Dum aloo Banarasi (UP style)', url: 'https://www.vegrecipesofindia.com/dum-aloo-recipe-up-style/' },
      { cite: 'Ranveer Brar, Banarasi dum aloo', url: 'https://ranveerbrar.com/recipes/banarsi-dum-aloo/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): potato boiled in its peel, edible part 0.80' },
    ],
  },

  {
    id: 'nimona',
    name: 'Nimona',
    aliases: [
      'matar ka nimona', 'matar nimona', 'mattar ka nimona', 'hare matar ka nimona', 'nimona curry', 'matar ka nimona curry',
      'मटर का निमोना', 'निमोना', 'मटर निमोना', 'हरे मटर का निमोना', 'green pea nimona', 'mashed green pea curry',
    ],
    group: 'Sabzi with gravy',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g green peas, coarsely ground, with potato. Both weigh the peas: Veg Recipes of India (A) 150 g, ×3.333;
    // Whisk Affair (B) 500 g, ×1. Potato: A's 1 medium potato, which A weighs at 100 g; B's 2 medium potatoes taken at
    // A's 100 g each; 333.3 g and 200 g. Onion: A 75 g; B 1 cup chopped (USDA 160 g a cup). Tomato: A gives "1 medium
    // tomato, 5 grams or ⅓ cup chopped", where 5 grams is a slip, so its ⅓ cup is used (USDA chopped tomato 180 g a cup,
    // 60 g); B 1 cup chopped (180 g). Ginger: ½ tsp chopped (A; USDA 2 g a tsp) and 1 inch (B, 6 g, assumed). Garlic: 1
    // tsp chopped (A; USDA 2.8 g a tsp) and 2–3 cloves (B, taken as 2.5, 3 g each). Green chillies 2 (A) and 4 (B).
    // Coriander leaves ground into the paste: 3 tbsp (A; USDA ¼ cup = 4 g) and 40 g with tender stems (B); A's 2 tbsp
    // garnish is left out. Cumin seed ½ tsp (A) and 1 tsp (B); turmeric ¼ tsp (A) and ½ tsp (B); Kashmiri chilli powder
    // ½ tsp (A) and 1 tsp (B); coriander powder ½ tsp (A) and 2 tsp (B). Salt: A gives no amount, so B's 1½ tsp is
    // used for both. Left out: hing (both), A's bay leaf, 3 cloves and ¼–½ tsp garam masala, B's bay leaf, dried red
    // chilli and ½ tsp garam masala, and B's 1 tsp ghee spooned on top at the end (ghee on top is an add-on, logged on
    // its own, as for tier 1's Gujarati dal).
    batch: [
      ['peas', 500], ['potato', 266.7, 'potato_boiled'], ['onion', 205], ['tomato', 190], ['ginger', 4.67],
      ['garlic', 8.42], ['green_chilli', 21.33], ['coriander_leaves', 25], ['cumin', 2.8], ['turmeric', 2],
      ['chilli_powder', 2.4], ['coriander_powder', 3.3], ['salt', 9],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // Mustard oil: 2 tbsp (A, 27.2 g, 18.1% of its peas; ×3.333 = 90.7 g) and 4 tbsp (B, 54.4 g, 10.9%); mean
    // 72.5 g. Both name mustard oil. Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'mustard_oil', g: 72.5, heavy_factor: 2 },
    yield: {
      water_g: 1060,
      loss_pct: 10,
      how: 'Everything plus the gravy water (1½–2 cups in A, taken as 1¾, ×3.333 = 1400 g; 3 cups in B, 720 g; mean 1060 g), less 10% boiled off in the covered simmer (assumed, as for tier 1’s shaak with rasa).',
    },
    servings: [katori(205, 'about 1.03 g/ml (assumed: a medium-thick pea gravy with potato, as tier 1’s gravy shaak)')],
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Matar ka nimona', url: 'https://www.vegrecipesofindia.com/matar-ka-nimona-recipe/' },
      { cite: 'Whisk Affair (Neha Mathur), Matar ka nimona', url: 'https://www.whiskaffair.com/matar-ka-nimona/' },
    ],
  },

  {
    id: 'gatte-ki-sabzi',
    name: 'Gatte ki sabzi',
    aliases: [
      'gatte ki sabji', 'gatte ki subzi', 'gatte ka saag', 'gatte curry', 'gatta curry', 'rajasthani gatte ki sabzi',
      'rajasthani gatta curry', 'besan ke gatte', 'besan gatte ki sabzi', 'गट्टे की सब्जी', 'गट्टे का साग',
      'राजस्थानी गट्टे की सब्जी', 'बेसन के गट्टे', 'besan dumplings in yogurt gravy', 'gatte'],
    group: 'Sabzi with gravy',
    processing: 'processed', // the gatte are a cooked besan dough, as tier 1's dhokli
    refined_carbs: false,
    // Per 200 g besan. Both recipes knead a besan dough with oil and yogurt, boil it as logs (neither fries them), cut
    // them and simmer them in a yogurt gravy. Veg Recipes of India (A) weighs 200 g besan, ×1; Maayeka (B) uses 1½ cups
    // (USDA 92 g a cup, 138 g), ×1.4493. Yogurt: 30 g in A's dough and 1 cup (240–250 g, taken as 245 g) in its gravy;
    // 2 tbsp in B's dough and 1½ cups in its gravy (USDA 245 g a cup); 275 g and 577.0 g, mean 426.0 g. Dough oil: 3 tbsp
    // in both (40.8 g; B ×1.4493 = 59.1 g), mean 50.0 g, kept in the base as sunflower oil (no kind named). Turmeric ¼ + ½ tsp (A) and ½ tsp (B);
    // chilli powder ½ + 2 tsp (A) and 1 tsp (B); coriander 1 tsp + 1 tbsp powder (A) and 1 tsp seeds + 1 tsp powder
    // (B, all counted as coriander seed). Cumin seed 1 tsp and ginger ½ tsp chopped (USDA 2 g a tsp) in both. Only in
    // B, at half: 1 tsp fennel seed (USDA 2 g a tsp), ¼ tsp fenugreek seed, 2 green chillies and a pinch of baking soda.
    // Only in A, at half: ½ cup chopped onion (USDA 160 g a cup), ½ tsp chopped garlic (USDA 2.8 g a tsp) and 2 tbsp
    // coriander leaves (USDA ¼ cup = 4 g). Salt: 1 tsp in each dough; B adds 1 tsp to its gravy, and A's gravy salt
    // ("as required") is taken as B's. Left out: hing and ajwain (both, a pinch to ½ tsp); A's cloves, cinnamon,
    // cardamoms, bay leaf and dried red chilli; B's cloves, bay leaf, 2 dried red chillies, ¼ tsp garam masala and its
    // optional 2 tbsp kasoori methi (no USDA entry).
    batch: [
      ['besan', 200], ['yogurt', 426.0], ['oil_in_dough_sunflower', 49.97], ['turmeric', 2.21], ['chilli_powder', 3.56],
      ['coriander_powder', 6.21], ['cumin', 2.57], ['ginger', 1.23], ['fennel_seed', 1.45], ['fenugreek_seed', 0.67],
      ['green_chilli', 5.8], ['baking_soda', 0.29], ['onion', 40], ['garlic', 0.7], ['coriander_leaves', 1],
      ['salt', 16.05],
    ],
    cook: { flour: 'flour_boiled', dairy: 'milk_heated', veg: 'veg_boiled' },
    // Gravy oil: 2 tbsp (A, 27.2 g, 13.6% of its besan) and 3 tbsp refined oil (B, 40.8 g; ×1.4493 = 59.1 g); mean
    // 43.2 g. A says oil or ghee and B refined oil, so sunflower oil (assumed). Heavy is ×2 (assumed: no published
    // restaurant figure).
    fat: { type: 'sunflower_oil', g: 43.2, heavy_factor: 2 },
    yield: {
      water_g: 362.3,
      loss_pct: 10,
      how: 'Everything plus the water left in the dish, less 10% boiled off in the short simmer (assumed, as for tier 1’s shaak with rasa). The pot the logs boil in is drained, all but one cup kept for the gravy in both recipes (240 g; B ×1.4493 = 347.8 g). Also counted: A’s kneading water (4–5 tbsp, taken as 4½, 67.5 g; B kneads with its yogurt alone) and A’s water for grinding the onion paste (1–2 tbsp, 22.5 g); and the water the logs take up while boiling, 7% of the dough’s weight, from FSANZ AUSNUT’s potato gnocchi and dumplings, boiled, +7% (the nearest published dumpling, assumed for a besan dough): 24.3 g (A) and 22.5 g (B). A 354.3 g, B 370.3 g, mean 362.3 g.',
    },
    servings: [katori(205, 'about 1.03 g/ml (assumed: besan dumplings in a thin yogurt gravy, as tier 1’s dhokli nu shaak)')],
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Gatte ki sabji', url: 'https://www.vegrecipesofindia.com/gatte-ki-sabji-recipe/' },
      { cite: 'Maayeka (Anjana Chaturvedi), Rajasthani gatta curry (gatte ki sabji)', url: 'https://maayeka.com/2013/02/rajasthani-gatte-ki-sabji.html' },
      { cite: 'FSANZ AUSNUT weight-change factors: potato gnocchi, potato dumpling etc., boiled, +7%' },
    ],
  },

  {
    id: 'matar-mushroom',
    name: 'Matar mushroom',
    aliases: [
      'mutter mushroom', 'matar mushroom curry', 'matar mushroom ki sabzi', 'matar mushroom masala', 'mushroom matar',
      'mushroom mutter', 'mushroom matar masala', 'mushroom mutter masala', 'मटर मशरूम', 'मशरूम मटर', 'मटर मशरूम की सब्जी',
      'peas and mushroom curry', 'mushroom peas curry',
    ],
    group: 'Sabzi with gravy',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g mushrooms. Both recipes weigh 200 g button mushrooms, so each is scaled ×2.5: Veg Recipes of India
    // (A; no cream or cashews) and Indian Healthy Recipes (B). Peas: ⅔–¾ cup (A) and ½–¾ cup (B), each at its middle,
    // fresh or frozen, at USDA raw peas' 145 g a cup. Onion: ⅓ cup (A) and ¾–1 cup (B, taken as ⅞) chopped (USDA 160 g a
    // cup). Tomato: 1½ cups (A) and ¾ cup (B) chopped (USDA 180 g a cup). Ginger-garlic paste 1½ tsp (A) and 1 tsp (B),
    // counted as half ginger (USDA 2 g a tsp) and half garlic (USDA 2.8 g a tsp; assumed split). Green chilli 1 in
    // both. Turmeric ½ tsp (A) and ⅛ tsp (B); chilli powder ¼–½ tsp (A) and ½–¾ tsp (B), each at its middle; coriander
    // powder 1 tsp (A) and ¾–1 tsp (B, at its middle). Only in B, at half: ½ tsp cumin seed and 2 tbsp coriander
    // leaves stirred in at the end (USDA ¼ cup = 4 g); A's are a garnish, left out. Salt: A says "as required", so B's
    // ¼ tsp is used for both. Left out: the garam masala in both (¼–½ tsp in A, ¾–1 tsp in B).
    batch: [
      ['mushroom', 500], ['peas', 241.6], ['onion', 241.7], ['tomato', 506.3], ['ginger', 3.13], ['garlic', 4.38],
      ['green_chilli', 10], ['turmeric', 2.34], ['chilli_powder', 2.25], ['coriander_powder', 4.22], ['cumin', 1.31],
      ['coriander_leaves', 2.5], ['salt', 3.75],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: 2–3 tbsp (A, taken as 2½, 34.0 g, 17.0% of the mushrooms) and 1½ tbsp (B, 20.4 g, 10.2%); ×2.5, 85.0 g and
    // 51.0 g, mean 68.0 g. A says oil, B oil or ghee, so sunflower oil (assumed). Heavy is ×2 (assumed: no published
    // restaurant figure).
    fat: { type: 'sunflower_oil', g: 68.0, heavy_factor: 2 },
    yield: {
      water_g: 600,
      loss_pct: 10,
      how: 'Everything plus the water (A 2 cups, 480 g; B adds none and cooks the mushrooms covered in their own juice, so 0 g; mean 240 g, ×2.5 = 600 g), less 10% boiled off in the covered simmer (assumed, as for tier 1’s shaak with rasa).',
    },
    servings: [katori(205, 'about 1.03 g/ml (assumed: mushrooms and peas in an onion-tomato gravy, as tier 1’s gravy shaak)')],
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Matar mushroom (no cream, no cashews)', url: 'https://www.vegrecipesofindia.com/matar-mushroom-recipe/' },
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Matar mushroom', url: 'https://www.indianhealthyrecipes.com/matar-mushroom-recipe-mushroom-curry/' },
    ],
  },

  {
    id: 'soya-chunk-curry',
    name: 'Soya chunk curry',
    aliases: [
      'soya chunks curry', 'soya chunk sabzi', 'soya chunks ki sabzi', 'soya chunks ki sabji', 'soya badi curry',
      'soya badi ki sabzi', 'soyabean badi ki sabzi', 'nutrela curry', 'nutrela ki sabzi', 'सोया चंक्स करी',
      'सोया बड़ी की सब्जी', 'सोयाबीन बड़ी की सब्जी', 'न्यूट्रेला की सब्जी', 'soya bean chunks curry', 'meal maker curry',
      'soya nuggets curry', 'soy chunks curry', 'soya chunks'],
    group: 'Sabzi with gravy',
    processing: 'processed', // soya chunks are extruded defatted soy flour, a factory product
    refined_carbs: false,
    // Per 100 g dry soya chunks, boiled, drained and squeezed in both recipes. Both weigh the chunks: Veg Recipes of
    // India (A) 50 g, ×2; My Food Story (B) 70 g mini chunks, ×1.4286. Onion: A 120 g, B ¼ cup chopped (USDA 160 g a
    // cup). Tomato: A 110 g; B 1 cup tomato puree, which B says is made from fresh tomatoes, weighed at USDA's 242 g a
    // cup for canned crushed tomato (the nearest pureed tomato; assumed); 220 g and 345.7 g. Ginger-garlic paste 1 tsp
    // in both, counted as half ginger (USDA 2 g a tsp) and half garlic (USDA 2.8 g a tsp; assumed split), plus B's 5
    // garlic cloves. Spices (B's marinade and gravy together): turmeric ¼ tsp (A) and ½ tsp (B); chilli powder 1 tsp
    // Kashmiri (A) and 1½ tsp (B); coriander powder 1 tsp (both); cumin powder ½ tsp (A) and ¾ tsp (B). Coriander leaves
    // 2 tbsp (A) and 1 tbsp (B; USDA ¼ cup = 4 g). Only in A, at half: ½ tsp fennel powder (optional, cooked in; USDA
    // 2 g a tsp) and 1 tbsp mint (USDA spearmint 2 tbsp = 11.4 g). Only in B, at half: ½ cup curd in the marinade (USDA
    // yogurt 245 g a cup). Salt: B's ¼ tsp in the marinade and ¼ tsp in the gravy; A says "as required", so B's is
    // used for both. The salt in both recipes' boiling water is drained away with it, so it is left out. Left out:
    // A's optional coconut milk and curry-leaf tempering (a southern variant of the same curry, not the Hindi-belt
    // dish) and its garnish; ½ tsp garam masala in both; B's hing and 1 tsp + 1 tbsp kasuri methi.
    batch: [
      ['soya_chunks', 100], ['onion', 148.6], ['tomato', 282.9], ['ginger', 1.71], ['garlic', 13.11],
      ['turmeric', 1.82], ['chilli_powder', 3.73], ['coriander_powder', 3.09], ['cumin', 2.18], ['fennel_seed', 1.0],
      ['coriander_leaves', 2.71], ['mint', 5.7], ['yogurt', 87.5], ['salt', 4.29],
    ],
    cook: { legume: 'legume_boiled', veg: 'veg_boiled', dairy: 'milk_heated' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: 3 tbsp (A, 40.8 g; ×2 = 81.6 g) and 2 tbsp (B, 27.2 g; ×1.4286 = 38.9 g); mean 60.2 g. A says coconut or
    // any neutral oil and B oil, so sunflower oil (assumed). Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'sunflower_oil', g: 60.2, heavy_factor: 2 },
    yield: {
      water_g: 488.4,
      loss_pct: 10,
      how: 'Everything plus the gravy water (1 cup in each, ×2 = 480 g and ×1.4286 = 342.9 g; mean 411.4 g) and the water the squeezed chunks still hold, taken as 77% of their dry weight (77 g): RECIPE-SPEC’s soak-water convention for soaked pulses (which it takes from Pathan et al. 2023 for chickpeas), assumed for soya chunks. Less 10% boiled off in the covered simmer (assumed, as for tier 1’s shaak with rasa).',
    },
    servings: [katori(205, 'about 1.03 g/ml (assumed: soya chunks in an onion-tomato gravy, as tier 1’s gravy shaak)')],
    estimated: 'Soya chunks are counted as USDA defatted soy flour, the stuff they are extruded from. How much water the squeezed chunks hold is assumed (77% of their dry weight, as for soaked pulses); if they hold twice their dry weight, the curry is about 10% lighter per 100 g.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Meal maker curry (soya chunks curry)', url: 'https://www.vegrecipesofindia.com/soya-chunks-curry/' },
      { cite: 'My Food Story, Soya curry', url: 'https://myfoodstory.com/soya-curry/' },
    ],
  },
];
