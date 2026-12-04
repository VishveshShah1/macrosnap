// What the voice actions say (src/lib/assistantActions.ts): nothing the app says while a card or question waits may
// sound like an answer to it (hasLocalIntentPhrase), and the card's question, summary and cancel read as specified.
// Only pure, synchronous functions are called: the stubbed native modules never settle.
const Module = require('module');
const os = require('os');
const path = require('path');
const fs = require('fs');
const ts = require('typescript');

// gymActions.ts and assistant.ts belong to other builders and pull in half the app; this suite tests only this
// module's words, so both resolve to the harness stub when assistantActions.ts asks for them.
const STUB = path.join(os.tmpdir(), 'macrosnap-unit-stub.js');
const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (parent && /assistantActions\.ts$/.test(parent.filename) && (request === './gymActions' || request === './assistant')) return STUB;
  return resolve.call(this, request, parent, ...rest);
};

const FILE = path.join(__dirname, '..', '..', 'src', 'lib', 'assistantActions.ts');
const A = require(FILE);
const L = require('../../src/lib/assistantLogic.ts');
const { dayKey, addDays } = require('../../src/lib/day.ts');

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) pass++;
  else {
    fail++;
    console.log(`FAIL ${name}${detail ? ' — ' + detail : ''}`);
  }
};
const safe = (name, text) =>
  ok(`echo-safe: ${name}`, !L.hasLocalIntentPhrase(text) && !L.hasLocalIntentPhrase(L.forSpeech(text)), JSON.stringify(text));

// --- every fixed sentence
for (const [key, text] of Object.entries(A.ACTION_TEXT)) safe(`ACTION_TEXT.${key}`, text);

// --- every string and template piece in the module (template placeholders are numbers, day words or names that
// already went through speakableName, so the literal pieces are what could carry an answer-like word)
const src = ts.createSourceFile(FILE, fs.readFileSync(FILE, 'utf8'), ts.ScriptTarget.Latest, true);
const pieces = [];
const walk = (node) => {
  if (ts.isImportDeclaration(node)) return;
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) pieces.push(node.text);
  else if (ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) pieces.push(node.text);
  ts.forEachChild(node, walk);
};
walk(src);
ok('found the module strings', pieces.length > 150, String(pieces.length));
// Lower-case single tokens ('confirm', 'food', 'kg') are kinds, ids and units, never sentences.
for (const p of pieces) if (/[a-z]/i.test(p) && !/^[a-z0-9_./-]+$/.test(p)) safe(`literal ${JSON.stringify(p.slice(0, 50))}`, p);
const decimals = A.speakSafe('Logged 2.5 mg. That was wrong.');
ok('speakSafe keeps decimals whole', decimals === 'Logged 2.5 mg.', decimals);

// --- names read out are made speakable
ok('speakable: plain name kept', A.speakableName('Protein Oats', 'x') === 'Protein Oats');
ok('speakable: "okay" dropped', A.speakableName('Okay Burger', 'x') === 'Burger', A.speakableName('Okay Burger', 'x'));
ok('speakable: "no" dropped', A.speakableName('No-bake cookies', 'x') === 'cookies', A.speakableName('No-bake cookies', 'x'));
ok('speakable: phrase name falls back', A.speakableName('Log it', 'this meal') === 'this meal');
ok('speakable: "×" read as a count', A.speakableName('2 × Big Mac', 'x') === '2 Big Mac', A.speakableName('2 × Big Mac', 'x'));
safe('speakSafe drops reply-like sentences', A.speakSafe('Added the butter. That was wrong before. Okay now.'));
ok('speakSafe keeps the rest', A.speakSafe('Added the butter. That was wrong before.') === 'Added the butter.');

// --- card warnings as speech: the guard's own error copy says "wrong" and "log it"
const denser = { itemIndex: 0, level: 'error', message: '"Butter": 9.5 kcal/g is denser than pure fat. Portion or calories are wrong — check this one.' };
const w1 = A.spokenWarning(denser);
safe('denser-than-fat warning', w1);
ok('denser-than-fat keeps the fact', w1 === 'Butter: 9.5 calories per gram is denser than pure fat.', w1);
safe('no-food warning', A.spokenWarning({ itemIndex: null, level: 'error', message: 'No food was identified in this photo. Try again with better lighting, or log it manually.' }));
const named = A.spokenWarning({ itemIndex: 0, level: 'error', message: '"Okay Burger": 5000 kcal in one item — verify before saving.' });
ok('warning naming a reply word falls back', named === A.ACTION_TEXT.warningFallback, named);

