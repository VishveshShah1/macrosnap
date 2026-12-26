import type { Warning } from './guards';
import type { DayTargets } from './targets';
import type { AnalysisResult, MealCategory, UserProfile } from './types';

/**
 * Talk to MacroSnap: the contract shared by every part of the voice assistant (design v2, after review).
 * Build brief and code maps: docs/voice/BRIEF.md and docs/voice/map/*.md.
 *
 *   assistantLogic.ts        pure helpers, no native imports, unit-tested: local yes/no/undo/stop, normalisePlan
 *                            (the validation boundary between the model and the app), fuzzy names, units, days,
 *                            numbers in speech, speech text, echo check
 *   assistant.ts             the planner: reads the voice context and makes ONE structured AI call per request
 *   assistantActions.ts      carries out each PlannedAction with the app's own functions (gym types go to gymActions)
 *   gymActions.ts            the gym actions and the set-logging rules shared with the Log sets screen
 *   voiceRegistry.ts         the Log sets screen registers itself here while it is open
 *   voice.ts / .web.ts       speech in (the microphone), with one owner at a time
 *   speech.ts / .web.ts      speech out (text-to-speech): Android TextToSpeech in the local Kotlin module; web speechSynthesis
 *   keepAwake.ts / .web.ts   keep the screen on during hands-free
 *   voiceMode.ts             the conversation controller and its store
 *   dataVersion.ts           a counter screens add to their focus loaders so they reload after a voice change
 *   components/voice-mode.tsx  the sheet and the docked hands-free bar
 *
 * The AI only decides WHAT to do. It never writes to the database: every change goes through the same functions
 * the screens use, and normalisePlan() drops anything outside this contract. The app's rules hold:
 *   - AI food estimates come from describeMeal()/fixAnalysis() (guardAnalysis + USDA matching inside) and menu items
 *     from the library; both wait on a VISIBLE food card in the open sheet. A yes on that card is the review, and the
 *     save copies the review card's addMeal() call field for field.
 *   - A yes only counts when the person said it after the question finished playing (never the app's own echo), the
 *     question belongs to the latest turn, and the card or question is on screen. Spoken questions never contain a
 *     yes/no/undo phrase.
 *   - Exact numbers (water, weight, sets, cardio sessions, trackers, saved meals, recipes and recent foods) are logged at
 *     once, read back, with Undo; so are changes to a logged meal and copies of one into the saved meals.
 *     Undo removes only rows the assistant created (or restores the exact earlier value it replaced). Deletes put back
 *     the exact row, with its id.
 *   - Weights are stored in kilograms; sets go through parseSpokenSet() and logSetFor() (the screen's load rules).
 *   - GLP-1 and insulin: only a dose the person said (the number must be in what they said) is recorded. Nothing is
 *     computed, suggested, filled in from settings, or written to GLP-1 settings.
 *   - No calorie or macro target changes by voice; never reset, restore, API keys or onboarding.
 *   - Teen safety (the coach's rules, COACH_RULES in coach.ts): never suggest eating below the target, skipping meals,
 *     long fasts or extreme diets; under-18s get no aggressive cuts and no fast longer than 16 hours.
 *   - Deleting anything that already existed needs a local spoken yes or a tap; undoing the assistant's own write does not.
 *
 * Change this file only to change the contract; every module above codes against it.
 */

/* ------------------------------------------------------------------ actions */

export const ACTION_TYPES = [
  // Screens and days
  'open_screen',
  'show_day',
  // Food and drink
  'log_food',
  'fix_food',
  'edit_card',
  'log_saved',
  'log_planned',
  'copy_meals',
  'add_water',
  'log_supplement',
  'edit_supplement',
  'set_autolog',
  'suggest_meal',
  'delete_meal',
  'edit_meal',
  'save_meal',
  'scan_food',
  'scan_barcode',
  // Answers to whatever is waiting (food card, delete question)
  'confirm',
  'cancel',
  // Body and health
  'log_weight',
  'log_tracker',
  'log_glucose',
  'start_fast',
  'end_fast',
  'set_fast_protocol',
  'log_glp1_dose',
  'log_side_effect',
  'delete_reading',
  'delete_dose',
  'delete_fast',
  'create_tracker',
  // Gym
  'start_workout',
  'log_set',
  'repeat_set',
  'start_rest',
  'stop_rest',
  'rest_status',
  'next_exercise',
  'finish_workout',
  'discard_workout',
  'log_cardio',
  'delete_set',
  'edit_routine',
  'create_exercise',
  'plan_workout',
  'plates',
  // Planning
  'plan_meal',
  'plan_week',
  'add_shopping',
  'edit_shopping',
  'set_reminder',
  // Settings
  'set_units',
  'set_appearance',
  'set_rest_length',
  'set_glass_size',
  'set_nutrient_panel',
  'health_sync',
  // Questions that need the person's history
  'ask_coach',
  // The conversation itself
  'undo',
  'hands_free',
  'stop',
] as const;

export type ActionType = (typeof ACTION_TYPES)[number];

/** Handled by voiceMode.ts itself; executeAction never receives them. */
export const CONTROLLER_ACTION_TYPES = ['confirm', 'cancel', 'fix_food', 'edit_card', 'undo', 'hands_free', 'stop'] as const satisfies readonly ActionType[];

/** Forwarded by executeAction to gymActions.executeGymAction; assistantActions implements none of them. */
export const GYM_ACTION_TYPES = [
  'start_workout',
  'log_set',
  'repeat_set',
  'start_rest',
  'stop_rest',
  'rest_status',
  'next_exercise',
  'finish_workout',
  'set_rest_length',
  'discard_workout',
  'log_cardio',
  'delete_set',
  'edit_routine',
  'create_exercise',
  'plan_workout',
  'plates',
] as const satisfies readonly ActionType[];

/**
 * Actions that leave something waiting for an answer (a food card or a delete question). normalisePlan keeps only the
 * first per turn and puts it last; the controller runs at most one per turn.
 */
export const CARD_ACTION_TYPES = [
  'log_food',
  'delete_meal',
  'delete_set',
  'delete_reading',
  'delete_dose',
  'delete_fast',
  'discard_workout',
  'plan_workout',
  'suggest_meal',
] as const satisfies readonly ActionType[];

/**
 * Actions that ask first only with one option (batch 2): taking a planned meal off the plan, removing shopping items
 * or clearing the ticked ones, and deleting a custom reminder. Everything else these types do runs at once.
 */
export const CARD_OPTIONS: Partial<Record<ActionType, readonly string[]>> = {
  plan_meal: ['remove'],
  edit_shopping: ['remove', 'clear_ticked'],
  set_reminder: ['delete'],
  edit_routine: ['delete'],
  edit_supplement: ['add', 'delete'],
  // Batch 3: taking one food out of a logged meal, and clearing the coach chat.
  edit_meal: ['remove_item'],
  ask_coach: ['clear'],
};

