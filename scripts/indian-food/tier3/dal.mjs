// Tier 3, Punjabi: dal, chole and rajma (DISHES.md group 27). Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier3/dal.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 4.5 g a teaspoon and 13.6 g a tablespoon, ghee 4.3 and 12.8 g, salt 6 g a teaspoon, turmeric 3.0 g, chilli
// and coriander powder 1.8 g, cumin 2.1 g a teaspoon, a green chilli 4 g, a garlic clove 3 g; onion 110 g medium and
// 150 g large); cups are 240 ml. Any other measure names its USDA food. Ginger by the inch is 6 g an inch (assumed, as
// tiers 1 and 2 do); a teaspoon of ginger paste is USDA's 2 g a teaspoon of ginger and one of garlic paste USDA's 2.8 g
// a teaspoon of garlic; ginger-garlic paste is half of each (an assumed split, as in tiers 1 and 2). "Oil" with no kind
// is sunflower oil (tier 3 follows tier 2; assumed).
//
// Left out everywhere, and named in each dish: hing, kasuri methi, ajwain, bay leaf, whole spices that stay in the pot
// or are fished out (cinnamon stick, cloves, cardamom pods, peppercorns) and dried red chillies (under 1 g, or no USDA
// entry). The spice blends (chole masala, garam masala) and amchur and anardana have no USDA entry either; they are a few
// grams in a batch, over RECIPE-SPEC's 1 g line, and are left out as tier 2 leaves garam masala and amchur out (a
// deviation, said in each dish's `estimated`).
//
// Pulses are weighed dry: the build turns them into USDA's cooked forms (kabuli_chana, rajma, urad_dal, chana_dal),
// whose own analysed cooking losses replace a retention class, so no legume class is applied to them (a `legume_45_boiled`
// or `legume_2h_boiled` on top would count the losses twice; tier 2's dals do the same). urad_dal is USDA's whole mungo
// beans cooked, which is exactly the sabut (whole) urad these Punjabi dishes use: its split-dal proxy note does not apply
// here.
//
// Water: every amount the recipe lists that goes into the pot counts; water the method drains off does not; where the
// method names the amount actually added, the method's amount is used; a range counts at its middle; water "as needed"
// with no amount counts as none. A pulse soaked overnight and drained brings in 77% of its dry weight (Pathan et al.
// 2023, Sci Rep, Table 1, chickpeas soaked 9 h; other pulses taken as the same, assumed: RECIPE-SPEC's soaked-pulses
// rule). A soak of a few hours or less is not counted (assumed: no source gives a figure for it; tier 2's panchmel dal
// does the same).

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

const FSANZ_LEGUME_DISH =
  'FSANZ AUSNUT weight-change factors: dishes where mature legumes are the major ingredient (bean stew, lentil stew, chilli con carne), boiled, pressure cooked or fried, −10%';
const PATHAN = 'Pathan et al., Scientific Reports 2023, doi:10.1038/s41598-023-33802-y (untreated chickpeas gain 75.65–77.75% in a 9 h soak, Table 1)';

export const NEW_INGREDIENTS = {
  // Store-bought (bottled or canned) tomato puree, as dal makhani's recipes use it: thicker than fresh tomato (87.9% water
  // against 94.5%), thinner than paste. USDA SR Legacy, 50 of 50 columns.
  tomato_puree_canned: { fdc: 170460, water: 87.9, rf: 'veg' }, // Tomato products, canned, puree, without salt added
};

