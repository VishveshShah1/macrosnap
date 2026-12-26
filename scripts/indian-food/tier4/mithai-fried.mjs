// Tier 4, mithai and sweets that are deep-fried and then soaked in or bound with sugar syrup: gulab jamun, motichoor
// ladoo, balushahi and ghevar. Read by scripts/build-indian-dishes.mjs
// (check with --only scripts/indian-food/tier4/mithai-fried.mjs).
//
// Only ingredient weights and citations come from the recipes, never their text. Conversions follow RECIPE-SPEC.md's
// table (besan 92 g a cup, sugar 200 g a cup, ghee 4.3 g a teaspoon, cardamom 2.0 g a teaspoon, a pinch of saffron
// 0.044 g); any other measure names its USDA food. Cups are 240 ml. Deep-fried sweets carry the published TOTAL fat of
// the finished sweet (`total_fat_pct`): light is the lowest figure, heavy the highest, normal the mean.
//
// Not built (each needs the user's yes on a candidate before it can be):
// - Gulab jamun: the fat figures exist but don't fit the home recipe. Sahana and Vijayalaxmi 2022 (Asian J Dairy Food
//   Res, doi:10.18805/ajdfr.DR-1882, Table 3, read on the article page) analysed a control gulab jamun of 100 g khoa,
//   14 g maida and 1 g baking powder, fried and soaked 2 hours in 60 °Brix syrup: 35.9% moisture, 14.08 g fat, 9.37 g
//   protein, 1.19 g ash and 39.46 g carbohydrate (by difference) per 100 g, 322 kcal. That is 1.50 g of fat per g of
//   protein. The home khoya dough of Indian Healthy Recipes (125 g khoya, 2½ tbsp maida, milk) and Cook with Manali
//   (135 g khoya, 33 g maida, 1½ tbsp ghee, milk) already carries 1.60 and 2.39 g of fat per g of protein before
//   frying (mean 2.00), counting khoya as `khoya_from_milk` (Indian full-cream milk, 6% fat). Frying and soaking add
//   no protein, so the finished jamun can't be leaner than its dough: at the lab's protein the dough's own fat would
//   be above the measured total, and the frying oil negative (the test that held tier 1's ghughra and tier 2's
//   gujiya). Either the lab's khoa came from leaner milk, or milk fat leaches into the frying oil as the frying fat
//   goes in. Candidates: Sukre et al. 2021 (Indian J Dairy Sci 74(6):479–485, doi:10.33785/ijds.2021.v74i06.002),
//   six market brands with fat 6.47–12.32%, moisture 40.51–47.53% on a dry basis and "absorbed sugar" 12.24–37.65%
//   (the abstract gives only ranges; the per-brand table is in the PDF, not opened); Prasad 2025 (Indian J Dairy Sci
//   78(6), doi:10.33785/IJDS.2025.v78i06.001), control moisture 33.81% (its fat is in the PDF, not opened). Tinned
//   gulab jamun labels on Open Food Facts are per 100 g of balls and syrup together, so they don't give the sweet's
//   own fat. Recipes found: https://www.indianhealthyrecipes.com/khoya-gulab-jamun-recipe/ and
//   https://www.cookwithmanali.com/gulab-jamun/ (milk-powder versions also exist; switching to them only because they
//   pass would be choosing the recipe to fit the figure).
// - Balushahi (badusha): no published fat figure for it. USDA branded and FNDDS have none (searched as balushahi,
//   balushai, badusha); Open Food Facts has one "Badhusha Mithai" (Vaigai, 8901738200385) whose 6 g fat and 144 kcal
//   per 100 g can't be a deep-fried, syrup-glazed pastry; Europe PMC and Crossref list no analysis. No recipes were
//   fetched.
// - Ghevar (ghewar): the only figure is Dixit et al. 2024 (Eur J Nutr Food Saf 16(8), doi:10.9734/ejnfs/2024/v16i81498,
//   abstract read through Crossref): a ghewar disc fried under process conditions optimised for the study, 45.33% oil
//   and 4.65% moisture, with no syrup step in the abstract; no source gives the syrup a ghevar takes up (the gap that
//   holds tier 1's jalebi). USDA branded, FNDDS and Open Food Facts have no ghevar. No recipes were fetched.