/** Whether this action leaves something waiting for an answer (normalisePlan keeps one per turn, last). */
export function isCardAction(a: { type: ActionType; option: string | null; on?: boolean | null }): boolean {
  if ((CARD_ACTION_TYPES as readonly ActionType[]).includes(a.type)) return true;
  // Auto-logging writes a meal every day without a review, so switching one on asks first; switching off does not.
  if (a.type === 'set_autolog') return a.on !== false;
  const options = CARD_OPTIONS[a.type];
  return !!options && a.option !== null && options.includes(a.option);
}

/** How the planner prompt names every action that asks first. */
export const CARD_ACTION_WORDS: readonly string[] = [
  ...CARD_ACTION_TYPES,
  ...Object.entries(CARD_OPTIONS).map(([type, options]) => `${type} ${(options ?? []).join('/')}`),
  'set_autolog on',
];

/** GLP-1 injection sites (glp1.ts SITES ids; the unit test checks they match). */
export const SITE_IDS = ['abdomen_left', 'abdomen_right', 'thigh_left', 'thigh_right', 'arm_left', 'arm_right'] as const;

/** Units the planner may attach to `amount`, exactly as spoken. The app converts; the model never does. */
export const ACTION_UNITS = [
  'ml',
  'l',
  'fl_oz',
  'oz',
  'cup',
  'glass',
  'g',
  'kg',
  'lb',
  'mmol',
  'mgdl',
  'mg',
  'units',
  'h',
  'min',
  's',
  'steps',
  'percent',
  'bpm',
  'cm',
  'in',
  'serving',
] as const;

export type ActionUnit = (typeof ACTION_UNITS)[number];

/** Meal slots the planner may name (the app's MealCategory without the internal ones). */
export const ACTION_MEALS = ['breakfast', 'lunch', 'dinner', 'snack'] as const satisfies readonly MealCategory[];
export type ActionMeal = (typeof ACTION_MEALS)[number];

/**
 * The only values `option` may take, per action (anything else becomes null). log_glucose uses GLUCOSE_TAGS ids
 * and log_tracker the INSULIN_TAGS ids (checked against glucose.ts by the unit test).
 */
export const ACTION_OPTIONS: Partial<Record<ActionType, readonly string[]>> = {
  add_water: ['remove'],
  log_saved: ['usual'],
  set_units: ['kg', 'lb'],
  set_appearance: ['dark', 'light', 'system', 'bubble_tl', 'bubble_tr', 'bubble_bl', 'bubble_br'],
  log_set: ['normal', 'warmup', 'drop', 'failure'],
  repeat_set: ['normal', 'warmup', 'drop', 'failure'],
  log_glucose: ['fasting', 'before_meal', 'after_meal', 'bedtime', 'other'],
  log_tracker: ['rapid', 'long', 'mixed'],
  log_side_effect: ['none', 'mild', 'moderate', 'severe'],
  log_glp1_dose: SITE_IDS,
  plan_meal: ['remove'],
  edit_shopping: ['tick', 'untick', 'remove', 'clear_ticked', 'from_plan'],
  set_reminder: ['delete', 'test'],
  edit_routine: ['create', 'add_exercise', 'remove_exercise', 'add_days', 'remove_days', 'set_days', 'split', 'delete', 'program'],
  create_exercise: ['chest', 'back', 'shoulders', 'legs', 'arms', 'core', 'cardio'],
  edit_supplement: ['add', 'daily_on', 'daily_off', 'delete'],
  plan_week: ['next_week'],
  set_fast_protocol: ['13:11', '14:10', '16:8', '18:6', '20:4', 'omad', '36h'],
  plan_workout: ['auto', 'push', 'pull', 'legs', 'upper', 'full'],
  edit_meal: ['servings', 'remove_item', 'move_item'],
  ask_coach: ['clear'],
};

/**
 * Which id prefixes each action accepts in target_id. An id with another prefix is dropped even if the context listed
 * it (so 'saved-12' can never delete meal 12). open_screen accepts 'tracker-' only with screen 'tracker' and 'ex-'
 * only with screen 'exercise' (normalisePlan checks that pairing).
 */
export const ACTION_TARGET_PREFIXES: Record<ActionType, readonly string[]> = {
  open_screen: ['tracker-', 'ex-'],
  show_day: [],
  log_food: [],
  fix_food: [],
  edit_card: [],
  log_saved: ['saved-', 'recipe-', 'recent-', 'lib-'],
  log_planned: ['plan-'],
  copy_meals: ['meal-'],
  add_water: [],
  log_supplement: ['supp-'],
  edit_supplement: ['supp-'],
  set_autolog: ['saved-'],
  suggest_meal: [],
  delete_meal: ['meal-'],
  edit_meal: ['meal-'],
  save_meal: ['meal-'],
  scan_food: [],
  scan_barcode: [],
  confirm: [],
  cancel: [],
  log_weight: [],
  log_tracker: ['tracker-'],
  log_glucose: [],
  start_fast: [],
  end_fast: [],
  set_fast_protocol: [],
  log_glp1_dose: [],
  log_side_effect: [],
  delete_reading: ['tracker-'],
  delete_dose: [],
  delete_fast: [],
  create_tracker: [],
  start_workout: ['routine-'],
  log_set: ['ex-'],
  repeat_set: ['ex-'],
  start_rest: [],
  stop_rest: [],
  rest_status: [],
  next_exercise: [],
  finish_workout: [],
  discard_workout: [],
  log_cardio: ['ex-'],
  delete_set: ['ex-'],
  edit_routine: ['routine-', 'lb-'],
  create_exercise: [],
  plan_workout: [],
  plates: [],
  plan_meal: ['saved-', 'recipe-', 'lib-', 'plan-'],
  plan_week: [],
  add_shopping: [],
  edit_shopping: ['shop-'],
  set_reminder: ['reminder-'],
  set_units: [],
  set_appearance: [],
  set_rest_length: [],
  set_glass_size: [],
  set_nutrient_panel: [],
  health_sync: [],
  ask_coach: [],
  undo: [],
  hands_free: [],
  stop: [],
};

/**
 * The meaning of each action and the fields it reads (wire names). The planner prompt is built from this, and
 * assistantActions.ts / gymActions.ts / voiceMode.ts implement exactly this; keep them in step.
 */
