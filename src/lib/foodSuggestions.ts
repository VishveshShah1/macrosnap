import type { MicroKey } from './micros';
import type { DbFood, NutrientIndex } from './nutrientDb';

/**
 * "Low on magnesium? Pumpkin seeds, spinach, black beans…" — Cronometer-style
 * suggestions straight from the bundled USDA data. Ranked by nutrient per
 * 100 kcal (density), so a food has to deliver the nutrient without a pile of
 * calories, then filtered to everyday whole foods in the form you'd eat them.
 */

const EVERYDAY = new Set([
  'Dairy and Egg Products',
  'Poultry Products',
  'Fruits and Fruit Juices',
  'Pork Products',
  'Vegetables and Vegetable Products',
  'Nut and Seed Products',
  'Beef Products',
  'Finfish and Shellfish Products',
  'Legumes and Legume Products',
  'Lamb, Veal, and Game Products',
  'Cereal Grains and Pasta',
  'Breakfast Cereals',
]);

// Forms nobody eats as-is, or that inflate density (powders, dried concentrates, raw meat).
const SKIP = /\b(dry|dried|powder|dehydrated|freeze-dried|flour|meal|concentrate|infant|bran|germ|liver|kidney|organ|giblets|variety meats|by-products|imitation|ns as to|leaves|fermented|japanese|kimchi|with added|fortified|soymilk)\b/i;
const RAW_OK = new Set(['Fruits and Fruit Juices', 'Vegetables and Vegetable Products', 'Nut and Seed Products', 'Dairy and Egg Products']);

// Foods people actually keep around; matched against the start of the USDA name.
const COMMON = [
  'spinach', 'broccoli', 'kale', 'peppers, sweet', 'tomatoes', 'carrots', 'potatoes', 'sweet potato', 'mushrooms, white', 'mushrooms, brown',
  'peas, green', 'edamame', 'avocados', 'bananas', 'oranges', 'kiwifruit', 'strawberries', 'blueberries', 'raspberries', 'apples', 'mangos',
  'guavas', 'papayas', 'cantaloupe', 'apricots', 'figs', 'dates', 'prunes', 'raisins',
  'chicken, broiler', 'chicken, broilers', 'turkey', 'beef, ground', 'beef, top sirloin', 'beef, round', 'pork, fresh, loin', 'lamb',
  'fish, salmon', 'fish, tuna', 'fish, sardine', 'fish, cod', 'fish, trout', 'fish, mackerel', 'fish, tilapia', 'fish, herring', 'crustaceans, shrimp', 'mollusks, mussel', 'mollusks, oyster', 'mollusks, clam',
  'egg, whole', 'milk, reduced fat', 'milk, lowfat', 'milk, whole', 'milk, nonfat', 'yogurt, greek', 'yogurt, plain', 'cheese, cheddar', 'cheese, mozzarella', 'cheese, cottage', 'cheese, parmesan', 'kefir',
  'tofu, firm', 'tofu, raw', 'beans, black', 'beans, kidney', 'beans, pinto', 'beans, navy', 'beans, white', 'lentils', 'chickpeas', 'peanuts', 'peanut butter', 'hummus',
  'nuts, almonds', 'nuts, cashew', 'nuts, walnuts', 'nuts, pistachio', 'nuts, brazilnuts', 'seeds, pumpkin', 'seeds, sunflower', 'seeds, chia', 'seeds, flaxseed', 'seeds, sesame', 'flaxseed',
  'oats', 'cereals, oats', 'rice, brown', 'quinoa', 'bread, whole-wheat', 'pasta, whole-wheat', 'barley', 'buckwheat',
  'asparagus', 'brussels sprouts', 'cauliflower', 'cabbage', 'beets', 'squash', 'pumpkin', 'corn, sweet', 'lettuce, cos or romaine', 'collards', 'swiss chard', 'chard, swiss',
];
const isCommon = (name: string) => {
  const n = name.toLowerCase();
  // Whole-word prefix: "lamb" must not match "lambsquarters".
  return COMMON.some((c) => n === c || n.startsWith(`${c},`) || n.startsWith(`${c} `));
};

export interface FoodSuggestion {
  food: DbFood;
  /** Amount in 100 g of the food. */
  per100g: number;
  /** Plain name: the part before the first comma, plus one detail. */
  short: string;
}

function shortName(name: string): string {
  const parts = name.split(',').map((p) => p.trim());
  return parts.length > 1 ? `${parts[0]} (${parts[1].toLowerCase()})` : parts[0];
}

export function foodsRichIn(index: NutrientIndex, key: MicroKey | 'potassium_mg', limit = 5): FoodSuggestion[] {
  const scored: { food: DbFood; score: number; per100g: number }[] = [];
  for (const food of index.byId.values()) {
    if (!EVERYDAY.has(food.category) || !isCommon(food.name)) continue;
    const kcal = food.per100.kcal;
    const amount = food.per100[key];
    if (!amount || !kcal || kcal < 15) continue;
    const name = food.name.toLowerCase();
    if (SKIP.test(name)) continue;
    // Raw is fine for produce, nuts and dairy, not for meat, fish, grains or legumes.
    if (/\braw\b/.test(name) && !RAW_OK.has(food.category)) continue;
    // Density (per 100 kcal) balanced against how much a normal 100 g portion gives,
    // so neither "a sprinkle of parsley" nor "a calorie bomb" wins.
    scored.push({ food, score: (amount / kcal) * Math.sqrt(amount), per100g: amount });
  }
  scored.sort((a, b) => b.score - a.score);
  // One per kind of food: "Spinach, cooked" and "Spinach, raw" are the same suggestion.
  const seen = new Set<string>();
  const out: FoodSuggestion[] = [];
  for (const s of scored) {
    const head = s.food.name.split(',')[0].trim().toLowerCase();
    if (seen.has(head)) continue;
    seen.add(head);
    out.push({ food: s.food, per100g: s.per100g, short: shortName(s.food.name) });
    if (out.length >= limit) break;
  }
  return out;
}
