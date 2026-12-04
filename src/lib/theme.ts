import { useSyncExternalStore } from 'react';
import { useColorScheme } from 'react-native';

/**
 * Liftoff style: pure black, flat dark panels, bold type, vivid accents.
 * (The Backdrop glows are switched off by giving them the background colour.)
 *
 * One palette, two modes. Macro colours stay identical across modes so a red bar
 * always means protein regardless of how the phone is set.
 */
export const MACRO = {
  calories: '#5EEAD4',
  protein: '#FB7185',
  carbs: '#60A5FA',
  fat: '#FBBF24',
} as const;

/** Micronutrient accents, kept distinct from the macro palette. */
export const MICRO = {
  potassium: '#A78BFA',
  sugar: '#F472B6',
  sodium: '#22D3EE',
} as const;

/** The signature gradient: calorie ring, primary highlights. */
export const GRADIENT = ['#5EEAD4', '#A78BFA'] as const;

const dark = {
  bg: '#000000',
  /** Flat card fill (Liftoff style: solid dark panels on pure black). */
  card: '#0F1116',
  /** Slightly lighter fill for chips, inputs, inner tiles. */
  cardAlt: '#181B22',
  /** Opaque surface for anything floating over other content (sheets, menus, bars). */
  surface: '#12141A',
  border: '#1F232B',
  /** Top-edge line; same as the border in the flat look. */
  highlight: '#262A33',
  text: '#FFFFFF',
  textDim: '#9AA1AE',
  textFaint: '#5F6675',
  accent: '#5EEAD4',
  accentText: '#04221D',
  danger: '#FF3B5C',
  warn: '#FFD23F',
  overlay: 'rgba(0,0,0,0.7)',
  /** Backdrop glows; black = off (flat Liftoff background). */
  glow1: '#000000',
  glow2: '#000000',
  glow3: '#000000',
};

const light: typeof dark = {
  bg: '#F4F5F7',
  card: '#FFFFFF',
  cardAlt: '#EEF0F3',
  surface: '#FFFFFF',
  border: '#E3E6EB',
  highlight: '#E3E6EB',
  text: '#0B0D11',
  textDim: '#525A68',
  textFaint: '#8A92A0',
  accent: '#0D9488',
  accentText: '#FFFFFF',
  danger: '#E11D48',
  warn: '#D97706',
  overlay: 'rgba(0,0,0,0.4)',
  glow1: '#F4F5F7',
  glow2: '#F4F5F7',
  glow3: '#F4F5F7',
};

export type Palette = typeof dark;

/** 'system' follows the phone; 'dark'/'light' are a manual override (Settings → Appearance). */
export type Appearance = 'system' | 'dark' | 'light';
let appearance: Appearance = 'system';
const listeners = new Set<() => void>();

export function setAppearance(a: Appearance): void {
  appearance = a;
  listeners.forEach((l) => l());
}

export function useAppearance(): Appearance {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => appearance,
    () => appearance,
  );
}

export function useTheme(): Palette & { isDark: boolean } {
  const scheme = useColorScheme();
  const mode = useAppearance();
  const isDark = mode === 'system' ? scheme !== 'light' : mode === 'dark';
  return { ...(isDark ? dark : light), isDark };
}

export const SPACE = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const RADIUS = { sm: 10, md: 14, lg: 24, xl: 28, pill: 999 } as const;

/** Room for the floating tab bar at the bottom of tab screens. */
export const TAB_BAR_CLEARANCE = 110;
