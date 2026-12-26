// Runs the new statements from db.ts, fasting.ts, planner.ts, trackers.ts, glp1.ts, workout.ts and logging.ts against a
// real SQLite with the app's table shapes. Each statement below is copied from its source file, and a check confirms
// the source still contains it (whitespace aside), so the SQL tested here is the SQL that ships.
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync(':memory:');
db.exec(`
  CREATE TABLE weights (id INTEGER PRIMARY KEY AUTOINCREMENT, day TEXT NOT NULL UNIQUE, weight_kg REAL NOT NULL, timestamp INTEGER NOT NULL, source TEXT);
  CREATE TABLE fasts (id INTEGER PRIMARY KEY AUTOINCREMENT, start_ts INTEGER NOT NULL, end_ts INTEGER, target_hours REAL NOT NULL, protocol TEXT NOT NULL);
  CREATE TABLE plan_entries (id INTEGER PRIMARY KEY AUTOINCREMENT, day TEXT NOT NULL, category TEXT NOT NULL, title TEXT NOT NULL, items TEXT NOT NULL, logged_id INTEGER, created_at INTEGER NOT NULL);
`);
let fail = 0;
let pass = 0;
const ok = (n, c, d = '') => { if (!c) { fail++; console.log('FAIL', n, d); } else { pass++; console.log('ok  ', n); } };
const getRow = (day) => db.prepare('SELECT weight_kg, timestamp, source FROM weights WHERE day = ?').get(day) ?? null;
const record = (kg, day, ts) => db.prepare(`INSERT INTO weights (day, weight_kg, timestamp, source) VALUES (?, ?, ?, NULL)
     ON CONFLICT(day) DO UPDATE SET weight_kg = excluded.weight_kg, timestamp = excluded.timestamp, source = NULL`).run(day, kg, ts);
const restore = (day, row) => row
  ? db.prepare(`INSERT INTO weights (day, weight_kg, timestamp, source) VALUES (?, ?, ?, ?)
     ON CONFLICT(day) DO UPDATE SET weight_kg = excluded.weight_kg, timestamp = excluded.timestamp, source = excluded.source`).run(day, row.weightKg, row.timestamp, row.source)
  : db.prepare('DELETE FROM weights WHERE day = ?').run(day);
// An imported row, overwritten by a weigh-in, then restored exactly.
db.prepare("INSERT INTO weights (day, weight_kg, timestamp, source) VALUES ('2026-11-27', 80, 111, 'hc')").run();
const r0 = getRow('2026-11-27');
const before = { weightKg: r0.weight_kg, timestamp: r0.timestamp, source: r0.source };
record(72.4, '2026-11-27', 222);
ok('record overwrites and clears source', getRow('2026-11-27').weight_kg === 72.4 && getRow('2026-11-27').source === null);
restore('2026-11-27', before);
const r1 = getRow('2026-11-27');
ok('restore puts the import back exactly', r1.weight_kg === 80 && r1.timestamp === 111 && r1.source === 'hc', JSON.stringify(r1));
record(70, '2026-11-26', 333);
restore('2026-11-26', null);
ok('restore with no earlier row deletes', getRow('2026-11-26') === null);
// reopenFast
const reopen = (id) => db.prepare('UPDATE fasts SET end_ts = NULL WHERE id = ? AND end_ts IS NOT NULL AND NOT EXISTS (SELECT 1 FROM fasts WHERE end_ts IS NULL)').run(id).changes > 0;
const f1 = db.prepare("INSERT INTO fasts (start_ts, end_ts, target_hours, protocol) VALUES (1, NULL, 16, '16:8')").run().lastInsertRowid;
db.prepare('UPDATE fasts SET end_ts = ? WHERE id = ?').run(5, f1);
ok('reopen an ended fast', reopen(f1) && db.prepare('SELECT end_ts FROM fasts WHERE id = ?').get(f1).end_ts === null);
ok('reopen refuses a fast that is already open', !reopen(f1));
db.prepare('UPDATE fasts SET end_ts = ? WHERE id = ?').run(6, f1);
db.prepare("INSERT INTO fasts (start_ts, end_ts, target_hours, protocol) VALUES (7, NULL, 14, '14:10')").run();
ok('reopen refuses while another fast runs', !reopen(f1) && db.prepare('SELECT end_ts FROM fasts WHERE id = ?').get(f1).end_ts === 6);
// unlogPlanEntry
const e1 = db.prepare("INSERT INTO plan_entries (day, category, title, items, logged_id, created_at) VALUES ('2026-11-27', 'lunch', 'Bowl', '[]', 41, 1)").run().lastInsertRowid;
const unlog = (eid, mid) => db.prepare('UPDATE plan_entries SET logged_id = NULL WHERE id = ? AND logged_id = ?').run(eid, mid);
unlog(e1, 99);
ok('unlog leaves an entry logged by another meal', db.prepare('SELECT logged_id FROM plan_entries WHERE id = ?').get(e1).logged_id === 41);
unlog(e1, 41);
ok('unlog reopens the entry it logged', db.prepare('SELECT logged_id FROM plan_entries WHERE id = ?').get(e1).logged_id === null);

/* ------------------------------------------------------------------------------------------------- voice batch 1 */