// --- the card's question
const item = (name, grams, kcal, p, extra = {}) => ({ name, estimated_grams: grams, calories: kcal, protein_g: p, carbs_g: 10, fat_g: 5, ...extra });
const card = (over = {}) => ({
  kind: 'food',
  id: 'food-1',
  analysis: { dish_name: 'Two eggs and toast', confidence: 0.8, items: [item('Egg', 100, 143, 12.6), item('Whole-wheat toast', 32, 80, 4)] },
  meal: 'breakfast',
  day: dayKey(),
  description: 'two eggs and toast',
  guardWarnings: [],
  source: 'ai',
  notes: null,
  errorsAcknowledged: false,
  previous: [],
  askedTurn: 0,
  promptSpokenAt: 0,
  ...over,
});
const q1 = A.actionsModule.pendingQuestion(card());
ok('question: plain', q1 === 'Should I add this to breakfast?', q1);
safe('question: plain', q1);
const q2 = A.actionsModule.pendingQuestion(card({ meal: 'snack', day: addDays(dayKey(), -1) }));
ok('question: another day', q2 === 'Should I add this to snacks for yesterday?', q2);
safe('question: another day', q2);
const q3 = A.actionsModule.pendingQuestion(card({ guardWarnings: [denser] }));
ok('question: error read first', q3.startsWith(w1) && q3.endsWith('Should I add this to breakfast?'), q3);
safe('question: error read first', q3);
const q4 = A.actionsModule.pendingQuestion(card({ guardWarnings: [denser], errorsAcknowledged: true }));
ok('question: after the warning', q4 === 'Should I still add this to breakfast?', q4);
safe('question: after the warning', q4);
// Diet-quality errors are computed from the items, never stored: 45 g of sugar is an error-level warning.
const sweet = card({ analysis: { dish_name: 'Milkshake', confidence: 0.9, items: [item('Milkshake', 500, 600, 12, { sugar_g: 45 })] } });
const q5 = A.actionsModule.pendingQuestion(sweet);
ok('question: diet-quality error read first', /sugar/.test(q5) && q5.endsWith('Should I add this to breakfast?'), q5);
safe('question: diet-quality error', q5);
const menu = card({
  source: 'manual',
  notes: 'Published nutrition information, rounded. Chains reformulate and portions vary by country, so treat it as a good estimate. This item\'s figures are an estimate rather than published nutrition data.',
  meal: 'lunch',
});
const q6 = A.actionsModule.pendingQuestion(menu);
ok('question: estimated menu item', q6 === "That's an estimate. Should I add this to lunch?", q6);
safe('question: estimated menu item', q6);
const confirm = { kind: 'confirm', id: 'c1', question: 'Delete Porridge, 320 calories, from today?', run: async () => ({ ok: true }), askedTurn: 0, promptSpokenAt: 0 };
ok('question: confirm asks its own question', A.actionsModule.pendingQuestion(confirm) === confirm.question);
const sneaky = { ...confirm, question: 'Delete it? Say yes.' };
safe('question: confirm never echoes a yes', A.actionsModule.pendingQuestion(sneaky));

// --- the summary the planner sees
const s1 = A.actionsModule.summarisePending(card());
ok('summary: food', s1.kind === 'food' && s1.text === 'Breakfast card: Egg (100 g), Whole-wheat toast (32 g), 223 kcal', JSON.stringify(s1));
const s2 = A.actionsModule.summarisePending(menu);
ok('summary: menu item marked', s2.text.startsWith('Lunch card (menu item):'), s2.text);
const s3 = A.actionsModule.summarisePending(confirm);
ok('summary: confirm', s3.kind === 'confirm' && s3.text === confirm.question, JSON.stringify(s3));

