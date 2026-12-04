// Voice batch 2 (docs/voice/BATCH2.md): the pure parts. Weekdays as said, the GLP-1 site and "it's gone" checks, the
// option-based actions that ask first, and what normalisePlan keeps or drops for the batch 2 actions.
const L = require('../../src/lib/assistantLogic.ts');
const T = require('../../src/lib/assistantTypes.ts');
const { SITES } = require('../../src/lib/glp1.ts');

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

// --- weekdays as said (1 = Monday … 7 = Sunday; [] = every day; null = something else in it)
const days = [
  ['weekdays', [1, 2, 3, 4, 5]],
  ['on weekdays only', [1, 2, 3, 4, 5]],
  ['work days', [1, 2, 3, 4, 5]],
  ['weekends', [6, 7]],
  ['Monday and Thursday', [1, 4]],
  ['mondays, wednesdays and fridays', [1, 3, 5]],
  ['every day', []],
  ['daily', []],
  ['every Tuesday', [2]],
  ['monday to friday', [1, 2, 3, 4, 5]],
  ['friday through monday', [1, 5, 6, 7]],
  ['every day except Sunday', [1, 2, 3, 4, 5, 6]],
  ['weekdays and weekends', []],
  ['thurs', [4]],
  ['', null],
  ['tomorrow', null],
  ['Monday and my birthday', null],
  ['except sunday', [1, 2, 3, 4, 5, 6]],
];
for (const [said, want] of days) eq(`weekdays: ${JSON.stringify(said)}`, L.parseWeekdays(said), want);
ok('a day word said', L.dayWordSaid('only remind me on weekdays') && L.dayWordSaid('on Monday and Thursday') && L.dayWordSaid('every day at 8'));
ok('no day word said', !L.dayWordSaid('remind me to drink water at 8') && !L.dayWordSaid('tomorrow at 9'));

// --- GLP-1 sites: part and side, both in their words; the ids match glp1.ts
eq('site ids match glp1.ts', [...T.SITE_IDS], SITES.map((s) => s.id));
ok('site: left thigh', L.siteSaid('thigh_left', '2.5 mg in my left thigh'));
ok('site: belly right', L.siteSaid('abdomen_right', 'two point five milligrams, belly, right side'));
ok('site: no side said', !L.siteSaid('thigh_left', '2.5 mg in my thigh'));
ok('site: other part', !L.siteSaid('arm_left', '2.5 mg in my left thigh'));
ok('gone said', L.goneSaid('the nausea is gone') && L.goneSaid('no more headache') && L.goneSaid('it stopped'));
ok('gone not said', !L.goneSaid('I feel nauseous') && !L.goneSaid('bad headache today'));

// --- actions that ask first by option
ok('card: plan_meal remove', T.isCardAction({ type: 'plan_meal', option: 'remove' }));
ok('not a card: plan_meal', !T.isCardAction({ type: 'plan_meal', option: null }));
ok('card: edit_shopping remove', T.isCardAction({ type: 'edit_shopping', option: 'remove' }));
ok('card: edit_shopping clear_ticked', T.isCardAction({ type: 'edit_shopping', option: 'clear_ticked' }));
ok('not a card: edit_shopping tick', !T.isCardAction({ type: 'edit_shopping', option: 'tick' }) && !T.isCardAction({ type: 'edit_shopping', option: 'from_plan' }));
ok('card: set_reminder delete', T.isCardAction({ type: 'set_reminder', option: 'delete' }));
ok('not a card: set_reminder', !T.isCardAction({ type: 'set_reminder', option: null }));
ok('card words list the options', T.CARD_ACTION_WORDS.includes('edit_shopping remove/clear_ticked'));
for (const t of ['edit_shopping', 'set_glass_size']) ok(`action type: ${t}`, T.ACTION_TYPES.includes(t) && !!T.ACTION_DOCS[t]);
ok('wire has days', T.PLANNER_SCHEMA.properties.actions.items.required.includes('days') && !!T.PLANNER_SCHEMA.properties.actions.items.properties.days);
for (const [k, v] of Object.entries(L.PLAN_NOTES)) ok(`note echo-safe: ${k}`, !L.hasLocalIntentPhrase(v) && !L.hasLocalIntentPhrase(L.forSpeech(v)), v);

