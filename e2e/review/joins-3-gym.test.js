// Review check joins-3, gym half: the Log sets handle gets the unit the turn is using. After "switch to pounds"
// earlier in the same plan the screen hasn't re-rendered yet and would read "135" in its old unit, so logSetAction
// passes env.unit as ExerciseScreenHandle.logSpoken's third parameter (and repeat_set passes it to repeatLast for its
// label and weight field). The controller half (actionEnv's unit right after set_units) is joins-3.test.js.
// Calls the real gymActions directly (joins-gym.js), so it does not depend on the controller.
// Run from macrosnap/:  node e2e/unit.js e2e/review/joins-3-gym.test.js
process.env.FAKE_OS = 'web';
const { H, G, R, store, gymEnv, dayKey } = require('./joins-gym.js');
const { ok, act, done } = H;
const { parseSpokenSet } = require('../../src/lib/voiceSet.ts');

const BENCH = { id: 1, name: 'Barbell Bench Press', kind: 'weight', muscleGroup: 'chest' };
store.exercises = [BENCH];
const today = dayKey();
const LB = 1 / 2.20462;
const near = (kg, want) => kg != null && Math.abs(kg - want) < 0.1;

// Log sets open on bench, rendered in kg: it parses with the unit it is given, else its own (what the real screen does).
const calls = [];
R.registerExerciseScreen({
  exerciseId: BENCH.id,
  name: BENCH.name,
  kind: 'weight',
  day: today,
  logSpoken: async (text, setType, unit) => {
    calls.push({ m: 'logSpoken', text, unit });
    const parsed = parseSpokenSet(text, { unit: unit ?? 'kg', kind: 'weight' });
    if (!parsed.ok) return { ok: false, error: parsed.message };
    const id = store.nextId++;
    store.sets.push({ id, exerciseId: BENCH.id, day: today, timestamp: Date.now(), setIndex: 0, weightKg: parsed.set.weightKg, reps: parsed.set.reps, durationS: null, addedKg: null, bodyweightKg: null, setType: 'normal', rpe: null, superset: null });
    return { ok: true, id, label: 'set', isPR: false, restSeconds: null };
  },
  repeatLast: async (unit) => {
    calls.push({ m: 'repeatLast', unit });
    const last = store.sets[store.sets.length - 1];
    const id = store.nextId++;
    store.sets.push({ ...last, id, timestamp: Date.now() });
    return { ok: true, id, label: 'set', isPR: false, restSeconds: null };
  },
  undoSet: async () => {},
  startRest() {},
  stopRest() {},
});

(async () => {
  // The turn's unit is pounds (set_units ran earlier in the plan), the screen still shows kg.
  let o = await G.executeGymAction(act('log_set', { text: '135 for 10' }), gymEnv({ unit: 'lb' }));
  const first = calls.find((c) => c.m === 'logSpoken');
  ok('log_set through the open screen passes the turn\'s unit to logSpoken', !!first && first.unit === 'lb', { calls });
  const set = store.sets[store.sets.length - 1];
  ok('so 135 is saved as pounds (61.2 kg)', o.ok && !!set && near(set.weightKg, 135 * LB), { o, savedKg: set && set.weightKg });
  ok('and read back in pounds', /135 pounds for 10/.test(o.say || ''), { say: o.say });

  // Same unit as the screen: nothing changes.
  calls.length = 0;
  o = await G.executeGymAction(act('log_set', { text: '80 for 8' }), gymEnv({ unit: 'kg' }));
  ok('in kg it passes kg', calls[0] && calls[0].unit === 'kg' && near(store.sets[store.sets.length - 1].weightKg, 80), { calls });

  // "Same again" through the screen gets the unit too (for its label and the weight it puts back on the ruler).
  calls.length = 0;
  o = await G.executeGymAction(act('repeat_set'), gymEnv({ unit: 'lb' }));
  ok('repeat_set through the open screen passes the turn\'s unit to repeatLast', o.ok && calls[0] && calls[0].m === 'repeatLast' && calls[0].unit === 'lb', { o, calls });

  // Away from the screen the parser already used env.unit (control).
  R.registerExerciseScreen({ exerciseId: 99, name: 'Other', kind: 'weight', day: today, logSpoken: async () => ({ ok: false, error: 'wrong screen' }), repeatLast: async () => ({ ok: false, error: 'wrong screen' }), undoSet: async () => {}, startRest() {}, stopRest() {} });
  o = await G.executeGymAction(act('log_set', { name: 'bench press', text: '135 for 10' }), gymEnv({ unit: 'lb' }));
  ok('control: a named set away from its screen parses in the turn\'s unit', o.ok && near(store.sets[store.sets.length - 1].weightKg, 135 * LB), { o });
  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
