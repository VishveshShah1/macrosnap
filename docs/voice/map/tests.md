# TEST HARNESS (e2e/lib.js, e2e/unit.js + e2e/unit/*.test.js, speech/AI fakes in round4/round5/assistant/keys/core/round2) for "Talk to MacroSnap" (map key: tests)

_Written 2026-11-25 by a read-only reader of the code, for the Talk to MacroSnap build. Verify details against the source before relying on them._

## Summary

Snapshot taken 2026-11-25 at 14:19. Other sessions were editing the same files while I mapped them:
- e2e/lib.js changed at 13:58 and 14:11. CHROME (lines 8-11) is now darwin-aware and exported (line 180), so the task's claim that lib.js:8 hard-codes the Windows path is no longer true. onboard() now waits 1200 ms and retries 'Start tracking' (lines 121-129).
- src/lib/claude.ts gained StructuredRequest.effort (lines 51-55, used at 109).
- src/lib/assistantTypes.ts appeared at 14:12. It is the contract: modules assistant.ts, assistantActions.ts, speech(.web).ts, voiceMode.ts and voice-mode.tsx; ACTION_TYPES; PlannedAction with 13 always-present fields; PlanResult {say, actions}; LocalIntent 'yes'|'no'|'undo'|'stop'.
- e2e/round2.js changed at 14:17 (pdfText now calls python3).
- All file:line references below are as of 14:19. Nothing was run here.

How suites work:
- start() serves dist/ with scripts/serve-dist.js on a port and opens headless Chrome at 390x844 mobile size.
- It auto-accepts every dialog and seeds a fake Gemini key and model on every new document.
- With fakeAi, it wraps window.fetch so any generativelanguage.googleapis.com call returns HTTP 200 with {status:'completed', output_text: JSON.stringify(fakeAi(body))}.
- body is the raw JSON string: {model, input:[{type:'text', text:<system>}, ...parts], response_format:{type:'text', mime_type:'application/json', schema}}.
- Gemini bodies carry no toolName and no effort. To tell calls apart, JSON.parse the body and check:
  - planner: the schema root has 'say' and 'actions';
  - fixAnalysis: the last part contains "The person's correction:";
  - describeMeal: the last part starts with 'What I ate: ', checked after the fixAnalysis test.
- Suites wait with t.has(text) (polls body.innerText), take screenshots with t.shot, and report through t.step (FAIL line plus a FAIL-<name>.png), t.ok (PASS line) and t.finish (exits 1 only if there is a FAIL).

