// Tier 2, Hindi-belt North Indian: dry sabzi, part 1. Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier2/sabzi-dry-1.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g a tablespoon and 4.5 g a teaspoon, salt 6 g a teaspoon, turmeric 3.0 g, chilli powder and
// coriander powder 1.8 g, cumin 2.1 g a teaspoon, an Indian green chilli about 4 g, a garlic clove 3 g, cups of
// 240 ml); any other measure names its USDA food. Ginger-garlic paste is split half ginger (USDA 2 g a tsp) and half
// garlic (USDA 2.8 g a tsp) by volume (assumed, as tier 1 does). Ground cumin is counted as cumin seed, crushed
// coriander seed as coriander powder, and a dried red chilli as 0.5 g of chilli powder (assumed, as tier 1 does).
// Amchur, garam masala, kasuri methi, hing, bay leaf and whole spices are left out (under about 1 g a batch, or no
// USDA entry) and named in each dish's notes. "Oil" with no kind is refined sunflower oil (tier 2; assumed). Where
// one recipe names mustard oil and the other plain oil, the dish is counted in sunflower oil: both mustard-oil
// recipes here also allow any oil, and the energy is the same.
//
// Potatoes: a medium potato is 125 g (Indian Healthy Recipes weighs 4 medium at 500 g, RECIPE-SPEC). A potato peeled
// raw loses USDA's skin share, one skin of 38 g (SR Legacy 170032) from a 213 g medium (170028), as tier 1 does, when
// the recipe weighs or counts it unpeeled; a potato boiled in its skin and then peeled is 0.80 of its raw weight
// (Bognár 2002, as bateta-nu-sukhu-shaak).

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

const BOGNAR = 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03)';
const FSANZ_ONION = 'FSANZ AUSNUT weight-change factors: onion (cooked transparent), leek and garlic, −13%';
const IHR_POTATO = { cite: 'Indian Healthy Recipes, Samosa: 4 medium potatoes weighed at 500 g (the potato size)', url: 'https://www.indianhealthyrecipes.com/samosa-recipe-make-samosa/' };

