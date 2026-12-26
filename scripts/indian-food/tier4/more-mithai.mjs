// Tier 4, third pass (2026-12-26): mithai, halwa, kheer and cakes the list had missed. Two home recipes averaged
// (two-recipes.mjs). For sweets fried and soaked in syrup only the syrup taken up is counted, set by packet labels.
import { pair, friedRange, takesUp, off } from '../two-recipes.mjs';

const M = 'Mithai and sweets';
const JALEBI = off('5015093130188', 'Royal Jalebi', '12.7 g fat, 65.9 g carbohydrate, 50.3 g sugar');
const GUJIYA = off('8904063213297', 'Haldiram’s Gujiya', '21.3 g fat, 63.8 g carbohydrate');
const PURI = { cite: 'Murthy et al. 2015, puri: oil taken up 6.5–14.5% of the eaten weight' };
const PAN = 'Cooked down in the pan until it leaves the sides.';
const barfi = (g) => [['piece', { g }, '1 piece', 'Assumed sweet-shop piece']];
const bowl = (g) => [['katori', { g }, '1 katori (200 ml)', 'Assumed']];
const MILK = 'The milk is simmered down; the water left is assumed, as kheer (about 70%).';

export const DISHES = [
  pair('Imarti', M, ['imarti', 'jangri', 'jaangiri', 'jhangiri', 'emarti', 'amriti', 'omriti', 'इमरती', 'ஜாங்கிரி', 'ઇમરતી', 'অমৃতি', 'jangiri', 'jhangri'], {
    main: 'urad_raw',
    a: ['https://rakskitchen.net/jangri-recipe-indian-diwali-sweet-recipes/', { urad_raw: 155.25, rice_flour: 3.3, salt: 0.4, sugar: 170, water: 120, lemon_juice: 2.5 }], b: ['https://www.subbuskitchen.com/jangri/', { urad_raw: 207, rice: 7.71, sugar: 230 }],
    fat: friedRange(8.8, 12.7, 16, 'ghee'), moisture: 20, how: 'Assumed 20% water, a little softer than jalebi.', refined: true,
    serve: [['piece', { g: 35 }, '1 imarti', 'Assumed'], ['small piece', 1 / 25, '1 small imarti']],
    note: 'No label was found: the fat is jalebi’s, and about 1.1 g of sugar per gram of dal is taken up from the syrup (assumed).', src: [JALEBI],
  }),
  pair('Boondi ladoo', M, ['boondi ladoo', 'boondi laddu', 'bundi ladoo', 'boondi ke ladoo', 'bundi na ladoo', 'kunjaladu', 'tirupati laddu', 'nukti ladoo', 'બુંદી ના લાડુ', 'बूंदी के लड्डू', 'பூந்தி லட்டு'], {
    main: 'besan',
    a: ['https://www.spiceupthecurry.com/boondi-ladoo-recipe/', { besan: 92, water: 60, sugar: 150, cardamom: 1, raisins: 18, almonds: 16, pistachios: 15.4 }], b: ['https://mayuris-jikoni.com/2018/07/30/boondi-laddoo/', { besan: 92, water: 60, ghee_in_dough: 4.3, baking_soda: 0.4, sugar: 160, cardamom: 1.4, almonds: 8, pistachios: 7.7, raisins: 9 }],
    fat: friedRange(14.6, 22.5, 26.5, 'ghee'), moisture: 15, how: 'Assumed 15% water: what the Almond House label leaves over.', refined: true,
    serve: [['ladoo', { g: 35 }, '1 ladoo', 'spiceupthecurry.com: 16 from about 480 g'], ['large ladoo', { g: 60 }, '1 large sweet-shop ladoo', 'Assumed']],
    note: 'About three quarters of the syrup’s sugar is taken up, which gives the labels’ 56 g of carbohydrate per 100 g.',
    src: [off('8906162070795', 'Almond House Mota Boondi Laddu', '22.5 g fat, 56.2 g carbohydrate, 445 kcal'), { cite: 'Gupta et al. 2016, boondi ladoo: 14.6% total fat' }],
  }),
  pair('Sweet boondi', M, ['sweet boondi', 'meethi boondi', 'mithi bundi', 'mithi boondi', 'nukti', 'meetha boondi', 'મીઠી બુંદી', 'मीठी बूंदी', 'नुक्ती'], {
    main: 'besan',
    a: ['https://aromaticessence.co/sweet-boondi/', { besan: 120, water: 60, sugar: 170, cardamom: 0.5, lemon_juice: 5, pistachios: 15.4 }], b: ['https://www.cookwithmanali.com/sweet-boondi/', { besan: 120, baking_soda: 0.4, water: 60, sugar: 160, cardamom: 0.5, cloves: 0.2 }],
    fat: friedRange(14.6, 20, 26.5, 'ghee'), moisture: 18, how: 'Assumed 18% water, a little moister than boondi ladoo.', refined: true,
    serve: [['katori', { g: 100 }, '1 katori (200 ml)', 'Assumed'], ['tablespoon', { g: 14 }, '1 tablespoon', 'Assumed']],
    note: 'Fat and syrup taken from boondi ladoo.', src: [off('8906162070795', 'Almond House Mota Boondi Laddu', '22.5 g fat, 445 kcal'), { cite: 'Gupta et al. 2016, boondi ladoo: 14.6% total fat' }],
  }),
  pair('Moong dal ladoo', M, ['moong dal ladoo', 'moong ladoo', 'moong dal laddu', 'moong ke laddu', 'pasi paruppu urundai', 'payatham urundai', 'mag ni dal na ladoo', 'nei urundai', 'मूंग दाल लड्डू', 'મગ ની દાળ ના લાડુ'], {
    main: 'moong_raw',
    a: ['https://www.vegrecipesofindia.com/moong-dal-ladoo-recipe/', { moong_raw: 200, sugar: 75, fat: 55, cardamom: 0.5 }], b: ['https://www.cookwithmanali.com/moong-dal-ladoo/', { moong_raw: 215, sugar: 150, cardamom: 0.5, fat: 51.25 }],
    fat: { type: 'ghee', heavy_factor: 1.4 }, moisture: 5, how: 'Assumed 5% water: roasted dal flour bound with ghee.', refined: true,
    serve: [['ladoo', 1 / 11, '1 ladoo']],
  }),
  pair('Sunnundalu', M, ['sunnundalu', 'minapa sunnundalu', 'urad dal ladoo', 'ulundu urundai', 'adad na ladoo', 'minapa sunni undalu', 'సున్నుండలు', 'उड़द दाल लड्डू'], {
    main: 'urad_raw', a: ['https://www.vegrecipesofindia.com/urad-dal-ladoo-recipe/', { urad_raw: 230, sugar: 70, fat: 80, cardamom: 0.7 }], b: ['https://hebbarskitchen.com/urad-dal-ladoo-recipe-urad-dal-laddu/', { urad_raw: 310.5, sugar: 100, cardamom: 1, fat: 51.25, raisins: 18 }],
    fat: { type: 'ghee', heavy_factor: 1.4 }, moisture: 5, how: 'Assumed 5% water: roasted dal flour bound with ghee.', refined: true,
    serve: [['ladoo', 1 / 11, '1 ladoo']],
  }),
  pair('Malai ladoo', M, ['malai ladoo', 'malai laddu', 'paneer ladoo', 'kesar malai ladoo', 'chenna ladoo', 'मलाई लड्डू', 'મલાઈ લાડુ'], {
    main: 'paneer',
    a: ['https://maayeka.com/2020/09/kesar-malai-ladoo.html', { paneer: 350, evaporated_milk: 183.75, sugar: 100, milk_powder: 64, cardamom: 1, water: 5, pistachios: 8.4 }], b: ['https://nishkitchen.com/paneer-ladoo-malai-ladoo-video/', { condensed_milk: 153, cardamom: 1, ghee_in_dough: 3, paneer: 360, raisins: 9, almonds: 16 }],
    fat: null, moisture: 30, how: 'Assumed 30% water, as kalakand.', refined: true,
    serve: [['ladoo', { g: 38 }, '1 ladoo', 'maayeka.com: 15 from about 570 g']], note: 'The second recipe’s 2 litres of milk are counted as 360 g of paneer.',
  }),
  pair('Besan barfi', M, ['besan barfi', 'besan burfi', 'besan ki barfi', 'besan chakki', 'gram flour barfi', 'mohan barfi', 'बेसन बर्फी', 'બેસન બરફી'], {
    main: 'besan',
    a: ['https://pipingpotcurry.com/besan-barfi/', { besan: 276, fat: 205, sugar: 300, cardamom: 2, almonds: 5.4, pistachios: 3.15 }], b: ['https://binjalsvegkitchen.com/besan-burfi/', { fat: 102.5, besan: 138, sugar: 90, cardamom: 0.5, almonds: 12 }],
    fat: { type: 'ghee', heavy_factor: 1.25 }, moisture: 7, how: 'Assumed 7% water: what the label leaves over is about 11%.', refined: true,
    serve: barfi(30), src: [off('0819429000108', 'Brar’s Besan Barfi', '22.7 g fat, 477 kcal')],
  }),
  pair('Pista barfi', M, ['pista barfi', 'pista burfi', 'pistachio barfi', 'pistachio burfi', 'pista ki barfi', 'badam pista barfi', 'पिस्ता बर्फी', 'પિસ્તા બરફી'], {
    main: 'pistachios',
    a: ['https://sinfullyspicy.com/pistachio-burfi-no-sugar-syrup/', { milk: 120, sugar: 75, pistachios: 110, milk_powder: 190, cardamom: 1, water: 15, butter_unsalted: 60 }], b: ['https://aromaticessence.co/badam-pista-burfi-almond-and-pistachio-fudge/', { condensed_milk: 300, almonds: 64, pistachios: 61.5, cardamom: 1, ghee_in_dough: 12.8 }],
    fat: null, moisture: 14, how: 'Assumed 14% water, as milk barfi (lab 15%).', refined: true,
    serve: barfi(30), note: 'The first recipe’s pistachio butter is counted as pistachios.', src: [off('5015093130201', 'Royal Pista Barfi', '24.1 g fat, 472 kcal')],
  }),
  pair('Badam barfi', M, ['badam barfi', 'badam burfi', 'almond barfi', 'almond burfi', 'badam ki barfi', 'बादाम बर्फी', 'બદામ બરફી'], {
    main: 'almonds',
    a: ['https://ministryofcurry.com/badam-burfi/', { condensed_milk: 397, almonds: 200, ghee_in_dough: 25.6, cardamom: 3 }], b: ['https://sinfullyspicy.com/20-minute-khoya-badam-burfi/', { khoya_from_milk: 300, sugar: 75, almonds: 80, cardamom: 1.5 }],
    fat: null, moisture: 14, how: 'Assumed 14% water, as milk barfi (lab 15%).', refined: true,
    serve: barfi(30), src: [off('0819429000146', 'Brar’s Badam Barfi', '25 g fat, 409 kcal')],
  }),
  pair('Badam katli', M, ['badam katli', 'badam ki katli', 'almond katli', 'badam katri', 'बादाम कतली', 'બદામ કતરી'], {
    main: 'almonds',
    a: ['https://pipingpotcurry.com/badam-katli/', { sugar: 100, water: 65, cardamom: 0.5, almonds: 100, ghee_in_dough: 4.3 }], b: ['https://hebbarskitchen.com/badam-burfi-recipe-almond-badam-katli/', { almonds: 107.25, water: 360, sugar: 150, cardamom: 0.8, ghee_in_dough: 25.6 }],
    fat: null, moisture: 10, how: 'Assumed 10% water: a little drier than almond paste (14.1%).', refined: true,
    serve: [['piece', { g: 15 }, '1 piece', 'pipingpotcurry.com: 13 from about 205 g']],
  }),
  pair('Chocolate barfi', M, ['chocolate barfi', 'chocolate burfi', 'chocolate mawa barfi', 'two layer chocolate barfi', 'चॉकलेट बर्फी', 'ચોકલેટ બરફી'], {
    main: 'khoya_from_milk',
    a: ['https://www.spiceupthecurry.com/chocolate-burfi-2/', { khoya_from_milk: 340, sugar: 133.34, cocoa: 10.8, almonds: 16 }], b: ['https://www.ruchiskitchen.com/chocolate-burfi-recipe/', { khoya_from_milk: 700, sugar: 250, cardamom: 2, dark_chocolate: 7.08, ghee_in_dough: 4.3, pistachios: 23.1 }],
    fat: null, moisture: 15, how: 'Lab burfi’s 15% water.', refined: true, serve: barfi(30),
  }),
  pair('Mango barfi', M, ['mango barfi', 'mango burfi', 'aam ki barfi', 'kesar mango barfi', 'aam barfi', 'मैंगो बर्फी', 'કેરી ની બરફી', 'મેંગો બરફી'], {
    main: 'khoya_from_milk',
    a: ['https://binjalsvegkitchen.com/mango-burfi/', { mango: 500, sugar: 100, ghee_in_dough: 12.8, khoya_from_milk: 250, milk: 120, cardamom: 1, milk_powder: 128, almonds: 35.75 }], b: ['https://aromaticessence.co/mango-burfi-fudge/', { mango: 375, khoya_from_milk: 100, sugar: 75, ghee_in_dough: 12.8, cardamom: 1.5, pistachios: 7.7, almonds: 8 }],
    fat: null, moisture: 20, how: 'Assumed 20% water: softer than milk barfi from the fruit.', refined: true, serve: barfi(30),
  }),
  pair('Moong dal barfi', M, ['moong dal barfi', 'moong dal burfi', 'moong barfi', 'मूंग दाल बर्फी', 'મગ ની દાળ ની બરફી'], {
    a: ['https://www.ruchiskitchen.com/moong-dal-burfi/', { fat: 153.75, moong_raw: 207, milk: 30, cardamom: 2, cashews: 34.25, sugar: 210 }],
    fat: { type: 'ghee', heavy_factor: 1.25 }, moisture: 9, how: 'Assumed 9% water, as besan barfi.', refined: true, serve: barfi(30),
  }),
  pair('Kaju pista roll', M, ['kaju roll', 'kaju pista roll', 'cashew roll', 'cashew pista roll', 'kaju pista rolls', 'काजू पिस्ता रोल', 'કાજુ પિસ્તા રોલ'], {
    main: 'cashews',
    a: ['https://www.subbuskitchen.com/kaju-pista-rolls-cashew-pistachio-rolls/', { cashews: 137, sugar: 150, water: 60, cardamom: 0.5, ghee_in_dough: 8.6, pistachios: 61.5 }], b: ['https://www.ruchiskitchen.com/kaju-pista-roll/', { cashews: 205.5, sugar: 250, water: 210, khoya_from_milk: 133.34, pistachios: 184.5, ghee_in_dough: 19.2, cardamom: 2 }],
    fat: null, moisture: 9, how: 'Assumed 9% water, as kaju katli.', refined: true,
    serve: [['roll', { g: 20 }, '1 roll', 'Assumed']], src: [off('0797677704101', 'Nanak Kaju Roll', '24.5 g fat, 480 kcal')],
  }),
  pair('Kala jamun', M, ['kala jamun', 'kalo jam', 'kalojam', 'kala jam', 'black jamun', 'pantua', 'ledikeni', 'langcha', 'dry jamun', 'काला जामुन', 'કાલા જામુન', 'পান্তুয়া', 'কালোজাম'], {
    main: 'khoya_from_milk',
    a: ['https://www.cookwithmanali.com/kala-jamun/', { khoya_from_milk: 250, paneer: 125, maida: 64, baking_soda: 0.4, cardamom: 2.5, cashews: 17.2, sugar: 250, water: 990, lemon_juice: 10 }], b: ['https://www.ruchiskitchen.com/kala-jamun-recipe/', { khoya_from_milk: 200, paneer: 61, maida: 27.3, baking_powder: 1.15, sugar: 200, water: 730, cardamom: 9, lemon_juice: 2.5 }],
    fat: friedRange(13.5, 16, 20, 'ghee'), moisture: 24, how: 'Assumed 24% water, a little drier than gulab jamun.', refined: true,
    serve: [['piece', { g: 45 }, '1 kala jamun', 'Assumed sweet-shop size']],
    note: 'Syrup taken up: 1 g of sugar per gram of khoya (assumed), which gives the labels’ 53 to 60 g of sugar once dried.', src: [off('8964000884171', 'Rehmat-e-Sheereen Kala Jamun', '16 g fat, 440 kcal')],
  }),
  pair('Bread gulab jamun', M, ['bread gulab jamun', 'instant bread gulab jamun', 'bread jamun', 'ब्रेड गुलाब जामुन', 'બ્રેડ ગુલાબ જાંબુ'], {
    main: 'white_bread',
    a: ['https://hebbarskitchen.com/instant-bread-gulab-jamun-recipe/', { sugar: 120, water: 90, cardamom: 0.6, lemon_juice: 15, white_bread: 162, milk_powder: 16, cream: 15, milk: 52.5 }], b: ['https://www.vegrecipesofindia.com/bread-gulab-jamun-recipe/', { white_bread: 162, cardamom: 0.6, sugar: 120, water: 90, milk: 82.5, pistachios: 7.7 }],
    fat: friedRange(8.4, 12.4, 17), moisture: 32, how: 'Assumed 32% water, as gulab jamun.', refined: true,
    serve: [['piece', 1 / 10, '1 piece']], note: 'Fat taken from packaged gulab jamun; about 60% of the syrup’s sugar is counted as taken up (assumed).', src: [off('8904004405934', 'Haldiram’s Gulab Jamun', '12.4 g fat'), off('8904063252548', 'Haldiram Gulab Jamun', '8.4 g fat')],
  }),
  pair('Rajbhog', M, ['rajbhog', 'raj bhog', 'kesar rasgulla', 'rajbhog sweet', 'kesari rasgulla', 'राजभोग', 'રાજભોગ', 'রাজভোগ'], {
    a: ['https://hebbarskitchen.com/rajbhog-sweet-recipe-kesar-rasgulla/', { paneer: 230, semolina: 10, cashews: 8, almonds: 5, pistachios: 5, sugar: 150, cardamom: 0.3, water: 330 }],
    fat: null, moisture: 52, how: 'Assumed 52% water: a syrupy chenna ball, between rasgulla and the label.', refined: true,
    serve: [['piece', 1 / 10, '1 rajbhog']],
    note: 'The recipe’s 1½ litres of milk are counted as 230 g of chenna (as paneer), and half of its 300 g of sugar as taken up (assumed).', src: [off('0809944701048', 'Rajbhog', '3.8 g fat, 175 kcal, 26 g sugar')],
  }),
  pair('Chhena poda', M, ['chhena poda', 'chena poda', 'chenna poda', 'chhenapoda', 'odia cheesecake', 'burnt cheese dessert', 'ଛେନା ପୋଡ଼', 'छेना पोड़ा'], {
    main: 'paneer',
    a: ['https://www.vegrecipesofindia.com/chhena-poda-recipe/', { paneer: 250, jaggery: 125, cardamom: 1, rice_flour: 4.95, ghee_in_dough: 6.45 }], b: ['https://hebbarskitchen.com/chenna-poda-recipe-chhena-poda/', { paneer: 330, sugar: 50, semolina: 21, water: 45, ghee_in_dough: 4, almonds: 6, cashews: 8, raisins: 18, cardamom: 0.5 }],
    fat: null, loss: 14, how: 'Baked until dark: about 14% lost (assumed).', refined: true,
    serve: [['slice', 1 / 6, '1 slice']], note: 'The second recipe’s 2 litres of milk are counted as 330 g of chenna (as paneer).',
  }),
  pair('Karachi halwa', M, ['karachi halwa', 'bombay halwa', 'bombay karachi halwa', 'cornflour halwa', 'corn flour halwa', 'rubber halwa', 'halwa tukda', 'mumbai halwa', 'कराची हलवा', 'કરાચી હલવો', 'બોમ્બે હલવો', 'mahim halwa'], {
    main: 'cornstarch',
    a: ['https://www.vegrecipesofindia.com/karachi-halwa-recipe/', { cornstarch: 100, water: 365, sugar: 200, lemon_juice: 5, fat: 50, cardamom: 1, almonds: 13.96, cashews: 14.31 }], b: ['https://www.vidhyashomecooking.com/karachi-halwa-corn-flour-halwa-bombay-halwa/', { cornstarch: 64, water: 480, lemon_juice: 1.25, sugar: 250, fat: 68.33, pistachios: 15.4 }],
    fat: { type: 'ghee', heavy_factor: 1.3 }, moisture: 13, how: 'Assumed 13% water: a chewy set halwa (labels leave 7.5%).', refined: true,
    serve: barfi(25), src: [off('8906010365967', 'GRB Ghee Bombay Halwa', '12.5 g fat, 77.5 g carbohydrate, 438 kcal')],
  }),
  pair('Badam halwa', M, ['badam halwa', 'almond halwa', 'badam ka halwa', 'badam no halvo', 'badam sheera', 'बादाम का हलवा', 'બદામ નો હલવો', 'பாதாம் அல்வா'], {
    main: 'almonds',
    a: ['https://www.sharmispassions.com/special-badam-halwa-recipe/', { almonds: 71.5, fat: 76.85, sugar: 125.2, water: 95 }], b: ['https://www.funfoodfrolic.com/karnataka-style-badam-halwa/', { almonds: 500, milk: 488, sugar: 67, cardamom: 2, fat: 51 }],
    fat: { type: 'ghee', heavy_factor: 1.3 }, moisture: 22, how: PAN + ' Assumed 22% water.', refined: true,
    serve: [['serving', { g: 60 }, '1 small serving', 'Assumed']], src: [off('8906036676283', 'Nandini Badam Halwa', '40.2 g fat, 569 kcal (drier)')],
  }),
  pair('Beetroot halwa', M, ['beetroot halwa', 'beet halwa', 'beetroot ka halwa', 'chukandar ka halwa', 'beet no halvo', 'चुकंदर का हलवा', 'બીટ નો હલવો', 'chukandar halwa'], {
    main: 'beetroot',
    a: ['https://mayuris-jikoni.com/2012/08/10/beetroot-halwa/', { beetroot: 272, sugar: 50, milk: 244, milk_powder: 96, cream: 45, fat: 38.4, cardamom: 2, almonds: 20 }], b: ['https://www.indianveggiedelight.com/instant-pot-beetroot-halwa/', { beetroot: 612, almonds: 143, sugar: 100, khoya_from_milk: 100, fat: 38.4, cardamom: 1, cashews: 34.25, raisins: 18, pistachios: 15.4 }],
    fat: { type: 'ghee', heavy_factor: 1.5 }, moisture: 55, how: 'Assumed 55% water, as gajar halwa.', refined: true, serve: bowl(150),
  }),
  pair('Besan halwa', M, ['besan halwa', 'besan ka halwa', 'besan sheera', 'besan no sheero', 'gram flour halwa', 'besan ka sheera', 'बेसन का हलवा', 'બેસન નો શીરો'], {
    main: 'besan',
    a: ['https://www.vegrecipesofindia.com/besan-halwa-recipe/', { fat: 51.25, besan: 92, milk: 366, sugar: 66.66, cardamom: 0.5, pistachios: 3.15, almonds: 5.4 }], b: ['https://www.cookwithmanali.com/besan-halwa/', { fat: 100, besan: 55, milk: 183, water: 120, sugar: 75, cardamom: 1, cashews: 12.9 }],
    fat: { type: 'ghee', heavy_factor: 1.4 }, moisture: 40, how: PAN + ' Assumed 40% water, a little softer than sooji halwa.', refined: true, serve: bowl(150),
  }),
  pair('Banana halwa', M, ['banana halwa', 'kerala banana halwa', 'nendran halwa', 'kela halwa', 'kele ka halwa', 'pazham halwa', 'kela no halvo', 'केले का हलवा', 'കായ ഹല്‍വ'], {
    main: 'banana',
    a: ['https://hebbarskitchen.com/banana-halwa-recipe-kele-ka-halwa/', { banana: 1000, fat: 51.25, jaggery: 500, water: 60, cardamom: 0.5, cashews: 25.8 }], b: ['https://rakskitchen.net/banana-halwa-recipe-with-jaggery/', { banana: 354, jaggery: 180, sugar: 50, lemon_juice: 5, fat: 51.2, cashews: 16, cardamom: 0.2 }],
    fat: { type: 'ghee', heavy_factor: 1.5 }, moisture: 28, how: PAN + ' Assumed 28% water: set enough to slice.', refined: true, serve: barfi(35),
  }),
  pair('Dates halwa', M, ['dates halwa', 'khajur halwa', 'khajoor ka halwa', 'khajur no halvo', 'date halwa', 'खजूर का हलवा', 'ખજૂર નો હલવો'], {
    main: 'dates',
    a: ['https://hebbarskitchen.com/dates-halwa-recipe-khajoor-ka-halwa/', { dates: 260, water: 360, fat: 102.5, cardamom: 0.5, cornstarch: 16, cashews: 16 }], b: ['https://www.sharmispassions.com/dates-halwa-recipe/', { dates: 147, fat: 68.33, sugar: 25.2, water: 120, cardamom: 0.5, cashews: 8.6 }],
    fat: { type: 'ghee', heavy_factor: 1.4 }, moisture: 25, how: PAN + ' Assumed 25% water.', refined: true, serve: barfi(35),
  }),
  pair('Bread halwa', M, ['bread halwa', 'bread ka halwa', 'bread no halvo', 'ब्रेड का हलवा', 'બ્રેડ નો હલવો'], {
    main: 'white_bread',
    a: ['https://www.vegrecipesofindia.com/bread-halwa-recipe/', { fat: 38.4, cashews: 17.2, raisins: 9, white_bread: 70, sugar: 94.5, milk: 366, cardamom: 1 }], b: ['https://www.sharmispassions.com/bread-halwa-recipe/', { white_bread: 216, sugar: 116.67, fat: 119.58, milk: 366, cardamom: 0.5, cashews: 25.2, water: 120 }],
    fat: { type: 'ghee', heavy_factor: 1.4 }, moisture: 42, how: PAN + ' Assumed 42% water.', refined: true, serve: bowl(150),
  }),
  pair('Ashoka halwa', M, ['ashoka halwa', 'asoka halwa', 'thiruvaiyaru halwa', 'moong dal sheera south indian', 'அசோகா அல்வா'], {
    main: 'moong_raw',
    a: ['https://www.subbuskitchen.com/asoka-halwa/', { moong_raw: 103.5, atta: 30, fat: 102.5, sugar: 200, cashews: 24, cardamom: 2, water: 480 }], b: ['https://hebbarskitchen.com/ashoka-halwa-recipe-asoka-halwa-recipe/', { fat: 68.35, moong_raw: 103.5, water: 480, atta: 15, sugar: 150, cardamom: 0.5, cashews: 17.2, raisins: 18 }],
    fat: { type: 'ghee', heavy_factor: 1.4 }, moisture: 38, how: PAN + ' Assumed 38% water, as moong dal halwa.', refined: true, serve: bowl(150),
  }),
  pair('Rava kesari', M, ['rava kesari', 'kesari', 'kesari bath', 'kesari bhath', 'sooji kesari', 'sheera kesari', 'रवा केसरी', 'ಕೇಸರಿ ಬಾತ್', 'ரவா கேசரி'], {
    main: 'semolina',
    a: ['https://www.spiceupthecurry.com/rava-kesari-recipe/', { fat: 38.4, cashews: 17.2, raisins: 18, semolina: 125.25, water: 540, sugar: 150 }], b: ['https://www.sharmispassions.com/rava-kesari-recipe/', { semolina: 83.5, water: 360, sugar: 200, fat: 64.85, cardamom: 0.5, cashews: 24, raisins: 5 }],
    fat: { type: 'ghee', heavy_factor: 1.5 }, moisture: 48, how: 'The semolina takes up the water: about 48% is left (assumed).', refined: true, serve: bowl(150),
  }),
  pair('Pineapple sheera', M, ['pineapple sheera', 'pineapple kesari', 'ananas sheera', 'pineapple halwa', 'pineapple sheero', 'pineapple kesari bath', 'अननस शिरा', 'પાઈનેપલ શીરો'], {
    a: ['https://ministryofcurry.com/pineapple-sheera/', { fat: 153.75, semolina: 167, atta: 30, besan: 11.6, pineapple_raw: 577.5, sugar: 200, water: 720, almonds: 8, pistachios: 0.7 }],
    fat: { type: 'ghee', heavy_factor: 1.4 }, moisture: 54, how: 'The semolina takes up the water and juice: about 54% is left (assumed).', refined: true, serve: bowl(150),
  }),
  pair('Khaja', M, ['khaja', 'chirote', 'chiroti', 'chirota', 'puri khaja', 'silao khaja', 'खाजा', 'चिरोटे', 'ખાજા', 'ଖଜା', 'khaja silao'], {
    main: 'maida',
    a: ['https://ministryofcurry.com/chirote/', { maida: 250, semolina: 20.88, salt: 1.5, ghee_in_dough: 64, water: 240, baking_powder: 4.6, rice_flour: 29.7, sugar: 120, lemon_juice: 5, cardamom: 2, pistachios: 15.4 }], b: ['https://www.jcookingodyssey.com/kesar-khaja/', { maida: 250, salt: 0.4, ghee_in_dough: 64, sugar: 120, water: 240, cardamom: 0.4, rice_flour: 9.9 }],
    fat: friedRange(24, 28, 34), moisture: 8, how: 'Assumed 8% water: crisp fried layers with a sugar coat.', refined: true,
    serve: [['piece', { g: 25 }, '1 piece', 'Assumed']],
    note: 'Lower confidence: no label was found, so the fat sits between gujiya (21%) and shakkarpara (30%). About half the syrup’s sugar stays on (assumed).', src: [GUJIYA, { cite: 'Shakkarpara’s 22–41% total fat, as used in this library' }],
  }),
  pair('Chandrakala', M, ['chandrakala', 'suryakala', 'suryakala chandrakala', 'chandrakala sweet', 'mawa pastry sweet', 'mawa kachori', 'mawa ki kachori', 'jodhpuri mawa kachori', 'चंद्रकला', 'मावा कचौरी', 'ચંદ્રકલા'], {
    main: 'maida',
    a: ['https://www.sharmispassions.com/suryakala-chandrakala-sweet-recipe/', { maida: 125, ghee_in_dough: 25.6, salt: 0.75, sugar: 70, water: 120, khoya_from_milk: 150, cardamom: 0.2, almonds: 8, cashews: 8 }], b: ['https://maayeka.com/2013/10/chandrakala.html', { maida: 187.5, ghee_in_dough: 51.2, khoya_from_milk: 200, coconut_dry: 5.8, sugar: 120, cardamom: 1, water: 240, almonds: 10, cashews: 10 }],
    fat: takesUp(4, 6, 10, 'ghee'), moisture: 12, how: 'Assumed 12% water, as ghughra with a thin syrup coat.', refined: true,
    serve: [['piece', { g: 40 }, '1 piece', 'Assumed']],
    note: 'The frying ghee is puri’s uptake on the shell, about 60% of the weight. Under half of the syrup’s sugar stays on (assumed).', src: [GUJIYA, PURI],
  }),
  pair('Lavang latika', M, ['lavang latika', 'laung latika', 'laung lata', 'lavang lata', 'labanga latika', 'लवंग लतिका', 'লবঙ্গ লতিকা', 'લવિંગ લતિકા', 'lobongo lotika'], {
    a: ['https://www.jeyashriskitchen.com/lavang-latika-diwali-sweet-recipes/', { maida: 125, semolina: 6.96, salt: 0.4, oil_in_dough_sunflower: 9, khoya_from_milk: 200, sugar: 100, cashews: 10, cardamom: 0.4, water: 120, cloves: 1.8, coconut_fresh: 14 }],
    fat: takesUp(4, 6, 10, 'ghee'), moisture: 13, how: 'Assumed 13% water, as chandrakala.', refined: true,
    serve: [['piece', 1 / 18, '1 piece']],
    note: 'The frying ghee is puri’s uptake on the shell. Half of the syrup’s sugar stays on (assumed).', src: [GUJIYA, PURI],
  }),
  pair('Adhirasam', M, ['adhirasam', 'athirasam', 'ariselu', 'arisalu', 'arisa pitha', 'kajjaya', 'anarsa', 'anarase', 'anarse', 'அதிரசம்', 'అరిసెలు', 'अनरसा', 'अनारसे'], {
    main: 'rice',
    a: ['https://rakskitchen.net/adhirasam-recipe-deepavali-recipes/', { rice: 277.5, jaggery: 200, sesame: 9, dry_ginger: 0.23, cardamom: 0.25, ghee_in_dough: 12.8 }], b: ['https://www.subbuskitchen.com/adhirasam/', { rice: 185, jaggery: 200, cardamom: 1 }],
    fat: friedRange(7, 12, 18, 'ghee'), moisture: 14, how: 'Assumed 14% water: a chewy fried rice and jaggery disc.', refined: true,
    serve: [['piece', { g: 28 }, '1 adhirasam', 'rakskitchen.net: 20 from about 560 g']],
    note: 'Fat from packaged unniyappam (12%), the same rice and jaggery batter fried.', src: [off('0664648120157', 'Daily Delight Unniyappam', '12 g fat, 380 kcal')],
  }),
  pair('Narkel naru', M, ['narkel naru', 'narkel nadu', 'narkel er naru', 'coconut jaggery ladoo', 'nariyal gud ladoo', 'gur narkel naru', 'thengai urundai', 'নারকেল নাড়ু', 'नारियल गुड़ लड्डू'], {
    a: ['https://www.vegrecipesofindia.com/narkel-naru-recipe/', { coconut_fresh: 160, jaggery: 200, cardamom: 1, fat: 7 }],
    fat: { type: 'ghee', heavy_factor: 1.5 }, moisture: 16, how: 'Assumed 16% water: fresh coconut (47%) cooked down in jaggery.', refined: true,
    serve: [['piece', { g: 28 }, '1 naru', 'vegrecipesofindia.com: 10 from about 280 g']],
  }),
  pair('Fruit custard', M, ['fruit custard', 'fruit salad with custard', 'mixed fruit custard', 'mango custard', 'ફ્રુટ સલાડ', 'ફ્રુટ કસ્ટર્ડ', 'फ्रूट कस्टर्ड', 'custard'], {
    main: 'milk',
    a: ['https://pipingpotcurry.com/fruit-custard/', { milk: 732, sugar: 63, cornstarch: 24, cardamom: 0.4, mango: 330 }], b: ['https://www.cookwithmanali.com/fruit-custard/', { milk: 732, sugar: 56.7, cornstarch: 24, cardamom: 0.4, banana: 450 }],
    fat: null, loss: 9, how: 'The milk loses about 9% while it thickens (assumed); the fruit goes in cold.', refined: true, serve: bowl(200),
  }),
  pair('Fruit cream', M, ['fruit cream', 'cream fruit salad', 'fruits and cream', 'fresh fruit cream', 'फ्रूट क्रीम', 'ફ્રુટ ક્રીમ'], {
    main: 'cream',
    a: ['https://aromaticessence.co/fruit-cream/', { cream: 178.5, sugar: 30, mango: 165, banana: 225, apple_raw: 125, pomegranate_seeds: 87, pistachios: 15.4, almonds: 16, raisins: 18, grapes: 150 }], b: ['https://www.spiceupthecurry.com/fruit-cream-recipe/', { cream: 119, sugar: 22.05, water: 2.5, banana: 337.5, almonds: 8, cashews: 8.6 }],
    fat: null, loss: 0, how: 'Folded together cold: nothing cooks off.', refined: true, cold: true, serve: bowl(150),
  }),
  pair('Sitaphal basundi', M, ['sitaphal basundi', 'sitaphal rabdi', 'custard apple basundi', 'custard apple rabri', 'sitafal rabdi', 'sitafal basundi', 'सीताफल रबड़ी', 'સીતાફળ બાસુંદી', 'સીતાફળ રબડી'], {
    main: 'milk',
    a: ['https://www.whiskaffair.com/custard-apple-basundi/', { milk: 1016.67, sugar: 50, cardamom: 1, custard_apple: 180 }], b: ['https://aromaticessence.co/sitaphal-basundi/', { milk: 1016.67, sugar: 50, cardamom: 0.5, pistachios: 7.7, almonds: 8, custard_apple: 200 }],
    fat: null, moisture: 66, how: 'Assumed 66% water: basundi thinned by the fruit.', refined: true, serve: bowl(160),
    note: 'USDA’s custard apple is ramphal, sitaphal’s close relative.',
  }),
  pair('Carrot kheer', M, ['carrot kheer', 'gajar ki kheer', 'gajar kheer', 'carrot payasam', 'gajar ni kheer', 'गाजर की खीर', 'ગાજર ની ખીર'], {
    main: 'milk', a: ['https://www.whiskaffair.com/carrot-kheer-recipe/', { fat: 25.6, cashews: 17.6, almonds: 13.2, raisins: 5.5, carrot: 122, sugar: 50.4, milk: 488, cardamom: 1 }], b: ['https://www.cookingcarnival.com/carrot-kheer/', { milk: 2440, sugar: 300, carrot: 330, cardamom: 1, almonds: 16, cashews: 16, fat: 26 }],
    fat: { type: 'ghee', heavy_factor: 1.4 }, loss: 24, how: MILK, refined: true, serve: bowl(190),
  }),
  pair('Sabudana kheer', M, ['sabudana kheer', 'sabudana ni kheer', 'sago kheer', 'javvarisi payasam', 'sago payasam', 'saggubiyyam payasam', 'sabudane ki kheer', 'साबूदाना खीर', 'સાબુદાણા ની ખીર'], {
    main: 'sabudana',
    a: ['https://www.spiceupthecurry.com/sabudana-kheer-recipe/', { sabudana: 50.66, milk: 488, sugar: 37.8, cardamom: 0.5, almonds: 8, cashews: 8.6 }], b: ['https://www.cookwithmanali.com/sabudana-kheer-instant-pot/', { sabudana: 90, water: 360, milk: 366, sugar: 37.8, cardamom: 0.5, cashews: 8.6, raisins: 9 }],
    fat: null, loss: 16, how: 'Simmered until thick: about 16% lost (assumed).', refined: true, serve: bowl(195),
  }),
  pair('Ada pradhaman', M, ['ada pradhaman', 'ada payasam', 'pradhaman', 'ada pradaman', 'coconut milk payasam', 'അട പ്രഥമൻ'], {
    main: 'jaggery',
    a: ['https://www.vegrecipesofindia.com/ada-pradhaman/', { water: 420, jaggery: 150, coconut_milk: 320, cardamom: 1, cumin: 0.53, dry_ginger: 0.45, cashews: 21.6, raisins: 9, fat: 27.2, rice: 100 }], b: ['https://www.subbuskitchen.com/ada-pradaman-recipe-palada-pradaman/', { rice: 185, jaggery: 200, coconut_milk: 600, cardamom: 1, cashews: 16, coconut_fresh: 5, fat: 12.8, water: 500 }],
    fat: { type: 'ghee', heavy_factor: 1.4 }, loss: 18, how: 'Simmered until thick: about 18% lost (assumed).', refined: true, serve: bowl(200),
    note: 'Dry rice ada counted as raw rice. The first recipe’s water is for boiling the ada: about half is counted.',
  }),
  pair('Moong dal payasam', M, ['moong dal payasam', 'parippu payasam', 'parippu pradhaman', 'paruppu payasam', 'arisi paruppu payasam', 'pasi paruppu payasam', 'moong dal kheer', 'പരിപ്പ് പായസം', 'பாசிப்பருப்பு பாயசம்'], {
    a: ['https://simpleindianmeals.com/moong-dal-payasam/', { moong_raw: 207, sabudana: 38, salt: 0.75, water: 960, coconut_milk: 400, jaggery: 300, cardamom: 1, fat: 13.6, cashews: 34.25, raisins: 36.25 }],
    fat: { type: 'ghee', heavy_factor: 1.4 }, loss: 18, how: 'Simmered until thick: about 18% lost (assumed).', refined: true, serve: bowl(200),
  }),
  pair('Paneer kheer', M, ['paneer kheer', 'paneer payasam', 'paneer ki kheer', 'chenna kheer', 'chhena payesh', 'पनीर की खीर', 'પનીર ની ખીર'], {
    main: 'milk', a: ['https://www.vegrecipesofindia.com/paneer-kheer-recipe-kheer-recipes/', { milk: 732, paneer: 50, sugar: 69.3, cardamom: 0.7, almonds: 16.2, pistachios: 9.45, cashews: 21.6, water: 6.25 }], b: ['https://www.whiskaffair.com/paneer-kheer-recipe/', { milk: 1525, lemon_juice: 10, sugar: 50, cardamom: 1 }],
    fat: null, loss: 32, how: 'The milk is simmered down by about a third (assumed).', refined: true, serve: bowl(195),
    note: 'The second recipe turns 1 litre of its 2.5 litres of milk into paneer: that litre is counted as 500 g of milk’s solids.',
  }),
  pair('Lauki kheer', M, ['lauki kheer', 'lauki ki kheer', 'dudhi kheer', 'dudhi ni kheer', 'doodhi kheer', 'bottle gourd kheer', 'ghiya ki kheer', 'लौकी की खीर', 'દૂધી ની ખીર'], {
    main: 'milk',
    a: ['https://www.cookwithmanali.com/lauki-kheer/', { fat: 8.6, cashews: 8.6, raisins: 9, bottle_gourd: 290, milk: 732, sugar: 100, cardamom: 1, water: 3.75 }], b: ['https://www.funfoodfrolic.com/lauki-ki-kheer/', { bottle_gourd: 116, milk: 1016.67, sugar: 100, cardamom: 2, fat: 12.8, pistachios: 7.7 }],
    fat: { type: 'ghee', heavy_factor: 1.4 }, loss: 26, how: MILK, refined: true, serve: bowl(190),
  }),
  pair('Badam kheer', M, ['badam kheer', 'badam payasam', 'almond kheer', 'badam ki kheer', 'badam ni kheer', 'बादाम की खीर', 'બદામ ની ખીર', 'பாதாம் கீர்'], {
    main: 'milk',
    a: ['https://www.vegrecipesofindia.com/badam-kheer-recipe/', { almonds: 35.75, water: 20, milk: 681.16, sugar: 63, cardamom: 0.8 }], b: ['https://www.whiskaffair.com/badam-kheer-recipe/', { almonds: 70, milk: 1016.67, sugar: 50, cardamom: 1 }],
    fat: null, loss: 24, how: MILK, refined: true, serve: bowl(195),
  }),
  pair('Dharwad peda', M, ['dharwad peda', 'dharwad pedha', 'dharwadi peda', 'dharwad', 'ಧಾರವಾಡ ಪೇಡ', 'धारवाड़ पेड़ा'], {
    main: 'milk',
    a: ['https://hebbarskitchen.com/dharwad-peda-recipe-dharwad-pede/', { milk: 2033, ghee_in_dough: 13, sugar: 150, cardamom: 0.5 }],
    fat: null, moisture: 10, how: 'Assumed 10% water: what the labels leave over.', refined: true,
    serve: [['peda', { g: 25 }, '1 peda', 'Assumed']],
    note: 'The labels carry about twice this recipe’s 76 g of sugar, coating included, so 150 g is counted.', src: [off('8906036675521', 'Nandini Dharwad Peda', '18.3 g fat, 58 g carbohydrate, 449 kcal'), off('8901042973425', 'MTR Dharwad Peda', '14.2 g fat, 430 kcal')],
  }),
  pair('Mathura peda', M, ['mathura peda', 'mathura ka peda', 'mathura ke pede', 'brown peda', 'bhuna mawa peda', 'मथुरा का पेड़ा', 'મથુરા ના પેંડા'], {
    a: ['https://www.jcookingodyssey.com/mathura-peda/', { khoya_from_milk: 250, sugar: 110, cardamom: 1, nutmeg: 0.55, ghee_in_dough: 4.3, milk: 61 }],
    fat: null, moisture: 10, how: 'Assumed 10% water: roasted mawa, drier than soft penda.', refined: true,
    serve: [['peda', { g: 25 }, '1 peda', 'Assumed']], note: 'The recipe’s 150 g of sugar is more than the labels carry, so 110 g is counted.',
    src: [off('0797677715107', 'Nanak Mathura Peda', '23.8 g fat, 476 kcal'), off('8904004420227', 'Haldiram’s Mathura Peda', '15.6 g fat, 397 kcal')],
  }),
  pair('Mawa modak', M, ['mawa modak', 'khoya modak', 'kesar modak', 'kesar mawa modak', 'pedha modak', 'milk modak', 'chocolate modak', 'मावा मोदक', 'માવા મોદક'], {
    main: 'khoya_from_milk',
    a: ['https://ministryofcurry.com/mawa-modak/', { khoya_from_milk: 341, sugar: 100, cardamom: 2, ghee_in_dough: 4.3 }], b: ['https://www.cookwithmanali.com/mawa-modak/', { khoya_from_milk: 250, sugar: 67, cardamom: 1.5 }],
    fat: null, moisture: 14, how: 'Assumed 14% water, as penda.', refined: true,
    serve: [['modak', { g: 30 }, '1 modak', 'cookwithmanali.com: 9 from about 280 g'], ['mini modak', { g: 13 }, '1 mini modak', 'ministryofcurry.com: 30 from about 400 g']],
  }),
  pair('Fried modak', M, ['fried modak', 'talniche modak', 'talale modak', 'suyyam', 'suzhiyan', 'susiyam', 'sukhrunde', 'तळणीचे मोदक', 'સુઝિયમ'], {
    main: ['maida', 'semolina', 'atta'],
    a: ['https://www.spiceupthecurry.com/fried-modak/', { coconut_fresh: 160, jaggery: 200, cardamom: 1, maida: 125, semolina: 83.5, salt: 1.5, oil_in_dough_sunflower: 27.2, milk: 122 }], b: ['https://ministryofcurry.com/fried-modak/', { atta: 120, salt: 3, oil_in_dough_sunflower: 27.2, water: 79.99, coconut_fresh: 40, jaggery: 66.66, cardamom: 1, nutmeg: 0.55 }],
    fat: takesUp(6.5, 9, 14.5), moisture: 18, how: 'Assumed 18% water: a crisp shell around moist coconut and jaggery.', refined: true,
    serve: [['modak', { g: 32 }, '1 modak', 'spiceupthecurry.com: 21 from about 680 g']], note: 'Frying oil is puri’s uptake (Murthy et al. 2015).', src: [PURI],
  }),
  pair('Tilachi poli', 'Maharashtrian', ['tilachi poli', 'til poli', 'gulachi poli', 'gul poli', 'gur poli', 'til gud poli', 'तिळाची पोळी', 'गुळाची पोळी', 'તલ ની પૂરણપોળી', 'tilgul poli'], {
    a: ['https://ministryofcurry.com/tilachi-poli/', { sesame: 144, poppy_seed: 17.6, jaggery: 200, besan: 5.8, peanuts: 9, cardamom: 2, nutmeg: 0.55, atta: 300, salt: 6, milk: 244, fat: 40 }],
    fat: { type: 'ghee', heavy_factor: 1.5 }, moisture: 20, how: 'Assumed 20% water: a griddled wheat bread around dry sesame and jaggery.', refined: true,
    serve: [['poli', { g: 75 }, '1 poli', 'Assumed']],
  }),
  pair('Mawa cake', M, ['mawa cake', 'parsi mawa cake', 'khoya cake', 'irani mawa cake', 'mava cake', 'मावा केक', 'માવા કેક'], {
    main: 'maida',
    a: ['https://aromaticessence.co/mawa-cake/', { maida: 214, baking_powder: 6.9, baking_soda: 1.15, cardamom: 2, salt: 1.5, butter_salted: 113, sugar: 210, egg: 100, khoya_from_milk: 100, milk: 122, pistachios: 23.1 }], b: ['https://sinfullyspicy.com/mawa-cake-recipe/', { butter_salted: 100, sugar: 120, khoya_from_milk: 110, cardamom: 2, egg: 100, maida: 160, baking_powder: 2.3, milk: 105, pistachios: 41, almonds: 16 }],
    fat: null, moisture: 21, how: 'Assumed 21% water, as USDA’s pound cake.', refined: true,
    serve: [['slice', { g: 80 }, '1 slice', 'Assumed'], ['cupcake', { g: 45 }, '1 bakery cupcake', 'Assumed']], src: [off('8939120144764', 'Awsum Mawa Cake', '21.5 g fat, 374 kcal')],
  }),
  pair('Bebinca', M, ['bebinca', 'bibik', 'bebinka', 'goan layer cake', 'goan bebinca', 'बेबिंका'], {
    a: ['https://aromaticessence.co/bebinca-multi-layered-goan-dessert/', { maida: 200, sugar: 450.4, nutmeg: 3.3, coconut_milk: 623.7, salt: 4.5, ghee_in_dough: 102.5, water: 120, egg_yolk: 204 }],
    fat: null, moisture: 26, how: 'Assumed 26% water: what the label leaves over.', refined: true, serve: [['slice', { g: 60 }, '1 slice', 'Assumed']],
    note: 'A rich home version: the packet label has under half the fat (8.6 g per 100 g). Twelve yolks counted at 17 g each.', src: [off('0699260002284', 'Costa Bebinca', '8.6 g fat, 344 kcal')],
  }),
  pair('Aam papad', M, ['aam papad', 'amawat', 'mango leather', 'mango papad', 'keri na papad', 'keri papad', 'mamidi tandra', 'आम पापड़', 'કેરી ના પાપડ', 'કેરી પાપડ', 'aamras papad'], {
    a: ['https://hebbarskitchen.com/aam-papad-recipe-mango-papad/', { mango: 330, sugar: 25, cardamom: 0.5, ghee_in_dough: 2.15 }],
    fat: null, moisture: 21, how: 'Assumed 21% water: what the label’s 75 g of carbohydrate leaves over.', refined: true,
    serve: [['piece', { g: 15 }, '1 piece', 'Assumed']], src: [off('8906092353845', 'Shadani Aam Papad', '75.4 g carbohydrate, 312 kcal')],
  }),
];
