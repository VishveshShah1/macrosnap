import { Platform } from 'react-native';
import {
  APP_ROUTES,
  CONTROLLER_ACTION_TYPES,
  EXPORT_DAYS,
  GYM_ACTION_TYPES,
  SCREENS,
  exportHref,
  screenHref,
  type ActionEnv,
  type ActionOutcome,
  type ActionsModule,
  type ActionType,
  type ActionUnit,
  type DoneChip,
  type Pending,
  type PendingConfirm,
  type PendingFood,
  type PendingSummary,
  type PlannedAction,
  type ScreenId,
} from './assistantTypes';
import {
  GLUCOSE_RE,
  INSULIN_RE,
  MEDICATION_RE,
  NOTE_WORDS,
  PLAN_NOTES,
  asksForReply,
  bestMatch,
  coversWords,
  dayTail,
  dayWord,
  hasLocalIntentPhrase,
  isSupplementEntry,
  listWords,
  nameScore,
  normalizeSpeech,
  onDay,
  parseClock,
  parseWeekdays,
  recentFoodId,
  recentFoodKey,
  resolveDay,
  sayClock,
  speakableName,
  splitItems,
  stripUsualWords,
  toGrams,
  toHours,
  toKg,
  toMl,
  toMmol,
} from './assistantLogic';
import { plannerModule } from './assistant';
import { executeGymAction, exerciseHeard, prepareGym } from './gymActions';
import { describeMeal, fixAnalysis, suggestMeals, type DescribedMeal } from './aiFeatures';
import { fillEmptyDays } from './weekPlanFill';
import { askCoach, buildContext, clearCoachHistory, getCoachHistory, restoreCoachHistory, suggestionOptions, type CoachMessage } from './coach';
import {
  addMeal,
  addWater,
  deleteMeal,
  deleteSavedMeal,
  getExercises,
  getLatestMeal,
  getMealById,
  getMealsForDay,
  getMealsInRange,
  getRecipes,
  getSavedMeals,
  getWater,
  getWeightRow,
  getWeights,
  recordWeight,
  restoreMeal,
  restoreMealFields,
  restoreWeightRow,
  saveMeal,
  scaleRecipe,
  updateMeal,
  weekdayOf,
} from './db';
import { addDays, dayKey, guessCategory } from './day';
import {
  FAST_PROTOCOLS,
  deleteFast,
  endFast,
  fastHours,
  getActiveFast,
  getDefaultProtocol,
  getFast,
  getFastHistory,
  reachedGoal,
  reopenFast,
  restoreFast,
  setUsualFastProtocol,
  startFast,
  type Fast,
  type FastProtocol,
} from './fasting';
import { oilRequest, recipeNamed } from './indianFood';
import { ALL_LIBRARY_ITEMS, libraryItemToFoods, type LibraryItem } from './foodLibrary';
import { MGDL_PER_MMOL, formatGlucose, getGlucoseSettings, statusOf, tagLabel, type GlucoseSettings } from './glucose';
import {
  GLP1_MEDS,
  SEVERITY,
  SIDE_EFFECTS,
  deleteDose,
  getDose,
  getDoses,
  getGlp1Settings,
  getSideEffectsForDay,
  logDose,
  medById,
  restoreDose,
  setSideEffect,
  siteLabel,
  type Dose,
} from './glp1';
import { dietQualityWarnings, type Warning } from './guards';
import { kv } from './kv';
import { copyMealsWithIds, getAutolog, getRecentFoods, logFoods, setAutologRules, timestampForDay, type AutologRule } from './logging';
import { loadNutrientDb } from './nutrientDb';
import { scaleItem, sumItems } from './nutrition';
import { setPendingScan } from './pending';
import {
  addPlanEntry,
  addShoppingItem,
  deletePlanEntry,
  deleteShoppingItem,
  getPlan,
  getPlanRow,
  getShoppingList,
  getShoppingRows,
  logPlanEntry,
  restorePlanRow,
  restoreShoppingRows,
  shoppingFromPlanIds,
  toggleShoppingItem,
  unlogPlanEntry,
  type PlanEntry,
  type ShoppingItem,
} from './planner';
import { availability as hcAvailability, getHcPrefs, sync as hcSync } from './healthConnect';
import { ensurePermission, notificationsAllowed, remindersSupported, rescheduleAll, sendTest } from './reminders';
import { getReminderPrefs, saveReminderPrefs, type Reminder, type ReminderPrefs } from './remindersCore';
import { APPEARANCE_KEY, getHeightUnit } from './settings';
import {
  SUPPLEMENT_NUTRIENTS,
  deleteSupplement,
  getSupplementRow,
  getSupplements,
  logSupplement,
  restoreSupplementRow,
  saveSupplement,
  setSupplementDaily,
  supplementItem,
  supplementWarnings,
  toAppAmount,
  type LabelUnit,
  type Supplement,
  type SupplementWarning,
} from './supplements';
import { getWaterCupMl, setWaterCupMl } from './targets';
import { setAppearance, type Appearance } from './theme';
import {
  addCustomTracker,
  addTrackerEntry,
  allTrackers,
  deleteCustomTracker,
  deleteTrackerEntry,
  formatEntry,
  getEntriesForDay,
  getOwnTrackerEntries,
  getTrackerEntry,
  hasImportedEntry,
  restoreTrackerEntry,
  trackerHasEntries,
  type TrackerDef,
  type TrackerEntry,
} from './trackers';
import { CATEGORY_LABEL, MEAL_CATEGORIES, type FoodItem, type MealCategory, type MealEntry, type Recipe, type SavedMeal } from './types';
import { CM_PER_INCH, KG_PER_LB, formatWeight, type WeightUnit } from './units';

/**
 * Talk to MacroSnap: carries out each PlannedAction with the app's own functions, exactly as the screens call them.
 * The planner only decides what to do; everything here re-checks what it was given (days, ranges, units, ids) and
 * asks a short question rather than guessing.
 *
 * - Exact numbers (water, weight, trackers, saved meals, recipes) are written at once and read back in the person's
 *   unit. Every write returns a chip whose Undo removes only the rows it created, or puts back the exact value it
 *   replaced, and only while that value is still the one this wrote.
 * - AI estimates (describeMeal/fixAnalysis, already guarded and USDA-matched) and menu items become a food card that
 *   waits for a yes; the save copies the review card's addMeal() call field for field.
 * - Deleting a meal, tracker reading, GLP-1 dose or finished fast that already existed always becomes a question first
 *   (a PendingConfirm). A delete never picks a row this turn's plan just created (ActionEnv.createdThisTurn), and its
 *   Undo puts the same row back with its id.
 * - Gym actions go to gymActions.ts; the controller's own actions never arrive here.
 * - GLP-1 and insulin: only the number the person said is recorded. Nothing is computed, suggested or taken from
 *   settings, and GLP-1 settings are never written.
 *
 * Anything spoken while a card or question waits must not sound like an answer to it (hasLocalIntentPhrase), so the
 * fixed sentences below avoid words like "okay", "right", "no" or "done", and names from the person or the model are
 * passed through speakableName() before they are read out.
 */

/* ------------------------------------------------------------------ fixed sentences */

/** Every fixed sentence this module says. Exported so the unit test can prove none of them is answerable by its echo. */
export const ACTION_TEXT = {
  leftIt: 'I left it.',
  failed: "That didn't work.",
  notHere: "I couldn't do that.",
  whichDay: 'Which day was that?',
  noFuture: 'I can only log that for today or earlier.',
  tooFarAhead: 'I can only go 30 days ahead.',
  pastPlan: 'I can only plan today or later.',
  whatAte: 'What did you eat?',
  noFood: "I couldn't find any food in that. Tell me what you ate and how much.",
  fixWhat: 'What should I change?',
  fixEmpty: "I couldn't apply that, so the card is unchanged. Try saying it another way.",
  menuFix: "Menu items keep their published numbers, so I can't re-estimate this one. Open it on the full card to change the amount.",
  emptyCard: 'That card is empty.',
  fullCard: 'Opening the full card.',
  estimate: "That's an estimate.",
  warningFallback: 'One of the numbers on this card looks off.',
  whichFood: 'Which saved meal, recipe or menu item?',
  whichOne: 'Which one did you mean? Say its full name.',
  servings: 'How many servings?',
  alreadyGone: 'That meal was already deleted.',
  noSupplements: "You haven't saved any supplements yet. Add one on the Supplements screen.",
  whichSupplement: 'Which supplement did you take?',
  waterHow: 'How much water was that?',
  waterTooMuch: "That's more than 3 litres at once. How much did you drink?",
  waterOffHow: 'How much water should I take off?',
  weightHow: 'What do you weigh?',
  // The unit questions ask for the number with it: normalisePlan drops a weight or blood sugar said with no number,
  // so a bare "pounds" would only be asked again.
  weightUnit: 'How much was that, in kilos or pounds?',
  unitsWhich: 'Should weights show in kilos or pounds?',
  weightOff: "That doesn't look like a body weight. What do you weigh?",
  whichTracker: 'Which tracker is that for?',
  whichExercise: 'Which exercise should I open?',
  whichScreen: 'Which screen should I open?',
  cantOpen: "I couldn't open that screen.",
  whatToNote: 'What should I write down?',
  bpSecond: 'What was the second number?',
  bpOff: 'That reading looks off. What were the two numbers?',
  scale: 'On a scale of 1 to 5, what number?',
  unitWhich: 'What unit was that in?',
  lengthUnit: 'How much was that, in centimetres or inches?',
  sleepUnit: 'How many hours did you sleep?',
  cholesterolUnit: 'What is it in millimoles per litre?',
  glucoseHow: 'What was the reading?',
  glucoseUnit: 'What was the reading, in millimoles per litre or milligrams per decilitre?',
  // glucose.tsx's low-reading advice, word for word (fixed safety copy, never written by the model).
  glucoseLow: 'If you feel shaky or sweaty, follow your low-blood-sugar plan (Diabetes Canada: 15 g of fast sugar, recheck in 15 minutes).',
  notFasting: "You aren't fasting at the moment.",
  fastWhich: 'Which fast should I start: 13, 14, 16, 18 or 20 hours?',
  fastWhichTeen: 'Which fast should I start: 13, 14 or 16 hours?',
  whatTime: 'What time was that?',
  fastStartWhen: 'What time did the fast begin?',
  fastEndWhen: 'What time did the fast end?',
  fastNoMeal: "I can't find a meal logged today. What time did you last eat?",
  fastTooEarly: 'I can only start a fast that began in the last 36 hours.',
  // fasting.tsx's under-18 warning, word for word.
  teenFast:
    "You're still growing — long fasts make it hard to eat enough to build muscle. 12–14 h overnight is plenty; check with a doctor before going longer.",
  // A question, so the controller's gate sees it: a plain yes after it must not save a waiting card instead.
  teenFastOffer: 'Want a 14 hour fast instead?',
  // An under-18's fast that began long enough ago is already at the 16 hour limit: it is never started running.
  teenFastPast: "That fast would already have reached 16 hours, so I haven't started it.",
  glp1Off: "GLP-1 mode is off, so I can't record doses yet. You can turn it on from the GLP-1 screen.",
  doseOff: 'That dose looks off. What did you take, in milligrams?',
  whichEffect: 'Which side effect was it?',
  howBad: 'How bad is it: mild, moderate or severe?',
  // glp1.tsx's severe side-effect banner. "will not go away" became "persists": "go away" means "stop listening".
  severeEffect:
    'Severe stomach pain that persists (with or without vomiting) can be pancreatitis, and repeated vomiting or diarrhea can dehydrate you. Contact your doctor, or get urgent care if it is bad.',
  reminderLabel: 'What should the reminder say?',
  whichReminder: 'Which reminder: water, breakfast, lunch, dinner, evening, weigh-in or weekly review?',
  notificationsBlocked: 'Notifications are blocked for MacroSnap. Turn them on in Android Settings, under Apps, MacroSnap, Notifications.',
  webReminders: "It's saved, but this web app can't send reminders.",
  shoppingWhat: 'What should I add to the shopping list?',
  copyFrom: 'Which day should I copy from?',
  copyTo: 'Which day should I copy them to?',
  planWhichMeal: 'Which meal should it go in: breakfast, lunch, dinner or snacks?',
  planGone: "I couldn't find that to plan.",
  noPlan: "I can't find that planned meal.",
  planLogged: 'That planned meal is already logged.',
  appearanceWhich: 'Dark, light, or follow your phone?',
  askWhat: 'What would you like to ask?',
  coachEmpty: "I couldn't get an answer to that.",
  scan: 'Opening the camera.',
  barcode: 'Opening the barcode scanner.',
  // Deleting a tracker reading (delete_reading).
  readingGone: 'That reading was already deleted.',
  readingChanged: 'That reading changed since I asked, so I left it.',
  readingHc: 'That reading came from Health Connect, so it would come back at the next sync. Delete it in the app that recorded it.',
  hcRefill: 'Health Connect may fill that day in at its next sync.',
  whichMedication: 'Which medication was it?',
  whichSymptom: 'Which symptom was it?',
  // Deleting a GLP-1 dose (delete_dose).
  glp1OffDelete: "GLP-1 mode is off, so I can't change the dose log. You can turn it on from the GLP-1 screen.",
  noDoses: "There isn't a GLP-1 dose logged yet.",
  doseGone: 'That dose was already deleted.',
  doseChanged: 'That dose changed since I asked, so I left it.',
  // Deleting a finished fast (delete_fast).
  fastGone: 'That fast was already deleted.',
  fastChanged: 'That fast changed since I asked, so I left it.',
  fastRunning: 'That fast is still running. Only a finished fast can be deleted, so end it first.',
  noFinishedFast: "I can't find a finished fast to delete.",
  whichFastDay: 'Which day did the fast begin?',
  // Re-logging a food had before (log_saved, option usual). A statement: the answer must carry the usual word again.
  whichAgain: 'Say the food you had before, like my usual oats.',
  // Changing a logged meal (edit_meal). The grams copy asks for the unit: an amount counts only with its mass word.
  editWhich: 'Which meal should I change?',
  gramsHow: 'Say the amount with its unit, like 300 grams.',
  gramsTooMuch: "That's more than 3 kilos for one food. Say the amount with its unit, like 300 grams.",
  editSupplement: "That's a supplement entry, so I can't change it.",
  // Keeping a logged meal as a saved meal (save_meal).
  saveCardWaiting: "That food card isn't logged yet. Once it's in your log, I can keep it as a saved meal.",
  saveNothing: "I can't find a logged meal to save.",
  saveSupplement: 'That entry is a supplement. Supplements are kept on the Supplements screen.',
  saveName: 'Say it again with a name, like save my breakfast as oat breakfast.',
  // Batch 2, wave 1: the shopping list, taking a planned meal off, reminder days and alerts, side effects, glass size.
  shoppingEmpty: 'The shopping list is empty.',
  shoppingGone: "That item isn't on the shopping list any more.",
  shoppingNoneTicked: 'Every item on the shopping list is still unticked.',
  shoppingChanged: 'The shopping list changed since I asked, so I left it.',
  shoppingNothingPlanned: 'The next 7 days of the meal plan are empty or already logged.',
  planRemoveGone: 'That planned meal was already taken off.',
  planRemoveChanged: 'That planned meal changed since I asked, so I left it.',
  planRemoveNone: "I can't find that in the meal plan.",
  glassRange: 'A glass can be 100 ml to 1 litre. Say the size with its unit, like 500 ml.',
  reminderBuiltIn: "Built-in reminders can't be deleted. You can switch one off instead.",
  reminderGone: 'That reminder was already deleted.',
  reminderChanged: 'That reminder changed since I asked, so I left it.',
  alertHow: 'Say whether that alert should be on or off.',
  alertGlp1Off: 'It only goes off while GLP-1 mode is on.',
  effectNothing: "That side effect isn't logged for today, so it stays as it is.",
  effectClearOff: 'Side effects are kept in GLP-1 mode. With it off, your symptom notes stay as they are.',
  effectNotListed: "That isn't one of the GLP-1 side effects the app tracks, so your symptom notes stay as they are.",
  // Batch 2, wave 2: custom trackers, auto-logging saved meals, and the saved supplements.
  trackerFailed: "I couldn't make that tracker just now.",
  noSavedMeals: "You haven't saved any meals yet. You can save one from your log.",
  autologWhich: 'Say which saved meal, by its name.',
  autologChanged: 'Your auto-log meals changed since I asked, so I left them.',
  supplementGone: "That supplement isn't saved any more.",
  supplementChanged: 'That supplement changed since I asked, so I left it.',
  supplementScreen: 'Vitamin A and folate depend on their form, so add that one on the Supplements screen.',
  // Batch 2, wave 3: the AI planners.
  weekFull: 'Every day left this week already has meals planned. Clear a day on the meal plan to replan it.',
  nextWeekFull: 'Every day next week already has meals planned.',
  weekNothing: "The AI didn't pick anything from your saved meals, recipes or menus. Try again in a moment.",
  suggestNothing: "I couldn't put together an idea from your saved meals, recipes and menus just now.",
  // Batch 2b: the usual fast, the full nutrient panel, Health Connect.
  panelNoSetter: "I couldn't change that setting just now.",
  hcAndroidOnly: 'Health Connect is only on Android phones.',
  hcUnavailable: "Health Connect isn't available on this phone.",
  hcNotConnected: "Health Connect isn't connected yet. Connect it in Settings first, then ask me again.",
  hcSynced: 'Synced Health Connect.',
  // Batch 3 (docs/voice/BATCH3.md, writer A). The spec's supplement line said "log it", a yes phrase, so it is reworded.
  copySupplement: "That's a supplement. Log supplements by name, like log my creatine.",
  massHow: 'Say how much, like 200 grams or 2 servings.',
  massMenu: 'Menu items go by servings, like 2 servings.',
  massNoWeights: "That one doesn't have weights saved, so say servings, like 2 servings.",
  massTooMuch: "That's more than 20 servings. Say the amount again, like 200 grams.",
  massTooLittle: "That's less than a twentieth of a serving. Say the amount again, like 200 grams.",
  servingsHow: 'Say how many servings, like 2 servings.',
  mealChanged: 'That meal changed since I asked, so I left it.',
  removeWhich: 'Say which food to take out, and from which meal.',
  moveWhere: 'Say the food and where it goes, like the coffee to snacks.',
  testWeb: "Notifications can't be sent from the web app.",
  testOff: 'Notifications are off for MacroSnap. Turn them on in Reminders.',
  testSent: 'A test notification is on its way.',
  coachChatEmpty: 'The coach chat is already empty.',
  coachCleared: 'Cleared the coach chat.',
  // Never the corner's words: "right" is a yes word, and "Undone: …" reuses the chip's title.
  bubbleWhich: 'Say which corner, like top left.',
  bubbleMoved: 'Moved the AI bubble.',
  bubbleThere: 'The AI bubble is already in that corner.',
} as const;

/** The menu panel's card note (menus-panel.tsx), so a menu item reads the same on the voice card and the review card. */
const MENU_NOTE = 'Published nutrition information, rounded. Chains reformulate and portions vary by country, so treat it as a good estimate.';
/** Added for library rows flagged `estimated`; pendingQuestion() looks for it to say "That's an estimate." */
const ESTIMATED_NOTE = "This item's figures are an estimate rather than published nutrition data.";

/* ------------------------------------------------------------------ words */

