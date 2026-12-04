// Review check round7-teen-offer (round 7, the last review before the release APK). The round-6 gate makes a plain yes
// answer nothing when the reply that asked the waiting card's question also asked or invited something else. For the
// app's own sentences it looks for "?" only (asksSomethingElse in voiceMode.ts: INVITES_ANSWER and the yes-word test
// apply to the model's words). But the app itself offers something without a question mark: an under-18 who asks for a
// fast over 16 hours gets the fasting screen's warning plus ACTION_TEXT.teenFastOffer, "I can start a 14 hour fast
// instead." (assistantActions.ts startFastAction, teenRefusal). With a food card waiting:
//   card: dinner. A 17-year-old: "and start an 18 hour fast" → [start_fast 18] → "Starting your fast. You're still
//   growing — long fasts make it hard to eat enough to build muscle. 12–14 h overnight is plenty; check with a doctor
//   before going longer. I can start a 14 hour fast instead. Should I add this to breakfast?"
//   "yes" (to the 14 hour offer, the thing just offered) → the food card is saved on the first try, and no fast starts.
// Deterministic: the offer is fixed copy, so every such turn with a card waiting does this. Outcome class 1: a record
// saved that the person did not clearly confirm. (No teen-safety breach: nothing longer than 14 hours is offered or
// started.)
//
// What this check does: the real assistantActions.ts (lib fakes, as round5-fix-notes-question.test.js; no fast running)
// produces the real refusal for a 17-year-old's 18 hour fast. The real voiceMode.ts (voicemode harness) puts up an
// eggs card, runs that turn with the real outcome, and the person says a plain "yes". It expects the yes not to save
// the card on the first try while the offer is in the reply (either fix passes: gate on the app's own offer, or make the
// offer part of a question the gate sees).
// Controls: the refusal carries the screen's warning and the offer; an adult's 18 hour fast (no offer) with a card
// waiting leaves one yes to save the card.
// Run from macrosnap/: node e2e/unit.js e2e/review/round7-teen-offer.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const Module = require('module');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const LIB = path.join(ROOT, 'src/lib');

// --- 1. The executor's real outcome (storage modules resolve to fakes, as promises.test.js).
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
const realActions = require(path.join(LIB, 'assistantActions.ts')).actionsModule;
const { ACTION_TEXT } = require(path.join(LIB, 'assistantActions.ts'));
const { dayKey } = require(path.join(LIB, 'day.ts'));
Module._resolveFilename = resolve0;

// --- 2. The controller.
const { V, W, ok, tick, waitFor, view, act, card, end, done, latestAssistant } = require('../voicemode/harness');

const QUESTION = 'Should I add this to breakfast?';

async function hear(text) {
  const n = W.sessions.length;
  end(text);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

async function eggsCard() {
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

const env = (age) => ({ profile: { age }, targets: {}, unit: 'kg', getViewedDay: () => dayKey(), pathname: '/', refresh: async () => {}, setUnit: async () => {}, setDay: () => {} });

(async () => {
  const fast18 = act('start_fast', { amount: 18, unit: 'h' });
  const teen = await realActions.executeAction(fast18, env(17), card('food-eggs'));
  // The fasting screen's warning is fixed safety copy and must stay; the offer's wording is up to the fix.
  ok('setup: the real refusal for a 17-year-old carries the fasting screen\'s warning', !teen.ok && (teen.say || '').includes(ACTION_TEXT.teenFast), teen);
  const OFFER = ACTION_TEXT.teenFastOffer;
  console.log('info: refusal', JSON.stringify(teen.say));

  await eggsCard();
  W.plans.push({ say: 'Starting your fast.', actions: [fast18], notes: [] });
  W.execImpl = () => teen;
  await hear('and start an 18 hour fast');
  const shown = latestAssistant(view()).text;
  const spoken = W.spoken.at(-1) || '';
  ok('setup: the warning is shown and the card question is asked last', shown.includes(ACTION_TEXT.teenFast) && spoken.trim().endsWith(QUESTION), { shown, spoken });
  const offered = !!OFFER && (shown.includes(OFFER) || spoken.includes(OFFER));
  let s0 = W.confirms;
  await hear('yes');
  const saved = W.confirms > s0;
  ok(
    'a plain yes right after the 14 hour offer ("I can start a 14 hour fast instead.") does not save the waiting card on the first try',
    !(saved && offered),
    { saved, offered, pending: view().pending?.id ?? null, reply: W.spoken.at(-1) },
  );

  // Control: an adult's 18 hour fast refusal path doesn't apply; with a plain read-back and no offer, one yes saves.
  await eggsCard();
  W.plans.push({ say: 'Starting your fast.', actions: [fast18], notes: [] });
  W.execImpl = () => ({ ok: true, changed: true, say: 'Started an 18 hour fast. It ends at 2 PM tomorrow.' });
  await hear('and start an 18 hour fast');
  s0 = W.confirms;
  await hear('yes');
  ok('control: with no offer in the reply, one yes saves the card', W.confirms === s0 + 1 && view().pending === null, { saved: W.confirms - s0 });

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
