import { changeOil, oilRequest, readIndianMeal } from './indianFood';
import { getPersonal, personalContext } from './personal';
import { abortError, structured, type AiPart } from './ai';
import { guardAnalysis, type Warning } from './guards';
import { matchDescribedItems } from './microMatch';
import type { MicroKey } from './micros';
import { ITEM_RULES, NUTRITION_SCHEMA, normaliseResult, SYSTEM_PROMPT } from './visionPrompt';
import type { AnalysisResult, FoodItem } from './types';

/**
 * Everything the AI does beyond the photo scan. Each feature has its own
 * prompt and strict schema; results that become log entries still go through
 * the guard and the review card, and are matched to the USDA database.
 */

/* ------------------------------------------------------ describe a meal */

const DESCRIBE_PROMPT = `You are a nutrition estimation engine for a food logging app. The person describes in words what they ate (often dictated by voice, so expect run-on sentences and homophones). Return structured nutrition data.

How to read the description:
- Every distinct food is its own item. "Two eggs on toast with butter and a coffee with milk" is four items: eggs, toast, butter, coffee with milk.
- Convert stated amounts to grams with standard USDA portion weights: 1 large egg 50 g; 1 slice sandwich bread 28 g; 1 cup cooked white rice 158 g; 1 cup cooked pasta 140 g; 1 tbsp butter 14 g; 1 tbsp oil 13.6 g; 1 tbsp peanut butter 16 g; 1 cup milk 244 g; 1 medium banana 118 g; 1 medium apple 182 g; 1 oz 28.35 g; 1 lb 454 g.
- Respect brands and restaurants when named ("a McChicken", "Tim Hortons medium double double").
- When no amount is given, assume one typical serving and say which assumption you made in notes.
- Never add foods the person did not mention.

Calibration:
- Report calories that agree with your own macros (protein and carbohydrate 4 kcal/g, fat 9 kcal/g).
- confidence is your probability that the total calories are within 25% of truth: high when amounts are stated precisely, low when they are vague.

`;

export interface DescribedMeal {
  result: AnalysisResult;
  warnings: Warning[];
}

/**
 * `opts.signal` (the voice assistant's turn) cancels the request: the call then rejects with an error named
 * 'AbortError', also when it was cancelled while the answer was being matched. The Describe panel passes none.
 */
export async function describeMeal(text: string, opts: { signal?: AbortSignal } = {}): Promise<DescribedMeal> {
  if (opts.signal?.aborted) throw abortError();
  const local = readIndianMeal(text);
  if (local) return guardAnalysis({
    dish_name: local.title, confidence: null, items: local.items,
    notes: 'Based on home recipes. Check serving sizes and cooking fat before saving.',
  });
  const raw = await structured({
    system: DESCRIBE_PROMPT + ITEM_RULES,
    parts: [{ type: 'text', text: `What I ate: ${text.trim()}` }],
    schema: NUTRITION_SCHEMA as unknown as Record<string, unknown>,
    toolName: 'log_meal',
    toolDescription: 'Record the nutrition breakdown of every food the person described.',
    signal: opts.signal,
  });
  const { result, warnings } = guardAnalysis(normaliseResult(raw));
  const items = await matchDescribedItems(result.items);
  if (opts.signal?.aborted) throw abortError();
  return { result: { ...result, items }, warnings };
}

/* ------------------------------------------------------- fix a result */

const FIX_INSTRUCTIONS = `The person checked your estimate and corrected it. Apply the correction exactly:
- Change the items, amounts or preparation they mention; remove items they say aren't there; add items they say you missed.
- Where they give an amount (grams, pieces, cups, ml), use it, converting volumes with the density rules.
- Keep every item they didn't mention as it was, unless the correction logically changes it (e.g. "it was fried" adds the oil).
- Return the whole corrected meal, not just the changed items, and say briefly in notes what you changed.`;

