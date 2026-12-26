// Tier 4, third 2026-12-26 round: oats, millets and quinoa the Indian way, eggs, toast, salads and plain cooked foods.
// Two home recipes averaged (two-recipes.mjs) where two were found. A cup of rolled oats is counted as 85 g (100 g where
// the recipe says so), quinoa 170 g, small millets 190 g, a tablespoon of chia 12 g.
import { COOK, pair } from '../two-recipes.mjs';

const O = 'Oats, eggs and salads', F = 'Fruit and plain foods';
const bowl = (g = 250) => [['bowl', { g }, `1 bowl (${g} g)`, 'Assumed'], ['katori', { g: 150 }, '1 katori (150 g)', 'Assumed']];
const mixed = { cold: true, fat: null, loss: 0, how: 'Mixed, not cooked.' };
const oil = (heavy_factor = 1.7, type = 'sunflower_oil') => ({ type, heavy_factor });
const REF = 'USDA portion weight';
/** One plain cooked food straight from its USDA row. */
const plain = (name, aliases, key, serve, cite, { id, note, group = F, refined, processed, batch, water = 0 } = {}) => ({
  id: id ?? name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), name, aliases, group, processing: processed ? 'processed' : 'whole', refined_carbs: !!refined,
  batch: (batch ?? [[key, 100]]).map(([k, g]) => [k, g, 'none']), cook: COOK(false), fat: null, yield: { water_g: water, loss_pct: 0, how: water ? 'As mixed.' : 'As in the USDA figures.' },
  servings: serve.map(([unit, g, label, source]) => ({ unit, label, g, source: source ?? 'Assumed' })), ...(note ? { estimated: note } : {}), sources: [{ cite: `USDA FoodData Central, ${cite}` }],
});

