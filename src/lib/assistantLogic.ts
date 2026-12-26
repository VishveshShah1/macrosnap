import {
  ACTION_MEALS,
  ACTION_OPTIONS,
  ACTION_TARGET_PREFIXES,
  ACTION_TYPES,
  ACTION_UNITS,
  EXPORT_DAYS,
  SCREEN_IDS,
  isCardAction,
  type ActionMeal,
  type ActionType,
  type ActionUnit,
  type LocalIntent,
  type NormaliseContext,
  type PlanResult,
  type PlannedAction,
} from './assistantTypes';
import { addDays, dayKey } from './day';
import { normalizeForSearch } from './search';
import { KG_PER_LB, type WeightUnit } from './units';
import { parseSpokenSet, repCountsHeard } from './voiceSet';

/**
 * Pure helpers for the voice assistant: no native imports, no database, no network, so all of it is unit-tested
 * (e2e/unit/assistantLogic.test.js). normalisePlan() is the boundary between what the model returns and what the app
 * does; the rest reads spoken words, numbers, days and names the same way everywhere.
 */

/* ------------------------------------------------------------ local intents */

/** Lower-case words with punctuation removed, for matching what was said. */
export function normalizeSpeech(text: string): string {
  return normalizeForSearch(text).replace(/\s+/g, ' ').trim();
}

// Said around a command without changing it ("um yes please", "okay macrosnap").
const FILLER = new Set(['um', 'uh', 'ah', 'er', 'oh', 'hey', 'hmm', 'macrosnap', 'macro', 'snap', 'please', 'just', 'so', 'well']);

const YES = new Set([
  'yes', 'yeah', 'yep', 'yup', 'ya', 'yah', 'yea', 'sure', 'ok', 'okay', 'correct', 'right', 'thats right',
  'that is right', 'thats correct', 'that is correct', 'do it', 'go ahead', 'log it', 'save it', 'add it',
  'confirm', 'confirmed', 'sounds good', 'looks good', 'perfect', 'yes please', 'absolutely', 'definitely',
  'affirmative', 'log it anyway', 'save it anyway', 'yes log it', 'yeah log it', 'yes save it', 'yes thats right',
  'yes correct', 'yeah thats right', 'uh huh', 'mhm', 'mm hmm', 'yes do it', 'sure thing', 'go for it',
  'yes go ahead', 'yeah go ahead', 'ok log it', 'okay log it', 'yes add it', 'yep log it',
]);

const NO = new Set([
  'no', 'nope', 'nah', 'no thanks', 'no thank you', 'cancel', 'cancel it', 'cancel that', 'never mind',
  'nevermind', 'dont', 'dont log it', 'dont save it', 'dont do it', 'dont add it', 'no dont', 'forget it',
  'forget that', 'no cancel', 'not now', 'wrong', 'thats wrong', 'that is wrong', 'no thats wrong', 'no way',
  'no no', 'leave it', 'skip it', 'skip that', 'throw it away', 'discard it', 'get rid of it',
]);

// Not 'go back': on Log sets that means "back a screen" and must never delete the last set.
const UNDO = new Set([
  'undo', 'undo that', 'undo it', 'undo the last one', 'undo last', 'undo the last thing', 'take that back',
  'take it back', 'delete that', 'remove that', 'scratch that', 'revert', 'revert that', 'oops', 'oops undo',
  'oops undo that', 'remove the last one', 'delete the last one', 'undo please',
]);

const STOP = new Set([
  'stop', 'stop listening', 'thats all', 'that is all', 'thats it', 'that will be all', 'thank you', 'thanks',
  'thanks thats all', 'thank you thats all', 'thanks thats it', 'bye', 'goodbye', 'good bye', 'bye bye',
  'see you', 'see ya', 'done', 'im done', 'i am done', 'all done', 'close', 'close it', 'go away', 'quiet',
  'be quiet', 'nothing', 'nothing else', 'no thats all', 'no thats it', 'no thanks thats all', 'exit',
  'im good', 'i am good', 'all good', 'thats everything', 'cheers', 'okay thanks', 'ok thanks', 'okay thank you',
  'ok thank you', 'great thanks', 'perfect thanks', 'cool thanks',
]);

/** STOP words that mean "this set/workout is finished" while a workout is live; the controller sends them to the planner then. */
export const WORKOUT_DONE_WORDS = new Set(['done', 'im done', 'i am done', 'all done']);

function stripFiller(words: string[]): string[] {
  let a = 0;
  let b = words.length;
  while (a < b && FILLER.has(words[a])) a++;
  while (b > a && FILLER.has(words[b - 1])) b--;
  return words.slice(a, b);
}

/** The utterance as matched against the local word lists (fillers removed). */
export function localPhrase(text: string): string {
  return stripFiller(normalizeSpeech(text).split(' ').filter(Boolean)).join(' ');
}

/**
 * The few replies handled in code, without an AI call: only when the WHOLE utterance is one of them (so "log
 * chicken" or "no, make it three eggs" are left for the planner).
 */
export function localIntent(text: string): LocalIntent | null {
  const phrase = localPhrase(text);
  if (!phrase) return null;
  if (STOP.has(phrase)) return 'stop';
  if (UNDO.has(phrase)) return 'undo';
  if (NO.has(phrase)) return 'no';
  if (YES.has(phrase)) return 'yes';
  return null;
}

const STRONG_YES = ['yes', 'yeah', 'yep', 'yup', 'sure', 'okay', 'ok', 'correct', 'log it', 'save it', 'add it', 'go ahead', 'do it', 'confirm', 'sounds good', 'looks good', 'perfect', 'absolutely', 'definitely'];
const STRONG_SINGLE = ['yes', 'yeah', 'yep', 'yup', 'okay', 'ok', 'sure', 'no', 'nope', 'cancel', 'undo', 'stop', 'correct', 'confirm'];

const hasPhrase = (padded: string, phrase: string) => padded.includes(` ${phrase} `);

/** True when the utterance clearly says yes somewhere ("yeah, that's right"). A planner `confirm` on a food card needs this. */
export function hasYesPhrase(text: string): boolean {
  const padded = ` ${normalizeSpeech(text)} `;
  return STRONG_YES.some((p) => hasPhrase(padded, p));
}

/**
 * A yes word said as a lead-in ("Sure, ", "Okay! "). The separators never take a minus sign or a point that starts a
 * number ("Okay, -0.42 kg", "Sure, .5 mg").
 */
const YES_LEAD = /^(?:(?:yes|yeah|yep|yup|sure|okay|ok|perfect|absolutely|definitely|sounds good|looks good)\b(?:[\s,!:;—–]|[.-](?![\d.]))*)+/i;

/** A sentence without a yes word that only leads it ("Sure, here's the estimate." → "Here's the estimate."). */
export function withoutYesLead(sentence: string): string {
  const rest = sentence.replace(YES_LEAD, '');
  return rest === sentence ? sentence : rest.charAt(0).toUpperCase() + rest.slice(1);
}

/** Words that invite an answer without a question mark ("Let me know if…", "Say the word…", "Happy to…"). */
const INVITES_ANSWER =
  /\b(let me know|tell me|just say|say yes|say the word|if you want|if you['’]d like|if you would like|if you like|want me to|shall i|should i|happy to|unless you|if that helps|or not)\b/i;
/** An offer to do something in the app ("I can add a protein shake as well."). */
const OFFERS_ACTION = /\b(i can|i could)\b[^.!?]{0,40}\b(add|log|start|set|remind|save|put|track|record|note)\b/i;

/**
 * True when a sentence invites a plain yes or no without asking: in so many words ("Let me know if it was skim.",
 * "Say yes and I'll log the water too.", "I can add a protein shake as well."), or with a yes word other than a leading
 * one ("Sure, here's the estimate." doesn't count). The controller's gate holds a yes after such a reply, and a food
 * card never shows one.
 */
export function invitesAnswer(sentence: string): boolean {
  return INVITES_ANSWER.test(sentence) || OFFERS_ACTION.test(sentence) || hasYesPhrase(withoutYesLead(sentence));
}

/** An explicit request for an answer ("Let me know if…", "Say yes…"), with no question mark needed. */
const ASKS_FOR_REPLY = /\b(let me know|tell me|say yes|say the word|just say|want me to|shall i|should i)\b/i;

/**
 * Narrower than invitesAnswer, for an AI note on a food card: a question, or an explicit request for an answer. An
 * assumption note that merely contains "sure", "or not" or "definitely" ("Assumed whole milk, not sure of the size.")
 * is the card's information and stays.
 */
export function asksForReply(sentence: string): boolean {
  return sentence.includes('?') || ASKS_FOR_REPLY.test(sentence);
}

/**
 * True when the text contains ANY phrase the local matcher would act on, single words included ("right", "done",
 * "sure"). Strict on purpose: it vets the app's own spoken questions and notes, which must never be answerable by
 * their own echo.
 */
export function hasLocalIntentPhrase(text: string): boolean {
  const padded = ` ${normalizeSpeech(text)} `;
  if (STRONG_SINGLE.some((w) => hasPhrase(padded, w))) return true;
  for (const set of [YES, NO, UNDO, STOP]) {
    for (const p of set) if (hasPhrase(padded, p)) return true;
  }
  return false;
}

/** Every sentence normalisePlan may add (exported so the unit test can prove none of them is answerable by echo). */
export const PLAN_NOTES = {
  reask: 'I need a clear answer to that question.',
  noClearYes: "I didn't catch a clear answer.",
  dose: 'What dose did you take, in milligrams?',
  insulin: 'How many units did you take?',
  medication: 'What did you take, and how much?',
  weight: 'How much do you weigh?',
  glucose: 'What was the blood sugar reading?',
  planWhich: 'I can plan saved meals, recipes or menu items. Which one?',
  time: 'What time should it be?',
  oneCard: 'Tell me the next one after this.',
  partial: "I couldn't do part of that.",
  editWhich: 'Which meal should I change?',
  editWhat: 'What should I change: the grams, the meal, the day or the time?',
  grams: 'Say the new amount with its unit, like 300 grams.',
  editCard: 'A food card is waiting. Answer it first, then tell me the change to the logged meal again.',
  saveAfterCard: 'Once the card is logged, ask me again to keep it as a saved meal.',
  saveWhich: 'Which logged meal should I keep?',
  cardio: 'Say the whole session with the minutes, like 30 minutes, 5 k.',
  whichReading: 'Which tracker was the reading in?',
  describeFood: "Tell me the food and how much, and I'll estimate it.",
  planRemoveWhich: 'Say which planned meal to take off, and its day.',
  shoppingWhich: 'Say which items on the shopping list, by name.',
  days: 'Say the days by name, like weekdays, or Monday and Thursday.',
  glassSize: 'Say the glass size with its unit, like 500 ml.',
  routineWhich: 'Say which routine, by its name.',
  routineExercises: 'Say the exercises by name.',
  routineDays: 'Say the days, like Monday and Thursday.',
  splitDays: 'Say how many days a week, from 2 to 7.',
  supplementWhich: 'Say which supplement, by its name.',
  supplementAmounts: 'Say each nutrient with its amount and unit, like vitamin D 1000 IU.',
  trackerName: 'Say what the tracker is for, like grip strength in kilos.',
  exerciseName: 'Say the exercise name, like hack squat machine.',
  fastProtocol: 'Say the fast you want as your usual, like 16:8 or 14:10.',
  // Batch 3 (docs/voice/BATCH3.md section 2)
  plates: 'Say the total weight on the bar, like 100 kilos.',
  savedAmount: 'Say how much, like 200 grams or 2 servings.',
  servings: 'Say how many servings, like 2 servings.',
  removeWhich: 'Say which food to take out, and from which meal.',
  moveWhere: 'Say the food and where it goes, like the coffee to snacks.',
  exportDays: "Exports cover 7, 30 or 90 days, or a year, so it's the last 30 days.",
  coachClear: 'I left the coach chat as it is.',
  bubbleCorner: 'Say which corner, like top left.',
  programWhich: 'Say which lean bulk program, by its name.',
  copyWhich: 'Which logged meal should I copy?',
  platesUnit: 'Say the weights in one unit, like 100 kilos on a 20 kilo bar.',
} as const;

/* ------------------------------------------------------------ spoken names and days */

const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "today", "yesterday", "tomorrow", a weekday within a week either way, else "November 20". */
export function dayWord(day: string): string {
  const today = dayKey();
  if (day === today) return 'today';
  if (day === addDays(today, -1)) return 'yesterday';
  if (day === addDays(today, 1)) return 'tomorrow';
  const [y, m, d] = day.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  for (let i = -6; i <= 6; i++) if (addDays(today, i) === day) return WEEKDAY_NAMES[date.getDay()];
  return `${MONTH_NAMES[date.getMonth()]} ${date.getDate()}`;
}

/** The day as it follows a sentence: "yesterday", "on Tuesday", "on November 20". */
export function onDay(day: string): string {
  const w = dayWord(day);
  return w === 'today' || w === 'yesterday' || w === 'tomorrow' ? w : `on ${w}`;
}

/** " yesterday" / " on Tuesday", or nothing for today. */
export const dayTail = (day: string) => (day === dayKey() ? '' : ` ${onDay(day)}`);

/** "a, b and c" (or "a or b" with join 'or'). */
export function listWords(words: string[], join = 'and'): string {
  if (words.length <= 1) return words[0] ?? '';
  return `${words.slice(0, -1).join(', ')} ${join} ${words[words.length - 1]}`;
}

/** Titles like "2 × Big Mac": speech turns "×" into "for" (it is written for sets), so say "2 Big Mac" instead. */
export const spokenTitle = (title: string) => title.replace(/(\d+(?:\.\d+)?)\s*×\s*/g, '$1 ');

/**
 * A name fit to read out while something waits for an answer. Names come from the person or the model, and a word
 * like "okay" or "right" in one could be heard back as a reply, so such words are left out; when nothing safe is
 * left, `fallback` is said instead. The screen still shows the real name.
 */
export function speakableName(name: string, fallback: string): string {
  const clean = spokenTitle(name).replace(/\s+/g, ' ').trim();
  if (clean && !hasLocalIntentPhrase(clean)) return clean;
  const kept = clean
    .split(' ')
    .filter((w) => w && !hasLocalIntentPhrase(w))
    .join(' ');
  return kept && !hasLocalIntentPhrase(kept) ? kept : fallback;
}

/* ------------------------------------------------------------ numbers in speech */

const UNIT_WORDS: Record<string, number> = {
  zero: 0, oh: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11,
  twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
};
const TEN_WORDS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const isNumWord = (t: string | undefined) => t !== undefined && (t in UNIT_WORDS || t in TEN_WORDS);

/**
 * What was said as lower-case words for reading numbers: a full stop is dropped ("72.4." and "mg."), a number and
 * the unit run into it are split ("2.5mg", "10u", "72kg"), and "a hundred" reads as "one hundred".
 */
function speechTokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/(\d),(\d{3})/g, '$1$2')
    .replace(/\.(?!\d)/g, ' ')
    .replace(/(\d)([a-z])/g, '$1 $2')
    .replace(/[^a-z0-9.]+/g, ' ')
    .replace(/\ba (hundred|thousand)\b/g, 'one $1')
    .split(' ')
    .filter(Boolean);
}

