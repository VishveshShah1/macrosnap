import { requireOptionalNativeModule } from 'expo';

/**
 * The app's own Android module (modules/macrosnap-native): voice typing through
 * the phone's speech recogniser, spoken replies through the phone's
 * text-to-speech engine, keeping the screen on for hands-free, and the
 * rest-timer countdown notification. Null when the running build predates the
 * module, so callers degrade instead of crashing.
 *
 * Naming: the recogniser (speech IN) uses startSpeech / stopSpeech / cancelSpeech
 * and the onSpeech* events; text-to-speech (speech OUT) uses speak / stopSpeaking
 * and the onSpeak* events. The names are two letters apart, so keep them apart.
 */
export interface MacroSnapNative {
  /* Speech in: the recogniser. */
  speechAvailable(): boolean;
  startSpeech(language: string | null): Promise<void>;
  startSpeechWithHints?(language: string | null, hints: string[]): Promise<void>;
  stopSpeech(): Promise<void>;
  cancelSpeech(): Promise<void>;

  /* Rest-timer countdown notification. */
  showRestCountdown(endAtMs: number, title: string, body: string): Promise<boolean>;
  clearRestCountdown(): Promise<void>;

  /*
   * Speech out and keep-screen-on. Optional: builds made before the voice assistant lack them, so callers
   * feature-detect each one (a newer JS bundle can run on an older APK).
   */
  /** A text-to-speech engine is installed (cheap package query; does not start it). */
  ttsAvailable?(): boolean;
  /** True only after the engine started successfully (and until it is shut down). */
  speechOutAvailable?(): boolean;
  /** Starts the engine without saying anything, so the first reply does not wait for it. */
  prepareSpeech?(): Promise<boolean>;
  /** Queues `text` (replacing whatever is playing). Resolves true when queued; completion arrives as onSpeakDone/onSpeakError with the same id. */
  speak?(text: string, utteranceId: string): Promise<boolean>;
  stopSpeaking?(): Promise<void>;
  /** FLAG_KEEP_SCREEN_ON on the app window while `on`. Resolves false when there is no window (app in the background). */
  setKeepScreenOn?(on: boolean): Promise<boolean>;

  addListener(event: 'onSpeechStart' | 'onSpeechEnd', listener: () => void): { remove(): void };
  addListener(event: 'onSpeechPartial' | 'onSpeechResult', listener: (e: { text: string; alternatives?: string[] }) => void): { remove(): void };
  addListener(event: 'onSpeechError', listener: (e: { code: number }) => void): { remove(): void };
  addListener(event: 'onSpeechVolume', listener: (e: { rms: number }) => void): { remove(): void };
  addListener(event: 'onSpeakStart', listener: (e: { id: string }) => void): { remove(): void };
  addListener(event: 'onSpeakDone', listener: (e: { id: string; stopped: boolean }) => void): { remove(): void };
  addListener(event: 'onSpeakError', listener: (e: { id: string; code: number }) => void): { remove(): void };
}

export const nativeModule = requireOptionalNativeModule<MacroSnapNative>('MacroSnapNative');
