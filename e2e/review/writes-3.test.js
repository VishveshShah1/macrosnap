// Review check writes-3: a yes-plus-correction ("yeah, make it three eggs", "add it but with no butter") that the
// planner returns as [confirm, fix_food] must not save the UNCORRECTED card. normalisePlan keeps both in that order
// (only log_food/delete_meal are moved last), runActions runs confirm first (addMeal of the old items), and fix_food
// then finds no card and returns null without a word.
// The plan goes through the REAL normalisePlan; the controller is the real voiceMode.ts with the e2e/voicemode fakes,
// so this passes whichever layer is fixed.
// Run from macrosnap/:  node e2e/unit.js e2e/review/writes-3.test.js      (FAKE_OS=android works too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const path = require('path');
const { V, W, L, ok, tick, waitFor, view, act, card, end, done } = require(path.join(__dirname, '..', 'voicemode', 'harness.js'));
const A = require(path.join(__dirname, '..', 'voicemode', 'fakes', 'assistantActions.js')).actionsModule;

// One action exactly as the model returns it (sentinels '' / -1 / 'none').
const wire = (o) => ({ type: '', target_id: '', screen: 'none', text: '', name: '', meal: 'none', day: '', from_day: '', amount: -1, amount2: -1, unit: 'none', time: '', on: 'none', option: '', ...o });

async function say(heard) {
  const n = W.sessions.length;
  end(heard);
  await waitFor(() => W.sessions.length === n + 1 || (view().phase === 'idle' && W.sessions.length > n), 5000);
  await tick(20);
}

let saves = 0;
let fixes = 0;
A.confirmPending = async (p) => {
  W.confirms++;
  if (p.kind === 'confirm') return p.run();
  saves++;
  return { ok: true, clearPending: true, changed: true, say: 'Added 150 calories to breakfast.', chip: { id: `chip-save-${saves}`, kind: 'food', title: 'Logged Eggs', undo: async () => {} } };
};
const realFix = A.fixPendingFood;
A.fixPendingFood = async (p, c) => {
  fixes++;
  return realFix(p, c);
};

async function check(label, utterance, correction) {
  W.plans.length = 0;
  const savesAtStart = saves;
  const n0 = W.sessions.length;
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length === n0 + 1, 4000);
  await tick(5);
  W.plans.push({ say: '', actions: [act('log_food', { text: 'two eggs' })], notes: [] });
  W.execImpl = () => ({ ok: true, pending: card('food-eggs'), say: 'Eggs: 150 calories.' });
  await say('two eggs');
  ok(`precondition ${label}: the 2-egg card waits, nothing saved`, view().pending?.id === 'food-eggs' && saves === savesAtStart);

  const plan = L.normalisePlan(
    { say: '', actions: [wire({ type: 'confirm' }), wire({ type: 'fix_food', text: correction })] },
    { ids: new Set(), utterance, pendingKind: 'food' },
  );
  W.plans.push(plan);
  const savesBefore = saves;
  await say(utterance);
  ok(`${label}: "${utterance}" does not save the uncorrected card`, saves === savesBefore, { saves: saves - savesBefore, fixes, actions: plan.actions.map((a) => a.type), pending: view().pending?.id ?? null, spoken: W.spoken.at(-1) });
  V.closeVoice();
}

(async () => {
  await check('A', 'yeah make it three eggs', 'make it three eggs');
  await check('B', 'add it but with no butter', 'no butter');
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