export const ACTION_DOCS: Record<ActionType, string> = {
  open_screen:
    'Open a screen. screen = a screen id. For one tracker also set target_id (tracker-…); for one exercise target_id (ex-…). On an export screen (export_…) amount = the days they said (7, 30, 90 or 365: a week, a month, three months, a year), else -1; the app then makes the file.',
  show_day: 'Show another day on Today (on the Gym tab, the Gym tab shows that day instead). day.',
  log_food:
    'Estimate food the person describes and put it on a card for them to accept. text = the food in their words with amounts ("2 eggs and a slice of toast"); meal; day. Not for saved meals, recipes or menu items (use log_saved). One per request.',
  fix_food: 'Change the food card that is waiting. text = the correction ("make it three eggs", "no butter").',
  edit_card: 'Open the waiting food card on the full review screen (to change grams or the time by hand).',
  log_saved:
    'Log a saved meal or recipe at once (target_id saved-/recipe-), or put a menu/restaurant item on a card to accept (target_id lib- or name). amount = servings (default 1), or with unit g, kg, lb or oz the weight they said ("200 grams of my oats"; saved meals, recipes and recent foods only); meal; day = the day they eat it now. option usual when they mean a food they have had before ("my usual oats", "oats again", "same coffee as yesterday"): a recent food (target_id recent-) only then; name is then the food alone and from_day the day they had it before, if said.',
  log_planned: "Log a meal from today's plan. target_id (plan-…) or meal.",
  copy_meals:
    'Copy meals from another day (never supplements). from_day; meal (none = every meal); day = where to (default today). To log ONE earlier meal again ("the chicken bowl again"): target_id (meal-…), or name = its title with from_day = its day if said; meal = the slot it goes in (none = its own); day = where to.',
  add_water:
    'Add water. amount + unit (ml, l, fl_oz, cup, glass); "a glass" = amount 1, unit glass. option = remove to take some off ("take a glass off", "I logged too much water"); amount stays positive.',
  log_supplement: 'Log a saved supplement. target_id (supp-…) or name; amount = servings (default 1).',
  edit_supplement:
    'Change the saved supplements. option daily_on or daily_off (at once): log it automatically every day or stop; target_id (supp-…) or name. option delete (the app asks first): target_id or name. option add (the app reads it back and asks first): name = the supplement, text = every nutrient with its amount and unit exactly as said ("vitamin D 1000 IU, zinc 15 mg"); never a number they did not say.',
  suggest_meal:
    'Meal ideas that fit what is left of today ("what should I have for dinner?", "suggest a lunch that fits my macros"): the app picks from their saved meals, recipes and menus and puts the best one on a card to accept. meal.',
  set_autolog:
    'Log a saved meal automatically ("auto-log my protein shake every morning"). target_id (saved-…) or name; meal; days as said (none = every day); on = off to stop. Switching it on asks first.',
  delete_meal: 'Delete a logged meal; the app asks first. target_id (meal-…) or name, or none for the most recent; day. One per request.',
  edit_meal:
    'Change a meal already logged, at once (the app reads it back with Undo). target_id (meal-…), or name = its title with from_day = its day when it is not listed. text = the food inside it whose amount changes, amount + unit = its new amount as said (g, kg, lb or oz); meal, day, time = where it moves to. option servings: amount = the servings they said ("2 servings"). option remove_item (the app asks first): text = the food to take out. option move_item: text = the food, meal/day/time = where that food alone goes ("move the coffee to snacks"). Never for the waiting food card (that is fix_food).',
  save_meal:
    "Keep a meal already logged as a saved meal, at once. target_id (meal-…), or name = the logged meal's title with from_day = its day, or meal = everything logged in that slot (today, or from_day), never the slot named in the new meal's name; none = the meal logged most recently. text = the new name they give it. Never the waiting food card: to accept it and keep it, return confirm, then save_meal with only text.",
  scan_food: 'Open the camera to photograph food.',
  scan_barcode: 'Open the barcode scanner.',
  confirm: 'They accept the card that is waiting (only when they clearly said so).',
  cancel: 'They turn down the card or question that is waiting. Never for the running workout (discard_workout).',
  log_weight: 'Log body weight. amount + unit (kg or lb; none = their usual unit); day.',
  log_tracker:
    "Log a new tracker reading (never edits old ones). target_id (tracker-…) or name; amount; amount2 (blood pressure diastolic); unit; option = insulin type if said; day. Steps and sleep are the day's total. Insulin only with the units they said.",
  log_glucose: 'Log blood sugar. amount + unit (mmol or mgdl); option = context; day.',
  start_fast:
    'Start a fast. amount = target hours (a usual protocol: 13, 14, 16, 18, 20; none = their usual). time = when it began if they said ("I stopped eating at 8"; today or last night, never later than now); text = "last meal" to start it from their last meal today.',
  set_fast_protocol:
    'Make a protocol their usual fast (what start_fast uses with no hours): option = 13:11, 14:10, 16:8, 18:6, 20:4, omad or 36h, only one they named ("make 16:8 my usual"). Under-18s never get one over 16 h; the app refuses and says why.',
  end_fast: 'End the fast that is running. time = when it ended if they said (never before it began, never later than now).',
  log_glp1_dose:
    'Record a GLP-1 dose they took, ONLY with the dose they said: amount + unit mg. day = the day they took it if not today (never a future day). option = the injection site only if they said one (abdomen_left, abdomen_right, thigh_left, thigh_right, arm_left, arm_right; "belly" is abdomen); never pick one for them. Never fill in or suggest a dose; if they did not say it, ask and return no action.',
  log_side_effect:
    'Record a GLP-1 side effect. name; option = mild/moderate/severe if said, or none when they say it has gone or stopped ("the nausea is gone"); day.',
  delete_reading:
    'Delete a tracker reading, blood sugar and insulin included; the app picks it and asks first. target_id (tracker-…) or name; day and time if they said them or picked one from the app\'s question (none = their newest reading in it). For a medication or symptom note: target_id tracker-medication or tracker-symptom, and name = what they took or felt, in their words ("metformin"). One per request.',
  delete_dose:
    "Delete a GLP-1 dose logged by mistake (GLP-1 mode on only); the app picks it and asks first. day and time if they said them or picked one from the app's question (none = the newest dose). One per request.",
  create_tracker:
    'Make a new custom tracker ("a tracker for grip strength in kilos"). name = its label as said, text = its unit as said ("kg", "reps", "minutes"), or \'\'. A reading can then go to log_tracker with that name.',
  delete_fast:
    "Delete a finished fast; the app asks first. day = the day it began, time = the clock it began if they said one or picked one from the app's question (none = the newest finished fast). A running fast is ended with end_fast, never deleted. One per request.",
  start_workout: "Start a workout. target_id (routine-…) or name (\"push\", \"upper\"); none = today's planned day.",
  log_set:
    'Log a set. target_id (ex-…) or name; none = the exercise open on screen. text = the set as spoken, every number exactly as heard ("80 kilos for 8", "bodyweight for 12", "45 seconds"); option = set type if said.',
  repeat_set: 'Log the same set again ("same again"). target_id/name or none for the current exercise.',
  start_rest: 'Start the rest timer. amount + unit (s or min); none = their usual rest.',
  stop_rest: 'Stop the rest timer.',
  rest_status: 'Say how long is left on the rest timer.',
  next_exercise: 'Open the next exercise in the running workout.',
  finish_workout: 'Finish the running workout and sum it up.',
  discard_workout:
    'Throw away the running workout without keeping it ("cancel this workout", "scrap it"); its sets stay in the log; the app asks first.',
  log_cardio:
    'Log a cardio machine session at once. target_id (ex-… from Cardio machines) or name ("treadmill", "rower"); none = the machine open on the Log sets screen; text = the session exactly as spoken, units included ("30 minutes, 5 k, 320 calories", "20 minutes at level 8", "25 minutes, 60 floors"); day. Needs the minutes; calories only if they said them.',
  edit_routine:
    'Change the routines (read what is in each from CONTEXT yourself). target_id (routine-…) or name = the routine; text = exercise names, comma separated; days as said. option create: name = the new routine\'s name, text = its exercises, days. option add_exercise or remove_exercise: text. option add_days ("put legs on Friday"), remove_days ("take legs off Friday") or set_days ("move legs to Friday", "push on Monday and Thursday"): days. option split: amount = days a week (2-7) for a ready-made split. option program: target_id (lb-…) = a lean bulk program from CONTEXT, added as routines. option delete (the app asks first).',
  plan_workout:
    'Plan a workout with AI and start it once they agree ("plan me a 45 minute leg workout"). option = the focus (auto, push, pull, legs, upper, full; auto when they did not say); amount + unit (min or h) = the time they said. The app reads the plan back and asks before starting.',
  plates:
    'Which plates to load for a total weight on the bar ("what plates for 100 kilos?"); the app works it out. amount + unit (kg or lb; none = their unit) = the total as said; amount2 = the bar\'s weight if they said one.',
  create_exercise:
    'Add a custom exercise ("add an exercise called hack squat machine"). name = its name as said; option = its muscle group (chest, back, shoulders, legs, arms, core or cardio). The app works out the equipment and how it is measured from their words.',
  delete_set:
    'Delete a logged workout set; the app picks it and asks first. target_id (ex-…) or name; none = the exercise open on screen, else their newest set. amount = the set number on the Log sets screen if they said one ("set 3"), never its weight or reps; day. On a cardio machine it deletes a session instead: the newest that day, or time = the clock they said ("the 7 am session"). One per request.',
  plan_meal:
    'Add a saved meal, recipe or menu item to the meal plan (never free text). target_id (saved-/recipe-/lib-) or name; meal; day. option remove = take a planned meal off the plan (the app asks first): target_id (plan-…), or name and/or meal with day. Read what is planned from CONTEXT yourself.',
  plan_week:
    'Fill the empty days of this week (today to Sunday) in the meal plan with AI, from their saved meals, recipes and menus. option next_week for next Monday to Sunday. The app reads back how many it planned, with Undo.',
  add_shopping: 'Add to the shopping list. text = items, comma separated, with amounts if said.',
  edit_shopping:
    'Change the shopping list (read it out from CONTEXT yourself). option tick or untick (at once) or remove (the app asks first): target_id (shop-…) for one item, or text = the items as they said them, comma separated. option clear_ticked (the app asks first): take off every ticked item. option from_plan: add the ingredients of the meals planned for the next 7 days.',
  set_reminder:
    'Turn a reminder on or off, move it, or change its days. target_id (reminder-…) or name (water, breakfast, lunch, dinner, evening, weigh-in, weekly review); time; on; days = the weekdays exactly as they said them ("weekdays", "Monday and Thursday", "every day"). The two alerts: name "fast finished" or "GLP-1 dose", with on only (never a time, days or a dose). A new custom reminder: name "custom", text = its label, time, days. option delete removes a custom reminder (the app asks first). option test sends a test notification.',
  set_units: 'Switch weight units. option = kg or lb.',
  set_appearance: 'Switch appearance: option = dark, light or system. Or move the AI bubble: option bubble_tl, bubble_tr, bubble_bl or bubble_br (top/bottom, left/right).',
  set_rest_length: 'Set the default rest between sets. amount + unit (s or min).',
  set_nutrient_panel: 'Show or hide the full vitamin and mineral panel on Today (the Hardcore setting). on.',
  health_sync:
    'Sync Health Connect now (Android only, once it is connected in Settings): steps, sleep, weight and the rest come in, meals and workouts go out. Never connects it or asks for permissions.',
  set_glass_size: 'Set how much one glass or cup of water is (what "a glass" adds). amount + unit (ml, fl_oz or oz) as said.',
  ask_coach:
    "A question that needs their history or advice (trends, plateaus, recovery, ranks, why/should/how). text = the question. Answer simple facts in CONTEXT yourself instead. option clear empties the coach chat (the app asks first); text is then ''.",
  undo: 'Undo the last thing the assistant did.',
  hands_free: 'Turn hands-free listening on or off. on.',
  stop: 'They are done ("that\'s all", "thanks", "stop listening"). Close.',
};

