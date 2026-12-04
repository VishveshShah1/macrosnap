// Loads src/lib/gymActions.ts with its internals exposed (DB-backed modules stubbed; pure ones real) and checks
// the speech helpers, the set-word stripping and that every fixed sentence passes !hasLocalIntentPhrase.
const ts = require(require('path').resolve(__dirname, '../../node_modules/typescript'));
const fs = require('fs');
const path = require('path');
const SRC = require('path').resolve(__dirname, '../../src');
const realReq = (rel) => require(path.join(SRC, 'lib', rel));
const Module = require('module');
const origResolve = Module._resolveFilename;
const STUB = path.join(__dirname, 'stub.js');
fs.writeFileSync(STUB, "const h={get:(t,k)=>k==='__esModule'?true:k==='default'?p:k==='Platform'?{OS:'web',select:(o)=>o.web??o.default}:p,apply:()=>p,construct:()=>p};const p=new Proxy(function(){},h);module.exports=p;");
Module._resolveFilename = function (request, parent, ...rest) {
  if (request.startsWith('@/')) request = path.join(SRC, request.slice(2));
  if (/^(react-native|expo|@expo\/|expo-|@react-native|react-native-)/.test(request)) return STUB;
  if ((request.startsWith('.') || path.isAbsolute(request)) && parent) {
    const base = path.isAbsolute(request) ? request : path.join(path.dirname(parent.filename), request);
    for (const ext of ['', '.ts', '.tsx', '/index.ts']) if (fs.existsSync(base + ext) && fs.statSync(base + ext).isFile()) return base + ext;
  }
  return origResolve.call(this, request, parent, ...rest);
};
for (const ext of ['.ts', '.tsx']) {
  require.extensions[ext] = (m, filename) => {
    let src = fs.readFileSync(filename, 'utf8');
    if (filename.endsWith('gymActions.ts')) src += '\nexport const __test = { setProblem, sayableSet, durationWords, setWordsOnly, oneOf, allOf, enteredOf, idOf, asSetType, setTypeWords, deleteSetQuestion, discardQuestion, cardioReadBack, cardioDetail, cardioReason, GYM_TEXT };\n';
    const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } });
    m._compile(out.outputText, filename);
  };
}
const G = realReq('gymActions.ts');
const L = realReq('assistantLogic.ts');
const { parseSpokenSet } = realReq('voiceSet.ts');
const T = G.__test;
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) pass++; else { fail++; console.log('FAIL', name, extra ?? ''); } };
const set = (o) => ({ id: 1, exerciseId: 1, day: '2026-11-27', timestamp: 0, setIndex: 1, weightKg: 0, reps: 0, durationS: null, addedKg: null, bodyweightKg: null, setType: 'normal', rpe: null, superset: null, ...o });

