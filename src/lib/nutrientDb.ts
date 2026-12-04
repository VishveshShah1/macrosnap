import type { MicroKey } from './micros';

/**
 * The bundled USDA nutrient database (src/data/usda-foods.json, ~7,800 foods,
 * built from FoodData Central Foundation + SR Legacy by a one-off script).
 *
 * This is how micronutrients get into the log without anyone guessing: the
 * vision model names the food in USDA terms, the menu library carries a
 * pre-matched food id, and this module turns either into lab-measured values
 * for the actual portion. Loaded lazily — it is 1.7 MB and only needed once
 * something is logged.
 *
 * Self-contained on purpose (type-only imports) so the matcher can be tested
 * directly under Node against the real data.
 */

/** Columns that are not micronutrients; potassium/sodium live on the item itself. */
const NON_MICRO = new Set(['kcal', 'protein_g', 'fat_g', 'carbs_g', 'sugar_g', 'potassium_mg', 'sodium_mg']);

export interface RawDb {
  columns: string[];
  categories: Record<string, string>;
  foods: (number | string | null)[][];
}

export interface DbFood {
  fdcId: number;
  name: string;
  category: string;
  /** Foundation Foods are the newest lab analyses; SR Legacy is the 2018 reference set. */
  foundation: boolean;
  /** Per 100 g. A key that is absent was not measured. */
  per100: Record<string, number>;
}

interface Doc {
  food: DbFood;
  tokens: Set<string>;
  head: Set<string>;
  size: number;
  /** Chain name tokens for restaurant entries, e.g. ["mcdonald"]. */
  brand?: string[];
}

export interface NutrientIndex {
  docs: Doc[];
  byId: Map<number, DbFood>;
  postings: Map<string, number[]>;
  idf: Map<string, number>;
  vocabulary: string[];
  /** The micronutrient columns this database carries. */
  microKeys: MicroKey[];
}

export interface Match {
  food: DbFood;
  score: number;
}

const STOP = new Set(['and', 'or', 'of', 'the', 'a', 'an', 'in', 'for', 'to', 'on', 'at', 'from', 'style', 'type']);
const NEGATION = new Set(['without', 'no', 'not', 'unsalted', 'unenriched', 'unsweetened', 'nonfat']);
const COOKED = new Set([
  'cooked', 'roasted', 'baked', 'boiled', 'grilled', 'broiled', 'fried', 'steamed', 'braised', 'stewed',
  'sauteed', 'microwaved', 'toasted', 'scrambled', 'poached', 'heated', 'prepared', 'simmered', 'pan', 'fry',
]);

/** Leading USDA category words: in "Nuts, almonds" the food is the second segment. */
const CATEGORY_PREFIX = new Set([
  'nut', 'fish', 'beverage', 'cereal', 'seed', 'spice', 'soup', 'snack', 'candy', 'restaurant', 'dessert',
  'sweetener', 'alcoholic', 'game', 'mollusk', 'crustacean', 'leavening', 'formulated', 'frozen',
]);

function stem(t: string): string {
  if (t === 'fried') return 'fry'; // "french fried" (USDA) = "fries" (people)
  if (t.length > 4 && t.endsWith('ies')) return t.slice(0, -3) + 'y';
  if (t.length > 4 && t.endsWith('oes')) return t.slice(0, -2); // potatoes, tomatoes
  if (t.length > 4 && /(s|x|z|ch|sh)es$/.test(t)) return t.slice(0, -2);
  if (t.length > 3 && t.endsWith('s') && !t.endsWith('ss') && !t.endsWith('us')) return t.slice(0, -1);
  return t;
}

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((t) => t && !STOP.has(t))
    .map(stem);
}

