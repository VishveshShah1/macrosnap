// Static safety check of the voice assistant's modules: they must never reach the functions the contract forbids by
// voice (reset, restore, API keys, calorie/macro targets and goals, GLP-1 settings, onboarding/profile rewrites,
// dose suggestions), and must never push a route built from a template string (routes come from screenHref/APP_ROUTES).
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..', '..', 'src');
const FILES = ['lib/assistant.ts', 'lib/assistantActions.ts', 'lib/gymActions.ts', 'lib/voiceMode.ts', 'lib/weekPlanFill.ts', 'components/voice-mode.tsx'];
const FORBIDDEN = [
  'resetAll', 'restoreSnapshot', 'importPrefs', 'restoreBackup',
  'setAnthropicKey', 'setGeminiKey', 'setUsdaKey', 'setVisionModelId',
  'updateTargets', 'updateCalorieTarget', 'saveWeightGoal', 'clearWeightGoal', 'setTargetsCustom', 'saveProfile',
  'setGlp1Settings', 'suggestSite', 'setDefaultProtocol', 'setHardcore',
];

let pass = 0;
let fail = 0;
let missing = 0;
for (const rel of FILES) {
  const file = path.join(SRC, rel);
  if (!fs.existsSync(file)) {
    missing++;
    console.log(`(not built yet) ${rel}`);
    continue;
  }
  const code = fs.readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  for (const name of FORBIDDEN) {
    if (new RegExp(`\\b${name}\\b`).test(code)) {
      fail++;
      console.log(`FAIL ${rel} uses ${name}`);
    } else pass++;
  }
  // Routes must be AppHref values, never a template or concatenated string handed to the router.
  if (/router\.(push|replace|navigate)\(\s*`/.test(code) || /router\.(push|replace|navigate)\(\s*['"][^'"]*['"]\s*\+/.test(code)) {
    fail++;
    console.log(`FAIL ${rel} pushes a built string to the router`);
  } else pass++;
  if (/['"]\/onboarding['"]/.test(code)) {
    fail++;
    console.log(`FAIL ${rel} routes to onboarding`);
  } else pass++;
}
console.log(`${pass}/${pass + fail} passed${missing ? `, ${missing} module(s) not built yet` : ''}`);
process.exit(fail ? 1 : 0);
