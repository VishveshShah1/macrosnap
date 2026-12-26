// Tier 3, Punjabi: lassi (sweet, salted and mango), the winter pickle, vinegar onions and the mint-curd chutney served
// with tikka. Read by scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier3/lassi-sides.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g a tablespoon, mustard oil included, so 250 ml is 229.9 g; salt 6 g a teaspoon and 18 g a
// tablespoon; sugar 4.2 g a teaspoon and 12.6 g a tablespoon; jaggery loosely filled 145 g a cup; turmeric 3.0 g, chilli
// powder 1.8 g, cumin 2.1 g, mustard seed 2.0 g, fenugreek 3.7 g and cardamom 2.0 g a teaspoon; yogurt 245 g and milk
// 244 g a cup; a garlic clove 3 g; an Indian green chilli about 4 g; a small onion 70 g; a pinch of saffron 0.044 g;
// cups of 240 ml); any other measure names its USDA food. Ground or roasted cumin is counted as cumin seed and black salt (kala namak) as table salt (assumed, as tiers 1
// and 2 do). Hing, garam masala, chaat masala, amchur and rose water are left out (no USDA entry, or under about 1 g)
// and named in each dish. Ice is left out of the drinks, as tiers 1 and 2 leave it out. "Oil" with no kind would be
// sunflower oil (tier 3), but every fat here is named. Raw parts (the drinks, the chutney, the onions) map to 'none'.

export const NEW_INGREDIENTS = {
  turnip: { fdc: 170465, water: 91.9, rf: 'root' }, // Turnips, raw (shalgam)
  beetroot: { fdc: 169145, water: 87.6, rf: 'root' }, // Beets, raw (chukandar), the colour in sirke wale pyaz
};

const GLASS_MILK = 'USDA SR Legacy 172217: whole milk, 1 cup = 244 g; with sugar and cream stirred in, judged about 1.04 g/ml (as tier 2’s badam doodh)';

