// Pure helpers behind the voice assistant (src/lib/assistantLogic.ts) and the contract's safety lists.
const L = require('../../src/lib/assistantLogic.ts');
const T = require('../../src/lib/assistantTypes.ts');
const { MGDL_PER_MMOL } = require('../../src/lib/glucose.ts');

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) pass++;
  else {
    fail++;
    console.log(`FAIL ${name}${detail ? ' — ' + detail : ''}`);
  }
};
const eq = (name, got, want) => ok(name, JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);

// --- local intents: only whole utterances, so commands that start with "no"/"log" reach the planner
for (const s of ['yes', 'Yeah.', 'yep', 'Okay', 'sure', "that's right", 'log it', 'um yes please', 'Yes, log it', 'log it anyway', 'go ahead', 'mhm'])
  eq(`yes: ${s}`, L.localIntent(s), 'yes');
for (const s of ['no', 'Nope', 'cancel', 'never mind', "don't log it", 'forget it', 'no thanks'])
  eq(`no: ${s}`, L.localIntent(s), 'no');
for (const s of ['undo', 'Undo that.', 'take that back', 'scratch that', 'oops']) eq(`undo: ${s}`, L.localIntent(s), 'undo');
// "go back" means back a screen (it must never undo the last set), and "anyway" alone is not a yes.
eq('go back is not undo', L.localIntent('go back'), null);
eq('anyway is not yes', L.localIntent('anyway'), null);
ok('workout done words listed', L.WORKOUT_DONE_WORDS.has('im done') && L.WORKOUT_DONE_WORDS.has('done'));
for (const s of ['stop', 'stop listening', "that's all", 'thanks', 'Thank you!', 'bye', "I'm done", 'no, that\'s all'])
  eq(`stop: ${s}`, L.localIntent(s), 'stop');
for (const s of ['log chicken', 'no, make it three eggs', 'yes and add a coffee', 'is that right', 'delete my breakfast', 'how much protein is left', '', '   '])
  eq(`planner: ${JSON.stringify(s)}`, L.localIntent(s), null);

// --- fuzzy names
const saved = ['Protein Oats', 'Overnight Oats', 'Chicken Rice Bowl', 'Greek Yogurt Parfait', 'Big Mac', 'Iced Capp'];
const m1 = L.bestMatch('my usual oats', saved, (x) => x);
ok('oats is ambiguous (two oats)', !m1.clear && m1.candidates.length >= 2, JSON.stringify(m1.candidates));
const m2 = L.bestMatch('protein oats', saved, (x) => x);
ok('protein oats is clear', m2.clear && m2.best === 'Protein Oats', JSON.stringify(m2));
const m3 = L.bestMatch('chicken bowl', saved, (x) => x);
ok('chicken bowl -> Chicken Rice Bowl', m3.clear && m3.best === 'Chicken Rice Bowl', JSON.stringify(m3));
const m4 = L.bestMatch('big macs', saved, (x) => x);
ok('plural big macs -> Big Mac', m4.clear && m4.best === 'Big Mac', JSON.stringify(m4));
const m5 = L.bestMatch('lasagna', saved, (x) => x);
ok('no match for lasagna', m5.best === null && !m5.clear, JSON.stringify(m5));
const ex = ['Bench Press', 'Incline Bench Press', 'Barbell Squat', 'Lat Pulldown', 'Romanian Deadlift', 'Deadlift'];
const m6 = L.bestMatch('bench', ex, (x) => x);
ok('bench -> Bench Press over Incline', m6.best === 'Bench Press', JSON.stringify(m6));
const m7 = L.bestMatch('deadlift', ex, (x) => x);
ok('deadlift exact beats romanian', m7.clear && m7.best === 'Deadlift', JSON.stringify(m7));

// --- days (2026-11-25 is a Wednesday)
const today = '2026-11-25';
eq('today', L.resolveDay(null, today), today);
eq('yesterday', L.resolveDay('yesterday', today), '2026-11-24');
eq('tomorrow', L.resolveDay('tomorrow', today), '2026-11-26');
eq('monday (past)', L.resolveDay('Monday', today), '2026-11-23');
eq('wednesday (today)', L.resolveDay('wednesday', today), today);
eq('last wednesday', L.resolveDay('last wednesday', today), '2026-11-18');
eq('friday (future)', L.resolveDay('friday', today, 'future'), '2026-11-27');
eq('next wednesday', L.resolveDay('next wednesday', today, 'future'), '2026-12-02');
eq('iso date', L.resolveDay('2026-11-02', today), '2026-11-02');
eq('bad date', L.resolveDay('2026-02-31', today), null);
eq('garbage', L.resolveDay('someday', today), null);
eq('month end', L.resolveDay('tomorrow', '2026-11-30'), '2026-12-01');

// --- clock
eq('20:00', L.parseClock('20:00'), 1200);
eq('8pm', L.parseClock('8pm'), 1200);
eq('7:30 am', L.parseClock('7:30 am'), 450);
eq('12am', L.parseClock('12 am'), 0);
eq('bad clock', L.parseClock('25:00'), null);
eq('say 8 pm', L.sayClock(1200), '8 pm');
eq('say 7:30 am', L.sayClock(450), '7:30 am');

// --- units
eq('500 ml', L.toMl(500, 'ml', 250), 500);
eq('1.5 l', L.toMl(1.5, 'l', 250), 1500);
eq('2 glasses', L.toMl(2, 'glass', 300), 600);
eq('bare 2 = glasses', L.toMl(2, null, 250), 500);
eq('bare 400 = ml', L.toMl(400, null, 250), 400);
eq('negative water rejected', L.toMl(-200, 'ml', 250), null);
eq('kg', L.toKg(72.4, 'kg', 'lb'), 72.4);
ok('lb', Math.abs(L.toKg(160, 'lb', 'kg') - 72.57) < 0.01);
ok('bare in lb display', Math.abs(L.toKg(160, null, 'lb') - 72.57) < 0.01);
eq('bare in kg display', L.toKg(72, null, 'kg'), 72);
eq('rest 2 = minutes', L.toSeconds(2, null), 120);
eq('rest 90 = seconds', L.toSeconds(90, null), 90);
eq('rest 2 min', L.toSeconds(2, 'min'), 120);
eq('fast 16', L.toHours(16, null), 16);
eq('mmol', L.toMmol(5.6, 'mmol'), 5.6);
ok('mg/dL', Math.abs(L.toMmol(100, 'mgdl') - 5.55) < 0.01);
ok('bare 110 = mg/dL', Math.abs(L.toMmol(110, null) - 6.11) < 0.01);
eq('MGDL constant matches glucose.ts', L.MGDL_PER_MMOL, MGDL_PER_MMOL);

// --- shopping list
eq('items', L.splitItems('2 kg chicken, a dozen eggs and milk'), [
  { name: 'chicken', amount: '2 kg' },
  { name: 'eggs', amount: 'a dozen' },
  { name: 'milk', amount: '' },
]);
eq('single', L.splitItems('bananas'), [{ name: 'bananas', amount: '' }]);