// Each table exactly as a migrated phone has it: db.ts's CREATE TABLE, then its addColumnIfMissing columns in order.
// (fasts exists above, unchanged by batch 1, and still holds a running fast.)
db.exec(`
  CREATE TABLE meals (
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
  ALTER TABLE meals ADD COLUMN sugar_g REAL NOT NULL DEFAULT 0;
  ALTER TABLE meals ADD COLUMN sodium_mg REAL NOT NULL DEFAULT 0;
  ALTER TABLE meals ADD COLUMN potassium_mg REAL NOT NULL DEFAULT 0;
  CREATE TABLE workout_sets (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    exercise_id INTEGER NOT NULL,
    day         TEXT    NOT NULL,
    timestamp   INTEGER NOT NULL,
    set_index   INTEGER NOT NULL,
    weight_kg   REAL    NOT NULL,
    reps        INTEGER NOT NULL
  );
  ALTER TABLE workout_sets ADD COLUMN set_type TEXT NOT NULL DEFAULT 'normal';
  ALTER TABLE workout_sets ADD COLUMN rpe REAL;
  ALTER TABLE workout_sets ADD COLUMN superset TEXT;
  ALTER TABLE workout_sets ADD COLUMN duration_s INTEGER;
  ALTER TABLE workout_sets ADD COLUMN added_kg REAL;
  ALTER TABLE workout_sets ADD COLUMN bodyweight_kg REAL;
  CREATE TABLE cardio_entries (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    exercise_id INTEGER NOT NULL,
    day         TEXT    NOT NULL,
    timestamp   INTEGER NOT NULL,
    minutes     REAL    NOT NULL,
    distance_km REAL    NOT NULL DEFAULT 0,
    level       REAL    NOT NULL DEFAULT 0
  );
  ALTER TABLE cardio_entries ADD COLUMN calories REAL NOT NULL DEFAULT 0;
  ALTER TABLE cardio_entries ADD COLUMN floors REAL NOT NULL DEFAULT 0;
  ALTER TABLE cardio_entries ADD COLUMN feet REAL NOT NULL DEFAULT 0;
  CREATE TABLE tracker_entries (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    tracker   TEXT    NOT NULL,
    day       TEXT    NOT NULL,
    value     REAL,
    value2    REAL,
    text      TEXT,
    timestamp INTEGER NOT NULL
  );
  ALTER TABLE tracker_entries ADD COLUMN source TEXT;
  CREATE TABLE med_doses (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp  INTEGER NOT NULL,
    day        TEXT    NOT NULL,
    medication TEXT    NOT NULL,
    dose_mg    REAL,
    site       TEXT,
    note       TEXT
  );
  CREATE TABLE workout_sessions (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    day      TEXT    NOT NULL,
    start_ts INTEGER NOT NULL,
    end_ts   INTEGER,
    name     TEXT,
    planned  TEXT,
    notes    TEXT
  );
`);

const SRC = Object.fromEntries(
  ['db', 'trackers', 'glp1', 'fasting', 'workout', 'logging'].map((f) => [f, readFileSync(new URL(`../../src/lib/${f}.ts`, import.meta.url), 'utf8')]),
);
const squash = (s) => s.replace(/\s+/g, ' ').trim();
const SQL = {};
const sql = (name, file, text) => { SQL[name] = text; ok(`src/lib/${file}.ts still has the ${name} SQL`, squash(SRC[file]).includes(squash(text))); };

// db.ts
sql('getLatestMeal', 'db', "SELECT * FROM meals WHERE category != 'supplements' AND source != 'supplement' ORDER BY id DESC LIMIT 1");
sql('getMealById', 'db', 'SELECT * FROM meals WHERE id = ?');
sql('deleteMeal', 'db', 'DELETE FROM meals WHERE id = ?');
sql('restoreMeal', 'db', `INSERT INTO meals (id, timestamp, day, category, photo_uri, title, items, calories, protein_g, carbs_g, fat_g,
       sugar_g, sodium_mg, potassium_mg, source, confidence)
     SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM meals WHERE id = ?)`);
sql('restoreMealFields', 'db', `UPDATE meals SET category = ?, title = ?, items = ?, calories = ?, protein_g = ?, carbs_g = ?, fat_g = ?,
       sugar_g = ?, sodium_mg = ?, potassium_mg = ?, timestamp = ?, day = ? WHERE id = ?`);
sql('getWorkoutSetById', 'db', 'SELECT * FROM workout_sets WHERE id = ?');
sql('deleteWorkoutSet', 'db', 'DELETE FROM workout_sets WHERE id = ?');
sql('restoreWorkoutSet', 'db', `INSERT INTO workout_sets (id, exercise_id, day, timestamp, set_index, weight_kg, reps, set_type, rpe, superset, duration_s, added_kg, bodyweight_kg)
     SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM workout_sets WHERE id = ?)`);
