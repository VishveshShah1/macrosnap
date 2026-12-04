// Review check joins-1 (how a save that lands after its turn went stale is accounted for, in the same session):
//  1. Log it is tapped, the app goes to the background and back while the save runs: when it lands the card is gone
//     (it can't be saved twice), its chip (with Undo) shows, and the screens refresh.
//  2. The same for a spoken yes in hands-free: the sheet folds back into the bar as after any answered card.
//  3. Closing while a save runs: the notice is not "Left the card unsaved." and the card is not cancelled.
// Run from macrosnap/: node e2e/unit.js e2e/review/joins-1-controller.test.js
process.env.FAKE_OS = 'android';
const { V, W, ok, tick, waitFor, view, act, card, end, done } = require('../voicemode/harness');
const A = require('../voicemode/fakes/assistantActions').actionsModule;

/** confirmPending whose save finishes only when finish() is called; counts saves. */
function slowSave() {
  const h = { finish: null, saved: 0 };
  A.confirmPending = () => new Promise((r) => {
    h.finish = () => {
      h.saved++;
      r({ ok: true, clearPending: true, changed: true, say: 'Added 300 calories to breakfast.', chip: { id: `slow-${h.saved}-${Date.now()}`, kind: 'food', title: 'Logged Oats', undo: async () => {} } });
    };
  });
  return h;
}

async function cardWaiting(id, handsFree = false) {
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  if (handsFree) V.setHandsFree(true);
  W.plans.push({ say: '', actions: [act('log_food', { text: 'a bowl of oats' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card(id), say: 'Oats: about 300 calories.' });
  const m = W.sessions.length;
  end('a bowl of oats');
  await waitFor(() => W.sessions.length > m && view().pending && view().pending.promptSpokenAt > 0, 4000);
}

const chipNamed = (title) => view().turns.flatMap((t) => t.chips).find((c) => c.title === title);

(async () => {
  // ---- 1
  await cardWaiting('food-1');
  let save = slowSave();
  V.confirmTap();
  await waitFor(() => !!save.finish, 3000);
  ok('1: the card\'s buttons wait while it saves', view().busy === true);
  W.appStateCb('background');
  W.appStateCb('active');
  await tick(20);
  ok('1: still waiting after coming back (no second save possible)', view().busy === true);
  V.confirmTap(); // ignored while busy
  await tick(20);
  const refreshes = W.refreshes;
  save.finish();
  await tick(50);
  ok('1: saved once', save.saved === 1);
  ok('1: the saved card is no longer waiting', view().pending === null && view().busy === false, { pending: view().pending?.id, busy: view().busy });
  ok('1: its chip shows with Undo', typeof chipNamed('Logged Oats')?.undo === 'function');
  ok('1: the screens refresh', W.refreshes > refreshes);
  V.closeVoice();
  await tick(20);

  // ---- 2
  await cardWaiting('food-2', true);
  ok('setup 2: the card opened the sheet in hands-free', view().handsFree && !view().docked && view().pending?.id === 'food-2');
  save = slowSave();
  end('yes');
  await waitFor(() => !!save.finish, 3000);
  W.appStateCb('background');
  W.appStateCb('active');
  await tick(20);
  save.finish();
  await tick(50);
  ok('2: saved once, the card cleared', save.saved === 1 && view().pending === null);
  ok('2: its chip shows', !!chipNamed('Logged Oats'));
  ok('2: the sheet folds back into the bar', view().docked === true);
  V.closeVoice();
  await tick(20);

  // ---- 3
  await cardWaiting('food-3');
  save = slowSave();
  const cancels = W.cancels;
  V.confirmTap();
  await waitFor(() => !!save.finish, 3000);
  V.closeVoice();
  ok('3: closing while it saves does not report the card as left unsaved', view().notice !== 'Left the card unsaved.', view().notice);
  ok('3: nor cancels it', W.cancels === cancels);
  save.finish();
  await tick(50);
  ok('3: the save still completes once', save.saved === 1);

  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
