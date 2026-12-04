import { getDayLog, getProfile } from '@/lib/db';
import { dayKey } from '@/lib/day';
import type { WidgetSummary } from './CaloriesWidget';

/** Today's numbers for the widget, straight from the database (works headless). */
export async function widgetSummary(): Promise<WidgetSummary | null> {
  const profile = await getProfile();
  if (!profile) return null;
  const log = await getDayLog(dayKey());
  return {
    left: profile.calorieTarget - log.totals.calories,
    eaten: log.totals.calories,
    target: profile.calorieTarget,
    protein: log.totals.protein_g,
    proteinTarget: profile.proteinTarget,
    carbs: log.totals.carbs_g,
    carbTarget: profile.carbTarget,
    fat: log.totals.fat_g,
    fatTarget: profile.fatTarget,
  };
}
