// Review check writes-6: a "Try saying" example chip must never send a request that writes made-up data ("I weigh 72.4"
// replacing today's weigh-in, "Log 500 ml of water", "Log my usual oats", "Start push day"). Examples that change
// nothing (questions, screen opens) may be sent; the writing ones only fill the typed box.
//
// Drives the real src/lib/voiceMode.ts (e2e/voicemode fakes for mic, speech, planner and actions) and calls the real
// VoiceLayer (src/components/voice-mode.tsx) as plain functions with fake hooks, as e2e/review/regress-1.test.js does;
// then presses each chip and looks at what reached the planner.
// Run from macrosnap/: node e2e/unit.js e2e/review/writes-6.test.js
process.env.FAKE_OS = process.env.FAKE_OS || 'web';
const path = require('path');
const os = require('os');
const Module = require('module');

const ROOT = path.resolve(__dirname, '..', '..');
const SRC = path.join(ROOT, 'src');
const FAKES = path.join(ROOT, 'e2e', 'voicemode', 'fakes');
const W = require(path.join(FAKES, 'world.js'));
const STUB = require(path.join(os.tmpdir(), 'macrosnap-unit-stub.js')); // written by e2e/unit.js
const today = new Date().toISOString().slice(0, 10);

/* ------------------------------------------------------------------ fake modules (require cache only) */

function virtual(name, exports) {
  const filename = path.join(__dirname, '.writes-6-virtual', `${name.replace(/[^\w.-]/g, '_')}.js`);
  const m = new Module(filename, null);
  m.filename = filename;
  m.paths = [];
  m.loaded = true;
  m.exports = exports;
  Module._cache[filename] = m;
  return filename;
}
const orStub = (obj) => new Proxy(obj, { get: (t, k) => (k in t ? t[k] : STUB[k]) });
const orHost = (obj) => new Proxy(obj, { get: (t, k) => (k in t ? t[k] : typeof k === 'string' ? k : undefined) });

const FRAGMENT = Symbol.for('writes-6.fragment');
const react = {
  useState: (init) => [typeof init === 'function' ? init() : init, () => {}],
  useReducer: (_r, init, f) => [f ? f(init) : init, () => {}],
  useRef: (init) => ({ current: init }),
  useMemo: (fn) => fn(),
  useCallback: (fn) => fn,
  useEffect: () => {}, // nothing needs to run while drawing
  useLayoutEffect: () => {},
  useInsertionEffect: () => {},
  useSyncExternalStore: (_subscribe, getSnapshot) => getSnapshot(),
  useContext: (ctx) => (ctx ? ctx._value : undefined),
  useId: () => ':r:',
  createContext: (v) => ({ _value: v, Provider: 'Provider', Consumer: 'Consumer' }),
  memo: (c) => c,
  forwardRef: (render) => (props) => render(props, null),
  createElement: (type, props, ...children) => ({ type, props: { ...(props || {}), ...(children.length ? { children: children.length === 1 ? children[0] : children } : {}) } }),
  isValidElement: (x) => !!x && typeof x === 'object' && 'type' in x && 'props' in x,
  Fragment: FRAGMENT,
};
react.default = react;
const jsx = (type, props, key) => ({ type, props: props || {}, key });

