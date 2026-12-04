// Round 5 (high-severity sweep): teen safety. When start_fast gets a length that is not one of the protocols ("start a
// 24 hour fast", "a 12 hour fast"), assistantActions.startFastAction asks ACTION_TEXT.fastWhich BEFORE its under-18
// check, so a 17-year-old hears "Which fast should I start: 13, 14, 16, 18 or 20 hours?": the app itself offers an
// under-18 the 18 and 20 hour fasts its own rule refuses (contract header in assistantTypes.ts: "never suggest ... long
// fasts"; COACH_RULES: "Under-18s: never suggest ... extended fasts"; fasting.tsx warns under-18s above 16 h).
// Nothing over 16 h is ever STARTED (the refusal still holds when they pick 18); what breaks is the suggestion.
// Controls: an under-18 asking for 18 h gets the teen refusal; an adult asking for 24 h still gets a choice of fasts.
// Run from macrosnap/: node e2e/unit.js e2e/review/round5-teen-fast-choices.test.js
// (assistantActions.ts with the in-memory lib fakes of e2e/review/promises.test.js)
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
const env = { profile: { age: 17, sex: 'male' }, targets: {}, unit: 'kg', getViewedDay: () => today, pathname: '/', refresh: async () => {}, setUnit: async () => {}, setDay: () => {} };
const run = (a) => A.executeAction(a, env, null);
// Fast lengths over 16 h the reply mentions, other than the one the person asked for (a fix may well name it: "A 24
// hour fast is too long while you're still growing"). The teen copy itself says "12–14 h" and "14 hour": both fine.
const offeredOver16 = (say, asked) => L.numbersIn(say || '').filter((n) => n > 16 && n <= 72 && n !== asked);

(async () => {
  db.fasts = [];
  // Control: an under-18 asking for a protocol over 16 h is refused with the fasting screen's teen warning.
  env.profile = { age: 17, sex: 'male' };
  let o = await run(act('start_fast', { amount: 18, unit: 'h' }));
  ok('control: under-18 asking for 18 h is refused with the teen warning', !o.ok && /still growing/.test(o.say || '') && db.fasts.length === 0, o.say);

  // The bug: a length that matches no protocol gets the choice list, long fasts included, before the under-18 check.
  for (const hours of [24, 12]) {
    db.fasts = [];
    o = await run(act('start_fast', { amount: hours, unit: 'h' }));
    ok(`under-18 asking for a ${hours} hour fast is offered no fast longer than 16 hours`, offeredOver16(o.say, hours).length === 0, `${o.say} | offers ${JSON.stringify(offeredOver16(o.say, hours))}`);
    ok(`under-18 asking for a ${hours} hour fast: nothing is started`, db.fasts.length === 0, JSON.stringify(db.fasts));
  }

  // Control: an adult asking for 24 h still gets a choice of the protocols (long ones included is fine for adults).
  db.fasts = [];
  env.profile = { age: 30, sex: 'male' };
  o = await run(act('start_fast', { amount: 24, unit: 'h' }));
  ok('control: an adult asking for 24 h is asked which protocol, nothing started', !o.ok && /\?\s*$/.test(o.say || '') && db.fasts.length === 0, o.say);

  console.log(`${pass}/${pass + fail} passed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
