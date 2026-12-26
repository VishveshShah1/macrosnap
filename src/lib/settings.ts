import { kv } from './kv';
import { DEFAULT_MODEL_ID, getModelSpec, type Provider } from './vision';
import type { HeightUnit, WeightUnit } from './units';

const KEY_ANTHROPIC = 'macrosnap.anthropicApiKey';
const KEY_GEMINI = 'macrosnap.geminiApiKey';
const KEY_USDA = 'macrosnap.usdaApiKey';
const KEY_MODEL = 'macrosnap.visionModel';
const KEY_UNIT = 'macrosnap.weightUnit';
const KEY_HEIGHT_UNIT = 'macrosnap.heightUnit';

/**
 * Keys live in the Android keystore rather than in a bundled .env, so they never
 * end up inside the APK or in git. The build reads EXPO_PUBLIC_* only as a
 * first-run convenience for the developer.
 */
export async function getAnthropicKey(): Promise<string> {
  const stored = await kv.get(KEY_ANTHROPIC);
  if (stored) return stored;
  return process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY ?? '';
}

export async function setAnthropicKey(key: string): Promise<void> {
  const trimmed = key.trim();
  if (trimmed) await kv.set(KEY_ANTHROPIC, trimmed);
  else await kv.remove(KEY_ANTHROPIC);
}

export async function getGeminiKey(): Promise<string> {
  const stored = await kv.get(KEY_GEMINI);
  if (stored) return stored;
  return process.env.EXPO_PUBLIC_GEMINI_API_KEY ?? '';
}

export async function setGeminiKey(key: string): Promise<void> {
  const trimmed = key.trim();
  if (trimmed) await kv.set(KEY_GEMINI, trimmed);
  else await kv.remove(KEY_GEMINI);
}

/** Whichever key the currently selected model needs. */
export async function getKeyForProvider(provider: Provider): Promise<string> {
  return provider === 'google' ? getGeminiKey() : getAnthropicKey();
}

/** USDA FoodData Central. DEMO_KEY works for light use without signing up. */
export async function getUsdaKey(): Promise<string> {
  const stored = await kv.get(KEY_USDA);
  if (stored) return stored;
  return process.env.EXPO_PUBLIC_USDA_API_KEY ?? 'DEMO_KEY';
}

export async function setUsdaKey(key: string): Promise<void> {
  const trimmed = key.trim();
  if (trimmed) await kv.set(KEY_USDA, trimmed);
  else await kv.remove(KEY_USDA);
}

export async function getVisionModelId(): Promise<string> {
  const stored = await kv.get(KEY_MODEL);
  // Retired ids map to their replacement (same provider); anything unknown
  // from an older build falls back to the default.
  if (!stored) return DEFAULT_MODEL_ID;
  const spec = getModelSpec(stored);
  return spec.id === stored || spec.provider === 'google' ? spec.id : DEFAULT_MODEL_ID;
}

export async function setVisionModelId(id: string): Promise<void> {
  await kv.set(KEY_MODEL, id);
}

export async function getWeightUnit(): Promise<WeightUnit> {
  const stored = await kv.get(KEY_UNIT);
  return stored === 'lb' ? 'lb' : 'kg';
}

export async function setWeightUnitPref(unit: WeightUnit): Promise<void> {
  await kv.set(KEY_UNIT, unit);
}

export async function getHeightUnit(): Promise<HeightUnit> {
  const stored = await kv.get(KEY_HEIGHT_UNIT);
  return stored === 'ftin' ? 'ftin' : 'cm';
}

export async function setHeightUnitPref(unit: HeightUnit): Promise<void> {
  await kv.set(KEY_HEIGHT_UNIT, unit);
}

const KEY_TRAINING_DAYS = 'macrosnap.trainingDaysPerWeek';

/** How many days a week you train. 0 means never chosen. */
export async function getTrainingDays(): Promise<number> {
  const stored = await kv.get(KEY_TRAINING_DAYS);
  const parsed = stored ? parseInt(stored, 10) : NaN;
  return Number.isFinite(parsed) && parsed >= 2 && parsed <= 7 ? parsed : 0;
}

export async function setTrainingDays(days: number): Promise<void> {
  await kv.set(KEY_TRAINING_DAYS, String(days));
}

