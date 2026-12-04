import { getRoutines, getWorkoutForDay, getLastStrengthDayBefore, weekdayOf, appDb } from '@/lib/db';
import { addDays, dayKey } from '@/lib/day';
import { getPersonal, suggestSplit } from '@/lib/personal';
import { activeRest } from '@/lib/restAlert';
import { splitName } from '@/lib/split';
import { getActiveSession } from '@/lib/workout';

/** What the Gym widget shows, read straight from the database (works headless). */
export interface GymSummary {
  /** The next planned workout: a scheduled routine, else the day's slot in your split. */
  next: { title: string; when: string } | null;
  last: { title: string; when: string } | null;
  /** Training days and working sets since Monday. */
  weekDays: number;
  weekSets: number;
  /** A rest countdown that's running, as the time it ends. */
  restEndsAt: number | null;
  restLabel: string | null;
  /** A live session in progress. */
  live: { name: string; startTs: number } | null;
}

const WEEKDAY_NAMES = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SHORT = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function whenLabel(offset: number, day: string): string {
  if (offset === 0) return 'Today';
  if (offset === 1) return 'Tomorrow';
  return WEEKDAY_NAMES[weekdayOf(day)];
}

function agoLabel(day: string, today: string): string {
  const [y1, m1, d1] = day.split('-').map(Number);
  const [y2, m2, d2] = today.split('-').map(Number);
  const days = Math.round((new Date(y2, m2 - 1, d2).getTime() - new Date(y1, m1 - 1, d1).getTime()) / 86_400_000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return `${days} days ago`;
}

export async function gymSummary(today = dayKey()): Promise<GymSummary> {
  const db = await appDb();
  const trainedToday = !!(await db.getFirstAsync<{ n: number }>(
    "SELECT 1 AS n FROM workout_sets WHERE day = ? AND set_type != 'warmup' LIMIT 1",
    [today],
  ));

  // Next: the first scheduled routine from today on (tomorrow on, once today is done).
  let next: GymSummary['next'] = null;
  const routines = (await getRoutines()).filter((r) => r.days.length > 0);
  for (let offset = trainedToday ? 1 : 0; offset < 8 && !next; offset++) {
    const day = addDays(today, offset);
    const r = routines.find((x) => x.days.includes(weekdayOf(day)));
    if (r) next = { title: r.name, when: whenLabel(offset, day) };
  }
  if (!next && routines.length === 0) {
    // No routines: the split from your onboarding answers.
    const split = suggestSplit(await getPersonal());
    for (let offset = trainedToday ? 1 : 0; offset < 8 && !next; offset++) {
      const day = addDays(today, offset);
      const slot = split.days.find((d) => d.weekday === SHORT[weekdayOf(day)]);
      if (slot) next = { title: slot.label, when: whenLabel(offset, day) };
    }
  }

  const lastDay = await getLastStrengthDayBefore(addDays(today, 1));
  const last = lastDay ? { title: splitName(await getWorkoutForDay(lastDay)), when: agoLabel(lastDay, today) } : null;

  const monday = addDays(today, -(weekdayOf(today) - 1));
  const week = await db.getFirstAsync<{ days: number; sets: number }>(
    `SELECT COUNT(DISTINCT s.day) AS days, COUNT(*) AS sets FROM workout_sets s JOIN exercises e ON e.id = s.exercise_id
      WHERE s.day >= ? AND s.day <= ? AND s.set_type != 'warmup' AND e.muscle_group != 'cardio'`,
    [monday, today],
  );

  const rest = activeRest();
  const live = await getActiveSession();
  return {
    next,
    last,
    weekDays: week?.days ?? 0,
    weekSets: week?.sets ?? 0,
    restEndsAt: rest?.endsAt ?? null,
    restLabel: rest?.label ?? null,
    live: live ? { name: live.name ?? 'Workout', startTs: live.startTs } : null,
  };
}
