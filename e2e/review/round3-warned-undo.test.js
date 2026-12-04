// Round-3 review check (fixreview-1 fix, undo order in voiceMode.ts): a "yes" on a food card with an error-level
// warning brings the SAME card back, marked as warned ("<warning> Should I still add this to breakfast?";
// assistantActions.ts confirmPending). offerPending treats that as "the same item offered again" and leaves
// pendingOrder alone, so the warned card keeps the number it got when it first went up. A voice write made between the
// card going up and the "yes" then counts as newer than the card, and the person's next "scratch that" (said straight
// after the app's "Should I still add this?", about that card) reverses that write instead:
//   "a bunch of grapes" (card) -> "and a glass of water" (water) -> "yes" (warned card back) -> "scratch that"
//   => "Undone: Water +250 millilitres." and the warned card still waits, ready to be saved by the next yes.
// Control: without the warning (fixreview-1's own case A) "undo" right after the water still reverses the water.
// Run from macrosnap/: node e2e/unit.js e2e/review/round3-warned-undo.test.js      (FAKE_OS=android works too)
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

let chipSeq = 0;
const water = (counter) => ({
  ok: true,
  changed: true,
  say: 'Added 250 ml.',
  chip: { id: `chip-round3-warned-${++chipSeq}`, kind: 'water', title: 'Water +250 ml', undo: async () => { counter.n++; } },
});

(async () => {
  const realConfirm = A.confirmPending;
  try {
    // The bug: the warned card coming back is not counted as a thing done.
    await openFresh();
    const w = { n: 0 };
    W.plans.push({ say: '', actions: [act('log_food', { text: 'a bunch of grapes' })], notes: [] });
    W.execImpl = () => ({ ok: true, pending: card('food-grapes'), say: 'Grapes: 60 calories.' });
    await say('a bunch of grapes');
    W.plans.push({ say: '', actions: [act('add_water', { amount: 1, unit: 'glass' })], notes: [] });
    W.execImpl = () => water(w);
    await say('and a glass of water');
    // As the real confirmPending does for an unacknowledged error: the same card again, marked as warned, nothing saved.
    let saves = 0;
    A.confirmPending = async (p) => {
      if (p.kind === 'food' && !p.errorsAcknowledged) {
        return { ok: true, pending: { ...p, errorsAcknowledged: true, askedTurn: 0, promptSpokenAt: 0 }, say: 'Sixty calories looks low for a bunch of grapes.' };
      }
      saves++;
      return realConfirm(p);
    };
    await say('yes');
    ok('setup: the "yes" brought the same card back as warned, and nothing was saved', view().pending?.id === 'food-grapes' && view().pending.errorsAcknowledged === true && saves === 0, {
      pending: view().pending?.id ?? null,
      warned: view().pending?.errorsAcknowledged ?? null,
      saves,
    });
    await say('scratch that');
    ok('"scratch that" after the warned card leaves the water logged before the "yes" alone', w.n === 0, { waterUndos: w.n, spoken: W.spoken.at(-1) });
    A.confirmPending = realConfirm;
    V.closeVoice();

    // Control (fixreview-1 A): no warning, so the water really is the newest thing done.
    await openFresh();
    const c = { n: 0 };
    W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
    W.execImpl = () => ({ ok: true, pending: card('food-eggs'), say: 'Eggs: 150 calories.' });
    await say('two eggs');
    W.plans.push({ say: '', actions: [act('add_water', { amount: 1, unit: 'glass' })], notes: [] });
    W.execImpl = () => water(c);
    await say('and a glass of water');
    await say('undo');
    ok('control: with no warning in between, "undo" reverses the water logged after the card', c.n === 1 && view().pending?.id === 'food-eggs', {
      waterUndos: c.n,
      pending: view().pending?.id ?? null,
    });
    V.closeVoice();
  } finally {
    A.confirmPending = realConfirm;
  }
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
