// Runs src/lib/voice.ts (Android) and speech.ts against a fake MacroSnapNative whose promise answers and events reach
// JS through ONE FIFO queue (as jsInvoker->invokeAsync does). Usage: node native.js <macrosnap dir>
const path = require('path');
const fs = require('fs');
const Module = require('module');
const APP = process.argv[2] || require('path').resolve(__dirname, '../..');
const ts = require(path.join(APP, 'node_modules', 'typescript'));
const OUT = path.join(__dirname, 'nbuild');
fs.mkdirSync(OUT, { recursive: true });
for (const f of ['voice.ts', 'speech.ts', 'recognition.ts', 'exercises.ts']) {
  const code = fs.readFileSync(path.join(APP, 'src/lib', f), 'utf8');
  const out = ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } });
  fs.writeFileSync(path.join(OUT, f.replace('.ts', '.js')), out.outputText);
}

/* ---- the fake native side ---- */
const queue = [];
let pumping = false;
const deliver = (fn) => {
  queue.push(fn);
  if (!pumping) {
    pumping = true;
    setTimeout(function pump() {
      const next = queue.shift();
      if (next) next();
      if (queue.length) setTimeout(pump, 0);
      else pumping = false;
    }, 0);
  }
};
const listeners = new Map();
const nativeLog = [];
const spokenIds = [];
const answer = (value, reject) => new Promise((res, rej) => deliver(() => (reject ? rej(reject) : res(value))));
let failNextStart = null;
const mod = {
  speechAvailable: () => true,
  startSpeech: () => {
    nativeLog.push('start');
    if (failNextStart) { const e = failNextStart; failNextStart = null; return answer(undefined, e); }
    return answer(undefined);
  },
  stopSpeech: () => { nativeLog.push('stopSpeech'); return answer(undefined); },
  cancelSpeech: () => { nativeLog.push('cancel'); return answer(undefined); },
  speak: (text, id) => { spokenIds.push(id); return answer(true); },
  stopSpeaking: () => { nativeLog.push('stopSpeaking'); return answer(undefined); },
  ttsAvailable: () => true,
  speechOutAvailable: () => false,
  prepareSpeech: () => { nativeLog.push('prepare'); return answer(false); },
  addListener(event, fn) {
    if (!listeners.has(event)) listeners.set(event, new Set());
    listeners.get(event).add(fn);
    return { remove: () => listeners.get(event).delete(fn) };
  },
};
const emit = (event, payload = {}) => deliver(() => [...(listeners.get(event) ?? [])].forEach((fn) => fn(payload)));
const live = () => [...listeners.values()].reduce((n, s) => n + s.size, 0);

let checkResults = [];
let pendingRequest = null;
const RN = {
  Platform: { OS: 'android' },
  PermissionsAndroid: {
    PERMISSIONS: { RECORD_AUDIO: 'android.permission.RECORD_AUDIO' },
    RESULTS: { GRANTED: 'granted' },
    check: async () => (checkResults.length ? checkResults.shift() : true),
    request: () => new Promise((res) => { pendingRequest = res; }),
  },
};
const origResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...rest) {
  if (request === 'react-native') return 'RN';
  if (request === './macrosnapNative') return 'NATIVE';
  if (request === './speech') return path.join(OUT, 'speech.js');
  return origResolve.call(this, request, parent, ...rest);
};
require.cache.RN = { id: 'RN', filename: 'RN', loaded: true, exports: RN };
require.cache.NATIVE = { id: 'NATIVE', filename: 'NATIVE', loaded: true, exports: { nativeModule: mod } };

