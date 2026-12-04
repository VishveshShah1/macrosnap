// Review check joins-5, gym half: the controller carries the exercise next_exercise opened into a following unnamed
// log_set by reading the id from its navigate href, so that href keeps the screenHref('exercise', id) shape,
// '/log-exercise?id=<n>'. In the two branches that open nothing (the open exercise is the last with sets left; every
// planned set is in) there is no navigate, and the reply says why. The controller half is joins-5.test.js.
// Calls the real gymActions directly (joins-gym.js).
// Run from macrosnap/:  node e2e/unit.js e2e/review/joins-5-gym.test.js
process.env.FAKE_OS = 'web';
const { H, G, R, store, gymEnv, dayKey } = require('./joins-gym.js');
const { ok, act, done } = H;
const { screenHref } = require('../../src/lib/assistantTypes.ts');

const BENCH = { id: 1, name: 'Barbell Bench Press', kind: 'weight', muscleGroup: 'chest' };
const INCLINE = { id: 2, name: 'Incline Dumbbell Press', kind: 'weight', muscleGroup: 'chest' };
store.exercises = [BENCH, INCLINE];
const today = dayKey();
const startTs = Date.now() - 30 * 60_000;
store.session = { id: 7, name: 'Push', day: today, startTs, endTs: null, planned: [{ exerciseId: 1, sets: 3, reps: 10 }, { exerciseId: 2, sets: 3, reps: 10 }] };
const addSets = (exerciseId, n) => {
  for (let i = 0; i < n; i++) store.sets.push({ id: store.nextId++, exerciseId, day: today, timestamp: Date.now(), setIndex: 0, weightKg: 60, reps: 10, durationS: null, addedKg: null, bodyweightKg: null, setType: 'normal', rpe: null, superset: null });
};
// Log sets open on bench.
R.registerExerciseScreen({ exerciseId: 1, name: BENCH.name, kind: 'weight', day: today, logSpoken: async () => ({ ok: false, error: 'unused' }), repeatLast: async () => ({ ok: false, error: 'unused' }), undoSet: async () => {}, startRest() {}, stopRest() {} });

(async () => {
  let o = await G.executeGymAction(act('next_exercise'), gymEnv());
  ok('next_exercise opens the next exercise at /log-exercise?id=<n>', o.ok && o.navigate === '/log-exercise?id=2' && o.navigate === screenHref('exercise', 2), { navigate: o.navigate });
  ok('its chip opens the same route', !!o.chip && o.chip.openHref === o.navigate, { chip: o.chip });

  // Incline is done; bench (open) is the last one with sets left: nothing to open.
  addSets(2, 3);
  o = await G.executeGymAction(act('next_exercise'), gymEnv());
  ok('when the open exercise is the last with sets left: no navigate, and it says so', o.ok && !o.navigate && /last one with sets left/.test(o.say || ''), { o });

  // Every planned set is in.
  addSets(1, 3);
  o = await G.executeGymAction(act('next_exercise'), gymEnv());
  ok('when every planned set is in: no navigate, and it says so', o.ok && !o.navigate && /Every planned set is in/.test(o.say || ''), { o });
  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
