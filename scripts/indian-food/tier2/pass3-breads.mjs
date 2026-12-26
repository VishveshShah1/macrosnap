// Tier 2, third pass (2026-12-26): stuffed and mixed-dough parathas and puris the list had missed. Two home recipes
// averaged (two-recipes.mjs). "Ghee or oil for roasting" is counted at 1 teaspoon (4.5 g) a paratha, heavy twice that.
import { pair, takesUp, friedRange } from '../two-recipes.mjs';

const B = 'Breads';
const PAN = (n) => ({ type: 'ghee', g: Math.round(4.5 * n * 10) / 10, heavy_factor: 2 });
const TSP = 'Cooking fat assumed at 1 teaspoon a paratha.';
const PURI = { cite: 'Murthy et al. 2015, puri: 27.8% water, oil taken up 6.5–14.5% of the eaten weight' };
const puri = takesUp(6.5, 8, 14.5);

export const DISHES = [
  pair('Methi paratha', B, ['methi paratha', 'methi ka paratha', 'methi parantha', 'fenugreek paratha', 'methi na paratha', 'मेथी पराठा', 'મેથી પરાઠા'], {
    main: 'atta', a: ['https://www.funfoodfrolic.com/aloo-methi-paratha/', { atta: 240, methi_leaves: 30, besan: 5.8, turmeric: 3, chilli_powder: 1.8, cumin: 2.1, salt: 6, yogurt: 61.25, ghee_in_dough: 13, ginger: 2, water: 80 }], b: ['https://simpleindianmeals.com/methi-paratha/', { methi_leaves: 60, atta: 390, garlic: 10.5, chilli_powder: 1.8, turmeric: 1.5, coriander_powder: 1.8, fennel_seed: 2, salt: 6, oil_in_base_sunflower: 27.2, water: 220 }],
    fat: PAN(6), moisture: 32, how: 'Assumed 32% water, as thepla (33.5%).', serve: [['paratha', 1 / 6, '1 paratha']], note: TSP,
  }),
  pair('Palak paratha', B, ['palak paratha', 'palak ka paratha', 'spinach paratha', 'palak parantha', 'palak na paratha', 'पालक पराठा', 'પાલક પરાઠા'], {
    main: 'atta', a: ['https://www.whiskaffair.com/palak-paratha-recipe/', { atta: 240, spinach: 200, ginger: 2, green_chilli: 6.2, salt: 6, oil_in_base_sunflower: 9, chilli_powder: 3.6 }], b: ['https://vegecravings.com/palak-paratha-recipe/', { spinach: 250, atta: 240, fennel_seed: 2, salt: 6, green_chilli: 4, oil_in_base_sunflower: 14 }],
    fat: PAN(8), moisture: 36, how: 'Assumed 36% water: a moister dough than thepla from the spinach.', serve: [['paratha', 1 / 8, '1 paratha', 'vegecravings.com: 8 from the same flour']], note: TSP,
  }),
  pair('Dal paratha', B, ['dal paratha', 'dal ka paratha', 'chana dal paratha', 'leftover dal paratha', 'dal parantha', 'दाल पराठा', 'દાળ પરાઠા'], {
    main: 'atta', a: ['https://sinfullyspicy.com/stuffed-chana-dal-paratha/', { chana_dal: 150, water: 280, turmeric: 0.75, salt: 6, chilli_powder: 0.9, green_chilli: 8, coriander_leaves: 2, atta: 240 }], b: ['https://www.indianveggiedelight.com/dal-paratha/', { atta: 120, ginger: 1, cumin: 1.05, turmeric: 0.75, chilli_powder: 1.8, oil_in_base_sunflower: 14, water: 80, salt: null, chana_dal: 52 }],
    fat: PAN(8), moisture: 36, how: 'Assumed 36% water, as other stuffed parathas.', serve: [['paratha', 1 / 8, '1 paratha']], note: TSP,
  }),
  pair('Ajwain paratha', B, ['ajwain paratha', 'ajwain ka paratha', 'ajmo paratha', 'carom seed paratha', 'namak ajwain paratha', 'jeera paratha', 'अजवाइन पराठा', 'અજમા પરાઠા'], {
    main: 'atta', a: ['https://www.whiskaffair.com/ajwain-paratha-recipe/', { atta: 240, oil_in_base_sunflower: 4.5, salt: 6 }], b: ['https://www.jcookingodyssey.com/ajwain-paratha-flakey-indian-pan-fried/', { atta: 120, salt: 3 }],
    fat: PAN(8), moisture: 30, how: 'Assumed 30% water, as plain paratha.', serve: [['paratha', 1 / 8, '1 paratha', 'jcookingodyssey.com: 4 from half the flour']], note: TSP,
  }),
  pair('Cheese paratha', B, ['cheese paratha', 'cheese stuffed paratha', 'cheese onion paratha', 'cheese parantha', 'चीज़ पराठा', 'ચીઝ પરાઠા'], {
    main: 'atta', a: ['https://pipingpotcurry.com/cheese-paratha/', { atta: 240, salt: 4.5, water: 180, cheese_processed: 169.5, onion: 80, green_chilli: 6, coriander_leaves: 2, chilli_powder: 0.9 }], b: ['https://simpleindianmeals.com/cheese-paratha/', { atta: 360, water: 210, salt: 6, cheese_processed: 339, onion: 160, chilli_powder: 0.9, coriander_leaves: 4, cumin: 2.1, green_chilli: 8 }],
    fat: PAN(8), moisture: 34, how: 'Assumed 34% water, a little less than aloo paratha.', serve: [['paratha', 1 / 8, '1 paratha']], note: TSP + ' Counted as processed cheese.',
  }),
  pair('Mix veg paratha', B, ['mix veg paratha', 'veg paratha', 'vegetable paratha', 'mixed vegetable paratha', 'mix paratha', 'मिक्स वेज पराठा', 'વેજ પરાઠા'], {
    main: 'atta', a: ['https://www.vegrecipesofindia.com/vegetable-paratha-recipe/', { atta: 300, cauliflower: 100, carrot: 100, potato: 100, spinach: 100, green_beans: 49.5, peas: 36.25, green_chilli: 6, ginger: 1, coriander_powder: 1.8, cumin: 2.1, chilli_powder: 0.9, turmeric: 0.75, salt: 9, oil_in_base_sunflower: 14, water: 60 }], b: ['https://www.spiceupthecurry.com/vegetable-paratha-recipe/', { potato: 75, peas: 72.5, carrot: 32, cauliflower: 26.75, green_beans: 25, black_pepper: 1, coriander_leaves: 4, green_chilli: 4, ginger: 2, atta: 180, turmeric: 0.75, chilli_powder: 1.8, coriander_powder: 1.8, sesame: 6, water: 12.5, bell_pepper: 27, salt: null }],
    fat: PAN(15), moisture: 41, how: 'Assumed 41% water: a third of the dough is boiled vegetables.', whole: true, serve: [['paratha', 1 / 15, '1 paratha'], ['large paratha', 1 / 9, '1 large paratha', 'Assumed']], note: TSP,
  }),
  pair('Matar paratha', B, ['matar paratha', 'mattar paratha', 'matar ka paratha', 'peas paratha', 'vatana paratha', 'matar parantha', 'मटर पराठा', 'વટાણા પરાઠા'], {
    main: 'atta', a: ['https://www.jeyashriskitchen.com/gobi-matar-paratha-recipe/', { atta: 120, chilli_powder: 3.6, oil_in_base_sunflower: 4, peas: 180, cumin: 1.58, coriander_powder: 0.9, salt: null }], b: ['https://www.cookwithmanali.com/matar-paratha/', { atta: 120, salt: null, oil_in_base_sunflower: 6.8, peas: 145, garlic: 6, cumin: 1.05, chilli_powder: 0.23, water: null }],
    fat: PAN(5), moisture: 38, how: 'Assumed 38% water, as aloo paratha.', whole: true, serve: [['paratha', 1 / 5, '1 paratha']],
    note: TSP + ' The recipe is for cauliflower and peas; the same weight of filling (180 g) is counted as all peas.',
  }),
  pair('Egg paratha', B, ['egg paratha', 'anda paratha', 'egg roti', 'egg lachha paratha', 'mutta parotta', 'अंडा पराठा', 'ઈંડા પરાઠા'], {
    a: ['https://simpleindianmeals.com/egg-paratha/', { egg: 220, onion: 80, tomato: 90, fat: 14, atta: 70, water: 32, salt: null }],
    fat: { type: 'sunflower_oil', heavy_factor: 1.8 }, moisture: 58, how: 'Assumed 58% water: a two-egg omelette with onion and tomato on a wheat roti.', whole: true, serve: [['paratha', 1 / 2, '1 egg paratha (2 eggs)']],
    note: 'The recipe’s two ready rotis are counted as 35 g of atta each.',
  }),
  pair('Mughlai paratha', B, ['mughlai paratha', 'moglai porota', 'mughlai porota', 'moghlai paratha', 'baida roti', 'baida paratha', 'মোগলাই পরোটা', 'मुगलई पराठा'], {
    a: ['https://www.nehascookbook.com/veg-mughlai-paratha-how-to-make-mughlai-paratha-moglai-porota/', { atta: 120, maida: 125, oil_in_dough_sunflower: 27, water: 120, onion: 80, ginger: 7.5, garlic: 7.5, green_chilli: 8, carrot: 64, cabbage: 80, bell_pepper: 74.5, chilli_powder: 1.8, coriander_powder: 1.8, turmeric: 0.75, cumin: 1.05, salt: null, paneer: 100 }],
    fat: takesUp(6.5, 9, 14.5), moisture: 38, how: 'Assumed 38% water: a thin fried parcel of vegetables and paneer.', serve: [['paratha', 1 / 6, '1 paratha']],
    note: 'The frying oil is puri’s uptake. This is the paneer and vegetable kind; an egg or keema one has more protein.', src: [PURI],
  }),
  pair('Palak puri', B, ['palak puri', 'palak poori', 'palak ki puri', 'spinach puri', 'palak ni puri', 'पालक पूरी', 'પાલક પૂરી'], {
    main: 'atta', a: ['https://www.vegrecipesofindia.com/palak-puri-recipe/', { spinach: 100, water: 60, ginger: 6, green_chilli: 4, atta: 240 }], b: ['https://vegecravings.com/palak-puri/', { spinach: 120, atta: 240, besan: 23, salt: 6 }],
    fat: puri, moisture: 29, how: 'Lab puri has 27.8% water (Murthy et al. 2015); the spinach adds a little.', serve: [['puri', 1 / 18, '1 puri']], src: [PURI],
  }),
  pair('Masala puri', B, ['masala puri', 'masala poori', 'methi puri', 'methi poori', 'methi ni puri', 'tikhi puri', 'masala wali puri', 'spicy puri', 'मसाला पूरी', 'मेथी पूरी', 'મસાલા પૂરી', 'મેથી ની પૂરી', 'તીખી પૂરી'], {
    main: 'atta', a: ['https://www.subbuskitchen.com/masala-poori-recipe/', { atta: 180, besan: 17.4, semolina: 15.66, turmeric: 0.4, salt: 6, coriander_powder: 1.8, chilli_powder: 1.8, oil_in_dough_sunflower: 14 }], b: ['https://sinfullyspicy.com/garlic-methi-poori/', { atta: 123, semolina: 31.31, garlic: 12.75, methi_leaves: 15, coriander_leaves: 2, cumin: 1.05, chilli_powder: 1.35, turmeric: 1.5, salt: 3, oil_in_dough_sunflower: 14, water: 82.5 }],
    fat: puri, moisture: 27, how: 'Lab puri has 27.8% water (Murthy et al. 2015).', serve: [['puri', { g: 21 }, '1 puri', 'Assumed']], src: [PURI],
  }),
  pair('Kuttu ki puri', B, ['kuttu ki puri', 'kuttu puri', 'kuttu ki poori', 'buckwheat puri', 'kuttu paratha', 'kuttu ka paratha', 'vrat ki puri', 'falahari puri', 'कुट्टू की पूरी', 'કુટ્ટુ ની પૂરી'], {
    main: 'buckwheat_flour', a: ['https://www.cookwithmanali.com/kuttu-ki-puri/', { water: 180, salt: 3, oil_in_dough_sunflower: 5, buckwheat_flour: 260 }], b: ['https://maayeka.com/2018/10/kuttu-ki-poori.html', { buckwheat_flour: 120, potato: 125, cumin: 1.05, salt: 1.5, chilli_powder: 0.6, oil_in_dough_sunflower: 4.5, coriander_leaves: 2 }],
    fat: puri, moisture: 32, how: 'Assumed 32% water: puri with boiled potato in the dough.', serve: [['puri', 1 / 14, '1 puri']], whole: true, src: [PURI],
  }),
];
