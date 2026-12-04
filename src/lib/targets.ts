import type { Activity, Goal, Sex, UserProfile } from './types';
import { ACTIVITY_FACTORS, bmr as mifflinBmr, buildTargets } from './nutrition';
import { getJsonPref, getNumberPref, setJsonPref, setNumberPref } from './settings';
import { kv } from './kv';

/**
 * Targets beyond the onboarding defaults — what MyNetDiary calls its
 * calculator methods, macro planning, diets, cycling and exercise add-back.
 *
 * The profile still stores the base daily targets. Everything here either
 * produces new base targets (methods, presets, custom macros) or adjusts a
 * single day's (cycling, add-back), so the rest of the app keeps reading one
 * set of numbers per day.
 */

/* ------------------------------------------------- energy estimation */

export type EnergyMethod = 'mifflin' | 'harris' | 'katch' | 'eer';

export const ENERGY_METHODS: { id: EnergyMethod; label: string; detail: string }[] = [
  { id: 'mifflin', label: 'Mifflin-St Jeor', detail: 'The default. The best-validated equation for most people.' },
  { id: 'harris', label: 'Harris-Benedict (revised)', detail: 'The classic 1984 revision. Often runs a little higher.' },
  { id: 'katch', label: 'Katch-McArdle', detail: 'Uses your body-fat %, so it suits lean, muscular people best.' },
  { id: 'eer', label: 'IOM Estimated Energy Requirement', detail: 'The equations behind the official intake tables, with a teen version that includes growth.' },
];

/** BMR by Harris-Benedict, Roza & Shizgal 1984 revision. */
function harrisBmr(sex: Sex, kg: number, cm: number, age: number): number {
  return sex === 'male'
    ? 88.362 + 13.397 * kg + 4.799 * cm - 5.677 * age
    : 447.593 + 9.247 * kg + 3.098 * cm - 4.33 * age;
}

/** BMR by Katch-McArdle, from lean body mass. */
function katchBmr(kg: number, bodyFatPct: number): number {
  const lbm = kg * (1 - bodyFatPct / 100);
  return 370 + 21.6 * lbm;
}

/** IOM (2005) physical-activity coefficients by our five activity levels. */
const EER_PA: Record<'boy' | 'girl' | 'man' | 'woman', Record<Activity, number>> = {
  boy: { sedentary: 1.0, light: 1.13, moderate: 1.26, active: 1.42, very_active: 1.42 },
  girl: { sedentary: 1.0, light: 1.16, moderate: 1.31, active: 1.56, very_active: 1.56 },
  man: { sedentary: 1.0, light: 1.11, moderate: 1.25, active: 1.48, very_active: 1.48 },
  woman: { sedentary: 1.0, light: 1.12, moderate: 1.27, active: 1.45, very_active: 1.45 },
};

/**
 * Total daily energy by the IOM 2005 Estimated Energy Requirement. Unlike the
 * others this is already a TDEE; the 9-18 equations add 25 kcal for growth.
 */
function eerTdee(sex: Sex, kg: number, cm: number, age: number, activity: Activity): number {
  const m = cm / 100;
  if (age <= 18) {
    const pa = EER_PA[sex === 'male' ? 'boy' : 'girl'][activity];
    return sex === 'male'
      ? 88.5 - 61.9 * age + pa * (26.7 * kg + 903 * m) + 25
      : 135.3 - 30.8 * age + pa * (10.0 * kg + 934 * m) + 25;
  }
  const pa = EER_PA[sex === 'male' ? 'man' : 'woman'][activity];
  return sex === 'male'
    ? 662 - 9.53 * age + pa * (15.91 * kg + 539.6 * m)
    : 354 - 6.91 * age + pa * (9.36 * kg + 726 * m);
}

export interface EnergyInput {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activity: Activity;
  method: EnergyMethod;
  bodyFatPct?: number;
}

/** Maintenance calories (TDEE) and the BMR behind it, by the chosen method. */
export function maintenance(input: EnergyInput): { bmr: number; tdee: number; method: EnergyMethod } {
  const { sex, age, heightCm, weightKg, activity } = input;
  let method = input.method;
  if (method === 'katch' && !(input.bodyFatPct && input.bodyFatPct > 2 && input.bodyFatPct < 70)) method = 'mifflin';
  if (method === 'eer') {
    const tdee = eerTdee(sex, weightKg, heightCm, age, activity);
    return { bmr: mifflinBmr(sex, weightKg, heightCm, age), tdee, method };
  }
  const b =
    method === 'harris'
      ? harrisBmr(sex, weightKg, heightCm, age)
      : method === 'katch'
        ? katchBmr(weightKg, input.bodyFatPct!)
        : mifflinBmr(sex, weightKg, heightCm, age);
  return { bmr: b, tdee: b * ACTIVITY_FACTORS[activity], method };
}