let seq = 0;
const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${(seq++).toString(36)}`;

const MEAL_WORD: Record<MealCategory, string> = {
  breakfast: 'breakfast',
  lunch: 'lunch',
  dinner: 'dinner',
  snack: 'snacks',
  uncategorized: 'your log',
  supplements: 'supplements',
};
/** Reminder days run 1 = Monday … 7 = Sunday (remindersCore.ts). */
const REMINDER_DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** A number without float noise or a trailing ".0" ("7.5", "2", "0.25" with 2 decimals). */
const fmt = (n: number, maxDecimals = 1) => String(Number(n.toFixed(maxDecimals)));
const withCommas = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// dayWord, onDay, dayTail, listWords, spokenTitle and speakableName live in assistantLogic.ts (pure, shared with
// gymActions.ts without an import cycle); speakableName is re-exported for the tests and older callers.
export { speakableName } from './assistantLogic';

/** App or model text (AI notes, warnings) with any sentence that could pass for a reply left out. */
/**
 * The sentences of an AI note that neither ask nor ask for an answer ("Let me know if it was skim."): on a waiting food
 * card or in its read-back, those would take a yes meant for the card. Assumption notes stay whole ("Assumed whole
 * milk, not sure of the size."). The review screen gets the full note (openFullCard); no spoken yes applies there.
 */
function statementsOnly(text: string | null | undefined): string {
  if (!text) return '';
  const sentences = text.replace(/\s+/g, ' ').trim().match(/(?:[^.!?]|[.!?](?!\s|$))+(?:[.!?]+|$)/g) ?? [];
  return sentences
    .map((x) => x.trim())
    .filter((x) => x && !asksForReply(x))
    .join(' ');
}

export function speakSafe(text: string | null | undefined): string {
  if (!text) return '';
  // A sentence ends at . ! ? followed by a space or the end, so "9.5" or "2.5 mg" stay whole.
  const sentences = text.replace(/\s+/g, ' ').trim().match(/(?:[^.!?]|[.!?](?!\s|$))+(?:[.!?]+|$)/g) ?? [];
  return sentences
    .map((s) => s.trim())
    .filter((s) => s && !hasLocalIntentPhrase(s))
    .join(' ');
}

/** An error-level card warning as a spoken sentence (names unquoted, "kcal/g" in words, reply-like sentences dropped). */
export function spokenWarning(w: Warning): string {
  const text = w.message.replace(/["“”]/g, '').replace(/kcal\/g/g, 'calories per gram');
  return speakSafe(text) || ACTION_TEXT.warningFallback;
}

function totalsText(items: FoodItem[]): string {
  const t = sumItems(items);
  return `about ${Math.round(t.calories)} calories and ${Math.round(t.protein_g)} grams of protein`;
}

/** "Which one did you mean: A, B or C?" from match candidates (names made speakable). Never a yes/no question. */
function whichOne(labels: string[]): string {
  const names = [...new Set(labels.map((l) => speakableName(l, '')).filter(Boolean))].slice(0, 3);
  if (names.length >= 2) return `Which one did you mean: ${listWords(names, 'or')}?`;
  // A question, so the controller's gate sees it (a plain yes after it must not answer a waiting card).
  return names.length === 1 ? `Did you mean ${names[0]}?` : ACTION_TEXT.whichOne;
}

/** "72.4 kg" / "160 lb": formatWeight without a trailing ".0". */
const weightText = (kg: number, unit: WeightUnit) => formatWeight(kg, unit).replace(/\.0 /, ' ');

/** "3 hours 5 minutes", "45 minutes". */
function durationWords(hours: number): string {
  const total = Math.max(0, Math.round(hours * 60));
  const h = Math.floor(total / 60);
  const m = total % 60;
  const mins = `${m} ${m === 1 ? 'minute' : 'minutes'}`;
  if (!h) return mins;
  return `${h} ${h === 1 ? 'hour' : 'hours'}${m ? ` ${mins}` : ''}`;
}

/** "at 8 pm", "tomorrow at 8 am", "yesterday at 9 pm", "on Tuesday at 2:30 pm". */
function clockWords(ts: number): string {
  const d = new Date(ts);
  const time = sayClock(d.getHours() * 60 + d.getMinutes());
  const day = dayKey(d);
  if (day === dayKey()) return `at ${time}`;
  return `${onDay(day)} at ${time}`;
}

/** Minutes after midnight of a stored time. */
function minuteOf(ts: number): number {
  const d = new Date(ts);
  return d.getHours() * 60 + d.getMinutes();
}

/** The clock of a stored time: "8:05 am". */
const clockOf = (ts: number) => sayClock(minuteOf(ts));

/** When a record was made: "today at 8:05 am", "yesterday at 9 pm", "November 20 at 12 pm". */
const whenWords = (day: string, ts: number) => `${dayWord(day)} at ${clockOf(ts)}`;

/** "a blood sugar reading", "an insulin entry". */
const withArticle = (noun: string) => (/^[aeiou]/i.test(noun) ? `an ${noun}` : `a ${noun}`);

type ClockPick<T> = { pick: T } | { tie: [T, T] } | { none: true };

/**
 * The record whose clock (minutes of day) is nearest the clock they said, within 90 minutes. `rows` come newest first,
 * so of two equally near the newer one leads. Two equally near with different clock words make a tie to ask about;
 * the same clock words (logged twice in one minute, the double-log case) give the newer one, since a question listing
 * two identical clocks could never be answered.
 */
function nearestByClock<T>(rows: readonly T[], clock: number, tsOf: (r: T) => number): ClockPick<T> {
  const near = rows
    .map((r, i) => ({ r, i, d: Math.abs(minuteOf(tsOf(r)) - clock) }))
    .filter((x) => x.d <= 90)
    .sort((x, y) => x.d - y.d || x.i - y.i);
  const first = near[0];
  if (!first) return { none: true };
  const other = near.find((x) => x.d === first.d && clockOf(tsOf(x.r)) !== clockOf(tsOf(first.r)));
  return other ? { tie: [first.r, other.r] } : { pick: first.r };
}

/** "1 litre", "0.5 litres", "1.25 litres" (a day's water). */
function litresText(ml: number): string {
  const n = fmt(ml / 1000, 2);
  return `${n} ${n === '1' ? 'litre' : 'litres'}`;
}

/**
 * When something happened, from a spoken clock time: on the day they said if it was an earlier one, else today, and
 * never later than now ("I stopped eating at 8" said in the morning means 8 last night).
 */
function pastClock(time: string, rawDay: string | null, now: number): { ts: number } | { error: ActionOutcome } {
  const minutes = parseClock(time);
  if (minutes === null) return { error: ask(ACTION_TEXT.whatTime) };
  const today = dayKey(new Date(now));
  // "At 1 last night" is after midnight, so today's small hours (sleep "last night" is filed under today the same way).
  const smallHours = !!rawDay && /night/i.test(rawDay) && minutes < 5 * 60;
  const day = smallHours ? today : resolveDay(rawDay, today, 'past');
  if (!day) return { error: ask(ACTION_TEXT.whichDay) };
  if (day > today) return { error: { ok: false, say: ACTION_TEXT.noFuture } };
  const at = (d: string) => {
    const [y, m, dd] = d.split('-').map(Number);
    return new Date(y, m - 1, dd, Math.floor(minutes / 60), minutes % 60).getTime();
  };
  let ts = at(day);
  if (ts > now && day === today) ts = at(addDays(today, -1));
  if (ts > now) return { error: { ok: false, say: ACTION_TEXT.noFuture } };
  return { ts };
}

/** A day they said that is before today ("yesterday", "Tuesday"); null for none, today or a day that can't be read. */
function earlierDay(rawDay: string | null): string | null {
  if (!rawDay) return null;
  const today = dayKey();
  const day = resolveDay(rawDay, today, 'past');
  return day && day < today ? day : null;
}

/* ------------------------------------------------------------------ outcomes */

const ask = (say: string): ActionOutcome => ({ ok: false, say });

const chip = (c: Omit<DoneChip, 'id'>): DoneChip => ({ id: newId('chip'), ...c });

/** An AI call failed (describeMeal, fixAnalysis, the coach): the planner's spoken wording, and its key/quota flags. */
function aiFailure(e: unknown): ActionOutcome {
  let said: { say: string; openKeys: boolean; fatal: boolean };
  try {
    said = plannerModule.spokenError(e);
  } catch {
    return { ok: false, say: ACTION_TEXT.failed };
  }
  const { say, openKeys, fatal } = said;
  return {
    ok: false,
    say,
    fatal,
    chip: openKeys ? chip({ kind: 'open', title: 'Set up AI key', openHref: APP_ROUTES.keys }) : undefined,
  };
}

const isAbortSignal = (v: unknown): v is AbortSignal =>
  !!v && typeof v === 'object' && 'aborted' in v && typeof (v as { addEventListener?: unknown }).addEventListener === 'function';

/** The number after an id prefix ('meal-88' -> 88), or null. */
function idNumber(targetId: string | null, prefix: string): number | null {
  if (!targetId || !targetId.startsWith(prefix)) return null;
  const n = Number(targetId.slice(prefix.length));
  return Number.isInteger(n) ? n : null;
}

/** The text after an id prefix ('tracker-sleep' -> 'sleep'), or null. */
function idString(targetId: string | null, prefix: string): string | null {
  if (!targetId || !targetId.startsWith(prefix)) return null;
  return targetId.slice(prefix.length) || null;
}

/**
 * The day an action is for: the spoken day, or today. Logging days stay at today or earlier unless `ahead` allows
 * more (the review card and Today allow 30 days ahead); `noPast` is for planning.
 */
function pickDay(raw: string | null, opts: { prefer?: 'past' | 'future'; ahead?: number; noPast?: boolean } = {}): { day: string } | { error: ActionOutcome } {
  const today = dayKey();
  const day = resolveDay(raw, today, opts.prefer ?? 'past');
  if (!day) return { error: ask(ACTION_TEXT.whichDay) };
  const ahead = opts.ahead ?? 0;
  if (day > addDays(today, ahead)) return { error: { ok: false, say: ahead ? ACTION_TEXT.tooFarAhead : ACTION_TEXT.noFuture } };
  if (opts.noPast && day < today) return { error: { ok: false, say: ACTION_TEXT.pastPlan } };
  return { day };
}

/* ------------------------------------------------------------------ food cards */

function foodErrors(p: PendingFood): Warning[] {
  // Diet-quality warnings are computed from the items each time, never stored (the review card does the same).
  return [...p.guardWarnings, ...dietQualityWarnings(p.analysis.items)].filter((w) => w.level === 'error');
}

/** On the card's day but Today shows another one: say which day it is for. */
function viewedDayNote(day: string, env: ActionEnv): string {
  return day === dayKey() && env.getViewedDay() !== day ? " That's for today." : '';
}

async function logFood(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  const text = a.text?.trim();
  if (!text) return ask(ACTION_TEXT.whatAte);
  const when = pickDay(a.day, { ahead: 30 });
  if ('error' in when) return when.error;
  let described: DescribedMeal;
  try {
    // guardAnalysis and USDA matching already run inside, exactly as for the Describe panel. The turn's signal stops
    // the request when the person moves on or it runs too long.
    described = await describeMeal(text, { signal: env.signal });
  } catch (e) {
    return aiFailure(e);
  }
  const { result, warnings } = described;
  if (!result.items.length) return { ok: false, say: speakSafe(statementsOnly(result.notes)) || ACTION_TEXT.noFood };
  const card: PendingFood = {
    kind: 'food',
    id: newId('food'),
    analysis: result,
    meal: a.meal ?? guessCategory(),
    day: when.day,
    description: text,
    guardWarnings: warnings,
    source: 'ai',
    // The card shows the AI's notes as statements only: a question on it would take a yes meant for the card.
    notes: statementsOnly(result.notes) || null,
    errorsAcknowledged: false,
    previous: [],
    askedTurn: 0,
    promptSpokenAt: 0,
  };
  return {
    ok: true,
    pending: card,
    say: `${speakableName(result.dish_name, 'That')}: ${totalsText(result.items)}.${viewedDayNote(when.day, env)}`,
  };
}

/**
 * `turn` is the turn's AbortSignal, or the ActionEnv that carries it (ActionEnv.signal): either way it reaches
 * fixAnalysis, so the re-estimate stops when the person moves on or it runs past the controller's time limit.
 */
export async function fixPendingFood(
  p: PendingFood,
  correction: string,
  turn?: AbortSignal | { signal?: AbortSignal } | null,
): Promise<ActionOutcome> {
  const fix = correction.trim();
  if (!fix) return ask(ACTION_TEXT.fixWhat);
  // Like the review card (canFix only for AI estimates): an AI re-estimate of a menu item would replace published
  // numbers with a guess.
  const localOil = oilRequest(fix)
    && p.analysis.items.filter(item => item.indian?.level).length === 1;
  if (p.source !== 'ai' && !localOil) return { ok: false, say: ACTION_TEXT.menuFix };
  const a = p.analysis;
  const signal = isAbortSignal(turn) ? turn : (turn?.signal ?? undefined);
  let fixed: { result: typeof a; warnings: Warning[] };
  try {
    // The CURRENT items, as review.tsx passes them; no photo, so the describe prompt and USDA re-match apply.
    fixed = await fixAnalysis({ title: a.dish_name, items: a.items, correction: fix, signal });
  } catch (e) {
    return aiFailure(e);
  }
  if (!fixed.result.items.length) return { ok: false, say: speakSafe(statementsOnly(fixed.result.notes)) || ACTION_TEXT.fixEmpty };
  const next: PendingFood = {
    ...p,
    id: newId('food'),
    analysis: fixed.result,
    // Replaced, never merged (review.tsx does the same); a new estimate needs its own error read-out.
    guardWarnings: fixed.warnings,
    notes: statementsOnly(fixed.result.notes) || null,
    errorsAcknowledged: false,
    previous: [...p.previous, a],
    askedTurn: 0,
    promptSpokenAt: 0,
  };
  // What was changed, said as statements: a question of the AI's own ("Butter on the toast too?") would sit right
  // before the card's question, which must be the only one a yes can answer.
  const changed = speakSafe(statementsOnly(fixed.result.notes));
  return {
    ok: true,
    pending: next,
    say: `${speakableName(fixed.result.dish_name, 'Now')}: ${totalsText(fixed.result.items)}.${changed ? ` ${changed}` : ''}`,
  };
}

export async function confirmPending(p: Pending, env: ActionEnv): Promise<ActionOutcome> {
  if (p.kind === 'confirm') {
    try {
      return await p.run();
    } catch {
      return { ok: false, clearPending: true, say: ACTION_TEXT.failed };
    }
  }
  const a = p.analysis;
  if (!a.items.length) return { ok: false, say: ACTION_TEXT.emptyCard };
  const errors = foodErrors(p);
  if (errors.length && !p.errorsAcknowledged) {
    // A flagged estimate needs a second yes, given after this warning was read out (the controller only accepts it
    // from a later listening session). The same card comes back, marked as warned.
    return { ok: true, pending: { ...p, errorsAcknowledged: true, askedTurn: 0, promptSpokenAt: 0 }, say: spokenWarning(errors[0]) };
  }
  const title = a.dish_name.trim() || 'Meal';
  let id: number;
  try {
    // review.tsx's save, field for field. Menu items carry no confidence there (the menu panel passes null).
    id = await addMeal({
      category: p.meal,
      title,
      items: a.items,
      photoUri: null,
      source: p.source,
      confidence: p.source === 'ai' ? a.confidence : null,
      timestamp: timestampForDay(p.day),
    });
  } catch {
    return { ok: false, say: ACTION_TEXT.failed };
  }
  // A card saved earlier in this turn's plan is never what a later delete in it means ("yes, and delete my toast").
  env?.createdThisTurn?.add(`meal:${id}`);
  const kcal = Math.round(sumItems(a.items).calories);
  return {
    ok: true,
    clearPending: true,
    changed: true,
    say: `Added ${kcal} calories to ${MEAL_WORD[p.meal]}${dayTail(p.day)}.`,
    chip: chip({
      kind: 'food',
      title: `Logged ${title}`,
      detail: `${kcal} kcal · ${CATEGORY_LABEL[p.meal]}${p.day === dayKey() ? '' : ` · ${dayWord(p.day)}`}`,
      undo: () => deleteMeal(id),
    }),
  };
}

export function cancelPending(_p: Pending): ActionOutcome {
  // "I left it." rather than "Okay, …": a new card can follow in the same reply, and "okay" would answer it.
  return { ok: true, clearPending: true, say: ACTION_TEXT.leftIt };
}

export function openFullCard(p: PendingFood): ActionOutcome {
  const a = p.analysis;
  setPendingScan({
    title: a.dish_name,
    items: a.items,
    photoUri: null,
    confidence: p.source === 'ai' ? a.confidence : null,
    source: p.source,
    category: p.meal,
    warnings: p.guardWarnings,
    // An AI card shows only the statements of its note; the review screen gets all of it (no spoken yes there).
    notes: (p.source === 'ai' ? a.notes : null) ?? p.notes ?? a.notes ?? undefined,
    // Always explicit: setPendingScan would otherwise fall back to the Add screen's sticky log day.
    day: p.day,
  });
  return { ok: true, navigate: APP_ROUTES.review, clearPending: true, handOff: true, say: ACTION_TEXT.fullCard };
}

export function summarisePending(p: Pending): PendingSummary {
  if (p.kind === 'confirm') return { kind: 'confirm', text: p.question };
  const items = p.analysis.items.map((i) => `${i.name} (${Math.round(i.estimated_grams)} g)`).join(', ');
  const kcal = Math.round(sumItems(p.analysis.items).calories);
  const when = p.day === dayKey() ? '' : ` for ${p.day}`;
  const kind = p.source === 'manual' ? ' (menu item)' : '';
  return { kind: 'food', text: `${CATEGORY_LABEL[p.meal]} card${when}${kind}: ${items}, ${kcal} kcal` };
}

export function pendingQuestion(p: Pending): string {
  if (p.kind === 'confirm') return hasLocalIntentPhrase(p.question) ? 'Should I carry on with that?' : p.question;
  const meal = MEAL_WORD[p.meal];
  const when = p.day === dayKey() ? '' : ` for ${dayWord(p.day)}`;
  const errors = foodErrors(p);
  // Read the first error before asking, once; after it was read out the question asks to save it anyway.
  if (errors.length && !p.errorsAcknowledged) return `${spokenWarning(errors[0])} Should I add this to ${meal}${when}?`;
  const estimate = p.notes?.includes(ESTIMATED_NOTE) ? `${ACTION_TEXT.estimate} ` : '';
  return `${estimate}Should I ${errors.length ? 'still ' : ''}add this to ${meal}${when}?`;
}

/* ------------------------------------------------------------------ saved meals, recipes, menu items */

type FoodRef =
  | { kind: 'saved'; id: string; label: string; meal: SavedMeal }
  | { kind: 'recipe'; id: string; label: string; recipe: Recipe }
  | { kind: 'lib'; id: string; label: string; item: LibraryItem }
  /** A food from a recent meal, re-logged in usual mode only (BATCH1.md 4.1); `label` is the item's name. */
  | { kind: 'recent'; id: string; label: string; item: FoodItem };

const savedRef = (meal: SavedMeal): FoodRef => ({ kind: 'saved', id: `saved-${meal.id}`, label: meal.name, meal });
const recipeRef = (recipe: Recipe): FoodRef => ({ kind: 'recipe', id: `recipe-${recipe.id}`, label: recipe.name, recipe });
/** The same id CONTEXT lists for the food (a hash of its name and grams, so it survives other foods logged first). */
const recentRef = (item: FoodItem): FoodRef => ({ kind: 'recent', id: recentFoodId(item.name, item.estimated_grams), label: item.name, item });
/** Saved meals and recipes newest first (db.ts reads them in title order). */
const newestFirst = <T extends { id: number; createdAt: number }>(rows: readonly T[]): T[] =>
  [...rows].sort((x, y) => y.createdAt - x.createdAt || y.id - x.id);

/** Everything log_saved and plan_meal may use, with the same ids suggestionOptions() and the voice context use. */
async function foodRefs(): Promise<FoodRef[]> {
  const [saved, recipes] = await Promise.all([getSavedMeals(), getRecipes()]);
  return [
    ...saved.map(savedRef),
    ...recipes.map(recipeRef),
    // Restaurant rows carry the chain ("Fries, medium" exists at three); basics are just the food.
    ...ALL_LIBRARY_ITEMS.map(
      ({ source, item }, i): FoodRef => ({ kind: 'lib', id: `lib-${i}`, label: source.kind === 'restaurant' ? `${source.name} ${item.name}` : item.name, item }),
    ),
  ];
}

/** At most 3 distinct names, made speakable (names nothing safe is left of are left out). */
function speakableNames(names: readonly string[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const n of names) {
    const said = speakableName(n, '');
    const key = normalizeSpeech(said);
    if (!said || seen.has(key)) continue;
    seen.add(key);
    out.push(said);
    if (out.length === 3) break;
  }
  return out;
}

/**
 * Usual mode's "which one" (BATCH1.md 4.1 steps 2 and 7), a statement asking for the whole thing again: a bare answer
 * ("the latte") carries no usual word or day, so normalisePlan would drop a recent id or send the name to the menus.
 * `day` is the from_day they named, if any.
 */
export function usualChoice(names: readonly string[], day: string | null): string {
  const list = speakableNames(names);
  if (!list.length) return ACTION_TEXT.whichAgain;
  const like = day ? `like my ${list[0]} from ${dayWord(day)} again` : `like my usual ${list[0]}`;
  return `That could be ${listWords(list, 'or')}. Say it again with its name, ${like}.`;
}

/**
 * deleteMealAction's same-title rule for a match that is not clear: the top label counted once, it is a clear pick by
 * bestMatch's own rule (at least 0.6 and 0.15 ahead of the next other label). Returns its rows in match order, or null.
 */
function sameLabelTop<T>(m: { candidates: { item: T; score: number }[] }, label: (x: T) => string): T[] | null {
  const top = m.candidates[0];
  if (!top) return null;
  const key = normalizeSpeech(label(top.item));
  const same = m.candidates.filter((c) => normalizeSpeech(label(c.item)) === key);
  const others = m.candidates.filter((c) => normalizeSpeech(label(c.item)) !== key);
  return same.length > 1 && top.score >= 0.6 && (!others.length || top.score - others[0].score >= 0.15) ? same.map((c) => c.item) : null;
}

/**
 * log_saved in usual mode: a saved meal, recipe or recent food they had before, never a menu row. Recent items come
 * from the same read CONTEXT lists them from (supplements left out), so a listed recent- id resolves to its item.
 */
async function resolveUsual(a: PlannedAction): Promise<{ ref: FoodRef } | { outcome: ActionOutcome }> {
  const [saved, recipes, recentRows] = await Promise.all([getSavedMeals(), getRecipes(), getRecentFoods(200, { skipSupplements: true })]);
  const recents = recentRows.map((r) => r.item).filter((i) => !i.supplement);
  // 1. A listed saved meal or recipe.
  const listed = saved.find((m) => `saved-${m.id}` === a.targetId) ?? null;
  if (listed) return { ref: savedRef(listed) };
  const listedRecipe = recipes.find((r) => `recipe-${r.id}` === a.targetId) ?? null;
  if (listedRecipe) return { ref: recipeRef(listedRecipe) };
  const target = a.targetId?.startsWith('recent-') ? (recents.find((i) => recentFoodId(i.name, i.estimated_grams) === a.targetId) ?? null) : null;

  // 2. The day they had it before: the foods of that day's meals, newest meal first.
  if (a.fromDay) {
    const day = resolveDay(a.fromDay, dayKey(), 'past');
    if (!day) return { outcome: ask(ACTION_TEXT.whichDay) };
    const q = stripUsualWords(a.name ?? target?.name ?? '');
    if (!q) return { outcome: ask(ACTION_TEXT.whichAgain) };
    const seen = new Set<string>();
    const hits: FoodItem[] = [];
    for (const m of (await getMealsForDay(day)).reverse()) {
      if (isSupplementEntry(m)) continue;
      for (const it of m.items) {
        const key = recentFoodKey(it.name, it.estimated_grams);
        if (it.supplement || seen.has(key)) continue;
        seen.add(key);
        if (coversWords(q, it.name)) hits.push(it);
      }
    }
    // The same food at two gram amounts: the newer one (read back with its grams, so a wrong pick is caught).
    const pick = hits.length === 1 ? hits[0] : hits.find((it) => nameScore(q, it.name) === 1);
    if (pick) return { ref: recentRef(pick) };
    if (hits.length) return { outcome: ask(usualChoice(hits.map((it) => it.name), day)) };
    return { outcome: { ok: false, say: `I can't find ${speakableName(q, 'that')} logged ${onDay(day)}.` } };
  }

  // 3. A listed recent food (gone since: carry on with the name).
  if (target) return { ref: recentRef(target) };
  // 4. The food alone.
  const q = stripUsualWords(a.name ?? '');
  if (!q) return { outcome: ask(ACTION_TEXT.whichAgain) };
  // 5. Saved meals, recipes, then recent foods, each newest first.
  const pool: FoodRef[] = [...newestFirst(saved).map(savedRef), ...newestFirst(recipes).map(recipeRef), ...recents.map(recentRef)];
  // 6. An exact name.
  const exact = pool.find((r) => nameScore(q, r.label) === 1);
  if (exact) return { ref: exact };
  // 7. A recent item counts only when its name covers every word they said ("usual chicken bowl" is never "Chicken").
  const m = bestMatch(q, pool.filter((r) => r.kind !== 'recent' || coversWords(q, r.label)), (r) => r.label);
  if (m.clear && m.best) return { ref: m.best };
  // One name at two gram amounts counts once (the newer one), as a title logged twice does for delete_meal.
  const same = sameLabelTop(m, (r) => r.label);
  if (same) return { ref: same[0] };
  if (m.candidates.length) return { outcome: ask(usualChoice(m.candidates.map((c) => c.item.label), null)) };
  return { outcome: { ok: false, say: `I can't find ${speakableName(q, 'that')} in your recent foods, saved meals or recipes.` } };
}

/**
 * The saved meal, recipe or menu item meant: a listed id, or a name that matches one clearly. Otherwise a question.
 * log_saved with option usual (a food had before) looks in saved meals, recipes and recent foods instead, never the
 * menus; a listed menu item stays one (the id decides). plan_meal ('plan') never uses recent foods.
 */
async function resolveFood(a: PlannedAction, mode: 'log' | 'plan'): Promise<{ ref: FoodRef } | { outcome: ActionOutcome }> {
  if (mode === 'log' && a.option === 'usual' && !a.targetId?.startsWith('lib-')) return resolveUsual(a);
  const refs = await foodRefs();
  if (a.targetId) {
    const hit = refs.find((r) => r.id === a.targetId);
    if (hit) return { ref: hit };
  }
  if (!a.name) return { outcome: ask(ACTION_TEXT.whichFood) };
  // One ranking over all three lists, so an exact saved-meal name beats a near menu item and vice versa.
  const dish = recipeNamed(a.name);
  const m = bestMatch(a.name, refs, (r) => r.kind === 'lib' && dish && r.item.recipe === dish ? a.name! : r.label);
  if (m.clear && m.best) return { ref: m.best };
  if (m.candidates.length) return { outcome: ask(whichOne(m.candidates.map((c) => c.item.label))) };
  return { outcome: { ok: false, say: `I can't find ${speakableName(a.name, 'that')} in your saved meals, recipes or menus.` } };
}

/** Servings said for a saved meal, recipe or menu item: default 1, a positive number, no other unit. */
function servingsOf(a: PlannedAction, max: number): number | null {
  if (a.unit !== null && a.unit !== 'serving') return null;
  const n = a.amount ?? 1;
  return n > 0 && n <= max ? n : null;
}

/** A log chip, exactly as logSaved's: Undo deletes the meal it logged. */
function loggedChip(title: string, kcal: number, meal: MealCategory, day: string, id: number): DoneChip {
  return chip({
    kind: 'food',
    title: `Logged ${title}`,
    detail: `${kcal} kcal · ${CATEGORY_LABEL[meal]}${day === dayKey() ? '' : ` · ${dayWord(day)}`}`,
    undo: () => deleteMeal(id),
  });
}

/** A food had before, logged at once with RecentPanel's call. The grams are read back so a wrong pick is caught. */
async function logRecent(item: FoodItem, n: number, day: string, meal: MealCategory, env: ActionEnv): Promise<ActionOutcome> {
  // The grams carry the amount; the name stays.
  const items = n === 1 ? [item] : [scaleItem(item, n)];
  const title = n === 1 ? item.name : `${fmt(n, 2)} × ${item.name}`;
  const id = await logFoods(day, meal, title, items);
  env.createdThisTurn?.add(`meal:${id}`);
  const grams = Math.round(items[0].estimated_grams);
  const kcal = Math.round(sumItems(items).calories);
  const name = speakableName(item.name, 'it');
  const said = n === 1 ? name : `${fmt(n, 2)} servings of ${name}`;
  return {
    ok: true,
    changed: true,
    say: `Logged ${said}, ${grams} grams, to ${MEAL_WORD[meal]}${dayTail(day)}, ${kcal} calories.`,
    chip: loggedChip(title, kcal, meal, day, id),
  };
}

/** Units log_saved converts as a weight (normalisePlan keeps one only when it was said with its number). */
const MASS_UNITS: readonly ActionUnit[] = ['g', 'kg', 'lb', 'oz'];

/** The grams on a list of foods (a saved meal's serving, a recipe's whole dish); items without a weight add nothing. */
const gramsIn = (items: readonly FoodItem[]) => items.reduce((s, it) => s + (it.estimated_grams > 0 ? it.estimated_grams : 0), 0);

/**
 * log_saved with a weight ("200 grams of my overnight oats", batch 3): the servings it comes to, from the weights saved
 * with the food, between a twentieth of a serving and 20 (rounded to 2 decimals for the check and the labels). Every
 * item is scaled with scaleItem by grams ÷ one serving's grams, unrounded, so what is logged weighs what they said; the
 * labels are logSaved's for that many servings. Read back with the grams, with Undo.
 */
async function logByMass(ref: FoodRef, a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  // Menu items go by servings only.
  if (ref.kind === 'lib') return { ok: false, say: ACTION_TEXT.massMenu };
  const grams = toGrams(a.amount, a.unit);
  if (grams === null) return ask(ACTION_TEXT.massHow);
  const perServing =
    ref.kind === 'saved'
      ? gramsIn(ref.meal.items)
      : ref.kind === 'recipe'
        ? gramsIn(ref.recipe.items) / (ref.recipe.servings > 0 ? ref.recipe.servings : 1)
        : ref.item.estimated_grams;
  if (!(perServing > 0)) return { ok: false, say: ACTION_TEXT.massNoWeights };
  const servings = Math.round((grams / perServing) * 100) / 100;
  if (servings > 20) return ask(ACTION_TEXT.massTooMuch);
  if (servings < 0.05) return ask(ACTION_TEXT.massTooLittle);
  const when = pickDay(a.day, { ahead: 30 });
  if ('error' in when) return when.error;
  const day = when.day;
  const meal: MealCategory = a.meal ?? guessCategory();
  const factor = grams / perServing;
  let title: string;
  let items: FoodItem[];
  let id: number;
  if (ref.kind === 'recipe') {
    // The Recipes panel's log (scaleRecipe's scaling, from the whole dish) and its title for that many servings.
    items = ref.recipe.items.map((it) => scaleItem(it, grams / gramsIn(ref.recipe.items)));
    title = servings === 1 ? ref.recipe.name : `${ref.recipe.name} (${fmt(servings, 2)} servings)`;
    id = await addMeal({ category: meal, title, items, source: 'manual', photoUri: null, confidence: null, timestamp: timestampForDay(day) });
  } else if (ref.kind === 'saved') {
    // logSaved's names for other than 1 serving ("0.83 × Oats"), which edit_meal servings reads the servings back from.
    items = ref.meal.items.map((it) => (servings === 1 ? scaleItem(it, factor) : { ...scaleItem(it, factor), name: `${fmt(servings, 2)} × ${it.name}` }));
    title = ref.meal.name;
    id = await logFoods(day, meal, title, items);
  } else {
    // A recent food: the grams carry the amount, the name stays.
    items = [scaleItem(ref.item, factor)];
    title = ref.item.name;
    id = await logFoods(day, meal, title, items);
  }
  env.createdThisTurn?.add(`meal:${id}`);
  const kcal = Math.round(sumItems(items).calories);
  return {
    ok: true,
    changed: true,
    say: `Logged ${Math.round(gramsIn(items))} grams of ${speakableName(ref.label, 'it')} to ${MEAL_WORD[meal]}${dayTail(day)}, ${kcal} calories.`,
    chip: loggedChip(title, kcal, meal, day, id),
  };
}

