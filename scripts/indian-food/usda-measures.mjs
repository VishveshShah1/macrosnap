// Prints a USDA food's water (g per 100 g, nutrient 255) and its household measures (cup, tbsp, piece → grams)
// from FoodData Central's public food page data (no API key). For recipe specs: `water` in ingredients, and
// converting a recipe's cups, spoons and pieces to grams.
// Run from macrosnap/:  node scripts/indian-food/usda-measures.mjs 169260 170000
for (const id of process.argv.slice(2)) {
  const res = await fetch(`https://fdc.nal.usda.gov/portal-data/external/${id}`);
  if (!res.ok) {
    console.log(`${id}: HTTP ${res.status}`);
    continue;
  }
  const d = await res.json();
  const water = (d.foodNutrients ?? []).find((n) => n.nutrient?.number === '255');
  console.log(`${d.fdcId} ${d.description}: water ${water ? (water.value ?? water.amount) : 'not given'} g/100 g`);
  for (const m of d.foodMeasures ?? []) console.log(`   ${m.value ?? 1} ${m.modifier ?? m.disseminationText ?? ''} = ${m.gramWeight} g`);
}
