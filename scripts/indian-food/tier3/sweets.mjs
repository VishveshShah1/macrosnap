// Tier 3, Punjabi sweets: pinni, panjiri, phirni, kada prasad, meethe chawal and kulfi. Read by
// scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier3/sweets.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (atta 120 g a cup, sugar 200 g a cup and 4.2 g a teaspoon, powdered sugar 120 g a cup, ghee 12.8 g a tablespoon
// and 0.8533 g a ml, milk 244 g a 240 ml cup so a litre is 1016.7 g, besan 92 g a cup, semolina 167 g a cup, cardamom
// 2.0 g and dry ginger 1.8 g a teaspoon, a pinch 0.4 g, a pinch of saffron 0.044 g); any other measure names its USDA
// food: almonds 1.2 g each and 143 g a cup whole (chopped almonds counted at the whole-kernel cup, as tier 2 does);
// pistachios 0.7 g a kernel and 123 g a cup; cashews 8.6 g a tablespoon (USDA dry-roasted cashews, 170571, the cashew
// entry with spoon measures) and 1.5 g each (assumed, as tier 1 does: USDA gives no count); raisins 0.52 g each (USDA 50
// raisins = 26 g) and 145 g a cup; saffron 0.7 g a teaspoon; heavy cream 238 g a cup; raw long-grain rice 185 g a cup.
// Golden raisins count as raisins and powdered sugar (bura) as sugar, as tier 2 does.
//
// Borrowed keys (defined in other group files, not redeclared here): gond and khoya_from_milk (tier1/sweets-2.mjs) and
// melon_seeds (tier2/raita-drinks.mjs). Gond, the edible acacia gum in pinni and panjiri, has no USDA entry: it is
// counted with tier 1's proxy, USDA's seed gums (guar, locust bean), a plant gum that is almost all soluble fibre. Melon
// seed kernels (magaz) are counted as tier 2's proxy, USDA's dried watermelon seed kernels.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

