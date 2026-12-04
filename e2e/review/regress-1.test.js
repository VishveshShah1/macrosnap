// regress-1: on Android the docked Hands-free bar sits over the Scan tab's shutter and its two side buttons.
//
// Drives the real src/lib/voiceMode.ts (with e2e/voicemode's fakes for mic, speech, planner and actions) to a docked
// hands-free session with one heard phrase, as e2e/voicemode/android.test.js does. Then it calls the real VoiceLayer
// (src/components/voice-mode.tsx) and the real Scan screen (src/app/(tabs)/scan.tsx) as plain functions with fake hooks,
// and works out, in dp above the bottom of the window, where the bar and the scan controls sit. Text is measured at
// fontSize x 1.2 and the Switch at 0 dp, so the bar's height is a lower bound.
//
// It passes once the bar is not drawn on /scan, or once the shutter, the notes button and the mic button sit clear
// above it. Gesture navigation (24 dp inset) and 3-button navigation (48 dp inset) are both checked.
//
// Run from macrosnap/: node e2e/unit.js e2e/review/regress-1.test.js
process.env.FAKE_OS = 'android';
const path = require('path');
const os = require('os');
const Module = require('module');

const ROOT = path.resolve(__dirname, '..', '..');
const SRC = path.join(ROOT, 'src');
const FAKES = path.join(ROOT, 'e2e', 'voicemode', 'fakes');
const W = require(path.join(FAKES, 'world.js'));
// e2e/unit.js writes this inert Proxy stub before it runs a test file.
const STUB = require(path.join(os.tmpdir(), 'macrosnap-unit-stub.js'));

const WINDOW = { width: 412, height: 915 }; // Pixel 9, dp
const INSETS = { top: 24, bottom: 24, left: 0, right: 0 };
const PATH = { current: '/' };
const today = new Date().toISOString().slice(0, 10);
const effectErrors = [];

/* ------------------------------------------------------------------ fake modules (kept in the require cache only) */

function virtual(name, exports) {
  const filename = path.join(__dirname, '.regress-1-virtual', `${name.replace(/[^\w.-]/g, '_')}.js`);
  const m = new Module(filename, null);
  m.filename = filename;
  m.paths = [];
  m.loaded = true;
  m.exports = exports;
  Module._cache[filename] = m;
  return filename;
}
// Unknown names fall back to the inert stub (APIs) or to a host component named after the key.
const orStub = (obj) => new Proxy(obj, { get: (t, k) => (k in t ? t[k] : STUB[k]) });
const orHost = (obj) => new Proxy(obj, { get: (t, k) => (k in t ? t[k] : typeof k === 'string' ? k : undefined) });

const FRAGMENT = Symbol.for('regress-1.fragment');
const runEffect = (fn) => {
  try {
    fn(); // cleanups are never run: each render is a fresh mount
  } catch (e) {
    effectErrors.push(e);
  }
};
const react = {
  useState: (init) => [typeof init === 'function' ? init() : init, () => {}],
  useReducer: (_r, init, f) => [f ? f(init) : init, () => {}],
  useRef: (init) => ({ current: init }),
  useMemo: (fn) => fn(),
  useCallback: (fn) => fn,
  useEffect: runEffect,
  useLayoutEffect: runEffect,
  useInsertionEffect: runEffect,
  useSyncExternalStore: (_subscribe, getSnapshot) => getSnapshot(),
  useContext: (ctx) => (ctx ? ctx._value : undefined),
  useId: () => ':r:',
  useTransition: () => [false, (fn) => fn()],
  useDeferredValue: (v) => v,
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
  constructor(v) {
    this.v = v;
  }
  setValue(v) {
    this.v = v;
  }
  interpolate() {
    return this;
  }
  addListener() {
    return '';
  }
  removeListener() {}
  removeAllListeners() {}
  stopAnimation() {}
}
const anim = () => ({ start: (cb) => cb && cb({ finished: true }), stop() {}, reset() {} });
const ABS = { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 };
const reactNative = orStub({
  Platform: { get OS() { return W.os; }, select: (o) => (W.os in o ? o[W.os] : 'native' in o ? o.native : o.default), Version: 36 },
  StyleSheet: { create: (s) => s, flatten: (s) => flat(s), compose: (a, b) => [a, b], hairlineWidth: 1, absoluteFill: ABS, absoluteFillObject: ABS },
  View: 'View', Text: 'Text', Pressable: 'Pressable', ScrollView: 'ScrollView', Switch: 'Switch', TextInput: 'TextInput',
  ActivityIndicator: 'ActivityIndicator', KeyboardAvoidingView: 'KeyboardAvoidingView', Image: 'Image', Modal: 'Modal',
  TouchableOpacity: 'TouchableOpacity', FlatList: 'FlatList',
  Animated: {
    Value: AValue, View: 'Animated.View', Text: 'Animated.Text', ScrollView: 'Animated.ScrollView',
    timing: anim, spring: anim, decay: anim, loop: anim, sequence: anim, parallel: anim, stagger: anim, delay: anim,
    event: () => () => {}, createAnimatedComponent: (c) => c,
  },
  Easing: { linear: (t) => t, quad: (t) => t, cubic: (t) => t, ease: (t) => t, in: (f) => f, out: (f) => f, inOut: (f) => f, bezier: () => (t) => t },
  AppState: { currentState: 'active', addEventListener: (_e, cb) => { W.appStateCb = cb; return { remove() {} }; } },
  BackHandler: { addEventListener: () => ({ remove() {} }) },
  Keyboard: { addListener: () => ({ remove() {} }), dismiss() {} },
  Dimensions: { get: () => ({ ...WINDOW }), addEventListener: () => ({ remove() {} }) },
  useWindowDimensions: () => ({ ...WINDOW, scale: 2.625, fontScale: 1 }),
  useColorScheme: () => 'dark',
  PanResponder: { create: () => ({ panHandlers: {} }) },
});
const router = {
  push: (h) => W.pushes.push(h), replace: (h) => W.pushes.push(`replace:${h}`), navigate: (h) => W.pushes.push(h),
  back: () => W.pushes.push('back'), canGoBack: () => false, setParams: () => {},
};
const APP = {
  profile: { age: 30, calorieTarget: 2200, proteinTarget: 150, carbTarget: 250, fatTarget: 70 },
  dbError: null, day: today, unit: 'kg', refresh: async () => {}, setUnit: async () => {}, setDay: () => {},
};

