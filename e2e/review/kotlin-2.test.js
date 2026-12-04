// kotlin-2: a TextToSpeech whose engine stopped working must be dropped, so replies don't stay silent until the app
// process restarts. Run from macrosnap/: node e2e/unit.js e2e/review/kotlin-2.test.js
//
// Finding (docs/voice/review-2026-11-27.md, kotlin-2): when engine.speak() itself failed (typically because the engine's
// binding died: Google's speech engine was updated while MacroSnap stayed in memory), startUtterance emitted
// onSpeakError but kept `tts` and `ttsReady`. Every later reply failed the same way, and speechOutAvailable() stayed
// true, so speech.ts never warmed a new engine up.
//
// Kotlin doesn't run under node and the trigger is a framework event, so this is a static check of
// MacroSnapNativeModule.kt with comments stripped, like e2e/unit/assistantSafety.test.js. It pins what the fix adds:
//  1. the audio-focus refusal (a call or other audio, not a dead engine) never resets the engine;
//  2. when engine.speak fails, onSpeakError is emitted first and the engine is reset after it;
//  3. the reset reads a clock, is skipped within a gap of a few seconds (about 10 s) of the last reset, stamps the time
//     only when it resets, and ends in shutdownTts(), which drops `tts` so the next speak() cold-starts (createTts);
//  4. the failed reply is not retried or deferred natively (JS has settled it and reopens the mic ~700 ms later).
// KOTLIN2_FILE=<path> checks another copy instead (the before-fixes snapshot fails).
const fs = require('fs');
const path = require('path');

const FILE = process.env.KOTLIN2_FILE
  ? path.resolve(process.env.KOTLIN2_FILE)
  : path.join(__dirname, '..', '..', 'modules/macrosnap-native/android/src/main/java/expo/modules/macrosnapnative/MacroSnapNativeModule.kt');

let pass = 0;
let fail = 0;
const ok = (cond, name, extra = '') => {
  if (cond) {
    pass++;
    console.log('ok  ', name);
  } else {
    fail++;
    console.log('FAIL', name, extra);
  }
};
const finish = () => {
  console.log(`${pass}/${pass + fail} passed`);
  process.exit(fail ? 1 : 0);
};

if (!fs.existsSync(FILE)) {
  ok(false, 'Kotlin module found', FILE);
  finish();
}