/* ---------------------------------------------------------- diet presets */

export type DietPreset = 'auto' | 'balanced' | 'high_protein' | 'low_carb' | 'keto' | 'low_fat' | 'mediterranean';

export const DIET_PRESETS: { id: DietPreset; label: string; detail: string; split?: [number, number, number] }[] = [
  { id: 'auto', label: 'Auto (by body weight)', detail: 'Protein set per kg of body weight (2.0 g/kg cutting or lean bulking, 1.8 otherwise), fat 27% of calories, carbs the rest. Best for lifting.' },
  { id: 'balanced', label: 'Balanced', detail: 'Protein 25 / carbs 45 / fat 30% of calories.', split: [25, 45, 30] },
  { id: 'high_protein', label: 'High protein', detail: 'Protein 35 / carbs 35 / fat 30%.', split: [35, 35, 30] },
  { id: 'low_carb', label: 'Low carb', detail: 'Protein 30 / carbs 25 / fat 45%.', split: [30, 25, 45] },
  { id: 'keto', label: 'Keto', detail: 'Protein 20 / carbs 5 / fat 75%. Hard to train hard on; not recommended for teens without guidance.', split: [20, 5, 75] },
  { id: 'low_fat', label: 'Low fat', detail: 'Protein 25 / carbs 55 / fat 20%.', split: [25, 55, 20] },
  { id: 'mediterranean', label: 'Mediterranean', detail: 'Protein 20 / carbs 45 / fat 35%, favouring olive oil, fish, legumes and vegetables.', split: [20, 45, 35] },
];

/** Grams of each macro for a calorie target and a percentage split. */
export function gramsFromSplit(calories: number, split: [number, number, number]): { protein: number; carbs: number; fat: number } {
  return {
    protein: Math.round((calories * split[0]) / 100 / 4),
    carbs: Math.round((calories * split[1]) / 100 / 4),
    fat: Math.round((calories * split[2]) / 100 / 9),
  };
}

/** The percentage split implied by a set of gram targets. */
export function splitFromGrams(protein: number, carbs: number, fat: number): [number, number, number] {
  const kcal = protein * 4 + carbs * 4 + fat * 9;
  if (kcal <= 0) return [0, 0, 0];
  return [Math.round((protein * 400) / kcal), Math.round((carbs * 400) / kcal), Math.round((fat * 900) / kcal)];
}

/* ------------------------------------------------------------ prefs */

const KEY_METHOD = 'macrosnap.energyMethod';
const KEY_BODY_FAT = 'macrosnap.bodyFatPct';
const KEY_PRESET = 'macrosnap.dietPreset';
const KEY_CYCLING = 'macrosnap.cycling';
const KEY_ADD_BACK = 'macrosnap.exerciseAddBack';
const KEY_CUSTOM = 'macrosnap.targetsCustom';

export async function getEnergyMethod(): Promise<EnergyMethod> {
  const v = await kv.get(KEY_METHOD);
  return v === 'harris' || v === 'katch' || v === 'eer' ? v : 'mifflin';
}
export const setEnergyMethod = (m: EnergyMethod) => kv.set(KEY_METHOD, m);
export const getBodyFatPct = () => getNumberPref(KEY_BODY_FAT, 0);
export const setBodyFatPct = (v: number) => setNumberPref(KEY_BODY_FAT, v);

export async function getDietPreset(): Promise<DietPreset> {
  const v = await kv.get(KEY_PRESET);
  return DIET_PRESETS.some((p) => p.id === v) ? (v as DietPreset) : 'auto';
}
export const setDietPreset = (p: DietPreset) => kv.set(KEY_PRESET, p);

/** True once the user has typed their own targets; recalculations then ask first. */
export async function getTargetsCustom(): Promise<boolean> {
  return (await kv.get(KEY_CUSTOM)) === '1';
}
export const setTargetsCustom = (on: boolean) => kv.set(KEY_CUSTOM, on ? '1' : '0');

/** Percentage of cardio calories added back to the day's budget (0 = don't eat them back). */
export const getExerciseAddBack = () => getNumberPref(KEY_ADD_BACK, 0);
export const setExerciseAddBack = (pct: number) => setNumberPref(KEY_ADD_BACK, Math.max(0, Math.min(100, Math.round(pct))));

/* ---------------------------------------------------------- cycling */

/**
 * Calorie cycling: more on training days, less on rest days, with the weekly
 * total unchanged. The extra (or missing) calories come out of carbohydrate,
 * the fuel training actually uses; protein and fat stay put.
 */
