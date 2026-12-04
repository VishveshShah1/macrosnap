import { MUSCLE_LABEL, type MuscleGroup } from './exercises';
import type { ExerciseSession } from './types';

/**
 * Names a session by the muscle groups it hit: Push, Pull, Legs, Upper,
 * Lower or Full body. Arms are not split into biceps and triceps in the
 * exercise library, so they never decide push versus pull on their own.
 */
export function splitName(sessions: ExerciseSession[]): string {
  const g = new Set(sessions.map((s) => s.exercise.muscleGroup).filter((x) => x !== 'cardio'));
  if (g.size === 0) return 'Cardio';
  const has = (x: MuscleGroup) => g.has(x);
  const upperPush = has('chest') || has('shoulders');
  const upperPull = has('back');
  const legs = has('legs');
  if (legs && (upperPush || upperPull)) return 'Full body';
  if (legs) return 'Legs';
  if (upperPush && upperPull) return 'Upper body';
  if (upperPush) return 'Push';
  if (upperPull) return 'Pull';
  if (has('arms')) return 'Arms';
  if (has('core')) return 'Core';
  return 'Workout';
}

/** "Chest · Shoulders · Arms", in the order the groups were first trained. */
export function groupList(sessions: ExerciseSession[]): string {
  const seen: string[] = [];
  for (const s of sessions) if (!seen.includes(s.exercise.muscleGroup)) seen.push(s.exercise.muscleGroup);
  return seen.map((x) => MUSCLE_LABEL[x as MuscleGroup] ?? x).join(' · ');
}
