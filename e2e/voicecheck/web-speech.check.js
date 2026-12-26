// Runs voice.web.ts, speech.web.ts and keepAwake.web.ts against the e2e fakes described in docs/voice/map/tests.md.
// Usage: node run.js <macrosnap dir>
const path = require('path');
const fs = require('fs');
const APP = process.argv[2] || require('path').resolve(__dirname, '../..');
const ts = require(path.join(APP, 'node_modules', 'typescript'));
const OUT = path.join(__dirname, 'build');
fs.mkdirSync(OUT, { recursive: true });
for (const [src, dst] of [['recognition.ts', 'recognition.js'], ['exercises.ts', 'exercises.js'], ['voice.web.ts', 'voice.js'], ['speech.web.ts', 'speech.js'], ['keepAwake.web.ts', 'keepAwake.js']]) {
  const code = fs.readFileSync(path.join(APP, 'src/lib', src), 'utf8');
  const out = ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } });
  fs.writeFileSync(path.join(OUT, dst), out.outputText);
}

/* ---------------- fakes (tests.md voice.js steps 3, 5, 6) ---------------- */
const window = globalThis;
globalThis.window = window;
const doc = new EventTarget();
doc.visibilityState = 'visible';
globalThis.document = doc;

const fire = (target, type, props = {}) => {
  const ev = new Event(type);
  for (const [k, v] of Object.entries(props)) Object.defineProperty(ev, k, { value: v });
  target['on' + type]?.call(target, ev);
  target.dispatchEvent(ev);
};
const R = (window.__rec = { starts: 0, active: null, heard: [], overlaps: 0, whileSpeaking: 0, log: [] });
const alt = (transcript, isFinal) => Object.assign([{ transcript, confidence: 0.9 }], { isFinal });
class FakeRecognition extends EventTarget {
  constructor() {
    super();
    Object.assign(this, { continuous: false, interimResults: false, lang: 'en-US', maxAlternatives: 1, onstart: null, onresult: null, onerror: null, onend: null, _on: false, _results: [] });
  }
  start() {
    if (this._on) throw new DOMException('recognition has already started', 'InvalidStateError');
    if (R.active) R.overlaps++;
    if (window.__tts && window.__tts.speaking) R.whileSpeaking++;
    this._on = true;
    this._results = [];
    R.active = this;
    R.starts++;
    R.log.push('start');
    setTimeout(() => this._on && fire(this, 'start'), 0);
  }
  _end(error) {
    if (!this._on) return;
    this._on = false;
    if (R.active === this) R.active = null;
    R.log.push(error ? 'end:' + error : 'end');
    if (error) fire(this, 'error', { error, message: '' });
    fire(this, 'end');
  }
  stop() { setTimeout(() => this._end(), 0); }
  abort() { setTimeout(() => this._end('aborted'), 0); }
}
window.__hear = (text) => {
  const r = R.active;
  if (!r) return false;
  R.heard.push(text);
  const base = r._results.slice();
  const words = text.split(' ');
  if (words.length > 2) setTimeout(() => r._on && fire(r, 'result', { resultIndex: base.length, results: [...base, alt(words.slice(0, 2).join(' '), false)] }), 40);
  setTimeout(() => {
    if (!r._on) return;
    r._results = [...base, alt(text, true)];
    fire(r, 'result', { resultIndex: base.length, results: r._results });
    if (!r.continuous) r._end();
  }, 160);
  return true;
};
window.__silence = () => { const r = R.active; if (!r) return false; r._end('no-speech'); return true; };
window.SpeechRecognition = FakeRecognition;
window.webkitSpeechRecognition = FakeRecognition;

