import { abortError, chat } from './ai';
import { addDays, dayKey } from './day';
import { getDailyCalories, getDayLog, getRecipes, getSavedMeals, getWeights, getWorkoutDays, scaleRecipe } from './db';
import { ALL_LIBRARY_ITEMS, libraryItemToFoods } from './foodLibrary';
import { buildReport, targetContext } from './microReport';
import { sumItems } from './nutrition';
import { getJsonPref, setJsonPref } from './settings';
import type { DayTargets } from './targets';
import { GOAL_LABELS } from './nutrition';
import type { FoodItem, UserProfile } from './types';
import type { SuggestOption } from './aiFeatures';
import { appDb } from './db';
import { getActiveFast, fastHours } from './fasting';
import { getDoses, getGlp1Settings, medById, nextDose } from './glp1';
import { getGlucoseSettings, getReadings, glucoseStats } from './glucose';
import { getPersonal, personalContext } from './personal';
import { TRACKERS, getEntriesInRange, latestEntries } from './trackers';
import { trendWeights, weeklyRate } from './trendWeight';
import { badgesFor, levelFor, muscleLoads, partRanks, trainingStats, xpFor } from './workout';
import { formatSets, TARGET_MUSCLES, weeklyMuscleSets } from './muscleVolume';
import { detectPlateaus } from './plateau';
import { MUSCLE_NAME } from '@/data/exerciseGuides';

/**
 * The AI coach (MyNetDiary Premium Plus): a conversation grounded in your own
 * log. Each message carries a compact summary of targets, today, the last week
 * and your trends, so answers are about you rather than generic advice.
 */
export interface CoachMessage {
  role: 'user' | 'assistant';
  text: string;
  at: number;
}

const KEY = 'macrosnap.coachHistory';
const MAX_HISTORY = 40;

export async function getCoachHistory(): Promise<CoachMessage[]> {
  return (await getJsonPref<{ messages: CoachMessage[] }>(KEY, { messages: [] })).messages;
}
export async function clearCoachHistory(): Promise<void> {
  await setJsonPref(KEY, { messages: [] });
}
/**
 * Puts a cleared chat back (the voice assistant's Undo of "clear the coach chat"), only while the chat is still
 * empty: a message asked since wins, and false says it was left.
 */
export async function restoreCoachHistory(messages: CoachMessage[]): Promise<boolean> {
  if ((await getCoachHistory()).length) return false;
  await setJsonPref(KEY, { messages: messages.slice(-MAX_HISTORY) });
  return true;
}

/** Today's numbers and the last week, in a few lines of plain text. */
export async function buildContext(profile: UserProfile, targets: DayTargets): Promise<string> {
  const today = dayKey();
  const log = await getDayLog(today);
  const items = log.entries.flatMap((e) => e.items);
  const totals = sumItems(items);
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, -1 - i));
  const cals = await getDailyCalories(week);
  const logged = week.filter((d) => (cals[d] ?? 0) > 0);
  const avg = logged.length ? Math.round(logged.reduce((s, d) => s + cals[d], 0) / logged.length) : null;
  const weights = await getWeights(30);
  const workouts = (await getWorkoutDays(30)).filter((d) => d >= addDays(today, -7)).length;
  const report = buildReport(items, targetContext(profile));
  const low = Object.values(report.rows)
    .filter((r) => (r.target.kind === 'rda' || r.target.kind === 'ai') && r.coverage > 0.6 && (r.ratio ?? 0) < 0.5)
    .map((r) => r.def.label)
    .slice(0, 6);
  const hour = new Date().getHours();

  return [
    `Person: ${profile.age}-year-old ${profile.sex}, ${Math.round(profile.heightCm)} cm, ${profile.weightKg.toFixed(1)} kg, goal: ${GOAL_LABELS[profile.goal] ?? profile.goal}.`,
    `Today's targets: ${targets.calories} kcal, protein ${targets.protein} g, carbs ${targets.carbs} g, fat ${targets.fat} g${targets.notes.length ? ` (${targets.notes.join('; ')})` : ''}.`,
    `Eaten so far today (it is ${hour}:00): ${Math.round(totals.calories)} kcal, protein ${Math.round(totals.protein_g)} g, carbs ${Math.round(totals.carbs_g)} g, fat ${Math.round(totals.fat_g)} g. Meals: ${log.entries.map((e) => e.title).join(', ') || 'none yet'}.`,
    avg !== null ? `Last 7 days: logged ${logged.length} days, averaging ${avg} kcal.` : 'Last 7 days: nothing logged.',
    weights.length >= 2
      ? `Weight: ${weights[0].weightKg.toFixed(1)} kg on ${weights[0].day}, ${weights[weights.length - 1].weightKg.toFixed(1)} kg on ${weights[weights.length - 1].day}.`
      : 'Weight: not enough weigh-ins for a trend.',
    `Gym sessions in the last 7 days: ${workouts}.`,
    low.length ? `Low today (under half the target, with data): ${low.join(', ')}.` : '',
    ...(await extraContext(profile)),
  ]
    .filter(Boolean)
    .join('\n');
}