// --- cancel
const c = A.actionsModule.cancelPending(card());
ok('cancel clears the card', c.ok === true && c.clearPending === true && !c.chip && !c.changed, JSON.stringify(c));
safe('cancel', c.say);

// --- batch 1, the health deletes (BATCH1.md 4.5-4.7): the words of each question come from pure builders
const { TRACKERS } = require('../../src/lib/trackers.ts');
const def = (id) => TRACKERS.find((d) => d.id === id);
const custom = (label, unit) => ({ id: `custom_${label}`, label, unit, group: 'custom', kind: 'number' });
const today = dayKey();
const yesterday = addDays(today, -1);
const at = (day, hh, mm) => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d, hh, mm).getTime(); };
const entry = (tracker, over = {}) => ({ id: 1, tracker, day: today, value: null, value2: null, text: null, timestamp: at(today, 22, 0), source: null, ...over });
/** The question with its "today at 10 pm" part taken out, so a check for digits looks only at the rest. */
const withoutWhen = (q, day, hh, mm) => q.replace(`${L.dayWord(day)} at ${L.sayClock(hh * 60 + mm)}`, '');
const shape = (name, q) => {
  safe(`delete question: ${name}`, q);
  ok(`delete question asks once: ${name}`, (q.match(/\?/g) || []).length === 1 && q.endsWith('?'), q);
  ok(`delete question is asked as written: ${name}`, A.actionsModule.pendingQuestion({ ...confirm, question: q }) === q, q);
};

ok('builders exported', ['readingNoun', 'readingQuestion', 'doseQuestion', 'fastQuestion'].every((k) => typeof A[k] === 'function'));

