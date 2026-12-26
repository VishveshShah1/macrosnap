import { SEED_EXERCISES } from './exercises';

// Fixed public vocabulary only. No log entries, names, profile or other user data.
export const foodHints = [
  'katori', 'vati', 'chamchi', 'rotli', 'roti', 'chapati', 'thepla', 'bhinda nu shaak', 'bhindi',
  'dal dhokli', 'Gujarati dal', 'kadhi', 'khichdi', 'chhaas', 'dhokla', 'khaman', 'ghee', 'paneer',
  'palak paneer', 'dal makhani', 'rajma', 'chole', 'bhature', 'sarson da saag', 'makki di roti',
  'lassi', 'aloo gobi', 'biryani', 'idli', 'sambar', 'masala dosa', 'pav bhaji', 'pani puri',
  'protein shake', 'Greek yogurt', 'oatmeal', 'calories', 'millilitres', 'grams',
];
export const commandHints = [...foodHints, 'MacroSnap', 'protein', 'carbs', 'macros', 'hydration',
  'kilograms', 'workout', 'log', 'pounds', 'kilos', 'reps', 'sets', 'bench press', 'shoulder press', 'leg press', 'squat',
  'deadlift', 'dumbbell', 'barbell', 'lat pulldown', 'press machine', 'rest timer'];
/** In the gym: the words of a set, then the app's own built-in exercise names (never the person's custom ones). */
export const gymHints = [...new Set(['log', 'pounds', 'kilos', 'reps', 'for 8 reps', 'for 10 reps', 'for 12 reps', 'machine',
  'press machine', 'dumbbell', 'barbell', 'cable', 'bodyweight', 'warm up set', 'drop set', 'to failure', 'same again', 'log the same set',
  'rest timer', 'start rest', 'next exercise', 'start my workout', 'finish my workout', 'delete my last set', 'seconds', 'minutes',
  'incline', 'shoulder press', 'bench press', 'chest press', 'bicep curl', 'tricep pushdown', 'lateral raise', 'leg curl', 'calf raise',
  ...SEED_EXERCISES.flatMap((e) => e.name.replace(/’/g, "'").split(' / '))])];

export const languages = { '': 'Device', 'en-CA': 'Canada', 'en-IN': 'India', 'en-US': 'US' };
export type SpeechLanguage = keyof typeof languages;
let selected: SpeechLanguage = '';
export function language() { return selected; }
export function useLanguage(value: string) {
  if (Object.prototype.hasOwnProperty.call(languages, value)) selected = value as SpeechLanguage;
}

export type RecognitionSample = { raw: string; chosen: string; alternatives: string[] };
// Only promote a real alternate from the recognizer, and only when the rest
// of the sentence agrees. Never synthesize commands, confirmations or numbers.
const confusions: [RegExp, string][] = [
  [/\b(?:doll|dahl) makhani\b/g, 'dal makhani'],
  [/\b(?:pav baji|power bhaji)\b/g, 'pav bhaji'],
  [/\b(?:choley|chole) (?:butter ray|bature)\b/g, 'chole bhature'],
  [/\b(?:palak|pollock) (?:panier|pioneer)\b/g, 'palak paneer'],
  [/\b(?:cut tori|kathori|katori) of\b/g, 'katori of'],
  [/\b(?:bhindi|bindi|bhinda) (?:no|nu) (?:shark|shock)\b/g, 'bhinda nu shaak'],
  [/\b(?:masala dose|masala dosha)\b/g, 'masala dosa'],
  [/\b(?:idly|idli) and (?:sambhar|samba)\b/g, 'idli and sambar'],
  [/\b(?:whey|way) protien\b/g, 'whey protein'],
  [/\b(?:benchpress|bench price)\b/g, 'bench press'],
  [/\blat pull down\b/g, 'lat pulldown'],
];
const clean = (s: string) => s.toLowerCase().trim().replace(/[.?!]$/, '').replace(/\s+/g, ' ');
export function recognitionSample(raw: string, candidates: string[] = []): RecognitionSample {
  const alternatives = [...new Set(candidates)].filter(x => !!x && x !== raw).slice(0, 4);
  const top = clean(raw);
  let chosen = raw;
  if (alternatives.length && !/\b(?:no|not|never|cancel|undo|yes|confirm|delete|remove|stop|don't)\b/.test(top)) {
    const improved = confusions.reduce((s, [pattern, fix]) => s.replace(pattern, fix), top);
    if (improved !== top) chosen = alternatives.find(x => clean(x) === improved) ?? raw;
  }
  return { raw, chosen, alternatives };
}