// Comments out: blocks, then line comments at a line start or after whitespace (the file has no "//" inside strings).
const code = fs.readFileSync(FILE, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');

/** From an opening `open` char at or after `from`, the text up to its matching close ('' when there is none). */
function balanced(src, from, open = '{', close = '}') {
  const start = src.indexOf(open, from);
  if (start < 0) return { body: '', start: -1, end: -1 };
  let depth = 0;
  for (let i = start; i < src.length; i++) {
    if (src[i] === open) depth++;
    else if (src[i] === close && --depth === 0) return { body: src.slice(start + 1, i), start: start + 1, end: i };
  }
  return { body: '', start: -1, end: -1 };
}

/** A block-bodied function's body, an expression body's line, or null. */
function fnBody(name) {
  const m = new RegExp(`\\bfun\\s+${name}\\s*\\(`).exec(code);
  if (!m) return null;
  const params = balanced(code, m.index + m[0].length - 1, '(', ')');
  if (params.end < 0) return null;
  const rest = code.slice(params.end + 1);
  const head = /^\s*(:\s*[\w.<>?, ]+?)?\s*([{=])/.exec(rest);
  if (!head) return null;
  if (head[2] === '=') return rest.slice(head[0].length).split('\n')[0];
  return balanced(code, params.end + 1 + head[0].length - 1).body;
}

/** Every `if (...)` in src: its condition (balanced parentheses), where it starts, and the block that follows. */
function ifs(src) {
  const out = [];
  const re = /\bif\s*\(/g;
  let m;
  while ((m = re.exec(src))) {
    const cond = balanced(src, m.index + m[0].length - 1, '(', ')');
    if (cond.end < 0) continue;
    const after = src.slice(cond.end + 1);
    const block = /^\s*\{/.test(after) ? balanced(src, cond.end + 1) : { body: after.split('\n')[0], start: cond.end + 1, end: -1 };
    out.push({ cond: cond.body, at: m.index, block: block.body });
  }
  return out;
}

const call = (name) => new RegExp(`\\b${name}\\s*\\(`);
const firstCall = (src, names) => {
  let best = null;
  for (const name of names) {
    const m = call(name).exec(src);
    if (m && (!best || m.index < best.at)) best = { name, at: m.index };
  }
  return best;
};

// Functions that end in shutdownTts() (the existing teardown that drops `tts`), and shutdownTts itself.
const allFns = [...code.matchAll(/\bfun\s+(\w+)\s*\(/g)].map((m) => m[1]);
const resetters = ['shutdownTts', ...allFns.filter((f) => f !== 'shutdownTts' && call('shutdownTts').test(fnBody(f) ?? ''))];

const start = fnBody('startUtterance');
ok(!!start, 'startUtterance found');
if (!start) finish();

// 1. The focus refusal is a call or other audio, not a broken engine: it reports and returns, nothing more.
const focus = ifs(start).find((x) => /requestFocus\s*\(/.test(x.cond));
ok(!!focus && /ERR_NO_FOCUS/.test(focus.block) && /\breturn\s+false\b/.test(focus.block), 'focus refusal: onSpeakError ERR_NO_FOCUS, then return false');
ok(!!focus && !firstCall(focus.block, resetters) && !/\btts\s*=\s*null\b/.test(focus.block), 'focus refusal: the engine is kept (no reset)', focus ? focus.block.trim() : '');

// 2. engine.speak failed: say so for this reply, then drop the engine.
const speakAt = start.search(/\.speak\s*\(/);
ok(speakAt >= 0, 'startUtterance calls engine.speak');
const tail = speakAt >= 0 ? start.slice(speakAt) : '';
const failed = ifs(tail).find((x) => /"onSpeakError"/.test(x.block));
ok(!!failed, 'speak failure: a branch after engine.speak emits onSpeakError');
const block = failed ? failed.block : '';
const emitAt = block.indexOf('"onSpeakError"');
const reset = firstCall(block, resetters);
ok(!!reset && reset.at > emitAt, 'speak failure: the engine is reset after onSpeakError', `resetters: ${resetters.join(', ')}; branch: ${block.trim()}`);

// 3. The reset path (the helper the branch calls, or the branch itself when it calls shutdownTts directly).
const resetPath = !reset ? '' : reset.name === 'shutdownTts' ? block : fnBody(reset.name) ?? '';
const shutdownAt = resetPath.search(call('shutdownTts'));
ok(shutdownAt >= 0, 'reset ends in shutdownTts() (tts dropped, so the next speak cold-starts)');
ok(/SystemClock\.(elapsedRealtime|uptimeMillis)\s*\(\)|System\.(currentTimeMillis|nanoTime)\s*\(\)/.test(resetPath), 'reset reads a clock');
const consts = new Map([...code.matchAll(/\bconst\s+val\s+(\w+)\s*=\s*([\d_]+)L?\b/g)].map((m) => [m[1], Number(m[2].replace(/_/g, ''))]));
const gapOf = (cond) => {
  for (const [name, value] of consts) if (new RegExp(`\\b${name}\\b`).test(cond)) return value;
  const lit = cond.match(/\b\d[\d_]{3,}L?\b/);
  return lit ? Number(lit[0].replace(/[_L]/g, '')) : null;
};
const gate = ifs(resetPath).find((x) => {
  const gap = gapOf(x.cond);
  return gap !== null && gap >= 5000 && gap <= 30000;
});
ok(!!gate && gate.at < shutdownAt, 'reset is skipped within a 5-30 s gap of the last one', gate ? `gap ${gapOf(gate.cond)} ms` : resetPath.trim());
const fields = new Set([...code.matchAll(/^\s*(?:(?:@\w+|private|internal|protected)\s+)*var\s+(\w+)/gm)].map((m) => m[1]));
const stamp = [...resetPath.matchAll(/\b(\w+)\s*=(?!=)/g)].find((m) => fields.has(m[1]) && gate && new RegExp(`\\b${m[1]}\\b`).test(gate.cond));
ok(!!stamp && stamp.index > gate.at && stamp.index < shutdownAt, 'reset stamps its time only when it resets (after the gap check, before shutdownTts)');
const shutdown = fnBody('shutdownTts') ?? '';
ok(/\btts\s*=\s*null\b/.test(shutdown) && /\bttsReady\s*=\s*false\b/.test(shutdown), 'shutdownTts drops the engine (tts = null, ttsReady = false)');
ok(call('createTts').test(fnBody('speakNow') ?? ''), 'speakNow starts a new engine when there is none (cold start)');

// 4. No native retry or deferred work: JS has already settled this reply and reopens the mic shortly after.
const noRetry = (src) => !/\.speak\s*\(/.test(src) && !call('startUtterance').test(src) && !call('speakNow').test(src) && !/\bpendingUtterance\s*=\s*(?!null\b)/.test(src);
const noDefer = (src) => !/\.(post|postDelayed|postAtTime|postAtFrontOfQueue)\s*\(/.test(src) && !/\blaunch\s*\{/.test(src);
ok(!!failed && noRetry(block) && noRetry(resetPath), 'the failed reply is not retried natively');
ok(!!failed && noDefer(block) && noDefer(resetPath), 'the reset runs at once on the main thread (nothing posted)');

finish();