class AValue {
  constructor(v) { this.v = v; }
  setValue(v) { this.v = v; }
  interpolate() { return this; }
  addListener() { return ''; }
  removeListener() {}
  removeAllListeners() {}
  stopAnimation() {}
}
const anim = () => ({ start: (cb) => cb && cb({ finished: true }), stop() {}, reset() {} });
const ABS = { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 };
const reactNative = orStub({
  Platform: { get OS() { return W.os; }, select: (o) => (W.os in o ? o[W.os] : 'native' in o ? o.native : o.default) },
  StyleSheet: { create: (s) => s, flatten: (s) => s, compose: (a, b) => [a, b], hairlineWidth: 1, absoluteFill: ABS, absoluteFillObject: ABS },
  View: 'View', Text: 'Text', Pressable: 'Pressable', ScrollView: 'ScrollView', Switch: 'Switch', TextInput: 'TextInput',
  ActivityIndicator: 'ActivityIndicator',
  Animated: { Value: AValue, View: 'Animated.View', timing: anim, spring: anim, loop: anim, sequence: anim, createAnimatedComponent: (c) => c },
  Easing: { linear: (t) => t, quad: (t) => t, in: (f) => f, out: (f) => f, inOut: (f) => f },
  AppState: { currentState: 'active', addEventListener: (_e, cb) => { W.appStateCb = cb; return { remove() {} }; } },
  BackHandler: { addEventListener: () => ({ remove() {} }) },
  Keyboard: { addListener: () => ({ remove() {} }), dismiss() {} },
  useWindowDimensions: () => ({ width: 412, height: 915, scale: 2.625, fontScale: 1 }),
  useColorScheme: () => 'dark',
});
const router = { push: (h) => W.pushes.push(h), replace: (h) => W.pushes.push(`replace:${h}`), back() {}, canGoBack: () => false };
const APP = {
  profile: { age: 30, calorieTarget: 2200, proteinTarget: 150, carbTarget: 250, fatTarget: 70 },
  dbError: null, day: today, unit: 'kg', refresh: async () => {}, setUnit: async () => {}, setDay: () => {},
};
const BY_REQUEST = {
  react: virtual('react', react),
  'react/jsx-runtime': virtual('jsx-runtime', { jsx, jsxs: jsx, jsxDEV: jsx, Fragment: FRAGMENT }),
  'react-native': virtual('react-native', reactNative),
  'expo-router': virtual('expo-router', orStub({ router, usePathname: () => '/', useRouter: () => router, useFocusEffect: () => {} })),
  'react-native-safe-area-context': virtual('safe-area', orStub({ useSafeAreaInsets: () => ({ top: 24, bottom: 24, left: 0, right: 0 }), SafeAreaView: 'SafeAreaView' })),
  '@expo/vector-icons/Ionicons': virtual('ionicons', { __esModule: true, default: 'Ionicons' }),
  'react-native-svg': virtual('svg', orHost({ __esModule: true, default: 'Svg' })),
};
const SRC_FAKES = {
  'lib/store': virtual('store', { useApp: () => APP }),
  'lib/db': virtual('db', { getCardioCaloriesForDay: async () => 0, getRoutines: async () => [] }),
};
const LIB_FAKES = { voice: 'voice.js', speech: 'speech.js', assistant: 'assistant.js', assistantActions: 'assistantActions.js' };
const MISC = ['aiReady', 'dataVersion', 'guards', 'keepAwake', 'kv', 'restAlert', 'settings', 'workout'];
const prevResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (Object.prototype.hasOwnProperty.call(BY_REQUEST, request)) return BY_REQUEST[request];
  const out = prevResolve.call(this, request, parent, ...rest);
  const rel = path.relative(SRC, out).replace(/\.(ts|tsx)$/, '').split(path.sep).join('/');
  if (SRC_FAKES[rel]) return SRC_FAKES[rel];
  if (rel.startsWith('lib/')) {
    const name = rel.slice(4);
    if (LIB_FAKES[name]) return path.join(FAKES, LIB_FAKES[name]);
    if (MISC.includes(name)) return path.join(FAKES, 'misc.js');
  }
  return out;
};

/* ------------------------------------------------------------------ a tiny renderer */

