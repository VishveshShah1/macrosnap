// Tier 4, mithai and sweets: the Bengali milk sweets (mishti doi, sandesh, rasgulla, rasmalai and cham cham). Read by
// scripts/build-indian-dishes.mjs (check with --only scripts/indian-food/tier4/mithai-bengali.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (milk 244 g a 240 ml cup, so a litre is 1016.7 g; sugar 12.6 g a tbsp and 200 g a cup; grated jaggery packed
// 4.6 g a tsp and 13.8 g a tbsp, brown sugar the same, since the jaggery key is USDA brown sugar; yogurt 245 g a cup;
// cardamom 2.0 g a tsp; a pinch of saffron 0.044 g); any other measure names its USDA food: powdered sugar 8 g a tbsp
// unsifted (169656); semolina 167 g a cup (168933); whole milk powder 128 g a cup (173454); heavy cream 15 g a tbsp
// (170859); pistachios 123 g a cup and 0.7 g a kernel (170184); almonds 1.2 g each and 108 g a cup slivered;
// desiccated coconut 93 g a cup (USDA shredded desiccated coconut, as tier 1 weighs it). Rose water and kewra water
// (no USDA entry, a teaspoon or two) are left out, and so is the lemon juice or vinegar that curdles the milk: it
// leaves with the whey.
//
// Chhena (the fresh curd of milk curdled with lemon juice, the base of rasgulla, rasmalai, sandesh and cham cham) is
// counted as `paneer` (queso fresco with a paneer label's sodium), as RECIPE-SPEC allows, at 14.15% of the recipe's
// milk by weight: the mean of Chakraborty et al. 2021's cow-milk chhena yields (14.02% in summer, 14.28% in winter,
// Table 2), so 143.9 g from a litre (1016.7 g). Queso fresco (51.4% water, 18.1% protein, 23.8% fat) sits on the
// chhena Kaur and Goswami 2021 made for their rasgulla (50–56% moisture, 17.5–18.6% protein, 22–23% fat) and on
// Chakraborty's (53.1–53.6% moisture). 143.9 g of it carries 34.2 g fat, about what a litre of USDA whole milk holds
// (33.2 g); Chakraborty's milk was richer (4.55–5.07% fat), so the chhena is if anything a little rich. Building it
// from milk less acid whey instead (the other route RECIPE-SPEC gives) was tried and dropped: 86% of the milk drains
// off, and USDA's acid whey (170885) carries more iron, vitamin C and vitamin B6 than whole milk, so those came out
// below zero.

const DGI = 'ICMR-NIN Dietary Guidelines for Indians 2024: 1 katori = 200 ml';
const katori = (grams, density) => ({ unit: 'katori', label: '1 katori (200 ml)', g: grams, source: `${DGI}; ${density}` });

const CHHENA_SRC = {
  cite: 'Chakraborty P, Singh T, Shivhare US, Basu S. Understanding the effect of milk composition and milking season on quality characteristics of chhana. J Texture Stud 2021;52(1):45–56, doi:10.1111/jtxs.12558: Table 2, cow-milk chhena yield 14.02% (summer) and 14.28% (winter) of the milk (the chhena yield)',
  url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7891405/',
};

