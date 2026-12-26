// Tier 4, everything else: Indo-Chinese manchurian, spring rolls, honey chilli potato and momos. Read by
// scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier4/indochinese-3.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (oil 13.6 g a tablespoon and 4.5 g a teaspoon; salt 6 g a teaspoon; onion 110 g medium; a garlic clove 3 g;
// cups of 240 ml, a tablespoon 14.79 ml and a teaspoon 4.93 ml of water). Other USDA SR Legacy measures, each named
// where used: all-purpose flour 125 g a cup (169761); cornstarch 128 g a cup, 2.67 g a tsp (169698); cabbage 89 g a
// cup chopped (169975); carrots 128 g a cup chopped (170393); green capsicum 149 g a cup chopped (170427); French beans
// 100 g a cup of pieces (169961); white mushrooms 70 g a cup of pieces (169251); onion 160 g a cup chopped; spring
// onions 100 g a cup chopped, 6 g a tbsp, 5 g a small one (170005); celery 7.5 g a tbsp (169988); garlic 2.8 g and
// ginger 2 g a tsp; soy sauce 16 g a tbsp and 5.3 g a tsp (174277); oyster sauce 18 g a tbsp (174529); sriracha 6.5 g
// a tsp (171186, for a red chilli sauce); ground black pepper 2.3 g a tsp; coriander leaves 4 g per ¼ cup (1 g a
// tbsp). A piece the recipe doesn't weigh is USDA's size (piece size assumed); a range counts at its middle.
//
// Not built here (see the report): veg manchurian, veg spring rolls and honey chilli potato are deep-fried, and no
// published fat figure for any of them as eaten was found. Gobi manchurian is built as the home PAN-FRIED dish, the
// way both its recipes fry the florets in a measured few spoons of oil: a shallow-fried cooked dish, not the
// deep-fried restaurant one, whose only figure for the dish itself (Ashwini et al. 2020, eatery samples) is in a PDF
// and is offered as a candidate.
//
// Momos: steamed maida dumplings. Oil kneaded into the dough is `oil_in_dough_sunflower` and oil in the filling is
// `oil_in_base_sunflower`, both part of the momo; nothing is cooked on, so `fat: null` and light, normal and heavy are
// the same. "Oil" with no kind is sunflower oil (tier 4; assumed); a sesame oil one recipe names is counted as it.
// The keys `celery`, `oyster_sauce` and `red_chilli_sauce` come from tier4/indochinese-1.mjs.

export const NEW_INGREDIENTS = {
  // Copied exactly from indochinese-1.mjs, so this file loads on its own.
  celery: { fdc: 169988, water: 95.4, rf: 'veg' }, // Celery, raw (Indo-Chinese stir-fries and Schezwan sauce)
  // Indian red chilli sauce (Ching's and the like): USDA never analysed it. Sriracha is the closest analysed bottled
  // chilli sauce (chilli, sugar, garlic, vinegar, salt): 93 kcal and 15.1 g sugar per 100 g, against Ching's Red Chilli
  // Sauce label at 107 kcal and 20 g sugar (Open Food Facts 8901595862740). Sriracha is saltier (2124 mg sodium), so
  // sodium is set from that label (1179 mg). Also stands in for a chilli-garlic sauce and a red chilli paste.
  red_chilli_sauce: {
    fdc: 171186, // Sauce, hot chile, sriracha
    water: 71.8,
    rf: 'none',
    set: { sodium_mg: 1179 },
    proxy: "Sauce, hot chile, sriracha: USDA has no Indian red chilli sauce; sodium from Ching's Red Chilli Sauce label (Open Food Facts 8901595862740)",
  },
  oyster_sauce: { fdc: 174529, water: 80, rf: 'none' }, // Sauce, oyster, ready-to-serve
  // Bottled sweet and sour sauce (gobi manchurian, Ruchi's Kitchen): USDA's only sweet and sour sauce is this one.
  sweet_sour_sauce: { fdc: 174543, water: 78.6, rf: 'none' }, // Sauce, sweet and sour, prepared-from-recipe
};