// Insulin: the type, never the units.
let rq = A.readingQuestion(def('insulin'), entry('insulin', { value: 12, text: 'rapid' }), 'mmol', false);
ok('insulin: exact', rq === 'Delete the rapid-acting insulin entry from today at 10 pm?', rq);
ok('insulin: no amount and no "unit"', !/\d/.test(withoutWhen(rq, today, 22, 0)) && !/unit/i.test(rq), rq);
shape('insulin', rq);
ok('insulin noun without a type', A.readingNoun(def('insulin'), { text: null }) === 'insulin entry' && A.readingNoun(def('insulin')) === 'insulin entry');
ok('insulin noun with an unknown tag', A.readingNoun(def('insulin'), { text: 'constructor' }) === 'insulin entry', A.readingNoun(def('insulin'), { text: 'constructor' }));
// Medication and symptom notes: never the stored text; "for <their word>" only when they named it this turn.
rq = A.readingQuestion(def('medication'), entry('medication', { text: 'Metformin 500 mg', timestamp: at(today, 8, 10) }), 'mmol', false);
ok('medication: exact, without the note', rq === 'Delete the medication note from today at 8:10 am?', rq);
ok('medication: neither "Metformin" nor "500"', !/Metformin|500/.test(rq), rq);
shape('medication', rq);
rq = A.readingQuestion(def('medication'), entry('medication', { text: 'Creatine 5 g', timestamp: at(today, 8, 10) }), 'mmol', false, 'metformin');
ok('medication by their word: exact', rq === 'Delete the medication note for metformin from today at 8:10 am?', rq);
ok('medication by their word: never the stored text', !/Creatine|5/.test(rq), rq);
shape('medication for', rq);
rq = A.readingQuestion(def('symptom'), entry('symptom', { text: 'nausea, right after dinner', day: yesterday, timestamp: at(yesterday, 21, 30) }), 'mmol', false, 'headache');
ok('symptom by their word', rq === 'Delete the symptom note for headache from yesterday at 9:30 pm?', rq);
shape('symptom for', rq);
rq = A.readingQuestion(def('symptom'), entry('symptom', { text: 'ok' }), 'mmol', false, 'okay right');
ok('a word that would answer the question falls back', rq === 'Delete the symptom note for that from today at 10 pm?', rq);
shape('symptom awkward word', rq);
// Custom trackers: the label is free text and the value is never read (every custom tracker is medication-like).
for (const [label, unit, value, banned] of [
  ['Lantus', 'u', 12, /12/],
  ['Wegovy', '', 2.4, /2\.4/],
  ['Metformin', 'pills', 2, /\d|pill/],
  ['Mounjaro', 'u', 2.5, /2\.5| u\b/],
]) {
  rq = A.readingQuestion(custom(label, unit), entry(`custom_${label}`, { value, timestamp: at(today, 9, 0) }), 'mmol', false);
  ok(`custom ${label}: exact`, rq === `Delete the ${label} entry from today at 9 am?`, rq);
  ok(`custom ${label}: no value or unit`, !banned.test(withoutWhen(rq, today, 9, 0)), rq);
  shape(`custom ${label}`, rq);
}
rq = A.readingQuestion(custom('Done right', 'reps'), entry('custom_Done right', { value: 8, timestamp: at(today, 9, 0) }), 'mmol', false);
ok('custom "Done right": falls back to "tracker"', rq === 'Delete the tracker entry from today at 9 am?' && !/8/.test(withoutWhen(rq, today, 9, 0)), rq);
shape('custom Done right', rq);
ok('custom noun', A.readingNoun(custom('Omega 3', 'g')) === 'Omega 3 entry', A.readingNoun(custom('Omega 3', 'g')));
// Value trackers read the value back, so a wrong pick is caught before anything is deleted.
const valueCases = [
  ['glucose mmol', def('glucose'), entry('glucose', { value: 6.2, timestamp: at(today, 8, 5) }), 'mmol', false, 'Delete the blood sugar reading, 6.2 millimoles per litre, from today at 8:05 am?'],
  ['glucose mg/dL', def('glucose'), entry('glucose', { value: 6.2, timestamp: at(today, 8, 5) }), 'mgdl', false, 'Delete the blood sugar reading, 112 milligrams per decilitre, from today at 8:05 am?'],
  ['blood pressure', def('blood_pressure'), entry('blood_pressure', { value: 120, value2: 80, timestamp: at(today, 7, 30) }), 'mmol', false, 'Delete the blood pressure reading, 120 over 80, from today at 7:30 am?'],
  ['steps', def('steps'), entry('steps', { value: 12345, day: yesterday }), 'mmol', false, 'Delete the steps reading, 12,345 steps, from yesterday?'],
  ['sleep', def('sleep'), entry('sleep', { value: 7.25 }), 'mmol', false, 'Delete the sleep reading, 7.25 hours, from today?'],
  ['waist cm', def('waist'), entry('waist', { value: 81.3 }), 'mmol', false, 'Delete the waist reading, 81.3 centimetres, from today?'],
  ['waist inches', def('waist'), entry('waist', { value: 81.28 }), 'mmol', true, 'Delete the waist reading, 32 inches, from today?'],
  ['mood', def('mood'), entry('mood', { value: 4, timestamp: at(today, 12, 0) }), 'mmol', false, 'Delete the mood reading, 4 out of 5, from today at 12 pm?'],
  ['resting heart rate', def('resting_hr'), entry('resting_hr', { value: 58, timestamp: at(today, 6, 45) }), 'mmol', false, 'Delete the resting heart rate reading, 58 beats per minute, from today at 6:45 am?'],
  ['A1C', def('a1c'), entry('a1c', { value: 5.6, day: yesterday, timestamp: at(yesterday, 10, 0) }), 'mmol', false, 'Delete the A1C reading, 5.6 percent, from yesterday at 10 am?'],
];
for (const [name, d, e, unit, imperial, want] of valueCases) {
  rq = A.readingQuestion(d, e, unit, imperial);
  ok(`value question ${name}`, rq === want, rq);
  shape(name, rq);
}
ok('nouns', A.readingNoun(def('glucose')) === 'blood sugar reading' && A.readingNoun(def('medication')) === 'medication note' && A.readingNoun(def('symptom')) === 'symptom note' && A.readingNoun(def('a1c')) === 'A1C reading' && A.readingNoun(def('resting_hr')) === 'resting heart rate reading');

