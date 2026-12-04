import { AppState, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

import { nativeModule } from './macrosnapNative';

/**
 * Rest between sets, beyond the screen: when you log a set, a countdown shows
 * in the notification shade and on the lock screen (drawn by Android, so it
 * keeps ticking while the app sleeps), and an alert fires when rest is over —
 * scheduled with expo-notifications, so it arrives even if the app is killed.
 *
 * While the Log sets screen is open in front of you, its own timer buzzes and
 * the notification handler (reminders.ts) keeps the alert quiet, so you never
 * get both.
 */
export const REST_NOTIFICATION_ID = 'macrosnap-rest';
const CHANNEL = 'rest-timer';

let restEndsAt = 0;
let restLabel: string | null = null;
// How many rest timers are focused: a count, not a flag, so two stacked Log sets screens (one opened over another
// by the voice assistant) can't clear it in the wrong order.
let timersOnScreen = 0;
let endTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

/**
 * Called when a rest starts, is stopped, or runs out: the Gym widget shows it, and an open rest timer follows rests
 * started or stopped elsewhere (the voice assistant). Returns an unsubscribe.
 */
export function onRestChange(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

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

/** When the current rest ends (ms), or 0. Lets the timer pick up where it was after leaving the screen. */
export function activeRest(): { endsAt: number; label: string | null } | null {
  return restEndsAt > Date.now() ? { endsAt: restEndsAt, label: restLabel } : null;
}

/** A rest timer gained (true) or lost (false) focus. Calls come in pairs (useFocusEffect and its cleanup). */
export function setRestTimerOnScreen(onScreen: boolean): void {
  timersOnScreen = Math.max(0, timersOnScreen + (onScreen ? 1 : -1));
}

/** True when the in-app timer is in front of you and will buzz itself. */
export function inAppTimerHandlesAlert(): boolean {
  return timersOnScreen > 0 && AppState.currentState === 'active';
}

async function ensureChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: 'Rest timer',
    description: 'Tells you when rest between sets is over.',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 400, 200, 400, 200, 400],
    sound: 'default',
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
  });
}

/**
 * Starts the lock-screen countdown and schedules the "Rest's up" alert. Never throws.
 *
 * `askPermission: false` skips the notification permission dialog when it hasn't been answered yet: the voice
 * assistant passes it, because a system dialog mid-conversation pauses listening. The rest still runs (in-app timer,
 * widget); only the alert waits until the permission is granted from a tap.
 */
export async function scheduleRestAlert(endsAt: number, exercise?: string, opts: { askPermission?: boolean } = {}): Promise<void> {
  restEndsAt = endsAt;
  restLabel = exercise ?? null;
  changed();
  try {
    await Notifications.cancelScheduledNotificationAsync(REST_NOTIFICATION_ID).catch(() => undefined);
    const perm = await Notifications.getPermissionsAsync();
    let granted = perm.granted;
    if (!granted && perm.canAskAgain && opts.askPermission !== false) granted = (await Notifications.requestPermissionsAsync()).granted;
    if (!granted || endsAt <= Date.now() + 1000) return;
    await ensureChannel();
    await Notifications.scheduleNotificationAsync({
      identifier: REST_NOTIFICATION_ID,
      content: {
        title: 'Rest’s up',
        body: exercise ? `Time for your next set of ${exercise}.` : 'Time for your next set.',
        data: { kind: 'rest' },
        sound: 'default',
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: endsAt, channelId: CHANNEL },
    });
    await nativeModule?.showRestCountdown(endsAt, 'Resting', exercise ? `Next set: ${exercise}` : 'Next set when this reaches zero');
  } catch {
    // The in-app timer still counts and buzzes; the lock screen is a bonus.
  }
}

/** Cancels the alert and removes the countdown (you stopped the timer). */
export async function cancelRestAlert(): Promise<void> {
  restEndsAt = 0;
  restLabel = null;
  changed();
  try {
    await Notifications.cancelScheduledNotificationAsync(REST_NOTIFICATION_ID);
    await Notifications.dismissNotificationAsync(REST_NOTIFICATION_ID).catch(() => undefined);
    await nativeModule?.clearRestCountdown();
  } catch {
    // Nothing to cancel.
  }
}
