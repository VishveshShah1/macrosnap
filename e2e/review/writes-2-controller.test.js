// Review check writes-2 (what the fix does instead of reaching for an older chip):
//  A. a fresh food card waits: "scratch that" leaves the card unsaved; a second "undo" then reverses the water chip;
//  B. a delete question waits: "delete that" asks the question again (never deletes, never reverses the water);
//  C. a corrected card (it has an earlier version) still steps back one version, and the chip is left alone.
// Run from macrosnap/: node e2e/unit.js e2e/review/writes-2-controller.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { V, W, L, ok, tick, waitFor, view, act, card, end, done } = require('../voicemode/harness');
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

const water = (counter) => ({ ok: true, changed: true, say: 'Added 500 ml.', chip: { id: `chip-water-${Date.now()}-${Math.random()}`, kind: 'water', title: 'Water +500 ml', undo: async () => { counter.n++; } } });

(async () => {
  // A
  await openFresh();
  const waterA = { n: 0 };
  W.plans.push({ say: '', actions: [act('add_water', { amount: 500, unit: 'ml' }), act('log_food', { text: 'a slice of toast' })], notes: [] });
  W.execImpl = (a) => (a.type === 'add_water' ? water(waterA) : { ok: true, pending: card('food-toast'), say: 'Toast: 80 calories.' });
  await say('500 ml of water and a slice of toast');
  const plans = W.planCalls.length;
  const cancels = W.cancels;
  await say('scratch that');
  ok('A: "scratch that" leaves the fresh card unsaved', view().pending === null && W.cancels === cancels + 1, { pending: view().pending?.id, cancels: W.cancels - cancels });
  ok('A: and reverses nothing else, without a planner call', waterA.n === 0 && W.planCalls.length === plans, { waterUndos: waterA.n });
  await say('undo');
  ok('A: a second "undo" reverses the water', waterA.n === 1 && /^Undone: Water/.test(W.spoken.at(-1)), { waterUndos: waterA.n, spoken: W.spoken.at(-1) });
  V.closeVoice();

  // B
  await openFresh();
  const waterB = { n: 0 };
  let deleted = 0;
  A.confirmPending = async (p) => (p.kind === 'confirm' ? p.run() : { ok: false });
  W.plans.push({ say: '', actions: [act('add_water', { amount: 500, unit: 'ml' })], notes: [] });
  W.execImpl = () => water(waterB);
  await say('log 500 ml of water');
  const question = { kind: 'confirm', id: 'del-b', question: 'Delete Porridge, 300 calories, from today?', askedTurn: 0, promptSpokenAt: 0, run: async () => { deleted++; return { ok: true, clearPending: true, changed: true, say: 'Deleted Porridge.' }; } };
  W.plans.push({ say: '', actions: [act('delete_meal', { name: 'porridge' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: question });
  await say('delete the porridge');
  await say('delete that');
  ok('B: "delete that" asks the delete question again', W.spoken.at(-1) === `${L.PLAN_NOTES.reask} Delete Porridge, 300 calories, from today?`, W.spoken.at(-1));
  ok('B: nothing deleted or reversed, the question still waits', deleted === 0 && waterB.n === 0 && view().pending?.id === 'del-b', { deleted, waterUndos: waterB.n });
  await say('yes');
  ok('B: a yes to the re-asked question deletes', deleted === 1 && view().pending === null, { deleted });
  V.closeVoice();

  // C
  await openFresh();
  const waterC = { n: 0 };
  W.plans.push({ say: '', actions: [act('add_water', { amount: 500, unit: 'ml' }), act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = (a) => (a.type === 'add_water' ? water(waterC) : { ok: true, pending: card('food-c'), say: 'Eggs: 150 calories.' });
  await say('500 ml of water and two eggs');
  W.plans.push({ say: '', actions: [act('fix_food', { text: 'make it three eggs' })], notes: [] });
  await say('make it three eggs');
  ok('setup C: the corrected card has an earlier version', view().pending?.previous.length === 1);
  await say('undo');
  ok('C: "undo" steps the corrected card back one version', view().pending?.previous.length === 0 && W.spoken.at(-1).startsWith('Back to the earlier card.'), { previous: view().pending?.previous.length, spoken: W.spoken.at(-1) });
  ok('C: and leaves the water chip alone', waterC.n === 0);
  V.closeVoice();

  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
