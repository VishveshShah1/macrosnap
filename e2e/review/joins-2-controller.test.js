// Review check joins-2 (the controller's backstop): an action that ignores its AbortSignal must not hang the turn, and
// a timeout must never say "That took too long." about a write that then lands without a chip.
//  1. The action ignores the signal: after the time limit (and a short grace) the turn says it stopped waiting (not
//     "That took too long."), finishes, and hands-free listens again. When the write lands later in the same session
//     its chip (with Undo) shows and the screens refresh.
//  2. The same, but the sheet is closed before the late result: nothing lands in the next session, and a card it
//     brings is left unsaved.
//  3. The time limit on the first of several actions: the rest are not run, and the reply says part was not done.
// Long timers are sped up 100x (as in joins-2.test.js).
// Run from macrosnap/: node e2e/unit.js e2e/review/joins-2-controller.test.js
process.env.FAKE_OS = 'android';
const realSetTimeout = global.setTimeout;
global.setTimeout = (fn, ms = 0, ...args) => realSetTimeout(fn, ms >= 1000 ? Math.ceil(ms / 100) : ms, ...args);

const { V, W, L, ok, tick, waitFor, view, act, card, end, latestAssistant, done } = require('../voicemode/harness');

const TOO_LONG = 'That took too long.';
const STOPPED = "That's taking too long, so I stopped waiting for it.";

/** An action that never looks at its signal; it answers only when release(outcome) is called. */
function deafAction() {
  const h = { release: null, started: 0 };
  W.execImpl = () => new Promise((r) => { h.started++; h.release = r; });
  return h;
}

async function openHandsFree() {
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  V.setHandsFree(true);
}

(async () => {
  ok('the line passes the echo check', !L.hasLocalIntentPhrase(STOPPED));

  // ---- 1
  await openHandsFree();
  let deaf = deafAction();
  W.plans.push({ say: 'Adding that.', actions: [act('log_saved', { targetId: 'saved-1' })], notes: [] });
  const spoken1 = W.spoken.length;
  const sessions1 = W.sessions.length;
  end('log my protein shake');
  ok('1: the turn gives up waiting', await waitFor(() => view().phase !== 'thinking' && W.spoken.length > spoken1, 4000), view().phase);
  const said1 = W.spoken.slice(spoken1).join(' ');
  ok('1: it says it stopped waiting, not that it took too long', said1.includes(STOPPED) && !said1.includes(TOO_LONG), said1);
  ok('1: hands-free listens again', await waitFor(() => W.sessions.length > sessions1, 4000));
  const refreshes = W.refreshes;
  const bumps = W.bumps;
  deaf.release({ ok: true, changed: true, say: 'Logged Protein shake.', chip: { id: 'late-1', kind: 'food', title: 'Logged Protein shake', undo: async () => {} } });
  await tick(50);
  const late = view().turns.flatMap((t) => t.chips).find((c) => c.id === 'late-1');
  ok('1: the write that landed late shows its chip, with Undo, in the same session', !!late && typeof late.undo === 'function');
  ok('1: and the screens refresh', W.refreshes > refreshes && W.bumps > bumps, { refreshes: W.refreshes - refreshes, bumps: W.bumps - bumps });
  ok('1: nothing about it is said', !W.spoken.slice(spoken1).some((s) => s.includes('Logged Protein shake')), W.spoken.slice(spoken1));
  V.closeVoice();
  await tick(20);

  // ---- 2
  await openHandsFree();
  deaf = deafAction();
  W.plans.push({ say: 'Estimating that.', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  const spoken2 = W.spoken.length;
  end('log two eggs');
  await waitFor(() => view().phase === 'speaking' || W.spoken.length > spoken2, 4000);
  V.closeVoice();
  const n2 = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n2, 4000);
  const cancels = W.cancels;
  deaf.release({ ok: true, pending: card('food-late'), say: 'Eggs: 150 calories.' });
  await tick(50);
  ok('2: a late card from the closed session does not appear in the new one', !view().pending && view().turns.length === 0, { pending: view().pending?.id, turns: view().turns.length });
  ok('2: it is left unsaved', W.cancels === cancels + 1, { cancels: W.cancels - cancels });
  ok('2: "That took too long." was never said', !W.spoken.slice(spoken2).includes(TOO_LONG) && !W.spoken.slice(spoken2).some((s) => s.includes(TOO_LONG)), W.spoken.slice(spoken2));
  V.closeVoice();
  await tick(20);

  // ---- 3
  await openHandsFree();
  W.exec.length = 0;
  deaf = deafAction();
  W.plans.push({ say: '', actions: [act('log_saved', { targetId: 'saved-1' }), act('add_water', { amount: 500, unit: 'ml' })], notes: [] });
  const spoken3 = W.spoken.length;
  end('log my shake and 500 ml of water');
  await waitFor(() => view().phase !== 'thinking' && W.spoken.length > spoken3, 4000);
  ok('3: the actions after the one that ran out of time are not run', W.exec.length === 1 && W.exec[0].action.type === 'log_saved', W.exec.map((e) => e.action.type));
  ok('3: the reply says part was not done', W.spoken.slice(spoken3).join(' ').includes(L.PLAN_NOTES.partial), W.spoken.slice(spoken3));
  deaf.release({ ok: true });
  V.closeVoice();
  await tick(20);
  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
