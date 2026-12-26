// Builds src/data/indianDishes.ts from the hand-written recipe specs in scripts/indian-food/.
// Run from macrosnap/:  node scripts/build-indian-dishes.mjs [--report]
//                  or:  node scripts/build-indian-dishes.mjs --only scripts/indian-food/tier<n>/<file>.mjs
//                       (builds and reports that one group file's dishes; writes nothing)
//
// For each dish: every ingredient's raw grams × its USDA per-100 g values × the USDA retention factor for how it is
// cooked, summed, then divided by the dish's cooked weight without its added fat ("base"). The cooking fat stays a
// separate part, in grams per 100 g of base at three levels (light, normal, heavy), so the app can recompute a
// portion when the oil level changes. docs/indian-food/METHOD.md explains every step.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { INGREDIENTS, FATS } from './indian-food/ingredients.mjs';
import { RETENTION } from './indian-food/retention.mjs';
import { GUJARATI, ADDONS } from './indian-food/gujarati.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const db = JSON.parse(readFileSync(path.join(root, 'src/data/usda-foods.json'), 'utf8'));
const COLS = db.columns;
const byId = new Map(db.foods.map((f) => [f[0], f]));

/** The tiers: each has a folder of group files and its groups, in the order of docs/indian-food/DISHES.md. */
const TIERS = {
  gujarati: {
    dir: 'tier1',
    groups: [
      'Shaak, dry', 'Shaak with rasa', 'Kathol', 'Dal and kadhi', 'Breads', 'Rice and khichdi', 'Farsan, steamed',
      'Farsan, fried', 'Nasto', 'Breakfast and street snacks', 'Farali', 'Sweets', 'Chutneys, pickles and sides', 'Drinks', 'Plates',
    ],
  },
  north: {
    dir: 'tier2',
    groups: [
      'Sabzi, dry', 'Sabzi with gravy', 'Dal, kadhi and pulses', 'Breads', 'Rice', 'Breakfast, chaat and snacks',
      'Sweets', 'Raita, chokha and chutneys', 'Drinks', 'Eggs, chicken and mutton', 'Plates',
    ],
  },
  punjabi: {
    dir: 'tier3',
    groups: ['Paneer and sabzi', 'Dal, chole and rajma', 'Breads', 'Tandoor, chicken and fish', 'Sweets', 'Lassi, pickles and sides', 'Plates'],
  },
  more: {
    dir: 'tier4',
    groups: [
      'South Indian tiffin', 'South Indian rice', 'Sambar, rasam and sides', 'Breads', 'Maharashtrian', 'Bengali',
      'Odia, Assamese and Northeast', 'Biryani and pulao', 'Curries from across India', 'Indo-Chinese', 'Street food and chaat', 'Mithai and sweets', 'Drinks',
      'Fruit and plain foods', 'Oats, eggs and salads', 'Packaged snacks', 'Plates',
    ],
  },
};

// Group files: scripts/indian-food/tier<n>/*.mjs, each exporting DISHES and optionally NEW_INGREDIENTS and ADDONS. A
// dish's tier is its folder's, so a spec never names it. A new ingredient may repeat a key only with the same
// definition. With --only, only that file's dishes are built and reported, but the other group files are loaded too,
// so a dish can name a dish from any group or tier (['@sev', 40]); another file that fails to load (still being
// written) is skipped with a warning.
const argv = process.argv.slice(2);
const onlyAt = argv.indexOf('--only');
const onlyFile = onlyAt >= 0 ? path.resolve(argv[onlyAt + 1] ?? '') : null;
const groupFiles = Object.entries(TIERS).flatMap(([tier, { dir }]) => {
  const d = path.join(root, 'scripts/indian-food', dir);
  return existsSync(d)
    ? readdirSync(d).filter((f) => f.endsWith('.mjs')).sort().map((f) => ({ tier, full: path.join(d, f), name: `${dir}/${f}` }))
    : [];
});
if (onlyFile && !groupFiles.some((g) => g.full === onlyFile))
  throw new Error(`--only: ${onlyFile} is not a group file in ${Object.values(TIERS).map((t) => `scripts/indian-food/${t.dir}/`).join(', ')}`);
