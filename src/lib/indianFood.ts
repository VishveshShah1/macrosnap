import {
  INDIAN_ADDONS, INDIAN_DISHES, INDIAN_FATS,
  type IndianAddon, type IndianDish, type NutrientColumn, type OilLevel,
} from '../data/indianDishes';
import { MICRO_KEYS } from './micros';
import type { FoodItem } from './types';

export type Recipe = IndianDish | IndianAddon;
export function oilRequest(text: string): OilLevel | undefined {
  const request = text.trim().toLowerCase().match(/^(?:make (?:it|that) |use )?(light|normal|heavy)(?: oil| ghee| butter)?[.!]?$/);
  return request && isOilLevel(request[1]) ? request[1] : undefined;
}
export const recipes: Recipe[] = [...INDIAN_DISHES, ...INDIAN_ADDONS];
export const recipeById = new Map(recipes.map(d => [d.id, d]));
const platesById = new Map(INDIAN_DISHES.flatMap(d => d.plate ? [[d.id, d.plate] as const] : []));
export const oilLevels: OilLevel[] = ['light', 'normal', 'heavy'];
export function isOilLevel(value: unknown): value is OilLevel {
  return value === 'light' || value === 'normal' || value === 'heavy';
}
let household: OilLevel = 'normal';
export function defaultOil() { return household; }
export function setDefaultOil(level: OilLevel) { household = level; }

export function foodKey(text: string): string {
  return text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
}
const names = new Map<string, Recipe>();
for (const d of recipes) for (const a of [d.name, ...d.aliases]) names.set(foodKey(a), d);
export function recipeNamed(text: string): Recipe | undefined {
  const key = foodKey(text);
  return names.get(key) ?? (key.endsWith('s') ? names.get(key.slice(0, -1)) : undefined);
}

const tenth = (n: number) => Math.round(10 * n) / 10;

// A serving keeps the same amount of base when oil changes. A weighed portion keeps
// its total mass. Use the generated columns, since raw USDA shares lose cooking losses,
// drained whey, missing-column handling and recipe-specific ingredient corrections.
export function recipeFood(d: Recipe, amount: number, level = household, weighed = false): FoodItem {
  const dish = 'tier' in d ? d : null;
  const fat = dish?.fat;
  const oil = fat && INDIAN_FATS[fat.type].per100;
  const ratio = fat ? fat.perBase100[level] / 100 : 0;
  const baseGrams = amount / (1 + (weighed ? ratio : (fat?.perBase100.normal ?? 0) / 100));
  const grams = weighed || level === 'normal' ? amount : baseGrams * (1 + ratio);
  function value(key: NutrientColumn) {
    if (d.per100[key] === undefined) return undefined;
    if (!oil || level === 'normal') return d.per100[key]! * grams / 100;
    return ((dish!.base[key] ?? 0) + (oil[key] ?? 0) * ratio) * baseGrams / 100;
  }
  const micros: FoodItem['micros'] = {};
  for (const k of MICRO_KEYS) {
    const v = value(k);
    if (v !== undefined) micros[k] = Math.round(v * 1000) / 1000;
  }
  const sugar = value('sugar_g'), sodium = value('sodium_mg'), potassium = value('potassium_mg');
  return {
    name: d.name, estimated_grams: tenth(grams), calories: Math.round(value('kcal')!),
    protein_g: tenth(value('protein_g')!), carbs_g: tenth(value('carbs_g')!), fat_g: tenth(value('fat_g')!),
    ...(sugar !== undefined && { sugar_g: tenth(sugar) }),
    ...(sodium !== undefined && { sodium_mg: Math.round(sodium) }),
    ...(potassium !== undefined && { potassium_mg: Math.round(potassium) }),
    processing: dish?.processing ?? 'processed', refined_carbs: dish?.refinedCarbs ?? (d.id === 'gol'),
    indian: { id: d.id, ...(fat && { level }), amount, weighed },
    micros, macrosFromUsda: true,
    microSource: { kind: 'usda', composite: !!dish, name: d.name,
      fdcId: 'fdcId' in d ? d.fdcId : d.usdaParts[0][0] },
  };
}

/**
 * A plate of several dishes (pav bhaji, dal bhaat, a thali) as the dishes on it, so the food card lists the pav and the
 * butter as well and any of them can be changed or taken off. `skip` holds dishes listed on their own beside the plate:
 * they are left out here. A weighed portion is then the weight of what is left, unless the plate's main dish is among the
 * left out: the grams were for the whole plate then, never for its butter alone. Any other food comes back as it is.
 */
