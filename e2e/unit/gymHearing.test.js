// Misheard gym commands (src/lib/gymHearing.ts, assistantLogic.ts otherReadings, the planner's gym context and the
// recogniser's gym words). The first case is a real one: on 2026-12-26 "log 30 pounds for 9 reps on the shoulder press
// machine" was heard as "lock 30 lb for 9 rubs on the shoulder pressure tree". Add other real mishearings here.
const { hearExercise, resolveExercise } = require('../../src/lib/gymHearing');
const { otherReadings } = require('../../src/lib/assistantLogic');
const { parseSpokenSet } = require('../../src/lib/voiceSet');
const { SEED_EXERCISES } = require('../../src/lib/exercises');
const { commandHints, foodHints, gymHints } = require('../../src/lib/recognition');
const A = require('../../src/lib/assistant');

let pass = 0;
let fail = 0;
const ok = (name, cond, got) => {
  if (cond) pass++;
  else {
    fail++;
    console.log('FAIL', name, got === undefined ? '' : JSON.stringify(got));
  }
};
const all = SEED_EXERCISES.map((e, i) => ({ id: i + 1, name: e.name }));
const id = (name) => {
  const e = all.find((x) => x.name === name);
  if (!e) throw new Error(`no exercise ${name}`);
  return e.id;
};
const set = (...names) => new Set(names.map(id));
const heard = (name, ...inPlay) => resolveExercise(name, all, inPlay);

// --- settled by the name alone
for (const [said, want] of [
  ['shoulder pressure machine', 'Shoulder Press Machine'],
  ['lap pull down', 'Lat Pulldown'],
  ['that pull down', 'Lat Pulldown'],
  ['like press', 'Leg Press'],
  ['pack deck', 'Pec Deck / Chest Fly Machine'],
  ['hack squad', 'Hack Squat Machine'],
  ['insulin bench press', 'Incline Barbell Bench Press'],
  ['leg extinction', 'Leg Extension'],
  ['face poll', 'Face Pull'],
  ['scull crusher', 'Skull Crusher'],
  ['hammer girl', 'Hammer Curl'],
  ['chess press machine', 'Chest Press Machine'],
  ['remaining deadlift', 'Romanian Deadlift'],
  ['dead left', 'Deadlift'],
  ['tea bar row', 'T-Bar Row'],
  ['glue kick back', 'Glute Kickback Machine'],
  ['wall set', 'Wall Sit'],
  // Heard correctly: unchanged by any of this.
  ['shoulder press machine', 'Shoulder Press Machine'],
  ['hip abduction', 'Hip Abduction Machine'],
  ['hip adduction', 'Hip Adduction Machine'],
]) ok(`"${said}" is ${want}`, heard(said).exercise?.name === want, heard(said).exercise?.name ?? heard(said).options.map((e) => e.name));

// --- several fit: asked about, unless what they are doing settles it
const options = (said) => heard(said).options.map((e) => e.name).sort().join(', ');
ok('the tree alone still asks', heard('shoulder pressure tree').exercise === null);
ok('…between the two shoulder presses', options('shoulder pressure tree') === 'Dumbbell Shoulder Press, Shoulder Press Machine', options('shoulder pressure tree'));
ok('leg girl: the two leg curls, never the leg press', options('leg girl') === 'Lying Leg Curl, Seated Leg Curl', options('leg girl'));
const none = new Set();
ok('leg breast: only Leg Press comes close, and doing it lately settles it', options('leg breast') === 'Leg Press' && heard('leg breast', none, none, none, none, set('Leg Press', 'Lat Pulldown')).exercise?.name === 'Leg Press');
ok('open on Log sets settles it', heard('shoulder pressure tree', set('Shoulder Press Machine')).exercise?.name === 'Shoulder Press Machine');
ok('the running workout settles it', heard('shoulder pressure tree', none, set('Shoulder Press Machine', 'Leg Press')).exercise?.name === 'Shoulder Press Machine');
ok('done lately settles it', heard('shoulder press', none, none, none, none, set('Dumbbell Shoulder Press', 'Lat Pulldown')).exercise?.name === 'Dumbbell Shoulder Press');
ok('the workout beats lately', heard('shoulder press', none, set('Shoulder Press Machine'), none, none, set('Dumbbell Shoulder Press')).exercise?.name === 'Shoulder Press Machine');
ok('both done lately: asked', heard('shoulder press', none, none, none, none, set('Dumbbell Shoulder Press', 'Shoulder Press Machine')).exercise === null);
ok('what they are doing never replaces a clear name', heard('lap pull down', set('Leg Press')).exercise?.name === 'Lat Pulldown');