// --- speech text
eq('units as words', L.forSpeech('Logged 80 kg × 6. 236 kcal, 17 g protein, 500 ml.'), 'Logged 80 kilos for 6. 236 calories, 17 grams protein, 500 millilitres.');
eq('markdown stripped', L.forSpeech('**Nice** — _done_'), 'Nice — done');
ok('long text cut at a sentence', L.forSpeech('One two three. '.repeat(40), 100).length <= 101);

// --- echo (timing-aware for single words)
ok('echo of reply', L.isEcho('should I add this to breakfast', 'Two eggs and toast, 236 calories. Should I add this to breakfast?'));
ok('not echo: user yes', !L.isEcho('yes', 'Should I add this to breakfast?', 3000));
ok('one word echo right after', L.isEcho('breakfast', 'Should I add this to breakfast?', 800));
ok('one word not echo later', !L.isEcho('breakfast', 'Should I add this to breakfast?', 2500));
ok('not echo: new request', !L.isEcho('add a coffee too', 'Two eggs and toast, 236 calories. Should I add this to breakfast?'));

// --- yes phrases and the app's own questions
ok('yes phrase found', L.hasYesPhrase('yeah that is right go ahead'));
ok('no yes phrase', !L.hasYesPhrase('make it three eggs'));
for (const q of ['Should I add this to breakfast?', 'Delete Porridge, 320 calories, from today?', 'Which one: Protein Oats or Overnight Oats?'])
  ok(`app question is clean: ${q}`, !L.hasLocalIntentPhrase(q));
for (const q of ['Say yes to log it', 'Want me to log it?', 'Okay?', 'Sound right?', 'No problem'])
  ok(`flagged: ${q}`, L.hasLocalIntentPhrase(q));

// --- numbers in speech (doses must have been said)
eq('digits', L.numbersIn('I took 2.5 mg'), [2.5]);
eq('two point five', L.numbersIn('two point five milligrams'), [2.5]);
eq('zero point two five', L.numbersIn('zero point two five'), [0.25]);
eq('point five', L.numbersIn('point five mg'), [0.5]);
eq('seven and a half', L.numbersIn('seven and a half'), [7.5]);
eq('twelve point five', L.numbersIn('twelve point five'), [12.5]);
eq('a quarter', L.numbersIn('a quarter of a milligram'), [0.25]);
eq('one hundred and twenty', L.numbersIn('one hundred and twenty'), [120]);
eq('none', L.numbersIn('I took my shot'), []);
eq('two numbers', L.numbersIn('80 kilos for 8'), [80, 8]);
eq('full stop after a number', L.numbersIn('I weigh 72.4.'), [72.4]);
eq('unit run into the number', L.numbersIn('I took 2.5mg, then 10u'), [2.5, 10]);
eq('a hundred', L.numbersIn('my blood sugar is a hundred'), [100]);
eq('a hundred and ten', L.numbersIn('a hundred and ten'), [110]);

// --- normalisePlan: the boundary between the model and the app
const W = (o) => ({ type: 'add_water', target_id: '', screen: 'none', text: '', name: '', meal: 'none', day: '', from_day: '', amount: -1, amount2: -1, unit: 'none', time: '', on: 'none', option: '', ...o });
const ids = new Set(['saved-12', 'meal-88', 'tracker-insulin', 'tracker-sleep', 'ex-1', 'reminder-water']);
const ctx = (utterance, pendingKind = null) => ({ ids, utterance, pendingKind });
let p = L.normalisePlan({ say: '**Sure**', actions: [W({ amount: 500, unit: 'ml' })] }, ctx('add 500 ml of water'));
eq('water kept, sentinels nulled', [p.actions.length, p.actions[0].amount, p.actions[0].unit, p.actions[0].text, p.actions[0].targetId, p.say], [1, 500, 'ml', null, null, 'Sure']);
p = L.normalisePlan({ say: 'x', actions: [W({ type: 'reset_all' }), W({ type: 'set_calorie_target', amount: 1200 })] }, ctx('reset everything'));
eq('unknown types dropped', p.actions.length, 0);
p = L.normalisePlan({ say: '', actions: [W({ type: 'delete_meal', target_id: 'saved-12' })] }, ctx('delete my oats'));
eq('wrong-prefix id nulled (saved- cannot delete a meal)', p.actions[0].targetId, null);
p = L.normalisePlan({ say: '', actions: [W({ type: 'log_saved', target_id: 'saved-99', name: '' })] }, ctx('log saved 99'));
eq('unlisted id dropped, nothing left to look up', p.actions.length, 0);
p = L.normalisePlan({ say: 'Logged', actions: [W({ type: 'log_glp1_dose', amount: 2.5, unit: 'mg' })] }, ctx('I took my shot'));
eq('GLP-1 dose not said -> dropped + asks', [p.actions.length, p.notes[0]], [0, 'What dose did you take, in milligrams?']);
p = L.normalisePlan({ say: '', actions: [W({ type: 'log_glp1_dose', amount: 2.5, unit: 'mg' })] }, ctx('I took two point five milligrams'));
eq('GLP-1 dose said in words -> kept', [p.actions.length, p.actions[0].amount, p.actions[0].unit], [1, 2.5, 'mg']);
p = L.normalisePlan({ say: '', actions: [W({ type: 'log_tracker', target_id: 'tracker-insulin', amount: 10, unit: 'units' })] }, ctx('log my insulin'));
eq('insulin units not said -> dropped', [p.actions.length, p.notes[0]], [0, 'How many units did you take?']);
p = L.normalisePlan({ say: '', actions: [W({ type: 'plan_meal', text: 'pasta', day: 'tomorrow' })] }, ctx('plan pasta for tomorrow'));
eq('plan_meal from free text dropped', p.actions.length, 0);
p = L.normalisePlan({ say: '', actions: [W({ type: 'confirm' })] }, ctx('yeah'));
eq('confirm with nothing pending dropped', p.actions.length, 0);
p = L.normalisePlan({ say: '', actions: [W({ type: 'confirm' })] }, ctx('sure whatever', 'confirm'));
eq('planner confirm never resolves a delete', [p.actions.length, p.notes[0]], [0, L.PLAN_NOTES.reask]);
for (const [k, n] of Object.entries(L.PLAN_NOTES)) ok(`app note is not answerable by its echo: ${k}`, !L.hasLocalIntentPhrase(n), n);
for (const [k, n] of Object.entries(L.PLAN_FALLBACK)) ok(`fallback reply is not answerable by its echo: ${k}`, !L.hasLocalIntentPhrase(n), n);
p = L.normalisePlan({ say: '', actions: [W({ amount: 500, unit: 'ml' })] }, ctx('add 500 ml of water'));
eq('empty say with an action -> the echo-safe fallback', [p.actions.length, p.say], [1, L.PLAN_FALLBACK.acted]);
p = L.normalisePlan({ say: '  ', actions: [] }, ctx('hm'));
eq('empty say, nothing to do -> sorry', p.say, L.PLAN_FALLBACK.unclear);
p = L.normalisePlan({ say: '', actions: [W({ type: 'confirm' })] }, ctx('is that right', 'food'));
eq('food confirm needs a yes in the words', p.actions.length, 0);
p = L.normalisePlan({ say: '', actions: [W({ type: 'confirm' })] }, ctx('yeah that looks good', 'food'));
eq('food confirm with a clear yes kept', p.actions.length, 1);
p = L.normalisePlan({ say: '', actions: [W({ type: 'log_food', text: 'oatmeal', meal: 'breakfast' }), W({ type: 'add_water', amount: 1, unit: 'glass' }), W({ type: 'log_food', text: 'turkey sandwich', meal: 'lunch' })] }, ctx('oatmeal for breakfast, a glass of water and a turkey sandwich for lunch'));
eq('one card, moved last, the rest noted', [p.actions.map((a) => a.type), p.notes], [['add_water', 'log_food'], ['Tell me the next one after this.']]);
p = L.normalisePlan({ say: '', actions: [W({ type: 'open_screen', screen: 'tracker', target_id: 'ex-1' })] }, ctx('open my sleep'));
eq('open tracker with an exercise id dropped', p.actions.length, 0);
p = L.normalisePlan({ say: '', actions: [W({ type: 'set_units', option: 'stone' })] }, ctx('use stone'));
eq('unknown option dropped', p.actions.length, 0);
p = L.normalisePlan({ say: '', actions: Array.from({ length: 9 }, () => W({ amount: 100, unit: 'ml' })) }, ctx('water'));
eq('at most 5 actions', [p.actions.length, p.notes[0]], [5, "I couldn't do part of that."]);
p = L.normalisePlan({ say: '', actions: [W({ type: 'ask_coach' })] }, ctx('why am I not losing weight'));
eq('ask_coach falls back to the utterance', p.actions[0].text, 'why am I not losing weight');
p = L.normalisePlan('nonsense', ctx('hm'));
eq('garbage in -> safe reply', [p.actions.length, p.say], [0, "Sorry, I didn't get that."]);
p = L.normalisePlan({ say: 'ok', actions: [W({ type: 'set_reminder', target_id: 'reminder-water', time: '25:99' })] }, ctx('remind me at 25'));
eq('bad reminder time asks', [p.actions.length, p.notes[0]], [0, 'What time should it be?']);

