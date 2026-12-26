const assert = require('node:assert/strict');
const { recipes, recipeNamed, recipeFood, parseIndianMeal, setDefaultOil, changeOil } = require('../../src/lib/indianFood');
const { findLibraryItems, libraryItemToFood, FOOD_SOURCES } = require('../../src/lib/foodLibrary');
const { guardAnalysis } = require('../../src/lib/guards');
const { normaliseResult } = require('../../src/lib/visionPrompt');
const { describeMeal, fixAnalysis } = require('../../src/lib/aiFeatures');
const { scaleItem } = require('../../src/lib/nutrition');
const { recognitionSample } = require('../../src/lib/recognition');
const { resolveWithIndex } = require('../../src/lib/microMatch');

assert.deepEqual(FOOD_SOURCES.slice(-4).map(s => s.items.length), [158, 77, 49, 149]);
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
