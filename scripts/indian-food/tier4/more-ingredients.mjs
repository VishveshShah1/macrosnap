// USDA rows used only by the third pass (2026-12-26). `water` is the row's own water per 100 g; `rf` is the retention
// group for cooking losses ('none' for foods eaten raw or already cooked in the row).
export const NEW_INGREDIENTS = {
  cheese_processed: { fdc: 325198, water: 39.6, rf: 'none' }, // Cheese, pasteurized process, American (the nearest row to Amul-style processed cheese)
  mozzarella: { fdc: 170900, water: 44.8, rf: 'none' }, // Cheese, mozzarella, low moisture, part-skim, shredded
  banana: { fdc: 173944, water: 74.9, rf: 'none' }, // Bananas, raw
  dry_figs: { fdc: 746768, water: 30, rf: 'none' }, // Figs, dried, uncooked (anjeer)
  ragi_flour: { fdc: 172023, water: 8.67, rf: 'flour' }, // Millet flour. USDA has no finger millet: its calcium is far higher than this row's
  buckwheat_flour: { fdc: 170687, water: 11.2, rf: 'flour' }, // Buckwheat flour, whole-groat (kuttu)
  puff_pastry: { fdc: 172738, water: 7.4, rf: 'none' }, // Puff pastry, frozen, ready-to-bake, baked. Specs give 0.7 g of it per gram of raw sheet (labels: about 390 kcal per 100 g raw)
  mayonnaise: { fdc: 171009, water: 21.6, rf: 'none' }, // Salad dressing, mayonnaise, regular
  chicken_mince: { fdc: 171116, water: 73.2, rf: 'poultry' }, // Chicken, ground, raw
  chicken_wings: { fdc: 172390, water: 69.2, rf: 'poultry' }, // Chicken, wing, meat and skin, raw
  cocoa: { fdc: 169593, water: 3, rf: 'none' }, // Cocoa, dry powder, unsweetened
  dark_chocolate: { fdc: 167976, water: 0.7, rf: 'none' }, // Candies, semisweet chocolate
  coffee_instant: { fdc: 171893, water: 3.1, rf: 'none' }, // Coffee, instant, regular, powder
  coconut_water: { fdc: 170174, water: 95, rf: 'none' }, // Coconut water (liquid from coconuts)
  custard_apple: { fdc: 171725, water: 71.5, rf: 'none' }, // Custard-apple (bullock's-heart), raw: ramphal, the closest row to sitaphal
  grapes: { fdc: 174683, water: 80.5, rf: 'none' }, // Grapes, red or green, raw
  rusk: { fdc: 174981, water: 5.5, rf: 'none' }, // Crackers, rusk toast
  noodles_instant: { fdc: 171177, water: 6.52, rf: 'none' }, // Soup, ramen noodle, any flavor, dry: fried noodle cake with its seasoning (440 kcal, 17.6 g fat; Maggi's label is 427 kcal, 15.7 g)
  egg_yolk: { fdc: 172184, water: 52.3, rf: 'egg' }, // Egg, yolk, raw, fresh (bebinca)
  crab: { fdc: 174204, water: 79, rf: 'fish' }, // Crustaceans, crab, blue, raw (crab curry)
  chikoo: { fdc: 167759, water: 78, rf: 'veg' }, // Sapodilla, raw (chikoo, sapota)
  watermelon: { fdc: 167765, water: 91.4, rf: 'veg' }, // Watermelon, raw
  club_soda: { fdc: 174842, water: 99.9, rf: 'none' }, // Club soda
};
export const DISHES = [];
