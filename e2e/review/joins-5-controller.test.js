// Review check joins-5 (the controller's part, every next_exercise outcome): a set said without an exercise name after
// next_exercise in the same plan goes to the exercise next_exercise opened (read from its '/log-exercise?id=N' route),
// never to the exercise being left.
//  a. it opened exercise 12: the set goes to ex-12;
//  b. its route can't be read: the set waits (nothing logged);
//  c. it stayed on the open exercise (the one with sets left, no route): the set stays with the open screen;
//  d. it failed (no workout running): the set waits.
// Run from macrosnap/: node e2e/unit.js e2e/review/joins-5-controller.test.js
process.env.FAKE_OS = 'web';
const { V, W, ok, tick, waitFor, view, act, done } = require('../voicemode/harness');

async function plan(nextOutcome) {
  // A route opens after the reply, which closes the sheet in conversation mode: every case starts a fresh session.
  V.closeVoice();
  V.openVoice({ source: 'bubble' });
  await tick(5);
  W.exec.length = 0;
  W.execImpl = (a) => (a.type === 'next_exercise' ? nextOutcome : { ok: true, say: 'Logged 60 kilos for 10.', changed: true });
  W.plans.push({ say: '', actions: [act('next_exercise'), act('log_set', { text: '60 for 10' })], notes: [] });
  const spoken = W.spoken.length;
  V.submitText('next exercise 60 for 10');
  await waitFor(() => W.spoken.length > spoken && view().phase !== 'thinking' && view().phase !== 'speaking', 4000);
  await tick(20);
  return W.exec.find((e) => e.action.type === 'log_set')?.action ?? null;
}

(async () => {
  let set = await plan({ ok: true, say: 'Next: Incline Press.', navigate: '/log-exercise?id=12' });
  ok('a: the unnamed set goes to the exercise next_exercise opened', set?.targetId === 'ex-12' && set.name === null, set);

  set = await plan({ ok: true, say: 'Next: something.', navigate: '/log-exercise?id=abc' });
  ok('b: a route that can\'t be read holds the set back', set === null, set);

  set = await plan({ ok: true, say: 'Bench is the last one with sets left: set 3 of 3, 10 reps.' });
  ok('c: staying on the open exercise leaves the set with the open screen', !!set && set.targetId === null && set.name === null, set);

  set = await plan({ ok: false, say: "There isn't a workout running. Start one first." });
  ok('d: a next_exercise that failed holds the set back', set === null, set);

  V.closeVoice();
  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