// GLP-1 doses: the medication's short name and the time, never the amount, the site ("Belly, right") or the note.
let dq = A.doseQuestion({ id: 3, timestamp: at(today, 9, 0), day: today, medication: 'semaglutide', doseMg: 2.5, site: 'belly_right', note: 'left side' });
ok('dose: exact', dq === 'Delete the dose of Semaglutide injection from today at 9 am?', dq);
ok('dose: no amount, unit, site or note', !/2\.5|mg|right|left side/i.test(dq), dq);
shape('dose', dq);
dq = A.doseQuestion({ id: 4, timestamp: at(yesterday, 21, 15), day: yesterday, medication: 'abdomen_right', doseMg: 1, site: 'abdomen_right', note: null });
ok('dose: an unknown medication id is "your medication"', dq === 'Delete the dose of your medication from yesterday at 9:15 pm?', dq);
shape('dose unknown', dq);
dq = A.doseQuestion({ id: 5, timestamp: at(today, 8, 0), day: today, medication: 'other_daily', doseMg: 1, site: null, note: null });
ok('dose: "other" medications are "your medication"', dq === 'Delete the dose of your medication from today at 8 am?', dq);
dq = A.doseQuestion({ id: 6, timestamp: at(today, 8, 0), day: today, medication: 'semaglutide_oral', doseMg: 7, site: null, note: null });
ok('dose: the label up to its brackets', dq === 'Delete the dose of Semaglutide tablet from today at 8 am?', dq);
shape('dose tablet', dq);

// Fasts: the start and how long it lasted.
let fq = A.fastQuestion({ id: 1, startTs: at(yesterday, 20, 0), endTs: at(today, 10, 30), targetHours: 14, protocol: '14:10' });
ok('fast: exact', fq === 'Delete the fast that began yesterday at 8 pm and lasted 14 hours 30 minutes?', fq);
shape('fast', fq);
fq = A.fastQuestion({ id: 2, startTs: at(today, 0, 30), endTs: at(today, 1, 31), targetHours: 13, protocol: '13:11' });
ok('fast today: exact', fq === 'Delete the fast that began at 12:30 am and lasted 1 hour 1 minute?', fq);
shape('fast today', fq);

// The fixed delete copy (also covered by the ACTION_TEXT loop above): statements only, no question mark in a refusal.
for (const k of ['readingGone', 'readingChanged', 'readingHc', 'hcRefill', 'glp1OffDelete', 'noDoses', 'doseGone', 'doseChanged', 'fastGone', 'fastChanged', 'fastRunning', 'noFinishedFast'])
  ok(`ACTION_TEXT.${k} is a statement`, typeof A.ACTION_TEXT[k] === 'string' && !A.ACTION_TEXT[k].includes('?'), A.ACTION_TEXT[k]);
for (const k of ['whichMedication', 'whichSymptom', 'whichFastDay']) ok(`ACTION_TEXT.${k} is a question`, typeof A.ACTION_TEXT[k] === 'string' && A.ACTION_TEXT[k].endsWith('?'), A.ACTION_TEXT[k]);

