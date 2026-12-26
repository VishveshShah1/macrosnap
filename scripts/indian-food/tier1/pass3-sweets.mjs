// Tier 1, third pass (2026-12-26): Gujarati sweets the list had missed. Two home recipes averaged (two-recipes.mjs).
import { pair, off } from '../two-recipes.mjs';

const usda = (id, what, figures) => ({ cite: `USDA FoodData Central branded food ${id}, ${what}: ${figures} per 100 g` });

export const DISHES = [
  pair('Tal na ladoo', 'Sweets', ['til ladoo', 'til laddu', 'til ke ladoo', 'til gud ladoo', 'tilgul', 'tilgul ladoo', 'tal na ladu', 'tal ni ladu', 'sesame ladoo', 'sesame balls', 'ellu urundai', 'તલ ના લાડુ', 'तिल के लड्डू', 'तिळगूळ', 'tilkut', 'tilkut gaya'], {
    main: 'sesame',
    a: ['https://www.cookingcarnival.com/til-laddu/', { sesame: 150, jaggery: 150, peanuts: 80, cardamom: 1.5, fat: 25.6 }], b: ['https://aromaticessence.co/til-laddu/', { sesame: 150, peanuts: 20, cardamom: 1, fat: 6.4, jaggery: 150, water: 30 }],
    fat: { type: 'ghee', heavy_factor: 1.5 }, moisture: 4, how: 'Assumed 4% water: roasted seeds set in cooked jaggery.', refined: true,
    serve: [['ladoo', { g: 20 }, '1 ladoo', 'cookingcarnival.com: 18 from about 390 g']],
    src: [off('0051179300200', 'Swad Til Laddoo', '28.6 g fat, 536 kcal'), off('5001111929490', 'Til Ladoo', '29.4 g fat, 530 kcal')],
  }),
  pair('Tal ni chikki', 'Sweets', ['til chikki', 'tal ni chikki', 'tal sankli', 'tal sankali', 'til patti', 'til gajak', 'gajak', 'gazak', 'gajjak', 'sesame chikki', 'sesame brittle', 'ellu mittai', 'તલ ની ચીકી', 'તલની ચીક્કી', 'तिल चिक्की', 'tal chikki', 'તલ સાંકળી', 'तिल की चिक्की', 'गजक'], {
    main: 'sesame',
    a: ['https://mayuris-jikoni.com/2012/01/15/tal-sankari-til-chikki/', { sesame: 250, jaggery: 250, cardamom: 1.5, fat: 25.6 }], b: ['https://www.cookwithmanali.com/til-chikki/', { sesame: 200, fat: 9, jaggery: 200 }],
    fat: { type: 'ghee', heavy_factor: 1.5 }, moisture: 3, how: 'Assumed 3% water: a hard brittle.', refined: true,
    serve: [['piece', { g: 15 }, '1 piece', 'cookwithmanali.com: 30 from about 400 g']],
    src: [off('0011433160391', 'Deep Sesame Chikki', '27.3 g fat, 515 kcal'), off('8193080115527', 'Royal Gold Thin Sesame Chikki', '29.3 g fat, 530 kcal')],
  }),
  pair('Shing na ladoo', 'Sweets', ['peanut ladoo', 'peanut laddu', 'sing na ladoo', 'singdana na ladoo', 'moongfali ke ladoo', 'mungfali ladoo', 'shengdana ladoo', 'kadalai urundai', 'verkadalai urundai', 'સિંગ ના લાડુ', 'मूंगफली के लड्डू', 'शेंगदाणा लाडू'], {
    main: 'peanuts',
    a: ['https://www.spiceupthecurry.com/peanut-ladoo/', { peanuts: 146, sesame: 36, cardamom: 1, dry_ginger: 0.9, jaggery: 100, fat: 12.8 }], b: ['https://www.vegrecipesofindia.com/peanut-ladoo-recipe/', { peanuts: 160, jaggery: 66.66 }],
    fat: { type: 'ghee', heavy_factor: 1.5 }, moisture: 4, how: 'Assumed 4% water: roasted peanuts bound with jaggery.', refined: true,
    serve: [['ladoo', { g: 25 }, '1 ladoo', 'spiceupthecurry.com: 11 from about 290 g']],
    src: [off('0051179300309', 'Swad Peanut Laddoo', '29.6 g fat, 519 kcal'), off('0636374921346', 'Peanut Ladoo', '30 g fat')],
  }),
  pair('Gundar pak', 'Sweets', ['gundar pak', 'gund pak', 'gond pak', 'gunder pak', 'guder pak', 'gundar ni pak', 'edible gum sweet', 'ગુંદર પાક', 'ગુંદ પાક', 'गोंद पाक'], {
    main: 'gond',
    a: ['https://www.nehascookbook.com/gunder-pak-recipe-gujarati-gond-pak-halwai-style-gond-pak/', { gond: 250, sugar: 250, khoya_from_milk: 500, cashews: 70, almonds: 70, coconut_dry: 100, dry_ginger: 5.2, cardamom: 2, nutmeg: 1, fat: 250 }],
    b: ['https://hebbarskitchen.com/gujarati-sukhdi-recipe-gond-pak-recipe/', { gond: 80, cashews: 34.25, almonds: 71.5, fat: 205, atta: 120, coconut_dry: 46.5, jaggery: 200, cardamom: 1 }],
    fat: { type: 'ghee', heavy_factor: 1.25 }, moisture: 8, how: 'Assumed 8% water, as sukhdi and adadiya pak.', refined: true,
    serve: [['piece', { g: 35 }, '1 piece', 'Assumed as adadiya pak']],
  }),
  pair('Gond na ladoo', 'Sweets', ['gond ladoo', 'gond ke ladoo', 'gond ke laddu', 'gundar na ladoo', 'gund na ladu', 'dink ladoo', 'dinkache ladoo', 'ગુંદર ના લાડુ', 'गोंद के लड्डू', 'डिंक लाडू'], {
    main: 'atta',
    a: ['https://www.vegrecipesofindia.com/gond-ke-laddu/', { atta: 250, gond: 100, sugar: 200, almonds: 16, cashews: 17.2, pistachios: 15.4, raisins: 18, cardamom: 2, fat: 102.5 }], b: ['https://www.spiceupthecurry.com/gond-ke-laddu/', { fat: 307.5, coconut_dry: 46.5, cashews: 274, gond: 150, atta: 300, nutmeg: 1.1, dry_ginger: 7.8, green_chilli: 9.4, cardamom: 2, jaggery: 250 }],
    fat: { type: 'ghee', heavy_factor: 1.25 }, moisture: 5, how: 'Assumed 5% water: roasted flour, fried gum and nuts bound with ghee.', refined: true,
    serve: [['ladoo', { g: 38 }, '1 ladoo', 'spiceupthecurry.com: 36 from about 1.35 kg']],
    note: 'Edible gum is counted as fibre by USDA’s gum entry.',
  }),
  pair('Methi na ladoo', 'Sweets', ['methi ladoo', 'methi ke ladoo', 'methi laddu', 'fenugreek ladoo', 'methi na ladu', 'મેથી ના લાડુ', 'मेथी के लड्डू', 'methi pak', 'methipak'], {
    a: ['https://www.nehascookbook.com/methi-ladoo-recipe-methi-ke-ladoo-methi-gond-ladoo/', { fenugreek_seed: 60, milk: 244, gond: 80, almonds: 35.75, cashews: 34.25, coconut_dry: 93, poppy_seed: 17.6, water: 30, atta: 120, urad_raw: 120, besan: 11.6, fat: 410, jaggery: 400, dry_ginger: 10.4, cardamom: 2 }],
    fat: { type: 'ghee', heavy_factor: 1.15, g: 410 }, moisture: 6, how: 'Assumed 6% water, as gond na ladoo.', refined: true,
    serve: [['ladoo', { g: 45 }, '1 ladoo', 'Assumed; the recipe’s own are nearly twice that']],
  }),
  pair('Khajur pak', 'Sweets', ['khajur pak', 'khajur roll', 'khajur barfi', 'khajoor burfi', 'dates roll', 'dates and nuts roll', 'date nut roll', 'dates barfi', 'khajur ladoo', 'khajoor ladoo', 'dates ladoo', 'ખજૂર પાક', 'खजूर बर्फी', 'खजूर रोल', 'date roll'], {
    main: 'dates',
    a: ['https://www.subbuskitchen.com/dates-and-nuts-roll-khajur-roll/', { dates: 220.5, cashews: 34.25, almonds: 35.75, walnuts: 29.25, pistachios: 30.75, fat: 8.6, coconut_dry: 3.88 }], b: ['https://www.jcookingodyssey.com/date-rolls-khajur-barfi/', { dates: 500, pistachios: 250, fat: 12.8, coconut_dry: 14.5 }],
    fat: { type: 'ghee', heavy_factor: 1.5 }, moisture: 14, how: 'Assumed 14% water: dates (21%) cooked down with dry nuts.', whole: true,
    serve: [['piece', { g: 20 }, '1 piece', 'subbuskitchen.com: 22 from about 400 g']],
  }),
  pair('Dry fruit ladoo', 'Sweets', ['dry fruit laddu', 'dry fruits ladoo', 'dryfruit ladoo', 'dry fruit na ladoo', 'nuts ladoo', 'anjeer ladoo', 'anjeer barfi', 'dry fruit barfi', 'energy ladoo', 'ડ્રાય ફ્રુટ લાડુ', 'ड्राई फ्रूट लड्डू'], {
    main: 'dates',
    a: ['https://www.vegrecipesofindia.com/dry-fruits-ladoo-recipe/', { dates: 147, almonds: 24, raisins: 18, cashews: 17.2, dry_figs: 67.2, coconut_dry: 5.8, cardamom: 0.4, fat: 4 }], b: ['https://pipingpotcurry.com/dry-fruit-ladoo/', { almonds: 71.5, cashews: 68.5, pistachios: 30.75, dates: 110.25, cardamom: 1, fat: 2.15 }],
    fat: { type: 'ghee', heavy_factor: 2 }, moisture: 13, how: 'Assumed 13% water: dates and figs with roasted nuts.', whole: true,
    serve: [['ladoo', { g: 25 }, '1 ladoo', 'vegrecipesofindia.com: 10 from about 280 g']],
    src: [off('8906142773968', 'Bolas Anjeer Dry Fruits Barfi', '18.8 g fat, 435 kcal')],
  }),
  pair('Thabdi penda', 'Sweets', ['thabdi penda', 'thabdi peda', 'thabadi peda', 'thabdi', 'gopnath penda', 'kathiyawadi thabdi', 'થાબડી પેંડા', 'થાબડી'], {
    a: ['https://www.nehascookbook.com/thabdi-peda-recipe-traditional-gujarati-style-thabdi-peda-recipe-peda-recipe/', { milk: 1017, sugar: 150 }],
    fat: null, moisture: 14, how: 'Assumed 14% water, as penda.', refined: true,
    serve: [['penda', { g: 25 }, '1 penda', 'Assumed as penda']],
    note: 'The recipe’s 230 g of sugar gives 64% carbohydrate, more than any penda label, so 150 g is counted.', src: [off('8904004420227', 'Haldiram’s Mathura Peda', '15.6 g fat, 51.3 g carbohydrate')],
  }),
  pair('Rajgira no sheero', 'Farali', ['rajgira sheera', 'rajgira halwa', 'rajgira ka halwa', 'rajgara no shiro', 'amaranth halwa', 'farali sheero', 'vrat ka halwa', 'રાજગરા નો શીરો', 'राजगिरा हलवा'], {
    main: 'rajgira',
    a: ['https://www.whiskaffair.com/rajgira-halwa-recipe/', { fat: 102.5, rajgira: 90, milk: 244, sugar: 100, cardamom: 2, almonds: 16 }], b: ['https://mayuris-jikoni.com/2014/07/09/rajgira-halwa-sheero/', { rajgira: 60, milk: 274.5, jaggery: 66.66, sugar: 25.2, fennel_seed: 1, dry_ginger: 0.45, cardamom: 1, almonds: 16, fat: 51.2 }],
    fat: { type: 'ghee', heavy_factor: 1.4 }, moisture: 36, how: 'Assumed 36% water, as sooji no sheero.', refined: true, whole: false,
    serve: [['katori', { g: 150 }, '1 katori', 'Assumed as other sheero']],
  }),
  pair('Shakkariya no sheero', 'Farali', ['sweet potato halwa', 'shakarkandi halwa', 'shakkariya no shiro', 'shakarkand ka halwa', 'ratalyacha sheera', 'શક્કરિયા નો શીરો', 'शकरकंदी का हलवा', 'sakkariya no shiro'], {
    main: 'sweet_potato',
    a: ['https://rakskitchen.net/sweet-potato-halwa-recipe-sakkaraivalli-kizhangu-halwa/', { sweet_potato: 260, sugar: 100, fat: 51.25, almonds: 6, cashews: 12.8, cardamom: 0.4 }], b: ['https://www.spiceupthecurry.com/sweet-potato-halwa-recipe/', { sweet_potato: 182, fat: 25.6, milk: 122, sugar: 31.5, cardamom: 0.5, nutmeg: 0.4, cashews: 12.9 }],
    fat: { type: 'ghee', heavy_factor: 1.5 }, moisture: 46, how: 'Assumed 46% water: boiled sweet potato (80%) roasted in ghee until it leaves the pan.', refined: true,
    serve: [['katori', { g: 140 }, '1 katori', 'Assumed as other sheero']],
  }),
  pair('Gol ni rotli', 'Breads', ['sweet paratha', 'gur ka paratha', 'gud paratha', 'meetha paratha', 'cheeni paratha', 'sugar paratha', 'jaggery paratha', 'gur ki roti', 'gol papdi rotli', 'ગોળ ની રોટલી', 'મીઠા પરાઠા', 'गुड़ का पराठा'], {
    a: ['https://www.vegrecipesofindia.com/sugar-paratha-sweet-paratha/', { atta: 240, water: 100, fat: 32, salt: 1.5, jaggery: 250 }],
    fat: { type: 'ghee', heavy_factor: 1.6 }, moisture: 22, how: 'Assumed 22% water: a griddled wheat bread (34%) around dry jaggery.', refined: true,
    serve: [['paratha', 1 / 10, '1 paratha']], note: 'Ghee "as required": ½ tsp a side assumed.',
  }),
];
