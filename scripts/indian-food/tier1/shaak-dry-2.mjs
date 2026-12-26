// Tier 1, Gujarati: dry shaak, part 2 (beans, gourds and raw banana). Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier1/shaak-dry-2.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow
// RECIPE-SPEC.md's table (oil 13.6 g a tablespoon, salt 6 g a teaspoon, turmeric 3.0 g, chilli powder 1.8 g,
// coriander powder 1.8 g and cumin 2.1 g a teaspoon, a garlic clove 3 g, an Indian green chilli 4 g); any other
// measure names its USDA food. Pastes are weighed as the chopped food (assumed): ginger 2 g a teaspoon and garlic 2.8 g a
// teaspoon (USDA SR Legacy), green chilli 3.1 g a teaspoon (USDA hot chilli peppers, ½ cup chopped = 75 g). Lemon
// juice is 5.1 g a teaspoon (USDA 244 g a cup), chopped coriander leaves 1 g a tablespoon (USDA ¼ cup = 4 g).
// Dhana jeeru (coriander-cumin powder) is counted as half coriander and half cumin (assumed split). Hing is left out
// everywhere (under 1 g). Ajwain has no USDA entry; where a recipe uses more than a pinch it is counted as cumin
// seed at cumin's 2.1 g a teaspoon (assumed: both are small dried seeds of the same plant family).
// Beans and gourds are used at the weights the recipes give; the tips and strings trimmed off beans are taken as
// negligible (assumed). Heavy is ×2 for every dish (assumed: no published restaurant or caterer figure was found).

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

const BOGNAR = 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03)';

// Three vegetables USDA never analysed, each counted as its nearest analysed relative.
export const NEW_INGREDIENTS = {
  // Val papdi is the young pod of the hyacinth bean (Dolichos lablab, the species USDA names). USDA calls its entry
  // "immature seeds", but its 87.9% water and 2.1 g protein are those of whole young pods (USDA's shelled immature
  // lima beans are 70.2% water), and val papdi is eaten as the whole pod with the strings pulled off.
  valor_papdi: {
    fdc: 169234,
    water: 87.9,
    rf: 'veg',
    proxy: 'Hyacinth-beans, immature seeds, raw (Dolichos lablab, the val plant): USDA names it seeds, but its water and protein are those of the young whole pods eaten as val papdi',
  },
  // Pointed gourd (parval, Trichosanthes dioica) has no USDA entry. Ridge gourd (Luffa) is in the same tribe of the
  // gourd family, Sicyoeae (Wikipedia, Trichosanthes and Luffa), and is cooked the same way.
  pointed_gourd: {
    fdc: 168414,
    fill: 170487, // as the central ridge_gourd: summer squash for the columns towelgourd was never measured for
    water: 93.8,
    rf: 'veg',
    proxy: 'Gourd, dishcloth (towelgourd, Luffa), raw: USDA has no pointed gourd (parval, Trichosanthes dioica); both are in the gourd tribe Sicyoeae',
  },
  // Spiny gourd (kankoda, kantola, Momordica dioica) has no USDA entry; bitter gourd is the same genus, Momordica.
  spiny_gourd: {
    fdc: 168393,
    fill: 170487, // as the central bitter_gourd: summer squash for the columns bitter gourd was never measured for
    water: 94.0,
    rf: 'veg',
    proxy: 'Balsam-pear (bitter gourd, Momordica charantia) pods, raw: USDA has no spiny gourd (kankoda, Momordica dioica), the same genus',
  },
};