/**
 * Everything else the app knows, so the assistant can answer about any part of
 * it: profile answers, each meal, the week, training, recovery, ranks, health
 * readings. Each part is best-effort; a missing table never breaks the chat.
 */
async function extraContext(profile: UserProfile): Promise<string[]> {
  const out: string[] = [];
  const safe = async (fn: () => Promise<void>) => {
    try {
      await fn();
    } catch {
      // Skip that section.
    }
  };
  const today = dayKey();
  await safe(async () => {
    out.push(personalContext(await getPersonal()));
  });
  await safe(async () => {
    const log = await getDayLog(today);
    if (log.entries.length) {
      out.push(`Today's meals: ${log.entries.map((e) => `${e.title} (${e.category}, ${Math.round(e.totals.calories)} kcal, P${Math.round(e.totals.protein_g)} C${Math.round(e.totals.carbs_g)} F${Math.round(e.totals.fat_g)})`).join('; ')}.`);
    }
    out.push(`Water today: ${(log.waterMl / 1000).toFixed(2)} L.`);
  });
  await safe(async () => {
    const days = Array.from({ length: 7 }, (_, i) => addDays(today, -1 - i));
    const db = await appDb();
    const rows = await db.getAllAsync<{ day: string; kcal: number; p: number }>(
      `SELECT day, SUM(calories) AS kcal, SUM(protein_g) AS p FROM meals WHERE day >= ? AND day < ? GROUP BY day ORDER BY day`,
      [days[6], today],
    );
    if (rows.length) out.push(`Daily totals last 7 days: ${rows.map((r) => `${r.day.slice(5)} ${Math.round(r.kcal)} kcal/P${Math.round(r.p)}`).join(', ')}.`);
  });
  await safe(async () => {
    const pts = trendWeights(await getWeights(120));
    const rate = weeklyRate(pts);
    if (pts.length) out.push(`Trend weight: ${pts[pts.length - 1].trendKg.toFixed(1)} kg${rate !== null ? `, changing ${rate >= 0 ? '+' : ''}${rate.toFixed(2)} kg/week` : ''}.`);
  });
  await safe(async () => {
    const db = await appDb();
    const rows = await db.getAllAsync<{ day: string; name: string; kind: string | null; sets: number; top: number; reps: number; added: number | null; held: number | null }>(
      `SELECT s.day, e.name, e.kind, COUNT(*) AS sets, MAX(s.weight_kg) AS top, MAX(s.reps) AS reps, MAX(s.added_kg) AS added, MAX(s.duration_s) AS held
         FROM workout_sets s JOIN exercises e ON e.id = s.exercise_id
         WHERE s.day >= ? AND s.set_type != 'warmup' GROUP BY s.day, e.name ORDER BY s.day DESC`,
      [addDays(today, -14)],
    );
    // Bodyweight loads include body weight, so say so; holds are in seconds.
    const describe = (r: (typeof rows)[number]) =>
      r.kind === 'timed'
        ? `${r.name} ${r.sets}×(longest hold ${r.held ?? 0} s)`
        : r.kind === 'bodyweight'
          ? `${r.name} ${r.sets}×(bodyweight${r.added ? ` + ${r.added} kg` : ''}, up to ${r.reps} reps)`
          : r.kind === 'assisted'
            ? `${r.name} ${r.sets}×(assisted, up to ${r.reps} reps)`
            : `${r.name} ${r.sets}×(top ${r.top} kg, up to ${r.reps} reps)`;
    if (rows.length) {
      const byDay = new Map<string, string[]>();
      for (const r of rows) byDay.set(r.day, [...(byDay.get(r.day) ?? []), describe(r)]);
      out.push(`Workouts last 14 days: ${[...byDay.entries()].map(([d, ex]) => `${d.slice(5)}: ${ex.join(', ')}`).join(' | ')}.`);
    } else out.push('Workouts last 14 days: none logged.');
  });
  await safe(async () => {
    const loads = await muscleLoads();
    out.push(`Muscle recovery (72 h model): ${loads.map((l) => `${l.part} ${l.lastTrained ? `${Math.round(l.recovery * 100)}%, ${l.setsThisWeek} sets this week` : 'not trained recently'}`).join('; ')}.`);
  });
  await safe(async () => {
    const sets = await weeklyMuscleSets();
    out.push(`Working sets per muscle, last 7 days (helper muscles count half; 10–20 is the growth target): ${TARGET_MUSCLES.map((m) => `${MUSCLE_NAME[m]} ${formatSets(sets[m] ?? 0)}`).join(', ')}.`);
  });
  await safe(async () => {
    const p = await detectPlateaus();
    if (p.weight) out.push(`Plateau: body weight stalled ${p.weight.weeks} weeks against their goal. Likely reasons from their logs: ${p.weight.reasons.map((r) => r.text).join(' ')}`);
    for (const l of p.lifts) out.push(`Plateau: ${l.name} has had no new best in ${l.sessionsSince} sessions (since ${l.prDay}). Likely reasons: ${l.reasons.map((r) => r.text).join(' ')}`);
  });
  await safe(async () => {
    const [ranks, stats] = await Promise.all([partRanks(), trainingStats()]);
    out.push(`Strength ranks (e1RM vs bodyweight): ${ranks.map((r) => `${r.part} ${r.tier ?? 'unranked'}${r.bestExercise ? ` (${r.bestExercise} e1RM ${Math.round(r.bestE1rmKg)} kg)` : ''}`).join('; ')}. Level ${levelFor(xpFor(stats)).level}, ${stats.workouts} workout days, ${stats.prs} PRs, ${stats.weekStreak}-week streak.`);
    const earned = badgesFor(stats).filter((b) => b.earned).map((b) => b.label);
    out.push(`Badges earned: ${earned.length ? earned.join(', ') : 'none yet'}.`);
  });
  await safe(async () => {
    const f = await getActiveFast();
    if (f) out.push(`Fasting now: ${fastHours(f).toFixed(1)} h of a ${f.targetHours} h ${f.protocol} fast.`);
  });
  await safe(async () => {
    const latest = await latestEntries();
    const pick = (id: string, label: string, unit: string) => {
      const e = latest[id];
      if (e && e.value != null) out.push(`${label}: ${e.value}${e.value2 != null ? `/${e.value2}` : ''} ${unit} (${e.day}).`);
    };
    pick('steps', 'Latest steps', 'steps');
    pick('sleep', 'Latest sleep', 'hours');
    pick('blood_pressure', 'Latest blood pressure', 'mmHg');
    pick('resting_hr', 'Latest resting heart rate', 'bpm');
    pick('body_fat', 'Latest body fat', '%');
    pick('a1c', 'Latest lab A1C', '%');
  });
  await safe(async () => {
    // The built-in number trackers over the last 30 days, so "what was my blood pressure last week?" gets real numbers.
    // Never insulin or medication, symptom notes or custom trackers: those stay records only.
    const rows = (await getEntriesInRange(addDays(today, -29), today)).filter((e) => e.value != null);
    const r1 = (n: number) => String(Math.round(n * 10) / 10);
    for (const d of TRACKERS) {
      if (d.kind === 'text' || d.group === 'meds') continue;
      let mine = rows.filter((e) => e.tracker === d.id).sort((a, b) => a.timestamp - b.timestamp);
      // Steps and sleep are a day's total: a day logged twice counts once, with its newest reading.
      if (d.id === 'steps' || d.id === 'sleep') mine = [...new Map(mine.map((e) => [e.day, e])).values()];
      if (!mine.length) continue;
      const pair = d.kind === 'pair';
      const show = (e: (typeof mine)[number]) => (pair && e.value2 != null ? `${r1(e.value as number)}/${r1(e.value2)}` : r1(e.value as number));
      const firsts = mine.map((e) => e.value as number);
      const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
      const seconds = mine.map((e) => e.value2).filter((v): v is number => v != null);
      const average = pair && seconds.length ? `${r1(avg(firsts))}/${r1(avg(seconds))}` : r1(avg(firsts));
      const recent = mine.slice(-10).map((e) => `${e.day.slice(5)} ${show(e)}`).join(', ');
      out.push(
        `${d.label} (${d.unit}), last 30 days: ${mine.length} reading${mine.length === 1 ? '' : 's'}, average ${average}, lowest ${r1(Math.min(...firsts))}, highest ${r1(Math.max(...firsts))}. Latest: ${recent}.`,
      );
    }
  });
  await safe(async () => {
    const gs = await getGlucoseSettings();
    const readings = await getReadings(addDays(today, -13), today);
    const st = glucoseStats(readings, gs);
    if (st) out.push(`Blood glucose 14 days: ${st.count} readings, average ${st.mean.toFixed(1)} mmol/L, ${Math.round(st.inRangePct)}% in range, ${st.lows} low, ${st.highs} high.`);
  });
  await safe(async () => {
    const g = await getGlp1Settings();
    if (!g.enabled) return;
    const doses = await getDoses(10);
    const nd = nextDose(g, doses);
    out.push(`GLP-1: ${medById(g.medication).label}${g.doseMg ? ` ${g.doseMg} mg` : ''}, next dose in ${nd.daysAway} day(s). (Records only — never advise on dosing.)`);
  });
  void profile;
  return out;
}