/** A number found in the words: the index of its first word, and of the word right after it (where its unit would be). */
interface SpokenNumber {
  value: number;
  start: number;
  next: number;
}

function spokenNumbers(tokens: string[]): SpokenNumber[] {
  const out: SpokenNumber[] = [];
  let i = 0;
  while (i < tokens.length) {
    const t = tokens[i];
    // Digits, possibly with a decimal point ("2.5", ".25").
    if (/^\d*\.?\d+$/.test(t)) {
      const start = i;
      let v = parseFloat(t);
      i++;
      if (tokens[i] === 'and' && tokens[i + 1] === 'a' && tokens[i + 2] === 'half') {
        v += 0.5;
        i += 3;
      }
      out.push({ value: v, start, next: i });
      continue;
    }
    if (t === 'half' || (t === 'a' && tokens[i + 1] === 'half')) {
      const start = i;
      i += t === 'a' ? 2 : 1;
      out.push({ value: 0.5, start, next: i });
      continue;
    }
    if (t === 'quarter' || (t === 'a' && tokens[i + 1] === 'quarter')) {
      const start = i;
      i += t === 'a' ? 2 : 1;
      out.push({ value: 0.25, start, next: i });
      continue;
    }
    if (isNumWord(t) || t === 'point') {
      const start = i;
      let total = 0;
      let cur = 0;
      let any = false;
      while (i < tokens.length) {
        const w = tokens[i];
        if (w in UNIT_WORDS) {
          cur += UNIT_WORDS[w];
          any = true;
          i++;
        } else if (w in TEN_WORDS) {
          cur += TEN_WORDS[w];
          any = true;
          i++;
        } else if (w === 'hundred' && any) {
          cur = (cur || 1) * 100;
          i++;
        } else if (w === 'thousand' && any) {
          total += (cur || 1) * 1000;
          cur = 0;
          i++;
        } else if (w === 'and' && any && isNumWord(tokens[i + 1])) {
          i++;
        } else break;
      }
      let v = total + cur;
      if (tokens[i] === 'point') {
        i++;
        let digits = '';
        while (i < tokens.length && (tokens[i] in UNIT_WORDS ? UNIT_WORDS[tokens[i]] <= 9 : /^\d$/.test(tokens[i]))) {
          digits += tokens[i] in UNIT_WORDS ? String(UNIT_WORDS[tokens[i]]) : tokens[i];
          i++;
        }
        if (digits) v += parseFloat(`0.${digits}`);
        any = any || digits.length > 0;
      } else if (tokens[i] === 'and' && tokens[i + 1] === 'a' && (tokens[i + 2] === 'half' || tokens[i + 2] === 'quarter')) {
        v += tokens[i + 2] === 'half' ? 0.5 : 0.25;
        i += 3;
      }
      if (any) out.push({ value: Math.round(v * 1e6) / 1e6, start, next: i });
      else i++;
      continue;
    }
    i++;
  }
  return out;
}

/**
 * Every number in what was said, from digits ("2.5", "0.25", "2.5mg") or words ("two point five", "seven and a half",
 * "zero point two five", "a quarter", "half a", "a hundred").
 */
export function numbersIn(text: string): number[] {
  return spokenNumbers(speechTokens(text)).map((n) => n.value);
}

const said = (n: number, utterance: string) => numbersIn(utterance).some((x) => Math.abs(x - n) < 1e-6);

const MG_WORDS = new Set(['mg', 'mgs', 'milligram', 'milligrams', 'milligramme', 'milligrammes']);
const INSULIN_UNIT_WORDS = new Set(['unit', 'units', 'u', 'iu', 'ius']);
// Words that may sit between a number and its unit: "a quarter of a milligram", "half a unit", "10 international units".
const MG_GAP = new Set(['a', 'an', 'of']);
const INSULIN_GAP = new Set(['a', 'an', 'of', 'international']);
// "95 mg/dL" and "95 milligrams per decilitre" are a blood sugar reading, never a dose.
const PER_DECILITRE = new Set(['dl', 'decilitre', 'decilitres', 'deciliter', 'deciliters']);

/**
 * True when `n` was said as a dose: the number followed by its unit in the person's own words ("2.5 mg", "2.5mg",
 * "two point five milligrams", "10 units"). A count ("one shot", "two pens"), a clock time ("at 8") or a duration
 * ("2 hours ago") is a number without that unit, so it never passes; nor does a unit followed by `notPer` ("mg/dL").
 */
function saidWithUnit(n: number, utterance: string, units: ReadonlySet<string>, gap: ReadonlySet<string>, notPer?: ReadonlySet<string>): boolean {
  const tokens = speechTokens(utterance);
  return spokenNumbers(tokens).some(({ value, next }) => {
    if (Math.abs(value - n) >= 1e-6) return false;
    let i = next;
    for (let skipped = 0; skipped < 3 && i < tokens.length && gap.has(tokens[i]); skipped++) i++;
    if (i >= tokens.length || !units.has(tokens[i])) return false;
    const after = tokens[i + 1] === 'per' ? tokens[i + 2] : tokens[i + 1];
    return !(notPer && after !== undefined && notPer.has(after));
  });
}

/* ------------------------------------------------------------ batch 1 helpers (docs/voice/BATCH1.md, 2.3-2.6) */

/** getRecentFoods' dedupe key, exactly (logging.ts imports this; the two must never drift). */
export function recentFoodKey(name: string, grams: number): string {
  return `${name.trim().toLowerCase()}|${Math.round(grams)}`;
}

/**
 * A recent food's id in CONTEXT: FNV-1a of its key, base 36. Stable across turns and across a plan that logs other
 * food first (never a list index). A collision resolves to the first (most recent) match.
 */
export function recentFoodId(name: string, grams: number): string {
  const key = recentFoodKey(name, grams);
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return `recent-${(h >>> 0).toString(36)}`;
}

/** True when every word they said (match stop words and plurals aside, as nameScore reads them) is in the label. */
export function coversWords(query: string, label: string): boolean {
  const q = tokens(query);
  if (!q.length) return false;
  const l = new Set(tokens(label));
  return q.every((w) => l.has(w));
}

/** Words that mean "a food I have had before". A regex literal on purpose: intent-like words stay out of string lists. */
export const USUAL_WORDS = /\b(usual|usually|again|same|as always|like always|my regular)\b/i;

