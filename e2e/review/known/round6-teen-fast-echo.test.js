// Review check round6-teen-fast-echo (round 6, after the round-5 fixes). Round 5 gave under-18s their own fast
// question, ACTION_TEXT.fastWhichTeen "Which fast should I start: 13, 14 or 16 hours?", and now answers every teen
// request over 16 h (presets or not: "a 24 hour fast" too) with the teen refusal, which ends on ACTION_TEXT.teenFastOffer
// "I can start a 14 hour fast instead." The natural answers to both are made of the reply's own words in order:
// "14 hours" / "16 hours" after the question, "start a 14 hour fast" after the offer. voiceMode.ts handleUtterance takes
// such an answer for the reply's echo (assistantLogic.ts isEcho: 2 or more heard words, 80% found in order in what was
// just said, no time limit) and drops it without a word; the same words said a second time get through. This is
// round5-weight-echo's defect (fixed there by rewording) in the teen fast replies.
// Not new in round 5: the adult question fastWhich ("13, 14, 16, 18 or 20 hours?") drops "14 hours" the same way, and
// round 4's refusal for an 18 h request already ended on the offer. Round 5 wrote a new sentence with the same defect
// and sends more teen requests to the offer.
//
// What this check does:
//   1. Runs the REAL executor (assistantActions.ts with in-memory lib fakes, as round5-teen-fast-choices.test.js) as a
//      17-year-old: start_fast 12 h (the teen question) and start_fast 24 h (the teen refusal with the offer), so the
//      replies are whatever the source says today (a wording fix turns this check green).
//   2. Drives the real voiceMode.ts (the voicemode harness, profile age 17, as round5-weight-echo.test.js): the reply is
//      spoken, then the person answers. Each answer is preceded by a fresh reply (lastSpoken clears after one drop).
//      It expects "14 hours" and "16 hours" after the question, and "start a 14 hour fast" after the offer, to reach the
//      planner. Today no planner call is made for them.
// Controls: answers in other words ("the 14 hour one", "do the 14 hour one") reach the planner after the same replies,
// and each reply's own text coming back through the mic is still ignored (so a fix can't just switch the echo check off).
// Run from macrosnap/: node e2e/unit.js e2e/review/round6-teen-fast-echo.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const Module = require('module');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const LIB = path.join(ROOT, 'src/lib');

// --- 1. The executor's own sentences. Every storage module it imports resolves to an in-memory fake (as
// promises.test.js); start_fast only reads the running fast and the default protocol before it answers.
const NAMES = ['./db', './trackers', './fasting', './glp1', './glucose', './planner', './logging', './supplements', './reminders', './remindersCore', './settings', './kv', './targets', './theme', './nutrientDb', './aiFeatures', './coach', './gymActions', './assistant'];
const VF = {};
for (const n of NAMES) {
  const f = `/virtual-round6-teen-fast-echo${n.slice(1)}.js`;
  VF[n] = {};
  require.cache[f] = { id: f, filename: f, loaded: true, exports: VF[n], children: [], paths: [] };
}
const resolve0 = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (VF[request] && parent && parent.filename && parent.filename.startsWith(LIB + '/')) return `/virtual-round6-teen-fast-echo${request.slice(1)}.js`;
  return resolve0.call(this, request, parent, ...rest);
};
const realFasting = require(path.join(LIB, 'fasting.ts'));
const fasts = [];
Object.assign(VF['./fasting'], {
  ...realFasting,
  getActiveFast: async () => fasts.find((f) => f.endTs === null) ?? null,
  getDefaultProtocol: async () => realFasting.FAST_PROTOCOLS.find((p) => p.id === '16:8'),
  startFast: async (p, ts) => {
    fasts.push({ id: fasts.length + 1, startTs: ts, endTs: null, targetHours: p.hours, protocol: p.id });
    return fasts.length;
  },
});
Object.assign(VF['./reminders'], { remindersSupported: true, ensurePermission: async () => true, rescheduleAll: async () => 1 });
Object.assign(VF['./db'], { getMealsForDay: async () => [] });
Object.assign(VF['./assistant'], { plannerModule: { spokenError: () => ({ say: 'Error.', openKeys: false, fatal: false }) } });
const realActions = require(path.join(LIB, 'assistantActions.ts')).actionsModule;
// The controller below gets the harness's fakes (voiceMode.ts imports through '@/lib/…', so nothing above leaks in).
Module._resolveFilename = resolve0;

