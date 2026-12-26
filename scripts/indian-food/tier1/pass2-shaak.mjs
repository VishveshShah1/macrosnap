// Tier 1, Gujarati, second pass: the shaak with rasa that rasa.mjs left out (osaman and plain ringan nu shaak were
// also tried; see "Not built" below). Read by scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier1/pass2-shaak.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 4.5 g a teaspoon and 13.6 g a tablespoon, ghee 12.8 g a tablespoon, salt 6 g a teaspoon, turmeric 3.0 g,
// chilli powder 1.8 g, coriander powder 1.8 g, cumin 2.1 g and mustard seed 2.0 g a teaspoon, a garlic clove 3 g, an
// Indian green chilli about 4 g, cups of 240 ml). Other measures name their USDA food: garlic paste 2.8 g, ginger
// paste 2 g and green chilli paste 3.1 g a teaspoon; onion 110 g medium, 150 g large, 160 g a chopped cup; tomato 123 g
// medium, 182 g large, 180 g a chopped cup; besan 92 g and plain yogurt 245 g a cup; cayenne 5.3 g a tablespoon;
// fenugreek seed 3.7 g and black pepper 2.3 g a teaspoon; packed brown sugar (jaggery) 13.8 g a tablespoon; tamarind
// pulp 120 g a cup; coriander leaves 4 g a ¼ cup; cashews 137 g a cup and 8.6 g a tablespoon (USDA 170571); raw
// green pigeon peas 154 g a cup (USDA 170025); dried pigeon peas 205 g a cup (USDA 172436); scallions 100 g a chopped
// cup and 6 g a chopped tablespoon (USDA 170005). A dried red chilli is taken as 0.5 g of chilli powder (assumed).
// Ginger-garlic paste and ginger-chilli paste are split half and half by volume (assumed). Dhana jeeru is half
// coriander, half cumin, as in the pilot. Ajwain is counted as cumin seed when it is a teaspoon or more; a pinch or
// ¼ tsp is left out. Hing, garam masala, kokum and curry leaves are left out of every dish (under 1 g a batch, and
// no USDA entry for most).
//
// Gathiya: the bought Bhavnagari gathiya is the built `@bhavnagari-gathiya` (no recipe names another kind), weighed
// at 55 g a cup (assumed): the mean of the two Haldiram plain bhujia labels the sev sub-recipe and breakfast.mjs use
// (USDA branded FDC 484246, 35 g a cup; 904996, 50 g per ⅔ cup). Gathiya are thicker than bhujia, so a cup may weigh
// a little less. Buttermilk (chhaas) in a recipe is counted as curd plus water, at Ruchi's Veg Kitchen's ratio: 1½ cups
// of curd (367.5 g) churned into 3 glasses of 220 ml (660 ml), so 0.557 g of curd and 0.443 g of water per ml,
// taking buttermilk as 1 g/ml (assumed).
//
// Not built in this pass (2026-12-06):
//   - Ringan nu shaak (plain brinjal): one recipe only, J Cooking Odyssey's ringan na patika. Three web searches and the
//     usual sites (Tarla Dalal, Archana's Kitchen, Indiaphile, Sanjana Feasts, Mayuri's Jikoni, Cookpad, Zayka Ka
//     Tadka) gave only brinjal with potato, peas, methi or stuffing, or the olo, which are other lines.
//   - Sev dungri nu shaak: the one Gujarati recipe found (Neha's Cook Book) would not load (a server error, in curl
//     and in the browser); the sev pyaz recipes found are Rajasthani or Malwi, a different dish.
//   - Valor muthiya nu shaak: Maayeka deep-fries its muthiya; Archana's Kitchen steams or pan-fries them; Tarla
//     Dalal's page gives no amount for its coconut-coriander paste and takes the muthiya from another recipe, by the
//     cup; Neha's Cook Book would not load. No second steamed (or measured shallow-fried) recipe.
//   - Osaman: only Tarla Dalal keeps all the dal in with measured dal and water. Indiaphile and Spice Up the Curry
//     strain the dal out, Archana's Kitchen gives no water or ghee amounts, and Sanjeev Kapoor's is strained moong water.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

const GATHIYA_CUP = {
  cite: 'USDA branded FDC 484246 and 904996, Haldiram plain bhujia: 35 g a cup and 50 g per ⅔ cup (the cup of gathiya, assumed 55 g)',
};
const BUTTERMILK = {
  cite: "Ruchi's Veg Kitchen, Dhokli (chickpea flour dumplings in gravy): 1½ cups curd churned into 3 glasses (220 ml each) of buttermilk (the curd-to-water ratio of buttermilk)",
  url: 'https://ruchisvegkitchen.com/2016/09/02/dhokli-chikpeas-flour-dumplings-in-gravy/',
};
const FSANZ_LEGUME_DISH =
  'FSANZ AUSNUT weight-change factors: dishes where mature legumes are the major ingredient (bean stew, lentil stew, chilli con carne), boiled, pressure cooked or fried, −10%';
