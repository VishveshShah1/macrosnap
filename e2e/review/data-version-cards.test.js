// Known item (fix pass 2026-11-27): the plateau cards, the weekly review card and the protein spread card loaded in
// useFocusEffect without the data version, so they kept showing old numbers after a voice change under the sheet.
// Each loader must READ dataVersion as well as list it: with the React Compiler a value only listed in a dependency
// array is dropped from the memo. So this compiles each file with babel-plugin-react-compiler, as babel-preset-expo
// does for a production build, and checks that every loader's memo is keyed on dataVersion. glp1.tsx is checked too.
// Run from macrosnap/:  node e2e/unit.js e2e/review/data-version-cards.test.js
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const babel = require(path.join(ROOT, 'node_modules', '@babel', 'core'));
const compiler = require(path.join(ROOT, 'node_modules', 'babel-plugin-react-compiler'));

let pass = 0;
let fail = 0;
const ok = (name, cond, detail) => {
  if (cond) pass++;
  else {
    fail++;
    console.log(`FAIL ${name}${detail === undefined ? '' : ' ' + JSON.stringify(detail)}`);
  }
};

// File -> the components whose focus loader must follow the data version.
const FILES = {
  'src/components/plateau-cards.tsx': ['WeightPlateauCard', 'LiftPlateauCard'],
  'src/components/weekly-review-card.tsx': ['WeeklyReviewCard'],
  'src/components/protein-spread.tsx': ['ProteinSpreadCard'],
  'src/app/glp1.tsx': ['Glp1Screen'],
};

for (const [rel, components] of Object.entries(FILES)) {
  const file = path.join(ROOT, rel);
  const src = fs.readFileSync(file, 'utf8');
  const loaders = components.length;
  ok(`${rel}: useDataVersion() in each loader's component`, (src.match(/useDataVersion\(\)/g) || []).length >= loaders);
  ok(`${rel}: each loader reads it (if (dataVersion < 0) return;)`, (src.match(/if \(dataVersion < 0\) return;/g) || []).length >= loaders);
  ok(`${rel}: each loader lists it`, (src.match(/,?\s*dataVersion\]\)/g) || []).length >= loaders);

  const events = [];
  const out = babel.transformSync(src, {
    filename: file,
    babelrc: false,
    configFile: false,
    parserOpts: { plugins: ['typescript', 'jsx'] },
    plugins: [[compiler, { target: '19', panicThreshold: 'NONE', environment: { enableResetCacheOnSourceFileChanges: false }, logger: { logEvent: (_f, e) => events.push(e) } }]],
  });
  const compiled = new Set(events.filter((e) => e.kind === 'CompileSuccess').map((e) => e.fnName));
  const missing = components.filter((c) => !compiled.has(c));
  // A component the compiler skips keeps its hand-written deps (checked above); a compiled one must key its memo on
  // dataVersion, or the loader never re-runs after a voice change.
  if (missing.length) console.log(`     note: ${rel}: not compiled by the React Compiler: ${missing.join(', ')}`);
  const keyed = out.code.split('\n').filter((l) => /\$\[\d+\] !== dataVersion/.test(l)).length;
  const expected = components.length - missing.length;
  ok(`${rel}: compiled loaders keyed on dataVersion (${expected})`, keyed >= expected, { keyed, expected });
}

console.log(`${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
