/**
 * Misheard exercise names. A speech recogniser in a loud gym writes "shoulder pressure tree" for shoulder press
 * machine and "lap pull down" for lat pulldown, which share few whole words with the name, so the word matcher
 * (assistantLogic.ts bestMatch) finds nothing or cannot choose. This compares how the names SOUND instead.
 *
 * Only exercise names go through here: never numbers, a yes or a no, an undo or a delete. Pure, so it is unit-tested
 * (e2e/unit/gymHearing.test.js).
 */

import { bestMatch, nameScore } from './assistantLogic';

/** Words for the equipment, often left out ("shoulder press", "tricep pushdown") and never the movement itself. */
const EQUIPMENT_WORDS = new Set(['machine', 'cable', 'barbell', 'dumbbell', 'smith', 'rope', 'ezbar']);
/** How it is done, left out just as often ("leg curl" for Seated or Lying Leg Curl). */
const POSITION_WORDS = new Set(['seated', 'lying', 'standing', 'walking', 'hanging']);
/** The movement itself, shared by many exercises: hearing only this says little about which one ("neck curl"). */
const MOVEMENT_WORDS = new Set([
  'press', 'curl', 'squat', 'row', 'raise', 'lunge', 'extension', 'deadlift', 'fly', 'push', 'pull', 'up', 'down', 'pushdown',
  'pulldown', 'kickback', 'thrust', 'crunch', 'twist', 'dip',
]);
/** Real activities the app has no exercise for, however much they sound like one ("running": Rowing Machine). */
const NOT_MISHEARD = new Set(['run', 'running', 'jog', 'jogging']);
/** Said around a name without being part of it. */
const LOOSE_WORDS = new Set(['the', 'a', 'an', 'my', 'some', 'on', 'of', 'at', 'exercise']);

const wordsOf = (s: string) =>
  s
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/\bdumb ?bells?\b/g, 'dumbbell')
    .replace(/\bbar ?bells?\b/g, 'barbell')
    .replace(/\be\.?z\.?[ -]?bar\b/g, 'ezbar')
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !LOOSE_WORDS.has(w));

/** Mishearings people reported whose sound is too far off to find on its own. No exercise has "girl" in its name. */
const asMeant = (heard: string) => heard.replace(/\bgirls?\b/gi, 'curl').replace(/\blight (?=curl\b)/gi, 'leg ');

/**
 * The consonants as heard, with the ones a recogniser swaps made equal (p/b, t/d, k/g, f/v, s/z, sh/ch/j): "bicep girl"
 * and "bicep curl" come out the same. Vowels are dropped except at the start, where they carry the word.
 */
export function soundOf(text: string): string {
  const s = text
    .toLowerCase()
    .replace(/[^a-z]/g, '')
    .replace(/^kn/, 'n')
    .replace(/^wr/, 'r')
    .replace(/tion|sion|cian/g, 'Xn')
    .replace(/ssure|sure|ture/g, 'Xr')
    .replace(/tch|sch|sh|ch|j/g, 'X')
    .replace(/ph/g, 'f')
    .replace(/dge/g, 'X')
    .replace(/gh/g, '')
    .replace(/ck/g, 'k')
    .replace(/c(?=[eiy])/g, 's')
    .replace(/[cqg]/g, 'k')
    .replace(/x/g, 'ks')
    .replace(/z/g, 's')
    .replace(/d/g, 't')
    .replace(/b/g, 'p')
    .replace(/v/g, 'f');
  const kept = s.charAt(0).replace(/[aeiouy]/, 'A') + s.slice(1).replace(/[aeiouyhw]/g, '');
  return kept.replace(/(.)\1+/g, '$1');
}

function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

const alike = (a: string, b: string) => (a && b ? 1 - distance(a, b) / Math.max(a.length, b.length) : 0);

/** Half spelling, half sound, both with the spaces gone ("pull down" = "pulldown", "try sep" = "tricep"). */
function close(a: string[], b: string[]): number {
  const x = a.join('');
  const y = b.join('');
  const sx = soundOf(x);
  const sy = soundOf(y);
  // One or two consonants ("tree", "row") fit too many names to say anything.
  if (Math.min(sx.length, sy.length) < 3) return alike(x, y);
  return 0.5 * alike(x, y) + 0.5 * alike(sx, sy);
}

/** "Pec Deck / Chest Fly Machine" is two names for one machine. */
const namesIn = (label: string) => label.split(/\s*\/\s*/).filter(Boolean);