// Speech wording
const eq = (name, got, want) => ok(name, got === want, `got ${JSON.stringify(got)} want ${JSON.stringify(want)}`);
eq('weight', T.sayableSet(set({ weightKg: 80, reps: 6 }), 'weight', 'kg'), '80 kilos for 6');
eq('weight lb', T.sayableSet(set({ weightKg: 102.058, reps: 5 }), 'weight', 'lb'), '225 pounds for 5');
eq('bw plus', T.sayableSet(set({ weightKg: 90, reps: 8, addedKg: 10, bodyweightKg: 80 }), 'bodyweight', 'kg'), 'bodyweight plus 10 kilos for 8');
eq('bw only', T.sayableSet(set({ weightKg: 80, reps: 12, addedKg: 0, bodyweightKg: 80 }), 'bodyweight', 'kg'), 'bodyweight for 12');
eq('assist', T.sayableSet(set({ weightKg: 55, reps: 10, addedKg: 25, bodyweightKg: 80 }), 'assisted', 'kg'), '25 kilos of assist for 10');
eq('no assist', T.sayableSet(set({ weightKg: 80, reps: 10, addedKg: 0, bodyweightKg: 80 }), 'assisted', 'kg'), '10 reps without assist');
eq('hold', T.sayableSet(set({ durationS: 90 }), 'timed', 'kg'), '1 minute 30 seconds');
eq('hold added', T.sayableSet(set({ durationS: 45, weightKg: 10 }), 'timed', 'kg'), '45 seconds with 10 kilos added');
eq('reps only', T.sayableSet(set({ weightKg: 0, reps: 15 }), 'weight', 'kg'), '15 reps');
eq('dur 120', T.durationWords(120), '2 minutes');
eq('dur 61', T.durationWords(61), '1 minute 1 second');
eq('oneOf3', T.oneOf(['A', 'B', 'C']), 'A, B or C');
eq('allOf2', T.allOf(['A', 'B']), 'A and B');
eq('entered bw', T.enteredOf(set({ weightKg: 90, addedKg: 10, bodyweightKg: 80 }), 'bodyweight'), 10);
eq('entered weight', T.enteredOf(set({ weightKg: 60 }), 'weight'), 60);
eq('idOf', T.idOf('ex-17', 'ex-'), 17);
eq('idOf bad', T.idOf('saved-17', 'ex-'), null);
eq('idOf junk', T.idOf('ex-1.5', 'ex-'), null);
eq('setType', T.asSetType('warmup'), 'warmup');
eq('setType bad', T.asSetType('heavy'), null);

// Set words: the exercise name is cut out so its numbers can't become the weight.
const strip = (text, names) => T.setWordsOnly(text, names);
eq('strip one-arm', strip('one arm dumbbell row 30 for 10', [null, 'One-Arm Dumbbell Row']), '30 for 10');
eq('strip spoken name', strip('one arm row 30 for 10', ['one arm row', 'One-Arm Dumbbell Row']), '30 for 10');
eq('strip keeps decimals', strip('bench 22.5 kg x 12', ['bench', 'Barbell Bench Press']), '22.5 kg x 12');
eq('strip keeps 1:35', strip('1:35 for 10', ['bench', 'Barbell Bench Press']), '1:35 for 10');
eq('strip absent', strip('80 kilos for 8', ['squat', 'Barbell Back Squat']), '80 kilos for 8');
const p1 = parseSpokenSet(strip('one arm dumbbell row 30 for 10', ['one arm dumbbell row', 'One-Arm Dumbbell Row']), { unit: 'kg', kind: 'weight' });
ok('parse after strip', p1.ok && p1.set.weightKg === 30 && p1.set.reps === 10, JSON.stringify(p1));