const PATHAN_SOAK =
  'Pathan et al. 2023, Sci Rep, doi:10.1038/s41598-023-33802-y, Table 1: untreated chickpeas gained 75.65–77.75% of their weight in a 9 h soak (77% taken for soaked dried tuvar)';

export const DISHES = [
  {
    id: 'tuvar-na-lilva-nu-shaak',
    name: 'Tuvar na lilva nu shaak',
    aliases: [
      'tuvar na lilva nu shak', 'tuver na lilva nu shaak', 'tuver na lilva nu shak', 'tuvar lilva nu shaak',
      'lilva nu shaak', 'lili tuver nu shaak', 'lili tuvar nu shaak', 'lilva tuver nu shaak', 'tuver dana nu shaak',
      'ghee wala toovar dana', 'toovar dana sabzi', 'tuvar dana sabzi', 'hara toor sabzi', 'fresh pigeon peas curry',
      'green pigeon peas sabzi', 'fresh toor sabzi', 'તુવેરના લીલવાનું શાક', 'તુવેર ના લીલવા નું શાક',
      'લીલી તુવેરનું શાક', 'तुवर दाना की सब्जी', 'हरी तुअर की सब्जी', 'हरे तुअर दाने की सब्जी', 'tuver lilva'],
    group: 'Shaak with rasa',
    processing: 'whole',
    refined_carbs: false,
    // Per 2½ cups of fresh pigeon peas, Sanjeev Kapoor's batch (A, 385 g at USDA's 154 g a cup); GoToChef (B, 2 cups,
    // 308 g) is scaled ×1.25. A pressure cooks the peas in 2 cups of water with turmeric and salt and keeps that water;
    // B boils them in salted water that is poured away. Green garlic: A's 2–3 tbsp chopped bulbs (2.5 tbsp, 15 g) and
    // 2 cups chopped stalks (200 g), counted as spring onion, A only, at half: 107.5 g. Green chilli: A's 1½ tsp paste
    // (4.65 g) and the chilli half of B's 1 tsp ginger-chilli paste (1.55 g, ×1.25 = 1.94 g), mean 3.3 g; its ginger
    // half (1.25 g) counts at half. B alone: 1 onion (110 g) and 2 tomatoes (246 g), ×1.25 and at half; 1 tsp roasted
    // cumin powder and 1 tsp chilli powder, likewise. A alone: ½ tsp turmeric, at half. Salt: A says "to taste"; B
    // lists 1 tsp, of which ¼ tsp goes into the boiling water that is drained, so its ¾ tsp (4.5 g, ×1.25 = 5.6 g)
    // is used for both. Left out: garam masala (both), hing and the coriander leaves B gives no amount for. B serves
    // its shaak with sev and bread; those are logged on their own.
    batch: [
      ['pigeon_peas_green', 385], ['green_garlic', 107.5], ['onion', 68.75], ['tomato', 153.75], ['green_chilli', 3.3],
      ['ginger', 0.63], ['turmeric', 0.75], ['cumin', 1.31], ['chilli_powder', 1.13], ['salt', 5.6],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // Fat: ¼ cup ghee (A, 51.2 g) and 3 tbsp oil (B, 40.8 g, ×1.25 = 51.0 g); mean 51.1 g. The recipes use different
    // fats, so the more usual one for a Gujarati shaak, groundnut oil, is taken and A's ghee is counted as oil (A's
    // ghee is the point of its "ghee wala" title; the two differ by under 1% in energy). Heavy is ×2 (assumed: no
    // published restaurant figure).
    fat: { type: 'groundnut_oil', g: 51.1, heavy_factor: 2 },
    yield: {
      water_g: 240,
      loss_pct: 10,
      how: 'Everything plus the water left in the pot, less 10% boiled off (assumed, as for the other shaak with rasa). A keeps its 2 cups of cooking water (480 g); B adds ¼ cup after draining its peas and cooks it away until the pan is dry, so none of B’s is counted. The mean is 240 g. The water the drained peas of B take up while boiling is not counted.',
    },
    servings: [
      katori(170, 'about 0.85 g/ml, judged: boiled green peas are 160 g a cup (USDA 170420, 0.67 g/ml) and a little gravy fills the gaps'),
      { unit: 'serving', label: '1 serving', share: 1 / 4, source: 'Sanjeev Kapoor: 4 servings from 2½ cups of peas (GoToChef: 3 from 2 cups, 3.75 at this scale)' },
    ],
    estimated: 'Green garlic is counted as USDA’s spring onions, since USDA never analysed green garlic. The water left in the shaak rests on the two recipes’ very different methods (one keeps its cooking water, one cooks the pan dry) and an assumed 10% boil-off. Neither recipe is titled as this dish: Sanjeev Kapoor’s is ghee wala toovar dana, and GoToChef’s is a tuver na thotha made with fresh tuver (the list’s tuver totha line is the dried-pea dish). Both cook fresh green pigeon peas as a shaak, which is how the list defines this line.',
    sources: [
      { cite: 'Sanjeev Kapoor, Ghee wala toovar dana', url: 'https://www.sanjeevkapoor.com/Recipe/ghee-wala-toovar-dana-9498158' },
      { cite: 'GoToChef (Safiya), Tuver na thotha (fresh tuver)', url: 'https://www.justgotochef.com/recipes/tuver-na-thotha-recipe' },
      { cite: 'USDA SR Legacy 170025 Pigeonpeas, immature seeds, raw: 154 g a cup; 170005 Onions, spring or scallions, raw: 100 g a chopped cup, 6 g a chopped tablespoon' },
    ],
  },

  {
    id: 'saragva-nu-shaak',
    name: 'Saragva nu shaak',
    aliases: [
      'saragva nu shak', 'saragva nu saak', 'sargva nu shaak', 'saragwa nu shaak', 'sargwa nu shaak',
      'saragva besan nu shaak', 'saragva dahi besan nu shaak', 'drumstick curry', 'drumstick besan curry',
      'drumstick sabzi', 'drumstick yogurt curry', 'moringa pod curry', 'sahjan ki sabzi', 'saragva ni sing nu shaak',
      'સરગવાનું શાક', 'સરગવા નું શાક', 'સરગવાની શીંગનું શાક', 'सहजन की सब्जी', 'ड्रमस्टिक की सब्जी',
    ],
    group: 'Shaak with rasa',
    processing: 'whole',
    refined_carbs: false,
    // Per ½ cup of yogurt, the amount both recipes use, so neither is scaled. Both thicken the drumsticks' cooking
    // water with besan and yogurt (DISHES.md says a besan-tomato gravy; neither recipe uses tomato). Drumsticks: 3
    // (Indiaphile, A) and 10 long ones (Mayuri's Jikoni, B), at USDA's 11 g a pod (assumed: USDA weighs only a 15⅓-inch
    // pod), so 33 g and 110 g, mean 71.5 g. Besan ⅓ cup (A, 30.7 g) and 3–4 tbsp (B, 3.5 tbsp, 20.1 g), mean 25.4 g.
    // Cumin seed 1 tsp in both. Turmeric ¼ tsp (A) and ½ tsp (B). Green chilli: 1 small (A, 4 g) and 1 tsp paste
    // (B, 3.1 g). Salt 1 tsp (A) and 1–1¼ tsp (B, the middle), mean 6.4 g. Coriander leaves: B's 2 tbsp (2 g); A
    // garnishes with no amount, so B's is used. A alone, at half: ½ cup chopped onion (80 g), ¼ tsp fenugreek seed,
    // ¼ tsp black pepper and ½ tsp chilli powder. B alone, at half: ½ tsp mustard seed and 1 tsp each garlic and ginger
    // paste. Left out: hing (both) and B's ¼ tsp ajwain.
    batch: [
      ['drumstick', 71.5], ['besan', 25.4], ['yogurt', 122.5], ['onion', 40], ['cumin', 2.1], ['fenugreek_seed', 0.46],
      ['turmeric', 1.13], ['black_pepper', 0.29], ['green_chilli', 3.55], ['chilli_powder', 0.45], ['salt', 6.38],
      ['mustard_seed', 0.5], ['garlic', 1.4], ['ginger', 1], ['coriander_leaves', 2],
    ],
    cook: { veg: 'veg_boiled', flour: 'flour_boiled', dairy: 'milk_heated' },
    // Fat: 3 tbsp oil in both (40.8 g). No kind named, so groundnut oil. Heavy is ×2 (assumed: no published
    // restaurant figure).
    fat: { type: 'groundnut_oil', g: 40.8, heavy_factor: 2 },
    yield: {
      water_g: 480,
      loss_pct: 10,
      how: 'Everything plus the water the drumsticks are boiled in, which both recipes keep as the gravy (1½ cups in A, 2½ cups in B; mean 480 g), less 10% boiled off in the simmer (assumed, as for dal and kadhi).',
    },
    servings: [
      katori(205, 'a thin gravy with drumstick pieces, about 1.03 g/ml (assumed, as the dal)'),
      { unit: 'serving', label: '1 serving', share: 1 / 4, source: 'both recipes: 4 servings from ½ cup of yogurt' },
    ],
    estimated: 'Drumsticks are weighed by USDA’s one pod measure (11 g for a 15⅓-inch pod), though pods vary in size, and the stringy skin that is chewed and left on the plate is counted as eaten, so the drumstick share is uncertain either way; it is a small part of the energy.',
    sources: [
      { cite: 'Indiaphile, Saragva nu shaak (drumstick curry)', url: 'https://indiaphile.info/saragva-nu-shaak/' },
      { cite: "Mayuri's Jikoni, Drumstick curry (saragva nu shaak)", url: 'https://mayuris-jikoni.com/2013/04/24/drumstick-curry-saragva-nu-shaak/' },
      { cite: 'USDA SR Legacy 170483 Drumstick pods, raw: 11 g a pod (15⅓ in), 100 g a cup of slices' },
    ],
  },

  {
    id: 'gathiya-nu-shaak',
    name: 'Gathiya nu shaak',
    aliases: [
      'gathiya nu shak', 'gathiya nu saak', 'ganthiya nu shaak', 'gathia nu shaak', 'ganthia nu shaak',
      'kathiyawadi gathiya nu shaak', 'kathiawadi gathiya nu shaak', 'gathiya sabzi', 'gathiya ki sabzi',
      'ganthiya ki sabzi', 'gathiya curry', 'gathiya tameta nu shaak', 'ગાંઠિયાનું શાક', 'ગાંઠિયા નું શાક',
      'गाठिया की सब्जी', 'गांठिया की सब्जी',
    ],
    group: 'Shaak with rasa',
    processing: 'processed', // the gathiya are a fried, salted snack
    refined_carbs: false,
    // Per 2 cups of gathiya (110 g), Tarla Dalal's batch (B); Zayka Ka Tadka (A, 1 cup) is scaled ×2. Both name
    // Bhavnagari gathiya (B says ganthia). Curd: B's ¾ cup (183.75 g; its ingredient list is garbled, so the ¾ cup of
    // curd and 2 cups of water come from its method) and A's 3 tbsp buttermilk (×2 = 90 ml: 50.1 g curd and 39.9 g
    // water at Ruchi's ratio), mean 116.9 g. Onion: 1 (A, marked optional, 110 g, ×2) and ½ cup chopped (B, 80 g),
    // mean 150 g. Tomato: 2 puréed (A, 246 g, ×2) and ¼ cup chopped (B, 45 g), mean 268.5 g. Garlic: 6–7 cloves (A,
    // marked optional, 19.5 g, ×2) and half of B's ½ tbsp ginger-garlic paste (2.1 g), mean 20.6 g; ginger ½ tsp paste
    // (A, ×2) and the other half of B's paste (1.5 g), mean 1.75 g. Mustard seed ½ tsp (A, ×2) and 1 tsp (B). Cumin:
    // ½ tsp seed and 1 tsp powder (A, ×2) and ½ tsp seed (B). Chilli powder 1 tsp (A, ×2) and ½ tsp plus 2 dried red
    // chillies (B). Turmeric ½ tsp in both. A alone, at half: 1 tsp coriander powder. Coriander leaves: B's 2 tbsp; A's
    // "a handful" has no amount, so B's is used. Salt is "to taste" in both: 1% of the cooked weight (salt assumed).
    batch: [
      ['@bhavnagari-gathiya', 110], ['yogurt', 116.9], ['onion', 150], ['tomato', 268.5], ['garlic', 20.55],
      ['ginger', 1.75], ['mustard_seed', 2], ['cumin', 3.68], ['chilli_powder', 2.75], ['turmeric', 2.25],
      ['coriander_powder', 1.8], ['coriander_leaves', 2], ['salt', 10.7],
    ],
    cook: { veg: 'veg_boiled', dairy: 'milk_heated' },
    rf: { tomato: 'tomato_boiled' },
    // Fat: 1 tbsp oil (A, 13.6 g, ×2 = 27.2 g) and 2 tsp (B, 9.0 g); mean 18.1 g. No kind named, so groundnut oil.
    // The gathiya's own frying oil is inside the gathiya. Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'groundnut_oil', g: 18.1, heavy_factor: 2 },
    yield: {
      water_g: 500,
      loss_pct: 10,
      how: 'Everything plus the gravy water, less 10% boiled off (assumed, as for the other shaak with rasa). B adds 2 cups (480 g); A adds water "as needed", so B’s 480 g is used for A too, plus the 39.9 g of water in A’s buttermilk: 519.9 g. The mean is 500 g.',
    },
    servings: [katori(200, 'a tomato gravy with gathiya, about 1.0 g/ml, as sev tameta (USDA stewed tomatoes 255 g per cup, 1.08 g/ml; the gathiya are lighter)')],
    estimated: 'The gathiya are weighed by the cup at 55 g, from two packet labels for bhujia, a thinner fried besan snack; the curd in one recipe’s buttermilk comes from another cook’s ratio.',
    sources: [
      { cite: 'Zayka Ka Tadka (Shraddha Thakrar, guest author), Gathiya nu shaak (Kathiyawadi gathiya nu saak)', url: 'https://www.zaykakatadka.com/recipe/gathiya-nu-shaak-kathiyawadi-gathiya-nu-saak/' },
      { cite: 'Tarla Dalal, Gathiya nu shaak (Gujarati recipe)', url: 'https://www.tarladalal.com/gathiya-nu-shaak--gujarati-recipe-604r' },
      GATHIYA_CUP,
      BUTTERMILK,
    ],
  },

  {
    id: 'kaju-gathiya-nu-shaak',
    name: 'Kaju gathiya nu shaak',
    aliases: [
      'kaju gathiya nu shak', 'kaju gathiya nu saak', 'kaju ganthiya nu shaak', 'kaju gathia nu shaak', 'kaju gathiya',
      'kaju ganthiya', 'kaju gathiya sabzi', 'kaju gathiya ki sabzi', 'kathiyawadi kaju gathiya', 'cashew gathiya curry',
      'cashew and gathiya curry', 'કાજુ ગાંઠિયાનું શાક', 'કાજુ ગાંઠિયા નું શાક', 'કાજુ ગાંઠિયા', 'काजू गाठिया की सब्जी',
      'काजू गाठिया',
    ],
    group: 'Shaak with rasa',
    processing: 'processed', // the gathiya are a fried, salted snack
    refined_carbs: false,
    // Per 100 g of cashews. Deepa Rupani (A, Cookpad) uses ½ cup split cashews (68.5 g at USDA's 137 g a cup), scaled
    // ×1.460; Jasmin Motta (B, Cookpad) ¾ cup halves plus 1 tbsp pieces (111.4 g), scaled ×0.898. Bhavnagari gathiya
    // 1½ cups (A) and ½ cup (B), at 55 g a cup (assumed). Tomatoes: 2 puréed (A, medium, 246 g) and 3 big (B, large,
    // 546 g). Onions: 2 (A, medium, 220 g) and 2 big (B, large, 300 g). Ginger-garlic paste 1 tbsp in both, split half
    // and half. Chilli powder 1 tsp in both. Dhana jeeru 1 tsp in both. Turmeric ½ tsp (A) and ¼ tsp (B). A alone, at
    // half: 2 tbsp curd and 1 tsp cumin seed. B alone, at half: 1 tsp green chilli paste. Coriander leaves: A's 2 tbsp
    // (2 g, ×1.460); B garnishes with no amount, so A's is used. Salt is "to taste" in both: 1% of the cooked weight
    // (salt assumed). Ghee, the smaller of the two fats: 1 tbsp (A, 12.8 g, ×1.460 = 18.7 g) and 2–3 tbsp (B, the
    // middle, 32 g, ×0.898 = 28.7 g), mean 23.7 g, part of the base (the ghee_in_dough entry, here ghee in the
    // tempering, as dal-rice.mjs does). Left out: garam masala (both) and hing (A).
    batch: [
      ['cashews', 100], ['@bhavnagari-gathiya', 72.57], ['tomato', 424.73], ['onion', 295.29], ['garlic', 4.95],
      ['ginger', 3.54], ['yogurt', 22.35], ['cumin', 2.77], ['coriander_powder', 1.06], ['chilli_powder', 2.12],
      ['turmeric', 1.43], ['green_chilli', 1.39], ['coriander_leaves', 2.92], ['ghee_in_dough', 23.71], ['salt', 11.9],
    ],
    cook: { veg: 'veg_boiled', dairy: 'milk_heated' },
    rf: { tomato: 'tomato_boiled' },
    // Fat: 2 tbsp oil in both (27.2 g), ×1.460 = 39.7 g and ×0.898 = 24.4 g; mean 32.1 g, the larger of the two fats.
    // No kind named, so groundnut oil. Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'groundnut_oil', g: 32.1, heavy_factor: 2 },
    yield: {
      water_g: 350.4,
      loss_pct: 10,
      how: 'Everything plus the gravy water, less 10% boiled off (assumed, as for the other shaak with rasa). A adds about 1 cup (240 g, ×1.460 = 350.4 g); B adds "a little" with no amount, so A’s is used for both.',
    },
    servings: [katori(200, 'a thick onion-tomato gravy with cashews and gathiya, about 1.0 g/ml (assumed, as sev tameta)')],
    estimated: 'The gathiya are weighed by the cup at 55 g, from two packet labels for bhujia, a thinner fried besan snack. The energy is above most gravy shaak because both recipes use a lot of cashews, oil and ghee; that is the dish, not an error.',
    sources: [
      { cite: 'Deepa Rupani on Cookpad, Kaju gathiya nu shaak', url: 'https://cookpad.com/eng/recipes/24867580' },
      { cite: 'Jasmin Motta on Cookpad, Kaju gathiya nu shaak', url: 'https://cookpad.com/eng/recipes/13795685' },
      GATHIYA_CUP,
      { cite: 'USDA SR Legacy 170571 Nuts, cashew nuts, dry roasted: 137 g a cup of halves and whole, 8.6 g a tablespoon (the cup of cashews)' },
    ],
  },

  {
    id: 'dahi-tikhari',
    name: 'Dahi tikhari',
    aliases: [
      'dahi ni tikhari', 'dahi tikhadi', 'dahi ni tikhadi', 'kathiyawadi dahi tikhari', 'kathiawadi dahi tikhari',
      'dahi tadka', 'dahi ka tadka', 'tadke wali dahi', 'tempered curd', 'curd tadka', 'garlic tempered curd',
      'દહીં તીખારી', 'દહીંની તીખારી', 'દહીં ની તીખારી', 'दही तड़का', 'दही का तड़का', 'दही तिखारी',
    ],
    group: 'Shaak with rasa',
    processing: 'whole',
    refined_carbs: false,
    // Per 2 cups of curd (490 g), the amount both recipes use, so neither is scaled. Garlic: 10 cloves (Hebbar's
    // Kitchen, A, 30 g) and 6 (Deepa Rupani, B, 18 g), mean 24 g. Cumin: 1 tsp seed and ¼ tsp powder (A) and 1 tsp
    // roasted powder (B). Chilli powder: 1 tsp plus 2 dried red chillies (A, 2.8 g) and 1 tbsp Kashmiri (B, 5.3 g).
    // Coriander powder ½ tsp (A) and 1 tsp (B). Turmeric ¼ tsp (A) and ½ tsp (B). A alone, at half: ½ tsp mustard
    // seed. Coriander leaves: A's 2 tbsp (2 g); B garnishes with no amount, so A's is used. Salt: A's ½ tsp (3 g);
    // B says "to taste", so A's is used for both. The curd is not cooked: A pours the hot tempering over it, and B
    // stirs it into the pan after the heat is turned off.
    batch: [
      ['yogurt', 490], ['garlic', 24], ['cumin', 2.36], ['mustard_seed', 0.5], ['chilli_powder', 4.05],
      ['coriander_powder', 1.35], ['turmeric', 1.13], ['coriander_leaves', 2], ['salt', 3],
    ],
    cook: { dairy: 'none', veg: 'veg_fried' },
    // Fat: 2 tbsp ghee (A, 25.6 g) and 2 tbsp oil (B, 27.2 g); mean 26.4 g. The recipes use different fats, so the
    // more usual one for this Kathiawadi dish, groundnut oil, is taken and A's ghee is counted as oil. Heavy is ×2
    // (assumed: no published restaurant figure).
    fat: { type: 'groundnut_oil', g: 26.4, heavy_factor: 2 },
    yield: {
      factor: 0.87,
      of: ['garlic'],
      how: 'The curd keeps its weight (it is not heated); the garlic fried in the tempering keeps 87% (FSANZ AUSNUT, onion cooked transparent, −13%, taken for garlic, assumed). Spices and salt keep theirs.',
    },
    servings: [katori(204, 'plain whole-milk yogurt 245 g per cup of 240 ml (USDA SR Legacy 171284), 1.02 g/ml')],
    sources: [
      { cite: "Hebbar's Kitchen, Dahi tadka (dahi tikhari, dahi ka tadka)", url: 'https://hebbarskitchen.com/wprm_print/dahi-tadka-recipe-dahi-tikhari-dahi-ka-tadka-tadke-wali-dahi' },
      { cite: 'Deepa Rupani on Cookpad, Dahi tikhari', url: 'https://cookpad.com/eng/recipes/12854954' },
      { cite: 'FSANZ AUSNUT weight-change factors: onion cooked transparent −13% (taken for the fried garlic)' },
    ],
  },

  {
    id: 'dhokli-nu-shaak',
    name: 'Dhokli nu shaak',
    aliases: [
      'dhokli nu shak', 'dhokli nu saak', 'kathiyawadi dhokli nu shaak', 'kathiawadi dhokli nu shaak',
      'besan dhokli nu shaak', 'besan ni dhokli nu shaak', 'besan dhokli curry', 'besan dhokli sabzi',
      'chickpea flour dumplings in gravy', 'gram flour dumplings curry', 'ઢોકળીનું શાક', 'ઢોકળી નું શાક',
      'બેસનની ઢોકળીનું શાક', 'बेसन ढोकली की सब्जी', 'ढोकली की सब्जी',
    ],
    group: 'Shaak with rasa',
    processing: 'processed', // the dhokli are a cooked besan dough, like a steamed farsan
    refined_carbs: false,
    // Per 1 cup of besan (92 g), the amount both recipes use, so neither is scaled. Archana's Kitchen (A) cooks a
    // besan batter in 1½ cups of water, sets and steams it, and simmers the pieces in spiced buttermilk; Spicing Your
    // Life (B, Srivalli, sharing a recipe given to her for the Indian Cooking Challenge) cooks the besan in 2½ cups of
    // water, sets it and simmers the pieces in 2 cups of water with ½ cup sour buttermilk. Buttermilk: 1 cup (A) and
    // ½ cup (B), mean 180 ml: 100.2 g curd and 79.8 g water at Ruchi's ratio. Chilli powder: ½ tsp in the dhokli and
    // ½ tsp in the gravy (A, 1.8 g); 1 tsp and ½ tsp plus 2 dried red chillies (B, 3.7 g). Turmeric: a pinch (A, taken
    // as ⅛ tsp, 0.38 g, assumed) and ¼ tsp (B). Cumin: 1 tsp ajwain (counted as cumin seed) and 1 tsp cumin seed (A)
    // and ½ tsp (B). Mustard seed ½ tsp in both. B alone, at half: 2–3 garlic cloves and ¼ tsp coriander powder. Salt
    // is "to taste" in both: 1% of the cooked weight (salt assumed). Left out: A's ½ tsp garam masala and the
    // coriander leaves A gives no amount for.
    batch: [
      ['besan', 92], ['yogurt', 100.2], ['chilli_powder', 2.75], ['turmeric', 0.56], ['cumin', 2.63],
      ['mustard_seed', 1], ['garlic', 3.75], ['coriander_powder', 0.23], ['salt', 9.1],
    ],
    cook: { flour: 'flour_boiled', dairy: 'milk_heated', veg: 'veg_boiled' },
    // Fat: 1 tbsp oil (A, 13.6 g) and 2 tbsp (B, 27.2 g); mean 20.4 g. No kind named, so groundnut oil. Heavy is ×2
    // (assumed: no published restaurant figure).
    fat: { type: 'groundnut_oil', g: 20.4, heavy_factor: 2 },
    yield: {
      water_g: 799.8,
      loss_pct: 10,
      how: 'Everything plus all the water, less 10% boiled off (assumed, as for dal and kadhi). A: 1½ cups in the dhokli batter and the 106.4 g of water in its cup of buttermilk, 466.4 g. B: 2½ cups in the dhokli, 2 cups in the gravy and the 53.2 g of water in its buttermilk, 1133.2 g. The mean is 799.8 g.',
    },
    servings: [katori(205, 'a thin gravy with besan dumplings, about 1.03 g/ml (assumed, as the dal)')],
    estimated: 'The cooked weight rests on the two recipes’ water (A’s is less than half of B’s) and an assumed 10% boil-off, and the curd in their buttermilk on another cook’s ratio.',
    sources: [
      { cite: "Archana's Kitchen, Kathiawadi dhokli nu shaak", url: 'https://www.archanaskitchen.com/recipe/kathiawadi-dhokli-nu-shaak-recipe' },
      { cite: 'Spicing Your Life (Srivalli), Dhokli nu shaak (Gujarati special)', url: 'https://www.spicingyourlife.com/dhokli-nu-shaak-gujarati-special-how-to/' },
      BUTTERMILK,
    ],
  },

  {
    id: 'tuver-totha',
    name: 'Tuver totha',
    aliases: [
      'tuver na totha', 'tuvar na totha', 'tuvar totha', 'tuver thotha', 'tuvar thotha', 'tuver na thotha',
      'tuvar na thotha', 'surti totha', 'surati totha', 'sukhi tuver na totha', 'dried pigeon peas curry',
      'pigeon pea beans curry', 'whole toor curry', 'gungo peas curry', 'તુવેરના ઠોઠા', 'તુવેર ના ઠોઠા',
      'તુવેર ઠોઠા', 'ઠોઠા', 'तुवर के ठोठे', 'तुअर के ठोठे', 'totha'],
    group: 'Shaak with rasa',
    processing: 'whole',
    refined_carbs: false,
    // Per 250 g of dried whole tuvar, J Cooking Odyssey's batch (A); My Vegetarian Roots (B, 1 cup, 205 g at USDA's
    // raw pigeon peas) is scaled ×1.2195. Both soak the dried peas overnight and cook them in water they keep (A names
    // its dish tuvar nu shaak, "gungo peas"; B calls it totha). Ginger: 1 tsp paste (A) and 1 tsp (B). Green chilli
    // 1 tsp in both (3.1 g). Cumin: 1 tsp powder (A) and 1 tsp seed plus 1 tsp powder (B). Turmeric 1 tsp in both.
    // Chilli powder 1 tsp (A) and 2 tsp plus 2 dried red chillies (B). Coriander powder 2 tsp (A) and 1 tsp (B).
    // Coriander leaves 4 tbsp (A, 4 g) and ½ cup (B, 8 g). A alone, at half: 1 tsp mustard seed, 4 tbsp packed
    // jaggery (55.2 g) and 4 tbsp tamarind pulp (30 g). B alone, at half: 1 cup each chopped onion and tomato, 1 cup
    // green garlic (counted as spring onion, 100 g; B sautés it with the onions and tops the bowls with more, which isn't counted) and 1 tsp minced garlic
    // (2.8 g). Salt: A gives no amount, so B's 2 tsp (1 tsp in the cooking water, 1 tsp with the onions; 14.6 g at
    // this scale) is used for both. B also boils its peas with 1 tbsp of oil (16.6 g at this scale),
    // which stays in the pot: at half, 8.3 g, part of the base (oil_in_base). Left out: B's garam masala.
    batch: [
      ['tuvar_dal', 250], ['onion', 97.6], ['tomato', 109.8], ['green_garlic', 61], ['ginger', 2.22], ['garlic', 1.71],
      ['green_chilli', 3.44], ['mustard_seed', 1], ['cumin', 3.61], ['turmeric', 3.33], ['chilli_powder', 3.71],
      ['coriander_powder', 2.9], ['jaggery', 27.6], ['tamarind', 15], ['coriander_leaves', 6.88], ['salt', 14.63],
      ['oil_in_base', 8.29],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // Fat: 3 tbsp oil (A, 40.8 g) and ¼ cup peanut oil (B, 54.4 g, ×1.2195 = 66.3 g); mean 53.6 g, groundnut oil.
    // Heavy is ×2 (assumed: no published restaurant figure).
    fat: { type: 'groundnut_oil', g: 53.6, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -10,
      water_g: 1137.9,
      how: 'Everything in the pot, plus the cooking fat and all its water, less 10% (FSANZ AUSNUT, dishes where mature legumes are the major ingredient, boiled or pressure cooked). A pressure cooks the soaked peas in 3 cups of water, sets that water aside and adds water back later with no amount, so the same 3 cups are taken to go back in (assumed): 720 g, plus the water the soaked peas carry in, 77% of their 250 g dry weight, 192.5 g (Pathan et al. 2023’s chickpea figure, assumed for tuvar): 912.5 g. B boils its soaked peas in 4 cups and keeps it (960 g, plus 77% of 205 g, 157.9 g; ×1.2195 = 1363.3 g). The mean is 1137.9 g.',
    },
    servings: [katori(212, 'beans in a thick gravy, about 1.06 g/ml: USDA canned baked beans, plain (175182), 254 g a cup')],
    estimated: 'Green garlic is counted as USDA’s spring onions, and the water the soaked peas take up is taken from a chickpea soaking study (77% of the dry weight).',
    sources: [
      { cite: 'J Cooking Odyssey, Tuver (gungo or pigeon peas) curry', url: 'https://www.jcookingodyssey.com/tuver-gungo-or-pigeon-peas-curry/' },
      { cite: 'My Vegetarian Roots, Totha (pigeon pea beans curry)', url: 'https://myvegetarianroots.com/wprm_print/totha-pigeon-pea-beans-curry' },
      { cite: FSANZ_LEGUME_DISH },
      { cite: PATHAN_SOAK },
      { cite: 'USDA SR Legacy 172437 Pigeon peas (red gram), mature seeds, cooked, boiled, without salt, from 172436 raw (205 g a cup)' },
    ],
  },
];
