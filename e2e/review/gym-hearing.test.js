// Misheard gym commands end to end (2026-12-26): the REAL gymActions over the in-memory gym harness (joins-gym.js) and
// the REAL controller. The set goes to the exercise that was meant and is read back by its proper name; what they are
// doing settles a tie; a delete is never matched by sound; the recogniser's other guesses reach the planner; the mic is
// told to expect gym words on the Gym screens only.
// Run from macrosnap/: FAKE_OS=web node e2e/unit.js e2e/review/gym-hearing.test.js      (FAKE_OS=android too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { H, G, db, store, gymEnv, dayKey } = require('./joins-gym.js');
const { V, W, L, ok, tick, waitFor, done } = H;
const { SEED_EXERCISES } = require('../../src/lib/exercises.ts');

const today = dayKey();
store.exercises = SEED_EXERCISES.map((e, i) => ({ id: i + 1, kind: 'weight', isCustom: false, ...e }));
const ex = (name) => store.exercises.find((e) => e.name === name);
const act = (type, over = {}) => ({ type, targetId: null, screen: null, text: null, name: null, meal: null, day: null, fromDay: null, amount: null, amount2: null, unit: null, time: null, on: null, option: null, days: null, ...over });
const run = (a) => G.executeGymAction(a, gymEnv({ createdThisTurn: new Set(), unit: 'lb' }));
const safe = (n, t) => ok(`echo-safe ${n}`, !!t && !L.hasLocalIntentPhrase(t) && !L.hasLocalIntentPhrase(L.forSpeech(t)), t);
const REAL = 'lock 30 lb for 9 rubs on the shoulder pressure tree';

(async () => {
  // Nothing to go on: asked, with nothing logged.
  let r = await run(act('log_set', { name: 'shoulder pressure tree', text: REAL }));
  ok('no context: asks which', !r.ok && /^Which one: /.test(r.say) && r.say.includes('Shoulder Press Machine') && store.sets.length === 0, r.say);
  safe('which one', r.say);

  // They have done one of the two lately: logged there, by its proper name.
  db.getRecentExerciseIds = async () => [ex('Shoulder Press Machine').id, ex('Leg Press').id];
  r = await run(act('log_set', { name: 'shoulder pressure tree', text: REAL }));
  ok('logged on the machine they use', r.ok && r.say.startsWith('Logged Shoulder Press Machine, 30 pounds for 9'), r.say);
  ok('one set, 30 lb for 9', store.sets.length === 1 && store.sets[0].reps === 9 && Math.abs(store.sets[0].weightKg - 13.608) < 0.01, store.sets);
  safe('read-back', r.say);
  await r.chip.undo();
  ok('Undo takes it off', store.sets.length === 0);

  r = await run(act('log_set', { name: 'lap pull down', text: '50 lb for 15 rubs' }));
  ok('lap pull down', r.ok && r.say.startsWith('Logged Lat Pulldown, 50 pounds for 15'), r.say);
  r = await run(act('repeat_set', { name: 'lab pull down' }));
  ok('same again, misheard', r.ok && store.sets.length === 2 && store.sets[1].reps === 15, r.say);

  // Not in the app: said, never logged on something else.
  r = await run(act('log_set', { name: 'kettlebell swing', text: '30 lb for 9' }));
  ok('unknown exercise', !r.ok && store.sets.length === 2 && r.say.includes("couldn't find"), r.say);
  safe('unknown', r.say);
  // Even when the nearest one is what they did lately.
  db.getRecentExerciseIds = async () => [ex('Shoulder Press Machine').id, ex('Smith Machine Squat').id, ex('Incline Dumbbell Press').id];
  r = await run(act('log_set', { name: 'landmine press', text: '30 lb for 9' }));
  ok('landmine press is not Incline Dumbbell Press', !r.ok && store.sets.length === 2, r.say);
  r = await run(act('log_cardio', { name: 'running', text: '20 minutes running' }));
  ok('running is not the rower', !r.ok && store.cardio.length === 0, r.say);
  r = await run(act('log_set', { name: 'sissy squat', text: '30 lb for 9' }));
  ok('one rough likeness: named, not logged', !r.ok && store.sets.length === 2 && r.say === "I couldn't find sissy squat. The closest is Smith Machine Squat.", r.say);
  safe('closest', r.say);

  // A delete is not matched by sound, even with the exercise trained today.
  r = await run(act('delete_set', { name: 'lap pull down' }));
  ok('delete: no guess', !r.pending && store.sets.length === 2, r);
  r = await run(act('delete_set', { name: 'lat pulldown' }));
  ok('delete: the real name asks first', !!r.pending && store.sets.length === 2, r.say);

  // The person's own say-list, as heard on 2026-12-26.
  db.getRecentExerciseIds = async () => [ex('Lying Leg Curl').id, ex('Leg Press').id];
  const before = store.sets.length;
  r = await run(act('log_set', { name: 'light girl', text: 'log 13 reps at 40 pounds on the light girl' }));
  ok('light girl: 40 lb x 13 on Lying Leg Curl', r.ok && r.say.startsWith('Logged Lying Leg Curl, 40 pounds for 13'), r.say);
  r = await run(act('log_set', { name: 'leg press', text: '90 pounds for egg wraps' }));
  ok('egg wraps: 90 lb x 8', r.ok && r.say.startsWith('Logged Leg Press, 90 pounds for 8'), r.say);
  r = await run(act('log_set', { name: 'leg press', text: 'log 225 for $5' }));
  ok('$5 is 5 reps', r.ok && r.say.startsWith('Logged Leg Press, 225 pounds for 5'), r.say);
  store.sets = store.sets.slice(0, before);

  // What was done lately never settles a delete ("bench": which one?).
  db.getRecentExerciseIds = async () => [ex('Barbell Bench Press').id];
  r = await run(act('delete_set', { name: 'bench' }));
  ok('delete: done lately does not choose', !r.pending && /^Which one: /.test(r.say), r.say);

  // The controller: gym words expected on the Gym tab only; the other guesses go to the planner.
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length === 1);
  ok('Today: the everyday words', W.sessions[0].opts.vocabulary === undefined, W.sessions[0].opts);
  V.closeVoice();
  await tick(5);
  V.setVoiceRoute('/workouts');
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length === 2);
  const s = W.sessions[1];
  ok('Gym tab: gym words', s.opts.vocabulary === 'gym' && s.opts.owner === 'assistant', s.opts);
  W.plans.push({ say: 'Logging your Shoulder Press Machine set.', actions: [], notes: [] });
  s.cb.onSample({ raw: REAL, chosen: REAL, alternatives: ['log 30 lb for 9 reps on the shoulder press tree'] });
  s.cb.onEnd(REAL, 'done');
  await waitFor(() => W.planCalls.length === 1);
  ok('planner got the words and the other guess', W.planCalls[0].input.utterance === REAL && W.planCalls[0].input.alsoHeard?.length === 1, W.planCalls[0].input.alsoHeard);
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
