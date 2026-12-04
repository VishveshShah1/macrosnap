// Unit tests for pure app logic (no browser, no build): the spoken-set parser, the plateau
// detector, protein spread, sets per muscle and the rule-written weekly review.
// Run from macrosnap/: `node e2e/unit.js`.
//
// The app's TypeScript is transpiled on the fly; native packages (react-native, expo-*) become
// inert stubs, so only code that doesn't call them at test time can be tested here.
const ts = require('typescript');
const fs = require('fs');
const path = require('path');
const os = require('os');
const Module = require('module');
const { execFileSync } = require('child_process');

const SRC = path.join(__dirname, '..', 'src');
const STUB = path.join(os.tmpdir(), 'macrosnap-unit-stub.js');
fs.writeFileSync(
  STUB,
  "const h={get:(t,k)=>k==='__esModule'?true:k==='default'?p:k==='Platform'?{OS:'web',select:(o)=>o.web??o.default}:p,apply:()=>p,construct:()=>p};const p=new Proxy(function(){},h);module.exports=p;",
);
const native = (r) => /^(react-native|expo|@expo\/|expo-|@react-native|react-native-)/.test(r);
const origResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (request.startsWith('@/')) request = path.join(SRC, request.slice(2));
  if (native(request)) return STUB;
  if ((request.startsWith('.') || path.isAbsolute(request)) && parent) {
    const base = path.isAbsolute(request) ? request : path.join(path.dirname(parent.filename), request);
    for (const ext of ['', '.ts', '.tsx', '/index.ts']) if (fs.existsSync(base + ext) && fs.statSync(base + ext).isFile()) return base + ext;
  }
  return origResolve.call(this, request, parent, ...rest);
};
for (const ext of ['.ts', '.tsx']) {
  require.extensions[ext] = (m, filename) => {
    const out = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
    });
    m._compile(out.outputText, filename);
  };
}

if (process.argv[2]) {
  require(path.resolve(process.argv[2]));
} else {
  // Each suite in its own process (they exit with their own status).
  let failed = 0;
  for (const f of fs.readdirSync(path.join(__dirname, 'unit')).filter((x) => x.endsWith('.test.js'))) {
    console.log(`\n=== ${f}`);
    try {
      execFileSync(process.execPath, [__filename, path.join(__dirname, 'unit', f)], { stdio: 'inherit' });
    } catch {
      failed++;
    }
  }
  console.log(failed ? `\n${failed} suite(s) failed` : '\nall unit suites passed');
  process.exit(failed ? 1 : 0);
}
