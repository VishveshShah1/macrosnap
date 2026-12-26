// Tier 1, third pass (2026-12-26): the Gujarati dishes held back for want of a fat figure of their own, and farsan the
// list had missed. Weights are the mean of two home recipes (two-recipes.mjs). Where no label or lab study measured
// the fried item itself, the nearest fried food's figure stands in, and the dish says so in `estimated`.
import { pair, fried, friedRange, takesUp, off } from '../two-recipes.mjs';

const nut = 'groundnut_oil';
// Kumar et al. 2019's besan onion pakoda (tier 1's gota, bhajiya): total fat 22.33–32.33%.
const PAKODA = friedRange(22.33, 27.33, 32.33, nut);
const KUMAR = { cite: 'Kumar et al. 2019, onion pakoda: 22.33–32.33% total fat (the nearest fried besan snack measured)' };
const DRY = 'Assumed 3% water, as crisp packaged farsan: the labels’ protein, fat, carbohydrate and salt add up to about 97 g per 100 g.';
const STEW = 'Vegetables stewed with a little water: about 15% of the pot boils off (assumed, between dal’s 10% and a dry shaak’s 24%).';

export const DISHES = [
  pair('Ringan nu shaak', 'Shaak with rasa', ['ringan nu saak', 'ringan sabji', 'ringan ka shaak', 'ringna nu shaak', 'brinjal shaak', 'eggplant shaak', 'baingan ki sabzi', 'baingan sabzi', 'brinjal sabzi', 'brinjal sabji', 'eggplant sabzi', 'eggplant curry', 'brinjal curry', 'baingan masala', 'રીંગણ નું શાક', 'बैंगन की सब्जी'], {
    main: 'brinjal',
    a: ['https://www.jcookingodyssey.com/ringan-tuvar-nu-shaak/', { brinjal: 500, fat: 81.6, garlic: 16, coriander_leaves: 5, mustard_seed: 6.3, cumin: 5, tomato: 150, chilli_powder: 5.3, turmeric: 3, peanuts: 27, salt: null, coriander_powder: 5 }],
    b: ['https://binjalsvegkitchen.com/ringan-batata-nu-shaak/', { brinjal: 1125, tomato: 100, green_chilli: 4, red_chilli_dried: 1.5, fat: 27.2, mustard_seed: 1, cumin: 1.05, chilli_powder: 1.8, turmeric: 1.5, coriander_powder: 3.6, salt: 6, sugar: 4.2, coriander_leaves: 4 }],
    fat: { type: nut }, loss: 18, how: STEW, whole: true,
    serve: [['katori', { g: 150 }, '1 katori (200 ml)', 'Assumed as ringan bateta: 200 ml of a soft, thick shaak']],
    note: 'Brinjal only: the first recipe’s green tuvar and the second’s potato are left out.',
  }),
  pair('Undhiyu', 'Shaak with rasa', ['undhiyu', 'surti undhiyu', 'undhiya', 'oondhiyu', 'undhiu', 'kathiyawadi undhiyu', 'uttarayan undhiyu', 'gujarati mixed winter vegetables', 'ઊંધિયું', 'ઉંધીયુ', 'उंधियू'], {
    main: ['valor_papdi', 'pigeon_peas_green', 'brinjal', 'potato', 'sweet_potato', 'raw_banana', 'yam', 'peas'],
    a: ['https://www.vegrecipesofindia.com/undhiyu-recipe-gujarati-undhiyu-recipe/', { valor_papdi: 150, pigeon_peas_green: 90, brinjal: 100, potato: 175, sweet_potato: 100, raw_banana: 100, yam: 150, methi_leaves: 30, besan: 92, sesame: 21, ginger: 5, garlic: 4, green_chilli: 9, turmeric: 1.9, chilli_powder: 1.4, cumin: 6.3, coriander_powder: 6.3, sugar: 16.3, salt: 8.3, lemon_juice: 30, coconut_fresh: 40, coriander_leaves: 3, water: 139, fat: 97 }],
    b: ['https://www.spiceupthecurry.com/undhiyu-recip-gujarati-undhiyu/', { valor_papdi: 80, pigeon_peas_green: 154, brinjal: 183, potato: 120, sweet_potato: 66, peas: 72, yam: 50, methi_leaves: 60, atta: 60, besan: 46, green_chilli: 22, ginger: 5, garlic: 6, turmeric: 2.3, chilli_powder: 7.2, sugar: 23.1, lemon_juice: 42, coconut_dry: 31, peanuts: 36.5, sesame: 18, coriander_powder: 3.6, coriander_leaves: 8, salt: null, water: 330, fat: 109 }],
    fat: { type: nut }, loss: 15, how: STEW, whole: true,
    serve: [['katori', { g: 175 }, '1 katori (200 ml)', 'Assumed: 200 ml of a soft vegetable stew'], ['plate', { g: 300 }, '1 plate', 'Assumed main-dish helping']],
    note: 'Baby potatoes counted at 16 g each. The first recipe deep-fries its muthiya, so 29 g of absorbed oil (22% of the muthiya’s weight) is added to it.',
  }),
  pair('Sev dungri nu shaak', 'Shaak with rasa', ['sev dungri', 'sev dungri nu saak', 'sev lili dungri nu shaak', 'sev onion sabzi', 'sev pyaz ki sabzi', 'sev dungli nu shaak', 'dungri nu shaak', 'સેવ ડુંગળી નું શાક'], {
    a: ['https://www.nehascookbook.com/kathiyawadi-thali-kathiyawadi-sev-dungri-nu-shak-recipe-bajra-wheat-roti-recipe-sambhariya-marcha-recipe/', { spring_onion: 150, green_chilli: 8, ginger: 5, garlic: 9, turmeric: 1.5, coriander_powder: 5, chilli_powder: 5.3, mustard_seed: 1, cumin: 1, yogurt: 60, salt: null, sev: 55, water: 300, fat: 54.4 }],
    fat: { type: nut }, loss: 18, how: STEW,
    serve: [['katori', { g: 200 }, '1 katori (200 ml)', 'Assumed as sev tameta']],
    note: 'Buttermilk counted as half yogurt, half water.',
  }),
  {
    id: 'osaman', name: 'Osaman', group: 'Dal and kadhi', processing: 'whole',
    aliases: ['gujarati osaman', 'dal nu osaman', 'tuver dal osaman', 'lachko dal osaman', 'ઓસામણ', 'mag nu osaman', 'moong osaman'],
    batch: [['@gujarati-dal', 500]], cook: {}, fat: null,
    yield: { water_g: 400, loss_pct: 0, how: 'Gujarati dal thinned with 400 g of water (assumed): osaman is the thin top water of the dal pot, tempered.' },
    servings: [{ unit: 'katori', label: '1 katori (200 ml)', g: 205, source: 'As Gujarati dal, 1.02 g/ml' }],
    estimated: 'No measured osaman recipe was found. This is the library’s Gujarati dal with almost as much water again, so treat it as an estimate.',
    sources: [{ cite: 'Gujarati dal (this library), thinned with water' }, { cite: 'Dilution assumed: 5 parts dal to 4 parts water' }],
  },
  pair('Vanela gathiya', 'Farsan, fried', ['vanela gathiya', 'vanela gathia', 'vanella gathiya', 'lakadiya gathiya', 'gathiya', 'ganthiya', 'gathia', 'વણેલા ગાંઠિયા', 'ગાંઠિયા', 'गाठिया'], {
    a: ['https://www.nehascookbook.com/gujarati-vanela-gathiya-recipe-how-to-make-vanela-gathiya-gathiya-recipe/', { besan: 250, baking_soda: 2.3, salt: 3, cumin: 2.1, black_pepper: 6.9, oil_in_dough: 90 }],
    fat: friedRange(35, 40, 45, nut), moisture: 4, how: 'Assumed 4% water: a soft-crisp gathiya, a little moister than packaged ones.',
    serve: [['serving', { g: 50 }, '1 serving (50 g)', 'Assumed: a small farsan-shop helping'], ['plate', { g: 100 }, '1 plate (100 g)', 'Farsan shops sell gathiya by the 100 g']],
    note: 'Fat from two gathiya labels. Eaten without the chutney, sambharo and fried chillies.',
    src: [off('8906010500429', 'Balaji Gathiya', '39.9 g fat'), off('0011433061476', 'Gathiya', '40 g fat')],
  }),
  pair('Tikha gathiya', 'Nasto', ['tikha gathiya', 'teekha gathiya', 'tikha gathia', 'spicy gathiya', 'tikha sev', 'તીખા ગાંઠિયા', 'lasaniya gathiya', 'tam tam', 'tum tum', 'garlic gathiya'], {
    main: 'besan',
    a: ['https://www.spiceupthecurry.com/tikha-gathiya-recipe/', { besan: 92, turmeric: 0.75, chilli_powder: 1.8, oil_in_dough: 13.6, water: 60, salt: null }], b: ['https://www.nehascookbook.com/tikha-gathiya-recipe-teekha-gathiya-recipe-how-to-make-gathiya/', { besan: 184, red_chilli_dried: 0.77, water: 240, baking_soda: 2.3, salt: null }],
    fat: friedRange(39, 41, 47, nut), moisture: 3, how: DRY,
    serve: [['serving', { g: 30 }, '1 small bowl (30 g)', 'Label serving size'], ['katori', { g: 50 }, '1 katori', 'Assumed as sev']],
    src: [off('0068656002526', 'Surati Tikha Gathiya', '40 g fat'), off('8906078722207', 'Gopal Bhavnagari Gathiya', '42.2 g fat')],
  }),
  pair('Papdi gathiya', 'Nasto', ['papdi gathiya', 'papdi gathia', 'besan papdi', 'tikha papdi', 'sanchar papdi', 'papdi farsan', 'પાપડી ગાંઠિયા', 'પાપડી', 'champakali gathiya', 'champakali'], {
    main: 'besan',
    a: ['https://www.nehascookbook.com/tikha-papdi-gathiya-spicy-besan-papdi-recipe-how-to-make-besan-papdi/', { besan: 250, chilli_powder: 5.3, oil_in_dough: 90, salt: null }],
    b: ['https://maayeka.com/2012/06/papdi-gathiya-farsan-chutney-and-gajar.html', { besan: 95, cumin: 1, oil_in_dough: 36, salt: 2 }],
    fat: friedRange(33.5, 34.5, 40, nut), moisture: 3, how: DRY,
    serve: [['serving', { g: 30 }, '1 small bowl (30 g)', 'Label serving size']],
    note: 'The second recipe’s carrot sambharo is left out.',
    src: [off('6146559000000', 'Sanchar Papdi', '34.5 g fat')],
  }),
  pair('Ratlami sev', 'Nasto', ['ratlami sev', 'laung sev', 'lavingiya sev', 'long sev', 'spicy sev', 'રતલામી સેવ', 'रतलामी सेव'], {
    main: 'besan',
    a: ['https://hebbarskitchen.com/ratlami-sev-recipe-masala-sev-recipe/', { cloves: 1.58, fennel_seed: 1, cumin: 2.1, black_pepper: 2.3, cardamom: 0.4, cinnamon: 0.25, turmeric: 0.75, red_chilli_dried: 0.39, dry_ginger: 0.9, baking_soda: 1.15, salt: 6, oil_in_dough: 27.2, lemon_juice: 5, besan: 230, water: 120 }], b: ['https://www.jcookingodyssey.com/ratlami-sev/', { black_pepper: 13.8, coriander_powder: 10, cumin: 6, cloves: 6.3, besan: 250, oil_in_dough: 54.4, water: 125, salt: null }],
    fat: friedRange(35, 41, 43.3, nut), moisture: 3, how: DRY,
    serve: [['serving', { g: 30 }, '1 small bowl (30 g)', 'Label serving size'], ['katori', { g: 50 }, '1 katori', 'Assumed as sev']],
    src: [off('46932013', 'Haldiram’s Ratlami Sev', '35 g fat'), off('0051179274211', 'Swad Ratlami Sev', '42 g fat'), off('0011433061353', 'Ratlami Sev', '43.3 g fat')],
  }),
  pair('Fulvadi', 'Nasto', ['fulwadi', 'phulwadi', 'phulvadi', 'ful vadi', 'fulvadi gathiya', 'ફૂલવડી', 'फुलवड़ी'], {
    main: 'besan',
    a: ['https://www.jcookingodyssey.com/masala-fulwadi-deep-fried-spicy-snack/', { besan: 184, fennel_seed: 11.6, black_pepper: 13.8, coriander_powder: 10, sesame: 18, chilli_powder: 10.6, sugar: 25.2, oil_in_dough: 40.8, yogurt: 61.25, baking_soda: 0.4, salt: null }], b: ['https://www.nehascookbook.com/fulwadi-recipe-how-to-make-gujarati-fulwadi-phoolwadi-recipe/', { coriander_powder: 10, black_pepper: 13.8, yogurt: 76.56, fennel_seed: 11.6, sesame: 18, chilli_powder: 10.6, sugar: 37.8, oil_in_dough: 40.8, besan: 184, baking_soda: 0.4, salt: null }],
    fat: fried(37.2, nut), moisture: 3, how: DRY,
    serve: [['serving', { g: 30 }, '1 small bowl (30 g)', 'Label serving size'], ['piece', { g: 6 }, '1 piece', 'Assumed: a finger-length fulvadi']],
    src: [off('9825335200502', 'Lijjat Fulwadi', '37.2 g fat')],
  }),
  pair('Methi muthiya, fried', 'Farsan, fried', ['fried methi muthiya', 'methi muthiya fried', 'talela muthiya', 'methi na talela muthiya', 'fried muthiya', 'methi na muthiya', 'તળેલા મુઠિયા'], {
    main: ['besan', 'atta', 'semolina'],
    a: ['https://www.nehascookbook.com/methi-muthiya-recipe-methi-ni-goti-gujarati-methi-muthia/', { methi_leaves: 120, green_chilli: 14, ginger: 6, garlic: 18, cumin: 2.1, yogurt: 65, turmeric: 1.5, chilli_powder: 5.3, coriander_powder: 5, sesame: 18, fennel_seed: 2, sugar: 25.2, lemon_juice: 5, oil_in_dough: 27.2, besan: 92, atta: 60, semolina: 83.5, water: 18.75, salt: null }],
    b: ['https://www.spiceupthecurry.com/undhiyu-recip-gujarati-undhiyu/', { methi_leaves: 60, atta: 60, besan: 46, green_chilli: 4, ginger: 2, turmeric: 0.75, chilli_powder: 1.8, baking_soda: 1.15, sugar: 10.5, lemon_juice: 12, oil_in_dough: 40.8, salt: null, water: 37 }],
    fat: PAKODA, moisture: 22, how: 'Assumed 22% water: a dense fried dumpling, drier than a gota.',
    serve: [['muthiya', 1 / 30, '1 small muthiya'], ['serving', 6 / 30, '1 serving (6 muthiya)']],
    note: 'Lower confidence: no label or study measured fried muthiya, so its fat is taken from fried onion pakoda.', src: [KUMAR],
  }),
  pair('Bajri na vada', 'Farsan, fried', ['bajri vada', 'bajra vada', 'bajri na vada', 'bajri methi vada', 'bajra na vada', 'randhan chhath vada', 'pearl millet vada', 'બાજરી ના વડા', 'बाजरा वड़ा'], {
    main: ['bajra_flour', 'atta'],
    a: ['https://www.cookingcarnival.com/bajri-na-vada/', { bajra_flour: 238, atta: 60, yogurt: 122.5, sesame: 9, turmeric: 1.5, chilli_powder: 1.8, salt: 6, cumin: 2.1, coriander_powder: 1.8, garlic: 8.5, ginger: 12, green_chilli: 20, jaggery: 13, baking_soda: 0.57, water: 120 }], b: ['https://www.spiceupthecurry.com/bajri-vada-recipe/', { bajra_flour: 119, atta: 30, chilli_powder: 2.7, turmeric: 0.38, coriander_powder: 0.9, jaggery: 6.9, sesame: 4.5, green_chilli: 10, garlic: 13.5, methi_leaves: 30, yogurt: 61.25, water: 37.5, salt: null }],
    fat: PAKODA, moisture: 18, how: 'Assumed 18% water: a small flat vada, between puri (27.8%) and mathri.',
    serve: [['vada', 1 / 50, '1 vada'], ['serving', 5 / 50, '1 serving (5 vada)']],
    note: 'Lower confidence: no label or study measured bajri vada, so its fat is taken from fried onion pakoda.', src: [KUMAR],
  }),
  pair('Mathiya', 'Nasto', ['mathia', 'mathiya papad', 'mathia papad', 'diwali mathiya', 'moth mathiya', 'jada mathiya', 'મઠિયા', 'मठिया'], {
    main: ['moth_beans', 'urad_raw'],
    a: ['https://www.nehascookbook.com/mathiya-recipe-mathiya-papad-recipe-jada-mathiya-recipe-gujarati-mathiya/', { moth_beans: 200, urad_raw: 50, cumin: 6, oil_in_dough: 27.2, green_chilli: 18, sugar: 25, ghee_in_dough: 4.3, salt: null, water: 100 }],
    b: ['https://binjalsvegkitchen.com/masala-mathia-papad-recipe-mathiya/', { moth_beans: 294, urad_raw: 60, ghee_in_dough: 25.6, sugar: 50, chilli_powder: 3.6, cumin: 2, salt: null }],
    fat: friedRange(19, 21.6, 28.57, nut), moisture: 4, how: 'Assumed 4% water, as fried papad.',
    serve: [['mathiya', { g: 10 }, '1 mathiya', 'Assumed: a thin fried disc, about the weight of a fried papad (11 g)']],
    note: 'Lower confidence: packets give the raw disc only, so the frying oil is taken from fried papad. Moth beans are USDA’s cooked figure counted back to dry weight.',
    src: [{ cite: 'Fried papad figures as used for tier 1’s papad (sides-2.mjs): 19.0–28.57% total fat' }],
  }),
  pair('Chorafali', 'Nasto', ['chorafali', 'choraphali', 'chora fali', 'cholafali', 'fafda chorafali', 'ચોળાફળી', 'चोराफली'], {
    a: ['https://www.nehascookbook.com/chorafali-recipe-choraphali-recipe-gujarati-chorafali-recipe/', { besan: 200, urad_raw: 100, baking_soda: 2.3, oil_in_dough: 9, chilli_powder: 3.6, salt: 6, water: 150 }],
    fat: friedRange(19, 27, 34, nut), moisture: 4, how: 'Assumed 4% water, as fried papad.',
    serve: [['serving', { g: 30 }, '1 serving (30 g)', 'Label serving size'], ['piece', { g: 5 }, '1 piece', 'Assumed: one puffed strip']],
    note: 'Lower confidence: packets give the raw strips only, so the frying oil sits between fried papad (21.6%) and fafda and gathiya.',
    src: [{ cite: 'Fried papad figures as used for tier 1’s papad (sides-2.mjs): 19.0–28.57% total fat' }],
  }),
  pair('Lilo chevdo', 'Nasto', ['lilo chivdo', 'lilo chevado', 'vadodara lilo chevdo', 'lilo chevda', 'bateta no lilo chevdo', 'લીલો ચેવડો'], {
    a: ['https://www.nehascookbook.com/lilo-chevdo-recipe-vadodara-special-lilo-chevdo-recipe-gujarati-nasta/', { potato: 500, cashews: 34, raisins: 36, oil_in_dough: 13.6, sesame: 9, green_chilli: 8, turmeric: 1.5, sugar: 38, chickpeas_raw: 100, salt: 5, water: 60 }],
    fat: fried(25, nut), moisture: 25, how: 'Assumed 25% water: a soft, moist chevdo, unlike a dry one.',
    serve: [['katori', { g: 70 }, '1 katori', 'Assumed as chevdo'], ['serving', { g: 50 }, '1 serving (50 g)', 'Assumed']],
    note: 'Lower confidence: no label gives nutrition for this moist chevdo; its fat (25%) is taken between shoestring potatoes and dal vada.',
  }),
  pair('Bhungla bateta', 'Breakfast and street snacks', ['bhungla batata', 'bhungla bataka', 'lasaniya bhungla batata', 'bhavnagari bhungla bateta', 'bhungra batata', 'bhungala bateta', 'ભૂંગળા બટેટા'], {
    main: 'potato',
    a: ['https://binjalsvegkitchen.com/lasaniya-bhungla-batata/', { potato: 250, red_chilli_dried: 4.5, garlic: 19.5, ginger: 6, cumin: 2.1, chilli_powder: 8.9, coriander_powder: 1.8, onion: 60, tomato_puree_canned: 125, salt: null, coriander_leaves: 4, fat: 40.8, water: 60 }],
    b: ['https://www.nehascookbook.com/kathiyawadi-bhungla-batata-recipe-bhungda-bataka-street-style-bhungla-batata/', { potato: 500, garlic: 67, ginger: 6, chilli_powder: 13, coriander_powder: 10, sugar: 12.6, lemon_juice: 20, peanuts_roasted: 27, turmeric: 1.5, salt: null, fat: 61, water: 60 }],
    add: { papad: 30, oil_in_dough: 12 },
    fat: { type: nut }, loss: 12, how: 'Potatoes tossed in a thick garlic paste: about 12% boils off (assumed).',
    serve: [['plate', { g: 200 }, '1 plate', 'Assumed street plate: about 170 g of potato and 30 g of bhungla']],
    note: 'The fried bhungla (wheat pipes) are counted as 30 g papad wafer plus 12 g oil. Estimate.',
  }),
  pair('Sabudana vada', 'Farali', ['sabudana vada', 'sago vada', 'sabudana wada', 'sabudana na vada', 'farali vada', 'sabudane ka vada', 'sabudana bonda', 'sabu vada', 'સાબુદાણા વડા', 'साबूदाना वड़ा', 'साबुदाणा वडा'], {
    main: 'potato',
    a: ['https://vegecravings.com/sabudana-vada-recipe/', { sabudana: 152, potato: 250, green_chilli: 6, peanuts: 73, cumin: 2.1, lemon_juice: 10, chilli_powder: 0.9, coriander_powder: 0.9 }],
    b: ['https://www.cookwithmanali.com/sabudana-vada/', { sabudana: 76, potato: 250, peanuts: 36.5, coriander_leaves: 2, green_chilli: 6, lemon_juice: 10, salt: 3 }],
    water: 110, fat: friedRange(10.8, 18, 27.41, nut), moisture: 36, how: 'Assumed 36% water, between bateta vada and puri; the sabudana’s soak water is counted.',
    serve: [['vada', 1 / 10, '1 vada'], ['plate', 3 / 10, '1 plate (3 vada)']],
    note: 'Fat: a frozen sabudana vada label (10.8%, light) and a street-fried potato patty (27.4%, heavy); normal is between them.',
    src: [off('0694642906440', 'Bedekar Sabudana Vada', '10.8 g fat'), { cite: 'Gupta et al. 2016, aloo tikki from street vendors: 27.41% total fat' }],
  }),
  pair('Rajgira ni puri', 'Farali', ['rajgira puri', 'rajgira poori', 'rajgira ki puri', 'farali puri', 'vrat ki poori', 'amaranth puri', 'upvas puri', 'રાજગરા ની પૂરી', 'राजगिरा पूरी'], {
    main: 'rajgira',
    a: ['https://binjalsvegkitchen.com/rajgira-ki-puri-amaranth-puri-or-vrat-puri/', { rajgira: 240, potato: 250, green_chilli: 1.55, cumin: 0.53, turmeric: 0.75, salt: null }], b: ['https://www.spiceupthecurry.com/rajgira-ki-poori-recipe-vrat-ki-poori/', { rajgira: 90, potato: 69.99, water: 15, salt: null }],
    fat: friedRange(11.6, 13.4, 18, nut), moisture: 27.8, how: 'Puri’s 27.8% water (Murthy et al. 2015).',
    serve: [['puri', { g: 22 }, '1 puri', 'Assumed as wheat puri (20.7 g), a little thicker']],
    note: 'No study measured rajgira puri, so the oil is wheat puri’s (Murthy et al. 2015).',
    src: [{ cite: 'Murthy et al. 2015, puri: moisture 27.8%, total fat 11.57–13.4% (dry basis)' }],
  }),
  pair('Ghughra', 'Sweets', ['ghughara', 'ghugra', 'sweet ghughra', 'mawa ghughra', 'gujiya', 'gujia', 'mawa gujiya', 'gujhiya', 'karanji', 'karanjee', 'nevri', 'kajjikayalu', 'ઘૂઘરા', 'गुजिया', 'करंजी'], {
    main: 'maida',
    a: ['https://vegecravings.com/gujiya-recipe/', { maida: 250, semolina: 10.44, ghee_in_dough: 38.4, khoya_from_milk: 200, sugar: 100, coconut_fresh: 5, cardamom: 2, almonds: 10.8, cashews: 14.4, raisins: 10.5, water: 60, pistachios: 8.75 }], b: ['https://www.ruchiskitchen.com/gujiya-recipe/', { maida: 187.5, ghee_in_dough: 70.45, salt: 0.4, water: 125, khoya_from_milk: 150, coconut_dry: 23.25, sugar: 60, raisins: 9, almonds: 1.8, cashews: 8.6, melon_seeds: 5.1, cardamom: 2 }],
    fat: takesUp(3.9, 4.7, 8.7, 'ghee'), moisture: 10, how: 'Assumed 10% water, as the label’s 90 g of protein, fat and carbohydrate per 100 g.',
    refined: true, serve: [['piece', 1 / 20, '1 piece']],
    note: 'Without the sugar-syrup dip. The frying ghee is puri’s uptake (Murthy et al. 2015) on the shell, about 60% of the weight. Packaged gujiya has a little less fat (21 g per 100 g).', src: [off('8904063213297', 'Haldiram’s Gujiya', '21.3 g fat, 63.8 g carbohydrate'), { cite: 'Murthy et al. 2015, puri: oil taken up 6.5–14.5% of the eaten weight' }],
  }),
  pair('Churma na ladoo', 'Sweets', ['churma ladoo', 'churma laddu', 'churma na ladva', 'churma ladva', 'ladva', 'ganesh chaturthi ladoo', 'gol na ladva', 'ચૂરમા ના લાડુ', 'લાડવા', 'चूरमा लड्डू', 'barfi churmu', 'churmu'], {
    main: ['atta', 'semolina', 'besan'],
    a: ['https://www.cookingcarnival.com/churma-ladoo/', { atta: 300, jaggery: 150, oil_in_dough: 41, cardamom: 0.5, nutmeg: 0.5, poppy_seed: 2.8, water: 105, fat: 95 }],
    b: ['https://www.spiceupthecurry.com/churma-ladoo/', { atta: 160, besan: 17, semolina: 31, jaggery: 67, oil_in_dough: 55, almonds: 8, cashews: 9, raisins: 9, cardamom: 0.5, nutmeg: 0.5, water: 80, fat: 103 }],
    fat: { type: 'ghee', heavy_factor: 1.4 }, moisture: 8, how: 'Assumed 8% water: baked or fried dough crumbled and bound with ghee and jaggery, as sukhdi.',
    refined: true, serve: [['ladoo', 1 / 12, '1 ladoo']],
    note: 'The first recipe fries the dough: 22 g of its ghee is that uptake (assumed); the second bakes it.',
  }),
  pair('Jalebi', 'Sweets', ['jalebi', 'jilebi', 'jalebee', 'jilapi', 'kesar jalebi', 'garam jalebi', 'jhangiri jalebi', 'જલેબી', 'जलेबी', 'জিলাপি'], {
    main: 'maida',
    a: ['https://simpleindianmeals.com/jalebi/', { maida: 125, yeast_active_dry: 4, cornstarch: 5.4, yogurt: 30.63, water: 420, sugar: 172, cardamom: 0.4 }], b: ['https://www.manusmenu.com/jalebi', { maida: 100, cornstarch: 30, yogurt: 61, sugar: 137, water: 120, lemon_juice: 5, cardamom: 0.4 }],
    fat: friedRange(8.8, 12.7, 14, 'ghee'), moisture: 18, how: 'Assumed 18% water: what the first label leaves after its protein, fat and carbohydrate (81 g per 100 g).',
    refined: true, serve: [['piece', { g: 30 }, '1 medium jalebi', 'Simple Indian Meals makes 30 small ones; a shop’s jalebi is about 30 g (assumed)'], ['plate', { g: 100 }, '1 plate (100 g)', 'Sweet shops sell jalebi by the 100 g']],
    note: 'Only part of the syrup is eaten. The sugar counted (about 1.4 times the maida) is what gives the labels’ 50 to 56 g sugar per 100 g.',
    src: [off('5015093130188', 'Royal Jalebi', '12.7 g fat, 65.9 g carbohydrate, 50.3 g sugar'), off('8901777595107', 'Jalebi', '14 g fat, 74 g carbohydrate, 56 g sugar'), off('0812042004829', 'KXB Red Jalebi', '8.8 g fat')],
  }),
];
