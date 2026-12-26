import { abortError, isAbortError, structured, type AiPart } from './ai';
import { isSupplementEntry, normalisePlan, otherReadings, recentFoodId } from './assistantLogic';
import {
  ACTION_DOCS,
  ACTION_OPTIONS,
  ACTION_TYPES,
  CARD_ACTION_WORDS,
  PLANNER_SCHEMA,
  SCREENS,
  SCREEN_IDS,
  type PlanInput,
  type PlanResult,
  type PlannerModule,
} from './assistantTypes';
import { COACH_RULES } from './coach';
import { addDays, dayKey } from './day';
import { getDayLog, getExercises, getLastSessionFor, getRecentExerciseIds, getRecipes, getRoutines, getSavedMeals, getStreak, getWeightGoal, getWeights, getWorkoutForDay } from './db';
import type { ExerciseKind } from './exercises';
import { fastHours, fastingStreak, getActiveFast, getFastHistory, type Fast } from './fasting';
import { buildGoalPlan } from './goal';
import { getGlp1Settings, medById } from './glp1';
import { GOAL_LABELS } from './nutrition';
import { getRecentFoods, type RecentFood } from './logging';
import { getPlan, getShoppingList, type PlanEntry, type ShoppingItem } from './planner';
import { WEEKDAYS, getReminderPrefs, type Reminder } from './remindersCore';
import { activeRest } from './restAlert';
import { LEAN_BULK_PROGRAMS } from './routines';
import { getSupplements, type Supplement } from './supplements';
import { defaultWaterGoalMl, getWaterGoalMl, type DayTargets } from './targets';
import { allTrackers, type TrackerDef } from './trackers';
import type { DayLog, Exercise, MealEntry, Recipe, Routine, SavedMeal, Totals, UserProfile, WeightEntry } from './types';
import { formatWeight } from './units';
import { MissingApiKeyError, VisionApiError } from './vision';
import { getCardioScreen, getExerciseScreen } from './voiceRegistry';
import { setLabel } from './setFormat';
import { getActiveSession, suggestNext, type WorkoutSession } from './workout';

/**
 * Talk to MacroSnap: the planner. One structured AI call per request turns what the person said into a short
 * spoken reply plus app actions (assistantTypes.ts is the contract; normalisePlan() is the boundary every
 * answer passes before anything runs). The model only decides WHAT to do: the actions run through the app's
 * own functions in assistantActions.ts / gymActions.ts, and the controller (voiceMode.ts) reports results.
 *
 * The prompt is split on purpose: `system` is static (rules, the action catalogue, screens; nothing from the
 * person's log, so it never changes between turns and could be cached), and everything about this person and
 * this moment goes in the per-turn parts, with what they said alone as the last part.
 */

/* ------------------------------------------------------------------ the prompt */

export const PLANNER_TOOL = 'plan_voice_turn';
export const PLANNER_TOOL_DESCRIPTION = 'Choose the app actions for what the person just said, and the short reply the app speaks.';

// Room for up to 5 actions plus any reasoning at low effort: a reply cut off at the limit arrives without
// its structured answer, so headroom is cheaper than a failed turn (only generated tokens cost anything).
const PLANNER_MAX_TOKENS = 1500;

// Long typed messages are capped so one paste cannot crowd out the context.
const MAX_UTTERANCE = 600;
const MAX_HISTORY_TURNS = 6;
const MAX_TURN_CHARS = 300;

const catalogue = ACTION_TYPES.map((type) => {
  const options = ACTION_OPTIONS[type];
  return `- ${type}: ${ACTION_DOCS[type]}${options ? ` Options: ${options.join(', ')}.` : ''}`;
}).join('\n');

const screenList = SCREEN_IDS.map((id) => `- ${id}: ${SCREENS[id].say}`).join('\n');

/**
 * The static system prompt. It carries the coach's rules word for word (COACH_RULES), so a spoken answer
 * follows the same medical, calorie-target and teen limits as the coach chat.
 */
