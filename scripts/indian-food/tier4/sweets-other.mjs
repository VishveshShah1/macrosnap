// Tier 4, everything else: mithai and sweets (coconut ladoo, rava ladoo, petha, double ka meetha, shahi tukda,
// payasam, sakkarai pongal). Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier4/sweets-other.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (sugar 4.2 g a tsp, 12.6 g a tbsp and 200 g a cup; ghee 4.3 g a tsp and 12.8 g a tbsp; milk 244 g a 240 ml
// cup, so a litre is 1016.7 g; cardamom 2.0 g a tsp; jaggery 220 g a packed cup; a pinch of saffron 1/16 tsp, 0.044 g;
// cups of 240 ml unless the page states its own). Other USDA measures, each named where it is used: almonds 1.2 g each,
// 108 g a cup slivered; pistachios 0.7 g a kernel and 123 g a cup; cashews 8.6 g a tbsp (dry-roasted, 170571) and
// 1.575 g a kernel (oil-roasted, 170572: 18 kernels an ounce); raisins 145 g a cup, so 9.06 g a tbsp, and 0.52 g each
// (50 raisins = 26 g); sweetened condensed milk 306 g a cup; whole milk powder 32 g a quarter cup, so 8 g a tbsp;
// butter 14.2 g a tbsp. Green cardamom pods are not weighed by USDA: where one recipe counts pods and the other
// measures ground cardamom, the measured amount stands for both (assumed, as tier 2 does). Rose water, kewra water,
// edible camphor, food colour, alum and slaked lime (chuna, rinsed off) have no USDA entry and are left out. Water is
// never an ingredient: it only changes the cooked weight (`yield`).

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

