// Tier 4, second 2026-12-26 round: Indo-Chinese, street food, sandwiches and toast the list still missed. Two home
// recipes averaged (two-recipes.mjs) where two were found; `plate` puts already built foods together on one plate.
import { pair, plate, fried, friedRange, takesUp } from '../two-recipes.mjs';

const C = 'Indo-Chinese', G = 'Street food and chaat', T = 'South Indian tiffin';
const oil = (heavy_factor = 2, type = 'sunflower_oil') => ({ type, heavy_factor });
const one = (g, unit = 'plate', label = `1 ${unit}`) => [[unit, { g }, label, 'Assumed']];
const KUMAR = { cite: 'Kumar et al. 2020, onion pakoda, lab-analysed fat (see palak pakora): the same batter and shape' };
const NOODLE = 'Noodles take up about twice their dry weight in water; 8% more cooks off in the wok (assumed).';
const RICE = 'Cooked rice at 2.8 times its dry weight; 10% more cooks off in the wok (assumed).';

export const DISHES = [
  pair('Egg noodles', C, ['egg noodles', 'egg hakka noodles', 'egg chowmein', 'egg chow mein', 'anda noodles', 'anda chowmein', 'egg fried noodles', 'एग नूडल्स', 'एग चाउमीन', 'એગ નૂડલ્સ'], {
    main: 'noodles_wheat', a: ['https://www.sharmispassions.com/egg-noodles-egg-hakka-noodles/', { noodles_wheat: 150, egg: 150, onion: 40, carrot: 64, bell_pepper: 74.5, cabbage: 60, soy_sauce: 5.3, vinegar: 5, red_chilli_sauce: 6, black_pepper: 2.3, fat: 27.2, garlic: 6, spring_onion: 8.08, salt: null, water: 300 }], b: ['https://happietrio.com/chinese-egg-hakka-noodles-recipe-how-to/', { noodles_wheat: 200, fat: 40.8, black_pepper: 1, egg: 150, garlic: 15, spring_onion: 24, onion: 110, carrot: 16, red_chilli_sauce: 6, tomato_ketchup: 5.7, soy_sauce: 2.65, vinegar: 5, sugar: 2.1, bell_pepper: 150, salt: null, water: 400 }],
    fat: oil(1.7), loss: 8, how: NOODLE, refined: true, serve: one(280),
  }),
  pair('Egg fried rice', C, ['egg fried rice', 'egg rice', 'egg fry rice', 'anda fried rice', 'anda rice', 'egg chinese fried rice', 'muttai sadam', 'एग फ्राइड राइस', 'એગ ફ્રાઇડ રાઇસ'], {
    main: 'rice', a: ['https://www.ruchikrandhap.com/egg-fried-rice/', { rice: 225, egg: 150, onion: 110, black_pepper: 1, carrot: 30.5, garlic: 12, soy_sauce: 13.25, spring_onion: 6, fat: 27.2, bell_pepper: 50, water: 407, salt: null }], b: ['https://www.recipesaresimple.com/recipe/easy-egg-fried-rice/', { rice: 370, egg: 150, salt: 6, spring_onion: 30, onion: 150, garlic: 15, fat: 54.4, soy_sauce: 40, peas: 72.5, water: 666 }],
    fat: oil(1.7), loss: 10, how: RICE, refined: true, serve: one(280),
    note: 'The first recipe’s 4 cups of cooked rice are counted as 225 g raw, and its 4 whites and a yolk as 3 eggs.',
  }),
  pair('Burnt garlic fried rice', C, ['burnt garlic fried rice', 'burnt garlic rice', 'garlic fried rice', 'burnt garlic veg fried rice', 'garlic rice', 'बर्न्ट गार्लिक राइस', 'બર્ન્ટ ગાર્લિક રાઇસ'], {
    main: 'rice', a: ['https://www.vegrecipesofindia.com/burnt-garlic-fried-rice-recipe/', { rice: 100, water: 180, salt: 1.5, fat: 28.33, garlic: 10, spring_onion: 75, carrot: 80, green_beans: 30, black_pepper: 1, celery: 2.1, soy_sauce: 5.3, bell_pepper: 80 }], b: ['https://www.veganricha.com/burnt-garlic-fried-rice/', { rice: 277.5, water: 500, carrot: 64, spring_onion: 50, black_pepper: 1, green_beans: 50, fat: 9, garlic: 12, soy_sauce: 5.3, vinegar: 5, sugar: 2.1, bell_pepper: 75, salt: null }],
    fat: oil(1.6, 'sesame_oil'), loss: 10, how: RICE, refined: true, serve: one(280),
  }),
  pair('Singapore noodles', C, ['singapore noodles', 'singapore rice noodles', 'singaporean noodles', 'singapore fried noodles', 'singapuri noodles', 'सिंगापुर नूडल्स', 'સિંગાપુર નૂડલ્સ'], {
    main: 'rice_noodles', a: ['https://www.vegrecipesofindia.com/singapore-noodles-recipe/', { water: 250, black_pepper: 1, turmeric: 1.5, chilli_powder: 0.9, coriander_powder: 1.8, fat: 27.2, garlic: 5.6, green_chilli: 4, spring_onion: 48.33, carrot: 55, mushroom: 200, soy_sauce: 10.6, bell_pepper: 50, salt: null, rice_noodles: 125 }], b: ['https://www.archanaskitchen.com/recipe/singapore-rice-noodles-with-peanuts-and-sriracha', { black_pepper: 0.05, onion: 110, garlic: 9, ginger: 6, red_chilli_sauce: 17, soy_sauce: 5.3, green_beans: 25, lemon_juice: 15, coriander_leaves: 2, fat: 13.6, salt: null, rice_noodles: 300, broccoli: 200, peanuts_roasted: 16, water: 600 }],
    fat: oil(1.7), loss: 8, how: NOODLE, refined: true, serve: one(280),
  }),
  pair('Chicken spring roll', C, ['chicken spring roll', 'chicken spring rolls', 'chicken roll chinese', 'non veg spring roll', 'चिकन स्प्रिंग रोल', 'ચિકન સ્પ્રિંગ રોલ'], {
    main: 'maida', a: ['https://nishkitchen.com/chicken-spring-roll-indian-style-video/', { oil_in_dough_sunflower: 27.2, chicken_mince: 500, soy_sauce: 32, garlic: 6, ginger: 3, cabbage: 80, carrot: 128, black_pepper: 1, spring_onion: 100, cornstarch: 5.4, water: 105, bell_pepper: 60, maida: 210, salt: null }], b: ['https://www.cubesnjuliennes.com/chicken-spring-roll-html/', { oil_in_dough_sunflower: 40.8, garlic: 8.5, spring_onion: 90, onion: 53.33, green_chilli: 3.1, cabbage: 160, carrot: 128, bell_pepper: 111.75, celery: 25.25, chicken_breast: 420, red_chilli_sauce: 17, soy_sauce: 16, salt: 6, black_pepper: 2.3, maida: 240, water: 120 }],
    fat: friedRange(9, 11.4, 15), moisture: 50, how: 'Assumed 50% water, as veg spring rolls.', refined: true, serve: [['roll', 1 / 20, '1 roll'], ['plate', { g: 200 }, '1 plate', 'Assumed']],
    note: 'A bought wrapper is counted as 10.5 g flour and 5 g water. Fat as a packaged vegetable spring roll (11.4%).', src: [{ cite: 'Waitrose vegetable spring rolls, 11.4% total fat (see Veg spring rolls)', url: 'https://www.waitrose.com/ecom/products/waitrose-12-vegetable-spring-rolls/397943-834221-834222' }],
  }),
  pair('Lemon coriander soup', C, ['lemon coriander soup', 'veg lemon coriander soup', 'lemon coriander clear soup', 'coriander lemon soup', 'chicken lemon coriander soup', 'नींबू धनिया सूप', 'લેમન કોરિએન્ડર સૂપ'], {
    main: 'water', a: ['https://www.cookingcarnival.com/lemon-coriander-soup/', { cabbage: 100, carrot: 64, black_pepper: 1, corn: 36.25, onion: 160, garlic: 2.8, ginger: 2, green_chilli: 9.4, coriander_leaves: 16, fat: 13.6, water: 1440, salt: null, lemon_juice: 30, soy_sauce: 5.3, cornstarch: 8, bell_pepper: 84 }], b: ['https://hebbarskitchen.com/lemon-coriander-soup-recipe/', { fat: 9, garlic: 6, ginger: 6, onion: 55, coriander_leaves: 5, carrot: 30.5, cabbage: 10, green_beans: 12.5, corn: 18.13, water: 780, salt: null, black_pepper: 1.15, cornstarch: 8, lemon_juice: 30 }],
    fat: oil(2), loss: 14, how: 'About a seventh boils off (assumed).', whole: true, serve: [['bowl', { g: 233 }, '1 bowl', 'Assumed']],
  }),
  pair('Dragon chicken', C, ['dragon chicken', 'chicken dragon', 'dragon chicken dry', 'dragon chicken gravy', 'ड्रैगन चिकन', 'ડ્રેગન ચિકન'], {
    main: 'chicken_breast', a: ['https://myfoodstory.com/dragon-chicken/', { chicken_breast: 450, soy_sauce: 15.9, salt: 4, black_pepper: 4.6, red_chilli_dried: 0.77, cornstarch: 16.05, maida: 11.7, egg: 33, garlic: 13, ginger: 9, chilli_powder: 7.95, onion: 160, bell_pepper: 150, cashews: 34.25, vinegar: 10, tomato_ketchup: 17, water: 80, spring_onion: 12, red_chilli_sauce: 24, fat: 45 }], b: ['https://theyummydelights.com/dragon-chicken-recipe/', { chicken_breast: 350, black_pepper: 2.36, ginger: 7.5, garlic: 16, vinegar: 10, soy_sauce: 10.6, cornstarch: 9.35, maida: 15.6, tomato_ketchup: 60, sugar: 2.1, water: 45, red_chilli_sauce: 17, fat: 32, cashews: 24, red_chilli_dried: 3.5, onion: 80, salt: null, egg: 17 }],
    fat: oil(1.6), loss: 22, how: 'About a fifth cooks off (assumed).', refined: true, serve: one(200),
    note: 'Shallow-fried: 45 g of the first recipe’s quarter cup of oil is counted, and 32 g for the second (its 4 teaspoons plus frying).',
  }),
  pair('Dragon paneer', C, ['dragon paneer', 'paneer dragon', 'schezwan paneer', 'paneer schezwan', 'schezwan paneer dry', 'szechuan paneer', 'paneer schezwan dry', 'ड्रैगन पनीर', 'शेज़वान पनीर', 'ડ્રેગન પનીર', 'સેઝવાન પનીર'], {
    main: 'paneer', a: ['https://www.cooking4allseasons.com/paneer-schezwan-dry/', { paneer: 500, maida: 70, cornstarch: 38, black_pepper: 2.3, ginger: 2.5, garlic: 3.9, chilli_powder: 1.8, soy_sauce: 2.7, red_chilli_sauce: 120, spring_onion: 45, bell_pepper: 74.5, onion: 80, green_chilli: 8, tomato_ketchup: 11.4, water: 90, salt: null, fat: 80 }],
    b: ['https://www.sharmispassions.com/wprm_print/schezwan-paneer-recipe', { paneer: 200, bell_pepper: 37.3, onion: 75, garlic: 2.8, green_chilli: 3, soy_sauce: 0.7, red_chilli_sauce: 6, tomato_ketchup: 5.7, black_pepper: 1.7, spring_onion: 3.1, cornstarch: 8, maida: 2.6, water: 20, salt: null, fat: 22 }],
    fat: oil(1.6), loss: 14, how: 'About 14% cooks off (assumed).', refined: true, serve: one(200),
    note: 'Frying oil the cubes soak up is assumed: 53 g for 500 g of paneer, 8 g for 200 g toasted in the pan. The half cup of schezwan sauce is counted as chilli sauce.',
  }),
  plate('Jini dosa', T, ['jini dosa', 'jeeni dosa', 'jinni dosa', 'gini dosa', 'jini roll dosa', 'mumbai jini dosa', 'जिनी डोसा', 'જીની ઢોસા'], {
    parts: [['@plain-dosa', 100], ['butter_salted', 7], ['onion', 26], ['cabbage', 15], ['bell_pepper', 28], ['spring_onion', 6], ['tomato_ketchup', 9], ['red_chilli_sauce', 6], ['cheese_processed', 18], ['mozzarella', 5]],
    unit: 'dosa', loss: 5, how: 'The vegetables lose a little on the pan (assumed 5%).', src: [[...'https://hebbarskitchen.com/mumbai-food-jini-dosa-recipe/'], [...'https://www.vidhyashomecooking.com/jini-dosa-homestyle-jini-dosa-rolls/']].map(([url]) => ({ cite: 'Jini dosa: what goes on one dosa', url })),
    note: 'What goes on one dosa is the mean of the two recipes (one makes one dosa, one makes four).',
  }),
  plate('Afghani momos', 'Indo-Chinese', ['afghani momos', 'afghani momo', 'afghani chicken momos', 'malai momos', 'white sauce momos', 'creamy momos', 'afgani momos', 'अफगानी मोमोज', 'અફઘાની મોમોઝ'], {
    parts: [['@chicken-momos', 170], ['cashews', 8], ['onion', 55], ['yogurt', 61], ['cream', 15], ['butter_salted', 7], ['oil_in_base_sunflower', 7]],
    unit: 'plate', loss: 12, how: 'About 12% of the sauce and momos cooks off (assumed).', src: [{ cite: 'BigBasket blog, Afghani momos', url: 'https://blog.bigbasket.com/2026/06/22/recipe-afghani-momos/' }],
    note: 'Six chicken momos in a cashew, yogurt and cream sauce. Only one home recipe was found.',
  }),
  plate('Pizza dosa', T, ['pizza dosa', 'dosa pizza', 'pizza uttapam', 'uttapam pizza', 'cheese pizza dosa', 'पिज़्ज़ा डोसा', 'પીઝા ઢોસા'], {
    parts: [['@plain-dosa', 110], ['butter_salted', 5], ['onion', 14], ['bell_pepper', 10], ['tomato', 12], ['tomato_sauce_canned', 10], ['mozzarella', 24]],
    unit: 'dosa', loss: 5, how: 'The vegetables lose a little on the pan (assumed 5%).', src: ['https://hebbarskitchen.com/pizza-dosa-recipe-dosa-pizza-recipe/', 'https://nishkitchen.com/chicken-pizza-dosa/'].map((url) => ({ cite: 'Pizza dosa: what goes on one dosa', url })),
    note: 'Toppings are the mean of the two recipes for one dosa, without the second one’s chicken.',
  }),
  plate('Cone dosa', T, ['cone dosa', 'dosa cone', 'cone masala dosa', 'cheese cone dosa', 'कोन डोसा', 'કોન ઢોસા'], {
    parts: [['@plain-dosa', 60], ['ghee_in_dough', 4], ['@idli-podi', 3]], unit: 'cone', src: [{ cite: 'Raks Kitchen, How to make cone dosa: idli dosa batter, ghee or oil, podi', url: 'https://rakskitchen.net/cone-dosa-how-to-make-cone-dosa-video/' }],
    note: 'Lower confidence: the recipe gives no weights. A thin dosa of 60 g with a teaspoon of ghee is assumed.',
  }),
  pair('Cheese Maggi', G, ['cheese maggi', 'cheesy maggi', 'cheese maggie', 'maggi with cheese', 'cheese masala maggi', 'चीज़ मैगी', 'ચીઝ મેગી'], {
    main: 'noodles_instant', a: ['https://hebbarskitchen.com/cheese-maggi-recipe-cheesy-maggi-recipe/', { fat: 13.5, garlic: 9, onion: 55, bell_pepper: 59.5, carrot: 30.5, peas: 18, corn: 18.13, water: 300, cheese_processed: 40, coriander_leaves: 2, noodles_instant: 70, tomato: 50 }], b: ['https://www.whiskaffair.com/chilli-cheese-maggi-recipe/', { fat: 13.6, onion: 40, green_chilli: 6.2, peas: 36.25, carrot: 32, cheese_processed: 57, coriander_leaves: 1, noodles_instant: 70, water: 300 }],
    fat: oil(1.6), loss: 20, how: 'Noodles boiled until most of the water is taken up (assumed 20% boils off).', refined: true, serve: [['pack', 1, '1 pack (70 g dry) with cheese and vegetables']],
  }),
  pair('Egg Maggi', G, ['egg maggi', 'egg maggie', 'anda maggi', 'maggi with egg', 'maggi egg', 'egg masala maggi', 'एग मैगी', 'अंडा मैगी', 'એગ મેગી'], {
    main: 'noodles_instant', a: ['https://theyummydelights.com/egg-maggi-with-vegetables/', { egg: 150, chilli_powder: 1.5, ginger: 2, garlic: 2.8, onion: 70, carrot: 55, turmeric: 0.75, red_chilli_sauce: 12, water: 420, coriander_leaves: 1.5, bell_pepper: 75, salt: null, noodles_instant: 140, fat: 14 }], b: ['https://www.awesomecuisine.com/recipes/28393/egg-maggi-in-tamil/', { noodles_instant: 140, egg: 150, onion: 150, tomato: 150, green_chilli: 4, turmeric: 1.5, chilli_powder: 2, water: 420, fat: 14, salt: 2 }],
    fat: oil(1.7), loss: 20, how: 'Noodles boiled until most of the water is taken up (assumed 20% boils off).', refined: true, serve: [['pack', 1 / 2, '1 pack (70 g dry) with 1½ eggs']], note: 'A tablespoon of oil is assumed: neither recipe weighs it.',
  }),
  plate('Paneer tikka sandwich', G, ['paneer tikka sandwich', 'tandoori paneer sandwich', 'paneer tikka toast', 'paneer tikka grilled sandwich', 'paneer tikka sub', 'पनीर टिक्का सैंडविच', 'પનીર ટિક્કા સેન્ડવીચ'], {
    parts: [['white_bread', 56], ['@paneer-tikka', 85], ['butter_salted', 7], ['@pudina-chutney', 12], ['onion', 10], ['tomato', 20]],
    unit: 'sandwich', loss: 6, how: 'Toasting dries it a little (assumed 6%).', src: ['https://hebbarskitchen.com/paneer-tikka-toast-sandwich-recipe/', 'https://www.cookclickndevour.com/subway-paneer-tikka-sandwich-recipe/'].map((url) => ({ cite: 'Paneer tikka sandwich: what goes in one', url })),
    note: 'Bread at 28 g a slice; the filling is the app’s own paneer tikka.',
  }),
  plate('Grilled sandwich', G, ['grilled sandwich', 'grill sandwich', 'grilled cheese sandwich indian', 'veg cheese grilled sandwich', 'cheese grilled sandwich', 'toasted veg sandwich', 'ग्रिल्ड सैंडविच', 'ગ્રીલ્ડ સેન્ડવીચ', 'ગ્રીલ સેન્ડવીચ'], {
    parts: [['white_bread', 81], ['potato', 40], ['cucumber', 40], ['onion', 27], ['tomato', 32], ['bell_pepper', 15], ['cheese_processed', 28], ['butter_salted', 10], ['@pudina-chutney', 15]],
    unit: 'sandwich', loss: 10, how: 'Grilling dries it (assumed 10%).', src: ['https://www.spiceupthecurry.com/bombay-vegetable-grilled-sandwich/', 'https://www.vegrecipesofindia.com/bombay-veg-grilled-sandwich-recipe/'].map((url) => ({ cite: 'Bombay grilled sandwich: vegetables and cheese for four', url })),
    note: 'Three slices of bread, vegetables and cheese for one of four. Two teaspoons of butter are assumed.',
  }),
  pair('Chicken shawarma', G, ['chicken shawarma', 'shawarma', 'shawarma roll', 'chicken shawarma roll', 'chicken shawarma wrap', 'shwarma', 'chicken shwarma', 'shavarma', 'चिकन शावरमा', 'ચિકન શવારમા', 'சிக்கன் ஷவர்மா'], {
    a: ['https://ministryofcurry.com/chicken-shawarma/', { chicken_thigh: 907, salt: 15, garlic: 18, paprika: 5, chilli_powder: 1, cumin: 2, coriander_powder: 2, lemon_juice: 45, greek_yogurt: 240, cucumber: 170, tomato: 200, onion: 80, cabbage: 90, pita: 480, mayonnaise: 80, fat: 27 }],
    fat: oil(1.7), loss: 18, how: 'The chicken loses a quarter; the salad and bread lose nothing (assumed 18% overall).', refined: true, serve: [['roll', { g: 230 }, '1 roll', 'Assumed'], ['plate', { g: 330 }, '1 plate', 'Assumed']],
    note: 'The recipe serves the chicken in pita with a yogurt sauce but gives no weight for the bread: 60 g a roll for eight is assumed, and 10 g of mayonnaise a roll, as shops add.',
  }),
  pair('Paneer pizza', G, ['paneer pizza', 'paneer tikka pizza', 'tandoori paneer pizza', 'tandoori pizza', 'peppy paneer pizza', 'indian paneer pizza', 'paneer makhani pizza', 'पनीर पिज़्ज़ा', 'तंदूरी पिज़्ज़ा', 'પનીર પીઝા', 'તંદૂરી પીઝા'], {
    main: 'maida', a: ['https://rakskitchen.net/paneer-tikka-pizza-recipe/', { maida: 188, yeast_active_dry: 7, milk: 61, water: 60, sugar: 6, salt: 4.5, oil_in_dough_sunflower: 27, tomato_sauce_canned: 45, onion: 55, tomato: 50, bell_pepper: 60, mozzarella: 113, paneer: 70, greek_yogurt: 38, chilli_powder: 1, butter_salted: 7 }],
    b: ['https://www.cookingcarnival.com/paneer-pizza/', { maida: 450, yeast_active_dry: 6, sugar: 13, salt: 6, water: 300, oil_in_dough_sunflower: 41, paneer: 250, bell_pepper: 300, onion: 80, chilli_powder: 3, coriander_powder: 2, tomato_sauce_canned: 360, mozzarella: 226, butter_salted: 14 }],
    fat: null, loss: 12, how: 'About an eighth goes in the oven (assumed).', refined: true, serve: [['slice', { g: 105 }, '1 slice (an eighth of a 14-inch pizza)', 'Assumed'], ['regular pizza', { g: 270 }, '1 regular (7-inch) pizza', 'Assumed']],
    note: 'A pizza chain’s own figures are better for its own pizza: check the app’s restaurant list or the box.',
  }),
  plate('Bhutta', G, ['bhutta', 'roasted corn', 'roasted bhutta', 'corn on the cob', 'bhuna bhutta', 'makai doda', 'makai no doddo', 'grilled corn', 'challi', 'masala bhutta', 'भुट्टा', 'મકાઈ ડોડો', 'ભુટ્ટા'], {
    parts: [['corn', 102], ['lemon_juice', 5], ['salt', 0.9], ['chilli_powder', 0.4]], unit: 'cob', loss: 12, how: 'The coals dry the kernels a little (assumed 12%).', refined: false,
    src: [{ cite: 'USDA SR Legacy 169998 Corn, sweet, yellow, raw: 1 medium ear yields 102 g of kernels' }], note: 'Kernels only, with lemon, salt and chilli and no butter. Add a teaspoon of butter if yours had it.',
  }),
  pair('Shakarkandi chaat', G, ['shakarkandi chaat', 'shakarkandi ki chaat', 'sweet potato chaat', 'shakarkand chaat', 'roasted shakarkandi', 'शकरकंदी चाट', 'શક્કરિયા ચાટ'], {
    main: 'sweet_potato', a: ['https://www.vegrecipesofindia.com/sweet-potato-chaat/', { sweet_potato: 265, lemon_juice: 3.8, black_pepper: 0.6, cumin: 1, salt: null }], b: ['https://sinfullyspicy.com/shakarkandi-chaat/', { sweet_potato: 350, fat: 19.2, lemon_juice: 22.5, green_chilli: 10, tamarind: 15, coriander_leaves: 2, pomegranate_seeds: 58, cumin: 1.05, black_pepper: 0.29, salt: null }],
    fat: oil(2, 'ghee'), loss: 15, how: 'About 15% goes in the roasting (assumed).', whole: true, serve: one(170),
  }),
  pair('Mixed vegetable pakora', G, ['mix pakora', 'mixed pakora', 'mix veg pakora', 'mixed vegetable pakora', 'vegetable pakora', 'veg pakora', 'veg pakoda', 'mix pakoda', 'mix bhajiya', 'mix bhajia', 'pakora', 'pakoda', 'pakode', 'मिक्स पकोड़ा', 'वेज पकोड़ा', 'મિક્સ ભજીયા'], {
    main: 'besan', a: ['https://www.vegrecipesofindia.com/mix-veg-pakora-recipe/', { cabbage: 26.66, carrot: 32, cauliflower: 26.75, bell_pepper: 37.25, green_beans: 12.5, onion: 40, green_chilli: 2.33, coriander_leaves: 5, ginger: 1, besan: 46, water: 60, turmeric: 0.4, paprika: 0.57, salt: null }], b: ['https://binjalsvegkitchen.com/mix-vegetable-pakora/', { besan: 138, semolina: 41.75, rice_flour: 39.5, potato: 37.5, corn: 36.25, peas: 36.25, onion: 80, spinach: 30, coriander_leaves: 4, turmeric: 1.5, chilli_powder: 1.8, coriander_powder: 5, baking_soda: 0.6, lemon_juice: 23.5, sugar: 6.3, oil_in_dough_sunflower: 6.75, salt: null, water: 90 }],
    fat: friedRange(16, 22.3, 29), moisture: 36, how: 'Assumed 36% water, a little moister than onion pakoda (32.9%).', serve: [['pakora', { g: 18 }, '1 pakora', 'Assumed'], ['plate', { g: 110 }, '1 plate (6 pakora)', 'Assumed']],
    note: 'Fat between a lightly fried pakora and lab-analysed onion pakoda.', src: [KUMAR],
  }),
  pair('Tofu bhurji', G, ['tofu bhurji', 'tofu bhurjee', 'tofu scramble', 'indian tofu scramble', 'scrambled tofu', 'soya paneer bhurji', 'टोफू भुर्जी', 'ટોફુ ભુરજી', 'soya bhurji'], {
    main: 'tofu', a: ['https://www.spiceupthecurry.com/tofu-bhurji-recipe/', { fat: 13.6, cumin: 1.05, onion: 40, spring_onion: 25, green_chilli: 4, ginger: 2, garlic: 2.8, tomato: 100, black_pepper: 1, chilli_powder: 1.8, turmeric: 1.5, coriander_powder: 1.8, lemon_juice: 5, coriander_leaves: 1, bell_pepper: 54, salt: null, tofu: 175 }], b: ['https://www.jcookingodyssey.com/tofu-bhurji/', { fat: 27.2, cumin: 2.1, onion: 80, ginger: 7.5, garlic: 7.5, green_chilli: 9.4, tomato: 45, black_pepper: 1, fennel_seed: 1, chilli_powder: 1.8, turmeric: 3, coriander_powder: 1.8, lemon_juice: 15, bell_pepper: 75, salt: null, tofu: 400 }],
    fat: oil(2), loss: 18, how: 'About 18% cooks off (assumed).', serve: [['katori', { g: 180 }, '1 katori', 'Assumed']],
  }),
  pair('Poha cutlet', G, ['poha cutlet', 'poha cutlets', 'poha tikki', 'aval cutlet', 'poha patties', 'chivda cutlet', 'पोहा कटलेट', 'પૌંઆ કટલેસ'], {
    main: 'poha', a: ['https://www.vegrecipesofindia.com/poha-cutlet-recipe-poha-recipes/', { poha: 85, potato: 165, carrot: 50, onion: 70, coriander_leaves: 1, ginger: 1.25, garlic: 1.25, turmeric: 0.75, chilli_powder: 0.45, sesame: 3, sugar: 0.4, salt: null, water: 60, green_beans: 20 }], b: ['https://theyummydelights.com/crispy-poha-cutlet-recipe/', { poha: 90, potato: 150, onion: 70, ginger: 2.5, garlic: 2.5, chilli_powder: 0.9, turmeric: 0.75, coriander_powder: 1.8, coriander_leaves: 0.3, bread_crumbs_dry: 27, cornstarch: 24, salt: null, water: 60 }],
    fat: friedRange(8, 13, 18), moisture: 47, how: 'Assumed 47% water, a little drier than veg cutlet.', refined: true, serve: [['cutlet', 1 / 15, '1 cutlet'], ['plate', { g: 130 }, '1 plate', 'Assumed']], note: 'Fat as veg cutlet: 8% shallow-fried to 18% deep-fried.',
  }),
  pair('Paneer burger', G, ['paneer burger', 'crispy paneer burger', 'paneer patty burger', 'paneer tikka burger', 'masala paneer burger', 'पनीर बर्गर', 'પનીર બર્ગર'], {
    main: 'pav', a: ['https://hebbarskitchen.com/tawa-masala-paneer-burger-recipe/', { fat: 27, garlic: 6, onion: 110, bell_pepper: 59.5, tomato: 200, turmeric: 1.5, chilli_powder: 1.8, salt: 3, tomato_ketchup: 34, paneer: 140, coriander_leaves: 2.3, pav: 240, butter_salted: 9 }], b: ['https://sinfullyspicy.com/crispy-pakora-crusted-paneer-burger-air-fryer/', { pav: 240, besan: 60, rice_flour: 20, chilli_powder: 2.7, paneer: 375, bread_crumbs_dry: 36, cheese_processed: 10, butter_salted: 28, mayonnaise: 45, red_chilli_sauce: 15, tomato: 100, onion: 40, coriander_leaves: 40, salt: 6, fat: 15 }],
    fat: oil(1.9), loss: 10, how: 'About a tenth cooks off the filling (assumed).', refined: true, serve: [['burger', 1 / 4, '1 burger']], note: 'Buns at 60 g. A third of the second recipe’s batter and half its crumbs stay in the bowl.',
  }),
  pair('Paneer bhaji', 'Maharashtrian', ['paneer bhaji', 'paneer pav bhaji bhaji', 'paneer bhaji for pav', 'पनीर भाजी', 'પનીર ભાજી'], {
    main: 'potato', a: ['https://www.spiceupthecurry.com/paneer-pav-bhaji-recipe/', { potato: 160, cauliflower: 53.5, carrot: 64, peas: 72.5, water: 360, fat: 21.3, cumin: 2.1, garlic: 8.5, onion: 200, black_pepper: 1, tomato: 450, chilli_powder: 5.3, paneer: 122, coriander_leaves: 2.5, lemon_juice: 67, bell_pepper: 54, salt: null }], b: ['https://www.jeyashriskitchen.com/paneer-pav-bhaji-recipe/', { paneer: 140, potato: 160, carrot: 30.5, peas: 72.5, beetroot: 41, bell_pepper: 59.5, tomato: 300, onion: 330, ginger: 2.5, garlic: 2.5, fat: 46, cumin: 2.1, salt: null, water: 300 }],
    fat: oil(1.8, 'butter'), loss: 22, how: 'Mashed and cooked down: about 22% goes (assumed).', whole: true, serve: [['bowl', { g: 300 }, '1 serving of bhaji', 'Assumed']],
  }),
  pair('Jain bhaji', 'Maharashtrian', ['jain bhaji', 'raw banana bhaji', 'no onion no garlic bhaji', 'जैन भाजी', 'જૈન ભાજી'], {
    main: 'tomato', a: ['https://hebbarskitchen.com/paneer-pav-bhaji-recipe-pav-bhaji-paneer/', { raw_banana: 250, carrot: 0, cauliflower: 60, green_beans: 28, peas: 27, bell_pepper: 60, tomato: 200, water: 240, turmeric: 1, chilli_powder: 2, salt: null, fat: 33 }],
    fat: oil(1.8, 'butter'), loss: 20, how: 'About a fifth cooks off (assumed).', whole: true, serve: [['bowl', { g: 300 }, '1 serving of bhaji', 'Assumed']],
    note: 'Lower confidence: no Jain recipe with weights was found, so this is a pav bhaji with raw banana in place of the potato and no onion, carrot or garlic.',
  }),
  pair('Tawa pulao', 'Biryani and pulao', ['tawa pulao', 'tava pulao', 'tawa pulav', 'tava pulav', 'tawa rice', 'mumbai tawa pulao', 'pav bhaji pulao', 'तवा पुलाव', 'તવા પુલાવ'], {
    main: 'rice', a: ['https://www.cookwithmanali.com/tawa-pulao/', { red_chilli_dried: 9, garlic: 28.1, rice: 195, fat: 42, cumin: 2.1, onion: 110, ginger: 5, green_chilli: 4, cabbage: 60, tomato: 150, peas: 36.25, potato: 125, turmeric: 0.75, salt: null, coriander_leaves: 2, lemon_juice: 23.5, water: 350, bell_pepper: 75 }], b: ['https://maayeka.com/2012/01/tawa-pulao.html', { rice: 169, tomato: 300, carrot: 64, peas: 72.5, cauliflower: 53.5, chilli_powder: 1.5, salt: 6, lemon_juice: 30, water: 350, fat: 40.8, cumin: 1.05, bell_pepper: 75 }],
    fat: oil(1.7, 'butter'), loss: 22, how: 'Cooked rice at 2.8 times its dry weight; about a fifth, mostly from the tomatoes, cooks off on the tawa (assumed).', refined: true, serve: one(280),
  }),
  pair('Tomato soup', C, ['tomato soup', 'cream of tomato soup', 'tamatar soup', 'tamatar ka soup', 'tamatar shorba', 'tomato shorba', 'टमाटर सूप', 'ટામેટા સૂપ', 'ટોમેટો સૂપ'], {
    main: 'tomato', a: ['https://www.subbuskitchen.com/tomato-soup/', { tomato: 1000, salt: null, black_pepper: 0.57, onion: 110, garlic: 6, carrot: 61, coriander_leaves: 4, fat: 14.2, cinnamon: 1, cloves: 0.3, cream: 15, water: 240, sugar: 4 }], b: ['https://www.funfoodfrolic.com/tomato-soup-recipe/', { tomato: 500, fat: 27, ginger: 6, garlic: 8.5, onion: 80, carrot: 64, black_pepper: 2.3, water: 480, tomato_ketchup: 17, cream: 59.5, salt: null }],
    fat: oil(1.8, 'butter'), loss: 18, how: 'About 18% boils off or stays in the sieve (assumed).', whole: true, serve: [['bowl', { g: 240 }, '1 bowl', 'Assumed']], note: 'Without croutons.',
  }),
  pair('Bombay toast', G, ['bombay toast', 'french toast', 'sweet french toast', 'meetha anda bread', 'egg toast', 'sweet egg toast', 'बॉम्बे टोस्ट', 'फ्रेंच टोस्ट', 'ફ્રેન્ચ ટોસ્ટ'], {
    main: 'white_bread', a: ['https://simpleindianmeals.com/french-toast/', { egg: 200, sugar: 25.2, milk: 244, fat: 27.2, white_bread: 324, salt: null }], b: ['https://mayuris-jikoni.com/2026/03/15/french-toast/', { white_bread: 216, egg: 200, cream: 59.5, milk: 122, sugar: 12.6, cinnamon: 1.3, salt: 0.5, fat: 40 }],
    fat: oil(1.7, 'butter'), loss: 12, how: 'About an eighth cooks off (assumed).', refined: true, serve: [['slice', { g: 55 }, '1 slice', 'Assumed'], ['plate', { g: 110 }, '1 plate (2 slices)', 'Assumed']],
  }),
  pair('Soya manchurian', C, ['soya manchurian', 'soya chilli', 'chilli soya chunks', 'soya chunks manchurian', 'soya 65', 'soya chunks fry', 'soya chunks 65', 'meal maker manchurian', 'सोया मंचूरियन', 'સોયા મન્ચુરિયન'], {
    main: 'soya_chunks', a: ['https://myfoodstory.com/soya-manchurian-recipe/', { soya_chunks: 120, fat: 45, garlic: 10, ginger: 6, green_chilli: 12, onion: 110, black_pepper: 0.05, cornstarch: 24, soy_sauce: 48, red_chilli_sauce: 17, tomato_ketchup: 34, water: 420, bell_pepper: 75, salt: null }], b: ['https://www.funfoodfrolic.com/soya-manchurian-recipe/', { soya_chunks: 120, water: 420, maida: 31.25, cornstarch: 16, ginger: 8.5, garlic: 19.5, fat: 50, green_chilli: 9.4, onion: 80, bell_pepper: 184, black_pepper: 1, vinegar: 14.9, soy_sauce: 16, red_chilli_sauce: 34, tomato_ketchup: 34, spring_onion: 6, salt: null }],
    fat: oil(1.6), loss: 20, how: 'The chunks soak up about twice their weight in water and are squeezed; about a fifth cooks off (assumed).', serve: one(200), note: 'About 20 g of frying oil is assumed to stay in 120 g of dry chunks.',
  }),
  pair('Chilli potato', C, ['chilli potato', 'chili potato', 'chilly potato', 'crispy chilli potato', 'chilli potato dry', 'chilli aloo', 'aloo chilli', 'potato chilli', 'चिली पोटैटो', 'ચીલી પોટેટો'], {
    main: 'potato', a: ['https://hebbarskitchen.com/chilli-potato-recipe-aloo-chilli-recipe/', { salt: 3, potato: 250, turmeric: 0.75, chilli_powder: 1.35, maida: 15.6, cornstarch: 18.7, fat: 45, garlic: 9, ginger: 6, spring_onion: 24, onion: 55, bell_pepper: 59.5, tomato_ketchup: 34, vinegar: 29.8, soy_sauce: 20, black_pepper: 0.57, water: 90 }], b: ['https://www.vegrecipesofindia.com/chilli-potato/', { potato: 262.5, chilli_powder: 3.6, salt: null, cornstarch: 16, fat: 40, spring_onion: 42.33, garlic: 5.6, ginger: 4, green_chilli: 4.65, black_pepper: 1, soy_sauce: 10.6, red_chilli_sauce: 12, water: 70, sugar: 2.1, bell_pepper: 50, vinegar: 4 }],
    fat: oil(1.7), loss: 28, how: 'The fried potato and the sauce lose over a quarter (assumed).', serve: one(200), refined: true, note: 'About 10% of the potato’s weight in frying oil is counted, as honey chilli potato.',
  }),
  plate('Chole tikki', G, ['chole tikki', 'tikki chole', 'chhole tikki', 'aloo tikki chole', 'chole tikki chaat', 'tikki chole chaat', 'छोले टिक्की', 'છોલે ટિક્કી'], {
    parts: [['@aloo-tikki', 110], ['@chole', 120], ['yogurt', 40], ['@khajur-ambli-ni-chutney', 15], ['@pudina-chutney', 10], ['onion', 15], ['sev', 7]], label: '1 plate (2 tikki)',
    src: ['https://www.whiskaffair.com/aloo-tikki-chaat/', 'https://www.indianveggiedelight.com/aloo-tikki-chaat/'].map((url) => ({ cite: 'Aloo tikki chaat: what goes on a plate (for four)', url })), note: 'Tikki, chole and chutneys are the app’s own; the toppings follow the two recipes for one of four.',
  }),
  plate('Kachori chaat', G, ['kachori chaat', 'kachori chat', 'khasta kachori chaat', 'dahi kachori', 'pyaz kachori chaat', 'moong dal kachori chaat', 'कचौड़ी चाट', 'કચોરી ચાટ'], {
    parts: [['@khasta-kachori', 90], ['yogurt', 60], ['@khajur-ambli-ni-chutney', 30], ['@pudina-chutney', 20], ['onion', 28], ['tomato', 25], ['sev', 7]], label: '1 plate (2 small kachori)',
    src: [{ cite: 'Hebbar’s Kitchen, Kachori chaat: one serving', url: 'https://hebbarskitchen.com/khasta-kachori-chaat-moong-dal-recipe/' }, { cite: 'Archana’s Kitchen, Pyaz kachori chaat', url: 'https://www.archanaskitchen.com/recipe/pyaz-kachori-chaat-recipe' }], note: 'The kachori is the app’s own at 45 g each.',
  }),
  plate('Meetha paan', G, ['meetha paan', 'paan', 'mitha paan', 'sweet paan', 'mithu paan', 'pan masala paan', 'banarasi paan', 'calcutta meetha paan', 'magai paan', 'मीठा पान', 'पान', 'મીઠું પાન', 'પાન'], {
    parts: [['spinach', 16], ['coconut_dry', 9.3], ['@mukhwas', 12], ['candied_fruit', 25], ['@gulkand', 20]], unit: 'paan', n: 4, refined: false,
    src: [{ cite: 'Asianet Newsable, Street-style meetha paan: filling for 4 leaves', url: 'https://newsable.asianetnews.com/gallery/food-life/must-try-diy-street-style-meetha-paan-at-home-in-just-5-mins-dnm-razwei' }],
    note: 'Only one home recipe was found. The betel leaf (4 g) has no USDA row and is counted as spinach. Without tobacco or supari.',
  }),
  plate('Ice gola', G, ['ice gola', 'gola', 'baraf gola', 'baraf ka gola', 'barf ka gola', 'kala khatta gola', 'kala khatta', 'chuski', 'ice candy gola', 'kala khatta ice gola', 'बर्फ का गोला', 'काला खट्टा', 'બરફ ગોળો', 'ગોળો'], {
    parts: [['sugar', 11.5], ['tamarind', 1], ['salt', 0.3], ['jamun', 5]], unit: 'gola', water: 175, loss: 0, how: 'A cup of crushed ice and 3 tablespoons of syrup.', refined: true,
    src: [{ cite: 'Ranveer Brar, Kala khatta chuski: ¾ cup sugar to 3 cups water for the syrup, 3 tbsp syrup on 1 cup crushed ice', url: 'https://ranveerbrar.com/recipes/kala-khatta-chuski-nimbu-shikanji/' }, { cite: 'InstaCuppa, Homemade kala khatta syrup: 500 ml, 12 to 16 golas', url: 'https://instacuppastore.com/blogs/main-page/kala-khatta-recipe-homemade-syrup-5-gola-flavour-variations-2026' }],
    note: 'Lower confidence: home syrup is thin. A bottled syrup poured on at a stall can carry two to four times this sugar.',
  }),
  pair('Mirchi bajji', T, ['mirchi bajji', 'milagai bajji', 'bajji', 'chilli bajji', 'mirapakaya bajji', 'stuffed mirchi bajji', 'cut mirchi', 'मिर्ची बज्जी', 'મિર્ચી બજ્જી', 'மிளகாய் பஜ்ஜி', 'మిరపకాయ బజ్జి'], {
    main: 'besan', a: ['https://www.vegrecipesofindia.com/mirchi-bajji-recip/', { green_chilli: 200, besan: 138, rice_flour: 39.5, chilli_powder: 0.68, turmeric: 0.75, baking_soda: 0.57, water: 150, cumin: 9, salt: null, lemon_juice: 35, onion: 80, coriander_leaves: 2, bell_pepper: 200 }], b: ['https://www.cookclickndevour.com/mirchi-bajji-recipe/', { green_chilli: 40, besan: 92, rice_flour: 52.67, chilli_powder: 0.9, baking_soda: 0.57, water: 110, salt: null, bell_pepper: 250 }],
    fat: friedRange(10, 16, 22), moisture: 52, how: 'Assumed 52% water: big chillies in a thin batter.', serve: [['bajji', { g: 45 }, '1 bajji', 'Assumed'], ['plate', { g: 135 }, '1 plate (3 bajji)', 'Assumed']],
    note: 'The big mild chillies are counted as green pepper at 25 g each.',
  }),
  pair('Paneer frankie', G, ['paneer frankie', 'paneer frankie roll', 'schezwan paneer frankie', 'schezwan paneer roll', 'paneer tikka wrap', 'पनीर फ्रेंकी', 'પનીર ફ્રેન્કી'], {
    main: 'maida', a: ['https://www.cookingcarnival.com/schezwan-paneer-frankie/', { maida: 250, salt: null, yogurt: 61.25, water: 130, fat: 54.4, red_chilli_dried: 4.63, turmeric: 1.5, coriander_powder: 5, cumin: 3, paneer: 400, ginger: 3, garlic: 4.25, spring_onion: 12, tomato_ketchup: 34, red_chilli_sauce: 59.5, vinegar: 5, soy_sauce: 5.3, onion: 160, black_pepper: 1, bell_pepper: 100, cabbage: 80, butter_salted: 28 }], b: ['https://pipingpotcurry.com/paneer-frankie-roll/', { maida: 250, salt: null, fat: 68, egg: 200, cumin: 2.1, onion: 270, garlic: 6, black_pepper: 0.06, tomato_puree_canned: 62.5, tomato: 90, paneer: 255.15, turmeric: 0.75, coriander_powder: 1.8, red_chilli_dried: 1.54, coriander_leaves: 2, vinegar: 20, green_chilli: 24, water: 140 }],
    fat: oil(1.6), loss: 20, how: 'About a fifth cooks off (assumed).', refined: true, serve: [['roll', 1 / 8, '1 roll']], note: 'The second recipe’s rolls are egg-washed (4 eggs for 8).',
  }),
  plate('Cheese frankie', G, ['cheese frankie', 'veg cheese frankie', 'cheese roll frankie', 'cheese veg frankie', 'चीज़ फ्रेंकी', 'ચીઝ ફ્રેન્કી'], {
    parts: [['@veg-frankie', 180], ['cheese_processed', 28]], unit: 'roll', src: [{ cite: 'Hebbar’s Kitchen, Veg frankie roll: about 14 g of cheese a roll', url: 'https://hebbarskitchen.com/veg-frankie-roll-recipe-cheese-frankie/' }, { cite: 'Aromatic Essence, Veg frankie: 56 g of cheese a roll', url: 'https://aromaticessence.co/aloo-cheese-frankie-cheese-potato-stuffed-wraps/' }], note: 'The app’s veg frankie with 28 g of cheese.',
  }),
  pair('Fried wonton', C, ['wonton', 'wontons', 'fried wonton', 'fried wontons', 'chicken wonton', 'veg wonton', 'crispy wonton', 'वॉन्टन', 'વોન્ટન', 'wonton', 'crispy wonton'], {
    a: ['https://www.manusmenu.com/low-fodmap-pork-wontons', { chicken_mince: 400, wonton_wrappers: 410, cabbage: 120, spring_onion: 50, soy_sauce: 32, cornstarch: 8, ginger: 8, salt: 3 }],
    fat: friedRange(9, 14, 19), moisture: 40, how: 'Assumed 40% water.', refined: true, serve: [['wonton', 1 / 60, '1 wonton'], ['plate', { g: 130 }, '1 plate (8 wontons)', 'Assumed']],
    note: 'The recipe uses lean pork mince and steams or fries them; chicken mince is counted. Fat assumed as other small fried parcels.',
  }),
];
