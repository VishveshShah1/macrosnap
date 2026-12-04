import { planWeek } from './aiFeatures';
import { abortError } from './claude';
import { suggestionOptions } from './coach';
import { prettyDay } from './day';
import { scaleItem } from './nutrition';
import { addPlanEntry, deletePlanEntry } from './planner';

/**
 * The meal plan's "Plan empty days" (planner.tsx), shared with the voice assistant so both plan the same way: the AI
 * picks only from real options (saved meals, recipes, the menu library), servings stay between 0.5 and 3, and
 * anything that isn't a real option is left out. Returns the new plan entries' ids (a voice Undo deletes exactly
 * those). Nothing is written once `signal` has aborted.
 */
export async function fillEmptyDays(empty: readonly string[], targets: { calories: number; protein: number }, signal?: AbortSignal): Promise<number[]> {
  const sources = await suggestionOptions();
  const plan = await planWeek(targets, empty.map(prettyDay), [...sources.values()].map((x) => x.option), signal);
  if (signal?.aborted) throw abortError();
  const ids: number[] = [];
  for (const pd of plan.days) {
    const day = empty[pd.day_index];
    if (!day) continue;
    for (const m of pd.meals) {
      const src = sources.get(m.option_id);
      if (!src) continue; // only real options make it in
      // Stopped part-way (the person moved on, or the time limit): what was written goes again, so nothing is left
      // in the plan without the Undo that would have come with it.
      if (signal?.aborted) {
        for (const id of ids) await deletePlanEntry(id);
        throw abortError();
      }
      const servings = Math.min(3, Math.max(0.5, m.servings || 1));
      const items = src.items.map((it) => scaleItem(it, servings));
      ids.push(await addPlanEntry(day, m.category, servings === 1 ? src.title : `${servings} × ${src.title}`, items));
    }
  }
  return ids;
}