const onlyName = onlyFile ? groupFiles.find((g) => g.full === onlyFile).name : null;

const ING = { ...INGREDIENTS };
const ingFrom = Object.fromEntries(Object.keys(INGREDIENTS).map((k) => [k, 'ingredients.mjs']));
const SPECS = GUJARATI.map((s) => ({ ...s, tier: 'gujarati', file: 'gujarati.mjs' }));
const ALL_ADDONS = ADDONS.map((a) => ({ ...a, file: 'gujarati.mjs' }));
for (const { tier, full: file, name } of groupFiles) {
  let mod;
  try {
    mod = await import(pathToFileURL(file).href);
  } catch (err) {
    if (!onlyFile || file === onlyFile) throw err;
    console.warn(`(--only: skipped ${name}, which doesn't load: ${err.message.split('\n')[0]})`);
    continue;
  }
  for (const [k, v] of Object.entries(mod.NEW_INGREDIENTS ?? {})) {
    if (FATS[k] || k.startsWith('@')) throw new Error(`${name}: ingredient key "${k}" is reserved`);
    if (ING[k] && JSON.stringify(ING[k]) !== JSON.stringify(v))
      throw new Error(`${name}: ingredient "${k}" is already defined differently in ${ingFrom[k]}`);
    ING[k] = v;
    ingFrom[k] ??= name;
  }
  for (const s of mod.DISHES ?? []) {
    if (s.tier !== undefined) throw new Error(`${name}: ${s.id} names a tier; it comes from the folder`);
    SPECS.push({ ...s, tier, file: name });
  }
  for (const a of mod.ADDONS ?? []) ALL_ADDONS.push({ ...a, file: name });
}
const specById = new Map();
for (const s of SPECS) {
  if (specById.has(s.id)) throw new Error(`dish id "${s.id}" is in both ${specById.get(s.id).file} and ${s.file}`);
  const groups = TIERS[s.tier].groups;
  if (!groups.includes(s.group)) throw new Error(`${s.id}: group "${s.group}" is not one of ${groups.join(' / ')}`);
  specById.set(s.id, s);
}

/** A part this small may lack a column without voiding it for the dish (microMatch.ts MINOR_SHARE). */
const MINOR_SHARE = 0.1;
const LIGHT_SHARE = 0.5;
/**
 * Amino acids are bounded by protein: a part that carries under 2% of the dish's protein (sugar, jaggery, lemon juice,
 * baking soda, ghee) cannot move them by more than that, so its unmeasured amino acids count as none instead of
 * voiding them for the whole dish.
 */
const AMINO = ['histidine_g', 'isoleucine_g', 'leucine_g', 'lysine_g', 'met_cys_g', 'phe_tyr_g', 'threonine_g', 'tryptophan_g', 'valine_g'];
const AMINO_PROTEIN_SHARE = 0.02;

/** USDA values per 100 g; a fill food covers only columns the first was never measured for (or only `fillCols`). */
function per100(fdc, fill, fillCols) {
  const f = byId.get(fdc);
  if (!f) throw new Error(`fdcId ${fdc} is not in usda-foods.json`);
  const g = fill ? byId.get(fill) : null;
  if (fill && !g) throw new Error(`fill fdcId ${fill} is not in usda-foods.json`);
  const out = {};
  COLS.forEach((c, i) => {
    const v = f[4 + i] ?? (g && (!fillCols || fillCols.includes(c)) ? g[4 + i] : null);
    if (typeof v === 'number') out[c] = v;
  });
  return { name: f[1], values: out };
}

/**
 * An ingredient's values per 100 g and how many grams of that food one raw gram becomes: 1 for raw foods, raw kcal /
 * cooked kcal for USDA's cooked forms (the recipe weighs dal and rice dry; USDA analysed them cooked).
 */