export function plateItems(food: FoodItem, level?: OilLevel, skip?: ReadonlySet<string>): FoodItem[] {
  const meta = food?.indian;
  const plate = meta && platesById.get(meta.id);
  if (!plate) return [food];
  const weigh = (parts: typeof plate) => parts.reduce((s, [, g]) => s + g, 0);
  const left = plate.filter(([id]) => !skip?.has(id));
  const main = plate.reduce((a, b) => (b[1] > a[1] ? b : a));
  const share = meta.amount / weigh(meta.weighed && left.includes(main) ? left : plate);
  return left.map(([id, g]) => recipeFood(recipeById.get(id)!, g * share, level, meta.weighed));
}

/** One food of a described or scanned meal. `more`: said as an extra, so it comes on top of a plate's own. */
interface MealPart { food: FoodItem; level?: OilLevel; more?: boolean }
/** Every plate opened up; a dish named beside its plate ("pav bhaji with 3 pav") replaces the plate's own. */
function openPlates(parts: MealPart[]): FoodItem[] {
  const named = new Set<string>();
  for (const { food, more } of parts) {
    const id = food?.indian?.id ?? (typeof food?.name === 'string' ? recipeNamed(food.name)?.id : undefined);
    if (id && !more && !platesById.has(id)) named.add(id);
  }
  return parts.flatMap(({ food, level }) => plateItems(food, level, named));
}

export function changeOil(item: FoodItem, level: OilLevel): FoodItem {
  const meta = item.indian;
  const d = meta && recipeById.get(meta.id);
  if (!meta?.level || !d || !(meta.amount > 0)) return item;
  return { ...recipeFood(d, meta.amount, level, meta.weighed), name: item.name };
}