// A yes together with a change to the waiting card is not the card accepted as it is (review writes-3): the confirm
// goes, the change stays, whatever order the model put them in.
const types = (pl) => pl.actions.map((a) => a.type);
const yesAnd = (actions, utterance) => L.normalisePlan({ say: '', actions: actions.map(W) }, ctx(utterance, 'food'));
p = yesAnd([{ type: 'confirm' }, { type: 'fix_food', text: 'make it three eggs' }], 'yeah make it three eggs');
eq('[confirm, fix_food] -> fix_food alone', [types(p), p.notes], [['fix_food'], []]);
p = yesAnd([{ type: 'fix_food', text: 'no butter' }, { type: 'confirm' }], 'add it but with no butter');
eq('[fix_food, confirm] -> fix_food alone', [types(p), p.notes], [['fix_food'], []]);
p = yesAnd([{ type: 'confirm' }, { type: 'edit_card' }], 'yes but let me change the grams');
eq('[confirm, edit_card] -> edit_card alone', [types(p), p.notes], [['edit_card'], []]);
p = yesAnd([{ type: 'confirm' }, { type: 'cancel' }], 'yes actually no cancel it');
eq('[confirm, cancel] -> cancel alone', [types(p), p.notes], [['cancel'], []]);
p = yesAnd([{ type: 'confirm' }, { type: 'fix_food', text: '' }], 'yeah make it three eggs');
ok('a change the model left empty still keeps the card unsaved', !types(p).includes('confirm'), JSON.stringify(p));
p = yesAnd([{ type: 'confirm' }, { type: 'log_food', text: 'a coffee' }], 'yes and a coffee');
eq('control: yes and another food keeps confirm, card last', types(p), ['confirm', 'log_food']);
p = L.normalisePlan({ say: '', actions: [W({ type: 'confirm' }), W({ type: 'cancel' })] }, ctx('yes no keep it', 'confirm'));
eq('delete question: [confirm, cancel] -> cancel, without asking for a clear answer', [types(p), p.notes], [['cancel'], []]);
p = L.normalisePlan({ say: '', actions: [W({ type: 'confirm' })] }, ctx('yeah', 'confirm'));
eq('delete question: a planner confirm alone still asks for a clear answer', [types(p), p.notes], [[], [L.PLAN_NOTES.reask]]);

// Doses: the number must be said WITH its unit (review writes-4). A count, a clock time or a duration is never a dose,
// and the app no longer stamps mg on an amount said without a unit.
const dose = (o, utterance) => L.normalisePlan({ say: '', actions: [W(o)] }, ctx(utterance));
const glp1 = (amount, unit, utterance) => dose({ type: 'log_glp1_dose', amount, unit }, utterance);
const insulin = (amount, unit, utterance) => dose({ type: 'log_tracker', target_id: 'tracker-insulin', amount, unit }, utterance);
p = glp1(2.5, 'none', 'I took 2.5mg');
eq('GLP-1 "2.5mg" (run together) kept as mg', [types(p), p.actions[0]?.amount, p.actions[0]?.unit], [['log_glp1_dose'], 2.5, 'mg']);
p = glp1(0.25, 'mg', 'a quarter of a milligram');
eq('GLP-1 "a quarter of a milligram" kept', [types(p), p.actions[0]?.amount], [['log_glp1_dose'], 0.25]);
p = glp1(2.5, 'mg', 'I took 2.5 mg.');
eq('GLP-1 "2.5 mg." (full stop) kept', types(p), ['log_glp1_dose']);
for (const [amount, utterance] of [[1, 'I took one shot of Ozempic'], [2, 'I used two pens'], [8, 'I took my shot at 8'], [2, 'I did my Mounjaro injection 2 hours ago'], [8, 'I took 2.5 mg at 8']]) {
  p = glp1(amount, 'none', utterance);
  eq(`GLP-1 ${amount} from "${utterance}" is not a dose`, [p.actions.length, p.notes[0]], [0, L.PLAN_NOTES.dose]);
}
p = glp1(2.5, 'none', 'two point five');
eq('GLP-1 said without a unit -> asks, mg never stamped on', [p.actions.length, p.notes[0]], [0, L.PLAN_NOTES.dose]);
for (const utterance of ['my blood sugar was 95 mg/dL and I took my shot', 'sugar 95mg/dl, took my shot', 'blood sugar 95 milligrams per deciliter, took my shot']) {
  p = glp1(95, 'none', utterance);
  eq(`GLP-1: a blood sugar in mg/dL is not a dose ("${utterance}")`, [p.actions.length, p.notes[0]], [0, L.PLAN_NOTES.dose]);
}
p = glp1(2.5, 'mg', 'my sugar was 95 mg/dL and I took 2.5 mg');
eq('GLP-1: the dose beside a mg/dL reading is kept', [types(p), p.actions[0]?.amount], [['log_glp1_dose'], 2.5]);
for (const [amount, unit, utterance] of [[10, 'none', 'ten units of insulin'], [10, 'none', 'log 10u of insulin'], [10, 'units', '10 IU of long acting insulin'], [1.5, 'units', 'one and a half units']]) {
  p = insulin(amount, unit, utterance);
  eq(`insulin ${amount} from "${utterance}" kept`, [types(p), p.actions[0]?.amount], [['log_tracker'], amount]);
}
for (const [amount, utterance] of [[1, 'I did one shot of insulin'], [2, 'took my insulin before 2 eggs'], [8, 'took my insulin at 8']]) {
  p = insulin(amount, 'none', utterance);
  eq(`insulin ${amount} from "${utterance}" is not a dose`, [p.actions.length, p.notes[0]], [0, L.PLAN_NOTES.insulin]);
}
p = dose({ type: 'log_tracker', name: 'insulin', amount: 1 }, 'log one insulin shot');
eq('insulin by name, a count -> asks', [p.actions.length, p.notes[0]], [0, L.PLAN_NOTES.insulin]);