export const DISHES = [
  {
    id: 'aloo-gobi',
    name: 'Aloo gobi',
    aliases: [
      'aloo gobi', 'aloo gobhi', 'aloo gobi sabzi', 'aloo gobhi ki sabzi', 'gobi aloo', 'dry aloo gobi', 'aloo gobi ki sabzi',
      'aloo gobhi sabzi', 'aalu gobhi', 'alu gobi', 'aloo phool gobhi', 'aloo phool gobi', 'gobhi aloo', 'aloo gobi dry',
      'aloo gobhi ki sukhi sabzi', 'punjabi aloo gobi', 'आलू गोभी', 'आलू गोभी की सब्जी', 'आलू फूलगोभी', 'आलू फूल गोभी की सब्जी',
      'गोभी आलू', 'सूखी आलू गोभी', 'potato and cauliflower', 'potato cauliflower sabzi', 'potato and cauliflower curry',
      'cauliflower potato curry',
    ],
    group: 'Sabzi, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g cauliflower. Both recipes weigh it: Cook with Manali (A) 280 g of trimmed florets, Indian Healthy
    // Recipes (B, its first, home-style card) 180 g, so A is scaled ×1.786 and B ×2.778. Potato: A weighs 240 g; B's
    // 2 medium are 250 g by its own site's 125 g medium (its 1½ cups at USDA's 75 g per ½ cup diced would be 225 g);
    // neither says peeled, so both are taken as weighed. Onion: A weighs 200 g; B's ¾–1 cup chopped is taken as
    // ⅞ cup (USDA 160 g a cup, 140 g). Tomato: A weighs 240 g; B's ¾–1 cup chopped, ⅞ cup (USDA 180 g a cup, 157.5 g).
    // Ginger and garlic: A's 1½ tsp ginger-garlic paste, split; B's ½ tbsp each of ginger (3 g) and garlic (4.2 g).
    // Coriander leaves 2 tbsp in both (USDA ¼ cup = 4 g). Cumin: ½ tsp seed in A; ½ tsp seed plus ½–¾ tsp roasted
    // ground cumin in B (taken as ⅝). Turmeric ½ tsp (A) and ¼ tsp (B). Chilli powder ¼ tsp (A) and ¾–1¼ tsp (B, taken
    // as 1). Coriander powder 1 tsp (A) and ¾–1 tsp (B, ⅞). B alone has 1 green chilli, at half. Salt ¾ tsp (A) and
    // ½–¾ tsp (B, ⅝). Left out: amchur (½ tsp A, ½–1 tsp optional B), garam masala (¼ tsp A, 1 tsp B), B's 1 tbsp kasuri
    // methi (no USDA entry) and the lemon juice B offers at the table.
    batch: [
      ['cauliflower', 500], ['potato', 561.5, 'potato_fried'], ['onion', 373], ['tomato', 433], ['ginger', 5.51],
      ['garlic', 7.71], ['green_chilli', 5.56], ['coriander_leaves', 4.56], ['cumin', 4.22], ['turmeric', 2.38],
      ['chilli_powder', 2.9], ['coriander_powder', 3.79], ['salt', 9.23],
    ],
    cook: { veg: 'veg_stirfry' },
    rf: { tomato: 'tomato_fried' },
    // Oil: 2 tbsp + 2 tsp (A's ingredient list, 36.2 g, 12.9% of its cauliflower; its steps name only 1 tbsp + 2 tsp,
    // but the list is what it measures out) and 2–3 tbsp (B, taken as 2½, 34 g, 18.9%); per 500 g cauliflower 64.6 g
    // and 94.4 g, the mean 79.5 g. A used mustard oil and B names none: counted as sunflower oil (see the header).
    // Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 79.5, heavy_factor: 2 },
    yield: {
      factors: { cauliflower: 0.92, onion: 0.87, tomato: 0.76, ginger: 0.76, garlic: 0.87, green_chilli: 0.76 },
      water_g: 52,
      how: 'Both cook the raw vegetables in oil with the pan covered (A browns them first, then finishes them covered in the masala; B stir-fries, then cooks covered with a sprinkle of water). Cauliflower keeps 92% of its weight (Bognár 2002, cauliflower stewed with salt and spice, 0.92 ± 0.02). Raw peeled potato keeps all of its weight (Bognár 2002: potato without peel boiled 1.00, stewed 1.05; no row for raw cubes cooked covered in oil, so the nearest, as tier 1’s flower bateta nu shaak). Onion and garlic keep 87% (FSANZ AUSNUT, onion cooked transparent, leek and garlic, −13%); tomato, ginger and chilli 76% (Bognár 2002, fruit vegetables stewed, 0.76 ± 0.09); spices, coriander leaves and salt keep theirs. B’s 2–3 tbsp of water (×2.778, at half: 52 g) is within those factors; A adds none.',
    },
    servings: [katori(120, 'about 0.60 g/ml, judged: boiled potato is 156 g a cup (USDA 170440, 0.66 g/ml) and boiled cauliflower 124 g a cup (USDA 170397, 0.52 g/ml); the batch has a little more potato than cauliflower, in a clinging onion-tomato masala')],
    sources: [
      { cite: 'Cook with Manali, Aloo gobi (potatoes and cauliflower)', url: 'https://www.cookwithmanali.com/aloo-gobi/' },
      { cite: "Indian Healthy Recipes (Swasthi's Recipes), Aloo gobi recipe (cauliflower potato curry): the first card, not its Aloo gobi masala", url: 'https://www.indianhealthyrecipes.com/aloo-gobi-recipe/' },
      { cite: `${BOGNAR}: cauliflower stewed; potato without peel boiled and stewed; fruit vegetables stewed` },
      { cite: FSANZ_ONION },
      IHR_POTATO,
    ],
  },

  {
    id: 'jeera-aloo',
    name: 'Jeera aloo',
    aliases: [
      'jeera aloo', 'jira aloo', 'zeera aloo', 'jeera aaloo', 'jeera alu', 'aloo jeera', 'jeera aloo sabzi',
      'jeera aloo ki sabzi', 'jeera wale aloo', 'जीरा आलू', 'जीरा आलू की सब्जी', 'आलू जीरा', 'जीरे वाले आलू', 'cumin potatoes',
      'cumin potato', 'potatoes with cumin', 'cumin potato stir fry',
    ],
    group: 'Sabzi, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g potatoes as bought, Veg Recipes of India's batch (A, which weighs 500 g); Indian Healthy Recipes (B)
    // weighs 400 g, so B is scaled ×1.25. Both boil the potatoes whole in their skins and peel them afterwards (A also
    // allows peeled cubes boiled in a pan), so the peeled cooked potato is 0.80 of the raw weight (Bognár 2002, potato
    // with peel boiled, edible part), 400 g. Cumin: 3 tsp seed (A); 1¼ tsp seed and ¾ tsp ground (B). Green chilli:
    // 1–1½ tsp chopped (A, taken as 1¼; USDA ½ cup chopped = 75 g) and 1 (B). Turmeric ½ tsp (A) and ¼ tsp (B); chilli
    // powder ½ tsp (A) and ¾–1 tsp (B, taken as ⅞). Coriander leaves ¼ cup (A, USDA 4 g) and 2–3 tbsp (B, 2½). Only in
    // A, at half: 2–3 tsp lemon juice (taken as 2½; USDA 244 g a cup). Only in B, at half: 1 tbsp chopped ginger (USDA
    // 2 g a tsp) and 1¼ tsp coriander powder. Salt: A's ½ tsp goes in the boiling water, which is drained, and its salt
    // in the pan is "as required", so B's ¼–½ tsp (taken as ⅜, 2.25 g) is used for both. Left out: B's ⅛ tsp hing,
    // ¼ tsp amchur and 1 tsp kasuri methi (optional), none with a USDA entry.
    batch: [
      ['potato', 400, 'potato_boiled_skin'], ['cumin', 5.78], ['green_chilli', 4.45], ['ginger', 3.75],
      ['turmeric', 1.22], ['chilli_powder', 1.43], ['coriander_powder', 1.41], ['coriander_leaves', 3.56],
      ['lemon_juice', 6.35], ['salt', 2.81],
    ],
    cook: { veg: 'veg_stirfry' },
    // Oil: 3 tbsp (A, sunflower or another neutral oil, 40.8 g, 8.2% of its raw potato) and 2 tbsp "oil or ghee" (B,
    // 27.2 g, 6.8%; ×1.25 = 34 g); the mean per 500 g, 37.4 g, counted as sunflower oil. Heavy is ×2 (assumed: no
    // published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 37.4, heavy_factor: 2 },
    yield: {
      factor: 0.76,
      of: ['green_chilli', 'ginger'],
      water_g: 28,
      how: 'The potato is already its cooked, peeled weight in the batch (0.80 of the raw weight, Bognár 2002, potato with peel boiled, edible part 0.80 ± 0.02) and is only tossed in the tempering for 2–3 minutes, so it keeps that weight, as tier 1’s bateta nu sukhu shaak. Ginger and chilli keep 76% (Bognár 2002, fruit vegetables stewed); spices, coriander leaves, lemon juice and salt keep theirs. B’s 3 tbsp of water (×1.25, at half: 28 g) cooks into the masala and is within the factor.',
    },
    servings: [katori(130, 'boiled peeled potato 78 g per ½ cup (USDA SR Legacy 170440), 0.66 g/ml')],
    sources: [
      { cite: "Veg Recipes of India (Dassana's Veg Recipes), Jeera aloo", url: 'https://www.vegrecipesofindia.com/jeera-aloo-recipe-jeera-aloo/' },
      { cite: "Indian Healthy Recipes (Swasthi's Recipes), Jeera aloo (cumin potatoes)", url: 'https://www.indianhealthyrecipes.com/jeera-aloo-recipe/' },
      { cite: `${BOGNAR}: potato with peel, boiled, edible part; fruit vegetables stewed` },
    ],
  },

  {
    id: 'aloo-shimla-mirch',
    name: 'Aloo shimla mirch',
    aliases: [
      'aloo shimla mirch', 'aloo shimla mirch ki sabzi', 'aloo shimla mirch sabzi', 'aloo shimla mirch sabji',
      'shimla mirch aloo', 'shimla mirch aloo ki sabzi', 'aloo capsicum', 'aloo capsicum sabzi', 'aloo capsicum dry',
      'dry aloo capsicum', 'capsicum aloo', 'आलू शिमला मिर्च', 'आलू शिमला मिर्च की सब्जी', 'शिमला मिर्च आलू',
      'शिमला मिर्च आलू की सब्जी', 'potato and capsicum', 'capsicum potato sabzi', 'potato capsicum sabzi',
      'potato and bell pepper stir fry',
    ],
    group: 'Sabzi, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g peeled, cubed potato. Neither recipe weighs its vegetables; both give cups, converted with USDA's raw
    // measures (potato 75 g per ½ cup diced, green pepper 149 g a chopped cup). Spice Up the Curry (A) uses 1¼ cups of
    // each (187.5 g potato, 186 g capsicum), so it is scaled ×2.667; Whisk Affair (B) 1 cup of each (150 g, 149 g),
    // scaled ×3.333. Onion: ½ cup in chunks (A, counted at USDA's chopped cup, 160 g; assumed) and 1 cup chopped (B).
    // Cumin seed ½ tsp (A) and 1 tsp (B); turmeric ¼ tsp (A) and ½ tsp (B); chilli powder 1 tsp in both. Only in B, each
    // at half: 1 cup chopped tomato (USDA 180 g a cup), 1 tsp ginger-garlic paste (split) and 1 tsp coriander powder.
    // Salt: A's is "to taste", so B's ½ tsp is used for both. Left out: A's ½ in cinnamon stick, bay leaf and ¼ tsp
    // garam masala; B's ¼ tsp hing, 1 tsp amchur and its coriander-leaf garnish (no amount).
    batch: [
      ['potato', 500, 'potato_boiled'], ['bell_pepper', 496.7], ['onion', 373.3], ['tomato', 300], ['ginger', 1.67],
      ['garlic', 2.33], ['cumin', 4.9], ['turmeric', 3.5], ['chilli_powder', 5.4], ['coriander_powder', 3],
      ['salt', 10],
    ],
    cook: { veg: 'veg_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: 2 tbsp (A, 27.2 g, 14.5% of its potato; ×2.667 = 72.5 g) and 3 tbsp (B, 40.8 g, 27.2%; ×3.333 = 136 g); the
    // mean per 500 g potato, 104.3 g. Neither names a kind, so sunflower oil. Heavy is ×2 (assumed: no published
    // restaurant figure found).
    fat: { type: 'sunflower_oil', g: 104.3, heavy_factor: 2 },
    yield: {
      factors: { bell_pepper: 0.74, onion: 0.87, tomato: 0.76, ginger: 0.76, garlic: 0.87 },
      water_g: 160,
      how: 'Both cook the raw potato and capsicum covered until tender (A with ½ cup of water that cooks away, B in the oil and the tomato’s juice). Capsicum keeps 74% of its weight (Bognár 2002, paprika stew, 0.74 ± 0.03). Raw peeled potato keeps all of its weight (Bognár 2002: potato without peel boiled 1.00, stewed 1.05; the nearest rows). Onion and garlic keep 87% (FSANZ AUSNUT, onion cooked transparent, leek and garlic, −13%); tomato and ginger 76% (Bognár 2002, fruit vegetables stewed); spices and salt keep theirs. A’s water (×2.667, at half: 160 g) is within those factors.',
    },
    servings: [katori(120, 'about 0.60 g/ml, judged: boiled potato is 156 g a cup (USDA 170440, 0.66 g/ml) and boiled green pepper 135 g a cup (USDA 170428, 0.57 g/ml), in about equal parts')],
    estimated: 'Neither recipe weighs its potato or capsicum: both are cups converted with USDA’s raw measures.',
    sources: [
      { cite: 'Spice Up the Curry, Aloo shimla mirch sabji (aloo capsicum)', url: 'https://www.spiceupthecurry.com/aloo-shimla-mirch-capsicum-with-potatoes/' },
      { cite: 'Whisk Affair, Dry aloo capsicum (aloo shimla mirch)', url: 'https://www.whiskaffair.com/aloo-capsicum-recipe/' },
      { cite: `${BOGNAR}: paprika stew; potato without peel boiled and stewed; fruit vegetables stewed` },
      { cite: FSANZ_ONION },
    ],
  },

  {
    id: 'palak-aloo',
    name: 'Palak aloo',
    aliases: [
      'palak aloo', 'aloo palak', 'palak aloo ki sabzi', 'palak aloo sabzi', 'aloo palak ki sabzi', 'aloo palak sabzi',
      'aloo palak ki sabji', 'dry aloo palak', 'aloo palak dry', 'sukha aloo palak', 'aloo palak bhujiya', 'palak aloo bhujia',
      'पालक आलू', 'आलू पालक', 'आलू पालक की सब्जी', 'पालक आलू की सब्जी', 'आलू पालक भुजिया', 'spinach and potato',
      'spinach potato sabzi', 'spinach potato stir fry',
    ],
    group: 'Sabzi, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g spinach. Both recipes weigh it: Maayeka (A) 450 g, so ×1.111; Indian Healthy Recipes (B) 8–10 oz,
    // taken as 9 oz (255 g), so ×1.960. Potato, peeled raw in both: A weighs 500 g whole (4 medium), less USDA's skin
    // share, 411 g; B gives 2 cups cubed (USDA 75 g per ½ cup diced, 300 g; its "2 to 3 medium" agrees). Green chilli:
    // 1½ tsp chopped (A; USDA ½ cup chopped = 75 g) and 2 (B). Chilli powder 1½ tsp (A) and ¼ tsp (B); turmeric ¾ tsp
    // (A) and ⅛ tsp (B); cumin seed 1 tsp (A) and ¾ tsp (B). Only in A, each at half: ¾ cup chopped tomato (USDA 180 g a
    // cup), 1 tsp coriander powder, ⅓ tsp fenugreek seed. Only in B, each at half: 2 garlic cloves, 1 medium onion
    // (marked optional; counted at its own ½ cup chopped, USDA 160 g a cup) and 1 tbsp lemon juice (USDA 244 g a cup).
    // Salt: A's is "to taste", so B's ¼ tsp is used for both (B adds more to taste; no amount). Left out: A's 1½ tsp
    // amchur and ⅓ tsp hing; B's hing, and its optional garam masala, kasuri methi and the sesame sprinkled on top.
    batch: [
      ['spinach', 500], ['potato', 522.2, 'potato_boiled'], ['tomato', 75], ['onion', 78.4], ['garlic', 5.88],
      ['green_chilli', 10.44], ['chilli_powder', 1.94], ['coriander_powder', 1], ['turmeric', 1.62], ['cumin', 2.71],
      ['fenugreek_seed', 0.69], ['lemon_juice', 14.94], ['salt', 2.94],
    ],
    cook: { veg: 'veg_boiled', leafy: 'greens_boiled' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: 4½ tbsp mustard oil (A, 61.2 g, 13.6% of its spinach; ×1.111 = 68.0 g; its note allows any oil) and 2 tbsp
    // oil (B, 27.2 g, 10.7%; ×1.960 = 53.3 g); the mean per 500 g spinach, 60.7 g, counted as sunflower oil (see the
    // header). Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 60.7, heavy_factor: 2 },
    yield: {
      factors: { spinach: 0.84, tomato: 0.76, onion: 0.87, garlic: 0.87, green_chilli: 0.76 },
      water_g: 0,
      how: 'A pressure-cooks the spinach and then the potatoes in their own juices and cooks off any liquid for a dry sabzi; B stir-fries the potatoes (a splash of water allowed, not measured) and sautés the spinach until its moisture is gone. Spinach keeps 84% of its weight (Bognár 2002, spinach stewed, 0.84 ± 0.03; FSANZ gives leafy vegetables −14%). Raw peeled potato keeps all of its weight (Bognár 2002: potato without peel boiled 1.00, stewed 1.05; the nearest rows). Tomato and chilli keep 76% (Bognár 2002, fruit vegetables stewed); onion and garlic 87% (FSANZ AUSNUT, onion cooked transparent, leek and garlic, −13%); spices, lemon juice and salt keep theirs.',
    },
    servings: [katori(140, 'about 0.70 g/ml, judged: boiled potato is 156 g a cup (USDA 170440, 0.66 g/ml) and boiled spinach 180 g a cup (USDA 168463, 0.76 g/ml); the cooked dish is a little more potato than spinach')],
    sources: [
      { cite: 'Maayeka, Aloo palak ki sabji (aloo palak bhujiya)', url: 'https://maayeka.com/2013/11/aloo-palak-ki-subzi.html' },
      { cite: "Indian Healthy Recipes (Swasthi's Recipes), Aloo palak", url: 'https://www.indianhealthyrecipes.com/aloo-palak-recipe-quick-and-easy/' },
      { cite: `${BOGNAR}: spinach stewed; potato without peel boiled and stewed; fruit vegetables stewed` },
      { cite: 'FSANZ AUSNUT weight-change factors: leafy vegetables including spinach, boiled, steamed, stewed −14% (cross-check); onion (cooked transparent), leek and garlic −13%' },
    ],
  },

  {
    id: 'gajar-matar',
    name: 'Gajar matar',
    aliases: [
      'gajar matar', 'gajar matar ki sabzi', 'gajar matar sabzi', 'gajar matar ki sabji', 'gajar mattar', 'gajar mutter',
      'matar gajar', 'matar gajar ki sabzi', 'gajar aur matar ki sabzi', 'गाजर मटर', 'गाजर मटर की सब्जी', 'मटर गाजर',
      'मटर गाजर की सब्जी', 'carrot and peas', 'carrots and peas', 'carrot peas sabzi', 'carrot and peas sabzi',
      'carrot green peas stir fry',
    ],
    group: 'Sabzi, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g carrots. Cook with Manali (A) weighs 430 g (its 7–8 medium carrots, so 57.3 g a carrot), scaled ×1.163;
    // Veg Recipes of India (B) uses 4–5 small to medium carrots, taken as 4½ at A's own weighing (258 g; piece size
    // assumed), scaled ×1.938. Peas: A weighs 1 cup at 135 g (frozen); B's 1 cup, fresh or frozen, at USDA's raw cup
    // (145 g); both counted as raw peas. Cumin seed ½ tsp (A) and 1 tsp (B). Green chilli: 1 (A) and 1–2 (B, taken as
    // 1½). Ginger: ½ in (A) and 1 in (B), at 6 g an inch (assumed, as tier 1's pilot). Coriander leaves 1–2 tbsp (A,
    // taken as 1½) and 3 tbsp (B; USDA ¼ cup = 4 g). Only in A, each at half: 2 garlic cloves, ¼ tsp turmeric, ½ tsp
    // coriander powder. Only in B, at half: ½ tsp chilli powder (marked optional; counted). Salt: A's ½ tsp; B's is
    // "as required", so A's is used for both. Left out: A's ¼ tsp hing and B's ¼ tsp garam masala.
    batch: [
      ['carrot', 500], ['peas', 219], ['green_chilli', 8.14], ['ginger', 7.56], ['garlic', 3.49], ['cumin', 2.65],
      ['turmeric', 0.44], ['coriander_powder', 0.52], ['chilli_powder', 0.87], ['coriander_leaves', 3.78],
      ['salt', 3.49],
    ],
    cook: { veg: 'veg_boiled' },
    // Oil: 1 tbsp mustard oil (A, 15 ml, 13.6 g, 3.2% of its carrots; ×1.163 = 15.8 g; it allows any oil) and 2 tbsp oil
    // (B, 27.2 g, 10.5%; ×1.938 = 52.7 g); the mean per 500 g carrots, 34.3 g, counted as sunflower oil (see the
    // header). Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 34.3, heavy_factor: 2 },
    yield: {
      factors: { carrot: 0.96, peas: 0.92, green_chilli: 0.76, ginger: 0.76, garlic: 0.87 },
      water_g: 134,
      how: 'Both cook the vegetables covered with a little water until tender, and B cooks off what is left so the sabzi is dry. Carrot keeps 96% of its weight (Bognár 2002, carrot stewed with salt and spice, 0.96 ± 0.01) and peas 92% (Bognár 2002, green peas stewed, 0.92 ± 0.02); Bognár’s mixed pea-and-carrot row (1.03 ± 0.07) keeps some cooking water, which these recipes cook away, so the single rows are used. Ginger and chilli keep 76% (Bognár 2002, fruit vegetables stewed), garlic 87% (FSANZ AUSNUT, leek and garlic, −13%); spices, coriander leaves and salt keep theirs. The water (2 tbsp in A, ½ cup in B; scaled, mean 134 g) is within those factors.',
    },
    servings: [katori(133, 'about 0.67 g/ml: boiled carrot slices are 78 g per ½ cup (USDA 170394, 0.66 g/ml) and boiled peas 160 g a cup (USDA 170420, 0.68 g/ml)')],
    sources: [
      { cite: 'Cook with Manali, Gajar matar sabzi (Indian-style carrots and green peas)', url: 'https://www.cookwithmanali.com/gajar-matar-sabzi-indian-style-carrots-green-peas/' },
      { cite: "Veg Recipes of India (Dassana's Veg Recipes), Gajar matar ki sabji", url: 'https://www.vegrecipesofindia.com/gajar-matar-recipe/' },
      { cite: `${BOGNAR}: carrot stewed; green peas stewed; green pea and carrot stewed; fruit vegetables stewed` },
      { cite: FSANZ_ONION },
    ],
  },

  {
    id: 'bhindi-do-pyaza',
    name: 'Bhindi do pyaza',
    aliases: [
      'bhindi do pyaza', 'bhindi do pyaaza', 'bhindi dopyaza', 'bhindi do piaza', 'bhindi do pyaja', 'bhindi do pyaz',
      'bhindi pyaz', 'bhindi pyaz ki sabzi', 'bhindi masala', 'भिंडी दो प्याज़ा', 'भिंडी दो प्याजा', 'भिंडी दोप्याज़ा',
      'भिंडी प्याज़ की सब्जी', 'भिंडी मसाला', 'okra do pyaza', 'okra with onion', 'okra with onions', 'okra and onion stir fry',
    ],
    group: 'Sabzi, dry',
    processing: 'whole',
    refined_carbs: false,
    // Per 500 g okra as bought, less 14% stem and tip (USDA refuse for okra, as tier 1's bhinda nu shaak): 430 g.
    // Both recipes weigh it: Veg Recipes of India (A) 500 g, Cook with Manali (B) 400 g, so B is scaled ×1.25. Onion: 2
    // large in both (USDA 150 g each; A also offers about 4 medium or 2 heaped cups sliced). Turmeric ½ tsp (A) and ¼ tsp
    // (B). Chilli: 1 tsp powder (A) and 2 broken dried red chillies (B, 0.5 g of chilli powder each, assumed). Only in B,
    // each at half: 1½ tsp chopped ginger (USDA 2 g a tsp), ½ tsp cumin seed, ½ tsp fennel seed (USDA 2 g a tsp) and
    // ½ tsp lemon juice (marked optional; counted; USDA 244 g a cup). Salt: "as required" (A) and "to taste" (B), so
    // 6.3 g, about 1% of the cooked weight (salt assumed). Left out: amchur (1 tsp A, ¼ tsp B) and garam masala (1 tsp A,
    // ½ tsp B), no USDA entry; B's whole spices (2 cloves, 2 green and 2 black cardamoms, a cinnamon stick, 6–7
    // peppercorns), each under about 1 g.
    batch: [
      ['okra', 430], ['onion', 337.5], ['ginger', 1.88], ['turmeric', 1.22], ['chilli_powder', 1.53], ['cumin', 0.66],
      ['fennel_seed', 0.63], ['lemon_juice', 1.59], ['salt', 6.3],
    ],
    cook: { veg: 'veg_stirfry' },
    // Oil: 4 tbsp "oil or ghee" (A, 54.4 g, 10.9% of its okra as bought) and 2 tbsp vegetable oil (B, 27.2 g, 6.8%;
    // ×1.25 = 34 g); the mean per 500 g okra, 44.2 g, counted as sunflower oil. Heavy is ×2 (assumed: no published
    // restaurant figure found).
    fat: { type: 'sunflower_oil', g: 44.2, heavy_factor: 2 },
    yield: {
      factors: { okra: 0.76, onion: 0.87, ginger: 0.76 },
      how: 'Both sauté the okra in the oil without water (B first on its own, then with the onions), and cook the onions only until translucent or lightly golden. Okra keeps 76% of its weight (Bognár 2002, fruit vegetables stewed, 0.76 ± 0.09, as tier 1’s bhinda nu shaak); onion 87% (FSANZ AUSNUT, onion cooked transparent, pan fried, −13%; Bognár’s onion roasted transparent is 0.83 ± 0.02); ginger 76%; spices, lemon juice and salt keep theirs.',
    },
    servings: [katori(135, 'cooked okra 160 g per cup (USDA SR Legacy 169261), 0.68 g/ml')],
    sources: [
      { cite: "Veg Recipes of India (Dassana's Veg Recipes), Bhindi do pyaza", url: 'https://www.vegrecipesofindia.com/bhindi-do-pyaza-okra-with-onions-recipe/' },
      { cite: 'Cook with Manali, Bhindi do pyaza', url: 'https://www.cookwithmanali.com/bhindi-do-pyaza/' },
      { cite: `${BOGNAR}: fruit vegetables stewed; onion, transparent, roasted (cross-check)` },
      { cite: 'FSANZ AUSNUT weight-change factors: onion (cooked transparent), boiled, baked, pan fried, stewed, −13%' },
    ],
  },
];
