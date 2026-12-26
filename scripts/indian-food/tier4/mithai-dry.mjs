// Tier 4, everything else: mithai and sweets, the dry and milk ones set in a tray and cut into pieces (kaju katli,
// milk barfi, kalakand, milk cake, Mysore pak, soan papdi). Read by scripts/build-indian-dishes.mjs (check with
// --only scripts/indian-food/tier4/mithai-dry.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (sugar 200 g a cup, 12.6 g a tablespoon; ghee 4.3 g a teaspoon and 12.8 g a tablespoon, 0.8533 g/ml; milk
// 244 g a 240 ml cup, so a litre is 1016.7 g; cardamom 2.0 g a tsp; the juice of a lemon 47 g; cups of 240 ml). Other
// USDA measures: sweetened condensed milk 306 g a cup (171275), a 14 oz can 396.9 g; almonds 1.2 g a kernel and
// pistachios 0.7 g a kernel (as tier 2's sweets do); distilled vinegar 1 g a ml (USDA 172237, 239 g a cup). Rose water
// and rose petals (no USDA entry, a teaspoon) are left out, and so are edible silver leaf and the nuts sprinkled on
// top as a garnish. The ghee used to grease the tray or the palms is never counted.
//
// Moisture. Patel, *Technology of Milk and Milk Products* (e-PG Pathshala, INFLIBNET, CC BY-NC 4.0), chapter 10,
// "Traditional Indian dairy products – Khoa based sweetmeats", gives laboratory burfi at 15.0% moisture and laboratory
// kalakand at 64–85% total solids (15–36% moisture), and says milk cake is almost kalakand but for its colour and
// flavour. No analysis of kaju katli (only khoa-based variants, a changed recipe), milk cake, Mysore pak or soan
// papdi was found, so those take the closest USDA sweet or the burfi figure, as each spec says.

