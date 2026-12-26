import type { ExerciseKind } from './exercises';
import type { SetType } from './types';
import { unitToKg, type WeightUnit } from './units';

/**
 * Turns what you say between sets into a set: "80 kilos for 8", "bodyweight
 * for 12", "plus 20 for 6", "assist 30 for 10", "45 seconds", "warm up 60 for
 * 10", "100 by 5 at RPE 8", "same again".
 *
 * Speech recognisers usually write numbers as digits, but words ("eighty"),
 * lifting talk ("two twenty-five" = 225) and "and a half" work too. "For" is
 * often misheard as "4": "80 4 8" and "80 kilos 48" both read as 80 for 8.
 *
 * Anything you don't say is left null for the screen to fill from what it is
 * showing. The parser never guesses a rep count.
 */

export interface SpokenSet {
  /** The weight said, in kg: the load, the weight added, or the assist. 0 = bodyweight only / no assist. Null = not said. */
  weightKg: number | null;
  reps: number | null;
  seconds: number | null;
  setType: SetType | null;
  rpe: number | null;
  /** "Same again": repeat what's on screen. */
  same: boolean;
}

export type SpokenSetResult = { ok: true; set: SpokenSet } | { ok: false; message: string };

const SMALL: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
};
const TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fourty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };

type Read = { value: number; next: number };

function belowHundred(tokens: string[], i: number): Read | null {
  const w = tokens[i];
  if (w !== undefined && w in TENS) {
    const u = tokens[i + 1];
    if (u !== undefined && u in SMALL && SMALL[u] >= 1 && SMALL[u] <= 9) return { value: TENS[w] + SMALL[u], next: i + 2 };
    return { value: TENS[w], next: i + 1 };
  }
  if (w !== undefined && w in SMALL) return { value: SMALL[w], next: i + 1 };
  return null;
}

/** A number spelled out from tokens[i], or null. */
function numberWords(tokens: string[], i: number): Read | null {
  const first = tokens[i] === 'a' && tokens[i + 1] === 'hundred' ? { value: 1, next: i + 1 } : belowHundred(tokens, i);
  if (!first) return null;
  let value = first.value;
  let j = first.next;
  if (tokens[j] === 'hundred' && value >= 1 && value <= 9) {
    value *= 100;
    j++;
    const rest = belowHundred(tokens, tokens[j] === 'and' ? j + 1 : j);
    if (rest) {
      value += rest.value;
      j = rest.next;
    }
  } else if (value >= 1 && value <= 9 && first.next === i + 1) {
    // Lifting talk: "two twenty-five" is 225, "one thirty five" 135, "three fifteen" 315.
    const rest = belowHundred(tokens, j);
    if (rest && rest.value >= 10) {
      value = value * 100 + rest.value;
      j = rest.next;
    }
  }
  if (tokens[j] === 'point') {
    let digits = '';
    let k = j + 1;
    while (k < tokens.length) {
      const tk = tokens[k];
      if (tk in SMALL && SMALL[tk] <= 9) digits += String(SMALL[tk]);
      else if (/^\d$/.test(tk)) digits += tk;
      else break;
      k++;
    }
    if (digits) {
      value = parseFloat(`${value}.${digits}`);
      j = k;
    }
  }
  return { value, next: j };
}

function wordsToDigits(text: string): string {
  const tokens = text.split(/\s+/).filter(Boolean);
  const out: string[] = [];
  let i = 0;
  while (i < tokens.length) {
    // "a minute" is one minute; "a" on its own is just a word.
    if (tokens[i] === 'a' && /^min(ute)?s?$/.test(tokens[i + 1] ?? '')) {
      out.push('1');
      i++;
      continue;
    }
    const n = numberWords(tokens, i);
    if (n) {
      out.push(String(n.value));
      i = n.next;
    } else {
      out.push(tokens[i]);
      i++;
    }
  }
  return out.join(' ');
}

/** "Reps", and what a recogniser writes for it right after a number. */
const REP_WORDS = String.raw`(?:reps?|repetitions?|wraps?|raps?|rips?|rubs?|ribs?|rebs?|reaps?|wrecks|grips?)`;

/**
 * A count of reps written as the word it sounds like: "90 pounds for egg wraps" is 90 for 8 (a real one, 2026-12-26).
 * Only same-sounding words, and only right before "reps", where nothing but a number can stand.
 */
export function repCountsHeard(text: string): string {
  return text
    .replace(new RegExp(String.raw`\b(?:eggs?|ate)\s+(?=${REP_WORDS}\b)`, 'gi'), '8 ')
    .replace(new RegExp(String.raw`\bfor\s+too?\s+(?=${REP_WORDS}\b)`, 'gi'), 'for 2 ')
    .replace(new RegExp(String.raw`\bwon\s+(?=${REP_WORDS}\b)`, 'gi'), '1 ');
}