export const DISHES = [
  {
    id: 'mishti-doi',
    name: 'Mishti doi',
    aliases: [
      'mishti dahi', 'misti doi', 'mishti dohi', 'mishti doi bengali', 'lal doi', 'meetha dahi', 'mitha dahi',
      'meethi dahi', 'মিষ্টি দই', 'মিষ্টি দৈ', 'मिष्टी दोई', 'मीठा दही', 'मिष्टी दही', 'bengali sweet curd',
      'bengali sweet yogurt', 'bengali sweet dahi',
    ],
    group: 'Mithai and sweets',
    processing: 'processed',
    refined_carbs: true, // the added sugar and jaggery are about 70% of the carbohydrate; the rest is milk sugar
    // Per 1 litre of full-fat milk, Veg Recipes of India's batch (A, 1016.7 g); Hebbar's Kitchen (B, 3 cups, 732 g; its
    // page states no cup size, so 240 ml, as earlier files take Hebbar's cup) is scaled ×1.389. Sweetener: A weighs its palm jaggery, 175–180 g (the middle, 177.5 g); B caramelises 2 tbsp brown
    // sugar (27.6 g ×1.389 = 38.3 g), counted as the same key, since USDA brown sugar is what stands in for jaggery;
    // the mean, 107.9 g. B also boils 2 tbsp sugar into the milk (25.2 g ×1.389 = 35.0 g), at half: 17.5 g. Starter
    // curd: 2 tbsp (A, 30.6 g) and 2 tsp (B, 10.2 g ×1.389 = 14.2 g); mean 22.4 g. Cardamom: A's ½ tsp (1 g), at half.
    // Left out: B's teaspoon of water for the caramel (it boils off) and its chopped dry fruit on top (a garnish).
    batch: [['milk', 1016.7], ['jaggery', 107.9], ['sugar', 17.5], ['yogurt', 22.4], ['cardamom', 0.5]],
    // Both cook about 30 minutes (their recipe cards): USDA's 30-minute heated-milk class. The curd goes in raw once
    // the milk has cooled to warm.
    cook: { dairy: 'milk_30min' },
    rf: { yogurt: 'none' },
    fat: null, // no fat is added: the milk's own fat is in the base
    yield: {
      water_g: 0,
      loss_pct: 46.5,
      how: 'The milk is boiled down before it is sweetened and set, and that end point sets the yield. A simmers its litre to ⅓ or ½ of the volume (the middle, 5/12, so 583 ml boils off); B boils its 3 cups down to half (360 ml, ×1.389 = 500 ml). The mean, 541.7 ml of water (541.7 g), is 46.5% of everything that goes in (1165 g). Setting the curd changes the weight by nothing worth counting; the water a clay pot draws out as it sets is not counted (assumed).',
    },
    servings: [
      { unit: 'serving', label: '1 bowl', share: 1 / 4, source: 'Veg Recipes of India: 4 servings from 1 litre milk' },
      { unit: 'cup', label: '1 cup (bought, 80 g)', g: 80, source: 'Epigamia Mishti Doi, 80 g cup (Open Food Facts 8906059638329); Aashirvaad’s cup is 75 g (8901725117948)' },
      katori(208, 'about 1.04 g/ml, judged: USDA whole-milk yogurt is 245 g a cup (1.035 g/ml), and mishti doi is thicker and carries dissolved sugar'),
    ],
    estimated: 'The jaggery is counted as brown sugar. How far the milk is boiled down sets every number per 100 g; a bought cup made from milk with milk solids added and less sugar has fewer calories (the Epigamia, Aashirvaad and Red Cow labels read 136–175 kcal per 100 g).',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Mishti doi: 1 litre milk simmered to ⅓–½, 175–180 g palm jaggery', url: 'https://www.vegrecipesofindia.com/mishti-doi-recipe/' },
      { cite: 'Hebbar’s Kitchen, Mishti doi (Bengali sweet curd): 3 cups milk boiled down to half', url: 'https://hebbarskitchen.com/mishti-doi-recipe-bengali-sweet-curd/' },
      { cite: 'Open Food Facts: Epigamia Mishti Doi 80 g (8906059638329), Aashirvaad Mishti Doi 75 g (8901725117948), Red Cow Dairy Mishti Doi (8908002753004): cup sizes and the cross-check' },
    ],
  },

  {
    id: 'sandesh',
    name: 'Sandesh',
    aliases: [
      'sondesh', 'shondesh', 'sandesh sweet', 'bengali sandesh', 'chhena sandesh', 'chenna sandesh', 'narom pak sandesh',
      'naram pak sandesh', 'kora pak sandesh', 'সন্দেশ', 'संदेश', 'संदेश मिठाई', 'sandesh mithai', 'bengali cottage cheese fudge',
    ],
    group: 'Mithai and sweets',
    processing: 'processed',
    refined_carbs: true, // the added sugar and jaggery are over 90% of the carbohydrate
    // Per 1 litre of full-fat milk, the batch in both recipes: Cook with Manali (A) and Veg Recipes of India (B), so no
    // scaling. Chhena: 14.15% of the litre (see the top of the file), 143.9 g, counted as paneer.
    // Sugar: ⅓ cup powdered, weighed by A at 42 g (counted as granulated sugar, the same sucrose), and 3 tbsp (B,
    // 37.8 g); mean 39.9 g. B alone kneads in 2 tbsp palm jaggery (27.6 g), at half: 13.8 g. Cardamom: A's ⅛ tsp
    // (0.25 g), at half. Left out: the nuts and tutti frutti both put on top (garnish).
    batch: [
      ['paneer', 143.9], ['sugar', 39.9], ['jaggery', 13.8], ['cardamom', 0.13],
    ],
    // The chhena and sugar cook 4–5 minutes (A) or 8–9 (B) on a low flame: USDA's cooked-cheese class.
    rf: { paneer: 'cheese_cooked' },
    fat: null, // no fat is added
    yield: {
      water_g: 0,
      moisture_pct: 27.0,
      how: 'The sandesh is taken to be 27.0% water, as the lab-analysed control sandesh of Sanyal et al. 2011 (Table 1, n = 3): chhena with 25% cane sugar, heated about 40 minutes per kg of chhena, the only analysed sandesh found. Scaled by weight (assumed: the paper gives no such rule), a home batch of about 150 g of chhena would cook about 6 minutes, as these recipes do (4–5 and 8–9 minutes). The chhena and sugar go into the pan at about 38% water, so the cooking drives off about 28 g of water from a 1-litre batch. Their sandesh was made from buffalo milk, which gives a firmer chhena.',
    },
    servings: [
      { unit: 'piece', label: '1 sandesh', share: 1 / 7, source: 'Cook with Manali: 7 sandesh from 1 litre milk' },
    ],
    estimated: 'The water left is a lab sandesh’s (buffalo milk, 27%); a softer home sandesh cooked only a few minutes keeps more water and has fewer calories per piece. The chhena (paneer) is counted as queso fresco with a paneer label’s sodium, at a published chhena yield from the milk, and the palm jaggery is counted as brown sugar.',
    sources: [
      { cite: 'Cook with Manali (Manali Singh), Sandesh (Bengali sweet): 1 litre milk, ⅓ cup powdered sugar weighed at 42 g, 7 sandesh', url: 'https://www.cookwithmanali.com/sandesh-bengali-sweet/' },
      { cite: 'Veg Recipes of India (Dassana Amit), Sandesh (Bengali sandesh for Durga Puja)', url: 'https://www.vegrecipesofindia.com/sandesh-recipe-for-durga-pooja/' },
      CHHENA_SRC,
      { cite: 'Sanyal MK, Pal SC, Gangopadhyay SK, Dutta SK, Ganguli D, Das S, Maiti P. Influence of stabilizers on quality of sandesh from buffalo milk. J Food Sci Technol 2011;48(6):749–753, doi:10.1007/s13197-010-0176-0: Table 1, control sandesh 27.0% moisture (the yield)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3551042/' },
    ],
  },

  {
    id: 'rasgulla',
    name: 'Rasgulla',
    aliases: [
      'roshogolla', 'rosogolla', 'rasogolla', 'rossogolla', 'roshgolla', 'rasagola', 'rasagolla', 'রসগোল্লা',
      'रसगुल्ला', 'रसगोला', 'rasgula', 'rasagulla', 'ras gulla', 'rasgullah', 'bengali rasgulla', 'sponge rasgulla',
      'spongy rasgulla', 'white rasgulla', 'cottage cheese balls in syrup',
    ],
    group: 'Mithai and sweets',
    processing: 'processed',
    refined_carbs: true, // the syrup's sugar is over 95% of the carbohydrate
    // Per 1 litre of full-fat milk, the batch in both recipes: Veg Recipes of India (A) and Indian Healthy Recipes (B),
    // 18 rasgulla each, so no scaling. Chhena: 14.15% of the litre (see the top of the file), 143.9 g, counted as
    // paneer. A kneads in 1 tsp sooji (3.5 g; B none), at half: 1.74 g. The
    // balls cook in a syrup of 2 cups sugar and 1 litre water (A, 400 g and 1000 g) or 1½ cups sugar and 4 cups water
    // (B, 300 g and 960 g). Only the syrup a ball takes up is eaten with it, so the sugar here is not the pot's 350 g
    // (the mean) but what the lab analyses below say a rasgulla holds: 37.8% of its weight is sugar and 45.3% water.
    // The dry matter of the chhena and sooji (71.4 g) is then the other 16.9%, so the batch weighs 71.4 ÷ 0.169 =
    // 422.5 g and holds 0.378 × 422.5 = 159.7 g of sugar, 46% of what the pot had. Left out: the rose water or
    // cardamom (A, B) that flavours the syrup.
    batch: [['paneer', 143.9], ['semolina', 1.74], ['sugar', 159.7]],
    // The balls simmer about 10 minutes (A) or 9–15 (B): USDA's cooked-cheese class; the sooji boils in the syrup.
    rf: { paneer: 'cheese_cooked' },
    cook: { bread: 'flour_boiled' },
    fat: null, // no fat is added
    yield: {
      water_g: 980,
      moisture_pct: 45.31,
      how: 'The rasgulla is taken as the lab analyses say a rasgulla is: 45.31% water (Sarkar et al. 2020, normal rasgulla, Table 1, AOAC) and 37.8% sugar, the mean of that rasgulla’s 37.02% carbohydrate and the 38.55% sucrose of Kaur and Goswami 2021’s control rasgulla (Table 2, ISI methods). Sarkar’s balls (from milk of 3.6% fat) cooked 20–25 minutes in 50–60 °Brix syrup and soaked 6 hours in 35–40 °Brix syrup; Kaur and Goswami’s (from milk of 4% fat) cooked in 50 °Brix syrup and soaked 8 hours at 4 °C in 40 °Brix syrup before analysis. Kaur and Goswami’s 52.20% moisture is not used: with their sucrose, fat, protein, ash and fibre their row adds up to about 104.6%, while Sarkar’s adds up to 100.8%. The water in water_g is the syrup water in the pot (1000 and 960 g, the mean); it only feeds the check, since most of the syrup stays in the pot.',
    },
    servings: [
      { unit: 'piece', label: '1 rasgulla (home size)', share: 1 / 18, source: 'Veg Recipes of India and Indian Healthy Recipes: 18 rasgulla from 1 litre milk' },
      { unit: 'piece', label: '1 rasgulla (sweet-shop size, 50 g)', g: 50, source: 'Bikaji Rasgulla label, serving 1 piece = 50 g (Open Food Facts 8906005502063); the label does not say whether that weight includes syrup' },
    ],
    estimated: 'How much syrup a rasgulla holds is taken from two lab rasgullas soaked in 35–40 °Brix syrup; the home recipes leave theirs in a thinner syrup (24–29% sugar at the start), so a home rasgulla is juicier and less sweet than this, and the syrup spooned over it is not counted. The chhena (paneer) is counted as queso fresco with a paneer label’s sodium, at a published chhena yield from the milk; some of its fat leaves into the syrup in cooking (Kaur and Goswami), which this does not take out, so the fat may be a little high (the labs found 5.6 and 8.2 g per 100 g).',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Rasgulla (Bengali rasgulla): 1 litre milk, 18 rasgulla', url: 'https://www.vegrecipesofindia.com/rasgulla-recipe-how-to-make-rasgullas/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Rasgulla recipe (Bengali rasgulla): 1 litre milk, 18 rasgulla', url: 'https://www.indianhealthyrecipes.com/rasgulla-recipe-bengali-rasgulla-recipe-easy-diwali-sweet-recipe/' },
      CHHENA_SRC,
      { cite: 'Sarkar T, Salauddin M, Hazra SK, Chakraborty R. The impact of raw and differently dried pineapple (Ananas comosus) fortification on the vitamins, organic acid and carotene profile of dairy rasgulla (sweetened cheese ball). Heliyon 2020;6(10):e05233, doi:10.1016/j.heliyon.2020.e05233: Table 1, normal rasgulla (NR) 45.31% moisture, 37.02% carbohydrate, 9.03% protein, 8.23% fat', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7569334/' },
      { cite: 'Kaur G, Goswami TK. Physical and sensory characteristics of low sugar dairy dessert (rasgulla) developed at different level coconut sap syrup. J Food Sci Technol 2021;58(1):343–348, doi:10.1007/s13197-020-04547-7: Table 2, control rasgulla (CR) 38.55% sucrose (and 52.20% moisture, 6.82% protein, 5.62% fat; its chhena 50–56% moisture, 22–23% fat, 17.5–18.6% protein)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7813939/' },
    ],
  },

  {
    id: 'rasmalai',
    name: 'Rasmalai',
    aliases: [
      'ras malai', 'rasamalai', 'roshomalai', 'rosomalai', 'rossomalai', 'rasomalai', 'রসমালাই', 'रसमलाई', 'रस मलाई',
      'kesar rasmalai', 'rasmalai sweet', 'rasmalai discs', 'cottage cheese discs in sweet milk',
    ],
    group: 'Mithai and sweets',
    processing: 'processed',
    refined_carbs: true, // the added sugar is about 61% of the carbohydrate; milk sugar is the rest
    // Per 1 litre of full-fat milk for the sweet milk (ras), Veg Recipes of India's batch (A); Indian Healthy Recipes
    // (B, ¾ litre, 762.5 g) is scaled ×1.333.
    // The discs: A soaks 12–15 rasgulla (the middle, 13.5), which its own rasgulla recipe makes 18 to a litre, so they
    // are the chhena of 0.75 litre of milk (762.5 g); B makes 12 discs from 1¼ litres (1270.9 g ×1.333 = 1694.5 g).
    // The mean, 1228.5 g of milk, gives 173.8 g of chhena at 14.15% (see the top of the file), counted as paneer. A's
    // rasgulla carry its 1 tsp sooji per litre (0.75 × 3.5 g = 2.6 g), at half: 1.3 g. Both cook the discs in syrup and
    // then press the syrup out of each (A: until none is left; B: squeezed between the palms), so no syrup sugar is
    // counted (assumed: a pressed disc keeps a little).
    // The ras: 1016.7 g milk in both after scaling. Sugar: 4–5 tbsp (A, the middle, 56.7 g) and ½ cup (B, 100 g ×1.333
    // = 133.3 g); mean 95.0 g. Nuts stirred in: A's 10–12 almonds (13.2 g) and 10–12 pistachios (7.7 g); B's 2 tbsp
    // sliced pistachios or almonds, split equally (assumed: 1 tbsp slivered almonds 6.75 g and 1 tbsp pistachios
    // 7.7 g, ×1.333 = 9.0 and 10.3 g); means 11.1 g almonds and 9.0 g pistachios. Cardamom: A's ½ tsp in the milk
    // (1 g), at half (B's goes into the syrup that is pressed out). Saffron: a pinch in both. Left out: A's rose water
    // and the nuts both keep back for the top.
    batch: [
      ['paneer', 173.8], ['semolina', 1.3], ['milk', 1016.7], ['sugar', 95.0], ['almonds', 11.1],
      ['pistachios', 9.0], ['cardamom', 0.5], ['saffron', 0.044],
    ],
    // The ras simmers 20–25 minutes after the boil (A): USDA's 30-minute heated-milk class; the discs, cooked in syrup
    // and then in the milk, take the cooked-cheese class, and their sooji boiled with them.
    cook: { dairy: 'milk_30min', bread: 'flour_boiled' },
    rf: { paneer: 'cheese_cooked' },
    fat: null, // no fat is added
    yield: {
      water_g: 0,
      loss_pct: 38.24,
      how: 'Both recipes boil the milk for the ras down to half its volume (A’s litre to about 500 ml; B’s ¾ litre to half, 375 ml ×1.333 = 500 ml), and that end point sets the yield: 500 ml of water (500 g) boils off, 38.24% of everything in the batch (1307.4 g). The pressed discs then soak in the ras, so their weight is the chhena’s. The recipes’ own end point is used rather than FSANZ’s −19% for rasmalai, which is not tied to a stated reduction.',
    },
    servings: [
      { unit: 'serving', label: '1 bowl (about 2 pieces with milk)', share: 1 / 6, source: 'Veg Recipes of India: 6 servings from its batch' },
      { unit: 'piece', label: '1 piece with its milk', share: 1 / 14.75, source: 'Veg Recipes of India 12–15 rasgulla (13.5) and Indian Healthy Recipes 12 discs (16 after scaling): 14.75 pieces a batch' },
      katori(210, 'about 1.05 g/ml, judged as for rabri: USDA evaporated milk, milk with about 60% of its water boiled off, is 252 g a cup (1.05 g/ml)'),
    ],
    estimated: 'The pressed discs are counted as chhena alone (paneer: queso fresco with a paneer label’s sodium, at a published chhena yield from the milk); the syrup left in them after pressing is not counted, so a disc pressed lightly is sweeter than this. Bought rasmalai is close (Amul 181 and Haldiram’s Mitha Magic 190 kcal per 100 g); a sweet-shop rasmalai with less, thicker milk is richer.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Rasmalai: 12–15 rasgulla in 1 litre milk reduced to half', url: 'https://www.vegrecipesofindia.com/rasmalai-recipe/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Rasmalai recipe: 12 discs from 1¼ litres milk, ¾ litre milk reduced to half', url: 'https://www.indianhealthyrecipes.com/rasmalai-recipe/' },
      { cite: 'Veg Recipes of India, Rasgulla: 18 rasgulla from 1 litre milk with 1 tsp sooji (to turn A’s rasgulla into milk)', url: 'https://www.vegrecipesofindia.com/rasgulla-recipe-how-to-make-rasgullas/' },
      CHHENA_SRC,
      { cite: 'Cross-check only: USDA branded 1126072, Haldiram’s Mitha Magic Rasmalai (190 kcal per 100 g); Open Food Facts Amul Rasmalai 8901262178679 (181 kcal)' },
    ],
  },

  {
    id: 'cham-cham',
    name: 'Cham cham',
    aliases: [
      'chom chom', 'chomchom', 'chum chum', 'chumchum', 'chamcham', 'চমচম', 'चमचम', 'चम चम', 'cham cham sweet',
      'chum chum sweet', 'chom chom sweet', 'malai chum chum', 'stuffed cham cham', 'mawa cham cham',
    ],
    group: 'Mithai and sweets',
    processing: 'processed',
    refined_carbs: true, // the syrup's and the filling's added sugar are about 85% of the carbohydrate
    // Per 1 litre of milk, Veg Recipes of India's batch (A, 9 pieces); Indian Healthy Recipes (B, 4 cups, 976 g, 8
    // pieces) is scaled ×1.042. Both shape chhena into ovals and boil them in the same syrup as a rasgulla (A: 400 g
    // sugar in 1 litre of water, 8–12 minutes, as its rasgulla's 400 g in 1 litre for 7–11; B: 1¼ cups sugar in 3¼
    // cups water, 24% sugar, 8–9 minutes, as its rasgulla's 24%), so the cooked body is counted as this file's rasgulla
    // made from the same litre of milk (422.5 g, its whole batch). A kneads in 1 tsp maida, the rasgulla carries ½ tsp
    // sooji; the difference (under 2 g of flour) is not counted.
    // Then each piece is slit, filled and rolled in coconut. A's filling (at half): 6 tbsp whole milk powder (48 g),
    // 2 tbsp malai (heavy cream, 30 g), 2–3 tbsp milk (the middle, 38.1 g), a pinch of saffron and ¼ tsp cardamom
    // (0.5 g), cooked until it holds together. B's filling (at half): 4 tbsp mawa (39.1 g after scaling; at USDA's
    // crumbled feta, 150 g a cup, as tier 1 weighs khoya, assumed) built from milk (tier 1's khoya_from_milk), with
    // 4 tbsp finely chopped pistachios (32.0 g after scaling) pressed on it. Sugar for the filling: 2 tbsp (A, 25.2 g)
    // and 1 tbsp powdered (B, 8 g ×1.042 = 8.3 g); mean 16.8 g. Desiccated coconut to roll them in: 2–3 tbsp (A, the
    // middle, 14.5 g) and 4 tbsp (B, 23.3 g ×1.042 = 24.2 g); mean 19.4 g. Nuts, eaten with every piece and optional
    // in neither recipe: pistachios 1–2 tbsp on top (A, the middle, 11.5 g) and the 32.0 g on the mawa (B), mean
    // 21.8 g; A's 1–2 tbsp sliced almonds (10.1 g), at half. Left out: A's saffron strands on top (marked optional)
    // and the rose water or cardamom in both syrups.
    batch: [
      ['@rasgulla', 422.5], ['milk_powder', 24], ['cream', 15], ['milk', 19.1], ['saffron', 0.022], ['cardamom', 0.25],
      ['khoya_from_milk', 19.5], ['pistachios', 21.8], ['almonds', 5.1], ['sugar', 16.8], ['coconut_dry', 19.4],
    ],
    // A's filling cooks a few minutes: USDA's heated-milk class. The mawa is milk boiled about an hour (as tier 1).
    cook: { dairy: 'milk_heated' },
    rf: { khoya_from_milk: 'milk_1h' },
    fat: null, // no fat is added
    yield: {
      water_g: 0,
      loss_pct: 0,
      how: 'The body is the rasgulla, already cooked (its yield is set from the lab rasgullas, see Rasgulla). A’s filling goes into the pan at 36.8% water, the moisture of home-made khoya (36.9%, tier 1’s khoya_from_milk, from two home recipes’ khoya per litre of milk), and is cooked only until it holds together, so no water loss is counted (assumed); the mawa, nuts, sugar and coconut are not cooked.',
    },
    servings: [
      { unit: 'piece', label: '1 cham cham', share: 1 / 8.67, source: 'Veg Recipes of India 9 pieces from 1 litre milk and Indian Healthy Recipes 8 from 4 cups (8.3 a litre): 8.67 a batch' },
    ],
    estimated: 'The cooked body holds the syrup of a lab rasgulla soaked for hours in 35–40 °Brix syrup; these recipes lift theirs out after cooking, and sweet shops boil cham cham in a heavier syrup to a denser piece, so either way the body is an estimate. The chhena is counted as paneer (queso fresco with a paneer label’s sodium) at a published chhena yield, the mawa is built from milk, and its spoon weight is assumed.',
    sources: [
      { cite: 'Veg Recipes of India (Dassana Amit), Cham cham (chum chum): 1 litre milk, syrup of 400 g sugar in 1 litre water, milk-powder filling, 9 pieces', url: 'https://www.vegrecipesofindia.com/cham-cham-sweet-recipe/' },
      { cite: 'Indian Healthy Recipes (Swasthi), Cham cham sweet (chum chum): 4 cups milk, mawa filling, 8 pieces', url: 'https://www.indianhealthyrecipes.com/chum-chum-recipe-bengali-sweet/' },
      { cite: 'The body: this file’s Rasgulla (Sarkar et al. 2020 and Kaur and Goswami 2021 for the syrup it holds; Chakraborty et al. 2021 for the chhena yield)' },
      { cite: 'Cross-check only: Open Food Facts Haldiram’s Cham Cham 8904063210043 (239 kcal per 100 g, 71 g a piece; canned, ready to eat, drained or not unstated)' },
    ],
  },
];