export const DISHES = [
  {
    id: 'lassi',
    name: 'Lassi',
    aliases: [
      'meethi lassi', 'meethi lassi punjabi', 'mithi lassi', 'meetha lassi', 'sweet lassi', 'punjabi lassi', 'punjabi sweet lassi',
      'dahi ki lassi', 'lassi sweet', 'ਲੱਸੀ', 'ਮਿੱਠੀ ਲੱਸੀ', 'लस्सी', 'मीठी लस्सी', 'पंजाबी लस्सी',
      'sweet yogurt drink', 'indian sweet yogurt drink', 'sweet punjabi yogurt drink', 'patiala lassi', 'malai lassi'],
    group: 'Lassi, pickles and sides',
    processing: 'whole',
    refined_carbs: true, // the added sugar is about two thirds of the carbohydrate; the rest is lactose
    // Per 480 g whole-milk yogurt, Cook with Manali's sweet card (B), which weighs it (2 cups, 480 g); Tea for Turmeric
    // (A) weighs everything: 366 g yogurt, so A is scaled ×1.3115. Sugar: A's ~62 g (cane sugar, counted as sugar) and
    // B's 38–50 g (the middle, 44 g); mean 62.66 g. A churns in whole milk, ¾–1 cup (177–237 ml, the middle 207 ml, at
    // USDA's 244 g a cup: 210.4 g) and B water, ¾ cup (6 oz, 177 g): each only in one recipe, so each at half. A's 3
    // tbsp heavy whipping cream (~44 g, its weight), the malai, is base (RECIPE-SPEC, tier 3), at half. B alone: ½ tsp
    // cardamom powder and 5–6 saffron strands (counted as a pinch, assumed), each at half. Left out: B's ½ tsp rose water
    // (no USDA entry), A's 100–130 g of ice blended in, and the pistachios B offers on top.
    batch: [
      ['yogurt', 480], ['milk', 137.98], ['cream', 28.85], ['sugar', 62.66], ['cardamom', 0.5], ['saffron', 0.022],
    ],
    cook: { dairy: 'none' }, // churned cold
    fat: null,
    yield: {
      water_g: 88.5,
      loss_pct: 0,
      how: 'Everything plus B’s water at half (177 g × ½): churned, not cooked, so nothing is lost.',
    },
    servings: [
      { unit: 'glass', label: '1 glass', g: 346, source: 'Both recipes pour 2 lassis: Tea for Turmeric from about 682 g without its ice (341 g each), Cook with Manali from about 702 g (351 g each); the mean' },
      { unit: 'cup', label: '1 cup (240 ml)', g: 250, source: GLASS_MILK },
    ],
    sources: [
      { cite: 'Tea for Turmeric (Izzah Cheema), The perfect sweet lassi', url: 'https://www.teaforturmeric.com/lassi/' },
      { cite: 'Cook with Manali (Manali Singh), Perfect lassi recipe (sweet and salty): the sweet card', url: 'https://www.cookwithmanali.com/lassi-recipe/' },
    ],
  },

  {
    id: 'namkeen-lassi',
    name: 'Namkeen lassi',
    aliases: [
      'namkeen lassi punjabi', 'namak wali lassi', 'namak lassi', 'namkin lassi', 'salted lassi', 'salty lassi', 'salt lassi',
      'jeera lassi', 'नमकीन लस्सी', 'नमक वाली लस्सी', 'ਨਮਕੀਨ ਲੱਸੀ', 'salted yogurt drink', 'salted cumin lassi',
    ],
    group: 'Lassi, pickles and sides',
    processing: 'whole',
    refined_carbs: false,
    // Per 480 g whole-milk yogurt, Cook with Manali's salty card (A), which weighs it (2 cups, 480 g); Veg Recipes of
    // India's salted lassi card (B) uses 2½ cups curd (USDA 245 g a cup, 612.5 g), so B is scaled ×0.7837. Water ¾ cup
    // (A, 6 oz, 177 g) and 1 cup (B, 240 g); mean 182.5 g. Black salt ¾ tsp (A) and 1 tsp (B), counted as table salt;
    // mean 4.6 g. Roasted cumin powder ¾ tsp (A) and 1½ tsp (B); mean 2.02 g. Left out: the mint leaves both put on top
    // as a garnish, and the ice B offers.
    batch: [['yogurt', 480], ['salt', 4.6], ['cumin', 2.02]],
    cook: { dairy: 'none' }, // whisked cold
    fat: null,
    yield: {
      water_g: 182.5,
      loss_pct: 0,
      how: 'Everything plus the water (¾ cup in A; 1 cup in B, ×0.7837; mean 182.5 g): whisked, not cooked, so nothing is lost.',
    },
    servings: [
      { unit: 'glass', label: '1 glass', g: 332, source: 'Cook with Manali: 2 glasses of salty lassi from about 663 g of yogurt, water and seasoning' },
      { unit: 'cup', label: '1 cup (240 ml)', g: 245, source: 'USDA SR Legacy: whole buttermilk, 1 cup = 245 g (a thin cultured-milk drink, the same density; as tier 1’s chhaas)' },
    ],
    sources: [
      { cite: 'Cook with Manali (Manali Singh), Perfect lassi recipe (sweet and salty): the salty card', url: 'https://www.cookwithmanali.com/lassi-recipe/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Lassi recipe: the salted lassi card', url: 'https://www.vegrecipesofindia.com/sweet-lassi-punjabi-lassi/' },
    ],
  },

  {
    id: 'mango-lassi',
    name: 'Mango lassi',
    aliases: [
      'aam lassi', 'aam ki lassi', 'aam wali lassi', 'mango lassi punjabi', 'mango dahi lassi', 'keri lassi', 'आम लस्सी',
      'आम की लस्सी', 'मैंगो लस्सी', 'ਅੰਬ ਦੀ ਲੱਸੀ', 'ਮੈਂਗੋ ਲੱਸੀ', 'mango yogurt drink', 'mango yoghurt drink',
      'mango yogurt smoothie', 'restaurant mango lassi',
    ],
    group: 'Lassi, pickles and sides',
    processing: 'whole',
    refined_carbs: false, // the added sugar is under half the carbohydrate; the mango's own sugar is most of the rest
    // Per 280 g chopped ripe mango, which Indian Healthy Recipes (A) weighs (1½ cups); Veg Recipes of India (B) uses 2
    // cups chopped mango (USDA 165 g a cup of pieces, 330 g), so B is scaled ×0.8485. Both use fresh mango, so no pulp
    // label is needed. Curd: A weighs 175 g; B 2 cups (USDA 245 g a cup, 490 g); mean 295.4 g. Sugar: A's 18–36 g (the
    // middle, 27 g) and B's 4–5 tbsp (the middle, 56.7 g; marked optional but part of the drink); mean 37.55 g. A alone:
    // ¾ cup (180 ml) cold milk (USDA 244 g a cup, 183 g), at half. B alone: 2–3 tbsp light cream or malai (marked
    // optional; the middle, 2½ tbsp at USDA's 15 g, counted as light cream, base in tier 3), at half. Cardamom powder ¼
    // tsp (A, optional) and ½ tsp (B's first-listed flavouring, "choose any one"). Left out: the garnishes (A's nuts,
    // saffron and whipped cream; B's mango pieces, nuts and chocolate), B's other flavourings and the ice.
    batch: [
      ['mango', 280], ['yogurt', 295.38], ['milk', 91.5], ['sugar', 37.55], ['light_cream', 15.91], ['cardamom', 0.67],
    ],
    cook: { dairy: 'none' }, // blended cold
    fat: null,
    yield: {
      water_g: 0,
      loss_pct: 0,
      how: 'Blended raw, not cooked, so the drink weighs what went in; neither recipe adds water beyond A’s milk.',
    },
    servings: [
      { unit: 'glass', label: '1 glass', g: 319, source: 'Indian Healthy Recipes pours 2 glasses from about 666 g (333 g each), Veg Recipes of India 3 from about 915 g (305 g each); the mean' },
      { unit: 'cup', label: '1 cup (240 ml)', g: 250, source: GLASS_MILK },
    ],
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Mango lassi (restaurant style)', url: 'https://www.indianhealthyrecipes.com/mango-lassi-recipe/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Mango lassi', url: 'https://www.vegrecipesofindia.com/mango-lassi-recipe/' },
    ],
  },

  {
    id: 'pudina-chutney',
    name: 'Pudina chutney',
    aliases: [
      'pudine ki chutney', 'pudina chatni', 'pudina chutni', 'pudine di chutney', 'pudina dahi chutney',
      'dahi wali pudina chutney', 'pudina dahi ki chutney', 'पुदीना चटनी', 'पुदीने की चटनी', 'दही पुदीना चटनी', 'ਪੁਦੀਨਾ ਚਟਨੀ',
      'ਪੁਦੀਨੇ ਦੀ ਚਟਨੀ', 'mint chutney', 'mint curd chutney', 'mint yoghurt chutney', 'mint yogurt dip',
      'tikka chutney', 'tandoori mint chutney',
    ],
    group: 'Lassi, pickles and sides',
    processing: 'whole',
    refined_carbs: false,
    // The curd kind served with tikka. Per 1½ cups mint leaves, which both recipes use: Veg Recipes of India (A, its
    // "with curd for tandoori snacks" card) and My Food Story (B), so neither is scaled. Mint at A's own weight, 35 g a
    // cup (the page's other card weighs 2 cups at 70 g): 52.5 g. Coriander leaves 1 cup in both (USDA ¼ cup = 4 g). Onion:
    // A's ¼ cup chopped (USDA 160 g a cup, 40 g; its other measure is 1 small onion) and B's ¼ small onion (17.5 g).
    // Garlic: A's ½ tsp chopped (USDA 2.8 g a tsp; its other measure is 3–4 small cloves, marked optional) and B's 2
    // small cloves (3 g each). Ginger: A's 1 tsp roughly chopped (its other measure is 1 inch) and B's ½ tsp chopped
    // (USDA 2 g a tsp). Where A gives a piece and a spoon or cup, the measured spoon or cup is taken. Green chilli 1–2 (A) and ½ (B), 4 g each. Curd: A's 3–4 tbsp (USDA 245 g a cup, 53.6 g of
    // whole-milk yogurt); B's ¾ cup hung curd, 170 g (USDA branded plain whole-milk Greek yogurt labels: ¾ cup = 170 g,
    // as B offers Greek yogurt in its place), entered as 425 g of yogurt less 255 g of acid whey (hung curd keeps 40% of
    // the curd, as tier 1’s shrikhand); each part the mean. Roasted cumin powder 1 tsp (A) and ¼ tsp (B). B alone: ¾ tsp
    // sugar, at half. Salt: B's ¼ tsp; A's is "as required", so B's is used for both. Left out: chaat masala (1 tsp in
    // A, ½ tsp in B) and A's 1 tsp amchur (no USDA entry).
    batch: [
      ['mint', 52.5], ['coriander_leaves', 16], ['onion', 28.75], ['garlic', 3.7], ['ginger', 1.5], ['green_chilli', 4],
      ['yogurt', 239.3], ['acid_whey', -127.5], ['cumin', 1.31], ['sugar', 1.58], ['salt', 1.5],
    ],
    cook: { veg: 'none', dairy: 'none' }, // ground and stirred raw
    fat: null,
    yield: {
      water_g: 18.5,
      loss_pct: 0,
      how: 'Everything plus A’s 2–3 tbsp of grinding water at half (B adds none), with the hung curd at 40% of its yogurt once the whey drains (the share tier 1’s shrikhand takes from three published weighings): ground raw, so nothing else is lost.',
    },
    servings: [
      { unit: 'chamchi', label: '1 chamchi (teaspoon)', g: 5.1, source: 'USDA SR Legacy 171284: plain whole-milk yogurt, 1 cup = 245 g, so 1 tsp = 5.1 g (a curd chutney of about the same density)' },
      { unit: 'chamcho', label: '1 tablespoon', g: 15.3, source: 'USDA SR Legacy 171284: plain whole-milk yogurt, 1 cup = 245 g, so 1 tbsp = 15.3 g' },
    ],
    estimated: 'Mint is weighed at Veg Recipes of India’s own cup (35 g); Cook with Manali weighs a loosely packed cup at about 15 g, so the mint may be less. Hung curd is curd less USDA acid whey, with its cup weight from Greek-yogurt labels; how much lactose home-strained curd loses is not measured.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Pudina chutney: the card with curd for tandoori snacks (recipe 1)', url: 'https://www.vegrecipesofindia.com/pudina-chutney-recipe/' },
      { cite: 'My Food Story (Richa), Mint chutney (pudina chutney) with hung curd', url: 'https://myfoodstory.com/mint-chutney/' },
      { cite: 'USDA FoodData Central branded labels, plain whole-milk Greek yogurt, ¾ cup = 170 g: FDC 2676575 (Walmart) and 2476611 (Publix)' },
    ],
  },

  {
    id: 'gajar-gobhi-shalgam-achar',
    name: 'Gajar gobhi shalgam achar',
    aliases: [
      'gajar gobhi shalgam ka achar', 'gobhi gajar shalgam achar', 'gobhi gajar shalgam ka achar', 'gobi gajar shalgam achar',
      'gobhi shalgam gajar da achar', 'gobhi shalgam gajar da achaar', 'gajar gobhi aur shalgam ka achar', 'gobhi gajar shalgum ka achar',
      'shalgam gajar gobhi ka achar', 'gajar gobi shalgam achaar', 'punjabi winter pickle', 'punjabi mix vegetable pickle',
      'ਗੋਭੀ ਗਾਜਰ ਸ਼ਲਗਮ ਦਾ ਅਚਾਰ', 'ਗਾਜਰ ਗੋਭੀ ਸ਼ਲਗਮ ਅਚਾਰ', 'गाजर गोभी शलगम का अचार', 'गोभी गाजर शलगम का अचार', 'गाजर गोभी शलगम अचार',
      'cauliflower carrot turnip pickle', 'carrot cauliflower turnip pickle', 'sweet and sour winter vegetable pickle', 'gobi shalgam gajar achar', 'gobhi shalgam achar'],
    group: 'Lassi, pickles and sides',
    processing: 'processed', // preserved with salt, vinegar and oil
    refined_carbs: true, // most of the carbohydrate is the jaggery
    // Per 1.5 kg of the three vegetables, 500 g each, Veg Recipes of India's batch (A), which weighs everything; Maayeka
    // (B) weighs 600 g of each, so B is scaled ×0.8333. Both blanch the cut vegetables briefly, drain and dry them, and
    // cook a vinegar-jaggery syrup into the spiced mustard oil. Vinegar: A's 250 ml and B's ⅓ cup (80 ml; the row's note
    // reads "1 cup", and the amount field is taken), at USDA's 238 g a cup; mean 157 g. Jaggery: A weighs 400 g; B's 1
    // cup grated is taken as loosely filled, 145 g (assumed: the recipe doesn't say packed); mean 260.4 g. Ginger: A
    // weighs 30 g and B 150 g; mean 77.5 g. Chilli powder 6 tsp (A) and 2½ tbsp Kashmiri chilli (B). Mustard seed: A's 2
    // tsp split seed (marked optional) and B's 2½ tbsp, coarsely ground. Salt 8 tsp (A) and 3 tbsp (B); the salt and
    // turmeric in B's blanching water drain away, so only its listed amounts are counted (assumed). A alone, at half:
    // 20 g garlic and 150 g onion, ground to a paste and browned in the oil. B alone, at half: 1 tsp turmeric, 1½ tsp
    // fenugreek seed and 1½ tbsp fennel (USDA 5.8 g a tbsp). Left out: the garam masala in both (A 4 tsp; B 2 tbsp of
    // whole spices, ground) and B's ½ tsp hing (no USDA entry).
    batch: [
      ['cauliflower', 500], ['turnip', 500], ['carrot', 500], ['onion', 75], ['ginger', 77.5], ['garlic', 10],
      ['jaggery', 260.4], ['vinegar', 157], ['chilli_powder', 11.03], ['turmeric', 1.25], ['mustard_seed', 8.25],
      ['fenugreek_seed', 2.31], ['fennel_seed', 3.63], ['salt', 46.5],
    ],
    cook: { veg: 'veg_boiled_drained' }, // blanched 1–3 minutes and drained
    // USDA has no drained class for roots, so the turnip takes the vegetable one; the onion, ginger and garlic fry in
    // the oil.
    rf: { turnip: 'veg_boiled_drained', onion: 'veg_stirfry', ginger: 'veg_stirfry', garlic: 'veg_stirfry' },
    // All the oil in the jar is the fat, as tier 2's aam ka achar counts it: 250 ml in both (229.9 g; B ×0.8333 =
    // 191.6 g); the mean, 210.8 g. Both name mustard oil. Heavy is ×2 (assumed: no published figure found).
    fat: { type: 'mustard_oil', g: 210.8, heavy_factor: 2 },
    yield: {
      factors: { cauliflower: 0.96, carrot: 0.92, turnip: 0.92, onion: 0.56 },
      how: 'FSANZ AUSNUT weight-change factors: the blanched cauliflower keeps 96% (brassica vegetables boiled, −4%), the carrot and turnip 92% (root vegetables other than sweet potato boiled, −8%), A’s onion paste 56% (onion cooked brown, pan fried, −44%). Everything else keeps its weight (assumed): neither recipe measures what A’s half to full day of drying in the sun, A’s syrup boiled to half-string or the days in the jar take off, so the true loss is likely larger. The blanching water is drained.',
    },
    servings: [
      { unit: 'chamchi', label: '1 chamchi (teaspoon)', g: 5, source: 'USDA SR Legacy 168561: sweet pickle relish, 1 tbsp = 15 g, so 1 tsp = 5 g (as tier 2’s aam ka achar)' },
      { unit: 'chamcho', label: '1 tablespoon', g: 15, source: 'USDA SR Legacy 168561: sweet pickle relish, 1 tbsp = 15 g' },
    ],
    estimated: 'No loss is counted for the sun-drying or the syrup boiled down, so the moisture is likely too high and the kcal per 100 g too low. A’s card says it makes about 1 kg, which can’t be a weighed yield: about 2.6 kg goes in and its dry matter alone is near 0.87 kg. The oil level counts all the oil in the jar, and jaggery is counted as brown sugar.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Gobi gajar shalgam achar (print card; the post now redirects)', url: 'https://www.vegrecipesofindia.com/wprm_print/gobi-gajar-shalgam-achar' },
      { cite: 'Maayeka (Anjana Chaturvedi), Gobhi, gajar aur shalgum ka achar (Punjabi mix vegetable pickle)', url: 'https://maayeka.com/2015/11/gobhi-gajar-shalgum-ka-achar.html' },
      { cite: 'FSANZ AUSNUT weight-change factors: brassica vegetables, boiled, −4%; root vegetables other than sweet potato, boiled, −8%; onion cooked brown, pan fried, −44%' },
    ],
  },

  {
    id: 'sirke-wale-pyaz',
    name: 'Sirke wale pyaz',
    aliases: [
      'sirke wale pyaaz', 'sirke wala pyaz', 'sirke wala pyaaz', 'sirke wali pyaz', 'sirke vale pyaz', 'sirka pyaz', 'sirka pyaaz',
      'sirke ke pyaz', 'sirka onion', 'सिरके वाले प्याज़', 'सिरके वाले प्याज', 'सिरका प्याज़', 'सिरके वाला प्याज', 'ਸਿਰਕੇ ਵਾਲੇ ਪਿਆਜ਼',
      'vinegar onion', 'vinegar onions', 'pickled onions', 'pickled pearl onions', 'indian pickled onions',
      'restaurant pickled onions', 'pink pickled onions',
    ],
    group: 'Lassi, pickles and sides',
    processing: 'processed', // preserved in vinegar and salt
    refined_carbs: false, // the added sugar is just under half the carbohydrate; the onion and beetroot give the rest
    // Per 250 g peeled pearl onions, Cook with Manali's batch (A), which weighs them ("around 20–25"). Chef Kunal Kapur
    // (B) counts 20–30 baby onions; at A's 250 g for 20–25 (11.1 g an onion) its 25 weigh 277.8 g, so B is scaled ×0.9.
    // White vinegar ½ cup (A) and 1½ cups (B), at USDA's 238 g a cup; mean 220.2 g. Sugar 1 tbsp (A) and ¼ cup (B);
    // mean 28.8 g. Salt 1 tsp (A) and 1 tbsp (B, "approx"); mean 11.1 g. Beetroot for the colour: A's ¼ beet (marked
    // optional; USDA's 2-inch beet, 82 g, piece size assumed) and B's 1 cup diced (USDA 136 g a cup); mean 71.5 g. Left
    // out: A's whole spices (1 inch of cinnamon stick, 2 cloves, 3–4 peppercorns), steeped in the liquid and not eaten.
    batch: [['onion', 250], ['vinegar', 220.2], ['sugar', 28.8], ['salt', 11.1], ['beetroot', 71.5]],
    cook: { veg: 'none', root: 'none' }, // raw onions; A boils its beetroot wedge in the brine for 3–4 minutes, B's goes in raw
    fat: null,
    yield: {
      water_g: 114,
      loss_pct: 0,
      how: 'The whole jar: onions, beetroot and all the pickling liquid, plus the water (½ cup in both, B ×0.9; mean 114 g). A boils its water with the salt, sugar and beetroot for 3–4 minutes and B mixes everything cold; the little A boils off isn’t measured (none counted, assumed).',
    },
    servings: [
      { unit: 'serving', label: '1 serving (about 4 onions)', g: 42, source: 'Cook with Manali: 6 servings from 250 g (20–25) pearl onions, 42 g of onions each; weighed as onions, the liquid left behind' },
      { unit: 'piece', label: '1 pearl onion', g: 11.1, source: 'Cook with Manali: 250 g for 20–25 pearl onions, 11.1 g each' },
    ],
    estimated: 'This counts the whole jar at its average (onions, beetroot and all the pickling liquid), while a serving is weighed as onions and most of the liquid is left behind; the onions’ uptake of salt and sugar isn’t measured. Kunal Kapur’s onions are weighed at Cook with Manali’s 11.1 g each, and the vinegar’s 18 kcal per 100 g (its acetic acid) has no protein, fat or carbohydrate behind it.',
    sources: [
      { cite: 'Cook with Manali (Manali Singh), Sirke wale pyaaz (Indian pickled onions)', url: 'https://www.cookwithmanali.com/sirke-wale-pyaaz/' },
      { cite: 'Chef Kunal Kapur, Sirka pyaz', url: 'https://www.chefkunalkapur.com/recipe/sirka-pyaz/' },
    ],
  },
];
