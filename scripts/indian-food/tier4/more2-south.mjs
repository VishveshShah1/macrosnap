// Tier 4, second 2026-12-26 round: South Indian dishes the list still missed. Two home recipes averaged
// (two-recipes.mjs) where two were found. Bone-in chicken as bought counts at 60% meat and bone-in mutton at 77%.
import { pair, plate, friedRange } from '../two-recipes.mjs';

const T = 'South Indian tiffin', K = 'Sambar, rasam and sides', Y = 'Curries from across India', B = 'Biryani and pulao', M = 'Mithai and sweets', D = 'Drinks';
const oil = (heavy_factor = 2, type = 'sunflower_oil') => ({ type, heavy_factor });
const bowl = (g = 205) => [['katori', { g }, '1 katori (200 ml)', 'Assumed']];
const side = (g = 110) => [['katori', { g }, '1 small katori', 'Assumed']];
const tbsp = (g = 16) => [['tablespoon', { g }, '1 tablespoon', 'Assumed']];
const GRAVY = 'About 17% of the pot cooks off (assumed).';
const DUM = 'Assumed 62% water, as chicken biryani.';
const pick = { type: 'sunflower_oil', heavy_factor: 1.6 };

export const DISHES = [
  pair('Thatte idli', T, ['thatte idli', 'tatte idli', 'plate idli', 'bidadi idli', 'bidadi thatte idli', 'thatte idly', 'थट्टे इडली', 'ತಟ್ಟೆ ಇಡ್ಲಿ', 'થટ્ટે ઇડલી'], {
    main: 'parboiled_rice', a: ['https://www.vegrecipesofindia.com/thatte-idli/', { urad_raw: 150, fenugreek_seed: 0.93, parboiled_rice: 400, poha: 40, sabudana: 40, water: 1320, salt: 6, oil_in_base: 8 }], b: ['https://smithakalluraya.com/thatte-idli-recipe-soft-idli-recipe-karnataka-special-recipes/', { parboiled_rice: 740, urad_raw: 207, poha: 90, sabudana: 76, baking_soda: 2.3, salt: null }],
    fat: null, moisture: 57, how: 'Assumed 57% water, a little softer than idli.', refined: true, serve: [['idli', { g: 110 }, '1 thatte idli', 'Assumed']],
  }),
  pair('Ragi idli', T, ['ragi idli', 'finger millet idli', 'nachni idli', 'ragi idly', 'kelvaragu idli', 'रागी इडली', 'રાગી ઇડલી', 'ராகி இட்லி'], {
    main: 'ragi_flour', a: ['https://www.vegrecipesofindia.com/ragi-idli-recipe/', { parboiled_rice: 200, urad_raw: 186.25, poha: 20, fenugreek_seed: 0.93, ragi_flour: 120, salt: 6 }], b: ['https://www.whiskaffair.com/ragi-idli/', { urad_raw: 207, semolina: 250.5, ragi_flour: 120, salt: null, baking_soda: 1.15 }],
    fat: null, moisture: 57, how: 'Assumed 57% water, as idli.', whole: true, serve: [['idli', { g: 38 }, '1 idli', 'Assumed']],
  }),
  plate('Mini idli sambar', T, ['mini idli', 'mini idli sambar', 'button idli', 'sambar mini idli', '14 idli', 'ghee mini idli', 'मिनी इडली', 'மினி இட்லி', 'મીની ઇડલી'], {
    parts: [['@idli', 112], ['@sambar', 150], ['ghee_in_dough', 4]], label: '1 plate (14 mini idli in sambar)', src: [{ cite: 'The app’s own idli and sambar; 14 mini idli at 8 g each is assumed (a “14 idli” plate)' }], note: 'Plain mini idli without sambar: log as idli, about 4 mini idli to one.',
  }),
  plate('Rasam vada', T, ['rasam vada', 'rasam vadai', 'rasa vadai', 'rasa vada', 'रसम वड़ा', 'ரச வடை', 'રસમ વડા'], {
    parts: [['@masala-vada', 75], ['@tomato-rasam', 180]], label: '1 bowl (3 vada in rasam)', src: [{ cite: 'Subbus Kitchen, Rasa vadai', url: 'https://www.subbuskitchen.com/rasa-vadavadai/' }, { cite: 'Raks Kitchen, Rasam vadai', url: 'https://rakskitchen.net/rasam-vadai-recipe-rasam-vadai-preparation/' }], refined: false, note: 'Chana dal vada at 25 g each soaked in the app’s own rasam.',
  }),
  plate('Onion dosa', T, ['onion dosa', 'vengaya dosai', 'ulli dosa', 'pyaz dosa', 'onion dosai', 'प्याज़ डोसा', 'ડુંગળી ઢોસા', 'வெங்காய தோசை'], {
    parts: [['@plain-dosa', 95], ['onion', 35], ['green_chilli', 3], ['coriander_leaves', 1], ['oil_in_dough_sunflower', 4]], unit: 'dosa', loss: 5, how: 'The onion loses a little on the pan (assumed 5%).', src: [{ cite: 'The app’s own dosa with onion and a teaspoon of oil (assumed amounts)' }],
  }),
  pair('Onion rava dosa', T, ['onion rava dosa', 'onion rava dosai', 'onion rawa dosa', 'onion sooji dosa', 'rava onion dosa', 'प्याज़ रवा डोसा', 'வெங்காய ரவா தோசை'], {
    main: 'semolina', a: ['https://www.saffrontrail.com/crispy-onion-rava-dosa/', { semolina: 167, maida: 62.5, rice_flour: 79, yogurt: 80, onion: 220, coriander_leaves: 2, salt: 6, baking_soda: 2.3, fat: 38.5, mustard_seed: 2, cumin: 2.1, green_chilli: 12 }], b: ['https://cookilicious.com/onion-rava-dosa/', { semolina: 167, rice_flour: 158, maida: 62.5, yogurt: 122.5, coriander_leaves: 5, fat: 34, mustard_seed: 4, cumin: 4.2, green_chilli: 16, ginger: 6, onion: 80, salt: null }],
    fat: oil(1.7), moisture: 44, how: 'Assumed 44% water, as rava dosa.', refined: true, serve: [['dosa', 1 / 12, '1 dosa']], note: 'The cup of buttermilk is counted as 80 g yogurt; oil for the pan in the second recipe as in the first.',
  }),
  pair('Pulissery', K, ['pulissery', 'pulisseri', 'moru curry', 'moru kachiyathu', 'mambazha pulissery', 'mampazha pulissery', 'mango pulissery', 'പുളിശ്ശേരി', 'പുളിശേരി', 'moru curry', 'moru kachiyathu'], {
    a: ['https://www.subbuskitchen.com/pulissery/', { yogurt: 245, water: 240, salt: 8, coconut_fresh: 80, red_chilli_dried: 2, green_chilli: 8, rice: 11.56, fat: 13.6, mustard_seed: 2, fenugreek_seed: 0.93 }], fat: oil(2, 'coconut_oil'), loss: 8, how: 'Warmed, not boiled: about 8% cooks off (assumed).', serve: bowl(),
  }),
  pair('Kaalan', K, ['kaalan', 'kalan', 'kurukku kalan', 'kurukku kaalan', 'nendra kaya kalan', 'കാളൻ', 'കുറുക്ക് കാളൻ'], {
    main: 'yogurt', a: ['https://mayuris-jikoni.com/2018/08/13/kalan-recipe/', { raw_banana: 360, water: 240, yogurt: 490, turmeric: 1.5, chilli_powder: 0.9, black_pepper: 2.3, salt: 7.5, coconut_fresh: 40, cumin: 1.05, green_chilli: 6, fat: 4.5, red_chilli_dried: 1.5, fenugreek_seed: 1.85, mustard_seed: 2 }], b: ['https://www.vegrecipesofindia.com/kalan-recipe/', { turmeric: 0.75, black_pepper: 1.44, salt: null, water: 220, coconut_fresh: 40, green_chilli: 10, cumin: 1.05, yogurt: 245, fat: 13.6, mustard_seed: 1, fenugreek_seed: 0.93, red_chilli_dried: 1.5, yam: 170 }],
    fat: oil(2, 'coconut_oil'), loss: 25, how: 'Cooked down thick: about a quarter goes (assumed).', serve: side(130),
  }),
  pair('Kosambari', K, ['kosambari', 'koshambari', 'moong dal salad', 'hesaru bele kosambari', 'kosumalli', 'kosmalli', 'moong dal kosambari', 'कोसंबरी', 'ಕೋಸಂಬರಿ', 'કોસંબરી'], {
    main: 'moong_raw', a: ['https://www.funfoodfrolic.com/kosambari-salad-recipe/', { cucumber: 208, moong_raw: 103.5, peanuts: 48.67, coconut_fresh: 26.67, green_chilli: 4, coriander_leaves: 2, pomegranate_seeds: 20, cumin: 2.1, black_pepper: 2.3, salt: null, lemon_juice: 15, fat: 27.25, mustard_seed: 2, water: 95 }], b: ['https://www.sizzlingtastebuds.com/moong-dal-kosambari/', { moong_raw: 207, coconut_fresh: 20, carrot: 61, coriander_leaves: 1, green_chilli: 8, lemon_juice: 15, salt: null, fat: 2.25, mustard_seed: 1, cucumber: 200, water: 190 }],
    fat: oil(2), loss: 0, cold: true, how: 'Nothing is cooked: the soaked dal has taken up about its own weight in water.', whole: true, serve: side(120), note: 'The soaked moong dal is eaten raw.',
  }),
  pair('Gongura pachadi', K, ['gongura pachadi', 'gongura chutney', 'gongura', 'gongura thokku', 'gongura pickle', 'pulicha keerai thokku', 'gongura pachhadi', 'గోంగూర పచ్చడి', 'ગોંગુરા', 'गोंगुरा'], {
    main: 'gongura', a: ['https://www.vegrecipesofindia.com/gongura-pachadi/', { gongura: 200, fat: 81.6, salt: null, mustard_seed: 3, fenugreek_seed: 1.8, red_chilli_dried: 7, garlic: 10, turmeric: 0.8 }], b: ['https://www.pavaniskitchen.com/gongura-pachadi-recipe/', { gongura: 110, green_chilli: 28, onion: 150, fat: 48, mustard_seed: 2, urad_raw: 2, garlic: 10, red_chilli_dried: 1.5, salt: null }],
    fat: oil(1.4, 'sesame_oil'), loss: 30, how: 'The leaves cook down: about 30% goes (assumed).', whole: true, serve: tbsp(18), note: 'Gongura is counted as USDA roselle; 6 loose cups are taken as 200 g and 2 packed cups as 110 g (assumed).',
  }),
  pair('Gongura pappu', K, ['gongura pappu', 'gongura dal', 'pulicha keerai paruppu', 'sorrel dal', 'గోంగూర పప్పు', 'गोंगुरा दाल'], {
    main: 'tuvar_dal', a: ['https://www.saffrontrail.com/gongura-pappu-dal-roselle-leaves/', { turmeric: 1.5, fat: 25.6, cumin: 2.1, mustard_seed: 1, green_chilli: 10, garlic: 24, ginger: 6, onion: 110, salt: null, tuvar_dal: 205, gongura: 100, water: 820 }], b: ['https://www.spiceupthecurry.com/gongura-pappu-andhra-dal-recipe/', { onion: 70, green_chilli: 10, turmeric: 0.75, water: 480, fat: 13.6, mustard_seed: 0.5, cumin: 1.05, red_chilli_dried: 1, garlic: 6, salt: null, tuvar_dal: 103, gongura: 60 }],
    fat: oil(1.8), loss: 13, how: 'About an eighth boils off (assumed).', whole: true, serve: bowl(200),
  }),
  pair('Gutti vankaya', Y, ['gutti vankaya', 'gutti vankaya curry', 'gutti vankaya koora', 'stuffed brinjal curry', 'andhra stuffed brinjal', 'vankaya curry', 'vankaya', 'vankaya koora', 'గుత్తి వంకాయ', 'गुत्ती वंकाया'], {
    main: 'brinjal', a: ['https://myfoodstory.com/stuffed-brinjal-curry/', { peanuts: 36.5, red_chilli_dried: 16, garlic: 36, cumin: 3.15, coriander_powder: 5, sesame: 4.5, tamarind: 17, jaggery: 27, salt: 10, coconut_dry: 31, water: 360, fat: 54.5, mustard_seed: 2, brinjal: 412.2, onion: 150, besan: 40 }], b: ['https://www.vegrecipesofindia.com/gutti-vankaya-kura-recipe/', { brinjal: 250, salt: null, onion: 150, ginger: 3.75, garlic: 3.75, mustard_seed: 2, urad_raw: 2.15, cumin: 2.1, fat: 27.2, water: 220.01, coriander_leaves: 2.5, tamarind: 3.75, peanuts: 36.5, coconut_dry: 11.6, coriander_powder: 5, fenugreek_seed: 0.93, red_chilli_dried: 3.5, turmeric: 1.5 }],
    fat: oil(1.7), loss: 24, how: 'About a quarter cooks off (assumed).', whole: true, serve: bowl(180), note: 'Roasted chana dal is counted as besan.',
  }),
  pair('Bendakaya pulusu', Y, ['bendakaya pulusu', 'bendakaya', 'bendakaya curry', 'okra tamarind curry', 'vendakkai puli kuzhambu', 'bhindi pulusu', 'బెండకాయ పులుసు'], {
    main: 'okra', a: ['https://www.vegrecipesofindia.com/bendakaya-pulusu-recipe/', { tamarind: 7.5, water: 480, fat: 20.4, mustard_seed: 1, fenugreek_seed: 0.18, onion: 50, tomato: 50, green_chilli: 6, turmeric: 0.75, chilli_powder: 1.8, coriander_powder: 1.8, jaggery: 2.3, coriander_leaves: 2, salt: null, okra: 250 }], b: ['https://maayeka.com/2016/07/bendakaya-pulusu.html', { tomato: 100, tamarind: 7.5, coriander_leaves: 3, jaggery: 13, chilli_powder: 0.9, green_chilli: 8, turmeric: 1.5, fat: 40.8, red_chilli_dried: 2, mustard_seed: 1, fenugreek_seed: 0.93, salt: null, okra: 225, water: 400, onion: 60 }],
    fat: oil(1.8), loss: 22, how: 'About 22% boils off (assumed).', whole: true, serve: bowl(),
  }),
  pair('Dondakaya fry', K, ['dondakaya fry', 'dondakaya', 'dondakaya vepudu', 'kovakkai fry', 'kovakkai poriyal', 'kovakkai curry', 'tendli fry', 'ivy gourd fry', 'tindora fry', 'thondekayi palya', 'దొండకాయ వేపుడు', 'கோவக்காய் பொரியல்'], {
    main: 'ivy_gourd', a: ['https://www.mrishtanna.com/ivy-gourd-fry-tindora-fry/', { onion: 110, mustard_seed: 2, chilli_powder: 0.9, turmeric: 0.75, salt: 6, fat: 40.8, lemon_juice: 10, ivy_gourd: 500 }], b: ['https://www.subbuskitchen.com/kovakkai-curry/', { onion: 110, salt: null, turmeric: 1.5, fat: 27.2, mustard_seed: 2, urad_raw: 4.3, ivy_gourd: 500 }],
    fat: oil(1.8), loss: 35, how: 'Fried until the edges brown: over a third goes (assumed).', whole: true, serve: side(100),
  }),
  pair('Ambur biryani', B, ['ambur biryani', 'ambur chicken biryani', 'aambur biryani', 'arcot biryani', 'ambur biriyani', 'आंबूर बिरयानी', 'ஆம்பூர் பிரியாணி'], {
    a: ['https://www.whiskaffair.com/ambur-chicken-biryani-recipe/', { rice: 370, fat: 68, cinnamon: 1, cloves: 0.35, cardamom: 0.5, onion: 160, ginger: 15, garlic: 15, chilli_powder: 5.3, tomato: 180, yogurt: 61.25, lemon_juice: 5, coriander_leaves: 2, mint: 1.6, chicken: 300, salt: 12, water: 720, red_chilli_dried: 8 }], fat: oil(1.6), moisture: 62, how: DUM, refined: true, serve: [['plate', { g: 300 }, '1 plate', 'Assumed']], note: 'A pound of chicken on the bone is counted as 300 g of meat.',
  }),
  pair('Thalassery biryani', B, ['thalassery biryani', 'thalassery chicken biryani', 'malabar biryani', 'malabar chicken biryani', 'kerala biryani', 'kozhikode biryani', 'calicut biryani', 'തലശ്ശേരി ബിരിയാണി', 'थलास्सेरी बिरयानी'], {
    main: 'rice', a: ['https://www.recipesaresimple.com/recipe/malabar-dum-biryani/', { chicken: 1200, onion: 770, garlic: 120, ginger: 80, green_chilli: 50, tomato: 500, coriander_leaves: 4.4, mint: 4.94, fat: 222, coriander_powder: 16.2, chilli_powder: 7.2, turmeric: 3, salt: null, yogurt: 168.44, lemon_juice: 20, milk: 122, fennel_seed: 4, black_pepper: 2.3, cardamom: 2, rice: 1000, water: 4000, cinnamon: 6, cloves: 0.55, cashews: 68.5, raisins: 36.25 }], b: ['https://www.archanaskitchen.com/recipe/malabar-mutton-biryani-recipe', { rice: 370, goat: 230, green_chilli: 24, ginger: 7.5, garlic: 7.5, coriander_leaves: 4, mint: 6.25, yogurt: 61.25, tomato: 300, onion: 330, cumin: 2.1, cashews: 8, raisins: 7.5, cardamom: 0.8, fat: 25.6, coriander_powder: 5, milk: 101.67, water: 960, cinnamon: 2, cloves: 0.2, fennel_seed: 2, black_pepper: 0.15, salt: null }],
    fat: oil(1.6, 'ghee'), moisture: 62, how: DUM, refined: true, serve: [['plate', { g: 300 }, '1 plate', 'Assumed']], note: 'Two kilos of chicken on the bone counts as 1.2 kg of meat; the second recipe uses mutton. The vanaspati and coconut oil are counted as ghee.',
  }),
  pair('Dindigul biryani', B, ['dindigul biryani', 'thalappakatti biryani', 'dindigul thalappakatti biryani', 'dindigul mutton biryani', 'dindigul biriyani', 'திண்டுக்கல் பிரியாணி'], {
    a: ['https://myfoodstory.com/dindigul-style-mutton-biryani/', { goat: 346, turmeric: 3, salt: null, cloves: 0.7, cardamom: 1.4, cinnamon: 2, water: 739.99, coriander_powder: 10, cumin: 3, fennel_seed: 2.9, black_pepper: 1.15, cashews: 34.25, onion: 115, green_chilli: 20, ginger: 8, garlic: 45, fat: 92, chilli_powder: 5.3, mint: 6.25, coriander_leaves: 4, lemon_juice: 30, rice: 370, yogurt: 122 }], fat: oil(1.5, 'ghee'), moisture: 60, how: 'Assumed 60% water, as mutton biryani.', refined: true, serve: [['plate', { g: 300 }, '1 plate', 'Assumed']], note: '450 g of mutton on the bone is counted as 346 g of meat.',
  }),
  pair('Mutton chukka', Y, ['mutton chukka', 'mutton sukka', 'mutton chukka varuval', 'mutton varuval', 'mutton fry', 'mutton dry', 'mutton pepper fry', 'pepper mutton fry', 'madurai mutton chukka', 'मटन सुक्का', 'மட்டன் சுக்கா', 'મટન સુક્કા'], {
    main: 'goat', a: ['https://www.awesomecuisine.com/recipes/16458/mutton-sukka/', { goat: 385, onion: 150, tomato: 50, ginger: 50, garlic: 25, chilli_powder: 5.3, turmeric: 0.75, coriander_powder: 0.9, fat: 64.62, cloves: 0.2, cardamom: 0.2, cinnamon: 4, salt: null }], b: ['https://myfoodstory.com/pepper-mutton-fry/', { black_pepper: 6.9, fennel_seed: 2, cumin: 2.1, coriander_powder: 3.6, cinnamon: 0.5, cloves: 0.1, fat: 27.2, onion: 220, garlic: 22.5, goat: 385, ginger: 7.5, turmeric: 0.75, salt: null, water: 79.99, green_chilli: 8, coriander_leaves: 2 }],
    fat: oil(1.6), loss: 38, how: 'Cooked until dry: over a third goes (assumed).', serve: side(130), note: 'Half a kilo of mutton on the bone is counted as 385 g of meat in both.',
  }),
  pair('Kerala beef fry', Y, ['kerala beef fry', 'beef fry', 'beef ularthiyathu', 'beef roast kerala', 'beef olathiyathu', 'beef chilli fry', 'nadan beef fry', 'ബീഫ് ഉലർത്തിയത്', 'ബീഫ് ഫ്രൈ'], {
    main: 'beef', a: ['https://www.paintthekitchenred.com/wprm_print/kerala-beef-fry-ularthiyathu', { beef: 907, chilli_powder: 5.3, coriander_powder: 3.6, fennel_seed: 2.5, black_pepper: 3.5, salt: 10.5, garlic: 14, ginger: 10, onion: 280, water: 120, coconut_fresh: 40, turmeric: 0.8, green_chilli: 8, fat: 54.5 }], b: ['https://www.ruchikrandhap.com/beef-fry-when-hubby-cooks/', { chilli_powder: 4.5, coriander_powder: 0.9, cumin: 1.05, turmeric: 0.75, black_pepper: 0.57, fat: 24.85, garlic: 27, ginger: 3, coriander_leaves: 8, onion: 275, tomato: 100, salt: null, beef: 1000 }],
    fat: oil(1.6, 'coconut_oil'), loss: 40, how: 'Cooked until dry and dark: about 40% goes (assumed).', serve: side(130),
  }),
  pair('Beef curry', Y, ['beef curry', 'kerala beef curry', 'nadan beef curry', 'beef gravy', 'beef kulambu', 'beef masala curry', 'ബീഫ് കറി'], {
    a: ['https://yummyindiankitchen.com/beef-curry-recipe-beef-gravy/', { fat: 27.2, onion: 220, ginger: 1.25, garlic: 1.25, green_chilli: 8, tomato: 100, chilli_powder: 1.8, turmeric: 0.75, water: 240, potato: 160, coriander_leaves: 0.6, methi_leaves: 1.25, salt: null, beef: 250 }], fat: oil(1.7), loss: 24, how: 'About a quarter cooks off (assumed).', serve: bowl(),
  }),
  pair('Meen pollichathu', Y, ['meen pollichathu', 'karimeen pollichathu', 'karimeen', 'meen pollichadhu', 'karimeen fry', 'fish pollichathu', 'fish in banana leaf kerala', 'മീൻ പൊള്ളിച്ചത്', 'കരിമീൻ പൊള്ളിച്ചത്'], {
    main: 'fish_white', a: ['https://www.awesomecuisine.com/recipes/3903/meen-pollichathu/', { fish_white: 1000, black_pepper: 3.45, turmeric: 3, coriander_powder: 3.6, chilli_powder: 0.9, fat: 40.8, onion: 160, garlic: 30, green_chilli: 12, mustard_seed: 2, coconut_milk: 240, salt: null }], b: ['https://happietrio.com/meen-pollichadhu-karimeen-pollichathu/', { red_chilli_dried: 3.08, cumin: 1.05, black_pepper: 1.15, turmeric: 1.5, salt: null, water: 30, fat: 45, onion: 180, ginger: 2.5, garlic: 2.5, tomato: 200, coconut_milk: 180, coriander_leaves: 1, fish_white: 330 }],
    fat: oil(1.7, 'coconut_oil'), loss: 24, how: 'About a quarter goes in the pan and the leaf (assumed).', serve: [['fish', { g: 220 }, '1 fish with masala', 'Assumed']],
    note: 'Two whole fish are counted as 330 g of flesh and 15 small onions as 180 g (assumed).',
  }),
  pair('Nethili fry', Y, ['nethili fry', 'nethili varuval', 'netholi fry', 'anchovy fry', 'natholi fry', 'mandeli fry', 'kozhuva fry', 'நெத்திலி வறுவல்', 'നെത്തോലി ഫ്രൈ'], {
    main: 'anchovy', a: ['https://www.sharmispassions.com/nethili-varuval-recipe/', { ginger: 5, garlic: 5, black_pepper: 0.57, turmeric: 0.75, chilli_powder: 2.7, rice_flour: 29.7, cornstarch: 12, salt: null, anchovy: 400 }], b: ['https://www.pepperdelight.com/anchovy-fry/', { ginger: 7.5, garlic: 13.5, chilli_powder: 5.3, turmeric: 3, black_pepper: 2.3, fennel_seed: 0.4, rice_flour: 6.6, onion: 55, green_chilli: 6, spring_onion: 10.5, salt: null, anchovy: 250, lemon_juice: 15 }],
    fat: friedRange(12, 17, 23), moisture: 46, how: 'Assumed 46% water: small fish fried crisp.', serve: side(80), note: 'Total fat assumed between pan-fried and deep-fried small fish.',
  }),
  pair('Natu kodi pulusu', Y, ['natu kodi pulusu', 'natu kodi', 'nattu kozhi kuzhambu', 'nattu kozhi curry', 'naatu kozhi', 'country chicken curry', 'desi chicken curry', 'gavti chicken', 'నాటు కోడి పులుసు', 'நாட்டு கோழி குழம்பு'], {
    main: 'chicken', a: ['https://happietrio.com/country-chicken-gravy-naatu-kozhi/', { chicken: 300, fat: 13.6, cinnamon: 1, fennel_seed: 4, cardamom: 0.4, onion: 400, ginger: 15, garlic: 15, tomato: 200, coriander_powder: 10, chilli_powder: 3.6, turmeric: 3, coconut_fresh: 40, black_pepper: 1.15, cumin: 1.05, salt: null, water: 350 }], b: ['https://www.cubesnjuliennes.com/country-chicken-curry-desi-chicken-curry/', { chicken: 540, onion: 220, garlic: 24, ginger: 9, green_chilli: 10, mustard_seed: 1, fenugreek_seed: 0.93, tomato: 150, turmeric: 1.5, coriander_powder: 2.7, chilli_powder: 1.8, fat: 68, cloves: 0.6, cardamom: 1.4, cinnamon: 1.5, black_pepper: 3.45, salt: null, water: 400 }],
    fat: oil(1.7, 'groundnut_oil'), loss: 25, how: 'About a quarter cooks off (assumed).', serve: bowl(), note: 'Country chicken is counted as ordinary chicken, 60% of the weight on the bone. Fifteen shallots are counted as 180 g.',
  }),
  pair('Chepala pulusu', Y, ['chepala pulusu', 'chepa pulusu', 'andhra fish curry', 'nellore chepala pulusu', 'meen kuzhambu', 'meen kulambu', 'chettinad fish curry', 'chepala kura', 'చేపల పులుసు', 'மீன் குழம்பு'], {
    main: 'fish_white', a: ['https://www.cookingandme.com/andhra-fish-curry-recipe/', { fat: 63.5, cumin: 1.05, fennel_seed: 1, black_pepper: 1.15, fenugreek_seed: 0.93, onion: 160, garlic: 44.5, tomato: 90, fish_white: 250, mustard_seed: 1, green_chilli: 8, chilli_powder: 1.8, coriander_powder: 3.6, turmeric: 0.75, salt: null, tamarind: 15, water: 300 }], b: ['https://www.sharmispassions.com/chettinad-fish-curry-meen-kuzhambu/', { turmeric: 0.75, coriander_leaves: 0.3, coconut_fresh: 20, fennel_seed: 2, chilli_powder: 1.8, coriander_powder: 3.6, fat: 31.7, tomato: 200, onion: 260, fenugreek_seed: 3.7, mustard_seed: 1, garlic: 15, salt: null, fish_white: 450, tamarind: 25, water: 480 }],
    fat: oil(1.6, 'sesame_oil'), loss: 22, how: 'About 22% cooks off (assumed).', serve: bowl(), note: 'Nine pieces of fish are counted as 450 g and 16 small onions as 160 g (assumed).',
  }),
  pair('Fish curry', Y, ['fish curry', 'machli curry', 'machhi curry', 'machli ka salan', 'fish masala', 'fish gravy', 'machi curry', 'rohu curry', 'मछली करी', 'मछली का सालन', 'માછલી કરી', 'ਮੱਛੀ ਕਰੀ', 'pomfret curry'], {
    main: 'fish_white', a: ['https://sinfullyspicy.com/fish-curry/', { fish_white: 500, turmeric: 3, salt: null, fenugreek_seed: 1.85, garlic: 9, green_chilli: 10, ginger: 12, fat: 54.5, onion: 120, cumin: 2.1, coriander_powder: 2.7, chilli_powder: 1.8, tomato: 180, water: 180 }], b: ['https://madhurasrecipe.com/non-veg-curry/fish-curry', { fish_white: 453.6, onion: 110, fat: 27.2, garlic: 11, coriander_powder: 1.8, chilli_powder: 5.3, tamarind: 7.5, turmeric: 3, ginger: 2.5, lemon_juice: 15, coconut_fresh: 80, water: 300, salt: null }],
    fat: oil(1.7, 'mustard_oil'), loss: 18, how: GRAVY, serve: bowl(), note: 'A general home fish curry: one North Indian recipe and one with coconut from Maharashtra.',
  }),
  pair('Royyala vepudu', Y, ['royyala vepudu', 'royyala', 'royyala iguru', 'royyala fry', 'andhra prawn fry', 'prawn fry', 'eral varuval', 'eral thokku', 'chettinad prawn', 'jhinga fry', 'prawns fry', 'రొయ్యల వేపుడు', 'இறால் வறுவல்'], {
    main: 'prawns', a: ['https://www.awesomecuisine.com/recipes/23241/andhra-prawn-fry/', { prawns: 250, onion: 55, green_chilli: 4, ginger: 2.5, garlic: 2.5, chilli_powder: 0.9, coriander_powder: 0.45, turmeric: 0.75, fat: 14, mustard_seed: 0.4, urad_raw: 0.4, salt: null }], b: ['https://www.archanaskitchen.com/recipe/chettinad-eral-thokku-recipe-prawn-masala', { prawns: 400, onion: 80, tomato: 200, green_chilli: 4, ginger: 3.75, garlic: 3.75, chilli_powder: 5.3, coriander_powder: 1.8, black_pepper: 2.3, turmeric: 1.5, lemon_juice: 5, fat: 20, salt: null }],
    fat: oil(2), loss: 30, how: 'Prawns shrink: about 30% goes (assumed).', serve: side(120), note: 'The first recipe’s single teaspoon of oil is raised to a tablespoon, as such a fry needs.',
  }),
  pair('Mutton kuzhambu', Y, ['mutton kuzhambu', 'mutton kulambu', 'mutton kolambu', 'kari kuzhambu', 'kari kulambu', 'aatu kari kuzhambu', 'chettinad mutton curry', 'chettinad mutton kuzhambu', 'மட்டன் குழம்பு'], {
    main: 'goat', a: ['https://www.whiskaffair.com/mutton-kulambu-recipe/', { cashews: 8.6, red_chilli_dried: 8.54, cumin: 2.1, fennel_seed: 2, cloves: 0.25, cinnamon: 1, chilli_powder: 3.6, garlic: 2.8, ginger: 2, onion: 240, coconut_fresh: 10, fat: 54.4, green_chilli: 14, tomato: 180, salt: null, turmeric: 1.5, goat: 385, water: 480 }], b: ['https://www.sharmispassions.com/mutton-kuzhambu-recipe/', { goat: 770, garlic: 15, onion: 40, tomato: 140, coriander_leaves: 1, water: 1000, fat: 13.6, cinnamon: 0.5, cloves: 0.1, coconut_fresh: 60, fennel_seed: 2, poppy_seed: 1.4, turmeric: 0.75, chilli_powder: 5.3, coriander_powder: 10, salt: null }],
    fat: oil(1.7, 'sesame_oil'), loss: 25, how: 'About a quarter boils off (assumed).', serve: bowl(), note: 'Mutton on the bone is counted at 77% meat.',
  }),
  pair('Kozhi varuval', Y, ['kozhi varuval', 'chicken varuval', 'chettinad kozhi varuval', 'nattu kozhi varuval', 'koli varuval', 'chicken roast tamil', 'chettinad chicken varuval', 'கோழி வறுவல்'], {
    a: ['https://www.archanaskitchen.com/recipe/chettinad-style-nattu-kozhi-varuval-recipe', { chicken: 300, onion: 160, tomato: 200, ginger: 7.5, garlic: 7.5, turmeric: 1.5, cumin: 2.1, fennel_seed: 2, coriander_powder: 5, chilli_powder: 10.6, black_pepper: 2.3, fat: 40.8, salt: null, water: 120 }], fat: oil(1.6), loss: 34, how: 'Cooked until dry: about a third goes (assumed).', serve: side(130), note: 'Half a kilo of chicken on the bone is counted as 300 g of meat.',
  }),
  pair('Allam pachadi', K, ['allam pachadi', 'ginger chutney', 'inji thokku', 'inji chutney', 'allam chutney', 'adrak ki chutney', 'అల్లం పచ్చడి', 'அல்லம்', 'இஞ்சி துவையல்', 'आदरक की चटनी'], {
    main: 'jaggery', a: ['https://www.cookingcarnival.com/allam-pachadi/', { ginger: 50, tamarind: 50, jaggery: 75, chana_dal: 12.5, red_chilli_dried: 2, cumin: 2.1, fenugreek_seed: 0.46, fat: 40.8, mustard_seed: 2, garlic: 9, salt: null, water: 60 }], b: ['https://maayeka.com/2018/01/ginger-chutney.html', { ginger: 135, red_chilli_dried: 7, urad_raw: 8.6, fenugreek_seed: 0.93, mustard_seed: 1, jaggery: 39, tamarind: 30, fat: 47.6, salt: null, besan: 8, water: 60 }],
    fat: oil(1.6), loss: 14, how: 'About 14% cooks off (assumed).', whole: true, serve: tbsp(18),
  }),
  pair('Pootharekulu', M, ['pootharekulu', 'putharekulu', 'paper sweet', 'bellam pootharekulu', 'atreyapuram pootharekulu', 'పూతరేకులు', 'पूतरेकुलु'], {
    a: ['https://foodiesonly.in/recipes/bellam-pootharekulu', { rice_flour: 60, jaggery: 200, cardamom: 2, cashews: 20, almonds: 20, pistachios: 20, ghee_in_dough: 34 }],
    fat: null, loss: 0, how: 'Nothing is cooked: the rice papers are dry.', serve: [['piece', { g: 44 }, '1 piece', 'Assumed']], refined: true, note: 'The recipe counts 8 rice papers without a weight: 7.5 g each is assumed.',
  }),
  pair('Kakinada kaja', M, ['kakinada kaja', 'tapeswaram kaja', 'madatha kaja', 'madatha khaja', 'kaja', 'kaja sweet', 'gottam kaja', 'కాకినాడ కాజా', 'తాపేశ్వరం కాజా', 'काकीनाडा काजा'], {
    main: 'maida', a: ['https://www.awesomecuisine.com/recipes/2325/kajas/', { maida: 250, besan: 11.6, yogurt: 7.66, sugar: 200, salt: 0.5 }], b: ['https://www.masalakorb.com/madatha-kaja-recipe-khaja-sweet/', { maida: 125, salt: 1.5, ghee_in_dough: 32, sugar: 110, cardamom: 0.5, lemon_juice: 5, cornstarch: 16 }],
    fat: friedRange(14, 19, 25), moisture: 16, how: 'Assumed 16% water, as balushahi.', refined: true, serve: [['kaja', { g: 30 }, '1 kaja', 'Assumed']], note: 'Part of the syrup stays in the pan: about 80% of the first recipe’s sugar and just over half of the second’s is counted.',
  }),
  pair('Jackfruit chips', 'South Indian tiffin', ['jackfruit chips', 'chakka chips', 'chakka upperi', 'chakka varuthathu', 'kathal chips', 'phanas chips', 'ചക്ക വറുത്തത്', 'कटहल चिप्स', 'ફણસ ની વેફર'], {
    a: ['https://happietrio.com/raw-jackfruit-chips-recipe-chakka/', { jackfruit: 400, salt: 1.5, turmeric: 1 }], fat: friedRange(30, 36, 41), moisture: 3, how: 'Assumed 3% water, as other fried chips.', whole: false, serve: [['handful', { g: 28 }, '1 handful (28 g)', 'Assumed']], cook: 'fried',
    note: 'Lower confidence: 20 pods of raw jackfruit are taken as 400 g, USDA only has ripe jackfruit, and the fat is assumed from banana chips.',
  }),
  pair('Seedai', T, ['seedai', 'uppu seedai', 'cheedai', 'seedai snack', 'coconut seedai', 'thengai seedai', 'சீடை', 'உப்பு சீடை', 'चीड़ै'], {
    main: 'rice_flour', a: ['https://www.sharmispassions.com/uppu-seedai-recipe/', { coconut_fresh: 5, butter_unsalted: 28, sesame: 5, rice_flour: 158, salt: null, chickpeas_raw: 8 }], b: ['https://www.vidhyashomecooking.com/savory-seedai-uppu-seedai/', { rice_flour: 158, urad_raw: 7.5, cumin: 4.2, sesame: 3, salt: null, butter_unsalted: 28, chickpeas_raw: 16 }],
    fat: friedRange(20, 26, 32), moisture: 4, how: 'Assumed 4% water, as murukku.', refined: true, serve: [['handful', { g: 28 }, '1 handful (about 9)', 'Assumed']], note: 'Fat as murukku: butter in the dough and frying oil.',
  }),
  pair('Achappam', T, ['achappam', 'rose cookies', 'achu murukku', 'rosette cookies', 'rose de coque', 'gulabi puvvulu', 'kuih rose indian', 'അച്ചപ്പം', 'அச்சு முறுக்கு', 'రోజ్ కుకీస్'], {
    main: 'maida', a: ['https://www.vegrecipesofindia.com/rose-cookies-achappam/', { maida: 60, rice_flour: 30, sugar: 37.8, coconut_milk: 120, oil_in_dough_sunflower: 4.5, salt: 0.4, cardamom: 0.5, sesame: 1.5, cumin: 1.05, baking_powder: 0.8 }], b: ['https://www.sharmispassions.com/achu-murukku-recipe/', { maida: 125, rice_flour: 39.5, sugar: 30, coconut_milk: 200, sesame: 3, salt: null }],
    fat: friedRange(22, 28, 35), moisture: 4, how: 'Assumed 4% water: thin and crisp.', refined: true, serve: [['cookie', { g: 12 }, '1 achappam', 'Assumed']], note: 'Total fat assumed: thin batter shells hold more oil than murukku.',
  }),
  pair('Kuzhalappam', T, ['kuzhalappam', 'kuzhal appam', 'kerala kuzhalappam', 'കുഴലപ്പം'], {
    a: ['https://www.awesomecuisine.com/recipes/3932/kuzhalappam/', { coconut_fresh: 160, rice_flour: 500, cumin: 1.05, onion: 30, garlic: 9, sesame: 9, salt: null }], fat: friedRange(18, 24, 30), moisture: 5, how: 'Assumed 5% water, as murukku.', refined: true, serve: [['piece', { g: 14 }, '1 kuzhalappam', 'Assumed']], note: 'Total fat assumed from murukku.',
  }),
  pair('Sukku kaapi', D, ['sukku kaapi', 'chukku kaapi', 'chukku kappi', 'sukku coffee', 'karupatti coffee', 'karupatti kaapi', 'dry ginger coffee', 'jaggery coffee', 'சுக்கு காபி', 'ചുക്ക് കാപ്പി'], {
    main: 'water', a: ['https://www.archanaskitchen.com/recipe/karupatti-coffee-recipe', { jaggery: 13, water: 240, dry_ginger: 1, coriander_leaves: 1, cumin: 2.1, black_pepper: 2.3, fennel_seed: 2 }], b: ['https://www.jeyashriskitchen.com/karupatti-coffee-recipe/', { jaggery: 26, coffee_instant: 2, water: 480, dry_ginger: 2 }],
    fat: null, loss: 12, how: 'About an eighth boils off (assumed).', serve: [['cup', { g: 200 }, '1 cup', 'Assumed']], note: 'No milk. Palm jaggery is counted as jaggery.',
  }),
  pair('Ennegayi', Y, ['ennegayi', 'yennegai', 'badanekai yennegai', 'badanekayi ennegai', 'ennegai', 'karnataka stuffed brinjal', 'ಎಣ್ಣೆಗಾಯಿ', 'ಬದನೆಕಾಯಿ ಎಣ್ಣೆಗಾಯಿ'], {
    main: 'brinjal', a: ['https://hebbarskitchen.com/ennegayi-recipe-badanekai-yennegai/', { peanuts: 36.5, sesame: 6, fat: 49.8, chana_dal: 8.4, coriander_powder: 5, cumin: 2.1, fenugreek_seed: 0.93, red_chilli_dried: 10, coconut_dry: 46.5, jaggery: 13, turmeric: 0.75, salt: 6, water: 240, brinjal: 458, mustard_seed: 2, tamarind: 12 }], b: ['https://www.cookclickndevour.com/ennegayi-recipe-how-to-make/', { brinjal: 618.3, onion: 110, tamarind: 15, jaggery: 2.3, mustard_seed: 2, fat: 36.2, coconut_dry: 46.5, peanuts: 27, urad_raw: 8.6, coriander_powder: 3.6, chana_dal: 8.4, sesame: 6, cumin: 2.1, red_chilli_dried: 7, fenugreek_seed: 1.85, salt: null, water: 240 }],
    fat: oil(1.7, 'groundnut_oil'), loss: 25, how: 'About a quarter cooks off (assumed).', whole: true, serve: bowl(180),
  }),
  pair('Kori gassi', Y, ['kori gassi', 'koli gassi', 'mangalorean chicken curry', 'mangalore chicken curry', 'kundapura chicken', 'kundapur chicken', 'kundapura koli saaru', 'koli saaru', 'bunts chicken curry', 'ಕೋರಿ ಗಸ್ಸಿ', 'ಕೋಳಿ ಸಾರು'], {
    main: 'onion', a: ['https://www.recipesaresimple.com/recipe/kori-gassi/', { chicken: 540, fat: 50, onion: 330, turmeric: 0.75, tomato: 200, salt: null, tamarind: 15, coconut_milk: 150, coconut_fresh: 60, mustard_seed: 1, coriander_powder: 15, fennel_seed: 2, cumin: 1.05, black_pepper: 0.57, fenugreek_seed: 0.46, red_chilli_dried: 12.5, garlic: 34, water: 300 }], b: ['https://www.cookwithkushi.com/kori-rotti-recipe/', { fat: 40.8, onion: 330, garlic: 21, tamarind: 7.5, black_pepper: 6.9, coriander_powder: 10, cumin: 2.1, methi_leaves: 0.08, red_chilli_dried: 10, coconut_fresh: 180, chicken_thigh: 400, green_chilli: 12, salt: null, water: 480 }],
    fat: oil(1.6, 'coconut_oil'), loss: 20, how: 'About a fifth cooks off (assumed).', serve: bowl(), note: 'The first recipe’s 900 g of chicken on the bone is counted as 540 g of meat.',
  }),
  plate('Kori rotti', Y, ['kori rotti', 'kori roti', 'kori rotti chicken', 'mangalorean kori rotti', 'ಕೋರಿ ರೊಟ್ಟಿ'], {
    parts: [['rice_flour', 55], ['@kori-gassi', 260]], src: [{ cite: 'Cook with Kushi, Kori rotti: the curry poured over dry rice wafers', url: 'https://www.cookwithkushi.com/kori-rotti-recipe/' }], note: 'The crisp rice wafers are counted as rice flour, 55 g a plate (assumed).',
  }),
  pair('Pandi curry', Y, ['pandi curry', 'coorg pork curry', 'coorgi pork', 'kodava pork curry', 'pork curry', 'pork pandi curry', 'ಪಂದಿ ಕರಿ', 'पंडी करी'], {
    main: 'pork_shoulder', a: ['https://headbangerskitchen.com/pork-pandi-curry/', { pork_shoulder: 1000, salt: 6, turmeric: 1.5, chilli_powder: 1.8, onion: 110, coriander_powder: 20, black_pepper: 2.3, vinegar: 15, coriander_leaves: 25, ginger: 15, garlic: 20, green_chilli: 16, water: 240 }],
    b: ['https://www.ruchikrandhap.com/?p=372', { pork_shoulder: 1000, garlic: 30, ginger: 6, green_chilli: 14, onion: 150, chilli_powder: 1.8, turmeric: 0.8, water: 240, coriander_powder: 10, black_pepper: 0.6, cumin: 4.5, mustard_seed: 2, vinegar: 10, salt: null, fat: 10 }],
    fat: oil(2), loss: 30, how: 'Cooked down in its own fat: about 30% goes (assumed).', serve: bowl(180), note: 'Counted as pork shoulder; belly with skin has twice the fat.',
  }),
  pair('Kayi kadubu', M, ['kadubu', 'kayi kadubu', 'karigadubu', 'sihi kadubu', 'genasale', 'kadabu', 'ಕಡುಬು', 'ಕಾಯಿ ಕಡುಬು'], {
    a: ['https://smithakalluraya.com/eeradde-genasale-kayi-kadubu-patholi-recipe/', { coconut_fresh: 180, salt: 1.5, jaggery: 150, cardamom: 1, rice_flour: 370 }], fat: null, moisture: 42, how: 'Assumed 42% water, as steamed modak.', refined: true, serve: [['piece', 1 / 15, '1 kadubu']], note: 'Two cups of rice ground to a dough are counted as rice flour.',
  }),
  pair('Kotte kadubu', T, ['kotte kadubu', 'kotte kadubo', 'khotto', 'moode idli', 'moode', 'hittu', 'jackfruit leaf idli', 'ಕೊಟ್ಟೆ ಕಡುಬು'], {
    a: ['https://www.vegrecipesofindia.com/kotte-kadubu-recipe/', { urad_raw: 200, salt: 6, parboiled_rice: 330 }], fat: null, moisture: 57, how: 'Assumed 57% water, as idli.', refined: true, serve: [['piece', { g: 90 }, '1 kadubu', 'Assumed']],
  }),
  pair('Kozhukattai', M, ['kozhukattai', 'kolukattai', 'sweet kozhukattai', 'poorana kozhukattai', 'thengai poorana kozhukattai', 'pidi kozhukattai', 'കൊഴുക്കട്ട', 'கொழுக்கட்டை', 'కుడుములు', 'kozhukkatta', 'kozhukkattai'], {
    main: 'rice_flour', a: ['https://www.vegrecipesofindia.com/kozhukattai-recipe/', { coconut_fresh: 120, jaggery: 150, cardamom: 1, salt: 1.5, rice_flour: 125, oil_in_base: 3 }], b: ['https://www.subbuskitchen.com/pidi-kozhukattai/', { rice_flour: 158, jaggery: 200, coconut_fresh: 5, cardamom: 0.5, ghee_in_dough: 4 }],
    fat: null, moisture: 45, how: 'Assumed 45% water, as steamed modak.', refined: true, serve: [['piece', { g: 38 }, '1 kozhukattai', 'Assumed']],
  }),
  pair('Ammini kozhukattai', T, ['ammini kozhukattai', 'mani kozhukattai', 'seasoned kozhukattai', 'kara kozhukattai', 'அம்மிணி கொழுக்கட்டை'], {
    a: ['https://zestysouthindiankitchen.com/ammini-kozhukattai/', { rice_flour: 158, salt: null, fat: 18.1, mustard_seed: 1, urad_raw: 8.6, coconut_fresh: 20 }], fat: oil(1.7, 'coconut_oil'), moisture: 54, how: 'Assumed 54% water: steamed rice-flour balls.', refined: true, serve: side(110),
  }),
  pair('Sajjappa', M, ['sajjappa', 'sajjige appa', 'suji appa', 'sojjappalu', 'sajjappam', 'halwa puri karnataka', 'ಸಜ್ಜಪ್ಪ'], {
    main: 'semolina', a: ['https://smithakalluraya.com/sajjappa-recipe-sojjapalu/', { maida: 62.5, semolina: 193.09, ghee_in_dough: 12.8, salt: 3, coconut_fresh: 80, coconut_dry: 93, jaggery: 225, poppy_seed: 22, cardamom: 2 }], b: ['https://www.archanaskitchen.com/recipe/sajjappa-recipe-stuffed-sweetened-coconut-pastry', { maida: 62.5, semolina: 198.31, ghee_in_dough: 12.8, salt: 3, coconut_fresh: 80, coconut_dry: 93, jaggery: 150, poppy_seed: 17.6, cardamom: 2 }],
    fat: friedRange(17, 21, 27), moisture: 22, how: 'Assumed 22% water: a fried, filled puri.', refined: true, serve: [['piece', 1 / 15, '1 sajjappa']],
  }),
  pair('Belgaum kunda', M, ['belgaum kunda', 'kunda', 'belagavi kunda', 'kunda sweet', 'बेळगाव कुंदा', 'कुंदा', 'ಬೆಳಗಾವಿ ಕುಂದಾ'], {
    main: 'milk', a: ['https://www.archanaskitchen.com/recipe/belagavi-style-kunda-recipe-terati-pal-kalakand', { milk: 2033.33, yogurt: 245, sugar: 200, cardamom: 2, cashews: 16, ghee_in_dough: 40 }], b: ['https://www.flavourstreat.com/belgaum-kunda/', { milk: 976, yogurt: 245, sugar: 200, cardamom: 0.5, almonds: 3, cashews: 3 }],
    fat: null, moisture: 26, how: 'Assumed 26% water: milk cooked to moist grains, as kalakand.', serve: [['serving', { g: 60 }, '1 serving', 'Assumed']],
  }),
  pair('Irani chai', D, ['irani chai', 'irani tea', 'hyderabadi irani chai', 'dum chai', 'irani dum chai', 'ईरानी चाय', 'ઇરાની ચા', 'ఇరానీ చాయ్'], {
    main: 'milk', a: ['https://www.whiskaffair.com/irani-chai-recipe/', { water: 480, sugar: 17, cardamom: 0.4, cinnamon: 1, milk: 488, khoya_from_milk: 25 }], b: ['https://www.vegrecipesofindia.com/irani-chai/', { water: 480, cardamom: 0.9, cloves: 0.3, cinnamon: 0.75, milk: 488, sugar: 50.4 }],
    fat: null, loss: 32, how: 'Milk and tea simmered long: about a third goes (assumed).', serve: [['cup', { g: 120 }, '1 cup', 'Assumed']],
  }),
  pair('Osmania biscuit', M, ['osmania biscuit', 'osmania biscuits', 'osmania', 'hyderabadi biscuit', 'irani biscuit', 'tea biscuit osmania', 'ఉస్మానియా బిస్కెట్', 'उस्मानिया बिस्कुट'], {
    main: 'maida', a: ['https://www.archanaskitchen.com/recipe/osmania-biscuits-recipe', { maida: 260, milk_powder: 24, salt: 6, sugar: 100, baking_powder: 9, butter_unsalted: 200 }], b: ['https://www.cookwithkushi.com/tea-biscuits-how-to-make-bakery-style-osmania-biscuits/', { sugar: 90, milk: 60, maida: 187.5, milk_powder: 8, cornstarch: 8, cardamom: 0.5, baking_powder: 1.15, salt: 3, butter_unsalted: 114 }],
    fat: null, moisture: 4, how: 'Assumed 4% water, as a baked biscuit.', refined: true, serve: [['biscuit', { g: 14 }, '1 biscuit', 'Assumed']],
  }),
  pair('Sarva pindi', T, ['sarva pindi', 'ginnappa', 'tapala chekka', 'sarvapindi', 'telangana rice roti', 'సర్వ పిండి', 'सर्व पिंडी'], {
    a: ['https://aahaaramonline.com/sarva-pindi-a-crisp-rice-roti-from-telangana/', { rice_flour: 158, chickpeas_raw: 12.5, peanuts: 9, sesame: 3, green_chilli: 3.1, coriander_leaves: 2, chilli_powder: 1.8, turmeric: 0.8, salt: null, fat: 18 }],
    fat: oil(1.7), moisture: 33, how: 'Assumed 33% water, as akki roti cooked crisp.', refined: true, serve: [['pindi', 1 / 3, '1 sarva pindi (5 inch)']], note: 'The recipe leaves the oil open: 6 g for each is assumed.',
  }),
  pair('Pachi pulusu', K, ['pachi pulusu', 'raw rasam', 'pacchi pulusu', 'uncooked rasam', 'పచ్చి పులుసు'], {
    main: 'water', a: ['https://hebbarskitchen.com/pachi-pulusu-recipe-raw-tamarind-rasam/', { water: 720, onion: 110, coriander_leaves: 2, jaggery: 4.6, salt: null, fat: 13.5, cumin: 2.1, red_chilli_dried: 1, tamarind: 20 }], b: ['https://www.masalakorb.com/pachi-pulusu-andhra-style-raw-tamarind-rasam/', { red_chilli_dried: 3.5, coriander_leaves: 2, jaggery: 19.5, water: 480, onion: 110, salt: null, tamarind: 20 }],
    fat: oil(2), loss: 0, cold: true, how: 'Nothing is boiled.', serve: bowl(200), note: 'The lemon-sized ball of tamarind is counted as 20 g of pulp.',
  }),
  pair('Kappa puzhukku', Y, ['kappa puzhukku', 'kappa', 'kappa vevichathu', 'boiled kappa', 'tapioca puzhukku', 'mashed tapioca', 'maravalli kizhangu', 'kappa ularthiyathu', 'കപ്പ', 'കപ്പ പുഴുക്ക്', 'மரவள்ளி கிழங்கு'], {
    a: ['https://www.vegrecipesofindia.com/kappa-puzhukku-recipe/', { water: 90, salt: null, mustard_seed: 1, onion: 20, red_chilli_dried: 1, green_chilli: 4, turmeric: 0.75, coconut_fresh: 12, cassava: 430, fat: 13.6 }], fat: oil(1.7, 'coconut_oil'), loss: 6, how: 'Boiled and drained: it keeps about a fifth of its weight in water.', whole: true, serve: bowl(180), note: 'A 500 g root is counted as 430 g once peeled.',
  }),
  pair('Pepper rasam', K, ['pepper rasam', 'milagu rasam', 'milagu jeeraga rasam', 'black pepper rasam', 'miriyala charu', 'miriyala rasam', 'jeera pepper rasam', 'மிளகு ரசம்', 'మిరియాల చారు', 'पेपर रसम'], {
    main: 'water', a: ['https://www.mrishtanna.com/pepper-rasam/', { tomato: 200, black_pepper: 2.3, green_chilli: 8, cumin: 2.1, water: 600, tamarind: 2.5, turmeric: 0.75, chilli_powder: 0.45, fat: 9, mustard_seed: 1, urad_raw: 2.15, coriander_leaves: 2, salt: null }], b: ['https://www.spiceupthecurry.com/pepper-rasam/', { cumin: 1.05, black_pepper: 2.3, red_chilli_dried: 3, fat: 20.4, mustard_seed: 0.5, garlic: 6, tomato: 90, turmeric: 0.75, water: 600, tamarind: 5, salt: null }],
    fat: oil(2), loss: 14, how: 'About 14% boils off (assumed).', whole: true, serve: bowl(200),
  }),
  pair('Paal payasam', M, ['paal payasam', 'pal payasam', 'palpayasam', 'paal payasam rice', 'milk payasam', 'ambalapuzha paal payasam', 'rice payasam', 'പാൽ പായസം', 'பால் பாயசம்', 'पाल पायसम'], {
    main: 'milk', a: ['https://www.spiceupthecurry.com/paal-payasam-recipe/', { fat: 12.8, cashews: 8.8, rice: 46.25, milk: 732, sugar: 50 }], b: ['https://www.cookclickndevour.com/easy-paal-payasam-recipe/', { milk: 488, sugar: 50, rice: 30, cardamom: 0.5, fat: 4.3 }],
    fat: oil(1.5, 'ghee'), loss: 28, how: 'Simmered down: over a quarter goes (assumed).', serve: [['katori', { g: 200 }, '1 katori (200 ml)', 'Assumed']], note: 'The second recipe’s rice (2 tablespoons) is counted as 30 g.',
  }),
  plate('Rice kanji', 'South Indian rice', ['kanji', 'rice kanji', 'ganji', 'rice gruel', 'rice porridge', 'arisi kanji', 'kerala kanji', 'pez', 'ganji neeru', 'kanji payar', 'കഞ്ഞി', 'கஞ்சி', 'ಗಂಜಿ'], {
    parts: [['rice_cooked', 110], ['salt', 0.8]], water: 190, loss: 0, unit: 'bowl', how: 'Soft-cooked rice left in its water.', src: [{ cite: 'USDA SR Legacy 169757 Rice, white, cooked: 110 g with 190 g of its water is assumed for a 300 g bowl' }], note: 'Lower confidence: no recipe with weights was found. Side dishes (payar, pickle, papad) are logged on their own.',
  }),
];
