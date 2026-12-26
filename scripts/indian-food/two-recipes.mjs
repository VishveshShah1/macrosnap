// The 2026-12-26 additions (missing snacks, sweets, breads, curries, drinks and plates) in one compact form that
// keeps both home recipes' weights on the page and lets the code average them, so a spec can be checked against its
// two sources line by line. RECIPE-SPEC.md's rules, applied here:
//   - B is scaled to A's main ingredient (`main`: one key, or several whose sum is matched);
//   - an ingredient in both recipes is their mean; one only in one recipe counts half;
//   - `null` means "to taste" or unmeasured: the other recipe's amount is taken whole;
//   - where only one usable recipe was found, `b` is left out and the dish says so;
//   - `fat` (the pan's fat, not frying oil) and `water` average the same way.
// Only ingredient weights and the page address come from a recipe, never its text. Frying fat comes from a label or a
// lab study (`fried(pct)`), never from the recipe or its nutrition panel.

/** Frying oil as the fried food's total fat, from one published figure: light 0.8 and heavy 1.25 times it (assumed). */
export const fried = (pct, type = 'sunflower_oil') => ({
  type, total_fat_pct: { light: round(pct * 0.8), normal: round(pct), heavy: round(pct * 1.25) },
});
/** The same from a lab study or labels that give a low, a middle and a high figure. */
export const friedRange = (light, normal, heavy, type = 'sunflower_oil') => ({ type, total_fat_pct: { light, normal, heavy } });
const round = (x, n = 1) => Math.round(x * 10 ** n) / 10 ** n;

/** Frying oil as the share of the eaten weight taken up, for a dough or filling already rich in fat. */
export const takesUp = (light, normal, heavy, type = 'sunflower_oil') => ({ type, absorbed_pct: { light, normal, heavy } });

/** Open Food Facts label as a source line: `off('8904063281630', 'Haldiram’s Malai Kofta', '13.4 g fat')`. */
export const off = (code, what, figures) => ({
  cite: `${what}, label on Open Food Facts (ODbL): ${figures} per 100 g`,
  url: `https://world.openfoodfacts.org/product/${code}`,
});

/** Means of the two recipes, per batch of A. */
export function meanOf({ main, a: [, A], b }) {
  if (!b) return { grams: Object.fromEntries(Object.entries(A).map(([k, g]) => [k, g ?? 0])), scale: 1 }; // the only page found
  const B = b[1];
  const keys = [].concat(main);
  const total = (r, which) => {
    const t = keys.reduce((s, k) => s + (r[k] ?? 0), 0);
    if (!t) throw new Error(`recipe ${which} has none of its main ingredient (${keys.join(', ')})`);
    return t;
  };
  const scale = total(A, 'A') / total(B, 'B');
  const out = {};
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
    const x = A[k];
    const y = B[k] === undefined || B[k] === null ? B[k] : B[k] * scale;
    if (x === undefined) out[k] = (y ?? 0) / 2;
    else if (y === undefined) out[k] = (x ?? 0) / 2;
    else if (x === null || y === null) out[k] = x ?? y ?? 0;
    else out[k] = (x + y) / 2;
  }
  return { grams: out, scale };
}

export const COOK = (fry) => ({
  veg: fry ? 'veg_stirfry' : 'veg_boiled', root: fry ? 'root_stirfry' : 'root_boiled', leafy: 'greens_stirfry',
  poultry: fry ? 'poultry_roasted' : 'poultry_braised', meat: 'lamb_braised', egg: 'egg_scrambled',
  fish: fry ? 'fish_lean_fried_coated' : 'fish_lean_simmered', dairy: 'milk_heated', bread: fry ? 'flour_sauteed' : 'flour_baked',
  flour: fry ? 'flour_sauteed' : 'flour_boiled', grain: 'rice_water_used', legume: fry ? 'legume_fried' : 'legume_boiled',
  nut: 'nuts_roasted',
});

/**
 * One dish from two recipes. `o`:
 *   main, a: [url, grams], b: [url, grams]
 *   fat      `fried(…)`, or { type, heavy_factor } with the grams in the recipes' own `fat` lines (mean), or null
 *   add      grams settled another way (`note` says how), replacing any mean
 *   moisture | loss | finished   the yield: water share as eaten, share of the pot boiled off, or finished grams
 *   how      where that figure comes from
 *   serve    [[unit, share of the batch or { g }, label?, source?], …]
 *   note     why the numbers are less certain
 *   src      extra sources (labels, studies)
 *   whole, refined, cold, rf, id
 */