export const DISHES = [
  {
    id: 'pinni',
    name: 'Pinni',
    aliases: [
      'atta pinni', 'aata pinni', 'atte ki pinni', 'aate ki pinni', 'atte di pinni', 'aate di pinni', 'punjabi pinni',
      'pinni ladoo', 'pinni laddu', 'pinniyan', 'gond pinni', 'desi ghee pinni', 'ਪਿੰਨੀ', 'ਪਿੰਨੀਆਂ', 'ਆਟੇ ਦੀ ਪਿੰਨੀ', 'पिन्नी',
      'आटे की पिन्नी', 'पंजाबी पिन्नी', 'punjabi winter ladoo', 'pinni sweet',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: false, // sugar and jaggery are about 40% of the carbohydrate; the rest is atta, gum, nuts and raisins
    // Per 250 g atta, Cook with Manali's batch (A), which weighs everything; Indian Healthy Recipes (B) weighs everything
    // for 125 g atta, so it is scaled ×2. (Veg Recipes of India's pinni, also weighed, was not used: it fries its gum and
    // nuts in 3 tbsp of ghee and drains them on paper, so its listed ghee overstates what stays in.) In both, every gram
    // of ghee ends up in the pinni. Gond (edible gum), fried in the ghee: 60 g (A) and 25–50 g (B, the middle 37.5 g,
    // ×2 = 75 g); mean 67.5 g. Nuts: 30 g each of cashews, almonds and pistachios (A) and 18 g each (B, ×2 = 36 g); mean
    // 33 g each. Raisins: 30 g golden (A) and 8–10 g (B, the middle 9 g, ×2 = 18 g); mean 24 g. Melon seeds (magaz): 30 g
    // (A) and 15 g (B, ×2 = 30 g). Sweetener, each at half since each recipe uses one: A's 200 g sugar (ground) and B's
    // 100 g jaggery powder (×2 = 200 g). Cardamom: 1½ tsp (A, 3 g) and ½ tsp (B, 1 g ×2 = 2 g); mean 2.5 g. Dry ginger:
    // ½ tsp in both (0.9 g; B ×2 = 1.8 g); mean 1.35 g. B alone fries 1 tbsp fine semolina (optional, but cooked into
    // its pinni; 10.4 g ×2 = 20.9 g), at half. Left out: the ghee B uses to grease the hands.
    batch: [
      ['atta', 250], ['gond', 67.5], ['cashews', 33], ['almonds', 33], ['pistachios', 33], ['raisins', 24],
      ['melon_seeds', 30], ['sugar', 100], ['jaggery', 100], ['semolina', 10.45], ['cardamom', 2.5], ['dry_ginger', 1.35],
    ],
    cook: { bread: 'flour_sauteed' }, // the atta (and B's semolina) is roasted in the ghee
    // The ghee is structural: the atta is roasted in it and it holds the pinni together. Normal: 200 g (A, its own
    // weight of 1 cup) and ½ cup (B, its own weight, 115 g, ×2 = 230 g); the mean, 215 g. Heavy ×1.5 (assumed): no
    // sweet-shop pinni with measured ghee was found, and both chefs' published pinni use less than the home pair, Kunal
    // Kapur 300 g per 500 g atta (150 g per 250 g) and Ranveer Brar 500 g per kg (125 g per 250 g).
    fat: { type: 'ghee', g: 215, heavy_factor: 1.5 },
    yield: {
      water_g: 0,
      moisture_pct: 3.6,
      how: 'No water goes in and the atta is roasted dry in the ghee, so the pinni is taken to be 3.6% water, as USDA’s analysed plain shortbread (FDC 174967), the nearest food of flour, fat and sugar cooked dry (as tier 2’s atte ke ladoo).',
    },
    servings: [
      { unit: 'pinni', label: '1 pinni', g: 40, source: 'Cook with Manali: 18 pinnis from 250 g atta, each weighing about 40 g (weighed by the recipe)' },
      { unit: 'pinni', label: '1 small pinni', share: 1 / 25, source: 'Indian Healthy Recipes: 12–13 pinni (the middle, 12.5) from 125 g atta, 25 per 250 g' },
    ],
    estimated: 'The edible gum (gond, about a tenth of the pinni) has no USDA entry and is counted as guar and locust bean gum, so its fibre is a seed gum’s and the amino acids and manganese it was never measured for show as not measured; the melon seeds are counted as watermelon seed kernels.',
    sources: [
      { cite: 'Cook with Manali, Atta pinni: every ingredient weighed, 18 pinnis of about 40 g', url: 'https://www.cookwithmanali.com/atta-pinni/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Pinni recipe: every ingredient weighed', url: 'https://www.indianhealthyrecipes.com/pinni/' },
      { cite: 'Chef Kunal Kapur, Punjabi atta pinni (300 g ghee per 500 g atta) and Ranveer Brar, Pinni (500 g ghee per kg atta): leaner than the home pair, so not a heavy level', url: 'https://www.chefkunalkapur.com/recipe/atta-pinni/' },
      { cite: 'Ranveer Brar, Pinni (desi superfood)', url: 'https://ranveerbrar.com/recipes/pinni/' },
      { cite: 'USDA SR Legacy 174967, Cookies, shortbread, commercially prepared, plain: 3.6 g water per 100 g (the moisture)' },
    ],
  },

  {
    id: 'panjiri',
    name: 'Panjiri',
    aliases: [
      'panjeeri', 'panjri', 'atta panjiri', 'aata panjiri', 'atte ki panjiri', 'aate ki panjiri', 'atte di panjiri',
      'gond panjiri', 'gond ki panjiri', 'punjabi panjiri', 'ਪੰਜੀਰੀ', 'ਆਟੇ ਦੀ ਪੰਜੀਰੀ', 'पंजीरी', 'आटे की पंजीरी',
      'गोंद की पंजीरी', 'whole wheat panjiri', 'roasted wheat flour sweet',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: false, // the sugar is about 40% of the carbohydrate; the rest is atta, nuts and raisins
    // Per 120 g atta, Veg Recipes of India's batch (A), which weighs its cup of atta at 120 g and its sugar; Cook with
    // Manali (B) weighs everything for 250 g atta, so it is scaled ×0.48. Both roast the atta in ghee and stir in sugar
    // and nuts once it is off the heat. Sugar: ½ cup raw sugar (A, its own weight, 80 g) and ½ cup bura (B, its own
    // weight, 100 g, ×0.48 = 48 g); mean 64 g. Cashews: 15–18 (A, the middle 16.5, 24.75 g) and 38 g (B, ×0.48 =
    // 18.24 g); mean 21.5 g. Raisins: 15–18 (A, 16.5 at 0.52 g, 8.58 g) and 25 g golden (B, ×0.48 = 12 g); mean 10.29 g.
    // B alone stirs in 37 g almonds (×0.48 = 17.76 g) and 30 g gond fried in ghee (×0.48 = 14.4 g), each at half; and
    // ½ tsp cardamom (optional, 1 g ×0.48), at half.
    batch: [
      ['atta', 120], ['sugar', 64], ['cashews', 21.5], ['raisins', 10.29], ['almonds', 8.88], ['gond', 7.2],
      ['cardamom', 0.24],
    ],
    cook: { bread: 'flour_sauteed' }, // the atta is roasted in the ghee
    // The ghee is structural: the atta is roasted in it and it binds the crumbs. Normal: 4 tbsp (A, 51.2 g) and 157 g
    // (B: 2½ tbsp to fry the nuts and gum, 32 g, plus its own weighed 125 g for the atta; ×0.48 = 75.36 g); the mean,
    // 63.28 g. Heavy ×1.5 (assumed): no sweet-shop or festive panjiri with measured ghee was found (Ranveer Brar's
    // panjiri page lists the same quantities as his pinni, 500 g ghee per kg atta, leaner than this).
    fat: { type: 'ghee', g: 63.28, heavy_factor: 1.5 },
    yield: {
      water_g: 0,
      moisture_pct: 3.6,
      how: 'No water goes in and the atta is roasted dry in the ghee, so the panjiri is taken to be 3.6% water, as USDA’s analysed plain shortbread (FDC 174967), the nearest food of flour, fat and sugar cooked dry (as tier 2’s atte ke ladoo).',
    },
    servings: [
      { unit: 'cup', label: '¼ cup', share: 0.25 / (4 * 0.48), source: 'Cook with Manali: 4 cups of panjiri from 250 g atta, 1.92 cups per 120 g' },
      { unit: 'serving', label: '1 serving', share: 1 / 3, source: 'Veg Recipes of India: 3 servings from 120 g atta' },
    ],
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Panjiri recipe', url: 'https://www.vegrecipesofindia.com/panjiri-recipe/' },
      { cite: 'Cook with Manali, Panjiri recipe: every ingredient weighed, 4 cups from 250 g atta', url: 'https://www.cookwithmanali.com/panjiri-recipe/' },
      { cite: 'Ranveer Brar, Panjiri (500 g ghee per kg atta): leaner than the home pair, so not a heavy level', url: 'https://ranveerbrar.com/recipes/panjiri/' },
      { cite: 'USDA SR Legacy 174967, Cookies, shortbread, commercially prepared, plain: 3.6 g water per 100 g (the moisture)' },
    ],
  },

  {
    id: 'phirni',
    name: 'Phirni',
    aliases: [
      'firni', 'phirnee', 'chawal ki phirni', 'chawal ki firni', 'rice phirni', 'rice firni', 'kesar phirni', 'kesar firni',
      'zafrani phirni', 'punjabi phirni', 'ਫਿਰਨੀ', 'फिरनी', 'चावल की फिरनी', 'केसर फिरनी', 'ground rice pudding',
      'phirni pudding',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true, // added sugar and white rice are about 70% of the carbohydrate; the rest is milk sugar
    // Per 1 litre of full-fat milk (1016.7 g) with ¼ cup rice, the batch in both recipes: Veg Recipes of India (A) and
    // Fun Food Frolic (B), so nothing is scaled. Both grind the dried rice coarse and cook it in the milk. Rice: ¼ cup in
    // both (A basmati), USDA raw long-grain rice, 46.25 g. Sugar: ½ cup in both (100 g). Almonds: 10–12 (A, the middle
    // 11, 13.2 g; it keeps a few back for the top, not subtracted) and 2 tbsp (B, ground into the milk; 17.9 g at the
    // whole-kernel cup); mean 15.54 g. Pistachios: 10–12 (A, 7.7 g) and 2 tbsp (B, 15.4 g); mean 11.54 g. Cardamom: ½ tsp
    // (A, 1 g) and 1 tsp (B, 2 g); mean 1.5 g. Saffron: 12–15 strands (A, a pinch, 0.044 g) and ½ tsp (B, 0.35 g); mean
    // 0.197 g. Left out: A's rose or kewra water and the nuts both scatter on top. (Indian Healthy Recipes' phirni,
    // also fetched, has the same rice and milk but only garnishes with its nuts; it was not used because neither it nor
    // A says how far the milk is boiled down, and B does.)
    batch: [
      ['milk', 1016.7], ['rice', 46.25], ['sugar', 100], ['almonds', 15.54], ['pistachios', 11.54], ['cardamom', 1.5],
      ['saffron', 0.197],
    ],
    // The milk is boiled down to about half and the rice then cooked in it until thick: USDA's 1-hour heated-milk class
    // (assumed, as kheer and rabri); the rice is eaten with the milk it cooked in.
    cook: { dairy: 'milk_1h', grain: 'rice_water_used' },
    fat: null, // no fat is cooked on
    yield: {
      water_g: 0,
      loss_pct: 41.96,
      how: 'B simmers the litre of milk until it is reduced to almost half before the rice goes in, then cooks on until the phirni is thick; A cooks until it thickens and gives no volume. So about 500 ml of water, 500 g, is taken to boil off: 41.96% of everything in the pot (1191.7 g). The cooking after the rice goes in is not counted, so the true loss is somewhat larger and the phirni a little richer. Cross-check: taking it at the 67.4% water of USDA’s analysed arroz con leche (SR Legacy 168063), as kheer does, would leave about 890 g instead of 692 g, about 150 kcal per 100 g instead of about 190: less boiled down than B describes. Hebbar’s Kitchen gives the yield of its leaner phirni (1 litre of milk, 2 tbsp rice) as “2 cups”, in line with a reduction to about half if that is the volume.',
    },
    servings: [
      katori(211, 'about 1.05 g/ml, judged as for kheer: USDA arroz con leche, a rice pudding of milk boiled down, is 253 g a cup'),
      { unit: 'serving', label: '1 bowl', share: 1 / 4, source: 'Veg Recipes of India and Fun Food Frolic: 4 servings from 1 litre milk' },
    ],
    estimated: 'How far the milk is boiled down sets every number per 100 g; the reduction to about half rests on one recipe, and a phirni cooked thicker is richer per bowl.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Phirni (Punjabi firni)', url: 'https://www.vegrecipesofindia.com/phirni-recipe-punjabi-phirni-recipe/' },
      { cite: 'Fun Food Frolic, Traditional phirni recipe: milk reduced to almost half before the rice', url: 'https://www.funfoodfrolic.com/rice-phirni-recipe-how-to-make-rice-phirni/' },
      { cite: 'Hebbar’s Kitchen, Phirni (firni, rice phirni): its recipe card gives the servings from 1 litre milk as “2 cups” (a loose cross-check)', url: 'https://hebbarskitchen.com/phirni-recipe-firni-recipe-rice-phirni/' },
      { cite: 'USDA SR Legacy 168063, Restaurant, Latino, arroz con leche (rice pudding): 67.4 g water per 100 g (cross-check), 253 g a cup (the katori)' },
    ],
  },

  {
    id: 'kada-prasad',
    name: 'Kada prasad',
    aliases: [
      'karah prasad', 'karah parshad', 'karah prashad', 'kara prasad', 'kadah prasad', 'kada prashad', 'karha prasad',
      'kada parshad', 'gurdwara prasad', 'gurudwara prasad', 'gurdwara halwa', 'gurudwara wala halwa', 'ਕੜਾਹ ਪ੍ਰਸ਼ਾਦ',
      'ਕੜਾਹ ਪਰਸ਼ਾਦ', 'कड़ा प्रसाद', 'कड़ाह प्रसाद', 'कड़ा प्रशाद', 'gurdwara atta halwa', 'sikh karah prasad',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true, // the sugar is about 70% of the carbohydrate
    // Per 1 cup (120 g) atta, the batch in both recipes: Veg Recipes of India (A, which weighs the cup at 120 g and the
    // sugar at 200 g) and Maayeka (B), so nothing is scaled. Both are the gurdwara rule of one cup each of atta, ghee
    // and sugar: equal cups, not equal weights (120 g atta, 204.8 g ghee, 200 g sugar). Sugar 1 cup in both (200 g),
    // dissolved in 3 cups of water in both. B alone roasts 1 tbsp besan with the atta (USDA 92 g a cup, 5.75 g) and adds
    // ¼ tsp cardamom (0.5 g), each at half.
    //
    // Against tier 1's ghau no sheero (the everyday atta halwa): per 120 g atta, the sheero has 109 g ghee and about
    // 187 g jaggery and sugar, cooked with 426 g water and counted as boiled down by only 12% (Bognár's semolina
    // pudding), so it is built at 279 kcal per 100 g; kada prasad has nearly twice the ghee (204.8 g) and is cooked
    // until it leaves the pan and lets out the ghee, counted at an analysed halwa's water, so it comes out near 430. Part
    // of that gap is the ghee and part is the yield method: the same batch at the sheero's 12% boil-off would read about
    // 270 kcal.
    batch: [['atta', 120], ['sugar', 200], ['besan', 2.875], ['cardamom', 0.25]],
    cook: { bread: 'flour_sauteed', flour: 'flour_sauteed' }, // the atta and besan are roasted in the ghee
    // The ghee is structural: the atta is roasted in it until dark golden and it holds the halwa together. Normal: 1 cup
    // in both (204.8 g). Heavy: Ranveer Brar's kada prasad, tagged on his site as a festival recipe, roasts 1 cup of
    // atta in 1¼ cups of ghee (256 g; his note still calls for equal parts, so his list is taken as written).
    fat: { type: 'ghee', g: 204.8, heavy_g: 256 },
    yield: {
      water_g: 720,
      moisture_pct: 26.0,
      how: 'Both recipes cook the halwa until it comes together, leaves the sides of the pan and lets out the ghee, so the end point sets the yield, not the 3 cups of water (720 g) that went in (Ranveer Brar reaches the same end point with 1 cup). Taken to be 26.0% water, as the halwa cooked from the wheat-based multigrain halwa mix of Itagi et al. 2013 (Table 4: 26.0 ± 0.38%, AOAC), cooked with ghee until chewy, the nearest analysed halwa found (assumed: a much leaner multigrain halwa, about 8% fat, applied as eaten to this one, as tier 2’s moong dal halwa does).',
    },
    servings: [
      { unit: 'serving', label: '1 serving', share: 1 / 6, source: 'Veg Recipes of India and Maayeka: 6 servings from 1 cup atta' },
      { unit: 'serving', label: '1 small serving', share: 1 / 8, source: 'Piping Pot Curry: 4 servings from ½ cup atta, 8 per cup' },
    ],
    estimated: 'The water left uses a lab-analysed halwa made from a wheat-based multigrain mix, with about a quarter of this fat; no analysis of kada prasad was found. A softer kada prasad holds more water and fewer calories per 100 g.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Kada prashad (gurdwara karah prasad)', url: 'https://www.vegrecipesofindia.com/kada-prashad-recipe/' },
      { cite: 'Maayeka (Anjana Chaturvedi), Kada prashad (aate ka halwa)', url: 'https://maayeka.com/2015/10/kada-prashad-aate-ka-halwa-wheat-flour-halwa.html' },
      { cite: 'Ranveer Brar, Kada prasad (1¼ cups ghee to 1 cup atta; tagged Festival Special): heavy ghee', url: 'https://ranveerbrar.com/recipes/kada-prasad/' },
      { cite: 'Itagi, Singh, Indiramma and Prakash 2013, Shelf stable multigrain halwa mixes, J Food Sci Technol 50(5):879, doi:10.1007/s13197-011-0423-z (Table 4: moisture of the halwa cooked from the wheat-based multigrain mix)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3722393/' },
      { cite: 'Piping Pot Curry, Atta halwa (kada prasad): the smaller serving', url: 'https://pipingpotcurry.com/aate-ka-halwa-kada-prasad/' },
    ],
  },

  {
    id: 'meethe-chawal',
    name: 'Meethe chawal',
    aliases: [
      'meethe chaawal', 'mithe chawal', 'meetha chawal', 'mitha chawal', 'mithe chaul', 'meethe chawal zarda', 'zarda',
      'zarda pulao', 'zarda rice', 'kesar chawal', 'kesariya chawal', 'ਮਿੱਠੇ ਚੌਲ', 'ਜ਼ਰਦਾ', 'मीठे चावल', 'मीठा चावल',
      'ज़र्दा', 'जर्दा पुलाव', 'केसरिया चावल', 'sweet saffron rice', 'indian sweet rice', 'saffron sweet rice', 'modur pulav', 'gur ke chawal', 'jaggery rice'],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true, // white rice and added sugar are nearly all the carbohydrate
    // Per ½ cup (92.5 g) raw basmati, Veg Recipes of India's batch (A; USDA raw long-grain rice 185 g a cup); Spice Up
    // the Curry (B) uses ¾ cup, so it is scaled ×⅔. Both soak the rice, cook it in twice its volume of water until the
    // water is taken up, then cook it with the sugar until the syrup dries into the grains. Sugar: ½ cup (A, 100 g) and
    // ⅔ cup (B, 133.3 g ×⅔ = 88.9 g); mean 94.44 g. Almonds: 8 (A, 9.6 g) and 2 tbsp chopped (B, 17.9 g ×⅔ = 11.9 g);
    // mean 10.76 g. Cashews: 8 (A, 12 g) and 2 tbsp chopped (B, 17.2 g ×⅔ = 11.5 g); mean 11.73 g. Pistachios: 8 (A,
    // 5.6 g) and 1 tbsp chopped (B, 7.7 g ×⅔ = 5.1 g); mean 5.36 g. A alone adds 10–12 raisins (11, 5.72 g), at half.
    // Cardamom: ¾ tsp (A, 1.5 g) and ½ tsp (B, 1 g ×⅔ = 0.67 g); mean 1.08 g. Saffron: ⅛ tsp (A, 0.0875 g) and ¼ tsp (B,
    // 0.175 g ×⅔ = 0.117 g); mean 0.102 g. Left out: whole cloves (5–6 in A, 2 in B) and B's black cardamom, cooked in and
    // not eaten, and B's 1 tsp rose water.
    batch: [
      ['rice_cooked', 92.5], ['sugar', 94.44], ['almonds', 10.76], ['cashews', 11.73], ['pistachios', 5.36],
      ['raisins', 2.86], ['cardamom', 1.08], ['saffron', 0.102],
    ],
    // No retention class to map: the rice counts as USDA's own cooked rice, and the rest goes in raw or nearly so.
    // The ghee the rice is cooked in: 3 tbsp (A, 38.4 g, spread in the pan before the rice and sugar) and 2 tbsp (B,
    // 25.6 g ×⅔ = 17.07 g, the rice fried in it first); the mean, 27.73 g. It flavours the rice rather than holding a
    // sweet together, so heavy is ×2 (assumed: no published restaurant or caterer zarda with measured ghee was found).
    fat: { type: 'ghee', g: 27.73, heavy_factor: 2 },
    yield: {
      factor: 1,
      of: ['rice_cooked'],
      water_g: 263.1,
      how: 'The rice counts at USDA’s own cooked weight, as tier 2’s jeera rice (100 g raw to about 281 g by energy; Bognár 2002 gives long-grain polished rice stewed 2.94). The water (1 cup in A; 1½ cups in B, ×⅔; 240 g) plus the soak water the rice brings in (25% of its weight, assumed as RECIPE-SPEC does: 23.1 g) is what the rice takes up, inside that cooked weight; the sugar, nuts and spices keep their weight. The syrup both recipes cook dry may take a little more water off than the cooked rice alone loses (not counted).',
    },
    servings: [
      katori(134, 'about 0.67 g/ml as USDA cooked long-grain rice (158 g a cup), as tier 2’s jeera rice'),
      { unit: 'serving', label: '1 serving', share: 1 / 3, source: 'Veg Recipes of India: 3 servings from ½ cup rice' },
    ],
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Zarda (meethe chawal, Indian sweet rice)', url: 'https://www.vegrecipesofindia.com/zarda-pulao-recipe/' },
      { cite: 'Spice Up the Curry (Kanan Patel), Meethe chawal (zarda rice)', url: 'https://www.spiceupthecurry.com/meethe-chawal-recipe-zarda-rice/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): rice, long corn, polished, stewed, 2.94 (cross-check of the cooked rice)' },
      { cite: 'USDA SR Legacy 169757, Rice, white, long-grain, regular, unenriched, cooked without salt: 1 cup = 158 g (the katori)' },
    ],
  },

  {
    id: 'kulfi',
    name: 'Kulfi',
    aliases: [
      'malai kulfi', 'kulfi malai', 'matka kulfi', 'kesar pista kulfi', 'badam pista kulfi', 'punjabi kulfi',
      'ਕੁਲਫੀ', 'ਕੁਲਫ਼ੀ', 'ਮਲਾਈ ਕੁਲਫੀ', 'कुल्फी', 'मलाई कुल्फी', 'मटका कुल्फी', 'kulfi ice cream', 'malai kulfi ice cream',
      'indian ice cream', 'kulfi stick'],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true, // the added sugar is over half the carbohydrate; the rest is milk sugar
    // Per 1 litre of full-fat milk (1016.7 g), the batch in both recipes: Veg Recipes of India's malai kulfi (A) and
    // Spice Up the Curry's (B, "1 litre or 4¼ cups"), so nothing is scaled. Both boil the milk down to a third of its
    // volume, then stir in the sugar, cream and nuts. Sugar: 70 g (A, its own weight) and ⅓ cup (B, 66.7 g); mean
    // 68.35 g. Cream: ½ cup heavy whipping cream in both (USDA fluid heavy cream 238 g a cup: 119 g; A also allows a
    // lighter cream). Almonds: 10 (A, 12 g) and 4–5 sliced (B, the middle 4.5, 5.4 g); mean 8.7 g. Pistachios: 12–14 (A,
    // the middle 13, 9.1 g) and 4–5 (B, 3.15 g); mean 6.125 g. A alone stirs in 10 cashews (15 g) and a pinch of saffron,
    // each at half. Cardamom ¼ tsp in both (0.5 g). B alone adds 2 tbsp khoya, weighed at Veg Recipes of India's own
    // weighing of mawa on its basic kulfi page (3.5–4 tbsp = 75–80 g, the middles: 20.67 g a tbsp), 41.33 g, at half,
    // built from milk (tier 1's khoya_from_milk). Left out: the rose or kewra water in both and A's nuts on top
    // (optional garnish).
    batch: [
      ['milk', 1016.7], ['sugar', 68.35], ['cream', 119], ['almonds', 8.7], ['pistachios', 6.125], ['cashews', 7.5],
      ['khoya_from_milk', 20.67], ['cardamom', 0.5], ['saffron', 0.022],
    ],
    // B boils the milk down in 35–40 minutes and simmers 5 more with the sugar and khoya; A gives no time: USDA's
    // 30-minute heated-milk class (assumed), and the 1-hour class for the khoya (milk boiled down that long, as tier 2's
    // gajar ka halwa). The cream goes in at the end and is brought to one boil (A) or stirred in off the heat (B):
    // USDA's 10-minute heated-milk class.
    cook: { dairy: 'milk_30min' },
    rf: { cream: 'milk_heated', khoya_from_milk: 'milk_1h' },
    fat: null, // no fat is cooked on: the cream and the milk's own fat are base
    yield: {
      water_g: 0,
      loss_pct: 53.44,
      how: 'Both recipes boil their litre of milk down to a third of its volume before the rest goes in (A and B both say so), so about 666.7 ml of water, 666.7 g, boils off: 53.44% of everything that goes into the pot (1247.5 g). As for rabri, the few millilitres the sugar, cream and nuts add after the milk is reduced are not counted against the loss.',
    },
    servings: [
      { unit: 'kulfi', label: '1 kulfi', share: 1 / 6, source: 'Spice Up the Curry: 6 kulfi from 1 litre milk' },
      { unit: 'kulfi', label: '1 large kulfi', share: 1 / 4, source: 'Veg Recipes of India: 4 servings from 1 litre milk' },
    ],
    estimated: 'The water left is set by the recipes’ own end point (milk boiled down to a third), not a lab analysis; a kulfi boiled down further is richer per 100 g.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Malai kulfi (with saffron and pistachios): milk reduced to a third', url: 'https://www.vegrecipesofindia.com/malai-kulfi-recipe/' },
      { cite: 'Spice Up the Curry (Kanan Patel), Malai kulfi: milk reduced to a third', url: 'https://www.spiceupthecurry.com/malai-kulfi-recipe/' },
      { cite: 'Veg Recipes of India, Kulfi recipe (basic kulfi): 3.5–4 tbsp mawa weighed at 75–80 g (the khoya’s tablespoon)', url: 'https://www.vegrecipesofindia.com/kulfi-recipe-basic-kulfi-recipe/' },
      { cite: 'USDA SR Legacy 170859, Cream, fluid, heavy whipping: 1 cup = 238 g' },
    ],
  },
];
