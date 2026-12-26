import { commandHints, foodHints, gymHints, language, recognitionSample, type RecognitionSample } from './recognition';
import { PermissionsAndroid, Platform } from 'react-native';

import type { VoiceEndReason, VoiceErrorKind, VoiceModuleSurface, VoiceOwner } from './assistantTypes';
import { nativeModule } from './macrosnapNative';
import { stopSpeaking } from './speech';

/**
 * Voice typing on Android, through the phone's own speech recogniser (Google's
 * on a Pixel), so words appear in the box while you talk. A recogniser stops
 * after each phrase; this keeps listening for the next one until you tap stop
 * or go quiet, so a long note comes out as one piece of text.
 *
 * One microphone, one owner. The phone has a single recogniser and its events
 * carry no session id, so two sessions at once would swap transcripts (Say your
 * set and the voice assistant would both log "80 for 6"). Only one session is
 * live at a time, with an owner:
 *   - 'screen' (the default: mic buttons, Say your set) always takes the mic. A
 *     session it replaces ends through its own onEnd('', 'preempted'), never a
 *     silent cancel, so its button resets exactly as it does after silence.
 *   - 'assistant' (the voice assistant) never takes the mic from a screen: its
 *     start resolves null while a screen session is live (see voiceBusy()).
 * The mic also never opens over a spoken reply: starting a session stops speech.
 *
 * The web build has the same interface in voice.web.ts (the browser's Web
 * Speech API).
 */
export interface VoiceCallbacks {
  /** Everything heard so far in this session: finished phrases plus the one in progress. */
  onText(spoken: string): void;
  /** Microphone level, 0-1, for the pulsing button. */
  onLevel?(level: number): void;
  /** `kind` tells going quiet ('silence') from a refused or missing mic and other failures, without matching words. */
  onError(message: string, kind?: VoiceErrorKind): void;
  /** The session is over; `spoken` is the final text ('' when another session took the mic: reason 'preempted'). */
  onEnd(spoken: string, reason?: VoiceEndReason): void;
  /** The microphone is open and listening (the recogniser is ready for speech). */
  onReady?(): void;
  onSample?(sample: RecognitionSample): void;
}

export interface VoiceOptions {
  /** Stop after the first phrase: for commands like "80 kilos for 8" rather than dictation. */
  single?: boolean;
  /** The words to expect: food, sets and exercises, or the voice test's mix. The assistant's default is commands. */
  vocabulary?: 'meal' | 'gym' | 'test';
  /** Who is listening; 'screen' unless the voice assistant says otherwise. */
  owner?: VoiceOwner;
}

export interface VoiceHandle {
  /** Finish: keeps what was said so far. */
  stop(): void;
  /** Abandon without further callbacks (screen closed). */
  cancel(): void;
}

// android.speech.SpeechRecognizer error codes.
const NO_SPEECH = 6;
const NO_MATCH = 7;
const INSUFFICIENT_PERMISSIONS = 9;
const LANGUAGE_NOT_SUPPORTED = 12;
const LANGUAGE_UNAVAILABLE = 13;
const MESSAGES: Record<number, string> = {
  1: 'Voice typing timed out reaching the speech service. Check your connection.',
  2: 'Voice typing needs a connection right now. Check your internet.',
  3: 'The microphone could not record. Another app may be using it.',
  4: 'The speech service had a problem. Try again.',
  5: 'Voice typing stopped.',
  6: "Didn't hear anything. Tap the mic and talk.",
  7: "Didn't catch that. Try again a little closer to the phone.",
  8: 'The speech service is busy. Try again in a second.',
  9: 'MacroSnap needs microphone permission for voice typing.',
  10: 'Too many voice requests. Wait a moment and try again.',
  11: 'The speech service disconnected. Try again.',
  12: "Your phone's speech service does not support this language.",
  13: 'The speech language pack is not downloaded on this phone.',
};

/** What a recogniser error means for the caller (by code, never by message). */
function kindFor(code: number): VoiceErrorKind {
  if (code === NO_SPEECH || code === NO_MATCH) return 'silence';
  if (code === INSUFFICIENT_PERMISSIONS) return 'permission';
  // Trying again cannot help without a language pack.
  if (code === LANGUAGE_NOT_SUPPORTED || code === LANGUAGE_UNAVAILABLE) return 'unavailable';
  return 'other';
}