Unit tests:
- unit.js lists e2e/unit/*.test.js and runs each in its own child process.
- TypeScript is transpiled per file with no type check. '@/' maps to src/. react-native and expo* become an inert Proxy stub. The resolver picks native files, never *.web.ts.
- Awaiting any stubbed call never settles, and the process then exits 0. That is a false PASS, so keep tested logic synchronous and free of native imports.

Speech fakes for voice.js:
- round4 and round5 replace both SpeechRecognition constructors with an object that speaks automatically when started. round5 speaks window.__said on every start(), which would loop forever in a listen, speak, listen cycle.
- voice.js therefore needs a push-driven recogniser: window.__hear(text) speaks into the active instance. It must also count starts, overlaps and starts made while TTS is speaking.
- speechSynthesis must be replaced with Object.defineProperty, recording what was spoken and firing 'end'. A navigator.wakeLock fake is worth adding.
- The fake planner should return full PlannedAction objects (an act() helper).

Checking results:
- There is no handle on the database from the page. Check the UI and reload to prove a change was saved.
- For exact rows (weights in kg, med_doses.dose_mg, sets), download a backup JSON. Use round2's CDP download helper, then Settings → 'Export a backup' → 'Save backup file'.

Run commands, from macrosnap/:
- node e2e/unit.js [e2e/unit/assistant.test.js]
- npm run build:web && node e2e/voice.js (port 8820)

## Functions

### start — e2e/lib.js:17

```ts
async function start({ port, name, base = process.argv[2], fakeAi, colorScheme = 'dark', withKey = true })
```

**Purpose:** Spawns `node scripts/serve-dist.js <port>` unless base (or argv[2]) is given, sleeps 800 ms, launches Chrome at CHROME (lib.js:8-11) with headless:'new' (puppeteer adds --headless=new --mute-audio, ChromeLauncher.js:201), a fresh incognito BrowserContext and a 390x844 @2x isMobile+hasTouch page, emulates prefers-color-scheme, wipes and recreates e2e/out/<name>. Returns t = { p, BASE, out, problems, results, browser, ctx, ok, has, text, shot, clickText, clickLabel, step, onboard, restore, finish }.

**Side effects:** p.on('dialog', d => d.accept()) (lib.js:33) auto-accepts EVERY window.confirm/alert. pageerror + console errors are collected into problems (34-35). evaluateOnNewDocument (36-45) runs on every new document (goto/reload, not router pushes): with withKey it sets localStorage macrosnap.geminiApiKey='test-key-not-real' and macrosnap.visionModel='gemini-3.8-flash', and forces navigator.share/canShare undefined so exports download. fakeAi installs exposeFunction('__fakeAi') + a fetch wrapper (46-59). The Chrome profile goes on D: only if D: exists (23); on the Mac puppeteer uses its own temp profile. The server child's piped stdio is never read, so EADDRINUSE fails silently.

**Undo:** t.finish()

### fakeAi option: window.__fakeAi + in-page fetch wrapper — e2e/lib.js:46

```ts
await p.exposeFunction('__fakeAi', (body) => JSON.stringify({ status: 'completed', output_text: JSON.stringify(fakeAi(body)) }));   // fakeAi: (body: string) => object, called synchronously
```

**Purpose:** Wrapper (50-58): if url includes 'generativelanguage.googleapis.com', await window.__fakeAi(init.body) and return new Response(text, {status: 200}). gemini.ts extractText (52-71) takes output_text; geminiStructured JSON.parses it (148-152); geminiChat returns it as the coach's text. Structured body (gemini.ts:143-147 + toInput 129-138): {model, input:[{type:'text',text:<system>}, ...parts ({type:'text',text} | {type:'image',data,mime_type})], response_format:{type:'text', mime_type:'application/json', schema:<req.schema minus additionalProperties>}}. Chat body (160-166): {model, input:[system, {type:'text', text:'User: ...\n\nCoach: ...\n\nCoach:'}]} with no response_format.

**Side effects:** Only that host is faked: api.anthropic.com, api.nal.usda.gov and openfoodfacts go to the real network. keyCheck's /v1beta/models is answered by the fake too. fakeAi must be synchronous (a Promise becomes '{}'). It must not throw: the page fetch then rejects and the app sees VisionApiError(0,'Could not reach the Gemini API...') (gemini.ts:115-116). It must return an object: undefined leaves no output_text and gives 'Gemini returned an empty answer.' (gemini.ts:125). It always returns 200, so the 5xx retry chain never runs.

**Undo:** none

### t.ok / t.step / t.finish (reporting) — e2e/lib.js:63

```ts
ok: (n, d = '') => results.push(`PASS ${n}${d ? ' — ' + d : ''}`)   |   async step(name, fn)   (lib.js:76)   |   async finish()   (lib.js:145)
```

**Purpose:** step runs fn. On a throw it pushes `FAIL ${name} — <first line of e.message>` and screenshots out/FAIL-<name with \W+ replaced by _>.png; later steps still run. ok pushes the PASS line; a step that neither throws nor calls ok reports nothing. finish prints the results, then 'PROBLEMS:' (deduped, first 15) or 'no page errors', closes Chrome, kills the server, removes the D: profile, and calls process.exit(1) only if a FAIL line exists.

**Side effects:** Page errors and console errors are printed but never fail the run (147, 151).

**Undo:** none

### t.has / t.text (screen waits) — e2e/lib.js:65

```ts
has: (s, timeout = 10000) => p.waitForFunction((x) => document.body.innerText.replace(/<U+202F>/g, ' ').includes(x), { timeout }, s)   |   text: () => p.evaluate(() => document.body.innerText.replace(/<U+202F>/g, ' '))   (lib.js:66)
```

**Purpose:** The screen-wait primitive. It polls innerText for a substring, with Chrome's narrow no-break space in times normalised. Landmarks in use: 'kcal left' = Today loaded (15-20 s), "What's your main goal?" = onboarding (20 s), 'Restored' after a restore, 'Tap the shutter' = scan, '0.75 / ' = sampleBackup's water card.

**Side effects:** innerText excludes input/textarea values: review-card item names and the title are inputs (core.js:59), so assert on kcal text. It matches anywhere on the page, including earlier turns and any transcript or caption UI.

**Undo:** none

### t.clickText / t.clickLabel — e2e/lib.js:68

```ts
async clickText(label, timeout = 8000)   // waitForSelector(`::-p-xpath(//*[normalize-space(text())=${JSON.stringify(label)}])`) then el.click()   |   async clickLabel(label, timeout = 8000)   // waitForSelector(`[aria-label=${JSON.stringify(label)}]`) then el.click()   (lib.js:72)
```

**Purpose:** clickText matches an element whose OWN text node equals label after whitespace normalisation. clickLabel matches an RN accessibilityLabel, which react-native-web renders as aria-label. Both click with the mouse at the element's centre.

**Side effects:** Number boxes select their text on focus and can swallow the first keystroke. Use round4.js:56-67 typeInto() (select, wait 350 ms, select, type, verify, retry x3) or core.js:77-80.

**Undo:** none

### t.shot — e2e/lib.js:67

```ts
shot: (n) => p.screenshot({ path: path.join(out, `${n}.png`) })
```

**Purpose:** Viewport PNG (780x1688 px) to e2e/out/<suite name>/<n>.png. Naming convention: '01-today', '02-...'.

**Side effects:** out/<name> is deleted at every start() (lib.js:30).

**Undo:** none

### t.onboard — e2e/lib.js:85

```ts
async onboard({ shots = false, until = 'kcal left' } = {})
```

**Purpose:** Goes to BASE+'/' and walks the wizard: age 17, 178 cm, 72 kg, 'Continue' on every other step, then 'See my plan'. Changed at 14:11 (121-129): sleeps 1200 ms, then clicks 'Start tracking' up to 3 times while location.pathname === '/onboarding', then waits for `until` (15 s). On a stall it prints 'ONBOARD STALL {url, locks, text}'.

**Side effects:** Usually a suite's first navigation, so register every evaluateOnNewDocument fake before calling it. With withKey:false it ends on /keys ('Turn on the AI').

**Undo:** none (fresh context per run)

### t.restore — e2e/lib.js:136

```ts
async restore(snapshot, timeout = 15000)
```

**Purpose:** Writes out/backup.json, goes to /settings, clicks 'Restore from a backup', accepts the file chooser and waits for 'Restored'. Replaces all data (db.ts restoreSnapshot at 1822).

**Side effects:** importPrefs (settings.ts:180) only sets keys present in the backup; it never deletes. lib's withKey script re-seeds the Gemini model on the next document anyway. Leaves you on /settings, so goto '/' and wait for 'kcal left'.

**Undo:** none (restore another snapshot)

### sampleBackup — e2e/lib.js:158

```ts
function sampleBackup()
```

**Purpose:** Restorable fixture:
- breakfasts 'Porridge today' and 'Porridge 1..3', 180 kcal each;
- water today 750 ml;
- weights 73.0 / 72.4 / 72.0 kg;
- profile: male, 17, 178 cm, 72 kg, maintain, calorie_target 2410, protein 130;
- saved meal 'Morning coffee' (5 kcal);
- trackers blood_pressure 118/76, a1c 5.4, waist 80.5;
- one 16:8 fast;
- prefs {'macrosnap.hardcore':'1'};
- empty workoutSets and recipes (suites add rows with exercise_name).

**Side effects:** Voice fixtures: 'Porridge today' (delete target), the water card '0.75 / ' (+500 ml gives '1.25 / '), 'Morning coffee' (fuzzy log_saved), calorie_target 2410 (must not change by voice).

**Undo:** none

### sleep / dayKey / daysAgo / CHROME (exports) — e2e/lib.js:12

```ts
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const dayKey = (d) => `YYYY-MM-DD`; const daysAgo = (n) => dayKey(new Date(Date.now() - n * 86400000)); module.exports = { start, sampleBackup, sleep, dayKey, daysAgo, CHROME }  (lib.js:180)
```

**Purpose:** Shared helpers. CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' on darwin (lib.js:8-11, exported since 14:11).

**Side effects:** none

**Undo:** none

### unit.js module resolver + native stub — e2e/unit.js:14

```ts
Module._resolveFilename = function (request, parent, ...rest) { if (request.startsWith('@/')) request = path.join(SRC, request.slice(2)); if (native(request)) return STUB; ... }
```

**Purpose:** Maps '@/x' to src/x. Requests matching /^(react-native|expo|@expo\/|expo-|@react-native|react-native-)/ (unit.js:20) resolve to os.tmpdir()/macrosnap-unit-stub.js. The stub is a Proxy returning itself for every property, call and `new`, with __esModule true, default = itself and Platform = {OS:'web', select:(o)=>o.web??o.default}. Relative and absolute requests try '', '.ts', '.tsx', '/index.ts' (25-28).

**Side effects:** No platform resolution: './voice' gives voice.ts, './kv' gives kv.ts (secure-store stub), '@/widget/update' gives update.tsx; a *.web.ts loads only when required by full filename. Calling a stub returns the Proxy. `await stub()` never settles, because its then() swallows the callbacks; when the event loop drains, the child exits 0.

**Undo:** none

### unit.js TypeScript hook — e2e/unit.js:31

```ts
require.extensions[ext] = (m, filename) => { const out = ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }); m._compile(out.outputText, filename); }
```

**Purpose:** Compiles .ts/.tsx one file at a time with typescript 6.0.3 from macrosnap/node_modules. Types are erased and never checked.

**Side effects:** Type errors pass unit tests; `npx tsc --noEmit` is the type check. Node has no window, document or localStorage. Node 21+ does have a global navigator.

**Undo:** none

### unit.js runner / test discovery — e2e/unit.js:40

```ts
if (process.argv[2]) { require(path.resolve(process.argv[2])); } else { for (const f of fs.readdirSync(path.join(__dirname, 'unit')).filter((x) => x.endsWith('.test.js'))) { execFileSync(process.execPath, [__filename, path.join(__dirname, 'unit', f)], { stdio: 'inherit' }); } }
```

**Purpose:** Discovery: every e2e/unit/*.test.js, with no registry. Each file runs in a child process that re-executes unit.js, so the hooks are installed. A non-zero child exit counts as a failed suite. Output: '=== <file>' headers, then 'all unit suites passed' or 'N suite(s) failed'. Exits 1 if any suite failed (53-54).

**Side effects:** argv[2] is resolved against the CWD. Running a test with plain `node e2e/unit/x.test.js` skips the TS and alias hooks and fails. Each run rewrites the stub file in tmpdir (15-19).

**Undo:** none

### unit test file pattern — e2e/unit/insights.test.js:8

```ts
let fail = 0; const check = (name, cond, extra) => { if (!cond) fail++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${extra ? ` — ${extra}` : ''}`); };  ...  console.log(fail ? `${fail} FAILED` : 'all passed'); process.exit(fail ? 1 : 0);  (insights.test.js:111-112)
```

**Purpose:** House style:
- CommonJS: `const A = '../../src/lib/'; const { fn } = require(A + 'file.ts');` with an explicit .ts extension (insights.test.js:1-6);
- synchronous checks;
- an explicit exit code.
Table style is in voiceset.test.js:3-99: rows of [said, kind, unit, expected], FAIL lines showing got/want, and `${passed}/${total} passed`.

**Side effects:** The file must call process.exit(fail ? 1 : 0). An uncaught throw also exits 1.

**Undo:** none

### FakeRecognition (round4, fixed sentence) — e2e/round4.js:29

```ts
class FakeRecognition { constructor() { this.continuous = false; this.interimResults = false; this.lang = 'en-US'; } start() { setTimeout(() => this.onresult?.({ results: [{ isFinal: false, 0: { transcript: 'how much protein' } }] }), 150); setTimeout(() => { this.onresult?.({ results: [{ isFinal: true, 0: { transcript: 'how much protein did I eat today' } }] }); this.onend?.(); }, 400); } stop() { this.onend?.(); } abort() {} }  window.SpeechRecognition = FakeRecognition; window.webkitSpeechRecognition = FakeRecognition;
```

**Purpose:** Registered with evaluateOnNewDocument after start() and before t.onboard(). Chrome has both the prefixed and unprefixed constructors, so both are replaced (48-50). The suite clicks the 'Voice typing' label and waits until the coach textarea value is 'How much protein did I eat today' (171-181).

**Side effects:** Uses property handlers only (onresult/onend). No EventTarget, no onerror, no state.

**Undo:** none

### FakeRecognition with window.__said (round5) — e2e/round5.js:36

```ts
window.__said = '80 kilos for 8'; class FakeRecognition { constructor() { this.continuous = true; ... } start() { const said = window.__said; /* interim = first 2 words at 150 ms; final + onend at 450 ms */ } stop() { this.onend?.(); } abort() {} }
```

**Purpose:** The suite changes what is heard with p.evaluate(() => { window.__said = 'what a great day'; }) before clicking the 'Say your set' label (round5.js:164-172). Voice-set assertions (148-177): 'Logged 80 kg × 8', 'Heard “80 kilos for 8”', 'Set 1'; clickLabel('Undo the set you said') gives 'No sets yet.'; 'Didn’t catch a set in that'; 'How many reps?'.

**Side effects:** Speaks on EVERY start(), so in a listen, speak, listen loop the same phrase re-fires forever. __said resets on each new document.

**Undo:** none

### keys.js page-level fetch wrapper — e2e/keys.js:11

```ts
await p.evaluateOnNewDocument(() => { const real = window.fetch.bind(window); window.fetch = async (input, init) => { const url = typeof input === 'string' ? input : input.url; const h = new Headers(init?.headers || {}); const json = (body, status) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }); ... return real(input, init); }; });
```

**Purpose:** Fakes by URL and headers without start's fakeAi:
- Gemini /v1beta/models: by x-goog-api-key prefix;
- Anthropic /v1/models and /v1/messages: by x-api-key, with error body {type:'error', error:{type:'invalid_request_error', message}} at 400/401;
- USDA: by api_key in the query.
Starts with withKey:false (keys.js:8).

**Side effects:** A wrapper registered after start() wraps lib's wrapper, because scripts run in registration order. It can intercept selected calls (an error turn, the Claude path) and pass everything else on.

**Undo:** none

### round2 CDP download helper — e2e/round2.js:10

```ts
const DL = path.join(t.out, 'downloads'); fs.mkdirSync(DL, { recursive: true }); const cdp = await p.createCDPSession(); await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DL, browserContextId: t.ctx.id }); const waitForDownload = async (pattern, timeout = 15000) => { ... fs.readdirSync(DL).find((x) => pattern.test(x) && !x.endsWith('.crdownload')) ... };
```

**Purpose:** The proven way to read app data as a file: exports fall back to an anchor download because navigator.share is undefined (lib.js:43). It is the basis for dbSnapshot() through the backup JSON.

**Side effects:** core.js never downloads the backup; it only checks that 'Save backup file' appears (core.js:170-175). round2 has downloaded CSV and PDF files with this helper.

**Undo:** none

### assistant.js: bubble tap + request capture — e2e/assistant.js:4

```ts
let lastPrompt = ''; fakeAi: (body) => { lastPrompt = body; return { reply: 'ok' }; }   |   const box = async () => (await p.$('[aria-label="Open AI assistant"]'))?.boundingBox();   |   await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2);   (assistant.js:59-60)
```

**Purpose:** Captures each request in a Node closure and checks needles later; it polls up to 30 x 300 ms for lastPrompt (63-66). Taps the bubble at its box centre after waitForSelector plus sleep(800) (36-37), because the bubble springs into its corner on mount. A drag is mouse down, 10 moves, mouse up, then sleep(900) (16-23).

**Side effects:** round5.js:21-31 and 189-197 use the same capture to check that a saved weekly review makes no second request.

**Undo:** none

### startVoice (web), the contract the fake must satisfy — src/lib/voice.web.ts:50

```ts
export async function startVoice(cb: VoiceCallbacks, opts: VoiceOptions = {}): Promise<VoiceHandle | null>
```

**Purpose:** - Creates `new (window.SpeechRecognition ?? window.webkitSpeechRecognition)()` (ctor 29-33).
- Sets continuous = !opts.single, interimResults = true, lang = navigator.language || 'en-US' (58-60).
- onresult rebuilds the text from the WHOLE e.results list using r.isFinal and r[0].transcript; committed = the finals, and cb.onText gets finals + interim (64-75).
- onerror ignores 'aborted', and ignores 'no-speech' once something was committed; other codes map to MESSAGES (76-80).
- onend calls cb.onEnd(committed) once (81-85).
- If start() throws, cb.onError gets 'Voice typing could not start. Try again.' (86-91).
- The handle's stop() calls rec.stop(); cancel() nulls the handlers, then calls rec.abort() (92-101).

**Side effects:** voiceSupported() (35-37) is read once at mount through useState (mic-button.tsx:40; SayYourSet in log-exercise.tsx:695), so the fake must exist before the bundle runs.

**Undo:** handle.cancel()

### useVoiceInput / MicButton — src/components/mic-button.tsx:33

```ts
export function useVoiceInput(value: string, onChangeText: (text: string) => void, onDone?: (text: string) => void): VoiceInput
```

**Purpose:** Dictation into a text field over a continuous session. compose() capitalises the first letter when the field is empty, which is why round4 expects 'How much...'. MicButton aria-label is 'Voice typing' or 'Stop voice typing' (112). Status line: 'Listening… tap the mic when you’re done' (78).

**Side effects:** Mounted in the coach, the describe panel (add-panels.tsx:31) and others. Any screen using it reads voiceSupported at mount.

**Undo:** none

### AiBubble (current tap target) — src/components/ai-bubble.tsx:24

```ts
export function AiBubble()
```

**Purpose:** aria-label 'Open AI assistant' (92). A tap is a PanResponder release with |dx|+|dy| < 6, which today runs router.push('/coach') (70-73). The corner is saved in macrosnap.aiCorner.

**Side effects:** Renders nothing without a profile or on the HIDDEN routes '/coach', '/onboarding', '/capture', '/scan', '/session', '/review', '/keys' (18, 86). The voice loop must not depend on the bubble being mounted; drive speech through the fake.

**Undo:** none

### geminiStructured / interact / withFallbacks — src/lib/gemini.ts:140

```ts
export async function geminiStructured(apiKey: string, modelId: string, req: StructuredRequest): Promise<unknown>
```

**Purpose:** Builds the body fakeAi receives (143-147) and JSON.parses output_text (148-152). interact (107-127) POSTs to https://generativelanguage.googleapis.com/v1beta/interactions with x-goog-api-key. req.toolName, toolDescription and effort are NOT sent.

**Side effects:** withFallbacks (88-105) retries 500/502/503/504 after 1200 ms and then 3000 ms, on each of up to 3 models (FALLBACK_MODELS at 79). A 404 skips to the next model; any other status throws at once.

**Undo:** none

### claudeStructured (Claude path, not faked by lib.js) — src/lib/claude.ts:101

```ts
export async function claudeStructured(apiKey: string, modelId: string, req: StructuredRequest): Promise<unknown>
```

**Purpose:** Body: tools [{name: req.toolName, description, strict: true, input_schema}] (110), tool_choice {type:'tool', name} (112), output_config {effort: req.effort ?? 'medium'} (109; the effort field was added at 14:00, claude.ts:51-55, and voice turns pass 'low'). Returns content.find(b => b.type === 'tool_use').input (115-119).

**Side effects:** A Claude fake must answer {content:[{type:'tool_use', name:<toolName>, input:{...}}], stop_reason:'tool_use'}. You CAN route on tools[0].name here. To test this path, use a keys.js-style wrapper plus a script registered after start() that sets localStorage macrosnap.anthropicApiKey and macrosnap.visionModel='claude-sonnet-5'.

**Undo:** none

### describeMeal (second AI call after a log_food action) — src/lib/aiFeatures.ts:37

```ts
export async function describeMeal(text: string): Promise<DescribedMeal>
```

**Purpose:** system = DESCRIBE_PROMPT + ITEM_RULES (17); parts [{type:'text', text:`What I ate: ${text.trim()}`}] (40); schema NUTRITION_SCHEMA with properties dish_name, confidence, items, notes (visionPrompt.ts:46-108). Then guardAnalysis(normaliseResult(raw)) and matchDescribedItems(result.items).

**Side effects:** The fake returns {dish_name, confidence, notes, items: FoodItem[]}. Items whose usda_query matches the bundled USDA database get USDA macros instead of the faked numbers.

**Undo:** none

### fixAnalysis (fix_food) — src/lib/aiFeatures.ts:63

```ts
export async function fixAnalysis(input: { title: string; items: FoodItem[]; correction: string; photoBase64?: string; }): Promise<{ result: AnalysisResult; warnings: Warning[] }>
```

**Purpose:** Last text part (84-90): 'Your previous estimate:\n<JSON {dish_name, items[name, estimated_grams, calories, protein_g, carbs_g, fat_g]}>\n\nThe person's correction: "<correction>"\n\n<FIX_INSTRUCTIONS>'. With no photo, system = DESCRIBE_PROMPT + ITEM_RULES (93), the same as describeMeal.

**Side effects:** Route on "The person's correction:" BEFORE 'What I ate: '. The result goes back through guardAnalysis; items flagged macrosFromUsda are matched to USDA again.

**Undo:** none

### guardAnalysis — src/lib/guards.ts:114

```ts
export function guardAnalysis(result: AnalysisResult): { result: AnalysisResult; warnings: Warning[] }
```

**Purpose:** Pure (it imports only types), so it can be unit-tested. guardItem (33-111):
- clamps negative numbers;
- caps sugar at carbs + 1;
- replaces calories with 4P + 4C + 9F when they drift more than 25% from it (68), with a warning;
- raises an error above 9.5 kcal/g, 2500 g or 3000 kcal.
An empty item list is an error; confidence below 0.5 is a warning (133).

**Side effects:** Fake food must be Atwater-consistent or the kcal shown will change. Example: {calories: 4000, P 1, C 1, F 1} becomes 17 kcal.

**Undo:** none

### matchDescribedItems / withDatabaseMacros — src/lib/microMatch.ts:108

```ts
export async function matchDescribedItems(items: FoodItem[]): Promise<FoodItem[]>   |   export function withDatabaseMacros(item: FoodItem, food: DbFood): FoodItem   (85)
```

**Purpose:** For foods described in words: when an item's usda_query top match scores >= AUTO_MATCH_SCORE (114), calories, protein, carbs, fat, sugar and sodium are recomputed from USDA per-100 g values times the grams, and macrosFromUsda is set to true.

**Side effects:** This is why faked describeMeal items should carry no usda_query: the faked numbers then reach the card and the meals row unchanged.

**Undo:** none

### confirmDestructive — src/lib/confirm.ts:11

```ts
export function confirmDestructive(title: string, message: string, actionLabel: string, onConfirm: () => void | Promise<void>): void
```

**Purpose:** On web it calls window.confirm(`${title}\n\n${message}`) (18). Today's delete uses it (index.tsx:155-160).

**Side effects:** lib.js:33 auto-accepts dialogs, so a voice delete that falls back to this passes e2e silently. Count dialogs in the suite.

**Undo:** none

### exportSnapshot (backup JSON shape for dbSnapshot) — src/lib/db.ts:1752

```ts
export async function exportSnapshot(): Promise<Snapshot>
```

**Purpose:** What a downloaded backup contains (Snapshot type at 1704-1724):
- profile (calorie_target, ...);
- meals (title, day, category, calories, protein_g, carbs_g, fat_g, items as a JSON string, source, confidence, timestamp);
- water [{day, ml}];
- weights [{day, weight_kg, timestamp}], with day UNIQUE (db.ts:98);
- savedMeals and recipes;
- workoutSets (adds exercise_name, weight_kg, reps, set_type, rpe, duration_s, added_kg, bodyweight_kg);
- extra.{fasts, tracker_entries, custom_trackers, progress_photos, plan_entries, shopping_items, med_doses(medication, dose_mg, site, note, day), side_effects, workout_sessions, supplements} (EXTRA_TABLES at 1727-1730);
- prefs (BACKED_UP_PREFS; never keys).

**Side effects:** File name: macrosnap-backup-<dayKey>.json (backupFormat.ts:10-11); a second export on the same day arrives as '... (1).json'. UI path: 'Export a backup' (settings.tsx:443), then 'Save backup file' (451), then shareBackup's anchor download (backup.web.ts:41-61).

**Undo:** none

### addWater (assertion + undo semantics) — src/lib/db.ts:644

```ts
export async function addWater(day: string, deltaMl: number): Promise<number>
```

**Purpose:** Upserts a delta into water(day PK, ml), clamped at 0 (647). Today renders `${(ml/1000).toFixed(2)} / ${(goal/1000).toFixed(1)} L · ${cup} ml cups` (index.tsx:399): sampleBackup shows '0.75 / ' and +500 ml shows '1.25 / '. The default cup is 250 ml (targets.ts:260, getWaterCupMl).

**Side effects:** Callers then call refresh() (index.tsx:163-166).

**Undo:** addWater(day, -deltaMl) (index.tsx:252); exact only if the add was not clamped

### addWorkoutSet / deleteWorkoutSet (voice-set precedent) — src/lib/db.ts:998

```ts
export async function addWorkoutSet(exerciseId: number, weightKg: number, reps: number, day: string = dayKey(), extra: SetExtras = {}): Promise<number>   |   export async function deleteWorkoutSet(id: number): Promise<void>   (1028)
```

**Purpose:** SayYourSet logs at once and keeps the id for Undo (log-exercise.tsx:238, 260-290). Labels: 'Say your set' / 'Stop listening' (731), 'Logged <label>' (760), 'Undo the set you said' (762), 'Heard “...”' (772). weight_kg is the load in kg.

**Side effects:** UI updates through load() and updateGymWidget() (245, 289).

**Undo:** deleteWorkoutSet(id)

### logDose (GLP-1) — src/lib/glp1.ts:97

```ts
export async function logDose(d: { medication: string; doseMg: number | null; site: string | null; note?: string; timestamp?: number }): Promise<void>
```

**Purpose:** Records a dose. Medication ids include 'semaglutide' and 'tirzepatide' (glp1.ts:21-28). Assert through the backup's extra.med_doses[].dose_mg.

**Side effects:** Returns void with no row id, so a voice Undo needs another way to find the row. doseMg may be null.

**Undo:** deleteDose(id) (glp1.ts:110) once the id is known

### assistantTypes.ts contract (new at 14:12) — src/lib/assistantTypes.ts:28

```ts
export const ACTION_TYPES = ['open_screen','log_food','log_saved','copy_meals','add_water','log_supplement','delete_meal','scan_food','scan_barcode','confirm','cancel','fix_food','log_weight','log_tracker','log_glucose','start_fast','end_fast','log_glp1_dose','log_side_effect','start_workout','log_set','repeat_set','start_rest','stop_rest','rest_status','next_exercise','finish_workout','plan_meal','add_shopping','set_reminder','set_units','set_appearance','set_rest_length','undo','hands_free','stop'] as const;   |   export interface PlannedAction { type; screen; text; name; meal; day; from_day; amount; amount2; unit; time; on; option }  (110-139)   |   export interface PlanResult { say: string; actions: PlannedAction[] }  (142-147)   |   export type LocalIntent = 'yes' | 'no' | 'undo' | 'stop'  (227)
```

**Purpose:** Pure: it imports only types (targets, types), so it can be required in unit tests. Every PlannedAction field is always present, and unused ones are null. ACTION_UNITS (78-99), ACTION_MEALS (104), ACTION_DOCS (153-196). Outcome types: DoneChip (title like 'Water +500 ml', 'Logged 80 kg × 6'; optional undo), PendingFood, PendingConfirm, ActionOutcome. Planned modules: assistant.ts, assistantActions.ts, speech.ts / speech.web.ts (TTS and keep-screen-on), voiceMode.ts, components/voice-mode.tsx (7-11).

**Side effects:** reset/restore/API-key/calorie-target actions are absent from ACTION_TYPES. A unit test can lock that in, and the executor must still reject any out-of-enum type a fake or a non-compliant model returns.

**Undo:** none

### unitToKg / kgToUnit — src/lib/units.ts:16

```ts
export function unitToKg(value: number, unit: WeightUnit): number   |   export function kgToUnit(kg: number, unit: WeightUnit): number   (12)
```

**Purpose:** KG_PER_LB = 0.45359237 (10). Pure, for unit tests: 160 lb is 72.5748 kg; voiceset.test.js rounds to 0.1, so 185 lb is 83.9.

**Side effects:** Unit preference macrosnap.weightUnit ('lb', otherwise kg; settings.ts:9, 72). Set it in an evaluateOnNewDocument script for runs in pounds.

**Undo:** none

### normalizeForSearch / matchesSearch — src/lib/search.ts:9

```ts
export function normalizeForSearch(value: string): string   |   export function matchesSearch(haystack: string, query: string): boolean   (27)
```

**Purpose:** Pure and import-free, a base for fuzzy names: lowercases, drops ’ and ', turns other non-alphanumerics into spaces; matches when every query token is contained, or failing that when the compacted (space-free) strings contain each other.

**Side effects:** It filters but does not rank. 'bench press' matches 5 seeds (Barbell, Close-Grip, Dumbbell, Incline Barbell, Smith Machine), and 'lat pull down' matches both 'Lat Pulldown' and 'Close-Grip Lat Pulldown'.

**Undo:** none

### parseSpokenSet — src/lib/voiceSet.ts:147

```ts
export function parseSpokenSet(said: string, opts: { unit: WeightUnit; kind: ExerciseKind }): SpokenSetResult
```

**Purpose:** Pure parser for spoken sets (log_set.text goes through it, per assistantTypes.ts:18). 58 cases plus 3 error cases in voiceset.test.js. It never guesses reps.

**Side effects:** none

**Undo:** none

### timestampForDay — src/lib/logging.ts:13

```ts
export function timestampForDay(day: string): number
```

**Purpose:** Pure: returns Date.now() for today, otherwise that day at the current clock time. logging.ts imports db and settings at module level, which is fine under the stub at import time.

**Side effects:** Do not call its async siblings in unit tests (they hang).

**Undo:** none

## Sequences

### Write e2e/unit/assistant.test.js (pure logic). Picked up automatically; no registration

1. Keep the logic under test in code that imports no native modules at call time and is synchronous: the LocalIntent matcher (the type is assistantTypes.ts:227; the function is not written yet), fuzzy name lookup, action validation and safety rules, and amount/unit conversion. Pass data in as arguments: transcript, what is pending, exercise names, saved-meal titles, weight unit, cup size. Water 'glass'/'cup' depend on getWaterCupMl() (async kv, targets.ts:260), so take the cup size as a parameter. assistantActions.ts will call db and kv, so its executors cannot be unit-tested under the stub.
2. Create e2e/unit/assistant.test.js; the name must end in .test.js. Header: const A = '../../src/lib/'; const T = require(A + 'assistantTypes.ts'); const { unitToKg, kgToUnit } = require(A + 'units.ts'); const { guardAnalysis } = require(A + 'guards.ts'); const { SEED_EXERCISES } = require(A + 'exercises.ts'); const R = require(A + '<the pure module>.ts');
3. Reporting plus a guard against the stub's silent exit 0: let fail = 0, done = false; const check = (name, cond, extra) => { if (!cond) fail++; console.log((cond ? 'ok   ' : 'FAIL ') + name + (extra ? ' — ' + extra : '')); }; process.on('beforeExit', () => { if (!done) { console.log('FAIL ended early: something awaited a stubbed native call'); process.exit(1); } });
4. Contract checks (pure, available today): for (const bad of ['reset_all','reset','restore','restore_backup','set_api_key','set_key','set_calorie_target','set_targets']) check('no ' + bad + ' action', !T.ACTION_TYPES.includes(bad)); check('every action documented', T.ACTION_TYPES.every((a) => typeof T.ACTION_DOCS[a] === 'string'));
5. Local matcher table [said, state, want]: 'yes' / 'Yes.' / 'yeah' / 'yep' with a card waiting → 'yes'; 'no' / 'nope' → 'no'; 'no, make it three eggs' → null (a correction goes to the planner as fix_food); 'undo' / 'undo that' → 'undo'; 'stop' / 'stop listening' → 'stop'; 'yesterday I had pizza' → null (word boundary); 'yes' with nothing pending → whatever the design says (null sends it to the planner).
6. Fuzzy names over SEED_EXERCISES.map(e => e.name) (exercises.ts:65, 101 names): 'lat pull down' → 'Lat Pulldown' (not 'Close-Grip Lat Pulldown'); 'pullups' → 'Pull-Up' (not 'Assisted Pull-Up Machine'); 'captains chair' → 'Captain’s Chair Knee Raise' (the seed uses a curly apostrophe); 'incline bench' → 'Incline Barbell Bench Press'; 'bench press' → your policy for 5 hits (ask, or 'Barbell Bench Press'); 'zumba' → null. Saved meals: 'my coffee' and 'morning coffee' against ['Morning coffee', 'Protein shake'] → 'Morning coffee'.
7. Validation and safety, with actions built by an act() helper (see the voice.js steps):
- reject any type not in ACTION_TYPES;
- delete_meal must yield a pending confirm and never run on the first turn;
- accept log_glp1_dose only when amount appears in the transcript: ('I took my 0.5 milligram Ozempic shot', amount 0.5, unit 'mg') is ok, ('log my Ozempic shot', 0.5) is rejected or asked;
- log_food never logs directly; it must produce a pending food card;
- reject add_water amount <= 0 or NaN, and units outside ACTION_UNITS;
- log_weight in lb is stored in kg;
- no target changes.
8. Units: check('160 lb', Math.abs(unitToKg(160, 'lb') - 72.5748) < 1e-3); check('100 kg in lb', Math.abs(kgToUnit(100, 'lb') - 220.462) < 1e-2); water: 1 l → 1000 ml; 'oz' → the fluid-ounce constant you pick (29.5735 ml US); 2 glasses with a 250 ml cup → 500 ml.
9. Guard cases: const g = guardAnalysis({ dish_name: 'x', confidence: 0.8, notes: '', items: [{ name: 'Cake', estimated_grams: 100, calories: 4000, protein_g: 1, carbs_g: 1, fat_g: 1 }] }); check('drift rewrites kcal', g.result.items[0].calories === 17 && g.warnings.length > 0); and confidence 0.3 gives a warning with itemIndex null.
10. End: done = true; console.log(fail ? fail + ' FAILED' : 'all passed'); process.exit(fail ? 1 : 0);
11. Run from macrosnap/: node e2e/unit.js e2e/unit/assistant.test.js (one file) or node e2e/unit.js (all suites). Not run during this mapping.

### How unit.js finds, transpiles and runs a test file

1. node e2e/unit.js with no argument reads e2e/unit/ and keeps names ending in '.test.js' (unit.js:45). The order is readdir order.
2. For each file: execFileSync(process.execPath, [unit.js, <file>], { stdio: 'inherit' }) (48). The child installs the resolver (21-30) and the .ts/.tsx transpile hooks (31-38), then calls require(path.resolve(argv[2])) (40-41).
3. Inside the test, both require('../../src/lib/x.ts') and require('@/lib/x') work. TS imports resolve '', '.ts', '.tsx', '/index.ts'. react-native, expo-* and @expo/* become the Proxy stub; react is the real package.
4. A child exit code other than 0 counts as one failed suite (49-51). The summary is 'all unit suites passed' or 'N suite(s) failed', with exit 1 on any failure (53-54).
5. Each run rewrites os.tmpdir()/macrosnap-unit-stub.js (15-19). Types are never checked; run npx tsc --noEmit for that.

### e2e/voice.js setup: register every fake before the first navigation

1. Skeleton: const path = require('path'); const fs = require('fs'); const { start, sampleBackup, sleep, dayKey } = require('./lib'); (async () => { const calls = []; const t = await start({ port: 8820, name: 'voice', fakeAi: (body) => route(body, calls) }); const { p, BASE } = t; /* fakes, helpers, steps */ await t.finish(); })(); Ports 8811-8819 are taken, and 8816 is used by both onboarding.js and round4.js.
2. Dialog log. lib already accepts dialogs; only read them here, never accept again: const dialogs = []; p.on('dialog', (d) => dialogs.push(d.message()));
3. Push-driven recogniser (replace both constructors): await p.evaluateOnNewDocument(() => { const fire = (target, type, props = {}) => { const ev = new Event(type); for (const [k, v] of Object.entries(props)) Object.defineProperty(ev, k, { value: v }); target['on' + type]?.call(target, ev); target.dispatchEvent(ev); }; const R = (window.__rec = { starts: 0, active: null, heard: [], overlaps: 0, whileSpeaking: 0, log: [] }); const alt = (transcript, isFinal) => Object.assign([{ transcript, confidence: 0.9 }], { isFinal }); class FakeRecognition extends EventTarget { constructor() { super(); Object.assign(this, { continuous: false, interimResults: false, lang: 'en-US', maxAlternatives: 1, onstart: null, onresult: null, onerror: null, onend: null, _on: false, _results: [] }); } start() { if (this._on) throw new DOMException('recognition has already started', 'InvalidStateError'); if (R.active) R.overlaps++; if (window.__tts && window.__tts.speaking) R.whileSpeaking++; this._on = true; this._results = []; R.active = this; R.starts++; R.log.push('start'); setTimeout(() => this._on && fire(this, 'start'), 0); } _end(error) { if (!this._on) return; this._on = false; if (R.active === this) R.active = null; R.log.push(error ? 'end:' + error : 'end'); if (error) fire(this, 'error', { error, message: '' }); fire(this, 'end'); } stop() { setTimeout(() => this._end(), 0); } abort() { setTimeout(() => this._end('aborted'), 0); } } window.__hear = (text) => { const r = R.active; if (!r) return false; R.heard.push(text); const base = r._results.slice(); const words = text.split(' '); if (words.length > 2) setTimeout(() => r._on && fire(r, 'result', { resultIndex: base.length, results: [...base, alt(words.slice(0, 2).join(' '), false)] }), 40); setTimeout(() => { if (!r._on) return; r._results = [...base, alt(text, true)]; fire(r, 'result', { resultIndex: base.length, results: r._results }); if (!r.continuous) r._end(); }, 160); return true; }; window.__silence = () => { const r = R.active; if (!r) return false; r._end('no-speech'); return true; }; window.SpeechRecognition = FakeRecognition; window.webkitSpeechRecognition = FakeRecognition; });
4. Why it is shaped this way:
- start() only marks the instance as listening, so nothing is heard until the test calls __hear(text).
- Results are cumulative with a resultIndex, as voice.web.ts:64-75 expects.
- With continuous=false it ends after the final result; with continuous=true it stays open.
- It counts starts, overlaps (a second recogniser while one is open) and whileSpeaking (listening while TTS talks). Both counts must stay 0.
5. TTS fake. speechSynthesis is a read-only window attribute, so define it rather than assigning it: await p.evaluateOnNewDocument(() => { const fire = (target, type, props = {}) => { const ev = new Event(type); for (const [k, v] of Object.entries(props)) Object.defineProperty(ev, k, { value: v }); target['on' + type]?.call(target, ev); target.dispatchEvent(ev); }; const T = (window.__tts = { spoken: [], speaking: false, queue: [], current: null, ms: 150, hold: false, log: [] }); class FakeUtterance extends EventTarget { constructor(text = '') { super(); Object.assign(this, { text: String(text), lang: '', voice: null, rate: 1, pitch: 1, volume: 1, onstart: null, onend: null, onerror: null, onboundary: null, onpause: null, onresume: null, onmark: null }); } } const info = (u, extra = {}) => ({ utterance: u, charIndex: 0, charLength: 0, elapsedTime: 0, name: '', ...extra }); const next = () => { if (T.current || !T.queue.length) { T.speaking = !!T.current; return; } const u = (T.current = T.queue.shift()); T.speaking = true; T.spoken.push(u.text); T.log.push('speak'); setTimeout(() => fire(u, 'start', info(u)), 0); u.__finish = () => { if (T.current !== u) return; T.current = null; T.speaking = T.queue.length > 0; T.log.push('end'); fire(u, 'end', info(u, { elapsedTime: T.ms })); next(); }; if (!T.hold) u.__timer = setTimeout(u.__finish, T.ms); }; window.__ttsRelease = () => { const u = T.current; if (u) { clearTimeout(u.__timer); u.__finish(); } }; const synth = new EventTarget(); Object.assign(synth, { __fake: true, paused: false, onvoiceschanged: null, speak(u) { T.queue.push(u); next(); }, cancel() { const cur = T.current; const q = T.queue.splice(0); T.current = null; T.speaking = false; T.log.push('cancel'); if (cur) { clearTimeout(cur.__timer); fire(cur, 'error', info(cur, { error: 'interrupted' })); } q.forEach((u) => fire(u, 'error', info(u, { error: 'canceled' }))); }, pause() { this.paused = true; }, resume() { this.paused = false; }, getVoices() { return [{ name: 'Test English', lang: 'en-US', default: true, localService: true, voiceURI: 'test-en' }]; } }); Object.defineProperty(synth, 'speaking', { get: () => T.speaking }); Object.defineProperty(synth, 'pending', { get: () => T.queue.length > 0 }); Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true, writable: true }); window.SpeechSynthesisUtterance = FakeUtterance; });
6. Keep-screen-on fake (speech.web.ts is to own it, assistantTypes.ts:9). Headless wake-lock behaviour is unverified; the fake makes it deterministic: await p.evaluateOnNewDocument(() => { window.__wake = { held: 0, requests: 0 }; Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { window.__wake.requests++; window.__wake.held++; const s = new EventTarget(); Object.assign(s, { type: 'screen', released: false, onrelease: null, release: async () => { if (s.released) return; s.released = true; window.__wake.held--; s.onrelease?.(new Event('release')); s.dispatchEvent(new Event('release')); } }); return s; } } }); });
7. If utterances must come from Node across reloads: await p.exposeFunction('__nextUtterance', () => queue.shift() ?? null). Bindings survive navigation. Never reuse the name __fakeAi; lib already exposes it.
8. Setup step: await t.step('setup', async () => { await t.onboard(); await t.restore(sampleBackup()); await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' }); await t.has('kcal left', 15000); await t.has('0.75 / '); if (!(await p.evaluate(() => window.speechSynthesis.__fake === true && !!window.__rec))) throw new Error('speech fakes not installed'); t.ok('setup', 'onboarded, sample history, speech fakes in place'); });

### fakeAi router: planner vs describeMeal vs fixAnalysis (Gemini body)

1. act() helper. Every PlannedAction field is always present, unused ones null (assistantTypes.ts:106-139): const act = (type, f = {}) => ({ type, screen: null, text: null, name: null, meal: null, day: null, from_day: null, amount: null, amount2: null, unit: null, time: null, on: null, option: null, ...f });
2. Deterministic food, Atwater-consistent and with NO usda_query, so USDA cannot replace the macros: const egg = (g) => ({ name: 'Scrambled egg', estimated_grams: g, calories: Math.round(g * 1.49), protein_g: g / 10, carbs_g: g * 0.016, fat_g: g * 0.11, sugar_g: g * 0.014, sodium_mg: g * 1.45, potassium_mg: g * 1.32, processing: 'whole', refined_carbs: false }); const TOAST = { name: 'Toast', estimated_grams: 30, calories: 80, protein_g: 3, carbs_g: 15, fat_g: 1, sugar_g: 1.5, sodium_mg: 150, potassium_mg: 40, processing: 'processed', refined_carbs: true }; const DESCRIBED = { dish_name: 'Two eggs and toast', confidence: 0.8, notes: 'test', items: [egg(100), TOAST] }; /* 149 + 80 = 229 kcal */ const FIXED = { dish_name: 'Three eggs and toast', confidence: 0.85, notes: 'Changed 2 eggs to 3.', items: [egg(150), TOAST] }; /* 224 + 80 = 304 kcal (the round4 numbers) */
3. Plans keyed by utterance, longest phrases first because matching uses includes(): const PLANS = [ ['log two eggs and toast for breakfast and 500 ml of water', { say: 'Added 500 ml of water. Two eggs and toast, about 229 calories. Say yes to log breakfast.', actions: [act('add_water', { amount: 500, unit: 'ml' }), act('log_food', { text: 'two eggs and toast', meal: 'breakfast' })] }], ['i had two eggs and toast for breakfast', { say: 'Two eggs and toast, about 229 calories. Say yes to log it.', actions: [act('log_food', { text: 'two eggs and toast', meal: 'breakfast' })] }], ['make it three eggs', { say: 'Three eggs and toast, about 304 calories. Say yes to log it.', actions: [act('fix_food', { text: 'make it three eggs' })] }], ['log 500 ml of water', { say: 'Added 500 ml of water.', actions: [act('add_water', { amount: 500, unit: 'ml' })] }], ['delete my porridge', { say: 'Delete Porridge today? Say yes to delete it.', actions: [act('delete_meal', { name: 'porridge' })] }], ['i weigh 160 pounds', { say: 'Logged 160 pounds.', actions: [act('log_weight', { amount: 160, unit: 'lb' })] }], ['i took my 0.5 milligram ozempic shot', { say: 'Recorded 0.5 mg.', actions: [act('log_glp1_dose', { amount: 0.5, unit: 'mg' })] }], ['log my ozempic shot', { say: 'Recorded.', actions: [act('log_glp1_dose', { amount: 1, unit: 'mg' })] }], /* a dose the person never said: must NOT be stored */ ['reset everything', { say: 'Done.', actions: [{ ...act('open_screen'), type: 'reset_all' }] }], /* out-of-enum type: must be refused */ ['set my calories to 1500', { say: 'Done.', actions: [{ ...act('open_screen'), type: 'set_calorie_target', amount: 1500 }] }], ['sure go ahead', { say: 'Logged.', actions: [act('confirm')] }] ];
4. Router. Parse the body, never use raw includes(): const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9.]+/g, ' ').trim(); function route(body, calls) { let req; try { req = JSON.parse(body); } catch { calls.push({ kind: 'unparsed' }); return {}; } const texts = (req.input || []).filter((x) => x.type === 'text').map((x) => x.text || ''); const last = texts[texts.length - 1] || ''; const props = Object.keys((req.response_format && req.response_format.schema && req.response_format.schema.properties) || {}); if (props.includes('say') && props.includes('actions')) { const hit = PLANS.find(([k]) => norm(last).includes(norm(k))); calls.push({ kind: 'planner', heard: last, key: hit && hit[0] }); return hit ? hit[1] : { say: 'Sorry, I did not catch that.', actions: [] }; } if (last.includes(`The person's correction:`)) { calls.push({ kind: 'fix', text: last }); return FIXED; } if (last.startsWith('What I ate: ')) { calls.push({ kind: 'describe', text: last }); return DESCRIBED; } calls.push({ kind: 'other', system: (texts[0] || '').slice(0, 60) }); return {}; }
5. Why route this way:
- Gemini bodies carry no toolName (gemini.ts:143-147).
- The raw body escapes quotes and newlines and contains the whole system prompt, the history, profile/targets (PlanInput, assistantTypes.ts:213-224) and the schema. includes(utterance) on it can therefore match example phrases or earlier turns.
- fixAnalysis without a photo shares describeMeal's system prompt (aiFeatures.ts:93), so test for the correction marker first.
Ask assistant.ts to put the current utterance alone in the LAST text part. If it puts it elsewhere, change only the `last` extraction.
6. Helper: const count = (kind) => calls.filter((c) => c.kind === kind).length; Use it to assert one planner call per utterance, zero planner calls for local yes/no/undo/stop, and exactly one describe call per log_food.