/**
 * "Fix this": the person tells the AI what it got wrong ("it was 2 eggs, not
 * 3") and the meal is estimated again with that correction, using the photo
 * when there is one. The result goes back through the guard and onto the
 * review card like any scan; nothing is logged without the person saving it.
 * `signal` (the voice assistant's turn) cancels it like describeMeal's; the review card passes none.
 */
export async function fixAnalysis(input: {
  title: string;
  items: FoodItem[];
  correction: string;
  photoBase64?: string;
  signal?: AbortSignal;
}): Promise<{ result: AnalysisResult; warnings: Warning[] }> {
  if (input.signal?.aborted) throw abortError();
  const oilOnly = oilRequest(input.correction);
  if (oilOnly && input.items.filter(i => i.indian?.level).length === 1) {
    return guardAnalysis({ dish_name: input.title, confidence: null,
      items: input.items.map(i => changeOil(i, oilOnly)),
      notes: 'Updated the cooking fat for the dish.' });
  }
  const previous = {
    dish_name: input.title,
    items: input.items.map((i) => ({
      name: i.name,
      oil_level: i.indian?.level,
      estimated_grams: Math.round(i.estimated_grams),
      calories: Math.round(i.calories),
      protein_g: Math.round(i.protein_g * 10) / 10,
      carbs_g: Math.round(i.carbs_g * 10) / 10,
      fat_g: Math.round(i.fat_g * 10) / 10,
    })),
  };
  const described = !input.photoBase64;
  const parts: AiPart[] = [];
  if (input.photoBase64) parts.push({ type: 'image', base64: input.photoBase64, mediaType: 'image/jpeg' });
  parts.push({
    type: 'text',
    text: `Your previous estimate${described ? '' : ' for this photo'}:
${JSON.stringify(previous)}

The person's correction: "${input.correction.trim()}"

${FIX_INSTRUCTIONS}`,
  });
  const raw = await structured({
    system: (described ? DESCRIBE_PROMPT + ITEM_RULES : SYSTEM_PROMPT),
    parts,
    schema: NUTRITION_SCHEMA as unknown as Record<string, unknown>,
    toolName: 'log_meal',
    toolDescription: 'Record the corrected nutrition breakdown of the whole meal.',
    signal: input.signal,
  });
  const { result, warnings } = guardAnalysis(normaliseResult(raw, input.items));
  // Meals described in words take their numbers from USDA, so corrections do too.
  if (described && input.items.some((i) => i.macrosFromUsda)) {
    const items = await matchDescribedItems(result.items);
    if (input.signal?.aborted) throw abortError();
    return { result: { ...result, items }, warnings };
  }
  if (input.signal?.aborted) throw abortError();
  return { result, warnings };
}

/* --------------------------------------------------- nutrition label */

/** Nutrients read off a Nutrition Facts panel. -1 means "not printed". */
const LABEL_FIELDS: { key: string; unit: string; micro?: MicroKey }[] = [
  { key: 'calories', unit: 'kcal' },
  { key: 'fat_g', unit: 'g' },
  { key: 'saturated_fat_g', unit: 'g', micro: 'saturated_fat_g' },
  { key: 'cholesterol_mg', unit: 'mg', micro: 'cholesterol_mg' },
  { key: 'sodium_mg', unit: 'mg' },
  { key: 'carbs_g', unit: 'g' },
  { key: 'fiber_g', unit: 'g', micro: 'fiber_g' },
  { key: 'sugar_g', unit: 'g' },
  { key: 'protein_g', unit: 'g' },
  { key: 'potassium_mg', unit: 'mg' },
  { key: 'calcium_mg', unit: 'mg', micro: 'calcium_mg' },
  { key: 'iron_mg', unit: 'mg', micro: 'iron_mg' },
  { key: 'vitamin_d_ug', unit: 'µg', micro: 'vitamin_d_ug' },
  { key: 'vitamin_a_ug', unit: 'µg', micro: 'vitamin_a_ug' },
  { key: 'vitamin_c_mg', unit: 'mg', micro: 'vitamin_c_mg' },
  { key: 'magnesium_mg', unit: 'mg', micro: 'magnesium_mg' },
  { key: 'zinc_mg', unit: 'mg', micro: 'zinc_mg' },
  { key: 'vitamin_b12_ug', unit: 'µg', micro: 'vitamin_b12_ug' },
];

