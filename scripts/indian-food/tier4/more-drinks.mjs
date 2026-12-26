// Tier 4, third pass (2026-12-26): shakes, milk drinks and juices the list had missed.
import { COOK, pair, off } from '../two-recipes.mjs';

const D = 'Drinks';
const usda = (id, what, figures) => ({ cite: `USDA FoodData Central branded food ${id}, ${what}: ${figures} per 100 g` });
const glass = (g = 250) => [['glass', { g }, '1 glass (250 ml)', 'Assumed'], ['large glass', { g: Math.round(g * 1.4) }, '1 large glass (350 ml)', 'Assumed']];
const BLEND = 'Blended cold: nothing cooks off. Ice is not counted.';
const cold = { cold: true, fat: null, loss: 0, how: BLEND };

/** A drink of one or two foods, set by a label. */
const simple = (name, aliases, { batch, water = 0, note, src, serve, whole, refined }) => ({
  id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, aliases, group: D,
  processing: whole ? 'whole' : 'processed', refined_carbs: !!refined, batch: batch.map((b) => [...b, 'none']), cook: COOK(false), fat: null,
  yield: { water_g: water, loss_pct: 0, how: 'As poured.' },
  servings: serve.map(([unit, amount, label, source]) => ({ unit, label, g: amount.g, source })),
  ...(note ? { estimated: note } : {}), sources: src,
});

