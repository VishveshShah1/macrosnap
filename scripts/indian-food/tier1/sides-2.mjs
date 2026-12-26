// Tier 1, Gujarati: chilli pickle, papads and drinks. Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier1/sides-2.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md
// (oil 13.6 g a tablespoon, salt 6 g and sugar 4.2 g a teaspoon, milk 244 g a cup, cups of 240 ml); any other
// measure names its USDA food. Whole spices, leaves and tea leaves that a recipe strains out are not eaten, so they
// are left out of the batch and named in the comment.

export const NEW_INGREDIENTS = {
  papad: { fdc: 168106, water: 3.49, rf: 'flour' }, // Papad (USDA SR Legacy, analysed uncooked: urad dal wafer)
};

export const DISHES = [
  {
    id: 'rai-na-marcha',
    name: 'Rai na marcha',
    aliases: [
      'rai marcha', 'raiwala marcha', 'rai wala marcha', 'raita marcha', 'athela marcha', 'aathela marcha',
      'marcha nu athanu', 'instant chilli pickle', 'green chilli pickle', 'mustard chilli pickle', 'rai wali mirch',
      'hari mirch ka achar', 'green chillies with mustard', 'રાઈ ના મરચાં', 'રાઈવાળા મરચાં', 'આથેલા મરચાં', 'राई वाली मिर्च', 'हरी मिर्च का अचार',
    ],
    group: 'Chutneys, pickles and sides',
    processing: 'whole', // made fresh at home and eaten within days, not a shelf-stable pickle
    refined_carbs: false,
    // Per 250 g green chillies, Binjal's VEG Kitchen's batch (A), which weighs them; Maayeka (B, 325 g, also weighed)
    // is scaled ×0.769. Split mustard (rai kuria): 1½ tbsp (A) and 6 tbsp (B), at USDA's ground mustard tablespoon
    // (6.3 g). Fennel: 1 tsp (A) and 1½ tbsp (B), USDA whole fennel 2.0 g a tsp and 5.8 g a tbsp. Turmeric: 2 tsp (A;
    // its extra ¼ tsp for the tempering is optional and left out) and 1 tsp (B). A alone: ½ tbsp split fenugreek
    // (USDA 11.1 g a tbsp) and the juice of 1 lime (USDA: one lime yields 44 g); B alone: 5 tbsp lemon juice (USDA
    // 244 g a cup); each at half. Salt: B's 30 g (A gives no amount, so B's is used for both). B salts the chillies
    // and pours off the liquid they release before mixing; how much salt leaves with it isn't measured, so all of it
    // is counted (assumed: sodium may be a little high). Left out: hing (¼ tsp in each).
    batch: [
      ['green_chilli', 250], ['mustard_seed', 19.26], ['fennel_seed', 4.35], ['fenugreek_seed', 2.78],
      ['turmeric', 4.15], ['lime_juice', 22], ['lemon_juice', 29.33], ['salt', 23.1],
    ],
    cook: { veg: 'none' }, // the chillies stay raw; only the oil and the spices in it are heated
    // The oil, heated with the mustard and poured over: 2 tbsp mustard oil (A, 27.2 g) and 4 tbsp oil (B, 54.4 g,
    // ×0.769 = 41.8 g); the mean, 34.5 g. The recipes name different oils: B's unnamed oil is counted as groundnut
    // oil, the Gujarati default, and A's mustard oil would change only the fatty acids. Heavy is ×2 (assumed: no
    // published figure for a shop or caterer's chilli pickle found).
    fat: { type: 'groundnut_oil', g: 34.5, heavy_factor: 2 },
    yield: {
      water_g: 0,
      loss_pct: 0,
      how: 'Nothing is cooked: the batch weighs what goes in. B pours off the liquid the salted chillies release (not measured) and A pours off nothing, so no loss is counted (assumed).',
    },
    servings: [
      { unit: 'chamchi', label: '1 chamchi (teaspoon)', g: 5, source: 'USDA SR Legacy: hot dog pickle relish, 1 tbsp = 15 g, so 1 tsp = 5 g (chopped pickle in mustard)' },
      { unit: 'chamcho', label: '1 tablespoon', g: 15, source: 'USDA SR Legacy: hot dog pickle relish, 1 tbsp = 15 g' },
    ],
    sources: [
      { cite: "Binjal's VEG Kitchen (Binjal Pandya), Instant green chilli pickle (athela marcha)", url: 'https://binjalsvegkitchen.com/instant-green-chilli-pickle/' },
      { cite: 'Maayeka (Anjana Chaturvedi), Raita marcha (athela marcha)', url: 'https://maayeka.com/2018/09/athela-marcha.html' },
    ],
  },

  {
    id: 'papad-roasted',
    name: 'Papad, roasted',
    aliases: [
      'papad', 'roasted papad', 'papad roasted', 'shekelo papad', 'sekelo papad', 'shekela papad', 'urad papad',
      'udad papad', 'urad dal papad', 'lijjat papad', 'papadum', 'papadam', 'pappad', 'roasted papadum',
      'flame roasted papad', 'પાપડ', 'શેકેલો પાપડ', 'पापड़', 'पापड', 'भुना पापड़',
    ],
    group: 'Chutneys, pickles and sides',
    processing: 'processed',
    refined_carbs: false,
    // A bought urad papad, roasted dry: over the flame or in the microwave (Archana's Kitchen) or on a hot tawa
    // (J Cooking Odyssey); neither uses oil or ghee. A batch of 10 papads at USDA FNDDS's 9 g a papad. USDA analysed
    // papad itself (168106), so the dish is that food, roasted.
    batch: [['papad', 90]],
    cook: { flour: 'flour_baked' }, // dry heat, as on the tawa
    fat: null,
    yield: {
      water_g: 0, moisture_pct: 3.49,
      how: 'USDA’s own roasted papad: FNDDS 2021-2023 “Papad, grilled or broiled” (FDC 2707429) is the analysed papad (3.49% water) with a moisture change of 0%, so roasting is taken to leave its weight as it is.',
    },
    servings: [
      { unit: 'papad', label: '1 papad', share: 1 / 10, source: 'USDA FNDDS 2021-2023 (FDC 2707429): 1 papad = 9 g' },
      { unit: 'papad', label: '1 large papad', share: 14.2 / 90, source: 'Jaimin black pepper papad label: 2 papads = 28.35 g (Open Food Facts 8906077360660), 14.2 g each' },
    ],
    sources: [
      { cite: "Archana's Kitchen, How to roast a papad", url: 'https://archanaskitchen.com/how-to-roast-papad' },
      { cite: 'J Cooking Odyssey, Easy poppadoms (dry tawa method)', url: 'https://www.jcookingodyssey.com/?p=21280' },
      { cite: 'USDA SR Legacy 168106, Papad (uncooked, analysed: 3.49% water)' },
      { cite: 'USDA FNDDS 2021-2023, Papad, grilled or broiled (FDC 2707429): moisture change 0%; 1 papad = 9 g', url: 'https://fdc.nal.usda.gov/food-details/2707429/nutrients' },
      { cite: 'Open Food Facts 8906077360660, Jaimin black pepper papad: serving 2 papads = 28.35 g' },
    ],
  },

  {
    id: 'papad-fried',
    name: 'Papad, fried',
    aliases: [
      'fried papad', 'papad fried', 'talelo papad', 'talela papad', 'fried urad papad', 'fried papadum', 'poppadom',
      'poppadoms', 'pappadum', 'pappadums', 'fried poppadom', 'ready to eat poppadoms', 'તળેલો પાપડ', 'तला पापड़',
      'तला हुआ पापड़', 'papad fry'],
    group: 'Chutneys, pickles and sides',
    processing: 'processed',
    refined_carbs: false,
    // A bought urad papad deep-fried for a few seconds (J Cooking Odyssey: 6 papads in 2 cups of oil; Krumpli: 4 in
    // 1 cm of oil in a 28 cm pan). A batch of 10 papads at USDA FNDDS's 9 g a papad.
    batch: [['papad', 90]],
    cook: { flour: 'flour_sauteed' },
    // Deep-fried: the fried papad's TOTAL fat, % of the weight as eaten. Six figures, each a separate product or
    // sample set: labels of plain ready-to-eat poppadoms, the same urad (black gram) wafer fried in rapeseed oil,
    // Sharwood's 19.8 (Open Food Facts 5000197541893), Tesco 21.25 (5054402114105; Lidl 20608118 has the identical
    // panel and is counted once), Bilash/Aldi 21.0 (4088600260280; its second barcode 4061461839314 is the same panel),
    // Sainsbury's 20.0 (00109840) and Marks & Spencer 19.0 (00132619); and Gaikwad et al. 2022, who fried sun-dried
    // urad papads at home-style 170–180 °C and measured 30.02% fat by Soxhlet. Their formula divides by the dry
    // matter, so that figure is taken as dry basis (inferred: the paper doesn't say), 28.57% as eaten at the fried
    // papads' 4.84% water. Normal is the mean, 21.6; light the lowest, 19.0 (M&S); heavy the highest, 28.57
    // (Gaikwad: a wetter, sun-dried papad takes up more oil, as many home papads do). Left out: mini poppadoms
    // (potato snack pellets), a Tesco panel with no ingredients, an Asda panel whose energy doesn't add up, and
    // Awesome Foods poppadoms (dehydrated, not fried).
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 19.0, normal: 21.6, heavy: 28.57 } },
    yield: {
      water_g: 0, moisture_pct: 1.86,
      how: 'A fried papad is taken to be 1.86% water, USDA’s analysed potato chips (FDC 169677), the closest thin fried snack (assumed). Gaikwad et al. measured 4.84% in fried papad, but theirs went into the oil at 13.35% water; USDA’s papad is 3.49% before frying, and frying can’t add water. Had it kept the same share of its water as Gaikwad’s papads (about 47%), it would be near 1.4%.',
    },
    servings: [
      { unit: 'papad', label: '1 papad', share: 1 / 10, source: 'USDA FNDDS 2021-2023 (FDC 2707429): 1 papad = 9 g before frying' },
      { unit: 'papad', label: '1 large papad', share: 14.2 / 90, source: 'Jaimin black pepper papad label: 2 papads = 28.35 g before frying (Open Food Facts 8906077360660)' },
    ],
    estimated: 'The fat leans on factory-fried poppadom labels (five of six figures, 19–21%); a papad fried at home and not drained well is nearer heavy.',
    sources: [
      { cite: 'J Cooking Odyssey, Easy poppadoms (fried)', url: 'https://www.jcookingodyssey.com/?p=21280' },
      { cite: 'Krumpli (Brian Jones), How to cook poppadoms, 4 methods (fried)', url: 'https://www.krumpli.co.uk/wprm_print/how-to-cook-poppadoms-4-methods' },
      { cite: 'Gaikwad, Pare and Sunil, J Food Sci Technol 2022;59(2):625–635, doi:10.1007/s13197-021-05050-3 (sun-dried fried papad: 30.02% oil, 4.84% water)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8814218/' },
      { cite: 'Open Food Facts labels of plain ready-to-eat poppadoms: 5000197541893 Sharwood’s, 5054402114105 Tesco, 4088600260280 Bilash (Aldi), 00109840 Sainsbury’s, 00132619 Marks & Spencer' },
      { cite: 'USDA SR Legacy 169677, Snacks, potato chips, plain, salted (1.86% water), for the moisture' },
      { cite: 'USDA FNDDS 2021-2023, Papad, grilled or broiled (FDC 2707429): 1 papad = 9 g', url: 'https://fdc.nal.usda.gov/food-details/2707429/nutrients' },
    ],
  },

  {
    id: 'khichiya-papad-roasted',
    name: 'Khichiya papad, roasted',
    aliases: [
      'khichiya', 'khichia', 'khichiya papad', 'khichia papad', 'roasted khichiya', 'roasted khichiya papad',
      'rice papad', 'roasted rice papad', 'chokha na papad', 'chokha papad', 'chawal papad', 'chawal ke papad',
      'rice papadum', 'ખીચીયા', 'ખીચીયા પાપડ', 'ચોખાના પાપડ', 'खीचिया पापड़', 'चावल के पापड़',
    ],
    group: 'Chutneys, pickles and sides',
    processing: 'processed',
    refined_carbs: true, // white rice flour
    // Rebuilt from the dough: per cup (USDA 158 g) of rice flour, Hebbar's Kitchen's batch (B); Sanjeev Kapoor (A,
    // 2 cups) is scaled ×½. Sesame: ½ tsp (B) and 2 tsp (A; USDA 9 g a tbsp). B alone: ½ tsp cumin seed (USDA 2.1 g a
    // tsp), at half. A alone, each at half: 3 green chillies (4 g each; its method says 10, the list 3, and the list is
    // used), 2 tsp papad khar, counted as baking soda (USDA 4.6 g a tsp; assumed: papad khar is mostly sodium
    // carbonate), and 2–3 tbsp oil kneaded into the steamed dough (the middle, 2½ tbsp, 34 g), part of the base.
    // Salt: B's ½ tsp (3 g); A says "to taste", so B's is used for both. Left out: A's 1 tsp ajwain (½ g at half, no
    // USDA entry) and B's pinch of hing. A deep-fries its khichiya; this line is them roasted, with no fat added.
    batch: [
      ['rice_flour', 158], ['sesame', 2.25], ['cumin', 0.53], ['green_chilli', 3], ['baking_soda', 2.3],
      ['oil_in_dough', 8.5], ['salt', 3],
    ],
    cook: { flour: 'flour_baked', veg: 'veg_boiled' }, // dough cooked in water, sun-dried, then roasted
    fat: null,
    yield: {
      moisture_pct: 3.49,
      how: 'A roasted khichiya is taken to be 3.49% water, USDA’s roasted urad papad (FNDDS 2707429, the analysed papad with no moisture change), the closest analysed roasted papad (assumed for a rice papad; USDA’s puffed rice cakes are 5.8%).',
    },
    servings: [
      { unit: 'serving', label: '1 serving (about 1 khichiya)', share: 1 / 15, source: "Hebbar's Kitchen: 15 servings from 1 cup rice flour (taken as one papad each, assumed)" },
      { unit: 'serving', label: '1 serving (28 g)', g: 28.35, source: 'Balaji Wafers khichiya papad label: serving 28.35 g (Open Food Facts 8906010504878)' },
    ],
    estimated: 'Papad khar is counted as baking soda, which carries less sodium than sodium carbonate, so sodium may be a little low. The moisture is USDA’s urad papad’s, not a measured rice papad’s.',
    sources: [
      { cite: 'Sanjeev Kapoor, Khichiya papad (SK Khazana)', url: 'https://www.sanjeevkapoor.com/Recipe/Khichiya-Papad-SK-Khazana.html' },
      { cite: "Hebbar's Kitchen, Rice papad (khichiya papad)", url: 'https://hebbarskitchen.com/wprm_print/papad-recipe-papadum-recipe-how-to-make-rice-papad-recipe?wprm_public_post=40935' },
      { cite: 'USDA FNDDS 2021-2023, Papad, grilled or broiled (FDC 2707429): moisture change 0%, for the moisture', url: 'https://fdc.nal.usda.gov/food-details/2707429/nutrients' },
      { cite: 'Open Food Facts 8906010504878, Balaji Wafers khichiya papad (rice flour 97%, 2.9 g fat per 100 g): serving 28.35 g' },
    ],
  },

  {
    id: 'masala-chai',
    name: 'Masala chai',
    aliases: [
      'chai', 'masala tea', 'masala chai with milk', 'masala chai with milk and sugar', 'chai with milk', 'indian chai', 'indian masala tea', 'milk tea',
      'gujarati chai', 'adrak elaichi chai', 'masala wali chai', 'ચા', 'મસાલા ચા', 'चाय', 'मसाला चाय', 'gur wali chai', 'gud wali chai'],
    group: 'Drinks',
    processing: 'whole',
    refined_carbs: false, // the milk's lactose is more of the carbohydrate than the added sugar
    // Per 2 cups of milk (488 g), Foodviva's batch (A); Herbivore Cucina (B, 1 cup milk) is scaled ×2. Water: ¼ cup (A)
    // and 1¼ cups (B, ×2 = 600 g); the mean, 330 g, counted as brewed tea, since the tea leaves steep in it and are
    // strained out. Sugar: 3 tsp (A) and 2 tsp (B, marked optional but part of the dish; ×2), at 4.2 g a tsp. Left out,
    // because both recipes strain the chai: the tea leaves (2 tsp, A; 3 tsp, B), ginger (½ inch, A; 1 tsp grated, B),
    // A's cardamom pod, clove and half cinnamon stick, and B's lemongrass and 1 tsp chai masala.
    batch: [['milk', 488], ['tea_brewed', 330], ['sugar', 14.7]],
    cook: { dairy: 'milk_heated' },
    fat: null,
    yield: {
      water_g: 0, // the water is already in the batch, as brewed tea
      loss_pct: 14,
      how: 'Everything less 14%: Bognár 2002 gives black tea, infused about 4 minutes and strained, 0.86 of the tea and water as the drinkable part. Chai boils a little longer and is half milk, so applying it to the whole pot is an assumption.',
    },
    servings: [
      { unit: 'cup', label: '1 cup', g: 240, source: 'Both recipes pour 2 cups from about 550 g of milk, water and sugar; less 14% boiled off, about 240 g a cup (USDA: brewed tea, 8 fl oz = 237 g)' },
      { unit: 'cup', label: '1 small cup (6 fl oz)', g: 178, source: 'USDA SR Legacy: brewed tea, 6 fl oz = 178 g' },
    ],
    sources: [
      { cite: 'Foodviva (Foram), Masala chai', url: 'https://foodviva.com/tea-recipes/masala-chai-recipe' },
      { cite: 'Herbivore Cucina, Masala chai', url: 'https://herbivorecucina.com/masala-chai/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): black tea, infusion, edible part 0.86' },
    ],
  },

  {
    id: 'limbu-sharbat',
    name: 'Limbu sharbat',
    aliases: [
      'limbu sarbat', 'limbu nu sharbat', 'limbu pani', 'nimbu sharbat', 'nimbu sarbat', 'nimbu pani', 'nimbu paani',
      'lemon sharbat', 'lime sharbat', 'indian lemonade', 'sweet lemon water', 'લીંબુ શરબત', 'લીંબુનું શરબત',
      'नींबू पानी', 'नींबू शरबत', 'निम्बू पानी',
    ],
    group: 'Drinks',
    processing: 'whole',
    refined_carbs: true, // the carbohydrate is almost all added sugar
    // Per 2 tbsp lemon juice (USDA 244 g a cup: 30.5 g), Foodviva's glass pair (A); Home Cooking Collective (B, ¾ cup
    // juice) is scaled ×⅙. Both recipes squeeze lemons, so the juice is lemon juice (Indian limbu is used either
    // way; USDA's lemon and lime juices are near alike). Sugar: 2 tbsp (A, 25.2 g) and ¼ cup in B's syrup (50 g, ×⅙
    // = 8.3 g). Salt: A's ½ tsp (3 g) and B's pinch, taken as USDA's dash (0.4 g, ×⅙ = 0.07 g); the mean, 1.5 g.
    // (B's pinch is an amount for four glasses; carrying A's 3 g into B's much smaller scaled batch would make the
    // drink saltier than either recipe's own glass.) Water: 500 ml (A) and B's ¼ cup syrup water plus 2 cups (540 g,
    // ×⅙ = 90 g); the mean, 295 g. Left out: A's optional pinch of pepper, the cardamom and mint B strains out of its
    // syrup, and the ice both add.
    batch: [['lemon_juice', 30.5], ['sugar', 16.8], ['salt', 1.53]],
    fat: null,
    yield: {
      water_g: 295,
      loss_pct: 0,
      how: 'Everything plus the water (500 ml in A, 90 g in B scaled; mean 295 g): stirred, not cooked, so nothing is lost (B simmers ¼ cup of syrup water for a minute or two; that loss is too small to count).',
    },
    servings: [
      { unit: 'glass', label: '1 glass (8 fl oz)', g: 247, source: 'USDA SR Legacy 173667: pink lemonade from frozen concentrate, made with water, 8 fl oz = 247 g; Home Cooking Collective serves one in an 8 oz glass' },
    ],
    sources: [
      { cite: 'Foodviva (Foram), Lemon water (nimbu pani, limbu sarbat)', url: 'https://foodviva.com/juice-recipes/lemon-water-recipe' },
      { cite: 'Home Cooking Collective (Karishma Pradhan), Limbu sarbat', url: 'https://homecookingcollective.com/?p=57' },
    ],
  },

  {
    id: 'variyali-sharbat',
    name: 'Variyali sharbat',
    aliases: [
      'variyali nu sharbat', 'variyali sarbat', 'variali sharbat', 'variyari sharbat', 'saunf sharbat',
      'saunf ka sharbat', 'sonf sharbat', 'fennel sharbat', 'fennel seed sharbat', 'fennel seed drink', 'fennel cooler',
      'વરિયાળી શરબત', 'વરિયાળીનું શરબત', 'सौंफ का शरबत', 'सौंफ शरबत',
    ],
    group: 'Drinks',
    processing: 'whole',
    refined_carbs: true,
    // Per ¼ cup fennel seed (USDA 5.8 g a tbsp: 23.2 g), Sailu's Kitchen's batch (B, 2 glasses); Cooking Carnival (A,
    // 1 cup of fennel ground into a powder for 20 glasses) is scaled ×¼, 5 glasses. A's yield of 20 glasses is used
    // to share out its powder (it also says 2 tbsp of powder a glass "or to taste"; the two don't quite agree).
    // Fennel: A grinds it and drinks it; B soaks it and strains it out. So only A's counts, at half, and what B's
    // seeds give the water isn't counted. Sugar: 3 cups (A, 600 g, ×¼ = 150 g) and 2½ tbsp powdered rock sugar (B,
    // USDA powdered sugar 8 g a tbsp: 20 g); the mean, 85 g. A alone, each at half: 1 tbsp poppy seed (USDA 8.8 g),
    // 1 tsp black peppercorns (USDA 2.9 g whole) and ½ tsp lemon juice a glass (USDA 244 g a cup). Water: 1½ cups a
    // glass (A, ×5 = 1800 g) and 2½ cups (B, 600 g); the mean, 1200 g. Left out: A's 7 cardamom pods (under 2 at this
    // scale, a fraction of a gram) and B's one clove, strained out with the fennel.
    batch: [['fennel_seed', 11.6], ['sugar', 85], ['poppy_seed', 1.1], ['black_pepper', 0.36], ['lemon_juice', 6.35]],
    fat: null,
    yield: {
      water_g: 1200,
      loss_pct: 0,
      how: 'Everything plus the water (1½ cups a glass in A, ×5; 2½ cups in B; mean 1200 g): soaked or stirred, not cooked, so nothing is lost.',
    },
    servings: [
      { unit: 'glass', label: '1 glass (8 fl oz)', g: 247, source: 'USDA SR Legacy 173667: pink lemonade from frozen concentrate, made with water, 8 fl oz = 247 g (a thin sweet drink, the same density)' },
      { unit: 'glass', label: '1 large glass (12 fl oz)', g: 370, source: 'Cooking Carnival pours 1½ cups of water a glass; USDA pink lemonade made with water, 8 fl oz = 247 g, ×1.5' },
    ],
    estimated: 'One recipe drinks the ground fennel and the other strains it out, so the fennel counts at half; fibre and minerals depend on which way it is made.',
    sources: [
      { cite: 'Cooking Carnival (Dhwani Mehta), Variyali sharbat', url: 'https://www.cookingcarnival.com/variyali-sharbat/' },
      { cite: "Sailu's Kitchen (Sailaja), Variyali sharbat", url: 'https://www.sailusfood.com/variyali-sharbat-recipe-summer-drink/' },
    ],
  },

  {
    id: 'keri-no-baflo',
    name: 'Keri no baflo',
    aliases: [
      'keri baflo', 'kachi keri no baflo', 'kachi keri nu sharbat', 'keri nu panu', 'raw mango drink', 'green mango drink',
      'કેરીનો બાફલો', 'કાચી કેરીનો બાફલો',
    ], // its Hindi names (aam panna …) moved to tier 2's aam-panna on 2026-12-06
    group: 'Drinks',
    processing: 'whole',
    refined_carbs: true, // most of the carbohydrate is added sugar
    // Per 960 g of mango flesh: Cooking Carnival (A) weighs 1200 g of peeled raw mango with the stone still in; Cook
    // with Manali (B) uses 350 g of small raw mangoes, then peels them (the page doesn't say whether the 350 g is
    // before or after peeling; taken as whole fruit, assumed), and is scaled ×4.03. Neither weighs the flesh, so the
    // stone is taken as a fifth of a peeled raw mango and the peel as 15% of a whole one (both assumed): 960 g (A)
    // and 238 g (B). Sugar: 500 g (A) and ¾ cup (B, 150 g, ×4.03 = 605 g); the mean, 552.5
    // g. Salt: A's 1 tsp salt and 1 tbsp black salt (24 g) and B's 1 tsp black salt (×4.03 = 24.2 g), black salt
    // counted as table salt (assumed). Cumin: 1 tbsp seed (A, USDA 6 g) and 1½ tsp powder (B, USDA 2.1 g a tsp, ×4.03 =
    // 12.7 g). Black pepper: 1 tsp whole (A, USDA 2.9 g) and ¼ tsp ground (B, USDA 2.3 g a tsp, ×4.03 = 2.3 g). Mint: ¾
    // cup leaves (A; USDA weighs spearmint only chopped, so taken at coriander leaves' ¼ cup = 4 g: 12 g) and 25–30
    // leaves (B, the middle, 27.5; USDA 2 leaves = 0.3 g; ×4.03 = 16.6 g). A alone, each at half: 1½ tbsp fennel (USDA
    // 5.8 g a tbsp), 1 green chilli (4 g; optional, but blended in) and 1 inch of ginger (6 g, assumed as for chhaas).
    // Both blend the pulp with the spices and strain it; what the strainer keeps isn't measured, so all is counted.
    batch: [
      ['raw_mango', 960, 'fruit_stewed'], ['sugar', 552.5], ['salt', 24.1], ['cumin', 9.35], ['fennel_seed', 4.35],
      ['black_pepper', 2.61], ['green_chilli', 2], ['ginger', 3], ['mint', 14.3],
    ],
    cook: { veg: 'none' }, // the chilli and ginger go into the blender raw; only the mango is cooked
    fat: null,
    yield: {
      water_g: 6307,
      loss_pct: 0,
      how: 'Everything plus all the water in the glasses as served. A: 1 cup with the mango, 1 cup for the syrup, and its concentrate shared over 25 glasses each topped with 1 cup of water (6480 g). B: 4 cups blended in, and the mixture filling 2/3–3/4 of a glass (taken as 0.71) topped with water (×4.03: 6134 g). Mean 6307 g; nothing counted as lost (assumed: A says its concentrate weighs 1200 g, less than what goes in, probably the strained pulp, which this does not take out).',
    },
    servings: [
      { unit: 'glass', label: '1 glass (10 fl oz)', g: 288, source: 'Cooking Carnival: 1200 g of concentrate makes 25 glasses of about 10 oz, 48 g each, topped with 1 cup (240 g) of water' },
      { unit: 'glass', label: '1 glass (8 fl oz)', g: 247, source: 'USDA SR Legacy 173667: pink lemonade from frozen concentrate, made with water, 8 fl oz = 247 g (a thin sweet drink, the same density)' },
    ],
    estimated: 'Raw mango is counted as ripe mango (USDA has no green mango), which has more sugar and less acid. Neither recipe weighs the flesh, so its share of the fruit is assumed, and the fibre the strainer keeps is still counted, so fibre may be high.',
    sources: [
      { cite: 'Cooking Carnival (Dhwani Mehta), Aam panna (raw mango drink)', url: 'https://www.cookingcarnival.com/wprm_print/aam-panna-indian-raw-mango-drink' },
      { cite: 'Cook with Manali (Manali Singh), Aam panna', url: 'https://www.cookwithmanali.com/aam-panna/' },
    ],
  },
];