const numbers: Record<string, number> = { half: .5, a: 1, an: 1, one: 1, two: 2, three: 3, four: 4,
  five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
const units: Record<string, string> = { vati: 'katori', bowl: 'bowl', tsp: 'chamchi', teaspoon: 'chamchi',
  tablespoon: 'chamcho', tbsp: 'chamcho', gram: 'g', grams: 'g', pcs: 'piece', pieces: 'piece', glasses: 'glass' };
function portion(d: Recipe, text: string, level: OilLevel): FoodItem | undefined {
  const parts = text.trim().toLowerCase().match(/^(?:(\d+(?:\.\d+)?|[a-z]+)\s*)?(?:×\s*)?([a-z]*)$/);
  if (!parts) return;
  const first = parts[1] ?? '';
  const n = Object.prototype.hasOwnProperty.call(numbers, first) ? numbers[first] : Number(first);
  const count = n > 0 ? n : 1;
  const word = Number.isNaN(n) && first ? first : parts[2];
  if ((first && n === 0) || (Number.isNaN(n) && parts[2])) return;
  const singular = word.replace(/s$/, '');
  const unit = units[word] ?? units[singular] ?? singular;
  if (unit === 'g') return n > 0 && Number.isFinite(n) ? recipeFood(d, count, level, true) : undefined;
  if (count > 50) return;
  const serving = d.servings.find(s => s.unit === unit)
    ?? (unit === 'bowl' ? d.servings.find(s => s.unit === 'katori' || (s.unit === 'plate' && platesById.has(d.id))) : undefined)
    ?? (!unit || unit === 'serving' || (unit === 'piece' && !/^(katori|glass|cup|bowl|plate|chamchi)$/.test(d.servings[0].unit)) ? d.servings[0] : undefined);
  if (serving) return recipeFood(d, count * serving.grams, level);
}

// What a bread or rice usually comes as beside a curry, when no number is said ("butter chicken naan", "dal makhani rice").
const besideCurry: Record<string, number> = { bhaat: 1, 'jeera-rice': 1, naan: 1, rotli: 2, 'tandoori-roti': 2, puri: 4, luchi: 4,
  pav: 2, kulcha: 2, bhatura: 2, 'malabar-parotta': 2, 'bajra-no-rotlo': 2, 'jowar-no-rotlo': 2, 'makai-no-rotlo': 2, appam: 2 };
const CURRY_GROUPS = /shaak|kathol|dal|kadhi|sabzi|pulses|chole|tandoor|chicken|curries|maharashtrian|bengali|sambar/i;
const plainRice = /\b(?:(?:plain|white|steamed|boiled|cooked|basmati) )*rice$/i;

function readPart(raw: string): MealPart[] | undefined {
  const explicit = raw.match(/(?:^|\s)(light|normal|heavy) (?:oil|ghee|butter)$/i);
  const level = explicit ? explicit[1].toLowerCase() as OilLevel : household;
  let clean = raw.slice(0, explicit?.index ?? raw.length).trim();
  const more = /^(?:\S+ )?extra /i.test(clean);
  if (more) clean = clean.replace(/extra /i, '');
  const one = (food: FoodItem | undefined) => food && [{ food, level, more }];
  const whole = recipeNamed(clean);
  if (whole) return one(recipeFood(whole, whole.servings[0].grams, level));
  const m = clean.match(/^(\d+(?:\.\d+)?|an?|half|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)(?:\s+|\s*×\s*|(?=g\s))(.+)$/i);
  if (!m) return without(clean, level) ?? sideBySide(clean, level);
  const rest = m[2].replace(/^of\s+/i, '');
  const exact = recipeNamed(rest);
  if (exact) return countedBread(exact, m[1], rest, level) ?? one(portion(exact, m[1], level));
  const byUnit = rest.match(/^(\w+)\s+(?:of\s+)?(.+)$/i);
  const d = byUnit && recipeNamed(byUnit[2]);
  if (d) return one(portion(d, m[1] + ' ' + byUnit![1], level));
}

// "3 roti sabzi" and "2 dal roti" count the roti, not three plates; "2 plates of roti sabzi" and "1 idli sambar" are plates. Pav
// isn't here: "2 pav bhaji" is how two plates are ordered, and "pav bhaji with 3 pav" says the other.
const COUNTED = new Set(['rotli', 'puri', 'luchi', 'appam', 'idli', 'medu-vada', 'plain-dosa', 'samosa', 'litti', 'baati', 'bafla', 'khasta-kachori', 'bedmi-poori', 'malabar-parotta', 'neer-dosa', 'aloo-paratha']);
function countedBread(plate: Recipe, count: string, name: string, level: OilLevel): MealPart[] | undefined {
  if (plate.servings[0].unit !== 'plate') return; // "3 butter naan" are three of them
  const words = name.split(/\s+/);
  const ends = [1, 2].flatMap(k => [words.slice(0, k), words.slice(-k)]).map(w => w.join(' ')); // "neer dosa" is two words
  const bread = ends.map(w => /^va+da[is]?$/i.test(w) ? recipeById.get('medu-vada') : recipeNamed(w))
    .find(d => d && COUNTED.has(d.id));
  const n = numbers[count.toLowerCase()] ?? Number(count);
  if (!bread || !(n >= 2) || !platesById.get(plate.id)!.some(([id]) => id === bread.id)) return;
  const counted = portion(bread, count, level);
  return counted && [counted, ...plateItems(recipeFood(plate, plate.servings[0].grams, level), level, new Set([bread.id]))].map(food => ({ food, level }));
}

// "pav bhaji without butter": the plate less that part. Only a dish that is on the plate can be left off it.
function without(text: string, level: OilLevel): MealPart[] | undefined {
  const m = text.match(/^(.+?)\s+(?:without|with no|no)\s+(?:the\s+|any\s+)?(.+)$/i);
  const plate = m && recipeNamed(m[1]);
  const off = m && recipeNamed(m[2]);
  if (!plate || !off || !platesById.get(plate.id)?.some(([id]) => id === off.id)) return;
  return plateItems(recipeFood(plate, plate.servings[0].grams, level), level, new Set([off.id])).map(food => ({ food, level }));
}

// Two dishes said in one breath, a curry and its plain bread or rice: "dal makhani rice", "butter chicken naan".
function sideBySide(text: string, level: OilLevel): MealPart[] | undefined {
  const words = text.split(/\s+/);
  for (let i = words.length - 1; i > 0; i--) {
    const side = words.slice(i).join(' ');
    const curry = recipeNamed(words.slice(0, i).join(' '));
    const plain = recipeNamed(side) ?? (side.replace(plainRice, '') === '' ? recipeById.get('bhaat') : undefined);
    if (!curry || !('group' in curry) || !CURRY_GROUPS.test(curry.group) || !plain || !(plain.id in besideCurry)) continue;
    return [curry, plain].map((d, k) => ({ food: recipeFood(d, d.servings[0].grams * (k ? besideCurry[d.id] : 1), level), level }));
  }
}

// How a recogniser writes Gujarati food words: "log to rotly and one katoti of bindanushak" was two rotli and one
// katori of bhinda nu shaak (2026-12-26). Tried only when the words as heard name no meal, and the result must still
// be a whole meal of known dishes, shown on the food card before anything is logged.
function asSaid(meal: string): string {
  return meal
    .replace(/\b(\p{L}{3,}?)\s?n(?:u|oo|ew)\s?sh(?:aa?|ar|oc)k\b/giu, '$1 nu shaak')
    .replace(/\bbh?ind[aiy](?= nu shaak\b)/gi, 'bhinda')
    .replace(/\brotl(?:e?y|ie|ee)(s?)\b/gi, 'rotli$1')
    .replace(/\b(?:kato[td]i|kathori|cut tori|katory)\b/gi, 'katori')
    .replace(/(^|,|\band\b|&|\+)(\s*)too?\s+(?=\p{L})/giu, '$1$2two ');
}

// Only accept the entire description. If even one food is unknown, keep the
// complete original for the existing estimator instead of dropping that food.
export function parseIndianMeal(text: string): FoodItem[] | null {
  return readIndianMeal(text)?.items ?? null;
}

/** The meal's foods, plates opened up, and a title that keeps the plate's own name ("Pav bhaji", not its parts). */
export function readIndianMeal(text: string): { title: string; items: FoodItem[] } | null {
  const parts = readMeal(text, (m) => m) ?? readMeal(text, asSaid);
  return parts && { title: parts.map(p => p.food.name).join(' + '), items: openPlates(parts) };
}

function readMeal(text: string, reading: (meal: string) => string): MealPart[] | null {
  const meal = reading(text.trim().replace(/[.!]+$/, '').replace(/^(?:i (?:ate|had)|log|add)\s+/i, '')
    .replace(/\s+for (?:breakfast|lunch|dinner|a snack)$/i, '')
    .replace(/\bwith ((?:light|normal|heavy) (?:oil|ghee|butter))\b/gi, '$1'));
  if (!meal || /[?]|(?:^|\s)[+-]\d/.test(meal)) return null;
  const output: MealPart[] = [];
  let rice = 0;
  for (const part of meal.split(/\s*(?:,\s*(?:and\s+)?|\+|&|\band\b)\s*/i)) {
    const found = readPart(part);
    if (found) { output.push(...found); continue; }
    // "rajma and rice": plain rice beside a dish of this library is bhaat. On its own it stays with the estimator.
    const bowl = plainRice.test(part) && readPart(part.replace(plainRice, 'steamed rice'));
    if (bowl) { output.push(...bowl); rice += bowl.length; continue; }
    const pair = /\swith\s/i.test(part) ? part.replace(/\swith\s/i, ' and ') : '';
    const items = pair && readMeal(pair, reading);
    if (items) { output.push(...items); continue; }
    // "dal and rice", "puri and bhaji": the parts are too vague alone, but together they name a plate.
    const together = meal.replace(/\s*(?:&|\band\b)\s*/gi, ' ');
    const plate = recipeNamed(together.replace(/^(?:\d+|[a-z]+) (?:(?:plate|bowl)s? (?:of )?)?(?=\S+ \S)/i, '')) ?? recipeNamed(together);
    return (plate && platesById.has(plate.id) && readPart(together)) || null;
  }
  return output.length > rice ? output : null;
}

/** A scanned or AI-described meal: each item matched below, then plates opened up without counting a listed part twice. */
export function matchIndianMeal(items: FoodItem[], previous: FoodItem[] = []): FoodItem[] {
  return openPlates(items.map(item => ({ food: matchIndianEstimate(item, previous), level: levelOf(item) })));
}
function levelOf(item: FoodItem & { oil_level?: unknown }) { return isOilLevel(item?.oil_level) ? item.oil_level : undefined; }

// AI suggestions supply only a dish name, quantity and visible oil. Do not
// reinterpret a generic non-Indian name without an explicit recipe hint.
export function matchIndianEstimate(item: FoodItem & { indian_portion?: string; oil_level?: string }, previous: FoodItem[] = []): FoodItem {
  if (!item || typeof item.name !== 'string') return item;
  const { indian_portion, oil_level, ...plain } = item;
  const d = recipeNamed(item.name.replace(/^\d+(?:\.\d+)?\s*×\s*/, ''));
  if (!d || typeof indian_portion !== 'string' || !indian_portion.trim()) return plain;
  const prior = previous.find(p => p.indian?.id === d.id);
  const level = isOilLevel(oil_level) ? oil_level : prior?.indian?.level ?? household;
  if (indian_portion !== 'grams') {
    const served = portion(d, indian_portion, level);
    if (served) return served;
  }
  if (prior && Math.round(prior.estimated_grams) === item.estimated_grams) return changeOil(prior, level);
  return Number.isFinite(item.estimated_grams) && item.estimated_grams > 0
    ? recipeFood(d, item.estimated_grams, level, true) : plain;
}