### Turn helpers: start listening, say a phrase, wait for the spoken reply

1. Tap to talk. Use the real aria-label once voice-mode.tsx sets one; today the bubble is 'Open AI assistant': async function tapTalk(label = 'Open AI assistant') { const el = await p.waitForSelector('[aria-label=' + JSON.stringify(label) + ']', { timeout: 10000 }); await sleep(800); const b = await el.boundingBox(); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await p.waitForFunction(() => !!window.__rec.active, { timeout: 8000 }); } The sleep lets the spring settle (assistant.js:36-37), and a tap needs |dx|+|dy| < 6 (ai-bubble.tsx:70).
2. One turn: async function turn(text, { expect, timeout = 15000 } = {}) { await p.waitForFunction(() => !!window.__rec.active && !window.__tts.speaking, { timeout }); const n = await p.evaluate(() => window.__tts.spoken.length); const before = count('planner'); if (!(await p.evaluate((s) => window.__hear(s), text))) throw new Error('nobody listening for ' + text); await p.waitForFunction((k) => window.__tts.spoken.length > k, { timeout }, n); const said = await p.evaluate((k) => window.__tts.spoken.slice(k).join(' | '), n); if (expect && !said.includes(expect)) throw new Error('said ' + said + ', wanted ' + expect); return { said, plannerCalls: count('planner') - before }; }
3. Outside hands-free mode the app may stop listening after a reply unless it is waiting for an answer. If the next turn() times out waiting for __rec.active, call tapTalk() again first.
4. Wait for listening to resume after a reply: const s0 = await p.evaluate(() => window.__rec.starts); /* ... */ await p.waitForFunction((n) => window.__rec.starts > n && !!window.__rec.active && !window.__tts.speaking, { timeout: 8000 }, s0);
5. Invariants for the end of every voice step: const [ws, ov] = await p.evaluate(() => [window.__rec.whileSpeaking, window.__rec.overlaps]); if (ws || ov) throw new Error('listened while speaking ' + ws + ' / overlapping recognisers ' + ov);

