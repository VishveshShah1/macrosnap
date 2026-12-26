// Tier 2, fourth pass (2026-12-26): North Indian, Bihari, Awadhi, Kashmiri and hill dishes the list still missed. Two
// home recipes averaged (two-recipes.mjs). Bone-in mutton as bought counts at 77% meat, ribs at 55%.
import { pair, plate, fried, friedRange, takesUp, off } from '../two-recipes.mjs';

const G = 'Sabzi with gravy', DRYS = 'Sabzi, dry', DAL = 'Dal, kadhi and pulses', BR = 'Breads', R = 'Rice';
const SN = 'Breakfast, chaat and snacks', SW = 'Sweets', RA = 'Raita, chokha and chutneys', M = 'Eggs, chicken and mutton';
const oil = (heavy_factor = 2, type = 'sunflower_oil') => ({ type, heavy_factor });
const bowl = (g = 210) => [['katori', { g }, '1 katori (200 ml)', 'Assumed']];
const GRAVY = 'About 18% of the pot cooks off (assumed).';
const ROAST = 'Roasted meat loses about a quarter of its weight (assumed, as chicken tikka).';

export const DISHES = [
  // Raita, dals and sabzi
  pair('Bathua raita', RA, ['bathua raita', 'bathua ka raita', 'bathue ka raita', 'chenopodium raita', 'बथुआ रायता', 'बथुए का रायता', 'બથુઆ રાયતું'], {
    main: 'yogurt', a: ['https://vegecravings.com/bathua-raita/', { yogurt: 490, salt: 4.5, chilli_powder: 0.9, cumin: 1, bathua: 250 }], b: ['https://www.archanaskitchen.com/recipe/bathua-raita-recipe', { yogurt: 368, green_chilli: 8, ginger: 3, cumin: 1.05, black_pepper: 0.57, bathua: 60, salt: 3 }],
    fat: null, cold: true, water: 0, loss: 3, how: 'The leaves are boiled and squeezed; about 3% goes (assumed).', whole: true, serve: bowl(200),
    note: 'The second recipe’s 1½ cups of leaves are counted as 60 g.',
  }),
  pair('Dal bukhara', DAL, ['dal bukhara', 'daal bukhara', 'dal bukhara gravy', 'maa ki dal bukhara', 'दाल बुखारा', 'દાલ બુખારા'], {
    main: 'urad_dal', a: ['https://www.vegrecipesofindia.com/dal-bukhara-recipe-dal-recipes/', { urad_dal: 311, tomato: 250, ginger: 8, garlic: 5, chilli_powder: 2, cream: 113, fat: 95, salt: null, water: 1440 }],
    b: ['https://myfoodstory.com/dal-bukhara/', { urad_dal: 104, tomato_puree_canned: 250, ginger: 5, garlic: 5, chilli_powder: 2, cream: 10, fat: 16, salt: 4.5, water: 540 }],
    fat: { type: 'butter', heavy_factor: 1.5 }, loss: 20, how: 'Simmered for hours: about a fifth cooks off (assumed).', serve: [...bowl(205), ['restaurant bowl', { g: 320 }, '1 restaurant bowl', 'Assumed']],
    note: 'The first recipe has about three times the butter of the second. The dry dal is whole black urad.',
  }),
  pair('Ker sangri', DRYS, ['ker sangri', 'kair sangri', 'ker sangri ki sabzi', 'ker sangri sabzi', 'sangri ki sabzi', 'panchkuta', 'केर सांगरी', 'કેર સાંગરી'], {
    main: 'green_beans', a: ['https://www.whiskaffair.com/ker-sangri/', { green_beans: 1700, fat: 68, yogurt: 31, raisins: 36, salt: 12, coriander_powder: 5.4, chilli_powder: 3.6, turmeric: 3, cumin: 2 }],
    b: ['https://maayeka.com/2014/08/rajasthani-ker-sangri-ki-subzi.html', { green_beans: 850, fat: 54, yogurt: 46, salt: null, chilli_powder: 3.6, coriander_powder: 3, turmeric: 1.5, cumin: 2, raw_mango: 25 }],
    fat: oil(1.6, 'mustard_oil'), moisture: 62, how: 'Assumed 62% water after soaking and boiling.', whole: true, serve: [['katori', { g: 130 }, '1 katori (200 ml)', 'Assumed']],
    note: 'Lower confidence: USDA has no sangri or ker, so 100 g dried is counted as 850 g of fresh green beans, the same dry weight.',
  }),
  pair('Kafuli', G, ['kafuli', 'kapuli', 'kafli', 'garhwali kafuli', 'palak kafuli', 'kapa', 'काफुली', 'કાફુલી'], {
    main: 'spinach', a: ['https://www.republicworld.com/lifestyle/foodgarhwali-cuisine-learn-how-to-make-uttaranchal-style-kafuli-recipe', { spinach: 375, methi_leaves: 100, rice: 13, yogurt: 30, green_chilli: 16, garlic: 12, ginger: 1, salt: null, fat: 27, water: 480 }],
    b: ['https://robinage.com/kafuli-spinach-curry/', { spinach: 250, onion: 70, ginger: 8, garlic: 8, tomato: 100, rice_flour: 27, chilli_powder: 2, coriander_powder: 2, turmeric: 3, salt: null, fat: 27, water: 200 }],
    fat: oil(1.7, 'mustard_oil'), loss: 18, how: GRAVY, whole: true, serve: bowl(200), note: 'A bunch of spinach is counted as 250 g and a bunch of methi as 200 g; the second recipe’s water is assumed.',
  }),
  pair('Bhatt ki churkani', DAL, ['bhatt ki churkani', 'bhatt ki churdkani', 'bhatt churkani', 'churkani', 'bhatt ki dal', 'black bhatt dal', 'kala bhatt', 'भट्ट की चुड़कानी', 'भट्ट की दाल', 'ભટ્ટ ની દાળ'], {
    main: 'soybeans_raw', a: ['https://slurrp.com/recipes/bhatt-ki-churkani-1611346789', { soybeans_raw: 185, onion: 110, ginger: 3, garlic: 3, yogurt: 245, coriander_powder: 1.8, turmeric: 1.5, chilli_powder: 1, cumin: 2, salt: null, fat: 27, water: 700 }],
    b: ['https://www.archanaskitchen.com/bhatt-ki-dal-traditional-kumaoni-black-bean-dal-recipe', { soybeans_raw: 185, onion: 110, garlic: 12, atta: 30, turmeric: 3, chilli_powder: 3.6, coriander_powder: 3.6, cumin: 2, salt: null, fat: 27, water: 900 }],
    fat: oil(1.7, 'mustard_oil'), loss: 18, how: GRAVY, whole: true, serve: bowl(200),
    note: 'Bhatt is black soybean, counted as USDA’s dry soybeans. The water, and part of the second recipe’s oil, are assumed.',
  }),
  pair('Chana madra', G, ['chana madra', 'channa madra', 'himachali madra', 'madra', 'himachali chana madra', 'chamba madra', 'kabuli chana madra', 'चना मद्रा', 'ચણા મદ્રા'], {
    main: 'kabuli_chana', a: ['https://archanaskitchen.com/himachali-chana-madra-recipe-chickpeas-in-yogurt-based-gravy', { kabuli_chana: 400, onion: 110, greek_yogurt: 480, rice_flour: 11, coriander_powder: 5, turmeric: 4.7, cumin: 3, green_chilli: 8, salt: null, fat: 47, water: 1000 }],
    b: ['https://blessmyfoodbypayal.com/chana-madra/', { kabuli_chana: 200, yogurt: 500, coconut_dry: 16, fennel_seed: 5.8, coriander_powder: 1.8, cumin: 1, salt: null, fat: 38, water: 400 }],
    fat: oil(1.6, 'ghee'), loss: 15, how: 'About 15% of the pot cooks off (assumed).', whole: true, serve: bowl(200), note: 'The water is assumed.',
  }),
  pair('Haak saag', G, ['haak', 'haakh', 'haak saag', 'kashmiri haak', 'kashmiri saag', 'monj haak', 'collard greens curry', 'karam saag', 'हाक', 'हाख साग', 'હાક સાગ'], {
    main: 'collards', a: ['https://blessmyfoodbypayal.com/authentic-kashmiri-haak-saag-recipe-how-to-cook-collard-greens/', { collards: 850, green_chilli: 8, salt: null, fat: 54, water: 800 }],
    b: ['https://oteats.outlooktraveller.com/recipe/traditional-kashmiri-haak-saag-recipe-by-chefs-ashiq-mir-and-shafiq', { collards: 500, garlic: 3, red_chilli_dried: 4, dry_ginger: 1, fennel_seed: 2, salt: 6, fat: 60, water: 120 }],
    fat: oil(1.6, 'mustard_oil'), loss: 22, how: 'About 22% cooks off (assumed).', whole: true, serve: bowl(190),
    note: 'A kilo of leaves is counted as 850 g trimmed. Of the second recipe’s 100 g of oil, 60 g is counted as eaten: the rest stays on the water.',
  }),
  pair('Aloo ke gutke', DRYS, ['aloo ke gutke', 'aloo gutke', 'pahadi aloo', 'pahadi aloo ke gutke', 'kumaoni aloo', 'आलू के गुटके', 'આલૂ કે ગુટકે'], {
    main: 'potato', a: ['https://www.whiskaffair.com/aloo-ke-gutke-recipe/', { potato: 300, fat: 27.2, mustard_seed: 2, cumin: 2.1, red_chilli_dried: 2.39, green_chilli: 3.1, coriander_powder: 1.8, turmeric: 1.5, salt: 3, coriander_leaves: 2 }], b: ['https://www.funfoodfrolic.com/aloo-ke-gutke/', { potato: 625, fat: 54.4, mustard_seed: 6.3, cumin: 6, red_chilli_dried: 2, green_chilli: 8, turmeric: 3, chilli_powder: 1.8, coriander_powder: 1.8, coriander_leaves: 2, salt: null }],
    fat: oil(1.7, 'mustard_oil'), water: 0, loss: 10, how: 'Boiled potatoes, fried: about a tenth cooks off (assumed).', whole: true, serve: [['katori', { g: 140 }, '1 katori (200 ml)', 'Assumed']],
  }),
  pair('Gobi matar', DRYS, ['gobi matar', 'gobhi matar', 'gobhi mutter', 'gobi mutter', 'cauliflower peas', 'gobi matar ki sabzi', 'gobi matar masala', 'phool gobi matar', 'गोभी मटर', 'ફ્લાવર વટાણા નું શાક'], {
    main: 'cauliflower', a: ['https://www.vegrecipesofindia.com/gobi-matar-recipe-gobi-recipes/', { cauliflower: 475, peas: 127, onion: 120, tomato: 135, green_chilli: 4, ginger: 5, garlic: 5, coriander_powder: 1.8, turmeric: 1, mint: 2, salt: null, fat: 34, water: 60 }],
    b: ['https://www.cookwithmanali.com/gobi-matar-masala/', { cauliflower: 450, peas: 48, onion: 70, tomato: 200, ginger: 2.5, garlic: 2.5, tomato_ketchup: 17, sugar: 4, coriander_powder: 1.8, cumin: 1, salt: null, fat: 18, water: 120 }],
    fat: oil(), loss: 20, how: 'About a fifth cooks off (assumed).', whole: true, serve: [['katori', { g: 150 }, '1 katori (200 ml)', 'Assumed']],
  }),
  pair('Arbi masala', G, ['arbi masala', 'dum arbi', 'arbi curry', 'arbi gravy', 'dahi arbi', 'dahi wali arbi', 'arbi ka salan', 'taro curry', 'colocasia curry', 'अरबी मसाला', 'दम अरबी', 'અળવી મસાલા'], {
    main: 'taro', a: ['https://maayeka.com/wprm_print/25502', { taro: 720, tomato: 250, green_chilli: 8, ginger: 3, yogurt: 306, besan: 9, chilli_powder: 3.6, coriander_powder: 3.6, turmeric: 1.5, cumin: 1, salt: null, fat: 80, water: 240 }],
    b: ['https://sanjeevkapoor.com/recipe/Arbi-Masala.html', { taro: 500, tomato: 180, onion: 220, ginger: 15, garlic: 15, green_chilli: 14, yogurt: 490, coriander_powder: 10, cumin: 14, turmeric: 3, salt: null, fat: 81, water: 100 }],
    fat: oil(1.5, 'mustard_oil'), loss: 18, how: GRAVY, whole: true, serve: bowl(205),
    note: 'About 25 g of frying oil is counted on the arbi in the first recipe; 800 g is counted as 720 g peeled. The water is assumed.',
  }),

  // Breads and rice
  pair('Siddu', BR, ['siddu', 'sidu', 'himachali siddu', 'steamed siddu', 'siddu bread', 'सिड्डू', 'સિડ્ડુ'], {
    main: 'atta', a: ['https://foodomania.com/himachali-siddu-recipe/', { atta: 240, urad_raw: 52, onion: 70, green_chilli: 12, ginger: 6, sugar: 4, yeast_active_dry: 4, turmeric: 3, coriander_powder: 1.8, cumin: 2, salt: 9, fat: 18 }],
    b: ['https://oteats.outlooktraveller.com/recipe/prepare-these-fluffy-himachali-steamed-white-buns-called-siddu', { atta: 240, urad_raw: 90, paneer: 122, methi_leaves: 30, ginger: 6, sugar: 4, yeast_active_dry: 4, salt: null, coriander_leaves: 2 }],
    fat: oil(1.5, 'ghee'), moisture: 46, how: 'Assumed 46% water, as a steamed stuffed bun.', whole: true, serve: [['siddu', { g: 110 }, '1 siddu', 'Assumed'], ['serving', { g: 220 }, '2 siddu', 'Assumed']],
    note: 'Lower confidence: a cup of soaked urad is counted as 90 g dry. Ghee poured on top is extra.',
  }),
  pair('Babru', BR, ['babru', 'himachali babru', 'babroo', 'urad dal babru', 'himachali kachori', 'बबरू', 'બબરુ'], {
    main: 'atta', a: ['https://blessmyfoodbypayal.com/babru/', { atta: 240, maida: 62, urad_raw: 100, salt: null, baking_powder: 1 }],
    b: ['https://archanaskitchen.com/babru-recipe-himachali-black-gram-stuffed-bread', { atta: 240, urad_raw: 200, salt: null }],
    fat: friedRange(13, 17, 22), moisture: 30, how: 'Assumed 30% water, as bedmi poori.', whole: true, serve: [['babru', { g: 60 }, '1 babru', 'Assumed']],
    note: 'The frying oil is bedmi poori’s.',
  }),
  pair('Bafla', BR, ['bafla', 'bafla bati', 'baafla', 'masala bafla', 'बाफला', 'બાફલા'], {
    main: 'atta', a: ['https://hebbarskitchen.com/dal-bafla-recipe-bafla-bati/', { atta: 210, semolina: 42, salt: 3, fat: 51 }],
    b: ['https://www.mygingergarlickitchen.com/how-to-make-dal-bafla-bafla-bati-in-oven-and-pan-video-recipe/', { atta: 120, semolina: 42, salt: null, fat: 27 }],
    fat: oil(1.8, 'ghee'), moisture: 36, how: 'Assumed 36% water: boiled, then baked or roasted.', whole: true, serve: [['bafla', { g: 60 }, '1 bafla', 'Assumed']],
    note: 'About a tablespoon of roasting ghee is counted in the first recipe. Dipped in ghee: use the heavy level.',
  }),
  pair('Awadhi biryani', R, ['awadhi biryani', 'lucknowi biryani', 'lucknow biryani', 'awadhi mutton biryani', 'lucknowi mutton biryani', 'dum pukht biryani', 'अवधी बिरयानी', 'लखनवी बिरयानी', 'લખનવી બિરયાની'], {
    main: 'rice', a: ['https://sanjeevkapoor.com/Recipe/Awadhi-Biryani---SK-Khazana.html', { goat: 1155, rice: 1000, onion: 300, yogurt: 245, cashews: 24, almonds: 21, cream: 60, ginger: 22, garlic: 15, chilli_powder: 10, salt: null, fat: 90 }],
    b: ['https://gulfnews.com/food/cooking-cuisines/mutton-lucknowi-biryani-1.1610887671408', { goat: 385, rice: 500, onion: 520, yogurt: 368, milk: 60, cream: 60, ginger: 22, garlic: 22, chilli_powder: 2, coriander_powder: 2, salt: null, fat: 84 }],
    fat: { type: 'ghee', heavy_factor: 1.6 }, moisture: 60, how: 'Assumed 60% water, as chicken biryani.', refined: true, serve: [['plate', { g: 380 }, '1 plate', 'Assumed'], ['katori', { g: 130 }, '1 katori (200 ml)', 'Assumed']],
    note: 'About 30 g of oil in the first recipe and 20 g in the second is counted for the fried onions (assumed).',
  }),
  pair('Khichda', R, ['khichda', 'khichra', 'mutton khichda', 'bohri khichda', 'muharram khichda', 'gosht khichda', 'खिचड़ा', 'ખીચડો મટન'], {
    main: 'goat', a: ['https://www.awesomecuisine.com/recipes/6229/khichra/', { goat: 500, fada_cracked_wheat: 160, rice: 93, masoor_dal: 48, tuvar_dal: 51, chana_dal: 50, moong_dal: 52, onion: 220, garlic: 10, ginger: 5, lime_juice: 60, coriander_leaves: 40, salt: null, fat: 100 }],
    b: ['https://www.archanaskitchen.com/recipe/bohri-khichda-recipe-mutton-khichda-recipe', { goat: 154, fada_cracked_wheat: 53, rice: 46, chana_dal: 50, masoor_dal: 48, tuvar_dal: 51, moong_dal: 52, onion: 330, garlic: 12, ginger: 6, cumin: 4, salt: null, fat: 24 }],
    fat: oil(1.5, 'ghee'), moisture: 72, how: 'Assumed 72% water, close to haleem.', whole: true, serve: bowl(210), note: 'About 15 g of oil for the fried onions is counted in the second recipe (assumed).',
  }),

  // Snacks and chaat
  pair('Dal pitha', SN, ['dal pitha', 'dal pittha', 'pittha', 'bihari pitha', 'dal peetha', 'dal fara', 'fara', 'gojha', 'दाल पीठा', 'फरा', 'દાળ પીઠા'], {
    main: 'chana_dal', a: ['https://jhajistore.com/blogs/bhansa-ghar-traditional-east-indian-recipes/bihari-dal-pitha-recipe', { chana_dal: 200, rice_flour: 158, maida: 31, green_chilli: 10, ginger: 6, cumin: 2, turmeric: 2, salt: null, fat: 7 }],
    b: ['https://archanaskitchen.com/bihari-dal-pitha-recipe-traditional-bihari-delicacy', { chana_dal: 150, rice: 185, green_chilli: 8, ginger: 6, garlic: 9, cumin: 1, salt: null, fat: 11 }],
    fat: oil(2, 'mustard_oil'), moisture: 58, how: 'Assumed 58% water: a boiled or steamed dumpling.', whole: true, serve: [['pitha', { g: 50 }, '1 pitha', 'Assumed'], ['plate', { g: 200 }, '4 pitha', 'Assumed']],
  }),
  pair('Dhuska', SN, ['dhuska', 'dhooska', 'jharkhand dhuska', 'rice dhuska', 'धुस्का', 'ધુસ્કા'], {
    main: 'rice', a: ['https://www.nehascookbook.com/dhuska-with-aloo-chana-sabzi-recipe-street-style-dhuska-recipe-jharkhand-special-dhuska-recipe/', { rice: 185, chickpeas_raw: 100, urad_raw: 52, green_chilli: 15, ginger: 5, cumin: 2, salt: null }],
    b: ['https://www.archanaskitchen.com/recipe/dhuska-recipe-rice-fried-bread', { rice: 200, chickpeas_raw: 100, peas: 18, green_chilli: 9, coriander_leaves: 4, salt: null }],
    fat: friedRange(11, 15, 20), moisture: 40, how: 'Assumed 40% water, as a thick fried bread.', whole: true, serve: [['dhuska', { g: 50 }, '1 dhuska', 'Assumed'], ['plate', { g: 200 }, '4 dhuska', 'Assumed']],
    note: 'The oil taken up is assumed from other fried batters.',
  }),
  pair('Matar chaat', SN, ['matar chaat', 'matra chaat', 'matra', 'matra kulcha', 'lucknow matar chaat', 'dahi matar chaat', 'white peas chaat', 'मटर चाट', 'मटरा', 'વટાણા ચાટ'], {
    main: 'white_peas', a: ['https://www.whiskaffair.com/matar-chaat/', { white_peas: 197, tamarind: 18, jaggery: 30, onion: 160, ginger: 6, green_chilli: 8, coriander_leaves: 3, chilli_powder: 1, salt: 11, water: 450 }],
    b: ['https://www.cookwithmanali.com/matar-chaat/', { white_peas: 200, tamarind: 14, jaggery: 22, onion: 110, tomato: 100, ginger: 6, green_chilli: 4, coriander_leaves: 6, salt: 6, water: 450 }],
    fat: null, loss: 8, how: 'About 8% cooks off (assumed).', whole: true, serve: [['plate', { g: 220 }, '1 plate', 'Assumed']],
    note: 'The sweet tamarind chutney is counted as tamarind and jaggery.',
  }),
  pair('Fruit chaat', SN, ['fruit chaat', 'fruit chat', 'phal chaat', 'fruit salad', 'mixed fruit', 'mix fruit chaat', 'फ्रूट चाट', 'फल चाट', 'ફ્રૂટ ચાટ', 'ફ્રૂટ સલાડ'], {
    a: ['https://www.cookwithmanali.com/fruit-chaat/', { apple_raw: 364, banana: 272, cumin: 0.53, sugar: 1.05, lemon_juice: 40, mint: 0.55, grapes: 150, salt: 3 }], b: ['https://vegecravings.com/fruit-chaat-recipe/', { apple_raw: 360, banana: 236, mint: 6.25, chilli_powder: 0.9, cumin: 1.58, lemon_juice: 5, grapes: 150, salt: 4 }],
    main: 'banana', cold: true, fat: null, water: 0, loss: 0, how: 'Eaten raw.', whole: true, serve: [['bowl', { g: 200 }, '1 bowl', 'Assumed'], ['cup', { g: 150 }, '1 cup', 'Assumed']],
    note: 'The second recipe’s pear is counted as apple. No cream, sugar syrup or custard.',
  }),
  pair('Kanji vada', SN, ['kanji vada', 'kanji bada', 'kanji ke vade', 'rajasthani kanji vada', 'कांजी वड़ा', 'કાંજી વડા'], {
    main: 'moong_raw', a: ['https://maayeka.com/2014/03/kanji-vada.html', { moong_raw: 155, urad_raw: 52, mustard_seed: 21, ginger: 2, chilli_powder: 4.5, turmeric: 1.5, salt: 17, water: 1500 }],
    b: ['https://www.whiskaffair.com/kanji-vada-recipe/', { moong_raw: 104, urad_raw: 104, mustard_seed: 15, ginger: 6, green_chilli: 8, turmeric: 6, chilli_powder: 2, salt: 27, water: 2000 }],
    fat: takesUp(1.4, 2.2, 3.4), loss: 0, how: 'Vadas soaked in the mustard water; nothing cooks off.', whole: true, serve: [['glass', { g: 250 }, '1 glass with 3 vadas', 'Assumed']],
    note: 'About 45 g of frying oil is counted as left in the whole batch after soaking (assumed).',
  }),
  pair('Dal moth', SN, ['dal moth', 'dalmoth', 'dal moth namkeen', 'agra dal moth', 'dalmoth namkeen', 'masoor dal namkeen', 'दालमोठ', 'દાલમોઠ'], {
    a: ['https://www.nehascookbook.com/dal-moth-namkeen-recipe-how-to-make-dalmoth-namkeen-market-style-dal-moth-namkeen/', { masoor_dal: 100, besan: 110, chilli_powder: 1, black_pepper: 1, salt: null }],
    fat: friedRange(29, 34, 37), moisture: 3, how: 'Assumed 3% water: a fried namkeen.', whole: true, serve: [['handful', { g: 30 }, '1 small handful', 'Assumed'], ['katori', { g: 60 }, '1 katori (200 ml)', 'Assumed']],
    note: 'Fat set from a packaged Agra dal moth.', src: [off('8903023305577', 'Surja Snacks Agra Dal Moth', '36.9 g fat')],
  }),
  pair('Garadu', SN, ['garadu', 'garadu chaat', 'fried garadu', 'indori garadu', 'garadu ki chaat', 'गराडू', 'ગરાડુ', 'fried yam'], {
    main: 'yam', a: ['https://sanjeevkapoor.com/Recipe/Fried-Garadu-Indori-Style-Chaat.html', { yam: 640, lemon_juice: 30, coriander_leaves: 2, salt: null }],
    b: ['https://slurrp.com/recipes/indore-special-garadu-chaat-1611354925', { yam: 500, lemon_juice: 15, salt: null }],
    fat: friedRange(6, 9, 13), moisture: 50, how: 'Assumed 50% water, as thick fried potato.', whole: true, serve: [['plate', { g: 150 }, '1 plate', 'Assumed']],
    note: 'The first recipe’s 750 g of yam is counted as 640 g peeled; the oil taken up is assumed from thick-cut fries.',
  }),

  // Sweets
  pair('Sattu ladoo', SW, ['sattu ladoo', 'sattu laddu', 'sattu ke laddu', 'sattu ke ladoo', 'chana sattu ladoo', 'सत्तू के लड्डू', 'સત્તુ ના લાડુ'], {
    main: 'sattu', a: ['https://www.cookwithmanali.com/sattu-ladoo/', { sattu: 102, ghee_in_dough: 81, makhana: 25, cashews: 26, melon_seeds: 7, jaggery: 75 }],
    b: ['https://maayeka.com/2012/04/sattu-ka-laddu.html', { sattu: 300, atta: 120, sugar: 150, ghee_in_dough: 205, almonds: 12, pistachios: 7 }],
    fat: null, moisture: 4, how: 'Assumed 4% water.', whole: true, serve: [['ladoo', { g: 30 }, '1 ladoo', 'Assumed']],
  }),
  pair('Parwal ki mithai', SW, ['parwal ki mithai', 'parwal mithai', 'parwal sweet', 'khoya bhari parwal', 'parval ni mithai', 'परवल की मिठाई', 'પરવળ ની મીઠાઈ'], {
    main: 'khoya_from_milk', a: ['https://sanjeevkapoor.com/recipe/Parwal-ki-Mithai.html', { pointed_gourd: 250, khoya_from_milk: 200, sugar: 160, almonds: 12, pistachios: 7, milk_powder: 16, milk: 10 }],
    b: ['https://www.archanaskitchen.com/recipe/parwal-ki-mithai-recipe-pointed-gourd-sweet', { pointed_gourd: 375, khoya_from_milk: 250, sugar: 125, almonds: 36, pistachios: 9 }],
    fat: null, moisture: 42, how: 'Assumed 42% water: the gourd gives some up to the syrup.', refined: true, serve: [['piece', { g: 50 }, '1 piece', 'Assumed']],
    note: 'About half of the first recipe’s syrup sugar is counted as taken up, and 75 g in the second, which gives no amount (assumed).',
  }),
  pair('Makhan malai', SW, ['makhan malai', 'nimish', 'malaiyo', 'malaiyyo', 'daulat ki chaat', 'malai makhan', 'makkhan malai', 'मक्खन मलाई', 'मलइयो', 'दौलत की चाट', 'મલાઈયો', 'દોલત કી ચાટ'], {
    a: ['https://www.slurrp.com/article/nimish-the-quintessential-lucknowi-delicacy-you-must-try-recipe-inside-1716114262832', { milk: 1030, cream: 100, sugar: 60, pistachios: 6, almonds: 6 }],
    fat: null, loss: 43, how: 'The milk is boiled down to about half before it is whipped.', refined: true, serve: [['kulhad', { g: 60 }, '1 small kulhad (very light froth)', 'Assumed'], ['cup', { g: 100 }, '1 cup', 'Assumed']],
    note: 'Lower confidence: the street version is only the froth, which is mostly air, so weigh it by eye with care.',
  }),
  pair('Bal mithai', SW, ['bal mithai', 'baal mithai', 'bal methai', 'almora bal mithai', 'kumaoni bal mithai', 'बाल मिठाई', 'બાલ મીઠાઈ'], {
    main: 'khoya_from_milk', a: ['https://www.plattershare.com/wprm_print/25953', { khoya_from_milk: 750, sugar: 400, ghee_in_dough: 4 }],
    b: ['https://www.chefkunalkapur.com/recipe/bal-methai/', { khoya_from_milk: 2000, sugar: 900, ghee_in_dough: 27 }],
    fat: null, moisture: 14, how: 'Assumed 14% water, as brown barfi.', refined: true, serve: [['piece', { g: 30 }, '1 piece', 'Assumed']],
    note: 'The sugar balls are counted as sugar; of the second recipe’s two cups, 300 g is counted as stuck on.',
  }),
  pair('Singori', SW, ['singori', 'singodi', 'singauri', 'kumaoni singori', 'सिंगोड़ी', 'સિંગોરી'], {
    a: ['https://www.sanjeevkapoor.com/Recipe/singori-8998964', { khoya_from_milk: 400, sugar: 150, coconut_fresh: 80, almonds: 6 }],
    fat: null, moisture: 24, how: 'Assumed 24% water, as soft peda with fresh coconut.', refined: true, serve: [['cone', { g: 40 }, '1 cone', 'Assumed']],
  }),
  pair('Mawa bati', SW, ['mawa bati', 'meva bati', 'maawa bati', 'mava bati', 'मावा बाटी', 'માવા બાટી'], {
    a: ['https://www.slurrp.com/recipes/mp-mawa-bati-1666135064259', { khoya_from_milk: 200, maida: 62, cashews: 25, almonds: 25, raisins: 15, sugar: 120 }],
    fat: takesUp(6, 8, 11, 'ghee'), moisture: 27, how: 'Assumed 27% water, as gulab jamun.', refined: true, serve: [['piece', { g: 60 }, '1 bati', 'Assumed']],
    note: 'About 60% of the syrup’s sugar is counted as taken up and the frying ghee is gulab jamun’s (assumed).',
  }),
  pair('Jhangora ki kheer', SW, ['jhangora kheer', 'jhangore ki kheer', 'jhangora ki kheer', 'barnyard millet kheer', 'sama ki kheer', 'samvat rice kheer', 'moraiya ni kheer', 'moriyo kheer', 'samo ni kheer', 'vrat ke chawal ki kheer', 'झंगोरा की खीर', 'सामा की खीर', 'સામો ની ખીર', 'મોરૈયા ની ખીર'], {
    main: 'milk', a: ['https://mayuris-jikoni.com/2013/08/29/318-samo-moriyo-kheer/', { milk: 1220, millet_grain: 100, sugar: 100, cashews: 34, raisins: 18 }],
    b: ['https://bageshwar.nic.in/?p=23767', { milk: 2060, millet_grain: 500, sugar: 200, cashews: 50, raisins: 50, melon_seeds: 100 }],
    fat: null, loss: 22, how: 'About 22% of the milk cooks off (assumed).', refined: true, serve: bowl(200),
    note: 'Barnyard millet is counted as USDA’s millet. The second recipe, from the Bageshwar district site, is much thicker; its chironji is counted as melon seeds.',
  }),
  pair('Ganne ki kheer', SW, ['ganne ki kheer', 'ganne ke ras ki kheer', 'rau di kheer', 'rauh di kheer', 'rasawal', 'rasiya', 'ras ki kheer', 'sugarcane kheer', 'sugarcane juice kheer', 'गन्ने की खीर', 'गन्ने के रस की खीर', 'શેરડી ના રસ ની ખીર', 'ganne di kheer'], {
    main: 'sugar', a: ['https://blessmyfoodbypayal.com/wprm_print/5752', { sugar: 125, rice: 92, milk: 30, cashews: 10, raisins: 10, water: 900 }],
    b: ['https://sanjeevkapoor.com/Recipe/Ganne-ki-Kheer---SK-Khazana.html', { sugar: 125, rice: 100, coconut_dry: 80, peanuts: 73, water: 900 }],
    fat: null, loss: 28, how: 'The juice boils down by a bit more than a quarter (assumed).', refined: true, serve: bowl(200),
    note: 'Cane juice is counted as 12% sugar and water. The second recipe adds a lot of dry coconut and peanuts.',
  }),

  // Mutton
  pair('Galouti kebab', M, ['galouti kebab', 'galouti kabab', 'galawati kebab', 'galawat ke kabab', 'tunday kabab', 'tunday kebab', 'tunde ke kabab', 'lucknowi kebab', 'गलौटी कबाब', 'टुंडे कबाब', 'ગલૌટી કબાબ'], {
    main: 'lamb_mince', a: ['https://sanjeevkapoor.com/Recipe/Galouti-Kebab---SK-Khazana.html', { lamb_mince: 1000, papaya: 115, ginger: 12, garlic: 12, onion: 60, besan: 30, chilli_powder: 5, salt: null }],
    b: ['https://archanaskitchen.com/mutton-galouti-kebab-recipe', { lamb_mince: 500, papaya: 15, onion: 110, ginger: 5, garlic: 5, besan: 12, cumin: 4, coriander_powder: 2, salt: null }],
    fat: takesUp(3, 6, 10, 'ghee'), loss: 25, how: ROAST, serve: [['kebab', { g: 40 }, '1 kebab', 'Assumed'], ['plate', { g: 160 }, '4 kebabs', 'Assumed']],
    note: 'The first recipe’s 800 g of mutton with 200 g of fat is counted as USDA’s ground lamb (23% fat). The ghee left on from shallow frying is assumed.',
  }),
  pair('Kakori kebab', M, ['kakori kebab', 'kakori kabab', 'kakori seekh', 'kakori', 'काकोरी कबाब', 'કાકોરી કબાબ'], {
    main: 'lamb_mince', a: ['https://oteats.outlooktraveller.com/recipe/tracing-the-royal-roots-of-kakori-kebabs-plus-a-recipe-by-chef-varun-inamdar', { lamb_mince: 650, papaya: 36, onion: 40, coconut_dry: 12, garlic: 17, cashews: 9, melon_seeds: 7, poppy_seed: 9, besan: 23, salt: 14, fat: 26 }],
    b: ['https://slurrp.com/recipes/kakori-kebab-1612539629', { lamb_mince: 750, papaya: 55, onion: 40, coconut_dry: 14, garlic: 22, cashews: 12, melon_seeds: 9, poppy_seed: 9, besan: 28, salt: null, fat: 32 }],
    fat: oil(1.6, 'ghee'), loss: 26, how: ROAST, serve: [['kebab', { g: 60 }, '1 kebab', 'Assumed'], ['plate', { g: 180 }, '3 kebabs', 'Assumed']],
    note: 'The first recipe’s 500 g of mutton with 150 g of kidney fat is counted as USDA’s ground lamb (23% fat), and its salt at half: 27 g is far more than the meat can carry.',
  }),
  pair('Boti kebab', M, ['boti kebab', 'boti kabab', 'mutton boti', 'mutton boti kebab', 'boti tikka', 'mutton tikka', 'lamb tikka', 'बोटी कबाब', 'मटन टिक्का', 'બોટી કબાબ', 'tujj', 'tujji', 'kashmiri tujj'], {
    a: ['https://www.awesomecuisine.com/recipes/7352/boti-kebab/', { goat: 500, ginger: 30, garlic: 30, lemon_juice: 37, papaya: 30, greek_yogurt: 30, cumin: 1, chilli_powder: 2, salt: null, fat: 40 }],
    fat: oil(1.6), loss: 30, how: 'Roasted boneless mutton loses about 30% (assumed).', serve: [['piece', { g: 20 }, '1 piece', 'Assumed'], ['plate', { g: 160 }, '1 plate', 'Assumed']],
    note: 'Of the marinade’s ¼ cup of oil, 40 g is counted as staying on.',
  }),
  pair('Chapli kebab', M, ['chapli kebab', 'chapli kabab', 'peshawari chapli kabab', 'chapli', 'चपली कबाब', 'ચપલી કબાબ'], {
    main: 'lamb_mince', a: ['https://myfoodstory.com/chapli-kebab/', { lamb_mince: 500, besan: 23, onion: 80, tomato: 45, coriander_leaves: 4, mint: 6, ginger: 8, garlic: 8, chilli_powder: 3.6, coriander_powder: 5, pomegranate_seeds: 10, salt: 7.5 }],
    b: ['https://fatimacooks.net/chapli-kabab-recipe/', { lamb_mince: 1000, besan: 40, onion: 150, tomato: 160, garlic: 24, ginger: 15, green_chilli: 16, pomegranate_seeds: 25, egg: 100, coriander_powder: 25, cumin: 12, chilli_powder: 4, salt: 18 }],
    fat: takesUp(3, 6, 10), loss: 27, how: 'Fried mince loses about 27% (assumed).', serve: [['kebab', { g: 75 }, '1 kebab', 'Assumed']],
    note: 'The frying oil left on is assumed.',
  }),
  pair('Burra kebab', M, ['burra kebab', 'burra kabab', 'mutton burra', 'burrah kebab', 'mutton burra kebab', 'tandoori mutton chops', 'tandoori lamb chops', 'बर्रा कबाब', 'બર્રા કબાબ'], {
    main: 'goat', a: ['https://www.bongeats.com/recipe/mutton-burra-kabab', { goat: 740, onion: 25, ginger: 8, garlic: 6, papaya: 30, lime_juice: 15, chilli_powder: 6, vinegar: 15, greek_yogurt: 70, salt: 13, fat: 20 }],
    b: ['https://sinfullyspicy.com/tandoori-lamb-chops-recipe/', { goat: 524, greek_yogurt: 30, lemon_juice: 15, garlic: 8, ginger: 3, coriander_leaves: 4, coriander_powder: 3, chilli_powder: 2, salt: 7.5, fat: 30 }],
    fat: oil(1.7, 'mustard_oil'), loss: 28, how: 'Roasted chops lose about 28% (assumed).', serve: [['chop', { g: 80 }, '1 chop, meat only', 'Assumed'], ['plate', { g: 240 }, '3 chops, meat only', 'Assumed']],
    note: 'Goat meat on the bone is counted at 77% meat. Lamb chops with their fat on have about twice the fat.',
  }),
  pair('Brain masala', M, ['brain masala', 'bheja fry', 'bheja masala', 'brain fry', 'mutton brain', 'goat brain fry', 'magaz masala', 'maghaz', 'भेजा फ्राई', 'भेजा मसाला', 'ભેજા ફ્રાય'], {
    main: 'lamb_brain', a: ['https://sanjeevkapoor.com/recipe/Bheja-Fry---SK-Khazana.html', { lamb_brain: 380, onion: 150, tomato: 100, garlic: 14, ginger: 3, green_chilli: 6, coriander_leaves: 2, chilli_powder: 2.7, cumin: 1.6, lemon_juice: 5, salt: null, fat: 27 }],
    b: ['https://www.boldsky.com/cookery/non-vegetarian/mutton/bheja-fry-recipe-031977.html', { lamb_brain: 200, onion: 110, tomato: 100, garlic: 18, green_chilli: 16, cumin: 2, coriander_powder: 1.8, chilli_powder: 1, coriander_leaves: 2, salt: null, fat: 9, water: 120 }],
    fat: oil(1.8), loss: 26, how: 'About a quarter cooks off (assumed).', serve: [['katori', { g: 170 }, '1 katori (200 ml)', 'Assumed']],
    note: 'A sheep’s brain is counted as 95 g. Very high in cholesterol.',
  }),
  pair('Gushtaba', M, ['gushtaba', 'goshtaba', 'gushtaba curry', 'kashmiri gushtaba', 'gustaba', 'गुश्ताबा', 'ગુશ્તાબા'], {
    main: 'goat', a: ['https://www.awesomecuisine.com/recipes/1047/gushtaba/', { goat: 500, yogurt: 490, onion: 20, garlic: 3, fennel_seed: 2, dry_ginger: 2, salt: null, fat: 57, water: 590 }],
    b: ['https://www.greatbritishchefs.com/recipes/ghushtaba-recipe', { goat: 600, greek_yogurt: 600, onion: 1000, garlic: 18, dry_ginger: 3.6, fennel_seed: 4, salt: 12, fat: 165, water: 700 }],
    fat: oil(1.4, 'ghee'), loss: 22, how: 'About 22% of the pot cooks off (assumed).', serve: [['serving', { g: 220 }, '2 meatballs with gravy', 'Assumed']],
    note: 'The second recipe uses a kilo of shallots and over twice the ghee.',
  }),
  pair('Rista', M, ['rista', 'kashmiri rista', 'rista curry', 'lamb rista', 'mutton rista', 'रिस्ता', 'રિસ્તા'], {
    main: 'lamb_mince', a: ['https://harighotra.co.uk/rista-meatballs-recipe', { lamb_mince: 500, fennel_seed: 6, dry_ginger: 2, chilli_powder: 2, salt: null, fat: 9, water: 500 }],
    b: ['https://www.krumpli.co.uk/wprm_print/lamb-rista-recipe-an-indian-meatball-curry', { lamb_mince: 400, garlic: 6, chilli_powder: 3.6, dry_ginger: 1, fennel_seed: 2, salt: 4.5, fat: 27, water: 350 }],
    fat: oil(1.7, 'mustard_oil'), loss: 22, how: 'About 22% of the pot cooks off (assumed).', serve: [['serving', { g: 220 }, '3 meatballs with gravy', 'Assumed']],
  }),
  pair('Tabak maaz', M, ['tabak maaz', 'tabakh maaz', 'kabargah', 'fried lamb ribs', 'kashmiri lamb ribs', 'mutton ribs', 'तबक माज़', 'તબક માઝ'], {
    main: 'lamb_rib', a: ['https://shepherdsongfarm.com/lamb-and-goat-recipes/indian-style-lamb-or-goat-ribs-tabak-maaz/', { lamb_rib: 750, garlic: 15, ginger: 15, turmeric: 6, salt: 8, milk: 200 }],
    b: ['https://sbs.com.au/food/recipe/kashmiri-style-fried-lamb-ribs-tabak-maaz/1v2fqyojt', { lamb_rib: 550, greek_yogurt: 100, turmeric: 1.5, cumin: 2, dry_ginger: 1.8, salt: null }],
    fat: takesUp(2, 4, 7, 'ghee'), loss: 40, how: 'Boiled, then fried until crisp: about 40% goes (assumed).', serve: [['piece', { g: 60 }, '2 ribs, meat only', 'Assumed'], ['plate', { g: 150 }, '1 plate, meat only', 'Assumed']],
    note: 'Ribs are counted at 55% meat. The boiling milk and yogurt are mostly poured off: a fifth to a third is counted.',
  }),
  pair('Mutton yakhni', M, ['mutton yakhni', 'yakhni', 'kashmiri yakhni', 'yakhni curry', 'lamb yakhni', 'yakhni mutton', 'यखनी', 'मटन यखनी', 'યખની'], {
    a: ['https://licious.in/blog/recipe/kashmiri-mutton-recipe', { goat: 385, yogurt: 350, milk: 10, chilli_powder: 1.8, turmeric: 3, dry_ginger: 1.8, fennel_seed: 4, salt: null, fat: 100, water: 500 }],
    fat: oil(1.5, 'ghee'), loss: 22, how: 'About 22% of the pot cooks off (assumed).', serve: bowl(210),
    note: 'Of the recipe’s 150 g of ghee, 100 g is counted as eaten: the rest floats on top and is left. The water is assumed. Yakhni can also mean plain meat broth, which has far less fat.',
  }),
  pair('Paya', M, ['paya', 'paaya', 'paya soup', 'mutton paya', 'paya curry', 'goat trotters', 'attukal paya', 'aatukaal paya', 'attukal soup', 'khurdre', 'पाया', 'પાયા'], {
    main: 'trotter', a: ['https://flavoursofmykitchen.com/recipe-paya-soup/', { trotter: 240, garlic: 33, coriander_powder: 10, black_pepper: 2, turmeric: 1.5, salt: 6, fat: 27, water: 1440 }],
    b: ['https://www.archanaskitchen.com/recipe/attukal-soup-recipe-paya-soup', { trotter: 160, garlic: 30, onion: 110, black_pepper: 4.6, cumin: 2, turmeric: 1.5, salt: null, fat: 9, water: 900 }],
    fat: oil(1.7), loss: 30, how: 'Simmered for hours: about 30% cooks off (assumed).', serve: [['bowl', { g: 280 }, '1 bowl', 'Assumed']],
    note: 'Lower confidence: USDA has no goat trotter, so the edible skin and tendon (about 40 g a trotter, 80 g in a cut leg) is counted as pork feet.',
  }),
];