export const PLANNER_SYSTEM = `You are the voice assistant inside MacroSnap, a food, gym and health tracking app. The person talks to the app; you choose which app actions to run and the short reply the app speaks. You never change anything yourself: the app runs each action with its own functions, checks it, and reads back the results.

Every request has four parts: CONTEXT (what the app knows right now, with ids), WAITING FOR AN ANSWER (a food card or question the app asked, if any), RECENT CONVERSATION, and last, on its own, what the person just said. OTHER READINGS may come before it: the speech recogniser's other guesses at the same words.

Hearing them:
- Their words come from speech recognition, often in a loud gym, so expect wrong words, even several in one sentence. Before you choose, work out what they meant: find the request that SOUNDS like the words and fits the moment (the open screen, the running workout, the exercises done today and lately, the last set, the conversation).
- "lock", "look", "luck", "long" or "blog" before a weight or a food is "log". "rubs", "wraps", "ribs" or "wrecks" after a number is "reps" when they are giving a set. "4" may be "for".
- An exercise name that is not listed is almost always a listed one misheard: "shoulder pressure tree" is Shoulder Press Machine, "lap pull down" is Lat Pulldown, "leg girl" or "light girl" is a leg curl. Return the target_id of the one meant. When several fit ("shoulder press"), take the one open on Log sets, else the one planned in the running workout, else done today, else done lately; ask which only when that still leaves more than one. An exercise that is clearly a different one the app does not list ("landmine press") goes in name, with no target_id.
- A garbled sentence with a weight and a number of reps in it is log_set. The same goes for food, trackers, routines and screens: match the sound to what CONTEXT lists.
- Never say you did not understand, or ask them to repeat it, when one request fits. Ask only for the piece that is missing.
- Numbers stay as heard: never change, add or swap one because another seems likelier. The one exception is a word that sounds the same as the count, in a set with its weight said: "90 pounds for egg wraps" is 90 for 8. Without a weight ("I had egg wraps") it is food. A "$" or "£" in a set is noise ("225 for $5" is 225 for 5). A misheard word is never a yes, a no, a delete or an undo: those count only when clearly said. For delete_set, give target_id only when the exercise was heard by its listed name; otherwise put the words heard in name.
- When you worked out a misheard name, use its proper name in say ("Logging your Shoulder Press Machine set."), so a wrong guess is noticed.

The coach's rules apply to everything you say:
${COACH_RULES}
- Records only — never advise on dosing.
- If CONTEXT says "Under 18: yes": never suggest cutting, skipping meals or fasting.
- Never suggest a calorie or macro target number. You may report what is left of today's targets from CONTEXT. Targets are changed by hand: to change them, open the targets screen.

The reply (say):
- Plain spoken words, one or two short sentences, no markdown, lists or emojis. Get to the point.
- Never use the words yes, no, okay, sure, right, done, stop, cancel, undo or thanks in say: the app listens for them as answers.
- Never claim an action is done or state its result: the app reports results after it runs them. With actions, say in a few words what you are doing ("Adding your water.", "Starting your push workout."), with no numbers the app has not given you.
- Never ask a yes/no question: the app asks its own questions about food cards and deletions. When a detail is missing (a number, which item, which day), return no action for it and ask a short open question instead, such as "How many reps?".
- When a food card or a question (a delete, a big weigh-in change) goes up or is waiting, say is one short plain statement: no question, no offer, no "let me know". The app's own question follows it, and anything else that invites an answer makes the person's yes count for nothing.
- Answer simple facts from CONTEXT yourself (calories or protein left, water today and what is left of the water goal, sugar or sodium so far, the logging streak, latest weight). If CONTEXT lacks the answer, use ask_coach for questions about their history or for advice, or say you do not know. Never invent numbers.
- Sugar and sodium have no daily targets, on purpose: give the amount eaten, never a limit, an allowance or an amount left.
- With ask_coach for a question, say only "Let me look at your history." and nothing else: the app speaks the coach's answer.

Actions (type: meaning and the fields it reads):
${catalogue}

Fields:
- Every action has every field. Use '' for a text field you do not need, -1 for a number that was not said, and 'none' for a choice (screen, meal, unit, on) you do not need.
- Amounts exactly as spoken, in the spoken unit, with that unit in unit; the app converts. Never guess reps or a dose, or any number they did not say.
- target_id: ids only from CONTEXT, copied exactly. Otherwise leave it '' and put what they called it in name. Menu and restaurant items are never listed: use log_saved or plan_meal with name.
- day and from_day: their words ('today', 'yesterday', 'monday') or YYYY-MM-DD; '' means today.
- time: 'HH:MM', 24-hour. If a time could be morning or evening, ask which.
- At most 5 actions, in the order they should run, and at most one action that asks first (${CARD_ACTION_WORDS.join(', ')}) per request.
- Deletes find the record from target_id or name, day and time. Never put an amount from CONTEXT or the conversation into a delete; the only numbers a delete takes are a set number they said (delete_set's amount) and a clock time they said or chose from the app's own "Which …" question (time).

Choosing actions:
- Preserve Indian dish names, counts and household units like katori, vati and chamchi verbatim in log_food text. Keep all components and oil levels together.
- Food they describe goes to log_food (text = the food in their words, with amounts); the app estimates it and shows a card. Saved meals and recipes go to log_saved with their id; menu and restaurant items to log_saved with name. Water goes to add_water; any other drink is food.
- A food they have had before ("log my usual oats", "oats again", "same coffee as yesterday") is log_saved with option usual: the id from Recent foods, Saved meals or Recipes when one fits, else name = the food alone; from_day = the day they had it before, day = the day they eat it now ('' for today).
- Recent foods are only for a food they say they have had before (usual, again, same, my regular, as always); any other food they describe is log_food, even when it is listed.
- Eating a whole logged meal again ("yesterday's chicken bowl again") is copy_meals with its meal- id, else name = its title and from_day.
- A change to a meal already logged (the grams of one food in it, its meal, its day or its time) is edit_meal with its meal- id and text = that food. A change to the waiting food card is fix_food.
- Servings of a logged meal, taking one food out of it or moving one food to another meal is edit_meal option servings, remove_item or move_item.
- Keeping a logged meal as a saved meal is save_meal (text = the new name they give it; name = the logged meal's title only when it has no id). Accepting the waiting card and keeping it ("add it and save it as my usual breakfast") is confirm, then save_meal with only text (no target_id, no meal).
- Blood sugar goes to log_glucose, body weight to log_weight, a set to log_set (text = the set as spoken, every number exactly as heard). When the Log sets screen is open and they name no exercise, leave target_id and name empty.
- Time, distance or calories on a cardio machine is log_cardio, never log_set. Ending the running workout without keeping it ("cancel this workout", "scrap my workout") is discard_workout, never cancel; finishing it ("I'm finished", "that's my workout") is finish_workout.
- Which plates to load is plates: the app does the plate maths, never your own arithmetic.
- Deleting a set, a tracker or blood sugar reading, a GLP-1 dose or a finished fast is delete_set, delete_reading, delete_dose or delete_fast; the app finds the record and asks first. Blood sugar is tracker-glucose. An insulin shot is delete_reading with tracker-insulin; delete_dose is only for a GLP-1 dose.
- "Delete that" or "delete the last one" reaches you only when the app had nothing of its own left to reverse, or its newest change was a delete: it never means undo; it means a record named in RECENT CONVERSATION; when it is unclear which, ask a short open question.
- A food card is waiting: a clear yes means confirm; a change ("make it three eggs", "no butter") means fix_food; turning it down means cancel; editing grams or the time by hand means edit_card. A yes together with a change ("yeah, make it three eggs", "add it but with no butter") is fix_food alone, never confirm: the app asks about the corrected card. A yes with editing by hand is edit_card alone. If they accept it and add a separate food ("yes, and a coffee"), return confirm, then log_food.
- A question is waiting (such as a delete): only the person's own yes answers it, so never return confirm for it. Turning it down means cancel; anything else is a new request.
- The meal plan for the next 7 days, the shopping list, yesterday's meals, their weight goal, what is in each routine, their fasting streak and the Log sets screen's suggested next set are in CONTEXT: answer those questions yourself. Ticking off or taking items off the shopping list is edit_shopping; taking a planned meal off the plan is plan_meal with option remove; only today's plan entries can be logged.
- Past tracker readings and their history (blood pressure last week, sleep this month, steps lately) are ask_coach. Never read out values CONTEXT does not give.
- Planning the week's meals is plan_week; planning a workout is plan_workout (the app reads the plan back and asks before starting it); meal ideas that fit what is left today are suggest_meal. Never ask_coach for these.
- Making a fast their usual is set_fast_protocol (never start_fast); the full vitamin and mineral panel on Today is set_nutrient_panel; syncing Health Connect is health_sync.
- Reminder days go in days, exactly as they said them; "only on weekdays" changes the days and leaves the time alone.
- An export or PDF is open_screen with its export_ screen; amount = days only if they said a span.
- Never use actions to change targets, goals, API keys, the AI model, GLP-1 settings or backups, or to reset anything: say it is done by hand and, where it helps, open that screen.

Screens (screen id: what people call it):
${screenList}`;