/* ------------------------------------------------------------------ wire format */

/** One action exactly as the model returns it. Sentinels: '' for no string, -1 for no number, 'none' for no choice. */
export interface WireAction {
  type: string;
  target_id: string;
  screen: string;
  text: string;
  name: string;
  meal: string;
  day: string;
  from_day: string;
  amount: number;
  amount2: number;
  unit: string;
  time: string;
  on: string;
  option: string;
  days: string;
}

export interface WirePlan {
  say: string;
  actions: WireAction[];
}

const WIRE_KEYS = ['type', 'target_id', 'screen', 'text', 'name', 'meal', 'day', 'from_day', 'amount', 'amount2', 'unit', 'time', 'on', 'option', 'days'] as const;

/* ------------------------------------------------------------------ screens */

export const SCREEN_IDS = [
  'today',
  'scan',
  'add',
  'add_saved',
  'add_recipes',
  'add_recent',
  'add_search',
  'add_label',
  'meal_builder',
  'recipe_builder',
  'gym',
  'trends',
  'settings',
  'planner',
  'planner_shopping',
  'reminders',
  'export',
  'export_nutrition_pdf',
  'export_doctor_pdf',
  'export_diary',
  'export_daily',
  'export_health',
  'export_workouts',
  'coach',
  'coach_suggest',
  'coach_menu',
  'week',
  'fasting',
  'trackers',
  'tracker',
  'photos',
  'report',
  'report_30',
  'report_90',
  'nutrients',
  'nutrients_vitamins',
  'nutrients_minerals',
  'nutrients_electrolytes',
  'glucose',
  'glp1',
  'supplements',
  'targets',
  'goal',
  'lean_bulk',
  'session',
  'routines',
  'routine_builder',
  'prs',
  'ranks',
  'exercise',
  'keys',
] as const;

