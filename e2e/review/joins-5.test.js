// Review check joins-5: in one plan, next_exercise followed by a set said without an exercise name must log that set
// to the exercise next_exercise opened, as runActions already does for open_screen 'exercise'. Today the Log sets
// screen for the NEXT exercise opens only after the reply, so the set goes through the still-registered handle of the
// exercise being left, and the read-back ("Logged 60 kilos for 10.") names no exercise.
// Runs the real voiceMode runActions and the real gymActions (joins-gym.js).
// Run from macrosnap/:  node e2e/unit.js e2e/review/joins-5.test.js
process.env.FAKE_OS = 'android';
const { H, R, store } = require('./joins-gym.js');
const { V, W, ok, tick, waitFor, act, end, done, today } = H;

const BENCH = { id: 1, name: 'Barbell Bench Press', kind: 'weight', muscleGroup: 'chest' };
const INCLINE = { id: 2, name: 'Incline Dumbbell Press', kind: 'weight', muscleGroup: 'chest' };
store.exercises = [BENCH, INCLINE];
store.session = { id: 7, name: 'Push', day: today, startTs: Date.now() - 30 * 60_000, endTs: null, planned: [{ exerciseId: 1, sets: 3, reps: 10 }, { exerciseId: 2, sets: 3, reps: 10 }] };

// Log sets is open on bench (its screen registers this handle).
const viaBench = [];
R.registerExerciseScreen({
  exerciseId: BENCH.id,
  name: BENCH.name,
  kind: 'weight',
  day: today,
  logSpoken: async (text) => {
    viaBench.push(text);
    return { ok: true, id: 501, label: '60 kg × 10', isPR: false, restSeconds: 120 };
  },
  repeatLast: async () => ({ ok: false, error: 'No set yet.' }),
  undoSet: async () => {},
  startRest() {},
  stopRest() {},
});

(async () => {
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n);
  // "Next exercise, 60 for 10": the prompt says to leave target_id and name empty while Log sets is open.
  W.plans.push({ say: 'Moving on.', actions: [act('next_exercise'), act('log_set', { text: '60 for 10' })], notes: [] });
  const spoken = W.spoken.length;
  end('next exercise 60 for 10');
  await waitFor(() => W.spoken.length > spoken);
  await waitFor(() => W.pushes.length > 0, 3000); // the screen opens after the reply
  const benchSets = viaBench.length + store.sets.filter((s) => s.exerciseId === BENCH.id).length;
  const otherSets = store.sets.filter((s) => s.exerciseId !== BENCH.id && s.exerciseId !== INCLINE.id).length;
  ok('the set said after next_exercise is not logged to the exercise being left', benchSets === 0, { viaBenchHandle: viaBench, said: W.spoken.slice(spoken) });
  ok('nor to any exercise but the one next_exercise opened', otherSets === 0, { sets: store.sets });
  ok('next_exercise still opens the next exercise', W.pushes.includes('/log-exercise?id=2'), { pushes: W.pushes });
  await tick(20);
  V.closeVoice();
  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
