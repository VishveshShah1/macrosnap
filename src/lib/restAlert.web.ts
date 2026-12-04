/**
 * The web build cannot schedule notifications (no push server, and iOS home-
 * screen apps get none without one), so rest alerts are Android-only. This
 * keeps the in-app timer's memory of the current rest so it survives leaving
 * the Log sets screen, and tells listeners when it changes.
 */
export const REST_NOTIFICATION_ID = 'macrosnap-rest';

let restEndsAt = 0;
let restLabel: string | null = null;
let endTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

/**
 * Called when a rest starts, is stopped, or runs out. There are no widgets on the web, but an open rest timer
 * follows rests started or stopped elsewhere (the voice assistant) through this. Returns an unsubscribe.
 */
export function onRestChange(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

// Same timing as the native module: listeners hear about a start or stop at once, and about the end a second after it.
function changed(): void {
  if (endTimer) clearTimeout(endTimer);
  endTimer = restEndsAt > Date.now() ? setTimeout(changed, restEndsAt - Date.now() + 1000) : null;
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // A listener must never break the timer.
    }
  });
}

export function activeRest(): { endsAt: number; label: string | null } | null {
  return restEndsAt > Date.now() ? { endsAt: restEndsAt, label: restLabel } : null;
}

export function setRestTimerOnScreen(_onScreen: boolean): void {}

export function inAppTimerHandlesAlert(): boolean {
  return true;
}

/** Same signature as the native module; there is no permission to ask for here. */
export async function scheduleRestAlert(endsAt: number, exercise?: string, _opts: { askPermission?: boolean } = {}): Promise<void> {
  restEndsAt = endsAt;
  restLabel = exercise ?? null;
  changed();
}

export async function cancelRestAlert(): Promise<void> {
  restEndsAt = 0;
  restLabel = null;
  changed();
}
