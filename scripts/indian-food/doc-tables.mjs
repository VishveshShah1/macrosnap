#!/usr/bin/env node
// Refreshes the generated parts of the Indian-food docs from what the build wrote:
//   - docs/indian-food/METHOD.md: the two dish tables between the `dish-tables` markers;
//   - docs/indian-food/DISHES.md: a tick on every list line whose dish (or add-on) is built, none on the rest.
// Run after `node scripts/build-indian-dishes.mjs`:  node scripts/indian-food/doc-tables.mjs
// A list line is matched to a dish only by its exact main name (the text before any bracket), compared with the
// dish's name and then its aliases, ignoring case, and only among dishes of the list part's own tier: the lines after
// the "# Tier 2" heading match tier 2 dishes, those after "# Tier 3" tier 3 and "# Tier 4" tier 4, the rest tier 1. Lines that match nothing are listed, never guessed.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const doc = (f) => path.join(root, 'docs/indian-food', f);

// ---- what the build wrote
const ts = readFileSync(path.join(root, 'src/data/indianDishes.ts'), 'utf8');
function arrayAfter(marker, endMarker) {
  const a = ts.indexOf(marker);
  if (a < 0) throw new Error(`indianDishes.ts has no ${marker}`);
  const s = ts.indexOf('=', a) + 1;
  const e = endMarker ? ts.indexOf(endMarker, s) : ts.length;
  return Function(`return ${ts.slice(s, ts.lastIndexOf(';', e))}`)();
}
const FATS = arrayAfter('export const INDIAN_FATS', 'export const INDIAN_DISHES');
const DISHES = arrayAfter('export const INDIAN_DISHES', 'export const INDIAN_ADDONS');
const ADDONS = arrayAfter('export const INDIAN_ADDONS');

// ---- the specs, for where each number came from
const { GUJARATI } = await import(pathToFileURL(path.join(root, 'scripts/indian-food/gujarati.mjs')).href);
const specs = new Map(GUJARATI.map((s) => [s.id, s]));
for (const dir of ['tier1', 'tier2', 'tier3', 'tier4']) {
  const tierDir = path.join(root, 'scripts/indian-food', dir);
  if (!existsSync(tierDir)) continue;
  for (const f of readdirSync(tierDir).filter((f) => f.endsWith('.mjs')).sort()) {
    const mod = await import(pathToFileURL(path.join(tierDir, f)).href);
    for (const s of mod.DISHES ?? []) specs.set(s.id, s);
  }
}

// ---- DISHES.md: ticks, and the list order the tables follow
const listPath = doc('DISHES.md');
const list = readFileSync(listPath, 'utf8').split('\n');
const norm = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim();
// Per tier: name -> id, then alias -> id.
const byName = { gujarati: new Map(), north: new Map(), punjabi: new Map(), more: new Map() };
const byAlias = { gujarati: new Map(), north: new Map(), punjabi: new Map(), more: new Map() };
for (const d of DISHES) byName[d.tier].set(norm(d.name), d.id);
for (const d of DISHES) for (const a of d.aliases) if (!byName[d.tier].has(norm(a))) byAlias[d.tier].set(norm(a), d.id);
const addonByName = new Map();
for (const a of ADDONS) for (const n of [a.name, ...a.aliases]) if (!addonByName.has(norm(n))) addonByName.set(norm(n), a.id);

