// Batch 1 cardio check (docs/voice/BATCH1.md 4.9 and 10.7): log_cardio end to end, the REAL gymActions under the REAL
// controller (joins-gym.js: the voiceMode harness, in-memory db, workout and rest fakes).
//  1. log_cardio treadmill "30 minutes, 5 k, 320 calories" -> addCardioEntry with 30 / 5 / 320 (calories 0 when not
//     said, never estimated), the exact read-back, the chip (title, detail, open link, Undo), no question; "undo"
//     removes the session; the same Undo again resolves false.
//  2. miles read back with kilometres; the stair climber's floors and feet (by alias); the aliases; a past day; no
//     minutes -> cardioMinutes; twice -> cardioTwice; out of range -> cardioRange; a future day -> cardioFuture; a
//     strength exercise (by name or id) -> notCardio; an unknown machine -> the refusal; no name -> whichMachine (a
//     statement); two close machine names -> the "That could be … Say the session again with the machine, …" statement.
//     Nothing is logged by any refusal, and none of them leaves anything waiting.
//  3. log_set on a cardio machine: a session the person said is logged as cardio (no set, no rest); "30 minutes" for
//     "log my treadmill session" -> cardioMinutes, nothing logged (env.heard binds the minutes); calories nobody said ->
//     cardioMinutes; "80 for 8" -> cardioReason; a future day -> cardioFuture; repeat_set -> cardioReason.
//  4. "open treadmill and log 30 minutes": [open_screen exercise ex-1, log_cardio "30 minutes"] -> logged to the
//     treadmill (the opened redirect); after a failed open the session waits.
// Run from macrosnap/: FAKE_OS=web node e2e/unit.js e2e/review/batch1-cardio.test.js      (FAKE_OS=android too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const { H, store, dayKey } = require('./joins-gym.js');
const { V, W, L, ok, tick, waitFor, view, act, end, done } = H;
const { voiceExample } = require('../../src/lib/voiceSet.ts');
const { addDays } = require('../../src/lib/day.ts');

const cardio = (id, name) => ({ id, name, kind: 'weight', muscleGroup: 'cardio' });
const TREAD = cardio(1, 'Treadmill');
const BIKE = cardio(2, 'Stationary Bike');
const ELLIP = cardio(3, 'Elliptical');
const ROW = cardio(4, 'Rowing Machine');
const STAIR = cardio(5, 'Stair Climber');
const ASSAULT = cardio(6, 'Assault Bike');
const BENCH = { id: 7, name: 'Barbell Bench Press', kind: 'weight', muscleGroup: 'chest' };
const PLANK = { id: 8, name: 'Plank', kind: 'timed', muscleGroup: 'core' };
store.exercises = [TREAD, BIKE, ELLIP, ROW, STAIR, ASSAULT, BENCH, PLANK];
const today = dayKey();
const yesterday = addDays(today, -1);
const CHANGED = 'That changed since, so I left it.';
const T = {
  whichMachine: 'Say the machine with the session, like 30 minutes on the treadmill, 5 k.',
  cardioMinutes: 'Say the whole session with the minutes, like 30 minutes, 5 k.',
  cardioTwice: 'Say the session once, like 30 minutes, 5 k, 320 calories.',
  cardioRange: 'That session sounded off. Say it again, like 30 minutes, 5 k.',
  cardioFuture: 'I can only log cardio for today or earlier.',
  reason: (name) => `${name} is cardio: tell me the minutes, like 30 minutes, 5 k.`,
};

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

/** One planner turn with these actions (the harness skips normalisePlan); `heard` is the turn's utterance (env.heard). */
const plan = async (actions, heard) => {
  W.plans.push({ say: '', actions, notes: [] });
  const calls = W.planCalls.length;
  await say(heard);
  // Never a pass on the reply before: a turn the controller dropped (as an echo, say) would leave it as the last words.
  ok(`(the planner ran for "${heard}")`, W.planCalls.length === calls + 1 && W.plans.length === 0, { calls: W.planCalls.length - calls, left: W.plans.length });
  W.plans.length = 0;
};
const spoken = () => W.spoken.at(-1) || '';
const chips = () => view().turns.flatMap((t) => t.chips);
const lastCardio = () => store.cardio.at(-1);

