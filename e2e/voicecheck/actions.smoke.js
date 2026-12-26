// Throwaway smoke run of assistantActions.ts with in-memory fakes for the lib modules it calls.
// Run: node e2e/unit.js <this file>   (from macrosnap/)
const Module = require('module');
const path = require('path');
const ROOT = require('path').resolve(__dirname, '../..');
const LIB = path.join(ROOT, 'src/lib');

// Node caches relative lookups per directory, so every src/lib request for a faked module must resolve to the fake
// from the start, and the fakes are filled in before anything that reads them at load time.
const NAMES = ['./db', './trackers', './fasting', './glp1', './glucose', './planner', './logging', './supplements', './reminders', './remindersCore', './settings', './kv', './targets', './theme', './nutrientDb', './aiFeatures', './coach', './gymActions', './assistant', './healthConnect'];
const V = {};
for (const n of NAMES) {
  const f = `/virtual${n.slice(1)}.js`;
  V[n] = {};
  require.cache[f] = { id: f, filename: f, loaded: true, exports: V[n], children: [], paths: [] };
}
const resolve0 = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (V[request] && parent && parent.filename && parent.filename.startsWith(LIB + '/')) return `/virtual${request.slice(1)}.js`;
  return resolve0.call(this, request, parent, ...rest);
};
const real = (m) => require(path.join(LIB, m));
const { dayKey, addDays } = real('day.ts');
const realGlucose = real('glucose.ts');
Object.assign(V['./glucose'], realGlucose);
const realTrackers = real('trackers.ts');
const realFasting = real('fasting.ts');
const realGlp1 = real('glp1.ts');
const realRem = real('remindersCore.ts');
const L = real('assistantLogic.ts');

const today = dayKey();
const db = { meals: [], water: {}, weights: {}, trackers: [], custom: [{ id: 'custom_x', label: 'Grip strength', unit: 'kg', group: 'custom', kind: 'number' }], fasts: [], doses: [], effects: {}, plan: [], shopping: [], kv: {}, saved: [], recipes: [], supps: [], prefs: null, glp1: { enabled: false, medication: 'semaglutide', doseMg: 1, doseDay: 1, doseMinutes: 540, startDay: null }, glucose: { enabled: true, unit: 'mmol', preLow: 4, preHigh: 7, postLow: 5, postHigh: 10, carbBudget: {} }, permission: true, rescheduled: 0, nextId: 1 };
const id = () => db.nextId++;
// The read fakes added for batch 1 hand out copies, as SQLite does: a check that a row "changed since" must never
// compare an object with itself.
const copy = (x) => (x == null ? null : JSON.parse(JSON.stringify(x)));
const byNewest = (a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : b.timestamp - a.timestamp || b.id - a.id);
// The AbortSignal each AI call received (joins-2: the turn's signal reaches describeMeal, fixAnalysis and askCoach).
const seen = { describe: [], fix: [], coach: [] };
const { sumItems } = real('nutrition.ts');
const fakes = {
  './db': {
    addMeal: async (m) => { const i = id(); const ts = m.timestamp ?? Date.now(); db.meals.push({ id: i, timestamp: ts, day: dayKey(new Date(ts)), category: m.category, photoUri: m.photoUri ?? null, title: m.title, items: copy(m.items), totals: sumItems(m.items), source: m.source, confidence: m.confidence ?? null }); return i; },
    deleteMeal: async (i) => { db.meals = db.meals.filter((m) => m.id !== i); },
    // Reads hand out copies, as SQLite does (an Undo's "changed since" check must never compare a row with itself).
    getMealById: async (i) => copy(db.meals.find((m) => m.id === i) ?? null),
    getMealsForDay: async (d) => copy(db.meals.filter((m) => m.day === d).sort((a, b) => a.timestamp - b.timestamp)),
    // Batch 3 (copy_meals by title): a day range, oldest first, as db.ts reads it.
    getMealsInRange: async (a, b) => copy(db.meals.filter((m) => m.day >= a && m.day <= b).sort((x, y) => x.timestamp - y.timestamp)),
    getWater: async (d) => db.water[d] ?? 0,
    addWater: async (d, delta) => { db.water[d] = Math.max(0, (db.water[d] ?? 0) + delta); return db.water[d]; },
    getWeightRow: async (d) => db.weights[d] ?? null,
    getWeights: async (limit = 90) => Object.keys(db.weights).sort().reverse().slice(0, limit).map((d, i) => ({ id: i + 1, day: d, weightKg: db.weights[d].weightKg, timestamp: db.weights[d].timestamp })).reverse(),
    recordWeight: async (kg, d, ts) => { db.weights[d] = { weightKg: kg, timestamp: ts, source: null }; },
    restoreWeightRow: async (d, row) => { if (row) db.weights[d] = { ...row }; else delete db.weights[d]; },
    // Title order, as db.ts reads them (the re-log pool sorts newest first itself).
    getSavedMeals: async () => copy([...db.saved].sort((a, b) => a.name.localeCompare(b.name))),
    // Batch 2 (plan_week): 1 = Monday … 7 = Sunday, as db.ts.
    weekdayOf: (d) => { const [y, m, dd] = d.split('-').map(Number); const js = new Date(y, m - 1, dd).getDay(); return js === 0 ? 7 : js; },
    getRecipes: async () => copy([...db.recipes].sort((a, b) => a.name.localeCompare(b.name))),
    scaleRecipe: real('db.ts').scaleRecipe,
    getExercises: async () => [{ id: 17, name: 'Bench Press', kind: 'weight' }, { id: 18, name: 'Squat', kind: 'weight' }],
    // Batch 1 (db.ts): edits rewrite in place, restores put a row back exactly and refuse an id that exists.
    updateMeal: async (i, m) => {
      const row = db.meals.find((x) => x.id === i);
      if (!row) return;
      Object.assign(row, { category: m.category, title: m.title, items: copy(m.items), totals: sumItems(m.items) });
      if (m.timestamp !== undefined) Object.assign(row, { timestamp: m.timestamp, day: dayKey(new Date(m.timestamp)) });
    },
    getLatestMeal: async () => copy([...db.meals].filter((m) => m.category !== 'supplements' && m.source !== 'supplement').sort((a, b) => b.id - a.id)[0] ?? null),
    restoreMealFields: async (m) => {
      const row = db.meals.find((x) => x.id === m.id);
      if (!row) return false;
      Object.assign(row, { category: m.category, title: m.title, items: copy(m.items), totals: copy(m.totals), timestamp: m.timestamp, day: m.day });
      return true;
    },
    restoreMeal: async (m) => {
      if (db.meals.some((x) => x.id === m.id)) return false;
      db.meals.push({ id: m.id, timestamp: m.timestamp, day: m.day, category: m.category, photoUri: m.photoUri ?? null, title: m.title, items: copy(m.items), totals: copy(m.totals), source: m.source, confidence: m.confidence ?? null });
      return true;
    },
    saveMeal: async (name, items, defaultCategory = 'snack') => { const i = id(); db.saved.push({ id: i, name, items: copy(items), defaultCategory, createdAt: Date.now() }); return i; },
    deleteSavedMeal: async (i) => { db.saved = db.saved.filter((s) => s.id !== i); },
  },
  './trackers': {
    ...realTrackers,
    allTrackers: async () => [...realTrackers.TRACKERS, ...db.custom],
    // Batch 2: custom trackers (deleteCustomTracker also deletes the tracker's readings, as the real one does).
    addCustomTracker: async (label, unit) => { const tid = `custom_t${id()}`; db.custom.push({ id: tid, label, unit, group: 'custom', kind: 'number' }); return tid; },
    deleteCustomTracker: async (tid) => { db.custom = db.custom.filter((c) => c.id !== tid); db.trackers = db.trackers.filter((t) => t.tracker !== tid); },
    trackerHasEntries: async (tid) => db.trackers.some((t) => t.tracker === tid),
    addTrackerEntry: async (e) => { const i = id(); db.trackers.push({ id: i, source: null, ...e }); return i; },
    deleteTrackerEntry: async (i) => { db.trackers = db.trackers.filter((t) => t.id !== i); },
    getEntriesForDay: async (d) => db.trackers.filter((t) => t.day === d),
    // Batch 1 (trackers.ts): own rows only (source not 'hc'), optional day, day DESC, timestamp DESC, id DESC.
    getOwnTrackerEntries: async (tracker, day, limit = 200) => {
      db.ownReads = (db.ownReads ?? 0) + 1;
      return copy(db.trackers.filter((t) => t.tracker === tracker && t.source !== 'hc' && (day == null || t.day === day)).sort(byNewest).slice(0, limit));
    },
    hasImportedEntry: async (tracker, day) => db.trackers.some((t) => t.tracker === tracker && t.source === 'hc' && (day == null || t.day === day)),
    getTrackerEntry: async (i) => copy(db.trackers.find((t) => t.id === i) ?? null),
    restoreTrackerEntry: async (e) => {
      if (db.trackers.some((t) => t.id === e.id)) return false;
      db.trackers.push({ id: e.id, tracker: e.tracker, day: e.day, value: e.value ?? null, value2: e.value2 ?? null, text: e.text ?? null, timestamp: e.timestamp, source: e.source ?? null });
      return true;
    },
  },
  './fasting': {
    ...realFasting,
    getActiveFast: async () => db.fasts.find((f) => f.endTs === null) ?? null,
    getDefaultProtocol: async () => realFasting.FAST_PROTOCOLS[2],
    startFast: async (p, ts) => { db.fasts.forEach((f) => { if (f.endTs === null) f.endTs = ts; }); const i = id(); db.fasts.push({ id: i, startTs: ts, endTs: null, targetHours: p.hours, protocol: p.id }); return i; },
    endFast: async (i, ts) => { db.fasts.find((f) => f.id === i).endTs = ts; },
    deleteFast: async (i) => { db.fasts = db.fasts.filter((f) => f.id !== i); },
    reopenFast: async (i) => { if (db.fasts.some((f) => f.endTs === null)) return false; db.fasts.find((f) => f.id === i).endTs = null; return true; },
    // Batch 1 (fasting.ts): finished fasts newest start first; a restore refuses a running fast or an id that exists.
    getFastHistory: async (limit = 60) => copy(db.fasts.filter((f) => f.endTs !== null).sort((a, b) => b.startTs - a.startTs).slice(0, limit)),
    getFast: async (i) => copy(db.fasts.find((f) => f.id === i) ?? null),
    restoreFast: async (f) => {
      if (f.endTs == null || db.fasts.some((x) => x.id === f.id)) return false;
      db.fasts.push({ id: f.id, startTs: f.startTs, endTs: f.endTs, targetHours: f.targetHours, protocol: f.protocol });
      return true;
    },
  },
  './glp1': {
    ...realGlp1,
    getGlp1Settings: async () => db.glp1,
    // As glp1.ts stores it: the time given (else now) and that time's day.
    logDose: async (d) => { const i = id(); const ts = d.timestamp ?? Date.now(); db.doses.push({ id: i, timestamp: ts, day: dayKey(new Date(ts)), medication: d.medication, doseMg: d.doseMg, site: d.site, note: d.note?.trim() || null }); return i; },
    deleteDose: async (i) => { db.doses = db.doses.filter((d) => d.id !== i); },
    getDoses: async (limit = 200) => copy([...db.doses].sort((a, b) => b.timestamp - a.timestamp).slice(0, limit)),
    getDose: async (i) => copy(db.doses.find((d) => d.id === i) ?? null),
    restoreDose: async (d) => {
      if (db.doses.some((x) => x.id === d.id)) return false;
      db.doses.push({ id: d.id, timestamp: d.timestamp, day: d.day, medication: d.medication, doseMg: d.doseMg ?? null, site: d.site ?? null, note: d.note ?? null });
      return true;
    },
    getSideEffectsForDay: async (d) => ({ ...(db.effects[d] ?? {}) }),
    setSideEffect: async (d, s, v) => { db.effects[d] = { ...(db.effects[d] ?? {}) }; if (v > 0) db.effects[d][s] = v; else delete db.effects[d][s]; },
  },
  './glucose': { ...realGlucose, getGlucoseSettings: async () => db.glucose },
  './planner': {
    addPlanEntry: async (day, category, title, items) => { const i = id(); db.plan.push({ id: i, day, category, title, items, totals: sumItems(items), loggedId: null }); return i; },
    deletePlanEntry: async (i) => { db.plan = db.plan.filter((p) => p.id !== i); },
    getPlan: async (a, b) => db.plan.filter((p) => p.day >= a && p.day <= b),
    logPlanEntry: async (e) => { const mid = await fakes['./db'].addMeal({ category: e.category, title: e.title, items: e.items, source: 'manual' }); db.plan.find((p) => p.id === e.id).loggedId = mid; return mid; },
    unlogPlanEntry: async (eid, mid) => { const p = db.plan.find((x) => x.id === eid); if (p && p.loggedId === mid) p.loggedId = null; },
    addShoppingItem: async (name, amount) => { const i = id(); db.shopping.push({ id: i, name, amount: amount ?? '', checked: false, createdAt: Date.now() }); return i; },
    deleteShoppingItem: async (i) => { db.shopping = db.shopping.filter((s) => s.id !== i); },
    // Batch 2 (planner.ts): rows as stored, restores that keep the id (refused when the id is taken), ids from the plan.
    getPlanRow: async (i) => { const p = db.plan.find((x) => x.id === i); return p ? { id: p.id, day: p.day, category: p.category, title: p.title, items: JSON.stringify(p.items), logged_id: p.loggedId, created_at: p.createdAt ?? 1 } : null; },
    restorePlanRow: async (r) => { if (db.plan.some((x) => x.id === r.id)) return false; const items = JSON.parse(r.items); db.plan.push({ id: r.id, day: r.day, category: r.category, title: r.title, items, totals: sumItems(items), loggedId: r.logged_id, createdAt: r.created_at }); return true; },
    getShoppingList: async () => copy(db.shopping.map((x) => ({ id: x.id, name: x.name, amount: x.amount ?? '', checked: !!x.checked }))),
    getShoppingRows: async (ids) => copy(db.shopping.filter((x) => ids.includes(x.id)).map((x) => ({ id: x.id, name: x.name, amount: x.amount ?? '', checked: x.checked ? 1 : 0, created_at: x.createdAt ?? 1 }))),
    restoreShoppingRows: async (rows) => { let n = 0; for (const r of rows) { if (db.shopping.some((x) => x.id === r.id)) continue; db.shopping.push({ id: r.id, name: r.name, amount: r.amount, checked: !!r.checked, createdAt: r.created_at }); n++; } return n; },
    toggleShoppingItem: async (i, c) => { const x = db.shopping.find((y) => y.id === i); if (x) x.checked = c; },
    shoppingFromPlanIds: async (a, b) => { const names = new Map(); for (const e of db.plan.filter((p) => p.day >= a && p.day <= b && p.loggedId === null)) for (const it of e.items) names.set(it.name.toLowerCase(), it.name); const ids = []; for (const n of names.values()) ids.push(await fakes['./planner'].addShoppingItem(n, '')); return ids; },
  },
  './logging': {
    timestampForDay: real('logging.ts').timestampForDay,
    // Batch 2: the auto-log rules (logging.ts AutologState).
    getAutolog: async () => copy(db.autolog ?? { rules: [], lastRunDay: null, lastRunMealIds: [] }),
    setAutologRules: async (rules) => { db.autolog = { ...(db.autolog ?? { lastRunDay: null, lastRunMealIds: [] }), rules: copy(rules) }; },
    logFoods: async (day, category, title, items) => fakes['./db'].addMeal({ category, title, items, source: 'manual', timestamp: real('logging.ts').timestampForDay(day) }),
    copyMealsWithIds: async (from, to, opts) => { const ids = []; for (const m of db.meals.filter((x) => x.day === from)) { if (opts.category && m.category !== opts.category) continue; if (opts.skipSupplements && m.category === 'supplements') continue; ids.push(await fakes['./db'].addMeal({ ...m, timestamp: real('logging.ts').timestampForDay(to) })); } return ids; },
    // Batch 1 (logging.ts): distinct foods, newest first, keyed by recentFoodKey; skipSupplements as the real read.
    getRecentFoods: async (limit = 40, opts = {}) => {
      const rows = [...db.meals]
        .filter((m) => !opts.skipSupplements || (m.category !== 'supplements' && m.source !== 'supplement'))
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, 200);
      const seen = new Map();
      for (const row of rows) {
        for (const item of row.items) {
          if (opts.skipSupplements && item.supplement) continue;
          const key = L.recentFoodKey(item.name, item.estimated_grams);
          const hit = seen.get(key);
          if (hit) hit.timesLogged++;
          else seen.set(key, { item: copy(item), lastDay: row.day, timesLogged: 1 });
        }
      }
      return [...seen.values()].slice(0, limit);
    },
  },
  './supplements': {
    ...real('supplements.ts'),
    getSupplements: async () => copy(db.supps),
    // Batch 2: saved supplements as rows (item as JSON text), restores that keep the id.
    saveSupplement: async (x) => { const i = id(); db.supps.push({ id: i, name: x.name, serving: x.serving, item: { ...x.item, name: x.name }, daily: !!x.daily, createdAt: 5 }); return i; },
    setSupplementDaily: async (i, d) => { const x = db.supps.find((y) => y.id === i); if (x) x.daily = d; },
    deleteSupplement: async (i) => { db.supps = db.supps.filter((y) => y.id !== i); },
    getSupplementRow: async (i) => { const x = db.supps.find((y) => y.id === i); return x ? { id: x.id, name: x.name, serving: x.serving, item: JSON.stringify(x.item), daily: x.daily ? 1 : 0, created_at: x.createdAt ?? 1 } : null; },
    restoreSupplementRow: async (r) => { if (db.supps.some((y) => y.id === r.id)) return false; db.supps.push({ id: r.id, name: r.name, serving: r.serving, item: JSON.parse(r.item), daily: r.daily === 1, createdAt: r.created_at }); return true; },
    logSupplement: async (s, day, n) => fakes['./db'].addMeal({ category: 'supplements', title: s.name, items: [{ ...s.item, name: s.name }], source: 'supplement', timestamp: real('logging.ts').timestampForDay(day) }),
  },
  // Batch 3: ensurePermission counts the times it would show the dialog; notificationsAllowed only reads; sendTest counts.
  './reminders': { remindersSupported: true, ensurePermission: async () => { db.permissionAsks = (db.permissionAsks ?? 0) + 1; return db.permission; }, notificationsAllowed: async () => db.notifyAllowed ?? true, sendTest: async () => { db.testsSent = (db.testsSent ?? 0) + 1; }, rescheduleAll: async () => { db.rescheduled++; return 1; } },
  './remindersCore': { ...realRem, getReminderPrefs: async () => JSON.parse(JSON.stringify(db.prefs ?? { list: realRem.DEFAULT_REMINDERS, fastEnd: true, glp1Dose: false })), saveReminderPrefs: async (p) => { db.prefs = JSON.parse(JSON.stringify(p)); } },
  './settings': { APPEARANCE_KEY: 'macrosnap.appearance', getHeightUnit: async () => db.heightUnit ?? 'cm' },
  './kv': { kv: { get: async (k) => db.kv[k] ?? null, set: async (k, v) => { db.kv[k] = v; }, remove: async (k) => { delete db.kv[k]; } } },
  './targets': { getWaterCupMl: async () => db.cup ?? 250, setWaterCupMl: async (ml) => { db.cup = ml; } },
  './theme': { setAppearance: (a) => { db.appearance = a; } },
  './nutrientDb': { loadNutrientDb: async () => ({}) },
  './aiFeatures': {
    describeMeal: async (text, opts) => {
      seen.describe.push(opts && opts.signal);
      if (/fail/.test(text)) { const e = new Error('x'); e.name = 'AbortError'; throw e; }
      if (/air/.test(text)) return { result: { dish_name: 'Nothing', confidence: 0.2, items: [], notes: 'No food here.' }, warnings: [] };
      if (/latte/.test(text)) return { result: { dish_name: 'Latte and fries', confidence: 0.6, items: [{ name: 'Latte', estimated_grams: 350, calories: 190, protein_g: 10, carbs_g: 15, fat_g: 10 }, { name: 'Fries', estimated_grams: 100, calories: 310, protein_g: 3, carbs_g: 41, fat_g: 15 }], notes: 'Assumed whole milk, not sure of the size. Unclear whether or not it was fried. Looks like 2 tbsp of oil, definitely more than 1. Correct me if it was large. Let me know if it was skim. Was it a large?' }, warnings: [] };
      if (/butter/.test(text)) return { result: { dish_name: 'Butter block', confidence: 0.5, items: [{ name: 'Butter', estimated_grams: 100, calories: 950, protein_g: 1, carbs_g: 0, fat_g: 100 }], notes: '' }, warnings: [{ itemIndex: 0, level: 'error', message: '"Butter": 9.5 kcal/g is denser than pure fat. Portion or calories are wrong — check this one.' }] };
      return { result: { dish_name: 'Two eggs and toast', confidence: 0.8, items: [{ name: 'Egg', estimated_grams: 100, calories: 143, protein_g: 12.6, carbs_g: 1, fat_g: 9.5, macrosFromUsda: true }, { name: 'Toast', estimated_grams: 32, calories: 80, protein_g: 4, carbs_g: 14, fat_g: 1 }], notes: 'Assumed whole-wheat.' }, warnings: [] };
    },
    // Batch 2: the week planner and the coach's meal ideas (real option ids only, as the real prompts are told).
    planWeek: async (targets, labels, options, signal) => { seen.week = { targets, labels, signal }; if (db.weekThrows) throw db.weekThrows; return { days: labels.map((_, i) => ({ day_index: i, meals: [{ category: 'lunch', option_id: 'saved-501', servings: 1 }, { category: 'dinner', option_id: 'made-up-9', servings: 1 }] })) }; },
    suggestMeals: async (context, options, signal) => { seen.suggest = { context, signal }; return db.suggestions ?? []; },
    fixAnalysis: async ({ items, correction, signal }) => { seen.fix.push(signal); return { result: { dish_name: 'Three eggs and toast', confidence: 0.8, items: [{ ...items[0], name: 'Eggs', estimated_grams: 150, calories: 215 }, items[1]], notes: `Made it three eggs. That was ${correction}.` }, warnings: [] }; },
  },
  './coach': {
    buildContext: async () => 'Left today: 900 kcal, 60 g protein.',
    // Batch 3 (ask_coach clear): the saved chat, read as copies; a restore refuses a chat that has messages again.
    getCoachHistory: async () => copy(db.coach ?? []),
    clearCoachHistory: async () => { db.coach = []; },
    restoreCoachHistory: async (messages) => { if ((db.coach ?? []).length) return false; db.coach = copy(messages); return true; },
    askCoach: async (p, t, q, opts) => { seen.coach.push(opts && opts.signal); return [{ role: 'user', text: q, at: 1 }, { role: 'assistant', text: 'Your protein is on track.', at: 2 }]; },
    suggestionOptions: async () => {
      const m = new Map();
      for (const s of db.saved) m.set(`saved-${s.id}`, { title: s.name, items: s.items, option: {} });
      const { ALL_LIBRARY_ITEMS, libraryItemToFood } = real('foodLibrary.ts');
      ALL_LIBRARY_ITEMS.forEach(({ source, item }, i) => m.set(`lib-${i}`, { title: source.kind === 'restaurant' ? `${source.name} ${item.name}` : item.name, items: [libraryItemToFood(item, 1)], option: {} }));
      return m;
    },
  },
  './gymActions': { executeGymAction: async (a) => ({ ok: true, say: `gym ${a.type}` }), prepareGym: async () => {}, exerciseHeard: async (name, all) => require('../../src/lib/gymHearing').resolveExercise(name, all, []) },
  './assistant': { plannerModule: { spokenError: (e) => ({ say: e && e.name === 'AbortError' ? 'That took too long.' : 'Error.', openKeys: false, fatal: false }) } },
  // Batch 2b: Health Connect (the web build's stub answers; the Android path is read in the code review).
  './healthConnect': { availability: async () => 'unavailable', getHcPrefs: async () => ({ enabled: false, lastSync: null, lastSummary: null }), sync: async () => ({ imported: {}, written: {}, summary: '' }) },
};
for (const [req, exp] of Object.entries(fakes)) Object.assign(V[req], exp);
const A = require(path.join(LIB, 'assistantActions.ts')).actionsModule;

let pass = 0, fail = 0;
const ok = (n, c, d = '') => { if (c) pass++; else { fail++; console.log(`FAIL ${n}${d ? ' — ' + d : ''}`); } };
const act = (type, over = {}) => ({ type, targetId: null, screen: null, text: null, name: null, meal: null, day: null, fromDay: null, amount: null, amount2: null, unit: null, time: null, on: null, option: null, days: null, ...over });
let viewed = today;
const env = { profile: { age: 17, sex: 'male' }, targets: {}, unit: 'kg', getViewedDay: () => viewed, pathname: '/', refresh: async () => {}, setUnit: async (u) => { env.unit = u; }, setDay: (d) => { viewed = d; } };
const run = (a, p = null) => A.executeAction(a, env, p);
const echoSafe = (n, t) => ok(`echo-safe ${n}`, !t || !L.hasLocalIntentPhrase(t), t);
/** The weekday name the actions say for a day 2 to 6 days away. */
const dayWordFor = (d) => { const [y, m, dd] = d.split('-').map(Number); return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date(y, m - 1, dd).getDay()]; };
const hhmm = (ms) => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

