// Resolves library-spec names to USDA ids, sanity-checks calories, writes src/data/libraryUsda.ts.
// Run from macrosnap/:  node --experimental-strip-types scripts/usda/resolve-library.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { register } from 'node:module';
register('./ts-hooks.mjs', import.meta.url);
import { SPEC } from './library-spec.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..').split(path.sep).join('/');
const db = JSON.parse(readFileSync(`${root}/src/data/usda-foods.json`, 'utf8'));
const { FOOD_SOURCES } = await import(`file:///${root}/src/lib/foodLibrary.ts`);
const byName = new Map(db.foods.map((f) => [f[1], f]));
const kcalCol = 4 + db.columns.indexOf('kcal');
const micro = db.columns.map((c, i) => [c, i]).filter(([c]) => !['kcal', 'protein_g', 'fat_g', 'carbs_g', 'sugar_g'].includes(c));

let errors = 0;
const lines = [];
for (const src of FOOD_SOURCES) {
  const spec = SPEC[src.id] ?? {};
  for (const it of src.items) {
    const parts = spec[it.name];
    if (!parts) { console.log(`MISSING SPEC  ${src.id}/${it.name}`); errors++; continue; }
    const resolved = [];
    let kcal = 0;
    for (const [name, share, fill] of parts) {
      const f = byName.get(name);
      const g = fill ? byName.get(fill) : null;
      if (!f) { console.log(`UNKNOWN FOOD  ${src.id}/${it.name}: "${name}"`); errors++; continue; }
      if (fill && !g) { console.log(`UNKNOWN FILL  ${src.id}/${it.name}: "${fill}"`); errors++; }
      kcal += (f[kcalCol] ?? 0) * share;
      const cover = micro.filter(([, i]) => f[4 + i] !== null || (g && g[4 + i] !== null)).length;
      resolved.push({ id: f[0], share, fill: g?.[0], name, cover });
    }
    const itemKcal100 = (it.calories / it.grams) * 100;
    const ratio = kcal / itemKcal100;
    const flag = ratio < 0.7 || ratio > 1.4 ? '  <-- kcal differs' : '';
    if (flag && !/coffee|Americano|French Vanilla|Cold Brew/i.test(it.name)) console.log(`check ${src.id}/${it.name}: usda ${kcal.toFixed(0)} vs item ${itemKcal100.toFixed(0)} kcal/100g${flag}`);
    const body = resolved.map((r) => `[${r.id}, ${r.share}${r.fill ? `, ${r.fill}` : ''}]`).join(', ');
    lines.push(`  ${JSON.stringify(`${src.id}/${it.name}`)}: [${body}], // ${resolved.map((r) => `${r.name.slice(0, 60)} (${r.cover}/${micro.length})`).join(' + ')}`);
  }
}
if (errors) { console.log(`${errors} errors; not written`); process.exit(1); }

writeFileSync(`${root}/src/data/libraryUsda.ts`, `/**
 * USDA matches for the menu library (generated from a hand-curated spec — see
 * the MacroSnap notes). Each part is [fdcId, share of the item's grams, fill],
 * where "fill" is a similar food used ONLY for nutrients the first was never
 * measured for: exact chain data where USDA has it, a close generic for gaps.
 * Mixed drinks are split into their components (coffee, cream, sugar…) in the
 * proportions that reproduce the published calories.
 */
export type UsdaPart = [fdcId: number, share: number, fillFdcId?: number];

export const LIBRARY_USDA: Record<string, UsdaPart[]> = {
${lines.join('\n')}
};
`);
console.log(`wrote ${lines.length} mappings`);