/** A turn that must change nothing: `want` said, no session, no set, nothing waiting. */
async function refused(label, actions, heard, want) {
  const before = { cardio: store.cardio.length, sets: store.sets.length };
  await plan(actions, heard);
  ok(`${label}: "${want}"`, spoken() === want, spoken());
  ok(`${label}: nothing logged, nothing waiting`, store.cardio.length === before.cardio && store.sets.length === before.sets && view().pending === null, { cardio: store.cardio.length - before.cardio, sets: store.sets.length - before.sets, pending: view().pending });
}

(async () => {
  // ---- 1. log_cardio treadmill "30 minutes, 5 k, 320 calories"
  await fresh();
  await plan([act('log_cardio', { name: 'treadmill', text: '30 minutes, 5 k, 320 calories' })], 'I did 30 minutes on the treadmill, 5 k, 320 calories');
  const e1 = lastCardio();
  ok('1: addCardioEntry with 30 minutes, 5 km, 320 calories on the treadmill, today', store.cardio.length === 1 && e1.exerciseId === TREAD.id && e1.minutes === 30 && e1.distanceKm === 5 && e1.calories === 320 && e1.level === 0 && e1.floors === 0 && e1.feet === 0 && e1.day === today, e1);
  ok('1: the exact read-back', spoken() === 'Logged Treadmill: 30 minutes, 5 kilometres, 320 calories.', spoken());
  ok('1: at once: no question, nothing waiting', view().pending === null);
  const c1 = chips().at(-1);
  ok('1: the chip: title, the panel row as detail, its screen, an Undo', !!c1 && c1.kind === 'gym' && c1.title === 'Logged Treadmill, 30 min' && c1.detail === '30 min · 5 km · 6.0 min/km · 320 kcal' && c1.openHref === '/log-exercise?id=1' && typeof c1.undo === 'function', c1);
  const undo1 = c1 && c1.undo;
  await say('undo');
  ok('1: "undo" removes the session', store.cardio.length === 0, store.cardio);
  ok('1: "Undone: Logged Treadmill, 30 min."', spoken() === 'Undone: Logged Treadmill, 30 min.', spoken());
  const again = undo1 ? await undo1() : null;
  ok('1: the same Undo again resolves false (already gone)', again === false, again);
  // Calories only when said: never estimated, 0 is "not entered".
  await plan([act('log_cardio', { name: 'treadmill', text: '20 minutes' })], '20 minutes on the treadmill');
  ok('1: no calories said -> calories 0, and none read back', lastCardio()?.calories === 0 && lastCardio()?.minutes === 20 && spoken() === 'Logged Treadmill: 20 minutes.', { row: lastCardio(), spoken: spoken() });
  // Removed on its screen since: the chip's Undo resolves false and the controller says so.
  store.cardio = [];
  await say('undo');
  ok('1: an Undo after the session was removed by hand: "That changed since, so I left it."', spoken() === CHANGED, spoken());

  // ---- 2. The other measures, the machine and the day, and every refusal.
  await fresh();
  await plan([act('log_cardio', { name: 'treadmill', text: '3 miles in 30 minutes' })], 'I ran 3 miles in 30 minutes on the treadmill');
  ok('2: miles stored as km and read back with kilometres', lastCardio()?.distanceKm === 4.83 && spoken() === 'Logged Treadmill: 30 minutes, 3 miles (4.83 kilometres).', { row: lastCardio(), spoken: spoken() });
  ok('2: the miles chip detail', chips().at(-1)?.detail === '30 min · 4.83 km · 6.2 min/km', chips().at(-1));
  await plan([act('log_cardio', { name: 'stairmaster', text: '25 minutes, 60 floors, 600 feet' })], '25 minutes on the stairmaster, 60 floors, 600 feet');
  const st = lastCardio();
  ok('2: "stairmaster" is the Stair Climber, with its floors and feet', st?.exerciseId === STAIR.id && st.floors === 60 && st.feet === 600 && st.minutes === 25 && st.distanceKm === 0, st);
  ok('2: the stair read-back and detail', spoken() === 'Logged Stair Climber: 25 minutes, 60 floors, 600 feet.' && chips().at(-1)?.detail === '25 min · 60 fl · 600 ft', { spoken: spoken(), chip: chips().at(-1) });
  await plan([act('log_cardio', { name: 'the rower', text: '2000 metres in 8 minutes' })], '2000 metres on the rower in 8 minutes');
  ok('2: "the rower" is the Rowing Machine (metres as km)', lastCardio()?.exerciseId === ROW.id && lastCardio()?.distanceKm === 2 && spoken() === 'Logged Rowing Machine: 8 minutes, 2 kilometres.', { row: lastCardio(), spoken: spoken() });
  await plan([act('log_cardio', { name: 'cross trainer', text: '20 minutes at level 8' })], '20 minutes on the cross trainer at level 8');
  ok('2: "cross trainer" is the Elliptical, with its level', lastCardio()?.exerciseId === ELLIP.id && lastCardio()?.level === 8 && spoken() === 'Logged Elliptical: 20 minutes, level 8.', { row: lastCardio(), spoken: spoken() });
  await plan([act('log_cardio', { name: 'air bike', text: '10 minutes, 150 calories', day: 'yesterday' })], '10 minutes on the air bike yesterday, 150 calories');
  ok('2: "air bike" is the Assault Bike, on the day said', lastCardio()?.exerciseId === ASSAULT.id && lastCardio()?.day === yesterday && lastCardio()?.calories === 150, lastCardio());
  ok('2: a past day is read back and shown on the chip', spoken() === 'Logged Assault Bike: 10 minutes, 150 calories yesterday.' && chips().at(-1)?.detail === '10 min · 150 kcal · yesterday', { spoken: spoken(), chip: chips().at(-1) });
  await plan([act('log_cardio', { targetId: 'ex-2', text: 'half an hour' })], 'half an hour on the bike');
  ok('2: by ex- id ("half an hour" = 30 minutes)', lastCardio()?.exerciseId === BIKE.id && lastCardio()?.minutes === 30 && spoken() === 'Logged Stationary Bike: 30 minutes.', { row: lastCardio(), spoken: spoken() });
  await refused('2: no minutes', [act('log_cardio', { name: 'treadmill', text: '5 k, 320 calories' })], 'I did 5 k on the treadmill, 320 calories', T.cardioMinutes);
  await refused('2: no text', [act('log_cardio', { name: 'treadmill' })], 'log my treadmill session', T.cardioMinutes);
  await refused('2: twice', [act('log_cardio', { name: 'treadmill', text: '30 minutes, 20 minutes' })], '30 minutes on the treadmill, 20 minutes', T.cardioTwice);
  await refused('2: out of range', [act('log_cardio', { name: 'treadmill', text: '700 minutes' })], '700 minutes on the treadmill', T.cardioRange);
  await refused('2: a future day', [act('log_cardio', { name: 'treadmill', text: '30 minutes', day: 'tomorrow' })], '30 minutes on the treadmill tomorrow', T.cardioFuture);
  await refused('2: an unreadable day', [act('log_cardio', { name: 'treadmill', text: '30 minutes', day: 'someday' })], '30 minutes on the treadmill someday', 'Which day was that?');
  const benchEx = `Barbell Bench Press isn't a cardio machine, so it takes sets, like ${voiceExample('weight', 'kg')}.`;
  await refused('2: a strength exercise by name', [act('log_cardio', { name: 'bench press', text: '30 minutes' })], '30 minutes of bench press', benchEx);
  await refused('2: a strength exercise by id', [act('log_cardio', { targetId: 'ex-7', text: '30 minutes' })], '30 minutes of bench press', benchEx);
  await refused('2: a hold by name', [act('log_cardio', { name: 'plank', text: '2 minutes' })], '2 minutes of plank', `Plank isn't a cardio machine, so it takes sets, like ${voiceExample('timed', 'kg')}.`);
  await refused('2: an unknown id', [act('log_cardio', { targetId: 'ex-99', text: '30 minutes' })], '30 minutes on that', "I couldn't find that exercise.");
  await refused('2: an unknown machine', [act('log_cardio', { name: 'hover board', text: '30 minutes' })], '30 minutes on the hover board', "I couldn't find a cardio machine called hover board.");
  await refused('2: no name (a statement)', [act('log_cardio', { text: '30 minutes, 5 k' })], 'I did 30 minutes, 5 k', T.whichMachine);
  await refused(
    '2: two close machine names (a statement)',
    // (Worded unlike the reply before it: "30 minutes on the bike" would be dropped as an echo of "…30 minutes on the treadmill…".)
    [act('log_cardio', { name: 'bike', text: 'half an hour' })],
    'I rode the bike for half an hour',
    'That could be Stationary Bike or Assault Bike. Say the session again with the machine, like 30 minutes on the Stationary Bike.',
  );

  // ---- 3. log_set and repeat_set aimed at a cardio machine.
  await fresh();
  const restBefore = store.rest;
  await plan([act('log_set', { name: 'treadmill', text: '30 minutes, 5 k' })], '30 minutes on the treadmill, 5 k');
  ok('3: log_set "30 minutes, 5 k" on the treadmill is logged as cardio', lastCardio()?.exerciseId === TREAD.id && lastCardio()?.minutes === 30 && lastCardio()?.distanceKm === 5 && spoken() === 'Logged Treadmill: 30 minutes, 5 kilometres.', { row: lastCardio(), spoken: spoken() });
  ok('3: no set saved and no rest started', store.sets.length === 0 && store.rest === restBefore, { sets: store.sets.length, rest: store.rest });
  ok('3: the cardio chip with its Undo', chips().at(-1)?.title === 'Logged Treadmill, 30 min' && typeof chips().at(-1)?.undo === 'function', chips().at(-1));
  await refused('3: "30 minutes" for "log my treadmill session" (env.heard binds the minutes)', [act('log_set', { name: 'treadmill', text: '30 minutes' })], 'log my treadmill session', T.cardioMinutes);
  await refused('3: calories nobody said', [act('log_set', { name: 'treadmill', text: '30 minutes, 300 calories' })], '30 minutes on the treadmill', T.cardioMinutes);
  await plan([act('log_set', { name: 'treadmill', text: '30 minutes' })], 'thirty');
  ok('3: the bare answer "thirty" binds 30 minutes', lastCardio()?.minutes === 30 && spoken() === 'Logged Treadmill: 30 minutes.', { row: lastCardio(), spoken: spoken() });
  await refused('3: log_set "80 for 8" on the treadmill', [act('log_set', { name: 'treadmill', text: '80 for 8' })], 'treadmill 80 for 8', T.reason('Treadmill'));
  await refused('3: log_set with no words on the treadmill', [act('log_set', { name: 'treadmill' })], 'log the treadmill', T.reason('Treadmill'));
  await refused('3: log_set for a future day', [act('log_set', { name: 'treadmill', text: '30 minutes', day: 'tomorrow' })], '30 minutes on the treadmill tomorrow', T.cardioFuture);
  await refused('3: repeat_set on the treadmill', [act('repeat_set', { name: 'treadmill' })], 'same again on the treadmill', T.reason('Treadmill'));

  // ---- 4. "open treadmill and log 30 minutes": the opened redirect.
  await fresh();
  const base = W.execImpl;
  W.execImpl = (a, env) => (a.type === 'open_screen' ? { ok: true, navigate: `/log-exercise?id=${a.targetId.slice(3)}` } : base(a, env));
  const n4 = store.cardio.length;
  await plan([act('open_screen', { screen: 'exercise', targetId: 'ex-1' }), act('log_cardio', { text: '30 minutes' })], 'open treadmill and log 30 minutes');
  ok('4: [open_screen ex-1, log_cardio "30 minutes"] logs 30 minutes to the treadmill', store.cardio.length === n4 + 1 && lastCardio()?.exerciseId === TREAD.id && lastCardio()?.minutes === 30, store.cardio.slice(n4));
  ok('4: the read-back', spoken().includes('Logged Treadmill: 30 minutes.'), spoken());
  await fresh(); // the open navigated, which closes the sheet
  W.execImpl = (a, env) => (a.type === 'open_screen' ? { ok: false, say: 'Which exercise: Treadmill or Elliptical?' } : base(a, env));
  const n4b = store.cardio.length;
  await plan([act('open_screen', { screen: 'exercise', targetId: 'ex-9' }), act('log_cardio', { text: '30 minutes' })], 'open the machine and log 30 minutes');
  ok('4: after a failed open the session waits (nothing logged)', store.cardio.length === n4b, store.cardio.slice(n4b));
  W.execImpl = base;

  V.closeVoice();
  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
