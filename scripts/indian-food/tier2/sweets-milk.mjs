// Tier 2, Hindi-belt North Indian sweets, the milk ones: kheer, sewaiyan kheer, makhana kheer, rabri, meetha daliya
// and gajar ka halwa. Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier2/sweets-milk.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (sugar 4.2 g a tsp, 12.6 g a tbsp and 200 g a cup; ghee 4.3 g a tsp and 12.8 g a tbsp; milk 244 g a 240 ml
// cup, so a litre is 1016.7 g; cardamom 2.0 g a tsp; a pinch of saffron 1/16 tsp, 0.044 g, as tier 1 does); any other
// measure names its USDA food: almonds 1.2 g each, 108 g a cup slivered and 143 g a cup whole (chopped almonds are
// counted at the whole-kernel cup, as tier 1's dudhi no halvo does); pistachios 0.7 g a kernel and 123 g a cup;
// cashews 8.6 g a tbsp and 137 g a cup (USDA dry-roasted cashews, 170571, the cashew entry with spoon and cup
// measures); a cashew 1.5 g (assumed, as tier 1 does: USDA gives no count); raisins 145 g a cup and 0.52 g each (USDA
// 50 raisins = 26 g). Chironji (charoli) has no USDA entry, so it is counted as almonds, weighed as a small seed at
// sesame's 9 g a tbsp (assumed, as tier 1's doodh pak does). Green cardamom pods are not weighed by USDA: where one
// recipe counts pods and the other measures ground cardamom, the measured amount stands for both (assumed). Rose
// water and kewra water (no USDA entry, a teaspoon or two) and whole cloves (under 1 g) are left out.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

const BOGNAR = 'Bognár 2002, Tables on weight yield of food and retention factors of food constituents (BFE-R-02-03)';

