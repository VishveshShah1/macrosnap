import type { Snapshot } from './db';
import { dayKey } from './day';

/**
 * The backup file format, shared by the native and web implementations.
 *
 * Lives apart from backup.ts because on the web Metro resolves `./backup` to
 * backup.web.ts — so the web file cannot import shared code from backup.ts.
 */
export function backupFileName(): string {
  return `macrosnap-backup-${dayKey()}.json`;
}

export interface ExportResult {
  uri: string;
  sizeKb: number;
  counts: { meals: number; sets: number; cardio: number; recipes: number };
}

export function exportSummary(snapshot: Snapshot, json: string, uri: string): ExportResult {
  return {
    uri,
    sizeKb: Math.max(1, Math.round(json.length / 1024)),
    counts: {
      meals: snapshot.meals.length,
      sets: snapshot.workoutSets.length,
      cardio: snapshot.cardio.length,
      recipes: snapshot.recipes.length,
    },
  };
}

export interface PickedBackup {
  snapshot: Snapshot;
  exportedAt?: string;
  counts: { meals: number; sets: number; recipes: number; routines: number };
}

/** Parses and validates a backup file's text. */
export function parseBackup(text: string): PickedBackup {
  let snapshot: Snapshot;
  try {
    snapshot = JSON.parse(text) as Snapshot;
  } catch {
    throw new Error('That file could not be read as JSON.');
  }
  if (snapshot?.format !== 'macrosnap-backup') {
    throw new Error('That file is not a MacroSnap backup.');
  }
  return {
    snapshot,
    exportedAt: snapshot.exportedAt,
    counts: {
      meals: snapshot.meals?.length ?? 0,
      sets: snapshot.workoutSets?.length ?? 0,
      recipes: snapshot.recipes?.length ?? 0,
      routines: snapshot.routines?.length ?? 0,
    },
  };
}
