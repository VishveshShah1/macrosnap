# AI layer and schemas: ai.ts, claude.ts, gemini.ts, visionPrompt.ts, aiFeatures.ts, vision.ts, aiReady.ts, keyCheck.ts, weeklyReview.ts and coach.ts, plus the other structured() callers in supplements.ts and workout.ts (map key: ai)

_Written 2026-11-25 by a read-only reader of the code, for the Talk to MacroSnap build. Verify details against the source before relying on them._

## Summary

The AI path:
- structured(req) (src/lib/ai.ts:21) resolves the selected model's provider and key on every call (aiConfig, ai.ts:16-19).
- It then calls claudeStructured (claude.ts:101: strict tool, forced tool_choice, output_config.effort, one user turn) or geminiStructured (gemini.ts:140: response_format with additionalProperties stripped, a 3-model fallback chain with retries).

Effort parameter (item 2) is already in the working tree. Another session edited claude.ts at 14:00 today. It added `effort?: 'low' | 'medium' | 'high'` (claude.ts:51-55) and `output_config: { effort: req.effort ?? 'medium' }` (:109). Existing callers need no change, and Gemini ignores the field.

Existing schemas: the repo ships 9 strict schemas. Every one lists all its properties in required and sets additionalProperties:false at every level.
- Constructs used: string, number, integer, boolean, string enums (the largest has 24 values), arrays of objects up to 2 levels deep, and one nested object with 18 required properties.
- Constructs used nowhere: nullable type arrays, anyOf/oneOf/allOf/$ref, optional properties, min/max/minItems/maxItems, pattern, format, const.
- A missing value is a sentinel: -1, '' or an empty array, which code converts to undefined.

Claude limits: the live Claude docs cap strict schemas at 16 parameters that use anyOf or type arrays, and 24 optional parameters, per request. They advise making parameters required with explicit defaults.

Recommended planner schema: one static, flat Action object. It has a `type` enum plus about 8 generic argument slots, all required, that carry sentinels.

Caveat: "proven" means "shipped in a code path". The e2e suites fake fetch. Only NUTRITION_SCHEMA has recorded live use (Gemini photo scans on 2026-10-16), and gemini.ts was edited again on 2026-10-22.

Open conflict: claude.ts:109 and :129 send effort to claude-haiku-4-5, which the Claude API reference says has no effort parameter (expected 400; not verified live).

buildContext is an estimated 0.5k-2.5k tokens, built from about 20 sequential database reads; trim it for voice turns.

Latency: Gemini's worst case is 9 requests plus 12.6 s of sleeps with no timeout. Claude has no retry and no timeout.

## Functions

### structured — src/lib/ai.ts:21

```ts
export async function structured(req: StructuredRequest): Promise<unknown>
```

**Purpose:** Strict JSON call that works with either provider; the voice planner's single entry point. Routes to geminiStructured if spec.provider === 'google', otherwise to claudeStructured (ai.ts:23-25).

**Side effects:** Network only; no DB, store, widget or notification writes. Re-reads settings on every call through aiConfig() (getVisionModelId plus getKeyForProvider, via kv/SecureStore; localStorage on web), so a model or key change applies to the next call. Returns unvalidated `unknown` (Gemini returns a raw JSON.parse result), so the caller must cast and normalise it. Templates for that: normaliseResult (visionPrompt.ts:128-141), and planWorkout's id filter and clamps (workout.ts:514-517). Throws MissingApiKeyError or VisionApiError.

**Undo:** none (nothing written)

### StructuredRequest (interface) — src/lib/claude.ts:43

```ts
export interface StructuredRequest { system: string; parts: AiPart[]; schema: Record<string, unknown>; toolName: string; toolDescription: string; maxTokens?: number; effort?: 'low' | 'medium' | 'high'; }
```

**Purpose:** Request shape for structured(). The effort field (claude.ts:51-55) was added today by a concurrent edit; its doc comment says voice turns pass 'low'. AiPart = { type: 'text'; text: string } | { type: 'image'; base64: string; mediaType: 'image/jpeg' | 'image/png' } (claude.ts:39-41).

**Side effects:** Single user turn only: messages: [{ role: 'user', content: toContent(req.parts) }] (claude.ts:113). Conversation history, the visible card's state and the context must all be flattened into parts text. geminiStructured reads only system, parts and schema (gemini.ts:143-147), so maxTokens, toolName, toolDescription and effort have no effect on Gemini.

**Undo:** n/a

### aiConfig — src/lib/ai.ts:16

```ts
export async function aiConfig(): Promise<AiConfig>
```

**Purpose:** Returns { spec: VisionModelSpec; apiKey: string } (ai.ts:11-14) for the selected model. apiKey is '' if none is saved; an EXPO_PUBLIC_* env fallback applies (settings.ts:20,32). Use it to branch voice tuning on spec.provider or spec.id (e.g. detect claude-haiku-4-5).

**Side effects:** Reads kv only.

**Undo:** none

### claudeStructured — src/lib/claude.ts:101

```ts
export async function claudeStructured(apiKey: string, modelId: string, req: StructuredRequest): Promise<unknown>
```

**Purpose:** POSTs /v1/messages with max_tokens req.maxTokens ?? 4096 (:105), output_config { effort: req.effort ?? 'medium' } (:109), tools [{ name, description, strict: true, input_schema: req.schema }] (:110), tool_choice { type: 'tool', name } (:112) and one user message (:113). Returns the tool_use block's input (:115-119).

