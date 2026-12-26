// The existing e2e recogniser fakes (round4: coach dictation; round5: Say your set) against the new voice.web.ts.
const path = require('path'); const fs = require('fs');
const APP = process.argv[2] || require('path').resolve(__dirname, '../..');
const ts = require(path.join(APP, 'node_modules', 'typescript'));
const OUT = path.join(__dirname, 'build45'); fs.mkdirSync(OUT, { recursive: true });
for (const [s, d] of [['recognition.ts', 'recognition.js'], ['exercises.ts', 'exercises.js'], ['voice.web.ts', 'voice.js'], ['speech.web.ts', 'speech.js']]) {
  fs.writeFileSync(path.join(OUT, d), ts.transpileModule(fs.readFileSync(path.join(APP, 'src/lib', s), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText);
}
globalThis.window = globalThis; globalThis.document = Object.assign(new EventTarget(), { visibilityState: 'visible' });
let mode = 4;
window.__said = '80 kilos for 8';
class FakeRecognition {
  constructor() { this.continuous = mode === 5; this.interimResults = false; this.lang = 'en-US'; }
  start() {
    if (mode === 4) {
      setTimeout(() => this.onresult?.({ results: [{ isFinal: false, 0: { transcript: 'how much protein' } }] }), 150);
      setTimeout(() => { this.onresult?.({ results: [{ isFinal: true, 0: { transcript: 'how much protein did I eat today' } }] }); this.onend?.(); }, 400);
    } else {
      const said = window.__said;
      setTimeout(() => this.onresult?.({ results: [{ isFinal: false, 0: { transcript: said.split(' ').slice(0, 2).join(' ') } }] }), 150);
      setTimeout(() => { this.onresult?.({ results: [{ isFinal: true, 0: { transcript: said } }] }); this.onend?.(); }, 450);
    }
  }
  stop() { this.onend?.(); }
  abort() {}
}
window.SpeechRecognition = FakeRecognition; window.webkitSpeechRecognition = FakeRecognition;
const voice = require(path.join(OUT, 'voice.js'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0, fail = 0; const ok = (c, n, x = '') => { if (c) { pass++; console.log('ok  ', n); } else { fail++; console.log('FAIL', n, x); } };
(async () => {
  // round4: MicButton-style continuous dictation, stopped by the fake's own onend.
  let text = '', ended = null;
  const h = await voice.startVoice({ onText: (t) => (text = t), onError: () => {}, onEnd: (t) => (ended = t) });
  await sleep(500);
  ok(ended === 'how much protein did I eat today' && voice.voiceBusy() === null, 'round4 dictation ends with the final text', String(ended));
  // round5: Say your set (single), then a second phrase.
  mode = 5;
  const heard = [];
  await voice.startVoice({ onText: () => {}, onError: () => {}, onEnd: (t) => t.trim() && heard.push(t) }, { single: true });
  await sleep(500);
  window.__said = 'what a great day';
  await voice.startVoice({ onText: () => {}, onError: () => {}, onEnd: (t) => t.trim() && heard.push(t) }, { single: true });
  await sleep(500);
  ok(JSON.stringify(heard) === JSON.stringify(['80 kilos for 8', 'what a great day']), 'round5 two Say-your-set phrases', JSON.stringify(heard));
  // Tap stop while listening: the fake's stop() fires onend synchronously.
  let e2 = null;
  const h2 = await voice.startVoice({ onText: () => {}, onError: () => {}, onEnd: (t, r) => (e2 = [t, r]) }, { single: true });
  h2.stop();
  ok(e2 && e2[1] === 'silence' && voice.voiceBusy() === null, 'stop() with a synchronous onend frees the mic', JSON.stringify(e2));
  console.log(`${pass}/${pass + fail} passed`); process.exit(fail ? 1 : 0);
})();