const T = (window.__tts = { spoken: [], speaking: false, queue: [], current: null, ms: 150, hold: false, log: [] });
class FakeUtterance extends EventTarget {
  constructor(text = '') {
    super();
    Object.assign(this, { text: String(text), lang: '', voice: null, rate: 1, pitch: 1, volume: 1, onstart: null, onend: null, onerror: null, onboundary: null, onpause: null, onresume: null, onmark: null });
  }
}
const info = (u, extra = {}) => ({ utterance: u, charIndex: 0, charLength: 0, elapsedTime: 0, name: '', ...extra });
const next = () => {
  if (T.current || !T.queue.length) { T.speaking = !!T.current; return; }
  const u = (T.current = T.queue.shift());
  T.speaking = true;
  T.spoken.push(u.text);
  T.log.push('speak');
  setTimeout(() => fire(u, 'start', info(u)), 0);
  u.__finish = () => {
    if (T.current !== u) return;
    T.current = null;
    T.speaking = T.queue.length > 0;
    T.log.push('end');
    fire(u, 'end', info(u, { elapsedTime: T.ms }));
    next();
  };
  if (!T.hold) u.__timer = setTimeout(u.__finish, T.ms);
};
window.__ttsRelease = () => { const u = T.current; if (u) { clearTimeout(u.__timer); u.__finish(); } };
const synth = new EventTarget();
Object.assign(synth, {
  __fake: true, paused: false, onvoiceschanged: null,
  speak(u) { T.queue.push(u); next(); },
  cancel() {
    const cur = T.current; const q = T.queue.splice(0);
    T.current = null; T.speaking = false; T.log.push('cancel');
    if (cur) { clearTimeout(cur.__timer); fire(cur, 'error', info(cur, { error: 'interrupted' })); }
    q.forEach((u) => fire(u, 'error', info(u, { error: 'canceled' })));
  },
  pause() { this.paused = true; }, resume() { this.paused = false; },
  getVoices() { return [{ name: 'Test English', lang: 'en-US', default: true, localService: true, voiceURI: 'test-en' }]; },
});
Object.defineProperty(synth, 'speaking', { get: () => T.speaking });
Object.defineProperty(synth, 'pending', { get: () => T.queue.length > 0 });
Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true, writable: true });
window.SpeechSynthesisUtterance = FakeUtterance;

window.__wake = { held: 0, requests: 0, sentinels: [] };
Object.defineProperty(navigator, 'wakeLock', {
  configurable: true,
  value: {
    request: async () => {
      window.__wake.requests++; window.__wake.held++;
      const s = new EventTarget();
      Object.assign(s, { type: 'screen', released: false, onrelease: null, release: async () => { if (s.released) return; s.released = true; window.__wake.held--; s.onrelease?.(new Event('release')); s.dispatchEvent(new Event('release')); } });
      window.__wake.sentinels.push(s);
      return s;
    },
  },
});