**Side effects:** Network only, through the private post() (:64-90), with no retry, timeout or AbortSignal. Errors:
- empty key: MissingApiKeyError('Anthropic') (:102)
- fetch throws (offline or abort): VisionApiError(0, 'Could not reach the Anthropic API. Check your connection.') (:79-81)
- HTTP not ok: VisionApiError(status, provider message) (:84-86)
- unparseable body: VisionApiError(status, 'The API returned a response that could not be parsed.') (:87)
- stop_reason 'refusal': VisionApiError(200, 'The model declined this request.') (:88)
- no tool_use block: VisionApiError(200, 'The model returned no structured answer.') (:116)
stop_reason 'max_tokens' is not checked, so a truncated input can come back. No cache_control is sent.

**Undo:** none

### claudeChat — src/lib/claude.ts:123

```ts
export async function claudeChat(apiKey: string, modelId: string, req: ChatRequest): Promise<string>
```

**Purpose:** Plain-text reply for the coach. effort is hard-coded to 'low' (:129); max_tokens defaults to 1500 (:127). ChatRequest = { system: string; messages: { role: 'user' | 'assistant'; text: string }[]; maxTokens?: number } (:58-62).

**Side effects:** Network; same error mapping as claudeStructured. An empty reply throws VisionApiError(200, 'The model returned an empty reply.') (:133). It also sends effort to Haiku 4.5.

**Undo:** none

### geminiStructured — src/lib/gemini.ts:140

```ts
export async function geminiStructured(apiKey: string, modelId: string, req: StructuredRequest): Promise<unknown>
```

**Purpose:** POSTs the Interactions API (v1beta/interactions). input is [system as plain text, ...parts] (toInput :129-138; there is no system role). response_format is { type: 'text', mime_type: 'application/json', schema: stripUnsupported(req.schema) } (:146). The reply is JSON.parse'd (:149).

**Side effects:** Network, wrapped in withFallbacks. An empty key throws MissingApiKeyError('Google Gemini') (:141). Bad JSON throws VisionApiError(200, 'Gemini returned malformed JSON.') (:151), which is not retried. The private interact() also throws VisionApiError(0) when offline (:115-117), VisionApiError(status) when the response is not ok (:119-121), and VisionApiError(200) for 'failed' or empty answers (:123-125). The parsed result is not validated against the schema in code.

**Undo:** none

### withFallbacks (private, not exported) — src/lib/gemini.ts:88

```ts
async function withFallbacks<T>(modelId: string, run: (modelId: string) => Promise<T>): Promise<T>
```

**Purpose:** Model order: the selected model, then FALLBACK_MODELS minus it, i.e. gemini-3.8-flash, gemini-3.6-flash, gemini-3.5-flash-lite (:79, :89). Each model gets up to 3 attempts with RETRY_DELAYS_MS [1200, 3000] (:80), retrying only on 500/502/503/504 (isTransient :83-85). A 404 moves straight to the next model (:98). Any other error is rethrown immediately (:99): 429, 400, 401/403, status 0 and status-200 errors.

**Side effects:** Worst case (every attempt transient) is 9 requests plus 3 × (1.2 + 3.0) = 12.6 s of sleeps, with no per-request timeout. The final error thrown is the last one received. It can silently answer from flash-lite, and the caller cannot tell.

**Undo:** n/a

### stripUnsupported (private) — src/lib/gemini.ts:26

```ts
function stripUnsupported(node: unknown): unknown
```

**Purpose:** Deep-copies the schema and drops every key named additionalProperties. Everything else (enum, integer, description, required, and also type arrays or anyOf if they were present) reaches Gemini unchanged.

**Side effects:** Pure.

**Undo:** n/a

### describeMeal — src/lib/aiFeatures.ts:37

```ts
export async function describeMeal(text: string): Promise<DescribedMeal>
```

**Purpose:** Turns spoken or typed food into an estimate. DescribedMeal = { result: AnalysisResult; warnings: Warning[] } (:32-35). Steps:
1. structured() with system DESCRIBE_PROMPT + ITEM_RULES, parts [`What I ate: ${text.trim()}`], schema NUTRITION_SCHEMA, toolName 'log_meal' (:38-44). DESCRIBE_PROMPT already expects voice dictation (:17).
2. guardAnalysis(normaliseResult(raw)) (:45).
3. matchDescribedItems(result.items) (:46): USDA macros (macrosFromUsda) and micros.

**Side effects:** A second AI round trip after the planner, at the default effort 'medium' (it takes no effort argument). No DB, store or widget writes. The result must go to the review card; it is logged only by the card's save path (another area, with timestamp: timestampForDay(day)). The first call loads the bundled USDA database.

**Undo:** none (nothing written before the card is saved)

### fixAnalysis — src/lib/aiFeatures.ts:63

```ts
export async function fixAnalysis(input: { title: string; items: FoodItem[]; correction: string; photoBase64?: string; }): Promise<{ result: AnalysisResult; warnings: Warning[] }>
```

**Purpose:** The required path for spoken corrections. Sends the previous estimate (rounded name, grams, kcal and macros, :69-79), the correction and FIX_INSTRUCTIONS. The system prompt is SYSTEM_PROMPT when photoBase64 is given, otherwise DESCRIBE_PROMPT + ITEM_RULES (:93). Schema: NUTRITION_SCHEMA. Then guardAnalysis(normaliseResult(raw)) (:99). The USDA re-match runs only when there is no photo AND some original item has macrosFromUsda (:101-103).

**Side effects:** One more AI round trip; no writes. Needs the visible card's title, items and, for photo scans, the base64 photo; without the photo, a photo meal is re-estimated as described text. Errors are already shown through describeApiError (review.tsx:222).

**Undo:** none written. Keep the card's items from before the fix on the client if you want an 'undo that fix'.

### guardAnalysis — src/lib/guards.ts:114

```ts
export function guardAnalysis(result: AnalysisResult): { result: AnalysisResult; warnings: Warning[] }
```