export function buildIndex(raw: RawDb): NutrientIndex {
  const cols = raw.columns;
  const docs: Doc[] = [];
  const byId = new Map<number, DbFood>();
  for (const row of raw.foods) {
    const per100: Record<string, number> = {};
    cols.forEach((c, i) => {
      const v = row[4 + i];
      if (typeof v === 'number') per100[c] = v;
    });
    const food: DbFood = {
      fdcId: row[0] as number,
      name: row[1] as string,
      category: raw.categories[String(row[2])] ?? '',
      foundation: row[3] === 'F',
      per100,
    };
    byId.set(food.fdcId, food);
    const tokens = tokenize(food.name);
    const segments = food.name.split(',');
    const first = segments[0];
    // Restaurant entries lead with the chain in capitals: "McDONALD'S, BIG MAC".
    const brand = /^[A-Z0-9'&.\- ]{3,}$/.test(first.replace(/^Mc/, 'MC')) ? tokenize(first) : undefined;
    const firstTokens = tokenize(first);
    // The head noun is the food itself, which follows a category word or a chain name.
    const headSegment =
      segments.length > 1 && (brand || firstTokens.every((t) => CATEGORY_PREFIX.has(t))) ? segments[1] : first;
    docs.push({
      food,
      tokens: new Set(tokens),
      head: new Set(tokenize(headSegment)),
      size: new Set(tokens).size,
      brand,
    });
  }

  const postings = new Map<string, number[]>();
  docs.forEach((d, i) => {
    for (const t of d.tokens) {
      const list = postings.get(t);
      if (list) list.push(i);
      else postings.set(t, [i]);
    }
  });
  const idf = new Map<string, number>();
  for (const [t, list] of postings) idf.set(t, Math.log(1 + docs.length / list.length));
  const microKeys = cols.filter((c) => !NON_MICRO.has(c)) as MicroKey[];
  return { docs, byId, postings, idf, vocabulary: [...postings.keys()], microKeys };
}

/**
 * Ranks database foods against a description. Scores run roughly 0-1.2:
 * mostly how much of the query the food covers (weighted so rare words like
 * "salmon" count more than "raw"), plus how little of the food's name is
 * unexplained by the query, plus agreement on the head noun and on cooked vs
 * raw.
 */
export function searchIndex(index: NutrientIndex, query: string, limit = 8): Match[] {
  const q = [...new Set(tokenize(query))];
  if (q.length === 0) return [];

  // Exact token hits, plus prefix hits ("chick" → "chicken") at half weight.
  const weightFor = new Map<string, Map<number, number>>();
  const candidates = new Set<number>();
  for (const t of q) {
    const hits = new Map<number, number>();
    for (const i of index.postings.get(t) ?? []) hits.set(i, 1);
    if (t.length >= 4) {
      for (const v of index.vocabulary) {
        if (v !== t && (v.startsWith(t) || (t.startsWith(v) && v.length >= 4))) {
          for (const i of index.postings.get(v) ?? []) if (!hits.has(i)) hits.set(i, 0.5);
        }
      }
    }
    for (const i of hits.keys()) candidates.add(i);
    weightFor.set(t, hits);
  }

  const qWeight = (t: string) => index.idf.get(t) ?? Math.log(1 + index.docs.length);
  const totalWeight = q.reduce((s, t) => s + qWeight(t), 0);
  const qCooked = q.some((t) => COOKED.has(t));
  const qRaw = q.includes('raw');
  const qNegated = q.some((t) => NEGATION.has(t));

  const scored: Match[] = [];
  for (const i of candidates) {
    const doc = index.docs[i];
    let covered = 0;
    let docHit = 0;
    for (const t of q) {
      const w = weightFor.get(t)!.get(i);
      if (w) {
        covered += qWeight(t) * w;
        docHit += 1;
      }
    }
    const recall = covered / totalWeight;
    if (recall < 0.34) continue;
    const precision = Math.min(1, docHit / doc.size);
    let score = 0.7 * recall + 0.3 * precision;

    // The head noun ("Chicken" in "Chicken, broilers…, thigh") must agree.
    const headHit = [...doc.head].some((h) => q.includes(h));
    score += headHit ? 0.08 : -0.12;

    const docCooked = [...doc.tokens].some((t) => COOKED.has(t));
    const docRaw = doc.tokens.has('raw');
    if (qCooked && docRaw && !docCooked) score -= 0.15;
    if (qRaw && docCooked && !docRaw) score -= 0.15;
    if (!qNegated && [...doc.tokens].some((t) => NEGATION.has(t))) score -= 0.08;
    if (q.includes('with') && doc.tokens.has('without') && !q.includes('without')) score -= 0.1;
    // "DENNY'S, french fries" should not win a plain "french fries".
    if (doc.brand && !doc.brand.some((b) => q.includes(b))) score -= 0.12;
    if (doc.food.foundation) score += 0.02;

    scored.push({ food: doc.food, score });
  }
  scored.sort((a, b) => b.score - a.score || a.food.name.length - b.food.name.length);
  return scored.slice(0, limit);
}

/** Above this, a match is attached automatically; below, the user is asked to pick. */
export const AUTO_MATCH_SCORE = 0.72;

/** The measured micronutrients in `grams` of a database food. */
export function microsForFood(food: DbFood, grams: number): Partial<Record<MicroKey, number>> {
  const out: Partial<Record<MicroKey, number>> = {};
  const f = grams / 100;
  for (const [key, per100] of Object.entries(food.per100)) {
    if (NON_MICRO.has(key)) continue;
    out[key as MicroKey] = round3(per100 * f);
  }
  return out;
}

function round3(x: number): number {
  if (x === 0) return 0;
  const digits = Math.max(0, 3 - Math.floor(Math.log10(Math.abs(x))) - 1);
  return Math.round(x * 10 ** digits) / 10 ** digits;
}

/* ------------------------------------------------------------- loading */

let loading: Promise<NutrientIndex> | null = null;

export function loadNutrientDb(): Promise<NutrientIndex> {
  if (!loading) {
    loading = import('../data/usda-foods.json').then((mod) =>
      buildIndex(((mod as { default?: unknown }).default ?? mod) as RawDb),
    );
    // A failed load (e.g. offline before the file was cached) can be retried.
    loading.catch(() => {
      loading = null;
    });
  }
  return loading;
}
