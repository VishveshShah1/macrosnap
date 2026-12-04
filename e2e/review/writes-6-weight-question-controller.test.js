// Integration check after the writes-6 fix, controller side: while the weigh-in jump question waits, the controller
// hands that question to the executor with the next log_weight (so it can tell its own question), and an outcome that
// settles it (clearPending, no new card) clears it: the question is not asked again, and a later yes runs nothing.
// The executor side is e2e/review/writes-6-weight-question.test.js.
// Drives the real voiceMode.ts with the e2e/voicemode fakes (planner, actions, mic, speech).
// Run from macrosnap/:  node e2e/unit.js e2e/review/writes-6-weight-question-controller.test.js   (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const path = require('path');
const { V, W, ok, tick, waitFor, view, act, end, done } = require(path.join(__dirname, '..', 'voicemode', 'harness.js'));
const A = require(path.join(__dirname, '..', 'voicemode', 'fakes', 'assistantActions.js')).actionsModule;

/** Ends the current listen with `heard` and waits for the turn to finish (the next listen, or idle). */
async function say(heard) {
  const n = W.sessions.length;
  end(heard);
  await waitFor(() => W.sessions.length === n + 1 || (view().phase === 'idle' && W.sessions.length > n), 5000);
  await tick(20);
}

(async () => {
  W.plans.length = 0;
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length === n + 1, 4000);
  await tick(5);
  A.confirmPending = async (p) => (p.kind === 'confirm' ? p.run() : { ok: false });

  let saved81 = 0;
  const question = {
    kind: 'confirm',
    id: 'confirm-weight-1',
    question: "That's a big change from 72.4 kg. Should I log 81 kg?",
    askedTurn: 0,
    promptSpokenAt: 0,
    run: async () => {
      saved81++;
      return { ok: true, clearPending: true, changed: true, say: 'Logged 81 kg, replacing 72.4 kg.' };
    },
  };
  W.plans.push({ say: 'Logging your weight.', actions: [act('log_weight', { amount: 81 })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: question });
  await say('I weigh 81');
  ok('precondition: the jump question waits and was asked last', view().pending?.id === 'confirm-weight-1' && /Should I log 81 kilos\?$/.test(W.spoken.at(-1) || ''), { pending: view().pending?.id, spoken: W.spoken.at(-1) });

  // "Sorry, 71.4": the real executor saves it and settles its own question (clearPending).
  W.plans.push({ say: 'Logging your weight.', actions: [act('log_weight', { amount: 71.4 })], notes: [] });
  W.execImpl = () => ({ ok: true, changed: true, clearPending: true, say: 'Logged 71.4 kg, replacing 72.4 kg.', chip: { id: 'chip-w', kind: 'body', title: 'Weight 71.4 kg', undo: async () => true } });
  const spokenBefore = W.spoken.length;
  await say('sorry, 71.4');
  const handed = W.exec.at(-1);
  ok('the waiting question reaches the executor with the weigh-in', handed && handed.action.type === 'log_weight' && handed.pending && handed.pending.id === 'confirm-weight-1', handed && { type: handed.action.type, pending: handed.pending && handed.pending.id });
  ok('the settled question is cleared', view().pending === null, view().pending);
  const reply = W.spoken.slice(spokenBefore).join(' ');
  ok('and not asked again', /Logged 71\.4 kilos, replacing 72\.4 kilos\./.test(reply) && !/Should I log 81/.test(reply), reply);

  // A later yes has nothing to answer: it goes to the planner, and the 81 kg question never runs.
  W.plans.push({ say: 'Noted.', actions: [], notes: [] });
  await say('yes');
  ok('a later yes never saves the old number', saved81 === 0, { saved81 });

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('FAIL harness error', e && e.stack);
  process.exit(1);
});