// --- normalisePlan
const W = (o) => ({ type: 'add_water', target_id: '', screen: 'none', text: '', name: '', meal: 'none', day: '', from_day: '', amount: -1, amount2: -1, unit: 'none', time: '', on: 'none', option: '', days: '', ...o });
const ids = new Set(['shop-3', 'shop-4', 'plan-5', 'saved-12', 'reminder-weigh', 'reminder-custom_x']);
const plan = (actions, utterance, pendingKind = null) => L.normalisePlan({ say: '', actions: actions.map(W) }, { ids, utterance, pendingKind });
const one = (action, utterance) => plan([action], utterance);
let p;

p = one({ type: 'edit_shopping', option: 'tick', text: 'eggs and milk' }, 'tick off eggs and milk');
eq('shop tick kept', p.actions.map((a) => [a.type, a.option, a.text]), [['edit_shopping', 'tick', 'eggs and milk']]);
p = one({ type: 'edit_shopping', option: 'tick', target_id: 'shop-3' }, 'tick off the eggs');
eq('shop tick by id', p.actions.map((a) => a.targetId), ['shop-3']);
p = one({ type: 'edit_shopping', option: 'tick', target_id: 'saved-12' }, 'tick off the eggs');
eq('shop: a wrong prefix with no name is dropped with a note', [p.actions.length, p.notes], [0, [L.PLAN_NOTES.shoppingWhich]]);
p = one({ type: 'edit_shopping', option: 'tick', name: 'eggs' }, 'tick off eggs');
eq('shop: a name stands in for text', p.actions.map((a) => a.text), ['eggs']);
p = one({ type: 'edit_shopping', text: 'eggs' }, 'eggs');
eq('shop: no option is dropped', p.actions.length, 0);
p = one({ type: 'edit_shopping', option: 'clear_ticked', text: 'eggs' }, 'clear the ticked ones');
eq('shop clear_ticked keeps no names', p.actions.map((a) => [a.option, a.text, a.targetId]), [['clear_ticked', null, null]]);
p = plan([{ type: 'edit_shopping', option: 'remove', text: 'eggs' }, { type: 'add_water', amount: 1, unit: 'glass' }], 'take eggs off the list and add a glass of water');
eq('shop remove asks first: moved last', p.actions.map((a) => a.type), ['add_water', 'edit_shopping']);
p = plan([{ type: 'edit_shopping', option: 'remove', text: 'eggs' }, { type: 'plan_meal', option: 'remove', target_id: 'plan-5' }], 'take eggs off and remove the pasta from the plan');
eq('only one ask-first action per turn', [p.actions.length, p.notes.includes(L.PLAN_NOTES.oneCard)], [1, true]);

p = one({ type: 'plan_meal', option: 'remove', target_id: 'plan-5' }, 'take the pasta off the plan');
eq('plan remove by id', p.actions.map((a) => [a.type, a.option, a.targetId]), [['plan_meal', 'remove', 'plan-5']]);
p = one({ type: 'plan_meal', option: 'remove', target_id: 'saved-12' }, 'take the oats off the plan');
eq('plan remove: a food id is not a plan entry', [p.actions.length, p.notes], [0, [L.PLAN_NOTES.planRemoveWhich]]);
p = one({ type: 'plan_meal', option: 'remove', name: 'pasta', day: 'thursday' }, 'take the pasta off thursday');
eq('plan remove by name and day', p.actions.map((a) => [a.name, a.day]), [['pasta', 'thursday']]);
p = one({ type: 'plan_meal', target_id: 'plan-5', meal: 'lunch' }, 'plan it for lunch');
eq('plan add: a plan id is never a food to plan', [p.actions.length, p.notes], [0, [L.PLAN_NOTES.planWhich]]);

