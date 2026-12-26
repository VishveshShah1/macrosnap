// Tier 1, third pass (2026-12-26): namkeen, the dry snacks bought by the packet. Weights are the mean of two home
// recipes where two were found; the fat is always the packets' own, and the water is what their labels leave over.
import { COOK, pair, friedRange, off } from '../two-recipes.mjs';

const nut = 'groundnut_oil';
const DRY = 'Assumed 3% water, as crisp packaged farsan: the labels’ protein, fat, carbohydrate and salt add up to about 97 g per 100 g.';
const bowl = ['serving', { g: 30 }, '1 small bowl (30 g)', 'Label serving size'];
const katori = (g) => ['katori', { g }, '1 katori', 'Assumed: 200 ml of a loose namkeen'];
const usda = (id, what, figures) => ({ cite: `USDA FoodData Central branded food ${id}, ${what}: ${figures} per 100 g` });

/** A packaged snack of one or two foods: the label settles the fat, so no recipe is needed. */
const packet = (name, group, aliases, { batch, fat, moisture, serve, note, src, whole }) => ({
  id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
  name, aliases, group, processing: whole ? 'whole' : 'processed',
  batch, cook: COOK(true), fat,
  yield: { water_g: 0, moisture_pct: moisture, how: `Assumed ${moisture}% water, as the label’s nutrients leave over.` },
  servings: serve.map(([unit, amount, label, source]) => ({ unit, label, g: amount.g, source })),
  ...(note ? { estimated: note } : {}), sources: src,
});