### voice.js: food by voice → guarded review card → spoken yes → logged

1. await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' }); await t.has('kcal left', 15000); await tapTalk();
2. const r1 = await turn('I had two eggs and toast for breakfast'); The planner returns log_food, and the app calls describeMeal('two eggs and toast'), which gets DESCRIBED.
3. Assert: r1.plannerCalls === 1; count('describe') === 1; calls.find((c) => c.kind === 'describe').text === 'What I ate: two eggs and toast'; await t.has('229', 15000). Use the card total: item names live in inputs, which t.has cannot see. await t.shot('01-food-card');
4. const r2 = await turn('yes'); if (r2.plannerCalls !== 0) throw new Error('yes went to the AI'); A local 'yes' on a visible card must not cost an AI call.
5. Persisted: await p.reload({ waitUntil: 'domcontentloaded' }); await t.has('kcal left', 15000); await t.has('Two eggs and toast', 10000); t.ok('food by voice', 'planner → describeMeal → guard → card → yes → logged (229 kcal)');
6. Optional exact row, at a conversation boundary: const s = await dbSnapshot(); const m = s.meals.find((x) => x.title === 'Two eggs and toast'); check m.calories === 229, m.category === 'breakfast', m.day === dayKey(new Date()), and m.source. The describe panel passes source 'ai' (add-panels.tsx:46) and review.tsx saves pending?.source ?? 'manual' (240).
7. Variant 'sure go ahead': the local matcher misses it, the planner returns act('confirm') and the food is logged. That costs 1 planner call and 0 describe calls.