p = one({ type: 'set_reminder', target_id: 'reminder-weigh', days: 'weekdays' }, 'only remind me to weigh in on weekdays');
eq('reminder days kept', p.actions.map((a) => [a.targetId, a.days, a.time]), [['reminder-weigh', 'weekdays', null]]);
p = one({ type: 'set_reminder', target_id: 'reminder-weigh', days: 'weekdays', time: '07:00' }, 'move my weigh in reminder to 7');
eq('reminder: days nobody said are dropped', p.actions.map((a) => [a.days, a.time]), [[null, '07:00']]);
p = one({ type: 'set_reminder', target_id: 'reminder-weigh', days: 'weekdays' }, 'change my weigh in reminder');
eq('reminder: only made-up days, nothing else -> dropped', p.actions.length, 0);
p = one({ type: 'set_reminder', target_id: 'reminder-weigh', days: 'my birthday' }, 'remind me on monday and my birthday');
eq('reminder: days that do not parse -> a note', [p.actions.length, p.notes], [0, [L.PLAN_NOTES.days]]);
p = one({ type: 'set_reminder', option: 'delete', target_id: 'reminder-custom_x', time: '08:00', on: 'off' }, 'delete my creatine reminder');
eq('reminder delete keeps only the target', p.actions.map((a) => [a.option, a.targetId, a.time, a.on]), [['delete', 'reminder-custom_x', null, null]]);
ok('reminder delete asks first', T.isCardAction(p.actions[0]));
p = one({ type: 'add_water', amount: 1, unit: 'glass', days: 'weekdays' }, 'a glass of water on weekdays');
eq('days only on actions that read them', p.actions.map((a) => a.days), [null]);

p = one({ type: 'log_glp1_dose', amount: 2.5, unit: 'mg', option: 'thigh_left' }, '2.5 mg in my left thigh');
eq('dose site kept when said', p.actions.map((a) => a.option), ['thigh_left']);
p = one({ type: 'log_glp1_dose', amount: 2.5, unit: 'mg', option: 'thigh_left' }, 'I took 2.5 mg');
eq('dose site dropped when not said (the app never picks one)', p.actions.map((a) => [a.type, a.option]), [['log_glp1_dose', null]]);
p = one({ type: 'log_glp1_dose', amount: 2.5, unit: 'mg', option: 'abdomen' }, '2.5 mg in my belly');
eq('dose: an unknown site id is null', p.actions.map((a) => a.option), [null]);
p = one({ type: 'log_side_effect', name: 'nausea', option: 'none' }, 'the nausea is gone');
eq('side effect none kept with their words', p.actions.map((a) => a.option), ['none']);
p = one({ type: 'log_side_effect', name: 'nausea', option: 'none' }, 'log nausea');
eq('side effect none needs their words', p.actions.map((a) => a.option), [null]);

p = one({ type: 'set_glass_size', amount: 500, unit: 'ml' }, 'my glass is 500 ml');
eq('glass size kept', p.actions.map((a) => [a.amount, a.unit]), [[500, 'ml']]);
p = one({ type: 'set_glass_size', amount: 500, unit: 'ml' }, 'make my glass bigger');
eq('glass size needs a number they said', [p.actions.length, p.notes], [0, [L.PLAN_NOTES.glassSize]]);
p = one({ type: 'set_glass_size', amount: 2, unit: 'cup' }, 'my glass is 2 cups');
eq('glass size in cups is refused', [p.actions.length, p.notes], [0, [L.PLAN_NOTES.glassSize]]);


// --- wave 2: routines, custom exercises and trackers, auto-log, supplements
const ids2 = new Set(['routine-4', 'saved-12', 'supp-2']);
const one2 = (action, utterance) => L.normalisePlan({ say: '', actions: [W(action)] }, { ids: ids2, utterance, pendingKind: null });
for (const t of ['edit_routine', 'create_exercise', 'create_tracker', 'set_autolog', 'edit_supplement']) ok(`action type: ${t}`, T.ACTION_TYPES.includes(t) && !!T.ACTION_DOCS[t]);
ok('gym types', T.GYM_ACTION_TYPES.includes('edit_routine') && T.GYM_ACTION_TYPES.includes('create_exercise'));
ok('card: edit_routine delete', T.isCardAction({ type: 'edit_routine', option: 'delete' }) && !T.isCardAction({ type: 'edit_routine', option: 'add_days' }));
ok('card: edit_supplement add and delete', T.isCardAction({ type: 'edit_supplement', option: 'add' }) && T.isCardAction({ type: 'edit_supplement', option: 'delete' }) && !T.isCardAction({ type: 'edit_supplement', option: 'daily_on' }));
ok('card: set_autolog on asks first, off does not', T.isCardAction({ type: 'set_autolog', option: null, on: true }) && T.isCardAction({ type: 'set_autolog', option: null, on: null }) && !T.isCardAction({ type: 'set_autolog', option: null, on: false }));