**Purpose:** Required sanity layer for every AI estimate. Warning = { itemIndex: number | null; level: 'warn' | 'error'; message: string } (guards.ts:3-6).

**Side effects:** Pure. Required on any food that the planner returns itself (the single-call variant).

**Undo:** n/a

### matchDescribedItems — src/lib/microMatch.ts:108

```ts
export async function matchDescribedItems(items: FoodItem[]): Promise<FoodItem[]>
```

**Purpose:** Looks described foods up in the bundled USDA database (macros from USDA, plus micros).

**Side effects:** The first call loads usda-foods.json (2.3 MB) through loadNutrientDb (:110), which adds latency to the first spoken food. Otherwise pure; the body is wrapped in try (:109).

**Undo:** n/a

### normaliseResult — src/lib/visionPrompt.ts:128

```ts
export function normaliseResult(raw: unknown): AnalysisResult
```

**Purpose:** Coerces a provider payload into an AnalysisResult with defaults: dish_name 'Scanned meal', confidence 0, items [] (:135-140). Use it as the template for a normalisePlan().

**Side effects:** Pure.

**Undo:** n/a

### NUTRITION_SCHEMA / buildNutritionSchema — src/lib/visionPrompt.ts:46

```ts
export const NUTRITION_SCHEMA = { ... } as const;  |  export function buildNutritionSchema(): Record<string, unknown>  (:117)
```

**Purpose:** Reference strict schema.
- Top level: dish_name (string), confidence (number), items (array), notes (string), all required (:108).
- Item object: 12 required fields (:86-99), including the enum processing ['whole','processed','ultra_processed'] (:72-76) and the boolean refined_carbs (:77-80).
- additionalProperties is false at both levels (:100, :109).
The only schema with recorded live use. Never add micronutrient fields to it (AGENTS.md).

**Side effects:** none

**Undo:** n/a

### describeApiError — src/lib/vision.ts:81

```ts
export function describeApiError(error: unknown): string
```

**Purpose:** The app's single map from error to text. Every AI screen uses it: coach.tsx:96, 211, 284; review.tsx:222; (tabs)/scan.tsx:151; add-panels.tsx:55, 134, 259; supplements.tsx:100.

**Side effects:** Pure. Mapping:
- MissingApiKeyError: its own message
- status 0: the message as thrown
- 401/403: 'That API key was rejected. Check it in Settings.'
- 429: 'Rate limited. Wait a moment and scan again — free tiers cap requests per minute.' (scan wording, :91)
- 529: 'The API is overloaded right now. Try again shortly.'
- other ≥500: 'The AI service is busy right now (N), even after retrying. Try again in a minute.' (the retry claim is false for Claude)
- any other status, including 400, 404 and status-200 errors: the raw provider or internal message (:97)
- a non-API Error: its message
- anything else: 'Something went wrong analysing this photo.' (photo wording, :100)

**Undo:** n/a

### MissingApiKeyError — src/lib/visionPrompt.ts:143

```ts
export class MissingApiKeyError extends Error { constructor(providerLabel: string) }
```

**Purpose:** Message is `No ${providerLabel} API key set. Add one in Settings.`; name is 'MissingApiKeyError'. Thrown with 'Anthropic' by the Claude calls and 'Google Gemini' by the Gemini calls when the key is ''. Re-exported from vision.ts:103.

**Side effects:** none

**Undo:** n/a

### VisionApiError — src/lib/visionPrompt.ts:151

```ts
export class VisionApiError extends Error { status: number; constructor(status: number, message: string) }
```

**Purpose:** Every provider failure, carrying the HTTP status. 0 means network failure or abort. 200 means a refusal, no structured answer, malformed or empty output, or status 'failed'. Branch on .status, never on message text (AGENTS.md).

**Side effects:** none

**Undo:** n/a

### aiKeyReady — src/lib/aiReady.ts:5

```ts
export async function aiKeyReady(): Promise<boolean>
```

**Purpose:** Check before starting a voice session: true when the selected model's provider has a key. Resolves keys the same way aiConfig does, including the env fallback. Existing uses: week.tsx:58, onboarding.tsx:166, (tabs)/index.tsx:68, weeklyReview.ts:402.

**Side effects:** Reads kv only.

**Undo:** none

### getModelSpec (+ VISION_MODELS, DEFAULT_MODEL_ID, RETIRED_MODELS) — src/lib/vision.ts:65

```ts
export function getModelSpec(id: string): VisionModelSpec
```

**Purpose:** Models (:23-52): claude-sonnet-5 (DEFAULT_MODEL_ID :54), claude-opus-5, claude-haiku-4-5 (:39) and gemini-3.8-flash. RETIRED_MODELS maps gemini-3.7-flash to gemini-3.8-flash (:61-63); an unknown id returns VISION_MODELS[0]. VisionModelSpec = { id; provider: 'anthropic' | 'google'; label; costPerScan; note } (:8-15).

**Side effects:** Pure. getVisionModelId (settings.ts:59-66) maps an unknown non-Google id back to DEFAULT_MODEL_ID, so a Gemini user stays on Gemini.

**Undo:** n/a

### getKeyForProvider / getVisionModelId — src/lib/settings.ts:42

```ts
export async function getKeyForProvider(provider: Provider): Promise<string>  |  export async function getVisionModelId(): Promise<string>  (:59)
```

**Purpose:** Key and model resolution used by aiConfig and aiKeyReady. Keys live in expo-secure-store (native) or localStorage (web).

**Side effects:** Reads kv. Never expose these, or their setters, to voice.

**Undo:** n/a

### buildContext — src/lib/coach.ts:46

```ts
export async function buildContext(profile: UserProfile, targets: DayTargets): Promise<string>
```

