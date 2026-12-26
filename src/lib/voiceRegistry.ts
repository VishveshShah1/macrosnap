import type { ExerciseKind } from './exercises';
import type { SetType } from './types';
import type { WeightUnit } from './units';

/**
 * While the Log sets screen (its StrengthPanel) is open it registers itself here, so a set said to the voice
 * assistant for THAT exercise goes through the screen's own logic (rulers, load rules, rest timer, PR banner, Undo)
 * instead of a second copy of it. Sets for any other exercise go through gymActions.logSetFor(), which applies the
 * same load rules without the screen.
 *
 * The handle is ref-backed: its methods read the panel's latest state (body weight loads after mount), and the panel
 * re-registers when its exercise changes. Plain module state on purpose: the assistant runs outside React and needs
 * a synchronous answer to "which exercise is open right now?".
 */

export type VoiceSetOutcome =
  | { ok: true; id: number; /** "80 kg × 8" in the display unit */ label: string; isPR: boolean; restSeconds: number | null }
  | { ok: false; /** Plain words to say back, e.g. "How many reps?" */ error: string };

export interface ExerciseScreenHandle {
  exerciseId: number;
  name: string;
  kind: ExerciseKind;
  /** The day the screen logs to (YYYY-MM-DD). */
  day: string;
  /**
   * Logs a set from spoken words exactly as "Say your set" does. `unit` is the weight unit the words are in: the voice
   * assistant passes the one it is using, which can be newer than the screen's (units switched earlier in the same
   * request, before the screen re-rendered). Default: the unit the screen last rendered with.
   */
  logSpoken(text: string, setType?: SetType | null, unit?: WeightUnit): Promise<VoiceSetOutcome>;
  /** "Same again": repeats the last set logged on this screen today. `unit`: the display unit for its label and the
   *  weight field (as for logSpoken); the set itself is the same load in kg either way. */
  repeatLast(unit?: WeightUnit): Promise<VoiceSetOutcome>;
  /** Removes a set logged through this handle (and its rest timer if that set started it). */
  undoSet(id: number): Promise<void>;
  /** Starts the screen's rest timer (seconds already clamped by the caller) or its default. */
  startRest(seconds?: number): void;
  stopRest(): void;
}

let current: ExerciseScreenHandle | null = null;

/** Called by the Log sets screen when it comes into focus (and again when its exercise changes); the returned function
 *  unregisters it on blur. */
export function registerExerciseScreen(handle: ExerciseScreenHandle): () => void {
  current = handle;
  return () => {
    if (current === handle) current = null;
  };
}

export function getExerciseScreen(): ExerciseScreenHandle | null {
  return current;
}

/**
 * Batch 3: while the Log sets screen shows a cardio machine (its CardioPanel), it registers here, so a session said with
 * no machine name ("30 minutes, 5 k") goes to that machine, and "delete that session" finds it. Separate from the
 * strength handle above: one panel shows per screen, so at most one of the two is set at a time.
 */
export interface CardioScreenHandle {
  exerciseId: number;
  name: string;
  /** The day the screen logs to (YYYY-MM-DD). */
  day: string;
}

let currentCardio: CardioScreenHandle | null = null;

/** Called by CardioPanel when its screen comes into focus (and again when its exercise changes; the day is read live);
 *  the returned function unregisters it on blur. */
export function registerCardioScreen(handle: CardioScreenHandle): () => void {
  currentCardio = handle;
  return () => {
    if (currentCardio === handle) currentCardio = null;
  };
}

export function getCardioScreen(): CardioScreenHandle | null {
  return currentCardio;
}