p = one2({ type: 'edit_routine', option: 'add_exercise', target_id: 'routine-4', text: 'face pulls' }, 'add face pulls to my pull day');
eq('routine add exercise kept', p.actions.map((a) => [a.option, a.targetId, a.text]), [['add_exercise', 'routine-4', 'face pulls']]);
p = one2({ type: 'edit_routine', option: 'add_exercise', target_id: 'routine-4' }, 'add to my pull day');
eq('routine add exercise needs exercises', [p.actions.length, p.notes], [0, [L.PLAN_NOTES.routineExercises]]);
p = one2({ type: 'edit_routine', option: 'add_days', name: 'legs', days: 'friday' }, 'put legs on friday');
eq('routine days kept', p.actions.map((a) => [a.option, a.name, a.days]), [['add_days', 'legs', 'friday']]);
p = one2({ type: 'edit_routine', option: 'add_days', name: 'legs', days: 'friday' }, 'put legs on the schedule');
eq('routine days need a day word said', [p.actions.length, p.notes], [0, [L.PLAN_NOTES.routineDays]]);
p = one2({ type: 'edit_routine', option: 'split', amount: 4 }, 'give me a four day split');
eq('split: days a week said in words', p.actions.map((a) => [a.option, a.amount]), [['split', 4]]);
p = one2({ type: 'edit_routine', option: 'split', amount: 4 }, 'give me a split');
eq('split: a number nobody said is dropped', [p.actions.length, p.notes], [0, [L.PLAN_NOTES.splitDays]]);
p = one2({ type: 'edit_routine', option: 'split', amount: 9 }, 'a 9 day split');
eq('split: 2 to 7 only', p.actions.length, 0);
p = one2({ type: 'edit_routine', option: 'create', name: 'arms', target_id: 'routine-4', text: 'curls' }, 'make a routine called arms with curls');
eq('create: never a target', p.actions.map((a) => [a.option, a.name, a.targetId, a.text]), [['create', 'arms', null, 'curls']]);
p = one2({ type: 'edit_routine', option: 'delete', target_id: 'routine-4' }, 'delete my push routine');
ok('routine delete asks first', p.actions.length === 1 && T.isCardAction(p.actions[0]));
p = one2({ type: 'edit_routine', target_id: 'routine-4' }, 'change my push day');
eq('routine: no option', [p.actions.length, p.notes], [0, [L.PLAN_NOTES.routineWhich]]);
p = one2({ type: 'create_exercise', name: 'hack squat machine', option: 'legs', amount: 80 }, 'add an exercise called hack squat machine for legs');
eq('create exercise kept, numbers cleared', p.actions.map((a) => [a.name, a.option, a.amount]), [['hack squat machine', 'legs', null]]);
p = one2({ type: 'create_exercise', name: 'hack squat', option: 'glutes' }, 'add hack squat for glutes');
eq('create exercise: an unknown group is null', p.actions.map((a) => a.option), [null]);
p = one2({ type: 'create_tracker', name: 'grip strength', text: 'kg' }, 'make a tracker for grip strength in kilos');
eq('create tracker kept', p.actions.map((a) => [a.name, a.text]), [['grip strength', 'kg']]);
p = one2({ type: 'create_tracker', text: 'kg' }, 'make a tracker');
eq('create tracker needs a name', [p.actions.length, p.notes], [0, [L.PLAN_NOTES.trackerName]]);
p = one2({ type: 'set_autolog', target_id: 'saved-12', meal: 'breakfast' }, 'auto log my protein shake every morning');
eq('autolog kept, asks first', [p.actions.map((a) => [a.targetId, a.meal]), T.isCardAction(p.actions[0])], [[['saved-12', 'breakfast']], true]);
p = one2({ type: 'set_autolog', name: 'protein shake', on: 'off' }, 'stop auto logging my protein shake');
eq('autolog off runs at once', [p.actions.map((a) => a.on), T.isCardAction(p.actions[0])], [[false], false]);
p = one2({ type: 'edit_supplement', option: 'add', name: 'vitamin D3', text: 'vitamin D 1000 IU' }, 'add a supplement vitamin d3 with 1000 IU of vitamin d');
eq('supp add kept with amounts said', p.actions.map((a) => [a.option, a.name, a.text]), [['add', 'vitamin D3', 'vitamin D 1000 IU']]);
p = one2({ type: 'edit_supplement', option: 'add', name: 'vitamin D3', text: 'vitamin D 2000 IU' }, 'add a supplement vitamin d3 with 1000 IU of vitamin d');
eq('supp add: an amount nobody said is dropped', [p.actions.length, p.notes], [0, [L.PLAN_NOTES.supplementAmounts]]);
p = one2({ type: 'edit_supplement', option: 'add', name: 'zinc', text: 'zinc' }, 'add zinc as a supplement');
eq('supp add: no amount', [p.actions.length, p.notes], [0, [L.PLAN_NOTES.supplementAmounts]]);
p = one2({ type: 'edit_supplement', option: 'daily_on', target_id: 'supp-2', text: 'every day' }, 'log my creatine every day');
eq('supp daily kept, text cleared', p.actions.map((a) => [a.option, a.targetId, a.text]), [['daily_on', 'supp-2', null]]);

