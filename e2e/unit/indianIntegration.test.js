const assert = require('node:assert/strict');
const { recipes, recipeNamed, recipeFood, recipeById, parseIndianMeal, readIndianMeal, plateItems, setDefaultOil, changeOil } = require('../../src/lib/indianFood');
const { findLibraryItems, libraryItemToFood, libraryItemToFoods, FOOD_SOURCES } = require('../../src/lib/foodLibrary');
const { guardAnalysis } = require('../../src/lib/guards');
const { normaliseResult } = require('../../src/lib/visionPrompt');
const { describeMeal, fixAnalysis } = require('../../src/lib/aiFeatures');
const { scaleItem } = require('../../src/lib/nutrition');
const { recognitionSample } = require('../../src/lib/recognition');
const { resolveWithIndex } = require('../../src/lib/microMatch');

assert.deepEqual(FOOD_SOURCES.slice(-4).map(s => s.items.length), [250, 174, 110, 844]);
for (const d of recipes) {
  for (const n of [d.name, ...d.aliases]) assert.equal(recipeNamed(n)?.id, d.id, n);
  const item = recipeFood(d, 100);
  assert.equal(item.calories, Math.round(d.per100.kcal), d.id);
  assert.equal(item.estimated_grams, 100);
  assert.equal(resolveWithIndex({}, item), item);
  assert.deepEqual(JSON.parse(JSON.stringify(item)), item);
  if (!item.indian.level) continue;
  const light = changeOil(item, 'light'), heavy = changeOil(light, 'heavy');
  assert(light.fat_g < heavy.fat_g && light.calories < heavy.calories, d.name);
  assert.deepEqual(changeOil(heavy, 'normal'), item);
  const doubled = changeOil(scaleItem(item, 2), 'heavy');
  assert.deepEqual(doubled, recipeFood(d, 200, 'heavy'));
  assert.equal(changeOil(recipeFood(d, 125, 'light', true), 'heavy').estimated_grams, 125);
}
assert.equal(findLibraryItems('bhindi')[0].item.name, 'Bhinda nu shaak');
assert.equal(findLibraryItems('ਪਾਲਕ ਪਨੀਰ')[0].item.name, 'Palak paneer');
assert.equal(findLibraryItems('રોટલી')[0].item.name, 'Rotli');
assert.equal(findLibraryItems('Big Mac')[0].item.name, 'Big Mac');
assert.equal(findLibraryItems('   ').length, 0);
for (const [s,ids] of [
  ['Log two rotli and one katori of bhinda nu shaak.', ['rotli','bhinda-nu-shaak']],
  ['I had one katori of dal makhani and two naan.', ['dal-makhani','naan']],
  ['Add three idli and a bowl of sambar.', ['idli','sambar']],
  ['Log one plate of chicken biryani with light oil.', ['chicken-biryani']],
  ['2 rotlis, a vati of bhindi and one chamchi of ghee', ['rotli','bhinda-nu-shaak','ghee-on-top']],
  ['two pieces of gulab jamun', ['gulab-jamun']],
  ['rajma chawal', ['rajma','bhaat']],
]) assert.deepEqual(parseIndianMeal(s)?.map(f=>f.indian.id),ids,s);
for (const s of ['1 bowl of nonsense', '2 roti and pizza', '0 rotli', '-3 naan', 'not a dosa', 'a katori of bhindi and', 'no butter chicken']) assert.equal(parseIndianMeal(s),null,s);
// Real, 2026-12-26: "log two rotli and one katori of bhinda nu shaak".
for (const [s,ids] of [
  ['log to rotly and one katoti of bindanushak', ['rotli','bhinda-nu-shaak']],
  ['Log too rotley.', ['rotli']],
  ['one kathori of binda new shock', ['bhinda-nu-shaak']],
]) assert.deepEqual(parseIndianMeal(s)?.map(f=>f.indian.id),ids,s);
assert.equal(parseIndianMeal('to rotly')[0].estimated_grams,parseIndianMeal('2 rotli')[0].estimated_grams);
for (const s of ['to rotly and pizza', 'no rotly', 'log to breakfast', 'one katoti of nonsense', 'shark']) assert.equal(parseIndianMeal(s),null,s);
const [bhindi] = parseIndianMeal('a vati of bhindi');
assert.equal(bhindi.estimated_grams,135);
assert.equal(parseIndianMeal('200 grams of bhindi')[0].estimated_grams,200);
// Plates (2026-12-26): "pav bhaji" was the bhaji alone, 198 kcal; now the pav and butter are counted too.
const plate = (s) => parseIndianMeal(s)?.map(f => [f.indian.id, f.estimated_grams]);
const PAV_BHAJI = [['pav-bhaji',302],['pav',84],['butter-on-top',10]];
assert.deepEqual(plate('pav bhaji'), PAV_BHAJI);
assert.deepEqual(plate('I had 1 plate of pav bhaji for dinner'), PAV_BHAJI);
assert.deepEqual(plate('two plates of pav bhaji'), PAV_BHAJI.map(([id,g])=>[id,2*g]));
assert.equal(readIndianMeal('pav bhaji').title, 'Pav bhaji');
const kcal = (s) => parseIndianMeal(s).reduce((t,f)=>t+f.calories,0);
assert(kcal('pav bhaji') > 480 && kcal('pav bhaji') < 580, String(kcal('pav bhaji')));
// A part named beside its plate replaces the plate's own; an extra one adds to it; one left off is left off.
assert.deepEqual(plate('pav bhaji with 3 pav'), [['pav-bhaji',302],['butter-on-top',10],['pav',126]]);
assert.deepEqual(plate('pav bhaji and 2 extra pav'), [...PAV_BHAJI,['pav',84]]);
assert.deepEqual(plate('pav bhaji without butter'), PAV_BHAJI.slice(0,2));
assert.equal(plate('pav bhaji without rice'), undefined);
// A number beside the bread counts the bread; "plates" counts plates, and so does "2 pav bhaji".
assert.deepEqual(plate('3 roti sabzi'), [['rotli',77.4],['mix-vegetable-shaak',154]]);
assert.deepEqual(plate('6 puri shaak').map(([id,g])=>[id,Math.round(g)]), [['puri',124],['bateta-nu-rasawalu-shaak',205]]);
assert.deepEqual(plate('2 idli sambar'), plate('idli sambar'));
assert.deepEqual(plate('3 idli with chutney'), plate('idli chutney'));
// The bread's own name can be two words: these were three and two whole plates (2026-12-26).
assert.deepEqual(plate('3 neer dosa with chicken curry'), [['neer-dosa',73.2],['kori-gassi',200]]);
assert.deepEqual(plate('2 aloo paratha dahi')[0], ['aloo-paratha',164.2]);
assert.equal(plate('2 dal bafla')[0][0], 'bafla');
assert.deepEqual(plate('2 litti chicken')[0], ['litti',181.2]);
assert.equal(plate('2 plates of neer dosa with chicken curry')[1][1], 400);
assert.deepEqual(plate('2 plates of idli sambar')[0], ['idli',134.4]);
assert.deepEqual(plate('4 roti and sabzi'), [['rotli',103.2],['mix-vegetable-shaak',154]]);
assert.deepEqual(plate('2 dal roti').map(([id,g])=>[id,g]), [['rotli',51.6],['arhar-dal',205]]);
assert.deepEqual(plate('2 vada sambar')[0], ['medu-vada',70]);
assert.equal(plate('3 butter naan')[0][1], 278.7);
assert.deepEqual(plate('2 pav bhaji'), PAV_BHAJI.map(([id,g])=>[id,2*g]));
assert.deepEqual(plate('5 ghee rotli'), [['rotli',129],['ghee-on-top',11]]);
assert.equal(plate('pav bhaji and coke'), undefined);
for (const [s,ids] of [
  ['chole bhature', ['chole','bhatura']], ['idli sambar', ['idli','sambar','coconut-chutney']], ['khichdi kadhi', ['khichdi','gujarati-kadhi']],
  ['dal and rice', ['arhar-dal','bhaat']], ['rajma and rice', ['rajma','bhaat']], ['butter chicken naan', ['butter-chicken','naan']],
  ['dal makhani rice', ['dal-makhani','bhaat']], ['2 butter naan', ['naan','butter-on-top']], ['vada pav', ['vada-pav']], ['chicken fried rice', ['chicken-fried-rice']],
]) assert.deepEqual(plate(s)?.map(([id])=>id), ids, s);
assert.equal(plate('chole bhature')[1][1], 147.6); // two of them
assert.equal(plate('three idli and a bowl of sambar').length, 2); // said apart, so no chutney is added
for (const s of ['rice', 'a cup of rice', 'fish and rice', 'rice and beans', 'sushi rice']) assert.equal(parseIndianMeal(s), null, s);
// The search row's total is what lands on the card, and every plate opens into real dishes.
for (const d of recipes.filter(d => d.plate)) {
  const [row] = findLibraryItems(d.name), foods = libraryItemToFoods(row.item, 1);
  assert.equal(row.item.recipe, d, d.name);
  assert.deepEqual(foods.map(f=>f.indian.id), d.plate.map(([id])=>id), d.name);
  const sum = foods.reduce((t,f)=>t+f.calories,0), listed = libraryItemToFood(row.item, 1).calories;
  assert(Math.abs(sum - listed) <= foods.length, `${d.name}: ${sum} vs ${listed}`);
  assert(d.plate.every(([id]) => recipeById.has(id) && !recipeById.get(id).plate), d.name);
}
assert.deepEqual(plateItems(bhindi), [bhindi]);
// Photos: the same, and a part the model also lists on its own is not counted twice.
const seen = (...items) => normaliseResult({ items: items.map(([name, indian_portion, estimated_grams]) => ({ name, indian_portion, estimated_grams, calories: 1, oil_level: 'default' })) })
  .items.map(f => [f.indian?.id ?? f.name, f.estimated_grams]);
