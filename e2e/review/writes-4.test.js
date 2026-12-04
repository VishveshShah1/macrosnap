// Review check writes-4: normalisePlan must keep a GLP-1 dose or insulin units only when the person SAID a dose
// (assistantTypes.ts: "only a dose the person said ... is recorded"). Today said() accepts any number anywhere in the
// utterance, so a count ("one shot") or a clock time ("at 8", "2 hours ago") passes as the dose, and a log_glp1_dose
// with no unit is then stamped 'mg' by normalisePlan itself. logGlp1Dose / the insulin tracker record what is kept.
// Pure: runs the real assistantLogic.ts, no fakes.
// Run from macrosnap/:  node e2e/unit.js e2e/review/writes-4.test.js
const path = require('path');
const L = require(path.join(__dirname, '..', '..', 'src', 'lib', 'assistantLogic.ts'));

let pass = 0;
let fail = 0;
const ok = (name, cond, detail) => {
  if (cond) pass++;
  else {
    fail++;
    console.log(`FAIL ${name}${detail === undefined ? '' : ' ' + JSON.stringify(detail)}`);
  }
};

// One action exactly as the model returns it (sentinels '' / -1 / 'none').
const wire = (o) => ({ type: '', target_id: '', screen: 'none', text: '', name: '', meal: 'none', day: '', from_day: '', amount: -1, amount2: -1, unit: 'none', time: '', on: 'none', option: '', ...o });
const ids = new Set(['tracker-insulin']);
const plan = (action, utterance) => L.normalisePlan({ say: '', actions: [wire(action)] }, { ids, utterance, pendingKind: null });
const kept = (p) => p.actions.map((a) => ({ type: a.type, amount: a.amount, unit: a.unit }));

// Controls: a dose said with its unit stays (these must keep passing after a fix).
let p = plan({ type: 'log_glp1_dose', amount: 2.5, unit: 'mg' }, 'I took two point five milligrams');
ok('control: GLP-1 "two point five milligrams" kept', p.actions.length === 1 && p.actions[0].amount === 2.5 && p.actions[0].unit === 'mg', kept(p));
p = plan({ type: 'log_glp1_dose', amount: 0.5, unit: 'mg' }, 'I took 0.5 mg of Ozempic');
ok('control: GLP-1 "0.5 mg" kept', p.actions.length === 1 && p.actions[0].amount === 0.5, kept(p));
p = plan({ type: 'log_tracker', target_id: 'tracker-insulin', amount: 10, unit: 'units' }, 'I took 10 units of rapid insulin');
ok('control: insulin "10 units" kept', p.actions.length === 1 && p.actions[0].amount === 10, kept(p));
p = plan({ type: 'log_glp1_dose', amount: 2.5, unit: 'mg' }, 'I took my shot');
ok('control: GLP-1 dose never said is dropped (as today)', p.actions.length === 0, kept(p));

// The bug: a number that is a count or a clock time, not a dose, is kept as the dose.
p = plan({ type: 'log_glp1_dose', amount: 1, unit: 'none' }, 'I took one shot of Ozempic');
ok('GLP-1: "one shot" (a count) is not recorded as 1 mg', p.actions.length === 0, kept(p));
p = plan({ type: 'log_glp1_dose', amount: 8, unit: 'none' }, 'I took my shot at 8');
ok('GLP-1: "at 8" (a clock time) is not recorded as 8 mg', p.actions.length === 0, kept(p));
p = plan({ type: 'log_glp1_dose', amount: 2, unit: 'none' }, 'I did my Mounjaro injection 2 hours ago');
ok('GLP-1: "2 hours ago" (a time) is not recorded as 2 mg', p.actions.length === 0, kept(p));
p = plan({ type: 'log_tracker', target_id: 'tracker-insulin', amount: 1, unit: 'none' }, 'I did one shot of insulin');
ok('insulin: "one shot" (a count) is not recorded as 1 unit', p.actions.length === 0, kept(p));

console.log(`${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
