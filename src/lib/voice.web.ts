import { language, recognitionSample } from './recognition';
import type { VoiceErrorKind, VoiceModuleSurface, VoiceOwner } from './assistantTypes';
import { stopSpeaking } from './speech';
import type { VoiceCallbacks, VoiceHandle, VoiceOptions } from './voice';

/**
 * Voice typing in the browser, through the Web Speech API (Chrome, Edge,
 * Safari). Same interface as the Android version in voice.ts, including one
 * live session at a time with an owner ('screen' takes the mic, ending the
 * session it replaces through onEnd('', 'preempted'); 'assistant' never takes
 * it from a screen). Where the browser has no speech recognition (some
 * home-screen web apps), the mic button simply does not appear and the
 * keyboard's own dictation still works.
 *
 * Nothing in startVoice() is awaited: called synchronously inside a tap, it
 * starts recognition inside that tap, which Safari requires.
 */
export type { VoiceCallbacks, VoiceHandle, VoiceOptions } from './voice';

interface RecognitionResult {
  isFinal: boolean;
  length: number;
  [i: number]: { transcript: string };
}
interface Recognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((e: { results: ArrayLike<RecognitionResult> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type RecognitionCtor = new () => Recognition;

function ctor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function voiceSupported(): boolean {
  return !!ctor();
}

const MESSAGES: Record<string, string> = {
  'not-allowed': 'Microphone access is blocked. Allow it for this site in your browser settings.',
  'service-not-allowed': "This browser doesn't allow voice typing here. Use the keyboard's mic instead.",
  'no-speech': "Didn't hear anything. Tap the mic and talk.",
  'audio-capture': 'No microphone was found.',
  network: 'Voice typing needs an internet connection.',
  'language-not-supported': "Voice typing doesn't support this language in this browser.",
};

/** What a recognition error means for the caller (by code, never by message). Anything else is 'other'. */
const KINDS: Record<string, VoiceErrorKind> = {
  'no-speech': 'silence',
  'not-allowed': 'permission',
  // Safari with Siri & Dictation off, or a home-screen app without speech: retrying cannot help.
  'service-not-allowed': 'unavailable',
  'audio-capture': 'unavailable',
  'language-not-supported': 'unavailable',
};

/** A session never runs longer than this (as on Android), so the mic can never stay claimed forever. */
const MAX_SESSION_MS = 3 * 60_000;
/** After stop(), give the browser this long to deliver the last phrase and `end`; some never send `end`. */
const STOP_FALLBACK_MS = 3000;

const join = (a: string, b: string) => [a.trim(), b.trim()].filter(Boolean).join(' ');

/** Runs a callback that belongs to someone else (a session being replaced) without letting it break this start. */
function safely(fn: () => void): void {
  try {
    fn();
  } catch {
    // Their problem; the new session still starts.
  }
}

/* ------------------------------------------------ one mic, one owner */

interface Session {
  owner: VoiceOwner;
  /** Another session took the mic: stop listening and end through onEnd('', 'preempted'). */
  preempt(): void;
}

let live: Session | null = null;
const idleListeners = new Set<() => void>();

function claim(session: Session): void {
  const previous = live;
  live = session;
  if (previous) previous.preempt();
}

function release(session: Session): void {
  if (live !== session) return;
  live = null;
  // Later, and only if the mic is still free: an onEnd handler may start the next session straight away.
  setTimeout(() => {
    if (live) return;
    for (const listener of [...idleListeners]) safely(listener);
  }, 0);
}

/** Who has the microphone right now, if anyone. */
export function voiceBusy(): VoiceOwner | null {
  return live?.owner ?? null;
}

/**
 * Called whenever the microphone becomes free (after any session ends, the caller's own included), unless a new
 * session has started by then. Returns an unsubscribe function.
 */
export function onVoiceIdle(cb: () => void): () => void {
  idleListeners.add(cb);
  return () => {
    idleListeners.delete(cb);
  };
}

/** The browser asks for the microphone itself when recognition starts. */
export async function ensureMicPermission(): Promise<boolean> {
  return true;
}

export async function startVoice(cb: VoiceCallbacks, opts: VoiceOptions = {}): Promise<VoiceHandle | null> {
  const owner: VoiceOwner = opts.owner ?? 'screen';
  const Ctor = ctor();
  if (!Ctor) {
    cb.onError('Voice typing is not available in this browser.', 'unavailable');
    return null;
  }
  // The assistant never takes the mic from a screen's own mic button.
  if (owner === 'assistant' && live?.owner === 'screen') return null;
  // Never listen over a spoken reply: the recogniser would type out the app's own voice.
  stopSpeaking();

  let rec: Recognition;
  try {
    rec = new Ctor();
  } catch {
    cb.onError('Voice typing could not start. Try again.', 'other');
    return null;
  }
  // One phrase for commands (the browser stops after it), open-ended for dictation.
  rec.continuous = !opts.single;
  rec.interimResults = true;
  try { rec.maxAlternatives = 5; } catch { /* Some engines always return one. */ }
  rec.lang = language() || (typeof navigator !== 'undefined' && navigator.language) || 'en-US';

  let committed = '';
  let interim = '';
  let active = true;
  let ready = false;
  let failed = false;
  /** Ended by an error or an abort: words still in progress may be cut short ("80 for 2…"), so they are dropped. */
  let truncated = false;
  let stopRequested = false;
  let limit: ReturnType<typeof setTimeout> | null = null;
  let stopTimer: ReturnType<typeof setTimeout> | null = null;
  const heard = () => join(committed, interim);
  // Safari can end cleanly without marking the last phrase final, so a clean end keeps what was shown (finals plus
  // the phrase in progress). After an error or an abort only finished phrases count, as before.
  const finalText = () => (truncated ? committed : heard());

  const session: Session = { owner, preempt };

  /** No more callbacks from here on. Handlers only (no addEventListener), so nothing can fire twice or late. */
  function teardown() {
    active = false;
    if (limit) clearTimeout(limit);
    if (stopTimer) clearTimeout(stopTimer);
    rec.onstart = null;
    rec.onresult = null;
    rec.onerror = null;
    rec.onend = null;
  }

  function abort() {
    try {
      rec.abort();
    } catch {
      // Never started.
    }
  }

  function preempt() {
    if (!active) return;
    teardown();
    abort();
    // Ends like a session that heard nothing, so mic buttons reset the way they always have.
    safely(() => cb.onEnd('', 'preempted'));
  }

  function finish() {
    if (!active) return;
    teardown();
    release(session);
    const text = finalText();
    cb.onEnd(text, failed ? 'error' : text.trim() ? 'done' : 'silence');
  }

  rec.onstart = () => {
    if (!active || ready) return;
    ready = true;
    cb.onReady?.();
  };
  rec.onresult = (e) => {
    if (!active) return;
    // Rebuilt from the whole result list each time: browsers revise earlier phrases.
    let finals = '';
    let pending = '';
    for (let i = 0; i < e.results.length; i++) {
      const r = e.results[i];
      if (!r?.[0]) continue;
      if (r.isFinal) {
        const alternatives = owner === 'assistant' || opts.vocabulary
          ? Array.from(r).slice(1, 5).map(choice => choice.transcript) : [];
        const sample = recognitionSample(r[0].transcript, alternatives);
        cb.onSample?.(sample);
        finals = join(finals, sample.chosen);
      } else pending = join(pending, r[0].transcript);
    }
    committed = finals;
    interim = pending;
    cb.onText(join(finals, pending));
  };
  rec.onerror = (e) => {
    if (!active) return;
    if (e.error === 'aborted') {
      // The browser cut it off (another recogniser, a hidden page): no message, but the phrase in progress is dropped.
      truncated = true;
      return;
    }
    if (e.error === 'no-speech' && heard()) return;
    const kind = KINDS[e.error] ?? 'other';
    if (kind !== 'silence') {
      failed = true;
      truncated = true;
    }
    cb.onError(MESSAGES[e.error] ?? 'Voice typing stopped unexpectedly. Try again.', kind);
  };
  rec.onend = () => finish();

  const handle: VoiceHandle = {
    stop() {
      if (!active || stopRequested) return;
      stopRequested = true;
      try {
        rec.stop();
      } catch {
        // Not started yet; the fallback below ends it.
      }
      if (!active) return; // `end` already came
      stopTimer = setTimeout(() => {
        if (!active) return;
        finish();
        abort();
      }, STOP_FALLBACK_MS);
    },
    cancel() {
      if (!active) return;
      teardown();
      abort();
      release(session);
    },
  };

  claim(session);
  // A replaced session's onEnd may itself have started another session.
  if (!active) return null;
  try {
    rec.start();
  } catch {
    teardown();
    release(session);
    cb.onError('Voice typing could not start. Try again.', 'other');
    return null;
  }
  // Ended inside start() already (onEnd has run): callers keep a handle only if it can still end later.
  if (!active) return null;
  limit = setTimeout(() => handle.stop(), MAX_SESSION_MS);
  return handle;
}

export const voiceModule = { startVoice, voiceSupported, voiceBusy, onVoiceIdle, ensureMicPermission } satisfies VoiceModuleSurface;