export type ScreenId = (typeof SCREEN_IDS)[number];

export interface ScreenSpec {
  /** For router.push. `{id}` is replaced with the resolved id (tracker id or exercise id). */
  href: string;
  /** Shown on the "Opened …" chip. */
  label: string;
  /** What people might say, for the planner prompt. */
  say: string;
}

/** Routes come from the app's route files. Never push a string the model wrote: only these, via screenHref(). */
export const SCREENS: Record<ScreenId, ScreenSpec> = {
  today: { href: '/', label: 'Today', say: 'today, my day, home, diary' },
  scan: { href: '/scan', label: 'Scan', say: 'scan, camera, photo of my food' },
  add: { href: '/search', label: 'Add food', say: 'add food, restaurant menus' },
  add_saved: { href: '/search?mode=saved', label: 'Saved meals', say: 'my saved meals' },
  add_recipes: { href: '/search?mode=recipes', label: 'Recipes', say: 'my recipes' },
  add_recent: { href: '/search?mode=recent', label: 'Recent foods', say: 'recent foods, what I ate lately' },
  add_search: { href: '/search?mode=search', label: 'Food search', say: 'search the food database by hand' },
  add_label: { href: '/search?mode=label', label: 'Nutrition label', say: 'scan a nutrition label' },
  meal_builder: { href: '/builder?kind=meal', label: 'New saved meal', say: 'make a new saved meal by hand' },
  recipe_builder: { href: '/builder?kind=recipe', label: 'New recipe', say: 'new recipe, write a recipe by hand' },
  gym: { href: '/workouts', label: 'Gym', say: 'gym, workouts, body map, recovery' },
  trends: { href: '/trends', label: 'Trends', say: 'trends, weight chart, progress, calorie history' },
  settings: { href: '/settings', label: 'Settings', say: 'settings, preferences' },
  planner: { href: '/planner', label: 'Meal plan', say: 'meal plan, planner' },
  planner_shopping: { href: '/planner?tab=shop', label: 'Shopping list', say: 'shopping list, groceries' },
  reminders: { href: '/reminders', label: 'Reminders', say: 'reminders, notifications, alerts' },
  export: { href: '/export', label: 'Export', say: 'the export screen' },
  export_nutrition_pdf: { href: '/export?kind=nutrition-pdf', label: 'Nutrition report PDF', say: 'export a nutrition report PDF' },
  export_doctor_pdf: { href: '/export?kind=doctor-pdf', label: 'Health summary PDF', say: 'a PDF for my doctor, health summary' },
  export_diary: { href: '/export?kind=diary', label: 'Food diary CSV', say: 'export my food diary, every food logged (CSV)' },
  export_daily: { href: '/export?kind=daily', label: 'Daily nutrition CSV', say: 'export daily totals (CSV)' },
  export_health: { href: '/export?kind=health', label: 'Health readings CSV', say: 'export weigh-ins, trackers, blood sugar, doses (CSV)' },
  export_workouts: { href: '/export?kind=workouts', label: 'Workouts CSV', say: 'export my workouts (CSV)' },
  coach: { href: '/coach', label: 'Coach chat', say: 'coach chat, type to the coach' },
  coach_suggest: { href: '/coach?tab=suggest', label: 'Meal suggestions', say: 'meal suggestions to pick from' },
  coach_menu: { href: '/coach?tab=menu', label: 'Menu scan', say: 'scan a restaurant menu' },
  week: { href: '/week', label: 'Weekly review', say: 'weekly review, how was my week' },
  fasting: { href: '/fasting', label: 'Fasting', say: 'fasting, fasting timer, fast history' },
  trackers: { href: '/trackers', label: 'Trackers', say: 'trackers, vitals, measurements' },
  tracker: { href: '/tracker?id={id}', label: 'Tracker', say: 'one tracker: my steps, sleep log, blood pressure history, waist' },
  photos: { href: '/photos', label: 'Progress photos', say: 'progress photos, compare photos' },
  report: { href: '/report', label: 'Report', say: 'report, averages, last 7 days' },
  report_30: { href: '/report?range=30', label: 'Report, 30 days', say: 'report for the last 30 days, last month' },
  report_90: { href: '/report?range=90', label: 'Report, 90 days', say: 'report for the last 3 months' },
  nutrients: { href: '/nutrients', label: 'Nutrients', say: 'micronutrients, what am I low on' },
  nutrients_vitamins: { href: '/nutrients?group=vitamins', label: 'Vitamins', say: 'my vitamins' },
  nutrients_minerals: { href: '/nutrients?group=minerals', label: 'Minerals', say: 'my minerals' },
  nutrients_electrolytes: { href: '/nutrients?group=electrolytes', label: 'Electrolytes', say: 'electrolytes, sodium and potassium' },
  glucose: { href: '/glucose', label: 'Blood sugar', say: 'blood sugar, glucose, time in range, A1C' },
  glp1: { href: '/glp1', label: 'GLP-1', say: 'GLP-1, injections, dose log, side effects' },
  supplements: { href: '/supplements', label: 'Supplements', say: 'supplements, vitamins I take, creatine' },
  targets: { href: '/targets', label: 'Targets', say: 'targets, macros, calorie formula (open only; changes are made by hand)' },
  goal: { href: '/goal', label: 'Weight goal', say: 'weight goal, goal weight (open only)' },
  lean_bulk: { href: '/lean-bulk', label: 'Lean bulk', say: 'lean bulk guide, bulking tips' },
  session: { href: '/session', label: 'Workout', say: 'the running workout, workout timer' },
  routines: { href: '/routines', label: 'Routines', say: 'routines, my split, training plan' },
  routine_builder: { href: '/routine-builder', label: 'New routine', say: 'new routine, build a routine' },
  prs: { href: '/prs', label: 'PRs', say: 'personal records, PRs, best lifts' },
  ranks: { href: '/ranks', label: 'Ranks', say: 'ranks, level, XP, badges' },
  exercise: { href: '/log-exercise?id={id}', label: 'Log sets', say: 'one exercise: log bench, open squats' },
  keys: { href: '/keys', label: 'AI key setup', say: 'AI key setup (open only; keys are pasted by hand)' },
};

/** A route the app built itself. Only screenHref() and APP_ROUTES make these, so model text can never reach router.push. */
export type AppHref = string & { readonly __appHref: 'AppHref' };

/** The route for a screen; `param` (a resolved tracker id or exercise id) fills `{id}`. Null if a needed id is missing. */
export function screenHref(id: ScreenId, param?: string | number): AppHref | null {
  const spec = SCREENS[id];
  if (!spec) return null;
  if (spec.href.includes('{id}')) {
    if (param === undefined || param === null || String(param) === '') return null;
    return spec.href.replace('{id}', encodeURIComponent(String(param))) as AppHref;
  }
  return spec.href as AppHref;
}

