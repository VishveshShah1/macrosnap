import type { AnalysisResult, FoodItem, MealCategory } from './types';
import type { Warning } from './guards';
import { dayKey } from './day';

/**
 * Hand-off slot between a capture/lookup screen and the review screen.
 *
 * Router params are strings, and a full analysis with photo data is far too
 * large to serialise through the URL, so the payload is parked here and the
 * review screen picks it up on mount.
 */
export interface PendingScan {
  title: string;
  items: FoodItem[];
  photoUri: string | null;
  confidence: number | null;
  source: 'ai' | 'barcode' | 'usda' | 'manual';
  category: MealCategory;
  warnings: Warning[];
  notes?: string;
  /** Day to log onto (YYYY-MM-DD). Defaults to the Add screen's current day. */
  day?: string;
}

let pending: PendingScan | null = null;

/**
 * The day the Add screen is logging into. Past days fill in a forgotten meal;
 * future days are how planned meals get logged ahead. The Scan tab resets it
 * to today, so a photo is never filed under the wrong day by accident.
 */
let logDay: string | null = null;

export function setLogDay(day: string | null): void {
  logDay = day;
}

export function getLogDay(): string {
  return logDay ?? dayKey();
}

export function setPendingScan(scan: PendingScan): void {
  pending = { ...scan, day: scan.day ?? getLogDay() };
}

export function getPendingScan(): PendingScan | null {
  return pending;
}

export function clearPendingScan(): void {
  pending = null;
}

export function fromAnalysis(
  analysis: AnalysisResult,
  extras: { photoUri: string | null; category: MealCategory; warnings: Warning[] },
): PendingScan {
  return {
    title: analysis.dish_name,
    items: analysis.items,
    photoUri: extras.photoUri,
    confidence: analysis.confidence,
    source: 'ai',
    category: extras.category,
    warnings: extras.warnings,
    notes: analysis.notes,
  };
}

/** An imported recipe on its way to the builder for checking before it is saved. */
export interface PendingRecipe {
  name: string;
  servings: number;
  items: FoodItem[];
  notes: string;
}

let pendingRecipe: PendingRecipe | null = null;

export function setPendingRecipe(r: PendingRecipe): void {
  pendingRecipe = r;
}

/** Returns the imported recipe once, then clears it. */
export function takePendingRecipe(): PendingRecipe | null {
  const r = pendingRecipe;
  pendingRecipe = null;
  return r;
}
