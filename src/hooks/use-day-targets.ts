import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import { useDataVersion } from '@/lib/dataVersion';
import { getCardioCaloriesForDay, getRoutines } from '@/lib/db';
import { getCycling, getExerciseAddBack, targetsForDay, type DayTargets } from '@/lib/targets';
import type { UserProfile } from '@/lib/types';

/** Routine days are 1 = Monday … 7 = Sunday; JavaScript weekdays are 0 = Sunday. */
const toJsWeekday = (d: number) => d % 7;

/**
 * The targets for one day: base targets with calorie cycling (training vs rest
 * days) and cardio add-back applied. Re-reads on focus so a change in Settings
 * or a logged cardio session shows up straight away.
 */
export function useDayTargets(profile: UserProfile | null, day: string): DayTargets | null {
  const [targets, setTargets] = useState<DayTargets | null>(null);
  const [nonce, setNonce] = useState(0);
  // An effect's own dependency list survives the React Compiler, so listing the version reloads after a voice change.
  const dataVersion = useDataVersion();

  useFocusEffect(
    useCallback(() => {
      setNonce((n) => n + 1);
    }, []),
  );

  useEffect(() => {
    if (!profile) return;
    let cancelled = false;
    (async () => {
      const [cycling, addBackPct, cardioKcal, routines] = await Promise.all([
        getCycling(),
        getExerciseAddBack(),
        getCardioCaloriesForDay(day),
        getRoutines(),
      ]);
      const trainingDays = cycling.useRoutines
        ? [...new Set(routines.flatMap((r) => r.days).map(toJsWeekday))]
        : cycling.trainingDays;
      const weekday = new Date(`${day}T12:00:00`).getDay();
      if (!cancelled) setTargets(targetsForDay(profile, { weekday, cycling, trainingDays, cardioKcal, addBackPct }));
    })().catch(() => {
      if (!cancelled) {
        setTargets({ calories: profile.calorieTarget, protein: profile.proteinTarget, carbs: profile.carbTarget, fat: profile.fatTarget, notes: [], trainingDay: null, addedBack: 0 });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [profile, day, nonce, dataVersion]);

  return targets;
}
