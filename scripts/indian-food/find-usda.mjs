// Finds foods in the bundled USDA database (src/data/usda-foods.json) by name, for writing recipe specs.
// Run from macrosnap/:  node scripts/indian-food/find-usda.mjs "okra" "pigeon peas.*cooked"
// Each hit: fdcId, F (Foundation) or S (SR Legacy), columns measured out of 50, kcal and potassium per 100 g, name.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const db = JSON.parse(readFileSync(path.join(root, 'src/data/usda-foods.json'), 'utf8'));
const col = (name) => 4 + db.columns.indexOf(name);
for (const q of process.argv.slice(2)) {
  const re = new RegExp(q, 'i');
  const hits = db.foods.filter((f) => re.test(f[1]));
  console.log(`== ${q} (${hits.length}${hits.length > 25 ? ', first 25' : ''})`);
  for (const f of hits.slice(0, 25)) {
    const have = db.columns.filter((c, i) => f[4 + i] !== null).length;
    console.log(`  ${f[0]} ${f[3]} [${have}/${db.columns.length}] ${f[col('kcal')]} kcal, K ${f[col('potassium_mg')] ?? '—'}  ${f[1]}`);
  }
}