// --- real exercises the app does not list, and words that are no exercise, are never turned into one
for (const said of ['good morning', 'landmine press', 'kettlebell swing', 'farmers carry', 'nordic curl', 'box jump', 'burpees', 'reverse lunge', 'step ups',
  'zottman curl', 'spider curl', 'sissy squat', 'zercher squat', 'belt squat', 'push press', 'neck curl', 'sled push', 'rest', 'tree', 'machine', 'water',
  'chicken breast', 'shopping'])
  ok(`"${said}" is not guessed`, heard(said).exercise === null, heard(said).exercise?.name);
// ...not even when the nearest listed one is an exercise they did lately, did today or have in today's routine: each
// option is put there on its own, the way it would look to someone who does that one and not the others.
const unlisted = ['landmine press', 'spider curl', 'sissy squat', 'belt squat', 'zercher squat', 'pendulum squat', 'v squat', 'push press', 'z press', 'pallof press',
  'floor press', 'board press', 'clean and press', 'neck curl', 'jefferson curl', 'zottman curl', 'nordic curl', 'seal row', 'meadows row', 'reverse lunge', 'sled push',
  'wall ball', 'cossack squat', 'thruster', 'kettlebell swing', 'farmers carry', 'box jump', 'power clean', 'battle ropes'];
for (const said of unlisted)
  for (const tier of [2, 3, 4])
    for (const near of heard(said).options) {
      const inPlay = [none, none, none, none, none];
      inPlay[tier] = new Set([near.id]);
      ok(`"${said}" is not logged as ${near.name} (tier ${tier})`, heard(said, ...inPlay).exercise === null);
    }
// Cardio machines are matched among themselves (gymActions.ts findCardio), so a real activity must not become one.
const machines = SEED_EXERCISES.filter((e) => e.muscleGroup === 'cardio');
const machine = (said) => hearExercise(said, machines, (e) => e.name).sure?.name ?? null;
for (const said of ['running', 'run', 'running machine', 'jogging', 'walk', 'hiking', 'jump rope', 'skipping', 'swimming', 'ski erg', 'spin class', 'arc trainer', 'boxing', 'soccer'])
  ok(`"${said}" is no machine by sound`, machine(said) === null, machine(said));
for (const [said, want] of [['trade mill', 'Treadmill'], ['a liptical', 'Elliptical'], ['stationary bite', 'Stationary Bike'], ['stair climate', 'Stair Climber'], ['a salt bike', 'Assault Bike'], ['roaring machine', 'Rowing Machine']])
  ok(`"${said}" is ${want}`, machine(said) === want, machine(said));
ok('running never goes to the rower as a set either', heard('running', none, none, none, none, set('Rowing Machine')).exercise === null);
// Known: a telling word in common and a rough sound is all there is to go on, so this one is taken (and read back).
ok('dead bug with only Dead Hang done lately', heard('dead bug', none, none, none, none, set('Dead Hang')).exercise?.name === 'Dead Hang');
// The misheard ones still settle that way.
for (const [said, want] of [
  ['shoulder pressure tree', 'Shoulder Press Machine'],
  ['leg girl', 'Seated Leg Curl'],
  ['calf raises', 'Seated Calf Raise'],
  ['bicep girl', 'Dumbbell Bicep Curl'],
  ['try sep push down', 'Rope Tricep Pushdown'],
  ['seeded row', 'Seated Row Machine'],
  ['hip trust', 'Barbell Hip Thrust'],
  ['bench', 'Dumbbell Bench Press'],
]) ok(`"${said}" with ${want} done lately`, heard(said, none, none, none, none, set(want)).exercise?.name === want, heard(said).options.map((e) => e.name));
ok('nothing alike: nothing to ask about', hearExercise('elephant', all, (e) => e.name).close.length === 0);

// --- the set itself, whatever "reps" turned into
for (const [said, lb, reps] of [
  ['lock 30 lb for 9 rubs on the', 30, 9],
  ['30 lb 9 rubs', 30, 9],
  ['9 rubs 30 lb', 30, 9],
  ['8 rubs 80', 80, 8],
  ['8 ribs at 80', 80, 8],
  ['£30 for 9 wraps', 30, 9],
  ['two twenty five for 5', 225, 5],
  // Real, 2026-12-26: "90 pounds for 8 reps" and "two twenty-five for 5".
  ['90 pounds for egg wraps', 90, 8],
  ['log 225 for $5 on the bench press', 225, 5],
  ['225 for £5', 225, 5],
  ['£30 for £9', 30, 9],
  ['90 pounds for ate reps', 90, 8],
]) {
  const r = parseSpokenSet(said, { unit: 'lb', kind: 'weight' });
  ok(`"${said}" = ${lb} lb × ${reps}`, r.ok && Math.round(r.set.weightKg / 0.45359237) === lb && r.set.reps === reps, r);
}

