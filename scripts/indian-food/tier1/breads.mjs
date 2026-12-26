// Tier 1, Gujarati breads (and khakhra, which DISHES.md files under Nasto). Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier1/breads.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (atta 120 g a cup, oil 4.5 g a teaspoon and 13.6 g a tablespoon, ghee 4.3 and 12.8 g, salt 6 g a teaspoon,
// yogurt 245 g a cup, sesame 9 g a tablespoon, brown sugar packed 4.6 g a teaspoon for jaggery); any other measure
// names its USDA food. Cups are 240 ml. Water is never an ingredient: these breads take their cooked weight from the
// water share of the closest analysed bread (`moisture_pct`). Flour dusted on while rolling is left out: most of it
// falls off, and no recipe weighs it.
//
// Ghee or butter spread on a finished bread is the add-on (`ghee-on-top`, `makhan`), never part of the bread, so a
// bread cooked on a dry tava has `fat: null`.

export const DISHES = [
  {
    id: 'bhakhri',
    name: 'Bhakhri',
    aliases: [
      'bhakri', 'bhakhari', 'wheat bhakri', 'wheat bhakhri', 'ghau ni bhakhri', 'ghau ni bhakri', 'gujarati bhakri',
      'gujarati bhakhri', 'kathiyawadi bhakri', 'kathiawadi bhakri', 'biscuit bhakri', 'saadi bhakhri', 'sadi bhakri',
      'ભાખરી', 'ઘઉંની ભાખરી', 'भाकरी', 'भाखरी', 'गेहूं की भाकरी', 'masala bhakhri'],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: false,
    // Per 2 cups of atta (240 g): both recipes use 2 cups, so neither is scaled. J Cooking Odyssey (A) uses its coarse
    // bhakhri flour and kneads in 5 tbsp oil (68 g); Ribbons to Pastas (B) uses 1½ cups regular and ½ cup coarse
    // wheat flour, all counted as atta, and rubs in 3 tbsp ghee (38.4 g). Each fat is its own ingredient, so each counts
    // at half: 34 g oil and 19.2 g ghee, both kneaded in and part of the bhakhri. Salt: A's 1 tsp (6 g); B says "to
    // taste", so A's is used. Both cook the bhakhri on a dry tava; the ghee each spreads on afterwards (optional in A)
    // is the add-on.
    batch: [['atta', 240], ['oil_in_dough', 34], ['ghee_in_dough', 19.2], ['salt', 6]],
    cook: { bread: 'flour_baked' },
    fat: null,
    yield: {
      moisture_pct: 30.2,
      how: 'A cooked bhakhri is taken to be 30.2% water, as USDA’s analysed whole-wheat tortilla (FDC 174081): the closest analysed bread made from a stiff whole-wheat dough with fat kneaded in. Bhakhri is cooked longer than rotli (34.2%) until crisp, so a drier figure fits; it is still an assumption, since nobody has analysed bhakhri itself.',
    },
    servings: [
      { unit: 'bhakhri', label: '1 bhakhri', share: 1 / 8, source: 'J Cooking Odyssey: 8 bhakhri from 2 cups of flour, 30 g atta each' },
      { unit: 'bhakhri', label: '1 small bhakhri', share: 1 / 12, source: 'Ribbons to Pastas: 12 balls from 2 cups of flour, 20 g atta each' },
    ],
    sources: [
      { cite: 'J Cooking Odyssey, Gujarati saadi bhakhri', url: 'https://www.jcookingodyssey.com/gujarati-saadi-bhakhri/' },
      { cite: 'Ribbons to Pastas, Gujarati bhakri', url: 'https://ribbonstopastas.com/wprm_print/gujarati-bhakri' },
      { cite: 'USDA SR Legacy 174081 Tortillas, ready-to-bake or -fry, whole wheat: water 30.2 g per 100 g (the moisture)' },
    ],
  },

  {
    id: 'bajra-no-rotlo',
    name: 'Bajra no rotlo',
    aliases: [
      'rotlo', 'rotla', 'bajri no rotlo', 'bajra na rotla', 'bajri na rotla', 'bajra rotla', 'bajra rotlo', 'bajri rotlo', 'bajra roti',
      'bajri roti', 'bajre ki roti', 'bajra bhakri', 'bajri bhakri', 'pearl millet roti', 'pearl millet flatbread',
      'millet rotla', 'બાજરીનો રોટલો', 'બાજરાનો રોટલો', 'બાજરીના રોટલા', 'बाजरे की रोटी', 'बाजरा रोटी', 'बाजरी भाकरी',
    ],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: false,
    // Per 2 cups of bajra flour (USDA millet flour 119 g a cup, 238 g), Indiaphile's batch (A); J Cooking Odyssey (B,
    // 1 cup) is scaled ×2. Both doughs are flour, water and salt only. Salt: ½ tsp (A, 3 g) and "a pinch" (B), taken
    // as USDA's dash of salt, 0.4 g (assumed), so 0.8 g after scaling; the mean, 1.9 g. Both cook the rotlo on a dry
    // tava and brush water, not fat, on top; the ghee A brushes on the finished rotla is the add-on.
    batch: [['bajra_flour', 238], ['salt', 1.9]],
    cook: { bread: 'flour_baked' },
    fat: null,
    yield: {
      moisture_pct: 34.2,
      how: 'A cooked rotlo is taken to be 34.2% water, the mean of USDA’s two analysed chapatis (FDC 174075, 35.4%; 171844, 33.0%), as for rotli: no analysed bajra bread is in USDA. The doughs are wetter (⅔ cup water to 2 cups flour in A, about 45% water; ½ cup to 1 cup in B, about 54%), so the figure sits below them, and it is close to the pearl millet roti FAO reports (26.6% water, Sorghum and millets in human nutrition, 1995, Table 35).',
    },
    servings: [
      { unit: 'rotlo', label: '1 rotlo', share: 1 / 6, source: 'Indiaphile: 6 rotla from 2 cups of flour, about 40 g flour each' },
      { unit: 'rotlo', label: '1 large rotlo', share: 1 / 2, source: 'J Cooking Odyssey: its card makes 1 roti from 1 cup of flour (119 g)' },
    ],
    estimated: 'Bajra flour is counted as USDA’s millet flour, which does not say which millet it is; it is nearly all of this bread, so every number leans on that match.',
    sources: [
      { cite: 'Indiaphile, Millet flat bread (bajri no rotlo)', url: 'https://indiaphile.info/wprm_print/8804' },
      { cite: 'J Cooking Odyssey, Bajri na rotla', url: 'https://www.jcookingodyssey.com/bajri-na-rotlakem-cho-seriesgujarati/' },
      { cite: 'USDA SR Legacy 174075 and 171844, chapati or roti: water 35.4 and 33.0 g per 100 g (the moisture)' },
      { cite: 'FAO, Sorghum and millets in human nutrition (1995), Table 35: pearl millet roti 26.6% moisture (support only)', url: 'https://www.fao.org/4/T0818E/T0818E0h.htm' },
    ],
  },

  {
    id: 'jowar-no-rotlo',
    name: 'Jowar no rotlo or bhakhri',
    aliases: [
      'jowar no rotlo', 'juvar no rotlo', 'jowar na rotla', 'juvar na rotla', 'jowar rotlo', 'jowar roti', 'jowar ki roti',
      'jowar bhakri', 'jowar bhakhri', 'jowar ni bhakhri', 'juvar ni bhakhri', 'jowari bhakri', 'jolada rotti',
      'jolada roti', 'sorghum roti', 'sorghum flatbread', 'જુવારનો રોટલો', 'જુવારની ભાખરી', 'ज्वार की रोटी', 'ज्वारी भाकरी',
      'ज्वार भाकरी', 'jonna rotte'],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: false,
    // Per cup of jowar flour (USDA sorghum flour 121 g a cup): both recipes use 1 cup, so neither is scaled. Hebbar's
    // Kitchen (B) also stirs 1 tsp of flour into the boiling water (USDA 121 g a cup, 2.5 g), which counts at half:
    // 122.3 g in all. Salt: Ministry of Curry (A) uses ¾ tsp kosher salt, weighed by the label of Morton coarse kosher
    // salt (USDA branded FDC 2013041: ¼ tsp = 1.2 g; A names no brand, so Morton's weight is assumed), 3.6 g; B says "to taste", so A's is used. Both cook on a dry tava
    // and wet the top with water; A's optional ghee afterwards is the add-on.
    batch: [['jowar_flour', 122.3], ['salt', 3.6]],
    cook: { bread: 'flour_baked' },
    fat: null,
    yield: {
      moisture_pct: 34.2,
      how: 'A cooked jowar rotlo is taken to be 34.2% water, the mean of USDA’s two analysed chapatis (FDC 174075, 35.4%; 171844, 33.0%), as for rotli: no analysed sorghum bread is in USDA. FAO reports sorghum roti at 27.2–35.4% water (Sorghum and millets in human nutrition, 1995, Table 33), the same range; both recipes knead with boiling water (1 cup in A, 1½ cups in B, per cup of flour), much of which steams off.',
    },
    servings: [
      { unit: 'rotlo', label: '1 jowar rotlo', share: 1 / 4, source: 'Ministry of Curry: 4 rotis of 6 in from 1 cup of flour, about 30 g each' },
    ],
    sources: [
      { cite: 'Ministry of Curry (Archana Mundhe), Jowar roti', url: 'https://ministryofcurry.com/jowar-roti/' },
      { cite: "Hebbar's Kitchen, Jolada rotti (jowar roti, jowar bhakri)", url: 'https://hebbarskitchen.com/wprm_print/jolada-rotti-recipe-jowar-roti-recipe-jowar-bhakri-recipe' },
      { cite: 'USDA branded FDC 2013041, Morton coarse kosher salt (¼ tsp = 1.2 g), for A’s kosher salt' },
      { cite: 'USDA SR Legacy 174075 and 171844, chapati or roti: water 35.4 and 33.0 g per 100 g (the moisture)' },
      { cite: 'FAO, Sorghum and millets in human nutrition (1995), Table 33: sorghum roti 27.2–35.4% moisture (support only)', url: 'https://www.fao.org/4/T0818E/T0818E0h.htm' },
    ],
  },

  {
    id: 'makai-no-rotlo',
    name: 'Makai no rotlo',
    aliases: [
      'makai na rotla', 'makai rotla', 'makai rotlo', 'makai roti', 'makai ni roti', 'makki ki roti', 'makki di roti',
      'makki roti', 'makke ki roti', 'maize roti', 'maize flour roti', 'corn roti', 'મકાઈનો રોટલો', 'મકાઈના રોટલા',
      'मक्की की रोटी', 'मक्के की रोटी',
    ],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: false,
    // Per 250 g maize flour, Cook with Manali's batch (A), which weighs its 2 cups at 250 g; Suvas Shah's makai na
    // rotla on Cookpad (B, a Vadodara home cook: 2 cups yellow maize flour, USDA corn flour 117 g a cup, 234 g) is
    // scaled ×1.068. B alone adds ¼ cup wheat flour (30 g, ×1.068) and 2 tsp oil kneaded in (9 g, ×1.068), each at half.
    // Salt: A's ½ tsp (3 g); B says "to taste", so A's is used. A's pinch of ajwain is left out (under 1 g, no USDA
    // entry). B's yellow maize flour is counted as USDA's white whole-grain corn flour (the same values but for
    // carotenoids). Fat: B cooks on a dry tava; A's oil or ghee on the tava is optional and unmeasured ("little"), so
    // none is counted: fat null. The ghee or butter both put on the finished rotla is the add-on.
    batch: [['maize_flour', 250], ['atta', 16], ['oil_in_dough', 4.8], ['salt', 3]],
    cook: { bread: 'flour_baked' },
    fat: null,
    yield: {
      moisture_pct: 45.0,
      how: 'A cooked makai rotlo is taken to be 45.0% water, the mean of USDA’s two analysed corn tortillas (FDC 175036, 45.9%; 173241, 44.1%): the same grain, flour and water patted flat and cooked on a griddle. A’s dough is about 65% water (1½–1¾ cups of hot water to 250 g flour), so the figure sits well below it.',
    },
    servings: [
      { unit: 'rotlo', label: '1 makai rotlo', share: 1 / 6, source: 'Cook with Manali: 6 rotis from 250 g maize flour, about 42 g each' },
    ],
    sources: [
      { cite: 'Cook with Manali, Makki ki roti', url: 'https://www.cookwithmanali.com/makki-ki-roti/' },
      { cite: 'Cookpad (Suvas Shah, Vadodara), Makai (corn) na rotla', url: 'https://cookpad.com/us/recipes/11217346' },
      { cite: 'USDA SR Legacy 175036 and 173241, corn tortillas: water 45.9 and 44.1 g per 100 g (the moisture)' },
    ],
  },

  {
    id: 'dhebra',
    name: 'Dhebra',
    aliases: [
      'dhebru', 'dhebara', 'methi dhebra', 'methi na dhebra', 'bajra methi dhebra', 'bajri methi dhebra', 'bajri na dhebra',
      'bajra na dhebra', 'bajra dhebra', 'bajri methi na dhebra', 'ઢેબરા', 'મેથીના ઢેબરા', 'બાજરીના ઢેબરા', 'ढेबरा',
      'बाजरा मेथी ढेबरा',
    ],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: false,
    // The tava dhebra (the deep-fried bajra and methi discs are Bajri na vada, a separate dish). Per 1½ cups bajra
    // flour (USDA millet flour 119 g a cup, 178.5 g): Foodviva's tava version (A) and Mayuri's Jikoni (B) both use
    // 1½ cups, so neither is scaled. A's tava version adds ½ cup wheat flour; B uses ½ cup oat flour and says wheat
    // flour can replace it, so both count as atta (60 g each). Methi: 1 cup (A) and 4 cups (B), at USDA raw spinach's
    // 30 g a cup. Yogurt: ¼ cup (A) and ½–¾ cup (B, taken as ⅝ cup). Turmeric ¾ tsp (A) and ½ tsp (B). Sesame ½ tbsp
    // (A, optional but part of the dough) and 1 tbsp (B). Green chilli: 2–3 chopped (A, optional; 2.5 × 4 g) and 1 tsp
    // paste (B, USDA ½ cup chopped = 75 g, so 3.1 g a tsp). A alone has 1 tsp each of coriander and chilli powder;
    // B alone has 1 tsp ginger paste (USDA 2 g a tsp), 1 tbsp garlic paste (USDA 2.8 g a tsp), 2 tbsp jaggery and
    // 2 tbsp oil kneaded in (part of the dhebra); each at half. Salt: B's 1¼–1½ tsp (taken as 1⅜ tsp, 8.25 g); A says
    // "to taste", so B's is used. Left out: B's 1 tsp ajwain (no USDA entry, 1 g at half) and A's garlic, which is only
    // a tip.
    batch: [
      ['bajra_flour', 178.5], ['atta', 60], ['methi_leaves', 75], ['yogurt', 107.2], ['sesame', 6.75],
      ['green_chilli', 6.6], ['turmeric', 1.9], ['coriander_powder', 0.9], ['chilli_powder', 0.9], ['ginger', 1],
      ['garlic', 4.2], ['jaggery', 13.8], ['oil_in_dough', 13.6], ['salt', 8.25],
    ],
    cook: { bread: 'flour_baked', leafy: 'greens_stirfry', dairy: 'milk_heated', veg: 'veg_stirfry' },
    // Oil on the tava: A spreads ½ tsp on each side of each of its 10 dhebra (45 g); B smears 1 tsp on the tava for
    // each of its 12 (54 g) and also brushes both sides, unmeasured, so B's figure is a floor. The mean, 49.5 g. Both
    // say oil, so groundnut oil. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'groundnut_oil', g: 49.5, heavy_factor: 2 },
    yield: {
      moisture_pct: 33.5,
      how: 'A cooked dhebra is taken to be 33.5% water, as USDA’s analysed whole-wheat paratha (FDC 174076), the closest bread, as for thepla.',
    },
    servings: [
      { unit: 'dhebra', label: '1 dhebra', share: 1 / 10, source: 'Foodviva: the tava version makes 10 from 1½ cups bajra flour' },
      { unit: 'dhebra', label: '1 small dhebra', share: 1 / 12, source: "Mayuri's Jikoni: 12 pieces from 1½ cups bajra flour" },
    ],
    estimated: 'Methi leaves are counted as spinach (USDA has no fenugreek leaves). They are about a sixth of the raw dough, so vitamins A and K and folate are the least certain numbers. B’s oat flour is counted as wheat flour, the swap its recipe allows, and bajra flour as USDA’s millet flour, which does not say which millet it is.',
    sources: [
      { cite: 'Foodviva, Bajri methi dhebra (its shallow-fried tava version)', url: 'https://foodviva.com/gujarati-recipes/bajri-methi-dhebra' },
      { cite: "Mayuri's Jikoni, Bajri na dhebra (millet fenugreek flatbread)", url: 'https://mayuris-jikoni.com/2013/04/18/bajri-na-dhebra/amp/' },
      { cite: 'USDA SR Legacy 174076 Bread, paratha, whole wheat: water 33.5 g per 100 g (the moisture)' },
    ],
  },

  {
    id: 'paratha-plain',
    name: 'Paratha, plain',
    aliases: [
      'plain paratha', 'paratha', 'parantha', 'parotha', 'plain parotha', 'plain parantha', 'sada paratha', 'saada paratha', 'sada parotha', 'tawa paratha',
      'tava paratha', 'layered paratha', 'triangle paratha', 'tikona paratha', 'ghee paratha', 'સાદા પરોઠા', 'સાદો પરોઠો',
      'સાદા પરાઠા', 'सादा पराठा', 'तिकोना पराठा', 'तवा पराठा',
    ],
    group: 'Breads',
    processing: 'processed',
    refined_carbs: false,
    // Per 300 g atta, Indian Healthy Recipes' batch (A, weighed by the recipe); Archana's Kitchen (B, 1 cup, 120 g) is
    // scaled ×2.5. Kneaded into the dough (part of the paratha): 1 tbsp oil (A, 13.6 g; it names refined coconut oil,
    // counted as groundnut oil) and 1 tbsp to knead plus 1 tbsp to coat the dough (B, 27.2 g, ×2.5 = 68 g); the mean,
    // 40.8 g. Salt: ½ tsp in both (A, 3 g; B, 3 g per cup, ×2.5 = 7.5 g); the mean, 5.25 g. A's 2 tsp sugar (8.4 g)
    // counts at half; A marks its salt and sugar optional, but both go into the dough.
    batch: [['atta', 300], ['oil_in_dough', 40.8], ['salt', 5.25], ['sugar', 4.2]],
    cook: { bread: 'flour_baked' },
    // The fat level is everything spread between the layers and on the tava, since A gives only one figure for both:
    // 3–4 tbsp melted ghee or oil "to layer and fry", taken as 3½ tbsp of ghee, 44.8 g. B spreads ¼ tsp oil on each of
    // its 8 rolled parathas (9 g) and smears ½ tsp ghee on each on the tava (17.2 g), 26.2 g, ×2.5 = 65.5 g. The mean,
    // 55.15 g. Both name ghee first for cooking, so ghee (B's 9 g of layering oil is counted as ghee too). Heavy is
    // ×2 (assumed: no published restaurant figure found; USDA FNDDS's paratha, food 51300185, is only the frozen
    // paratha below, with no recipe fat).
    fat: { type: 'ghee', g: 55.15, heavy_factor: 2 },
    yield: {
      moisture_pct: 33.5,
      how: 'A cooked paratha is 33.5% water, as USDA’s analysed whole-wheat paratha (FDC 174076). The 1 paratha serving below comes to about 70 g, the weight USDA FNDDS gives for 1 paratha (food 51300185).',
    },
    servings: [
      { unit: 'paratha', label: '1 paratha', share: 1 / 8, source: 'Indian Healthy Recipes: 8 parathas from 300 g atta, 37.5 g each' },
      { unit: 'paratha', label: '1 small paratha', share: 15 / 300, source: "Archana's Kitchen: 8 parathas from 1 cup (120 g) atta, 15 g each" },
    ],
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Paratha recipe', url: 'https://www.indianhealthyrecipes.com/wprm_print/37754' },
      { cite: "Archana's Kitchen, Plain paratha (tawa paratha)", url: 'https://archanaskitchen.com/plain-paratha-tawa-paratha-recipe' },
      { cite: 'USDA SR Legacy 174076 Bread, paratha, whole wheat, commercially prepared, frozen: water 33.5 g per 100 g (the moisture)' },
    ],
  },

  {
    id: 'khakhra',
    name: 'Khakhra',
    aliases: [
      'khakra', 'khakhara', 'khakhro', 'plain khakhra', 'plain khakra', 'methi khakhra', 'methi khakra', 'wheat khakhra',
      'whole wheat khakhra', 'jeera khakhra', 'ખાખરા', 'ખાખરો', 'મેથી ખાખરા', 'खाखरा', 'मेथी खाखरा',
    ],
    group: 'Nasto',
    processing: 'processed',
    refined_carbs: false,
    // The dough, per cup of atta (120 g): both recipes use 1 cup, so neither is scaled. Oil kneaded in: 1 tbsp
    // (Mayuri's Jikoni, A, 13.6 g) and 1 tsp in the dough plus 1 tsp to grease it (Foodviva, B, 9 g); the mean,
    // 11.3 g. Salt: A's ¼ tsp (1.5 g); B says "to taste", so A's is used. Left out: A's ¼ tsp ajwain and ⅛ tsp hing,
    // and B's 1½ tbsp kasoori methi (dried fenugreek leaves, about 2.7 g at USDA dried coriander leaf's 1.8 g a tbsp,
    // so 1.35 g at half), none of which USDA has. A's khakhra masala is a separate topping, also left out.
    batch: [['atta', 120], ['oil_in_dough', 11.3], ['salt', 1.5]],
    cook: { bread: 'flour_baked' },
    // The fat smeared on while the khakhra is pressed crisp is unmeasured in A ("a little oil or ghee") and none in B,
    // so the khakhra's fat comes from labels, as the spec allows for a snack sold ready to eat: TOTAL fat, % of the
    // weight as eaten, from four Open Food Facts labels of plain or lightly spiced wheat khakhra, each with a wheat and
    // oil ingredient list and kcal matching 4P + 4C + 9F: 21.0 (barcode 8904067700762, whole wheat and cottonseed
    // oil), 17.6 (8906010500849, Balaji Wafers jeera khakhra), 19.82 (8906000920046, Daadi's masala khakhra) and 23.0
    // (8901262223379, Amul jiralu masala ghee khakhra). Normal is their mean, light the lowest, heavy the highest.
    // Left out: labels with no ingredient list, flavoured (pizza, Mexican, Manchurian) and other-grain khakhra, rows
    // with protein 0 or per-serving values, and the one USDA branded khakhra (FDC 1144812), which is nachni (ragi).
    // The build counts this fat as fried (the label figure, less the dough's own fat).
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 17.6, normal: 20.36, heavy: 23.0 } },
    yield: {
      moisture_pct: 4.8,
      how: 'A khakhra is taken to be 4.8% water, as USDA’s analysed whole-wheat matzo (FDC 172742): the closest dry, unleavened whole-wheat cracker. A few points either way change the numbers little.',
    },
    servings: [
      { unit: 'khakhra', label: '1 khakhra', share: 1 / 8, source: "Mayuri's Jikoni: 8 khakhra from 1 cup atta, 15 g each" },
      { unit: 'khakhra', label: '1 large khakhra', share: 1 / 6, source: 'Foodviva: the dough of 1 cup atta is divided into 6' },
      { unit: 'khakhra', label: '1 bought khakhra', g: 18, source: "Daadi's masala khakhra label (Open Food Facts 8906000920046): 1 piece = 18 g" },
    ],
    sources: [
      { cite: "Mayuri's Jikoni, Wheat khakhra", url: 'https://mayuris-jikoni.com/wprm_print/wheat-khakhra' },
      { cite: 'Foodviva, Methi khakhra', url: 'https://foodviva.com/snacks-recipes/methi-khakhra-recipe' },
      { cite: 'Open Food Facts labels, wheat khakhra (total fat): barcodes 8904067700762, 8906010500849, 8906000920046, 8901262223379', url: 'https://search.openfoodfacts.org/search?q=khakhra' },
      { cite: 'USDA SR Legacy 172742 Crackers, matzo, whole-wheat: water 4.8 g per 100 g (the moisture)' },
    ],
  },
];
