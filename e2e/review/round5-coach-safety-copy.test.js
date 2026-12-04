// Review check round5-coach-safety-copy (round 5, last pass before the release APK). Round 4 marks the coach's answer
// as the model's own words (ActionOutcome.modelSay: "not the app's fixed copy"). The one place that ranks the app's
// fixed copy above the model's words ignores that mark. voiceMode.ts finishTurn: "Too long to say in full: the app's
// own sentences (read-backs, warnings, fixed safety copy such as 'Contact your doctor…') go before the planner's
// words." It builds that list from every outcome `say` in action order, with the coach's answer counted as the app's
// own sentence. When the planner runs ask_coach before log_glucose (it picks the order: "in the order they should
// run"), a usual 2-6 sentence answer fills the ~300-character budget. The low-reading read-back and glucose.tsx's
// fixed advice ("follow your low-blood-sugar plan (Diabetes Canada: 15 g of fast sugar…)") are then not spoken at all.
// They are only shown in the sheet; the docked hands-free bar shows just the newest chip ("Blood sugar 3.2 mmol/L  Low"),
// not the advice. The same goes for the severe GLP-1 side-effect copy behind ask_coach. Not new in round 4 (the coach's answer was already in `says`), but round 4 added the flag
// that tells the two apart, and edited this budget code.
//
// What this check does: the real executor (assistantActions.ts with lib fakes, as promises.test.js) logs 3.2 mmol/L,
// to get its real read-back and fixed advice. The real voiceMode.ts (the voicemode harness, as round4-filters.test.js)
// then runs one turn planned as [ask_coach, log_glucose 3.2]: the coach's answer (modelSay), then that outcome. It
// expects the fixed low-blood-sugar advice to be spoken. Today the spoken reply is the coach's answer, cut short.
// Controls: with log_glucose first the advice is spoken; the screen shows the coach's whole answer and the advice.
// Run from macrosnap/: node e2e/unit.js e2e/review/round5-coach-safety-copy.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const Module = require('module');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const LIB = path.join(ROOT, 'src/lib');

// --- 1. The executor's own low-reading outcome (storage modules resolve to fakes, as promises.test.js).
const NAMES = ['./db', './trackers', './fasting', './glp1', './glucose', './planner', './logging', './supplements', './reminders', './remindersCore', './settings', './kv', './targets', './theme', './nutrientDb', './aiFeatures', './coach', './gymActions', './assistant'];
const VF = {};
for (const n of NAMES) {
  const f = `/virtual-round5-coach-safety${n.slice(1)}.js`;
  VF[n] = {};
  require.cache[f] = { id: f, filename: f, loaded: true, exports: VF[n], children: [], paths: [] };
}
const resolve0 = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (VF[request] && parent && parent.filename && parent.filename.startsWith(LIB + '/')) return `/virtual-round5-coach-safety${request.slice(1)}.js`;
  return resolve0.call(this, request, parent, ...rest);
};
const real = (m) => require(path.join(LIB, m));
const realGlucose = real('glucose.ts');
const realTrackers = real('trackers.ts');
const entries = [];
Object.assign(VF['./glucose'], { ...realGlucose, getGlucoseSettings: async () => ({ enabled: true, unit: 'mmol', preLow: 4, preHigh: 7, postLow: 5, postHigh: 10, carbBudget: {} }) });
Object.assign(VF['./trackers'], {
  ...realTrackers,
  allTrackers: async () => realTrackers.TRACKERS,
  addTrackerEntry: async (e) => { entries.push(e); return entries.length; },
  deleteTrackerEntry: async () => {},
  getEntriesForDay: async () => [],
});
Object.assign(VF['./logging'], { timestampForDay: real('logging.ts').timestampForDay });
Object.assign(VF['./assistant'], { plannerModule: { spokenError: () => ({ say: 'Error.', openKeys: false, fatal: false }) } });
const AM = require(path.join(LIB, 'assistantActions.ts'));
// The controller below gets the harness's fakes (voiceMode.ts imports through '@/lib/…', so nothing above leaks in).
Module._resolveFilename = resolve0;

// --- 2. The controller.
const { V, W, ok, tick, waitFor, view, act, end, done, latestAssistant } = require('../voicemode/harness');

async function hear(text) {
  const n = W.sessions.length;
  end(text);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

// A usual coach answer (coach.ts: "Two to six sentences or a short list"), about 310 characters.
const COACH =
  'A reading of 3.2 is below the usual range, so treat it first and recheck. Fast sugar works quickest: juice, regular pop or glucose tablets. Once you feel steady, a snack with some protein and starch helps keep it up until your next meal. If lows keep happening, talk to your doctor or diabetes educator about why.';
// The fixed advice as speech says it ("15 g" is read "15 grams").
const ADVICE_SPOKEN = /follow your low-blood-sugar plan \(Diabetes Canada: 15 grams of fast sugar, recheck in 15 minutes\)/;

let low = null;
/** One turn planned as `order`, with the coach's answer and the real low-reading outcome. */
async function turn(order) {
  W.plans.length = 0;
  W.plans.push({ say: 'Let me look at your history.', actions: order.map((t) => (t === 'ask_coach' ? act('ask_coach', { text: 'is 3.2 bad' }) : act('log_glucose', { amount: 3.2 }))), notes: [] });
  W.execImpl = (a) => (a.type === 'ask_coach' ? { ok: true, say: COACH, modelSay: true } : { ...low });
  await hear('my blood sugar is 3.2, is that bad');
  return { spoken: W.spoken.at(-1) || '', shown: latestAssistant(view()).text };
}

(async () => {
  const env = { profile: { age: 17, sex: 'male' }, targets: {}, unit: 'kg', getViewedDay: () => '', pathname: '/', refresh: async () => {}, setUnit: async () => {}, setDay: () => {} };
  low = await AM.actionsModule.executeAction(act('log_glucose', { amount: 3.2 }), env, null);
  ok('setup: the executor logs 3.2 as low with the fixed advice', low.ok && (low.say || '').includes(AM.ACTION_TEXT.glucoseLow), low);

  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);

  let r = await turn(['ask_coach', 'log_glucose']);
  // The finding: the fixed low-blood-sugar advice is not said when the coach's answer comes first.
  ok("the low-blood-sugar advice is spoken when the coach's answer comes first", ADVICE_SPOKEN.test(r.spoken), r.spoken);
  ok("control: the screen shows the coach's whole answer and the advice", r.shown.includes(COACH) && r.shown.includes(AM.ACTION_TEXT.glucoseLow), r.shown);

  // Control: the other order speaks it.
  r = await turn(['log_glucose', 'ask_coach']);
  ok('control: with log_glucose first the advice is spoken', ADVICE_SPOKEN.test(r.spoken), r.spoken);

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
