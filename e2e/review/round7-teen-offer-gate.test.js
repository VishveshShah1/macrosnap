// Round-7 review check (round-6 gate, asksSomethingElse in voiceMode.ts; the offer is from round 5): the app's own
// offer "I can start a 14 hour fast instead." does not close the gate, so a plain "yes" meant for it saves the waiting
// food card. The gate (AGENTS.md "The gate"): while something waits, a reply that also asks or invites something else
// makes a plain yes ambiguous, and such a yes answers nothing. asksSomethingElse looks at the APP's sentences only for
// a "?"; the invitations it knows (INVITES_ANSWER, a yes phrase) are checked in the model's words alone. The under-18
// refusal from start_fast (assistantActions.ts teenRefusal = ACTION_TEXT.teenFast + ACTION_TEXT.teenFastOffer) ends in
// an offer with no "?". So, with the harness profile (17) and a card waiting:
//   "two eggs" → "Eggs: 150 calories. Should I add this to breakfast?"
//   "start an 18 hour fast" → "Got it. You're still growing — … check with a doctor before going longer. I can start
//   a 14 hour fast instead. Should I add this to breakfast?"
//   "yes" (to the 14-hour offer they just heard) → the card is saved, mixedAsk being null; no fast starts.
// The same with a delete question waiting ("delete the toast", then "start an 18 hour fast"): the yes deletes the
// meal. Not a teen-safety breach (nothing is started); a waiting item resolved by an ambiguous yes. Either fix passes:
// count the offer as an invitation, or word it so the reply no longer invites a yes (the check reads what the reply
// shows). The model's offers ("I can add a protein shake…") are round7-invite-words; this is the APP's own sentence,
// which a fix to INVITES_ANSWER alone would not reach (asksSomethingElse applies it to model parts only).
// Controls: the executor refuses with the fasting screen's warning; the waiting question is asked last; after a reply
// with no offer one yes saves the card.
// Run from macrosnap/: node e2e/unit.js e2e/review/round7-teen-offer-gate.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const Module = require('module');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const LIB = path.join(ROOT, 'src/lib');

// --- 1. The executor's own refusal (storage modules resolve to fakes, as round6-note-cuts-safety.test.js).
const NAMES = ['./db', './trackers', './fasting', './glp1', './glucose', './planner', './logging', './supplements', './reminders', './remindersCore', './settings', './kv', './targets', './theme', './nutrientDb', './aiFeatures', './coach', './gymActions', './assistant'];
const VF = {};
for (const n of NAMES) {
  const f = `/virtual-round7-teen-offer${n.slice(1)}.js`;
  VF[n] = {};
  require.cache[f] = { id: f, filename: f, loaded: true, exports: VF[n], children: [], paths: [] };
}
const resolve0 = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (VF[request] && parent && parent.filename && parent.filename.startsWith(LIB + '/')) return `/virtual-round7-teen-offer${request.slice(1)}.js`;
  return resolve0.call(this, request, parent, ...rest);
};
Object.assign(VF['./fasting'], { getActiveFast: async () => null });
Object.assign(VF['./assistant'], { plannerModule: { spokenError: () => ({ say: 'Error.', openKeys: false, fatal: false }) } });
const AM = require(path.join(LIB, 'assistantActions.ts'));
// The controller below gets the harness's fakes (voiceMode.ts imports through '@/lib/…', so nothing above leaks in).
Module._resolveFilename = resolve0;

// --- 2. The controller.
const { V, W, ok, tick, waitFor, view, act, card, end, done, latestAssistant } = require('../voicemode/harness');