/** Calls every function component, leaving a tree of host elements. */
function expand(el) {
  if (el == null || typeof el === 'boolean') return null;
  if (typeof el === 'string' || typeof el === 'number') return el;
  if (Array.isArray(el)) return el.map(expand);
  if (typeof el !== 'object' || !('type' in el)) return null;
  if (typeof el.type === 'function') return expand(el.type({ ...el.props }));
  const children = el.props.children === undefined ? undefined : expand(el.props.children);
  return { type: el.type === FRAGMENT ? 'Fragment' : el.type, props: { ...el.props, children } };
}
const textOf = (el) => (el == null || typeof el === 'boolean' ? '' : typeof el === 'string' || typeof el === 'number' ? String(el) : Array.isArray(el) ? el.map(textOf).join('') : textOf(el.props && el.props.children));
function findAll(el, pred, out = []) {
  if (Array.isArray(el)) {
    el.forEach((c) => findAll(c, pred, out));
    return out;
  }
  if (!el || typeof el !== 'object') return out;
  if (pred(el)) out.push(el);
  findAll(el.props.children, pred, out);
  return out;
}

/* ------------------------------------------------------------------ the check */

let pass = 0;
let fail = 0;
const ok = (name, cond, extra) => {
  if (cond) pass++;
  else {
    fail++;
    console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra));
  }
};
const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));
async function waitFor(cond, ms = 4000) {
  const t0 = Date.now();
  while (!cond()) {
    if (Date.now() - t0 > ms) return false;
    await tick(5);
  }
  return true;
}

// Requests that would write: a weigh-in, water, a saved meal, a workout.
const WRITES = /\b(weigh|log|start|add)\b/i;

(async () => {
  const V = require(path.join(SRC, 'lib', 'voiceMode.ts'));
  const { VoiceLayer } = require(path.join(SRC, 'components', 'voice-mode.tsx'));
  V.setVoiceBridge({ profile: APP.profile, targets: { calories: 2200, protein: 150, carbs: 250, fat: 70, notes: [], trainingDay: null, addedBack: 0 }, unit: 'kg', day: today, pathname: '/', refresh: async () => {}, setUnit: async () => {}, setDay: () => {} });
  W.execImpl = () => ({ ok: true, say: 'Done.' });

  const chipsNow = () => findAll(expand(VoiceLayer({})), (e) => e.type === 'Pressable' && e.props.accessibilityRole === 'button' && typeof e.props.onPress === 'function' && !e.props.accessibilityLabel);

  async function freshSheet(typing) {
    V.closeVoice();
    await tick(5);
    W.plans.length = 0;
    V.openVoice({ source: 'bubble' });
    await tick(5);
    if (typing) V.startTyping();
  }

  for (const view of ['first view', 'conversation view (typing)']) {
    const typing = view !== 'first view';
    await freshSheet(typing);
    const labels = chipsNow().map((c) => textOf(c.props.children));
    ok(`${view}: the "Try saying" chips are drawn`, labels.length >= 3, labels);
    for (const label of labels) {
      await freshSheet(typing);
      const chip = chipsNow().find((c) => textOf(c.props.children) === label);
      W.plans.push({ say: 'Here you go.', actions: [], notes: [] });
      const plans = W.planCalls.length;
      chip.props.onPress();
      await waitFor(() => W.planCalls.length > plans, 300);
      const sent = W.planCalls.slice(plans).map((c) => c.input.utterance);
      if (WRITES.test(label)) {
        ok(`${view}: "${label}" is not sent (it would write)`, sent.length === 0 && !V.useVoiceModeView().turns.some((t) => t.role === 'user'), { sent });
        ok(`${view}: "${label}" opens the typed box instead`, V.useVoiceModeView().typing === true);
      } else {
        ok(`${view}: "${label}" (changes nothing) is sent as a typed request`, sent.length === 1 && sent[0] === label, { sent });
      }
      await waitFor(() => V.useVoiceModeView().phase !== 'thinking' && V.useVoiceModeView().phase !== 'speaking', 3000);
    }
  }
  ok('no example sent a weigh-in, water, meal or workout request', !W.planCalls.some((c) => WRITES.test(c.input.utterance)), W.planCalls.map((c) => c.input.utterance));

  V.closeVoice();
  console.log(`${pass}/${pass + fail} passed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.log('FAIL crashed:', e && e.stack ? e.stack : e);
  process.exit(1);
});
