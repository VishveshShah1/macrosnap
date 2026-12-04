// Integration check after the writes-6 fix (the weigh-in jump question): a weigh-in said while that day's "That's a big
// change … Should I log 81 kg?" question waits is the answer to it. It saves at once (it is close to the last weigh-in)
// and must settle the old question (clearPending), or the question is asked again and a later yes overwrites the
// corrected number. Questions about another day, or any other question, are left alone.
// Run from macrosnap/:  node e2e/unit.js e2e/review/writes-6-weight-question.test.js
// (assistantActions.ts with in-memory lib fakes, as e2e/review/promises.test.js)
const Module = require('module');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const LIB = path.join(ROOT, 'src/lib');

// Every src/lib request for a faked module resolves to the fake from the start (Node caches lookups per directory).
const NAMES = ['./db', './trackers', './fasting', './glp1', './glucose', './planner', './logging', './supplements', './reminders', './remindersCore', './settings', './kv', './targets', './theme', './nutrientDb', './aiFeatures', './coach', './gymActions', './assistant'];
const V = {};
for (const n of NAMES) {
  const f = `/virtual-w6q${n.slice(1)}.js`;
  V[n] = {};
  require.cache[f] = { id: f, filename: f, loaded: true, exports: V[n], children: [], paths: [] };
}
const resolve0 = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (V[request] && parent && parent.filename && parent.filename.startsWith(LIB + '/')) return `/virtual-w6q${request.slice(1)}.js`;
  return resolve0.call(this, request, parent, ...rest);
};
const real = (m) => require(path.join(LIB, m));
const { dayKey, addDays } = real('day.ts');
const L = real('assistantLogic.ts');

const today = dayKey();
const yday = addDays(today, -1);
const weights = {};
const fakes = {
  './db': {
    getWeightRow: async (d) => weights[d] ?? null,
    getWeights: async (limit = 90) => Object.keys(weights).sort().reverse().slice(0, limit).map((d, i) => ({ id: i + 1, day: d, weightKg: weights[d].weightKg, timestamp: weights[d].timestamp })).reverse(),
    recordWeight: async (kg, d, ts) => { weights[d] = { weightKg: kg, timestamp: ts, source: null }; },
    restoreWeightRow: async (d, row) => { if (row) weights[d] = { ...row }; else delete weights[d]; },
  },
  './trackers': { ...real('trackers.ts') },
  './fasting': { ...real('fasting.ts') },
  './glp1': { ...real('glp1.ts') },
  './glucose': { ...real('glucose.ts') },
  './remindersCore': { ...real('remindersCore.ts') },
  './logging': { timestampForDay: real('logging.ts').timestampForDay },
  './supplements': { ...real('supplements.ts') },
  './reminders': { remindersSupported: true, ensurePermission: async () => true, rescheduleAll: async () => 1 },
  './settings': { APPEARANCE_KEY: 'macrosnap.appearance', getHeightUnit: async () => 'cm' },
  './kv': { kv: { get: async () => null, set: async () => {} } },
  './targets': { getWaterCupMl: async () => 250 },
  './theme': { setAppearance: () => {} },
  './nutrientDb': { loadNutrientDb: async () => ({}) },
  './gymActions': { executeGymAction: async (a) => ({ ok: true, say: `gym ${a.type}` }), prepareGym: async () => {} },
  './assistant': { plannerModule: { spokenError: () => ({ say: 'Error.', openKeys: false, fatal: false }) } },
};
for (const [req, exp] of Object.entries(fakes)) Object.assign(V[req], exp);
const A = require(path.join(LIB, 'assistantActions.ts')).actionsModule;

