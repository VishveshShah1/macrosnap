// Tier 4, third pass (2026-12-26): street food, toasts, rolls, puffs, cutlets and pakoras the list had missed. Two home
// recipes averaged (two-recipes.mjs); frying fat from the nearest label or lab study, named in `estimated` and `sources`.
import { pair, friedRange, off } from '../two-recipes.mjs';

const G = 'Street food and chaat';
const KUMAR = { cite: 'Kumar et al. 2019, onion pakoda: 22.33–32.33% total fat' };
const GUPTA = { cite: 'Gupta et al. 2016, street-vendor snacks: total fat of samosa 25.43–29.62%, aloo tikki 27.41%, bread pakora 26.4–47.6%' };
const MIRCHI = off('9348629001024', 'Amba Foods Mirchi Wada', '18 g fat');
const VADA = off('8904063209832', 'Haldiram’s Batata Vada', '14 g fat');
const VEGPAK = off('5010525348124', 'Vegetable Pakora', '14.3 g fat');
// Batter-coated vegetables and eggs: packaged pakora and mirchi vada, then street onion pakoda.
const COATED = friedRange(14.3, 18, 27.33);
const COATED_NOTE = 'Fat from a packaged mirchi vada (18%), the same besan coat on a vegetable; light is a packaged pakora, heavy a street one.';
// Mashed-potato patties in crumbs.
const PATTY = friedRange(9, 15, 27.41);
const PATTY_NOTE = 'Fat taken between packaged cutlets (8.5 to 13%) and a street vendor’s aloo tikki (27%).';
const CUTLET = off('FDC 2503753', 'Chicken Cutlet', 'about 13 g fat');
const TOAST = 'Bread and filling lose about 6% of their weight on the griddle (assumed).';
const usda = (id, what, figures) => ({ cite: `USDA FoodData Central branded food ${id}, ${what}: ${figures} per 100 g` });

