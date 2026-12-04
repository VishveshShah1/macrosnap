// Batch 1 gym check (docs/voice/BATCH1.md 4.4, 4.8, 4.10 and 10.7): delete_set and discard_workout end to end, the REAL
// gymActions under the REAL controller (joins-gym.js: the voiceMode harness, in-memory db, workout and rest fakes).
//  1. "delete my last bench set, it was 80 for 8": [log_set bench "80 for 8", delete_set bench] asks about set 2 (the
//     one before), never the set this turn logged; a heard yes deletes set 2 only; "undo" puts the same row back (id,
//     time, set_index) with no rest, no new set; the same Undo again resolves false; an Undo after the exercise was
//     removed says "That changed since, so I left it."
//  2. the picks: a set number picks that position (also a set from this turn); a number past the list asks which; the
//     exercise open on Log sets, else the day's newest set; a cardio machine is refused with an open chip; nothing logged
//     -> noSetsOn / noSetOf; a set changed or gone since the question is left alone.
//  3. the next turn, the set logged in the turn before can be deleted (the exclusion is per turn); every way a set is
//     logged keys it (log_set and repeat_set, direct and through Log sets).
//  4. discard_workout: the question; yes -> the session row goes, its sets stay; "undo" -> the same id back, live;
//     an Undo while another workout is live -> "That changed since…"; nothing running -> the refusal; a yes after the
//     workout was finished or discarded by hand -> workoutEnded / workoutGone.
//  5. start_workout's refusal is unchanged while one runs.
// Run from macrosnap/: FAKE_OS=web node e2e/unit.js e2e/review/batch1-gym.test.js      (FAKE_OS=android too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { H, R, M, db, store, dayKey } = require('./joins-gym.js');
const { V, W, L, ok, tick, waitFor, view, act, end, done } = H;
const { parseSpokenSet } = require('../../src/lib/voiceSet.ts');

const BENCH = { id: 1, name: 'Barbell Bench Press', kind: 'weight', muscleGroup: 'chest' };
const SQUAT = { id: 2, name: 'Barbell Back Squat', kind: 'weight', muscleGroup: 'legs' };
const TREAD = { id: 3, name: 'Treadmill', kind: 'weight', muscleGroup: 'cardio' };
const FLY = { id: 4, name: 'Cable Fly', kind: 'weight', muscleGroup: 'chest' };
store.exercises = [BENCH, SQUAT, TREAD, FLY];
const today = dayKey();
const CHANGED = 'That changed since, so I left it.';
const TAIL = ' The sets you logged stay in your log.';

const row = (o) => ({ id: store.nextId++, exerciseId: BENCH.id, day: today, timestamp: Date.now(), setIndex: 0, weightKg: 60, reps: 10, durationS: null, addedKg: null, bodyweightKg: null, setType: 'normal', rpe: null, superset: null, ...o });
const has = (id) => store.sets.some((s) => s.id === id);
const clockOf = (ts) => L.sayClock(new Date(ts).getHours() * 60 + new Date(ts).getMinutes());

// Counts what an Undo must never do: save a new set or start a rest.
let adds = 0;
let rests = 0;
const realAdd = db.addWorkoutSet;
db.addWorkoutSet = async (...a) => {
  adds++;
  return realAdd(...a);
};
const realRest = M.scheduleRestAlert;
M.scheduleRestAlert = async (...a) => {
  rests++;
  return realRest(...a);
};

async function say(heard) {
  const n = W.sessions.length;
  end(heard);
  await waitFor(() => W.sessions.length > n || (view().phase === 'idle' && W.sessions.length >= n), 5000);
  await tick(20);
}

async function fresh() {
  V.closeVoice();
  await tick(5);
  W.plans.length = 0;
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  await tick(5);
}

/** One planner turn with these actions (the harness skips normalisePlan: a card action goes last). */
const plan = (actions, heard) => {
  W.plans.push({ say: '', actions, notes: [] });
  return say(heard);
};
const spoken = () => W.spoken.at(-1) || '';
const question = () => (view().pending && view().pending.kind === 'confirm' ? view().pending.question : null);
const chips = () => view().turns.flatMap((t) => t.chips);
const chipTitled = (title) => chips().filter((c) => c.title === title).at(-1);
const benchOrder = async () => ((await db.getWorkoutForDay(today)).find((g) => g.exercise.id === BENCH.id)?.sets ?? []).map((s) => s.id);

