import type { WeightEntry } from './types';

/**
 * Trend weight (the Hacker's Diet / MacroFactor idea): an exponentially
 * smoothed average that moves 10% of the way toward each new weigh-in per
 * day, so a salty dinner or a water swing barely nudges it. Gaps between
 * weigh-ins are handled by compounding the daily factor over the gap.
 */
const ALPHA = 0.1;

export interface TrendPoint {
  day: string;
  scaleKg: number;
  trendKg: number;
}

const dayMs = 86_400_000;
const toMs = (d: string) => {
  const [y, m, dd] = d.split('-').map(Number);
  return new Date(y, m - 1, dd).getTime();
};

export function trendWeights(entries: WeightEntry[]): TrendPoint[] {
  const out: TrendPoint[] = [];
  let trend: number | null = null;
  let prev: number | null = null;
  for (const e of entries) {
    const t = toMs(e.day);
    if (trend === null || prev === null) trend = e.weightKg;
    else {
      const gap = Math.max(1, Math.round((t - prev) / dayMs));
      const k = 1 - (1 - ALPHA) ** gap;
      trend += k * (e.weightKg - trend);
    }
    prev = t;
    out.push({ day: e.day, scaleKg: e.weightKg, trendKg: trend });
  }
  return out;
}

/** Change in trend weight per week over the last `days` days (needs two points in range). */
export function weeklyRate(points: TrendPoint[], days = 21): number | null {
  if (points.length < 2) return null;
  const last = points[points.length - 1];
  const cutoff = toMs(last.day) - days * dayMs;
  const first = points.find((p) => toMs(p.day) >= cutoff) ?? points[0];
  const span = (toMs(last.day) - toMs(first.day)) / dayMs;
  if (span < 6) return null;
  return ((last.trendKg - first.trendKg) / span) * 7;
}