// --- 2. The controller.
const { V, W, ok, tick, waitFor, view, act, end, done } = require('../../voicemode/harness');

async function hear(text) {
  const n = W.sessions.length;
  end(text);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

/** The person asks for a fast; the planner asks for start_fast and the real executor's reply comes back, spoken. */
async function askForFast(request, hours, outcome) {
  W.plans.length = 0;
  W.plans.push({ say: '', actions: [act('start_fast', { amount: hours, unit: 'h' })], notes: [] });
  W.execImpl = () => ({ ...outcome });
  await hear(request);
  return W.spoken.at(-1) || '';
}

/** After that reply the person says `text`: true when it reached the planner. */
async function answer(text) {
  const calls = W.planCalls.length;
  W.plans.length = 0;
  W.plans.push({ say: '', actions: [act('start_fast', { amount: 14, unit: 'h' })], notes: [] });
  W.execImpl = () => ({ ok: true, changed: true, say: 'Started a 14 hour fast.' });
  await hear(text);
  const reached = W.planCalls.length > calls && W.planCalls.at(-1).input.utterance === text;
  W.plans.length = 0;
  return reached;
}

(async () => {
  const env = { profile: { age: 17, sex: 'male' }, targets: {}, unit: 'kg', getViewedDay: () => '', pathname: '/', refresh: async () => {}, setUnit: async () => {}, setDay: () => {} };
  const which = await realActions.executeAction(act('start_fast', { amount: 12, unit: 'h' }), env, null);
  ok('setup: a 17-year-old asking for 12 h is asked which fast, offered nothing over 16 h', !which.ok && /\?\s*$/.test(which.say || '') && !/\b(18|20)\b/.test(which.say || '') && !fasts.length, which);
  const refusal = await realActions.executeAction(act('start_fast', { amount: 24, unit: 'h' }), env, null);
  ok('setup: a 17-year-old asking for 24 h gets the teen refusal with its offer', !refusal.ok && /still growing/.test(refusal.say || '') && /14 hour/.test(refusal.say || '') && !fasts.length, refusal);

  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);

  // The teen question (round 5's new sentence).
  for (const said of ['14 hours', '16 hours']) {
    const spoken = await askForFast('start a 12 hour fast', 12, which);
    ok(`setup: the teen question is spoken (before "${said}")`, spoken.includes(which.say), spoken);
    ok(`after the teen question, the person's "${said}" reaches the planner (not dropped as an echo)`, await answer(said), { reply: spoken, planCalls: W.planCalls.map((c) => c.input.utterance) });
  }
  let spoken = await askForFast('start a 12 hour fast', 12, which);
  ok('control: "the 14 hour one" after the teen question reaches the planner', await answer('the 14 hour one'), { reply: spoken, planCalls: W.planCalls.map((c) => c.input.utterance) });
  spoken = await askForFast('start a 12 hour fast', 12, which);
  ok("control: the teen question's own words coming back are still ignored", !(await answer(which.say)), { reply: spoken, planCalls: W.planCalls.map((c) => c.input.utterance) });

  // The teen refusal's offer.
  spoken = await askForFast('start a 24 hour fast', 24, refusal);
  ok('setup: the teen refusal is spoken', spoken.includes(refusal.say), spoken);
  ok('after the offer, the person\'s "start a 14 hour fast" reaches the planner (not dropped as an echo)', await answer('start a 14 hour fast'), { reply: spoken, planCalls: W.planCalls.map((c) => c.input.utterance) });
  spoken = await askForFast('start a 24 hour fast', 24, refusal);
  ok('control: "do the 14 hour one" after the offer reaches the planner', await answer('do the 14 hour one'), { reply: spoken, planCalls: W.planCalls.map((c) => c.input.utterance) });
  spoken = await askForFast('start a 24 hour fast', 24, refusal);
  ok("control: the refusal's own words coming back are still ignored", !(await answer(refusal.say)), { reply: spoken, planCalls: W.planCalls.map((c) => c.input.utterance) });

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
