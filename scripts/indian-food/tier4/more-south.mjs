// Tier 4, third pass (2026-12-26): South Indian tiffin, snacks and rotis the list had missed. Two home recipes averaged
// (two-recipes.mjs); dishes made with bought idli or dosa batter use this library's own idli and dosa.
import { pair, plate, fried, friedRange, off } from '../two-recipes.mjs';

const T = 'South Indian tiffin';
const KUMAR = { cite: 'Kumar et al. 2019, onion pakoda: 22.33–32.33% total fat' };
const MIRCHI = off('9348629001024', 'Amba Foods Mirchi Wada', '18 g fat');
const VEGPAK = off('5010525348124', 'Vegetable Pakora', '14.3 g fat');
const GUPTA = { cite: 'Gupta et al. 2016, street-vendor snacks: total fat of bhatura 10.0–19.6%, samosa 25.43–29.62%, mathri 38.5–57.2%' };
const DRY = 'Assumed 3% water, as crisp packaged snacks.';
const bowl = ['serving', { g: 30 }, '1 small bowl (30 g)', 'Label serving size'];
const usda = (id, what, figures) => ({ cite: `USDA FoodData Central branded food ${id}, ${what}: ${figures} per 100 g` });
const home = (url, what = 'home recipe, weights only') => ({ cite: `${new URL(url).hostname.replace(/^www\./, '')} (${what})`, url });
const LIB = (what) => ({ cite: `This library’s own ${what}` });