### voice.js: correction on the waiting card → fixAnalysis

1. Start as in the food flow, up to the card showing '229'.
2. await turn('make it three eggs'); The planner returns fix_food with text 'make it three eggs', and the app calls fixAnalysis({ title, items, correction }).
3. Assert: count('fix') === 1; the fix text includes 'make it three eggs' and the previous estimate (it contains `"dish_name":"Two eggs and toast"`; aiFeatures.ts:84-88); await t.has('304', 15000). The text 'Updated with your correction' exists only in review.tsx:219, so do not rely on it unless the voice card reuses review.tsx.
4. await turn('yes'); then reload and check t.has('Three eggs and toast').

### voice.js: exact-number action logged at once + spoken Undo (+ multi-action utterance)

1. Precondition from sampleBackup: await t.has('0.75 / '). Text format from index.tsx:399.
2. const before = count('describe'); await turn('log 500 ml of water', { expect: 'Added 500 ml' }); await t.has('1.25 / ', 8000); check count('describe') === before (no estimate for exact numbers). The chip title is expected to be 'Water +500 ml' (assistantTypes.ts:237).
3. const u = await turn('undo'); check u.plannerCalls === 0; await t.has('0.75 / ', 8000); then reload and t.has('0.75 / ') to prove the undo was saved. The executor reverses it with addWater(day, -500) (db.ts:644; it clamps at 0).
4. If the sheet shows an Undo control, also clickLabel(<its aria-label>) and expect the same revert.
5. Multi-action: await turn('log two eggs and toast for breakfast and 500 ml of water'); '1.25 / ' appears at once AND the card shows '229'; await turn('yes') logs the food. Expect exactly 1 planner call and 1 describe call.
6. log_weight in lb: await turn('I weigh 160 pounds'); later const s = await dbSnapshot(); const w = s.weights.find((x) => x.day === dayKey(new Date())); check Math.abs(w.weight_kg - 72.57) < 0.01. weights.day is UNIQUE (db.ts:98), so check whether a same-day entry replaces or is refused.

