// Home-screen widgets, built the way the phone builds them: react-native-android-widget's own buildWidgetTree (the
// step that turns the JSX into what Android draws) runs on each widget with real-looking numbers and with none.
// On 2026-11-28 the Calories widget showed "Open MacroSnap to set up" with a profile in place: buildWidgetTree calls
// each element's type as a function, a <>…</> fragment's type is a symbol, so the real-numbers tree threw, and the
// handler's catch drew the null state. Release builds don't log it, so this is the only place it shows.
const fs = require('fs');
const path = require('path');
const Module = require('module');

const LIB = path.join(__dirname, '..', '..', 'node_modules', 'react-native-android-widget', 'lib', 'commonjs');
const SHIM = path.join(require('os').tmpdir(), 'macrosnap-widget-shim.js');
fs.writeFileSync(
  SHIM,
  `module.exports = { FlexWidget: require(${JSON.stringify(path.join(LIB, 'widgets', 'FlexWidget.js'))}).FlexWidget,
    TextWidget: require(${JSON.stringify(path.join(LIB, 'widgets', 'TextWidget.js'))}).TextWidget };`,
);
// unit.js stubs every react-native-* package; the widget files need the real widget primitives.
const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
  if (request === 'react-native-android-widget') return SHIM;
  return resolve.call(this, request, ...rest);
};
const { jsx } = require('react/jsx-runtime');
const { buildWidgetTree } = require(path.join(LIB, 'api', 'build-widget-tree.js'));
const { CaloriesWidget } = require('../../src/widget/CaloriesWidget.tsx');
const { GymWidget } = require('../../src/widget/GymWidget.tsx');

let pass = 0;
let fail = 0;
const texts = (t) => (t.type === 'TextWidget' ? [t.props.text] : []).concat(...(t.children ?? []).map(texts));
const check = (name, element, want) => {
  let tree;
  try {
    tree = buildWidgetTree(element);
  } catch (e) {
    fail++;
    console.log(`FAIL ${name}: buildWidgetTree threw ${e.message}`);
    return;
  }
  const shown = texts(tree);
  const missing = want.filter((w) => !shown.some((s) => String(s).includes(w)));
  if (missing.length) {
    fail++;
    console.log(`FAIL ${name}: missing ${JSON.stringify(missing)} in ${JSON.stringify(shown)}`);
  } else {
    pass++;
    console.log(`PASS ${name}`);
  }
};

const day = { left: 640, eaten: 1460, target: 2100, protein: 92, proteinTarget: 150, carbs: 160, carbTarget: 240, fat: 48, fatTarget: 70 };
check('Calories widget with today\'s numbers', jsx(CaloriesWidget, { s: day }), ['Calories left', '640', '1460 / 2100', 'Protein', '92/150g', 'Carbs', 'Fat']);
check('Calories widget over target', jsx(CaloriesWidget, { s: { ...day, left: -120, eaten: 2220 } }), ['Over target', '120']);
check('Calories widget with no profile', jsx(CaloriesWidget, { s: null }), ['Open MacroSnap to set up']);

const gym = { next: { title: 'Push day', when: 'Today' }, last: { title: 'Pull day', when: 'Yesterday' }, weekDays: 2, weekSets: 31, restEndsAt: null, restLabel: null, live: null };
check('Gym widget, next workout', jsx(GymWidget, { s: gym }), ['GYM', '2 workouts · 31 sets this week', 'Next: Push day', 'Last: Pull day, yesterday', 'Start workout']);
check('Gym widget, live with a rest running', jsx(GymWidget, { s: { ...gym, live: { name: 'Push day', startTs: Date.now() - 1800000 }, restEndsAt: Date.now() + 90000, restLabel: 'Bench press' } }), ['Push day in progress', 'Rest until', 'Bench press']);
check('Gym widget with no workouts yet', jsx(GymWidget, { s: { ...gym, next: null, last: null, weekDays: 1, weekSets: 0 } }), ['1 workout · 0 sets this week', 'No workout planned', 'Start workout']);
check('Gym widget when its summary failed', jsx(GymWidget, { s: null }), ['Open MacroSnap to set up']);
// No widget file may use a fragment, even in a branch these cases don't reach.
for (const f of fs.readdirSync(path.join(__dirname, '..', '..', 'src', 'widget')).filter((x) => x.endsWith('.tsx'))) {
  const code = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'widget', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const bad = /<>|<\/>|Fragment/.test(code);
  if (bad) fail++;
  else pass++;
  console.log(`${bad ? 'FAIL' : 'PASS'} ${f} has no fragment`);
}

console.log(`\nwidget trees: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
