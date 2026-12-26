// Tier 1, third pass (2026-12-26): the last few Gujarati dishes the list had missed.
import { COOK, pair, plate, off } from '../two-recipes.mjs';

export const DISHES = [
  pair('Rasiya muthiya', 'Shaak with rasa', ['rasiya muthiya', 'rasiya muthia', 'rasawala muthiya', 'rasavala muthia', 'bhaat na muthiya', 'bhat na muthia', 'leftover rice muthiya', 'રસિયા મુઠીયા', 'રસાવાળા મુઠીયા'], {
    main: 'rice', a: ['https://www.spiceupthecurry.com/bhaat-na-rasawala-muthia-recipe-rasiya-muthia/', { rice: 67, besan: 11.6, atta: 15, green_chilli: 7, ginger: 3, turmeric: 1.5, chilli_powder: 1.8, coriander_powder: 1.8, baking_soda: 0.4, sugar: 0.53, lemon_juice: 5, yogurt: 61, water: 330, cumin: 1.58, fat: 13.6, mustard_seed: 0.25, coriander_leaves: 4, salt: null }], b: ['https://binjalsvegkitchen.com/rasiya-muthia/', { rice: 168, besan: 47.9, atta: 30, ginger: 3, turmeric: 3, chilli_powder: 2.35, fat: 47.6, sugar: 8.4, yogurt: 61.25, cumin: 2.1, mustard_seed: 1, red_chilli_dried: 1.5, salt: null, water: 700 }],
    fat: { type: 'groundnut_oil', heavy_factor: 2 }, loss: 12, how: 'Rice dumplings simmered in a thin spiced gravy; the cooked rice’s own water is included and about 12% boils off (assumed).', refined: true, serve: [['katori', { g: 210 }, '1 katori (200 ml)', 'Assumed'], ['plate', 1 / 2, '1 plate']],
    note: 'Cooked rice counted at 36% of its weight dry (USDA).',
  }),
  plate('Vagharelo rotlo', 'Breakfast and street snacks', ['vagharelo rotlo', 'vaghareli rotlo', 'dahi rotlo', 'chaas rotlo', 'masala rotlo', 'vagharela rotla', 'વઘારેલો રોટલો'], {
    parts: [['@bajra-no-rotlo', 150], ['yogurt', 90], ['onion', 25], ['garlic', 6], ['green_chilli', 4], ['coriander_leaves', 3], ['turmeric', 0.6], ['chilli_powder', 1], ['salt', 2]],
    water: 110, fat: { type: 'groundnut_oil', g: 12, heavy_factor: 2 }, loss: 14, how: 'The rotlo takes up the spiced chhaas; about 14% cooks off (assumed).', refined: false,
    note: 'Lower confidence: no recipe page could be read. One leftover rotlo in thinned yogurt with a tablespoon of oil is assumed.', src: [{ cite: 'This library’s bajra no rotlo (home recipes)' }, { cite: 'Yogurt, water, onion and oil assumed, as vaghareli khichdi’s tempering' }],
  }),
  {
    id: 'rajgira-na-ladoo', name: 'Rajgira na ladoo', aliases: ['rajgira ladoo', 'rajgira laddu', 'rajgira chikki', 'rajgara na ladu', 'ramdana ladoo', 'ramdana ke laddu', 'chaulai ke laddu', 'amaranth ladoo', 'રાજગરા ના લાડુ', 'રાજગરા ની ચીકી', 'राजगिरा लड्डू', 'रामदाना लड्डू'],
    group: 'Farali', processing: 'processed', refined_carbs: true, batch: [['rajgira', 46], ['jaggery', 51]], cook: COOK(true), fat: null,
    yield: { water_g: 0, moisture_pct: 4, how: 'Assumed 4% water: popped grain in set jaggery.' },
    servings: [{ unit: 'ladoo', label: '1 ladoo', g: 15, source: 'Assumed' }, { unit: 'large ladoo', label: '1 large ladoo', g: 30, source: 'Assumed' }],
    estimated: 'No home recipe page could be read: the shares are set by the label’s carbohydrate and fat.',
    sources: [off('8906036304858', 'Rajgira Laddu', '1.5 g fat, 383 kcal'), { cite: 'USDA SR Legacy, amaranth grain and brown sugar (as jaggery)' }],
  },
];