**Purpose:** Data summary for the coach and for suggestions. 7 core lines (:65-73): person including age, targets, eaten so far with meal titles (no ids), 7-day average, weight, gym count, low micronutrients. Then extraContext (private, :85-191).

**Side effects:** Read-only, but about 20 awaits run one after another:
- getDayLog(today) twice (:48 and :99), getDailyCalories, getWeights(30) and getWeights(120), getWorkoutDays, buildReport (CPU)
- muscleLoads (2 queries), weeklyMuscleSets, detectPlateaus, partRanks
- trainingStats, which selects every workout_sets row ever (workout.ts:363-365) plus sessions (:400)
- fasting, trackers, glucose and GLP-1 reads
Each extraContext block waits for the previous one (:95-188). Estimated size (not measured): about 0.5-0.8k tokens for a light user, 1.3-2.2k for an active lifter, 2.5k+ in the worst case. The drivers are 'Workouts last 14 days' (:119-141, one entry of ~13-16 tokens per day and exercise) and plateau reason sentences (:150-154, ~25-40 tokens each).

**Undo:** none

### extraContext (private) — src/lib/coach.ts:85

```ts
async function extraContext(profile: UserProfile): Promise<string[]>
```

**Purpose:** Not exported, so a slim voice context needs a new builder (or some of its pieces exported). Each section is best-effort through safe().

**Side effects:** Read-only.

**Undo:** n/a

### askCoach — src/lib/coach.ts:203

```ts
export async function askCoach(profile: UserProfile, targets: DayTargets, question: string): Promise<CoachMessage[]>
```

**Purpose:** Hand-off for open-ended questions: the full buildContext goes inside system (:209), plus the last 12 history messages (:207), then chat() runs at effort low.

**Side effects:** Writes the pref 'macrosnap.coachHistory' (capped at 40, :212-213), so spoken questions appear in the Coach chat. The system prompt changes on every call, so it cannot be cached.

**Undo:** No per-message undo; clearCoachHistory() (:41-43) wipes all history.

### chat — src/lib/ai.ts:28

```ts
export async function chat(req: ChatRequest): Promise<string>
```

**Purpose:** Plain text from either provider. Gemini flattens the history into a 'User:'/'Coach:' transcript (gemini.ts:162-164).

**Side effects:** Network only.

**Undo:** none

### suggestionOptions / suggestMeals — src/lib/coach.ts:227

```ts
export async function suggestionOptions(): Promise<Map<string, OptionSource>>  |  export async function suggestMeals(context: string, options: SuggestOption[]): Promise<RawSuggestion[]>  (aiFeatures.ts:416)
```

**Purpose:** The 'what should I eat' path. Option ids are saved-{id}, recipe-{id} and lib-{i}: 166 menu-library rows with positional ids (coach.ts:235-237), each listed as a ~20-token line.

**Side effects:** Read-only plus one AI call. Logging a suggestion uses logFoods and refresh in coach.tsx (another area).

**Undo:** n/a here

### buildReview / aiReview / ruleReview / savedReview — src/lib/weeklyReview.ts:396

```ts
export async function buildReview(week = reviewWeek(), unit: WeightUnit = 'kg'): Promise<{ review: WeeklyReview | null; aiError: string | null }>  |  export async function aiReview(s: WeekStats, unit: WeightUnit = 'kg'): Promise<ReviewText>  (:295)  |  export function ruleReview(s: WeekStats, unit: WeightUnit = 'kg'): ReviewText  (:317)  |  export async function savedReview(week: string): Promise<WeeklyReview | null>  (:380)
```

**Purpose:** The repo's template for AI with a rules fallback. If aiKeyReady(), it tries aiReview; with no key it uses ruleReview; if the AI call throws, it falls back to ruleReview and sets aiError (:402-412). aiReview tops up and clamps the model's output in code (:304-313).

**Side effects:** buildReview writes the pref 'macrosnap.weeklyReviews' (newest 8, :384-389, backed up). savedReview is read-only; use it for 'read my weekly review'.

