// Voice batch 2 through the REAL controller (docs/voice/BATCH2.md, the advisor's join check): edit_routine delete runs
// in the REAL gymActions under the REAL voiceMode (joins-gym.js), so the question, a heard yes, the delete and a spoken
// "undo" go through the same pipeline as on the phone. And the delete-word routing knows batch 2's "Removed …" chips
// (shopping, the meal plan): "remove that" right after one is a new request for the planner, never an undo of it.
// Run from macrosnap/: FAKE_OS=web node e2e/unit.js e2e/review/batch2-controller.test.js      (FAKE_OS=android too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { H, db, store } = require('./joins-gym.js');
const { V, W, ok, tick, waitFor, view, act, end, done } = H;

store.exercises = [
  { id: 3, name: 'Dumbbell Curl', muscleGroup: 'arms', equipment: 'dumbbell', kind: 'weight', isCustom: false },
  { id: 4, name: 'Triceps Pushdown', muscleGroup: 'arms', equipment: 'cable', kind: 'weight', isCustom: false },
];
const routines = [{ id: 77, name: 'Arms', days: [1, 4], exerciseIds: [3, 4], targetSets: {}, isPreset: false, createdAt: 5 }];
const row = (r) => ({ id: r.id, name: r.name, day_of_week: r.days[0] ?? 0, days: JSON.stringify(r.days), exercise_ids: JSON.stringify(r.exerciseIds), target_sets: JSON.stringify(r.targetSets), is_preset: r.isPreset ? 1 : 0, created_at: r.createdAt });
Object.assign(db, {
  getRoutines: async () => JSON.parse(JSON.stringify(routines)),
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
});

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
const plan = (actions, heard) => {
  W.plans.push({ say: '', actions, notes: [] });
  return say(heard);
};
const spoken = () => W.spoken.at(-1) || '';

(async () => {
  // ---- 1. edit_routine delete: asked, a heard yes deletes, "undo" puts the same routine back
  await fresh();
  await plan([act('edit_routine', { option: 'delete', name: 'arms' })], 'delete my arms routine');
  ok('1: the question is asked and waits', view().pending && view().pending.kind === 'confirm' && view().pending.question === 'Delete the Arms routine? Your logged sets stay.' && routines.length === 1, view().pending && view().pending.question);
  await say('yes');
  ok('1: a heard yes deletes it', routines.length === 0 && view().pending === null && /Deleted the Arms routine\./.test(spoken()), spoken());
  const before = W.planCalls.length;
  await say('undo');
  ok('1: a spoken undo puts the same routine back', routines.length === 1 && routines[0].id === 77 && routines[0].exerciseIds.join(',') === '3,4' && W.planCalls.length === before, spoken());

  // ---- 2. "remove that" right after a "Removed …" chip goes to the planner; the removal is not undone
  await fresh();
  let undone = 0;
  const prevExec = W.execImpl;
  W.execImpl = (action, env) =>
    action.type === 'edit_shopping'
      ? {
          ok: true,
          changed: true,
          say: 'Took Milk off the shopping list.',
          chip: { id: `shop-${Date.now()}`, kind: 'plan', title: 'Removed Milk', undo: async () => { undone++; return true; } },
        }
      : prevExec(action, env);
  await plan([act('edit_shopping', { option: 'remove', text: 'milk' })], 'take milk off my list');
  const calls = W.planCalls.length;
  W.plans.push({ say: 'Which item should I take off?', actions: [], notes: [] });
  await say('remove that');
  ok('2: "remove that" after a removal goes to the planner', W.planCalls.length === calls + 1 && W.planCalls.at(-1).input.utterance === 'remove that', { calls: W.planCalls.length - calls });
  ok('2: and the removal was not undone', undone === 0, { undone });
  await say('undo');
  ok('2: "undo" still reverses it', undone === 1, { undone });
  W.execImpl = prevExec;

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