export interface CyclingConfig {
  enabled: boolean;
  /** Use the days your gym routines are scheduled on. */
  useRoutines: boolean;
  /** Weekdays (0 = Sunday) treated as training days when not using routines. */
  trainingDays: number[];
  /** kcal added on each training day. */
  shiftKcal: number;
}

export const DEFAULT_CYCLING: CyclingConfig = { enabled: false, useRoutines: true, trainingDays: [1, 3, 5], shiftKcal: 250 };
export const getCycling = () => getJsonPref<CyclingConfig>(KEY_CYCLING, DEFAULT_CYCLING);
export const setCycling = (c: CyclingConfig) => setJsonPref(KEY_CYCLING, c);

export interface DayTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  /** Plain-language reasons this day differs from the base targets. */
  notes: string[];
  trainingDay: boolean | null;
  addedBack: number;
}

/**
 * The targets for one day. `trainingDays` are the weekdays that count as
 * training (already resolved from routines or the manual list).
 */
export function targetsForDay(
  profile: Pick<UserProfile, 'calorieTarget' | 'proteinTarget' | 'carbTarget' | 'fatTarget'>,
  opts: { weekday: number; cycling: CyclingConfig; trainingDays: number[]; cardioKcal: number; addBackPct: number },
): DayTargets {
  let calories = profile.calorieTarget;
  let carbs = profile.carbTarget;
  const notes: string[] = [];
  let trainingDay: boolean | null = null;

  const n = opts.trainingDays.length;
  if (opts.cycling.enabled && n > 0 && n < 7) {
    trainingDay = opts.trainingDays.includes(opts.weekday);
    // Keep the weekly total: rest days give back exactly what training days add.
    const shift = trainingDay ? opts.cycling.shiftKcal : -Math.round((opts.cycling.shiftKcal * n) / (7 - n));
    calories += shift;
    carbs = Math.max(0, carbs + Math.round(shift / 4));
    notes.push(trainingDay ? `Training day: +${shift} kcal (carbs)` : `Rest day: ${shift} kcal (carbs)`);
  }

  const addedBack = Math.round((opts.cardioKcal * opts.addBackPct) / 100);
  if (addedBack > 0) {
    calories += addedBack;
    carbs += Math.round(addedBack / 4);
    notes.push(`+${addedBack} kcal added back from cardio (${opts.addBackPct}%)`);
  }

  return { calories, protein: profile.proteinTarget, carbs, fat: profile.fatTarget, notes, trainingDay, addedBack };
}

/** Goal delta helper re-exported for screens that rebuild targets. */
export type { Goal };

/**
 * buildTargets with the user's chosen energy method, body fat and diet preset
 * applied. Screens that (re)calculate targets go through this.
 */
export async function buildTargetsWithPrefs(input: Parameters<typeof buildTargets>[0]) {
  const [method, bodyFatPct, preset] = await Promise.all([getEnergyMethod(), getBodyFatPct(), getDietPreset()]);
  return buildTargetsFromPrefs(input, { method, bodyFatPct, preset });
}

export function buildTargetsFromPrefs(
  input: Parameters<typeof buildTargets>[0],
  prefs: { method: EnergyMethod; bodyFatPct: number; preset: DietPreset },
) {
  const m = maintenance({ ...input, method: prefs.method, bodyFatPct: prefs.bodyFatPct });
  const split = DIET_PRESETS.find((p) => p.id === prefs.preset)?.split;
  return { ...buildTargets({ ...input, maintenanceOverride: { bmr: m.bmr, tdee: m.tdee }, split }), method: m.method };
}

/* ------------------------------------------------------------- water */

/**
 * Daily water from drinks: the Adequate Intake for total beverages (NASEM
 * 2005) — about 80% of total water, the rest comes from food. Boys 14-18:
 * 2.6 L; men 3.0 L; girls 14-18: 1.8 L; women 2.2 L.
 */
export function defaultWaterGoalMl(sex: 'male' | 'female', age: number): number {
  if (age <= 13) return sex === 'male' ? 1800 : 1600;
  if (age <= 18) return sex === 'male' ? 2600 : 1800;
  return sex === 'male' ? 3000 : 2200;
}

const KEY_WATER_GOAL = 'macrosnap.waterGoalMl';
const KEY_WATER_CUP = 'macrosnap.waterCupMl';
export const getWaterGoalMl = (fallback: number) => getNumberPref(KEY_WATER_GOAL, fallback);
export const setWaterGoalMl = (ml: number) => setNumberPref(KEY_WATER_GOAL, Math.round(ml));
export const getWaterCupMl = () => getNumberPref(KEY_WATER_CUP, 250);
export const setWaterCupMl = (ml: number) => setNumberPref(KEY_WATER_CUP, Math.round(ml));