export const DISHES = [
  pair('Vada pav', G, ['vada pav', 'vadapav', 'wada pav', 'vada pao', 'batata vada pav', 'mumbai vada pav', 'bombay burger', 'indian burger', 'वडा पाव', 'વડા પાવ', 'वड़ा पाव'], {
    main: 'potato',
    a: ['https://www.cookwithmanali.com/vada-pav/', { oil_in_dough_sunflower: 9, garlic: 24, coconut_fresh: 25, red_chilli_dried: 2.7, salt: 15, coriander_leaves: 32, green_chilli: 14, cumin: 1.58, sugar: 8, lemon_juice: 47, water: 110, tamarind: 8, jaggery: 12, dry_ginger: 0.9, ginger: 6, mustard_seed: 1.5, potato: 600, turmeric: 1.5, besan: 92, baking_soda: 0.4, pav: 420 }],
    b: ['https://ministryofcurry.com/vada-pav/', { potato: 550, coriander_powder: 3.6, cumin: 2.1, oil_in_dough_sunflower: 14, mustard_seed: 1, turmeric: 2.25, ginger: 6, green_chilli: 63.4, salt: 14, sugar: 6.3, lemon_juice: 15, coriander_leaves: 18, besan: 120.8, water: 110, baking_soda: 0.57, coconut_fresh: 15, garlic: 18, red_chilli_dried: 0.77, pav: 252, tamarind: 15 }],
    fat: friedRange(8.1, 13.5, 20), moisture: 42, how: 'Assumed 42% water: pav is a third water, the vada and chutney about half.',
    refined: true, serve: [['vada pav', 1 / 10, '1 vada pav']],
    note: 'The pav is counted at 42 g; about a quarter of each chutney batch is eaten (assumed). Fat: light is a packaged vada pav (8.1%), normal a vada at 18%, heavy one fried like a street aloo tikki.',
    src: [off('9325566031970', 'Vada Pav', '8.1 g fat, 239 kcal'), VADA, GUPTA],
  }),
  pair('Masala pav', G, ['masala pav', 'masala pao', 'tawa pav', 'मसाला पाव', 'મસાલા પાવ'], {
    main: 'pav',
    a: ['https://www.sharmispassions.com/masala-pav-recipe-mumbai-street-style/', { pav: 168, cumin: 1.05, ginger: 2.5, garlic: 2.5, onion: 100, tomato: 135, bell_pepper: 74.5, fat: 9.4, water: 60, turmeric: 0.75, chilli_powder: 0.9, coriander_leaves: 2 }], b: ['https://www.vegrecipesofindia.com/masala-pav-recipe-mumbai-masala-pav/', { onion: 99.99, tomato: 180, black_pepper: 1, garlic: 10.5, ginger: 3, green_chilli: 6, cumin: 1.05, turmeric: 0.75, chilli_powder: 0.9, fat: 49.7, water: 79.99, pav: 189, lemon_juice: 47, coriander_leaves: 2, bell_pepper: 54, salt: null }],
    fat: { type: 'butter' }, loss: 20, how: 'The onion-tomato masala cooks down before the pav goes in: about 20% lost (assumed).',
    refined: true, serve: [['masala pav', 1 / 4, '1 masala pav'], ['plate', 1 / 2, '1 plate (2 pav)']],
  }),
  pair('Egg roll', G, ['egg roll', 'kolkata egg roll', 'anda roll', 'egg kathi roll', 'egg frankie', 'egg paratha roll', 'calcutta egg roll', 'एग रोल', 'এগ রোল', 'egg chicken roll'], {
    main: 'maida',
    a: ['https://sinfullyspicy.com/kolkata-egg-roll/', { maida: 250, oil_in_dough_sunflower: 40.8, sugar: 2, salt: 4.5, egg: 300, cucumber: 140, onion: 110, green_chilli: 6, tomato_ketchup: 51, red_chilli_sauce: 34, black_pepper: 1, water: 130, fat: 40 }],
    b: ['https://nishkitchen.com/kolkata-egg-roll/', { maida: 266, sugar: 2, butter_unsalted: 100, water: 200, egg: 200, onion: 160, tomato_ketchup: 60, cucumber: 60, lemon_juice: 40, salt: null, fat: null }],
    fat: { type: 'sunflower_oil', g: 40, heavy_factor: 2 }, loss: 14, how: 'Paratha and egg cooked on a hot griddle: about 14% lost (assumed).',
    refined: true, serve: [['roll', 1 / 5, '1 roll']],
    note: 'Pan oil assumed: about 1½ tsp a roll, on top of the fat in the dough. Cucumber in the second recipe assumed 60 g.',
  }),
  pair('Veg frankie', G, ['frankie', 'veg frankie', 'aloo frankie', 'mumbai frankie', 'veg roll', 'veg kathi roll', 'kathi roll', 'vegetable roll', 'aloo roll', 'वेज फ्रेंकी', 'વેજ ફ્રેન્કી'], {
    main: 'potato',
    a: ['https://www.vidhyashomecooking.com/aloo-frankie/', { potato: 250, onion: 27.5, black_pepper: 1, water: 150, chilli_powder: 0.9, salt: 6, coriander_powder: 0.45, cumin: 0.53, turmeric: 0.38, fat: 22, carrot: 32, tomato_ketchup: 34.2, coriander_leaves: 3, bell_pepper: 27, atta: 135 }], b: ['https://www.vegrecipesofindia.com/veg-kathi-roll-recipe/', { carrot: 64, potato: 250, peas: 48, green_beans: 25, water: 180, fat: 50, cumin: 0.53, onion: 106.66, ginger: 2.5, garlic: 2.5, tomato: 100, black_pepper: 1, turmeric: 0.75, chilli_powder: 1.35, coriander_powder: 0.9, coriander_leaves: 4, paneer: 30.5, atta: 240, salt: 3, lemon_juice: 3.75, bell_pepper: 36 }],
    fat: { type: 'sunflower_oil' }, loss: 17, how: 'Rotis cooked and rolled around a dry potato filling: about 17% lost (assumed).',
    serve: [['roll', 1 / 6, '1 roll']],
    note: 'Estimate: the rotis are "as required", so 135 g of flour (6 rotis of about 34 g) and ½ tsp of oil each are assumed. Six rolls a batch.',
  }),
  pair('Bread roll', G, ['aloo bread roll', 'bread rolls', 'potato bread roll', 'stuffed bread roll', 'bread aloo roll', 'ब्रेड रोल', 'બ્રેડ રોલ'], {
    main: 'white_bread',
    a: ['https://www.spiceupthecurry.com/bread-roll-recipe/', { white_bread: 162, potato: 210, peas: 36.25, oil_in_dough_sunflower: 13.6, cumin: 1.05, green_chilli: 4, ginger: 1, turmeric: 0.75, chilli_powder: 0.9, coriander_powder: 0.9, coriander_leaves: 1, lemon_juice: 10, salt: null }], b: ['https://www.funfoodfrolic.com/bread-roll-recipe/', { potato: 437.5, onion: 80, green_chilli: 4, ginger: 2.5, garlic: 2.5, coriander_leaves: 2, chilli_powder: 1.8, turmeric: 1.5, white_bread: 162, salt: null }],
    fat: friedRange(17.47, 25.43, 29.62), moisture: 34, how: 'Assumed 34% water: a fried crisp crust around moist potato.',
    refined: true, serve: [['roll', 1 / 6, '1 roll']],
    note: 'Fat taken from samosa, the nearest fried potato parcel measured.', src: [GUPTA],
  }),
  pair('Veg cutlet', G, ['vegetable cutlet', 'veg cutlets', 'veg tikki', 'mixed veg cutlet', 'railway cutlet', 'aloo cutlet', 'potato cutlet', 'वेज कटलेट', 'વેજ કટલેટ', 'cutlet'], {
    main: 'potato',
    a: ['https://www.spiceupthecurry.com/veg-cutlet-recipe/', { potato: 250, green_beans: 50, carrot: 50, black_pepper: 1, peas: 100, sesame: 3, onion: 40, ginger: 2, green_chilli: 25, bread_crumbs_dry: 81, coriander_leaves: 4, chilli_powder: 0.9, coriander_powder: 0.9, lemon_juice: 10, maida: 23.4, water: 75, bell_pepper: 49, salt: null }], b: ['https://www.cookwithmanali.com/veg-cutlet/', { potato: 400, carrot: 12, peas: 72.5, green_beans: 75, ginger: 2, green_chilli: 4, black_pepper: 0.57, cumin: 1.05, salt: 3, bread_crumbs_dry: 135, cornstarch: 32, maida: 31.25, water: 120 }],
    fat: PATTY, moisture: 50, how: 'Assumed 50% water: crumbed potato patties, as aloo tikki.',
    serve: [['cutlet', 1 / 12, '1 cutlet']], note: PATTY_NOTE, src: [CUTLET, GUPTA],
  }),
  pair('Hara bhara kabab', G, ['hara bhara kebab', 'hara bhara tikki', 'veg kabab', 'veg seekh kabab', 'palak kabab', 'spinach kebab', 'हरा भरा कबाब', 'હરા ભરા કબાબ', 'veg seekh kebab'], {
    main: 'potato',
    a: ['https://mayuris-jikoni.com/2015/01/16/hara-bhara-kebabs-tikki/', { spinach: 100, peas: 145, potato: 210, coriander_leaves: 8, mint: 1.2, ginger: 2, garlic: 2.8, green_chilli: 3.1, salt: 6.75, besan: 20.3, cashews: 19.2 }], b: ['https://www.whiskaffair.com/hara-bhara-kabab/', { sugar: 8.4, spinach: 30, peas: 72.5, coriander_leaves: 4, green_chilli: 6.2, ginger: 2, potato: 150, besan: 11.6, cornstarch: 16, bread_crumbs_dry: 27, salt: 6, cashews: 10.4 }],
    fat: friedRange(5.9, 10, 18), moisture: 56, how: 'Assumed 56% water: a shallow-fried spinach and potato patty.',
    serve: [['kabab', { g: 35 }, '1 kabab', 'Assumed: about 12 from a batch'], ['serving', { g: 140 }, '1 serving (4 kabab)', 'Assumed']],
    note: 'Fat: light is a packaged kabab (5.9%); normal and heavy assume shallow and deep frying.', src: [off('0797677713004', 'Hara Bhara Kabab', '5.9 g fat')],
  }),
  pair('Veg puff', G, ['veg puffs', 'vegetable puff', 'veg patties', 'veg pattice', 'aloo puff', 'aloo patties', 'curry puff', 'bakery puff', 'વેજ પફ', 'वेज पफ'], {
    main: 'puff_pastry',
    a: ['https://www.cookwithmanali.com/veg-puff/', { potato: 300, carrot: 100, peas: 48.33, fat: 13.6, cumin: 1.05, fennel_seed: 1, coriander_powder: 1.8, ginger: 3, onion: 140, salt: 3, turmeric: 0.75, chilli_powder: 0.45, puff_pastry: 171 }], b: ['https://www.spiceupthecurry.com/veg-puff-recipe/', { fat: 27.2, cumin: 2.1, onion: 80, green_chilli: 4, ginger: 1, potato: 225, peas: 48.33, carrot: 32, turmeric: 0.75, chilli_powder: 1.8, coriander_powder: 0.9, lemon_juice: 5, salt: null, puff_pastry: 343 }],
    fat: { type: 'sunflower_oil' }, loss: 16, how: 'Baked: the filling dries by about 16% (assumed); the pastry is USDA’s baked figure.',
    refined: true, serve: [['puff', { g: 110 }, '1 puff', 'Assumed bakery size; the first recipe’s large ones are about 150 g']],
    note: 'Pastry sheets counted at 245 g each, entered as 70% of that weight of USDA’s baked puff pastry (labels: about 390 kcal per 100 g raw).', src: [off('9325566033325', 'Veg Puff', '20.2 g fat')],
  }),
  pair('Egg puff', G, ['egg puffs', 'egg patties', 'mutta puffs', 'anda puff', 'egg pattice', 'एग पफ'], {
    main: 'puff_pastry',
    a: ['https://nishkitchen.com/egg-puffs-recipe-video/', { egg: 300, fat: 13.6, onion: 300, ginger: 3, garlic: 4.25, green_chilli: 8, turmeric: 1.5, coriander_powder: 1.8, chilli_powder: 2.7, milk: 15, puff_pastry: 343 }],
    fat: { type: 'sunflower_oil' }, loss: 16, how: 'Baked: the onion filling dries by about 16% (assumed).',
    refined: true, serve: [['puff', 1 / 12, '1 puff (half an egg)'], ['large puff', 1 / 6, '1 large bakery puff', 'Assumed twice the home size']],
    note: 'Pastry counted as in the veg puff.', src: [off('9325566033325', 'Veg Puff', '20.2 g fat')],
  }),
  pair('Paneer puff', G, ['paneer puffs', 'paneer patties', 'paneer pattice', 'पनीर पफ', 'પનીર પફ'], {
    main: 'paneer',
    a: ['https://aromaticessence.co/paneer-puff/', { puff_pastry: 462, fat: 27.2, cumin: 2.1, onion: 200, ginger: 7.5, garlic: 7.5, chilli_powder: 1.8, coriander_powder: 1.8, black_pepper: 1.15, turmeric: 0.75, tomato: 85, salt: 4.5, tomato_ketchup: 17, water: 79.99, paneer: 200, lemon_juice: 10, coriander_leaves: 4, cream: 15, sesame: 3 }], b: ['https://www.cookwithmanali.com/indian-paneer-puff/', { paneer: 140, peas: 36.25, fat: 9, cumin: 1.05, mustard_seed: 0.5, green_chilli: 4, ginger: 1, turmeric: 0.38, coriander_powder: 0.45, lemon_juice: 2.5, coriander_leaves: 1, salt: null, puff_pastry: 171 }],
    fat: { type: 'sunflower_oil' }, loss: 14, how: 'Baked: the filling dries (assumed 14% over the puff).',
    refined: true, serve: [['puff', { g: 90 }, '1 puff', 'Assumed bakery size']],
    note: 'Pastry counted as in the veg puff.', src: [off('9325566033332', 'Paneer Puff', '19.9 g fat')],
  }),
  pair('Chilli cheese toast', G, ['chilli cheese toast', 'chili cheese toast', 'cheese chilli toast', 'चिली चीज़ टोस्ट'], {
    main: 'white_bread',
    a: ['https://rakskitchen.net/chilli-cheese-toast-recipe/', { cheese_processed: 169.5, green_chilli: 12, coriander_leaves: 2, white_bread: 216 }], b: ['https://www.indianveggiedelight.com/veg-chilli-cheese-toast/', { white_bread: 108, cheese_processed: 113, bell_pepper: 37.25, tomato: 22.5, garlic: 2.8, coriander_leaves: 1, salt: null }],
    fat: null, loss: 8, how: 'Toasted: about 8% lost (assumed).',
    refined: true, serve: [['slice', 1 / 8, '1 slice']], note: 'Processed cheese (USDA American cheese), as Amul’s.',
  }),
  pair('Masala toast sandwich', G, ['masala toast', 'mumbai masala toast', 'bombay masala toast', 'aloo toast', 'aloo sandwich', 'aloo toast sandwich', 'potato sandwich', 'toast sandwich', 'मसाला टोस्ट', 'મસાલા ટોસ્ટ'], {
    main: 'white_bread',
    a: ['https://maayeka.com/2026/09/mumbai-masala-sandwich-mumbai-aloo-sandwich.html', { white_bread: 162, fat: 77.2, coriander_leaves: 16, mint: 8.33, green_chilli: 17.4, lemon_juice: 20, cumin: 2.1, besan: 8.7, potato: 500, turmeric: 1.5, chilli_powder: 1.8, mustard_seed: 1, tomato: 100, bell_pepper: 75, salt: null }], b: ['https://hebbarskitchen.com/aloo-toast-recipe-aloo-bread-toast/', { fat: 22.9, garlic: 9, onion: 110, bell_pepper: 18.63, turmeric: 0.75, red_chilli_dried: 0.39, cumin: 1.05, salt: 3, potato: 250, coriander_leaves: 3.2, white_bread: 108, tomato: 50, tamarind: 10, sev: 55 }],
    fat: { type: 'butter' }, loss: 9, how: TOAST,
    refined: true, serve: [['sandwich', 1 / 3, '1 sandwich (2 slices)']],
    note: 'Bell pepper in the first recipe counted as one small one (75 g). All the fat is entered as butter.',
  }),
  pair('Cheese masala toast', G, ['cheesy masala toast', 'corn cheese toast', 'cheese corn toast', 'cheese corn sandwich', 'चीज़ मसाला टोस्ट'], {
    main: 'white_bread',
    a: ['https://hebbarskitchen.com/spicy-cheese-masala-toast-recipe/', { fat: 23.1, onion: 55, green_chilli: 4, bell_pepper: 29.75, carrot: 30.5, corn: 18.13, turmeric: 0.75, red_chilli_dried: 0.39, black_pepper: 0.57, salt: 1.5, tomato_ketchup: 34, coriander_leaves: 2, white_bread: 81, cheese_processed: 56.5, tomato: 50 }], b: ['https://www.ruchiskitchen.com/cheesy-corn-masala-toast/', { fat: 19.83, onion: 30, black_pepper: 1, corn: 145, lemon_juice: 5, coriander_leaves: 3, cheese_processed: 226, green_chilli: 4, chilli_powder: 0.9, cumin: 0.53, white_bread: 162, bell_pepper: 110, salt: null }],
    fat: { type: 'butter' }, loss: 8, how: TOAST,
    refined: true, serve: [['slice', 1 / 3, '1 slice']],
  }),
  pair('Paneer sandwich', G, ['paneer toast', 'paneer grilled sandwich', 'paneer bhurji sandwich', 'grilled paneer sandwich', 'पनीर सैंडविच', 'પનીર સેન્ડવિચ'], {
    main: 'white_bread',
    a: ['https://www.spiceupthecurry.com/paneer-sandwich-recipe/', { paneer: 61, onion: 40, black_pepper: 1, green_chilli: 3, coriander_leaves: 2, chilli_powder: 0.9, white_bread: 162, fat: 28.4, mint: 5.6, tomato_ketchup: 34, bell_pepper: 27, salt: null }], b: ['https://sinfullyspicy.com/veggie-paneer-sandwich/', { fat: 27.8, onion: 53.33, green_chilli: 12, garlic: 1.4, bell_pepper: 49.67, corn: 36.25, tomato: 90, paneer: 125, black_pepper: 0.57, salt: 4.5, lemon_juice: 7.5, white_bread: 216 }],
    fat: { type: 'butter' }, loss: 7, how: TOAST,
    refined: true, serve: [['sandwich', 1 / 3, '1 sandwich (2 slices)']],
  }),
  pair('Masala corn', G, ['masala sweet corn', 'corn chaat', 'cup corn', 'butter corn', 'sweet corn chaat', 'chatpata corn', 'makai chaat', 'मसाला कॉर्न', 'મસાલા કોર્ન'], {
    main: 'corn',
    a: ['https://www.spiceupthecurry.com/masala-corn/', { corn: 435, fat: 28.4, chilli_powder: 1.8, black_pepper: 0.57, salt: 3, lemon_juice: 10 }], b: ['https://vegecravings.com/masala-corn-recipe/', { corn: 145, fat: 9.4, chilli_powder: 0.9, salt: 3, coriander_leaves: 2, lemon_juice: 10 }],
    fat: { type: 'butter' }, loss: 3, how: 'Boiled kernels tossed in butter: nothing much cooks off (assumed 3%).', whole: true,
    serve: [['cup', { g: 125 }, '1 cup', 'Assumed small paper cup']],
  }),
  pair('Masala papad', G, ['masala papadum', 'papad masala', 'masala pappadam', 'masala papad fry', 'મસાલા પાપડ', 'मसाला पापड़'], {
    main: 'onion',
    a: ['https://www.whiskaffair.com/masala-papad/', { onion: 160, tomato: 90, green_chilli: 3.1, coriander_leaves: 2, salt: 3, red_chilli_dried: 0.19, lemon_juice: 30 }], b: ['https://www.vidhyashomecooking.com/masala-papad/', { onion: 80, tomato: 90, black_pepper: 1, coriander_leaves: 2, chilli_powder: 1.35, salt: 3, sev: 6.8, lemon_juice: 15, bell_pepper: 73 }],
    add: { papad: 42 },
    fat: { type: 'sunflower_oil', g: 10 }, loss: 1, how: 'Raw onion and tomato on a fried papad: nothing cooks off.', cold: true,
    serve: [['papad', 1 / 4, '1 masala papad']],
    note: 'Papad counted at 10.5 g each with 2.5 g of frying oil. Roasted papad: use the light figure.',
  }),
  pair('Aloo tikki chaat', G, ['aloo tikki chat', 'tikki chaat', 'dahi aloo tikki', 'आलू टिक्की चाट', 'આલુ ટિક્કી ચાટ'], {
    main: 'potato',
    a: ['https://www.whiskaffair.com/aloo-tikki-chaat/', { potato: 500, cornstarch: 24, green_chilli: 4, cumin: 2, salt: 6, yogurt: 245, sugar: 4, tamarind: 15, coriander_leaves: 15, mint: 5, onion: 80, pomegranate_seeds: 58, sev: 28, water: 60 }],
    b: ['https://www.jcookingodyssey.com/aloo-tikki-chaat/', { potato: 1000, yogurt: 245, sugar: 50, chilli_powder: 5.3, tamarind: 60, sev: 27.5, pomegranate_seeds: 87, coriander_leaves: 4 }],
    fat: { type: 'sunflower_oil', g: 65, heavy_factor: 1.6 }, loss: 8, how: 'Tikkis fried, the rest added cold: about 8% lost (assumed).',
    serve: [['plate', 1 / 4, '1 plate (2 tikki)']],
    note: 'Oil: 13% of the tikkis’ weight, as a shallow-fried home tikki (assumed); a street vendor’s holds about twice that.', src: [GUPTA],
  }),
  pair('Mirchi vada', G, ['mirchi vada', 'mirchi bada', 'mirchi wada', 'jodhpuri mirchi vada', 'mirch vada', 'मिर्ची वड़ा', 'મિર્ચી વડા'], {
    main: 'potato',
    a: ['https://hebbarskitchen.com/mirchi-bada-recipe-mirchi-vada/', { potato: 250, coriander_powder: 1.8, fennel_seed: 1, ginger: 1, red_chilli_dried: 0.97, coriander_leaves: 2, salt: 6, besan: 92, rice_flour: 19.8, turmeric: 0.75, baking_soda: 1.15, water: 120 }], b: ['https://www.ruchiskitchen.com/mirchi-bada-recipe/', { potato: 375, turmeric: 3, chilli_powder: 3.6, mint: 1.56, mustard_seed: 4, fennel_seed: 2, oil_in_dough_sunflower: 20.4, besan: 138, water: 150, salt: null }],
    add: { green_chilli: 200 },
    fat: COATED, moisture: 50, how: 'Assumed 50% water: chilli and mashed potato in a thin batter.',
    serve: [['vada', 1 / 8, '1 mirchi vada']], note: 'The large chillies counted at 25 g each. ' + COATED_NOTE, src: [MIRCHI, VEGPAK, KUMAR],
  }),
  pair('Paneer samosa', G, ['paneer samosa', 'paneer samosas', 'chilli paneer samosa', 'पनीर समोसा'], {
    main: 'paneer',
    a: ['https://mayuris-jikoni.com/2016/06/06/paneer-samosas/', { maida: 171.85, rice_flour: 19.8, lemon_juice: 30, salt: 9, water: 137.5, paneer: 250, peas: 72.5, coriander_leaves: 8, onion: 80, cumin: 2.1, oil_in_dough_sunflower: 13.6, green_chilli: 3.1, ginger: 2, cinnamon: 1.3, cloves: 0.53, sugar: 4.2 }],
    fat: friedRange(15, 17, 25.43), moisture: 34, how: 'Assumed 34% water, as patti samosa with a paneer filling.',
    refined: true, serve: [['samosa', 1 / 24, '1 small samosa']],
    note: 'Fat: packaged paneer samosas are 11.3 to 15.8%; heavy is a street samosa.', src: [off('0011433118866', 'Deep Spinach Paneer Samosa', '11.3 g fat'), GUPTA],
  }),
  pair('Keema samosa', G, ['keema samosa', 'mutton samosa', 'meat samosa', 'lamb samosa', 'chicken samosa', 'kheema samosa', 'कीमा समोसा'], {
    main: 'lamb_mince',
    a: ['https://www.whiskaffair.com/mutton-keema-samosa-recipe/', { oil_in_dough_sunflower: 27.2, onion: 160, ginger: 5, garlic: 5, green_chilli: 6.2, lamb_mince: 250, coriander_powder: 1.8, turmeric: 1.5, red_chilli_dried: 0.77, salt: 3, coriander_leaves: 4, mint: 6.25, spring_onion: 50, lemon_juice: 10, cinnamon: 2, ghee_in_dough: 4.3, maida: 166, water: 100 }], b: ['https://www.ruchiskitchen.com/keema-samosa/', { lamb_mince: 500, onion: 70, tomato: 70, tomato_puree_canned: 63, garlic: 9, ginger: 9, chilli_powder: 3, coriander_powder: 4, salt: null, oil_in_dough_sunflower: 27, maida: 300 }],
    fat: friedRange(19, 22, 29.62), moisture: 36, how: 'Assumed 36% water, as patti samosa with a mince filling.',
    refined: true, serve: [['samosa', 1 / 19, '1 small samosa']],
    note: 'Wrappers are bought: 8 g of flour each assumed for the first recipe, 10 g for the second. The mince itself brings about 9% fat. Fat taken from the street samosa’s lower end.', src: [GUPTA, usda('2663525', 'Chicken Tikka Mini Samosas', '17 g fat, 339 kcal')],
  }),
  pair('Masala Maggi', G, ['maggi', 'masala maggi', 'veg maggi', 'vegetable maggi', 'maggie', 'maggi noodles', 'maggi masala noodles', 'मैगी', 'મેગી', 'wai wai'], {
    main: 'noodles_instant', a: ['https://vegecravings.com/vegetable-masala-maggi-recipe/', { onion: 70, carrot: 42.67, chilli_powder: 1.5, peas: 48.33, tomato: 150, green_chilli: 4, turmeric: 1.5, salt: 1.5, fat: 6.8, bell_pepper: 48, noodles_instant: 140 }], b: ['https://www.subbuskitchen.com/street-style-maggi-noodles-spicy/', { onion: 110, green_chilli: 8, tomato: 50, bell_pepper: 59.5, cabbage: 40, peas: 18, coriander_powder: 1.8, cumin: 0.53, fat: 13.6, noodles_instant: 140, salt: null }],
    fat: { type: 'sunflower_oil', g: 7 }, water: 420, loss: 20, how: 'Noodles boiled until most of the water is taken up (assumed 20% boils off).',
    refined: true, serve: [['pack', 1 / 2, '1 pack (70 g dry) with vegetables']],
    note: 'Noodles are USDA’s dry ramen with its seasoning (440 kcal, 17.6 g fat per 100 g; Maggi’s label says about the same).',
  }),
  pair('Aloo tikki burger', G, ['veg burger', 'aloo tikki burger', 'mcaloo tikki style burger', 'indian veg burger', 'potato burger', 'aloo burger', 'आलू टिक्की बर्गर', 'વેજ બર્ગર'], {
    main: 'potato',
    a: ['https://www.spiceupthecurry.com/aloo-tikki-burger-recipe/', { potato: 375, peas: 108.75, green_chilli: 8, coriander_leaves: 3, chilli_powder: 1.8, lemon_juice: 10, bread_crumbs_dry: 27, pav: 240, cheese_processed: 80, mayonnaise: 55.2, tomato_ketchup: 68, tomato: 200, onion: 70, salt: null }], b: ['https://hebbarskitchen.com/aloo-tikki-burger-recipe-mcaloo-tikki/', { potato: 250, peas: 36.25, turmeric: 0.75, bread_crumbs_dry: 108, chilli_powder: 0.9, coriander_powder: 0.9, cumin: 0.53, black_pepper: 1.14, ginger: 1.25, garlic: 1.25, poha: 22.5, maida: 23.4, cornstarch: 16, salt: 1.5, water: 60, mayonnaise: 41.4, tomato_ketchup: 51, red_chilli_sauce: 6, pav: 240, onion: 110, tomato: 60 }],
    fat: { type: 'sunflower_oil', g: 42, heavy_factor: 1.7 }, loss: 7, how: 'Fried patty, cold fillings: about 7% lost (assumed).',
    refined: true, serve: [['burger', 1 / 4, '1 large home burger'], ['small burger', { g: 150 }, '1 fast-food size burger', 'Assumed']],
    note: 'Burger buns counted at 60 g (the parser’s 42 g is a pav). Oil: 13% of the patties’ weight, as the cutlet.',
  }),
  pair('Corn cheese balls', G, ['cheese corn balls', 'corn balls', 'cheesy corn balls', 'potato cheese balls', 'चीज़ बॉल्स', 'ચીઝ બોલ', 'cheese balls'], {
    main: 'potato',
    a: ['https://hebbarskitchen.com/corn-cheese-balls-recipe/', { corn: 145, potato: 375, onion: 55, bell_pepper: 59.5, ginger: 2.5, garlic: 2.5, coriander_leaves: 2, chilli_powder: 1.8, black_pepper: 1.15, cumin: 1.05, cheese_processed: 88, bread_crumbs_dry: 121.6, salt: 6, cornstarch: 16, maida: 15.6, water: 120 }], b: ['https://www.cookingcarnival.com/cheese-corn-balls/', { potato: 375, cheese_processed: 250, corn: 145, green_chilli: 9.4, coriander_leaves: 4, black_pepper: 1, chilli_powder: 1.8, salt: 6, bread_crumbs_dry: 148.6, cornstarch: 64, maida: 62.5, bell_pepper: 109 }],
    fat: friedRange(14, 19, 27.41), moisture: 44, how: 'Assumed 44% water: crumbed potato and cheese, fried.',
    serve: [['ball', 1 / 24, '1 ball']], note: PATTY_NOTE + ' The cheese adds about 5%.', src: [CUTLET, GUPTA],
  }),
  pair('Chicken pakora', G, ['chicken pakoda', 'chicken bhajiya', 'chicken pakoras', 'murgh pakora', 'चिकन पकोड़ा', 'ચિકન પકોડા'], {
    main: 'chicken_breast',
    a: ['https://sinfullyspicy.com/indian-chicken-pakora/', { chicken_breast: 500, spring_onion: 30, coriander_leaves: 2, green_chilli: 12, garlic: 12.25, ginger: 3.75, lemon_juice: 22.5, chilli_powder: 1.8, turmeric: 1.5, black_pepper: 0.57, greek_yogurt: 37.5, salt: 9, baking_soda: 0.57, besan: 46, cornstarch: 24 }], b: ['https://aromaticessence.co/chicken-pakora/', { chicken_breast: 500, garlic: 8.5, ginger: 3, green_chilli: 20, black_pepper: 1.15, chilli_powder: 4.5, turmeric: 0.75, coriander_powder: 1.8, cumin: 1.05, coriander_leaves: 4, lemon_juice: 25, oil_in_dough_sunflower: 13.6, besan: 46, cornstarch: 16, egg: 50, salt: null }],
    fat: friedRange(6.8, 11.7, 15.7), moisture: 55, how: 'Assumed 55% water: small pieces of breast in a thin coat.',
    serve: [['piece', { g: 22 }, '1 piece', 'Assumed bite-size'], ['serving', 1 / 5, '1 serving']],
    src: [off('2000000100849', 'Chicken Pakora', '11.7 g fat'), off('0034966553515', 'Chicken Pakora', '15.7 g fat')],
  }),
  pair('Egg pakora', G, ['egg bonda', 'egg bajji', 'egg bhajiya', 'anda pakora', 'boiled egg pakora', 'mutta bajji', 'अंडा पकोड़ा', 'ઈંડા પકોડા'], {
    main: 'egg',
    a: ['https://sinfullyspicy.com/crispy-egg-bonda-recipe/', { egg: 250, besan: 85, water: 97.5, salt: 4.5, green_chilli: 12, coriander_leaves: 1.5, turmeric: 0.75, cumin: 1.05 }], b: ['https://nishkitchen.com/stuffed-egg-bajji-egg-pakora-egg-bonda/', { egg: 300, oil_in_dough_sunflower: 13.6, onion: 40, garlic: 3, ginger: 6, turmeric: 0.75, chilli_powder: 1.8, coriander_leaves: 2, chickpeas_raw: 100, rice_flour: 19.8, salt: null }],
    fat: COATED, moisture: 54, how: 'Assumed 54% water: boiled egg (75%) in a fried besan coat.',
    serve: [['piece', 1 / 10, '1 piece (half an egg)']], note: COATED_NOTE, src: [MIRCHI, VEGPAK, KUMAR],
  }),
  pair('Corn pakora', G, ['corn pakoda', 'makai na bhajiya', 'makai bhajiya', 'corn bhajiya', 'sweet corn pakoda', 'corn fritters', 'bhutte ke pakode', 'મકાઈ ના ભજીયા', 'कॉर्न पकोड़ा'], {
    main: 'corn',
    a: ['https://www.spiceupthecurry.com/corn-pakoda-recipe/', { corn: 180, green_chilli: 4, turmeric: 0.75, chilli_powder: 1.8, salt: 4.5, besan: 92, water: 30 }], b: ['https://www.cookingcarnival.com/corn-pakoda/', { corn: 270, green_chilli: 4.65, chilli_powder: 3.6, turmeric: 1.5, salt: 15, besan: 138 }],
    fat: friedRange(14.3, 22.33, 27.33), moisture: 40, how: 'Assumed 40% water: whole kernels bound with besan.',
    serve: [['pakora', 1 / 20, '1 pakora'], ['plate', 6 / 20, '1 plate (6 pakora)']], note: 'Fat from onion pakoda’s lower figure: less batter surface.', src: [KUMAR, VEGPAK],
  }),
  pair('Palak pakora', G, ['palak pakoda', 'spinach pakora', 'palak bhajiya', 'spinach pakoda', 'keerai pakoda', 'palak ke pakode', 'પાલક ના ભજીયા', 'पालक पकोड़ा'], {
    main: ['besan', 'rice_flour'],
    a: ['https://vegecravings.com/palak-pakoda-recipe/', { besan: 46, rice_flour: 19.8, spinach: 60, onion: 70, ginger: 2.5, garlic: 2.5, chilli_powder: 1.8, turmeric: 1.5, coriander_powder: 0.9, salt: 6, water: 40 }], b: ['https://www.subbuskitchen.com/palak-pakoda-recipe-spinach-fritters/', { spinach: 60, mint: 1, coriander_leaves: 4, onion: 110, besan: 138, rice_flour: 79, chilli_powder: 0.9, cumin: 1.05, green_chilli: 8, ghee_in_dough: 8.6, salt: 6, water: 80 }],
    fat: friedRange(22.33, 27.33, 32.33), moisture: 30, how: 'Onion pakoda’s 32.9%, a little drier (assumed 30%).',
    serve: [['pakora', { g: 15 }, '1 pakora', 'Assumed'], ['plate', { g: 90 }, '1 plate (6 pakora)', 'Assumed']], note: 'Fat from onion pakoda: the same batter and shape.', src: [KUMAR],
  }),
  pair('Gobi pakora', G, ['gobi pakoda', 'gobhi pakora', 'cauliflower pakora', 'gobi bhajiya', 'phool gobi pakora', 'गोभी पकोड़ा', 'ફ્લાવર ના ભજીયા'], {
    main: 'cauliflower',
    a: ['https://www.whiskaffair.com/gobi-pakora-recipe/', { cauliflower: 588, salt: 12, besan: 92, rice_flour: 29.7, red_chilli_dried: 0.39, turmeric: 1.5, ginger: 2.5, garlic: 2.5, green_chilli: 3.1, coriander_leaves: 2, baking_soda: 0.4, water: 120 }], b: ['https://pipingpotcurry.com/gobi-cauliflower-pakora/', { cauliflower: 321, salt: 6, red_chilli_dried: 0.78, cumin: 1.58, besan: 92, coriander_powder: 0.9, turmeric: 0.75, water: 80 }],
    fat: COATED, moisture: 56, how: 'Assumed 56% water: florets (92%) in a thin batter.',
    serve: [['piece', { g: 25 }, '1 piece', 'Assumed'], ['plate', { g: 150 }, '1 plate (6 pieces)', 'Assumed']], note: COATED_NOTE, src: [MIRCHI, VEGPAK, KUMAR],
  }),
  pair('Chicken cutlet', G, ['chicken cutlets', 'chicken tikki', 'kerala chicken cutlet', 'चिकन कटलेट'], {
    main: ['chicken_mince', 'chicken_breast'],
    a: ['https://flavoursofmykitchen.com/east-indian-chicken-cutlets/', { chicken_mince: 450, potato: 250, onion: 330, green_chilli: 22, ginger: 6, black_pepper: 2.3, chilli_powder: 1.8, coriander_leaves: 8, bread_crumbs_dry: 81, egg: 50, salt: null }], b: ['https://nishkitchen.com/kerala-chicken-cutlet-recipe/', { potato: 437.5, turmeric: 1.9, chicken_breast: 600, ginger: 7.25, garlic: 9.75, black_pepper: 1.15, onion: 70, green_chilli: 3, oil_in_dough_sunflower: 13.6, egg: 100, bread_crumbs_dry: 216, salt: null }],
    fat: friedRange(9, 13, 20), moisture: 56, how: 'Assumed 56% water: a crumbed chicken and potato patty.',
    serve: [['cutlet', 1 / 15, '1 cutlet']], src: [usda('2503753', 'Chicken Cutlet', 'about 13 g fat')],
  }),
  pair('Fish cutlet', G, ['fish cutlets', 'fish tikki', 'meen cutlet', 'fish chop', 'macher chop', 'फिश कटलेट'], {
    main: 'fish_white',
    a: ['https://aromaticessence.co/fish-cutlets-goan/', { fish_white: 454, onion: 80, ginger: 7.5, garlic: 7.5, chilli_powder: 0.9, turmeric: 0.75, egg: 50, black_pepper: 0.57, coconut_fresh: 3.75, tomato_ketchup: 17, coriander_leaves: 2.5, semolina: 83.5 }], b: ['https://nishkitchen.com/fish-cutlet-indian-fish-cakes-video/', { oil_in_dough_sunflower: 13.6, onion: 240, ginger: 12, green_chilli: 8, turmeric: 1.5, black_pepper: 2.3, potato: 600, egg: 100, bread_crumbs_dry: 216, salt: null, fish_white: 425 }],
    fat: friedRange(8, 12, 20), moisture: 56, how: 'Assumed 56% water, as chicken cutlet.',
    serve: [['cutlet', 1 / 14, '1 cutlet']],
    note: 'The second recipe’s tinned tuna is counted as white fish. Fat taken from a packaged chicken cutlet.', src: [usda('2503753', 'Chicken Cutlet', 'about 13 g fat')],
  }),
  pair('Chicken lollipop', 'Indo-Chinese', ['chicken lollipops', 'drums of heaven', 'chicken wings lollipop', 'dry chicken lollipop', 'चिकन लॉलीपॉप'], {
    main: 'chicken_wings',
    a: ['https://nishkitchen.com/chicken-lollipop-video/', { ginger: 4, garlic: 5.6, black_pepper: 1.15, chilli_powder: 10.8, soy_sauce: 16, maida: 62.5, cornstarch: 16, egg: 50, vinegar: 15, salt: null, chicken_wings: 1000 }], b: ['https://aromaticessence.co/chicken-lollipop/', { chicken_wings: 320, ginger: 15, garlic: 15, soy_sauce: 2.65, vinegar: 5, chilli_powder: 2.7, black_pepper: 1.15, salt: 6, egg: 50, cornstarch: 24, maida: 15.6 }],
    fat: friedRange(17, 20, 26), moisture: 48, how: 'Assumed 48% water, as USDA’s fried wings.',
    serve: [['lollipop', { g: 35 }, '1 lollipop (meat, no bone)', 'Assumed'], ['plate', { g: 210 }, '1 plate (6 pieces)', 'Assumed']],
    note: 'Wing meat and skin only: weigh without the bone. The meat brings about 13% fat of its own; the coat adds the rest (assumed).',
    src: [{ cite: 'USDA SR Legacy, chicken wing, meat and skin, fried with batter: 21.8 g fat, 46% water per 100 g' }],
  }),
  pair('Fried momos', 'Indo-Chinese', ['fried momo', 'veg fried momos', 'crispy momos', 'pan fried momos', 'kurkure momos', 'फ्राइड मोमोज'], {
    main: 'maida',
    a: ['https://vegecravings.com/veg-fried-momos-recipe/', { maida: 125, salt: null, oil_in_dough_sunflower: 9, water: 60, cauliflower: 107, carrot: 64, onion: 40, garlic: 10.5, ginger: 6, green_chilli: 6, chilli_powder: 0.9 }],
    fat: friedRange(12, 17.47, 25.43), moisture: 34, how: 'Assumed 34% water, as samosa.',
    refined: true, serve: [['momo', { g: 25 }, '1 momo', 'Assumed'], ['plate', { g: 150 }, '1 plate (6 momos)', 'Assumed']],
    note: 'Fat taken from samosa’s light figure: a thin shell and a vegetable filling.', src: [GUPTA],
  }),
  pair('Tandoori momos', 'Indo-Chinese', ['tandoori momo', 'grilled momos', 'paneer tandoori momos', 'तंदूरी मोमोज'], {
    main: 'maida',
    a: ['https://hebbarskitchen.com/tandoori-momos-recipe-make-tandoori-momo/', { maida: 187.5, salt: 6, fat: 47.35, water: 120, garlic: 5.5, onion: 55, carrot: 61, cabbage: 160, black_pepper: 1.15, coriander_leaves: 1.15, yogurt: 122.5, ginger: 2.5, turmeric: 0.75, red_chilli_dried: 0.77, lemon_juice: 5 }], b: ['https://www.sanjanafeasts.co.uk/2016/10/vegetarian-tandoori-momos/', { maida: 200, salt: 6, water: 130, fat: 25, onion: 150, ginger: 14, garlic: 8.8, cabbage: 60, carrot: 122, peas: 30, green_beans: 30, paneer: 60, turmeric: 0.75, spring_onion: 30, soy_sauce: 32, jaggery: 18.4, black_pepper: 2.7, fennel_seed: 4, coriander_powder: 1.8, red_chilli_dried: 2, cinnamon: 2, cumin: 3.15, cloves: 0.4, cardamom: 0.2, tomato_puree_canned: 15.63, yogurt: 15.31 }],
    fat: { type: 'sunflower_oil' }, loss: 16, how: 'Steamed, then grilled in a yogurt marinade: about 16% lost (assumed).',
    refined: true, serve: [['momo', 1 / 18, '1 momo'], ['plate', 6 / 18, '1 plate (6 momos)']],
    note: 'The second recipe’s filling makes more than its wrappers hold: a third of its paneer counted.',
  }),
  pair('Beguni', 'Bengali', ['beguni', 'baingan pakora', 'brinjal pakora', 'eggplant pakora', 'ringan na bhajiya', 'baingan bhaja pakora', 'eggplant fritters', 'বেগুনি', 'બેંગન ના ભજીયા'], {
    main: 'brinjal',
    a: ['https://www.vegrecipesofindia.com/beguni/', { brinjal: 105, besan: 120, rice_flour: 19.8, cumin: 2.1, turmeric: 0.75, chilli_powder: 0.9, salt: 3, water: 150 }],
    fat: friedRange(18, 25, 32.33), moisture: 40, how: 'Assumed 40% water: thin brinjal slices in a thick batter.',
    serve: [['slice', 1 / 12, '1 beguni']], note: 'Fat between mirchi vada and onion pakoda: brinjal soaks up more oil than most vegetables.', src: [MIRCHI, KUMAR],
  }),
  pair('Aloo chop', 'Bengali', ['alur chop', 'aloor chop', 'telebhaja', 'potato chop', 'bengali aloo chop', 'আলুর চপ'], {
    main: 'potato',
    a: ['https://www.vegrecipesofindia.com/aloo-chop-recipe/', { potato: 250, salt: 6, oil_in_dough_sunflower: 13.6, onion: 53.33, ginger: 1, garlic: 2.8, green_chilli: 4, turmeric: 0.75, chilli_powder: 0.45, coriander_powder: 1.8, cumin: 2.1, coriander_leaves: 2, besan: 92, baking_soda: 0.4, water: 79.99 }],
    fat: COATED, moisture: 48, how: 'Assumed 48% water, as bateta vada.',
    serve: [['chop', 1 / 8, '1 chop']], note: COATED_NOTE, src: [VADA, MIRCHI, KUMAR],
  }),
  pair('Vegetable chop', 'Bengali', ['veg chop', 'beetroot chop', 'bengali vegetable chop', 'bhejitebil chop', 'beetroot cutlet', 'ভেজিটেবল চপ'], {
    main: ['beetroot', 'carrot', 'potato'],
    a: ['https://maayeka.com/2017/03/vegetable-chop.html', { beetroot: 300, carrot: 150, potato: 375, green_chilli: 8, ginger: 2, raisins: 18, peanuts: 22.5, chilli_powder: 0.9, oil_in_dough_sunflower: 27.2, salt: null, bread_crumbs_dry: 80, cornstarch: 20, water: 60 }],
    fat: PATTY, moisture: 52, how: 'Assumed 52% water, as veg cutlet.',
    serve: [['chop', 1 / 14, '1 chop']], note: PATTY_NOTE + ' Crumb coat (80 g) and slurry assumed from another recipe for the same chop.', src: [CUTLET, GUPTA],
  }),
];
