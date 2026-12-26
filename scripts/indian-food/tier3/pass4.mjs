// Tier 3, fourth pass (2026-12-26): Punjabi, tandoori and restaurant dishes the list still missed. Two home recipes
// averaged (two-recipes.mjs). Bone-in chicken as bought counts at 60% meat and bone-in mutton at 77%.
import { pair } from '../two-recipes.mjs';

const P = 'Paneer and sabzi', T = 'Tandoor, chicken and fish', B = 'Breads';
const oil = (heavy_factor = 2, type = 'sunflower_oil') => ({ type, heavy_factor });
const bowl = (g = 210) => [['katori', { g }, '1 katori (200 ml)', 'Assumed'], ['restaurant bowl', { g: 320 }, '1 restaurant bowl', 'Assumed']];
const plateOf = (piece, plate) => [['piece', { g: piece }, '1 piece', 'Assumed'], ['plate', { g: plate }, '1 plate', 'Assumed']];
const GRAVY = 'About 15% of the pot cooks off (assumed).';
const GRILL = 'Grilled: about a quarter of the weight goes (assumed).';

export const DISHES = [
  pair('Aloo pyaz paratha', B, ['aloo pyaz paratha', 'aloo pyaaz paratha', 'aloo pyaz ka paratha', 'aloo onion paratha', 'potato onion paratha', 'pyaz aloo paratha', 'आलू प्याज़ पराठा', 'આલૂ પ્યાઝ પરાઠા'], {
    a: ['https://slurrp.com/recipes/stuffed-aalo-pyaz-paratha-1611348014', { atta: 125, potato: 230, onion: 110, green_chilli: 8, ginger: 1, garlic: 1, coriander_leaves: 4, cumin: 2, coriander_powder: 2, chilli_powder: 2, salt: null, fat: 24 }],
    fat: oil(1.8, 'ghee'), moisture: 46, how: 'Assumed 46% water, as aloo paratha.', whole: true, serve: [['paratha', { g: 100 }, '1 paratha', 'Assumed'], ['large paratha', { g: 140 }, '1 dhaba paratha', 'Assumed']],
    note: 'Six grams of ghee or oil a paratha is assumed: the recipe only says “oil for making paratha”.',
  }),
  pair('Kashmiri naan', B, ['kashmiri naan', 'kashmiri nan', 'fruit naan', 'cherry naan', 'dry fruit naan', 'कश्मीरी नान', 'કાશ્મીરી નાન'], {
    a: ['https://rakskitchen.net/kashmiri-naan-recipe-how-to-make-kashmiri-naan/', { maida: 125, milk: 60, yogurt: 61, oil_in_dough_sunflower: 20, sugar: 39, almonds: 18, cashews: 9, candied_fruit: 40, yeast_active_dry: 2, baking_powder: 1, salt: null }],
    fat: null, moisture: 27, how: 'Assumed 27% water, as naan with a dry topping.', refined: true, serve: [['naan', 1 / 4, '1 naan']],
  }),
  pair('Peshawari naan', B, ['peshawari naan', 'peshwari naan', 'peshawari nan', 'peshwari nan', 'coconut naan', 'sweet naan', 'पेशावरी नान', 'પેશાવરી નાન'], {
    main: 'maida', a: ['https://cookidoo.co.uk/recipes/recipe/en-GB/r111571', { maida: 450, yogurt: 200, milk: 100, oil_in_dough_sunflower: 30, sugar: 4, salt: 6, yeast_active_dry: 4, almonds: 91, coconut_dry: 25, raisins: 30, honey: 42 }],
    b: ['https://www.jcookingodyssey.com/peshwari-naan/', { maida: 260, yogurt: 61, yeast_active_dry: 7, baking_powder: 1, salt: 3, sugar: 8, cashews: 15, pistachios: 15, almonds: 24, raisins: 27, coconut_dry: 31, ghee_in_dough: 26 }],
    fat: null, moisture: 29, how: 'Assumed 29% water, as naan.', refined: true, serve: [['naan', 1 / 8, '1 naan'], ['large naan', { g: 160 }, '1 restaurant naan', 'Assumed']],
  }),
  pair('Paneer malai tikka', T, ['paneer malai tikka', 'malai paneer tikka', 'afghani paneer', 'afghani paneer tikka', 'paneer afghani', 'malai paneer tikka kebab', 'hung curd paneer tikka', 'पनीर मलाई टिक्का', 'अफगानी पनीर', 'પનીર મલાઈ ટિક્કા', 'અફઘાની પનીર'], {
    main: 'paneer', a: ['https://www.vegrecipesofindia.com/malai-paneer-tikka-recipe/', { paneer: 250, greek_yogurt: 75, cream: 79, onion: 53, bell_pepper: 50, ginger: 2.5, garlic: 2.5, salt: null, fat: 10 }],
    b: ['https://nishkitchen.com/malai-paneer-tikka-video/', { paneer: 200, cream: 75, yogurt: 31, onion: 160, ginger: 1.5, garlic: 1.5, salt: null, fat: 5 }],
    fat: oil(2, 'butter'), loss: 20, how: 'Grilled: about a fifth goes (assumed).', serve: plateOf(28, 180), note: 'About 10 g of oil for brushing is counted in the first recipe.',
  }),
  pair('Hariyali chicken tikka', T, ['hariyali chicken tikka', 'hariyali tikka', 'hariyali chicken', 'hariyali kebab', 'hariyali chicken kebab', 'chicken hariyali kabab', 'green chicken tikka', 'pudina chicken tikka', 'हरियाली चिकन टिक्का', 'હરિયાળી ચિકન ટિક્કા'], {
    main: 'chicken_breast', a: ['https://www.gohealthyeverafter.com/wprm_print/28605', { chicken_breast: 500, mint: 25, coriander_leaves: 20, green_chilli: 12, ginger: 12, yogurt: 61, lemon_juice: 15, coriander_powder: 1.8, cumin: 1, salt: 6, fat: 31 }],
    b: ['https://www.sanjeevkapoor.com/Recipe/Hariyali-Chicken-Tikka---SK-Khazana.html', { chicken_breast: 500, mint: 15, coriander_leaves: 15, spinach: 15, ginger: 8, garlic: 8, green_chilli: 5, greek_yogurt: 60, lemon_juice: 15, cumin: 1, salt: null, fat: 24 }],
    fat: oil(1.7, 'mustard_oil'), loss: 27, how: GRILL, whole: true, serve: plateOf(28, 170), note: 'About 10 g of oil and butter for basting is counted in the second recipe.',
  }),
  pair('Achari paneer', P, ['achari paneer', 'paneer achari', 'achari paneer masala', 'achari paneer gravy', 'pickle paneer', 'अचारी पनीर', 'અચારી પનીર', 'paneer achari tikka', 'achari paneer tikka'], {
    main: 'paneer', a: ['https://www.cookwithmanali.com/achari-paneer/', { fennel_seed: 4, cumin: 3.65, mustard_seed: 1, red_chilli_dried: 2.58, fat: 36.2, turmeric: 1.5, black_pepper: 0.06, onion: 150, paneer: 340, ginger: 7.5, garlic: 7.5, green_chilli: 6, tomato: 215, yogurt: 122.5, coriander_powder: 1.8, salt: 6, water: 79.99, coriander_leaves: 1, bell_pepper: 150 }], b: ['https://www.cookclickndevour.com/achari-paneer/', { red_chilli_dried: 4, mustard_seed: 2, fenugreek_seed: 1.85, cumin: 3.05, fennel_seed: 1, fat: 27.2, chilli_powder: 1.8, onion: 120, ginger: 2.5, garlic: 2.5, turmeric: 1.5, yogurt: 122.5, paneer: 200, salt: null, tomato: 450 }],
    fat: oil(1.8, 'mustard_oil'), loss: 18, how: 'About 18% cooks off (assumed).', serve: bowl(),
    note: 'The second recipe’s 2 cups of fresh tomato purée are counted as 450 g of tomato.',
  }),
  pair('Tandoori mushroom', T, ['tandoori mushroom', 'mushroom tikka', 'tandoori mushroom tikka', 'khumb tikka', 'grilled mushroom tikka', 'तंदूरी मशरूम', 'मशरूम टिक्का', 'તંદૂરી મશરૂમ', 'મશરૂમ ટિક્કા'], {
    main: 'mushroom', a: ['https://pipingpotcurry.com/tandoori-mushroom-tikka/', { mushroom: 340.2, onion: 160, black_pepper: 1, greek_yogurt: 120, ginger: 4.5, garlic: 6.38, lemon_juice: 15, red_chilli_dried: 1.54, turmeric: 1.5, coriander_powder: 1.8, besan: 3.8, salt: 6, bell_pepper: 150, fat: 10 }], b: ['https://hebbarskitchen.com/mushroom-tikka-recipe-tawa/', { yogurt: 122.5, besan: 11.6, turmeric: 0.75, red_chilli_dried: 0.77, coriander_powder: 0.9, cumin: 0.53, lemon_juice: 30, fat: 22.5, ginger: 1.25, garlic: 1.25, mushroom: 126, onion: 55, bell_pepper: 59.5, salt: null }],
    fat: oil(2), loss: 32, how: 'Mushrooms give up water: about a third goes (assumed).', whole: true, serve: [['skewer', { g: 90 }, '1 skewer', 'Assumed'], ['plate', { g: 180 }, '1 plate', 'Assumed']],
    note: 'About 10 g of brushing oil is counted in the first recipe.',
  }),
  pair('Tandoori gobi', T, ['tandoori gobi', 'gobi tikka', 'tandoori gobhi', 'tandoori gobi tikka', 'tandoori cauliflower', 'gobhi tikka', 'तंदूरी गोभी', 'તંદૂરી ગોબી'], {
    main: 'cauliflower', a: ['https://www.cookclickndevour.com/easy-gobi-tikka-recipe/', { cauliflower: 450, besan: 17.4, yogurt: 300, chilli_powder: 0.9, turmeric: 1.5, coriander_powder: 0.9, ginger: 1, fat: 13.5, salt: null }], b: ['https://www.archanaskitchen.com/recipe/tandoori-gobi-tikka-recipe', { cauliflower: 450, greek_yogurt: 160, chilli_powder: 0.9, turmeric: 1.5, coriander_powder: 1.8, besan: 17.4, salt: null, fat: 14 }],
    fat: oil(2), loss: 32, how: 'About a third goes in the oven (assumed).', whole: true, serve: [['piece', { g: 25 }, '1 floret', 'Assumed'], ['plate', { g: 180 }, '1 plate', 'Assumed']],
    note: 'Part of the marinade stays in the bowl: 300 g of the first recipe’s 2 cups of curd and 160 g of the second’s cup are counted.',
  }),
  pair('Tandoori aloo', T, ['tandoori aloo', 'aloo tikka', 'tandoori aloo tikka', 'bharwan aloo tandoori', 'tandoori potato', 'tandoori potatoes', 'तंदूरी आलू', 'તંદૂરી આલૂ'], {
    main: 'potato', a: ['https://pipingpotcurry.com/tandoori-aloo-tikka/', { potato: 453.6, black_pepper: 1, onion: 80, greek_yogurt: 120, fat: 13.6, ginger: 3, garlic: 4.25, red_chilli_dried: 1.54, turmeric: 1.5, coriander_powder: 1.8, salt: 6, besan: 5.8, bell_pepper: 150 }], b: ['https://greenbowl2soul.com/tandoori-aloo/', { potato: 1000, ginger: 7.5, garlic: 7.5, lemon_juice: 30, yogurt: 122.5, red_chilli_dried: 0.77, turmeric: 0.75, cumin: 2.1, coriander_powder: 5, besan: 5.8, fat: 20.4, salt: null }],
    fat: oil(2, 'mustard_oil'), loss: 24, how: GRILL, whole: true, serve: [['piece', { g: 45 }, '1 piece', 'Assumed'], ['plate', { g: 180 }, '1 plate', 'Assumed']],
  }),
  pair('Chicken angara', T, ['chicken angara', 'murgh angara', 'angara chicken', 'chicken angara masala', 'चिकन अंगारा', 'ચિકન અંગારા'], {
    a: ['https://www.whiskaffair.com/chicken-angara/', { chicken: 600, yogurt: 245, onion: 160, ginger: 15, garlic: 15, tomato: 90, red_chilli_dried: 13.63, turmeric: 3, salt: 12, coriander_powder: 5, chilli_powder: 1.8, cinnamon: 2, cumin: 2.1, fat: 78, cloves: 0.35, cardamom: 0.4 }],
    fat: oil(1.6, 'ghee'), loss: 20, how: 'About a fifth cooks off (assumed).', serve: bowl(),
    note: 'A kilo of chicken on the bone is counted as 600 g of meat, and the ½ cup of fried onions as 160 g of raw onion with its oil inside the recipe’s own.',
  }),
  pair('Paneer kali mirch', P, ['paneer kali mirch', 'kali mirch paneer', 'pepper paneer', 'black pepper paneer', 'paneer kalimirch', 'पनीर काली मिर्च', 'પનીર કાલી મિર્ચ'], {
    main: 'paneer', a: ['https://www.cookwithmanali.com/paneer-kali-mirch/', { fat: 29.4, onion: 150, ginger: 6, green_chilli: 4, cashews: 16, black_pepper: 6, yogurt: 60, coriander_powder: 0.9, cumin: 1.05, water: 180, salt: 4.5, cream: 45, paneer: 225 }], b: ['https://www.ruchiskitchen.com/paneer-kali-mirch/', { cardamom: 1, cloves: 0.3, cinnamon: 2, cumin: 1.58, yogurt: 245, paneer: 210, fat: 51.2, black_pepper: 2, onion: 150, ginger: 2, garlic: 2.8, green_chilli: 6, cashews: 8.6, lemon_juice: 11.25, coriander_powder: 2.25, chilli_powder: 0.9, turmeric: 1.5, coriander_leaves: 1, salt: null, tomato: 60, water: 100 }],
    fat: oil(1.7), loss: 18, how: 'About 18% cooks off (assumed).', serve: bowl(200),
  }),
  pair('Chicken kali mirch', T, ['chicken kali mirch', 'murgh kali mirch', 'kali mirch chicken', 'chicken kalimirch', 'black pepper chicken gravy', 'चिकन काली मिर्च', 'ચિકન કાલી મિર્ચ'], {
    main: 'chicken_breast', a: ['https://theyummydelights.com/chicken-kali-mirch/', { chicken_breast: 700, black_pepper: 5, cumin: 1.05, yogurt: 245, fat: 22.5, onion: 220, garlic: 45, ginger: 6, green_chilli: 4, cashews: 24, cardamom: 1.4, cloves: 0.5, cinnamon: 1, cream: 59.5, coriander_leaves: 2, salt: null, water: 100 }], b: ['https://sinfullyspicy.com/chicken-kali-mirch-with-gravy/', { chicken_thigh: 0, chicken_breast: 500, onion: 150, cashews: 18, yogurt: 61, cream: 60, garlic: 15, ginger: 8, lemon_juice: 22, black_pepper: 3, coriander_powder: 2.7, salt: 9, fat: 54, water: 180 }],
    fat: oil(1.7), loss: 20, how: 'About a fifth cooks off (assumed).', serve: bowl(), note: 'The second recipe’s boneless thighs are counted as breast.',
  }),
  pair('Karahi gosht', T, ['karahi gosht', 'kadhai gosht', 'kadai gosht', 'gosht karahi', 'mutton karahi', 'mutton kadai', 'mutton kadhai', 'lamb karahi', 'peshawari karahi', 'namkeen gosht karahi', 'कड़ाही गोश्त', 'કડાઈ ગોશ્ત'], {
    main: 'goat', a: ['https://www.whiskaffair.com/peshawari-kadhai-gosht/', { tomato: 550, fat: 102.5, goat: 740, salt: 12, green_chilli: 22, ginger: 4, garlic: 5.6, coriander_leaves: 2 }], b: ['https://nishkitchen.com/lamb-karahi-video/', { ginger: 6, garlic: 9, green_chilli: 25, fat: 27.2, onion: 160, goat: 1000, turmeric: 1.5, cumin: 2.1, coriander_powder: 1.8, black_pepper: 1.15, chilli_powder: 0.9, tomato: 270, yogurt: 30.63, coriander_leaves: 2, salt: null, water: 100 }],
    fat: oil(1.6, 'ghee'), loss: 32, how: 'Cooked down hard: about a third goes (assumed).', serve: bowl(200),
    note: 'The first recipe’s 2 pounds of goat on the bone is counted as 740 g of meat.',
  }),
];