sql('addCardioEntry', 'db', `INSERT INTO cardio_entries
       (exercise_id, day, timestamp, minutes, distance_km, level, calories, floors, feet)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
sql('deleteCardioEntry', 'db', 'DELETE FROM cardio_entries WHERE id = ?');
// Batch 3: delete_set on a cardio machine re-reads the session, and its Undo puts the same row back.
sql('getCardioEntry', 'db', 'SELECT * FROM cardio_entries WHERE id = ?');
sql('restoreCardioEntry', 'db', `INSERT INTO cardio_entries (id, exercise_id, day, timestamp, minutes, distance_km, level, calories, floors, feet)
     SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM cardio_entries WHERE id = ?)`);
// trackers.ts
sql('getOwnTrackerEntries (day)', 'trackers', "SELECT * FROM tracker_entries WHERE tracker = ? AND (source IS NULL OR source <> 'hc') AND day = ? ORDER BY day DESC, timestamp DESC, id DESC LIMIT ?");
sql('getOwnTrackerEntries (no day)', 'trackers', "SELECT * FROM tracker_entries WHERE tracker = ? AND (source IS NULL OR source <> 'hc') ORDER BY day DESC, timestamp DESC, id DESC LIMIT ?");
sql('hasImportedEntry (day)', 'trackers', "SELECT 1 AS hit FROM tracker_entries WHERE tracker = ? AND source = 'hc' AND day = ? LIMIT 1");
sql('hasImportedEntry (no day)', 'trackers', "SELECT 1 AS hit FROM tracker_entries WHERE tracker = ? AND source = 'hc' LIMIT 1");
sql('getTrackerEntry', 'trackers', 'SELECT * FROM tracker_entries WHERE id = ?');
sql('deleteTrackerEntry', 'trackers', 'DELETE FROM tracker_entries WHERE id = ?');
sql('restoreTrackerEntry', 'trackers', `INSERT INTO tracker_entries (id, tracker, day, value, value2, text, timestamp, source)
     SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM tracker_entries WHERE id = ?)`);
// glp1.ts
sql('getDose', 'glp1', 'SELECT * FROM med_doses WHERE id = ?');
sql('deleteDose', 'glp1', 'DELETE FROM med_doses WHERE id = ?');
sql('restoreDose', 'glp1', `INSERT INTO med_doses (id, timestamp, day, medication, dose_mg, site, note)
     SELECT ?, ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM med_doses WHERE id = ?)`);
// fasting.ts
sql('getFast', 'fasting', 'SELECT * FROM fasts WHERE id = ?');
sql('deleteFast', 'fasting', 'DELETE FROM fasts WHERE id = ?');
sql('restoreFast', 'fasting', `INSERT INTO fasts (id, start_ts, end_ts, target_hours, protocol)
     SELECT ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM fasts WHERE id = ?)`);
// workout.ts
sql('getSessionRow', 'workout', 'SELECT * FROM workout_sessions WHERE id = ?');
sql('discardSession', 'workout', 'DELETE FROM workout_sessions WHERE id = ?');
sql('restoreSession', 'workout', `INSERT INTO workout_sessions (id, day, start_ts, end_ts, name, planned, notes)
     SELECT ?, ?, ?, NULL, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM workout_sessions WHERE id = ? OR end_ts IS NULL)`);
// logging.ts (wave 0's getRecentFoods option; the default query is RecentPanel's, unchanged)
sql('getRecentFoods skipSupplements', 'logging', 'SELECT items, day FROM meals WHERE category != ? AND source != ? ORDER BY timestamp DESC LIMIT 200');
sql('getRecentFoods default', 'logging', 'SELECT items, day FROM meals ORDER BY timestamp DESC LIMIT 200');

const run = (name, ...params) => db.prepare(SQL[name]).run(...params);
const get = (name, ...params) => db.prepare(SQL[name]).get(...params) ?? null;
const all = (name, ...params) => db.prepare(SQL[name]).all(...params);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* ---------------------------------------------------------------- meals */

// The app's row mapper (db.ts rowToMeal) and the restore calls' parameter lists, as written in db.ts.
const toMeal = (row) => ({
  id: row.id, timestamp: row.timestamp, day: row.day, category: row.category, photoUri: row.photo_uri, title: row.title,
  items: JSON.parse(row.items),
  totals: { calories: row.calories, protein_g: row.protein_g, carbs_g: row.carbs_g, fat_g: row.fat_g, sugar_g: row.sugar_g ?? 0, sodium_mg: row.sodium_mg ?? 0, potassium_mg: row.potassium_mg ?? 0 },
  source: row.source, confidence: row.confidence,
});
const restoreMeal = (m) => run('restoreMeal',
  m.id, m.timestamp, m.day, m.category, m.photoUri ?? null, m.title, JSON.stringify(m.items), m.totals.calories,
  m.totals.protein_g, m.totals.carbs_g, m.totals.fat_g, m.totals.sugar_g, m.totals.sodium_mg, m.totals.potassium_mg,
  m.source, m.confidence ?? null, m.id).changes;
const restoreMealFields = (m) => run('restoreMealFields',
  m.category, m.title, JSON.stringify(m.items), m.totals.calories, m.totals.protein_g, m.totals.carbs_g, m.totals.fat_g,
  m.totals.sugar_g, m.totals.sodium_mg, m.totals.potassium_mg, m.timestamp, m.day, m.id).changes;
const addMealRow = (o) => Number(db.prepare(`INSERT INTO meals (timestamp, day, category, photo_uri, title, items, calories, protein_g, carbs_g, fat_g, sugar_g, sodium_mg, potassium_mg, source, confidence)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
  o.ts, o.day ?? '2026-11-28', o.category, o.photo ?? null, o.title, JSON.stringify([{ name: o.title, estimated_grams: 100 }]),
  o.kcal ?? 100, 1, 2, 3, o.sugar ?? 0, o.sodium ?? 0, o.potassium ?? 0, o.source, o.confidence ?? null).lastInsertRowid);
