// Review check joins-1: an action outcome that arrives after its turn went stale must not be applied as if the turn
// were still live. Today runActions/localAnswerTurn/answerByTap apply it with no isStale re-check, so a late food card
// undocks the sheet over a pause route or in the background, lands in a NEW session after close + reopen (even
// replacing that session's own card), and a save that was in flight when the sheet closed completes right after
// "Left the card unsaved." was said.
// Run from macrosnap/:  node e2e/unit.js e2e/review/joins-1.test.js
process.env.FAKE_OS = 'android';
const H = require('../voicemode/harness.js');
const A = require('../voicemode/fakes/assistantActions.js').actionsModule;
const { V, W, ok, tick, waitFor, view, act, card, end, done } = H;

const LEFT = 'Left the card unsaved.';
const lastSession = () => W.sessions[W.sessions.length - 1];

/** executeAction that answers only when release() is called, like describeMeal with a real model. */
function lateCard(id) {
  const h = { release: null };
  W.execImpl = () => new Promise((r) => { h.release = () => r({ ok: true, pending: card(id), say: 'Eggs: about 236 calories.' }); });
  return h;
}

async function openHandsFree() {
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n);
  V.setHandsFree(true);
}

async function reset() {
  V.setVoiceRoute('/');
  V.closeVoice();
  W.execImpl = null;
  W.plans.length = 0;
  await tick(20);
}

/** A card asked and answered-ready: returns once the question was spoken and the mic listens again. */
async function cardWaiting(id) {
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n);
  W.plans.push({ say: '', actions: [act('log_food', { text: 'a bowl of oats' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card(id), say: 'Oats: about 300 calories.' });
  const m = W.sessions.length;
  end('a bowl of oats');
  await waitFor(() => W.sessions.length > m && view().pending && view().pending.promptSpokenAt > 0);
}

/** confirmPending whose save (addMeal) finishes only when finish() is called. */
function slowSave() {
  const h = { finish: null, saved: 0, rolledBack: 0 };
  h.restore = ((orig) => () => { A.confirmPending = orig; })(A.confirmPending);
  A.confirmPending = () => new Promise((r) => {
    h.finish = () => {
      h.saved++;
      r({ ok: true, clearPending: true, changed: true, say: 'Added 300 calories to breakfast.', chip: { id: `slow-${Date.now()}`, kind: 'food', title: 'Logged Oats', undo: async () => { h.rolledBack++; } } });
    };
  });
  return h;
}

(async () => {
  // 1. Hands-free pauses for a camera route while the estimate runs: the late card must not reopen the sheet over it.
  await openHandsFree();
  let late = lateCard('food-route');
  W.plans.push({ say: 'Estimating that.', actions: [act('log_food', { text: 'two eggs and toast' })], notes: [] });
  end('log two eggs and toast');
  await waitFor(() => !!late.release);
  V.setVoiceRoute('/capture');
  late.release();
  await tick(30);
  let st = view();
  ok('route pause: a stale card does not undock the sheet over /capture or become the waiting card',
    st.docked && (!st.pending || st.pending.id !== 'food-route'), { docked: st.docked, pending: st.pending && st.pending.id, phase: st.phase });
  await reset();

  // 2. The app goes to the background while the estimate runs (that ends the turn): the card must not land.
  await openHandsFree();
  late = lateCard('food-bg');
  W.plans.push({ say: 'Estimating that.', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  end('log two eggs');
  await waitFor(() => !!late.release);
  W.appStateCb('background');
  late.release();
  await tick(30);
  st = view();
  ok('background: a stale card does not undock the sheet or wait unasked for the return',
    st.docked && (!st.pending || st.pending.id !== 'food-bg'), { docked: st.docked, pending: st.pending && st.pending.id });
  W.appStateCb('active');
  await tick(20);
  await reset();

  // 3. Close (abandoning the request), reopen: the old estimate must not appear in the new session.
  let n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n);
  late = lateCard('food-old');
  W.plans.push({ say: 'Estimating that.', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  end('log two eggs');
  await waitFor(() => !!late.release);
  V.closeVoice();
  n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n);
  late.release();
  await tick(30);
  st = view();
  ok('close + reopen: the closed session\'s card does not appear in the new one',
    (!st.pending || st.pending.id !== 'food-old') && st.turns.length === 0, { pending: st.pending && st.pending.id, turns: st.turns.length });
  await reset();

  // 4. Close + reopen and a new card is asked before the old estimate returns: the new card must stay.
  n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n);
  late = lateCard('food-old2');
  W.plans.push({ say: 'Estimating that.', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  end('log two eggs');
  await waitFor(() => !!late.release);
  V.closeVoice();
  await cardWaiting('food-new');
  const cancelled = [];
  const cancelPending = A.cancelPending;
  A.cancelPending = (p) => { cancelled.push(p && p.id); return cancelPending(p); };
  late.release();
  await tick(30);
  A.cancelPending = cancelPending;
  st = view();
  ok('close + reopen: a late card from the closed session does not replace (or cancel) the card now waiting',
    st.pending && st.pending.id === 'food-new' && !cancelled.includes('food-new'), { pending: st.pending && st.pending.id, cancelled });
  await reset();

  // 5. A spoken yes is being saved when the sheet is closed: never both "Left the card unsaved." and a kept save.
  await cardWaiting('food-yes');
  let save = slowSave();
  let spoken = W.spoken.length;
  end('yes');
  await waitFor(() => !!save.finish);
  V.closeVoice();
  save.finish();
  await tick(30);
  let said = W.spoken.slice(spoken);
  ok('close during a spoken yes: the app does not say the card was left unsaved and then keep the save',
    !(said.includes(LEFT) && save.saved > 0 && save.rolledBack === 0), { said, saved: save.saved, rolledBack: save.rolledBack });
  save.restore();
  await reset();

  // 6. The same with Log it tapped, then Close.
  await cardWaiting('food-tap');
  save = slowSave();
  spoken = W.spoken.length;
  V.confirmTap();
  await waitFor(() => !!save.finish);
  V.closeVoice();
  save.finish();
  await tick(30);
  said = W.spoken.slice(spoken);
  ok('close during a Log it tap: the app does not say the card was left unsaved and then keep the save',
    !(said.includes(LEFT) && save.saved > 0 && save.rolledBack === 0), { said, saved: save.saved, rolledBack: save.rolledBack });
  save.restore();
  await reset();

  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