assert.deepEqual(seen(['Pav bhaji','1 plate',400]), PAV_BHAJI);
assert.deepEqual(seen(['Pav bhaji','1 plate',400],['Pav','2 pieces',84]), [['pav-bhaji',302],['butter-on-top',10],['pav',84]]);
assert.deepEqual(seen(['Pav bhaji','grams',250],['Pav','2 pieces',84]).map(([id])=>id), ['pav-bhaji','butter-on-top','pav']);
assert.equal(seen(['Pav bhaji','grams',250],['Pav','2 pieces',84]).slice(0,2).reduce((t,[,g])=>t+g,0), 250);
assert.deepEqual(seen(['Rajma chawal','1 plate',400],['Rajma','1 katori',212],['Steamed rice','grams',150]), [['rajma',212],['bhaat',150]]);
// The butter of a weighed plate whose main dish is listed apart stays a pat, not the plate's weight (it was 400 g once).
assert(seen(['Pav bhaji','grams',400],['Bhaji (for pav bhaji)','grams',300],['Pav','2 pieces',84]).find(([id])=>id==='butter-on-top')[1] < 11);
assert.deepEqual(normaliseResult({ items: [null, { name: 'Toast' }] }).items, [null, { name: 'Toast' }]);
setDefaultOil('heavy');
assert.deepEqual(libraryItemToFood(findLibraryItems('bhindi')[0].item,1),changeOil(bhindi,'heavy'));
const model = { name:'Bhindi', estimated_grams:123, calories:999, indian_portion:'1 katori', oil_level:'light' };
const photo = guardAnalysis(normaliseResult({items:[model]})).result.items[0];
assert.deepEqual(photo,changeOil(bhindi,'light'));
assert.equal(normaliseResult({items:[{...model,indian_portion:'grams'}]}).items[0].estimated_grams,123);
assert.equal(normaliseResult({items:[{...model,indian_portion:''}]}).items[0].calories,999);
assert.equal(normaliseResult({items:[{...model,oil_level:'default'}]},[photo]).items[0].indian.level,'light');
setDefaultOil('normal');
const raw = 'add two bowls of doll makhani';
assert.equal(recognitionSample(raw,['add two bowls of dal makhani']).chosen,'add two bowls of dal makhani');
for (const s of ['add three bowls of dal makhani','remove two bowls of dal makhani','yes','add two bowls of palak paneer'])
  assert.equal(recognitionSample(raw,[s]).chosen,raw);
assert.equal(recognitionSample('delete doll makhani',['delete dal makhani']).chosen,'delete doll makhani');
(async()=>{
  const { result } = await describeMeal('2 rotli and a katori of bhinda nu shaak');
  assert.deepEqual(result.items.map(i=>i.estimated_grams), [51.6,135]);
  assert.deepEqual(result.items[1],bhindi);
  assert.equal(result.confidence, null);
  const adjusted = await fixAnalysis({ title: result.dish_name, items: result.items, correction: 'Make it heavy oil.' });
  assert.deepEqual(adjusted.result.items[1], changeOil(bhindi, 'heavy'));
  assert.deepEqual(adjusted.result.items[0], result.items[0]);
  console.log('PASS all recipes, oil, search, photo, Describe and speech alternatives');
})().catch(e=>{console.error(e);process.exitCode=1});