/**
 * The coach's safety rules (medical limits, never below the calorie target, teen limits). Exported
 * so the voice assistant's planner (assistant.ts) carries them word for word: whatever answers the
 * person, these hold.
 */
export const COACH_RULES = `- You are not a doctor or dietitian. No diagnoses, no medication advice, no supplement megadoses. Suggest a professional for medical questions, symptoms, or anything about eating disorders.
- Never recommend eating below the person's calorie target or skipping meals to "make up" for a big day. Under-18s: never suggest aggressive cuts, extended fasts or extreme diets.
- Prefer food-first, realistic suggestions that fit what is left of today's targets.
- If the data summary does not contain what they ask about, say so rather than inventing numbers.`;

const COACH_PROMPT = `You are the AI assistant and coach inside MacroSnap, a food, gym and health tracking app. You can see a summary of everything the person has logged below (food, training, recovery, ranks, weight trend, health readings, their goals and kitchen); use it, quote their actual numbers, and give honest feedback when asked.

Style: short, direct, friendly, practical. Two to six sentences or a short list. No filler, no moralising.

Rules:
${COACH_RULES}`;

/**
 * `opts.signal` (the voice assistant's turn) cancels the question: it rejects with an error named 'AbortError' and
 * nothing is added to the chat history. The coach screen passes none.
 */
