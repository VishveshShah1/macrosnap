// Review check joins-3, the Log sets screen's half: the REAL src/app/log-exercise.tsx handle parses a spoken set in the
// unit the voice assistant passes (logSpoken's third parameter), not in the unit the screen last rendered with. After
// "switch to pounds" earlier in the same plan the screen still shows kg, so "135 for 10" must save 61.2 kg with a
// label in pounds. Without a unit (Say your set) the screen's own unit is kept.
//
// StrengthPanel is called once as a plain function with inert hooks (state = its initial values; useFocusEffect runs,
// which is where the panel registers its handle in voiceRegistry), then the registered handle is driven. Saving goes
// through the real gymActions.logSetFor with joins-gym.js's in-memory db.
// Run from macrosnap/:  node e2e/unit.js e2e/review/joins-3-screen.test.js
process.env.FAKE_OS = 'web';
const fs = require('fs');
const path = require('path');
const Module = require('module');
const { H, R, M, db, store, dayKey } = require('./joins-gym.js');
const { ok, done } = H;

const SRC = path.resolve(__dirname, '..', '..', 'src');
const SCREEN = path.join(SRC, 'app', 'log-exercise.tsx');

// Inert hooks for one plain call of the component.
Object.assign(require('../voicemode/fakes/react.js'), {
  useState: (init) => [typeof init === 'function' ? init() : init, () => {}],
  useRef: (init) => ({ current: init }),
  useCallback: (fn) => fn,
  useMemo: (fn) => fn(),
  useEffect: () => {},
});
const host = new Proxy({}, { get: (_t, k) => (typeof k === 'string' ? k : undefined) });
Object.assign(require('../voicemode/fakes/react-native.js'), { StyleSheet: { create: (s) => s, absoluteFill: {} }, Pressable: 'Pressable', Text: 'Text', TextInput: 'TextInput', View: 'View' });
const routerFake = require('../voicemode/fakes/expo-router.js');
Object.assign(routerFake, { useFocusEffect: (cb) => { cb(); }, useLocalSearchParams: () => ({}), useRouter: () => routerFake.router });
// What the rest of the screen needs at load time and in this render; the fakes db lacks for its reload.
Object.assign(M, { BAR: { kg: 20, lb: 45 }, platesPerSide: () => ({ plates: [], rest: 0 }), suggestNext: () => null });
Object.assign(db, { getExercisePRHistory: async () => [], getTargetSetsFor: async () => null });

const virtual = (name, exports) => {
  const f = `/virtual-joins-3-screen/${name}.js`;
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
const prev = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (parent && parent.filename === SCREEN && VIRTUAL[request]) return VIRTUAL[request];
  return prev.call(this, request, parent, ...rest);
};
// The panel isn't exported: transpile the screen as e2e/unit.js does, plus one export for this check.
const tsx = require.extensions['.tsx'];
require.extensions['.tsx'] = (m, filename) => {
  if (filename !== SCREEN) return tsx(m, filename);
  const ts = require('typescript');
  const src = `${fs.readFileSync(filename, 'utf8')}\nexport const __test = { StrengthPanel };\n`;
  const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } });
  m._compile(out.outputText, filename);
};

const LB = 1 / 2.20462;
const near = (kg, want) => kg != null && Math.abs(kg - want) < 0.1;
const today = dayKey();
const BENCH = { id: 1, name: 'Machine Chest Press', kind: 'weight', muscleGroup: 'chest', equipment: 'machine' };
store.exercises = [BENCH];

(async () => {
  const { __test } = require(SCREEN);
  // The screen rendered in kg.
  __test.StrengthPanel({ exercise: BENCH, day: today, unit: 'kg', setUnit: async () => {} });
  const handle = R.getExerciseScreen();
  ok('setup: the panel registered its handle', !!handle && handle.exerciseId === BENCH.id, { handle: !!handle });

  // The assistant switched to pounds a moment ago and passes it; the panel hasn't re-rendered.
  let r = await handle.logSpoken('135 for 10', null, 'lb');
  let set = store.sets[store.sets.length - 1];
  ok('logSpoken with unit lb on a screen still in kg saves 135 lb (61.2 kg)', r.ok && !!set && near(set.weightKg, 135 * LB), { r, savedKg: set && set.weightKg });
  ok('and labels it in pounds', r.ok && /\blb\b/.test(r.label) && !/\bkg\b/.test(r.label), { label: r.label });

  // Say your set (no unit given) keeps the screen's own unit.
  r = await handle.logSpoken('80 for 8');
  set = store.sets[store.sets.length - 1];
  ok('without a unit it parses in the screen\'s unit (80 kg)', r.ok && near(set.weightKg, 80) && /\bkg\b/.test(r.label), { r, savedKg: set && set.weightKg });
  done();
})().catch((e) => { console.log('HARNESS ERROR', e && e.stack); process.exit(2); });
