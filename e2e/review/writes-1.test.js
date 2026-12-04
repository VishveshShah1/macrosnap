// Review check writes-1: tapping the orb to cut off a reply must not let a bare "okay" answer a delete question
// whose re-ask had not played yet in that reply (assistantTypes.ts: "A yes only counts when the person said it after
// the question finished playing"). voiceMode.ts bargeIn() stamps promptSpokenAt on any tap while speaking.
// Drives the real voiceMode.ts with the e2e/voicemode fakes (planner, actions, mic, speech).
// Run from macrosnap/:  node e2e/unit.js e2e/review/writes-1.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const path = require('path');
const { V, W, ok, tick, waitFor, view, act, end, done } = require(path.join(__dirname, '..', 'voicemode', 'harness.js'));
const A = require(path.join(__dirname, '..', 'voicemode', 'fakes', 'assistantActions.js')).actionsModule;

(async () => {
  V.openVoice({ source: 'bubble' });
  await tick(5);

  // Turn 1: "delete the porridge" -> the delete question is asked in full and waits.
  let deleted = 0;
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
  A.confirmPending = async (p) => (p.kind === 'confirm' ? p.run() : { ok: false });
  W.plans.push({ say: '', actions: [act('delete_meal', { name: 'porridge' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: question });
  let n = W.sessions.length;
  end('delete the porridge');
  ok('precondition: turn 1 asked the delete question and listens again', await waitFor(() => W.sessions.length === n + 1, 4000) && view().pending?.id === 'del-1');

  // Turn 2: the person puts it off with an unrelated question. The answer is long; the app re-asks the delete
  // question at its very end.
  W.autoFinishSpeech = false;
  W.plans.push({ say: "You've had 1,450 calories and 92 grams of protein so far today, with about 600 calories left for dinner.", actions: [], notes: [] });
  n = W.sessions.length;
  end('wait how many calories have I had today');
  ok('precondition: turn 2 is reading the long answer', await waitFor(() => view().phase === 'speaking', 3000));
  ok('precondition: the delete question still waits, nothing deleted', view().pending?.id === 'del-1' && deleted === 0, { deleted });

  // The person taps the orb while the answer is being read, before the re-asked question plays...
  V.tapOrb();
  ok('precondition: the tap opened the mic', await waitFor(() => W.sessions.length === n + 1, 3000));
  W.autoFinishSpeech = true;
  // ...and acknowledges the answer with a bare "okay". After a fix this reaches the planner: give it a harmless plan.
  W.plans.push({ say: 'Noted.', actions: [], notes: [] });
  const n3 = W.sessions.length;
  end('okay');
  await waitFor(() => W.sessions.length === n3 + 1 || view().phase === 'idle', 4000);
  await tick(20);
  ok('a bare "okay" after cutting off the reply (re-asked question not played) does not delete', deleted === 0, { deleted, spoken: W.spoken.at(-1) });

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