const BY_REQUEST = {
  react: virtual('react', react),
  'react/jsx-runtime': virtual('jsx-runtime', { jsx, jsxs: jsx, jsxDEV: jsx, Fragment: FRAGMENT }),
  'react-native': virtual('react-native', reactNative),
  'expo-router': virtual('expo-router', orStub({
    router, usePathname: () => PATH.current, useRouter: () => router, useFocusEffect: () => {},
    useLocalSearchParams: () => ({}), useGlobalSearchParams: () => ({}), useSegments: () => PATH.current.split('/').filter(Boolean),
  })),
  'react-native-safe-area-context': virtual('safe-area', orStub({
    useSafeAreaInsets: () => ({ ...INSETS }), SafeAreaView: 'SafeAreaView', SafeAreaProvider: 'SafeAreaProvider',
  })),
  'expo-camera': virtual('expo-camera', orStub({
    CameraView: 'CameraView', useCameraPermissions: () => [{ granted: true, status: 'granted', canAskAgain: true }, async () => ({ granted: true })],
  })),
  '@expo/vector-icons/Ionicons': virtual('ionicons', { __esModule: true, default: 'Ionicons' }),
  'react-native-svg': virtual('svg', orHost({ __esModule: true, default: 'Svg' })),
};
// App modules swapped out (by path under src/): the store, the database and the photo pipeline (none is used while drawing).
const SRC_FAKES = {
  'lib/store': virtual('store', { useApp: () => APP, AppProvider: 'AppProvider' }),
  'lib/db': virtual('db', { getCardioCaloriesForDay: async () => 0, getRoutines: async () => [] }),
  'lib/vision': virtual('vision', { analysePhoto: async () => { throw new Error('not in this test'); }, describeApiError: String, getModelSpec: () => ({ provider: 'gemini', label: 'Gemini' }) }),
  'lib/image': virtual('image', { prepareForVision: async (uri) => ({ uri, base64: '' }) }),
};
// The same swaps e2e/voicemode/harness.js makes for the controller.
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

/* ------------------------------------------------------------------ a tiny renderer and a bottom-up layout */

function flat(style) {
  if (!style) return {};
  if (typeof style === 'function') return flat(style({ pressed: false, hovered: false }));
  if (Array.isArray(style)) return Object.assign({}, ...style.map(flat));
  return typeof style === 'object' ? style : {};
}

/** Calls every function component, leaving a tree of host elements ({ type: 'View', props }). */
function expand(el) {
  if (el == null || typeof el === 'boolean') return null;
  if (typeof el === 'string' || typeof el === 'number') return el;
  if (Array.isArray(el)) return el.map(expand);
  if (typeof el !== 'object' || !('type' in el)) return null;
  if (typeof el.type === 'function') return expand(el.type({ ...el.props }));
  const children = el.props.children === undefined ? undefined : expand(el.props.children);
  return { type: el.type === FRAGMENT ? 'Fragment' : el.type, props: { ...el.props, children } };
}