// A new weight or blood sugar needs a number in this utterance: with none, the amount was copied from CONTEXT or the
// conversation, so the app asks instead of recording it.
p = dose({ type: 'log_weight', amount: 72.4 }, 'log my weight');
eq('weight with no number said -> asks', [p.actions.length, p.notes[0]], [0, L.PLAN_NOTES.weight]);
p = dose({ type: 'log_glucose', amount: 5.6, unit: 'mmol' }, 'log my blood sugar');
eq('blood sugar with no number said -> asks', [p.actions.length, p.notes[0]], [0, L.PLAN_NOTES.glucose]);
p = dose({ type: 'log_weight', amount: 72.4 }, 'I weigh 72.4.');
eq('weight said (typed, with a full stop) kept', [types(p), p.actions[0]?.amount], [['log_weight'], 72.4]);
p = dose({ type: 'log_weight', amount: 160, unit: 'lb' }, 'I weigh one sixty');
eq('weight said in words kept (any number said is enough)', [types(p), p.actions[0]?.amount], [['log_weight'], 160]);
p = dose({ type: 'log_glucose', amount: 100 }, 'my blood sugar is a hundred');
eq('blood sugar "a hundred" kept', [types(p), p.actions[0]?.amount], [['log_glucose'], 100]);
// The same rule through the blood sugar tracker (logTracker hands it to logGlucose).
p = L.normalisePlan({ say: '', actions: [W({ type: 'log_tracker', target_id: 'tracker-glucose', amount: 6.2 })] }, { ids: new Set(['tracker-glucose']), utterance: 'log my blood sugar', pendingKind: null });
eq('blood sugar tracker with no number said -> asks', [p.actions.length, p.notes[0]], [0, L.PLAN_NOTES.glucose]);
p = dose({ type: 'log_tracker', name: 'blood sugar', amount: 6.2 }, 'log my blood sugar');
eq('blood sugar tracker by name, no number said -> asks', [p.actions.length, p.notes[0]], [0, L.PLAN_NOTES.glucose]);
p = L.normalisePlan({ say: '', actions: [W({ type: 'log_tracker', target_id: 'tracker-glucose', amount: 6.2 })] }, { ids: new Set(['tracker-glucose']), utterance: 'blood sugar 6.2', pendingKind: null });
eq('blood sugar tracker with the number said kept', [types(p), p.actions[0]?.amount], [['log_tracker'], 6.2]);
p = dose({ type: 'add_water', amount: 1, unit: 'glass' }, 'log a glass of water');
eq('by design: water is not held to that rule', types(p), ['add_water']);
// The wire schema is strict-shaped: every object has all properties required, additionalProperties false, no unions.
const walk = (node, path = 'root') => {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) return node.forEach((n, i) => walk(n, `${path}[${i}]`));
  ok(`no anyOf/oneOf at ${path}`, !('anyOf' in node) && !('oneOf' in node));
  ok(`no type arrays at ${path}`, !Array.isArray(node.type));
  ok(`no min/max keywords at ${path}`, !['minimum', 'maximum', 'minLength', 'maxLength', 'minItems', 'maxItems'].some((k) => k in node));
  if (node.type === 'object') {
    const keys = Object.keys(node.properties || {});
    ok(`all required at ${path}`, JSON.stringify([...(node.required || [])].sort()) === JSON.stringify([...keys].sort()));
    ok(`closed at ${path}`, node.additionalProperties === false);
  }
  for (const [k, v] of Object.entries(node)) if (k !== 'enum' && k !== 'required') walk(v, `${path}.${k}`);
};
walk(T.PLANNER_SCHEMA);
// Options lists match the app's own lists.
const G = require('../../src/lib/glucose.ts');
eq('glucose options match GLUCOSE_TAGS', T.ACTION_OPTIONS.log_glucose, G.GLUCOSE_TAGS.map((t) => t.id));
eq('insulin options match INSULIN_TAGS', T.ACTION_OPTIONS.log_tracker, G.INSULIN_TAGS.map((t) => t.id));
// Routes only from the contract.
eq('screenHref fills the id', T.screenHref('tracker', 'sleep'), '/tracker?id=sleep');
eq('screenHref needs an id', T.screenHref('exercise'), null);
eq('screenHref encodes', T.screenHref('tracker', 'a b&c'), '/tracker?id=a%20b%26c');

// --- contract safety
for (const bad of ['reset_all', 'restore_backup', 'set_api_key', 'set_calorie_target', 'set_targets', 'suggest_dose'])
  ok(`forbidden action absent: ${bad}`, !T.ACTION_TYPES.includes(bad));
for (const t of T.CONTROLLER_ACTION_TYPES) ok(`controller type is a real type: ${t}`, T.ACTION_TYPES.includes(t));
for (const t of T.GYM_ACTION_TYPES) ok(`gym type is a real type: ${t}`, T.ACTION_TYPES.includes(t));
for (const t of T.ACTION_TYPES) ok(`prefix table covers ${t}`, Array.isArray(T.ACTION_TARGET_PREFIXES[t]));
for (const t of T.ACTION_TYPES) ok(`documented: ${t}`, typeof T.ACTION_DOCS[t] === 'string' && T.ACTION_DOCS[t].length > 10);
for (const s of T.SCREEN_IDS) ok(`screen has href: ${s}`, T.SCREENS[s] && T.SCREENS[s].href.startsWith('/'));
ok('no onboarding/review/capture screen', !T.SCREEN_IDS.some((s) => ['onboarding', 'review', 'capture'].includes(s)));
ok('GLP-1 doc forbids filling in a dose', /never fill in or suggest a dose/i.test(T.ACTION_DOCS.log_glp1_dose));