const latestId = () => get('getLatestMeal')?.id ?? null;
const recentTitles = (rows) => rows.map((r) => JSON.parse(r.items)[0].name).join(',');

// A has the newest timestamp of the food meals, B the highest id: getLatestMeal orders by id, so B.
const mA = addMealRow({ ts: 5000, category: 'lunch', title: 'A', source: 'manual' });
const mB = addMealRow({ ts: 1000, category: 'dinner', title: 'B', source: 'photo' });
ok('getLatestMeal picks the highest id, not the newest timestamp', latestId() === mB && mA < mB, `${latestId()}`);
const mC = addMealRow({ ts: 6000, category: 'supplements', title: 'C', source: 'manual' });
ok('getLatestMeal skips the supplements category', latestId() === mB && mC > mB, `${latestId()}`);
const mD = addMealRow({ ts: 7000, category: 'breakfast', title: 'D', source: 'supplement' });
ok("getLatestMeal skips source 'supplement'", latestId() === mB && mD > mB, `${latestId()}`);
ok('getLatestMeal maps through rowToMeal', toMeal(get('getLatestMeal')).title === 'B' && toMeal(get('getLatestMeal')).source === 'photo');
// getRecentFoods' queries: skipSupplements drops C (category) and D (source); the default keeps all four.
ok('recent skipSupplements query leaves out both kinds, newest first',
  recentTitles(all('getRecentFoods skipSupplements', 'supplements', 'supplement')) === 'A,B',
  recentTitles(all('getRecentFoods skipSupplements', 'supplements', 'supplement')));
ok('recent default query keeps supplements (RecentPanel unchanged)', recentTitles(all('getRecentFoods default')) === 'D,C,A,B',
  recentTitles(all('getRecentFoods default')));
run('deleteMeal', mC);
run('deleteMeal', mD);

// restoreMeal: every one of the 16 columns set to a non-default, non-null value, so a column missing from the INSERT
// would come back as its DEFAULT or NULL and fail the whole-row compare.
const mE = addMealRow({ ts: 8000, day: '2026-11-27', category: 'snack', photo: 'file:///photos/e.jpg', title: 'E', kcal: 420, sugar: 12.5, sodium: 640, potassium: 410, source: 'photo', confidence: 0.8 });
const snapE = get('getMealById', mE);
ok('restoreMeal fixture fills all 16 columns', Object.keys(snapE).length === 16 && Object.values(snapE).every((v) => v !== null && v !== 0), JSON.stringify(snapE));
run('deleteMeal', mE);
ok('restoreMeal puts the meal back: changes 1', restoreMeal(toMeal(snapE)) === 1);
ok('restoreMeal keeps the id and every column', same(get('getMealById', mE), snapE), JSON.stringify(get('getMealById', mE)));
ok('restoreMeal again: changes 0 (the id exists)', restoreMeal(toMeal(snapE)) === 0);
ok('getLatestMeal now returns the restored meal', latestId() === mE);
// restoreMealFields: an edit (updateMeal's columns plus timestamp/day), then the snapshot written back exactly.
db.prepare(`UPDATE meals SET category = 'lunch', title = 'E2', items = '[]', calories = 1, protein_g = 9, carbs_g = 9, fat_g = 9,
  sugar_g = 1, sodium_mg = 1, potassium_mg = 1, timestamp = 9999, day = '2026-11-28' WHERE id = ?`).run(mE);
ok('restoreMealFields writes the snapshot back: changes 1', restoreMealFields(toMeal(snapE)) === 1);
ok('restoreMealFields restores all 12 fields exactly', same(get('getMealById', mE), snapE), JSON.stringify(get('getMealById', mE)));
run('deleteMeal', mE);
ok('restoreMealFields on a deleted meal: changes 0', restoreMealFields(toMeal(snapE)) === 0 && get('getMealById', mE) === null);

/* ---------------------------------------------------------- workout sets */

const toSet = (r) => ({
  id: r.id, exerciseId: r.exercise_id, day: r.day, timestamp: r.timestamp, setIndex: r.set_index, weightKg: r.weight_kg, reps: r.reps,
  durationS: r.duration_s ?? null, addedKg: r.added_kg ?? null, bodyweightKg: r.bodyweight_kg ?? null,
  setType: r.set_type || 'normal', rpe: r.rpe ?? null, superset: r.superset ?? null,
});
const restoreWorkoutSet = (s) => run('restoreWorkoutSet',
  s.id, s.exerciseId, s.day, s.timestamp, s.setIndex, s.weightKg, s.reps,
  s.setType ?? 'normal', s.rpe ?? null, s.superset ?? null,
  s.durationS ?? null, s.addedKg ?? null, s.bodyweightKg ?? null,
  s.id).changes;
