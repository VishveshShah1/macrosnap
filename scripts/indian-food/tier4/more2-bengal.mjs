// Tier 4, second 2026-12-26 round: Bengali dishes the list still missed. Two home recipes averaged (two-recipes.mjs)
// where two were found. Bong Eats weighs everything in grams. Bone-in chicken counts at 60% meat, mutton at 77%.
import { pair, fried, friedRange } from '../two-recipes.mjs';

const B = 'Bengali', M = 'Mithai and sweets';
const BE = (slug) => `https://www.bongeats.com/recipe/${slug}`;
const oil = (heavy_factor = 2, type = 'mustard_oil') => ({ type, heavy_factor });
const bowl = (g = 205) => [['katori', { g }, '1 katori (200 ml)', 'Assumed']];
const side = (g = 130) => [['katori', { g }, '1 small katori', 'Assumed']];

export const DISHES = [
  pair('Doi maach', B, ['doi maach', 'doi machh', 'doi mach', 'dahi machhli', 'fish in yogurt', 'bengali doi maach', 'doi bhetki', 'দই মাছ', 'दोई माछ', 'दही मछली'], {
    main: 'fish_carp', a: ['https://www.archanaskitchen.com/recipe/doi-bhetki-recipe-yogurt-fish-curry', { fish_carp: 400, onion: 110, garlic: 18, ginger: 3, cumin: 2.1, chilli_powder: 5.3, turmeric: 3, raisins: 18, yogurt: 245, sugar: 2, green_chilli: 8, water: 120, salt: null, fat: 41 }],
    b: ['https://sanjeevkapoor.com/recipe/Doi-Mach-Khazana-of-Indian-Recipes.html', { fish_carp: 600, yogurt: 245, onion: 140, green_chilli: 12, water: 60, salt: null, fat: 26 }],
    fat: oil(), loss: 15, how: 'About 15% cooks off (assumed).', serve: bowl(), note: 'Fish weighed without the bones it is served with would be a little less.',
  }),
  pair('Macher kalia', B, ['macher kalia', 'machher kalia', 'machher kaliya', 'katla kalia', 'rui macher kalia', 'fish kalia', 'katla machher kalia', 'মাছের কালিয়া', 'কাতলা কালিয়া', 'माछेर कालिया'], {
    a: [BE('katla-kalia'), { fish_carp: 600, salt: 22, turmeric: 9, onion: 250, ginger: 20, tomato: 30, yogurt: 50, chilli_powder: 8, cumin: 6, raisins: 30, sugar: 35, water: 500, fat: 90 }],
    fat: oil(1.6), loss: 18, how: 'About 18% cooks off (assumed).', serve: bowl(), note: 'Of the recipe’s 35 g of salt 22 g is counted: the fish’s salt mostly stays in the frying oil.',
  }),
  pair('Kabiraji cutlet', B, ['kabiraji', 'kabiraji cutlet', 'fish kabiraji', 'chicken kabiraji', 'kobiraji', 'kobiraji cutlet', 'coverage cutlet', 'mutton kabiraji', 'কবিরাজি', 'ফিশ কবিরাজি', 'कबिराजी'], {
    main: ['fish_white', 'chicken_breast'], a: [BE('fish-kabiraji'), { fish_white: 225, onion: 12, green_chilli: 15, garlic: 2, ginger: 2, coriander_leaves: 8, maida: 16, cornstarch: 8, bread_crumbs_dry: 36, egg: 245, salt: 5 }],
    b: ['https://www.recipesaresimple.com/recipe/bengali-chicken-cutlets-kabiraji/', { chicken_breast: 300, garlic: 25, ginger: 12, green_chilli: 8, onion: 110, salt: 3, black_pepper: 1.2, sugar: 4.2, bread_crumbs_dry: 81, egg: 200, cornstarch: 16 }],
    fat: friedRange(13, 18, 24), moisture: 46, how: 'Assumed 46% water, as an egg-coated cutlet.', serve: [['cutlet', { g: 165 }, '1 cutlet', 'Assumed']], note: 'The lacy egg coat holds a lot of oil. One recipe is fish, one chicken.',
  }),
  pair('Bengali fish fry', B, ['bengali fish fry', 'kolkata fish fry', 'bhetki fry', 'bhetki fish fry', 'fish fry bengali', 'fish fry kolkata', 'ফিশ ফ্রাই'], {
    a: [BE('fish-fry'), { fish_white: 1500, onion: 80, coriander_leaves: 20, green_chilli: 50, garlic: 10, ginger: 10, salt: 25, sugar: 5, black_pepper: 4, egg: 250, maida: 50, bread_crumbs_dry: 300 }],
    fat: friedRange(8, 12, 16), moisture: 54, how: 'Assumed 54% water, as crumbed fish.', serve: [['piece', { g: 100 }, '1 fish fry', 'Assumed']], note: 'The crumbs are not weighed in the recipe: 15 g a piece is assumed, and three of the six eggs for dipping are counted.',
  }),
  pair('Jhinge posto', B, ['jhinge posto', 'jhinga posto', 'jhinge aloo posto', 'ridge gourd posto', 'posto jhinge', 'turai posto', 'jhinge posto bengali', 'ঝিঙে পোস্ত', 'झिंगे पोस्तो'], {
    main: 'ridge_gourd', a: ['https://aahaaramonline.com/jhinge-posto-ridgegourd-in-poppy-seed-paste-bengali-recipe/', { ridge_gourd: 500, poppy_seed: 35, green_chilli: 16, turmeric: 0.8, cumin: 2.1, water: 240, salt: null, fat: 27 }],
    b: ['https://sanjeevkapoor.com/recipe/Jhinge-Posto-Sanjeev-Kapoor-Kitchen-FoodFood.html', { ridge_gourd: 400, poppy_seed: 18, onion: 220, turmeric: 1.5, green_chilli: 12, salt: null, fat: 36 }],
    fat: oil(), loss: 28, how: 'Cooked until nearly dry: about 28% goes (assumed).', whole: true, serve: side(150),
  }),
  pair('Mochar ghonto', B, ['mochar ghonto', 'mocha ghonto', 'mochar ghanto', 'banana blossom curry', 'banana flower curry', 'mocha', 'vazhaipoo curry', 'মোচার ঘণ্ট', 'मोचार घंटो'], {
    a: [BE('mochar-ghonto'), { banana_blossom: 325, potato: 100, coconut_fresh: 20, green_chilli: 16, ginger: 20, turmeric: 3, cumin: 3, sugar: 18, salt: 8, water: 120, fat: 33 }],
    fat: oil(1.8), loss: 25, how: 'Cooked dry: about a quarter goes (assumed).', whole: true, serve: side(130), note: 'Of the 20 g of salt 8 g is counted, since the blossom is boiled in salted water that is thrown out.',
  }),
  pair('Echorer dalna', B, ['echorer dalna', 'echor dalna', 'echorer torkari', 'enchorer dalna', 'enchorer torkari', 'echor', 'gach patha', 'bengali kathal curry', 'raw jackfruit curry bengali', 'এঁচোড়ের ডালনা', 'एंचोड़ डालना'], {
    main: 'jackfruit', a: [BE('echorer-dalna'), { jackfruit: 800, potato: 400, tomato: 65, green_chilli: 12, chilli_powder: 3, cumin: 12, coriander_powder: 3, turmeric: 5, ginger: 25, salt: 18, sugar: 25, water: 500, fat: 93 }],
    b: ['https://www.archanaskitchen.com/enchorer-torkari-recipe-bengali-style-jackfruit-curry', { jackfruit: 330, potato: 125, onion: 80, garlic: 8.5, ginger: 7.5, tomato: 100, cumin: 2.1, chilli_powder: 1.8, turmeric: 1.5, green_chilli: 16, sugar: 4.2, water: 240, salt: null, fat: 31 }],
    fat: oil(1.7), loss: 24, how: 'A thick gravy: about 24% cooks off (assumed).', whole: true, serve: bowl(200), note: 'USDA has only ripe jackfruit, which is sweeter than the unripe kind cooked here. The second recipe leaves its mustard oil open: 2 tablespoons assumed.',
  }),
  pair('Dhokar dalna', B, ['dhokar dalna', 'dhoka dalna', 'dhokar dalna bengali', 'dhoka curry', 'dhokar dalna niramish', 'ধোকার ডালনা', 'धोकार डालना'], {
    main: 'chickpeas_raw', a: [BE('dhokar-dalna'), { chickpeas_raw: 200, salt: 18, sugar: 42, green_chilli: 34, coconut_fresh: 80, ginger: 70, cumin: 12, turmeric: 6.5, peanuts_roasted: 20, maida: 8, potato: 300, coriander_powder: 5, chilli_powder: 3, tomato: 50, water: 640, fat: 145 }],
    b: ['https://www.archanaskitchen.com/recipe/bengali-dhokar-dalna-recipe', { chickpeas_raw: 200, ginger: 12, cumin: 7, green_chilli: 16, potato: 250, tomato: 200, coriander_powder: 5, turmeric: 0.8, chilli_powder: 2.6, water: 600, salt: null, fat: 66 }],
    fat: oil(1.5), loss: 18, how: 'About 18% cooks off (assumed).', whole: true, serve: bowl(210), note: 'The oil the fried dhoka soak up is assumed at 30 g a batch.',
  }),
  pair('Labra', B, ['labra', 'bengali labra', 'labra torkari', 'panch mishali torkari', 'bhog labra', 'labda', 'লাবড়া', 'लाबड़ा'], {
    main: ['potato', 'pumpkin'], a: [BE('labra'), { potato: 280, sweet_potato: 240, taro: 280, brinjal: 500, raw_banana: 220, bottle_gourd: 240, cauliflower: 200, cabbage: 450, green_beans: 150, yardlong_beans: 120, pumpkin: 700, green_chilli: 24, ginger: 70, coconut_fresh: 150, turmeric: 6, salt: 28, sugar: 56, cumin: 10, water: 300, fat: 340 }],
    b: ['https://www.archanaskitchen.com/recipe/labra-recipe-bengali-mix-vegetable-sabzi', { potato: 150, pumpkin: 116, carrot: 128, cauliflower: 107, brinjal: 82, peas: 72.5, turmeric: 3, coconut_fresh: 40, sugar: 2.1, fat: 54.4, coriander_leaves: 2, salt: null, water: 120 }], fat: oil(1.4), loss: 25, how: 'About a quarter cooks off (assumed).', whole: true, serve: bowl(200), note: 'Banana stem is counted as bottle gourd. Of the first recipe’s 390 g of oil and ghee 340 g is counted.',
  }),
  pair('Chorchori', B, ['chorchori', 'charchari', 'bengali charchari', 'aloo chorchori', 'chochori', 'bengali mixed vegetable', 'sada aloo chorchori', 'চচ্চড়ি', 'चोरचोरी', 'चच्चड़ी'], {
    main: ['potato', 'cauliflower', 'green_beans', 'sweet_potato', 'peas'], a: ['https://maayeka.com/2016/10/bengali-aloo-chorchori.html', { potato: 375, green_chilli: 8, ginger: 2, cumin: 0.67, fat: 40.8, coriander_leaves: 1, salt: null }], b: ['https://www.veganricha.com/bengali-mixed-veggies-charchari-recipe/', { fat: 13.5, mustard_seed: 2, turmeric: 0.75, water: 60, cauliflower: 214, potato: 150, green_beans: 50, sweet_potato: 133, peas: 48.33, salt: null, sugar: 1.58 }],
    fat: oil(1.7), loss: 16, how: 'Dry-cooked: about 16% goes (assumed).', whole: true, serve: side(150),
  }),
  pair('Basanti pulao', B, ['basanti pulao', 'basanti polao', 'mishti pulao', 'mishti polao', 'misti pulao', 'bengali pulao', 'holud mishti pulao', 'bengali sweet pulao', 'বাসন্তী পোলাও', 'মিষ্টি পোলাও', 'बसंती पुलाव'], {
    main: 'rice', a: [BE('mishti-polao'), { rice: 500, ginger: 6, turmeric: 1.5, salt: 20, sugar: 70, cashews: 35, raisins: 35, green_chilli: 15, water: 1050, fat: 100 }], b: ['https://www.whiskaffair.com/bengali-mishti-pulao-bengali-sweet-pulao/', { rice: 185, fat: 38.4, raisins: 5.5, cashews: 17.6, cardamom: 0.5, cloves: 0.25, cinnamon: 1, water: 480, sugar: 37.8, turmeric: 0.75, salt: null }],
    fat: oil(1.5, 'ghee'), moisture: 53, how: 'Assumed 53% water, as pulao.', refined: true, serve: [['katori', { g: 160 }, '1 katori', 'Assumed'], ['plate', { g: 250 }, '1 plate', 'Assumed']],
  }),
  pair('Chicken rezala', B, ['chicken rezala', 'rezala', 'kolkata chicken rezala', 'murgh rezala', 'chicken rizala', 'চিকেন রেজালা', 'রেজালা', 'चिकन रेज़ाला'], {
    main: 'chicken', a: [BE('chicken-rezala'), { chicken: 600, onion: 130, ginger: 20, salt: 17, coriander_powder: 3, poppy_seed: 10, cashews: 5, coconut_dry: 10, garlic: 5, makhana: 5, yogurt: 150, sugar: 12, milk: 50, green_chilli: 10, water: 450, fat: 105 }],
    b: ['https://sinfullyspicy.com/chicken-rezala/', { chicken: 450, yogurt: 183.75, ginger: 14, garlic: 14, salt: 11, black_pepper: 3.9, fat: 76.8, cardamom: 2.2, coriander_powder: 5, cashews: 24, poppy_seed: 2.8, red_chilli_dried: 4, cinnamon: 2, onion: 120, green_chilli: 9.4, sugar: 6.3, nutmeg: 0.28, water: 240 }], fat: oil(1.5, 'ghee'), loss: 20, how: 'About a fifth cooks off (assumed).', serve: bowl(), note: 'Bone-in chicken counts at 60% meat. Of the first recipe’s 125 g of oil and ghee 105 g is counted.',
  }),
  pair('Mutton rezala', B, ['mutton rezala', 'kolkata mutton rezala', 'gosht rezala', 'mutton rizala', 'মাটন রেজালা', 'मटन रेज़ाला'], {
    a: ['https://www.archanaskitchen.com/recipe/mutton-rezala-recipe', { goat: 385, yogurt: 245, onion: 60, ginger: 2, garlic: 2.8, salt: null, red_chilli_dried: 4, black_pepper: 0.2, cinnamon: 1, cloves: 0.4, cardamom: 0.8, fat: 64, water: 240, cashews: 17.2, melon_seeds: 6.8, nutmeg: 2.2, sugar: 4.2 }], fat: oil(1.5, 'ghee'), loss: 22, how: 'About 22% cooks off (assumed).', serve: bowl(), note: 'Bone-in mutton counts at 77% meat.',
  }),
  pair('Chicken chaap', B, ['chicken chaap', 'kolkata chicken chaap', 'chicken chap', 'murgh chaap', 'chicken chaap kolkata', 'চিকেন চাপ', 'चिकन चाप'], {
    main: 'chicken', a: ['https://salmakhatun85.blogspot.com/2017/11/kolkata-restaurant-chicken-chaap.html', { chicken: 600, ginger: 12, garlic: 12, onion: 220, chilli_powder: 5, poppy_seed: 30, melon_seeds: 20, cashews: 80, yogurt: 200, cream: 100, khoya_from_milk: 30, sugar: 8, salt: null, fat: 90 }],
    b: ['https://www.archanaskitchen.com/recipe/kolkata-chicken-chaap-recipe-slow-cooked-marinated-chicken-legs', { chicken: 300, greek_yogurt: 240, onion: 110, ginger: 12, garlic: 15, chilli_powder: 3.5, turmeric: 3, cashews: 13, poppy_seed: 26, sugar: 0.4, salt: null, fat: 40 }],
    fat: oil(1.6, 'ghee'), loss: 28, how: 'Slow-cooked until thick: about 28% goes (assumed).', serve: [['piece', { g: 180 }, '1 piece with gravy', 'Assumed']], note: 'Bone-in chicken counts at 60% meat. Of the first recipe’s 150 ml of oil and its ghee 90 g is counted; the second leaves its ghee open (40 g assumed).',
  }),
  pair('Mutton chaap', B, ['mutton chaap', 'mutton chap', 'gosht chaap', 'kolkata mutton chaap', 'মাটন চাপ', 'मटन चाप'], {
    a: ['https://www.archanaskitchen.com/recipe/mutton-chaap-recipe', { goat: 308, onion: 330, ginger: 4, garlic: 2.8, cardamom: 0.4, cinnamon: 4, red_chilli_dried: 2.77, cloves: 0.53, turmeric: 1.5, cumin: 0.53, black_pepper: 0.2, fat: 45, yogurt: 245, salt: null, water: 200 }], fat: oil(1.6), loss: 30, how: 'Slow-cooked until thick: about 30% goes (assumed).', serve: [['katori', { g: 180 }, '1 katori', 'Assumed']], note: 'Bone-in mutton counts at 77% meat. The recipe’s 2 tablespoons of oil are raised to 45 g for the ghee it is finished in (assumed).',
  }),
  pair('Mutton chop', B, ['mutton chop', 'mangsher chop', 'mutton chop bengali', 'mutton chop kolkata', 'keema chop', 'mangsho chop', 'mutton keema chop', 'মাংসের চপ', 'मटन चॉप'], {
    a: ['https://www.peekncook.com/Show-A-Recipe/52225/mangsher-chop', { lamb_mince: 250, turmeric: 4, salt: 6, potato: 375, onion: 110, ginger: 2.5, garlic: 2.5, green_chilli: 8, cumin: 1, egg: 60, besan: 40, bread_crumbs_dry: 90 }],
    fat: friedRange(12, 16, 21), moisture: 46, how: 'Assumed 46% water, as aloo chop.', serve: [['chop', { g: 65 }, '1 chop', 'Assumed']], note: 'The crumbs that stay on are assumed at 90 g.',
  }),
  pair('Dimer devil', B, ['dimer devil', 'egg devil', 'dim er devil', 'egg devil kolkata', 'devil egg bengali', 'ডিমের ডেভিল', 'डिमेर डेविल'], {
    a: [BE('dimer-devil'), { egg: 330, lamb_mince: 200, onion: 200, ginger: 12, garlic: 6, green_chilli: 3, coriander_powder: 3, cumin: 5, turmeric: 2, chilli_powder: 3, tomato_ketchup: 10, salt: 8, sugar: 8, bread_crumbs_dry: 110, maida: 15 }],
    fat: friedRange(14, 18, 23), moisture: 46, how: 'Assumed 46% water, as a crumbed egg chop.', serve: [['devil', { g: 125 }, '1 egg devil', 'Assumed']], note: 'Coating crumbs and flour are not weighed in the recipe: 60 g and 15 g are assumed.',
  }),
  pair('Radhaballabhi', B, ['radhaballabhi', 'radhaballavi', 'radha ballabhi', 'kochuri', 'bengali kochuri', 'radhabollobi', 'রাধাবল্লভী', 'কচুরি', 'राधाबल्लभी'], {
    main: 'urad_raw', a: [BE('radhaballabhi'), { urad_raw: 200, ginger: 35, green_chilli: 10, fennel_seed: 8, sugar: 38, salt: 12, maida: 300, oil_in_dough_sunflower: 40 }],
    b: ['https://www.vegrecipesofindia.com/radhaballavi-recipe/', { maida: 125, atta: 120, ghee_in_dough: 32, salt: 9, water: 455, urad_raw: 115, fennel_seed: 2, cumin: 2.1, red_chilli_dried: 1.5, ginger: 6, sugar: 4.2 }], fat: friedRange(12, 16, 21), moisture: 28, how: 'Assumed 28% water, as stuffed puri.', refined: true, serve: [['piece', { g: 45 }, '1 radhaballabhi', 'Assumed']],
  }),
  pair('Nolen gur sandesh', M, ['nolen gur sandesh', 'nolen gurer sandesh', 'nolen gurer sondesh', 'gur sandesh', 'jaggery sandesh', 'notun gurer sandesh', 'নলেন গুড়ের সন্দেশ', 'नोलेन गुड़ संदेश'], {
    main: 'paneer', a: ['https://www.cadburydessertscorner.com/quickbites/how-to-make-nolen-gur-sandesh-at-home-in-5-easy-steps', { paneer: 170, jaggery: 65, ghee_in_dough: 4.3 }], b: ['https://www.peekncook.com/Show-A-Recipe/42104/nolen-gurer-sondesh', { paneer: 165, jaggery: 120, cardamom: 1 }],
    fat: null, moisture: 32, how: 'Assumed 32% water, as sandesh.', serve: [['piece', { g: 25 }, '1 piece', 'Assumed']], note: 'A litre of full-fat milk is counted as 170 g of chhena. The second recipe’s cup of gur is counted as 120 g, since a full 200 g would be sweeter than any sandesh sold.',
  }),
  pair('Kheer kadam', M, ['kheer kadam', 'raskadam', 'ras kadam', 'khoya kadam', 'kheer kodom', 'roshkodom', 'ক্ষীর কদম', 'রসকদম্ব', 'खीर कदम', 'रसकदम'], {
    a: ['https://nishamadhulika.com/en/1110-raskadam-recipe-kheer-kadam-recipe-khoya-kadam.html', { khoya_from_milk: 250, sugar: 160, paneer: 185, cornstarch: 5, milk_powder: 25 }],
    fat: null, moisture: 28, how: 'Assumed 28% water: rasgulla inside dry khoya.', serve: [['piece', { g: 45 }, '1 piece', 'Assumed']], note: 'The chhena made from its half litre of milk is counted as 85 g, about half of the 200 g of paneer for rolling stays on, and 60 g of the 150 g of syrup sugar stays in.',
  }),
  pair('Sitabhog', M, ['sitabhog', 'burdwan sitabhog', 'sita bhog', 'bardhaman sitabhog', 'সীতাভোগ', 'सीताभोग'], {
    main: ['paneer', 'rice_flour'], a: ['https://cadburydessertscorner.com/quickbites/mihidana-and-sitabhog-the-bengali-duo-for-a-dessert-party', { paneer: 200, rice_flour: 20, sugar: 140 }],
    b: ['https://cadburydessertscorner.com/quickbites/sitabhog-a-traditional-bengali-dessert-for-festive-gatherings', { paneer: 110, rice_flour: 158, sugar: 140 }],
    fat: friedRange(11, 13, 16, 'ghee'), moisture: 32, how: 'Assumed 32% water: fried, then soaked in syrup.', refined: true, serve: [['katori', { g: 90 }, '1 small katori', 'Assumed']], note: 'Lower confidence: of the cup of syrup sugar 140 g is assumed to stay in.',
  }),
  pair('Mihidana', M, ['mihidana', 'mihi dana', 'burdwan mihidana', 'bardhaman mihidana', 'মিহিদানা', 'मिहिदाना'], {
    a: ['https://cadburydessertscorner.com/quickbites/mihidana-and-sitabhog-the-bengali-duo-for-a-dessert-party', { besan: 92, sugar: 190, cardamom: 0.5 }],
    fat: friedRange(11, 14, 18, 'ghee'), moisture: 20, how: 'Assumed 20% water, as syrup-soaked boondi.', serve: [['katori', { g: 80 }, '1 small katori', 'Assumed']], note: 'Lower confidence: of the 300 g of sugar in the syrup 190 g is assumed to stay in.',
  }),
  pair('Joynagar moa', M, ['joynagar moa', 'joynagarer moa', 'jaynagar moa', 'jaynagarer moa', 'khoi moa', 'moa', 'jayanagar moa', 'জয়নগরের মোয়া', 'মোয়া', 'जयनगर मोआ'], {
    a: ['https://www.plattershare.com/wprm_print/26545', { puffed_rice: 100, jaggery: 100, condensed_milk: 153, pistachios: 31, raisins: 36, cashews: 34 }],
    fat: null, moisture: 14, how: 'Assumed 14% water: a soft ball.', serve: [['piece', { g: 40 }, '1 moa', 'Assumed']],
  }),
  pair('Patishapta', M, ['patishapta', 'pati shapta', 'patisapta', 'patishapta pitha', 'pati shapta pithe', 'পাটিসাপটা', 'पाटीशाप्ता'], {
    main: ['maida', 'semolina', 'rice_flour'], a: ['https://www.archanaskitchen.com/recipe/patishapta-recipe-rice-crepe', { maida: 125, semolina: 83.5, rice_flour: 79, milk: 183, cardamom: 2, coconut_fresh: 80, jaggery: 50, condensed_milk: 57.38, fat: 14, almonds: 15 }], b: ['https://www.easycookingwithmolly.com/2018/02/patishapta-recipe/', { coconut_milk: 120, water: 60, sugar: 50.4, cardamom: 1.4, pistachios: 17.96, coconut_dry: 11.6, coconut_fresh: 40, rice_flour: 93, fat: 14 }],
    fat: oil(1.8, 'ghee'), moisture: 42, how: 'Assumed 42% water, as a filled crepe.', refined: true, serve: [['piece', { g: 65 }, '1 patishapta', 'Assumed']], note: 'Fat for the pan is not weighed: 14 g is assumed.',
  }),
  pair('Puli pithe', M, ['puli pithe', 'puli pitha', 'doodh puli', 'dudh puli', 'dudh puli pitha', 'kheer puli pitha', 'pithe puli', 'দুধ পুলি', 'পুলি পিঠে', 'दूध पुली', 'pithe'], {
    main: 'rice_flour', a: [BE('doodh-puli'), { coconut_fresh: 100, jaggery: 200, rice_flour: 100, water: 150, salt: 2, milk: 500 }],
    b: ['https://www.archanaskitchen.com/kheer-puli-pitha-bengali-pitha-recipe', { milk: 1000, jaggery: 200, cardamom: 3, rice_flour: 100, water: 240, ghee_in_dough: 26, coconut_fresh: 80, cashews: 9 }],
    fat: null, loss: 25, how: 'The milk is boiled down: about a quarter goes (assumed).', refined: true, serve: [['katori', { g: 180 }, '1 katori (3 puli in milk)', 'Assumed']],
  }),
  pair('Mango chutney (Bengali)', B, ['aamer chutney', 'bengali mango chutney', 'mango chutney', 'aam ki chutney meethi', 'aamer chatni', 'aam chutney', 'kancha aamer chutney', 'aam ki launji', 'launji', 'আমের চাটনি', 'आम की लौंजी'], {
    a: ['https://ministryofcurry.com/mango-chutney/', { fat: 13.6, mustard_seed: 1, cumin: 2.05, methi_leaves: 0.31, fennel_seed: 1, salt: 6, water: 120, jaggery: 100, red_chilli_dried: 1.16, raw_mango: 400 }], fat: oil(1.8), loss: 22, how: 'Cooked until sticky: about 22% goes (assumed).', whole: true, serve: [['tablespoon', { g: 20 }, '1 tablespoon', 'Assumed'], ['katori', { g: 80 }, '1 small katori', 'Assumed']],
  }),
  pair('Aloo kabli', B, ['aloo kabli', 'alu kabli', 'kolkata aloo kabli', 'aloo kabli chaat', 'আলু কাবলি', 'आलू काबली'], {
    a: [BE('aloo-kabli'), { potato: 150, white_peas: 13, chickpeas_raw: 15, onion: 20, green_chilli: 3, coriander_leaves: 5, cucumber: 30, tomato: 30, lemon_juice: 6, tamarind: 6, cumin: 2, sev: 10, salt: 5, water: 55 }],
    fat: null, loss: 0, cold: true, how: 'Tossed cold.', whole: true, serve: [['plate', { g: 175 }, '1 plate', 'Assumed']], note: 'Boiled peas and sprouted gram are entered at their dry weight.',
  }),
  pair('Lau chingri', B, ['lau chingri', 'lau chingri ghonto', 'bottle gourd with prawns', 'lauki prawn', 'lau chingrir ghonto', 'লাউ চিংড়ি', 'लाउ चिंगड़ी'], {
    a: [BE('lau-chingri'), { bottle_gourd: 1000, prawns: 100, cumin: 2, turmeric: 1.5, ginger: 6, green_chilli: 16, salt: 10, sugar: 18, coriander_leaves: 6, fat: 54 }],
    fat: oil(1.7), loss: 30, how: 'The gourd gives up its water: about 30% goes (assumed).', whole: true, serve: bowl(180),
  }),
];
