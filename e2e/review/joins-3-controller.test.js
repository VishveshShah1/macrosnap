// Review check joins-3 (the controller's part): set_units switches the unit the NEXT actions in the same plan convert
// with, before React re-renders; the override then gives way to the bridge as soon as React reports that unit (so a
// later switch made by hand is respected), and a switch that failed does not stick.
// Run from macrosnap/: node e2e/unit.js e2e/review/joins-3-controller.test.js
process.env.FAKE_OS = 'web';
const { V, W, ok, tick, waitFor, act, done, today } = require('../voicemode/harness');

const targets = { calories: 2000, protein: 150, carbs: 250, fat: 70, notes: [], trainingDay: null, addedBack: 0 };
let setUnitFails = false;
// React never re-renders here unless the test says so: the bridge keeps whatever unit it was last given.
const bridge = (unit) => ({
  profile: { age: 30 }, targets, unit, day: today, pathname: '/', refresh: async () => {}, setDay: () => {},
  setUnit: async () => {
    if (setUnitFails) throw new Error('could not save the unit');
  },
});

const seen = [];
W.execImpl = async (action, env) => {
  if (action.type === 'set_units') {
    try {
      await env.setUnit(action.option);
    } catch {
      return { ok: false, say: "That didn't work." };
    }
    return { ok: true, changed: true, say: 'Switched.' };
  }
  seen.push(env.unit);
  return { ok: true, say: 'Logged it.' };
};

async function turn(actions) {
  const n = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length > n, 4000);
  W.plans.push({ say: '', actions, notes: [] });
  const spoken = W.spoken.length;
  W.busy = null;
  W.sessions[W.sessions.length - 1].cb.onEnd('do it', 'done');
  await waitFor(() => W.spoken.length > spoken, 4000);
  await tick(20);
  V.closeVoice();
  await tick(10);
}

(async () => {
  V.setVoiceBridge(bridge('kg'));
  await turn([act('set_units', { option: 'lb' }), act('log_weight', { amount: 160 })]);
  ok('the action after set_units converts with the new unit before React re-renders', seen[0] === 'lb', seen);

  // React re-renders with pounds, then the person switches back to kilos by hand in Settings.
  V.setVoiceBridge(bridge('lb'));
  V.setVoiceBridge(bridge('kg'));
  await turn([act('log_weight', { amount: 70 })]);
  ok('once React showed the unit, a later switch by hand is respected (no stuck override)', seen[1] === 'kg', seen);

  // A switch that fails leaves the unit as it was for the rest of the plan.
  setUnitFails = true;
  await turn([act('set_units', { option: 'lb' }), act('log_weight', { amount: 70 })]);
  ok('a failed switch does not change the unit later actions use', seen[2] === 'kg', seen);

  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
