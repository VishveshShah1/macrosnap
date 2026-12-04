import type { NutrientIndex } from './nutrientDb';
import { searchIndex } from './nutrientDb';
import { getJsonPref, setJsonPref } from './settings';

/**
 * What onboarding learns beyond the numbers: the physique you're after, which
 * muscles to grow, how you train, what you can't eat, and what's in your
 * kitchen. Splits, exercise picks, meal ideas and the AI prompts all read it.
 */

export type Physique = 'aesthetic' | 'mass' | 'athletic' | 'powerlifter' | 'hybrid';
export type Experience = 'beginner' | 'intermediate' | 'advanced';
export type Location = 'gym' | 'home' | 'both';
export type Muscle =
  | 'chest' | 'delts' | 'traps' | 'biceps' | 'triceps' | 'forearms' | 'abs' | 'obliques'
  | 'lats' | 'lowerback' | 'glutes' | 'quads' | 'hamstrings' | 'adductors' | 'calves';

export interface Personal {
  physique: Physique;
  focus: Muscle[];
  days: number;
  experience: Experience;
  location: Location;
  restrictions: string[];
  customRestriction: string;
  kitchen: string[];
  ingredients: string[];
}

export const PERSONAL_KEY = 'macrosnap.personal';
export const DEFAULT_PERSONAL: Personal = {
  physique: 'aesthetic',
  focus: [],
  days: 4,
  experience: 'intermediate',
  location: 'gym',
  restrictions: [],
  customRestriction: '',
  kitchen: ['microwave', 'stove'],
  ingredients: [],
};

export const getPersonal = () => getJsonPref<Personal>(PERSONAL_KEY, DEFAULT_PERSONAL);
export const setPersonal = (p: Personal) => setJsonPref(PERSONAL_KEY, p);

export const PHYSIQUES: { id: Physique; emoji: string; label: string; detail: string }[] = [
  { id: 'aesthetic', emoji: '🔺', label: 'Aesthetic / V-taper', detail: 'Wide shoulders and back, small waist' },
  { id: 'mass', emoji: '🦍', label: 'Mass / bodybuilder', detail: 'Size everywhere, high volume' },
  { id: 'athletic', emoji: '⚡', label: 'Lean athletic', detail: 'Fit, quick, functional' },
  { id: 'powerlifter', emoji: '🏆', label: 'Powerlifter', detail: 'Squat, bench and deadlift numbers' },
  { id: 'hybrid', emoji: '🤸', label: 'Hybrid', detail: 'Strength plus cardio' },
];

export const MUSCLE_LABEL: Record<Muscle, string> = {
  chest: 'Chest', delts: 'Shoulders', traps: 'Traps', biceps: 'Biceps', triceps: 'Triceps', forearms: 'Forearms',
  abs: 'Abs', obliques: 'Obliques', lats: 'Back', lowerback: 'Lower back', glutes: 'Glutes', quads: 'Quads',
  hamstrings: 'Hamstrings', adductors: 'Inner thighs', calves: 'Calves',
};

export const RESTRICTIONS = [
  'Vegetarian', 'Vegan', 'Pescatarian', 'Halal', 'Kosher', 'Lactose-free', 'Gluten-free',
  'Nut allergy', 'Egg allergy', 'Shellfish allergy', 'No pork', 'No beef', 'Low FODMAP',
];

export const KITCHEN: { id: string; emoji: string; label: string }[] = [
  { id: 'microwave', emoji: '🔲', label: 'Microwave' },
  { id: 'stove', emoji: '🔥', label: 'Stove' },
  { id: 'oven', emoji: '♨️', label: 'Oven' },
  { id: 'air_fryer', emoji: '🌪️', label: 'Air fryer' },
  { id: 'blender', emoji: '🥤', label: 'Blender' },
  { id: 'rice_cooker', emoji: '🍚', label: 'Rice cooker' },
  { id: 'grill', emoji: '🍖', label: 'Grill' },
  { id: 'kettle', emoji: '☕', label: 'Kettle' },
  { id: 'none', emoji: '🥪', label: 'No cooking' },
];

