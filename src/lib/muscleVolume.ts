import { EXERCISE_GUIDES } from '@/data/exerciseGuides';

import { appDb } from './db';
import { addDays, dayKey } from './day';
import type { Muscle } from './personal';

/**
 * Working sets per muscle per week, the volume measure muscle-growth research
 * uses. A set counts in full for the muscles an exercise mainly works and as
 * half for the ones that help (the "fractional sets" count used by Pelland et
 * al., 2024). About 10–20 sets a week per muscle is the range most of that
 * research supports (Schoenfeld, Ogborn & Krieger, 2017: growth rises with
 * weekly sets, with 10+ doing best). Warm-ups and cardio never count.
 */
export const VOLUME_TARGET = { low: 10, high: 20 };

/** Muscles with a weekly target. The small ones (forearms, traps, abs…) get plenty from compound lifts. */
export const TARGET_MUSCLES: Muscle[] = ['chest', 'lats', 'delts', 'biceps', 'triceps', 'quads', 'hamstrings', 'glutes', 'calves'];

export type MuscleSets = Partial<Record<Muscle, number>>;

interface Worked {
  primary: Muscle[];
  secondary: Muscle[];
}

/** What an exercise works: its guide for built-ins, a careful guess from the group and name for your own. */
export function musclesFor(name: string, group: string): Worked {
  const guide = EXERCISE_GUIDES[name];
  if (guide) return { primary: guide.primary, secondary: guide.secondary };
  const n = name.toLowerCase();
  switch (group) {
    case 'chest':
      return { primary: ['chest'], secondary: ['delts', 'triceps'] };
    case 'back':
      if (/shrug/.test(n)) return { primary: ['traps'], secondary: [] };
      if (/extension|hyper|good morning/.test(n)) return { primary: ['lowerback'], secondary: ['glutes', 'hamstrings'] };
      return { primary: ['lats'], secondary: ['biceps', 'traps'] };
    case 'shoulders':
      if (/shrug/.test(n)) return { primary: ['traps'], secondary: [] };
      return { primary: ['delts'], secondary: /press/.test(n) ? ['triceps'] : [] };
    case 'arms':
      if (/wrist|forearm|grip/.test(n)) return { primary: ['forearms'], secondary: [] };
      if (/curl/.test(n)) return { primary: ['biceps'], secondary: ['forearms'] };
      if (/tricep|push\s?down|extension|skull|kickback|dip|close.grip/.test(n)) return { primary: ['triceps'], secondary: [] };
      // Can't tell which arm muscle: half a set to each rather than a guess.
      return { primary: [], secondary: ['biceps', 'triceps'] };
    case 'legs':
      if (/calf|calves/.test(n)) return { primary: ['calves'], secondary: [] };
      if (/adduct/.test(n)) return { primary: ['adductors'], secondary: [] };
      if (/curl|hamstring|rdl|romanian|stiff/.test(n)) return { primary: ['hamstrings'], secondary: ['glutes'] };
      if (/glute|thrust|bridge|kickback|abduct/.test(n)) return { primary: ['glutes'], secondary: ['hamstrings'] };
      if (/extension/.test(n)) return { primary: ['quads'], secondary: [] };
      return { primary: ['quads', 'glutes'], secondary: ['hamstrings', 'adductors'] };
    case 'core':
      return /oblique|twist|woodchop|side/.test(n) ? { primary: ['obliques'], secondary: ['abs'] } : { primary: ['abs'], secondary: ['obliques'] };
    default:
      return { primary: [], secondary: [] };
  }
}

/** Adds up per-exercise set counts into per-muscle sets. */
export function tallyMuscleSets(rows: { name: string; muscle_group: string; n: number }[]): MuscleSets {
  const out: MuscleSets = {};
  for (const r of rows) {
    const { primary, secondary } = musclesFor(r.name, r.muscle_group);
    for (const m of primary) out[m] = (out[m] ?? 0) + r.n;
    for (const m of secondary) if (!primary.includes(m)) out[m] = (out[m] ?? 0) + r.n * 0.5;
  }
  return out;
}

/** Sets per muscle over the `days` days ending `endDay` (default: the last 7 days). */
export async function weeklyMuscleSets(endDay = dayKey(), days = 7): Promise<MuscleSets> {
  const db = await appDb();
  const rows = await db.getAllAsync<{ name: string; muscle_group: string; n: number }>(
    `SELECT e.name, e.muscle_group, COUNT(*) AS n FROM workout_sets s JOIN exercises e ON e.id = s.exercise_id
      WHERE s.day >= ? AND s.day <= ? AND s.set_type != 'warmup' AND e.muscle_group != 'cardio'
      GROUP BY e.id`,
    [addDays(endDay, -(days - 1)), endDay],
  );
  return tallyMuscleSets(rows);
}

export type VolumeStatus = 'none' | 'low' | 'under' | 'on' | 'over';

export function volumeStatus(sets: number): VolumeStatus {
  if (sets <= 0) return 'none';
  if (sets < 5) return 'low';
  if (sets < VOLUME_TARGET.low) return 'under';
  if (sets <= VOLUME_TARGET.high) return 'on';
  return 'over';
}

export const VOLUME_COLOUR: Record<Exclude<VolumeStatus, 'none'>, string> = {
  low: '#2E7C73',
  under: '#3BAF9F',
  on: '#5EEAD4',
  over: '#FF8A3D',
};

/** "6.5" rather than "6.500000001". Half sets are real (helper muscles). */
export const formatSets = (n: number) => String(Math.round(n * 2) / 2);
