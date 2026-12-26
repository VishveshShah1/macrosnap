// Voice batch 3, writer G (docs/voice/BATCH3.md section 3): the REAL gymActions over the in-memory gym harness
// (joins-gym.js), called directly and through the REAL controller, plus the REAL CardioPanel's handle.
//  1. CardioPanel registers its cardio handle on focus (not just mount) and drops it on blur and unmount; the day is
//     read through a ref, so a new day shows without registering again; another machine registers again.
//  2. log_cardio with no machine said goes to the machine Log sets shows, on that screen's day unless a day was said
//     (never a future one); a strength screen open, or nothing open, still asks for the machine; log_set and
//     repeat_set with no name on that screen go to the machine too; every session logged is keyed in createdThisTurn.
//  3. delete_set on a cardio machine: the newest session that day (the screen's day or today; a day said wins; a clock
//     time said picks the nearest), never one this turn logged, the set number ignored; asked first; a yes deletes it;
//     the Undo puts the exact row back with its id and resolves false once it is back, the id exists or the machine is
//     gone; a session changed or gone since the question is left; no session: on its screen "There isn't a … session",
//     away from it batch 1's answer with a chip to its screen. Through the controller: yes, "undo", and a plan that
//     logs and deletes in one turn asks about the session before.
//  4. plates: workout.ts's own platesPerSide (the source's plate maths, loaded here) in kg and lb, the unit said or
//     theirs, a bar said, a total the plates can't make (the closest below), at or under the bar; nothing changes.
//  5. edit_routine program: by lb- id and by name (days said narrow it; an unclear name asks which, in words), already
//     in the list, partly there; Undo deletes exactly the routines it added, only while every one is unchanged.
// Every sentence, question, chip title and "Undone: <title>." passes the echo check, raw and as spoken.
// Run from macrosnap/: FAKE_OS=web node e2e/unit.js e2e/review/batch3-gym.test.js      (FAKE_OS=android too)
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const fs = require('fs');
const path = require('path');
const Module = require('module');
const ts = require('typescript');
const { H, G, R, M, db, store, gymEnv, dayKey } = require('./joins-gym.js');
const { V, W, L, ok, tick, waitFor, view, end, done } = H;
const { LEAN_BULK_PROGRAMS } = require('../../src/lib/routines.ts');

const SRC = path.resolve(__dirname, '..', '..', 'src');
const SCREEN = path.join(SRC, 'app', 'log-exercise.tsx');
const today = dayKey();
const shift = (day, n) => {
  const [y, m, d] = day.split('-').map(Number);
  const t = new Date(y, m - 1, d + n);
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
};
const yesterday = shift(today, -1);
const tomorrow = shift(today, 1);
const at = (day, h, min = 0) => {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d, h, min).getTime();
};

const safe = (n, t) => ok(`echo-safe ${n}`, !!t && !L.hasLocalIntentPhrase(t) && !L.hasLocalIntentPhrase(L.forSpeech(t)), t);
const act = (type, over = {}) => ({ type, targetId: null, screen: null, text: null, name: null, meal: null, day: null, fromDay: null, amount: null, amount2: null, unit: null, time: null, on: null, option: null, days: null, ...over });
const turn = (over = {}) => gymEnv({ createdThisTurn: new Set(), ...over });
const run = (a, env = turn()) => G.executeGymAction(a, env);