export const DISHES = [
  pair('Haldi doodh', D, ['haldi doodh', 'haldi wala doodh', 'turmeric milk', 'golden milk', 'haldi milk', 'haldar valu dudh', 'halad doodh', 'manjal paal', 'हल्दी दूध', 'હળદર વાળું દૂધ', 'મંજલ પાલ'], {
    main: 'milk', a: ['https://www.vidhyashomecooking.com/turmeric-milk/', { milk: 453.6, turmeric: 6, black_pepper: 4.6, sugar: 12.6 }], b: ['https://simpleindianmeals.com/golden-turmeric-milk/', { milk: 366, turmeric: 1.5, cardamom: 0.5, jaggery: 13, black_pepper: 0.29 }],
    fat: null, loss: 5, how: 'About 5% boils off (assumed).', serve: [['glass', { g: 220 }, '1 glass', 'Assumed']],
  }),
  pair('Cold coffee', D, ['cold coffee', 'iced coffee with milk', 'coffee shake', 'cold coffee with milk', 'coffee milkshake', 'कोल्ड कॉफी', 'કોલ્ડ કોફી'], {
    main: 'milk', a: ['https://www.sharmispassions.com/cold-coffee-recipe/', { milk: 488, coffee_instant: 7.5, sugar: 50.4, water: 60 }], b: ['https://www.spiceupthecurry.com/cold-coffee-recipe/', { milk: 244, sugar: 18.9, coffee_instant: 2.98 }], ...cold, serve: glass(),
  }),
  pair('Mango shake', D, ['mango shake', 'mango milkshake', 'mango milk shake', 'aam ka shake', 'keri no shake', 'kesar mango shake', 'mastani', 'mango mastani', 'मैंगो शेक', 'મેંગો શેક', 'કેરી નો શેક'], {
    main: 'mango', a: ['https://aromaticessence.co/mango-shake/', { mango: 350, sugar: 18.9, cardamom: 0.38, milk: 213.5, pistachios: 2.56 }], b: ['https://pipingpotcurry.com/mango-milkshake/', { mango: 500, milk: 366, sugar: 25.2, cardamom: 0.5 }], ...cold, serve: glass(), note: 'Without the recipe’s optional whipped cream on top.',
  }),
  pair('Banana shake', D, ['banana shake', 'banana milkshake', 'banana milk shake', 'kela shake', 'kele ka shake', 'kela no shake', 'बनाना शेक', 'केले का शेक', 'બનાના શેક', 'કેળા નો શેક'], {
    a: ['https://vegecravings.com/banana-milkshake-recipe/', { banana: 236, milk: 366, sugar: 12.6 }], ...cold, serve: glass(),
  }),
  pair('Chikoo shake', D, ['chikoo shake', 'chikoo milkshake', 'chickoo shake', 'chiku shake', 'sapota shake', 'sapota milkshake', 'चीकू शेक', 'ચીકુ શેક'], {
    a: ['https://cookilicious.com/chickoo-sapota-sapodilla-plum-banana-milkshake/', { coffee_instant: 5, milk: 488, sugar: 25.2, chikoo: 200 }], ...cold, serve: glass(),
    note: 'A cup of chopped chikoo counted as 200 g. The recipe’s cup of cream is counted as milk, and its coffee and cocoa are left out.',
  }),
  pair('Dates shake', D, ['dates shake', 'khajur shake', 'dates milkshake', 'khajoor shake', 'khajur milkshake', 'dry fruit shake', 'dry fruit milkshake', 'खजूर शेक', 'ખજૂર શેક', 'ડ્રાય ફ્રુટ શેક'], {
    main: 'milk', a: ['https://www.whiskaffair.com/dates-milkshake-recipe/', { milk: 366, dates: 73.5, banana: 136, honey: 7 }], b: ['https://www.jeyashriskitchen.com/mango-dry-fruit-milkshake/', { almonds: 16, dates: 60, milk: 366 }], ...cold, serve: glass(),
    note: 'The second recipe’s mango is left out.',
  }),
  pair('Rose lassi', D, ['rose lassi', 'gulab lassi', 'rooh afza lassi', 'गुलाब लस्सी', 'રોઝ લસ્સી', 'ગુલાબ લસ્સી'], {
    a: ['https://aromaticessence.co/rose-lassi/', { yogurt: 500, sugar: 76, water: 110, cardamom: 0.5 }], ...cold, serve: glass(),
    note: 'The recipe’s 4 tablespoons of rose syrup are counted as 60 g of sugar and 20 g of water.', src: [off('8901453000048', 'Hamdard Roohafza syrup', '75 to 77 g carbohydrate')],
  }),
  pair('Piyush', D, ['piyush', 'piyush drink', 'shrikhand drink', 'पियूष', 'પિયુષ'], {
    main: 'yogurt', a: ['https://www.vegrecipesofindia.com/piyush-recipe/', { cardamom: 0.5, yogurt: 367.5, milk: 213.5, sugar: 31.5, nutmeg: 0.55, pistachios: 4.55, '@shrikhand': 200 }], b: ['https://www.jcookingodyssey.com/piyush-lassi-recipe/', { milk: 305, sugar: 69.3, cardamom: 2, almonds: 16, yogurt: 400 }], ...cold, serve: glass(),
    note: 'The second recipe’s 300 g of Greek yogurt and its cream are counted as 400 g of whole yogurt.',
  }),
  pair('Mohabbat ka sharbat', D, ['mohabbat ka sharbat', 'mohabbat sharbat', 'watermelon rose milk', 'pyaar mohabbat ka sharbat', 'मोहब्बत का शरबत', 'મોહબ્બત કા શરબત'], {
    a: ['https://sinfullyspicy.com/mohabbat-ka-sharbat/', { milk: 508.33, sugar: 104, water: 42, watermelon: 354 }], ...cold, serve: glass(),
    note: 'The recipe’s ⅓ cup of rose syrup is counted as 79 g of sugar and 27 g of water, from the syrup’s label.', src: [off('8901453000048', 'Hamdard Roohafza syrup', '75 to 77 g carbohydrate')],
  }),
  pair('Rooh afza milk', D, ['rooh afza', 'rooh afza milk', 'roohafza', 'rooh afza doodh', 'rooh afza drink', 'rooh afza with milk', 'रूह अफ़ज़ा', 'રૂહ અફઝા'], {
    a: ['https://www.indianveggiedelight.com/rooh-afza-drink/', { milk: 488, sugar: 40, water: 10, lemon_juice: 30 }], ...cold, serve: glass(),
    note: 'The milk half of the recipe: 2 tablespoons of syrup (30 g of sugar) and its optional sugar to 2 cups of milk.', src: [off('8901453000048', 'Hamdard Roohafza syrup', '75 to 77 g carbohydrate')],
  }),
  pair('Rooh afza sharbat', D, ['rooh afza sharbat', 'rooh afza with water', 'rose sharbat', 'gulab sharbat', 'rose syrup drink', 'gulab no sharbat', 'गुलाब शरबत', 'ગુલાબ નું શરબત'], {
    a: ['https://www.indianveggiedelight.com/rooh-afza-drink/', { sugar: 40, water: 490, lemon_juice: 30 }], ...cold, refined: true, serve: glass(),
    note: 'The water half of the recipe: 2 tablespoons of syrup (30 g of sugar) and its optional sugar to 2 cups of water.', src: [off('8901453000048', 'Hamdard Roohafza syrup', '75 to 77 g carbohydrate')],
  }),
  pair('Fresh lime soda', D, ['fresh lime soda', 'lemon soda', 'nimbu soda', 'lime soda', 'sweet lime soda', 'limbu soda', 'masala soda', 'sweet and salt lime soda', 'नींबू सोडा', 'લીંબુ સોડા', 'મસાલા સોડા'], {
    a: ['https://www.sharmispassions.com/lemon-soda-recipe/', { lemon_juice: 80, sugar: 17, salt: 1.5, water: 30, club_soda: 237 }], ...cold, refined: true, serve: glass(),
    note: 'Four small limes counted as 80 g of juice. The recipe’s 2 teaspoons of sugar are doubled to a café’s sweetness (assumed); ask for it salted and it has about 10 kcal a glass.',
  }),
  pair('Ragi malt', D, ['ragi malt', 'ragi java', 'ragi porridge', 'ragi kanji', 'ragi ambali', 'ragi drink', 'ragi kheer drink', 'nachni porridge', 'nachni satva', 'रागी माल्ट', 'ರಾಗಿ ಮಾಲ್ಟ್', 'రాగి జావ', 'ராகி கஞ்சி'], {
    main: 'ragi_flour', a: ['https://www.vegrecipesofindia.com/ragi-malt/', { ragi_flour: 30, water: 600, jaggery: 78, cardamom: 0.5, cashews: 8.6 }], b: ['https://www.indianveggiedelight.com/ragi-malt-ragi-porridge/', { ragi_flour: 15, water: 360, almonds: 9, jaggery: 32.5, cardamom: 0.5 }],
    fat: null, loss: 14, how: 'Simmered until it thickens: about 14% boils off (assumed).', whole: true, serve: glass(240), note: 'The second recipe’s almonds are counted as a tablespoon.',
  }),
  pair('Hot chocolate', D, ['hot chocolate', 'hot chocolate milk', 'chocolate milk hot', 'हॉट चॉकलेट', 'હોટ ચોકલેટ'], {
    main: 'milk', a: ['https://www.vegrecipesofindia.com/hot-chocolate/', { dark_chocolate: 50, milk: 488, sugar: 25.2, cream: 45 }], b: ['https://www.spiceupthecurry.com/hot-chocolate-recipe/', { milk: 488, dark_chocolate: 56, coffee_instant: 0.85 }],
    fat: null, loss: 4, how: 'About 4% boils off (assumed).', serve: [['cup', { g: 220 }, '1 cup', 'Assumed']], note: 'The second recipe makes 2 to 4 cups; half its chocolate is counted.',
  }),
  pair('Watermelon juice', D, ['watermelon juice', 'kalingad juice', 'tarbuj no ras', 'tarbooz juice', 'tarbooj ka sharbat', 'watermelon sharbat', 'tarbuch no juice', 'तरबूज का जूस', 'તડબૂચ નો જ્યુસ'], {
    a: ['https://www.jeyashriskitchen.com/watermelon-sharbat-recipe/', { mint: 0.5, lemon_juice: 10, water: 60, watermelon: 152 }], ...cold, whole: true, serve: glass(), note: 'Half of the recipe’s water is counted: a stall’s is less diluted.',
  }),
  simple('Sugarcane juice', ['sugarcane juice', 'sugar cane juice', 'ganne ka ras', 'ganne ka juice', 'sherdi no ras', 'sheradi no ras', 'karumbu juice', 'usacha ras', 'गन्ने का रस', 'શેરડી નો રસ', 'उसाचा रस', 'கரும்பு சாறு'], {
    batch: [['sugar', 12], ['lemon_juice', 2]], water: 86, refined: true, serve: glass(),
    note: 'Set to the labels’ sugar: 12 g per 100 g. The small amounts of iron and potassium in fresh cane juice are not counted.',
    src: [usda(2564983, 'Sugarcane juice', '43 kcal, 10.6 g sugar'), usda(2085662, 'Sugarcane juice', '59 kcal, 12.9 g sugar')],
  }),
  simple('Coconut water', ['coconut water', 'nariyal pani', 'nariyal paani', 'naryal pani', 'nariyel nu pani', 'tender coconut', 'tender coconut water', 'elaneer', 'daab', 'नारियल पानी', 'નારિયેળ પાણી', 'இளநீர்', 'ഇളനീർ', 'ডাবের জল'], {
    batch: [['coconut_water', 100]], whole: true, serve: [['glass', { g: 240 }, '1 glass (240 ml)', 'USDA: 1 cup = 240 g'], ['coconut', { g: 320 }, '1 tender coconut', 'Assumed']],
    src: [{ cite: 'USDA SR Legacy, coconut water (liquid from coconuts)' }, { cite: 'Packaged coconut waters on Open Food Facts (ODbL): 17–24 kcal per 100 g' }],
  }),
];