/** The ranges the export screen offers, in days (export.tsx RANGES). */
export const EXPORT_DAYS = [7, 30, 90, 365] as const;

/**
 * An export screen with a range: '/export?kind=diary&days=30'. Built only from SCREENS hrefs and EXPORT_DAYS, never
 * from model text. Null for a screen that is not an export_* screen; days outside EXPORT_DAYS are left off.
 */
export function exportHref(id: ScreenId, days: number | null | undefined): AppHref | null {
  if (!id.startsWith('export_')) return null;
  const base = screenHref(id);
  if (!base) return null;
  const d = (EXPORT_DAYS as readonly number[]).includes(days ?? -1) ? days : null;
  return (d ? `${base}&days=${d}` : base) as AppHref;
}

/** Fixed routes the actions use. Navigate with `router.push(href as never)` (as notificationLinks.ts does). */
export const APP_ROUTES = {
  scan: '/scan' as AppHref,
  barcode: '/search?mode=barcode' as AppHref,
  review: '/review' as AppHref,
  keys: '/keys' as AppHref,
  session: '/session' as AppHref,
  today: '/' as AppHref,
} as const;

/** The finished-workout summary on the session screen (session.tsx reads `summary`). The id is a session row id. */
export function sessionSummaryHref(sessionId: number): AppHref | null {
  if (!Number.isInteger(sessionId) || sessionId <= 0) return null;
  return `/session?summary=${sessionId}` as AppHref;
}

/* ------------------------------------------------------------------ the planner schema */

/**
 * The strict structured() schema. Static on purpose (Claude caches compiled schemas); ids are validated afterwards by
 * normalisePlan(). Every property required, additionalProperties false, no anyOf/oneOf, no type arrays, no
 * min/max/length keywords (claude.ts posts it as is).
 */
export const PLANNER_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    say: {
      type: 'string',
      description:
        'What to say back: plain words, one or two short sentences, no markdown or lists. Never claim an action is done (the app reports results) and never ask a yes/no question (the app asks).',
    },
    actions: {
      type: 'array',
      description: 'App actions to run, in order. Empty when only answering or asking a question.',
      items: {
        type: 'object',
        properties: {
          type: { type: 'string', enum: [...ACTION_TYPES] },
          target_id: { type: 'string', description: "An id copied exactly from CONTEXT (e.g. 'saved-12'), or ''." },
          screen: { type: 'string', enum: ['none', ...SCREEN_IDS] },
          text: { type: 'string', description: "Free text the action needs, in their words, or ''." },
          name: { type: 'string', description: "A name to look up when no id in CONTEXT fits, or ''." },
          meal: { type: 'string', enum: ['none', ...ACTION_MEALS] },
          day: { type: 'string', description: "'today', 'yesterday', 'tomorrow', a weekday name, 'YYYY-MM-DD', or ''." },
          from_day: {
            type: 'string',
            description:
              "copy_meals: the day to copy from; log_saved with option usual: the day they had it before; edit_meal and save_meal: the day the logged meal is on (same formats), or ''.",
          },
          amount: { type: 'number', description: 'The main number exactly as spoken, in the spoken unit; -1 if not said. Never guess.' },
          amount2: { type: 'number', description: 'A second spoken number (blood pressure diastolic), else -1.' },
          unit: { type: 'string', enum: ['none', ...ACTION_UNITS] },
          time: { type: 'string', description: "'HH:MM', 24-hour, or ''." },
          on: { type: 'string', enum: ['none', 'on', 'off'] },
          option: { type: 'string', description: "One of the choices listed for this action in the catalogue, or ''." },
          days: { type: 'string', description: "Weekdays exactly as they said them ('weekdays', 'Monday and Thursday', 'every day'), or ''." },
        },
        required: [...WIRE_KEYS],
        additionalProperties: false,
      },
    },
  },
  required: ['say', 'actions'],
  additionalProperties: false,
};

/* ------------------------------------------------------------------ validated plan */

/**
 * One thing to do, AFTER normalisePlan(): sentinels ('' / -1 / 'none') are null, enums and options are checked,
 * target ids are ones the context listed with a prefix this action accepts.
 */
export interface PlannedAction {
  type: ActionType;
  /** An id from the voice context: 'saved-12', 'recipe-3', 'recent-k3x9q', 'lib-41', 'supp-2', 'meal-88', 'plan-5', 'routine-4', 'ex-17', 'tracker-sleep', 'reminder-water'. */
  targetId: string | null;
  screen: ScreenId | null;
  /** Free text (food as said, a correction, the spoken set, shopping items, a reminder label, the coach question). Max 200 chars. */
  text: string | null;
  /** A name to look up when no id fits. Max 200 chars. */
  name: string | null;
  meal: ActionMeal | null;
  /** Raw day words; resolve with resolveDay(). Null = today (gym: the open screen's day, else today). */
  day: string | null;
  /** copy_meals: the source day; log_saved usual: the day they had it before; edit_meal/save_meal: the logged meal's day. */
  fromDay: string | null;
  amount: number | null;
  amount2: number | null;
  unit: ActionUnit | null;
  /** 'HH:MM' as given; parse with parseClock(). */
  time: string | null;
  on: boolean | null;
  /** A value from ACTION_OPTIONS[type], else null. */
  option: string | null;
  /** Weekday words as said ('weekdays', 'monday and thursday'); kept only when they said a day word. parseWeekdays() reads them. */
  days: string | null;
}

/** What the planner returns for one request, after validation. */
export interface PlanResult {
  /** The model's words: shown in full, spoken through forSpeech(). */
  say: string;
  /** In order; at most 5; at most one card action (isCardAction), always last. */
  actions: PlannedAction[];
  /** Sentences the APP adds (never the model), spoken after the outcomes: e.g. "What dose did you take, in milligrams?",
   *  "Tell me the next food after this one.", "I couldn't do part of that." */
  notes: string[];
}

/** What normalisePlan needs besides the raw model output. */
export interface NormaliseContext {
  /** Every target id listed in the voice context this turn. */
  ids: ReadonlySet<string>;
  /** What the person said (doses and insulin units must appear in it). */
  utterance: string;
  /** What is waiting for an answer, if anything. */
  pendingKind: 'food' | 'confirm' | null;
  /**
   * The food name behind each listed recent- id ("recent-1x8k2ab" -> "Oats"), so a re-log counts as "had before" only
   * when a usual word was said next to THAT food ("log my usual oats and 3 eggs" never re-logs the eggs).
   */
  labels?: ReadonlyMap<string, string>;
}

/* ------------------------------------------------------------------ planning */

/** One line of the conversation as the planner sees it. Assistant lines include what was done. */
export interface TurnRecord {
  role: 'user' | 'assistant';
  text: string;
}