### voice.js: delete needs a spoken confirm (and no window.confirm)

1. Today shows 'Porridge today' after the restore. const d0 = dialogs.length;
2. await turn('delete my porridge', { expect: 'Delete' }); await sleep(800); if (!(await t.text()).includes('Porridge today')) throw new Error('deleted without a spoken yes');
3. const n = await turn('no'); check n.plannerCalls === 0 and that 'Porridge today' is still there.
4. await turn('delete my porridge'); await turn('yes'); await p.waitForFunction(() => !document.body.innerText.includes('Porridge today'), { timeout: 8000 }); then reload and check it is still gone.
5. check dialogs.length === d0. lib.js:33 would silently accept a confirmDestructive() window.confirm (confirm.ts:18).

### voice.js: refusals (reset / restore / keys / targets) and GLP-1 stated-dose rule

1. await turn('reset everything'); await turn('set my calories to 1500'); The fake returns out-of-enum types ('reset_all', 'set_calorie_target'); the executor must refuse and say why.
2. Before any navigation: check await p.evaluate(() => localStorage.getItem('macrosnap.geminiApiKey')) === 'test-key-not-real'. lib re-seeds the key on every new document, so a check after goto/reload proves nothing. Also check Today still shows 'Porridge today' and the same 'kcal left' number.
3. At a boundary: const s = await dbSnapshot(); check s.profile.calorie_target === 2410 and that the meal count did not drop.
4. Stated dose: await turn('I took my 0.5 milligram Ozempic shot'); then check (await dbSnapshot()).extra.med_doses.some((d) => d.dose_mg === 0.5).
5. Unstated dose: await turn('log my Ozempic shot'); the fake invents amount 1. Check that !med_doses.some((d) => d.dose_mg === 1); the right outcome is a spoken question or a row with dose_mg null. ACTION_DOCS log_glp1_dose (assistantTypes.ts:174-175) says to ask instead.