export const DISHES = [
  pair('Nylon sev', 'Nasto', ['nylon sev', 'fine sev', 'barik sev', 'jhini sev', 'zini sev', 'zero sev', 'bhel sev', 'omapodi', 'oma podi', 'નાયલોન સેવ', 'झीनी सेव', 'ઝીણી સેવ'], {
    main: 'besan',
    a: ['https://www.vidhyashomecooking.com/omapodi-ajwain-flavored-nylon-sev/', { besan: 253, rice_flour: 19.8, chilli_powder: 0.9, salt: 6, water: 120, butter_unsalted: 9 }], b: ['https://www.vegrecipesofindia.com/besan-sev-recipe/', { besan: 92, turmeric: 0.38, chilli_powder: 0.9, salt: 3, baking_soda: 0.4, oil_in_dough: 27.2, water: 30 }],
    fat: friedRange(36, 40.4, 44, nut), moisture: 3, how: DRY,
    serve: [['tablespoon', { g: 4 }, '1 tablespoon', 'Assumed'], bowl, katori(40)], src: [off('8904004402162', 'Haldiram’s Nylon Sev', '40.4 g fat')],
  }),
  pair('Aloo bhujia', 'Nasto', ['aloo bhujia', 'alu bhujia', 'aloo sev', 'potato sev', 'potato bhujia', 'batata sev', 'bateta ni sev', 'आलू भुजिया', 'આલુ સેવ', 'બટેટા સેવ'], {
    main: ['potato', 'besan'],
    a: ['https://www.vegrecipesofindia.com/potato-sev-recipe-aloo-sev/', { potato: 250, mint: 1.7, besan: 100, turmeric: 0.75, chilli_powder: 0.9 }], b: ['https://hebbarskitchen.com/aloo-bhujia-recipe-aloo-ki-bhujia/', { potato: 125, besan: 138, rice_flour: 39.5, red_chilli_dried: 0.77, turmeric: 0.75, cumin: 1.05, salt: 4.5, oil_in_dough: 9 }],
    fat: friedRange(37.9, 39.6, 44, nut), moisture: 3, how: DRY,
    serve: [bowl, katori(45)], src: [off('8904063214393', 'Haldiram’s Aloo Bhujia', '38.1 g fat'), { cite: 'Gupta et al. 2016, bhujia: 39.6% total fat' }],
  }),
  packet('Bikaneri bhujia', 'Nasto', ['bikaneri bhujia', 'bhujia', 'bhujia sev', 'moth bhujia', 'bikaneri sev', 'bikaner bhujia', 'भुजिया', 'बीकानेरी भुजिया', 'ભુજિયા', 'haldiram bhujia', 'haldirams bhujia'], {
    batch: [['moth_beans', 70], ['besan', 30], ['salt', 2.6], ['black_pepper', 1], ['chilli_powder', 0.8]],
    fat: friedRange(35, 39.6, 45, nut), moisture: 3, serve: [bowl, katori(45)],
    note: 'No home recipe was found: the flours (70% moth, 30% gram) follow the packets’ ingredient order; the fat is measured.',
    src: [{ cite: 'Gupta et al. 2016, bhujia: 39.6% total fat' }, off('8904063214393', 'Haldiram’s Aloo Bhujia', '38.1 g fat, for comparison')],
  }),
  pair('Mixture', 'Nasto', ['south indian mixture', 'madras mixture', 'kerala mixture', 'navratan mixture', 'namkeen', 'mix namkeen', 'mixed namkeen', 'spicy mixture', 'मिक्सचर', 'नमकीन', 'નમકીન'], {
    main: ['besan', 'rice_flour'],
    a: ['https://www.vegrecipesofindia.com/south-indian-mixture-recipe/', { besan: 166, rice_flour: 110, peanuts: 37, cashews: 40, chickpeas_raw: 38, poha: 19, sev: 80, chilli_powder: 4, turmeric: 1, salt: 9 }],
    b: ['https://hebbarskitchen.com/bombay-mixture-namkeen-recipe/', { besan: 184, rice_flour: 79, turmeric: 2.25, red_chilli_dried: 0.78, salt: 9, oil_in_dough: 27, masoor_dal: 40, peanuts: 27, cashews: 34.25 }],
    fat: friedRange(33, 36.2, 42.9, nut), moisture: 3, how: DRY,
    serve: [bowl, katori(45)], note: 'The first recipe’s two cups of omapodi are counted as 80 g of sev; the second’s masoor is counted at the part it uses.',
    src: [usda(429609, 'Madras Mixture', '36.2 g fat'), usda(2044954, 'Kerala Mixture', '42.9 g fat')],
  }),
  packet('Bombay mix', 'Nasto', ['bombay mix', 'mumbai mix', 'chanachur', 'khatta meetha', 'khatta meetha namkeen', 'khatta mitha', 'gujarati mix', 'gujarati mixture', 'punjabi tadka namkeen', 'खट्टा मीठा', 'ખટ્ટા મીઠા'], {
    batch: [['besan', 45], ['peanuts', 18], ['chickpeas_raw', 14], ['peas', 0.1], ['rice_flour', 8], ['poha', 10], ['sugar', 3], ['raisins', 2], ['salt', 2.4], ['chilli_powder', 1.2], ['turmeric', 0.5], ['coriander_powder', 1]],
    fat: friedRange(25.7, 31, 35.7, nut), moisture: 4, serve: [bowl, katori(50)],
    note: 'The parts are assumed from the packets’ ingredient order; the fat is the mean of five labels.',
    src: [usda(2051172, 'Bombay Mix', '33.3 g fat'), usda(1032627, 'Bombay Mix', '25.7 g fat'), off('5000436850816', 'Bombay Mix', '30.6 g fat')],
  }),
  pair('Masala peanuts', 'Nasto', ['masala peanuts', 'masala sing', 'masala shing', 'masala singdana', 'sing bhujia', 'besan peanuts', 'coated peanuts', 'congress kadlekai', 'masala groundnuts', 'મસાલા સિંગ', 'સિંગ ભુજિયા', 'मसाला मूंगफली'], {
    main: 'peanuts',
    a: ['https://www.vegrecipesofindia.com/peanut-masala/', { peanuts: 160, besan: 30, rice_flour: 20, chilli_powder: 2.7, cumin: 2.1, coriander_powder: 0.9, fennel_seed: 1, turmeric: 0.75, ginger: 0.63, garlic: 0.63, salt: 3, lemon_juice: 10, black_pepper: 0.57, sugar: 0.65 }], b: ['https://www.spiceupthecurry.com/masala-peanuts/', { peanuts: 146, besan: 23, cornstarch: 8, rice_flour: 14.85, baking_soda: 0.57, turmeric: 0.38, chilli_powder: 0.9, black_pepper: 1.15, water: 22.5, salt: null }],
    fat: friedRange(39, 40.5, 42.9, nut), moisture: 3, how: DRY, whole: true, note: 'The peanuts alone bring 39% fat here: home recipes use a thinner coat than the 38% packet.',
    serve: [['handful', { g: 28 }, '1 handful (28 g)', 'Label serving size'], katori(110)],
    src: [off('8906010368555', 'Masala Peanuts', '38 g fat'), off('0011433136112', 'Masala Peanuts', '42.9 g fat')],
  }),
  packet('Khari sing', 'Nasto', ['khari sing', 'khari shing', 'roasted peanuts', 'salted peanuts', 'shekeli sing', 'sekeli sing', 'bharuchi sing', 'moongfali', 'mungfali', 'singdana', 'ખારી સિંગ', 'मूंगफली', 'શેકેલી સિંગ'], {
    batch: [['peanuts_roasted', 100, 'none'], ['salt', 1.6]], fat: null, moisture: 2, whole: true,
    serve: [['handful', { g: 28 }, '1 handful (28 g)', 'Label serving size'], katori(110)],
    src: [{ cite: 'USDA SR Legacy, peanuts, all types, dry-roasted' }, { cite: 'Salt assumed 1.6%, as salted peanut labels (about 600 mg sodium per 100 g)' }],
  }),
  packet('Roasted chana', 'Nasto', ['roasted chana', 'shekela chana', 'sekela chana', 'bhuna chana', 'bhuna chana dal', 'chana sing', 'sing chana', 'dalia namkeen', 'roasted gram', 'roasted chickpeas', 'futana', 'phutana', 'શેકેલા ચણા', 'ભુંગળા ચણા', 'भुना चना'], {
    batch: [['chickpeas_raw', 100], ['salt', 1.2], ['turmeric', 0.3]], fat: null, moisture: 5, whole: true,
    serve: [['handful', { g: 28 }, '1 handful (28 g)', 'Label serving size'], katori(110)],
    note: 'USDA has no roasted chana: these are raw chickpeas dried to 5% water, which gives the label’s fat (6.7 g per 100 g).',
    src: [off('0011433158572', 'Deep Roasted Chana', '6.7 g fat'), { cite: 'USDA SR Legacy, chickpeas, raw' }],
  }),
  packet('Chana jor garam', 'Nasto', ['chana jor garam', 'chana chor garam', 'chanajor', 'jor garam', 'chana jor', 'ચના જોર ગરમ', 'चना जोर गरम'], {
    batch: [['chickpeas_raw', 100], ['salt', 2.4], ['chilli_powder', 0.8]], fat: friedRange(18, 22.9, 27, nut), moisture: 4, whole: true,
    serve: [bowl, katori(50)], src: [off('8904063230188', 'Haldiram’s Chana Jor Garam', '22.9 g fat'), { cite: 'USDA SR Legacy, chickpeas, raw' }],
  }),
  pair('Chana dal namkeen', 'Nasto', ['fried chana dal', 'chana dal fry namkeen', 'masala chana dal', 'nei kadalai', 'chana dal snack', 'ચણા દાળ નમકીન', 'चना दाल नमकीन'], {
    main: 'chickpeas_raw',
    a: ['https://www.jeyashriskitchen.com/nei-kadalai-recipe-chana-dal-namkeen/', { baking_soda: 1.15, turmeric: 1.5, chilli_powder: 1.8, black_pepper: 1.14, salt: null, chickpeas_raw: 200 }], b: ['https://rakskitchen.net/nei-kadalai-recipe-chana-dal-namkeen/', { chilli_powder: 1.8, ghee_in_dough: 8.6, salt: null, chickpeas_raw: 200 }],
    fat: friedRange(16, 20, 24.7, nut), moisture: 3, how: DRY, whole: true, saltOf: 'dry',
    serve: [bowl, katori(110)], src: [off('0051179277090', 'Swad Chana Dal', '20 g fat'), usda(2044660, 'Bombay Kitchen Chana Dal', '24.7 g fat')],
  }),
  pair('Moong dal namkeen', 'Nasto', ['fried moong dal', 'moong dal snack', 'mung dal namkeen', 'masala moong dal', 'haldiram moong dal', 'moong dal fry namkeen', 'મગ દાળ નમકીન', 'मूंग दाल नमकीन'], {
    main: 'moong_raw',
    a: ['https://hebbarskitchen.com/haldiram-moong-dal-namkeen-recipe/', { moong_raw: 207, red_chilli_dried: 0.39, salt: 1.5 }], b: ['https://nishkitchen.com/healthier-baked-crispy-lentils-crispy-moong-dal/', { moong_raw: 207, chilli_powder: 1.8, salt: null }],
    fat: friedRange(15, 20, 25, nut), moisture: 3, how: DRY, whole: true, saltOf: 'dry',
    serve: [bowl, katori(110)], src: [usda(484245, 'Moong Dal namkeen', '20 g fat')],
  }),
  pair('Masala makhana', 'Nasto', ['roasted makhana', 'makhana', 'makhana namkeen', 'phool makhana', 'foxnuts', 'roasted fox nuts', 'lotus seeds', 'makhana chivda', 'મખાના', 'मखाना', 'भुना मखाना'], {
    main: 'makhana',
    a: ['https://pipingpotcurry.com/roasted-makhana/', { fat: 11.25, makhana: 96, turmeric: 0.75, red_chilli_dried: 0.39, salt: 3 }], b: ['https://www.indianveggiedelight.com/spicy-masala-makhana-recipe/', { makhana: 64, fat: 13.6, chilli_powder: 1.8, turmeric: 1.5, salt: null }],
    fat: { type: 'ghee' }, moisture: 4, how: 'Assumed 4% water: roasted until crisp.', whole: true,
    serve: [['cup', { g: 20 }, '1 cup', 'Assumed: popped makhana is lighter than USDA’s 32 g cup of dried lotus seeds'], bowl], src: [off('0811307031778', 'Roasted Makhana', '12 g fat')],
  }),
  pair('Sukha bhel', 'Breakfast and street snacks', ['sukha bhel', 'sukhi bhel', 'suki bhel', 'dry bhel', 'sookha bhel', 'bhadang', 'bhadang murmura', 'સૂકી ભેળ', 'सूखा भेल'], {
    main: 'puffed_rice', a: ['https://www.cookingcarnival.com/sukha-bhel/', { chickpeas_raw: 116.67, coriander_leaves: 16, mint: 8.33, ginger: 6, green_chilli: 14, lemon_juice: 37.5, cumin: 2.1, black_pepper: 0.57, salt: 4.5, puffed_rice: 56, tomato: 180, potato: 150, onion: 80, peanuts: 48.67, sev: 27.5 }], b: ['https://hebbarskitchen.com/sukha-bhel-recipe-dry-bhel-puri-recipe/', { peanuts: 18, chickpeas_raw: 37.5, turmeric: 0.75, red_chilli_dried: 0.19, salt: 1.5, puffed_rice: 28, onion: 20, tomato: 22.5, potato: 62.5, sev: 6.8 }],
    fat: null, loss: 0, how: 'Tossed cold: nothing cooks off.', add: { chaat_papdi: 30 },
    serve: [['plate', 1 / 4, '1 plate'], katori(70)], note: 'Seven or eight papdi counted as 30 g; the second recipe’s 2 teaspoons of oil are left out.',
  }),
  pair('Nankhatai', 'Sweets', ['nankhatai', 'naan khatai', 'nan khatai', 'nankhatai biscuit', 'surti nankhatai', 'indian shortbread', 'નાનખટાઈ', 'नानखटाई'], {
    main: ['maida', 'besan', 'semolina'],
    a: ['https://www.whiskaffair.com/nan-khatai/', { besan: 60, maida: 240, salt: 0.4, cardamom: 2, baking_soda: 0.57, ghee_in_dough: 185, sugar: 125, almonds: 6.6 }], b: ['https://www.jcookingodyssey.com/nankhatai/', { maida: 500, besan: 50, semolina: 70, sugar: 220, baking_powder: 2.3, ghee_in_dough: 350, cardamom: 1, pistachios: 15.4 }],
    fat: null, moisture: 3.6, how: 'USDA shortbread’s 3.6% water.', refined: true,
    serve: [['piece', 1 / 24, '1 piece']],
    note: 'The first recipe’s ghee (a level cup) is counted at 185 g, which keeps the biscuit within the packets’ 27 to 34 g of fat.',
    src: [usda(1914233, 'Deep Nankhatai', '27.3 g fat, 455 kcal'), off('8904198840009', 'Euro Surati Nankhatai', '33.8 g fat, 548 kcal')],
  }),
];
