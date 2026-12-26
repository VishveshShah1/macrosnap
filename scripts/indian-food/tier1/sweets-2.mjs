// Tier 1, Gujarati sweets (second group). Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier1/sweets-2.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow
// docs/indian-food/RECIPE-SPEC.md (ghee 4.3 g a teaspoon and 12.8 g a tablespoon, sugar 200 g a cup, grated jaggery
// 220 g a cup packed, milk 244 g a cup, and so on); any other measure names its USDA food.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

export const NEW_INGREDIENTS = {
  // Khoya (mawa), made at home by boiling full-cream milk down. USDA has no khoya, so it is built from milk:
  // - Indian full-cream milk is standardised to at least 6.0% milk fat and 9.0% solids-not-fat (FSSAI, Food
  //   Products Standards 2.1.2, table of milk classes). USDA's whole milk (FDC 172217) has 3.27 g fat and 8.63 g
  //   solids-not-fat per 100 g, so 2.48 g of milk fat (ghee) per 100 g of it gives the same 6 : 9 ratio.
  // - Moisture: two home recipes weigh what a litre of full-fat milk gives: about 250 g (Nams Corner) and 230–250 g
  //   (Sailu's Kitchen, the middle 240 g); the mean, 245 g. A litre of milk weighs 1031 g (USDA: 244 g a cup), so
  //   at 15.0% solids it holds 154.7 g, and 245 g of khoya is 63.1% solids, 36.9% water (FSSAI's khoa standard asks
  //   for at least 55% solids and 27% fat in the dry matter; this has 40%). A third recipe's 150 g a litre (Flavours
  //   on Plate) is left out: at those solids it would be drier than milk powder.
  // - So 100 g of khoya is 439 g of USDA whole milk plus 10.9 g of milk fat with the water boiled off. Dishes cook it
  //   as milk heated about an hour (milk_1h).
  khoya_from_milk: {
    per100g: [['milk', 439], ['ghee', 10.9]],
    rf: 'dairy',
    note: 'Sub-recipe: USDA whole milk standardised with milk fat to Indian full-cream milk (FSSAI 6.0% fat, 9.0% SNF), boiled down to 36.9% water (home recipes: 230–255 g khoya per litre)',
  },
  // Edible gum (gond, from acacia trees). USDA has no acacia gum; seed gums (guar, locust bean) are the closest: a
  // plant gum that is almost all soluble fibre.
  gond: { fdc: 169045, water: 15, rf: 'none', proxy: 'Gums, seed gums (guar, locust bean): USDA has no acacia gum (gond)' },
  walnuts: { fdc: 170187, water: 4.07, rf: 'none' }, // Nuts, walnuts, english (akhrot)
};

