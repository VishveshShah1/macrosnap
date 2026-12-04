// Fix-pass review check 1 (regression from the writes-2 fix): a spoken "undo" said right after a voice write that was
// made AFTER the waiting card or question was offered must reverse that write, as it did before the fix pass.
// The writes-2 fix treats the waiting item as "the newest thing done" whenever it has no earlier version, so:
//  A. card waits, then "and a glass of water" logs water, then "undo": the card is left unsaved ("I left it.") and the
//     water stays;
//  B. delete question waits, then "log a glass of water", then "undo": the question is asked again, every time, so a
//     spoken undo can never reach the water while the question waits.
// writes-2's own case (the chip is OLDER than the waiting item) is the control: it must keep behaving as the fix intends.
// Run from macrosnap/: node e2e/unit.js e2e/review/fixreview-1.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { V, W, ok, tick, waitFor, view, act, card, end, done } = require('../voicemode/harness');
const A = require('../voicemode/fakes/assistantActions').actionsModule;

async function say(heard) {
  const n = W.sessions.length;
  end(heard);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

async function openFresh() {
  W.plans.length = 0;
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
}

const water = (counter) => ({
  ok: true,
  changed: true,
  say: 'Added 250 ml.',
  chip: { id: `chip-water-${Date.now()}-${Math.random()}`, kind: 'water', title: 'Water +250 ml', undo: async () => { counter.n++; } },
});

(async () => {
  // A: the card first, the water after it.
  await openFresh();
  const wA = { n: 0 };
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-eggs'), say: 'Eggs: 150 calories.' });
  await say('two eggs');
  W.plans.push({ say: '', actions: [act('add_water', { amount: 1, unit: 'glass' })], notes: [] });
  W.execImpl = () => water(wA);
  await say('and a glass of water');
  ok('setup A: the card still waits after the water was logged', view().pending?.id === 'food-eggs', { pending: view().pending?.id ?? null });
  const cancelsA = W.cancels;
  const plansA = W.planCalls.length;
  await say('undo');
  ok('A: "undo" reverses the water logged after the card', wA.n === 1, { waterUndos: wA.n, spoken: W.spoken.at(-1) });
  ok('A: the card is not left unsaved by it, and still waits', view().pending?.id === 'food-eggs' && W.cancels === cancelsA, {
    pending: view().pending?.id ?? null,
    cancels: W.cancels - cancelsA,
  });
  ok('A: no planner call (a local undo)', W.planCalls.length === plansA);
  V.closeVoice();

  // B: the delete question first, the water after it.
  await openFresh();
  const wB = { n: 0 };
  let deleted = 0;
  A.confirmPending = async (p) => (p.kind === 'confirm' ? p.run() : { ok: false });
  const question = {
    kind: 'confirm',
    id: 'del-fr1',
    question: 'Delete Porridge, 300 calories, from today?',
    askedTurn: 0,
    promptSpokenAt: 0,
    run: async () => {
      deleted++;
      return { ok: true, clearPending: true, changed: true, say: 'Deleted Porridge.' };
    },
  };
  W.plans.push({ say: '', actions: [act('delete_meal', { name: 'porridge' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: question });
  await say('delete the porridge');
  W.plans.push({ say: '', actions: [act('add_water', { amount: 1, unit: 'glass' })], notes: [] });
  W.execImpl = () => water(wB);
  await say('log a glass of water');
  await say('undo');
  const first = W.spoken.at(-1);
  await say('undo');
  ok('B: a spoken "undo" (said twice) reverses the water logged after the question', wB.n === 1, { waterUndos: wB.n, spoken: [first, W.spoken.at(-1)] });
  ok('B: nothing is deleted and the question still waits', deleted === 0 && view().pending?.id === 'del-fr1', { deleted, pending: view().pending?.id ?? null });
  V.closeVoice();

  // Control (writes-2's own case): the water is OLDER than the card, so "scratch that" is about the card.
  await openFresh();
  const wC = { n: 0 };
  W.plans.push({ say: '', actions: [act('add_water', { amount: 1, unit: 'glass' }), act('log_food', { text: 'a slice of toast' })], notes: [] });
  W.execImpl = (a) => (a.type === 'add_water' ? water(wC) : { ok: true, pending: card('food-toast'), say: 'Toast: 80 calories.' });
  await say('a glass of water and a slice of toast');
  await say('scratch that');
  ok('control: with the water older than the card, "scratch that" leaves the card unsaved and the water alone', view().pending === null && wC.n === 0, {
    pending: view().pending?.id ?? null,
    waterUndos: wC.n,
  });
  V.closeVoice();

  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
