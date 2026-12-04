// Review check joins-4, gym half: an Undo that deliberately does nothing because things changed since resolves false
// (DoneChip.undo, assistantTypes.ts); one that acted never does (true or void), so the controller can tell them apart. Covers
// start_rest (ran out, or a newer rest), stop_rest (another rest started, or it would have ended), set_rest_length
// (changed by hand since: nothing is written) and finish_workout (another workout is live). The controller half (say
// so, leave the chip not undone) is joins-4.test.js. Calls the real gymActions directly (joins-gym.js).
// Run from macrosnap/:  node e2e/unit.js e2e/review/joins-4-gym.test.js
process.env.FAKE_OS = 'web';
const { H, G, M, store, gymEnv } = require('./joins-gym.js');
const { ok, act, tick, done } = H;

const run = (type, extra) => G.executeGymAction(act(type, extra), gymEnv());
const resetSessions = () => {
  store.session = null;
  store.sessions = [];
};

(async () => {
  // --- start_rest
  store.rest = null;
  let o = await run('start_rest', { amount: 90, unit: 's' });
  ok('start_rest: the rest runs, with an Undo', !!store.rest && !!(o.chip && o.chip.undo), { o, rest: store.rest });
  let r = await o.chip.undo();
  ok('start_rest undo while it runs: acts (never resolves false) and stops it', r !== false && store.rest === null, { r, rest: store.rest });

  o = await run('start_rest', { amount: 90, unit: 's' });
  store.rest.endsAt = Date.now() - 1000; // it ran out
  r = await o.chip.undo();
  ok('start_rest undo after it ran out: resolves false', r === false, { r });

  o = await run('start_rest', { amount: 90, unit: 's' });
  const newer = { endsAt: Date.now() + 200_000, label: 'Squat' };
  store.rest = newer; // a set logged since started its own rest
  r = await o.chip.undo();
  ok('start_rest undo after a newer rest started: resolves false and the newer rest stays', r === false && store.rest === newer, { r, rest: store.rest });

  // --- stop_rest
  const running = { endsAt: Date.now() + 100_000, label: 'Bench' };
  store.rest = { ...running };
  o = await run('stop_rest');
  ok('stop_rest stops the rest, with an Undo', store.rest === null && !!(o.chip && o.chip.undo), { o });
  r = await o.chip.undo();
  ok('stop_rest undo: acts (never resolves false) and the rest is back with the time it had', r !== false && !!store.rest && store.rest.endsAt === running.endsAt, { r, rest: store.rest });

  store.rest = { endsAt: Date.now() + 100_000, label: 'Bench' };
  o = await run('stop_rest');
  const other = { endsAt: Date.now() + 150_000, label: 'Squat' };
  store.rest = other;
  r = await o.chip.undo();
  ok('stop_rest undo after another rest started: resolves false and that rest stays', r === false && store.rest === other, { r, rest: store.rest });

  store.rest = { endsAt: Date.now() + 1300, label: 'Bench' };
  o = await run('stop_rest');
  await tick(400); // it would have ended (within a second) by now
  r = await o.chip.undo();
  ok('stop_rest undo when the rest would have ended: resolves false and nothing restarts', r === false && store.rest === null, { r, rest: store.rest });

  // --- set_rest_length
  store.restSeconds = 120;
  o = await run('set_rest_length', { amount: 3, unit: 'min' });
  ok('set_rest_length writes the new default', o.ok && store.restSeconds === 180, { o, restSeconds: store.restSeconds });
  r = await o.chip.undo();
  ok('set_rest_length undo while it still holds: acts (never resolves false) and restores the old default', r !== false && store.restSeconds === 120, { r, restSeconds: store.restSeconds });

  o = await run('set_rest_length', { amount: 3, unit: 'min' });
  store.restSeconds = 150; // moved on the Log sets slider since
  r = await o.chip.undo();
  ok('set_rest_length undo after a hand change: resolves false and the hand-set length stays', r === false && store.restSeconds === 150, { r, restSeconds: store.restSeconds });

  // --- finish_workout
  resetSessions();
  await run('start_workout', { name: 'empty workout' });
  const id = store.sessions[0] && store.sessions[0].id;
  o = await run('finish_workout');
  ok('finish_workout finishes the workout, with an Undo', o.ok && store.sessions[0].endTs != null && !!(o.chip && o.chip.undo), { o, sessions: store.sessions });
  r = await o.chip.undo();
  ok('finish undo with nothing else live: acts (never resolves false) and the workout is live again', r !== false && store.sessions[0].endTs == null, { r, sessions: store.sessions });

  o = await run('finish_workout');
  const legs = await M.startSession('Legs', []); // started by hand since
  r = await o.chip.undo();
  const first = store.sessions.find((s) => s.id === id);
  const second = store.sessions.find((s) => s.id === legs.id);
  ok('finish undo while another workout is live: resolves false, the finished one stays finished and the other live', r === false && first.endTs != null && second.endTs == null, { r, sessions: store.sessions });
  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