const order = [];
const unmatched = [];
let section = null;
let tier = 'gujarati';
let ticked = 0;
for (let i = 0; i < list.length; i++) {
  if (/^# Tier 1\b/.test(list[i])) tier = 'gujarati';
  if (/^# Tier 2\b/.test(list[i])) tier = 'north';
  if (/^# Tier 3\b/.test(list[i])) tier = 'punjabi';
  if (/^# Tier 4\b/.test(list[i])) tier = 'more';
  const h = list[i].match(/^## (\d+)\. /);
  if (list[i].startsWith('## ')) section = h ? Number(h[1]) : null;
  const m = list[i].match(/^- \[( |x)\] (.+)$/);
  if (!m || section === null) continue;
  const main = norm(m[2].replace(/\s*\(.*$/, ''));
  const id = section === 15 ? addonByName.get(main) : byName[tier].get(main) ?? byAlias[tier].get(main);
  if (id) {
    ticked++;
    if (section !== 15 && !order.includes(id)) order.push(id);
  } else unmatched.push(m[2]);
  list[i] = `- [${id ? 'x' : ' '}] ${m[2]}`;
}
writeFileSync(listPath, list.join('\n'));
for (const d of DISHES) if (!order.includes(d.id)) order.push(d.id); // built but not on the list: at the end

// ---- METHOD.md tables
const byId = new Map(DISHES.map((d) => [d.id, d]));
const fmt = (n, dp = 0) => (n === undefined || n === null ? '–' : Number(n).toFixed(dp));
const fatKcal = (type) => FATS[type].per100.kcal / 100;

function servingKcal(d, s, level) {
  if (!d.fat) return level === 'normal' ? (d.per100.kcal * s.grams) / 100 : null;
  const fl = d.fat.perBase100;
  const baseG = s.grams / (1 + fl.normal / 100);
  return (d.base.kcal * baseG) / 100 + ((baseG * fl[level]) / 100) * fatKcal(d.fat.type);
}

const ONE = /Only one home recipe/;
function fatSource(s, d) {
  const f = s.fat;
  if (s.plate) return ['as in its parts', 'as in its parts'];
  if (!f) return ['none', 'does not apply'];
  const pct = f.total_fat_pct ?? f.absorbed_pct;
  if (pct) {
    const kind = f.total_fat_pct ? 'total fat' : 'oil absorbed';
    // RECIPE-SPEC: with one published figure, light is 0.8× and heavy 1.25× it (assumed). Those are the only specs
    // whose three levels sit in exactly that ratio.
    const near = (a, b) => Math.abs(a - b) <= 0.01 * pct.normal;
    if (near(pct.light, 0.8 * pct.normal) && near(pct.heavy, 1.25 * pct.normal))
      return [`fried: ${kind} ${pct.normal}% (one published figure)`, `×1.25, assumed (${pct.heavy}%)`];
    return [`fried: ${kind} ${pct.normal}% (published figures)`, `highest figure, ${pct.heavy}%`];
  }
  const heavy = f.heavy_g !== undefined ? `published, ${f.heavy_g} g` : `×${f.heavy_factor ?? 2}, assumed`;
  return [`${ONE.test(d.estimated ?? '') ? '1 recipe' : '2 recipes'}: ${d.fat.perBase100.normal} g ${f.type.replace('_', ' ')} per 100 g of base`, heavy];
}

function yieldSource(s) {
  const y = s.yield ?? {};
  const assumed = /assum/i.test(y.how ?? '') ? ', assumed' : '';
  if (y.factor !== undefined) return `factor ${y.factor}${assumed}`;
  if (y.factors) return `factors per vegetable${assumed}`;
  if (y.moisture_pct !== undefined) return `moisture ${y.moisture_pct}%${assumed}`;
  if (y.eaten_change_pct !== undefined) return `as eaten ${y.eaten_change_pct > 0 ? '+' : ''}${Number(y.eaten_change_pct.toFixed(1))}%${assumed}`;
  if (y.loss_pct !== undefined) return `water + ${y.loss_pct}% boil-off${assumed}`;
  if (y.base_g !== undefined) return `stated, ${y.base_g} g${assumed}`;
  if (s.cooked) return 'USDA cooked form';
  return '–';
}

const rows1 = ['| Dish | Group | Normal fat | Heavy fat | Cooked weight | Estimated |', '|---|---|---|---|---|---|'];
const rows2 = ['| Dish | kcal | Protein | Carbs | Fat | Serving | Light | Normal | Heavy |', '|---|---|---|---|---|---|---|---|---|'];
for (const id of order) {
  const d = byId.get(id);
  const s = specs.get(id);
  const [normal, heavy] = fatSource(s, d);
  rows1.push(`| ${d.name} | ${d.group} | ${normal} | ${heavy} | ${yieldSource(s)} | ${d.estimated ? 'yes' : ''} |`);
  const sv = d.servings[0];
  const k = (lv) => fmt(servingKcal(d, sv, lv));
  rows2.push(
    `| ${d.name} | ${fmt(d.per100.kcal)} | ${fmt(d.per100.protein_g, 1)} | ${fmt(d.per100.carbs_g, 1)} | ${fmt(d.per100.fat_g, 1)} | ${sv.label} ${fmt(sv.grams)} g | ${d.fat ? k('light') : '–'} | ${k('normal')} | ${d.fat ? k('heavy') : '–'} |`,
  );
}

const block = [
  '<!-- dish-tables:start (generated by scripts/indian-food/doc-tables.mjs; edit the specs, not these lines) -->',
  '',
  `### Sourced or assumed, dish by dish (${DISHES.length} dishes)`,
  '',
  `Recipe weights come from two published home recipes, except ${DISHES.filter((d) => ONE.test(d.estimated ?? '')).length} dishes that rest on one and say so on the food card. "Assumed"`,
  'means the spec says so in its yield note; each spec says why. "Estimated" means the dish carries a note that a proxy',
  'or an assumption makes it shaky.',
  '',
  ...rows1,
  '',
  `### As built (${DISHES.length} dishes)`,
  '',
  'Per 100 g as eaten at the normal level, and the first serving at each oil level (kcal).',
  '',
  ...rows2,
  '',
  '<!-- dish-tables:end -->',
].join('\n');

const methodPath = doc('METHOD.md');
const method = readFileSync(methodPath, 'utf8');
const a = method.indexOf('<!-- dish-tables:start');
const b = method.indexOf('<!-- dish-tables:end -->');
if (a < 0 || b < 0) throw new Error('METHOD.md has no dish-tables markers');
writeFileSync(methodPath, method.slice(0, a) + block + method.slice(b + '<!-- dish-tables:end -->'.length));

console.log(`METHOD.md: ${DISHES.length} dishes in each table. DISHES.md: ${ticked} lines ticked.`);
if (unmatched.length) console.log(`Not built (no dish has this name):\n  ${unmatched.join('\n  ')}`);
const offList = DISHES.filter((d) => !list.some((l) => /^- \[x\]/.test(l) && norm(l.slice(6).replace(/\s*\(.*$/, '')) === norm(d.name)));
if (offList.length) console.log(`Built, but its name isn't a list line (matched by alias or not at all): ${offList.map((d) => d.name).join(', ')}`);
