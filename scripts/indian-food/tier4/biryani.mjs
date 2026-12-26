// Tier 4, everything else: biryani and pulao (chicken, mutton, veg and egg biryani, Kashmiri pulao). Read by
// scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier4/biryani.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g a tablespoon and 4.5 g a teaspoon; ghee 12.8 g and 4.3 g; salt 6 g a teaspoon; turmeric 3.0 g,
// chilli powder 1.8 g, coriander powder 1.8 g, cumin 2.1 g and cardamom 2.0 g a teaspoon; yogurt 245 g and milk
// 244 g a cup; onion 110 g medium, 150 g large; an Indian green chilli about 4 g; a pinch of saffron 0.044 g; cups of
// 240 ml unless the recipe states its own). Other USDA measures, each named where used: a level cup of raw long-grain
// rice 185 g (SR Legacy 169756) unless the recipe's site weighs its own; milk 15 g a tbsp; lemon juice 244 g a cup
// (15.25 g a tbsp); ginger 2 g and garlic 2.8 g a tsp; coriander leaves 4 g per ¼ cup; spearmint 11.4 g per 2 tbsp;
// cashews 8.6 g a tbsp (SR Legacy 170571); almonds 143 g a cup whole, 92 g sliced; raisins 145 g a cup, not packed;
// pomegranate arils 87 g per ½ cup; chopped apple 125 g a cup; fennel seed 2 g a tsp; saffron 0.7 g a tsp. Kosher salt
// is weighed by the label of Morton coarse kosher salt (USDA branded FDC 2013041: ¼ tsp = 1.2 g). Ginger-garlic paste
// is split half ginger and half garlic by volume, and ginger "1 inch" is 6 g (both assumed, as tiers 1 and 2 do). Caraway
// (shahi jeera) eaten in the dish counts as cumin seed (assumed). Spices measured by the spoon count; whole spices
// counted by the piece (bay leaf, cardamom pods, cloves, cinnamon, star anise, mace, black stone flower, peppercorns)
// are left out, even when a recipe grinds them into its own masala: USDA weighs none of them by the piece, and most are
// lifted out or not eaten. Ready-made biryani or garam masala (no USDA entry) and kewra water and rose essence (no USDA
// entry, a teaspoon or less) are left out too; each dish's notes name what. "Oil" with no kind is refined sunflower oil
// (tier 4; assumed), and "oil or ghee" is taken as the first one named (assumed).
//
// Rice is the `rice` key (USDA's raw white long-grain rice, which basmati is counted as), weighed raw, with its cooked
// weight from Bognár 2002's rice factors. Rice cooked in a measured pot of water it takes up (Kashmiri pulao, fried in
// the ghee first, class rice_sauteed_simmered; egg biryani, class rice_water_used) is stewed rice, 2.94. Chicken, mutton
// and veg biryani boil the rice in a large pot of salted water, drain it part-cooked and finish it on dum over the
// masala: boiled rice, 2.98 (class rice_water_used, the nearest: USDA has no class for rice cooked and drained). The
// drained water never reaches the plate, so those biryanis count only the water the rice holds, and only that share of
// the rice-pot salt (see each dish). Counting that rice at its fully boiled weight, and the masala's yogurt, tomato and
// vegetables at their raw weight although they cook down, makes each biryani's cooked weight an upper bound, so its
// kcal per 100 g is a lower bound: no published figure gives what part-cooked rice takes up on dum.
//
// Fried onions (birista): every biryani here browns its onions in fat that stays in the pot (or is poured back in), so
// the onions count raw, at Bognár 2002's factor for onion browned in fat (0.42), and the fat as the recipes measure it.
// Recipes that deep-fry the onions and keep the oil back, or layer bought fried onions, were not used (veg biryani's
// recipe A scatters fried onions over the dish to serve, with no amount; left out as a garnish): no published fat figure
// for plain fried onion was found.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

const katoriNoBones = (grams, how) => ({ unit: 'katori', label: '1 katori (200 ml), without bones', g: grams, source: `${DGI}; ${how}` });

const BOGNAR = 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03)';
const FSANZ = 'FSANZ AUSNUT weight-change factors';
const EGG_SIZE = 'USDA SR Legacy 171287 Egg, whole, raw, fresh: 1 large = 50 g (neither recipe weighs its eggs)';
const MORTON = { cite: 'USDA branded FDC 2013041, Morton coarse kosher salt (¼ tsp = 1.2 g), for B’s kosher salt' };

