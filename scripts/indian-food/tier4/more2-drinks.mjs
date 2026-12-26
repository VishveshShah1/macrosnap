// Tier 4, second 2026-12-26 round: teas, milk drinks, shakes, juices, kulfis and soft drinks the list still missed. Two
// home recipes averaged (two-recipes.mjs) where two were found; bottled drinks come from their labels.
import { COOK, pair, off } from '../two-recipes.mjs';

const D = 'Drinks', M = 'Mithai and sweets';
const glass = (g = 250) => [['glass', { g }, '1 glass (250 ml)', 'Assumed'], ['large glass', { g: Math.round(g * 1.4) }, '1 large glass (350 ml)', 'Assumed']];
const cup = (g = 150) => [['cup', { g }, '1 cup (150 ml)', 'Assumed'], ['mug', { g: 240 }, '1 mug (240 ml)', 'Assumed']];
const cold = { cold: true, fat: null, loss: 0, how: 'Blended cold: nothing cooks off. Ice is not counted.' };
const usda = (what) => ({ cite: `USDA FoodData Central, ${what}` });

/** A drink of one or two foods, set by a label or a plain USDA food. */
const simple = (name, aliases, { batch, water = 0, note, src, serve, whole, refined, id }) => ({
  id: id ?? name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), name, aliases, group: D,
  processing: whole ? 'whole' : 'processed', refined_carbs: !!refined, batch: batch.map((b) => [...b, 'none']), cook: COOK(false), fat: null,
  yield: { water_g: water, loss_pct: 0, how: 'As poured.' },
  servings: serve.map(([unit, amount, label, source]) => ({ unit, label, g: amount.g, source })),
  ...(note ? { estimated: note } : {}), sources: src,
});
const bottle = [['small bottle', { g: 250 }, '1 small bottle (250 ml)', 'Assumed'], ['can', { g: 330 }, '1 can (330 ml)', 'Assumed'], ['bottle', { g: 600 }, '1 bottle (600 ml)', 'Assumed']];

