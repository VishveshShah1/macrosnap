// Known item (fix pass 2026-11-27): the GLP-1 screen's loader ran again on every data-version bump (a voice change
// under the sheet) and reset a half-typed dose and the chosen injection site. The lists must still reload; the form
// is filled only on the first load, a fresh focus, or after logging a dose.
// Renders the real src/app/glp1.tsx with a small hook runtime (state, refs and callbacks persist across renders, and
// useFocusEffect re-runs when its callback changes, as expo-router's does), the real dataVersion.ts and faked libs.
// Run from macrosnap/:  node e2e/unit.js e2e/review/glp1-dose-field.test.js
const path = require('path');
const os = require('os');
const Module = require('module');

const SRC = path.resolve(__dirname, '..', '..', 'src');
// e2e/unit.js writes this inert Proxy stub before it runs a test file.
const STUB = require(path.join(os.tmpdir(), 'macrosnap-unit-stub.js'));

/* ------------------------------------------------------------------ a tiny hook runtime */
let slots = [];
let at = 0;
let dirty = false;
const same = (a, b) => !!a && !!b && a.length === b.length && a.every((x, i) => Object.is(x, b[i]));
const react = {
  useState(init) {
    const i = at++;
    if (!(i in slots)) slots[i] = { v: typeof init === 'function' ? init() : init };
    const s = slots[i];
    return [s.v, (next) => { s.v = typeof next === 'function' ? next(s.v) : next; dirty = true; }];
  },
  useRef(init) {
    const i = at++;
    if (!(i in slots)) slots[i] = { current: init };
    return slots[i];
  },
  useCallback(fn, deps) {
    const i = at++;
    if (slots[i] && same(slots[i].deps, deps)) return slots[i].fn;
    slots[i] = { fn, deps };
    return fn;
  },
  useMemo(fn, deps) {
    const i = at++;
    if (slots[i] && same(slots[i].deps, deps)) return slots[i].v;
    slots[i] = { v: fn(), deps };
    return slots[i].v;
  },
  useSyncExternalStore(subscribe, get) {
    const i = at++;
    if (!(i in slots)) {
      slots[i] = {};
      subscribe(() => { dirty = true; });
    }
    return get();
  },
  useEffect() {},
  useLayoutEffect() {},
};
react.default = react;
const FRAGMENT = Symbol('fragment');
const jsx = (type, props, key) => ({ type, props: props || {}, key });

// expo-router's useFocusEffect: the effect re-runs (after the old cleanup) whenever its callback changes while focused;
// blur runs every cleanup, focus runs every effect again.
let focused = true;
let fx = [];
let fxAt = 0;
function useFocusEffect(effect) {
  const i = fxAt++;
  const s = fx[i] || (fx[i] = { effect: null, cleanup: undefined });
  if (s.effect === effect) return;
  if (s.cleanup) s.cleanup();
  s.cleanup = undefined;
  s.effect = effect;
  if (focused) s.cleanup = effect() || undefined;
}
const blur = () => {
  focused = false;
  for (const s of fx) {
    if (s.cleanup) s.cleanup();
    s.cleanup = undefined;
  }
};
const focus = () => {
  focused = true;
  for (const s of fx) s.cleanup = s.effect() || undefined;
};

/* ------------------------------------------------------------------ faked modules */
const reads = { doses: 0 };
const logged = [];
const settings = { enabled: true, medication: 'semaglutide', doseMg: 1, doseDay: 1, doseMinutes: 540, startDay: '2026-11-01' };
const SITES = [{ id: 'thigh-l', label: 'Left thigh' }, { id: 'thigh-r', label: 'Right thigh' }, { id: 'belly', label: 'Belly' }];
const host = (names) => Object.fromEntries(names.map((n) => [n, n]));
const fakes = {
  react,
  'react/jsx-runtime': { jsx, jsxs: jsx, Fragment: FRAGMENT },
  'react-native': host(['Pressable', 'Text', 'TextInput', 'View']),
  'expo-router': { useFocusEffect },
  '@expo/vector-icons/Ionicons': { __esModule: true, default: 'Ionicons' },
  '@/components/kit': host(['Banner', 'Button', 'Card', 'Chip', 'H2', 'Muted', 'Row', 'Screen']),
  '@/lib/confirm': { confirmDestructive: (_t, _m, _b, run) => run() },
  '@/lib/glp1': {
    GLP1_MEDS: [],
    SEVERITY: ['None', 'Mild'],
    SIDE_EFFECTS: [],
    SITES,
    deleteDose: async () => {},
    getDoses: async () => (reads.doses++, logged.map((d, i) => ({ id: i + 1, ...d }))),
    getGlp1Settings: async () => ({ ...settings }),
    getSideEffectsForDay: async () => ({}),
    logDose: async (d) => { logged.push({ day: '2026-11-27', timestamp: Date.now(), note: '', ...d }); return logged.length; },
    medById: () => ({ id: 'semaglutide', label: 'Semaglutide injection', injection: true, frequency: 'weekly' }),
    nextDose: () => ({ daysAway: 3, due: new Date() }),
    setGlp1Settings: async (s) => Object.assign(settings, s),
    setSideEffect: async () => {},
    siteLabel: (id) => id,
    // The next site in the rotation: the first one not used by the newest dose.
    suggestSite: (doses) => (doses.length && doses[doses.length - 1].site === 'thigh-l' ? 'thigh-r' : 'thigh-l'),
    treatmentWeek: () => 2,
    weightSinceStart: async () => null,
  },
  '@/lib/remindersCore': { getReminderPrefs: async () => ({ glp1Dose: false }), saveReminderPrefs: async () => {}, WEEKDAYS: ['Mon'], formatMinutes: () => '9:00 AM' },
  '@/lib/reminders': { ensurePermission: async () => true, remindersSupported: true, rescheduleAll: async () => 0 },
  '@/lib/store': { useApp: () => ({ unit: 'kg', profile: null, log: null, day: '2026-11-27' }) },
  '@/lib/theme': { RADIUS: { md: 8, pill: 99 }, SPACE: { xs: 2, sm: 4, md: 8, lg: 12 }, useTheme: () => new Proxy({}, { get: () => '#000' }) },
  '@/lib/units': { formatWeight: (kg) => `${kg} kg` },
};
const resolve0 = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (request in fakes) {
    const f = path.join(__dirname, '.glp1-dose-field-virtual', `${request.replace(/[^\w.-]/g, '_')}.js`);
    if (!require.cache[f]) require.cache[f] = { id: f, filename: f, loaded: true, exports: fakes[request], children: [], paths: [] };
    return f;
  }
  return resolve0.call(this, request, parent, ...rest);
};
void STUB;

