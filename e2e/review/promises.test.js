// Failing checks for what the planner prompt now promises (contract edits of 2026-11-27, before the fix pass):
// water removal, a GLP-1 dose on an earlier day (never a future one), a fast started or ended at a stated time or from
// the last meal (never later than now), show_day staying on the Gym tab, and the new fixed-route screens.
// Run: node e2e/unit.js e2e/review/promises.test.js   (assistantActions.ts with in-memory lib fakes, as e2e/voicecheck/actions.smoke.js)
const Module = require('module');
const path = require('path');
const ROOT = require('path').resolve(__dirname, '../..');
const LIB = path.join(ROOT, 'src/lib');

// Node caches relative lookups per directory, so every src/lib request for a faked module must resolve to the fake
// from the start, and the fakes are filled in before anything that reads them at load time.
const NAMES = ['./db', './trackers', './fasting', './glp1', './glucose', './planner', './logging', './supplements', './reminders', './remindersCore', './settings', './kv', './targets', './theme', './nutrientDb', './aiFeatures', './coach', './gymActions', './assistant'];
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
const db = { meals: [], water: {}, weights: {}, trackers: [], fasts: [], doses: [], effects: {}, plan: [], shopping: [], kv: {}, saved: [], recipes: [], supps: [], prefs: null, glp1: { enabled: false, medication: 'semaglutide', doseMg: 1, doseDay: 1, doseMinutes: 540, startDay: null }, glucose: { enabled: true, unit: 'mmol', preLow: 4, preHigh: 7, postLow: 5, postHigh: 10, carbBudget: {} }, permission: true, rescheduled: 0, nextId: 1 };
const id = () => db.nextId++;
const { sumItems } = real('nutrition.ts');
const fakes = {
  './db': {
    addMeal: async (m) => { const i = id(); const ts = m.timestamp ?? Date.now(); db.meals.push({ id: i, timestamp: ts, day: dayKey(new Date(ts)), category: m.category, photoUri: m.photoUri ?? null, title: m.title, items: m.items, totals: sumItems(m.items), source: m.source, confidence: m.confidence ?? null }); return i; },
    deleteMeal: async (i) => { db.meals = db.meals.filter((m) => m.id !== i); },
    getMealById: async (i) => db.meals.find((m) => m.id === i) ?? null,
    getMealsForDay: async (d) => db.meals.filter((m) => m.day === d).sort((a, b) => a.timestamp - b.timestamp),
    getWater: async (d) => db.water[d] ?? 0,
    addWater: async (d, delta) => { db.water[d] = Math.max(0, (db.water[d] ?? 0) + delta); return db.water[d]; },
    getWeightRow: async (d) => db.weights[d] ?? null,
    recordWeight: async (kg, d, ts) => { db.weights[d] = { weightKg: kg, timestamp: ts, source: null }; },
    restoreWeightRow: async (d, row) => { if (row) db.weights[d] = { ...row }; else delete db.weights[d]; },
    getSavedMeals: async () => db.saved,
    getRecipes: async () => db.recipes,
    scaleRecipe: real('db.ts').scaleRecipe,
    getExercises: async () => [{ id: 17, name: 'Bench Press', kind: 'weight' }, { id: 18, name: 'Squat', kind: 'weight' }],
  },
  './trackers': {
    ...realTrackers,
    allTrackers: async () => [...realTrackers.TRACKERS, { id: 'custom_x', label: 'Grip strength', unit: 'kg', group: 'custom', kind: 'number' }],
    addTrackerEntry: async (e) => { const i = id(); db.trackers.push({ id: i, source: null, ...e }); return i; },
    deleteTrackerEntry: async (i) => { db.trackers = db.trackers.filter((t) => t.id !== i); },
    getEntriesForDay: async (d) => db.trackers.filter((t) => t.day === d),
  },
  './fasting': {
    ...realFasting,
    getActiveFast: async () => db.fasts.find((f) => f.endTs === null) ?? null,
    getDefaultProtocol: async () => realFasting.FAST_PROTOCOLS[2],
    startFast: async (p, ts) => { db.fasts.forEach((f) => { if (f.endTs === null) f.endTs = ts; }); const i = id(); db.fasts.push({ id: i, startTs: ts, endTs: null, targetHours: p.hours, protocol: p.id }); return i; },
    endFast: async (i, ts) => { db.fasts.find((f) => f.id === i).endTs = ts; },
    deleteFast: async (i) => { db.fasts = db.fasts.filter((f) => f.id !== i); },
    reopenFast: async (i) => { if (db.fasts.some((f) => f.endTs === null)) return false; db.fasts.find((f) => f.id === i).endTs = null; return true; },
  },
  './glp1': {
    ...realGlp1,
    getGlp1Settings: async () => db.glp1,
    logDose: async (d) => { const i = id(); db.doses.push({ id: i, ...d }); return i; },
    deleteDose: async (i) => { db.doses = db.doses.filter((d) => d.id !== i); },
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
    addShoppingItem: async (name, amount) => { const i = id(); db.shopping.push({ id: i, name, amount }); return i; },
    deleteShoppingItem: async (i) => { db.shopping = db.shopping.filter((s) => s.id !== i); },
  },
  './logging': {
    timestampForDay: real('logging.ts').timestampForDay,
    logFoods: async (day, category, title, items) => fakes['./db'].addMeal({ category, title, items, source: 'manual', timestamp: real('logging.ts').timestampForDay(day) }),
    copyMealsWithIds: async (from, to, opts) => { const ids = []; for (const m of db.meals.filter((x) => x.day === from)) { if (opts.category && m.category !== opts.category) continue; if (opts.skipSupplements && m.category === 'supplements') continue; ids.push(await fakes['./db'].addMeal({ ...m, timestamp: real('logging.ts').timestampForDay(to) })); } return ids; },
  },
  './supplements': {
    ...real('supplements.ts'),
    getSupplements: async () => db.supps,
    logSupplement: async (s, day, n) => fakes['./db'].addMeal({ category: 'supplements', title: s.name, items: [{ ...s.item, name: s.name }], source: 'supplement', timestamp: real('logging.ts').timestampForDay(day) }),
  },
  './reminders': { remindersSupported: true, ensurePermission: async () => db.permission, rescheduleAll: async () => { db.rescheduled++; return 1; } },
  './remindersCore': { ...realRem, getReminderPrefs: async () => JSON.parse(JSON.stringify(db.prefs ?? { list: realRem.DEFAULT_REMINDERS, fastEnd: true, glp1Dose: false })), saveReminderPrefs: async (p) => { db.prefs = JSON.parse(JSON.stringify(p)); } },
  './settings': { APPEARANCE_KEY: 'macrosnap.appearance', getHeightUnit: async () => db.heightUnit ?? 'cm' },
  './kv': { kv: { get: async (k) => db.kv[k] ?? null, set: async (k, v) => { db.kv[k] = v; } } },
  './targets': { getWaterCupMl: async () => 250 },
  './theme': { setAppearance: (a) => { db.appearance = a; } },
  './nutrientDb': { loadNutrientDb: async () => ({}) },
  './aiFeatures': {
    describeMeal: async (text) => {
      if (/fail/.test(text)) { const e = new Error('x'); e.name = 'AbortError'; throw e; }
      if (/air/.test(text)) return { result: { dish_name: 'Nothing', confidence: 0.2, items: [], notes: 'No food here.' }, warnings: [] };
      if (/butter/.test(text)) return { result: { dish_name: 'Butter block', confidence: 0.5, items: [{ name: 'Butter', estimated_grams: 100, calories: 950, protein_g: 1, carbs_g: 0, fat_g: 100 }], notes: '' }, warnings: [{ itemIndex: 0, level: 'error', message: '"Butter": 9.5 kcal/g is denser than pure fat. Portion or calories are wrong — check this one.' }] };
      return { result: { dish_name: 'Two eggs and toast', confidence: 0.8, items: [{ name: 'Egg', estimated_grams: 100, calories: 143, protein_g: 12.6, carbs_g: 1, fat_g: 9.5, macrosFromUsda: true }, { name: 'Toast', estimated_grams: 32, calories: 80, protein_g: 4, carbs_g: 14, fat_g: 1 }], notes: 'Assumed whole-wheat.' }, warnings: [] };
    },
    fixAnalysis: async ({ items, correction }) => ({ result: { dish_name: 'Three eggs and toast', confidence: 0.8, items: [{ ...items[0], name: 'Eggs', estimated_grams: 150, calories: 215 }, items[1]], notes: `Made it three eggs. That was ${correction}.` }, warnings: [] }),
  },
  './coach': {
    askCoach: async (p, t, q) => [{ role: 'user', text: q, at: 1 }, { role: 'assistant', text: 'Your protein is on track.', at: 2 }],
    suggestionOptions: async () => {
      const m = new Map();
      for (const s of db.saved) m.set(`saved-${s.id}`, { title: s.name, items: s.items, option: {} });
      const { ALL_LIBRARY_ITEMS, libraryItemToFood } = real('foodLibrary.ts');
      ALL_LIBRARY_ITEMS.forEach(({ source, item }, i) => m.set(`lib-${i}`, { title: source.kind === 'restaurant' ? `${source.name} ${item.name}` : item.name, items: [libraryItemToFood(item, 1)], option: {} }));
      return m;
    },
  },
  './gymActions': { executeGymAction: async (a) => ({ ok: true, say: `gym ${a.type}` }), prepareGym: async () => {} },
  './assistant': { plannerModule: { spokenError: (e) => ({ say: e && e.name === 'AbortError' ? 'That took too long.' : 'Error.', openKeys: false, fatal: false }) } },
};
for (const [req, exp] of Object.entries(fakes)) Object.assign(V[req], exp);
const A = require(path.join(LIB, 'assistantActions.ts')).actionsModule;