const voice = require(path.join(OUT, 'voice.js'));
const speech = require(path.join(OUT, 'speech.js'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0; let fail = 0;
const ok = (c, name, extra = '') => { if (c) { pass++; console.log('ok  ', name); } else { fail++; console.log('FAIL', name, extra); } };
const recorder = () => {
  const log = [];
  return { log, cb: { onText: (t) => log.push(['text', t]), onError: (m, k) => log.push(['error', k]), onEnd: (t, r) => log.push(['end', t, r]), onReady: () => log.push(['ready']) }, ends: () => log.filter((e) => e[0] === 'end') };
};

(async () => {
  // N1: one phrase.
  {
    const a = recorder();
    const h = await voice.startVoice(a.cb, { single: true });
    ok(!!h && voice.voiceBusy() === 'screen', 'N1 session live');
    ok(nativeLog.indexOf('stopSpeaking') !== -1 && nativeLog.indexOf('stopSpeaking') < nativeLog.indexOf('start'), 'N1 speech stopped before the mic opened', nativeLog.join(','));
    emit('onSpeechStart'); emit('onSpeechPartial', { text: 'eighty' }); emit('onSpeechResult', { text: '80 for 8' }); emit('onSpeechEnd');
    await sleep(20);
    ok(a.log[0][0] === 'ready' && JSON.stringify(a.ends()) === JSON.stringify([['end', '80 for 8', 'done']]), 'N1 ready, text, onEnd done', JSON.stringify(a.log));
    ok(live() === 0 && voice.voiceBusy() === null, 'N1 listeners removed, mic free');
  }
  // N1b: gym words: the other guesses arrive before the end (the assistant hands them to the planner), and the words acted
  // on stay the recogniser's first ones, numbers included.
  for (const opts of [{ single: true, vocabulary: 'gym' }, { single: true, owner: 'assistant', vocabulary: 'gym' }]) {
    const a = recorder();
    a.cb.onSample = (s) => a.log.push(['sample', s.alternatives.join('|')]);
    await voice.startVoice(a.cb, opts);
    emit('onSpeechStart'); emit('onSpeechResult', { text: 'lock 30 lb for 9 rubs', alternatives: ['log 30 lb for 9 reps', 'log 13 lb for 9 reps'] }); emit('onSpeechEnd');
    await sleep(20);
    const kinds = a.log.map((e) => e[0]);
    ok(kinds.indexOf('sample') !== -1 && kinds.indexOf('sample') < kinds.indexOf('end'), 'N1b other guesses before the end', JSON.stringify(a.log));
    ok(JSON.stringify(a.ends()) === JSON.stringify([['end', 'lock 30 lb for 9 rubs', 'done']]), 'N1b the first reading is the one used', JSON.stringify(a.ends()));
  }
  // N2: stale events from a replaced session never reach the new one.
  {
    const as = recorder();
    const ha = await voice.startVoice(as.cb, { single: true, owner: 'assistant' });
    nativeLog.length = 0;
    emit('onSpeechResult', { text: 'old words' }); // in flight when the screen mic is tapped
    emit('onSpeechEnd');
    const sc = recorder();
    const hs = await voice.startVoice(sc.cb, { single: true });
    ok(JSON.stringify(as.ends()) === JSON.stringify([['end', '', 'preempted']]), 'N2 assistant preempted once, empty');
    ok(nativeLog.join(',') === 'stopSpeaking,cancel,start', 'N2 native order: stop speech, cancel old, start new', nativeLog.join(','));
    await sleep(20);
    ok(!sc.log.some((e) => e[1] === 'old words') && sc.ends().length === 0 && voice.voiceBusy() === 'screen', 'N2 stale result/end ignored by the new session', JSON.stringify(sc.log));
    emit('onSpeechResult', { text: 'new words' }); emit('onSpeechEnd');
    await sleep(20);
    ok(JSON.stringify(sc.ends()) === JSON.stringify([['end', 'new words', 'done']]), 'N2 new session gets its own phrase');
    ha.cancel(); hs.cancel();
  }
  // N3: taken over while the permission dialog is up: the old start never touches the recogniser afterwards.
  {
    nativeLog.length = 0;
    checkResults = [false];
    const a = recorder();
    const pa = voice.startVoice(a.cb, { single: true, owner: 'assistant' });
    await sleep(5);
    ok(!!pendingRequest && voice.voiceBusy() === 'assistant', 'N3 dialog up, mic claimed');
    const b = recorder();
    const hb = await voice.startVoice(b.cb, { single: true });
    ok(JSON.stringify(a.ends()) === JSON.stringify([['end', '', 'preempted']]), 'N3 starting session ended preempted');
    pendingRequest('granted');
    const ha = await pa;
    await sleep(20);
    ok(ha === null, 'N3 its startVoice resolved null');
    ok(nativeLog.filter((x) => x === 'start').length === 1 && !nativeLog.slice(nativeLog.indexOf('start')).includes('cancel'), 'N3 no late start/cancel from the old session', nativeLog.join(','));
    ok(voice.voiceBusy() === 'screen', 'N3 screen still owns the mic');
    hb.cancel();
  }
  // N4: stop() with no answer: fallback cancels once and ends with what was heard.
  {
    nativeLog.length = 0;
    const a = recorder();
    const h = await voice.startVoice(a.cb, { single: true });
    emit('onSpeechPartial', { text: 'half a' });
    await sleep(10);
    h.stop();
    await sleep(1600);
    ok(nativeLog.filter((x) => x === 'cancel').length === 1 && a.ends().length === 1 && a.ends()[0][2] === 'silence', 'N4 fallback: one cancel, one end', JSON.stringify(a.log) + ' ' + nativeLog.join(','));
  }
  // N5/N6: silence and permission kinds.
  {
    const a = recorder();
    await voice.startVoice(a.cb, { single: true, owner: 'assistant' });
    emit('onSpeechError', { code: 7 }); emit('onSpeechEnd');
    await sleep(20);
    ok(JSON.stringify(a.log) === JSON.stringify([['error', 'silence'], ['end', '', 'silence']]), 'N5 silence', JSON.stringify(a.log));
    const b = recorder();
    await voice.startVoice(b.cb, { single: true, owner: 'assistant' });
    emit('onSpeechError', { code: 9 }); emit('onSpeechEnd');
    await sleep(20);
    ok(JSON.stringify(b.log) === JSON.stringify([['error', 'permission'], ['end', '', 'error']]), 'N6 permission', JSON.stringify(b.log));
  }
  // N7: start rejected.
  {
    failNextStart = Object.assign(new Error('x'), { code: 'ERR_SPEECH_UNAVAILABLE' });
    const a = recorder();
    const h = await voice.startVoice(a.cb, { single: true });
    ok(h === null && JSON.stringify(a.log) === JSON.stringify([['error', 'unavailable']]) && voice.voiceBusy() === null, 'N7 unavailable, null, mic free', JSON.stringify(a.log));
  }
  // N8: continuous dictation restarts after each phrase and joins them.
  {
    nativeLog.length = 0;
    const a = recorder();
    const h = await voice.startVoice(a.cb);
    emit('onSpeechResult', { text: 'one' }); emit('onSpeechEnd');
    await sleep(20);
    emit('onSpeechResult', { text: 'two' }); emit('onSpeechEnd');
    await sleep(20);
    h.stop();
    emit('onSpeechEnd');
    await sleep(20);
    ok(nativeLog.filter((x) => x === 'start').length === 3 && JSON.stringify(a.ends()) === JSON.stringify([['end', 'one two', 'done']]), 'N8 restarts and joins', nativeLog.join(',') + ' ' + JSON.stringify(a.ends()));
  }
  // N9: permission helper; idle listener.
  {
    ok((await voice.ensureMicPermission()) === true, 'N9 ensureMicPermission');
    let idle = 0;
    const off = voice.onVoiceIdle(() => idle++);
    const h = await voice.startVoice(recorder().cb, { single: true });
    h.cancel();
    await sleep(5);
    off();
    ok(idle === 1, 'N9 idle after cancel');
  }
  // Speech: speechOutAvailable false until started, and it warms the engine up (throttled).
  {
    nativeLog.length = 0;
    ok(speech.speechOutAvailable() === false && nativeLog.includes('prepare'), 'S1 not ready yet, engine warming up', nativeLog.join(','));
    speech.primeSpeech();
    ok(nativeLog.filter((x) => x === 'prepare').length === 1, 'S1 warm-up throttled');
    // The normal path on the phone: the engine reports onSpeakDone with the utterance id.
    let done = false;
    const p = speech.speak('Logged 72.4 kilos.').then(() => (done = true));
    await sleep(20);
    ok(!done && speech.isSpeaking() && spokenIds.length === 1, 'S2 speaking until the engine reports');
    emit('onSpeakDone', { id: spokenIds[0], stopped: false });
    await sleep(20);
    ok(done && !speech.isSpeaking(), 'S2 onSpeakDone with its id resolves speak()');
    // A second reply flushes the first; the first's late report must not resolve the second.
    let firstDone = false; let secondDone = false;
    const p1 = speech.speak('First.').then(() => (firstDone = true));
    await sleep(20);
    const p2 = speech.speak('Second.').then(() => (secondDone = true));
    await sleep(20);
    ok(firstDone && !secondDone, 'S2 flush resolves the earlier speak at once');
    emit('onSpeakDone', { id: spokenIds[1], stopped: true });
    await sleep(20);
    ok(!secondDone, 'S2 an old id does not resolve the newer speak');
    emit('onSpeakError', { id: spokenIds[2], code: -1 });
    await sleep(20);
    ok(secondDone, 'S2 onSpeakError with its id resolves it');
    await p1; await p2;
    const p3 = speech.speak('Third.');
    await sleep(20);
    speech.stopSpeaking();
    await p3;
    done = true;
    ok(done && !speech.isSpeaking() && nativeLog.includes('stopSpeaking'), 'S3 stopSpeaking resolves and tells the engine');
  }
  console.log(`${pass}/${pass + fail} passed`);
  process.exit(fail ? 1 : 0);
})();