/* ---------------- checks ---------------- */
const voice = require(path.join(OUT, 'voice.js'));
const speech = require(path.join(OUT, 'speech.js'));
const keep = require(path.join(OUT, 'keepAwake.js'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0; let fail = 0;
const ok = (cond, name, extra = '') => { if (cond) { pass++; console.log('ok  ', name); } else { fail++; console.log('FAIL', name, extra); } };
const recorder = () => {
  const log = [];
  return {
    log,
    cb: {
      onText: (t) => log.push(['text', t]),
      onError: (m, k) => log.push(['error', k, m]),
      onEnd: (t, r) => log.push(['end', t, r]),
      onReady: () => log.push(['ready']),
    },
    ends: () => log.filter((e) => e[0] === 'end'),
  };
};

(async () => {
  let idle = 0;
  voice.onVoiceIdle(() => idle++);

  // 1. A screen phrase: ready, partials, final, end 'done'; mic free and idle fires.
  {
    const a = recorder();
    const p = voice.startVoice(a.cb, { single: true });
    ok(R.starts === 1 && R.active, 'start() ran synchronously inside startVoice (gesture rule)');
    const h = await p;
    ok(!!h && voice.voiceBusy() === 'screen', 'screen session live');
    await sleep(5);
    window.__hear('80 kilos for 8');
    await sleep(250);
    ok(a.log.some((e) => e[0] === 'ready'), 'onReady from onstart');
    ok(a.log.some((e) => e[0] === 'text' && e[1] === '80 kilos'), 'interim text shown');
    ok(JSON.stringify(a.ends()) === JSON.stringify([['end', '80 kilos for 8', 'done']]), 'onEnd(final, done) once', JSON.stringify(a.ends()));
    await sleep(5);
    ok(voice.voiceBusy() === null && idle === 1, 'mic free, idle fired once', `${voice.voiceBusy()} ${idle}`);
  }

  // 2. Assistant listening, then a screen mic: the assistant ends 'preempted' (once, empty), screen works.
  {
    const as = recorder();
    const ha = await voice.startVoice(as.cb, { single: true, owner: 'assistant' });
    ok(!!ha && voice.voiceBusy() === 'assistant', 'assistant session live');
    const sc = recorder();
    const hs = await voice.startVoice(sc.cb, { single: true });
    ok(JSON.stringify(as.ends()) === JSON.stringify([['end', '', 'preempted']]), 'assistant got onEnd("", preempted) synchronously', JSON.stringify(as.ends()));
    ok(!!hs && voice.voiceBusy() === 'screen', 'screen took the mic');
    const blocked = recorder();
    const hb = await voice.startVoice(blocked.cb, { single: true, owner: 'assistant' });
    ok(hb === null && blocked.log.length === 0, 'assistant start while a screen holds the mic: null, no callbacks');
    await sleep(5);
    window.__hear('bench 100 for 5');
    await sleep(250);
    ok(JSON.stringify(sc.ends()) === JSON.stringify([['end', 'bench 100 for 5', 'done']]), 'screen session got its phrase');
    ok(as.ends().length === 1, 'preempted assistant got nothing more');
    ha.stop(); ha.cancel();
    await sleep(5);
    ok(voice.voiceBusy() === null, 'mic free after screen ended');
    console.log('     (fake overlap count after preempt-then-start:', R.overlaps, ')');
  }

  // 3. Silence: onError(kind silence) then onEnd('', 'silence').
  {
    const a = recorder();
    await voice.startVoice(a.cb, { single: true, owner: 'assistant' });
    await sleep(5);
    window.__silence();
    await sleep(5);
    ok(a.log.some((e) => e[0] === 'error' && e[1] === 'silence') && JSON.stringify(a.ends()) === JSON.stringify([['end', '', 'silence']]), 'silence kind + reason', JSON.stringify(a.log));
  }

  // 4. Ends without a final result (Safari): onEnd falls back to the interim text.
  {
    const a = recorder();
    await voice.startVoice(a.cb, { single: true, owner: 'assistant' });
    await sleep(5);
    const r = R.active;
    fire(r, 'result', { resultIndex: 0, results: [alt('log two eggs', false)] });
    r._end();
    await sleep(5);
    ok(JSON.stringify(a.ends()) === JSON.stringify([['end', 'log two eggs', 'done']]), 'interim fallback on end', JSON.stringify(a.ends()));
  }

  // 4b. An error or a browser abort mid-phrase: the cut-short phrase in progress is dropped (no truncated set logged).
  {
    const a = recorder();
    await voice.startVoice(a.cb, { single: true, owner: 'assistant' });
    await sleep(5);
    let r = R.active;
    fire(r, 'result', { resultIndex: 0, results: [alt('80 for 2', false)] });
    r._end('network');
    await sleep(5);
    ok(JSON.stringify(a.ends()) === JSON.stringify([['end', '', 'error']]) && a.log.some((e) => e[0] === 'error' && e[1] === 'other'), 'error mid-phrase drops the interim', JSON.stringify(a.log));
    const b = recorder();
    await voice.startVoice(b.cb, { single: true });
    await sleep(5);
    r = R.active;
    fire(r, 'result', { resultIndex: 0, results: [alt('bench', true), alt('100 for', false)] });
    r._end('aborted');
    await sleep(5);
    ok(JSON.stringify(b.ends()) === JSON.stringify([['end', 'bench', 'done']]) && !b.log.some((e) => e[0] === 'error'), 'browser abort keeps finished phrases only, no message', JSON.stringify(b.log));
  }

  // 5. Mic blocked: permission kind, reason error.
  {
    const a = recorder();
    await voice.startVoice(a.cb, { single: true, owner: 'assistant' });
    await sleep(5);
    R.active._end('not-allowed');
    await sleep(5);
    ok(a.log.some((e) => e[0] === 'error' && e[1] === 'permission') && a.ends()[0][2] === 'error', 'not-allowed -> permission, reason error', JSON.stringify(a.log));
  }

  // 6. cancel(): no callbacks, mic free.
  {
    const a = recorder();
    const h = await voice.startVoice(a.cb, { single: true });
    await sleep(5);
    const before = a.log.length;
    h.cancel();
    await sleep(20);
    ok(a.log.length === before && voice.voiceBusy() === null, 'cancel: silent and frees the mic');
  }

  // 7. stop() keeps the text (continuous dictation).
  {
    const a = recorder();
    const h = await voice.startVoice(a.cb);
    await sleep(5);
    window.__hear('one two three');
    await sleep(250);
    h.stop();
    await sleep(20);
    ok(JSON.stringify(a.ends()) === JSON.stringify([['end', 'one two three', 'done']]), 'stop keeps dictated text', JSON.stringify(a.ends()));
  }

  // 8. Speech: resolves on end; a second speak flushes the first; stop resolves and silences; never listen over it.
  {
    ok(speech.speechOutAvailable(), 'speechOutAvailable on web');
    const t0 = Date.now();
    await speech.speak('Logged 72.4 kilos.');
    ok(Date.now() - t0 >= 140 && !speech.isSpeaking() && T.spoken.includes('Logged 72.4 kilos.'), 'speak resolves after end, decimal kept whole', JSON.stringify(T.spoken));
    let firstDone = false;
    const first = speech.speak('First reply here.').then(() => (firstDone = true));
    await sleep(10);
    const second = speech.speak('Second reply.');
    await sleep(0);
    ok(firstDone, 'flush: the earlier speak resolved at once');
    await sleep(100);
    ok(T.spoken.includes('Second reply.'), 'second reply spoken after the cancel delay', JSON.stringify(T.spoken));
    await second;
    await first;
    const long = 'This is a sentence that goes on. '.repeat(14).trim();
    const before = T.spoken.length;
    await speech.speak(long);
    const pieces = T.spoken.slice(before);
    ok(pieces.length >= 3 && pieces.every((s) => s.length <= 200) && pieces.join(' ') === long, 'long reply chunked at sentences, resolves after the last', JSON.stringify(pieces.map((s) => s.length)));
    const talking = speech.speak('A long answer that is still playing.');
    await sleep(20);
    const a = recorder();
    const h = await voice.startVoice(a.cb, { single: true });
    ok(R.whileSpeaking === 0 && !T.speaking, 'starting the mic stopped the reply first', `${R.whileSpeaking} ${T.speaking}`);
    await talking;
    h.cancel();
    // primeSpeech, then the controller's stopSpeaking before listening: nothing heard while "speaking".
    speech.primeSpeech();
    ok(T.speaking && T.spoken[T.spoken.length - 1] === '', 'prime spoke an empty utterance');
    speech.stopSpeaking();
    ok(!T.speaking, 'stopSpeaking cancels the prime too');
    // Watchdog: the browser never ends the utterance.
    T.hold = true;
    const t1 = Date.now();
    await speech.speak('Hi.');
    const waited = Date.now() - t1;
    ok(waited >= 5000 && waited < 6500, 'watchdog resolved a speak the browser never ended', String(waited));
    speech.stopSpeaking();
    T.hold = false;
  }

  // 9. Wake lock: held while wanted, asked again on visible, released when off.
  {
    await keep.setKeepScreenOn(true);
    ok(window.__wake.held === 1, 'wake lock held');
    await keep.setKeepScreenOn(true);
    ok(window.__wake.held === 1 && window.__wake.requests === 1, 'no second lock');
    // The browser drops it when hidden; visible again asks again.
    await window.__wake.sentinels[0].release();
    doc.visibilityState = 'hidden';
    doc.dispatchEvent(new Event('visibilitychange'));
    doc.visibilityState = 'visible';
    doc.dispatchEvent(new Event('visibilitychange'));
    await sleep(5);
    ok(window.__wake.held === 1 && window.__wake.requests === 2, 're-acquired on visible', JSON.stringify({ held: window.__wake.held, requests: window.__wake.requests }));
    await keep.setKeepScreenOn(false);
    ok(window.__wake.held === 0, 'released when off');
    doc.dispatchEvent(new Event('visibilitychange'));
    await sleep(5);
    ok(window.__wake.held === 0, 'not re-acquired once unwanted');
  }

  // Gym words: the other guesses arrive before the end, and the first reading is the one used, numbers included.
  for (const opts of [{ single: true, vocabulary: 'gym' }, { single: true, owner: 'assistant', vocabulary: 'gym' }]) {
    const a = recorder();
    a.cb.onSample = (x) => a.log.push(['sample', x.alternatives.join('|')]);
    const h = await voice.startVoice(a.cb, opts);
    await sleep(5);
    const rec = R.active;
    const guesses = Object.assign(['lock 30 lb for 9 rubs', 'log 30 lb for 9 reps', 'log 13 lb for 9 reps'].map((transcript) => ({ transcript, confidence: 0.5 })), { isFinal: true });
    if (rec) { fire(rec, 'result', { resultIndex: 0, results: [guesses] }); rec._end(); }
    await sleep(20);
    const kinds = a.log.map((e) => e[0]);
    const end = a.log.find((e) => e[0] === 'end');
    ok(kinds.indexOf('sample') !== -1 && kinds.indexOf('sample') < kinds.indexOf('end'), 'gym words: other guesses before the end', JSON.stringify(a.log));
    ok(end?.[1] === 'lock 30 lb for 9 rubs', 'gym words: the first reading is the one used', JSON.stringify(a.log));
    h?.cancel();
  }

  console.log(`${pass}/${pass + fail} passed`);
  process.exit(fail ? 1 : 0);
})();
