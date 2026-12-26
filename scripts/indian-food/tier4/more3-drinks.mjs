// Tier 4, third 2026-12-26 round: shakes, juices and health drinks. Two home recipes averaged (two-recipes.mjs) where
// two were found; strained juices come from their USDA rows.
import { COOK, off, pair } from '../two-recipes.mjs';

const D = 'Drinks';
const glass = (g = 250) => [['glass', { g }, `1 glass (${g} ml)`, 'Assumed'], ['large glass', { g: Math.round(g * 1.4) }, '1 large glass (350 ml)', 'Assumed']];
const cold = { cold: true, fat: null, loss: 0, how: 'Blended cold: nothing cooks off. Ice is not counted.' };
const WHOLE = 'Counted unstrained: straining takes out most of the fibre and a little of the sugar.';
const usda = (cite) => ({ cite: `USDA FoodData Central, ${cite}` });
const simple = (name, aliases, { batch, water = 0, note, src, serve = glass(), whole, refined, id }) => ({
  id: id ?? name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), name, aliases, group: D,
  processing: whole ? 'whole' : 'processed', refined_carbs: !!refined, batch: batch.map((b) => [...b, 'none']), cook: COOK(false), fat: null,
  yield: { water_g: water, loss_pct: 0, how: 'As poured.' }, servings: serve.map(([unit, amount, label, source]) => ({ unit, label, g: amount.g, source })),
  ...(note ? { estimated: note } : {}), sources: src,
});

