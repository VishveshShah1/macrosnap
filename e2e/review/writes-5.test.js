// Review check writes-5: an action's outcome that arrives after its turn went stale must not put a card up.
// runActions applies each awaited outcome without a staleness check (voiceMode.ts runActions -> applyOutcome ->
// offerPending, which has no turnId/open check), and describeMeal / fixAnalysis get no abort signal.
//  (A) Card A waits; "make it three eggs" is being re-estimated; the app goes to the background and back (the card's
//      buttons come back to life); the person taps Log it (A is saved); the late fixed card then appears and a
//      second Log it saves the same meal again.
//  (B) "two slices of pizza" is being estimated; the person closes and reopens the sheet; the closed request's card
//      appears in the new session and Log it saves it.
// Drives the real voiceMode.ts with the e2e/voicemode fakes (planner, actions, mic, speech, AppState).
// Run from macrosnap/:  node e2e/unit.js e2e/review/writes-5.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const path = require('path');
const { V, W, ok, tick, waitFor, view, act, card, end, done } = require(path.join(__dirname, '..', 'voicemode', 'harness.js'));
const A = require(path.join(__dirname, '..', 'voicemode', 'fakes', 'assistantActions.js')).actionsModule;

const saved = [];
A.confirmPending = async (p) => {
  W.confirms++;
  if (p.kind === 'confirm') return p.run();
  saved.push(p.id);
  return { ok: true, clearPending: true, changed: true, say: 'Added 150 calories to breakfast.', chip: { id: `chip-${saved.length}`, kind: 'food', title: 'Logged Eggs', undo: async () => {} } };
};
const realFix = A.fixPendingFood;

async function openFresh() {
  W.plans.length = 0;
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length === n + 1, 4000);
  await tick(5);
}

(async () => {
  // (A) duplicate save
  await openFresh();
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-A'), say: 'Eggs: 150 calories.' });
  let n = W.sessions.length;
  end('two eggs');
  ok('precondition A: card A waits', (await waitFor(() => W.sessions.length === n + 1, 4000)) && view().pending?.id === 'food-A');

  let releaseFix;
  const fixGate = new Promise((r) => { releaseFix = r; });
  A.fixPendingFood = async (p, c) => {
    await fixGate; // fixAnalysis is a slow AI call
    return realFix(p, c);
  };
  W.plans.push({ say: '', actions: [act('fix_food', { text: 'make it three eggs' })], notes: [] });
  end('make it three eggs');
  await tick(30);
  ok('precondition A: the fix is still running', view().phase === 'thinking');
  W.appStateCb('background');
  W.appStateCb('active');
  await tick(10);
  V.confirmTap(); // Log it on card A, live again after coming back
  await waitFor(() => saved.length === 1, 2000);
  await tick(20);
  ok('precondition A: the tap saved card A once', saved.length === 1 && saved[0] === 'food-A', saved);
  releaseFix();
  await tick(50);
  V.confirmTap(); // whatever card is showing now (none, if the late fix was dropped)
  await tick(50);
  ok('A: the late re-estimate of an already-saved card is not saved again', saved.length === 1, { saved, pending: view().pending?.id ?? null });
  A.fixPendingFood = realFix;
  V.closeVoice();

  // (B) a card from a closed request
  await openFresh();
  let releaseDescribe;
  const describeGate = new Promise((r) => { releaseDescribe = r; });
  W.execImpl = async (a) => {
    if (a.type !== 'log_food') return { ok: true };
    await describeGate; // describeMeal is a slow AI call
    return { ok: true, pending: card('food-zombie'), say: 'Pizza: 600 calories.' };
  };
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two slices of pizza' })], notes: [] });
  end('two slices of pizza');
  await tick(30);
  ok('precondition B: the estimate is still running', view().phase === 'thinking');
  V.closeVoice();
  await openFresh(); // the person opens voice again
  ok('precondition B: the new session starts with nothing waiting', view().pending === null);
  releaseDescribe();
  await tick(50);
  const zombie = view().pending?.id ?? null;
  V.confirmTap();
  await tick(50);
  ok('B: the closed request\'s card does not appear in the new session or get saved', zombie === null && !saved.includes('food-zombie'), { pending: zombie, saved });
  V.closeVoice();

  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
