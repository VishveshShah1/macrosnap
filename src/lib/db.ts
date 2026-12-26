import { Platform } from 'react-native';
import * as SQLite from 'expo-sqlite';
import type {
  CardioEntry,
  DayLog,
  EntrySource,
  Exercise,
  ExerciseSession,
  FoodItem,
  MealCategory,
  MealEntry,
  Recipe,
  Routine,
  SavedMeal,
  SetType,
  Totals,
  UserProfile,
  WeightEntry,
  WeightGoal,
  WorkoutSet,
} from './types';
import { bodyweightShare, SEED_EXERCISES, type ExerciseKind } from './exercises';
import { beats, bestOf, effectiveLoadKg } from './setFormat';
import { EMPTY_TOTALS } from './types';
import { addTotals, scaleItem, sumItems } from './nutrition';
import { ensureMicros } from './microMatch';
import { exportPrefs, importPrefs } from './settings';
import { libraryItemByLoggedName } from './foodLibrary';
import { dayKey } from './day';
import { openDatabase } from './dbOpen';

const DB_NAME = 'macrosnap.db';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function connect(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    const opening = openDatabase(DB_NAME).then(async (db) => {
      await migrate(db);
      return db;
    });
    // A failed open must not be cached forever, or "Try again" could never work.
    opening.catch(() => {
      if (dbPromise === opening) dbPromise = null;
    });
    dbPromise = opening;
  }
  return dbPromise;
}

/** The app database, for feature modules that keep their own tables (fasting, trackers…). */
export function appDb(): Promise<SQLite.SQLiteDatabase> {
  return connect();
}