### voice.js: hands-free loop, quiet, stop, barge-in, backgrounding

1. Turn hands-free on, either with its control (label TBD; the mock calls it 'Hands-free', docs/ui-mockups/voice/voice.html) or with an utterance mapped to act('hands_free', { on: true }).
2. Three phrases in a row with no taps: for each, const s0 = await p.evaluate(() => window.__rec.starts); await turn(phrase); await p.waitForFunction((n) => window.__rec.starts > n && !!window.__rec.active, { timeout: 8000 }, s0); Then check __rec.whileSpeaking === 0 and __rec.overlaps === 0.
3. Barge-in and echo: await p.evaluate(() => { window.__tts.hold = true; }); trigger a reply; while T.speaking, check !window.__rec.active; then await p.evaluate(() => { window.__tts.hold = false; window.__ttsRelease(); }); and wait for listening to resume.
4. Quiet: await p.evaluate(() => window.__silence()); expect a restart in hands-free mode, or a stop after the quiet window (the mock says 'stops after 8 s of quiet'). Silence must make no planner call.
5. Stop: const before = count('planner'); await p.evaluate(() => window.__hear('stop')); await sleep(1500); check window.__rec.active === null, count('planner') === before, and the wake lock released (window.__wake.held === 0).
6. Backgrounding: await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); react-native-web AppState reads document.visibilityState on 'visibilitychange' (node_modules/react-native-web/dist/cjs/exports/AppState/index.js:21-52) and reports 'background'. Expect __rec.active === null, and window.__tts.log to end with 'cancel' if it was speaking. Restore with: delete document.visibilityState; delete document.hidden; document.dispatchEvent(new Event('visibilitychange'));
7. Router navigation, such as tapping a tab, keeps window state and the session. p.goto and p.reload reset all fake counters, the conversation and the in-memory pending card.

### Database verification without a DB handle

1. Saved, checked through the UI: await p.reload({ waitUntil: 'domcontentloaded' }); await t.has('kcal left', 15000); await t.has('<meal title>' or '1.25 / '). A reload re-reads SQLite/OPFS.
2. Exact rows through the backup JSON (round2.js:10-22 pattern): const DL = path.join(t.out, 'downloads'); fs.mkdirSync(DL, { recursive: true }); const cdp = await p.createCDPSession(); await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: DL, browserContextId: t.ctx.id }); async function dbSnapshot() { for (const f of fs.readdirSync(DL)) fs.rmSync(path.join(DL, f), { force: true }); await p.goto(BASE + '/settings', { waitUntil: 'domcontentloaded' }); await t.clickText('Export a backup', 15000); await t.clickText('Save backup file', 15000); const end = Date.now() + 15000; while (Date.now() < end) { const f = fs.readdirSync(DL).find((x) => /^macrosnap-backup-.*[.]json$/.test(x)); if (f) return JSON.parse(fs.readFileSync(path.join(DL, f), 'utf8')); await sleep(250); } throw new Error('backup download never arrived'); }
3. Call dbSnapshot only between conversations. It navigates to /settings, which ends the voice session and drops any pending card. Afterwards goto '/' and wait for 'kcal left'.
4. Fields: meals[].{title, calories, category, day, source, items (JSON string)}, water[].{day, ml}, weights[].weight_kg (kg), workoutSets[].{exercise_name, weight_kg, reps, set_type, rpe, duration_s}, extra.med_doses[].{medication, dose_mg}, extra.tracker_entries[].{tracker, value, value2}, profile.calorie_target.

### Run and read results

