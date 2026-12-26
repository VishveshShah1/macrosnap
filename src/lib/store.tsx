import { loadSpeechLanguage } from './speechLanguage';
import { loadHouseholdOil } from './oilPreference';
import { updateWidget } from '@/widget/update';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { DayLog, UserProfile } from './types';
import type { HeightUnit, WeightUnit } from './units';
import { backfillLibraryMicros, getDayLog, getProfile, getStreak } from './db';
import {
  getHardcore,
  getHeightUnit,
  getMicroBackfillDone,
  setMicroBackfillDone,
  getWeightUnit,
  setHardcore,
  setHeightUnitPref,
  setWeightUnitPref,
} from './settings';
import { dayKey } from './day';

interface AppState {
  profile: UserProfile | null;
  log: DayLog | null;
  streak: number;
  day: string;
  loading: boolean;
  /** Set when the database could not be opened at all (e.g. locked by another tab). */
  dbError: string | null;
  retryLoad: () => void;
  /** Display unit for every bodyweight and lifted-weight figure. */
  unit: WeightUnit;
  setUnit: (unit: WeightUnit) => Promise<void>;
  /** Height unit, tracked independently of weight. */
  heightUnit: HeightUnit;
  setHeightUnit: (unit: HeightUnit) => Promise<void>;
  /** Hardcore mode adds the full vitamin and mineral panel. */
  hardcore: boolean;
  setHardcoreMode: (on: boolean) => Promise<void>;
  setDay: (day: string) => void;
  /** Re-reads the current day's entries and the streak. */
  refresh: () => Promise<void>;
  /** Re-reads the profile too. Call after onboarding or editing targets. */
  refreshAll: () => Promise<void>;
}

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [log, setLog] = useState<DayLog | null>(null);
  const [streak, setStreak] = useState(0);
  const [day, setDay] = useState(dayKey());
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const retryLoad = useCallback(() => {
    setDbError(null);
    setLoadAttempt((n) => n + 1);
  }, []);
  const [unit, setUnitState] = useState<WeightUnit>('kg');
  const [heightUnit, setHeightUnitState] = useState<HeightUnit>('cm');

  const [hardcore, setHardcoreState] = useState(false);

  useEffect(() => {
    void loadHouseholdOil();
    void loadSpeechLanguage();
    getWeightUnit().then(setUnitState);
    getHeightUnit().then(setHeightUnitState);
    getHardcore().then(setHardcoreState);
  }, []);

  // Once per install: give meals logged before micronutrient lookup existed
  // their vitamins and minerals, where the food is a known menu item.
  const [backfilled, setBackfilled] = useState(0);
  useEffect(() => {
    (async () => {
      try {
        if (await getMicroBackfillDone()) return;
        const n = await backfillLibraryMicros();
        await setMicroBackfillDone();
        if (n > 0) setBackfilled(n);
      } catch {
        // Retried next launch; nothing depends on it.
      }
    })();
  }, []);

  const setUnit = useCallback(async (next: WeightUnit) => {
    setUnitState(next);
    await setWeightUnitPref(next);
  }, []);

  const setHeightUnit = useCallback(async (next: HeightUnit) => {
    setHeightUnitState(next);
    await setHeightUnitPref(next);
  }, []);

  const setHardcoreMode = useCallback(async (on: boolean) => {
    setHardcoreState(on);
    await setHardcore(on);
  }, []);

  const refresh = useCallback(async () => {
    const [nextLog, nextStreak] = await Promise.all([getDayLog(day), getStreak()]);
    setLog(nextLog);
    setStreak(nextStreak);
    // Keep the Android home-screen widget in step with what was just logged.
    void updateWidget();
  }, [day]);

  const refreshAll = useCallback(async () => {
    const nextProfile = await getProfile();
    setProfile(nextProfile);
    await refresh();
  }, [refresh]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      let failed = false;
      try {
        const nextProfile = await getProfile();
        const [nextLog, nextStreak] = await Promise.all([getDayLog(day), getStreak()]);
        if (cancelled) return;
        setProfile(nextProfile);
        setLog(nextLog);
        setStreak(nextStreak);
      } catch (e) {
        // Stay "loading" so no screen mistakes an unreadable database for a new user.
        failed = true;
        if (!cancelled) setDbError(e instanceof Error ? e.message : 'Could not open your saved data.');
      } finally {
        if (!cancelled && !failed) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [day, loadAttempt, backfilled]);

  const value = useMemo<AppState>(
    () => ({
      profile,
      log,
      streak,
      day,
      loading,
      dbError,
      retryLoad,
      unit,
      setUnit,
      heightUnit,
      setHeightUnit,
      hardcore,
      setHardcoreMode,
      setDay,
      refresh,
      refreshAll,
    }),
    [
      profile, log, streak, day, loading, dbError, retryLoad,
      unit, setUnit, heightUnit, setHeightUnit,
      hardcore, setHardcoreMode, refresh, refreshAll,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