export const DISHES = [
  // ---- shakes
  pair('Papaya shake', D, ['papaya shake', 'papaya milkshake', 'papaya milk shake', 'papita shake', 'papaya smoothie', 'papaiya shake', 'पपीता शेक', 'પપૈયા શેક'], {
    main: 'papaya', a: ['https://www.blendwithspices.com/papaya-milkshake-recipe/', { papaya: 145, milk: 244, sugar: 19 }], b: ['https://www.mygingergarlickitchen.com/papaya-shake/', { papaya: 363, milk: 610, sugar: 38 }], ...cold, serve: glass(),
    note: 'Without the second recipe’s ice cream, rose syrup and nuts.',
  }),
  pair('Avocado shake', D, ['avocado shake', 'avocado milkshake', 'avocado milk shake', 'butter fruit juice', 'butter fruit milkshake', 'butter fruit shake', 'avocado smoothie', 'एवोकाडो शेक', 'એવોકાડો શેક'], {
    main: 'avocado', a: ['https://chitrasfoodbook.com/avocado-milkshake-butter-fruit-juice/', { avocado: 75, milk: 488, sugar: 19 }], b: ['https://www.vegrecipesofindia.com/avocado-milkshake-recipe', { avocado: 150, milk: 244, sugar: 42 }], ...cold, serve: glass(),
    note: 'An avocado’s flesh is counted as 150 g. The second recipe’s almond milk is counted as cow’s milk.',
  }),
  pair('Anjeer shake', D, ['anjeer shake', 'anjeer milkshake', 'fig milkshake', 'fig shake', 'anjeer milk shake', 'anjeer badam shake', 'अंजीर शेक', 'અંજીર શેક'], {
    main: 'dry_figs', a: ['https://thecurrymommy.com/fig-and-cashew-milkshake/', { dry_figs: 17, cashews: 24, sugar: 13, milk: 237 }], b: ['https://pipingpotcurry.com/fig-banana-smoothie/', { dry_figs: 34, banana: 0, milk: 183 }], ...cold, serve: glass(), note: 'The second recipe’s banana is left out.',
  }),
  pair('Badam shake', D, ['badam shake', 'badam milkshake', 'almond milkshake', 'almond shake', 'badam milk shake', 'बादाम शेक', 'બદામ શેક'], {
    main: 'milk', a: ['https://www.mygingergarlickitchen.com/badam-milkshake/', { almonds: 36, cornstarch: 5, milk: 1037, sugar: 95 }], b: ['https://www.cookclickndevour.com/badam-shake-recipe/', { milk: 488, sugar: 38, almonds: 4 }], cold: true, fat: null, loss: 8, how: 'The milk is simmered first: about 8% boils off (assumed).', serve: glass(),
  }),
  pair('Peanut butter shake', D, ['peanut butter shake', 'peanut butter milkshake', 'peanut butter smoothie', 'peanut butter banana shake', 'peanut butter banana smoothie', 'पीनट बटर शेक', 'પીનટ બટર શેક'], {
    main: 'milk', a: ['https://www.vidhyashomecooking.com/peanut-butter-banana-smoothie/', { banana: 118, peanut_butter: 11, sugar: 4, milk: 244 }], b: ['https://www.ruchikrandhap.com/peanut-butter-banana-smoothie/', { milk: 366, yogurt: 31, peanut_butter: 16, banana: 200, sugar: 8 }], ...cold, serve: glass(), note: 'With banana, as both recipes make it.',
  }),
  pair('Dry fruit shake', D, ['dry fruit shake', 'dry fruit milkshake', 'dry fruits milkshake', 'dry fruits shake', 'kaju badam shake', 'mewa shake', 'kaju anjeer shake', 'ड्राई फ्रूट शेक', 'ડ્રાયફ્રૂટ શેક'], {
    main: 'milk', a: ['https://www.sizzlingtastebuds.com/dry-fruits-milkshake-healthy-milkshake/', { almonds: 25, dry_figs: 25, raisins: 25, milk: 254, pistachios: 1, vanilla_ice: 130 }],
    b: ['https://www.jeyashriskitchen.com/mango-dry-fruit-milkshake/', { almonds: 16, dates: 60, milk: 366 }], ...cold, serve: glass(), note: 'The second recipe’s mango is left out.',
  }),
  pair('Apple shake', D, ['apple shake', 'apple milkshake', 'apple milk shake', 'apple smoothie', 'seb shake', 'safarjan shake', 'एप्पल शेक', 'સફરજન શેક'], {
    main: 'apple_raw', a: ['https://www.cookclickndevour.com/apple-milkshake/', { apple_raw: 400, milk: 610, sugar: 25, almonds: 18 }], b: ['https://simpleindianmeals.com/apple-smoothie/', { milk: 732, apple_raw: 250, dates: 74 }], ...cold, serve: glass(), note: 'A large apple, peeled and cored, is counted as 200 g.',
  }),
  pair('Cold coco', D, ['cold coco', 'cold cocoa', 'surti cold coco', 'cold cocoa milkshake', 'chocolate milk', 'chocolate milkshake', 'chocolate shake', 'cold chocolate', 'coco shake', 'कोल्ड कोको', 'चॉकलेट मिल्क', 'કોલ્ડ કોકો'], {
    a: ['https://www.cooking4allseasons.com/?p=32897', { milk: 614, sugar: 50, dark_chocolate: 75, cocoa: 11, cornstarch: 16 }], main: 'milk', cold: true, fat: null, loss: 6, how: 'The milk is boiled and thickened: about 6% boils off (assumed).', refined: true, serve: glass(),
  }),
  simple('Masala coke', ['masala coke', 'masala thums up', 'masala cola', 'masala soda cola', 'masala pepsi', 'मसाला कोक', 'મસાલા કોક'], { batch: [['sugar', 26.5], ['lemon_juice', 5], ['salt', 1.2]], water: 250, refined: true, src: [off('8901764042300', 'Thums Up', '42 kcal, 10.6 g carbohydrate')], serve: [['glass', { g: 283 }, '1 glass (250 ml)', 'Assumed']], note: 'A glass of cola with lemon, chaat masala and black salt: the lemon and salt are assumed.' }),
  // ---- juices
  simple('Carrot juice', ['carrot juice', 'gajar juice', 'gajar ka juice', 'gajar ka ras', 'gajar no juice', 'गाजर का जूस', 'ગાજરનો જ્યુસ'], { batch: [['carrot_juice', 250]], whole: true, src: [usda('Carrot juice, canned')], note: 'Strained and without sugar.' }),
  simple('Pineapple juice', ['pineapple juice', 'ananas juice', 'ananas ka juice', 'ananas no juice', 'अनानास का जूस', 'અનાનસ નો જ્યુસ'], { batch: [['pineapple_juice', 250]], whole: true, src: [usda('Pineapple juice, canned or bottled, unsweetened')], note: 'Without added sugar.' }),
  simple('Grape juice', ['grape juice', 'angoor ka juice', 'angur juice', 'draksh juice', 'kala angoor juice', 'angoor ka ras', 'अंगूर का जूस', 'દ્રાક્ષ નો જ્યુસ'], { batch: [['grape_juice', 250]], whole: true, src: [usda('Grape juice, canned or bottled, unsweetened')], note: 'Without added sugar.' }),
  simple('Apple juice', ['apple juice', 'seb ka juice', 'safarjan no juice', 'seb juice', 'appy', 'appy fizz', 'real apple juice', 'सेब का जूस', 'સફરજન નો જ્યુસ'], { batch: [['apple_juice', 250]], whole: true, src: [usda('Apple juice, canned or bottled, unsweetened')], note: 'Without added sugar.' }),
  pair('ABC juice', D, ['abc juice', 'apple beetroot carrot juice', 'beetroot juice', 'beetroot carrot juice', 'carrot beetroot juice', 'beet juice', 'chukandar juice', 'beet no juice', 'चुकंदर का जूस', 'બીટ નો જ્યુસ'], {
    main: ['apple_raw', 'beetroot', 'carrot'], a: ['https://www.sharmispassions.com/abc-juice-apple-beetroot-carrot-juice/', { apple_raw: 182, beetroot: 41, carrot: 72, lemon_juice: 5, water: 120 }], b: ['https://www.cookclickndevour.com/beetroot-juice/', { beetroot: 328, carrot: 50, sugar: 13, lemon_juice: 30, water: 120 }], ...cold, whole: true, serve: glass(), note: `An apple is counted as 182 g. The water is assumed. ${WHOLE}`,
  }),
  pair('Guava juice', D, ['guava juice', 'amrud juice', 'peru juice', 'jamfal juice', 'jamfal no juice', 'pink guava juice', 'अमरूद का जूस', 'જામફળ નો જ્યુસ'], {
    main: 'guava', a: ['https://www.vegrecipesofindia.com/guava-juice-recipe/', { guava: 500, water: 480, sugar: 38 }], ...cold, serve: glass(), note: WHOLE,
  }),
  pair('Lauki juice', D, ['lauki juice', 'lauki ka juice', 'dudhi juice', 'dudhi no juice', 'bottle gourd juice', 'ghiya juice', 'doodhi juice', 'लौकी का जूस', 'દૂધીનો જ્યુસ'], {
    main: 'bottle_gourd', a: ['https://www.spiceupthecurry.com/lauki-juice-recipe-bottle-gourd-juice/', { bottle_gourd: 174, mint: 6, coriander_leaves: 4, lemon_juice: 15, salt: 2, water: 360 }], b: ['https://gosumitup.com/lauki-ka-ras-bottle-gourd-or-ghiya-juice-recipe', { bottle_gourd: 500, lemon_juice: 30, salt: 1.5, water: 120 }], ...cold, whole: true, serve: glass(), note: `The second recipe’s medium lauki is counted as 500 g. ${WHOLE}`,
  }),
  pair('Karela juice', D, ['karela juice', 'karela ka juice', 'bitter gourd juice', 'karela no juice', 'karela jamun juice', 'करेले का जूस', 'કારેલાનો જ્યુસ'], {
    main: 'bitter_gourd', a: ['https://www.archanaskitchen.com/recipe/bitter-gourd-juice-recipe-karela-juice', { bitter_gourd: 200, ginger: 5, lemon_juice: 10, salt: 1.5, water: 300 }], ...cold, whole: true, serve: [['shot', { g: 100 }, '1 small glass (100 ml)', 'Assumed'], ['glass', { g: 200 }, '1 glass (200 ml)', 'Assumed']], note: `Two karelas are counted as 200 g without seeds; the water is assumed. ${WHOLE}`,
  }),
  pair('Jamun juice', D, ['jamun juice', 'jamun shots', 'jamun shot', 'jamun sharbat', 'jambu juice', 'जामुन का जूस', 'જાંબુ નો જ્યુસ'], {
    main: 'jamun', a: ['https://www.vegrecipesofindia.com/jamun-shots/', { jamun: 160, water: 120, sugar: 13, salt: 1.5, lemon_juice: 15 }], ...cold, serve: [['shot', { g: 60 }, '1 shot (60 ml)', 'The recipe makes 5'], ['glass', { g: 200 }, '1 glass (200 ml)', 'Assumed']], note: 'A fifth of the fruit’s weight is counted as stones.',
  }),
  simple('Imli sharbat', ['imli sharbat', 'imli ka sharbat', 'imli juice', 'tamarind juice', 'tamarind drink', 'imli pani', 'amlana', 'aamli nu pani', 'इमली का शरबत', 'આમલી નું શરબત'], { batch: [['tamarind_nectar', 250]], refined: true, src: [usda('Tamarind nectar, canned')], note: 'Sweet tamarind drink, about 14% sugar.' }),
  // ---- health drinks
  pair('Ragi ambli', D, ['ragi ambli', 'ambli', 'salted ragi malt', 'ragi koozh', 'koozh', 'kezhvaragu koozh', 'ragi buttermilk', 'रागी अंबली', 'রাগি আম্বলি', 'கேழ்வரகு கூழ்'], {
    main: 'ragi_flour', a: ['https://myfoodstory.com/ragi-ambli/', { ragi_flour: 15, yogurt: 123, onion: 20, coriander_leaves: 2, salt: 2, water: 360 }], b: ['https://www.whiskaffair.com/salted-ragi-kanji-recipe/', { ragi_flour: 30, yogurt: 300, onion: 20, salt: 6, water: 1620 }], fat: null, loss: 6, how: 'About 6% boils off (assumed).', whole: true, serve: glass(),
    note: 'The second recipe’s buttermilk is counted as one part curd to three of water.',
  }),
  pair('Barley water', D, ['barley water', 'jau ka pani', 'jau pani', 'barley drink', 'jav nu pani', 'barley kanji', 'जौ का पानी', 'જવ નું પાણી', 'பார்லி தண்ணீர்'], {
    main: 'barley', a: ['https://www.vegrecipesofindia.com/barley-water-recipe/', { barley: 50, sugar: 38, lemon_juice: 15, water: 1200 }], b: ['https://healthy-indian.com/recipes/barley-water-a-nutritious-drink/', { barley: 92, water: 1080, salt: 1 }], add: { barley: 15 }, fat: null, loss: 20, how: 'Simmered: about a fifth boils off (assumed).', serve: glass(),
    note: 'Strained: 30% of the barley is counted as staying in the water (assumed). Half the first recipe’s sugar.',
  }),
  simple('Jeera water', ['jeera water', 'jeera pani', 'cumin water', 'ajwain water', 'ajwain pani', 'jeeru nu pani', 'methi water', 'methi pani', 'saunf water', 'saunf pani', 'dhania water', 'jeeraga thanni', 'जीरा पानी', 'अजवाइन पानी', 'જીરા પાણી'], { batch: [['cumin', 0.5]], water: 240, whole: true, src: [usda('Spices, cumin seed')], serve: [['glass', { g: 240 }, '1 glass (240 ml)', 'Assumed']], note: 'Water strained off a teaspoon of seeds: about a quarter of them is counted (assumed).' }),
  pair('Falsa sharbat', D, ['falsa sharbat', 'phalsa sharbat', 'falsa juice', 'phalsa juice', 'phalsa ka sharbat', 'false ka sharbat', 'phalse ka sharbat', 'falsa no sharbat', 'falsa sherbet', 'phalsa sherbet', 'फालसा शरबत', 'फालसे का शरबत', 'ફાલસા શરબત', 'ફાલસાનું શરબત'], {
    main: 'blackberries', a: ['https://www.tashasartisanfoods.com/blog/wprm_print/11110', { blackberries: 500, sugar: 150, water: 1000, salt: 6 }], b: ['https://herbivorecucina.com/falsa-sharbat-phalsa-juice/', { blackberries: 290, sugar: 50, water: 480, salt: 6, lemon_juice: 24, cumin: 1.6, black_pepper: 1.7 }], ...cold, serve: glass(),
    note: 'Lower confidence: USDA has no phalsa, so blackberries stand in, and nothing is taken off for the strained seeds. Two cups of berries are counted as 290 g.',
  }),
];