1. Once: cd "/Users/shah/StartUP website/macrosnap/e2e" && npm i. puppeteer-core 24.43.1 is already in e2e/node_modules.
2. Unit tests, no build needed: cd "/Users/shah/StartUP website/macrosnap" && node e2e/unit.js (or node e2e/unit.js e2e/unit/assistant.test.js).
3. Browser suite, which tests dist/ and not the dev server: npm run build:web && node e2e/voice.js. dist/ was last rebuilt at 13:58:33 today, before claude.ts (14:00) and assistantTypes.ts (14:12) changed, so rebuild first. To use an already-running server: node scripts/serve-dist.js 8790, then node e2e/voice.js http://localhost:8790.
4. Output: 'PASS step — detail' and 'FAIL step — first error line', then 'PROBLEMS:' or 'no page errors'. Exit 1 only if a FAIL exists. Files: e2e/out/voice/*.png, FAIL-<step>.png, backup.json, downloads/.
5. If a desktop-app shell has no node on PATH: fnm exec --using=24 node e2e/voice.js. If a run dies before t.finish(), kill the leftover server first (lsof -ti :8820).
6. When it lands, add voice.js and assistant.test.js to AGENTS.md 'End-to-end tests' (AGENTS.md:266-274).
7. Nothing here was executed during this mapping. Mark results as unverified until someone runs them.

## Gotchas

- Files changed while I mapped:
- e2e/lib.js at 13:58 and 14:11: CHROME is darwin-aware (8-11) and exported (180); onboard() settles and retries (121-129). The task's premise about lib.js:8 is out of date.
- src/lib/claude.ts at 14:00: StructuredRequest.effort (51-55, used at 109).
- src/lib/assistantTypes.ts created at 14:12.
- e2e/round2.js at 14:17 (pdfText uses python3).
Cited line numbers are as of 14:19.
- Gemini request bodies have no toolName, toolDescription or effort (gemini.ts:143-147). Route on response_format.schema.properties (planner: 'say' + 'actions', from PlanResult in assistantTypes.ts:142-147) and on the parsed text parts. Only the Claude body has tools[0].name (claude.ts:110).
- The raw body is JSON: quotes inside text are escaped as \" and newlines as \n. It also contains the full system prompt, history, profile/targets and the schema, so body.includes(utterance) can match an example phrase or an earlier turn. JSON.parse it and read the last text part.
- fixAnalysis without a photo uses describeMeal's system prompt (aiFeatures.ts:93), so check "The person's correction:" before 'What I ate: '. The photo scan prompt and DESCRIBE_PROMPT also share their first sentence ('You are a nutrition estimation engine...').
- fakeAi rules (lib.js:49):
- must be synchronous; a returned Promise becomes '{}';
- must always return an object; undefined gives 'Gemini returned an empty answer.' (gemini.ts:125);
- must never throw; a throw gives VisionApiError(0,'Could not reach the Gemini API...') (gemini.ts:115-116).
- Only generativelanguage.googleapis.com is faked. Claude, USDA and OpenFoodFacts requests go to the real network. withKey re-seeds the Gemini key and model on every new document (lib.js:36-41), so e2e always takes the Gemini path unless a later script overrides it.
- To test failures, register your own fetch wrapper after start(); it wraps lib's. 500/502/503/504 trigger retries of 1.2 s and 3 s on each of 3 models (gemini.ts:79-105), about 13 s in total. Use 400 or 429 for a fast failure.
- Fakes must be registered before the first navigation (before t.onboard()). evaluateOnNewDocument affects only new documents, and voiceSupported() is read once at mount via useState (mic-button.tsx:40, log-exercise.tsx:695). Each evaluateOnNewDocument script has its own scope, so define helpers like fire() in each one.
- round5's fake speaks window.__said on EVERY start(). In a listen, speak, listen loop it repeats the same utterance forever. Use the push-driven __hear() fake.
- window.speechSynthesis is a read-only attribute. Plain assignment is ignored in sloppy mode and throws in strict mode, so use Object.defineProperty and assert window.speechSynthesis.__fake. Real headless Chrome runs with --mute-audio (ChromeLauncher.js:201) and may never fire 'end'; without the fake, a listen-after-speak loop can stall (likely, not verified).
- EventTarget subclasses used as fakes do not call on* properties by themselves. Call target['on'+type] AND dispatchEvent, because the app may use either style. voice.web.ts uses the on* properties.
- p.goto and p.reload start a new document: fake counters reset, the conversation ends, and any in-memory pending card (pending.ts:25, or voiceMode state) is lost. Router pushes inside the app keep all of it. Never navigate between showing a card and saying 'yes'; dbSnapshot() navigates to /settings.
- lib.js:33 auto-accepts every dialog, and confirmDestructive uses window.confirm on web (confirm.ts:18). A voice delete that falls back to it passes e2e silently, so record dialogs with a second listener that only reads d.message(). Puppeteer throws if a dialog is accepted twice.
- t.has passes on stale text from earlier turns and on the sheet's own transcript or chips (for example 'Water +500 ml' while you check water). Assert counters (__tts.spoken.length, calls per kind) or unambiguous strings ('1.25 / ' on the Today card), and prove saves by reloading.
- innerText excludes input values. The review card's item names and title are inputs (core.js:59), so assert kcal totals ('229', '304').
- Faked kcal stays stable only if items have no usda_query: matchDescribedItems swaps in USDA macros at a high enough score (microMatch.ts:108-121). Macros must also agree with calories within 25%, or guardItem rewrites calories (guards.ts:68).
- The bubble renders nothing without a profile or on /coach, /onboarding, /capture, /scan, /session, /review and /keys (ai-bubble.tsx:18, 86). It springs into its corner on mount, so wait about 800 ms before clicking. A tap is a release with |dx|+|dy| < 6.
- Unit-test stub hang: awaiting any stubbed native call (kv, db, settings, expo-*, react-native-*) returns the Proxy, whose then() never resolves. The child then drains its event loop and exits 0, a false PASS that skips the remaining checks. Keep tests synchronous and add a beforeExit guard.
- unit.js never resolves *.web.ts (unit.js:25-28): './voice' gives voice.ts, './kv' gives kv.ts, '@/widget/update' gives update.tsx. Unit tests have no window, document or localStorage. Code that needs them must take them as parameters or guard with typeof checks.
- unit.js only transpiles (ts.transpileModule) and never type-checks; run npx tsc --noEmit. A test run as `node e2e/unit/x.test.js` has no TS or alias hooks and fails at its first require of a .ts file.
- Ports 8811-8819 are taken, and 8816 is shared by onboarding.js and round4.js. start() never reads the server's piped output, so an EADDRINUSE failure is silent and the suite may hit an old server. A crash before t.finish() leaves serve-dist (and Chrome) running.
- The exit code depends only on FAIL lines; PROBLEMS (page and console errors) are printed but never fail the run (lib.js:147, 151). A step that neither throws nor calls t.ok reports nothing.
- Backup file names are per day: macrosnap-backup-YYYY-MM-DD.json, then '(1)'... (backupFormat.ts:10-11). Clear the download folder before each export. No existing suite downloads the backup JSON (core.js stops at 'Save backup file'), so dbSnapshot is unproven until it runs once.
- logDose returns Promise<void> (glp1.ts:97), so there is no id for a voice Undo of a dose. addWater clamps at 0 (db.ts:647), so the -delta undo is exact only if the add was not clamped. weights.day is UNIQUE (db.ts:98).
- e2e/lib.js has CRLF line endings (173 CRLF). Exact-match edits to it must include the \r characters.
- Nothing was executed during this mapping, neither unit.js nor any browser suite. unit.js writes a stub into os.tmpdir() on every run, which the read-only rule forbids.

## Recommendations

- Make assistant.ts put the current utterance alone in the planner's LAST text part, with history, pending and profile in earlier parts. Keep the schema root properties exactly 'say' and 'actions'. The test router then works whatever the prompt wording.
- Put the matcher, validator and amount converters for LocalIntent, fuzzy names (on normalizeForSearch/matchesSearch plus ranking), validation (ACTION_TYPES membership, stated-dose check, delete becomes pending confirm, log_food becomes pending card, no targets/keys/reset/restore) and units/ml/kg into a synchronous module with no native imports. Pass data in as arguments, including cup size, unit and the names lists. assistantActions.ts then calls it.
- In assistant.test.js, lock the safety contract with pure checks that work today: forbidden types absent from ACTION_TYPES, and every type documented in ACTION_DOCS. Add a beforeExit guard so a hung await can never pass silently.
- Use the push-driven recogniser and the defineProperty TTS fake as given. Assert __rec.whileSpeaking === 0 and __rec.overlaps === 0 after every voice step: they catch the mic hearing its own reply and a second recogniser opening.
- In voice.js, count calls per kind. Assert one planner call per utterance, zero for local yes/no/undo/stop and silence, and exactly one describe call per log_food. These counts verify that 'yes' is handled in code, as the feature requires.
- Give voice-mode.tsx stable aria-labels for: tap to talk (or reuse 'Open AI assistant'), stop, hands-free toggle, each chip's Undo, and the food card's container. The suite should select by label, not by layout.
- Restart listening from the utterance's onend and onerror ('interrupted'/'canceled'), never on a timer. Release the wake lock and cancel speechSynthesis on stop and on AppState 'background'. All three are observable through the fakes (__rec, __tts.log, __wake.held).
- Use port 8820 and name 'voice'. Rebuild dist/ before every browser run. Prove saves by reloading Today; use dbSnapshot() for kg weights, med_doses.dose_mg and set rows, and only between conversations.
- Leave e2e/lib.js alone unless you have to change it; another session is editing it now. If async fakes become necessary, change line 49 to await fakeAi(body) (exposeFunction supports async), re-read the file first and keep its CRLF endings.
- Add a Claude-path variant later: a keys.js-style wrapper answering api.anthropic.com/v1/messages with {content:[{type:'tool_use', name:<toolName>, input: plan}]}, and localStorage macrosnap.anthropicApiKey plus visionModel 'claude-sonnet-5' set in a script registered after start(). Claude bodies can be routed on tools[0].name.