function ingredientValues(key) {
  const ing = ING[key];
  if (!ing) throw new Error(`unknown ingredient "${key}"`);
  if (ing.per100g) {
    // A sub-recipe: its parts per 100 g of finished product (sev). Whatever the parts weigh over 100 g is water
    // lost in cooking.
    const values = {};
    let water = 0;
    let weight = 0;
    for (const [k, g] of ing.per100g) {
      const part = FATS[k] ? { ...per100(FATS[k].fdc, FATS[k].fill, FATS[k].fillCols), water: FATS[k].water } : ingredientValues(k);
      const v = part.values;
      for (const c of COLS) if (v[c] !== undefined) values[c] = (values[c] ?? 0) + (v[c] * g) / 100;
      // A part with no value for a column leaves it unknown in the product.
      for (const c of COLS) if (v[c] === undefined && g >= 10) values[c] = NaN;
      water += (part.water * g) / 100;
      weight += g;
    }
    for (const c of COLS) if (Number.isNaN(values[c])) delete values[c];
    return { name: `sub-recipe ${key}`, values, perRawGram: 1, water: Math.max(0, water - (weight - 100)) };
  }
  if (typeof ing.water !== 'number') throw new Error(`ingredient "${key}" has no water value`);
  const { name, values } = per100(ing.fdc, ing.fill, ing.fillCols);
  // `set`: a column taken from a label instead of the USDA food, when the stand-in differs in it (paneer's sodium:
  // queso fresco is salted, paneer isn't). The ingredient's comment cites the label.
  if (ing.set) Object.assign(values, ing.set);
  if (!ing.cookedOf) return { name, values, perRawGram: 1, water: ing.water };
  const raw = per100(ing.cookedOf).values;
  return { name, values, perRawGram: raw.kcal / values.kcal, water: ing.water };
}

/**
 * Grams of fat per 100 g of base at each level. Cooked dishes give the normal grams in the batch (`g`). Fried ones
 * give a published figure as a share of the eaten weight, either the oil absorbed (`absorbed_pct`: a/(1 − a) per
 * gram of base) or the fried food's total fat (`total_fat_pct`: (t − own)/(1 − t), where own is the fat the base
 * already carries, so a dough's own fat is never counted twice).
 */
function fatLevels(fat, baseG, ownFatPer100) {
  if (!fat) return { light: 0, normal: 0, heavy: 0 };
  const fried = fat.absorbed_pct ?? fat.total_fat_pct;
  if (fried) {
    const own = fat.total_fat_pct ? ownFatPer100 / 100 : 0;
    const per = (pct) => ((pct / 100 - own) / (1 - pct / 100)) * 100;
    return { light: per(fried.light), normal: per(fried.normal), heavy: per(fried.heavy) };
  }
  const normal = (fat.g / baseG) * 100;
  const heavy = fat.heavy_g !== undefined ? (fat.heavy_g / baseG) * 100 : normal * fat.heavy_factor;
  return { light: normal * LIGHT_SHARE, normal, heavy };
}

/**
 * The dish's cooked weight without its added fat. One of:
 *   factor + of      named ingredients keep `factor` of their weight (vegetables losing water), the rest all of it
 *   factors          the same with a factor per ingredient ({ brinjal: 0.80, tomato: 0.76 }); unnamed ones keep all
 *   water_g + loss_pct  everything plus the water added, less the share of the pot that boils off
 *   moisture_pct     a bread: dry matter ÷ (1 − the finished bread's water share), less the added fat
 *   eaten_change_pct the dish AS EATEN weighs what went in (raw grams + water_g, + the cooking fat when it is not
 *                    fried) changed by this percent: a published weight-change factor such as FSANZ's, which
 *                    includes any frying oil taken up. The base is that weight less the added fat
 *   base_g           stated directly (with `how`)
 */
