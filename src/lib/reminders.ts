import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

import { getActiveFast } from './fasting';
import { getGlp1Settings, medById } from './glp1';
import { DEFAULT_REMINDERS, getReminderPrefs } from './remindersCore';
import { inAppTimerHandlesAlert, REST_NOTIFICATION_ID } from './restAlert';

/**
 * Local notifications on Android. Everything is rebuilt from settings on each
 * change (cancel all, schedule again), so there is no notification id to keep
 * in sync with a backup or a restore. The rest-timer alert is the one
 * exception: it belongs to a set you just logged, so rebuilding leaves it be.
 */
export const remindersSupported = true;

const CHANNEL = 'reminders';

Notifications.setNotificationHandler({
  handleNotification: async (n) => {
    // The rest alert stays silent while the Log sets screen is open in front of
    // you: its own timer has just buzzed.
    const quiet = n.request.identifier === REST_NOTIFICATION_ID && inAppTimerHandlesAlert();
    return { shouldShowBanner: !quiet, shouldShowList: !quiet, shouldPlaySound: !quiet, shouldSetBadge: false };
  },
});

/** Cancels every scheduled reminder except a running rest alert. */
async function cancelReminders(): Promise<void> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((s) => s.identifier !== REST_NOTIFICATION_ID)
      .map((s) => Notifications.cancelScheduledNotificationAsync(s.identifier)),
  );
}

/**
 * Whether notifications are allowed right now, without asking: the voice assistant's test notification must never
 * show the permission dialog (it would put the app in the background mid-conversation).
 */
export async function notificationsAllowed(): Promise<boolean> {
  try {
    return (await Notifications.getPermissionsAsync()).granted;
  } catch {
    return false;
  }
}

/** Asks once; Android 13+ needs the POST_NOTIFICATIONS grant. */
export async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  return (await Notifications.requestPermissionsAsync()).granted;
}

async function ensureChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: 'Reminders',
    importance: Notifications.AndroidImportance.DEFAULT,
  });
}

/** Expo counts weekdays 1 = Sunday; the app counts 1 = Monday. */
const expoWeekday = (mondayBased: number) => (mondayBased % 7) + 1;

async function scheduleRepeating(title: string, body: string, minutes: number, days: number[], url?: string): Promise<void> {
  const data = url ? { url } : undefined;
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  if (days.length === 0 || days.length === 7) {
    await Notifications.scheduleNotificationAsync({
      content: { title, body, data },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: CHANNEL },
    });
    return;
  }
  for (const d of days) {
    await Notifications.scheduleNotificationAsync({
      content: { title, body, data },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: expoWeekday(d), hour, minute, channelId: CHANNEL },
    });
  }
}

/** Cancels every scheduled reminder and schedules the current set. Returns how many. */
export async function rescheduleAll(): Promise<number> {
  const prefs = await getReminderPrefs();
  const glp1 = await getGlp1Settings();
  const fast = prefs.fastEnd ? await getActiveFast() : null;
  const wanted = prefs.list.some((r) => r.enabled) || (prefs.glp1Dose && glp1.enabled) || !!fast;

  await cancelReminders();
  if (!wanted) return 0;
  const perm = await Notifications.getPermissionsAsync();
  if (!perm.granted) return 0;
  await ensureChannel();

  let n = 0;
  for (const r of prefs.list) {
    if (!r.enabled) continue;
    await scheduleRepeating(r.label, r.body, r.minutes, r.days, r.url ?? DEFAULT_REMINDERS.find((d) => d.id === r.id)?.url);
    n++;
  }
  if (prefs.glp1Dose && glp1.enabled) {
    const med = medById(glp1.medication);
    const body = glp1.doseMg !== null ? `Time for your ${glp1.doseMg} mg dose. Log it in GLP-1 mode.` : 'Time for your dose. Log it in GLP-1 mode.';
    await scheduleRepeating('GLP-1 dose', body, glp1.doseMinutes, med.frequency === 'weekly' ? [glp1.doseDay] : []);
    n++;
  }
  if (fast) {
    const end = fast.startTs + fast.targetHours * 3_600_000;
    if (end > Date.now() + 60_000) {
      await Notifications.scheduleNotificationAsync({
        content: { title: 'Fast complete', body: `You reached your ${fast.targetHours} h goal. End the fast in MacroSnap when you eat.` },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: end, channelId: CHANNEL },
      });
      n++;
    }
  }
  return n;
}

/** A test notification a few seconds from now, to check it arrives. */
export async function sendTest(): Promise<void> {
  await ensureChannel();
  await Notifications.scheduleNotificationAsync({
    content: { title: 'MacroSnap', body: 'Reminders are working.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 3, channelId: CHANNEL },
  });
}