/** 0-1: how much a heard name sounds like an exercise's name. */
export function soundScore(heard: string, label: string): number {
  const q = wordsOf(heard);
  if (!q.length) return 0;
  const movement = (w: string[]) => w.filter((x) => !EQUIPMENT_WORDS.has(x));
  let best = 0;
  for (const name of namesIn(label)) {
    const l = wordsOf(name);
    // The movement alone when the equipment was left out; the equipment said must still be this exercise's.
    const qm = movement(q);
    const lm = movement(l);
    const otherEquipment = q.some((w) => EQUIPMENT_WORDS.has(w) && !l.includes(w));
    const core = qm.length && lm.length ? close(qm, lm) * (otherEquipment ? 0.8 : 0.97) : 0;
    const bare = lm.filter((w) => !POSITION_WORDS.has(w) || qm.includes(w));
    const short = qm.length && bare.length && bare.length < lm.length ? close(qm, bare) * (otherEquipment ? 0.75 : 0.93) : 0;
    best = Math.max(best, close(q, l), core, short);
  }
  return best;
}

/** Alone, a name must sound nearly the same as one exercise and clearly less like every other... */
const SURE = 0.8;
const SURE_LEAD = 0.08;
/** ...or fairly close to one and nothing like the rest. */
const FAIRLY = 0.7;
const FAIRLY_LEAD = 0.25;
/** With the workout to back it up, or to ask about, a rougher likeness is enough. */
const MAYBE = 0.6;
const NEAR = 0.08;

export interface HeardMatch<T> {
  /** Set only when the sound alone settles it. */
  sure: T | null;
  /** The names it could be, closest first. Empty = nothing sounds like it. */
  close: T[];
}

export function hearExercise<T>(said: string, items: readonly T[], label: (item: T) => string): HeardMatch<T> {
  const heard = asMeant(said);
  if (wordsOf(heard).some((w) => NOT_MISHEARD.has(w))) return { sure: null, close: [] };
  const ranked = items
    .map((item) => ({ item, score: soundScore(heard, label(item)) }))
    .sort((a, b) => b.score - a.score);
  const top = ranked[0];
  if (!top || top.score < MAYBE) return { sure: null, close: [] };
  const lead = top.score - (ranked[1]?.score ?? 0);
  const sure = (top.score >= SURE && lead >= SURE_LEAD) || (top.score >= FAIRLY && lead >= FAIRLY_LEAD);
  return { sure: sure ? top.item : null, close: ranked.filter((r) => r.score >= MAYBE && top.score - r.score < NEAR).map((r) => r.item) };
}

export interface ResolvedExercise<T> {
  /** The exercise meant, or null when it has to be asked. */
  exercise: T | null;
  /** What to ask about, closest first. Empty = nothing like it. */
  options: T[];
}

/** The first sets of `inPlay`, open on screen and in the running workout, say what they are doing right now. */
const DOING_NOW = 2;

/**
 * Enough of a likeness for an exercise they merely did or planned: nearly the same words or sound, or a rougher sound
 * with a telling word in common ("shoulder pressure tree"). Without this, an exercise the app does not list would be
 * logged as the nearest one done lately ("sissy squat" as Smith Machine Squat).
 */
function telling(heard: string, label: string): boolean {
  const score = soundScore(heard, label);
  if (score >= SURE || nameScore(heard, label) >= MAYBE) return true;
  const said = wordsOf(heard).filter((w) => ![MOVEMENT_WORDS, EQUIPMENT_WORDS, POSITION_WORDS].some((s) => s.has(w)));
  return score >= MAYBE && wordsOf(label).some((w) => said.includes(w));
}

/**
 * The exercise a heard name means: its words when they settle it, then its sound, then what the person is doing.
 * `inPlay` holds sets of exercise ids, strongest first (open on screen, in the running workout, done today, planned
 * today, done lately): the first one that contains exactly one of the close names decides, and past the first two only
 * with a telling likeness.
 */
export function resolveExercise<T extends { id: number; name: string }>(
  said: string,
  all: readonly T[],
  inPlay: readonly ReadonlySet<number>[],
): ResolvedExercise<T> {
  const heard = asMeant(said);
  const byWords = bestMatch(heard, all, (e) => e.name);
  if (byWords.clear && byWords.best) return { exercise: byWords.best, options: [byWords.best] };
  const bySound = hearExercise(heard, all, (e) => e.name);
  if (bySound.sure) return { exercise: bySound.sure, options: [bySound.sure] };
  const sameWords = byWords.candidates.filter((c) => c.score >= byWords.score - 0.1).map((c) => c.item);
  // Weak word matches ("leg girl": Leg Press, for the "leg") only count when nothing sounds like it.
  const options = [...new Set([...bySound.close, ...(byWords.score >= 0.6 || !bySound.close.length ? sameWords : [])])];
  for (const [i, ids] of inPlay.entries()) {
    const hits = options.filter((e) => ids.has(e.id));
    if (hits.length === 1 && (i < DOING_NOW || telling(heard, hits[0].name))) return { exercise: hits[0], options };
  }
  return { exercise: null, options };
}