function baseWeight(spec, parts) {
  const y = spec.yield;
  const solids = parts.reduce((a, p) => a + p.grams * (1 - p.water / 100), 0);
  if (y.base_g !== undefined) return y.base_g;
  if (y.eaten_change_pct !== undefined) {
    const f = spec.fat;
    const fried = f?.total_fat_pct ?? f?.absorbed_pct;
    const ingoing = parts.reduce((a, p) => a + p.rawGrams, 0) + (y.water_g ?? 0) + (f && !fried ? f.g : 0);
    const T = ingoing * (1 + y.eaten_change_pct / 100);
    if (f?.total_fat_pct) {
      const t = f.total_fat_pct.normal / 100;
      const own = parts.reduce((a, p) => a + ((p.values.fat_g ?? 0) * p.grams) / 100, 0);
      return T - (t * T - own);
    }
    if (f?.absorbed_pct) return T * (1 - f.absorbed_pct.normal / 100);
    return T - (f ? f.g : 0);
  }
  if (y.factors !== undefined) {
    for (const k of Object.keys(y.factors)) if (!parts.some((p) => p.key === k)) throw new Error(`${spec.id}: yield names "${k}", not in the batch`);
    return parts.reduce((a, p) => a + p.grams * (y.factors[p.key] ?? 1), 0);
  }
  if (y.factor !== undefined) {
    for (const k of y.of) if (!parts.some((p) => p.key === k)) throw new Error(`${spec.id}: yield names "${k}", not in the batch`);
    return parts.reduce((a, p) => a + p.grams * (y.of.includes(p.key) ? y.factor : 1), 0);
  }
  if (y.loss_pct !== undefined) {
    if (typeof y.water_g !== 'number') throw new Error(`${spec.id}: loss_pct needs water_g (0 when no water is added)`);
    const raw = parts.reduce((a, p) => a + p.rawGrams, 0);
    return (raw + y.water_g) * (1 - y.loss_pct / 100);
  }
  if (y.moisture_pct !== undefined) {
    const m = y.moisture_pct / 100;
    const f = spec.fat;
    if (f?.total_fat_pct) {
      // Fried to a published total fat t at moisture m: eaten weight T = (dry matter − own fat) ÷ (1 − m − t),
      // the frying oil F = tT − own fat, and the base is T − F.
      const t = f.total_fat_pct.normal / 100;
      const own = parts.reduce((a, p) => a + ((p.values.fat_g ?? 0) * p.grams) / 100, 0);
      const T = (solids - own) / (1 - m - t);
      return T * (1 - t) + own;
    }
    if (f?.absorbed_pct) {
      const a = f.absorbed_pct.normal / 100;
      return (solids / (1 - m - a)) * (1 - a);
    }
    const fatG = f ? f.g : 0;
    return (solids + fatG) / (1 - m) - fatG;
  }
  throw new Error(`${spec.id}: yield needs base_g, factor, factors, loss_pct, moisture_pct or eaten_change_pct`);
}

const sig = (x, n = 4) => (x === 0 ? 0 : Number(x.toPrecision(n)));
const round1 = (x) => Math.round(x * 10) / 10;

const builtById = new Map();
const building = new Set();
/** Builds a dish once; a batch may name another dish as `@<id>` (khaman in sev khamani, rotli in vaghareli rotli). */
function buildById(id, from) {
  if (builtById.has(id)) return builtById.get(id);
  const spec = specById.get(id);
  if (!spec) throw new Error(`${from}: no dish "${id}" (no built dish has that id)`);
  if (building.has(id)) throw new Error(`${from}: dish "${id}" names itself through ${[...building].join(' → ')}`);
  building.add(id);
  const b = { spec, ...build(spec) };
  building.delete(id);
  builtById.set(id, b);
  return b;
}

/** A plate's numbers rest on its parts' recipes, so those are its sources. */
function plateSources(spec) {
  const addon = (id) => ALL_ADDONS.find((a) => a.id === id);
  return [...new Set(spec.plate.flatMap(([id]) => addon(id)?.sources ?? buildById(id, spec.file).out.sources))];
}

/** A dish used as an ingredient: its values as eaten at the normal level, already cooked. */
function dishValues(id, from) {
  const b = buildById(id, from);
  const values = Object.fromEntries(Object.entries(b.detail.per100Normal).filter(([c]) => !b.detail.unmeasured.includes(c)));
  return { name: `dish ${id}`, values, perRawGram: 1, water: b.detail.moisture, usdaParts: b.out.usdaParts };
}