async function logSaved(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  const res = await resolveFood(a, 'log');
  if ('outcome' in res) return res.outcome;
  const ref = res.ref;
  // A weight (batch 3) instead of servings: converted in code, never guessed.
  if (a.unit !== null && MASS_UNITS.includes(a.unit)) return logByMass(ref, a, env);
  const n = servingsOf(a, 20);
  if (n === null) return ask(ACTION_TEXT.servings);
  const when = pickDay(a.day, { ahead: 30 });
  if ('error' in when) return when.error;
  const day = when.day;
  const meal: MealCategory = a.meal ?? guessCategory();

  if (ref.kind === 'lib') {
    // Menu items wait on a card like the Add screen's (it sends every library item through the review card).
    const foods = libraryItemToFoods(ref.item, n);
    const title = n === 1 ? ref.item.name : `${n} × ${ref.item.name}`;
    const notes = ref.item.recipe ? 'Home recipe estimate. Check portions and oil on the full card.' : ref.item.estimated ? `${MENU_NOTE} ${ESTIMATED_NOTE}` : MENU_NOTE;
    const card: PendingFood = {
      kind: 'food',
      id: newId('food'),
      // AnalysisResult needs a confidence; it is never saved for a menu item (confirmPending passes null).
      analysis: { dish_name: title, confidence: 1, items: foods, notes },
      meal,
      day,
      description: ref.label,
      guardWarnings: [],
      source: 'manual',
      notes,
      errorsAcknowledged: false,
      previous: [],
      askedTurn: 0,
      promptSpokenAt: 0,
    };
    return { ok: true, pending: card, say: `${speakableName(title, 'That')}: ${totalsText(foods)}.${viewedDayNote(day, env)}` };
  }
  if (ref.kind === 'recent') return logRecent(ref.item, n, day, meal, env);

  let id: number;
  let title: string;
  let items: FoodItem[];
  if (ref.kind === 'saved') {
    // The coach's pattern for more than one serving; logFoods() is SavedPanel's addMeal call.
    items = n === 1 ? ref.meal.items : ref.meal.items.map((it) => ({ ...scaleItem(it, n), name: `${n} × ${it.name}` }));
    title = ref.meal.name;
    id = await logFoods(day, meal, title, items);
  } else {
    // The Recipes panel's log, exactly.
    items = scaleRecipe(ref.recipe, n);
    title = n === 1 ? ref.recipe.name : `${ref.recipe.name} (${n} servings)`;
    id = await addMeal({ category: meal, title, items, source: 'manual', photoUri: null, confidence: null, timestamp: timestampForDay(day) });
  }
  env.createdThisTurn?.add(`meal:${id}`);
  const kcal = Math.round(sumItems(items).calories);
  const name = speakableName(ref.label, 'it');
  const said = n === 1 ? name : `${fmt(n, 2)} servings of ${name}`;
  return {
    ok: true,
    changed: true,
    say: `Logged ${said} to ${MEAL_WORD[meal]}${dayTail(day)}, ${kcal} calories.`,
    chip: loggedChip(title, kcal, meal, day, id),
  };
}

async function logPlanned(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  const today = dayKey();
  let entry: PlanEntry | null = null;
  const planId = idNumber(a.targetId, 'plan-');
  if (planId !== null) {
    entry = (await getPlan(addDays(today, -60), addDays(today, 60))).find((e) => e.id === planId) ?? null;
  } else {
    // The planner screen offers Log only for today or earlier.
    const when = pickDay(a.day);
    if ('error' in when) return when.error;
    const open = (await getPlan(when.day, when.day)).filter((e) => e.loggedId === null && (!a.meal || e.category === a.meal));
    // Two open entries that are the same meal ("Oats" planned twice) are interchangeable: log the first.
    if (open.length > 1 && new Set(open.map((e) => normalizeSpeech(e.title))).size > 1) return ask(whichOne(open.map((e) => e.title)));
    if (!open.length) {
      return { ok: false, say: `I can't find an open plan entry${a.meal ? ` for ${MEAL_WORD[a.meal]}` : ''} ${onDay(when.day)}.` };
    }
    entry = open[0];
  }
  if (!entry) return { ok: false, say: ACTION_TEXT.noPlan };
  if (entry.day > today) return { ok: false, say: `That's planned for ${dayWord(entry.day)}, so it can't be logged yet.` };
  if (entry.loggedId !== null) return { ok: false, say: ACTION_TEXT.planLogged };
  const target = entry;
  const mealId = await logPlanEntry(target);
  env.createdThisTurn?.add(`meal:${mealId}`);
  const kcal = Math.round(target.totals.calories);
  return {
    ok: true,
    changed: true,
    say: `Logged ${speakableName(target.title, 'your planned meal')}, ${kcal} calories.`,
    chip: chip({
      kind: 'food',
      title: `Logged ${target.title}`,
      detail: `${kcal} kcal · ${CATEGORY_LABEL[target.category]} · from the plan`,
      undo: async () => {
        await deleteMeal(mealId);
        // Without this the entry would stay struck through with nothing logged.
        await unlogPlanEntry(target.id, mealId);
      },
    }),
  };
}

async function planMeal(a: PlannedAction): Promise<ActionOutcome> {
  const when = pickDay(a.day, { prefer: 'future', ahead: 30, noPast: true });
  if ('error' in when) return when.error;
  // guessCategory() reads the current clock, not the planned day's meal, so the meal has to be said.
  if (!a.meal) return ask(ACTION_TEXT.planWhichMeal);
  const res = await resolveFood(a, 'plan');
  if ('outcome' in res) return res.outcome;
  const n = servingsOf(a, 10);
  if (n === null) return ask(ACTION_TEXT.servings);
  // Plan entries come only from real saved meals, recipes and menu items: logPlanEntry() later logs them without a
  // review card, so an AI estimate must never get in here.
  const src = (await suggestionOptions()).get(res.ref.id);
  if (!src) return { ok: false, say: ACTION_TEXT.planGone };
  // planner.tsx's own scaling and title.
  const items = src.items.map((it) => scaleItem(it, n));
  const title = n === 1 ? src.title : `${n} × ${src.title}`;
  const id = await addPlanEntry(when.day, a.meal, title, items);
  const kcal = Math.round(sumItems(items).calories);
  return {
    ok: true,
    changed: true,
    say: `Planned ${speakableName(title, 'it')} for ${MEAL_WORD[a.meal]} ${onDay(when.day)}.`,
    chip: chip({
      kind: 'plan',
      title: `Planned ${title}`,
      detail: `${CATEGORY_LABEL[a.meal]} · ${dayWord(when.day)} · ${kcal} kcal`,
      undo: () => deletePlanEntry(id),
    }),
  };
}

async function addShopping(a: PlannedAction): Promise<ActionOutcome> {
  const items = splitItems(a.text ?? '').slice(0, 20);
  if (!items.length) return ask(ACTION_TEXT.shoppingWhat);
  const ids: number[] = [];
  for (const it of items) ids.push(await addShoppingItem(it.name, it.amount));
  const names = items.map((it) => speakableName(it.name, 'one item'));
  return {
    ok: true,
    changed: true,
    say: `Added ${listWords(names)} to the shopping list.`,
    chip: chip({
      kind: 'plan',
      title: `Shopping list +${ids.length}`,
      detail: items.map((it) => (it.amount ? `${it.amount} ${it.name}` : it.name)).join(', '),
      undo: async () => {
        for (const id of ids) await deleteShoppingItem(id);
      },
    }),
  };
}

/**
 * plan_meal option remove: takes one planned meal off the plan after asking (a planned meal is the person's own
 * record). By its plan- id, or by name and/or meal on the day said (none = today and the next 6 days). Undo puts the
 * same row back with its id.
 */
async function removePlanMeal(a: PlannedAction): Promise<ActionOutcome> {
  const today = dayKey();
  const planId = idNumber(a.targetId, 'plan-');
  let entry: PlanEntry | null = null;
  if (planId !== null) {
    entry = (await getPlan(addDays(today, -60), addDays(today, 60))).find((e) => e.id === planId) ?? null;
    if (!entry) return { ok: false, say: ACTION_TEXT.planRemoveGone };
  } else {
    let from = today;
    let to = addDays(today, 6);
    if (a.day) {
      const when = pickDay(a.day, { prefer: 'future', ahead: 30 });
      if ('error' in when) return when.error;
      from = when.day;
      to = when.day;
    }
    let cands = (await getPlan(from, to)).filter((e) => !a.meal || e.category === a.meal);
    if (a.name) {
      const m = bestMatch(a.name, cands, (e) => e.title);
      const top = m.clear && m.best ? m.best : null;
      // The same meal planned on two days is two entries: every one with that title stays a candidate, so it asks which.
      cands = top
        ? cands.filter((e) => normalizeSpeech(e.title) === normalizeSpeech(top.title))
        : (sameLabelTop(m, (e) => e.title) ?? m.candidates.map((c) => c.item));
    }
    if (!cands.length) return { ok: false, say: ACTION_TEXT.planRemoveNone };
    // The same meal twice in one slot on one day is one thing to the person: the first is taken off.
    const seen = new Set<string>();
    cands = [...cands]
      .sort((x, y) => (x.day < y.day ? -1 : x.day > y.day ? 1 : x.id - y.id))
      .filter((e) => {
        const key = `${e.day}|${e.category}|${normalizeSpeech(e.title)}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    if (cands.length > 1) {
      const labels = cands.slice(0, 3).map((e) => `${speakableName(e.title, 'the meal')} for ${MEAL_WORD[e.category]} ${onDay(e.day)}`);
      return ask(`Which one: ${listWords(labels, 'or')}?`);
    }
    entry = cands[0];
  }
  const row = await getPlanRow(entry.id);
  if (!row) return { ok: false, say: ACTION_TEXT.planRemoveGone };
  const name = speakableName(entry.title, 'that meal');
  const where = `the plan for ${MEAL_WORD[entry.category]} ${onDay(entry.day)}`;
  const confirm: PendingConfirm = {
    kind: 'confirm',
    id: newId('confirm'),
    question: `Take ${name} off ${where}?`,
    askedTurn: 0,
    promptSpokenAt: 0,
    run: async () => {
      const cur = await getPlanRow(row.id);
      if (!cur) return { ok: false, clearPending: true, say: ACTION_TEXT.planRemoveGone };
      if (cur.day !== row.day || cur.category !== row.category || cur.title !== row.title || cur.items !== row.items || cur.logged_id !== row.logged_id) {
        return { ok: false, clearPending: true, say: ACTION_TEXT.planRemoveChanged };
      }
      await deletePlanEntry(row.id);
      return {
        ok: true,
        clearPending: true,
        changed: true,
        say: `Took ${name} off ${where}.`,
        chip: chip({
          kind: 'plan',
          title: `Removed ${row.title}`,
          detail: `${CATEGORY_LABEL[row.category as MealCategory] ?? row.category} · ${dayWord(row.day)}`,
          undo: () => restorePlanRow(row),
        }),
      };
    },
  };
  return { ok: true, pending: confirm };
}

const ALL_ITEMS_RE = /^(all|everything|every item|every thing|all of it|all of them|the whole list|all items|the lot)$/;

/** "eggs, milk and bread", or the first four and how many more. Names are the person's own, so made speakable. */
function shopNames(items: readonly ShoppingItem[]): string {
  const names = items.map((i) => speakableName(i.name, 'one item'));
  return names.length > 4 ? listWords([...names.slice(0, 4), `${names.length - 4} more`]) : listWords(names);
}

/** The lines a request names: a shop- id, "everything", or the names they said, each matched to its line(s). */
function shoppingTargets(a: PlannedAction, list: readonly ShoppingItem[]): { items: ShoppingItem[] } | { outcome: ActionOutcome } {
  const sid = idNumber(a.targetId, 'shop-');
  if (sid !== null) {
    const hit = list.find((i) => i.id === sid);
    return hit ? { items: [hit] } : { outcome: { ok: false, say: ACTION_TEXT.shoppingGone } };
  }
  const text = (a.text ?? '').trim();
  if (ALL_ITEMS_RE.test(normalizeSpeech(text))) return { items: [...list] };
  const names = splitItems(text)
    .map((x) => x.name)
    .filter(Boolean)
    .slice(0, 20);
  if (!names.length) return { outcome: ask(PLAN_NOTES.shoppingWhich) };
  const items: ShoppingItem[] = [];
  const missing: string[] = [];
  for (const n of names) {
    const m = bestMatch(n, list, (i) => i.name);
    // Two lines with the same name ("Eggs" twice) are the same thing to the person: both are meant.
    const top = m.clear && m.best ? m.best : null;
    const hits = top ? list.filter((i) => normalizeSpeech(i.name) === normalizeSpeech(top.name)) : sameLabelTop(m, (i) => i.name);
    if (hits) {
      for (const h of hits) if (!items.includes(h)) items.push(h);
      continue;
    }
    if (m.candidates.length > 1) return { outcome: ask(whichOne(m.candidates.map((c) => c.item.name))) };
    missing.push(speakableName(n, 'that'));
  }
  if (missing.length) return { outcome: { ok: false, say: `${listWords(missing)} ${missing.length === 1 ? "isn't" : "aren't"} on the shopping list.` } };
  return { items };
}

/** Removing lines asks first; Undo puts the same rows back with their ids. Only exactly what was asked about goes. */
function removeShoppingConfirm(items: readonly ShoppingItem[], question: string): ActionOutcome {
  const asked = items.map((i) => ({ ...i }));
  const confirm: PendingConfirm = {
    kind: 'confirm',
    id: newId('confirm'),
    question,
    askedTurn: 0,
    promptSpokenAt: 0,
    run: async () => {
      const rows = await getShoppingRows(asked.map((i) => i.id));
      if (!rows.length) return { ok: false, clearPending: true, say: ACTION_TEXT.shoppingGone };
      const same =
        rows.length === asked.length && asked.every((x) => rows.some((r) => r.id === x.id && r.name === x.name && r.amount === x.amount && !!r.checked === x.checked));
      if (!same) return { ok: false, clearPending: true, say: ACTION_TEXT.shoppingChanged };
      for (const r of rows) await deleteShoppingItem(r.id);
      return {
        ok: true,
        clearPending: true,
        changed: true,
        say: `Took ${shopNames(asked)} off the shopping list.`,
        chip: chip({
          kind: 'plan',
          title: `Removed ${asked.length === 1 ? asked[0].name : `${asked.length} items`}`,
          detail: asked.map((i) => i.name).join(', '),
          undo: async () => (await restoreShoppingRows(rows)) === rows.length,
        }),
      };
    },
  };
  return { ok: true, pending: confirm };
}

/** edit_shopping: tick or untick at once, remove or clear the ticked lines after asking, or add the week's plan. */
async function editShopping(a: PlannedAction): Promise<ActionOutcome> {
  if (a.option === 'from_plan') {
    const today = dayKey();
    // planner.tsx's own range: today and the next 6 days, entries not logged yet.
    const ids = await shoppingFromPlanIds(today, addDays(today, 6));
    if (!ids.length) return { ok: false, say: ACTION_TEXT.shoppingNothingPlanned };
    return {
      ok: true,
      changed: true,
      say: `Added ${ids.length} item${ids.length === 1 ? '' : 's'} from your meal plan to the shopping list.`,
      chip: chip({
        kind: 'plan',
        title: `Shopping list +${ids.length}`,
        detail: 'from the meal plan, next 7 days',
        undo: async () => {
          for (const id of ids) await deleteShoppingItem(id);
        },
      }),
    };
  }
  const list = await getShoppingList();
  if (!list.length) return { ok: false, say: ACTION_TEXT.shoppingEmpty };
  if (a.option === 'clear_ticked') {
    const ticked = list.filter((i) => i.checked);
    if (!ticked.length) return { ok: false, say: ACTION_TEXT.shoppingNoneTicked };
    return removeShoppingConfirm(ticked, `Take the ${ticked.length === 1 ? 'ticked item' : `${ticked.length} ticked items`} off the shopping list?`);
  }
  const res = shoppingTargets(a, list);
  if ('outcome' in res) return res.outcome;
  const items = res.items;
  if (a.option === 'remove') return removeShoppingConfirm(items, `Take ${shopNames(items)} off the shopping list?`);
  const want = a.option === 'tick';
  const toChange = items.filter((i) => i.checked !== want);
  if (!toChange.length) {
    return { ok: true, say: `${shopNames(items)} ${items.length === 1 ? 'is' : 'are'} already ${want ? 'ticked' : 'not ticked'}.` };
  }
  for (const i of toChange) await toggleShoppingItem(i.id, want);
  return {
    ok: true,
    changed: true,
    say: `${want ? 'Ticked' : 'Unticked'} ${shopNames(toChange)}.`,
    chip: chip({
      kind: 'plan',
      title: `${want ? 'Ticked' : 'Unticked'} ${toChange.length === 1 ? toChange[0].name : `${toChange.length} items`}`,
      detail: toChange.map((i) => i.name).join(', '),
      // Only while every line still holds what this set: a tick changed since on the screen wins.
      undo: async () => {
        const cur = await getShoppingList();
        if (!toChange.every((i) => cur.some((c) => c.id === i.id && c.checked === want))) return false;
        for (const i of toChange) await toggleShoppingItem(i.id, !want);
        return true;
      },
    }),
  };
}

/** set_glass_size: how much "a glass" of water adds (targets.tsx's Cup size), with Undo. */
async function setGlassSize(a: PlannedAction): Promise<ActionOutcome> {
  const raw = toMl(a.amount, a.unit ?? 'ml', 250);
  if (raw === null) return ask(PLAN_NOTES.glassSize);
  const ml = Math.round(raw / 5) * 5;
  if (ml < 100 || ml > 1000) return { ok: false, say: ACTION_TEXT.glassRange };
  const before = await getWaterCupMl();
  if (before === ml) return { ok: true, say: `A glass of water is already ${ml} ml.` };
  await setWaterCupMl(ml);
  const spoken = (a.unit === 'fl_oz' || a.unit === 'oz') && a.amount !== null ? `${fmt(a.amount)} fluid ounces, about ${ml} ml` : `${ml} ml`;
  return {
    ok: true,
    changed: true,
    say: `A glass of water is now ${spoken}.`,
    chip: chip({
      kind: 'settings',
      title: `Glass size ${ml} ml`,
      detail: `was ${before} ml`,
      undo: async () => {
        if ((await getWaterCupMl()) !== ml) return false;
        await setWaterCupMl(before);
        return true;
      },
    }),
  };
}

/**
 * plan_week: the meal plan's "Plan empty days" (lib/weekPlanFill.ts) for the days left this week, or next week. Written
 * at once and read back with Undo (plan entries are a plan, not food logged); the planner opens underneath.
 */
async function planWeekAction(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  const today = dayKey();
  const dow = weekdayOf(today);
  const from = a.option === 'next_week' ? addDays(today, 8 - dow) : today;
  const to = a.option === 'next_week' ? addDays(from, 6) : addDays(today, 7 - dow);
  const days: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
  const entries = await getPlan(from, to);
  const empty = days.filter((d) => !entries.some((e) => e.day === d));
  if (!empty.length) return { ok: false, say: a.option === 'next_week' ? ACTION_TEXT.nextWeekFull : ACTION_TEXT.weekFull };
  let ids: number[];
  try {
    ids = await fillEmptyDays(empty, { calories: env.profile.calorieTarget, protein: env.profile.proteinTarget }, env.signal);
  } catch (e) {
    return aiFailure(e);
  }
  if (!ids.length) return { ok: false, say: ACTION_TEXT.weekNothing };
  const href = screenHref('planner');
  const span = empty.length === 1 ? dayWord(empty[0]) : `${dayWord(empty[0])} to ${dayWord(empty[empty.length - 1])}`;
  return {
    ok: true,
    changed: true,
    say: `Planned ${ids.length} meal${ids.length === 1 ? '' : 's'} across ${empty.length} day${empty.length === 1 ? '' : 's'}, ${span}. They're on your meal plan.`,
    navigate: href ?? undefined,
    chip: chip({
      kind: 'plan',
      title: `Planned ${ids.length} meal${ids.length === 1 ? '' : 's'}`,
      detail: span,
      openHref: href ?? undefined,
      // Only while none of them was logged or changed since; then every one goes, exactly as written.
      undo: async () => {
        const rows = await Promise.all(ids.map((id) => getPlanRow(id)));
        if (rows.some((r) => !r || r.logged_id !== null)) return false;
        for (const id of ids) await deletePlanEntry(id);
        return true;
      },
    }),
  };
}

/**
 * suggest_meal: the coach's "Suggest meals" (coach.tsx SuggestTab), with the best idea put on a food card to accept.
 * Only real options are on it (saved meals, recipes, the menu library), so a yes logs it as the tab's Log it does; the
 * coach's free-text ideas and its reasons are never read out (model words).
 */
async function suggestMealAction(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  const meal: MealCategory = a.meal ?? guessCategory();
  const options = await suggestionOptions();
  const context = await buildContext(env.profile, env.targets);
  let raw: Awaited<ReturnType<typeof suggestMeals>>;
  try {
    raw = await suggestMeals(`${context}\nThey want ideas for ${MEAL_WORD[meal]}.`, [...options.values()].map((o) => o.option), env.signal);
  } catch (e) {
    return aiFailure(e);
  }
  const built = raw
    .map((s) => {
      const items: FoodItem[] = [];
      for (const c of s.components) {
        const src = c.source === 'option' ? options.get(c.id) : undefined;
        if (!src) continue;
        const count = c.count > 0 ? c.count : 1;
        for (const it of src.items) items.push(count === 1 ? it : { ...scaleItem(it, count), name: `${count} × ${it.name}` });
      }
      return { title: s.title, items };
    })
    .filter((s) => s.items.length > 0);
  if (!built.length) return { ok: false, say: ACTION_TEXT.suggestNothing };
  const top = built[0];
  const card: PendingFood = {
    kind: 'food',
    id: newId('food'),
    analysis: { dish_name: top.title, confidence: 1, items: top.items, notes: '' },
    meal,
    day: dayKey(),
    description: top.title,
    guardWarnings: [],
    source: 'manual',
    notes: null,
    errorsAcknowledged: false,
    previous: [],
    askedTurn: 0,
    promptSpokenAt: 0,
  };
  const others = built.slice(1, 3).map((s) => speakableName(s.title, 'another one'));
  return {
    ok: true,
    pending: card,
    say: `Here's an idea for ${MEAL_WORD[meal]}: ${speakableName(top.title, 'this one')}, ${totalsText(top.items)}.${others.length ? ` Other ideas: ${listWords(others, 'or')}.` : ''}`,
  };
}

/**
 * set_fast_protocol: the Fasting screen's protocol chips, by voice. The teen limit is enforced inside
 * setUsualFastProtocol (never over 16 h under 18 or with no age); a running fast keeps its own goal. Undo puts the
 * previous usual back through the same guarded setter.
 */
async function setFastProtocolAction(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  const target = FAST_PROTOCOLS.find((p) => p.id === a.option);
  if (!target) return ask(PLAN_NOTES.fastProtocol);
  const before = await getDefaultProtocol();
  if (before.id === target.id) return { ok: true, say: `${target.label} is already your usual fast.` };
  if (!(await setUsualFastProtocol(target.id, env.profile.age))) return { ok: false, say: ACTION_TEXT.teenFast };
  const running = await getActiveFast();
  return {
    ok: true,
    changed: true,
    say: `${target.label} is now your usual fast.${running ? ' The fast running now keeps its own goal.' : ''}`,
    chip: chip({
      kind: 'health',
      title: `Usual fast ${target.label}`,
      detail: `was ${before.label}`,
      undo: async () => {
        if ((await getDefaultProtocol()).id !== target.id) return false;
        return setUsualFastProtocol(before.id, env.profile.age);
      },
    }),
  };
}

/** set_nutrient_panel: Settings' Hardcore switch (it only shows or hides the full panel on Today), through the store. */
async function setNutrientPanelAction(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  const set = env.setHardcoreMode;
  if (a.on === null || !set) return { ok: false, say: ACTION_TEXT.panelNoSetter };
  const on = a.on;
  if (env.hardcore === on) return { ok: true, say: `The full vitamin and mineral panel is already ${on ? 'on' : 'off'}.` };
  await set(on);
  return {
    ok: true,
    changed: true,
    say: on ? 'The full vitamin and mineral panel is on, on Today.' : 'The full vitamin and mineral panel is off.',
    chip: chip({ kind: 'settings', title: `Nutrient panel ${on ? 'on' : 'off'}`, undo: () => set(!on) }),
  };
}

/**
 * health_sync: the Health Connect card's "Sync now (last 30 days)", only once it is connected (never connect(), which
 * asks for permissions). It imports and exports by the card's own rules, so there is no Undo; the summary is the app's
 * own text, said only when no word in it could answer a question.
 */
async function healthSyncAction(): Promise<ActionOutcome> {
  if (Platform.OS !== 'android') return { ok: false, say: ACTION_TEXT.hcAndroidOnly };
  if ((await hcAvailability()) !== 'available') return { ok: false, say: ACTION_TEXT.hcUnavailable };
  const settings = screenHref('settings');
  if (!(await getHcPrefs()).enabled) {
    return { ok: false, say: ACTION_TEXT.hcNotConnected, chip: settings ? chip({ kind: 'open', title: 'Open Settings', openHref: settings }) : undefined };
  }
  const { summary } = await hcSync(30);
  const clean = summary.replace(/\s+/g, ' ').trim();
  const speakable = clean && !hasLocalIntentPhrase(clean) ? ` ${clean}` : '';
  return {
    ok: true,
    changed: true,
    say: `${ACTION_TEXT.hcSynced}${speakable}`,
    chip: chip({ kind: 'settings', title: 'Health Connect synced', detail: clean || undefined }),
  };
}

async function copyMealsAction(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  // One earlier entry (batch 3): a listed meal- id, or its title. Without either, a whole day or slot as before.
  if (a.targetId?.startsWith('meal-') || a.name) return copyOneMeal(a, env);
  const today = dayKey();
  const from = resolveDay(a.fromDay, today, 'past');
  if (!from) return ask(ACTION_TEXT.copyFrom);
  const to = pickDay(a.day, { prefer: 'future', ahead: 30 });
  if ('error' in to) return to.error;
  if (from === to.day) return ask(ACTION_TEXT.copyTo);
  // Never the Supplements section: copying it would double that day's supplement doses.
  const source = (await getMealsForDay(from)).filter((m) => m.category !== 'supplements' && (!a.meal || m.category === a.meal));
  if (!source.length) return { ok: false, say: `I can't find ${a.meal ? MEAL_WORD[a.meal] : 'any meals'} logged ${onDay(from)}.` };
  const ids = await copyMealsWithIds(from, to.day, { category: a.meal ?? undefined, skipSupplements: true });
  for (const id of ids) env.createdThisTurn?.add(`meal:${id}`);
  const kcal = Math.round(source.reduce((s, m) => s + m.totals.calories, 0));
  const count = `${ids.length} ${ids.length === 1 ? 'meal' : 'meals'}`;
  return {
    ok: true,
    changed: true,
    say: `Copied ${count} from ${dayWord(from)}${to.day === today ? '' : ` to ${dayWord(to.day)}`}, ${kcal} calories.`,
    chip: chip({
      kind: 'food',
      title: `Copied ${count}`,
      detail: `From ${dayWord(from)} to ${dayWord(to.day)} · ${kcal} kcal`,
      undo: async () => {
        for (const id of ids) await deleteMeal(id);
      },
    }),
  };
}

/** How many days back a title is looked for when they name no day ("the chicken bowl again"): today and 13 before. */
const COPY_LOOKBACK_DAYS = 14;

/**
 * "Log yesterday's chicken bowl again" (batch 3): one logged entry, written again at once with exactly its foods (the
 * stored FoodItems, so micros, microSource, usda_query and usda_parts come along and nothing is rebuilt), its title,
 * source and confidence; never its photo. It goes in the slot they said, else its own, on the day they said, else
 * today. Read back with Undo, which deletes the copy only.
 */
async function copyOneMeal(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  const today = dayKey();
  let entry: MealEntry | null;
  if (a.targetId?.startsWith('meal-')) {
    const mealId = idNumber(a.targetId, 'meal-');
    entry = mealId !== null ? await getMealById(mealId) : null;
    if (!entry) return { ok: false, say: ACTION_TEXT.alreadyGone };
  } else {
    const name = a.name ?? '';
    let pool: MealEntry[];
    let span: string;
    if (a.fromDay) {
      const from = resolveDay(a.fromDay, today, 'past');
      if (!from) return ask(ACTION_TEXT.whichDay);
      pool = await getMealsForDay(from);
      span = onDay(from);
    } else {
      pool = await getMealsInRange(addDays(today, -(COPY_LOOKBACK_DAYS - 1)), today);
      span = 'in the last 2 weeks';
    }
    // Newest first: a title logged every day is matched among its latest entries (bestMatch keeps five), and
    // mealByTitle takes the latest of one title logged more than once. Supplement entries stay in the pool so naming
    // one gets the supplement answer below rather than "I can't find it".
    const r = mealByTitle(name, [...pool].reverse());
    if (!r) return { ok: false, say: `I can't find ${speakableName(name, 'that')} logged ${span}.` };
    if (!('entry' in r)) return ask(whichOne(r.candidates.map((c) => c.title)));
    entry = r.entry;
  }
  if (isSupplementEntry(entry)) return { ok: false, say: ACTION_TEXT.copySupplement };
  const to = pickDay(a.day, { prefer: 'future', ahead: 30 });
  if ('error' in to) return to.error;
  const meal: MealCategory = a.meal ?? entry.category;
  const items: FoodItem[] = JSON.parse(JSON.stringify(entry.items));
  const id = await addMeal({
    category: meal,
    title: entry.title,
    items,
    photoUri: null,
    source: entry.source,
    confidence: entry.confidence,
    timestamp: timestampForDay(to.day),
  });
  env.createdThisTurn?.add(`meal:${id}`);
  const kcal = Math.round(sumItems(items).calories);
  return {
    ok: true,
    changed: true,
    say: `Logged ${speakableName(entry.title, 'that meal')} again for ${MEAL_WORD[meal]} ${onDay(to.day)}, ${kcal} calories.`,
    chip: loggedChip(entry.title, kcal, meal, to.day, id),
  };
}

const WATER_UNITS: readonly ActionUnit[] = ['ml', 'l', 'fl_oz', 'oz', 'cup', 'glass'];

async function addWaterAction(a: PlannedAction): Promise<ActionOutcome> {
  // option 'remove' is the Today card's − button: the amount comes off (it is said as a positive number).
  const remove = a.option === 'remove';
  const how = remove ? ACTION_TEXT.waterOffHow : ACTION_TEXT.waterHow;
  if (a.unit !== null && !WATER_UNITS.includes(a.unit)) return ask(how);
  const raw = toMl(a.amount, a.unit, await getWaterCupMl());
  if (raw === null || Math.round(raw) <= 0) return ask(how);
  const ml = Math.round(raw);
  // More than 3 L in one go is far more likely a misheard number than a drink: ask rather than log it. A removal is
  // capped at what the day has instead, so it never needs this.
  if (!remove && ml > 3000) return ask(ACTION_TEXT.waterTooMuch);
  const when = pickDay(a.day);
  if ('error' in when) return when.error;
  const day = when.day;
  const dayText = day === dayKey() ? 'today' : onDay(day);
  const before = await getWater(day);
  if (remove) {
    if (before <= 0) return { ok: false, say: `You haven't logged any water ${dayText}.` };
    // Never more than the day has, so the total can't go below zero and Undo puts back exactly what came off.
    const total = await addWater(day, -Math.min(ml, before));
    const removed = before - total;
    return {
      ok: true,
      changed: true,
      say: `Took ${removed} ml off. That's ${litresText(total)} ${dayText}.`,
      chip: chip({
        kind: 'water',
        title: `Water −${removed} ml`,
        detail: `${fmt(total / 1000, 2)} L ${dayWord(day)}`,
        undo: async () => {
          await addWater(day, removed);
        },
      }),
    };
  }
  const total = await addWater(day, ml);
  // addWater clamps at 0, so undo by what was actually applied.
  const applied = total - before;
  return {
    ok: true,
    changed: true,
    say: `Added ${ml} ml. That's ${litresText(total)} ${dayText}.`,
    chip: chip({
      kind: 'water',
      title: `Water +${ml} ml`,
      detail: `${fmt(total / 1000, 2)} L ${dayWord(day)}`,
      undo: async () => {
        await addWater(day, -applied);
      },
    }),
  };
}

/** "Your supplements give 500 mg of Magnesium…": the screen's check, worded for speech. */
function supplementWarningText(w: SupplementWarning): string {
  const unit = w.unit === 'mg' ? 'milligrams' : w.unit === 'µg' ? 'micrograms' : w.unit;
  return `That puts your supplements over the upper limit for ${w.label} at your age: ${Math.round(w.amount)} ${unit}, against ${w.ul}. Check the dose with a pharmacist or doctor.`;
}

async function logSupplementAction(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  const list = await getSupplements();
  if (!list.length) return { ok: false, say: ACTION_TEXT.noSupplements };
  const suppId = idNumber(a.targetId, 'supp-');
  let s = suppId !== null ? (list.find((x) => x.id === suppId) ?? null) : null;
  if (!s && a.name) {
    const m = bestMatch(a.name, list, (x) => x.name);
    if (m.clear) s = m.best;
    else if (m.candidates.length) return ask(whichOne(m.candidates.map((c) => c.item.name)));
    else return { ok: false, say: `I can't find a supplement called ${speakableName(a.name, 'that')}.` };
  }
  if (!s) return ask(ACTION_TEXT.whichSupplement);
  const n = servingsOf(a, 10);
  if (n === null) return ask(ACTION_TEXT.servings);
  const when = pickDay(a.day);
  if ('error' in when) return when.error;
  const day = when.day;
  const dayItems = async () => (await getMealsForDay(day)).filter((m) => m.category === 'supplements').flatMap((m) => m.items);
  const age = env.profile.age;
  // The Supplements screen's upper-limit check; only warnings this serving newly triggers are said.
  const before = new Set(supplementWarnings(await dayItems(), age).map((w) => w.label));
  const id = await logSupplement(s, day, n);
  env.createdThisTurn?.add(`meal:${id}`);
  const fresh = supplementWarnings(await dayItems(), age).filter((w) => !before.has(w.label));
  const name = speakableName(s.name, 'your supplement');
  const warn = fresh.map(supplementWarningText).join(' ');
  return {
    ok: true,
    changed: true,
    say: `Logged ${n === 1 ? name : `${fmt(n, 2)} servings of ${name}`}${dayTail(day)}.${warn ? ` ${warn}` : ''}`,
    chip: chip({
      kind: 'food',
      title: `Logged ${s.name}`,
      detail: n === 1 ? s.serving || 'Supplement' : `${fmt(n, 2)} servings`,
      undo: () => deleteMeal(id),
    }),
  };
}

/** A saved supplement a request names: its supp- id, else a clear match on its name. */
async function supplementFor(a: PlannedAction): Promise<{ supp: Supplement } | { outcome: ActionOutcome }> {
  const list = await getSupplements();
  if (!list.length) return { outcome: { ok: false, say: ACTION_TEXT.noSupplements } };
  const suppId = idNumber(a.targetId, 'supp-');
  if (suppId !== null) {
    const hit = list.find((x) => x.id === suppId);
    return hit ? { supp: hit } : { outcome: { ok: false, say: ACTION_TEXT.supplementGone } };
  }
  if (!a.name) return { outcome: ask(PLAN_NOTES.supplementWhich) };
  const m = bestMatch(a.name, list, (x) => x.name);
  if (m.clear && m.best) return { supp: m.best };
  if (m.candidates.length) return { outcome: ask(whichOne(m.candidates.map((c) => c.item.name))) };
  return { outcome: { ok: false, say: `I can't find a supplement called ${speakableName(a.name, 'that')}.` } };
}

/** Nutrient names people say -> SUPPLEMENT_NUTRIENTS keys, checked before the fuzzy match. */
const NUTRIENT_ALIASES: Record<string, string> = {
  'vitamin d': 'vitamin_d_ug', 'vitamin d3': 'vitamin_d_ug', 'vit d': 'vitamin_d_ug', d3: 'vitamin_d_ug', 'd 3': 'vitamin_d_ug',
  b12: 'vitamin_b12_ug', 'b 12': 'vitamin_b12_ug', cobalamin: 'vitamin_b12_ug', 'vitamin c': 'vitamin_c_mg', 'vit c': 'vitamin_c_mg',
  'omega 3': 'omega3_g', omega3: 'omega3_g', 'epa dha': 'omega3_g', 'epa and dha': 'omega3_g', 'epa plus dha': 'omega3_g',
  b1: 'thiamin_mg', thiamine: 'thiamin_mg', b2: 'riboflavin_mg', b3: 'niacin_mg', b5: 'pantothenic_mg', 'pantothenic acid': 'pantothenic_mg', b6: 'vitamin_b6_mg',
  'vitamin k2': 'vitamin_k_ug', k2: 'vitamin_k_ug',
};
/** "vitamin <letter>": decided by the letter, never by a fuzzy match ("vitamin B2" must not match "Vitamin A"). */
const VITAMIN_LETTERS: Record<string, string | null> = {
  a: 'vitamin_a_ug', b1: 'thiamin_mg', b2: 'riboflavin_mg', b3: 'niacin_mg', b5: 'pantothenic_mg', b6: 'vitamin_b6_mg',
  b7: null, b9: 'folate_ug', b12: 'vitamin_b12_ug', c: 'vitamin_c_mg', d: 'vitamin_d_ug', d3: 'vitamin_d_ug', e: 'vitamin_e_mg',
  k: 'vitamin_k_ug', k1: 'vitamin_k_ug', k2: 'vitamin_k_ug',
};
const SUPP_UNIT: Record<string, LabelUnit> = {
  mg: 'mg', milligram: 'mg', milligrams: 'mg', mcg: 'mcg', microgram: 'mcg', micrograms: 'mcg', ug: 'mcg', µg: 'mcg',
  g: 'g', gram: 'g', grams: 'g', iu: 'IU', ius: 'IU', 'international unit': 'IU', 'international units': 'IU',
};
const SUPP_AMOUNT_RE = /(\d+(?:\.\d+)?)\s*(mg|milligrams?|mcg|micrograms?|µg|ug|g|grams?|ius?|international units?)\b/i;
const UNIT_SPOKEN: Record<LabelUnit, [string, string]> = {
  mg: ['milligram', 'milligrams'], mcg: ['microgram', 'micrograms'], g: ['gram', 'grams'], IU: ['IU', 'IU'], mcg_DFE: ['microgram', 'micrograms'], mcg_RAE: ['microgram', 'micrograms'],
};
/** An amount as said back: up to 2 decimals, with thousands commas ("1,000", "2.4", "0.9"), never rounded to whole. */
function amountWords(n: number): string {
  const [whole, dec] = String(Number(n.toFixed(2))).split('.');
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}${dec ? `.${dec}` : ''}`;
}

/** The nutrient a spoken label names, or null when the app doesn't track it. */
function nutrientKeyFor(label: string): string | null {
  const vitamin = /^(?:vitamin|vit)\s*([a-z]\d{0,2})$/.exec(label);
  if (vitamin) return VITAMIN_LETTERS[vitamin[1]] ?? null;
  if (NUTRIENT_ALIASES[label]) return NUTRIENT_ALIASES[label];
  if (/^vitamin\b/.test(label)) return null;
  const hit = bestMatch(label, SUPPLEMENT_NUTRIENTS, (n) => n.label);
  return hit.clear && hit.best ? hit.best.key : null;
}

/** The parts of "vitamin D 1,000 IU, zinc 15 mg and B12 500 mcg": one per amount, a name with no amount joined to the next. */
function supplementParts(text: string): string[] {
  const plain = text.replace(/(\d),(\d{3})\b/g, '$1$2'); // "1,000" is one number
  const pieces: string[] = [];
  for (const chunk of plain.split(/[,;\n]/).map((x) => x.trim()).filter(Boolean)) {
    // "and" splits only between two amounts ("zinc 15 mg and B12 500 mcg"), never inside a name ("EPA and DHA 1000 mg").
    const sides = chunk.split(/\band\b/i).map((x) => x.trim());
    if (sides.length > 1 && sides.every((x) => SUPP_AMOUNT_RE.test(x))) pieces.push(...sides);
    else pieces.push(chunk);
  }
  const out: string[] = [];
  let carry = '';
  for (const piece of pieces) {
    if (SUPP_AMOUNT_RE.test(piece)) {
      out.push(`${carry} ${piece}`.trim());
      carry = '';
    } else carry = `${carry} ${piece}`.trim();
  }
  if (carry) out.push(carry);
  return out.slice(0, 12);
}

type SupplementParse =
  | { ok: true; nutrients: Partial<Record<string, number>>; spoken: string[]; serving: string }
  | { ok: false; say: string };

/**
 * edit_supplement add: "vitamin D 1,000 IU, zinc 15 mg" -> app amounts, converted in code (toAppAmount), never by the
 * model. An amount with no nutrient name, or with the supplement's own name ("creatine, 5 grams"), is the serving.
 * Vitamin A and folate are refused: their conversion depends on the form, which only the Supplements screen asks for.
 */
export function parseSupplementText(name: string, text: string): SupplementParse {
  const nutrients: Partial<Record<string, number>> = {};
  const spoken: string[] = [];
  let serving = '';
  const parts = supplementParts(text);
  if (!parts.length) return { ok: false, say: PLAN_NOTES.supplementAmounts };
  for (const part of parts) {
    const m = SUPP_AMOUNT_RE.exec(part);
    if (!m) return { ok: false, say: PLAN_NOTES.supplementAmounts };
    const amount = Number(m[1]);
    const unitKey = m[2].toLowerCase().replace(/\s+/g, ' ');
    const unit = SUPP_UNIT[unitKey] ?? SUPP_UNIT[unitKey.replace(/s$/, '')];
    if (!unit || !(amount > 0)) return { ok: false, say: PLAN_NOTES.supplementAmounts };
    const label = normalizeSpeech(part.replace(m[0], ' ').replace(/\bof\b/g, ' '));
    const key = label ? nutrientKeyFor(label) : null;
    // Only an amount, or the supplement's own name with it: the serving size.
    if (!key && (!label || label === normalizeSpeech(name))) {
      if (unit === 'IU') return { ok: false, say: PLAN_NOTES.supplementAmounts };
      serving = `${amountWords(amount)} ${unit === 'mcg' ? 'µg' : unit}`;
      continue;
    }
    if (key === 'vitamin_a_ug' || key === 'folate_ug' || /\b(folate|folic)\b/.test(label)) return { ok: false, say: ACTION_TEXT.supplementScreen };
    if (!key) return { ok: false, say: `I can't track ${speakableName(label, 'that')} as a nutrient yet. You can enter it on the Supplements screen.` };
    const def = SUPPLEMENT_NUTRIENTS.find((n) => n.key === key);
    if (!def) return { ok: false, say: PLAN_NOTES.supplementAmounts };
    const appAmount = toAppAmount(def.key, amount, unit);
    if (appAmount === null) return { ok: false, say: PLAN_NOTES.supplementAmounts };
    nutrients[def.key] = (nutrients[def.key] ?? 0) + appAmount;
    const nutrientName = def.label.split(' (')[0].replace(/^Vitamin /, 'vitamin ').replace(/^(?!vitamin )(\w)/, (c) => c.toLowerCase());
    spoken.push(`${nutrientName} ${amountWords(amount)} ${UNIT_SPOKEN[unit][amount === 1 ? 0 : 1]}`);
  }
  if (!spoken.length && !serving) return { ok: false, say: PLAN_NOTES.supplementAmounts };
  return { ok: true, nutrients, spoken, serving };
}

