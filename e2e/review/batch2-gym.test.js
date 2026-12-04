// Voice batch 2, wave 2 (docs/voice/BATCH2.md): edit_routine and create_exercise, the REAL gymActions over the
// in-memory gym harness (joins-gym.js), called directly. Routines: create, add/remove exercises, days, a ready-made
// split, delete behind a question; every change read back with an Undo that only reverses what it wrote. Custom
// exercises: equipment and kind from their words, an existing name is never added or undone, and the Undo never
// removes an exercise that has sets (deleteCustomExercise deletes them too).
// Run from macrosnap/: FAKE_OS=web node e2e/unit.js e2e/review/batch2-gym.test.js      (FAKE_OS=android too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { G, M, db, store, gymEnv } = require('./joins-gym.js');
const L = require('../../src/lib/assistantLogic.ts');
const { SPLIT_TEMPLATES } = require('../../src/lib/routines.ts');

let pass = 0;
let fail = 0;
const ok = (n, c, d = '') => {
  if (c) pass++;
  else {
    fail++;
    console.log(`FAIL ${n}${d ? ' — ' + d : ''}`);
  }
};
const safe = (n, t) => ok(`echo-safe ${n}`, !t || (!L.hasLocalIntentPhrase(t) && !L.hasLocalIntentPhrase(L.forSpeech(t))), t);
const act = (type, over = {}) => ({ type, targetId: null, screen: null, text: null, name: null, meal: null, day: null, fromDay: null, amount: null, amount2: null, unit: null, time: null, on: null, option: null, days: null, ...over });
const run = (a, env = gymEnv()) => G.executeGymAction(a, env);

// Exercises and a routines table, as db.ts keeps them.
store.exercises = [
  { id: 1, name: 'Barbell Bench Press', muscleGroup: 'chest', equipment: 'barbell', kind: 'weight', isCustom: false },
  { id: 2, name: 'Cable Face Pull', muscleGroup: 'shoulders', equipment: 'cable', kind: 'weight', isCustom: false },
  { id: 3, name: 'Dumbbell Curl', muscleGroup: 'arms', equipment: 'dumbbell', kind: 'weight', isCustom: false },
  { id: 4, name: 'Triceps Pushdown', muscleGroup: 'arms', equipment: 'cable', kind: 'weight', isCustom: false },
  { id: 5, name: 'Leg Press', muscleGroup: 'legs', equipment: 'machine', kind: 'weight', isCustom: false },
];
const routines = [];
const row = (r) => ({ id: r.id, name: r.name, day_of_week: r.days[0] ?? 0, days: JSON.stringify(r.days), exercise_ids: JSON.stringify(r.exerciseIds), target_sets: JSON.stringify(r.targetSets), is_preset: r.isPreset ? 1 : 0, created_at: r.createdAt });
Object.assign(db, {
  getRoutines: async () => JSON.parse(JSON.stringify([...routines].sort((a, b) => a.name.localeCompare(b.name)))),
  saveRoutine: async (name, days, exerciseIds, targetSets = {}, isPreset = false) => {
    const id = store.nextId++;
    routines.push({ id, name, days: [...days], exerciseIds: [...exerciseIds], targetSets: { ...targetSets }, isPreset, createdAt: Date.now() });
    return id;
  },
  updateRoutine: async (id, name, days, exerciseIds, targetSets = {}) => {
    const r = routines.find((x) => x.id === id);
    if (r) Object.assign(r, { name, days: [...days], exerciseIds: [...exerciseIds], targetSets: { ...targetSets } });
  },
  deleteRoutine: async (id) => {
    const i = routines.findIndex((x) => x.id === id);
    if (i >= 0) routines.splice(i, 1);
  },
  getRoutineRow: async (id) => {
    const r = routines.find((x) => x.id === id);
    return r ? row(r) : null;
  },
  restoreRoutineRow: async (r) => {
    if (routines.some((x) => x.id === r.id)) return false;
    routines.push({ id: r.id, name: r.name, days: JSON.parse(r.days), exerciseIds: JSON.parse(r.exercise_ids), targetSets: JSON.parse(r.target_sets), isPreset: !!r.is_preset, createdAt: r.created_at });
    return true;
  },
  // The split templates' exercises: the ones this store has, else made up ids (enough for a routine to be saved).
  findExerciseIdsByName: async (names) => names.map((n, i) => store.exercises.find((e) => e.name === n)?.id ?? 900 + i),
  addCustomExercise: async (name, muscleGroup, equipment, kind = 'weight') => {
    if (store.exercises.some((e) => e.name === name)) return;
    store.exercises.push({ id: store.nextId++, name, muscleGroup, equipment, kind, isCustom: true });
  },
  deleteCustomExercise: async (id) => {
    store.exercises = store.exercises.filter((e) => !(e.id === id && e.isCustom));
    store.sets = store.sets.filter((s) => s.exerciseId !== id);
  },
  // As db.ts: any set, cardio session or routine slot keeps a custom exercise from a voice Undo.
  exerciseInUse: async (id) => store.sets.some((s) => s.exerciseId === id) || store.cardio.some((c) => c.exerciseId === id) || routines.some((r) => r.exerciseIds.includes(id)),
});
const byName = (n) => routines.find((r) => r.name === n);

