// Runs every no-browser check of the voice assistant in one go (no build needed). From macrosnap/:
//   node e2e/voicechecks.js
// - e2e/voicemode/*: the controller (src/lib/voiceMode.ts) with the planner, actions, mic, speech and store faked.
// - e2e/voicecheck/*: assistantActions with in-memory lib fakes, gymActions' speech helpers, voice/speech on the web
//   and native fakes, and the new SQL against node:sqlite.
// - e2e/review/*.test.js (if any): regression checks written during code review, each with the web and the Android
//   fakes (FAKE_OS), since the controller's timing differs between them.
// The unit suites (`node e2e/unit.js`) are separate. Each check gets 5 minutes: the gate check plays about 80
// conversations on real timers (about 2 minutes).
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const unit = (file, env = {}) => ({ name: file, args: ['e2e/unit.js', file], env });
const plain = (file) => ({ name: file, args: [file], env: {} });
const runs = [
  unit('e2e/voicemode/web.test.js', { FAKE_OS: 'web' }),
  unit('e2e/voicemode/cards.test.js', { FAKE_OS: 'web' }),
  unit('e2e/voicemode/extra.test.js', { FAKE_OS: 'web' }),
  unit('e2e/voicemode/android.test.js', { FAKE_OS: 'android' }),
  unit('e2e/voicecheck/actions.smoke.js'),
  plain('e2e/voicecheck/gym.check.js'),
  plain('e2e/voicecheck/web-speech.check.js'),
  plain('e2e/voicecheck/web-round45.check.js'),
  plain('e2e/voicecheck/native-speech.check.js'),
  plain('e2e/voicecheck/sql.check.mjs'),
];
const reviewDir = path.join(__dirname, 'review');
if (fs.existsSync(reviewDir)) {
  for (const f of fs.readdirSync(reviewDir).filter((x) => x.endsWith('.test.js')).sort()) {
    const file = `e2e/review/${f}`;
    if (f.includes('android')) runs.push(unit(file, { FAKE_OS: 'android' }));
    else runs.push(unit(file, { FAKE_OS: 'web' }), { ...unit(file, { FAKE_OS: 'android' }), name: `${file} [android]` });
  }
}

let failed = 0;
for (const r of runs) {
  const res = spawnSync(process.execPath, r.args, { cwd: ROOT, env: { ...process.env, ...r.env }, encoding: 'utf8', timeout: 300000 });
  const out = `${res.stdout || ''}${res.stderr || ''}`.trim();
  const tally = out.split('\n').reverse().find((l) => /\d+\/\d+ passed|all passed/.test(l)) || '';
  const ok = res.status === 0 && !/^FAIL/m.test(out);
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${r.name}${tally ? ` — ${tally.trim()}` : ''}`);
  if (!ok) console.log(out.split('\n').filter((l) => /FAIL|Error|error/.test(l)).slice(0, 8).map((l) => `     ${l}`).join('\n'));
}
console.log(failed ? `\n${failed} of ${runs.length} voice checks failed` : `\nall ${runs.length} voice checks passed`);
process.exit(failed ? 1 : 0);