// workout.ts's plate maths as written (the harness stands misc.js in for workout.ts): its source slice, transpiled.
const WORKOUT = fs.readFileSync(path.join(SRC, 'lib', 'workout.ts'), 'utf8');
const from = WORKOUT.indexOf('const PLATES');
const plateMaths = {};
new Function('exports', ts.transpileModule(`type WeightUnit = 'kg' | 'lb';\n${WORKOUT.slice(from, WORKOUT.indexOf('/* ---', from))}`, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText)(plateMaths);
const plateCalls = [];
Object.assign(M, {
  BAR: plateMaths.BAR,
  platesPerSide: (...a) => {
    plateCalls.push(a);
    return plateMaths.platesPerSide(...a);
  },
});

// Exercises: four cardio machines, a strength one, and every exercise the lean bulk programs name.
const TREAD = { id: 1, name: 'Treadmill', muscleGroup: 'cardio', equipment: 'machine', kind: 'weight', isCustom: false };
const BIKE = { id: 2, name: 'Stationary Bike', muscleGroup: 'cardio', equipment: 'machine', kind: 'weight', isCustom: false };
const STAIRS = { id: 3, name: 'Stair Climber', muscleGroup: 'cardio', equipment: 'machine', kind: 'weight', isCustom: false };
const ELLIPTICAL = { id: 4, name: 'Elliptical', muscleGroup: 'cardio', equipment: 'machine', kind: 'weight', isCustom: false };
const BENCH = { id: 5, name: 'Barbell Bench Press', muscleGroup: 'chest', equipment: 'barbell', kind: 'weight', isCustom: false };
const programExercises = [...new Set(LEAN_BULK_PROGRAMS.flatMap((p) => p.days.flatMap((d) => d.exercises.map((e) => e.name))))]
  .filter((n) => n !== BENCH.name)
  .map((name, i) => ({ id: 100 + i, name, muscleGroup: 'legs', equipment: 'machine', kind: 'weight', isCustom: false }));
const EXERCISES = [TREAD, BIKE, STAIRS, ELLIPTICAL, BENCH, ...programExercises];
store.exercises = [...EXERCISES];

// The rest of the db: one cardio row by id, its restore, and a routines table, as db.ts keeps them.
const routines = [];
Object.assign(db, {
  getCardioEntry: async (id) => {
    const c = store.cardio.find((x) => x.id === id);
    return c ? { ...c } : null;
  },
  restoreCardioEntry: async (e) => {
    if (store.cardio.some((x) => x.id === e.id)) return false;
    store.cardio.push({ ...e });
    return true;
  },
  getLastCardioFor: async () => null,
  getRoutines: async () => JSON.parse(JSON.stringify([...routines].sort((a, b) => a.name.localeCompare(b.name)))),
  saveRoutine: async (name, days, exerciseIds, targetSets = {}, isPreset = false) => {
    const id = store.nextId++;
    routines.push({ id, name, days: [...days], exerciseIds: [...exerciseIds], targetSets: { ...targetSets }, isPreset, createdAt: Date.now() });
    return id;
  },
  updateRoutine: async (id, name, days, exerciseIds, targetSets = {}) => {
    const r = routines.find((x) => x.id === id);
    if (r) Object.assign(r, { name, days: [...days], exerciseIds: [...exerciseIds], targetSets: { ...targetSets } });
  },
  deleteRoutine: async (id) => {
    const i = routines.findIndex((x) => x.id === id);
    if (i >= 0) routines.splice(i, 1);
  },
});

// CardioPanel called as a plain function. useRef and useCallback keep their slot between calls (in call order, as
// React does); useState and useEffect are inert; useFocusEffect runs its callback on focus and again (after the
// previous cleanup) only when the callback changes while focused, as expo-router's does.
const slots = [];
let slot = 0;
const sameDeps = (a, b) => !!a && !!b && a.length === b.length && a.every((d, i) => Object.is(d, b[i]));
Object.assign(require('../voicemode/fakes/react.js'), {
  useState: (init) => [typeof init === 'function' ? init() : init, () => {}],
  useRef: (init) => (slots[slot++] ??= { current: init }),
  useCallback: (fn, deps) => {
    const i = slot++;
    if (!slots[i] || !sameDeps(slots[i].deps, deps)) slots[i] = { fn, deps };
    return slots[i].fn;
  },
  useMemo: (fn) => fn(),
  useEffect: () => {},
});
const focus = { cb: null, off: null, on: true };
const host = new Proxy({}, { get: (_t, k) => (typeof k === 'string' ? k : undefined) });
Object.assign(require('../voicemode/fakes/react-native.js'), { StyleSheet: { create: (s) => s, absoluteFill: {} }, Pressable: 'Pressable', Text: 'Text', TextInput: 'TextInput', View: 'View' });
const routerFake = require('../voicemode/fakes/expo-router.js');
Object.assign(routerFake, {
  useFocusEffect: (cb) => {
    if (cb === focus.cb) return;
    if (focus.off) focus.off();
    focus.cb = cb;
    focus.off = focus.on ? cb() : null;
  },
  useLocalSearchParams: () => ({}),
  useRouter: () => routerFake.router,
});
const blur = () => {
  if (focus.off) focus.off();
  focus.off = null;
  focus.on = false;
};
const refocus = () => {
  focus.on = true;
  focus.off = focus.cb();
};
const unmount = () => {
  blur();
  focus.cb = null;
  focus.on = true;
  slots.length = 0;
};
const virtual = (name, exports) => {
  const f = `/virtual-batch3-gym/${name}.js`;
  require.cache[f] = { id: f, filename: f, loaded: true, exports, children: [], paths: [] };
  return f;
};
const num = new Proxy({}, { get: () => 8 });
const colour = new Proxy({}, { get: () => '#888' });
const VIRTUAL = {
  'react/jsx-runtime': virtual('jsx', { jsx: (type, props, key) => ({ type, props, key }), jsxs: (type, props, key) => ({ type, props, key }), Fragment: 'Fragment' }),
  '@/components/kit': virtual('kit', host),
  '@/components/rest-timer': virtual('rest-timer', host),
  '@/components/ruler-picker': virtual('ruler-picker', host),
  '@/components/exercise-thumb': virtual('exercise-thumb', host),
  '@/components/exercise-guide': virtual('exercise-guide', host),
  '@/lib/theme': virtual('theme', { MACRO: colour, RADIUS: num, SPACE: num, useTheme: () => colour }),
  '@/lib/store': virtual('store', { useApp: () => ({}) }),
};
const prevResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (parent && parent.filename === SCREEN && VIRTUAL[request]) return VIRTUAL[request];
  return prevResolve.call(this, request, parent, ...rest);
};
// The panel isn't exported: transpile the screen as e2e/unit.js does, plus one export for this check.
const tsx = require.extensions['.tsx'];
require.extensions['.tsx'] = (m, filename) => {
  if (filename !== SCREEN) return tsx(m, filename);
  const src = `${fs.readFileSync(filename, 'utf8')}\nexport const __test = { CardioPanel };\n`;
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } });
  m._compile(out.outputText, filename);
};