const LABEL_PROMPT = `You read Nutrition Facts / Nutrition Facts table panels from photographs of packaging and transcribe them exactly. You are an OCR-and-arithmetic tool, not an estimator.

Rules:
- Report values for ONE serving exactly as printed. Never estimate, round differently, or fill in a value that is not printed: use -1 for anything not on the label.
- serving_grams is the serving weight in grams if printed (e.g. "Per 2 cookies (30 g)" → 30). If only a volume is printed (e.g. 250 mL), give the volume number as grams only for water-like drinks; otherwise -1.
- Where the label gives only a % Daily Value for a nutrient, convert it with these Daily Values — US (FDA 2020): calcium 1300 mg, iron 18 mg, potassium 4700 mg, vitamin D 20 µg, vitamin A 900 µg, vitamin C 90 mg, magnesium 420 mg, zinc 11 mg, vitamin B12 2.4 µg; Canada (Health Canada): calcium 1300 mg, iron 18 mg, potassium 3400 mg, vitamin D 20 µg. Use the country the label is clearly from.
- Sodium in mg. Energy in kcal (if only kJ is printed, divide by 4.184).
- If the photo is not a nutrition label or is unreadable, set readable to false and explain in notes.`;

function labelSchema(): Record<string, unknown> {
  const per: Record<string, unknown> = {};
  for (const f of LABEL_FIELDS) per[f.key] = { type: 'number', description: `Per serving, in ${f.unit}. -1 if not printed.` };
  return {
    type: 'object',
    properties: {
      readable: { type: 'boolean', description: 'False if this is not a legible nutrition label.' },
      product_name: { type: 'string', description: 'Product name if visible on the photo, else a short description.' },
      serving_description: { type: 'string', description: 'The serving as printed, e.g. "2 cookies (30 g)".' },
      serving_grams: { type: 'number', description: 'Serving weight in grams, -1 if not printed.' },
      per_serving: { type: 'object', properties: per, required: LABEL_FIELDS.map((f) => f.key), additionalProperties: false },
      notes: { type: 'string', description: 'Anything unclear or converted.' },
    },
    required: ['readable', 'product_name', 'serving_description', 'serving_grams', 'per_serving', 'notes'],
    additionalProperties: false,
  };
}

export interface LabelFood {
  item: FoodItem;
  servingDescription: string;
  notes: string;
}

export async function readNutritionLabel(base64: string): Promise<LabelFood> {
  const raw = (await structured({
    system: LABEL_PROMPT,
    parts: [
      { type: 'image', base64, mediaType: 'image/jpeg' },
      { type: 'text', text: 'Transcribe this nutrition label.' },
    ],
    schema: labelSchema(),
    toolName: 'read_label',
    toolDescription: 'Transcribe the Nutrition Facts panel for one serving.',
  })) as {
    readable: boolean;
    product_name: string;
    serving_description: string;
    serving_grams: number;
    per_serving: Record<string, number>;
    notes: string;
  };
  if (!raw.readable) throw new Error(raw.notes || 'That does not look like a readable nutrition label.');

  const v = (k: string) => {
    const n = raw.per_serving?.[k];
    return typeof n === 'number' && n >= 0 ? n : undefined;
  };
  const micros: Partial<Record<MicroKey, number>> = {};
  for (const f of LABEL_FIELDS) {
    const n = v(f.key);
    if (f.micro && n !== undefined) micros[f.micro] = n;
  }
  const grams = raw.serving_grams > 0 ? raw.serving_grams : 100;
  const item: FoodItem = {
    name: raw.product_name?.trim() || 'Labelled food',
    estimated_grams: grams,
    calories: Math.round(v('calories') ?? 0),
    protein_g: v('protein_g') ?? 0,
    carbs_g: v('carbs_g') ?? 0,
    fat_g: v('fat_g') ?? 0,
    sugar_g: v('sugar_g'),
    sodium_mg: v('sodium_mg'),
    potassium_mg: v('potassium_mg'),
    processing: 'processed',
    refined_carbs: false,
    micros,
    microSource: { kind: 'label' },
  };
  return { item, servingDescription: raw.serving_description, notes: raw.notes };
}

