import { matchIndianMeal } from './indianFood';
import type { AnalysisResult, FoodItem } from './types';

/**
 * Shared prompt and output schema.
 *
 * Both providers get byte-identical instructions and an identical JSON shape, so
 * switching models changes the estimate but never the contract the rest of the
 * app relies on.
 */
/** Field-by-field rules for each item, shared by photo scans and described meals. */
export const ITEM_RULES = `Micronutrients and food quality, for every item:
- sugar_g is total sugars, including sugar naturally present in fruit and dairy as well as added sugar.
- sodium_mg is sodium, not salt. If you are reasoning from salt content, divide by 2.5.
- potassium_mg matters as much as the others here: be generous in recognising potassium-rich foods such as potato, sweet potato, banana, beans, lentils, spinach, avocado, yoghurt, salmon and tomato.
- processing classifies the item: "whole" for single-ingredient or minimally handled foods, "processed" for things like bread, cheese or tinned goods, "ultra_processed" for industrial formulations such as soft drinks, sweets, crisps, instant noodles, packaged pastries, nuggets and most fast food.
- refined_carbs is true when the carbohydrate is largely refined — white bread and rice, sugary drinks, pastry, confectionery — and false for whole grains, legumes, vegetables and whole fruit.

Liquids and volumes:
- estimated_grams is always MASS. When an amount is given or seen as a volume (ml, L, cups, fl oz), convert with the liquid's density, never 1 ml = 1 g except for water, black coffee and plain tea.
- Densities (g per ml, from USDA cup weights): water, black coffee, tea 1.00; skim and 1% milk 1.035; 2% and whole milk 1.03; soy and oat milk 1.03; almond milk 1.01; cream 1.00, half-and-half 1.02; yogurt and kefir 1.04; protein shakes and smoothies 1.05; orange and apple juice 1.04-1.05; cola and other sweetened soft drinks 1.04; diet soda 1.00; beer 1.01; wine 0.99; spirits 0.95; vegetable and olive oil 0.92; melted butter 0.91; honey 1.42; maple syrup 1.32.
- 1 cup = 237 ml, 1 fl oz = 29.6 ml, 1 tbsp = 15 ml, 1 tsp = 5 ml. Example: 500 ml of 2% milk is about 515 g.
- Calories and macros must be for that mass (e.g. 2% milk ≈ 0.50 kcal per g, so 515 g ≈ 258 kcal).

Indian home and restaurant dishes:
- Give each dish its plain local name (Rotli, Bhinda nu shaak, Dal makhani, Palak paneer, Masala dosa). Keep toppings like extra ghee separate. Cooking fat is already in the recipe.
- When a dish comes with its bread or rice (pav bhaji, chole bhature, dal chawal, idli sambar, a thali), either list every dish on the plate as its own item with its own portion, or give the plate's name once with "1 plate". Never both.
- For these dishes set indian_portion to a count and unit like "2 pieces", "1 katori", "1 vati", "1 plate", "1 chamchi" or "2" for two rotlis. Use "grams" for weighed or uncertain portions. For other foods use "".
- oil_level is light for explicitly light or visibly dry preparation, normal for a sheen, heavy for pooling oil or a thick tadka layer. Use default when unclear. Respect explicit corrections.

Database lookup, for every item:
- Do NOT estimate vitamins or minerals. The app looks each item up in the USDA FoodData Central database instead, using usda_query.
- usda_query is the closest USDA FoodData Central (SR Legacy) food description for the item as eaten, written in USDA's own style: comma-separated, general to specific, including the cooking method. Examples: "Chicken, broilers or fryers, thigh, meat only, cooked, roasted"; "Rice, white, long-grain, regular, enriched, cooked"; "Broccoli, cooked, boiled, drained, without salt"; "Egg, whole, cooked, scrambled"; "McDONALD'S, BIG MAC".
- Name the generic food, not a brand, unless the item is clearly a specific chain product that USDA lists.`;

export const SYSTEM_PROMPT = `You are a nutrition estimation engine for a food logging app. You receive one photograph of a meal and return structured nutrition data.

How to read the photo:
- Enumerate EVERY distinct edible component you can see as its own item. A burger with fries and a drink is three items, not one. Do not merge components into a single "meal" entry.
- Include things that are easy to overlook but carry real energy: cooking oil and butter on vegetables, salad dressing, sauces, cream in coffee, sugar in drinks.
- Estimate portion mass in grams using visible reference objects for scale: plate and bowl diameters, cutlery, cans and bottles, hands.
- People consistently under-estimate large portions from photographs, and so do models. When a portion looks large, resist the pull toward a typical serving size and estimate what is actually shown.
- If part of the food is obscured or you cannot judge depth, estimate the visible portion and say so in notes.

Calibration:
- Report calories that agree with your own macro numbers: protein and carbohydrate are 4 kcal/g, fat is 9 kcal/g. The app cross-checks this and will override you if they disagree.
- confidence is your honest probability that the total calories are within 25% of truth. Use the full range. A clear photo of a simple plated meal might be 0.85; a dim photo of a mixed stew might be 0.35.
- Never invent an item you cannot see. If the photo contains no food at all, return an empty items array and say why in notes.

` + ITEM_RULES;

