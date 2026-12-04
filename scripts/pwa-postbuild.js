#!/usr/bin/env node
/**
 * Turns `expo export --platform web` output into an installable home-screen app.
 * Run via `npm run build:web`, never on its own against a stale dist/.
 *
 *  1. Adds the iOS / PWA tags to dist/index.html (manifest, apple-touch-icon,
 *     full-screen viewport, standalone mode) plus /pwa.js, which registers the
 *     service worker. No inline script: the CSP forbids it.
 *  2. Copies the ZXing barcode decoder into dist/vendor so iPhones never fetch
 *     it from a CDN (see src/lib/barcodeSetup.web.ts).
 *  3. Writes the precache list and a content-derived build id into dist/sw.js,
 *     so every deploy invalidates the old offline cache.
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const indexPath = path.join(dist, 'index.html');

if (!fs.existsSync(indexPath)) {
  console.error('dist/index.html not found. Run `npx expo export --platform web` first.');
  process.exit(1);
}

// --- 1. index.html ---------------------------------------------------------
let html = fs.readFileSync(indexPath, 'utf8');

const viewport =
  '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover" />';
html = html.replace(/<meta name="viewport"[^>]*>/, viewport);
// Expo's template ships this JSX-ism; browsers ignore it, so drop it.
html = html.replace(/\s*<meta httpEquiv="X-UA-Compatible"[^>]*>/, '');

const headTags = [
  '<meta name="description" content="Photo calorie and macro tracker with a gym log." />',
  '<meta name="apple-mobile-web-app-capable" content="yes" />',
  '<meta name="mobile-web-app-capable" content="yes" />',
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />',
  '<meta name="apple-mobile-web-app-title" content="MacroSnap" />',
  '<meta name="format-detection" content="telephone=no" />',
  '<link rel="manifest" href="/manifest.webmanifest" />',
  '<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />',
  '<link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32.png" />',
  // Paint the app background before the bundle loads, and stop the whole page
  // rubber-banding when a list hits its end on iOS.
  '<style id="pwa-shell">html,body{background:#0B0D10;overscroll-behavior:none;-webkit-tap-highlight-color:transparent}' +
    '@media (prefers-color-scheme: light){html,body{background:#FFFFFF}}</style>',
];
if (!html.includes('rel="manifest"')) {
  html = html.replace('</head>', `  ${headTags.join('\n    ')}\n  </head>`);
}
if (!html.includes('/pwa.js')) {
  html = html.replace('</body>', '  <script src="/pwa.js" defer></script>\n</body>');
}
fs.writeFileSync(indexPath, html);

// --- 2. barcode decoder ----------------------------------------------------
// Resolve from barcode-detector's own location so this is the zxing-wasm copy
// (and version) the polyfill actually loads.
const wasmSrc = require.resolve('zxing-wasm/reader/zxing_reader.wasm', {
  paths: [path.dirname(require.resolve('barcode-detector', { paths: [root] }))],
});
const vendorDir = path.join(dist, 'vendor');
fs.mkdirSync(vendorDir, { recursive: true });
fs.copyFileSync(wasmSrc, path.join(vendorDir, 'zxing_reader.wasm'));

// --- 3. service worker -----------------------------------------------------
const SKIP = new Set(['sw.js', '_headers', '_redirects', 'metadata.json', 'index.html']);
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    const rel = path.relative(dist, full).split(path.sep).join('/');
    if (SKIP.has(rel) || rel.endsWith('.map')) return [];
    return [rel];
  });
}
const files = walk(dist).sort();
const precache = ['/', ...files.map((f) => '/' + f.split('/').map(encodeURIComponent).join('/'))];

const hash = crypto.createHash('sha256');
hash.update(html);
for (const f of files) hash.update(f).update(fs.readFileSync(path.join(dist, f)));
const buildId = hash.digest('hex').slice(0, 12);

const swPath = path.join(dist, 'sw.js');
let sw = fs.readFileSync(swPath, 'utf8');
if (!sw.includes("'__BUILD_ID__'")) {
  console.error('dist/sw.js was already processed. Re-run the full `npm run build:web`.');
  process.exit(1);
}
sw = `self.__PRECACHE__ = ${JSON.stringify(precache)};\n` + sw.replace("'__BUILD_ID__'", `'${buildId}'`);
fs.writeFileSync(swPath, sw);

const bytes = files.reduce((n, f) => n + fs.statSync(path.join(dist, f)).size, 0);
console.log(`PWA ready: build ${buildId}, ${precache.length} files precached (${(bytes / 1024 / 1024).toFixed(1)} MB).`);