// Only a word that sounds the same as the count, right before "reps": anything else is still asked for.
for (const said of ['90 pounds for tan reps', '90 pounds for eggs', '90 pounds for reps']) {
  const r = parseSpokenSet(said, { unit: 'lb', kind: 'weight' });
  ok(`"${said}" has no count`, r.ok && r.set.reps === null, r);
}
// "Log 13 reps at 40 pounds on the leg curl", heard as "on the light girl" (real, 2026-12-26).
ok('light girl: the two leg curls', options('light girl') === 'Lying Leg Curl, Seated Leg Curl', options('light girl'));
ok('light girl: the one done lately', heard('the light girl', none, none, none, none, set('Lying Leg Curl')).exercise?.name === 'Lying Leg Curl');
ok('light girl: the one in the workout', heard('light girl', none, set('Seated Leg Curl', 'Leg Press'), none, none, set('Lying Leg Curl')).exercise?.name === 'Seated Leg Curl');

// --- the recogniser's other guesses: same numbers, no new yes, no, undo or delete
const real = 'lock 30 lb for 9 rubs on the shoulder pressure tree';
ok('another reading is passed on', otherReadings(real, ['log 30 lb for 9 reps on the shoulder press tree']).length === 1);
ok('never one with other numbers', otherReadings(real, ['log 13 lb for 9 reps on the shoulder press', 'log 30 lb for 5 reps on the shoulder press']).length === 0);
ok('egg wraps is the same count as 8 reps', otherReadings('90 pounds for egg wraps', ['90 pounds for 8 reps', '90 pounds for 10 reps']).join() === '90 pounds for 8 reps');
ok('lifting talk counts as its number', otherReadings('bench two twenty five for 5', ['bench two thirty five for 5']).length === 0);
ok('never a yes, no, undo or delete it did not have', otherReadings('the late my set', ['delete my set', 'undo my set', 'yes my set', "don't my set"]).length === 0);
ok('nor one that loses a no', otherReadings('no butter', ['toe butter']).length === 0);
ok('not the same words again, and at most 3', otherReadings('a b', ['A B.', 'a c', 'a d', 'a e', 'a f']).join('|') === 'a c|a d|a e');

// --- what the planner sees
const part = A.plannerParts({ utterance: real, history: [], pending: null, alsoHeard: ['log 30 lb for 9 reps on the shoulder press tree', 'yes 30 lb for 9 reps'] }, 'x');
ok('other readings go before the words, which stay last and alone', part.length === 5 && part[4].text === real && part[3].text.startsWith('OTHER READINGS'), part.map((p) => p.text.slice(0, 40)));
ok('the filtered one is not there', !part[3].text.includes('yes 30'));
ok('none: the usual four parts', A.plannerParts({ utterance: real, history: [], pending: null }, 'x').length === 4);
const exercises = [
  { id: 1, name: 'Shoulder Press Machine', muscleGroup: 'shoulders', equipment: 'machine', kind: 'weight', isCustom: false },
  { id: 2, name: 'Leg Press', muscleGroup: 'legs', equipment: 'machine', kind: 'weight', isCustom: false },
  { id: 3, name: 'Lat Pulldown', muscleGroup: 'back', equipment: 'machine', kind: 'weight', isCustom: false },
];
const base = { now: new Date(2026, 11, 26, 14, 59), profile: { age: 17, sex: 'male', goal: 'lean_bulk' }, unit: 'lb', viewedDay: '2026-12-26', exercises };
const context = A.formatVoiceContext({ ...base, session: { id: 1, day: '2026-12-26', startTs: base.now.getTime() - 60000, endTs: null, name: 'Push', planned: [{ exerciseId: 1 }, { exerciseId: 99 }] }, doneToday: [2], doneLately: [2, 3, 1] });
ok('the workout plan', context.text.includes('Workout running: Push, 1 min so far. Planned: Shoulder Press Machine (ex-1).'), context.text);
ok('done today', context.text.includes('Exercises done today, in order: Leg Press (ex-2).'), context.text);
ok('done lately, without today again', context.text.includes('Exercises done lately, newest first: Lat Pulldown (ex-3); Shoulder Press Machine (ex-1).'), context.text);
const quiet = A.formatVoiceContext({ ...base, session: null }).text;
ok('nothing done: no lines', !/Planned:|Exercises done/.test(quiet));
for (const rule of ['Numbers stay as heard', 'A misheard word is never a yes, a no, a delete or an undo', 'Return the target_id of the one meant', 'For delete_set, give target_id only when', 'Without a weight ("I had egg wraps") it is food'])
  ok(`prompt rule: ${rule}`, A.PLANNER_SYSTEM.includes(rule));

// --- what the recogniser is told to expect: public words only, no repeats
for (const word of ['log', 'reps', 'pounds', 'Shoulder Press Machine', 'Lat Pulldown', 'Pec Deck', 'Chest Fly Machine', "Captain's Chair Knee Raise"]) ok(`gym hint ${word}`, gymHints.includes(word));
ok('no repeats', new Set(gymHints).size === gymHints.length && new Set(commandHints).size === commandHints.length);
ok('the gym list has no food', !foodHints.some((w) => gymHints.includes(w)));

console.log(`${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
