import { addMeal, appDb } from './db';
import { timestampForDay } from './logging';
import { sumItems } from './nutrition';
import type { FoodItem, MealCategory, Totals } from './types';

/**
 * Meal planner and shopping list. Plan meals onto future days from saved
 * meals, recipes, menu items or AI suggestions; log a planned meal with one
 * tap when you eat it; turn a stretch of planned days into a shopping list.
 */
export interface PlanEntry {
  id: number;
  day: string;
  category: MealCategory;
  title: string;
  items: FoodItem[];
  totals: Totals;
  loggedId: number | null;
}

interface PlanRow {
  id: number;
  day: string;
  category: string;
  title: string;
  items: string;
  logged_id: number | null;
}

function toEntry(r: PlanRow): PlanEntry {
  let items: FoodItem[] = [];
  try {
    items = JSON.parse(r.items) as FoodItem[];
  } catch {
    items = [];
  }
  return { id: r.id, day: r.day, category: r.category as MealCategory, title: r.title, items, totals: sumItems(items), loggedId: r.logged_id };
}

/** Plans a meal and returns the entry's id (an Undo deletes exactly that entry). */
export async function addPlanEntry(day: string, category: MealCategory, title: string, items: FoodItem[]): Promise<number> {
  const db = await appDb();
  const r = await db.runAsync('INSERT INTO plan_entries (day, category, title, items, logged_id, created_at) VALUES (?, ?, ?, ?, NULL, ?)', [
    day,
    category,
    title,
    JSON.stringify(items),
    Date.now(),
  ]);
  return r.lastInsertRowId;
}

export async function getPlan(fromDay: string, toDay: string): Promise<PlanEntry[]> {
  const db = await appDb();
  const rows = await db.getAllAsync<PlanRow>('SELECT * FROM plan_entries WHERE day >= ? AND day <= ? ORDER BY day, created_at', [fromDay, toDay]);
  return rows.map(toEntry);
}

export async function deletePlanEntry(id: number): Promise<void> {
  const db = await appDb();
  await db.runAsync('DELETE FROM plan_entries WHERE id = ?', [id]);
}

/** A plan entry's row exactly as stored, so a voice delete's Undo can put it back with its id. */
export interface PlanRowSnapshot {
  id: number;
  day: string;
  category: string;
  title: string;
  items: string;
  logged_id: number | null;
  created_at: number;
}

export async function getPlanRow(id: number): Promise<PlanRowSnapshot | null> {
  const db = await appDb();
  return (await db.getFirstAsync<PlanRowSnapshot>('SELECT id, day, category, title, items, logged_id, created_at FROM plan_entries WHERE id = ?', [id])) ?? null;
}

/** Puts a deleted plan entry back with the same id; false when that id is in use again. */
export async function restorePlanRow(r: PlanRowSnapshot): Promise<boolean> {
  const db = await appDb();
  const res = await db.runAsync(
    'INSERT INTO plan_entries (id, day, category, title, items, logged_id, created_at) SELECT ?, ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM plan_entries WHERE id = ?)',
    [r.id, r.day, r.category, r.title, r.items, r.logged_id, r.created_at, r.id],
  );
  return res.changes > 0;
}

/** Logs a planned meal onto its day and marks it done. */
export async function logPlanEntry(entry: PlanEntry): Promise<number> {
  const mealId = await addMeal({
    category: entry.category,
    title: entry.title,
    items: entry.items,
    source: 'manual',
    photoUri: null,
    confidence: null,
    timestamp: timestampForDay(entry.day),
  });
  const db = await appDb();
  await db.runAsync('UPDATE plan_entries SET logged_id = ? WHERE id = ?', [mealId, entry.id]);
  return mealId;
}

/**
 * Undoes logPlanEntry() after its meal was deleted: the entry shows as open again. Only while it still points at
 * that meal, so it never reopens an entry that was logged again since.
 */
export async function unlogPlanEntry(entryId: number, mealId: number): Promise<void> {
  const db = await appDb();
  await db.runAsync('UPDATE plan_entries SET logged_id = NULL WHERE id = ? AND logged_id = ?', [entryId, mealId]);
}