/** What is waiting for an answer, in words, so the planner can tell an answer from a new request. */
export interface PendingSummary {
  kind: 'food' | 'confirm';
  /** e.g. "Breakfast card: 2 eggs (100 g), whole-wheat toast (32 g), 236 kcal" or "Delete Porridge from today?" */
  text: string;
}

export interface PlanInput {
  utterance: string;
  /** The speech recogniser's other guesses at the same words, best first (assistantLogic.ts otherReadings filters them). */
  alsoHeard?: string[];
  /** Most recent last; the planner keeps the last 6. */
  history: TurnRecord[];
  /** The route the person is on, e.g. '/log-exercise'. */
  pathname: string;
  pending: PendingSummary | null;
  profile: UserProfile;
  targets: DayTargets;
  /** Display weight unit. */
  unit: 'kg' | 'lb';
  /** The day Today is showing. */
  viewedDay: string;
}

/** Words handled in code without an AI call. */
export type LocalIntent = 'yes' | 'no' | 'undo' | 'stop';

/* ------------------------------------------------------------------ outcomes */

export type ChipKind = 'food' | 'water' | 'body' | 'health' | 'gym' | 'plan' | 'settings' | 'open';

/** A "done" row in the sheet: what happened, with Undo and/or Open where they make sense. */
export interface DoneChip {
  id: string;
  kind: ChipKind;
  /** "Water +500 ml", "Logged 80 kg × 6", "Started Push day" */
  title: string;
  /** "1.25 L today", "2:00 rest started", "6 exercises" */
  detail?: string;
  /**
   * Reverses exactly what was done: deletes only rows it created / restores the exact value it replaced. Resolves
   * `false` when it deliberately did nothing because things changed since (the rest already ran out, the weight was
   * edited by hand…): the controller then says so instead of "Undone", and the chip is not marked undone.
   */
  undo?: () => Promise<boolean | void>;
  /** Set by the controller after the undo ran (the undo is then removed), so it can never run twice. */
  undone?: boolean;
  /** Route to open for more. The controller closes or docks the sheet before pushing it. */
  openHref?: AppHref;
}

/** An estimate waiting for a yes: describeMeal()/fixAnalysis() output (guarded) or a menu/library item. */
export interface PendingFood {
  kind: 'food';
  id: string;
  analysis: AnalysisResult;
  meal: MealCategory;
  /** YYYY-MM-DD */
  day: string;
  /** What the person said (or the item's name), for fixAnalysis() and the transcript. */
  description: string;
  /** Exactly what describeMeal()/fixAnalysis() returned (guards.ts Warning, with itemIndex). Diet-quality warnings are
   *  computed with dietQualityWarnings(analysis.items) when shown or read out, never stored here. */
  guardWarnings: Warning[];
  /** 'ai' for estimates, 'manual' for library items: passed to addMeal and setPendingScan as the review card does. */
  source: 'ai' | 'manual';
  /** Card note, e.g. the library's "Published nutrition information, rounded…" text. */
  notes: string | null;
  /** Set after an error-level warning was read out; a yes in a LATER listening session then saves anyway. */
  errorsAcknowledged: boolean;
  /** Earlier versions of this card, newest last, so "undo" after a fix goes back one. */
  previous: AnalysisResult[];
  /** The turn in which this card was created or last read out. A local yes/no applies only if this is the latest turn. */
  askedTurn: number;
  /** When its question finished playing (Date.now()); 0 until spoken. A yes counts only from a listening session that began after it. */
  promptSpokenAt: number;
}

/** Anything else that needs a yes first (deleting what already existed). Resolves only on a LOCAL yes or a tap. */
export interface PendingConfirm {
  kind: 'confirm';
  id: string;
  /** Asked out loud and shown. Contains no yes/no/undo phrase (hasLocalIntentPhrase is false). */
  question: string;
  /** Runs on yes. */
  run: () => Promise<ActionOutcome>;
  askedTurn: number;
  promptSpokenAt: number;
}

export type Pending = PendingFood | PendingConfirm;

/** The result of carrying out one action. */
export interface ActionOutcome {
  /** False when it could not be done; `say` then explains why in plain words (or asks a short question). */
  ok: boolean;
  /** Spoken after the planner's `say`: facts the planner could not know (the read-back of a logged number, a new
   *  day total, "that's a new best"). One short sentence. For a local yes this is the whole reply. */
  say?: string;
  chip?: DoneChip;
  /** Something new waiting for an answer (food card, delete question). Opens (undocks) the sheet. */
  pending?: Pending;
  /** True when this outcome resolved the pending item (saved, cancelled, handed to the review screen): clear it. */
  clearPending?: boolean;
  /** A route the controller opens after speaking (closing or docking the sheet first). */
  navigate?: AppHref;
  /** The camera or another screen needs the person's hands: close the sheet and stop listening. */
  handOff?: boolean;
  /** The data the app shows changed: the controller refreshes the store and bumps the data version once per turn. */
  changed?: boolean;
  /** A quota/key problem: hands-free switches off. */
  fatal?: boolean;
  /**
   * `say` is the model's own words (the coach's answer), not the app's fixed copy. While something waits for an answer
   * the controller filters it like the planner's: no yes/no question and no yes word of its own.
   */
  modelSay?: boolean;
}

/** What the executor gets from the controller (React state library code cannot reach itself). Re-read before every action. */
export interface ActionEnv {
  profile: UserProfile;
  targets: DayTargets;
  /** Display weight unit. */
  unit: 'kg' | 'lb';
  /** The day Today is showing right now (a getter: it changes during a turn after show_day). */
  getViewedDay: () => string;
  pathname: string;
  /** useApp().refresh: re-reads the viewed day, streak and widgets. The controller calls it once after a turn's last action. */
  refresh: () => Promise<void>;
  /** useApp().setUnit: the only correct way to switch kg/lb. */
  setUnit: (unit: 'kg' | 'lb') => Promise<void>;
  /** useApp().setDay: changes the day Today shows. */
  setDay: (day: string) => void;
  /** useApp().hardcore and setHardcoreMode: the full vitamin and mineral panel on Today (set_nutrient_panel). */
  hardcore?: boolean;
  setHardcoreMode?: (on: boolean) => Promise<void>;
  /**
   * Aborted when the turn is abandoned (stop, close, a newer turn, the app going to the background) or the action runs
   * past the controller's time limit. Pass it to every AI call an action makes (describeMeal, fixAnalysis, askCoach);
   * an aborted call rejects with an error named 'AbortError' (isAbortError in claude.ts).
   */
  signal?: AbortSignal;
  /**
   * Rows this turn's actions created, as 'set:<id>', 'tracker:<id>', 'dose:<id>' and 'meal:<id>'. One Set per turn,
   * shared by every action in it (the controller keeps it on the turn). A delete never picks a row listed here: the
   * card action runs last (normalisePlan), so "delete my last bench set, it was 80 for 8" would otherwise pick the set
   * just written. Creating executors add their new row's key; absent outside a planner turn (a local yes, a tap, tests).
   */
  createdThisTurn?: Set<string>;
  /**
   * What the person said this turn (the planner turn's utterance). Only the log_set route to the cardio logger reads
   * it: normalisePlan can't tell a cardio machine from a hold, so the executor binds that session's minutes to these
   * words (cardioBound 'said'). Absent outside a planner turn; then the check is skipped.
   */
  heard?: string;
}