/* ------------------------------------------------------------------ the voice context */

/**
 * What the voice context is built from. A field left undefined means its read failed, and that section is
 * simply left out (null means the read worked and found nothing).
 */
export interface VoiceContextData {
  now: Date;
  profile: UserProfile;
  /** The targets the controller passed (useDayTargets for the day Today is showing). */
  targets: DayTargets;
  unit: 'kg' | 'lb';
  /** The day Today is showing (YYYY-MM-DD). */
  viewedDay: string;
  pathname?: string;
  todayLog?: DayLog;
  /** Only when the viewed day is not today. */
  viewedLog?: DayLog;
  /** null = never weighed. */
  latestWeight?: WeightEntry | null;
  savedMeals?: SavedMeal[];
  recipes?: Recipe[];
  supplements?: Supplement[];
  /** Plan entries for today and the next 6 days (logged ones marked). */
  plan?: PlanEntry[];
  shopping?: ShoppingItem[];
  /** Yesterday's log (listed when Today is not already showing yesterday). */
  yesterdayLog?: DayLog;
  /** null = no weight goal set. Only weights and dates: never a calorie number from the goal plan. */
  goal?: { targetKg: number; targetDate: string; kgToGo: number; requiredKgPerWeek: number; actualKgPerWeek: number | null; onTrack: boolean | null; projectedDate: string | null; feasibility: string } | null;
  /** Exercise names in each routine, by routine id. */
  routineExercises?: Record<number, string[]>;
  /** Finished fasts, newest first. */
  fastHistory?: Fast[];
  /** The open Log sets screen's last set today and the screen's own suggestion from the last session. */
  screenSets?: { last: string | null; suggestion: string | null };
  trackers?: TrackerDef[];
  routines?: Routine[];
  exercises?: Exercise[];
  reminders?: Reminder[];
  /** null = no workout running. */
  session?: WorkoutSession | null;
  /** Exercise ids with a set today, in order, and those done lately, newest first: what a half-heard name most likely means. */
  doneToday?: number[];
  doneLately?: number[];
  /** The Log sets screen while it is open (voiceRegistry); null = not open. */
  screen?: { exerciseId: number; name: string; kind: ExerciseKind } | null;
  /** The Log sets screen while it shows a cardio machine (voiceRegistry's cardio handle); null = not open. */
  cardioScreen?: { exerciseId: number; name: string } | null;
  /** The lean bulk programs edit_routine option program can add (routines.ts LEAN_BULK_PROGRAMS). */
  programs?: { id: string; label: string }[];
  /** restAlert.activeRest(); null = no rest running. */
  rest?: { endsAt: number } | null;
  /** null = not fasting. */
  fast?: Fast | null;
  /** GLP-1 mode on/off and the medication's name. Never a dose: the formatter cannot print what it is not given. */
  glp1?: { enabled: boolean; label: string };
  /** The daily water goal in ml, as Today shows it. */
  waterGoalMl?: number;
  /** Days in a row with a meal logged (counting from yesterday until today has one), as Today shows it. */
  streak?: number;
  /** Foods from recent meals, most recent first, supplements already left out by the read. */
  recentFoods?: RecentFood[];
}

export interface VoiceContext {
  /** The CONTEXT block for the planner. */
  text: string;
  /** Every target id the text lists, for normalisePlan(). */
  ids: Set<string>;
  /** The food name of each listed recent- id, for normalisePlan()'s usual check. */
  labels: Map<string, string>;
}

const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const SAVED_CAP = 30;
const RECENT_CAP = 15;
const SHOP_CAP = 40;
const LATELY_CAP = 15;
const LATELY_DAYS = 60;
const PLAN_MEAL_ORDER = ['breakfast', 'lunch', 'dinner', 'snack', 'supplements'];

