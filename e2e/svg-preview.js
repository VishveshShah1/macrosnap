// Fast visual check of the SVG components (BodyMap, RankEmblem) without a full web build.
// Transpiles the real .tsx/.ts with TypeScript, shims react-native-svg to DOM SVG, renders with
// react-dom/server and screenshots it.
//   node e2e/svg-preview.js [light] [one] [idle] [--ref <image>] [--out <png>]
// --ref a.png[,b.png] puts reference images beside the figures (height --ref-h, default the figure's).
const fs = require('fs');
const path = require('path');
const Module = require('module');
const puppeteer = require('puppeteer-core');

const ROOT = path.join(__dirname, '..');
const req = Module.createRequire(path.join(ROOT, 'package.json'));
const ts = req('typescript');
const React = req('react');
const { renderToStaticMarkup } = req('react-dom/server');
const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
};

// React DOM already knows the camelCase SVG props (strokeWidth, stopColor, ...).
const el = (tag) => ({ children, onPress, ...props }) => React.createElement(tag, props, children);
const svgShim = { __esModule: true, default: el('svg') };
for (const n of ['Circle', 'Defs', 'Ellipse', 'G', 'LinearGradient', 'Path', 'Polygon', 'RadialGradient', 'Rect', 'Stop']) {
  svgShim[n] = el(n === 'G' ? 'g' : n[0].toLowerCase() + n.slice(1));
}
const theme = { isDark: !process.argv.includes('light') };
const shims = {
  'react-native-svg': svgShim,
  'react-native': { View: ({ style, children }) => React.createElement('div', { style: { display: 'flex', gap: (style && style.gap) || 0, justifyContent: 'center' } }, children) },
  '@/lib/theme': { useTheme: () => theme },
};
const cache = {};
function load(file) {
  if (cache[file]) return cache[file];
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
  }).outputText;
  const m = { exports: {} };
  cache[file] = m.exports;
  const r = (id) => {
    if (shims[id]) return shims[id];
    if (id.startsWith('@/')) {
      for (const ext of ['.tsx', '.ts']) {
        const f = path.join(ROOT, 'src', id.slice(2) + ext);
        if (fs.existsSync(f)) return load(f);
      }
      return {};
    }
    return req(id);
  };
  new Function('require', 'module', 'exports', code)(r, m, m.exports);
  cache[file] = m.exports;
  return m.exports;
}

const { BodyMap, coloursByGroup } = load(path.join(ROOT, 'src/components/body-map.tsx'));
const { RankEmblem } = load(path.join(ROOT, 'src/components/rank-emblem.tsx'));
// Keep in step with TIER_COLOUR in src/lib/workout.ts.
const TIER = { Bronze: '#E0894A', Silver: '#3DDC97', Gold: '#FFD23F', Platinum: '#3CC3F4', Diamond: '#C67ADD', Champion: '#E5322D' };
const h = React.createElement;

const ref = arg('--ref');
const figureWidth = ref ? 200 : 280;
let body;
if (process.argv.includes('one')) {
  body = h(RankEmblem, { colour: TIER.Champion, level: 5, size: 600 });
} else {
  const emblems = Object.values(TIER).map((c, i) => h(RankEmblem, { key: c, colour: c, level: i, size: 200 }));
  emblems.push(h(RankEmblem, { key: 'muted', colour: '#6B7280', muted: true, size: 200 }));
  const colours = process.argv.includes('idle')
    ? {}
    : coloursByGroup({ chest: TIER.Platinum, shoulders: TIER.Champion, arms: TIER.Diamond, back: TIER.Champion, legs: TIER.Platinum, core: TIER.Diamond });
  const figures = h(BodyMap, { colours, width: figureWidth, gap: 10 });
  body = h('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 } },
    ref ? null : h('div', { style: { display: 'flex', flexWrap: 'wrap', width: 640, justifyContent: 'center' } }, emblems),
    ref
      ? h('div', { style: { display: 'flex', gap: 16, alignItems: 'flex-start' } },
          figures,
          ...ref.split(',').map((f) => h('img', { key: f, src: 'data:image/png;base64,' + fs.readFileSync(f).toString('base64'), style: { height: Number(arg('--ref-h')) || figureWidth * 2.2 } })))
      : figures,
    ref ? null : h(BodyMap, { colours: {}, width: 140 }));
}

(async () => {
  // Same reason as lib.js: C: is nearly full, so the throwaway Chrome profile goes on D: when it exists.
  const userDataDir = fs.existsSync('D:/') ? fs.mkdtempSync('D:/macrosnap-svg-') : undefined;
  const browser = await puppeteer.launch({ executablePath: require('./lib').CHROME, headless: 'new', userDataDir });
  const p = await browser.newPage();
  await p.setViewport({ width: ref ? 1100 : 660, height: 1000 });
  await p.setContent(`<html><body style="margin:0;padding:16px;background:${theme.isDark ? '#000' : '#fff'}">${renderToStaticMarkup(body)}</body></html>`);
  fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
  const out = arg('--out') || path.join(__dirname, 'out', 'svg-preview.png');
  await p.screenshot({ path: out, fullPage: true });
  await browser.close();
  console.log(out);
})();