async function hear(text) {
  const n = W.sessions.length;
  end(text);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

const QUESTION = 'Should I add this to breakfast?';
const reply = () => ({ shown: latestAssistant(view()).text, spoken: W.spoken.at(-1) || '' });

async function cardWaits() {
  V.closeVoice();
  await tick(5);
  W.plans.length = 0;
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-eggs'), say: 'Eggs: 150 calories.' });
  await hear('two eggs');
}

(async () => {
  const env = { profile: { age: 17 }, targets: {}, unit: 'kg', getViewedDay: () => '', pathname: '/', refresh: async () => {}, setUnit: async () => {}, setDay: () => {} };
  const fast = act('start_fast', { amount: 18, unit: 'h' });
  const refusal = await AM.actionsModule.executeAction(fast, env, null);
  const OFFER = AM.ACTION_TEXT.teenFastOffer;
  ok("setup: the executor refuses a 17-year-old's 18 hour fast with the fasting screen's warning", !refusal.ok && (refusal.say || '').includes(AM.ACTION_TEXT.teenFast), refusal);
  // In the turns below the real executor runs with the controller's own env and the waiting item, so a fix that words
  // the refusal differently while something waits is what gets checked.
  const realFast = (a, actionEnv, pending) => AM.actionsModule.executeAction(a, actionEnv, pending);

  let saves = 0;
  const A = require('../voicemode/fakes/assistantActions').actionsModule;
  A.confirmPending = async () => {
    saves++;
    return { ok: true, clearPending: true, changed: true, say: 'Added 150 calories to breakfast.' };
  };

  await cardWaits();
  ok('setup: the card waits', view().pending?.id === 'food-eggs');
  // "Got it." is what normalisePlan says for an empty say with actions (PLAN_FALLBACK.acted).
  W.plans.push({ say: 'Got it.', actions: [fast], notes: [] });
  W.execImpl = realFast;
  await hear('start an 18 hour fast');
  let r = reply();
  const offered = r.shown.includes(OFFER);
  ok('setup: the reply is shown with the card question last', r.shown.trim().endsWith(QUESTION) && r.spoken.trim().endsWith(QUESTION), r);
  const s0 = saves;
  await hear('yes');
  ok(
    'a plain yes after the reply that offered a 14 hour fast saves nothing (it could be for the offer)',
    !offered || (saves === s0 && view().pending?.id === 'food-eggs'),
    { offered, saves: saves - s0, pending: view().pending?.id ?? null },
  );

  // The same with a delete question waiting ("delete the toast", then the fast): the yes deletes the meal.
  V.closeVoice();
  await tick(5);
  W.plans.length = 0;
  let n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
  const DELETE_Q = 'Delete toast, 120 calories, from today?';
  W.plans.push({ say: '', actions: [act('delete_meal', { name: 'toast' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: { kind: 'confirm', id: 'confirm-toast', question: DELETE_Q, askedTurn: 0, promptSpokenAt: 0, run: async () => ({ ok: true, clearPending: true, changed: true, say: 'Deleted toast.' }) } });
  await hear('delete the toast');
  ok('setup: the delete question waits', view().pending?.id === 'confirm-toast');
  W.plans.push({ say: 'Got it.', actions: [fast], notes: [] });
  W.execImpl = realFast;
  await hear('start an 18 hour fast');
  r = reply();
  const offeredD = r.shown.includes(OFFER);
  ok('setup: the reply is shown with the delete question last', r.shown.trim().endsWith(DELETE_Q), r.shown);
  const d0 = saves;
  await hear('yes');
  ok(
    'a plain yes after the reply that offered a 14 hour fast deletes nothing (it could be for the offer)',
    !offeredD || (saves === d0 && view().pending?.id === 'confirm-toast'),
    { offered: offeredD, deletes: saves - d0, pending: view().pending?.id ?? null },
  );

  // Control: after a reply with no offer (a plain read-back), one yes saves the card.
  await cardWaits();
  W.plans.push({ say: 'Got it.', actions: [act('add_water', { amount: 1, unit: 'glass' })], notes: [] });
  W.execImpl = () => ({ ok: true, changed: true, say: "Added 250 ml. That's 1.25 litres today." });
  await hear('log a glass of water');
  r = reply();
  ok('control: the read-back is shown with the card question last', r.shown.includes('Added 250 ml') && r.shown.trim().endsWith(QUESTION), r.shown);
  const s1 = saves;
  await hear('yes');
  ok('control: after a reply with no offer one yes saves the card', saves === s1 + 1 && view().pending === null, { saves: saves - s1 });
  V.closeVoice();

  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