/* ------------------------------------------------------- shopping list */

export interface ShoppingItem {
  id: number;
  name: string;
  amount: string;
  checked: boolean;
}

export async function getShoppingList(): Promise<ShoppingItem[]> {
  const db = await appDb();
  const rows = await db.getAllAsync<{ id: number; name: string; amount: string; checked: number }>(
    'SELECT * FROM shopping_items ORDER BY checked, created_at',
  );
  return rows.map((r) => ({ id: r.id, name: r.name, amount: r.amount, checked: !!r.checked }));
}

/** Adds one line and returns its id (an Undo deletes exactly the lines it added). */
export async function addShoppingItem(name: string, amount = ''): Promise<number> {
  const db = await appDb();
  const r = await db.runAsync('INSERT INTO shopping_items (name, amount, checked, created_at) VALUES (?, ?, 0, ?)', [name.trim(), amount.trim(), Date.now()]);
  return r.lastInsertRowId;
}

export async function toggleShoppingItem(id: number, checked: boolean): Promise<void> {
  const db = await appDb();
  await db.runAsync('UPDATE shopping_items SET checked = ? WHERE id = ?', [checked ? 1 : 0, id]);
}

export async function deleteShoppingItem(id: number): Promise<void> {
  const db = await appDb();
  await db.runAsync('DELETE FROM shopping_items WHERE id = ?', [id]);
}

/** Shopping rows exactly as stored, so a voice removal's Undo can put them back with their ids. */
export interface ShoppingRowSnapshot {
  id: number;
  name: string;
  amount: string;
  checked: number;
  created_at: number;
}

export async function getShoppingRows(ids: readonly number[]): Promise<ShoppingRowSnapshot[]> {
  if (!ids.length) return [];
  const db = await appDb();
  return db.getAllAsync<ShoppingRowSnapshot>(
    `SELECT id, name, amount, checked, created_at FROM shopping_items WHERE id IN (${ids.map(() => '?').join(', ')})`,
    [...ids],
  );
}

/** Puts removed lines back with their ids (any id in use again is skipped); returns how many came back. */
export async function restoreShoppingRows(rows: readonly ShoppingRowSnapshot[]): Promise<number> {
  const db = await appDb();
  let n = 0;
  for (const r of rows) {
    const res = await db.runAsync(
      'INSERT INTO shopping_items (id, name, amount, checked, created_at) SELECT ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM shopping_items WHERE id = ?)',
      [r.id, r.name, r.amount, r.checked, r.created_at, r.id],
    );
    n += res.changes;
  }
  return n;
}

export async function clearCheckedShopping(): Promise<void> {
  const db = await appDb();
  await db.runAsync('DELETE FROM shopping_items WHERE checked = 1');
}

/**
 * Adds every ingredient planned between two days to the list, combined by
 * name ("Chicken breast — 600 g" rather than three separate lines).
 */
export async function shoppingFromPlan(fromDay: string, toDay: string): Promise<number> {
  return (await shoppingFromPlanIds(fromDay, toDay)).length;
}

/** shoppingFromPlan, returning the new lines' ids (a voice Undo deletes exactly those). */
export async function shoppingFromPlanIds(fromDay: string, toDay: string): Promise<number[]> {
  const plan = (await getPlan(fromDay, toDay)).filter((e) => e.loggedId === null);
  const totals = new Map<string, { name: string; grams: number }>();
  for (const entry of plan) {
    for (const item of entry.items) {
      const name = item.name.replace(/^\d+(?:\.\d+)? × /, '').trim();
      const key = name.toLowerCase();
      const cur = totals.get(key) ?? { name, grams: 0 };
      cur.grams += item.estimated_grams;
      totals.set(key, cur);
    }
  }
  const ids: number[] = [];
  for (const { name, grams } of totals.values()) {
    ids.push(await addShoppingItem(name, grams > 0 ? `${Math.round(grams)} g` : ''));
  }
  return ids;
}