/** A session never runs longer than this, so a noisy room cannot keep it listening forever. */
const MAX_SESSION_MS = 3 * 60_000;
/** After stop(), give the recogniser this long to hand over the last phrase. */
const STOP_FALLBACK_MS = 1500;

export function voiceSupported(): boolean {
  if (Platform.OS !== 'android' || !nativeModule) return false;
  try {
    return nativeModule.speechAvailable();
  } catch {
    return false;
  }
}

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

/** The one session that is starting or listening. */
let live: Session | null = null;
/**
 * The session that most recently asked the recogniser to start. cancelSpeech destroys whichever recogniser is
 * current, and native calls run in order, so a session may stop "its" recogniser only while no newer session has
 * asked for one (otherwise the newer start replaces it anyway, and a cancel would kill the newer one).
 */
let nativeStarter: Session | null = null;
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

/** Who has the microphone right now (starting or listening), if anyone. */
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

async function micPermission(owner: VoiceOwner): Promise<boolean> {
  const perm = PermissionsAndroid.PERMISSIONS.RECORD_AUDIO;
  if (await PermissionsAndroid.check(perm)) return true;
  const result = await PermissionsAndroid.request(
    perm,
    owner === 'assistant'
      ? {
          title: 'Talk to MacroSnap',
          message: 'MacroSnap uses the microphone only while it shows it is listening, to hear what you ask.',
          buttonPositive: 'Allow',
          buttonNegative: 'Not now',
        }
      : {
          title: 'Voice typing',
          message: 'MacroSnap uses the microphone only while the mic button is red, to type out what you say.',
          buttonPositive: 'Allow',
          buttonNegative: 'Not now',
        },
  );
  return result === PermissionsAndroid.RESULTS.GRANTED;
}

/**
 * Asks for the microphone if it hasn't been allowed yet (the system dialog pauses the app). The voice assistant calls
 * this before its first listen so the dialog never interrupts a listening session.
 */
export async function ensureMicPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;
  try {
    return await micPermission('assistant');
  } catch {
    return false;
  }
}

/**
 * Starts listening. Resolves to null (after calling onError) if voice typing cannot start; also null, with no
 * callback, for an 'assistant' start while a screen session holds the mic, and null after onEnd('', 'preempted') if
 * another session took the mic while this one was still starting.
 */