/* ------------------------------------------------------------ batch 1 (docs/voice/BATCH1.md 10.1) */

// recent food ids: stable hashes of getRecentFoods' own key, never indexes
eq('recentFoodKey format', L.recentFoodKey('  Oats ', 40.4), 'oats|40');
eq('recent id: trim, case and rounding agree', L.recentFoodId('  Oats ', 40), L.recentFoodId('oats', 40.4));
ok('recent id: other grams differ', L.recentFoodId('oats', 41) !== L.recentFoodId('oats', 40));
ok('recent id prefix', /^recent-[0-9a-z]+$/.test(L.recentFoodId('Oats', 40)), L.recentFoodId('Oats', 40));

eq('coversWords chicken bowl vs Chicken', L.coversWords('chicken bowl', 'Chicken'), false);
eq('coversWords oats vs Protein Oats', L.coversWords('oats', 'Protein Oats'), true);
eq('coversWords coffee vs Coffee with milk', L.coversWords('coffee', 'Coffee with milk'), true);

eq('strip: my usual oats', L.stripUsualWords('my usual oats'), 'oats');
eq('strip: same coffee as yesterday', L.stripUsualWords('same coffee as yesterday'), 'coffee');
eq('strip: oats again', L.stripUsualWords('oats again'), 'oats');

eq('usualMeant oats', L.usualMeant('oats', 'log my usual oats and a big mac'), true);
eq('usualMeant big mac', L.usualMeant('big mac', 'log my usual oats and a big mac'), false);
eq('usualMeant same coffee', L.usualMeant('coffee', 'same coffee as yesterday'), true);
eq('usualMeant regular mcflurry is a size', L.usualMeant('mcflurry', 'log a regular mcflurry'), false);
eq('usualMeant my regular coffee', L.usualMeant('coffee', 'log my regular coffee'), true);

const plain = { category: 'breakfast', source: 'manual', items: [{ name: 'Oats' }] };
eq('isSupplementEntry: supplements category', L.isSupplementEntry({ ...plain, category: 'supplements' }), true);
eq('isSupplementEntry: an item carrying supplement', L.isSupplementEntry({ ...plain, items: [{ name: 'Fish oil', supplement: {} }] }), true);
eq('isSupplementEntry: source supplement', L.isSupplementEntry({ ...plain, source: 'supplement' }), true);
eq('isSupplementEntry: plain breakfast', L.isSupplementEntry(plain), false);

eq('toGrams g', L.toGrams(300, 'g'), 300);
eq('toGrams kg', L.toGrams(0.3, 'kg'), 300);
ok('toGrams lb', Math.abs(L.toGrams(1, 'lb') - 453.59237) < 1e-9);
ok('toGrams oz', Math.abs(L.toGrams(6, 'oz') - 170.09713875) < 1e-6);
for (const u of ['cup', 'ml', 'fl_oz', 'serving', null]) eq(`toGrams ${u} -> null`, L.toGrams(2, u), null);
eq('toGrams 0 -> null', L.toGrams(0, 'g'), null);

for (const [n, u, want] of [
  [3, 'delete set 3 of bench', true],
  [8, 'delete my last bench set, it was 80 for 8', false],
  [3, 'delete the third set', true],
  [2, 'set number 2', true],
  [3, 'delete the 3rd set', true],
  [2, 'delete my second squat set', true],
  [2, 'two', true],
  [2, 'the second one', true],
  [1, 'one', true],
  [1, 'the first one', true],
  [2, 'set two', true],
  [8, '80 for 8', false],
  [8, 'it was 80 kilos for 8', false],
])
  eq(`setNumberSaid(${n}, ${u})`, L.setNumberSaid(n, u), want);

// cardio as spoken
const sc = (t) => L.parseSpokenCardio(t);
const scv = (t) => {
  const r = sc(t);
  return r.ok ? [r.minutes, r.distanceKm, r.kcal, r.level, r.floors, r.feet] : r.reason;
};
eq('cardio: treadmill session', scv('I did 30 minutes on the treadmill, 5 k, 320 calories'), [30, 5, 320, null, null, null]);
eq('cardio: half an hour', scv('half an hour'), [30, null, null, null, null, null]);
eq('cardio: an hour and a half', scv('an hour and a half'), [90, null, null, null, null, null]);
eq('cardio: 1 hour 15', scv('1 hour 15'), [75, null, null, null, null, null]);
eq('cardio: 45 seconds', scv('45 seconds'), [0.75, null, null, null, null, null]);
eq('cardio: a minute', scv('a minute'), [1, null, null, null, null, null]);
eq('cardio: twenty minutes level eight', scv('twenty minutes level eight'), [20, null, null, 8, null, null]);
eq('cardio: incline 5 for 20 minutes', scv('incline 5 for 20 minutes'), [20, null, null, 5, null, null]);
eq('cardio: floors and feet', scv('25 minutes, 60 floors, 600 feet'), [25, null, null, null, 60, 600]);
const miles = sc('3 miles in 30 minutes');
eq('cardio: miles -> km', [miles.ok, miles.distanceKm, miles.miles], [true, 4.83, 3]);
eq('cardio: metres', scv('2000 metres in 8 minutes'), [8, 2, null, null, null, null]);
eq('cardio: 30m is neither time nor distance', L.parseCardioMeasures('30m'), []);
eq('cardio: 5 k has no minutes', scv('5 k'), 'minutes');
eq('cardio: two times -> twice', scv('30 minutes and 40 minutes'), 'twice');
eq('cardio: 900 minutes -> range', scv('900 minutes'), 'range');
eq('cardio: a clock time is ignored', scv('30 minutes at 6 am'), [30, null, null, null, null, null]);
eq('cardio: a set has no measures', L.parseCardioMeasures('80 kilos for 8'), []);
eq('cardio: km/h is a speed', scv('30 minutes on the treadmill at 6 km/h'), [30, null, null, null, null, null]);
eq('cardio: k an hour is a speed, not twice', scv('20 minutes at 10 k an hour'), [20, null, null, null, null, null]);
eq('cardio: miles per hour is a speed', scv('30 minutes at 6 miles per hour'), [30, null, null, null, null, null]);
eq('cardio: mph is a speed', scv('30 minutes at 8 mph'), [30, null, null, null, null, null]);

for (const [text, utt, want] of [
  ['30 minutes, 5 k, 30 calories', '30 minutes, 5 k', false],
  ['30 minutes', 'half an hour', true],
  ['5 km, 30 minutes', 'thirty minutes five k', true],
  ['30 minutes', '30', true],
  ['1 hour 15 minutes', '1 15', true],
  ['30 minutes', 'the treadmill', false],
  ['8 minutes at level 8, 5 k', 'treadmill at level 8, 5 k', false],
  ['20 minutes, 20 k, level 8', 'bike, 20 k, level 8', false],
  ['30 minutes, 5 k', '30', false],
  ['30 minutes, 5 k', '30 minutes, 5 k', true],
])
  eq(`cardioBound said: ${text} | ${utt}`, L.cardioBound(text, utt, 'said'), want);