**Undo:** none (buildReview overwrites that week's entry)

### planWorkout — src/lib/workout.ts:488

```ts
export async function planWorkout(focus: PlanFocus, minutes: number): Promise<{ name: string; planned: PlannedExercise[] }>
```

**Purpose:** AI session plan. Evidence that the integer type works (PLAN_SCHEMA :471-473). Keeps only real exercise ids and clamps sets and reps (:514-517); throws if no valid exercise is left (:518).

**Side effects:** Read-only plus one AI call.

**Undo:** n/a

### checkGeminiKey / checkClaudeKey / checkUsdaKey — src/lib/keyCheck.ts:19

```ts
export async function checkGeminiKey(key: string): Promise<KeyCheck>  |  export async function checkClaudeKey(key: string): Promise<KeyCheck>  (:35)  |  export async function checkUsdaKey(key: string): Promise<KeyCheck>  (:66)
```

**Purpose:** Key verification for /keys. Never callable by voice, since API keys are excluded. checkClaudeKey's 1-token ping to claude-haiku-4-5 (:49-53) sends no output_config.

**Side effects:** Network calls; the Claude check is a 1-token paid request.

**Undo:** n/a

## Sequences

### Run one voice turn through the AI layer (planner call)

1. Before opening the mic or calling the AI: if !(await aiKeyReady()) (aiReady.ts:5), speak 'You have not added an AI key yet. I will open the key setup.' and router.push('/keys'). Make no AI call.
2. Optional local fast path with no AI call: when a review card is visible or a confirmation is pending, handle yes, no, undo, cancel and stop listening in code. This saves a round trip and free-tier quota.
3. Build a slim voice context with a new helper (extraContext is private). Run its reads in parallel with Promise.all rather than buildContext's sequential chain (see recommendations for the keep and drop lists).
4. const raw = await structured({ system: VOICE_PROMPT /* static */, parts: [{ type: 'text', text: `${ctx}\n\nRECENT:\n${lastTurns}\n\nCARD:\n${cardSummary}\n\nThey said: \"${utterance}\"` }], schema: PLANNER_SCHEMA, toolName: 'plan_voice_turn', toolDescription: 'Choose the app actions for what the person just said and the reply to speak.', maxTokens: 2000, effort: 'low' }). This goes ai.ts:21, then aiConfig, then claudeStructured (claude.ts:101) or geminiStructured (gemini.ts:140).
5. const plan = normalisePlan(raw), a new function mirroring normaliseResult (visionPrompt.ts:128-141). Lower-case type, unit and category and check them against the allowed lists. Map -1, '' and 'none' to undefined. Require Number.isFinite. Require target_id to be an id from the context lists (pattern: workout.ts:514-517). Check each type's required arguments in code: if one is missing, do not run that action and ask instead. Drop any type that is not allowed.
6. Run the actions in order with the executors from the other areas. Deletes wait for a spoken confirm. Food goes to the review card. Exact-number actions run immediately and register an Undo.
7. Speak plan.say. If plan.listen is true, or hands-free mode is on, listen again.
8. On a thrown error: if the AbortSignal fired, stay silent. Otherwise speak spokenError(e) (a wrapper around describeApiError, vision.ts:81) and show describeApiError(e) on screen.

### Spoken food goes to the review card (default two-call path)

1. The planner returns { type: 'describe_food', text: 'two eggs on toast with butter', category, day, ... }.
2. const { result, warnings } = await describeMeal(text) (aiFeatures.ts:37). Internally: structured({ system: DESCRIBE_PROMPT + ITEM_RULES, parts: [`What I ate: ${text}`], schema: NUTRITION_SCHEMA, toolName: 'log_meal' }) at effort medium (:38-44), then guardAnalysis(normaliseResult(raw)) (:45), then matchDescribedItems(result.items) (:46).
3. Put result and warnings on the review card with the category and day from the action. Nothing is written yet.
4. A spoken 'yes' on the visible card runs the card's own save (another area; timestamp: timestampForDay(day)). Before saving there is nothing to undo.

### Spoken correction of the visible card ('it was 2 eggs, not 3')

1. The planner returns { type: 'fix_card', text: correction }; a local regex can catch obvious corrections too.
2. const { result, warnings } = await fixAnalysis({ title: card.title, items: card.items, correction: text, photoBase64: card.photoBase64 }) (aiFeatures.ts:63). The system prompt is SYSTEM_PROMPT with a photo, else DESCRIBE_PROMPT + ITEM_RULES (:93). Then guardAnalysis(normaliseResult(raw)) (:99). The USDA re-match runs only when there is no photo and an original item had macrosFromUsda (:101-103).
3. Replace the card's contents, keeping the previous items on the client for 'undo the fix'. Speak a short summary of result.notes. Logging still needs a spoken 'yes'.
4. On an error, show describeApiError(e) on screen as review.tsx:222 does, and speak spokenError(e).

### Single-call food variant (only if one AI call per utterance is a hard rule)

1. Add a required `food` object to Action with exactly NUTRITION_SCHEMA's shape (visionPrompt.ts:46-110). The model sends { dish_name: '', confidence: 0, items: [], notes: '' } when the action is not food; an empty array is a shipped idiom (visionPrompt.ts:41).
2. Put ITEM_RULES (exported, visionPrompt.ts:11) and the describe rules into the planner's system prompt. DESCRIBE_PROMPT (aiFeatures.ts:17) is not exported: export it rather than copying it.
3. In the app, run const { result, warnings } = guardAnalysis(normaliseResult(action.food)); then items = await matchDescribedItems(result.items). This is exactly what describeMeal does (aiFeatures.ts:45-46). Then show the review card.
4. Costs: about 900 more static system tokens (cacheable on Claude), 12 more fields per item in the grammar and the output, and food estimated at the planner's 'low' effort (accuracy not measured). Corrections still need fixAnalysis, a second call, per the spec.

### Speak an AI error

1. Check aiKeyReady() before the call, so a missing key never costs a request.
2. catch (e): if (signal?.aborted) return. An abort shows up as VisionApiError(0) (claude.ts:79-81, gemini.ts:115-117), the same as offline.
3. e instanceof MissingApiKeyError: speak the key-setup line and router.push('/keys').
4. e instanceof VisionApiError: switch on e.status, never on message text.
- 0: 'I cannot reach the internet right now.'
- 401/403: speak describeApiError(e) as is.
- 429: 'I am being rate limited. Give it a few seconds.' (describeApiError says 'scan again')
- 529 or ≥500: 'The AI is busy right now. Try again in a minute.'
- 200: 'I did not get a usable answer. Could you say that again?'
- any other 4xx: 'Something went wrong on the AI side.' (the raw text is technical)
5. Always also show describeApiError(e) on screen. In hands-free mode, stop auto-listening after 2-3 consecutive errors.

### Open-ended question handed off to the coach

1. If the slim context answers it (protein left, calories eaten), the planner answers in say with no action.
2. Otherwise the planner returns { type: 'open_coach', text: question }. The app opens /coach and calls askCoach(profile, targets, question) (coach.ts:203), which uses the full buildContext and chat() at effort low.
3. Speak the reply. Side effect: the question and answer are appended to 'macrosnap.coachHistory' (coach.ts:212-213).

### Effort parameter: confirm the concurrent edit, then gate Haiku 4.5 as a separate change

1. Already present: effort?: 'low' | 'medium' | 'high' (claude.ts:51-55) and output_config: { effort: req.effort ?? 'medium' } (claude.ts:109). ai.ts:21-26 passes req through untouched, and geminiStructured ignores the field (gemini.ts:143-147), so no existing caller changes.
2. Voice passes effort: 'low'. describeMeal and fixAnalysis take no effort argument and stay at medium.
3. Separate fix, because it changes behaviour for Haiku users: at claude.ts:109 and :129, spread ...(supportsEffort(modelId) ? { output_config: { effort: req.effort ?? 'medium' } } : {}), with const supportsEffort = (id: string) => !id.startsWith('claude-haiku-4'). Do not import getModelSpec into claude.ts: vision.ts:2-3 already imports claude.ts and gemini.ts, so that would create an import cycle.
4. Verify with npx tsc --noEmit, then one live call each on Sonnet 5, Opus 5 and Haiku 4.5 with a real key. The e2e suites fake fetch.

### Bound voice latency (timeouts, abort, retries)

1. Add an optional signal?: AbortSignal to StructuredRequest. Pass { signal } into fetch in post (claude.ts:67) and interact (gemini.ts:110). Existing callers do not change.
2. Voice wraps each structured() call with an AbortController: abort on a timeout (around 15 s) or when the user starts speaking again.
3. Optionally add a voice retry policy for Gemini, since FALLBACK_MODELS and RETRY_DELAYS_MS are module constants (gemini.ts:79-80): for example a request field that shortens the delays or skips the fallback models. Claude has no retries at all; consider one retry on 529 or 503 for voice only.
4. If no answer has arrived after about 1.5 s, speak or show a short filler ('One sec').

## Gotchas

- No shipped schema uses nullable type arrays (['number','null']), anyOf/oneOf/allOf/$ref/$defs, optional (non-required) properties, const, minimum/maximum, minItems/maxItems, pattern or format (grep over src/). The 'type: [...]' hits at backup.ts:57 and backup.web.ts:70 are DocumentPicker MIME lists, not schemas.
- Claude strict-mode caps per request (live structured-outputs docs, 'Schema complexity limits'): 20 strict tools, 24 optional parameters in total, and 16 parameters that use anyOf or type arrays in total. Past the internal limits you get a 400 'Schema is too complex for compilation.', and compilation times out at 180 s. A planner with about 20 fields typed as ['x','null'] would exceed 16 and fail with a 400 on every Claude turn.
- This app calls the API with raw fetch, so unlike the SDKs nothing strips minimum, maximum, minLength, maxLength or complex array constraints, none of which strict mode supports. Expect a 400. The repo instead puts counts in descriptions and enforces them in code (weeklyReview.ts:276,281, enforced at :305-313).
- Gemini's stripUnsupported (gemini.ts:26-37) removes only additionalProperties. Type arrays, anyOf or '' enum members would reach the Interactions API untested.
- 'Proven' means shipped, not verified live. The e2e suites fake fetch in the page, so provider-side schema checks never run in tests. Only NUTRITION_SCHEMA has recorded live use (Gemini photo scans, 2026-10-16), and gemini.ts changed again on 2026-10-22.
- Concurrent edit: another session modified claude.ts at 14:00 today, adding the effort field. The claude.ts line numbers here are from after that edit. No other file under src/ changed today.
- Haiku 4.5 conflict: claude.ts:109 and :129 always send output_config.effort, but the Claude API reference says claude-haiku-4-5 has no effort parameter (shared/models.md:92; the skill's effort table says it errors on Haiku 4.5). Expected result: every Claude call fails with a 400 while Haiku 4.5 is selected (vision.ts:38-44), and the raw provider text is shown through describeApiError's default branch. checkClaudeKey's ping (keyCheck.ts:49-53) omits output_config, so the key check still passes. Not verified live; AGENTS.md assumes effort works on every model.
- Forced tool_choice { type: 'tool' } (claude.ts:112) is accepted by claude-sonnet-5 and claude-opus-5 on the first-party API; only Bedrock needs thinking disabled. claude-opus-5-5 and claude-sonnet-5-5 reject it with a 400. If those are ever added to VISION_MODELS, switch to tool_choice auto plus strict plus a prompt line naming the tool, check that a tool_use block came back, and retry if not.
- claudeStructured never checks stop_reason 'max_tokens' (post checks only 'refusal', claude.ts:88), and a truncated output may not match the schema (live docs). Adaptive thinking is on by default on Sonnet 5 and Opus 5 and counts toward max_tokens, so do not set a low maxTokens; validate the result's shape in code.
- Grammar compilation: the first request with a new schema waits while the grammar compiles. Compiled grammars stay cached for 24 h after their last use. Changing the schema's structure (fields or enum values) invalidates the cache; changing only name or description does not. Keep PLANNER_SCHEMA a module constant and never build an enum from per-turn ids.
- Claude strict mode does not guarantee the capitalization of enum values (live docs). Compare type, unit and category case-insensitively, and keep enum values lowercase snake_case with no spaces.
- With every property required, Claude emits properties in schema order (live docs). Put actions before say so the spoken line describes the actions actually chosen.
- No shipped enum contains ''. Use a 'none' member as the enum sentinel.
- The -1 sentinel collides only with custom trackers (trackers.ts:91: kind 'number', no minimum). Every built-in tracker has a minimum of 0 or more (trackers.ts:38-64).
- Never replace a -1 dose with a stored default such as the GLP-1 settings' doseMg (used at coach.ts:187). GLP-1 and insulin entries record only the dose the user said.
- structured() is single-turn (claude.ts:113) with no messages history. Flatten the recent exchanges and the visible card's state into parts.
- geminiStructured ignores maxTokens, toolName, toolDescription and effort (gemini.ts:143-147), and the system prompt is just the first input text part (gemini.ts:133).
- Gemini worst case on 5xx is 3 models × 3 attempts = 9 requests plus 12.6 s of sleeps, with no timeout. 429, status 0, 400, 401/403 and status-200 errors (malformed, empty or failed) are not retried. It may silently answer from gemini-3.5-flash-lite. Claude has no retries and no timeout. Free-tier requests-per-minute limits will bite in hands-free mode.
- describeApiError wording is screen-specific: 429 says 'scan again' (vision.ts:91), the fallback says 'analysing this photo' (vision.ts:100), and ≥500 claims 'even after retrying', which is false for Claude. Statuses 400, 404 and 200 return raw provider or internal text (vision.ts:97).
- DESCRIBE_PROMPT (aiFeatures.ts:17) and FIX_INSTRUCTIONS (:51) are not exported; ITEM_RULES (visionPrompt.ts:11) and SYSTEM_PROMPT (:29) are. extraContext, withFallbacks, stripUnsupported, isTransient, interact and post are all private.
- suggestionOptions builds 166 menu-library rows with positional ids lib-${i} (coach.ts:235-237), about 3k tokens or more once listed. Never send them in a voice turn.
- askCoach puts the live context inside system (coach.ts:209), so it cannot be cached, and it appends to macrosnap.coachHistory. Do not copy the context-in-system pattern for the planner.
- A schema field that asks for reasoning or step-by-step thinking can trigger a reasoning_extraction refusal (live docs). Add no 'reasoning' field. A refusal surfaces as VisionApiError(200, 'The model declined this request.').
- CLAUDE.md's non-negotiables apply to the spoken say text too: never suggest a calorie target, never tell under-18s to eat less, no aggressive cuts, long fasts or extreme diets for under-18s, and no dose advice. The slim context must therefore include age (coach.ts:65).
- Minimum cacheable prefix: Sonnet 5 1024 tokens, Opus 5 512, Haiku 4.5 4096. claude.ts sends no cache_control today.

## Recommendations

- (1) PLANNER SCHEMA. Use the sentinel pattern: it is the only optional-value pattern the shipped schemas use, and it stays inside Claude's caps (0 optional parameters, 0 union-typed parameters). Write it as a static module constant:
export const ACTION_TYPES = ['describe_food', 'confirm_card', 'fix_card', /* ...the ~35 executor names, lowercase snake_case; never reset_all, restore, API keys, calorie targets or dose maths */ 'none'];
export const PLANNER_SCHEMA: Record<string, unknown> = {
  type: 'object',
  properties: {
    actions: {
      type: 'array',
      description: 'App actions to run, in order. Empty when only talking, or when a needed number or id is missing (ask in say instead).',
      items: {
        type: 'object',
        properties: {
          type: { type: 'string', enum: ACTION_TYPES },
          target_id: { type: 'string', description: 'Exact id copied from CONTEXT, or empty string if none.' },
          text: { type: 'string', description: 'What they ate, their correction, a name to look up, or a note. Empty string if none.' },
          amount: { type: 'number', description: 'Main number exactly as spoken, in the spoken unit. -1 if not said. Never guess or fill in a dose.' },
          amount2: { type: 'number', description: 'Second spoken number (reps, diastolic), else -1.' },
          unit: { type: 'string', enum: ['none','kg','lb','g','oz','ml','l','cup','fl_oz','serving','mg','units','mmol_l','min','s','h','steps','percent','cm','in','bpm'] },
          category: { type: 'string', enum: ['none','breakfast','lunch','dinner','snack'] },
          day: { type: 'string', description: 'YYYY-MM-DD if they name another day, else empty string.' }
        },
        required: ['type','target_id','text','amount','amount2','unit','category','day'],
        additionalProperties: false
      }
    },
    say: { type: 'string', description: 'Reply to speak: one or two short sentences, plain words, no markdown, lists or emojis.' },
    listen: { type: 'boolean', description: 'True when you asked a question and need an answer.' }
  },
  required: ['actions','say','listen'],
  additionalProperties: false
};
The unit list is illustrative; keep only what the executors convert. The app converts units to kg and ml with units.ts; the model never converts.
- (1) WHERE EACH CONSTRUCT IS ALREADY SHIPPED:
- All properties required, with additionalProperties:false at every level: all 9 schemas (e.g. visionPrompt.ts:86-109, aiFeatures.ts:150-154, supplements.ts:334-341).
- String enum: visionPrompt.ts:72-76; aiFeatures.ts:316, 383, 449; supplements.ts:329 (24 values built from a runtime list, the largest; ~35 values is 1.5× that); supplements.ts:331.
- Top-level array of objects: visionPrompt.ts:57-102, workout.ts:466-479.
- Arrays of objects nested two levels deep: aiFeatures.ts:371-391 and 438-457.
- Top-level boolean: aiFeatures.ts:146, supplements.ts:317.
- Integer: aiFeatures.ts:443, workout.ts:471-473.
- -1 sentinel: aiFeatures.ts:142, 149; supplements.ts:320-321 and 308-309; converted to undefined at aiFeatures.ts:184-187.
- '' sentinel: aiFeatures.ts:298 (menu tweak), supplements.ts:306 (form).
- Empty array as 'nothing': visionPrompt.ts:41.
anyOf and oneOf are used nowhere. Avoid them, including a discriminated union of 35 per-action shapes: on Claude each such parameter counts toward the 16-parameter union cap ('exponential compilation cost'), and on Gemini they are untested.
- (1) VALIDATE IN CODE for both providers; Gemini output is raw JSON.parse. Write a normalisePlan modelled on normaliseResult:
- Lower-case each enum value and check it.
- Map -1, '' and 'none' to undefined.
- Require Number.isFinite, and clamp where it makes sense.
- Accept target_id only if it appears in the context id lists.
- Check each action type's required arguments in a table: if one is missing, do not run the action; ask.
- Never let a schema flag decide whether to ask for confirmation: deletes always need a spoken confirm and AI food always goes to the review card. Drop forbidden types even if one somehow appears.
- (2) EFFORT. Done in the working tree (claude.ts:51-55, :109), with no change to existing callers. Use effort: 'low' for the planner only; describeMeal and fixAnalysis stay at 'medium' for accuracy. The latency gain from 'low' is expected, not measured. Both claude-sonnet-5 and claude-opus-5 accept low through max. Gate Haiku 4.5 as its own change (snippet in the sequences); avoid importing vision.ts into claude.ts (import cycle).
- (3) SPOKEN ERRORS. Add a wrapper and keep describeApiError unchanged for the screens:
function spokenError(e: unknown): { say: string; openKeys: boolean } {
  if (e instanceof MissingApiKeyError) return { say: 'You have not added an AI key yet. I will open the key setup.', openKeys: true };
  if (e instanceof VisionApiError) {
    if (e.status === 0) return { say: 'I cannot reach the internet right now.', openKeys: false };
    if (e.status === 401 || e.status === 403) return { say: describeApiError(e), openKeys: false };
    if (e.status === 429) return { say: 'I am being rate limited. Give it a few seconds, then try again.', openKeys: false };
    if (e.status >= 500) return { say: 'The AI is busy right now. Try again in a minute.', openKeys: false };
    if (e.status === 200) return { say: 'I did not get a usable answer. Could you say that again?', openKeys: false };
    return { say: 'Something went wrong on the AI side.', openKeys: false };
  }
  return { say: 'Something went wrong.', openKeys: false };
}
Check aiKeyReady() before opening the mic. Check signal.aborted before speaking. Always show describeApiError(e) on screen. Import MissingApiKeyError and VisionApiError from '@/lib/vision' (re-exported at vision.ts:103).
- (4) SLIM VOICE CONTEXT, estimated at about 300-600 tokens. Build it with a new helper whose reads run in parallel.

Keep:
- The person line with age, sex and goal (coach.ts:65 format), which the teen rules need.
- Local time and the log day.
- Targets and eaten so far (coach.ts:66-67).
- Today's meals as 'id | title | category | kcal'. buildContext has titles only, and voice delete or edit needs ids.
- Water today.
- Weight unit (getWeightUnit, settings.ts:72) and the latest weight.
- The live session's state, plus the current exercise's id and kind.
- Saved meals and recipes as 'id | name', capped at about 30, most recent first.
- Loggable trackers as 'id | label | unit'.
- GLP-1 enabled and the medication label, with no dose.
- A summary of the visible review card and any pending confirmation.
- The last 3-6 exchanges.

Drop:
- Workouts from the last 14 days, recovery, sets per muscle, plateaus, ranks and XP.
- Glucose stats and latest tracker readings.
- The low-micronutrient list (buildReport), the 7-day daily totals, the pantry and kitchen.
- All library and suggestion options: for 'log a Big Mac', return text and search locally.

For deep questions, hand off to askCoach.
- (4) PROMPT CACHING (optional, unmeasured). Put only static rules and the action catalogue in system, and all per-turn data in parts. Add an optional cacheSystem?: boolean to StructuredRequest that sends system as [{ type: 'text', text: req.system, cache_control: { type: 'ephemeral' } }]. Tools render before system, so the planner's tool schema is cached with it. This pays off once the static prefix reaches 1024 tokens on Sonnet 5, 512 on Opus 5 or 4096 on Haiku 4.5; the default 5-minute TTL suits a voice session.
- (5) LATENCY:
- Add signal?: AbortSignal (abort on timeout or when the user speaks again).
- Add a shorter Gemini retry policy for voice. The worst case today is 9 requests plus 12.6 s of sleeps.
- Consider one retry on Claude 529 or 503 for voice only.
- Use the local fast path for yes, no, undo, cancel and stop, in the spirit of weeklyReview's rules fallback (weeklyReview.ts:402-412).
- Speak a filler after about 1.5 s.
- In hands-free mode, ignore empty or very short transcripts so noise does not burn free-tier quota.
- Expect the first turn after a schema change to be slower (grammar compilation).
- FOOD PATH. Default to the planner returning describe_food, then calling describeMeal(text) as a second call. It reuses the tuned prompt, the USDA macros and the guard, and corrections need fixAnalysis as a second call anyway per the spec. Use the single-call variant (NUTRITION_SCHEMA item shape embedded in the action, plus ITEM_RULES and an exported DESCRIBE_PROMPT) only if one call per utterance is a hard rule.
- PLANNER PROMPT RULES:
- Copy COACH_PROMPT's rules (coach.ts:197-201), weeklyReview PROMPT's style and safety lines (weeklyReview.ts:263, 268) and the GLP-1 line 'Records only — never advise on dosing.' (coach.ts:187).
- Amounts exactly as spoken, in the spoken unit; -1 when not said; never guess reps or a dose.
- Ids only from CONTEXT.
- Never emit actions outside the list, and never give calorie-target numbers.
- When CONTEXT lacks the answer, say so (coach.ts:201).
- No reasoning field in the schema.
- VERIFY:
- Run npx tsc --noEmit (AGENTS.md).
- Extend the e2e fetch fake to answer toolName 'plan_voice_turn' with a Claude tool_use block and a Gemini JSON text step.
- Make one live call per model (claude-sonnet-5, claude-opus-5, claude-haiku-4-5, gemini-3.8-flash) with a real key; tests never reach a provider, so the schema, the Haiku effort question and Gemini's enum handling stay unverified until then.