export const DISHES = [
  {
    id: 'chole',
    name: 'Chole',
    aliases: [
      'chhole', 'chholay', 'cholay', 'chole masala', 'punjabi chole', 'punjabi chole masala', 'chana masala',
      'channa masala', 'safed chane', 'kabuli chana masala', 'kabuli chana curry', 'kabuli chana nu shaak',
      'ਛੋਲੇ', 'ਛੋਲੇ ਮਸਾਲਾ', 'छोले', 'छोले मसाला', 'पंजाबी छोले', 'चना मसाला', 'chickpea curry',
      'white chana curry', 'white chickpea curry', 'amritsari chole'],
    group: 'Dal, chole and rajma',
    processing: 'whole',
    refined_carbs: false,
    // Kabuli chana soaked overnight, pressure cooked and simmered in an onion-tomato masala. Per 200 g dry white
    // chickpeas: Veg Recipes of India's chana masala (A, Dassana Amit: 1 cup, USDA raw chickpeas 200 g a cup) and Cook
    // with Manali's (B: 1 cup, which it weighs at 200 g), so neither is scaled. Onion: ½ cup chopped, tightly packed (A,
    // USDA 160 g a cup) and 1 large (B, 150 g; piece size assumed). Tomato: 1 cup chopped (A, USDA 180 g a cup) and 2
    // medium (B, USDA 123 g each). B alone adds 1 tbsp tomato paste (USDA 16 g), at half. Green chillies 3–4 (A, taken as
    // 3.5; fried, drained and stirred back in) and 1 (B). Ginger: 1 tsp paste (A) and 1 inch (B). Garlic: 1 tsp paste
    // (A) and 3–4 large cloves (B, taken as 3.5). Turmeric ½ tsp (A) and ¼ tsp (B). Coriander leaves 2–3 tbsp (A, taken
    // as 2½) and 1–2 tbsp (B, taken as 1½), USDA ¼ cup = 4 g. A alone: 1 tsp chilli powder; B alone: ½ tsp paprika
    // (USDA 2.3 g a tsp), 1 tsp coriander powder and ¾ tsp cumin seed plus ½ tsp ground cumin; each at half. Salt: A says
    // "as required", so B's ¾ + ⅛ tsp (½ tsp in the cooker, ¼ tsp in the onions and ⅛ tsp more) is used for both. Left
    // out: garam masala (1 tsp, A; ¼ tsp, B), A's 1 tsp amchur and ¼ tsp ajwain, B's 1 tsp kasuri methi, the whole spices
    // (A: cinnamon, cloves, a black cardamom and a bay leaf in the cooker; B: a bay leaf, 4 green cardamoms, 3 cloves,
    // cinnamon and 7–8 peppercorns in the oil), A's optional dried amla or tea bag (removed after cooking), and the
    // sliced onion, tomato and lemon served alongside.
    batch: [
      ['kabuli_chana', 200], ['onion', 115], ['tomato', 213], ['tomato_paste', 8], ['green_chilli', 9], ['ginger', 4],
      ['garlic', 6.65], ['turmeric', 1.13], ['chilli_powder', 0.9], ['paprika', 0.58], ['coriander_powder', 0.9],
      ['cumin', 1.31], ['coriander_leaves', 2], ['salt', 5.25],
    ],
    cook: { veg: 'veg_stirfry' },
    rf: { tomato: 'tomato_fried' },
    // The masala fat: 2–2½ tbsp oil (A, taken as 2¼, 30.6 g) and 2 tbsp (B, 27.2 g; its avocado oil counted as oil
    // with no kind); mean 28.9 g, sunflower oil (assumed). Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 28.9, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -10,
      water_g: 724,
      how: 'Everything in the pot, plus the oil and the water, less 10% (FSANZ AUSNUT, dishes where mature legumes are the major ingredient, boiled or pressure cooked), as tier 2’s ghugni. Water: A pressure cooks the chickpeas in 2½ cups (600 g) and adds them with all of it; B boils them in 2–2½ cups (taken as 2¼, 540 g) and adds back 2 cups of that same water, so its 540 g counts once. Both soak the chickpeas overnight and drain them: 77% of the 200 g dry weight, 154 g, for each (Pathan et al. 2023, Sci Rep, Table 1; B itself weighs its soaked chickpeas at 425 g, a 112% gain, but RECIPE-SPEC’s soak rule is used for both). Mean 724 g.',
    },
    servings: [
      katori(212, 'chickpeas in a thick gravy, about 1.06 g/ml: USDA canned baked beans, plain (175182), 254 g a cup, as tier 1’s desi chana nu shaak and tier 2’s ghugni'),
      { unit: 'bowl', label: '1 bowl (a quarter of the pot)', share: 1 / 4, source: 'Veg Recipes of India: 4 servings from 1 cup dried chickpeas' },
    ],
    estimated: 'Garam masala and amchur (about ½ tsp each in the batch) are not counted (USDA has no entry). The water is the recipes’ own with a published 10% loss; a chole simmered thicker has more energy per 100 g.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Chana masala (authentic North Indian style)', url: 'https://www.vegrecipesofindia.com/chana-masala-recipe/' },
      { cite: 'Cook with Manali (Manali Singh), Chana masala (using raw chickpeas)', url: 'https://www.cookwithmanali.com/chana-masala/' },
      { cite: FSANZ_LEGUME_DISH },
      { cite: PATHAN },
    ],
  },

  {
    id: 'pindi-chole',
    name: 'Pindi chole',
    aliases: [
      'pindi chana', 'pindi chhole', 'pindi chole masala', 'pindi chana masala', 'rawalpindi chole', 'rawalpindi chana',
      'rawalpindi chhole', 'ਪਿੰਡੀ ਛੋਲੇ', 'पिंडी छोले', 'पिंडी चना', 'रावलपिंडी छोले', 'dry pindi chole',
    ],
    group: 'Dal, chole and rajma',
    processing: 'whole',
    refined_carbs: false,
    // The dry, dark Rawalpindi chole: chickpeas boiled with a tea bag and whole spices, drained, and tossed in oil with
    // ginger-garlic and ground spices; no onion-tomato gravy. Per 250 g dry white chickpeas, Veg Recipes of India's batch
    // (A, Dassana Amit, weighed); Spice Up the Curry (B, Kanan Patel: ½ cup, USDA raw chickpeas 200 g a cup, 100 g)
    // is scaled ×2.5. Ginger-garlic: 3 tsp ginger-garlic paste (A, half each) and 1 tsp ginger paste plus ½ tsp garlic
    // paste (B). Chilli powder ½ tsp (A) and ¾ tsp (B); coriander powder 2 tsp (A) and ½ tsp (B); lemon juice 1 tsp (A,
    // optional) and 1½ tsp (B), USDA 244 g a cup. B alone: ½ tsp ground cumin, at half. Salt: B says "to taste" and A's
    // masala salt is "as required", so 6.5 g, about 1% of the cooked weight (salt assumed); A's 1 tsp black salt goes in
    // the boiling water, which is drained, and how much the chickpeas keep isn't measured, so it is not counted. The tea
    // (A's tea bag, or the dried amla it names instead; B's optional tea bag) and the whole spices (A: cloves, 2 cinnamon
    // sticks, black and green cardamoms, 2 bay leaves; B: cinnamon, 2 black cardamoms) are boiled with the chickpeas and
    // drained off with the water, so `tea_brewed` is not used: no tea water stays in the dish, and no amla either (it is
    // discarded with the water). Left out: chole masala (2–3 tsp, A), garam masala (1 tsp, A; ½ tsp, B), amchur (1 tsp,
    // A) and anardana powder (½ tsp, B), and B's onion and green chilli served on the side.
    batch: [
      ['kabuli_chana', 250], ['ginger', 4], ['garlic', 3.85], ['chilli_powder', 2.14], ['coriander_powder', 2.93],
      ['cumin', 1.31], ['lemon_juice', 12.07], ['salt', 6.5],
    ],
    cook: { veg: 'veg_stirfry' },
    // The fat: 2 tbsp oil (A, 27.2 g) and 2 tbsp (B, 27.2 g ×2.5 = 68 g); mean 47.6 g, sunflower oil (assumed). B uses
    // two and a half times A's oil for its chickpeas. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 47.6, heavy_factor: 2 },
    yield: {
      factor: 1,
      of: ['kabuli_chana'],
      water_g: 0,
      how: 'Both recipes drain the cooking water and toss the chickpeas dry, so the chickpeas count as USDA’s cooked chickpeas as analysed (FDC 173757, 60.2% water: 250 g dry becomes 576 g by energy), as tier 2’s sookhe kale chane; the spices, lemon and salt keep their weight. The overnight soak and the water the chickpeas take up in cooking are inside that cooked weight, and the rest is drained, so no water is added.',
    },
    servings: [
      katori(137, 'cooked chickpeas 164 g per cup (USDA SR Legacy 173757), 0.68 g/ml, as tier 2’s sookhe kale chane'),
      { unit: 'plate', label: '1 plate (a third of the batch)', share: 1 / 3, source: 'Veg Recipes of India: 3 servings from 250 g of chickpeas' },
    ],
    estimated: 'Chole masala, garam masala, amchur and anardana are not counted (USDA has no entry): several teaspoons of spice in the batch. The salt is assumed at 1% of the cooked weight.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Pindi chole (pindi chana)', url: 'https://www.vegrecipesofindia.com/pindi-chana/' },
      { cite: 'Spice Up the Curry (Kanan Patel), Pindi chole (pindi chana)', url: 'https://www.spiceupthecurry.com/pindi-chole-recipe-pindi-chana/' },
      { cite: 'USDA SR Legacy 173757 Chickpeas, mature seeds, cooked, boiled, without salt (60.2% water), from 173756 raw' },
    ],
  },

  {
    id: 'rajma',
    name: 'Rajma',
    aliases: [
      'rajmah', 'rajma masala', 'rajma curry', 'punjabi rajma', 'punjabi rajma masala', 'homestyle rajma', 'rajme',
      'ਰਾਜਮਾਂਹ', 'ਰਾਜਮਾ', 'राजमा', 'राजमा मसाला', 'kidney bean curry', 'red kidney bean curry', 'red bean curry',
    ],
    group: 'Dal, chole and rajma',
    processing: 'whole',
    refined_carbs: false,
    // Red kidney beans soaked overnight, pressure cooked and simmered with an onion-tomato masala. Per 300 g dry rajma,
    // Cook with Manali's homestyle Punjabi rajma (A, Manali Singh: 1½ cups, which it weighs at 300 g); Swasthi's Recipes
    // (B, Indian Healthy Recipes: 1 cup, weighed at 200 g) is scaled ×1.5. Onion 200 g (A) and 120 g (B); tomato 215 g
    // (A) and 300 g (B); all weighed. Ginger-garlic paste 1½ tsp in both, half each. Coriander powder 1½ tsp (A) and
    // 1½–2 tsp (B, taken as 1¾). Cumin: ½ tsp ground (A) and ½ tsp seed (optional) plus ¾–1 tsp ground (B, taken as ⅞).
    // Chilli powder ¼ tsp (A) and ½–1 tsp (B, taken as ¾). Turmeric ⅛–¼ tsp (A, taken as 3⁄16) and ¼ tsp (B). A alone:
    // ¼ tsp fennel powder (USDA fennel seed 2 g a tsp); B alone: 1 green chilli (optional), 2 tbsp coriander leaves (USDA
    // ¼ cup = 4 g) and 2–3 tbsp heavy cream stirred in at the end (optional, taken as 2½; USDA 15 g a tbsp; cream is base,
    // not fat); each at half. Salt: 1 tsp in the cooker plus ¼ tsp and ¼ tsp more (A, 9 g) and ½ tsp (B; its "½ tsp more
    // to adjust" is not counted). Left out: garam masala (¼ tsp, A; ¾ tsp, B), B's ½–1 tbsp kasuri methi, bay leaf,
    // ginger juliennes and the lemon squeezed over at the table.
    batch: [
      ['rajma', 300], ['onion', 190], ['tomato', 332.5], ['ginger', 1.88], ['garlic', 2.63], ['green_chilli', 3],
      ['coriander_powder', 3.71], ['cumin', 2.69], ['chilli_powder', 1.24], ['fennel_seed', 0.25], ['turmeric', 0.84],
      ['coriander_leaves', 1.5], ['cream', 28.1], ['salt', 6.75],
    ],
    cook: { veg: 'veg_stirfry', dairy: 'milk_heated' },
    rf: { tomato: 'tomato_fried' },
    // The masala fat: 1½ tbsp oil (A, which it gives as 22 ml: 20.4 g; avocado oil, counted as oil with no kind) and
    // 2–3 tbsp "ghee (or oil)" (B, taken as 2½ tbsp, counted as oil: 34 g ×1.5 = 51 g). A cooks in oil and B allows it,
    // so the type is oil, sunflower (assumed), as tier 2's chana dal. Mean 35.7 g. B uses two and a half times A's fat
    // for its beans. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 35.7, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -10,
      water_g: 1146,
      how: 'Everything in the pot, plus the oil and the water, less 10% (FSANZ AUSNUT, dishes where mature legumes are the major ingredient, boiled or pressure cooked), as tier 2’s ghugni. Water: A pressure cooks the beans in 3½ cups and adds ½–1 cup with the masala (taken as ¾), 1020 g; B pressure cooks them in 1½ cups and adds them with that stock and ½–1 cup more (taken as ¾), 540 g ×1.5 = 810 g. Both soak the beans overnight and drain them: 77% of the 300 g dry weight, 231 g, for each (Pathan et al. 2023, Sci Rep, Table 1, measured for chickpeas; assumed for rajma). A 1251 g, B 1041 g; mean 1146 g.',
    },
    servings: [
      katori(212, 'beans in a thick gravy, about 1.06 g/ml: USDA canned baked beans, plain (175182), 254 g a cup, as tier 2’s ghugni'),
      { unit: 'bowl', label: '1 bowl (a quarter of the pot)', share: 1 / 4, source: 'Cook with Manali: 4 servings from 300 g of rajma' },
    ],
    estimated: 'Garam masala is not counted (USDA has no entry). The water is the recipes’ own with a published 10% loss, and A says its rajma thickens as it stands: a rajma cooked down thicker has more energy per 100 g.',
    sources: [
      { cite: 'Cook with Manali (Manali Singh), Homestyle Punjabi rajma', url: 'https://www.cookwithmanali.com/homestyle-punjabi-rajma/' },
      { cite: "Swasthi's Recipes (Indian Healthy Recipes), Rajma recipe (rajma masala)", url: 'https://www.indianhealthyrecipes.com/rajma-recipe-rajma-masala-recipe/' },
      { cite: FSANZ_LEGUME_DISH },
      { cite: PATHAN },
    ],
  },

  {
    id: 'dal-makhani',
    name: 'Dal makhani',
    aliases: [
      'dal makhni', 'daal makhani', 'dal makhanwala', 'makhani dal', 'maa di dal makhani', 'punjabi dal makhani',
      'dhaba dal makhani', 'ਦਾਲ ਮੱਖਣੀ', 'दाल मखनी', 'दाल मक्खनी', 'मखनी दाल', 'butter dal', 'buttery black lentils',
      'creamy black dal', 'black dal makhani',
    ],
    group: 'Dal, chole and rajma',
    processing: 'whole',
    refined_carbs: false,
    // Whole urad with a little rajma, soaked overnight, pressure cooked and simmered long in a butter-tomato masala, then
    // finished with cream and more butter. Per 165 g dry whole urad, Cook with Manali's batch (A, Manali Singh: ¾ cup,
    // weighed at 165 g, with ¼ cup rajma weighed at 60 g); Swasthi's Recipes (B, Indian Healthy Recipes: 200 g urad and
    // 55 g rajma, both weighed) is scaled ×0.825. Onion 115 g (A) and 65 g (B), both weighed. Ginger-garlic paste: 2 tsp
    // (A, half each) and 18 g, which B splits as 9 g grated ginger and 9 g garlic. Tomato puree: ½ cup store-bought (A,
    // USDA canned puree 250 g a cup) and 220 g (B, weighed; bottled, or fresh tomatoes pureed), counted as canned puree
    // for both. Kashmiri chilli powder ½ tsp (A) and ¾–1½ tsp (B, taken as 1⅛). Cream: ¼ cup, given as 60 ml (A,
    // unnamed, counted as heavy cream: assumed) and ¼–⅓ cup heavy cream, given as 60–80 ml (B, taken as 70 ml); USDA heavy
    // cream 238 g a cup. Cream is base, not fat. A alone: ½ tsp sugar, at half. Salt: 1 tsp in the cooker plus ½ tsp (A)
    // and 1 tsp (B). Left out: garam masala (¼ tsp, A; 1 tsp, B), B's 1 tbsp kasuri methi and whole spices (a bay leaf,
    // 2 green cardamoms, a black cardamom), the ghee poured on the smoking charcoal (about 1 tbsp in A, ¼ tsp in B: it
    // smokes off and is not eaten), and the butter or cream added in the bowl (log Butter on top on its own).
    batch: [
      ['urad_dal', 165], ['rajma', 52.69], ['onion', 84.3], ['ginger', 4.71], ['garlic', 5.11],
      ['tomato_puree_canned', 153.25], ['chilli_powder', 1.29], ['sugar', 1.05], ['cream', 58.4], ['salt', 6.98],
      ['ghee_in_dough', 16.96],
    ],
    cook: { veg: 'veg_boiled', dairy: 'milk_heated' },
    // Two fats: butter (3 tbsp, A: 2 in the masala and 1 stirred in at the end, USDA 14.2 g a tbsp, 42.6 g; 42 g
    // unsalted, B, weighed, stirred in at the end, ×0.825 = 34.65 g) and ghee (1 tbsp, A, 12.8 g; 2 tbsp, which B gives
    // as 30 ml, 25.6 g ×0.825 = 21.12 g). Butter is the larger in both, so it is the oil level: mean 38.6 g, counted as
    // salted butter (A's Amul is salted; B's is unsalted, so the sodium is a little high). The ghee, mean 16.96 g, stays in
    // the base. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'butter', g: 38.6, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -21,
      water_g: 1336.9,
      how: 'Everything in the pot, plus the butter and the water, less 21% (FSANZ AUSNUT, vegetable bake, casserole, chilli or curry, stewed: RECIPE-SPEC’s figure for a long-stewed curry; that a dal simmered 45–90 minutes after pressure cooking loses what such a curry loses is assumed; FSANZ’s legume-dish factor, −10%, is for a dish boiled or pressure cooked, not simmered this long). Neither recipe gives an end volume. Water: A pressure cooks in 3½ cups and adds 1½ cups over a 45-minute simmer, 1200 g; B pressure cooks in 4 cups (960 ml) and its method adds 1 cup and then ½–1 cup (taken as ¾) over a 90-minute simmer, 420 g (its list says 2 cups), 1380 g. Both soak the urad and rajma overnight and drain them: 77% of the dry weight (Pathan et al. 2023, Sci Rep, Table 1, measured for chickpeas, assumed for urad and rajma), 173.3 g (A) and 196.4 g (B). A 1373.3 g, B 1576.4 g ×0.825 = 1300.5 g; mean 1336.9 g.',
    },
    servings: [
      katori(210, 'a thick, creamy dal, about 1.05 g/ml (assumed, as tier 1’s adad ni dal)'),
      { unit: 'bowl', label: '1 bowl (a fifth of the pot)', share: 1 / 5, source: 'Cook with Manali: 5 servings from 165 g urad and 60 g rajma' },
    ],
    estimated: 'Garam masala and kasuri methi are not counted (USDA has no entry). The weight lost in the long simmer is FSANZ’s factor for a stewed curry, assumed for this dal: a dal makhani cooked down further has more energy per 100 g.',
    sources: [
      { cite: 'Cook with Manali (Manali Singh), Dal makhani', url: 'https://www.cookwithmanali.com/dal-makhani/' },
      { cite: "Swasthi's Recipes (Indian Healthy Recipes), Dal makhani recipe", url: 'https://www.indianhealthyrecipes.com/dal-makhani-recipe/' },
      { cite: 'FSANZ AUSNUT weight-change factors: vegetable bake, casserole, chilli or curry, baked or stewed, −21%' },
      { cite: PATHAN },
    ],
  },

  {
    id: 'maa-chole-di-dal',
    name: 'Maa chole di dal',
    aliases: [
      'maa chole ki dal', 'maah chole di dal', 'maah chole ki dal', 'maa chane di dal', 'maa chane ki dal', 'maa chana dal',
      'maa di dal', 'maah di dal', 'maa ki dal', 'langar wali dal', 'langar di dal', 'langar dal', 'gurudwara dal', 'ਲੰਗਰ ਦਾਲ', 'लंगर दाल', 'amritsari dal',
      'kaali dal', 'kali dal', 'ਮਾਂਹ ਦੀ ਦਾਲ', 'ਲੰਗਰ ਵਾਲੀ ਦਾਲ', 'माँ चने की दाल', 'माँ की दाल', 'लंगर वाली दाल', 'काली दाल',
      'urad chana dal', 'whole urad and chana dal', 'mah di dal'],
    group: 'Dal, chole and rajma',
    processing: 'whole',
    refined_carbs: false,
    // The gurdwara langar dal: whole urad and chana dal boiled soft and finished with a ghee tadka. Per ¾ cup whole urad,
    // Maayeka's batch (A, Anjana Chaturvedi; USDA raw mungo beans 207 g a cup, 155.25 g, and ½ cup chana dal, USDA raw
    // chickpeas 200 g a cup, 100 g); Chef Kunal Kapur's (B: 1 cup urad and ½ cup chana dal) is scaled ×0.75. Tomato:
    // 1½ cups chopped (A) and ½ cup (B), USDA 180 g a cup. Green chilli: 1 tsp chopped (A; USDA ½ cup chopped = 75 g) and
    // 1 + 1 (B). Ginger: 2 tsp chopped plus ½ tsp grated (A) and 1 + 1 tsp chopped (B), USDA 2 g a tsp. Turmeric ½ tsp
    // (A) and ½ + ½ tsp (B). Chilli powder 1 tsp (A) and ½ + ½ tsp plus a pinch (B, 0.4 g). Cumin seed 1 tsp in both. B
    // alone: onion 2 tbsp plus ¼ cup chopped (USDA 10 g a tbsp, 160 g a cup) and garlic 1 + 1 tsp chopped (USDA 2.8 g a
    // tsp), each at half. Salt: neither gives an amount, so 13.0 g, about 1% of the cooked weight (salt assumed). Left out:
    // A's 1½ tsp kasuri methi and ½ tsp garam masala, hing and a bay leaf, the coriander powder and coriander leaves A's
    // method names without an amount, and B's handful of coriander to garnish.
    batch: [
      ['urad_dal', 155.25], ['chana_dal', 87.5], ['tomato', 168.75], ['onion', 22.5], ['green_chilli', 4.56], ['ginger', 4],
      ['garlic', 2.1], ['turmeric', 1.88], ['chilli_powder', 1.73], ['cumin', 1.84], ['salt', 13.0],
      ['butter_unsalted', 10.65], ['ghee_in_dough', 4.8],
    ],
    cook: { veg: 'veg_stirfry' },
    rf: { tomato: 'tomato_fried' },
    // The tadka: 2½ tbsp desi ghee (A, 32 g) and 2 tbsp for the masala plus 1 tbsp heated with chilli powder and poured
    // over to serve (B, 38.4 g ×0.75 = 28.8 g; B pours it over each bowl, counted once for the pot); mean 30.4 g. Two more
    // fats stay in the base: A's 1½ tbsp unsalted butter stirred in at the end (USDA 14.2 g a tbsp, 21.3 g; the smaller of
    // A's two fats), and B's 1 tbsp ghee boiled with the dal (12.8 g ×0.75 = 9.6 g, in the base as tier 2's panchmel dal
    // does with ghee in the cooker); each only in one recipe, so at half. Heavy is ×2 (assumed: no published figure for
    // a langar or restaurant batch found).
    fat: { type: 'ghee', g: 30.4, heavy_factor: 2 },
    yield: {
      eaten_change_pct: -10,
      water_g: 930,
      how: 'Everything in the pot, plus the ghee and the water, less 10% (FSANZ AUSNUT, dishes where mature legumes are the major ingredient, boiled or pressure cooked), as tier 2’s ghugni. Water: A pressure cooks the dals in 2 cups and adds 2 cups with the masala, 960 g; B boils them in 5 cups, 1200 g ×0.75 = 900 g (its "as required" in the masala counts as none); mean 930 g. A soaks the dals 3–4 hours and B 30 minutes; the water a soak that short leaves in them is not counted (assumed: RECIPE-SPEC’s 77% is for chickpeas soaked 9 hours, and no source here gives a figure for a short soak; tier 2’s panchmel dal does the same), so the dal may be slightly denser than it is.',
    },
    servings: [
      katori(210, 'a medium-thick dal, about 1.05 g/ml (assumed, as tier 1’s adad ni dal)'),
      { unit: 'bowl', label: '1 bowl (a quarter of the pot)', share: 1 / 4, source: 'Maayeka: 4 servings from ¾ cup urad and ½ cup chana dal' },
    ],
    estimated: 'Chana dal is counted as cooked whole chickpeas (USDA has no split Bengal gram): close, with a little more fibre. The urad is whole, as USDA analysed it. Kasuri methi and garam masala are not counted, and the salt is assumed at 1% of the cooked weight.',
    sources: [
      { cite: 'Maayeka (Anjana Chaturvedi), Punjabi style langar wali daal (maa choley ki daal)', url: 'https://maayeka.com/2014/07/maa-choley-ki-daal-langar-wali-daal' },
      { cite: 'Chef Kunal Kapur, Langar wali dal', url: 'https://www.chefkunalkapur.com/recipe/langarwali-dal/' },
      { cite: FSANZ_LEGUME_DISH },
    ],
  },
];
