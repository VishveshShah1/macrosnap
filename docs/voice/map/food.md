# FOOD LOGGING (map key: food)

_Written 2026-11-25 by a read-only reader of the code, for the Talk to MacroSnap build. Verify details against the source before relying on them._

## Summary

Food logging has exactly one insert path, db.addMeal (src/lib/db.ts:474). It runs ensureMicros and sumItems itself, sets the day column from the timestamp, and returns the new meals.id. Every logger goes through it: the review card, the Saved and Recipes panels, logFoods, copyMeals, logSupplement, autolog and the planner.

**Words to food.** describeMeal (aiFeatures.ts:37) is its own structured() call, with guardAnalysis and USDA matching (matchDescribedItems) already inside. The result goes to the review card (src/app/review.tsx). The card takes new entries only through the single global pending slot (pending.ts); its only route param is editId, for editing. It saves with addMeal({category, title.trim()||'Meal', items, photoUri, source, confidence, timestamp: timestampForDay(pending.day)}), then calls refresh() and navigates to /(tabs), discarding the id. Corrections are fixAnalysis on the card's current items, and the whole card is replaced with the result.

**Exact-number paths log directly:**
- Saved meal: logFoods (same arguments as SavedPanel).
- Recipe: scaleRecipe, then addMeal.
- Library item: libraryItemToFood, then logFoods (as the coach does).
- Supplement: logSupplement.
- Water: addWater, which returns the new total clamped at 0.
- Copy: copyMeals, which returns only a count.

**Refresh and undo.** Every write must be followed by useApp().refresh(). It re-reads the viewed day and the streak, and already calls updateWidget() for the Calories and Gym widgets. No notifications are involved. Undo works per kind:
- An insert: deleteMeal(id), which is a hard delete.
- Water: addWater(day, -applied).
- A delete: re-run addMeal from a getMealById snapshot (it gets a new id).

**Gaps the voice layer must fill:**
- There is no ranked fuzzy matcher; search.ts is boolean only.
- copyMeals returns no ids.
- There is no 'last logged' query.
- getLogDay() is sticky module state, so pass an explicit day.
- The card's save, runFix and setGrams are not exported, so the sheet has to mirror them in its own state.

**Corrections to the brief:** MEAL_CATEGORIES, DAY_SECTIONS and CATEGORY_LABEL are in types.ts. setLogDay and getLogDay are in pending.ts, and there is no logDay export. withDatabaseMacros is in microMatch.ts.

## Functions

### describeMeal — src/lib/aiFeatures.ts:37

```ts
export async function describeMeal(text: string): Promise<DescribedMeal>
// export interface DescribedMeal { result: AnalysisResult; warnings: Warning[]; } (:32-35)
```

**Purpose:** Turns a spoken or typed description into an AnalysisResult. It makes its own structured() call (system DESCRIBE_PROMPT + ITEM_RULES, schema NUTRITION_SCHEMA, toolName 'log_meal'; the prompt is not exported). Then it runs normaliseResult, guardAnalysis, and matchDescribedItems, which takes USDA macros and micros where the top score is at least 0.72 and sets macrosFromUsda. It is the same call the Describe panel makes (add-panels.tsx:39).

**Side effects:** No DB write.
- Makes one AI network call.
- On first use, loadNutrientDb lazily imports the 2.3 MB src/data/usda-foods.json.
- Throws MissingApiKeyError or VisionApiError; speak describeApiError(e).
- The guard runs on the model's numbers BEFORE USDA macros replace them (:45-46).
- The caller must handle result.items.length === 0. The Describe panel throws result.notes || 'No foods found in that description.' (add-panels.tsx:40).

**Undo:** none (nothing persisted)

### fixAnalysis — src/lib/aiFeatures.ts:63

```ts
export async function fixAnalysis(input: {
  title: string;
  items: FoodItem[];
  correction: string;
  photoBase64?: string;
}): Promise<{ result: AnalysisResult; warnings: Warning[] }>
```

**Purpose:** 'Fix this': re-estimates the WHOLE meal from the previous estimate (dish_name plus rounded items) and the person's correction.
- With no photo (the voice case) it uses DESCRIBE_PROMPT + ITEM_RULES (:80, :93).
- The result is guarded.
- It re-matches USDA only if some input item had macrosFromUsda (:101-103).

**Side effects:** No DB write; one AI call. The card's runFix (review.tsx:204-226):
- Passes the CURRENT visible items.
- Treats result.items.length === 0 as an error: result.notes || 'The AI returned no foods. Try wording the correction differently.'
- Otherwise replaces title = result.dish_name and rows = makeRows(result.items) (new baselines), plus confidence, notes and warnings (replaced, not merged).
- Keeps category and When.
- Increments resolveTick so micros are looked up again.
- Shows errors via describeApiError.
- The card only offers the fix when pending.source === 'ai' (:76).

**Undo:** none in the DB. Keep the previous card on a local stack to revert.

### guardAnalysis — src/lib/guards.ts:114

```ts
export function guardAnalysis(result: AnalysisResult): { result: AnalysisResult; warnings: Warning[] }
// export interface Warning { itemIndex: number | null; level: 'warn' | 'error'; message: string; } (:3-7)
```

**Purpose:** Per-item repair (guardItem, :33):
- Clamps negative numbers; sugar can't exceed carbs.
- Replaces kcal with 4P+4C+9F when they differ by more than 25% (warn).
- Errors: more than 9.5 kcal/g, more than 2500 g, more than 3000 kcal.
- Keeps usda_query, micros, microSource, usda_parts and macrosFromUsda.
- Error if there are 0 items; warn if confidence is below 0.5; confidence is clamped to 0–1.

**Side effects:** Pure. describeMeal and fixAnalysis already call it. Call it yourself only for AI output built some other way, and run normaliseResult (visionPrompt.ts:128) first. Two message texts say 'photo' (:128, :137): rephrase them for speech.

**Undo:** none

### dietQualityWarnings — src/lib/guards.ts:151

```ts
export function dietQualityWarnings(items: FoodItem[]): Warning[]
```

**Purpose:** Per-entry flags:
- Sugar of 25 g or more (error at 40 g).
- Sodium of 1200 mg or more (error at 2000 mg).
- Ultra-processed items.
- Refined carbs.
The card recomputes them live (review.tsx:125) and merges them with the guard warnings, errors first (:256-257).

**Side effects:** Pure. Error-level warnings do NOT block Save on the card; only items.length === 0 does (review.tsx:229, :450).

**Undo:** none

### ReviewScreen.save (reference implementation, not exported) — src/app/review.tsx:228

```ts
const save = async (alsoSaveAsMeal: boolean) => { … }
// route params: const params = useLocalSearchParams<{ editId?: string }>(); (:52)
```

