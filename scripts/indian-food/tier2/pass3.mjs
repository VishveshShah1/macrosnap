// Tier 2, third pass (2026-12-26): dishes held back for want of a fat figure of their own, and the filled kachoris.
// Same rules as tier1/pass3.mjs: two home recipes averaged, frying fat from the nearest label or lab study, said so.
import { pair, fried, friedRange, off } from '../two-recipes.mjs';

const GUPTA = { cite: 'Gupta et al. 2016, street-vendor snacks: total fat of samosa 25.43–29.62%, aloo tikki 27.41%, kachori 31.99–46.61%' };
const PURI = { cite: 'Murthy et al. 2015, puri: moisture 27.8%, total fat 11.57–13.4% (dry basis)' };
const FILLED = 'Lower confidence: the filling is moist, so the fat is a packaged kachori’s, not the dry khasta kachori’s.';

export const DISHES = [
  pair('Lauki kofta', 'Sabzi with gravy', ['lauki kofta', 'lauki ke kofte', 'dudhi kofta', 'doodhi kofta', 'dudhi na kofta', 'ghiya kofta', 'bottle gourd kofta', 'lauki kofta curry', 'लौकी के कोफ्ते', 'લૌકી કોફતા', 'દૂધી ના કોફતા'], {
    main: 'bottle_gourd',
    a: ['https://pipingpotcurry.com/lauki-kofta/', { bottle_gourd: 680.4, salt: 12, ginger: 4, green_chilli: 16, red_chilli_dried: 1.16, cumin: 3.15, besan: 23, fat: 27.2, onion: 160, garlic: 2.8, tomato: 180, turmeric: 1.5, coriander_powder: 3.6, water: 480, coriander_leaves: 2 }], b: ['https://vegecravings.com/lauki-kofta-curry-recipe/', { bottle_gourd: 500, besan: 46, chilli_powder: 2.7, fennel_seed: 2, salt: 9, onion: 220, tomato: 200, green_chilli: 8, garlic: 19.5, ginger: 6, cream: 119, cumin: 2.1, turmeric: 1.5, coriander_leaves: 2, fat: 20.4 }],
    fat: { type: 'sunflower_oil', g: 65, heavy_factor: 1.6 }, loss: 18, how: 'A simmered gravy with koftas: about 18% boils or steams off (assumed).',
    serve: [['serving', 1 / 4, '1 serving'], ['katori', { g: 180 }, '1 katori (200 ml)', 'Assumed']],
    note: 'Oil: about 24 g in the gravy plus 41 g taken up by the fried koftas (about 15% of their weight, assumed).',
  }),
  pair('Bedmi poori', 'Breads', ['bedmi puri', 'bedmi', 'bedmi poori', 'dal ki poori', 'urad dal puri', 'dal puri', 'dal poori', 'बेड़मी पूरी', 'दाल पूरी', 'bedai'], {
    main: 'atta',
    a: ['https://sinfullyspicy.com/delhi-bedmi-poori/', { urad_raw: 155.25, atta: 300, ginger: 9, green_chilli: 8, fennel_seed: 3, cumin: 4.15, chilli_powder: 0.9, salt: 9, oil_in_dough_sunflower: 34, water: 260 }], b: ['https://www.vegrecipesofindia.com/bedmi-puri-recipe/', { atta: 240, semolina: 41.75, oil_in_dough_sunflower: 13.6, salt: 6, urad_raw: 100, water: 230, coriander_powder: 5, cumin: 2.1, fennel_seed: 5.8, cloves: 0.15, cinnamon: 1, cardamom: 0.2, ginger: 2, green_chilli: 1.55, chilli_powder: 1.8 }],
    fat: friedRange(11.6, 15, 19.6), moisture: 27.8, how: 'Puri’s 27.8% water (Murthy et al. 2015).',
    serve: [['poori', 1 / 12, '1 poori']], note: 'No study measured bedmi poori: the oil is taken between wheat puri’s and street bhatura’s.', src: [PURI],
  }),
  pair('Dahi vada', 'Breakfast, chaat and snacks', ['dahi bhalla', 'dahi bhalle', 'dahi bada', 'dahi wada', 'dahi vada', 'doi bora', 'thayir vadai', 'perugu vada', 'dahi pakodi', 'दही वड़ा', 'दही भल्ला', 'દહીં વડા'], {
    main: ['urad_raw', 'moong_raw'],
    a: ['https://pipingpotcurry.com/dahi-vada-chaat/', { urad_raw: 155, moong_raw: 39, ginger: 4, cumin: 3, yogurt: 490, sugar: 24, tamarind: 30, salt: 9, chilli_powder: 1, coriander_leaves: 4, water: 330 }],
    b: ['https://www.spiceupthecurry.com/dahi-vada/', { urad_raw: 207, green_chilli: 4, ginger: 4, cumin: 3, yogurt: 735, dates: 74, pomegranate_seeds: 25, salt: null, chilli_powder: 1, water: 330 }],
    fat: { type: 'sunflower_oil', g: 50, heavy_factor: 1.6 }, loss: 5, how: 'Vada soaked in water, squeezed and covered with whisked yogurt: only the frying steam is lost (assumed 5%).',
    serve: [['vada with yogurt and chutney', 1 / 10, '1 dahi vada'], ['plate', 1 / 5, '1 plate (2 vada)']],
    note: 'Oil: 14% of the fried vada’s weight, between USDA’s vada (9.7%) and a packaged one (21.6%).',
    src: [off('0011433161947', 'Deep Dahi Vada (vada only)', '21.6 g fat'), { cite: 'USDA FNDDS, vada: 9.7 g fat per 100 g' }],
  }),
  pair('Malpua', 'Sweets', ['malpua', 'malpuva', 'malpoa', 'mal pua', 'pua', 'amalu', 'मालपुआ', 'માલપુઆ', 'মালপোয়া', 'malpua bihari'], {
    main: ['maida', 'atta'],
    a: ['https://www.spiceupthecurry.com/malpua-recipe/', { maida: 125, fennel_seed: 1, cardamom: 0.5, yogurt: 30.63, water: 195, baking_powder: 1.15, sugar: 90 }], b: ['https://ministryofcurry.com/malpua/', { jaggery: 80, atta: 120, fennel_seed: 2, cardamom: 1, pistachios: 8, water: 285 }],
    fat: friedRange(11.6, 15, 19.6, 'ghee'), moisture: 30, how: 'Assumed 30% water: a soft fried pancake dipped in thin syrup.',
    refined: true, serve: [['malpua', 1 / 12, '1 malpua']],
    note: 'Lower confidence: no label or study measured malpua, so its ghee is taken between puri’s and bhatura’s. Without rabdi.', src: [PURI, GUPTA],
  }),
  pair('Pyaz kachori', 'Breakfast, chaat and snacks', ['pyaaz kachori', 'pyaz ki kachori', 'pyaaz ki kachori', 'onion kachori', 'jodhpuri kachori', 'rajasthani kachori', 'kanda kachori', 'प्याज की कचौरी', 'પ્યાજ કચોરી'], {
    main: 'maida',
    a: ['https://sinfullyspicy.com/rajasthani-pyaz-ki-kachori/', { maida: 188, oil_in_dough_sunflower: 54, salt: 9, onion: 150, potato: 160, besan: 6, cumin: 3, fennel_seed: 2, coriander_powder: 5, chilli_powder: 2.7, green_chilli: 6, water: 120 }],
    b: ['https://hebbarskitchen.com/pyaz-ki-kachori-recipe-onion-kachori/', { oil_in_dough_sunflower: 13.5, cumin: 1.05, coriander_powder: 0.9, fennel_seed: 1, ginger: 1, onion: 220, chilli_powder: 0.45, turmeric: 0.75, sugar: 1.05, salt: 6, besan: 23, coriander_leaves: 2, maida: 250, semolina: 10.44, ghee_in_dough: 25.6 }],
    fat: friedRange(20, 25.4, 30), moisture: 28, how: 'Assumed 28% water, between puri and samosa: a crisp shell around a moist filling.',
    refined: true, serve: [['kachori', 1 / 8, '1 kachori']], note: 'Lower confidence: fat taken between samosa and packaged kachori.', src: [off('8904071701212', 'Kachori', '30 g fat'), GUPTA],
  }),
  pair('Matar kachori', 'Breakfast, chaat and snacks', ['matar ki kachori', 'green peas kachori', 'vatana ni kachori', 'koraishutir kochuri', 'motorshutir kochuri', 'peas kachori', 'vatana kachori', 'मटर की कचौरी', 'વટાણા ની કચોરી', 'কড়াইশুঁটির কচুরি'], {
    main: ['maida', 'atta'],
    a: ['https://binjalsvegkitchen.com/matar-kachori/', { maida: 187.5, oil_in_dough_sunflower: 61.2, cumin: 4.2, ginger: 3, besan: 8.7, peas: 217.5, chilli_powder: 1.8, turmeric: 3, fennel_seed: 2, coriander_powder: 1.8, salt: null }], b: ['https://www.vidhyashomecooking.com/matar-kachori/', { maida: 62.5, atta: 60, baking_soda: 1.15, ghee_in_dough: 4.3, salt: 7.5, water: 80, onion: 40, peas: 290, chilli_powder: 1.8, fennel_seed: 2, oil_in_dough_sunflower: 9 }],
    fat: friedRange(20, 25.4, 30), moisture: 28, how: 'Assumed 28% water: a crisp shell around a moist filling.',
    refined: true, serve: [['kachori', { g: 45 }, '1 kachori', 'Assumed as khasta kachori (50 g), a little smaller']], note: FILLED, src: [off('8904071701212', 'Kachori', '30 g fat'), GUPTA],
  }),
  pair('Aloo kachori', 'Breakfast, chaat and snacks', ['aloo ki kachori', 'potato kachori', 'alu kachori', 'aloo stuffed kachori', 'batata kachori', 'आलू की कचौरी'], {
    main: ['maida', 'atta'],
    a: ['https://hebbarskitchen.com/aloo-kachori-recipe-aloo-ki-kachori/', { maida: 250, semolina: 10.44, salt: 6, ghee_in_dough: 38.4, water: 180, oil_in_dough_sunflower: 9, cumin: 2.1, coriander_powder: 1.8, fennel_seed: 1, green_chilli: 8, ginger: 1, turmeric: 0.75, red_chilli_dried: 0.39, potato: 250 }], b: ['https://sinfullyspicy.com/aloo-kachori/', { atta: 160, semolina: 20, oil_in_dough_sunflower: 27.2, salt: 4.5, water: 105, potato: 300, chilli_powder: 0.9, cumin: 0.53, ginger: 6, green_chilli: 8, coriander_leaves: 1 }],
    fat: friedRange(17.47, 25.43, 29.62), moisture: 30, how: 'Assumed 30% water, as samosa.',
    refined: true, serve: [['kachori', 1 / 12, '1 kachori']], note: 'Fat taken from samosa, the same dough and filling in another shape.', src: [GUPTA],
  }),
  pair('Ram ladoo', 'Breakfast, chaat and snacks', ['ram laddu', 'ram laddoo', 'delhi ram ladoo', 'moong dal ladoo chaat', 'राम लड्डू'], {
    main: ['moong_raw', 'chana_dal'],
    a: ['https://hebbarskitchen.com/ram-ladoo-recipe-ram-laddu-recipe/', { moong_raw: 155, ginger: 6, green_chilli: 8, cumin: 2.1, baking_soda: 0.4, salt: 3.4, coriander_leaves: 2, chickpeas_raw: 50, water: 190 }], b: ['https://www.vegrecipesofindia.com/ram-ladoo-recipe/', { moong_raw: 120, water: 160, ginger: 6, green_chilli: 10, cumin: 1.05, salt: 3, mint: 25, garlic: 3, coriander_leaves: 1, chickpeas_raw: 50 }],
    main: ['moong_raw', 'chickpeas_raw'],
    add: { radish: 25 },
    fat: friedRange(9.7, 20.7, 27.33), moisture: 42, how: 'Assumed 42% water: a ground-dal fritter, between medu vada and pakoda.',
    serve: [['piece', 1 / 18, '1 piece'], ['plate', 6 / 18, '1 plate (6 pieces)']],
    note: 'With grated radish, without the green chutney.', src: [off('8904063209818', 'Haldiram’s Medu Vada', '20.7 g fat'), { cite: 'USDA FNDDS, vada: 9.7 g fat per 100 g' }, { cite: 'Kumar et al. 2019, onion pakoda: 22.33–32.33% total fat' }],
  }),
  pair('Lachha tokri chaat', 'Breakfast, chaat and snacks', ['tokri chaat', 'katori chaat', 'basket chaat', 'aloo tokri chaat', 'कटोरी चाट', 'टोकरी चाट'], {
    a: ['https://www.vegrecipesofindia.com/katori-chaat-recipe/', { potato: 400, water: 90, cornstarch: 8, kabuli_chana: 73.8, chilli_powder: 0.45, cumin: 1.05, yogurt: 81.66, tamarind: 40, coriander_leaves: 6.83, salt: null }],
    add: { sev: 25, onion: 40, tomato: 40 },
    fat: { type: 'sunflower_oil', g: 45, heavy_factor: 1.6 }, loss: 18, how: 'Grated potato fried crisp loses about a third of its water (assumed 18% over the plate).',
    serve: [['basket', 1 / 5, '1 basket']],
    note: 'Oil: about 18% of the fried potato baskets, as samosa and potato pakora (assumed). Sev, onion and tomato are "as needed" in the recipe: 5 g, 8 g and 8 g a basket assumed.',
  }),
];
