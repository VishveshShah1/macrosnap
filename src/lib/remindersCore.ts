import { getJsonPref, setJsonPref } from './settings';

/**
 * Reminder settings, shared by the Android scheduler (reminders.ts) and the
 * web build, which can show and save them but cannot deliver them: a
 * home-screen web app on iPhone only gets notifications through a push server.
 */
export interface Reminder {
  id: string;
  label: string;
  body: string;
  /** Minutes after midnight. */
  minutes: number;
  /** 1 = Monday … 7 = Sunday. Empty = every day. */
  days: number[];
  enabled: boolean;
  custom?: boolean;
  /** Screen a tap opens (e.g. '/week'). */
  url?: string;
}

export interface ReminderPrefs {
  list: Reminder[];
  /** Notify when a running fast reaches its goal. */
  fastEnd: boolean;
  /** GLP-1 dose reminder, at the time and day set in GLP-1 mode. */
  glp1Dose: boolean;
}

export const REMINDERS_KEY = 'macrosnap.reminders';

export const DEFAULT_REMINDERS: Reminder[] = [
  { id: 'breakfast', label: 'Breakfast', body: 'Log breakfast — a photo takes ten seconds.', minutes: 9 * 60, days: [], enabled: false },
  { id: 'lunch', label: 'Lunch', body: 'Log lunch while you still remember the portions.', minutes: 12 * 60 + 30, days: [], enabled: false },
  { id: 'dinner', label: 'Dinner', body: 'Log dinner.', minutes: 18 * 60 + 30, days: [], enabled: false },
  { id: 'evening', label: 'End-of-day check', body: 'Anything left to log today? Snacks and drinks count.', minutes: 21 * 60, days: [], enabled: false },
  { id: 'water', label: 'Water', body: 'Have a glass of water and tap + on Today.', minutes: 15 * 60, days: [], enabled: false },
  { id: 'weigh', label: 'Weigh-in', body: 'Weigh in after the bathroom, before eating.', minutes: 7 * 60 + 30, days: [1], enabled: false },
  { id: 'weekly-review', label: 'Weekly review', body: 'Your week in review is ready: what went well, and 3 things to change.', minutes: 18 * 60, days: [7], enabled: true, url: '/week' },
];

const DEFAULT_PREFS: ReminderPrefs = { list: DEFAULT_REMINDERS, fastEnd: true, glp1Dose: false };

export async function getReminderPrefs(): Promise<ReminderPrefs> {
  const p = await getJsonPref<ReminderPrefs>(REMINDERS_KEY, DEFAULT_PREFS);
  // New built-in reminders appear for people who saved an older list.
  const ids = new Set(p.list.map((r) => r.id));
  return { ...p, list: [...p.list, ...DEFAULT_REMINDERS.filter((r) => !ids.has(r.id))] };
}

export function saveReminderPrefs(p: ReminderPrefs): Promise<void> {
  return setJsonPref(REMINDERS_KEY, p);
}

export function formatMinutes(minutes: number): string {
  const d = new Date(2000, 0, 1, Math.floor(minutes / 60), minutes % 60);
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