(async () => {
  // ---- 1. "delete my last bench set, it was 80 for 8"
  await fresh();
  const t0 = Date.now() - 10 * 60_000;
  const s1 = row({ timestamp: t0, setIndex: 1, weightKg: 70, reps: 8 });
  const s2 = row({ timestamp: t0 + 3 * 60_000, setIndex: 2, weightKg: 75, reps: 8 });
  store.sets.push(s1, s2);
  const s2Before = { ...s2 };
  await plan([act('log_set', { name: 'bench', text: '80 for 8' }), act('delete_set', { name: 'bench' })], 'delete my last bench set, it was 80 for 8');
  const s3 = store.sets.find((s) => s.weightKg === 80 && s.reps === 8);
  ok('1: setup: the log_set ran first and logged 80 for 8 as set 3', !!s3 && store.sets.length === 3, store.sets);
  const Q1 = 'Delete set 2 of Barbell Bench Press, 75 kilos for 8, from today?';
  ok('1: the question names set 2 (75 kilos for 8), not the set this turn logged', question() === Q1, question());
  ok('1: it is read out last, after the new set\'s read-back', spoken().endsWith(Q1) && spoken().includes('80 kilos for 8'), spoken());
  await say('yes');
  ok('1: a heard yes deletes set 2 only', !has(s2.id) && has(s1.id) && has(s3.id) && store.sets.length === 2, store.sets.map((s) => s.id));
  ok('1: the read-back', spoken() === 'Deleted set 2 of Barbell Bench Press.', spoken());
  ok('1: the question is answered', view().pending === null);
  const delChip = chipTitled('Deleted 75 kg × 8');
  ok('1: the chip: "Deleted 75 kg × 8", exercise, set and day, with an Undo', !!delChip && delChip.kind === 'gym' && delChip.detail === 'Barbell Bench Press · set 2 · today' && typeof delChip.undo === 'function', delChip);
  const undoFn = delChip && delChip.undo;
  const restBefore = store.rest;
  const addsBefore = adds;
  const restsBefore = rests;
  await say('undo');
  const back = store.sets.find((s) => s.id === s2.id);
  ok('1: "undo" puts set 2 back with the same id, timestamp and set_index', !!back && back.timestamp === s2Before.timestamp && back.setIndex === 2, back);
  ok('1: every column as it was', !!back && Object.keys(s2Before).every((k) => back[k] === s2Before[k]), { back, s2Before });
  ok('1: it is set 2 again on the screen', JSON.stringify(await benchOrder()) === JSON.stringify([s1.id, s2.id, s3.id]), await benchOrder());
  ok('1: it saves no new set (addWorkoutSet not called; three sets)', adds === addsBefore && store.sets.length === 3, { adds: adds - addsBefore, sets: store.sets.length });
  ok('1: it starts no rest (store.rest unchanged, no rest scheduled)', store.rest === restBefore && rests === restsBefore, { rest: store.rest, rests: rests - restsBefore });
  ok('1: "Undone: Deleted 75 kg × 8." (said as "75 kilos for 8")', spoken() === 'Undone: Deleted 75 kilos for 8.', spoken());
  const again = undoFn ? await undoFn() : null;
  ok('1: the same Undo again resolves false (the set is back already) and adds nothing', again === false && store.sets.length === 3, { again, sets: store.sets.length });
  // The exercise removed since (deleteCustomExercise takes its sets with it): the Undo leaves it, and the controller says so.
  store.sets.push(row({ exerciseId: FLY.id, timestamp: Date.now() - 60_000, weightKg: 15, reps: 12 }));
  await plan([act('delete_set', { name: 'cable fly' })], 'delete my cable fly set');
  ok('1: setup: the cable fly question', question() === 'Delete set 1 of Cable Fly, 15 kilos for 12, from today?', question());
  await say('yes');
  store.exercises = store.exercises.filter((e) => e.id !== FLY.id);
  await say('undo');
  ok('1: an Undo after the exercise was removed: "That changed since, so I left it." and no set comes back', spoken() === CHANGED && !store.sets.some((s) => s.exerciseId === FLY.id), spoken());
  store.exercises = [BENCH, SQUAT, TREAD, FLY];

  // ---- 2. The picks.
  await fresh();
  await plan([act('delete_set', { name: 'bench', amount: 1 })], 'delete set 1 of bench');
  ok('2: "set 1" picks position 1', question() === 'Delete set 1 of Barbell Bench Press, 70 kilos for 8, from today?', question());
  await say('no');
  ok('2: setup: turned down, nothing deleted', view().pending === null && store.sets.length === 3);
  await plan([act('log_set', { name: 'bench', text: '85 for 5' }), act('delete_set', { name: 'bench', amount: 4 })], 'log 85 for 5 on bench and delete set 4');
  const s4 = store.sets.find((s) => s.weightKg === 85);
  ok('2: an explicit set number may name the set this turn logged', !!s4 && question() === 'Delete set 4 of Barbell Bench Press, 85 kilos for 5, from today?', question());
  await say('yes');
  ok('2: and the yes deletes it', !!s4 && !has(s4.id) && store.sets.length === 3);
  await plan([act('delete_set', { name: 'bench', amount: 7 })], 'delete set 7 of bench');
  ok('2: a number past the list asks which, and nothing waits', spoken() === 'There are 3 sets of Barbell Bench Press today. Which set number was it?' && view().pending === null, spoken());
  const sq = row({ exerciseId: SQUAT.id, timestamp: Date.now(), weightKg: 100, reps: 5 }); // the day's newest set
  store.sets.push(sq);
  await plan([act('delete_set', { name: 'squat', amount: 2 })], 'delete squat set 2');
  ok('2: with one set: "There is 1 set …"', spoken() === 'There is 1 set of Barbell Back Squat today. Which set number was it?' && view().pending === null, spoken());
  // No name, nothing open: the exercise of the day's newest set.
  await plan([act('delete_set')], 'delete my last set');
  ok('2: no name and nothing open: the day\'s newest set', question() === 'Delete set 1 of Barbell Back Squat, 100 kilos for 5, from today?', question());
  await say('no');
  // No name, Log sets open on bench: bench's newest set, though the squat set is newer.
  const off = R.registerExerciseScreen({ exerciseId: BENCH.id, name: BENCH.name, kind: 'weight', day: today, logSpoken: async () => ({ ok: false, error: 'unused' }), repeatLast: async () => ({ ok: false, error: 'unused' }), undoSet: async () => {}, startRest() {}, stopRest() {} });
  await plan([act('delete_set')], 'delete my last set');
  ok('2: no name with Log sets open on bench: bench\'s newest set', question() === 'Delete set 3 of Barbell Bench Press, 80 kilos for 8, from today?', question());
  await say('no');
  off();
  // A cardio machine: refused, with a chip that opens its screen.
  await plan([act('delete_set', { name: 'treadmill' })], 'delete my treadmill set');
  const open = chips().at(-1);
  ok('2: a cardio machine is refused', spoken() === 'Treadmill logs cardio sessions, not sets. You can remove a session on its screen.' && view().pending === null, spoken());
  ok('2: with an open chip to its screen', !!open && open.kind === 'open' && open.openHref === '/log-exercise?id=3' && !open.undo, open);
  // Nothing logged.
  await plan([act('delete_set', { day: 'yesterday' })], 'delete my last set from yesterday');
  ok('2: nothing logged that day: noSetsOn', spoken() === "There aren't any sets logged yesterday." && view().pending === null, spoken());
  await plan([act('delete_set', { name: 'squat', day: 'yesterday' })], 'delete my squat set from yesterday');
  ok('2: nothing of that exercise that day: noSetOf', spoken() === "There isn't a set of Barbell Back Squat logged yesterday." && view().pending === null, spoken());
  await plan([act('delete_set', { name: 'cable fly' })], 'delete my cable fly set');
  ok('2: an exercise with no sets today: noSetOf', spoken() === "There isn't a set of Cable Fly logged today.", spoken());
  // Changed or gone between the question and the yes.
  await plan([act('delete_set', { name: 'squat' })], 'delete my squat set');
  ok('2: setup: the squat question', question() === 'Delete set 1 of Barbell Back Squat, 100 kilos for 5, from today?', question());
  store.sets.find((s) => s.id === sq.id).reps = 6; // edited on the screen since
  await say('yes');
  ok('2: a set edited since the question is left: setChanged', spoken() === 'That set changed since I asked, so I left it.' && has(sq.id) && view().pending === null, spoken());
  await plan([act('delete_set', { name: 'squat' })], 'delete my squat set');
  store.sets = store.sets.filter((s) => s.id !== sq.id); // deleted on the screen since
  await say('yes');
  ok('2: a set deleted since the question: setGone', spoken() === 'That set was already deleted.' && view().pending === null, spoken());

  // ---- 3. The next turn, the set logged in the turn before can be deleted.
  await fresh();
  await plan([act('log_set', { name: 'squat', text: '110 for 3' })], 'squat 110 for 3');
  const s5 = store.sets.find((s) => s.weightKg === 110);
  ok('3: setup: logged in this turn', !!s5);
  await plan([act('delete_set', { name: 'squat' })], 'delete my last squat set');
  ok('3: next turn, the set just logged is the one asked about', question() === 'Delete set 1 of Barbell Back Squat, 110 kilos for 3, from today?', question());
  await say('yes');
  ok('3: and the yes deletes it', !!s5 && !has(s5.id), store.sets.map((s) => s.id));
  // Every way a set is logged keys it for the turn: the direct repeat, and log_set and repeat_set through Log sets.
  const sqA = row({ exerciseId: SQUAT.id, timestamp: Date.now() - 2000, weightKg: 100, reps: 5 });
  const sB = row({ timestamp: Date.now() - 1000, weightKg: 82.5, reps: 6 });
  store.sets.push(sqA, sB);
  await plan([act('repeat_set', { name: 'squat' }), act('delete_set')], 'same again on squat and delete my last set');
  ok('3: setup: the direct repeat logged a second squat set', store.sets.filter((s) => s.exerciseId === SQUAT.id).length === 2);
  ok("3: [repeat_set squat, delete_set]: the repeat is skipped, so the day's newest set before this turn (bench) is asked about", question() === 'Delete set 4 of Barbell Bench Press, 82.5 kilos for 6, from today?', question());
  await say('no');
  const benchSets = () => store.sets.filter((s) => s.exerciseId === BENCH.id);
  const offScreen = R.registerExerciseScreen({
    exerciseId: BENCH.id,
    name: BENCH.name,
    kind: 'weight',
    day: today,
    logSpoken: async (text) => {
      const p = parseSpokenSet(text, { unit: 'kg', kind: 'weight' });
      if (!p.ok) return { ok: false, error: p.message };
      const s = row({ weightKg: p.set.weightKg, reps: p.set.reps });
      store.sets.push(s);
      return { ok: true, id: s.id, label: `${s.weightKg} kg × ${s.reps}`, isPR: false, restSeconds: null };
    },
    repeatLast: async () => {
      const last = benchSets().at(-1);
      const s = row({ weightKg: last.weightKg, reps: last.reps });
      store.sets.push(s);
      return { ok: true, id: s.id, label: `${s.weightKg} kg × ${s.reps}`, isPR: false, restSeconds: null };
    },
    undoSet: async () => {},
    startRest() {},
    stopRest() {},
  });
  await plan([act('log_set', { text: '90 for 3' }), act('delete_set')], 'log 90 for 3 and delete my last set');
  ok('3: setup: log_set went through Log sets', benchSets().at(-1)?.weightKg === 90);
  ok('3: [log_set, delete_set] on Log sets: the set just logged is skipped', question() === 'Delete set 4 of Barbell Bench Press, 82.5 kilos for 6, from today?', question());
  await say('no');
  await plan([act('repeat_set'), act('delete_set')], 'same again and delete my last set');
  ok('3: setup: repeat_set went through Log sets', benchSets().length === 6 && benchSets().at(-1)?.weightKg === 90);
  ok('3: [repeat_set, delete_set] on Log sets: the repeat is skipped, the 90 for 3 from the turn before is asked about', question() === 'Delete set 5 of Barbell Bench Press, 90 kilos for 3, from today?', question());
  await say('no');
  offScreen();

  // ---- 4. discard_workout.
  await fresh();
  store.sets = [];
  store.session = null;
  store.sessions = [];
  const started = Date.now() - 25 * 60_000;
  const planned = [{ exerciseId: BENCH.id, sets: 3, reps: 8 }];
  store.sessions.push({ id: 500, day: today, startTs: started, endTs: null, name: 'Push', planned, notes: 'felt strong' });
  store.sets.push(row({ timestamp: started - 60_000 }), row({ timestamp: started + 60_000 }), row({ timestamp: started + 120_000, setType: 'warmup' }));
  await plan([act('discard_workout')], "cancel this workout, I'm going home");
  const DQ = `Discard the Push workout you started 25 minutes ago?${TAIL}`;
  ok('4: the question', question() === DQ && spoken().endsWith(DQ), { question: question(), spoken: spoken() });
  await say('yes');
  ok('4: yes -> the session row is gone', !store.sessions.some((s) => s.id === 500) && view().pending === null, store.sessions);
  ok('4: its sets are all still there', store.sets.length === 3, store.sets.length);
  ok('4: the read-back', spoken() === `Discarded the Push workout.${TAIL}`, spoken());
  const dChip = chipTitled('Discarded Push');
  ok('4: the chip: start time and the sets kept (warm-ups included, not the one before it)', !!dChip && dChip.kind === 'gym' && dChip.detail === `Started ${clockOf(started)} · 2 sets kept` && typeof dChip.undo === 'function', dChip);
  await say('undo');
  const restored = store.sessions.find((s) => s.id === 500);
  ok('4: "undo" -> the same id back, live, with its name, start, plan and notes', !!restored && restored.endTs === null && restored.name === 'Push' && restored.startTs === started && restored.day === today && JSON.stringify(restored.planned) === JSON.stringify(planned) && restored.notes === 'felt strong', restored);
  ok('4: "Undone: Discarded Push."', spoken() === 'Undone: Discarded Push.', spoken());
  // Discarded again, then another workout started by hand: the Undo leaves both as they are.
  await plan([act('discard_workout')], 'scrap my workout');
  ok('4: setup: asked again', question() === DQ, question());
  await say('yes');
  const legs = await M.startSession('Legs', []);
  await say('undo');
  ok('4: an Undo while another workout is live: "That changed since…", the discarded one stays gone', spoken() === CHANGED && !store.sessions.some((s) => s.id === 500), { spoken: spoken(), sessions: store.sessions });
  ok('4: and the other one stays live', store.sessions.find((s) => s.id === legs.id)?.endTs === null);
  // Nothing running.
  await M.finishSession(legs.id);
  await plan([act('discard_workout')], 'cancel my workout');
  ok("4: nothing running: \"There isn't a workout running.\"", spoken() === "There isn't a workout running." && view().pending === null, spoken());
  // Finished by hand between the question and the yes.
  const pull = await M.startSession('Pull', []);
  await plan([act('discard_workout')], 'cancel my workout');
  ok('4: just started: "you just started"', question() === `Discard the Pull workout you just started?${TAIL}`, question());
  await M.finishSession(pull.id);
  await say('yes');
  ok('4: a yes after it was finished by hand: workoutEnded, and it stays', spoken() === 'That workout already ended.' && store.sessions.some((s) => s.id === pull.id) && view().pending === null, spoken());
  // Discarded by hand between the question and the yes.
  const upper = await M.startSession(null, []);
  await plan([act('discard_workout')], 'cancel my workout');
  ok('4: no name: "this workout"', question() === `Discard this workout you just started?${TAIL}`, question());
  await M.discardSession(upper.id);
  await say('yes');
  ok('4: a yes after it was discarded by hand: workoutGone', spoken() === 'That workout was already discarded.' && view().pending === null, spoken());

  // ---- 5. start_workout's refusal while one runs.
  await fresh();
  const running = await M.startSession('Push', []);
  const before = store.sessions.length;
  await plan([act('start_workout', { name: 'legs' })], 'start legs');
  ok("5: start_workout while one runs: \"Finish or discard the one that's running first.\"", spoken() === "Finish or discard the one that's running first." && store.sessions.length === before, spoken());
  ok('5: the running one is untouched', store.sessions.find((s) => s.id === running.id)?.endTs === null);
  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