export const INGREDIENT_GROUPS: { title: string; items: { id: string; label: string }[] }[] = [
  {
    title: 'Protein',
    items: [
      { id: 'chicken', label: 'Chicken breast' }, { id: 'eggs', label: 'Eggs' }, { id: 'greek_yogurt', label: 'Greek yogurt' },
      { id: 'ground_beef', label: 'Ground beef' }, { id: 'turkey', label: 'Turkey' }, { id: 'tuna', label: 'Tuna' },
      { id: 'salmon', label: 'Salmon' }, { id: 'whey', label: 'Whey protein' }, { id: 'tofu', label: 'Tofu' },
      { id: 'beans', label: 'Beans' }, { id: 'cottage_cheese', label: 'Cottage cheese' },
    ],
  },
  {
    title: 'Carbs',
    items: [
      { id: 'rice', label: 'Rice' }, { id: 'oats', label: 'Oats' }, { id: 'bread', label: 'Bread' }, { id: 'pasta', label: 'Pasta' },
      { id: 'potatoes', label: 'Potatoes' }, { id: 'bananas', label: 'Bananas' }, { id: 'tortillas', label: 'Tortillas' },
      { id: 'berries', label: 'Berries' },
    ],
  },
  {
    title: 'Extras',
    items: [
      { id: 'peanut_butter', label: 'Peanut butter' }, { id: 'milk', label: 'Milk' }, { id: 'cheese', label: 'Cheese' },
      { id: 'frozen_veg', label: 'Frozen veg' }, { id: 'spinach', label: 'Spinach' }, { id: 'olive_oil', label: 'Olive oil' },
      { id: 'avocado', label: 'Avocado' }, { id: 'salsa', label: 'Salsa' },
    ],
  },
];

/* ---------------------------------------------------------------- split */

export interface SplitPlan {
  name: string;
  days: { weekday: string; label: string }[];
  why: string;
}

const WEEKDAYS: Record<number, string[]> = {
  2: ['Mon', 'Thu'],
  3: ['Mon', 'Wed', 'Fri'],
  4: ['Mon', 'Tue', 'Thu', 'Fri'],
  5: ['Mon', 'Tue', 'Wed', 'Fri', 'Sat'],
  6: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
};

