// Tier 1, fourth pass (2026-12-26): Gujarati dishes the list still missed. Two home recipes averaged (two-recipes.mjs).
import { pair, fried, friedRange, takesUp, off } from '../two-recipes.mjs';

const oil = (heavy_factor = 2, type = 'groundnut_oil') => ({ type, heavy_factor });
const nut = 'groundnut_oil';
const katori = (g = 150) => ['katori', { g }, '1 katori (200 ml)', 'Assumed'];
const HURDA = { cite: 'Shiney et al., Plant Archives, hurda sorghum: 48.2% water at the soft dough stage (mean of 14 varieties)', url: 'https://www.plantarchives.org/article/126-Nutritional%20and%20Organoleptic%20Evaluation%20of%20Hurda%20Grain%20Sorghum.pdf' };

export const DISHES = [
  pair('Valor muthiya nu shaak', 'Shaak with rasa', ['valor muthiya nu shaak', 'valor muthia nu shaak', 'papdi muthiya nu shaak', 'papdi muthia nu shaak', 'valor papdi muthiya', 'valor muthiya', 'surti papdi muthiya', 'વાલોર મુઠીયા નું શાક', 'પાપડી મુઠીયા નું શાક'], {
    main: 'valor_papdi',
    a: ['https://maayeka.com/2014/02/valor-muthiya-nu-shaak-broad-bean-curry.html', { valor_papdi: 400, methi_leaves: 45, besan: 46, atta: 60, semolina: 10, coconut_dry: 6, sugar: 8, lemon_juice: 12, chilli_powder: 5.4, coriander_powder: 1.8, turmeric: 2, mustard_seed: 3, cumin: 2, salt: null, fat: 54, water: 250 }],
    b: ['https://www.nehascookbook.com/valor-muthia-nu-shaak-recipe-papdi-muthia-nu-shaak-valor-papdi-muthia-sabzi/', { valor_papdi: 150, pigeon_peas_green: 38, peas: 36, methi_leaves: 30, besan: 92, green_garlic: 30, coriander_leaves: 8, green_chilli: 11, ginger: 6, sugar: 8, tomato: 190, lemon_juice: 10, chilli_powder: 9, coriander_powder: 5.4, turmeric: 3, cumin: 2, salt: null, fat: 81, water: 390 }],
    fat: oil(1.6), loss: 18, how: 'About 18% cooks off (assumed).', whole: true, serve: [katori(180)],
    note: 'Lower confidence: the two recipes differ a lot in how many muthiya go in, and the first gives no water (250 ml assumed).',
  }),
  pair('Ponk', 'Breakfast and street snacks', ['ponk', 'paunk', 'ponkh', 'hurda', 'jowar hurda', 'roasted ponk', 'tender jowar', 'green jowar', 'પોંક', 'हुरडा', 'पोंक'], {
    a: ['https://www.whiskaffair.com/hurda-bhel-recipe/', { sorghum_grain: 59 }], cold: true, fat: null, water: 41, loss: 0, whole: true,
    how: 'Eaten soft, just roasted: 48% water, the study’s mean for the tender stage.', serve: [katori(100), ['cup', { g: 150 }, '1 cup', 'Assumed']],
    note: 'Worked out from USDA’s dry sorghum grain at the water measured in tender jowar. Sev and chutney are extra.', src: [HURDA],
  }),
  pair('Ponk bhel', 'Breakfast and street snacks', ['ponk bhel', 'hurda bhel', 'ponk ni bhel', 'ponk sev', 'ponk with sev', 'પોંક ભેળ', 'हुरडा भेळ'], {
    a: ['https://www.whiskaffair.com/hurda-bhel-recipe/', { sorghum_grain: 88, onion: 40, tomato: 45, coriander_leaves: 2, green_chilli: 2, salt: 3, lemon_juice: 15, sesame: 3, sev: 10 }],
    cold: true, fat: null, water: 62, loss: 0, how: 'Mixed raw, nothing cooks off.', whole: true, serve: [['bowl', 0.5, '1 bowl']],
    note: 'The cup of tender jowar is taken as 150 g.', src: [HURDA],
  }),
  pair('Ponk vada', 'Farsan, fried', ['ponk vada', 'ponk na vada', 'paunk vada', 'ponk bhajiya', 'hurda vada', 'hurda pakora', 'પોંક વડા', 'પોંક ના વડા', 'हुरडा वडा'], {
    a: ['https://www.vegrecipesofindia.com/wprm_print/173657', { sorghum_grain: 177, green_chilli: 4, garlic: 10.5, ginger: 6, coriander_leaves: 2, cumin: 2.1, coriander_powder: 1.8, onion: 53, besan: 46, sesame: 9, turmeric: 0.4, chilli_powder: 0.4, salt: null }],
    fat: fried(14, nut), water: 123, moisture: 38, how: 'Assumed 38% water, as a dense fried vada.', serve: [['piece', { g: 25 }, '1 vada', 'Assumed'], ['plate', { g: 125 }, '1 plate (5 vada)', 'Assumed']],
    note: 'Lower confidence: the frying fat is assumed from dal vada; the 2 cups of tender jowar are taken as 300 g.', src: [HURDA],
  }),
  pair('Sata', 'Sweets', ['sata', 'saata', 'satta', 'meetha sata', 'meetha saata', 'sata mithai', 'thor', 'thor mithai', 'gujarati sata', 'sweet sata', 'સાટા', 'થોર', 'મીઠા સાટા', 'साटा'], {
    main: 'maida',
    a: ['https://www.jcookingodyssey.com/?p=674', { maida: 250, ghee_in_dough: 102, milk: 130, sugar: 400, pistachios: 31 }],
    b: ['https://ruchisvegkitchen.com/2020/11/10/thor-meetha-sata/', { maida: 250, ghee_in_dough: 38, semolina: 26, milk: 53, sugar: 500, almonds: 36, pistachios: 38 }],
    fat: takesUp(5, 8, 12, 'ghee'), moisture: 5, how: 'Assumed 5% water, as a crisp fried sweet under dry sugar.', refined: true,
    serve: [['piece', { g: 50 }, '1 sata', 'jcookingodyssey.com: the batch makes 16 (about 55 g each)']],
    note: 'Lower confidence: the ghee taken up in frying is assumed, and all of the syrup is counted.',
  }),
  pair('Masala khakhra', 'Nasto', ['masala khakhra', 'jiralu khakhra', 'garlic khakhra', 'panipuri khakhra', 'pav bhaji khakhra', 'મસાલા ખાખરા', 'જીરા ખાખરા', 'मसाला खाखरा'], {
    main: ['atta', 'besan'],
    a: ['https://holycowvegan.net/masala-khakhra/', { atta: 120, besan: 46, chilli_powder: 0.9, turmeric: 0.7, methi_leaves: 10, cumin: 1, salt: null, fat: 28 }],
    b: ['https://mayuris-jikoni.com/2018/09/27/wheat-khakhras/', { atta: 120, salt: 1.5, cumin: 0.6, chilli_powder: 1, fat: 26 }],
    fat: oil(1.7, 'sunflower_oil'), moisture: 4, how: 'Assumed 4% water: roasted until crisp.', saltOf: 'dry',
    serve: [['piece', { g: 13 }, '1 khakhra', 'holycowvegan.net: 166 g of flour makes 12'], ['big piece', { g: 20 }, '1 large khakhra', 'Assumed']],
    note: 'The oil includes the smear for roasting, set to the packets (about 20 g fat per 100 g).', src: [off('8906000920046', 'Crisp wheat khakhra, masala', '481 kcal, 19.8 g fat'), off('8901262223379', 'Jiralu ghee khakhra', '501 kcal, 23 g fat')],
  }),
  pair('Amla murabba', 'Chutneys, pickles and sides', ['amla murabba', 'amla no murabbo', 'amla murabbo', 'amla murraba', 'aamla murabba', 'avla murabba', 'gooseberry murabba', 'chyawanprash amla', 'આમળા નો મુરબ્બો', 'आंवला मुरब्बा', 'આંબળા મુરબ્બો', 'murabbo'], {
    main: 'amla',
    a: ['https://www.nehascookbook.com/amla-murabba-recipe-how-to-make-amla-murabba-sweet-amla-pickle-recipe/', { amla: 460, sugar: 400, jaggery: 100 }],
    b: ['https://smithakalluraya.com/amla-murabba-recipe-amla-jam-recipe-amla-launji-nellikai-murabba/', { jaggery: 300, fat: 4.3, fennel_seed: 2, cumin: 3.05, chilli_powder: 0.45, amla: 230, ghee_in_dough: 4 }],
    fat: null, water: 0, moisture: 33, how: 'Assumed 33% water: fruit in a thick one-string syrup.', refined: true,
    serve: [['piece', { g: 35 }, '1 amla with syrup', 'Assumed'], ['tablespoon', { g: 20 }, '1 tablespoon', 'Assumed']],
    note: 'Amla is counted as USDA’s gooseberry, so its very high vitamin C is undercounted.',
  }),
  pair('Rangoon vaal nu shaak', 'Kathol', ['rangoon vaal', 'rangoon val', 'rangooni vaal', 'rangooni val', 'rangoon vaal nu shaak', 'mota vaal', 'big vaal', 'lagan na vaal', 'vaal gujarati wedding', 'રંગૂન વાલ', 'રંગૂની વાલ નું શાક', 'મોટા વાલ'], {
    main: 'lima_beans_boiled',
    a: ['https://binjalsvegkitchen.com/rangooni-vaal-shaaklima-beans-curry/', { lima_beans_boiled: 400, chilli_powder: 1.8, turmeric: 0.7, cumin: 1, tamarind: 8, jaggery: 20, coconut_fresh: 13, coriander_leaves: 2, salt: null, fat: 27 }],
    b: ['https://mayuris-jikoni.com/2026/04/19/vaal-nu-shaak/', { lima_beans_boiled: 400, besan: 12, ginger: 15, green_chilli: 5, coriander_powder: 5, chilli_powder: 0.5, jaggery: 13, tomato: 60, coriander_leaves: 4, salt: 9, fat: 41, water: 480 }],
    fat: oil(2), water: 1000, loss: 16, how: 'The beans take up about 610 g of water (USDA’s own yield); about 16% of the pot cooks off (assumed).', whole: true, serve: [katori(190)],
  }),
  pair('Val ni dal', 'Kathol', ['val ni dal', 'vaal ni dal', 'vaal dal', 'val dal', 'chhuti val ni dal', 'chhuti vaal ni dal', 'surti vaal dal', 'dalimbi', 'dalimbi usal', 'valachi usal', 'વાલ ની દાળ', 'વાલની છૂટી દાળ', 'वालाचे बिरडे', 'birde'], {
    a: ['https://www.jcookingodyssey.com/vaal-nu-shaak/', { vaal: 400, chilli_powder: 7, turmeric: 2.2, coriander_powder: 3.6, green_chilli: 8, ginger: 8, tamarind: 15, jaggery: 39, besan: 12, coriander_leaves: 3, salt: null, fat: 54 }],
    fat: oil(1.7), water: 850, loss: 18, how: 'The vaal takes up about 620 g of water; cooked almost dry, about 18% lost (assumed).', whole: true, serve: [katori(170)],
    note: 'The water is assumed.',
  }),
  pair('Mag na dhokla', 'Farsan, steamed', ['mag na dhokla', 'moong dhokla', 'moong dal dhokla', 'mung dhokla', 'mag ni dal na dhokla', 'green moong dhokla', 'મગ ના ઢોકળા', 'મગની દાળ ના ઢોકળા', 'मूंग दाल ढोकला'], {
    main: 'moong_raw',
    a: ['https://mayuris-jikoni.com/2013/06/13/moong-dal-dhokla/', { moong_raw: 207, rice: 93, urad_raw: 26, yogurt: 184, ginger: 5, green_chilli: 5, garlic: 3, salt: 7, sugar: 8, turmeric: 0.6, baking_soda: 4, sesame: 9, coriander_leaves: 3, coconut_fresh: 13, fat: 41, water: 200 }],
    b: ['https://www.vegrecipesofindia.com/moong-dal-dhokla-recipe/', { moong_raw: 207, green_chilli: 6, ginger: 5, baking_soda: 5, lemon_juice: 15, sugar: 4, sesame: 3, coconut_fresh: 20, coriander_leaves: 3, salt: null, fat: 34, water: 260 }],
    fat: oil(1.6, 'sunflower_oil'), moisture: 56, how: 'Assumed 56% water, as the other steamed dal dhokla here.', whole: true,
    serve: [['piece', { g: 30 }, '1 piece', 'Assumed'], ['plate', { g: 150 }, '1 plate (5 pieces)', 'Assumed']],
  }),
  pair('Sandwich dhokla', 'Farsan, steamed', ['sandwich dhokla', 'sandwich dhokala', 'tiranga dhokla', 'tricolour dhokla', 'layered dhokla', 'chutney dhokla', 'સેન્ડવીચ ઢોકળા', 'सैंडविच ढोकला', 'dhokla sandwich'], {
    main: ['rice', 'urad_raw'],
    a: ['https://www.jcookingodyssey.com/khatta-sandwich-dhokla/', { rice: 185, urad_raw: 104, salt: 6, yogurt: 61, baking_soda: 4, coriander_leaves: 60, green_chilli: 20, coconut_fresh: 20, lemon_juice: 10, sesame: 18, mustard_seed: 9, cumin: 6, fat: 40, water: 230 }],
    b: ['https://maayeka.com/2013/10/sandwich-dhokla.html', { rice: 370, urad_raw: 207, baking_soda: 1, salt: null, coriander_leaves: 60, green_chilli: 20, coconut_fresh: 20, lemon_juice: 10, mustard_seed: 3, sesame: 3, fat: 23, water: 480 }],
    fat: oil(1.8, 'sunflower_oil'), moisture: 57, how: 'Assumed 57% water, as white dhokla.', refined: true,
    serve: [['piece', { g: 45 }, '1 piece', 'jcookingodyssey.com: the batch makes 15'], ['plate', { g: 135 }, '1 plate (3 pieces)', 'Assumed']],
    note: 'The half cup of green chutney is counted as coriander, chilli and a little coconut.',
  }),
  pair('Dalia chikki', 'Sweets', ['dalia chikki', 'daria chikki', 'daria ni chikki', 'dalia ni chikki', 'daliya chikki', 'chana dal chikki', 'roasted chana chikki', 'putnala chikki', 'pottukadalai chikki', 'dariya chikki', 'દાળિયા ની ચીકી', 'દાળિયા ચીક્કી', 'दालिया चिक्की'], {
    a: ['https://www.getrecipecart.com/recipe/roasted-chana-dal-chikki-recipe/639b865e36deb9eeeb035b79', { chickpeas_raw: 200, sugar: 50, jaggery: 50, ghee_in_dough: 13, cardamom: 2 }],
    fat: null, water: 0, moisture: 4, how: 'Assumed 4% water, as other chikki.', serve: [['piece', { g: 20 }, '1 piece', 'Assumed']],
    note: 'Roasted split gram is counted as chickpeas. Shop chikki often has more jaggery.',
  }),
  pair('Anjeer pak', 'Sweets', ['anjeer pak', 'anjir pak', 'anjeer burfi', 'anjir barfi', 'anjeer roll', 'anjeer katli', 'fig barfi', 'dry fruit anjeer barfi', 'અંજીર પાક', 'અંજીર બરફી', 'अंजीर बर्फी', 'अंजीर पाक'], {
    main: 'dry_figs',
    a: ['https://hebbarskitchen.com/anjeer-roll-recipe-healthy-sugarless-fig/', { dry_figs: 269, dates: 250, fat: 51.2, cashews: 68.5, almonds: 71.5, walnuts: 58.5, pistachios: 15.4, raisins: 18, poppy_seed: 8.8, coconut_dry: 11.6, cardamom: 1, ghee_in_dough: 51 }], b: ['https://www.sharmispassions.com/anjeer-burfi-recipe-figs-dates-burfi/', { dates: 80, dry_figs: 252, poppy_seed: 8.8, cardamom: 0.25, cashews: 14, almonds: 13, ghee_in_dough: 9 }],
    fat: null, water: 0, moisture: 16, how: 'Assumed 16% water: dried fruit cooked down to a firm barfi.', whole: true,
    serve: [['piece', { g: 30 }, '1 piece', 'Assumed']], note: 'No added sugar in either recipe. Some shops add mawa and sugar.',
  }),
  pair('Katlu', 'Sweets', ['katlu', 'katlu pak', 'batrisu', 'batrisu pak', 'batrisu vasanu', 'vasanu', 'suvavad nu katlu', 'કાટલું', 'કાટલું પાક', 'બત્રીસું', 'વસાણું'], {
    main: 'atta',
    a: ['https://www.sanjanafeasts.co.uk/2026/06/katlu-batrisu-ayurvedic-lactation-fudge-for-new-mothers/', { atta: 500, ghee_in_dough: 500, gond: 60, almonds: 108, cashews: 50, coconut_dry: 50, jaggery: 500, poppy_seed: 21, fennel_seed: 12, fenugreek_seed: 11, dry_ginger: 30, cardamom: 2 }],
    b: ['https://jcookingodysseya.pages.dev/posts/katlu', { atta: 500, ghee_in_dough: 750, jaggery: 750, coconut_dry: 150, almonds: 150, cashews: 150, raisins: 100, dry_ginger: 200, fenugreek_seed: 20 }],
    fat: null, water: 0, moisture: 4, how: 'Assumed 4% water, as sukhdi.', serve: [['piece', { g: 45 }, '1 piece', 'jcookingodyssey: the batch makes 64 (about 42 g each)']],
    note: 'The batrisu herb powder is counted as dry ginger: USDA has no row for the herbs.',
  }),
  pair('Raab', 'Drinks', ['raab', 'rab', 'gujarati raab', 'bajri ni raab', 'bajra raab', 'ghau ni raab', 'gundar ni raab', 'gud ki raab', 'bajre ki raab', 'રાબ', 'બાજરી ની રાબ', 'राब'], {
    main: 'bajra_flour',
    a: ['https://mayuris-jikoni.com/2015/01/29/raab-millet-flour-porridge/', { bajra_flour: 15, jaggery: 20, gond: 4, ghee_in_dough: 7, almonds: 6, cumin: 0.6, fennel_seed: 1, dry_ginger: 0.9, cardamom: 0.5, water: 240 }],
    b: ['https://www.nehascookbook.com/raab-gujarati-raab-bajri-na-lot-ni-raab-gunder-ni-raab-ghau-na-lot-ni-raab/', { bajra_flour: 7.5, jaggery: 33, ghee_in_dough: 13, cumin: 2, dry_ginger: 1.8, cardamom: 0.5, almonds: 7, water: 240 }],
    fat: null, loss: 12, how: 'About 12% boils off (assumed).', serve: [['cup', { g: 200 }, '1 cup (200 ml)', 'Assumed']],
  }),
  pair('Ukado', 'Drinks', ['ukado', 'ukalo', 'kadho', 'kadha', 'desi kadha', 'ayurvedic kadha', 'tulsi kadha', 'kaadha', 'ukaado', 'ઉકાળો', 'કાઢો', 'काढ़ा'], {
    main: 'water',
    a: ['https://ministryofcurry.com/kadha-recipe/', { water: 720, ginger: 12, black_pepper: 2, turmeric: 1.5, cinnamon: 2.6, jaggery: 9 }], b: ['https://www.whiskaffair.com/kadha-recipe/', { water: 480, ginger: 6, black_pepper: 0.4, cloves: 0.4, cardamom: 0.4, cinnamon: 1, fennel_seed: 1, turmeric: 1.5, jaggery: 13, lemon_juice: 5 }],
    fat: null, loss: 40, how: 'Boiled down to about 60% (assumed); the spices are strained out.', whole: true, serve: [['cup', { g: 150 }, '1 cup (150 ml)', 'Assumed']],
    note: 'The strained spices are counted, so the real figure is a little lower.',
  }),
  pair('Kaju karela nu shaak', 'Shaak, dry', ['kaju karela', 'kaju karela nu shaak', 'karela kaju nu shaak', 'karela kaju', 'kaju karela sabji', 'કાજુ કારેલા નું શાક', 'કારેલા કાજુ નું શાક', 'काजू करेला'], {
    main: 'bitter_gourd',
    a: ['https://www.nehascookbook.com/kaju-karela-recipe-kaju-karela-nu-shak-kaju-karela-sabji/', { bitter_gourd: 430, cashews: 103, besan: 12, sesame: 18, jaggery: 100, chilli_powder: 5, coriander_powder: 5, turmeric: 1, salt: null, fat: 60 }],
    b: ['https://maayeka.com/2023/07/kaju-karela-sabji-i-how-to-make-kaju-karela-shaak.html', { bitter_gourd: 215, potato: 250, cashews: 69, raisins: 18, tamarind: 15, jaggery: 33, sesame: 18, chilli_powder: 4, coriander_powder: 4, turmeric: 1, salt: null, fat: 41 }],
    fat: oil(1.6), water: 60, loss: 22, how: 'A dry shaak: about 22% cooks off (assumed).', whole: true, serve: [katori(140)],
    note: 'The first recipe fries the karela and cashews: 60 g of oil per 500 g of karela is counted (assumed).',
  }),
  pair('Bhakhri pizza', 'Breakfast and street snacks', ['bhakhri pizza', 'bhakri pizza', 'bhakhari pizza', 'biscuit bhakhri pizza', 'ભાખરી પિઝા', 'ભાખરી પીઝા', 'भाखरी पिज्जा'], {
    a: ['https://www.nehascookbook.com/bhakhri-pizza-how-to-make-bhakhri-pizza-tandoori-bhakhri-pizza/', { atta: 120, oil_in_dough: 54, tomato_ketchup: 120, red_chilli_sauce: 65, onion: 60, tomato: 60, bell_pepper: 75, corn: 40, mozzarella: 100, salt: 4 }],
    fat: null, water: 60, moisture: 42, how: 'Assumed 42% water: a crisp base under sauce, vegetables and cheese.', refined: true,
    serve: [['small', 0.1, '1 small bhakhri pizza'], ['medium', 0.2, '1 medium bhakhri pizza', 'Twice the small one']],
    note: 'Lower confidence: the recipe gives no weight for the cheese and vegetables; 10 g of cheese per small pizza is assumed.',
  }),
  pair('Vagharela mamra', 'Nasto', ['vagharela mamra', 'vaghrela mamra', 'vagharel mamra', 'masala mamra', 'mamra', 'murmura namkeen', 'murmura chivda', 'masala murmura', 'puffed rice chivda', 'lasaniya mamra', 'વઘારેલા મમરા', 'મમરા', 'मुरमुरा नमकीन', 'मसाला मुरमुरे', 'masala pori', 'kara pori'], {
    main: 'puffed_rice',
    a: ['https://ministryofcurry.com/murmura-chivda/', { puffed_rice: 168, ginger: 12, green_chilli: 20, fat: 54.4, peanuts: 109.5, chickpeas_raw: 75, mustard_seed: 4, sesame: 9, turmeric: 3, salt: 8, sugar: 7.8 }], b: ['https://www.indianveggiedelight.com/masala-puffed-rice/', { puffed_rice: 77, fat: 34, mustard_seed: 1, cumin: 1.05, garlic: 7.5, peanuts: 36.5, chickpeas_raw: 37.5, chilli_powder: 1.8, turmeric: 0.75, sugar: 1.3, salt: null }],
    fat: oil(1.5), loss: 1, how: 'Tossed in hot oil and roasted dry.', refined: true,
    serve: [['katori', { g: 25 }, '1 katori (200 ml)', 'Assumed: puffed rice is very light'], ['bowl', { g: 50 }, '1 big bowl', 'Assumed']],
    note: 'With peanuts and roasted chana, as in the two recipes; plain vaghareli mamra has fewer calories. The first recipe’s spoon of coarse salt is counted as 8 g.',
  }),
  pair('Bharela marcha', 'Shaak, dry', ['bharela marcha', 'bharela marcha nu shaak', 'bharwan mirch', 'bharwa mirchi', 'bharwan mirchi', 'stuffed chilli', 'besan bharela marcha', 'besan mirchi', 'marcha besan', 'ભરેલા મરચાં', 'भरवां मिर्च', 'भरवा मिर्ची', 'bharli mirchi'], {
    main: 'green_chilli',
    a: ['https://binjalsvegkitchen.com/bharwan-mirch/', { green_chilli: 225, besan: 46, peanuts: 9, sesame: 6, chilli_powder: 3, turmeric: 2.2, cumin: 2, coriander_powder: 1.8, coconut_dry: 5, sugar: 6, salt: null, fat: 27 }],
    b: ['https://www.ruchiskitchen.com/bharwan-mirchi-recipe/', { green_chilli: 180, besan: 69, coriander_powder: 1.8, turmeric: 1.1, fennel_seed: 2, mustard_seed: 1.5, cumin: 1.5, salt: null, fat: null, water: 15 }],
    fat: oil(1.7), water: 10, loss: 16, how: 'About 16% cooks off (assumed).', whole: true, serve: [['piece', { g: 45 }, '1 stuffed chilli', 'Assumed']],
    note: 'The large chillies are taken as 30 g each.',
  }),
  pair('Ratalu nu shaak', 'Farali', ['ratalu nu shaak', 'kand nu shaak', 'farali ratalu', 'purple yam sabji', 'kand sabji', 'ratalu', 'kand', 'purple yam', 'ratalu sabzi', 'રતાળુ નું શાક', 'કંદ નું શાક', 'રતાળુ', 'रतालू की सब्जी', 'कंद'], {
    a: ['https://www.jcookingodyssey.com/ratalu-kand-sabji/', { yam: 250, green_chilli: 9, ginger: 6, black_pepper: 2.3, cumin: 2.1, salt: 6, sugar: 8, lemon_juice: 15, peanuts_roasted: 36, coriander_leaves: 2, fat: 40 }],
    fat: oil(1.5), loss: 14, how: 'About 14% cooks off (assumed).', whole: true, serve: [katori(150)],
  }),
];