export async function askCoach(
  profile: UserProfile,
  targets: DayTargets,
  question: string,
  opts: { signal?: AbortSignal } = {},
): Promise<CoachMessage[]> {
  const history = await getCoachHistory();
  const context = await buildContext(profile, targets);
  const user: CoachMessage = { role: 'user', text: question.trim(), at: Date.now() };
  const convo = [...history.slice(-12), user];
  const reply = await chat({
    system: `${COACH_PROMPT}\n\nDATA SUMMARY (as of now):\n${context}`,
    messages: convo.map((m) => ({ role: m.role, text: m.text })),
    signal: opts.signal,
  });
  // Abandoned while the reply was arriving: the person has moved on, so the exchange is not saved either.
  if (opts.signal?.aborted) throw abortError();
  const next = [...history, user, { role: 'assistant' as const, text: reply, at: Date.now() }].slice(-MAX_HISTORY);
  await setJsonPref(KEY, { messages: next });
  return next;
}

/* ------------------------------------------------- suggestion options */

export interface OptionSource {
  option: SuggestOption;
  /** Items to log for ONE serving of this option. */
  items: FoodItem[];
  title: string;
}

/** Everything a suggestion may be built from: saved meals, recipes (per serving) and the menu library. */
export async function suggestionOptions(): Promise<Map<string, OptionSource>> {
  const out = new Map<string, OptionSource>();
  const add = (id: string, title: string, label: string, items: FoodItem[], minor?: boolean) => {
    const t = sumItems(items);
    out.set(id, { title, items, option: { id, label, calories: t.calories, protein_g: t.protein_g, carbs_g: t.carbs_g, fat_g: t.fat_g, minor } });
  };
  for (const m of await getSavedMeals()) add(`saved-${m.id}`, m.name, `${m.name} (saved meal)`, m.items);
  for (const r of await getRecipes()) add(`recipe-${r.id}`, `${r.name} (1 serving)`, `${r.name} (your recipe, per serving)`, scaleRecipe(r, 1));
  ALL_LIBRARY_ITEMS.forEach(({ source, item }, i) => {
    add(`lib-${i}`, source.kind === 'restaurant' ? `${source.name} ${item.name}` : item.name, `${item.name} — ${source.name}`, libraryItemToFoods(item, 1),
      !!item.recipe && (!('group' in item.recipe) || /^(sweets|mithai|nasto)|chutneys|pickles/i.test(item.recipe.group)));
  });
  return out;
}