export const DISHES = [
  {
    id: 'rava-ladoo',
    name: 'Rava ladoo',
    aliases: [
      'rava laddu', 'rava ladu', 'rava laddoo', 'ravva laddu', 'rave unde', 'ravyache ladoo', 'ravyache ladu',
      'sooji ladoo', 'sooji laddu', 'suji ladoo', 'suji ke laddu', 'sooji ke laddu', 'semolina ladoo', 'semolina laddu',
      'ரவா லட்டு', 'ರವೆ ಉಂಡೆ', 'రవ్వ లడ్డు', 'रव्याचे लाडू', 'रवा लड्डू', 'सूजी के लड्डू', 'rawa ladoo', 'rawa laddu'],
    group: 'Mithai and sweets',
    processing: 'processed',
    refined_carbs: true, // semolina and added sugar are nearly all the carbohydrate
    // Per 160 g rava, Indian Healthy Recipes' batch (A), which weighs its cup of rava (160 g), its sugar (¾ cup + 1 tbsp,
    // 165 g) and its desiccated coconut (¼ cup, 25 g); Cook with Manali (B) weighs its cup of rava at 165 g, so it is
    // scaled ×0.970. Sugar: 165 g (A) and ½–¾ cup, the middle of its own 100–150 g, 125 g (B, ×0.970 = 121.2 g); mean
    // 143.1 g. Cashews: 10 broken (A, at USDA's 1.575 g a kernel, 15.75 g) and 2 tbsp broken (B, 17.2 g, ×0.970 =
    // 16.7 g); mean 16.2 g. Raisins: 10 (A, 5.2 g) and 1 tbsp golden raisins (B, 9.06 g, ×0.970 = 8.8 g); mean 7.0 g.
    // Cardamom: 1 tsp (A, 2 g) and ½ tsp (B, 1 g ×0.970); mean 1.49 g. A alone dry-roasts its 25 g of desiccated coconut
    // with the rava (optional, but part of its ladoo), at half. Left out: B's 1–2 tbsp more ghee or milk "if needed" to
    // bind (A needed none).
    batch: [
      ['semolina', 160], ['sugar', 143.1], ['coconut_dry', 12.5], ['cashews', 16.2], ['raisins', 7.0], ['cardamom', 1.49],
    ],
    cook: { bread: 'flour_sauteed' }, // the rava is dry-roasted, then bound with hot ghee
    // The ghee is structural: it fries the nuts and binds the ladoo. Normal: ¼ cup + ¾ tbsp (A, 60.8 g) and ¼ cup + 1 tbsp
    // (B, 64 g, ×0.970 = 62.1 g); the mean, 61.4 g. Heavy ×1.5 (assumed: no published sweet-shop recipe with measured
    // ghee was found).
    fat: { type: 'ghee', g: 61.4, heavy_factor: 1.5 },
    yield: {
      water_g: 0, moisture_pct: 3.6,
      how: 'No water goes in and the rava is roasted dry before the ghee binds it, so the ladoo is taken to be 3.6% water, as USDA’s analysed plain shortbread (FDC 174967), the nearest food of flour, fat and sugar cooked dry (as tier 1’s besan na ladoo).',
    },
    servings: [
      { unit: 'ladoo', label: '1 ladoo', share: 1 / 11, source: 'Indian Healthy Recipes: 11 ladoos from 160 g rava (Cook with Manali: 11–12 from 165 g)' },
    ],
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Rava laddu recipe: 1 cup rava weighed at 160 g, ¼ cup desiccated coconut at 25 g', url: 'https://www.indianhealthyrecipes.com/rava-ladoo-recipe-rava-laddu/' },
      { cite: 'Cook with Manali (Manali Singh), Rava ladoo: 1 cup rava weighed at 165 g', url: 'https://www.cookwithmanali.com/sooji-rava-ladoo/' },
    ],
  },

  {
    id: 'sakkarai-pongal',
    name: 'Sakkarai pongal',
    aliases: [
      'sakkarai pongal', 'sarkarai pongal', 'sakkara pongal', 'chakkara pongal', 'chakkara pongali', 'chakkera pongali',
      'sihi pongal', 'sweet pongal', 'jaggery pongal', 'gud pongal', 'meetha pongal', 'சர்க்கரை பொங்கல்', 'చక్కెర పొంగలి',
      'ಸಿಹಿ ಪೊಂಗಲ್', 'मीठा पोंगल', 'sweet rice and moong dal pongal',
    ],
    group: 'Mithai and sweets',
    processing: 'processed',
    refined_carbs: true, // jaggery and white rice are about three quarters of the carbohydrate
    // Rice and split moong dal pressure cooked soft, jaggery melted in water and strained in, then ghee with fried
    // cashews and raisins stirred through. Per 100 g raw rice, Veg Recipes of India's batch (A), which weighs its ½ cup
    // rice (100 g), ⅓ cup moong dal (85 g) and ½ cup packed jaggery (115–120 g, the middle 117.5 g). Indian Healthy
    // Recipes (B) uses ¾ cup rice and ½ cup moong dal (USDA raw long-grain rice 185 g a cup and raw mung beans 207 g a
    // cup: 138.75 g and 103.5 g), so B is scaled ×0.721. Moong dal: 85 g (A) and 74.6 g (B); mean 79.8 g. Jaggery:
    // 117.5 g (A) and 1 cup packed, the middle of its own 220–240 g, 230 g (B, ×0.721 = 165.8 g); mean 141.6 g. Cashews:
    // 15–18 (A, the middle 16.5, at USDA's 1.575 g a kernel, 26.0 g) and 15 (B, 23.6 g ×0.721 = 17.0 g); mean 21.5 g.
    // Raisins: 1 tbsp golden (A, 9.06 g) and 2 tbsp (B, 18.1 g ×0.721 = 13.1 g); mean 11.1 g. Cardamom: 5 pods or ½ tsp
    // (A, 1 g) and ½–¾ tsp (B, the middle 1.25 g ×0.721 = 0.9 g); mean 0.95 g. Neither adds salt. Left out: a clove
    // (A) and 2 cloves (B), both optional and under 1 g; edible camphor (both, optional); B's 2 tbsp coconut pieces
    // (optional, fried and set aside); the hot water or milk both say to add only if the pongal turns too thick.
    batch: [
      ['rice_cooked', 100], ['moong_dal', 79.8], ['jaggery', 141.6], ['cashews', 21.5], ['raisins', 11.1],
      ['cardamom', 0.95],
    ],
    cook: {},
    // Ghee, the tempering that fries the cashews and raisins and is stirred in: 4–5 tbsp (A, the middle 57.6 g) and
    // 2–3 tbsp (B, the middle 32 g, ×0.721 = 23.1 g); the mean, 40.3 g. It is stirred into a cooked dish, so heavy is
    // ×2 (assumed). Hebbar's Kitchen's "temple style" sweet pongal was checked as a festive figure: ½ cup ghee plus
    // 1 tsp per cup of rice (USDA 185 g a cup), 57.7 g per 100 g rice, no more than A's home amount, so it was not
    // used.
    fat: { type: 'ghee', g: 40.3, heavy_factor: 2 },
    yield: {
      water_g: 809.2,
      loss_pct: 10,
      how: 'Everything plus the water (3 cups in the cooker and ½ cup for the jaggery in A, 840 g; 4 cups and ½ cup in B, 1080 g ×0.721 = 778.4 g; mean 809.2 g), less 10% (assumed): pressure cooked with the lid on (5% in tier 1’s khichdi and in ven pongal), then the jaggery syrup is boiled until slightly thick (B) and the pongal cooked open until it bubbles, as a short simmer (the 10% the first ten use).',
    },
    servings: [
      katori(165, 'a soft rice and dal porridge, about 0.83 g/ml as tier 1’s khichdi and ven pongal: between USDA cooked rice (158 g per cup) and cooked oats (234 g per cup)'),
      { unit: 'serving', label: '1 bowl', share: 1 / 4, source: 'Veg Recipes of India: 4 servings from 100 g of rice' },
    ],
    estimated: 'Split moong dal is counted as cooked whole mung beans and jaggery as brown sugar (USDA has neither). The water boiled off is assumed; a stiffer pongal has more energy per katori.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Sweet pongal (sakkarai pongal): ½ cup rice weighed at 100 g, ⅓ cup moong dal at 85 g, ½ cup jaggery at 115–120 g', url: 'https://www.vegrecipesofindia.com/sweet-pongal-recipe-sakkarai-pongal-recipe/' },
      { cite: 'Indian Healthy Recipes (Swasthi Shreekanth), Sweet pongal (chakkara pongali): 1 cup packed jaggery weighed at 220–240 g', url: 'https://www.indianhealthyrecipes.com/chakkara-pongal-recipe-andhra-sweet-pongal/' },
      { cite: 'Hebbar’s Kitchen, Sweet pongal temple style: ghee per cup of rice checked for the heavy level (not used)', url: 'https://hebbarskitchen.com/sweet-pongal-recipe-chakkara-pongal/' },
    ],
  },
];