/** The food alone: usual words, day words and fillers removed ("my usual oats" -> "oats", "same coffee as yesterday" -> "coffee"). */
export function stripUsualWords(name: string): string {
  return name
    .replace(/\b(last time|this morning)\b/gi, ' ')
    .replace(/\b(my|usual|usually|again|same|as|always|like|regular|before|yesterday|today|the)\b/gi, ' ')
    .replace(/[,.!?;:]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const USUAL_SINGLE = new Set(['usual', 'usually', 'again', 'same']);

/**
 * A usual word within 3 words before the food's first word or 3 words after its last, in what they said ("log my usual
 * oats and a big mac": true for "oats", false for "big mac"). A bare "regular" never counts: it is a menu size ("a
 * regular McFlurry", "Onion Rings, regular"), and usual mode would hide those library rows; "my regular" does.
 */
export function usualMeant(name: string, utterance: string): boolean {
  const words = normalizeSpeech(utterance).split(' ').filter(Boolean);
  const food = normalizeSpeech(stripUsualWords(name))
    .split(' ')
    .filter((w) => w && !MATCH_STOP.has(w));
  if (!food.length || !words.length) return false;
  const eq = (a: string | undefined, b: string) => a !== undefined && (a === b || singular(a) === singular(b));
  // Anchored on the food's words they actually said ("my usual yogurt" for a listed "Greek yogurt"), not its first word.
  const isFood = (w: string | undefined) => food.some((f) => eq(w, f));
  const first = words.findIndex((w) => isFood(w));
  if (first < 0) return false;
  let last = first;
  for (let i = first + 1; i < words.length && i <= first + food.length + 3; i++) if (isFood(words[i])) last = i;
  const usualAt = (i: number) => {
    const w = words[i];
    if (w === undefined) return false;
    if (USUAL_SINGLE.has(w)) return true;
    if (w === 'my' && words[i + 1] === 'regular') return true;
    if (w === 'regular' && words[i - 1] === 'my') return true;
    if ((w === 'as' || w === 'like') && words[i + 1] === 'always') return true;
    if (w === 'always' && (words[i - 1] === 'as' || words[i - 1] === 'like')) return true;
    return false;
  };
  for (let i = Math.max(0, first - 3); i < first; i++) if (usualAt(i)) return true;
  for (let i = last + 1; i <= last + 3 && i < words.length; i++) if (usualAt(i)) return true;
  return false;
}

/**
 * A supplement entry, also one moved into a food slot on the review card: its items carry `supplement`. Voice never
 * lists, re-logs, scales or saves supplement items as food (that would skip the supplement upper-limit read-out).
 */
export const isSupplementEntry = (e: { category: string; source?: string; items: { supplement?: unknown }[] }): boolean =>
  e.category === 'supplements' || e.source === 'supplement' || e.items.some((i) => !!i.supplement);

/** Grams from a spoken mass; null for any other unit (a volume or a serving is never converted). */
export function toGrams(amount: number | null, unit: ActionUnit | null): number | null {
  if (amount === null || !Number.isFinite(amount) || amount <= 0) return null;
  switch (unit) {
    case 'g':
      return amount;
    case 'kg':
      return amount * 1000;
    case 'lb':
      return amount * 453.59237;
    case 'oz':
      return amount * 28.349523125;
    default:
      return null;
  }
}

const ORDINALS: Record<string, number> = {
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10,
};
const ORDINAL_SUFFIX = new Set(['st', 'nd', 'rd', 'th']);
const SET_ANSWER_FILLER = new Set(['set', 'number', 'the', 'it', 'its', 'was', 'is']);
// A number followed by one of these describes the set (reps or a load), never its position.
const SET_DESCRIPTION_WORDS = new Set(['rep', 'reps', 'repetition', 'repetitions', 'kilo', 'kilos', 'kg', 'kgs', 'lb', 'lbs', 'pound', 'pounds', 'for', 'x', 'times', 'by', 'at', 'with', 'seconds', 'second', 'sec', 'secs']);

/**
 * True when `n` was said as a set number (delete_set.amount only): right after "set"/"number" ("set 3"); as an ordinal
 * within the 3 words before "set" ("the third set", "the 3rd set", "my second squat set"); or as the whole answer
 * ("two", "number 2", "the second one", "one"). Numbers in a set description stay false ("80 for 8").
 */
export function setNumberSaid(n: number, utterance: string): boolean {
  const t = speechTokens(utterance);
  const nums = spokenNumbers(t);
  const ordAt = (tok: string[], ns: SpokenNumber[], i: number): { value: number; next: number } | null => {
    const w = tok[i];
    if (w !== undefined && Object.prototype.hasOwnProperty.call(ORDINALS, w)) return { value: ORDINALS[w], next: i + 1 };
    const num = ns.find((x) => x.start === i);
    if (num && /^\d+$/.test(w ?? '') && ORDINAL_SUFFIX.has(tok[num.next] ?? '')) return { value: num.value, next: num.next + 1 };
    return null;
  };
  // (a) "set 3", "set number 3"; never a count or a weight after it ("the last set, 5 reps", "set 8 reps at 80")
  if (nums.some((x) => x.value === n && (t[x.start - 1] === 'set' || t[x.start - 1] === 'number') && !SET_DESCRIPTION_WORDS.has(t[x.next] ?? ''))) return true;
  // (b) an ordinal within the 3 words before "set"
  for (let s = 0; s < t.length; s++) {
    if (t[s] !== 'set') continue;
    for (let i = Math.max(0, s - 3); i < s; i++) {
      const o = ordAt(t, nums, i);
      if (o && o.value === n && o.next <= s) return true;
    }
  }
  // (c) the whole answer is the number or one ordinal ("two", "the second one")
  const rest = localPhrase(utterance)
    .split(' ')
    .filter((w) => w && !SET_ANSWER_FILLER.has(w));
  if (!rest.length) return false;
  const rt = speechTokens(rest.join(' '));
  const rn = spokenNumbers(rt);
  if (rn.length === 1 && rn[0].start === 0 && rn[0].next === rt.length) return rn[0].value === n;
  const o = ordAt(rt, rn, 0);
  if (o && (o.next === rt.length || (o.next === rt.length - 1 && rt[rt.length - 1] === 'one'))) return o.value === n;
  return false;
}

/* --------------------------------------------- cardio sessions as spoken (pure; log_cardio and log_set) */

export type CardioField = 'minutes' | 'km' | 'kcal' | 'level' | 'floors' | 'feet';
export interface CardioMeasure {
  field: CardioField;
  value: number;
  /** Distance only: said in miles (value is still km). */
  miles?: boolean;
  /** Distance said in miles: the spoken miles value. */
  milesSaid?: number;
  /** Time only: the spoken numbers the run was built from ("1 hour 15" -> [1, 15]). */
  parts?: number[];
}

export type SpokenCardio =
  | {
      ok: true;
      minutes: number;
      distanceKm: number | null;
      miles: number | null;
      kcal: number | null;
      level: number | null;
      floors: number | null;
      feet: number | null;
    }
  | { ok: false; reason: 'minutes' | 'twice' | 'range' };

type CardioUnit = 'h' | 'min' | 's' | 'km' | 'mi' | 'm' | 'kcal' | 'floors' | 'feet';
const CARDIO_UNITS: Record<string, CardioUnit> = {};
const addUnits = (u: CardioUnit, words: string) => {
  for (const w of words.split(' ')) CARDIO_UNITS[w] = u;
};
addUnits('h', 'h hr hrs hour hours');
addUnits('min', 'min mins minute minutes');
addUnits('s', 's sec secs second seconds');
addUnits('km', 'k km kms kilometre kilometres kilometer kilometers');
addUnits('mi', 'mi mile miles');
addUnits('m', 'metre metres meter meters'); // a bare "m" is never a unit: typed "30m" must not become 30 metres
addUnits('kcal', 'cal cals calorie calories kcal kcals kilocalorie kilocalories');
addUnits('floors', 'floor floors flight flights');
addUnits('feet', 'ft feet foot');
const cardioUnit = (t: string | undefined): CardioUnit | null =>
  t !== undefined && Object.prototype.hasOwnProperty.call(CARDIO_UNITS, t) ? CARDIO_UNITS[t] : null;
const LEVEL_WORDS = new Set(['level', 'lvl', 'resistance', 'incline']);
const CARDIO_GAP = new Set(['a', 'an', 'of']);
const SPEED_WORDS = new Set(['mph', 'kph']);
const TIME_RANK: Record<string, number> = { h: 3, min: 2, s: 1 };
const TIME_FACTOR: Record<string, number> = { h: 60, min: 1, s: 1 / 60 };
const isTimeUnit = (u: CardioUnit | null): u is 'h' | 'min' | 's' => u === 'h' || u === 'min' || u === 's';
const round = (v: number, step: number) => Math.round(v / step) * step;
const tidy = (v: number, decimals: number) => Number(round(v, 10 ** -decimals).toFixed(decimals));

interface CardioScan {
  tokens: string[];
  nums: SpokenNumber[];
  measures: CardioMeasure[];
  /** Start indexes of the spoken numbers a measure used. */
  used: Set<number>;
}

function scanCardio(text: string): CardioScan {
  const tokens = speechTokens(text);
  const nums = spokenNumbers(tokens);
  const byStart = new Map(nums.map((n) => [n.start, n]));
  const measures: CardioMeasure[] = [];
  const used = new Set<number>();

  // The unit after a number, skipping up to two of a/an/of ("half an hour").
  const unitAfter = (i: number): { unit: CardioUnit; at: number } | null => {
    let j = i;
    for (let k = 0; k < 2 && CARDIO_GAP.has(tokens[j] ?? ''); k++) j++;
    const unit = cardioUnit(tokens[j]);
    return unit ? { unit, at: j } : null;
  };
  // Index after the speed words that follow a distance unit ("km/h", "k an hour", "miles per hour"), else null.
  const speedEnd = (i: number): number | null => {
    const t0 = tokens[i];
    const t1 = tokens[i + 1];
    if (t0 === 'h' || t0 === 'hr' || t0 === 'hour') return i + 1;
    if ((t0 === 'an' || t0 === 'a') && t1 === 'hour') return i + 2;
    if (t0 === 'per' && (t1 === 'hour' || t1 === 'h' || t1 === 'hr')) return i + 2;
    return null;
  };
  // One time measure: a unit, then smaller units ("1 hour 15 minutes", "1 hour 15", "a minute thirty", "an hour and a half").
  const timeRun = (value: number, unit: 'h' | 'min' | 's', from: number, parts: number[]): number => {
    let minutes = value * TIME_FACTOR[unit];
    let last: 'h' | 'min' | 's' = unit;
    let j = from;
    for (;;) {
      if (tokens[j] === 'and' && tokens[j + 1] === 'a' && tokens[j + 2] === 'half') {
        minutes += 0.5 * TIME_FACTOR[last];
        used.add(j + 1);
        j += 3;
        break;
      }
      const k = tokens[j] === 'and' ? j + 1 : j;
      const nn = byStart.get(k);
      if (!nn) break;
      const uu = unitAfter(nn.next);
      if (uu && isTimeUnit(uu.unit) && TIME_RANK[uu.unit] < TIME_RANK[last]) {
        minutes += nn.value * TIME_FACTOR[uu.unit];
        parts.push(nn.value);
        used.add(nn.start);
        last = uu.unit;
        j = uu.at + 1;
        continue;
      }
      if (!uu && k === j && last !== 's' && !SPEED_WORDS.has(tokens[nn.next] ?? '')) {
        const sub = last === 'h' ? 'min' : 's';
        minutes += nn.value * TIME_FACTOR[sub];
        parts.push(nn.value);
        used.add(nn.start);
        last = sub;
        j = nn.next;
        continue;
      }
      break;
    }
    measures.push({ field: 'minutes', value: tidy(minutes, 2), parts });
    return j;
  };

  let i = 0;
  while (i < tokens.length) {
    const n = byStart.get(i);
    if (!n) {
      // "an hour", "a minute": one of that unit with no number before it.
      if (tokens[i] === 'a' || tokens[i] === 'an') {
        const u = cardioUnit(tokens[i + 1]);
        if (isTimeUnit(u)) {
          i = timeRun(1, u, i + 2, [1]);
          continue;
        }
      }
      i++;
      continue;
    }
    if (LEVEL_WORDS.has(tokens[n.start - 1] ?? '')) {
      measures.push({ field: 'level', value: tidy(n.value, 1) });
      used.add(n.start);
      i = n.next;
      continue;
    }
    if (SPEED_WORDS.has(tokens[n.next] ?? '')) {
      used.add(n.start);
      i = n.next + 1;
      continue;
    }
    const u = unitAfter(n.next);
    if (!u) {
      i = n.next;
      continue;
    }
    used.add(n.start);
    switch (u.unit) {
      case 'h':
      case 'min':
      case 's':
        i = timeRun(n.value, u.unit, u.at + 1, [n.value]);
        break;
      case 'km':
      case 'mi':
      case 'm': {
        const end = speedEnd(u.at + 1);
        if (end !== null) {
          i = end; // a speed, never a distance or a second time
          break;
        }
        const km = u.unit === 'km' ? n.value : u.unit === 'mi' ? n.value * 1.609344 : n.value / 1000;
        measures.push(u.unit === 'mi' ? { field: 'km', value: tidy(km, 2), miles: true, milesSaid: n.value } : { field: 'km', value: tidy(km, 2) });
        i = u.at + 1;
        break;
      }
      case 'kcal':
      case 'floors':
      case 'feet':
        measures.push({ field: u.unit, value: Math.round(n.value) });
        i = u.at + 1;
        break;
    }
  }
  return { tokens, nums, measures, used };
}

/** Every measure in the words, in order, duplicates kept. */
export function parseCardioMeasures(text: string): CardioMeasure[] {
  return scanCardio(text).measures;
}

const CARDIO_BOUNDS: Record<CardioField, number> = { minutes: 600, km: 200, kcal: 5000, level: 100, floors: 1000, feet: 50000 };

/** One session: minutes required, every other field optional, each field at most once, all within bounds. */
export function parseSpokenCardio(text: string): SpokenCardio {
  const ms = parseCardioMeasures(text);
  const one = (f: CardioField) => ms.filter((m) => m.field === f);
  const fields: CardioField[] = ['minutes', 'km', 'kcal', 'level', 'floors', 'feet'];
  if (fields.some((f) => one(f).length > 1)) return { ok: false, reason: 'twice' };
  const min = one('minutes')[0];
  if (!min || !(min.value > 0)) return { ok: false, reason: 'minutes' };
  for (const m of ms) if (m.value > CARDIO_BOUNDS[m.field] || m.value < 0) return { ok: false, reason: 'range' };
  const km = one('km')[0];
  if (km && !(km.value > 0)) return { ok: false, reason: 'range' };
  const val = (f: CardioField) => one(f)[0]?.value ?? null;
  return {
    ok: true,
    minutes: min.value,
    distanceKm: km ? km.value : null,
    miles: km?.miles && km.milesSaid !== undefined ? km.milesSaid : null,
    kcal: val('kcal'),
    level: val('level'),
    floors: val('floors'),
    feet: val('feet'),
  };
}

/** Spoken numbers of the utterance that carry no unit or level word ("30", the digits of "1 15"). */
function bareNumbers(scan: CardioScan): number[] {
  const { tokens, nums, used } = scan;
  return nums
    .filter((n) => {
      if (used.has(n.start)) return false;
      let j = n.next;
      for (let k = 0; k < 2 && CARDIO_GAP.has(tokens[j] ?? ''); k++) j++;
      if (cardioUnit(tokens[j]) || SPEED_WORDS.has(tokens[j] ?? '')) return false;
      const prev = tokens[n.start - 1] ?? '';
      return !LEVEL_WORDS.has(prev) && prev !== 'at';
    })
    .map((n) => n.value);
}

/**
 * The boundary for log_cardio and for a log_set that reads as a timed session. Every NON-time measure the text parses
 * to must equal a measure the utterance parses to (same field, within 0.01; km compared after conversion), so a model
 * can never add calories or a distance nobody said. Time: 'said' accepts a time measure equal to one in the utterance,
 * or whose minutes value is a bare number of the utterance, or whose every part is one ("1 15"); 'free' does not bind
 * time (a hold logged as a set keeps today's trust).
 */
export function cardioBound(text: string, utterance: string, time: 'said' | 'free'): boolean {
  const tm = parseCardioMeasures(text);
  const us = scanCardio(utterance);
  const near = (a: number, b: number) => Math.abs(a - b) <= 0.01 + 1e-9;
  for (const m of tm) {
    if (m.field === 'minutes') continue;
    if (!us.measures.some((u) => u.field === m.field && near(u.value, m.value))) return false;
  }
  if (time === 'free') return true;
  const bare = bareNumbers(us);
  for (const m of tm) {
    if (m.field !== 'minutes') continue;
    if (us.measures.some((u) => u.field === 'minutes' && near(u.value, m.value))) continue;
    if (bare.some((b) => near(b, m.value))) continue;
    if (m.parts && m.parts.length > 1 && m.parts.every((p) => bare.some((b) => near(b, p)))) continue;
    return false;
  }
  return true;
}

const MASS_WORDS: Record<'g' | 'kg' | 'lb' | 'oz', ReadonlySet<string>> = {
  g: new Set(['g', 'gs', 'gram', 'grams', 'gramme', 'grammes']),
  kg: new Set(['kg', 'kgs', 'kilo', 'kilos', 'kilogram', 'kilograms', 'kilogramme', 'kilogrammes']),
  lb: new Set(['lb', 'lbs', 'pound', 'pounds']),
  oz: new Set(['oz', 'ounce', 'ounces']),
};
const MASS_GAP = new Set(['a', 'an', 'of']);
const MASS_KEYS = ['g', 'kg', 'lb', 'oz'] as const;

/**
 * The mass unit `amount` was said with this turn ('300 grams', '300g'), checked against the model's unit when it sent
 * one; null when the number was not said with a mass word.
 */
function massUnitSaid(amount: number, unit: ActionUnit | null, utterance: string): 'g' | 'kg' | 'lb' | 'oz' | null {
  if (unit !== null) {
    const key = (MASS_KEYS as readonly string[]).includes(unit) ? (unit as 'g' | 'kg' | 'lb' | 'oz') : null;
    return key && saidWithUnit(amount, utterance, MASS_WORDS[key], MASS_GAP) ? key : null;
  }
  return MASS_KEYS.find((k) => saidWithUnit(amount, utterance, MASS_WORDS[k], MASS_GAP)) ?? null;
}

/* ------------------------------------------------------------ batch 2 helpers (docs/voice/BATCH2.md) */

const SUPP_UNIT_WORDS: Record<'mg' | 'mcg' | 'g' | 'iu', ReadonlySet<string>> = {
  mg: new Set(['mg', 'mgs', 'milligram', 'milligrams']),
  mcg: new Set(['mcg', 'mcgs', 'microgram', 'micrograms', 'ug']),
  g: new Set(['g', 'gram', 'grams']),
  iu: new Set(['iu', 'ius', 'unit', 'units']),
};
const SUPP_GAP = new Set(['a', 'an', 'of', 'international']);

/**
 * edit_supplement add: every amount in the text was said this turn WITH its unit ("1000 IU", "15 milligrams"), so a
 * "15 mg" can't come back as "15 g". False when the text has no amount at all.
 */
export function supplementAmountsSaid(text: string, utterance: string): boolean {
  const re = /(\d[\d,]*(?:\.\d+)?)\s*(mg|milligrams?|mcg|micrograms?|µg|ug|g|grams?|ius?|international units?)\b/gi;
  let any = false;
  for (const m of text.matchAll(re)) {
    any = true;
    const n = Number(m[1].replace(/,/g, ''));
    const u = m[2].toLowerCase();
    const key = /^(mg|milli)/.test(u) ? 'mg' : /^(mc|micro|µg|ug)/.test(u) ? 'mcg' : /^(g$|gram)/.test(u) ? 'g' : 'iu';
    if (!saidWithUnit(n, utterance, SUPP_UNIT_WORDS[key], SUPP_GAP)) return false;
  }
  return any;
}

/** Weekday words -> 1 = Monday … 7 = Sunday (remindersCore's and the routines' numbering). */
const WEEKDAY_WORDS: Record<string, number> = {
  mon: 1, monday: 1, mondays: 1,
  tue: 2, tues: 2, tuesday: 2, tuesdays: 2,
  wed: 3, weds: 3, wednesday: 3, wednesdays: 3,
  thu: 4, thur: 4, thurs: 4, thursday: 4, thursdays: 4,
  fri: 5, friday: 5, fridays: 5,
  sat: 6, saturday: 6, saturdays: 6,
  sun: 7, sunday: 7, sundays: 7,
};
const EVERY_DAY_RE = /\b(every ?day|everyday|daily|each day|all week|7 days a week|seven days a week)\b/;
const WEEKDAYS_RE = /\b(weekdays?|work ?days?|working days?|school days?)\b/;
const WEEKEND_RE = /\b(weekends?)\b/;
const DAY_FILLER = new Set(['and', 'or', 'on', 'every', 'each', 'the', 'only', 'just', 'a', 'days', 'day', 'week', 'per', 'all', 'of']);

/**
 * Spoken weekdays -> sorted day numbers (1 = Monday … 7 = Sunday). [] means every day. "weekdays" = 1-5, "weekends" =
 * 6-7, ranges ("monday to friday", "tuesday through thursday"), "every day except sunday". Null when anything else is
 * in it, so a misheard word asks instead of saving the wrong days.
 */
export function parseWeekdays(raw: string | null | undefined): number[] | null {
  if (!raw) return null;
  // "Monday-Friday", "Mon–Fri": a dash between two day words is a range (normalizeSpeech would drop it).
  const ranged = raw.replace(/([A-Za-z]+)\s*[-–—]\s*([A-Za-z]+)/g, (m, a: string, b: string) =>
    WEEKDAY_WORDS[a.toLowerCase()] !== undefined && WEEKDAY_WORDS[b.toLowerCase()] !== undefined ? `${a} to ${b}` : m,
  );
  let text = normalizeSpeech(ranged);
  if (!text) return null;
  const all = [1, 2, 3, 4, 5, 6, 7];
  const days = new Set<number>();
  let except: Set<number> | null = null;
  const exceptAt = text.search(/\b(except|but not|apart from|other than)\b/);
  if (exceptAt >= 0) {
    const tail = text.slice(exceptAt).replace(/^(except|but not|apart from|other than)\s*/, '');
    const out = parseWeekdays(tail);
    if (out === null || !out.length) return null;
    except = new Set(out);
    text = text.slice(0, exceptAt).trim();
    if (!text) text = 'every day';
  }
  if (EVERY_DAY_RE.test(text)) {
    all.forEach((d) => days.add(d));
    text = text.replace(EVERY_DAY_RE, ' ');
  }
  if (WEEKDAYS_RE.test(text)) {
    [1, 2, 3, 4, 5].forEach((d) => days.add(d));
    text = text.replace(WEEKDAYS_RE, ' ');
  }
  if (WEEKEND_RE.test(text)) {
    [6, 7].forEach((d) => days.add(d));
    text = text.replace(WEEKEND_RE, ' ');
  }
  const tokens = text.split(' ').filter(Boolean);
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const d = WEEKDAY_WORDS[tok];
    if (d !== undefined) {
      const link = tokens[i + 1];
      const end = WEEKDAY_WORDS[tokens[i + 2]];
      if ((link === 'to' || link === 'through' || link === 'thru' || link === 'till' || link === 'until') && end !== undefined) {
        for (let k = d; ; k = (k % 7) + 1) {
          days.add(k);
          if (k === end) break;
        }
        i += 2;
      } else days.add(d);
      continue;
    }
    if (!DAY_FILLER.has(tok)) return null;
  }
  if (except) for (const d of except) days.delete(d);
  if (!days.size) return null;
  const list = [...days].sort((x, y) => x - y);
  return list.length === 7 ? [] : list;
}

/** Whole day names only: "sat", "sun" and "wed" are everyday words ("I sat down", "sun cream"). */
const DAY_NAME_RE = /\b(mon|tues|wednes|thurs|fri|satur|sun)days?\b/;

/** True when what they said has a weekday word at all ("weekdays", "on Monday", "every day"); the days field needs one. */
export function dayWordSaid(utterance: string): boolean {
  const text = normalizeSpeech(utterance);
  return EVERY_DAY_RE.test(text) || WEEKDAYS_RE.test(text) || WEEKEND_RE.test(text) || DAY_NAME_RE.test(text);
}

/** The words for each GLP-1 injection site's body part. */
const SITE_PART: Record<string, string> = {
  abdomen: '(?:belly|stomach|abdomen|abdominal|tummy|tum)',
  thigh: '(?:thigh|thighs|upper leg|leg)',
  arm: '(?:upper arm|arm|arms|triceps?)',
};

/**
 * True when the person named this injection site themselves, the side right next to the part: "my left thigh", "the
 * right side of my belly", "belly, right side", "in my arm on the left" (at the end). "Thigh right now" or "two doses
 * left in the pen" never count.
 */
export function siteSaid(site: string, utterance: string): boolean {
  const [part, side] = site.split('_');
  const words = SITE_PART[part];
  if (!words || (side !== 'left' && side !== 'right')) return false;
  const text = normalizeSpeech(utterance);
  const before = new RegExp(`\\b${side}(?: side(?: of)?)?(?: my| the)? ${words}\\b`);
  const after = new RegExp(`\\b${words}(?: on)?(?: the| my)? ${side}(?: side\\b| hand side\\b|$)`);
  return before.test(text) || after.test(text);
}

/** set_fast_protocol: a protocol they named ("16:8", "make my usual an 18 hour fast", "OMAD", "one meal a day"). */
export function protocolSaid(id: string, utterance: string): boolean {
  if (id === 'omad') return /\b(omad|one meal a day)\b/.test(normalizeSpeech(utterance));
  const hours = Number.parseInt(id, 10);
  return Number.isFinite(hours) && said(hours, utterance);
}

/** "the nausea is gone", "no more headache", "it stopped", "it went away", "I feel fine now". */
const GONE_RE = /\b(gone|went away|go away|stopped|no more|no longer|cleared|clear now|over now|better now|feel fine|feeling fine|disappeared|none)\b/;
export function goneSaid(utterance: string): boolean {
  return GONE_RE.test(normalizeSpeech(utterance));
}

/* ------------------------------------------------------------ batch 3 helpers (docs/voice/BATCH3.md) */

// The words a run of spoken number words is made of ("two twenty five", "one hundred and forty", "two point five").
const LIFT_RUN_WORDS = new Set([...Object.keys(UNIT_WORDS).filter((w) => w !== 'oh'), ...Object.keys(TEN_WORDS), 'hundred', 'point', 'and']);

/**
 * Weights said in lifting talk: "two twenty five" = 225, "one thirty five" = 135, and one heard as a clock ("2:25").
 * numbersIn adds those words up (27); this reads each run of number words alone with voiceSet.ts's own set parser, so
 * the Log sets screen and the voice assistant hear lifting talk the same way. Read in pounds, so up to 1100.
 */
export function liftingNumbersIn(text: string): number[] {
  const runs = [...text.matchAll(/\b\d{1,2}:\d{2}\b/g)].map((m) => m[0]);
  let run: string[] = [];
  const flush = () => {
    while (run.length && (run[0] === 'and' || run[0] === 'point')) run.shift();
    while (run.length && (run[run.length - 1] === 'and' || run[run.length - 1] === 'point')) run.pop();
    if (run.length) runs.push(run.join(' '));
    run = [];
  };
  for (const t of speechTokens(text)) {
    if (LIFT_RUN_WORDS.has(t)) run.push(t);
    else flush();
  }
  flush();
  const out: number[] = [];
  for (const r of runs) {
    const p = parseSpokenSet(r, { unit: 'lb', kind: 'weight' });
    // Back to the number as said (the parser rounds kilograms to 3 decimals; 2 decimals of a pound undo that exactly).
    if (p.ok && p.set.weightKg !== null) out.push(Math.round((p.set.weightKg / KG_PER_LB) * 100) / 100);
  }
  return out;
}

/** True when `n` was said as a number this turn, in digits, words or lifting talk (plates: the total and the bar). */
export function weightNumberSaid(n: number, utterance: string): boolean {
  return said(n, utterance) || liftingNumbersIn(utterance).some((x) => Math.abs(x - n) < 1e-6);
}

/** Words that answer, reverse or delete something: another reading of the speech may never bring one in. */
const DECIDING_WORDS = /\b(yes|yeah|yep|yup|okay|ok|sure|confirm|no|nope|not|never|dont|cancel|undo|stop|delete|remove|discard|clear|reset)\b/g;

/**
 * The recogniser's other guesses at what was said that are safe to show the planner: the same numbers as the reading
 * the app acts on, no yes, no, undo or delete it didn't have, and not just the same words again. At most 3.
 */
export function otherReadings(heard: string, candidates: readonly string[]): string[] {
  const numbers = (s: string) => JSON.stringify([numbersIn(repCountsHeard(s)), liftingNumbersIn(repCountsHeard(s))]);
  const deciding = (s: string) => (normalizeSpeech(s.replace(/['’]/g, '')).match(DECIDING_WORDS) ?? []).sort().join(' ');
  const seen = new Set([normalizeSpeech(heard)]);
  const out: string[] = [];
  for (const c of candidates) {
    const key = normalizeSpeech(c);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    if (numbers(c) === numbers(heard) && deciding(c) === deciding(heard)) out.push(c.trim());
  }
  return out.slice(0, 3);
}

const SERVING_WORDS = new Set(['serving', 'servings', 'portion', 'portions', 'helping', 'helpings']);
// Between a number and its servings word these make it a change or a guess, never the new total ("2 more servings",
// "a second helping", "a couple of portions", "a double portion").
const NOT_A_TOTAL = new Set(['more', 'extra', 'additional', 'another', 'couple', 'few', 'double', 'triple', 'second', 'third']);

/**
 * edit_meal option servings: `n` was said as the number of servings, in digits or words ("2", "two", "1.5", "one and a
 * half", "half", "a" or "one" = 1, "1/2"), followed within two words by serving(s), portion(s) or helping(s) ("2
 * servings", "half a portion", "a big helping", "a serving and a half" = 1.5). "2 more servings" is not a total.
 */
export function servingsSaid(n: number, utterance: string): boolean {
  const text = utterance
    .replace(/(\d+)\s+(\d+)\s*\/\s*(\d+)/g, (m, w: string, a: string, b: string) => (Number(b) ? String(Number(w) + Number(a) / Number(b)) : m))
    .replace(/(\d+)\s*\/\s*(\d+)/g, (m, a: string, b: string) => (Number(b) ? String(Number(a) / Number(b)) : m))
    .replace(/½/g, '.5')
    .replace(/¼/g, '.25')
    .replace(/¾/g, '.75');
  const t = speechTokens(text);
  const counts = spokenNumbers(t);
  const covered = new Set<number>();
  for (const x of counts) for (let i = x.start; i < x.next; i++) covered.add(i);
  // "a serving" is one, unless the "a" belongs to a fraction ("half a serving", "a third of a serving").
  t.forEach((w, i) => {
    if ((w === 'a' || w === 'an') && !covered.has(i) && t[i - 1] !== 'half' && t[i - 1] !== 'of') counts.push({ value: 1, start: i, next: i + 1 });
  });
  return counts.some(({ value, next }) => {
    for (let s = next; s <= next + 2 && s < t.length; s++) {
      if (NOT_A_TOTAL.has(t[s])) return false;
      if (SERVING_WORDS.has(t[s])) {
        const half = t[s + 1] === 'and' && t[s + 2] === 'a' && t[s + 3] === 'half' ? 0.5 : 0;
        return Math.abs(value + half - n) < 1e-6;
      }
    }
    return false;
  });
}

const MONTH_WORDS = new Set(['month', 'months']);
const NO_GAP: ReadonlySet<string> = new Set();
const SPAN_WORDS: Record<number, string> = { 7: 'week', 30: 'month', 90: 'quarter', 365: 'year' };

/**
 * open_screen export_*: `days` is a range the export screen offers and they said it, as the number ("the last 30 days")
 * or its span: 7 "a week", 30 "a month", 90 "three months" or "a quarter", 365 "a year" or "12 months". A plural span
 * ("two weeks", "6 months"), half of one ("half a year") or a span after another number ("a 2 week export") never counts.
 */
export function exportDaysSaid(days: number, utterance: string): boolean {
  if (!(EXPORT_DAYS as readonly number[]).includes(days)) return false;
  if (said(days, utterance)) return true;
  if (days === 90 && saidWithUnit(3, utterance, MONTH_WORDS, NO_GAP)) return true;
  if (days === 365 && saidWithUnit(12, utterance, MONTH_WORDS, NO_GAP)) return true;
  const t = speechTokens(utterance);
  const nums = spokenNumbers(t);
  const word = SPAN_WORDS[days];
  return t.some(
    (w, i) =>
      w === word &&
      t[i - 1] !== 'half' &&
      !((t[i - 1] === 'a' || t[i - 1] === 'an') && t[i - 2] === 'half') &&
      !nums.some((x) => x.next === i && x.value !== 1),
  );
}

const CORNER_UPDOWN: Record<string, ReadonlySet<string>> = { t: new Set(['top', 'upper']), b: new Set(['bottom', 'lower']) };
const CORNER_SIDE: Record<string, string> = { l: 'left', r: 'right' };
// Words that may sit between the two corner words ("top of the screen, on the left", "the right-hand side at the top").
const CORNER_GAP = new Set(['hand', 'side', 'corner', 'of', 'the', 'screen', 'on', 'to', 'at', 'in', 'and']);

/**
 * set_appearance bubble_tl/tr/bl/br: that corner said in their words, its two words together ("top left", "upper
 * right-hand corner", "the bottom, on the left", "left top"), so a stray "right" ("right, put it top left") never
 * picks a corner.
 */
export function bubbleCornerSaid(option: string, utterance: string): boolean {
  const m = /^bubble_([tb])([lr])$/.exec(option);
  if (!m) return false;
  const updown = CORNER_UPDOWN[m[1]];
  const side = CORNER_SIDE[m[2]];
  const t = normalizeSpeech(utterance).split(' ').filter(Boolean);
  // The side word next to position i, going one way past at most 5 gap words.
  const sideFrom = (i: number, step: 1 | -1): boolean => {
    for (let j = i + step, gaps = 0; j >= 0 && j < t.length && gaps <= 5; j += step, gaps++) {
      if (t[j] === side) return true;
      if (!CORNER_GAP.has(t[j])) return false;
    }
    return false;
  };
  return t.some((w, i) => updown.has(w) && (sideFrom(i, 1) || sideFrom(i, -1)));
}

const CLEAR_WORDS = /\b(clear|delete|wipe|erase|reset|empty)\b/;
// "history" alone never counts: "delete my weight history" is not the coach chat.
const CHAT_WORDS = /\b(chat|chats|coach|conversation|conversations|messages)\b/;

/** ask_coach option clear: a clear word and a chat word, both said this turn ("clear the coach chat", "wipe my chat history"). */
export function coachClearSaid(utterance: string): boolean {
  const text = normalizeSpeech(utterance);
  return CLEAR_WORDS.test(text) && CHAT_WORDS.test(text);
}

const SLOT_NAME = /^(?:(?:my|the|yesterday'?s|today'?s|last night'?s|this morning'?s)\s+)?(breakfast|lunch|dinner|supper|snacks?)$/i;

/** copy_meals: a name that is only a meal word ("breakfast", "yesterday's dinner") is that slot, never an entry's title. */
export function slotWord(name: string): ActionMeal | null {
  const m = SLOT_NAME.exec(name.trim());
  if (!m) return null;
  const w = m[1].toLowerCase();
  return w === 'supper' ? 'dinner' : w.startsWith('snack') ? 'snack' : (w as ActionMeal);
}

/** open_screen export_*: any range in their words at all (a number, or days, weeks, months, a quarter, a year). */
function rangeWordsIn(utterance: string): boolean {
  return numbersIn(utterance).length > 0 || /\b(days?|weeks?|fortnight|months?|quarters?|years?)\b/.test(normalizeSpeech(utterance));
}

/** plates: the weight units in their words, kilos and pounds each. */
function liftUnitsSaid(utterance: string): { kg: boolean; lb: boolean } {
  const t = speechTokens(utterance);
  return { kg: t.some((w) => MASS_WORDS.kg.has(w)), lb: t.some((w) => MASS_WORDS.lb.has(w)) };
}

/* ------------------------------------------------------------ the plan boundary */

const MAX_ACTIONS = 5;

function str(v: unknown, max: number): string | null {
  if (typeof v !== 'string') return null;
  const s = v.replace(/\s+/g, ' ').trim();
  if (!s || s.toLowerCase() === 'none') return null;
  return s.slice(0, max);
}

function num(v: unknown): number | null {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN;
  if (!Number.isFinite(n) || n < 0) return null; // -1 is the "not said" sentinel; nothing here is negative
  return Math.min(n, 100000);
}

function pick<T extends string>(v: unknown, allowed: readonly T[]): T | null {
  if (typeof v !== 'string') return null;
  const s = v.trim().toLowerCase();
  return (allowed as readonly string[]).includes(s) ? (s as T) : null;
}

export const INSULIN_RE = /\binsulin\b/i;
export const MEDICATION_RE = /\b(medication|medicine|meds|pill|pills|tablet)\b/i;
/** The tracker words around a note's own word ("metformin pills", "my headache symptom note"). */
export const NOTE_WORDS = /\b(medication|medications|medicine|medicines|meds|pill|pills|tablet|tablets|symptom|symptoms|note|notes|entry|supplement|supplements)\b/gi;
/** "blood sugar" ties with blood pressure in bestMatch (0.50 each), so this alias must win first. */
export const GLUCOSE_RE = /\b(glucose|blood sugar|sugar level)\b/i;

/** Why an action was dropped, as a sentence the app may say (null = say nothing specific). */
type Drop = { note: string | null };

/** The actions that read `days`; every other action gets null. */
const DAYS_TYPES: readonly ActionType[] = ['set_reminder', 'edit_routine', 'set_autolog'];

/**
 * One action through the contract. A Drop says why it went (or nothing). `side` collects sentences about an action that
 * is KEPT but changed (an export's range), which normalisePlan says only if the action survives to run.
 */
function normaliseAction(raw: unknown, ctx: NormaliseContext, side: string[]): PlannedAction | Drop {
  if (!raw || typeof raw !== 'object') return { note: null };
  const r = raw as Record<string, unknown>;
  const type = pick(r.type, ACTION_TYPES);
  if (!type) return { note: null };

  const screen = pick(r.screen, SCREEN_IDS);
  let targetId = str(r.target_id, 60);
  if (targetId) {
    const prefixes = ACTION_TARGET_PREFIXES[type];
    const okPrefix = prefixes.some((p) => targetId!.startsWith(p));
    const pairOk =
      type !== 'open_screen' ||
      (screen === 'tracker' && targetId.startsWith('tracker-')) ||
      (screen === 'exercise' && targetId.startsWith('ex-'));
    if (!okPrefix || !pairOk || !ctx.ids.has(targetId)) targetId = null;
  }
  const options = ACTION_OPTIONS[type];
  const a: PlannedAction = {
    type,
    targetId,
    screen,
    text: str(r.text, 200),
    name: str(r.name, 200),
    meal: pick(r.meal, ACTION_MEALS),
    day: str(r.day, 20),
    fromDay: str(r.from_day, 20),
    amount: num(r.amount),
    amount2: num(r.amount2),
    unit: pick(r.unit, ACTION_UNITS),
    time: str(r.time, 10),
    on: r.on === 'on' ? true : r.on === 'off' ? false : null,
    option: options ? pick(r.option, options) : null,
    // Weekdays only when they said a day word this turn: a model never adds days nobody asked for.
    days: DAYS_TYPES.includes(type) && dayWordSaid(ctx.utterance) ? str(r.days, 60) : null,
  };
  const has = (...v: unknown[]) => v.some((x) => x !== null && x !== undefined);

  switch (type) {
    case 'open_screen':
      if (!a.screen) return { note: null };
      if ((a.screen === 'tracker' || a.screen === 'exercise') && !has(a.targetId, a.name)) return { note: null };
      if (a.screen !== 'tracker' && a.screen !== 'exercise') a.targetId = null;
      // amount is an export's range in days, kept only as they said it ("the last month"). Any other range says what
      // the export covers instead, and 30 makes that sentence true whatever range the screen showed last.
      if (a.screen.startsWith('export_')) {
        if (a.amount !== null && !exportDaysSaid(a.amount, ctx.utterance)) {
          // No range in their words at all ("export my food diary"): the screen's own range, without a word about it.
          if (!rangeWordsIn(ctx.utterance)) a.amount = null;
          else {
            side.push(PLAN_NOTES.exportDays);
            a.amount = 30;
          }
        }
      } else a.amount = null;
      a.amount2 = null;
      a.unit = null;
      break;
    case 'show_day':
      if (!a.day) return { note: null };
      break;
    case 'log_food':
      if (!a.text) return { note: null };
      break;
    case 'fix_food':
      if (!a.text || ctx.pendingKind !== 'food') return { note: null };
      break;
    case 'edit_card':
      if (ctx.pendingKind !== 'food') return { note: null };
      break;
    case 'confirm':
      if (!ctx.pendingKind) return { note: null };
      // A delete question resolves only on a local yes or a tap; a food card needs a clear yes in the words.
      if (ctx.pendingKind === 'confirm') return { note: PLAN_NOTES.reask };
      if (!hasYesPhrase(ctx.utterance)) return { note: PLAN_NOTES.noClearYes };
      break;
    case 'cancel':
      if (!ctx.pendingKind) return { note: null };
      break;
    case 'log_saved':
      if (!has(a.targetId, a.name)) return { note: null };
      // A weight instead of servings ("200 grams of my overnight oats"): the number said with that mass word this turn.
      // A unit the model left out is taken from their words, so 200 never logs as 200 servings; never when that number
      // was also said as servings ("2 servings of my oats and 2 grams of creatine").
      if (a.amount !== null && a.unit === null && !servingsSaid(a.amount, ctx.utterance)) a.unit = massUnitSaid(a.amount, null, ctx.utterance);
      if (a.unit !== null && (MASS_KEYS as readonly string[]).includes(a.unit)) {
        if (a.amount === null || !massUnitSaid(a.amount, a.unit, ctx.utterance)) return { note: PLAN_NOTES.savedAmount };
      }
      break;
    case 'log_supplement':
      if (!has(a.targetId, a.name)) return { note: null };
      break;
    case 'plan_meal':
      if (a.option === 'remove') {
        // Taking a planned meal off: only a plan- id, or a name / meal (with the day) the executor looks up.
        if (a.targetId && !a.targetId.startsWith('plan-')) a.targetId = null;
        if (!has(a.targetId, a.name, a.meal)) return { note: PLAN_NOTES.planRemoveWhich };
        a.amount = null;
        a.amount2 = null;
        a.unit = null;
      } else {
        if (a.targetId?.startsWith('plan-')) a.targetId = null; // a plan entry is never a food to plan
        if (!has(a.targetId, a.name)) return { note: PLAN_NOTES.planWhich };
      }
      a.text = null;
      a.fromDay = null;
      a.time = null;
      a.on = null;
      a.screen = null;
      break;
    case 'log_planned':
      if (!has(a.targetId, a.meal)) return { note: null };
      break;
    case 'copy_meals': {
      // A meal word as the name ("copy yesterday's breakfast") is the slot to copy, never an entry's title. One listed
      // entry keeps a slot they said as where it goes ("yesterday's lunch again for breakfast").
      const slot = a.name ? slotWord(a.name) : null;
      if (slot) {
        if (!a.targetId || !a.meal) a.meal = slot;
        a.name = null;
      }
      // A wrong-prefix or unlisted id (a saved- or recent- id, a meal- id CONTEXT doesn't list) is not "no target": with
      // only from_day left it would copy that whole day instead of the one meal.
      if (str(r.target_id, 60) && !a.targetId && !a.name) return { note: PLAN_NOTES.copyWhich };
      // A whole day's meals need the day to copy from; one logged entry again ("the chicken bowl again") is picked by
      // its listed meal- id or its title (the executor looks that up, from_day or not).
      if (!has(a.fromDay, a.targetId, a.name)) return { note: null };
      break;
    }
    case 'add_water':
    case 'set_rest_length':
      if (a.amount === null) return { note: null };
      break;
    case 'log_weight':
    case 'log_glucose':
      // A new reading needs a number in what they said this turn: with none, the amount can only have been copied
      // from CONTEXT or the conversation ("log my weight" -> yesterday's 72.4), so ask for it instead.
      if (!numbersIn(ctx.utterance).length) return { note: type === 'log_weight' ? PLAN_NOTES.weight : PLAN_NOTES.glucose };
      if (a.amount === null) return { note: null };
      break;
    case 'log_tracker': {
      if (!has(a.targetId, a.name)) return { note: null };
      const insulin = a.targetId === 'tracker-insulin' || (!a.targetId && !!a.name && INSULIN_RE.test(a.name));
      const medication = a.targetId === 'tracker-medication' || (!a.targetId && !!a.name && MEDICATION_RE.test(a.name));
      // Insulin: the number they said with "units" after it, never a count or a time ("one shot", "at 8").
      if (insulin && (a.amount === null || (a.unit !== null && a.unit !== 'units') || !saidWithUnit(a.amount, ctx.utterance, INSULIN_UNIT_WORDS, INSULIN_GAP))) {
        return { note: PLAN_NOTES.insulin };
      }
      if (medication && a.text && numbersIn(a.text).some((n) => !said(n, ctx.utterance))) return { note: PLAN_NOTES.medication };
      // A blood sugar reading through its tracker needs a number said this turn, as log_glucose does.
      if ((a.targetId === 'tracker-glucose' || (!a.targetId && !!a.name && GLUCOSE_RE.test(a.name))) && !numbersIn(ctx.utterance).length) {
        return { note: PLAN_NOTES.glucose };
      }
      if (!insulin && !medication && a.amount === null && !a.text) return { note: null };
      break;
    }
    case 'log_glp1_dose':
      // Only a dose said with its unit in their own words ("2.5 mg", "two point five milligrams"); the model's unit
      // field is not enough, and a count or a time ("one shot", "at 8", "2 hours ago") is never a dose.
      if (a.amount === null || (a.unit !== null && a.unit !== 'mg') || !saidWithUnit(a.amount, ctx.utterance, MG_WORDS, MG_GAP, PER_DECILITRE)) {
        return { note: PLAN_NOTES.dose };
      }
      a.unit = 'mg'; // the unit they said
      // A site only when they named it (part and side); the app never picks one (suggestSite stays unused).
      if (a.option !== null && !siteSaid(a.option, ctx.utterance)) a.option = null;
      break;
    case 'log_side_effect':
      if (!a.name) return { note: null };
      // Clearing one ("the nausea is gone") needs their own words for it; otherwise the executor asks how bad it is.
      if (a.option === 'none' && !goneSaid(ctx.utterance)) a.option = null;
      break;
    case 'log_set': {
      if (!a.text) return { note: null };
      // A set text that reads as a timed session (a cardio session sent as log_set, or a hold in minutes/seconds) may
      // carry no distance, calories, level, floors or feet they didn't say. With any such measure it is a session, so
      // its time is bound too ("I ran 5 k" -> "30 minutes, 5 k" is dropped). A pure hold keeps today's trust ("plank
      // for 90" -> "90 seconds"); a pure-time log_set that turns out to be a cardio machine is bound in the executor
      // instead (ActionEnv.heard).
      const timeMode = parseCardioMeasures(a.text).some((m) => m.field !== 'minutes') ? 'said' : 'free';
      if (parseSpokenCardio(a.text).ok && !cardioBound(a.text, ctx.utterance, timeMode)) return { note: null };
      break;
    }
    case 'edit_meal': {
      // A change said while a food card waits is the card's (fix_food) unless it names a logged meal by its listed id.
      if (ctx.pendingKind === 'food' && !a.targetId) return { note: PLAN_NOTES.editCard };
      // Batch 3: taking one food out (asks first: the option makes it a card) or moving one food needs that food; neither
      // reads an amount or a unit.
      if (a.option === 'remove_item' || a.option === 'move_item') {
        a.amount = null;
        a.unit = null;
        if (!a.text) return { note: a.option === 'remove_item' ? PLAN_NOTES.removeWhich : PLAN_NOTES.moveWhere };
      }
      if (!has(a.targetId, a.name, a.text)) return { note: PLAN_NOTES.editWhich };
      if (a.option === 'servings') {
        // The servings they said ("2 servings", "half a portion"), 0.25 to 10; never grams or a count of something else.
        if (a.amount === null || a.amount < 0.25 || a.amount > 10 || !servingsSaid(a.amount, ctx.utterance)) return { note: PLAN_NOTES.servings };
        a.unit = null;
      } else if (a.option === null) {
        if (a.amount !== null) {
          const unit = massUnitSaid(a.amount, a.unit, ctx.utterance);
          if (!unit) return { note: PLAN_NOTES.grams }; // "change the eggs to 3", "2 cups", fl_oz, servings, a bare "300"
          a.unit = unit;
        } else a.unit = null;
      }
      if (a.time !== null && parseClock(a.time) === null) return { note: PLAN_NOTES.time };
      // move_item: where that food goes; a plain edit: something to change.
      if (a.option === 'move_item' && !a.meal && !a.day && a.time === null) return { note: PLAN_NOTES.moveWhere };
      if (a.option === null && a.amount === null && !a.meal && !a.day && a.time === null) return { note: PLAN_NOTES.editWhat };
      a.amount2 = null;
      a.on = null;
      a.screen = null;
      break;
    }
    case 'save_meal':
      // text = the new saved meal's name; name = the logged meal's title (a source). A wrong-prefix or unlisted id (a
      // recent- or saved- id for the food) is not "no target": it would fall back to the latest meal and save the wrong one.
      if (str(r.target_id, 60) && !a.targetId) return { note: PLAN_NOTES.saveWhich };
      if (!a.fromDay && a.day) a.fromDay = a.day; // save_meal has no destination day: a day said is the logged meal's
      a.day = null;
      a.time = null;
      a.amount = null;
      a.amount2 = null;
      a.unit = null;
      a.option = null;
      a.on = null;
      a.screen = null;
      break;
    case 'delete_reading':
      if (!has(a.targetId, a.name)) return { note: PLAN_NOTES.whichReading };
      if (a.time !== null && parseClock(a.time) === null) a.time = null;
      // A note is picked by what they took or felt, in their own words this turn; never a name the model made up, which
      // could probe stored note text (criterion A). Also when the note tracker is reached by name alone ("meds
      // creatine"): then only the tracker word is kept, so it still routes there but picks no note by that word.
      {
        const note =
          a.targetId === 'tracker-medication' || (!a.targetId && !!a.name && MEDICATION_RE.test(a.name))
            ? 'medication'
            : a.targetId === 'tracker-symptom' || (!a.targetId && !!a.name && /\bsymptoms?\b/i.test(a.name))
              ? 'symptom'
              : null;
        if (note && a.name) {
          const rest = a.name.replace(NOTE_WORDS, ' ').replace(/\s+/g, ' ').trim();
          if (rest && !coversWords(rest, ctx.utterance)) a.name = a.targetId ? null : note;
        }
      }
      a.text = null;
      a.amount = null;
      a.amount2 = null;
      a.unit = null;
      a.option = null;
      a.meal = null;
      a.fromDay = null;
      a.on = null;
      a.screen = null;
      break;
    case 'delete_dose':
    case 'delete_fast':
      // Only the day and the clock select the record (the clock answers the app's own "Which …?"); a number never does.
      if (a.time !== null && parseClock(a.time) === null) a.time = null;
      a.targetId = null;
      a.name = null;
      a.text = null;
      a.amount = null;
      a.amount2 = null;
      a.unit = null;
      a.option = null;
      a.meal = null;
      a.fromDay = null;
      a.on = null;
      a.screen = null;
      break;
    case 'discard_workout':
      // Nothing the model says selects the record: it is the running workout.
      a.targetId = null;
      a.name = null;
      a.text = null;
      a.day = null;
      a.time = null;
      a.amount = null;
      a.amount2 = null;
      a.unit = null;
      a.option = null;
      a.meal = null;
      a.fromDay = null;
      a.on = null;
      a.screen = null;
      break;
    case 'delete_set':
      // amount is a set number only when they said it as one ("set 3"); a weight or reps never selects a set.
      if (a.amount !== null && !(Number.isInteger(a.amount) && a.amount >= 1 && a.amount <= 50 && setNumberSaid(a.amount, ctx.utterance))) a.amount = null;
      // A clock picks among a cardio machine's sessions ("the 7 am session"; it only selects, and the delete asks first).
      // Strength sets never read it.
      if (a.time !== null && parseClock(a.time) === null) a.time = null;
      a.text = null;
      a.amount2 = null;
      a.unit = null;
      a.option = null;
      a.meal = null;
      a.fromDay = null;
      a.on = null;
      a.screen = null;
      break;
    case 'log_cardio': {
      if (!a.text) return { note: PLAN_NOTES.cardio };
      const p = parseSpokenCardio(a.text);
      if (!p.ok && p.reason === 'minutes') return { note: PLAN_NOTES.cardio };
      // Every non-time measure must be one they said this turn (calories only with a calorie word, the same value); the
      // minutes must match their time words or be a bare number they said ("30", never the 8 of "level 8").
      if (!cardioBound(a.text, ctx.utterance, 'said')) return { note: PLAN_NOTES.cardio };
      a.amount = null;
      a.amount2 = null;
      a.unit = null;
      a.option = null;
      a.time = null;
      a.meal = null;
      a.fromDay = null;
      a.on = null;
      a.screen = null;
      break; // 'twice' and 'range' are kept: the executor says what was wrong
    }
    case 'add_shopping':
      if (!a.text) return { note: null };
      break;
    case 'edit_shopping':
      if (!a.option) return { note: null };
      if (a.option === 'tick' || a.option === 'untick' || a.option === 'remove') {
        if (!a.text && a.name) a.text = a.name;
        if (!has(a.targetId, a.text)) return { note: PLAN_NOTES.shoppingWhich };
      } else {
        // clear_ticked and from_plan pick nothing by name.
        a.targetId = null;
        a.text = null;
      }
      a.name = null;
      a.amount = null;
      a.amount2 = null;
      a.unit = null;
      a.meal = null;
      a.day = null;
      a.fromDay = null;
      a.time = null;
      a.on = null;
      a.screen = null;
      break;
    case 'set_reminder':
      if (a.option === 'test') {
        // A test notification needs nothing else: which reminder, its time, days and switch are ignored.
        a.targetId = null;
        a.name = null;
        a.text = null;
        a.time = null;
        a.on = null;
        a.days = null;
        a.amount = null;
        a.amount2 = null;
        a.unit = null;
        a.meal = null;
        a.day = null;
        a.fromDay = null;
        a.screen = null;
        break;
      }
      if (a.option === 'delete') {
        if (!has(a.targetId, a.name)) return { note: null };
        a.time = null;
        a.on = null;
        a.days = null;
        a.text = null;
        break;
      }
      if (a.days !== null && parseWeekdays(a.days) === null) return { note: PLAN_NOTES.days };
      if (!has(a.targetId, a.name) || (a.time === null && a.on === null && a.days === null)) return { note: null };
      if (a.time !== null && parseClock(a.time) === null) return { note: PLAN_NOTES.time };
      break;
    case 'edit_routine': {
      if (!a.option) return { note: PLAN_NOTES.routineWhich };
      if (a.option === 'program') {
        // Batch 3: a lean bulk program added as routines, by its id from CONTEXT (lb-…) or its name. A routine id is not
        // a program, and the program brings its own exercises and days.
        if (a.targetId && !a.targetId.startsWith('lb-')) a.targetId = null;
        if (!has(a.targetId, a.name)) return { note: PLAN_NOTES.programWhich };
        a.text = null;
        a.days = null;
        a.amount = null;
      } else {
        // A lean bulk program is never one of their routines.
        if (a.targetId?.startsWith('lb-')) a.targetId = null;
        const needsRoutine = a.option !== 'create' && a.option !== 'split';
        if (needsRoutine && !has(a.targetId, a.name)) return { note: PLAN_NOTES.routineWhich };
        if (a.option === 'create') {
          a.targetId = null;
          if (!a.name) return { note: PLAN_NOTES.routineWhich };
        }
        if ((a.option === 'add_exercise' || a.option === 'remove_exercise') && !a.text) return { note: PLAN_NOTES.routineExercises };
        if (a.option === 'add_days' || a.option === 'remove_days' || a.option === 'set_days') {
          if (a.days === null) return { note: PLAN_NOTES.routineDays };
        }
        if (a.days !== null && parseWeekdays(a.days) === null) return { note: PLAN_NOTES.days };
        if (a.option === 'split') {
          // The days a week they said ("a four-day split"): a number in their words, 2 to 7.
          if (a.amount === null || !Number.isInteger(a.amount) || a.amount < 2 || a.amount > 7 || !said(a.amount, ctx.utterance)) return { note: PLAN_NOTES.splitDays };
          a.targetId = null;
          a.text = null;
          a.days = null;
        } else a.amount = null;
      }
      a.amount2 = null;
      a.unit = null;
      a.meal = null;
      a.day = null;
      a.fromDay = null;
      a.time = null;
      a.on = null;
      a.screen = null;
      break;
    }
    case 'create_exercise':
      if (!a.name) return { note: PLAN_NOTES.exerciseName };
      a.targetId = null;
      a.amount = null;
      a.amount2 = null;
      a.unit = null;
      a.text = null;
      a.meal = null;
      a.day = null;
      a.fromDay = null;
      a.time = null;
      a.on = null;
      a.screen = null;
      break;
    case 'create_tracker':
      if (!a.name) return { note: PLAN_NOTES.trackerName };
      a.targetId = null;
      a.amount = null;
      a.amount2 = null;
      a.unit = null;
      a.meal = null;
      a.day = null;
      a.fromDay = null;
      a.time = null;
      a.on = null;
      a.option = null;
      a.screen = null;
      break;
    case 'set_autolog':
      if (!has(a.targetId, a.name)) return { note: null };
      if (a.days !== null && parseWeekdays(a.days) === null) return { note: PLAN_NOTES.days };
      a.amount = null;
      a.amount2 = null;
      a.unit = null;
      a.text = null;
      a.day = null;
      a.fromDay = null;
      a.time = null;
      a.option = null;
      a.screen = null;
      break;
    case 'edit_supplement':
      if (!a.option) return { note: PLAN_NOTES.supplementWhich };
      if (a.option === 'add') {
        a.targetId = null;
        if (!a.name) return { note: PLAN_NOTES.supplementWhich };
        // Every amount is one they said this turn with its unit (the executor converts units in code).
        if (!a.text || !supplementAmountsSaid(a.text, ctx.utterance)) return { note: PLAN_NOTES.supplementAmounts };
      } else {
        if (!has(a.targetId, a.name)) return { note: PLAN_NOTES.supplementWhich };
        a.text = null;
      }
      a.amount = null;
      a.amount2 = null;
      a.unit = null;
      a.meal = null;
      a.day = null;
      a.fromDay = null;
      a.time = null;
      a.on = null;
      a.screen = null;
      break;
    case 'set_fast_protocol':
      // Only a protocol they named: its hours said ("16:8", "an 18 hour fast") or OMAD in their words.
      if (!a.option || !protocolSaid(a.option, ctx.utterance)) return { note: PLAN_NOTES.fastProtocol };
      a.targetId = null;
      a.text = null;
      a.name = null;
      a.amount = null;
      a.amount2 = null;
      a.unit = null;
      a.meal = null;
      a.day = null;
      a.fromDay = null;
      a.time = null;
      a.on = null;
      a.screen = null;
      break;
    case 'set_nutrient_panel':
      if (a.on === null) return { note: null };
      a.targetId = null;
      a.text = null;
      a.name = null;
      a.amount = null;
      a.amount2 = null;
      a.unit = null;
      a.option = null;
      a.screen = null;
      break;
    case 'health_sync':
      a.targetId = null;
      a.text = null;
      a.name = null;
      a.amount = null;
      a.amount2 = null;
      a.unit = null;
      a.meal = null;
      a.day = null;
      a.fromDay = null;
      a.time = null;
      a.on = null;
      a.option = null;
      a.screen = null;
      break;
    case 'plan_week':
      a.targetId = null;
      a.text = null;
      a.name = null;
      a.amount = null;
      a.amount2 = null;
      a.unit = null;
      a.meal = null;
      a.day = null;
      a.fromDay = null;
      a.time = null;
      a.on = null;
      a.screen = null;
      break;
    case 'plan_workout':
      // The minutes only when they said them ("45 minutes", "an hour"); otherwise the app's own default.
      const anHour = a.amount === 1 && a.unit === 'h' && /\b(an|one) hour\b/i.test(ctx.utterance);
      if (a.amount !== null && !anHour && (!(a.unit === 'min' || a.unit === 'h' || a.unit === null) || !said(a.amount, ctx.utterance))) {
        a.amount = null;
        a.unit = null;
      }
      a.targetId = null;
      a.text = null;
      a.name = null;
      a.amount2 = null;
      a.meal = null;
      a.day = null;
      a.fromDay = null;
      a.time = null;
      a.on = null;
      a.screen = null;
      break;
    case 'suggest_meal':
      a.targetId = null;
      a.text = null;
      a.name = null;
      a.amount = null;
      a.amount2 = null;
      a.unit = null;
      a.day = null;
      a.fromDay = null;
      a.time = null;
      a.on = null;
      a.option = null;
      a.screen = null;
      break;
    case 'set_glass_size':
      // A number they said with its unit; "a glass" adds this, so a guess would change every glass after it.
      if (a.amount === null || !said(a.amount, ctx.utterance) || (a.unit !== null && !['ml', 'l', 'fl_oz', 'oz'].includes(a.unit))) {
        return { note: PLAN_NOTES.glassSize };
      }
      a.option = null;
      a.on = null;
      a.screen = null;
      break;
    case 'set_units':
      if (!a.option) return { note: null };
      break;
    case 'set_appearance':
      if (!a.option) return { note: null };
      // Moving the AI bubble: only to the corner they named ("top left"), never one the model picked.
      if (a.option.startsWith('bubble_') && !bubbleCornerSaid(a.option, ctx.utterance)) return { note: PLAN_NOTES.bubbleCorner };
      break;
    case 'ask_coach':
      if (a.option === 'clear') {
        // Emptying the chat (asks first) only when they said to clear it AND named the chat this turn; otherwise
        // nothing at all happens (never a coach question instead).
        if (!coachClearSaid(ctx.utterance)) return { note: PLAN_NOTES.coachClear };
        a.targetId = null;
        a.text = null;
        a.name = null;
        a.amount = null;
        a.amount2 = null;
        a.unit = null;
        a.meal = null;
        a.day = null;
        a.fromDay = null;
        a.time = null;
        a.on = null;
        a.screen = null;
        break;
      }
      if (!a.text) a.text = ctx.utterance.slice(0, 200) || null;
      if (!a.text) return { note: null };
      break;
    case 'plates':
      // The total on the bar as they said it (digits, words or lifting talk: "two twenty five"); never the model's own
      // arithmetic. kg or lb only (none = their unit), and the bar's weight only when they said one.
      if (a.amount === null || !weightNumberSaid(a.amount, ctx.utterance)) return { note: PLAN_NOTES.plates };
      if (a.amount2 !== null && !weightNumberSaid(a.amount2, ctx.utterance)) a.amount2 = null;
      {
        // The unit is the one in their words, for the total and the bar alike; the model's unit never decides it. Both
        // said ("225 pounds on a 20 kilo bar"): which number has which unit isn't sure enough to answer, so they're asked
        // for one unit. None: their own unit.
        const units = liftUnitsSaid(ctx.utterance);
        if (units.kg && units.lb) return { note: PLAN_NOTES.platesUnit };
        a.unit = units.kg ? 'kg' : units.lb ? 'lb' : null;
      }
      a.targetId = null;
      a.text = null;
      a.name = null;
      a.meal = null;
      a.day = null;
      a.fromDay = null;
      a.time = null;
      a.on = null;
      a.option = null;
      a.screen = null;
      break;
    case 'hands_free':
      if (a.on === null) return { note: null };
      break;
    default:
      break;
  }
  return a;
}

/**
 * The boundary between the model and the app. Takes the raw structured() output and returns only what this contract
 * allows: known types, screens, units and options; target ids the context listed with a prefix the action accepts;
 * required fields present; doses and insulin units only when the number was actually said with its unit; a new
 * weight or blood sugar only when a number was said; no confirm beside a change or a cancel; at most one card action,
 * moved last; at most 5 actions. Notes are sentences the app adds when it dropped something.
 */
export function normalisePlan(raw: unknown, ctx: NormaliseContext): PlanResult {
  const r = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const rawSay = typeof r.say === 'string' ? r.say : '';
  const say = rawSay.replace(/```[\s\S]*?```/g, ' ').replace(/[*_#`>]+/g, '').replace(/\s+/g, ' ').trim().slice(0, 600);
  const notes: string[] = [];
  const actions: PlannedAction[] = [];
  let card: PlannedAction | null = null;
  let droppedGeneric = false;
  let droppedCard = false;

  const items: unknown[] = Array.isArray(r.actions) ? r.actions : [];
  const rawTypes = items.map((item) => (item && typeof item === 'object' ? pick((item as Record<string, unknown>).type, ACTION_TYPES) : null));
  // A yes that comes with a change ("yeah, make it three eggs", "add it but with no butter", "yes but let me change
  // the grams") or with a turn-down does not accept what is waiting as it is: the change (or the cancel) runs, and a
  // corrected card is asked about again. Decided on what the model returned, so a change that is itself dropped (no
  // text) still keeps the card unsaved.
  const confirmOverruled =
    (ctx.pendingKind === 'food' && rawTypes.some((t) => t === 'fix_food' || t === 'edit_card' || t === 'cancel')) ||
    (ctx.pendingKind === 'confirm' && rawTypes.includes('cancel'));

  // Sentences about actions that are kept but changed (an export's range), said only if that action runs.
  const keptNotes = new Map<PlannedAction, string[]>();

  for (let k = 0; k < items.length; k++) {
    if (confirmOverruled && rawTypes[k] === 'confirm') continue;
    const side: string[] = [];
    const res = normaliseAction(items[k], ctx, side);
    if (!('type' in res)) {
      if (res.note) {
        if (!notes.includes(res.note)) notes.push(res.note);
      } else droppedGeneric = true;
      continue;
    }
    if (side.length) keptNotes.set(res, side);
    if (isCardAction(res)) {
      if (card) droppedCard = true;
      else card = res;
      continue;
    }
    actions.push(res);
  }

  // Re-logging a food had before (log_saved option usual) is marked from the person's words next to THAT food, never
  // from the model's option or from a usual word that belongs to another food in the same request ("log my usual oats
  // and a big mac": the Big Mac keeps its menu card). The whole sentence counts only when it names one food.
  const FOOD_TYPES: readonly ActionType[] = ['log_saved', 'log_food', 'log_supplement', 'log_planned'];
  const oneFood = actions.filter((x) => FOOD_TYPES.includes(x.type)).length + (card?.type === 'log_food' ? 1 : 0) === 1;
  const saidAsUsual = (name: string | null | undefined) => (!!name && usualMeant(name, ctx.utterance)) || (oneFood && USUAL_WORDS.test(ctx.utterance));
  for (const x of actions) {
    if (x.type !== 'log_saved' || x.targetId) continue;
    x.option = saidAsUsual(x.name) || !!x.fromDay ? 'usual' : null;
  }
  // A recent food logs at once with no estimate and reads amount as servings of its listed grams, so a recent- id counts
  // only for a food they say they had before; a described food is log_food ("I had 3 eggs" must never log 300 g at once,
  // nor "log my usual oats and 3 eggs" the eggs).
  for (let k = actions.length - 1; k >= 0; k--) {
    const x = actions[k];
    if (x.type !== 'log_saved' || !x.targetId?.startsWith('recent-')) continue;
    const label = ctx.labels?.get(x.targetId) ?? x.name;
    if (saidAsUsual(label) || !!x.fromDay) x.option = 'usual';
    else {
      actions.splice(k, 1);
      if (!notes.includes(PLAN_NOTES.describeFood)) notes.push(PLAN_NOTES.describeFood);
    }
  }
  // save_meal beside a new food card would run before the card exists: it would save an older meal, or a slot without
  // the new food.
  if (card?.type === 'log_food') {
    const before = actions.length;
    for (let k = actions.length - 1; k >= 0; k--) {
      const x = actions[k];
      if (x.type === 'save_meal' && !x.targetId?.startsWith('meal-')) actions.splice(k, 1);
    }
    if (actions.length < before && !notes.includes(PLAN_NOTES.saveAfterCard)) notes.push(PLAN_NOTES.saveAfterCard);
  }
  // While a food card waits, "save it as my usual breakfast" means the card: [confirm, save_meal] saves the card just
  // accepted, and when the confirm was dropped (no clear yes, or a change came with it) the card is still waiting and
  // save_meal says so. Never the whole breakfast slot (the model fills meal from the new name) or a meal named like it,
  // saved at once. Only a listed meal- id, which can never be the card, keeps its source. With no card waiting, a stray
  // confirm (dropped) changes nothing: "save my breakfast as oat breakfast" keeps its slot.
  if (ctx.pendingKind === 'food') {
    for (const x of actions) {
      if (x.type !== 'save_meal' || x.targetId?.startsWith('meal-')) continue;
      x.meal = null;
      x.fromDay = null;
      x.text = x.text ?? x.name;
      x.name = null;
    }
  }

  const kept = actions.slice(0, card ? MAX_ACTIONS - 1 : MAX_ACTIONS);
  if (kept.length < actions.length) droppedGeneric = true;
  if (card) kept.push(card);
  if (droppedCard) notes.push(PLAN_NOTES.oneCard);
  if (droppedGeneric && !notes.length) notes.push(PLAN_NOTES.partial);
  for (const x of kept) for (const n of keptNotes.get(x) ?? []) if (!notes.includes(n)) notes.push(n);

  return {
    say: say || (kept.length ? PLAN_FALLBACK.acted : notes.length ? '' : PLAN_FALLBACK.unclear),
    actions: kept,
    notes,
  };
}

/**
 * What normalisePlan says when the model's say is empty. The app speaks these itself, so like PLAN_NOTES they hold no
 * yes/no/stop/undo words: an echo of them can never answer a question ('Okay.' used to be the first one).
 */
export const PLAN_FALLBACK = {
  acted: 'Got it.',
  unclear: "Sorry, I didn't get that.",
} as const;

/* ------------------------------------------------------------ fuzzy names */

export interface MatchResult<T> {
  best: T | null;
  score: number;
  /** Ranked, score >= 0.45, at most 5. */
  candidates: { item: T; score: number }[];
  /** True when the best one is a safe pick: a strong score well ahead of the next. */
  clear: boolean;
}

const MATCH_STOP = new Set(['the', 'a', 'an', 'my', 'of', 'with', 'and', 'some', 'usual', 'for', 'from', 'to', 'at', 'on', 'in']);

function singular(w: string): string {
  if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
  if (w.length > 3 && w.endsWith('es') && /(sh|ch|x|z|ss)es$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  return w;
}

function tokens(s: string): string[] {
  return normalizeSpeech(s)
    .split(' ')
    .filter((w) => w && !MATCH_STOP.has(w))
    .map(singular);
}

/** 0-1 similarity of a spoken name to a label. */
export function nameScore(query: string, label: string): number {
  const q = tokens(query);
  const l = tokens(label);
  if (!q.length || !l.length) return 0;
  const qs = q.join(' ');
  const ls = l.join(' ');
  if (qs === ls) return 1;
  if (qs.replace(/ /g, '') === ls.replace(/ /g, '')) return 0.97;
  let hit = 0;
  for (const w of q) {
    if (l.includes(w)) hit += 1;
    else if (w.length >= 3 && l.some((x) => x.startsWith(w) || (x.length >= 3 && w.startsWith(x)))) hit += 0.7;
  }
  const recall = hit / q.length; // how much of what they said is in the label
  const precision = hit / l.length; // how much of the label they said
  let score = 0.7 * recall + 0.3 * precision;
  if (ls.startsWith(qs) || qs.startsWith(ls)) score = Math.max(score, 0.85);
  return Math.min(0.95, score);
}

/** Ranks `items` by how well their label matches what was said. */
export function bestMatch<T>(query: string, items: readonly T[], label: (item: T) => string): MatchResult<T> {
  const ranked = items
    .map((item) => ({ item, score: nameScore(query, label(item)) }))
    .filter((r) => r.score >= 0.45)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
  const top = ranked[0];
  const second = ranked[1];
  const clear = !!top && top.score >= 0.6 && (!second || top.score - second.score >= 0.15 || top.score >= 0.97);
  return { best: top?.item ?? null, score: top?.score ?? 0, candidates: ranked, clear };
}

/* ------------------------------------------------------------ days and times */

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

/**
 * Turns the planner's day words into a day key. Weekday names mean the most recent one (today included) for logging,
 * or the next one (today included) when `prefer` is 'future' (planning). Returns null for anything it cannot read.
 */
export function resolveDay(day: string | null | undefined, today: string, prefer: 'past' | 'future' = 'past'): string | null {
  const raw = (day ?? '').trim().toLowerCase();
  if (!raw || raw === 'today' || raw === 'tonight' || raw === 'this morning' || raw === 'now') return today;
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [y, m, d] = raw.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d ? raw : null;
  }
  if (raw === 'yesterday' || raw === 'last night') return addDays(today, -1);
  if (raw === 'tomorrow') return addDays(today, 1);
  if (raw === 'day before yesterday' || raw === 'the day before yesterday') return addDays(today, -2);
  if (raw === 'day after tomorrow' || raw === 'the day after tomorrow') return addDays(today, 2);
  const name = raw.replace(/^(last|this|next|on)\s+/, '');
  const idx = WEEKDAYS.indexOf(name);
  if (idx >= 0) {
    const [y, m, d] = today.split('-').map(Number);
    const todayIdx = new Date(y, m - 1, d).getDay();
    if (prefer === 'future' || raw.startsWith('next ')) return addDays(today, (idx - todayIdx + 7) % 7 || (raw.startsWith('next ') ? 7 : 0));
    const back = (todayIdx - idx + 7) % 7 || (raw.startsWith('last ') ? 7 : 0);
    return addDays(today, -back);
  }
  return null;
}

/** 'HH:MM' (24-hour) to minutes after midnight; also accepts 'H', 'H:MM', '8pm', '8:30 am'. */
export function parseClock(time: string | null | undefined): number | null {
  const raw = (time ?? '').trim().toLowerCase().replace(/\./g, '');
  const m = raw.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/);
  if (!m) return null;
  let h = Number(m[1]);
  const min = m[2] ? Number(m[2]) : 0;
  if (m[3] === 'pm' && h < 12) h += 12;
  if (m[3] === 'am' && h === 12) h = 0;
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

/** Minutes after midnight to a short spoken time: "8 pm", "7:30 am". */
export function sayClock(minutes: number): string {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  const suffix = h < 12 ? 'am' : 'pm';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m ? `${h12}:${String(m).padStart(2, '0')} ${suffix}` : `${h12} ${suffix}`;
}

/* ------------------------------------------------------------ units */

/** Millilitres of water. "A glass" uses the person's cup size; a bare small number means glasses. */
export function toMl(amount: number | null, unit: ActionUnit | null, cupMl: number): number | null {
  if (amount == null || !Number.isFinite(amount) || amount <= 0) return null;
  switch (unit) {
    case 'ml':
      return amount;
    case 'l':
      return amount * 1000;
    case 'fl_oz':
    case 'oz':
      return amount * 29.5735;
    case 'cup':
      return amount * 240;
    case 'glass':
      return amount * cupMl;
    case null:
      return amount > 20 ? amount : amount * cupMl;
    default:
      return null;
  }
}

/** Kilograms from a spoken weight; no unit means the person's display unit. */
export function toKg(amount: number | null, unit: ActionUnit | null, displayUnit: WeightUnit): number | null {
  if (amount == null || !Number.isFinite(amount) || amount <= 0) return null;
  if (unit === 'kg') return amount;
  if (unit === 'lb') return amount * KG_PER_LB;
  if (unit === null) return displayUnit === 'lb' ? amount * KG_PER_LB : amount;
  return null;
}

/** Seconds from a spoken duration; a bare number up to 10 means minutes ("rest 2"), otherwise seconds. */
export function toSeconds(amount: number | null, unit: ActionUnit | null): number | null {
  if (amount == null || !Number.isFinite(amount) || amount <= 0) return null;
  if (unit === 's') return amount;
  if (unit === 'min') return amount * 60;
  if (unit === 'h') return amount * 3600;
  if (unit === null) return amount <= 10 ? amount * 60 : amount;
  return null;
}

/** Hours from a spoken duration (fasts, sleep). */
export function toHours(amount: number | null, unit: ActionUnit | null): number | null {
  if (amount == null || !Number.isFinite(amount) || amount <= 0) return null;
  if (unit === 'h' || unit === null) return amount;
  if (unit === 'min') return amount / 60;
  return null;
}

/** Must match glucose.ts MGDL_PER_MMOL (checked by the unit test). */
export const MGDL_PER_MMOL = 18.016;

/** Blood sugar in mmol/L. With no unit, numbers above 35 can only be mg/dL. */
export function toMmol(amount: number | null, unit: ActionUnit | null): number | null {
  if (amount == null || !Number.isFinite(amount) || amount <= 0) return null;
  if (unit === 'mmol') return amount;
  if (unit === 'mgdl') return amount / MGDL_PER_MMOL;
  if (unit === null) return amount > 35 ? amount / MGDL_PER_MMOL : amount;
  return null;
}

/* ------------------------------------------------------------ lists */

const AMOUNT_RE =
  /^((?:\d+(?:[.,]\d+)?|a|an|one|two|three|four|five|six|seven|eight|nine|ten|a dozen|half a|a couple of)\s*(?:kg|kgs|g|grams|l|litres|liters|ml|lb|lbs|pounds|packs?|bags?|boxes|box|cans?|bottles?|dozen|loaf|loaves|bunch(?:es)?|cartons?|jars?)?(?:\s+of)?)\s+(.+)$/i;

/** Shopping items from speech: "2 kg chicken, a dozen eggs and milk" -> name + amount pairs. */
export function splitItems(text: string): { name: string; amount: string }[] {
  return text
    .split(/,|;|\band\b|\bplus\b|\n/i)
    .map((s) => s.trim().replace(/^(some|also|and)\s+/i, ''))
    .filter(Boolean)
    .map((s) => {
      const m = s.match(AMOUNT_RE);
      if (m && m[2]) return { name: m[2].trim(), amount: m[1].replace(/\s+of$/i, '').trim() };
      return { name: s, amount: '' };
    })
    .filter((it) => it.name.length > 0 && it.name.length <= 80);
}

/* ------------------------------------------------------------ speech text */

/**
 * What text-to-speech should read: no markdown, symbols spelled out, units as words, at most about `max` characters,
 * cut at a sentence end. The full text is still shown on screen.
 */
export function forSpeech(text: string, max = 300): string {
  let s = text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_#`>]+/g, ' ')
    .replace(/^\s*[-•]\s+/gm, '')
    .replace(/\s*×\s*/g, ' for ')
    .replace(/(\d)\s*kcal\b/gi, '$1 calories')
    .replace(/(\d)\s*kg\b/gi, '$1 kilos')
    .replace(/(\d)\s*lbs?\b/gi, '$1 pounds')
    .replace(/(\d)\s*ml\b/gi, '$1 millilitres')
    // The whole number, so exactly one is "1 litre" (a day's water can be 1 L); no lookbehind (older iOS Safari).
    .replace(/(\d+(?:[.,]\d+)?)\s*L\b/g, (_m, n: string) => `${n} ${n === '1' ? 'litre' : 'litres'}`)
    .replace(/(\d)\s*g\b/g, '$1 grams')
    .replace(/(\d)\s*mg\b/gi, '$1 milligrams')
    .replace(/(\d)\s*%/g, '$1 percent')
    .replace(/\s+/g, ' ')
    .trim();
  if (max <= 0) return '';
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
  s = end > max * 0.4 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, '') + '…';
  return s;
}

/**
 * True when what the microphone heard is just the app's own reply coming back through the speaker: two or more
 * words nearly all found in order in what was just said, or (within 2 s of the reply ending) a single word that was
 * among its last four words.
 */
export function isEcho(heard: string, said: string, msSinceSpeechEnd?: number): boolean {
  const h = normalizeSpeech(heard).split(' ').filter(Boolean);
  const s = normalizeSpeech(forSpeech(said)).split(' ').filter(Boolean);
  if (!h.length || !s.length) return false;
  if (h.length === 1) {
    return msSinceSpeechEnd !== undefined && msSinceSpeechEnd < 2000 && s.slice(-4).includes(h[0]);
  }
  let j = 0;
  let found = 0;
  for (const w of h) {
    const k = s.indexOf(w, j);
    if (k >= 0) {
      found++;
      j = k + 1;
    }
  }
  return found / h.length >= 0.8;
}