async function migrate(db: SQLite.SQLiteDatabase): Promise<void> {
  // WAL needs shared memory between connections, which the browser build
  // (SQLite compiled to WebAssembly) does not have.
  if (Platform.OS !== 'web') await db.execAsync('PRAGMA journal_mode = WAL;');
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS profile (
      id             INTEGER PRIMARY KEY CHECK (id = 1),
      sex            TEXT    NOT NULL,
      age            INTEGER NOT NULL,
      height_cm      REAL    NOT NULL,
      weight_kg      REAL    NOT NULL,
      activity       TEXT    NOT NULL,
      goal           TEXT    NOT NULL,
      calorie_target INTEGER NOT NULL,
      protein_target INTEGER NOT NULL,
      carb_target    INTEGER NOT NULL,
      fat_target     INTEGER NOT NULL,
      created_at     INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS meals (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp  INTEGER NOT NULL,
      day        TEXT    NOT NULL,
      category   TEXT    NOT NULL,
      photo_uri  TEXT,
      title      TEXT    NOT NULL,
      items      TEXT    NOT NULL,
      calories   REAL    NOT NULL,
      protein_g  REAL    NOT NULL,
      carbs_g    REAL    NOT NULL,
      fat_g      REAL    NOT NULL,
      source     TEXT    NOT NULL,
      confidence REAL
    );
    CREATE INDEX IF NOT EXISTS idx_meals_day ON meals (day);

    CREATE TABLE IF NOT EXISTS water (
      day TEXT PRIMARY KEY,
      ml  INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS weights (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      day       TEXT    NOT NULL UNIQUE,
      weight_kg REAL    NOT NULL,
      timestamp INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS favorites (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      title      TEXT    NOT NULL,
      items      TEXT    NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS recipes (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT    NOT NULL,
      servings   REAL    NOT NULL DEFAULT 1,
      items      TEXT    NOT NULL,
      notes      TEXT,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS exercises (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      name          TEXT    NOT NULL UNIQUE,
      muscle_group  TEXT    NOT NULL,
      equipment     TEXT    NOT NULL,
      is_custom     INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS workout_sets (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      exercise_id INTEGER NOT NULL,
      day         TEXT    NOT NULL,
      timestamp   INTEGER NOT NULL,
      set_index   INTEGER NOT NULL,
      weight_kg   REAL    NOT NULL,
      reps        INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_sets_day ON workout_sets (day);
    CREATE INDEX IF NOT EXISTS idx_sets_exercise ON workout_sets (exercise_id);

    CREATE TABLE IF NOT EXISTS weight_goal (
      id               INTEGER PRIMARY KEY CHECK (id = 1),
      target_weight_kg REAL    NOT NULL,
      target_date      TEXT    NOT NULL,
      start_weight_kg  REAL    NOT NULL,
      start_date       TEXT    NOT NULL,
      created_at       INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cardio_entries (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      exercise_id INTEGER NOT NULL,
      day         TEXT    NOT NULL,
      timestamp   INTEGER NOT NULL,
      minutes     REAL    NOT NULL,
      distance_km REAL    NOT NULL DEFAULT 0,
      level       REAL    NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_cardio_day ON cardio_entries (day);

    CREATE TABLE IF NOT EXISTS routines (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      name         TEXT    NOT NULL,
      day_of_week  INTEGER NOT NULL DEFAULT 0,
      exercise_ids TEXT    NOT NULL,
      is_preset    INTEGER NOT NULL DEFAULT 0,
      created_at   INTEGER NOT NULL
    );
  `);

  // Routines moved from a single day to a set of days, and gained per-exercise
  // set targets. Both are JSON columns so the shape can grow without migrations.
  await addColumnIfMissing(db, 'routines', 'days', 'TEXT');
  await addColumnIfMissing(db, 'routines', 'target_sets', 'TEXT');
  await backfillRoutineDays(db);

  // Users can photograph the actual machine at their gym; stock imagery of a
  // 'leg press' rarely matches the one in front of them.
  await addColumnIfMissing(db, 'exercises', 'photo_uri', 'TEXT');

  await addColumnIfMissing(db, 'cardio_entries', 'calories', 'REAL NOT NULL DEFAULT 0');
  await addColumnIfMissing(db, 'cardio_entries', 'floors', 'REAL NOT NULL DEFAULT 0');
  await addColumnIfMissing(db, 'cardio_entries', 'feet', 'REAL NOT NULL DEFAULT 0');
  await addColumnIfMissing(db, 'meals', 'sugar_g', 'REAL NOT NULL DEFAULT 0');
  await addColumnIfMissing(db, 'meals', 'sodium_mg', 'REAL NOT NULL DEFAULT 0');
  await addColumnIfMissing(db, 'meals', 'potassium_mg', 'REAL NOT NULL DEFAULT 0');
  await addColumnIfMissing(db, 'profile', 'potassium_target', 'INTEGER NOT NULL DEFAULT 3400');
  // Lean bulk stores its chosen rate of gain; other goals leave it null.
  await addColumnIfMissing(db, 'profile', 'lean_rate_kg_week', 'REAL');

  // MyNetDiary-parity features (2026-10): fasting, health trackers, progress
  // photos, the meal planner and the shopping list.
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS fasts (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      start_ts     INTEGER NOT NULL,
      end_ts       INTEGER,
      target_hours REAL    NOT NULL,
      protocol     TEXT    NOT NULL
    );
    CREATE TABLE IF NOT EXISTS tracker_entries (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      tracker   TEXT    NOT NULL,
      day       TEXT    NOT NULL,
      value     REAL,
      value2    REAL,
      text      TEXT,
      timestamp INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS tracker_entries_by_tracker ON tracker_entries (tracker, day);
    CREATE TABLE IF NOT EXISTS custom_trackers (
      id         TEXT    PRIMARY KEY,
      label      TEXT    NOT NULL,
      unit       TEXT    NOT NULL,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS progress_photos (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      day       TEXT    NOT NULL,
      uri       TEXT    NOT NULL,
      pose      TEXT    NOT NULL,
      timestamp INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS plan_entries (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      day        TEXT    NOT NULL,
      category   TEXT    NOT NULL,
      title      TEXT    NOT NULL,
      items      TEXT    NOT NULL,
      logged_id  INTEGER,
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS shopping_items (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT    NOT NULL,
      amount     TEXT    NOT NULL DEFAULT '',
      checked    INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );
  `);

  // GLP-1 medication doses and the side effects people track alongside them.
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS med_doses (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp  INTEGER NOT NULL,
      day        TEXT    NOT NULL,
      medication TEXT    NOT NULL,
      dose_mg    REAL,
      site       TEXT,
      note       TEXT
    );
    CREATE TABLE IF NOT EXISTS side_effects (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      day       TEXT    NOT NULL,
      symptom   TEXT    NOT NULL,
      severity  INTEGER NOT NULL,
      timestamp INTEGER NOT NULL
    );
  `);
  // Where a reading came from: null for entered in the app, 'hc' for Health
  // Connect. Sync only ever replaces its own rows.
  await addColumnIfMissing(db, 'tracker_entries', 'source', 'TEXT');
  // Set details (2026-11): warm-up / drop / failure sets, RPE, supersets; and live sessions.
  await addColumnIfMissing(db, 'workout_sets', 'set_type', "TEXT NOT NULL DEFAULT 'normal'");
  await addColumnIfMissing(db, 'workout_sets', 'rpe', 'REAL');
  await addColumnIfMissing(db, 'workout_sets', 'superset', 'TEXT');
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS workout_sessions (
      id       INTEGER PRIMARY KEY AUTOINCREMENT,
      day      TEXT    NOT NULL,
      start_ts INTEGER NOT NULL,
      end_ts   INTEGER,
      name     TEXT,
      planned  TEXT,
      notes    TEXT
    );
  `);
  await addColumnIfMissing(db, 'weights', 'source', 'TEXT');
  // Timed holds and bodyweight moves (2026-11): how each exercise is measured,
  // and per set the seconds held, what was added or assisted, and body weight.
  await addColumnIfMissing(db, 'exercises', 'kind', "TEXT NOT NULL DEFAULT 'weight'");
  await addColumnIfMissing(db, 'workout_sets', 'duration_s', 'INTEGER');
  await addColumnIfMissing(db, 'workout_sets', 'added_kg', 'REAL');
  await addColumnIfMissing(db, 'workout_sets', 'bodyweight_kg', 'REAL');

  // Supplements (2026-11): saved once from a label or typed in; logged as meals.
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS supplements (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT    NOT NULL,
      serving    TEXT    NOT NULL DEFAULT '',
      item       TEXT    NOT NULL,
      daily      INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );
  `);

  await seedExercises(db);
  await backfillBodyweightSets(db);

  // Added after the first release: saved meals remember which part of the day
  // they belong to. ALTER is guarded because it throws if the column exists.
  await addColumnIfMissing(db, 'favorites', 'default_category', "TEXT NOT NULL DEFAULT 'snack'");
}

/** Converts the old single `day_of_week` into the new `days` array, once. */
async function backfillRoutineDays(db: SQLite.SQLiteDatabase): Promise<void> {
  const rows = await db.getAllAsync<{ id: number; day_of_week: number | null }>(
    'SELECT id, day_of_week FROM routines WHERE days IS NULL',
  );
  for (const row of rows) {
    const days = row.day_of_week && row.day_of_week > 0 ? [row.day_of_week] : [];
    await db.runAsync('UPDATE routines SET days = ? WHERE id = ?', [JSON.stringify(days), row.id]);
  }
}

/**
 * SQLite has no ADD COLUMN IF NOT EXISTS, and re-running the ALTER throws, so
 * every additive migration goes through here.
 */
async function addColumnIfMissing(
  db: SQLite.SQLiteDatabase,
  table: string,
  column: string,
  definition: string,
): Promise<void> {
  const cols = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${table})`);
  if (cols.length === 0) return;
  if (cols.some((c) => c.name === column)) return;
  await db.execAsync(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
}

/* ---------------------------------------------------------------- profile */

interface ProfileRow {
  sex: string;
  age: number;
  height_cm: number;
  weight_kg: number;
  activity: string;
  goal: string;
  calorie_target: number;
  protein_target: number;
  carb_target: number;
  fat_target: number;
  potassium_target: number | null;
  lean_rate_kg_week: number | null;
  created_at: number;
}

export async function getProfile(): Promise<UserProfile | null> {
  const db = await connect();
  const row = await db.getFirstAsync<ProfileRow>('SELECT * FROM profile WHERE id = 1');
  if (!row) return null;
  return {
    sex: row.sex as UserProfile['sex'],
    age: row.age,
    heightCm: row.height_cm,
    weightKg: row.weight_kg,
    activity: row.activity as UserProfile['activity'],
    goal: row.goal as UserProfile['goal'],
    calorieTarget: row.calorie_target,
    proteinTarget: row.protein_target,
    carbTarget: row.carb_target,
    fatTarget: row.fat_target,
    potassiumTarget: row.potassium_target ?? 3400,
    leanRateKgPerWeek: row.lean_rate_kg_week ?? undefined,
    createdAt: row.created_at,
  };
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  const db = await connect();
  await db.runAsync(
    `INSERT INTO profile
       (id, sex, age, height_cm, weight_kg, activity, goal,
        calorie_target, protein_target, carb_target, fat_target, potassium_target,
        lean_rate_kg_week, created_at)
     VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       sex = excluded.sex,
       age = excluded.age,
       height_cm = excluded.height_cm,
       weight_kg = excluded.weight_kg,
       activity = excluded.activity,
       goal = excluded.goal,
       calorie_target = excluded.calorie_target,
       protein_target = excluded.protein_target,
       carb_target = excluded.carb_target,
       fat_target = excluded.fat_target,
       potassium_target = excluded.potassium_target,
       lean_rate_kg_week = excluded.lean_rate_kg_week`,
    [
      profile.sex,
      profile.age,
      profile.heightCm,
      profile.weightKg,
      profile.activity,
      profile.goal,
      profile.calorieTarget,
      profile.proteinTarget,
      profile.carbTarget,
      profile.fatTarget,
      profile.potassiumTarget,
      profile.goal === 'lean_bulk' ? (profile.leanRateKgPerWeek ?? null) : null,
      profile.createdAt,
    ],
  );
  // Keep the weight chart consistent with the profile the user just set.
  await recordWeight(profile.weightKg);
}

/* ------------------------------------------------------------------ meals */

interface MealRow {
  id: number;
  timestamp: number;
  day: string;
  category: string;
  photo_uri: string | null;
  title: string;
  items: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  sugar_g: number | null;
  sodium_mg: number | null;
  potassium_mg: number | null;
  source: string;
  confidence: number | null;
}

function rowToMeal(row: MealRow): MealEntry {
  let items: FoodItem[] = [];
  try {
    items = JSON.parse(row.items) as FoodItem[];
  } catch {
    items = [];
  }
  return {
    id: row.id,
    timestamp: row.timestamp,
    day: row.day,
    category: row.category as MealCategory,
    photoUri: row.photo_uri,
    title: row.title,
    items,
    totals: {
      calories: row.calories,
      protein_g: row.protein_g,
      carbs_g: row.carbs_g,
      fat_g: row.fat_g,
      sugar_g: row.sugar_g ?? 0,
      sodium_mg: row.sodium_mg ?? 0,
      potassium_mg: row.potassium_mg ?? 0,
    },
    source: row.source as EntrySource,
    confidence: row.confidence,
  };
}

export interface NewMeal {
  category: MealCategory;
  title: string;
  items: FoodItem[];
  photoUri?: string | null;
  source: EntrySource;
  confidence?: number | null;
  timestamp?: number;
}

export async function addMeal(meal: NewMeal): Promise<number> {
  const db = await connect();
  const ts = meal.timestamp ?? Date.now();
  // Resolve vitamins and minerals from the USDA database before anything is saved.
  const items = await ensureMicros(meal.items);
  const totals = sumItems(items);
  const result = await db.runAsync(
    `INSERT INTO meals
       (timestamp, day, category, photo_uri, title, items,
        calories, protein_g, carbs_g, fat_g, sugar_g, sodium_mg, potassium_mg,
        source, confidence)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      ts,
      dayKey(new Date(ts)),
      meal.category,
      meal.photoUri ?? null,
      meal.title,
      JSON.stringify(items),
      totals.calories,
      totals.protein_g,
      totals.carbs_g,
      totals.fat_g,
      totals.sugar_g,
      totals.sodium_mg,
      totals.potassium_mg,
      meal.source,
      meal.confidence ?? null,
    ],
  );
  return result.lastInsertRowId;
}

/**
 * Rewrites an existing entry in place, keeping its id. Passing `timestamp`
 * moves it to that time, and to that time's day.
 */
export async function updateMeal(
  id: number,
  meal: { category: MealCategory; title: string; items: FoodItem[]; timestamp?: number },
): Promise<void> {
  const db = await connect();
  // Resolve vitamins and minerals from the USDA database before anything is saved.
  const items = await ensureMicros(meal.items);
  const totals = sumItems(items);
  await db.runAsync(
    `UPDATE meals SET category = ?, title = ?, items = ?,
       calories = ?, protein_g = ?, carbs_g = ?, fat_g = ?,
       sugar_g = ?, sodium_mg = ?, potassium_mg = ?
     WHERE id = ?`,
    [
      meal.category,
      meal.title,
      JSON.stringify(items),
      totals.calories,
      totals.protein_g,
      totals.carbs_g,
      totals.fat_g,
      totals.sugar_g,
      totals.sodium_mg,
      totals.potassium_mg,
      id,
    ],
  );
  if (meal.timestamp !== undefined) {
    await db.runAsync('UPDATE meals SET timestamp = ?, day = ? WHERE id = ?', [
      meal.timestamp,
      dayKey(new Date(meal.timestamp)),
      id,
    ]);
  }
}

/**
 * One-off repair for meals logged before micronutrients were looked up:
 * menu-library foods are recognised by their exact name and get their curated
 * USDA match. Photo-scanned foods are left alone — matching them by a casual
 * name could attach the wrong food, and the report flags them instead.
 * Returns how many meals were updated.
 */
export async function backfillLibraryMicros(): Promise<number> {
  const db = await connect();
  const rows = await db.getAllAsync<MealRow>('SELECT * FROM meals');
  let updated = 0;
  for (const row of rows) {
    const meal = rowToMeal(row);
    let changed = false;
    const hinted = meal.items.map((item) => {
      if (item.micros || item.usda_parts || item.usda_query) return item;
      const hit = libraryItemByLoggedName(item.name);
      if (!hit?.item.usdaParts) return item;
      changed = true;
      return { ...item, usda_parts: hit.item.usdaParts };
    });
    if (!changed) continue;
    const items = await ensureMicros(hinted);
    const totals = sumItems(items);
    await db.runAsync('UPDATE meals SET items = ?, potassium_mg = ? WHERE id = ?', [
      JSON.stringify(items),
      totals.potassium_mg,
      meal.id,
    ]);
    updated++;
  }
  return updated;
}

export async function getMealById(id: number): Promise<MealEntry | null> {
  const db = await connect();
  const row = await db.getFirstAsync<MealRow>('SELECT * FROM meals WHERE id = ?', [id]);
  return row ? rowToMeal(row) : null;
}

export async function deleteMeal(id: number): Promise<void> {
  const db = await connect();
  await db.runAsync('DELETE FROM meals WHERE id = ?', [id]);
}

/** The newest logged meal by id (the one logged most recently), supplements left out. */
export async function getLatestMeal(): Promise<MealEntry | null> {
  const db = await connect();
  // meals.source is NOT NULL, so `source != 'supplement'` drops no row by NULL.
  const row = await db.getFirstAsync<MealRow>(
    "SELECT * FROM meals WHERE category != 'supplements' AND source != 'supplement' ORDER BY id DESC LIMIT 1",
  );
  return row ? rowToMeal(row) : null;
}

/**
 * delete_meal's Undo: the exact row back with its id (no ensureMicros, no recomputed totals). False when that id
 * exists already (AUTOINCREMENT never reuses ids, so that only happens when the row is back). deleteMeal leaves the
 * photo file, so photo_uri still points at it.
 */
export async function restoreMeal(m: MealEntry): Promise<boolean> {
  const db = await connect();
  const r = await db.runAsync(
    `INSERT INTO meals (id, timestamp, day, category, photo_uri, title, items, calories, protein_g, carbs_g, fat_g,
       sugar_g, sodium_mg, potassium_mg, source, confidence)
     SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM meals WHERE id = ?)`,
    [
      m.id,
      m.timestamp,
      m.day,
      m.category,
      m.photoUri ?? null,
      m.title,
      JSON.stringify(m.items),
      m.totals.calories,
      m.totals.protein_g,
      m.totals.carbs_g,
      m.totals.fat_g,
      m.totals.sugar_g,
      m.totals.sodium_mg,
      m.totals.potassium_mg,
      m.source,
      m.confidence ?? null,
      m.id,
    ],
  );
  return r.changes > 0;
}

/** edit_meal's Undo: writes a snapshot back exactly (no ensureMicros, no recomputed totals). False when the row is gone. */
export async function restoreMealFields(m: MealEntry): Promise<boolean> {
  const db = await connect();
  const r = await db.runAsync(
    `UPDATE meals SET category = ?, title = ?, items = ?, calories = ?, protein_g = ?, carbs_g = ?, fat_g = ?,
       sugar_g = ?, sodium_mg = ?, potassium_mg = ?, timestamp = ?, day = ? WHERE id = ?`,
    [
      m.category,
      m.title,
      JSON.stringify(m.items),
      m.totals.calories,
      m.totals.protein_g,
      m.totals.carbs_g,
      m.totals.fat_g,
      m.totals.sugar_g,
      m.totals.sodium_mg,
      m.totals.potassium_mg,
      m.timestamp,
      m.day,
      m.id,
    ],
  );
  return r.changes > 0;
}

export async function getMealsForDay(day: string): Promise<MealEntry[]> {
  const db = await connect();
  const rows = await db.getAllAsync<MealRow>(
    'SELECT * FROM meals WHERE day = ? ORDER BY timestamp ASC',
    [day],
  );
  return rows.map(rowToMeal);
}

/** Every meal between two days inclusive, oldest first (reports). */
export async function getMealsInRange(fromDay: string, toDay: string): Promise<MealEntry[]> {
  const db = await connect();
  const rows = await db.getAllAsync<MealRow>(
    'SELECT * FROM meals WHERE day >= ? AND day <= ? ORDER BY timestamp ASC',
    [fromDay, toDay],
  );
  return rows.map(rowToMeal);
}

export async function getDayLog(day: string): Promise<DayLog> {
  const entries = await getMealsForDay(day);
  const totals = entries.reduce<Totals>((acc, e) => addTotals(acc, e.totals), { ...EMPTY_TOTALS });
  const [waterMl, burnedCalories] = await Promise.all([
    getWater(day),
    getCardioCaloriesForDay(day),
  ]);
  return { day, entries, totals, waterMl, burnedCalories };
}

/** Daily calorie totals across a range, for the trends chart. */
export async function getDailyCalories(days: string[]): Promise<Record<string, number>> {
  if (days.length === 0) return {};
  const db = await connect();
  const placeholders = days.map(() => '?').join(',');
  const rows = await db.getAllAsync<{ day: string; total: number }>(
    `SELECT day, SUM(calories) AS total FROM meals WHERE day IN (${placeholders}) GROUP BY day`,
    days,
  );
  const out: Record<string, number> = {};
  for (const d of days) out[d] = 0;
  for (const r of rows) out[r.day] = r.total ?? 0;
  return out;
}

/* ------------------------------------------------------------------ water */

export async function getWater(day: string): Promise<number> {
  const db = await connect();
  const row = await db.getFirstAsync<{ ml: number }>('SELECT ml FROM water WHERE day = ?', [day]);
  return row?.ml ?? 0;
}

export async function addWater(day: string, deltaMl: number): Promise<number> {
  const db = await connect();
  const current = await getWater(day);
  const next = Math.max(0, current + deltaMl);
  await db.runAsync(
    `INSERT INTO water (day, ml) VALUES (?, ?)
     ON CONFLICT(day) DO UPDATE SET ml = excluded.ml`,
    [day, next],
  );
  return next;
}

/* ---------------------------------------------------------------- weights */

/**
 * Saves your weigh-in for a day, replacing any row that day already has (yours or an import). `timestamp` lets a
 * back-dated weigh-in carry a time on its own day, so Health Connect files it there rather than under today.
 */
export async function recordWeight(weightKg: number, day: string = dayKey(), timestamp: number = Date.now()): Promise<void> {
  const db = await connect();
  await db.runAsync(
    `INSERT INTO weights (day, weight_kg, timestamp, source) VALUES (?, ?, ?, NULL)
     ON CONFLICT(day) DO UPDATE SET weight_kg = excluded.weight_kg, timestamp = excluded.timestamp, source = NULL`,
    [day, weightKg, timestamp],
  );
}

/** One day's weights row exactly as stored, so an Undo can put it back. `source` is null for your own, 'hc' for imports. */
export interface WeightRow {
  weightKg: number;
  timestamp: number;
  source: string | null;
}

export async function getWeightRow(day: string): Promise<WeightRow | null> {
  const db = await connect();
  const row = await db.getFirstAsync<{ weight_kg: number; timestamp: number; source: string | null }>(
    'SELECT weight_kg, timestamp, source FROM weights WHERE day = ?',
    [day],
  );
  return row ? { weightKg: row.weight_kg, timestamp: row.timestamp, source: row.source ?? null } : null;
}

/**
 * Puts a day's weights row back to what getWeightRow() returned earlier: the same weight, time and source, or no
 * row at all when there was none. recordWeight() overwrites by day, so this is the only exact reversal of it.
 */
export async function restoreWeightRow(day: string, row: WeightRow | null): Promise<void> {
  const db = await connect();
  if (!row) {
    await db.runAsync('DELETE FROM weights WHERE day = ?', [day]);
    return;
  }
  await db.runAsync(
    `INSERT INTO weights (day, weight_kg, timestamp, source) VALUES (?, ?, ?, ?)
     ON CONFLICT(day) DO UPDATE SET weight_kg = excluded.weight_kg, timestamp = excluded.timestamp, source = excluded.source`,
    [day, row.weightKg, row.timestamp, row.source],
  );
}

/**
 * A weigh-in from Health Connect (a smart scale, Fitbit…). Never overwrites
 * one you entered yourself. Returns true if anything changed.
 */
export async function recordWeightFromHealth(weightKg: number, day: string, timestamp: number): Promise<boolean> {
  const db = await connect();
  const existing = await db.getFirstAsync<{ weight_kg: number; source: string | null }>('SELECT weight_kg, source FROM weights WHERE day = ?', [day]);
  if (existing && existing.source !== 'hc') return false;
  if (existing && Math.abs(existing.weight_kg - weightKg) < 0.01) return false;
  await db.runAsync(
    `INSERT INTO weights (day, weight_kg, timestamp, source) VALUES (?, ?, ?, 'hc')
     ON CONFLICT(day) DO UPDATE SET weight_kg = excluded.weight_kg, timestamp = excluded.timestamp, source = 'hc'`,
    [day, weightKg, timestamp],
  );
  return true;
}

/** Weigh-ins you entered in the app (not imported), for writing to Health Connect. */
export async function getOwnWeightsSince(fromDay: string): Promise<WeightEntry[]> {
  const db = await connect();
  const rows = await db.getAllAsync<{ id: number; day: string; weight_kg: number; timestamp: number }>(
    'SELECT * FROM weights WHERE day >= ? AND source IS NULL ORDER BY day',
    [fromDay],
  );
  return rows.map((r) => ({ id: r.id, day: r.day, weightKg: r.weight_kg, timestamp: r.timestamp }));
}

export async function getWeights(limit = 90): Promise<WeightEntry[]> {
  const db = await connect();
  const rows = await db.getAllAsync<{ id: number; day: string; weight_kg: number; timestamp: number }>(
    'SELECT * FROM weights ORDER BY day DESC LIMIT ?',
    [limit],
  );
  return rows
    .map((r) => ({ id: r.id, day: r.day, weightKg: r.weight_kg, timestamp: r.timestamp }))
    .reverse();
}

/* --------------------------------------------------------------- streaks */

/**
 * Consecutive days ending today (or yesterday, if today has no entry yet) on
 * which at least one meal was logged. Counting from yesterday avoids resetting
 * the streak to zero every morning before the first meal.
 */
export async function getStreak(): Promise<number> {
  const db = await connect();
  const rows = await db.getAllAsync<{ day: string }>(
    'SELECT DISTINCT day FROM meals ORDER BY day DESC LIMIT 400',
  );
  const logged = new Set(rows.map((r) => r.day));
  if (logged.size === 0) return 0;

  const today = dayKey();
  const yesterday = shiftDay(today, -1);
  let cursor = logged.has(today) ? today : logged.has(yesterday) ? yesterday : null;
  if (!cursor) return 0;

  let streak = 0;
  while (logged.has(cursor)) {
    streak += 1;
    cursor = shiftDay(cursor, -1);
  }
  return streak;
}

function shiftDay(key: string, delta: number): string {
  const [y, m, d] = key.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + delta);
  return dayKey(date);
}

/* ----------------------------------------------------------- saved meals */

function parseItems(raw: string): FoodItem[] {
  try {
    const parsed = JSON.parse(raw) as FoodItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveMeal(
  name: string,
  items: FoodItem[],
  defaultCategory: MealCategory = 'snack',
): Promise<number> {
  const db = await connect();
  items = await ensureMicros(items);
  const result = await db.runAsync(
    'INSERT INTO favorites (title, items, created_at, default_category) VALUES (?, ?, ?, ?)',
    [name, JSON.stringify(items), Date.now(), defaultCategory],
  );
  return result.lastInsertRowId;
}

export async function updateSavedMeal(
  id: number,
  name: string,
  items: FoodItem[],
  defaultCategory: MealCategory,
): Promise<void> {
  const db = await connect();
  items = await ensureMicros(items);
  await db.runAsync(
    'UPDATE favorites SET title = ?, items = ?, default_category = ? WHERE id = ?',
    [name, JSON.stringify(items), defaultCategory, id],
  );
}

export async function getSavedMeals(): Promise<SavedMeal[]> {
  const db = await connect();
  const rows = await db.getAllAsync<{
    id: number;
    title: string;
    items: string;
    created_at: number;
    default_category: string | null;
  }>('SELECT id, title, items, created_at, default_category FROM favorites ORDER BY title ASC');
  return rows.map((r) => ({
    id: r.id,
    name: r.title,
    items: parseItems(r.items),
    defaultCategory: (r.default_category as MealCategory) ?? 'snack',
    createdAt: r.created_at,
  }));
}

export async function deleteSavedMeal(id: number): Promise<void> {
  const db = await connect();
  await db.runAsync('DELETE FROM favorites WHERE id = ?', [id]);
}

/* --------------------------------------------------------------- recipes */

export async function saveRecipe(
  name: string,
  servings: number,
  items: FoodItem[],
  notes?: string,
): Promise<number> {
  const db = await connect();
  items = await ensureMicros(items);
  const result = await db.runAsync(
    'INSERT INTO recipes (name, servings, items, notes, created_at) VALUES (?, ?, ?, ?, ?)',
    [name, Math.max(servings, 0.1), JSON.stringify(items), notes ?? null, Date.now()],
  );
  return result.lastInsertRowId;
}

export async function updateRecipe(
  id: number,
  name: string,
  servings: number,
  items: FoodItem[],
  notes?: string,
): Promise<void> {
  const db = await connect();
  items = await ensureMicros(items);
  await db.runAsync(
    'UPDATE recipes SET name = ?, servings = ?, items = ?, notes = ? WHERE id = ?',
    [name, Math.max(servings, 0.1), JSON.stringify(items), notes ?? null, id],
  );
}

export async function getRecipes(): Promise<Recipe[]> {
  const db = await connect();
  const rows = await db.getAllAsync<{
    id: number;
    name: string;
    servings: number;
    items: string;
    notes: string | null;
    created_at: number;
  }>('SELECT * FROM recipes ORDER BY name ASC');
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    servings: r.servings,
    items: parseItems(r.items),
    notes: r.notes ?? undefined,
    createdAt: r.created_at,
  }));
}

export async function deleteRecipe(id: number): Promise<void> {
  const db = await connect();
  await db.runAsync('DELETE FROM recipes WHERE id = ?', [id]);
}

/**
 * Scales a recipe's whole-dish items down to the portion actually eaten.
 * A recipe making 4 servings, of which you ate 1.5, scales every item by 0.375.
 */
export function scaleRecipe(recipe: Recipe, servingsEaten: number): FoodItem[] {
  const factor = recipe.servings > 0 ? servingsEaten / recipe.servings : 1;
  // scaleItem carries sugar, sodium, potassium and every micronutrient too;
  // this used to keep only the macros, so recipes logged no vitamins at all.
  return recipe.items.map((item) => scaleItem(item, factor));
}

/* ------------------------------------------------------------- exercises */

/**
 * Inserts any seed exercise not already present. Runs on every open so a build
 * that adds machines to the library picks them up without wiping custom ones.
 */
async function seedExercises(db: SQLite.SQLiteDatabase): Promise<void> {
  const statement = await db.prepareAsync(
    'INSERT OR IGNORE INTO exercises (name, muscle_group, equipment, is_custom, kind) VALUES ($name, $group, $equipment, 0, $kind)',
  );
  try {
    for (const ex of SEED_EXERCISES) {
      await statement.executeAsync({
        $name: ex.name,
        $group: ex.muscleGroup,
        $equipment: ex.equipment,
        $kind: ex.kind ?? 'weight',
      });
    }
  } finally {
    await statement.finalizeAsync();
  }
  // Seeds that existed before kinds did (Pull-Up, Plank…) get theirs here.
  for (const ex of SEED_EXERCISES) {
    if (!ex.kind || ex.kind === 'weight') continue;
    await db.runAsync("UPDATE exercises SET kind = ? WHERE name = ? AND is_custom = 0 AND kind = 'weight'", [ex.kind, ex.name]);
  }
}

/** Body weight on a day: the last weigh-in on or before it, else the first after, else the profile's. */
async function bodyweightOn(db: SQLite.SQLiteDatabase, day: string): Promise<number | null> {
  const before = await db.getFirstAsync<{ weight_kg: number }>('SELECT weight_kg FROM weights WHERE day <= ? ORDER BY day DESC LIMIT 1', [day]);
  if (before) return before.weight_kg;
  const after = await db.getFirstAsync<{ weight_kg: number }>('SELECT weight_kg FROM weights WHERE day > ? ORDER BY day ASC LIMIT 1', [day]);
  if (after) return after.weight_kg;
  const profile = await db.getFirstAsync<{ weight_kg: number }>('SELECT weight_kg FROM profile WHERE id = 1');
  return profile?.weight_kg ?? null;
}

/** Your current body weight: the latest weigh-in, else the profile's. */
export async function currentBodyweightKg(): Promise<number | null> {
  return bodyweightOn(await connect(), '9999-12-31');
}

/**
 * Sets of bodyweight and assisted moves logged before body weight counted
 * (or restored from such a backup) stored the added weight, or the machine's
 * assist, as their load. Rewrites each once so the load includes your body
 * weight on that day; rows with body weight recorded are never touched again.
 */
export async function backfillBodyweightSets(db?: SQLite.SQLiteDatabase): Promise<void> {
  const conn = db ?? (await connect());
  const rows = await conn.getAllAsync<{ id: number; day: string; weight_kg: number; kind: string; name: string }>(
    `SELECT s.id, s.day, s.weight_kg, e.kind, e.name FROM workout_sets s JOIN exercises e ON e.id = s.exercise_id
      WHERE e.kind IN ('bodyweight', 'assisted') AND s.bodyweight_kg IS NULL`,
  );
  for (const r of rows) {
    const bw = await bodyweightOn(conn, r.day);
    if (bw == null) continue;
    const kind = r.kind as ExerciseKind;
    const load = effectiveLoadKg(kind, r.weight_kg, bw, bodyweightShare(r.name));
    await conn.runAsync('UPDATE workout_sets SET weight_kg = ?, added_kg = ?, bodyweight_kg = ? WHERE id = ?', [
      Math.round(load * 1000) / 1000,
      r.weight_kg,
      bw,
      r.id,
    ]);
  }
}

export async function getExercises(): Promise<Exercise[]> {
  const db = await connect();
  const rows = await db.getAllAsync<{
    id: number;
    name: string;
    muscle_group: string;
    equipment: string;
    kind: string | null;
    is_custom: number;
    photo_uri: string | null;
  }>('SELECT * FROM exercises ORDER BY name ASC');
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    muscleGroup: r.muscle_group,
    equipment: r.equipment,
    kind: (r.kind as ExerciseKind) || 'weight',
    isCustom: r.is_custom === 1,
    // Every list in the app resolves exercises through here, so dropping this
    // field meant photos saved fine but never appeared anywhere.
    photoUri: r.photo_uri ?? null,
  }));
}

export async function addCustomExercise(
  name: string,
  muscleGroup: string,
  equipment: string,
  kind: ExerciseKind = 'weight',
): Promise<void> {
  const db = await connect();
  await db.runAsync(
    'INSERT OR IGNORE INTO exercises (name, muscle_group, equipment, is_custom, kind) VALUES (?, ?, ?, 1, ?)',
    [name.trim(), muscleGroup, equipment, kind],
  );
}

export async function deleteCustomExercise(id: number): Promise<void> {
  const db = await connect();
  await db.runAsync('DELETE FROM exercises WHERE id = ? AND is_custom = 1', [id]);
  await db.runAsync('DELETE FROM workout_sets WHERE exercise_id = ?', [id]);
}

/* -------------------------------------------------------------- workouts */

export interface SetExtras {
  setType?: SetType;
  rpe?: number | null;
  superset?: string | null;
  /** Seconds held (timed exercises). */
  durationS?: number | null;
  /** Weight added, or the machine's assist, as entered. */
  addedKg?: number | null;
  /** Body weight the load was worked out from (bodyweight and assisted kinds). */
  bodyweightKg?: number | null;
}

/** `weightKg` is the load that counts (see WorkoutSet); timed holds pass reps 0. */
export async function addWorkoutSet(
  exerciseId: number,
  weightKg: number,
  reps: number,
  day: string = dayKey(),
  extra: SetExtras = {},
): Promise<number> {
  const db = await connect();
  const existing = await db.getFirstAsync<{ n: number }>(
    'SELECT COUNT(*) AS n FROM workout_sets WHERE exercise_id = ? AND day = ?',
    [exerciseId, day],
  );
  const r = await db.runAsync(
    `INSERT INTO workout_sets (exercise_id, day, timestamp, set_index, weight_kg, reps, set_type, rpe, superset, duration_s, added_kg, bodyweight_kg)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      exerciseId, day, Date.now(), (existing?.n ?? 0) + 1, weightKg, reps,
      extra.setType ?? 'normal', extra.rpe ?? null, extra.superset ?? null,
      extra.durationS ?? null, extra.addedKg ?? null, extra.bodyweightKg ?? null,
    ],
  );
  return r.lastInsertRowId;
}

/** Sets an exercise's superset label for one day (null unlinks it). */
export async function setSupersetFor(exerciseId: number, day: string, label: string | null): Promise<void> {
  const db = await connect();
  await db.runAsync('UPDATE workout_sets SET superset = ? WHERE exercise_id = ? AND day = ?', [label, exerciseId, day]);
}

export async function deleteWorkoutSet(id: number): Promise<void> {
  const db = await connect();
  await db.runAsync('DELETE FROM workout_sets WHERE id = ?', [id]);
}

export async function getWorkoutSetById(id: number): Promise<WorkoutSet | null> {
  const db = await connect();
  const row = await db.getFirstAsync<SetRow>('SELECT * FROM workout_sets WHERE id = ?', [id]);
  return row ? toSet(row) : null;
}

/** delete_set's Undo: the exact row back with its id (original timestamp and set_index); false when that id exists. */
export async function restoreWorkoutSet(s: WorkoutSet): Promise<boolean> {
  const db = await connect();
  const r = await db.runAsync(
    `INSERT INTO workout_sets (id, exercise_id, day, timestamp, set_index, weight_kg, reps, set_type, rpe, superset, duration_s, added_kg, bodyweight_kg)
     SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM workout_sets WHERE id = ?)`,
    [
      s.id, s.exerciseId, s.day, s.timestamp, s.setIndex, s.weightKg, s.reps,
      s.setType ?? 'normal', s.rpe ?? null, s.superset ?? null,
      s.durationS ?? null, s.addedKg ?? null, s.bodyweightKg ?? null,
      s.id,
    ],
  );
  return r.changes > 0;
}

export interface SetRow {
  id: number;
  exercise_id: number;
  day: string;
  timestamp: number;
  set_index: number;
  weight_kg: number;
  reps: number;
  set_type?: string | null;
  rpe?: number | null;
  superset?: string | null;
  duration_s?: number | null;
  added_kg?: number | null;
  bodyweight_kg?: number | null;
}

export function toSet(r: SetRow): WorkoutSet {
  return {
    id: r.id,
    exerciseId: r.exercise_id,
    day: r.day,
    timestamp: r.timestamp,
    setIndex: r.set_index,
    weightKg: r.weight_kg,
    reps: r.reps,
    durationS: r.duration_s ?? null,
    addedKg: r.added_kg ?? null,
    bodyweightKg: r.bodyweight_kg ?? null,
    setType: (r.set_type as SetType) || 'normal',
    rpe: r.rpe ?? null,
    superset: r.superset ?? null,
  };
}

async function kindOf(db: SQLite.SQLiteDatabase, exerciseId: number): Promise<ExerciseKind> {
  const row = await db.getFirstAsync<{ kind: string | null }>('SELECT kind FROM exercises WHERE id = ?', [exerciseId]);
  return (row?.kind as ExerciseKind) || 'weight';
}

/** Everything logged on one day, grouped by exercise. */
export async function getWorkoutForDay(day: string): Promise<ExerciseSession[]> {
  const db = await connect();
  const rows = await db.getAllAsync<never>(
    'SELECT * FROM workout_sets WHERE day = ? ORDER BY timestamp ASC',
    [day],
  );
  const sets = (rows as unknown as SetRow[]).map(toSet);
  if (sets.length === 0) return [];

  const exercises = await getExercises();
  const byId = new Map(exercises.map((e) => [e.id, e]));

  const grouped = new Map<number, WorkoutSet[]>();
  for (const s of sets) {
    const list = grouped.get(s.exerciseId) ?? [];
    list.push(s);
    grouped.set(s.exerciseId, list);
  }

  const sessions: ExerciseSession[] = [];
  for (const [exerciseId, list] of grouped) {
    const exercise = byId.get(exerciseId);
    if (!exercise) continue;
    const work = list.filter((s) => s.setType !== 'warmup');
    const volume = work.reduce((sum, s) => sum + s.weightKg * s.reps, 0);
    // "Best" is heaviest, breaking ties on reps (longest, for holds) — what you actually try to beat.
    const bestSet = bestOf(work, exercise.kind);
    sessions.push({ exercise, sets: list, volume, bestSet });
  }
  return sessions;
}

/**
 * The most recent previous day this exercise was trained. Shown while logging so
 * you know the number to beat without digging through history.
 */
/** Exercises with a set since `sinceDay`, the most recently done first (what a half-heard name most likely means). */
export async function getRecentExerciseIds(sinceDay: string, limit = 40): Promise<number[]> {
  const db = await connect();
  const rows = await db.getAllAsync<{ exercise_id: number }>(
    'SELECT exercise_id FROM workout_sets WHERE day >= ? GROUP BY exercise_id ORDER BY MAX(timestamp) DESC LIMIT ?',
    [sinceDay, limit],
  );
  return rows.map((r) => r.exercise_id);
}

export async function getLastSessionFor(
  exerciseId: number,
  beforeDay: string,
): Promise<{ day: string; sets: WorkoutSet[] } | null> {
  const db = await connect();
  const dayRow = await db.getFirstAsync<{ day: string }>(
    'SELECT day FROM workout_sets WHERE exercise_id = ? AND day < ? ORDER BY day DESC LIMIT 1',
    [exerciseId, beforeDay],
  );
  if (!dayRow) return null;
  const rows = await db.getAllAsync<never>(
    'SELECT * FROM workout_sets WHERE exercise_id = ? AND day = ? ORDER BY set_index ASC',
    [exerciseId, dayRow.day],
  );
  return {
    day: dayRow.day,
    sets: (rows as unknown as SetRow[]).map(toSet),
  };
}

/** Personal best for an exercise: heaviest (then most reps), or the longest hold for timed moves. */
export async function getExercisePR(exerciseId: number): Promise<WorkoutSet | null> {
  const db = await connect();
  const order = (await kindOf(db, exerciseId)) === 'timed' ? 'duration_s DESC, weight_kg DESC' : 'weight_kg DESC, reps DESC';
  const row = await db.getFirstAsync<never>(
    `SELECT * FROM workout_sets WHERE exercise_id = ? AND set_type != 'warmup' ORDER BY ${order} LIMIT 1`,
    [exerciseId],
  );
  return row ? toSet(row as unknown as SetRow) : null;
}

/**
 * Epley estimate of a one-rep max. Lets a 100 kg × 5 be compared against a
 * 110 kg × 2 — heavier is not always stronger.
 */
export function estimate1RM(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  return reps === 1 ? weightKg : weightKg * (1 + reps / 30);
}

/** A set that beat everything before it, at the moment it was logged. */
export interface PRRecord {
  day: string;
  weightKg: number;
  reps: number;
  e1rm: number;
  /** The full set, for labelling bodyweight and timed records. */
  set: WorkoutSet;
}

/**
 * The chain of records for one exercise, oldest first. Walks the sets in
 * chronological order and keeps each one that beat every set before it, so the
 * result reads as a progression rather than a leaderboard. Timed holds race on
 * seconds held.
 */
export async function getExercisePRHistory(exerciseId: number): Promise<PRRecord[]> {
  const db = await connect();
  const kind = await kindOf(db, exerciseId);
  const filter = kind === 'timed' ? 'duration_s > 0' : 'weight_kg > 0';
  const rows = await db.getAllAsync<never>(
    `SELECT * FROM workout_sets WHERE exercise_id = ? AND ${filter} AND set_type != 'warmup' ORDER BY timestamp ASC`,
    [exerciseId],
  );
  const sets = (rows as unknown as SetRow[]).map(toSet);

  const history: PRRecord[] = [];
  let best: WorkoutSet | null = null;
  for (const s of sets) {
    if (best && !beats(s, best, kind)) continue;
    best = s;
    history.push({
      day: s.day,
      weightKg: s.weightKg,
      reps: s.reps,
      e1rm: kind === 'timed' ? 0 : estimate1RM(s.weightKg, s.reps),
      set: s,
    });
  }
  return history;
}

export interface ProgressPoint {
  day: string;
  topWeightKg: number;
  e1rm: number;
  volume: number;
}

/**
 * One point per training day: the heaviest set that day, its estimated 1RM, and
 * total volume. This is the series behind the progression graph.
 */
export async function getExerciseProgress(exerciseId: number): Promise<ProgressPoint[]> {
  const db = await connect();
  const rows = await db.getAllAsync<never>(
    'SELECT * FROM workout_sets WHERE exercise_id = ? AND weight_kg > 0 ORDER BY timestamp ASC',
    [exerciseId],
  );
  const sets = (rows as unknown as SetRow[]).map(toSet);

  const byDay = new Map<string, WorkoutSet[]>();
  for (const s of sets) {
    const list = byDay.get(s.day) ?? [];
    list.push(s);
    byDay.set(s.day, list);
  }

  return [...byDay.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([day, daySets]) => {
      const top = daySets.reduce((best, s) =>
        s.weightKg > best.weightKg || (s.weightKg === best.weightKg && s.reps > best.reps) ? s : best,
      );
      return {
        day,
        topWeightKg: top.weightKg,
        e1rm: estimate1RM(top.weightKg, top.reps),
        volume: daySets.reduce((sum, s) => sum + s.weightKg * s.reps, 0),
      };
    });
}

export interface ExercisePRSummary {
  exercise: Exercise;
  best: WorkoutSet;
  e1rm: number;
  lastTrained: string;
  sessions: number;
}

/** Every exercise you have ever loaded, with its record. Powers the PR board. */
export async function getAllPRs(): Promise<ExercisePRSummary[]> {
  const db = await connect();
  const rows = await db.getAllAsync<{
    exercise_id: number;
    best_weight: number;
    last_day: string;
    sessions: number;
  }>(
    `SELECT exercise_id,
            MAX(weight_kg) AS best_weight,
            MAX(day)       AS last_day,
            COUNT(DISTINCT day) AS sessions
     FROM workout_sets
     WHERE weight_kg > 0 AND set_type != 'warmup'
     GROUP BY exercise_id`,
  );
  if (rows.length === 0) return [];

  const exercises = await getExercises();
  const byId = new Map(exercises.map((e) => [e.id, e]));

  const out: ExercisePRSummary[] = [];
  for (const r of rows) {
    const exercise = byId.get(r.exercise_id);
    if (!exercise) continue;
    // Highest reps achieved at the record weight is the true best set.
    const bestRow = await db.getFirstAsync<never>(
      "SELECT * FROM workout_sets WHERE exercise_id = ? AND weight_kg = ? AND set_type != 'warmup' ORDER BY reps DESC LIMIT 1",
      [r.exercise_id, r.best_weight],
    );
    if (!bestRow) continue;
    const best = toSet(bestRow as unknown as SetRow);
    out.push({
      exercise,
      best,
      e1rm: estimate1RM(best.weightKg, best.reps),
      lastTrained: r.last_day,
      sessions: r.sessions,
    });
  }
  return out.sort((a, b) => a.exercise.name.localeCompare(b.exercise.name));
}

/** Timed holds you have logged, with the longest hold of each. Powers the PR board's holds section. */
export async function getTimedBests(): Promise<ExercisePRSummary[]> {
  const db = await connect();
  const rows = await db.getAllAsync<{ exercise_id: number; last_day: string; sessions: number }>(
    `SELECT s.exercise_id, MAX(s.day) AS last_day, COUNT(DISTINCT s.day) AS sessions
       FROM workout_sets s JOIN exercises e ON e.id = s.exercise_id
      WHERE e.kind = 'timed' AND s.duration_s > 0 AND s.set_type != 'warmup'
      GROUP BY s.exercise_id`,
  );
  if (rows.length === 0) return [];
  const byId = new Map((await getExercises()).map((e) => [e.id, e]));
  const out: ExercisePRSummary[] = [];
  for (const r of rows) {
    const exercise = byId.get(r.exercise_id);
    const best = exercise ? await getExercisePR(r.exercise_id) : null;
    if (!exercise || !best) continue;
    out.push({ exercise, best, e1rm: 0, lastTrained: r.last_day, sessions: r.sessions });
  }
  return out.sort((a, b) => a.exercise.name.localeCompare(b.exercise.name));
}

export async function getWorkoutDays(limit = 60): Promise<string[]> {
  const db = await connect();
  const rows = await db.getAllAsync<{ day: string }>(
    'SELECT DISTINCT day FROM workout_sets ORDER BY day DESC LIMIT ?',
    [limit],
  );
  return rows.map((r) => r.day);
}

/** Which days in a range had strength sets and/or cardio, for the workout calendar. */
export async function getTrainingDaysInRange(
  fromDay: string,
  toDay: string,
): Promise<Record<string, { strength: boolean; cardio: boolean }>> {
  const db = await connect();
  const out: Record<string, { strength: boolean; cardio: boolean }> = {};
  const sets = await db.getAllAsync<{ day: string }>(
    'SELECT DISTINCT day FROM workout_sets WHERE day >= ? AND day <= ?',
    [fromDay, toDay],
  );
  const cardio = await db.getAllAsync<{ day: string }>(
    'SELECT DISTINCT day FROM cardio_entries WHERE day >= ? AND day <= ?',
    [fromDay, toDay],
  );
  for (const r of sets) out[r.day] = { strength: true, cardio: false };
  for (const r of cardio) out[r.day] = { strength: out[r.day]?.strength ?? false, cardio: true };
  return out;
}

/** The most recent day before `day` with strength sets, or null. */
export async function getLastStrengthDayBefore(day: string): Promise<string | null> {
  const db = await connect();
  const row = await db.getFirstAsync<{ day: string }>(
    'SELECT day FROM workout_sets WHERE day < ? ORDER BY day DESC LIMIT 1',
    [day],
  );
  return row?.day ?? null;
}

/* ----------------------------------------------------------- weight goal */

export async function getWeightGoal(): Promise<WeightGoal | null> {
  const db = await connect();
  const row = await db.getFirstAsync<{
    target_weight_kg: number;
    target_date: string;
    start_weight_kg: number;
    start_date: string;
    created_at: number;
  }>('SELECT * FROM weight_goal WHERE id = 1');
  if (!row) return null;
  return {
    targetWeightKg: row.target_weight_kg,
    targetDate: row.target_date,
    startWeightKg: row.start_weight_kg,
    startDate: row.start_date,
    createdAt: row.created_at,
  };
}

export async function saveWeightGoal(goal: WeightGoal): Promise<void> {
  const db = await connect();
  await db.runAsync(
    `INSERT INTO weight_goal (id, target_weight_kg, target_date, start_weight_kg, start_date, created_at)
     VALUES (1, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       target_weight_kg = excluded.target_weight_kg,
       target_date = excluded.target_date,
       start_weight_kg = excluded.start_weight_kg,
       start_date = excluded.start_date`,
    [goal.targetWeightKg, goal.targetDate, goal.startWeightKg, goal.startDate, goal.createdAt],
  );
}

export async function clearWeightGoal(): Promise<void> {
  const db = await connect();
  await db.runAsync('DELETE FROM weight_goal WHERE id = 1');
}

/** Writes a new daily calorie target, used when a goal plan changes it. */
export async function updateCalorieTarget(target: number): Promise<void> {
  const db = await connect();
  await db.runAsync('UPDATE profile SET calorie_target = ? WHERE id = 1', [target]);
}

/** Replaces all four base targets at once (custom macros, adaptive check-ins). */
export async function updateTargets(t: {
  calorieTarget: number;
  proteinTarget: number;
  carbTarget: number;
  fatTarget: number;
}): Promise<void> {
  const db = await connect();
  await db.runAsync(
    'UPDATE profile SET calorie_target = ?, protein_target = ?, carb_target = ?, fat_target = ? WHERE id = 1',
    [Math.round(t.calorieTarget), Math.round(t.proteinTarget), Math.round(t.carbTarget), Math.round(t.fatTarget)],
  );
}

/* ---------------------------------------------------------------- cardio */

export interface NewCardio {
  minutes: number;
  distanceKm?: number;
  level?: number;
  calories?: number;
  floors?: number;
  feet?: number;
}

export async function addCardioEntry(
  exerciseId: number,
  entry: NewCardio,
  day: string,
): Promise<number> {
  const db = await connect();
  const r = await db.runAsync(
    `INSERT INTO cardio_entries
       (exercise_id, day, timestamp, minutes, distance_km, level, calories, floors, feet)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      exerciseId,
      day,
      Date.now(),
      entry.minutes,
      entry.distanceKm ?? 0,
      entry.level ?? 0,
      entry.calories ?? 0,
      entry.floors ?? 0,
      entry.feet ?? 0,
    ],
  );
  return r.lastInsertRowId;
}

/** Total calories the machines reported for a day, for the dashboard tile. */
export async function getCardioCaloriesForDay(day: string): Promise<number> {
  const db = await connect();
  const row = await db.getFirstAsync<{ total: number | null }>(
    'SELECT SUM(calories) AS total FROM cardio_entries WHERE day = ?',
    [day],
  );
  return row?.total ?? 0;
}

/** False when the row was already gone (a voice Undo then says it changed since). */
export async function deleteCardioEntry(id: number): Promise<boolean> {
  const db = await connect();
  const r = await db.runAsync('DELETE FROM cardio_entries WHERE id = ?', [id]);
  return r.changes > 0;
}

/** One cardio session by id, or null: a voice delete re-reads it before deleting and keeps it for its Undo. */
export async function getCardioEntry(id: number): Promise<CardioEntry | null> {
  const db = await connect();
  const row = await db.getFirstAsync<never>('SELECT * FROM cardio_entries WHERE id = ?', [id]);
  return row ? toCardio(row as unknown as Parameters<typeof toCardio>[0]) : null;
}

/** A voice delete's Undo: the exact session back with its id (original timestamp, every measure); false when that id exists. */
export async function restoreCardioEntry(e: CardioEntry): Promise<boolean> {
  const db = await connect();
  const r = await db.runAsync(
    `INSERT INTO cardio_entries (id, exercise_id, day, timestamp, minutes, distance_km, level, calories, floors, feet)
     SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM cardio_entries WHERE id = ?)`,
    [e.id, e.exerciseId, e.day, e.timestamp, e.minutes, e.distanceKm, e.level, e.calories, e.floors, e.feet, e.id],
  );
  return r.changes > 0;
}

function toCardio(row: {
  id: number;
  exercise_id: number;
  day: string;
  timestamp: number;
  minutes: number;
  distance_km: number;
  level: number;
  calories: number | null;
  floors: number | null;
  feet: number | null;
}): CardioEntry {
  return {
    id: row.id,
    exerciseId: row.exercise_id,
    day: row.day,
    timestamp: row.timestamp,
    minutes: row.minutes,
    distanceKm: row.distance_km,
    level: row.level,
    calories: row.calories ?? 0,
    floors: row.floors ?? 0,
    feet: row.feet ?? 0,
  };
}

export async function getCardioForDay(day: string): Promise<{ exercise: Exercise; entries: CardioEntry[] }[]> {
  const db = await connect();
  const rows = await db.getAllAsync<never>(
    'SELECT * FROM cardio_entries WHERE day = ? ORDER BY timestamp ASC',
    [day],
  );
  const entries = (rows as unknown as Parameters<typeof toCardio>[0][]).map(toCardio);
  if (entries.length === 0) return [];

  const exercises = await getExercises();
  const byId = new Map(exercises.map((e) => [e.id, e]));
  const grouped = new Map<number, CardioEntry[]>();
  for (const e of entries) {
    const list = grouped.get(e.exerciseId) ?? [];
    list.push(e);
    grouped.set(e.exerciseId, list);
  }
  return [...grouped.entries()]
    .map(([id, list]) => ({ exercise: byId.get(id)!, entries: list }))
    .filter((g) => g.exercise);
}

export async function getLastCardioFor(exerciseId: number, beforeDay: string): Promise<CardioEntry | null> {
  const db = await connect();
  const row = await db.getFirstAsync<never>(
    'SELECT * FROM cardio_entries WHERE exercise_id = ? AND day < ? ORDER BY day DESC, timestamp DESC LIMIT 1',
    [exerciseId, beforeDay],
  );
  return row ? toCardio(row as unknown as Parameters<typeof toCardio>[0]) : null;
}

/* -------------------------------------------------------------- routines */

function parseJson<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string') return fallback;
  try {
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function toRoutine(row: {
  id: number;
  name: string;
  day_of_week: number | null;
  days: string | null;
  target_sets: string | null;
  exercise_ids: string;
  is_preset: number;
  created_at: number;
}): Routine {
  const ids = parseJson<number[]>(row.exercise_ids, []);
  // Fall back to the legacy single day if the backfill has not run yet.
  const days = row.days
    ? parseJson<number[]>(row.days, [])
    : row.day_of_week && row.day_of_week > 0
      ? [row.day_of_week]
      : [];

  return {
    id: row.id,
    name: row.name,
    days: Array.isArray(days) ? [...days].sort((a, b) => a - b) : [],
    exerciseIds: Array.isArray(ids) ? ids : [],
    targetSets: parseJson<Record<number, number>>(row.target_sets, {}),
    isPreset: row.is_preset === 1,
    createdAt: row.created_at,
  };
}

export async function getRoutines(): Promise<Routine[]> {
  const db = await connect();
  const rows = await db.getAllAsync<never>('SELECT * FROM routines ORDER BY name ASC');
  return (rows as unknown as Parameters<typeof toRoutine>[0][]).map(toRoutine);
}

export async function saveRoutine(
  name: string,
  days: number[],
  exerciseIds: number[],
  targetSets: Record<number, number> = {},
  isPreset = false,
): Promise<number> {
  const db = await connect();
  const result = await db.runAsync(
    `INSERT INTO routines (name, day_of_week, days, exercise_ids, target_sets, is_preset, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      name,
      // Kept in sync for any older code path still reading it.
      days[0] ?? 0,
      JSON.stringify(days),
      JSON.stringify(exerciseIds),
      JSON.stringify(targetSets),
      isPreset ? 1 : 0,
      Date.now(),
    ],
  );
  return result.lastInsertRowId;
}

export async function updateRoutine(
  id: number,
  name: string,
  days: number[],
  exerciseIds: number[],
  targetSets: Record<number, number> = {},
): Promise<void> {
  const db = await connect();
  await db.runAsync(
    `UPDATE routines SET name = ?, day_of_week = ?, days = ?, exercise_ids = ?, target_sets = ?
     WHERE id = ?`,
    [name, days[0] ?? 0, JSON.stringify(days), JSON.stringify(exerciseIds), JSON.stringify(targetSets), id],
  );
}

/**
 * Adds or removes a single day. Unlike the old assign, this does not move the
 * routine — a push day can legitimately run on Monday and Thursday.
 */
export async function toggleRoutineDay(id: number, day: number): Promise<void> {
  const db = await connect();
  const row = await db.getFirstAsync<{ days: string | null; day_of_week: number | null }>(
    'SELECT days, day_of_week FROM routines WHERE id = ?',
    [id],
  );
  if (!row) return;

  const current = row.days
    ? parseJson<number[]>(row.days, [])
    : row.day_of_week && row.day_of_week > 0
      ? [row.day_of_week]
      : [];

  const next = current.includes(day)
    ? current.filter((d) => d !== day)
    : [...current, day].sort((a, b) => a - b);

  await db.runAsync('UPDATE routines SET days = ?, day_of_week = ? WHERE id = ?', [
    JSON.stringify(next),
    next[0] ?? 0,
    id,
  ]);
}

export async function deleteRoutine(id: number): Promise<void> {
  const db = await connect();
  await db.runAsync('DELETE FROM routines WHERE id = ?', [id]);
}

/** A routine's row exactly as stored, so a voice delete's Undo can put it back with its id. */
export interface RoutineRowSnapshot {
  id: number;
  name: string;
  day_of_week: number;
  days: string | null;
  exercise_ids: string;
  target_sets: string | null;
  is_preset: number;
  created_at: number;
}

export async function getRoutineRow(id: number): Promise<RoutineRowSnapshot | null> {
  const db = await connect();
  return (
    (await db.getFirstAsync<RoutineRowSnapshot>(
      'SELECT id, name, day_of_week, days, exercise_ids, target_sets, is_preset, created_at FROM routines WHERE id = ?',
      [id],
    )) ?? null
  );
}

/** Puts a deleted routine back with the same id and every column; false when that id is in use again. */
export async function restoreRoutineRow(r: RoutineRowSnapshot): Promise<boolean> {
  const db = await connect();
  const res = await db.runAsync(
    `INSERT INTO routines (id, name, day_of_week, days, exercise_ids, target_sets, is_preset, created_at)
     SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM routines WHERE id = ?)`,
    [r.id, r.name, r.day_of_week, r.days, r.exercise_ids, r.target_sets, r.is_preset, r.created_at, r.id],
  );
  return res.changes > 0;
}

/**
 * True when anything uses an exercise: a set, a cardio session or a routine. A custom exercise in use is never removed
 * by a voice Undo (deleteCustomExercise deletes its sets, and would orphan its cardio sessions and routine slots).
 */
export async function exerciseInUse(exerciseId: number): Promise<boolean> {
  const db = await connect();
  const row = await db.getFirstAsync<{ n: number }>(
    'SELECT (SELECT COUNT(*) FROM workout_sets WHERE exercise_id = ?) + (SELECT COUNT(*) FROM cardio_entries WHERE exercise_id = ?) AS n',
    [exerciseId, exerciseId],
  );
  if ((row?.n ?? 0) > 0) return true;
  return (await getRoutines()).some((r) => r.exerciseIds.includes(exerciseId));
}

/** Points an exercise at a photo the user took of the actual machine. */
export async function setExercisePhoto(exerciseId: number, uri: string | null): Promise<void> {
  const db = await connect();
  await db.runAsync('UPDATE exercises SET photo_uri = ? WHERE id = ?', [uri, exerciseId]);
}

/** 1 = Monday … 7 = Sunday, from a YYYY-MM-DD key. */
export function weekdayOf(day: string): number {
  const [y, m, d] = day.split('-').map(Number);
  const js = new Date(y, m - 1, d).getDay();
  return js === 0 ? 7 : js;
}

/**
 * Target set count for an exercise on a given day.
 *
 * Prefers a routine actually scheduled for that weekday; falls back to any
 * routine containing the exercise, so an unscheduled routine still gives you a
 * number to aim at.
 */
export async function getTargetSetsFor(
  exerciseId: number,
  day: string,
): Promise<{ target: number; routineName: string } | null> {
  const routines = await getRoutines();
  const dow = weekdayOf(day);

  const scheduled = routines.find(
    (r) => r.days.includes(dow) && (r.targetSets[exerciseId] ?? 0) > 0,
  );
  const fallback = routines.find((r) => (r.targetSets[exerciseId] ?? 0) > 0);
  const chosen = scheduled ?? fallback;
  if (!chosen) return null;

  return { target: chosen.targetSets[exerciseId], routineName: chosen.name };
}

/** Routines scheduled for a given day, in the order they were created. */
export async function getRoutinesForDay(day: string): Promise<Routine[]> {
  const routines = await getRoutines();
  const dow = weekdayOf(day);
  return routines.filter((r) => r.days.includes(dow));
}

/** Resolves exercise ids to full records, preserving routine order. */
export async function getRoutineExercises(routine: Routine): Promise<Exercise[]> {
  const exercises = await getExercises();
  const byId = new Map(exercises.map((e) => [e.id, e]));
  return routine.exerciseIds.map((id) => byId.get(id)).filter((e): e is Exercise => !!e);
}

/** Finds an exercise id by exact name — used when seeding preset routines. */
export async function findExerciseIdsByName(names: string[]): Promise<number[]> {
  const exercises = await getExercises();
  const byName = new Map(exercises.map((e) => [e.name.toLowerCase(), e.id]));
  return names.map((n) => byName.get(n.toLowerCase())).filter((id): id is number => id != null);
}

/* --------------------------------------------------------------- history */

/** Days that have at least one logged meal, newest first. Powers history. */
export async function getLoggedDays(limit = 90): Promise<string[]> {
  const db = await connect();
  const rows = await db.getAllAsync<{ day: string }>(
    'SELECT DISTINCT day FROM meals ORDER BY day DESC LIMIT ?',
    [limit],
  );
  return rows.map((r) => r.day);
}

/* ---------------------------------------------------------------- backup */

export interface Snapshot {
  format: 'macrosnap-backup';
  version: 1;
  exportedAt: string;
  profile: Record<string, unknown> | null;
  goal: Record<string, unknown> | null;
  meals: Record<string, unknown>[];
  water: Record<string, unknown>[];
  weights: Record<string, unknown>[];
  savedMeals: Record<string, unknown>[];
  recipes: Record<string, unknown>[];
  customExercises: Record<string, unknown>[];
  /** Sets and cardio carry the exercise NAME so ids can be remapped on restore. */
  workoutSets: Record<string, unknown>[];
  cardio: Record<string, unknown>[];
  routines: Record<string, unknown>[];
  /** Tables added after the first backup format, copied row for row. */
  extra?: Record<string, Record<string, unknown>[]>;
  /** Non-secret preferences (targets, cycling, fasting…). API keys are never included. */
  prefs?: Record<string, string>;
}

/** Tables backed up generically. Names are constants, never user input. */
const EXTRA_TABLES = [
  'fasts', 'tracker_entries', 'custom_trackers', 'progress_photos', 'plan_entries', 'shopping_items',
  'med_doses', 'side_effects', 'workout_sessions', 'supplements',
];

async function insertRows(db: SQLite.SQLiteDatabase, table: string, rows: Record<string, unknown>[]): Promise<void> {
  const cols = (await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${table})`)).map((c) => c.name);
  for (const row of rows) {
    const keys = Object.keys(row).filter((k) => cols.includes(k));
    if (keys.length === 0) continue;
    await db.runAsync(
      `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`,
      keys.map((k) => (row[k] ?? null) as SQLite.SQLiteBindValue),
    );
  }
}

/**
 * Everything the app knows, as one portable object.
 *
 * Exercise references travel as names rather than ids, because a restore onto a
 * fresh install renumbers the seeded library — matching by id would silently
 * attach your bench press history to whatever exercise happened to land on that
 * row.
 */
export async function exportSnapshot(): Promise<Snapshot> {
  const db = await connect();
  const all = <T,>(sql: string) => db.getAllAsync<T>(sql) as Promise<T[]>;

  const exercises = await getExercises();
  const nameById = new Map(exercises.map((e) => [e.id, e.name]));

  const sets = await all<Record<string, unknown>>('SELECT * FROM workout_sets');
  const cardio = await all<Record<string, unknown>>('SELECT * FROM cardio_entries');
  const routines = await all<Record<string, unknown>>('SELECT * FROM routines');

  return {
    format: 'macrosnap-backup',
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: (await db.getFirstAsync<Record<string, unknown>>('SELECT * FROM profile WHERE id = 1')) ?? null,
    goal: (await db.getFirstAsync<Record<string, unknown>>('SELECT * FROM weight_goal WHERE id = 1')) ?? null,
    extra: Object.fromEntries(
      await Promise.all(EXTRA_TABLES.map(async (t) => [t, await all<Record<string, unknown>>(`SELECT * FROM ${t}`)] as const)),
    ),
    prefs: await exportPrefs(),
    meals: await all('SELECT * FROM meals'),
    water: await all('SELECT * FROM water'),
    weights: await all('SELECT * FROM weights'),
    savedMeals: await all('SELECT * FROM favorites'),
    recipes: await all('SELECT * FROM recipes'),
    customExercises: await all('SELECT * FROM exercises WHERE is_custom = 1'),
    workoutSets: sets.map((s) => ({ ...s, exercise_name: nameById.get(Number(s.exercise_id)) ?? null })),
    cardio: cardio.map((c) => ({ ...c, exercise_name: nameById.get(Number(c.exercise_id)) ?? null })),
    routines: routines.map((r) => {
      let ids: number[] = [];
      try {
        ids = JSON.parse(String(r.exercise_ids)) as number[];
      } catch {
        ids = [];
      }
      let sets: Record<string, number> = {};
      try {
        sets = JSON.parse(String(r.target_sets ?? '{}')) as Record<string, number>;
      } catch {
        sets = {};
      }
      // Set targets are keyed by exercise id, which is renumbered on restore —
      // re-key them by name for the same reason the id list travels as names.
      const setsByName: Record<string, number> = {};
      for (const [id, count] of Object.entries(sets)) {
        const name = nameById.get(Number(id));
        if (name) setsByName[name] = count;
      }
      return {
        ...r,
        exercise_names: ids.map((id) => nameById.get(id)).filter(Boolean),
        target_sets_by_name: setsByName,
      };
    }),
  };
}

export interface RestoreReport {
  meals: number;
  workoutSets: number;
  cardio: number;
  recipes: number;
  savedMeals: number;
  routines: number;
  weights: number;
  skippedExercises: number;
}

/** Replaces all data with the contents of a snapshot. Destructive by design. */
export async function restoreSnapshot(snapshot: Snapshot): Promise<RestoreReport> {
  if (snapshot?.format !== 'macrosnap-backup') {
    throw new Error('That file is not a MacroSnap backup.');
  }
  const db = await connect();

  await db.execAsync(
    `DELETE FROM meals; DELETE FROM water; DELETE FROM weights;
     DELETE FROM favorites; DELETE FROM recipes; DELETE FROM workout_sets;
     DELETE FROM cardio_entries; DELETE FROM routines;
     DELETE FROM weight_goal; DELETE FROM profile;
     DELETE FROM exercises WHERE is_custom = 1;`,
  );

  for (const table of EXTRA_TABLES) {
    await db.execAsync(`DELETE FROM ${table}`);
    await insertRows(db, table, snapshot.extra?.[table] ?? []);
  }
  if (snapshot.prefs) await importPrefs(snapshot.prefs);

  // Custom exercises must exist before anything can reference them by name.
  for (const ex of snapshot.customExercises ?? []) {
    await db.runAsync(
      'INSERT OR IGNORE INTO exercises (name, muscle_group, equipment, is_custom, kind) VALUES (?, ?, ?, 1, ?)',
      [String(ex.name), String(ex.muscle_group), String(ex.equipment), String(ex.kind ?? 'weight')],
    );
  }

  const exercises = await getExercises();
  const idByName = new Map(exercises.map((e) => [e.name.toLowerCase(), e.id]));
  let skippedExercises = 0;
  const resolve = (name: unknown): number | null => {
    const id = idByName.get(String(name ?? '').toLowerCase());
    if (id == null) skippedExercises += 1;
    return id ?? null;
  };

  if (snapshot.profile) {
    const p = snapshot.profile;
    await db.runAsync(
      `INSERT INTO profile (id, sex, age, height_cm, weight_kg, activity, goal,
         calorie_target, protein_target, carb_target, fat_target, potassium_target,
         lean_rate_kg_week, created_at)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(p.sex), Number(p.age), Number(p.height_cm), Number(p.weight_kg),
        String(p.activity), String(p.goal), Number(p.calorie_target), Number(p.protein_target),
        Number(p.carb_target), Number(p.fat_target), Number(p.potassium_target ?? 3400),
        // Backups made before lean bulk existed simply have no rate.
        p.lean_rate_kg_week == null ? null : Number(p.lean_rate_kg_week),
        Number(p.created_at),
      ],
    );
  }

  if (snapshot.goal) {
    const g = snapshot.goal;
    await db.runAsync(
      `INSERT INTO weight_goal (id, target_weight_kg, target_date, start_weight_kg, start_date, created_at)
       VALUES (1, ?, ?, ?, ?, ?)`,
      [Number(g.target_weight_kg), String(g.target_date), Number(g.start_weight_kg), String(g.start_date), Number(g.created_at)],
    );
  }

  for (const m of snapshot.meals ?? []) {
    await db.runAsync(
      `INSERT INTO meals (timestamp, day, category, photo_uri, title, items,
         calories, protein_g, carbs_g, fat_g, sugar_g, sodium_mg, potassium_mg, source, confidence)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        Number(m.timestamp), String(m.day), String(m.category), (m.photo_uri as string) ?? null,
        String(m.title), String(m.items), Number(m.calories), Number(m.protein_g),
        Number(m.carbs_g), Number(m.fat_g), Number(m.sugar_g ?? 0), Number(m.sodium_mg ?? 0),
        Number(m.potassium_mg ?? 0), String(m.source), (m.confidence as number) ?? null,
      ],
    );
  }

  for (const w of snapshot.water ?? []) {
    await db.runAsync('INSERT OR REPLACE INTO water (day, ml) VALUES (?, ?)', [String(w.day), Number(w.ml)]);
  }
  for (const w of snapshot.weights ?? []) {
    await db.runAsync('INSERT OR REPLACE INTO weights (day, weight_kg, timestamp, source) VALUES (?, ?, ?, ?)', [
      String(w.day), Number(w.weight_kg), Number(w.timestamp), w.source == null ? null : String(w.source),
    ]);
  }
  for (const f of snapshot.savedMeals ?? []) {
    await db.runAsync(
      'INSERT INTO favorites (title, items, created_at, default_category) VALUES (?, ?, ?, ?)',
      [String(f.title), String(f.items), Number(f.created_at), String(f.default_category ?? 'snack')],
    );
  }
  for (const r of snapshot.recipes ?? []) {
    await db.runAsync(
      'INSERT INTO recipes (name, servings, items, notes, created_at) VALUES (?, ?, ?, ?, ?)',
      [String(r.name), Number(r.servings), String(r.items), (r.notes as string) ?? null, Number(r.created_at)],
    );
  }

  for (const s of snapshot.workoutSets ?? []) {
    const id = resolve(s.exercise_name);
    if (id == null) continue;
    const num = (v: unknown) => (v == null ? null : Number(v));
    await db.runAsync(
      `INSERT INTO workout_sets (exercise_id, day, timestamp, set_index, weight_kg, reps, set_type, rpe, superset, duration_s, added_kg, bodyweight_kg)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, String(s.day), Number(s.timestamp), Number(s.set_index), Number(s.weight_kg), Number(s.reps),
        String(s.set_type ?? 'normal'), num(s.rpe), s.superset == null ? null : String(s.superset),
        num(s.duration_s), num(s.added_kg), num(s.bodyweight_kg),
      ],
    );
  }

  for (const c of snapshot.cardio ?? []) {
    const id = resolve(c.exercise_name);
    if (id == null) continue;
    await db.runAsync(
      `INSERT INTO cardio_entries (exercise_id, day, timestamp, minutes, distance_km, level, calories, floors, feet)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, String(c.day), Number(c.timestamp), Number(c.minutes), Number(c.distance_km ?? 0),
        Number(c.level ?? 0), Number(c.calories ?? 0), Number(c.floors ?? 0), Number(c.feet ?? 0),
      ],
    );
  }

  for (const r of snapshot.routines ?? []) {
    const names = (r.exercise_names as unknown[]) ?? [];
    const ids = names.map((n) => idByName.get(String(n).toLowerCase())).filter((n): n is number => n != null);

    const setsByName = (r.target_sets_by_name as Record<string, number>) ?? {};
    const targetSets: Record<number, number> = {};
    for (const [name, count] of Object.entries(setsByName)) {
      const id = idByName.get(name.toLowerCase());
      if (id != null) targetSets[id] = count;
    }

    let days: number[] = [];
    if (typeof r.days === 'string') {
      try {
        const parsed = JSON.parse(r.days) as number[];
        days = Array.isArray(parsed) ? parsed : [];
      } catch {
        days = [];
      }
    } else if (Number(r.day_of_week ?? 0) > 0) {
      days = [Number(r.day_of_week)];
    }

    await db.runAsync(
      `INSERT INTO routines (name, day_of_week, days, exercise_ids, target_sets, is_preset, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        String(r.name), days[0] ?? 0, JSON.stringify(days), JSON.stringify(ids),
        JSON.stringify(targetSets), Number(r.is_preset ?? 0), Number(r.created_at),
      ],
    );
  }

  // Backups from before bodyweight moves counted body weight carry the old loads.
  await backfillBodyweightSets(db);

  return {
    meals: snapshot.meals?.length ?? 0,
    workoutSets: snapshot.workoutSets?.length ?? 0,
    cardio: snapshot.cardio?.length ?? 0,
    recipes: snapshot.recipes?.length ?? 0,
    savedMeals: snapshot.savedMeals?.length ?? 0,
    routines: snapshot.routines?.length ?? 0,
    weights: snapshot.weights?.length ?? 0,
    skippedExercises,
  };
}

/** Wipes everything. Used by the reset control in Settings. */
export async function resetAll(): Promise<void> {
  const db = await connect();
  await db.execAsync(
    `DELETE FROM meals; DELETE FROM water; DELETE FROM weights;
     DELETE FROM favorites; DELETE FROM recipes; DELETE FROM workout_sets;
     DELETE FROM cardio_entries; DELETE FROM routines;
     DELETE FROM weight_goal; DELETE FROM profile;
     DELETE FROM exercises WHERE is_custom = 1;`,
  );
  // Fasting, trackers, photos, the planner and GLP-1 logs go too.
  for (const table of EXTRA_TABLES) await db.execAsync(`DELETE FROM ${table}`);
}