// Every fixed sentence the gym actions can say must not be heard as yes/no/undo/stop by its own echo.
const src = fs.readFileSync(path.join(SRC, 'lib', 'gymActions.ts'), 'utf8');
const literals = [...src.matchAll(/(?:fail|error|say)\(?:?\s*(['"`])((?:\\.|(?!\1).)*)\1/g)].map((m) => m[2]);
const sample = (s) => s.replace(/\$\{[^}]*\}/g, 'Bench');
const extra = [
  'Logged Barbell Bench Press, 80 kilos for 6, a new best.', 'Logged 60 kilos for 10 as a warm-up.', 'Logged 80 kilos for 8 to failure.',
  'Push started. First up: Barbell Bench Press.', 'Push finished: 52 minutes, 18 sets, 2 new bests.', 'Workout finished after 3 minutes, without any sets logged.',
  'Resting for 2 minutes. That is the shortest the timer goes.', 'Resting for 5 minutes. That is the longest the timer goes.',
  '1 minute 12 seconds left before your next set of Lat Pulldown.', 'Default rest set to 1 minute 30 seconds.',
  'Next: Barbell Bench Press, set 2 of 3, 10 reps.', 'Bench is the last one with sets left: set 3 of 3, 10 reps.',
  'Every planned set is in. Say finish my workout when you want the summary.', 'Rest stopped.',
  "I couldn't find a routine called legs. You have Push, Pull and Upper.", 'Which routine: Upper A or Upper B?', 'Which one: Barbell Bench Press, Dumbbell Bench Press or Incline Barbell Bench Press?',
  ...['weight', 'bodyweight', 'assisted', 'timed'].flatMap((k) => ['kg', 'lb'].map((u) => `Tell me the set, like ${realReq('voiceSet.ts').voiceExample(k, u)}.`)),
  'Didn’t catch a set in that. Try 80 kilos for 8.',
];
for (const said of ['80 for 200', '5000 seconds', 'what a great day', '600 kilos for 5']) for (const kind of ['weight', 'timed']) {
  const r = parseSpokenSet(said, { unit: 'kg', kind });
  if (!r.ok) extra.push(T.setProblem(`${r.message} Try 80 kilos for 8.`, kind, 'kg'));
}
// Batch 1 (docs/voice/BATCH1.md 4.4 and 4.8): the delete and discard questions and GYM_TEXT, exact and echo-safe raw and
// after forSpeech, with normal and awkward names. The literal scan below misses question:, title: and detail:, so the
// pure builders cover them. A name made only of intent words falls back to the builder's own wording.
const { dayKey, addDays } = realReq('day.ts');
const today = dayKey();
const yesterday = addDays(today, -1);
const far = addDays(today, -20);
const spoken = [];
const exact = (name, got, want) => {
  eq(name, got, want);
  spoken.push(got);
};
eq('type normal', T.setTypeWords('normal'), '');
eq('type warmup', T.setTypeWords('warmup'), ' as a warm-up');
eq('type drop', T.setTypeWords('drop'), ' as a drop set');
eq('type failure', T.setTypeWords('failure'), ' to failure');

const dq = (pos, name, o, kind, day, unit = 'kg') => T.deleteSetQuestion(pos, name, set(o), kind, unit, day);
exact('delete q', dq(3, 'Barbell Bench Press', { weightKg: 80, reps: 8 }, 'weight', today), 'Delete set 3 of Barbell Bench Press, 80 kilos for 8, from today?');
exact('delete q warm-up yesterday', dq(1, 'Barbell Back Squat', { weightKg: 60, reps: 10, setType: 'warmup' }, 'weight', yesterday), 'Delete set 1 of Barbell Back Squat, 60 kilos for 10 as a warm-up, from yesterday?');
exact('delete q drop set', dq(5, 'Lat Pulldown', { weightKg: 40, reps: 12, setType: 'drop' }, 'weight', today), 'Delete set 5 of Lat Pulldown, 40 kilos for 12 as a drop set, from today?');
exact('delete q bodyweight to failure', dq(4, 'Pull-Up', { weightKg: 80, reps: 6, addedKg: 0, bodyweightKg: 80, setType: 'failure' }, 'bodyweight', today), 'Delete set 4 of Pull-Up, bodyweight for 6 to failure, from today?');
exact('delete q hold, a far day', dq(2, 'Plank', { durationS: 90 }, 'timed', far), `Delete set 2 of Plank, 1 minute 30 seconds, from ${L.dayWord(far)}?`);
exact('delete q pounds', dq(2, 'Barbell Bench Press', { weightKg: 102.058, reps: 5 }, 'weight', today, 'lb'), 'Delete set 2 of Barbell Bench Press, 225 pounds for 5, from today?');
exact('delete q "Done Curls"', dq(2, 'Done Curls', { weightKg: 20, reps: 12 }, 'weight', today), 'Delete set 2 of Curls, 20 kilos for 12, from today?');
exact('delete q "Right Arm Row"', dq(1, 'Right Arm Row', { weightKg: 30, reps: 10 }, 'weight', yesterday), 'Delete set 1 of Arm Row, 30 kilos for 10, from yesterday?');
exact('delete q "It"', dq(1, 'It', { weightKg: 30, reps: 10 }, 'weight', today), 'Delete set 1 of It, 30 kilos for 10, from today?');
exact('delete q "Done" (fallback)', dq(1, 'Done', { weightKg: 30, reps: 10 }, 'weight', today), 'Delete set 1 of that exercise, 30 kilos for 10, from today?');

const tail = ' The sets you logged stay in your log.';
exact('discard q just started', T.discardQuestion('Push', 0), `Discard the Push workout you just started?${tail}`);
exact('discard q no name', T.discardQuestion(null, 25), `Discard this workout you started 25 minutes ago?${tail}`);
exact('discard q 1 minute', T.discardQuestion('Upper A', 1), `Discard the Upper A workout you started 1 minute ago?${tail}`);
exact('discard q long', T.discardQuestion('Legs', 95), `Discard the Legs workout you started 95 minutes ago?${tail}`);
exact('discard q "Done Day"', T.discardQuestion('Done Day', 5), `Discard the Day workout you started 5 minutes ago?${tail}`);
exact('discard q routine "It"', T.discardQuestion('It', 40), `Discard the It workout you started 40 minutes ago?${tail}`);
exact('discard q "Right Arm Day"', T.discardQuestion('Right Arm Day', 0), `Discard the Arm Day workout you just started?${tail}`);
exact('discard q "Done" (fallback)', T.discardQuestion('Done', 40), `Discard the running workout you started 40 minutes ago?${tail}`);

const GT = T.GYM_TEXT;
exact('setGone', GT.setGone, 'That set was already deleted.');
exact('setChanged', GT.setChanged, 'That set changed since I asked, so I left it.');
exact('workoutGone', GT.workoutGone, 'That workout was already discarded.');
exact('workoutEnded', GT.workoutEnded, 'That workout already ended.');
exact('noSetsOn today', GT.noSetsOn(today), "There aren't any sets logged today.");
exact('noSetsOn yesterday', GT.noSetsOn(yesterday), "There aren't any sets logged yesterday.");
exact('noSetsOn far', GT.noSetsOn(far), `There aren't any sets logged on ${L.dayWord(far)}.`);
exact('noSetOf today', GT.noSetOf('Barbell Bench Press', today), "There isn't a set of Barbell Bench Press logged today.");
exact('noSetOf "Done Curls" yesterday', GT.noSetOf('Done Curls', yesterday), "There isn't a set of Curls logged yesterday.");
exact('noSetOf "Right Arm Row" far', GT.noSetOf('Right Arm Row', far), `There isn't a set of Arm Row logged on ${L.dayWord(far)}.`);
exact('noSetOf "Okay" (fallback)', GT.noSetOf('Okay', today), "There isn't a set of that exercise logged today.");
// The run() read-backs and refusals as the executor fills them (gymActions builds them inline).
spoken.push(
  'Deleted set 2 of Barbell Bench Press.', 'Deleted set 1 of Curls.', 'Deleted set 1 of that exercise.',
  'Discarded the Push workout. The sets you logged stay in your log.', 'Discarded this workout. The sets you logged stay in your log.',
  'Discarded the It workout. The sets you logged stay in your log.', 'Discarded the running workout. The sets you logged stay in your log.',
  'There are 3 sets of Barbell Bench Press today. Which set number was it?', 'There is 1 set of Curls yesterday. Which set number was it?',
  `There are 2 sets of Arm Row ${L.onDay(far)}. Which set number was it?`,
  'Treadmill logs cardio sessions, not sets. You can remove a session on its screen.',
  'That machine logs cardio sessions, not sets. You can remove a session on its screen.',
  "There isn't a workout running.", "Finish or discard the one that's running first.",
);
// Batch 1 (4.9): log_cardio's read-back, chip detail, the cardio refusals and GYM_TEXT, exact and echo-safe raw and after
// forSpeech. The sessions come from the real parser, so the builders are checked on what the executor actually gets.
const { voiceExample } = realReq('voiceSet.ts');
const cardio = (text) => {
  const p = L.parseSpokenCardio(text);
  if (!p.ok) throw new Error(`setup: ${text} -> ${p.reason}`);
  return p;
};
const RB = (name, text, day = today) => T.cardioReadBack(name, cardio(text), day);
const CD = (text, day = today) => T.cardioDetail(cardio(text), day);
exact('cardio readback', RB('Treadmill', '30 minutes, 5 k, 320 calories'), 'Logged Treadmill: 30 minutes, 5 kilometres, 320 calories.');
exact('cardio readback minutes only', RB('Treadmill', '30 minutes'), 'Logged Treadmill: 30 minutes.');
exact('cardio readback miles', RB('Treadmill', '3 miles in 30 minutes'), 'Logged Treadmill: 30 minutes, 3 miles (4.83 kilometres).');
exact('cardio readback 1 mile', RB('Treadmill', '1 mile, 12 minutes'), 'Logged Treadmill: 12 minutes, 1 mile (1.61 kilometres).');
exact('cardio readback 1 k', RB('Treadmill', '1 k in 6 minutes'), 'Logged Treadmill: 6 minutes, 1 kilometre.');
exact('cardio readback metres', RB('Rowing Machine', '2000 metres in 8 minutes'), 'Logged Rowing Machine: 8 minutes, 2 kilometres.');
exact('cardio readback stairs', RB('Stair Climber', '25 minutes, 60 floors, 600 feet'), 'Logged Stair Climber: 25 minutes, 60 floors, 600 feet.');
exact('cardio readback level', RB('Elliptical', '20 minutes at level 8, 180 calories'), 'Logged Elliptical: 20 minutes, level 8, 180 calories.');
exact('cardio readback every field', RB('Stair Climber', '40 minutes, 3 k, 20 floors, 200 feet, level 6, 300 calories'), 'Logged Stair Climber: 40 minutes, 3 kilometres, 20 floors, 200 feet, level 6, 300 calories.');
exact('cardio readback an hour and a half', RB('Rowing Machine', 'an hour and a half'), 'Logged Rowing Machine: 90 minutes.');
exact('cardio readback a minute thirty', RB('Rowing Machine', 'a minute thirty'), 'Logged Rowing Machine: 1 minute 30 seconds.');
exact('cardio readback 1 floor, 1 foot, 1 calorie', RB('Stair Climber', '2 minutes, 1 floor, 1 foot, 1 calorie'), 'Logged Stair Climber: 2 minutes, 1 floor, 1 foot, 1 calorie.');
exact('cardio readback yesterday', RB('Treadmill', '30 minutes, 5 k', yesterday), 'Logged Treadmill: 30 minutes, 5 kilometres yesterday.');
exact('cardio readback far day', RB('Assault Bike', '15 minutes, 120 calories', far), `Logged Assault Bike: 15 minutes, 120 calories ${L.onDay(far)}.`);
exact('cardio readback "Done Machine"', RB('Done Machine', '30 minutes'), 'Logged Machine: 30 minutes.');
exact('cardio readback "Right Arm Ergometer"', RB('Right Arm Ergometer', '10 minutes, 50 calories'), 'Logged Arm Ergometer: 10 minutes, 50 calories.');
exact('cardio readback "It"', RB('It', '30 minutes'), 'Logged It: 30 minutes.');
exact('cardio readback "Okay" (fallback)', RB('Okay', '30 minutes'), 'Logged your cardio: 30 minutes.');
// The detail is shown on the chip (not said), but it is checked the same way.
exact('cardio detail', CD('30 minutes, 5 k, 320 calories'), '30 min · 5 km · 6.0 min/km · 320 kcal');
exact('cardio detail minutes only', CD('30 minutes'), '30 min');
exact('cardio detail miles', CD('3 miles in 30 minutes'), '30 min · 4.83 km · 6.2 min/km');
exact('cardio detail stairs', CD('25 minutes, 60 floors, 600 feet'), '25 min · 60 fl · 600 ft');
exact('cardio detail level', CD('20 minutes at level 8.5'), '20 min · lvl 8.5');
exact('cardio detail a minute thirty', CD('a minute thirty'), '1.5 min');
exact('cardio detail yesterday', CD('30 minutes, 5 k', yesterday), '30 min · 5 km · 6.0 min/km · yesterday');
exact('cardio detail far day', CD('30 minutes', far), `30 min · ${L.dayWord(far)}`);
exact('cardioReason', T.cardioReason({ name: 'Treadmill' }), 'Treadmill is cardio: tell me the minutes, like 30 minutes, 5 k.');
exact('cardioReason "Done Machine"', T.cardioReason({ name: 'Done Machine' }), 'Machine is cardio: tell me the minutes, like 30 minutes, 5 k.');
exact('cardioReason "Right Arm Ergometer"', T.cardioReason({ name: 'Right Arm Ergometer' }), 'Arm Ergometer is cardio: tell me the minutes, like 30 minutes, 5 k.');
exact('cardioReason "Okay" (fallback)', T.cardioReason({ name: 'Okay' }), 'That machine is cardio: tell me the minutes, like 30 minutes, 5 k.');
exact('whichMachine', GT.whichMachine, 'Say the machine with the session, like 30 minutes on the treadmill, 5 k.');
exact('cardioMinutes', GT.cardioMinutes, 'Say the whole session with the minutes, like 30 minutes, 5 k.');
exact('cardioTwice', GT.cardioTwice, 'Say the session once, like 30 minutes, 5 k, 320 calories.');
exact('cardioRange', GT.cardioRange, 'That session sounded off. Say it again, like 30 minutes, 5 k.');
exact('cardioFuture', GT.cardioFuture, 'I can only log cardio for today or earlier.');
ok('cardioMinutes is the planner note word for word', GT.cardioMinutes === L.PLAN_NOTES.cardio, L.PLAN_NOTES.cardio);
for (const kind of ['weight', 'bodyweight', 'assisted', 'timed']) {
  for (const unit of ['kg', 'lb']) {
    exact(`notCardio ${kind} ${unit}`, GT.notCardio({ name: 'Barbell Bench Press', kind }, unit), `Barbell Bench Press isn't a cardio machine, so it takes sets, like ${voiceExample(kind, unit)}.`);
  }
}
exact('notCardio "Done Curls"', GT.notCardio({ name: 'Done Curls', kind: 'weight' }, 'kg'), `Curls isn't a cardio machine, so it takes sets, like ${voiceExample('weight', 'kg')}.`);
exact('notCardio "Right Arm Row"', GT.notCardio({ name: 'Right Arm Row', kind: 'weight' }, 'lb'), `Arm Row isn't a cardio machine, so it takes sets, like ${voiceExample('weight', 'lb')}.`);
exact('notCardio "Right" (fallback)', GT.notCardio({ name: 'Right', kind: 'timed' }, 'kg'), `That exercise isn't a cardio machine, so it takes sets, like ${voiceExample('timed', 'kg')}.`);
// The inline refusals and the chip title as logCardioAction / logCardioFor fill them (the title is said in "Undone: …").
spoken.push(
  'That could be Stationary Bike or Assault Bike. Say the session again with the machine, like 30 minutes on the Stationary Bike.',
  'That could be Treadmill, Stationary Bike or Elliptical. Say the session again with the machine, like 30 minutes on the Treadmill.',
  'That could be Machine or Arm Ergometer. Say the session again with the machine, like 30 minutes on the Machine.',
  "I couldn't find a cardio machine called hover board.", "I couldn't find a cardio machine called that.",
  "I couldn't find that exercise.", 'Which day was that?',
  'Logged Treadmill, 30 min', 'Logged Stair Climber, 25 min', 'Logged Rowing Machine, 1.5 min',
  'Undone: Logged Treadmill, 30 min.',
);
for (const s of spoken) ok(`echo-safe raw and spoken: ${s}`, !L.hasLocalIntentPhrase(s) && !L.hasLocalIntentPhrase(L.forSpeech(s)));

eq('reworded', T.setProblem("200 reps doesn't sound right. Say it again? Try 80 kilos for 8.", 'weight', 'kg'), 'That set sounded off. Say it again, like “80 kilos for 8”.');
eq('kept', T.setProblem('How many reps?', 'weight', 'kg'), 'How many reps?');
for (const s of [...literals.map(sample), ...extra]) ok(`echo-safe: ${s}`, !L.hasLocalIntentPhrase(s));
console.log(`${literals.length} literals scanned; ${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
