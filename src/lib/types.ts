export type MealCategory = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'uncategorized' | 'supplements';

/** The parts of the day food can go in, in display order (pickers offer these). */
export const MEAL_CATEGORIES: MealCategory[] = [
  'breakfast',
  'lunch',
  'dinner',
  'snack',
  'uncategorized',
];

/** Today's sections: the meals, then supplements (logged from the Supplements screen). */
export const DAY_SECTIONS: MealCategory[] = [...MEAL_CATEGORIES, 'supplements'];

export const CATEGORY_LABEL: Record<MealCategory, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snacks',
  uncategorized: 'Uncategorized',
  supplements: 'Supplements',
};
export type Sex = 'male' | 'female';
export type Activity = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type Goal = 'lose' | 'lose_slow' | 'maintain' | 'gain_slow' | 'gain' | 'lean_bulk';
export type EntrySource = 'ai' | 'barcode' | 'usda' | 'manual' | 'supplement';

/**
 * How industrially processed a food is, roughly following the NOVA groups.
 * Ultra-processed items are the ones the app warns about.
 */
export type ProcessingLevel = 'whole' | 'processed' | 'ultra_processed';

/** One identified food component. Grams are the model's portion estimate. */
export interface FoodItem {
  /** Optional recipe metadata. Amount is the normal serving mass, or a measured total if weighed. */
  indian?: { id: string; level?: import('../data/indianDishes').OilLevel; amount: number; weighed: boolean };
  name: string;
  estimated_grams: number;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  /** Micronutrients are optional so entries saved before they existed still load. */
  sugar_g?: number;
  sodium_mg?: number;
  potassium_mg?: number;
  processing?: ProcessingLevel;
  /** True when the carbohydrate is largely refined — white bread, pastry, soda. */
  refined_carbs?: boolean;
  /**
   * Vitamins, minerals and the rest, for THIS portion. Always from a database
   * (see micros.ts), never guessed. A missing key means "not measured", not 0.
   */
  micros?: Partial<Record<import('./micros').MicroKey, number>>;
  /** Where `micros` came from, shown on the review card and in the report. */
  microSource?: MicroSource;
  /**
   * The vision model's description of this food in USDA terms, e.g.
   * "Chicken, broilers or fryers, thigh, meat only, cooked, roasted". Used to
   * look the food up in the bundled USDA database.
   */
  usda_query?: string;
  /**
   * A known USDA match: [fdcId, share of grams, fill fdcId]. Set by the menu
   * library (curated) and USDA search results; resolved into `micros` before saving.
   */
  usda_parts?: [number, number, number?][];
  /**
   * True when calories and macros were also taken from the USDA match (foods
   * described in words, imported recipes). Photo scans keep the model's macros.
   */
  macrosFromUsda?: boolean;
  /**
   * Set on supplements. Folic acid and preformed vitamin A are kept apart
   * because their upper limits apply to those forms only.
   */
  supplement?: { folicAcidUg?: number; preformedVitaminAUg?: number };
}

export type MicroSource =
  /** Lab-measured USDA FoodData Central data. */
  | { kind: 'usda'; fdcId: number; name: string; composite?: boolean }
  /** Only what the product label lists (barcode, branded USDA entries). */
  | { kind: 'label' }
  /** Old entries whose micros were AI estimates, before database matching existed. */
  | { kind: 'estimate' };

export interface Totals {
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  sugar_g: number;
  sodium_mg: number;
  potassium_mg: number;
}

/** Raw shape returned by the vision model before any guarding is applied. */
export interface AnalysisResult {
  dish_name: string;
  /** Local recipe lookups have no model confidence score. */
  confidence: number | null;
  items: FoodItem[];
  notes?: string;
}

export interface MealEntry {
  id: number;
  timestamp: number;
  day: string;
  category: MealCategory;
  photoUri: string | null;
  title: string;
  items: FoodItem[];
  totals: Totals;
  source: EntrySource;
  confidence: number | null;
}

export interface UserProfile {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activity: Activity;
  goal: Goal;
  calorieTarget: number;
  proteinTarget: number;
  carbTarget: number;
  fatTarget: number;
  /** Derived from the sex-specific adequate intake, scaled for body size. */
  potassiumTarget: number;
  /**
   * Chosen rate of gain for a lean bulk, in kg per week. Only meaningful when
   * `goal` is 'lean_bulk'; the other goals carry a fixed calorie delta.
   */
  leanRateKgPerWeek?: number;
  createdAt: number;
}