export const DISHES = [
  {
    id: 'gobi-manchurian',
    name: 'Gobi manchurian',
    aliases: [
      'gobi manchuri', 'gobhi manchurian', 'gobi manchurian dry', 'dry gobi manchurian', 'cauliflower manchurian',
      'pan fried gobi manchurian', 'गोभी मंचूरियन', 'गोबी मंचूरियन', 'ಗೋಬಿ ಮಂಚೂರಿ',
    ],
    group: 'Indo-Chinese',
    processing: 'processed',
    refined_carbs: true, // maida, cornflour and the sauces' sugar are about three-quarters of the carbohydrate
    // The home pan-fried dish: both recipes coat the florets in batter and fry them in a few measured spoons of oil
    // (Veg Recipes of India pan-fries them; Ruchi's Kitchen shallow-fries them in 2–3 tbsp, deep frying being its
    // other way), then toss them in a soy-chilli sauce. Per 426.5 g cauliflower: neither weighs it, so A's "small to
    // medium head" is the middle of USDA's small (265 g) and medium (588 g) heads, and B's "1 medium" is 588 g (piece
    // size assumed); B is scaled ×0.725. Batter: maida 1 cup (A, USDA 125 g) and ½–¾ cup (B, the middle, 78.1 g;
    // 56.7 g scaled); cornflour 4 tbsp (A, USDA 8 g a tbsp) and ¼ cup in the batter plus 2 tbsp in B's sauce (34.8 g
    // scaled). Ginger and garlic: A's 1 tsp ginger-garlic paste (half each by volume, assumed) plus 3 tsp each chopped
    // in the sauce; B's 1½ tsp each of paste in the batter and 2 tsp each in the sauce. Soy sauce 1 tsp + 1 tbsp (A)
    // and 2 tbsp (B). Ketchup 1 tbsp in both. Red chilli sauce 1 tsp (A) and 1 tbsp in the batter + 1 tbsp in the sauce
    // (B). Vinegar 1 tsp in both (A's rice vinegar counted as distilled). Black pepper ¼ tsp + ¼–½ tsp (A) and ¼ tsp
    // white pepper (B, counted as black). Capsicum ½ cup chopped (A) and 2 small (B, USDA 74 g each). A alone (each at
    // half): ½ tsp Kashmiri chilli powder, 1 tsp chopped green chilli (USDA 75 g per ½ cup), ¾ cup spring-onion whites,
    // 1 tbsp celery (optional, counted), ¼–½ tsp sugar. B alone (each at half): 1 big onion (150 g), 2 tbsp sweet and
    // sour sauce (taken at ketchup's 17 g a tbsp; assumed). Salt: both say "to taste" (A also blanches the florets in
    // salted water, drained), so salt is about 1% of the cooked weight (salt assumed). Garnish spring-onion greens are
    // left out.
    batch: [
      ['cauliflower', 426.5, 'veg_fried'], ['maida', 90.8], ['cornstarch', 33.4], ['ginger', 6.04], ['garlic', 8.45],
      ['green_chilli', 1.56], ['spring_onion', 37.5], ['onion', 54.4], ['celery', 3.75], ['bell_pepper', 90.9],
      ['soy_sauce', 22.3], ['tomato_ketchup', 14.7], ['red_chilli_sauce', 17.4], ['sweet_sour_sauce', 12.3],
      ['vinegar', 4.31], ['sugar', 0.79], ['black_pepper', 0.93], ['chilli_powder', 0.45], ['salt', 9.2],
    ],
    cook: { veg: 'veg_stirfry', bread: 'flour_sauteed', flour: 'flour_sauteed' },
    // Oil: A pan-fries in 5–6 tbsp (the middle, 74.8 g) and makes the sauce in what is left in the pan, so its one
    // amount covers both. B shallow-fries in 2–3 tbsp and cooks the sauce in 1–2 tbsp olive oil and 1 tsp sesame oil
    // (2½ + 1½ tbsp + 1 tsp, 58.9 g; 42.7 g scaled), summed to match. Mean 58.8 g, as sunflower oil (A says only
    // "oil"; B's olive and sesame grams counted as it). Heavy is ×2 (assumed: no published restaurant figure for the
    // pan-fried dish; the restaurant one is deep-fried, a different dish).
    fat: { type: 'sunflower_oil', g: 58.8, heavy_factor: 2 },
    yield: {
      base_g: 925.8,
      water_g: 202.8,
      how: 'The water: A’s 1 cup in the batter (240 g); B says "enough for a thick paste", so A’s share of the batter’s flour and cornflour, 122.1 g scaled; mean 181.1 g; plus B’s cornflour slurry, taken as ¼ cup water (assumed), 21.8 g at half. The florets keep 0.92 (Bognár 2002, cauliflower stewed, cooked in little fat), the batter (maida, cornflour and all that water) 0.89 (Bognár 2002, pancake of wheat flour, pan fried; reckoned without the frying fat), the sauce vegetables Bognár’s yields cooked in little fat as tier4/indochinese-1 uses (paprika 0.74 for the capsicum; onion, transparent, roasted, 0.83 for the onion, spring onion, ginger, garlic, chilli and celery), and the sauces, spices and salt their weight: 925.8 g without the oil. As eaten that is 10% under what went in (1097.6 g of food, water and oil to 984.6 g), close to FSANZ AUSNUT’s battered foods pan-fried (fish fingers −12%, battered crustacea −16%), which have no vegetable row.',
    },
    servings: [
      { unit: 'plate', label: '1 plate', share: 1 / 4, source: 'Veg Recipes of India: 4 servings from one small-to-medium cauliflower' },
      { unit: 'plate', label: '1 small plate', share: 1 / 5.5, source: "Ruchi's Kitchen: 4 servings from one medium cauliflower, 5.5 per 426.5 g" },
    ],
    estimated:
      'Built as the home pan-fried gobi manchurian: a deep-fried restaurant plate holds more oil than even the heavy level may allow. Neither recipe weighs its cauliflower (USDA head sizes are used), and the batter keeps the yield of a pan-fried pancake.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Gobi manchurian (crispy cauliflower manchurian), pan-fried', url: 'https://www.vegrecipesofindia.com/gobi-manchurian-dry-recipe/' },
      { cite: "Ruchi's Kitchen, Gobi manchurian (shallow-fried option)", url: 'https://www.ruchiskitchen.com/gobi-manchurian/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): cauliflower stewed 0.92; pancake, wheat flour (type 405), pan fried 0.89; paprika stew 0.74; onion, transparent, roasted 0.83' },
      { cite: 'FSANZ AUSNUT weight-change factors: fin fish, battered or crumbed (fish finger), pan-fried, −12%; crustacea and molluscs, battered or crumbed, pan-fried, −16% (a cross-check)' },
    ],
  },


  {
    id: 'veg-momos',
    name: 'Veg momos',
    aliases: [
      'veg momo', 'vegetable momos', 'vegetable momo', 'veg steamed momos', 'steamed veg momos', 'veg momos steamed',
      'momos', 'momo', 'steamed momos', 'veg dumplings', 'vegetable dumplings', 'वेज मोमोज', 'वेज मोमो', 'मोमोज', 'मोमो',
    ],
    group: 'Indo-Chinese',
    processing: 'processed',
    refined_carbs: true,
    // Per 125 g maida, a batch of each recipe, so neither is scaled: Veg Recipes of India (A) weighs 1 cup at 125 g;
    // Spice Up the Curry (B) gives 1 cup (USDA 125 g). Dough: ½ tsp oil kneaded in (A only, at half); salt ¼ tsp (A;
    // B says "to taste", so A's). Filling oil 1 tbsp in both. Vegetables: A lists ½ cup cabbage, ½ cup carrot, ⅓ cup
    // French beans and ¼ cup capsicum (its own breakdown of the 1½–1¾ cups), 2 small spring onions (USDA small, 5 g
    // each; piece size assumed) and ½ cup mushrooms (optional, but part of the filling, so counted); B ½ cup each of
    // red onion, cabbage, capsicum and carrot and ¼ cup spring-onion greens. Capsicum 37.3 g (A) and 74.5 g (B);
    // spring onion 10 g and 25 g. A alone (each at half): French beans 33.3 g, mushrooms 35 g. B alone (each at half):
    // onion 80 g, ginger 1 tsp. Garlic ½ tsp (A) and 2 tsp (B). Soy sauce 1 tsp (A) and 1½ tsp (B). Black pepper ½ tsp
    // (A) and ¼ tsp (B). Filling salt: both say "as required", so it is set to bring the whole batch to about 1% salt
    // (salt assumed), 2.8 g beside the dough's 1.5 g.
    batch: [
      ['maida', 125], ['oil_in_dough_sunflower', 1.13], ['oil_in_base_sunflower', 13.6], ['spring_onion', 17.5],
      ['garlic', 3.5], ['ginger', 1], ['onion', 40], ['cabbage', 44.5], ['carrot', 64], ['green_beans', 16.7],
      ['bell_pepper', 55.9], ['mushroom', 17.5], ['soy_sauce', 6.6], ['black_pepper', 0.86], ['salt', 4.3],
    ],
    cook: { bread: 'flour_boiled', veg: 'veg_stirfry' },
    fat: null,
    yield: {
      base_g: 432.9,
      water_g: 55.9,
      how: 'The dough (125 g maida, the oil and salt, and its kneading water: 2½ tbsp in A, 37.0 g, and ¼ cup + 1 tbsp in B, 74.8 g; mean 55.9 g) is steamed and kept at its weight, as steamed batters are (FSANZ AUSNUT weight-change factors: cake-type desserts and puddings, steamed, +1%). The filling is stir-fried before it is wrapped, so each vegetable keeps Bognár 2002’s yield for it cooked in little fat (stewed), as tier4/indochinese-1 uses: white cabbage 0.93, carrot 0.96, paprika (capsicum) 0.74, green beans 0.93, mushroom 0.82, and onion, spring onion, garlic and ginger 0.83 (onion, transparent, roasted): 260.6 g of vegetables become 225.5 g. The filling oil, soy sauce, pepper and salt keep their weight, and steaming inside the wrapper is taken to change the filling no further (assumed). FSANZ’s factor for dim sims, boiled or steamed (+30%), was not used: it pools boiling with steaming, the build refuses it (608 g from 468 g in) and it would leave these momos at 111 kcal and 74% water per 100 g, wetter than USDA’s raw pork potsticker (FDC 169773, 70.9%).',
    },
    servings: [
      { unit: 'piece', label: '1 momo', share: 1 / 15, source: 'Veg Recipes of India: 15 momos from 125 g maida' },
      { unit: 'piece', label: '1 small momo', share: 1 / 20, source: 'Spice Up the Curry: 20 momos from 1 cup (125 g) maida' },
    ],
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Veg momos', url: 'https://www.vegrecipesofindia.com/veg-momos-recipe-vegetable-momos/' },
      { cite: 'Spice Up the Curry, Veg momos', url: 'https://www.spiceupthecurry.com/momos-recipe-veg-momos/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): vegetables stewed (white cabbage 0.93, carrot 0.96, green beans 0.93), paprika stew 0.74, mushroom stew 0.82, onion transparent roasted 0.83' },
      { cite: 'FSANZ AUSNUT weight-change factors: cake-type desserts and puddings, steamed, +1%' },
    ],
  },

  {
    id: 'chicken-momos',
    name: 'Chicken momos',
    aliases: [
      'chicken momo', 'steamed chicken momos', 'chicken steamed momos', 'chicken momos steamed', 'chicken dumplings',
      'steamed chicken dumplings', 'चिकन मोमोज', 'चिकन मोमो',
    ],
    group: 'Indo-Chinese',
    processing: 'processed',
    refined_carbs: true,
    // Per 200 g chicken, My Food Story's batch (A: 200 g boneless chicken thigh or mince, 1 cup maida, USDA 125 g).
    // Simple Indian Recipes (B) uses 250 g minced chicken and 2 cups maida (250 g), scaled ×0.8. Chicken is counted as
    // thigh, which A names; B's mince is taken as the same (assumed). Maida 125 g (A) and 200 g (B). Dough: salt ½ tsp
    // (A; B says "to taste", so A's per gram of flour, 4.8 g for B's 200 g), 2 tsp oil kneaded in (A only, at half).
    // Filling oil: 1 tbsp sesame oil (A) and 2 tbsp oil (B, listed with the filling though its method never says where
    // it goes; counted as listed, 21.8 g scaled), all counted as sunflower oil, mean 17.7 g. Onion ¼ cup chopped (A) and 1 medium (B, 88 g scaled). Spring onion: ½ cup greens (A)
    // and 2 tbsp greens (B, 9.6 g scaled). Garlic ½ tsp (A) and 8 cloves (B, 19.2 g scaled). Black pepper ¼ tsp (A) and
    // 1 tsp (B). Filling salt ¼ tsp (A; B "to taste", so A's). A alone (each at half): 2 tbsp celery, ½ tsp ginger,
    // 1 tbsp oyster sauce, 1 tsp cornflour, 2 tbsp coriander leaves. B alone (each at half): 2 tbsp soy sauce (25.6 g
    // scaled) and 1 tbsp red chilli sauce (15.6 g scaled). A's cornflour for dusting ("if needed") is left out.
    batch: [
      ['maida', 162.5], ['oil_in_dough_sunflower', 4.5], ['chicken_thigh', 200], ['oil_in_base_sunflower', 17.7],
      ['onion', 64], ['spring_onion', 29.8], ['garlic', 10.3], ['ginger', 0.5], ['celery', 7.5],
      ['coriander_leaves', 1], ['oyster_sauce', 9], ['soy_sauce', 12.8], ['red_chilli_sauce', 7.8],
      ['cornstarch', 1.33], ['black_pepper', 1.21], ['salt', 5.4],
    ],
    cook: { bread: 'flour_boiled', flour: 'flour_boiled', veg: 'veg_steamed', poultry: 'poultry_braised' },
    fat: null,
    yield: {
      water_g: 103.6,
      loss_pct: 0,
      how: 'Everything plus the kneading water: ¼ cup + 4 tsp in A (79.7 g); B says only "as needed", so A’s share of the flour, 127.5 g for 200 g maida; mean 103.6 g. The dough is steamed and kept at its weight, as steamed batters are (FSANZ AUSNUT weight-change factors: cake-type desserts and puddings, steamed, +1%). The filling goes in raw and steams sealed in the wrapper, so the juices the chicken lets out stay in the momo: it is kept whole (assumed; Bognár 2002 gives a small meat ball boiled in water 0.87, its juices lost to the water). FSANZ’s factor for dim sims, boiled or steamed (+30%), was not used: it pools boiling with steaming, the build refuses it (831 g from 639 g in) and it would leave these momos at 134 kcal and 71% water per 100 g.',
    },
    servings: [
      { unit: 'piece', label: '1 momo', share: 125 / 22 / 162.5, source: 'My Food Story: 22 momos from 1 cup (125 g) maida, 5.7 g maida each' },
    ],
    sources: [
      { cite: 'My Food Story, Momos recipe (veg and chicken)', url: 'https://myfoodstory.com/momos-recipe/' },
      { cite: 'Simple Indian Recipes (Dahlia Twinkle), Momos (Indian dumplings)', url: 'https://simpleindianrecipes.com/momo.aspx' },
      { cite: 'FSANZ AUSNUT weight-change factors: cake-type desserts and puddings, steamed, +1%' },
    ],
  },
];
