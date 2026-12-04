import type { ExerciseKind } from './exercises';
import type { WorkoutSet } from './types';
import { kgToUnit, type WeightUnit } from './units';

/**
 * How sets read on screen, for every kind of exercise: "60 kg × 8",
 * "BW + 10 kg × 8", "Assist 20 kg × 10", "1:30" for a plank. Also the rules
 * for which set beats which, so PRs and "best set" agree everywhere.
 */

const r1 = (n: number) => Math.round(n * 10) / 10;

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s} s`;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Bodyweight and assisted sets logged before body weight was recorded read as plain weight. */
const hasBodyweight = (s: WorkoutSet) => s.bodyweightKg != null;

/** The load part of a set as you'd say it: "60 kg", "BW + 10 kg", "Assist 20 kg". Empty when there is none. */
export function loadLabel(s: WorkoutSet, kind: ExerciseKind, unit: WeightUnit): string {
  const u = (kg: number) => `${r1(kgToUnit(kg, unit))} ${unit}`;
  if (kind === 'bodyweight' && hasBodyweight(s)) {
    const a = s.addedKg ?? 0;
    return a > 0 ? `BW + ${u(a)}` : a < 0 ? `BW − ${u(-a)}` : 'BW';
  }
  if (kind === 'assisted' && hasBodyweight(s)) {
    const a = s.addedKg ?? 0;
    return a > 0 ? `Assist ${u(a)}` : 'No assist';
  }
  return s.weightKg > 0 ? u(s.weightKg) : '';
}

/** A whole set: "60 kg × 8", "BW + 10 kg × 8", "12 reps", "1:30", "45 s · +10 kg". */
export function setLabel(s: WorkoutSet, kind: ExerciseKind, unit: WeightUnit): string {
  if (kind === 'timed' && s.durationS != null) {
    const extra = s.weightKg > 0 ? ` · +${r1(kgToUnit(s.weightKg, unit))} ${unit}` : '';
    return `${formatDuration(s.durationS)}${extra}`;
  }
  const load = loadLabel(s, kind, unit);
  return load ? `${load} × ${s.reps}` : `${s.reps} reps`;
}

/** True when `a` beats `b`: a longer hold for timed moves, otherwise heavier, then more reps. */
export function beats(a: WorkoutSet, b: WorkoutSet, kind: ExerciseKind): boolean {
  if (kind === 'timed') {
    const da = a.durationS ?? 0;
    const db = b.durationS ?? 0;
    return da > db || (da === db && a.weightKg > b.weightKg);
  }
  return a.weightKg > b.weightKg || (a.weightKg === b.weightKg && a.reps > b.reps);
}

/** The best working set (warm-ups never count). */
export function bestOf(sets: WorkoutSet[], kind: ExerciseKind): WorkoutSet | null {
  return sets.filter((s) => s.setType !== 'warmup').reduce<WorkoutSet | null>((best, s) => (!best || beats(s, best, kind) ? s : best), null);
}

/**
 * The load that counts for volume, PRs and ranks, from what you entered: the
 * weight itself, your body weight's share plus added weight, or minus the assist.
 */
export function effectiveLoadKg(kind: ExerciseKind, enteredKg: number, bodyweightKg: number, share: number): number {
  if (kind === 'bodyweight') return Math.max(0, bodyweightKg * share + enteredKg);
  if (kind === 'assisted') return Math.max(0, bodyweightKg * share - enteredKg);
  return Math.max(0, enteredKg);
}