// Meat on the bone is weighed as meat, as tier 2's nonveg.mjs does: a skinless chicken curry cut is 0.60 meat (USDA SR28,
// whole broiler: 32% bone, 12% skin, 8% separable fat, so 48 / 80) and a mutton curry cut 0.77 (USDA's lamb, 23% bone).
// The cooked weight and every serving are then without bones; a katori of biryani as served holds bones in the batch's
// proportion (bones taken to keep their raw weight; assumed).
const SR28_CHICKEN = { cite: 'USDA SR28 page reports, Poultry products: NDB 05011 Chicken, broilers or fryers, meat only, raw, refuse 52% (32% bone, 12% skin, 8% separable fat)', url: 'https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg05.pdf' };
const SR28_LAMB = { cite: 'USDA SR28 page reports, Lamb, veal and game products: NDB 17001 Lamb, domestic, composite of trimmed retail cuts, separable lean and fat, trimmed to 1/4" fat, choice, raw, refuse 23% bone (closest cut to goat curry cut)', url: 'https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg17.pdf' };

export const NEW_INGREDIENTS = {
  apple_raw: { fdc: 171688, water: 85.6, rf: 'none' }, // Apples, raw, with skin (SR Legacy, 50 of 50 columns): the fresh fruit in Kashmiri pulao
};