**Purpose:** The card's save.
- New entry: addMeal({ category, title: title.trim() || 'Meal', items, photoUri, source: pending?.source ?? 'manual', confidence, timestamp: whenTouched ? when : pending?.day ? timestampForDay(pending.day) : undefined }) (:235-244).
- Edit (editId): updateMeal(editId, { category, title, items, timestamp: whenTouched ? when : undefined }) (:233).
- 'Save, and keep as a reusable meal' also calls saveMeal(title.trim() || 'Meal', items, category) (:246).

**Side effects:** - Afterwards it runs clearPendingScan(), awaits refresh(), calls router.dismissAll() if possible, then router.replace('/(tabs)') (:247-250). It discards addMeal's id.
- New entries reach the card ONLY through getPendingScan() (:56; initial state :58-69).
- Saved items are rows.map(r => r.item) after the display resolve (:100-120).
- The voice sheet should use the same addMeal arguments, keep the id, and not navigate.

**Undo:** deleteMeal(id), then refresh(). Also deleteSavedMeal(savedId) if the meal was kept as reusable.

### ReviewScreen.setGrams (reference, not exported) — src/app/review.tsx:152

```ts
const setGrams = (uid: string, raw: string) => { … }
```

**Purpose:** Deterministic portion edit: item = { ...scaleItem(row.baseline, grams / row.baseline.estimated_grams), name: row.item.name, estimated_grams: grams }. It always scales from the untouched baseline, so macros and micros scale together.

**Side effects:** State only. The baseline is the item as returned by describeMeal or fixAnalysis, after the display resolve.

**Undo:** Re-apply with the previous grams, scaling from the baseline.

### resolveWithIndex + loadNutrientDb (the card's display resolve) — src/lib/microMatch.ts:128

```ts
export function resolveWithIndex(index: NutrientIndex, item: FoodItem): FoodItem
// export function loadNutrientDb(): Promise<NutrientIndex> (src/lib/nutrientDb.ts:237)
```

**Purpose:** The card runs this on mount and after a fix, for rows without microSource (review.tsx:100-120), so it can show the USDA source before saving.
- usda_parts: summed part micros.
- Legacy micros: tagged {kind:'estimate'}.
- usda_query: attachFood when the top score is at least AUTO_MATCH_SCORE (0.72).

**Side effects:** Pure, after the lazy JSON import. Saved data is the same without it, because addMeal re-runs it through ensureMicros. It only matters for display and for gram-edit baselines.

**Undo:** none

### matchDescribedItems — src/lib/microMatch.ts:108

```ts
export async function matchDescribedItems(items: FoodItem[]): Promise<FoodItem[]>
```

**Purpose:** For foods described in words: attachFood(…, {replacePotassium: true}) plus withDatabaseMacros when the top USDA match scores at least 0.72. Weaker matches keep the model's macros and their usda_query.

**Side effects:** Pure. Never throws: returns its input if the database fails to load. describeMeal and fixAnalysis already call it.

**Undo:** none

### withDatabaseMacros — src/lib/microMatch.ts:85

```ts
export function withDatabaseMacros(item: FoodItem, food: DbFood): FoodItem
```

**Purpose:** Replaces kcal, P, C and F (and sugar and sodium when present) with the USDA per-100 g values times grams, and sets macrosFromUsda. The card's pickMatch applies attachFood plus this when item.macrosFromUsda is set (review.tsx:179-192). The brief lists it under aiFeatures.ts; it lives here.

**Side effects:** Pure.

**Undo:** none

### ensureMicros — src/lib/microMatch.ts:161

```ts
export async function ensureMicros(items: FoodItem[]): Promise<FoodItem[]>
```

**Purpose:** Fills in micros wherever a hint allows: usda_parts, usda_query, or legacy micros without a microSource.

**Side effects:** Runs inside addMeal (db.ts:478), updateMeal (:517) and saveMeal (:757), so every voice insert gets it automatically. Never throws. Never bypass it with raw SQL inserts.

**Undo:** none

### timestampForDay — src/lib/logging.ts:13

```ts
export function timestampForDay(day: string): number
```

**Purpose:** If day === dayKey(), returns Date.now(); otherwise returns that YYYY-MM-DD at the current clock time. Every new food log must pass this (AGENTS.md).

**Side effects:** Pure. Evaluate it at confirm time: the card computes it inside save(), not when the card opened. addMeal derives the day column from this timestamp (db.ts:488).

**Undo:** none

### addMeal — src/lib/db.ts:474

```ts
export async function addMeal(meal: NewMeal): Promise<number>
// export interface NewMeal { category: MealCategory; title: string; items: FoodItem[]; photoUri?: string | null; source: EntrySource; confidence?: number | null; timestamp?: number; } (:464-472)
```

**Purpose:** The single meal insert. Returns the new meals.id (lastInsertRowId).

**Side effects:** Runs ensureMicros(items), then totals = sumItems(items), then INSERT with day = dayKey(new Date(timestamp ?? Date.now())). The caller must then await useApp().refresh() for Today and the widgets. No notifications. Health Connect Nutrition picks it up on the next autoSync.

**Undo:** await deleteMeal(id); await refresh();

### logFoods — src/lib/logging.ts:50

```ts
export async function logFoods(day: string, category: MealCategory, title: string, items: FoodItem[]): Promise<number>
```

**Purpose:** Calls addMeal({ category, title, items, source: 'manual', photoUri: null, confidence: null, timestamp: timestampForDay(day) }). These are the same arguments as SavedPanel.logIt (search.tsx:372-380). Also used by RecentPanel (add-panels.tsx:178), coach suggestions (coach.tsx:218) and autolog.

**Side effects:** Same as addMeal. Returns the id.

**Undo:** deleteMeal(id), then refresh().

### deleteMeal — src/lib/db.ts:587

```ts
export async function deleteMeal(id: number): Promise<void>
```

**Purpose:** Hard DELETE FROM meals WHERE id = ? (:589). Today calls it after confirmDestructive (index.tsx:156-161). Undo buttons call it with no confirm (today-cards.tsx:190-194).

**Side effects:** No soft delete or trash. plan_entries.logged_id (planner.ts:74) and autolog lastRunMealIds are not cleaned up. Call refresh() afterwards.

**Undo:** Snapshot first, with getMealById(id) or the MealEntry already loaded. Then addMeal({ category, title, items, photoUri, source, confidence, timestamp }). This creates a NEW id and recomputes totals from the items.

### getMealById — src/lib/db.ts:581

```ts
export async function getMealById(id: number): Promise<MealEntry | null>
```

**Purpose:** Fetches one entry. Use it to snapshot before a delete; the card's edit mode also uses it (review.tsx:82).

**Side effects:** Read-only.

