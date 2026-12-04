// Home-screen widgets: react-native-android-widget builds a widget by calling each component as a plain function
// (outside React), so a component the React Compiler transformed calls its memo-cache hook with no React dispatcher and
// throws "Cannot read property 'useMemoCache' of null" (seen in logcat on 2026-11-28: the Calories widget never
// redrew). Every widget file with a component must opt out with 'use no memo'. This compiles them with the real
// compiler plugin the app uses (app.json experiments.reactCompiler) and checks no memo cache is added.
const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');

const DIR = path.join(__dirname, '..', '..', 'src', 'widget');
let pass = 0;
let fail = 0;
const check = (ok, msg) => {
  if (ok) pass++;
  else fail++;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${msg}`);
};

const compile = (code, filename) =>
  babel.transformSync(code, {
    filename,
    babelrc: false,
    configFile: false,
    presets: [['@babel/preset-typescript', { isTSX: true, allExtensions: true }]],
    // The options babel-preset-expo passes in a production build (build/configs/expo.js): its opt-out list replaces
    // the compiler's default one, so mirror it rather than relying on the defaults.
    plugins: [
      ['babel-plugin-react-compiler', { target: '19', panicThreshold: 'NONE', customOptOutDirectives: ['widget', 'use no memo', 'use no forget'] }],
      ['@babel/plugin-syntax-jsx'],
    ],
  }).code;
const memoised = (out) => /react\/compiler-runtime|\b_c\(/.test(out);

// The check itself must be able to see a compiled component, or a pass below means nothing.
check(memoised(compile('export function Probe({ a }) { return <View>{a}</View>; }', 'probe.tsx')), 'the compiler memoises a plain component (control)');

for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith('.tsx'))) {
  const code = fs.readFileSync(path.join(DIR, f), 'utf8');
  if (!/<[A-Z]/.test(code)) continue;
  const out = compile(code, f);
  check(!memoised(out), `${f} is left uncompiled by the React Compiler`);
}

console.log(`\nwidget compiler: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
