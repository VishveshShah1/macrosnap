// Common representation for supplemental recipes. Yield is the assumed *finished* mass,
// including absorbed oil. For fried foods the generator removes intrinsic fat first.
// A one-source fat range is a sensitivity estimate, not three observed values.
export const fried = (pct, type = 'sunflower_oil') => ({
  type, total_fat_pct: { light: pct * .8, normal: pct, heavy: pct * 1.25 },
});
export const cooked = (g, type = 'sunflower_oil', heavy_factor = 2) => ({ type, g, heavy_factor });

export function recipe(name, group, aliases, urls, grams, fat, water, finished, unit, portions, note, opts = {}) {
  const sweet = group === 'Mithai and sweets';
  const cold = opts.cold;
  const fry = !!fat?.total_fat_pct;
  const raw = Object.values(grams).reduce((a,b) => a + b, 0);
  const input = raw + water + (fat?.g ?? 0);
  const how = opts.moisture ? note : 'Assumed cooked batch ' + finished + ' g including oil. ' + note;
  return {
    id: name.toLowerCase().replaceAll(' ', '-'), name, aliases, group,
    processing: opts.whole ? 'whole' : 'processed',
    refined_carbs: opts.refined ?? sweet,
    batch: Object.entries(grams).map(([key, g]) => [key, g, opts.rf?.[key] ?? (cold ? 'none' : undefined)]),
    cook: {
      veg: fry ? 'veg_stirfry' : 'veg_boiled', root: fry ? 'root_stirfry' : 'root_boiled',
      leafy: 'greens_stirfry', poultry: 'poultry_roasted', meat: 'lamb_braised', egg: 'egg_scrambled',
      fish: 'fish_lean_fried_coated', dairy: 'milk_heated', bread: 'flour_sauteed',
      flour: 'flour_sauteed', grain: 'rice_water_used', legume: fry ? 'legume_fried' : 'legume_boiled',
    },
    rf: { paneer: 'cheese_cooked', potato: opts.potatoFried ? 'potato_fried' : 'potato_boiled', ...opts.rf },
    fat, yield: opts.moisture ? { water_g: water, moisture_pct: opts.moisture, how }
      : { water_g: water, eaten_change_pct: (finished / input - 1) * 100, how },
    servings: [{ unit, label: '1 ' + unit, share: 1 / portions,
      source: 'Recipe-based household estimate, 1/' + portions + ' of the modeled batch. ' + note }],
    estimated: note + ' Finished weight and portion size are estimates.',
    sources: urls.map(url => ({ cite: new URL(url).hostname.replace(/^www\./,''), url })),
  };
}
