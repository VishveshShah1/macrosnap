// Round-6 review check (round-5 spokenReply in voiceMode.ts): "The rest is on screen." pushes the app's fixed safety
// copy out of speech. When a reply is too long, spokenReply keeps the app's own sentences and drops the model's words,
// then adds the note. If the app's sentences fit the budget alone but not with the note's 23 characters, the last
// return cuts THEM (`forSpeech(say, budget - MSG.restOnScreen.length - 1)`), even though the comment there says it only
// cuts "the model's words alone". forSpeech cuts at a sentence end, so the last fixed sentence goes.
//   GLP-1 mode on, a food card waits ("Should I add this to breakfast?", budget 300 - 31 = 269). The person says "I had a
//   glass of water, and I've been throwing up really badly". The planner runs [add_water, log_side_effect severe] with
//   a short lead of its own. The real read-backs are 260 characters spoken: the water line, then glp1.tsx's severe
//   side-effect banner. Round 5 says the banner up to "...can dehydrate you." then "The rest is on screen.", so
//   "Contact your doctor, or get urgent care if it is bad." is not said. Round 4 said the app's sentences whole here
//   (they fit), and finishTurn's own comment names "Contact your doctor..." as what must go before the planner's words.
// The window is about 23 characters wide, so the check asserts as setup that the app's sentences alone fit the budget.
// Controls: the whole banner is on screen; the card's question is asked last; the same turn with no planner lead says
// the banner whole.
// Run from macrosnap/: node e2e/unit.js e2e/review/round6-note-cuts-safety.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const Module = require('module');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const LIB = path.join(ROOT, 'src/lib');

// --- 1. The executor's own outcomes (storage modules resolve to fakes, as promises.test.js).
const NAMES = ['./db', './trackers', './fasting', './glp1', './glucose', './planner', './logging', './supplements', './reminders', './remindersCore', './settings', './kv', './targets', './theme', './nutrientDb', './aiFeatures', './coach', './gymActions', './assistant'];
const VF = {};
for (const n of NAMES) {
  const f = `/virtual-round6-note-cuts${n.slice(1)}.js`;
  VF[n] = {};
  require.cache[f] = { id: f, filename: f, loaded: true, exports: VF[n], children: [], paths: [] };
}
const resolve0 = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (VF[request] && parent && parent.filename && parent.filename.startsWith(LIB + '/')) return `/virtual-round6-note-cuts${request.slice(1)}.js`;
  return resolve0.call(this, request, parent, ...rest);
};
const real = (m) => require(path.join(LIB, m));
const water = {};
const effects = {};
Object.assign(VF['./db'], {
  getWater: async (d) => water[d] ?? 1000,
  addWater: async (d, delta) => {
    water[d] = Math.max(0, (water[d] ?? 1000) + delta);
    return water[d];
  },
});
Object.assign(VF['./targets'], { getWaterCupMl: async () => 250 });
Object.assign(VF['./glp1'], {
  ...real('glp1.ts'),
  getGlp1Settings: async () => ({ enabled: true, medication: 'semaglutide', doseMg: 1, doseDay: 1, doseMinutes: 540, startDay: null }),
  getSideEffectsForDay: async (d) => ({ ...(effects[d] ?? {}) }),
  setSideEffect: async (d, s, v) => {
    effects[d] = { ...(effects[d] ?? {}), [s]: v };
  },
});
Object.assign(VF['./assistant'], { plannerModule: { spokenError: () => ({ say: 'Error.', openKeys: false, fatal: false }) } });
const AM = require(path.join(LIB, 'assistantActions.ts'));
// The controller below gets the harness's fakes (voiceMode.ts imports through '@/lib/…', so nothing above leaks in).
Module._resolveFilename = resolve0;

// --- 2. The controller.
const { V, W, L, ok, tick, waitFor, view, act, card, end, done, latestAssistant } = require('../voicemode/harness');

async function hear(text) {
  const n = W.sessions.length;
  end(text);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

const QUESTION = 'Should I add this to breakfast?';
const CALL_TO_ACTION = 'Contact your doctor, or get urgent care if it is bad.';
const NOTE = 'The rest is on screen.';
const LEAD = "Sorry you're feeling rough. I've noted both.";
const reply = () => ({ shown: latestAssistant(view()).text, spoken: W.spoken.at(-1) || '' });

(async () => {
  const env = { profile: { age: 17 }, targets: {}, unit: 'kg', getViewedDay: () => '', pathname: '/', refresh: async () => {}, setUnit: async () => {}, setDay: () => {} };
  const addWater = act('add_water', { amount: 1, unit: 'glass' });
  const sideEffect = act('log_side_effect', { name: 'throwing up', option: 'severe' });
  const waterOut = await AM.actionsModule.executeAction(addWater, env, null);
  const severeOut = await AM.actionsModule.executeAction(sideEffect, env, null);
  ok('setup: the executor logs the water', waterOut.ok && /^Added 250 ml\./.test(waterOut.say || ''), waterOut);
  ok("setup: the executor's severe read-back carries glp1.tsx's banner", severeOut.ok && (severeOut.say || '').includes(AM.ACTION_TEXT.severeEffect) && AM.ACTION_TEXT.severeEffect.endsWith(CALL_TO_ACTION), severeOut);
  const budget = 300 - QUESTION.length;
  const appOnly = L.forSpeech(`${waterOut.say} ${severeOut.say}`, 100_000).length;
  ok("setup: the app's sentences alone fit the spoken budget", appOnly <= budget, { appOnly, budget });
  ok('setup: … but not with the note added (the window this check is about)', appOnly + 1 + NOTE.length > budget, { appOnly, budget });

  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
  W.plans.length = 0;
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-eggs'), say: 'Eggs: 150 calories.' });
  await hear('two eggs');
  ok('setup: the card waits', view().pending?.id === 'food-eggs');

  const turn = async (lead) => {
    W.plans.push({ say: lead, actions: [addWater, sideEffect], notes: [] });
    W.execImpl = (a) => (a.type === 'add_water' ? { ...waterOut } : { ...severeOut });
    await hear("I had a glass of water, and I've been throwing up really badly");
    return reply();
  };

  let r = await turn(LEAD);
  // The finding: the banner's call to action is cut so that "The rest is on screen." fits.
  ok('the severe side-effect banner is spoken whole (its "Contact your doctor…" too)', r.spoken.includes(CALL_TO_ACTION), r.spoken);
  ok('control: the whole banner is on screen', r.shown.includes(AM.ACTION_TEXT.severeEffect), r.shown);
  ok('control: the card question is asked last', r.spoken.trim().endsWith(QUESTION) && view().pending?.id === 'food-eggs', r.spoken);

  // Control: the same app sentences with no planner lead are said whole (they fit the budget).
  r = await turn('');
  ok('control: with no planner lead the banner is spoken whole', r.spoken.includes(CALL_TO_ACTION) && r.spoken.trim().endsWith(QUESTION), r.spoken);

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