**Undo:** none

### getMealsForDay — src/lib/db.ts:592

```ts
export async function getMealsForDay(day: string): Promise<MealEntry[]>
```

**Purpose:** All entries on a day, ORDER BY timestamp ASC. That is eaten time, not insertion order, and it includes 'supplements' rows. Use it for 'last meal today', copy previews and before/after id diffs.

**Side effects:** Read-only.

**Undo:** none

### getDayLog — src/lib/db.ts:611

```ts
export async function getDayLog(day: string): Promise<DayLog>
// DayLog { day: string; entries: MealEntry[]; totals: Totals; waterMl: number; burnedCalories: number } (types.ts:146)
```

**Purpose:** What refresh() loads into useApp().log. Use it for spoken totals after an action.

**Side effects:** Read-only.

**Undo:** none

### updateMeal — src/lib/db.ts:511

```ts
export async function updateMeal(
  id: number,
  meal: { category: MealCategory; title: string; items: FoodItem[]; timestamp?: number },
): Promise<void>
```

**Purpose:** Rewrites an existing entry in place; the card uses it in edit mode. The listed tasks don't need it; it would serve 'move that to dinner'.

**Side effects:** Runs ensureMicros and recomputes totals. Passing a timestamp also moves the entry to that day. Call refresh() afterwards.

**Undo:** updateMeal(id, previous {category, title, items, timestamp}), taken from a getMealById snapshot.

### saveMeal (+ deleteSavedMeal) — src/lib/db.ts:751

```ts
export async function saveMeal(
  name: string,
  items: FoodItem[],
  defaultCategory: MealCategory = 'snack',
): Promise<number>
// export async function deleteSavedMeal(id: number): Promise<void> (:797)
```

**Purpose:** The card's 'Save, and keep as a reusable meal' (review.tsx:246). Inserts into the favorites table.

**Side effects:** Runs ensureMicros. Returns the id, which the card discards. Today needs no refresh for it.

**Undo:** deleteSavedMeal(id)

### getSavedMeals — src/lib/db.ts:779

```ts
export async function getSavedMeals(): Promise<SavedMeal[]>
// SavedMeal { id: number; name: string; items: FoodItem[]; defaultCategory: MealCategory; createdAt: number } (types.ts:159), ORDER BY title ASC
```

**Purpose:** Candidates for 'log my <saved meal>'.

**Side effects:** Read-only. defaultCategory is 'snack' for rows saved before the column existed (db.ts:304).

**Undo:** none

### getRecipes — src/lib/db.ts:834

```ts
export async function getRecipes(): Promise<Recipe[]>
// Recipe { id: number; name: string; servings: number; items: FoodItem[]; notes?: string; createdAt: number } (types.ts:172), ORDER BY name ASC
```

**Purpose:** Recipe candidates. items hold the WHOLE dish; servings is the yield.

**Side effects:** Read-only.

**Undo:** none

### scaleRecipe — src/lib/db.ts:863

```ts
export function scaleRecipe(recipe: Recipe, servingsEaten: number): FoodItem[]
```

**Purpose:** Applies factor = servingsEaten / recipe.servings (1 if servings ≤ 0) to every item with scaleItem, micros included.

**Side effects:** Pure. Validate n first (search.tsx:491: Number.isFinite(n) && n > 0).

**Undo:** none

### copyMeals — src/lib/logging.ts:57

```ts
export async function copyMeals(fromDay: string, toDay: string, category?: MealCategory): Promise<number>
```

**Purpose:** Copies every meal from fromDay (or one section) onto toDay through addMeal, keeping category, title, items, photoUri, source and confidence, with timestamp timestampForDay(toDay). RecentPanel calls copyMeals(addDays(day, -1), day) (add-panels.tsx:185-190).

**Side effects:** Returns a COUNT only, not ids.
- Every copy lands at the current clock time.
- A whole-day copy includes 'supplements' rows.
- It is not idempotent.
Call refresh() afterwards.

**Undo:** No ids are returned. Diff getMealsForDay(toDay) ids before and after (or loop over addMeal yourself, collecting ids), then deleteMeal each and refresh().

### getRecentFoods — src/lib/logging.ts:29

```ts
export async function getRecentFoods(limit = 40): Promise<RecentFood[]>
// RecentFood { item: FoodItem; lastDay: string; timesLogged: number } (:22)
```

**Purpose:** Distinct items, keyed by lower(name) and rounded grams, from the last 200 meals ordered by timestamp DESC. RecentPanel re-logs one with logFoods(day, category, f.item.name, [f.item]). An optional candidate source for 'the same X as yesterday'. (Batch 1, 2026-11-28: a second argument `{ skipSupplements: true }` leaves out the supplements category and source 'supplement'; the voice CONTEXT and the usual re-log read it that way.)

**Side effects:** Read-only.

**Undo:** none

### addWater (+ getWater) — src/lib/db.ts:644

```ts
export async function addWater(day: string, deltaMl: number): Promise<number>
// export async function getWater(day: string): Promise<number> (:638)
```

**Purpose:** Adds ml to a day's row, or removes it with a negative delta. Returns the NEW total, clamped at 0 or more (:647).

**Side effects:** Upserts water(day, ml). Today's water card reads useApp().log.waterMl, so call refresh(). Today's +/- buttons use the viewed day (index.tsx:164); the Log-water shortcut uses dayKey() (index.tsx:96).

**Undo:** Capture before = await getWater(day) first. Undo with addWater(day, -(returnedTotal - before)), then refresh(). The shortcut's undo is addWater(dayKey(), -waterAdded) (index.tsx:250-255).

### getWaterCupMl — src/lib/targets.ts:260

```ts
export const getWaterCupMl = () => getNumberPref(KEY_WATER_CUP, 250);  // Promise<number>
```

**Purpose:** The user's cup size in ml (default 250). This is what 'a glass of water' means; the shortcut adds it (index.tsx:95). The goal is getWaterGoalMl(defaultWaterGoalMl(profile.sex, profile.age)) (:258 / :250).

**Side effects:** Read-only.

**Undo:** none

### ALL_LIBRARY_ITEMS — src/lib/foodLibrary.ts:362

```ts
export const ALL_LIBRARY_ITEMS: { source: FoodSource; item: LibraryItem }[] = FOOD_SOURCES.flatMap(…)
```

