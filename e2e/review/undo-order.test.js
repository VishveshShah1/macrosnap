// Fix-review 1, the parts its own check doesn't reach: "undo" follows the order things were done in, where a new
// version of the waiting card (a fix) counts as a thing done, and stepping the card back restores its old place.
//  A. card, fix, water, "undo": the water (newest) is reversed; the corrected card stays.
//  B. card, water, fix, "undo": the fix (newest) is stepped back; the next "undo" reaches the water (now newer than
//     the card's original version), and the one after that leaves the card unsaved.
//  C. the planner's undo action, card, fix, water: the water is reversed, not the card's fix.
//  D. the planner's undo action, card, water, fix: the fix is stepped back, as before the fix pass.
// Run from macrosnap/: node e2e/unit.js e2e/review/undo-order.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { V, W, ok, tick, waitFor, view, act, card, done } = require('../voicemode/harness');
const { end } = require('../voicemode/harness');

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

let chipSeq = 0;
const water = (counter) => ({
  ok: true,
  changed: true,
  say: 'Added 250 ml.',
  chip: { id: `chip-undo-order-${++chipSeq}`, kind: 'water', title: 'Water +250 ml', undo: async () => { counter.n++; } },
});

const eggs = () => {
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-eggs'), say: 'Eggs: 150 calories.' });
  return say('two eggs');
};
const fix = () => {
  W.plans.push({ say: '', actions: [act('fix_food', { text: 'make it three eggs' })], notes: [] });
  return say('make it three eggs');
};
const glass = (counter) => {
  W.plans.push({ say: '', actions: [act('add_water', { amount: 1, unit: 'glass' })], notes: [] });
  W.execImpl = () => water(counter);
  return say('and a glass of water');
};
const pendingInfo = () => ({ id: view().pending?.id ?? null, previous: view().pending?.previous?.length ?? null });

(async () => {
  // A
  await openFresh();
  const wA = { n: 0 };
  await eggs();
  await fix();
  await glass(wA);
  ok('setup A: the corrected card waits', view().pending?.id === 'food-eggs-fix' && view().pending.previous.length === 1, pendingInfo());
  await say('undo');
  ok('A: "undo" reverses the water logged after the fix', wA.n === 1, { waterUndos: wA.n, spoken: W.spoken.at(-1) });
  ok('A: the corrected card is untouched and still waits', view().pending?.id === 'food-eggs-fix' && view().pending.previous.length === 1, pendingInfo());
  V.closeVoice();

  // B
  await openFresh();
  const wB = { n: 0 };
  await eggs();
  await glass(wB);
  await fix();
  const cancels = W.cancels;
  await say('undo');
  ok('B: the first "undo" steps the fix back and leaves the water', view().pending?.previous?.length === 0 && wB.n === 0, { ...pendingInfo(), waterUndos: wB.n });
  await say('undo');
  ok('B: the second "undo" reverses the water (newer than the original card)', wB.n === 1 && view().pending !== null, { ...pendingInfo(), waterUndos: wB.n });
  await say('undo');
  ok('B: the third "undo" leaves the card unsaved', view().pending === null && W.cancels === cancels + 1 && wB.n === 1, {
    ...pendingInfo(),
    cancels: W.cancels - cancels,
    waterUndos: wB.n,
  });
  V.closeVoice();

  // C
  await openFresh();
  const wC = { n: 0 };
  await eggs();
  await fix();
  await glass(wC);
  W.plans.push({ say: '', actions: [act('undo')], notes: [] });
  await say('please reverse whatever you did last');
  ok('C: the planner undo reverses the water logged after the fix', wC.n === 1, { waterUndos: wC.n });
  ok('C: the corrected card stays as it is', view().pending?.id === 'food-eggs-fix' && view().pending.previous.length === 1, pendingInfo());
  V.closeVoice();

  // D
  await openFresh();
  const wD = { n: 0 };
  await eggs();
  await glass(wD);
  await fix();
  W.plans.push({ say: '', actions: [act('undo')], notes: [] });
  await say('please reverse whatever you did last');
  ok('D: the planner undo steps back the newer fix and leaves the water', view().pending?.previous?.length === 0 && wD.n === 0, { ...pendingInfo(), waterUndos: wD.n });
  V.closeVoice();

  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
