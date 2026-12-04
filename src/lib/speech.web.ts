import type { SpeechModule } from './assistantTypes';

/**
 * Spoken replies, web build: the browser's speechSynthesis. Same functions as the Android version in speech.ts.
 *
 * speak() resolves on every path (finished, stopped, replaced by the next speak(), an error, no synthesis, or a
 * watchdog when the browser never fires `end`, which headless Chrome and some Safari versions do), because the voice
 * loop waits on it before it opens the microphone again. It never rejects.
 *
 * iPhone: Safari only starts speech that was first started from a tap. primeSpeech() speaks an empty utterance
 * inside the tap that opens voice mode; after that, replies spoken after awaits are allowed for the page's life.
 */

type UtteranceCtor = typeof SpeechSynthesisUtterance;

/** Enough for slow speech, never forever. */
const watchdogMs = (text: string) => Math.min(120_000, 5_000 + text.length * 80);
/** Long replies go out in pieces: some network voices (Chrome desktop) cut off long utterances. */
const CHUNK_CHARS = 200;
/** Safari can drop a speak() issued right after cancel(); wait this long when something had to be cut off first. */
const AFTER_CANCEL_MS = 60;

let seq = 0;
let pending: { token: number; done: () => void; timer: ReturnType<typeof setTimeout> } | null = null;
/** Strong references to what is queued: a garbage-collected utterance can lose its `end` event (Chrome). */
let alive: SpeechSynthesisUtterance[] = [];
/** undefined = not chosen yet (or the voice list changed); null = let the browser choose for `lang`. */
let voice: SpeechSynthesisVoice | null | undefined;

function synth(): SpeechSynthesis | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  return window.speechSynthesis ?? null;
}

function utteranceCtor(): UtteranceCtor | null {
  if (typeof window === 'undefined') return null;
  const U = (window as unknown as { SpeechSynthesisUtterance?: UtteranceCtor }).SpeechSynthesisUtterance;
  return typeof U === 'function' ? U : null;
}

const isEnglish = (lang: string | undefined | null) => /^en([-_]|$)/i.test(lang ?? '');

/** The replies are English: the phone's English variant when it has one (en-CA, en-GB…), else US English. */
function speechLang(): string {
  const lang = typeof navigator !== 'undefined' ? navigator.language : '';
  return isEnglish(lang) ? lang : 'en-US';
}

/**
 * The device's default voice when it speaks English; otherwise null, and the browser picks its own voice for the
 * utterance's `lang`. Never "the first English voice in the list": macOS and iOS list novelty voices (Bells,
 * Zarvox…) under en-US. undefined when the list isn't loaded yet (Chrome fills it after `voiceschanged`).
 */
function pickVoice(): SpeechSynthesisVoice | null | undefined {
  let list: SpeechSynthesisVoice[];
  try {
    list = synth()?.getVoices() ?? [];
  } catch {
    return null;
  }
  if (!list.length) return undefined;
  const english = list.filter((v) => isEnglish(v.lang));
  const want = speechLang().replace('_', '-').toLowerCase();
  return (
    english.find((v) => v.default && v.lang.replace('_', '-').toLowerCase() === want) ?? english.find((v) => v.default) ?? null
  );
}

// Choose again when the browser's voice list changes (Chrome loads it late; voices can be installed meanwhile).
const synthAtLoad = synth();
if (synthAtLoad && typeof synthAtLoad.addEventListener === 'function') {
  synthAtLoad.addEventListener('voiceschanged', () => {
    voice = undefined;
  });
}

/** Sentence-sized pieces of at most CHUNK_CHARS. */
function chunks(text: string): string[] {
  // A sentence ends at punctuation followed by a space, so "72.4 kilos" stays whole. No regex lookbehind here:
  // older iOS Safari cannot parse it, and a parse error would break the whole app.
  const sentences = text
    .replace(/([.!?])\s+/g, '$1\n')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  const out: string[] = [];
  let cur = '';
  const add = (piece: string) => {
    if (!piece) return;
    if (!cur) cur = piece;
    else if (cur.length + 1 + piece.length <= CHUNK_CHARS) cur = `${cur} ${piece}`;
    else {
      out.push(cur);
      cur = piece;
    }
  };
  for (const sentence of sentences) {
    let rest = sentence;
    // A very long sentence breaks at the last space that fits (a hard cut only if there is none).
    while (rest.length > CHUNK_CHARS) {
      let cut = rest.lastIndexOf(' ', CHUNK_CHARS);
      if (cut < CHUNK_CHARS / 2) cut = CHUNK_CHARS;
      add(rest.slice(0, cut).trim());
      rest = rest.slice(cut).trim();
    }
    add(rest);
  }
  if (cur) out.push(cur);
  return out.length ? out : [text];
}