export async function startVoice(cb: VoiceCallbacks, opts: VoiceOptions = {}): Promise<VoiceHandle | null> {
  const owner: VoiceOwner = opts.owner ?? 'screen';
  const mod = nativeModule;
  const hints = opts.vocabulary === 'gym' ? gymHints : owner === 'assistant' || opts.vocabulary === 'test' ? commandHints :
    opts.vocabulary === 'meal' ? foodHints : [];
  const locale = language() || null;
  const begin = () => mod!.startSpeechWithHints && hints.length
    ? mod!.startSpeechWithHints(locale, hints) : mod!.startSpeech(locale);
  if (!mod || !voiceSupported()) {
    cb.onError('Voice typing is not available on this phone.', 'unavailable');
    return null;
  }
  // The assistant never takes the mic from a screen's own mic button.
  if (owner === 'assistant' && live?.owner === 'screen') return null;
  // Never listen over a spoken reply: the recogniser would type out the app's own voice.
  stopSpeaking();

  let active = true;
  let ready = false;
  let stopRequested = false;
  let failed = false;
  let committed = '';
  let heardSomething = false;
  let lastError: number | null = null;
  let fallback: ReturnType<typeof setTimeout> | null = null;
  let limit: ReturnType<typeof setTimeout> | null = null;
  let subs: { remove(): void }[] = [];

  const session: Session = { owner, preempt };

  /** No more callbacks from here on. */
  function teardown() {
    active = false;
    if (limit) clearTimeout(limit);
    if (fallback) clearTimeout(fallback);
    subs.forEach((s) => s.remove());
    subs = [];
  }

  function cancelNative() {
    if (nativeStarter === session) mod!.cancelSpeech().catch(() => undefined);
  }

  function preempt() {
    if (!active) return;
    teardown();
    cancelNative();
    // Ends like a session that heard nothing, so mic buttons reset the way they always have.
    safely(() => cb.onLevel?.(0));
    safely(() => cb.onEnd('', 'preempted'));
  }

  function end() {
    if (!active) return;
    teardown();
    release(session);
    cb.onLevel?.(0);
    cb.onEnd(committed, failed ? 'error' : committed.trim() ? 'done' : 'silence');
  }

  const handle: VoiceHandle = {
    stop() {
      if (!active || stopRequested) return;
      stopRequested = true;
      mod.stopSpeech().catch(() => undefined);
      // Between phrases nothing is listening, so no end event would come.
      fallback = setTimeout(() => {
        cancelNative();
        end();
      }, STOP_FALLBACK_MS);
    },
    cancel() {
      if (!active) return;
      teardown();
      cancelNative();
      release(session);
    },
  };

  claim(session);
  // A replaced session's onEnd may itself have started another session.
  if (!active) return null;

  let allowed = false;
  try {
    allowed = await micPermission(owner);
  } catch {
    allowed = false;
  }
  // Another session took the mic while the permission check (or its dialog) was up: it already got onEnd.
  if (!active) return null;
  if (!allowed) {
    teardown();
    release(session);
    cb.onError('Allow microphone access for MacroSnap to use voice typing.', 'permission');
    return null;
  }

  nativeStarter = session;
  try {
    await begin();
  } catch (e) {
    if (!active) return null;
    teardown();
    cancelNative();
    release(session);
    const code = (e as { code?: string })?.code;
    if (code === 'ERR_MIC_PERMISSION') cb.onError(MESSAGES[INSUFFICIENT_PERMISSIONS], 'permission');
    else cb.onError('Voice typing could not start. Try again.', code === 'ERR_SPEECH_UNAVAILABLE' ? 'unavailable' : 'other');
    return null;
  }
  // Taken over while the recogniser was starting: preempt() already stopped it.
  if (!active) return null;

  // Listen only now. Events carry no session id, but native answers and events reach JS through one queue in order,
  // so anything still on its way from a recogniser this one replaced arrived before startSpeech's answer, not here.
  subs = [
    mod.addListener('onSpeechStart', () => {
      if (!active || ready) return;
      ready = true;
      cb.onReady?.();
    }),
    mod.addListener('onSpeechPartial', ({ text }) => {
      if (!active || !text) return;
      heardSomething = true;
      cb.onText(join(committed, text));
    }),
    mod.addListener('onSpeechResult', ({ text, alternatives }) => {
      if (!active) return;
      if (text) {
        heardSomething = true;
        const sample = recognitionSample(text, hints.length ? alternatives : []);
        cb.onSample?.(sample);
        committed = join(committed, sample.chosen);
      }
      cb.onText(committed);
    }),
    mod.addListener('onSpeechVolume', ({ rms }) => {
      // The recogniser reports roughly -2 dB (silence) to 10 dB (loud speech).
      if (active) cb.onLevel?.(Math.max(0, Math.min(1, (rms + 2) / 12)));
    }),
    mod.addListener('onSpeechError', ({ code }) => {
      if (active) lastError = code;
    }),
    mod.addListener('onSpeechEnd', () => {
      if (!active) return;
      const error = lastError;
      lastError = null;
      if (stopRequested) return end();
      if (error === null) {
        if (opts.single) return end();
        // A phrase finished: listen for the next one.
        nativeStarter = session;
        begin().catch(() => end());
        return;
      }
      if (error === NO_SPEECH || error === NO_MATCH) {
        // Going quiet after talking is the normal way a session ends.
        if (!heardSomething) cb.onError(MESSAGES[error], 'silence');
        return end();
      }
      failed = true;
      cb.onError(MESSAGES[error] ?? 'Voice typing stopped unexpectedly. Try again.', kindFor(error));
      end();
    }),
  ];

  limit = setTimeout(() => handle.stop(), MAX_SESSION_MS);
  return handle;
}

export const voiceModule = { startVoice, voiceSupported, voiceBusy, onVoiceIdle, ensureMicPermission } satisfies VoiceModuleSurface;
