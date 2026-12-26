// Tier 3, fifth 2026-12-26 pass: Punjabi and tandoori dishes a second list of names showed were missing.
import { pair, plate } from '../two-recipes.mjs';

const oil = (heavy_factor = 1.8, type = 'sunflower_oil') => ({ type, heavy_factor });
const T = 'Tandoor, chicken and fish';

export const DISHES = [
  pair('Hariyali paneer tikka', T, ['hariyali paneer tikka', 'paneer hariyali tikka', 'hara bhara paneer tikka', 'green paneer tikka', 'pudina paneer tikka', 'paneer hariyali', 'हरियाली पनीर टिक्का', 'હરિયાળી પનીર ટીક્કા'], {
    main: 'paneer', a: ['https://myfoodstory.com/hariyali-paneer-tikka/', { paneer: 250, bell_pepper: 119, onion: 55, coriander_leaves: 14, mint: 6, cream: 5, sugar: 2, besan: 6, yogurt: 30, salt: 6, fat: 41 }], b: ['https://www.vegrecipesofindia.com/hariyali-paneer-tikka-recipe/', { paneer: 200, onion: 110, bell_pepper: 80, yogurt: 46, coriander_leaves: 16, mint: 10, cornstarch: 8, salt: null, fat: 34 }], fat: oil(1.5, 'mustard_oil'), loss: 18, how: 'Grilled: about 18% dries off (assumed).', serve: [['plate', { g: 170 }, '1 plate (6 pieces with vegetables)', 'Assumed'], ['piece', { g: 28 }, '1 piece', 'As this library’s other tikka']],
  }),
  pair('Tangdi kebab', T, ['tangdi kebab', 'tangdi kabab', 'kalmi kebab', 'kalmi kabab', 'tangri kebab', 'tangri kabab', 'tandoori drumstick', 'chicken drumstick tandoori', 'chicken tangdi', 'tandoori leg', 'तंगड़ी कबाब', 'कलमी कबाब', 'તંગડી કબાબ', 'કલમી કબાબ'], {
    main: 'chicken_thigh', a: ['https://happietrio.com/tangdi-kabab-stovetop-tangdi-kabab/', { chicken_thigh: 300, besan: 12, yogurt: 100, garlic: 8, ginger: 7, lemon_juice: 15, salt: null, fat: 41 }], b: ['https://rachnas-kitchen.com/tangdi-kabab-recipe/', { chicken_thigh: 390, yogurt: 30, besan: 12, garlic: 2, lemon_juice: 15, chilli_powder: 1, salt: null, fat: 7 }], fat: oil(1.9), loss: 27, how: 'Grilled: about 27% is lost (assumed).', serve: [['piece', { g: 60 }, '1 drumstick (60 g without bone)', 'Assumed'], ['plate', { g: 180 }, '1 plate (3 pieces)', 'Assumed']],
    note: 'Drumsticks are counted at 65 g of meat each, and as thigh meat without skin.',
  }),
  pair('Chicken lababdar', T, ['chicken lababdar', 'murgh lababdar', 'murg lababdar', 'lababdar chicken', 'चिकन लबाबदार', 'मुर्ग लबाबदार', 'ચિકન લબાબદાર'], {
    main: 'chicken_thigh', a: ['https://nishkitchen.com/restaurant-style-chicken-lababdar/', { chicken_thigh: 800, garlic: 24, ginger: 18, lemon_juice: 20, onion: 150, tomato: 200, tomato_paste: 32, cashews: 32, cream: 60, coriander_powder: 4, chilli_powder: 2.5, salt: null, water: 360, fat: 23 }], fat: oil(2), loss: 20, how: 'About a fifth cooks off (assumed).', serve: [['katori', { g: 205 }, '1 katori (200 ml)', 'As this library’s other chicken gravies'], ['bowl', { g: 320 }, '1 restaurant bowl', 'As this library’s restaurant gravies']], note: 'Restaurants add butter and more cream: pick “heavy”.',
  }),
  pair('Paneer wrap', T, ['paneer wrap', 'paneer bhurji wrap', 'paneer chapati wrap', 'paneer roti wrap', 'paneer tortilla wrap', 'पनीर रैप', 'પનીર રેપ'], {
    main: 'paneer', a: ['https://www.archanaskitchen.com/recipe/paneer-burjee-wraps-recipe', { paneer: 122, onion: 110, tomato: 100, coriander_leaves: 4, maida: 120, oil_in_dough_sunflower: 10, salt: 3, water: 65, fat: 9 }], b: ['https://madhurasrecipe.com/tiffin-special-paneer-wrap/', { paneer: 250, onion: 220, tomato: 100, atta: 120, mayonnaise: 42, tomato_ketchup: 34, bell_pepper: 40, coriander_leaves: 4, salt: null, water: 85, fat: 20 }], fat: oil(1.8), loss: 16, how: 'About 16% cooks off (assumed).', serve: [['wrap', { g: 160 }, '1 wrap', 'Recipe A makes 4, recipe B 3']], note: 'The 4 tortillas and 4 chapatis are counted as 120 g of flour; the mayonnaise, ketchup and tawa oil of the second aren’t weighed and are assumed.',
  }),
  plate('Cheese butter masala', 'Paneer and sabzi', ['cheese butter masala', 'cheese makhani', 'butter cheese masala', 'cheese makhanwala', 'cheese butter masala sabji', 'चीज़ बटर मसाला', 'ચીઝ બટર મસાલા'], {
    parts: [['@paneer-butter-masala', 175], ['@cheese-slice', 30]], fat: null, unit: 'katori', label: '1 katori (200 ml)', note: 'Lower confidence: no recipe with weights was found, so this is the library’s Paneer butter masala with 30 g of processed cheese in it.', src: [{ cite: 'This library’s Paneer butter masala and Cheese slice' }],
  }),
];