for (const [text, utt, want] of [
  ['90 seconds', 'plank for 90', true],
  ['1 minute 30 seconds', 'plank one thirty', true],
  ['30 minutes, 5 k, 320 calories', '30 minutes, 5 k', false],
])
  eq(`cardioBound free: ${text} | ${utt}`, L.cardioBound(text, utt, 'free'), want);

// normalisePlan: the new actions
const RID = L.recentFoodId('Eggs', 100);
const ids1 = new Set([...ids, 'meal-91', 'tracker-glucose', 'tracker-medication', 'tracker-symptom', 'ex-11', RID]);
const plan1 = (actions, utterance, pendingKind = null) => L.normalisePlan({ say: '', actions: actions.map(W) }, { ids: ids1, utterance, pendingKind });
const one = (o, utterance, pendingKind = null) => plan1([o], utterance, pendingKind);

p = one({ type: 'edit_meal', target_id: 'meal-88', text: 'rice', amount: 300 }, 'change my lunch rice to 300 grams');
eq('edit_meal grams said, unit none -> kept with g', [types(p), p.actions[0]?.unit], [['edit_meal'], 'g']);
p = one({ type: 'edit_meal', target_id: 'meal-88', text: 'eggs', amount: 3, unit: 'g' }, 'change the eggs to 3');
eq('edit_meal count is not grams -> grams note', [types(p), p.notes], [[], [L.PLAN_NOTES.grams]]);
p = one({ type: 'edit_meal', target_id: 'meal-88', text: 'rice', amount: 300, unit: 'g' }, '300');
eq('edit_meal bare 300 -> still the grams note', [types(p), p.notes], [[], [L.PLAN_NOTES.grams]]);
p = one({ type: 'edit_meal', target_id: 'meal-88', text: 'rice', amount: 300, unit: 'g' }, '300 grams');
eq('edit_meal 300 grams -> kept', [types(p), p.actions[0]?.unit], [['edit_meal'], 'g']);
p = one({ type: 'edit_meal', target_id: 'meal-88', text: 'milk', amount: 2, unit: 'cup' }, 'make the milk 2 cups');
eq('edit_meal cups -> grams note', p.notes, [L.PLAN_NOTES.grams]);
p = one({ type: 'edit_meal', target_id: 'meal-88', text: 'milk', amount: 8, unit: 'fl_oz' }, 'make the milk 8 ounces');
eq('edit_meal fl_oz -> grams note', p.notes, [L.PLAN_NOTES.grams]);
p = one({ type: 'edit_meal', target_id: 'meal-88', text: 'steak', amount: 6, unit: 'oz' }, 'make the steak 6 ounces');
eq('edit_meal 6 ounces -> kept as oz', [types(p), p.actions[0]?.unit], [['edit_meal'], 'oz']);
p = one({ type: 'edit_meal', text: 'rice', amount: 300, unit: 'g' }, 'make the rice 300 grams', 'food');
eq('edit_meal while a card waits, no id -> editCard', [types(p), p.notes], [[], [L.PLAN_NOTES.editCard]]);
p = one({ type: 'edit_meal', name: 'pasta', from_day: 'yesterday', meal: 'dinner' }, 'move yesterday pasta to dinner', 'food');
eq('edit_meal while a card waits, from_day only -> editCard too', p.notes, [L.PLAN_NOTES.editCard]);
p = one({ type: 'edit_meal', target_id: 'meal-88' }, 'change my lunch');
eq('edit_meal nothing to change -> editWhat', p.notes, [L.PLAN_NOTES.editWhat]);
p = one({ type: 'edit_meal', target_id: 'saved-12', meal: 'dinner' }, 'move it to dinner');
eq('edit_meal saved- id dropped (meal- only)', [types(p), p.notes], [[], [L.PLAN_NOTES.editWhich]]);

p = plan1([{ type: 'log_food', text: 'oatmeal' }, { type: 'save_meal', text: 'oat breakfast' }], 'log oatmeal and save it as oat breakfast');
eq('[log_food, save_meal] -> save dropped, saveAfterCard', [types(p), p.notes], [['log_food'], [L.PLAN_NOTES.saveAfterCard]]);
p = plan1([{ type: 'log_food', text: 'oatmeal' }, { type: 'save_meal', meal: 'breakfast', text: 'oat breakfast' }], 'log oatmeal and save my breakfast');
eq('[log_food, save_meal slot] -> dropped too', types(p), ['log_food']);
p = plan1([{ type: 'log_food', text: 'oatmeal' }, { type: 'save_meal', target_id: 'meal-88', text: 'porridge' }], 'log oatmeal and save my porridge');
eq('[log_food, save_meal meal-88] -> kept', types(p), ['save_meal', 'log_food']);
p = plan1([{ type: 'confirm' }, { type: 'save_meal', meal: 'breakfast', name: 'usual breakfast' }], 'add it and save it as my usual breakfast', 'food');
eq('[confirm, save_meal] kept in order', types(p), ['confirm', 'save_meal']);
eq('[confirm, save_meal] saves the card: slot, from_day, name cleared', [p.actions[1].meal, p.actions[1].fromDay, p.actions[1].name, p.actions[1].text], [null, null, null, 'usual breakfast']);
p = one({ type: 'save_meal', name: 'pasta', text: 'pasta night' }, 'save my pasta as pasta night');
eq('save_meal outside a confirm keeps name (a source) and text', [p.actions[0].name, p.actions[0].text], ['pasta', 'pasta night']);
p = one({ type: 'save_meal', day: 'yesterday', text: 'pasta night' }, 'save yesterday dinner as pasta night');
eq('save_meal day -> from_day', [p.actions[0].fromDay, p.actions[0].day], ['yesterday', null]);
p = one({ type: 'save_meal', target_id: RID, text: 'eggs' }, 'save my eggs');
eq('save_meal wrong-prefix id -> saveWhich', [types(p), p.notes], [[], [L.PLAN_NOTES.saveWhich]]);