/* ------------------------------------------------------------------ the conversation */

export type VoicePhase = 'idle' | 'listening' | 'thinking' | 'speaking' | 'paused';

/** One exchange shown in the sheet. */
export interface VoiceTurn {
  id: number;
  role: 'user' | 'assistant';
  text: string;
  chips: DoneChip[];
  /** Typed rather than spoken (typed turns never reopen the mic). */
  typed?: boolean;
}

export interface VoiceModeState {
  open: boolean;
  /** Hands-free with the sheet collapsed into the bar (never while a card or question is waiting). */
  docked: boolean;
  phase: VoicePhase;
  handsFree: boolean;
  voiceReplies: boolean;
  /** The typed input is showing (mic off, unavailable, or the person chose to type). */
  typing: boolean;
  /** What the microphone is hearing right now. */
  liveText: string;
  turns: VoiceTurn[];
  pending: Pending | null;
  /** Increments on every listen start, typed send, close and app background; stale continuations stop. */
  turnId: number;
  /** A one-line notice ("Paused while you use the mic", "The microphone is off for MacroSnap…"). */
  notice: string | null;
  /** No AI key: show the key card instead of listening. */
  needsKey: boolean;
}

export interface VoiceModeModule {
  useVoiceMode(): VoiceModeState;
  /** Call synchronously inside the tap (web needs startVoice inside the gesture). */
  openVoice(opts: { source: 'bubble' | 'shortcut' | 'bar' }): void;
  closeVoice(): void;
  setHandsFree(on: boolean): void;
  tapOrb(): void;
  submitText(text: string): void;
  undoChip(chipId: string): void;
  confirmTap(): void;
  cancelTap(): void;
  editCardTap(): void;
  setVoiceReplies(on: boolean): void;
  /** True while the sheet or the bar is showing. */
  voiceModeActive(): boolean;
}

/* ------------------------------------------------------------------ module surfaces */

/**
 * The exact exports each module provides. Modules end with a compile-time check, e.g.
 *   export const plannerModule = { planTurn, spokenError } satisfies PlannerModule;
 */
export interface PlannerModule {
  /** One structured() call (effort 'low', quick retries), aborted by `signal` (the controller aborts after ~12 s, on stop,
   *  or on a newer turn). Returns normalisePlan()'s result. */
  planTurn(input: PlanInput, signal?: AbortSignal): Promise<PlanResult>;
  /** A short spoken message for an AI/network error. openKeys = offer the key setup screen; fatal = quota or key problem
   *  (hands-free switches off). */
  spokenError(e: unknown): { say: string; openKeys: boolean; fatal: boolean };
}

export interface ActionsModule {
  /** Every type except CONTROLLER_ACTION_TYPES; GYM_ACTION_TYPES are forwarded to executeGymAction. */
  executeAction(action: PlannedAction, env: ActionEnv, pending: Pending | null): Promise<ActionOutcome>;
  /** A local spoken yes or a tap on whatever is waiting. */
  confirmPending(pending: Pending, env: ActionEnv): Promise<ActionOutcome>;
  /** A spoken/tapped no, or the sheet closing with something waiting ("Left the card unsaved."). */
  cancelPending(pending: Pending): ActionOutcome;
  /** Re-estimates the waiting card from a correction; the new card comes back as outcome.pending (old one in `previous`).
   *  `signal`: the actions' AbortSignal (as ActionEnv.signal), passed on to fixAnalysis. */
  fixPendingFood(pending: PendingFood, correction: string, signal?: AbortSignal): Promise<ActionOutcome>;
  /** setPendingScan(...) with the card, then { ok, navigate: APP_ROUTES.review, clearPending: true, handOff: true }. */
  openFullCard(pending: PendingFood): ActionOutcome;
  /** The pending item in words for the planner. */
  summarisePending(pending: Pending): PendingSummary;
  /** The question the app asks out loud for a pending item (contains no yes/no/undo phrase). */
  pendingQuestion(pending: Pending): string;
  /** Warm-up when the sheet opens (USDA file, exercise list). Never throws. */
  prepareActions(): Promise<void>;
}

export interface GymActionsModule {
  executeGymAction(action: PlannedAction, env: ActionEnv): Promise<ActionOutcome>;
  prepareGym(): Promise<void>;
}

/** Speech in (voice.ts / voice.web.ts after the speech builder's changes). */
export type VoiceOwner = 'assistant' | 'screen';
export type VoiceEndReason = 'done' | 'silence' | 'error' | 'preempted';
export type VoiceErrorKind = 'silence' | 'permission' | 'unavailable' | 'other';

export interface VoiceModuleSurface {
  /** A 'screen' start (MicButton, Say your set) always preempts the assistant, which then gets onEnd('', 'preempted').
   *  An 'assistant' start never preempts a 'screen' session: it resolves null. Default owner 'screen'. */
  startVoice(
    cb: {
      onText(spoken: string): void;
      onLevel?(level: number): void;
      onError(message: string, kind?: VoiceErrorKind): void;
      onEnd(spoken: string, reason?: VoiceEndReason): void;
      onReady?(): void;
    },
    opts?: { single?: boolean; owner?: VoiceOwner },
  ): Promise<{ stop(): void; cancel(): void } | null>;
  voiceSupported(): boolean;
  voiceBusy(): VoiceOwner | null;
  /** Called when no session is live any more. Returns an unsubscribe function. */
  onVoiceIdle(cb: () => void): () => void;
  ensureMicPermission(): Promise<boolean>;
}

export interface SpeechModule {
  /** Speaks and resolves when finished, stopped or failed (never rejects). Resolves at once when unavailable. */
  speak(text: string): Promise<void>;
  stopSpeaking(): void;
  isSpeaking(): boolean;
  speechOutAvailable(): boolean;
  /** Web: call synchronously inside the tap that opens voice mode (iOS starts speech only from a gesture). Native: no-op. */
  primeSpeech(): void;
}

export interface KeepAwakeModule {
  /** Wanted until set false; the web module re-acquires its wake lock when the page becomes visible again. */
  setKeepScreenOn(on: boolean): Promise<void>;
}