/* ------------------------------------------------------ recipe import */

const RECIPE_PROMPT = `You turn a recipe (pasted from a website, a message or a cookbook photo) into a structured ingredient list for a nutrition app.

Rules:
- One entry per ingredient, with its total amount for the WHOLE recipe converted to grams using standard USDA portion weights (1 cup all-purpose flour 125 g; 1 cup granulated sugar 200 g; 1 cup milk 244 g; 1 tbsp butter 14 g; 1 tbsp olive oil 13.6 g; 1 large egg 50 g; 1 medium onion 110 g; 1 clove garlic 3 g; 1 tsp salt 6 g).
- Skip water and anything "to taste" with no amount, unless it is an oil or fat (estimate a typical amount and say so in notes).
- usda_query is the closest USDA FoodData Central (SR Legacy) description of the ingredient as used, e.g. "Wheat flour, white, all-purpose, enriched, bleached" or "Chicken, broilers or fryers, breast, meat only, raw". Use raw forms for ingredients that are cooked within the recipe.
- servings is the yield the recipe states; if none, estimate and say so in notes.
- Calories and macros per ingredient are your best estimate for that amount; the app replaces them with database values when it finds a confident match.`;

const RECIPE_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    name: { type: 'string' },
    servings: { type: 'number' },
    ingredients: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          grams: { type: 'number' },
          usda_query: { type: 'string' },
          calories: { type: 'number' },
          protein_g: { type: 'number' },
          carbs_g: { type: 'number' },
          fat_g: { type: 'number' },
        },
        required: ['name', 'grams', 'usda_query', 'calories', 'protein_g', 'carbs_g', 'fat_g'],
        additionalProperties: false,
      },
    },
    notes: { type: 'string' },
  },
  required: ['name', 'servings', 'ingredients', 'notes'],
  additionalProperties: false,
};

export interface ImportedRecipe {
  name: string;
  servings: number;
  items: FoodItem[];
  notes: string;
}

export async function importRecipe(input: { text?: string; photoBase64?: string }): Promise<ImportedRecipe> {
  const parts: AiPart[] = [];
  if (input.photoBase64) parts.push({ type: 'image', base64: input.photoBase64, mediaType: 'image/jpeg' });
  parts.push({ type: 'text', text: input.text?.trim() ? `Recipe:\n${input.text.trim()}` : 'Read the recipe in this photo.' });
  const raw = (await structured({
    system: RECIPE_PROMPT,
    parts,
    schema: RECIPE_SCHEMA,
    toolName: 'import_recipe',
    toolDescription: 'Record the recipe name, yield and every ingredient with its amount in grams.',
    maxTokens: 6000,
  })) as { name: string; servings: number; ingredients: Record<string, unknown>[]; notes: string };

  const items: FoodItem[] = (raw.ingredients ?? []).map((ing) => ({
    name: String(ing.name ?? 'Ingredient'),
    estimated_grams: Math.max(0, Number(ing.grams) || 0),
    calories: Math.max(0, Number(ing.calories) || 0),
    protein_g: Math.max(0, Number(ing.protein_g) || 0),
    carbs_g: Math.max(0, Number(ing.carbs_g) || 0),
    fat_g: Math.max(0, Number(ing.fat_g) || 0),
    processing: 'whole',
    refined_carbs: false,
    usda_query: typeof ing.usda_query === 'string' ? ing.usda_query : undefined,
  }));
  return {
    name: raw.name?.trim() || 'Imported recipe',
    servings: raw.servings > 0 ? raw.servings : 1,
    items: await matchDescribedItems(items),
    notes: raw.notes ?? '',
  };
}