/** Plain JSON Schema — accepted by Anthropic tool input_schema and Gemini response_format. */
export const NUTRITION_SCHEMA = {
  type: 'object',
  properties: {
    dish_name: {
      type: 'string',
      description: 'Short name for the meal as a whole, e.g. "Chicken burrito bowl".',
    },
    confidence: {
      type: 'number',
      description: 'Probability from 0 to 1 that total calories are within 25% of truth.',
    },
    items: {
      type: 'array',
      description: 'Every distinct edible component visible in the photo.',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Name of this single component.' },
          estimated_grams: { type: 'number', description: 'Estimated mass of this component in grams.' },
          calories: { type: 'number', description: 'Energy in kcal for the estimated mass.' },
          protein_g: { type: 'number', description: 'Protein in grams.' },
          carbs_g: { type: 'number', description: 'Total carbohydrate in grams.' },
          fat_g: { type: 'number', description: 'Total fat in grams.' },
          sugar_g: { type: 'number', description: 'Total sugars in grams, natural plus added.' },
          sodium_mg: { type: 'number', description: 'Sodium in milligrams (salt divided by 2.5).' },
          potassium_mg: { type: 'number', description: 'Potassium in milligrams.' },
          processing: {
            type: 'string',
            enum: ['whole', 'processed', 'ultra_processed'],
            description: 'How industrially processed this item is.',
          },
          refined_carbs: {
            type: 'boolean',
            description: 'True when the carbohydrate is largely refined rather than whole.',
          },
          indian_portion: { type: 'string' },
          oil_level: { type: 'string', enum: ['default', 'light', 'normal', 'heavy'] },
          usda_query: {
            type: 'string',
            description: 'Closest USDA FoodData Central (SR Legacy) description of this item as eaten, e.g. "Rice, white, long-grain, regular, enriched, cooked".',
          },
        },
        required: [
          'name',
          'estimated_grams',
          'calories',
          'protein_g',
          'carbs_g',
          'fat_g',
          'sugar_g',
          'sodium_mg',
          'potassium_mg',
          'processing',
          'refined_carbs',
          'indian_portion',
          'oil_level',
          'usda_query',
        ],
        additionalProperties: false,
      },
    },
    notes: {
      type: 'string',
      description: 'Anything that limited the estimate: obscured food, unclear scale, ambiguous preparation.',
    },
  },
  required: ['dish_name', 'confidence', 'items', 'notes'],
  additionalProperties: false,
} as const;

/**
 * The request schema. Vitamins and minerals are deliberately not requested:
 * they come from the USDA database via `usda_query`, which is measured data
 * rather than a model's recollection of composition tables.
 */
export function buildNutritionSchema(): Record<string, unknown> {
  return NUTRITION_SCHEMA as unknown as Record<string, unknown>;
}

export function userPrompt(hint?: string): string {
  return hint?.trim()
    ? `Analyse this meal. The person who took the photo describes it as: "${hint.trim()}". Use that to resolve ambiguity. Where they state an amount (grams, ml, cups, scoops, pieces), use their amount over your visual estimate, converting volumes to grams with the liquid density rules. Otherwise trust the photo for portion size.`
    : 'Analyse this meal.';
}

/** Coerces whatever a provider returned into the shape the rest of the app expects. */
export function normaliseResult(raw: unknown, previous: FoodItem[] = []): AnalysisResult {
  const input = (raw ?? {}) as {
    dish_name?: string;
    confidence?: number;
    items?: FoodItem[];
    notes?: string;
  };
  return {
    dish_name: input.dish_name || 'Scanned meal',
    confidence: typeof input.confidence === 'number' ? input.confidence : 0,
    items: Array.isArray(input.items) ? matchIndianMeal(input.items, previous) : [],
    notes: input.notes,
  };
}

export class MissingApiKeyError extends Error {
  constructor(providerLabel: string) {
    super(`No ${providerLabel} API key set. Add one in Settings.`);
    this.name = 'MissingApiKeyError';
  }
}

/** Carries the HTTP status so the UI can explain what actually went wrong. */
export class VisionApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'VisionApiError';
    this.status = status;
  }
}

export interface AnalyseArgs {
  apiKey: string;
  base64Image: string;
  mediaType: 'image/jpeg' | 'image/png';
  modelId: string;
  hint?: string;
}
