// Tier 4, everything else: South Indian tiffin, the dosas. Read by scripts/build-indian-dishes.mjs (check with
// --only scripts/indian-food/tier4/dosa.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 4.5 g a teaspoon and 13.6 g a tablespoon; ghee 4.3 g and 12.8 g; butter 4.7 g a teaspoon; salt 6 g a
// teaspoon; turmeric 3.0 g, chilli powder 1.8 g, cumin 2.1 g, mustard seed 2.0 g and fenugreek seed 3.7 g a teaspoon;
// yogurt 245 g a cup, 15.3 g a tablespoon; a garlic clove 3 g; an Indian green chilli about 4 g; a medium potato
// 125 g; cups of 240 ml). Other USDA measures used: raw long-grain rice and parboiled rice 185 g a cup; raw mungo
// beans (urad) 207 g a cup; raw chickpeas (chana dal) 12.5 g a tablespoon; raw pigeon peas (toor dal) 205 g a cup;
// semolina 167 g, rice flour 158 g and all-purpose flour 125 g a cup; chopped onion 160 g a cup, 10 g a tbsp, sliced
// onion 115 g a cup, a medium onion 110 g; ginger 2 g a tsp; chopped green chilli 75 g per ½ cup (3.1 g a tsp);
// coriander leaves 4 g per ¼ cup (1 g a tbsp); black pepper 2.3 g a tsp ground; a sun-dried red chilli 0.5 g.
// Ginger "1 inch" is 6 g, as tier 1 does (assumed). Poha is weighed as the recipes weigh it (Veg Recipes of India:
// thick poha 35 g per ¼ cup; Indian Healthy Recipes: 15 g per 2 tbsp). Curry leaves and hing are left out (under 1 g a
// batch, no USDA entry). "Oil" with no kind is refined sunflower oil (RECIPE-SPEC, tier 4; assumed).
//
// Batter: rice (`rice`; idli rice is `parboiled_rice`), urad dal as USDA's raw whole mungo beans (`urad_raw`: USDA has
// no split urad, so whole urad stands in, a little more fibre), chana dal and toor dal ground raw (`chickpeas_raw`,
// `tuvar_raw`), poha and fenugreek seed. Soaked grains bring water into the batter: soaked dal takes up 77% of its dry
// weight (Pathan et al. 2023, Sci Rep, doi:10.1038/s41598-023-33802-y, Table 1, untreated chickpeas, 9 h; urad and
// toor assumed alike) and soaked rice and poha a quarter (assumed, as tier 1's idada). That water only enters
// `water_g`, the check that the yield isn't more than what went in.
//
// Moisture: Venkateshmurthy and Raghavarao 2015 (CFTRI, Mysuru) baked dosas from a fermented rice and urad batter
// (4:1 with water 5) on a hot plate and measured the batter at 65% water and the baked dosa at 35%, each dosa from
// 100 g (100 ml) of batter with 8–10 g of oil sprayed on. That is the one measurement of a cooked rice-urad dosa
// found, so the crisp dosas here are 35% water as eaten (`moisture_pct`). USDA FNDDS 2021–2023's "Dosa, plain"
// (55702100) is 51.8% water, but that is calculated from a recipe whose batter is about that wet already: it models
// almost no loss on the tawa, so it isn't used. Rava dosa and neer dosa were never analysed; their moisture is
// assumed in each spec.
//
// The tawa fat is the cooking fat (the oil level): the recipes give it per dosa in their steps, so the batch carries
// the per-dosa amount times the recipe's own dosa count, each range at its middle.
//
// Masala dosa and Mysore masala dosa are built whole, as the plain dosa's batch (the same batter, a ¼-cup ladle a
// dosa) plus the potato masala, and for Mysore the red chutney, for the same 15.68 dosas. The tawa fat is larger than
// the masala's oil, so it is the oil level and the masala's and chutney's oil sit in the base (`oil_in_base_sunflower`,
// the two-fats rule). Their cooked weight is the dosa at 35% water plus the filling's cooked weight (`base_g`).
// Potatoes count at their peeled weight; peeled raw and boiled they keep it (Bognár 2002, potato without peel boiled,
// 1.00), boiled in the skin and peeled they are 0.80 of the raw weight (Bognár 2002, potato with peel boiled, edible
// part). A potato weighed whole loses USDA's skin share, 38 g from a 213 g medium (SR Legacy 170032, 170028), as tier
// 2 does.