export const DISHES = [
  {
    id: 'chikki',
    name: 'Chikki',
    aliases: [
      'sing ni chikki', 'sing chikki', 'singdana chikki', 'shing chikki', 'peanut chikki', 'groundnut chikki',
      'moongphali chikki', 'gud chikki', 'jaggery peanut chikki', 'peanut brittle', 'tal ni chikki', 'tal chikki',
      'til chikki', 'sesame chikki', 'ચીક્કી', 'ચિક્કી', 'સિંગની ચીક્કી', 'તલની ચીક્કી', 'चिक्की', 'मूंगफली चिक्की',
      'तिल चिक्की',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true, // half the weight, and most of the carbohydrate, is jaggery
    // Per cup of peanuts in both recipes: raw peanuts, roasted in a dry pan and skinned (USDA raw peanuts 146 g a
    // cup; the skins rubbed off are a few grams and are not subtracted, assumed). Jaggery: 140–150 g (A, weighed by
    // the recipe; the middle, 145 g) and ¾ cup grated (B, 220 g a cup packed, 165 g); the mean, 155 g. Ghee is stirred
    // into the melting jaggery: 1 tsp (A) and 1 tbsp (B); the mean, 8.55 g, part of the sweet (ghee_in_dough). The
    // little more used to grease the plate is not counted. Water: 1 tbsp in A's syrup, none in B; it boils off to the
    // hard-ball stage, so it is in neither the batch nor the yield.
    batch: [['peanuts', 146], ['jaggery', 155], ['ghee_in_dough', 8.55]],
    cook: { legume: 'nuts_roasted' },
    fat: null, // no fat is cooked on: the ghee is part of the syrup
    yield: {
      water_g: 0, moisture_pct: 0.7,
      how: 'Chikki is taken to be 0.7% water, as USDA’s analysed peanut brittle made from a recipe (FDC 169586), the same sweet: peanuts set in sugar boiled to the hard-crack stage.',
    },
    servings: [
      { unit: 'piece', label: '1 piece', share: 1 / 12, source: 'Indian Healthy Recipes: 12 pieces from 1 cup of peanuts' },
      { unit: 'piece', label: '1 large piece', share: 1 / 5.5, source: 'J Cooking Odyssey: 22 pieces from 4 cups of peanuts, 5.5 per cup' },
    ],
    estimated: 'Built as peanut chikki. Tal (sesame) chikki is made the same way with sesame in place of peanuts: about the same energy, but more calcium and less protein than shown.',
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Peanut chikki', url: 'https://www.indianhealthyrecipes.com/wprm_print/peanut-chikki-recipe' },
      { cite: 'Foodviva, Peanut chikki', url: 'https://foodviva.com/snacks-recipes/peanut-chikki-recipe' },
      { cite: 'J Cooking Odyssey, Peanut chikki (piece count only)', url: 'https://www.jcookingodyssey.com/?p=369' },
      { cite: 'USDA SR Legacy 169586, Candies, peanut brittle, prepared-from-recipe: 0.7 g water per 100 g (the moisture)' },
    ],
  },

  {
    id: 'ghau-no-sheero',
    name: 'Ghau no sheero',
    aliases: [
      'ghau no shiro', 'ghau no siro', 'ghao no siro', 'ghau no sheera', 'ghau gol no sheero', 'ghau goad no sheero',
      'gehu no sheero', 'atta sheera', 'atta no sheero', 'atte ka sheera', 'aate ka sheera', 'atta halwa',
      'aate ka halwa', 'atte ka halwa', 'wheat halwa', 'wheat flour halwa', 'whole wheat sheera', 'atta gur halwa',
      'ઘઉંનો શીરો', 'ઘઉંના લોટનો શીરો', 'आटे का हलवा', 'आटे का शीरा',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true, // the jaggery and sugar carry more carbohydrate than the atta
    // Per cup (120 g) of atta. Pepkitchen (A, a Gujarati ghau goad no sheero) uses 1½ cups atta, 180 g, so it is
    // scaled ×⅔; Cook with Manali (B) weighs 75–80 g atta (the middle, 77.5 g), so it is scaled ×1.548. Sweetener:
    // 1½ cups grated jaggery (A, 220 g a cup packed: 330 g, ×⅔ = 220 g) and 100 g sugar (B, weighed; ×1.548 =
    // 154.8 g); each counts at half. B's pinch of cardamom (optional) and A's chopped-nut garnish are left out.
    batch: [['atta', 120], ['jaggery', 110], ['sugar', 77.4]],
    cook: { bread: 'flour_sauteed' },
    // The ghee is structural: the atta is roasted in it. ¾ cup (A, 12.8 g a tbsp: 153.6 g, ×⅔ = 102.4 g) and 75 g
    // (B, weighed; ×1.548 = 116.1 g); the mean, 109.25 g. Heavy: J Cooking Odyssey's ghao no siro, made for
    // festivals and as prasad, roasts a cup of atta in a cup of ghee (204.8 g per 120 g atta).
    fat: { type: 'ghee', g: 109.25, heavy_g: 204.8 },
    yield: {
      water_g: 426,
      loss_pct: 12,
      how: 'Everything plus the water (3 cups in A for its first choice of coarse atta, ×⅔ = 480 g; 1 cup in B, ×1.548 = 371.6 g; mean 426 g), less 12% boiled off: Bognár 2002 gives semolina pudding 0.88 ± 0.04, the nearest published figure, as for sooji no sheero. It is a thinner milk pudding and Bognár leaves cooking water out, so applying it to the sheero’s water is an assumption.',
    },
    servings: [
      { unit: 'serving', label: '1 serving', share: 180 / 120 / 8, source: 'Pepkitchen: 8 servings from 180 g atta' },
      katori(170, 'about 0.85 g/ml, judged as for sooji no sheero: USDA cooked Cream of Wheat is 245 g a cup (1.02 g/ml); sheero is stiffer and crumbly'),
    ],
    sources: [
      { cite: 'Pepkitchen (swapna), Atta gur ka halwa (ghau goad no sheero)', url: 'https://pepkitchen.com/?p=13921' },
      { cite: 'Cook with Manali, Atta halwa', url: 'https://www.cookwithmanali.com/atta-halwa/' },
      { cite: 'J Cooking Odyssey, Aate ka halwa (ghao no siro), for festivals and prasad: heavy ghee', url: 'https://www.jcookingodyssey.com/atte-ka-halwa/' },
      { cite: 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03): semolina pudding, 0.88' },
    ],
  },

  {
    id: 'adadiya-pak',
    name: 'Adadiya pak',
    aliases: [
      'adadiya', 'adadiyu', 'adadiya paak', 'adadia pak', 'adadiyu pak', 'adadiya pak with jaggery', 'urad pak',
      'urad dal pak', 'adad pak', 'અડદિયા', 'અડદિયા પાક', 'અડદિયો', 'अड़दिया पाक', 'उड़द पाक',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true, // the sugar and jaggery carry more carbohydrate than the urad flour
    // Per 500 g urad flour, Pepkitchen's batch (A, weighed). Archana's Kitchen (B) grinds 2 cups of whole black urad
    // dal (USDA raw mungo beans 207 g a cup: 414 g), so it is scaled ×1.2077. The flour is first rubbed with ghee and
    // milk (the dhabo): 4 tbsp of each (A; ghee 51.2 g, milk ¼ cup = 61 g) and ¼ cup of each (B); that ghee is part
    // of the sweet (ghee_in_dough). Sweetener: 500 g jaggery (A, weighed) and 1½ cups sugar (B, 300 g) boiled with a
    // cup of water to a syrup; each counts at half. Khoya: 250 g (B only, at half; built from milk, see
    // khoya_from_milk). Edible gum: 100 g (A, weighed) and 1 tbsp fried in ghee (B, taken as 12 g, assumed: USDA
    // gives no spoon weight for gum). A alone adds 1 cup desiccated coconut (USDA shredded desiccated coconut 93 g a
    // cup) and walnuts (¼ cup ground, USDA 80 g a cup), at half. Nuts: A's ¼ cup each of ground almonds (USDA 95 g a
    // cup), cashews, walnuts and pistachios (cashew and pistachio ground taken at the almond's ground-to-whole ratio,
    // 0.664 of USDA's whole cup, assumed), plus 2 tbsp each of sliced almonds (USDA 92 g a cup), cashews (USDA 8.6 g a
    // tbsp) and pistachios; B's 1 cup of mixed almonds, raisins, cashews and pistachios, taken as ¼ cup of each
    // (assumed split; USDA whole almonds 143, raisins 145, cashews 137, pistachios 123 g a cup). Spices (USDA tbsp
    // and tsp weights): cardamom 2 tsp (A) and 1½ tbsp (B); dry ginger 2 tsp (A) and 3 tbsp (B); cloves 1½ tbsp (B
    // only); cinnamon 1 tsp and nutmeg 1 tsp (A only). Ganthoda (pipramul, long-pepper root), 2 tbsp (A) and 1 tbsp
    // (B), has no USDA entry and is counted as black pepper (6.9 g a tbsp), its closest relative. B's few cashews on
    // top are a garnish, left out.
    batch: [
      ['urad_raw', 500], ['ghee_in_dough', 56.5], ['milk', 67.3], ['jaggery', 250], ['sugar', 181.15],
      ['khoya_from_milk', 151], ['gond', 57.25], ['coconut_dry', 46.5], ['almonds', 39.2], ['cashews', 40.65],
      ['walnuts', 10], ['pistachios', 36.47], ['raisins', 21.89], ['cardamom', 7.25], ['dry_ginger', 11.2],
      ['cloves', 5.9], ['cinnamon', 1.3], ['nutmeg', 1.1], ['black_pepper', 11.05],
    ],
    cook: { legume: 'flour_sauteed', dairy: 'milk_heated' },
    rf: { khoya_from_milk: 'milk_1h' },
    // The ghee the flour is roasted in is structural: 500 g (A, weighed) and 1 cup (B, 204.8 g, ×1.2077 = 247.3 g);
    // the mean, 373.65 g. Heavy: the temple recipe published by ISKCON Desire Tree (also on JainWorld) roasts ½ kg
    // urad dal in 1 kg of ghee, with khoya and powdered sugar as here: 1000 g per 500 g urad.
    fat: { type: 'ghee', g: 373.65, heavy_g: 1000 },
    yield: {
      water_g: 0, moisture_pct: 7.99,
      how: 'Taken to be 7.99% water, as USDA’s analysed vanilla fudge with nuts (FDC 167580), judged the closest food: a sugar and milk sweet set firm with nuts and cut into pieces. Assumed: no adadiya pak or similar Indian sweet has been analysed in USDA. The water that goes in (milk, khoya, B’s syrup) is more than this leaves, as it should be after the long roasting.',
    },
    servings: [{ unit: 'piece', label: '1 piece', share: 1 / 50, source: 'Pepkitchen: 50 pieces from 500 g urad flour' }],
    estimated: 'Several parts are stand-ins: the gum is counted as guar-type seed gum (mostly fibre), ganthoda as black pepper and khoya is built from milk. The moisture is judged from a fudge, not measured.',
    sources: [
      { cite: 'Pepkitchen (swapna), Adadiya pak with jaggery', url: 'https://pepkitchen.com/?p=17056' },
      { cite: "Archana's Kitchen (Dhara Shah), Gujarati style adadiya pak", url: 'https://archanaskitchen.com/gujarati-style-adadiya-pak-recipe' },
      { cite: 'ISKCON Desire Tree (Bhaktin Pooja), Adadiya pak: heavy ghee (the same recipe is on JainWorld, https://jainworld.com/?p=3054)', url: 'https://food.iskcondesiretree.com/adadiya-pak/7744' },
      { cite: 'USDA SR Legacy 167580, Candies, fudge, vanilla with nuts: 7.99 g water per 100 g (the moisture)' },
      { cite: 'Khoya: FSSAI Food Products Standards 2.1.2 (full-cream milk 6.0% fat, 9.0% SNF) and 2.1.6 (khoa)', url: 'https://fssai.gov.in/upload/uploadfiles/files/Chapter%202_1_Dairy_products_and_analogues.pdf' },
      { cite: 'Khoya yield: Nams Corner, Homemade khoya (about 250 g from 1 litre of full-fat milk)', url: 'https://www.namscorner.com/wprm_print/homemade-khoya-recipe-mawa-recipe-how-to-make-khoya-from-milk' },
      { cite: "Khoya yield: Sailu's Kitchen, Khoya recipe (230–250 g from 1 litre of full-fat milk)", url: 'https://www.sailusfood.com/khoya-recipe-how-to-make-khoya-at-home' },
    ],
  },

  {
    id: 'vedmi',
    name: 'Vedmi',
    aliases: [
      'vedhmi', 'vedami', 'vedmi puran poli', 'gujarati puran poli', 'puran poli', 'puranpoli', 'pooran poli',
      'puran puri', 'tuvar dal vedmi', 'dal ni vedmi', 'વેડમી', 'વેઢમી', 'પૂરણપોળી', 'પુરણ પોળી', 'पूरन पोली',
      'पुरण पोळी', 'वेडमी',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: false, // the sugar and jaggery are about two fifths of the carbohydrate; the rest is atta and dal
    // Per 200 g dry dal, Indian Healthy Recipes' batch (B, which weighs its chana dal, jaggery and flours); Foodviva
    // (A) uses ¾ cup tuvar dal (USDA raw pigeon peas 205 g a cup: 153.75 g), so it is scaled ×1.3008. Gujarati vedmi
    // is usually made with tuvar dal (A, and J Cooking Odyssey's vedmi) and puran poli with chana dal (B), so each
    // dal counts at half. Filling: ¾ cup sugar (A, 150 g; its first choice over jaggery) and 150 g jaggery (B,
    // weighed), each at half; ghee stirred into the filling, 2 tbsp (A) and 1 tbsp (B), part of the base
    // (ghee_in_dough); cardamom ½ tsp in both; nutmeg ⅛ tsp (A) and ⅛–¼ tsp (B, the middle). Dough: 1 cup atta (A,
    // 120 g) and 240 g atta with 70 g maida (B, weighed); oil kneaded in, 1½ tbsp (A) and 3 tbsp (B), part of the
    // base (oil_in_dough); B's optional ¼ tsp turmeric at half. Left out: B's pinch of salt (A has none), the 2 tbsp
    // of flour for dusting (mostly shaken off), and A's optional saffron. The dal is weighed dry; the build counts it
    // as USDA's boiled tuvar and chickpeas.
    batch: [
      ['tuvar_dal', 100], ['chana_dal', 100], ['sugar', 97.55], ['jaggery', 75], ['ghee_in_dough', 23.05],
      ['cardamom', 1.15], ['nutmeg', 0.385], ['atta', 198.05], ['maida', 35], ['oil_in_dough', 33.65],
      ['turmeric', 0.375],
    ],
    cook: { bread: 'flour_baked' },
    // The ghee each vedmi is cooked and spread with: 3–4 tbsp for B's batch (the middle, 44.8 g). A spreads ghee on
    // both sides "as much as you like", so it takes B's amount, as the spec does for any ingredient to taste: 44.8 g.
    // Extra ghee poured on at the table is the "Ghee on top" add-on, logged on its own (neither recipe weighs it).
    // Heavy is ×2 (assumed: no published restaurant or festive figure was found).
    fat: { type: 'ghee', g: 44.8, heavy_factor: 2 },
    yield: {
      moisture_pct: 33.5,
      how: 'A cooked vedmi is taken to be 33.5% water, as USDA’s analysed whole-wheat paratha (FDC 174076), the closest bread, as for thepla. Assumed: the sweet dal filling, cooked down until it holds its shape, is taken to be as moist as the dough.',
    },
    servings: [
      { unit: 'vedmi', label: '1 vedmi', share: 1 / 12, source: 'Indian Healthy Recipes: 12 puran poli from 200 g chana dal' },
      { unit: 'vedmi', label: '1 large vedmi', share: 1 / 7.8, source: 'Foodviva: 6 from ¾ cup (153.75 g) tuvar dal, 7.8 per 200 g' },
    ],
    estimated: 'Half the dal is tuvar and half chana, the mean of a Gujarati and a Maharashtrian-style recipe; either alone changes the numbers little. The moisture is a paratha’s, not measured on vedmi.',
    sources: [
      { cite: 'Foodviva, Puran poli (tuvar dal)', url: 'https://foodviva.com/roti-paratha-recipes/puran-poli/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Puran poli (chana dal)', url: 'https://www.indianhealthyrecipes.com/puran-poli-recipe/' },
      { cite: 'J Cooking Odyssey, Gujarati puran poli (vedmi): tuvar dal, ghee applied generously (no amounts for the ghee)', url: 'https://www.jcookingodyssey.com/vedhmi-puran-poli/' },
      { cite: 'USDA SR Legacy 174076, whole-wheat paratha: 33.5 g water per 100 g (the moisture)' },
    ],
  },

  {
    id: 'aamras',
    name: 'Aamras',
    aliases: [
      'aam ras', 'amras', 'aamaras', 'keri no ras', 'keri nu ras', 'kerino ras', 'keri ras', 'mango ras',
      'gujarati aamras', 'કેરીનો રસ', 'આમરસ', 'आमरस', 'आम रस',
    ],
    group: 'Sweets',
    processing: 'whole',
    refined_carbs: false, // almost all the sugar is the mango's own
    // Per 500 g mango pulp. Foodviva (A) blends 2 large or 3 small ripe mangoes, "approx. 500 gm"; it doesn't say
    // whether that is the fruit or the pulp, so it is taken as the pulp (assumed). J Cooking Odyssey (B) uses 12
    // mangoes with no weight, each taken as A's average mango, 200 g of pulp (assumed: between A's large 250 g and
    // small 167 g), so 2400 g, scaled ×0.2083. USDA's 336 g of flesh per mango (FDC 169910) is for larger American
    // cultivars (Tommy Atkins, Keitt, Kent, Haden), not the Kesar of Gujarat; it would make B's sugar 5.5 g. Sugar: 2 tsp (A, 8.4 g) and 3–4 tbsp (B, the middle, 3½ tbsp at USDA's
    // 12.6 g, 44.1 g, ×0.2083 = 9.2 g); the mean, 8.8 g. Left out: B's dry ginger and ghee "for serving" and A's
    // optional teaspoon of ghee (ghee on top is the add-on, logged on its own), and A's cashew garnish.
    batch: [['mango', 500], ['sugar', 8.8]],
    fat: null,
    yield: {
      water_g: 80,
      loss_pct: 0,
      how: 'Everything plus the water: ⅓ cup in A (80 g); B adds "a little" if the pulp is thick, so it takes A’s amount. Blended, not cooked, so nothing is lost.',
    },
    servings: [
      katori(212, 'mango pulp about 1.06 g/ml, as USDA canned mango nectar (251 g a cup)'),
      { unit: 'serving', label: '1 serving', share: 1 / 3, source: 'Foodviva: 3 servings from about 500 g mangoes' },
    ],
    sources: [
      { cite: 'Foodviva, Aamras (mango puree)', url: 'https://foodviva.com/dessert-recipes/aamras-mango-puree/' },
      { cite: 'J Cooking Odyssey, Keri no ras (Gujarati aam ras)', url: 'https://www.jcookingodyssey.com/gujarati-aam-ras-keri-no-ras/' },
    ],
  },

  {
    id: 'penda',
    name: 'Penda',
    aliases: [
      'peda', 'pedha', 'pende', 'pendo', 'mawa peda', 'mawa penda', 'mawa na penda', 'kesar peda', 'kesar penda',
      'kesar mawa peda', 'doodh peda', 'milk peda', 'rajkot na penda', 'rajkot peda', 'પેંડા', 'પેંડો', 'કેસર પેંડા',
      'માવા પેંડા', 'पेड़ा', 'पेडा', 'मावा पेड़ा', 'केसर पेड़ा',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true, // the added sugar carries more carbohydrate than the milk's lactose
    // Per 300 g khoya, J Cooking Odyssey's kesar mawa na penda (A, weighed). Foodviva (B) makes its peda from 1 cup
    // whole milk powder (USDA 128 g a cup); it is scaled by milk solids, A's khoya 189.3 g (63.1% solids, see
    // khoya_from_milk) against B's powder 124.8 g (97.5%), ×1.517. Khoya (A) and milk powder (B) each count at half.
    // Milk: 160 ml (A; USDA 244 g a cup, 165 g) and ½ cup (B, 122 g, ×1.517 = 185.1 g). Sugar: 100 g caster sugar (A,
    // weighed) and ⅓ cup powdered sugar (B, its first choice; USDA 120 g a cup unsifted, 40 g, ×1.517 = 60.7 g),
    // counted as sugar. Cardamom ½ tsp (A) and ¼ tsp (B); nutmeg ¼ tsp (A only, at half). Left out: saffron (a pinch
    // in A, optional in B) and the pistachio, rose-petal and silver-leaf garnishes.
    batch: [
      ['khoya_from_milk', 150], ['milk_powder', 97.1], ['milk', 175.05], ['sugar', 80.35], ['cardamom', 0.88],
      ['nutmeg', 0.275],
    ],
    cook: { dairy: 'milk_30min' },
    rf: { khoya_from_milk: 'milk_1h' },
    // Ghee worked into the cooking mixture: 1 tbsp (A, marked optional, counted as written; 12.8 g) and 2 tsp (B, 8.6
    // g, ×1.517 = 13.05 g); the mean, 12.93 g. It holds the sweet together, so heavy is ×1.5 (assumed: no published
    // sweet-shop figure was found). The ghee rubbed on the palms to shape them is not counted.
    fat: { type: 'ghee', g: 12.93, heavy_factor: 1.5 },
    yield: {
      water_g: 0, moisture_pct: 10.8,
      how: 'Taken to be 10.8% water, as USDA’s analysed vanilla fudge made from a recipe (FDC 167579), judged the closest food: milk solids and sugar cooked until they set. Assumed: USDA has analysed no penda.',
    },
    servings: [{ unit: 'penda', label: '1 penda', share: 1 / 20, source: 'J Cooking Odyssey: 20 penda from 300 g khoya' }],
    estimated: 'The khoya is built from milk (USDA has none), and half the milk solids come from milk powder (B). The moisture is a fudge’s, not measured on penda.',
    sources: [
      { cite: 'J Cooking Odyssey, Kesar mawa na penda', url: 'https://www.jcookingodyssey.com/kesar-mawa-peda-penda-indian-style/' },
      { cite: 'Foodviva, Milk peda (instant, with milk powder)', url: 'https://foodviva.com/desserts-sweets-recipes/milk-peda-instant/' },
      { cite: 'USDA SR Legacy 167579, Candies, fudge, vanilla, prepared-from-recipe: 10.8 g water per 100 g (the moisture)' },
    ],
  },

  {
    id: 'kopra-pak',
    name: 'Kopra pak',
    aliases: [
      'kopra paak', 'kopra pak barfi', 'topra pak', 'topra paak', 'khopra pak', 'koprapak', 'coconut barfi',
      'coconut burfi', 'nariyal barfi', 'nariyal burfi', 'nariyal ki barfi', 'kesar kopra pak', 'mawa kopra pak',
      'કોપરા પાક', 'ટોપરા પાક', 'કોપરાપાક', 'नारियल बर्फी', 'नारियल की बर्फी',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true, // sugar is about two fifths of the weight
    // Per 1¼ cups desiccated coconut, J Cooking Odyssey's kopra pak (A; USDA shredded desiccated coconut 93 g a cup,
    // 116.25 g). Foodviva's coconut barfi (B) uses 1 cup grated fresh coconut (USDA 80 g a cup shredded); fresh coconut
    // is 53% solids and desiccated 97%, so B is scaled by coconut solids, 112.8 g against 42.4 g, ×2.659, and each
    // coconut counts at half. Sugar: ½ cup + 2 tbsp (A, 125.2 g) and ½ cup (B, 100 g, ×2.659 = 265.9 g). A alone adds
    // ½ cup grated khoya (taken at USDA's crumbled feta, 150 g a cup, assumed: a crumbly fresh milk solid; 75 g); B
    // alone 2 tbsp condensed milk (USDA 306 g a cup), 2 tbsp milk and 3 tbsp chopped cashews (USDA 8.6 g a tbsp); each
    // at half. Cardamom ½ tsp (A) and ¼ tsp (B). Left out: A's ¼ cup of syrup water (boiled off), saffron (12
    // strands), food colour, and the nut, rose-petal and silver-leaf garnish.
    batch: [
      ['coconut_dry', 58.13], ['coconut_fresh', 106.4], ['sugar', 195.55], ['khoya_from_milk', 37.5],
      ['condensed_milk', 50.85], ['milk', 40.55], ['cardamom', 1.17], ['cashews', 34.3],
    ],
    cook: { dairy: 'milk_heated' },
    rf: { khoya_from_milk: 'milk_1h' },
    // Ghee cooked into the mixture: 1 tbsp (A, 12.8 g) and ½ tbsp (B, 6.4 g, ×2.659 = 17.0 g; its other ½ tbsp
    // greases the plate and is not counted); the mean, 14.9 g. Structural, so heavy is ×1.5 (assumed: no published
    // sweet-shop figure was found).
    fat: { type: 'ghee', g: 14.9, heavy_factor: 1.5 },
    yield: {
      water_g: 0, moisture_pct: 13.3,
      how: 'Taken to be 13.3% water, as USDA’s analysed coconut bar candy (FDC 170282), the closest food: coconut set in a sugar syrup and cut into bars. Assumed: USDA has analysed no Indian coconut barfi.',
    },
    servings: [
      { unit: 'piece', label: '1 piece', g: 43, source: 'J Cooking Odyssey: 8 pieces from its batch, which comes to about 345 g at this moisture (299 g of solids ÷ 0.867), so 43 g each' },
    ],
    estimated: 'Khoya is built from milk and its cup weight is assumed. Half the coconut is fresh and half desiccated, from the two recipes. The moisture is a coconut candy bar’s, not measured on kopra pak.',
    sources: [
      { cite: 'J Cooking Odyssey, Kopra pak (Gujarati topra pak)', url: 'https://www.jcookingodyssey.com/mawa-kesar-kopratopra-paak-raksha/' },
      { cite: 'Foodviva, Coconut burfi (nariyal barfi)', url: 'https://foodviva.com/desserts-sweets-recipes/coconut-burfi-nariyal-barfi/' },
      { cite: 'USDA SR Legacy 170282, Candies, coconut bar, not chocolate covered: 13.3 g water per 100 g (the moisture)' },
    ],
  },

  {
    id: 'dudhi-no-halvo',
    name: 'Dudhi no halvo',
    aliases: [
      'dudhi no halwo', 'dudhi no halwa', 'dudhi halvo', 'dudhi halwa', 'doodhi halwa', 'dudhi nu halwa',
      'lauki halwa', 'lauki ka halwa', 'ghiya halwa', 'ghiya ka halwa', 'bottle gourd halwa', 'દૂધીનો હલવો',
      'દૂધી નો હલવો', 'लौकी का हलवा', 'घीया का हलवा',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true, // the added sugar and condensed milk carry most of the carbohydrate
    // Per 250 g grated bottle gourd, J Cooking Odyssey's batch (A, weighed). Foodviva (B) grates 2½ cups; USDA gives
    // only 1-inch pieces, 116 g a cup, so 290 g (assumed), and B is scaled ×0.862. Milk: ¾ cup (A, 183 g) and 1 cup
    // of 250 ml (B; USDA 244 g a cup, 257.8 g). Sugar: 5–6 tbsp (A, the middle, 69.3 g) and 3 tbsp (B). A alone adds
    // 50 g khoya (built from milk) and B alone 3 tbsp condensed milk (USDA 306 g a cup), each at half. Nuts: A's 2–3
    // tbsp chopped almonds and pistachios (2½ tbsp, split equally, assumed; USDA whole almonds 143 and pistachios
    // 123 g a cup); B's 10 cashews (1.5 g each, assumed: USDA gives no count), 10 almonds (USDA 1.2 g each) and 15
    // raisins (USDA 50 raisins = 26 g). Cardamom 1 tsp (A) and ¼ tsp (B). A's silver leaf and rose petals are a
    // garnish, left out.
    batch: [
      ['bottle_gourd', 250], ['milk', 202.6], ['sugar', 50.95], ['khoya_from_milk', 25], ['condensed_milk', 24.75],
      ['almonds', 10.75], ['pistachios', 4.8], ['cashews', 6.45], ['raisins', 3.35], ['cardamom', 1.2],
    ],
    cook: { veg: 'veg_boiled', dairy: 'milk_30min' },
    rf: { khoya_from_milk: 'milk_1h' },
    // The ghee the dudhi is sautéed in is structural: 4 tbsp (A, 51.2 g) and 2 tbsp (B, 25.6 g, ×0.862 = 22.1 g);
    // the mean, 36.65 g. Heavy is ×1.5 (assumed: no published halwai or festive figure was found).
    fat: { type: 'ghee', g: 36.65, heavy_factor: 1.5 },
    yield: {
      eaten_change_pct: -19,
      how: 'Everything that goes in, the ghee included, loses 19% as eaten: FSANZ AUSNUT weight-change factor for milk pudding and rasmalai, a traditional South Asian milk dessert, boiled, the closest published factor. Both recipes cook the milk until it dries up, and B squeezes the grated dudhi first, so the real loss may be larger (assumed).',
    },
    servings: [
      { unit: 'serving', label: '1 serving', share: 1 / 4, source: 'J Cooking Odyssey: 4 servings from 250 g bottle gourd' },
      katori(180, 'about 0.9 g/ml, judged: a soft, moist halwa, a little denser than sheero (0.85 g/ml) and lighter than USDA cooked Cream of Wheat (1.02 g/ml)'),
    ],
    estimated: 'The weight loss is a milk pudding’s from FSANZ; a halvo cooked drier is richer per 100 g than shown.',
    sources: [
      { cite: 'J Cooking Odyssey, Dudhi halwa (lauki halwa)', url: 'https://www.jcookingodyssey.com/lauki-dudhi-halwa/' },
      { cite: 'Foodviva, Dudhi halwa (lauki ka halwa)', url: 'https://foodviva.com/desserts-sweets-recipes/dudhi-halwa-recipe/' },
      { cite: 'FSANZ AUSNUT weight-change factors: milk pudding, rasmalai (traditional South Asian milk dessert), boiled, −19%' },
    ],
  },
];

// Jalebi is written but held out of DISHES (not exported): no source gives how much syrup a jalebi takes up, so
// the sugar and the moisture are worked back from four ready-to-eat labels that list no ingredients and range from
// 8% to 42% water. That is a guess, not a measurement; it stays out until a measured syrup uptake or moisture is found.
const HELD_JALEBI = {
    id: 'jalebi',
    name: 'Jalebi',
    aliases: ['jalebis', 'jilebi', 'jalabi', 'jilapi', 'kesar jalebi', 'crispy jalebi', 'જલેબી', 'जलेबी'],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true,
    // Per 125 g maida, Indian Healthy Recipes' batch (B, weighed); Foodviva (A) uses ½ cup (USDA 125 g a cup, 62.5 g),
    // so it is scaled ×2. Batter: cornstarch 1 tbsp (A, USDA 8 g a tbsp, ×2 = 16 g) and 8 g (B, weighed); yogurt ¼ cup
    // (A, ×2) and ½ cup (B), 122.5 g in both; raising agent ½ tsp baking soda (B, 2.3 g) and ¼ tsp baking powder (A,
    // ×2 = ½ tsp, counted as soda, assumed). Water (¼ cup in A ×2, ½ cup in B) only changes the batter. Left out:
    // turmeric (a pinch to ⅛ tsp), B's teaspoon of lemon juice, and the syrup's lemon juice, cardamom and saffron (under
    // 1 g each in what the jalebi takes up).
    // Sugar taken up from the syrup: neither recipe says how much syrup stays in the jalebi (A boils ½ cup sugar, ×2 =
    // 200 g; B 300 g). It is taken from four labels of ready-to-eat jalebi (below): their sugars are on average 2.30
    // times their other carbohydrate (3.11, 3.22, 1.62 and 1.23), which here is the starch of the maida and cornstarch,
    // 106.0 g. So the jalebi carries 243.6 g of sugars; less the yogurt's 5.7 g and the maida's 0.3 g, 237.5 g of syrup
    // sugar, 95% of the mean 250 g the recipes boil.
    batch: [['maida', 125], ['cornstarch', 12], ['yogurt', 122.5], ['baking_soda', 2.3], ['sugar', 237.5]],
    cook: { bread: 'flour_sauteed', flour: 'flour_sauteed', dairy: 'milk_heated' },
    // Deep-fried: the jalebi's TOTAL fat, % of the weight as eaten, from four Open Food Facts labels of ready-to-eat
    // jalebi (each one figure): 14 (barcode 8901777595107), 12.7 (Royal, 5015093130188), 8.89 (Anand spiral jalebi,
    // 0878776000582) and 8.75 (KXB red jalebi, 0812042004829). Normal is their mean, 11.09; light the lowest; heavy the
    // highest. Both recipes fry in oil with a spoon or two of ghee added, so the fat is groundnut oil. No lab analysis
    // of jalebi was found.
    fat: { type: 'groundnut_oil', total_fat_pct: { light: 8.75, normal: 11.09, heavy: 14 } },
    yield: {
      moisture_pct: 21.15,
      how: 'Taken to be 21.15% water: the mean of the same four labels’ water by difference (100 less carbohydrate, fat, protein and salt: 8.0, 18.9, 42.2 and 15.5). The labels give no water, so this is an estimate; the fried batter and the syrup it soaks up are both inside it.',
    },
    servings: [
      { unit: 'piece', label: '1 jalebi', g: 40, source: 'KXB red jalebi label (Open Food Facts 0812042004829): 1 piece = 40 g' },
      { unit: 'serving', label: '1 serving', share: 1 / 8, source: 'both recipes: 8 servings per 125 g maida (Foodviva 4 from 62.5 g; Indian Healthy Recipes 8 from 125 g)' },
    ],
    estimated: 'The fat, the syrup taken up and the moisture come from four packaged jalebi labels that list no ingredients, and they vary widely (water 8–42%). Fresh jalebi from a sweet shop may differ.',
    sources: [
      { cite: 'Foodviva, Jalebi', url: 'https://foodviva.com/desserts-sweets-recipes/jalebi/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Jalebi', url: 'https://www.indianhealthyrecipes.com/jalebi-recipe/' },
      { cite: 'Open Food Facts 8901777595107, Jalebi: 14 g fat, 74 g carbohydrate (56 g sugars), 4 g protein per 100 g', url: 'https://world.openfoodfacts.org/product/8901777595107' },
      { cite: 'Open Food Facts 5015093130188, Royal Jalebi: 12.7 g fat, 65.9 g carbohydrate (50.3 g sugars), 2.3 g protein, 0.18 g salt per 100 g', url: 'https://world.openfoodfacts.org/product/5015093130188' },
      { cite: 'Open Food Facts 0878776000582, Anand Spiral Jalebi: 8.89 g fat, 46.7 g carbohydrate (28.9 g sugars), 2.2 g protein per 100 g', url: 'https://world.openfoodfacts.org/product/0878776000582' },
      { cite: 'Open Food Facts 0812042004829, KXB Red Jalebi: 8.75 g fat, 72.5 g carbohydrate (40 g sugars), 3.25 g protein per 100 g', url: 'https://world.openfoodfacts.org/product/0812042004829' },
    ],
};
