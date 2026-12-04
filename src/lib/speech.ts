import { Platform } from 'react-native';

import type { SpeechModule } from './assistantTypes';
import { nativeModule } from './macrosnapNative';

/**
 * Spoken replies on Android, through the phone's own text-to-speech engine (Google's on a Pixel) in the local
 * module. The web build has the same functions in speech.web.ts (the browser's speechSynthesis).
 *
 * speak() resolves on every path — finished, stopped, replaced by the next speak(), engine error, no engine, an old
 * build without the module functions, or a watchdog if the engine never answers — because the voice loop waits on
 * it before it opens the microphone again. It never rejects.
 *
 * The engine starts lazily (it binds a system service), so speechOutAvailable() turns true only once it has started
 * successfully. primeSpeech() and speechOutAvailable() start it early, so it is ready by the first reply; speak()
 * never waits for that answer: it starts the engine if needed and queues the text.
 */

/** Enough for slow speech plus the engine starting, never forever. */
const watchdogMs = (text: string) => Math.min(120_000, 5_000 + text.length * 80);

/** Don't ask a missing or broken engine to start more often than this. */
const WARM_UP_GAP_MS = 10_000;

let seq = 0;
let pending: { id: string; done: () => void; timer: ReturnType<typeof setTimeout> } | null = null;
let subs: { remove(): void }[] | null = null;
let engineSeen = false;
let lastWarmUp = 0;

/** Resolves the waiting speak() (only the one with this id, when given). */
function settle(id?: string): void {
  if (!pending || (id !== undefined && pending.id !== id)) return;
  const p = pending;
  pending = null;
  clearTimeout(p.timer);
  p.done();
}

/** The native module when this build can speak at all (Android, with the text-to-speech functions). */
function ttsModule() {
  const mod = nativeModule;
  if (Platform.OS !== 'android' || !mod || typeof mod.speak !== 'function') return null;
  return mod;
}

/** A text-to-speech engine is installed. A yes is remembered; a no is asked again next time (a cheap query). */
function engineInstalled(): boolean {
  if (engineSeen) return true;
  const mod = ttsModule();
  if (!mod || typeof mod.ttsAvailable !== 'function') return false;
  try {
    engineSeen = mod.ttsAvailable();
  } catch {
    engineSeen = false;
  }
  return engineSeen;
}

/** True once the engine has started. Otherwise starts it (at most every WARM_UP_GAP_MS) and returns false. */
function engineReady(): boolean {
  const mod = ttsModule();
  if (!mod || typeof mod.speechOutAvailable !== 'function') return false;
  try {
    if (mod.speechOutAvailable()) return true;
  } catch {
    return false;
  }
  if (!engineInstalled() || typeof mod.prepareSpeech !== 'function') return false;
  const now = Date.now();
  if (now - lastWarmUp >= WARM_UP_GAP_MS) {
    lastWarmUp = now;
    mod.prepareSpeech().catch(() => undefined);
  }
  return false;
}

export function speechOutAvailable(): boolean {
  return engineReady();
}

export function speak(text: string): Promise<void> {
  const say = text.trim();
  if (!say) return Promise.resolve();
  const mod = ttsModule();
  if (!mod || !engineInstalled()) return Promise.resolve();
  // The engine flushes whatever was playing (QUEUE_FLUSH); the speak() that was waiting on it resolves now.
  settle();
  // Subscribed once, before the first speak, so no end event can be missed (events with no listener are dropped).
  subs ??= [mod.addListener('onSpeakDone', ({ id }) => settle(id)), mod.addListener('onSpeakError', ({ id }) => settle(id))];
  const id = `say-${Date.now()}-${++seq}`;
  return new Promise<void>((done) => {
    pending = { id, done, timer: setTimeout(() => settle(id), watchdogMs(say)) };
    try {
      // Called as a method on the module (not detached), like every other native call in the app.
      mod.speak!(say, id).then(
        (queued) => {
          if (queued === false) settle(id);
        },
        () => settle(id),
      );
    } catch {
      settle(id); // never reject
    }
  });
}

export function stopSpeaking(): void {
  settle();
  // Always tell the engine, even with nothing waiting here: a watchdog may have resolved speak() while the engine
  // was still talking, and the microphone must never open over a reply. The module also lets go of the audio focus.
  const mod = ttsModule();
  if (mod && typeof mod.stopSpeaking === 'function') mod.stopSpeaking().catch(() => undefined);
}

export function isSpeaking(): boolean {
  return pending !== null;
}

/** Android needs no tap before speaking; this only starts the engine early so the first reply isn't delayed. */
export function primeSpeech(): void {
  engineReady();
}

export const speechModule = { speak, stopSpeaking, isSpeaking, speechOutAvailable, primeSpeech } satisfies SpeechModule;
