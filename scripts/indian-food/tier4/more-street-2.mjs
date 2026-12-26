// Tier 4, third pass (2026-12-26): sandwiches, café snacks and bakery items the list had missed.
import { COOK, pair, friedRange, off } from '../two-recipes.mjs';

const S = 'Street food and chaat';
const MITHAI = 'Mithai and sweets';
const usda = (id, what, figures) => ({ cite: `USDA FoodData Central branded food ${id}, ${what}: ${figures} per 100 g` });
const PAKODA = { cite: 'Kumar et al. 2019, onion pakoda: 22.3–32.3% total fat' };
const GRILL = 'Bread loses about 8% of the sandwich’s weight on the griddle (assumed; FSANZ gives 10% for toasted filled rolls).';
const packet = (name, group, aliases, { batch, moisture, serve, note, src, refined }) => ({
  id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name, aliases, group, processing: 'processed', refined_carbs: !!refined,
  batch, cook: COOK(true), fat: null, yield: { water_g: 0, moisture_pct: moisture, how: `Assumed ${moisture}% water, as the label’s nutrients leave over.` },
  servings: serve.map(([unit, amount, label, source]) => ({ unit, label, g: amount.g, source })), ...(note ? { estimated: note } : {}), sources: src,
});

export const DISHES = [
  pair('Bread omelette', S, ['bread omelette', 'bread omelet', 'bread omlet', 'omelette sandwich', 'omelette bread', 'egg omelette sandwich', 'anda bread', 'bread anda', 'ब्रेड ऑमलेट', 'બ્રેડ આમલેટ'], {
    a: ['https://www.sharmispassions.com/egg-omelette-sandwich-recipe/', { white_bread: 108, egg: 100, onion: 50, bell_pepper: 20, green_chilli: 8, black_pepper: 0.57, salt: null, fat: 14 }],
    fat: { type: 'butter', heavy_factor: 1.8 }, loss: 9, how: 'The eggs set and the bread toasts: about 9% lost (assumed).', refined: true, serve: [['serving', 1 / 2, '1 bread omelette (1 egg, 2 slices)'], ['large serving', 1, '1 bread omelette (2 eggs, 4 slices)']],
    note: 'A plain bread omelette: the recipe’s cheese slices and ketchup are left out and its vegetables cut down.',
  }),
  pair('Egg sandwich', S, ['egg sandwich', 'egg mayo sandwich', 'boiled egg sandwich', 'egg mayonnaise sandwich', 'anda sandwich', 'एग सैंडविच', 'એગ સેન્ડવીચ'], {
    a: ['https://nishkitchen.com/japanese-egg-salad-sandwich-video/', { white_bread: 54, butter_salted: 7, egg: 100, mayonnaise: 27.6, spring_onion: 6, salt: null }],
    fat: null, loss: 0, how: 'Put together cold.', cold: true, refined: true, serve: [['sandwich', 1, '1 sandwich (2 eggs)']], note: 'The recipe’s 3 eggs and tablespoon of butter are cut to 2 eggs and half a tablespoon, an everyday sandwich.',
  }),
  pair('Bun maska', S, ['bun maska', 'maska bun', 'bun muska', 'irani bun maska', 'bun butter', 'maska pav', 'butter bun', 'bun maska jam', 'बन मस्का', 'બન મસ્કા', 'મસ્કા બન'], {
    main: 'pav', a: ['https://www.sharmispassions.com/bun-maska-recipe/', { pav: 100, fat: 50, condensed_milk: 38.25, sugar: 8 }], b: ['https://www.vegrecipesofindia.com/bun-maska/', { fat: 56.8, sugar: 5.2, cream: 15, water: 1.25, pav: 105 }],
    fat: { type: 'butter', heavy_factor: 1.5 }, loss: 0, how: 'Put together, nothing cooks off.', cold: true, refined: true, serve: [['bun', 1 / 2, '1 bun maska']],
  }),
  pair('Cheese chutney sandwich', S, ['cheese chutney sandwich', 'cheese grilled sandwich', 'grilled cheese sandwich', 'cheese sandwich', 'cheese toast sandwich', 'veg cheese sandwich', 'veg cheese grilled sandwich', 'चीज़ सैंडविच', 'ચીઝ સેન્ડવીચ', 'ચીઝ ગ્રીલ સેન્ડવીચ'], {
    a: ['https://www.funfoodfrolic.com/cheese-chutney-sandwich-recipe/', { coriander_leaves: 24, green_chilli: 8, garlic: 6, cumin: 4.2, water: 22.5, white_bread: 324, cheese_processed: 240, butter_salted: 56.8, salt: 2 }],
    fat: null, loss: 8, how: GRILL, refined: true, serve: [['sandwich', 1 / 6, '1 sandwich (2 slices)']], note: 'Counted as processed cheese slices.',
  }),
  pair('Chutney sandwich', S, ['chutney sandwich', 'green chutney sandwich', 'plain chutney sandwich', 'veg sandwich', 'veg plain sandwich', 'butter chutney sandwich', 'चटनी सैंडविच', 'ચટણી સેન્ડવીચ', 'વેજ સેન્ડવીચ'], {
    a: ['https://www.funfoodfrolic.com/cheese-chutney-sandwich-recipe/', { coriander_leaves: 24, green_chilli: 8, garlic: 6, cumin: 4.2, water: 22.5, white_bread: 324, butter_salted: 56.8, salt: 2, cucumber: 120, tomato: 120 }],
    fat: null, loss: 0, how: 'Put together cold.', cold: true, refined: true, serve: [['sandwich', 1 / 6, '1 sandwich (2 slices)']],
    note: 'The same recipe without its cheese, with 40 g of cucumber and tomato a sandwich (assumed).',
  }),
  pair('Veg mayo sandwich', S, ['veg mayo sandwich', 'veg mayonnaise sandwich', 'mayonnaise sandwich', 'mayo sandwich', 'coleslaw sandwich', 'वेज मेयो सैंडविच', 'વેજ મેયો સેન્ડવીચ'], {
    main: 'white_bread', a: ['https://vegecravings.com/mayonnaise-sandwich-recipe/', { white_bread: 324, cauliflower: 107, carrot: 64, chilli_powder: 1.5, onion: 40, mayonnaise: 55.2, salt: null, butter_salted: 28.4, bell_pepper: 36 }], b: ['https://www.indianveggiedelight.com/veg-mayonnaise-sandwich/', { white_bread: 108, butter_salted: 28.4, mayonnaise: 55, carrot: 32, bell_pepper: 37.25, cabbage: 20, salt: null }],
    fat: null, loss: 4, how: 'The bread is lightly toasted: about 4% lost (assumed).', refined: true, serve: [['sandwich', 1 / 6, '1 sandwich (2 slices)']], note: '',
  }),
  pair('Chicken sandwich', S, ['chicken sandwich', 'chicken mayo sandwich', 'chicken mayonnaise sandwich', 'chicken grilled sandwich', 'चिकन सैंडविच', 'ચિકન સેન્ડવીચ'], {
    a: ['https://theyummydelights.com/chicken-mayo-sandwich-recipe/', { chicken: 175, mayonnaise: 110, yogurt: 61.25, garlic_powder: 3.1, black_pepper: 1.15, mustard_seed: 2, lemon_juice: 10, celery: 40, spring_onion: 12, coriander_leaves: 1, paprika: 1.15, salt: 3, white_bread: 216 }],
    fat: null, loss: 0, how: 'Put together cold.', cold: true, refined: true, serve: [['sandwich', 1 / 4, '1 sandwich (2 slices)']],
  }),
  pair('Bread pizza', S, ['bread pizza', 'tawa pizza', 'bread pizza on tawa', 'mini bread pizza', 'veg bread pizza', 'ब्रेड पिज़्ज़ा', 'બ્રેડ પીઝા'], {
    main: 'white_bread', a: ['https://www.jeyashriskitchen.com/bread-pizza-on-tawa/', { white_bread: 54, butter_salted: 4.7, tomato_ketchup: 51, red_chilli_sauce: 17, cheese_processed: 37.67, bell_pepper: 37.25, onion: 60, paneer: 35, greek_yogurt: 15, chilli_powder: 0.9, salt: null }], b: ['https://www.cookwithmanali.com/bread-pizza/', { white_bread: 283.5, onion: 280, green_chilli: 6, carrot: 61, paneer: 70, coriander_leaves: 4, cheese_processed: 113, salt: null, bell_pepper: 150, tomato_ketchup: 85 }],
    fat: null, loss: 9, how: GRILL, refined: true, serve: [['slice', 1 / 2, '1 bread pizza (1 slice)']], note: 'Counted as processed cheese. The second recipe’s four small onions are counted as 280 g and its pizza sauce as ketchup.',
  }),
  pair('Masala pasta', S, ['masala pasta', 'masala macaroni', 'indian pasta', 'desi pasta', 'red sauce pasta', 'macaroni', 'indian style macaroni', 'pasta in red sauce', 'tomato pasta', 'मसाला पास्ता', 'मैकरोनी', 'મસાલા પાસ્તા', 'મેક્રોની'], {
    main: 'noodles_wheat', a: ['https://www.cookwithmanali.com/masala-macaroni/', { fat: 27.2, onion: 110, green_chilli: 8, black_pepper: 0.34, ginger: 3.75, garlic: 3.75, tomato: 150, chilli_powder: 0.45, water: 330, salt: 3, tomato_ketchup: 34, coriander_leaves: 1, noodles_wheat: 227 }], b: ['https://www.whiskaffair.com/masala-macaroni/', { salt: 18, fat: 27.2, onion: 80, ginger: 2, garlic: 5.6, green_chilli: 3.1, tomato: 90, black_pepper: 1, carrot: 32, green_beans: 25, peas: 36.25, red_chilli_dried: 0.39, turmeric: 1.5, red_chilli_sauce: 12, tomato_ketchup: 34, cheese_processed: 28.25, lemon_juice: 5, coriander_leaves: 2, bell_pepper: 27, noodles_wheat: 105, water: 140 }],
    fat: { type: 'sunflower_oil', heavy_factor: 1.9 }, loss: 8, how: 'The pasta takes up 1.3 to 1.4 times its dry weight in water; 8% more cooks off (assumed).', refined: true, serve: [['plate', { g: 250 }, '1 plate', 'Assumed']],
    note: 'Dry pasta counted as USDA’s dry wheat noodles.',
  }),
  pair('White sauce pasta', S, ['white sauce pasta', 'pasta in white sauce', 'bechamel pasta', 'creamy pasta', 'alfredo pasta indian', 'व्हाइट सॉस पास्ता', 'વ્હાઈટ સોસ પાસ્તા'], {
    main: 'noodles_wheat', a: ['https://www.spiceupthecurry.com/white-sauce-pasta/', { butter_salted: 56.8, black_pepper: 1, corn: 72.5, salt: 5, garlic: 12, maida: 23.4, milk: 732, cheese_processed: 42.38, bell_pepper: 75, noodles_wheat: 227, water: 300 }], b: ['https://vegecravings.com/white-sauce-pasta-recipe/', { onion: 40, bell_pepper: 74.5, garlic: 8.5, maida: 15.6, milk: 244, chilli_powder: 0.9, red_chilli_dried: 0.39, salt: 3, cheese_processed: 28.25, butter_salted: 14.2, noodles_wheat: 95, water: 125 }],
    fat: null, loss: 10, how: 'The pasta’s cooking water is included; the milk sauce thickens by about 10% (assumed).', refined: true, serve: [['plate', { g: 270 }, '1 plate', 'Assumed']],
    note: 'Dry pasta counted as USDA’s dry wheat noodles.',
  }),
  pair('Khow suey', S, ['khow suey', 'khao suey', 'khausa', 'khaosa', 'khawsa', 'surti khawsa', 'surti khausa', 'khauswe', 'burmese khow suey', 'veg khow suey', 'खाउसे', 'ખાવસા', 'સુરતી ખાવસા'], {
    a: ['https://www.cookwithmanali.com/instant-pot-khow-suey-vegan/', { noodles_wheat: 141.75, ginger: 12, garlic: 47.4, fat: 54.4, lemon_juice: 124, coriander_leaves: 8, turmeric: 1.5, red_chilli_dried: 3, mushroom: 127.58, carrot: 122, corn: 72.5, salt: 9, onion: 110, coconut_milk: 480, water: 860 }],
    fat: { type: 'sunflower_oil', heavy_factor: 1.6 }, loss: 10, how: 'A thin coconut curry over boiled noodles: about 10% boils off (assumed).', refined: true, serve: [['bowl', 1 / 4, '1 bowl']],
    note: 'One tin of full-fat and one of light coconut milk are counted as 480 g of coconut milk and water. Fried toppings are not counted: add a handful of sev or fried noodles.',
  }),
  pair('Tameta na bhajiya', S, ['tameta na bhajiya', 'tomato bhajiya', 'surti tomato bhajiya', 'tomato bajji', 'tomato pakora', 'tameta bhajiya', 'dumas tomato bhajiya', 'टमाटर भजिया', 'ટામેટા ના ભજીયા', 'ટમેટા ના ભજીયા'], {
    a: ['https://hebbarskitchen.com/tomato-bajji-recipe-stuffed-tomato-bonda/', { oil_in_dough_sunflower: 9, onion: 55, ginger: 1, turmeric: 1.5, chilli_powder: 1.8, coriander_powder: 0.9, cumin: 0.53, salt: 6, peas: 27, potato: 250, coriander_leaves: 2, besan: 138, rice_flour: 39.5, baking_soda: 1.15, tomato: 420 }],
    fat: friedRange(8, 11, 16), moisture: 62, how: 'Assumed 62% water: a watery slice of tomato in a thin fried coat.', serve: [['piece', { g: 35 }, '1 piece', 'Assumed'], ['plate', { g: 180 }, '1 plate', 'Assumed']],
    note: 'Lower confidence: the batter is about a third of the piece, so the fat is under half of a pakoda’s. Six small tomatoes counted as 420 g.', src: [PAKODA],
  }),
  pair('Vada curry', 'South Indian tiffin', ['vada curry', 'vadacurry', 'vadai curry', 'saidapet vada curry', 'வடகறி', 'வடை கறி'], {
    main: 'chickpeas_raw', a: ['https://www.vidhyashomecooking.com/vada-curry-south-indian-vada-curry-recipe/', { red_chilli_dried: 2, water: 480, turmeric: 2.25, onion: 240, fennel_seed: 3, coriander_leaves: 4, rice_flour: 3.3, salt: 13.5, poppy_seed: 2.8, cinnamon: 2, cloves: 0.2, cardamom: 0.4, coconut_fresh: 40, fat: 24, mustard_seed: 2, ginger: 5, garlic: 5, tomato: 238, chickpeas_raw: 100 }], b: ['https://www.sharmispassions.com/vada-curry-recipe-side-dish-for-idli-dosa/', { fennel_seed: 2, red_chilli_dried: 2, onion: 110, tomato: 200, ginger: 5, garlic: 5, chilli_powder: 3.6, coriander_powder: 1.8, turmeric: 0.4, coriander_leaves: 0.5, fat: 34, cinnamon: 1, cloves: 0.2, green_chilli: 4, salt: null, chickpeas_raw: 200, water: 700 }],
    fat: { type: 'sunflower_oil', heavy_factor: 1.8 }, loss: 18, how: 'The crumbled vadas take up the gravy: about 18% cooks off (assumed).', whole: true, serve: [['katori', { g: 200 }, '1 katori (200 ml)', 'Assumed']],
    note: 'Raw chana dal counted as raw chickpeas; about 15 g of frying oil per 100 g of dal is added for the fried vadas (assumed).',
  }),
  pair('Masala idli', 'South Indian tiffin', ['masala idli', 'fried idli', 'idli fry', 'tawa idli', 'masala fried idli', 'podi masala idli', 'मसाला इडली', 'મસાલા ઈડલી', 'ઈડલી ફ્રાય'], {
    main: '@idli', a: ['https://www.vegrecipesofindia.com/masala-idli-recipe/', { onion: 53.33, tomato: 90, green_chilli: 4, ginger: 1.25, garlic: 1.25, turmeric: 0.4, chilli_powder: 0.45, cumin: 0.53, fat: 13.6, water: 60, coriander_leaves: 1.5, '@idli': 230 }], b: ['https://maayeka.com/2018/03/masala-idli.html', { red_chilli_dried: 2, fat: 27.2, mustard_seed: 1.5, green_chilli: 8, salt: null, turmeric: 1, peas: 18, chilli_powder: 1.35, tomato: 22.5, coriander_leaves: 3, water: 60, lemon_juice: 5, '@idli': 307 }], fat: { type: 'sunflower_oil', heavy_factor: 2 }, loss: 14, how: 'The onion and tomato cook down: about 14% lost (assumed).', refined: true, serve: [['plate', 1 / 2, '1 plate (3 idlis)']], note: 'Five to six idlis counted as 230 g, and the second recipe’s eight as 307 g.',
  }),

  // Bakery and sweets by the packet
  packet('Rusk', S, ['rusk', 'toast biscuit', 'tos', 'suji rusk', 'milk rusk', 'elaichi rusk', 'cake rusk', 'chai toast', 'रस्क', 'टोस', 'ટોસ', 'રસ્ક'], {
    batch: [['rusk', 94], ['oil_in_base_sunflower', 5.5]], moisture: 4, refined: true, serve: [['piece', { g: 11 }, '1 rusk', 'Assumed'], ['two', { g: 22 }, '2 rusks', 'Assumed']],
    note: 'USDA’s rusk toast with oil added to reach the Indian packet’s fat.', src: [usda(796671, 'Britannia rusk', '12.5 g fat, 463 kcal'), { cite: 'USDA SR Legacy 174981, crackers, rusk toast' }],
  }),
  packet('Khari biscuit', S, ['khari', 'khari biscuit', 'khaari', 'puff khari', 'jeera khari', 'masala khari', 'nan khari', 'fan khari', 'खारी', 'खारी बिस्कुट', 'ખારી', 'ખારી બિસ્કીટ'], {
    batch: [['puff_pastry', 100], ['salt', 0.8]], moisture: 7, refined: true, serve: [['piece', { g: 12 }, '1 khari', 'Assumed']],
    src: [usda(1899930, 'Khari', '35 to 40 g fat, 525 to 575 kcal'), { cite: 'USDA SR Legacy 172738, puff pastry, baked' }],
  }),
  packet('Revdi', MITHAI, ['revdi', 'rewari', 'rewdi', 'revadi', 'til revdi', 'gud ki revdi', 'लखनवी रेवड़ी', 'रेवड़ी', 'રેવડી'], {
    batch: [['sesame', 28], ['sugar', 71], ['cardamom', 0.5]], moisture: 1.5, refined: true, serve: [['piece', { g: 5 }, '1 revdi', 'Assumed'], ['handful', { g: 28 }, '1 handful (28 g)', 'Label serving size']],
    note: 'No home recipe was found: the sesame is set by the label’s fat.', src: [off('8904063215352', 'Haldiram’s Rewari', '14 g fat, 450 kcal'), { cite: 'USDA SR Legacy, sesame seeds, whole, dried' }],
  }),
  packet('Mukhwas', MITHAI, ['mukhwas', 'mukhvas', 'mouth freshener', 'saunf mukhwas', 'dhana dal mukhwas', 'variyali mukhwas', 'til variyali', 'मुखवास', 'મુખવાસ'], {
    batch: [['fennel_seed', 40], ['sesame', 33], ['coriander_powder', 8], ['sugar', 14], ['salt', 1.2]], moisture: 4, serve: [['teaspoon', { g: 4 }, '1 teaspoon', 'Assumed'], ['tablespoon', { g: 12 }, '1 tablespoon', 'Assumed']],
    note: 'Lower confidence: mixes differ a lot; the parts are assumed and set by one label’s fat.', src: [off('8904018614414', 'Mukhwas', '22 g fat, 468 kcal'), { cite: 'USDA SR Legacy, fennel seed and sesame seed' }],
  }),
  packet('Gulkand', MITHAI, ['gulkand', 'rose petal jam', 'gulab ki gulkand', 'gulukand', 'गुलकंद', 'ગુલકંદ'], {
    batch: [['sugar', 90], ['lemon_juice', 9]], moisture: 6, refined: true, serve: [['tablespoon', { g: 20 }, '1 tablespoon', 'Assumed'], ['teaspoon', { g: 7 }, '1 teaspoon', 'Assumed']],
    note: 'Counted as its sugar only: rose petals have no USDA row and weigh little.', src: [off('0892786313517', 'Gulkand', '95 g carbohydrate, 390 kcal'), { cite: 'USDA SR Legacy, sugars, granulated' }],
  }),
];
