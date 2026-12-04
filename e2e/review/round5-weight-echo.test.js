// Review check round5-weight-echo (round 5, last pass before the release APK). Round 4 changed the out-of-range
// weigh-in reply from "Was that 500 pounds?" to "500 kilos doesn't look like a body weight. If you meant 500 pounds,
// say 500 pounds." The answer it tells the person to give, "500 pounds", is two words found in order in that reply, so
// voiceMode.ts handleUtterance takes it for the reply's own echo (assistantLogic.ts isEcho: 2 or more heard words, 80%
// found in order, no time limit) and drops it without a word. The same words said a second time get through
// (lastSpoken is cleared after one drop). The same goes the other way: with pounds set, "30 pounds doesn't look like a
// body weight. If you meant 30 kilos, say 30 kilos." drops "30 kilos". Rewording alone is not enough while the number
// comes before the unit word anywhere in the reply: "500 kilos doesn't look like a body weight. If you meant pounds,
// tell me your weight again with pounds." still drops "500 pounds" (found 2 of 2 in order). The fix needs number-free
// wording or a change to the echo check. The other round-4 unit questions are fine for the usual answers: "80 pounds"
// after "How much was that, in kilos or pounds?" and "7.2 millimoles" or "110 milligrams per decilitre" after the
// glucose question are not echoes. "In milligrams per decilitre, 110" is one (4 of 5 words in order).
//
// What this check does:
//   1. Runs the REAL executor (assistantActions.ts with inert lib fakes, as promises.test.js) for log_weight 500 with
//      kilos set, so the reply is whatever the source says today (a wording fix turns this check green).
//   2. Drives the real voiceMode.ts (the voicemode harness, as round4-filters.test.js): "I weigh 500" gets that reply,
//      spoken; then the person says "500 pounds". It expects that utterance to reach the planner. Today no planner
//      call is made.
// Controls: a differently worded spoken answer ("I meant 500 pounds") reaches the planner after the same reply, and the
// reply's own text coming back through the mic is still ignored (so a fix can't just switch the echo check off).
// Run from macrosnap/: node e2e/unit.js e2e/review/round5-weight-echo.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const Module = require('module');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const LIB = path.join(ROOT, 'src/lib');

// --- 1. The executor's own sentence. Every storage module it imports resolves to an inert fake (as promises.test.js);
// the out-of-range branch answers before any read, so only the weight functions are filled in.
const NAMES = ['./db', './trackers', './fasting', './glp1', './glucose', './planner', './logging', './supplements', './reminders', './remindersCore', './settings', './kv', './targets', './theme', './nutrientDb', './aiFeatures', './coach', './gymActions', './assistant'];
const VF = {};
for (const n of NAMES) {
  const f = `/virtual-round5-weight-echo${n.slice(1)}.js`;
  VF[n] = {};
  require.cache[f] = { id: f, filename: f, loaded: true, exports: VF[n], children: [], paths: [] };
}
const resolve0 = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (VF[request] && parent && parent.filename && parent.filename.startsWith(LIB + '/')) return `/virtual-round5-weight-echo${request.slice(1)}.js`;
  return resolve0.call(this, request, parent, ...rest);
};
Object.assign(VF['./db'], { getWeightRow: async () => null, getWeights: async () => [], recordWeight: async () => {}, restoreWeightRow: async () => {} });
Object.assign(VF['./assistant'], { plannerModule: { spokenError: () => ({ say: 'Error.', openKeys: false, fatal: false }) } });
const realActions = require(path.join(LIB, 'assistantActions.ts')).actionsModule;
// The controller below gets the harness's fakes (voiceMode.ts imports through '@/lib/…', so nothing above leaks in).
Module._resolveFilename = resolve0;

// --- 2. The controller.
const { V, W, ok, tick, waitFor, view, act, end, done } = require('../voicemode/harness');

async function hear(text) {
  const n = W.sessions.length;
  end(text);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

let tooHeavy = null;
/** "I weigh 500" with kilos set: the planner asks for log_weight 500 and the real executor's reply comes back. */
async function weighIn500() {
  W.plans.length = 0;
  W.plans.push({ say: '', actions: [act('log_weight', { amount: 500 })], notes: [] });
  W.execImpl = () => ({ ...tooHeavy });
  await hear('I weigh 500');
  return W.spoken.at(-1) || '';
}

/** After that reply the person says `text`: true when it reached the planner. */
async function answer(text) {
  const calls = W.planCalls.length;
  W.plans.length = 0;
  W.plans.push({ say: '', actions: [act('log_weight', { amount: 500, unit: 'lb' })], notes: [] });
  W.execImpl = () => ({ ok: true, changed: true, say: 'Logged 500 pounds.' });
  await hear(text);
  const reached = W.planCalls.length > calls && W.planCalls.at(-1).input.utterance === text;
  W.plans.length = 0;
  return reached;
}

(async () => {
  const env = { profile: { age: 17, sex: 'male' }, targets: {}, unit: 'kg', getViewedDay: () => '', pathname: '/', refresh: async () => {}, setUnit: async () => {}, setDay: () => {} };
  tooHeavy = await realActions.executeAction(act('log_weight', { amount: 500 }), env, null);
  ok('setup: the executor answers 500 with kilos set with its out-of-range reply', !tooHeavy.ok && /body weight/.test(tooHeavy.say || ''), tooHeavy);

  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);

  let spoken = await weighIn500();
  ok('setup: that reply is spoken', spoken.includes(tooHeavy.say), spoken);
  // The finding: the answer the reply asks for is dropped as the reply's own echo.
  ok('the person\'s "500 pounds" after that reply reaches the planner (not dropped as an echo)', await answer('500 pounds'), { reply: spoken, planCalls: W.planCalls.map((c) => c.input.utterance) });

  // Control: the same answer in other words, after the same reply, reaches the planner (the wiring works).
  spoken = await weighIn500();
  ok('control: "I meant 500 pounds" after that reply reaches the planner', await answer('I meant 500 pounds'), { reply: spoken, planCalls: W.planCalls.map((c) => c.input.utterance) });

  // Control: the reply itself coming back through the mic is still ignored.
  spoken = await weighIn500();
  ok('control: the reply\'s own words coming back are still ignored', !(await answer(tooHeavy.say)), { reply: spoken, planCalls: W.planCalls.map((c) => c.input.utterance) });

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
