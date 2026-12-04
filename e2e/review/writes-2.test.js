// Review check writes-2: while a food card (with no earlier version) or a delete question waits, an undo phrase that
// is also a natural answer to it ("scratch that", "delete that") must not reverse an UNRELATED earlier write.
// voiceMode.ts handleUtterance sends every local 'undo' to undoNewest(), which falls through to newestUndoable().
// (Not checked here: a lone undo word in hands-free with nothing waiting; BRIEF step 3 and assistantLogic.test.js
// pin that on purpose.)
// Drives the real voiceMode.ts with the e2e/voicemode fakes (planner, actions, mic, speech).
// Run from macrosnap/:  node e2e/unit.js e2e/review/writes-2.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const path = require('path');
const { V, W, ok, tick, waitFor, view, act, card, end, done } = require(path.join(__dirname, '..', 'voicemode', 'harness.js'));
const A = require(path.join(__dirname, '..', 'voicemode', 'fakes', 'assistantActions.js')).actionsModule;

/** Ends the current listen with `heard` and waits for the turn to finish (the next listen, or idle). */
async function say(heard) {
  const n = W.sessions.length;
  end(heard);
  await waitFor(() => W.sessions.length === n + 1 || (view().phase === 'idle' && W.sessions.length > n), 5000);
  await tick(20);
}

async function openFresh() {
  W.plans.length = 0; // a harmless plan left unused by the previous case must not shift this one
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length === n + 1, 4000);
  await tick(5);
}

const waterChip = (counter) => ({
  ok: true,
  changed: true,
  say: 'Added 500 ml.',
  chip: { id: `chip-water-${Date.now()}`, kind: 'water', title: 'Water +500 ml', undo: async () => { counter.n++; } },
});

(async () => {
  // Case A: "500 ml of water and a slice of toast" -> water logged (chip with Undo) + a toast card. The person then
  // says "scratch that" about the card that is waiting.
  await openFresh();
  const waterA = { n: 0 };
  W.plans.push({ say: '', actions: [act('add_water', { amount: 500, unit: 'ml' }), act('log_food', { text: 'a slice of toast' })], notes: [] });
  W.execImpl = (a) => (a.type === 'add_water' ? waterChip(waterA) : { ok: true, pending: card('food-toast'), say: 'Toast: 80 calories.' });
  await say('500 ml of water and a slice of toast');
  ok('precondition A: the toast card waits with no earlier version, water chip has its Undo', view().pending?.id === 'food-toast' && view().pending.previous.length === 0 && view().turns.some((t) => t.chips.some((c) => c.title === 'Water +500 ml' && c.undo)));
  W.plans.push({ say: 'Noted.', actions: [], notes: [] }); // in case a fix sends it to the planner
  await say('scratch that');
  ok('A: "scratch that" with a fresh card waiting does not undo the earlier water', waterA.n === 0, { waterUndos: waterA.n, spoken: W.spoken.at(-1) });
  V.closeVoice();

  // Case B: water logged, then "delete the porridge" -> the delete question waits. The person answers "delete that".
  await openFresh();
  const waterB = { n: 0 };
  let deleted = 0;
  A.confirmPending = async (p) => (p.kind === 'confirm' ? p.run() : { ok: false });
  W.plans.push({ say: '', actions: [act('add_water', { amount: 500, unit: 'ml' })], notes: [] });
  W.execImpl = () => waterChip(waterB);
  await say('log 500 ml of water');
  const question = {
    kind: 'confirm',
    id: 'del-1',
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
  ok('precondition B: the delete question waits, water chip has its Undo', view().pending?.id === 'del-1' && view().turns.some((t) => t.chips.some((c) => c.title === 'Water +500 ml' && c.undo)));
  W.plans.push({ say: 'Noted.', actions: [], notes: [] }); // in case a fix sends it to the planner
  await say('delete that');
  ok('B: "delete that" while the delete question waits does not undo the earlier water', waterB.n === 0, { waterUndos: waterB.n, deleted, spoken: W.spoken.at(-1) });
  V.closeVoice();

  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