/** A split from days per week, physique and experience — the standard templates. */
export function suggestSplit(p: Personal): SplitPlan {
  const days = Math.min(6, Math.max(2, p.days));
  const wd = WEEKDAYS[days];
  const mk = (name: string, labels: string[], why: string): SplitPlan => ({ name, days: labels.map((label, i) => ({ weekday: wd[i], label })), why });
  if (days <= 3) {
    if (p.physique === 'powerlifter') return mk('Full body: squat, bench, deadlift', ['Squat + bench', 'Deadlift + press', 'Squat + bench'].slice(0, days), 'Each big lift two or three times a week, the fastest way to raise them.');
    return mk('Full body', Array(days).fill('Full body'), `With ${days} days, training everything each session hits every muscle twice a week.`);
  }
  if (days === 4) {
    if (p.physique === 'powerlifter') return mk('Upper / Lower (strength)', ['Bench focus', 'Squat focus', 'Press focus', 'Deadlift focus'], 'Heavy main lift first each day, accessories after.');
    if (p.physique === 'hybrid' || p.physique === 'athletic') return mk('Upper / Lower + conditioning', ['Upper', 'Lower', 'Upper', 'Lower + conditioning'], 'Strength twice per muscle a week, with a conditioning finisher.');
    return mk(p.physique === 'aesthetic' ? 'Upper / Lower + delts & arms' : 'Upper / Lower', ['Upper', 'Lower', 'Upper', 'Lower'], 'Every muscle twice a week with room to recover — the most reliable 4-day split.');
  }
  if (days === 5) {
    if (p.physique === 'mass') return mk('Bro split', ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms'], 'One big session per muscle with lots of volume.');
    if (p.physique === 'powerlifter') return mk('Upper / Lower + bench day', ['Squat', 'Bench', 'Deadlift', 'Press', 'Bench volume'], 'Extra bench practice, the lift that responds best to frequency.');
    return mk('Push / Pull / Legs + Upper / Lower', ['Push', 'Pull', 'Legs', 'Upper', 'Lower'], 'Five sessions that still hit every muscle about twice a week.');
  }
  return mk('Push / Pull / Legs ×2', ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs'], 'High frequency and volume for experienced lifters.');
}

/* ------------------------------------------------- exercises per muscle */

const PICKS: Record<Muscle, { gym: string[]; home: string[] }> = {
  chest: { gym: ['Incline Dumbbell Press', 'Barbell Bench Press', 'Cable Crossover'], home: ['Push-Up', 'Dumbbell Bench Press', 'Dumbbell Fly'] },
  delts: { gym: ['Dumbbell Shoulder Press', 'Cable Lateral Raise', 'Reverse Pec Deck'], home: ['Dumbbell Shoulder Press', 'Dumbbell Lateral Raise', 'Arnold Press'] },
  traps: { gym: ['Shrug Machine', 'Face Pull', 'Dumbbell Shrug'], home: ['Dumbbell Shrug', 'Upright Row'] },
  biceps: { gym: ['Incline Dumbbell Curl', 'Preacher Curl Machine', 'Hammer Curl'], home: ['Dumbbell Bicep Curl', 'Hammer Curl', 'Chin-Up'] },
  triceps: { gym: ['Overhead Cable Tricep Extension', 'Rope Tricep Pushdown', 'Close-Grip Bench Press'], home: ['Tricep Dip', 'Skull Crusher', 'Tricep Kickback'] },
  forearms: { gym: ['Wrist Curl', 'Hammer Curl'], home: ['Wrist Curl', 'Hammer Curl'] },
  abs: { gym: ['Cable Crunch', 'Hanging Leg Raise', 'Ab Wheel Rollout'], home: ['Ab Wheel Rollout', 'Plank', 'Sit-Up'] },
  obliques: { gym: ['Cable Woodchop', 'Torso Rotation Machine'], home: ['Russian Twist', 'Plank'] },
  lats: { gym: ['Lat Pulldown', 'Chest-Supported Row Machine', 'Pull-Up'], home: ['Pull-Up', 'Dumbbell Row', 'Chin-Up'] },
  lowerback: { gym: ['Back Extension', 'Romanian Deadlift'], home: ['Back Extension', 'Romanian Deadlift'] },
  glutes: { gym: ['Hip Thrust Machine', 'Bulgarian Split Squat', 'Romanian Deadlift'], home: ['Barbell Hip Thrust', 'Bulgarian Split Squat', 'Walking Lunge'] },
  quads: { gym: ['Hack Squat Machine', 'Leg Press', 'Leg Extension'], home: ['Goblet Squat', 'Bulgarian Split Squat', 'Walking Lunge'] },
  hamstrings: { gym: ['Seated Leg Curl', 'Romanian Deadlift', 'Lying Leg Curl'], home: ['Romanian Deadlift', 'Walking Lunge'] },
  adductors: { gym: ['Hip Adduction Machine', 'Goblet Squat'], home: ['Goblet Squat', 'Walking Lunge'] },
  calves: { gym: ['Standing Calf Raise Machine', 'Seated Calf Raise'], home: ['Bodyweight Squat', 'Walking Lunge'] },
};

/** Two or three proven picks for a muscle, matched to where you train. */
export function exercisesFor(m: Muscle, location: Location): string[] {
  return PICKS[m][location === 'home' ? 'home' : 'gym'];
}

/* ------------------------------------------------------------ meal ideas */

interface Part {
  id: string;
  query: string;
  grams: number;
  optional?: boolean;
}

interface Template {
  name: string;
  parts: Part[];
  /** Any one of these is enough; empty = no cooking. */
  equipment: string[];
  tags: string[];
}

const Q = {
  chicken: 'Chicken, broilers or fryers, breast, meat only, cooked, roasted',
  rice: 'Rice, white, long-grain, regular, enriched, cooked',
  veg: 'Vegetables, mixed, frozen, cooked, boiled, drained, without salt',
  oats: 'Cereals, oats, regular and quick, not fortified, dry',
  banana: 'Bananas, raw',
  pb: 'Peanut butter, smooth style, without salt',
  milk: 'Milk, reduced fat, fluid, 2% milkfat, with added vitamin A and vitamin D',
  whey: 'Beverages, Protein powder whey based',
  yogurt: 'Yogurt, Greek, plain, nonfat',
  berries: 'Blueberries, raw',
  egg: 'Egg, whole, cooked, scrambled',
  bread: 'Bread, whole-wheat, commercially prepared',
  cheddar: 'Cheese, cheddar',
  tuna: 'Fish, tuna, light, canned in water, drained solids',
  avocado: 'Avocados, raw, all commercial varieties',
  beef: 'Beef, ground, 90% lean meat / 10% fat, crumbles, cooked, pan-browned',
  potato: 'Potatoes, baked, flesh and skin, without salt',
  salmon: 'Fish, salmon, Atlantic, farmed, cooked, dry heat',
  spinach: 'Spinach, cooked, boiled, drained, without salt',
  pasta: 'Pasta, cooked, enriched, without added salt',
  parmesan: 'Cheese, parmesan, grated',
  tofu: 'Tofu, raw, firm, prepared with calcium sulfate',
  beans: 'Beans, black, mature seeds, cooked, boiled, without salt',
  tortilla: 'Tortillas, ready-to-bake or -fry, flour, refrigerated',
  salsa: 'Sauce, salsa, ready-to-serve',
  cottage: 'Cheese, cottage, lowfat, 2% milkfat',
  turkey: 'Turkey, retail parts, breast, meat only, cooked, roasted',
  oil: 'Oil, olive, salad or cooking',
};

const TEMPLATES: Template[] = [
  { name: 'Chicken, rice & veg bowl', equipment: ['air_fryer', 'oven', 'stove', 'grill'], tags: ['meat'],
    parts: [{ id: 'chicken', query: Q.chicken, grams: 170 }, { id: 'rice', query: Q.rice, grams: 200 }, { id: 'frozen_veg', query: Q.veg, grams: 100, optional: true }] },
  { name: 'PB banana oat shake', equipment: ['blender'], tags: ['dairy', 'nuts'],
    parts: [{ id: 'milk', query: Q.milk, grams: 300 }, { id: 'bananas', query: Q.banana, grams: 120 }, { id: 'oats', query: Q.oats, grams: 40 }, { id: 'peanut_butter', query: Q.pb, grams: 32 }, { id: 'whey', query: Q.whey, grams: 30, optional: true }] },
  { name: 'Greek yogurt berry bowl', equipment: [], tags: ['dairy'],
    parts: [{ id: 'greek_yogurt', query: Q.yogurt, grams: 250 }, { id: 'berries', query: Q.berries, grams: 100, optional: true }, { id: 'oats', query: Q.oats, grams: 30, optional: true }] },
  { name: 'Scrambled eggs on toast', equipment: ['stove', 'microwave'], tags: ['egg', 'gluten'],
    parts: [{ id: 'eggs', query: Q.egg, grams: 150 }, { id: 'bread', query: Q.bread, grams: 64 }, { id: 'cheese', query: Q.cheddar, grams: 20, optional: true }] },
  { name: 'Tuna rice bowl', equipment: ['microwave', 'stove', 'rice_cooker'], tags: ['fish'],
    parts: [{ id: 'tuna', query: Q.tuna, grams: 140 }, { id: 'rice', query: Q.rice, grams: 200 }, { id: 'avocado', query: Q.avocado, grams: 50, optional: true }] },
  { name: 'Beef & potato skillet', equipment: ['stove', 'air_fryer', 'oven'], tags: ['meat', 'beef'],
    parts: [{ id: 'ground_beef', query: Q.beef, grams: 150 }, { id: 'potatoes', query: Q.potato, grams: 250 }, { id: 'frozen_veg', query: Q.veg, grams: 100, optional: true }] },
  { name: 'Salmon, potatoes & spinach', equipment: ['oven', 'air_fryer', 'stove'], tags: ['fish'],
    parts: [{ id: 'salmon', query: Q.salmon, grams: 150 }, { id: 'potatoes', query: Q.potato, grams: 250 }, { id: 'spinach', query: Q.spinach, grams: 60, optional: true }] },
  { name: 'Overnight oats', equipment: [], tags: ['dairy'],
    parts: [{ id: 'oats', query: Q.oats, grams: 60 }, { id: 'milk', query: Q.milk, grams: 250 }, { id: 'greek_yogurt', query: Q.yogurt, grams: 100, optional: true }, { id: 'berries', query: Q.berries, grams: 80, optional: true }] },
  { name: 'Chicken parmesan pasta', equipment: ['stove'], tags: ['meat', 'gluten', 'dairy'],
    parts: [{ id: 'chicken', query: Q.chicken, grams: 150 }, { id: 'pasta', query: Q.pasta, grams: 200 }, { id: 'cheese', query: Q.parmesan, grams: 15, optional: true }] },
  { name: 'Tofu veg stir-fry with rice', equipment: ['stove'], tags: ['soy'],
    parts: [{ id: 'tofu', query: Q.tofu, grams: 200 }, { id: 'rice', query: Q.rice, grams: 200 }, { id: 'frozen_veg', query: Q.veg, grams: 150, optional: true }] },
  { name: 'Bean & cheese burrito', equipment: ['microwave', 'stove'], tags: ['gluten', 'dairy', 'beans'],
    parts: [{ id: 'beans', query: Q.beans, grams: 130 }, { id: 'tortillas', query: Q.tortilla, grams: 70 }, { id: 'cheese', query: Q.cheddar, grams: 30, optional: true }, { id: 'salsa', query: Q.salsa, grams: 50, optional: true }] },
  { name: 'Cottage cheese & banana', equipment: [], tags: ['dairy'],
    parts: [{ id: 'cottage_cheese', query: Q.cottage, grams: 225 }, { id: 'bananas', query: Q.banana, grams: 100, optional: true }] },
  { name: 'Turkey sandwich', equipment: [], tags: ['meat', 'gluten'],
    parts: [{ id: 'turkey', query: Q.turkey, grams: 100 }, { id: 'bread', query: Q.bread, grams: 64 }, { id: 'cheese', query: Q.cheddar, grams: 20, optional: true }] },
  { name: 'Microwave egg & spinach mug omelette', equipment: ['microwave', 'stove'], tags: ['egg'],
    parts: [{ id: 'eggs', query: Q.egg, grams: 150 }, { id: 'spinach', query: Q.spinach, grams: 30, optional: true }, { id: 'cheese', query: Q.cheddar, grams: 20, optional: true }] },
  { name: 'Chicken & potato traybake', equipment: ['oven', 'air_fryer'], tags: ['meat'],
    parts: [{ id: 'chicken', query: Q.chicken, grams: 170 }, { id: 'potatoes', query: Q.potato, grams: 250 }, { id: 'olive_oil', query: Q.oil, grams: 10, optional: true }] },
  { name: 'Protein yogurt & PB toast', equipment: [], tags: ['dairy', 'gluten', 'nuts'],
    parts: [{ id: 'greek_yogurt', query: Q.yogurt, grams: 200 }, { id: 'bread', query: Q.bread, grams: 32 }, { id: 'peanut_butter', query: Q.pb, grams: 16 }] },
];

/** Which tags each restriction rules out. */
const BANS: Record<string, string[]> = {
  Vegetarian: ['meat', 'beef', 'fish', 'shellfish'],
  Vegan: ['meat', 'beef', 'fish', 'shellfish', 'dairy', 'egg'],
  Pescatarian: ['meat', 'beef'],
  Halal: ['pork'],
  Kosher: ['pork', 'shellfish', 'meat+dairy'],
  'Lactose-free': ['dairy'],
  'Gluten-free': ['gluten'],
  'Nut allergy': ['nuts'],
  'Egg allergy': ['egg'],
  'Shellfish allergy': ['shellfish'],
  'No pork': ['pork'],
  'No beef': ['beef'],
  'Low FODMAP': ['beans'],
};

export interface MealIdea {
  name: string;
  equipment: string | null;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  parts: { label: string; grams: number; fdcId: number }[];
}

/**
 * Meals you can make right now: every required ingredient on your list,
 * cookable with something you own, nothing your restrictions rule out.
 * Calories and macros come from the bundled USDA data for each ingredient.
 */
export function mealIdeas(p: Personal, index: NutrientIndex, limit = 6): MealIdea[] {
  const have = new Set(p.ingredients);
  const kitchen = new Set(p.kitchen);
  const banned = new Set(p.restrictions.flatMap((r) => BANS[r] ?? []));
  const out: MealIdea[] = [];
  for (const tpl of TEMPLATES) {
    const tags = new Set(tpl.tags);
    if (tags.has('meat') && tags.has('dairy')) tags.add('meat+dairy');
    if ([...tags].some((t) => banned.has(t))) continue;
    if (tpl.equipment.length && !tpl.equipment.some((e) => kitchen.has(e))) continue;
    const parts = tpl.parts.filter((x) => !x.optional || have.has(x.id));
    if (!parts.every((x) => have.has(x.id))) continue;
    let calories = 0, protein = 0, carbs = 0, fat = 0;
    const used: MealIdea['parts'] = [];
    let ok = true;
    for (const part of parts) {
      const food = searchIndex(index, part.query, 1)[0]?.food;
      if (!food) {
        ok = false;
        break;
      }
      const f = part.grams / 100;
      calories += (food.per100.kcal ?? 0) * f;
      protein += (food.per100.protein_g ?? 0) * f;
      carbs += (food.per100.carbs_g ?? 0) * f;
      fat += (food.per100.fat_g ?? 0) * f;
      used.push({ label: food.name, grams: part.grams, fdcId: food.fdcId });
    }
    if (!ok) continue;
    out.push({ name: tpl.name, equipment: tpl.equipment.find((e) => kitchen.has(e)) ?? null, calories, protein, carbs, fat, parts: used });
  }
  // Highest protein per calorie first — the useful ones for most goals.
  return out.sort((a, b) => b.protein / b.calories - a.protein / a.calories).slice(0, limit);
}

/** A line for AI prompts so plans respect what you've told the app. */
export function personalContext(p: Personal): string {
  const bits = [
    `Physique goal: ${PHYSIQUES.find((x) => x.id === p.physique)?.label}`,
    p.focus.length ? `Muscles to prioritise: ${p.focus.map((m) => MUSCLE_LABEL[m]).join(', ')}` : '',
    `Trains ${p.days} days/week at ${p.location === 'both' ? 'gym and home' : p.location}, ${p.experience}`,
    p.restrictions.length || p.customRestriction ? `Dietary restrictions (must respect): ${[...p.restrictions, p.customRestriction].filter(Boolean).join(', ')}` : '',
    p.kitchen.length ? `Kitchen: ${p.kitchen.join(', ')}` : '',
    p.ingredients.length ? `Usually has: ${p.ingredients.join(', ')}` : '',
  ];
  return bits.filter(Boolean).join('\n');
}