export const DISHES = [
  {
    id: 'kheer',
    name: 'Kheer',
    aliases: [
      'chawal ki kheer', 'chawal ki khir', 'chaval ki kheer', 'chawal kheer', 'doodh chawal ki kheer', 'चावल की खीर',
      'चावल खीर', 'दूध चावल की खीर', 'rice kheer', 'rice ki kheer', 'basmati kheer', 'rice pudding', 'indian rice pudding', 'payesh', 'payasam rice'],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true, // added sugar and white rice are about 70% of the carbohydrate; the rest is milk sugar
    // Per 2 litres of full-fat milk, Maayeka's batch (A), which weighs its rice (100 g) and sugar (175 g); Cook with
    // Manali (B, 1 litre, rice 65 g and sugar 50–62.5 g weighed by the recipe) is scaled ×2. Milk: 2 litres, 2033.3 g.
    // Rice: 100 g (A, short-grain or broken) and 130 g (B, basmati); the mean, 115 g, counted as USDA's raw long-grain
    // rice. Sugar: 175 g (A) and 4–5 tbsp, the middle of its own 50–62.5 g, 56.25 g ×2 = 112.5 g (B); mean 143.8 g.
    // Nuts stirred in: A's 15 almonds (18 g) and 15 pistachios (10.5 g); B's 3 tbsp chopped cashews and almonds (split
    // equally, assumed: 1½ tbsp almonds at 8.9 g a tbsp, 13.4 g ×2 = 26.8 g; 1½ tbsp cashews, 12.9 g ×2 = 25.8 g).
    // Almonds: mean of 18 and 26.8 g, 22.4 g, plus A's 2 tsp chironji (6 g) at half, 3 g: 25.4 g. Cashews (B only) and
    // pistachios (A only) at half: 12.9 g and 5.25 g. Raisins: A's 1½ tbsp (13.6 g) at half, 6.8 g. Cardamom: A's ½ tsp
    // (1 g); B's 3–4 crushed pods take it. Saffron: A's pinch, at half. Left out: B's rose water (optional).
    batch: [
      ['milk', 2033.3], ['rice', 115], ['sugar', 143.8], ['almonds', 25.4], ['cashews', 12.9], ['pistachios', 5.25],
      ['raisins', 6.8], ['cardamom', 1], ['saffron', 0.02],
    ],
    // A cooks about 85 minutes (40 before the sugar, 45 after), B about 35–50; USDA's 1-hour heated-milk class
    // (assumed, as doodh pak). The rice simmers in the milk it is eaten with.
    cook: { dairy: 'milk_1h', grain: 'rice_water_used' },
    // The ghee: B tosses the soaked rice in 1 tsp (4.3 g, ×2 = 8.6 g); A greases the pan with ghee but gives no
    // amount, so B's stands for both and normal rests on B alone. Heavy ×2 (assumed, as doodh pak: no published
    // festive figure found).
    fat: { type: 'ghee', g: 8.6, heavy_factor: 2 },
    yield: {
      water_g: 16.3,
      moisture_pct: 67.4,
      how: 'Neither recipe gives the volume it ends with (A simmers about 85 minutes, B about 35–50, until the milk has thickened well), so the kheer is taken to be 67.4% water, as USDA’s analysed arroz con leche (SR Legacy 168063, restaurant rice pudding), the nearest analysed food: rice simmered in sweetened milk in an open pan. The water in water_g is the soak water B’s rice takes up (25% of its weight, as RECIPE-SPEC assumes for rice; B only, so at half); it only feeds the check. FSANZ’s factor for a South Asian sweet rice pudding stewed in milk (−1%) was not used: both recipes boil the milk down uncovered for 35–85 minutes.',
    },
    servings: [
      katori(211, 'about 1.05 g/ml: USDA arroz con leche, the same kind of rice pudding, is 253 g a cup'),
      { unit: 'serving', label: '1 bowl', share: 1 / 6, source: 'Maayeka: 6 servings from 2 litres milk' },
    ],
    estimated: 'How far the milk is boiled down sets every number per 100 g; neither recipe states it, so the water share is US rice pudding’s. A thinner kheer has fewer calories per katori.',
    sources: [
      { cite: 'Maayeka (Anjana Chaturvedi), Chawal ki kheer (rice pudding)', url: 'https://maayeka.com/2013/01/chawal-ki-kheer-rice-pudding.html' },
      { cite: 'Cook with Manali, Kheer recipe (simple, homestyle)', url: 'https://www.cookwithmanali.com/rice-kheer/' },
      { cite: 'USDA SR Legacy 168063, Restaurant, Latino, arroz con leche (rice pudding): 67.4 g water per 100 g, 253 g a cup (the moisture and the katori)' },
    ],
  },

  {
    id: 'sewaiyan-kheer',
    name: 'Sewaiyan kheer',
    aliases: [
      'seviyan kheer', 'sewaiyan ki kheer', 'seviyan ki kheer', 'sevaiyan kheer', 'sewai kheer', 'sevai kheer',
      'sevai ki kheer', 'sewai ki kheer', 'semiya kheer', 'सेवइयां की खीर', 'सेवई की खीर', 'सेवइयों की खीर', 'सेवइयाँ खीर',
      'vermicelli kheer', 'vermicelli milk pudding', 'seviyan', 'sevaiyan', 'shevaya kheer'],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true, // added sugar and the white-flour vermicelli are about 80% of the carbohydrate
    // Per 100 g roasted vermicelli and 1 litre of full-fat milk: Whisk Affair (A) weighs its cup of vermicelli at
    // 100 g; Veg Recipes of India (B) uses 1 cup too, counted at A's weighing of the same product, so B needs no
    // scaling. Milk 1 litre in both (1016.7 g). Sugar: ½ cup (A, 100 g) and 7–8 tbsp (B, the middle, 94.5 g); mean
    // 97.3 g. Raisins: 15–20 (A, the middle, 9.1 g) and 1 tbsp (B, 9.1 g). Cardamom: 1 tsp (A) and ½ tsp (B). B alone
    // stirs in 1 tbsp almond slivers (6.75 g) and 1 tbsp chopped cashews (optional, but part of its kheer; 8.6 g), and
    // 10–12 saffron strands (a pinch), each at half. Left out: A's almonds and pistachios (sprinkled on top), B's
    // 3 cloves (whole, under 1 g) and dried rose petals (optional).
    batch: [
      ['vermicelli', 100], ['milk', 1016.7], ['sugar', 97.3], ['raisins', 9.1], ['almonds', 3.4], ['cashews', 4.3],
      ['cardamom', 1.5], ['saffron', 0.02],
    ],
    // The vermicelli is roasted in ghee, then simmered in the milk: USDA's sautéed-and-simmered grain class (its rice
    // row, the nearest grain), as tier 1's lapsi. The milk simmers about 20 minutes in A and less in B: USDA's
    // 30-minute heated-milk class (assumed).
    cook: { grain: 'rice_sauteed_simmered', dairy: 'milk_30min' },
    // The ghee the vermicelli is roasted in: 1 tbsp in both (12.8 g). Heavy ×2 (assumed: no published festive figure
    // found).
    fat: { type: 'ghee', g: 12.8, heavy_factor: 2 },
    yield: {
      water_g: 0,
      loss_pct: 12,
      how: 'Everything that goes in, less 12% boiled off: Bognár 2002 gives semolina pudding 0.88 ± 0.04, the nearest published figure (wheat cooked a short while in milk; seviyan is semolina pasta), as tier 1’s sooji no sheero uses it. Neither recipe gives the volume it ends with, so the factor is an assumption.',
    },
    servings: [
      katori(210, 'about 1.05 g/ml, judged: USDA arroz con leche, another milk pudding thickened by a cooked cereal, is 253 g a cup'),
      { unit: 'serving', label: '1 bowl', share: 1 / 4, source: 'Whisk Affair and Veg Recipes of India: 4 servings from 1 litre milk' },
    ],
    estimated: 'The water boiled off is a German semolina pudding’s (Bognár), not measured for seviyan kheer; a kheer simmered longer is richer per katori.',
    sources: [
      { cite: 'Whisk Affair (Neha Mathur), Seviyan kheer (vermicelli kheer): 1 cup roasted vermicelli weighed at 100 g', url: 'https://www.whiskaffair.com/sevai-ki-kheer/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Seviyan kheer (vermicelli kheer)', url: 'https://www.vegrecipesofindia.com/seviyan-kheer-vermicelli-kheer/' },
      { cite: `${BOGNAR}: semolina pudding, 0.88 ± 0.04` },
    ],
  },

  {
    id: 'makhana-kheer',
    name: 'Makhana kheer',
    aliases: [
      'makhane ki kheer', 'makhane ki khir', 'phool makhana kheer', 'phool makhane ki kheer', 'phool makhana ki kheer',
      'makhana ki kheer', 'मखाने की खीर', 'मखाना खीर', 'फूल मखाने की खीर', 'makhana payasam', 'fox nut kheer',
      'foxnut kheer', 'lotus seed kheer', 'makhana milk pudding',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true, // added sugar is just over half the carbohydrate
    // Per 65 g makhana, Maayeka's batch (A), which weighs its makhana (65 g) and milk (750 g). Whisk Affair (B) uses
    // 2 cups makhana, counted at USDA's 32 g a cup of dried lotus seeds (64 g; that the cup is of popped makhana is
    // assumed, but it lands next to A's own weighing), so B is scaled ×1.016. Milk: 750 g (A) and 4 cups (B, 976 g,
    // ×1.016 = 991.2 g); mean 870.6 g. Sugar: ¾ cup (A, 150 g) and ¼ cup (B, 50 g ×1.016 = 50.8 g); mean 100.4 g.
    // Nuts, cooked in by both: almonds, 10 (A, 12 g) and 2 tbsp slivered (B, 13.5 g ×1.016 = 13.7 g), mean 12.9 g, plus
    // A's 2 tsp chironji (6 g) at half: 15.9 g; cashews, 10 (A, 15 g) and 2 tbsp slivered (B, 17.2 g ×1.016 = 17.5 g),
    // mean 16.2 g; pistachios, 10 (A, 7 g) and 2 tbsp slivered (B, 15.4 g ×1.016 = 15.6 g), mean 11.3 g. Raisins: B's
    // 2 tbsp (18.4 g after scaling) at half, 9.2 g. Cardamom: A's ½ tsp (1 g); B's 2–3 crushed pods take it. Saffron:
    // ¼ tsp (A, USDA 0.7 g a tsp, 0.175 g) and 15–20 strands (B, a pinch); mean 0.11 g. Left out: B's nuts on top.
    batch: [
      ['makhana', 65], ['milk', 870.6], ['sugar', 100.4], ['almonds', 15.9], ['cashews', 16.2], ['pistachios', 11.3],
      ['raisins', 9.2], ['cardamom', 1], ['saffron', 0.11],
    ],
    // A simmers about 30 minutes, B about 25 after the boil: USDA's 30-minute heated-milk class (assumed).
    cook: { dairy: 'milk_30min' },
    // The ghee the makhana is roasted in: 2 tsp (A, in its method only, 8.6 g) and 2 tbsp (B, 25.6 g ×1.016 = 26 g);
    // the mean, 17.3 g. Heavy ×2 (assumed: no published festive figure found).
    fat: { type: 'ghee', g: 17.3, heavy_factor: 2 },
    yield: {
      water_g: 0,
      eaten_change_pct: -19,
      how: 'Everything that goes in, the ghee included, loses 19% as eaten: FSANZ AUSNUT weight-change factor for milk pudding and rasmalai, a traditional South Asian milk dessert, boiled, the closest published factor (assumed: neither recipe gives the volume it ends with).',
    },
    servings: [
      katori(210, 'about 1.05 g/ml, judged: USDA arroz con leche, a milk pudding thickened by a cooked starchy food, is 253 g a cup'),
      { unit: 'serving', label: '1 bowl', share: 1 / 6, source: 'Maayeka: 6 servings from 65 g makhana' },
    ],
    estimated: 'The weight lost in cooking is FSANZ’s for a South Asian milk pudding, not measured for this kheer, and B’s cup of makhana is weighed as USDA’s dried lotus seeds.',
    sources: [
      { cite: 'Maayeka (Anjana Chaturvedi), Phool makhana kheer (makhane ki kheer)', url: 'https://maayeka.com/2016/08/how-to-make-phool-makhana-kheer.html' },
      { cite: 'Whisk Affair (Neha Mathur), Makhana kheer (makhane ki kheer)', url: 'https://www.whiskaffair.com/makhana-kheer-recipe/' },
      { cite: 'FSANZ AUSNUT weight-change factors: milk pudding, rasmalai (traditional South Asian milk dessert), boiled, −19%' },
      { cite: 'USDA SR Legacy 170149, Seeds, lotus seeds, dried: 1 cup = 32 g (B’s makhana)' },
    ],
  },

  {
    id: 'rabri',
    name: 'Rabri',
    aliases: [
      'rabdi', 'rabadi', 'rabari', 'lachha rabri', 'lachha rabdi', 'lachhedar rabri', 'kesar rabri', 'kesar rabdi',
      'रबड़ी', 'रबडी', 'रबरी', 'लच्छा रबड़ी', 'केसर रबड़ी', 'rabri sweet', 'rabdi sweet', 'rabri dessert',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: false, // added sugar is about 40% of the carbohydrate; the rest is milk sugar
    // Per 1.5 litres of full-fat milk, the batch in both recipes: Indian Healthy Recipes (A) and Cook with Manali (B),
    // so no scaling. Milk 1.5 litres (1525 g). Sugar: 4–5 tbsp (A, the middle, 56.7 g) and ¼ cup (B, its own weight,
    // 50 g); mean 53.4 g. Almonds stirred in at the end by both: 10 (A, 12 g) and 12 (B, 14.4 g); mean 13.2 g. A alone
    // adds 15–20 pistachios (the middle, 12.25 g), at half. Cardamom ½ tsp (A) and ¼ tsp (B). Saffron: 10 strands (A)
    // and a generous pinch (B), each a pinch. Left out: the rose water in both (optional in A, ½ tsp in B).
    batch: [['milk', 1525], ['sugar', 53.4], ['almonds', 13.2], ['pistachios', 6.1], ['cardamom', 0.75], ['saffron', 0.04]],
    // B simmers 1 hour 20 minutes, Veg Recipes of India 1 hour 15 minutes: USDA's 1-hour heated-milk class.
    cook: { dairy: 'milk_1h' },
    fat: null, // no fat is added: the malai layers are the milk's own fat
    yield: {
      water_g: 0,
      loss_pct: 62.6,
      how: 'Both recipes simmer their 1.5 litres down to 2 cups, a third of the volume (B says so; A goes from 6 cups to 2), and Veg Recipes of India stops at a third too. The volume lost is water boiled off, about 1000 ml (1000 g), which is 62.6% of everything in the pot (1598 g). The few millilitres the dissolved sugar and the nuts add to the final 2 cups are not counted, so the true loss is a little larger.',
    },
    servings: [
      katori(212, 'about 1.06 g/ml, judged as for basundi: USDA evaporated milk, milk with about 60% of its water boiled off, is 252 g a cup (1.05 g/ml), and rabri carries dissolved sugar as well'),
      { unit: 'serving', label: '1 serving', share: 1 / 4, source: 'Indian Healthy Recipes: 4 servings from 1.5 litres milk' },
    ],
    sources: [
      { cite: 'Indian Healthy Recipes (Swasthi), Rabri recipe (rabdi): 1½ litres simmered to 2 cups', url: 'https://www.indianhealthyrecipes.com/rabri-recipe-video/' },
      { cite: 'Cook with Manali, Rabdi recipe: 1.5 litres reduced to a third, 2 cups', url: 'https://www.cookwithmanali.com/rabdi-recipe/' },
      { cite: 'Veg Recipes of India, Rabdi (traditional rabri): milk cooked to a third of its volume (the end point checked)', url: 'https://www.vegrecipesofindia.com/rabri-recipe-rabdi-recipe/' },
    ],
  },

  {
    id: 'meetha-daliya',
    name: 'Meetha daliya',
    aliases: [
      'meetha dalia', 'mitha daliya', 'mitha dalia', 'doodh daliya', 'doodh dalia', 'dudh daliya', 'daliya ki kheer',
      'dalia kheer', 'daliya kheer', 'मीठा दलिया', 'दूध दलिया', 'दलिया की खीर', 'sweet daliya', 'sweet dalia', 'milk dalia',
      'milk daliya', 'sweet cracked wheat in milk', 'sweet broken wheat porridge', 'cracked wheat milk porridge',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: false, // added sugar is about 40% of the carbohydrate; most of the rest is whole wheat and milk
    // Per 1 cup of daliya, Maayeka's batch (A; USDA dry bulgur 140 g a cup, as tier 1's lapsi); Whisk Affair (B, ½ cup)
    // is scaled ×2. Both roast the daliya in ghee, pressure cook it in water, then simmer it in milk. Milk: 3 cups (A,
    // 732 g) and 2 cups (B, 488 g ×2 = 976 g); mean 854 g. Sugar: ¾ cup (A, 150 g) and 3 tbsp (B, 37.8 g ×2 = 75.6 g);
    // mean 112.8 g. Cardamom ½ tsp (A, 1 g) and 1 tsp crushed (B, 2 g ×2 = 4 g); mean 2.5 g. Almonds: 10 (A, 12 g) and
    // 1 tbsp slivered (B, 6.75 g ×2 = 13.5 g); mean 12.75 g. B alone folds in 1 tbsp slivered cashews (8.6 g) and 1 tbsp
    // slivered pistachios (USDA 123 g a cup, 7.7 g), each ×2 and at half. Raisins: A's 2 tbsp (18.1 g); B's "handful"
    // has no measure, so A's amount stands for both. Saffron: a pinch in both (optional in B).
    batch: [
      ['fada_cracked_wheat', 140], ['milk', 854], ['sugar', 112.8], ['almonds', 12.75], ['cashews', 8.6],
      ['pistachios', 7.7], ['raisins', 18.1], ['cardamom', 2.5], ['saffron', 0.04],
    ],
    // Roasted in ghee, then cooked: USDA's sautéed-and-simmered grain class (its rice row), as lapsi. The milk simmers
    // about 10–13 minutes (A) and 9 (B): USDA's heated-milk class (about 10 minutes).
    cook: { grain: 'rice_sauteed_simmered', dairy: 'milk_heated' },
    // The ghee the daliya is roasted in: 3 tbsp (A, 38.4 g) and 1 tbsp (B, 12.8 g ×2 = 25.6 g); the mean, 32 g. It
    // flavours a porridge rather than holding a sweet together, so heavy is ×2 (assumed: no published festive figure).
    fat: { type: 'ghee', g: 32, heavy_factor: 2 },
    yield: {
      water_g: 480,
      eaten_change_pct: -13,
      how: 'Everything that goes in, the cooking water (2 cups in A, 1 cup in B ×2; 480 g) and the ghee included, loses 13% as eaten: FSANZ AUSNUT weight-change factor for hot porridge made from grains other than rice, simmered, the closest published factor (assumed: neither recipe gives the volume it ends with).',
    },
    servings: [
      katori(200, 'about 1.0 g/ml, judged: USDA cooked Cream of Wheat, a smooth wheat porridge, is 245 g a cup (1.02 g/ml); daliya’s coarser grains leave a little more air'),
      { unit: 'serving', label: '1 bowl', share: 1 / 4, source: 'Maayeka: 4 servings from 1 cup daliya' },
    ],
    estimated: 'The cracked wheat is counted as bulgur (USDA has no raw daliya), and the weight lost is FSANZ’s for a cereal porridge, not measured for meetha daliya.',
    sources: [
      { cite: 'Maayeka (Anjana Chaturvedi), Daliya ki kheer (meetha daliya)', url: 'https://maayeka.com/2012/06/daliya-ki-kheer-metha-daliya.html' },
      { cite: 'Whisk Affair (Neha Mathur), Milk dalia (sweet broken wheat porridge)', url: 'https://www.whiskaffair.com/doodh-dalia-recipe/' },
      { cite: 'FSANZ AUSNUT weight-change factors: breakfast cereal, hot porridge type, made from cooked grains other than rice, prepared, simmered, −13%' },
    ],
  },

  {
    id: 'gajar-ka-halwa',
    name: 'Gajar ka halwa',
    aliases: [
      'gajar halwa', 'gajar ka halva', 'gajar halva', 'gajrela', 'गाजर का हलवा', 'गाजर हलवा', 'गाजरेला', 'gajar no halvo',
      'gajar no halwo', 'gajar no halwa', 'ગાજરનો હલવો', 'ગાજર નો હલવો', 'carrot halwa', 'carrot halva', 'carrot pudding',
      'indian carrot pudding',
    ],
    group: 'Sweets',
    processing: 'processed',
    refined_carbs: true, // added sugar is close to 60% of the carbohydrate
    // Per 1 kg carrots: Maayeka (A) weighs 2 kg, so ×0.5; Veg Recipes of India (B) weighs 650 g, so ×1.538. The peel
    // both scrape off is not subtracted (assumed). Milk: 1 litre (A, 1016.7 g ×0.5 = 508.4 g) and 4 cups (B, 976 g
    // ×1.538 = 1501.5 g); mean 1004.9 g. Sugar: 400 g (A ×0.5 = 200 g) and 10–12 tbsp, the middle of its own 180–190 g
    // (B, 185 g ×1.538 = 284.6 g); mean 242.3 g. Khoya: A's 400 g (×0.5 = 200 g) at half, 100 g, built from milk
    // (tier 1's khoya_from_milk). Cashews: ⅓ cup pieces (A, USDA 137 g a cup, 45.7 g ×0.5 = 22.8 g) and 10–12 (B, the
    // middle, 16.5 g ×1.538 = 25.4 g); mean 24.1 g. B alone stirs in 10–12 almonds (13.2 g), 2 tbsp golden raisins
    // (18.1 g) and a pinch of saffron (optional), each ×1.538 and at half. Cardamom ½ tsp (A, 1 g ×0.5) and ½–1 tsp (B,
    // the middle, 1.5 g ×1.538); mean 1.4 g. Left out: A's 10 pistachios, which its method never adds (a garnish).
    batch: [
      ['carrot', 1000], ['milk', 1004.9], ['sugar', 242.3], ['khoya_from_milk', 100], ['cashews', 24.1], ['almonds', 10.15],
      ['raisins', 13.9], ['cardamom', 1.4], ['saffron', 0.03],
    ],
    // The carrots cook in the milk until it is gone (about an hour in both): USDA's boiled-vegetable class with the
    // liquid kept, and the 1-hour heated-milk class (assumed), also for the khoya (milk boiled down that long).
    cook: { veg: 'veg_boiled', dairy: 'milk_1h' },
    // The ghee is structural, as for any halvo: 1 cup (A, 204.8 g ×0.5 = 102.4 g; its method adds 2–3 tbsp more at the
    // end, not counted, since the ingredient list gives 1 cup) and 4 tbsp (B, 51.2 g ×1.538 = 78.8 g); the mean, 90.6 g.
    // Heavy: the conventional carrot halwa Maity Saxena et al. 2014 made as their control used ghee at 20% of the
    // grated carrot, 200 g per kg (their halwa with it measured 19.6% fat; this heavy level gives about 23%).
    fat: { type: 'ghee', g: 90.6, heavy_g: 200 },
    yield: {
      water_g: 0,
      moisture_pct: 38.1,
      how: 'Both recipes cook the carrots in the milk until it has dried up, so the halwa is taken to be 38.1% water, as a lab-analysed carrot halwa made with ghee (Maity Saxena, Raju and Bawa 2014, Table 1: 38.12 ± 0.02%, n = 4): carrots and milk 1 : 1 with khoa, sugar and nuts, cooked in an open kadai until the milk was taken up and the free moisture gone, analysed (AOAC) after freezing and thawing, as eaten. Their halwa made without ghee was 38.87% water, so the ghee level barely moves it.',
    },
    servings: [
      { unit: 'serving', label: '1 serving', share: 1 / 9.2, source: 'Veg Recipes of India: 6 servings from 650 g carrots, 9.2 per 1 kg' },
      katori(180, 'about 0.9 g/ml, judged as for tier 1’s dudhi no halvo: a soft, moist halwa, a little denser than sheero (0.85 g/ml) and lighter than USDA cooked Cream of Wheat (1.02 g/ml)'),
    ],
    estimated: 'The water left is a lab carrot halwa’s; a halwa cooked drier, as sweet shops make it, is richer per katori.',
    sources: [
      { cite: 'Maayeka (Anjana Chaturvedi), Gajar ka halwa (gajrela, carrot pudding)', url: 'https://maayeka.com/2015/01/gajar-ka-halwa-carrot-pudding.html' },
      { cite: 'Veg Recipes of India (Dassana Amit), Gajar ka halwa (traditional carrot halwa)', url: 'https://www.vegrecipesofindia.com/gajar-halwa-recipe-gajar-ka-halwa/' },
      { cite: 'Maity Saxena T, Raju PS, Bawa AS. Evaluation of sensory acceptability and storage stability of frozen carrot based dessert. J Food Sci Technol 2014;51(6):1203–1207, doi:10.1007/s13197-011-0605-8: Table 1 (moisture) and the control halwa’s ghee, 20% of the carrot (heavy)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4033741/' },
    ],
  },
];