function build(spec) {
  const problems = [];
  const base = Object.fromEntries(COLS.map((c) => [c, 0]));
  const unmeasured = new Set();
  const parts = [];

  for (const [key, rawGrams, rfOverride] of spec.batch) {
    if (key.startsWith('@')) {
      const d = dishValues(key.slice(1), spec.id);
      const rfClass = rfOverride ?? 'none';
      const rf = rfClass === 'none' ? {} : RETENTION[rfClass];
      if (!rf) throw new Error(`${spec.id}: no retention class "${rfClass}" for ${key}`);
      parts.push({ key, grams: rawGrams, rawGrams, name: d.name, values: d.values, water: d.water, rf, rfClass, dishParts: d.usdaParts });
      continue;
    }
    const ing = ING[key];
    if (!ing) throw new Error(`${spec.id}: unknown ingredient "${key}"`);
    // Only a drained-off part (whey from hung curd) may have negative grams: it takes its own nutrients back out.
    if (rawGrams < 0 && !ing.subtract) throw new Error(`${spec.id}: "${key}" has negative grams but is not a subtract ingredient`);
    const { name, values, perRawGram, water } = ingredientValues(key);
    const grams = rawGrams * perRawGram; // grams of the food USDA analysed (cooked dal, not dry)
    const rfClass = rfOverride ?? spec.rf?.[key] ?? (ing.rf === 'none' ? 'none' : spec.cook?.[ing.rf] ?? ing.rf);
    const rf = rfClass === 'none' ? {} : RETENTION[rfClass];
    if (!rf) throw new Error(`${spec.id}: no retention class "${rfClass}" for ${key} (map its rf "${ing.rf}" in cook)`);
    parts.push({ key, fdc: ing.fdc, fill: ing.fill, grams, rawGrams, name, values, water, rf, rfClass, proxy: ing.proxy, sub: ing.per100g });
  }
  const rawTotal = parts.reduce((a, p) => a + p.rawGrams, 0);
  const baseG = Math.round(baseWeight(spec, parts) * 10) / 10;

  const proteinG = parts.reduce((a, p) => a + ((p.values.protein_g ?? 0) * p.grams) / 100, 0);
  const minorProtein = (values, grams) => ((values.protein_g ?? Infinity) * Math.abs(grams)) / 100 < AMINO_PROTEIN_SHARE * proteinG;
  for (const p of parts) {
    for (const c of COLS) {
      if (p.values[c] === undefined) {
        if (AMINO.includes(c) && minorProtein(p.values, p.grams)) continue;
        if (Math.abs(p.grams) / baseG >= MINOR_SHARE) unmeasured.add(c);
        continue;
      }
      base[c] += p.values[c] * (p.grams / 100) * (p.rf[c] ?? 1);
    }
  }
  for (const c of COLS) base[c] = (base[c] / baseG) * 100;
  const solids = parts.reduce((a, p) => a + p.grams * (1 - p.water / 100), 0);

  // Added fat, grams per 100 g of base. Plain bhaat has none.
  const fat = spec.fat ? FATS[spec.fat.type] : null;
  if (spec.fat && !fat) throw new Error(`${spec.id}: unknown fat "${spec.fat.type}"`);
  const fatValues = fat ? per100(fat.fdc, fat.fill, fat.fillCols).values : {};
  const levels = fatLevels(spec.fat, baseG, base.fat_g);
  if (spec.fat?.total_fat_pct && levels.light <= 0)
    problems.push(`the base alone already has ${base.fat_g.toFixed(1)} g fat per 100 g, more than the lowest total fat given`);
  const fatPer100Base = { light: round1(levels.light), normal: round1(levels.normal), heavy: round1(levels.heavy) };
  const normal = fatPer100Base.normal; // the stored, rounded level, so per100 is exactly base + fat
  if (normal / (100 + normal) >= MINOR_SHARE)
    for (const c of COLS)
      if (fatValues[c] === undefined && !(AMINO.includes(c) && minorProtein(fatValues, (baseG * fatPer100Base.heavy) / 100))) unmeasured.add(c);

  const asEaten = (fatG) => {
    const out = {};
    for (const c of COLS) {
      if (unmeasured.has(c)) continue;
      out[c] = (base[c] + ((fatValues[c] ?? 0) * fatG) / 100) / (1 + fatG / 100);
    }
    return out;
  };
  const per100Normal = asEaten(normal);

  // Checks the dataset test repeats on the output.
  // Energy agrees with the macros within 15%, by plain 4/4/9 or with fibre at 2 kcal/g (FAO 2003; EU 1169/2011).
  // USDA's carbohydrate is by difference and includes fibre, so a dish of nothing but raw watery vegetables
  // (kachumber) reads about 20% under plain 4/4/9 although every part is USDA's own analysed food.
  const atwater = 4 * per100Normal.protein_g + 4 * per100Normal.carbs_g + 9 * per100Normal.fat_g;
  const fibre = per100Normal.fiber_g ?? 0;
  const atwaterFibre = atwater - 2 * fibre;
  const off = (e) => Math.abs(e - per100Normal.kcal) / per100Normal.kcal;
  // Under 5 kcal (plain tea, black coffee) the 15% would be a fraction of a kcal: rounding, not a wrong number.
  if (per100Normal.kcal >= 5 && off(atwater) > 0.15 && off(atwaterFibre) > 0.15)
    problems.push(`kcal ${per100Normal.kcal.toFixed(0)} vs 4P+4C+9F ${atwater.toFixed(0)} (fibre at 2: ${atwaterFibre.toFixed(0)})`);
  // Cooked forms (dal, rice) count at their cooked weight here: the water they took up is already in them.
  const intake = parts.reduce((a, p) => a + p.grams, 0) + (spec.yield.water_g ?? 0);
  // A moisture_pct yield is checked only when water_g says how much water went in (0 when none): kneading water is
  // rarely listed for breads, so without it the check would only flag the missing water.
  const knownIntake = spec.yield.moisture_pct === undefined || typeof spec.yield.water_g === 'number';
  if (knownIntake && baseG > intake + 1) problems.push(`base yield ${baseG} g exceeds what went in (${intake.toFixed(0)} g)`);
  if (baseG < solids) problems.push(`base yield ${baseG} g is less than its dry matter ${solids.toFixed(0)} g`);
  const fatG = (baseG * normal) / 100;
  const moisture = ((baseG - solids) / (baseG + fatG)) * 100; // water share of the dish as eaten, normal level
  if (spec.fat && !(fatPer100Base.light < fatPer100Base.normal && fatPer100Base.normal < fatPer100Base.heavy))
    problems.push(`oil levels out of order ${JSON.stringify(fatPer100Base)}`);
  // The heavy level must still be food: doubling the ghee that holds a sweet together is not a richer sweet.
  if (spec.fat) {
    const heavy = asEaten(fatPer100Base.heavy);
    if (heavy.kcal > 650 || heavy.fat_g > 60)
      problems.push(`heavy level is ${heavy.kcal.toFixed(0)} kcal and ${heavy.fat_g.toFixed(0)} g fat per 100 g: use a published heavy_g or a smaller heavy_factor`);
  }

  const clean = (o) => Object.fromEntries(Object.entries(o).filter(([c]) => !unmeasured.has(c)).map(([c, v]) => [c, sig(v)]));
  const totalNormalG = baseG * (1 + normal / 100);
  return {
    problems,
    out: {
      id: spec.id,
      name: spec.name,
      aliases: spec.aliases,
      tier: spec.tier,
      group: spec.group,
      processing: spec.processing,
      refinedCarbs: !!spec.refined_carbs,
      fat: spec.fat ? { type: spec.fat.type, fried: !!(spec.fat.absorbed_pct ?? spec.fat.total_fat_pct), perBase100: fatPer100Base } : null,
      base: clean(base),
      per100: clean(per100Normal),
      // A share of the batch becomes grams of the whole batch as eaten at the normal level (base + fat).
      servings: spec.servings.map((s) => ({
        unit: s.unit,
        label: s.label,
        grams: s.share !== undefined ? round1(totalNormalG * s.share) : s.g,
        source: s.share !== undefined ? `${s.source} (cooked weight from the batch)` : s.source,
      })),
      // Provenance and the app's usda_parts: raw grams per gram of the dish as eaten at the normal level.
      // A sub-recipe (sev) has no single fdcId, so it is listed as its own parts.
      usdaParts: [
        ...parts.flatMap((p) =>
          p.dishParts
            ? // a dish used as an ingredient: its own parts, per gram of it, times its grams here
              p.dishParts.map(([id, share, fill]) => [id, sig((share * p.grams) / totalNormalG, 3), ...(fill ? [fill] : [])])
            : p.sub
            ? p.sub.map(([k, g]) => {
                const f = FATS[k] ?? ING[k];
                return [f.fdc, sig((p.grams * g) / 100 / totalNormalG, 3), ...(f.fill ? [f.fill] : [])];
              })
            : [[p.fdc, sig(p.grams / totalNormalG, 3), ...(p.fill ? [p.fill] : [])]],
        ),
        ...(fat ? [[fat.fdc, sig((baseG * normal) / 100 / totalNormalG, 3), ...(fat.fill ? [fat.fill] : [])]] : []),
      ],
      ...(spec.plate ? { plate: spec.plate } : null),
      ...(spec.estimated ? { estimated: spec.estimated } : null),
      sources: spec.plate ? plateSources(spec) : spec.sources.map((s) => (s.url ? `${s.cite}: ${s.url}` : s.cite)),
    },
    detail: { parts, baseG, rawTotal, solids, moisture, fatPer100Base, unmeasured: [...unmeasured], per100Normal, fatValues, base },
  };
}