function normalise(said: string, kind: ExerciseKind): string {
  let s = ` ${said.toLowerCase()} `
    .replace(/[’']/g, '')
    .replace(/[×*]/g, ' x ')
    .replace(/@/g, ' at ')
    .replace(/\+/g, ' plus ')
    .replace(/½/g, ' and a half ')
    // "30 pounds" written as money. After "for" it is the reps ("225 for $5"), and the sign is only noise.
    .replace(/(\b(?:for|by|x|times)\s*)?£\s*(\d+(?:\.\d+)?)/g, (_, before: string | undefined, n: string) => (before ? `${before}${n}` : `${n} pounds`))
    .replace(/\br\.?\s?p\.?\s?e\.?(?=\s|\d|$)/g, ' rpe ')
    // "80kg", "8x", "45s": split numbers from words.
    .replace(/(\d)([a-z])/g, '$1 $2')
    .replace(/([a-z])(\d)/g, '$1 $2')
    .replace(/(\d)\s*x\s*(\d)/g, '$1 x $2')
    .replace(/(\d),(\d{3})\b/g, '$1$2')
    .replace(/[-–—/]/g, ' ');
  // m:ss is a hold time; for weights it's a number heard as a clock ("one thirty five" → 1:35 = 135).
  s = s.replace(/\b(\d{1,2}):(\d{2})\b/g, (_, a: string, b: string) =>
    kind === 'timed' ? ` ${parseInt(a, 10) * 60 + parseInt(b, 10)} seconds ` : ` ${a}${b} `,
  );
  s = s.replace(/[^a-z0-9.\s]/g, ' ').replace(/\.(?!\d)/g, ' ').replace(/\bhalf\s+(?:a\s+)?minute\b/g, '30 seconds');
  s = repCountsHeard(wordsToDigits(s));
  s = s
    .replace(/(\d+)\s+point\s+(\d+)/g, '$1.$2')
    .replace(/(\d+(?:\.\d+)?)\s*(minutes?|mins?)\s+and\s+a\s+half\b/g, (_, n: string) => `${parseFloat(n) + 0.5} minutes`)
    .replace(/(\d+(?:\.\d+)?)\s+and\s+a\s+half\b/g, (_, n: string) => String(parseFloat(n) + 0.5));
  return ` ${s.replace(/\s+/g, ' ').trim()} `;
}

const NUM = String.raw`(\d+(?:\.\d+)?)`;
const KG_WORDS = String.raw`kilograms?|kilos?|kgs?|kilo|k`;
const LB_WORDS = String.raw`pounds?|lbs?|pds?`;

/** Heaviest believable entry, so a misheard "800" is questioned rather than logged. */
const MAX = { kg: 500, lb: 1100 };

export function parseSpokenSet(said: string, opts: { unit: WeightUnit; kind: ExerciseKind }): SpokenSetResult {
  const { unit, kind } = opts;
  let s = normalise(said, kind);
  const take = (re: RegExp): RegExpMatchArray | null => {
    const m = s.match(re);
    if (m && m.index !== undefined) s = `${s.slice(0, m.index)} ${s.slice(m.index + m[0].length)}`;
    return m;
  };

  let setType: SetType | null = null;
  if (take(/\bwarm(?:ing)?\s?ups?\b/)) setType = 'warmup';
  else if (take(/\bdrop\s?sets?\b/)) setType = 'drop';
  else if (take(/\b(?:to\s+)?failure\b/)) setType = 'failure';

  const same = !!take(/\b(?:same|repeat|ditto)\b/) || !!take(/\b(?:again|another)\b/);

  let rpe: number | null = null;
  const r = take(new RegExp(String.raw`\brpe?\s+(?:of\s+|at\s+|was\s+)?${NUM}`));
  if (r) rpe = Math.min(10, Math.max(1, Math.round(parseFloat(r[1]) * 2) / 2));

  let seconds: number | null = null;
  const mins = take(new RegExp(String.raw`${NUM}\s*(?:minutes?|mins?)\b(?:\s*(?:and\s+)?(\d{1,2})(?![\d.])(?!\s*(?:${KG_WORDS}|${LB_WORDS}|reps?)\b)(?:\s*(?:seconds?|secs?))?)?`));
  if (mins) seconds = Math.round(parseFloat(mins[1]) * 60 + (mins[2] ? parseInt(mins[2], 10) : 0));
  const secs = take(new RegExp(String.raw`${NUM}\s*(?:seconds?|secs?|s)\b`));
  if (secs) seconds = (seconds ?? 0) + Math.round(parseFloat(secs[1]));

  let weight: number | null = null;
  let weightUnit: WeightUnit = unit;
  let unitSaid = false;
  // Before the keywords below, so "no assist" isn't read as an assist.
  const bodyOnly = take(/\b(?:just\s+)?(?:my\s+)?(?:body\s?weight|bw|no\s+(?:added\s+)?weight|unweighted|no\s+assist(?:ance)?|without\s+(?:any\s+)?assist(?:ance)?)\b/);
  const withUnit = take(new RegExp(String.raw`${NUM}\s*(${KG_WORDS}|${LB_WORDS})\b`));
  if (withUnit) {
    weight = parseFloat(withUnit[1]);
    weightUnit = /^[pl]/.test(withUnit[2]) ? 'lb' : 'kg';
    unitSaid = true;
  }
  if (weight === null) {
    const kw = take(new RegExp(String.raw`\b(?:plus|with|added|adding|extra|assist(?:ance|ed)?(?:\s+of)?|weighted(?:\s+with)?|belt(?:ed)?(?:\s+with)?)\s+${NUM}`));
    if (kw) weight = parseFloat(kw[1]);
  }
  if (weight === null) {
    const after = take(new RegExp(String.raw`${NUM}\s+(?:assist(?:ance)?|added)\b`));
    if (after) weight = parseFloat(after[1]);
  }
  if (weight === null && bodyOnly) weight = 0;

  let reps: number | null = null;
  const rk = take(new RegExp(String.raw`(\d+(?:\.\d+)?)\s*${REP_WORDS}\b`));
  if (rk) reps = parseFloat(rk[1]);
  if (reps === null) {
    const rc = take(/\b(?:for|x|times|by)\s+(\d+)(?![\d.])/);
    if (rc) reps = parseInt(rc[1], 10);
  }
  // "8 at 80" names the weight, but "80 for 8 at 9" is an effort rating: decided once the rest is known.
  const at = take(new RegExp(String.raw`\bat\s+${NUM}`));

  const bare = (s.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
  // "For" misheard as a lone 4 between the weight and the reps.
  if (bare.length >= 3 && bare[1] === 4) bare.splice(1, 1);
  else if (bare.length >= 2 && bare[0] === 4 && (weight !== null || reps !== null)) bare.shift();

  if (kind === 'timed') {
    if (seconds === null && reps !== null) {
      seconds = reps;
      reps = null;
    }
    if (seconds === null && bare.length) seconds = bare.pop() as number;
    if (weight === null && bare.length) weight = bare[0];
    reps = null;
  } else if (weight === null && reps === null) {
    if (bare.length >= 2) {
      weight = bare[0];
      reps = bare[1];
    } else if (bare.length === 1) {
      const n = bare[0];
      // A lone number is reps, unless it's clearly a weight (only weight moves take one alone).
      if (kind === 'weight' && (n > 30 || !Number.isInteger(n))) weight = n;
      else reps = n;
    }
  } else if (reps === null && bare.length) {
    let n = bare[0];
    // "80 kilos for 8" heard as "80 kilos 48": a 4 glued to the front of the reps.
    if (unitSaid && /^4\d{1,2}$/.test(String(n)) && n - 4 * 10 ** (String(n).length - 1) >= 1 && n > 30) {
      n -= 4 * 10 ** (String(n).length - 1);
    }
    reps = n;
  } else if (weight === null && bare.length) {
    weight = bare[0];
  }

  if (at) {
    const n = parseFloat(at[1]);
    if (weight === null) weight = n;
    else if (rpe === null && n >= 5 && n <= 10) rpe = Math.round(n * 2) / 2;
  }
  // "8 times 80": the small number was the reps.
  if (kind !== 'timed' && !rk && !unitSaid && weight !== null && reps !== null && reps > 30 && weight >= 1 && weight <= 30 && Number.isInteger(weight)) {
    [weight, reps] = [reps, weight];
  }

  if (reps !== null) reps = Math.floor(reps);
  if (reps !== null && (reps < 1 || reps > 100)) return { ok: false, message: `${reps} reps doesn't sound right. Say it again?` };
  if (seconds !== null && (seconds < 1 || seconds > 3600)) return { ok: false, message: 'That hold time doesn’t sound right. Say it again, like “45 seconds”.' };
  if (weight !== null && (weight < 0 || weight > MAX[weightUnit])) {
    return { ok: false, message: `${weight} ${weightUnit} sounds too heavy. Say it again?` };
  }
  if (weight === null && reps === null && seconds === null && !same && setType === null && rpe === null) {
    return { ok: false, message: 'Didn’t catch a set in that.' };
  }

  const weightKg = weight === null ? null : Math.round(unitToKg(weight, weightUnit) * 1000) / 1000;
  return { ok: true, set: { weightKg, reps, seconds, setType, rpe, same } };
}

/** What to say, for the hint under the button. */
export function voiceExample(kind: ExerciseKind, unit: WeightUnit): string {
  if (kind === 'timed') return '“45 seconds”';
  if (kind === 'bodyweight') return `“bodyweight for 12” or “plus ${unit === 'lb' ? 20 : 10} for 8”`;
  if (kind === 'assisted') return `“assist ${unit === 'lb' ? 60 : 30} for 10”`;
  return unit === 'lb' ? '“185 pounds for 5”' : '“80 kilos for 8”';
}