const setId = Number(db.prepare(`INSERT INTO workout_sets (exercise_id, day, timestamp, set_index, weight_kg, reps, set_type, rpe, superset, duration_s, added_kg, bodyweight_kg)
  VALUES (7, '2026-11-28', 4242, 3, 82.5, 8, 'drop', 8.5, 'A', 45, 10, 72.5)`).run().lastInsertRowid);
const snapSet = get('getWorkoutSetById', setId);
ok('restoreWorkoutSet fixture fills all 13 columns', Object.keys(snapSet).length === 13 && Object.values(snapSet).every((v) => v !== null), JSON.stringify(snapSet));
run('deleteWorkoutSet', setId);
ok('getWorkoutSetById on a deleted set is null', get('getWorkoutSetById', setId) === null);
ok('restoreWorkoutSet puts the set back: changes 1', restoreWorkoutSet(toSet(snapSet)) === 1);
ok('restoreWorkoutSet keeps the id, timestamp, set_index and every column', same(get('getWorkoutSetById', setId), snapSet), JSON.stringify(get('getWorkoutSetById', setId)));
ok('restoreWorkoutSet again: changes 0 (the id exists)', restoreWorkoutSet(toSet(snapSet)) === 0);

/* ---------------------------------------------------------------- cardio */

const addCardio = (exerciseId, e, day) => run('addCardioEntry',
  exerciseId, day, 5555, e.minutes, e.distanceKm ?? 0, e.level ?? 0, e.calories ?? 0, e.floors ?? 0, e.feet ?? 0).lastInsertRowid;
const c1 = addCardio(31, { minutes: 30, distanceKm: 5, calories: 320 }, '2026-11-28');
const c1Row = db.prepare('SELECT * FROM cardio_entries WHERE id = ?').get(c1);
ok("addCardioEntry's lastInsertRowid is the new row's id", c1Row && c1Row.minutes === 30 && c1Row.distance_km === 5 && c1Row.calories === 320 && c1Row.level === 0);
const c2 = addCardio(31, { minutes: 20, level: 8 }, '2026-11-28');
ok("addCardioEntry's next lastInsertRowid is a new id", Number(c2) > Number(c1));
ok("deleteCardioEntry's changes: 1 for a row", run('deleteCardioEntry', c1).changes === 1);
ok("deleteCardioEntry's changes: 0 once it is gone", run('deleteCardioEntry', c1).changes === 0);
ok('deleteCardioEntry leaves the other row', db.prepare('SELECT COUNT(*) AS n FROM cardio_entries').get().n === 1);