const built = SPECS.filter((s) => !onlyFile || s.file === onlyName).map((s) => buildById(s.id, s.file));
let failed = 0;
for (const b of built) {
  for (const p of b.problems) {
    console.log(`PROBLEM ${b.spec.id}: ${p}`);
    failed++;
  }
}

if (onlyFile || argv.includes('--report')) {
  for (const { spec, out, detail } of built) {
    const p = out.per100;
    const fl = out.fat?.perBase100 ?? { light: 0, normal: 0, heavy: 0 };
    console.log(`\n${out.name}  (base ${detail.baseG} g from ${detail.rawTotal.toFixed(0)} g raw; moisture ${detail.moisture.toFixed(1)}%; fat/100 g base L${fl.light} N${fl.normal} H${fl.heavy} ${out.fat?.type ?? 'none'})`);
    console.log(`  per 100 g as eaten: ${p.kcal?.toFixed(0)} kcal  P ${p.protein_g?.toFixed(1)}  C ${p.carbs_g?.toFixed(1)}  F ${p.fat_g?.toFixed(1)}  Na ${p.sodium_mg?.toFixed(0)}  K ${p.potassium_mg?.toFixed(0)}  fibre ${p.fiber_g?.toFixed(1)}`);
    for (const s of out.servings) {
      const baseG = s.grams / (1 + fl.normal / 100);
      const line = ['light', 'normal', 'heavy'].map((lv) => {
        const f = (baseG * fl[lv]) / 100;
        const kcal = (out.base.kcal * baseG) / 100 + ((detail.fatValues.kcal ?? 0) * f) / 100;
        return `${lv} ${kcal.toFixed(0)} kcal (${f.toFixed(1)} g fat added)`;
      });
      console.log(`  ${s.label} (${s.grams} g): ${line.join(' · ')}`);
    }
    console.log(`  columns: ${Object.keys(out.per100).length}/${COLS.length}${detail.unmeasured.length ? `; unmeasured: ${detail.unmeasured.join(', ')}` : ''}`);
  }
}