const BATTER_SOAK = 'Pathan et al., Scientific Reports 2023, doi:10.1038/s41598-023-33802-y (untreated chickpeas gain 75.65–77.75% in a 9 h soak, Table 1)';
const CFTRI = {
  cite: 'Venkateshmurthy K, Raghavarao KSMS. Analysis of modes of heat transfer in baking Indian rice pan cake (dosa), a breakfast food. J Food Sci Technol 2015;52(8):5357–5363, doi:10.1007/s13197-010-0204-0 (batter 65% and baked dosa 35% water; 100 ml batter and 8–10 g oil a dosa)',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4519496/',
};
const BOGNAR = 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03)';
const FSANZ_ONION = 'FSANZ AUSNUT weight-change factors: onion (cooked transparent), leek and garlic, −13%';
const PLAIN_DOSA_RECIPES = [
  { cite: "Indian Healthy Recipes (Swasthi's Recipes), Authentic dosa recipe with dosa batter (the dosa: batter and tawa oil)", url: 'https://www.indianhealthyrecipes.com/dosa-recipe-dosa-batter/' },
  { cite: 'Veg Recipes of India, Crispy dosa recipe (plain dosa) (the dosa: batter and tawa oil)', url: 'https://www.vegrecipesofindia.com/dosa-recipe-dosa-batter-recipe/' },
];
// The plain dosa's batch, shared by the masala dosas (see plain-dosa for which recipe gave what). Its batter weighs
// 940.7 g (the raw parts plus 497 g of water) and makes 15.68 dosas at ¼ cup (60 g) each; at 35% water with 69.5 g of
// tawa oil its cooked weight without the oil is 645.6 g (the build's moisture_pct yield for plain-dosa).
const DOSA_BATTER = [
  ['rice', 236.25], ['parboiled_rice', 78.75], ['urad_raw', 89.4], ['chickpeas_raw', 12.5], ['poha', 21.3],
  ['fenugreek_seed', 1.6], ['salt', 3.9],
];
const DOSA_WATER = 497;
// The potato masala for those 15.68 dosas (see masala-dosa).
const POTATO_MASALA = [
  ['potato', 159.0, 'potato_boiled'], ['potato', 159.0, 'potato_boiled_skin'], ['onion', 118.5], ['ginger', 1.83],
  ['green_chilli', 4.74], ['urad_raw', 1.67], ['chickpeas_raw', 8.24], ['mustard_seed', 0.82], ['cumin', 0.41],
  ['turmeric', 0.69], ['coriander_leaves', 2.36], ['cashews', 9.12], ['sugar', 0.83], ['salt', 2.9],
  ['oil_in_base_sunflower', 19.68],
];
const MASALA_WATER = 78.1;
const MASALA_COOKED = 474.4;
const MASALA_RECIPES = [
  { cite: "Indian Healthy Recipes (Swasthi's Recipes), Masala dosa recipe (restaurant style) (the potato masala)", url: 'https://www.indianhealthyrecipes.com/masala-dosa-recipe/' },
  { cite: 'Veg Recipes of India, Masala dosa recipe (the potato masala)', url: 'https://www.vegrecipesofindia.com/masala-dosa-recipe-how-to-make-masala-dosa-recipe/' },
];
const DOSA_SERVINGS = (what) => [
  { unit: 'dosa', label: `1 ${what}`, share: 60 / 940.7, source: 'The plain dosa recipes: a ladle of ¼ cup (60 ml) batter a dosa, at 1.0 g/ml (CFTRI: 100 ml of batter weighs 0.1 kg), with its share of the filling; the batch is 940.7 g of batter' },
  { unit: 'dosa', label: `1 large ${what} (canteen)`, share: 100 / 940.7, source: 'CFTRI canteen dosa machine: 100 g batter a dosa, 20–23 cm across, with its share of the filling; the batch is 940.7 g of batter' },
];

