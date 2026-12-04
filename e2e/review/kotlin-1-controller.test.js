// Review check kotlin-1 (closeSession's line): closing the sheet while a screen mic (Say your set) is listening must not
// speak "Left the card unsaved." into it; the line is still shown. Reached when a card arrives (and opens the sheet)
// while Say your set is listening in hands-free, and the person closes the sheet.
// Run from macrosnap/: node e2e/unit.js e2e/review/kotlin-1-controller.test.js
process.env.FAKE_OS = 'android';
const { V, W, ok, tick, waitFor, view, act, card, end, done } = require('../voicemode/harness');
const fakeVoice = require('../voicemode/fakes/voice');

(async () => {
  V.openVoice({ source: 'bubble' });
  ok('setup: listening', await waitFor(() => W.sessions.length === 1, 4000));
  V.setHandsFree(true);
  let release;
  const gate = new Promise((r) => { release = r; });
  W.plans.push(async () => {
    await gate;
    return { say: '', actions: [act('log_food', { text: 'a protein bar' })], notes: [] };
  });
  W.execImpl = () => ({ ok: true, pending: card('food-k'), say: 'Protein bar: 200 calories.' });
  end('log a protein bar');
  ok('setup: thinking', await waitFor(() => view().phase === 'thinking', 3000));
  const screen = await fakeVoice.startVoice({ onText() {}, onError() {}, onEnd() {} }, { single: true });
  ok('setup: Say your set is listening', !!screen && W.busy === 'screen');
  release();
  ok('setup: the card opened the sheet', await waitFor(() => view().pending?.id === 'food-k' && !view().docked, 3000));
  await tick(50);
  const spoken = W.spoken.length;
  V.closeVoice();
  await tick(20);
  ok('closing over a screen mic speaks nothing', W.spoken.length === spoken, W.spoken.slice(spoken));
  ok('the line is still shown', view().notice === 'Left the card unsaved.', view().notice);
  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