if (failed) {
  console.log(`${failed} problems; not written`);
  process.exit(1);
}
if (onlyFile) {
  console.log(`\n${built.length} dishes from ${onlyName} built with no problems (--only: nothing written)`);
  process.exit(0);
}

const header = `/**
 * Indian dish library: GENERATED by scripts/build-indian-dishes.mjs from the recipe specs in
 * scripts/indian-food/. Do not hand-edit; change a spec and re-run the script.
 *
 * Every number comes from USDA FoodData Central (public domain) per ingredient, with USDA retention factors for
 * cooking, divided by the cooked weight. The cooking fat (vaghar, tawa or frying oil) is kept apart: \`base\` is per
 * 100 g of the dish without it (oil kneaded into a dough stays in the base), and \`fat.perBase100\` is grams of that
 * fat per 100 g of base at each oil level. \`per100\` is the dish as eaten at the normal level. A missing column means "not measured", never 0. Method and sources:
 * docs/indian-food/METHOD.md.
 */
export type OilLevel = 'light' | 'normal' | 'heavy';
export type IndianFatType = ${Object.keys(FATS).map((k) => JSON.stringify(k)).join(' | ')};
export type NutrientColumn = ${COLS.map((c) => JSON.stringify(c)).join(' | ')};
type Values = Partial<Record<NutrientColumn, number>>;

export interface IndianServing {
  /** The household word: katori, rotli, piece, plate, chamchi, glass. */
  unit: string;
  label: string;
  /** Grams as eaten at the normal oil level. */
  grams: number;
  source: string;
}

export interface IndianDish {
  id: string;
  name: string;
  /** Every name search, photo and voice should match: Gujarati, Hindi and English, and their usual spellings. */
  aliases: string[];
  tier: 'gujarati' | 'north' | 'punjabi' | 'more';
  group: string;
  processing: 'whole' | 'processed' | 'ultra_processed';
  refinedCarbs: boolean;
  /** null when no fat is cooked on (bhaat, rotli): the oil level doesn't apply. */
  fat: { type: IndianFatType; fried: boolean; perBase100: Record<OilLevel, number> } | null;
  base: Values;
  per100: Values;
  servings: IndianServing[];
  /**
   * [fdcId, grams of that USDA food per gram eaten at the normal level, fill fdcId]; the last part is the cooking
   * fat. A negative share is taken back out (the whey drained from hung curd). Dal and rice point at USDA's cooked forms, so their grams are cooked grams.
   */
  usdaParts: [number, number, number?][];
  /** Set on a plate of several dishes: [dish or add-on id, grams on one plate]. It is logged as those parts. */
  plate?: [string, number][];
  /** Why the numbers are less certain (an ingredient with no good USDA match). */
  estimated?: string;
  sources: string[];
}

/** Logged on its own, never part of a dish: ghee or butter on top, gol beside the rotlo. */
export interface IndianAddon {
  id: string;
  name: string;
  aliases: string[];
  fdcId: number;
  /** Set when the add-on is one of the cooking fats; its numbers are then INDIAN_FATS[fat].per100. */
  fat: IndianFatType | null;
  per100: Values;
  servings: IndianServing[];
  estimated?: string;
  sources: string[];
}
`;