export const DISHES = [
  {
    id: 'plain-dosa',
    name: 'Plain dosa',
    aliases: [
      'dosa', 'dosai', 'thosai', 'dose', 'sada dosa', 'saada dosa', 'sada dose', 'plain dose', 'plain dosai', 'paper dosa',
      'paper dosai', 'paper roast', 'plain dosa with oil', 'தோசை', 'ದೋಸೆ', 'దోశ', 'ദോശ', 'डोसा', 'सादा डोसा', 'प्लेन डोसा',
      'पेपर डोसा', 'rice dosa', 'crispy dosa', 'kal dosa', 'butter dosa'],
    group: 'South Indian tiffin',
    processing: 'processed',
    refined_carbs: true, // most of the carbohydrate is white rice
    // Per 315 g rice, Indian Healthy Recipes' batch (A: raw rice 315 g, urad dal 100 g, chana dal 25 g, poha 15 g and
    // fenugreek 2.5 g, all weighed; ½ tsp salt). Veg Recipes of India (B) uses 100 g idli rice and 100 g regular rice
    // (200 g), so B is scaled ×1.575: urad dal 50 g (78.75 g scaled), 2 tbsp thick poha (17.5 g by its own ¼ cup = 35 g,
    // 27.6 g scaled), ⅛ tsp fenugreek (0.46 g, 0.73 g scaled) and ½ tsp salt (4.7 g scaled). Chana dal is in A only, at
    // half. Each ingredient is the mean.
    batch: DOSA_BATTER, // rice 236.25, parboiled rice 78.75, urad 89.4, chana dal 12.5, poha 21.3, fenugreek 1.6, salt 3.9
    cook: { grain: 'flour_baked', legume: 'legume_fried' },
    // Tawa oil, per dosa in the steps: 1 tsp over each dosa (A, 12 dosas: 54 g) and ¼–½ tsp on the pan plus ¼–½ tsp
    // over the dosa (B, the middle ¾ tsp, 3.4 g, for 16 dosas: 54 g, 85.1 g scaled); the mean, 69.5 g. Both allow oil,
    // ghee or butter; oil with no kind is sunflower. Heavy is the CFTRI canteen machine's oil: 8–10 g (the middle, 9 g)
    // a dosa from 100 g of batter at 65% water, so 9 g per 35 g of batter dry matter, 0.257 g a gram; this batch's
    // batter holds 395 g of dry matter, so 101.5 g. This home batter is thicker than CFTRI's (42% solids, not 35%), so
    // a 100 g canteen-size dosa of it carries 10.8 g at heavy, a little above the 8–10 g measured.
    fat: { type: 'sunflower_oil', g: 69.5, heavy_g: 101.5 },
    yield: {
      water_g: DOSA_WATER,
      moisture_pct: 35,
      how: 'A crisp dosa as eaten is 35% water: the baked rice-urad dosa measured by Venkateshmurthy and Raghavarao 2015 (CFTRI). Water in: grinding water 1¼–1½ cups (A, the middle 330 g) plus the ¼ cup the poha soaks in (60 g, taken as going in with it; assumed), and ¾ cup (B, 180 g); plus what the soaked grains take up, 77% of the dals (Pathan et al. 2023) and a quarter of the rice and poha (assumed). A 565 g, B 273 g ×1.575 = 430 g; mean 497 g. The batter is about 58% water, so the dosa loses water on the tawa, as the CFTRI dosa did (65% to 35%).',
    },
    servings: [
      { unit: 'dosa', label: '1 dosa', share: 60 / 940.7, source: 'Both recipes: a ladle of ¼ cup (60 ml) batter a dosa, at 1.0 g/ml (CFTRI: 100 ml of batter weighs 0.1 kg); the batch is 940.7 g of batter' },
      { unit: 'dosa', label: '1 large dosa (canteen)', share: 100 / 940.7, source: 'CFTRI canteen dosa machine: 100 g batter a dosa, 20–23 cm across; the batch is 940.7 g of batter' },
    ],
    estimated: 'The moisture (35%) is one laboratory measurement of a machine-baked dosa: a softer home dosa holds more water and so fewer calories per 100 g, a paper-thin one holds less. Split urad dal is counted as whole urad (USDA has no split urad).',
    sources: [
      { cite: "Indian Healthy Recipes (Swasthi's Recipes), Authentic dosa recipe with dosa batter", url: 'https://www.indianhealthyrecipes.com/dosa-recipe-dosa-batter/' },
      { cite: 'Veg Recipes of India, Crispy dosa recipe (plain dosa)', url: 'https://www.vegrecipesofindia.com/dosa-recipe-dosa-batter-recipe/' },
      CFTRI,
      { cite: BATTER_SOAK },
      { cite: 'Veg Recipes of India, Masala dosa: thick poha ¼ cup = 35 g (the poha weight)', url: 'https://www.vegrecipesofindia.com/masala-dosa-recipe-how-to-make-masala-dosa-recipe/' },
    ],
  },

  {
    id: 'masala-dosa',
    name: 'Masala dosa',
    aliases: [
      'masale dose', 'masala dose', 'masala dosai', 'masal dosai', 'masal dosa', 'potato masala dosa', 'aloo masala dosa',
      'aloo dosa', 'masala dosa with potato', 'ಮಸಾಲೆ ದೋಸೆ', 'மசாலா தோசை', 'మసాలా దోశ', 'मसाला डोसा', 'मसाला दोसा',
    ],
    group: 'South Indian tiffin',
    processing: 'processed',
    refined_carbs: true, // most of the carbohydrate is white rice
    // The plain dosa's batch (15.68 dosas of ¼ cup batter; its two recipes and tawa oil, see plain-dosa) plus the
    // potato masala from two masala dosa recipes. Each recipe's masala is set against its own batter's rice: Indian
    // Healthy Recipes (A) cooks 500 g of potatoes, weighed as 3 medium and peeled raw (410.8 g peeled), for 2 cups
    // (370 g) of rice, 1.11 g a gram; Veg Recipes of India (B) cooks 300 g, which it gives as 2 cups boiled and chopped
    // (USDA boiled potato 156 g a cup), so the boiled, peeled weight, for 330 g idli rice, 0.91 g a gram. The mean,
    // 1.01 g a gram, puts 318.05 g of potato with the 315 g of batter rice: about 20 g a dosa, the 2 tbsp of filling
    // Hebbar's Kitchen and Subbu's Kitchen spread on a dosa. The rest of the masala is the two recipes averaged per A's
    // 410.8 g of peeled potato (B ×1.369), then ×0.774 for the batch: onion ¾–1 cup sliced (A, the middle, 100.6 g) and
    // 150 g (B, weighed; 205.4 g scaled); ginger 1 tsp (A, 2 g; B 2.7 g scaled); green chilli 2 (A, 8 g) and 1 tsp
    // chopped (B, 4.2 g scaled); turmeric ¼ tsp in both (B 1.03 g scaled); mustard ¼–½ tsp (A, 0.75 g) and ½ tsp (B,
    // 1.37 g); coriander leaves 2 tbsp (A) and 3 tbsp (B, 4.1 g scaled); chana dal for the tempering 1 tsp (A, 4.2 g)
    // and 1 tbsp (B, 17.1 g scaled), ground raw like the batter's (`chickpeas_raw`); A alone: cumin ½ tsp and urad dal
    // 1 tsp (4.3 g), at half; B alone: cashews 2 tbsp (USDA 8.6 g a tbsp, 23.6 g scaled) and sugar ¼–½ tsp, at half.
    // Salt: A ½–¾ tsp (the middle, 3.75 g); B says "as required", so A's. Curry leaves and hing are left out.
    batch: [
      ...DOSA_BATTER,
      ...POTATO_MASALA,
    ],
    cook: { grain: 'flour_baked', legume: 'legume_fried', veg: 'veg_stirfry' },
    // Two fats. The tawa oil is the plain dosa's, 69.5 g for the 15.68 dosas (4.4 g a dosa), and it is the oil level;
    // heavy is the CFTRI canteen machine's 9 g a dosa of 100 g batter, 101.5 g (see plain-dosa). The masala's oil, 1
    // tbsp (A, 13.6 g) and 2 tbsp (B, 37.2 g scaled) per 410.8 g of potato, mean 25.4 g, is 19.7 g in the batch (1.3 g
    // a dosa), the smaller fat, so it is in the base (`oil_in_base_sunflower`). Neither recipe names the oil, so
    // sunflower. (A's own tawa fat is ½ tsp of oil a dosa and B's is unmeasured, so the plain dosa recipes' measured
    // tawa oil is used.)
    fat: { type: 'sunflower_oil', g: 69.5, heavy_g: 101.5 },
    yield: {
      base_g: 1120.0,
      water_g: DOSA_WATER + MASALA_WATER,
      how: 'The dosa at 35% water (CFTRI), 645.6 g without its tawa oil, as plain-dosa; plus the masala, 474.4 g: the peeled potatoes keep their weight (Bognár 2002: peeled potato boiled 1.00; B’s weight is already boiled and peeled), the onion keeps 87% (FSANZ AUSNUT, onion cooked transparent, −13%), everything else, its oil included, keeps its weight. The simmering water, 2–3 tbsp (A) and ½ cup (B), 78.1 g in the batch, is taken to cook off, since both cook the masala until no water is left (assumed). Water in: the batter’s 497 g plus that 78.1 g.',
    },
    servings: DOSA_SERVINGS('masala dosa'),
    estimated: 'The dosa’s moisture (35%) is one laboratory measurement of a machine-baked dosa. How much masala goes in a dosa is set from the two recipes’ masala per gram of batter rice; the simmering water is assumed to cook off.',
    sources: [
      ...PLAIN_DOSA_RECIPES,
      ...MASALA_RECIPES,
      CFTRI,
      { cite: BATTER_SOAK },
      { cite: `${BOGNAR}: potato without peel, boiled, 1.00; potato with peel, boiled, edible part 0.80` },
      { cite: FSANZ_ONION },
      { cite: "Hebbar's Kitchen, Masala dosa: 2 tbsp of aloo masala a dosa (the filling check)", url: 'https://hebbarskitchen.com/masala-dosa-recipe-crispy-masale-dose/' },
      { cite: "Subbu's Kitchen, Mysore masala dosa: 2 tbsp of potato filling a dosa (the filling check)", url: 'https://www.subbuskitchen.com/mysore-masala-dosa-recipe/' },
      { cite: 'USDA SR Legacy 170032 and 170028: potato skin 38 g of a 213 g medium potato (peeling share)' },
    ],
  },

  {
    id: 'mysore-masala-dosa',
    name: 'Mysore masala dosa',
    aliases: [
      'mysore masale dose', 'mysore masala dose', 'mysore masala dosai', 'mysore dosa', 'mysore dose', 'mysore masal dosa',
      'red chutney masala dosa', 'ಮೈಸೂರು ಮಸಾಲೆ ದೋಸೆ', 'மைசூர் மசாலா தோசை', 'मैसूर मसाला डोसा', 'मैसूर डोसा',
    ],
    group: 'South Indian tiffin',
    processing: 'processed',
    refined_carbs: true, // most of the carbohydrate is white rice
    // The masala dosa's batch (the plain dosa's batter and the potato masala for 15.68 dosas, see masala-dosa) plus the
    // red chutney spread inside, from two Mysore masala dosa recipes. The chutney, per 2 tbsp of chana dal in both
    // (25 g, ground like the batter's, `chickpeas_raw`; B's is roasted gram), so neither is scaled: garlic 3 cloves (A,
    // Hebbar's Kitchen) and 4–5 (B, Veg Recipes of India, the middle 4.5), each 3 g; dried red chillies 3 (A) and 2–4
    // (B, the middle 3), each USDA's 0.5 g (A's are Kashmiri, bigger; assumed); onion ½ (A, 55 g) and ¼ cup chopped (B,
    // 40 g); A alone: ginger 1 inch (6 g), turmeric ¼ tsp and 2 tsp oil (9 g, in the base: `oil_in_base_sunflower`),
    // each at half; B alone: 1 tsp seedless tamarind (USDA pulp 120 g a cup, 2.5 g) and 2 tbsp desiccated coconut
    // (USDA shredded 93 g a cup, 11.6 g), at half. Salt: ½ tsp (A); B "as required", so A's. Water to blend: ¼ cup (A)
    // and 3 tbsp (B), mean 52.5 g, stays in the chutney. That makes 155.7 g. On a dosa: 1 tbsp (A) and 1–2 tsp (B, the
    // middle 1.5 tsp), mean ¾ tbsp, about 11.25 g at 15 g a tbsp (USDA hummus, the closest analysed thick paste;
    // assumed), so 176.4 g for the batch, ×1.133.
    batch: [
      ...DOSA_BATTER,
      ...POTATO_MASALA,
      ['chickpeas_raw', 28.32], ['garlic', 12.75], ['red_chilli_dried', 1.7], ['onion', 53.81], ['ginger', 3.4],
      ['turmeric', 0.42], ['tamarind', 1.42], ['coconut_dry', 6.59], ['salt', 3.4], ['oil_in_base_sunflower', 5.1],
    ],
    cook: { grain: 'flour_baked', legume: 'legume_fried', veg: 'veg_stirfry' },
    // Tawa fat, per dosa in the steps: 1 tsp of butter (A, 4.7 g) and 1–2 tsp of oil spread on the pan (B, the middle
    // 1.5 tsp, 6.75 g; its few drops on top unmeasured); the mean, 5.7 g a dosa, 89.8 g for the 15.68 dosas. A names
    // butter and B only oil, so butter, the named fat (counted as salted butter, USDA 173410). It is larger than the
    // masala's and chutney's oil (19.7 g and 5.1 g, in the base). Heavy is ×2 (assumed: the CFTRI canteen figure,
    // 101.5 g, is barely above this normal).
    fat: { type: 'butter', g: 89.8, heavy_factor: 2 },
    yield: {
      base_g: 1307.3,
      water_g: DOSA_WATER + MASALA_WATER + 59.5,
      how: 'The dosa at 35% water (CFTRI) with 89.8 g of tawa butter, 656.5 g without the butter (dry matter 395.3 g plus the butter, over 0.65, less the butter, as the build’s moisture_pct yield does); plus the potato masala, 474.4 g (see masala-dosa); plus the red chutney, 176.4 g, a raw ground paste that keeps its weight (A sautés its onion briefly; assumed). Water in: the batter’s 497 g, the masala’s 78.1 g and the chutney’s 59.5 g.',
    },
    servings: DOSA_SERVINGS('Mysore masala dosa'),
    estimated: 'The dosa’s moisture (35%) is one laboratory measurement of a machine-baked dosa. The chutney on each dosa is taken by spoon at the density of hummus (assumed), and Kashmiri chillies are counted at USDA’s small dried chilli.',
    sources: [
      { cite: "Hebbar's Kitchen, Mysore masala dosa (the red chutney and tawa butter)", url: 'https://hebbarskitchen.com/mysore-masala-dosa-recipe-mysore-dosa/' },
      { cite: 'Veg Recipes of India, Mysore masala dosa with red chutney (the red chutney and tawa oil)', url: 'https://www.vegrecipesofindia.com/mysore-masala-dosa/' },
      ...PLAIN_DOSA_RECIPES,
      ...MASALA_RECIPES,
      CFTRI,
      { cite: BATTER_SOAK },
      { cite: `${BOGNAR}: potato without peel, boiled, 1.00; potato with peel, boiled, edible part 0.80` },
      { cite: FSANZ_ONION },
      { cite: 'USDA SR Legacy 174289 Hummus, commercial: 1 tbsp = 15 g (the chutney by the spoon)' },
    ],
  },

  {
    id: 'ghee-roast-dosa',
    name: 'Ghee roast dosa',
    aliases: [
      'ghee roast dosai', 'ghee roast dose', 'ghee dosa', 'ghee dosai', 'nei roast', 'nei roast dosai', 'ney roast',
      'ney roast dosa', 'tuppa dose', 'tuppa dosa', 'ghee roast paper dosa', 'ತುಪ್ಪ ದೋಸೆ', 'நெய் ரோஸ்ட்', 'நெய் தோசை',
      'घी रोस्ट डोसा', 'घी डोसा',
    ],
    group: 'South Indian tiffin',
    processing: 'processed',
    refined_carbs: true, // most of the carbohydrate is white rice
    // Per 330 g idli rice, Veg Recipes of India's batch (A: 330 g parboiled rice, 125 g urad dal and 35 g thick poha,
    // weighed; 1 tbsp chana dal, 12.5 g; 20 fenugreek seeds, taken as a pinch, 0.4 g, assumed; ½ tsp salt). Hebbar's
    // Kitchen (B) uses 3 cups sona masuri rice (USDA 185 g a cup, 555 g), so B is scaled ×0.5946: urad dal 1 cup (207 g,
    // 123.1 g scaled), 2 cups puffed rice, washed and squeezed (USDA puffed rice 14 g per ¾ cup, 37.3 g dry, 22.2 g
    // scaled), ½ tsp fenugreek (1.85 g, 1.1 g scaled) and 1½ tsp salt (9 g, 5.35 g scaled). Chana dal and poha (A) and
    // puffed rice (B) are each in one recipe, at half. Each ingredient is the mean.
    batch: [
      ['parboiled_rice', 165], ['rice', 165], ['urad_raw', 124.04], ['chickpeas_raw', 6.25], ['poha', 17.5],
      ['puffed_rice', 11.1], ['fenugreek_seed', 0.75], ['salt', 4.18],
    ],
    cook: { grain: 'flour_baked', legume: 'legume_fried' },
    // Ghee on the tawa, per dosa in the steps: ¼–½ tsp on the pan and ½–1 tsp over the dosa (A, the middle 1⅛ tsp,
    // 4.84 g), for the 20 dosas this batter makes on A's own masala dosa page (96.8 g), and 2 tsp over each of 30
    // dosas (B, 258 g, 153.4 g scaled); the mean, 125.1 g. Heavy is ×2 (assumed: no restaurant figure for ghee roast).
    fat: { type: 'ghee', g: 125.1, heavy_factor: 2 },
    yield: {
      water_g: 557.1,
      moisture_pct: 35,
      how: 'A crisp dosa is 35% water, the baked rice-urad dosa measured by Venkateshmurthy and Raghavarao 2015 (CFTRI); ghee roast is roasted at least as crisp, so it is taken at the same (assumed). Water in: A grinds with 1 cup and ½ cup (360 g), and its soaked grains take up 77% of the dals’ weight (Pathan et al. 2023) and a quarter of the rice and poha’s (assumed), 557.1 g in all; B leaves its grinding water to the cook, so A’s is used.',
    },
    servings: [
      { unit: 'dosa', label: '1 ghee roast dosa', share: 1 / 18.92, source: 'Veg Recipes of India: 20 dosas from 330 g rice (its masala dosa page, the same batter); Hebbar’s Kitchen: 30 from 555 g, 17.84 per 330 g; the mean, 18.92' },
    ],
    estimated: 'The moisture is the one laboratory figure for a crisp rice-urad dosa (35%), taken for ghee roast too: a crisper dosa holds less water. Split urad dal is counted as whole urad (USDA has no split urad).',
    sources: [
      { cite: 'Veg Recipes of India, Ghee roast dosa', url: 'https://www.vegrecipesofindia.com/ghee-roast-dosa-recipe/' },
      { cite: "Hebbar's Kitchen, Ghee roast dosa (dosa ghee roast)", url: 'https://hebbarskitchen.com/ghee-roast-dosa-recipe-dosa-ghee-roast/' },
      { cite: 'Veg Recipes of India, Masala dosa: the same batter makes 20 dosas (the dosa count)', url: 'https://www.vegrecipesofindia.com/masala-dosa-recipe-how-to-make-masala-dosa-recipe/' },
      CFTRI,
      { cite: BATTER_SOAK },
    ],
  },

  {
    id: 'rava-dosa',
    name: 'Rava dosa',
    aliases: [
      'rava dose', 'rave dose', 'rava dosai', 'rawa dosa', 'rava dosa instant', 'instant rava dosa',
      'sooji dosa', 'suji dosa', 'suji ka dosa', 'sooji ka dosa', 'semolina dosa', 'crispy rava dosa', 'ರವೆ ದೋಸೆ',
      'ரவா தோசை', 'రవ్వ దోశ', 'रवा डोसा', 'सूजी डोसा', 'सूजी का डोसा',
    ],
    group: 'South Indian tiffin',
    processing: 'processed',
    refined_carbs: true, // semolina, rice flour and maida
    // Both recipes use ½ cup rava (USDA semolina 83.5 g), ½ cup rice flour (79 g) and ¼ cup maida (31.25 g), so neither
    // is scaled. Onion ⅓ cup chopped (A, Veg Recipes of India, 53.3 g) and 2–3 tbsp (B, Indian Healthy Recipes, the
    // middle, 25 g); green chilli ½–1 tsp chopped (A, the middle, 2.3 g) and 1 (B, 4 g); ginger ½ tsp (A) and 1 tsp (B);
    // coriander leaves 1–2 tbsp (A, the middle) and 2 tbsp (B); crushed black pepper ½ tsp (A) and ¼–½ tsp (B, the
    // middle), at USDA's whole pepper 2.9 g a tsp; cumin ½ tsp in both. Salt: B's ½ tsp (A says "as required"). B alone:
    // 1 tbsp yogurt, at half. Curry leaves are left out.
    batch: [
      ['semolina', 83.5], ['rice_flour', 79], ['maida', 31.25], ['onion', 39.17], ['green_chilli', 3.16], ['ginger', 1.5],
      ['coriander_leaves', 1.75], ['black_pepper', 1.27], ['cumin', 1.05], ['yogurt', 7.65], ['salt', 3],
    ],
    cook: { bread: 'flour_baked', flour: 'flour_baked', veg: 'veg_baked', dairy: 'milk_heated' },
    // Tawa oil: ½–1 tsp over each of 10 dosas (A, the middle, 33.75 g; its smear on the pan is unmeasured) and 2–3
    // tbsp for the batch (B, the middle, 34 g); the mean, 33.9 g. Both allow oil, ghee or butter: oil with no kind is
    // sunflower. Heavy is ×2 (assumed: no restaurant figure found).
    fat: { type: 'sunflower_oil', g: 33.9, heavy_factor: 2 },
    yield: {
      water_g: 585,
      moisture_pct: 35,
      how: 'Rava dosa was never analysed. It is taken to be 35% water like the crisp rice-urad dosa CFTRI measured (Venkateshmurthy and Raghavarao 2015), since it is cooked on the tawa until crisp and golden the same way (assumed). Water in: 2.25–2.5 cups (A, the middle, 570 g) and 2½ cups (B, 600 g), mean 585 g; the batter is about 75% water, so almost all of it cooks off.',
    },
    servings: [
      { unit: 'dosa', label: '1 rava dosa', share: 1 / 9.5, source: 'Veg Recipes of India: 10 dosas; Indian Healthy Recipes: 8 to 10 (the middle, 9); the mean, 9.5 from the batch' },
    ],
    estimated: 'The moisture (35%) is assumed from a rice-urad dosa: no analysis of rava dosa was found. A lacier, crisper rava dosa holds less water and more calories per 100 g.',
    sources: [
      { cite: 'Veg Recipes of India, Rava dosa recipe (quick and crispy)', url: 'https://www.vegrecipesofindia.com/rava-dosa-crisp-rava-dosa/' },
      { cite: "Indian Healthy Recipes (Swasthi's Recipes), Rava dosa recipe", url: 'https://www.indianhealthyrecipes.com/rava-dosa/' },
      CFTRI,
    ],
  },

  {
    id: 'neer-dosa',
    name: 'Neer dosa',
    aliases: [
      'neer dose', 'neer dosai', 'nir dosa', 'neer dosey', 'water dosa', 'mangalorean neer dosa', 'mangalore neer dosa',
      'mangalorean rice crepe', 'ನೀರ್ ದೋಸೆ', 'नीर डोसा',
    ],
    group: 'South Indian tiffin',
    processing: 'processed',
    refined_carbs: true, // white rice
    // Per 200 g raw rice, Veg Recipes of India's batch (A, weighed). Indian Healthy Recipes (B) uses 1 cup (USDA raw
    // rice 185 g), so B is scaled ×1.081. Salt: B's ⅓ tsp (2 g, 2.16 g scaled; A says "as required"). Neither adds
    // coconut (Hebbar's Kitchen grinds in ½ cup, but gives no oil amount, so it is not one of the two).
    batch: [['rice', 200], ['salt', 2.16]],
    cook: { grain: 'flour_boiled' },
    // Tawa oil: A drizzles ½ tsp on the pan and makes the rest the same way (its list gives no amount), read here as
    // ½ tsp for each of 18 dosas, 40.5 g; B lists 1 tsp to grease the pan for the batch, the excess wiped off, so at
    // most 4.5 g (4.86 g scaled). The two differ eightfold; the mean, 22.7 g. Neither names the oil, so sunflower.
    // Heavy is ×2 (assumed).
    fat: { type: 'sunflower_oil', g: 22.7, heavy_factor: 2 },
    yield: {
      water_g: 505.8,
      moisture_pct: 51.8,
      how: 'Neer dosa was never analysed. It is cooked covered until it sets, soft and not browned, so it keeps far more water than a crisp dosa (CFTRI 35%). It is taken at 51.8% (assumed): USDA FNDDS 2021–2023’s calculated moisture for its "Dosa, plain" (55702100), a dosa that loses little water on the tawa. Water in: ¼–⅓ cup to grind and 1½–2 cups to thin (A, the middles, 70 g and 420 g) plus a quarter of the rice’s weight taken up in soaking (assumed), 540 g; 1½–1¾ cups (B, the middle, 390 g, plus soak water, 471.6 g scaled); mean 505.8 g. The batter is about 74% water.',
    },
    servings: [
      { unit: 'dosa', label: '1 neer dosa', share: 1 / 17.11, source: 'Veg Recipes of India: 18 dosas from 200 g rice; Indian Healthy Recipes: 15 from 185 g, 16.22 per 200 g; the mean, 17.11' },
    ],
    estimated: 'The moisture (51.8%) is assumed: no analysis of neer dosa was found, and it is taken from USDA’s calculated value for a soft dosa. A wetter neer dosa would have fewer calories per 100 g, though each dosa’s calories stay the same.',
    sources: [
      { cite: 'Veg Recipes of India, Neer dosa (Mangalorean rice crepes)', url: 'https://www.vegrecipesofindia.com/neer-dosa-recipe/' },
      { cite: "Indian Healthy Recipes (Swasthi's Recipes), Neer dosa recipe (Mangalorean rice crepes)", url: 'https://www.indianhealthyrecipes.com/neer-dosa-recipe/' },
      { cite: 'USDA FNDDS 2021–2023, food 55702100 Dosa, plain: water 51.8 g per 100 g (FDC 2708347)', url: 'https://fdc.nal.usda.gov/food-details/2708347/nutrients' },
    ],
  },
];