export const DISHES = [
  {
    id: 'fansi-nu-shaak',
    name: 'Fansi nu shaak',
    aliases: [
      'fansi nu shak', 'fansi shaak', 'fansi sabzi', 'phansi nu shaak', 'phansi nu shak', 'french beans shaak',
      'french beans sabzi', 'french beans ki sabzi', 'french bean stir fry', 'green beans shaak', 'gujarati green beans',
      'ફણસીનું શાક', 'ફણસી નું શાક', 'फ्रेंच बीन्स की सब्जी', 'फणसी की सब्जी', 'farasbi bhaji'],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g green beans. Mayuri's Jikoni (A) weighs 250 g, so ×2; Indiaphile (B) weighs 350 g, so ×1.4286.
    // Turmeric ¼ tsp (A) and ½ tsp (B). Garlic 1 tsp chopped (A, marked optional but part of the dish) and 3 cloves
    // (B). Dhana jeeru 1 tsp (A) and ½ tbsp (B). Cumin here is that cumin half plus ajwain counted as cumin: ¼ tsp (A)
    // and 1 tsp (B). Salt ¾ tsp (A) and ½ tsp (B). A alone: 1 tbsp sesame seeds (9 g), 1 tsp each green chilli and
    // ginger paste, ¼ tsp sugar, 1 tsp lemon juice, 2 tbsp chopped coriander; B alone: ½ tsp Kashmiri chilli powder
    // (as cayenne); each at half. Left out: hing (B) and B's pinch of black pepper. B's page mentions cayenne in its
    // method, but its card doesn't list it, so it isn't counted.
    batch: [
      ['green_beans', 500], ['sesame', 9], ['turmeric', 1.8], ['chilli_powder', 0.65], ['green_chilli', 3.1],
      ['ginger', 2], ['garlic', 9.2], ['coriander_powder', 1.9], ['cumin', 4.2], ['sugar', 1.05], ['lemon_juice', 5.1],
      ['coriander_leaves', 2], ['salt', 6.6],
    ],
    cook: { veg: 'veg_stirfry' },
    // Oil: 2 tbsp in both, 27.2 g: 54.4 g per 500 g (A) and 38.9 g (B); the mean, 46.6 g. A names no kind; B's is
    // avocado oil "or neutral oil", so groundnut oil (FATS has no avocado oil).
    fat: { type: 'groundnut_oil', g: 46.6, heavy_factor: 2 },
    yield: {
      factor: 0.93,
      of: ['green_beans'],
      how: 'Green beans keep 93% of their weight (Bognár 2002, green beans stewed, 0.93 ± 0.02, n = 55; FSANZ gives green beans boiled or steamed −7%, the same). Spices, aromatics, sesame and salt keep theirs. Neither recipe adds water (B steams the beans first, which Bognár’s factor covers).',
    },
    servings: [katori(104, 'cooked green beans 125 g per cup (USDA SR Legacy 169141), 0.52 g/ml')],
    sources: [
      { cite: "Mayuri's Jikoni, Fansi nu shaak", url: 'https://mayuris-jikoni.com/wprm_print/fansi-nu-shaak' },
      { cite: 'Indiaphile, Fansi nu shaak', url: 'https://indiaphile.info/fansi-nu-shaak/' },
      { cite: `${BOGNAR}: green beans stewed, 0.93` },
    ],
  },
  {
    id: 'valor-nu-shaak',
    name: 'Valor nu shaak',
    aliases: [
      'valor nu shak', 'valor shaak', 'valor papdi nu shaak', 'valor papdi nu shak', 'val papdi nu shaak',
      'val papdi sabzi', 'valor papdi sabzi', 'papdi nu shaak', 'papdi nu shak', 'flat beans shaak', 'flat beans sabzi',
      'indian flat beans sabzi', 'sem ki sabzi', 'sem phali ki sabzi', 'hyacinth bean sabzi',
      'વાલોરનું શાક', 'વાલોર પાપડીનું શાક', 'પાપડીનું શાક', 'सेम की सब्जी', 'वालोर पापड़ी की सब्जी',
    ],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g val papdi, J Cooking Odyssey's batch (A, weighed). Indiaphile (B) uses 2 cups of chopped papdi, counted
    // at USDA's 80 g a cup of hyacinth beans (160 g), so ×3.125. Cumin: A's 1 tsp ajwain and the cumin half of its 2 tsp
    // dhana jeeru; B's 1 tsp ajwain. Garlic: 1 tsp minced (A, marked optional, part of the dish) and 4 cloves (B).
    // Turmeric 1 tsp (A) and ½ tsp (B). Lemon juice 1 tsp (A) and a squeeze (B, taken as USDA's lemon wedge, 5.9 g, assumed). A alone: 1
    // tsp chilli powder, 1 tsp sugar (optional, part of the dish), the coriander half of the dhana jeeru. B alone: 1
    // cup chopped coriander leaves cooked into the masala (USDA ¼ cup = 4 g, so 16 g), 2 green chillies and 1 tsp
    // mustard seed. Each is at half. Salt: neither gives an amount, so 6 g, about 1% of the cooked weight (salt
    // assumed). Left out: hing (½ tsp in B), ¼ tsp garam masala (A, no USDA entry) and A's coriander, a garnish.
    batch: [
      ['valor_papdi', 500], ['coriander_leaves', 25], ['green_chilli', 12.5], ['garlic', 20.2], ['turmeric', 3.85],
      ['chilli_powder', 0.9], ['coriander_powder', 0.9], ['cumin', 5.4], ['mustard_seed', 3.1], ['sugar', 2.1],
      ['lemon_juice', 11.75], ['salt', 6],
    ],
    cook: { veg: 'veg_stirfry' },
    // Oil: 4 tbsp per 500 g (A, 54.4 g) and 1 tbsp "oil or ghee" per 160 g (B, 13.6 g, ×3.125 = 42.5 g); the mean,
    // 48.5 g. Neither names a kind of oil, so groundnut oil.
    fat: { type: 'groundnut_oil', g: 48.5, heavy_factor: 2 },
    yield: {
      factor: 0.93,
      of: ['valor_papdi'],
      water_g: 60,
      how: 'Val papdi keeps 93% of its weight (Bognár 2002, green beans stewed, 0.93 ± 0.02, the nearest bean pod; his seed vegetables stewed are 0.92). Spices, aromatics, lemon and salt keep theirs. A’s ¼ cup of water (B adds none) is within the factor, which Bognár gives without cooking water.',
    },
    servings: [katori(73, 'cooked hyacinth beans 87 g per cup (USDA SR Legacy 169235), 0.36 g/ml')],
    estimated: 'Val papdi is counted as USDA’s immature hyacinth bean, the same plant, which USDA describes as seeds; its water and protein match whole young pods.',
    sources: [
      { cite: 'J Cooking Odyssey, Papdi nu shaak (hyacinth beans)', url: 'https://www.jcookingodyssey.com/2015/03/17/papdi-lilva-nu-shaak-hyacinth-beans-or/' },
      { cite: 'Indiaphile, Papdi nu shaak', url: 'https://indiaphile.info/papdi-nu-shaak-recipe/' },
      { cite: `${BOGNAR}: green beans stewed, 0.93` },
    ],
  },

  {
    id: 'parval-nu-shaak',
    name: 'Parval nu shaak',
    aliases: [
      'parval nu shak', 'parval shaak', 'parwal nu shaak', 'parwal nu shak', 'sambhariya parwal', 'parwal ki sabzi',
      'parwal ki sabji', 'parval sabzi', 'parwal sabzi', 'parwal bhujia', 'parwal ki bhujiya', 'pointed gourd sabzi',
      'pointed gourd shaak', 'potol bhaja sabzi', 'પરવળનું શાક', 'પરવળ નું શાક', 'परवल की सब्जी', 'परवल की भुजिया',
    ],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g parval, J Cooking Odyssey's batch (A, weighed); Maayeka (B, 450 g) is scaled ×1.111. Cumin seed 1 tsp
    // (A) and ½ tsp (B), plus the cumin half of A's 2 tsp dhana jeeru. Coriander: the other half of A's dhana jeeru and
    // B's 1 tsp coriander powder. Turmeric ½ tsp (A) and ⅓ tsp (B); chilli powder 1 tsp (A) and ½ tsp (B). A alone: 1
    // tbsp minced ginger and green chilli (taken as half each, assumed), 1 tsp sugar, 1 tsp lemon juice, 1 tbsp grated coconut
    // (USDA 80 g a cup shredded, 5 g); each at half. Salt: A's 1 tsp; B's is "to taste", so A's is used for both.
    // Left out: hing (both), ¼ tsp garam masala (A) and 1 tsp amchur (B), which have no USDA entry, and A's coriander
    // leaves, a garnish.
    batch: [
      ['pointed_gourd', 500], ['ginger', 1.5], ['green_chilli', 2.35], ['turmeric', 1.3], ['chilli_powder', 1.4],
      ['coriander_powder', 1.9], ['cumin', 2.7], ['sugar', 2.1], ['lemon_juice', 2.55], ['coconut_fresh', 2.5],
      ['salt', 6],
    ],
    cook: { veg: 'veg_stirfry' },
    // Oil: 4 tbsp per 500 g (A, 54.4 g) and 3½ tbsp mustard oil per 450 g (B, 47.6 g, ×1.111 = 52.9 g); the mean,
    // 53.6 g. A names no kind; the Gujarati recipe's groundnut oil is used (B's is mustard oil, the North Indian habit).
    fat: { type: 'groundnut_oil', g: 53.6, heavy_factor: 2 },
    yield: {
      factor: 0.76,
      of: ['pointed_gourd', 'ginger', 'green_chilli'],
      how: 'Parval and the aromatics keep 76% of their weight (Bognár 2002, fruit vegetables stewed, 0.76 ± 0.09, which the spec uses for gourds); spices, sugar, coconut, lemon and salt keep theirs. Neither recipe adds water: both cook the parval covered in its own steam.',
    },
    servings: [katori(148, 'cooked ridge gourd 178 g per cup of 1-inch pieces (USDA SR Legacy 168415, the proxy), 0.74 g/ml')],
    estimated: 'Parval is counted as ridge gourd, a relative in the same gourd tribe: USDA never analysed pointed gourd, so every number is a proxy.',
    sources: [
      { cite: 'J Cooking Odyssey, Sambhariya parwal nu shaak', url: 'https://www.jcookingodyssey.com/?p=605' },
      { cite: 'Maayeka, Parwal ki bhujiya', url: 'https://maayeka.com/2018/09/parwal-ki-bhujiya.html' },
      { cite: `${BOGNAR}: fruit vegetables stewed, 0.76` },
      { cite: 'Wikipedia, Trichosanthes and Luffa: both genera in the tribe Sicyoeae (the proxy)', url: 'https://en.wikipedia.org/wiki/Trichosanthes' },
    ],
  },

  {
    id: 'kankoda-nu-shaak',
    name: 'Kankoda nu shaak',
    aliases: [
      'kankoda nu shak', 'kankoda shaak', 'kantola nu shaak', 'kantola nu shak', 'kantola sabzi', 'kantola ki sabzi',
      'kakoda ki sabzi', 'kakrol sabzi', 'kakrol bhaji', 'spiny gourd sabzi', 'spine gourd sabzi', 'teasel gourd sabzi',
      'કંકોડાનું શાક', 'કંકોડા નું શાક', 'ककोड़ा की सब्जी', 'कंटोला की सब्जी', 'काकरोल की सब्जी',
    ],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g kantola, Binjal's Veg Kitchen's batch (A, weighed); Pepkitchen (B, 300 g) is scaled ×1.667. Onion: 1
    // medium in A, 1 in B, each USDA's medium, 110 g (piece size assumed). Garlic 3–4 cloves (A, taken as 3.5). Chilli
    // powder 1–2 tsp (A, taken as 1.5) and 1 tsp (B). Turmeric 1 tsp (A) and ½ tsp (B). Coriander: 1 tsp (A) and the
    // coriander half of B's 1 tsp dhana jeeru. Cumin: ½ tsp seed (A) and the cumin half of B's dhana jeeru. Mustard
    // seed ¼ tsp (A) and 1 tsp (B), plus B's 2 tsp athana no sambhar (pickle masala), counted as mustard seed (assumed:
    // split mustard seed is its main part; no USDA entry). A alone: 1 tsp sugar (marked optional, part of the dish), at
    // half. Salt: neither gives an amount, so 5.5 g, about 1% of the cooked weight (salt assumed). Left out: hing, A's
    // 1 tsp amchur (no USDA entry) and B's coriander leaves, a garnish.
    batch: [
      ['spiny_gourd', 500], ['onion', 146.7], ['garlic', 5.25], ['chilli_powder', 2.85], ['turmeric', 2.75],
      ['coriander_powder', 1.65], ['cumin', 1.4], ['mustard_seed', 5.25], ['sugar', 2.1], ['salt', 5.5],
    ],
    cook: { veg: 'veg_stirfry' },
    // Oil: 1–2 tbsp per 500 g (A, taken as 1.5 tbsp, 20.4 g) and 3 tbsp per 300 g (B, 40.8 g, ×1.667 = 68.0 g); the
    // mean, 44.2 g. Neither names a kind, so groundnut oil.
    fat: { type: 'groundnut_oil', g: 44.2, heavy_factor: 2 },
    yield: {
      factors: { spiny_gourd: 0.76, onion: 0.87, garlic: 0.87 },
      how: 'Kankoda keeps 76% of its weight (Bognár 2002, fruit vegetables stewed, 0.76 ± 0.09, used for gourds); onion and garlic keep 87% (FSANZ AUSNUT: onion cooked transparent, leek and garlic, pan fried, −13%); spices, sugar and salt keep theirs. Neither recipe adds water: both cook covered in the vegetable’s own steam.',
    },
    servings: [katori(103, 'cooked bitter gourd 124 g per cup (USDA SR Legacy 168394, the proxy), 0.52 g/ml')],
    estimated: 'Kankoda is counted as bitter gourd, the same genus: USDA never analysed spiny gourd, so the gourd’s own numbers are a proxy.',
    sources: [
      { cite: "Binjal's Veg Kitchen, Kantola nu shaak", url: 'https://binjalsvegkitchen.com/wprm_print/kantola-nu-shshaakaak' },
      { cite: 'Pepkitchen, Kantola nu shaak', url: 'https://pepkitchen.com/wprm_print/recipe/8352' },
      { cite: `${BOGNAR}: fruit vegetables stewed, 0.76` },
      { cite: 'FSANZ AUSNUT weight-change factors: onion (cooked transparent), leek and garlic, pan fried, −13%' },
      { cite: 'Wikipedia, Momordica dioica (spiny gourd, Gujarati kankoda): genus Momordica (the proxy)', url: 'https://en.wikipedia.org/wiki/Momordica_dioica' },
    ],
  },
  {
    id: 'chora-ni-sing-nu-shaak',
    name: 'Chora ni sing nu shaak',
    aliases: [
      'chora ni sing nu shak', 'chora ni sing', 'chora ni shing nu shaak', 'choli ni sing nu shaak', 'chawli phali ki sabzi',
      'long beans sabzi', 'long beans shaak', 'long bean stir fry', 'yardlong beans sabzi', 'barbatti sabzi',
      'barbati ki sabzi', 'lobia phali ki sabzi', 'ચોરાની સીંગનું શાક', 'ચોળાની સીંગનું શાક', 'बरबटी की सब्जी',
      'लोबिया की फली की सब्जी',
    ],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 450 g long beans, Cooking Carnival's batch (A, weighed; its page names the bean choli in Gujarati); Maayeka
    // (B, 350 g) is scaled ×1.286. Tomato: ⅓ cup chopped (A, USDA 180 g a cup, 60 g) and 300 g (B, weighed). Chilli
    // powder ½ tbsp (A) and 1½ tsp (B). Coriander: the coriander half of A's 1 tbsp dhana jeeru, and B's 1½ tsp. Cumin:
    // the cumin half of A's dhana jeeru; B's ½ tsp cumin seed and ¼ tsp ajwain. Turmeric ½ tsp in both. B alone: 1½ tsp
    // chopped green chilli, ½ tsp mustard seed, ¼ tsp fenugreek seed, ¼ tsp fennel seed; each at half. Salt: both say
    // "to taste", so 6 g, about 1% of the cooked weight (salt assumed). Left out: B's ½ tsp amchur (no USDA entry),
    // hing, curry leaves and the coriander B adds at the end with no amount.
    batch: [
      ['yardlong_beans', 450], ['tomato', 222.9], ['green_chilli', 3], ['chilli_powder', 3.1], ['coriander_powder', 3.1],
      ['cumin', 2.6], ['turmeric', 1.7], ['mustard_seed', 0.65], ['fenugreek_seed', 0.6], ['fennel_seed', 0.3],
      ['salt', 6],
    ],
    cook: { veg: 'veg_stirfry' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: 3 tbsp per 450 g (A, 40.8 g) and 3½ tbsp per 350 g (B, 47.6 g, ×1.286 = 61.2 g); the mean, 51.0 g. Neither
    // names a kind, so groundnut oil.
    fat: { type: 'groundnut_oil', g: 51, heavy_factor: 2 },
    yield: {
      factors: { yardlong_beans: 0.93, tomato: 0.76, green_chilli: 0.76 },
      water_g: 77,
      how: 'Long beans keep 93% of their weight (Bognár 2002, green beans stewed 0.93 ± 0.02 and boiled 0.93 ± 0.02: A stews them, B boils them first); tomato and chilli keep 76% (Bognár 2002, fruit vegetables stewed); spices and salt keep theirs. The water (a little on A’s lid; ½ cup of B’s bean water back in the masala, ×1.286; mean 77 g) is within those factors, which Bognár gives without cooking water.',
    },
    servings: [katori(87, 'cooked yardlong beans 104 g per cup of slices (USDA SR Legacy 169223), 0.43 g/ml')],
    sources: [
      { cite: 'Cooking Carnival, Chawli ki sabzi (long beans, choli)', url: 'https://www.cookingcarnival.com/chawli-ki-sabzi/' },
      { cite: 'Maayeka, Masala long beans (barbatti masala)', url: 'https://maayeka.com/2014/05/masala-long-beans-barbatti-masala.html' },
      { cite: `${BOGNAR}: green beans stewed and boiled, 0.93; fruit vegetables stewed, 0.76` },
    ],
  },

  {
    id: 'dudhi-nu-shaak',
    name: 'Dudhi nu shaak',
    aliases: [
      'dudhi nu shak', 'dudhi shaak', 'doodhi nu shaak', 'dudhi tameta nu shaak', 'dudhi tamatar nu shaak',
      'lauki ki sabzi', 'lauki ki sabji', 'lauki sabzi', 'lauki tamatar ki sabzi', 'ghiya ki sabzi', 'ghia ki sabzi',
      'bottle gourd sabzi', 'bottle gourd shaak', 'દૂધીનું શાક', 'દૂધી નું શાક', 'लौकी की सब्जी', 'घीया की सब्जी',
    ],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g dudhi, Indian Veggie Delight's batch (A, weighed peeled); Maayeka (B, 550 g) is scaled ×0.909. Tomato:
    // 2 medium (A, USDA medium 123 g; piece size assumed) and 200 g (B, weighed). Green chilli: 2 (A) and 2 tsp chopped
    // (B). Cumin seed 1 tsp and turmeric ½ tsp in both. A alone: 1 medium onion (USDA 110 g), 1 inch ginger (taken as 6
    // g, assumed), ½ tsp chilli powder, 1 tsp coriander powder, 1 tbsp lime juice (its first choice over amchur; USDA
    // 242 g a cup). B alone: ⅓ tsp sugar (optional, part of the dish), 1½ tsp lemon juice, 1½ tbsp coriander leaves
    // stirred in. Each is at half. Salt: B's 1 tsp; A's is "to taste", so B's is used for both. Left out: A's garam
    // masala (½–1 tsp, no USDA entry), hing, curry leaves and A's coriander, a garnish. A is a North Indian lauki ki
    // sabzi with onion; B, like most Gujarati homes, makes it with tomato and no onion.
    batch: [
      ['bottle_gourd', 500], ['tomato', 213.9], ['onion', 55], ['green_chilli', 6.85], ['ginger', 3], ['cumin', 2],
      ['turmeric', 1.45], ['chilli_powder', 0.45], ['coriander_powder', 0.9], ['lime_juice', 7.55],
      ['lemon_juice', 3.45], ['sugar', 0.65], ['coriander_leaves', 0.7], ['salt', 5.45],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: 2 tbsp in both (27.2 g; B's "oil or ghee" ×0.909 = 24.7 g); the mean, 26.0 g. Neither names a kind, so
    // groundnut oil.
    fat: { type: 'groundnut_oil', g: 26, heavy_factor: 2 },
    yield: {
      water_g: 139,
      loss_pct: 5,
      how: 'Both recipes pressure-cook the dudhi with water (¼ cup in A, 1 cup in B ×0.909; mean 139 g) and serve it with its juices, so it is everything plus the water, less 5% (assumed, as for a pressure-cooked dish with the lid on). Bognár’s 0.76 for stewed fruit vegetables would count the pot as cooked down dry.',
    },
    servings: [katori(170, 'about 0.85 g/ml, judged: cooked bottle gourd cubes are 146 g a cup (USDA SR Legacy 169233, 0.61 g/ml) with air between them; here the tomato juices fill the gaps, nearer USDA stewed tomatoes (170052, 255 g a cup, 1.08 g/ml)')],
    sources: [
      { cite: 'Indian Veggie Delight (Bhavana Patil), Lauki ki sabji', url: 'https://www.indianveggiedelight.com/lauki-ki-sabji-recipe/' },
      { cite: 'Maayeka, Lauki tamatar ki subzi (no onion, no garlic)', url: 'https://maayeka.com/2014/08/lauki-tamatar-ki-subzi.html' },
    ],
  },

  {
    id: 'dudhi-chana-dal-nu-shaak',
    name: 'Dudhi chana dal nu shaak',
    aliases: [
      'dudhi chana dal nu shak', 'dudhi chana nu shaak', 'dudhi chana nu shak', 'dudhi channa nu shaak', 'dudhi chana dal',
      'dudhi chana dal shaak', 'lauki chana dal', 'lauki chana daal', 'lauki chana dal ki sabzi', 'lauki chana dal sabzi',
      'ghiya chana dal', 'bottle gourd chana dal', 'દૂધી ચણાની દાળનું શાક', 'દૂધી ચણાનું શાક', 'लौकी चना दाल',
      'लौकी चना दाल की सब्जी', 'dudhi chana'],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 1 cup dry chana dal (USDA dry whole chickpeas, 200 g a cup; assumed for split chana dal) and 3 cups dudhi,
    // which both recipes use, so neither is scaled. The dudhi is 500 g, as Indiaphile (B) weighs its 3 cups; J Cooking
    // Odyssey (A) gives cups only, so B's weighing is used for both (assumed). Tomato: ½ cup chopped (A) and 1 cup (B; USDA 180 g a cup). Cumin: 1 tsp seed in both,
    // plus the cumin half of A's 2 tsp dhana jeeru and B's 1 tsp ground cumin; coriander: 1 tsp in both. Chilli powder 1
    // tbsp (A) and 1 tsp Kashmiri (B, as cayenne). Turmeric 1 tsp (A) and ½ tsp (B). Jaggery 1 tbsp in both (4.6 g a
    // tsp). A alone: 2 tbsp tamarind pulp (its first choice; USDA 120 g a cup of pulp, 15 g). B alone: 1 tbsp minced
    // garlic, 2 green chillies, ½ cup cilantro stirred in (USDA ¼ cup = 4 g) and 2 tsp lemon juice (the alternative it
    // gives to amchur, which has no USDA entry). Each is at half. Salt: A's 1 tbsp; B gives no amount, so A's is used
    // for both. Left out: hing, A's optional dried red chilli and ½ tsp garam masala, B's 1 tsp kasoori methi (under
    // 1 g, no USDA entry), and A's coriander, a garnish.
    batch: [
      ['chana_dal', 200], ['bottle_gourd', 500], ['tomato', 135], ['garlic', 4.2], ['green_chilli', 4], ['cumin', 4.2],
      ['coriander_powder', 1.8], ['chilli_powder', 3.6], ['turmeric', 2.25], ['jaggery', 13.8], ['tamarind', 7.5],
      ['lemon_juice', 5.1], ['coriander_leaves', 4], ['salt', 18],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: 4 tbsp (A, 54.4 g) and 3 tbsp "ghee or oil" (B), counted as oil (40.8 g) so both recipes use one kind; the
    // mean, 47.6 g. Neither names a kind of oil, so groundnut oil.
    fat: { type: 'groundnut_oil', g: 47.6, heavy_factor: 2 },
    yield: {
      water_g: 360,
      loss_pct: 10,
      how: 'Everything plus the water (2 cups in A, 1 cup in B; mean 360 g), pressure cooked, less 10% boiled off in the short simmer after (assumed, as for dal). The chana dal is weighed dry; the build counts it as USDA’s cooked chickpeas.',
    },
    estimated: 'Chana dal is counted as USDA’s cooked whole chickpeas (skin on), which carry most of the dish’s protein and starch: a little more fibre than split chana dal.',
    servings: [katori(170, 'about 0.85 g/ml, judged: thicker than a thin dal (about 1.03 g/ml) and denser than drained cooked bottle gourd (USDA 146 g a cup, 0.61 g/ml)')],
    sources: [
      { cite: 'J Cooking Odyssey, Dudhi chana nu shaak', url: 'https://www.jcookingodyssey.com/?p=41774' },
      { cite: 'Indiaphile, Dudhi chana nu shaak', url: 'https://indiaphile.info/dudhi-channa-nu-shaak/' },
    ],
  },

  {
    id: 'turiya-or-galka-nu-shaak',
    name: 'Turiya or galka nu shaak',
    aliases: [
      'turiya nu shaak', 'turiya nu shak', 'turia nu shaak', 'turiya shaak', 'galka nu shaak', 'galka nu shak',
      'galka shaak', 'turai ki sabzi', 'turai ki sabji', 'tori ki sabzi', 'torai ki sabzi', 'gilki ki sabzi',
      'nenua ki sabzi', 'ridge gourd sabzi', 'sponge gourd sabzi', 'તુરિયાનું શાક', 'ગલકાનું શાક', 'तुरई की सब्जी',
      'तोरई की सब्जी', 'गिलकी की सब्जी',
    ],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g galka, Keshma Raichura's batch (A, weighed; a home cook from Dwarka); Maayeka's sponge gourd (B, 750 g)
    // is scaled ×0.667. USDA's one entry, dishcloth gourd, covers ridge and sponge gourd. Tomato: 1 (A, USDA medium 123
    // g; piece size assumed) and 2 medium (B). Cumin: A's ½ tsp mustard and cumin seeds (taken as half each, assumed) and the
    // cumin half of its 1 tsp dhaniya-jeera powder; B's 1 tsp cumin seed. Turmeric ½ tsp (A) and ⅓ tsp (B); chopped
    // coriander 1 tsp (A) and 1 tbsp (B). A alone: 1 tsp garlic chutney (counted as garlic, 2.8 g, assumed; its chilli and
    // salt are unknown), ½ tsp chilli powder, the mustard and coriander halves. B alone: 2 green chillies, 1 tsp chopped
    // ginger, 1½ tsp lemon juice. Each is at half. Salt: both say "to taste", so 5 g, about 1% of the cooked weight
    // (salt assumed). Left out: hing and B's curry leaves.
    batch: [
      ['ridge_gourd', 500], ['tomato', 143.5], ['garlic', 1.4], ['green_chilli', 2.65], ['ginger', 0.65],
      ['mustard_seed', 0.25], ['cumin', 1.5], ['coriander_powder', 0.45], ['chilli_powder', 0.45], ['turmeric', 1.1],
      ['lemon_juice', 2.55], ['coriander_leaves', 0.5], ['salt', 5],
    ],
    cook: { veg: 'veg_stirfry' },
    rf: { tomato: 'tomato_boiled' },
    // Fat: 3 tbsp oil (A, 40.8 g) and 2 tbsp ghee per 750 g (B, 25.6 g, ×0.667 = 17.1 g); the mean, 29.0 g, counted as
    // groundnut oil, the Gujarati recipe's (A names no kind of oil).
    fat: { type: 'groundnut_oil', g: 29, heavy_factor: 2 },
    yield: {
      factor: 0.76,
      of: ['ridge_gourd', 'tomato', 'garlic', 'green_chilli', 'ginger'],
      how: 'The gourd, tomato and aromatics keep 76% of their weight (Bognár 2002, fruit vegetables stewed, 0.76 ± 0.09, which the spec uses for gourds); spices, lemon and salt keep theirs. Neither recipe adds water: the gourd cooks in its own juice (B pressure-cooks it, then simmers it down).',
    },
    servings: [katori(148, 'cooked dishcloth gourd 178 g per cup of 1-inch pieces (USDA SR Legacy 168415), 0.74 g/ml')],
    sources: [
      { cite: 'Cookpad, Keshma Raichura (Dwarka), Galka nu shak in deshi style', url: 'https://cookpad.com/us/recipes/24990597' },
      { cite: 'Maayeka, Turai ki sabzi (sponge gourd curry)', url: 'https://maayeka.com/2013/09/turai-ki-sabzi-sponge-gourd-curry.html' },
      { cite: `${BOGNAR}: fruit vegetables stewed, 0.76` },
    ],
  },

  {
    id: 'karela-nu-shaak',
    name: 'Karela nu shaak',
    aliases: [
      'karela nu shak', 'karela shaak', 'karela ki sabzi', 'karela ki sabji', 'karele ki sabzi', 'karela sabzi',
      'bitter gourd sabzi', 'bitter gourd shaak', 'bitter gourd stir fry', 'bitter melon sabzi', 'કારેલાનું શાક',
      'કારેલા નું શાક', 'करेले की सब्जी', 'करेला की सब्जी',
    ],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g karela. Mayuri's Jikoni (A) weighs 250 g, so ×2; Indiaphile (B) weighs 300 g, so ×1.667. Jaggery 1–2
    // tbsp (A, taken as 1½; 4.6 g a tsp) and 1 tsp (B). Turmeric ¼ tsp (A) and ¾ tsp (B); chilli powder 1 tsp in both.
    // Cumin: 1 tsp seed and the cumin half of 1 tsp dhana jeeru (A), 1 tsp ground (B). A alone: 1 tsp mustard seed, 1
    // tbsp sesame, ¼ cup chopped cashews (USDA 137 g a cup), 2 tbsp raisins (USDA 145 g a cup), 1 tsp poppy seed (USDA
    // 2.8 g; optional, part of the dish), 1–2 tbsp coriander leaves stirred in, the coriander half of the dhana jeeru.
    // B alone: 1 medium red onion (USDA medium onion, 110 g). Each is at half. Salt: A's ¾–1 tsp (taken as ⅞). B rubs 1
    // tbsp salt into the karela and rinses it off with the bitter juice, so how much stays is unknown; A's salt is used
    // for both (assumed). Left out: hing (A) and 1 tsp amchur (B, no USDA entry).
    batch: [
      ['bitter_gourd', 500], ['onion', 91.7], ['jaggery', 24.5], ['cashews', 34.25], ['raisins', 18.1], ['sesame', 9],
      ['poppy_seed', 2.8], ['mustard_seed', 2], ['cumin', 4.9], ['coriander_powder', 0.9], ['turmeric', 2.6],
      ['chilli_powder', 3.3], ['coriander_leaves', 1.5], ['salt', 10.5],
    ],
    cook: { veg: 'veg_stirfry' },
    // Oil: 2 tbsp per 250 g (A, 27.2 g, ×2 = 54.4 g) and 1 tbsp per 300 g (B, 13.6 g, ×1.667 = 22.7 g); the mean,
    // 38.6 g. Neither names a kind, so groundnut oil.
    fat: { type: 'groundnut_oil', g: 38.6, heavy_factor: 2 },
    yield: {
      factors: { bitter_gourd: 0.76, onion: 0.87 },
      how: 'Karela keeps 76% of its weight (Bognár 2002, fruit vegetables stewed, 0.76 ± 0.09; assumed for karela: B also salts and squeezes it first, which takes out juice the factor does not cover); onion keeps 87% (FSANZ AUSNUT, onion cooked transparent, pan fried, −13%); nuts, raisins, jaggery, spices and salt keep theirs. Neither recipe adds water beyond a splash if it sticks.',
    },
    servings: [katori(103, 'cooked bitter gourd 124 g per cup (USDA SR Legacy 168394), 0.52 g/ml')],
    sources: [
      { cite: "Mayuri's Jikoni, Karela nu shaak", url: 'https://mayuris-jikoni.com/2019/11/11/karela-nu-shaak/' },
      { cite: 'Indiaphile, Karela nu shaak (bitter gourd curry)', url: 'https://indiaphile.info/karela-nu-shaak-bitter-gourd-curry/' },
      { cite: `${BOGNAR}: fruit vegetables stewed, 0.76` },
      { cite: 'FSANZ AUSNUT weight-change factors: onion (cooked transparent), pan fried, −13%' },
    ],
  },

  {
    id: 'bharela-karela',
    name: 'Bharela karela',
    aliases: [
      'bharela karela nu shaak', 'bharela karela nu shak', 'bharela karela shaak', 'bharwa karela', 'bharwan karela',
      'bharva karela', 'bharwa karele', 'stuffed karela', 'stuffed bitter gourd', 'stuffed bitter melon',
      'ભરેલા કારેલા', 'ભરેલા કારેલાનું શાક', 'भरवां करेला', 'भरवा करेला',
    ],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 7 karela, J Cooking Odyssey's batch (A); Binjal's Veg Kitchen (B, 5–6, taken as 5.5) is scaled ×1.273. Neither
    // weighs its karela, so each is USDA's whole balsam-pear, 124 g (piece size assumed): 868 g. A's stuffing is a dry
    // spice-and-coconut mix: 4 tbsp sugar (4.2 g a tsp), 2 tbsp chilli powder, 1 tbsp turmeric, 4 tbsp dhana jeeru
    // (half coriander, half cumin), 2 tbsp sesame, 5 tbsp desiccated coconut (USDA shredded desiccated coconut, 93 g a
    // cup), 10 tbsp chopped coriander and 2 tbsp chopped cashews (marked optional, part of the dish; USDA 8.6 g a tbsp).
    // B's is besan-based: ½ cup besan (92 g a cup), ¼ cup peanuts (146 g a cup), 1 tsp green chilli-ginger paste (half
    // each, assumed), 1 tsp sesame, 1–2 tbsp dhana jeeru (taken as 1½), 1 tsp each chilli powder and turmeric, 2–3 tbsp coriander
    // leaves (taken as 2½) and 1 tsp sugar; its scraped karela skin goes back into the stuffing, so nothing is lost.
    // Ingredients only one recipe uses count at half. Salt: A's 1 tbsp in the stuffing (its 1 tsp rubbed on before
    // boiling goes into the boiling water, assumed lost); B gives no amount, so A's is used for both. Oil mixed into
    // the stuffing stays in the base, like oil in a dough: 3 tbsp (A, 40.8 g) and 1–2 tsp (B, taken as 1½, ×1.273 =
    // 8.6 g); mean 24.7 g. Left out: garam masala (1 tsp in each) and amchur (1 tbsp in A, 1–2 tsp in B), which have
    // no USDA entry, and hing.
    batch: [
      ['bitter_gourd', 868], ['besan', 29.25], ['peanuts', 23.25], ['coconut_dry', 14.5], ['sesame', 10.9],
      ['cashews', 8.6], ['sugar', 27.9], ['chilli_powder', 6.55], ['turmeric', 6.4], ['coriander_powder', 8],
      ['cumin', 9.3], ['coriander_leaves', 6.6], ['green_chilli', 1], ['ginger', 0.65], ['salt', 18],
      ['oil_in_dough', 24.7],
    ],
    cook: { veg: 'veg_fried', flour: 'flour_sauteed', legume: 'nuts_roasted' },
    // The pan oil the stuffed karela cook in: 4 tbsp (A, 54.4 g) and 2–3 tbsp (B, taken as 2½, 34.0 g, ×1.273 =
    // 43.3 g); the mean, 48.9 g. Neither names a kind, so groundnut oil.
    fat: { type: 'groundnut_oil', g: 48.9, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -20,
      how: 'Everything that goes in, the pan oil included, loses 20% as eaten: FSANZ AUSNUT weight-change factor for stuffed vegetables and vegetable dishes from raw ingredients, pan-fried. A boils its karela first and B sprinkles in a little water; neither gives an amount, so no water is added (assumed).',
    },
    servings: [{ unit: 'karela', label: '1 stuffed karela', share: 1 / 7, source: 'J Cooking Odyssey: 7 stuffed karela in the batch' }],
    estimated: 'Neither recipe weighs its karela, so each is counted at USDA’s 124 g; smaller Indian karela would mean more stuffing and oil per gram.',
    sources: [
      { cite: 'J Cooking Odyssey, Bharwan karela (stuffed bitter gourd)', url: 'https://www.jcookingodyssey.com/bharwan-karela-stuffed-bitter-gourd/' },
      { cite: "Binjal's Veg Kitchen, Bharwan karela (stuffed bitter gourd)", url: 'https://binjalsvegkitchen.com/bharwan-karela-or-stuffed-bitter-gourd/' },
      { cite: 'FSANZ AUSNUT weight-change factors: stuffed vegetables and vegetable dishes, from raw ingredients, pan-fried, −20%' },
    ],
  },

  {
    id: 'kacha-kela-nu-shaak',
    name: 'Kacha kela nu shaak',
    aliases: [
      'kacha kela nu shak', 'kacha kela shaak', 'kacha kela nu saak', 'kachu kela nu shaak', 'kache kele ki sabzi',
      'kachche kele ki sabzi', 'kacche kele ki sabzi', 'raw banana sabzi', 'raw banana stir fry', 'raw banana fry',
      'vazhakkai fry', 'plantain sabzi', 'કાચા કેળાનું શાક', 'કાચા કેળા નું શાક', 'कच्चे केले की सब्जी',
    ],
    group: 'Shaak, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 400 g raw banana, Hebbar's Kitchen's batch (B, weighed: 2 raw bananas, about 400 g). Maayeka (A) uses 5 raw
    // bananas, counted at Hebbar's 200 g each (1000 g), so ×0.4. Both weights are taken as the peeled banana (assumed:
    // Hebbar's doesn't say whether its 400 g is with the skin). Cumin: A's ¾ tsp ajwain and ½ tsp cumin seed, B's ½ tsp
    // cumin seed. Turmeric ½ tsp (A) and ¼ tsp (B). Coriander: 1 tsp (A) and B's 1½ tsp sambar powder, counted as
    // coriander powder (assumed: coriander seed is its main part; no USDA entry). A alone: ½ inch ginger (taken as 3 g,
    // at 6 g an inch, assumed) and 1½ tsp chilli flakes (weighed as chilli powder, assumed). B alone: ¼ tsp crushed black pepper
    // (USDA 2.3 g a tsp), 1 tsp mustard seed, ½ tsp urad dal (USDA dry mungo beans 207 g a cup), ½ tsp fennel seed.
    // Each is at half. Salt: B's ½ tsp; A gives no amount, so B's is used for both. Left out: A's 1 tsp amchur and ¼ tsp
    // garam masala (no USDA entry) and pinch of clove, B's dried red chilli, hing and curry leaves.
    batch: [
      ['raw_banana', 400], ['ginger', 0.6], ['cumin', 1.05], ['turmeric', 0.7], ['chilli_powder', 0.55],
      ['coriander_powder', 1.7], ['black_pepper', 0.3], ['mustard_seed', 1], ['urad_raw', 1.1], ['fennel_seed', 0.5],
      ['salt', 3],
    ],
    cook: { root: 'root_stirfry', veg: 'veg_stirfry', legume: 'legume_fried' },
    // Oil: 3 tbsp per 1000 g (A, 40.8 g, ×0.4 = 16.3 g) and 4 tbsp per 400 g (B: 2 tbsp on its card and 2 more
    // sprinkled in by its method, 54.4 g); the mean, 35.4 g. Neither names a kind, so groundnut oil.
    fat: { type: 'groundnut_oil', g: 35.4, heavy_factor: 2 },
    yield: {
      factor: 1,
      of: ['raw_banana'],
      water_g: 30,
      how: 'Raw banana keeps its weight (assumed from Bognár 2002’s potato rows, the nearest starchy vegetable: potato without peel boiled 1.00 ± 0.01, in its peel 0.98). A pressure-cooks the bananas whole in their skins and B stir-fries the peeled slices, so neither soaks up water the way USDA’s boiled green plantain does (61.1% water raw, 69.1% boiled). B’s 2 tbsp of water is within the factor.',
    },
    servings: [katori(114, 'cooked green plantain 137 g per cup (USDA SR Legacy 168216), 0.57 g/ml')],
    estimated: 'Raw banana is counted as USDA’s green plantain, the nearest analysed cooking banana, and both recipes’ bananas as peeled weight; Indian kacha kela may be a little less starchy.',
    sources: [
      { cite: 'Maayeka, Raw banana stir fry', url: 'https://maayeka.com/2012/05/raw-banana-stir-fry.html' },
      { cite: "Hebbar's Kitchen, Raw banana fry (vazhakkai fry)", url: 'https://hebbarskitchen.com/raw-banana-fry-recipe-vazhakkai-fry/' },
      { cite: `${BOGNAR}: potato without peel boiled 1.00, with peel 0.98` },
    ],
  },
];