// --- wave 3: the AI planners
for (const t of ['plan_week', 'plan_workout', 'suggest_meal']) ok(`action type: ${t}`, T.ACTION_TYPES.includes(t) && !!T.ACTION_DOCS[t]);
ok('plan_workout is a gym action that asks first', T.GYM_ACTION_TYPES.includes('plan_workout') && T.isCardAction({ type: 'plan_workout', option: 'legs' }));
ok('suggest_meal puts a card up', T.isCardAction({ type: 'suggest_meal', option: null }));
ok('plan_week runs at once', !T.isCardAction({ type: 'plan_week', option: null }));
p = one2({ type: 'plan_workout', option: 'legs', amount: 45, unit: 'min' }, 'plan me a 45 minute leg workout');
eq('plan workout: focus and minutes said', p.actions.map((a) => [a.option, a.amount, a.unit]), [['legs', 45, 'min']]);
p = one2({ type: 'plan_workout', option: 'legs', amount: 45, unit: 'min' }, 'plan me a leg workout');
eq('plan workout: minutes nobody said are dropped (the app uses its default)', p.actions.map((a) => [a.option, a.amount]), [['legs', null]]);
p = one2({ type: 'plan_workout', amount: 1, unit: 'h' }, 'plan me an hour workout');
eq('plan workout: an hour', p.actions.map((a) => [a.amount, a.unit]), [[1, 'h']]);
p = one2({ type: 'plan_workout', option: 'arms' }, 'plan an arms workout');
eq('plan workout: a focus the screen lacks is null', p.actions.map((a) => a.option), [null]);
p = one2({ type: 'plan_week', option: 'next_week', meal: 'dinner', amount: 3 }, 'plan my meals for next week');
eq('plan week: next week, nothing else', p.actions.map((a) => [a.option, a.meal, a.amount]), [['next_week', null, null]]);
p = one2({ type: 'suggest_meal', meal: 'dinner', text: 'something with chicken' }, 'what should I have for dinner');
eq('suggest meal: the meal only', p.actions.map((a) => [a.meal, a.text]), [['dinner', null]]);
p = L.normalisePlan({ say: '', actions: [W({ type: 'suggest_meal', meal: 'dinner' }), W({ type: 'plan_workout' })] }, { ids: ids2, utterance: 'suggest dinner and plan a workout', pendingKind: null });
eq('one card per turn: a meal idea and a workout plan', [p.actions.length, p.notes.includes(L.PLAN_NOTES.oneCard)], [1, true]);

