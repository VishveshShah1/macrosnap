// Tier 4, third pass (2026-12-26): the Indo-Chinese dishes and the rice dishes the list had missed. Two home recipes
// averaged (two-recipes.mjs). Dry noodles take up 1.26 times their weight in water (as veg hakka noodles).
import { pair, fried, friedRange, takesUp } from '../two-recipes.mjs';

const C = 'Indo-Chinese';
const B = 'Biryani and pulao';
const oil = (heavy_factor = 2) => ({ type: 'sunflower_oil', heavy_factor });
const PAKODA = { cite: 'Kumar et al. 2019, onion pakoda: 22.3–32.3% total fat' };
const NOODLE = 'The boiled noodles hold 1.26 times their dry weight in water (as veg hakka noodles); 8% more cooks off (assumed).';
const SAUCE = 'About 15% of the pan cooks off in a quick thick sauce (assumed).';
const RICE = 'Assumed 62% water, as the pulao already in the library.';
const plate = (g) => [['plate', { g }, '1 plate', 'Assumed restaurant plate']];
const COATED = 'Lower confidence: the oil taken up by the coated pieces is assumed at half of a pakoda’s.';

export const DISHES = [
  pair('Schezwan noodles', C, ['schezwan noodles', 'szechuan noodles', 'veg schezwan noodles', 'szechwan noodles', 'sichuan noodles', 'spicy noodles', 'शेजवान नूडल्स', 'સેઝવાન નૂડલ્સ'], {
    main: 'noodles_wheat',
    a: ['https://www.cookwithmanali.com/schezwan-noodles/', { fat: 13.6, garlic: 10.5, spring_onion: 37.5, onion: 110, green_chilli: 4, black_pepper: 0.05, carrot: 91.5, cabbage: 120, red_chilli_sauce: 93.5, soy_sauce: 32, salt: 3, noodles_wheat: 300, vinegar: 22 }], b: ['https://aromaticessence.co/schezwan-noodles/', { noodles_wheat: 150, ginger: 2, garlic: 2.8, black_pepper: 1, carrot: 128, cabbage: 160, spring_onion: 45, red_chilli_sauce: 42.5, fat: 31.7, bell_pepper: 165 }],
    fat: oil(), water: 378, loss: 8, how: NOODLE, refined: true, serve: plate(280),
  }),
  pair('Chilli garlic noodles', C, ['chilli garlic noodles', 'chili garlic noodles', 'garlic noodles', 'burnt garlic noodles', 'veg chilli garlic noodles', 'चिली गार्लिक नूडल्स', 'ચીલી ગાર્લિક નૂડલ્સ'], {
    main: 'noodles_wheat',
    a: ['https://www.cookwithmanali.com/chili-garlic-noodles/', { noodles_wheat: 400, fat: 31.7, garlic: 17, onion: 150, green_chilli: 8, black_pepper: 0.62, carrot: 122, soy_sauce: 64, red_chilli_sauce: 17, sugar: 4.2, salt: 1.5, vinegar: 22 }], b: ['https://hebbarskitchen.com/chilli-garlic-noodles-recipe/', { fat: 27.2, garlic: 6, red_chilli_dried: 1, spring_onion: 30, onion: 20, bell_pepper: 119, carrot: 16, red_chilli_sauce: 17, soy_sauce: 16, black_pepper: 0.57, vinegar: 14.9, sugar: 2.1, salt: 1.5, noodles_wheat: 195, chilli_powder: 0.9 }],
    fat: oil(), water: 504, loss: 8, how: NOODLE, refined: true, serve: plate(280),
    note: 'The second recipe’s 440 g of ready noodles are counted as 195 g dry.',
  }),
  pair('Triple schezwan rice', C, ['triple schezwan rice', 'triple schezwan', 'triple schezwan fried rice', 'triple szechuan rice', 'veg triple schezwan', 'triple rice', 'शेजवान ट्रिपल राइस', 'ટ્રિપલ સેઝવાન રાઈસ'], {
    a: ['https://hebbarskitchen.com/triple-schezwan-fried-rice-recipe/', { fat: 22.5, garlic: 17, spring_onion: 36, carrot: 64, cabbage: 80, bell_pepper: 148.75, red_chilli_sauce: 18, soy_sauce: 32, tomato_ketchup: 34, rice: 115, noodles_wheat: 70, cornstarch: 8, water: 480, salt: 6 }],
    fat: { type: 'sunflower_oil', g: 45, heavy_factor: 1.7 }, loss: 10, how: 'Boiled rice and noodles, crisp noodles and a schezwan gravy; the water taken up by the rice and noodles is included.', refined: true,
    serve: [['plate', 1 / 2, '1 plate', 'The recipe serves 2 to 3']],
    note: 'Two cups of cooked rice counted as 115 g dry and one cup of boiled noodles as 70 g dry. The recipe’s 23 g of oil leaves out what the crisp fried noodles take up, so 45 g is counted (assumed).',
  }),
  pair('Paneer Manchurian', C, ['paneer manchurian', 'paneer manchurian gravy', 'paneer manchurian dry', 'dry paneer manchurian', 'पनीर मंचूरियन', 'પનીર મન્ચુરિયન'], {
    main: 'paneer',
    a: ['https://www.vegrecipesofindia.com/paneer-manchurian-dry-recipe/', { paneer: 250, spring_onion: 92.33, ginger: 8, garlic: 19.3, celery: 5.26, green_chilli: 7.1, bell_pepper: 111.75, tomato_ketchup: 51, soy_sauce: 18.6, black_pepper: 1.43, chilli_powder: 0.9, water: 240, sugar: 6.3, vinegar: 7, cornstarch: 16, salt: null, fat: 45 }], b: ['https://www.spiceupthecurry.com/paneer-manchurian-recipe/', { paneer: 112.5, maida: 7.8, cornstarch: 16, black_pepper: 0.86, water: 120, fat: 30, ginger: 4, garlic: 8.5, green_chilli: 4, celery: 6.31, spring_onion: 24, chilli_powder: 0.45, soy_sauce: 16, sugar: 1.05, vinegar: 7.5, salt: null }],
    fat: oil(1.7), loss: 15, how: SAUCE, refined: true, serve: [['plate', { g: 220 }, '1 plate', 'Assumed']],
    note: 'Shallow-fried: the pan oil the recipes measure is counted, less a little left behind.',
  }),
  pair('Chicken Manchurian', C, ['chicken manchurian', 'chicken manchurian gravy', 'chicken manchurian dry', 'dry chicken manchurian', 'चिकन मंचूरियन', 'ચિકન મન્ચુરિયન'], {
    a: ['https://nishkitchen.com/chicken-manchurian-dry-recipe-video/', { chicken_breast: 1000, ginger: 5, garlic: 14, green_chilli: 8, egg: 50, chilli_powder: 1.8, black_pepper: 1.19, soy_sauce: 10.6, cornstarch: 24, maida: 15.6, fat: 95, onion: 110, tomato_paste: 16, tomato_ketchup: 51, red_chilli_sauce: 3, salt: null, water: 240 }],
    fat: oil(1.6), loss: 20, how: 'About a fifth cooks off while the chicken fries and the sauce thickens (assumed).', refined: true,
    serve: [['plate', { g: 220 }, '1 plate', 'Assumed']],
    note: COATED + ' The recipe’s own oil is 14 g for the sauce; the rest is the frying.', src: [PAKODA],
  }),
  pair('American chopsuey', C, ['american chopsuey', 'american chop suey', 'chopsuey', 'chop suey', 'chinese chopsuey', 'veg chopsuey', 'अमेरिकन चॉप्सी', 'અમેરિકન ચોપ્સી'], {
    main: 'noodles_wheat',
    a: ['https://www.vegrecipesofindia.com/veg-american-chopsuey-recipe/', { water: 300, salt: 5, cornstarch: 36, cabbage: 40, carrot: 64, bell_pepper: 49.66, spring_onion: 43, ginger: 1, garlic: 1.4, tomato_ketchup: 51, soy_sauce: 16, red_chilli_sauce: 8.5, oil_in_dough_sunflower: 13.6, sugar: 3.15, black_pepper: 0.57, noodles_wheat: 150 }], b: ['https://www.funfoodfrolic.com/sweet-and-sour-chinese-chopsuey/', { noodles_wheat: 200, water: 300, salt: 7, oil_in_dough_sunflower: 54, red_chilli_sauce: 65, soy_sauce: 16, tomato_ketchup: 68, garlic: 8.5, ginger: 6, celery: 6.31, onion: 80, bell_pepper: 129, black_pepper: 1, carrot: 64, mushroom: 35, cabbage: 40, vinegar: 29.8, cornstarch: 8, spring_onion: 25 }],
    fat: takesUp(5, 8, 12), loss: 18, how: 'Crisp fried noodles under a thick sweet and sour sauce: the noodles’ water fries off, the sauce’s stays (assumed 18% lost).', refined: true,
    serve: [['plate', { g: 300 }, '1 plate', 'Assumed']], note: 'Lower confidence: the oil the fried noodles take up is assumed at 8% of the finished plate.', src: [PAKODA],
  }),
  pair('Chilli mushroom', C, ['chilli mushroom', 'chili mushroom', 'mushroom chilli', 'mushroom manchurian', 'chilli mushroom dry', 'चिली मशरूम', 'ચીલી મશરૂમ'], {
    main: 'mushroom',
    a: ['https://www.vegrecipesofindia.com/chilli-mushroom-dry-recipe/', { mushroom: 225, spring_onion: 22.5, green_chilli: 10, bell_pepper: 37.25, garlic: 5.6, ginger: 2, soy_sauce: 16, fat: 40, cornstarch: 25.69, water: 78, sugar: 3.15, maida: 42.9, black_pepper: 0.86, salt: null }], b: ['https://www.funfoodfrolic.com/chilli-mushroom/', { mushroom: 250, cornstarch: 48, maida: 15.6, chilli_powder: 1.8, red_chilli_dried: 6, tomato_ketchup: 34, onion: 200, ginger: 12, garlic: 17, water: 120, fat: 45, bell_pepper: 184, black_pepper: 1, vinegar: 14.9, soy_sauce: 16, spring_onion: 6, salt: null }],
    fat: oil(1.7), loss: 22, how: 'Mushrooms give up water in the fryer: about 22% lost (assumed).', refined: true, serve: [['plate', { g: 200 }, '1 plate', 'Assumed']],
    note: COATED, src: [PAKODA],
  }),
  pair('Chilli baby corn', C, ['chilli baby corn', 'chili baby corn', 'baby corn chilli', 'baby corn manchurian', 'crispy baby corn', 'golden fried baby corn', 'चिली बेबी कॉर्न', 'ચીલી બેબી કોર્ન'], {
    main: 'baby_corn',
    a: ['https://www.vegrecipesofindia.com/chilli-baby-corn/', { maida: 31.2, cornstarch: 34.7, black_pepper: 1.14, salt: 1.75, water: 97.5, fat: 45, spring_onion: 68, garlic: 5.6, ginger: 4, green_chilli: 10, bell_pepper: 49.66, soy_sauce: 10.6, red_chilli_sauce: 6, sugar: 3.15, baby_corn: 200 }], b: ['https://vegecravings.com/baby-corn-manchurian-recipe/', { maida: 31.25, cornstarch: 16, ginger: 4.5, garlic: 5.3, soy_sauce: 18.65, chilli_powder: 1.8, salt: 9, water: 120, onion: 70, spring_onion: 45, vinegar: 7.45, red_chilli_sauce: 6, tomato_ketchup: 17, fat: 45, baby_corn: 200 }],
    fat: oil(1.7), loss: 20, how: 'About a fifth cooks off in the fryer and the sauce (assumed).', refined: true, serve: [['plate', { g: 200 }, '1 plate', 'Assumed']],
    note: COATED, src: [PAKODA],
  }),
  pair('Crispy corn', C, ['crispy corn', 'crispy corn kernels', 'corn pepper salt', 'fried corn', 'crispy fried corn', 'crispy chilli corn', 'american corn salt and pepper', 'क्रिस्पी कॉर्न', 'ક્રિસ્પી કોર્ન'], {
    main: 'corn',
    a: ['https://hebbarskitchen.com/crispy-corn-recipe-crispy-fried-corn/', { salt: 4, corn: 290, cornstarch: 32, rice_flour: 39.5, maida: 7.8, black_pepper: 0.57, red_chilli_dried: 0.39, cumin: 0.53, onion: 20, bell_pepper: 18.63, coriander_leaves: 2 }], b: ['https://maayeka.com/2016/07/how-to-make-crispy-corn-kernals.html', { rice_flour: 25, cornstarch: 16, chilli_powder: 1.5, coriander_leaves: 2.5, green_chilli: 3.1, soy_sauce: 5.3, vinegar: 7.5, bell_pepper: 22, corn: 145 }],
    fat: friedRange(13, 17, 23), moisture: 42, how: 'Assumed 42% water: boiled sweet corn (73%) fried in a thin dry coat.', refined: true, serve: [['plate', { g: 150 }, '1 plate', 'Assumed']],
    note: 'Lower confidence: no label or study was found, so the fat is a little over half of a pakoda’s.', src: [PAKODA],
  }),
  pair('Chinese bhel', C, ['chinese bhel', 'crispy noodles salad', 'noodle bhel', 'fried noodles bhel', 'schezwan bhel', 'चाइनीज भेल', 'ચાઈનીઝ ભેળ'], {
    main: 'noodles_wheat',
    a: ['https://hebbarskitchen.com/chinese-bhel-recipe-crispy-noodle-salad/', { salt: 3, oil_in_dough_sunflower: 18, noodles_wheat: 140, garlic: 3, ginger: 6, onion: 27.5, spring_onion: 24, carrot: 30.5, bell_pepper: 59.5, cabbage: 80, red_chilli_sauce: 34, tomato_ketchup: 34, soy_sauce: 5.3, vinegar: 14.9, black_pepper: 1.15 }], b: ['https://www.vegrecipesofindia.com/chinese-bhel-recipe/', { salt: 2, cornstarch: 12, oil_in_dough_sunflower: 9, cabbage: 40, carrot: 42.66, bell_pepper: 49.66, spring_onion: 49, red_chilli_sauce: 17, tomato_ketchup: 34, soy_sauce: 8, black_pepper: 0.57, tomato: 45, peanuts: 18, coriander_leaves: 2, lemon_juice: 1.88, noodles_wheat: 75 }],
    fat: friedRange(12, 17, 23), moisture: 47, how: 'Assumed 47% water: crisp noodles (dry) tossed with raw vegetables and sauces.', refined: true, serve: [['plate', { g: 180 }, '1 plate', 'Assumed']],
    note: 'Lower confidence: the crisp noodles are assumed at about 30% fat, as instant fried noodles and sev, and are just over half of the plate.', src: [PAKODA],
  }),
  pair('Paneer 65', C, ['paneer 65', 'paneer 65 dry', 'crispy paneer', 'पनीर 65', 'પનીર 65'], {
    main: 'paneer',
    a: ['https://www.vegrecipesofindia.com/paneer-65-recipe-paneer-recipes/', { paneer: 200, rice_flour: 29.7, besan: 5.8, cornstarch: 16, green_chilli: 13.1, garlic: 4.2, ginger: 3, paprika: 1.15, lemon_juice: 1.25, water: 60, onion: 30, red_chilli_dried: 1.5, mustard_seed: 1, sugar: 1.05, salt: 1, oil_in_dough_sunflower: 9, coriander_leaves: 1.5 }], b: ['https://sinfullyspicy.com/paneer-65-recipe-dry-version/', { cornstarch: 32, rice_flour: 79, ginger: 13.5, garlic: 28.75, chilli_powder: 6.2, cumin: 2.1, coriander_powder: 1.8, black_pepper: 0.57, yogurt: 61.25, water: 70, paneer: 226.8, oil_in_dough_sunflower: 20.4, green_chilli: 18, red_chilli_sauce: 34, tomato_ketchup: 11.4, salt: null }],
    fat: friedRange(20.5, 24, 28), moisture: 41, how: 'Assumed 41% water: paneer (54%) in a thin fried coat.', refined: true, serve: [['plate', { g: 180 }, '1 plate', 'Assumed'], ['piece', { g: 18 }, '1 piece', 'Assumed']],
    note: 'Lower confidence: the fat is assumed between paneer’s own and paneer pakora’s.', src: [PAKODA],
  }),
  pair('Gobi 65', C, ['gobi 65', 'cauliflower 65', 'gobhi 65', 'gobi 65 dry', 'गोभी 65', 'ગોબી 65'], {
    main: 'cauliflower',
    a: ['https://vegecravings.com/gobi-65-cauliflower-65-recipe/', { cauliflower: 400, maida: 15.6, cornstarch: 2.7, rice_flour: 3.3, besan: 1.9, water: 120, ginger: 7.5, garlic: 7.5, chilli_powder: 1.8, turmeric: 1.5, coriander_powder: 1.8, salt: 6 }], b: ['https://hebbarskitchen.com/gobi-65-recipe-cauliflower-65/', { cauliflower: 400, salt: 6, water: 60, yogurt: 45.94, red_chilli_dried: 3.16, turmeric: 0.75, coriander_powder: 0.9, ginger: 8.5, garlic: 8.5, lemon_juice: 5, coriander_leaves: 4, oil_in_dough_sunflower: 18, cornstarch: 32, rice_flour: 39.5, cumin: 1.05 }],
    fat: friedRange(12, 16, 22), moisture: 55, how: 'Assumed 55% water, as gobi pakora.', refined: true, serve: [['plate', { g: 150 }, '1 plate', 'Assumed']],
    note: 'Lower confidence: a thinner coat than a pakoda, so about two thirds of its fat. One cauliflower counted as 400 g of florets.', src: [PAKODA],
  }),
  pair('Schezwan chutney', C, ['schezwan chutney', 'schezwan sauce', 'szechuan sauce', 'szechuan chutney', 'schezwan dip', 'शेजवान चटनी', 'સેઝવાન ચટણી'], {
    main: 'red_chilli_dried', a: ['https://www.spiceupthecurry.com/schezwan-sauce/', { red_chilli_dried: 25, water: 60, fat: 54.5, garlic: 35, ginger: 12, celery: 6.31, onion: 40, black_pepper: 0.47, soy_sauce: 10.6, tomato_ketchup: 34, jaggery: 13, salt: 5, vinegar: 12 }], b: ['https://www.sharmispassions.com/schezwan-sauce-recipe/', { red_chilli_dried: 30, black_pepper: 2.6, fat: 82, garlic: 34, onion: 10, ginger: 2, soy_sauce: 1.33, vinegar: 5, tomato_ketchup: 34, sugar: 4.2, salt: null }],
    fat: { type: 'sesame_oil', heavy_factor: 1.5 }, loss: 20, how: 'About a fifth cooks off (assumed).',
    serve: [['tablespoon', { g: 16 }, '1 tablespoon', 'Assumed']], note: 'The recipe counts its chillies and garlic by the piece; 25 g of dry chillies and 35 g of garlic are assumed.',
  }),

  // Rice
  pair('Paneer pulao', B, ['paneer pulao', 'paneer pulav', 'paneer rice', 'paneer fried pulao', 'paneer matar pulao', 'पनीर पुलाव', 'પનીર પુલાવ'], {
    main: 'rice',
    a: ['https://www.whiskaffair.com/paneer-pulao-recipe/', { rice: 185, fat: 52.8, paneer: 200, cumin: 2.1, black_pepper: 0.18, cinnamon: 1, cardamom: 0.6, green_chilli: 10, ginger: 5, garlic: 5, onion: 160, carrot: 64, peas: 72.5, water: 480, coriander_leaves: 1, mint: 1.6, salt: null }], b: ['https://www.jeyashriskitchen.com/paneer-pulao-recipe/', { paneer: 250, fat: 24.7, rice: 277.5, water: 720, onion: 110, chilli_powder: 2.7, coriander_leaves: 4, mint: 12.5, tomato: 100, garlic: 15, ginger: 4.2, salt: null }],
    fat: { type: 'ghee', heavy_factor: 1.7 }, moisture: 57, how: 'Assumed 57% water, a little drier than veg pulao for the paneer.', refined: true, serve: plate(260),
  }),
  pair('Chicken pulao', B, ['chicken pulao', 'chicken pulav', 'murgh pulao', 'yakhni pulao', 'chicken yakhni pulao', 'yakhni pulav', 'chicken rice pulao', 'चिकन पुलाव', 'यखनी पुलाव', 'ચિકન પુલાવ'], {
    main: 'rice',
    a: ['https://pipingpotcurry.com/chicken-pulao/', { chicken: 453.6, rice: 185, fat: 40, onion: 170, ginger: 3, garlic: 4.25, green_chilli: 6, tomato: 100, mint: 3.2, salt: 6, yogurt: 30.63, water: 300, cinnamon: 2, cardamom: 1, cumin: 1.05, black_pepper: 1.15, cloves: 0.4, lemon_juice: 15, coriander_leaves: 2 }], b: ['https://www.funfoodfrolic.com/chicken-pulao-recipe/', { chicken: 250, cardamom: 0.2, cloves: 0.4, ginger: 6, garlic: 8.5, green_chilli: 16, water: 330, yogurt: 61.25, salt: 6, coriander_powder: 5, chilli_powder: 5.3, rice: 185, fat: 54.5, cinnamon: 2, onion: 160, coriander_leaves: 2, mint: 3.2 }],
    fat: { type: 'ghee', heavy_factor: 1.7 }, moisture: 63, how: RICE, refined: true, serve: plate(300),
  }),
  pair('Mutton pulao', B, ['mutton pulao', 'mutton yakhni pulao', 'gosht pulao', 'mutton pulav', 'lamb pulao', 'मटन पुलाव', 'મટન પુલાવ'], {
    a: ['https://pipingpotcurry.com/mutton-yakhni-pulao/', { rice: 277.5, goat: 453.6, water: 960, onion: 320, garlic: 25.5, ginger: 10, cumin: 3.15, fennel_seed: 2.9, coriander_powder: 2.5, black_pepper: 2.87, cinnamon: 2, cardamom: 1.6, cloves: 0.8, salt: 9, fat: 40.8, green_chilli: 4, yogurt: 45.94, lemon_juice: 23.5 }],
    fat: { type: 'sunflower_oil', heavy_factor: 1.7 }, moisture: 62, how: RICE, refined: true, serve: plate(300),
  }),
  pair('Ghee rice', 'South Indian rice', ['ghee rice', 'neychoru', 'nei choru', 'nei sadam', 'neyi chor', 'ghee bhat', 'thuppada anna', 'घी राइस', 'നെയ്ച്ചോർ', 'நெய் சோறு', 'ઘી ભાત'], {
    main: 'rice',
    a: ['https://simpleindianmeals.com/ghee-rice/', { rice: 185, fat: 51.2, cashews: 34.25, raisins: 18, onion: 320, green_chilli: 6, cinnamon: 1, cloves: 0.2, cardamom: 0.7, salt: 6, sugar: 4.2, fennel_seed: 2, coriander_leaves: 4 }], b: ['https://www.indianveggiedelight.com/instant-pot-ghee-rice/', { fat: 32, cashews: 21.6, raisins: 6.25, onion: 140, green_chilli: 10, ginger: 3, rice: 185, water: 360, cinnamon: 4, cloves: 0.3, cardamom: 0.4, salt: null }],
    fat: { type: 'ghee', heavy_factor: 1.5 }, moisture: 57, how: 'Assumed 57% water: boiled rice (68%) with ghee, cashews and fried onion.', refined: true, serve: [['katori', { g: 160 }, '1 katori (200 ml)', 'Assumed as jeera rice'], ['plate', { g: 250 }, '1 plate', 'Assumed']],
  }),
  pair('Pudina rice', B, ['pudina rice', 'pudina pulao', 'mint rice', 'mint pulao', 'pudhina sadam', 'pudina pulav', 'पुदीना पुलाव', 'புதினா சாதம்', 'ફુદીના પુલાવ'], {
    main: 'rice', a: ['https://www.funfoodfrolic.com/pudina-pulao-recipe/', { rice: 185, fat: 12.8, cardamom: 0.8, cloves: 0.4, cinnamon: 0.5, cumin: 2.1, cashews: 17.2, onion: 110, carrot: 61, peas: 48.33, yogurt: 81.67, chilli_powder: 1.8, water: 240, salt: 6, mint: 40, coriander_leaves: 9, green_chilli: 8, garlic: 18, ginger: 6, coconut_fresh: 10 }], b: ['https://www.indianveggiedelight.com/instant-pot-mint-rice/', { rice: 185, onion: 110, green_beans: 100, peas: 72.5, cumin: 2.1, turmeric: 1.5, cloves: 0.2, cinnamon: 1, cardamom: 0.4, fat: 27.2, water: 390, mint: 25, coriander_leaves: 8, green_chilli: 12, garlic: 6, ginger: 6, salt: null }],
    fat: oil(1.8), moisture: 62, how: RICE, refined: true, serve: plate(240),
  }),
  pair('Corn pulao', B, ['corn pulao', 'corn rice', 'sweet corn pulao', 'corn pulav', 'corn peas pulao', 'कॉर्न पुलाव', 'કોર્ન પુલાવ', 'મકાઈ પુલાવ'], {
    main: 'rice',
    a: ['https://www.spiceupthecurry.com/corn-pulao-recipe/', { rice: 185, fat: 27.2, cloves: 0.2, cinnamon: 1, cardamom: 0.4, black_pepper: 0.18, onion: 70, ginger: 4, garlic: 5.6, green_chilli: 6, corn: 145, peas: 72.5, water: 480, salt: null }], b: ['https://www.vegrecipesofindia.com/baby-corn-pulao-recipe/', { rice: 185, corn: 125, fat: 27.2, cumin: 1.05, cinnamon: 1, cardamom: 0.5, cloves: 0.25, onion: 50, turmeric: 0.75, paprika: 0.57, coriander_powder: 0.9, water: 420, coriander_leaves: 5.5, tomato: 65, green_chilli: 6, ginger: 3, garlic: 7.35, salt: null }],
    fat: oil(1.8), moisture: 63, how: RICE, refined: true, serve: plate(240),
  }),
  pair('Methi pulao', B, ['methi pulao', 'methi rice', 'methi matar pulao', 'methi pulav', 'fenugreek rice', 'methi bhaat', 'मेथी पुलाव', 'મેથી પુલાવ'], {
    main: 'rice',
    a: ['https://sinfullyspicy.com/instant-pot-methi-pulao/', { rice: 185, methi_leaves: 110, fat: 40.8, red_chilli_dried: 2.5, cloves: 0.2, cumin: 1.05, cardamom: 0.4, onion: 110, garlic: 9, potato: 125, peas: 48.33, salt: 6 }], b: ['https://maayeka.com/2012/03/tomato-methi-rice.html', { rice: 200, methi_leaves: 60, tomato: 270, green_chilli: 12, ginger: 1, fat: 40.8, cumin: 2.1, turmeric: 1.5, lemon_juice: 5, salt: 6 }],
    fat: oil(1.7), moisture: 64, how: RICE, refined: true, serve: plate(240),
  }),
  pair('Palak rice', B, ['palak rice', 'spinach rice', 'palak pulao', 'spinach pulao', 'keerai sadam', 'palak pulav', 'पालक पुलाव', 'પાલક પુલાવ'], {
    main: 'rice', a: ['https://mayuris-jikoni.com/2022/07/24/62-spinach-rice/', { rice: 171, spinach: 230, black_pepper: 1, onion: 160, garlic: 17, ginger: 2, chilli_powder: 1.8, corn: 145, fat: 13.6, cinnamon: 1, cloves: 0.4, cardamom: 0.8, salt: 6, mustard_seed: 1, cumin: 2.1, turmeric: 0.75, cashews: 34.25, bell_pepper: 55 }], b: ['https://www.spiceupthecurry.com/palak-rice-recipe/', { onion: 80, ginger: 3, garlic: 6, green_chilli: 4, spinach: 45, rice: 185, fat: 27.2, cloves: 0.2, cardamom: 0.4, cinnamon: 1, carrot: 64, peas: 72.5, water: 420, salt: null }],
    fat: oil(1.8), moisture: 67, how: 'Assumed 67% water: cooked rice with spinach purée.', refined: true, serve: plate(240),
    note: 'Three cups of cooked rice counted as 171 g dry.',
  }),
  pair('Palak khichdi', 'Biryani and pulao', ['palak khichdi', 'spinach khichdi', 'palak moong dal khichdi', 'पालक खिचड़ी', 'પાલક ખીચડી'], {
    main: 'rice', a: ['https://www.cookingcarnival.com/palak-khichdi/', { rice: 92.5, moong_raw: 51.75, chilli_powder: 1.8, ginger: 2, garlic: 2.8, onion: 80, spinach: 250, fat: 19.2, cumin: 2.1, cloves: 0.3, cinnamon: 0.5, water: 720, salt: 8 }], b: ['https://ministryofcurry.com/palak-khichdi/', { rice: 185, salt: 15, water: 960, green_chilli: 6, spinach: 453.6, garlic: 24, ginger: 3, fat: 38.4, cumin: 2.1, onion: 110, moong_dal: 104 }],
    fat: { type: 'ghee', heavy_factor: 1.8 }, loss: 18, how: 'The rice and dal take up the water; about 18% boils off (assumed).', refined: true, serve: [['katori', { g: 200 }, '1 katori (200 ml)', 'Assumed']],
  }),
  pair('Capsicum rice', 'South Indian rice', ['capsicum rice', 'capsicum pulao', 'capsicum masala rice', 'shimla mirch pulao', 'bell pepper rice', 'capsicum bath', 'शिमला मिर्च पुलाव', 'કેપ્સિકમ રાઈસ'], {
    main: 'rice',
    a: ['https://www.spiceupthecurry.com/capsicum-rice-recipe/', { rice: 185, fat: 27.2, cinnamon: 1, cloves: 0.2, black_pepper: 0.85, cardamom: 0.4, onion: 80, ginger: 2, garlic: 2.8, green_chilli: 4, lemon_juice: 2.5, water: 480, cashews: 10.4, coriander_leaves: 1, mint: 1.6, salt: null }], b: ['https://www.subbuskitchen.com/capsicum-rice/', { bell_pepper: 238, rice: 125, onion: 110, turmeric: 0.75, salt: 6, peanuts: 3.04, urad_raw: 4.3, coriander_powder: 1.8, red_chilli_dried: 2, black_pepper: 2.3, cloves: 0.2, cinnamon: 1, fat: 12.8, mustard_seed: 2, cashews: 2.85 }],
    fat: oil(1.8), moisture: 64, how: RICE, refined: true, serve: plate(240),
  }),
  pair('Coconut milk rice', 'South Indian rice', ['coconut milk rice', 'coconut milk pulao', 'thengai paal sadam', 'thengai paal biryani', 'nariyal pulao', 'தேங்காய் பால் சாதம்'], {
    main: 'rice',
    a: ['https://www.spiceupthecurry.com/coconut-milk-rice-recipe/', { rice: 92.5, cinnamon: 1, cloves: 0.2, cardamom: 0.4, cashews: 14.4, cumin: 1.05, onion: 80, ginger: 2, garlic: 2.8, green_chilli: 4, peas: 36.25, coconut_milk: 120, water: 120, lemon_juice: 1.25, salt: null }], b: ['https://www.vidhyashomecooking.com/thengai-pal-sadam-coconut-milk-rice/', { water: 480, coconut_milk: 960, mint: 0.1, fat: 27.2, fennel_seed: 5.8, cardamom: 0.4, cinnamon: 2.8, cloves: 0.2, green_chilli: 8, onion: 160, ginger: 7.5, garlic: 7.5, salt: 9, rice: 555, tomato: 100 }],
    fat: { type: 'ghee', heavy_factor: 1.7 }, moisture: 58, how: 'Assumed 58% water: rice cooked in half water, half coconut milk.', refined: true, serve: plate(240),
  }),
  pair('Raw mango rice', 'South Indian rice', ['mango rice', 'raw mango rice', 'mavinakayi chitranna', 'mangai sadam', 'mamidikaya pulihora', 'kairi bhat', 'மாங்காய் சாதம்', 'ಮಾವಿನಕಾಯಿ ಚಿತ್ರಾನ್ನ', 'कैरी भात'], {
    main: 'rice',
    a: ['https://maayeka.com/2013/06/raw-mango-rice.html', { rice: 277.5, green_chilli: 9.4, ginger: 4, fat: 54.4, peanuts: 36.5, cashews: 25.8, urad_raw: 13, mustard_seed: 4, red_chilli_dried: 4, raw_mango: 260 }], b: ['https://www.vidhyashomecooking.com/mango-rice/', { rice: 185, water: 480, salt: 10.5, turmeric: 1.5, fat: 22.6, mustard_seed: 2, chana_dal: 4.2, urad_raw: 4.3, peanuts: 27, fenugreek_seed: 7.4, coconut_fresh: 20, red_chilli_dried: 3, raw_mango: 120 }],
    fat: oil(1.7), moisture: 61, how: RICE, refined: true, serve: plate(240),
  }),
  pair('Bajra khichdi', B, ['bajra khichdi', 'bajri khichdi', 'bajri ni khichdi', 'bajre ki khichdi', 'pearl millet khichdi', 'kambu khichdi', 'बाजरा खिचड़ी', 'બાજરી ની ખીચડી'], {
    main: 'moong_raw',
    a: ['https://www.vegrecipesofindia.com/bajra-khichdi-recipe/', { fat: 27.2, cumin: 2.1, ginger: 2, green_chilli: 4, bajra_flour: 100, turmeric: 0.75, water: 960, moong_raw: 103.5, salt: 9 }], b: ['https://www.indianveggiedelight.com/bajra-khichdi-pearl-millet-khichdi/', { bajra_flour: 100, moong_raw: 103.5, peas: 100, spinach: 60, ginger: 2, fat: 13.6, water: 960, coriander_leaves: 2, cumin: 2.1, coriander_powder: 1.8, turmeric: 0.75, salt: null }],
    fat: oil(2), loss: 16, how: 'The millet and dal take up the water; about 16% boils off (assumed).', whole: true, serve: [['katori', { g: 200 }, '1 katori (200 ml)', 'Assumed']],
    note: 'Half a cup of whole bajra counted as 100 g of USDA’s bajra flour.',
  }),
  pair('Mushroom biryani', B, ['mushroom biryani', 'mushroom pulao', 'mushroom rice', 'mushroom dum biryani', 'kaalan biryani', 'मशरूम बिरयानी', 'મશરૂમ બિરયાની'], {
    main: 'rice',
    a: ['https://sinfullyspicy.com/instant-pot-mushroom-pulao/', { rice: 185, mushroom: 453.6, fat: 67.2, onion: 170, garlic: 4.25, peas: 48.33, salt: 7.5, water: 300, red_chilli_dried: 2.5, cardamom: 0.4, cloves: 0.25, black_pepper: 0.35, cumin: 1.05 }], b: ['https://www.cookwithmanali.com/mushroom-biryani/', { water: 300, fat: 27.2, cinnamon: 1, cardamom: 0.8, cloves: 0.3, black_pepper: 0.28, cumin: 2.1, onion: 110, green_chilli: 4, cashews: 21.6, ginger: 5, garlic: 5, mushroom: 255.15, coconut_milk: 120, coriander_leaves: 4, mint: 6.25, paprika: 1.15, salt: 4.5, rice: 200 }],
    fat: oil(1.7), moisture: 66, how: 'Assumed 66% water: as pulao with a large share of mushrooms.', refined: true, serve: plate(300),
  }),
  pair('Prawn biryani', B, ['prawn biryani', 'prawns biryani', 'shrimp biryani', 'prawn pulao', 'jhinga biryani', 'kolambi bhaat', 'prawns pulao', 'chemmeen biryani', 'झींगा बिरयानी', 'कोळंबी भात', 'ചെമ്മീൻ ബിരിയാണി'], {
    main: 'rice',
    a: ['https://aromaticessence.co/prawn-pulao/', { prawns: 250, salt: 9, black_pepper: 0.75, turmeric: 2.25, rice: 210, fat: 25.6, cumin: 2.1, cinnamon: 1, cardamom: 0.8, cloves: 0.2, onion: 110, ginger: 7.5, garlic: 7.5, green_chilli: 8, coriander_powder: 1.8, chilli_powder: 0.45, tomato: 120, coriander_leaves: 2.5, lemon_juice: 7.5 }], b: ['https://ministryofcurry.com/shrimp-biryani-instant-pot/', { rice: 370, water: 960, fat: 12.8, cumin: 2.1, black_pepper: 0.5, onion: 150, ginger: 3, garlic: 4.25, tomato: 100, potato: 125, turmeric: 1.5, red_chilli_dried: 0.77, salt: 12, prawns: 453.6, coriander_leaves: 8 }],
    fat: { type: 'ghee', heavy_factor: 2 }, moisture: 66, how: 'Assumed 66% water, as the pulao with lean prawns.', refined: true, serve: plate(300),
  }),
  pair('Fish biryani', B, ['fish biryani', 'machli biryani', 'meen biryani', 'fish dum biryani', 'fish pulao', 'machhi biryani', 'मछली बिरयानी', 'മീൻ ബിരിയാണി'], {
    a: ['https://ministryofcurry.com/instant-pot-fish-biryani/', { ginger: 6, garlic: 8.5, red_chilli_dried: 2.31, coriander_powder: 5, turmeric: 1.5, salt: 12, mint: 1.1, coriander_leaves: 7, lemon_juice: 30, yogurt: 180, rice: 370, onion: 260, fat: 51.25, water: 480, tomato: 200, fish_white: 620 }],
    fat: { type: 'ghee', heavy_factor: 1.7 }, moisture: 65, how: 'Assumed 65% water, as the other biryanis.', refined: true, serve: plate(300),
    note: 'Two pounds of bone-in fish counted as 620 g of flesh; its yogurt includes the marinade only.',
  }),
  pair('Paneer biryani', B, ['paneer biryani', 'paneer dum biryani', 'paneer tikka biryani', 'पनीर बिरयानी', 'પનીર બિરયાની'], {
    main: 'rice',
    a: ['https://simpleindianmeals.com/paneer-biryani/', { rice: 370, water: 720, paneer: 200, salt: 9, turmeric: 3, chilli_powder: 3.6, fat: 80, cloves: 0.2, black_pepper: 1, cinnamon: 1, cardamom: 0.9, onion: 400, garlic: 12, ginger: 2, green_chilli: 8, tomato: 180, corn: 217.5, coriander_powder: 1.8, yogurt: 61.25, mint: 6.25, bell_pepper: 166 }], b: ['https://www.vidhyashomecooking.com/paneer-biryani/', { cinnamon: 2.5, red_chilli_dried: 3, tomato: 100, garlic: 6, ginger: 3, fat: 21.8, cloves: 0.2, onion: 110, mint: 12.5, coriander_powder: 1.8, salt: 9, coriander_leaves: 0.25, rice: 277.5, water: 420, paneer: 226.8 }],
    fat: { type: 'ghee', heavy_factor: 1.6 }, moisture: 59, how: 'Assumed 59% water, as paneer pulao with more onion and tomato.', refined: true, serve: plate(300),
  }),
  pair('Kolkata biryani', B, ['kolkata biryani', 'calcutta biryani', 'kolkata chicken biryani', 'bengali biryani', 'aloo biryani with chicken', 'কলকাতা বিরিয়ানি', 'कोलकाता बिरयानी'], {
    a: ['https://theyummydelights.com/kolkata-chicken-biryani-recipe/', { onion: 495, potato: 500, chilli_powder: 2.7, turmeric: 2.25, chicken: 700, ginger: 10, garlic: 10, yogurt: 61.25, coriander_powder: 1.8, cardamom: 4.6, mint: 6.25, rice: 700, water: 1802.9, cloves: 1.9, fat: 126.2, cinnamon: 3, lemon_juice: 15, khoya_from_milk: 50, milk: 61, black_pepper: 0.6, cumin: 2.1, salt: 20 }],
    fat: { type: 'sunflower_oil', g: 125, heavy_factor: 1.5 }, moisture: 60, how: 'Assumed 60% water, as chicken biryani.', refined: true, serve: [['plate', { g: 400 }, '1 plate', 'Assumed: rice, a piece of chicken and a potato']],
    note: 'The recipe deep-fries its onions and potatoes; about 14 g more oil is counted for that (assumed).',
  }),
  pair('Soya biryani', B, ['soya biryani', 'soya chunks biryani', 'soya pulao', 'soya chunks pulao', 'meal maker biryani', 'soyabean biryani', 'nutri biryani', 'सोया बिरयानी', 'સોયા બિરયાની'], {
    main: 'rice',
    a: ['https://www.vegrecipesofindia.com/soya-biryani/', { soya_chunks: 50, water: 2145, salt: 6.4, rice: 250, cinnamon: 2.5, cloves: 0.6, cardamom: 1.4, fat: 40.8, cumin: 2.1, onion: 175, ginger: 7.5, garlic: 7.5, turmeric: 1.5, chilli_powder: 1.8, coriander_powder: 1.8, nutmeg: 1, tomato_puree_canned: 62.5, mint: 6.4, coriander_leaves: 4, peas: 72.5, coconut_milk: 240 }], b: ['https://www.sharmispassions.com/soya-chunks-biryani-recipe-lunch-box-recipes/', { rice: 231.25, soya_chunks: 45, onion: 110, ginger: 5, garlic: 5, chilli_powder: 0.9, coconut_milk: 120, water: 480, tomato: 100, coriander_leaves: 4, mint: 3.13, black_pepper: 1.15, fennel_seed: 2, fat: 15.4, cloves: 0.2, cardamom: 0.4, cinnamon: 0.25, cumin: 1.05, salt: null }],
    fat: oil(1.7), moisture: 62, how: RICE, refined: true, serve: plate(300),
  }),
];