// The controller (as batch1-gym.test.js drives it).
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
const plan = (actions, heard) => {
  W.plans.push({ say: '', actions, notes: [] });
  return say(heard);
};
const spoken = () => W.spoken.at(-1) || '';
const question = () => (view().pending && view().pending.kind === 'confirm' ? view().pending.question : null);
const chips = () => view().turns.flatMap((t) => t.chips);

// Cardio rows as db.ts's addCardioEntry writes them (every measure stored, 0 = not entered).
const cardioRow = (o) => ({ id: store.nextId++, exerciseId: TREAD.id, day: today, timestamp: at(today, 12), minutes: 30, distanceKm: 0, level: 0, calories: 0, floors: 0, feet: 0, ...o });
const has = (id) => store.cardio.some((c) => c.id === id);
const rowOf = (id) => store.cardio.find((c) => c.id === id);

(async () => {
  ok('setup: workout.ts plate maths loaded', typeof plateMaths.platesPerSide === 'function' && plateMaths.BAR.kg === 20 && plateMaths.BAR.lb === 45, plateMaths.BAR);

  // ---- 1. CardioPanel's handle
  const { __test: SCREEN_TEST } = require(SCREEN);
  const render = (props) => {
    slot = 0;
    return SCREEN_TEST.CardioPanel(props);
  };
  render({ exercise: TREAD, day: today });
  const h1 = R.getCardioScreen();
  ok('1: on focus CardioPanel registers the cardio handle (machine, name, day)', !!h1 && h1.exerciseId === TREAD.id && h1.name === 'Treadmill' && h1.day === today, h1 && { ...h1 });
  ok('1: and no strength handle', R.getExerciseScreen() === null);
  render({ exercise: TREAD, day: yesterday });
  ok('1: a new day on the same machine: the same handle, its day read through the ref', R.getCardioScreen() === h1 && h1.day === yesterday, h1 && h1.day);
  blur();
  ok('1: blurred (a screen pushed on top): no cardio handle', R.getCardioScreen() === null);
  refocus();
  const h2 = R.getCardioScreen();
  ok('1: focused again: registered again, with the current day', !!h2 && h2.exerciseId === TREAD.id && h2.day === yesterday, h2 && { ...h2 });
  render({ exercise: BIKE, day: yesterday });
  const h3 = R.getCardioScreen();
  ok('1: another machine registers again', !!h3 && h3 !== h2 && h3.exerciseId === BIKE.id && h3.name === 'Stationary Bike', h3 && { ...h3 });
  unmount();
  ok('1: unmounted: no cardio handle', R.getCardioScreen() === null);

  // ---- 2. log_cardio (and log_set, repeat_set) with the cardio screen open
  store.cardio = [];
  let off = R.registerCardioScreen({ exerciseId: TREAD.id, name: TREAD.name, day: today });
  let env = turn();
  let o = await run(act('log_cardio', { text: '30 minutes 5k' }), env);
  let c = store.cardio.at(-1);
  ok('2: no machine said, Treadmill open: logged on the Treadmill today', o.ok && !!c && c.exerciseId === TREAD.id && c.day === today && c.minutes === 30 && c.distanceKm === 5, o.say);
  ok('2: read back as log_cardio does', o.say === 'Logged Treadmill: 30 minutes, 5 kilometres.' && o.chip && o.chip.title === 'Logged Treadmill, 30 min', o.say);
  ok('2: the session is keyed in createdThisTurn as cardio:<id>', !!c && env.createdThisTurn.has(`cardio:${c.id}`), [...env.createdThisTurn]);
  safe('log read-back', o.say);
  off();
  off = R.registerCardioScreen({ exerciseId: TREAD.id, name: TREAD.name, day: yesterday });
  o = await run(act('log_cardio', { text: '20 minutes' }));
  c = store.cardio.at(-1);
  ok("2: the screen's day: yesterday", o.ok && c.day === yesterday && c.minutes === 20 && o.say === 'Logged Treadmill: 20 minutes yesterday.', o.say);
  o = await run(act('log_cardio', { text: '25 minutes', day: 'today' }));
  c = store.cardio.at(-1);
  ok('2: a day said wins over the screen\'s', o.ok && c.day === today && c.minutes === 25, o.say);
  o = await run(act('log_cardio', { name: 'treadmill', text: '15 minutes' }));
  c = store.cardio.at(-1);
  ok('2: the machine named and open: the screen\'s day too', o.ok && c.exerciseId === TREAD.id && c.day === yesterday, o.say);
  o = await run(act('log_cardio', { name: 'bike', text: '15 minutes' }));
  c = store.cardio.at(-1);
  ok('2: another machine named: today', o.ok && c.exerciseId === BIKE.id && c.day === today, o.say);
  off();
  off = R.registerCardioScreen({ exerciseId: TREAD.id, name: TREAD.name, day: tomorrow });
  let n = store.cardio.length;
  o = await run(act('log_cardio', { text: '20 minutes' }));
  ok("2: a screen on a future day: never logged ahead", !o.ok && o.say === G.GYM_TEXT.cardioFuture && store.cardio.length === n, o.say);
  off();
  off = R.registerCardioScreen({ exerciseId: TREAD.id, name: TREAD.name, day: today });
  const strengthOff = R.registerExerciseScreen({ exerciseId: BENCH.id, name: BENCH.name, kind: 'weight', day: today, logSpoken: async () => ({ ok: false, error: 'unused' }), repeatLast: async () => ({ ok: false, error: 'unused' }), undoSet: async () => {}, startRest() {}, stopRest() {} });
  o = await run(act('log_cardio', { text: '20 minutes' }));
  ok('2: a strength screen open: still asks for the machine', !o.ok && o.say === G.GYM_TEXT.whichMachine && store.cardio.length === n, o.say);
  strengthOff();
  off();
  o = await run(act('log_cardio', { text: '20 minutes' }));
  ok('2: nothing open: asks for the machine', !o.ok && o.say === G.GYM_TEXT.whichMachine && store.cardio.length === n, o.say);
  off = R.registerCardioScreen({ exerciseId: TREAD.id, name: TREAD.name, day: today });
  env = turn({ heard: '35 minutes level 6' });
  o = await run(act('log_set', { text: '35 minutes level 6' }), env);
  c = store.cardio.at(-1);
  ok('2: log_set with no name on the Treadmill screen logs a session there', o.ok && c.exerciseId === TREAD.id && c.minutes === 35 && c.level === 6 && o.say === 'Logged Treadmill: 35 minutes, level 6.', o.say);
  ok('2: keyed in createdThisTurn too', env.createdThisTurn.has(`cardio:${c.id}`));
  o = await run(act('repeat_set'));
  ok('2: repeat_set with no name on the Treadmill screen: the cardio answer', !o.ok && o.say === 'Treadmill is cardio: tell me the minutes, like 30 minutes, 5 k.', o.say);
  off();

  // ---- 3. delete_set on a cardio machine (direct)
  const A = cardioRow({ timestamp: at(today, 7), minutes: 30, distanceKm: 5, calories: 300 });
  const B = cardioRow({ timestamp: at(today, 18), minutes: 20, level: 8 });
  const C = cardioRow({ day: yesterday, timestamp: at(yesterday, 12), minutes: 45 });
  const D = cardioRow({ exerciseId: STAIRS.id, timestamp: at(today, 9), minutes: 20, floors: 60 });
  const reset = () => {
    store.cardio = [{ ...A }, { ...B }, { ...C }, { ...D }];
    store.exercises = [...EXERCISES];
  };
  reset();
  const QB = 'Delete the 20 minute Treadmill session from 6 pm today?';
  const QA = 'Delete the 30 minute, 5 kilometre Treadmill session from 7 am today?';
  const QC = 'Delete the 45 minute Treadmill session from yesterday?';
  o = await run(act('delete_set', { name: 'treadmill' }));
  ok('3: named, nothing open: the newest today, asked first (two that day: with the time)', o.ok && o.pending && o.pending.kind === 'confirm' && o.pending.question === QB && has(B.id), o.pending && o.pending.question);
  safe('question B', o.pending && o.pending.question);
  let r2 = await o.pending.run();
  ok('3: the yes deletes that session only', r2.ok && r2.clearPending && r2.changed && !has(B.id) && store.cardio.length === 3, r2);
  ok('3: read back', r2.say === 'Deleted the 20 minute Treadmill session.', r2.say);
  ok('3: chip "Deleted Treadmill session", with the panel\'s row words and an Undo', r2.chip && r2.chip.kind === 'gym' && r2.chip.title === 'Deleted Treadmill session' && r2.chip.detail === '20 min · lvl 8' && typeof r2.chip.undo === 'function', r2.chip);
  safe('deleted read-back', r2.say);
  safe('deleted chip title', r2.chip.title);
  safe('Undone title', `Undone: ${r2.chip.title}.`);
  ok('3: Undo puts the same row back (same id, time, every measure)', (await r2.chip.undo()) === true && JSON.stringify(rowOf(B.id)) === JSON.stringify(B), rowOf(B.id));
  ok('3: the same Undo again resolves false (the id exists) and adds nothing', (await r2.chip.undo()) === false && store.cardio.length === 4);
  off = R.registerCardioScreen({ exerciseId: TREAD.id, name: TREAD.name, day: today });
  o = await run(act('delete_set'));
  ok('3: no name, Treadmill open: its newest session', o.ok && o.pending && o.pending.question === QB, o.pending && o.pending.question);
  o = await run(act('delete_set', { time: '08:00' }));
  ok('3: a clock time said: the nearest session', o.ok && o.pending && o.pending.question === QA, o.pending && o.pending.question);
  safe('question A', o.pending && o.pending.question);
  o = await run(act('delete_set', { time: '17:30' }));
  ok('3: 17:30: the 6 pm one', o.pending && o.pending.question === QB, o.pending && o.pending.question);
  // The seam: the planner's raw action through the REAL normalisePlan, then the executor. The clock must survive it.
  {
    const raw = { type: 'delete_set', target_id: `ex-${TREAD.id}`, screen: 'none', text: '', name: '', meal: 'none', day: '', from_day: '', amount: -1, amount2: -1, unit: 'none', time: '07:00', on: 'none', option: '', days: '' };
    const np = L.normalisePlan({ say: '', actions: [raw] }, { ids: new Set([`ex-${TREAD.id}`]), labels: new Map(), utterance: 'delete my 7 am treadmill session', pendingKind: null });
    ok('3: through normalisePlan the clock is kept', np.actions.length === 1 && np.actions[0].time === '07:00', JSON.stringify(np));
    o = await run(np.actions[0]);
    ok('3: and the executor then asks about the 7 am session', o.pending && o.pending.question === QA, o.pending && o.pending.question);
  }
  o = await run(act('delete_set', { day: 'yesterday' }));
  ok('3: a day said: that day\'s (one session: no time)', o.pending && o.pending.question === QC, o.pending && o.pending.question);
  safe('question C', o.pending && o.pending.question);
  off();
  off = R.registerCardioScreen({ exerciseId: TREAD.id, name: TREAD.name, day: yesterday });
  o = await run(act('delete_set'));
  ok("3: the screen's day (yesterday)", o.pending && o.pending.question === QC, o.pending && o.pending.question);
  o = await run(act('delete_set', { day: 'today' }));
  ok('3: a day said wins over the screen\'s', o.pending && o.pending.question === QB, o.pending && o.pending.question);
  off();
  o = await run(act('delete_set', { name: 'treadmill' }), turn({ createdThisTurn: new Set([`cardio:${B.id}`]) }));
  ok('3: never the session this turn logged: the one before', o.pending && o.pending.question === QA, o.pending && o.pending.question);
  o = await run(act('delete_set', { name: 'treadmill', amount: 2 }));
  ok('3: a set number means nothing for sessions: still the newest', o.pending && o.pending.question === QB, o.pending && o.pending.question);
  o = await run(act('delete_set', { name: 'stairs' }));
  const QD = 'Delete the 20 minute, 60 floor Stair Climber session from today?';
  ok('3: stairs: the floors in the question', o.pending && o.pending.question === QD, o.pending && o.pending.question);
  safe('question D', o.pending && o.pending.question);
  // A strength screen open on another day: its day never applies to a cardio session.
  const benchOff = R.registerExerciseScreen({ exerciseId: BENCH.id, name: BENCH.name, kind: 'weight', day: yesterday, logSpoken: async () => ({ ok: false, error: 'unused' }), repeatLast: async () => ({ ok: false, error: 'unused' }), undoSet: async () => {}, startRest() {}, stopRest() {} });
  o = await run(act('delete_set', { name: 'treadmill' }));
  ok("3: a strength screen's day is never a cardio session's", o.pending && o.pending.question === QB, o.pending && o.pending.question);
  benchOff();
  // Changed or gone between the question and the yes.
  o = await run(act('delete_set', { name: 'treadmill' }));
  rowOf(B.id).minutes = 21; // edited since
  r2 = await o.pending.run();
  ok('3: a session changed since the question is left: sessionChanged', !r2.ok && r2.clearPending && r2.say === 'That session changed since I asked, so I left it.' && has(B.id), r2.say);
  safe('sessionChanged', r2.say);
  reset();
  o = await run(act('delete_set', { name: 'treadmill' }));
  store.cardio = store.cardio.filter((x) => x.id !== B.id);
  r2 = await o.pending.run();
  ok('3: a session gone since the question: sessionGone', !r2.ok && r2.clearPending && r2.say === 'That session was already deleted.', r2.say);
  safe('sessionGone', r2.say);
  // Undo refused: the machine removed since (its sessions go with it), or the id back already.
  reset();
  o = await run(act('delete_set', { name: 'treadmill' }));
  r2 = await o.pending.run();
  store.exercises = store.exercises.filter((e) => e.id !== TREAD.id);
  ok('3: Undo after the machine was removed: false, nothing back', (await r2.chip.undo()) === false && !has(B.id));
  reset();
  o = await run(act('delete_set', { name: 'treadmill' }));
  r2 = await o.pending.run();
  store.cardio.push({ ...B, minutes: 99 });
  ok('3: Undo while that id exists again: false, the row there kept', (await r2.chip.undo()) === false && rowOf(B.id).minutes === 99 && store.cardio.filter((x) => x.id === B.id).length === 1);
  reset();
  // No session that day.
  off = R.registerCardioScreen({ exerciseId: BIKE.id, name: BIKE.name, day: today });
  o = await run(act('delete_set'));
  ok("3: on its screen with no session: \"There isn't a Stationary Bike session logged today.\"", !o.ok && !o.pending && o.say === "There isn't a Stationary Bike session logged today.", o.say);
  safe('noSessionOf', o.say);
  off();
  off = R.registerCardioScreen({ exerciseId: ELLIPTICAL.id, name: ELLIPTICAL.name, day: yesterday });
  o = await run(act('delete_set'));
  ok('3: "an Elliptical", and the screen\'s day', !o.ok && o.say === "There isn't an Elliptical session logged yesterday.", o.say);
  off();
  o = await run(act('delete_set', { name: 'bike' }));
  ok("3: away from its screen with no session: batch 1's answer and a chip to its screen", !o.ok && !o.pending && o.say === 'Stationary Bike logs cardio sessions, not sets. You can remove a session on its screen.' && o.chip && o.chip.kind === 'open' && o.chip.openHref === '/log-exercise?id=2', o);
  for (const k of ['sessionGone', 'sessionChanged', 'platesTotal', 'programWhich', 'programThere', 'programFailed']) safe(`GYM_TEXT ${k}`, G.GYM_TEXT[k]);
  safe('noSessionOf far', G.GYM_TEXT.noSessionOf('Right Rower', shift(today, -9)));

  // ---- 3b. Through the controller: yes, "undo", and log + delete in one plan.
  reset();
  await fresh();
  await plan([act('delete_set', { name: 'treadmill' })], 'delete my last treadmill session');
  ok('3b: the question, said last', question() === QB && spoken().endsWith(QB), { q: question(), s: spoken() });
  await say('yes');
  ok('3b: a heard yes deletes it', !has(B.id) && spoken() === 'Deleted the 20 minute Treadmill session.' && view().pending === null, spoken());
  const delChip = chips().filter((x) => x.title === 'Deleted Treadmill session').at(-1);
  ok('3b: its chip', !!delChip && typeof delChip.undo === 'function');
  await say('undo');
  ok('3b: "undo" puts the same row back', JSON.stringify(rowOf(B.id)) === JSON.stringify(B) && spoken() === 'Undone: Deleted Treadmill session.', spoken());
  n = store.cardio.length;
  await plan([act('log_cardio', { name: 'treadmill', text: '10 minutes' }), act('delete_set', { name: 'treadmill' })], 'log 10 minutes on the treadmill and delete my last treadmill session');
  const logged = store.cardio.find((x) => x.minutes === 10);
  ok('3b: setup: the log ran first', !!logged && store.cardio.length === n + 1);
  ok('3b: the delete asks about the session before, never the one this plan logged', question() === QB, question());
  await say('no');
  ok('3b: turned down: nothing deleted', has(B.id) && has(logged.id) && view().pending === null);
  V.closeVoice();

  // ---- 4. plates
  const before = JSON.stringify([store.cardio, store.sets, routines]);
  const plates = async (over, envOver = {}) => run(act('plates', over), turn(envOver));
  o = await plates({ amount: 100, unit: 'kg' });
  ok('4: 100 kg on the standard 20 kg bar (40 a side)', o.ok && o.say === 'For 100 kilos on a 20 kilo bar, put a 25 kilo plate and a 15 kilo plate on each side.', o.say);
  ok('4: workout.ts platesPerSide did the maths (100, kg, 20)', JSON.stringify(plateCalls.at(-1)) === JSON.stringify([100, 'kg', 20]), plateCalls.at(-1));
  ok('4: no chip, nothing changed', !o.chip && !o.changed && !o.pending);
  safe('plates 100 kg', o.say);
  o = await plates({ amount: 140 });
  ok('4: equal plates grouped (their unit, kg)', o.say === 'For 140 kilos on a 20 kilo bar, put two 25 kilo plates and a 10 kilo plate on each side.', o.say);
  safe('plates 140', o.say);
  o = await plates({ amount: 225, unit: 'lb' });
  ok('4: pounds said: 225 on a 45 pound bar', o.say === 'For 225 pounds on a 45 pound bar, put two 45 pound plates on each side.' && JSON.stringify(plateCalls.at(-1)) === JSON.stringify([225, 'lb', 45]), o.say);
  safe('plates 225 lb', o.say);
  o = await plates({ amount: 135 }, { unit: 'lb' });
  ok('4: no unit said: their unit (pounds)', o.say === 'For 135 pounds on a 45 pound bar, put a 45 pound plate on each side.', o.say);
  o = await plates({ amount: 100, unit: 'kg', amount2: 15 });
  ok('4: a bar said (15 kg)', o.say === 'For 100 kilos on a 15 kilo bar, put a 25 kilo plate, a 15 kilo plate and a 2.5 kilo plate on each side.' && JSON.stringify(plateCalls.at(-1)) === JSON.stringify([100, 'kg', 15]), o.say);
  o = await plates({ amount: 135, unit: 'lb', amount2: 35 });
  ok('4: a bar said in pounds (35)', o.say === 'For 135 pounds on a 35 pound bar, put a 45 pound plate and a 5 pound plate on each side.', o.say);
  o = await plates({ amount: 97, unit: 'kg' });
  ok('4: a total the plates can\'t make: the closest below', o.ok && o.say === 'The closest to 97 kilos on a 20 kilo bar is 95 kilos: put a 25 kilo plate, a 10 kilo plate and a 2.5 kilo plate on each side.', o.say);
  safe('plates 97', o.say);
  o = await plates({ amount: 228, unit: 'lb' });
  ok('4: and in pounds', o.say === 'The closest to 228 pounds on a 45 pound bar is 225 pounds: put two 45 pound plates on each side.', o.say);
  o = await plates({ amount: 50, unit: 'kg', amount2: 8 });
  ok('4: "an 8 kilo bar"', o.say === 'The closest to 50 kilos on an 8 kilo bar is 48 kilos: put a 20 kilo plate on each side.', o.say);
  o = await plates({ amount: 21, unit: 'kg' });
  ok('4: too little to load: the bar on its own', o.say === 'The closest to 21 kilos is the bar on its own, 20 kilos.', o.say);
  safe('plates 21', o.say);
  o = await plates({ amount: 20, unit: 'kg' });
  ok('4: the bar itself', o.ok && o.say === '20 kilos is the bar on its own.', o.say);
  o = await plates({ amount: 15, unit: 'kg' });
  ok('4: under the bar', o.ok && o.say === '15 kilos is less than the bar, which is 20 kilos.', o.say);
  safe('plates 15', o.say);
  o = await plates({ amount: 95, unit: 'lb' });
  ok('4: pounds read "pounds"', o.say === 'For 95 pounds on a 45 pound bar, put a 25 pound plate on each side.', o.say);
  o = await plates({});
  ok('4: no total: asks for it', !o.ok && o.say === 'Say the total weight on the bar, like 100 kilos.', o.say);
  o = await plates({ amount: 100, amount2: -1 });
  ok('4: no bar said (amount2 -1): the standard bar', o.ok && o.say === 'For 100 kilos on a 20 kilo bar, put a 25 kilo plate and a 15 kilo plate on each side.', o.say);
  o = await plates({ amount: 100, amount2: 0 });
  ok('4: a bar of 0 is no bar said: the standard bar', o.ok && JSON.stringify(plateCalls.at(-1)) === JSON.stringify([100, 'kg', 20]), o.say);
  ok('4: nothing in the log changed', JSON.stringify([store.cardio, store.sets, routines]) === before);
  // Every plate size, alone and in pairs, as said (the maths takes the heaviest first, so no single total reaches all).
  for (const [unit, sizes] of [['kg', [25, 20, 15, 10, 5, 2.5, 1.25]], ['lb', [45, 35, 25, 10, 5, 2.5]]]) {
    safe(`plate words, every ${unit} size`, G.plateWords(sizes, unit));
    safe(`plate words, every ${unit} size twice`, G.plateWords(sizes.flatMap((p) => [p, p]), unit));
  }
  ok('4: plate words group and count', G.plateWords([20, 20, 20, 5], 'kg') === 'three 20 kilo plates and a 5 kilo plate' && G.plateWords([45, 45], 'lb') === 'two 45 pound plates', G.plateWords([20, 20, 20, 5], 'kg'));
  let unsafePlates = 0;
  for (let total = 1; total <= 300; total += 0.5) {
    for (const unit of ['kg', 'lb']) {
      const s = G.platesAnswer(total, unit, plateMaths.BAR[unit]);
      if (L.hasLocalIntentPhrase(s) || L.hasLocalIntentPhrase(L.forSpeech(s))) unsafePlates++;
    }
  }
  ok('4: every plates answer from 1 to 300 kg and lb (half steps) is echo-safe', unsafePlates === 0, unsafePlates);

  // ---- 5. edit_routine program
  routines.length = 0;
  routines.push({ id: store.nextId++, name: 'Arms', days: [3], exerciseIds: [BENCH.id], targetSets: {}, isPreset: false, createdAt: 1 });
  const names = () => routines.map((r) => r.name).sort();
  const program = (over) => run(act('edit_routine', { option: 'program', ...over }));
  o = await program({ targetId: 'lb-upper-lower-4' });
  const UL = ['Lean Bulk · Upper A', 'Lean Bulk · Lower A', 'Lean Bulk · Upper B', 'Lean Bulk · Lower B'];
  ok('5: by id: its four routines added', o.ok && o.changed && UL.every((x) => routines.some((r) => r.name === x)) && routines.length === 5, names());
  ok('5: read back without symbols', o.say === 'Added the Upper Lower lean bulk program, four days a week: 4 routines.', o.say);
  ok('5: chip', o.chip && o.chip.title === 'Upper Lower program' && o.chip.detail === '4 routines · Upper A, Lower A, Upper B, Lower B' && typeof o.chip.undo === 'function', o.chip);
  const upperA = routines.find((r) => r.name === 'Lean Bulk · Upper A');
  const spec = LEAN_BULK_PROGRAMS.find((p) => p.id === 'lb-upper-lower-4').days[0];
  ok('5: saved with its day and set targets', !!upperA && upperA.days.join() === String(spec.dayOfWeek) && upperA.exerciseIds.length === spec.exercises.length && Object.keys(upperA.targetSets).length === spec.exercises.length, upperA);
  safe('program read-back', o.say);
  safe('program chip title', o.chip.title);
  safe('program Undone', `Undone: ${o.chip.title}.`);
  const ulUndo = o.chip.undo;
  o = await program({ name: 'upper lower' });
  ok('5: added again: "Those routines are already in your list." and nothing added', o.ok && !o.chip && !o.changed && o.say === 'Those routines are already in your list.' && routines.length === 5, o.say);
  ok('5: Undo deletes exactly the four it added', (await ulUndo()) === true && names().join() === 'Arms', names());
  ok('5: the same Undo again resolves false', (await ulUndo()) === false && names().join() === 'Arms');
  o = await program({ name: 'the upper lower program' });
  ok('5: by name', o.ok && routines.length === 5, o.say);
  routines.find((r) => r.name === 'Lean Bulk · Lower B').days = [6]; // moved on Routines since
  ok('5: Undo after one was changed: false, and all four stay', (await o.chip.undo()) === false && routines.length === 5, names());
  routines.splice(0, routines.length, ...routines.filter((r) => r.name === 'Arms'));
  o = await program({ name: 'upper lower' });
  routines.splice(routines.findIndex((r) => r.name === 'Lean Bulk · Upper B'), 1); // one deleted on Routines since
  ok('5: Undo after one was deleted: false (all or nothing), the rest stay', (await o.chip.undo()) === false && routines.length === 4, names());
  routines.splice(0, routines.length, ...routines.filter((r) => r.name === 'Arms'));
  o = await program({ name: 'full body' });
  ok('5: an unclear name asks which, in words', !o.ok && o.say === 'Which Full body program: two or three days a week?' && routines.length === 1, o.say);
  safe('which full body', o.say);
  o = await program({ name: 'full body three days a week' });
  ok('5: the days said pick it', o.ok && o.say === 'Added the Full body lean bulk program, three days a week: 3 routines.' && routines.length === 4, o.say);
  await o.chip.undo();
  o = await program({ name: 'twice a week full body' });
  ok('5: "twice a week"', o.ok && o.say === 'Added the Full body lean bulk program, two days a week: 2 routines.', o.say);
  await o.chip.undo();
  o = await program({ name: 'v taper' });
  ok('5: three of the same name: their days', !o.ok && o.say === 'Which V Taper Aesthetics program: three, four or five days a week?', o.say);
  safe('which v taper', o.say);
  o = await program({ name: 'upper' });
  ok('5: different names: the names', !o.ok && o.say === 'Which program: Upper Lower, Upper Lower Push Pull Legs or Upper body priority?', o.say);
  safe('which upper', o.say);
  o = await program({ name: 'PPL' });
  ok('5: "PPL" is push pull legs (six days)', o.ok && o.say === 'Added the Push Pull Legs lean bulk program, six days a week: 6 routines.', o.say);
  await o.chip.undo();
  o = await program({ name: 'four day' });
  ok('5: only the days: the programs with them', !o.ok && o.say === 'Which program: Upper Lower, PHUL Power Hypertrophy, Glutes and legs focus, Upper body priority or V Taper Aesthetics?', o.say);
  safe('which four day', o.say);
  o = await program({ name: 'couch to five k' });
  ok('5: no such program', !o.ok && o.say === "I can't find a lean bulk program called couch to five k." && routines.length === 1, o.say);
  o = await program({ name: 'lean bulk' });
  ok('5: no name beyond "lean bulk": asks for it', !o.ok && o.say === G.GYM_TEXT.programWhich, o.say);
  // Partly there: a day already in the list by name is skipped and said.
  routines.push({ id: store.nextId++, name: 'Lean Bulk · 2-Day Full Body A', days: [1], exerciseIds: [BENCH.id], targetSets: {}, isPreset: true, createdAt: 2 });
  o = await program({ targetId: 'lb-full-2' });
  ok('5: partly there: the rest added and the one there said', o.ok && o.say === 'Added the Full body lean bulk program, two days a week: 1 routine. One of its routines was already in your list.' && routines.length === 3, o.say);
  safe('program partly', o.say);
  ok('5: its Undo leaves the one that was there', (await o.chip.undo()) === true && names().join() === 'Arms,Lean Bulk · 2-Day Full Body A', names());
  const { addProgramToRoutines } = require('../../src/lib/leanBulk.ts');
  const ids = await addProgramToRoutines(LEAN_BULK_PROGRAMS.find((p) => p.id === 'lb-full-3'));
  ok('5: addProgramToRoutines returns the new routine ids', Array.isArray(ids) && ids.length === 3 && ids.every((id) => routines.some((r) => r.id === id)), ids);
  ok('5: and [] when there is nothing to add', JSON.stringify(await addProgramToRoutines(LEAN_BULK_PROGRAMS.find((p) => p.id === 'lb-full-3'))) === '[]');
  // Every program by its id: added whole, read back and titled echo-safe, and undone exactly.
  routines.splice(0, routines.length, ...routines.filter((r) => r.name === 'Arms'));
  for (const p of LEAN_BULK_PROGRAMS) {
    o = await program({ targetId: p.id });
    ok(`5: ${p.id}: all ${p.days.length} days added`, o.ok && o.changed && routines.length === 1 + p.days.length && !/[×/&—–+·]/.test(o.say), o.say);
    safe(`${p.id} read-back`, o.say);
    safe(`${p.id} chip title`, o.chip && o.chip.title);
    safe(`${p.id} Undone`, o.chip && `Undone: ${o.chip.title}.`);
    ok(`5: ${p.id}: its Undo leaves only what was there`, !!o.chip && (await o.chip.undo()) === true && names().join() === 'Arms', names());
  }

  done();
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
