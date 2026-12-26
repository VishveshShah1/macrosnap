// Tier 3, third pass (2026-12-26): filled naans and kulchas the list had missed.
import { pair, plate } from '../two-recipes.mjs';

const B = 'Breads';
const BAKED = 'Assumed 33% water: a baked bread (naan about 32%) with a moist filling.';

export const DISHES = [
  pair('Cheese naan', B, ['cheese naan', 'cheese garlic naan', 'cheese stuffed naan', 'cheesy naan', 'चीज़ नान', 'ચીઝ નાન'], {
    main: 'maida', a: ['https://nishkitchen.com/cheese-naan-cheese-stuffed-flatbread-video/', { maida: 500, yeast_active_dry: 8, butter_salted: 106.8, yogurt: 122.5, salt: 6, milk: 213.5, mozzarella: 170 }], b: ['https://www.sanjanafeasts.co.uk/2026/02/ube-cheese-naan/', { maida: 360.1, yogurt: 30.63, baking_powder: 4.6, salt: 7.5, oil_in_base_sunflower: 13.6, water: 150, paneer: 90, green_chilli: 16, cumin: 2.1, butter_salted: 75, mozzarella: 100 }],
    fat: null, moisture: 34, how: BAKED, refined: true, serve: [['naan', 1 / 7, '1 naan']],
    note: 'Includes the butter brushed on. The second recipe’s purple yam is left out and its 220 g of paneer counted as 90 g, to match a plain cheese naan.',
  }),
  pair('Onion kulcha', B, ['onion kulcha', 'pyaz kulcha', 'masala kulcha', 'stuffed kulcha', 'onion naan', 'प्याज़ कुलचा', 'ડુંગળી કુલચા'], {
    main: ['maida', 'atta'], a: ['https://www.cookwithmanali.com/onion-kulcha-whole-wheat/', { atta: 150, maida: 31.25, baking_powder: 2.3, salt: 4.5, yogurt: 30.63, oil_in_base_sunflower: 14, sugar: 6.3, milk: 100, onion: 110, cumin: 0.53, chilli_powder: 0.23, pomegranate_seeds: 0.91, coriander_leaves: 1 }], b: ['https://hebbarskitchen.com/onion-kulcha-recipe-no-tandoor/', { maida: 375, baking_powder: 4.6, baking_soda: 1.15, salt: 6, yogurt: 122.5, oil_in_base_sunflower: 27.2, onion: 110, coriander_leaves: 2, cumin: 1.05, chilli_powder: 0.9 }],
    fat: null, moisture: 34, how: BAKED, refined: true, serve: [['kulcha', 1 / 5, '1 kulcha']],
  }),
  plate('Paneer kulcha', B, ['paneer kulcha', 'paneer stuffed kulcha', 'paneer naan', 'paneer stuffed naan', 'पनीर कुलचा', 'પનીર કુલચા'], {
    parts: [['@kulcha', 85], ['paneer', 45], ['onion', 8], ['coriander_leaves', 2], ['salt', 0.4]], fat: { type: 'butter', g: 5, heavy_factor: 2 }, unit: 'kulcha', loss: 4,
    how: 'The kulcha and filling put together; about 4% dries off (assumed).',
    note: 'Lower confidence: this library’s kulcha with an assumed 45 g of paneer and a teaspoon of butter.', src: [{ cite: 'This library’s kulcha (two home recipes) and USDA’s cheese row for paneer' }, { cite: 'Filling weight assumed from the stuffed breads in this group' }],
  }),
  plate('Keema naan', B, ['keema naan', 'kheema naan', 'mutton keema naan', 'keema kulcha', 'keema paratha', 'कीमा नान', 'કીમા નાન'], {
    parts: [['@naan', 90], ['@keema-masala', 50]], fat: { type: 'butter', g: 5, heavy_factor: 2 }, unit: 'naan', loss: 6,
    how: 'The bread and filling put together; about 6% dries off (assumed).',
    note: 'Lower confidence: this library’s naan with an assumed 50 g of its keema masala and a teaspoon of butter.', src: [{ cite: 'nishkitchen.com: keema naan is naan dough filled with cooked keema (no weights given)', url: 'https://nishkitchen.com/keema-naan-spiced-minced-meat-stuffed-naan-video/' }, { cite: 'This library’s naan and keema masala (home recipes)' }],
  }),
];
