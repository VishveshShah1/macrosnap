// Tier 4, third 2026-12-26 round: Maharashtrian, Goan, Parsi and Mumbai dishes a second list of names showed were missing.
import { pair, plate } from '../two-recipes.mjs';

const W = 'Maharashtrian', C = 'Curries from across India', S = 'Street food and chaat', BI = 'Biryani and pulao', M = 'Mithai and sweets';
const oil = (heavy_factor = 1.7, type = 'sunflower_oil') => ({ type, heavy_factor });
const bowl = (g = 200) => [['katori', { g }, '1 katori (200 ml)', 'Assumed'], ['bowl', { g: Math.round(g * 1.5) }, '1 bowl (300 ml)', 'Assumed']];

export const DISHES = [
  pair('Goan prawn curry', C, ['goan prawn curry', 'prawn curry goan', 'sungta hooman', 'sungtachi kodi', 'sungtachi koddi', 'prawn ambotik', 'coconut prawn curry', 'malvani prawn curry', 'kolambi curry', 'kolambi rassa', 'गोवन प्रॉन करी', 'कोळंबी रस्सा', 'ગોઅન પ્રોન કરી'], {
    main: 'prawns', a: ['https://theyummydelights.com/goan-prawn-curry/', { prawns: 250, coconut_fresh: 80, onion: 220, tomato: 100, garlic: 18, ginger: 5, coriander_powder: 5, red_chilli_dried: 5, tamarind: 10, salt: null, water: 350, fat: 7 }], b: ['https://www.recipesaresimple.com/recipe/prawn-curry-goa/', { prawns: 350, coconut_milk: 420, onion: 50, tamarind: 6, ginger: 4, red_chilli_dried: 9, salt: null, fat: 27 }], fat: oil(1.9, 'coconut_oil'), loss: 15, how: 'About 15% boils off (assumed).', serve: bowl(200), note: 'The first recipe’s water is assumed (350 g).',
  }),
  pair('Tisrya sukka', C, ['tisrya', 'tisrya sukka', 'tisrya masala', 'tisreo sukhem', 'tisreo', 'clam curry', 'clams sukka', 'goan clam curry', 'clam masala', 'kube sukka', 'shimplya', 'khube', 'मसाला तिसऱ्या', 'तिसऱ्या', 'શિંપલા'], {
    main: 'coconut_fresh', a: ['https://theyummydelights.com/goan-clam-curry/', { clam: 125, onion: 220, coconut_fresh: 80, tomato: 200, garlic: 4, ginger: 3, tamarind: 4, salt: null, water: 120, fat: 9 }], b: ['https://flavoursofmykitchen.com/clams-recipe-indian/', { clam: 100, onion: 110, coconut_fresh: 40, garlic: 18, coriander_powder: 4, red_chilli_dried: 7, tamarind: 5, salt: null, water: 100, fat: 41 }], fat: oil(1.6), loss: 20, how: 'About a fifth cooks off (assumed).', serve: [['katori', { g: 130 }, '1 small katori (130 g)', 'Assumed']],
    note: 'Lower confidence: clams are counted at 25% meat, and the second recipe’s “bowl of clams” as 100 g of meat. Water assumed.',
  }),
  pair('Choris pao', S, ['choris pao', 'chorizo pao', 'chorizo pav', 'goan sausage pao', 'goan sausage pav', 'choris pav', 'ros omelette choris', 'goan sausage', 'goan chorizo', 'चोरिस पाव', 'ચોરિસ પાવ'], {
    main: 'pav', a: ['https://planetwurst.pages.dev/recipe/chorizo-pao', { pav: 84, chorizo: 150, onion: 110, tomato: 100, salt: 0, water: 0 }], fat: null, loss: 18, how: 'The sausage cooks in its own fat: about 18% goes (assumed).', serve: [['pao', 0.5, '1 choris pao', 'The recipe fills 2']], note: 'Lower confidence: USDA has no Goan choris, so its Spanish-style chorizo stands in. Very salty.',
  }),
  pair('Berry pulao', BI, ['berry pulao', 'berry pulav', 'iranian berry pulao', 'zereshk pulao', 'zereshk polo', 'parsi berry pulao', 'cranberry pulao', 'बेरी पुलाव', 'બેરી પુલાવ'], {
    main: 'rice', a: ['https://www.archanaskitchen.com/recipe/iranian-berry-pulao-recipe-with-caramelized-onion-cranberry', { rice: 185, ghee_in_dough: 0, onion: 160, sugar: 4, milk: 30, dried_cranberries: 23, cashews: 9, salt: null, water: 380, fat: 13 }], fat: oil(2, 'ghee'), loss: 13, how: 'About 13% steams off (assumed).', serve: [['katori', { g: 150 }, '1 katori (150 g)', 'Assumed'], ['plate', { g: 280 }, '1 plate (280 g)', 'Assumed']], note: 'The rice alone: the kebabs or meatballs of a café berry pulao come on top. The water is assumed.',
  }),
  pair('Chicken baida roti', S, ['baida roti', 'chicken baida roti', 'beida roti', 'baida rotti', 'kheema baida roti', 'mutton baida roti', 'mumbai baida roti', 'बैदा रोटी', 'चिकन बैदा रोटी', 'બેદા રોટી', 'બૈદા રોટી'], {
    main: 'maida', a: ['https://madhurasrecipe.com/non-veg/chicken-baida-roti', { maida: 94, chicken_mince: 227, egg: 50, onion: 10, coriander_leaves: 8, oil_in_dough_sunflower: 5, coriander_powder: 2, chilli_powder: 2.5, salt: null, water: 60, fat: 32 }], fat: oil(1.7), loss: 20, how: 'About a fifth cooks off (assumed).', serve: [['roti', { g: 190 }, '1 baida roti (190 g)', 'Assumed'], ['half', { g: 95 }, 'Half', 'Assumed']], note: 'The frying oil isn’t weighed: 32 g kept is assumed.',
  }),
  pair('Khajur satori', M, ['satori', 'khajur satori', 'khava satori', 'khoya satori', 'satorya', 'satoris', 'सातोरी', 'साटोरी', 'સાટોરી'], {
    main: 'atta', a: ['https://www.archanaskitchen.com/recipe/khajur-satori-recipe-dates-flatbread', { atta: 120, dates: 147, coconut_dry: 12, poppy_seed: 6, milk_powder: 16, milk: 122, ghee_in_dough: 0, salt: 0.5, fat: 13 }], fat: oil(2.2, 'ghee'), loss: 18, how: 'About 18% cooks off on the tawa (assumed).', serve: [['satori', { g: 55 }, '1 satori (55 g)', 'Assumed']], note: 'This one is filled with dates; the festival kind has khoya and sugar, and is richer.',
  }),
  pair('Sabudana thalipeeth', W, ['sabudana thalipeeth', 'sabudana thalipith', 'upvasache thalipeeth', 'upvas thalipeeth', 'farali thalipeeth', 'sago thalipeeth', 'साबूदाना थालीपीठ', 'साबुदाणा थालीपीठ', 'उपवासाचे थालीपीठ', 'સાબુદાણા થાલીપીઠ'], {
    main: 'sabudana', a: ['https://www.whiskaffair.com/sabudana-thalipeeth/', { sabudana: 152, potato: 105, peanuts: 37, sugar: 4, rajgira: 30, coriander_leaves: 2, salt: 3, water: 120, fat: 26 }], b: ['https://ministryofcurry.com/sabudana-thalipeeth/', { sabudana: 152, potato: 250, peanuts: 73, sugar: 13, salt: null, water: 130, fat: null }], fat: oil(1.7, 'ghee'), loss: 18, how: 'About 18% cooks off on the tawa (assumed).', serve: [['thalipeeth', { g: 90 }, '1 thalipeeth (90 g)', 'Assumed']], note: 'Neither recipe weighs its ghee: 26 g for the batch is assumed. The water the sago soaks up is assumed.',
  }),
  pair('Tandalachi ukad', W, ['ukad', 'tandalachi ukad', 'ukadpendi', 'ukad pendi', 'ukarpendi', 'rice flour ukad', 'takachi ukad', 'तांदळाची उकड', 'उकड', 'उकडपेंडी', 'ઉકડ'], {
    main: 'rice_flour', a: ['https://madhurasrecipe.com/snacks/tandalachi-ukad', { rice_flour: 79, yogurt: 61, sugar: 2, coriander_leaves: 2, salt: null, water: 360, fat: 14 }], b: ['https://www.archanaskitchen.com/recipe/ukad-recipe-maharashtrian-rice-flour-porridge', { rice_flour: 40, coriander_leaves: 2, salt: null, water: 240, fat: 14 }], fat: oil(1.8), loss: 12, how: 'About 12% steams off (assumed).', serve: bowl(180), note: 'Ukadpendi made with wheat flour is close to this.',
  }),
  pair('Tandalachi bhakri', W, ['tandalachi bhakri', 'tandlachi bhakri', 'rice bhakri', 'rice flour bhakri', 'chawal ki roti', 'chawal ke aate ki roti', 'rice roti', 'rice flour roti', 'ubbu rotti', 'ari rotti', 'chokha no rotlo', 'तांदळाची भाकरी', 'चावल की रोटी', 'ચોખાનો રોટલો'], {
    main: 'rice_flour', a: ['https://smithakalluraya.com/ubbu-rotti-coorgi-rotti-rice-bhakri-recipe/', { rice_flour: 158, maida: 16, salt: null, oil_in_dough_sunflower: 14 }], b: ['https://hebbarskitchen.com/akki-roti-recipe-cooked-rice-rice-roti/', { rice_flour: 218, salt: null, oil_in_dough_sunflower: 0 }], fat: null, water: 200, moisture: 38, how: 'Dry-roasted: assumed 38% water, as other bhakri.', serve: [['bhakri', { g: 65 }, '1 bhakri (65 g)', 'Assumed']], note: 'The second recipe’s cup of cooked rice is counted as 60 g of dry rice flour.',
  }),
  pair('Varan', W, ['varan', 'sadhe varan', 'sade varan', 'sadha varan', 'ambat varan', 'ambat gode varan', 'ambat god varan', 'gode varan', 'वरण', 'साधे वरण', 'आंबट वरण', 'વરણ'], {
    main: 'tuvar_dal', a: ['https://mayuris-jikoni.com/2026/10/28/varan/', { tuvar_dal: 205, turmeric: 1, cumin: 2, salt: 6, water: 840, fat: 13 }], fat: oil(2.2, 'ghee'), loss: 10, how: 'About a tenth boils off (assumed).', whole: true, serve: bowl(200), note: 'Ambat varan adds tamarind and jaggery: a little more sugar and salt.',
  }),
  plate('Mutton kathi roll', S, ['mutton roll', 'mutton kathi roll', 'mutton kati roll', 'mutton frankie', 'kolkata mutton roll', 'mutton seekh roll', 'seekh kebab roll', 'keema roll', 'kheema roll', 'मटन रोल', 'મટન રોલ', 'মাটন রোল'], {
    parts: [['@lachha-paratha', 90], ['@boti-kebab', 90], ['onion', 25], ['green_chilli', 3], ['@lili-chutney', 10]], fat: null, unit: 'roll', label: '1 mutton roll', note: 'The amounts are assumed.', src: [{ cite: 'This library’s Lachha paratha and Boti kebab' }],
  }),
  plate('Kheema ghotala', S, ['kheema ghotala', 'keema ghotala', 'kheema ghotalo', 'keema ghotalo', 'kheema egg', 'keema egg', 'kheema per eedu', 'egg keema', 'कीमा घोटाला', 'खीमा घोटाला', 'ખીમા ઘોટાળો'], {
    parts: [['@keema-masala', 150], ['egg', 100]], fat: { type: 'butter', g: 10, heavy_factor: 2 }, unit: 'plate', label: '1 plate, without pav', loss: 8, how: 'The eggs are scrambled in: about 8% goes (assumed).', note: 'The amounts are assumed: 150 g of keema, 2 eggs and 2 teaspoons of butter.', src: [{ cite: 'This library’s Keema masala' }],
  }),
  plate('Palak pithla', W, ['palak pithla', 'palak pithale', 'palak pitla', 'spinach pithla', 'palak zunka', 'palakachi pithla', 'पालक पिठलं', 'पालक पिठले', 'પાલક પિઠલું'], {
    parts: [['@pithla', 170], ['spinach', 45]], fat: null, unit: 'katori', label: '1 katori', loss: 5, how: 'The spinach wilts: about 5% goes (assumed).', whole: true, note: 'Spinach stirred into this library’s pithla, as the source suggests; the amount is assumed.', src: [{ cite: 'Whisk Affair, Maharashtrian pithla: greens such as spinach can be added', url: 'https://www.whiskaffair.com/pithla-recipe/' }],
  }),
];