const Glp1Screen = require(path.join(SRC, 'app', 'glp1.tsx')).default;
const { bumpDataVersion } = require(path.join(SRC, 'lib', 'dataVersion.ts'));

/* ------------------------------------------------------------------ driving it */
let tree = null;
function render() {
  dirty = false;
  at = 0;
  fxAt = 0;
  tree = Glp1Screen();
}
async function settle() {
  for (let k = 0; k < 50; k++) {
    await new Promise((r) => setTimeout(r, 0));
    if (dirty) render();
    else if (k > 3) return;
  }
}
function find(node, test, out = []) {
  if (Array.isArray(node)) node.forEach((n) => find(n, test, out));
  else if (node && typeof node === 'object' && 'props' in node) {
    if (test(node)) out.push(node);
    find(node.props.children, test, out);
  }
  return out;
}
const doseInput = () => find(tree, (n) => n.type === 'TextInput' && n.props.accessibilityLabel === 'Dose in milligrams')[0];
const siteChips = () => find(tree, (n) => n.type === 'Chip' && SITES.some((s) => String(n.props.label).startsWith(s.label)));
const selectedSite = () => {
  const chip = siteChips().find((c) => c.props.selected);
  return chip ? SITES.find((s) => String(chip.props.label).startsWith(s.label)).id : null;
};

let pass = 0;
let fail = 0;
const ok = (name, cond, detail) => {
  if (cond) pass++;
  else {
    fail++;
    console.log(`FAIL ${name}${detail === undefined ? '' : ' ' + JSON.stringify(detail)}`);
  }
};

(async () => {
  render();
  await settle();
  ok('first load fills the dose from settings', doseInput()?.props.value === '1', doseInput()?.props.value);
  ok('first load picks the suggested site', selectedSite() === 'thigh-l', selectedSite());

  // The person starts typing a new dose and picks another site.
  doseInput().props.onChangeText('2.');
  siteChips().find((c) => String(c.props.label).startsWith('Belly')).props.onPress();
  render();
  ok('typing shows in the field', doseInput()?.props.value === '2.' && selectedSite() === 'belly', [doseInput()?.props.value, selectedSite()]);

  // A voice change under the sheet bumps the data version: the lists reload, the form stays as typed.
  const before = reads.doses;
  bumpDataVersion();
  render();
  await settle();
  ok('a data-version bump reloads the lists', reads.doses > before, { before, after: reads.doses });
  ok('a data-version bump keeps the half-typed dose', doseInput()?.props.value === '2.', doseInput()?.props.value);
  ok('a data-version bump keeps the chosen site', selectedSite() === 'belly', selectedSite());

  // Leaving the screen and coming back fills the form afresh.
  blur();
  focus();
  await settle();
  ok('a fresh focus fills the form again', doseInput()?.props.value === '1' && selectedSite() === 'thigh-l', [doseInput()?.props.value, selectedSite()]);

  // Logging a dose refills the form: the dose just logged and the next site in the rotation.
  doseInput().props.onChangeText('2.5');
  render();
  find(tree, (n) => n.type === 'Button' && n.props.title === 'Log dose')[0].props.onPress();
  await settle();
  ok('the dose is logged as typed', logged.length === 1 && logged[0].doseMg === 2.5 && logged[0].site === 'thigh-l', logged);
  ok('after logging, the form shows that dose and the next site', doseInput()?.props.value === '2.5' && selectedSite() === 'thigh-r', [doseInput()?.props.value, selectedSite()]);

  console.log(`${pass}/${pass + fail} passed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
