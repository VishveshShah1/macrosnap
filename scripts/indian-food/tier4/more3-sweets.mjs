// Tier 4, third 2026-12-26 round: ladoos, pedas, barfis and halwas the list still missed. Two home recipes averaged
// (two-recipes.mjs) where two were found.
import { pair, plate } from '../two-recipes.mjs';

const M = 'Mithai and sweets';
const ghee = (heavy_factor = 1.4) => ({ type: 'ghee', heavy_factor });
const bowl = (g = 130) => [['katori', { g }, `1 small katori (${g} g)`, 'Assumed'], ['tablespoon', { g: 20 }, '1 tablespoon', 'Assumed']];
const LADOO = 'Dry-roasted and bound: about 6% water as eaten (assumed).';
const PAN = 'Cooked until it leaves the pan.';

export const DISHES = [
  pair('Oats ladoo', M, ['oats ladoo', 'oats laddu', 'oats laddoo', 'oats peanut ladoo', 'oats dry fruit ladoo', 'protein ladoo', 'ओट्स लड्डू', 'ઓટ્સ લાડુ'], {
    main: 'oats_dry', a: ['https://www.subbuskitchen.com/oats-peanuts-ladoo/', { peanuts: 146, sesame: 9, jaggery: 100, cardamom: 0.5, ghee_in_dough: 12.8, oats_dry: 85 }], b: ['https://www.cookwithmanali.com/sesame-oats-ladoo/', { dates: 170, sesame: 150, cardamom: 0.5, oil_in_base_sunflower: 6.75, oats_dry: 110 }], fat: null, moisture: 9, how: 'Dates and jaggery keep it soft: about 9% water (assumed).', whole: true, serve: [['ladoo', 1 / 15, '1 ladoo', '15 to a batch in both recipes']],
  }),
  pair('Ragi ladoo', M, ['ragi ladoo', 'ragi laddu', 'nachni ladoo', 'nachni laddu', 'ragi urundai', 'finger millet ladoo', 'रागी लड्डू', 'नाचणी लाडू', 'રાગી લાડુ', 'ராகி உருண்டை'], {
    main: 'ragi_flour', a: ['https://www.vegrecipesofindia.com/ragi-ladoo-recipe/', { ragi_flour: 210, jaggery: 140, ghee_in_dough: 65, cardamom: 1 }], b: ['https://www.cookclickndevour.com/ragi-ladoo-nachni-ladoo/', { ghee_in_dough: 59.85, cashews: 17.13, raisins: 18, ragi_flour: 180, sugar: 150, cardamom: 1 }], fat: null, moisture: 5, how: LADOO, serve: [['ladoo', 1 / 14, '1 ladoo', '14 to 15 to a batch in recipe A']],
  }),
  pair('Badam ladoo', M, ['badam ladoo', 'badam laddu', 'almond ladoo', 'almond laddu', 'badam na ladoo', 'बादाम लड्डू', 'બદામ લાડુ'], {
    main: 'almonds', a: ['https://www.vegrecipesofindia.com/badam-ladoo-recipe/', { almonds: 130, jaggery: 60, raisins: 18, cardamom: 0.6 }], b: ['https://www.cookwithmanali.com/kesar-badam-ladoo/', { milk: 30, almonds: 200, sugar: 60, cardamom: 1, ghee_in_dough: 17 }], fat: null, moisture: 8, how: 'About 8% water as eaten (assumed).', serve: [['ladoo', 0.1, '1 ladoo', '10 to a batch in recipe A']],
  }),
  pair('Gulkand ladoo', M, ['gulkand ladoo', 'kaju gulkand ladoo', 'gulkand laddu', 'rose ladoo', 'गुलकंद लड्डू', 'ગુલકંદ લાડુ'], {
    main: 'cashews', a: ['https://www.ruchiskitchen.com/kaju-gulkand-ladoo/', { cashews: 274, milk_powder: 32, cardamom: 1, sugar: 240, water: 120, coconut_dry: 2.91, fennel_seed: 1.5, almonds: 18 }], b: ['https://maayeka.com/2016/10/kaju-gulkand-ladoo.html', { cashews: 274, milk_powder: 16, cardamom: 1.17, sugar: 226, fennel_seed: 0.5, oats_dry: 15, almonds: 12 }], fat: null, water: 0, loss: 0, how: 'The syrup is boiled dry: what goes in is what is eaten.', refined: true, serve: [['ladoo', 1 / 12, '1 ladoo', '12 to a batch in recipe A']],
    note: 'Gulkand is counted as two-thirds sugar.',
  }),
  pair('Chocolate peda', M, ['chocolate peda', 'chocolate penda', 'choco peda', 'चॉकलेट पेड़ा', 'ચોકલેટ પેંડા'], {
    main: ['khoya_from_milk', 'milk_powder', 'condensed_milk'], a: ['https://aromaticessence.co/chocolate-peda/', { khoya_from_milk: 100, milk: 183, cocoa: 8.1, sugar: 100, ghee_in_dough: 12.8, pistachios: 19.25 }], b: ['https://www.awesomecuisine.com/recipes/25718/chocolate-peda/', { milk_powder: 128, condensed_milk: 153, cocoa: 5.38, butter_salted: 14.1, cashews: 14.4 }], fat: null, water: 0, moisture: 15, how: 'About 15% water, as peda (assumed).', refined: true, serve: [['peda', 1 / 15, '1 peda', '15 to a batch in recipe A']],
  }),
  pair('Mango peda', M, ['mango peda', 'mango penda', 'aam peda', 'kesar mango peda', 'आम पेड़ा', 'કેરી પેંડા', 'મેંગો પેંડા'], {
    main: 'mango', a: ['https://hebbarskitchen.com/mango-peda-recipe-aam-peda-recipe/', { ghee_in_dough: 25.6, milk: 61, mango: 250, sugar: 50, milk_powder: 128, cashews: 34.25, cardamom: 0.5 }], b: ['https://www.jcookingodyssey.com/mango-peda/', { mango: 500, milk_powder: 384, cream: 75, sugar: 37.8, ghee_in_dough: 25.6, pistachios: 7.7 }], fat: null, water: 0, moisture: 16, how: 'About 16% water, as peda (assumed).', refined: true, serve: [['peda', { g: 20 }, '1 peda (20 g)', 'Assumed']],
  }),
  pair('Suji barfi', M, ['suji barfi', 'rava burfi', 'rava barfi', 'sooji barfi', 'suji ki barfi', 'sooji burfi', 'rava coconut burfi', 'rava vadi', 'सूजी बर्फी', 'સોજી બરફી'], {
    main: 'semolina', a: ['https://www.cookwithkushi.com/rava-burfi-coconut-barfi-recipe/', { ghee_in_dough: 128.1, semolina: 167, besan: 46, coconut_fresh: 80, sugar: 400, milk: 244, cardamom: 2 }], b: ['https://hinzcooking.com/rava-burfi-recipe/', { ghee_in_dough: 12.8, cardamom: 1.6, semolina: 250.5, coconut_dry: 31, sugar: 100, milk: 244, cinnamon: 0.4 }], fat: null, moisture: 15, how: `${PAN} Set to about 15% water (assumed).`, refined: true, serve: [['piece', 1 / 18, '1 piece', '18 to a batch in recipe A']],
  }),
  pair('Kaddu halwa', M, ['kaddu halwa', 'kaddu ka halwa', 'pumpkin halwa', 'kolu no halvo', 'poosanikai halwa', 'parangikai halwa', 'bhopla halwa', 'कद्दू का हलवा', 'કોળાનો હલવો'], {
    main: 'pumpkin', a: ['https://www.spiceupthecurry.com/pumpkin-halwa-recipe/', { pumpkin: 350, fat: 25.6, cashews: 12, raisins: 4.5, milk: 488, sugar: 50, jaggery: 39, cardamom: 0.5, coconut_dry: 11.6 }], b: ['https://pipingpotcurry.com/coconut-pumpkin-halwa-pudding/', { fat: 34.2, pumpkin: 600, almonds: 6, jaggery: 66.67, coconut_dry: 47, cardamom: 1, cashews: 8.6, raisins: 9, milk: 122 }], fat: ghee(1.5), moisture: 55, how: `${PAN} Assumed 55% water, as gajar halwa.`, refined: true, serve: bowl(),
  }),
  pair('Papaya halwa', M, ['papaya halwa', 'papite ka halwa', 'papaya sweet', 'papaiya no halvo', 'पपीते का हलवा', 'પપૈયાનો હલવો'], {
    main: 'papaya', a: ['https://hebbarskitchen.com/papaya-halwa-recipe-papaya-jelly-sweet/', { papaya: 1000, cornstarch: 64, sugar: 150, milk: 488, fat: 51.25 }], b: ['https://www.spiceupthecurry.com/papaya-halwa-recipe/', { fat: 17.1, cashews: 8.6, papaya: 290, sugar: 50, milk: 122, cardamom: 0.5 }], fat: ghee(1.5), moisture: 52, how: `${PAN} Assumed 52% water.`, refined: true, serve: bowl(), note: 'Custard powder is counted as cornflour.',
  }),
  pair('Tirunelveli halwa', M, ['tirunelveli halwa', 'godhumai halwa', 'godhuma halwa', 'iruttu kadai halwa', 'gothambu halwa', 'black halwa', 'karutha halwa', 'गेहूं का हलवा तिरुनेलवेली', 'திருநெல்வேலி அல்வா', 'கோதுமை அல்வா'], {
    main: 'atta', a: ['https://www.jeyashriskitchen.com/godhumai-halwa-easy-wheat-halwa/', { atta: 120, sugar: 400, water: 1440, fat: 153.75, cashews: 17.2, cardamom: 0.5 }], fat: ghee(1.3), moisture: 22, how: `${PAN} Assumed 22% water: chewy and glossy.`, refined: true, serve: [['piece', { g: 50 }, '1 piece (50 g)', 'Assumed'], ['tablespoon', { g: 25 }, '1 heaped tablespoon', 'Assumed']], note: 'The shop kind uses only the milk squeezed from soaked wheat; the recipe uses whole flour.',
  }),
  pair('Chana dal halwa', M, ['chana dal halwa', 'chana dal ka halwa', 'chana dal no halvo', 'kadalai paruppu halwa', 'hayagreeva', 'hayagreeva maddi', 'चना दाल हलवा', 'ચણા દાળનો હલવો'], {
    main: 'chana_dal', a: ['https://rakskitchen.net/chana-dal-halwa-recipe/', { chana_dal: 100, sugar: 100, milk: 122, fat: 60, cardamom: 0.2, cashews: 8, water: 125 }], b: ['https://www.sharmispassions.com/chana-dal-halwa-recipe/', { chana_dal: 100, fat: 25.63, sugar: 100, milk: 122, cardamom: 0.2, almonds: 16, water: 125 }], fat: ghee(1.4), moisture: 32, how: `${PAN} Assumed 32% water.`, refined: true, serve: bowl(100),
  }),
  pair('Anda halwa', M, ['anda halwa', 'egg halwa', 'ande ka halwa', 'anday ka halwa', 'अंडे का हलवा', 'ઈંડાનો હલવો'], {
    main: 'egg', a: ['https://fatimacooks.net/egg-halwa/', { fat: 164, milk_powder: 128, cardamom: 0.25, sugar: 200, egg: 300 }], fat: ghee(1.1), loss: 25, how: 'About a quarter cooks off (assumed).', refined: true, serve: [['serving', 0.1, '1 small serving', 'The recipe serves 10']],
  }),
  pair('Apple halwa', M, ['apple halwa', 'seb ka halwa', 'safarjan no halvo', 'seb halwa', 'सेब का हलवा', 'સફરજનનો હલવો'], {
    main: 'apple_raw', a: ['https://www.sharmispassions.com/apple-halwa-recipe/', { apple_raw: 364, sugar: 66.67, cashews: 8.6, fat: 51.2, cardamom: 0.25 }], b: ['https://www.cookwithkushi.com/apple-halwa-pudding-recipe/', { apple_raw: 440, fat: 19, sugar: 75, cardamom: 0.5, cinnamon: 0.65, cashews: 8.6, almonds: 8, raisins: 9 }], fat: ghee(1.6), moisture: 50, how: `${PAN} Assumed 50% water.`, refined: true, serve: bowl(110),
  }),
  pair('Singhara halwa', M, ['singhara halwa', 'singhare ka halwa', 'singhara atta halwa', 'singoda no halvo', 'shingoda no sheero', 'singoda no sheero', 'singoda halwa', 'water chestnut flour halwa', 'सिंघाड़े का हलवा', 'શિંગોડા નો શીરો', 'singoda no shiro', 'singoda no sheero', 'singoda no halvo'], {
    main: 'arrowroot_flour', a: ['https://www.archanaskitchen.com/recipe/singhare-atte-ka-halwa-sheera-recipe-water-chestnut-flour-halwa', { arrowroot_flour: 120, sugar: 200, cashews: 34, fat: 130, water: 720 }], fat: ghee(1.5), moisture: 42, how: 'Assumed 42% water, as other sheera.', refined: true, serve: bowl(110),
    note: 'Lower confidence: USDA has no singhara flour, so arrowroot flour stands in (about the same energy, less protein). The recipe’s full cup of ghee (205 g) is counted as 130 g, nearer other halwas; “heavy” is close to the recipe.',
  }),
  pair('Therattipal', M, ['therattipal', 'theratti pal', 'thirattupal', 'thirattu pal', 'therattupal', 'palkova', 'pal kova', 'palgova', 'paal kova', 'srivilliputhur palkova', 'doodh pak kova', 'पालकोवा', 'திரட்டுப்பால்', 'பால்கோவா'], {
    main: ['milk', 'condensed_milk'], a: ['https://www.vegrecipesofindia.com/palkova/', { milk: 1017, sugar: 63, almonds: 8, cardamom: 0.5, fat: 4.3 }], b: ['https://www.sharmispassions.com/therattipal-recipe/', { condensed_milk: 400, milk: 122, yogurt: 61 }],
    fat: { type: 'ghee', heavy_factor: 2 }, moisture: 28, how: 'Cooked down to a soft fudge: about 28% water (assumed).', refined: true, serve: [['tablespoon', { g: 20 }, '1 tablespoon', 'Assumed'], ['serving', { g: 60 }, '1 small bowl', 'Assumed']],
  }),
  plate('Rasmalai cake', M, ['rasmalai cake', 'ras malai cake', 'eggless rasmalai cake', 'rasmalai cream cake', 'rasmalai pastry', 'rasmalai tres leches', 'रसमलाई केक', 'રસમલાઈ કેક'], {
    parts: [['maida', 188], ['yogurt', 245], ['sugar', 140], ['oil_in_dough_sunflower', 109], ['cream', 238], ['@rasmalai', 492], ['almonds', 16]], fat: null, unit: 'slice', n: 9, label: '1 slice (about a ninth)', loss: 7, how: 'The sponge loses about 7% of the whole in the oven (assumed).', refined: true,
    note: 'The recipe’s 9 rasmalai are counted at 55 g each with their milk.', src: [{ cite: 'Spice Up The Curry, Rasmalai Cake (Eggless)', url: 'https://www.spiceupthecurry.com/wprm_print/rasmalai-cake-recipe-eggless' }],
  }),
  plate('Gulab jamun cheesecake', M, ['gulab jamun cheesecake', 'gulab jamun cheese cake', 'baked gulab jamun cheesecake', 'gulab jamun cake', 'गुलाब जामुन चीज़केक', 'ગુલાબ જાંબુ ચીઝકેક'], {
    parts: [['digestive_biscuit', 200], ['sugar', 25], ['butter_salted', 100], ['cream_cheese', 500], ['condensed_milk', 255], ['cream', 99], ['yogurt', 30], ['maida', 8], ['egg', 100], ['@gulab-jamun', 160], ['pistachios', 15], ['almonds', 16]], fat: null, unit: 'slice', n: 12, label: '1 slice (about a twelfth)', loss: 5, how: 'About 5% goes in the oven (assumed).', refined: true,
    note: 'The recipe’s 8 mini gulab jamun are counted at 20 g each.', src: [{ cite: 'Cadbury Desserts Corner, gulab jamun cheesecake', url: 'https://www.cadburydessertscorner.com/articles/step-by-step-guide-to-making-gulab-jamun-cheesecake-with-almond-and-pistachio' }],
  }),
];
