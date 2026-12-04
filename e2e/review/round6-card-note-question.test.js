// Review check round6-card-note-question (round 6, after the round-5 fixes). Round 5 (round5-fix-notes-question) took
// the AI's own question out of the fixed card's read-back: assistantActions.ts fixPendingFood now speaks
// speakSafe(statementsOnly(notes)). But the waiting card keeps the AI's notes whole (notes: fixed.result.notes), and the
// voice sheet's food card (components/voice-mode.tsx FoodCard) prints them verbatim, followed by "Nothing is saved until
// you say yes." So while the fixed card waits and the app asks "Should I add this to breakfast?", the card itself shows
// "Made it three eggs. Do you want butter on the toast too? Nothing is saved until you say yes." A "yes" meant for the
// butter saves the card. The round-5 check's "shown" read only the reply text, so it went green with this left. The rule
// (AGENTS.md, assistantTypes.ts): while something waits, its question is the only one a plain yes can answer. The first
// card has the same path (logFood stores describeMeal's notes whole). Not new in round 5: the voice card has shown the
// notes since it was built; the round-5 fix covered only the spoken read-back.
//
// What this check does: the real fixPendingFood (assistantActions.ts with lib fakes, as round5-fix-notes-question.test.js)
// re-estimates a card, with fixAnalysis returning "Made it three eggs. Do you want butter on the toast too?". Then it
// renders the real FoodCard from voice-mode.tsx for that waiting card (the file transpiled with a plain-object JSX
// factory and FoodCard exported; native modules are e2e/unit.js's stubs; the theme hook returns a fixed colour) and
// collects every string the card shows. It expects the AI's question not to be among them. Either fix passes: store
// only statements on the waiting card, or have FoodCard show only statements.
// Controls: the card shows the corrected item, its "Nothing is saved until you say yes." line and the Log it button.
// Run from macrosnap/: node e2e/unit.js e2e/review/round6-card-note-question.test.js
const Module = require('module');
const fs = require('fs');
const path = require('path');
const ts = require('typescript');
const ROOT = path.resolve(__dirname, '../..');
const LIB = path.join(ROOT, 'src/lib');

// --- 1. The executor's real re-estimate (storage modules resolve to fakes, as promises.test.js).
const NAMES = ['./db', './trackers', './fasting', './glp1', './glucose', './planner', './logging', './supplements', './reminders', './remindersCore', './settings', './kv', './targets', './theme', './nutrientDb', './aiFeatures', './coach', './gymActions', './assistant'];
const VF = {};
for (const n of NAMES) {
  const f = `/virtual-round6-card-note${n.slice(1)}.js`;
  VF[n] = {};
  require.cache[f] = { id: f, filename: f, loaded: true, exports: VF[n], children: [], paths: [] };
}
const resolve0 = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (VF[request] && parent && parent.filename && parent.filename.endsWith(path.join('src', 'lib', 'assistantActions.ts'))) return `/virtual-round6-card-note${request.slice(1)}.js`;
  return resolve0.call(this, request, parent, ...rest);
};
const NOTE_QUESTION = 'Do you want butter on the toast too?';
Object.assign(VF['./aiFeatures'], {
  fixAnalysis: async ({ items }) => ({
    result: { dish_name: 'Three eggs and toast', confidence: 0.8, items: [{ ...items[0], name: 'Eggs', estimated_grams: 150, calories: 215, protein_g: 18 }], notes: `Made it three eggs. ${NOTE_QUESTION}` },
    warnings: [],
  }),
});
Object.assign(VF['./assistant'], { plannerModule: { spokenError: () => ({ say: 'Error.', openKeys: false, fatal: false }) } });
const realActions = require(path.join(LIB, 'assistantActions.ts')).actionsModule;
Module._resolveFilename = resolve0;
const { dayKey } = require(path.join(LIB, 'day.ts'));

// --- 2. The voice sheet's FoodCard, as a function returning a plain element tree.
function loadFoodCard() {
  const file = path.join(ROOT, 'src/components/voice-mode.tsx');
  const src = `${fs.readFileSync(file, 'utf8')}\nexport { FoodCard as __FoodCard };\n`;
  const out = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.React, jsxFactory: '__h', jsxFragmentFactory: '__Fragment', esModuleInterop: true },
  }).outputText;
  const code = `const __h = (type, props, ...children) => ({ type, props: { ...(props || {}), children } }); const __Fragment = 'Fragment';\n${out}`;
  const m = new Module(file, module);
  m.filename = file;
  m.paths = Module._nodeModulePaths(path.dirname(file));
  m._compile(code, file);
  // The theme hook reads React state; outside a render it returns a fixed palette.
  require(path.join(LIB, 'theme.ts')).useTheme = () => new Proxy({}, { get: (_t, k) => (k === 'isDark' ? true : '#888888') });
  return m.exports.__FoodCard;
}
/** Every string a card shows: text children, and button labels. */
function shownStrings(node, out = []) {
  if (node === null || node === undefined || node === false || node === true) return out;
  if (typeof node === 'string' || typeof node === 'number') {
    out.push(String(node));
    return out;
  }
  if (Array.isArray(node)) {
    for (const n of node) shownStrings(n, out);
    return out;
  }
  if (node.props) {
    if (typeof node.props.label === 'string') out.push(node.props.label);
    shownStrings(node.props.children, out);
  }
  return out;
}

let pass = 0;
let fail = 0;
const ok = (n, c, d) => {
  if (c) pass++;
  else {
    fail++;
    console.log(`FAIL ${n}${d === undefined ? '' : ' — ' + JSON.stringify(d)}`);
  }
};

(async () => {
  const eggs = { kind: 'food', id: 'food-eggs', analysis: { dish_name: 'Eggs', items: [{ name: 'Egg', estimated_grams: 100, calories: 150, protein_g: 12, carbs_g: 1, fat_g: 10 }], confidence: 0.8, notes: null }, meal: 'breakfast', day: dayKey(), description: 'two eggs', guardWarnings: [], source: 'ai', notes: null, errorsAcknowledged: false, previous: [], askedTurn: 0, promptSpokenAt: 0 };
  const fixed = await realActions.fixPendingFood(eggs, 'make it three eggs');
  ok('setup: the real re-estimate comes back as a new waiting card', fixed.ok && fixed.pending && fixed.pending.kind === 'food', fixed);
  ok("setup: round 5's fix holds for the read-back (no question in what is said)", !(fixed.say || '').includes(NOTE_QUESTION), fixed.say);

  const FoodCard = loadFoodCard();
  const shown = shownStrings(FoodCard({ card: fixed.pending, busy: false })).join(' | ');
  ok('control: the card shows the corrected item', shown.includes('Eggs'), shown);
  ok('control: the card shows its "Nothing is saved until you say yes." line and the Log it button', shown.includes('Nothing is saved until you say yes.') && shown.includes('Log it'), shown);
  // The finding: the AI's yes/no question is on the waiting card, right before "Nothing is saved until you say yes."
  ok("the waiting card does not show the AI note's yes/no question", !shown.includes(NOTE_QUESTION), shown);

  console.log(`${pass}/${pass + fail} passed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => {
  console.log('HARNESS ERROR', e && e.stack);
  process.exit(2);
});
