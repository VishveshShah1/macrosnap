// Tier 2, second 2026-12-26 round: raitas, pickles and two everyday dishes the list still missed. Two home recipes
// averaged (two-recipes.mjs). Pickle oil: the jar holds more oil than goes on a plate, so part of it is not counted.
import { pair } from '../two-recipes.mjs';

const C = 'Raita, chokha and chutneys', D = 'Dal, kadhi and pulses', V = 'Sabzi, dry';
const oil = (heavy_factor = 2, type = 'sunflower_oil') => ({ type, heavy_factor });
const katori = (g = 150) => [['katori', { g }, '1 small katori', 'Assumed']];
const spoon = (g = 15) => [['tablespoon', { g }, '1 tablespoon', 'Assumed']];
const RAW = 'Mixed cold: nothing cooks off.';

export const DISHES = [
  pair('Pineapple raita', C, ['pineapple raita', 'ananas raita', 'ananas ka raita', 'pineapple rayta', 'पाइनएप्पल रायता', 'अनानास रायता', 'પાઈનેપલ રાયતું'], {
    main: 'yogurt', a: ['https://simpleindianmeals.com/pineapple-raita/', { pineapple_raw: 330, sugar: 25.2, yogurt: 490, chilli_powder: 0.45, black_pepper: 0.57, cumin: 0.53, mint: 1.6, coriander_leaves: 4, pomegranate_seeds: 43.5, salt: null }], b: ['https://www.whiskaffair.com/pineapple-raita-recipe/', { water: 120, sugar: 50, pineapple_raw: 288.75, yogurt: 490, cumin: 1.05, red_chilli_dried: 0.19, salt: null, coriander_leaves: 2 }], fat: null, loss: 0, cold: true, how: RAW, serve: katori(),
  }),
  pair('Onion raita', C, ['onion raita', 'pyaz ka raita', 'pyaaz raita', 'onion tomato raita', 'kanda raita', 'dungri nu raitu', 'biryani raita', 'प्याज का रायता', 'ડુંગળીનું રાયતું'], {
    main: 'yogurt', a: ['https://simpleindianmeals.com/onion-raita/', { onion: 80, water: 100, yogurt: 245, salt: null, green_chilli: 4 }], b: ['https://www.subbuskitchen.com/onion-raita/', { onion: 110, yogurt: 245, green_chilli: 4, coriander_leaves: 0.3, salt: null }], fat: null, loss: 0, cold: true, how: RAW, serve: katori(),
  }),
  pair('Mint raita', C, ['mint raita', 'pudina raita', 'pudine ka raita', 'phudina raita', 'dahi pudina chutney', 'mint yogurt chutney', 'mint chutney with curd', 'tandoori chutney', 'पुदीना रायता', 'ફુદીના રાયતું'], {
    main: 'yogurt', a: ['https://simpleindianmeals.com/mint-raita/', { yogurt: 245, mint: 12, coriander_leaves: 8, sugar: 4.2, cumin: 2.1, salt: null, green_chilli: 2, boondi_plain: 3.75, water: 40 }], b: ['https://spicecravings.com/mint-raita', { coriander_leaves: 12, mint: 6.25, garlic: 2.1, salt: 1.5, cumin: 0.53, black_pepper: 0.57, lemon_juice: 10, water: 38, yogurt: 245 }], fat: null, loss: 0, cold: true, how: RAW, serve: [...katori(120), ...spoon(16)],
  }),
  pair('Nimbu ka achar', C, ['nimbu ka achar', 'nimbu achar', 'lemon pickle', 'lime pickle', 'limbu nu athanu', 'limbu athanu', 'nimbu ka meetha achar', 'lebu achar', 'elumichai oorugai', 'nimmakaya pickle', 'नींबू का अचार', 'લીંબુનું અથાણું'], {
    main: 'lemon_whole', a: ['https://maayeka.com/2013/03/lemon-pickle.html', { salt: 110, turmeric: 2.25, chilli_powder: 4.5, cumin: 3.15, fenugreek_seed: 5.55, mustard_seed: 2, ginger: 12, sugar: 400, lemon_whole: 800 }], b: ['https://www.subbuskitchen.com/lemon-pickle/', { lemon_whole: 600, salt: 54, chilli_powder: 16, turmeric: 3, fenugreek_seed: 4, fat: 40 }],
    fat: oil(1.5, 'sesame_oil'), loss: 12, how: 'About 12% dries off in the sun (assumed).', whole: true, serve: spoon(), note: 'One recipe is sweet and oil-free, the other salty and in oil. Ten lemons are counted as 600 g. Some of the salt stays in the jar’s brine: 110 g of the first recipe’s 150 g is counted.',
  }),
  pair('Lehsun ka achar', C, ['lehsun ka achar', 'garlic pickle', 'lahsun achar', 'lehsun achar', 'lasan nu athanu', 'poondu oorugai', 'vellulli avakaya', 'lahsun ka achar', 'लहसुन का अचार', 'લસણનું અથાણું'], {
    main: 'garlic', a: ['https://www.vegrecipesofindia.com/garlic-pickle/', { fat: 65, garlic: 130, mustard_seed: 2, fenugreek_seed: 3.7, fennel_seed: 4, cumin: 4, turmeric: 1.5, chilli_powder: 3.6, vinegar: 29.8 }], b: ['https://hebbarskitchen.com/garlic-pickle-recipe-ahsun-ka-achar/', { fat: 40, garlic: 68, green_chilli: 12, ginger: 18, chilli_powder: 5.3, turmeric: 1.5, mustard_seed: 2, methi_leaves: 0.16, fennel_seed: 1, salt: 6, lemon_juice: 94 }],
    fat: oil(1.4, 'mustard_oil'), loss: 12, how: 'About 12% cooks off (assumed).', whole: true, serve: spoon(12), note: 'About a third of the oil is counted as left in the jar.',
  }),
  pair('Mixed pickle', C, ['mixed pickle', 'mix achar', 'mixed achar', 'mix pickle', 'mixed vegetable pickle', 'panchranga achar', 'pachranga achar', 'punjabi mix achar', 'mix veg achar', 'मिक्स अचार', 'પંચરંગી અથાણું', 'મિક્સ અથાણું'], {
    main: ['radish', 'carrot', 'raw_mango', 'green_beans'], a: ['https://hebbarskitchen.com/vegetable-pickle-recipe-mixed-veg-achar/', { mustard_seed: 6.15, cumin: 9, fennel_seed: 4.9, coriander_powder: 1.8, methi_leaves: 0.32, fat: 130, carrot: 192, ginger: 24, garlic: 45, chilli_powder: 10.6, turmeric: 3, salt: 18, sugar: 25.2, vinegar: 59.5, radish: 174 }], b: ['https://www.archanaskitchen.com/recipe/instant-mixed-vegetable-pickle-recipe', { carrot: 100, green_beans: 100, ginger: 36, garlic: 60, black_pepper: 6.9, poppy_seed: 17.6, cashews: 50, lemon_juice: 141, green_chilli: 80, turmeric: 3, salt: 55, raw_mango: 600, fat: 160 }],
    fat: oil(1.4, 'mustard_oil'), loss: 12, how: 'About 12% dries off (assumed).', whole: true, serve: spoon(), note: 'Part of the oil is counted as left in the jar; the second recipe leaves its oil and salt open (160 g and 55 g assumed).',
  }),
  pair('Gajar ka achar', C, ['gajar ka achar', 'carrot pickle', 'gajar achar', 'gajar nu athanu', 'carrot chilli pickle', 'instant carrot pickle', 'गाजर का अचार', 'ગાજરનું અથાણું'], {
    main: 'carrot', a: ['https://www.archanaskitchen.com/recipe/instant-carrot-pickle-recipe', { carrot: 128, fat: 27.2, onion: 1.67, fennel_seed: 1, fenugreek_seed: 7.4, mustard_seed: 4, chilli_powder: 1.8, salt: null }], b: ['https://www.vidhyashomecooking.com/instant-carrot-pickle/', { carrot: 175, fat: 13.6, turmeric: 0.38, fenugreek_seed: 0.93, chilli_powder: 0.9, salt: null, lemon_juice: 10 }],
    fat: oil(1.6, 'mustard_oil'), loss: 8, how: 'An instant pickle: about 8% goes (assumed).', whole: true, serve: spoon(),
  }),
  pair('Mirchi ka achar', C, ['mirchi ka achar', 'chilli pickle', 'mirch ka achar', 'bharwa mirch achar', 'stuffed chilli pickle', 'मिर्ची का अचार', 'મરચાનું અથાણું'], {
    a: ['https://maayeka.com/2024/03/green-chili-pickle.html', { green_chilli: 500, lemon_juice: 122, salt: 50, mustard_seed: 18.9, fennel_seed: 23.2, fenugreek_seed: 7.4, turmeric: 4.5, fat: 180, cumin: 6, coriander_powder: 5, ginger: 50 }], fat: oil(1.4, 'mustard_oil'), loss: 10, how: 'About 10% dries off (assumed).', whole: true, serve: spoon(), note: 'About a third of the oil, and some of the 5 spoons of salt, are counted as left in the jar.',
  }),
  pair('Urad dal', D, ['urad dal', 'urad ki dal', 'dhuli urad dal', 'white urad dal', 'sukhi urad dal', 'safed urad dal', 'mash ki dal', 'urad dal tadka', 'उड़द की दाल', 'धुली उड़द दाल'], {
    main: 'urad_dal', a: ['https://mayuris-jikoni.com/2026/10/14/white-urad-dal/', { onion: 150, garlic: 25.5, green_chilli: 6, ginger: 6, tomato: 100, mustard_seed: 1, cumin: 2.1, salt: null, turmeric: 0.75, fat: 18.1, water: 900, red_chilli_dried: 1, urad_dal: 207 }], b: ['https://www.veganricha.com/spicy-urad-dal/', { water: 600, salt: null, fat: 9, cumin: 1.05, cloves: 0.2, coriander_powder: 3.6, paprika: 2.3, turmeric: 1.5, black_pepper: 0.57, chilli_powder: 0.6, onion: 160, garlic: 9, tomato: 150, ginger: 2, green_chilli: 4, urad_dal: 155 }],
    fat: oil(2, 'ghee'), loss: 14, how: 'About 14% boils off (assumed).', whole: true, serve: [['katori', { g: 210 }, '1 katori (200 ml)', 'Assumed']],
  }),
  pair('Tawa sabzi', V, ['tawa sabzi', 'veg tawa', 'tava sabji', 'tawa veg', 'tawa vegetables', 'veg tawa fry', 'tawa fry sabzi', 'shaadi wali tawa sabzi', 'तवा सब्जी', 'તવા શાક'], {
    main: ['potato', 'carrot', 'green_beans', 'brinjal', 'okra', 'bitter_gourd', 'cauliflower'],
    a: ['https://hebbarskitchen.com/veg-tawa-fry-recipe-tawa-sabzi/', { potato: 125, carrot: 61, green_beans: 27.5, brinjal: 200, fat: 40, cumin: 2.1, onion: 55, ginger: 2.5, garlic: 2.5, chilli_powder: 0.9, turmeric: 0.75, coriander_powder: 0.9, salt: null, tomato_puree_canned: 125, coriander_leaves: 2, okra: 60, bitter_gourd: 40 }], b: ['https://www.ruchiskitchen.com/tawa-sabzi-or-tava-fry-veggies/', { onion: 700, brinjal: 600, potato: 875, bitter_gourd: 400, okra: 500, cauliflower: 200, yogurt: 184, tomato: 450, cream: 60, pomegranate_seeds: 4, chilli_powder: 8, coriander_powder: 8, turmeric: 4, salt: null, fat: 180 }],
    fat: oil(1.5), loss: 28, how: 'Shallow-fried on a tawa: about 28% goes (assumed).', whole: true, serve: katori(150), note: 'The vegetables are shallow-fried first; what they soak up is assumed (40 g and 180 g with the masala’s oil).',
  }),
];