(async () => {
  // --- weight
  let o = await run(act('log_weight', { amount: 72.4 }));
  ok('weight logged', o.ok && db.weights[today].weightKg === 72.4 && o.changed, JSON.stringify(o));
  ok('weight read-back', o.say === 'Logged 72.4 kg.', o.say);
  o = await run(act('log_weight', { amount: 160, unit: 'lb' }));
  ok('weight replaces', o.say === 'Logged 160 lb (72.6 kg), replacing 72.4 kg.', o.say);
  ok('weight undo that acted reports it', (await o.chip.undo()) !== false);
  ok('weight undo restores the earlier row', db.weights[today].weightKg === 72.4, JSON.stringify(db.weights[today]));
  o = await run(act('log_weight', { amount: 500 }));
  // Round 4: no "Was that 500 pounds?" (a yes can't carry the number, and while a card waits it answers the card).
  // Round 5: no number in it either, or the person's "500 pounds" is dropped as the reply's echo.
  ok('weight out of range suggests the other unit', !o.ok && o.say === "That doesn't look like a body weight in kilos. If you meant pounds, tell me your weight again with pounds.", o.say);
  echoSafe('weight in the other unit', o.say);
  ok('weight out of range asks no yes/no question', !/\?/.test(o.say), o.say);
  o = await run(act('log_weight', { amount: 900 }));
  ok('weight nonsense', !o.ok && /look like a body weight/.test(o.say), o.say);
  o = await run(act('log_weight', { amount: 70, day: 'tomorrow' }));
  ok('weight refuses the future', !o.ok && o.say === 'I can only log that for today or earlier.', o.say);
  // 74 (was 80 before the writes-6 jump check: 80 is more than 10% above the 72.4 weigh-in, so it now asks first).
  const w2 = await run(act('log_weight', { amount: 74, day: 'yesterday' }));
  db.weights[addDays(today, -1)].weightKg = 81; // someone changed it since
  const w2undo = await w2.chip.undo();
  ok('weight undo leaves a newer value', db.weights[addDays(today, -1)].weightKg === 81);
  ok('joins-4: a weight undo that skipped resolves false', w2undo === false, String(w2undo));

  // --- writes-6: a weigh-in more than about 10% from the last one asks first (a misheard number), then saves on a yes
  delete db.weights[addDays(today, -1)];
  o = await run(act('log_weight', { amount: 81 }));
  ok('writes-6: a big jump asks instead of saving', o.ok && o.pending && o.pending.kind === 'confirm' && db.weights[today].weightKg === 72.4 && !o.chip, JSON.stringify(o));
  const jq = o.pending ? A.pendingQuestion(o.pending) : '';
  ok('writes-6: the question has both numbers and units', jq === "That's a big change from 72.4 kg. Should I log 81 kg?", jq);
  echoSafe('weight jump question', jq);
  echoSafe('weight jump question spoken', L.forSpeech(jq));
  const jy = await A.confirmPending(o.pending, env);
  ok('writes-6: a yes saves it with the read-back', jy.ok && jy.clearPending && jy.changed && db.weights[today].weightKg === 81 && jy.say === 'Logged 81 kg, replacing 72.4 kg.', JSON.stringify(jy));
  ok('writes-6: its Undo restores the row it replaced', (await jy.chip.undo()) !== false && db.weights[today].weightKg === 72.4, JSON.stringify(db.weights[today]));
  o = await run(act('log_weight', { amount: 200, unit: 'lb' }));
  ok('writes-6: asked in the unit they said', o.pending && A.pendingQuestion(o.pending) === "That's a big change from 159.6 lb. Should I log 200 lb?", o.pending && A.pendingQuestion(o.pending));
  ok('writes-6: a no saves nothing', A.cancelPending(o.pending).clearPending && db.weights[today].weightKg === 72.4);
  o = await run(act('log_weight', { amount: 90, day: 'day before yesterday' }));
  const jq2 = o.pending ? A.pendingQuestion(o.pending) : '';
  ok('writes-6: a back-dated jump compares with the latest weigh-in and names both days', jq2 === `That's a big change from 72.4 kg today. Should I log 90 kg for ${dayWordFor(addDays(today, -2))}?` && !db.weights[addDays(today, -2)], jq2);
  echoSafe('back-dated weight jump question', jq2);
  o = await run(act('log_weight', { amount: 73 }));
  ok('writes-6: a small change still saves at once', o.ok && !o.pending && db.weights[today].weightKg === 73 && o.say === 'Logged 73 kg, replacing 72.4 kg.', JSON.stringify(o));
  await o.chip.undo();
  ok('writes-6: back to the earlier row', db.weights[today].weightKg === 72.4);

  // --- water
  o = await run(act('add_water', { amount: 2, unit: 'glass' }));
  ok('water glasses', o.ok && db.water[today] === 500 && o.say === "Added 500 ml. That's 0.5 litres today.", o.say);
  o = await run(act('add_water', { amount: 5, unit: 'l' }));
  ok('water cap asks', !o.ok && /more than 3 litres/.test(o.say), o.say);
  o = await run(act('add_water', { amount: 750 }));
  await o.chip.undo();
  ok('water undo', db.water[today] === 500, String(db.water[today]));
  o = await run(act('add_water', { amount: 500, unit: 'ml' }));
  ok('one litre is singular', o.ok && o.say === "Added 500 ml. That's 1 litre today.", o.say);
  await o.chip.undo();
  o = await run(act('add_water', { amount: 1, unit: 'glass', option: 'remove' }));
  ok('water remove', o.ok && db.water[today] === 250 && o.say === "Took 250 ml off. That's 0.25 litres today." && o.chip.title === 'Water −250 ml', JSON.stringify(o));
  echoSafe('water remove', o.say);
  await o.chip.undo();
  ok('water remove undo', db.water[today] === 500, String(db.water[today]));
  db.water[addDays(today, -1)] = 0;
  o = await run(act('add_water', { amount: 1, unit: 'glass', option: 'remove', day: 'yesterday' }));
  ok('water remove with none logged changes nothing', !o.ok && !o.chip && db.water[addDays(today, -1)] === 0 && o.say === "You haven't logged any water yesterday.", JSON.stringify(o));
  echoSafe('water remove none', o.say);
  o = await run(act('add_water', { amount: 4, unit: 'l', option: 'remove' }));
  ok('water remove is capped at the day, not asked', o.ok && db.water[today] === 0 && /Took 500 ml off/.test(o.say), JSON.stringify(o));
  await o.chip.undo();
  ok('water remove capped undo', db.water[today] === 500, String(db.water[today]));

  // --- trackers
  o = await run(act('log_tracker', { targetId: 'tracker-steps', amount: 9000 }));
  ok('steps', o.ok && o.say === 'Logged 9,000 steps.', o.say);
  db.trackers.push({ id: id(), tracker: 'sleep', day: today, value: 6, source: 'hc' });
  o = await run(act('log_tracker', { targetId: 'tracker-sleep', amount: 7.5, unit: 'h', day: 'last night' }));
  ok('sleep last night is today + HC note', o.ok && db.trackers.some((t) => t.tracker === 'sleep' && t.day === today && t.value === 7.5 && t.source === null) && /Health Connect already had sleep for today/.test(o.say), o.say);
  o = await run(act('log_tracker', { targetId: 'tracker-blood_pressure', amount: 120, amount2: 80 }));
  ok('bp', o.ok && o.say === 'Logged blood pressure 120 over 80.' && /120\/80/.test(o.chip.title), o.say + ' | ' + o.chip.title);
  o = await run(act('log_tracker', { targetId: 'tracker-blood_pressure', amount: 80, amount2: 120 }));
  ok('bp order checked', !o.ok && o.say === 'That reading looks off. What were the two numbers?', o.say);
  o = await run(act('log_tracker', { targetId: 'tracker-mood', amount: 3.5 }));
  ok('scale needs a whole number', !o.ok, o.say);
  db.heightUnit = 'ftin';
  o = await run(act('log_tracker', { targetId: 'tracker-waist', amount: 32 }));
  const waist = db.trackers.find((t) => t.tracker === 'waist');
  ok('waist inches stored as cm', o.ok && Math.abs(waist.value - 81.28) < 0.01 && o.say === 'Logged waist 32 inches.', o.say);
  o = await run(act('log_tracker', { targetId: 'tracker-waist', amount: 300, unit: 'cm' }));
  ok('waist range', !o.ok && /I expected/.test(o.say), o.say);
  o = await run(act('log_tracker', { name: 'grip strength', amount: 100, unit: 'lb' }));
  const grip = db.trackers.find((t) => t.tracker === 'custom_x');
  ok('custom lb->kg', o.ok && Math.abs(grip.value - 45.36) < 0.01, o.say);
  o = await run(act('log_tracker', { targetId: 'tracker-insulin', amount: 6, option: 'rapid' }));
  ok('insulin', o.ok && o.say === 'Logged 6 units of rapid-acting insulin.' && db.trackers.some((t) => t.tracker === 'insulin' && t.text === 'rapid'), o.say);
  o = await run(act('log_tracker', { targetId: 'tracker-symptom', text: 'headache, mild' }));
  ok('text tracker', o.ok && o.say === 'Noted headache, mild.', o.say);
  const before = db.trackers.length;
  await o.chip.undo();
  ok('tracker undo deletes only its row', db.trackers.length === before - 1);
  o = await run(act('log_tracker', { targetId: 'tracker-glucose', amount: 6.2 }));
  ok('glucose via tracker', o.ok && /6\.2 millimoles per litre/.test(o.say), o.say);

  // --- glucose
  o = await run(act('log_glucose', { amount: 110 }));
  ok('glucose 110 with mmol setting asks for the reading with its unit', !o.ok && o.say === 'What was the reading, in millimoles per litre or milligrams per decilitre?', o.say);
  o = await run(act('log_glucose', { amount: 3.2, option: 'fasting' }));
  ok('low glucose advice', o.ok && /is low|that is low/.test(o.say) && /15 g of fast sugar/.test(o.say), o.say);
  o = await run(act('log_glucose', { amount: 110, unit: 'mgdl' }));
  ok('mgdl converted', o.ok && db.trackers.some((t) => t.tracker === 'glucose' && t.value === 6.1), o.say);

  // --- fasting
  o = await run(act('start_fast', { amount: 18, unit: 'h' }));
  ok('teen over 16 h refused', !o.ok && /still growing/.test(o.say) && /14 hour/.test(o.say) && !db.fasts.length, o.say);
  o = await run(act('start_fast', { amount: 15 }));
  // Round 5: an under-18 is never offered a fast over 16 h (this env is 17); adults keep the full question.
  ok('non-preset asks (under-18: up to 16 h)', !o.ok && o.say === 'Which fast should I start: 13, 14 or 16 hours?', o.say);
  env.profile.age = 30;
  o = await run(act('start_fast', { amount: 15 }));
  ok('non-preset asks (adult: every protocol)', !o.ok && o.say === 'Which fast should I start: 13, 14, 16, 18 or 20 hours?', o.say);
  env.profile.age = 17;
  o = await run(act('start_fast', { amount: 14 }));
  ok('14 h started', o.ok && db.fasts.length === 1 && db.rescheduled > 0 && /Started a 14 hour fast/.test(o.say), o.say);
  const again = await run(act('start_fast', { amount: 16 }));
  ok('already fasting', !again.ok && /already/.test(again.say), again.say);
  const ended = await run(act('end_fast'));
  ok('end fast', ended.ok && db.fasts[0].endTs !== null, ended.say);
  ok('end undo that reopened reports it', (await ended.chip.undo()) !== false);
  ok('end undo reopens', db.fasts[0].endTs === null);
  await o.chip.undo();
  ok('start undo deletes', db.fasts.length === 0);
  env.profile.age = 30;
  o = await run(act('start_fast', { amount: 36 }));
  ok('adult 36 h preset with caution', o.ok && /Talk to a doctor first/.test(o.say), o.say);
  await o.chip.undo();
  env.profile.age = 17;
  // joins-4: an end-fast Undo refused because another fast has started since resolves false and changes nothing.
  o = await run(act('start_fast', { amount: 14 }));
  const firstFast = db.fasts.find((f) => f.endTs === null).id;
  const e2 = await run(act('end_fast'));
  db.fasts.push({ id: id(), startTs: Date.now(), endTs: null, targetHours: 13, protocol: '13:11' });
  const e2undo = await e2.chip.undo();
  ok('joins-4: an end-fast undo refused while another fast runs resolves false', e2undo === false && db.fasts.find((f) => f.id === firstFast).endTs !== null, String(e2undo));
  db.fasts = [];
  // A stated start or end time, or the last meal (the promises check covers the basics; these are the edges).
  o = await run(act('start_fast', { amount: 14, day: 'yesterday' }));
  ok('a start day with no time asks when', !o.ok && o.say === 'What time did the fast begin?' && !db.fasts.length, o.say);
  o = await run(act('start_fast', { amount: 14, time: '06:00', day: 'day before yesterday' }));
  ok('a start more than 36 h ago is refused', !o.ok && o.say === 'I can only start a fast that began in the last 36 hours.' && !db.fasts.length, o.say);
  o = await run(act('start_fast', { amount: 14, time: hhmm(Date.now() - 3600_000) }));
  ok('a back-dated start reads back where it began', o.ok && /^Started a 14 hour fast from (yesterday at )?\d/.test(o.say) && /It ends /.test(o.say), o.say);
  echoSafe('back-dated fast', o.say);
  db.fasts = [];
  // Time reading, as an adult: 1 am can be more than 16 h ago in the evening, which an under-18 may not start (below).
  env.profile.age = 30;
  o = await run(act('start_fast', { amount: 14, time: '01:00', day: 'last night' }));
  const oneAm = new Date(`${today}T01:00:00`).getTime();
  const wantOneAm = oneAm <= Date.now() ? oneAm : new Date(`${addDays(today, -1)}T01:00:00`).getTime();
  ok('"at 1 last night" is after midnight, not a day earlier', o.ok && db.fasts.length === 1 && db.fasts[0].startTs === wantOneAm, `${o.say} | ${JSON.stringify(db.fasts)}`);
  o = await run(act('end_fast', { day: 'yesterday' }));
  ok('an end day with no time asks when', !o.ok && o.say === 'What time did the fast end?' && db.fasts[0].endTs === null, o.say);
  o = await run(act('end_fast', { time: 'later' }));
  ok('an end time that cannot be read asks', !o.ok && o.say === 'What time was that?' && db.fasts[0].endTs === null, o.say);
  db.fasts = [];
  o = await run(act('start_fast', { amount: 16, time: hhmm(Date.now() + 2 * 3600_000) }));
  ok('an adult fast already past its goal is recorded, read back without an end time', o.ok && db.fasts.length === 1 && /already past the 16 hour goal/.test(o.say) && !/It ends/.test(o.say) && !/still growing/.test(o.say), o.say);
  echoSafe('fast past the goal', o.say);
  db.fasts = [];
  env.profile.age = 17;
  // Fix-review 3: an under-18's fast that began 16 or more hours ago is never recorded running (it would already be
  // past the limit); the reply says so with the fasting screen's warning.
  o = await run(act('start_fast', { amount: 16, time: hhmm(Date.now() + 2 * 3600_000) }));
  ok('a teen fast that began 22 h ago is not started, with the fasting screen warning', !o.ok && !db.fasts.length && /reached 16 hours/.test(o.say) && /still growing/.test(o.say), o.say);
  echoSafe('teen fast past 16 h', o.say);
  db.fasts = [];
  const vit = { id: id(), timestamp: Date.now() - 3600_000, day: today, category: 'supplements', photoUri: null, title: 'Vitamin D', items: [], totals: sumItems([]), source: 'supplement', confidence: null };
  db.meals.push(vit);
  o = await run(act('start_fast', { amount: 14, text: 'my last meal' }));
  ok('"last meal" never means a supplement: with only one today it asks', !o.ok && o.say === "I can't find a meal logged today. What time did you last eat?" && !db.fasts.length, o.say);
  echoSafe('last meal ask', o.say);
  db.meals = db.meals.filter((m) => m !== vit);

  // --- GLP-1
  o = await run(act('log_glp1_dose', { amount: 0.5, unit: 'mg' }));
  ok('glp1 off', !o.ok && /GLP-1 mode is off/.test(o.say) && o.chip && o.chip.openHref === '/glp1', o.say);
  db.glp1.enabled = true;
  o = await run(act('log_glp1_dose', { amount: 0.25, unit: 'mg' }));
  ok('glp1 dose exactly', o.ok && db.doses[0].doseMg === 0.25 && db.doses[0].site === null && db.doses[0].medication === 'semaglutide' && o.say === 'Logged 0.25 mg of Semaglutide injection.', o.say);
  ok('glp1 settings untouched', db.glp1.doseMg === 1 && db.glp1.startDay === null);
  await o.chip.undo();
  ok('dose undo', db.doses.length === 0);
  o = await run(act('log_glp1_dose', { amount: 0.25, unit: 'mg', day: 'yesterday' }));
  const yDose = db.doses[db.doses.length - 1];
  ok('glp1 dose for yesterday is filed on yesterday', o.ok && yDose && yDose.doseMg === 0.25 && yDose.site === null && dayKey(new Date(yDose.timestamp)) === addDays(today, -1) && o.say === 'Logged 0.25 mg of Semaglutide injection yesterday.', `${o.say} | ${JSON.stringify(yDose)}`);
  echoSafe('glp1 dose yesterday', o.say);
  await o.chip.undo();
  o = await run(act('log_glp1_dose', { amount: 0.25, unit: 'mg', day: 'tomorrow' }));
  ok('glp1 dose for a future day is refused', !o.ok && o.say === 'I can only log that for today or earlier.' && db.doses.length === 0, o.say);
  ok('glp1 settings still untouched', db.glp1.doseMg === 1 && db.glp1.startDay === null);
  o = await run(act('log_side_effect', { name: 'moderately nauseous', option: 'moderate' }));
  ok('side effect', o.ok && db.effects[today].nausea === 2 && o.say === 'Noted moderate nausea.', o.say);
  ok('side effect undo that acted reports it', (await o.chip.undo()) !== false);
  ok('side effect undo', !db.effects[today].nausea);
  o = await run(act('log_side_effect', { name: 'nauseous', option: 'mild' }));
  db.effects[today].nausea = 3; // changed on the GLP-1 screen since
  const seUndo = await o.chip.undo();
  ok('joins-4: a side-effect undo after a change resolves false and keeps the change', seUndo === false && db.effects[today].nausea === 3, String(seUndo));
  delete db.effects[today].nausea;
  o = await run(act('log_side_effect', { name: 'headache' }));
  ok('severity asked', !o.ok && o.say === 'How bad is it: mild, moderate or severe?', o.say);
  o = await run(act('log_side_effect', { name: 'stomach pain', option: 'severe' }));
  ok('unknown symptom -> symptom tracker', o.ok && db.trackers.some((t) => t.tracker === 'symptom' && t.text === 'stomach pain, severe'), o.say);
  o = await run(act('log_side_effect', { name: 'vomiting', option: 'severe' }));
  ok('severe banner', o.ok && /pancreatitis/.test(o.say), o.say);
  echoSafe('severe say', o.say);

  // Indian food uses the real local recipe parser, without a model or a real log.
  const mockFood = V['./aiFeatures'].describeMeal;
  V['./aiFeatures'].describeMeal = real('aiFeatures.ts').describeMeal;
  const localFood = await run(act('log_food', { text: 'two rotli and a katori of bhindi', meal: 'lunch' }));
  V['./aiFeatures'].describeMeal = mockFood;
  const indianItems = localFood.pending?.analysis?.items;
  ok('voice recipe card preserves serving sizes', indianItems?.length === 2 && indianItems[0].estimated_grams === 51.6 &&
    indianItems[1].indian?.level === 'normal' && indianItems[1].estimated_grams === 135);
  const priorCount = db.meals.length;
  const accepted = await A.confirmPending(localFood.pending, env);
  ok('voice save includes recipe and micros', db.meals.length === priorCount + 1 &&
    db.meals.at(-1).items[1].indian.id === 'bhinda-nu-shaak' && db.meals.at(-1).items[1].micros.fiber_g > 0);
  await accepted.chip.undo();
  ok('voice recipe Undo', db.meals.length === priorCount);
  const punjabi = await run(act('log_saved', { name: 'rajmah', meal: 'lunch' }));
  ok('spoken alias opens a Punjabi card', punjabi.pending?.analysis.items[0].indian?.id === 'rajma');
  // --- food card
  o = await run(act('log_food', { text: 'two eggs and toast', meal: 'breakfast' }));
  ok('food card', o.ok && o.pending && o.pending.kind === 'food' && o.say === 'Two eggs and toast: about 223 calories and 17 grams of protein.', o.say);
  echoSafe('food read-back', o.say);
  let card = o.pending;
  ok('question', A.pendingQuestion(card) === 'Should I add this to breakfast?');
  const fixed = await A.fixPendingFood(card, 'make it three eggs');
  ok('fix', fixed.ok && fixed.pending.previous.length === 1 && fixed.pending.id !== card.id && fixed.say.startsWith('Three eggs and toast'), fixed.say);
  echoSafe('fix say', fixed.say);
  card = fixed.pending;
  const saved = await A.confirmPending(card, env);
  const meal = db.meals.find((m) => m.title === 'Three eggs and toast');
  ok('save like review', saved.ok && saved.clearPending && saved.changed && meal && meal.source === 'ai' && meal.confidence === 0.8 && meal.category === 'breakfast' && meal.photoUri === null, JSON.stringify(meal));
  await saved.chip.undo();
  ok('save undo', !db.meals.some((m) => m.title === 'Three eggs and toast'));
  o = await run(act('log_food', { text: 'a block of butter' }));
  let q = A.pendingQuestion(o.pending);
  ok('error read first', q.startsWith('Butter: 9.5 calories per gram is denser than pure fat.'), q);
  const first = await A.confirmPending(o.pending, env);
  ok('first yes re-asks', first.ok && first.pending && first.pending.errorsAcknowledged && first.pending.id === o.pending.id && !db.meals.some((m) => m.title === 'Butter block'), JSON.stringify(first));
  ok('second question', A.pendingQuestion(first.pending).startsWith('Should I still add this to'), A.pendingQuestion(first.pending));
  const second = await A.confirmPending(first.pending, env);
  ok('second yes saves', second.ok && db.meals.some((m) => m.title === 'Butter block'));
  o = await run(act('log_food', { text: 'air' }));
  ok('empty describe', !o.ok && !o.pending, o.say);
  echoSafe('empty describe', o.say);
  // A food card keeps its AI assumption notes whole, even with "sure", "or not" or "definitely" in them; only a
  // question or an explicit request for an answer leaves the card (the review screen still gets all of it).
  o = await run(act('log_food', { text: 'a latte and fries' }));
  const latteNotes = (o.pending && o.pending.notes) || '';
  for (const keep of ['Assumed whole milk, not sure of the size.', 'Unclear whether or not it was fried.', 'Looks like 2 tbsp of oil, definitely more than 1.', 'Correct me if it was large.']) {
    ok(`card note kept: "${keep}"`, latteNotes.includes(keep), latteNotes);
  }
  ok('card note dropped: "Let me know if it was skim." and the question', !latteNotes.includes('Let me know') && !latteNotes.includes('?'), latteNotes);
  const latteReview = A.openFullCard(o.pending);
  ok('the review screen gets the whole AI note', (real('pending.ts').getPendingScan().notes || '').includes('Let me know if it was skim.') && latteReview.handOff === true, real('pending.ts').getPendingScan().notes);
  o = await run(act('log_food', { text: 'fail please' }));
  ok('ai error mapped', !o.ok && o.say === 'That took too long.', o.say);
  o = await run(act('log_food', { text: 'eggs', day: 'in 40 days' }));
  ok('bad day asks', !o.ok && o.say === 'Which day was that?', o.say);
  const full = A.openFullCard((await run(act('log_food', { text: 'eggs', day: 'yesterday', meal: 'lunch' }))).pending);
  const ps = real('pending.ts').getPendingScan();
  ok('full card hand-off', full.navigate === '/review' && full.handOff && full.clearPending && ps.day === addDays(today, -1) && ps.category === 'lunch' && ps.source === 'ai' && ps.notes === 'Assumed whole-wheat.', JSON.stringify(ps));

  // --- saved meals, recipes, menu items
  db.saved.push({ id: 5, name: 'Protein Oats', items: [{ name: 'Oats', estimated_grams: 80, calories: 300, protein_g: 10, carbs_g: 54, fat_g: 6 }], defaultCategory: 'breakfast', createdAt: 1 });
  db.recipes.push({ id: 3, name: 'Chili', servings: 4, items: [{ name: 'Chili pot', estimated_grams: 2000, calories: 2000, protein_g: 150, carbs_g: 150, fat_g: 80 }], createdAt: 1 });
  o = await run(act('log_saved', { name: 'protein oats', meal: 'breakfast', amount: 2 }));
  ok('saved x2', o.ok && o.say === 'Logged 2 servings of Protein Oats to breakfast, 600 calories.' && db.meals.some((m) => m.title === 'Protein Oats' && m.items[0].name === '2 × Oats'), o.say);
  o = await run(act('log_saved', { targetId: 'recipe-3', meal: 'dinner', amount: 1.5 }));
  ok('recipe', o.ok && db.meals.some((m) => m.title === 'Chili (1.5 servings)' && Math.round(m.totals.calories) === 750), o.say);
  o = await run(act('log_saved', { name: "mcdonald's big mac", meal: 'lunch' }));
  ok('menu item card', o.ok && o.pending && o.pending.source === 'manual' && /Big Mac/.test(o.pending.analysis.dish_name), JSON.stringify(o).slice(0, 300));
  const mc = await A.confirmPending(o.pending, env);
  const bm = db.meals.find((m) => m.title === 'Big Mac');
  ok('menu item saved manual, no confidence', mc.ok && bm && bm.source === 'manual' && bm.confidence === null, JSON.stringify(bm));
  o = await run(act('log_saved', { name: 'fries medium' }));
  ok('ambiguous fries asks', !o.ok && /Which one did you mean/.test(o.say), o.say);
  echoSafe('ambiguous fries', o.say);
  const fixMenu = await A.fixPendingFood({ ...mc, kind: 'food', source: 'manual', analysis: { dish_name: 'x', confidence: 1, items: [] } }, 'two');
  ok('menu fix refused', !fixMenu.ok, fixMenu.say);

  // --- copy, plan, shopping, planned
  const yday = addDays(today, -1);
  await fakes['./db'].addMeal({ category: 'breakfast', title: 'Toast', items: [{ name: 'Toast', estimated_grams: 30, calories: 80, protein_g: 3, carbs_g: 14, fat_g: 1 }], source: 'manual', timestamp: new Date(`${yday}T08:00:00`).getTime() });
  await fakes['./db'].addMeal({ category: 'supplements', title: 'Vitamin D', items: [{ name: 'Vitamin D', estimated_grams: 1, calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 }], source: 'supplement', timestamp: new Date(`${yday}T08:00:00`).getTime() });
  o = await run(act('copy_meals', { fromDay: 'yesterday' }));
  ok('copy skips supplements', o.ok && o.say === 'Copied 1 meal from yesterday, 80 calories.' && !db.meals.some((m) => m.day === today && m.title === 'Vitamin D'), o.say);
  await o.chip.undo();
  ok('copy undo', !db.meals.some((m) => m.day === today && m.title === 'Toast'));
  o = await run(act('plan_meal', { name: 'protein oats', day: 'tomorrow' }));
  ok('plan asks meal', !o.ok && /Which meal/.test(o.say), o.say);
  o = await run(act('plan_meal', { name: 'protein oats', day: 'tomorrow', meal: 'breakfast' }));
  ok('plan', o.ok && db.plan.length === 1 && o.say === 'Planned Protein Oats for breakfast tomorrow.', o.say);
  await o.chip.undo();
  ok('plan undo', db.plan.length === 0);
  await fakes['./planner'].addPlanEntry(today, 'lunch', 'Chicken bowl', [{ name: 'Chicken', estimated_grams: 200, calories: 400, protein_g: 50, carbs_g: 0, fat_g: 10 }]);
  o = await run(act('log_planned', { meal: 'lunch' }));
  ok('log planned', o.ok && db.plan[0].loggedId !== null, o.say);
  await o.chip.undo();
  ok('log planned undo reopens', db.plan[0].loggedId === null && !db.meals.some((m) => m.title === 'Chicken bowl'));
  o = await run(act('add_shopping', { text: '2 kg chicken, a dozen eggs and milk' }));
  ok('shopping', o.ok && db.shopping.length === 3 && o.say === 'Added chicken, eggs and milk to the shopping list.', o.say);
  await o.chip.undo();
  ok('shopping undo', db.shopping.length === 0);

  // --- delete
  const toastId = db.meals.find((m) => m.day === yday && m.title === 'Toast').id;
  o = await run(act('delete_meal', { day: 'yesterday' }));
  ok('delete asks', o.ok && o.pending && o.pending.kind === 'confirm' && o.pending.question === 'Delete Toast, 80 calories, from yesterday?', JSON.stringify(o.pending && o.pending.question));
  const del = await A.confirmPending(o.pending, env);
  ok('delete runs', del.ok && !db.meals.some((m) => m.day === yday && m.title === 'Toast'), del.say);
  const delUndo = await del.chip.undo();
  // Batch 1 (decision 7): restoreMeal puts the same row back with its id, so the log chip's Undo still finds it.
  ok('delete undo re-adds with the same id', delUndo === true && db.meals.some((m) => m.id === toastId && m.day === yday && m.title === 'Toast'), `${delUndo} ${JSON.stringify(db.meals.filter((m) => m.title === 'Toast').map((m) => m.id))} want ${toastId}`);

  // --- reminders
  o = await run(act('set_reminder', { name: 'water reminder', time: '20:00' }));
  const water = db.prefs.list.find((r) => r.id === 'water');
  ok('water reminder on', o.ok && water.enabled && water.minutes === 1200 && o.say === 'Water reminder on at 8 pm every day.', o.say);
  // joins-4: the Undo leaves a later edit on the Reminders screen alone and says so (resolves false).
  db.prefs.list.find((r) => r.id === 'water').minutes = 1230;
  const wrUndo = await o.chip.undo();
  const water2 = db.prefs.list.find((r) => r.id === 'water');
  ok('joins-4: a reminder undo after a hand edit resolves false and keeps the edit', wrUndo === false && water2.minutes === 1230 && water2.enabled, `${wrUndo} ${JSON.stringify(water2)}`);
  o = await run(act('set_reminder', { name: 'custom', text: 'Take creatine', time: '21:00' }));
  ok('custom reminder', o.ok && db.prefs.list.some((r) => r.custom && r.label === 'Take creatine' && r.minutes === 1260), o.say);
  const lunch = await run(act('set_reminder', { name: 'lunch', on: true }));
  const cUndo = await o.chip.undo();
  ok('custom undo removes only it', cUndo !== false && !db.prefs.list.some((r) => r.custom) && db.prefs.list.find((r) => r.id === 'lunch').enabled, JSON.stringify(db.prefs.list.map((r) => [r.id, r.enabled])));
  ok('a reminder undo with nothing changed since puts it back', (await lunch.chip.undo()) !== false && !db.prefs.list.find((r) => r.id === 'lunch').enabled);
  db.permission = false;
  o = await run(act('set_reminder', { name: 'dinner', on: true }));
  ok('permission refused saves nothing', !o.ok && !db.prefs.list.find((r) => r.id === 'dinner').enabled, o.say);
  db.permission = true;
  void lunch;

  // --- settings, screens, days
  o = await run(act('set_units', { option: 'lb' }));
  ok('units', o.ok && env.unit === 'lb');
  await o.chip.undo();
  ok('units undo', env.unit === 'kg');
  o = await run(act('set_appearance', { option: 'dark' }));
  ok('appearance', o.ok && db.appearance === 'dark' && db.kv['macrosnap.appearance'] === 'dark');
  await o.chip.undo();
  ok('appearance undo', db.appearance === 'system' && db.kv['macrosnap.appearance'] === 'system');
  o = await run(act('show_day', { day: 'yesterday' }));
  ok('show day', o.ok && viewed === yday && o.navigate === '/', o.say);
  await o.chip.undo();
  ok('show day undo', viewed === today);
  o = await run(act('open_screen', { screen: 'exercise', name: 'bench' }));
  ok('open exercise by name', o.ok && o.navigate === '/log-exercise?id=17', JSON.stringify(o));
  o = await run(act('open_screen', { screen: 'tracker', targetId: 'tracker-custom_x' }));
  ok('open custom tracker', o.ok && o.navigate === '/tracker?id=custom_x');
  o = await run(act('open_screen', { screen: 'planner' }));
  ok('open planner', o.ok && o.navigate === '/planner' && o.chip.openHref === '/planner');
  o = await run(act('scan_food'));
  ok('scan hand-off', o.ok && o.handOff && o.navigate === '/scan');
  o = await run(act('confirm'));
  ok('controller type refused', !o.ok);
  o = await run(act('log_set', { text: '80 for 8' }));
  ok('gym forwarded', o.ok && o.say === 'gym log_set');
  o = await run(act('ask_coach', { text: 'how is my protein' }));
  ok('coach reply', o.ok && o.say === 'Your protein is on track.');

  // --- joins-2: the turn's AbortSignal (ActionEnv.signal) reaches every AI call an action makes
  ok('joins-2: without a signal none is passed on', seen.describe[0] === undefined && seen.fix[0] === undefined && seen.coach[0] === undefined);
  const ac = new AbortController();
  const envS = { ...env, signal: ac.signal };
  o = await A.executeAction(act('log_food', { text: 'two eggs and toast' }), envS, null);
  ok('joins-2: log_food passes it to describeMeal', o.ok && seen.describe[seen.describe.length - 1] === ac.signal);
  const fx1 = await A.fixPendingFood(o.pending, 'make it three eggs', ac.signal);
  ok('joins-2: fixPendingFood passes the signal to fixAnalysis', fx1.ok && seen.fix[seen.fix.length - 1] === ac.signal);
  const fx2 = await A.fixPendingFood(o.pending, 'make it three eggs', envS);
  ok('joins-2: fixPendingFood also takes the env that carries it', fx2.ok && seen.fix[seen.fix.length - 1] === ac.signal);
  o = await A.executeAction(act('ask_coach', { text: 'how is my protein' }), envS, null);
  ok('joins-2: ask_coach passes it to askCoach', o.ok && seen.coach[seen.coach.length - 1] === ac.signal);

  // --- show_day said on the Gym tab stays there (the Gym tab shows the same day)
  env.pathname = '/workouts';
  o = await run(act('show_day', { day: 'yesterday' }));
  ok('show day on the Gym tab', o.ok && viewed === yday && !o.navigate && o.chip.openHref === '/workouts', JSON.stringify(o));
  await o.chip.undo();
  env.pathname = '/';
  ok('show day undo on the Gym tab', viewed === today);

  // --- supplements
  db.supps.push({ id: 2, name: 'Magnesium', serving: '1 capsule', item: { name: 'Magnesium', estimated_grams: 1, calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0, supplement: {}, micros: { magnesium_mg: 400 } }, daily: false });
  o = await run(act('log_supplement', { name: 'magnesium' }));
  ok('supplement + new UL warning', o.ok && /upper limit for Magnesium/.test(o.say), o.say);
  echoSafe('supplement warning', o.say);

  // ================================================================ batch 1, wave 2: the health deletes (BATCH1.md 4.5-4.7, 4.10)
  const AT = require(path.join(LIB, 'assistantActions.ts')).ACTION_TEXT;
  /** A local time on a day key. */
  const at = (day, hh, mm, ss = 0) => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d, hh, mm, ss).getTime(); };
  /** One planner turn's env: the same Set reaches every action of the turn. */
  const turnEnv = () => ({ ...env, createdThisTurn: new Set() });
  const runIn = (e, a) => A.executeAction(a, e, null);
  /** A delete question: asked through the controller unchanged (an echo-unsafe one would become "Should I carry on with that?"). */
  const question = (n, o) => {
    const q = o && o.pending && o.pending.kind === 'confirm' ? o.pending.question : '';
    ok(`${n}: a delete question waits, nothing said or changed yet`, !!q && !o.say && !o.changed && !o.chip, JSON.stringify(o));
    ok(`${n}: the question is asked as written`, !!q && A.pendingQuestion(o.pending) === q, q);
    echoSafe(n, q);
    echoSafe(`${n} spoken`, q && L.forSpeech(q));
    return q;
  };
  /** A run() outcome: always clears the question; a write says changed. */
  const outcome = (n, r, wrote) => {
    ok(`${n}: clears the question`, r.clearPending === true, JSON.stringify(r));
    ok(`${n}: changed only when it wrote`, wrote ? r.changed === true : !r.changed, JSON.stringify(r));
    ok(`${n}: the read-back asks nothing`, !/\?/.test(r.say), r.say);
    echoSafe(n, r.say);
  };
  const TRACKER_COLS = ['id', 'tracker', 'day', 'value', 'value2', 'text', 'timestamp', 'source'];
  const sameCols = (x, y, cols) => !!x && !!y && cols.every((k) => JSON.stringify(x[k] ?? null) === JSON.stringify(y[k] ?? null));
  const pushT = (row) => { const t = { id: id(), value: null, value2: null, text: null, source: null, ...row }; db.trackers.push(t); return { ...t }; };
  const yday2 = addDays(today, -2);
  db.heightUnit = 'cm';

  // --- delete_reading (4.5)
  db.trackers = [];
  const g1 = pushT({ tracker: 'glucose', day: today, value: 6.2, timestamp: at(today, 8, 5) });
  const gHc = pushT({ tracker: 'glucose', day: today, value: 9.9, timestamp: at(today, 9, 30), source: 'hc' });
  o = await run(act('delete_reading', { targetId: 'tracker-glucose' }));
  let q2 = question('reading glucose', o);
  ok('reading: the newest own blood sugar, a newer Health Connect row skipped', q2 === 'Delete the blood sugar reading, 6.2 millimoles per litre, from today at 8:05 am?', q2);
  let r = await A.confirmPending(o.pending, env);
  outcome('reading yes', r, true);
  ok('reading: yes deletes only it', r.ok && !db.trackers.some((t) => t.id === g1.id) && db.trackers.some((t) => t.id === gHc.id), JSON.stringify(db.trackers));
  ok('reading: read-back', r.say === 'Deleted the blood sugar reading from today at 8:05 am.', r.say);
  ok('reading: chip', r.chip && r.chip.kind === 'health' && r.chip.title === 'Deleted blood sugar reading' && r.chip.detail === '6.2 mmol/L (112 mg/dL) · today at 8:05 am', JSON.stringify(r.chip));
  ok('reading: Undo puts back the same id with every column', (await r.chip.undo()) === true && sameCols(db.trackers.find((t) => t.id === g1.id), g1, TRACKER_COLS), JSON.stringify(db.trackers.find((t) => t.id === g1.id)));
  ok('reading: Undo again -> false, one copy', (await r.chip.undo()) === false && db.trackers.filter((t) => t.id === g1.id).length === 1);

  db.trackers = [];
  pushT({ tracker: 'glucose', day: today, value: 7.1, timestamp: at(today, 7, 0), source: 'hc' });
  o = await run(act('delete_reading', { targetId: 'tracker-glucose' }));
  ok('reading: only Health Connect rows -> readingHc, nothing asked or deleted', !o.ok && !o.pending && o.say === AT.readingHc && db.trackers.length === 1, JSON.stringify(o));
  echoSafe('readingHc', o.say);

  // SAME-TURN: "delete that blood sugar reading, it's actually 6.2" = [log_glucose 6.2, delete_reading] with one Set.
  db.trackers = [];
  const gOld = pushT({ tracker: 'glucose', day: yday, value: 5.4, timestamp: at(yday, 20, 0) });
  let tEnv = turnEnv();
  o = await runIn(tEnv, act('log_glucose', { amount: 6.2 }));
  const gNew = db.trackers.find((t) => t.value === 6.2);
  ok('same turn: log_glucose keys its row', o.ok && gNew && tEnv.createdThisTurn.has(`tracker:${gNew.id}`), JSON.stringify([...tEnv.createdThisTurn]));
  o = await runIn(tEnv, act('delete_reading', { targetId: 'tracker-glucose' }));
  q2 = question('same-turn reading', o);
  ok('same turn: the delete asks about the earlier reading, never the 6.2 just logged', q2 === 'Delete the blood sugar reading, 5.4 millimoles per litre, from yesterday at 8 pm?', q2);
  r = await A.confirmPending(o.pending, tEnv);
  ok('same turn: yes deletes the earlier reading only', r.ok && !db.trackers.some((t) => t.id === gOld.id) && db.trackers.some((t) => t.id === gNew.id));
  o = await runIn(turnEnv(), act('delete_reading', { targetId: 'tracker-glucose' }));
  ok('next turn: the reading logged in the last turn can be deleted', o.pending && /6\.2 millimoles/.test(o.pending.question), o.pending && o.pending.question);

  // A time picks the nearest; two equally near with different clocks ask which; same minute -> the newer.
  db.trackers = [];
  pushT({ tracker: 'glucose', day: today, value: 5, timestamp: at(today, 7, 0) });
  pushT({ tracker: 'glucose', day: today, value: 8, timestamp: at(today, 12, 30) });
  o = await run(act('delete_reading', { targetId: 'tracker-glucose', time: '12:00' }));
  ok('reading: a time picks the nearest', o.pending && o.pending.question === 'Delete the blood sugar reading, 8.0 millimoles per litre, from today at 12:30 pm?', o.pending && o.pending.question);
  o = await run(act('delete_reading', { targetId: 'tracker-glucose', time: '09:45' }));
  ok('reading: nothing within 90 minutes', !o.ok && !o.pending && o.say === "I can't find a blood sugar reading near 9:45 am.", o.say);
  echoSafe('reading near', o.say);
  db.trackers = [];
  pushT({ tracker: 'glucose', day: today, value: 5, timestamp: at(today, 9, 0) });
  pushT({ tracker: 'glucose', day: today, value: 8, timestamp: at(today, 10, 30) });
  o = await run(act('delete_reading', { targetId: 'tracker-glucose', time: '09:45' }));
  ok('reading: a tie asks which, by clock', !o.ok && !o.pending && o.say === 'Which reading: 10:30 am or 9 am?', o.say);
  echoSafe('reading tie', o.say);
  db.trackers = [];
  const sm1 = pushT({ tracker: 'glucose', day: today, value: 6, timestamp: at(today, 9, 2, 10) });
  const sm2 = pushT({ tracker: 'glucose', day: today, value: 6.5, timestamp: at(today, 9, 2, 40) });
  o = await run(act('delete_reading', { targetId: 'tracker-glucose', time: '09:00' }));
  ok('reading: two in the same minute -> the newer is asked about, no tie question', o.ok && o.pending && o.pending.question === 'Delete the blood sugar reading, 6.5 millimoles per litre, from today at 9:02 am?', JSON.stringify(o));
  r = await A.confirmPending(o.pending, env);
  ok('reading: and yes deletes the newer one', !db.trackers.some((t) => t.id === sm2.id) && db.trackers.some((t) => t.id === sm1.id));
  o = await run(act('delete_reading', { name: 'blood sugar' }));
  ok('reading: "blood sugar" by name is the glucose tracker', o.pending && /^Delete the blood sugar reading, 6\.0 millimoles/.test(o.pending.question), o.pending && o.pending.question);
  o = await run(act('delete_reading', { targetId: 'tracker-glucose', day: 'in a while' }));
  ok('reading: a day that cannot be read asks', !o.ok && o.say === AT.whichDay, o.say);

  // run() re-reads the row: changed since -> left; gone -> said.
  o = await run(act('delete_reading', { targetId: 'tracker-glucose' }));
  db.trackers.find((t) => t.id === sm1.id).value = 6.1;
  r = await A.confirmPending(o.pending, env);
  outcome('reading changed', r, false);
  ok('reading: a field changed since -> readingChanged, kept', !r.ok && r.say === AT.readingChanged && db.trackers.some((t) => t.id === sm1.id), r.say);
  o = await run(act('delete_reading', { targetId: 'tracker-glucose' }));
  db.trackers = db.trackers.filter((t) => t.id !== sm1.id);
  r = await A.confirmPending(o.pending, env);
  outcome('reading gone', r, false);
  ok('reading: deleted since -> readingGone', !r.ok && r.say === AT.readingGone, r.say);

  // Insulin and custom trackers never read their value out (criterion A).
  db.trackers = [];
  const ins = pushT({ tracker: 'insulin', day: today, value: 12, text: 'rapid', timestamp: at(today, 22, 0) });
  o = await run(act('delete_reading', { name: 'my insulin' }));
  q2 = question('insulin', o);
  ok('insulin: the question carries no amount', q2 === 'Delete the rapid-acting insulin entry from today at 10 pm?' && !/12|unit/.test(q2), q2);
  r = await A.confirmPending(o.pending, env);
  outcome('insulin yes', r, true);
  ok('insulin: read-back and chip carry no amount', r.say === 'Deleted the rapid-acting insulin entry from today at 10 pm.' && r.chip.title === 'Deleted rapid-acting insulin entry' && r.chip.detail === 'today at 10 pm' && !db.trackers.some((t) => t.id === ins.id), JSON.stringify(r));
  db.custom.push({ id: 'custom_lantus', label: 'Lantus', unit: 'u', group: 'custom', kind: 'number' });
  const lan = pushT({ tracker: 'custom_lantus', day: today, value: 12, timestamp: at(today, 21, 0) });
  o = await run(act('delete_reading', { targetId: 'tracker-custom_lantus' }));
  q2 = question('custom Lantus', o);
  ok('custom: the question carries no value', q2 === 'Delete the Lantus entry from today at 9 pm?' && !/12|\bu\b/.test(q2), q2);
  r = await A.confirmPending(o.pending, env);
  ok('custom: read-back and chip detail carry no value', r.ok && r.say === 'Deleted the Lantus entry from today at 9 pm.' && r.chip.title === 'Deleted Lantus entry' && r.chip.detail === 'today at 9 pm' && r.chip.kind === 'health', JSON.stringify(r));
  db.custom = db.custom.filter((d) => d.id !== 'custom_lantus');
  ok('custom: a tracker deleted before the Undo -> false, the row stays gone', (await r.chip.undo()) === false && !db.trackers.some((t) => t.id === lan.id));

  // Own rows are read directly: 500 newer Health Connect rows never hide an own reading from 2 days ago.
  db.trackers = [];
  const ownOld = pushT({ tracker: 'glucose', day: yday2, value: 5.5, timestamp: at(yday2, 8, 0) });
  for (let i = 0; i < 500; i++) {
    const d = i % 2 ? yday : today;
    db.trackers.push({ id: id(), tracker: 'glucose', day: d, value: 6 + (i % 10) / 10, value2: null, text: null, timestamp: at(d, 0, 0) + i * 60_000, source: 'hc' });
  }
  const readsBefore = db.ownReads ?? 0;
  o = await run(act('delete_reading', { targetId: 'tracker-glucose' }));
  ok('reading: 500 newer Health Connect rows never hide an own reading', o.pending && o.pending.question === `Delete the blood sugar reading, 5.5 millimoles per litre, from ${L.dayWord(yday2)} at 8 am?` && (db.ownReads ?? 0) > readsBefore, o.pending && o.pending.question);
  r = await A.confirmPending(o.pending, env);
  ok('reading: and yes deletes the own one, never an imported one', !db.trackers.some((t) => t.id === ownOld.id) && db.trackers.length === 500);
  o = await run(act('delete_reading', { targetId: 'tracker-glucose', day: 'yesterday' }));
  ok('reading: readingHc only with imported rows and no own row', !o.ok && o.say === AT.readingHc, o.say);
  o = await run(act('delete_reading', { targetId: 'tracker-blood_pressure' }));
  ok('reading: nothing at all -> "to delete"', !o.ok && o.say === "I can't find a blood pressure reading to delete.", o.say);
  o = await run(act('delete_reading', { targetId: 'tracker-a1c', day: 'yesterday' }));
  ok('reading: nothing that day, with "an"', !o.ok && o.say === "I can't find an A1C reading yesterday.", o.say);
  echoSafe('reading none', o.say);

  // A value tracker reads its value; steps and sleep say Health Connect may fill the day in again.
  db.trackers = [];
  pushT({ tracker: 'blood_pressure', day: today, value: 120, value2: 80, timestamp: at(today, 7, 30) });
  o = await run(act('delete_reading', { name: 'blood pressure' }));
  ok('reading: blood pressure reads its value', o.pending && o.pending.question === 'Delete the blood pressure reading, 120 over 80, from today at 7:30 am?', o.pending && o.pending.question);
  pushT({ tracker: 'steps', day: yday, value: 9000, timestamp: at(yday, 21, 0) });
  pushT({ tracker: 'steps', day: yday, value: 8500, timestamp: at(yday, 23, 0), source: 'hc' });
  o = await run(act('delete_reading', { targetId: 'tracker-steps' }));
  ok('reading: steps by day only', o.pending && o.pending.question === 'Delete the steps reading, 9,000 steps, from yesterday?', o.pending && o.pending.question);
  r = await A.confirmPending(o.pending, env);
  ok('reading: steps read-back adds the Health Connect note', r.say === `Deleted the steps reading from yesterday. ${AT.hcRefill}` && r.chip.detail === '9000 steps · yesterday', JSON.stringify(r));

  // --- delete_reading, notes: picked by the person's word, never by stored text
  db.trackers = [];
  const met = pushT({ tracker: 'medication', day: today, text: 'Metformin 500 mg', timestamp: at(today, 8, 5, 10) });
  const cre = pushT({ tracker: 'medication', day: today, text: 'Creatine 5 g', timestamp: at(today, 8, 5, 40) });
  o = await run(act('delete_reading', { targetId: 'tracker-medication', name: 'metformin' }));
  q2 = question('medication note', o);
  ok('note: named by their word, never the note text', q2 === 'Delete the medication note for metformin from today at 8:05 am?' && !/Creatine|500/.test(q2), q2);
  r = await A.confirmPending(o.pending, env);
  outcome('note yes', r, true);
  ok('note: yes deletes the metformin row only', !db.trackers.some((t) => t.id === met.id) && db.trackers.some((t) => t.id === cre.id), JSON.stringify(db.trackers));
  ok('note: read-back and chip carry no note text', r.say === 'Deleted the medication note for metformin from today at 8:05 am.' && r.chip.title === 'Deleted medication note' && r.chip.detail === 'today at 8:05 am', JSON.stringify(r));
  ok('note: Undo puts it back', (await r.chip.undo()) === true && sameCols(db.trackers.find((t) => t.id === met.id), met, TRACKER_COLS));
  o = await run(act('delete_reading', { targetId: 'tracker-medication' }));
  ok('note: no name -> whichMedication, nothing deleted', !o.ok && !o.pending && o.say === AT.whichMedication && db.trackers.length === 2, JSON.stringify(o));
  o = await run(act('delete_reading', { targetId: 'tracker-medication', time: '08:00' }));
  ok('note: no name with a time -> whichMedication too (before the same-clock rule)', !o.ok && !o.pending && o.say === AT.whichMedication, JSON.stringify(o));
  o = await run(act('delete_reading', { name: 'meds' }));
  ok('note: "meds" by name is the medication tracker', !o.ok && o.say === AT.whichMedication, o.say);
  o = await run(act('delete_reading', { targetId: 'tracker-medication', name: 'supplement note' }));
  ok('note: the tracker\'s own words are not a name for what was taken', !o.ok && o.say === AT.whichMedication, o.say);
  o = await run(act('delete_reading', { targetId: 'tracker-medication', name: 'ibuprofen' }));
  ok('note: a word with no note -> the "for" refusal', !o.ok && !o.pending && o.say === "I can't find a medication note for ibuprofen.", o.say);
  echoSafe('note for', o.say);
  o = await run(act('delete_reading', { targetId: 'tracker-medication', name: 'ibuprofen', day: 'yesterday' }));
  ok('note: the refusal names the day they said', o.say === "I can't find a medication note for ibuprofen yesterday.", o.say);
  const head = pushT({ tracker: 'symptom', day: today, text: 'headache, bad', timestamp: at(today, 7, 0) });
  const naus = pushT({ tracker: 'symptom', day: today, text: 'nausea, mild', timestamp: at(today, 9, 0) });
  o = await run(act('delete_reading', { targetId: 'tracker-symptom', name: 'headache' }));
  ok('symptom: named "headache" -> the headache row', o.pending && o.pending.question === 'Delete the symptom note for headache from today at 7 am?', o.pending && o.pending.question);
  r = await A.confirmPending(o.pending, env);
  ok('symptom: yes deletes the headache row only', !db.trackers.some((t) => t.id === head.id) && db.trackers.some((t) => t.id === naus.id));
  o = await run(act('delete_reading', { targetId: 'tracker-symptom' }));
  ok('symptom: one note that day and no name -> it, still without its text', o.pending && o.pending.question === 'Delete the symptom note from today at 9 am?', o.pending && o.pending.question);

  // --- delete_dose (4.6)
  db.doses = [];
  db.glp1.enabled = false;
  o = await run(act('delete_dose'));
  ok('dose: mode off -> glp1OffDelete with the Open GLP-1 chip', !o.ok && !o.pending && o.say === AT.glp1OffDelete && o.chip && o.chip.title === 'Open GLP-1' && o.chip.openHref === '/glp1', JSON.stringify(o));
  db.glp1.enabled = true;
  o = await run(act('delete_dose'));
  ok('dose: none logged -> noDoses', !o.ok && o.say === AT.noDoses, o.say);
  const dOld = { id: id(), timestamp: at(yday, 9, 2), day: yday, medication: 'semaglutide', doseMg: 2.5, site: 'abdomen_right', note: 'left side' };
  db.doses.push({ ...dOld });
  let dEnv = turnEnv();
  o = await runIn(dEnv, act('log_glp1_dose', { amount: 2.5, unit: 'mg' }));
  const dNew = db.doses.find((d) => d.id !== dOld.id);
  ok('same turn: log_glp1_dose keys its dose', o.ok && dNew && dEnv.createdThisTurn.has(`dose:${dNew.id}`) && dNew.day === today, JSON.stringify(dNew));
  o = await runIn(dEnv, act('delete_dose'));
  q2 = question('dose', o);
  ok('same turn: "delete the second one" is the earlier dose, never the one just logged', q2 === 'Delete the dose of Semaglutide injection from yesterday at 9:02 am?', q2);
  ok('dose: the question has no amount, site or note', !/2\.5|mg|right|left side/.test(q2), q2);
  r = await A.confirmPending(o.pending, dEnv);
  outcome('dose yes', r, true);
  ok('dose: yes deletes the earlier dose only', !db.doses.some((d) => d.id === dOld.id) && db.doses.some((d) => d.id === dNew.id));
  ok('dose: read-back and chip', r.say === 'Deleted the GLP-1 dose from yesterday at 9:02 am.' && r.chip.title === 'Deleted GLP-1 dose' && r.chip.detail === 'Semaglutide injection · yesterday 9:02 am' && r.chip.kind === 'health', JSON.stringify(r));
  ok('dose: Undo puts back the same id, day and note', (await r.chip.undo()) === true && sameCols(db.doses.find((d) => d.id === dOld.id), dOld, ['id', 'timestamp', 'day', 'medication', 'doseMg', 'site', 'note']), JSON.stringify(db.doses));
  ok('dose: Undo again -> false', (await r.chip.undo()) === false && db.doses.filter((d) => d.id === dOld.id).length === 1);
  ok('dose: GLP-1 settings untouched', db.glp1.doseMg === 1 && db.glp1.startDay === null);
  o = await run(act('delete_dose'));
  ok('dose: next turn, the newest dose', o.pending && o.pending.question === `Delete the dose of Semaglutide injection from today at ${L.sayClock(new Date(dNew.timestamp).getHours() * 60 + new Date(dNew.timestamp).getMinutes())}?`, o.pending && o.pending.question);
  db.glp1.enabled = false;
  r = await A.confirmPending(o.pending, env);
  outcome('dose mode off at the yes', r, false);
  ok('dose: GLP-1 mode switched off before the yes -> refused, kept', !r.ok && r.say === AT.glp1OffDelete && db.doses.some((d) => d.id === dNew.id), r.say);
  db.glp1.enabled = true;
  o = await run(act('delete_dose', { day: 'yesterday' }));
  db.doses.find((d) => d.id === dOld.id).doseMg = 5;
  r = await A.confirmPending(o.pending, env);
  ok('dose: changed since -> doseChanged, kept', !r.ok && r.clearPending && r.say === AT.doseChanged && db.doses.some((d) => d.id === dOld.id), r.say);
  o = await run(act('delete_dose', { day: 'yesterday' }));
  db.doses = db.doses.filter((d) => d.id !== dOld.id);
  r = await A.confirmPending(o.pending, env);
  ok('dose: deleted since -> doseGone', !r.ok && r.clearPending && r.say === AT.doseGone, r.say);
  db.doses = [];
  const dA = { id: id(), timestamp: at(today, 9, 2, 10), day: today, medication: 'tirzepatide', doseMg: 5, site: null, note: null };
  const dB = { id: id(), timestamp: at(today, 9, 2, 40), day: today, medication: 'tirzepatide', doseMg: 5, site: null, note: null };
  db.doses.push({ ...dA }, { ...dB });
  o = await run(act('delete_dose', { time: '09:00' }));
  ok('dose: logged twice in one minute -> the newer, no "Which dose: 9:02 am or 9:02 am?"', o.ok && o.pending && o.pending.question === 'Delete the dose of Tirzepatide from today at 9:02 am?', JSON.stringify(o));
  r = await A.confirmPending(o.pending, env);
  ok('dose: and yes deletes the newer one', !db.doses.some((d) => d.id === dB.id) && db.doses.some((d) => d.id === dA.id));
  db.doses = [];
  db.doses.push({ id: id(), timestamp: at(today, 8, 30), day: today, medication: 'other_weekly', doseMg: 1, site: null, note: null });
  db.doses.push({ id: id(), timestamp: at(today, 9, 30), day: today, medication: 'other_weekly', doseMg: 1, site: null, note: null });
  o = await run(act('delete_dose', { time: '09:00' }));
  ok('dose: equally near at different clocks asks which', !o.ok && !o.pending && o.say === 'Which dose: 9:30 am or 8:30 am?', o.say);
  echoSafe('dose tie', o.say);
  o = await run(act('delete_dose', { time: '09:30' }));
  ok('dose: an "other" medication is "your medication"', o.pending && o.pending.question === 'Delete the dose of your medication from today at 9:30 am?', o.pending && o.pending.question);
  o = await run(act('delete_dose', { time: '15:00' }));
  ok('dose: none near the time', !o.ok && o.say === "I can't find a GLP-1 dose near 3 pm.", o.say);
  o = await run(act('delete_dose', { day: 'yesterday' }));
  ok('dose: none that day', !o.ok && o.say === "I can't find a GLP-1 dose yesterday.", o.say);
  echoSafe('dose none', o.say);

  // --- delete_fast (4.7)
  db.fasts = [];
  o = await run(act('delete_fast'));
  ok('fast: nothing at all -> noFinishedFast', !o.ok && o.say === AT.noFinishedFast, o.say);
  db.fasts.push({ id: id(), startTs: Date.now() - 3_600_000, endTs: null, targetHours: 14, protocol: '14:10' });
  o = await run(act('delete_fast'));
  ok('fast: only a running fast -> fastRunning', !o.ok && !o.pending && o.say === AT.fastRunning, o.say);
  // SAME-TURN "end my fast and delete it": [end_fast, delete_fast] deletes the fast just ended (no exclusion for fasts).
  const fEnv = turnEnv();
  const runningId = db.fasts[0].id;
  r = await runIn(fEnv, act('end_fast'));
  o = await runIn(fEnv, act('delete_fast'));
  q2 = question('fast just ended', o);
  ok('same turn: end then delete -> the fast just ended', r.ok && /^Delete the fast that began (yesterday )?at \d{1,2}(:\d\d)? (am|pm) and lasted 1 hour\?$/.test(q2), q2);
  r = await A.confirmPending(o.pending, fEnv);
  outcome('fast yes', r, true);
  ok('same turn: yes deletes it', r.ok && !db.fasts.some((f) => f.id === runningId) && /^Deleted the fast that began /.test(r.say) && r.chip.title === 'Deleted fast', JSON.stringify(r));
  db.fasts = [];
  const fy = { id: id(), startTs: at(yday, 20, 0), endTs: at(today, 10, 0), targetHours: 14, protocol: '14:10' };
  db.fasts.push({ ...fy });
  o = await run(act('delete_fast', { day: 'yesterday' }));
  ok('fast: by the day it began', o.pending && o.pending.question === 'Delete the fast that began yesterday at 8 pm and lasted 14 hours?', o.pending && o.pending.question);
  o = await run(act('delete_fast', { day: 'today' }));
  ok('fast: none began that day -> the one that ended on it', o.pending && o.pending.question === 'Delete the fast that began yesterday at 8 pm and lasted 14 hours?', o.pending && o.pending.question);
  o = await run(act('delete_fast', { day: 'day before yesterday' }));
  ok('fast: none that day', !o.ok && o.say === `I can't find a fast that began ${L.onDay(yday2)}.`, o.say);
  echoSafe('fast none', o.say);
  o = await run(act('delete_fast', { day: 'someday' }));
  ok('fast: a day that cannot be read asks which', !o.ok && o.say === AT.whichFastDay, o.say);
  const f8 = { id: id(), startTs: at(yday, 8, 0), endTs: at(yday, 12, 0), targetHours: 13, protocol: '13:11' };
  db.fasts.push({ ...f8 });
  o = await run(act('delete_fast', { day: 'yesterday' }));
  ok('fast: two that day -> which, by start clock', !o.ok && !o.pending && o.say === 'Which fast: the one that began yesterday at 8 pm or the one that began yesterday at 8 am?', o.say);
  echoSafe('fast which', o.say);
  o = await run(act('delete_fast', { day: 'yesterday', time: '08:00' }));
  ok('fast: the answer with a time -> the 8 am fast', o.pending && o.pending.question === 'Delete the fast that began yesterday at 8 am and lasted 4 hours?', o.pending && o.pending.question);
  o = await run(act('delete_fast', { time: '20:00' }));
  ok('fast: a time with no day -> among fasts that began today or yesterday', o.pending && o.pending.question === 'Delete the fast that began yesterday at 8 pm and lasted 14 hours?', o.pending && o.pending.question);
  db.fasts.push({ id: id(), startTs: at(addDays(today, -3), 23, 0), endTs: at(addDays(today, -2), 11, 0), targetHours: 14, protocol: '14:10' });
  o = await run(act('delete_fast', { time: '23:00' }));
  ok('fast: a time with no day never reaches back three days', !o.ok && !o.pending && o.say === "I can't find a fast that began near 11 pm.", JSON.stringify(o));
  o = await run(act('delete_fast', { day: 'yesterday', time: '14:00' }));
  ok('fast: none within 90 minutes', !o.ok && o.say === "I can't find a fast that began near 2 pm yesterday.", o.say);
  echoSafe('fast near', o.say);
  o = await run(act('delete_fast', { day: 'yesterday', time: '08:00' }));
  r = await A.confirmPending(o.pending, env);
  outcome('fast 8 am yes', r, true);
  ok('fast: read-back and chip', r.say === 'Deleted the fast that began yesterday at 8 am.' && r.chip.detail === '4 hours · began yesterday at 8 am' && r.chip.kind === 'health' && !db.fasts.some((f) => f.id === f8.id), JSON.stringify(r));
  ok('fast: Undo restores it finished with the same id', (await r.chip.undo()) === true && sameCols(db.fasts.find((f) => f.id === f8.id), f8, ['id', 'startTs', 'endTs', 'targetHours', 'protocol']) && db.fasts.find((f) => f.id === f8.id).endTs !== null, JSON.stringify(db.fasts));
  ok('fast: Undo again -> false', (await r.chip.undo()) === false && db.fasts.filter((f) => f.id === f8.id).length === 1);
  o = await run(act('delete_fast', { day: 'yesterday', time: '20:00' }));
  db.fasts.find((f) => f.id === fy.id).endTs = null; // reopened by end_fast's Undo meanwhile
  r = await A.confirmPending(o.pending, env);
  outcome('fast reopened', r, false);
  ok('fast: reopened before the yes -> fastRunning, kept', !r.ok && r.say === AT.fastRunning && db.fasts.some((f) => f.id === fy.id), r.say);
  db.fasts.find((f) => f.id === fy.id).endTs = fy.endTs;
  o = await run(act('delete_fast', { day: 'yesterday', time: '20:00' }));
  db.fasts.find((f) => f.id === fy.id).targetHours = 16;
  r = await A.confirmPending(o.pending, env);
  ok('fast: changed since -> fastChanged', !r.ok && r.clearPending && r.say === AT.fastChanged, r.say);
  o = await run(act('delete_fast', { day: 'yesterday', time: '20:00' }));
  db.fasts = db.fasts.filter((f) => f.id !== fy.id);
  r = await A.confirmPending(o.pending, env);
  ok('fast: deleted since -> fastGone', !r.ok && r.clearPending && r.say === AT.fastGone, r.say);

  // --- delete_meal (4.10, decisions 7 and 8)
  const porridgeItems = [{ name: 'Porridge', estimated_grams: 250, calories: 300, protein_g: 10, carbs_g: 50, fat_g: 6 }];
  db.saved.push({ id: 9, name: 'Porridge', items: porridgeItems, defaultCategory: 'breakfast', createdAt: 1 });
  db.meals = [];
  await fakes['./db'].addMeal({ category: 'breakfast', title: 'Porridge', items: porridgeItems, source: 'manual', timestamp: Math.max(at(today, 0, 0), Date.now() - 60_000) });
  let mEnv = turnEnv();
  o = await runIn(mEnv, act('log_saved', { targetId: 'saved-5', meal: 'breakfast' }));
  const oatsId = db.meals.find((m) => m.title === 'Protein Oats').id;
  ok('same turn: log_saved keys its meal', o.ok && mEnv.createdThisTurn.has(`meal:${oatsId}`), JSON.stringify([...mEnv.createdThisTurn]));
  o = await runIn(mEnv, act('delete_meal'));
  ok('same turn: delete_meal with no name asks about the older meal', o.pending && o.pending.question === 'Delete Porridge, 300 calories, from today?', o.pending && o.pending.question);
  o = await runIn(mEnv, act('delete_meal', { name: 'protein oats' }));
  ok('same turn: by name it never matches the meal just logged', !o.ok && !o.pending && o.say === "I can't find protein oats today.", o.say);
  o = await runIn(mEnv, act('delete_meal', { targetId: `meal-${oatsId}` }));
  ok('same turn: a listed id is taken as it is', o.pending && /^Delete Protein Oats/.test(o.pending.question), o.pending && o.pending.question);
  o = await runIn(turnEnv(), act('delete_meal'));
  ok('next turn: the newest meal again', o.pending && /^Delete Protein Oats/.test(o.pending.question), o.pending && o.pending.question);
  o = await runIn(mEnv, act('log_food', { text: 'two eggs and toast', meal: 'breakfast' }));
  r = await A.confirmPending(o.pending, mEnv);
  const eggsId = db.meals.find((m) => m.title === 'Two eggs and toast').id;
  ok('same turn: a food card confirmed with the turn env is keyed', r.ok && mEnv.createdThisTurn.has(`meal:${eggsId}`), JSON.stringify([...mEnv.createdThisTurn]));
  r = await A.confirmPending((await runIn(env, act('log_food', { text: 'two eggs and toast' }))).pending, env);
  ok('a card confirmed with no turn Set still saves', r.ok && r.changed);
  // Exact Undo: "log porridge" chip, delete + yes, Undo (same id), then the log chip's Undo -> porridge is gone.
  db.meals = [];
  const logP = await run(act('log_saved', { targetId: 'saved-9', meal: 'breakfast' }));
  const pid = db.meals.find((m) => m.title === 'Porridge').id;
  const pSnap = copy(db.meals.find((m) => m.id === pid));
  o = await run(act('delete_meal', { name: 'porridge' }));
  r = await A.confirmPending(o.pending, env);
  ok('meal: yes deletes it', r.ok && !db.meals.some((m) => m.id === pid));
  const MEAL_COLS = ['id', 'timestamp', 'day', 'category', 'photoUri', 'title', 'items', 'totals', 'source', 'confidence'];
  ok('meal: Undo puts it back with the same id and every column', (await r.chip.undo()) === true && sameCols(db.meals.find((m) => m.id === pid), pSnap, MEAL_COLS), JSON.stringify(db.meals));
  ok('meal: Undo again -> false, one copy', (await r.chip.undo()) === false && db.meals.filter((m) => m.id === pid).length === 1);
  await logP.chip.undo();
  ok('meal: the log chip Undo after the restore removes the porridge', !db.meals.some((m) => m.title === 'Porridge'), JSON.stringify(db.meals));
  // The same title logged twice: "delete my coffee" means the later one (an exact title scores 1 twice, which
  // bestMatch's `clear` would otherwise take as the earlier entry).
  db.meals = [];
  const coffeeItems = (kcal) => [{ name: 'Coffee', estimated_grams: 250, calories: kcal, protein_g: 1, carbs_g: 1, fat_g: 1 }];
  await fakes['./db'].addMeal({ category: 'breakfast', title: 'Coffee', items: coffeeItems(40), source: 'manual', timestamp: at(today, 8, 0) });
  await fakes['./db'].addMeal({ category: 'snack', title: 'Coffee', items: coffeeItems(90), source: 'manual', timestamp: at(today, 15, 0) });
  o = await run(act('delete_meal', { name: 'coffee' }));
  ok('meal: an exact title logged twice -> the later one', o.pending && o.pending.question === 'Delete Coffee, 90 calories, from today?', o.pending && o.pending.question);

  // --- 4.10: every creating writer keys its rows in the turn's Set
  const kEnv = turnEnv();
  const keyed = (prefix, rowId) => kEnv.createdThisTurn.has(`${prefix}:${rowId}`);
  const newest = (list) => list.reduce((m, x) => (x.id > m.id ? x : m), list[0]);
  o = await runIn(kEnv, act('log_tracker', { targetId: 'tracker-steps', amount: 4000 }));
  ok('keys: log_tracker', o.ok && keyed('tracker', newest(db.trackers).id));
  o = await runIn(kEnv, act('log_tracker', { targetId: 'tracker-glucose', amount: 6.4 }));
  ok('keys: log_tracker on blood sugar (logGlucose with env)', o.ok && keyed('tracker', newest(db.trackers).id));
  o = await runIn(kEnv, act('log_tracker', { targetId: 'tracker-insulin', amount: 4, unit: 'units' }));
  ok('keys: log_tracker insulin', o.ok && keyed('tracker', newest(db.trackers).id));
  o = await runIn(kEnv, act('log_side_effect', { name: 'stomach pain', option: 'mild' }));
  ok('keys: log_side_effect symptom fallback', o.ok && newest(db.trackers).tracker === 'symptom' && keyed('tracker', newest(db.trackers).id));
  o = await runIn(kEnv, act('log_glp1_dose', { amount: 1, unit: 'mg' }));
  ok('keys: log_glp1_dose', o.ok && keyed('dose', newest(db.doses).id));
  o = await runIn(kEnv, act('log_supplement', { name: 'magnesium' }));
  ok('keys: log_supplement', o.ok && keyed('meal', newest(db.meals).id));
  o = await runIn(kEnv, act('log_saved', { targetId: 'recipe-3', meal: 'dinner' }));
  ok('keys: log_saved recipe', o.ok && keyed('meal', newest(db.meals).id));
  await fakes['./planner'].addPlanEntry(today, 'dinner', 'Pasta', [{ name: 'Pasta', estimated_grams: 200, calories: 300, protein_g: 10, carbs_g: 60, fat_g: 2 }]);
  o = await runIn(kEnv, act('log_planned', { meal: 'dinner' }));
  ok('keys: log_planned', o.ok && keyed('meal', newest(db.meals).id));
  await fakes['./db'].addMeal({ category: 'lunch', title: 'Soup', items: porridgeItems, source: 'manual', timestamp: at(yday, 12, 0) });
  await fakes['./db'].addMeal({ category: 'dinner', title: 'Rice', items: porridgeItems, source: 'manual', timestamp: at(yday, 18, 0) });
  const before2 = db.nextId;
  o = await runIn(kEnv, act('copy_meals', { fromDay: 'yesterday' }));
  const copies = db.meals.filter((m) => m.id >= before2);
  ok('keys: copy_meals keys every copy', o.ok && copies.length === 2 && copies.every((m) => keyed('meal', m.id)), JSON.stringify([...kEnv.createdThisTurn]));

  // ================================================================ batch 1, wave 3: re-log, edit and save a logged meal (BATCH1.md 4.1-4.3)
  // These run the executor directly, so each action carries what normalisePlan would have set: option usual on a re-log,
  // a mass unit with an edit amount, from_day (never day) on save_meal.
  const { scaleItem } = real('nutrition.ts');
  const food = (name, g, kcal, extra = {}) => ({ name, estimated_grams: g, calories: kcal, protein_g: 5, carbs_g: 10, fat_g: 2, ...extra });
  const logged = async (day, hh, mm, category, title, items, over = {}) => {
    const mid = await fakes['./db'].addMeal({ category, title, items, source: 'manual', timestamp: at(day, hh, mm), ...over });
    return mid;
  };
  const rowOf = (mid) => copy(db.meals.find((m) => m.id === mid) ?? null);
  /** Every word the app says here is echo-safe, raw and as spoken. */
  const said = (n, t) => { echoSafe(n, t); echoSafe(`${n} spoken`, t && L.forSpeech(t)); };
  /** A success: written, read back, `changed` set. */
  const wrote = (n, o) => { ok(`${n}: ok and changed === true`, o.ok === true && o.changed === true && !!o.chip && !o.pending, JSON.stringify(o)); said(n, o.say); };
  /** A refusal or question: nothing written, no `changed` field at all, never a card or question waiting. */
  const refused = (n, o, want) => {
    ok(`${n}: refused with no changed and nothing waiting`, o.ok === false && !('changed' in o) && !o.pending && !o.chip, JSON.stringify(o));
    if (want !== undefined) ok(`${n}: says`, o.say === want, `${o.say} | want ${want}`);
    said(n, o.say);
  };
  const tday = today;

  // --- re-log a food had before (4.1)
  db.meals = [];
  db.saved = [];
  db.recipes = [];
  const oatsItem = food('Oats', 40, 150, { micros: { iron_mg: 1.7 }, usda_query: 'oats, dry' });
  await logged(yday, 8, 0, 'breakfast', 'Porridge bowl', [oatsItem, food('Milk', 200, 100)]);
  const oatsRid = L.recentFoodId('Oats', 40);
  let count = db.meals.length;
  o = await run(act('log_saved', { targetId: oatsRid, option: 'usual', meal: 'breakfast' }));
  wrote('re-log by recent id', o);
  let relog = db.meals.find((m) => m.id === Math.max(...db.meals.map((x) => x.id)));
  ok('re-log: logs that item exactly (title = name, one item, source manual)', db.meals.length === count + 1 && relog.title === 'Oats' && relog.items.length === 1 && JSON.stringify(relog.items[0]) === JSON.stringify(oatsItem) && relog.source === 'manual' && relog.category === 'breakfast' && relog.day === tday, JSON.stringify(relog));
  ok('re-log: read back with its grams', o.say === 'Logged Oats, 40 grams, to breakfast, 150 calories.', o.say);
  ok('re-log: logSaved\'s chip', o.chip.kind === 'food' && o.chip.title === 'Logged Oats' && o.chip.detail === '150 kcal · Breakfast', JSON.stringify(o.chip));
  await o.chip.undo();
  ok('re-log: Undo deletes the meal', !db.meals.some((m) => m.id === relog.id) && db.meals.length === count);
  // Usual mode: an exact name wins over a saved meal that only contains it.
  db.saved.push({ id: 41, name: 'Protein Oats', items: [food('Oats', 80, 300)], defaultCategory: 'breakfast', createdAt: 5 });
  o = await run(act('log_saved', { name: 'my usual oats', option: 'usual', meal: 'breakfast' }));
  wrote('re-log usual exact', o);
  ok('re-log: "my usual oats" is the recent Oats, not the saved Protein Oats', o.say === 'Logged Oats, 40 grams, to breakfast, 150 calories.', o.say);
  await o.chip.undo();
  db.saved.push({ id: 42, name: 'Coffee cake', items: [food('Coffee cake', 100, 400)], defaultCategory: 'snack', createdAt: 6 });
  await logged(yday, 9, 0, 'breakfast', 'Coffee', [food('Coffee', 250, 5)]);
  o = await run(act('log_saved', { name: 'coffee', option: 'usual', meal: 'breakfast' }));
  ok('re-log: "my usual coffee" is the recent Coffee, not the saved Coffee cake', o.ok && o.say === 'Logged Coffee, 250 grams, to breakfast, 5 calories.', o.say);
  await o.chip.undo();
  // 2 servings scale the grams; the name stays.
  o = await run(act('log_saved', { targetId: oatsRid, option: 'usual', meal: 'breakfast', amount: 2, unit: 'serving' }));
  wrote('re-log 2 servings', o);
  relog = db.meals.find((m) => m.id === Math.max(...db.meals.map((x) => x.id)));
  ok('re-log: 2 servings scale the grams', relog.title === '2 × Oats' && relog.items.length === 1 && relog.items[0].name === 'Oats' && relog.items[0].estimated_grams === 80 && relog.items[0].calories === 300 && o.say === 'Logged 2 servings of Oats, 80 grams, to breakfast, 300 calories.', `${o.say} | ${JSON.stringify(relog)}`);
  await o.chip.undo();
  // A recent id computed before another meal is logged in the same plan still resolves to the same item.
  let rEnv = turnEnv();
  o = await runIn(rEnv, act('log_saved', { targetId: 'saved-42', meal: 'snack' }));
  ok('same plan: another meal logged first', o.ok && rEnv.createdThisTurn.size === 1);
  o = await runIn(rEnv, act('log_saved', { targetId: oatsRid, option: 'usual', meal: 'breakfast' }));
  relog = db.meals.find((m) => m.id === Math.max(...db.meals.map((x) => x.id)));
  ok('same plan: the recent id still resolves to Oats, 40 g, and keys its meal', o.ok && o.say === 'Logged Oats, 40 grams, to breakfast, 150 calories.' && relog.title === 'Oats' && rEnv.createdThisTurn.has(`meal:${relog.id}`), `${o.say} ${JSON.stringify([...rEnv.createdThisTurn])}`);
  db.meals = db.meals.filter((m) => !rEnv.createdThisTurn.has(`meal:${m.id}`));
  // Usual mode never offers a menu row; a recent "Chicken" is never "my usual chicken bowl".
  db.meals = [];
  db.saved = [];
  o = await run(act('log_saved', { name: 'big mac', option: 'usual' }));
  refused('re-log: usual never library (no recents, "Big Mac")', o, "I can't find big mac in your recent foods, saved meals or recipes.");
  await logged(yday, 12, 0, 'lunch', 'Chicken', [food('Chicken', 150, 250)]);
  count = db.meals.length;
  o = await run(act('log_saved', { name: 'usual chicken bowl', option: 'usual' }));
  refused('re-log: "usual chicken bowl" with only a recent Chicken', o, "I can't find chicken bowl in your recent foods, saved meals or recipes.");
  ok('re-log: nothing logged for the refusal', db.meals.length === count);
  o = await run(act('log_saved', { option: 'usual' }));
  refused('re-log: no food at all -> whichAgain', o, AT.whichAgain);
  ok('whichAgain is a statement', !AT.whichAgain.includes('?'));
  // Outside usual mode a name never matches a recent food: a menu item keeps its card.
  await logged(yday, 13, 0, 'lunch', 'Big Mac', [food('Big Mac', 215, 540)]);
  o = await run(act('log_saved', { name: "mcdonald's big mac", meal: 'lunch' }));
  ok('re-log: without usual, a menu item still waits on its card', o.ok && o.pending && o.pending.kind === 'food' && o.pending.source === 'manual' && !o.changed, JSON.stringify(o).slice(0, 200));
  o = await run(act('log_saved', { targetId: 'lib-0', option: 'usual' }));
  ok('re-log: a listed menu id stays a menu card even marked usual (the id decides)', o.ok && o.pending && o.pending.kind === 'food' && o.pending.source === 'manual', JSON.stringify(o).slice(0, 200));
  // Two different usual matches -> a statement (revision 2): nothing logged, no changed, no question mark. (With the
  // recent "Chicken" still logged, "my usual chicken" would be that exact name.)
  db.meals = [];
  db.saved.push({ id: 43, name: 'Chicken wrap', items: [food('Wrap', 200, 450)], defaultCategory: 'lunch', createdAt: 9 });
  db.saved.push({ id: 44, name: 'Chicken salad', items: [food('Salad', 300, 350)], defaultCategory: 'lunch', createdAt: 8 });
  count = db.meals.length;
  o = await run(act('log_saved', { name: 'my usual chicken', option: 'usual' }));
  refused('re-log: two usual matches', o, 'That could be Chicken wrap or Chicken salad. Say it again with its name, like my usual Chicken wrap.');
  ok('re-log: the usual choice is a statement and logs nothing', !o.say.includes('?') && db.meals.length === count);
  // One name at two gram amounts counts once (the newer one).
  db.meals = [];
  db.saved = [];
  await logged(yday, 7, 0, 'snack', 'Protein shake', [food('Protein shake', 300, 120)]);
  await logged(yday, 16, 0, 'snack', 'Protein shake', [food('Protein shake', 400, 160)]);
  o = await run(act('log_saved', { name: 'my usual shake', option: 'usual', meal: 'snack' }));
  ok('re-log: one name at two amounts and a partial name -> the newer one, its grams read back', o.ok && o.say === 'Logged Protein shake, 400 grams, to snacks, 160 calories.', o.say);
  await o.chip.undo();

  // --- re-log from the day they had it (from_day)
  db.meals = [];
  await logged(yday, 8, 0, 'breakfast', 'Coffee', [food('Coffee', 250, 5)]);
  await logged(yday, 8, 5, 'supplements', 'Caffeine', [food('Coffee', 1, 0, { supplement: {} })], { source: 'supplement' });
  await logged(yday, 8, 10, 'breakfast', 'Morning stack', [food('Coffee', 2, 0, { supplement: {} })]);
  await logged(today, 7, 0, 'breakfast', 'Coffee', [food('Coffee', 350, 7)]);
  o = await run(act('log_saved', { name: 'coffee', fromDay: 'yesterday', option: 'usual', meal: 'breakfast' }));
  wrote('re-log from_day', o);
  ok('re-log from_day: yesterday\'s coffee, never a supplement item', o.say === 'Logged Coffee, 250 grams, to breakfast, 5 calories.', o.say);
  await o.chip.undo();
  await logged(yday, 15, 0, 'snack', 'Coffee', [food('Coffee', 300, 6)]);
  o = await run(act('log_saved', { name: 'same coffee', fromDay: 'yesterday', option: 'usual', meal: 'snack' }));
  ok('re-log from_day: the same food at two gram amounts -> the newer one', o.ok && o.say === 'Logged Coffee, 300 grams, to snacks, 6 calories.', o.say);
  await o.chip.undo();
  o = await run(act('log_saved', { targetId: L.recentFoodId('Coffee', 350), fromDay: 'yesterday', option: 'usual', meal: 'snack' }));
  ok('re-log from_day: a listed recent id gives the food, the day picks the amount', o.ok && o.say === 'Logged Coffee, 300 grams, to snacks, 6 calories.', o.say);
  await o.chip.undo();
  db.meals = [];
  await logged(yday, 8, 0, 'breakfast', 'Coffee with milk', [food('Coffee with milk', 250, 45)]);
  await logged(yday, 15, 0, 'snack', 'Iced coffee', [food('Iced coffee', 300, 90)]);
  count = db.meals.length;
  o = await run(act('log_saved', { name: 'coffee', fromDay: 'yesterday', option: 'usual' }));
  refused('re-log from_day: two foods that day', o, 'That could be Iced coffee or Coffee with milk. Say it again with its name, like my Iced coffee from yesterday again.');
  ok('re-log from_day: a statement, nothing logged', !o.say.includes('?') && db.meals.length === count);
  o = await run(act('log_saved', { name: 'tea', fromDay: 'yesterday', option: 'usual' }));
  refused('re-log from_day: none that day', o, "I can't find tea logged yesterday.");
  o = await run(act('log_saved', { name: 'coffee', fromDay: 'someday', option: 'usual' }));
  refused('re-log from_day: a day that cannot be read', o, AT.whichDay);
  o = await run(act('log_saved', { fromDay: 'yesterday', option: 'usual' }));
  refused('re-log from_day: no food named', o, AT.whichAgain);

  // --- edit_meal (4.2)
  db.meals = [];
  const rice = food('Rice', 200, 260, { protein_g: 5.4, carbs_g: 56, fat_g: 0.6, sugar_g: 0.2, sodium_mg: 2, potassium_mg: 70, micros: { iron_mg: 0.4 }, usda_query: 'rice, white, cooked' });
  const chicken = food('Chicken', 150, 250);
  const lunchId = await logged(today, 12, 30, 'lunch', 'Chicken rice bowl', [rice, chicken]);
  const dinnerId = await logged(today, 19, 0, 'dinner', 'Curry night', [food('Rice', 180, 234), food('Curry', 250, 300)]);
  let before3 = rowOf(lunchId);
  o = await run(act('edit_meal', { targetId: `meal-${lunchId}`, text: 'rice', amount: 300, unit: 'g' }));
  wrote('edit grams', o);
  let row = rowOf(lunchId);
  const want = { ...scaleItem(rice, 300 / 200), name: 'Rice', estimated_grams: 300 };
  ok('edit: grams scale exactly like review.tsx (scaleItem, grams set, name kept)', JSON.stringify(row.items[0]) === JSON.stringify(want) && JSON.stringify(row.items[1]) === JSON.stringify(chicken), JSON.stringify(row.items));
  ok('edit: title, slot and time unchanged', row.title === 'Chicken rice bowl' && row.category === 'lunch' && row.timestamp === before3.timestamp && row.day === before3.day);
  ok('edit: the read-back', o.say === `Changed Rice in Chicken rice bowl from 200 to 300 grams. It's ${Math.round(sumItems(row.items).calories)} calories now.`, o.say);
  ok('edit: the chip', o.chip.kind === 'food' && o.chip.title === 'Changed Chicken rice bowl' && o.chip.detail === `Rice 200 g → 300 g · ${Math.round(sumItems(row.items).calories)} kcal`, JSON.stringify(o.chip));
  const MEAL_FIELDS = ['items', 'totals', 'timestamp', 'day', 'category', 'title'];
  ok('edit: Undo restores the snapshot exactly -> true', (await o.chip.undo()) === true && sameCols(rowOf(lunchId), before3, MEAL_FIELDS), JSON.stringify(rowOf(lunchId)));
  ok('edit: Undo again finds the meal changed since -> false', (await o.chip.undo()) === false && sameCols(rowOf(lunchId), before3, MEAL_FIELDS));
  // Undo after a later edit -> false, the later edit kept.
  const ed1 = await run(act('edit_meal', { targetId: `meal-${lunchId}`, text: 'rice', amount: 250, unit: 'g' }));
  const ed2 = await run(act('edit_meal', { targetId: `meal-${lunchId}`, meal: 'dinner' }));
  ok('edit: a second edit runs', ed1.ok && ed2.ok && ed2.say === 'Moved Chicken rice bowl to dinner.', ed2.say);
  const afterE2 = rowOf(lunchId);
  ok('edit: Undo after a later edit -> false, the later edit kept', (await ed1.chip.undo()) === false && sameCols(rowOf(lunchId), afterE2, MEAL_FIELDS));
  ok('edit: the later edit\'s Undo still works', (await ed2.chip.undo()) === true && rowOf(lunchId).category === 'lunch');
  const ed3 = await run(act('edit_meal', { targetId: `meal-${dinnerId}`, time: '20:00' }));
  db.meals = db.meals.filter((m) => m.id !== dinnerId);
  ok('edit: Undo after the meal was deleted -> false, nothing re-added', ed3.ok && (await ed3.chip.undo()) === false && !db.meals.some((m) => m.id === dinnerId));
  db.meals = [];
  const lId = await logged(today, 12, 30, 'lunch', 'Chicken rice bowl', [rice, chicken]);
  const dId = await logged(today, 19, 0, 'dinner', 'Curry night', [food('Rice', 180, 234), food('Curry', 250, 300)]);
  // Two meals with rice -> which meal; an unclear item -> the statement; nothing changed.
  let snapAll = copy(db.meals);
  o = await run(act('edit_meal', { text: 'rice', amount: 300, unit: 'g' }));
  refused('edit: two meals with rice', o, 'Which meal: lunch or dinner?');
  o = await run(act('edit_meal', { name: 'chicken rice bowl', text: 'rice', amount: 300, unit: 'g' }));
  ok('edit: by title then food', o.ok && o.changed === true && rowOf(lId).items[0].estimated_grams === 300, o.say);
  await o.chip.undo();
  const plateId = await logged(today, 13, 0, 'lunch', 'Rice plate', [food('Brown rice', 150, 170), food('White rice', 150, 195), food('Beans', 100, 120)]);
  snapAll = copy(db.meals);
  o = await run(act('edit_meal', { targetId: `meal-${plateId}`, text: 'rice', amount: 300, unit: 'g' }));
  refused('edit: an unclear food -> the statement', o, 'That could be Brown rice or White rice in Rice plate. Say the food with the new amount, like Brown rice, 300 grams.');
  ok('edit: the food choice is a statement and changes nothing', !o.say.includes('?') && JSON.stringify(db.meals) === JSON.stringify(snapAll));
  o = await run(act('edit_meal', { targetId: `meal-${plateId}`, amount: 300, unit: 'g' }));
  refused('edit: no food named in a meal of three -> the statement over its foods', o, 'That could be Brown rice, White rice or Beans in Rice plate. Say the food with the new amount, like Brown rice, 300 grams.');
  o = await run(act('edit_meal', { targetId: `meal-${plateId}`, text: 'quinoa', amount: 300, unit: 'g' }));
  refused('edit: a food not in the meal', o, "I can't find quinoa in Rice plate.");
  o = await run(act('edit_meal', { text: 'quinoa', amount: 300, unit: 'g' }));
  refused('edit: a food in no meal', o, "I can't find quinoa in a meal logged today.");
  o = await run(act('edit_meal', { meal: 'dinner' }));
  refused('edit: nothing to search by', o, AT.editWhich);
  o = await run(act('edit_meal', { targetId: 'meal-99999', meal: 'dinner' }));
  refused('edit: a listed meal deleted since', o, AT.alreadyGone);
  o = await run(act('edit_meal', { name: 'rice plate', fromDay: 'someday', meal: 'dinner' }));
  refused('edit: a day that cannot be read', o, AT.whichDay);
  o = await run(act('edit_meal', { targetId: `meal-${lId}`, text: 'rice', amount: 4, unit: 'kg' }));
  refused('edit: more than 3000 g', o, AT.gramsTooMuch);
  o = await run(act('edit_meal', { targetId: `meal-${lId}`, text: 'rice', amount: 300, unit: null }));
  refused('edit: an amount with no mass unit', o, AT.gramsHow);
  o = await run(act('edit_meal', { targetId: `meal-${lId}`, text: 'rice', amount: 0.4, unit: 'g' }));
  refused('edit: under a gram', o, AT.gramsHow);
  const sauceId = await logged(today, 13, 30, 'lunch', 'Sauce', [food('Sauce', 0, 50)]);
  o = await run(act('edit_meal', { targetId: `meal-${sauceId}`, amount: 100, unit: 'g' }));
  refused('edit: a 0 g item', o, "Sauce doesn't have a gram amount, so I can't scale it.");
  o = await run(act('edit_meal', { targetId: `meal-${lId}`, meal: 'lunch' }));
  refused('edit: nothing differs', o, "That's how Chicken rice bowl is logged already.");
  o = await run(act('edit_meal', { targetId: `meal-${lId}`, text: 'rice', amount: 200, unit: 'g' }));
  refused('edit: the same grams', o, "That's how Chicken rice bowl is logged already.");
  ok('edit: refusals changed nothing', JSON.stringify(db.meals.filter((m) => m.id !== sauceId)) === JSON.stringify(snapAll));
  // Supplements are never edited: the Supplements category, and a breakfast entry with a supplement item.
  const vitId = await logged(today, 8, 0, 'supplements', 'Vitamin D', [food('Vitamin D', 1, 0, { supplement: {} })], { source: 'supplement' });
  const movedSuppId = await logged(today, 8, 1, 'breakfast', 'Creatine', [food('Creatine', 5, 0, { supplement: {} })]);
  o = await run(act('edit_meal', { targetId: `meal-${vitId}`, meal: 'breakfast' }));
  refused('edit: a supplement entry', o, AT.editSupplement);
  o = await run(act('edit_meal', { targetId: `meal-${movedSuppId}`, amount: 10, unit: 'g' }));
  refused('edit: a breakfast entry with a supplement item', o, AT.editSupplement);
  ok('edit: supplements unchanged', rowOf(vitId).category === 'supplements' && rowOf(movedSuppId).items[0].estimated_grams === 5);
  // Moves: slot, day (clock kept), time, and all three.
  const cofTs = at(today, 10, 15, 42) + 123;
  const cofId = await fakes['./db'].addMeal({ category: 'lunch', title: 'Coffee', items: [food('Coffee', 250, 5)], source: 'manual', timestamp: cofTs });
  o = await run(act('edit_meal', { targetId: `meal-${cofId}`, meal: 'breakfast' }));
  wrote('edit slot', o);
  ok('edit: slot move', o.say === 'Moved Coffee to breakfast.' && rowOf(cofId).category === 'breakfast' && rowOf(cofId).timestamp === cofTs && o.chip.detail === '5 kcal · Breakfast', `${o.say} | ${o.chip.detail}`);
  await o.chip.undo();
  o = await run(act('edit_meal', { targetId: `meal-${cofId}`, day: 'yesterday' }));
  wrote('edit day', o);
  ok('edit: a day move keeps the clock to the millisecond', o.say === 'Moved Coffee to yesterday.' && rowOf(cofId).day === yday && rowOf(cofId).timestamp === at(yday, 10, 15, 42) + 123 && rowOf(cofId).category === 'lunch' && o.chip.detail === '5 kcal · yesterday 10:15 am', `${o.say} | ${JSON.stringify(rowOf(cofId))} | ${o.chip.detail}`);
  ok('edit: its Undo puts it back on today', (await o.chip.undo()) === true && rowOf(cofId).day === today && rowOf(cofId).timestamp === cofTs);
  o = await run(act('edit_meal', { targetId: `meal-${cofId}`, time: '19:00' }));
  wrote('edit time', o);
  ok('edit: a time move', o.say === 'Moved Coffee to 7 pm.' && rowOf(cofId).timestamp === at(today, 19, 0, 0) && rowOf(cofId).day === today, `${o.say} | ${rowOf(cofId).timestamp}`);
  await o.chip.undo();
  o = await run(act('edit_meal', { targetId: `meal-${cofId}`, time: '10:15' }));
  refused('edit: the clock it already has', o, "That's how Coffee is logged already.");
  o = await run(act('edit_meal', { targetId: `meal-${cofId}`, meal: 'dinner', day: 'yesterday', time: '19:00' }));
  wrote('edit all moves', o);
  ok('edit: slot, day and time together', o.say === 'Moved Coffee to dinner yesterday at 7 pm.' && rowOf(cofId).category === 'dinner' && rowOf(cofId).timestamp === at(yday, 19, 0, 0) && o.chip.detail === '5 kcal · Dinner · yesterday 7 pm', `${o.say} | ${o.chip.detail}`);
  await o.chip.undo();
  o = await run(act('edit_meal', { targetId: `meal-${cofId}`, day: 'in 40 days' }));
  refused('edit: a day that cannot be read', o, AT.whichDay);
  o = await run(act('edit_meal', { targetId: `meal-${lId}`, text: 'rice', amount: 300, unit: 'g', meal: 'dinner' }));
  wrote('edit grams and move', o);
  ok('edit: grams and a move together', o.say === `Changed Rice in Chicken rice bowl from 200 to 300 grams and moved it to dinner. It's ${Math.round(rowOf(lId).totals.calories)} calories now.`, o.say);
  await o.chip.undo();
  // By title: the same title logged twice -> the later one; two different near titles -> which meal.
  const latte1 = await logged(today, 8, 0, 'breakfast', 'Latte', [food('Latte', 350, 190)]);
  const latte2 = await logged(today, 15, 0, 'snack', 'Latte', [food('Latte', 350, 190)]);
  o = await run(act('edit_meal', { name: 'latte', meal: 'dinner' }));
  wrote('edit by a title logged twice', o);
  ok('edit: a title logged twice -> the later one is moved', o.say === 'Moved Latte to dinner.' && rowOf(latte2).category === 'dinner' && rowOf(latte1).category === 'breakfast', `${o.say} | ${rowOf(latte1).category} ${rowOf(latte2).category}`);
  await o.chip.undo();
  await logged(today, 16, 0, 'snack', 'Chicken wrap', [food('Wrap', 200, 450)]);
  await logged(today, 17, 0, 'dinner', 'Chicken salad', [food('Salad', 300, 350)]);
  snapAll = copy(db.meals);
  o = await run(act('edit_meal', { name: 'chicken', meal: 'lunch' }));
  // "Chicken rice bowl" (lunch, 12:30) is near too; the day's meals come oldest first.
  refused('edit: different near titles', o, 'Which meal: lunch, snacks or dinner?');
  ok('edit: nothing moved for the question', JSON.stringify(db.meals) === JSON.stringify(snapAll));
  // Names read out are made speakable (the screen keeps the real title).
  const okId = await logged(today, 14, 0, 'snack', 'Okay bowl', [food('Granola', 50, 220)]);
  o = await run(act('edit_meal', { targetId: `meal-${okId}`, amount: 80, unit: 'g' }));
  ok('edit: an awkward title is read out safely', o.ok && o.say === `Changed Granola in bowl from 50 to 80 grams. It's ${Math.round(rowOf(okId).totals.calories)} calories now.` && o.chip.title === 'Changed Okay bowl', o.say);
  said('edit awkward', o.say);

  // --- save_meal (4.3)
  db.meals = [];
  db.saved = [];
  const savedBefore = () => db.saved.length;
  o = await run(act('log_food', { text: 'two eggs and toast', meal: 'breakfast' }));
  const waiting = o.pending;
  o = await A.executeAction(act('save_meal', { text: 'egg breakfast' }), env, waiting);
  refused('save: a card waiting and no target', o, AT.saveCardWaiting);
  ok('save: nothing saved while the card waits', savedBefore() === 0);
  o = await A.executeAction(act('save_meal', { meal: 'breakfast', text: 'egg breakfast' }), env, waiting);
  refused('save: the waiting card\'s own slot', o, AT.saveCardWaiting);
  // [confirm, save_meal]: the card for YESTERDAY is saved, then save_meal with no target saves that meal.
  await logged(today, 7, 0, 'breakfast', 'Oats', [food('Oats', 40, 150)]);
  o = await run(act('log_food', { text: 'two eggs and toast', meal: 'breakfast', day: 'yesterday' }));
  r = await A.confirmPending(o.pending, env);
  const eggMeal = db.meals.find((m) => m.title === 'Two eggs and toast' && m.day === yday);
  o = await A.executeAction(act('save_meal', { text: 'egg breakfast' }), env, null);
  wrote('save latest', o);
  let sm = db.saved.find((s) => s.name === 'Egg breakfast');
  ok('save: after the card for yesterday was accepted, no target saves that meal', r.ok && !!eggMeal && sm && JSON.stringify(sm.items) === JSON.stringify(eggMeal.items) && sm.defaultCategory === 'breakfast', JSON.stringify(sm));
  ok('save: read-back with the new name', o.say === 'Saved Two eggs and toast as a meal called Egg breakfast.', o.say);
  ok('save: the chip', o.chip.kind === 'food' && o.chip.title === 'Saved meal Egg breakfast' && o.chip.detail === '223 kcal · 2 foods' && o.chip.openHref === '/search?mode=saved', JSON.stringify(o.chip));
  ok('save: Undo deletes the saved meal -> true', (await o.chip.undo()) === true && !db.saved.some((s) => s.id === sm.id));
  ok('save: Undo again -> false', (await o.chip.undo()) === false);
  o = await A.executeAction(act('save_meal'), env, null);
  ok('save: no name keeps the meal\'s own title', o.ok && o.changed === true && o.say === 'Saved Two eggs and toast as a meal.' && db.saved.some((s) => s.name === 'Two eggs and toast'), o.say);
  said('save own title', o.say);
  o = await A.executeAction(act('save_meal'), env, null);
  refused('save: a duplicate name', o, 'You already have a saved meal called Two eggs and toast. Say it again with another name.');
  ok('save: the duplicate copy is a statement', !o.say.includes('?'));
  o = await A.executeAction(act('save_meal', { text: 'the TWO eggs and toast' }), env, null);
  refused('save: a duplicate by spoken form (case, "the")', o, 'You already have a saved meal called TWO eggs and toast. Say it again with another name.');
  // Undo after the saved meal was edited -> false.
  o = await A.executeAction(act('save_meal', { text: 'big breakfast' }), env, null);
  sm = db.saved.find((s) => s.name === 'Big breakfast');
  db.saved.find((s) => s.id === sm.id).items[0].estimated_grams = 999;
  ok('save: Undo after the saved meal was edited -> false, kept', (await o.chip.undo()) === false && db.saved.some((s) => s.id === sm.id));
  o = await A.executeAction(act('save_meal', { text: 'brunch plate' }), env, null);
  sm = db.saved.find((s) => s.name === 'Brunch plate');
  db.saved.find((s) => s.id === sm.id).name = 'Renamed';
  ok('save: Undo after a rename -> false, kept', (await o.chip.undo()) === false && db.saved.some((s) => s.id === sm.id));
  // A slot with two entries combines them; its default slot is the slot; with no name it asks for one.
  db.meals = [];
  db.saved = [];
  await logged(today, 7, 0, 'breakfast', 'Oats', [food('Oats', 40, 150)]);
  await logged(today, 7, 30, 'breakfast', 'Coffee', [food('Coffee', 250, 5)]);
  await logged(today, 12, 0, 'lunch', 'Soup', [food('Soup', 300, 200)]);
  o = await run(act('save_meal', { meal: 'breakfast' }));
  refused('save: a slot of several with no name', o, AT.saveName);
  ok('save: saveName is a statement', !AT.saveName.includes('?') && savedBefore() === 0);
  o = await run(act('save_meal', { meal: 'breakfast', text: 'my usual breakfast' }));
  wrote('save slot', o);
  sm = db.saved.find((s) => s.name === 'Usual breakfast');
  ok('save: the slot\'s entries combined, default slot = the slot', sm && sm.items.length === 2 && sm.items[0].name === 'Oats' && sm.items[1].name === 'Coffee' && sm.defaultCategory === 'breakfast' && o.say === 'Saved your breakfast as a meal called Usual breakfast.' && o.chip.detail === '155 kcal · 2 foods', `${o.say} | ${JSON.stringify(sm)}`);
  o = await run(act('save_meal', { meal: 'dinner', text: 'dinner plate' }));
  refused('save: an empty slot', o, "I can't find anything logged for dinner today.");
  o = await run(act('save_meal', { meal: 'lunch', fromDay: 'someday', text: 'x' }));
  refused('save: a slot on a day that cannot be read', o, AT.whichDay);
  // By the logged meal's title and day: Tuesday's pasta, never today's latest meal.
  const tuesday = L.resolveDay('tuesday', today, 'past');
  const pastaId = await logged(tuesday, 19, 0, 'dinner', 'Pasta', [food('Pasta', 300, 480), food('Parmesan', 10, 40)]);
  await logged(today, 13, 0, 'lunch', 'Salad', [food('Salad', 200, 150)]);
  o = await run(act('save_meal', { name: 'pasta', fromDay: 'tuesday', text: 'pasta night' }));
  wrote('save by name and day', o);
  sm = db.saved.find((s) => s.name === 'Pasta night');
  ok('save: name + from_day + text -> that day\'s pasta saved as "Pasta night"', sm && JSON.stringify(sm.items) === JSON.stringify(rowOf(pastaId).items) && sm.defaultCategory === 'dinner' && o.say === 'Saved Pasta as a meal called Pasta night.', `${o.say} | ${JSON.stringify(sm)}`);
  o = await run(act('save_meal', { name: 'pasta', fromDay: 'tuesday', text: 'pasta night' }));
  refused('save: the same name again', o, 'You already have a saved meal called Pasta night. Say it again with another name.');
  const nSaved = savedBefore();
  o = await run(act('save_meal', { name: 'sushi', text: 'sushi night' }));
  refused('save: a title not found', o, "I can't find sushi logged today.");
  ok('save: nothing saved for it', savedBefore() === nSaved);
  // A day alone: one meal -> it; two -> which meal, nothing saved.
  db.meals = db.meals.filter((m) => m.day !== yday);
  await logged(yday, 12, 0, 'lunch', 'Wrap', [food('Wrap', 200, 450)]);
  await logged(yday, 18, 0, 'dinner', 'Steak', [food('Steak', 250, 600)]);
  o = await run(act('save_meal', { fromDay: 'yesterday', text: 'steak night' }));
  refused('save: from_day alone with two meals that day', o, 'Which meal: lunch or dinner?');
  ok('save: nothing saved for the question', savedBefore() === nSaved);
  const longAgo = addDays(today, -20);
  o = await run(act('save_meal', { fromDay: longAgo, text: 'nothing there' }));
  refused('save: from_day with no meal', o, `I can't find a meal logged ${L.onDay(longAgo)}.`);
  // Supplements are never saved as a meal.
  const vit2 = await logged(today, 8, 0, 'supplements', 'Vitamin D', [food('Vitamin D', 1, 0, { supplement: {} })], { source: 'supplement' });
  const stack = await logged(today, 8, 5, 'breakfast', 'Creatine', [food('Creatine', 5, 0, { supplement: {} })]);
  o = await run(act('save_meal', { targetId: `meal-${vit2}`, text: 'vitamins' }));
  refused('save: a supplement entry', o, AT.saveSupplement);
  o = await run(act('save_meal', { targetId: `meal-${stack}`, text: 'stack' }));
  refused('save: a breakfast entry with a supplement item', o, AT.saveSupplement);
  o = await run(act('save_meal', { meal: 'breakfast', text: 'everything' }));
  refused('save: a slot holding a supplement item', o, AT.saveSupplement);
  o = await run(act('save_meal', { targetId: 'meal-99999', text: 'gone' }));
  refused('save: a listed meal deleted since', o, AT.alreadyGone);
  ok('save: no supplement saved', !db.saved.some((s) => ['Vitamins', 'Stack', 'Everything'].includes(s.name)));
  db.meals = [];
  o = await run(act('save_meal', { text: 'anything' }));
  refused('save: nothing logged at all', o, AT.saveNothing);
  // Names are made speakable in the read-back; the saved meal keeps them as said.
  await logged(today, 9, 0, 'snack', 'Granola', [food('Granola', 50, 220)]);
  o = await run(act('save_meal', { text: 'okay snack' }));
  ok('save: an awkward name is read out safely', o.ok && o.say === 'Saved Granola as a meal called snack.' && db.saved.some((s) => s.name === 'Okay snack'), o.say);
  said('save awkward', o.say);

  // ---------------- Batch 2, wave 1 (docs/voice/BATCH2.md): the shopping list, taking a planned meal off, glass size,
  // reminder days, the two alerts, deleting a custom reminder, the GLP-1 site and clearing a side effect.
  const B2 = AT;
  const shop = (x) => db.shopping.find((y) => y.id === x);
  const ask2 = (n, o, want) => ok(n, !o.ok && o.say === want, o.say);
  db.shopping = [];
  o = await run(act('edit_shopping', { option: 'tick', text: 'eggs' }));
  ask2('shop: an empty list', o, B2.shoppingEmpty);
  const eggs = await fakes['./planner'].addShoppingItem('Eggs', '12');
  const milk = await fakes['./planner'].addShoppingItem('Milk', '2 L');
  const bread = await fakes['./planner'].addShoppingItem('Bread', '');
  shop(bread).checked = true;
  o = await run(act('edit_shopping', { option: 'tick', text: 'eggs and milk' }));
  ok('shop: tick two by name', o.ok && o.say === 'Ticked Eggs and Milk.' && shop(eggs).checked && shop(milk).checked && o.changed, o.say);
  said('shop tick', o.say);
  ok('shop: tick undo unticks both', (await o.chip.undo()) !== false && !shop(eggs).checked && !shop(milk).checked);
  o = await run(act('edit_shopping', { option: 'tick', targetId: `shop-${eggs}` }));
  ok('shop: tick by id', o.ok && shop(eggs).checked && o.say === 'Ticked Eggs.', o.say);
  shop(eggs).checked = false; // unticked by hand since
  ok('shop: an undo after a hand change is left', (await o.chip.undo()) === false && !shop(eggs).checked);
  o = await run(act('edit_shopping', { option: 'tick', text: 'bread' }));
  ok('shop: already ticked', o.ok && !o.changed && o.say === 'Bread is already ticked.', o.say);
  o = await run(act('edit_shopping', { option: 'untick', text: 'bread' }));
  ok('shop: untick', o.ok && !shop(bread).checked && o.say === 'Unticked Bread.', o.say);
  o = await run(act('edit_shopping', { option: 'tick', text: 'caviar' }));
  ok('shop: an item not on the list', !o.ok && o.say === "caviar isn't on the shopping list." && !db.shopping.some((x) => x.checked), o.say);
  said('shop missing', o.say);
  o = await run(act('edit_shopping', { option: 'tick', text: 'everything' }));
  ok('shop: tick everything', o.ok && db.shopping.every((x) => x.checked) && o.say === 'Ticked Eggs, Milk and Bread.', o.say);
  await o.chip.undo();
  // Removing asks first and puts the same rows back.
  o = await run(act('edit_shopping', { option: 'remove', text: 'milk' }));
  ok('shop: remove asks first', o.ok && o.pending && o.pending.kind === 'confirm' && o.pending.question === 'Take Milk off the shopping list?' && !!shop(milk), o.pending && o.pending.question);
  said('shop remove question', o.pending.question);
  let r2 = await o.pending.run();
  ok('shop: a yes removes it', r2.ok && r2.clearPending && !shop(milk) && r2.say === 'Took Milk off the shopping list.', r2.say);
  ok('shop: undo puts the same line back', (await r2.chip.undo()) === true && !!shop(milk) && shop(milk).name === 'Milk');
  o = await run(act('edit_shopping', { option: 'remove', text: 'eggs' }));
  shop(eggs).name = 'Free-range eggs';
  r2 = await o.pending.run();
  ok('shop: a line changed since is left', !r2.ok && r2.say === B2.shoppingChanged && !!shop(eggs), r2.say);
  shop(eggs).name = 'Eggs';
  o = await run(act('edit_shopping', { option: 'clear_ticked' }));
  ask2('shop: clear with nothing ticked', o, B2.shoppingNoneTicked);
  shop(eggs).checked = true;
  shop(bread).checked = true;
  o = await run(act('edit_shopping', { option: 'clear_ticked' }));
  ok('shop: clear the ticked ones asks first', o.pending && o.pending.question === 'Take the 2 ticked items off the shopping list?', o.pending && o.pending.question);
  r2 = await o.pending.run();
  ok('shop: clear takes off only the ticked', r2.ok && !shop(eggs) && !shop(bread) && !!shop(milk), r2.say);
  ok('shop: clear undo', (await r2.chip.undo()) === true && !!shop(eggs) && !!shop(bread) && shop(eggs).checked);
  // Add everything planned for the next 7 days.
  db.plan = [];
  await fakes['./planner'].addPlanEntry(addDays(today, 2), 'dinner', 'Pasta', [food('Penne', 100, 350), food('Tomato sauce', 120, 80)]);
  o = await run(act('edit_shopping', { option: 'from_plan' }));
  ok('shop: from the plan', o.ok && o.say === 'Added 2 items from your meal plan to the shopping list.' && db.shopping.some((x) => x.name === 'Penne'), o.say);
  await o.chip.undo();
  ok('shop: from-plan undo removes exactly those', !db.shopping.some((x) => x.name === 'Penne' || x.name === 'Tomato sauce') && !!shop(milk));
  db.plan = [];
  o = await run(act('edit_shopping', { option: 'from_plan' }));
  ask2('shop: nothing planned', o, B2.shoppingNothingPlanned);
  for (const k of ['shoppingEmpty', 'shoppingGone', 'shoppingNoneTicked', 'shoppingChanged', 'shoppingNothingPlanned', 'planRemoveGone', 'planRemoveChanged', 'planRemoveNone', 'glassRange', 'reminderBuiltIn', 'reminderGone', 'reminderChanged', 'alertHow', 'alertGlp1Off', 'effectNothing', 'effectClearOff']) said(`B2 text ${k}`, B2[k]);

  // Taking a planned meal off asks first; Undo puts the same row back.
  const d3 = addDays(today, 3);
  const d4 = addDays(today, 4);
  const pasta3 = await fakes['./planner'].addPlanEntry(d3, 'dinner', 'Pasta', [food('Penne', 100, 350)]);
  const pasta4 = await fakes['./planner'].addPlanEntry(d4, 'dinner', 'Pasta', [food('Penne', 100, 350)]);
  o = await run(act('plan_meal', { option: 'remove', targetId: `plan-${pasta3}` }));
  ok('plan off: asks first', o.pending && o.pending.question === `Take Pasta off the plan for dinner on ${dayWordFor(d3)}?`, o.pending && o.pending.question);
  said('plan off question', o.pending.question);
  r2 = await o.pending.run();
  ok('plan off: a yes removes it', r2.ok && !db.plan.some((x) => x.id === pasta3), r2.say);
  ok('plan off: undo puts the same row back', (await r2.chip.undo()) === true && db.plan.some((x) => x.id === pasta3 && x.day === d3));
  o = await run(act('plan_meal', { option: 'remove', name: 'pasta' }));
  ok('plan off: two of them asks which, with the meal', !o.ok && o.say === `Which one: Pasta for dinner on ${dayWordFor(d3)} or Pasta for dinner on ${dayWordFor(d4)}?`, JSON.stringify(o));
  // Review fix 8: the same meal in two slots of one day is told apart by the slot; twice in one slot is one entry.
  const shakeB = await fakes['./planner'].addPlanEntry(d3, 'breakfast', 'Protein shake', [food('Whey', 30, 120)]);
  await fakes['./planner'].addPlanEntry(d3, 'snack', 'Protein shake', [food('Whey', 30, 120)]);
  o = await run(act('plan_meal', { option: 'remove', name: 'protein shake', day: d3 }));
  ok('plan off: one title in two slots names the slots', !o.ok && o.say === `Which one: Protein shake for breakfast on ${dayWordFor(d3)} or Protein shake for snacks on ${dayWordFor(d3)}?`, o.say);
  said('plan off slots', o.say);
  db.plan = db.plan.filter((x) => !(x.title === 'Protein shake' && x.category === 'snack'));
  await fakes['./planner'].addPlanEntry(d3, 'breakfast', 'Protein shake', [food('Whey', 30, 120)]);
  o = await run(act('plan_meal', { option: 'remove', name: 'protein shake', day: d3 }));
  ok('plan off: twice in one slot is one, the first', o.pending && o.pending.question === `Take Protein shake off the plan for breakfast on ${dayWordFor(d3)}?`, o.pending && o.pending.question);
  r2 = await o.pending.run();
  ok('plan off: took the first of the two', r2.ok && !db.plan.some((x) => x.id === shakeB), r2.say);
  db.plan = db.plan.filter((x) => x.title !== 'Protein shake');
  said('plan off which', o.say);
  o = await run(act('plan_meal', { option: 'remove', name: 'pasta', day: d4 }));
  ok('plan off: by name and day', o.pending && o.pending.question === `Take Pasta off the plan for dinner on ${dayWordFor(d4)}?`, o.pending && o.pending.question);
  db.plan.find((x) => x.id === pasta4).title = 'Pasta bake';
  r2 = await o.pending.run();
  ok('plan off: changed since is left', !r2.ok && r2.say === B2.planRemoveChanged && db.plan.some((x) => x.id === pasta4), r2.say);
  o = await run(act('plan_meal', { option: 'remove', name: 'sushi' }));
  ask2('plan off: nothing by that name', o, B2.planRemoveNone);
  db.plan = [];

  // Glass size.
  o = await run(act('set_glass_size', { amount: 500, unit: 'ml' }));
  ok('glass: 500 ml', o.ok && db.cup === 500 && o.say === 'A glass of water is now 500 ml.', o.say);
  said('glass', o.say);
  ok('glass: undo', (await o.chip.undo()) === true && db.cup === 250);
  o = await run(act('set_glass_size', { amount: 12, unit: 'fl_oz' }));
  ok('glass: 12 fl oz', o.ok && db.cup === 355 && o.say === 'A glass of water is now 12 fluid ounces, about 355 ml.', o.say);
  o = await run(act('set_glass_size', { amount: 355, unit: 'ml' }));
  ok('glass: the same size', o.ok && !o.changed && o.say === 'A glass of water is already 355 ml.', o.say);
  o = await run(act('set_glass_size', { amount: 50, unit: 'ml' }));
  ask2('glass: too small', o, B2.glassRange);
  db.cup = undefined;

  // Reminder days, the alerts and deleting a custom reminder.
  db.prefs = null;
  o = await run(act('set_reminder', { name: 'weigh in', days: 'weekdays' }));
  const weigh = () => db.prefs.list.find((r) => r.id === 'weigh');
  ok('reminder: weekdays', o.ok && weigh().enabled && weigh().days.join(',') === '1,2,3,4,5' && o.say === 'Weigh-in reminder on at 7:30 am on weekdays.', o.say);
  said('reminder days', o.say);
  ok('reminder: days undo', (await o.chip.undo()) === true && weigh().days.join(',') === '1' && !weigh().enabled);
  o = await run(act('set_reminder', { name: 'fast finished', on: false }));
  ok('alert: fast finished off', o.ok && db.prefs.fastEnd === false && o.say === 'Fast-finished alert off.', o.say);
  said('alert', o.say);
  ok('alert: undo', (await o.chip.undo()) === true && db.prefs.fastEnd === true);
  db.glp1.enabled = false;
  o = await run(act('set_reminder', { name: 'GLP-1 dose', on: true }));
  ok('alert: GLP-1 dose on while GLP-1 mode is off says so', o.ok && db.prefs.glp1Dose === true && o.say === `GLP-1 dose alert on. ${B2.alertGlp1Off}`, o.say);
  await o.chip.undo();
  o = await run(act('set_reminder', { name: 'fast finished', time: '08:00' }));
  ask2('alert: a time alone asks on or off', o, B2.alertHow);
  o = await run(act('set_reminder', { name: 'custom', text: 'Take creatine', time: '08:00', days: 'monday and thursday' }));
  const custom = db.prefs.list.find((r) => r.custom);
  ok('reminder: a custom one with days', o.ok && custom && custom.days.join(',') === '1,4', o.say);
  o = await run(act('set_reminder', { option: 'delete', name: 'take creatine' }));
  ok('reminder delete: asks first', o.pending && o.pending.question === 'Delete the Take creatine reminder?', o.pending && o.pending.question);
  said('reminder delete question', o.pending.question);
  r2 = await o.pending.run();
  ok('reminder delete: a yes removes it', r2.ok && !db.prefs.list.some((r) => r.custom), r2.say);
  ok('reminder delete: undo puts it back', (await r2.chip.undo()) === true && db.prefs.list.some((r) => r.id === custom.id && r.days.join(',') === '1,4'));
  o = await run(act('set_reminder', { option: 'delete', name: 'water' }));
  ask2('reminder delete: a built-in one', o, B2.reminderBuiltIn);

  // The GLP-1 site (only as said, normalisePlan's check) and clearing a side effect.
  db.glp1.enabled = true;
  o = await run(act('log_glp1_dose', { amount: 2.5, unit: 'mg', option: 'thigh_left' }));
  const dose2 = db.doses.at(-1);
  ok('dose: the site said is recorded; only the body part is spoken', o.ok && dose2.site === 'thigh_left' && /in your thigh\.$/.test(o.say) && /Thigh, left/.test(o.chip.detail), `${o.say} | ${o.chip.detail}`);
  said('dose site', o.say);
  await o.chip.undo();
  // Review fix 2: "right" is a yes word, so a right-side site is never read out.
  for (const site of ['thigh_right', 'abdomen_right', 'arm_right']) {
    const r = await run(act('log_glp1_dose', { amount: 2.5, unit: 'mg', option: site }));
    said(`dose read-back ${site}`, r.say);
    ok(`dose: ${site} read back without the side`, r.ok && !/\bright\b/i.test(r.say) && db.doses.at(-1).site === site, r.say);
    await r.chip.undo();
  }
  o = await run(act('log_glp1_dose', { amount: 2.5, unit: 'mg' }));
  ok('dose: no site when none said', o.ok && db.doses.at(-1).site === null, o.say);
  await o.chip.undo();
  db.effects[today] = { nausea: 2 };
  o = await run(act('log_side_effect', { name: 'nausea', option: 'none' }));
  ok('side effect: cleared', o.ok && !db.effects[today].nausea && o.say === 'Cleared nausea.', o.say);
  said('side effect clear', o.say);
  ok('side effect: undo puts moderate back', (await o.chip.undo()) === true && db.effects[today].nausea === 2);
  o = await run(act('log_side_effect', { name: 'headache', option: 'none' }));
  ask2('side effect: none logged to clear', o, B2.effectNothing);
  o = await run(act('log_side_effect', { name: 'back pain', option: 'none' }));
  ask2('side effect: not a GLP-1 side effect (review fix 9)', o, B2.effectNotListed);
  said('effect not listed', B2.effectNotListed);
  db.glp1.enabled = false;
  o = await run(act('log_side_effect', { name: 'nausea', option: 'none' }));
  ask2('side effect: GLP-1 mode off', o, B2.effectClearOff);

  // ---------------- Batch 2, wave 2: custom trackers, auto-logging saved meals, the saved supplements.
  for (const k of ['trackerFailed', 'noSavedMeals', 'autologWhich', 'autologChanged', 'supplementGone', 'supplementChanged', 'supplementScreen']) said(`B2 text ${k}`, B2[k]);
  // Custom tracker.
  o = await run(act('create_tracker', { name: 'grip strength', text: 'kg' }));
  ok('tracker: an existing one is said, with no Undo', o.ok && !o.chip && o.say === 'You already have a Grip strength tracker.', o.say);
  o = await run(act('create_tracker', { name: 'vertical jump', text: 'cm' }));
  const jump = db.custom.find((c) => c.label === 'Vertical jump');
  ok('tracker: made', o.ok && jump && jump.unit === 'cm' && o.say === 'Made a Vertical jump tracker in cm.', o.say);
  said('tracker', o.say);
  const jumpUndo = o.chip.undo;
  db.trackers.push({ id: id(), tracker: jump.id, day: today, value: 60, value2: null, text: null, timestamp: Date.now(), source: null });
  ok('tracker: undo leaves one with readings', (await jumpUndo()) === false && db.custom.some((c) => c.id === jump.id) && db.trackers.some((t) => t.tracker === jump.id));
  db.trackers = db.trackers.filter((t) => t.tracker !== jump.id);
  ok('tracker: undo removes it once it has none', (await jumpUndo()) === true && !db.custom.some((c) => c.id === jump.id));

  // Auto-log a saved meal: switching on asks first.
  db.saved = [{ id: 501, name: 'Protein shake', items: [food('Whey', 30, 120)], defaultCategory: 'breakfast', createdAt: 1 }];
  db.autolog = { rules: [], lastRunDay: today, lastRunMealIds: [] };
  o = await run(act('set_autolog', { targetId: 'saved-501' }));
  ok('autolog: asks first', o.ok && o.pending && o.pending.question === 'Log Protein shake at breakfast automatically every day?', o.pending && o.pending.question);
  said('autolog question', o.pending.question);
  r2 = await o.pending.run();
  ok('autolog: a yes saves the rule (starts tomorrow: today already ran)', r2.ok && db.autolog.rules.length === 1 && db.autolog.rules[0].weekdays.join(',') === '0,1,2,3,4,5,6' && r2.say === 'Protein shake will log at breakfast automatically every day, starting tomorrow.', r2.say);
  said('autolog', r2.say);
  ok('autolog: undo', (await r2.chip.undo()) === true && db.autolog.rules.length === 0);
  o = await run(act('set_autolog', { name: 'protein shake', meal: 'snack', days: 'weekdays' }));
  ok('autolog: a meal and weekdays', o.pending && o.pending.question === 'Log Protein shake at snacks automatically on weekdays?', o.pending && o.pending.question);
  db.autolog.rules = [{ savedMealId: 999, category: 'lunch', weekdays: [1] }]; // changed on the Saved panel since
  r2 = await o.pending.run();
  ok('autolog: changed since is left', !r2.ok && r2.say === B2.autologChanged && db.autolog.rules.length === 1, r2.say);
  db.autolog.rules = [{ savedMealId: 501, category: 'breakfast', weekdays: [0, 1, 2, 3, 4, 5, 6] }];
  o = await run(act('set_autolog', { name: 'protein shake', on: false }));
  ok('autolog off: at once', o.ok && !o.pending && db.autolog.rules.length === 0 && o.say === "Protein shake won't log automatically any more.", o.say);
  ok('autolog off: undo', (await o.chip.undo()) === true && db.autolog.rules.length === 1);
  o = await run(act('set_autolog', { name: 'pizza' }));
  ok('autolog: an unknown saved meal', !o.ok && o.say === "I can't find a saved meal called pizza.", o.say);

  // Supplements: the daily switch at once; delete and add ask first.
  db.supps = [{ id: 601, name: 'Creatine', serving: '5 g', item: { name: 'Creatine', estimated_grams: 1, calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0, supplement: {} }, daily: false, createdAt: 3 }];
  o = await run(act('edit_supplement', { option: 'daily_on', name: 'creatine' }));
  ok('supp: daily on', o.ok && db.supps[0].daily === true && o.say === 'Creatine will log every day.', o.say);
  said('supp daily', o.say);
  ok('supp: daily undo', (await o.chip.undo()) === true && db.supps[0].daily === false);
  o = await run(act('edit_supplement', { option: 'daily_off', targetId: 'supp-601' }));
  ok('supp: already not daily', o.ok && !o.changed && o.say === "Creatine isn't set to log every day.", o.say);
  o = await run(act('edit_supplement', { option: 'delete', name: 'creatine' }));
  ok('supp delete: asks first', o.pending && o.pending.question === 'Delete the Creatine supplement? What you logged stays in your log.', o.pending && o.pending.question);
  said('supp delete question', o.pending.question);
  r2 = await o.pending.run();
  ok('supp delete: a yes deletes it', r2.ok && !db.supps.length, r2.say);
  ok('supp delete: undo, same id', (await r2.chip.undo()) === true && db.supps.some((x) => x.id === 601 && x.serving === '5 g'));
  o = await run(act('edit_supplement', { option: 'add', name: 'vitamin D3', text: 'vitamin D 1000 IU, zinc 15 mg' }));
  ok('supp add: asks first with what was heard', o.pending && o.pending.question === 'Save Vitamin D3 as a supplement with vitamin D 1,000 IU and zinc 15 milligrams?', o.pending && o.pending.question);
  said('supp add question', o.pending.question);
  r2 = await o.pending.run();
  const vd3 = db.supps.find((x) => x.name === 'Vitamin D3');
  ok('supp add: saved with app amounts (1000 IU = 25 µg)', r2.ok && vd3 && vd3.item.micros && vd3.item.micros.vitamin_d_ug === 25 && vd3.item.micros.zinc_mg === 15 && r2.say === "Saved Vitamin D3. It's on your Supplements screen.", JSON.stringify(vd3 && vd3.item.micros));
  ok('supp add: undo removes it', (await r2.chip.undo()) === true && !db.supps.some((x) => x.name === 'Vitamin D3'));
  o = await run(act('edit_supplement', { option: 'add', name: 'multivitamin', text: 'vitamin A 900 mcg' }));
  ok('supp add: vitamin A goes to the screen', !o.ok && o.say === B2.supplementScreen, o.say);
  o = await run(act('edit_supplement', { option: 'add', name: 'creatine', text: '5 grams' }));
  ok('supp add: an existing name', !o.ok && o.say === 'You already have Creatine saved.', o.say);
  o = await run(act('edit_supplement', { option: 'add', name: 'ashwagandha', text: '600 mg' }));
  ok('supp add: only an amount is the serving', o.pending && o.pending.question === 'Save Ashwagandha as a supplement, 600 mg a serving?', o.pending && o.pending.question);
  // Review fixes 4 and 7: amounts read back as said, thousands commas, names with "and", B vitamins, a name then its serving.
  const ask3 = async (n, text, want) => { const r = await run(act('edit_supplement', { option: 'add', name: n, text })); ok(`supp add: ${text}`, r.pending && r.pending.question === want, r.pending ? r.pending.question : r.say); if (r.pending) said(`supp q ${text}`, r.pending.question); return r; };
  await ask3('multi', 'vitamin B12 2.4 mcg, copper 0.9 mg', 'Save Multi as a supplement with vitamin B12 2.4 micrograms and copper 0.9 milligrams?');
  await ask3('sunshine', 'vitamin D 1,000 IU', 'Save Sunshine as a supplement with vitamin D 1,000 IU?');
  await ask3('fish oil', 'EPA and DHA 1000 mg', 'Save Fish oil as a supplement with omega-3 1,000 milligrams?');
  await ask3('b complex', 'vitamin B2 1.3 mg and B3 16 mg', 'Save B complex as a supplement with riboflavin 1.3 milligrams and niacin 16 milligrams?');
  await ask3('zinc plus', 'zinc 15 mg and B12 500 mcg', 'Save Zinc plus as a supplement with zinc 15 milligrams and vitamin B12 500 micrograms?');
  await ask3('beta alanine', 'beta alanine, 3.2 grams', 'Save Beta alanine as a supplement, 3.2 g a serving?');
  o = await run(act('edit_supplement', { option: 'add', name: 'biotin', text: 'vitamin B7 30 mcg' }));
  ok('supp add: biotin is not tracked (never vitamin A)', !o.ok && o.say === "I can't track vitamin b7 as a nutrient yet. You can enter it on the Supplements screen.", o.say);
  o = await run(act('edit_supplement', { option: 'add', name: 'stack', text: 'turmeric 500 mg' }));
  ok('supp add: a nutrient the app cannot track', !o.ok && o.say === "I can't track turmeric as a nutrient yet. You can enter it on the Supplements screen.", o.say);
  said('supp add untracked', o.say);

  // ---------------- Batch 2, wave 3: plan the week with AI, and a meal idea on a card.
  for (const k of ['weekFull', 'nextWeekFull', 'weekNothing', 'suggestNothing']) said(`B2 text ${k}`, B2[k]);
  db.plan = [];
  const wdow = (() => { const [y, m, dd] = today.split('-').map(Number); const js = new Date(y, m - 1, dd).getDay(); return js === 0 ? 7 : js; })();
  const daysLeft = 8 - wdow; // today to Sunday
  const sig = new AbortController().signal;
  o = await A.executeAction(act('plan_week'), { ...env, profile: { ...env.profile, calorieTarget: 2400, proteinTarget: 150 }, signal: sig }, null);
  ok('week: planned the empty days left this week (made-up options left out)', o.ok && db.plan.length === daysLeft && db.plan.every((p) => p.title === 'Protein shake' && p.category === 'lunch'), `${o.say} ${db.plan.length} vs ${daysLeft}`);
  ok('week: the turn signal and the calorie target reach the planner', seen.week.signal === sig && seen.week.targets.calories === 2400 && seen.week.labels.length === daysLeft);
  ok('week: read back, planner opens underneath', o.say.startsWith(`Planned ${daysLeft} meal${daysLeft === 1 ? '' : 's'} across ${daysLeft} day`) && o.navigate === '/planner', o.say);
  said('week', o.say);
  const weekUndo = o.chip.undo;
  o = await run(act('plan_week'));
  ok('week: nothing left to plan', !o.ok && o.say === B2.weekFull, o.say);
  db.plan[0].loggedId = 4242; // one was logged since
  ok('week: undo after one was logged is left', (await weekUndo()) === false && db.plan.length === daysLeft);
  db.plan[0].loggedId = null;
  ok('week: undo removes what it planned', (await weekUndo()) === true && db.plan.length === 0);
  o = await run(act('plan_week', { option: 'next_week' }));
  ok('week: next week is Monday to Sunday', o.ok && db.plan.length === 7, o.say);
  await o.chip.undo();
  db.weekThrows = Object.assign(new Error('x'), { name: 'AbortError' });
  o = await run(act('plan_week'));
  ok('week: a planner failure is spoken, nothing written', !o.ok && o.say === 'That took too long.' && db.plan.length === 0, o.say);
  db.weekThrows = null;
  // Review risk: stopped while writing, what was written goes again (nothing is left without its Undo).
  const stopper = new AbortController();
  const realAdd = fakes['./planner'].addPlanEntry;
  let adds = 0;
  V['./planner'].addPlanEntry = async (...args) => { const i = await realAdd(...args); if (++adds === 2) stopper.abort(); return i; };
  // Next week (always 7 days), so the abort lands part-way on any weekday: this week has only 2 days left on a Saturday.
  o = await A.executeAction(act('plan_week', { option: 'next_week' }), { ...env, profile: { ...env.profile, calorieTarget: 2400, proteinTarget: 150 }, signal: stopper.signal }, null);
  V['./planner'].addPlanEntry = realAdd;
  ok('week: an abort part-way takes back what it wrote', !o.ok && o.say === 'That took too long.' && db.plan.length === 0 && adds === 2, `${o.say} plan=${db.plan.length} adds=${adds}`);

  // A meal idea on a food card (real options only; free-text ideas and the coach's reasons are never read out).
  db.suggestions = [
    { title: 'Shake and fries', why: 'Okay, yes, this fits.', components: [{ source: 'option', id: 'saved-501', count: 1 }, { source: 'idea', id: 'a banana', count: 1 }] },
    { title: 'Ideas only', why: '', components: [{ source: 'idea', id: 'an apple', count: 1 }] },
    { title: 'Double shake', why: '', components: [{ source: 'option', id: 'saved-501', count: 2 }] },
  ];
  o = await run(act('suggest_meal', { meal: 'dinner' }));
  ok('suggest: the best idea waits on a food card', o.ok && o.pending && o.pending.kind === 'food' && o.pending.meal === 'dinner' && o.pending.analysis.items.length === 1 && o.pending.source === 'manual', JSON.stringify(o.pending && o.pending.analysis));
  ok('suggest: read back with another idea, never the reason', o.say === "Here's an idea for dinner: Shake and fries, 120 calories, 5 grams protein. Other ideas: Double shake." || (/^Here's an idea for dinner: Shake and fries/.test(o.say) && /Other ideas: Double shake\.$/.test(o.say) && !/Okay|yes/.test(o.say)), o.say);
  said('suggest', o.say);
  ok('suggest: asked for the meal', /They want ideas for dinner\./.test(seen.suggest.context));
  db.suggestions = [{ title: 'Ideas only', why: '', components: [{ source: 'idea', id: 'an apple', count: 1 }] }];
  o = await run(act('suggest_meal'));
  ok('suggest: nothing loggable', !o.ok && o.say === B2.suggestNothing, o.say);

  // ---------------- Batch 2b: the usual fast (the teen limit is inside setUsualFastProtocol), the panel, Health Connect.
  for (const k of ['panelNoSetter', 'hcAndroidOnly', 'hcUnavailable', 'hcNotConnected', 'hcSynced']) said(`B2b text ${k}`, B2[k]);
  const realGetDefault = V['./fasting'].getDefaultProtocol;
  V['./fasting'].getDefaultProtocol = async () => realFasting.FAST_PROTOCOLS.find((p) => p.id === db.kv['macrosnap.fastingProtocol']) ?? realFasting.FAST_PROTOCOLS[2];
  db.kv['macrosnap.fastingProtocol'] = '16:8';
  o = await run(act('set_fast_protocol', { option: '18:6' })); // env.profile.age is 17
  ok('usual fast: 18:6 refused for a 17-year-old, with the screen\'s teen words', !o.ok && o.say === AT.teenFast && db.kv['macrosnap.fastingProtocol'] === '16:8', o.say);
  o = await run(act('set_fast_protocol', { option: '14:10' }));
  ok('usual fast: 14:10 set', o.ok && db.kv['macrosnap.fastingProtocol'] === '14:10' && o.say === '14:10 is now your usual fast.', o.say);
  said('usual fast', o.say);
  ok('usual fast: undo puts 16:8 back', (await o.chip.undo()) === true && db.kv['macrosnap.fastingProtocol'] === '16:8');
  o = await run(act('set_fast_protocol', { option: '16:8' }));
  ok('usual fast: already', o.ok && !o.changed && o.say === '16:8 is already your usual fast.', o.say);
  o = await A.executeAction(act('set_fast_protocol', { option: '18:6' }), { ...env, profile: { ...env.profile, age: 30 } }, null);
  ok('usual fast: 18:6 for an adult', o.ok && db.kv['macrosnap.fastingProtocol'] === '18:6', o.say);
  db.kv['macrosnap.fastingProtocol'] = '16:8';
  V['./fasting'].getDefaultProtocol = realGetDefault;
  let panel = false;
  const panelEnv = { ...env, hardcore: false, setHardcoreMode: async (on) => { panel = on; } };
  o = await A.executeAction(act('set_nutrient_panel', { on: true }), panelEnv, null);
  ok('panel: on', o.ok && panel === true && o.say === 'The full vitamin and mineral panel is on, on Today.', o.say);
  said('panel', o.say);
  await o.chip.undo();
  ok('panel: undo', panel === false);
  o = await A.executeAction(act('set_nutrient_panel', { on: false }), panelEnv, null);
  ok('panel: already off', o.ok && !o.changed && o.say === 'The full vitamin and mineral panel is already off.', o.say);
  o = await run(act('set_nutrient_panel', { on: true }));
  ok('panel: no setter in the env', !o.ok && o.say === B2.panelNoSetter, o.say);
  o = await run(act('health_sync'));
  ok('health sync: the web build says Android only', !o.ok && o.say === B2.hcAndroidOnly, o.say);

  // ================================================================ batch 3, writer A (docs/voice/BATCH3.md section 3)
  // The executor runs directly, so each action carries what normalisePlan would have kept.
  {
    const M3 = require(path.join(LIB, 'assistantActions.ts'));
    const B3 = ['copySupplement', 'massHow', 'massMenu', 'massNoWeights', 'massTooMuch', 'massTooLittle', 'servingsHow', 'mealChanged', 'removeWhich', 'moveWhere', 'testWeb', 'testOff', 'testSent', 'coachChatEmpty', 'coachCleared', 'bubbleWhich', 'bubbleMoved', 'bubbleThere'];
    for (const k of B3) {
      ok(`B3 text ${k} exists`, typeof AT[k] === 'string' && AT[k].length > 0);
      said(`B3 text ${k}`, AT[k]);
    }
    ok('B3: the fixed sentences are statements', B3.every((k) => !AT[k].includes('?')));
    viewed = today;
    db.meals = [];
    db.saved = [];
    db.recipes = [];
    const last = () => db.meals.reduce((x, y) => (y.id > x.id ? y : x));
    let q;
    let r;

    // --- copy_meals: one earlier entry (a meal- id, or its title over the last 14 days, newest first)
    const bowlItems = [
      food('Chicken', 200, 330, { micros: { iron_mg: 1.2, zinc_mg: 2 }, microSource: 'usda', usda_query: 'chicken breast, roasted', usda_parts: [[171477, 200]] }),
      food('Rice', 180, 310, { sugar_g: 0.1, sodium_mg: 4 }),
    ];
    const bowlId = await logged(yday, 12, 30, 'lunch', 'Chicken bowl', bowlItems, { source: 'ai', confidence: 0.7, photoUri: 'file:///bowl.jpg' });
    const cEnv = turnEnv();
    let n0 = db.meals.length;
    o = await runIn(cEnv, act('copy_meals', { targetId: `meal-${bowlId}` }));
    wrote('copy one by id', o);
    let copyRow = last();
    ok('copy one: a new row with the same foods exactly (micros, microSource, usda_query, usda_parts kept)', db.meals.length === n0 + 1 && copyRow.id !== bowlId && JSON.stringify(copyRow.items) === JSON.stringify(bowlItems), JSON.stringify(copyRow));
    ok('copy one: title, source and confidence kept, no photo, its own slot, today', copyRow.title === 'Chicken bowl' && copyRow.source === 'ai' && copyRow.confidence === 0.7 && copyRow.photoUri === null && copyRow.category === 'lunch' && copyRow.day === today, JSON.stringify(copyRow));
    ok('copy one: the read-back', o.say === 'Logged Chicken bowl again for lunch today, 640 calories.', o.say);
    ok("copy one: logSaved's chip", o.chip.kind === 'food' && o.chip.title === 'Logged Chicken bowl' && o.chip.detail === '640 kcal · Lunch', JSON.stringify(o.chip));
    ok('copy one: keyed in the turn', cEnv.createdThisTurn.has(`meal:${copyRow.id}`) && cEnv.createdThisTurn.size === 1, JSON.stringify([...cEnv.createdThisTurn]));
    await o.chip.undo();
    ok('copy one: Undo deletes the copy only', !db.meals.some((m) => m.id === copyRow.id) && !!rowOf(bowlId) && db.meals.length === n0);
    o = await run(act('copy_meals', { name: 'chicken bowl', meal: 'dinner', day: 'tomorrow' }));
    wrote('copy one by title', o);
    copyRow = last();
    ok('copy one by title: the slot and day said', copyRow.title === 'Chicken bowl' && copyRow.category === 'dinner' && copyRow.day === addDays(today, 1) && o.say === 'Logged Chicken bowl again for dinner tomorrow, 640 calories.' && o.chip.detail === '640 kcal · Dinner · tomorrow', `${o.say} | ${JSON.stringify(o.chip)}`);
    await o.chip.undo();
    // Newest first: a title logged on 7 days is matched among its latest entries (bestMatch keeps five).
    for (let d = 7; d >= 1; d--) await logged(addDays(today, -d), 9, 0, 'breakfast', 'Oat latte', [food('Oat latte', 300 + d, 120 + d)]);
    o = await run(act('copy_meals', { name: 'oat latte' }));
    copyRow = last();
    ok("copy one by title: the latest of a title logged every day (yesterday's)", o.ok && copyRow.items[0].estimated_grams === 301 && copyRow.day === today && o.say === 'Logged Oat latte again for breakfast today, 121 calories.', `${o.say} | ${JSON.stringify(copyRow.items)}`);
    await o.chip.undo();
    o = await run(act('copy_meals', { name: 'oat latte', fromDay: addDays(today, -4) }));
    copyRow = last();
    ok("copy one by title and from_day: that day's entry", o.ok && copyRow.items[0].estimated_grams === 304 && copyRow.day === today, `${o.say} | ${JSON.stringify(copyRow.items)}`);
    await o.chip.undo();
    o = await run(act('copy_meals', { name: 'chicken bowl', fromDay: addDays(today, -3) }));
    refused('copy one: not on the day said', o, `I can't find chicken bowl logged on ${dayWordFor(addDays(today, -3))}.`);
    await logged(addDays(today, -20), 18, 0, 'dinner', 'Lentil soup', [food('Lentil soup', 400, 360)]);
    o = await run(act('copy_meals', { name: 'lentil soup' }));
    refused('copy one: a title only older than 2 weeks', o, "I can't find lentil soup logged in the last 2 weeks.");
    o = await run(act('copy_meals', { name: 'lentil soup', fromDay: addDays(today, -20) }));
    ok('copy one: an older entry by its day', o.ok && last().title === 'Lentil soup' && last().day === today, o.say);
    await o.chip.undo();
    // Coordinator's case: no from_day, the entry is today's -> copied (never read as the old "copy a day to itself").
    await logged(today, 10, 0, 'snack', 'Green tea', [food('Green tea', 250, 2)]);
    o = await run(act('copy_meals', { name: 'green tea' }));
    wrote('copy one of today', o);
    ok('copy one of today: copied again today, no copy-to question', o.say === 'Logged Green tea again for snacks today, 2 calories.' && db.meals.filter((m) => m.title === 'Green tea' && m.day === today).length === 2, o.say);
    await o.chip.undo();
    await logged(addDays(today, -2), 13, 0, 'lunch', 'Chicken wrap', [food('Wrap', 200, 450)]);
    await logged(addDays(today, -2), 19, 0, 'dinner', 'Chicken salad', [food('Salad', 300, 350)]);
    n0 = db.meals.length;
    o = await run(act('copy_meals', { name: 'chicken' }));
    refused('copy one: near titles -> which one', o);
    ok('copy one: the question names them', /^Which one did you mean: /.test(o.say) && /Chicken wrap/.test(o.say) && /Chicken salad/.test(o.say) && db.meals.length === n0, o.say);
    const vitD = await logged(yday, 8, 0, 'supplements', 'Vitamin D', [food('Vitamin D', 1, 0, { supplement: {} })], { source: 'supplement' });
    o = await run(act('copy_meals', { targetId: `meal-${vitD}` }));
    refused('copy one: a supplement entry by id', o, AT.copySupplement);
    o = await run(act('copy_meals', { name: 'vitamin d' }));
    refused('copy one: a supplement entry by title', o, AT.copySupplement);
    o = await run(act('copy_meals', { targetId: 'meal-99999' }));
    refused('copy one: an id deleted since', o, AT.alreadyGone);
    o = await run(act('copy_meals', { targetId: `meal-${bowlId}`, day: addDays(today, 31) }));
    refused('copy one: too far ahead', o, AT.tooFarAhead);
    ok('copy one: the refusals wrote nothing', db.meals.length === n0 + 1);
    // Without a meal- id or a name: the whole-day copy as before (supplements skipped).
    o = await run(act('copy_meals', { fromDay: 'yesterday' }));
    ok('copy a day: unchanged', o.ok && o.say === 'Copied 2 meals from yesterday, 761 calories.', o.say);
    await o.chip.undo();

    // --- log_saved with a weight (saved meals, recipes, recent foods)
    db.meals = [];
    db.saved.push({ id: 801, name: 'Overnight oats', items: [food('Oats', 80, 300, { micros: { iron_mg: 2.4 } }), food('Milk', 160, 100)], defaultCategory: 'breakfast', createdAt: 9 });
    db.recipes.push({ id: 802, name: 'Chili', servings: 4, items: [food('Chili pot', 2000, 2000)], createdAt: 9 });
    db.saved.push({ id: 803, name: 'Mystery mix', items: [food('Mix', 0, 200)], defaultCategory: 'snack', createdAt: 9 });
    db.recipes.push({ id: 804, name: 'Stew', servings: 2, items: [food('Stew pot', 0, 900)], createdAt: 9 });
    const oatsMeal = copy(db.saved.find((s) => s.id === 801));
    const chiliR = copy(db.recipes.find((x) => x.id === 802));
    const mEnv = turnEnv();
    o = await runIn(mEnv, act('log_saved', { name: 'overnight oats', amount: 200, unit: 'g', meal: 'breakfast' }));
    wrote('mass saved meal', o);
    let mrow = last();
    const want1 = oatsMeal.items.map((it) => ({ ...scaleItem(it, 200 / 240), name: `0.83 × ${it.name}` }));
    const kcal1 = Math.round(sumItems(want1).calories);
    ok("mass saved meal: every item scaleItem'd by grams ÷ serving grams, logSaved's names for 0.83 servings", JSON.stringify(mrow.items) === JSON.stringify(want1) && mrow.title === 'Overnight oats' && mrow.category === 'breakfast' && mrow.day === today, JSON.stringify(mrow));
    ok('mass saved meal: read back with the grams', o.say === `Logged 200 grams of Overnight oats to breakfast, ${kcal1} calories.`, o.say);
    ok("mass saved meal: logSaved's chip, keyed in the turn", o.chip.title === 'Logged Overnight oats' && o.chip.detail === `${kcal1} kcal · Breakfast` && mEnv.createdThisTurn.has(`meal:${mrow.id}`), JSON.stringify(o.chip));
    await o.chip.undo();
    ok('mass saved meal: Undo deletes it', !db.meals.some((m) => m.id === mrow.id));
    o = await run(act('log_saved', { targetId: 'recipe-802', amount: 0.75, unit: 'kg', meal: 'dinner' }));
    wrote('mass recipe', o);
    mrow = last();
    const want2 = chiliR.items.map((it) => scaleItem(it, 750 / 2000));
    ok('mass recipe: 750 g of a 4-serving 2 kg pot is 1.5 servings, scaled as the Recipes panel scales', mrow.title === 'Chili (1.5 servings)' && JSON.stringify(mrow.items) === JSON.stringify(want2) && JSON.stringify(want2) === JSON.stringify(real('db.ts').scaleRecipe(chiliR, 1.5)), JSON.stringify(mrow));
    ok('mass recipe: read back', o.say === 'Logged 750 grams of Chili to dinner, 750 calories.', o.say);
    await o.chip.undo();
    o = await run(act('log_saved', { targetId: 'recipe-802', amount: 1, unit: 'lb', meal: 'dinner' }));
    mrow = last();
    ok('mass recipe in pounds: 454 g is 0.91 servings', o.ok && mrow.title === 'Chili (0.91 servings)' && o.say === `Logged 454 grams of Chili to dinner, ${Math.round(sumItems(mrow.items).calories)} calories.`, `${o.say} | ${mrow.title}`);
    await o.chip.undo();
    o = await run(act('log_saved', { targetId: 'recipe-802', amount: 500, unit: 'g', meal: 'dinner' }));
    ok('mass recipe: one serving keeps the plain title', o.ok && last().title === 'Chili', `${o.say} | ${last().title}`);
    await o.chip.undo();
    const banana = food('Banana', 120, 105, { micros: { potassium_mg: 422 } });
    await logged(yday, 15, 0, 'snack', 'Banana', [banana]);
    o = await run(act('log_saved', { name: 'banana', option: 'usual', amount: 5, unit: 'oz', meal: 'snack' }));
    wrote('mass recent food', o);
    mrow = last();
    const want3 = [scaleItem(banana, (5 * 28.349523125) / 120)];
    ok('mass recent food: scaleItem(item, grams ÷ its grams), titled with its name', JSON.stringify(mrow.items) === JSON.stringify(want3) && mrow.title === 'Banana' && mrow.category === 'snack', JSON.stringify(mrow));
    ok('mass recent food: read back', o.say === `Logged ${Math.round(want3[0].estimated_grams)} grams of Banana to snacks, ${want3[0].calories} calories.` && Math.round(want3[0].estimated_grams) === 142, o.say);
    await o.chip.undo();
    n0 = db.meals.length;
    o = await run(act('log_saved', { name: "mcdonald's big mac", amount: 200, unit: 'g' }));
    refused('mass: a menu item', o, AT.massMenu);
    o = await run(act('log_saved', { targetId: 'saved-803', amount: 100, unit: 'g' }));
    refused('mass: a saved meal with no weights', o, AT.massNoWeights);
    o = await run(act('log_saved', { targetId: 'recipe-804', amount: 100, unit: 'g' }));
    refused('mass: a recipe with no weights', o, AT.massNoWeights);
    o = await run(act('log_saved', { targetId: 'saved-801', amount: 5, unit: 'kg' }));
    refused('mass: over 20 servings', o, AT.massTooMuch);
    o = await run(act('log_saved', { targetId: 'saved-801', amount: 10, unit: 'g' }));
    refused('mass: under a twentieth of a serving', o, AT.massTooLittle);
    o = await run(act('log_saved', { targetId: 'saved-801', amount: null, unit: 'g' }));
    refused('mass: no number', o, AT.massHow);
    ok('mass: the refusals logged nothing', db.meals.length === n0);

    // --- edit_meal option servings
    db.meals = [];
    await run(act('log_saved', { targetId: 'recipe-802', amount: 1.5, meal: 'dinner' }));
    const chiliId = last().id;
    let before = rowOf(chiliId);
    o = await run(act('edit_meal', { option: 'servings', targetId: `meal-${chiliId}`, amount: 2 }));
    wrote('servings recipe', o);
    let srow = rowOf(chiliId);
    ok('servings recipe: 1.5 -> 2 scales every item by 2 ÷ 1.5 (id, slot, time kept) and relabels the title', srow.title === 'Chili (2 servings)' && JSON.stringify(srow.items) === JSON.stringify(before.items.map((it) => scaleItem(it, 2 / 1.5))) && srow.category === before.category && srow.timestamp === before.timestamp, JSON.stringify(srow));
    ok('servings recipe: read back', o.say === 'Chili is now 2 servings, 1000 calories.' && Math.round(srow.totals.calories) === 1000, o.say);
    ok('servings recipe: the chip', o.chip.kind === 'food' && o.chip.title === 'Changed Chili (1.5 servings)' && o.chip.detail === '1.5 → 2 servings · 1000 kcal', JSON.stringify(o.chip));
    ok('servings: Undo restores the exact old entry -> true', (await o.chip.undo()) === true && sameCols(rowOf(chiliId), before, MEAL_FIELDS), JSON.stringify(rowOf(chiliId)));
    ok('servings: Undo again finds it changed since -> false', (await o.chip.undo()) === false && sameCols(rowOf(chiliId), before, MEAL_FIELDS));
    await run(act('log_saved', { targetId: 'saved-801', meal: 'breakfast' }));
    const oatsId = last().id;
    before = rowOf(oatsId);
    o = await run(act('edit_meal', { option: 'servings', name: 'overnight oats', amount: 2 }));
    wrote('servings saved meal', o);
    srow = rowOf(oatsId);
    ok("servings saved meal by title: 1 -> 2, items scaled and named as logSaved names 2 servings", JSON.stringify(srow.items) === JSON.stringify(before.items.map((it) => ({ ...scaleItem(it, 2), name: `2 × ${it.name}` }))) && srow.title === 'Overnight oats', JSON.stringify(srow.items));
    ok('servings saved meal: read back', o.say === 'Overnight oats is now 2 servings, 800 calories.', o.say);
    const s2 = await run(act('edit_meal', { option: 'servings', targetId: `meal-${oatsId}`, amount: 1 }));
    srow = rowOf(oatsId);
    ok('servings saved meal: 2 -> 1 reads the 2 back from the names and returns the plain names', s2.ok && s2.say === 'Overnight oats is now 1 serving, 400 calories.' && JSON.stringify(srow.items) === JSON.stringify(before.items), `${s2.say} | ${JSON.stringify(srow.items)}`);
    ok('servings: Undo after a later change -> false, the later change kept', (await o.chip.undo()) === false && JSON.stringify(rowOf(oatsId).items) === JSON.stringify(before.items));
    ok("servings: the later change's Undo still works", (await s2.chip.undo()) === true && rowOf(oatsId).items[0].name === '2 × Oats');
    await run(act('log_saved', { targetId: 'saved-801', amount: 200, unit: 'g', meal: 'snack' }));
    const massId = last().id;
    before = rowOf(massId);
    o = await run(act('edit_meal', { option: 'servings', targetId: `meal-${massId}`, amount: 2 }));
    srow = rowOf(massId);
    ok('servings after a weight: the 0.83 its names say is the current servings (not 1)', o.ok && JSON.stringify(srow.items) === JSON.stringify(before.items.map((it) => ({ ...scaleItem(it, 2 / 0.83), name: it.name.replace('0.83 × ', '2 × ') }))) && o.chip.detail.startsWith('0.83 → 2 servings'), `${o.say} | ${JSON.stringify(srow.items)}`);
    const pastaItems = [food('Pasta', 250, 390), food('Sauce', 150, 120)];
    const pastaId = await logged(today, 19, 30, 'dinner', 'Pasta night', pastaItems);
    o = await run(act('edit_meal', { option: 'servings', targetId: `meal-${pastaId}`, amount: 1.5 }));
    srow = rowOf(pastaId);
    ok('servings with no saved meal or recipe of that name: counted as 1, the title and names kept', o.ok && srow.title === 'Pasta night' && JSON.stringify(srow.items) === JSON.stringify(pastaItems.map((it) => scaleItem(it, 1.5))) && o.say === `Pasta night is now 1.5 servings, ${Math.round(srow.totals.calories)} calories.` && o.chip.detail === `1 → 1.5 servings · ${Math.round(srow.totals.calories)} kcal`, `${o.say} | ${JSON.stringify(o.chip)}`);
    await o.chip.undo();
    const oddId = await logged(today, 7, 0, 'breakfast', 'Overnight oats', [food('Oats', 100, 375), food('Milk', 170, 106)]);
    o = await run(act('edit_meal', { option: 'servings', targetId: `meal-${oddId}`, amount: 2 }));
    srow = rowOf(oddId);
    ok('servings when the grams fit no count of servings within 3%: counted as 1, names kept', o.ok && srow.items.map((i) => i.name).join() === 'Oats,Milk' && srow.items[0].estimated_grams === 200 && o.chip.detail.startsWith('1 → 2 servings'), `${o.say} | ${JSON.stringify(srow.items)}`);
    await o.chip.undo();
    // A recent food or menu item logged at 2 servings: logRecent's "2 × Oats" (its item keeps the bare name).
    const twoId = await logged(today, 8, 30, 'breakfast', '2 × Oats', [food('Oats', 80, 300)]);
    const twoBefore = rowOf(twoId);
    o = await run(act('edit_meal', { option: 'servings', targetId: `meal-${twoId}`, amount: 3 }));
    wrote('servings 2 × Oats', o);
    srow = rowOf(twoId);
    ok('servings of a "2 × Oats" entry: 2 -> 3 scales by 3 ÷ 2 (not 3), the title says 3, the item name stays', o.ok && srow.title === '3 × Oats' && JSON.stringify(srow.items) === JSON.stringify(twoBefore.items.map((it) => scaleItem(it, 3 / 2))) && srow.items[0].estimated_grams === 120 && srow.items[0].name === 'Oats', JSON.stringify(srow));
    ok('servings of a "2 × Oats" entry: the bare name read back, and the chip', o.say === 'Oats is now 3 servings, 450 calories.' && o.chip.title === 'Changed 2 × Oats' && o.chip.detail === '2 → 3 servings · 450 kcal', `${o.say} | ${JSON.stringify(o.chip)}`);
    const twoTo1 = await run(act('edit_meal', { option: 'servings', targetId: `meal-${twoId}`, amount: 1 }));
    srow = rowOf(twoId);
    ok('servings of a "3 × Oats" entry: 3 -> 1 drops the count from the title', twoTo1.ok && srow.title === 'Oats' && srow.items[0].estimated_grams === 40 && twoTo1.say === 'Oats is now 1 serving, 150 calories.', `${twoTo1.say} | ${JSON.stringify(srow)}`);
    ok('servings: the later Undo puts "3 × Oats" back', (await twoTo1.chip.undo()) === true && rowOf(twoId).title === '3 × Oats');
    ok('servings: then the first Undo puts the exact "2 × Oats" entry back', (await o.chip.undo()) === true && sameCols(rowOf(twoId), twoBefore, MEAL_FIELDS), JSON.stringify(rowOf(twoId)));
    o = await run(act('edit_meal', { option: 'servings', targetId: `meal-${twoId}`, amount: 2 }));
    refused('servings: a "2 × Oats" entry is 2 already', o, 'Oats is logged as 2 servings already.');
    // logSaved's labels whose recipe or saved meal is gone (deleted or renamed since): the labels still give the count.
    const soupItems = [food('Lentil soup', 450, 300)];
    const soupId = await logged(today, 12, 0, 'lunch', 'Lentil soup (1.5 servings)', soupItems);
    const soupBefore = rowOf(soupId);
    o = await run(act('edit_meal', { option: 'servings', targetId: `meal-${soupId}`, amount: 3 }));
    wrote('servings, recipe gone', o);
    srow = rowOf(soupId);
    ok('servings when its recipe is gone: 1.5 (the title says) -> 3 scales by 2, the title says 3', srow.title === 'Lentil soup (3 servings)' && JSON.stringify(srow.items) === JSON.stringify(soupItems.map((it) => scaleItem(it, 2))) && o.say === `Lentil soup is now 3 servings, ${Math.round(srow.totals.calories)} calories.` && o.chip.detail.startsWith('1.5 → 3 servings'), `${o.say} | ${JSON.stringify(srow)}`);
    ok('servings, recipe gone: Undo puts the exact entry back', (await o.chip.undo()) === true && sameCols(rowOf(soupId), soupBefore, MEAL_FIELDS));
    const wrapItems = [food('2 × Tortilla', 120, 360), food('2 × Tuna', 100, 200)];
    const wrapId = await logged(today, 13, 0, 'lunch', 'Tuna wrap', wrapItems);
    o = await run(act('edit_meal', { option: 'servings', targetId: `meal-${wrapId}`, amount: 1 }));
    wrote('servings, saved meal gone', o);
    srow = rowOf(wrapId);
    ok('servings when its saved meal is gone: 2 (the names say) -> 1 halves, the plain names back', srow.title === 'Tuna wrap' && JSON.stringify(srow.items) === JSON.stringify(wrapItems.map((it) => ({ ...scaleItem(it, 0.5), name: it.name.replace('2 × ', '') }))) && o.say === 'Tuna wrap is now 1 serving, 280 calories.' && o.chip.detail.startsWith('2 → 1 servings'), `${o.say} | ${JSON.stringify(srow)}`);
    await o.chip.undo();
    o = await run(act('edit_meal', { option: 'servings', targetId: `meal-${chiliId}`, amount: 1.5 }));
    refused('servings: the count it has', o, 'Chili is logged as 1.5 servings already.');
    for (const [label, over] of [['no number', { amount: null }], ['over 10', { amount: 12 }], ['under a quarter', { amount: 0.2 }], ['a mass unit', { amount: 200, unit: 'g' }]]) {
      o = await run(act('edit_meal', { option: 'servings', targetId: `meal-${chiliId}`, ...over }));
      refused(`servings: ${label}`, o, AT.servingsHow);
    }
    const fishId = await logged(today, 8, 0, 'supplements', 'Fish oil', [food('Fish oil', 2, 18, { supplement: {} })], { source: 'supplement' });
    o = await run(act('edit_meal', { option: 'servings', targetId: `meal-${fishId}`, amount: 2 }));
    refused('servings: a supplement entry', o, AT.editSupplement);
    o = await run(act('edit_meal', { option: 'servings', targetId: 'meal-99999', amount: 2 }));
    refused('servings: a meal deleted since', o, AT.alreadyGone);
    before = rowOf(chiliId);
    o = await run(act('edit_meal', { option: 'servings', targetId: `meal-${chiliId}`, amount: 3, meal: 'lunch', day: 'yesterday', time: '08:00' }));
    srow = rowOf(chiliId);
    ok('servings: meal, day and time are ignored (never a move)', o.ok && srow.category === before.category && srow.day === before.day && srow.timestamp === before.timestamp && srow.title === 'Chili (3 servings)', JSON.stringify(srow));
    await o.chip.undo();
    const okChili = await logged(today, 20, 0, 'dinner', 'Okay chili', [food('Chili', 300, 330)]);
    o = await run(act('edit_meal', { option: 'servings', targetId: `meal-${okChili}`, amount: 2 }));
    ok('servings: an awkward title is read out safely, the chip keeps it', o.ok && o.say === `chili is now 2 servings, ${Math.round(rowOf(okChili).totals.calories)} calories.` && o.chip.title === 'Changed Okay chili', o.say);
    said('servings awkward', o.say);

    // --- edit_meal option remove_item (asks first)
    db.meals = [];
    const eggs = food('Eggs', 100, 143, { micros: { choline_mg: 147 } });
    const toast = food('Toast', 32, 80);
    const coffee = food('Coffee', 250, 5);
    const plateTs = at(today, 8, 5, 30) + 7;
    const plateId = await fakes['./db'].addMeal({ category: 'breakfast', title: 'Breakfast plate', items: [eggs, toast, coffee], source: 'ai', confidence: 0.8, photoUri: 'file:///plate.jpg', timestamp: plateTs });
    const plate0 = rowOf(plateId);
    o = await run(act('edit_meal', { option: 'remove_item', targetId: `meal-${plateId}`, text: 'toast', meal: 'dinner', day: 'tomorrow' }));
    q = question('remove item', o);
    ok('remove item: the question', q === 'Take Toast out of Breakfast plate, today?', q);
    ok('remove item: nothing written before the yes', sameCols(rowOf(plateId), plate0, MEAL_FIELDS));
    r = await A.confirmPending(o.pending, env);
    outcome('remove item yes', r, true);
    let prow = rowOf(plateId);
    ok('remove item: the entry without that food; slot, day and time kept (meal/day said are ignored)', JSON.stringify(prow.items) === JSON.stringify([eggs, coffee]) && prow.title === 'Breakfast plate' && prow.category === 'breakfast' && prow.timestamp === plateTs && prow.day === today, JSON.stringify(prow));
    ok('remove item: the read-back', r.say === `Removed Toast from Breakfast plate. It's ${Math.round(prow.totals.calories)} calories now.`, r.say);
    ok('remove item: a "Removed" chip (the controller treats it as a delete)', r.chip.kind === 'food' && r.chip.title === 'Removed Toast from Breakfast plate' && r.chip.detail === `${Math.round(prow.totals.calories)} kcal · Breakfast`, JSON.stringify(r.chip));
    said('remove item chip title', r.chip.title);
    ok('remove item: Undo restores the exact old entry -> true', (await r.chip.undo()) === true && sameCols(rowOf(plateId), plate0, MEAL_FIELDS), JSON.stringify(rowOf(plateId)));
    ok('remove item: Undo again -> false', (await r.chip.undo()) === false && sameCols(rowOf(plateId), plate0, MEAL_FIELDS));
    o = await run(act('edit_meal', { option: 'remove_item', targetId: `meal-${plateId}`, text: 'coffee' }));
    question('remove item 2', o);
    ok('remove item: a no changes nothing', A.cancelPending(o.pending).clearPending === true && sameCols(rowOf(plateId), plate0, MEAL_FIELDS));
    db.meals.find((m) => m.id === plateId).items[0].estimated_grams = 150; // edited on the screen since
    const edited = rowOf(plateId);
    r = await A.confirmPending(o.pending, env);
    outcome('remove item after an edit', r, false);
    ok('remove item: a meal changed since the question is left', r.ok === false && r.say === AT.mealChanged && !r.chip && sameCols(rowOf(plateId), edited, MEAL_FIELDS), JSON.stringify(r));
    db.meals.find((m) => m.id === plateId).items[0].estimated_grams = 100;
    o = await run(act('edit_meal', { option: 'remove_item', targetId: `meal-${plateId}`, text: 'coffee' }));
    db.meals = db.meals.filter((m) => m.id !== plateId);
    r = await A.confirmPending(o.pending, env);
    outcome('remove item after a delete', r, false);
    ok('remove item: a meal deleted since the question', r.say === AT.alreadyGone && !db.meals.some((m) => m.id === plateId));
    await fakes['./db'].restoreMeal(plate0);
    const coffeeOnly = await logged(today, 10, 0, 'snack', 'Coffee', [coffee]);
    o = await run(act('edit_meal', { option: 'remove_item', targetId: `meal-${coffeeOnly}`, text: 'coffee' }));
    refused('remove item: the only food', o, "It's the only food in Coffee. To take it out, delete the whole meal.");
    const ricePlate = await logged(today, 13, 0, 'lunch', 'Rice plate', [food('Brown rice', 150, 170), food('White rice', 150, 195), food('Beans', 100, 120)]);
    o = await run(act('edit_meal', { option: 'remove_item', targetId: `meal-${ricePlate}`, text: 'rice' }));
    refused('remove item: an unclear food -> the statement', o, 'That could be Brown rice or White rice in Rice plate. Say which one to take out, like take Brown rice out of Rice plate.');
    o = await run(act('edit_meal', { option: 'remove_item', targetId: `meal-${ricePlate}`, text: 'quinoa' }));
    refused('remove item: a food not in the meal', o, "I can't find quinoa in Rice plate.");
    o = await run(act('edit_meal', { option: 'remove_item', targetId: `meal-${ricePlate}` }));
    refused('remove item: no food named', o, AT.removeWhich);
    o = await run(act('edit_meal', { option: 'remove_item', text: 'beans' }));
    q = question('remove item by the food alone', o);
    ok('remove item: the meal found by the food in it', q === 'Take Beans out of Rice plate, today?', q);
    A.cancelPending(o.pending);
    await logged(yday, 8, 0, 'breakfast', 'Bagel plate', [food('Bagel', 100, 250), food('Cream cheese', 30, 100)]);
    o = await run(act('edit_meal', { option: 'remove_item', name: 'bagel plate', fromDay: 'yesterday', text: 'cream cheese' }));
    q = question('remove item yesterday', o);
    ok('remove item: the day words for another day', q === 'Take Cream cheese out of Bagel plate, yesterday?', q);
    const stackId = await logged(today, 8, 1, 'breakfast', 'Stack', [food('Creatine', 5, 0, { supplement: {} }), food('Water', 250, 0)]);
    o = await run(act('edit_meal', { option: 'remove_item', targetId: `meal-${stackId}`, text: 'water' }));
    refused('remove item: an entry with a supplement in it', o, AT.editSupplement);

    // --- edit_meal option move_item
    db.meals = [];
    const mvId = await fakes['./db'].addMeal({ category: 'breakfast', title: 'Breakfast plate', items: [eggs, toast, coffee], source: 'ai', confidence: 0.8, photoUri: 'file:///plate.jpg', timestamp: plateTs });
    const mv0 = rowOf(mvId);
    const vEnv = turnEnv();
    o = await runIn(vEnv, act('edit_meal', { option: 'move_item', targetId: `meal-${mvId}`, text: 'coffee', meal: 'snack' }));
    wrote('move item', o);
    let moved = last();
    const rest = rowOf(mvId);
    ok('move item: a new entry with that one food, titled with its name, same source and confidence, no photo, the clock kept', moved.id !== mvId && moved.title === 'Coffee' && JSON.stringify(moved.items) === JSON.stringify([coffee]) && moved.source === 'ai' && moved.confidence === 0.8 && moved.photoUri === null && moved.category === 'snack' && moved.timestamp === plateTs && moved.day === today, JSON.stringify(moved));
    ok('move item: the old entry without it, everything else kept', JSON.stringify(rest.items) === JSON.stringify([eggs, toast]) && rest.title === 'Breakfast plate' && rest.category === 'breakfast' && rest.timestamp === plateTs && rest.photoUri === 'file:///plate.jpg', JSON.stringify(rest));
    ok('move item: the read-back', o.say === 'Moved Coffee to snacks.', o.say);
    ok('move item: the chip', o.chip.kind === 'food' && o.chip.title === 'Moved Coffee' && o.chip.detail === '5 kcal · Snacks', JSON.stringify(o.chip));
    ok('move item: the new entry keyed in the turn', vEnv.createdThisTurn.has(`meal:${moved.id}`) && vEnv.createdThisTurn.size === 1, JSON.stringify([...vEnv.createdThisTurn]));
    ok('move item: Undo deletes the new entry and restores the old one exactly -> true', (await o.chip.undo()) === true && !db.meals.some((m) => m.id === moved.id) && sameCols(rowOf(mvId), mv0, MEAL_FIELDS), JSON.stringify(db.meals));
    ok('move item: Undo again -> false', (await o.chip.undo()) === false && db.meals.length === 1);
    o = await run(act('edit_meal', { option: 'move_item', targetId: `meal-${mvId}`, text: 'toast', day: 'yesterday' }));
    wrote('move item to a day', o);
    moved = last();
    ok('move item to yesterday: the clock kept to the millisecond, its own slot', moved.day === yday && moved.timestamp === at(yday, 8, 5, 30) + 7 && moved.category === 'breakfast' && o.say === 'Moved Toast to yesterday.' && o.chip.detail === '80 kcal · Breakfast · yesterday 8:05 am', `${o.say} | ${JSON.stringify(o.chip)} | ${JSON.stringify(moved)}`);
    db.meals.find((m) => m.id === moved.id).category = 'lunch'; // moved again on the screen since
    ok('move item: Undo after the new entry changed -> false, both kept', (await o.chip.undo()) === false && db.meals.some((m) => m.id === moved.id) && rowOf(mvId).items.length === 2);
    db.meals = db.meals.filter((m) => m.id !== moved.id);
    await fakes['./db'].restoreMealFields(mv0);
    o = await run(act('edit_meal', { option: 'move_item', targetId: `meal-${mvId}`, text: 'eggs', time: '10:30' }));
    moved = last();
    ok('move item to a time', o.ok && moved.timestamp === at(today, 10, 30) && moved.category === 'breakfast' && o.say === 'Moved Eggs to 10:30 am.', `${o.say} | ${JSON.stringify(moved)}`);
    db.meals.find((m) => m.id === mvId).title = 'Toast and coffee'; // renamed since
    ok('move item: Undo after the old entry changed -> false, both kept', (await o.chip.undo()) === false && db.meals.some((m) => m.id === moved.id) && rowOf(mvId).title === 'Toast and coffee');
    db.meals = db.meals.filter((m) => m.id !== moved.id);
    await fakes['./db'].restoreMealFields(mv0);
    o = await run(act('edit_meal', { option: 'move_item', targetId: `meal-${mvId}`, text: 'coffee', meal: 'dinner', day: 'yesterday', time: '19:00' }));
    moved = last();
    ok('move item: slot, day and time together', o.ok && o.say === 'Moved Coffee to dinner yesterday at 7 pm.' && moved.category === 'dinner' && moved.timestamp === at(yday, 19, 0), `${o.say} | ${JSON.stringify(moved)}`);
    await o.chip.undo();
    ok('move item: back as it was', db.meals.length === 1 && sameCols(rowOf(mvId), mv0, MEAL_FIELDS));
    o = await run(act('edit_meal', { option: 'move_item', targetId: `meal-${mvId}`, text: 'coffee', meal: 'breakfast' }));
    refused('move item: where it is already', o, "That's where Coffee is logged already.");
    o = await run(act('edit_meal', { option: 'move_item', targetId: `meal-${mvId}`, text: 'coffee' }));
    refused('move item: no place said', o, AT.moveWhere);
    o = await run(act('edit_meal', { option: 'move_item', targetId: `meal-${mvId}`, meal: 'snack' }));
    refused('move item: no food said', o, AT.moveWhere);
    o = await run(act('edit_meal', { option: 'move_item', targetId: `meal-${mvId}`, text: 'coffee', day: 'in 40 days' }));
    refused('move item: a day that cannot be read', o, AT.whichDay);
    const rp2 = await logged(today, 13, 0, 'lunch', 'Rice plate', [food('Brown rice', 150, 170), food('White rice', 150, 195), food('Beans', 100, 120)]);
    o = await run(act('edit_meal', { option: 'move_item', targetId: `meal-${rp2}`, text: 'rice', meal: 'dinner' }));
    refused('move item: an unclear food -> the statement', o, 'That could be Brown rice or White rice in Rice plate. Say which one and where it goes, like move Brown rice to snacks.');
    o = await run(act('edit_meal', { option: 'move_item', text: 'beans', meal: 'dinner' }));
    ok('move item: the meal found by the food in it', o.ok && o.say === 'Moved Beans to dinner.' && rowOf(rp2).items.length === 2, o.say);
    await o.chip.undo();
    const latteOnly = await logged(today, 15, 0, 'snack', 'Latte', [food('Latte', 350, 190)]);
    o = await run(act('edit_meal', { option: 'move_item', targetId: `meal-${latteOnly}`, text: 'latte', meal: 'breakfast' }));
    wrote('move item, the only food', o);
    ok("move item, the only food: the whole entry moves (same id), as edit_meal's move", o.say === 'Moved Latte to breakfast.' && rowOf(latteOnly).category === 'breakfast' && o.chip.title === 'Changed Latte' && db.meals.filter((m) => m.title === 'Latte').length === 1, `${o.say} | ${JSON.stringify(o.chip)}`);
    ok('move item, the only food: its Undo', (await o.chip.undo()) === true && rowOf(latteOnly).category === 'snack');
    const stack2 = await logged(today, 8, 1, 'breakfast', 'Stack', [food('Creatine', 5, 0, { supplement: {} }), food('Water', 250, 0)]);
    o = await run(act('edit_meal', { option: 'move_item', targetId: `meal-${stack2}`, text: 'water', meal: 'snack' }));
    refused('move item: an entry with a supplement in it', o, AT.editSupplement);

    // --- the new "which food" statements: exported, statements, names made speakable
    ok('B3: which-food builders exported', typeof M3.removeFoodChoice === 'function' && typeof M3.moveFoodChoice === 'function');
    let wf = M3.removeFoodChoice(['Okay oats', 'Right bowl', 'Toast'], 'Okay breakfast');
    ok('removeFoodChoice: awkward names made speakable', wf === 'That could be oats, bowl or Toast in breakfast. Say which one to take out, like take oats out of breakfast.', wf);
    said('removeFoodChoice awkward', wf);
    wf = M3.removeFoodChoice(['Okay', 'Yes'], 'Lunch');
    ok('removeFoodChoice: nothing speakable -> removeWhich', wf === AT.removeWhich, wf);
    wf = M3.moveFoodChoice(['Okay oats', 'Toast'], 'Breakfast');
    ok('moveFoodChoice', wf === 'That could be oats or Toast in Breakfast. Say which one and where it goes, like move oats to snacks.', wf);
    said('moveFoodChoice', wf);

    // --- open_screen export_* (and the new report and nutrients screens)
    o = await run(act('open_screen', { screen: 'export_diary', amount: 30 }));
    ok('export: the diary for 30 days', o.ok && o.navigate === '/export?kind=diary&days=30' && o.chip.kind === 'open' && o.chip.title === 'Opened Food diary CSV' && o.chip.detail === 'Last 30 days' && o.chip.openHref === '/export?kind=diary&days=30' && !o.chip.undo && !o.handOff, JSON.stringify(o));
    o = await run(act('open_screen', { screen: 'export_doctor_pdf' }));
    ok('export: no range, no days param', o.ok && o.navigate === '/export?kind=doctor-pdf' && o.chip.title === 'Opened Health summary PDF' && o.chip.detail === undefined, JSON.stringify(o));
    o = await run(act('open_screen', { screen: 'export_workouts', amount: 45 }));
    ok('export: a range the screen lacks is left off (normalisePlan makes it 30 first)', o.ok && o.navigate === '/export?kind=workouts' && o.chip.detail === undefined, JSON.stringify(o));
    o = await run(act('open_screen', { screen: 'export_health', amount: 365 }));
    ok('export: a year', o.ok && o.navigate === '/export?kind=health&days=365' && o.chip.detail === 'Last 365 days', JSON.stringify(o));
    o = await run(act('open_screen', { screen: 'report_30' }));
    ok('report_30 opens the 30-day report', o.ok && o.navigate === '/report?range=30' && o.chip.title === 'Opened Report, 30 days', JSON.stringify(o));
    o = await run(act('open_screen', { screen: 'nutrients_minerals' }));
    ok('nutrients_minerals opens the minerals', o.ok && o.navigate === '/nutrients?group=minerals' && o.chip.title === 'Opened Minerals', JSON.stringify(o));

    // --- set_reminder option test
    db.permissionAsks = 0;
    db.testsSent = 0;
    const prefs0 = JSON.stringify(db.prefs);
    V['./reminders'].remindersSupported = false;
    o = await run(act('set_reminder', { option: 'test' }));
    V['./reminders'].remindersSupported = true;
    refused('test notification on the web', o, AT.testWeb);
    db.notifyAllowed = false;
    o = await run(act('set_reminder', { option: 'test' }));
    ok('test notification: permission off -> said, an Open chip to Reminders, never asked', o.ok === false && o.say === AT.testOff && !!o.chip && o.chip.kind === 'open' && o.chip.title === 'Reminders' && o.chip.openHref === '/reminders' && !o.chip.undo && !o.changed && db.permissionAsks === 0 && db.testsSent === 0, JSON.stringify(o));
    said('test notification off', o.say);
    db.notifyAllowed = true;
    o = await run(act('set_reminder', { option: 'test', name: 'water', time: '08:00' }));
    ok('test notification: sent, no Undo, no reminder touched', o.ok && o.say === AT.testSent && o.chip.title === 'Test notification sent' && !o.chip.undo && db.testsSent === 1 && db.permissionAsks === 0 && JSON.stringify(db.prefs) === prefs0, JSON.stringify(o));
    said('test notification chip', o.chip.title);

    // --- ask_coach option clear (asks first)
    const msgs = Array.from({ length: 12 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', text: `Message ${i + 1}`, at: 1000 + i }));
    const coachCalls = seen.coach.length;
    db.coach = [];
    o = await run(act('ask_coach', { option: 'clear', text: '' }));
    ok('coach clear: an empty chat is said, nothing asked', o.ok && o.say === AT.coachChatEmpty && !o.pending && !o.chip && !o.changed, JSON.stringify(o));
    db.coach = copy(msgs);
    o = await run(act('ask_coach', { option: 'clear', text: '' }));
    q = question('coach clear', o);
    ok('coach clear: the question counts the messages', q === 'Clear all 12 messages in the coach chat?' && db.coach.length === 12, q);
    ok('coach clear: a no keeps them', A.cancelPending(o.pending).clearPending === true && db.coach.length === 12);
    r = await A.confirmPending(o.pending, env);
    outcome('coach clear yes', r, true);
    ok('coach clear: emptied, with the chip', db.coach.length === 0 && r.ok && r.say === AT.coachCleared && r.chip.kind === 'settings' && r.chip.title === 'Cleared the coach chat' && r.chip.detail === '12 messages', JSON.stringify(r));
    said('coach clear chip', r.chip.title);
    ok('coach clear: Undo puts the messages back exactly -> true', (await r.chip.undo()) === true && JSON.stringify(db.coach) === JSON.stringify(msgs));
    ok('coach clear: Undo again (the chat has messages) -> false', (await r.chip.undo()) === false && db.coach.length === 12);
    o = await run(act('ask_coach', { option: 'clear', text: '' }));
    r = await A.confirmPending(o.pending, env);
    db.coach.push({ role: 'user', text: 'New question', at: 5000 });
    ok('coach clear: Undo after a new message -> false, the new message kept', (await r.chip.undo()) === false && db.coach.length === 1 && db.coach[0].text === 'New question');
    db.coach = [copy(msgs[0])];
    o = await run(act('ask_coach', { option: 'clear', text: '' }));
    q = question('coach clear one', o);
    ok('coach clear: one message', q === 'Clear the one message in the coach chat?', q);
    db.coach.push(copy(msgs[1]));
    r = await A.confirmPending(o.pending, env);
    ok('coach clear: what the chat holds at the yes goes, and comes back with Undo', r.ok && db.coach.length === 0 && r.chip.detail === '2 messages' && (await r.chip.undo()) === true && db.coach.length === 2, JSON.stringify(r));
    o = await run(act('ask_coach', { option: 'clear', text: '' }));
    db.coach = [];
    r = await A.confirmPending(o.pending, env);
    outcome('coach clear after the screen emptied it', r, false);
    ok('coach clear: emptied since -> said, no chip', r.say === AT.coachChatEmpty && !r.chip, JSON.stringify(r));
    ok('coach clear: the coach was never asked', seen.coach.length === coachCalls);

    // --- set_appearance bubble_*
    const BK = 'macrosnap.aiCorner';
    delete db.kv[BK];
    const appearance0 = db.kv['macrosnap.appearance'];
    const theme0 = db.appearance;
    o = await run(act('set_appearance', { option: 'bubble_tl' }));
    wrote('bubble', o);
    ok('bubble: the corner saved where the bubble reads it', db.kv[BK] === 'tl' && o.say === AT.bubbleMoved && o.chip.kind === 'settings' && o.chip.title === 'Moved the AI bubble', JSON.stringify(o));
    said('bubble chip title', o.chip.title);
    ok('bubble: never says the corner words', !/\b(top|bottom|left|right|upper|lower)\b/i.test(`${o.say} ${o.chip.title} ${o.chip.detail ?? ''}`));
    ok('bubble: Undo with no corner saved before removes the key -> true', (await o.chip.undo()) === true && !(BK in db.kv));
    db.kv[BK] = 'bl';
    o = await run(act('set_appearance', { option: 'bubble_tr' }));
    ok('bubble: bottom left to top right', o.ok && db.kv[BK] === 'tr', JSON.stringify(o));
    ok('bubble: Undo puts the old corner back -> true', (await o.chip.undo()) === true && db.kv[BK] === 'bl');
    o = await run(act('set_appearance', { option: 'bubble_br' }));
    db.kv[BK] = 'tl'; // dragged since
    ok('bubble: Undo after it was dragged -> false, the drag kept', (await o.chip.undo()) === false && db.kv[BK] === 'tl');
    o = await run(act('set_appearance', { option: 'bubble_tl' }));
    ok('bubble: already in that corner', o.ok && o.say === AT.bubbleThere && !o.chip && !o.changed && db.kv[BK] === 'tl', JSON.stringify(o));
    delete db.kv[BK];
    o = await run(act('set_appearance', { option: 'bubble_br' }));
    ok('bubble: no saved corner is bottom right', o.ok && o.say === AT.bubbleThere && !o.chip && !(BK in db.kv), JSON.stringify(o));
    o = await run(act('set_appearance', { option: 'bubble_xx' }));
    refused('bubble: not a corner', o, AT.bubbleWhich);
    ok('bubble: the appearance setting untouched', db.kv['macrosnap.appearance'] === appearance0 && db.appearance === theme0);
  }

  console.log(`${pass}/${pass + fail} passed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.log('CRASH', e && e.stack);
  process.exit(1);
});