/* --------------------------------------------------------- menu scan */

const MENU_PROMPT = `You help someone order at a restaurant within their nutrition targets. You receive a photo of a menu and what they have left for the day.

Rules:
- Pick up to 8 dishes actually on the menu that best fit what is left, best first. Use the menu's own names.
- Estimate calories and macros for each dish as normally served; where the menu prints calories, use them.
- fit is "great" when it fits the remaining calories and helps the protein target, "ok" when it fits with a small change, "poor" when it does not fit.
- tweak is one practical change (sauce on the side, swap fries for salad, half portion); empty string if none needed.
- usda_query is the closest USDA FoodData Central description of the dish, for looking up its vitamins and minerals.
- advice is one or two short sentences of overall guidance for this menu. No medical claims.`;

const MENU_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    restaurant: { type: 'string' },
    dishes: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          calories: { type: 'number' },
          protein_g: { type: 'number' },
          carbs_g: { type: 'number' },
          fat_g: { type: 'number' },
          fit: { type: 'string', enum: ['great', 'ok', 'poor'] },
          reason: { type: 'string' },
          tweak: { type: 'string' },
          usda_query: { type: 'string' },
        },
        required: ['name', 'calories', 'protein_g', 'carbs_g', 'fat_g', 'fit', 'reason', 'tweak', 'usda_query'],
        additionalProperties: false,
      },
    },
    advice: { type: 'string' },
  },
  required: ['restaurant', 'dishes', 'advice'],
  additionalProperties: false,
};

export interface MenuDish {
  name: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fit: 'great' | 'ok' | 'poor';
  reason: string;
  tweak: string;
  usda_query: string;
}

export async function scanMenu(base64: string, remaining: string): Promise<{ restaurant: string; dishes: MenuDish[]; advice: string }> {
  const raw = (await structured({
    system: MENU_PROMPT,
    parts: [
      { type: 'image', base64, mediaType: 'image/jpeg' },
      { type: 'text', text: `What I have left today: ${remaining}` },
    ],
    schema: MENU_SCHEMA,
    toolName: 'recommend_dishes',
    toolDescription: 'Recommend the dishes on this menu that best fit the remaining targets.',
    maxTokens: 5000,
  })) as { restaurant: string; dishes: MenuDish[]; advice: string };
  return { restaurant: raw.restaurant ?? '', dishes: raw.dishes ?? [], advice: raw.advice ?? '' };
}

/* ----------------------------------------------------- meal suggestions */

const SUGGEST_PROMPT = `You suggest what someone could eat for the rest of the day to land on their nutrition targets, using foods they already have in their app wherever possible so the suggestion can be logged in one tap.

Rules:
- Give 3 to 5 suggestions, best first. Each is one meal or snack for the next part of the day.
- Build suggestions from the OPTIONS list. Each component refers to an option by its exact id and a count (servings). Use source "idea" only for simple foods not in the list, and keep those rare.
- Together with what is already eaten, a suggestion should move the day toward the calorie target without overshooting by more than about 10%, and close as much of the protein gap as possible.
- why is one short sentence. No medical claims; never suggest skipping meals or going below the calorie target.`;

const SUGGEST_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    suggestions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          why: { type: 'string' },
          components: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                source: { type: 'string', enum: ['option', 'idea'] },
                id: { type: 'string', description: 'Exact option id, or a short food name for an idea.' },
                count: { type: 'number' },
              },
              required: ['source', 'id', 'count'],
              additionalProperties: false,
            },
          },
        },
        required: ['title', 'why', 'components'],
        additionalProperties: false,
      },
    },
  },
  required: ['suggestions'],
  additionalProperties: false,
};

