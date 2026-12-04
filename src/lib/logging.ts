import { recentFoodKey } from './assistantLogic';
import { addMeal, appDb, getMealsForDay, getSavedMeals } from './db';
import { dayKey } from './day';
import { getJsonPref, setJsonPref } from './settings';
import type { FoodItem, MealCategory } from './types';

/**
 * Faster logging, MyNetDiary-style: recent foods, copying meals between days,
 * logging to any day (past or planned future), and auto-logging the things you
 * eat every day.
 */

/** A timestamp on `day` at the current time of day, so entries sort naturally. */
export function timestampForDay(day: string): number {
  if (day === dayKey()) return Date.now();
  const now = new Date();
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d, now.getHours(), now.getMinutes(), now.getSeconds()).getTime();
}

/* ------------------------------------------------------------- recent */

export interface RecentFood {
  item: FoodItem;
  lastDay: string;
  timesLogged: number;
}

/** Distinct foods from your recent meals, most recent first. */
/**
 * `skipSupplements` (the voice assistant's read): supplement entries, also one moved into a food slot, and items carrying
 * `supplement` are left out, so voice never re-logs a supplement as food. RecentPanel keeps the default.
 */
export async function getRecentFoods(limit = 40, opts: { skipSupplements?: boolean } = {}): Promise<RecentFood[]> {
  const db = await appDb();
  const rows = opts.skipSupplements
    ? await db.getAllAsync<{ items: string; day: string }>(
        'SELECT items, day FROM meals WHERE category != ? AND source != ? ORDER BY timestamp DESC LIMIT 200',
        ['supplements', 'supplement'],
      )
    : await db.getAllAsync<{ items: string; day: string }>('SELECT items, day FROM meals ORDER BY timestamp DESC LIMIT 200');
  const seen = new Map<string, RecentFood>();
  for (const row of rows) {
    let items: FoodItem[] = [];
    try {
      items = JSON.parse(row.items) as FoodItem[];
    } catch {
      continue;
    }
    for (const item of items) {
      if (opts.skipSupplements && item.supplement) continue;
      const key = recentFoodKey(item.name, item.estimated_grams);
      const hit = seen.get(key);
      if (hit) hit.timesLogged++;
      else seen.set(key, { item, lastDay: row.day, timesLogged: 1 });
    }
  }
  return [...seen.values()].slice(0, limit);
}

export async function logFoods(day: string, category: MealCategory, title: string, items: FoodItem[]): Promise<number> {
  return addMeal({ category, title, items, source: 'manual', photoUri: null, confidence: null, timestamp: timestampForDay(day) });
}

/* ---------------------------------------------------------- copy meals */

/** Copies every meal from one day (optionally one section) onto another. Returns how many. */
export async function copyMeals(fromDay: string, toDay: string, category?: MealCategory): Promise<number> {
  return (await copyMealsWithIds(fromDay, toDay, { category })).length;
}

/**
 * copyMeals() that returns the new entries' ids, so an Undo deletes exactly the copies. `skipSupplements` leaves the
 * Supplements section behind: copying a whole day would otherwise double that day's supplement doses.
 */
export async function copyMealsWithIds(
  fromDay: string,
  toDay: string,
  opts: { category?: MealCategory; skipSupplements?: boolean } = {},
): Promise<number[]> {
  const meals = await getMealsForDay(fromDay);
  const ids: number[] = [];
  for (const m of meals) {
    if (opts.category && m.category !== opts.category) continue;
    if (opts.skipSupplements && m.category === 'supplements') continue;
    ids.push(
      await addMeal({
        category: m.category,
        title: m.title,
        items: m.items,
        photoUri: m.photoUri,
        source: m.source,
        confidence: m.confidence,
        timestamp: timestampForDay(toDay),
      }),
    );
  }
  return ids;
}

/* ------------------------------------------------------------ autolog */

export interface AutologRule {
  savedMealId: number;
  category: MealCategory;
  /** Weekdays (0 = Sunday) to log on. */
  weekdays: number[];
}

interface AutologState {
  rules: AutologRule[];
  /** Day the rules last ran, and which meals that created (for undo). */
  lastRunDay: string | null;
  lastRunMealIds: number[];
}

const KEY = 'macrosnap.autolog';
const DEFAULT: AutologState = { rules: [], lastRunDay: null, lastRunMealIds: [] };

export const getAutolog = () => getJsonPref<AutologState>(KEY, DEFAULT);
export async function setAutologRules(rules: AutologRule[]): Promise<void> {
  const s = await getAutolog();
  await setJsonPref(KEY, { ...s, rules });
}

/**
 * Logs today's auto-log meals, once per day. Returns the names it logged so the
 * Today screen can say so (and offer undo).
 */
export async function runAutolog(today = dayKey()): Promise<{ names: string[]; mealIds: number[] }> {
  const state = await getAutolog();
  if (state.lastRunDay === today || state.rules.length === 0) return { names: [], mealIds: [] };
  const weekday = new Date(`${today}T12:00:00`).getDay();
  const saved = await getSavedMeals();
  const names: string[] = [];
  const mealIds: number[] = [];
  for (const rule of state.rules) {
    if (!rule.weekdays.includes(weekday)) continue;
    const meal = saved.find((m) => m.id === rule.savedMealId);
    if (!meal) continue;
    mealIds.push(await logFoods(today, rule.category, meal.name, meal.items));
    names.push(meal.name);
  }
  await setJsonPref(KEY, { ...state, lastRunDay: today, lastRunMealIds: mealIds });
  return { names, mealIds };
}