let pass = 0, fail = 0;
const ok = (n, c, d = '') => { if (c) pass++; else { fail++; console.log(`FAIL ${n}${d ? ' — ' + d : ''}`); } };
const act = (type, over = {}) => ({ type, targetId: null, screen: null, text: null, name: null, meal: null, day: null, fromDay: null, amount: null, amount2: null, unit: null, time: null, on: null, option: null, ...over });
const env = { profile: { age: 30, sex: 'male' }, targets: {}, unit: 'kg', getViewedDay: () => today, pathname: '/', refresh: async () => {}, setUnit: async () => {}, setDay: () => {} };
const run = (a, p = null) => A.executeAction(a, env, p);
/** What the controller keeps as the waiting item: a copy with its turn and spoken time (offerPending). */
const waiting = (p) => ({ ...p, askedTurn: 4, promptSpokenAt: Date.now() });
const reset = () => {
  for (const d of Object.keys(weights)) delete weights[d];
  weights[today] = { weightKg: 72.4, timestamp: Date.now(), source: null };
};

(async () => {
  // The question, as writes-6 built it: a jump of more than 10% asks first and writes nothing.
  reset();
  let o = await run(act('log_weight', { amount: 81 }));
  const q = o.pending;
  ok('precondition: 81 kg against 72.4 kg asks first', o.ok && q && q.kind === 'confirm' && weights[today].weightKg === 72.4, JSON.stringify(o));

  // The correction while it waits: saved, and the question settled.
  o = await run(act('log_weight', { amount: 71.4 }), waiting(q));
  ok('a corrected weigh-in while the question waits saves at once', o.ok && weights[today].weightKg === 71.4 && o.say === 'Logged 71.4 kg, replacing 72.4 kg.', JSON.stringify(o));
  ok('and settles the old question, so it is not asked again', o.clearPending === true && !o.pending, JSON.stringify(o));
  ok('its read-back is echo-safe', !L.hasLocalIntentPhrase(o.say) && !L.hasLocalIntentPhrase(L.forSpeech(o.say)), o.say);
  ok('its Undo still puts back the row it replaced', (await o.chip.undo()) !== false && weights[today].weightKg === 72.4, JSON.stringify(weights[today]));

  // The same correction said in pounds (the question was asked in kilos): still that day's answer.
  reset();
  const q2 = (await run(act('log_weight', { amount: 81 }))).pending;
  o = await run(act('log_weight', { amount: 158, unit: 'lb' }), waiting(q2));
  ok('a correction in the other unit settles it too', o.ok && o.clearPending === true && Math.abs(weights[today].weightKg - 71.67) < 0.01, JSON.stringify(o));

  // A weigh-in for another day leaves today's question waiting.
  reset();
  const q3 = (await run(act('log_weight', { amount: 81 }))).pending;
  o = await run(act('log_weight', { amount: 72.1, day: 'yesterday' }), waiting(q3));
  ok("yesterday's weigh-in saves but leaves today's question", o.ok && weights[yday] && weights[yday].weightKg === 72.1 && !o.clearPending && !o.pending, JSON.stringify(o));

  // Another big jump while it waits is a new question (the controller replaces the old one and says so); no write.
  reset();
  const q4 = (await run(act('log_weight', { amount: 81 }))).pending;
  o = await run(act('log_weight', { amount: 85 }), waiting(q4));
  ok('a second big jump asks again instead of saving', o.ok && o.pending && o.pending.kind === 'confirm' && o.pending.id !== q4.id && weights[today].weightKg === 72.4 && !o.clearPending, JSON.stringify(o));

  // Any other question (a delete) is never settled by a weigh-in.
  reset();
  const del = { kind: 'confirm', id: 'confirm-del-1', question: 'Delete Porridge, 300 calories, from today?', askedTurn: 4, promptSpokenAt: Date.now(), run: async () => ({ ok: true, clearPending: true }) };
  o = await run(act('log_weight', { amount: 72.9 }), del);
  ok('a weigh-in leaves a delete question alone', o.ok && weights[today].weightKg === 72.9 && !o.clearPending, JSON.stringify(o));

  // The yes still saves the number asked about (and settles its own question).
  reset();
  const q5 = (await run(act('log_weight', { amount: 81 }))).pending;
  o = await A.confirmPending(waiting(q5), env);
  ok('control: a yes saves the asked number', o.ok && o.clearPending && weights[today].weightKg === 81, JSON.stringify(o));

  console.log(`${pass}/${pass + fail} passed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.log('FAIL harness error', e && e.stack);
  process.exit(1);
});