const nulls = (a) => [a.amount, a.amount2, a.unit, a.text];
p = one({ type: 'delete_reading', target_id: 'tracker-glucose', amount: 6.2, unit: 'mmol', text: 'x' }, 'delete my last blood sugar reading');
eq('delete_reading: numbers and text cleared', nulls(p.actions[0]), [null, null, null, null]);
p = one({ type: 'delete_dose', amount: 2.5, unit: 'mg', target_id: 'meal-88', name: 'x' }, 'delete my last shot');
eq('delete_dose: no amount, target or name', [...nulls(p.actions[0]), p.actions[0].targetId, p.actions[0].name], [null, null, null, null, null, null]);
p = one({ type: 'delete_fast', amount: 16, time: '08:00', name: 'x' }, 'delete the fast from 8');
eq('delete_fast keeps a parseable time', [p.actions[0].amount, p.actions[0].time, p.actions[0].name], [null, '08:00', null]);
p = one({ type: 'delete_fast', time: 'soon' }, 'delete my fast');
eq('delete_fast drops a bad time', p.actions[0].time, null);
p = one({ type: 'discard_workout', day: 'today', time: '08:00', amount: 3, name: 'push' }, 'cancel this workout');
eq('discard_workout: nothing selects', [p.actions[0].day, p.actions[0].time, p.actions[0].amount, p.actions[0].name], [null, null, null, null]);
p = one({ type: 'delete_set', name: 'bench', amount: 3 }, 'delete set 3 of bench');
eq('delete_set keeps a said set number', p.actions[0].amount, 3);
p = one({ type: 'delete_set', name: 'bench', amount: 8 }, 'delete my last bench set, it was 80 for 8');
eq('delete_set drops reps as a set number', p.actions[0].amount, null);
p = one({ type: 'delete_reading' }, 'delete my last reading');
eq('delete_reading with no tracker -> whichReading', [types(p), p.notes], [[], [L.PLAN_NOTES.whichReading]]);
p = one({ type: 'delete_reading', target_id: 'tracker-medication', name: 'metformin' }, 'delete my metformin note');
eq('delete_reading note name said -> kept', p.actions[0].name, 'metformin');
p = one({ type: 'delete_reading', target_id: 'tracker-medication', name: 'metformin' }, 'delete my last medication note');
eq('delete_reading note name not said -> dropped', p.actions[0].name, null);
p = one({ type: 'delete_reading', target_id: 'tracker-medication', name: 'metformin pills' }, 'delete my metformin note');
eq('delete_reading note: tracker words aside, the word was said -> kept', p.actions[0].name, 'metformin pills');
p = one({ type: 'delete_reading', name: 'meds creatine' }, 'delete my last meds note');
eq('delete_reading note by name only, word not said -> tracker word only', p.actions[0].name, 'medication');
p = one({ type: 'delete_reading', name: 'creatine meds' }, 'delete my creatine meds note');
eq('delete_reading note by name only, word said -> kept', p.actions[0].name, 'creatine meds');
p = one({ type: 'delete_reading', name: 'headache symptom' }, 'delete my last symptom note');
eq('delete_reading symptom by name only, word not said -> symptom', p.actions[0].name, 'symptom');

p = plan1([{ type: 'delete_set', name: 'bench' }, { type: 'log_set', name: 'bench', text: '80 for 8' }], 'delete my last bench set, it was 80 for 8');
eq('[delete_set, log_set] -> delete last', types(p), ['log_set', 'delete_set']);
p = plan1([{ type: 'delete_reading', target_id: 'tracker-glucose' }, { type: 'log_glucose', amount: 6.2, unit: 'mmol' }], "delete that blood sugar reading, it's actually 6.2");
eq('[delete_reading, log_glucose] -> delete last', types(p), ['log_glucose', 'delete_reading']);
p = plan1([{ type: 'end_fast' }, { type: 'delete_fast' }], 'end my fast and delete it');
eq('[end_fast, delete_fast] keeps that order', types(p), ['end_fast', 'delete_fast']);
p = plan1([{ type: 'delete_dose' }, { type: 'delete_fast' }], 'delete my last shot and my fast');
eq('two deletes -> the first + oneCard', [types(p), p.notes], [['delete_dose'], [L.PLAN_NOTES.oneCard]]);
p = plan1([{ type: 'log_food', text: 'toast' }, { type: 'delete_dose' }], 'log toast and delete my shot');
eq('[log_food, delete_dose] -> log_food + oneCard', [types(p), p.notes], [['log_food'], [L.PLAN_NOTES.oneCard]]);

p = one({ type: 'log_cardio', name: 'treadmill', text: '30 minutes, 5 k, 320 calories' }, 'I did 30 minutes on the treadmill, 5 k, 320 calories');
eq('log_cardio bound -> kept', types(p), ['log_cardio']);
p = one({ type: 'log_cardio', name: 'treadmill', text: '30 minutes, 5 k, 320 calories' }, 'I did 30 minutes on the treadmill, 5 k');
eq('log_cardio invented kcal -> cardio note', [types(p), p.notes], [[], [L.PLAN_NOTES.cardio]]);
p = one({ type: 'log_cardio', name: 'treadmill', text: '5 k' }, 'I ran 5 k on the treadmill');
eq('log_cardio no minutes -> cardio note', p.notes, [L.PLAN_NOTES.cardio]);
p = one({ type: 'log_cardio', name: 'treadmill', text: '30 minutes' }, '30');
eq('log_cardio "30 minutes" after "30" -> kept', types(p), ['log_cardio']);
p = one({ type: 'log_cardio', name: 'treadmill', text: '30 minutes, 5 k' }, '30');
eq('log_cardio carried 5 k after "30" -> dropped', p.notes, [L.PLAN_NOTES.cardio]);
p = one({ type: 'log_cardio', name: 'treadmill', text: '30 minutes, 5 k' }, '30 minutes, 5 k');
eq('log_cardio whole session said -> kept', types(p), ['log_cardio']);
p = one({ type: 'log_set', name: 'treadmill', text: '30 minutes, 5 k, 320 calories' }, '30 minutes, 5 k');
eq('log_set with invented kcal -> dropped', types(p), []);
p = one({ type: 'log_set', name: 'treadmill', text: '30 minutes, 5 k' }, 'I ran 5 k on the treadmill');
eq("log_set session's time is bound -> dropped", types(p), []);
p = one({ type: 'log_set', name: 'bench', text: '80 kilos for 8' }, '80 kilos for 8 on bench');
eq('log_set strength set untouched', p.actions[0]?.text, '80 kilos for 8');
p = one({ type: 'log_set', name: 'plank', text: '90 seconds' }, 'plank for 90');
eq('log_set hold keeps today\'s trust', types(p), ['log_set']);
p = one({ type: 'log_set', name: 'plank', text: '1 minute 30 seconds' }, 'plank one thirty');
eq('log_set hold in words kept', types(p), ['log_set']);

p = one({ type: 'log_saved', name: 'usual oats' }, 'log my usual oats');
eq('usual: name carries the word', p.actions[0].option, 'usual');
p = one({ type: 'log_saved', name: 'oats' }, 'log my usual oats');
eq('usual: one log_saved and a usual word', p.actions[0].option, 'usual');
p = plan1([{ type: 'log_saved', name: 'oats' }, { type: 'log_saved', name: 'Big Mac' }], 'log my usual oats and a big mac');
eq('usual: window marks only the oats', p.actions.map((a) => a.option), ['usual', null]);
p = one({ type: 'log_saved', name: 'coffee', from_day: 'yesterday' }, 'log the coffee I had yesterday');
eq('usual: from_day marks it', p.actions[0].option, 'usual');
p = one({ type: 'log_saved', name: 'McFlurry' }, 'log a regular mcflurry');
eq('usual: a regular McFlurry is a size', p.actions[0].option, null);
p = one({ type: 'log_saved', target_id: RID }, 'log my eggs again');
eq('recent id with a usual word -> kept, usual', [types(p), p.actions[0]?.option], [['log_saved'], 'usual']);
p = one({ type: 'log_saved', target_id: RID, option: 'usual' }, 'I had 3 eggs');
eq('recent id for a described food -> dropped, describeFood', [types(p), p.notes], [[], [L.PLAN_NOTES.describeFood]]);
p = one({ type: 'delete_meal', target_id: RID }, 'delete my eggs');
eq('recent id never deletes a meal', p.actions[0].targetId, null);
p = one({ type: 'plan_meal', target_id: RID }, 'plan my eggs');
eq('recent id never plans', [types(p), p.notes], [[], [L.PLAN_NOTES.planWhich]]);

