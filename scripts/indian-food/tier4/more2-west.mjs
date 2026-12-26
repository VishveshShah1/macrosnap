// Tier 4, second 2026-12-26 round: Maharashtrian, Goan and Parsi dishes the list still missed. Two home recipes averaged
// (two-recipes.mjs) where two were found. Bone-in chicken as bought counts at 60% meat and bone-in mutton at 77%.
import { pair, plate, friedRange } from '../two-recipes.mjs';

const H = 'Maharashtrian', Y = 'Curries from across India', M = 'Mithai and sweets';
const oil = (heavy_factor = 2, type = 'sunflower_oil') => ({ type, heavy_factor });
const bowl = (g = 205) => [['katori', { g }, '1 katori (200 ml)', 'Assumed']];
const side = (g = 120) => [['katori', { g }, '1 small katori', 'Assumed']];
const BONE = 'Meat on the bone is counted at 60% (chicken) or 77% (mutton).';

export const DISHES = [
  pair('Katachi amti', H, ['katachi amti', 'katachi amati', 'kat amti', 'katachi aamti', 'yelavani', 'obbattu saaru', 'holige saaru', 'puran poli amti', 'कटाची आमटी', 'saaru'], {
    main: 'chana_dal', a: ['https://www.whiskaffair.com/katachi-amti-2/', { chana_dal: 40, water: 700, coconut_dry: 5.8, sesame: 3, cinnamon: 1, cardamom: 0.4, cloves: 0.25, tamarind: 5, jaggery: 9.2, salt: 6, red_chilli_dried: 0.39, turmeric: 1.5, coriander_leaves: 2, fat: 13.6, mustard_seed: 1, cumin: 1.05 }], b: ['https://madhurasrecipe.com/lentils-dal/katachi-amti', { chana_dal: 40, fat: 25.6, chilli_powder: 1.8, cinnamon: 1, cloves: 0.2, coriander_powder: 1.8, mustard_seed: 1, cumin: 1.05, turmeric: 0.75, tamarind: 15, jaggery: 13, coconut_dry: 11.6, water: 700, salt: null }],
    fat: oil(1.8), loss: 14, how: 'About 14% boils off (assumed).', serve: bowl(), note: 'The dal itself goes into puran poli; only its cooking water and a fifth of the dal (40 g dry) stay in the amti (assumed).',
  }),
  pair('Aluchi bhaji', H, ['aluchi bhaji', 'aluche fatfate', 'alu chi bhaji', 'alu bhaji', 'aluchi patal bhaji', 'fatfate', 'colocasia leaves curry', 'अळूची भाजी', 'अळूचं फतफतं'], {
    main: 'taro_leaves', a: ['https://ministryofcurry.com/alu-chi-bhaji/', { green_chilli: 4, fat: 22.6, water: 900, coriander_powder: 5, salt: 12, chana_dal: 25, peanuts: 18, coconut_fresh: 10, tamarind: 22.5, jaggery: 39, besan: 17.4, mustard_seed: 2, garlic: 12, turmeric: 0.75, red_chilli_dried: 0.77, taro_leaves: 181 }], b: ['https://madhurasrecipe.com/veg-sabzi/aluche-fatfate-marathi-recipe', { water: 400, peanuts: 18, chana_dal: 25, jaggery: 13, besan: 11.6, fat: 13.6, mustard_seed: 1, green_chilli: 8, salt: null, taro_leaves: 90, tamarind: 12 }],
    fat: oil(1.8), loss: 20, how: 'About a fifth boils off (assumed).', whole: true, serve: bowl(),
  }),
  pair('Pandhra rassa', H, ['pandhra rassa', 'pandhara rassa', 'pandhra rasa', 'kolhapuri pandhra rassa', 'white rassa', 'पांढरा रस्सा'], {
    a: ['https://headbangerskitchen.com/pandra-rassa/', { chicken: 600, poppy_seed: 30, cashews: 30, coconut_fresh: 75, coconut_milk: 200, onion: 75, ginger: 5, garlic: 5, black_pepper: 1, cumin: 2, salt: 6, water: 700, fat: 20 }],
    fat: oil(1.8, 'ghee'), loss: 15, how: 'About 15% cooks off (assumed).', serve: bowl(), note: `${BONE} The recipe leaves the ghee and stock open: 20 g and 700 g are assumed.`,
  }),
  pair('Tambda rassa', H, ['tambda rassa', 'tambda rasa', 'kolhapuri tambda rassa', 'red rassa', 'tambda rassa mutton', 'kolhapuri mutton', 'mutton kolhapuri', 'kolhapuri mutton rassa', 'kolhapuri mutton curry', 'तांबडा रस्सा', 'कोल्हापुरी मटण'], {
    main: 'goat', a: ['https://madhurasrecipe.com/non-veg/tambda-rassa', { goat: 350, onion: 190, ginger: 2.5, garlic: 11, turmeric: 0.75, tomato: 100, chilli_powder: 5.3, coconut_fresh: 10, cumin: 2.1, coriander_powder: 1.8, cinnamon: 2, black_pepper: 0.1, water: 700, salt: null, fat: 34 }], b: ['https://madhurasrecipe.com/non-veg-curry/kolhapuri-mutton-rassa-marathi-recipe', { fat: 40.7, black_pepper: 0.15, cloves: 0.3, cinnamon: 2, onion: 200, ginger: 2.5, garlic: 23.5, turmeric: 0.75, goat: 192, cumin: 1.05, poppy_seed: 2.8, sesame: 3, coconut_dry: 11.6, chilli_powder: 1.8, salt: null, water: 380 }],
    fat: oil(1.8, 'groundnut_oil'), loss: 22, how: 'About 22% cooks off (assumed).', serve: bowl(), note: `${BONE} The first recipe’s 4 tablespoons of oil are counted as 34 g once some is skimmed.`,
  }),
  pair('Malvani chicken', H, ['malvani chicken', 'malvani chicken curry', 'malvani kombdi', 'malvani kombdi rassa', 'malvani chicken masala', 'kombdi rassa', 'malvani curry', 'मालवणी चिकन', 'मालवणी कोंबडी'], {
    main: 'onion', a: ['https://flavoursofmykitchen.com/chicken-curry-malvani-style/', { chicken: 300, turmeric: 1.5, salt: 6, fat: 54.4, onion: 330, tomato: 100, coriander_leaves: 8, green_chilli: 12, ginger: 12, garlic: 22, coconut_fresh: 80, water: 350 }], b: ['https://www.ruchikrandhap.com/malvani-mutton-curry/', { onion: 440, ginger: 4.5, garlic: 6.38, turmeric: 1.5, red_chilli_dried: 8, black_pepper: 0.35, coriander_powder: 5, cumin: 3.16, cardamom: 1.2, cloves: 0.45, coconut_dry: 69.75, cashews: 2.14, salt: null, chicken: 465, water: 500, fat: 40 }],
    fat: oil(1.6), loss: 20, how: 'About a fifth cooks off (assumed).', serve: bowl(), note: `${BONE} The second recipe is the same gravy made with mutton.`,
  }),
  pair('Vade (Malvani)', H, ['malvani vade', 'malvani vada', 'kombdi vade vada', 'vade malvani', 'tandalache vade', 'kombdi vada', 'मालवणी वडे'], {
    main: 'rice_flour', a: ['https://madhurasrecipe.com/non-veg/malvani-vade', { coriander_powder: 1.8, fenugreek_seed: 11.1, urad_raw: 103.5, rice_flour: 158, besan: 23, turmeric: 1.5, oil_in_dough_sunflower: 13.6, cumin: 1.05, salt: null }], b: ['https://kalpanaslacucina.blogspot.com/2019/07/instant-malvani-vada-kombdi-vade.html', { rice_flour: 158, atta: 30, jowar_flour: 32, fenugreek_seed: 1.8, turmeric: 1.5, salt: null }],
    fat: friedRange(12, 16, 21), moisture: 27, how: 'Assumed 27% water, as puri.', refined: true, serve: [['vada', { g: 32 }, '1 vada', 'Assumed']],
  }),
  plate('Kombdi vade', H, ['kombdi vade', 'kombdi wade', 'vade sagoti', 'kombdi vade plate', 'malvani chicken vade', 'sagoti vade', 'कोंबडी वडे', 'વડે સાગોતી'], {
    parts: [['@malvani-chicken', 220], ['@vade-malvani', 128]], label: '1 plate (curry and 4 vade)', src: [{ cite: 'The app’s own Malvani chicken and vade; four vade a plate is assumed' }],
  }),
  pair('Bombil fry', H, ['bombil fry', 'bombay duck', 'bombay duck fry', 'bombil', 'rava bombil', 'bombil rava fry', 'fried bombay duck', 'बोंबील फ्राय', 'બોમ્બિલ ફ્રાય'], {
    a: ['https://madhurasrecipe.com/non-veg/bombil-fry-marathi-recipe', { fish_white: 500, rice_flour: 60, cornstarch: 40, turmeric: 6, chilli_powder: 3.6, lemon_juice: 5, ginger: 15, garlic: 15, salt: null }],
    fat: friedRange(9, 13, 18), moisture: 54, how: 'Assumed 54% water: a wet fish fried crisp.', serve: [['piece', { g: 45 }, '1 bombil', 'Assumed'], ['plate', { g: 135 }, '1 plate (3 bombil)', 'Assumed']],
    note: 'Lower confidence: the recipe gives no weight for the fish (500 g assumed), and half of its coating is counted. Bombay duck is counted as white fish; it holds more water.',
  }),
  pair('Pomfret fry', H, ['pomfret fry', 'paplet fry', 'pomfret rava fry', 'tawa pomfret', 'fried pomfret', 'pomfret tawa fry', 'paplet', 'पापलेट फ्राय', 'पॉम्फ्रेट फ्राई', 'પોમ્ફ્રેટ ફ્રાય'], {
    main: 'fish_pomfret', a: ['https://madhurasrecipe.com/non-veg/pomfret-fry', { ginger: 5, garlic: 5, lemon_juice: 15, turmeric: 3, black_pepper: 2.3, chilli_powder: 5.3, coriander_powder: 5, semolina: 20.88, rice_flour: 3.3, salt: null, fish_pomfret: 290, fat: 27 }], b: ['https://www.whiskaffair.com/pomfret-fry/', { ginger: 5, garlic: 5, salt: 6, besan: 5.8, coriander_powder: 3.6, turmeric: 1.5, red_chilli_dried: 1.54, cumin: 1.05, black_pepper: 1.15, lemon_juice: 15, fish_pomfret: 330, fat: 32 }],
    fat: oil(1.7), loss: 24, how: 'About a quarter goes in the pan (assumed).', serve: [['fish', { g: 130 }, '1 small fish, without bones', 'Assumed']], note: 'Whole fish are counted at 64% flesh. Two tablespoons of oil are assumed for the first recipe, and 32 g of the second’s four stay on the fish.',
  }),
  pair('Prawn koliwada', H, ['prawn koliwada', 'prawns koliwada', 'koliwada prawns', 'fish koliwada', 'jhinga koliwada', 'koliwada', 'machhi koliwada', 'प्रॉन कोलीवाडा', 'कोळीवाडा', 'કોળીવાડા'], {
    a: ['https://www.awesomecuisine.com/recipes/4424/machhi-koliwada/', { prawns: 500, lemon_juice: 30, besan: 92, cumin: 4, red_chilli_dried: 4, green_chilli: 6, ginger: 4, garlic: 2, water: 90, salt: null }],
    fat: friedRange(9, 13, 18), moisture: 50, how: 'Assumed 50% water, as fried battered prawns.', serve: [['plate', { g: 150 }, '1 plate', 'Assumed']], note: 'The recipe is for fish koliwada; prawns are counted, since the batter is the same.',
  }),
  pair('Pork vindaloo', Y, ['pork vindaloo', 'vindaloo', 'goan pork vindaloo', 'vindalho', 'pork vindalho', 'vindaloo curry', 'पोर्क विंदालू', 'विंदालू'], {
    a: ['https://www.bongeats.com/recipe/vindaloo', { pork_shoulder: 1000, garlic: 20, ginger: 20, vinegar: 50, tamarind: 10, jaggery: 10, salt: 27, red_chilli_dried: 12, water: 450, fat: 30 }],
    fat: oil(2), loss: 30, how: 'Cooked down: about 30% goes (assumed).', serve: bowl(180), note: 'The stock is assumed at 450 g.',
  }),
  pair('Sorpotel', Y, ['sorpotel', 'sarapatel', 'pork sorpotel', 'goan sorpotel', 'sorpatel', 'सोरपोतेल', 'સોરપોટેલ'], {
    main: 'pork_shoulder', a: ['https://flavoursofmykitchen.com/recipe-sorpotel/', { vinegar: 119, garlic: 90, ginger: 12, green_chilli: 30, salt: 18, fat: 13.6, water: 250, pork_shoulder: 1000, pork_liver: 250 }], b: ['https://aromaticessence.co/goan-pork-sorpotel/', { onion: 480, water: 300, turmeric: 9.4, cinnamon: 4, sugar: 8.4, fat: 27.2, red_chilli_dried: 25, cloves: 2.5, black_pepper: 4.6, cardamom: 0.8, cumin: 4.2, garlic: 42, ginger: 18, vinegar: 119, salt: null, pork_shoulder: 1000, pork_liver: 350, jaggery: 40, tamarind: 15 }],
    fat: oil(2), loss: 32, how: 'Boiled, fried and simmered: about a third goes (assumed).', serve: bowl(180), note: 'Liver counted as pork liver in both.',
  }),
  pair('Prawn balchao', Y, ['prawn balchao', 'prawns balchao', 'balchao', 'balchao de camarao', 'goan prawn balchao', 'prawn balchao pickle', 'प्रॉन बालचाओ', 'બાલચાઓ'], {
    main: 'prawns', a: ['https://simpleindianmeals.com/prawns-balchao/', { prawns: 453.6, fat: 85, onion: 320, tomato: 225, sugar: 12.6, red_chilli_dried: 8, cumin: 4.2, mustard_seed: 2, vinegar: 119, cloves: 0.9, cinnamon: 1.5, garlic: 22.5, ginger: 6, salt: null }], b: ['https://www.archanaskitchen.com/recipe/prawn-balchao-recipe', { prawns: 1000, onion: 220, tomato: 200, ginger: 15, garlic: 15, red_chilli_dried: 10, black_pepper: 4.6, cumin: 2.1, turmeric: 3, mustard_seed: 2, cinnamon: 1, cloves: 0.6, sugar: 25.2, salt: null, vinegar: 119, fat: 60 }],
    fat: oil(1.6), loss: 38, how: 'Cooked until thick: over a third goes (assumed).', serve: side(100), note: 'Of the half cup of oil 85 g is counted; the second recipe leaves its oil open (60 g for a kilo assumed).',
  }),
  pair('Dodol', M, ['dodol', 'goan dodol', 'dodol goa', 'black halwa goa', 'dodol sweet', 'डोडोल', 'ડોડોલ'], {
    a: ['https://theyummydelights.com/dodol-recipe/', { rice_flour: 158, coconut_milk: 800, jaggery: 300, cashews: 26, salt: 1.5, ghee_in_dough: 4 }],
    fat: null, moisture: 28, how: 'Assumed 28% water: cooked until it leaves the pan.', refined: true, serve: [['slice', { g: 40 }, '1 slice', 'Assumed']],
  }),
  plate('Ros omelette', Y, ['ros omelette', 'ros omelet', 'ras omelette', 'goan ros omelette', 'omelette ros', 'xacuti omelette', 'omelette curry', 'mutta omelette curry', 'रोस ऑम्लेट', 'રોસ ઓમલેટ'], {
    parts: [['@masala-omelette', 110], ['@chicken-xacuti', 60], ['coconut_milk', 45], ['onion', 25]], water: 40, src: [{ cite: 'Recipes Are Simple, Egg omelette curry: 6 eggs and 600 ml of coconut milk gravy for four', url: 'https://www.recipesaresimple.com/recipe/egg-omelette-curry/' }],
    note: 'Two-egg omelette under a ladle of xacuti gravy. Bread (poi or pav) is logged on its own.', refined: false,
  }),
  pair('Patoleo', M, ['patoleo', 'patoli', 'patholi', 'pathole', 'patolya', 'haldi leaf modak', 'turmeric leaf sweet', 'पातोळ्या', 'पातोळी', 'पतोली'], {
    main: 'coconut_fresh', a: ['https://www.cookwithkushi.com/patholi-patoli-recipe/', { coconut_fresh: 120, poha: 18.75, salt: 3, jaggery: 100, cardamom: 0.5, rice_flour: 185 }], b: ['https://www.archanaskitchen.com/recipe/konkani-style-patholi-kadabu-recipe-sweet-dumpling-recipe', { poha: 75, coconut_fresh: 120, jaggery: 100, cardamom: 0.4, rice_flour: 185 }],
    fat: null, moisture: 43, how: 'Assumed 43% water, as steamed modak.', refined: true, serve: [['piece', { g: 60 }, '1 patoli', 'Assumed']], note: 'Soaked and ground rice is counted as rice flour.',
  }),
  pair('Patra ni machhi', Y, ['patra ni machhi', 'patra ni machi', 'patrani machi', 'patra ni macchi', 'patrani macchi', 'parsi fish in banana leaf', 'पात्रा नी मच्छी', 'પાત્રા ની મચ્છી', 'પત્રા ની મચ્છી'], {
    main: 'fish_pomfret', a: ['https://gulfnews.com/food/cooking-cuisines/recipe-for-parsi-patra-ni-machhi-or-fish-cooked-in-banana-leaves-1.1637245439648', { fish_pomfret: 480, coconut_fresh: 120, coriander_leaves: 24, mint: 14, green_chilli: 24, garlic: 15, cumin: 3, sugar: 8, salt: 9, lemon_juice: 45 }],
    b: ['https://slurrp.com/recipes/patra-ni-machchi-1611359184', { fish_pomfret: 800, cumin: 6, green_chilli: 16, garlic: 22, lemon_juice: 60, coconut_fresh: 50, coriander_leaves: 16, salt: null }],
    fat: null, loss: 14, how: 'Steamed in the leaf: about 14% goes (assumed).', serve: [['parcel', { g: 160 }, '1 parcel', 'Assumed']], note: 'Two medium pomfrets are counted as 480 g and ten fillets as 800 g of flesh (assumed).',
  }),
  pair('Salli boti', Y, ['salli boti', 'sali boti', 'salli gosht', 'jardaloo salli boti', 'jardalu ma gosht', 'salli marghi', 'parsi salli boti', 'सल्ली बोटी', 'સલ્લી બોટી', 'સલી બોટી'], {
    main: 'goat', a: ['https://archanaskitchen.com/parsi-salli-boti-recipe', { goat: 616, onion: 220, tomato: 200, garlic: 30, ginger: 30, green_chilli: 16, yogurt: 122.5, coriander_powder: 10, turmeric: 1.5, chilli_powder: 10.6, potato: 150, water: 300, salt: null, fat: 60 }],
    b: ['https://licious.in/blog/recipe/sali-boti-recipe', { goat: 770, onion: 495, tomato: 400, green_chilli: 14, chilli_powder: 0.9, turmeric: 1.5, ginger: 2.5, garlic: 2.5, water: 480, vinegar: 22, jaggery: 19.5, potato: 400, salt: null, fat: 75 }],
    fat: oil(1.6), loss: 38, how: 'The gravy cooks down and the potato straws dry out: over a third goes (assumed).', serve: bowl(200), note: `${BONE} Half of the second recipe’s 800 g of potato is counted; the straws’ own frying oil is included (assumed).`,
  }),
  pair('Salli per eedu', 'Curries from across India', ['salli per eedu', 'sali par eedu', 'salli par eedu', 'salli per idu', 'eggs on potato straws', 'parsi salli eggs', 'per eedu', 'સલ્લી પર ઈડું', 'सल्ली पर ईडु'], {
    a: ['https://www.archanaskitchen.com/recipe/sali-par-eedu-recipe-parsi-breakfast-eggs-on-fried-potato', { potato: 450, egg: 100, tomato: 100, coriander_leaves: 2, black_pepper: 2.3, fat: 34, salt: null }], fat: oil(1.7, 'ghee'), loss: 36, how: 'The potato straws and eggs lose over a third (assumed).', serve: [['plate', { g: 215 }, '1 plate', 'Assumed']],
    note: 'The straws’ frying oil is not weighed in the recipe: about 21 g is assumed on top of its tablespoon of ghee.',
  }),
  pair('Lagan nu custard', M, ['lagan nu custard', 'lagan nu kastar', 'parsi custard', 'parsi wedding custard', 'lagan custard', 'baked parsi custard', 'લગન નું કસ્ટર્ડ', 'लगन नु कस्टर्ड'], {
    main: 'milk', a: ['https://bittmanproject.com/recipe/lagan-nu-parsi-wedding-custard/print/138516278/', { milk: 976, condensed_milk: 306, sugar: 100, egg: 200, nutmeg: 0.6, cardamom: 0.4, almonds: 8, cashews: 8.6, pistachios: 7.7, raisins: 9, butter_unsalted: 10 }], b: ['https://www.archanaskitchen.com/recipe/parsi-lagan-nu-custard-recipe', { egg: 250, milk: 1016.67, condensed_milk: 191.25, sugar: 250, cardamom: 1, nutmeg: 1.1, almonds: 20 }],
    fat: null, loss: 32, how: 'The milk is reduced and the custard baked: about a third goes (assumed).', serve: [['piece', { g: 120 }, '1 piece', 'Assumed']],
  }),
  pair('Saoji chicken', H, ['saoji chicken', 'savji chicken', 'saoji chicken curry', 'saoji curry', 'saoji rassa', 'saoji mutton', 'nagpuri saoji chicken', 'varhadi chicken', 'सावजी चिकन', 'सावजी मटण', 'साओजी चिकन'], {
    a: ['https://www.archanaskitchen.com/recipe/saoji-egg-curry-recipe', { chicken: 300, onion: 110, ginger: 15, garlic: 15, tomato: 300, turmeric: 3, coriander_leaves: 4, coconut_dry: 9, red_chilli_dried: 8, poppy_seed: 2.8, cumin: 2, fennel_seed: 2, coriander_powder: 5, water: 240, salt: null, fat: 45 }],
    fat: oil(1.7), loss: 20, how: 'About a fifth cooks off (assumed).', serve: bowl(), note: 'Lower confidence: the recipe is for saoji egg curry; its four eggs are swapped for 300 g of chicken, and its tablespoon of oil is raised to 45 g, since saoji gravy is known for its oil.',
  }),
  pair('Tarri poha', H, ['tarri poha', 'nagpuri tarri poha', 'tari poha', 'chana poha nagpur', 'poha with tarri', 'nagpur poha', 'तर्री पोहा', 'તરી પૌંઆ'], {
    a: ['https://aahaaramonline.com/tarri-poha-from-nagpur/', { poha: 90, onion: 160, turmeric: 2.3, mustard_seed: 2, cumin: 2.1, sugar: 1.1, green_chilli: 8, kala_chana: 54, tomato: 150, chilli_powder: 0.9, coriander_powder: 0.9, ginger: 1, garlic: 1.4, sev: 27.5, lemon_juice: 15, water: 480, salt: null, fat: 27.2 }],
    fat: oil(1.8), loss: 14, how: 'About 14% boils off (assumed).', serve: [['plate', { g: 240 }, '1 plate', 'Assumed']],
  }),
  pair('Patodi', H, ['patodi', 'patwadi', 'patodi vadi', 'besan patodi', 'besan vadi', 'patvadi', 'पाटवडी', 'पाटोडी'], {
    a: ['https://ministryofcurry.com/patwadi-rassa/', { besan: 120, water: 300, salt: 6, green_chilli: 5, garlic: 5, turmeric: 0.8, coconut_fresh: 10, coriander_leaves: 1, fat: 13.6 }],
    fat: oil(2), loss: 12, how: 'About an eighth cooks off (assumed).', serve: [['plate', { g: 120 }, '1 plate', 'Assumed']],
  }),
  pair('Patwadi rassa', H, ['patwadi rassa', 'patodi rassa', 'patodi rassa bhaji', 'patvadi rassa', 'पाटवडी रस्सा', 'पाटोडी रस्सा'], {
    a: ['https://ministryofcurry.com/patwadi-rassa/', { fat: 40.8, mustard_seed: 1, turmeric: 1.5, water: 900, salt: 10, green_chilli: 3.1, garlic: 20, besan: 140, coconut_fresh: 50, coriander_leaves: 5, onion: 110, ginger: 6, red_chilli_dried: 1.54, cumin: 2.1, coriander_powder: 3.6 }], fat: oil(1.8), loss: 18, how: 'About 18% cooks off (assumed).', serve: bowl(230),
  }),
  pair('Kharvas', M, ['kharvas', 'junnu', 'ginnu', 'kharwas', 'seem paal', 'milk pudding colostrum', 'खरवस', 'ખરવસ', 'બળી', 'ಗಿಣ್ಣು', 'జున్ను'], {
    a: ['https://hebbarskitchen.com/instant-kharvas-recipe-junnu-recipe/', { milk: 244, milk_powder: 64, yogurt: 245, condensed_milk: 306, cardamom: 0.5 }],
    fat: null, loss: 6, how: 'Steamed: about 6% goes (assumed).', serve: [['piece', 1 / 20, '1 piece'], ['katori', { g: 120 }, '1 small katori', 'Assumed']], note: 'The recipe is the instant kind. Real kharvas is made from a cow’s first milk, which has more protein and less sugar.',
  }),
  pair('Kakdi koshimbir', H, ['koshimbir', 'kakdi koshimbir', 'khamang kakdi', 'kakdichi koshimbir', 'cucumber koshimbir', 'kakadichi koshimbir', 'काकडीची कोशिंबीर', 'कोशिंबीर', 'खमंग काकडी'], {
    main: 'cucumber', a: ['https://maayeka.com/2016/09/khamang-kakdi-koshimbir.html', { cucumber: 600, peanuts: 36, coconut_fresh: 20, coriander_leaves: 4, green_chilli: 4, lemon_juice: 15, sugar: 3.15, fat: 9.6, cumin: 1.05, mustard_seed: 1.5, salt: null }], b: ['https://pipingpotcurry.com/kakdi-koshimbir-cucumber-salad/', { cucumber: 600, salt: null, sugar: 4.2, peanuts: 36, coriander_leaves: 2, lemon_juice: 10, fat: 13.6, cumin: 2.1, green_chilli: 4 }],
    fat: oil(2, 'ghee'), loss: 0, cold: true, how: 'Nothing is cooked but the tempering.', whole: true, serve: side(130),
  }),
  pair('Metkut', H, ['metkut', 'methkut', 'metkoot', 'metkut powder', 'मेतकूट'], {
    a: ['https://aahaaramonline.com/metkut-methkut-recipe-maharashtra/', { chickpeas_raw: 100, urad_raw: 51.8, rice_flour: 23.1, mustard_seed: 1, cumin: 1.6, coriander_powder: 1.8, fenugreek_seed: 0.9, black_pepper: 1.2, red_chilli_dried: 2.5, turmeric: 1, dry_ginger: 0.6 }],
    fat: null, moisture: 5, how: 'Assumed 5% water: roasted and ground.', whole: true, serve: [['tablespoon', { g: 8 }, '1 tablespoon', 'Assumed']],
  }),
  plate('Metkut bhaat', H, ['metkut bhaat', 'metkut bhat', 'metkut rice', 'methkut bhaat', 'metkut tup bhaat', 'मेतकूट भात'], {
    parts: [['@bhaat', 180], ['@metkut', 12], ['ghee_in_dough', 9], ['salt', 1]], src: [{ cite: 'The app’s own rice and metkut with 2 teaspoons of ghee (assumed amounts)' }], unit: 'bowl',
  }),
  pair('Dadpe pohe', H, ['dadpe pohe', 'dadpe poha', 'dadape pohe', 'raw poha chivda', 'दडपे पोहे'], {
    main: 'poha', a: ['https://www.archanaskitchen.com/recipe/dadpe-pohe-recipe-maharashtrian-poha', { poha: 150, onion: 110, tomato: 100, carrot: 30.5, coriander_leaves: 1, sev: 6.8, coconut_fresh: 10, sugar: 4.2, lemon_juice: 15, mustard_seed: 2, cumin: 1.05, peanuts: 18, green_chilli: 4, fat: 9, salt: null, water: 60 }], b: ['https://hebbarskitchen.com/hi/dadpe-pohe-recipe-dadpe-poha/', { poha: 140, onion: 110, coconut_fresh: 60, lemon_juice: 5, sugar: 4.2, salt: 3, peanuts: 18, mustard_seed: 3, cumin: 1, green_chilli: 6, water: 70, fat: 27 }],
    fat: oil(1.8), loss: 0, cold: true, how: 'Not cooked: thin poha softened by the onion, tomato and a little water.', serve: [['plate', { g: 170 }, '1 plate', 'Assumed']],
  }),
  pair('Ghavan', H, ['ghavan', 'ghavane', 'tandalache ghavan', 'ghawan', 'rice ghavan', 'rice flour dosa', 'घावन', 'घावणे', 'ઘાવન'], {
    main: 'rice_flour', a: ['https://madhurasrecipe.com/snacks/tandalache-ghavan', { rice_flour: 158, yogurt: 61, onion: 13, coriander_leaves: 1, salt: null, fat: 16 }], b: ['https://hebbarskitchen.com/instant-neer-dosa-recipe-ghavan-recipe/', { rice_flour: 158, salt: null, fat: 16 }],
    fat: oil(1.7), moisture: 55, how: 'Assumed 55% water, as neer dosa.', refined: true, serve: [['ghavan', { g: 50 }, '1 ghavan', 'Assumed']], note: 'Oil for the pan is not weighed in either: 2 g for each is assumed.',
  }),
  pair('Amboli', H, ['amboli', 'aamboli', 'malvani amboli', 'amboli dosa', 'konkani amboli', 'आंबोळी', 'આંબોળી'], {
    a: ['https://madhurasrecipe.com/snacks/amboli-marathi-recipe', { rice: 0, rice_flour: 370, urad_raw: 192, fenugreek_seed: 1.8, salt: null, fat: 34 }],
    fat: oil(1.7), moisture: 52, how: 'Assumed 52% water, as set dosa.', refined: true, serve: [['amboli', { g: 70 }, '1 amboli', 'Assumed']], note: 'Oil for the pan is assumed: 2 g for each of 17.',
  }),
  pair('Santra barfi', M, ['santra barfi', 'orange barfi', 'orange burfi', 'nagpuri santra barfi', 'santra burfi', 'narangi barfi', 'संत्रा बर्फी', 'સંતરા બરફી'], {
    a: ['https://www.onmanorama.com/food/recipe/2024/01/18/orange-barfi-nagpur-easy-homemade-dessert.html', { orange: 750, sugar: 50, coconut_dry: 100, khoya_from_milk: 250 }],
    fat: null, moisture: 22, how: 'Assumed 22% water, as a soft barfi.', serve: [['piece', { g: 30 }, '1 piece', 'Assumed']], note: 'Shop barfi is sweeter: often as much sugar as khoya.',
  }),
  pair('Naralachi vadi', M, ['naralachi vadi', 'naral vadi', 'thengai burfi', 'kobbari burfi', 'नारळाची वडी', 'તોપરા બરફી', 'தேங்காய் பர்பி'], {
    main: 'coconut_fresh', a: ['https://mayuris-jikoni.com/2015/11/04/coconut-barfi/', { coconut_fresh: 80, milk: 244, sugar: 100, cardamom: 1, khoya_from_milk: 100, pistachios: 15.4, ghee_in_dough: 13 }], b: ['https://www.awesomecuisine.com/recipes/23/coconut-burfi/', { coconut_fresh: 80, sugar: 150, cardamom: 2, ghee_in_dough: 35 }],
    fat: null, moisture: 15, how: 'Assumed 15% water, as kopra pak.', serve: [['piece', { g: 25 }, '1 piece', 'Assumed']],
  }),
  pair('Narali bhaat', H, ['narali bhaat', 'narali bhat', 'naralachi bhat', 'sweet coconut rice', 'narali rice', 'नारळी भात', 'नारली भात'], {
    main: 'rice', a: ['https://ministryofcurry.com/narali-bhathsweet-coconut-rice/', { milk: 15, cashews: 17.2, raisins: 18, fat: 26, rice: 185, cloves: 0.4, cardamom: 2.4, salt: 3, water: 480, coconut_fresh: 80, jaggery: 200 }], b: ['https://www.archanaskitchen.com/recipe/maharashtrian-narali-bhaat-recipe-sweetened-coconut-rice', { rice: 185, coconut_fresh: 60, jaggery: 150, cloves: 0.95, fat: 51.2, water: 480, cashews: 34.25 }],
    fat: oil(1.6, 'ghee'), moisture: 42, how: 'Assumed 42% water: rice in jaggery syrup.', refined: true, serve: [['katori', { g: 160 }, '1 katori', 'Assumed']],
  }),
];
