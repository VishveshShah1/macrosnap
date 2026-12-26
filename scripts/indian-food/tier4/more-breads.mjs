// Tier 4, third pass (2026-12-26): breads from across India the list had missed. Two home recipes averaged.
import { pair } from '../two-recipes.mjs';

const B = 'Breads';

export const DISHES = [
  pair('Rumali roti', B, ['rumali roti', 'roomali roti', 'rumali', 'manda roti', 'रूमाली रोटी', 'રૂમાલી રોટી'], {
    main: ['maida', 'atta'], a: ['https://www.vegrecipesofindia.com/rumali-roti-recipe/', { atta: 240, maida: 80, salt: 9, water: 210 }], b: ['https://hebbarskitchen.com/rumali-roti-recipe-roomali-roti-homemade/', { maida: 250, atta: 30, salt: 6, oil_in_base_sunflower: 27.2, milk: 150 }],
    fat: null, moisture: 32, how: 'Assumed 32% water, as rotli (34.2%): a paper-thin griddled bread.', refined: true, serve: [['roti', 1 / 10, '1 rumali roti']],
  }),
  pair('Koki', B, ['koki', 'sindhi koki', 'sindhi koki roti', 'koki paratha', 'lolo', 'सिंधी कोकी', 'કોકી'], {
    main: 'atta', a: ['https://www.whiskaffair.com/sindhi-koki-recipe/', { atta: 240, besan: 11.6, onion: 80, salt: 6, coriander_powder: 1.8, turmeric: 0.75, chilli_powder: 1.8, cumin: 2.1, pomegranate_seeds: 3.63, green_chilli: 3.1, coriander_leaves: 2, oil_in_base_sunflower: 27, water: 90 }], b: ['https://rakskitchen.net/sindhi-koki-recipe-how-to-make-koki/', { atta: 120, onion: 55, green_chilli: 8, coriander_leaves: 3, fat: 27, coriander_powder: 1.35, cumin: 2.1, salt: null }],
    fat: { type: 'sunflower_oil', heavy_factor: 1.7, g: 40 }, moisture: 26, how: 'Assumed 26% water: a thick bread cooked slowly until dry.', serve: [['koki', 1 / 6, '1 koki']],
    note: 'Fat: 2 tablespoons in the dough and about a teaspoon a side for each koki (assumed).',
  }),
  pair('Sheermal', B, ['sheermal', 'shirmal', 'sheermal roti', 'kesar sheermal', 'शीरमाल', 'શીરમાલ'], {
    main: 'maida', a: ['https://www.vegrecipesofindia.com/sheermal/', { maida: 281, cardamom: 1, salt: 1.5, milk: 230, sugar: 5, water: 15, ghee_in_dough: 120 }], b: ['https://binjalsvegkitchen.com/sheermal-eggless/', { maida: 250, khoya_from_milk: 50, milk: 122, yeast_active_dry: 4, baking_powder: 2.3, sugar: 31.5, ghee_in_dough: 32, sesame: 9, salt: null }],
    fat: null, moisture: 24, how: 'Assumed 24% water: a rich baked bread, drier than naan.', refined: true, serve: [['sheermal', 1 / 8, '1 sheermal']],
  }),
  pair('Pathiri', B, ['pathiri', 'ari pathiri', 'rice pathiri', 'pathiri roti', 'malabar pathiri', 'പത്തിരി'], {
    a: ['https://hebbarskitchen.com/ari-pathiri-recipe-malbar-rice-pathiri/', { rice_flour: 158, water: 300, fat: 5, salt: 3 }],
    fat: { type: 'coconut_oil', heavy_factor: 2 }, moisture: 45, how: 'Assumed 45% water: a cooked rice dough, griddled soft.', refined: true, serve: [['pathiri', 1 / 13, '1 pathiri']],
  }),
];