// Fresh review of batch 1: a usual word belongs to the food it was said next to, never to the whole request.
const OATS = L.recentFoodId('Oats', 40);
const labels = new Map([[RID, 'Eggs'], [OATS, 'Oats']]);
const ids2 = new Set([...ids1, OATS]);
const plan2 = (actions, utterance, pendingKind = null) => L.normalisePlan({ say: '', actions: actions.map(W) }, { ids: ids2, labels, utterance, pendingKind });
p = plan2([{ type: 'log_saved', target_id: OATS }, { type: 'log_saved', name: 'Big Mac' }], 'log my usual oats and a big mac');
eq('review #1: recent oats + Big Mac by name -> the Big Mac keeps its menu card', p.actions.map((a) => [a.targetId, a.option]), [[OATS, 'usual'], [null, null]]);
p = plan2([{ type: 'log_saved', target_id: OATS }, { type: 'log_saved', target_id: RID, amount: 3 }], 'log my usual oats and 3 eggs');
eq('review #2: the eggs never ride on the oats\' usual word', [p.actions.map((a) => a.targetId), p.notes], [[OATS], [L.PLAN_NOTES.describeFood]]);
p = plan2([{ type: 'log_saved', target_id: OATS }, { type: 'log_saved', name: 'eggs' }], 'log my usual oats and 3 eggs');
eq('review #2: eggs by name stay a fresh estimate (not usual)', p.actions.map((a) => a.option), ['usual', null]);
p = plan2([{ type: 'log_saved', target_id: RID }], 'log my eggs again');
eq('review #2: one recent food with its usual word still re-logs', [types(p), p.actions[0]?.option], [['log_saved'], 'usual']);
p = plan2([{ type: 'log_saved', name: 'oats', option: 'usual' }], 'log my oats');
eq('review: the model\'s own usual option without the words -> not usual', p.actions[0].option, null);
p = plan2([{ type: 'confirm' }, { type: 'save_meal', meal: 'breakfast', text: 'my usual breakfast' }], 'keep it as my usual breakfast', 'food');
eq('review #3: confirm dropped (no clear yes) -> save keeps no slot', [types(p), p.actions[0]?.meal, p.actions[0]?.text], [['save_meal'], null, 'my usual breakfast']);
p = plan2([{ type: 'confirm' }, { type: 'fix_food', text: 'no rice' }, { type: 'save_meal', meal: 'breakfast', text: 'my usual breakfast' }], 'yeah add it but no rice, and save it as my usual breakfast', 'food');
eq('review #3: confirm overruled by a change -> save keeps no slot', [types(p), p.actions[1]?.meal], [['fix_food', 'save_meal'], null]);
p = plan2([{ type: 'save_meal', meal: 'breakfast', name: 'oatmeal', from_day: 'yesterday', text: 'oat breakfast' }], 'save my breakfast as oat breakfast', 'food');
eq('review #3: any save while a card waits keeps no slot, day or name', [p.actions[0].meal, p.actions[0].fromDay, p.actions[0].name], [null, null, null]);
p = plan2([{ type: 'save_meal', target_id: 'meal-88', text: 'porridge' }], 'save my porridge', 'food');
eq('review #3: a listed meal id keeps its source while a card waits', p.actions[0].targetId, 'meal-88');
for (const [n, u, want] of [
  [5, 'delete the last set, 5 reps', false],
  [8, 'delete my last bench set 8 reps at 80', false],
  [3, 'delete set 3 of bench', true],
  [2, 'delete set 2', true],
])
  eq(`review #4: setNumberSaid(${n}, ${u})`, L.setNumberSaid(n, u), want);
ok('review #5: NOTE_WORDS strips tablets, medications and medicines', 'metformin tablets medications medicines'.replace(L.NOTE_WORDS, ' ').trim() === 'metformin');
// Advisor pass: no card waiting -> a stray confirm never clears the save's slot; a usual word anchors on the said word.
p = plan2([{ type: 'confirm' }, { type: 'save_meal', meal: 'breakfast', text: 'oat breakfast' }], 'save my breakfast as oat breakfast');
eq('no card waiting: a stray confirm leaves save_meal its slot', p.actions.map((a) => [a.type, a.meal]), [['save_meal', 'breakfast']]);
p = plan2([{ type: 'confirm' }, { type: 'save_meal', meal: 'breakfast', text: 'oat breakfast' }], 'save my breakfast as oat breakfast', 'confirm');
eq('delete question waiting: save_meal keeps its slot', p.actions.map((a) => [a.type, a.meal]), [['save_meal', 'breakfast']]);
const GY = L.recentFoodId('Greek yogurt', 170);
p = L.normalisePlan({ say: '', actions: [W({ type: 'log_saved', target_id: GY }), W({ type: 'log_food', text: 'a banana' })] }, { ids: new Set([GY]), labels: new Map([[GY, 'Greek yogurt']]), utterance: 'log my usual yogurt and a banana', pendingKind: null });
eq('usual on a label word they said ("my usual yogurt" for Greek yogurt) -> re-logged', p.actions.map((a) => [a.type, a.option]), [['log_saved', 'usual'], ['log_food', null]]);
eq('usualMeant anchors on a said label word', L.usualMeant('Greek yogurt', 'log my usual yogurt and a banana'), true);
eq('usualMeant: a said word of another food never counts', L.usualMeant('Eggs', 'log my usual oats and 3 eggs'), false);

for (const t of ['log_food', 'delete_meal', 'delete_set', 'delete_reading', 'delete_dose', 'delete_fast', 'discard_workout'])
  ok(`asks first: ${t}`, T.CARD_ACTION_TYPES.includes(t));
for (const t of ['discard_workout', 'log_cardio', 'delete_set']) ok(`gym type: ${t}`, T.GYM_ACTION_TYPES.includes(t));
eq('log_saved option usual', T.ACTION_OPTIONS.log_saved, ['usual']);
for (const s of ['meal_builder', 'recipe_builder']) ok(`builder screen: ${s}`, T.SCREEN_IDS.includes(s));
// The moved helpers keep their behaviour (assistantActions re-exports speakableName).
eq('speakableName drops an answer word', L.speakableName('Done Curls', 'that'), 'Curls');
eq('dayWord today', L.dayWord(L.resolveDay(null, require('../../src/lib/day.ts').dayKey())), 'today');

console.log(`${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