(async () => {
  // ---- create
  let o = await run(act('edit_routine', { option: 'create', name: 'arms', text: 'curls and pushdowns', days: 'monday and thursday' }));
  const arms = byName('Arms');
  ok('create: a routine with exercises and days', o.ok && arms && arms.exerciseIds.join(',') === '3,4' && arms.days.join(',') === '1,4' && o.say === 'Made a routine called Arms, with 2 exercises, on Monday and Thursday.', o.say);
  safe('create', o.say);
  const createUndo = o.chip.undo;
  o = await run(act('edit_routine', { option: 'create', name: 'Arms' }));
  ok('create: the same name again is refused', !o.ok && o.say === 'You already have a routine called Arms.' && routines.length === 1, o.say);
  o = await run(act('edit_routine', { option: 'create', name: 'Back day', text: 'zercher squats' }));
  ok('create: an exercise not in their list is named back', !o.ok && o.say === "I can't find zercher squats in your exercises. You can make it a custom exercise." && !byName('Back day'), o.say);
  safe('create missing', o.say);
  // ---- add and remove exercises
  o = await run(act('edit_routine', { option: 'add_exercise', targetId: `routine-${arms.id}`, text: 'face pulls' }));
  ok('add: face pulls to Arms', o.ok && byName('Arms').exerciseIds.join(',') === '3,4,2' && o.say === 'Added Cable Face Pull to Arms.', o.say);
  safe('add', o.say);
  ok('add: undo', (await o.chip.undo()) === true && byName('Arms').exerciseIds.join(',') === '3,4');
  o = await run(act('edit_routine', { option: 'add_exercise', name: 'arms', text: 'curls' }));
  ok('add: already in it', o.ok && !o.changed && o.say === 'Dumbbell Curl is already in Arms.', o.say);
  byName('Arms').targetSets = { 3: 4, 4: 3 };
  o = await run(act('edit_routine', { option: 'remove_exercise', name: 'arms', text: 'pushdowns' }));
  ok('remove: pushdowns out, its target goes too', o.ok && byName('Arms').exerciseIds.join(',') === '3' && JSON.stringify(byName('Arms').targetSets) === '{"3":4}' && o.say === 'Took Triceps Pushdown out of Arms.', o.say);
  ok('remove: undo puts it and its target back', (await o.chip.undo()) === true && byName('Arms').exerciseIds.join(',') === '3,4' && byName('Arms').targetSets['4'] === 3);
  o = await run(act('edit_routine', { option: 'remove_exercise', name: 'arms', text: 'leg press' }));
  ok('remove: not in it', !o.ok && o.say === "Leg Press isn't in Arms.", o.say);
  // ---- days
  o = await run(act('edit_routine', { option: 'add_days', name: 'arms', days: 'friday' }));
  ok('days: add Friday', o.ok && byName('Arms').days.join(',') === '1,4,5' && o.say === 'Arms is now on Monday, Thursday and Friday.', o.say);
  safe('days', o.say);
  const addFri = o.chip.undo;
  byName('Arms').name = 'Arms day'; // renamed on the Routines screen since
  ok('days: an undo after a change elsewhere is left', (await addFri()) === false && byName('Arms day').days.join(',') === '1,4,5');
  byName('Arms day').name = 'Arms';
  o = await run(act('edit_routine', { option: 'set_days', name: 'arms', days: 'weekdays' }));
  ok('days: set to weekdays', o.ok && byName('Arms').days.join(',') === '1,2,3,4,5' && o.say === 'Arms is now on weekdays.', o.say);
  o = await run(act('edit_routine', { option: 'remove_days', name: 'arms', days: 'weekdays' }));
  ok('days: all taken off', o.ok && byName('Arms').days.length === 0 && o.say === "Arms isn't on any day now, so you start it when you like.", o.say);
  safe('days none', o.say);
  ok('days: undo', (await o.chip.undo()) === true && byName('Arms').days.join(',') === '1,2,3,4,5');
  o = await run(act('edit_routine', { option: 'set_days', name: 'arms', days: 'weekdays' }));
  ok('days: already so', o.ok && !o.changed && o.say === 'Arms is already on weekdays.', o.say);
  o = await run(act('edit_routine', { option: 'add_days', name: 'legs', days: 'friday' }));
  ok('days: a routine that does not exist', !o.ok && o.say === "I can't find a routine called legs.", o.say);
  // ---- the create undo, after later edits, is left
  ok('create: undo after it was edited is left', (await createUndo()) === false && !!byName('Arms'));
  // ---- split
  const before = routines.length;
  o = await run(act('edit_routine', { option: 'split', amount: 4 }));
  const t4 = SPLIT_TEMPLATES.find((t) => t.daysPerWeek === 4);
  ok('split: four routines from the template', o.ok && routines.length === before + t4.routines.length && t4.routines.every((t) => routines.some((r) => r.name === t.name && r.days[0] === t.dayOfWeek)), o.say);
  ok('split: read back', o.say === 'Set up a 4-day split: Upper A on Monday, Lower A on Tuesday, Upper B on Thursday and Lower B on Friday.', o.say);
  safe('split', o.say);
  ok('split: undo removes what it made', (await o.chip.undo()) === true && routines.length === before);
  o = await run(act('edit_routine', { option: 'split', amount: 9 }));
  ok('split: no template', !o.ok && o.say === G.GYM_TEXT.splitDays, o.say);
  // ---- delete asks first; Undo puts the same row back
  o = await run(act('edit_routine', { option: 'delete', name: 'arms' }));
  ok('delete: asks first', o.ok && o.pending && o.pending.question === 'Delete the Arms routine? Your logged sets stay.' && !!byName('Arms'), o.pending && o.pending.question);
  safe('delete question', o.pending.question);
  const armsId = byName('Arms').id;
  let r2 = await o.pending.run();
  ok('delete: a yes deletes it', r2.ok && !byName('Arms') && r2.say === 'Deleted the Arms routine.', r2.say);
  ok('delete: undo, same id and contents', (await r2.chip.undo()) === true && routines.some((r) => r.id === armsId && r.exerciseIds.join(',') === '3,4' && r.days.join(',') === '1,2,3,4,5'));
  o = await run(act('edit_routine', { option: 'delete', name: 'arms' }));
  byName('Arms').exerciseIds.push(5);
  r2 = await o.pending.run();
  ok('delete: changed since is left', !r2.ok && r2.say === G.GYM_TEXT.routineChanged && !!byName('Arms'), r2.say);
  for (const k of ['routineWhich', 'routineGone', 'noRoutines', 'routineChanged', 'routineExercisesSay', 'routineDaysSay', 'splitDays', 'splitFailed', 'exerciseGroup', 'exerciseFailed']) safe(`GYM_TEXT ${k}`, G.GYM_TEXT[k]);

  // ---- create_exercise
  o = await run(act('create_exercise', { name: 'hack squat machine', option: 'legs' }));
  const hack = store.exercises.find((e) => e.name === 'Hack squat machine');
  ok('exercise: added, machine, weight and reps', o.ok && hack && hack.isCustom && hack.equipment === 'machine' && hack.kind === 'weight' && o.say === 'Added Hack squat machine to your exercises: legs, machine.', o.say);
  safe('exercise', o.say);
  ok('exercise: undo removes it while it has no sets', (await o.chip.undo()) === true && !store.exercises.some((e) => e.name === 'Hack squat machine'));
  o = await run(act('create_exercise', { name: 'pistol squat', option: 'legs' }), gymEnv({ heard: 'add a bodyweight exercise called pistol squat for legs' }));
  const pistol = store.exercises.find((e) => e.name === 'Pistol squat');
  ok('exercise: bodyweight from their words', o.ok && pistol && pistol.kind === 'bodyweight' && pistol.equipment === 'bodyweight', o.say);
  // An hour ago, so a workout started later in this check never counts it as logged since its start.
  store.sets.push({ id: store.nextId++, exerciseId: pistol.id, day: require('../../src/lib/day.ts').dayKey(), timestamp: Date.now() - 3600_000, setIndex: 0, weightKg: 70, reps: 5, setType: 'normal' });
  ok('exercise: undo leaves one that has sets', (await o.chip.undo()) === false && store.exercises.some((e) => e.id === pistol.id) && store.sets.some((s) => s.exerciseId === pistol.id));
  o = await run(act('create_exercise', { name: 'leg press', option: 'legs' }));
  ok('exercise: one that exists is said, with no Undo', o.ok && !o.chip && !o.changed && o.say === 'You already have Leg Press.', o.say);
  o = await run(act('create_exercise', { name: 'reverse hyper' }));
  ok('exercise: no muscle group asks for it', !o.ok && o.say === G.GYM_TEXT.exerciseGroup && !store.exercises.some((e) => e.name === 'Reverse hyper'), o.say);
  o = await run(act('create_exercise', { name: 'cable crunch', option: 'core' }));
  ok('exercise: cable from the name', o.ok && store.exercises.find((e) => e.name === 'Cable crunch').equipment === 'cable', o.say);
  // Review fix 1: a cardio session or a routine slot keeps it too (deleteCustomExercise would orphan them).
  o = await run(act('create_exercise', { name: 'stair climber', option: 'cardio' }));
  const stair = store.exercises.find((e) => e.name === 'Stair climber');
  store.cardio.push({ id: store.nextId++, exerciseId: stair.id, day: require('../../src/lib/day.ts').dayKey(), minutes: 20 });
  ok('exercise: undo leaves a cardio machine with a session', (await o.chip.undo()) === false && store.exercises.some((e) => e.id === stair.id));
  o = await run(act('create_exercise', { name: 'belt squat', option: 'legs' }));
  const belt = store.exercises.find((e) => e.name === 'Belt squat');
  byName('Arms').exerciseIds.push(belt.id);
  ok('exercise: undo leaves one that is in a routine', (await o.chip.undo()) === false && store.exercises.some((e) => e.id === belt.id));
  // Review fix 6: only the clause that names it decides equipment and kind.
  o = await run(act('create_exercise', { name: 'sissy squat', option: 'legs' }), gymEnv({ heard: 'add an exercise called sissy squat for legs and start a 90 seconds rest' }));
  ok('exercise: another request in the same breath is ignored', o.ok && store.exercises.find((e) => e.name === 'Sissy squat').kind === 'weight', o.say);
  o = await run(act('create_exercise', { name: 'pec deck', option: 'chest' }), gymEnv({ heard: 'add pec deck for chest, then put the assisted pull-up in my pull routine' }));
  ok('exercise: assisted in another clause is ignored', o.ok && store.exercises.find((e) => e.name === 'Pec deck').kind === 'weight', o.say);
  ok('clause naming the exercise', G.clauseNaming('pistol squat', 'add a bodyweight exercise called pistol squat for legs and start a rest') === 'add a bodyweight exercise called pistol squat for legs');


  // ---- plan_workout (wave 3): planned by the AI with real ids, read back, started only on a yes
  let planned = null;
  M.planWorkout = async (focus, minutes, signal) => {
    planned = { focus, minutes, signal };
    if (M.planThrows) throw M.planThrows;
    return { name: 'Leg Day', planned: [{ exerciseId: 5, sets: 3, reps: 10 }, { exerciseId: 3, sets: 3, reps: 12 }] };
  };
  const sig = new AbortController().signal;
  o = await run(act('plan_workout', { option: 'legs', amount: 50, unit: 'min' }), gymEnv({ signal: sig }));
  ok('plan: legs, the nearest length (50 -> 45), the turn signal', planned.focus === 'legs' && planned.minutes === 45 && planned.signal === sig);
  ok('plan: read back and asked first', o.ok && o.pending && o.pending.question === 'I planned Leg Day, about 45 minutes: Leg Press and Dumbbell Curl. Start it now?' && !store.sessions.some((x) => x.endTs == null), o.pending && o.pending.question);
  safe('plan question', o.pending.question);
  r2 = await o.pending.run();
  const live = store.sessions.find((x) => x.endTs == null);
  ok('plan: a yes starts it with the plan', r2.ok && live && live.name === 'Leg Day' && live.planned.length === 2 && r2.navigate === '/session' && r2.say === 'Leg Day started. First up: Leg Press.', r2.say);
  safe('plan started', r2.say);
  ok('plan: undo discards it while nothing is logged', (await r2.chip.undo()) === true && !store.sessions.some((x) => x.endTs == null));
  o = await run(act('plan_workout', { amount: 1, unit: 'h' }));
  ok('plan: auto focus and an hour', planned.focus === 'auto' && planned.minutes === 60 && o.pending);
  store.sessions.push({ id: store.nextId++, day: require('../../src/lib/day.ts').dayKey(), startTs: Date.now(), endTs: null, name: 'Push', planned: [] });
  r2 = await o.pending.run();
  ok('plan: a workout started meanwhile is left alone', !r2.ok && r2.say === G.GYM_TEXT.planBusy, r2.say);
  o = await run(act('plan_workout', { option: 'push' }));
  ok('plan: refused while a workout runs', !o.ok && o.say === "Finish or discard the one that's running first." && planned.focus !== 'push', o.say);
  store.sessions.forEach((x) => { if (x.endTs == null) x.endTs = Date.now(); });
  M.planThrows = Object.assign(new Error('x'), { name: 'AbortError' });
  o = await run(act('plan_workout', { option: 'pull' }));
  ok('plan: a planner failure is spoken', !o.ok && o.say === 'That took too long.', o.say);
  M.planThrows = null;
  for (const k of ['planGone', 'planBusy']) safe(`GYM_TEXT ${k}`, G.GYM_TEXT[k]);

  console.log(`${pass}/${pass + fail} passed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.log('CRASH', e && e.stack);
  process.exit(1);
});