export const DISHES = [
  {
    id: 'motichoor-ladoo',
    name: 'Motichoor ladoo',
    aliases: [
      'motichoor laddu', 'motichoor laddoo', 'motichur ladoo', 'motichur laddu', 'motichur laddoo', 'moti choor ladoo',
      'motichoor ke ladoo', 'motichoor ke laddu', 'motichoor ka laddu', 'kesar motichoor ladoo', 'मोतीचूर लड्डू',
      'मोतीचूर के लड्डू', 'मोतीचूर लड्डु', 'મોતીચૂર લાડુ', 'motichoor',
    ],
    group: 'Mithai and sweets',
    processing: 'processed',
    refined_carbs: true, // the syrup's sugar is about three quarters of the carbohydrate; the rest is besan
    // Per 110 g besan, Cook with Manali's batch (A), which weighs its besan and sugar; Veg Recipes of India (B) uses
    // 1 cup besan (USDA 92 g a cup) and is scaled ×1.1957. Sugar: 200 g (A, weighed) and 1 cup (B, 200 g, ×1.1957 =
    // 239.1 g); the mean, 219.6 g. Both recipes stir the fried boondi into all of their syrup and shape the ladoos from
    // it, with nothing drained or squeezed out (A simmers it about 3 minutes more until the loose syrup is taken up; B
    // pulses the boondi with its syrup and a spoon of hot water), so all the sugar is in the ladoo. Ghee in A's batter,
    // ½ tsp (2.15 g), at half. Cardamom: A's ¼ tsp powder (0.5 g); B's seeds of 2–3 black cardamoms are unweighed, so
    // A's amount stands for both (assumed). A's 1 tsp lemon juice in the syrup (USDA lemon juice 244 g a cup, 5.1 g)
    // at half. B's two generous pinches of saffron (batter and syrup, 0.088 g, ×1.1957) at half. Left out: A's kewra
    // water (no USDA entry), food colour in both, and melon seeds (a garnish in B, an unmeasured option in A). Water:
    // A 210 ml in the batter and 120 ml in the syrup; B ¾ cup in the batter, ½ cup in the syrup and 1 tbsp hot water
    // while pulsing (376.4 g scaled); the mean, 353.2 g, mostly fried off from the boondi.
    batch: [
      ['besan', 110], ['sugar', 219.57], ['ghee_in_dough', 1.075], ['cardamom', 0.5], ['lemon_juice', 2.54],
      ['saffron', 0.053],
    ],
    cook: { flour: 'flour_sauteed' }, // the besan boondi is deep-fried
    // Deep-fried: the ladoo's TOTAL fat, g per 100 g as eaten, from seven Open Food Facts labels of ready-to-eat
    // motichoor ladoo (each one figure): Royal 21.8 (5015093130171), Taaza Sweets 14.4 (7861000000123), Nanak 26.47
    // (0797677720231; Nanak's own product page sells it in 400 g and 1.2 kg boxes, fried in palmolein, with nothing
    // about freezing), Indian Hotspot 25.71 (0850086898059), Bikanervala 21.43 (8901414042377), and two entries with no
    // brand, 20.59 (8904004441123) and 10.71 (00053160). Light is the lowest, heavy the highest, normal the mean, 20.16.
    // Left out: two Vadilal entries (8901777552100, 8901777552124), taken to be Vadilal's frozen line (its "Kesar
    // Motichoor Laddoo Mithai Ice Cream" sits beside them; frozen labels don't count; assumed); Laxmi 0723246289908 (20 g
    // protein per 100 g, impossible for besan and sugar); Lal 8906020491656 (1 g protein with besan second on its
    // ingredient list). Boondi ladoo figures (Gupta et al. 2016's 14.59, boondi laddu labels) are not used: Cook with
    // Manali says ladoos of bigger boondi are boondi ladoo, not motichoor, and Veg Recipes of India gives boondi ladoo a
    // recipe of its own.
    // Frying fat: ghee. The recipes differ (A fries in ghee, or oil; B in oil), and RECIPE-SPEC takes the named ghee for
    // sweets. Saturated fat is 50–78% of the fat on the five kept labels that give it (Royal 13.9 of 21.8, Taaza 7.2 of
    // 14.4, Nanak 14.71 of 26.47, Indian Hotspot 20 of 25.71, 8904004441123 10.29 of 20.59), which sunflower oil (about
    // 10%) can't give; ghee or palmolein can (Nanak lists palmolein).
    fat: { type: 'ghee', total_fat_pct: { light: 10.71, normal: 20.16, heavy: 26.47 } },
    yield: {
      water_g: 353.2,
      moisture_pct: 19.6,
      how: 'Taken to be 19.6% water, as USDA’s analysed cake-type doughnut, sugared or glazed (FDC 174992), judged the closest analysed food: a fried batter carrying sugar (assumed; no motichoor ladoo has been analysed). Check: if the boondi came out of the fat dry and every gram of syrup water stayed in (mean 140.7 g), the ladoo would be about 25% water; this keeps about 72% of it (101 g per 110 g besan), as A cooks off the loose syrup and the ladoos set. USDA’s FNDDS ladoo (FDC 2710351) is 22.76% water, but that is calculated from a recipe of chickpeas, butter and sugar, not analysed.',
    },
    servings: [
      { unit: 'ladoo', label: '1 ladoo', share: 1 / 12, source: 'Cook with Manali’s recipe card: 12 ladoos from 110 g besan (its method says 12 to 15); Veg Recipes of India: 10 from 1 cup (92 g), the same 12 per 110 g' },
    ],
    estimated: 'The fat comes from seven packaged motichoor ladoo labels (11–26 g per 100 g), and the moisture from a glazed doughnut, not measured on the ladoo.',
    sources: [
      { cite: 'Cook with Manali, Motichoor ladoo', url: 'https://www.cookwithmanali.com/motichoor-ladoo/' },
      { cite: 'Veg Recipes of India, Motichoor ladoo recipe', url: 'https://www.vegrecipesofindia.com/motichoor-ladoo-recipe-motichur-laddu/' },
      { cite: 'Open Food Facts 5015093130171, Royal Motichoor Ladoo: 21.8 g fat, 47.5 g carbohydrate (37.6 g sugars), 3.2 g protein per 100 g', url: 'https://world.openfoodfacts.org/product/5015093130171' },
      { cite: 'Open Food Facts 7861000000123, Taaza Sweets Motichoor Ladoo: 14.4 g fat, 60 g carbohydrate (48 g sugars), 4 g protein per 100 g', url: 'https://world.openfoodfacts.org/product/7861000000123' },
      { cite: 'Open Food Facts 0797677720231, Nanak Motichoor Ladoo: 26.47 g fat, 58.82 g carbohydrate (47.06 g sugars), 5.88 g protein per 100 g', url: 'https://world.openfoodfacts.org/product/0797677720231' },
      { cite: 'Open Food Facts 0850086898059, Indian Hotspot Motichoor Laddu: 25.71 g fat, 57.14 g carbohydrate (45.71 g sugars), 5.71 g protein per 100 g', url: 'https://world.openfoodfacts.org/product/0850086898059' },
      { cite: 'Open Food Facts 8901414042377, Bikanervala Motichoor Laddu: 21.43 g fat, 64.29 g carbohydrate (53.57 g sugars), 3.57 g protein per 100 g', url: 'https://world.openfoodfacts.org/product/8901414042377' },
      { cite: 'Open Food Facts 8904004441123, Motichoor Laddoo: 20.59 g fat, 50 g carbohydrate (29.41 g sugars), 11.76 g protein per 100 g', url: 'https://world.openfoodfacts.org/product/8904004441123' },
      { cite: 'Open Food Facts 00053160, Motichur ladoo: 10.71 g fat, 53.57 g carbohydrate (39.29 g sugars), 7.14 g protein per 100 g', url: 'https://world.openfoodfacts.org/product/00053160' },
      { cite: 'Nanak Foods, Motichoor Ladoo product page: sizes and ingredients', url: 'https://nanakfoods.com/products/motichoorladoo' },
      { cite: 'USDA SR Legacy FDC 174992, Doughnuts, cake-type, plain, sugared or glazed: 19.6 g water per 100 g (the moisture)' },
    ],
  },
];