export const DISHES = [
  {
    id: 'kaju-katli',
    name: 'Kaju katli',
    aliases: [
      'kaju katri', 'kaju katali', 'kaju ki katli', 'kaju barfi', 'kaju burfi', 'kaju ki barfi', 'kaju katli barfi',
      'काजू कतली', 'काजू की कतली', 'काजू कतरी', 'काजू बर्फी', 'काजू की बर्फी', 'cashew katli', 'cashew barfi',
      'cashew burfi', 'cashew fudge', 'kaju katli sweet',
    ],
    group: 'Mithai and sweets',
    processing: 'processed',
    refined_carbs: true, // the added sugar is most of the carbohydrate
    // Per 200 g cashews, Indian Healthy Recipes' batch (A, which weighs its cashews at 200 g and its sugar at 150 g).
    // Veg Recipes of India (B) weighs 160 g cashews and 100 g sugar and is scaled ×1.25: sugar 125 g. Mean sugar
    // 137.5 g. Both grind the raw cashews and cook them in a sugar syrup to a dough. Syrup water: 90 ml (A) and 5 tbsp,
    // 75 ml (B, ×1.25 = 93.75 ml); mean 91.9 g, which boils off (yield). Left out: A's 1 tsp rose water (or ⅛ tsp
    // cardamom, the second choice) and B's optional rose petals.
    batch: [['cashews', 200], ['sugar', 137.5]],
    cook: {},
    // Ghee stirred into the cooking dough: 2 tsp "for cooking" (A, 8.6 g; its third teaspoon greases the tray) and 1 tbsp
    // (B, listed as optional, counted as written: 12.8 g, ×1.25 = 16.0 g); the mean, 12.3 g. It keeps the dough smooth
    // and pliable, so heavy is ×1.5 as for tier 1's penda (assumed: no sweet-shop figure was found).
    fat: { type: 'ghee', g: 12.3, heavy_factor: 1.5 },
    yield: {
      water_g: 91.9,
      moisture_pct: 14.1,
      how: 'Taken to be 14.1% water, as USDA’s analysed almond paste (FDC 170160), judged the closest food: ground nuts and sugar worked into a firm paste. Assumed: kaju katli itself has not been analysed (the published studies are of khoa-based kaju katli, a changed recipe). The syrup water (mean 91.9 g) mostly boils off.',
    },
    servings: [
      { unit: 'piece', label: '1 piece', share: 1 / 20, source: 'Indian Healthy Recipes: 20 katli from 200 g cashews (Veg Recipes of India: 14 from 160 g, 17.5 per 200 g)' },
    ],
    estimated: 'The water left after cooking is taken from almond paste, not measured on kaju katli; a drier katli has a little more energy per piece.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Kaju katli recipe (kaju barfi): cashews and sugar weighed, 20 katli', url: 'https://www.indianhealthyrecipes.com/kaju-katli-kaju-barfi/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Kaju katli recipe: cashews and sugar weighed, 14 pieces', url: 'https://www.vegrecipesofindia.com/kaju-katli-recipe-kaju-katli/' },
      { cite: 'USDA SR Legacy 170160, Nuts, almond paste: 14.1 g water per 100 g (the moisture)' },
    ],
  },

  {
    id: 'milk-barfi',
    name: 'Milk barfi',
    aliases: [
      'khoya barfi', 'khoya burfi', 'khoa barfi', 'khoye ki barfi', 'khoya ki barfi', 'mawa barfi', 'mawa burfi',
      'mawa ki barfi', 'doodh barfi', 'doodh ki barfi', 'milk burfi', 'plain barfi', 'plain milk barfi', 'खोया बर्फी',
      'खोये की बर्फी', 'मावा बर्फी', 'दूध की बर्फी', 'मिल्क बर्फी', 'barfi', 'burfi'],
    group: 'Mithai and sweets',
    processing: 'processed',
    refined_carbs: true, // the added sugar carries more carbohydrate than the milk's lactose
    // Per 250 g khoya, Veg Recipes of India's khoya barfi (A, weighed). Indian Healthy Recipes' mawa barfi (B) weighs
    // 340 g khoya and is scaled ×0.7353. Both cook the crumbled khoya with sugar until it leaves the pan. Khoya is
    // built from milk (tier 1's khoya_from_milk, 36.9% water). Sugar: 5 tbsp (A, 63.0 g) and ¾ cup (B, 150 g, ×0.7353 =
    // 110.3 g); mean 86.65 g. Cardamom: 3–4 pods, "about ⅓ tsp" ground (A, 0.67 g) and ⅛ tsp (B, 0.25 g, ×0.7353 =
    // 0.18 g); mean 0.43 g. A stirs in 12–15 almonds and 12–15 pistachios (the middles, 13.5 each: 16.2 g and 9.45 g),
    // each at half since B's nuts are only an optional topping. Left out: A's optional saffron soaked in a teaspoon of
    // milk and sprinkled on top, B's rose water, and B's milk powder (only to firm a barfi that won't set; B says it
    // wasn't used).
    batch: [['khoya_from_milk', 250], ['sugar', 86.65], ['almonds', 8.1], ['pistachios', 4.73], ['cardamom', 0.43]],
    // The khoya was boiled down from milk for about an hour: USDA's 1-hour heated-milk class (as tier 1's penda). It is
    // then cooked only 8–10 minutes more with the sugar.
    cook: { dairy: 'milk_1h' },
    fat: null, // neither recipe cooks the barfi in ghee (only the tray is greased); the fat is the khoya's own
    yield: {
      water_g: 0,
      moisture_pct: 15.0,
      how: 'Taken to be 15.0% water, the laboratory burfi in Patel’s Technology of Milk and Milk Products (INFLIBNET e-PG Pathshala, chapter 10, khoa-based sweetmeats): khoa and sugar heated together and set, as here.',
    },
    servings: [
      { unit: 'piece', label: '1 piece', share: 1 / 14, source: 'Veg Recipes of India: 14 slices from 250 g khoya (Indian Healthy Recipes: 18 from 340 g, 13.2 per 250 g)' },
    ],
    estimated: 'The khoya is built from milk (USDA has none). The moisture is a laboratory burfi’s, not measured on this recipe.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Barfi recipe (khoya barfi): 250 g khoya, 14 slices', url: 'https://www.vegrecipesofindia.com/barfi-recipe-quick-khoya-barfi/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Mawa barfi: 340 g khoya, 18 squares', url: 'https://www.indianhealthyrecipes.com/mawa-barfi-recipe/' },
      { cite: 'Patel A., Technology of Milk and Milk Products, ch. 10, Traditional Indian dairy products – Khoa based sweetmeats (INFLIBNET e-PG Pathshala, CC BY-NC 4.0): laboratory burfi 15.0% moisture', url: 'https://ebooks.inflibnet.ac.in/ftp04/chapter/traditional-indian-dairy-products-khoa-based-sweetmeats/' },
    ],
  },

  {
    id: 'kalakand',
    name: 'Kalakand',
    aliases: [
      'kalakhand', 'kalakand sweet', 'kalakand mithai', 'kalakand barfi', 'qalaqand', 'paneer kalakand', 'quick kalakand',
      'कलाकंद', 'कलाकन्द', 'kalakand burfi',
    ],
    group: 'Mithai and sweets',
    processing: 'processed',
    refined_carbs: true, // the condensed milk's added sugar is most of the carbohydrate
    // The home method both recipes use: fresh paneer or chhena cooked with sweetened condensed milk until it leaves the
    // pan. Per 275 g paneer, Veg Recipes of India (A: 250–300 g paneer, the middle, with 400 g condensed milk, both
    // weighed). Cook with Manali (B) curdles 1.4 litres of milk and weighs the drained chhena at 225 g, with ¾ of a 14 oz
    // can of condensed milk (297.7 g); it is scaled ×1.2222 to A's paneer: condensed milk 363.9 g. Mean condensed milk
    // 381.9 g. The chhena counts as paneer (RECIPE-SPEC); B's lemon juice leaves with the whey. Cardamom ¾ tsp in both
    // (1.5 g, and ×1.2222 = 1.83 g for B); mean 1.67 g. Sugar: 1 tbsp (A, optional, counted as written: 12.6 g), at
    // half. Left out: rose water (optional in A, 1 tsp in B) and the nuts and saffron sprinkled on top (both).
    batch: [['paneer', 275], ['condensed_milk', 381.9], ['sugar', 6.3], ['cardamom', 1.67]],
    // A cooks 15 minutes and B 12 on a low heat: USDA's 10-minute heated-milk class; the paneer is cheese cooked.
    cook: { dairy: 'milk_heated' },
    rf: { paneer: 'cheese_cooked' },
    fat: null, // no fat is cooked on (only the tray is greased)
    yield: {
      water_g: 0,
      loss_pct: 27.44,
      how: 'Veg Recipes of India weighs its finished batch: 500 g from 400 g condensed milk, 275 g paneer (the middle), 12.6 g sugar and 1.5 g cardamom, 689.1 g in all, so 27.44% of what goes into the pan cooks off. Cook with Manali cooks to the same end point (thick, leaving the pan, still moist).',
    },
    servings: [
      { unit: 'piece', label: '1 piece', share: 1 / 16, source: 'Veg Recipes of India: 16 pieces, 500 g (Cook with Manali: 16 pieces too)' },
    ],
    estimated: 'Paneer and chhena are counted as queso fresco with a paneer label’s sodium (USDA has no paneer). Because queso fresco is drier than fresh chhena, the set kalakand works out at about 13% water, below the 15–36% of laboratory kalakand made the slow way from milk, so a piece may carry a little less energy than shown.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Kalakand recipe (quick kalakand sweet): 16 pieces, 500 grams', url: 'https://www.vegrecipesofindia.com/kalakand-recipe-quick-kalakand-recipe/' },
      { cite: 'Cook with Manali, Kalakand: 225 g fresh chhena from 1.4 litres of milk, weighed', url: 'https://www.cookwithmanali.com/kalakand/' },
      { cite: 'Patel A., Technology of Milk and Milk Products, ch. 10 (INFLIBNET e-PG Pathshala): laboratory kalakand 64–85% total solids (the check on the moisture)', url: 'https://ebooks.inflibnet.ac.in/ftp04/chapter/traditional-indian-dairy-products-khoa-based-sweetmeats/' },
      { cite: 'USDA SR Legacy 171275, Milk, canned, condensed, sweetened: 1 cup = 306 g' },
    ],
  },

  {
    id: 'milk-cake',
    name: 'Milk cake',
    aliases: [
      'alwar ka mawa', 'alwar ka milk cake', 'alwar milk cake', 'milk cake sweet', 'milk cake mithai', 'milk cake barfi',
      'मिल्क केक', 'अलवर का मावा', 'अलवर मिल्क केक', 'indian milk cake',
    ],
    group: 'Mithai and sweets',
    processing: 'processed',
    refined_carbs: false, // the added sugar is about 40% of the carbohydrate; the rest is the milk's lactose
    // Per 3 litres of milk (3050 g), Hebbar's Kitchen (A). Chef Kunal Kapur (B) uses 2 litres of full-fat milk and is
    // scaled ×1.5. Both boil the milk down, sour it lightly so it turns grainy without splitting, then cook it with
    // sugar and ghee until the water is gone; nothing is drained, so all the milk solids stay. Sugar: 1 cup (A, 200 g)
    // and 200 g (B, weighed, ×1.5 = 300 g); mean 250 g. Souring: the juice of ½ lemon (A, 23.5 g) and 10 ml vinegar (B,
    // ×1.5 = 15 g), each used by one recipe only, so each at half. Cardamom ½ tsp (A only, 1.0 g), at half. Left out:
    // B's handfuls of chopped nuts (unmeasured, for the top).
    batch: [['milk', 3050], ['sugar', 250], ['lemon_juice', 11.75], ['vinegar', 7.5], ['cardamom', 0.5]],
    // Hours of boiling down: USDA's 1-hour heated-milk class (the longest it has), as tier 2's rabri.
    cook: { dairy: 'milk_1h' },
    // Ghee stirred in near the end: 4 tbsp (A, 51.2 g) and 2 tbsp (B, 25.6 g, ×1.5 = 38.4 g); the mean, 44.8 g. It
    // helps the mass firm and brown, so heavy is ×1.5 as for tier 1's penda (assumed: no sweet-shop figure was found).
    fat: { type: 'ghee', g: 44.8, heavy_factor: 1.5 },
    yield: {
      water_g: 0,
      moisture_pct: 15.0,
      how: 'Cooked to an end point (no water left, the mass holds its shape), with no end weight in either recipe and no analysis of milk cake found. Taken to be 15.0% water, the laboratory burfi in Patel’s Technology of Milk and Milk Products (INFLIBNET e-PG Pathshala, ch. 10), judged the closest analysed food: milk solids heated with sugar to a firm set. Assumed: the same chapter puts kalakand, which it calls almost the same sweet, at 15–36%, and milk cake is cooked further, to a dough.',
    },
    servings: [
      { unit: 'piece', label: '1 piece', share: 1 / 22.5, source: 'Yummy Tummy Aarthi, Milk cake: 15 pieces from 2 litres of milk, so 22.5 from this 3-litre batch' },
      { unit: 'piece', label: '1 large piece', share: 1 / 10, source: 'Hebbar’s Kitchen: 10 servings from 3 litres of milk' },
    ],
    estimated: 'The water left is a laboratory burfi’s, judged close; milk cake itself has not been analysed. Indian full-cream milk is richer than the USDA whole milk used here.',
    sources: [
      { cite: 'Hebbar’s Kitchen, Milk cake recipe (milk cake mithai): 3 litres of milk, 10 servings', url: 'https://hebbarskitchen.com/milk-cake-recipe-milk-cake-mithai/' },
      { cite: 'Chef Kunal Kapur, Milk cake (Alwar ka mawa): 2 litres of full-fat milk, 200 g sugar', url: 'https://www.chefkunalkapur.com/recipe/milk-cake/' },
      { cite: 'Yummy Tummy Aarthi, Milk cake: 15 pieces from 2 litres of milk (the piece size)', url: 'https://www.yummytummyaarthi.com/milk-cake/' },
      { cite: 'Patel A., Technology of Milk and Milk Products, ch. 10 (INFLIBNET e-PG Pathshala): laboratory burfi 15.0% moisture (the moisture)', url: 'https://ebooks.inflibnet.ac.in/ftp04/chapter/traditional-indian-dairy-products-khoa-based-sweetmeats/' },
    ],
  },

  {
    id: 'mysore-pak',
    name: 'Mysore pak',
    aliases: [
      'mysuru pak', 'mysore paak', 'mysorepak', 'mysurpa', 'mysore pa', 'ghee mysore pak', 'soft mysore pak',
      'ಮೈಸೂರು ಪಾಕ್', 'மைசூர் பாக்', 'मैसूर पाक', 'mysore pak sweet',
    ],
    group: 'Mithai and sweets',
    processing: 'processed',
    refined_carbs: true, // the added sugar is most of the carbohydrate
    // Per 100 g besan, Veg Recipes of India (A, which weighs its 1 cup of besan at 100 g, sugar and ghee at 200–210 g
    // each, the middles 205 g). Indian Healthy Recipes' soft ghee Mysore pak (B) weighs 120 g besan, 200 g sugar and
    // 100 g + 80–100 g ghee, and is scaled ×0.8333. Sugar: 205 g (A) and 166.7 g (B); mean 185.83 g. Syrup water:
    // ½ cup (A, 120 g) and 6 tbsp (B, 90 ml, ×0.8333 = 75 g); mean 97.5 g, boiled off. Both are all ghee.
    batch: [['besan', 100], ['sugar', 185.83]],
    cook: { flour: 'flour_sauteed' },
    // The ghee is structural: hot ghee is beaten into the besan and syrup until the mass froths and sets. All of it
    // counts, including the part B mixes into the besan first, so the two recipes compare: 205 g (A) and 100 + 90 g (B,
    // the middle of 80–100 g, 190 g, ×0.8333 = 158.33 g); the mean, 181.67 g. A's optional draining of ghee that
    // pools on top is not subtracted. Heavy ×1.5 (assumed: no published sweet-shop recipe was found; a home copy of a
    // sweet shop's soft Mysore pak uses far more ghee and more sugar, a different recipe).
    fat: { type: 'ghee', g: 181.67, heavy_factor: 1.5 },
    yield: {
      water_g: 97.5,
      moisture_pct: 3.67,
      how: 'Taken to be 3.67% water, as USDA’s analysed plain halavah (FDC 167996), judged the closest food: sugar syrup boiled and worked with a rich ground seed into a crumbly set. Assumed: Mysore pak itself has not been analysed. The syrup water (mean 97.5 g) boils off.',
    },
    servings: [
      { unit: 'piece', label: '1 piece', share: 1 / 14, source: 'Veg Recipes of India: 14 pieces from 100 g besan (Indian Healthy Recipes: 12 from 120 g, 10 per 100 g)' },
    ],
    estimated: 'The water left is taken from halavah, not measured on Mysore pak.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Mysore pak recipe: besan, sugar and ghee weighed, 14 pieces', url: 'https://www.vegrecipesofindia.com/mysore-pak-recipe/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Soft ghee Mysore pak: besan, sugar and ghee weighed, 12 pieces', url: 'https://www.indianhealthyrecipes.com/soft-ghee-mysore-pak/' },
      { cite: 'USDA SR Legacy 167996, Candies, halavah, plain: 3.67 g water per 100 g (the moisture)' },
    ],
  },

  {
    id: 'soan-papdi',
    name: 'Soan papdi',
    aliases: [
      'son papdi', 'sohan papdi', 'soan papri', 'son papri', 'sonpapdi', 'soanpapdi', 'patisa', 'pateesa', 'patissa',
      'सोन पापड़ी', 'सोहन पापड़ी', 'सोनपापड़ी', 'पतीसा', 'soan papdi sweet', 'flaky gram flour sweet',
    ],
    group: 'Mithai and sweets',
    processing: 'processed',
    refined_carbs: true, // sugar and maida are most of the carbohydrate
    // Per 142.25 g flour (1 cup maida and 3 tbsp besan), Cook with Kushi's pulled-sugar soan papdi (A). The second
    // recipe is the beaten patisa posted on Food.com by Charishma Ramchandani (B: 1¼ cups each of besan and maida,
    // 271.25 g), scaled ×0.5244. Both roast the flour in ghee and work it into sugar boiled past the thread stage
    // until it turns to flakes. Flour at USDA's cups: maida 125 g a cup, besan 92 g a cup (5.75 g a tbsp). Maida: 125 g
    // (A) and 156.25 g (B, ×0.5244 = 81.94 g); mean 103.47 g. Besan: 3 tbsp (A, 17.25 g) and 115 g (B, ×0.5244 =
    // 60.31 g); mean 38.78 g. Sugar: 1 cup (A, 200 g) and 2½ cups (B, 500 g, ×0.5244 = 262.2 g); mean 231.1 g. Syrup
    // water: ¼ cup (A, 60 g) and 1½ cups (B, 360 g, ×0.5244 = 188.8 g); mean 124.4 g, boiled off. A alone sours its
    // syrup with the juice of half a lemon (23.5 g) and B alone adds 2 tbsp milk to its syrup (30.5 g, ×0.5244 =
    // 16.0 g), each at half. Cardamom ½ tsp in both (1.0 g, and ×0.5244 for B); mean 0.76 g. A's 8 saffron strands count
    // as a pinch, at half. Left out: A's almonds and pistachios (a garnish) and B's 2 tsp charmagaz seeds pressed on top.
    batch: [
      ['maida', 103.47], ['besan', 38.78], ['sugar', 231.1], ['milk', 8.0], ['lemon_juice', 11.75], ['cardamom', 0.76],
      ['saffron', 0.022],
    ],
    cook: { bread: 'flour_sauteed', flour: 'flour_sauteed', dairy: 'milk_heated' },
    // The roasting ghee is structural: it coats the flour that keeps the sugar threads apart. Normal: 2 + 1 tbsp (A,
    // 38.4 g) and 250 g (B, ×0.5244 = 131.1 g); the mean, 84.75 g. The ghee on the palms for pulling is not counted.
    // Heavy ×1.5 (assumed: no published sweet-shop recipe with measured ghee was found).
    fat: { type: 'ghee', g: 84.75, heavy_factor: 1.5 },
    yield: {
      water_g: 124.4,
      moisture_pct: 3.67,
      how: 'Taken to be 3.67% water, as USDA’s analysed plain halavah (FDC 167996), judged the closest food: boiled sugar worked with a fat-rich ground seed into a dry, flaky, stringy set. Assumed: soan papdi itself has not been analysed. The syrup water (mean 124.4 g) boils off.',
    },
    servings: [
      { unit: 'piece', label: '1 piece', share: 1 / 18, source: 'Cook with Kushi: 18 soan papdi from 1 cup maida and 3 tbsp besan (Food.com patisa: 20 pieces from 2½ cups flour, 10.5 for this batch)' },
    ],
    estimated: 'The two recipes differ a lot in ghee (a quarter of the flour’s weight in A, nine-tenths in B), so the normal level is a middle; bought soan papdi can sit on either side. The water left is taken from halavah, not measured on soan papdi.',
    sources: [
      { cite: 'Cook with Kushi, Jumbo soan papdi (soan roll, patisa): 18 servings', url: 'https://www.cookwithkushi.com/wprm_print/58407' },
      { cite: 'Charishma Ramchandani on Food.com, Patisa (soan papdi): 20 pieces. The same quantities appear on other pages (SimplyVeggies, 2011), so its first author is unknown; Food.com’s 2001 posting is the earliest found', url: 'https://www.food.com/recipe/patisa-soan-papdi-9709' },
      { cite: 'USDA SR Legacy 167996, Candies, halavah, plain: 3.67 g water per 100 g (the moisture)' },
    ],
  },
];