export const DISHES = [
  // ---- oats
  pair('Oats porridge with milk', O, ['oats', 'oats with milk', 'milk oats', 'oats porridge', 'oatmeal', 'oats doodh', 'dudh oats', 'sweet oats', 'oats kheer', 'ओट्स', 'ઓટ્સ', 'દૂધ ઓટ્સ'], {
    main: 'oats_dry', a: ['https://greenbowl2soul.com/mango-overnight-oats/', { oats_dry: 43, milk: 180, honey: 21 }], fat: null, loss: 0, how: 'Nothing cooks off: the milk stays in the oats.', whole: true, serve: bowl(240),
    note: 'The oats, milk and honey of one overnight-oats recipe, without its fruit. Hot porridge has the same milk and oats. Fruit and nuts are extra.',
  }),
  pair('Masala oats', O, ['masala oats', 'saffola oats', 'saffola masala oats', 'vegetable oats', 'veg oats', 'savoury oats', 'savory oats', 'namkeen oats', 'oats khichdi', 'मसाला ओट्स', 'મસાલા ઓટ્સ'], {
    fat: oil(), main: 'oats_dry', a: ['https://pipingpotcurry.com/masala-oats/', { oats_dry: 250, onion: 160, tomato: 90, peas: 100, carrot: 100, green_beans: 90, lime_juice: 15, salt: 6, water: 840, fat: 14 }],
    b: ['https://madhurasrecipe.com/snacks/masala-oats', { oats_dry: 43, onion: 40, carrot: 32, bell_pepper: 37, peas: 36, spinach: 15, lemon_juice: 5, salt: null, water: null, fat: 5 }], loss: 8, how: 'About 8% boils off (assumed).', whole: true, serve: bowl(),
  }),
  pair('Oats upma', O, ['oats upma', 'oats uppit', 'oats upma with vegetables', 'ओट्स उपमा', 'ઓટ્સ ઉપમા', 'ஓட்ஸ் உப்புமா'], {
    fat: oil(), main: 'oats_dry', a: ['https://www.vegrecipesofindia.com/oats-upma-recipe/', { oats_dry: 100, onion: 40, carrot: 32, green_beans: 25, peas: 36, chickpeas_raw: 4, urad_raw: 4, cashews: 14, salt: null, water: 300, fat: 15 }],
    b: ['https://www.indianveggiedelight.com/oats-upma/', { oats_dry: 85, onion: 80, carrot: 45, green_beans: 45, bell_pepper: 45, chickpeas_raw: 4, urad_raw: 4, cashews: 14, lemon_juice: 15, salt: null, water: 240, fat: 27 }], loss: 15, how: 'About 15% cooks off (assumed).', whole: true, serve: bowl(200),
  }),
  pair('Oats chilla', O, ['oats chilla', 'oats cheela', 'oats chila', 'oats pancake', 'oats pudla', 'oats besan chilla', 'ओट्स चीला', 'ઓટ્સ પુડલા'], {
    fat: oil(), main: 'oats_dry', a: ['https://www.cookwithmanali.com/oats-chilla/', { oats_dry: 100, besan: 12, semolina: 10, carrot: 32, onion: 47, coriander_leaves: 4, salt: 3.5, water: null, fat: 20 }],
    b: ['https://www.spiceupthecurry.com/oats-cheela-recipe/', { oats_dry: 43, besan: 23, onion: 25, carrot: 20, tomato: 28, bell_pepper: 23, coriander_leaves: 2, salt: null, water: 120, fat: null }], loss: 25, how: 'About 25% cooks off on the tawa (assumed).', whole: true,
    serve: [['chilla', 0.2, '1 chilla', '5 to a batch in recipe A']],
  }),
  pair('Oats dosa', O, ['oats dosa', 'instant oats dosa', 'oats dosai', 'ओट्स डोसा', 'ઓટ્સ ઢોસા', 'ஓட்ஸ் தோசை'], {
    fat: oil(), main: ['oats_dry', 'rice_flour', 'semolina'], a: ['https://www.vegrecipesofindia.com/oats-dosa-recipe/', { oats_dry: 43, rice_flour: 40, semolina: 42, yogurt: 123, onion: 40, coconut_fresh: 8, salt: null, water: 300, fat: null }],
    b: ['https://myfoodstory.com/instant-oats-dosa/', { oats_dry: 43, semolina: 42, rice_flour: 40, yogurt: 61, onion: 80, coriander_leaves: 6, salt: null, water: 660, fat: 34 }], finished: 420, how: 'Thin, lacy and crisp: most of the water cooks off (weight assumed: 10 dosas of 42 g).', serve: [['dosa', 0.1, '1 dosa', '10 to a batch in recipe A']],
  }),
  pair('Oats idli', O, ['oats idli', 'instant oats idli', 'oats idly', 'ओट्स इडली', 'ઓટ્સ ઈડલી', 'ஓட்ஸ் இட்லி'], {
    fat: oil(), main: ['oats_dry', 'semolina', 'broken_wheat'], a: ['https://www.sharmispassions.com/oats-idli-recipe/', { oats_dry: 85, broken_wheat: 80, yogurt: 123, carrot: 28, salt: null, water: 180, fat: 9 }],
    b: ['https://www.spiceupthecurry.com/oats-idli-recipe/', { oats_dry: 85, semolina: 167, yogurt: 490, cashews: 9, salt: 6, water: 150, fat: 27 }], loss: 5, how: 'Steamed: about 5% is lost (assumed).', whole: true, serve: [['idli', 1 / 12, '1 idli', '12 to a batch in recipe A'], ['plate', 0.25, '1 plate (3 idlis)', 'Assumed']],
  }),
  pair('Overnight oats', O, ['overnight oats', 'overnight oats with fruit', 'mango overnight oats', 'soaked oats', 'oats with fruit', 'oats and banana', 'oats smoothie bowl', 'ओवरनाइट ओट्स', 'ઓવરનાઈટ ઓટ્સ'], {
    main: 'oats_dry', a: ['https://pipingpotcurry.com/mango-overnight-oats/', { mango: 220, milk: 183, greek_yogurt: 120, honey: 14, oats_dry: 85, chia_dry: 12, pistachios: 8 }],
    b: ['https://greenbowl2soul.com/mango-overnight-oats/', { oats_dry: 43, mango: 124, milk: 180, chia_dry: 12, coconut_dry: 8, honey: 21 }], ...mixed, whole: true, serve: [['jar', 0.5, '1 jar', 'Half of recipe A, which serves 2']], note: 'The second recipe’s “any milk” is counted as cow’s milk.',
  }),
  pair('Chia pudding', O, ['chia pudding', 'mango chia pudding', 'chia seed pudding', 'chia seeds pudding', 'चिया पुडिंग', 'ચિયા પુડિંગ'], {
    main: 'chia_dry', a: ['https://www.indianveggiedelight.com/mango-chia-pudding/', { mango: 210, chia_dry: 48, coconut_milk: 120, water: 120, honey: 32, pistachios: 8 }],
    b: ['https://ministryofcurry.com/mango-chia-pudding/', { chia_dry: 48, mango: 283, coconut_milk: 120, water: 120, honey: 20, coconut_dry: 6, pistachios: 8, salt: 1.5 }], ...mixed, whole: true, serve: [['cup', 0.4, '1 cup', 'Recipe A serves 2, recipe B 3']], note: 'Light coconut milk is counted as half coconut milk, half water.',
  }),
  pair('Granola', O, ['granola', 'homemade granola', 'granola bar', 'oats granola', 'ग्रेनोला', 'ગ્રેનોલા'], {
    main: 'oats_dry', a: ['https://www.pepperdelight.com/granola/', { oats_dry: 255, honey: 170, coconut_oil_in_base: 55, almonds: 143, pistachios: 62, raisins: 145, salt: 0.5 }],
    fat: null, moisture: 6, how: 'Baked dry to about 6% water, as USDA found for homemade granola.', whole: true, serve: [['katori', { g: 60 }, '1 small katori (60 g)', 'Assumed'], ['tablespoon', { g: 8 }, '1 tablespoon', 'Assumed']], note: 'Rich in nuts, as in this recipe.',
  }),
  plain('Muesli with milk', ['muesli', 'muesli with milk', 'muesli and milk', 'granola with milk', 'fruit and nut muesli', 'मूसली', 'મ્યુસલી'], null, [['bowl', 200, '1 bowl (50 g muesli, 150 ml milk)']], 'Cereals ready-to-eat, granola, homemade; milk, whole', {
    group: O, processed: true, batch: [['oats_dry', 34], ['raisins', 9], ['almonds', 5], ['sugar', 2], ['milk', 150]], note: 'USDA has no muesli: counted as rolled oats, raisins and almonds in a usual shop mix (assumed).' }),
  plain('Cornflakes with milk', ['cornflakes', 'corn flakes', 'cornflakes with milk', 'corn flakes with milk', 'cornflakes and milk', 'cereal with milk', 'cereal', 'chocos', 'chocos with milk', 'कॉर्नफ्लेक्स', 'કોર્નફ્લેક્સ'], null, [['bowl', 190, '1 bowl (30 g flakes, 160 ml milk)']], 'Cereals ready-to-eat, corn flakes; milk, whole', {
    group: O, refined: true, processed: true, batch: [['corn_flakes', 30], ['milk', 160]], note: 'No sugar added: a teaspoon adds 16 kcal.' }),
  // ---- quinoa, millets, dalia
  pair('Quinoa pulao', O, ['quinoa pulao', 'quinoa pulav', 'vegetable quinoa', 'veg quinoa', 'quinoa biryani', 'quinoa khichdi', 'quinoa', 'क्विनोआ पुलाव', 'કિનોવા પુલાવ'], {
    fat: oil(), main: 'quinoa', a: ['https://www.cookingcarnival.com/vegetable-quinoa-pulao/', { quinoa: 170, onion: 80, corn: 73, carrot: 64, green_beans: 50, bell_pepper: 75, peas: 73, raisins: 18, cashews: 17, lemon_juice: 15, salt: 6, water: 360, fat: 27 }],
    b: ['https://spicecravings.com/quinoa-pulao', { quinoa: 170, onion: 110, peas: 70, carrot: 60, corn: 50, green_beans: 38, cashews: 17, almonds: 14, lemon_juice: 7, salt: 4.5, water: 300, fat: 14 }], loss: 15, how: 'About 15% cooks off (assumed).', whole: true, serve: bowl(200),
  }),
  pair('Quinoa upma', O, ['quinoa upma', 'kinova upma', 'क्विनोआ उपमा', 'કિનોવા ઉપમા'], {
    fat: oil(), main: 'quinoa', a: ['https://www.cookwithmanali.com/quinoa-upma/', { quinoa: 170, onion: 110, peas: 48, peanuts: 9, cashews: 9, chickpeas_raw: 2, urad_raw: 2, lemon_juice: 7, salt: 4.5, water: 360, fat: 14 }],
    b: ['https://vegecravings.com/quinoa-upma-recipe/', { quinoa: 255, onion: 70, carrot: 50, peas: 73, bell_pepper: 60, tomato: 70, peanuts: 27, chickpeas_raw: 2, urad_raw: 2, lemon_juice: 15, salt: null, water: null, fat: 14 }], loss: 15, how: 'About 15% cooks off (assumed).', whole: true, serve: bowl(200),
  }),
  pair('Millet upma', O, ['millet upma', 'foxtail millet upma', 'samai upma', 'little millet upma', 'thinai upma', 'varagu upma', 'kodo millet upma', 'korra upma', 'kangni upma', 'मिलेट उपमा', 'સામો ઉપમા'], {
    fat: oil(), main: 'millet_grain', a: ['https://pipingpotcurry.com/millet-upma/', { millet_grain: 190, onion: 80, carrot: 55, peas: 36, cashews: 17, urad_raw: 4, salt: 6, water: 480, fat: 27 }],
    b: ['https://www.indianveggiedelight.com/little-millet-upma/', { millet_grain: 95, onion: 110, green_beans: 40, carrot: 40, peas: 35, bell_pepper: 35, coconut_fresh: 10, chickpeas_raw: 4, urad_raw: 4, lime_juice: 15, salt: null, water: 240, fat: 27 }], loss: 13, how: 'About 13% cooks off (assumed).', whole: true, serve: bowl(200),
    note: 'USDA measured common millet, not foxtail or little millet.',
  }),
  pair('Millet pongal', O, ['millet pongal', 'thinai pongal', 'kodo millet pongal', 'foxtail millet pongal', 'varagu pongal', 'samai pongal', 'foxtail millet khichdi', 'मिलेट खिचड़ी', 'મિલેટ ખીચડી'], {
    fat: oil(), main: 'millet_grain', a: ['https://pipingpotcurry.com/millet-pongal-thinai-pongal/', { millet_grain: 190, moong_dal: 104, cashews: 18, salt: 9, water: 960, fat: 38 }],
    b: ['https://mayuris-jikoni.com/2019/01/28/kodo-millet-pongal/', { millet_grain: 190, moong_dal: 52, coconut_fresh: 20, cashews: 14, salt: 6, water: 720, fat: 14 }], loss: 8, how: 'About 8% boils off in the cooker (assumed).', whole: true, serve: bowl(),
    note: 'USDA measured common millet, not foxtail or kodo millet.',
  }),
  // ---- eggs
  pair('Fried egg', O, ['fried egg', 'half fry', 'half fry egg', 'egg half fry', 'sunny side up', 'sunny side up egg', 'half boiled fried egg', 'full fry egg', 'single fry egg', 'poached fried egg', 'हाफ फ्राई', 'હાફ ફ્રાય'], {
    fat: oil(), main: 'egg', a: ['https://simpleindianmeals.com/half-fried-eggs/', { egg: 100, salt: 0.8, black_pepper: 0.3, fat: 5 }], loss: 8, how: 'About 8% cooks off (assumed).', serve: [['egg', 0.5, '1 fried egg', '2 to a batch in the recipe']],
  }),
  pair('Cheese omelette', O, ['cheese omelette', 'cheese omelet', 'egg cheese omelette', 'cheese anda omelette', 'mushroom cheese omelette', 'चीज़ ऑमलेट', 'ચીઝ ઓમલેટ'], {
    fat: oil(), main: 'egg', a: ['https://www.cookingandme.com/cheese-omelet-cheese-omelet-recipe/', { egg: 200, onion: 40, cheese_processed: 57, salt: 0.8, fat: 5 }],
    b: ['https://www.archanaskitchen.com/recipe/mushroom-masala-cheese-omelette-recipe', { egg: 100, onion: 55, tomato: 50, cheese_processed: 7, salt: null, fat: 5 }], loss: 12, how: 'About 12% cooks off (assumed).', serve: [['omelette', 0.5, '1 omelette (2 eggs)', '2 to a batch in recipe A']],
    note: 'The second recipe’s mushrooms are left out.',
  }),
  pair('Egg white omelette', O, ['egg white omelette', 'egg white omelet', 'egg whites', 'egg white', 'egg white bhurji', 'scrambled egg whites', 'anda safed omelette', 'एग व्हाइट ऑमलेट', 'એગ વ્હાઇટ ઓમલેટ'], {
    fat: oil(), main: 'egg_white', a: ['https://www.masalakorb.com/egg-white-vegetable-masala-omelette/', { egg_white: 99, besan: 6, onion: 55, coriander_leaves: 3, salt: null, fat: 7 }],
    b: ['https://www.archanaskitchen.com/recipe/egg-white-omelette-recipe-with-spinach', { egg_white: 132, onion: 55, spinach: 50, salt: null, fat: 5 }], loss: 15, how: 'About 15% cooks off (assumed).', serve: [['omelette', 1, '1 omelette (3 egg whites)', 'Recipe A']], note: 'An egg white is counted as 33 g; onion as half of what the recipes’ “1 onion” would weigh.',
  }),
  // ---- toast
  pair('Peanut butter toast', O, ['peanut butter toast', 'peanut butter sandwich', 'peanut butter bread', 'bread with peanut butter', 'peanut butter on toast', 'peanut butter jam sandwich', 'पीनट बटर टोस्ट', 'પીનટ બટર ટોસ્ટ'], {
    main: 'wheat_bread', a: ['https://www.archanaskitchen.com/recipe/peanut-butter-banana-sandwich', { wheat_bread: 64, peanut_butter: 16 }], b: ['https://www.sharmispassions.com/banana-peanut-butter-sandwich-recipe/', { wheat_bread: 64, peanut_butter: 32 }], ...mixed, processed: true,
    serve: [['slice', 0.5, '1 slice with peanut butter', '2 slices to a batch'], ['sandwich', 1, '1 sandwich (2 slices)', '2 slices to a batch']], note: 'Without the recipes’ banana and butter.',
  }),
  pair('Peanut butter banana sandwich', O, ['peanut butter banana sandwich', 'peanut butter banana toast', 'banana peanut butter toast', 'banana sandwich', 'पीनट बटर बनाना सैंडविच'], {
    main: 'wheat_bread', a: ['https://www.archanaskitchen.com/recipe/peanut-butter-banana-sandwich', { wheat_bread: 64, banana: 118, peanut_butter: 16 }], b: ['https://www.sharmispassions.com/banana-peanut-butter-sandwich-recipe/', { wheat_bread: 64, banana: 118, butter_salted: 19, peanut_butter: 32 }], ...mixed, processed: true,
    serve: [['sandwich', 1, '1 sandwich', '2 slices to a batch']],
  }),
  pair('Avocado toast', O, ['avocado toast', 'avocado sandwich', 'avocado on toast', 'butter fruit toast', 'एवोकाडो टोस्ट', 'એવોકાડો ટોસ્ટ'], {
    main: 'wheat_bread', a: ['https://www.cookclickndevour.com/avocado-toast-recipe/', { wheat_bread: 192, avocado: 150, tomato: 100, onion: 60, cheese_processed: 0, butter_salted: 0, salt: null }], b: ['https://greenbowl2soul.com/vegan-avocado-toast/', { wheat_bread: 160, avocado: 150, lime_juice: 22, salt: null }], ...mixed, processed: true,
    serve: [['toast', 1 / 6, '1 toast', '6 slices in recipe A']], note: 'Counted plain: without the cheese, butter, corn and pineapple the two recipes add.',
  }),
  pair('Malai toast', O, ['malai toast', 'malai bread', 'bread malai', 'malai sandwich', 'veg malai sandwich', 'cream toast', 'malai sugar toast', 'मलाई टोस्ट', 'मलाई ब्रेड', 'મલાઈ ટોસ્ટ', 'મલાઈ બ્રેડ'], {
    main: 'white_bread', a: ['https://hebbarskitchen.com/veg-malai-sandwich-recipe-bread-malai/', { white_bread: 216, cream: 119, sugar: 0, salt: 0 }], ...mixed, processed: true, refined: true, serve: [['slice', 0.125, '1 slice with malai', '8 slices to a batch']],
    note: 'Bread and cream only. A teaspoon of sugar on top adds 16 kcal.',
  }),
  plain('Jam toast', ['jam toast', 'jam bread', 'bread jam', 'bread and jam', 'bread with jam', 'jam sandwich', 'butter jam toast', 'जैम ब्रेड', 'જામ બ્રેડ'], null, [['slice', 42, '1 slice with 1 tablespoon of jam'], ['sandwich', 84, '1 sandwich (2 slices)']], 'Bread, white; Jams and preserves (15 g is a level tablespoon)', { group: O, refined: true, processed: true, batch: [['white_bread', 27], ['fruit_jam', 15]] }),
  plain('White bread', ['white bread', 'bread', 'bread slice', 'bread slices', 'slice of bread', 'sandwich bread', 'double roti', 'plain bread', 'maida bread', 'toasted bread', 'ब्रेड', 'डबल रोटी', 'બ્રેડ'], 'white_bread', [['slice', 27, '1 slice', REF]], 'Bread, white, commercially prepared', { refined: true, processed: true }),
  plain('Brown bread', ['brown bread', 'wheat bread', 'whole wheat bread', 'atta bread', 'brown bread slice', 'brown bread toast', 'multigrain bread', 'ब्राउन ब्रेड', 'આટા બ્રેડ', 'બ્રાઉન બ્રેડ'], 'wheat_bread', [['slice', 32, '1 slice', REF]], 'Bread, whole-wheat, commercially prepared', { processed: true, note: 'Many shop “brown” breads are mostly maida with colour, with less fibre than this.' }),
  // ---- salads
  pair('Rajma salad', O, ['rajma salad', 'kidney bean salad', 'rajma chaat', 'rajma chat', 'bean salad', 'राजमा सलाद', 'રાજમા સલાડ'], {
    main: 'rajma', a: ['https://www.cookclickndevour.com/kidney-bean-salad/', { rajma: 138, onion: 80, cucumber: 104, tomato: 150, bell_pepper: 37, oil_in_base: 14, lemon_juice: 30, sugar: 4, salt: null, water: 190 }],
    b: ['https://greenbowl2soul.com/rajma-salad/', { rajma: 215, onion: 110, cucumber: 200, tomato: 149, corn: 73, coriander_leaves: 4, lime_juice: 50, salt: null, water: 300 }], fat: null, loss: 0, how: 'The beans’ boiling water is counted in; the rest is raw.', whole: true, serve: bowl(200),
  }),
  pair('Chickpea salad', O, ['chickpea salad', 'chole salad', 'kabuli chana salad', 'boiled chana salad', 'protein salad', 'चना सलाद', 'ચણા સલાડ'], {
    main: 'kabuli_chana', a: ['https://greenbowl2soul.com/indian-chickpea-salad/', { kabuli_chana: 110, water: 138, potato: 150, onion: 70, tomato: 70, cucumber: 140, coriander_leaves: 4, lime_juice: 45, salt: null }],
    b: ['https://mayuris-jikoni.com/2025/01/29/chickpea-chaat-salad/', { kabuli_chana: 146, water: 182, tomato: 180, cucumber: 104, onion: 80, beetroot: 68, carrot: 64, coriander_leaves: 8, peanuts_roasted: 37, pomegranate_seeds: 44, oil_in_base: 27, lemon_juice: 30, tamarind: 8, jaggery: 5, salt: null }], fat: null, loss: 0, how: 'The chickpeas’ boiling water is counted in; the rest is raw.', whole: true, serve: bowl(200),
    note: 'The second recipe’s sev is left out.',
  }),
  pair('Chicken salad', O, ['chicken salad', 'grilled chicken salad', 'chicken tikka salad', 'tandoori chicken salad', 'चिकन सलाद', 'ચિકન સલાડ'], {
    main: ['chicken_breast'], a: ['https://spicecravings.com/cajun-chicken-salad', { chicken_breast: 567, oil_in_base: 82, onion: 40, spinach: 454, strawberry: 264, cheese_processed: 75, walnuts: 58, vinegar: 30, lime_juice: 30, honey: 4, salt: 3 }],
    b: ['https://www.funfoodfrolic.com/chinese-chicken-salad/', { chicken_breast: 190, cabbage: 80, carrot: 64, bell_pepper: 120, coriander_leaves: 4, peanut_butter: 16, oil_in_base: 27, soy_sauce: 16, lemon_juice: 40, salt: null }], fat: null, loss: 12, how: 'Only the chicken is cooked: about 12% of the total is lost (assumed).', whole: true, serve: bowl(250),
    note: 'With an oil dressing. The second recipe’s fried noodles are left out; its cup of shredded chicken is 190 g raw.',
  }),
  plain('Cucumber', ['cucumber', 'kheera', 'kakdi', 'khira', 'cucumber slices', 'vellarikka', 'dosakaya raw', 'खीरा', 'ककड़ी', 'કાકડી'], 'cucumber', [['cucumber', 200, '1 medium cucumber'], ['cup', 104, '1 cup of slices', REF]], 'Cucumber, with peel, raw'),
  // ---- plain cooked foods
  plain('Brown rice', ['brown rice', 'cooked brown rice', 'brown rice bhaat', 'unpolished rice', 'ब्राउन राइस', 'બ્રાઉન રાઈસ'], 'brown_rice_cooked', [['katori', 150, '1 katori (150 g)'], ['cup', 195, '1 cup', REF]], 'Rice, brown, long-grain, cooked'),
  plain('Boiled chicken', ['boiled chicken', 'boiled chicken breast', 'steamed chicken', 'plain chicken', 'plain boiled chicken', 'ubla chicken', 'उबला चिकन', 'બાફેલું ચિકન'], 'chicken_breast_cooked', [['breast', 120, '1 breast half, cooked'], ['katori', 100, '1 katori of pieces']], 'Chicken, breast, meat only, cooked, roasted', { note: 'USDA’s roasted breast: boiling without oil gives nearly the same.' }),
  pair('Grilled chicken', O, ['grilled chicken', 'grilled chicken breast', 'chicken steak', 'pan grilled chicken', 'masala grilled chicken', 'ग्रिल्ड चिकन', 'ગ્રિલ્ડ ચિકન'], {
    fat: oil(), main: ['chicken_breast'], a: ['https://spicecravings.com/cajun-chicken-salad', { chicken_breast: 567, lime_juice: 15, salt: 3, fat: 27 }], loss: 27, how: 'About 27% cooks off (assumed, as USDA finds for grilled breast).', whole: true, serve: [['breast', 0.25, '1 piece (half a breast)', 'The recipe’s 2 large breasts cut in half']],
    note: 'Breast without skin, pan-grilled in oil.',
  }),
  pair('Grilled fish', O, ['grilled fish', 'baked fish', 'fish without oil', 'oven fish', 'steamed fish', 'tawa fish light', 'ग्रिल्ड फिश', 'ગ્રિલ્ડ ફિશ'], {
    fat: oil(), main: 'fish_white', a: ['https://happietrio.com/fish-fry-in-oven-baked-fish-crisp/', { fish_white: 500, chilli_powder: 8, turmeric: 1, salt: null, water: 15, fat: 5 }], b: ['https://nishkitchen.com/spicy-grilled-fish-recipe-2/', { fish_white: 1000, lemon_juice: 15, chilli_powder: 5, salt: null, fat: 14 }], loss: 22, how: 'About 22% cooks off (assumed).', whole: true,
    serve: [['piece', { g: 90 }, '1 piece (90 g)', 'Assumed'], ['plate', { g: 180 }, '1 plate (2 pieces)', 'Assumed']],
  }),
  pair('Tuna sandwich', O, ['tuna sandwich', 'tuna mayo sandwich', 'tuna mayonnaise sandwich', 'tuna salad sandwich', 'टूना सैंडविच', 'ટુના સેન્ડવિચ'], {
    main: 'white_bread', a: ['https://www.manusmenu.com/low-fodmap-tuna-salad-sandwich', { tuna_canned: 140, mayonnaise: 28, cucumber: 26, spring_onion: 6, white_bread: 108, salt: 0 }], b: ['https://flavoursofmykitchen.com/tuna-sandwich-with-mayo/', { tuna_canned: 240, mayonnaise: 69, onion: 70, white_bread: 108, salt: null }], ...mixed, processed: true, refined: true,
    serve: [['sandwich', 0.5, '1 sandwich', '2 to a batch']], note: 'A 180 g can is counted as 120 g drained.',
  }),
  pair('Tofu curry', 'Curries from across India', ['tofu curry', 'tofu masala', 'tofu sabzi', 'tofu butter masala', 'soya paneer curry', 'soya paneer sabzi', 'tofu ki sabji', 'टोफू करी', 'ટોફુ કરી'], {
    fat: oil(), main: 'tofu', a: ['https://www.vegrecipesofindia.com/tofu-curry/', { tofu: 200, cornstarch: 5, onion: 80, tomato: 90, coconut_milk: 120, salt: null, water: 255, fat: 30 }], b: ['https://www.easycookingwithmolly.com/2019/07/indian-tofu-curry/', { tofu: 396, onion: 150, tomato: 300, salt: 6, water: 120, fat: 54 }], loss: 17, how: 'About 17% boils off (assumed).', serve: bowl(200),
  }),
  pair('Palak tofu', 'Curries from across India', ['palak tofu', 'tofu palak', 'spinach tofu', 'tofu saag', 'saag tofu', 'पालक टोफू', 'પાલક ટોફુ'], {
    fat: oil(), main: 'tofu', a: ['https://pipingpotcurry.com/palak-tofu-instant-pot/', { tofu: 227, cashews: 16, onion: 160, tomato: 135, spinach: 284, coconut_milk: 60, salt: null, water: 120, fat: 27 }], b: ['https://healthy-indian.com/recipes/vegan-palak-tofu-recipe/', { tofu: 380, spinach: 150, onion: 40, tomato: 45, salt: 3, water: 60, fat: 18 }], loss: 20, how: 'About 20% cooks off (assumed).', serve: bowl(200),
    note: 'A cup of tofu cubes is counted as 126 g.',
  }),
  plain('Whey protein shake', ['whey protein', 'protein shake', 'whey protein shake', 'protein powder', 'whey', 'scoop of protein', 'protein scoop', 'protein shake with water', 'प्रोटीन शेक', 'પ્રોટીન શેક'], null, [['shake', 280, '1 scoop (30 g) in 250 ml water'], ['scoop', 280, '1 scoop (30 g) in 250 ml water']], 'Beverages, protein powder, whey based', { group: 'Drinks', processed: true, batch: [['whey_protein', 30]], water: 250, note: 'In water. Brands differ: check your tub’s label.' }),
];