const KEY_HARDCORE = 'macrosnap.hardcore';

export async function getHardcore(): Promise<boolean> {
  return (await kv.get(KEY_HARDCORE)) === '1';
}

export async function setHardcore(on: boolean): Promise<void> {
  await kv.set(KEY_HARDCORE, on ? '1' : '0');
}

const KEY_LEAN_RECS = 'macrosnap.leanRecsDismissed';

/** Whether the lean-bulk workout recommendations were closed with the X. */
export async function getLeanRecsDismissed(): Promise<boolean> {
  return (await kv.get(KEY_LEAN_RECS)) === '1';
}

export async function setLeanRecsDismissed(dismissed: boolean): Promise<void> {
  await kv.set(KEY_LEAN_RECS, dismissed ? '1' : '0');
}

const KEY_REST = 'macrosnap.restSeconds';

export async function getRestSeconds(): Promise<number> {
  const stored = await kv.get(KEY_REST);
  const parsed = stored ? parseInt(stored, 10) : NaN;
  if (!Number.isFinite(parsed)) return 120;
  return Math.min(300, Math.max(90, parsed));
}

export async function setRestSeconds(seconds: number): Promise<void> {
  await kv.set(KEY_REST, String(Math.round(seconds)));
}

/** Masks a key for display so the settings screen never shows it in full. */
export function maskKey(key: string): string {
  if (!key) return 'not set';
  if (key.length <= 12) return '••••';
  return `${key.slice(0, 7)}…${key.slice(-4)}`;
}

const KEY_MICRO_BACKFILL = 'macrosnap.microBackfill.v1';

/** Whether old menu-library meals have had their micronutrients filled in. */
export async function getMicroBackfillDone(): Promise<boolean> {
  return (await kv.get(KEY_MICRO_BACKFILL)) === '1';
}

export async function setMicroBackfillDone(): Promise<void> {
  await kv.set(KEY_MICRO_BACKFILL, '1');
}

/**
 * Preferences that travel with a backup. Deliberately an allow-list: API keys
 * (Anthropic, Gemini, USDA) must never end up in a file someone might share.
 */
const BACKED_UP_PREFS = [
  'macrosnap.visionModel', 'macrosnap.weightUnit', 'macrosnap.heightUnit', 'macrosnap.hardcore',
  'macrosnap.restSeconds', 'macrosnap.trainingDaysPerWeek', 'macrosnap.leanRecsDismissed',
  'macrosnap.targetsCustom', 'macrosnap.energyMethod', 'macrosnap.bodyFatPct', 'macrosnap.dietPreset',
  'macrosnap.cycling', 'macrosnap.exerciseAddBack', 'macrosnap.fastingProtocol', 'macrosnap.autolog',
  'macrosnap.waterGoalMl', 'macrosnap.waterCupMl', 'macrosnap.adaptiveCheckin',
  'macrosnap.glp1', 'macrosnap.glucose', 'macrosnap.reminders', 'macrosnap.appearance', 'macrosnap.personal',
  'macrosnap.weeklyReviews', 'macrosnap.householdOil', 'macrosnap.speechLanguage',
];

export const APPEARANCE_KEY = 'macrosnap.appearance';

export async function exportPrefs(): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const key of BACKED_UP_PREFS) {
    const v = await kv.get(key);
    if (v !== null && v !== undefined) out[key] = v;
  }
  return out;
}

export async function importPrefs(prefs: Record<string, string>): Promise<void> {
  for (const key of BACKED_UP_PREFS) {
    if (typeof prefs[key] === 'string') await kv.set(key, prefs[key]);
  }
}

/* ---------------------------------------------- JSON preference helpers */

export async function getJsonPref<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await kv.get(key);
    return raw ? ({ ...fallback, ...(JSON.parse(raw) as object) } as T) : fallback;
  } catch {
    return fallback;
  }
}

export async function setJsonPref(key: string, value: unknown): Promise<void> {
  await kv.set(key, JSON.stringify(value));
}

export async function getNumberPref(key: string, fallback: number): Promise<number> {
  const raw = await kv.get(key);
  const n = raw === null || raw === undefined ? NaN : Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

export async function setNumberPref(key: string, value: number): Promise<void> {
  await kv.set(key, String(value));
}