let pass = 0, fail = 0;
const ok = (n, c, d = '') => { if (c) pass++; else { fail++; console.log(`FAIL ${n}${d ? ' — ' + d : ''}`); } };
const act = (type, over = {}) => ({ type, targetId: null, screen: null, text: null, name: null, meal: null, day: null, fromDay: null, amount: null, amount2: null, unit: null, time: null, on: null, option: null, ...over });
let viewed = today;
const env = { profile: { age: 17, sex: 'male' }, targets: {}, unit: 'kg', getViewedDay: () => viewed, pathname: '/', refresh: async () => {}, setUnit: async (u) => { env.unit = u; }, setDay: (d) => { viewed = d; } };
const run = (a, p = null) => A.executeAction(a, env, p);
const echoSafe = (n, t) => ok(`echo-safe ${n}`, !t || !L.hasLocalIntentPhrase(t), t);

const hhmm = (ms) => { const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const near = (a, b, mins = 2) => typeof a === 'number' && Math.abs(a - b) <= mins * 60_000;

(async () => {
  // --- water: option 'remove' takes water off (never adds), capped at the day's total; Undo puts back exactly that.
  db.water[today] = 750;
  let o = await run(act('add_water', { amount: 1, unit: 'glass', option: 'remove' }));
  ok('remove a glass takes 250 ml off', db.water[today] === 500, `water ${db.water[today]} | ${JSON.stringify(o)}`);
  echoSafe('water removed', o.say);
  if (o.chip && o.chip.undo) await o.chip.undo();
  ok('undo of a removal puts it back', db.water[today] === 750, `water ${db.water[today]}`);
  db.water[today] = 200;
  o = await run(act('add_water', { amount: 500, unit: 'ml', option: 'remove' }));
  ok('removing more than was logged never goes below 0 or adds', db.water[today] >= 0 && db.water[today] <= 200, `water ${db.water[today]}`);
  if (o.chip && o.chip.undo) await o.chip.undo();
  ok('undo after a capped removal restores exactly the earlier total', db.water[today] === 200, `water ${db.water[today]}`);

  // --- GLP-1: a dose taken on an earlier day is filed on that day; a future day is refused.
  db.glp1.enabled = true;
  const yesterday = addDays(today, -1);
  const before = db.doses.length;
  o = await run(act('log_glp1_dose', { amount: 0.5, unit: 'mg', day: 'yesterday' }));
  const dose = db.doses[db.doses.length - 1];
  ok('dose said for yesterday is logged once', db.doses.length === before + 1 && dose && dose.doseMg === 0.5, JSON.stringify(db.doses));
  ok('dose for yesterday is filed on yesterday', dose && typeof dose.timestamp === 'number' && dayKey(new Date(dose.timestamp)) === yesterday, JSON.stringify(dose));
  ok('read-back names the day', o.ok && /yesterday/i.test(o.say || ''), o.say);
  echoSafe('dose yesterday', o.say);
  const n2 = db.doses.length;
  o = await run(act('log_glp1_dose', { amount: 0.5, unit: 'mg', day: 'tomorrow' }));
  ok('a dose for tomorrow is refused', !o.ok && db.doses.length === n2, `${JSON.stringify(o)} doses ${db.doses.length}`);

  // --- fasting: a stated start time (never later than now: a clock time later today means last night), "last meal",
  // and a stated end time (never before the start or after now).
  db.fasts = [];
  const now = Date.now();
  o = await run(act('start_fast', { amount: 16, unit: 'h', time: hhmm(now - 2 * 3600_000) }));
  let f = db.fasts.find((x) => x.endTs === null);
  ok('start_fast at a time 2 h ago starts then', f && near(f.startTs, now - 2 * 3600_000), `${JSON.stringify(f)} | ${o.say}`);
  ok('start_fast with a time is never later than now', f && f.startTs <= Date.now(), JSON.stringify(f));
  echoSafe('fast from a time', o.say);
  if (o.chip && o.chip.undo) await o.chip.undo();
  db.fasts = [];
  // An adult: a fast that began last night (22 h ago) is already past 16 h, which an under-18 may not run (below).
  env.profile = { age: 30, sex: 'male' };
  o = await run(act('start_fast', { amount: 16, unit: 'h', time: hhmm(now + 2 * 3600_000) }));
  f = db.fasts.find((x) => x.endTs === null);
  ok('a clock time later than now means last night', f && near(f.startTs, now + 2 * 3600_000 - 24 * 3600_000), `${JSON.stringify(f)} | ${o.say}`);
  env.profile = { age: 17, sex: 'male' };
  db.fasts = [];
  // Under-18 (fix-review 3): a fast that began 16 or more hours ago is never recorded running, from a stated time or
  // from the last meal; the reply carries the fasting screen's teen warning. (Within 16 h it starts: the 2 h case above.)
  o = await run(act('start_fast', { amount: 16, unit: 'h', time: hhmm(now + 2 * 3600_000) }));
  ok('under-18: a fast that began 22 h ago is not recorded', db.fasts.length === 0, `${JSON.stringify(db.fasts)} | ${o.say}`);
  ok('under-18: it is refused with the teen warning', !o.ok && /16 hours/.test(o.say || '') && /still growing/.test(o.say || ''), o.say);
  echoSafe('teen fast past 16 h', o.say);
  o = await run(act('start_fast', { amount: 14, unit: 'h', time: hhmm(now - 17 * 3600_000) }));
  ok('under-18: that one is the teen refusal too (not the 36 h limit)', !o.ok && /16 hours/.test(o.say || ''), o.say);
  ok('under-18: a 14 h fast that began 17 h ago is not recorded either', db.fasts.length === 0, `${JSON.stringify(db.fasts)} | ${o.say}`);
  const longAgo = now - 17 * 3600_000;
  if (dayKey(new Date(longAgo)) === today) {
    db.meals = db.meals.filter((m) => m.day !== today);
    db.meals.push({ id: id(), timestamp: longAgo, day: today, category: 'breakfast', photoUri: null, title: 'Toast', items: [], totals: sumItems([]), source: 'manual', confidence: null });
    o = await run(act('start_fast', { amount: 16, unit: 'h', text: 'last meal' }));
    ok('under-18: a fast from a last meal 17 h ago is not recorded', db.fasts.length === 0, `${JSON.stringify(db.fasts)} | ${o.say}`);
    db.meals = db.meals.filter((m) => m.day !== today);
  } else console.log('(skipped the under-18 last-meal case: a meal 17 h ago is not today before 17:00)');
  db.fasts = [];
  db.meals = db.meals.filter((m) => m.day !== today);
  const mealTs = now - 3 * 3600_000;
  if (dayKey(new Date(mealTs)) === today) {
    db.meals.push({ id: id(), timestamp: mealTs, day: today, category: 'dinner', photoUri: null, title: 'Pasta', items: [], totals: sumItems([]), source: 'manual', confidence: null });
    o = await run(act('start_fast', { amount: 16, unit: 'h', text: 'last meal' }));
    f = db.fasts.find((x) => x.endTs === null);
    ok('start_fast from the last meal starts at that meal', f && f.startTs === mealTs, `${JSON.stringify(f)} | ${o.say}`);
    db.fasts = [];
  }
  db.meals = db.meals.filter((m) => m.day !== today);
  o = await run(act('start_fast', { amount: 16, unit: 'h', text: 'last meal' }));
  ok('"last meal" with nothing logged today does not start a fast now', !db.fasts.some((x) => x.endTs === null && near(x.startTs, Date.now(), 1)), `${JSON.stringify(db.fasts)} | ${o.say}`);
  db.fasts = [{ id: id(), startTs: now - 10 * 3600_000, endTs: null, targetHours: 16, protocol: '16:8' }];
  o = await run(act('end_fast', { time: hhmm(now - 3600_000) }));
  ok('end_fast at a time 1 h ago ends then', near(db.fasts[0].endTs, now - 3600_000), `${JSON.stringify(db.fasts[0])} | ${o.say}`);
  echoSafe('fast ended at a time', o.say);
  db.fasts = [{ id: id(), startTs: now - 2 * 3600_000, endTs: null, targetHours: 16, protocol: '16:8' }];
  o = await run(act('end_fast', { time: hhmm(now - 5 * 3600_000) }));
  ok('an end time before the fast began is refused', db.fasts[0].endTs === null && !o.ok, `${JSON.stringify(db.fasts[0])} | ${o.say}`);

  // --- show_day on the Gym tab stays on the Gym tab.
  env.pathname = '/workouts';
  viewed = today;
  o = await run(act('show_day', { day: 'yesterday' }));
  ok('show_day switches the day', viewed === yesterday, viewed);
  ok('show_day on the Gym tab does not jump to Today', o.navigate !== '/', String(o.navigate));
  env.pathname = '/';
  viewed = today;

  // --- the new fixed-route screens open exactly their routes.
  for (const [screen, href] of [['add_saved', '/search?mode=saved'], ['add_recipes', '/search?mode=recipes'], ['add_recent', '/search?mode=recent'], ['add_label', '/search?mode=label'], ['planner_shopping', '/planner?tab=shop'], ['coach_suggest', '/coach?tab=suggest'], ['coach_menu', '/coach?tab=menu']]) {
    o = await run(act('open_screen', { screen }));
    ok(`open_screen ${screen}`, o.ok && o.navigate === href, JSON.stringify(o));
  }

  console.log(`${pass}/${pass + fail} passed`);
  process.exit(fail ? 1 : 0);
})();
