// Tier 4, third 2026-12-26 round: South Indian dishes a second list of names showed were still missing. Two home
// recipes averaged (two-recipes.mjs) where two were found. Bone-in chicken as bought counts at 60% meat, mutton at 77%.
import { pair, plate, friedRange, off } from '../two-recipes.mjs';

const T = 'South Indian tiffin', R = 'South Indian rice', S = 'Sambar, rasam and sides', B = 'Breads', C = 'Curries from across India', M = 'Mithai and sweets', BI = 'Biryani and pulao';
const oil = (heavy_factor = 1.7, type = 'sunflower_oil') => ({ type, heavy_factor });
const bowl = (g = 200) => [['katori', { g }, '1 katori (200 ml)', 'Assumed'], ['bowl', { g: Math.round(g * 1.5) }, '1 bowl (300 ml)', 'Assumed']];
const small = (g = 100) => [['katori', { g }, `1 small katori (${g} g)`, 'Assumed'], ['tablespoon', { g: 18 }, '1 tablespoon', 'Assumed']];
const GRAVY = 'About 17% of the pot cooks off (assumed).';

export const DISHES = [
  // ---- dosas and tiffin
  pair('Egg dosa', T, ['egg dosa', 'mutta dosa', 'muttai dosai', 'anda dosa', 'egg dosai', 'kodi guddu dosa', 'motte dose', 'एग डोसा', 'ઈંડા ઢોસા', 'முட்டை தோசை'], {
    main: 'egg', a: ['https://www.whiskaffair.com/egg-dosa-recipe/', { egg: 50, rice: 17, urad_raw: 6, onion: 20, coriander_leaves: 1.5, salt: 1.5, water: 32, fat: 9 }], fat: oil(1.6), loss: 18, how: 'About 18% cooks off on the tawa (assumed).', serve: [['dosa', 1, '1 egg dosa', 'The recipe makes 1']],
    note: 'Its 3 tablespoons of batter are counted as 17 g rice and 6 g urad dal.',
  }),
  pair('Chicken keema dosa', T, ['chicken dosa', 'chicken keema dosa', 'kari dosa', 'madurai kari dosa', 'kari dosai', 'keema dosa', 'mutton keema dosa', 'mutton dosa', 'चिकन डोसा', 'ચિકન ઢોસા', 'கறி தோசை'], {
    main: 'chicken_mince', a: ['https://www.archanaskitchen.com/recipe/chicken-keema-dosa-recipe-madurai-kari-dosa', { rice: 150, urad_raw: 50, water: 280, egg: 150, chicken_mince: 300, onion: 110, tomato: 60, ginger: 10, garlic: 12, salt: null, fat: 40 }], fat: oil(1.6), loss: 25, how: 'About a quarter cooks off (assumed).',
    serve: [['dosa', 0.25, '1 kari dosa', 'The recipe serves 4']], note: 'Two cups of batter are counted as 150 g rice and 50 g urad dal; the ghee for the dosas is assumed (26 g).',
  }),
  plate('Podi dosa', T, ['podi dosa', 'podi dosai', 'gunpowder dosa', 'karam dosa', 'milagai podi dosa', 'पोडी डोसा', 'பொடி தோசை'], {
    parts: [['@plain-dosa', 85], ['@idli-podi', 10]], fat: { type: 'sesame_oil', g: 5, heavy_factor: 2 }, unit: 'dosa', label: '1 podi dosa', note: 'A plain dosa with a tablespoon of podi and a teaspoon of oil: the amounts are assumed.', src: [{ cite: 'This library’s Plain dosa and Idli podi' }],
  }),
  pair('Wheat dosa', T, ['wheat dosa', 'godhuma dosa', 'godhumai dosai', 'goduma dosa', 'atta dosa', 'instant wheat dosa', 'gothambu dosa', 'wheat flour dosa', 'गेहूं का डोसा', 'ઘઉંના ઢોસા', 'கோதுமை தோசை'], {
    main: 'atta', a: ['https://www.cookclickndevour.com/wheat-dosa-recipe/', { atta: 120, rice_flour: 40, semolina: 21, onion: 80, salt: null, water: 420, fat: 25 }], b: ['https://www.recipesaresimple.com/recipe/instant-wheat-dosa/', { atta: 120, salt: 1.5, water: 270, fat: null }], fat: oil(1.7), finished: 420, how: '10 thin dosas of about 42 g (assumed).', serve: [['dosa', 0.1, '1 dosa', '10 to a batch in recipe A']],
    note: 'Neither recipe weighs its oil: half a teaspoon a dosa is assumed.',
  }),
  // ---- fried snacks
  pair('Sakinalu', T, ['sakinalu', 'chakinalu', 'sakinaalu', 'chakkilalu telangana', 'सकिनालु', 'సకినాలు'], {
    main: ['rice_flour', 'rice'], a: ['https://www.blendwithspices.com/telangana-sakinalu-recipe/', { rice: 185, sesame: 72, salt: null }], b: ['https://www.myspicykitchen.net/sakinalu/', { rice_flour: 395, sesame: 144, salt: 18 }], fat: friedRange(16, 18, 24), moisture: 4, how: 'Fried crisp: about 4% water, as the label leaves.', serve: [['sakinalu', { g: 12 }, '1 sakinalu', 'Recipe A makes 20 from about 250 g']],
    src: [off('8906081381682', 'Sakinalu', '17.9 g fat, 60.7 g carbohydrate, 429 kcal')], saltOf: 'dry',
  }),
  pair('Sharkara varatti', M, ['sharkara varatti', 'sarkara varatti', 'sharkara upperi', 'sarkara upperi', 'jaggery banana chips', 'sharkaravaratti', 'शर्करा वरट्टी', 'ശർക്കര വരട്ടി'], {
    main: 'raw_banana', a: ['https://www.sharmispassions.com/sharkara-upperi-recipe/', { raw_banana: 260, jaggery: 100, sugar: 25, rice_flour: 10 }], b: ['https://www.subbuskitchen.com/sarkara-varatti/', { raw_banana: 390, jaggery: 200, sugar: 38, rice_flour: 20 }], fat: friedRange(13, 16, 22, 'coconut_oil'), moisture: 5, how: 'Fried and sugar-coated: about 5% water (assumed).', refined: true,
    serve: [['handful', { g: 30 }, '1 handful (30 g)', 'Assumed'], ['piece', { g: 5 }, '1 piece', 'Assumed']], src: [off('8904123501265', 'Red Banana Jaggery Chips', '16 g fat, 77 g carbohydrate, 467 kcal')],
  }),
  pair('Ela ada', M, ['ela ada', 'ila ada', 'elayappam', 'ilai adai', 'vazhayila ada', 'elai adai', 'ada kerala', 'एला अडा', 'ഇല അട', 'இலை அடை'], {
    main: 'rice_flour', a: ['https://hebbarskitchen.com/elayappam-recipe-ela-ada-recipe-ila-ada/', { rice_flour: 158, jaggery: 150, coconut_fresh: 80, ghee_in_dough: 9, salt: 3, water: 360 }], b: ['https://www.subbuskitchen.com/ela-ada-ilai-adai-steamed-sweet-rice/', { rice_flour: 158, jaggery: 150, coconut_fresh: 80, ghee_in_dough: 9, jackfruit: 0, salt: 0.5, water: 480 }],
    fat: null, moisture: 48, how: 'Steamed: assumed 48% water, as modak.', serve: [['ada', { g: 60 }, '1 ada (60 g)', 'Assumed']], note: 'The second recipe’s jackfruit is left out.',
  }),
  // ---- breads
  pair('Bun parotta', B, ['bun parotta', 'bun paratha', 'madurai bun parotta', 'coin parotta', 'ceylon parotta', 'veechu parotta', 'ceylon paratha', 'बन परोटा', 'பன் பரோட்டா', 'வீச்சு பரோட்டா', 'சிலோன் பரோட்டா'], {
    main: 'maida', a: ['https://hebbarskitchen.com/bun-parotta-recipe-madurai-bun-paratha/', { maida: 375, sugar: 13, salt: 3, milk: 220, fat: 55 }], fat: oil(1.5), loss: 14, how: 'About 14% cooks off on the tawa (assumed).', refined: true, serve: [['parotta', { g: 85 }, '1 bun parotta (85 g)', 'Assumed']], note: 'The milk for kneading is assumed (220 g).',
  }),
  pair('Egg parotta', B, ['egg parotta', 'ceylon egg parotta', 'mutta parotta', 'muttai parotta', 'egg veechu parotta', 'anda parotta', 'egg lappa', 'एग परोटा', 'முட்டை பரோட்டா'], {
    main: 'maida', a: ['https://www.archanaskitchen.com/recipe/ceylon-egg-parotta-recipe', { maida: 125, atta: 60, yogurt: 77, egg: 150, onion: 110, tomato: 100, bell_pepper: 119, garlic: 15, ginger: 5, salt: null, water: 60, fat: 40 }], fat: oil(1.6), loss: 22, how: 'About 22% cooks off (assumed).', refined: true, serve: [['parotta', 0.25, '1 egg parotta', 'The recipe serves 4']], note: 'The recipe doesn’t weigh its oil: 40 g is assumed.',
  }),
  // ---- rice
  pair('Donne biryani', BI, ['donne biryani', 'chicken donne biryani', 'donne biriyani', 'bangalore donne biryani', 'shivaji military hotel biryani', 'nati style biryani', 'nati biryani', 'दोन्ने बिरयानी', 'ದೊನ್ನೆ ಬಿರಿಯಾನಿ'], {
    main: 'rice', a: ['https://www.archanaskitchen.com/recipe/chicken-donne-biryani-recipe-bangalore-shivaji-military-style', { chicken: 300, yogurt: 123, rice: 278, onion: 220, coriander_leaves: 8, mint: 8, salt: null, water: 500, fat: 27 }], fat: oil(2), loss: 14, how: 'About 14% steams off (assumed).', serve: [['plate', { g: 300 }, '1 plate (300 g)', 'Assumed'], ['katori', { g: 150 }, '1 katori (150 g)', 'Assumed']], note: 'The recipe doesn’t give its water: 500 g is assumed for the rice.',
  }),
  pair('Kappa biryani', BI, ['kappa biryani', 'chicken kappa biryani', 'tapioca biryani', 'ellum kappayum', 'kappa irachi', 'kappa biriyani', 'कप्पा बिरयानी', 'കപ്പ ബിരിയാണി'], {
    main: 'cassava', a: ['https://www.archanaskitchen.com/recipe/chicken-kappa-biryani-recipe', { cassava: 500, chicken_mince: 250, onion: 110, garlic: 15, ginger: 5, coconut_fresh: 15, salt: null, water: 250, fat: 20 }], fat: oil(1.8, 'coconut_oil'), loss: 18, how: 'The tapioca is boiled and drained, then cooked dry (yield assumed).', serve: [['plate', { g: 280 }, '1 plate (280 g)', 'Assumed'], ['katori', { g: 160 }, '1 katori', 'Assumed']], note: 'The recipe’s coconut oil isn’t weighed: 20 g is assumed.',
  }),
  // ---- dals, curries and sides
  pair('Mudda pappu', S, ['mudda pappu', 'muddapappu', 'plain toor dal', 'plain tuvar dal', 'plain dal', 'boiled dal', 'kandi pappu', 'sada dal', 'सादी दाल', 'સાદી દાળ', 'ముద్ద పప్పు'], {
    main: 'tuvar_dal', a: ['https://www.masalakorb.com/mudda-pappu-recipe-how-to-cook-plain-dal/', { tuvar_dal: 205, salt: null, water: 480 }], fat: null, loss: 6, how: 'Pressure-cooked: about 6% is lost (assumed).', whole: true, serve: bowl(200), note: 'No ghee: a teaspoon on top adds 45 kcal.',
  }),
  pair('Horse gram rasam', S, ['ulava charu', 'horse gram rasam', 'kollu rasam', 'kollu soup', 'horse gram soup', 'hurali saaru', 'kulthi dal', 'kulthi ki dal', 'kulith', 'kulith pithi', 'kollu paruppu', 'horse gram dal', 'गहत की दाल', 'कुलथी दाल', 'કળથી', 'ఉలవ చారు', 'கொள்ளு ரசம்'], {
    main: 'moth_beans', a: ['https://www.mrishtanna.com/hurali-saaru-horse-gram-rasam/', { moth_beans: 50, jaggery: 26, coconut_fresh: 10, tamarind: 3, urad_raw: 2, salt: null, water: 720, fat: 18 }], b: ['https://www.indianveggiedelight.com/horse-gram-soup-kollu-soup/', { moth_beans: 50, onion: 40, tomato: 100, carrot: 50, salt: null, water: 720, fat: 4 }], fat: oil(1.8), loss: 18, how: GRAVY, whole: true, serve: bowl(200),
    note: 'USDA has no horse gram: moth beans, much the same in protein and starch, stand in. Restaurant ulava charu is boiled far thicker, with cream.',
  }),
  pair('Keerai masiyal', S, ['keerai masiyal', 'keerai kadaiyal', 'keerai kadayal', 'mashed spinach', 'spinach masiyal', 'arai keerai masiyal', 'कीरै मसियल', 'கீரை மசியல்', 'கீரை கடையல்'], {
    main: 'spinach', a: ['https://www.subbuskitchen.com/keerai-masiyal-keerai-sadham-spinach/', { spinach: 200, urad_raw: 4, salt: 6, water: 0, fat: 9 }], b: ['https://www.saffrontrail.com/keerai-masiyal-simple-spinach-mash-recipe/', { spinach: 500, urad_raw: 13, rice_flour: 3, salt: null, water: 120, fat: null }], add: { salt: 2.5 }, fat: oil(1.8), loss: 18, how: 'The leaves give up water: about 18% cooks off (assumed).', whole: true, serve: small(120), note: 'The first recipe’s teaspoon of salt is counted as 2.5 g.',
  }),
  pair('Theeyal', S, ['theeyal', 'ulli theeyal', 'theyal', 'ulli thiyal', 'vegetable theeyal', 'pavakka theeyal', 'thiyyal', 'तीयल', 'തീയൽ', 'ഉള്ളി തീയൽ'], {
    main: 'coconut_fresh', a: ['https://www.vegrecipesofindia.com/ulli-theeyal-recipe/', { coconut_fresh: 40, onion: 175, tamarind: 4, jaggery: 2, coriander_powder: 2.5, salt: null, water: 340, fat: 27 }], b: ['https://rakskitchen.net/ulli-theeyal-recipe/', { onion: 80, tamarind: 8, coconut_fresh: 40, coriander_powder: 5, chilli_powder: 2.5, salt: null, water: null, fat: 34 }], fat: oil(1.5, 'coconut_oil'), loss: 22, how: 'Simmered until thick and dark: about 22% cooks off (assumed).', serve: small(120),
  }),
  pair('Injipuli', S, ['injipuli', 'inji puli', 'puli inji', 'inji curry', 'ginger pickle kerala', 'ginger tamarind pickle', 'इंजी पुली', 'ഇഞ്ചിപ്പുളി', 'புளி இஞ்சி'], {
    main: 'ginger', a: ['https://rakskitchen.net/kerala-puli-inji-recipe/', { ginger: 72, tamarind: 60, jaggery: 50, green_chilli: 20, chilli_powder: 2.5, salt: null, water: 240, fat: 54 }], b: ['https://www.jeyashriskitchen.com/puli-inji-recipe/', { ginger: 96, tamarind: null, jaggery: 39, green_chilli: 10, chilli_powder: 2.5, salt: null, water: 240, fat: 41 }], add: { salt: 8 }, fat: oil(1.3, 'sesame_oil'), moisture: 45, how: 'Boiled down to a thick relish: assumed 45% water.', refined: true, serve: [['tablespoon', { g: 18 }, '1 tablespoon', 'Assumed'], ['teaspoon', { g: 6 }, '1 teaspoon', 'Assumed']],
    note: 'Salt assumed, 8 g.',
  }),
  pair('Vellarikka kichadi', S, ['vellarikka kichadi', 'kichadi', 'kichadi kerala', 'cucumber kichadi', 'vellarikka pachadi', 'cucumber pachadi', 'kerala cucumber raita', 'वेल्लरिक्का किचड़ी', 'വെള്ളരിക്ക കിച്ചടി', 'வெள்ளரிக்காய் கிச்சடி'], {
    main: 'yogurt', a: ['https://www.sharmispassions.com/cucumber-kichadi-recipe/', { cucumber: 280, yogurt: 245, coconut_fresh: 20, salt: null, fat: 9 }], b: ['https://www.vegrecipesofindia.com/cucumber-pachadi-recipe/', { coconut_fresh: 20, cucumber: 200, yogurt: 123, salt: null, water: 98, fat: 7 }], fat: oil(1.6, 'coconut_oil'), loss: 8, how: 'Barely cooked: about 8% goes (assumed).', whole: true, serve: small(120),
  }),
  pair('Beetroot pachadi', S, ['beetroot pachadi', 'beetroot kichadi', 'beetroot raita', 'beet raita', 'beet pachadi', 'चुकंदर रायता', 'બીટ રાયતું', 'ബീറ്റ്റൂട്ട് പച്ചടി'], {
    main: 'yogurt', a: ['https://www.kothiyavunu.com/2009/08/beetroot-pachadi/', { beetroot: 136, coconut_fresh: 60, yogurt: 245, salt: null, fat: 5 }], fat: oil(1.8, 'coconut_oil'), loss: 8, how: 'About 8% cooks off the beetroot (assumed).', whole: true, serve: small(120),
  }),
  pair('Pineapple gojju', S, ['gojju', 'pineapple gojju', 'ananas gojju', 'menaskai', 'pineapple menaskai', 'hagalakayi gojju', 'bitter gourd gojju', 'गोज्जु', 'ಗೊಜ್ಜು', 'ಅನಾನಸ್ ಗೊಜ್ಜು'], {
    main: 'pineapple_raw', a: ['https://myfoodstory.com/pineapple-gojju/', { pineapple_raw: 660, jaggery: 39, coconut_fresh: 80, sesame: 27, urad_raw: 39, coriander_powder: 10, tamarind: 8, salt: 6, water: 480, fat: 27 }], fat: oil(1.6, 'coconut_oil'), loss: 20, how: 'About a fifth boils off (assumed).', whole: true, serve: bowl(150),
  }),
  pair('Tomato gojju', S, ['tomato gojju', 'tomato gojju without onion', 'thakkali gojju', 'tomato curry south indian', 'ಟೊಮೇಟೊ ಗೊಜ್ಜು'], {
    main: 'tomato', a: ['https://www.vidhyashomecooking.com/no-onion-no-garlic-tomato-gojju/', { tomato: 300, tuvar_raw: 2, jaggery: 13, tamarind: 1, coriander_powder: 6, chilli_powder: 3, salt: 4, water: 240, fat: 9 }], fat: oil(1.8), loss: 25, how: 'About a quarter boils off (assumed).', whole: true, serve: small(120), note: 'The recipe’s 1½ teaspoons of salt are counted as 4 g.',
  }),
  // ---- chicken, mutton and fish
  pair('Gongura chicken', C, ['gongura chicken', 'gongura chicken curry', 'gongura kodi', 'sorrel chicken', 'गोंगुरा चिकन', 'గోంగూర చికెన్', 'புளிச்ச கீரை சிக்கன்'], {
    main: 'chicken', a: ['https://www.archanaskitchen.com/recipe/gongura-chicken-curry-recipe-andhra-style-gongura-chicken', { chicken: 300, onion: 220, tomato: 100, gongura: 60, garlic: 18, ginger: 5, salt: null, water: 200, fat: 27 }], b: ['https://yummyindiankitchen.com/gongura-chicken-recipe-gongura-chicken-curry/', { chicken: 300, onion: 400, tomato: 200, gongura: 200, coriander_leaves: 4, salt: null, water: 120, fat: 41 }], fat: oil(1.6), loss: 20, how: GRAVY, serve: bowl(200), note: 'The first recipe’s water is assumed; a bunch of gongura is counted as 45 g of leaves.',
  }),
  pair('Gongura mutton', C, ['gongura mutton', 'gongura mamsam', 'gongura mutton curry', 'sorrel mutton', 'गोंगुरा मटन', 'గోంగూర మటన్'], {
    main: 'goat', a: ['https://www.sailusfood.com/gongura-mutton-mutton-cooked-in-red-sorrel-leaves', { goat: 770, onion: 440, gongura: 80, yogurt: 245, garlic: 12, ginger: 12, chilli_powder: 7, coriander_powder: 6, lemon_juice: 20, salt: null, water: 480, fat: 20 }], fat: oil(2), loss: 25, how: 'About a quarter of the pot cooks off (assumed).', serve: bowl(200), note: 'The water is assumed.',
  }),
  pair('Kerala chicken stew', C, ['chicken stew', 'kerala chicken stew', 'chicken ishtu', 'chicken ishtoo', 'nadan chicken stew', 'चिकन स्टू', 'ചിക്കൻ സ്റ്റ്യൂ', 'ચિકન સ્ટ્યૂ'], {
    main: 'chicken', a: ['https://happietrio.com/kerala-chicken-stew/', { chicken: 300, onion: 220, potato: 250, coconut_milk: 240, cashews: 10, salt: null, water: 120, fat: 14 }], b: ['https://www.pepperdelight.com/chicken-stew/', { chicken: 272, onion: 110, carrot: 64, potato: 75, peas: 36, coconut_milk: 270, water: 120, cashews: 6, salt: null, fat: 13 }], fat: oil(1.8, 'coconut_oil'), loss: 15, how: 'About 15% boils off (assumed).', serve: bowl(200), note: 'The second recipe’s thin coconut milk is counted as half water.',
  }),
  pair('Kerala mutton stew', C, ['mutton stew', 'kerala mutton stew', 'mutton ishtu', 'mutton ishtoo', 'lamb stew indian', 'मटन स्टू', 'മട്ടൺ സ്റ്റ്യൂ', 'મટન સ્ટ્યૂ'], {
    main: 'goat', a: ['https://myfoodstory.com/mutton-stew-ishtu-recipe/', { goat: 770, onion: 150, carrot: 72, potato: 250, green_beans: 44, coconut_milk: 360, ginger: 11, salt: 6, water: 360, fat: 20 }], b: ['https://www.pepperdelight.com/kerala-style-mutton-stew/', { goat: 385, onion: 150, carrot: 61, green_beans: 61, potato: 125, peas: 48, coconut_milk: 360, cashews: 9, salt: null, water: 240, fat: 13 }], fat: oil(1.8, 'coconut_oil'), loss: 18, how: GRAVY, serve: bowl(200),
  }),
  pair('Prawn roast', C, ['prawn roast', 'kerala prawn roast', 'chemmeen roast', 'shrimp roast', 'prawns roast', 'झींगा रोस्ट', 'ചെമ്മീൻ റോസ്റ്റ്'], {
    main: 'prawns', a: ['https://myfoodstory.com/kerala-prawn-roast/', { prawns: 400, onion: 80, garlic: 24, ginger: 4, coriander_powder: 4, chilli_powder: 2.5, salt: null, fat: 48 }], fat: oil(1.3, 'coconut_oil'), loss: 25, how: 'About a quarter cooks off (assumed).', serve: small(120),
  }),
  pair('Prawn ghee roast', C, ['prawn ghee roast', 'prawns ghee roast', 'yetti ghee roast', 'mangalorean prawn ghee roast', 'झींगा घी रोस्ट', 'ಸೀಗಡಿ ಘೀ ರೋಸ್ಟ್'], {
    main: 'prawns', a: ['https://theyummydelights.com/prawn-ghee-roast-manglorean-style/', { prawns: 400, yogurt: 15, lemon_juice: 15, coriander_powder: 10, red_chilli_dried: 12, tamarind: 8, garlic: 15, jaggery: 9, salt: null, fat: 51 }], b: ['https://www.archanaskitchen.com/recipe/prawn-ghee-roast-recipe', { prawns: 250, yogurt: 61, red_chilli_dried: 6, salt: null, water: 15, fat: 26 }], fat: oil(1.4, 'ghee'), loss: 25, how: 'About a quarter cooks off (assumed).', serve: small(120),
  }),
  pair('Squid fry', C, ['squid fry', 'squid chilli fry', 'squid roast', 'koonthal roast', 'koonthal fry', 'calamari fry', 'kanava fry', 'kanava varuval', 'squid masala', 'bondas fry', 'makul fry', 'स्क्विड फ्राई', 'കൂന്തൽ റോസ്റ്റ്', 'கணவாய் வறுவல்'], {
    main: 'squid', a: ['https://theyummydelights.com/squid-chilli-fry/', { squid: 500, onion: 220, tomato: 100, bell_pepper: 119, garlic: 12, soy_sauce: 5, tomato_ketchup: 17, vinegar: 3, spring_onion: 6, salt: null, fat: 25 }], fat: oil(1.6), loss: 32, how: 'Squid shrinks a lot: about 32% cooks off (assumed).', serve: small(120),
  }),
  pair('Squid ghee roast', C, ['squid ghee roast', 'mangalore squid ghee roast', 'calamari ghee roast', 'स्क्विड घी रोस्ट'], {
    main: 'squid', a: ['https://thetakeiteasychef.com/mangalore-squid-ghee-roast-recipe', { squid: 400, red_chilli_dried: 10, coriander_powder: 2.5, ginger: 5, garlic: 17, lime_juice: 15, jaggery: 7, salt: null, fat: 26 }], fat: oil(1.5, 'ghee'), loss: 32, how: 'Squid shrinks a lot: about 32% cooks off (assumed).', serve: small(120),
  }),
  pair('Sura puttu', C, ['sura puttu', 'meen puttu', 'fish puttu', 'shark puttu', 'fish bhurji', 'scrambled fish', 'मछली पुट्टू', 'சுறா புட்டு', 'மீன் புட்டு'], {
    main: 'fish_white', a: ['https://www.sharmispassions.com/sura-puttu-recipe-shredded-shark-fish/', { fish_white: 250, onion: 40, garlic: 9, coconut_fresh: 10, coriander_leaves: 1, salt: null, fat: 9 }], b: ['https://happietrio.com/fish-puttu-recipe-meen-puttu-shredded/', { fish_white: 500, onion: 110, garlic: 18, ginger: 5, coconut_fresh: 20, urad_raw: 4, salt: null, fat: 27 }], fat: oil(1.7), loss: 22, how: 'The fish is steamed, flaked and fried dry: about 22% is lost (assumed).', whole: true, serve: small(120), note: 'White fish is counted, not shark.',
  }),
  pair('Rava fish fry', C, ['rava fish fry', 'kane rava fry', 'kingfish fry', 'surmai fry', 'surmai rava fry', 'chonak fry', 'anjal fry', 'anjal rava fry', 'neymeen fry', 'fish rava fry', 'goan fish fry', 'सुरमई फ्राई', 'સુરમાઈ ફ્રાય', 'ಅಂಜಲ್ ಫ್ರೈ'], {
    main: 'fish_seer', a: ['https://theyummydelights.com/king-fish-fry-goan-style-recipe/', { fish_seer: 480, semolina: 42, rice_flour: 20, chilli_powder: 10, turmeric: 2, lemon_juice: 10, salt: null, fat: 40 }], b: ['https://theyummydelights.com/chonak-fry-goan-rava-fish-fry/', { fish_seer: 600, semolina: 42, chilli_powder: 8, turmeric: 2, lemon_juice: 10, salt: 6, fat: null }], fat: oil(1.5), loss: 20, how: 'About a fifth cooks off (assumed).', serve: [['slice', 0.25, '1 slice', 'Recipe A fries 4 slices']],
    note: 'A slice of fish is counted as 120 g; half the rava stays on the plate; the oil that stays is assumed (10 g a slice).',
  }),
];