export const DISHES = [
  {
    id: 'kashmiri-pulao',
    name: 'Kashmiri pulao',
    aliases: [
      'kashmiri pulav', 'kashmiri pulaw', 'kashmiri pulau', 'kashmiri pilaf', 'kashmiri pilau', 'kashmiri rice',
      'kashmiri pulao rice', 'kashmiri dry fruit pulao', 'कश्मीरी पुलाव', 'कश्मीरी पुलाओ', 'کشمیری پلاؤ',
      'kashmiri fruit pulao',
    ],
    group: 'Biryani and pulao',
    processing: 'whole',
    refined_carbs: true,
    // Per 185 g raw basmati: both recipes use 1 cup, and neither weighs it, so each is USDA's level cup and neither is
    // scaled. Hebbar's Kitchen (A) cooks everything in one pot; Yummy Tummy Aarthi (B) fries the nuts in the ghee, keeps
    // the ghee and cooks the rice in it. Cashews 2 tbsp (A, 17.2 g) and 4 tbsp (B, 34.4 g); almonds 2 tbsp whole (A,
    // 17.9 g) and 4 tbsp sliced (B, 23.0 g); raisins 2 tbsp (A, 18.1 g) and 4 tbsp (B, 36.3 g). Onion: 1 sliced in
    // both, 110 g. Cumin 1 tsp (A) and 1 tsp shahi jeera (B). A alone, at half: 1 inch ginger, 1 tsp fennel seed and ½
    // tsp cardamom powder. B alone, at half: 3 tbsp milk (45 g) for the saffron, and the fruit it stirs in at the end,
    // 1 cup pomegranate arils (174 g) and ¼ cup chopped apple (31.3 g); A tops with "a few" pomegranate seeds, no amount,
    // so it counts at half of B's like an ingredient only B uses. Saffron: a pinch (B, 0.044 g); A's "few strands" has no
    // amount, so half of B's. Salt: A's 1 tsp; B gives no amount, so A's for both. Left out: A's cinnamon, black
    // cardamom, ½ tsp cloves and bay leaf; B's cardamom, 1 tsp whole black pepper, cloves, black cardamom and bay leaf
    // (whole spices), and B's 1 tsp kewra water and ½ tsp rose extract.
    batch: [
      ['rice', 185], ['cashews', 25.8, 'nuts_roasted'], ['almonds', 20.44, 'nuts_roasted'], ['raisins', 27.19],
      ['onion', 110], ['ginger', 3], ['cumin', 2.1], ['fennel_seed', 1], ['cardamom', 0.5], ['milk', 22.5],
      ['saffron', 0.022], ['pomegranate_seeds', 87], ['apple_raw', 15.63], ['salt', 6],
    ],
    cook: { grain: 'rice_sauteed_simmered', veg: 'veg_boiled', dairy: 'milk_heated' },
    // Ghee: 2 tbsp (A, 25.6 g) and ¼ cup (B, 51.2 g), the mean 38.4 g. Both name ghee. Heavy is ×2 (assumed: no
    // published restaurant figure found).
    fat: { type: 'ghee', g: 38.4, heavy_factor: 2 },
    yield: {
      factors: { rice: 2.94, onion: 0.83, ginger: 0.83 },
      water_g: 480,
      how: 'The rice is fried in the ghee and cooked in 2 cups of water in both recipes (480 g), which it takes up: 100 g of raw rice to 294 g (Bognár 2002, rice, long corn, polished, stewed, 2.94), the rest of the water leaving as steam. The onion and ginger, fried golden before the rice and water go in, keep 83% (Bognár 2002, onion, transparent, roasted, as tier 2’s matar pulao). Nuts fried in the ghee, raisins, milk, spices, salt and the fresh fruit stirred in at the end keep their weight (assumed).',
    },
    servings: [
      katori(135, 'a pulao, about 0.67 g/ml as USDA cooked rice (158 g per cup), as tier 1’s vegetable pulav'),
      { unit: 'plate', label: '1 plate', share: 1 / 3, source: 'Hebbar’s Kitchen: 3 servings from 1 cup of rice' },
    ],
    sources: [
      { cite: 'Hebbar’s Kitchen, Kashmiri pulao recipe (saffron rice)', url: 'https://hebbarskitchen.com/kashmiri-pulao-recipe-saffron-rice/' },
      { cite: 'Yummy Tummy Aarthi, Kashmiri pulao', url: 'https://www.yummytummyaarthi.com/kashmiri-pulao-kashmiri-pulao-recipe-kashmiri-pulav/' },
      { cite: `${BOGNAR}: rice, long corn, polished, stewed; onion, transparent, roasted` },
    ],
  },
  {
    id: 'chicken-biryani',
    name: 'Chicken biryani',
    aliases: [
      'murgh biryani', 'murg biryani', 'chicken dum biryani', 'hyderabadi chicken biryani', 'hyderabadi chicken dum biryani',
      'hyderabadi biryani', 'chicken biriyani', 'chicken briyani', 'chicken biriani', 'chicken dum biriyani',
      'चिकन बिरयानी', 'मुर्ग बिरयानी', 'चिकन दम बिरयानी', 'چکن بریانی', 'مرغ بریانی', 'kodi biryani', 'కోడి బిర్యానీ',
      'kozhi biryani', 'chicken biryani restaurant style',
    ],
    group: 'Biryani and pulao',
    processing: 'whole',
    refined_carbs: true,
    // Per 500 g raw basmati: Yummy Tummy Aarthi (A) uses 1 kg, so ×0.5; Ministry of Curry (B) 2½ cups, USDA's level cup
    // (462.5 g), so ×1.0811. Both layer part-boiled rice over marinated chicken and finish it on dum. Chicken: A 1.5 kg,
    // a curry cut on the bone (assumed: the page says only "chicken"), 900 g of meat, 450 g scaled; B 1 lb drumsticks,
    // skin off, at the curry cut's 0.60 (assumed), 294.2 g scaled; the mean as `chicken`. B's other 1 lb, boneless
    // thighs (490.4 g scaled), only B: half, as `chicken_thigh`. Yogurt 1½ cups (A, 183.8 g) and ¾ cup (B, 198.7 g).
    // Onion: 3 large (A, 225 g) and 1 large (B, 162.2 g), browned in the fat that goes into the pot. Milk for the
    // saffron ¼ cup (A, 30.5 g) and 2 tbsp (B, 32.4 g). Saffron a pinch (A, 0.022 g) and ½ tsp (B, 0.378 g). Mint ¾ cup
    // (A, 34.2 g) and ¼ cup (B, 24.6 g). Coriander leaves ¾ cup (A, 6 g) and ¼ cup (B, 4.3 g). Chilli powder 2 tbsp (A,
    // 5.4 g) and 1 tbsp Kashmiri (B, 5.8 g). Ginger-garlic paste 3 tbsp (A: 4.5 g ginger, 6.3 g garlic) and 1 tbsp
    // each (B: 6.5 g and 9.1 g). Lemon juice 1 tbsp (A, 7.6 g) and 2 tbsp (B, 33 g). A alone, at half: 3 tbsp coriander
    // powder, 4 green chillies, 50 g each of cashews and golden raisins fried in A's ghee, and from A's own garam masala
    // (ground, so eaten; measured by the spoon) 1 tbsp cumin and 1 tbsp fennel seed. B alone, at half: ½ tsp turmeric. Salt: B's 2 tsp kosher
    // salt in the marinade (10.4 g scaled) and, of the 1½ tbsp in the 8 cups of rice water (1920 g), only the share the
    // rice holds, 1.98 g of water per g of raw rice (Bognár's 2.98, less the rice itself): 11.1 g scaled (assumed: the
    // salt goes in with the water); A salts "to taste", so B's for both. Left out: the cloves, cardamom pods, bay leaves,
    // cinnamon, black stone flower and star anise counted by the piece in A's garam masala and B's rice water (see the
    // header), B's shahi jeera (in the drained rice water) and 2 to 3 tsp biryani masala, and A's ½ tsp each of kewra and
    // rose essence.
    batch: [
      ['rice', 500], ['chicken', 372.1], ['chicken_thigh', 245.2], ['yogurt', 191.2], ['onion', 193.6], ['milk', 31.5],
      ['saffron', 0.2], ['mint', 29.4], ['coriander_leaves', 5.16], ['chilli_powder', 5.62], ['coriander_powder', 4.05],
      ['turmeric', 0.81], ['ginger', 5.49], ['garlic', 7.69], ['green_chilli', 4], ['lemon_juice', 20.3], ['cumin', 1.58],
      ['fennel_seed', 1.45], ['cashews', 12.5, 'nuts_roasted'], ['raisins', 12.5], ['salt', 21.5],
      // A's ¾ cup oil (163.2 g, 81.6 g scaled), the onions fried in it and all of it poured back under the chicken; only
      // A uses oil, so half, as the smaller of the two fats.
      ['oil_in_base_sunflower', 40.8],
    ],
    cook: { grain: 'rice_water_used', poultry: 'poultry_braised', veg: 'veg_boiled', dairy: 'milk_heated' },
    // Ghee: 3 tbsp (A, 38.4 g, 19.2 g scaled) for the nuts, poured over the rice; 4 tbsp to fry B's onions, kept in the
    // pan the chicken cooks in, and 2 tbsp over the rice (B, 76.8 g, 83.0 g scaled); the mean 51.1 g, the larger fat.
    // Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'ghee', g: 51.1, heavy_factor: 2 },
    yield: {
      factors: { rice: 2.98, chicken: 0.75, chicken_thigh: 0.75, onion: 0.42 },
      water_g: 990,
      how: 'The rice is boiled in plenty of salted water, drained part-cooked and finished on dum, so it counts at its boiled weight: 100 g raw to 298 g (Bognár 2002, rice, long corn, polished, boiled, 2.98, n = 140), and the drained water never reaches the plate (the 990 g of water it holds is the water counted). The chicken, without bones, keeps 75% of its raw weight (FSANZ AUSNUT, chicken, stewed or steam baked, −25%); the onions, fried golden brown, 42% (Bognár 2002, onion, brown, roasted). Yogurt, milk, herbs, spices, lemon juice, nuts, raisins, salt and oil keep their weight (assumed). The rice counts at its fully boiled weight although it leaves the pot part-cooked, and the marinade at its raw weight although it cooks down, so this cooked weight is an upper bound and the kcal per 100 g a lower bound. As a check, FSANZ’s value for poultry with cereal products from raw ingredients, stewed (−16%), applied to the raw ingredients, the 990 g of water the rice holds and the ghee, gives a batch 7% lighter.',
    },
    servings: [
      katoriNoBones(122, '200 ml of biryani at about 0.67 g/ml as USDA cooked rice (158 g per cup) = 134 g, of which 91% by weight is biryani without bones (2430 g cooked ÷ 2678 g with the 248 g of bones a batch carries: 300 g in A, 196 g in B, scaled)'),
      { unit: 'plate', label: '1 plate', share: 0.1907, source: 'The recipes’ own servings: 8 from 1 kg of rice (A, 4 a batch) and 6 from 2½ cups (B, 6.5 a batch), 5.2 a batch on average' },
    ],
    estimated: 'The meat is 60% of the curry cut as bought, from USDA’s refuse for a whole broiler less its skin and loose fat; drumsticks are counted the same. A katori is taken to hold bones in the batch’s proportion.',
    sources: [
      { cite: 'Yummy Tummy Aarthi, Chicken dum biryani (Hyderabadi)', url: 'https://www.yummytummyaarthi.com/chicken-dum-biryani-recipe/' },
      { cite: 'Ministry of Curry, Chicken biryani (dum)', url: 'https://ministryofcurry.com/chicken-biryani/' },
      SR28_CHICKEN,
      { cite: `${BOGNAR}: rice, long corn, polished, boiled, 2.98; onion, brown, roasted, 0.42` },
      { cite: `${FSANZ}: chicken, stewed or steam baked, −25%; poultry or game with cereal products, from raw ingredients, stewed, −16% (check)` },
      MORTON,
    ],
  },
  {
    id: 'mutton-biryani',
    name: 'Mutton biryani',
    aliases: [
      'gosht biryani', 'gosht ki biryani', 'mutton dum biryani', 'hyderabadi mutton biryani', 'hyderabadi mutton dum biryani',
      'goat biryani', 'lamb biryani', 'mutton biriyani', 'mutton briyani', 'mutton biriani', 'मटन बिरयानी',
      'गोश्त बिरयानी', 'मटन दम बिरयानी', 'مٹن بریانی', 'گوشت بریانی', 'mutton biryani restaurant style',
    ],
    group: 'Biryani and pulao',
    processing: 'whole',
    refined_carbs: true,
    // Per 500 g raw basmati: Swasthi's Indian Healthy Recipes (A) uses 2 cups, USDA's level cup (370 g), so ×1.3514;
    // Yummy Tummy Aarthi's easy mutton dum biryani (B) weighs 250 g, so ×2. Both cook the mutton in a masala of onions
    // browned in the oil, layer part-boiled, drained rice over it and finish it on dum. Mutton: ½ kg (A) and 250 g (B),
    // each taken as a curry cut on the bone (assumed: neither page says), so 0.77 meat: 520.3 g and 385 g scaled. Oil:
    // A's "3 tbsp oil or ghee" for the onions plus 1 tbsp in the marinade, and B's "5 tbsp oil / ghee" for the onions;
    // each "oil or ghee" is taken as oil, the first named (assumed). A sets half its fried onions aside and puts them back
    // in the layers, so all the oil stays. Onion: 1 cup sliced (A, USDA 115 g; A's other choice, ⅓ cup bought fried
    // onions, not taken) and 2 large (B, 300 g). Yogurt ½ + ½ cup (A, 245 g) and ½ cup (B, 122.5 g). Green chillies 2 to
    // 4, the middle 3 (A), and 5 to 6 plus 2 to 3, the middles 8 (B). Ginger-garlic paste 1 tbsp in each. Mint and
    // coriander: A's 4 + 4 tbsp of the two mixed, taken as half each (assumed); B's ½ cup each. Saffron a pinch in each,
    // in 2 tbsp milk (A) and 3 tbsp (B). Cumin: ¾ tsp shahi jeera fried in A's oil and 1 tsp cumin seeds in B's. A alone,
    // at half: 1 to 1¼ tsp chilli powder (the middle, 1⅛ tsp), ¼ tsp turmeric and 1½ tbsp lemon juice. B alone, at
    // half: 1 tsp fennel seeds fried in its oil. Salt: A's ½ tsp in the marinade, for both (B salts "to taste"); neither
    // gives the salt in the rice water, so 1% of the rice's cooked weight (14.9 g, salt assumed). Left out: the bay leaf,
    // cardamom, cloves, cinnamon, star anise and black stone flower (whole), A's 1 tsp biryani masala and optional 2
    // tbsp raw papaya paste (a tenderiser), B's food colour and the cup of water its mutton is pressure-cooked in (cooked
    // down to a thick masala; taken as gone).
    batch: [
      ['rice', 500], ['goat', 452.6], ['yogurt', 288], ['onion', 377.7], ['green_chilli', 40.1], ['ginger', 5.03],
      ['garlic', 7.04], ['chilli_powder', 1.37], ['turmeric', 0.51], ['lemon_juice', 15.46], ['mint', 61], ['coriander_leaves', 10.7],
      ['saffron', 0.07], ['milk', 65.3], ['cumin', 3.16], ['fennel_seed', 2], ['salt', 18.95],
      // A's "tbsp of ghee" over the rice, taken as 1 tbsp (12.8 g, 17.3 g scaled; assumed); only A, so half, and the
      // smaller of the two fats.
      ['ghee_in_dough', 8.65],
    ],
    cook: { grain: 'rice_water_used', meat: 'lamb_braised', veg: 'veg_boiled', dairy: 'milk_heated' },
    // Oil: 4 tbsp (A, 54.4 g, 73.5 g scaled) and 5 tbsp (B, 68 g, 136 g scaled), the mean 104.8 g, the larger fat.
    // Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 104.8, heavy_factor: 2 },
    yield: {
      factors: { rice: 2.98, goat: 0.68, onion: 0.42 },
      water_g: 990,
      how: 'The rice is boiled in plenty of salted water, drained part-cooked and finished on dum, so it counts at its boiled weight: 100 g raw to 298 g (Bognár 2002, rice, long corn, polished, boiled, 2.98, n = 140), and the drained water never reaches the plate (the 990 g of water it holds is the water counted). The mutton, without bones, keeps 68% of its raw weight (FSANZ AUSNUT, lamb, stewed, −32%: FSANZ gives goat only roasted or microwaved); the onions, fried brown, 42% (Bognár 2002, onion, brown, roasted). Yogurt, milk, herbs, spices, lemon juice and salt keep their weight (assumed). The rice counts at its fully boiled weight although it leaves the pot part-cooked, and the masala at its raw weight although both recipes cook it down to a thick gravy, so this cooked weight is an upper bound and the kcal per 100 g a lower bound. As a check, FSANZ’s value for lamb with cereal products from raw ingredients, stewed (−16%), applied to the raw ingredients, the 990 g of water the rice holds and the oil, gives a batch 4% lighter.',
    },
    servings: [
      katoriNoBones(127, '200 ml of biryani at about 0.67 g/ml as USDA cooked rice (158 g per cup) = 134 g, of which 95% by weight is biryani without bones (2484 g cooked ÷ 2619 g with the 135 g of bones a batch carries: 155 g in A, 115 g in B, scaled)'),
      { unit: 'plate', label: '1 plate', share: 0.1149, source: 'The recipes’ own servings: 4 from 2 cups of rice (A, 5.4 a batch) and 6 from 250 g (B, 12 a batch), 8.7 a batch on average' },
    ],
    estimated: 'The meat is 77% of the curry cut as bought, from USDA’s refuse for lamb retail cuts (23% bone), the closest USDA has to a goat curry cut. A katori is taken to hold bones in the batch’s proportion.',
    sources: [
      { cite: 'Swasthi’s Indian Healthy Recipes, Mutton biryani (lamb biryani)', url: 'https://www.indianhealthyrecipes.com/mutton-biryani/' },
      { cite: 'Yummy Tummy Aarthi, Easy mutton dum biryani (lamb biryani)', url: 'https://www.yummytummyaarthi.com/easy-mutton-dum-biryani-recipe-lamb/' },
      SR28_LAMB,
      { cite: `${BOGNAR}: rice, long corn, polished, boiled, 2.98; onion, brown, roasted, 0.42` },
      { cite: `${FSANZ}: lamb, stewed, −32%; lamb with cereal products, from raw ingredients, stewed, −16% (check)` },
    ],
  },
  {
    id: 'egg-biryani',
    name: 'Egg biryani',
    aliases: [
      'anda biryani', 'ande ki biryani', 'egg dum biryani', 'anda dum biryani', 'egg biriyani', 'egg briyani', 'egg biriani',
      'muttai biryani', 'mutta biryani', 'kerala egg biryani', 'अंडा बिरयानी', 'अंडे की बिरयानी', 'एग बिरयानी',
      'انڈا بریانی', 'egg biryani restaurant style',
    ],
    group: 'Biryani and pulao',
    processing: 'whole',
    refined_carbs: true,
    // Per 500 g raw basmati: Swasthi's Indian Healthy Recipes (A) uses 2 cups, USDA's level cup (370 g), so ×1.3514;
    // My Food Story's Kerala-style egg biryani (B) 2½ cups of jeera samba rice, basmati as its named substitute, taken at
    // the same cup weight (462.5 g, assumed), so ×1.0811. Here the rice cooks in a measured pot of water it takes up:
    // A in the masala (its pot version: 3¾ to 4 cups, the middle 3⅞ cups, 930 g), B in 3½ cups (840 g) to nine-tenths
    // done before it is layered over the masala, which has ½ cup more (120 g). Eggs, boiled and peeled: 4 to 5, the
    // middle 4½ (A, 225 g) and 10 (B, 500 g), 304.1 g and 540.5 g scaled. Onion: 1 cup sliced (A, USDA 115 g; A also says
    // "1 large") and 4 sliced (B, taken as medium, 440 g; assumed), browned in the fat that stays in the pot. Tomato: 1
    // medium (A, 123 g) and 3 (B, taken as medium, 369 g). Green chillies 1 to 2, the middle 1½ (A), and 4 (B). Ginger-
    // garlic paste 1 tbsp (A) and 1½ tbsp (B). Turmeric ¼ tsp (A) and ¼ + ¼ tsp (B); chilli powder 1 tsp (A) and ¼ +
    // 1 tsp (B). Mint and coriander: A's ¼ cup of the two, taken as half each (assumed); B's ½ cup each. Yogurt 6 tbsp
    // (A, 91.9 g) and ¼ cup (B, 61.3 g). Salt 1 tsp (A) and 2 + ¼ + 1¼ tsp (B, 21 g). A alone, at half: ½ tsp cumin
    // fried in the fat. B alone, at half: 1 tbsp coriander powder, ½ tsp fennel powder (as fennel seed), 1 tsp pepper
    // powder (USDA ground black pepper, 2.3 g a tsp), and 8 to 10 saffron strands, taken as a pinch (assumed), in 2
    // tbsp milk. Left out: the star anise, bay leaves, cardamom, cloves, cinnamon and mace (whole), and A's 1 tbsp garam
    // or biryani masala.
    batch: [
      ['rice', 500], ['egg', 422.3], ['onion', 315.5], ['tomato', 282.6], ['green_chilli', 12.7], ['ginger', 4.46],
      ['garlic', 6.24], ['turmeric', 1.32], ['chilli_powder', 2.43], ['mint', 32.35], ['coriander_leaves', 5.68],
      ['yogurt', 95.2], ['salt', 15.41], ['cumin', 0.71], ['coriander_powder', 2.92], ['fennel_seed', 0.54],
      ['black_pepper', 1.24], ['milk', 16.22], ['saffron', 0.02],
      // B's 2 tbsp oil (27.2 g, 29.4 g scaled) in the masala; only B, so half, and the smaller of the two fats.
      ['oil_in_base_sunflower', 14.7],
    ],
    cook: { grain: 'rice_water_used', egg: 'egg_hard_cooked', veg: 'veg_boiled', dairy: 'milk_heated' },
    rf: { tomato: 'tomato_boiled' },
    // Ghee: A's "3 tbsp ghee or oil", taken as ghee, the first named (assumed; 38.4 g, 51.9 g scaled); B's 1½ tbsp for
    // the rice, 1 tsp to fry the eggs, 2 tbsp in the masala and 1 to 2 tbsp on top, the middle 1½ (68.3 g, 73.8 g
    // scaled); the mean 62.9 g, the larger fat. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'ghee', g: 62.9, heavy_factor: 2 },
    yield: {
      factors: { rice: 2.94, onion: 0.42 },
      water_g: 1147.3,
      how: 'The rice cooks in a measured pot of water (930 g in A and 840 g in B, plus B’s 120 g in the masala; 1256.8 g and 1037.8 g scaled, mean 1147.3 g) and takes up what it holds: 100 g raw to 294 g (Bognár 2002, rice, long corn, polished, stewed, 2.94), the rest leaving as steam. The onions, fried golden brown, keep 42% (Bognár 2002, onion, brown, roasted). The boiled eggs are counted at their raw edible weight (Bognár 2002 gives a boiled egg 0.90 for the edible part of the egg in its shell), and the tomatoes, yogurt, milk, herbs, spices and salt keep their weight (assumed), although both recipes cook the masala until it thickens or the oil separates, so this cooked weight is an upper bound and the kcal per 100 g a lower bound.',
    },
    servings: [
      katori(134, 'about 0.67 g/ml as USDA cooked rice (158 g per cup), as the pulaos'),
      { unit: 'plate', label: '1 plate', share: 0.1541, source: 'The recipes’ own servings: 4 from 2 cups of rice (A, 5.4 a batch) and 7 from 2½ cups (B, 7.6 a batch), 6.5 a batch on average' },
    ],
    sources: [
      { cite: 'Swasthi’s Indian Healthy Recipes, Egg biryani', url: 'https://www.indianhealthyrecipes.com/egg-biryani-recipe-how-to-make-easy-egg-biryani/' },
      { cite: 'My Food Story (Richa), Kerala style egg biryani', url: 'https://myfoodstory.com/egg-biryani/' },
      { cite: EGG_SIZE },
      { cite: `${BOGNAR}: rice, long corn, polished, stewed, 2.94; onion, brown, roasted, 0.42; egg, boiled, 0.90 for the edible part` },
    ],
  },
  {
    id: 'veg-biryani',
    name: 'Veg biryani',
    aliases: [
      'vegetable biryani', 'veg dum biryani', 'vegetable dum biryani', 'hyderabadi veg biryani', 'hyderabadi veg dum biryani',
      'subz biryani', 'sabz biryani', 'subzi biryani', 'veg biriyani', 'veg briyani', 'vegetable biriyani',
      'वेज बिरयानी', 'वेजिटेबल बिरयानी', 'सब्ज़ बिरयानी', 'سبزی بریانی', 'restaurant style veg biryani',
    ],
    group: 'Biryani and pulao',
    processing: 'whole',
    refined_carbs: true,
    // Per 500 g raw basmati: My Food Story's restaurant-style veg biryani (A) weighs 400 g, so ×1.25; Cook with Manali's
    // restaurant-style vegetable biryani (B) 200 g, so ×2.5. Both boil the rice part-way in plenty of salted water,
    // drain it, layer it over a spiced vegetable masala and finish it on dum. Vegetables: A's 300 g of cauliflower,
    // peas, carrots, potatoes and French beans, taken as 60 g each (assumed); B's 1 small potato (USDA 92 g), ½ cup
    // cauliflower florets (53.5 g), 1 medium carrot (61 g) and 5 to 6 green beans (the middle, 5½ at USDA's 5.5 g a
    // bean). Onion: 1, "approx ¾ cup" sliced (A, 86.3 g by USDA's 115 g a cup) and 2 medium (B, 220 g). Yogurt ¾ cup
    // (A, "curd or Greek yoghurt", taken as plain yogurt, 183.8 g) and ⅓ cup (B, 81.7 g). Green chillies 2 to 3, the
    // middle 2½ (A), and 2 (B). Ginger-garlic paste 1½ tbsp (A); 1 inch ginger and 4 to 5 large garlic cloves, the middle
    // 4½ at 3 g (B). Coriander leaves and mint ½ cup each (A) and 2 tbsp each (B). Chilli powder 2 tsp (A) and ½ tsp
    // Kashmiri (B). Milk 2 tbsp for the saffron in each; saffron 10 to 12 strands (A) and "a generous pinch" (B), each
    // taken as a pinch (assumed). A alone, at half: 2 tomatoes, "approx ¾ cup" chopped (135 g by USDA's 180 g a cup),
    // and 2 tsp coriander powder; A's peas are its fifth of the mixed vegetables, so they count at half too. B alone,
    // at half: 2 tbsp broken cashews fried in its ghee and ½ tsp shahi jeera. Salt: A's 1½ tsp in the masala and, of
    // the ½ tbsp in the 6 cups of rice water (1440 g), the share the rice holds (1.98 g of water per g of raw rice), 4.95
    // g; B's ¼ tsp with the onions and the same share of ¾ tsp in a 6-quart pot three-quarters full (4258 g), 0.42 g
    // (assumed: the salt goes in with the water). Left out: the whole spices, both garam or biryani masalas, B's 1½ tsp
    // rose or kewra water, the ½ tbsp oil in A's rice water (drained away) and A's fried-onion garnish (no amount).
    batch: [
      ['rice', 500], ['potato', 152.5], ['cauliflower', 104.4], ['carrot', 113.75], ['green_beans', 75.3], ['peas', 37.5],
      ['onion', 328.9], ['tomato', 84.4], ['yogurt', 216.9], ['green_chilli', 16.25], ['ginger', 10.31], ['garlic', 20.81],
      ['coriander_leaves', 7.5], ['mint', 42.75], ['coriander_powder', 2.25], ['chilli_powder', 3.38], ['cumin', 1.31],
      ['milk', 56.25], ['saffron', 0.08], ['cashews', 21.5, 'nuts_roasted'], ['salt', 11.12],
      // Ghee: 2 tsp over the rice (A, 8.6 g, 10.8 g scaled); B's 1 tsp on the drained rice, 1½ tbsp for the onions and
      // cashews, ½ tbsp for the vegetables and 1 tsp on top (34.2 g, 85.5 g scaled; the ghee is taken to go with what it
      // fried); the mean 48.1 g, the smaller of the two fats.
      ['ghee_in_dough', 48.1],
    ],
    cook: { grain: 'rice_water_used', veg: 'veg_boiled', dairy: 'milk_heated' },
    rf: { tomato: 'tomato_boiled' },
    // Oil: ¼ cup (A, 54.4 g, 68 g scaled) and 1½ tbsp (B, "avocado oil", counted as the oil it stands for, 20.4 g, 51 g
    // scaled); the mean 59.5 g, the larger fat. Heavy is ×2 (assumed: no published restaurant figure found).
    fat: { type: 'sunflower_oil', g: 59.5, heavy_factor: 2 },
    yield: {
      factors: { rice: 2.98, onion: 0.591 },
      water_g: 1065,
      how: 'The rice is boiled in plenty of salted water, drained part-cooked and finished on dum, so it counts at its boiled weight: 100 g raw to 298 g (Bognár 2002, rice, long corn, polished, boiled, 2.98, n = 140), and the drained water never reaches the plate (the 990 g it holds is counted, plus B’s ¼ cup in the masala, 75 g as averaged). The onions: A’s, and the half of B’s caramelised for the layers, fried golden brown, keep 42% (Bognár 2002, onion, brown, roasted); B’s other onion, fried light brown for the masala, 83% (onion, transparent, roasted); by weight, 59.1% for all. The vegetables, yogurt, milk, herbs, spices, nuts and salt keep their weight (assumed), although both recipes cook the masala down (A for 15 to 20 minutes until the oil separates, B to a thick mixture with little water left), and the rice counts at its fully boiled weight although it leaves the pot part-cooked: this cooked weight is an upper bound and the kcal per 100 g a lower bound.',
    },
    servings: [
      katori(134, 'about 0.67 g/ml as USDA cooked rice (158 g per cup), as the pulaos'),
      { unit: 'plate', label: '1 plate', share: 0.1455, source: 'The recipes’ own servings: 4 to 6 from 400 g of rice (A, the middle 5, 6.25 a batch) and 3 from 200 g (B, 7.5 a batch), 6.9 a batch on average' },
    ],
    sources: [
      { cite: 'My Food Story (Richa), Restaurant style veg biryani', url: 'https://myfoodstory.com/veg-biryani/' },
      { cite: 'Cook with Manali, Restaurant style vegetable biryani', url: 'https://www.cookwithmanali.com/restaurant-style-vegetable-biryani/' },
      { cite: `${BOGNAR}: rice, long corn, polished, boiled, 2.98; onion, brown, roasted, 0.42; onion, transparent, roasted, 0.83` },
    ],
  },
];