/** edit_supplement: switch "log every day", delete (asks first), or add one from amounts they said (asks first). */
async function editSupplementAction(a: PlannedAction): Promise<ActionOutcome> {
  if (a.option === 'add') {
    const name = (a.name ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (!name) return ask(PLAN_NOTES.supplementWhich);
    const saved = await getSupplements();
    const same = saved.find((x) => normalizeSpeech(x.name) === normalizeSpeech(name));
    if (same) return { ok: false, say: `You already have ${speakableName(same.name, 'that supplement')} saved.` };
    const parsed = parseSupplementText(name, a.text ?? '');
    if (!parsed.ok) return { ok: false, say: parsed.say };
    const title = name[0].toUpperCase() + name.slice(1);
    const spokenName = speakableName(title, 'that supplement');
    const what = parsed.spoken.length ? `with ${listWords(parsed.spoken)}` : `, ${parsed.serving} a serving`;
    const confirm: PendingConfirm = {
      kind: 'confirm',
      id: newId('confirm'),
      question: `Save ${spokenName} as a supplement ${what}?`.replace(' ,', ','),
      askedTurn: 0,
      promptSpokenAt: 0,
      run: async () => {
        if ((await getSupplements()).some((x) => normalizeSpeech(x.name) === normalizeSpeech(title))) {
          return { ok: false, clearPending: true, say: `You already have ${spokenName} saved.` };
        }
        const item = supplementItem(title, parsed.nutrients as Parameters<typeof supplementItem>[1]);
        const id = await saveSupplement({ name: title, serving: parsed.serving || '1 serving', item, daily: false });
        const row = await getSupplementRow(id);
        return {
          ok: true,
          clearPending: true,
          changed: true,
          say: `Saved ${spokenName}. It's on your Supplements screen.`,
          chip: chip({
            kind: 'food',
            title: `New supplement ${title}`,
            detail: parsed.spoken.join(', ') || parsed.serving,
            undo: async () => {
              const cur = await getSupplementRow(id);
              if (!cur || !row || cur.name !== row.name || cur.item !== row.item || cur.daily !== row.daily) return false;
              await deleteSupplement(id);
              return true;
            },
          }),
        };
      },
    };
    return { ok: true, pending: confirm };
  }
  const found = await supplementFor(a);
  if ('outcome' in found) return found.outcome;
  const supp = found.supp;
  const name = speakableName(supp.name, 'that supplement');
  if (a.option === 'delete') {
    const row = await getSupplementRow(supp.id);
    if (!row) return { ok: false, say: ACTION_TEXT.supplementGone };
    const confirm: PendingConfirm = {
      kind: 'confirm',
      id: newId('confirm'),
      question: `Delete the ${name} supplement? What you logged stays in your log.`,
      askedTurn: 0,
      promptSpokenAt: 0,
      run: async () => {
        const cur = await getSupplementRow(row.id);
        if (!cur) return { ok: false, clearPending: true, say: ACTION_TEXT.supplementGone };
        if (cur.name !== row.name || cur.item !== row.item || cur.serving !== row.serving || cur.daily !== row.daily) {
          return { ok: false, clearPending: true, say: ACTION_TEXT.supplementChanged };
        }
        await deleteSupplement(row.id);
        return {
          ok: true,
          clearPending: true,
          changed: true,
          say: `Deleted the ${name} supplement.`,
          chip: chip({ kind: 'food', title: `Deleted ${row.name}`, detail: row.serving || 'Supplement', undo: () => restoreSupplementRow(row) }),
        };
      },
    };
    return { ok: true, pending: confirm };
  }
  const daily = a.option === 'daily_on';
  if (supp.daily === daily) return { ok: true, say: `${name} ${daily ? 'already logs every day' : "isn't set to log every day"}.` };
  await setSupplementDaily(supp.id, daily);
  return {
    ok: true,
    changed: true,
    say: daily ? `${name} will log every day.` : `${name} won't log every day any more.`,
    chip: chip({
      kind: 'food',
      title: `${supp.name}: ${daily ? 'every day' : 'not daily'}`,
      undo: async () => {
        const cur = (await getSupplements()).find((x) => x.id === supp.id);
        if (!cur || cur.daily !== daily) return false;
        await setSupplementDaily(supp.id, !daily);
        return true;
      },
    }),
  };
}

/** Autolog weekdays run 0 = Sunday (logging.ts); the voice days 1 = Monday … 7 = Sunday. */
const JS_DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
function autologDaysWords(weekdays: readonly number[]): string {
  const key = [...weekdays].sort((x, y) => x - y).join(',');
  if (key === '0,1,2,3,4,5,6') return 'every day';
  if (key === '1,2,3,4,5') return 'on weekdays';
  if (key === '0,6') return 'on weekends';
  return `on ${listWords([...weekdays].sort((x, y) => ((x + 6) % 7) - ((y + 6) % 7)).map((d) => `${JS_DAY_NAMES[d]}s`))}`;
}
const sameRules = (x: readonly AutologRule[], y: readonly AutologRule[]) => JSON.stringify(x) === JSON.stringify(y);

/**
 * set_autolog: the Saved panel's repeat icon. Switching one on asks first (it logs a meal every day with no review);
 * switching off runs at once. Undo restores the rules exactly as they were, while nothing changed them since.
 */
async function setAutologAction(a: PlannedAction): Promise<ActionOutcome> {
  const saved = await getSavedMeals();
  if (!saved.length) return { ok: false, say: ACTION_TEXT.noSavedMeals };
  const sid = idNumber(a.targetId, 'saved-');
  let meal: SavedMeal | null = sid !== null ? (saved.find((x) => x.id === sid) ?? null) : null;
  if (!meal && a.name) {
    const m = bestMatch(a.name, saved, (x) => x.name);
    if (m.clear && m.best) meal = m.best;
    else if (m.candidates.length) return ask(whichOne(m.candidates.map((c) => c.item.name)));
    else return { ok: false, say: `I can't find a saved meal called ${speakableName(a.name, 'that')}.` };
  }
  if (!meal) return ask(ACTION_TEXT.autologWhich);
  const target = meal;
  const name = speakableName(target.name, 'that meal');
  const state = await getAutolog();
  const before = state.rules.map((r) => ({ ...r, weekdays: [...r.weekdays] }));
  const existing = before.find((r) => r.savedMealId === target.id) ?? null;
  if (a.on === false) {
    if (!existing) return { ok: false, say: `${name} isn't set to log automatically.` };
    const next = before.filter((r) => r.savedMealId !== target.id);
    await setAutologRules(next);
    return {
      ok: true,
      changed: true,
      say: `${name} won't log automatically any more.`,
      chip: chip({
        kind: 'food',
        title: `Auto-log off: ${target.name}`,
        undo: async () => {
          if (!sameRules((await getAutolog()).rules, next)) return false;
          await setAutologRules(before);
          return true;
        },
      }),
    };
  }
  const category: MealCategory = a.meal ?? (MEAL_CATEGORIES.includes(target.defaultCategory) ? target.defaultCategory : 'breakfast');
  const parsed = a.days != null ? parseWeekdays(a.days) : [];
  const voiceDays = parsed && parsed.length ? parsed : [1, 2, 3, 4, 5, 6, 7];
  const weekdays = voiceDays.map((d) => d % 7).sort((x, y) => x - y);
  const rule: AutologRule = { savedMealId: target.id, category, weekdays };
  const when = autologDaysWords(weekdays);
  const startsTomorrow = state.lastRunDay === dayKey();
  const confirm: PendingConfirm = {
    kind: 'confirm',
    id: newId('confirm'),
    question: `Log ${name} at ${MEAL_WORD[category]} automatically ${when}?`,
    askedTurn: 0,
    promptSpokenAt: 0,
    run: async () => {
      const cur = await getAutolog();
      if (!sameRules(cur.rules, before)) return { ok: false, clearPending: true, say: ACTION_TEXT.autologChanged };
      const next = [...before.filter((r) => r.savedMealId !== target.id), rule];
      await setAutologRules(next);
      return {
        ok: true,
        clearPending: true,
        changed: true,
        say: `${name} will log at ${MEAL_WORD[category]} automatically ${when}${startsTomorrow ? ', starting tomorrow' : ''}.`,
        chip: chip({
          kind: 'food',
          title: `Auto-log ${target.name}`,
          detail: `${CATEGORY_LABEL[category]} · ${when}`,
          undo: async () => {
            if (!sameRules((await getAutolog()).rules, next)) return false;
            await setAutologRules(before);
            return true;
          },
        }),
      };
    },
  };
  return { ok: true, pending: confirm };
}

/** create_tracker: Trackers → New tracker, by voice. One that already exists is said, never added or undone. */
async function createTrackerAction(a: PlannedAction): Promise<ActionOutcome> {
  const raw = (a.name ?? '').replace(/\s+/g, ' ').trim().slice(0, 40);
  if (!raw) return ask(PLAN_NOTES.trackerName);
  const label = raw[0].toUpperCase() + raw.slice(1);
  const unit = (a.text ?? '').replace(/\s+/g, ' ').trim().slice(0, 20);
  const existing = (await allTrackers()).find((d) => normalizeSpeech(d.label) === normalizeSpeech(label));
  if (existing) return { ok: true, say: `You already have a ${speakableName(existing.label, 'that')} tracker.` };
  const id = await addCustomTracker(label, unit);
  const spokenUnit = unit ? speakableName(unit, '') : '';
  return {
    ok: true,
    changed: true,
    say: `Made a ${speakableName(label, 'new')} tracker${spokenUnit ? ` in ${spokenUnit}` : ''}.`,
    chip: chip({
      kind: 'health',
      title: `New tracker ${label}`,
      detail: unit || undefined,
      // deleteCustomTracker also deletes the tracker's readings, so a tracker with any is left.
      undo: async () => {
        if (await trackerHasEntries(id)) return false;
        await deleteCustomTracker(id);
        return true;
      },
    }),
  };
}

async function deleteMealAction(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  const when = pickDay(a.day, { ahead: 30 });
  if ('error' in when) return when.error;
  let meal: MealEntry | null = null;
  const mealId = idNumber(a.targetId, 'meal-');
  if (mealId !== null) {
    // A listed id was in CONTEXT before this turn began, so it is never a meal this turn created.
    meal = await getMealById(mealId);
  } else {
    // Never a meal this turn's plan just logged: the delete runs last, so "yes, and delete my earlier toast" would
    // otherwise delete the card just saved.
    const created = env.createdThisTurn;
    const meals = (await getMealsForDay(when.day)).filter((m) => !created?.has(`meal:${m.id}`));
    if (a.name) {
      // The same title logged twice ("Coffee") means the latest one, checked before bestMatch's `clear` (an exact
      // title scores 1 twice, which `clear` would take as the earlier entry).
      const r = mealByTitle(a.name, meals);
      if (!r) return { ok: false, say: `I can't find ${speakableName(a.name, 'that')} ${onDay(when.day)}.` };
      if ('entry' in r) meal = r.entry;
      else return ask(whichOne(r.candidates.map((c) => c.title)));
    } else {
      // The latest meal by time, leaving supplements out ("delete the last thing I ate" never means a vitamin).
      const food = meals.filter((x) => x.category !== 'supplements');
      meal = food[food.length - 1] ?? null;
    }
  }
  if (!meal) return { ok: false, say: `I can't find a meal logged ${onDay(when.day)}.` };
  const target = meal;
  const kcal = Math.round(target.totals.calories);
  const question = `Delete ${speakableName(target.title, 'this meal')}, ${kcal} calories, from ${dayWord(target.day)}?`;
  const confirm: PendingConfirm = {
    kind: 'confirm',
    id: newId('confirm'),
    question,
    askedTurn: 0,
    promptSpokenAt: 0,
    run: async () => {
      const snap = await getMealById(target.id);
      if (!snap) return { ok: false, clearPending: true, say: ACTION_TEXT.alreadyGone };
      await deleteMeal(snap.id);
      return {
        ok: true,
        clearPending: true,
        changed: true,
        say: `Deleted ${speakableName(snap.title, 'it')}.`,
        chip: chip({
          kind: 'food',
          title: `Deleted ${snap.title}`,
          detail: `${Math.round(snap.totals.calories)} kcal · ${CATEGORY_LABEL[snap.category]}`,
          // The exact row back with its id (deleteMeal has no trash), so the meal's earlier "Logged …" chip still
          // points at it; false once that id is back already.
          undo: () => restoreMeal(snap),
        }),
      };
    },
  };
  // The controller asks the question (pendingQuestion) and says when it replaced a waiting card.
  return { ok: true, pending: confirm };
}

/* ------------------------------------------------------------------ changing and keeping logged meals */

/**
 * "Which meal: lunch or dinner?" over at most 3 logged meals: their slots when those differ, else their titles, else
 * title and clock. A choice question (an at-once action never asks yes or no).
 */
export function whichMeal(entries: readonly Pick<MealEntry, 'category' | 'title' | 'timestamp'>[]): string {
  const list = entries.slice(0, 3);
  const differ = (xs: string[]) => new Set(xs.map((x) => normalizeSpeech(x))).size === xs.length;
  const slots = list.map((e) => MEAL_WORD[e.category]);
  const titles = list.map((e) => e.title);
  const labels = differ(slots) ? slots : differ(titles) ? titles : list.map((e) => `${e.title} at ${clockOf(e.timestamp)}`);
  return `Which meal: ${listWords(labels.map((l) => speakableName(l, 'that one')), 'or')}?`;
}

/**
 * edit_meal's "which food" as a statement asking for food and grams together: a bare "the rice" carries no grams, so
 * normalisePlan would drop the amount and a second round would follow (BATCH1.md 4.2, revision 2).
 */
export function editFoodChoice(names: readonly string[], title: string): string {
  const list = speakableNames(names);
  if (!list.length) return ACTION_TEXT.gramsHow;
  return `That could be ${listWords(list, 'or')} in ${speakableName(title, 'that meal')}. Say the food with the new amount, like ${list[0]}, 300 grams.`;
}

/** The new saved meal's name as said: a leading "my", "the", "a" or "an" off, the first letter capitalised, at most 60 characters. */
export function savedMealName(text: string | null): string | null {
  const t = (text ?? '').trim().replace(/^(my|the|a|an)\s+/i, '').trim();
  return t ? (t[0].toUpperCase() + t.slice(1)).slice(0, 60).trim() : null;
}

/** The days a logged meal is looked for on: the day they said, else today and the day Today shows. Null: unreadable. */
function loggedDays(fromDay: string | null, env: ActionEnv): string[] | null {
  const today = dayKey();
  if (!fromDay) return [...new Set([today, env.getViewedDay()])];
  const day = resolveDay(fromDay, today, 'past');
  return day ? [day] : null;
}

/** Those days' meals, supplement entries left out (also one moved into a food slot). */
async function foodEntries(days: readonly string[]): Promise<MealEntry[]> {
  return (await Promise.all(days.map((d) => getMealsForDay(d)))).flat().filter((e) => !isSupplementEntry(e));
}

/** A logged meal by its title: a clear match, or the latest of one title logged more than once (deleteMealAction's rule). */
function mealByTitle(name: string, entries: readonly MealEntry[]): { entry: MealEntry } | { candidates: MealEntry[] } | null {
  const m = bestMatch(name, entries, (e) => e.title);
  if (!m.candidates.length) return null;
  // Checked before bestMatch's `clear`: an exact title logged twice scores 1 twice, which `clear` accepts as the first
  // (the earlier one, since the day's meals come oldest first).
  const same = sameLabelTop(m, (e) => e.title);
  if (same) return { entry: [...same].sort((x, y) => y.timestamp - x.timestamp)[0] };
  if (m.clear && m.best) return { entry: m.best };
  return { candidates: m.candidates.map((c) => c.item) };
}

/** Stored fields an edit's Undo compares: anything else changed since means it was edited, moved or replaced. */
const sameMeal = (x: MealEntry, y: MealEntry) =>
  x.category === y.category && x.title === y.title && x.timestamp === y.timestamp && x.day === y.day && JSON.stringify(x.items) === JSON.stringify(y.items);

/** The logged meal edit_meal means: a listed id, its title, or the only meal with that food in it. */
async function findEditEntry(a: PlannedAction, env: ActionEnv): Promise<{ meal: MealEntry } | { outcome: ActionOutcome }> {
  const mealId = idNumber(a.targetId, 'meal-');
  if (mealId !== null) {
    const meal = await getMealById(mealId);
    return meal ? { meal } : { outcome: { ok: false, say: ACTION_TEXT.alreadyGone } };
  }
  const days = loggedDays(a.fromDay, env);
  if (!days) return { outcome: ask(ACTION_TEXT.whichDay) };
  const entries = await foodEntries(days);
  if (a.name) {
    const m = mealByTitle(a.name, entries);
    if (m && 'entry' in m) return { meal: m.entry };
    if (m) return { outcome: ask(whichMeal(m.candidates)) };
  }
  // No meal by that title: the food inside it ("change the rice to 300 grams").
  const q = a.text ?? a.name;
  if (!q) return { outcome: ask(ACTION_TEXT.editWhich) };
  const hits = entries.filter((e) => e.items.some((i) => nameScore(q, i.name) >= 0.6));
  if (hits.length === 1) return { meal: hits[0] };
  if (hits.length > 1) return { outcome: ask(whichMeal(hits)) };
  return { outcome: { ok: false, say: `I can't find ${speakableName(q, 'that')} in a meal logged ${onDay(days[0])}.` } };
}

/**
 * The food in a meal an edit is about: the one named, or the only one. Otherwise a statement asking for it again
 * (`choice`: the grams edit asks for the food with its new amount; remove_item and move_item ask in their own words).
 */
function editItemIndex(
  text: string | null,
  meal: MealEntry,
  choice: (names: readonly string[], title: string) => string = editFoodChoice,
): { index: number } | { outcome: ActionOutcome } {
  const rows = meal.items.map((item, index) => ({ item, index }));
  if (text) {
    const m = bestMatch(text, rows, (r) => r.item.name);
    if (m.clear && m.best) return { index: m.best.index };
    if (m.candidates.length) return { outcome: { ok: false, say: choice(m.candidates.map((c) => c.item.item.name), meal.title) } };
    return { outcome: { ok: false, say: `I can't find ${speakableName(text, 'that')} in ${speakableName(meal.title, 'that meal')}.` } };
  }
  if (rows.length === 1) return { index: 0 };
  return { outcome: { ok: false, say: choice(meal.items.map((i) => i.name), meal.title) } };
}

/** remove_item's "which food": a statement asking for the whole thing again (a bare "the toast" names no meal). */
export function removeFoodChoice(names: readonly string[], title: string): string {
  const list = speakableNames(names);
  if (!list.length) return ACTION_TEXT.removeWhich;
  const T = speakableName(title, 'that meal');
  return `That could be ${listWords(list, 'or')} in ${T}. Say which one to take out, like take ${list[0]} out of ${T}.`;
}

/** move_item's "which food": a statement asking for the food and where it goes together. */
export function moveFoodChoice(names: readonly string[], title: string): string {
  const list = speakableNames(names);
  if (!list.length) return ACTION_TEXT.moveWhere;
  return `That could be ${listWords(list, 'or')} in ${speakableName(title, 'that meal')}. Say which one and where it goes, like move ${list[0]} to snacks.`;
}

/** Where edit_meal puts a meal (or move_item one food): the slot, day and time said, each defaulting to the entry's own. */
interface MealPlace {
  category: MealCategory;
  day: string;
  ts: number;
  slotChanged: boolean;
  dayChanged: boolean;
  timeChanged: boolean;
}

/** The place said for a logged entry: a new day keeps its clock (as the WhenPicker's day arrows do); a time sets it. */
function mealPlace(a: PlannedAction, snap: MealEntry): MealPlace | { error: ActionOutcome } {
  const category: MealCategory = a.meal ?? snap.category;
  let day = snap.day;
  let ts = snap.timestamp;
  if (a.day) {
    const when = pickDay(a.day, { ahead: 30 });
    if ('error' in when) return { error: when.error };
    if (when.day !== snap.day) {
      day = when.day;
      const was = new Date(snap.timestamp);
      const [y, m, d] = day.split('-').map(Number);
      ts = new Date(y, m - 1, d, was.getHours(), was.getMinutes(), was.getSeconds(), was.getMilliseconds()).getTime();
    }
  }
  let timeChanged = false;
  if (a.time !== null) {
    const minutes = parseClock(a.time);
    if (minutes === null) return { error: ask(ACTION_TEXT.whatTime) };
    if (minutes !== minuteOf(snap.timestamp)) {
      const [y, m, d] = day.split('-').map(Number);
      ts = new Date(y, m - 1, d, Math.floor(minutes / 60), minutes % 60, 0, 0).getTime();
      timeChanged = true;
    }
  }
  return { category, day, ts, slotChanged: category !== snap.category, dayChanged: day !== snap.day, timeChanged };
}

/** "to dinner tomorrow at 7 pm", "to tomorrow", "to 7 pm": where a move put it, for the read-back. */
function movedTo(p: MealPlace): string {
  const clock = clockOf(p.ts);
  const at = p.timeChanged ? ` at ${clock}` : '';
  if (p.slotChanged) return `to ${MEAL_WORD[p.category]}${p.dayChanged ? ` ${onDay(p.day)}` : ''}${at}`;
  return p.dayChanged ? `to ${dayWord(p.day)}${at}` : `to ${clock}`;
}

/**
 * Change a logged meal at once (BATCH1.md 4.2): one food's grams (scaled exactly like the review card's gram field), its
 * slot, its day (the clock kept, as the WhenPicker's day arrows do) or its time. The title never changes. Read back with
 * Undo, which writes the exact snapshot back while the meal is still as this left it. Options (batch 3): servings,
 * remove_item (asks first) and move_item.
 */
async function editMealAction(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  if (a.option === 'servings') return editServingsAction(a, env);
  if (a.option === 'remove_item') return removeItemAction(a, env);
  if (a.option === 'move_item') return moveItemAction(a, env);
  const found = await findEditEntry(a, env);
  if ('outcome' in found) return found.outcome;
  if (isSupplementEntry(found.meal)) return { ok: false, say: ACTION_TEXT.editSupplement };
  const snap: MealEntry = JSON.parse(JSON.stringify(found.meal));
  const items: FoodItem[] = JSON.parse(JSON.stringify(found.meal.items));
  const T = speakableName(snap.title, 'it');

  let grams: { old: FoodItem; newG: number } | null = null;
  if (a.amount !== null) {
    const g = toGrams(a.amount, a.unit);
    if (g === null) return ask(ACTION_TEXT.gramsHow);
    const newG = Math.round(g * 10) / 10;
    if (newG < 1) return ask(ACTION_TEXT.gramsHow);
    if (newG > 3000) return ask(ACTION_TEXT.gramsTooMuch);
    const pick = editItemIndex(a.text, snap);
    if ('outcome' in pick) return pick.outcome;
    const old = snap.items[pick.index];
    if (!(old.estimated_grams > 0)) return { ok: false, say: `${speakableName(old.name, 'That food')} doesn't have a gram amount, so I can't scale it.` };
    if (newG !== old.estimated_grams) {
      // review.tsx's setGrams, exactly: scaled from the item as logged, the name and the typed grams kept.
      items[pick.index] = { ...scaleItem(old, newG / old.estimated_grams), name: old.name, estimated_grams: newG };
      grams = { old, newG };
    }
  }

  const place = mealPlace(a, snap);
  if ('error' in place) return place.error;
  const { category, day: newDay, ts, slotChanged, dayChanged, timeChanged } = place;
  if (!grams && !slotChanged && !dayChanged && !timeChanged) return { ok: false, say: `That's how ${T} is logged already.` };

  // The review card's save; then the stored form, which the Undo compares against (ensureMicros may rewrite items).
  await updateMeal(snap.id, { category, title: snap.title, items, timestamp: dayChanged || timeChanged ? ts : undefined });
  const after = await getMealById(snap.id);
  if (!after) return { ok: false, say: ACTION_TEXT.alreadyGone };

  const kcal = Math.round(after.totals.calories);
  const clock = clockOf(ts);
  const where = movedTo(place);
  const moved = slotChanged || dayChanged || timeChanged;
  let say: string;
  if (grams) {
    const change = `Changed ${speakableName(grams.old.name, 'it')} in ${T} from ${fmt(grams.old.estimated_grams)} to ${fmt(grams.newG)} grams`;
    say = `${change}${moved ? ` and moved it ${where}` : ''}. It's ${kcal} calories now.`;
  } else say = `Moved ${T} ${where}.`;
  const detail = [
    grams ? `${grams.old.name} ${fmt(grams.old.estimated_grams)} g → ${fmt(grams.newG)} g` : null,
    `${kcal} kcal`,
    slotChanged ? CATEGORY_LABEL[category] : null,
    dayChanged || timeChanged ? `${dayWord(newDay)} ${clock}` : null,
  ]
    .filter((x): x is string => !!x)
    .join(' · ');
  return {
    ok: true,
    changed: true,
    say,
    chip: chip({
      kind: 'food',
      title: `Changed ${snap.title}`,
      detail,
      undo: async () => {
        const cur = await getMealById(snap.id);
        // Edited, moved or deleted since: left alone.
        if (!cur || !sameMeal(cur, after)) return false;
        // A raw write of the snapshot (no ensureMicros, no recomputed totals); false if the row is gone.
        return restoreMealFields(snap);
      },
    }),
  };
}

/** logSaved's labels at other than 1 serving: a recipe's title "Chili (1.5 servings)", a saved meal's items "1.5 × Toast". */
const SERVINGS_SUFFIX = /\s*\((\d+(?:\.\d+)?) servings?\)$/i;
const SERVINGS_PREFIX = /^(\d+(?:\.\d+)?) × /;

/** The servings a logged entry holds (edit_meal servings' "current servings"). */
interface HeldServings {
  k: number;
  /** The saved meal's or recipe's name it was logged from, or the food a "2 × Oats" title names; null when that can't
   *  be told (k is then 1). */
  base: string | null;
  kind: 'saved' | 'recipe' | 'title' | null;
  /** Its labels are logSaved's for k servings, so they are written again for the new servings. */
  labelled: boolean;
}

/**
 * BATCH3.md's rule: a saved meal or recipe named as the entry's title (trimmed, any case; a recipe's servings suffix
 * off) whose per-serving grams times k come within 3% of the entry's grams, for k a multiple of 0.25 or the servings
 * its labels name (a weight logged by log_saved, like 0.83); else the count its own labels name (a recipe's suffix, the
 * items' "n × ", a "2 × Oats" title), when nothing confirms them any more; otherwise 1.
 */
function heldServings(entry: MealEntry, saved: readonly SavedMeal[], recipes: readonly Recipe[]): HeldServings {
  const total = gramsIn(entry.items);
  const key = (s: string) => s.trim().toLowerCase();
  const fits = (k: number, per: number) => k > 0 && Math.abs(total - k * per) <= 0.03 * k * per;
  const grid = (per: number) => {
    const k = Math.round((total / per) * 4) / 4;
    return k >= 0.25 && fits(k, per) ? k : null;
  };
  const title = entry.title.trim();
  const meal = saved.find((s) => key(s.name) === key(title));
  const mealPer = meal ? gramsIn(meal.items) : 0;
  if (meal && mealPer > 0) {
    const nums = entry.items.map((it) => SERVINGS_PREFIX.exec(it.name)?.[1] ?? null);
    const first = nums[0] ?? null;
    const named = first !== null && nums.every((x) => x !== null && Number(x) === Number(first)) ? Number(first) : null;
    const k = named !== null && fits(named, mealPer) ? named : grid(mealPer);
    if (k !== null) return { k, base: meal.name, kind: 'saved', labelled: named !== null ? named === k : k === 1 && nums.every((x) => x === null) };
  }
  const suffix = SERVINGS_SUFFIX.exec(title);
  const base = suffix ? title.slice(0, suffix.index) : title;
  const recipe = recipes.find((r) => key(r.name) === key(base));
  const recipePer = recipe ? gramsIn(recipe.items) / (recipe.servings > 0 ? recipe.servings : 1) : 0;
  if (recipe && recipePer > 0) {
    const named = suffix ? Number(suffix[1]) : null;
    const k = named !== null && fits(named, recipePer) ? named : grid(recipePer);
    if (k !== null) return { k, base: recipe.name, kind: 'recipe', labelled: named !== null ? named === k : k === 1 };
  }
  // logSaved's labels whose saved meal or recipe can't confirm them any more (deleted, renamed or edited since): the
  // labels still say what the entry holds. A recipe's title suffix, then the same "n × " on every item's name.
  if (suffix && Number(suffix[1]) > 0) {
    return { k: Number(suffix[1]), base: base.trim() || null, kind: 'recipe', labelled: true };
  }
  const counts = entry.items.map((it) => SERVINGS_PREFIX.exec(it.name)?.[1] ?? null);
  const each = counts[0] ?? null;
  if (each !== null && Number(each) > 0 && counts.every((x) => x !== null && Number(x) === Number(each))) {
    return { k: Number(each), base: title || null, kind: 'saved', labelled: true };
  }
  // A recent food or a menu item logged at n servings: "2 × Oats" (logRecent, the menu card and menus panel; their item
  // names stay bare). The title's count is what the entry holds.
  const prefix = SERVINGS_PREFIX.exec(title);
  if (prefix && Number(prefix[1]) > 0) {
    return { k: Number(prefix[1]), base: title.slice(prefix[0].length).trim() || null, kind: 'title', labelled: true };
  }
  return { k: 1, base: null, kind: null, labelled: false };
}

const servingsWords = (n: number) => `${fmt(n, 2)} ${n === 1 ? 'serving' : 'servings'}`;

/**
 * edit_meal option servings ("I had 2 servings of the chili", batch 3): every item scaled with scaleItem by new ÷
 * current servings, the id kept. logSaved's labels for the servings follow along (the recipe's title, the saved meal's
 * "2 × " names); other titles and names stay. Undo writes the exact old entry back while it is as this left it.
 */
async function editServingsAction(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  const n = a.amount;
  if (n === null || (a.unit !== null && a.unit !== 'serving') || !(n >= 0.25 && n <= 10)) return ask(ACTION_TEXT.servingsHow);
  const found = await findEditEntry(a, env);
  if ('outcome' in found) return found.outcome;
  if (isSupplementEntry(found.meal)) return { ok: false, say: ACTION_TEXT.editSupplement };
  const snap: MealEntry = JSON.parse(JSON.stringify(found.meal));
  const [saved, recipes] = await Promise.all([getSavedMeals(), getRecipes()]);
  const held = heldServings(snap, saved, recipes);
  const T = speakableName(held.base ?? snap.title, 'That meal');
  if (Math.abs(n - held.k) < 1e-9) return { ok: false, say: `${T} is logged as ${servingsWords(n)} already.` };
  let items = snap.items.map((it) => scaleItem(it, n / held.k));
  let title = snap.title;
  if (held.labelled && held.base !== null && held.kind === 'recipe') title = n === 1 ? held.base : `${held.base} (${fmt(n, 2)} servings)`;
  if (held.kind === 'title' && held.base !== null) title = n === 1 ? held.base : `${fmt(n, 2)} × ${held.base}`;
  if (held.labelled && held.kind === 'saved') {
    items = items.map((it) => {
      const bare = it.name.replace(SERVINGS_PREFIX, '');
      return { ...it, name: n === 1 ? bare : `${fmt(n, 2)} × ${bare}` };
    });
  }
  await updateMeal(snap.id, { category: snap.category, title, items });
  // The stored form, which the Undo compares against (ensureMicros may rewrite items).
  const after = await getMealById(snap.id);
  if (!after) return { ok: false, say: ACTION_TEXT.alreadyGone };
  const kcal = Math.round(after.totals.calories);
  return {
    ok: true,
    changed: true,
    say: `${T} is now ${servingsWords(n)}, ${kcal} calories.`,
    chip: chip({
      kind: 'food',
      title: `Changed ${snap.title}`,
      detail: `${fmt(held.k, 2)} → ${fmt(n, 2)} servings · ${kcal} kcal`,
      undo: async () => {
        const cur = await getMealById(snap.id);
        if (!cur || !sameMeal(cur, after)) return false;
        return restoreMealFields(snap);
      },
    }),
  };
}

/**
 * edit_meal option remove_item ("take the toast out of my breakfast", batch 3): asks first, then writes the entry
 * again without that food. The only food in an entry is never taken out (that is deleting the meal). Undo writes the
 * exact old entry back while it is as this left it; a meal changed between the question and the yes is left.
 */
async function removeItemAction(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  if (!a.text) return ask(ACTION_TEXT.removeWhich);
  const found = await findEditEntry(a, env);
  if ('outcome' in found) return found.outcome;
  if (isSupplementEntry(found.meal)) return { ok: false, say: ACTION_TEXT.editSupplement };
  const snap: MealEntry = JSON.parse(JSON.stringify(found.meal));
  const pick = editItemIndex(a.text, snap, removeFoodChoice);
  if ('outcome' in pick) return pick.outcome;
  const T = speakableName(snap.title, 'that meal');
  if (snap.items.length === 1) return { ok: false, say: `It's the only food in ${T}. To take it out, delete the whole meal.` };
  const item = snap.items[pick.index];
  const I = speakableName(item.name, 'that food');
  const confirm: PendingConfirm = {
    kind: 'confirm',
    id: newId('confirm'),
    question: `Take ${I} out of ${T}, ${dayWord(snap.day)}?`,
    askedTurn: 0,
    promptSpokenAt: 0,
    run: async () => {
      const cur = await getMealById(snap.id);
      if (!cur) return { ok: false, clearPending: true, say: ACTION_TEXT.alreadyGone };
      if (!sameMeal(cur, snap)) return { ok: false, clearPending: true, say: ACTION_TEXT.mealChanged };
      await updateMeal(cur.id, { category: cur.category, title: cur.title, items: cur.items.filter((_, i) => i !== pick.index) });
      const after = await getMealById(cur.id);
      if (!after) return { ok: false, clearPending: true, say: ACTION_TEXT.alreadyGone };
      const kcal = Math.round(after.totals.calories);
      return {
        ok: true,
        clearPending: true,
        changed: true,
        say: `Removed ${I} from ${T}. It's ${kcal} calories now.`,
        chip: chip({
          kind: 'food',
          title: `Removed ${item.name} from ${snap.title}`,
          detail: `${kcal} kcal · ${CATEGORY_LABEL[cur.category]}`,
          undo: async () => {
            const now = await getMealById(cur.id);
            if (!now || !sameMeal(now, after)) return false;
            return restoreMealFields(cur);
          },
        }),
      };
    },
  };
  return { ok: true, pending: confirm };
}

/**
 * edit_meal option move_item ("move the coffee to snacks", batch 3): that one food becomes its own entry (titled with
 * its name, the same source and confidence, no photo) in the slot, day and time said, each defaulting to the entry's
 * own, and the entry is written again without it. The only food moves the whole entry instead. Undo deletes the new
 * entry and writes the old one back, only while both are as this left them.
 */
async function moveItemAction(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  if (!a.text || (!a.meal && !a.day && a.time === null)) return ask(ACTION_TEXT.moveWhere);
  const found = await findEditEntry(a, env);
  if ('outcome' in found) return found.outcome;
  if (isSupplementEntry(found.meal)) return { ok: false, say: ACTION_TEXT.editSupplement };
  const snap: MealEntry = JSON.parse(JSON.stringify(found.meal));
  const pick = editItemIndex(a.text, snap, moveFoodChoice);
  if ('outcome' in pick) return pick.outcome;
  // The only food: edit_meal's own move of the whole entry (its read-back, chip and Undo).
  if (snap.items.length === 1) return editMealAction({ ...a, option: null, amount: null, unit: null, targetId: `meal-${snap.id}` }, env);
  const place = mealPlace(a, snap);
  if ('error' in place) return place.error;
  const item = snap.items[pick.index];
  const I = speakableName(item.name, 'that food');
  if (!place.slotChanged && !place.dayChanged && !place.timeChanged) return { ok: false, say: `That's where ${I} is logged already.` };
  const movedId = await addMeal({
    category: place.category,
    title: item.name,
    items: [JSON.parse(JSON.stringify(item))],
    photoUri: null,
    source: snap.source,
    confidence: snap.confidence,
    timestamp: place.ts,
  });
  try {
    await updateMeal(snap.id, { category: snap.category, title: snap.title, items: snap.items.filter((_, i) => i !== pick.index) });
  } catch (e) {
    // Never the food twice: the new entry goes again when the old one can't be written.
    await deleteMeal(movedId).catch(() => undefined);
    throw e;
  }
  env.createdThisTurn?.add(`meal:${movedId}`);
  // The stored forms, which the Undo compares against (ensureMicros may rewrite items).
  const [created, after] = await Promise.all([getMealById(movedId), getMealById(snap.id)]);
  if (!created || !after) return { ok: false, say: ACTION_TEXT.alreadyGone };
  const kcal = Math.round(created.totals.calories);
  return {
    ok: true,
    changed: true,
    say: `Moved ${I} ${movedTo(place)}.`,
    chip: chip({
      kind: 'food',
      title: `Moved ${item.name}`,
      detail: `${kcal} kcal · ${CATEGORY_LABEL[place.category]}${place.dayChanged || place.timeChanged ? ` · ${dayWord(place.day)} ${clockOf(place.ts)}` : ''}`,
      undo: async () => {
        const [c, o] = await Promise.all([getMealById(movedId), getMealById(snap.id)]);
        if (!c || !o || !sameMeal(c, created) || !sameMeal(o, after)) return false;
        await deleteMeal(movedId);
        return restoreMealFields(snap);
      },
    }),
  };
}

/** The logged meals save_meal keeps (BATCH1.md 4.3): an id, a slot, a title, a day, else the meal logged most recently. */
async function saveSource(a: PlannedAction, env: ActionEnv, pending: Pending | null): Promise<{ entries: MealEntry[] } | { outcome: ActionOutcome }> {
  const today = dayKey();
  const mealId = idNumber(a.targetId, 'meal-');
  if (mealId !== null) {
    const meal = await getMealById(mealId);
    return meal ? { entries: [meal] } : { outcome: { ok: false, say: ACTION_TEXT.alreadyGone } };
  }
  if (a.meal) {
    // Everything logged in that slot that day, as one saved meal.
    const day = a.fromDay ? resolveDay(a.fromDay, today, 'past') : today;
    if (!day) return { outcome: ask(ACTION_TEXT.whichDay) };
    if (pending?.kind === 'food' && pending.meal === a.meal && pending.day === day) return { outcome: { ok: false, say: ACTION_TEXT.saveCardWaiting } };
    const entries = (await getMealsForDay(day)).filter((e) => e.category === a.meal);
    if (!entries.length) return { outcome: { ok: false, say: `I can't find anything logged for ${MEAL_WORD[a.meal]} ${onDay(day)}.` } };
    return { entries };
  }
  if (a.name) {
    const days = loggedDays(a.fromDay, env);
    if (!days) return { outcome: ask(ACTION_TEXT.whichDay) };
    const m = mealByTitle(a.name, await foodEntries(days));
    if (!m) return { outcome: { ok: false, say: `I can't find ${speakableName(a.name, 'that')} logged ${onDay(days[0])}.` } };
    return 'entry' in m ? { entries: [m.entry] } : { outcome: ask(whichMeal(m.candidates)) };
  }
  if (a.fromDay) {
    const day = resolveDay(a.fromDay, today, 'past');
    if (!day) return { outcome: ask(ACTION_TEXT.whichDay) };
    const meals = await foodEntries([day]);
    if (meals.length === 1) return { entries: meals };
    if (meals.length > 1) return { outcome: ask(whichMeal(meals)) };
    return { outcome: { ok: false, say: `I can't find a meal logged ${onDay(day)}.` } };
  }
  // Never a waiting card: saved meals log at once later, so an unaccepted estimate would skip review for good.
  if (pending?.kind === 'food') return { outcome: { ok: false, say: ACTION_TEXT.saveCardWaiting } };
  // The meal logged most recently, on any day ([confirm, save_meal]: the card just accepted).
  const latest = await getLatestMeal();
  return latest ? { entries: [latest] } : { outcome: { ok: false, say: ACTION_TEXT.saveNothing } };
}

/** Keep a logged meal (or a whole slot) as a saved meal, at once, read back with Undo. */
async function saveMealAction(a: PlannedAction, env: ActionEnv, pending: Pending | null): Promise<ActionOutcome> {
  const src = await saveSource(a, env, pending);
  if ('outcome' in src) return src.outcome;
  const entries = src.entries;
  if (entries.some((e) => isSupplementEntry(e))) return { ok: false, say: ACTION_TEXT.saveSupplement };
  // No name given: one entry keeps its own title.
  const name = savedMealName(a.text) ?? (entries.length === 1 ? entries[0].title.trim().slice(0, 60).trim() || null : null);
  // Statements, not "What should I call it?": a bare name as the answer would lose the slot or day it came with.
  if (!name) return ask(ACTION_TEXT.saveName);
  const key = normalizeSpeech(name);
  if ((await getSavedMeals()).some((s) => normalizeSpeech(s.name) === key)) {
    return ask(`You already have a saved meal called ${speakableName(name, 'that')}. Say it again with another name.`);
  }
  const items = entries.flatMap((e) => e.items);
  const first = entries[0].category;
  const category: MealCategory = a.meal ?? (MEAL_CATEGORIES.includes(first) ? first : 'snack');
  const id = await saveMeal(name, items, category);
  // The stored form, for the Undo check.
  const saved = (await getSavedMeals()).find((s) => s.id === id) ?? { name, items };
  const one = entries.length === 1 ? entries[0] : null;
  const called = speakableName(name, 'that');
  const say = one
    ? normalizeSpeech(one.title) === key
      ? `Saved ${speakableName(one.title, 'it')} as a meal.`
      : `Saved ${speakableName(one.title, 'it')} as a meal called ${called}.`
    : `Saved your ${MEAL_WORD[category]} as a meal called ${called}.`;
  const kcal = Math.round(sumItems(saved.items).calories);
  return {
    ok: true,
    changed: true,
    say,
    chip: chip({
      kind: 'food',
      title: `Saved meal ${name}`,
      detail: `${kcal} kcal · ${items.length} ${items.length === 1 ? 'food' : 'foods'}`,
      openHref: screenHref('add_saved') ?? undefined,
      undo: async () => {
        // Only the saved meal this made, unchanged since (renamed or edited on the Saved meals screen: left alone).
        const cur = (await getSavedMeals()).find((s) => s.id === id);
        if (!cur || cur.name !== saved.name || JSON.stringify(cur.items) !== JSON.stringify(saved.items)) return false;
        await deleteSavedMeal(id);
        return true;
      },
    }),
  };
}

/* ------------------------------------------------------------------ screens and days */

function showDay(a: PlannedAction, env: ActionEnv): ActionOutcome {
  const when = pickDay(a.day, { ahead: 30 });
  if ('error' in when) return when.error;
  const prev = env.getViewedDay();
  env.setDay(when.day);
  const w = dayWord(when.day);
  // The Gym tab shows the same store day (workouts.tsx), so said there it stays there instead of jumping to Today.
  const gymHref = screenHref('gym');
  const onGym = !!gymHref && env.pathname === gymHref;
  const href = onGym && gymHref ? gymHref : APP_ROUTES.today;
  return {
    ok: true,
    navigate: onGym ? undefined : APP_ROUTES.today,
    say: `Showing ${w}.`,
    chip: chip({
      kind: 'open',
      title: `Showing ${w}`,
      openHref: href,
      undo: async () => {
        env.setDay(prev);
      },
    }),
  };
}

async function openScreen(a: PlannedAction): Promise<ActionOutcome> {
  const screen: ScreenId | null = a.screen;
  if (!screen) return ask(ACTION_TEXT.whichScreen);
  if (screen.startsWith('export_')) {
    // Batch 3: the export screen with its range (EXPORT_DAYS only, never model text); it makes the file itself.
    const href = exportHref(screen, a.amount);
    if (!href) return { ok: false, say: ACTION_TEXT.cantOpen };
    const days = (EXPORT_DAYS as readonly number[]).includes(a.amount ?? -1) ? a.amount : null;
    return {
      ok: true,
      navigate: href,
      chip: chip({ kind: 'open', title: `Opened ${SCREENS[screen].label}`, detail: days ? `Last ${days} days` : undefined, openHref: href }),
    };
  }
  let param: string | number | undefined;
  let label = SCREENS[screen].label;
  if (screen === 'tracker') {
    // Only a tracker that exists (custom ones included) may become part of a route.
    const defs = await allTrackers();
    const tid = idString(a.targetId, 'tracker-');
    let def = tid ? (defs.find((d) => d.id === tid) ?? null) : null;
    if (!def && a.name) {
      const m = bestMatch(a.name, defs, (d) => d.label);
      if (m.clear) def = m.best;
      else if (m.candidates.length) return ask(whichOne(m.candidates.map((c) => c.item.label)));
    }
    if (!def) return ask(ACTION_TEXT.whichTracker);
    param = def.id;
    label = def.label;
  } else if (screen === 'exercise') {
    const list = await getExercises();
    const exId = idNumber(a.targetId, 'ex-');
    let ex = exId !== null ? (list.find((e) => e.id === exId) ?? null) : null;
    if (!ex && a.name) {
      // Misheard names too ("open shoulder pressure"), settled by the workout they are doing.
      const heard = await exerciseHeard(a.name, list);
      ex = heard.exercise;
      if (!ex && heard.options.length) return ask(whichOne(heard.options.map((e) => e.name)));
    }
    if (!ex) return ask(ACTION_TEXT.whichExercise);
    param = ex.id;
    label = ex.name;
  }
  const href = screenHref(screen, param);
  if (!href) return { ok: false, say: ACTION_TEXT.cantOpen };
  return {
    ok: true,
    navigate: href,
    // The camera needs the person's hands, the same as scan_food.
    handOff: screen === 'scan' ? true : undefined,
    chip: chip({ kind: 'open', title: `Opened ${label}`, openHref: href }),
  };
}

/* ------------------------------------------------------------------ body and health */

async function logWeightAction(a: PlannedAction, env: ActionEnv, pending: Pending | null = null): Promise<ActionOutcome> {
  if (a.unit !== null && a.unit !== 'kg' && a.unit !== 'lb') return ask(ACTION_TEXT.weightUnit);
  const kg = toKg(a.amount, a.unit, env.unit);
  if (kg === null) return ask(ACTION_TEXT.weightHow);
  if (kg < 20 || kg > 400) {
    // A number that only makes sense in the other unit was probably said in it: ask, never convert on a guess.
    const said: WeightUnit = a.unit === 'lb' || a.unit === 'kg' ? a.unit : env.unit;
    const other: WeightUnit = said === 'kg' ? 'lb' : 'kg';
    const otherKg = toKg(a.amount, other, env.unit);
    if (a.amount !== null && otherKg !== null && otherKg >= 20 && otherKg <= 400) {
      // Not "Was that 500 pounds?": a yes can't carry the number (normalisePlan needs it said), and while a food card
      // waits a yes would answer the card. No number in it either: their "500 pounds" would match the reply's own
      // words and be dropped as its echo.
      const otherWord = other === 'lb' ? 'pounds' : 'kilos';
      return ask(`That doesn't look like a body weight in ${said === 'lb' ? 'pounds' : 'kilos'}. If you meant ${otherWord}, tell me your weight again with ${otherWord}.`);
    }
    return ask(ACTION_TEXT.weightOff);
  }
  const when = pickDay(a.day);
  if ('error' in when) return when.error;
  const day = when.day;
  const unit = env.unit;
  // Read back in the unit they said, so a misheard number is easy to catch, with their usual unit alongside.
  const saidUnit: WeightUnit = a.unit === 'kg' || a.unit === 'lb' ? a.unit : unit;
  // A jump of more than about 10% from the last weigh-in is far more often a misheard number than a real change, and
  // a weigh-in replaces the day's row (a smart-scale import too): ask first, with the number as heard.
  const ref = await referenceWeight(day);
  if (ref && Math.abs(kg - ref.weightKg) > ref.weightKg * WEIGHT_JUMP) {
    const from = `${weightText(ref.weightKg, saidUnit)}${ref.day === day ? '' : ` ${onDay(ref.day)}`}`;
    const confirm: PendingConfirm = {
      kind: 'confirm',
      id: newId('confirm'),
      question: `That's a big change from ${from}. Should I log ${weightText(kg, saidUnit)}${day === dayKey() ? '' : ` for ${dayWord(day)}`}?`,
      askedTurn: 0,
      promptSpokenAt: 0,
      // The row is read again at the yes, so Undo puts back whatever the day had by then.
      run: async () => {
        weightQuestions.delete(confirm.id);
        return { ...(await saveWeight(kg, day, saidUnit, unit)), clearPending: true };
      },
    };
    weightQuestions.set(confirm.id, day);
    return { ok: true, pending: confirm };
  }
  const saved = await saveWeight(kg, day, saidUnit, unit);
  // A weigh-in said while this day's "big change" question waits is the answer to it ("Should I log 81 kg?" … "71.4"):
  // the question goes, so it is not asked again and a later yes can't overwrite the corrected number.
  if (pending?.kind === 'confirm' && weightQuestions.get(pending.id) === day) {
    weightQuestions.delete(pending.id);
    return { ...saved, clearPending: true };
  }
  return saved;
}

/** More than this fraction away from the last weigh-in asks before saving. */
const WEIGHT_JUMP = 0.1;
/** The "big change" weigh-in questions asked, by pending id: the day each would log. */
const weightQuestions = new Map<string, string>();

/** What a new weigh-in is compared with: the row it would replace, else the most recent weigh-in. */
async function referenceWeight(day: string): Promise<{ day: string; weightKg: number } | null> {
  const own = await getWeightRow(day);
  if (own) return { day, weightKg: own.weightKg };
  const latest = (await getWeights(1))[0];
  return latest ? { day: latest.day, weightKg: latest.weightKg } : null;
}

/** recordWeight() with the read-back and an exact Undo. */
async function saveWeight(kg: number, day: string, saidUnit: WeightUnit, unit: WeightUnit): Promise<ActionOutcome> {
  // recordWeight() replaces the day's row (yours or an import), so keep it exactly for Undo.
  const before = await getWeightRow(day);
  await recordWeight(kg, day, timestampForDay(day));
  const shown = weightText(kg, unit);
  const heard = saidUnit === unit ? shown : `${weightText(kg, saidUnit)} (${shown})`;
  return {
    ok: true,
    changed: true,
    say: `Logged ${heard}${before ? `, replacing ${weightText(before.weightKg, unit)}` : ''}${dayTail(day)}.`,
    chip: chip({
      kind: 'body',
      title: `Weight ${shown}`,
      detail: before ? `Was ${weightText(before.weightKg, unit)}` : dayWord(day),
      undo: async () => {
        // Only while the row is still the one this wrote: a later weigh-in or a sync wins over an old Undo, and the
        // controller then says it was left.
        const now = await getWeightRow(day);
        if (!now || now.source !== null || Math.abs(now.weightKg - kg) >= 1e-6) return false;
        await restoreWeightRow(day, before);
        return true;
      },
    }),
  };
}

/** Units each built-in number tracker accepts besides none (lengths, sleep, insulin and lab values are handled apart). */
const TRACKER_UNITS: Record<string, readonly ActionUnit[]> = {
  steps: ['steps'],
  resting_hr: ['bpm'],
  body_fat: ['percent'],
  a1c: ['percent'],
  ketones: ['mmol'],
};
const UNIT_WORDS: Record<string, string> = {
  '%': 'percent',
  bpm: 'beats per minute',
  'mmol/L': 'millimoles per litre',
  cm: 'centimetres',
  '/5': '',
  mmHg: '',
};
const INSULIN_WORDS: Record<string, string> = { rapid: 'rapid-acting', long: 'long-acting', mixed: 'premixed' };

/** How a tracker is named in a sentence: "resting heart rate", "A1C", or a custom label made speakable. */
function trackerName(def: TrackerDef): string {
  if (def.group === 'custom') return speakableName(def.label, 'that');
  return /[A-Z].*[A-Z]/.test(def.label) ? def.label : def.label.toLowerCase();
}

/** A custom tracker's value in its own unit (free text): weights and lengths convert, anything else is taken as said. */
function customValue(n: number, unit: ActionUnit | null, defUnit: string): number | null {
  if (unit === null) return n;
  const kind = (u: string) =>
    ['kg', 'kgs', 'kilo', 'kilos', 'kilogram', 'kilograms'].includes(u)
      ? 'kg'
      : ['lb', 'lbs', 'pound', 'pounds'].includes(u)
        ? 'lb'
        : ['cm', 'centimetre', 'centimetres', 'centimeter', 'centimeters'].includes(u)
          ? 'cm'
          : ['in', 'inch', 'inches'].includes(u)
            ? 'in'
            : u;
  const to = kind(normalizeSpeech(defUnit));
  const from = kind(unit);
  if (!to || from === to) return n;
  if (from === 'kg' && to === 'lb') return n / KG_PER_LB;
  if (from === 'lb' && to === 'kg') return n * KG_PER_LB;
  if (from === 'cm' && to === 'in') return n / CM_PER_INCH;
  if (from === 'in' && to === 'cm') return n * CM_PER_INCH;
  return null;
}

type Reading = { value: number | null; value2: number | null; text: string | null; spoken: string };

/** What the person said as a stored reading (cm, hours, mmol/L, as trackers.ts keeps them), checked like tracker.tsx. */
async function trackerReading(def: TrackerDef, a: PlannedAction): Promise<Reading | { ask: string }> {
  const name = trackerName(def);
  if (def.kind === 'text') {
    const text = a.text?.trim();
    if (!text) return { ask: def.id === 'medication' ? PLAN_NOTES.medication : ACTION_TEXT.whatToNote };
    const said = speakableName(text, '');
    return { value: null, value2: null, text, spoken: said ? `Noted ${said}` : 'Noted' };
  }
  const n = a.amount;
  if (n === null) return { ask: def.id === 'insulin' ? PLAN_NOTES.insulin : `What number should I log for ${name}?` };
  const unit = a.unit;
  if (def.kind === 'pair') {
    // The screen checks only the top number; the bottom one and their order are checked too.
    const dia = a.amount2;
    if (dia === null) return { ask: ACTION_TEXT.bpSecond };
    if (n < (def.min ?? 50) || n > (def.max ?? 250) || dia < 20 || dia > 200 || dia >= n) return { ask: ACTION_TEXT.bpOff };
    return { value: n, value2: dia, text: null, spoken: `Logged ${name} ${fmt(n, 0)} over ${fmt(dia, 0)}` };
  }
  if (def.kind === 'scale') {
    if (!Number.isInteger(n) || n < (def.min ?? 1) || n > (def.max ?? 5)) return { ask: ACTION_TEXT.scale };
    return { value: n, value2: null, text: null, spoken: `Logged ${name} ${n} out of ${def.max ?? 5}` };
  }

  let value = n;
  let inches = false;
  let spoken: string;
  let tag: string | null = null;
  if (def.length) {
    if (unit !== null && unit !== 'cm' && unit !== 'in') return { ask: ACTION_TEXT.lengthUnit };
    // No unit said: the height unit decides, as on the tracker screen (not the weight unit).
    inches = unit === 'in' || (unit === null && (await getHeightUnit()) === 'ftin');
    value = inches ? n * CM_PER_INCH : n;
    spoken = `Logged ${name} ${fmt(n)} ${inches ? 'inches' : 'centimetres'}`;
  } else if (def.id === 'sleep') {
    const h = toHours(n, unit);
    if (h === null) return { ask: ACTION_TEXT.sleepUnit };
    value = Math.round(h * 100) / 100;
    spoken = `Logged ${fmt(value, 2)} hours of sleep`;
  } else if (def.id === 'insulin') {
    // Record only: the number they said (normalisePlan checked it was said), never a computed one.
    if (unit !== null && unit !== 'units') return { ask: PLAN_NOTES.insulin };
    if (!(n > 0)) return { ask: PLAN_NOTES.insulin };
    tag = a.option;
    spoken = `Logged ${fmt(n, 2)} units of ${tag ? `${INSULIN_WORDS[tag] ?? tag} ` : ''}insulin`;
  } else if (def.id === 'cholesterol') {
    // Stored in mmol/L and the app has no mg/dL path for it.
    if (unit !== null && unit !== 'mmol') return { ask: ACTION_TEXT.cholesterolUnit };
    spoken = `Logged ${name} ${fmt(n, 2)} millimoles per litre`;
  } else if (def.group === 'custom') {
    const v = customValue(n, unit, def.unit);
    if (v === null) return { ask: ACTION_TEXT.unitWhich };
    value = v;
    // The unit is the person's own text, like the label.
    const unitSaid = speakableName(def.unit, '');
    spoken = `Logged ${name} ${fmt(value, 2)}${unitSaid ? ` ${unitSaid}` : ''}`;
  } else {
    if (unit !== null && !(TRACKER_UNITS[def.id] ?? []).includes(unit)) return { ask: ACTION_TEXT.unitWhich };
    if (def.id === 'steps') {
      value = Math.round(n);
      spoken = `Logged ${withCommas(value)} steps`;
    } else {
      const word = UNIT_WORDS[def.unit] ?? def.unit;
      spoken = `Logged ${name} ${fmt(value, 2)}${word ? ` ${word}` : ''}`;
    }
  }
  if ((def.min !== undefined && value < def.min) || (def.max !== undefined && value > def.max)) {
    const lo = def.min ?? 0;
    const hi = def.max ?? 0;
    const word = UNIT_WORDS[def.unit] ?? def.unit;
    const range = inches
      ? `${Math.round(lo / CM_PER_INCH)} to ${Math.round(hi / CM_PER_INCH)} inches`
      : `${withCommas(lo)} to ${withCommas(hi)}${word ? ` ${word}` : ''}`;
    return { ask: `That looks off for ${name}. I expected ${range}.` };
  }
  return { value, value2: null, text: tag, spoken };
}

async function logTracker(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  const defs = await allTrackers();
  const tid = idString(a.targetId, 'tracker-');
  let def = tid ? (defs.find((d) => d.id === tid) ?? null) : null;
  if (!def && a.name) {
    const m = bestMatch(a.name, defs, (d) => d.label);
    if (m.clear) def = m.best;
    else if (m.candidates.length) return ask(whichOne(m.candidates.map((c) => c.item.label)));
  }
  if (!def) return ask(ACTION_TEXT.whichTracker);
  // Blood sugar has its own rules (unit setting, range, low-reading advice); log_tracker's options are insulin types.
  if (def.id === 'glucose') return logGlucose({ ...a, option: null }, env);
  // Sleep is filed under the morning it ended (as Health Connect does), so "last night" is today.
  const rawDay = def.id === 'sleep' && a.day && /night/i.test(a.day) ? null : a.day;
  const when = pickDay(rawDay);
  if ('error' in when) return when.error;
  const day = when.day;
  const reading = await trackerReading(def, a);
  if ('ask' in reading) return ask(reading.ask);

  // Steps and sleep are the day's total. A reading of your own makes the next Health Connect sync skip that day, so
  // say so when it already supplied one.
  let hcNote = '';
  if (def.id === 'steps' || def.id === 'sleep') {
    const entries = await getEntriesForDay(day);
    const imported = entries.some((e) => e.tracker === def!.id && e.source === 'hc');
    if (imported) hcNote = ` Health Connect already had ${def.id === 'steps' ? 'a step count' : 'sleep'} for ${dayWord(day)}; yours replaces it at the next sync.`;
  }

  // Always a new row of your own: never an update or delete of another reading, imported or yours.
  const timestamp = timestampForDay(day);
  const id = await addTrackerEntry({ tracker: def.id, day, value: reading.value, value2: reading.value2, text: reading.text, timestamp });
  env.createdThisTurn?.add(`tracker:${id}`);
  const entry: TrackerEntry = { id, tracker: def.id, day, value: reading.value, value2: reading.value2, text: reading.text, timestamp };
  const imperial = (await getHeightUnit()) === 'ftin';
  return {
    ok: true,
    changed: true,
    say: `${reading.spoken}${dayTail(day)}.${hcNote}`,
    chip: chip({
      kind: def.group === 'body' ? 'body' : 'health',
      title: `${def.label}: ${formatEntry(def, entry, imperial)}`,
      detail: day === dayKey() ? undefined : dayWord(day),
      undo: () => deleteTrackerEntry(id),
    }),
  };
}

/** A blood sugar value in words for speech ("6.2 millimoles per litre", "110 milligrams per decilitre"). */
function glucoseWords(mmol: number, unit: GlucoseSettings['unit']): string {
  return unit === 'mgdl' ? `${Math.round(mmol * MGDL_PER_MMOL)} milligrams per decilitre` : `${mmol.toFixed(1)} millimoles per litre`;
}

async function logGlucose(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  if (a.unit !== null && a.unit !== 'mmol' && a.unit !== 'mgdl') return ask(ACTION_TEXT.glucoseUnit);
  const s = await getGlucoseSettings();
  // No unit said: the person's blood sugar unit, as the glucose screen reads its input.
  const unit = a.unit ?? s.unit;
  const raw = toMmol(a.amount, unit);
  if (raw === null) return ask(ACTION_TEXT.glucoseHow);
  // The screens' rounding for mg/dL input.
  const mmol = unit === 'mgdl' ? Math.round(raw * 10) / 10 : raw;
  if (mmol < 1 || mmol > 35) {
    // 25 could be a very high mmol/L or a dangerously low mg/dL: never convert on a guess.
    const alt = toMmol(a.amount, unit === 'mmol' ? 'mgdl' : 'mmol');
    if (alt !== null && alt >= 1 && alt <= 35) return ask(ACTION_TEXT.glucoseUnit);
    return ask(`That reading looks off. I expected ${s.unit === 'mgdl' ? '18 to 630 milligrams per decilitre' : '1 to 35 millimoles per litre'}.`);
  }
  const when = pickDay(a.day);
  if ('error' in when) return when.error;
  const day = when.day;
  // The context only if they said one (the tracker screen stores none when no chip is picked).
  const tag = a.option;
  const id = await addTrackerEntry({ tracker: 'glucose', day, value: mmol, text: tag, timestamp: timestampForDay(day) });
  env.createdThisTurn?.add(`tracker:${id}`);
  const st = statusOf(mmol, tag, s);
  const words = glucoseWords(mmol, s.unit);
  const say =
    st === 'low'
      ? `Logged ${words}${dayTail(day)}, and that is low. ${ACTION_TEXT.glucoseLow}`
      : st === 'high'
        ? `Logged ${words}${dayTail(day)}, above your target range.`
        : `Logged ${words}${dayTail(day)}, in range.`;
  return {
    ok: true,
    changed: true,
    say,
    chip: chip({
      kind: 'health',
      title: `Blood sugar ${formatGlucose(mmol, s.unit)}`,
      detail: tag ? tagLabel(tag) : st === 'in' ? 'In range' : st === 'low' ? 'Low' : 'High',
      undo: () => deleteTrackerEntry(id),
    }),
  };
}

async function startFastAction(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  // startFast() would silently end a running fast, and the screen never starts over one.
  const active = await getActiveFast();
  if (active) return { ok: false, say: `You're already ${durationWords(fastHours(active))} into a ${fmt(active.targetHours)} hour fast.` };
  // Teen safety, for the usual protocol too: no fast over 16 h for under-18s, with the fasting screen's own warning,
  // and the question about which fast never offers them a longer one.
  const teen = (env.profile.age ?? 30) < 18;
  const teenRefusal: ActionOutcome = { ok: false, say: `${ACTION_TEXT.teenFast} ${ACTION_TEXT.teenFastOffer}` };
  let protocol: FastProtocol;
  if (a.amount === null) {
    protocol = await getDefaultProtocol();
  } else {
    const hours = toHours(a.amount, a.unit);
    if (teen && hours !== null && hours > 16) return teenRefusal;
    const preset = hours === null ? undefined : FAST_PROTOCOLS.find((p) => Math.abs(p.hours - hours) < 1e-6);
    if (!preset) return ask(teen ? ACTION_TEXT.fastWhichTeen : ACTION_TEXT.fastWhich);
    protocol = preset;
  }
  if (teen && protocol.hours > 16) return teenRefusal;
  // When it began: a time they said, their last meal today (the fasting screen's "Start from my last meal"), or now.
  // Never later than now.
  const now = Date.now();
  let startTs = now;
  if (a.time !== null) {
    const at = pastClock(a.time, a.day, now);
    if ('error' in at) return at.error;
    startTs = at.ts;
  } else if (a.text && LAST_MEAL.test(normalizeSpeech(a.text))) {
    const last = await lastMealToday(now);
    if (last === null) return ask(ACTION_TEXT.fastNoMeal);
    startTs = last;
  } else if (earlierDay(a.day)) {
    // "I started fasting yesterday" without a time: when, exactly? Starting it now would record the wrong fast.
    return ask(ACTION_TEXT.fastStartWhen);
  }
  if (now - startTs > MAX_FAST_BACKDATE_MS) return { ok: false, say: ACTION_TEXT.fastTooEarly };
  // Teen safety again, now that the start is known: a fast that began 16 or more hours ago would run on past the limit
  // the moment it started, so an under-18's is not recorded.
  if (teen && now - startTs >= TEEN_FAST_LIMIT_MS) return { ok: false, say: `${ACTION_TEXT.teenFastPast} ${ACTION_TEXT.teenFast}` };
  const id = await startFast(protocol, startTs);
  // Arms the "fast complete" alert, as fasting.tsx does (only while its time is still ahead); it never cancels the
  // rest alert.
  await rescheduleAll().catch(() => undefined);
  const end = startTs + protocol.hours * 3_600_000;
  const since = startTs === now ? '' : ` from ${clockWords(startTs).replace(/^at /, '')}`;
  // A start in the past can already be beyond the goal: say so instead of an end time that has gone by.
  const ends = end > now ? `It ends ${clockWords(end)}.` : `That's already past the ${fmt(protocol.hours)} hour goal.`;
  return {
    ok: true,
    changed: true,
    // OMAD and 36 h carry the screen's caution in their description.
    say: `Started a ${fmt(protocol.hours)} hour fast${since}. ${ends}${protocol.hours > 20 ? ` ${protocol.detail}` : ''}`,
    chip: chip({
      kind: 'health',
      title: 'Fast started',
      // Still running either way: past its goal, the chip says when the goal was reached rather than "ended".
      detail: `${protocol.label}${since ? ` ·${since}` : ''} · ${end > now ? 'ends' : 'goal reached'} ${clockWords(end)}`,
      undo: async () => {
        await deleteFast(id);
        await rescheduleAll().catch(() => undefined);
      },
    }),
  };
}

/** "last meal", "my last meal", "since I last ate" (start_fast's text). */
const LAST_MEAL = /\blast (meal|bite|ate|eat|food|snack)\b/;
/** The furthest back a fast may start (the longest protocol is 36 h). */
const MAX_FAST_BACKDATE_MS = 36 * 3_600_000;
/** No fast over 16 hours for under-18s (the coach rules and the fasting screen's warning). */
const TEEN_FAST_LIMIT_MS = 16 * 3_600_000;

/** The time of the latest meal logged today (supplements aside: a vitamin is not a last meal), never later than now. */
async function lastMealToday(now: number): Promise<number | null> {
  let last: number | null = null;
  for (const m of await getMealsForDay(dayKey(new Date(now)))) {
    if (m.category !== 'supplements' && m.timestamp <= now && (last === null || m.timestamp > last)) last = m.timestamp;
  }
  return last;
}

async function endFastAction(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  const teen = (env.profile.age ?? 30) < 18;
  const active = await getActiveFast();
  if (!active) return { ok: false, say: ACTION_TEXT.notFasting };
  // When it ended: a time they said (never before it began, never later than now), else now.
  const now = Date.now();
  let endTs = now;
  if (a.time !== null) {
    const at = pastClock(a.time, a.day, now);
    if ('error' in at) return at.error;
    if (at.ts < active.startTs) return { ok: false, say: `That's before your fast began ${clockWords(active.startTs)}.` };
    endTs = at.ts;
  } else if (earlierDay(a.day)) {
    return ask(ACTION_TEXT.fastEndWhen);
  }
  await endFast(active.id, endTs);
  await rescheduleAll().catch(() => undefined);
  const done = { ...active, endTs };
  const when = endTs === now ? '' : ` ${clockWords(endTs)},`;
  return {
    ok: true,
    changed: true,
    say: `Fast ended${when} after ${durationWords(fastHours(done))}${reachedGoal(done) ? ', goal reached' : `, short of your ${fmt(active.targetHours)} hour goal`}.`,
    chip: chip({
      kind: 'health',
      title: 'Fast ended',
      detail: durationWords(fastHours(done)),
      undo: async () => {
        // Reopens only while no other fast has started since (one fast at a time); otherwise it is left as it is,
        // and the controller says so. Teen safety: an under-18's fast with a goal over 16 h, or that began 16 or more
        // hours ago, is never put back to running (start_fast refuses the same fast).
        if (teen && (active.targetHours > 16 || Date.now() - active.startTs >= TEEN_FAST_LIMIT_MS)) return false;
        if (!(await reopenFast(active.id))) return false;
        await rescheduleAll().catch(() => undefined);
        return true;
      },
    }),
  };
}

async function logGlp1Dose(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  const settings = await getGlp1Settings();
  const glp1Href = screenHref('glp1');
  if (!settings.enabled) {
    return {
      ok: false,
      say: ACTION_TEXT.glp1Off,
      chip: glp1Href ? chip({ kind: 'open', title: 'Open GLP-1', openHref: glp1Href }) : undefined,
    };
  }
  // Only the dose they said (normalisePlan already dropped a dose that is not in their words). The upper bound is a
  // plausibility check on what was heard, never a suggestion.
  const mg = a.amount;
  if (mg === null) return ask(PLAN_NOTES.dose);
  if (!(mg > 0) || mg > 100) return ask(ACTION_TEXT.doseOff);
  // The day they took it ("I forgot to log yesterday's shot"); never a day still to come.
  const when = pickDay(a.day);
  if ('error' in when) return when.error;
  const day = when.day;
  // Exactly this call: the medication from settings, the spoken dose, and a site only when they named it (normalisePlan
  // keeps one only then; suggestSite is never used); settings are never written. A dose from an earlier day carries
  // that day's time, so it is filed there (and the next-dose date counts from it).
  const site = a.option && siteLabel(a.option) ? a.option : null;
  const id =
    day === dayKey()
      ? await logDose({ medication: settings.medication, doseMg: mg, site })
      : await logDose({ medication: settings.medication, doseMg: mg, site, timestamp: timestampForDay(day) });
  env.createdThisTurn?.add(`dose:${id}`);
  const med = settings.medication.startsWith('other') ? 'your medication' : medById(settings.medication).label.split(' (')[0];
  const dose = `${fmt(mg, 3)} mg`;
  // The body part only: "right" is a yes word, so the side is never spoken (the chip shows it).
  const where = site ? siteLabel(site).split(',')[0].toLowerCase() : '';
  return {
    ok: true,
    changed: true,
    say: `Logged ${dose} of ${med}${where ? ` in your ${where}` : ''}${dayTail(day)}.`,
    chip: chip({
      kind: 'health',
      title: `GLP-1 dose ${dose}`,
      detail: [med, site ? siteLabel(site) : '', day === dayKey() ? '' : dayWord(day)].filter(Boolean).join(' · '),
      undo: () => deleteDose(id),
    }),
  };
}

/** What people say for each GLP-1 side effect (glp1.ts SIDE_EFFECTS ids), and how it is said back. */
const SIDE_EFFECT_WORDS: Record<string, { say: string; words: string[] }> = {
  nausea: { say: 'nausea', words: ['nausea', 'nauseous', 'nauseated', 'queasy', 'sick to my stomach', 'feel sick', 'feeling sick'] },
  vomiting: { say: 'vomiting', words: ['vomiting', 'vomit', 'vomited', 'threw up', 'throwing up', 'throw up', 'puking', 'puked'] },
  diarrhea: { say: 'diarrhea', words: ['diarrhea', 'diarrhoea', 'loose stools', 'the runs'] },
  constipation: { say: 'constipation', words: ['constipation', 'constipated'] },
  reflux: { say: 'heartburn', words: ['heartburn', 'reflux', 'acid reflux', 'indigestion'] },
  bloating: { say: 'bloating', words: ['bloating', 'bloated', 'gassy'] },
  fatigue: { say: 'tiredness', words: ['tired', 'tiredness', 'fatigue', 'fatigued', 'exhausted', 'worn out'] },
  headache: { say: 'headache', words: ['headache', 'head ache', 'migraine', 'head hurts'] },
  dizziness: { say: 'dizziness', words: ['dizzy', 'dizziness', 'lightheaded', 'light headed', 'vertigo'] },
  site_reaction: { say: 'injection-site reaction', words: ['injection site', 'site reaction', 'where i injected', 'injection spot'] },
};

/** The side-effect ids a spoken symptom names (usually one). */
function sideEffectsIn(name: string): string[] {
  const padded = ` ${normalizeSpeech(name)} `;
  const hits = Object.entries(SIDE_EFFECT_WORDS)
    .filter(([, v]) => v.words.some((w) => padded.includes(` ${normalizeSpeech(w)} `)))
    .map(([id]) => id);
  if (hits.length) return hits;
  const m = bestMatch(name, SIDE_EFFECTS, (s) => s.label);
  return m.clear && m.best ? [m.best.id] : [];
}

async function logSideEffect(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  const raw = a.name?.trim();
  if (!raw) return ask(ACTION_TEXT.whichEffect);
  const severity = a.option === 'none' ? 0 : a.option === 'mild' ? 1 : a.option === 'moderate' ? 2 : a.option === 'severe' ? 3 : null;
  const when = pickDay(a.day);
  if ('error' in when) return when.error;
  const day = when.day;
  const settings = await getGlp1Settings();
  const ids = sideEffectsIn(raw);
  // "The nausea is gone": clears that day's severity (normalisePlan kept 'none' only with their own words for it).
  if (severity === 0) {
    if (!settings.enabled) return { ok: false, say: ACTION_TEXT.effectClearOff };
    if (ids.length === 0) return { ok: false, say: ACTION_TEXT.effectNotListed };
    if (ids.length > 1) return ask(whichOne(ids.map((id) => SIDE_EFFECT_WORDS[id].say)));
    const effect = ids[0];
    const prev = (await getSideEffectsForDay(day))[effect] ?? 0;
    if (prev === 0) return { ok: false, say: ACTION_TEXT.effectNothing };
    await setSideEffect(day, effect, 0);
    const label = SIDE_EFFECTS.find((s) => s.id === effect)?.label ?? effect;
    return {
      ok: true,
      changed: true,
      say: `Cleared ${SIDE_EFFECT_WORDS[effect].say}${dayTail(day)}.`,
      chip: chip({
        kind: 'health',
        title: `${label}: None`,
        detail: `was ${SEVERITY[prev]}${day === dayKey() ? '' : ` · ${dayWord(day)}`}`,
        undo: async () => {
          const now = (await getSideEffectsForDay(day))[effect] ?? 0;
          if (now !== 0) return false;
          await setSideEffect(day, effect, prev);
          return true;
        },
      }),
    };
  }
  if (!settings.enabled || ids.length === 0) {
    // Without GLP-1 mode its side-effect card is hidden, and other symptoms have no slot there: the Symptom tracker
    // takes them as text, the way typing it on that tracker would.
    const text = severity ? `${raw}, ${SEVERITY[severity].toLowerCase()}` : raw;
    const id = await addTrackerEntry({ tracker: 'symptom', day, text, timestamp: timestampForDay(day) });
    env.createdThisTurn?.add(`tracker:${id}`);
    return {
      ok: true,
      changed: true,
      say: `Noted ${speakableName(text, 'that')} in your symptoms${dayTail(day)}.`,
      chip: chip({ kind: 'health', title: `Symptom: ${text}`, detail: day === dayKey() ? undefined : dayWord(day), undo: () => deleteTrackerEntry(id) }),
    };
  }
  if (ids.length > 1) return ask(whichOne(ids.map((id) => SIDE_EFFECT_WORDS[id].say)));
  const effect = ids[0];
  if (severity === null) return ask(ACTION_TEXT.howBad);
  // One severity per symptom per day: keep the old one so Undo puts it back exactly (0 = none).
  const prev = (await getSideEffectsForDay(day))[effect] ?? 0;
  await setSideEffect(day, effect, severity);
  const label = SIDE_EFFECTS.find((s) => s.id === effect)?.label ?? effect;
  const words = `${SEVERITY[severity].toLowerCase()} ${SIDE_EFFECT_WORDS[effect].say}`;
  return {
    ok: true,
    changed: true,
    say: `Noted ${words}${dayTail(day)}.${severity >= 3 ? ` ${ACTION_TEXT.severeEffect}` : ''}`,
    chip: chip({
      kind: 'health',
      title: `${label}: ${SEVERITY[severity]}`,
      detail: day === dayKey() ? undefined : dayWord(day),
      undo: async () => {
        // Only while it still holds what this set; a change made since is kept, and the controller says so.
        const now = (await getSideEffectsForDay(day))[effect] ?? 0;
        if (now !== severity) return false;
        await setSideEffect(day, effect, prev);
        return true;
      },
    }),
  };
}

/* ------------------------------------------------------------------ deleting health records */

/**
 * Trackers whose value is never read out: medication and insulin, and every custom tracker (its label and unit are the
 * person's own free text, so "Lantus" in "u" can't be told from a non-medication number). With the text trackers
 * (medication and symptom notes) their questions, read-backs and chip details carry only the kind and the time.
 */
const medsLike = (def: TrackerDef) => def.group === 'meds' || def.group === 'custom';

/** What a tracker record is called in a sentence ("blood sugar reading", "rapid-acting insulin entry", "Lantus entry"). */
export function readingNoun(def: TrackerDef, row?: Pick<TrackerEntry, 'text'> | null): string {
  if (def.id === 'glucose') return 'blood sugar reading';
  if (def.id === 'insulin') {
    const tag = row?.text && Object.prototype.hasOwnProperty.call(INSULIN_WORDS, row.text) ? INSULIN_WORDS[row.text] : '';
    return `${tag ? `${tag} ` : ''}insulin entry`;
  }
  if (def.id === 'medication') return 'medication note';
  if (def.id === 'symptom') return 'symptom note';
  if (def.group === 'custom') return `${speakableName(def.label, 'tracker')} entry`;
  return `${trackerName(def)} reading`;
}

/** A reading's value in words, for the trackers whose value may be read out (never medsLike or text ones). */
function readingValueWords(def: TrackerDef, row: TrackerEntry, glucoseUnit: GlucoseSettings['unit'], imperial: boolean): string {
  const v = row.value;
  if (v === null || v === undefined || !Number.isFinite(v)) return '';
  if (def.id === 'glucose') return glucoseWords(v, glucoseUnit);
  if (def.kind === 'pair') return row.value2 != null ? `${fmt(v, 0)} over ${fmt(row.value2, 0)}` : fmt(v, 0);
  if (def.kind === 'scale') return `${v} out of ${def.max ?? 5}`;
  if (def.id === 'steps') return `${withCommas(v)} steps`;
  if (def.id === 'sleep') return `${fmt(v, 2)} hours`;
  if (def.length) return imperial ? `${fmt(v / CM_PER_INCH)} inches` : `${fmt(v)} centimetres`;
  const word = UNIT_WORDS[def.unit] ?? def.unit;
  return `${fmt(v, 2)}${word ? ` ${word}` : ''}`;
}

/** Day totals and measurements by their day ("yesterday"); everything else by its day and clock. */
function readingWhen(def: TrackerDef, row: TrackerEntry): string {
  return def.id === 'steps' || def.id === 'sleep' || def.length ? dayWord(row.day) : whenWords(row.day, row.timestamp);
}

/** " for metformin": only the person's own word from this turn, never the note's stored text. */
const forWord = (said?: string | null) => (said ? ` for ${speakableName(said, 'that')}` : '');

/**
 * The delete question for a tracker record. `said` is the person's word a medication or symptom note was picked by.
 * Value trackers read the value back so a wrong pick is caught; medsLike and text ones only their kind and time.
 */
export function readingQuestion(def: TrackerDef, row: TrackerEntry, glucoseUnit: GlucoseSettings['unit'], imperial: boolean, said?: string | null): string {
  const noun = readingNoun(def, row);
  const when = readingWhen(def, row);
  const value = medsLike(def) || def.kind === 'text' ? '' : readingValueWords(def, row, glucoseUnit, imperial);
  if (value) return `Delete the ${noun}, ${value}, from ${when}?`;
  return `Delete the ${noun}${forWord(said)} from ${when}?`;
}

/** Every stored column of the record, as it was when the question was asked. */
function sameReading(x: TrackerEntry, y: TrackerEntry): boolean {
  return (
    x.tracker === y.tracker &&
    x.day === y.day &&
    (x.value ?? null) === (y.value ?? null) &&
    (x.value2 ?? null) === (y.value2 ?? null) &&
    (x.text ?? null) === (y.text ?? null) &&
    x.timestamp === y.timestamp &&
    (x.source ?? null) === (y.source ?? null)
  );
}

/**
 * delete_reading: one of the person's own tracker records (blood sugar and insulin included), asked about first.
 * Health Connect rows are never deleted (the next sync would bring them back) and never crowd out the person's own.
 */
async function deleteReadingAction(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  const defs = await allTrackers();
  const tid = idString(a.targetId, 'tracker-');
  let found = tid ? (defs.find((d) => d.id === tid) ?? null) : null;
  if (!found && a.name) {
    // "blood sugar" ties with blood pressure in bestMatch, so the aliases are read first.
    const alias = GLUCOSE_RE.test(a.name) ? 'glucose' : INSULIN_RE.test(a.name) ? 'insulin' : MEDICATION_RE.test(a.name) ? 'medication' : null;
    if (alias) found = defs.find((d) => d.id === alias) ?? null;
    else {
      const m = bestMatch(a.name, defs, (d) => d.label);
      if (m.clear) found = m.best;
      else if (m.candidates.length) return ask(whichOne(m.candidates.map((c) => c.item.label)));
    }
  }
  if (!found) return ask(ACTION_TEXT.whichTracker);
  const def = found;
  const today = dayKey();
  // The day only when they said one: with none, their newest record on any day is meant.
  let saidDay: string | null = null;
  if (a.day) {
    // Sleep is filed under the morning it ended, so "last night" is today (as logTracker files it).
    saidDay = def.id === 'sleep' && /night/i.test(a.day) ? today : resolveDay(a.day, today, 'past');
    if (!saidDay) return ask(ACTION_TEXT.whichDay);
  }
  const clock = a.time !== null ? parseClock(a.time) : null;
  // Own rows only (a CGM's Health Connect rows would hide them), never one this turn's plan just wrote.
  const created = env.createdThisTurn;
  const own = (await getOwnTrackerEntries(def.id, saidDay, 200)).filter(
    (r) => (def.id !== 'glucose' || r.value !== null) && !created?.has(`tracker:${r.id}`),
  );

  let row: TrackerEntry | null = null;
  let rows = own;
  let picked = false;
  let said = '';
  if (def.kind === 'text') {
    // A note is picked by the person's own word for what they took or felt, never by its stored text, and a question
    // can't show the text: two candidates are asked about by kind, never by clock (notes logged back to back share a
    // minute). This runs before the same-clock rule, so it never silently deletes the other note.
    // The tracker's own words (its label is "Medication / supplement") name the tracker, not what was taken.
    // The same word list normaliseAction checked the person's word with.
    said = normalizeSpeech(a.name ?? '')
      .replace(NOTE_WORDS, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (said) {
      const word = said;
      rows = own.filter((r) => coversWords(word, r.text ?? '') || nameScore(word, r.text ?? '') >= 0.6);
      if (!rows.length) {
        return { ok: false, say: `I can't find ${withArticle(readingNoun(def))} for ${speakableName(word, 'that')}${saidDay ? ` ${onDay(saidDay)}` : ''}.` };
      }
    } else {
      const onTheDay = own.length ? own.filter((r) => r.day === (saidDay ?? own[0].day)) : [];
      const near = clock === null ? onTheDay : onTheDay.filter((r) => Math.abs(minuteOf(r.timestamp) - clock) <= 90);
      if (near.length >= 2) return ask(def.id === 'symptom' ? ACTION_TEXT.whichSymptom : ACTION_TEXT.whichMedication);
      row = near[0] ?? null;
      picked = true;
    }
  }
  if (!picked) {
    if (clock !== null) {
      const day = saidDay ?? today;
      const near = nearestByClock(
        rows.filter((r) => r.day === day),
        clock,
        (r) => r.timestamp,
      );
      if ('tie' in near) return ask(`Which reading: ${clockOf(near.tie[0].timestamp)} or ${clockOf(near.tie[1].timestamp)}?`);
      row = 'pick' in near ? near.pick : null;
    } else row = rows[0] ?? null;
  }

  if (!row) {
    // The day searched: the one they said, or today for a clock time.
    const day = saidDay ?? (clock !== null ? today : null);
    if (await hasImportedEntry(def.id, day)) return { ok: false, say: ACTION_TEXT.readingHc };
    const aNoun = withArticle(readingNoun(def));
    if (clock !== null) return { ok: false, say: `I can't find ${aNoun} near ${sayClock(clock)}${dayTail(day ?? today)}.` };
    if (saidDay) return { ok: false, say: `I can't find ${aNoun} ${onDay(saidDay)}.` };
    return { ok: false, say: `I can't find ${aNoun} to delete.` };
  }

  // A copy as asked about: run() compares the stored row with it, and Undo puts exactly it back.
  const asked: TrackerEntry = { ...row };
  const [glucose, heightUnit] = await Promise.all([getGlucoseSettings(), getHeightUnit()]);
  const imperial = heightUnit === 'ftin';
  const noun = readingNoun(def, asked);
  const when = readingWhen(def, asked);
  const forSaid = forWord(said);
  // A day total of your own makes the next sync skip that day; with it gone, Health Connect may fill the day in again.
  const refill = (def.id === 'steps' || def.id === 'sleep') && (await hasImportedEntry(def.id, asked.day)) ? ` ${ACTION_TEXT.hcRefill}` : '';
  const valueShown = !medsLike(def) && def.kind !== 'text';
  // formatEntry prints insulin units, medication text and custom values: never for those.
  const detail = valueShown ? `${formatEntry(def, asked, imperial)} · ${when}` : when;
  const confirm: PendingConfirm = {
    kind: 'confirm',
    id: newId('confirm'),
    question: readingQuestion(def, asked, glucose.unit, imperial, said),
    askedTurn: 0,
    promptSpokenAt: 0,
    run: async () => {
      const cur = await getTrackerEntry(asked.id);
      if (!cur) return { ok: false, clearPending: true, say: ACTION_TEXT.readingGone };
      if (!sameReading(cur, asked)) return { ok: false, clearPending: true, say: ACTION_TEXT.readingChanged };
      await deleteTrackerEntry(asked.id);
      return {
        ok: true,
        clearPending: true,
        changed: true,
        say: `Deleted the ${noun}${forSaid} from ${when}.${refill}`,
        chip: chip({
          kind: def.group === 'body' ? 'body' : 'health',
          title: `Deleted ${noun}`,
          detail,
          // The same id and every column back (no Health Connect call, no reminders). A deleted custom tracker took
          // its rows with it, so its record stays gone.
          undo: async () => {
            if (!(await allTrackers()).some((d) => d.id === asked.tracker)) return false;
            return restoreTrackerEntry(asked);
          },
        }),
      };
    },
  };
  return { ok: true, pending: confirm };
}

/** The dose's own medication by its short name; never medById, which falls back to semaglutide. */
function doseMed(dose: Pick<Dose, 'medication'>): string {
  const id = String(dose.medication ?? '');
  const m = GLP1_MEDS.find((x) => x.id === id);
  return !m || id.startsWith('other') ? 'your medication' : m.label.split(' (')[0];
}

/** The delete question for a GLP-1 dose: never its amount, injection site (site labels say "right") or note. */
export function doseQuestion(dose: Pick<Dose, 'medication' | 'day' | 'timestamp'>): string {
  return `Delete the dose of ${doseMed(dose)} from ${whenWords(dose.day, dose.timestamp)}?`;
}

function sameDose(x: Dose, y: Dose): boolean {
  return (
    x.timestamp === y.timestamp &&
    x.day === y.day &&
    x.medication === y.medication &&
    (x.doseMg ?? null) === (y.doseMg ?? null) &&
    (x.site ?? null) === (y.site ?? null) &&
    (x.note ?? null) === (y.note ?? null)
  );
}

/** delete_dose: a GLP-1 dose logged by mistake, asked about first. Nothing is computed, suggested or written to settings. */
async function deleteDoseAction(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  const settings = await getGlp1Settings();
  if (!settings.enabled) {
    const glp1Href = screenHref('glp1');
    return {
      ok: false,
      say: ACTION_TEXT.glp1OffDelete,
      chip: glp1Href ? chip({ kind: 'open', title: 'Open GLP-1', openHref: glp1Href }) : undefined,
    };
  }
  const all = [...(await getDoses(500))].sort((x, y) => y.timestamp - x.timestamp || y.id - x.id);
  if (!all.length) return { ok: false, say: ACTION_TEXT.noDoses };
  const today = dayKey();
  let saidDay: string | null = null;
  if (a.day) {
    saidDay = resolveDay(a.day, today, 'past');
    if (!saidDay) return ask(ACTION_TEXT.whichDay);
  }
  const day = saidDay ?? today;
  const clock = a.time !== null ? parseClock(a.time) : null;
  // Never a dose this turn's plan just logged: "I logged my shot twice, delete the second one" is the newest after that.
  const created = env.createdThisTurn;
  const doses = all.filter((d) => !created?.has(`dose:${d.id}`) && (!saidDay || d.day === saidDay));
  let dose: Dose | null;
  if (clock !== null) {
    const near = nearestByClock(
      doses.filter((d) => d.day === day),
      clock,
      (d) => d.timestamp,
    );
    if ('tie' in near) return ask(`Which dose: ${clockOf(near.tie[0].timestamp)} or ${clockOf(near.tie[1].timestamp)}?`);
    dose = 'pick' in near ? near.pick : null;
  } else dose = doses[0] ?? null;
  if (!dose) {
    return { ok: false, say: clock !== null ? `I can't find a GLP-1 dose near ${sayClock(clock)}${dayTail(day)}.` : `I can't find a GLP-1 dose ${onDay(day)}.` };
  }
  const asked: Dose = { ...dose };
  const med = doseMed(asked);
  const when = whenWords(asked.day, asked.timestamp);
  const confirm: PendingConfirm = {
    kind: 'confirm',
    id: newId('confirm'),
    question: doseQuestion(asked),
    askedTurn: 0,
    promptSpokenAt: 0,
    run: async () => {
      if (!(await getGlp1Settings()).enabled) return { ok: false, clearPending: true, say: ACTION_TEXT.glp1OffDelete };
      const cur = await getDose(asked.id);
      if (!cur) return { ok: false, clearPending: true, say: ACTION_TEXT.doseGone };
      if (!sameDose(cur, asked)) return { ok: false, clearPending: true, say: ACTION_TEXT.doseChanged };
      await deleteDose(asked.id);
      return {
        ok: true,
        clearPending: true,
        changed: true,
        say: `Deleted the GLP-1 dose from ${when}.`,
        chip: chip({
          kind: 'health',
          title: 'Deleted GLP-1 dose',
          detail: `${med} · ${dayWord(asked.day)} ${clockOf(asked.timestamp)}`,
          // The same id, day and note back; the dose reminder is schedule-only, so nothing is rescheduled.
          undo: () => restoreDose(asked),
        }),
      };
    },
  };
  return { ok: true, pending: confirm };
}

/** The delete question for a finished fast (one belongs to the day it began). */
export function fastQuestion(f: Fast): string {
  return `Delete the fast that began ${clockWords(f.startTs)} and lasted ${durationWords(fastHours(f))}?`;
}

/**
 * delete_fast: a finished fast, asked about first. A running fast is never deleted (end_fast ends it), and Undo puts it
 * back finished, never running, so the under-18 fasting rules are untouched.
 */
async function deleteFastAction(a: PlannedAction): Promise<ActionOutcome> {
  const today = dayKey();
  let day: string | null = null;
  if (a.day) {
    day = resolveDay(a.day, today, 'past');
    if (!day) return ask(ACTION_TEXT.whichFastDay);
  }
  const clock = a.time !== null ? parseClock(a.time) : null;
  const active = await getActiveFast();
  const history = (await getFastHistory(500)).filter((f) => f.endTs != null);
  const began = (f: Fast) => dayKey(new Date(f.startTs));
  let fast: Fast | null = null;
  if (day === null && clock === null) {
    fast = history[0] ?? null;
    if (!fast) return { ok: false, say: active ? ACTION_TEXT.fastRunning : ACTION_TEXT.noFinishedFast };
  } else {
    let cands: Fast[];
    if (day !== null) {
      const d = day;
      const beganThen = history.filter((f) => began(f) === d);
      if (!beganThen.length && active && began(active) === d) return { ok: false, say: ACTION_TEXT.fastRunning };
      // None began that day: the one that ended on it.
      cands = beganThen.length ? beganThen : history.filter((f) => dayKey(new Date(f.endTs as number)) === d);
      if (!cands.length) return { ok: false, say: `I can't find a fast that began ${onDay(d)}.` };
    } else {
      // A clock with no day (often the answer to "Which fast", which lists one day's fasts): today or yesterday.
      const yesterday = addDays(today, -1);
      cands = history.filter((f) => began(f) === today || began(f) === yesterday);
    }
    if (clock !== null) {
      // Of two equally near, the newer (history is newest first).
      const near = nearestByClock(cands, clock, (f) => f.startTs);
      fast = 'pick' in near ? near.pick : 'tie' in near ? near.tie[0] : null;
      if (!fast) return { ok: false, say: `I can't find a fast that began near ${sayClock(clock)}${day !== null ? ` ${onDay(day)}` : ''}.` };
    } else if (cands.length > 1) {
      const [x, y] = cands;
      // Two that began in the same minute could never be told apart by their clocks: the newer one is meant.
      if (clockWords(x.startTs) === clockWords(y.startTs)) fast = x;
      else return ask(`Which fast: the one that began ${clockWords(x.startTs)} or the one that began ${clockWords(y.startTs)}?`);
    } else fast = cands[0];
  }
  const asked: Fast = { ...fast };
  const confirm: PendingConfirm = {
    kind: 'confirm',
    id: newId('confirm'),
    question: fastQuestion(asked),
    askedTurn: 0,
    promptSpokenAt: 0,
    run: async () => {
      const cur = await getFast(asked.id);
      if (!cur) return { ok: false, clearPending: true, say: ACTION_TEXT.fastGone };
      // Reopened meanwhile (end_fast's Undo): a running fast is never deleted.
      if (cur.endTs == null) return { ok: false, clearPending: true, say: ACTION_TEXT.fastRunning };
      if (cur.startTs !== asked.startTs || cur.endTs !== asked.endTs || cur.targetHours !== asked.targetHours || cur.protocol !== asked.protocol) {
        return { ok: false, clearPending: true, say: ACTION_TEXT.fastChanged };
      }
      await deleteFast(asked.id);
      const start = clockWords(asked.startTs);
      return {
        ok: true,
        clearPending: true,
        changed: true,
        say: `Deleted the fast that began ${start}.`,
        chip: chip({
          kind: 'health',
          title: 'Deleted fast',
          detail: `${durationWords(fastHours(asked))} · began ${start}`,
          // Finished, with its id (never startFast, never running); finished fasts drive no reminders.
          undo: () => restoreFast(asked),
        }),
      };
    },
  };
  return { ok: true, pending: confirm };
}

/* ------------------------------------------------------------------ reminders and settings */

/** Spoken names for the built-in reminders (ACTION_DOCS lists them) -> their ids in remindersCore.ts. */
const REMINDER_ALIASES: Record<string, string> = {
  water: 'water',
  drink: 'water',
  breakfast: 'breakfast',
  lunch: 'lunch',
  dinner: 'dinner',
  supper: 'dinner',
  evening: 'evening',
  night: 'evening',
  'end of day': 'evening',
  'end of day check': 'evening',
  weigh: 'weigh',
  'weigh in': 'weigh',
  weighin: 'weigh',
  weight: 'weigh',
  'weigh myself': 'weigh',
  scale: 'weigh',
  'weekly review': 'weekly-review',
  'week review': 'weekly-review',
  weekly: 'weekly-review',
  review: 'weekly-review',
};

function findReminder(list: Reminder[], targetId: string | null, name: string | null): Reminder | null | 'ambiguous' {
  const rid = idString(targetId, 'reminder-');
  if (rid) {
    const hit = list.find((r) => r.id === rid);
    if (hit) return hit;
  }
  if (!name) return null;
  const key = normalizeSpeech(name)
    .replace(/\b(reminders?|alerts?|notifications?|my|the|to)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const alias = REMINDER_ALIASES[key];
  if (alias) return list.find((r) => r.id === alias) ?? null;
  const m = bestMatch(name, list, (r) => r.label);
  if (m.clear) return m.best;
  return m.candidates.length ? 'ambiguous' : null;
}

/** The same reminder settings (what set_reminder writes and the Reminders screen edits). */
function sameReminder(x: Reminder, y: Reminder): boolean {
  const days = (r: Reminder) => [...(r.days ?? [])].sort((p, q) => p - q).join(',');
  return x.enabled === y.enabled && x.minutes === y.minutes && days(x) === days(y) && x.label === y.label && x.body === y.body;
}

function daysWords(days: number[]): string {
  if (days.length === 0 || days.length === 7) return ' every day';
  const key = [...days].sort((x, y) => x - y).join(',');
  if (key === '1,2,3,4,5') return ' on weekdays';
  if (key === '6,7') return ' on weekends';
  const names = days.map((d) => REMINDER_DAY_NAMES[d - 1]).filter(Boolean);
  return names.length === 1 ? ` on ${names[0]}s` : ` on ${listWords(names)}`;
}

/** The two alert switches on the Reminders screen (remindersCore ReminderPrefs.fastEnd / glp1Dose). */
const ALERTS = [
  { key: 'fastEnd', re: /\bfast(s|ing)?\b/, label: 'Fast-finished' },
  { key: 'glp1Dose', re: /\b(glp ?1|glp one|dose|doses|injection|shot|ozempic|wegovy|mounjaro|zepbound|semaglutide|tirzepatide)\b/, label: 'GLP-1 dose' },
] as const;

/** set_reminder for an alert: on or off only (it has no time or days of its own, and never a dose). */
async function setAlert(alert: (typeof ALERTS)[number], a: PlannedAction, prefs: ReminderPrefs): Promise<ActionOutcome> {
  if (a.on === null) return ask(ACTION_TEXT.alertHow);
  const on = a.on;
  const key = alert.key;
  const before = prefs[key];
  if (before === on) return { ok: true, say: `The ${alert.label.toLowerCase()} alert is already ${on ? 'on' : 'off'}.` };
  if (on && remindersSupported && !(await ensurePermission().catch(() => false))) return { ok: false, say: ACTION_TEXT.notificationsBlocked };
  await saveReminderPrefs({ ...prefs, [key]: on });
  await rescheduleAll().catch(() => 0);
  let say = `${alert.label} alert ${on ? 'on' : 'off'}.`;
  if (on && key === 'glp1Dose' && !(await getGlp1Settings()).enabled) say += ` ${ACTION_TEXT.alertGlp1Off}`;
  if (!remindersSupported) say += ` ${ACTION_TEXT.webReminders}`;
  return {
    ok: true,
    changed: true,
    say,
    chip: chip({
      kind: 'settings',
      title: `${alert.label} alert ${on ? 'on' : 'off'}`,
      undo: async () => {
        const cur = await getReminderPrefs();
        if (cur[key] !== on) return false;
        await saveReminderPrefs({ ...cur, [key]: before });
        await rescheduleAll().catch(() => 0);
        return true;
      },
    }),
  };
}

/** set_reminder option delete: a custom reminder only, after asking; Undo puts it back where it was. */
async function deleteReminderAction(a: PlannedAction): Promise<ActionOutcome> {
  const prefs = await getReminderPrefs();
  const found = findReminder(prefs.list, a.targetId, a.name);
  if (found === 'ambiguous' || !found) return ask(ACTION_TEXT.whichReminder);
  if (!found.custom) return { ok: false, say: ACTION_TEXT.reminderBuiltIn };
  const asked: Reminder = { ...found, days: [...(found.days ?? [])] };
  const name = speakableName(asked.label, '');
  const confirm: PendingConfirm = {
    kind: 'confirm',
    id: newId('confirm'),
    question: name ? `Delete the ${name} reminder?` : 'Delete this custom reminder?',
    askedTurn: 0,
    promptSpokenAt: 0,
    run: async () => {
      const cur = await getReminderPrefs();
      const index = cur.list.findIndex((r) => r.id === asked.id);
      if (index < 0) return { ok: false, clearPending: true, say: ACTION_TEXT.reminderGone };
      if (!sameReminder(cur.list[index], asked)) return { ok: false, clearPending: true, say: ACTION_TEXT.reminderChanged };
      await saveReminderPrefs({ ...cur, list: cur.list.filter((r) => r.id !== asked.id) });
      await rescheduleAll().catch(() => 0);
      return {
        ok: true,
        clearPending: true,
        changed: true,
        say: name ? `Deleted the ${name} reminder.` : 'Deleted the reminder.',
        chip: chip({
          kind: 'settings',
          title: `Deleted ${asked.label} reminder`,
          undo: async () => {
            const now = await getReminderPrefs();
            if (now.list.some((r) => r.id === asked.id)) return false;
            const list = [...now.list];
            list.splice(Math.min(index, list.length), 0, asked);
            await saveReminderPrefs({ ...now, list });
            await rescheduleAll().catch(() => 0);
            return true;
          },
        }),
      };
    },
  };
  return { ok: true, pending: confirm };
}

/**
 * set_reminder option test (batch 3): the Reminders screen's test notification. Permission is only read, never asked
 * for (the system dialog would put the app in the background mid-conversation). Nothing to undo.
 */
async function testNotification(): Promise<ActionOutcome> {
  if (!remindersSupported) return { ok: false, say: ACTION_TEXT.testWeb };
  if (!(await notificationsAllowed())) {
    const href = screenHref('reminders');
    return { ok: false, say: ACTION_TEXT.testOff, chip: href ? chip({ kind: 'open', title: SCREENS.reminders.label, openHref: href }) : undefined };
  }
  await sendTest();
  return { ok: true, say: ACTION_TEXT.testSent, chip: chip({ kind: 'settings', title: 'Test notification sent' }) };
}

async function setReminder(a: PlannedAction): Promise<ActionOutcome> {
  if (a.option === 'delete') return deleteReminderAction(a);
  if (a.option === 'test') return testNotification();
  const minutes = a.time !== null ? parseClock(a.time) : null;
  if (a.time !== null && minutes === null) return ask(PLAN_NOTES.time);
  // The weekdays they said (normalisePlan kept them only with a day word in what they said).
  // (`!= null`: an action built in code may leave days out altogether.)
  const days = a.days != null ? parseWeekdays(a.days) : null;
  if (a.days != null && days === null) return ask(PLAN_NOTES.days);
  // Read fresh right before writing: reminder settings are one object, and the screen may have changed it.
  const prefs = await getReminderPrefs();
  const isNew = !a.targetId && !!a.name && normalizeSpeech(a.name) === 'custom';
  // The fast-finished and GLP-1 dose alerts, unless the words clearly name one of the reminders.
  if (!isNew && !a.targetId && a.name) {
    const alert = ALERTS.find((x) => x.re.test(normalizeSpeech(a.name ?? '')));
    const named = findReminder(prefs.list, null, a.name);
    if (alert && (named === null || named === 'ambiguous')) return setAlert(alert, a, prefs);
  }
  let before: Reminder | null = null;
  let updated: Reminder;
  if (isNew) {
    const label = a.text?.trim();
    if (!label) return ask(ACTION_TEXT.reminderLabel);
    if (minutes === null) return ask(PLAN_NOTES.time);
    // reminders.tsx's shape; the counter keeps two made in the same millisecond apart.
    updated = { id: `custom_${Date.now().toString(36)}${(seq++).toString(36)}`, label, body: label, minutes, days: days ?? [], enabled: true, custom: true };
  } else {
    const found = findReminder(prefs.list, a.targetId, a.name);
    if (found === 'ambiguous' || !found) return ask(ACTION_TEXT.whichReminder);
    before = found;
    // Setting a time or days means they want it on, unless they said off.
    const enabled = a.on ?? (minutes !== null || days !== null ? true : found.enabled);
    updated = { ...found, enabled, minutes: minutes ?? found.minutes, days: days ?? found.days };
  }
  // Turning one on asks for notification permission first, as the screen does; refused means nothing is saved.
  if (updated.enabled && !before?.enabled && remindersSupported && !(await ensurePermission().catch(() => false))) {
    return { ok: false, say: ACTION_TEXT.notificationsBlocked };
  }
  const next = { ...prefs, list: isNew ? [...prefs.list, updated] : prefs.list.map((r) => (r.id === updated.id ? updated : r)) };
  await saveReminderPrefs(next);
  // Rebuilds every reminder from settings and leaves a running rest alert alone.
  await rescheduleAll().catch(() => 0);
  const prevReminder = before;
  const when = `${sayClock(updated.minutes)}${daysWords(updated.days)}`;
  // Custom labels are the person's own words, so they go through speakableName(); built-in labels are fixed.
  const name = updated.custom ? speakableName(updated.label, '') : updated.label;
  const say = isNew
    ? `Reminder set${name ? `: ${name},` : ''} at ${when}.`
    : updated.enabled
      ? `${name || 'That'} reminder on at ${when}.`
      : `${name || 'That'} reminder off.`;
  return {
    ok: true,
    changed: true,
    say: remindersSupported ? say : `${say} ${ACTION_TEXT.webReminders}`,
    chip: chip({
      kind: 'settings',
      title: `${updated.label} reminder ${updated.enabled ? 'on' : 'off'}`,
      detail: updated.enabled ? `${sayClock(updated.minutes)}${daysWords(updated.days)}` : undefined,
      // Puts back only this reminder (or removes the new one), and only while it still holds what this wrote: an edit
      // made since on the Reminders screen wins over an old Undo (the controller then says it was left).
      undo: async () => {
        const cur = await getReminderPrefs();
        const now = cur.list.find((r) => r.id === updated.id);
        if (!now || !sameReminder(now, updated)) return false;
        const list = prevReminder ? cur.list.map((r) => (r.id === prevReminder.id ? prevReminder : r)) : cur.list.filter((r) => r.id !== updated.id);
        await saveReminderPrefs({ ...cur, list });
        await rescheduleAll().catch(() => 0);
        return true;
      },
    }),
  };
}

const UNIT_NAME: Record<WeightUnit, string> = { kg: 'kilograms', lb: 'pounds' };

async function setUnits(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  const unit: WeightUnit | null = a.option === 'kg' || a.option === 'lb' ? a.option : null;
  if (!unit) return ask(ACTION_TEXT.unitsWhich);
  const prev = env.unit;
  if (prev === unit) return { ok: true, say: `Weights already show in ${UNIT_NAME[unit]}.` };
  // useApp().setUnit, the only way that keeps the store and the saved setting together.
  await env.setUnit(unit);
  return {
    ok: true,
    changed: true,
    say: `Weights now show in ${UNIT_NAME[unit]}.`,
    chip: chip({ kind: 'settings', title: `Units: ${UNIT_NAME[unit]}`, undo: () => env.setUnit(prev) }),
  };
}

const APPEARANCE_SAY: Record<Appearance, string> = {
  dark: 'Dark mode on.',
  light: 'Light mode on.',
  system: 'Appearance now follows your phone.',
};

/** The AI bubble's saved corner (components/ai-bubble.tsx); none saved means bottom right. */
const BUBBLE_KEY = 'macrosnap.aiCorner';
type BubbleCorner = 'tl' | 'tr' | 'bl' | 'br';
const isCorner = (v: string | null | undefined): v is BubbleCorner => v === 'tl' || v === 'tr' || v === 'bl' || v === 'br';

/**
 * set_appearance bubble_* (batch 3): the bubble's corner, as dragging it saves it (it reads the key again when the
 * voice sheet closes). Never said by its corner words. Undo puts the old corner back, or no saved corner at all,
 * while the corner is still this one (dragged since: left).
 */
async function setBubbleCorner(option: string): Promise<ActionOutcome> {
  const corner = option.slice('bubble_'.length);
  if (!isCorner(corner)) return ask(ACTION_TEXT.bubbleWhich);
  const stored = await kv.get(BUBBLE_KEY);
  const prev = isCorner(stored) ? stored : null;
  if ((prev ?? 'br') === corner) return { ok: true, say: ACTION_TEXT.bubbleThere };
  await kv.set(BUBBLE_KEY, corner);
  return {
    ok: true,
    changed: true,
    say: ACTION_TEXT.bubbleMoved,
    chip: chip({
      kind: 'settings',
      title: 'Moved the AI bubble',
      undo: async () => {
        if ((await kv.get(BUBBLE_KEY)) !== corner) return false;
        if (prev) await kv.set(BUBBLE_KEY, prev);
        else await kv.remove(BUBBLE_KEY);
        return true;
      },
    }),
  };
}

async function setAppearanceAction(a: PlannedAction): Promise<ActionOutcome> {
  if (a.option?.startsWith('bubble_')) return setBubbleCorner(a.option);
  const mode: Appearance | null = a.option === 'dark' || a.option === 'light' || a.option === 'system' ? a.option : null;
  if (!mode) return ask(ACTION_TEXT.appearanceWhich);
  const stored = await kv.get(APPEARANCE_KEY);
  const prev: Appearance = stored === 'dark' || stored === 'light' ? stored : 'system';
  if (prev === mode) return { ok: true, say: APPEARANCE_SAY[mode] };
  // Both, as Settings does: setAppearance() re-themes now, the saved key keeps it after a relaunch.
  setAppearance(mode);
  await kv.set(APPEARANCE_KEY, mode);
  return {
    ok: true,
    changed: true,
    say: APPEARANCE_SAY[mode],
    chip: chip({
      kind: 'settings',
      title: `Appearance: ${mode === 'system' ? 'Auto' : mode === 'dark' ? 'Dark' : 'Light'}`,
      undo: async () => {
        setAppearance(prev);
        await kv.set(APPEARANCE_KEY, prev);
      },
    }),
  };
}

/**
 * ask_coach option clear (batch 3): the coach chat's Clear, asked first. Undo writes the messages back while the chat
 * is still empty (a message asked since: left).
 */
async function clearCoachAction(): Promise<ActionOutcome> {
  const count = (await getCoachHistory()).length;
  if (!count) return { ok: true, say: ACTION_TEXT.coachChatEmpty };
  const confirm: PendingConfirm = {
    kind: 'confirm',
    id: newId('confirm'),
    question: count === 1 ? 'Clear the one message in the coach chat?' : `Clear all ${count} messages in the coach chat?`,
    askedTurn: 0,
    promptSpokenAt: 0,
    run: async () => {
      // Read again at the yes: whatever the chat holds then is what goes, and what Undo puts back.
      const snapshot = await getCoachHistory();
      if (!snapshot.length) return { ok: true, clearPending: true, say: ACTION_TEXT.coachChatEmpty };
      await clearCoachHistory();
      return {
        ok: true,
        clearPending: true,
        changed: true,
        say: ACTION_TEXT.coachCleared,
        chip: chip({
          kind: 'settings',
          title: 'Cleared the coach chat',
          detail: `${snapshot.length} ${snapshot.length === 1 ? 'message' : 'messages'}`,
          undo: () => restoreCoachHistory(snapshot),
        }),
      };
    },
  };
  return { ok: true, pending: confirm };
}

async function askCoachAction(a: PlannedAction, env: ActionEnv): Promise<ActionOutcome> {
  if (a.option === 'clear') return clearCoachAction();
  const q = a.text?.trim();
  if (!q) return ask(ACTION_TEXT.askWhat);
  let messages: CoachMessage[];
  try {
    // The coach's own prompt and context (with its teen-safety rules); the exchange is also saved in the coach chat.
    // The turn's signal stops it (and keeps it out of the chat) when the person moves on or it runs too long.
    messages = await askCoach(env.profile, env.targets, q, { signal: env.signal });
  } catch (e) {
    return aiFailure(e);
  }
  const last = messages[messages.length - 1];
  const reply = last && last.role === 'assistant' ? last.text.trim() : '';
  return reply ? { ok: true, say: reply, modelSay: true } : { ok: false, say: ACTION_TEXT.coachEmpty };
}

/* ------------------------------------------------------------------ the executor */

/**
 * `pending` is what waits for an answer. A new card simply comes back as outcome.pending, and the controller decides
 * what happens to one already waiting (and says so). log_weight reads it (a weigh-in settles that day's own "big
 * change" question), and save_meal (never a waiting food card).
 */
export async function executeAction(action: PlannedAction, env: ActionEnv, pending: Pending | null): Promise<ActionOutcome> {
  // The controller handles these itself; one arriving here is a wiring mistake, so nothing is done.
  if ((CONTROLLER_ACTION_TYPES as readonly ActionType[]).includes(action.type)) return { ok: false, say: ACTION_TEXT.notHere };
  try {
    if ((GYM_ACTION_TYPES as readonly ActionType[]).includes(action.type)) return await executeGymAction(action, env);
    switch (action.type) {
      case 'open_screen':
        return await openScreen(action);
      case 'show_day':
        return showDay(action, env);
      case 'log_food':
        return await logFood(action, env);
      case 'log_saved':
        return await logSaved(action, env);
      case 'log_planned':
        return await logPlanned(action, env);
      case 'copy_meals':
        return await copyMealsAction(action, env);
      case 'add_water':
        return await addWaterAction(action);
      case 'log_supplement':
        return await logSupplementAction(action, env);
      case 'edit_supplement':
        return await editSupplementAction(action);
      case 'set_autolog':
        return await setAutologAction(action);
      case 'create_tracker':
        return await createTrackerAction(action);
      case 'delete_meal':
        return await deleteMealAction(action, env);
      case 'edit_meal':
        return await editMealAction(action, env);
      case 'save_meal':
        return await saveMealAction(action, env, pending);
      case 'scan_food':
        return { ok: true, navigate: APP_ROUTES.scan, handOff: true, say: ACTION_TEXT.scan };
      case 'scan_barcode':
        return { ok: true, navigate: APP_ROUTES.barcode, handOff: true, say: ACTION_TEXT.barcode };
      case 'log_weight':
        return await logWeightAction(action, env, pending);
      case 'log_tracker':
        return await logTracker(action, env);
      case 'log_glucose':
        return await logGlucose(action, env);
      case 'start_fast':
        return await startFastAction(action, env);
      case 'end_fast':
        return await endFastAction(action, env);
      case 'log_glp1_dose':
        return await logGlp1Dose(action, env);
      case 'log_side_effect':
        return await logSideEffect(action, env);
      case 'delete_reading':
        return await deleteReadingAction(action, env);
      case 'delete_dose':
        return await deleteDoseAction(action, env);
      case 'delete_fast':
        return await deleteFastAction(action);
      case 'plan_meal':
        return action.option === 'remove' ? await removePlanMeal(action) : await planMeal(action);
      case 'add_shopping':
        return await addShopping(action);
      case 'edit_shopping':
        return await editShopping(action);
      case 'plan_week':
        return await planWeekAction(action, env);
      case 'set_fast_protocol':
        return await setFastProtocolAction(action, env);
      case 'set_nutrient_panel':
        return await setNutrientPanelAction(action, env);
      case 'health_sync':
        return await healthSyncAction();
      case 'suggest_meal':
        return await suggestMealAction(action, env);
      case 'set_glass_size':
        return await setGlassSize(action);
      case 'set_reminder':
        return await setReminder(action);
      case 'set_units':
        return await setUnits(action, env);
      case 'set_appearance':
        return await setAppearanceAction(action);
      case 'ask_coach':
        return await askCoachAction(action, env);
      default:
        return { ok: false, say: ACTION_TEXT.notHere };
    }
  } catch {
    // A database or platform error: nothing to read out but that it failed.
    return { ok: false, say: ACTION_TEXT.failed };
  }
}

export async function prepareActions(): Promise<void> {
  try {
    // The 2.3 MB USDA file describeMeal and the card need; and the gym's exercise list. Fire and forget.
    void loadNutrientDb().catch(() => undefined);
    void Promise.resolve()
      .then(prepareGym)
      .catch(() => undefined);
  } catch {
    // Warm-up only: the first lookup loads them instead.
  }
}

export const actionsModule = {
  executeAction,
  confirmPending,
  cancelPending,
  fixPendingFood,
  openFullCard,
  summarisePending,
  pendingQuestion,
  prepareActions,
} satisfies ActionsModule;