// Batch 3 restoreCardioEntry: every one of the 10 columns set to a non-default, non-null value (the migrated calories,
// floors and feet too), so a column missing from the INSERT would come back as its DEFAULT and fail the whole-row compare.
const c3 = Number(db.prepare('INSERT INTO cardio_entries (exercise_id, day, timestamp, minutes, distance_km, level, calories, floors, feet) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
  .run(32, '2026-11-29', 1764400000123, 42.5, 6.25, 7, 410, 12, 130).lastInsertRowid);
const snapCardio = get('getCardioEntry', c3);
ok('getCardioEntry reads the session', !!snapCardio && snapCardio.id === c3 && snapCardio.minutes === 42.5 && snapCardio.feet === 130, JSON.stringify(snapCardio));
ok('restoreCardioEntry fixture fills all 10 columns', Object.keys(snapCardio).length === 10 && Object.values(snapCardio).every((v) => v !== null && v !== 0), JSON.stringify(snapCardio));
ok('getCardioEntry: null for a missing id', get('getCardioEntry', 999999) === null);
// db.ts toCardio, then restoreCardioEntry's parameter list as written in db.ts.
const toCardio = (r) => ({ id: r.id, exerciseId: r.exercise_id, day: r.day, timestamp: r.timestamp, minutes: r.minutes, distanceKm: r.distance_km, level: r.level, calories: r.calories ?? 0, floors: r.floors ?? 0, feet: r.feet ?? 0 });
const restoreCardio = (e) => run('restoreCardioEntry', e.id, e.exerciseId, e.day, e.timestamp, e.minutes, e.distanceKm, e.level, e.calories, e.floors, e.feet, e.id).changes;
ok('restoreCardioEntry while the row exists: changes 0', restoreCardio(toCardio(snapCardio)) === 0);
ok("deleteCardioEntry removes the session", run('deleteCardioEntry', c3).changes === 1 && get('getCardioEntry', c3) === null);
ok('restoreCardioEntry puts the session back: changes 1', restoreCardio(toCardio(snapCardio)) === 1);
ok('restoreCardioEntry keeps the id, timestamp and every column', same(get('getCardioEntry', c3), snapCardio), JSON.stringify(get('getCardioEntry', c3)));
ok('restoreCardioEntry again: changes 0 (the id exists)', restoreCardio(toCardio(snapCardio)) === 0);
db.prepare('DELETE FROM cardio_entries WHERE id = ?').run(c3);

/* --------------------------------------------------------------- trackers */

const addEntry = (tracker, day, ts, source, value = 5.5) => Number(db.prepare(
  'INSERT INTO tracker_entries (tracker, day, value, value2, text, timestamp, source) VALUES (?, ?, ?, NULL, ?, ?, ?)',
).run(tracker, day, value, 'before_meal', ts, source).lastInsertRowid);
const g1 = addEntry('glucose', '2026-11-27', 100, null);
const g2 = addEntry('glucose', '2026-11-28', 200, null);
const g3 = addEntry('glucose', '2026-11-28', 200, null); // same day and time as g2: id breaks the tie
const gHc1 = addEntry('glucose', '2026-11-28', 900, 'hc'); // newest, but imported
const gHc2 = addEntry('glucose', '2026-11-26', 50, 'hc');
const s1 = addEntry('steps', '2026-11-27', 300, 'hc', 8000);
const s2 = addEntry('steps', '2026-11-28', 400, null, 2000);
const ids = (rows) => rows.map((r) => r.id).join(',');
ok('getOwnTrackerEntries (no day): own rows only, NULL source kept, day/timestamp/id DESC',
  ids(all('getOwnTrackerEntries (no day)', 'glucose', 200)) === [g3, g2, g1].join(','), ids(all('getOwnTrackerEntries (no day)', 'glucose', 200)));
ok('getOwnTrackerEntries (day): that day only, no hc row',
  ids(all('getOwnTrackerEntries (day)', 'glucose', '2026-11-28', 200)) === [g3, g2].join(','), ids(all('getOwnTrackerEntries (day)', 'glucose', '2026-11-28', 200)));
ok('getOwnTrackerEntries (day): a day with only hc rows is empty', all('getOwnTrackerEntries (day)', 'glucose', '2026-11-26', 200).length === 0);
ok('getOwnTrackerEntries honours the limit', ids(all('getOwnTrackerEntries (no day)', 'glucose', 1)) === String(g3));
ok('getOwnTrackerEntries keeps to its tracker', ids(all('getOwnTrackerEntries (no day)', 'steps', 200)) === String(s2));
ok('hasImportedEntry (no day): true when any hc row', get('hasImportedEntry (no day)', 'glucose') !== null);
ok('hasImportedEntry (day): true on a day with an hc row', get('hasImportedEntry (day)', 'steps', '2026-11-27') !== null);
ok('hasImportedEntry (day): false on a day with own rows only', get('hasImportedEntry (day)', 'steps', '2026-11-28') === null);
ok('hasImportedEntry (day): false on a day with no rows', get('hasImportedEntry (day)', 'glucose', '2026-11-20') === null);
ok('hasImportedEntry (no day): false with no hc row', get('hasImportedEntry (no day)', 'ketones') === null);
void gHc1; void gHc2; void s1;
// restoreTrackerEntry: every column non-null (value2, text and source too), then a NULL-source row stays NULL.
const restoreTrackerEntry = (e) => run('restoreTrackerEntry',
  e.id, e.tracker, e.day, e.value ?? null, e.value2 ?? null, e.text ?? null, e.timestamp, e.source ?? null, e.id).changes;
const bp = Number(db.prepare("INSERT INTO tracker_entries (tracker, day, value, value2, text, timestamp, source) VALUES ('blood_pressure', '2026-11-28', 121, 79, 'seated', 777, 'manual')").run().lastInsertRowid);
const snapBp = get('getTrackerEntry', bp);
ok('restoreTrackerEntry fixture fills all 8 columns', Object.keys(snapBp).length === 8 && Object.values(snapBp).every((v) => v !== null), JSON.stringify(snapBp));
run('deleteTrackerEntry', bp);
ok('getTrackerEntry on a deleted row is null', get('getTrackerEntry', bp) === null);
ok('restoreTrackerEntry puts the reading back: changes 1', restoreTrackerEntry(snapBp) === 1);
ok('restoreTrackerEntry keeps the id and every column', same(get('getTrackerEntry', bp), snapBp), JSON.stringify(get('getTrackerEntry', bp)));
ok('restoreTrackerEntry again: changes 0 (the id exists)', restoreTrackerEntry(snapBp) === 0);
const snapG1 = get('getTrackerEntry', g1);
run('deleteTrackerEntry', g1);
ok('restoreTrackerEntry with a NULL source keeps it NULL', restoreTrackerEntry(snapG1) === 1 && get('getTrackerEntry', g1).source === null && same(get('getTrackerEntry', g1), snapG1));

/* ------------------------------------------------------------------ doses */

const toDose = (r) => ({ id: r.id, timestamp: r.timestamp, day: r.day, medication: r.medication, doseMg: r.dose_mg, site: r.site, note: r.note });
const restoreDose = (d) => run('restoreDose', d.id, d.timestamp, d.day, d.medication, d.doseMg ?? null, d.site ?? null, d.note ?? null, d.id).changes;
// The day is stored apart from the timestamp (a dose logged for another day keeps that day): it must come back as stored.
const dose = Number(db.prepare("INSERT INTO med_doses (timestamp, day, medication, dose_mg, site, note) VALUES (1764300000000, '2026-11-26', 'semaglutide', 2.5, 'abdomen_left', 'after dinner')").run().lastInsertRowid);
const snapDose = get('getDose', dose);
ok('restoreDose fixture fills all 7 columns', Object.keys(snapDose).length === 7 && Object.values(snapDose).every((v) => v !== null), JSON.stringify(snapDose));
run('deleteDose', dose);
ok('getDose on a deleted dose is null', get('getDose', dose) === null);
ok('restoreDose puts the dose back: changes 1', restoreDose(toDose(snapDose)) === 1);
ok('restoreDose keeps the id, day, note and every column', same(get('getDose', dose), snapDose), JSON.stringify(get('getDose', dose)));
ok('restoreDose again: changes 0 (the id exists)', restoreDose(toDose(snapDose)) === 0);

/* ------------------------------------------------------------------ fasts */

const toFast = (r) => ({ id: r.id, startTs: r.start_ts, endTs: r.end_ts, targetHours: r.target_hours, protocol: r.protocol });
// fasting.ts restoreFast: the running-fast guard runs before any SQL.
const restoreFast = (f) => (f.endTs == null ? 0 : run('restoreFast', f.id, f.startTs, f.endTs, f.targetHours, f.protocol, f.id).changes);
const fastCount = () => db.prepare('SELECT COUNT(*) AS n FROM fasts').get().n;
ok('a fast is running (from the reopenFast checks above)', db.prepare('SELECT COUNT(*) AS n FROM fasts WHERE end_ts IS NULL').get().n === 1);
const done = Number(db.prepare("INSERT INTO fasts (start_ts, end_ts, target_hours, protocol) VALUES (100000, 160000, 16, '16:8')").run().lastInsertRowid);
const snapFast = get('getFast', done);
run('deleteFast', done);
ok('getFast on a deleted fast is null', get('getFast', done) === null);
ok('restoreFast puts a finished fast back (another fast running): changes 1', restoreFast(toFast(snapFast)) === 1);
ok('restoreFast keeps the id, end_ts and every column', same(get('getFast', done), snapFast), JSON.stringify(get('getFast', done)));
ok('restoreFast again: changes 0 (the id exists)', restoreFast(toFast(snapFast)) === 0);
const running = db.prepare('SELECT * FROM fasts WHERE end_ts IS NULL').get();
const snapRunning = toFast(running);
run('deleteFast', running.id);
const nBefore = fastCount();
ok('restoreFast refuses a running fast and inserts nothing', restoreFast(snapRunning) === 0 && fastCount() === nBefore && get('getFast', running.id) === null);

/* --------------------------------------------------------------- sessions */

const restoreSession = (r) => run('restoreSession', r.id, r.day, r.start_ts, r.name ?? null, r.planned ?? null, r.notes ?? null, r.id).changes;
const sess = Number(db.prepare("INSERT INTO workout_sessions (day, start_ts, end_ts, name, planned, notes) VALUES ('2026-11-28', 4000, NULL, 'Push', '[{\"exerciseId\":7,\"sets\":3,\"reps\":8}]', 'felt good')").run().lastInsertRowid);
const snapSess = get('getSessionRow', sess);
ok('restoreSession fixture fills every column but end_ts', Object.keys(snapSess).length === 7 && Object.entries(snapSess).every(([k, v]) => (k === 'end_ts') === (v === null)), JSON.stringify(snapSess));
run('discardSession', sess);
ok('getSessionRow on a discarded session is null', get('getSessionRow', sess) === null);
ok('restoreSession puts the live session back: changes 1', restoreSession(snapSess) === 1);
ok('restoreSession keeps the id, notes and every column (end_ts NULL)', same(get('getSessionRow', sess), snapSess), JSON.stringify(get('getSessionRow', sess)));
ok('restoreSession again: changes 0 (the id exists)', restoreSession(snapSess) === 0);
// Refused while a different session is live.
run('discardSession', sess);
const other = Number(db.prepare("INSERT INTO workout_sessions (day, start_ts, end_ts, name, planned, notes) VALUES ('2026-11-28', 5000, NULL, 'Legs', '[]', NULL)").run().lastInsertRowid);
ok('restoreSession refused while another session is live', restoreSession(snapSess) === 0 && get('getSessionRow', sess) === null);
// Nothing live and the id absent: allowed. The same id back but finished, nothing live: refused by `id = ?` alone.
db.prepare('UPDATE workout_sessions SET end_ts = ? WHERE id = ?').run(6000, other);
ok('restoreSession allowed once nothing is live', restoreSession(snapSess) === 1);
db.prepare('UPDATE workout_sessions SET end_ts = ? WHERE id = ?').run(7000, sess);
ok('restoreSession refused when the id exists finished and nothing is live', restoreSession(snapSess) === 0 && get('getSessionRow', sess).end_ts === 7000);


/* ------------------------------------------------------------------------------------------------- voice batch 2 */

// planner.ts: a plan entry and shopping lines put back with their ids (plan_entries exists above).
db.exec(`CREATE TABLE shopping_items (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, amount TEXT NOT NULL DEFAULT '', checked INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL);`);
const PLANNER = readFileSync(new URL('../../src/lib/planner.ts', import.meta.url), 'utf8');
const sql2 = (name, text) => { SQL[name] = text; ok(`src/lib/planner.ts still has the ${name} SQL`, squash(PLANNER).includes(squash(text))); };
sql2('getPlanRow', 'SELECT id, day, category, title, items, logged_id, created_at FROM plan_entries WHERE id = ?');
sql2('restorePlanRow', 'INSERT INTO plan_entries (id, day, category, title, items, logged_id, created_at) SELECT ?, ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM plan_entries WHERE id = ?)');
sql2('restoreShoppingRows', 'INSERT INTO shopping_items (id, name, amount, checked, created_at) SELECT ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM shopping_items WHERE id = ?)');
ok('src/lib/planner.ts still builds getShoppingRows with one ? per id', PLANNER.includes("`SELECT id, name, amount, checked, created_at FROM shopping_items WHERE id IN (${ids.map(() => '?').join(', ')})`"));
const pe = Number(db.prepare("INSERT INTO plan_entries (day, category, title, items, logged_id, created_at) VALUES ('2026-12-03', 'dinner', 'Pasta', '[{\"name\":\"Penne\"}]', NULL, 42)").run().lastInsertRowid);
const snapPlan = get('getPlanRow', pe);
ok('getPlanRow reads every column', Object.keys(snapPlan).length === 7 && snapPlan.title === 'Pasta' && snapPlan.created_at === 42, JSON.stringify(snapPlan));
db.prepare('DELETE FROM plan_entries WHERE id = ?').run(pe);
const putPlan = (r) => run('restorePlanRow', r.id, r.day, r.category, r.title, r.items, r.logged_id, r.created_at, r.id).changes;
ok('restorePlanRow puts it back: changes 1', putPlan(snapPlan) === 1);
ok('restorePlanRow keeps the id and every column', same(get('getPlanRow', pe), snapPlan));
ok('restorePlanRow again: changes 0 (the id exists)', putPlan(snapPlan) === 0);
const shopA = Number(db.prepare("INSERT INTO shopping_items (name, amount, checked, created_at) VALUES ('Eggs', '12', 0, 7)").run().lastInsertRowid);
const shopB = Number(db.prepare("INSERT INTO shopping_items (name, amount, checked, created_at) VALUES ('Milk', '', 1, 8)").run().lastInsertRowid);
const rowsOf = (ids) => db.prepare(`SELECT id, name, amount, checked, created_at FROM shopping_items WHERE id IN (${ids.map(() => '?').join(', ')})`).all(...ids);
const snapShop = rowsOf([shopA, shopB]);
ok('getShoppingRows reads both lines', snapShop.length === 2 && snapShop.some((r) => r.name === 'Milk' && r.checked === 1));
db.prepare('DELETE FROM shopping_items WHERE id IN (?, ?)').run(shopA, shopB);
const putShop = (rows) => rows.reduce((n, r) => n + Number(run('restoreShoppingRows', r.id, r.name, r.amount, r.checked, r.created_at, r.id).changes), 0);
ok('restoreShoppingRows puts both back', putShop(snapShop) === 2 && same(rowsOf([shopA, shopB]), snapShop));
ok('restoreShoppingRows again: nothing (the ids exist)', putShop(snapShop) === 0);

// db.ts exerciseInUse (review fix 1): sets AND cardio sessions keep a custom exercise from a voice Undo.
const DBSRC = readFileSync(new URL('../../src/lib/db.ts', import.meta.url), 'utf8');
const inUseSql = 'SELECT (SELECT COUNT(*) FROM workout_sets WHERE exercise_id = ?) + (SELECT COUNT(*) FROM cardio_entries WHERE exercise_id = ?) AS n';
ok('src/lib/db.ts still has the exerciseInUse SQL', squash(DBSRC).includes(squash(inUseSql)));
const inUse = (id) => db.prepare(inUseSql).get(id, id).n;
db.prepare("INSERT INTO cardio_entries (exercise_id, day, timestamp, minutes) VALUES (4242, '2026-12-01', 1, 20)").run();
ok('exerciseInUse counts a cardio session', inUse(4242) === 1);
ok('exerciseInUse: an unused exercise is 0', inUse(4343) === 0);

// db.ts getRecentExerciseIds (2026-12-26): what was trained since a day, newest first, once each.
const recentSql = 'SELECT exercise_id FROM workout_sets WHERE day >= ? GROUP BY exercise_id ORDER BY MAX(timestamp) DESC LIMIT ?';
ok('src/lib/db.ts still has the getRecentExerciseIds SQL', squash(DBSRC).includes(squash(recentSql)));
const trained = db.prepare('INSERT INTO workout_sets (exercise_id, day, timestamp, set_index, weight_kg, reps) VALUES (?, ?, ?, 1, 10, 8)');
for (const [ex, day, ts] of [[901, '2030-01-01', 9e12], [902, '2030-01-02', 9e12 + 5], [901, '2030-01-03', 9e12 + 9], [903, '2029-01-01', 8e12]]) trained.run(ex, day, ts);
ok('getRecentExerciseIds: newest first, once each, none from before', same(db.prepare(recentSql).all('2030-01-01', 40).map((r) => r.exercise_id), [901, 902]));

console.log(fail ? `${pass}/${pass + fail} passed` : `all passed (${pass})`);
process.exit(fail ? 1 : 0);