const fatsTs = `export const INDIAN_FATS: Record<IndianFatType, { label: string; fdcId: number; per100: Values }> = ${JSON.stringify(
  Object.fromEntries(
    Object.entries(FATS).map(([k, f]) => [
      k,
      { label: f.label, fdcId: f.fdc, per100: Object.fromEntries(Object.entries(per100(f.fdc, f.fill, f.fillCols).values).map(([c, v]) => [c, sig(v)])) },
    ]),
  ),
  null,
  2,
)};\n`;

// In parts: TypeScript can't check one array literal of more than about a thousand dishes ("union type that is too
// complex to represent").
const PART = 250;
const parts = [];
for (let i = 0; i < built.length; i += PART) parts.push(built.slice(i, i + PART).map((b) => b.out));
const dishesTs = [
  ...parts.map((p, i) => `const PART_${i + 1}: IndianDish[] = ${JSON.stringify(p, null, 2)};\n`),
  `export const INDIAN_DISHES: IndianDish[] = [${parts.map((_, i) => `...PART_${i + 1}`).join(', ')}];\n`,
].join('\n');
// An add-on is one of the cooking fats (`fat`) or one plain ingredient (`ingredient`), logged by the spoon or piece.
const addonsOut = ALL_ADDONS.map((a) => {
  const src = a.fat ? FATS[a.fat] : ING[a.ingredient];
  if (!src || src.per100g) throw new Error(`add-on ${a.id}: needs a known fat or a plain ingredient`);
  const values = per100(src.fdc, src.fill, src.fillCols).values;
  return {
    id: a.id,
    name: a.name,
    aliases: a.aliases,
    fdcId: src.fdc,
    fat: a.fat ?? null,
    per100: Object.fromEntries(Object.entries(values).map(([c, v]) => [c, sig(v)])),
    servings: a.servings.map((s) => ({ unit: s.unit, label: s.label, grams: s.g, source: s.source })),
    ...(a.estimated ? { estimated: a.estimated } : null),
    sources: a.sources,
  };
});
const addonsTs = `export const INDIAN_ADDONS: IndianAddon[] = ${JSON.stringify(addonsOut, null, 2)};\n`;
writeFileSync(path.join(root, 'src/data/indianDishes.ts'), `${header}\n${fatsTs}\n${dishesTs}\n${addonsTs}`);
console.log(`wrote ${built.length} dishes and ${addonsOut.length} add-ons to src/data/indianDishes.ts`);