export function pair(name, group, aliases, o) {
  const { grams, scale } = meanOf(o);
  const isFried = !!(o.fat?.total_fat_pct ?? o.fat?.absorbed_pct);
  const fatG = round(grams.fat ?? 0);
  const water = round(o.water ?? grams.water ?? 0);
  delete grams.fat;
  delete grams.water;
  Object.assign(grams, o.add ?? {});
  // Neither recipe gives the salt: about 1% of what goes in (RECIPE-SPEC.md), and the note says so.
  const saltGuess = 'salt' in grams && !grams.salt;
  if (saltGuess) grams.salt = 0.01 * (Object.values(grams).reduce((s, g) => s + g, 0) + (o.saltOf === 'dry' ? 0 : water * 0.7));
  const only = o.b ? '' : 'Only one home recipe was found.';
  const note = [o.note, only, saltGuess ? 'Salt assumed (about 1%).' : ''].filter(Boolean).join(' ');
  const batch = Object.entries(grams)
    .filter(([, g]) => Math.abs(g) >= 0.05)
    .map(([k, g]) => [k, round(g, Math.abs(g) < 10 ? 2 : 1), ...(o.cold ? ['none'] : [])]);
  const raw = batch.reduce((s, [, g]) => s + g, 0);
  // A recipe's pan fat with no `fat` option would silently vanish from the dish.
  if (fatG > 0 && o.fat === undefined) throw new Error(`${name}: the recipes give ${fatG} g of pan fat, but no fat option says what kind`);
  const fat = !o.fat ? null : isFried ? o.fat : { type: o.fat.type, g: o.fat.g ?? fatG, ...(o.fat.heavy_g ? { heavy_g: o.fat.heavy_g } : { heavy_factor: o.fat.heavy_factor ?? 2 }) };
  if (fat && !isFried && !(fat.g > 0)) throw new Error(`${name}: no fat in either recipe`);
  const how = o.how ?? 'Assumed from the weights that go in.';
  const y = o.moisture !== undefined ? { ...(o.water === undefined && !grams.water ? {} : { water_g: water }), moisture_pct: o.moisture, how }
    : o.loss !== undefined ? { water_g: water, loss_pct: o.loss, how }
    : o.finished !== undefined ? { water_g: water, eaten_change_pct: (o.finished / (raw + water + (isFried ? 0 : fat?.g ?? 0)) - 1) * 100, how: `Finished batch ${o.finished} g including its fat. ${how}` }
    : o.yield;
  if (!y) throw new Error(`${name}: no yield`);
  const host = (u) => new URL(u).hostname.replace(/^www\./, '');
  return {
    id: o.id ?? name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name, aliases, group,
    processing: o.whole ? 'whole' : 'processed',
    refined_carbs: !!o.refined,
    batch,
    cook: { ...COOK(isFried), ...o.cook },
    rf: { paneer: 'cheese_cooked', potato: isFried ? 'potato_fried' : 'potato_boiled', ...(batch.some(([k]) => k === 'tomato') ? { tomato: 'tomato_boiled' } : {}), ...o.rf },
    fat,
    yield: y,
    servings: o.serve.map(([unit, amount, label, source]) => ({
      unit, label: label ?? `1 ${unit}`,
      ...(typeof amount === 'number' ? { share: amount } : { g: amount.g }),
      source: source ?? (typeof amount === 'number' ? `${host(o.a[0])}: the batch makes ${round(1 / amount)}` : 'Assumed portion'),
    })),
    ...(note ? { estimated: note } : {}),
    sources: [
      { cite: `${host(o.a[0])} (home recipe, weights only)`, url: o.a[0] },
      ...(o.b ? [{ cite: `${host(o.b[0])} (home recipe, weights only${Math.abs(scale - 1) > 0.02 ? `, scaled ×${round(scale, 2)}` : ''})`, url: o.b[0] }] : []),
      ...(o.src ?? []),
    ],
  };
}

/** A plate or a filled bun: other dishes of this library put together (`parts`: [key or '@dish', grams]), making `n`. */
export function plate(name, group, aliases, { parts, fat = null, unit = 'plate', n = 1, label, loss = 0, water = 0, how, note, src, id, refined = true, extra = [] }) {
  const total = parts.reduce((s, [, g]) => s + g, 0) + (fat?.g ?? 0);
  // One recipe says so; one label or USDA row is a measurement, not a recipe.
  const only = src.length === 1 && !/openfoodfacts|^USDA/.test(src[0].url ?? src[0].cite) && !/Only one home recipe/.test(note ?? '') ? 'Only one home recipe was found.' : '';
  return {
    id: id ?? name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name, aliases, group, processing: 'processed', refined_carbs: refined,
    batch: parts.map(([k, g]) => (k.startsWith('@') ? [k, g] : [k, g, 'none'])),
    cook: {}, fat,
    yield: { ...(water ? { water_g: water, loss_pct: loss } : { base_g: round((total - (fat?.g ?? 0)) * (1 - loss / 100)) }), how: how ?? 'The parts as served, put together: nothing more cooks off.' },
    servings: [{ unit, label: label ?? `1 ${unit}`, share: 1 / n, source: n === 1 ? 'The parts as served' : `The parts make ${n}` }, ...extra],
    ...(note || only ? { estimated: [note, only].filter(Boolean).join(' ') } : {}),
    sources: src,
  };
}

/**
 * A plate that is really several dishes side by side (pav bhaji, dal bhaat, a thali): `parts` is [dish or add-on id, grams].
 * The search list shows its total; the food card then lists the parts, so one of them can be changed or taken off
 * (`plateItems` in src/lib/indianFood.ts). Its sources are its parts' sources, which the build script copies in.
 */
export function combo(name, aliases, parts, { note = '', id, label, unit = 'plate' } = {}) {
  const addon = { 'butter-on-top': 'butter_salted', 'ghee-on-top': 'ghee_in_dough' };
  return {
    id: id ?? name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name, aliases, group: 'Plates', processing: 'processed', refined_carbs: true, plate: parts,
    batch: parts.map(([k, g]) => (addon[k] ? [addon[k], g, 'none'] : [`@${k}`, g])),
    cook: {}, fat: null,
    yield: { base_g: round(parts.reduce((s, [, g]) => s + g, 0)), how: 'The dishes as served, side by side: nothing more cooks off.' },
    servings: [{ unit, label: label ?? `1 ${unit}`, share: 1, source: 'A usual plate, assumed' }],
    estimated: ['How much is on the plate is assumed; each part can be changed on the food card.', note].filter(Boolean).join(' '),
    sources: [],
  };
}