export interface SuggestOption {
  id: string;
  label: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  /** A sweet, dry snack, chutney or topping: loggable, but left out of what the AI plans meals from (it keeps the request small). */
  minor?: boolean;
}

/** The options as the AI reads them, one per line. */
const optionLines = (options: SuggestOption[]) => options
  .filter((o) => !o.minor)
  .map((o) => `${o.id} | ${o.label} | ${Math.round(o.calories)} kcal P${Math.round(o.protein_g)} C${Math.round(o.carbs_g)} F${Math.round(o.fat_g)}`)
  .join('\n');

export interface RawSuggestion {
  title: string;
  why: string;
  components: { source: 'option' | 'idea'; id: string; count: number }[];
}

export async function suggestMeals(context: string, options: SuggestOption[], signal?: AbortSignal): Promise<RawSuggestion[]> {
  const list = optionLines(options);
  const raw = (await structured({
    system: SUGGEST_PROMPT,
    parts: [{ type: 'text', text: `${context}\n${personalContext(await getPersonal())}\nRespect every dietary restriction listed.\n\nOPTIONS (id | name | per serving):\n${list}` }],
    schema: SUGGEST_SCHEMA,
    toolName: 'suggest_meals',
    toolDescription: 'Suggest meals for the rest of the day built from the listed options.',
    maxTokens: 3000,
    signal,
  })) as { suggestions: RawSuggestion[] };
  return raw.suggestions ?? [];
}

/* ------------------------------------------------------------ week plan */

const WEEK_PROMPT = `You plan a week of meals for a food tracker. Use ONLY the listed options, by their exact id, with a serving count (0.5-3). For each requested day plan breakfast, lunch, dinner and optionally one snack so the day lands within about 10% of the calorie target and reaches the protein target. Vary the meals across the week; don't repeat the same dinner on consecutive days. Prefer the person's saved meals and recipes when they fit.`;

const WEEK_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    days: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          day_index: { type: 'integer', description: 'Index into the requested days list.' },
          meals: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                category: { type: 'string', enum: ['breakfast', 'lunch', 'dinner', 'snack'] },
                option_id: { type: 'string' },
                servings: { type: 'number' },
              },
              required: ['category', 'option_id', 'servings'],
              additionalProperties: false,
            },
          },
        },
        required: ['day_index', 'meals'],
        additionalProperties: false,
      },
    },
  },
  required: ['days'],
  additionalProperties: false,
};

export interface RawWeekPlan {
  days: { day_index: number; meals: { category: 'breakfast' | 'lunch' | 'dinner' | 'snack'; option_id: string; servings: number }[] }[];
}

/** A week of meals from real options only (saved meals, recipes, menu library). */
export async function planWeek(targets: { calories: number; protein: number }, dayLabels: string[], options: SuggestOption[], signal?: AbortSignal): Promise<RawWeekPlan> {
  const list = optionLines(options);
  const raw = (await structured({
    system: WEEK_PROMPT,
    parts: [
      {
        type: 'text',
        text: `${personalContext(await getPersonal())}\nDaily target: ${targets.calories} kcal, at least ${targets.protein} g protein. Respect every dietary restriction; prefer meals that fit their kitchen and ingredients.\nDays to plan (index: day): ${dayLabels.map((d, i) => `${i}: ${d}`).join(', ')}\n\nOPTIONS (id | name | per serving):\n${list}`,
      },
    ],
    schema: WEEK_SCHEMA,
    toolName: 'plan_week',
    toolDescription: 'Plan meals for the listed days from the options.',
    maxTokens: 6000,
    signal,
  })) as RawWeekPlan;
  return { days: raw.days ?? [] };
}