/** Resolves the waiting speak() (only the one with this token, when given). */
function settle(token?: number): void {
  if (!pending || (token !== undefined && pending.token !== token)) return;
  const p = pending;
  pending = null;
  alive = [];
  clearTimeout(p.timer);
  p.done();
}

/**
 * A real failure on one piece: resolve, and cut the rest so nothing keeps talking after speak() has returned.
 * An old reply's 'interrupted'/'canceled' error (cancel() fires them, synchronously or later) has an old token and
 * changes nothing.
 */
function fail(token: number): void {
  if (pending?.token !== token) return;
  settle(token);
  const s = synth();
  try {
    if (s && (s.speaking || s.pending)) s.cancel();
  } catch {
    // Nothing left to stop.
  }
}

export function speechOutAvailable(): boolean {
  return !!synth() && !!utteranceCtor();
}

export function speak(text: string): Promise<void> {
  const say = text.trim();
  const s = synth();
  const U = utteranceCtor();
  if (!say || !s || !U) return Promise.resolve();
  // Replaces whatever is playing: the speak() that was waiting on it resolves now.
  settle();
  let cutOff = false;
  try {
    cutOff = s.speaking || s.pending;
    if (cutOff) s.cancel();
  } catch {
    cutOff = false;
  }
  const token = ++seq;
  if (voice === undefined) voice = pickVoice();
  return new Promise<void>((done) => {
    pending = { token, done, timer: setTimeout(() => settle(token), watchdogMs(say)) };
    const start = () => {
      if (pending?.token !== token) return; // stopped or replaced meanwhile
      try {
        if (s.paused) s.resume(); // Chrome can be left paused, which would queue the reply forever
      } catch {
        // Not every browser has pause/resume.
      }
      try {
        const parts = chunks(say);
        for (let i = 0; i < parts.length; i++) {
          if (pending?.token !== token) return;
          const u = new U(parts[i]);
          u.lang = voice?.lang ?? speechLang();
          if (voice) {
            try {
              u.voice = voice;
            } catch {
              // Keep the browser's choice for `lang`.
            }
          }
          u.onerror = () => fail(token);
          if (i === parts.length - 1) u.onend = () => settle(token);
          alive.push(u);
          s.speak(u);
        }
      } catch {
        fail(token); // never reject, never leave the rest playing
      }
    };
    if (cutOff) setTimeout(start, AFTER_CANCEL_MS);
    else start();
  });
}

export function stopSpeaking(): void {
  settle();
  // Always ask the browser, even with nothing waiting here: a watchdog may have resolved speak() while the browser
  // was still talking, and the microphone must never open over a reply.
  const s = synth();
  try {
    if (s && (s.speaking || s.pending)) s.cancel();
  } catch {
    // Nothing to stop.
  }
}

export function isSpeaking(): boolean {
  return pending !== null;
}

/**
 * Call synchronously inside the tap that opens voice mode. Safari on iPhone lets a page speak only after it first
 * called speak() from a tap; an empty utterance does that silently. Skipped while a reply is playing (the page is
 * evidently allowed to speak already).
 */
export function primeSpeech(): void {
  const s = synth();
  const U = utteranceCtor();
  if (!s || !U || pending) return;
  try {
    const u = new U('');
    u.lang = speechLang();
    s.speak(u);
  } catch {
    // The first reply may then stay silent on iPhone; it is still shown.
  }
}

if (typeof document !== 'undefined') {
  // A hidden page must not keep talking (and Safari may pause it half-way and resume much later).
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') stopSpeaking();
  });
}

export const speechModule = { speak, stopSpeaking, isSpeaking, speechOutAvailable, primeSpeech } satisfies SpeechModule;