const num = (...xs) => xs.find((x) => typeof x === 'number') ?? 0;
const padTop = (s) => num(s.paddingTop, s.paddingVertical, s.padding);
const padBottom = (s) => num(s.paddingBottom, s.paddingVertical, s.padding);
const borderTop = (s) => num(s.borderTopWidth, s.borderWidth);
const borderBottom = (s) => num(s.borderBottomWidth, s.borderWidth);
const mTop = (s) => num(s.marginTop, s.marginVertical, s.margin);
const mBottom = (s) => num(s.marginBottom, s.marginVertical, s.margin);

/** In-flow child elements (absolute ones are skipped; fragments are opened). */
function kids(el) {
  const out = [];
  const walk = (c) => {
    if (Array.isArray(c)) return c.forEach(walk);
    if (!c || typeof c !== 'object') return;
    if (c.type === 'Fragment') return walk(c.props.children);
    if (flat(c.props.style).position === 'absolute') return;
    out.push(c);
  };
  walk(el.props.children);
  return out;
}

/** Border-box height in dp (a lower bound: text at fontSize x 1.2, a Switch at 0). */
function measure(el) {
  const s = flat(el.props.style);
  if (typeof s.height === 'number') return s.height;
  if (el.type === 'Text') return Math.max(num(s.minHeight), s.lineHeight ?? (s.fontSize ?? 14) * 1.2);
  if (el.type === 'Ionicons') return el.props.size ?? 12;
  if (el.type === 'ActivityIndicator') return el.props.size === 'large' ? 36 : 20;
  if (el.type === 'Switch') return 0;
  if (el.type === 'Svg') return num(el.props.height);
  const ks = kids(el);
  const outer = (k) => measure(k) + mTop(flat(k.props.style)) + mBottom(flat(k.props.style));
  const content =
    s.flexDirection === 'row'
      ? Math.max(0, ...ks.map(outer))
      : ks.reduce((a, k) => a + outer(k), 0) + Math.max(0, ks.length - 1) * num(s.rowGap, s.gap);
  return Math.max(num(s.minHeight), content + padTop(s) + padBottom(s) + borderTop(s) + borderBottom(s));
}

/** Places `el` with its bottom edge `bottom` dp above the window's bottom; records every Pressable's extent. */
function place(el, bottom, out) {
  const s = flat(el.props.style);
  const h = measure(el);
  if (el.type === 'Pressable') out.push({ el, bottom, top: bottom + h, label: el.props.accessibilityLabel ?? null, size: `${num(s.width)}x${h}` });
  if (el.type === 'Text') return;
  const ks = kids(el);
  const inner = bottom + padBottom(s) + borderBottom(s);
  if (s.flexDirection === 'row') {
    const contentH = h - padTop(s) - padBottom(s) - borderTop(s) - borderBottom(s);
    for (const k of ks) {
      const kst = flat(k.props.style);
      const kOuter = measure(k) + mTop(kst) + mBottom(kst);
      const align = kst.alignSelf ?? s.alignItems ?? 'stretch';
      const kb = align === 'center' ? inner + (contentH - kOuter) / 2 : align === 'flex-end' ? inner : inner + contentH - kOuter;
      place(k, kb + mBottom(kst), out);
    }
    return;
  }
  let cursor = inner;
  ks.slice().reverse().forEach((k, i) => {
    const kst = flat(k.props.style);
    if (i) cursor += num(s.rowGap, s.gap);
    cursor += mBottom(kst);
    place(k, cursor, out);
    cursor += measure(k) + mTop(kst);
  });
}

function find(el, pred) {
  if (Array.isArray(el)) {
    for (const c of el) {
      const r = find(c, pred);
      if (r) return r;
    }
    return null;
  }
  if (!el || typeof el !== 'object') return null;
  if (pred(el)) return el;
  return find(el.props.children, pred);
}

/** The Scan screen's controls: the last in-flow block of its SafeAreaView sits on the bottom inset. */
function scanControls(tree) {
  const safe = find(tree, (e) => e.type === 'SafeAreaView');
  if (!safe) return null;
  const s = flat(safe.props.style);
  const edges = safe.props.edges ?? ['top', 'bottom', 'left', 'right'];
  const block = kids(safe).at(-1);
  const out = [];
  place(block, (edges.includes('bottom') ? INSETS.bottom : 0) + padBottom(s) + borderBottom(s) + mBottom(flat(block.props.style)), out);
  return out;
}

/* ------------------------------------------------------------------ the check */

let pass = 0;
let fail = 0;
const ok = (name, cond, failDetail) => {
  if (cond) pass++;
  else fail++;
  console.log(cond ? 'ok  ' : 'FAIL', name, cond || failDetail === undefined ? '' : failDetail);
};
const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));
async function waitFor(cond, ms = 5000) {
  const t0 = Date.now();
  while (!cond()) {
    if (Date.now() - t0 > ms) return false;
    await tick(5);
  }
  return true;
}
const r1 = (n) => Math.round(n * 10) / 10;