/** A name the person typed, made safe for one table cell: no line breaks (they could fake new CONTEXT lines), no '|'. */
function cell(value: unknown, max = 60): string {
  return String(value ?? '')
    .replace(/[\r\n|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

/** Free text from the conversation: one line, capped. */
function clip(value: string, max: number): string {
  return value.replace(/\s+/g, ' ').trim().slice(0, max);
}

const round = (n: number) => Math.round(Number.isFinite(n) ? n : 0);
const hhmm = (minutes: number) => `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

function weekdayOf(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  return WEEKDAY_NAMES[new Date(y, m - 1, d).getDay()] ?? '';
}

/** 'today', 'yesterday', 'tomorrow', else 'Monday 2026-11-23', so the model can name the day back. */
function dayWords(day: string, today: string): string {
  if (day === today) return 'today';
  const [y, m, d] = today.split('-').map(Number);
  const offset = (delta: number) => dayKey(new Date(y, m - 1, d + delta));
  if (day === offset(-1)) return 'yesterday';
  if (day === offset(1)) return 'tomorrow';
  return `${weekdayOf(day)} ${day}`;
}

const macros = (t: Pick<Totals, 'calories' | 'protein_g' | 'carbs_g' | 'fat_g'>) =>
  `${round(t.calories)} kcal, protein ${round(t.protein_g)} g, carbs ${round(t.carbs_g)} g, fat ${round(t.fat_g)} g`;

/** Sugar and sodium eaten. Today shows them without targets on purpose, so no target or "left" is ever printed. */
const sugarSodium = (t: Pick<Totals, 'sugar_g' | 'sodium_mg'>) => `sugar ${round(t.sugar_g)} g, sodium ${round(t.sodium_mg)} milligrams`;

const litres = (ml: number) => `${(Math.max(0, ml) / 1000).toFixed(2)} L`;

/** What is left of the targets; an amount already past its target says so rather than going negative. */
function leftOf(targets: DayTargets, eaten: Totals): string {
  const part = (target: number, have: number, unit: string, label: string) => {
    const left = round(target) - round(have);
    const amount = left >= 0 ? `${left} ${unit}` : `over by ${-left} ${unit}`;
    return label ? `${label} ${amount}` : amount;
  };
  return [
    part(targets.calories, eaten.calories, 'kcal', ''),
    part(targets.protein, eaten.protein_g, 'g', 'protein'),
    part(targets.carbs, eaten.carbs_g, 'g', 'carbs'),
    part(targets.fat, eaten.fat_g, 'g', 'fat'),
  ].join(', ');
}

/** The open screen in words: its SCREENS label when it has one, else the route itself. */
function screenName(pathname: string): string {
  const path = pathname.split('?')[0] || '/';
  const id = SCREEN_IDS.find((s) => SCREENS[s].href.split('?')[0] === path);
  return id ? `${SCREENS[id].label} (${path})` : cell(path, 80);
}

/** A custom tracker's unit is the person's own text, so it goes through cell() like every other name. */
function trackerUnit(def: TrackerDef): string {
  if (def.kind === 'text') return 'text note';
  if (def.kind === 'pair') return `${cell(def.unit, 30)}, two numbers`;
  if (def.kind === 'scale') return `scale ${def.min ?? 1}-${def.max ?? 5}`;
  return cell(def.unit, 30) || 'number';
}

const KIND_HEADINGS: Record<ExerciseKind, string> = {
  weight: 'Weight exercises (load and reps)',
  bodyweight: 'Bodyweight exercises (body weight plus anything added)',
  assisted: 'Assisted exercises (body weight minus the assist)',
  timed: 'Timed holds (seconds)',
};

// Cardio machines log sessions (minutes, distance, calories) on their own panel, never sets (log-exercise.tsx isCardio).
const CARDIO_HEADING = 'Cardio machines (sessions: minutes, distance and calories, never sets)';

/** Which exercise line a row goes on; an unknown kind is measured like a weight exercise (db.ts's default). */
function exerciseGroup(e: Exercise): string {
  if (e.muscleGroup === 'cardio') return CARDIO_HEADING;
  return KIND_HEADINGS[e.kind] ?? KIND_HEADINGS.weight;
}

/**
 * The CONTEXT block, from data already read (pure, so it is unit-tested). Lists carry the ids the planner may
 * return; nothing here is a dose: GLP-1 arrives as on/off plus a name, and no tracker values are listed, so past
 * insulin amounts never reach the model.
 */
export function formatVoiceContext(data: VoiceContextData): VoiceContext {
  const ids = new Set<string>();
  const labels = new Map<string, string>();
  const lines: string[] = [];
  const today = dayKey(data.now);
  const viewed = data.viewedDay || today;
  const viewedWords = dayWords(viewed, today);
  const nowMs = data.now.getTime();

  // A table: heading, then one "id | …" row each, or "none" so the model knows the list is empty, not missing.
  const table = (heading: string, rows: { id: string; cells: (string | number)[] }[], empty: string) => {
    if (!rows.length) {
      lines.push(`${heading}: ${empty}.`);
      return;
    }
    lines.push(`${heading}:`);
    for (const r of rows) {
      ids.add(r.id);
      lines.push([r.id, ...r.cells].join(' | '));
    }
  };

  // Person: the teen rules hinge on the age, so an unknown age counts as under 18.
  const p = data.profile;
  const age = Number.isFinite(p.age) && p.age > 0 ? Math.round(p.age) : null;
  const under18 = age === null || age < 18;
  const goal = GOAL_LABELS[p.goal] ?? p.goal;
  const who = age !== null ? `${age}-year-old ${p.sex}` : `${p.sex}, age not set`;
  lines.push(`Person: ${who}, goal: ${goal}. Under 18: ${under18 ? 'yes' : 'no'}.`);

  lines.push(`Now: ${WEEKDAY_NAMES[data.now.getDay()]} ${today}, ${hhmm(data.now.getHours() * 60 + data.now.getMinutes())} local time.`);
  lines.push(`The Today screen is showing ${viewedWords}.${data.pathname ? ` Open screen: ${screenName(data.pathname)}.` : ''}`);

  // Targets belong to the day on screen (the controller passes that day's), so "left" is worked out for it too.
  const t = data.targets;
  if (t) {
    const notes = t.notes?.length ? ` (${t.notes.map((n) => cell(n, 80)).join('; ')})` : '';
    lines.push(`Targets ${viewedWords}: ${round(t.calories)} kcal, protein ${round(t.protein)} g, carbs ${round(t.carbs)} g, fat ${round(t.fat)} g${notes}.`);
  }
  const viewedLog = viewed === today ? data.todayLog : data.viewedLog;
  if (viewedLog) {
    lines.push(`Eaten ${viewedWords}: ${macros(viewedLog.totals)}.${t ? ` Left: ${leftOf(t, viewedLog.totals)}.` : ''}`);
    lines.push(`Sugar and sodium ${viewedWords} (no targets): ${sugarSodium(viewedLog.totals)}.`);
  }
  if (viewed !== today && data.todayLog) {
    lines.push(`Eaten today so far: ${macros(data.todayLog.totals)}.`);
    lines.push(`Sugar and sodium today (no targets): ${sugarSodium(data.todayLog.totals)}.`);
  }
  // The water goal as Today shows it; what is left never goes below zero.
  const waterGoal = data.waterGoalMl !== undefined && Number.isFinite(data.waterGoalMl) && data.waterGoalMl > 0 ? data.waterGoalMl : null;
  if (data.todayLog) {
    const left = waterGoal !== null ? waterGoal - data.todayLog.waterMl : 0;
    const goal = waterGoal !== null ? ` Water goal: ${litres(waterGoal)} a day, ${left > 0 ? `${litres(left)} left` : 'reached'}.` : '';
    lines.push(`Water today: ${litres(data.todayLog.waterMl)}.${goal}`);
  } else if (waterGoal !== null) lines.push(`Water goal: ${litres(waterGoal)} a day.`);
  if (data.streak !== undefined) {
    const n = Math.max(0, Math.round(data.streak));
    lines.push(n > 0 ? `Food logging streak: ${n} day${n === 1 ? '' : 's'} in a row.` : 'Food logging streak: none (no meal logged today or yesterday).');
  }

  let weight = `Weight unit: ${data.unit}.`;
  if (data.latestWeight) weight += ` Latest weight: ${formatWeight(data.latestWeight.weightKg, data.unit)} on ${data.latestWeight.day}.`;
  else if (data.latestWeight === null) weight += ' Latest weight: none logged.';
  lines.push(weight);
  // The weight goal in weights and dates only: the goal plan's calorie numbers never reach the model (targets are
  // never changed or suggested by voice).
  if (data.goal === null) lines.push('Weight goal: none set.');
  else if (data.goal) {
    const g = data.goal;
    const w = (kg: number) => formatWeight(Math.abs(kg), data.unit);
    const toGo = Math.abs(g.kgToGo) < 0.05 ? 'reached' : `${w(g.kgToGo)} to ${g.kgToGo < 0 ? 'lose' : 'gain'}`;
    const need = g.requiredKgPerWeek ? `, needs ${w(g.requiredKgPerWeek)} a week` : '';
    const pace = g.actualKgPerWeek !== null ? ` Their pace lately: ${g.actualKgPerWeek < 0 ? 'losing' : 'gaining'} ${w(g.actualKgPerWeek)} a week` : ' Their pace lately: not enough weigh-ins yet';
    const track = g.onTrack === null ? '' : g.onTrack ? ', on track' : ', behind';
    const eta = g.projectedDate ? `, at this pace about ${g.projectedDate}` : '';
    lines.push(`Weight goal: ${w(g.targetKg)} by ${g.targetDate} (${toGo}${need}).${pace}${track}${eta}.`);
  }

  // The foods inside each meal, with whole grams, so a change to one of them can name it; supplement entries (also one
  // moved into a food slot) never list their items.
  const foods = (e: MealEntry) => {
    if (isSupplementEntry(e) || !e.items.length) return '-';
    const shown = e.items.slice(0, 8).map((i) => `${cell(i.name, 40).replace(/;/g, ',')} ${round(i.estimated_grams)} g`);
    return shown.join('; ') + (e.items.length > 8 ? `; +${e.items.length - 8} more` : '');
  };
  const mealRows = (log: DayLog) =>
    log.entries.map((e) => ({ id: `meal-${e.id}`, cells: [cell(e.title), e.category, round(e.totals.calories), foods(e)] }));
  if (data.todayLog) table('Meals today (id | title | meal | kcal | foods with grams)', mealRows(data.todayLog), 'none yet');
  if (viewed !== today && data.viewedLog) table(`Meals ${viewedWords} (id | title | meal | kcal | foods with grams)`, mealRows(data.viewedLog), 'none');
  if (viewed !== addDays(today, -1) && data.yesterdayLog) table('Meals yesterday (id | title | meal | kcal | foods with grams)', mealRows(data.yesterdayLog), 'none');

  if (data.plan) {
    const lastDay = addDays(today, 6);
    const rows = data.plan
      .filter((e) => e.day >= today && e.day <= lastDay)
      .sort((x, y) => (x.day !== y.day ? (x.day < y.day ? -1 : 1) : PLAN_MEAL_ORDER.indexOf(x.category) - PLAN_MEAL_ORDER.indexOf(y.category) || x.id - y.id))
      .map((e) => ({ id: `plan-${e.id}`, cells: [dayWords(e.day, today), e.category, cell(e.title), e.loggedId === null ? 'not logged' : 'logged'] }));
    table('Meal plan, today and the next 6 days (id | day | meal | title | logged)', rows, 'nothing planned');
  }
  if (data.shopping) {
    const rows = data.shopping.slice(0, SHOP_CAP).map((i) => ({ id: `shop-${i.id}`, cells: [cell(i.name, 40), cell(i.amount, 20) || '-', i.checked ? 'ticked' : 'not ticked'] }));
    table('Shopping list (id | item | amount | ticked)', rows, 'empty');
    if (data.shopping.length > SHOP_CAP) lines.push(`(${data.shopping.length - SHOP_CAP} more items are on the list but not shown.)`);
  }

  // Newest first, capped: the ones they are likely to say are the ones they saved lately.
  const newest = <T extends { createdAt: number }>(list: T[]) => [...list].sort((a, b) => b.createdAt - a.createdAt).slice(0, SAVED_CAP);
  if (data.savedMeals) table('Saved meals (id | name), newest first', newest(data.savedMeals).map((m) => ({ id: `saved-${m.id}`, cells: [cell(m.name)] })), 'none');
  if (data.recipes) table('Recipes (id | name), newest first', newest(data.recipes).map((r) => ({ id: `recipe-${r.id}`, cells: [cell(r.name)] })), 'none');
  if (data.recentFoods) {
    const rows = data.recentFoods
      .filter((r) => !r.item.supplement)
      .slice(0, RECENT_CAP)
      .map((r) => ({
        id: recentFoodId(r.item.name, r.item.estimated_grams),
        cells: [cell(r.item.name, 40), round(r.item.estimated_grams), round(r.item.calories)],
      }));
    for (const r of rows) labels.set(r.id, String(r.cells[0]));
    table('Recent foods (id | name | grams | kcal), newest first', rows, 'none');
  }
  if (data.supplements) table('Saved supplements (id | name)', data.supplements.map((s) => ({ id: `supp-${s.id}`, cells: [cell(s.name)] })), 'none');

  if (data.trackers) table('Trackers (id | label | unit)', data.trackers.map((d) => ({ id: `tracker-${d.id}`, cells: [cell(d.label), trackerUnit(d)] })), 'none');

  // Exercises by id as "Leg Press (ex-12)"; one that was deleted since is left out.
  const named = (list: number[] | undefined) =>
    (list ?? [])
      .map((id) => data.exercises?.find((e) => e.id === id))
      .filter((e): e is Exercise => !!e)
      .map((e) => `${cell(e.name)} (ex-${e.id})`)
      .join('; ');
  if (data.session === null) lines.push('Workout: none running.');
  else if (data.session) {
    const minutes = Math.max(0, Math.round((nowMs - data.session.startTs) / 60_000));
    const planned = named(data.session.planned?.map((p) => p.exerciseId));
    lines.push(`Workout running: ${cell(data.session.name || 'Workout')}, ${minutes} min so far.${planned ? ` Planned: ${planned}.` : ''}`);
  }
  const doneToday = named(data.doneToday);
  if (doneToday) lines.push(`Exercises done today, in order: ${doneToday}.`);
  const doneLately = named(data.doneLately?.filter((id) => !data.doneToday?.includes(id)).slice(0, LATELY_CAP));
  if (doneLately) lines.push(`Exercises done lately, newest first: ${doneLately}.`);
  if (data.screen) {
    const id = `ex-${data.screen.exerciseId}`;
    ids.add(id);
    let line = `Log sets screen: open on ${cell(data.screen.name)} (${id}, ${data.screen.kind}).`;
    if (data.screenSets?.last) line += ` Last set today: ${data.screenSets.last}.`;
    if (data.screenSets?.suggestion) line += ` The screen's suggested next set: ${data.screenSets.suggestion}.`;
    lines.push(line);
  } else if (data.cardioScreen) {
    // One panel shows per screen, so the two handles never both hold; if they ever did, the strength screen wins, as
    // in the executors.
    const id = `ex-${data.cardioScreen.exerciseId}`;
    ids.add(id);
    lines.push(
      `Log sets screen: open on ${cell(data.cardioScreen.name)} (${id}, cardio machine): a session they say goes to log_cardio with no name; delete_set with no name deletes its newest session.`,
    );
  }
  if (data.rest && data.rest.endsAt > nowMs) {
    const s = Math.ceil((data.rest.endsAt - nowMs) / 1000);
    lines.push(`Rest timer: ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} left.`);
  }

  if (data.routines) {
    const days = (r: Routine) => (r.days.length ? r.days.map((d) => WEEKDAYS[d - 1] ?? '').filter(Boolean).join(', ') : 'any day');
    if (data.routineExercises) {
      const inside = (r: Routine) => {
        const names = data.routineExercises?.[r.id] ?? [];
        if (!names.length) return 'no exercises';
        return names.slice(0, 12).map((n) => cell(n, 40).replace(/;/g, ',')).join('; ') + (names.length > 12 ? `; +${names.length - 12} more` : '');
      };
      table('Routines (id | name | days | exercises)', data.routines.map((r) => ({ id: `routine-${r.id}`, cells: [cell(r.name), days(r), inside(r)] })), 'none');
    } else table('Routines (id | name | days)', data.routines.map((r) => ({ id: `routine-${r.id}`, cells: [cell(r.name), days(r)] })), 'none');
  }
  // The ready-made lean bulk programs, on one line like the exercises (each entry still "id | label").
  if (data.programs?.length) {
    for (const p of data.programs) ids.add(p.id);
    lines.push(`Lean bulk programs (edit_routine option program): ${data.programs.map((p) => `${p.id} | ${cell(p.label).replace(/;/g, ',')}`).join('; ')}.`);
  }

  // Every exercise, grouped by how its sets are measured (one heading per kind instead of a kind on every row:
  // a hundred-odd exercises add up), each entry still "id | name".
  if (data.exercises) {
    if (!data.exercises.length) lines.push('Exercises: none.');
    for (const heading of [...Object.values(KIND_HEADINGS), CARDIO_HEADING]) {
      const group = data.exercises.filter((e) => exerciseGroup(e) === heading);
      if (!group.length) continue;
      for (const e of group) ids.add(`ex-${e.id}`);
      lines.push(`${heading}: ${group.map((e) => `ex-${e.id} | ${cell(e.name)}`).join('; ')}.`);
    }
  }

  if (data.reminders) {
    const when = (r: Reminder) => `${hhmm(r.minutes)}${r.days.length && r.days.length < 7 ? ` ${r.days.map((d) => WEEKDAYS[d - 1] ?? '').filter(Boolean).join(', ')}` : ''}`;
    table('Reminders (id | label | time | on/off)', data.reminders.map((r) => ({ id: `reminder-${r.id}`, cells: [cell(r.label), when(r), r.enabled ? 'on' : 'off'] })), 'none');
  }

  if (data.fast === null) lines.push('Fasting: no fast running.');
  else if (data.fast) lines.push(`Fasting: ${fastHours(data.fast, nowMs).toFixed(1)} h into a ${data.fast.targetHours} h fast.`);
  if (data.fastHistory) {
    const finished = data.fastHistory.filter((f) => f.endTs != null);
    const lastFast = finished[0];
    if (lastFast) {
      const end = new Date(lastFast.endTs as number);
      const hours = fastHours(lastFast);
      lines.push(
        `Last finished fast: ${hours.toFixed(1)} h of a ${lastFast.targetHours} h goal (${hours >= lastFast.targetHours ? 'goal reached' : 'ended early'}), ended ${dayWords(dayKey(end), today)} at ${hhmm(end.getHours() * 60 + end.getMinutes())}.`,
      );
    } else lines.push('Finished fasts: none yet.');
    lines.push(`Fasting streak (days in a row with a fast that reached its goal): ${fastingStreak(data.fastHistory, today)}.`);
  }

  if (data.glp1) lines.push(`GLP-1 mode: ${data.glp1.enabled ? `on (${cell(data.glp1.label, 80)})` : 'off'}.`);

  return { text: lines.join('\n'), ids, labels };
}

/** Runs one read; a failure (a missing table, a locked database) just leaves its section out. */
async function attempt<T>(read: () => Promise<T>): Promise<T | undefined> {
  try {
    return await read();
  } catch {
    return undefined;
  }
}

function attemptSync<T>(read: () => T): T | undefined {
  try {
    return read();
  } catch {
    return undefined;
  }
}

/** Reads everything the planner may need, in parallel and each part best-effort, then formats it. */
export async function buildVoiceContext(input: PlanInput): Promise<VoiceContext> {
  const now = new Date();
  const today = dayKey(now);
  const viewedDay = input.viewedDay || today;
  const yesterday = addDays(today, -1);
  const [todayLog, viewedLog, weights, savedMeals, recipes, supplements, plan, trackers, routines, exercises, reminderPrefs, session, fast, glp1, waterGoalMl, streak, recentFoods, shopping, yesterdayLog, goalRow, fastHistory, workToday, doneLately] =
    await Promise.all([
      attempt(() => getDayLog(today)),
      viewedDay !== today ? attempt(() => getDayLog(viewedDay)) : Promise.resolve(undefined),
      attempt(() => getWeights(1)),
      attempt(getSavedMeals),
      attempt(getRecipes),
      attempt(getSupplements),
      attempt(() => getPlan(today, addDays(today, 6))),
      attempt(allTrackers),
      attempt(getRoutines),
      attempt(getExercises),
      attempt(getReminderPrefs),
      attempt(getActiveSession),
      attempt(getActiveFast),
      // Only on/off and the name leave this read: the saved dose stays behind, so the model can never copy it.
      attempt(async () => {
        const s = await getGlp1Settings();
        return { enabled: s.enabled, label: medById(s.medication).label };
      }),
      // Today's own reads: the saved water goal (else the default for their age and sex) and the logging streak.
      attempt(() => getWaterGoalMl(defaultWaterGoalMl(input.profile.sex, input.profile.age))),
      attempt(getStreak),
      attempt(() => getRecentFoods(40, { skipSupplements: true })),
      attempt(getShoppingList),
      viewedDay !== yesterday ? attempt(() => getDayLog(yesterday)) : Promise.resolve(undefined),
      attempt(getWeightGoal),
      attempt(() => getFastHistory(60)),
      attempt(() => getWorkoutForDay(today)),
      attempt(() => getRecentExerciseIds(addDays(today, -LATELY_DAYS))),
    ]);
  const screen = attemptSync(() => {
    const h = getExerciseScreen();
    return h ? { exerciseId: h.exerciseId, name: h.name, kind: h.kind } : null;
  });
  const cardioScreen = attemptSync(() => {
    const h = getCardioScreen();
    return h ? { exerciseId: h.exerciseId, name: h.name } : null;
  });
  const programs = attemptSync(() => LEAN_BULK_PROGRAMS.map((p) => ({ id: p.id, label: p.label })));
  const rest = attemptSync(() => activeRest());
  // The weight goal as weights and dates (buildGoalPlan's calorie fields are dropped here).
  let goal: VoiceContextData['goal'];
  if (goalRow === null) goal = null;
  else if (goalRow) {
    const plan = attemptSync(() => {
      const current = weights?.length ? weights[weights.length - 1].weightKg : goalRow.startWeightKg;
      return buildGoalPlan(input.profile, goalRow, current, weights ?? []);
    });
    if (plan) {
      goal = {
        targetKg: goalRow.targetWeightKg,
        targetDate: goalRow.targetDate,
        kgToGo: plan.kgToGo,
        requiredKgPerWeek: plan.requiredKgPerWeek,
        actualKgPerWeek: plan.actualKgPerWeek,
        onTrack: plan.onTrack,
        // At their measured pace (the plan's own projectedDate uses its capped, planned pace).
        projectedDate:
          plan.actualKgPerWeek && Math.sign(plan.actualKgPerWeek) === Math.sign(plan.kgToGo) && Math.abs(plan.kgToGo) >= 0.3
            ? (() => {
                const days = Math.round((plan.kgToGo / plan.actualKgPerWeek) * 7);
                return days > 0 && days < 3 * 365 ? addDays(today, days) : null;
              })()
            : null,
        feasibility: plan.feasibility,
      };
    }
  }
  // From the exercise list already read (getRoutineExercises would read it again for every routine).
  const routineExercises =
    routines && exercises
      ? attemptSync(() => {
          const byId = new Map(exercises.map((e) => [e.id, e.name]));
          const out: Record<number, string[]> = {};
          for (const r of routines) out[r.id] = r.exerciseIds.map((id) => byId.get(id)).filter((n): n is string => !!n);
          return out;
        })
      : undefined;
  // The open Log sets screen's last set today and the screen's own double-progression suggestion.
  const screenSets = screen
    ? await attempt(async () => {
        const handle = getExerciseScreen();
        if (!handle) return { last: null, suggestion: null };
        const group = (await getWorkoutForDay(handle.day)).find((g) => g.exercise.id === handle.exerciseId);
        const lastSet = group?.sets.length ? group.sets[group.sets.length - 1] : null;
        const prev = await getLastSessionFor(handle.exerciseId, handle.day);
        const sug = prev ? suggestNext(prev.sets, input.unit, handle.kind) : null;
        return { last: lastSet ? setLabel(lastSet, handle.kind, input.unit) : null, suggestion: sug ? suggestionWords(sug, handle.kind, input.unit) : null };
      })
    : undefined;
  return formatVoiceContext({
    now,
    profile: input.profile,
    targets: input.targets,
    unit: input.unit,
    viewedDay,
    pathname: input.pathname,
    todayLog,
    viewedLog,
    latestWeight: weights === undefined ? undefined : (weights[weights.length - 1] ?? null),
    savedMeals,
    recipes,
    supplements,
    plan,
    trackers,
    routines,
    exercises,
    reminders: reminderPrefs?.list,
    session,
    screen,
    cardioScreen,
    programs,
    rest,
    fast,
    glp1,
    waterGoalMl,
    streak,
    recentFoods,
    shopping,
    yesterdayLog,
    goal,
    routineExercises,
    fastHistory,
    screenSets,
    doneToday: workToday?.map((g) => g.exercise.id),
    doneLately,
  });
}

/** The Log sets screen's suggestion in words: the load (or what is added / the assist) and the reps, or the hold. */
function suggestionWords(s: { weight: number; reps: number; seconds?: number }, kind: ExerciseKind, unit: 'kg' | 'lb'): string {
  const w = Math.round(s.weight * 10) / 10;
  if (kind === 'timed') return `${s.seconds ?? 0} s hold${w > 0 ? ` with ${w} ${unit} added` : ''}`;
  if (kind === 'bodyweight') return `bodyweight${w > 0 ? ` + ${w} ${unit}` : ''} × ${s.reps}`;
  if (kind === 'assisted') return `${w} ${unit} assist × ${s.reps}`;
  return `${w} ${unit} × ${s.reps}`;
}

/* ------------------------------------------------------------------ one turn */

/** What they said as the model sees it (and as normalisePlan checks doses against): one line, capped. */
export function plannerUtterance(text: string): string {
  return clip(text, MAX_UTTERANCE);
}

const sameWords = (a: string, b: string) => a.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() === b.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * The per-turn parts: CONTEXT, what is waiting, the recent turns, then what they said ALONE as the last part
 * (the e2e fakes route on it). No part is ever empty: Claude rejects empty text blocks. The recogniser's other
 * readings, when there are any worth sending, go just before it.
 */
export function plannerParts(input: Pick<PlanInput, 'utterance' | 'history' | 'pending' | 'alsoHeard'>, contextText: string): AiPart[] {
  const said = plannerUtterance(input.utterance) || '(nothing heard)';

  const waiting = input.pending
    ? `WAITING FOR AN ANSWER: ${input.pending.kind === 'food' ? 'a food card' : 'a question'}. ${clip(input.pending.text, 400)}`
    : 'WAITING FOR AN ANSWER: nothing.';

  // The controller may already have added this utterance to the history; it is sent once, last.
  let history = input.history ?? [];
  const last = history[history.length - 1];
  if (last && last.role === 'user' && sameWords(last.text, said)) history = history.slice(0, -1);
  const recent = history
    .slice(-MAX_HISTORY_TURNS)
    .map((turn) => `${turn.role === 'user' ? 'Person' : 'MacroSnap'}: ${clip(turn.text, MAX_TURN_CHARS)}`)
    .filter((line) => !line.endsWith(': '));

  const others = otherReadings(said, input.alsoHeard ?? []).map((x) => clip(x, MAX_TURN_CHARS));

  return [
    { type: 'text', text: `CONTEXT (what the app knows right now; use these ids for target_id):\n${contextText || 'Nothing could be read.'}` },
    { type: 'text', text: waiting },
    { type: 'text', text: recent.length ? `RECENT CONVERSATION (oldest first):\n${recent.join('\n')}` : 'RECENT CONVERSATION: none yet.' },
    ...(others.length
      ? [{ type: 'text' as const, text: `OTHER READINGS (the recogniser's other guesses at the words that follow; often wrong too, so use them only to work out a misheard word):\n${others.map((x) => `- ${x}`).join('\n')}` }]
      : []),
    { type: 'text', text: said },
  ];
}

/**
 * One request: read the context, make ONE structured call (low effort, one quick attempt), and pass the answer
 * through normalisePlan(). The controller owns the timeout and aborts `signal`; a cancelled call rejects with an
 * AbortError (spokenError says "That took too long.").
 */
export async function planTurn(input: PlanInput, signal?: AbortSignal): Promise<PlanResult> {
  const context = await buildVoiceContext(input);
  // The reads take a moment; a turn cancelled meanwhile must not spend an AI request.
  if (signal?.aborted) throw abortError();
  const raw = await structured({
    system: PLANNER_SYSTEM,
    parts: plannerParts(input, context.text),
    schema: PLANNER_SCHEMA,
    toolName: PLANNER_TOOL,
    toolDescription: PLANNER_TOOL_DESCRIPTION,
    maxTokens: PLANNER_MAX_TOKENS,
    effort: 'low',
    quick: true,
    signal,
  });
  return normalisePlan(raw, {
    ids: context.ids,
    labels: context.labels,
    utterance: plannerUtterance(input.utterance),
    pendingKind: input.pending?.kind ?? null,
  });
}

/* ------------------------------------------------------------------ errors */

/**
 * Every sentence spokenError can return. None contains a word the local yes/no/stop matcher acts on ("right",
 * "wrong", "okay"…), so the app's own echo can never answer a card (checked by the unit test).
 */
export const SPOKEN_ERRORS = {
  noKey: "You haven't added an AI key yet.",
  offline: "I can't reach the internet. Check your connection.",
  badKey: 'Your AI key was rejected. Check it in AI key setup.',
  limit: 'The AI has hit its request limit. Wait a minute, then try again.',
  busy: 'The AI is busy at the moment. Try again in a minute.',
  badAnswer: "I didn't get a usable answer. Please try saying that again.",
  failed: "The AI request didn't go through. Try again in a moment.",
  timeout: 'That took too long.',
  other: "That didn't work. Please try again.",
} as const;

/**
 * A short spoken line for an AI or network error, mapped by type and HTTP status (never by message text).
 * fatal = a key or quota problem another try cannot fix (hands-free switches off); openKeys = offer the key setup.
 */
export function spokenError(e: unknown): { say: string; openKeys: boolean; fatal: boolean } {
  if (isAbortError(e)) return { say: SPOKEN_ERRORS.timeout, openKeys: false, fatal: false };
  if (e instanceof MissingApiKeyError) return { say: SPOKEN_ERRORS.noKey, openKeys: true, fatal: true };
  if (e instanceof VisionApiError) {
    if (e.status === 0) return { say: SPOKEN_ERRORS.offline, openKeys: false, fatal: false };
    if (e.status === 401 || e.status === 403) return { say: SPOKEN_ERRORS.badKey, openKeys: true, fatal: true };
    if (e.status === 429) return { say: SPOKEN_ERRORS.limit, openKeys: false, fatal: true };
    if (e.status >= 500) return { say: SPOKEN_ERRORS.busy, openKeys: false, fatal: false };
    if (e.status === 200) return { say: SPOKEN_ERRORS.badAnswer, openKeys: false, fatal: false };
    return { say: SPOKEN_ERRORS.failed, openKeys: false, fatal: false };
  }
  return { say: SPOKEN_ERRORS.other, openKeys: false, fatal: false };
}

export const plannerModule = { planTurn, spokenError } satisfies PlannerModule;