export interface WeightEntry {
  id: number;
  day: string;
  weightKg: number;
  timestamp: number;
}

export interface DayLog {
  day: string;
  entries: MealEntry[];
  totals: Totals;
  waterMl: number;
  /** Calories the cardio machines reported for this day. */
  burnedCalories: number;
}

/**
 * A meal you eat repeatedly. Saved once, re-logged with one tap, so the same
 * breakfast never has to be rebuilt item by item.
 */
export interface SavedMeal {
  id: number;
  name: string;
  items: FoodItem[];
  defaultCategory: MealCategory;
  createdAt: number;
}

/**
 * A recipe holds the totals for the WHOLE dish plus how many servings it makes.
 * Logging scales the items by (servingsEaten / servings), so cooking a big batch
 * once and eating it across several days stays accurate.
 */
export interface Recipe {
  id: number;
  name: string;
  servings: number;
  items: FoodItem[];
  notes?: string;
  createdAt: number;
}

/** An exercise in the library. Seeded ones ship with the app; custom ones are yours. */
export interface Exercise {
  id: number;
  name: string;
  muscleGroup: string;
  equipment: string;
  /** How sets are measured (see ExerciseKind in exercises.ts). */
  kind: import('./exercises').ExerciseKind;
  isCustom: boolean;
  /** Photo of the actual machine at your gym, taken in-app. */
  photoUri?: string | null;
}

/**
 * One set. `weightKg` is always the load that counts for volume, PRs and ranks:
 * the weight lifted, or for bodyweight moves the share of your body weight plus
 * what you added (minus the machine's assist). Plain bodyweight moves of the
 * 'weight' kind store 0.
 */
export interface WorkoutSet {
  id: number;
  exerciseId: number;
  day: string;
  timestamp: number;
  setIndex: number;
  weightKg: number;
  /** 0 for timed holds. */
  reps: number;
  /** Seconds held, for timed exercises. */
  durationS: number | null;
  /** What you entered: weight added (bodyweight, timed) or the machine's assist (assisted). */
  addedKg: number | null;
  /** Your body weight when the set was logged (bodyweight and assisted kinds). */
  bodyweightKg: number | null;
  /** Warm-ups never count toward PRs, volume or ranks. */
  setType: SetType;
  /** Rate of perceived exertion, 6-10 (10 = nothing left). Optional. */
  rpe: number | null;
  /** Superset group label ("A", "B"…) when paired with another exercise. */
  superset: string | null;
}

export type SetType = 'normal' | 'warmup' | 'drop' | 'failure';

/** All sets for one exercise on one day, as shown in the workout log. */
export interface ExerciseSession {
  exercise: Exercise;
  sets: WorkoutSet[];
  volume: number;
  bestSet: WorkoutSet | null;
}

/** A weight target with a deadline. Drives the adjusted calorie target. */
export interface WeightGoal {
  targetWeightKg: number;
  targetDate: string;
  startWeightKg: number;
  startDate: string;
  createdAt: number;
}

/** Cardio is logged by time and distance, not by load. */
export interface CardioEntry {
  id: number;
  exerciseId: number;
  day: string;
  timestamp: number;
  minutes: number;
  distanceKm: number;
  /** Console resistance/incline setting, 0 when not applicable. */
  level: number;
  /** Calories the machine reported, 0 when not entered. */
  calories: number;
  /** Stair machines count floors and feet rather than distance. */
  floors: number;
  feet: number;
}

/** A named list of exercises, e.g. "Push Day". */
export interface Routine {
  id: number;
  name: string;
  /**
   * Days this routine runs on, 1 = Monday … 7 = Sunday. Empty means unscheduled
   * — you start it manually. A routine can legitimately sit on several days.
   */
  days: number[];
  exerciseIds: number[];
  /** Target number of sets per exercise id. Missing means no target set. */
  targetSets: Record<number, number>;
  isPreset: boolean;
  createdAt: number;
}

export const EMPTY_TOTALS: Totals = {
  calories: 0,
  protein_g: 0,
  carbs_g: 0,
  fat_g: 0,
  sugar_g: 0,
  sodium_mg: 0,
  potassium_mg: 0,
};
