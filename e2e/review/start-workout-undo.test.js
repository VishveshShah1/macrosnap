// Review check (writes lens, minor observation): start_workout's Undo deleted the session row even after the workout
// was finished by hand, losing its name and plan. It now discards the session only while that workout is still running
// with nothing logged in it (a warm-up counts as logged); otherwise it resolves false and leaves the row. Sets logged
// earlier that day, before the workout started, don't count. Calls the real gymActions directly (joins-gym.js).
// Run from macrosnap/:  node e2e/unit.js e2e/review/start-workout-undo.test.js
process.env.FAKE_OS = 'web';
const { H, G, M, store, gymEnv, dayKey } = require('./joins-gym.js');
const { ok, act, done } = H;

const BENCH = { id: 1, name: 'Barbell Bench Press', kind: 'weight', muscleGroup: 'chest' };
store.exercises = [BENCH];
const today = dayKey();
const addSet = (timestamp, setType = 'normal') =>
  store.sets.push({ id: store.nextId++, exerciseId: BENCH.id, day: today, timestamp, setIndex: 0, weightKg: 60, reps: 10, durationS: null, addedKg: null, bodyweightKg: null, setType, rpe: null, superset: null });

/** Starts an empty workout by voice from a clean slate; returns the outcome and the new session row. */
async function start() {
  store.session = null;
  store.sessions = [];
  store.sets = [];
  const o = await G.executeGymAction(act('start_workout', { name: 'empty workout' }), gymEnv());
  return { o, row: store.sessions[0] };
}
const exists = (id) => store.sessions.some((s) => s.id === id);

(async () => {
  // Still running, nothing logged: the undo removes exactly the row it created.
  let { o, row } = await start();
  ok('setup: start_workout started a session with an Undo', o.ok && !!row && !!(o.chip && o.chip.undo), { o });
  let r = await o.chip.undo();
  ok('undo of an untouched running workout: acts (never resolves false) and the session is gone', r !== false && !exists(row.id), { r, sessions: store.sessions });

  // Finished by hand (the session screen's Finish): the session and its name stay.
  ({ o, row } = await start());
  await M.finishSession(row.id);
  r = await o.chip.undo();
  ok('undo after the workout was finished by hand: resolves false and the session stays', r === false && exists(row.id), { r, sessions: store.sessions });

  // A set went in while it ran.
  ({ o, row } = await start());
  addSet(Date.now());
  r = await o.chip.undo();
  ok('undo after a set was logged in it: resolves false and the session stays live', r === false && exists(row.id) && row.endTs == null, { r, sessions: store.sessions });

  // A warm-up counts as something logged in it.
  ({ o, row } = await start());
  addSet(Date.now(), 'warmup');
  r = await o.chip.undo();
  ok('undo after only a warm-up was logged: resolves false and the session stays', r === false && exists(row.id), { r });

  // Discarded by hand already: nothing to do.
  ({ o, row } = await start());
  await M.discardSession(row.id);
  r = await o.chip.undo();
  ok('undo after the workout was discarded by hand: resolves false', r === false, { r });

  // A set from earlier today, before the workout started, does not block the undo.
  ({ o, row } = await start());
  addSet(row.startTs - 60_000);
  r = await o.chip.undo();
  ok('a set logged before the workout started does not count: the undo acts and the session is gone', r !== false && !exists(row.id), { r, sessions: store.sessions });
  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