export const DISHES = [
  pair('Murukku', T, ['murukku', 'muruku', 'thenkuzhal', 'mullu murukku', 'chakli south indian', 'butter murukku', 'jantikalu', 'chakkuli', 'முறுக்கு', 'मुरुक्कू'], {
    main: ['rice_flour', 'urad_raw', 'besan'],
    a: ['https://www.vegrecipesofindia.com/murukku-recipe/', { urad_raw: 40, rice_flour: 150, chilli_powder: 0.45, salt: 3, sesame: 3, ghee_in_dough: 40, water: 157.5 }], b: ['https://www.manusmenu.com/murukku-chakali', { rice_flour: 316, besan: 69, butter_unsalted: 9.4, salt: 3.75, chilli_powder: 1.8, water: 330 }],
    fat: friedRange(25, 28, 43, 'groundnut_oil'), moisture: 3, how: DRY, refined: true, saltOf: 'dry',
    serve: [['murukku', { g: 9 }, '1 small murukku', 'vegrecipesofindia.com: 32 from about 290 g'], bowl],
    src: [usda(429907, 'Murukku', '28 g fat'), usda(2440218, 'Murukku', '25 g fat'), off('8907003501485', 'Murukku', '43 g fat')],
  }),
  pair('Thattai', T, ['thattai', 'nippattu', 'chekkalu', 'thattu vadai', 'pappu chekkalu', 'appalu', 'rice crackers indian', 'தட்டை', 'ನಿಪ್ಪಟ್ಟು'], {
    main: 'rice_flour',
    a: ['https://www.subbuskitchen.com/thattai/', { rice_flour: 158, urad_raw: 3.75, chilli_powder: 1.8, salt: 4.5, chickpeas_raw: 18.75, butter_unsalted: 14.2 }], b: ['https://www.vidhyashomecooking.com/thattai/', { rice_flour: 237, urad_raw: 11.25, cumin: 4.2, sesame: 3, salt: 6, chilli_powder: 1.8, butter_unsalted: 28.4, chana_dal: 12.5, water: 180 }],
    fat: friedRange(23.1, 28.5, 32.9, 'groundnut_oil'), moisture: 3, how: DRY, refined: true, saltOf: 'dry',
    serve: [['thattai', { g: 15 }, '1 thattai', 'subbuskitchen.com: 15 from about 230 g'], bowl],
    src: [off('8907003508859', 'Thattai', '28.6 g fat'), off('8906095291915', 'Nippattu', '28.5 g fat'), off('4904059826405', 'Chekkalu', '23.1 g fat')],
  }),
  pair('Ribbon pakoda', T, ['ribbon pakoda', 'ribbon murukku', 'ola pakoda', 'ottu pakoda', 'nada thenkuzhal', 'ribbon sev', 'ரிப்பன் பக்கோடா'], {
    main: ['rice_flour', 'besan', 'chickpeas_raw'],
    a: ['https://www.vegrecipesofindia.com/ribbon-pakoda-recipe/', { chickpeas_raw: 70, red_chilli_dried: 1, cumin: 1.05, besan: 70, rice_flour: 100, salt: 6, sesame: 3, oil_in_dough: 27, water: 79.99 }], b: ['https://www.sharmispassions.com/ribbon-pakoda-recipe/', { rice_flour: 158, besan: 23, chickpeas_raw: 37.5, butter_unsalted: 14.2, chilli_powder: 1.8, sesame: 3, salt: null }],
    fat: friedRange(24, 28, 32, 'groundnut_oil'), moisture: 3, how: DRY, saltOf: 'dry',
    serve: [bowl], src: [off('8906169990003', 'Ribbon Pakoda', '28 g fat'), off('8906010368548', 'Ribbon Pakoda', '24 g fat')],
  }),
  pair('Kodubale', T, ['kodubale', 'kodbale', 'rave kodubale', 'ring murukku', 'chegodilu', 'chegodi', 'ಕೋಡುಬಳೆ'], {
    a: ['https://hebbarskitchen.com/mosaru-kodubale-recipe-curd-rings/', { yogurt: 122.5, water: 60, cumin: 2.1, coriander_leaves: 2, oil_in_dough: 4.5, salt: 3, rice_flour: 158 }],
    fat: friedRange(28.2, 32.5, 34.6, 'groundnut_oil'), moisture: 3, how: DRY, refined: true,
    serve: [['ring', 1 / 32, '1 ring'], bowl], src: [off('8906095290628', 'Kodubale', '32.5 g fat')],
  }),
  pair('Kara boondi', T, ['kara boondi', 'khara boondi', 'masala boondi', 'namkeen boondi', 'boondi namkeen', 'spicy boondi', 'karasev boondi', 'ಖಾರಾ ಬೂಂದಿ', 'காரா பூந்தி'], {
    main: ['besan', 'rice_flour'],
    a: ['https://www.vegrecipesofindia.com/kara-boondi-recipe/', { besan: 46, rice_flour: 9.9, baking_soda: 0.4, turmeric: 0.8, salt: 3, water: 90, oil_in_dough: 6.75, cashews: 21.6, peanuts: 18, chilli_powder: 0.45 }], b: ['https://rakskitchen.net/kara-boondi-recipe-easy-diwali-snacks-recipes/', { besan: 92, rice_flour: 79, baking_soda: 0.4, black_pepper: 13.8, garlic: 12, cashews: 12.8, peanuts: 18, ghee_in_dough: 4.3, salt: null, water: 120 }],
    fat: friedRange(33, 37, 40, 'groundnut_oil'), moisture: 3, how: DRY, saltOf: 'dry',
    serve: [bowl], src: [off('8908017753150', 'Kara Boondi', '37 g fat'), off('8901399017766', 'Kara Boondi', '37.9 g fat')],
  }),
  pair('Maddur vada', T, ['maddur vada', 'maddur vade', 'rava vada', 'maddur vadai', 'ಮದ್ದೂರು ವಡೆ'], {
    main: ['semolina', 'maida', 'rice_flour'],
    a: ['https://rakskitchen.net/maddur-vada-recipe/', { semolina: 250.5, maida: 62.5, rice_flour: 39.5, onion: 440, oil_in_dough_sunflower: 27.2, green_chilli: 4, ginger: 6, sesame: 9, cashews: 8.6, ghee_in_dough: 12.8, salt: null }], b: ['https://www.funfoodfrolic.com/maddur-vada-deep-fried-savoury-fritters/', { maida: 125, semolina: 167, rice_flour: 158, onion: 160, ginger: 6, green_chilli: 9.4, coriander_leaves: 2, oil_in_dough_sunflower: 81.6, chilli_powder: 1.8, water: 120, salt: null }],
    fat: friedRange(20.7, 25.4, 30), moisture: 20, how: 'Assumed 20% water: a flat vada fried crisp at the edge.', refined: true,
    serve: [['vada', { g: 45 }, '1 vada', 'rakskitchen.net: 14 from about 640 g']],
    note: 'Lower confidence: no label was found, so the fat is taken between packaged medu vada (20.7%) and thattai (28.5%).', src: [off('8904063209818', 'Haldiram’s Medu Vada', '20.7 g fat'), off('8907003508859', 'Thattai', '28.6 g fat')],
  }),
  pair('Goli baje', T, ['goli baje', 'golibaje', 'mangalore bajji', 'mangalore bonda', 'mysore bonda maida', 'mysore bajji maida', 'ಗೋಳಿಬಜೆ'], {
    main: ['maida', 'rice_flour'],
    a: ['https://www.vidhyashomecooking.com/goli-baje-mangalore-bajji-mangalore-bonda/', { maida: 125, rice_flour: 19.8, semolina: 3.48, sugar: 4.2, salt: 4.5, baking_soda: 1.15, yogurt: 245, green_chilli: 4, ginger: 6, coriander_leaves: 2 }], b: ['https://www.vegrecipesofindia.com/goli-baje-recipe-mangalore-bajji/', { maida: 125, rice_flour: 4.95, ginger: 2, green_chilli: 6, coriander_leaves: 2, coconut_fresh: 5, yogurt: 91.88, water: 60, sugar: 4.2, baking_soda: 1.15, salt: null }],
    fat: friedRange(10, 14.8, 19.6), moisture: 40, how: 'Assumed 40% water: a soft, airy maida fritter.', refined: true,
    serve: [['piece', { g: 22 }, '1 piece', 'Assumed'], ['plate', { g: 130 }, '1 plate (6 pieces)', 'Assumed']],
    note: 'Fat taken from street bhatura, the nearest fried yogurt-and-maida dough measured.', src: [GUPTA],
  }),
  pair('Mangalore buns', T, ['mangalore buns', 'mangalore bun', 'banana puri', 'banana buns', 'banana poori', 'mangaluru buns', 'ಮಂಗಳೂರು ಬನ್ಸ್'], {
    main: ['maida', 'atta'],
    a: ['https://hebbarskitchen.com/banana-buns-recipe-mangalore-buns/', { banana: 236, sugar: 37.8, yogurt: 61.25, cumin: 2.1, baking_soda: 2.3, salt: 3, maida: 312.5 }], b: ['https://mayuris-jikoni.com/2020/04/06/mangalore-buns-banana-puri/', { atta: 240, banana: 136, yogurt: 61.25, baking_soda: 1.15, sugar: 12.6, cumin: 2.1, salt: 1.5, ghee_in_dough: 4.3 }],
    fat: friedRange(10, 14.8, 19.6), moisture: 29, how: 'Puri’s 27.8% water, a little moister from the banana (assumed).', refined: true,
    serve: [['bun', 1 / 15, '1 bun']], note: 'Fat taken from street bhatura, the nearest fried soft dough measured.', src: [GUPTA],
  }),
  pair('Punugulu', T, ['punugulu', 'punugu', 'idli batter bonda', 'dosa batter bonda', 'పునుగులు'], {
    a: ['https://www.subbuskitchen.com/punugulu-idli-batter-fritters-recipe/', { '@idli': 420, semolina: 10, rice_flour: 30, green_chilli: 5, ginger: 3, cumin: 2, coriander_leaves: 4, salt: null }],
    fat: friedRange(10, 14.8, 20.7), moisture: 42, how: 'Assumed 42% water, between idli and medu vada.', refined: true,
    serve: [['piece', { g: 14 }, '1 piece', 'Assumed'], ['plate', { g: 140 }, '1 plate (10 pieces)', 'Assumed']],
    note: 'Two cups of idli batter are counted as the 420 g of idli they would steam into. Fat from street bhatura and packaged medu vada.', src: [GUPTA, LIB('idli')],
  }),
  pair('Pazham pori', T, ['pazham pori', 'pazhampori', 'ethakka appam', 'banana fritters', 'banana fritter', 'kela bhajiya', 'kela na bhajiya', 'kerala banana fritters', 'പഴംപൊരി', 'કેળા ના ભજીયા'], {
    a: ['https://www.vegrecipesofindia.com/pazham-pori-recipe-ethakka-appam/', { banana: 300, maida: 62.5, rice_flour: 9.9, sugar: 12.6, turmeric: 0.4, baking_soda: 0.4, water: 79.99 }],
    fat: friedRange(9.7, 14.3, 22.33), moisture: 45, how: 'Assumed 45% water: ripe banana (75%) in a thin sweet batter.', refined: true,
    serve: [['piece', 1 / 8, '1 piece']], note: 'Fat from a packaged vegetable pakora, the nearest battered snack measured.', src: [VEGPAK, KUMAR],
  }),
  pair('Raw banana bajji', T, ['vazhakkai bajji', 'raw banana bajji', 'plantain bajji', 'aratikaya bajji', 'kacha kela bhajiya', 'kacha kela na bhajiya', 'balekai bajji', 'வாழைக்காய் பஜ்ஜி', 'કાચા કેળા ના ભજીયા'], {
    main: ['besan', 'rice_flour'],
    a: ['https://rakskitchen.net/vazhakkai-bajji-how-to-make-bajji/', { raw_banana: 130, besan: 46, rice_flour: 39.5, cornstarch: 2.7, baking_soda: 1.2, chilli_powder: 1.8, ghee_in_dough: 4.3, oil_in_dough_sunflower: 13.6, salt: null, water: 80 }], b: ['https://www.jeyashriskitchen.com/vazhakkai-bajji-recipe/', { raw_banana: 130, besan: 46, rice_flour: 19.8, chilli_powder: 1.8, baking_soda: 1.15, salt: null, water: 70 }],
    fat: friedRange(14.3, 18, 27.33), moisture: 42, how: 'Assumed 42% water: thin slices in a besan coat.',
    serve: [['bajji', { g: 22 }, '1 bajji', 'Assumed'], ['plate', { g: 110 }, '1 plate (5 bajji)', 'Assumed']],
    note: 'Fat from a packaged mirchi vada (18%), the same coat on a vegetable.', src: [MIRCHI, KUMAR],
  }),
  plate('Cheese dosa', T, ['cheese dosa', 'garlic cheese dosa', 'chilli cheese dosa', 'cheese plain dosa', 'चीज़ डोसा', 'ચીઝ ઢોસા'], {
    parts: [['@plain-dosa', 380], ['cheese_processed', 85], ['garlic', 30], ['spring_onion', 50], ['chilli_powder', 2]], unit: 'dosa', n: 5,
    src: [home('https://rakskitchen.net/garlic-cheese-dosa-recipe/', 'home recipe, topping weights only'), LIB('plain dosa, five large ones of 76 g')],
  }),
  plate('Paneer dosa', T, ['paneer dosa', 'paneer masala dosa', 'paneer bhurji dosa', 'पनीर डोसा', 'પનીર ઢોસા'], {
    parts: [['@plain-dosa', 608], ['paneer', 238], ['onion', 70], ['tomato', 100], ['cashews', 17], ['green_chilli', 4], ['ginger', 3], ['turmeric', 1], ['cumin', 1], ['salt', 4.5]],
    fat: { type: 'sunflower_oil', g: 14, heavy_factor: 2 }, unit: 'dosa', n: 8, loss: 4, how: 'The filling loses about 4% (assumed).',
    src: [home('https://www.cookwithmanali.com/paneer-dosa/', 'home recipe, filling weights only'), LIB('plain dosa, eight large ones of 76 g')],
  }),
  pair('Set dosa', T, ['set dosa', 'sponge dosa', 'set dosai', 'davangere benne dosa', 'benne dosa', 'poha dosa', 'attukula dosa', 'ಸೆಟ್ ದೋಸೆ'], {
    main: 'parboiled_rice',
    a: ['https://www.subbuskitchen.com/set-dosa-recipe/', { parboiled_rice: 370, poha: 75, urad_raw: 103.5, fenugreek_seed: 2.78, salt: 12, fat: 27.2, water: 620 }], b: ['https://www.vegrecipesofindia.com/set-dosa-recipe-sponge-dosa/', { parboiled_rice: 200, poha: 50, urad_raw: 26, fenugreek_seed: 0.15, water: 540, sugar: 1.05, baking_soda: 1.15 }],
    fat: { type: 'sunflower_oil' }, moisture: 50, how: 'Assumed 50% water: soft and spongy, between dosa and idli.', refined: true,
    serve: [['dosa', { g: 65 }, '1 set dosa', 'Assumed'], ['set', { g: 195 }, '1 set (3 dosa)', 'Assumed']],
  }),
  pair('Ragi dosa', T, ['ragi dosa', 'finger millet dosa', 'kezhvaragu dosai', 'nachni dosa', 'millet dosa', 'ராகி தோசை', 'ರಾಗಿ ದೋಸೆ'], {
    main: 'ragi_flour',
    a: ['https://rakskitchen.net/ragi-dosa-batter-recipe/', { ragi_flour: 240, urad_raw: 103.5, fenugreek_seed: 1.85, salt: null, water: 330, fat: 27 }], b: ['https://www.vegrecipesofindia.com/ragi-dosa-recipe/', { parboiled_rice: 200, urad_raw: 100, poha: 18.75, ragi_flour: 170, fenugreek_seed: 0.93, water: 300, fat: 27 }],
    fat: { type: 'sunflower_oil' }, moisture: 40, how: 'Assumed 40% water, a little softer than rice dosa.', whole: true,
    serve: [['dosa', { g: 50 }, '1 dosa', 'Assumed as plain dosa']],
    note: 'Oil "as required" in both: ½ tsp a dosa assumed. USDA has no ragi, so plain millet flour stands in: real ragi has far more calcium.',
  }),
  pair('Ragi mudde', 'Breads', ['ragi mudde', 'ragi ball', 'ragi balls', 'ragi kali', 'ragi sangati', 'ragi sankati', 'finger millet balls', 'ರಾಗಿ ಮುದ್ದೆ', 'రాగి సంకటి'], {
    a: ['https://www.sharmispassions.com/ragi-mudde-recipe-ragi-kali-recipe/', { ragi_flour: 65, salt: null, water: 360 }],
    fat: null, moisture: 70, how: 'Assumed 70% water, as stiff cooked millet.', whole: true,
    serve: [['ball', { g: 200 }, '1 ball', 'Assumed: a fist-sized ball']],
    note: 'USDA has no ragi, so plain millet flour stands in: real ragi has far more calcium.', src: [{ cite: 'USDA SR Legacy, millet, cooked: 71% water' }],
  }),
  pair('Ragi roti', 'Breads', ['ragi roti', 'nachni roti', 'nachni bhakri', 'finger millet roti', 'ragi chapati', 'ragi rotti', 'nachni ki roti', 'नाचणी भाकरी', 'ರಾಗಿ ರೊಟ್ಟಿ'], {
    main: 'ragi_flour',
    a: ['https://www.funfoodfrolic.com/ragi-rotti-finger-millet-flatbread/', { ragi_flour: 120, fat: 8.6, salt: 1.5, water: 240 }], b: ['https://www.cookwithmanali.com/ragi-roti/', { ragi_flour: 75, water: 120, fat: 6, salt: 0.4 }],
    fat: { type: 'ghee' }, moisture: 38, how: 'Assumed 38% water, as rotlo.', whole: true,
    serve: [['roti', 1 / 4, '1 roti']], note: 'Ghee: ½ tsp a roti assumed. USDA has no ragi, so plain millet flour stands in: real ragi has far more calcium.',
  }),
  pair('Akki roti', 'Breads', ['akki roti', 'akki rotti', 'rice flour roti', 'chawal ki roti', 'chokha no rotlo', 'chokha na rotla', 'rice roti', 'tandlachi bhakri', 'ಅಕ್ಕಿ ರೊಟ್ಟಿ', 'ચોખા નો રોટલો'], {
    main: 'rice_flour',
    a: ['https://www.subbuskitchen.com/akki-roti-recipe-rice-flour-roti-recipe/', { rice_flour: 158, cumin: 2.1, green_chilli: 8, coconut_fresh: 10, ginger: 2, carrot: 27.5, onion: 110, coriander_leaves: 4, salt: null, fat: 18, water: 190 }], b: ['https://www.vegrecipesofindia.com/akki-roti-recipe/', { onion: 80, carrot: 120, coriander_leaves: 10, rice_flour: 225, ginger: 3, green_chilli: 10, cumin: 2.1, coconut_fresh: 26.66, water: 160.01, salt: null, fat: 18 }],
    fat: { type: 'sunflower_oil' }, moisture: 42, how: 'Assumed 42% water: a thick rice roti with vegetables.', refined: true,
    serve: [['roti', 1 / 4, '1 roti']], note: 'Oil "as required" in both: 1 tsp a roti assumed.',
  }),
  plate('Podi idli', T, ['podi idli', 'mini podi idli', 'ghee podi idli', 'gunpowder idli', 'பொடி இட்லி'], {
    parts: [['@idli', 340], ['@idli-podi', 21], ['mustard_seed', 1]], fat: { type: 'sesame_oil', g: 14, heavy_factor: 2 }, n: 3,
    note: 'Oil: 1 tsp a plate, between the recipe’s ½ tbsp for three and a restaurant’s ghee.',
    src: [home('https://www.vegrecipesofindia.com/podi-idli-recipe/'), LIB('idli and idli podi')],
  }),
  pair('Kanchipuram idli', T, ['kanchipuram idli', 'kancheepuram idli', 'kovil idli', 'kanjipuram idly', 'காஞ்சிபுரம் இட்லி'], {
    main: ['parboiled_rice', 'rice'],
    a: ['https://www.vegrecipesofindia.com/kanchipuram-idli-recipe/', { rice: 120, parboiled_rice: 120, water: 520, urad_raw: 120, fenugreek_seed: 0.3, salt: 6, chana_dal: 12.5, dry_ginger: 0.45, fat: 13.6, black_pepper: 1.15, cumin: 1.05, cashews: 14.4 }], b: ['https://hebbarskitchen.com/kanchipuram-idli-recipe-kovil-idli/', { parboiled_rice: 185, rice: 185, methi_leaves: 0.16, urad_raw: 207, fat: 27.2, cumin: 1.05, black_pepper: 2.3, cashews: 8, dry_ginger: 0.9, salt: 6, water: 700 }],
    fat: { type: 'sesame_oil' }, moisture: 56, how: 'As idli (about 57%), with oil and nuts in the batter.', refined: true,
    serve: [['idli', { g: 45 }, '1 idli', 'Assumed, a little bigger than plain idli']],
  }),
  pair('Idli upma', T, ['idli upma', 'idly upma', 'leftover idli upma', 'chilli idli', 'இட்லி உப்புமா'], {
    main: '@idli',
    a: ['https://rakskitchen.net/idli-upma-recipe-easy-south-indian-idli-upma/', { onion: 110, green_chilli: 16, carrot: 24, ginger: 2, salt: 0.75, fat: 13.6, mustard_seed: 1, urad_raw: 4.3, chana_dal: 12.5, '@idli': 228 }], b: ['https://www.subbuskitchen.com/idli-upma/', { onion: 110, chilli_powder: 3.6, turmeric: 0.75, salt: 3, fat: 4.5, mustard_seed: 2, urad_raw: 2.15, chana_dal: 2.1, green_chilli: 4, '@idli': 456 }],
    fat: { type: 'coconut_oil' }, loss: 7, how: 'Crumbled idli warmed through: about 7% lost (assumed).', refined: true,
    serve: [['plate', 1 / 2, '1 plate']], note: 'Idli counted at 38 g each.', src: [LIB('idli')],
  }),
  pair('Semiya upma', T, ['semiya upma', 'vermicelli upma', 'sevai upma', 'seviyan upma', 'namkeen seviyan', 'sev upma', 'vermicelli pulao', 'सेवई उपमा', 'சேமியா உப்புமா', 'સેવ ઉપમા'], {
    main: 'vermicelli',
    a: ['https://maayeka.com/2013/02/vermicelli-upma-sevai-upma.html', { vermicelli: 110, water: 300, peas: 27, tomato: 100, chilli_powder: 1.5, ginger: 1, lemon_juice: 7.5, salt: 6, turmeric: 1.5, fat: 20.4, mustard_seed: 2, urad_raw: 4.3, cashews: 8.6, green_chilli: 8, bell_pepper: 26 }], b: ['https://www.vidhyashomecooking.com/appas-semiya-upma/', { fat: 19.2, mustard_seed: 2, cumin: 2.1, urad_raw: 2.15, chana_dal: 2.1, green_chilli: 8, water: 480, salt: 7.5, vermicelli: 220, coconut_fresh: 20, coriander_leaves: 0.6 }],
    fat: { type: 'sunflower_oil' }, loss: 18, how: 'The vermicelli takes up the water; about 18% boils off (assumed).', refined: true,
    serve: [['plate', 1 / 2, '1 plate'], ['katori', { g: 150 }, '1 katori (200 ml)', 'Assumed as upma']],
    note: 'The second recipe’s 4 cups of water are for a wetter upma: half counted.',
  }),
  pair('Bread upma', T, ['bread upma', 'masala bread', 'bread poha', 'bread usli', 'vaghareli bread', 'ब्रेड उपमा', 'વઘારેલી બ્રેડ'], {
    main: 'white_bread',
    a: ['https://simpleindianmeals.com/bread-upma/', { white_bread: 216, fat: 27.2, mustard_seed: 2, cashews: 34.25, green_chilli: 6, onion: 160, ginger: 6, peas: 36.25, carrot: 32, salt: 6, turmeric: 1.5, chilli_powder: 0.9, sugar: 4.2, tomato: 180, water: 22.5, lemon_juice: 15, coriander_leaves: 2 }], b: ['https://aromaticessence.co/bread-upma/', { fat: 27.2, mustard_seed: 2, chana_dal: 4.2, urad_raw: 4.3, peanuts: 18, cashews: 8.6, onion: 160, green_chilli: 10, ginger: 2, garlic: 2.8, tomato: 300, salt: 1.5, turmeric: 0.75, red_chilli_dried: 0.77, sugar: 2.1, water: 70, white_bread: 175, coriander_leaves: 4, lemon_juice: 7.5 }],
    fat: { type: 'sunflower_oil' }, loss: 14, how: 'The onion-tomato masala cooks down: about 14% lost (assumed).', refined: true,
    serve: [['plate', 1 / 4, '1 plate']],
  }),
  pair('Rava khichdi', T, ['rava khichdi', 'rava kichadi', 'rava kichdi', 'sooji khichdi', 'semolina khichdi', 'ரவா கிச்சடி'], {
    main: 'semolina',
    a: ['https://www.subbuskitchen.com/rava-kichadi/', { semolina: 167, water: 720, salt: 9, turmeric: 0.75, coriander_leaves: 8, fat: 52.8, green_beans: 25, carrot: 32, potato: 125, peas: 36.25, onion: 110, tomato: 100, mustard_seed: 2, chana_dal: 12.5, green_chilli: 12, ginger: 6, cashews: 8.6 }], b: ['https://www.sharmispassions.com/rava-kichadi-recipe/', { semolina: 167, fat: 52.8, onion: 80, tomato: 90, carrot: 32, peas: 48.33, green_beans: 25, turmeric: 0.75, water: 720, coriander_leaves: 1, lemon_juice: 5, mustard_seed: 2, chana_dal: 6.25, urad_raw: 2.15, green_chilli: 50, ginger: 6, cashews: 16, salt: null }],
    fat: { type: 'ghee' }, loss: 14, how: 'As rava upma: about 14% of the water steams off (assumed).', refined: true,
    serve: [['katori', { g: 170 }, '1 katori (200 ml)', 'Assumed as upma'], ['plate', 1 / 4, '1 plate']],
    note: 'Half of the fat in these recipes is oil; it is all entered as ghee.',
  }),
  pair('Kothu parotta', T, ['kothu parotta', 'kottu parotta', 'kothu porotta', 'egg kothu parotta', 'kottu roti', 'kothu roti', 'chilli parotta', 'கொத்து பரோட்டா'], {
    a: ['https://www.sharmispassions.com/egg-kothu-parotta-recipe/', { '@malabar-parotta': 95, egg: 50, onion: 70, tomato: 70, ginger: 2.5, garlic: 2.5, turmeric: 0.2, chilli_powder: 1.3, black_pepper: 0.5, coriander_leaves: 1, fennel_seed: 1, green_chilli: 4, salt: null, fat: 13.6 }],
    fat: { type: 'sunflower_oil' }, loss: 15, how: 'Chopped and fried on a hot griddle: about 15% lost (assumed).', refined: true,
    serve: [['plate', 1, '1 plate']], src: [LIB('Malabar parotta, two small ones')],
  }),
  pair('Poori masala', 'Sambar, rasam and sides', ['poori masala', 'puri masala', 'potato masala', 'dosa masala', 'aloo masala', 'puri bhaji sabzi', 'poori kizhangu', 'masala for dosa', 'பூரி மசாலா', 'पूरी मसाला'], {
    main: 'potato', a: ['https://www.vegrecipesofindia.com/poori-bhaji/', { potato: 500, onion: 160, green_chilli: 3.1, mustard_seed: 2, cumin: 2.1, urad_raw: 6.45, water: 79.99, turmeric: 1.5, coriander_leaves: 8, ginger: 2, fat: 34, salt: null }], b: ['https://www.sharmispassions.com/poori-masala-recipe/', { potato: 625, onion: 110, tomato: 100, fat: 13.6, mustard_seed: 2, chana_dal: 2.1, ginger: 1.5, green_chilli: 4, salt: null, water: null }],
    fat: { type: 'sunflower_oil' }, loss: 10, how: 'Boiled potato simmered in a little water: about 10% lost (assumed).', whole: true,
    serve: [['katori', { g: 170 }, '1 katori (200 ml)', 'Assumed'], ['serving', 1 / 4, '1 serving']],
  }),
  pair('Chickpea sundal', T, ['sundal', 'chana sundal', 'chickpea sundal', 'konda kadalai sundal', 'channa sundal', 'navratri sundal', 'kadalai sundal', 'சுண்டல்', 'સુંદલ'], {
    a: ['https://holycowvegan.net/sundal/', { garlic: 12, cumin: 2.1, fat: 4.5, mustard_seed: 2, urad_raw: 4.3, coriander_powder: 0.9, turmeric: 1.5, paprika: 2.3, kabuli_chana: 221.4, coconut_fresh: 10, coriander_leaves: 2, salt: null }],
    fat: { type: 'coconut_oil', g: 9, heavy_factor: 2 }, loss: 5, water: 270, how: 'Boiled chickpeas tempered for a few minutes: about 5% lost (assumed).', whole: true,
    serve: [['katori', { g: 130 }, '1 katori (200 ml)', 'Assumed as other dry kathol']],
    note: 'Oil: 2 tsp for four, between this recipe’s 1 tsp and the 1 tbsp usual for sundal.', src: [{ cite: 'USDA SR Legacy, chickpeas, cooked, boiled' }],
  }),
  pair('Unniyappam', T, ['unniyappam', 'unni appam', 'nei appam', 'neyyappam', 'karayappam', 'sweet appam', 'ഉണ്ണിയപ്പം', 'நெய் அப்பம்'], {
    main: 'rice',
    a: ['https://www.vegrecipesofindia.com/unniyappam-recipe/', { rice: 200, coconut_fresh: 15, banana: 175, sesame: 3, jaggery: 100, water: 60, cardamom: 0.7, cumin: 1.05, dry_ginger: 0.9, baking_soda: 1.15, oil_in_dough_sunflower: 3.38 }], b: ['https://hebbarskitchen.com/unniyappam-recipe-unniappam-neyyappam/', { rice: 185, banana: 200, cardamom: 0.6, jaggery: 150, water: 30, ghee_in_dough: 12.8, coconut_fresh: 10, dry_ginger: 0.45, sesame: 3, baking_soda: 1.15, salt: 0.4 }],
    fat: friedRange(7, 12, 18, 'coconut_oil'), moisture: 24, how: 'Assumed 24% water: the label’s 380 kcal per 100 g leaves about this much.', refined: true,
    serve: [['piece', 1 / 28, '1 unniyappam']], src: [off('0664648120157', 'Daily Delight Unniyappam', '12 g fat, 380 kcal')],
  }),
  pair('Dahi kebab', 'Street food and chaat', ['dahi kebab', 'dahi ke kabab', 'dahi ke kebab', 'dahi kabab', 'curd kebab', 'hung curd kebab', 'दही के कबाब', 'દહીં કબાબ'], {
    main: 'greek_yogurt',
    a: ['https://www.vegrecipesofindia.com/dahi-ke-kabab-recipe/', { greek_yogurt: 375, besan: 29, onion: 20, ginger: 1, green_chilli: 1.55, coriander_leaves: 1, cumin: 1.05, black_pepper: 0.57, salt: 3 }], b: ['https://aromaticessence.co/dahi-ke-kabab/', { greek_yogurt: 500, besan: 11.6, chilli_powder: 0.9, cardamom: 1, cinnamon: 0.65, cloves: 0.53, cashews: 45.67, raisins: 22.5, dry_ginger: 0.9, coriander_leaves: 2, onion: 20, green_chilli: 3.1, salt: null, bread_crumbs_dry: 30 }],
    fat: friedRange(8, 12, 20), moisture: 60, how: 'Assumed 60% water: hung curd is about 80% before frying.',
    serve: [['kebab', { g: 45 }, '1 kebab', 'Assumed']],
    note: 'Hung curd counted as Greek yogurt. Shallow-frying fat assumed, as hara bhara kabab.', src: [off('0797677713004', 'Hara Bhara Kabab', '5.9 g fat')],
  }),
  pair('Sprouts salad', 'Street food and chaat', ['sprouts salad', 'moong sprouts salad', 'sprouts chaat', 'mung bean sprouts salad', 'moong chaat', 'sprout chaat', 'fangavela mag nu salad', 'स्प्राउट्स सलाद', 'સ્પ્રાઉટ્સ સલાડ'], {
    main: 'moong_sprouts',
    a: ['https://rakskitchen.net/moong-sprouts-salad-recipe-green-moong-sprouts-salad/', { onion: 40, tomato: 45, carrot: 27.5, lemon_juice: 47, coriander_leaves: 1, salt: null, moong_sprouts: 208 }], b: ['https://www.vegrecipesofindia.com/moong-sprouts-salad-recipe/', { onion: 46.66, tomato: 75, green_chilli: 2.33, paprika: 0.57, lemon_juice: 99, sweet_potato: 65, coriander_leaves: 1.5, moong_sprouts: 208 }],
    fat: null, loss: 0, how: 'Tossed raw: nothing cooks off.', whole: true, cold: true,
    serve: [['katori', { g: 120 }, '1 katori (200 ml)', 'Assumed'], ['plate', 1 / 2, '1 plate']],
  }),
];
