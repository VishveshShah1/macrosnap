// Tier 4, third pass (2026-12-26): regional curries, sides and egg, fish and meat dishes the list had missed. Two home
// recipes averaged (two-recipes.mjs). Bone-in chicken as bought counts at 60% meat and bone-in mutton at 77%, as the
// curries already in the library; a crab at 40%.
import { pair, takesUp } from '../two-recipes.mjs';

const X = 'Curries from across India';
const S = 'Sambar, rasam and sides';
const M = 'Maharashtrian';
const oil = (heavy_factor = 2, type = 'sunflower_oil') => ({ type, heavy_factor });
const bowl = (g = 210) => [['katori', { g }, '1 katori (200 ml)', 'Assumed']];
const DAL = 'The water the dal takes up is included; about 12% boils off (assumed).';
const GRAVY = 'About 18% of the pot cooks off (assumed).';
const THICK = 'Cooked down to a thick masala: about 27% lost (assumed).';
const DRY = 'A dry dish: about a fifth cooks off (assumed).';

export const DISHES = [
  // Sides and vegetables
  pair('Kashmiri dum aloo', X, ['kashmiri dum aloo', 'dum aloo kashmiri', 'kashmiri aloo', 'dum olav', 'कश्मीरी दम आलू', 'કાશ્મીરી દમ આલુ'], {
    main: 'potato', a: ['https://www.cookwithmanali.com/kashmiri-dum-aloo/', { potato: 680, fat: 60, cumin: 1.05, cinnamon: 2, cardamom: 0.6, cloves: 0.3, red_chilli_dried: 2.31, yogurt: 22.97, fennel_seed: 5.8, dry_ginger: 0.9, salt: 4.5, water: 420 }], b: ['https://maayeka.com/2013/06/kashmiri-dum-aloo.html', { potato: 1500, yogurt: 183.75, chilli_powder: 4.5, khoya_from_milk: 18.75, fennel_seed: 8, dry_ginger: 2.7, coriander_powder: 3.6, cumin: 1.05, sugar: 2.1, cloves: 0.2, cardamom: 0.8, cinnamon: 1, fat: 130, salt: null, water: 700 }],
    fat: oil(1.7, 'mustard_oil'), loss: 20, how: 'The fried potatoes and gravy lose about a fifth (assumed).', whole: true, serve: bowl(200),
    note: 'About 30 g of frying oil per 680 g of potatoes is counted as taken up (assumed).',
  }),
  pair('Lauki yakhni', X, ['lauki yakhni', 'dudhi yakhni', 'doodhi yakhni', 'kashmiri lauki', 'lauki ki yakhni', 'veg yakhni', 'लौकी यखनी'], {
    a: ['https://maayeka.com/2012/04/kashmiri-doodhi-yakhni.html', { bottle_gourd: 400, yogurt: 245, fennel_seed: 3, dry_ginger: 2.7, cloves: 0.4, cardamom: 0.4, cumin: 2.1, turmeric: 1, chilli_powder: 1.8, salt: 3, fat: 9, water: 150 }], fat: oil(2, 'mustard_oil'), loss: 15, how: 'About 15% cooks off (assumed).', whole: true, serve: bowl(200),
  }),
  pair('Veg korma', X, ['veg korma', 'vegetable korma', 'veg kurma', 'vegetable kurma', 'veg kuruma', 'mix veg kurma', 'hotel kurma', 'white kurma', 'saravana bhavan kurma', 'वेज कोरमा', 'வெஜ் குருமா', 'વેજ કોરમા'], {
    main: ['carrot', 'cauliflower', 'green_beans', 'peas', 'potato'], a: ['https://simpleindianmeals.com/veg-korma/', { potato: 125, green_beans: 50, peas: 72.5, carrot: 64, cauliflower: 53.5, water: 360, fat: 40.8, onion: 160, green_chilli: 6, ginger: 6, garlic: 12, cashews: 34.25, yogurt: 245, coriander_powder: 1.8, cumin: 1.05, salt: 6, sugar: 12.6, cloves: 0.2, cardamom: 0.4, cinnamon: 1, black_pepper: 0.18 }], b: ['https://www.cookwithmanali.com/vegetable-kurma/', { coconut_fresh: 40, poppy_seed: 5.6, cashews: 16, chana_dal: 12.5, water: 480, fat: 27.2, cloves: 0.3, cardamom: 0.8, cinnamon: 1, onion: 110, ginger: 5, garlic: 5, tomato: 200, coriander_powder: 3.6, turmeric: 1.5, red_chilli_dried: 0.39, salt: 4.5, carrot: 64, green_beans: 50, cauliflower: 107, potato: 150, peas: 48.33, coriander_leaves: 1 }],
    fat: oil(), loss: 18, how: GRAVY, whole: true, serve: bowl(210),
  }),
  pair('Potato roast', S, ['potato roast', 'urulai roast', 'urulaikizhangu varuval', 'potato fry', 'aloo fry', 'baby potato roast', 'aloo roast', 'potato poriyal', 'உருளைக்கிழங்கு வறுவல்', 'आलू फ्राई'], {
    main: 'potato', a: ['https://www.spiceupthecurry.com/potato-fry/', { potato: 350, fat: 40.8, mustard_seed: 0.5, cumin: 2.1, garlic: 6, red_chilli_dried: 2, turmeric: 0.75, chilli_powder: 1.8, salt: 6, coriander_powder: 1.8 }], b: ['https://www.subbuskitchen.com/baby-potato-roast/', { potato: 500, turmeric: 1.5, paprika: 2.3, fat: 54.4, urad_raw: 4.3, chana_dal: 4.2, coriander_powder: 3.6, red_chilli_dried: 1, cumin: 2.1, black_pepper: 2.3, mustard_seed: 2, salt: null }],
    fat: oil(1.8), loss: 20, how: DRY, whole: true, serve: [['katori', { g: 130 }, '1 katori (200 ml)', 'Assumed']],
  }),
  pair('Paruppu usili', S, ['paruppu usili', 'beans usili', 'beans paruppu usili', 'kothavarangai usili', 'vazhaipoo usili', 'usili', 'பருப்பு உசிலி'], {
    a: ['https://www.sharmispassions.com/kothavarangai-cluster-beans-paruppu-usili/', { red_chilli_dried: 2, fat: 14, mustard_seed: 2, turmeric: 0.4, salt: null, cluster_beans: 200, chickpeas_raw: 50 }],
    fat: oil(2), loss: 5, how: 'Steamed ground dal crumbled into cooked beans: about 5% lost (assumed).', whole: true, serve: [['katori', { g: 120 }, '1 katori (200 ml)', 'Assumed']],
    note: 'The recipe’s 50 g of raw toor and chana dal are counted as raw chickpeas; oil taken at 1 tablespoon.',
  }),
  pair('Tomato pachadi', S, ['tomato pachadi', 'thakkali pachadi', 'tomato curd pachadi', 'tomato raita with coconut', 'pachadi', 'தக்காளி பச்சடி'], {
    a: ['https://www.vidhyashomecooking.com/tomato-curd-pachadi/', { tomato: 300, yogurt: 245, green_chilli: 8, coconut_fresh: 40, water: 45, salt: 6, fat: 4.5, mustard_seed: 2, coriander_leaves: 1 }], fat: oil(2), loss: 8, how: 'The tomatoes cook down a little: about 8% lost (assumed).', whole: true, serve: [['small bowl', { g: 100 }, '1 small bowl', 'Assumed']],
  }),
  pair('Erissery', S, ['erissery', 'mathanga erissery', 'pumpkin erissery', 'elissery', 'mathanga curry', 'എരിശ്ശേരി', 'മത്തങ്ങ എരിശ്ശേരി'], {
    main: 'pumpkin', a: ['https://www.vegrecipesofindia.com/pumpkin-erissery-onam-sadya-recipe/', { pumpkin: 225, turmeric: 0.75, chilli_powder: 0.45, water: 420, cowpeas: 83.5, coconut_fresh: 72.5, cumin: 1.05, green_chilli: 4, fat: 17, mustard_seed: 1, red_chilli_dried: 1.5, salt: 5 }], b: ['https://www.sharmispassions.com/mathanga-erissery/', { pumpkin: 232, cowpeas: 42, turmeric: 0.75, chilli_powder: 0.45, coconut_fresh: 40, cumin: 1.05, green_chilli: 6, fat: 4.5, mustard_seed: 1, salt: null, water: null }], fat: oil(2, 'coconut_oil'), loss: 14, how: 'The beans’ soaking and cooking water is included; about 14% boils off (assumed).', whole: true, serve: bowl(180),
  }),
  pair('Olan', S, ['olan', 'pumpkin olan', 'kerala olan', 'mathanga olan', 'ash gourd olan', 'ഓലൻ'], {
    main: 'pumpkin', a: ['https://mayuris-jikoni.com/2026/07/22/pumpkin-olan/', { pumpkin: 300, coconut_milk: 420, green_chilli: 8, cowpeas: 32, fat: 13.6, salt: 6, water: 60 }], b: ['https://www.vegrecipesofindia.com/olan-recipe/', { cowpeas: 55.66, water: 260, salt: 1.5, pumpkin: 300, green_chilli: 14, coconut_milk: 240, fat: 11.25 }],
    fat: oil(2, 'coconut_oil'), loss: 14, how: 'About 14% cooks off (assumed).', whole: true, serve: bowl(190), note: 'The first recipe’s half cup of cooked beans is counted as 32 g dry.',
  }),
  pair('Parippu curry', S, ['parippu curry', 'parippu', 'kerala parippu', 'nadan parippu curry', 'moong dal coconut curry', 'sadya parippu', 'പരിപ്പ് കറി'], {
    main: 'moong_dal', a: ['https://rakskitchen.net/parippu-curry-recipe/', { turmeric: 0.75, fat: 15.85, coconut_fresh: 40, cumin: 1.05, red_chilli_dried: 2, onion: 60, moong_dal: 104, water: 480, salt: 5 }], b: ['https://www.sharmispassions.com/kerala-parippu-curry-recipe-onam-sadya/', { turmeric: 0.75, coconut_fresh: 20, cumin: 0.53, green_chilli: 4, fat: 9, mustard_seed: 1, red_chilli_dried: 1, onion: 60, salt: null, moong_dal: 104, water: null }], fat: oil(2, 'coconut_oil'), loss: 12, how: DAL, whole: true, serve: bowl(200),
    note: 'The recipe gives no water; 4.6 times the dal is assumed. Six small onions (shallots) counted as 60 g.',
  }),
  pair('Tomato pappu', S, ['tomato pappu', 'andhra pappu', 'andhra tomato pappu', 'pappu', 'tomato dal', 'mamidikaya pappu', 'pappu charu', 'టమాటా పప్పు', 'టమాట పప్పు'], {
    main: 'tuvar_dal', a: ['https://www.whiskaffair.com/tomato-pappu/', { tomato: 180, onion: 160, salt: 6, chilli_powder: 0.9, fat: 31.7, tamarind: 5, cumin: 2.1, mustard_seed: 1, urad_raw: 4.3, garlic: 13.5, red_chilli_dried: 2.5, green_chilli: 6, tuvar_dal: 103, water: 420 }], b: ['https://www.vidhyashomecooking.com/instant-pot-tomato-pappu-tomato-dal/', { tomato: 200, water: 360, turmeric: 0.75, chilli_powder: 0.9, salt: 6, fat: 9, mustard_seed: 2, urad_raw: 4.3, cumin: 4.2, fenugreek_seed: 0.93, red_chilli_dried: 1, tuvar_dal: 103 }],
    fat: oil(2), loss: 12, how: DAL, whole: true, serve: bowl(205),
  }),
  pair('Lemon rasam', S, ['lemon rasam', 'elumichai rasam', 'nimmakaya charu', 'nimbu rasam', 'எலுமிச்சை ரசம்'], {
    main: 'tuvar_dal', a: ['https://www.vidhyashomecooking.com/lemon-rasam/', { water: 960, turmeric: 0.38, tomato: 100, jaggery: 2.3, salt: 12, lemon_juice: 47, coriander_leaves: 2.5, mint: 1, fat: 9, mustard_seed: 2, cumin: 4.2, tuvar_dal: 38 }], b: ['https://www.jeyashriskitchen.com/lemon-rasam/', { green_chilli: 12, tomato: 100, lemon_juice: 15, water: 540, fat: 4.3, salt: null, tuvar_dal: 38 }], fat: oil(2, 'ghee'), loss: 10, how: 'A thin rasam: about 10% boils off (assumed).', whole: true, serve: bowl(200),
  }),
  pair('Poondu kuzhambu', S, ['poondu kuzhambu', 'puli kuzhambu', 'garlic kuzhambu', 'பூண்டு குழம்பு', 'புளி குழம்பு'], {
    main: 'garlic', a: ['https://www.vidhyashomecooking.com/poondu-kuzhambu-garlic-sambhar-poondu-vathal-kuzhambu/', { fat: 27.2, mustard_seed: 2, fenugreek_seed: 3.7, tamarind: 11, turmeric: 1.5, garlic: 75, salt: 12, jaggery: 4.6, rice_flour: 1.3, coriander_powder: 3.6, chilli_powder: 0.9, red_chilli_dried: 2, coconut_fresh: 20, water: 660 }], b: ['https://www.subbuskitchen.com/poondu-kuzhambu/', { garlic: 45, onion: 110, tomato: 100, salt: 9, turmeric: 0.75, coriander_powder: 5, chilli_powder: 3.6, black_pepper: 2.3, fat: 13.6, mustard_seed: 2, tuvar_raw: 4.3, fenugreek_seed: 1.85, red_chilli_dried: 1, tamarind: 15, water: null }], fat: oil(2, 'sesame_oil'), loss: 30, how: 'Boiled down by about 30% until thick (assumed).', whole: true, serve: bowl(200),
    note: 'Half a teaspoon of rice flour counted as 1.3 g; the second recipe’s lemon-sized ball of tamarind as 15 g.',
  }),
  pair('Dalma', X, ['dalma', 'odia dalma', 'oriya dalma', 'habisha dalma', 'ଡାଲମା', 'डालमा'], {
    main: 'tuvar_dal', a: ['https://mayuris-jikoni.com/2018/09/03/dalma/', { chana_dal: 50, pumpkin: 58, brinjal: 41, carrot: 61, potato: 125, raw_banana: 260, tomato: 100, salt: 6, turmeric: 1.5, ginger: 2, water: 720, cumin: 2.1, red_chilli_dried: 4.5, fat: 13.6, onion: 70, coriander_leaves: 2, coconut_fresh: 5, tuvar_dal: 103 }], b: ['https://www.vidhyashomecooking.com/instant-pot-dalma-oriya-special-dalma-recipe/', { onion: 40, turmeric: 1.5, water: 480, tomato: 100, potato: 125, brinjal: 250, cumin: 1.05, chilli_powder: 0.45, coconut_fresh: 15, salt: 9, coriander_leaves: 2, fat: 9, red_chilli_dried: 2, tuvar_dal: 103 }],
    fat: oil(2, 'ghee'), loss: 12, how: DAL, whole: true, serve: bowl(210),
  }),
  pair('Sai bhaji', X, ['sai bhaji', 'sindhi sai bhaji', 'saibhaji', 'sindhi saag', 'सई भाजी', 'સાઈ ભાજી'], {
    a: ['https://mayuris-jikoni.com/2026/09/16/sai-bhaji/', { spinach: 300, fenugreek_seed: 50, coriander_leaves: 50, chana_dal: 66.66, potato: 100, carrot: 70, onion: 110, garlic: 12, ginger: 2, green_chilli: 3.1, fat: 40.8, water: 300, salt: 6, coriander_powder: 1.8, turmeric: 0.75, red_chilli_dried: 0.39, moong_dal: 52, dill: 50 }], fat: oil(2), loss: 14, how: 'The dal’s cooking water is included; about 14% cooks off (assumed).', whole: true, serve: bowl(210),
  }),
  pair('Chanar dalna', 'Bengali', ['chanar dalna', 'chhanar dalna', 'chenna dalna', 'paneer dalna', 'bengali paneer curry', 'ছানার ডালনা'], {
    a: ['https://www.vegrecipesofindia.com/chanar-dalna-recipe/', { fat: 47.25, potato: 125, paneer: 200, cinnamon: 2, cloves: 0.4, cardamom: 0.4, ginger: 4, green_chilli: 3.1, turmeric: 0.75, chilli_powder: 0.9, cumin: 3.15, coriander_powder: 5, water: 262.5, tomato: 160, peas: 48.33, sugar: 3.15, salt: null }], fat: oil(1.7, 'mustard_oil'), loss: 15, how: 'About 15% cooks off (assumed).', serve: bowl(210),
  }),
  pair('Matki usal', M, ['matki chi usal', 'matkichi usal', 'usal', 'mod aalelya matki chi usal', 'sprouts usal', 'moong usal', 'moongachi usal', 'usal pav curry', 'मटकीची उसळ', 'उसळ'], {
    main: 'moth_beans', a: ['https://www.spiceupthecurry.com/matki-usal-recipe/', { moth_beans: 98, potato: 80, water: 660, turmeric: 0.75, fat: 20.4, mustard_seed: 1, onion: 160, ginger: 4, garlic: 5.6, chilli_powder: 3.6, lemon_juice: 10, salt: null }], b: ['https://binjalsvegkitchen.com/matki-chi-usal-moth-bean-curry/', { moth_beans: 110, onion: 80, tomato: 100, coconut_fresh: 20, ginger: 2.5, garlic: 2.5, chilli_powder: 1.8, turmeric: 1.5, coriander_powder: 0.9, cumin: 0.53, mustard_seed: 0.5, red_chilli_dried: 1.5, fat: 27.2, salt: null, water: 130 }], fat: oil(2), loss: 15, how: 'The beans’ water is included; about 15% cooks off (assumed).', whole: true, serve: bowl(200), note: 'The second recipe’s 2 cups of sprouted matki are counted as 110 g dry and 130 g of water.',
  }),
  pair('Chawli usal', M, ['chawli usal', 'chavli usal', 'chawli chi usal', 'black eyed peas usal', 'lobia usal', 'चवळीची उसळ'], {
    a: ['https://www.vegrecipesofindia.com/chawli-usal/', { cowpeas: 83.5, water: 640, turmeric: 0.75, chilli_powder: 0.9, onion: 90, tomato: 100, fat: 33.95, coconut_fresh: 40, coconut_dry: 11.6, ginger: 6, garlic: 10.5, fennel_seed: 5.8, coriander_powder: 2.5, salt: 5 }], fat: oil(2), loss: 15, how: 'The beans’ water is included; about 15% cooks off (assumed).', whole: true, serve: bowl(200),
  }),
  pair('Zunka', M, ['zunka', 'jhunka', 'zhunka', 'kanda zunka', 'besan zunka', 'झुणका'], {
    main: 'besan', a: ['https://www.whiskaffair.com/zunka-recipe/', { fat: 54.4, mustard_seed: 1, cumin: 1.05, garlic: 5.6, ginger: 4, green_chilli: 3.1, coriander_leaves: 1, onion: 80, turmeric: 1.5, red_chilli_dried: 1.54, besan: 92, salt: 6, water: 240 }], b: ['https://hebbarskitchen.com/jhunka-marathi-zunka-recipe-dry-pitla/', { fat: 27.2, mustard_seed: 2, cumin: 2.1, garlic: 12, onion: 110, turmeric: 0.75, red_chilli_dried: 0.77, salt: 6, besan: 92, coriander_leaves: 2, water: null }], fat: { type: 'groundnut_oil', heavy_factor: 1.5 }, loss: 22, how: 'Cooked until crumbly: about 22% lost (assumed).', whole: true, serve: [['katori', { g: 130 }, '1 katori (200 ml)', 'Assumed']],
  }),
  pair('Shev bhaji', M, ['shev bhaji', 'sev bhaji', 'khandeshi shev bhaji', 'shev rassa', 'dhaba shev bhaji', 'शेव भाजी', 'સેવ ભાજી'], {
    a: ['https://www.whiskaffair.com/shev-bhaji/', { fat: 54.4, onion: 160, garlic: 10.5, ginger: 6, coconut_dry: 46.5, cloves: 0.25, cumin: 2.1, coriander_powder: 3.6, turmeric: 1.5, red_chilli_dried: 0.77, salt: 6, tomato: 180, sev: 75, lemon_juice: 5, coriander_leaves: 2, water: 480 }], fat: oil(1.7), loss: 15, how: 'The thin gravy loses about 15% (assumed).', serve: bowl(220),
    note: 'The recipe gives no water: 2 cups are assumed. A cup of thick sev counted as 75 g.',
  }),
  pair('Thecha', M, ['thecha', 'hirvi mirchi thecha', 'green chilli thecha', 'mirchi thecha', 'mirchicha thecha', 'kharda', 'ठेचा', 'ખરડા', 'ઠેચા'], {
    main: 'peanuts', a: ['https://www.whiskaffair.com/thecha-recipe/', { green_chilli: 150, fat: 9, cumin: 2.1, garlic: 34, peanuts: 73, salt: 6 }], b: ['https://www.vegrecipesofindia.com/peanut-thecha-recipe-shengdanayacha-thecha/', { peanuts: 27, green_chilli: 60, garlic: 19.5, fat: 4.5, salt: null }], fat: { type: 'groundnut_oil', heavy_factor: 2 }, loss: 18, how: 'The chillies and garlic dry out in the pan: about 18% lost (assumed).', whole: true, serve: [['tablespoon', { g: 15 }, '1 tablespoon', 'Assumed']],
    note: 'The second recipe’s chillies (12 to 14 pieces) are counted as 60 g.',
  }),
  pair('Papad ki sabzi', X, ['papad ki sabzi', 'papad curry', 'papad nu shaak', 'papad nu shak', 'dahi papad ki sabzi', 'papad sabzi', 'methi papad', 'पापड़ की सब्जी', 'પાપડ નું શાક'], {
    a: ['https://hebbarskitchen.com/papad-ki-sabzi-recipe-papad-curry-recipe/', { fat: 18, mustard_seed: 1, cumin: 1.05, onion: 110, ginger: 2.5, garlic: 2.5, turmeric: 1.5, green_chilli: 4, chilli_powder: 1.8, coriander_powder: 0.9, water: 240, yogurt: 245, salt: 1.5, coriander_leaves: 2, papad: 48 }], fat: oil(2), loss: 12, how: 'About 12% cooks off (assumed).', serve: bowl(200), note: 'Four papads counted at 12 g each.',
  }),

  // Eggs
  pair('Egg masala', X, ['egg masala', 'egg roast curry', 'anda masala', 'egg kurma', 'mutta curry', 'egg butter masala', 'dimer dalna', 'अंडा मसाला', 'ઈંડા મસાલા', 'முட்டை குழம்பு', 'ডিমের ডালনা'], {
    main: 'egg', a: ['https://theyummydelights.com/egg-masala-curry-recipe/', { egg: 300, green_chilli: 8, garlic: 27, ginger: 6, cumin: 2.1, onion: 220, turmeric: 2.25, red_chilli_dried: 1.93, coriander_powder: 3.6, salt: 6, tomato_puree_canned: 250, fat: 27.2, water: 150 }], b: ['https://www.whiskaffair.com/egg-butter-masala/', { egg: 275, fat: 97.6, ginger: 5, garlic: 5, onion: 80, tomato: 180, red_chilli_dried: 1.54, salt: 3, cream: 30, honey: 7, cashews: 24, water: 150 }],
    fat: oil(1.8), loss: 15, how: 'The gravy loses about 15% (assumed).', whole: true, serve: [['katori', { g: 220 }, '1 katori (200 ml)', 'Assumed: about 1½ eggs']],
  }),
  pair('Akuri', X, ['akuri', 'parsi akuri', 'akoori', 'parsi scrambled eggs', 'parsi egg bhurji', 'અકુરી', 'अकुरी'], {
    main: 'egg', a: ['https://www.whiskaffair.com/akuri-recipe/', { egg: 300, cream: 30, salt: 3, turmeric: 0.75, fat: 27.2, cumin: 1.05, onion: 40, garlic: 5.6, green_chilli: 3.1, coriander_leaves: 2 }], b: ['https://nishkitchen.com/eggs-akuri-video/', { egg: 200, fat: 14, onion: 120, ginger: 2, garlic: 2.8, green_chilli: 3.1, tomato: 100, coriander_leaves: 0.3, turmeric: 1.5, coriander_powder: 0.9, chilli_powder: 1.8, salt: null }],
    fat: oil(1.8), loss: 14, how: 'Eggs scrambled soft: about 14% lost (assumed).', whole: true, serve: [['serving', { g: 130 }, '1 serving (2 eggs)', 'Assumed']],
  }),
  pair('Egg fry', X, ['egg fry', 'egg pepper fry', 'boiled egg fry', 'tawa egg', 'anda fry', 'egg tawa fry', 'mutta fry', 'अंडा फ्राई', 'ઈંડા ફ્રાય'], {
    main: 'egg', a: ['https://www.sharmispassions.com/egg-fry/', { egg: 100, fat: 27.2, turmeric: 0.75, chilli_powder: 1.8, cumin: 1.05, coriander_powder: 0.9, black_pepper: 0.4, salt: null }], b: ['https://theyummydelights.com/egg-fry-recipe/', { egg: 200, fat: 9, cumin: 1.05, garlic: 19.5, turmeric: 1.5, paprika: 2.3, black_pepper: 1.15, coriander_powder: 0.9, salt: null }], fat: { type: 'sunflower_oil', heavy_factor: 1.8 }, loss: 6, how: 'Boiled eggs roasted in spiced oil: about 6% lost (assumed).', whole: true, serve: [['serving', 1, '1 serving (2 eggs)'], ['egg', 1 / 2, '1 egg']],
  }),

  // Chicken
  pair('Pepper chicken', X, ['pepper chicken', 'chicken pepper fry', 'pepper chicken fry', 'milagu kozhi varuval', 'pepper chicken masala', 'kali mirch chicken', 'kurumulaku chicken', 'மிளகு கோழி வறுவல்'], {
    main: 'chicken', a: ['https://theyummydelights.com/pepper-chicken-recipe/', { chicken: 360, yogurt: 61.25, ginger: 5, garlic: 5, cumin: 2.1, black_pepper: 4.6, fennel_seed: 2, coriander_powder: 7.5, cinnamon: 1, cardamom: 0.4, cloves: 0.4, fat: 27.2, onion: 220, turmeric: 0.75, chilli_powder: 0.9, lemon_juice: 15, salt: null }], b: ['https://www.sharmispassions.com/pepper-chicken-dry/', { chicken: 180, onion: 80, ginger: 2.5, garlic: 2.5, turmeric: 0.75, chilli_powder: 0.45, black_pepper: 2.87, fennel_seed: 2, coriander_powder: 0.9, cinnamon: 1, cloves: 0.2, cardamom: 0.4, cumin: 1.05, salt: null, fat: 18 }],
    fat: oil(2), loss: 28, how: THICK, whole: true, serve: bowl(180),
  }),
  pair('Andhra chicken curry', X, ['andhra chicken curry', 'andhra chicken', 'kodi kura', 'kodi pulusu', 'andhra kodi kura', 'guntur chicken', 'telangana chicken curry', 'కోడి కూర'], {
    a: ['https://www.whiskaffair.com/andhra-chicken-curry-recipe/', { chicken: 300, turmeric: 1.5, red_chilli_dried: 1.54, salt: 12, lemon_juice: 15, coriander_powder: 5, cumin: 2.1, cinnamon: 1, cloves: 0.25, cashews: 8.6, fat: 54.4, green_chilli: 7.75, onion: 160, ginger: 5, garlic: 5, tomato_puree_canned: 125, coriander_leaves: 2, water: 240 }], fat: oil(1.7), loss: 20, how: 'About a fifth cooks off (assumed).', whole: true, serve: bowl(210),
  }),
  pair('Andhra chicken fry', X, ['andhra chicken fry', 'kodi vepudu', 'chicken vepudu', 'chicken dry fry', 'chicken fry', 'chicken roast', 'కోడి వేపుడు', 'चिकन फ्राई'], {
    a: ['https://theyummydelights.com/andhra-chicken-fry-recipe/', { chicken: 600, ginger: 15, garlic: 15, lemon_juice: 15, cardamom: 0.4, cloves: 0.4, cinnamon: 1, cumin: 2.1, fennel_seed: 2, black_pepper: 2.3, coriander_powder: 10, red_chilli_dried: 6, fat: 18, onion: 440, green_chilli: 8, salt: null }], fat: oil(3), loss: 32, how: 'Fried dry in its own masala: about 32% lost (assumed).', whole: true, serve: bowl(170),
    note: '1 kg of bone-in chicken counted as 600 g of meat. The recipe uses only 4 teaspoons of oil; heavy is three times that, as restaurants fry it.',
  }),
  pair('Chicken ghee roast', X, ['chicken ghee roast', 'mangalorean ghee roast', 'kundapur ghee roast', 'ghee roast chicken', 'kundapura chicken ghee roast', 'ಚಿಕನ್ ಘೀ ರೋಸ್ಟ್', 'चिकन घी रोस्ट'], {
    main: 'chicken', a: ['https://nishkitchen.com/chicken-ghee-roast-video/', { red_chilli_dried: 15, coriander_powder: 5, cumin: 4.2, black_pepper: 6.9, fenugreek_seed: 3.7, garlic: 12, chicken: 600, turmeric: 1.5, yogurt: 61.25, fat: 76.8, jaggery: 9.2, salt: null, tamarind: 15, water: 120, lemon_juice: 30 }], b: ['https://www.whiskaffair.com/paneer-ghee-roast-recipe/', { lemon_juice: 30, salt: 12, red_chilli_dried: 12.54, coriander_powder: 5, cumin: 2.1, fennel_seed: 2, fenugreek_seed: 0.93, cloves: 0.35, fat: 76.8, onion: 80, ginger: 15, garlic: 15, water: 10, yogurt: 122.5, turmeric: 1.5, jaggery: 4.6, chicken: 500 }],
    fat: { type: 'ghee', heavy_factor: 1.4 }, loss: 27, how: THICK, whole: true, serve: bowl(180),
    note: '1 kg of bone-in chicken counted as 600 g of meat; a lemon-sized ball of tamarind as 15 g. The second page is the paneer version of the same masala, with 500 g of chicken in place of its paneer.',
  }),
  pair('Chicken sukka', X, ['chicken sukka', 'chicken sukha', 'kori sukka', 'kori ajadina', 'mangalorean chicken sukka', 'chicken sukkha', 'kombdi sukka', 'ಚಿಕನ್ ಸುಕ್ಕ', 'चिकन सुक्का', 'कोंबडी सुक्का'], {
    main: ['chicken', 'chicken_thigh'], a: ['https://www.whiskaffair.com/mangalorean-chicken-sukka/', { chicken: 600, fat: 90, onion: 200, garlic: 49.5, turmeric: 3, tamarind: 15, cumin: 2.1, coconut_fresh: 120, coriander_powder: 15, poppy_seed: 2.8, fenugreek_seed: 0.93, cinnamon: 1, black_pepper: 2.3, cloves: 0.35, red_chilli_dried: 33.5, salt: null }], b: ['https://ministryofcurry.com/chicken-sukka/', { garlic: 17, ginger: 6, green_chilli: 4, mint: 6.25, coriander_leaves: 8, yogurt: 30.63, lemon_juice: 10, salt: 18, chicken_thigh: 907.2, fat: 54.4, cardamom: 0.2, coriander_powder: 10, cumin: 4.2, turmeric: 1.5, onion: 220, tomato: 100, red_chilli_dried: 1.54 }],
    fat: oil(1.6, 'coconut_oil'), loss: 27, how: THICK, whole: true, serve: bowl(180),
  }),
  pair('Chicken cafreal', X, ['chicken cafreal', 'cafreal', 'goan chicken cafreal', 'galinha cafreal', 'green chicken goan', 'चिकन कॅफ्रियल'], {
    main: 'chicken_thigh', a: ['https://aromaticessence.co/chicken-cafreal/', { chicken_thigh: 540, ginger: 12.75, garlic: 31.05, vinegar: 14.9, salt: 6, coriander_leaves: 60, green_chilli: 26, cloves: 0.4, black_pepper: 0.4, cinnamon: 1, cumin: 2.1, poppy_seed: 5.6, turmeric: 1.5, fat: 37, lemon_juice: 15 }], b: ['https://www.whiskaffair.com/goan-chicken-cafreal-recipe/', { cumin: 2.1, poppy_seed: 5.6, chilli_powder: 0.9, cinnamon: 1, cloves: 0.55, coriander_leaves: 60, mint: 20, ginger: 4, garlic: 13.5, green_chilli: 18, lemon_juice: 30, tamarind: 15, chicken_thigh: 460, turmeric: 1.5, salt: 6, sugar: 4.2, fat: 30 }],
    fat: oil(1.7), loss: 26, how: 'Pan-roasted: about a quarter lost (assumed).', whole: true, serve: [['piece', { g: 130 }, '1 leg piece', 'Assumed'], ['serving', { g: 180 }, '1 serving', 'Assumed']],
    note: 'Pounds of thighs with bone counted at about 80% meat; the second recipe’s frying oil is assumed.',
  }),
  pair('Kerala chicken curry', X, ['kerala chicken curry', 'nadan chicken curry', 'nadan kozhi curry', 'kozhi curry', 'coconut chicken curry', 'chicken coconut curry', 'varutharacha chicken curry', 'നാടൻ കോഴി കറി', 'കോഴി കറി'], {
    main: ['chicken_thigh', 'chicken_breast'], a: ['https://nishkitchen.com/kerala-chicken-curry/', { fat: 40.8, cinnamon: 2, cloves: 0.4, garlic: 9, ginger: 6, green_chilli: 8, onion: 340, turmeric: 1.5, fennel_seed: 2, coriander_powder: 5, chilli_powder: 0.9, tomato: 300, chicken_thigh: 1000, water: 240, coconut_milk: 120, black_pepper: 2.3, mustard_seed: 2, red_chilli_dried: 2, coconut_fresh: 20, salt: null }], b: ['https://pipingpotcurry.com/coconut-chicken-curry-instant-pot/', { fat: 13.6, cumin: 4.2, onion: 160, ginger: 3, garlic: 4.25, tomato_puree_canned: 250, water: 60, coconut_milk: 240, lemon_juice: 15, turmeric: 1.5, paprika: 2.3, coriander_powder: 1.8, salt: 6, chicken_thigh: 454 }],
    fat: oil(1.8, 'coconut_oil'), loss: 20, how: 'About a fifth cooks off (assumed).', whole: true, serve: bowl(215), note: 'The second recipe uses breast; both are counted as thigh.',
  }),
  pair('Chicken changezi', X, ['chicken changezi', 'changezi chicken', 'murgh changezi', 'चिकन चंगेज़ी', 'ચિકન ચંગેઝી'], {
    a: ['https://theyummydelights.com/mughlai-chicken-changezi-recipe/', { garlic: 38, ginger: 11, green_chilli: 30, salt: 6, turmeric: 3, chilli_powder: 3.6, coriander_powder: 5.4, yogurt: 71.46, lemon_juice: 10, tomato: 300, fat: 80, onion: 330, cashews: 8.8, cardamom: 0.4, cloves: 0.4, cinnamon: 1, cumin: 1.05, chicken: 420 }], fat: oil(1.5), loss: 25, how: THICK, serve: bowl(210),
    note: 'The recipe’s tomatoes are counted by the piece; 300 g is taken. Its 109 g of oil includes frying the onions, so 80 g is counted.',
  }),
  pair('Chicken keema', X, ['chicken keema', 'chicken keema masala', 'chicken kheema', 'chicken keema curry', 'murgh keema', 'चिकन कीमा', 'ચિકન કીમા'], {
    main: 'chicken_mince', a: ['https://www.whiskaffair.com/karahi-chicken-keema-recipe/', { fat: 52.8, cardamom: 0.4, cinnamon: 1, cloves: 0.25, onion: 160, ginger: 17, garlic: 5, tomato: 180, yogurt: 122.5, green_chilli: 22, coriander_powder: 10, turmeric: 1.5, red_chilli_dried: 1.54, black_pepper: 2.3, cumin: 2.1, chicken_mince: 500, salt: 12, mint: 12.5, spring_onion: 50, lemon_juice: 30, coriander_leaves: 2, water: 100 }], b: ['https://aromaticessence.co/chicken-keema-masala-recipe/', { fat: 61.8, cloves: 0.3, cinnamon: 1, cardamom: 0.8, cumin: 4.2, onion: 250, ginger: 10, garlic: 10, tomato_puree_canned: 110, coriander_leaves: 5, yogurt: 122.5, chicken_mince: 450, water: 200, green_chilli: 8, coriander_powder: 5, paprika: 6.8, chilli_powder: 0.9, turmeric: 0.75, black_pepper: 0.57, salt: 9 }],
    fat: oil(1.8), loss: 24, how: 'About a quarter cooks off (assumed).', whole: true, serve: bowl(190),
  }),

  // Mutton
  pair('Keema masala', X, ['keema', 'kheema', 'keema masala', 'mutton keema', 'kheema masala', 'keema curry', 'mutton kheema', 'lamb keema', 'bhuna keema', 'methi keema', 'कीमा', 'खीमा', 'कीमा मसाला', 'કીમા'], {
    main: 'lamb_mince', a: ['https://nishkitchen.com/keema-pav-indian-sloppy-joes-video/', { fat: 13.6, cumin: 1.05, onion: 80, garlic: 6, ginger: 6, green_chilli: 3.1, turmeric: 1.5, chilli_powder: 1.8, tomato: 150, lamb_mince: 500, water: 120, coriander_leaves: 3, salt: null }], b: ['https://www.whiskaffair.com/methi-keema/', { fat: 54.5, cardamom: 0.8, cinnamon: 1, onion: 160, ginger: 5, garlic: 5, green_chilli: 8, lamb_mince: 500, coriander_powder: 3.6, turmeric: 1.5, red_chilli_dried: 1.54, salt: 12, yogurt: 61.25, water: 120, methi_leaves: 60, lemon_juice: 10 }],
    fat: oil(1.7), loss: 30, how: 'The mince cooks down and its water dries off: about 30% lost (assumed).', whole: true, serve: bowl(190),
    note: 'Counted as USDA’s ground lamb (23% fat): goat keema from a butcher is leaner.',
  }),
  pair('Laal maas', X, ['laal maas', 'lal maas', 'laal mans', 'rajasthani laal maas', 'mathania mutton', 'लाल मांस', 'લાલ માંસ'], {
    main: 'goat', a: ['https://sinfullyspicy.com/laal-maas-rajasthani-red-mutton-curry/', { fat: 51.2, onion: 160, goat: 385, garlic: 4.25, ginger: 3, chilli_powder: 2.7, turmeric: 0.38, coriander_powder: 2.7, greek_yogurt: 100, salt: 7.5, lemon_juice: 7.5, cloves: 0.3, cardamom: 0.2, cinnamon: 1, black_pepper: 0.33, red_chilli_dried: 9, water: 240 }], b: ['https://www.whiskaffair.com/rajasthani-laal-maas/', { goat: 770, salt: 12, ginger: 10, garlic: 43, lemon_juice: 15, red_chilli_dried: 25, cloves: 0.7, cardamom: 1.4, cinnamon: 1, fat: 81.6, onion: 320, yogurt: 245, turmeric: 1.5, coriander_powder: 3.6, cumin: 1.05, water: 480 }],
    fat: oil(1.7, 'ghee'), loss: 25, how: 'Slow-cooked: about a quarter lost (assumed).', whole: true, serve: bowl(210),
  }),
  pair('Bhuna gosht', X, ['bhuna gosht', 'bhuna mutton', 'mutton bhuna', 'mutton masala', 'mutton fry', 'mutton roast', 'mutton sukka', 'railway mutton curry', 'भुना गोश्त', 'मटन मसाला', 'મટન મસાલા'], {
    a: ['https://www.whiskaffair.com/bhuna-goshth/', { goat: 385, fat: 54.4, cloves: 0.35, cardamom: 0.8, cinnamon: 1, onion: 240, ginger: 4, garlic: 5.6, green_chilli: 8, salt: 6, yogurt: 122.5, red_chilli_dried: 1.54, coriander_powder: 3.6, coriander_leaves: 2, water: 200 }], fat: oil(1.7, 'mustard_oil'), loss: 33, how: 'Cooked until the masala is dry: about a third lost (assumed).', whole: true, serve: bowl(190),
  }),

  // Fish and seafood
  pair('Prawn masala', X, ['prawn masala', 'prawns masala', 'shrimp masala', 'prawn curry', 'prawns curry', 'shrimp curry', 'jhinga masala', 'kolambi masala', 'chemmeen curry', 'prawn fry', 'झींगा मसाला', 'कोळंबी मसाला', 'ചെമ്മീൻ കറി', 'પ્રોન મસાલા'], {
    main: 'prawns', a: ['https://pipingpotcurry.com/shrimp-masala/', { prawns: 453.6, lemon_juice: 15, red_chilli_dried: 1.16, turmeric: 3, salt: 6, fat: 27.2, mustard_seed: 2, green_chilli: 4, onion: 160, ginger: 3, garlic: 4.25, tomato: 135, water: 60, black_pepper: 1.15 }], b: ['https://sinfullyspicy.com/shrimp-masala/', { prawns: 500, fat: 54.4, cumin: 1.05, fenugreek_seed: 0.13, onion: 150, ginger: 3, garlic: 2.8, coriander_powder: 2.7, chilli_powder: 3.15, turmeric: 1.5, salt: 6, tomato: 300, tomato_ketchup: 34, sugar: 0.4, water: 80 }],
    fat: oil(1.8), loss: 22, how: 'Prawns and masala lose about 22% (assumed).', whole: true, serve: bowl(200),
  }),
  pair('Fish molee', X, ['fish molee', 'meen moilee', 'fish moilee', 'meen molee', 'fish moily', 'kerala fish stew', 'മീൻ മോളി'], {
    main: 'fish_white', a: ['https://www.whiskaffair.com/fish-molee/', { fish_white: 460, turmeric: 3, lemon_juice: 10, black_pepper: 2.3, salt: 6, fat: 40.8, cloves: 0.35, cardamom: 0.4, cinnamon: 1, mustard_seed: 2, green_chilli: 14, onion: 320, ginger: 4, garlic: 2.8, coriander_powder: 1.8, coconut_milk: 500, tomato: 100, tamarind: 7.5 }], b: ['https://flavoursofmykitchen.com/fish-moilee-recipe/', { fish_white: 500, turmeric: 1.5, onion: 220, ginger: 6, garlic: 19.5, green_chilli: 8, coconut_milk: 240, water: 240, vinegar: 44.7, fat: 40.8, salt: null }], fat: oil(1.6, 'coconut_oil'), loss: 14, how: 'Simmered gently: about 14% lost (assumed).', whole: true, serve: bowl(220),
    note: 'The page uses seer fish steaks; 500 g is counted as 460 g without the bone.',
  }),
  pair('Crab curry', X, ['crab curry', 'crab masala', 'kerala crab curry', 'njandu curry', 'nandu kulambu', 'kekda curry', 'chimbori rassa', 'crab roast', 'ഞണ്ട് കറി', 'நண்டு குழம்பு', 'खेकडा रस्सा'], {
    a: ['https://aromaticessence.co/crab-curry-kerala-style/', { coconut_fresh: 80, red_chilli_dried: 5, garlic: 15, ginger: 6, black_pepper: 0.45, coriander_powder: 1.8, cumin: 1.05, fenugreek_seed: 0.93, onion: 160, tomato: 100, turmeric: 0.75, fat: 40.8, coriander_leaves: 2, coconut_milk: 60, tamarind: 5, crab: 180, water: 240, salt: null }], fat: oil(1.6, 'coconut_oil'), loss: 16, how: 'About 16% cooks off (assumed).', whole: true, serve: bowl(210),
    note: 'Lower confidence: 1 lb of whole crabs is counted as 180 g of meat (40%), assumed; the water is assumed too.',
  }),
];