// --- batch 1, re-log / edit / save (BATCH1.md 4.1-4.3): the choice copy comes from pure builders
ok('re-log/edit/save builders exported', ['usualChoice', 'editFoodChoice', 'whichMeal', 'savedMealName'].every((k) => typeof A[k] === 'function'));
const statement = (name, text) => {
  safe(`statement: ${name}`, text);
  ok(`statement asks nothing: ${name}`, !text.includes('?'), text);
};
let uc = A.usualChoice(['Chicken wrap', 'Chicken salad'], null);
ok('usualChoice: exact', uc === 'That could be Chicken wrap or Chicken salad. Say it again with its name, like my usual Chicken wrap.', uc);
statement('usualChoice', uc);
uc = A.usualChoice(['Iced coffee', 'Coffee with milk'], yesterday);
ok('usualChoice with a day: exact', uc === 'That could be Iced coffee or Coffee with milk. Say it again with its name, like my Iced coffee from yesterday again.', uc);
statement('usualChoice with a day', uc);
uc = A.usualChoice(['Coffee', 'coffee', 'Tea', 'Latte', 'Mocha'], null);
ok('usualChoice: distinct names, at most 3', uc === 'That could be Coffee, Tea or Latte. Say it again with its name, like my usual Coffee.', uc);
uc = A.usualChoice(['Okay oats', 'Right bowl'], null);
ok('usualChoice: awkward names made speakable', uc === 'That could be oats or bowl. Say it again with its name, like my usual oats.', uc);
statement('usualChoice awkward', uc);
ok('usualChoice: nothing speakable falls back to whichAgain', A.usualChoice(['Okay', 'Yes'], yesterday) === A.ACTION_TEXT.whichAgain);
let ef = A.editFoodChoice(['Brown rice', 'White rice'], 'Rice plate');
ok('editFoodChoice: exact', ef === 'That could be Brown rice or White rice in Rice plate. Say the food with the new amount, like Brown rice, 300 grams.', ef);
statement('editFoodChoice', ef);
ef = A.editFoodChoice(['No-bake cookies', 'Done right fries'], 'Okay');
ok('editFoodChoice: awkward names and title', ef === 'That could be cookies or fries in that meal. Say the food with the new amount, like cookies, 300 grams.', ef);
statement('editFoodChoice awkward', ef);
ok('editFoodChoice: nothing speakable falls back to gramsHow', A.editFoodChoice(['Okay'], 'Bowl') === A.ACTION_TEXT.gramsHow);
const asksOnce = (name, q) => {
  safe(`question: ${name}`, q);
  ok(`question asks once: ${name}`, (q.match(/\?/g) || []).length === 1 && q.endsWith('?'), q);
};
const meal = (category, title, hh, mm) => ({ category, title, timestamp: at(today, hh, mm) });
let wm = A.whichMeal([meal('lunch', 'Chicken rice bowl', 12, 30), meal('dinner', 'Curry night', 19, 0)]);
ok('whichMeal: slots when they differ', wm === 'Which meal: lunch or dinner?', wm);
asksOnce('whichMeal slots', wm);
wm = A.whichMeal([meal('lunch', 'Soup', 12, 0), meal('lunch', 'Sandwich', 12, 30), meal('snack', 'Apple', 15, 0), meal('dinner', 'Pasta', 19, 0)]);
ok('whichMeal: titles when slots repeat, at most 3', wm === 'Which meal: Soup, Sandwich or Apple?', wm);
asksOnce('whichMeal titles', wm);
wm = A.whichMeal([meal('lunch', 'Coffee', 9, 5), meal('lunch', 'Coffee', 14, 30)]);
ok('whichMeal: title and clock when titles repeat too', wm === 'Which meal: Coffee at 9:05 am or Coffee at 2:30 pm?', wm);
asksOnce('whichMeal clocks', wm);
wm = A.whichMeal([meal('snack', 'Okay bowl', 9, 0), meal('snack', 'Yes', 10, 0)]);
ok('whichMeal: awkward titles made speakable', wm === 'Which meal: bowl or that one?', wm);
asksOnce('whichMeal awkward', wm);
ok('whichMeal: asked as written', A.actionsModule.pendingQuestion({ ...confirm, question: wm }) === wm);
for (const [text, want] of [
  ['my usual breakfast', 'Usual breakfast'],
  ['the pasta night', 'Pasta night'],
  ['an apple bowl', 'Apple bowl'],
  ['  chicken bowl  ', 'Chicken bowl'],
  ['a', 'A'],
  ['', null],
  [null, null],
  ['x'.repeat(70), 'X' + 'x'.repeat(59)],
]) {
  const got = A.savedMealName(text);
  ok(`savedMealName ${JSON.stringify(text)}`, got === want, JSON.stringify(got));
}
for (const k of ['whichAgain', 'gramsHow', 'gramsTooMuch', 'editSupplement', 'saveCardWaiting', 'saveNothing', 'saveSupplement', 'saveName'])
  ok(`ACTION_TEXT.${k} is a statement`, typeof A.ACTION_TEXT[k] === 'string' && !A.ACTION_TEXT[k].includes('?'), A.ACTION_TEXT[k]);
ok('ACTION_TEXT.editWhich is a question', A.ACTION_TEXT.editWhich === 'Which meal should I change?');

// --- the module surface
for (const k of ['executeAction', 'confirmPending', 'cancelPending', 'fixPendingFood', 'openFullCard', 'summarisePending', 'pendingQuestion', 'prepareActions'])
  ok(`exports ${k}`, typeof A.actionsModule[k] === 'function');

console.log(`${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
