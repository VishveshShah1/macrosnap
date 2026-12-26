// Tier 4, second 2026-12-26 round: Odia, Assamese, Naga, Manipuri, Khasi, Sikkimese and Nepali-Indian home food. Two
// home recipes averaged (two-recipes.mjs) where two were found. Pork counts as shoulder (Boston butt), lean and fat.
import { pair, plate, friedRange } from '../two-recipes.mjs';

const R = 'Odia, Assamese and Northeast', M = 'Mithai and sweets';
const oil = (heavy_factor = 2, type = 'mustard_oil') => ({ type, heavy_factor });
const bowl = (g = 205) => [['katori', { g }, '1 katori (200 ml)', 'Assumed']];
const side = (g = 130) => [['katori', { g }, '1 small katori', 'Assumed']];

export const DISHES = [
  pair('Pakhala', R, ['pakhala', 'pakhala bhata', 'pakhala bhat', 'panta bhat', 'panta bhaat', 'poita bhat', 'ponta bhaat', 'geela bhat', 'fermented rice odisha', 'dahi pakhala', 'ପଖାଳ', 'পান্তা ভাত', 'पखाल', 'पखाला भात'], {
    main: 'rice', a: ['https://www.vegrecipesofindia.com/panta-bhat/', { rice: 58, water: 340, onion: 68, green_chilli: 3, ginger: 1, salt: null, fat: 4.5 }], b: ['https://hebbarskitchen.com/fermented-rice-recipe-ganji-annam/', { rice: 370, water: 1100, milk: 244, yogurt: 30, onion: 55, green_chilli: 9, salt: null }],
    fat: oil(2), loss: 0, cold: true, how: 'Cooked rice soaked overnight in water, eaten cold with the water.', refined: true, serve: [['bowl', { g: 350 }, '1 bowl, with its water', 'Assumed']], note: 'Rice is entered at its dry weight. Mashed potato, fried fish and badi served beside it are logged on their own.',
  }),
  pair('Santula', R, ['santula', 'odia santula', 'santula bhaja', 'santula curry', 'boiled vegetable odisha', 'sijha santula', 'ସନ୍ତୁଳା', 'संतुला'], {
    main: 'potato', a: ['https://swatishomerecipes.blogspot.com/2020/02/santula.html', { potato: 125, brinjal: 200, raw_banana: 60, papaya: 150, peas: 73, pumpkin: 100, tomato: 100, green_beans: 45, turmeric: 9, cumin: 3, green_chilli: 4, garlic: 22, water: 300, salt: null, fat: 14 }],
    b: ['https://www.slurrp.com/recipes/santula-mix-vegetable-in-odiya-style-1611367922', { potato: 250, pumpkin: 116, brinjal: 200, green_beans: 100, turmeric: 1.5, water: 300, coriander_leaves: 4, salt: null, fat: 27 }],
    fat: oil(), loss: 15, how: 'About 15% boils off (assumed).', whole: true, serve: bowl(200),
  }),
  pair('Macha besara', R, ['macha besara', 'machha besara', 'macha besar', 'machha besar', 'fish besara', 'odia mustard fish', 'besara', 'maccha besara', 'ମାଛ ବେସର', 'माछ बेसर'], {
    main: 'fish_carp', a: ['https://hungrynme.blogspot.com/2018/01/machha-besarmustard-curry-fish-famous.html', { fish_carp: 907, onion: 150, tomato: 200, potato: 125, mustard_seed: 50, garlic: 9, ginger: 6, chilli_powder: 2.6, turmeric: 1.5, yogurt: 61, water: 360, salt: null, fat: 100 }],
    b: ['https://eathealthy365.com/a-complete-step-by-step-fish-besara-recipe/', { fish_carp: 500, turmeric: 3, salt: 8, mustard_seed: 19, poppy_seed: 8.8, garlic: 21, ginger: 6, green_chilli: 10, onion: 110, tomato: 200, chilli_powder: 1.8, cumin: 1.1, coriander_leaves: 2, water: 240, fat: 48 }],
    fat: oil(1.6), loss: 15, how: 'About 15% cooks off (assumed).', serve: bowl(), note: 'Of the first recipe’s 10 tablespoons of oil 100 g is counted; the rest stays in the frying pan.',
  }),
  plate('Dahibara aloodum', R, ['dahibara aloodum', 'dahi bara aloo dum', 'dahibara aludum', 'cuttack dahibara', 'dahi bara aludum', 'dahi bara', 'cuttacki dahibara aludum', 'ଦହିବରା ଆଳୁଦମ', 'दहीबरा आलूदम', 'gupchup dahibara'], {
    parts: [['@medu-vada', 105], ['yogurt', 60], ['@dum-aloo', 110], ['@ghugni', 90], ['@sev', 8], ['onion', 10]], water: 70,
    src: [{ cite: 'Cookpad, Dahibara aloodum ghuguni: urad dal 200 g, white peas 1 cup, 6 potatoes, 4 onions and 3 tomatoes', url: 'https://cookpad.com/eng/recipes/13699731' }], note: 'Three bara in thin curd water with alu dum and ghuguni. The amounts on the plate are assumed; the parts are the app’s own dishes.',
  }),
  pair('Rasabali', M, ['rasabali', 'rasaballi', 'kendrapara rasabali', 'rasabali sweet', 'baladevjew rasabali', 'ରସାବଳୀ', 'रसबली', 'रसाबली'], {
    a: ['https://cookpad.com/eng/recipes/6496927', { milk: 515, paneer: 85, sugar: 100, atta: 15, semolina: 10, cardamom: 0.5, oil_in_base_sunflower: 12 }],
    fat: null, loss: 38, how: 'The milk is boiled down to thin rabdi: over a third goes (assumed).', serve: [['katori', { g: 130 }, '2 pieces in milk', 'Assumed']], note: 'The chhena from half a litre of milk is counted as 85 g, and the frying oil the patties soak up as 12 g (assumed).',
  }),
  pair('Masor tenga', R, ['masor tenga', 'masor tenga jhol', 'machor tenga', 'maasor tenga', 'assamese fish curry', 'tenga', 'ou tenga', 'tenga anja', 'assamese sour fish curry', 'মাছৰ টেঙা', 'मासोर टेंगा'], {
    main: 'fish_carp', a: ['https://mytopcuisine.blogspot.com/2023/08/masor-tenga-recipe-authentic-assamese-fish-curry.html', { fish_carp: 500, turmeric: 3, tomato: 150, potato: 100, green_chilli: 8, coriander_leaves: 2, lemon_juice: 15, water: 700, salt: 9, fat: 40 }],
    b: ['https://www.archanaskitchen.com/assamese-machor-tenga-anja-recipe-fish-curry-with-kokum', { fish_carp: 400, turmeric: 9, tomato: 100, yam: 130, green_chilli: 12, garlic: 12, water: 800, salt: null, fat: 20 }],
    fat: oil(), loss: 15, how: 'About 15% boils off (assumed).', serve: bowl(), note: 'Five pieces of fish in the second recipe are counted as 400 g (assumed).',
  }),
  pair('Khar', R, ['khar', 'amitar khar', 'assamese khar', 'papaya khar', 'omitar khar', 'khar assamese', 'অমিতাৰ খাৰ', 'খাৰ', 'खार असमिया'], {
    main: 'papaya', a: ['https://mytopcuisine.blogspot.com/2023/08/assamese-papaya-khar-recipe.html', { papaya: 500, water: 400, baking_soda: 2, salt: null, fat: 27 }], b: ['https://www.archanaskitchen.com/recipe/assamese-amitar-khar-recipe', { fat: 36, green_chilli: 12, red_chilli_dried: 2, fennel_seed: 0.5, cumin: 0.53, onion: 0.83, mustard_seed: 0.5, fenugreek_seed: 0.93, salt: null, papaya: 500, baking_soda: 2, water: 200 }],
    fat: oil(), loss: 22, how: 'About 22% boils off (assumed).', whole: true, serve: bowl(200), note: 'USDA has only ripe papaya; green papaya has less sugar. Two grams of baking soda stand in for the banana-peel khar.',
  }),
  pair('Til pitha', M, ['til pitha', 'til pithe', 'tilor pitha', 'assamese til pitha', 'bihu pitha', 'til pitha assam', 'pitha', 'তিল পিঠা', 'तिल पीठा'], {
    main: 'rice_flour', a: ['https://beextravegant.com/til-pitha/', { rice_flour: 370, jaggery: 150, sesame: 110, cardamom: 2 }], b: ['https://hindutone.com/recipes/til-pitha-recipe/', { rice_flour: 300, sesame: 100, jaggery: 100, salt: 0.4 }],
    fat: null, moisture: 16, how: 'Assumed 16% water: roasted dry on a pan.', refined: true, serve: [['piece', { g: 40 }, '1 til pitha', 'Assumed']], note: 'Soaked, pounded bora rice is counted as rice flour.',
  }),
  pair('Pork with bamboo shoot', R, ['bamboo shoot curry', 'bamboo shoot pork', 'pork with bamboo shoot', 'pork bamboo shoot', 'naga pork curry', 'naga pork', 'baanhgajor lagot gahori', 'gahori', 'bamboo shoot', 'बांस की सब्जी', 'বাঁহগাজ গাহৰি'], {
    a: ['https://rootsandleisure.com/?p=20262', { pork_shoulder: 500, garlic: 45, red_chilli_dried: 7, bamboo_shoots: 100, water: 300, salt: null }],
    fat: null, loss: 38, how: 'Cooked until the water is gone: over a third goes (assumed).', serve: side(150), note: 'The recipe uses pork belly, which would be far fattier (about 400 kcal per 100 g); shoulder is counted, the cut most often sold. No oil: the pork gives its own.',
  }),
  pair('Smoked pork (Naga)', R, ['smoked pork', 'naga smoked pork', 'smoked pork with axone', 'axone', 'akhuni', 'akhuni pork', 'axone pork', 'smoked pork with akhuni', 'pork axone', 'smoked pork curry', 'स्मोक्ड पोर्क', 'अखुनी'], {
    main: 'pork_shoulder', a: ['https://rootsandleisure.com/?p=4963', { pork_shoulder: 700, sesame: 18, soybeans_raw: 6, garlic: 15, ginger: 15, chilli_powder: 5, water: 150, salt: null }],
    b: ['https://rootsandleisure.com/?p=16946', { pork_shoulder: 700, ginger: 20, garlic: 20, chilli_powder: 25, tomato: 100, water: 500, salt: null }],
    fat: null, loss: 45, how: 'Half a kilo of smoked pork is counted as 700 g raw; smoking and frying take off 45% in all (assumed).', serve: side(130), note: 'No oil: it fries in its own fat. Smoked belly is fattier than this.',
  }),
  pair('Jadoh', R, ['jadoh', 'ja doh', 'khasi jadoh', 'meghalaya jadoh', 'khasi pork rice', 'jadoh rice', 'जादोह'], {
    main: 'rice', a: ['https://www.onmanorama.com/food/recipe/2018/09/16/jadoh-for-true-taste-meghalaya-cuisine.html', { rice: 370, pork_shoulder: 300, onion: 150, ginger: 6, turmeric: 1.5, black_pepper: 2.3, coriander_leaves: 4, water: 960, salt: null, fat: 27 }],
    b: ['https://oteats.outlooktraveller.com/amp/story/recipe/the-khasi-people-of-meghalaya-love-their-jadoh-and-you-might-too', { rice: 370, pork_shoulder: 500, onion: 110, ginger: 10, garlic: 10, turmeric: 1.5, water: 700, salt: null, fat: 27 }],
    fat: oil(2), moisture: 58, how: 'Assumed 58% water, as meat pulao.', refined: true, serve: [['plate', { g: 280 }, '1 plate', 'Assumed']],
  }),
  pair('Eromba', R, ['eromba', 'iromba', 'manipuri eromba', 'eromba manipuri', 'yongchak eromba', 'ꯏꯔꯣꯝꯕꯥ', 'इरोम्बा', 'एरोम्बा'], {
    main: 'potato', a: ['https://www.lukthel.com/recipe/45/eromba', { potato: 600, ginger: 12, coriander_leaves: 8, onion: 70, spring_onion: 60, red_chilli_dried: 5.5, cabbage: 80, green_beans: 100, taro: 130, anchovy: 40, water: 240, salt: null }],
    b: ['https://foodiestreasure.com/2019/09/27/eromba-the-popular-manipuri-delicacy', { potato: 250, tomato: 200, green_chilli: 12, red_chilli_dried: 3.5, onion: 150, garlic: 8, coriander_leaves: 20, anchovy: 25, water: 180, salt: null }],
    fat: null, loss: 6, how: 'Boiled and mashed: about 6% goes (assumed).', whole: true, serve: side(150), note: 'Ngari (fermented fish) is counted as anchovy: about 5 g a piece (assumed).',
  }),
  pair('Singju', R, ['singju', 'manipuri singju', 'singju salad', 'thambou singju', 'manipuri salad', 'सिंजू', 'ꯁꯤꯡꯖꯨ'], {
    main: 'cabbage', a: ['https://powerhouse.com.au/stories/singju-seasonal-manipuri-salad', { cowpeas: 40, water: 55, cabbage: 150, spinach: 77, peas: 50, coriander_leaves: 10, ginger: 2, lotus_root: 100, sesame: 16, besan: 6, papad: 10, salt: null }],
    b: ['https://www.cuisineindiasociety.in/?p=320', { cabbage: 80, papaya: 110, lotus_root: 50, onion: 70, ginger: 6, coriander_leaves: 4, white_peas: 32, water: 48, besan: 6, red_chilli_dried: 1.5, sesame: 1, lemon_juice: 15, salt: null }],
    fat: null, loss: 0, cold: true, how: 'Tossed raw.', whole: true, serve: side(130), note: 'Perilla seeds are counted as sesame and rice beans as cowpeas, which USDA has.',
  }),
  pair('Galho', R, ['galho', 'naga galho', 'naga khichdi', 'galho nagaland', 'गाल्हो'], {
    main: 'rice', a: ['https://www.pavaniskitchen.com/naga-galho-recipe-khichdi-from-nagaland/', { rice: 92, spinach: 15, green_chilli: 10, tomato: 100, ginger: 0.6, garlic: 0.7, water: 600, salt: null }],
    b: ['https://www.cuisineindiasociety.in/?p=689', { rice: 185, spinach: 90, ginger: 6, green_chilli: 6, pork_shoulder: 100, water: 1100, salt: null }],
    fat: null, loss: 14, how: 'Boiled to a soft porridge: about 14% goes (assumed).', refined: true, serve: [['bowl', { g: 300 }, '1 bowl', 'Assumed']], note: 'The second recipe weighs only its rice: greens (90 g), pork (100 g) and water are assumed.',
  }),
  pair('Sel roti', R, ['sel roti', 'selroti', 'sel', 'nepali sel roti', 'sikkimese sel roti', 'सेल रोटी', 'সেল রোটি'], {
    main: 'rice_flour', a: ['https://eathealthy365.com/an-easy-sel-roti-recipe-for-a-beginner/', { rice_flour: 316, sugar: 100, ghee_in_dough: 39, cardamom: 1, salt: 0.4 }], b: ['https://www.archanaskitchen.com/recipe/sel-roti-recipe', { rice_flour: 103, sugar: 25, ghee_in_dough: 26, cardamom: 0.5 }],
    fat: friedRange(17, 20, 25), moisture: 24, how: 'Assumed 24% water, as a fried rice bread.', refined: true, serve: [['piece', { g: 45 }, '1 sel roti', 'Assumed']],
  }),
  pair('Gundruk soup', R, ['gundruk', 'gundruk ko jhol', 'gundruk soup', 'gundruk jhol', 'gundruk curry', 'sinki', 'gundruk ko achar', 'गुन्द्रुक', 'गुंद्रुक'], {
    main: 'radish_leaves', a: ['https://nepalesetaste.pages.dev/recipes/gundruk-ko-jhol/', { radish_leaves: 300, cumin: 1.1, red_chilli_dried: 2, turmeric: 0.8, onion: 70, ginger: 6, garlic: 9, green_chilli: 4, tomato: 100, potato: 250, coriander_powder: 1.8, coriander_leaves: 2, water: 690, salt: 9, fat: 41 }],
    b: ['https://www.thegundruk.com/?p=594', { radish_leaves: 300, soybeans_raw: 93, onion: 110, garlic: 9, ginger: 6, tomato: 300, cumin: 2, coriander_powder: 2, turmeric: 1.5, green_chilli: 8, water: 600, salt: 9, fat: 34 }],
    fat: oil(), loss: 12, how: 'About 12% boils off (assumed).', whole: true, serve: [['bowl', { g: 250 }, '1 bowl', 'Assumed']], note: 'Gundruk is dried fermented greens: 30 g dry is counted as 300 g of fresh radish leaves. Water in the second recipe is assumed.',
  }),
  pair('Phagshapa', R, ['phagshapa', 'phagsha pa', 'pork with radish', 'sikkimese pork', 'pork phagshapa', 'फगशापा'], {
    main: 'pork_shoulder', a: ['https://trends450.blogspot.com/2023/08/cooking-phagshapa-how-to-prepare-this.html', { pork_shoulder: 500, radish: 232, onion: 110, garlic: 8, ginger: 6, red_chilli_dried: 2.5, turmeric: 3, water: 350, salt: null, fat: 14 }],
    b: ['https://www.friedeye.com/?p=9904', { pork_shoulder: 500, radish: 300, onion: 110, ginger: 12, garlic: 25, coriander_leaves: 3, water: 350, salt: null }],
    fat: oil(2), loss: 30, how: 'About 30% cooks off (assumed).', serve: bowl(180), note: 'Traditionally made from fat strips, which would be far richer; shoulder is counted.',
  }),
];