(async () => {
  const V = require(path.join(SRC, 'lib', 'voiceMode.ts'));
  V.setVoiceBridge({
    profile: APP.profile,
    targets: { calories: 2200, protein: 150, carbs: 250, fat: 70, notes: [], trainingDay: null, addedBack: 0 },
    unit: 'kg', day: today, pathname: '/', refresh: async () => {}, setUnit: async () => {}, setDay: () => {},
  });

  // Today tab: open voice, switch Hands-free on (the sheet folds into the bar), say one thing.
  V.openVoice({ source: 'bubble' });
  await waitFor(() => W.sessions.length === 1);
  V.setHandsFree(true);
  W.plans.push({ say: 'Chicken and rice would fit what you have left.', actions: [], notes: [] });
  const n = W.sessions.length;
  W.busy = null;
  W.sessions[n - 1].cb.onEnd('what should I eat tonight', 'done');
  await waitFor(() => W.sessions.length === n + 1); // hands-free listens again
  const st = V.useVoiceModeView();
  ok('setup: hands-free docked with a heard phrase, listening again', st.open && st.docked && st.handsFree && st.turns.some((t) => t.role === 'user') && W.planCalls.length === 1, JSON.stringify({ docked: st.docked, handsFree: st.handsFree, phase: st.phase, turns: st.turns.length, plans: W.planCalls.length }));

  const { VoiceLayer } = require(path.join(SRC, 'components', 'voice-mode.tsx'));
  const ScanScreen = require(path.join(SRC, 'app', '(tabs)', 'scan.tsx')).default;

  // Control: on Today the fakes draw the docked bar (so "no bar" on /scan below means the route hides it).
  const onToday = expand(VoiceLayer({}));
  ok("control: the docked bar is drawn on Today ('Open voice assistant')", !!find(onToday, (e) => e.type === 'Pressable' && e.props.accessibilityLabel === 'Open voice assistant'));

  // Then the person taps the Scan tab to photograph a meal.
  PATH.current = '/scan';
  V.setVoiceRoute('/scan');

  for (const inset of [24, 48]) {
    INSETS.bottom = inset;
    const tag = `[${inset} dp nav inset]`;
    const bar = expand(VoiceLayer({}));
    if (!bar) {
      ok(`${tag} shutter centre is not under the docked bar (no bar on /scan)`, true);
      ok(`${tag} notes, shutter and mic buttons are clear of the docked bar (no bar on /scan)`, true);
      continue;
    }
    const bs = flat(bar.props.style);
    const barH = measure(bar);
    const barBottom = typeof bs.bottom === 'number' ? bs.bottom : WINDOW.height - num(bs.top) - barH;
    const barTop = barBottom + barH;
    const inBar = [];
    place(bar, barBottom, inBar);

    // The bar publishes its room in an effect; a fix that pads the scan controls by it reads it while drawing.
    const controls = scanControls(expand(ScanScreen())) ?? [];
    const shutter = controls.reduce((a, c) => (!a || c.top - c.bottom > a.top - a.bottom ? c : a), null);
    const under = (c) => c.bottom < barTop && c.top > barBottom;
    const centre = shutter ? (shutter.bottom + shutter.top) / 2 : NaN;
    const hit = inBar.find((p) => p.label === 'Open voice assistant' && centre >= p.bottom && centre <= p.top);
    console.log(`     ${tag} bar ${r1(barBottom)}-${r1(barTop)} dp; ` + controls.map((c) => `${c.label ?? c.size} ${r1(c.bottom)}-${r1(c.top)}`).join(', ') + (hit ? `; a tap on the shutter centre (${r1(centre)}) lands on 'Open voice assistant'` : ''));
    ok(`${tag} shutter centre is not under the docked bar`, !!shutter && !(centre > barBottom && centre < barTop), shutter ? `centre ${r1(centre)} inside bar ${r1(barBottom)}-${r1(barTop)}` : 'shutter not found');
    const covered = controls.filter(under);
    ok(`${tag} notes, shutter and mic buttons are clear of the docked bar`, controls.length >= 3 && covered.length === 0, `${covered.length} of ${controls.length} under the bar: ${covered.map((c) => c.label ?? c.size).join(', ')}`);
  }

  if (effectErrors.length) console.log(`     (${effectErrors.length} effect(s) threw while drawing: ${effectErrors.map((e) => e.message).join('; ')})`);
  console.log(`${pass}/${pass + fail} passed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.log('FAIL crashed:', e && e.stack ? e.stack : e);
  console.log(`${pass}/${pass + fail + 1} passed`);
  process.exit(1);
});
