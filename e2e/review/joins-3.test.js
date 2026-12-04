// Review check joins-3 (web build): after set_units, a later action in the SAME plan must use the new unit.
// actionEnv() copies `unit` from the bridge, and only VoiceLayer's effect rewrites the bridge (after React re-renders).
// store.setUnit is setUnitState(next) then `await setWeightUnitPref(next)`, which on the web is a synchronous
// localStorage write, so setUnits resolves in microtasks and runActions builds the next action's env before React has
// rendered (checked against real react-dom 19.2.3: the effect sees the new unit only after the next action's env was
// built). The Log sets screen's handle has the same gap: spokenSet parses with the screen's render-time unit.
// "Switch to pounds and log 135 for 10" then saves 135 kg instead of 61.2 kg, through either path.
//
// React's timing is modelled, not run: the re-render and its passive effect are tasks on React's own scheduler
// package (how react-dom schedules a DefaultLane update made outside an event); the localStorage write resolves at
// once. The sets go through the real gymActions (joins-gym.js).
// Run from macrosnap/:  node e2e/unit.js e2e/review/joins-3.test.js
process.env.FAKE_OS = 'web';
const { H, G, R, store } = require('./joins-gym.js');
const { V, W, L, ok, tick, waitFor, act, done, today } = H;
const { parseSpokenSet } = require('../../src/lib/voiceSet.ts');

let Scheduler = null;
try {
  Scheduler = require('scheduler');
} catch {
  // Fall back to a plain macrotask: React never renders a DefaultLane update inside the current microtask chain.
}
const reactTask = (fn) => (Scheduler ? Scheduler.unstable_scheduleCallback(Scheduler.unstable_NormalPriority, fn) : setTimeout(fn, 0));

const BENCH = { id: 1, name: 'Barbell Bench Press', kind: 'weight', muscleGroup: 'chest' };
store.exercises = [BENCH];
let screenUnit = 'kg'; // what the Log sets screen rendered with (useApp().unit)

const targets = { calories: 2000, protein: 150, carbs: 250, fat: 70, notes: [], trainingDay: null, addedBack: 0 };
const bridgeFor = (unit) => ({
  profile: { age: 30 },
  targets,
  unit,
  day: today,
  pathname: '/',
  refresh: async () => {},
  // useApp().setUnit: setUnitState(next) (React re-renders later: the screen gets the new unit and VoiceLayer's effect
  // calls setVoiceBridge), then `await setWeightUnitPref(next)` (kv.web.ts: localStorage.setItem in an async function).
  setUnit: async (next) => {
    reactTask(() => {
      screenUnit = next;
      reactTask(() => V.setVoiceBridge(bridgeFor(next)));
    });
    await (async () => {})();
  },
  setDay: () => {},
});

const weightsKg = [];
W.execImpl = async (action, env) => {
  if (action.type === 'set_units') {
    // assistantActions.setUnits, step for step.
    const prev = env.unit;
    if (prev === action.option) return { ok: true, say: 'Weights already show in pounds.' };
    await env.setUnit(action.option);
    return { ok: true, changed: true, say: 'Weights now show in pounds.', chip: { id: `units-${Date.now()}`, kind: 'settings', title: 'Units: pounds', undo: () => env.setUnit(prev) } };
  }
  if (action.type === 'log_weight') {
    // assistantActions.logWeightAction's conversion: no unit said means the display unit (env.unit).
    weightsKg.push(L.toKg(action.amount, action.unit, env.unit));
    return { ok: true, changed: true, say: 'Logged it.' };
  }
  return G.executeGymAction(action, env);
};

/** Log sets open on bench: logSpoken parses with the screen's unit, unless the caller passes one ('kg'/'lb' or {unit}). */
function openBenchScreen() {
  return R.registerExerciseScreen({
    exerciseId: BENCH.id,
    name: BENCH.name,
    kind: 'weight',
    day: today,
    logSpoken: async (text, ...rest) => {
      const given = rest.find((a) => a === 'kg' || a === 'lb') ?? rest.find((a) => a && typeof a === 'object' && (a.unit === 'kg' || a.unit === 'lb'))?.unit;
      const parsed = parseSpokenSet(text, { unit: given ?? screenUnit, kind: 'weight' });
      if (!parsed.ok) return { ok: false, error: parsed.message };
      const id = store.nextId++;
      store.sets.push({ id, exerciseId: BENCH.id, day: today, timestamp: Date.now(), setIndex: 0, weightKg: parsed.set.weightKg, reps: parsed.set.reps, durationS: null, addedKg: null, bodyweightKg: null, setType: 'normal', rpe: null, superset: null });
      return { ok: true, id, label: 'set', isPR: false, restSeconds: null };
    },
    repeatLast: async () => ({ ok: false, error: 'No set yet.' }),
    undoSet: async () => {},
    startRest() {},
    stopRest() {},
  });
}

async function turn(said, actions) {
  V.setVoiceBridge(bridgeFor('kg'));
  screenUnit = 'kg';
  await tick(20);
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n);
  W.plans.push({ say: 'Switching to pounds.', actions, notes: [] });
  const spoken = W.spoken.length;
  W.busy = null;
  W.sessions[W.sessions.length - 1].cb.onEnd(said, 'done');
  await waitFor(() => W.spoken.length > spoken);
  await tick(20);
  V.closeVoice();
  await tick(20);
}

const LB = 1 / 2.20462;
const near = (kg, want) => kg != null && Math.abs(kg - want) < 0.1;

(async () => {
  // 1. A named set (no Log sets screen open): the set words go to the parser verbatim, so the plan alone decides.
  await turn('switch to pounds and log bench 135 for 10', [act('set_units', { option: 'lb' }), act('log_set', { name: 'bench press', text: '135 for 10' })]);
  let set = store.sets[store.sets.length - 1];
  ok('set_units then log_set: 135 is saved as pounds (61.2 kg)', !!set && near(set.weightKg, 135 * LB), { savedKg: set && set.weightKg });

  // 2. The same with Log sets open on bench (no name said): it goes through the screen's handle.
  const off = openBenchScreen();
  const before = store.sets.length;
  await turn('switch to pounds and log 135 for 10', [act('set_units', { option: 'lb' }), act('log_set', { text: '135 for 10' })]);
  off();
  set = store.sets.length > before ? store.sets[store.sets.length - 1] : null;
  ok('set_units then log_set through the open Log sets screen: 135 is saved as pounds (61.2 kg)', !!set && near(set.weightKg, 135 * LB), { savedKg: set && set.weightKg });

  // 3. A weight with no unit said (this one also depends on the model leaving unit as none).
  await turn('switch to pounds and log my weight 160', [act('set_units', { option: 'lb' }), act('log_weight', { amount: 160 })]);
  ok('set_units then log_weight (unit none): 160 is saved as pounds (72.6 kg)', near(weightsKg[0], 160 * LB), { savedKg: weightsKg[0] });

  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
