// Integration check for litre-singular: the water read-backs say "1 litre" (assistantActions litresText), and the
// speech filter must agree when a reply has "1 L" (the planner reads "Water goal: 2.60 L a day, 1.00 L left." in
// CONTEXT and may say "1 L"): exactly one is "1 litre", anything else "litres", and the whole number is read, so
// "11 L" and "0.1 L" stay plural.
// Run from macrosnap/:  node e2e/unit.js e2e/review/litre-singular.test.js
const path = require('path');
const L = require(path.join(__dirname, '..', '..', 'src', 'lib', 'assistantLogic.ts'));

let pass = 0, fail = 0;
const eq = (name, got, want) => { if (got === want) pass++; else { fail++; console.log(`FAIL ${name} — got "${got}", want "${want}"`); } };

eq('one litre', L.forSpeech('You have 1 L left.'), 'You have 1 litre left.');
eq('one litre run together', L.forSpeech('A 1L bottle.'), 'A 1 litre bottle.');
eq('decimals stay plural', L.forSpeech('1.25 L today, 1.00 L left.'), '1.25 litres today, 1.00 litres left.');
eq('eleven is not one', L.forSpeech('11 L this week.'), '11 litres this week.');
eq('a tenth is not one', L.forSpeech('Add 0.1 L.'), 'Add 0.1 litres.');
eq('half a litre', L.forSpeech('0.5L of water'), '0.5 litres of water');
eq('a word already spelled out is left alone', L.forSpeech('That is 1 litre today.'), 'That is 1 litre today.');
eq('millilitres untouched', L.forSpeech('Added 500 ml.'), 'Added 500 millilitres.');
eq('a capital L in a word untouched', L.forSpeech('Log 2 Large coffees.'), 'Log 2 Large coffees.');

console.log(`${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