**Purpose:** 166 foods counted per unit: 'Everyday basics' plus 12 chains (McDonald's, Tim Hortons, Subway, A&W, Wendy's, Burger King, KFC, Taco Bell, Starbucks, Mary Brown's, Booster Juice, Pizza Hut). LibraryItem { name; unit; grams; calories; protein_g; carbs_g; fat_g; sugar_g; sodium_mg; potassium_mg (0 = unpublished); processing; refined_carbs; estimated?; usdaParts? } (:16).

**Side effects:** Static; usdaParts are attached at module load (:357-359).
- Two names repeat across chains: 'Fries, medium' (McDonald's, Wendy's, Mary Brown's) and 'Fries, small' (McDonald's, Mary Brown's). Match on `${source.name} ${item.name}`, as MenusPanel does (menus-panel.tsx:36).
- Rows with estimated: true are educated guesses.

**Undo:** none

### libraryItemToFood — src/lib/foodLibrary.ts:336

```ts
export function libraryItemToFood(item: LibraryItem, count: number): FoodItem
```

**Purpose:** Turns a library entry times count into a FoodItem: grams, kcal, macros, sugar, sodium and potassium scaled, and usda_parts carried so micros resolve on save. Name: count === 1 ? item.name : `${count} × ${item.name}`.

**Side effects:** Pure. count ≤ 0 gives one unit's numbers but still uses the raw count in the name (:337-340), so validate count > 0. The UI clamps counts to 0.5–20 in 0.5 steps (menus-panel.tsx:82, :94).

**Undo:** none

### libraryItemByLoggedName — src/lib/foodLibrary.ts:371

```ts
export function libraryItemByLoggedName(name: string): { item: LibraryItem; count: number } | null
```

**Purpose:** Reverse lookup from a logged item name ('2 × Large egg') to its library row. Returns null when the name is ambiguous ('Fries, medium').

**Side effects:** Pure.

**Undo:** none

### matchesSearch (+ normalizeForSearch) — src/lib/search.ts:27

```ts
export function matchesSearch(haystack: string, query: string): boolean
// export function normalizeForSearch(value: string): string (:9)
```

**Purpose:** The app's only local name matcher. Every normalised query token must be a substring of the haystack; failing that, the separator-free strings are compared. Used by MenusPanel, the planner and the exercise pickers.

**Side effects:** Returns a boolean only: no ranking, stemming or stop words. Spoken filler ('from', 'my', 'please') makes it fail. Use it as a filter, not a ranker.

**Undo:** none

### tokenize — src/lib/nutrientDb.ts:82

```ts
export function tokenize(text: string): string[]
```

**Purpose:** Lowercases, turns & into 'and', strips apostrophes, splits on non-alphanumerics, drops stop words (and, or, of, the, a, an, in, for, to, on, at, from, style, type), and stems plurals and 'fried'. The best existing building block for a token-overlap fuzzy ranker.

**Side effects:** Pure.

**Undo:** none

### suggestionOptions — src/lib/coach.ts:227

```ts
export async function suggestionOptions(): Promise<Map<string, OptionSource>>
// export interface OptionSource { option: SuggestOption; items: FoodItem[]; title: string; } (:219)
```

**Purpose:** The existing id scheme for real options:
- saved-<id>: the saved items.
- recipe-<id>: scaleRecipe(r, 1), titled '<name> (1 serving)'.
- lib-<index into ALL_LIBRARY_ITEMS>: libraryItemToFood(item, 1), titled '<chain> <item>' for restaurants.
Each option carries a label and kcal/P/C/F per serving. Supplements are not included.
(Batch 1, 2026-11-28: the voice CONTEXT also lists recent-<id> for its "Recent foods" table, a separate scheme that this function does not have: `recentFoodId(name, grams)` in assistantLogic.ts, a hash of lower(name) and rounded grams, so an id stays stable across turns. Only log_saved with option usual takes it; plan_meal keeps saved-/recipe-/lib-.)

**Side effects:** Reads saved meals and recipes. The coach logs a built suggestion directly with logFoods(dayKey(), guessCategory(), title, items) (coach.tsx:217-221). It scales count ≠ 1 as { ...scaleItem(it, count), name: `${count} × ${it.name}` } (coach.tsx:205).

**Undo:** none

### getSupplements — src/lib/supplements.ts:123

```ts
export async function getSupplements(): Promise<Supplement[]>
// export interface Supplement { id: number; name: string; serving: string; item: FoodItem; daily: boolean; } (:23-32)
```

**Purpose:** Saved supplements, ORDER BY name COLLATE NOCASE. These are the candidates for 'log my vitamin D'.

**Side effects:** Read-only.

**Undo:** none

### logSupplement — src/lib/supplements.ts:158

```ts
export async function logSupplement(s: Supplement, day: string, servings = 1): Promise<number>
```

**Purpose:** Calls addMeal({ category: 'supplements', title: servings === 1 ? s.name : `${s.name} ×${servings}`, items: [{ ...scaled, name: s.name }], source: 'supplement', photoUri: null, confidence: null, timestamp: timestampForDay(day) }) and returns the id. The screen's 'Took it' is logSupplement(s, day), then load() and refresh() (supplements.tsx:81-86).

**Side effects:** Call refresh() afterwards. With servings ≠ 1 the title isn't s.name, which defeats the daily-autolog title check (supplements.ts:193-195). It does not run supplementWarnings.

**Undo:** deleteMeal(id), then refresh(). This is the screen's remove action (supplements.tsx:136-140).

### supplementWarnings — src/lib/supplements.ts:275

```ts
export function supplementWarnings(items: FoodItem[], age: number): SupplementWarning[]
```

**Purpose:** Checks the day's supplement items against the supplement-only upper limits by life stage (magnesium 350 mg, niacin, folic acid, vitamin E, retinol). The screen shows w.message banners (supplements.tsx:79).

**Side effects:** Pure.

**Undo:** none

### setPendingScan / getPendingScan / clearPendingScan — src/lib/pending.ts:42

```ts
export function setPendingScan(scan: PendingScan): void
// export function getPendingScan(): PendingScan | null (:46); export function clearPendingScan(): void (:50)
// export interface PendingScan { title: string; items: FoodItem[]; photoUri: string | null; confidence: number | null; source: 'ai' | 'barcode' | 'usda' | 'manual'; category: MealCategory; warnings: Warning[]; notes?: string; day?: string; } (:12-23)
```

**Purpose:** The single global hand-off slot from a capture screen to /review; router params can't carry an analysis. setPendingScan stamps day = scan.day ?? getLogDay() (:43). fromAnalysis (:54) builds one from a photo scan.

**Side effects:** Module state with one slot (:25). For voice, keep the card in the sheet's own state. Use setPendingScan({ ...card, day }) followed by router.push('/review') only for an 'edit on the full card' hand-off. The AI bubble is hidden on /review (ai-bubble.tsx:18).

**Undo:** clearPendingScan()

### setLogDay / getLogDay — src/lib/pending.ts:34

```ts
export function setLogDay(day: string | null): void
// export function getLogDay(): string (:38)  → logDay ?? dayKey()
```

**Purpose:** The sticky 'day the Add screen logs into'. The Add screen sets it on focus (search.tsx:72-76), and only the Scan tab resets it (scan.tsx:49). The brief says these are in logging.ts; they're here, and there is no logDay export.

**Side effects:** It may hold a stale past or future day when voice runs. Voice should pass an explicit day and never call setLogDay.

**Undo:** none

### useApp().refresh — src/lib/store.tsx:99

```ts
refresh: () => Promise<void>;  // AppState (:38)
const refresh = useCallback(async () => { … }, [day]);
export function useApp(): AppState (:167)
```

**Purpose:** Call after every write. It runs Promise.all([getDayLog(day), getStreak()]), sets the log and streak, then calls void updateWidget(). Today renders useApp().log, so the screen under the sheet updates immediately.

**Side effects:** - It re-reads the VIEWED day (useApp().day, moved by Today's arrows), not the day just logged to.
- updateWidget re-renders the Calories and Gym widgets from today's data (widget/update.tsx:10-18, widget/summary.ts:9; a no-op on web). No separate widget call is needed.
- Its identity changes with the day, so a hands-free loop must call the latest one (keep it in a ref).
- An overlay never fires useFocusEffect.
- refreshAll is only needed after profile changes.

**Undo:** none

### guessCategory / dayKey / addDays / prettyDay — src/lib/day.ts:33

```ts
export function guessCategory(d: Date = new Date()): 'breakfast' | 'lunch' | 'dinner' | 'snack'
// export function dayKey(d: Date = new Date()): string (:3); export function addDays(key: string, delta: number): string (:10); export function prettyDay(key: string): string (:21)
```

**Purpose:** - guessCategory: the default category used by Add, scan and the coach. Before 11:00 breakfast, before 15:00 lunch, before 21:00 dinner, otherwise snack; never 'uncategorized'.
- dayKey / addDays: local-calendar YYYY-MM-DD keys.
- prettyDay: 'Today', 'Yesterday' or 'Tue, Nov 25', for speech.

**Side effects:** Pure.

**Undo:** none

### describeApiError — src/lib/vision.ts:81

```ts
export function describeApiError(error: unknown): string
```

**Purpose:** User-facing text for any AI failure (missing key, 401/403, 429, 529, 5xx). Speak this.

**Side effects:** Pure.

**Undo:** none

### MealCategory / MEAL_CATEGORIES / DAY_SECTIONS / CATEGORY_LABEL / EntrySource — src/lib/types.ts:4

```ts
export type MealCategory = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'uncategorized' | 'supplements'; (:1)
export const MEAL_CATEGORIES: MealCategory[] = ['breakfast','lunch','dinner','snack','uncategorized']; (:4)
export const DAY_SECTIONS: MealCategory[] = [...MEAL_CATEGORIES, 'supplements']; (:13)
export const CATEGORY_LABEL: Record<MealCategory, string> (:15)
export type EntrySource = 'ai' | 'barcode' | 'usda' | 'manual' | 'supplement'; (:26)
```

**Purpose:** Food pickers offer MEAL_CATEGORIES only; 'supplements' is reserved for logSupplement; Today renders DAY_SECTIONS. CATEGORY_LABEL gives the spoken names ('Snacks' for snack). The brief says nutrition.ts; these are in types.ts.

**Side effects:** Static.

**Undo:** none

### FoodItem / AnalysisResult / MealEntry — src/lib/types.ts:35

```ts
export interface FoodItem { name: string; estimated_grams: number; calories: number; protein_g: number; carbs_g: number; fat_g: number; sugar_g?: number; sodium_mg?: number; potassium_mg?: number; processing?: ProcessingLevel; refined_carbs?: boolean; micros?: Partial<Record<import('./micros').MicroKey, number>>; microSource?: MicroSource; usda_query?: string; usda_parts?: [number, number, number?][]; macrosFromUsda?: boolean; supplement?: { folicAcidUg?: number; preformedVitaminAUg?: number }; }
// export interface AnalysisResult { dish_name: string; confidence: number; items: FoodItem[]; notes?: string; } (:98)
// export interface MealEntry { id: number; timestamp: number; day: string; category: MealCategory; photoUri: string | null; title: string; items: FoodItem[]; totals: Totals; source: EntrySource; confidence: number | null; } (:105)
```

**Purpose:** The shapes the voice card holds and saves. Mass is grams (estimated_grams). A missing micros key means 'not measured', never 0.

**Side effects:** Anything that copies or rebuilds an item must carry micros, microSource, usda_query and usda_parts. Use scaleItem for portions.

**Undo:** none

### scaleItem (+ sumItems) — src/lib/nutrition.ts:249

```ts
export function scaleItem(item: FoodItem, factor: number): FoodItem
// export function sumItems(items: FoodItem[]): Totals (:205)
```

**Purpose:** scaleItem is the only allowed portion scaler: grams, kcal, P/C/F, sugar, sodium, potassium and every micro, with the USDA hints kept. sumItems gives the card's totals and the totals addMeal stores.

**Side effects:** Pure.

**Undo:** none

## Sequences

### (a) 'two eggs and toast for breakfast': describeMeal and guard, a card inside the voice sheet, a spoken yes saves exactly as review.tsx does, then undo

1. When the sheet opens: void loadNutrientDb(). It lazily imports a 2.3 MB file, and describeMeal and the display resolve both need it.
2. The intent call returns something like {type:'describe_food', text:'two eggs and toast', category:'breakfast', day:''}.
- category = MEAL_CATEGORIES.includes(c) ? c : guessCategory().
- day = the spoken day resolved with addDays(dayKey(), n), else dayKey().
- Reject days after addDays(dayKey(), 30), the card's limit (review.tsx:481).
- Never use getLogDay().
3. try { const { result, warnings } = await describeMeal(text); } catch (e) { say(describeApiError(e)); return; }
guardAnalysis and matchDescribedItems have already run inside (aiFeatures.ts:45-46).
4. if (result.items.length === 0) { say(result.notes || 'No foods found in that description.'); return; } (add-panels.tsx:40)
5. card = { title: result.dish_name, items: result.items, baselines: result.items, photoUri: null, confidence: result.confidence, source: 'ai', category, warnings, notes: result.notes, day }. These are the fields the Describe panel puts in setPendingScan (add-panels.tsx:41-51). Keep them in sheet state, not the global slot.
6. Display resolve, as in review.tsx:100-120: const idx = await loadNutrientDb(); then map card.items and card.baselines with i => i.microSource ? i : resolveWithIndex(idx, i). Saved data doesn't depend on this, because addMeal re-runs it, but it shows the USDA source and gives gram edits a resolved baseline.
7. Render the card:
- totals = sumItems(card.items): kcal, protein, carbs, fat, sugar, sodium, potassium.
- Per item: name, grams, kcal·P·C·F, and optionally <MicroMatch item onPick onClear/> (components/micro-match.tsx:18).
- Banners from [...card.warnings, ...dietQualityWarnings(card.items)], level 'error' first, then 'warn' (review.tsx:256-257), plus confidence % and notes.
Speak the dish name, total kcal and protein, and any error-level message (rephrase 'photo'). Ask 'Log it?'.
8. On a spoken 'yes' while this card is visible and card.items.length > 0 (the card's Save is disabled at 0, review.tsx:229/450):
const id = await addMeal({ category: card.category, title: card.title.trim() || 'Meal', items: card.items, photoUri: null, source: 'ai', confidence: card.confidence, timestamp: timestampForDay(card.day) });
This mirrors review.tsx:235-244 with When untouched. timestampForDay is evaluated now, so it is Date.now() for today. addMeal runs ensureMicros and sumItems and takes the day from the timestamp.
9. If the user also says 'save it as a meal': const savedId = await saveMeal(card.title.trim() || 'Meal', card.items, card.category); (review.tsx:246)
10. await refresh() from useApp(). It re-reads the viewed day and streak and calls updateWidget() for both widgets; no other widget or notification call is needed. Do NOT navigate (the card does dismissAll + replace('/(tabs)'), review.tsx:249-250). Drop the card. Call clearPendingScan() only if a full-card hand-off used the global slot.
11. Speak 'Logged <title>, <round kcal> kcal to <CATEGORY_LABEL[category]>', adding prettyDay(day) when it isn't today. Push an undo entry {kind:'meal', id, savedId?}.
12. Undo: await deleteMeal(id); if (savedId) await deleteSavedMeal(savedId); await refresh();
This is the same as the AutologBanner undo (today-cards.tsx:190-194).
13. 'No' or 'cancel' while the card is visible: drop the card; nothing was written. The card's own Discard is clearPendingScan(); router.back() (review.tsx:460-467).

### (b) Correction 'make it three eggs' on the pending card, through fixAnalysis

1. Only while an unsaved card with source 'ai' is visible. The card's rule is canFix = !isEditing && pending.source === 'ai' (review.tsx:76). Otherwise treat it as a new describe, or ask.
2. history.push({ ...card }). Items arrays are replaced, never mutated, so a shallow copy is enough. Nothing is in the DB yet.
3. const { result, warnings } = await fixAnalysis({ title: card.title, items: card.items, correction: utterance.trim(), photoBase64: undefined });
- review.tsx:211 passes the CURRENT items, after any gram edits.
- With no photo it uses DESCRIBE_PROMPT + ITEM_RULES, and the result is guarded.
- USDA is re-matched only if an input item had macrosFromUsda (aiFeatures.ts:101).
4. If result.items.length === 0, treat it as a failure: say(result.notes || 'The AI returned no foods. Try wording the correction differently.') and keep the old card (review.tsx:212). In catch(e): say(describeApiError(e)) (review.tsx:222).
5. Replace the card wholesale, as review.tsx:213-220 does:
- card.title = result.dish_name
- card.items = card.baselines = result.items
- card.confidence = result.confidence
- card.notes = result.notes
- card.warnings = warnings (replace, don't merge)
Keep card.category, card.day and source 'ai'. Re-run the display resolve (the card's resolveTick).
6. Re-render and speak the new totals plus result.notes (what changed), then ask again. Saving still needs a fresh spoken 'yes', which goes through (a) step 8.
7. Pure gram changes ('make the rice 200 grams') can mirror setGrams instead (review.tsx:152-170): item = { ...scaleItem(baseline, g / baseline.estimated_grams), name: item.name, estimated_grams: g }. Always scale from the baseline, never from an already-edited item.
8. To revert a correction: card = history.pop().

### (c) Log a saved meal, a recipe (n servings), or a library or restaurant item by spoken name, with fuzzy candidates

1. Gather candidates:
- getSavedMeals(): {id, name, items, defaultCategory}.
- getRecipes(): {id, name, servings, items for the whole dish}.
- ALL_LIBRARY_ITEMS: {source, item}, labelled `${source.name} ${item.name}`. The chain is needed because 'Fries, medium' exists at 3 chains and 'Fries, small' at 2.
- Or suggestionOptions() (coach.ts:227), which already builds saved-<id>, recipe-<id> and lib-<index> with labels and kcal per serving.
2. Resolve the name, one of two ways:
- The intent call picks an id from an id | label list you send (the codebase's real-option-id pattern, aiFeatures.ts:364), and you validate it with options.get(id).
- Or rank app-side by token overlap of tokenize(query) against tokenize(label) (nutrientDb.ts:82), using matchesSearch (search.ts:27) only as a filter.
One clear winner: log it. Two or three close: read them out and wait. None: say so and offer to describe it instead (a).
3. category = spoken, else meal.defaultCategory for a saved meal, else guessCategory(). day = spoken, else dayKey(). n or count must be finite and > 0 (the recipe check at search.tsx:491).
4. Saved meal: items = n === 1 ? meal.items : meal.items.map(it => ({ ...scaleItem(it, n), name: `${n} × ${it.name}` })) (the coach.tsx:205 pattern). Then const id = await logFoods(day, category, meal.name, items).
These are SavedPanel.logIt's addMeal arguments (search.tsx:372-380): source 'manual', photoUri null, confidence null, timestamp timestampForDay(day).
5. Recipe: const items = scaleRecipe(recipe, n); const id = await addMeal({ category, title: n === 1 ? recipe.name : `${recipe.name} (${n} servings)`, items, source: 'manual', photoUri: null, confidence: null, timestamp: timestampForDay(day) }); (search.tsx:492-501)
6. Library item: const food = libraryItemToFood(item, count); const id = await logFoods(day, category, count === 1 ? item.name : `${count} × ${item.name}`, [food]);
The title follows MenusPanel (menus-panel.tsx:44); the direct log follows coach.tsx:218. The Add screen sends these through /review instead, but the numbers are published, not AI. Say 'estimated' when item.estimated is set.
7. await refresh() for Today and the widgets. Speak 'Logged <title>, <round(sumItems(items).calories)> kcal'. Push an undo entry {kind:'meal', id}.
8. Undo: await deleteMeal(id); await refresh();

### (d) Copy yesterday's breakfast (or the whole day) to today

1. from = addDays(dayKey(), -1); to = dayKey(); category = 'breakfast', or undefined for the whole day.
2. Preview: const src = (await getMealsForDay(from)).filter(m => !category || m.category === category). If it's empty, say 'Nothing was logged yesterday' (RecentPanel's wording, add-panels.tsx:189). For a whole day, think about leaving out 'supplements' rows: copyMeals copies them, and today's daily supplements may already be auto-logged.
3. const before = new Set((await getMealsForDay(to)).map(m => m.id));
4. const n = await copyMeals(from, to, category); (logging.ts:57)
Each copy is an addMeal with the original category, title, items, photoUri, source and confidence, and timestamp timestampForDay(to). That is the current clock time, not the original meal time.
5. const addedIds = (await getMealsForDay(to)).filter(m => !before.has(m.id)).map(m => m.id);
copyMeals returns only a count. Alternatively, loop over addMeal yourself with the same arguments to collect ids (and skip 'supplements' if wanted).
6. await refresh(). Speak 'Copied n meal(s), X kcal', where X sums the source totals.calories. Push an undo entry {kind:'meals', ids: addedIds}.
7. Undo: for (const id of addedIds) await deleteMeal(id); await refresh();

### (e) Delete the last logged meal with a spoken confirm, undo that delete, and undo a just-logged meal

1. Pick the target; no helper exists.
1. The last id this voice session logged.
2. Otherwise the latest by eaten time today: (await getMealsForDay(dayKey())).filter(m => m.category !== 'supplements').at(-1). The list is ORDER BY timestamp ASC (db.ts:595).
'Most recently entered' would need (await appDb()).getFirstAsync<{ id: number }>('SELECT id FROM meals ORDER BY id DESC LIMIT 1') and then getMealById. If nothing is found, say there's nothing to delete.
2. Ask 'Delete <m.title>, <Math.round(m.totals.calories)> kcal at <time> on <prettyDay(m.day)>?' and set awaitingConfirm = { kind: 'delete', meal: m }. Only an explicit yes on the next utterance goes ahead; anything else cancels. Don't use confirmDestructive, which uses Alert or window.confirm (confirm.ts:11-27).
3. On yes: const snapshot = (await getMealById(m.id)) ?? m; await deleteMeal(m.id); await refresh();
This is a hard delete (db.ts:589), the same as Today's X after its confirm (index.tsx:156-161). Push an undo entry {kind:'deleted', snapshot}.
4. Undo the delete: await addMeal({ category: s.category, title: s.title, items: s.items, photoUri: s.photoUri, source: s.source, confidence: s.confidence, timestamp: s.timestamp }); await refresh();
The entry gets a NEW id and totals recomputed from its items. A planner logged_id still points at the old id. (Batch 1, 2026-11-28: delete_meal's Undo now re-inserts the snapshot under the same id with `restoreMeal`, so earlier chips that hold the id still work.)
5. Undo a just-logged meal (the assistant's own insert): await deleteMeal(lastId); await refresh();
The existing Undo buttons work this way with no confirm (AutologBanner, today-cards.tsx:190-194).

### (f) Add water in ml and undo it

1. Work out ml:
- 'N ml': N.
- 'N L': N × 1000.
- 'a glass' or 'a cup': await getWaterCupMl() (targets.ts:260; default 250; the user's own setting, and what the Log-water shortcut adds, index.tsx:95).
- 'N oz': N × 29.6.
Then Math.round, and it must be > 0.
2. day = spoken, else dayKey(). The shortcut uses dayKey() (index.tsx:96); Today's +/- buttons use the viewed day (index.tsx:164).
3. const before = await getWater(day); const total = await addWater(day, ml); const applied = total - before;
addWater returns the new total, clamped at 0 or more (db.ts:647).
4. await refresh(). Today's water card reads useApp().log.waterMl. refresh also calls updateWidget; water isn't on the widget, so that's harmless. Speak 'Added X ml, Y.YY of Z L', with the goal from getWaterGoalMl(defaultWaterGoalMl(profile.sex, profile.age)) (targets.ts:258/250). Push an undo entry {kind:'water', day, applied}.
5. Undo: await addWater(day, -applied); await refresh();
The shortcut's undo is addWater(dayKey(), -waterAdded) (index.tsx:250-255). Using applied also reverses a clamped removal correctly.

### (g) Log a saved supplement by name

1. const list = await getSupplements(); it is sorted by name, case-insensitive. Match s.name with the same ranked matcher as (c). If none are saved, say so: adding one needs a label scan or typing on /supplements.
2. day = spoken, else dayKey(). servings = spoken, else 1; it must be > 0.
3. const id = await logSupplement(s, day, servings);
It calls addMeal with category 'supplements', source 'supplement', title s.name (or `${s.name} ×${servings}`) and timestamp timestampForDay(day), and returns the id.
4. await refresh(). This updates Today's Supplements section and, through refresh, the widget. The Supplements screen's own list reloads only when it regains focus.
5. Optional, matching the screen (supplements.tsx:79): const items = (await getMealsForDay(day)).filter(m => m.category === 'supplements').flatMap(m => m.items); then speak each w.message from supplementWarnings(items, profile.age).
6. Undo: await deleteMeal(id); await refresh(); This is the screen's remove action (supplements.tsx:136-140).

## Gotchas

- The brief mislocates three things:
- MEAL_CATEGORIES, DAY_SECTIONS and CATEGORY_LABEL are in src/lib/types.ts:4/13/15. nutrition.ts has sumItems (:205) and scaleItem (:249).
- setLogDay and getLogDay are in src/lib/pending.ts:34/38, and there is no logDay export.
- withDatabaseMacros is in src/lib/microMatch.ts:85; aiFeatures uses matchDescribedItems.
- getLogDay() is sticky module state. The Add screen sets it on every focus (search.tsx:72-76), and it can be a past or future day from Today's '+ Add'. Only the Scan tab resets it (scan.tsx:49), and setPendingScan uses it as the default day (pending.ts:43). The voice path must pass an explicit day, as the coach's menu flow does (day: dayKey(), coach.tsx:315).
- The pending slot is one global (pending.ts:25), and /review reads it on every render when not editing (review.tsx:56). Keep the voice card in sheet state.
- The card's save, runFix, setGrams, Metric and WhenPicker are not exported, so the sheet must mirror them. review.tsx also discards addMeal's id and navigates to /(tabs) after saving.
- describeMeal and fixAnalysis are separate structured() calls, and their prompts (DESCRIBE_PROMPT, FIX_INSTRUCTIONS) are not exported. A food utterance therefore costs the intent call plus an estimate call. The first lookup also lazily imports the 2.3 MB usda-foods.json.
- guardAnalysis runs on the model's numbers before matchDescribedItems swaps in USDA macros (aiFeatures.ts:45-46). A kcal-drift warning can quote numbers the card no longer shows. Two guard messages say 'photo' (guards.ts:128, :137).
- Error-level warnings (implausible grams, more than 3000 kcal, denser than fat) don't block the card's Save; only zero items does (review.tsx:229/450). Decide what a spoken 'yes' does when errors are showing.
- fixAnalysis re-matches USDA only if a prior item had macrosFromUsda (aiFeatures.ts:101). If nothing matched at first, corrected items keep the model's macros. It returns the whole meal: replace the items, don't merge them.
- Weak USDA matches (score below AUTO_MATCH_SCORE 0.72, nutrientDb.ts:214) stay unmatched and keep the model's macros. The card lets the user pick a match (MicroMatch → pickMatch, which applies attachFood plus withDatabaseMacros, review.tsx:179-192). Saved by voice they have no micros, which by design means 'not measured'.
- Insert only through addMeal, logFoods or logSupplement. ensureMicros runs inside addMeal (db.ts:478), and the day column comes from the timestamp (db.ts:488), so the timestamp decides the day.
- deleteMeal is a hard DELETE with no trash (db.ts:589). A re-add gets a new id, and plan_entries.logged_id (planner.ts:74) and autolog lastRunMealIds are never updated.
- There is no 'last logged' query. getMealsForDay sorts by eaten time (db.ts:595), ids follow insertion order, and getRecentFoods sorts by timestamp DESC. Supplements and auto-logged meals are meals too, so 'the last meal' can land on a vitamin.
- copyMeals returns a count, not ids (logging.ts:57-74). A whole-day copy includes 'supplements' rows, every copy gets the current clock time, it isn't idempotent, and photo URIs are shared.
- libraryItemToFood with count ≤ 0 logs one unit's numbers but names it '0 × …' (foodLibrary.ts:337-340). Library names repeat across chains ('Fries, medium' ×3, 'Fries, small' ×2), and libraryItemByLoggedName returns null for those. Rows with estimated: true are guesses.
- matchesSearch (search.ts:27-37) is a boolean AND of substrings with no ranking or stemming. Spoken filler ('from', 'my', 'please') or a plural mismatch makes it fail.
- addWater clamps the day total at 0 and returns the new total (db.ts:647); water is one ml row per day. Undo with the delta that was actually applied, not the one requested.
- logSupplement with servings ≠ 1 titles the entry '<name> ×n' (supplements.ts:162), so dailySupplementsToLog's exact-title check (supplements.ts:193-195) misses it. logSupplement doesn't run supplementWarnings; the screen does (supplements.tsx:79).
- refresh() re-reads the viewed day (useApp().day), which isn't necessarily today or the day just logged to, plus the streak. It then fires updateWidget() (store.tsx:99-105). That one call covers Today and both Android widgets: the widget reads today's data itself (widget/summary.ts:9) and is a no-op on web.
- refresh's identity changes with the viewed day (useCallback [day]), so a long-lived hands-free loop must call the latest one (keep it in a ref). An overlay sheet doesn't fire useFocusEffect, so screens with local lists (Supplements' 'Taken today', the Saved and Recipes panels) only update when they regain focus.
- No food, water or supplement path schedules or cancels a notification. Health Connect Nutrition and Hydration records for the last 7 days are rewritten on autoSync, at most hourly when Today mounts (healthConnect.ts:299-358, :401), so nothing extra needs calling.
- Categories: food uses MEAL_CATEGORIES ('supplements' is only for logSupplement), and guessCategory never returns 'uncategorized'. SavedPanel logs into the screen's chosen category, not meal.defaultCategory, which is 'snack' for old rows (db.ts:304).
- Days: the card and Today allow at most today+30 (review.tsx:481, index.tsx:218). Food mass is grams (estimated_grams) and water is ml; nothing in this area converts kg.

## Recommendations

- Build a sheet-local VoiceCard: the PendingScan fields plus baselines and a history stack, always with an explicit day (spoken, else dayKey()). Say the day aloud when it isn't today, or when Today is showing a different day (useApp().day !== dayKey()).
- Put the save in one saveVoiceCard(card): Promise<number> that copies review.tsx:235-246 field for field: title.trim() || 'Meal', source 'ai', photoUri null, confidence, and timestamp: timestampForDay(card.day) computed at confirm time. Then refresh(). Never insert any other way.
- Estimate food with describeMeal(text) and correct it with fixAnalysis, rather than having the intent schema return nutrition. That keeps DESCRIBE_PROMPT, ITEM_RULES, the guard and USDA matching identical to the Describe panel. If you ever take items from another AI output, run them through normaliseResult, guardAnalysis and matchDescribedItems.
- Make the intent schema strict-compatible the way every schema here is: all properties required, additionalProperties false, and '' or -1 standing for 'not said' (aiFeatures.ts:142, :153).
Proposed food actions:
- describe_food{text, category, day}
- correct_food{correction}
- confirm_card, discard_card
- log_saved{id, servings, category, day}
- log_recipe{id, servings, category, day}
- log_library{id, count, category, day}
- log_supplement{id, servings, day}
- copy_meals{from_day, to_day, category}
- delete_meal{target}
- add_water{ml, day}
- undo
There is deliberately no calorie-target action.
- Name matching: send the user's own short lists in the intent prompt as id | label lines (saved-<id>, recipe-<id>, supp-<id>) and validate the id that comes back. The 166 library rows can go in too (about 2k tokens), or be ranked app-side by tokenize() overlap against '<chain> <item>' labels. Act only on a clear winner; otherwise read back two or three candidates.
- Keep one undo stack of inverse operations, each followed by refresh():
- {meal: id} → deleteMeal.
- {meals: ids} → deleteMeal each.
- {saved: id} → deleteSavedMeal.
- {water: day, applied} → addWater(day, -applied).
- {deleted: MealEntry} → addMeal with the snapshot's fields.
Undoing the assistant's own write needs no confirm, matching the Autolog and water-shortcut Undo buttons. Deleting anything that already existed needs a spoken yes.
- Define 'last meal' as the last id this session logged, else today's latest by time with 'supplements' excluded. Always read back the title, kcal and time in the confirm prompt.
- For copy undo, take the before/after id diff, or loop over addMeal yourself and collect the ids. Leave 'supplements' out of whole-day copies unless the user asks for them.
- When a spoken 'yes' arrives with error-level warnings on the card, read the warning aloud and require a second, explicit 'log it anyway'.
- Offer 'open the full card' for what voice does badly: picking a USDA match for a weak item, typed gram edits, changing the time. Do it with setPendingScan({ ...card, day: card.day }) then router.push('/review'), and close the sheet. The bubble hides itself on /review.
- Call void loadNutrientDb() when the sheet opens, and keep refresh in a ref for hands-free mode. After logging a supplement, speak any supplementWarnings. For library rows with estimated: true, say 'estimated'.
- Outside this area but blocking: no text-to-speech package is installed (no expo-speech in package.json). CLAUDE.md says to ask the user before adding a native package.