export const DISHES = [
  pair('Adrak chai', D, ['adrak chai', 'ginger tea', 'ginger chai', 'adrak wali chai', 'aadu vali cha', 'inji tea', 'kadak chai', 'cutting chai', 'अदरक वाली चाय', 'અદરક ચા', 'આદુ વાળી ચા'], {
    main: 'water', a: ['https://simpleindianmeals.com/ginger-tea/', { water: 150, ginger: 5, sugar: 16.8, milk: 244 }], b: ['https://ministryofcurry.com/ginger-chai/', { water: 300, ginger: 5, milk: 122, sugar: 8.4 }], fat: null, loss: 12, how: 'About 12% boils off (assumed).', refined: true, serve: cup(),
    note: 'With milk and sugar. The second recipe’s water is cut to 300 g: it is boiled down by half.',
  }),
  pair('Elaichi chai', D, ['elaichi chai', 'elaichi tea', 'cardamom tea', 'cardamom chai', 'ilaichi chai', 'elchi vali cha', 'इलायची चाय', 'એલચી ચા'], {
    main: 'milk', a: ['https://www.jcookingodyssey.com/cardamom-chai/', { cardamom: 5.8, water: 60, milk: 244, sugar: 6.3 }], b: ['https://happietrio.com/how-to-make-ginger-cardamom-tea/', { milk: 488, ginger: 4, cardamom: 0.6, sugar: 12.6 }], fat: null, loss: 12, how: 'About 12% boils off (assumed).', refined: true, serve: cup(), note: 'A milky kind: both recipes use far more milk than water.',
  }),
  simple('Black tea', ['black tea', 'kali chai', 'plain tea', 'tea without milk', 'kali cha', 'liquor tea', 'लाल चाय', 'काली चाय', 'બ્લેક ટી'], { batch: [['tea_brewed', 240]], whole: true, src: [usda('Beverages, tea, black, brewed')], serve: cup(), note: 'No sugar: a teaspoon adds 16 kcal.' }),
  simple('Green tea', ['green tea', 'hari chai', 'green tea without sugar', 'tulsi green tea', 'ग्रीन टी', 'ગ્રીન ટી'], { batch: [['brewed_green_tea', 240]], whole: true, src: [usda('Beverages, tea, green, brewed')], serve: cup(), note: 'No sugar or honey: a teaspoon adds 16 to 21 kcal.' }),
  pair('Lemon tea', D, ['lemon tea', 'nimbu chai', 'nimbu ki chai', 'lemon chai', 'lemon ginger tea', 'lebu cha', 'limbu vali cha', 'लेमन टी', 'नींबू की चाय', 'લેમન ટી'], {
    main: 'water', a: ['https://www.whiskaffair.com/lemon-tea-recipe/', { water: 480, lemon_juice: 10, honey: 14 }], b: ['https://rakskitchen.net/ginger-lemon-tea-steep-tea/', { water: 240, ginger: 3, lemon_juice: 5, sugar: 12.6 }], fat: null, loss: 5, how: 'About 5% boils off (assumed).', refined: true, serve: cup(), note: 'Sweetened, as in both recipes.',
  }),
  simple('Black coffee', ['black coffee', 'kali coffee', 'coffee without milk', 'americano', 'plain coffee', 'ब्लैक कॉफी', 'બ્લેક કોફી'], { batch: [['coffee_brewed', 240]], whole: true, src: [usda('Beverages, coffee, brewed')], serve: cup(), note: 'No sugar: a teaspoon adds 16 kcal.' }),
  pair('Coffee with milk', D, ['coffee', 'milk coffee', 'hot coffee', 'coffee with milk', 'nescafe', 'instant coffee with milk', 'coffee with milk and sugar', 'beaten coffee', 'phenti hui coffee', 'कॉफी', 'કોફી', 'nescafe coffee'], {
    main: 'milk', a: ['https://www.vegrecipesofindia.com/hot-coffee-recipe-cafe-style/', { milk: 244, water: 44, coffee_instant: 1.5, sugar: 19 }], b: ['https://sharmispassions.com/beaten-coffee-recipe', { milk: 366, water: 30, coffee_instant: 3, sugar: 38 }], fat: null, loss: 6, how: 'About 6% boils off (assumed).', refined: true, serve: cup(), note: 'Beaten coffee as in the two recipes, with 1½ to 2 tablespoons of sugar a cup; each teaspoon less takes off 16 kcal.',
  }),
  pair('Kesar milk', D, ['kesar milk', 'kesar doodh', 'saffron milk', 'kesar wala doodh', 'kesari doodh', 'kesar dudh', 'kungumapoo paal', 'केसर दूध', 'કેસર દૂધ'], {
    main: 'milk', a: ['https://www.cookclickndevour.com/saffron-milk-recipe/', { milk: 732, sugar: 12.6 }], b: ['https://www.sharmispassions.com/saffron-milk-recipe/', { milk: 244, sugar: 8.4 }], fat: null, loss: 6, how: 'About 6% boils off (assumed).', serve: glass(220),
  }),
  pair('Masala milk', D, ['masala milk', 'masala doodh', 'masala dudh', 'dry fruit milk', 'sharad purnima milk', 'masala paal', 'मसाला दूध', 'મસાલા દૂધ'], {
    main: 'milk', a: ['https://www.sharmispassions.com/masala-milk/', { milk: 488, sugar: 25.2, black_pepper: 0.2, cinnamon: 0.5, cloves: 0.14, cardamom: 0.2, cashews: 9.6, almonds: 7.2, pistachios: 5.6 }], b: ['https://www.vegrecipesofindia.com/masala-milk-recipe/', { almonds: 12, cashews: 16, pistachios: 10.5, cardamom: 0.8, cloves: 0.2, milk: 732, nutmeg: 0.6, sugar: 44.1 }], fat: null, loss: 12, how: 'Simmered: about 12% boils off (assumed).', serve: glass(220),
  }),
  simple('Bournvita milk', ['bournvita', 'bournvita milk', 'bournvita doodh', 'milk with bournvita', 'boost', 'boost milk', 'complan', 'milo', 'chocolate malt milk', 'बोर्नविटा', 'બોર્નવિટા'], {
    batch: [['milk', 220], ['malt_drink_chocolate', 20]], refined: true, serve: [['glass', { g: 240 }, '1 glass (2 heaped teaspoons in milk)', 'Assumed']], src: [off('7622202818516', 'Cadbury Bournvita', '381 kcal, 86 g carbohydrate')], note: 'Bournvita counts as USDA’s chocolate malted milk powder: 20 g in 220 g of whole milk, no added sugar.',
  }),
  simple('Horlicks milk', ['horlicks', 'horlicks milk', 'horlicks doodh', 'milk with horlicks', 'malted milk', 'viva', 'हॉर्लिक्स', 'હોર્લિક્સ'], {
    batch: [['milk', 220], ['malt_drink_powder', 20]], refined: true, serve: [['glass', { g: 240 }, '1 glass (2 heaped teaspoons in milk)', 'Assumed']], src: [off('8901030976094', 'Horlicks', '377 kcal, 79 g carbohydrate')], note: 'Horlicks counts as USDA’s malted milk powder: 20 g in 220 g of whole milk, no added sugar.',
  }),
  pair('Strawberry shake', D, ['strawberry shake', 'strawberry milkshake', 'strawberry milk shake', 'स्ट्रॉबेरी शेक', 'સ્ટ્રોબેરી શેક'], {
    main: 'milk', a: ['https://happietrio.com/strawberry-milkshake/', { milk: 488, sugar: 37.8, strawberry: 180 }], b: ['https://www.jeyashriskitchen.com/strawberry-milkshake-recipe/', { milk: 244, sugar: 25, water: 30, strawberry: 120, vanilla_ice: 60 }], ...cold, serve: glass(), note: 'A strawberry is counted as 15 g.',
  }),
  pair('Sitafal shake', D, ['sitafal shake', 'sitaphal shake', 'sitaphal milkshake', 'sitafal milkshake', 'custard apple shake', 'custard apple milkshake', 'sharifa shake', 'सीताफल शेक', 'સીતાફળ શેક'], {
    a: ['https://bakewithshivesh.com/sitaphal-milkshake/', { custard_apple: 200, milk: 240, sugar: 12 }], ...cold, serve: glass(), note: 'A cup of pulp is counted as 200 g.',
  }),
  pair('Oreo shake', D, ['oreo shake', 'oreo milkshake', 'oreo milk shake', 'cookies and cream shake', 'ओरियो शेक', 'ઓરિયો શેક'], {
    main: 'cream_biscuit', a: ['https://www.vegrecipesofindia.com/oreo-milkshake/', { cream_biscuit: 90, milk: 122, vanilla_ice: 165, dark_chocolate: 15 }], b: ['https://www.spiceupthecurry.com/oreo-milkshake-recipe/', { cream_biscuit: 34, milk: 122, vanilla_ice: 132, dark_chocolate: 9 }], ...cold, serve: glass(), note: 'An Oreo is counted as 11 g and a scoop of ice cream as 66 g.',
  }),
  pair('Mango juice', D, ['mango juice', 'aam ka juice', 'keri no juice', 'maampazha juice', 'fresh mango juice', 'आम का जूस', 'કેરીનો જ્યુસ'], {
    main: 'mango', a: ['https://www.cookclickndevour.com/mango-juice-recipe/', { mango: 600, water: 180, sugar: 37.8, ginger: 3, cardamom: 1 }], b: ['https://www.spiceupthecurry.com/mango-juice-recipe/', { mango: 330, sugar: 12.6, water: 240 }], ...cold, whole: true, serve: glass(),
  }),
  simple('Orange juice', ['orange juice', 'santre ka juice', 'santra juice', 'narangi juice', 'fresh orange juice', 'narangi no juice', 'संतरे का जूस', 'સંતરાનો જ્યુસ', 'નારંગીનો જ્યુસ'], { batch: [['orange_juice', 250]], whole: true, src: [usda('Orange juice, raw')], serve: glass(), note: 'Fresh, with no added sugar.' }),
  pair('Mosambi juice', D, ['mosambi juice', 'mosambi', 'mausambi juice', 'sweet lime juice', 'mosambi ka juice', 'sathukudi juice', 'mosambi no juice', 'मोसंबी जूस', 'मौसमी का जूस', 'મોસંબીનો જ્યુસ'], {
    a: ['https://www.sharmispassions.com/orange-juice-recipe/', { orange_juice: 320, sugar: 21 }], ...cold, whole: true, serve: glass(), note: 'USDA has no sweet lime: it is counted as orange juice, 80 g from each of four fruits. Without the recipe’s sugar it is about 45 kcal per 100 g.',
  }),
  simple('Pomegranate juice', ['pomegranate juice', 'anar juice', 'anar ka juice', 'dadam no juice', 'dadam juice', 'madhulai juice', 'अनार का जूस', 'દાડમનો જ્યુસ'], { batch: [['pomegranate_juice', 250]], whole: true, src: [usda('Pomegranate juice, bottled')], serve: glass(), note: 'No added sugar.' }),
  pair('Bel sharbat', D, ['bel sharbat', 'bel ka sharbat', 'bael sharbat', 'bael juice', 'wood apple juice', 'bel juice', 'bel pana', 'bela pana', 'બીલીનું શરબત', 'बेल का शरबत'], {
    a: ['https://www.chefkunalkapur.com/recipe/bael-ka-sharbat/', { custard_apple: 250, sugar: 50, water: 750 }], ...cold, whole: true, serve: glass(), note: 'Lower confidence: USDA has no bael; its pulp is counted as custard apple, 250 g from one large fruit, with 750 g of the litre of water left after straining.',
  }),
  pair('Khus sharbat', D, ['khus sharbat', 'khus ka sharbat', 'khus syrup drink', 'khus juice', 'vetiver sharbat', 'खस का शरबत', 'ખસ શરબત'], {
    a: ['https://www.vegrecipesofindia.com/khus-syrup-recipe-khus-sherbet/', { sugar: 22, water: 228 }], ...cold, serve: glass(), note: 'Three tablespoons of the recipe’s syrup (half sugar) in a glass of water.',
  }),
  simple('Amla juice', ['amla juice', 'amla ka juice', 'amla no juice', 'nellikai juice', 'gooseberry juice', 'आंवला जूस', 'આમળાનો જ્યુસ', 'amla shot', 'amla shots'], { batch: [['amla', 80], ['salt', 0.5]], water: 170, whole: true, serve: [['small glass', { g: 100 }, '1 small glass (100 ml)', 'Assumed'], ...glass()], src: [usda('Gooseberries, raw')], note: 'Four amla in a glass of water, strained loosely, no sugar. USDA has no amla, which has far more vitamin C than the gooseberry counted here.' }),
  simple('Mango drink (bottled)', ['frooti', 'maaza', 'slice mango drink', 'mango frooti', 'packaged mango juice', 'bottled mango drink', 'real mango juice', 'फ्रूटी', 'माज़ा', 'ફ્રૂટી', 'માઝા'], { id: 'mango-drink-bottled', batch: [['mango', 19], ['sugar', 12.8]], water: 68.2, refined: true, serve: [['pack', { g: 160 }, '1 small pack (160 ml)', 'Assumed'], ['bottle', { g: 600 }, '1 bottle (600 ml)', 'Assumed']], src: [off('8902579000738', 'Frooti', '63 kcal, 15.7 g carbohydrate'), off('8901764092282', 'Maaza', '64 kcal, 15.5 g carbohydrate')] }),
  simple('Thums Up', ['thums up', 'thumbs up', 'campa cola', 'indian cola', 'थम्स अप', 'થમ્સ અપ'], { batch: [['sugar', 10.4]], water: 89.6, refined: true, serve: bottle, src: [off('8901764042300', 'Thums Up', '42 kcal, 10.6 g carbohydrate')] }),
  simple('Limca', ['limca', 'lemon lime soft drink', 'nimbooz', 'लिम्का', 'લિમ્કા'], { batch: [['sugar', 11]], water: 89, refined: true, serve: bottle, src: [off('8901764052309', 'Limca', '44 kcal, 11.1 g carbohydrate')] }),
  pair('Pista kulfi', M, ['pista kulfi', 'pistachio kulfi', 'kesar kulfi', 'badam kulfi', 'kesar badam kulfi', 'पिस्ता कुल्फी', 'केसर पिस्ता कुल्फी', 'પિસ્તા કુલ્ફી'], {
    main: 'milk', a: ['https://rakskitchen.net/kesar-pista-kulfi-recipe/', { milk: 732, pistachios: 11.55, sugar: 50 }], b: ['https://mayuris-jikoni.com/2021/07/18/kesar-badam-pistachio-kulfi/', { milk: 1016.67, khoya_from_milk: 200, sugar: 66.66, almonds: 8.4, pistachios: 6.3, cardamom: 0.5, nutmeg: 0.28 }], fat: null, moisture: 57, how: 'Assumed 57% water: milk boiled down to about half.', serve: [['kulfi', { g: 70 }, '1 kulfi', 'Assumed']],
  }),
  pair('Mango kulfi', M, ['mango kulfi', 'aam kulfi', 'aam ki kulfi', 'kesar mango kulfi', 'keri ni kulfi', 'मैंगो कुल्फी', 'મેંગો કુલ્ફી'], {
    main: 'mango', a: ['https://aromaticessence.co/mango-kulfi/', { milk: 976, khoya_from_milk: 42, sugar: 80, almonds: 7, pistachios: 7, cardamom: 0.5, mango: 250 }], b: ['https://mayuris-jikoni.com/2013/06/10/mango-kulfi-2/', { milk: 488, milk_powder: 32, condensed_milk: 153, sugar: 50, mango: 250, cream: 119, dry_ginger: 1.8 }], fat: null, moisture: 60, how: 'Assumed 60% water, as kulfi.', serve: [['kulfi', { g: 70 }, '1 kulfi', 'Assumed']],
  }),
];