// --- review fixes (batch 2)
for (const [said, want] of [['Monday-Friday', [1, 2, 3, 4, 5]], ['Mon–Fri', [1, 2, 3, 4, 5]], ['Monday - Friday', [1, 2, 3, 4, 5]], ['sat-sun', [6, 7]]]) eq(`weekdays with a dash: ${said}`, L.parseWeekdays(said), want);
ok('site: "right now" is not a side', !L.siteSaid('thigh_right', 'I took my 2.5 mg dose in the thigh right now'));
ok('site: doses left in the pen is not a side', !L.siteSaid('abdomen_left', 'took 2.5 mg in my belly, two doses left in the pen'));
ok('site: right side of my belly', L.siteSaid('abdomen_right', '2.5 mg in the right side of my belly'));
ok('site: belly, right side', L.siteSaid('abdomen_right', '2.5 mg, belly, right side'));
ok('site: arm on the left at the end', L.siteSaid('arm_left', '2.5 mg in my arm on the left'));
ok('site: left thigh', L.siteSaid('thigh_left', 'two point five milligrams in my left thigh'));
ok('day word: sat, sun and wed are everyday words', !L.dayWordSaid('I sat down after the gym') && !L.dayWordSaid('put on sun cream'));
ok('day word: whole day names count', L.dayWordSaid('on saturdays') && L.dayWordSaid('every Wednesday'));
ok('supplement amounts said with their units', L.supplementAmountsSaid('zinc 15 mg', 'add zinc, 15 milligrams'));
ok('supplement: a unit changed is refused', !L.supplementAmountsSaid('zinc 15 g', 'add zinc, 15 mg'));
ok('supplement: 1,000 IU', L.supplementAmountsSaid('vitamin D 1,000 IU', 'vitamin d3 with 1000 IU'));
ok('supplement: no amount', !L.supplementAmountsSaid('zinc', 'add zinc'));
p = one2({ type: 'edit_supplement', option: 'add', name: 'zinc', text: 'zinc 15 g' }, 'add a supplement zinc 15 mg');
eq('supp add: a unit nobody said is dropped', [p.actions.length, p.notes], [0, [L.PLAN_NOTES.supplementAmounts]]);

// --- batch 2b: the usual fast (teen-safe), the nutrient panel, Health Connect sync
const F = require('../../src/lib/fasting.ts');
for (const t of ['set_fast_protocol', 'set_nutrient_panel', 'health_sync']) ok(`action type: ${t}`, T.ACTION_TYPES.includes(t) && !!T.ACTION_DOCS[t]);
eq('protocol ids match fasting.ts', [...T.ACTION_OPTIONS.set_fast_protocol], F.FAST_PROTOCOLS.map((p) => p.id));
ok('protocol said: 16:8', L.protocolSaid('16:8', 'make 16:8 my usual fast'));
ok('protocol said: an 18 hour fast', L.protocolSaid('18:6', 'make my usual an 18 hour fast'));
ok('protocol said: one meal a day', L.protocolSaid('omad', 'set my usual fast to one meal a day'));
ok('protocol not said', !L.protocolSaid('18:6', 'change my usual fast'));
p = one2({ type: 'set_fast_protocol', option: '16:8' }, 'make 16:8 my usual fast');
eq('usual fast kept when named', p.actions.map((a) => a.option), ['16:8']);
p = one2({ type: 'set_fast_protocol', option: '18:6' }, 'change my usual fast');
eq('usual fast nobody named is dropped', [p.actions.length, p.notes], [0, [L.PLAN_NOTES.fastProtocol]]);
p = one2({ type: 'set_nutrient_panel', on: 'on' }, 'show the full vitamin panel');
eq('nutrient panel on', p.actions.map((a) => a.on), [true]);
p = one2({ type: 'set_nutrient_panel' }, 'the vitamin panel');
eq('nutrient panel needs on or off', p.actions.length, 0);
p = one2({ type: 'health_sync', amount: 30, text: 'steps' }, 'sync health connect');
eq('health sync keeps nothing else', p.actions.map((a) => [a.type, a.amount, a.text]), [['health_sync', null, null]]);
// The teen limit lives in the setter itself (refusals return before anything is saved).
const refuses = [];
F.setUsualFastProtocol('18:6', 17).then((r) => refuses.push(['18:6 at 17', r]));
F.setUsualFastProtocol('20:4', null).then((r) => refuses.push(['20:4 with no age', r]));
F.setUsualFastProtocol('nope', 30).then((r) => refuses.push(['unknown id', r]));
setTimeout(() => {
  eq('usual fast: never over 16 h under 18, or with no age; unknown ids refused', refuses.sort().map((x) => x[1]), [false, false, false]);
  console.log(`${pass}/${pass + fail} passed`);
  process.exit(fail ? 1 : 0);
}, 50);
