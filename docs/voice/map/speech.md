# Speech in and out: native module MacroSnapNative (Kotlin), macrosnapNative.ts, voice.ts / voice.web.ts, mic-button.tsx, SayYourSet in log-exercise.tsx; design for TTS, keep-screen-on, speech.ts / speech.web.ts, listen/speak sequencing and the web wake lock (map key: speech)

_Written 2026-11-25 by a read-only reader of the code, for the Talk to MacroSnap build. Verify details against the source before relying on them._

## Summary

Today the app only takes speech in. modules/macrosnap-native (Android only, autolinked from ./modules) wraps a single shared android.speech.SpeechRecognizer. It is created and destroyed once per phrase on the main thread and streams onSpeechStart/Partial/Result/Error/End/Volume events. The same module also runs the rest-countdown notification. There is no TTS, wake lock or keep-screen-on code anywhere in src, modules, plugins or index.js (grep confirmed).

JS side:
- macrosnapNative.ts: requireOptionalNativeModule; null on builds without the module.
- voice.ts (Android): permission, then startSpeech, then global listeners, then onText/onLevel/onError/onEnd. With single:true the session ends after one phrase.
- voice.web.ts: Web Speech API.
- mic-button.tsx: dictation into text fields in coach, review 'fix this', scan hint and the add panel.
- SayYourSet: startVoice single, then parseSpokenSet, then addWorkoutSet, with an Undo.
CLAUDE.md says the voice path has never run on hardware: the Pixel has the round-4 APK.

Checked in node_modules/expo-modules-core 57.0.11:
- Events() replaces any earlier Events() call, so there must be only one.
- sendEvent is safe from any thread (jsInvoker->invokeAsync), but it throws 'Unsupported event' for a name that was not declared.
- AsyncFunction has 2-argument and Promise-taking overloads.
- runOnQueue(Queues.MAIN) dispatches on appContext.mainQueue (Dispatchers.Main).
- OnDestroy runs before mainQueue is cancelled.
- currentActivity, throwingActivity and OnActivityEntersForeground/Background exist.
- The TTS and audio-focus APIs were confirmed with javap against android-36.

Design:
- Extend the same module with a lazily started TextToSpeech: QUEUE_FLUSH, USAGE_ASSISTANT/CONTENT_TYPE_SPEECH, transient may-duck audio focus held only while speaking, onSpeakStart/onSpeakDone/onSpeakError events keyed by utteranceId, onStop overridden, stopSpeaking (a separate name from the recogniser's stopSpeech), shutdown in OnDestroy, and a TTS_SERVICE entry in <queries>.
- Add setKeepScreenOn: the window's FLAG_KEEP_SCREEN_ON, set on the main thread and re-applied on foreground.
- Add speech.ts and speech.web.ts exporting exactly speak/stop/speaking/available. speak() resolves on every path: done, stopped, flushed, error, no engine, or a length-based watchdog. The web version unlocks iOS on the first touch, chooses a voice, and uses a token guard.
- Add keepAwake.ts and keepAwake.web.ts; the web version re-acquires the Screen Wake Lock on visibilitychange.
- Make small voice.ts changes: only one session at a time, onReady, a silence-versus-error kind, and a fallback to the last interim text on web.

Hard rule: the recogniser never runs while TTS speaks. Listen only after speak() resolves plus a 300 ms (native) or 400 ms (web) settle, and never speak while a VoiceHandle is live. That ordering, not a transcript filter, is what stops the app's own 'yes' from confirming a log. It must be tested on the Pixel speaker.

## Functions

### voiceSupported (native) — src/lib/voice.ts:58

```ts
export function voiceSupported(): boolean
```

**Purpose:** True only on Android when the module is present and SpeechRecognizer.isRecognitionAvailable() (nativeModule.speechAvailable()). Gate for showing any mic / Talk entry.

**Side effects:** None. Sync JSI call to Kotlin Function('speechAvailable') (MacroSnapNativeModule.kt:60-63), which relies on the <queries> RecognitionService entry (module AndroidManifest.xml:9-13). Components read it once with useState(voiceSupported) (mic-button.tsx:40, log-exercise.tsx:694).

**Undo:** none

### voiceSupported (web) — src/lib/voice.web.ts:35

```ts
export function voiceSupported(): boolean
```

**Purpose:** !!(window.SpeechRecognition ?? window.webkitSpeechRecognition) via ctor() (:29-33).

**Side effects:** None. True does not guarantee start() works: Safari can still fail with 'service-not-allowed' (message at :41).

**Undo:** none

### startVoice (native) — src/lib/voice.ts:82

```ts
export async function startVoice(cb: VoiceCallbacks, opts: VoiceOptions = {}): Promise<VoiceHandle | null>  // VoiceCallbacks { onText(spoken: string): void; onLevel?(level: number): void; onError(message: string): void; onEnd(spoken: string): void } (:14-22); VoiceOptions { single?: boolean } (:24-27)
```

**Purpose:** One listening session. single:true = one phrase (commands, SayYourSet); otherwise dictation that restarts after each phrase.

**Side effects:** Asks RECORD_AUDIO through PermissionsAndroid.request (micPermission :69-79; the system dialog pauses the Activity). Adds 5 listeners on the SHARED module emitter (:100-140); the events carry no session id. nativeModule.startSpeech(null) (:176) runs Kotlin startListening, which destroys any existing recogniser first (Kotlin :101). single:true calls end() on the first error-free onSpeechEnd (:126-127); otherwise it restarts with startSpeech (:129). Silence (codes 6/7) calls onError(MESSAGES[code]) BEFORE onEnd('') when nothing was heard (:132-135). Other codes call onError(mapped message) then end (:137-138). Sessions are capped at 3 min (:56, :142). Returns null after onError when unsupported, permission is denied, or start fails (:84-91, :175-182). onLevel maps RMS -2..10 dB to 0..1 (:114-117).

**Undo:** handle.stop() keeps the text and onEnd follows (within 1.5 s via the fallback :160-163). handle.cancel() abandons with NO further callbacks (:165-172).

### startVoice (web) — src/lib/voice.web.ts:50

```ts
export async function startVoice(cb: VoiceCallbacks, opts: VoiceOptions = {}): Promise<VoiceHandle | null>
```

**Purpose:** Same contract through the Web Speech API.

**Side effects:** Creates a new recognition each call. continuous = !opts.single (:58), interimResults true, lang = navigator.language (:60). rec.start() runs synchronously inside the call (no await before :87), so a tap handler that calls startVoice before any await keeps its user gesture. onresult rebuilds finals and interim each time (:64-75), but onend passes committed = finals only (:73, :84). onerror ignores 'aborted' and ignores 'no-speech' once something is committed; otherwise it calls onError(message) (:76-80), then onend calls onEnd.

**Undo:** handle.stop() calls rec.stop() and onend follows. handle.cancel() nulls the handlers, then rec.abort(); no callbacks (:92-101).

### VoiceHandle.stop / VoiceHandle.cancel — src/lib/voice.ts:29

```ts
export interface VoiceHandle { stop(): void; cancel(): void }  // impl :154-173
```

**Purpose:** Finish (keep the text) or abandon a session.

**Side effects:** stop: sets stopRequested and calls nativeModule.stopSpeech() (Kotlin recognizer?.stopListening() on MAIN, :70-73). It also arms a 1500 ms fallback that calls cancelSpeech() and end(). cancelSpeech destroys WHATEVER recogniser is current (Kotlin :75-77, :120-129). cancel: removes the listeners, clears the limit and fallback timers (:168-169), calls cancelSpeech(), and never calls onEnd.

**Undo:** none

### MacroSnapNative interface + nativeModule — src/lib/macrosnapNative.ts:9

```ts
export interface MacroSnapNative { speechAvailable(): boolean; startSpeech(language: string | null): Promise<void>; stopSpeech(): Promise<void>; cancelSpeech(): Promise<void>; showRestCountdown(endAtMs: number, title: string, body: string): Promise<boolean>; clearRestCountdown(): Promise<void>; addListener(event: 'onSpeechStart' | 'onSpeechEnd', listener: () => void): { remove(): void }; addListener(event: 'onSpeechPartial' | 'onSpeechResult', listener: (e: { text: string }) => void): { remove(): void }; addListener(event: 'onSpeechError', listener: (e: { code: number }) => void): { remove(): void }; addListener(event: 'onSpeechVolume', listener: (e: { rms: number }) => void): { remove(): void }; }  export const nativeModule = requireOptionalNativeModule<MacroSnapNative>('MacroSnapNative');  // :22
```

**Purpose:** JS typing of the Kotlin module. It is null on builds without the module, so callers degrade. The assistant should reach the recogniser only through voice.ts. restAlert.ts:93/:107 uses the countdown functions.

**Side effects:** Kotlin sends onSpeechStart (onReadyForSpeech, :150-152), but no JS subscribes to it today. The new TTS members go here (see sequence 1, step 15).

**Undo:** none

### MacroSnapNativeModule.definition (Kotlin) — modules/macrosnap-native/android/src/main/java/expo/modules/macrosnapnative/MacroSnapNativeModule.kt:55

```ts
override fun definition() = ModuleDefinition { Name("MacroSnapNative"); Events("onSpeechStart", "onSpeechPartial", "onSpeechResult", "onSpeechError", "onSpeechEnd", "onSpeechVolume"); Function("speechAvailable") {..}; AsyncFunction("startSpeech") { language: String? -> startListening(language) }.runOnQueue(Queues.MAIN); AsyncFunction("stopSpeech") { recognizer?.stopListening(); Unit }.runOnQueue(Queues.MAIN); AsyncFunction("cancelSpeech") { destroyRecognizer() }.runOnQueue(Queues.MAIN); AsyncFunction("showRestCountdown") { endAtMs: Double, title: String, body: String -> .. }; AsyncFunction("clearRestCountdown") {..}; OnDestroy { main.post { destroyRecognizer() } } }
```

**Purpose:** The place to add TTS and keep-screen-on. Name :56, Events :58, speechAvailable :60-63, startSpeech :66-68, stopSpeech :70-73, cancelSpeech :75-77, countdown :79-85 (DEFAULT queue), OnDestroy :87-89.

**Side effects:** Module state: recognizer (:48), lastVolumeAt (:49), main = Handler(Looper.getMainLooper()) (:50), and a context getter that throws ReactContextLost (:52-53). build.gradle has no dependencies block; androidx.core comes through expo-modules-core (build.gradle:17-18). expo-module.config.json lists android only.

**Undo:** none

### startListening (Kotlin) — modules/macrosnap-native/android/src/main/java/expo/modules/macrosnapnative/MacroSnapNativeModule.kt:94

```ts
private fun startListening(language: String?)
```

**Purpose:** Creates and starts a recogniser.

**Side effects:** Throws ERR_MIC_PERMISSION or ERR_SPEECH_UNAVAILABLE (:31-35, :96-99). Calls destroyRecognizer() (:101), then createSpeechRecognizer with listenerFor (:102-104). Intent extras: FREE_FORM, PARTIAL_RESULTS, MAX_RESULTS 1, CALLING_PACKAGE, optional LANGUAGE, and silence lengths of 2500/2000 ms (:114-115; recognisers may ignore these).

**Undo:** cancelSpeech, which calls destroyRecognizer() (:120-129)

### finish / listenerFor (Kotlin) — modules/macrosnap-native/android/src/main/java/expo/modules/macrosnapnative/MacroSnapNativeModule.kt:135

```ts
private fun finish(owner: SpeechRecognizer)  /  private fun listenerFor(owner: SpeechRecognizer) = object : RecognitionListener
```

**Purpose:** Emits events from the current recogniser only and tears down that instance alone.

**Side effects:** Events flow only while recognizer === owner (:148). onError sends onSpeechError{code} then onSpeechEnd (:169-173). onResults sends onSpeechResult{text} then onSpeechEnd (:175-180). Partials at :182-186. RMS is throttled to one update per 90 ms (:156-163). finish posts owner.destroy() to main and nulls recognizer only if it is still current (:135-144).

**Undo:** none

### useVoiceInput — src/components/mic-button.tsx:33

```ts
export function useVoiceInput(value: string, onChangeText: (text: string) => void, onDone?: (text: string) => void): VoiceInput  // VoiceInput { supported; listening; status; error; level: Animated.Value; start(); stop(); toggle() } (:17-27)
```

**Purpose:** Continuous dictation into a text box. Use it for the Talk screen's typed-fallback field.

**Side effects:** Cancels its session on unmount (:50). Used by coach.tsx:70 (auto-starts on ?voice=1, :71-77), review.tsx:75, (tabs)/scan.tsx:44 and add-panels.tsx:31. Each is a separate startVoice session competing for the one recogniser.

**Undo:** stop() / toggle()

### MicButton / VoiceStatus — src/components/mic-button.tsx:90

```ts
export function MicButton({ voice, size = 44, tone = 'auto', style }: { voice: VoiceInput; size?: number; tone?: 'auto' | 'dark'; style?: StyleProp<ViewStyle> })  /  export function VoiceStatus({ voice, tone = 'auto' }: { voice: VoiceInput; tone?: 'auto' | 'dark' })  // :138
```

**Purpose:** Mic toggle (red and pulsing while listening) and a one-line status underneath.

**Side effects:** Renders null when unsupported (:103, :140).

**Undo:** none

### SayYourSet — src/app/log-exercise.tsx:678

```ts
function SayYourSet({ example, spoken, onStart, onHeard, onError, onUndo }: { example: string; spoken: { heard: string; loggedId?: number; label?: string; error?: string } | null; onStart: () => void; onHeard: (text: string) => void; onError: (message: string) => void; onUndo: () => void })
```

**Purpose:** Tap and say one set. It is the existing model for a one-shot command listen. Not exported.

**Side effects:** toggle (:702-726) calls startVoice(cb, { single: true }) (:710-723). onEnd calls onHeard(text) only when non-empty (:715-720). It cancels on unmount (:699) and is mounted at :436-443.

**Undo:** onUndo, which calls undoSpoken

### onSpoken -> logSet (StrengthPanel closures) — src/app/log-exercise.tsx:262

```ts
const onSpoken = async (heard: string) => {..}  /  const logSet = async (v: { enteredKg: number; reps: number; seconds: number; type: SetType; rpe: number | null }) => {..}  // :223
```

**Purpose:** Parse what was heard, then log immediately and show an Undo.

**Side effects:** Calls parseSpokenSet(heard, { unit, kind }) (:263). Refuses bodyweight kinds that have no body weight (:265). Only 'same again' fills missing pieces from the screen (:267-269). Missing reps or seconds make it ask instead of guessing (:271-276). logSet uses effectiveLoadKg for bodyweight/assisted (:227-232) and timed durationS/addedKg (:233-236), then addWorkoutSet(exercise.id, round3(loadKg), reps, day, extra) (:238). day comes from useApp() (:51). Then: load() (:242); setRestSignal (:244), which restarts the RestTimer, which calls scheduleRestAlert ('Rest's up' notification plus native countdown, restAlert.ts:72-97); void updateGymWidget() (:245). Weights are kg (the parser converts, voiceSet.ts:258). These are closures inside the component, so the assistant cannot call them.

**Undo:** undoSpoken (:284-290): deleteWorkoutSet(id), setSpoken(null), load(), updateGymWidget(). It does NOT cancel the rest timer or notification the set started (cancelRestAlert, restAlert.ts:100).

### parseSpokenSet — src/lib/voiceSet.ts:147

```ts
export function parseSpokenSet(said: string, opts: { unit: WeightUnit; kind: ExerciseKind }): SpokenSetResult  // SpokenSetResult = { ok: true; set: SpokenSet } | { ok: false; message: string } (:29); SpokenSet { weightKg: number | null; reps: number | null; seconds: number | null; setType: SetType | null; rpe: number | null; same: boolean } (:18-27)
```

**Purpose:** Deterministic spoken-set parser. Handles number words and 'for' misheard as 4, and never guesses reps.

**Side effects:** None. Returns kg rounded to 3 dp (:258).

**Undo:** none

### voiceExample — src/lib/voiceSet.ts:263

```ts
export function voiceExample(kind: ExerciseKind, unit: WeightUnit): string
```

**Purpose:** Hint text such as '80 kilos for 8'.

**Side effects:** Returns curly quotes; strip them before speaking.

**Undo:** none

### addWorkoutSet / deleteWorkoutSet — src/lib/db.ts:998

```ts
export async function addWorkoutSet(exerciseId: number, weightKg: number, reps: number, day: string = dayKey(), extra: SetExtras = {}): Promise<number>  /  export async function deleteWorkoutSet(id: number): Promise<void>  // :1028
```

**Purpose:** Insert one set (weightKg = the load that counts, in kg) and return its id; delete by id.

**Side effects:** set_index = count + 1. The timestamp is Date.now() even for a past day (:1014). No store refresh or widget update: callers run load() and updateGymWidget().

**Undo:** deleteWorkoutSet(id), then updateGymWidget()

### updateGymWidget — src/widget/update.tsx:21

```ts
export async function updateGymWidget(): Promise<void>
```

**Purpose:** Re-render the Gym widget after set or session changes.

**Side effects:** Never throws. No-op stub on web (update.web.ts:3).

**Undo:** none

### Events (expo-modules-core) — node_modules/expo-modules-core/android/src/main/java/expo/modules/kotlin/objects/ObjectDefinitionBuilder.kt:438

```ts
fun Events(vararg events: String)
```

**Purpose:** Declares the events sendEvent may emit.

**Side effects:** Assigns eventsDefinition (:439) instead of appending, so a second call replaces the list. Extend the existing call at MacroSnapNativeModule.kt:58.

**Undo:** none

### Module.sendEvent (expo-modules-core) — node_modules/expo-modules-core/android/src/main/java/expo/modules/kotlin/modules/Module.kt:50

```ts
fun sendEvent(name: String, body: Map<String, Any?>)
```

**Purpose:** Emit to JS listeners (mod.addListener).

**Side effects:** checkIfEventWasExported uses require(..), which throws 'Unsupported event: <name>.' (events/KModuleEventEmitterWrapper.kt:61-68). Delivery is JNIUtils.emitEvent, then jsInvoker->invokeAsync (android/src/main/cpp/JNIUtils.cpp:177, :212), so it is safe from binder threads. It is dropped silently when the JS object is gone or nobody listens.

**Undo:** none

### AsyncFunction 2-arg / AsyncFunctionWithPromise / runOnQueue (expo-modules-core) — node_modules/expo-modules-core/android/src/main/java/expo/modules/kotlin/objects/ObjectDefinitionBuilder.kt:256

```ts
inline fun <reified R, reified P0, reified P1> AsyncFunction(name: String, crossinline body: (p0: P0, p1: P1) -> R): AsyncFunctionComponent  /  @JvmName("AsyncFunctionWithPromise") inline fun <reified R, reified P0> AsyncFunction(name: String, crossinline body: (p0: P0, p1: Promise) -> R): AsyncFunctionComponent  // :268  /  fun runOnQueue(queue: Queues) = apply {..}  // functions/BaseAsyncFunctionComponent.kt:23, enum class Queues { MAIN, DEFAULT } :8-11
```

**Purpose:** speak(text, id) uses the 2-arg form. The Promise form exists if you prefer to resolve at onDone, but events keyed by id are simpler across flushes.

**Side effects:** MAIN calls appContext.mainQueue.launch (functions/AsyncFunctionComponent.kt:69-83). mainQueue is CoroutineScope(Dispatchers.Main + SupervisorJob()) (AppContext.kt:94-98), so MAIN calls run in FIFO order. DEFAULT runs on the 'expo.modules.AsyncFunctionQueue' HandlerThread.

**Undo:** none

### OnDestroy / OnActivityEntersForeground / OnActivityEntersBackground (expo-modules-core) — node_modules/expo-modules-core/android/src/main/java/expo/modules/kotlin/modules/ModuleDefinitionBuilder.kt:122

```ts
inline fun OnDestroy(crossinline body: () -> Unit)  /  inline fun OnActivityEntersForeground(crossinline body: () -> Unit)  // :129  /  inline fun OnActivityEntersBackground(crossinline body: () -> Unit)  // :136
```

**Purpose:** Module teardown and Activity resume/pause hooks.

**Side effects:** AppContext.onDestroy posts MODULE_DESTROY (AppContext.kt:286), then cancels modulesQueue and mainQueue (:290-291). Clean up through the module's own Handler, as :87-89 does. Foreground and Background come from onHostResume/onHostPause on the UI thread (:302-322).

**Undo:** none

### AppContext.currentActivity / throwingActivity (expo-modules-core) — node_modules/expo-modules-core/android/src/main/java/expo/modules/kotlin/AppContext.kt:402

```ts
override val currentActivity: Activity?  /  val throwingActivity: Activity  // :408, throws Exceptions.MissingActivity
```

**Purpose:** Window access for FLAG_KEEP_SCREEN_ON.

**Side effects:** Null in headless JS (the widget task registered in index.js). Change window flags only on the main thread.

**Undo:** none

## Sequences

### 1. Android TextToSpeech in MacroSnapNativeModule (design)

1. Module AndroidManifest.xml :9-13: add a second <intent> inside the existing <queries>: <intent><action android:name="android.intent.action.TTS_SERVICE" /></intent>. This equals TextToSpeech.Engine.INTENT_ACTION_TTS_SERVICE (javap android-36). It is needed because targetSdk is 36 (node_modules/react-native/gradle/libs.versions.toml:4): without it, package visibility hides the engine. No new permission: TTS, audio focus and window flags need none.
2. Imports: android.media.AudioAttributes, android.media.AudioFocusRequest, android.media.AudioManager, android.speech.tts.TextToSpeech, android.speech.tts.UtteranceProgressListener, android.view.WindowManager, java.util.Locale. minSdk 26 (app.json expo-build-properties; android/gradle.properties:64) covers AudioFocusRequest (26), USAGE_ASSISTANT (26), onStop (23) and setAudioAttributes (21).
3. Fields (touched only on main): private var tts: TextToSpeech? = null; private var ttsReady = false; private var pendingUtterance: Pair<String, String>? = null (text to id, waiting for onInit); private var currentUtterance: String? = null; private var focusRequest: AudioFocusRequest? = null; private var keepScreenOn = false; private val speechAttributes = AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANT).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build(); file-level private const val ERR_NO_FOCUS = -100.
4. EXTEND the single call at :58 to Events("onSpeechStart", "onSpeechPartial", "onSpeechResult", "onSpeechError", "onSpeechEnd", "onSpeechVolume", "onSpeakStart", "onSpeakDone", "onSpeakError"). A second Events(...) replaces the first (ObjectDefinitionBuilder.kt:439), and any undeclared name makes sendEvent throw.
5. Function("ttsAvailable") { val ctx = appContext.reactContext ?: return@Function false; val i = Intent(TextToSpeech.Engine.INTENT_ACTION_TTS_SERVICE); val pm = ctx.packageManager; val found = if (Build.VERSION.SDK_INT >= 33) pm.queryIntentServices(i, PackageManager.ResolveInfoFlags.of(0)) else @Suppress("DEPRECATION") pm.queryIntentServices(i, 0); found.isNotEmpty() }. Sync and cheap, mirroring speechAvailable (:60-63). The int overload is deprecated from API 33.
6. AsyncFunction("speak") { text: String, utteranceId: String -> speakNow(text, utteranceId) }.runOnQueue(Queues.MAIN). This is the 2-arg overload (ObjectDefinitionBuilder.kt:256). It resolves a Boolean meaning 'queued' (true while init is pending), not 'finished'; completion arrives as events.
7. speakNow(text, id): if (tts == null || !ttsReady) { pendingUtterance?.let { (_, old) -> sendEvent("onSpeakDone", mapOf("id" to old, "stopped" to true)) }; pendingUtterance = text to id; if (tts == null) tts = TextToSpeech(context) { status -> main.post { onTtsInit(status) } }.also { it.setOnUtteranceProgressListener(progress) }; return true }; return startUtterance(tts!!, text, id). Lazy: the engine binds on the first speak. The platform docs say onInit can fire before the constructor returns on failure, hence main.post.
8. onTtsInit(status): val engine = tts ?: return; val waiting = pendingUtterance; pendingUtterance = null; if (status != TextToSpeech.SUCCESS) { shutdownTts(); waiting?.let { (_, id) -> sendEvent("onSpeakError", mapOf("id" to id, "code" to status)) }; return } (the next speak retries init); ttsReady = true; engine.setAudioAttributes(speechAttributes); val loc = Locale.getDefault(); if (engine.isLanguageAvailable(loc) >= TextToSpeech.LANG_AVAILABLE) engine.setLanguage(loc) (otherwise keep the engine's default voice); waiting?.let { (t, id) -> startUtterance(engine, t, id) }.
9. startUtterance(engine, text, id): if (!requestFocus()) { sendEvent("onSpeakError", mapOf("id" to id, "code" to ERR_NO_FOCUS)); return false } (e.g. during a phone call); currentUtterance = id; val ok = engine.speak(text.take(TextToSpeech.getMaxSpeechInputLength()), TextToSpeech.QUEUE_FLUSH, null, id) == TextToSpeech.SUCCESS; if (!ok) { currentUtterance = null; abandonFocus(); sendEvent("onSpeakError", mapOf("id" to id, "code" to TextToSpeech.ERROR)) }; return ok. QUEUE_FLUSH cuts off the current utterance, whose onStop arrives later.
10. private val progress = object : UtteranceProgressListener() { override fun onStart(utteranceId: String?) { utteranceId?.let { sendEvent("onSpeakStart", mapOf("id" to it)) } }; override fun onDone(utteranceId: String?) = ended(utteranceId, "onSpeakDone", false, null); override fun onStop(utteranceId: String?, interrupted: Boolean) = ended(utteranceId, "onSpeakDone", true, null); override fun onError(utteranceId: String?, errorCode: Int) = ended(utteranceId, "onSpeakError", false, errorCode); @Deprecated("Deprecated in Java") override fun onError(utteranceId: String?) = ended(utteranceId, "onSpeakError", false, TextToSpeech.ERROR) }. onStart, onDone and onError(String) are abstract, and onStop is a no-op unless overridden (javap). The parameters are nullable because Kotlin would throw on a null coming from the binder.
11. ended(id: String?, event: String, stopped: Boolean, code: Int?): id ?: return; sendEvent(event, if (code == null) mapOf("id" to id, "stopped" to stopped) else mapOf("id" to id, "code" to code)); main.post { if (currentUtterance == id) { currentUtterance = null; abandonFocus() } }. Callbacks arrive on a binder thread; sendEvent is thread-safe. The id check stops a flushed utterance's late onStop from dropping focus that the new utterance holds.
12. requestFocus(): if (focusRequest != null) return true; val req = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK).setAudioAttributes(speechAttributes).setOnAudioFocusChangeListener({ c -> if (c == AudioManager.AUDIOFOCUS_LOSS || c == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) { pendingUtterance = null; tts?.stop() } }, main).build(); val ok = context.getSystemService(AudioManager::class.java)?.requestAudioFocus(req) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED; if (ok) focusRequest = req; return ok. abandonFocus(): focusRequest?.let { context.getSystemService(AudioManager::class.java)?.abandonAudioFocusRequest(it) }; focusRequest = null. Why it doesn't fight the recogniser: focus is held only while speaking and released on done/stop/error before JS opens the mic. If anything takes focus mid-reply, speech stops (onSpeakDone stopped) rather than overlapping. MAY_DUCK lowers Spotify during replies.
13. AsyncFunction("stopSpeaking") { pendingUtterance?.let { (_, id) -> sendEvent("onSpeakDone", mapOf("id" to id, "stopped" to true)) }; pendingUtterance = null; tts?.stop(); Unit }.runOnQueue(Queues.MAIN). Do not name it stopSpeech or cancelSpeech, which are the recogniser (:70-77). The engine's onStop then calls ended(), which releases focus.
14. Replace OnDestroy :87-89 with OnDestroy { main.post { destroyRecognizer(); shutdownTts(); keepScreenOn = false; applyKeepScreenOn() } }. shutdownTts(): pendingUtterance = null; currentUtterance = null; tts?.let { try { it.stop() } catch (_: Exception) {}; it.shutdown() }; tts = null; ttsReady = false; abandonFocus(). Use the module's own Handler because AppContext cancels mainQueue right after posting MODULE_DESTROY (AppContext.kt:286-291).
15. macrosnapNative.ts, inside the interface: ttsAvailable?(): boolean; speak?(text: string, utteranceId: string): Promise<boolean>; stopSpeaking?(): Promise<void>; setKeepScreenOn?(on: boolean): Promise<boolean>; addListener(event: 'onSpeakStart', listener: (e: { id: string }) => void): { remove(): void }; addListener(event: 'onSpeakDone', listener: (e: { id: string; stopped: boolean }) => void): { remove(): void }; addListener(event: 'onSpeakError', listener: (e: { id: string; code: number }) => void): { remove(): void }. The members are optional so JS feature-detects, as it already does for nativeModule (a dev build can run newer JS on an older binary).

### 2. Keep the screen on for hands-free (native window flag)

1. Kotlin: AsyncFunction("setKeepScreenOn") { on: Boolean -> keepScreenOn = on; applyKeepScreenOn() }.runOnQueue(Queues.MAIN). Window flags must change on the UI thread; expo-keep-awake does the same through activity.runOnUiThread (node_modules/expo-keep-awake/android/src/main/java/expo/modules/keepawake/ExpoKeepAwakeManager.kt).
2. private fun applyKeepScreenOn(): Boolean { val window = appContext.currentActivity?.window ?: return false; if (keepScreenOn) window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON) else window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); return true }. currentActivity is nullable (AppContext.kt:402) and is null in the widget's headless JS. FLAG_KEEP_SCREEN_ON = 128 (javap).
3. OnActivityEntersForeground { main.post { if (keepScreenOn) applyKeepScreenOn() } } re-applies the flag after the Activity is recreated. The flag only acts while the window is visible, so it costs no battery in the background. JS still turns it off when hands-free ends.
4. OnDestroy clears it (sequence 1, step 14).
5. src/lib/keepAwake.ts: import { nativeModule } from './macrosnapNative'; export async function setKeepScreenOn(on: boolean): Promise<void> { try { await nativeModule?.setKeepScreenOn?.(on); } catch { /* best effort */ } }
6. Controller: setKeepScreenOn(true) when hands-free turns on. setKeepScreenOn(false) when hands-free turns off, on Talk close or unmount, on AppState 'background', and in the loop's finally block.
7. Footnote: expo-keep-awake 57.0.1 is a dependency of expo (node_modules/expo/package.json:87), and its KeepAwakeModule is already compiled into the copied APK (dex check). It is not in package.json, though, so using it means adding a native package: ask first. The in-module flag needs no package.

### 3. JS speech.ts (native) and speech.web.ts: one interface, speak / stop / speaking / available

1. Both files export exactly: export function speak(text: string): Promise<void>; export function stop(): void; export function speaking(): boolean; export function available(): boolean. tsc type-checks callers against speech.ts only, so keep the signatures identical. speech.web.ts may only use `import type` from './speech', because Metro resolves './speech' to the web file itself (the voice.web.ts:1 pattern).
2. speech.ts state: let seq = 0; let pending: { id: string; done: () => void; timer: ReturnType<typeof setTimeout> } | null = null; let subs: { remove(): void }[] | null = null; function settle(id?: string) { if (!pending || (id !== undefined && pending.id !== id)) return; const p = pending; pending = null; clearTimeout(p.timer); p.done(); }
3. available(): const mod = nativeModule; if (Platform.OS !== 'android' || !mod?.speak || !mod.ttsAvailable) return false; try { return mod.ttsAvailable(); } catch { return false; }. Cache a true result.
4. speak(text): const say = text.trim(); if (!say) return Promise.resolve(); settle() (QUEUE_FLUSH: the previous call resolves now); const mod = nativeModule; if (!mod?.speak || !available()) return Promise.resolve(); subs ??= [mod.addListener('onSpeakDone', ({ id }) => settle(id)), mod.addListener('onSpeakError', ({ id }) => settle(id))]; const id = `say-${Date.now()}-${++seq}`; return new Promise<void>((done) => { pending = { id, done, timer: setTimeout(() => settle(id), Math.min(120_000, 5_000 + say.length * 80)) }; mod.speak!(say, id).then((queued) => { if (!queued) settle(id); }, () => settle(id)); }). Keep the mod.speak!(..) call form; don't detach the JSI function.
5. stop(): settle(); nativeModule?.stopSpeaking?.().catch(() => undefined). speaking(): return pending !== null.
6. speak() must resolve on every path, or the listen step hangs: empty text, no module or old build, no engine, init failure (onSpeakError), focus refused (onSpeakError -100), queued=false, a rejected native promise, flush by the next speak, stop(), an utterance error, and the engine never answering (the watchdog).
7. speech.web.ts: const synth = () => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null); available() = !!synth() && typeof SpeechSynthesisUtterance !== 'undefined'. DOM types are available: expo/tsconfig.base sets lib ['DOM','ESNext'].
8. iOS gesture unlock without widening the interface (copy buzz.web.ts:31-38): let unlocked = false; function unlock() { const s = synth(); if (unlocked || !s) return; unlocked = true; try { s.speak(new SpeechSynthesisUtterance('')); } catch {} }; document.addEventListener('touchend', unlock, { passive: true }); document.addEventListener('pointerdown', unlock, { passive: true }). The bubble tap is itself a touch, so later speak() calls made after awaits are allowed. Unverified on iPhone: if an empty utterance doesn't unlock, speak a short real word such as 'Listening' in that handler instead.
9. Voices: let voice: SpeechSynthesisVoice | null | undefined; synth()?.addEventListener('voiceschanged', () => { voice = undefined; }). pickVoice() scores each getVoices() entry: exact navigator.language match 4, same base language 2, localService +1, default +0.5. Take the best with score > 1, otherwise null (browser default for utterance.lang). Chrome returns [] until voiceschanged; Safari usually fills synchronously and may never fire it.
10. speak(text) on web: const s = synth(); const say = text.trim(); if (!s || !say) return Promise.resolve(); stop(); const token = ++seq; if (voice === undefined) voice = pickVoice(); return new Promise<void>((done) => { pending = { token, done, timer: setTimeout(() => settle(token), Math.min(120_000, 5_000 + say.length * 80)) }; const parts = chunks(say) (sentences of at most ~200 chars); parts.forEach((part, i) => { const u = new SpeechSynthesisUtterance(part); u.lang = voice?.lang ?? navigator.language ?? 'en-US'; if (voice) u.voice = voice; u.onerror = () => settle(token); if (i === parts.length - 1) u.onend = () => settle(token); alive.push(u); s.speak(u); }); }).
11. settle(token?) on web: if (!pending || (token !== undefined && pending.token !== token)) return; const p = pending; pending = null; alive = []; clearTimeout(p.timer); p.done(). The token matters because cancel() fires onerror ('interrupted'/'canceled') on the OLD utterances asynchronously, after the new pending exists. `alive` keeps strong references so a garbage-collected utterance cannot swallow onend.
12. stop() on web: settle(); const s = synth(); if (s && (s.speaking || s.pending)) s.cancel(). speaking(): pending !== null. Also add document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') stop(); }).
13. Shared pure module src/lib/speechText.ts with forSpeech(text): strip markdown and emoji; 'kcal' becomes 'calories', '<n> g' 'grams', 'kg' 'kilos', 'lb(s)' 'pounds', 'ml' 'millilitres', the times sign 'by', '%' 'percent'; drop voiceExample's curly quotes; cap at about 2 sentences or 300 chars (the full text stays on screen). Speak weights in the user's unit (kgToUnit, units.ts); storage stays kg.

### 4. Never listen while speaking: sequencing startVoice({ single: true }) after speak(); echo, beeps, Safari PWA

1. Rule: the recogniser runs only when speech.speaking() is false and the settle delay has passed. speech.speak() is never called while a VoiceHandle is live: cancel it first. Only one owner at a time: Kotlin keeps ONE recogniser (MacroSnapNativeModule.kt:48), startListening destroys the previous one (:101), and the JS listeners are global with no session id (voice.ts:100-140).
2. listenOnce(session, onPartial): Promise<{ text: string; kind: 'speech' | 'silence' | 'error'; message: string | null }> = new Promise(async (resolve) => { let kind: 'silence' | 'error' | null = null; let message: string | null = null; const h = await startVoice({ onText: onPartial, onError: (m, k) => { message = m; kind = k ?? 'error'; }, onEnd: (t) => resolve({ text: t.trim(), kind: t.trim() ? 'speech' : (kind ?? 'silence'), message }) }, { single: true }); if (!h) return resolve({ text: '', kind: 'error', message }); session.handle = h; session.resolveListen = resolve; }). cancel() never calls onEnd (voice.ts:165-172), so whoever cancels must call session.resolveListen.
3. Each turn: await speech.speak(forSpeech(say)); if (session.cancelled) return; await delay(Platform.OS === 'web' ? 400 : 300); if (session.cancelled) return; const heard = await listenOnce(session, setPartial). The delay covers the TTS audio tail after onDone, the focus release and speaker ring-down. Tune it on the device.
4. Never start the next session before the previous onEnd. voice.ts stop() arms a 1500 ms fallback that calls cancelSpeech() (:160-163), which destroys whatever recogniser is current (Kotlin :75-77, :120-129).
5. Barge-in is by tap only: a tap while speaking calls speech.stop(), then await delay(150), then listenOnce. There is no voice barge-in, because the mic is closed while speaking.
6. Echo filter (a backstop for long echoes only): isEcho(heard, lastSay) lowercases both into word lists. If heard has 3 or more words and at least 80% of them appear in lastSay, drop it and listen again. It cannot tell an echoed 'yes' from a real one. One-word confirms are protected by the strict ordering, the settle delay, and prompts that don't contain the confirm word ('Should I log it?', not 'Say yes to log it'). MUST-TEST on the Pixel speaker at high volume.
7. Silence versus error: voice.ts calls onError(MESSAGES[6|7]) then onEnd('') (:132-135), and voice.web.ts calls onError(no-speech message) then onEnd (:76-84). Add an optional second argument, onError(message, kind?: 'silence' | 'error'), so the loop never string-matches (AGENTS.md: map by code). On native codes 5 (client), 8 (busy) and 11 (disconnected), retry once after 500 ms. On 9 (permission), 12/13 (language) and 1/2 (network), stop and show the message. On web 'not-allowed' or 'service-not-allowed', switch to the typed fallback with no retries.
8. Beeps (unverified on Pixel 9 / Android 16; this path was never run on the phone): each startSpeech creates a new SpeechRecognizer (Kotlin :101-104), and Google's service may play a start or stop tone each session. Don't mute system streams to hide it: that is a global side effect, and USAGE_ASSISTANT TTS follows media volume. Accept it as the 'your turn' cue, or evaluate createOnDeviceSpeechRecognizer (API 31+) later.
9. Optional cue: add onReady?() to VoiceCallbacks, wired to the onSpeechStart event Kotlin already sends (:150-152; no JS listener today) and to rec.onstart on web. Show 'Listening…' or a 20 ms Vibration only then.
10. Safari and iPhone home-screen app (voice.web.ts): voiceSupported() can be true while start() still fails with 'service-not-allowed' (Siri & Dictation off, or home-screen restrictions). Then use typed input with spoken replies. Unverified: in home-screen mode the mic permission may be asked again each launch (AGENTS.md says iOS doesn't keep camera permission there), and auto-restarting recognition outside a tap may be refused. Safari may end without isFinal, so onEnd should fall back to the last interim; today :84 passes finals only. Treat the iPhone as tap-to-talk and hands-free as primarily Android.
11. AppState: stop the loop on AppState 'background' (cancel voice, speech.stop(), keep-awake off). Android reports only active and background. Ignore 'background' while a permission prompt is open: PermissionsAndroid.request (voice.ts:72) and the notification prompt in scheduleRestAlert (restAlert.ts:80) pause the Activity, which RN is believed to report as 'background' (unverified), and that would kill the first turn. Export ensureMicPermission() from voice.ts and set permissionPending around it.

### 5. Web Screen Wake Lock for hands-free (src/lib/keepAwake.web.ts)

1. let wanted = false; let sentinel: WakeLockSentinel | null = null. lib.dom has the types, but navigator.wakeLock is typed as always present, so check 'wakeLock' in navigator at runtime.
2. async function acquire() { if (!wanted || sentinel || typeof navigator === 'undefined' || !('wakeLock' in navigator) || document.visibilityState !== 'visible') return; try { const s = await navigator.wakeLock.request('screen'); if (!wanted) { void s.release(); return; } sentinel = s; s.addEventListener('release', () => { if (sentinel === s) sentinel = null; }); } catch { /* NotAllowedError: hidden, battery saver, policy */ } }
3. document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void acquire(); }). The browser drops the lock whenever the page is hidden; expo-keep-awake's web version doesn't re-acquire (node_modules/expo-keep-awake/src/ExpoKeepAwake.web.ts).
4. export async function setKeepScreenOn(on: boolean): Promise<void> { wanted = on; if (on) return acquire(); const s = sentinel; sentinel = null; await s?.release().catch(() => undefined); }. Same signature as keepAwake.ts.
5. Call setKeepScreenOn(true) from the tap that turns hands-free on; that works whether or not the browser needs a gesture. No header change: public/_headers:15 Permissions-Policy doesn't list screen-wake-lock, so its default 'self' applies, and the CSP doesn't affect speechSynthesis or the wake lock.
6. Unverified: iOS Safari has the API from 16.4, and in home-screen mode it was reported broken before iOS 18.4 (WebKit bug 254545). Failure only means the screen may dim; hands-free stops on visibilitychange anyway.

### 6. One conversational turn, end to end

1. Tap: the AiBubble tap path is onPanResponderRelease with under 6 px of movement (ai-bubble.tsx:66-72; today it does router.push('/coach')). Call controller.start() synchronously there. On web nothing may await before the first startVoice (voice.web.ts starts recognition synchronously), the same rule as pickPhotoUri (AGENTS.md).
2. Preflight: if voiceSupported() is false, open the typed fallback; useVoiceInput/MicButton still dictate where supported. On native, ask for mic permission once up front (ensureMicPermission) with permissionPending set.
3. Listen: heard = await listenOnce(session, setPartial), which wraps startVoice(cb, { single: true }). Show partial text live.
4. Think: one structured() call (src/lib/ai.ts) returning { say, actions[] } (AI area).
5. Act: execute actions deterministically. Food goes through guardAnalysis() to the review card; exact-number actions get an Undo (other areas).
6. Speak: lastSay = say; await speech.speak(forSpeech(say)). It resolves on done, stopped, error or watchdog.
7. Settle: await delay(300 native / 400 web); check session.cancelled.
8. Listen again (go back to Listen). Normal mode ends on silence; hands-free listens again.

### 7. Hands-free mode lifecycle

1. Turning it on (a tap): session.handsFree = true; void setKeepScreenOn(true); start the loop if it is idle.
2. Silence (kind 'silence'): in hands-free, silences++ and listen again. Back off by 1 s after about 5 in a row. After about 2 min of silence, pause hands-free and show 'Paused' (the mic-on privacy indicator and battery). Outside hands-free, end the session.
3. Stop conditions: toggle off; Talk closed or unmounted; AppState 'background' outside permission prompts; a speak() that resolves stopped because of focus loss (phone call) together with the AppState change; any other mic owner starting (coach, review, scan, add panel, SayYourSet). The exclusive owner in voice.ts cancels the assistant first.
4. Cleanup in finally: session.handle?.cancel(); session.resolveListen?.({ text: '', kind: 'error', message: null }); speech.stop(); void setKeepScreenOn(false).
5. Unverified: if Google's recogniser takes audio focus on every listen, Spotify ducks or pauses during each one, so hands-free at the gym may effectively pause music. Test on the Pixel.

### 8. Voice set (existing SayYourSet path; reference for exact-number actions with Undo)

1. SayYourSet toggle (log-exercise.tsx:702-726): if handle.current exists, handle.stop(). Otherwise onStart(), setHeard(''), setListening(true), then startVoice({ onText: setHeard, onLevel, onError, onEnd }, { single: true }).
2. onEnd(text) calls onHeard(text) when non-empty (:715-720), which calls onSpoken(heard) (:262).
3. parseSpokenSet(heard, { unit, kind }) (:263). If not ok, show the error with voiceExample(kind, unit) (:264).
4. Bodyweight kinds need a body weight (:265). If reps or seconds are missing, ask and keep the heard weight (:271-276).
5. logSet({ enteredKg, reps, seconds, type, rpe }) (:281) runs addWorkoutSet(exercise.id, round3(loadKg), reps, day, extra) (:238), then load(), setRestSignal (rest timer, which calls scheduleRestAlert), then void updateGymWidget().
6. setSpoken({ heard, loggedId: id, label }) shows 'Logged …' plus Undo (:754-773).
7. Undo calls undoSpoken (:284-290): deleteWorkoutSet(id), setSpoken(null), load(), updateGymWidget().
8. For the assistant: logSet is a closure inside StrengthPanel. Extract it, with the effectiveLoadKg, bodyweight and timed rules, into a lib function before assistant actions log sets from other screens.

### 9. Build and ship the native change

1. Install the waiting 2026-11-13 APK on the Pixel first: adb install -r android/app/build/outputs/apk/release/app-release.apk (CLAUDE.md 'What's left'). A Gradle build overwrites it.
2. Edit only modules/macrosnap-native (Kotlin and its manifest) and src/lib. My inference is that no prebuild is needed: the module is autolinked from ./modules (AGENTS.md Round 4), library manifests merge at Gradle build time, and nothing changes in app.json, plugins or app permissions (CLAUDE.md: prebuild only when native config changed). If the merged manifest lacks TTS_SERVICE after the build, run the prebuild.
3. cd android && NODE_ENV=production ./gradlew assembleRelease --no-daemon, then adb install -r (never uninstall: the data lives only on the phone).
4. npx tsc --noEmit; node e2e/unit.js with new unit tests for forSpeech and isEcho; a new e2e suite that fakes window.speechSynthesis and SpeechSynthesisUtterance (speak fires onend after 200 ms, cancel fires onerror 'interrupted') alongside the SpeechRecognition fake from round5.js.
5. Device checks: TTS through the speaker and through AirPods; Spotify ducks during replies; no echo pickup ('Should I log it?' must not trigger); the beep each listen; a phone call stops speech; the screen stays on during hands-free and times out after.

## Gotchas

- [verified ObjectDefinitionBuilder.kt:438-440] Events() replaces the list rather than appending. A second Events(...) call drops the six speech events; extend the existing call at MacroSnapNativeModule.kt:58.
- [verified KModuleEventEmitterWrapper.kt:61-68] sendEvent with a name missing from Events() throws IllegalArgumentException('Unsupported event: …'). From a TTS binder callback or a main.post it becomes a native crash or log, never a JS error.
- [verified Module.kt:50; JNIUtils.cpp:177, :212] sendEvent is safe from any thread (jsInvoker->invokeAsync) and is dropped silently when no JS listener exists. Subscribe before calling speak.
- [verified AppContext.kt:286-291] OnDestroy runs, then mainQueue is cancelled. Shut TTS down through the module's own Handler (main, :50), like :87-89 does.
- [verified AsyncFunctionComponent.kt:69-83; AppContext.kt:94-98] Queues.MAIN is appContext.mainQueue (Dispatchers.Main), so MAIN calls keep their order: a JS cancelSpeech followed by startSpeech runs in that order. showRestCountdown and clearRestCountdown run on the DEFAULT HandlerThread.
- [verified voice.ts:100-140; Kotlin :101, :148] There is one recogniser and the JS listeners are global. A second startVoice destroys the first session's recogniser, and the first session then receives the second session's events and ends with its text. Both would act, e.g. SayYourSet and the assistant. Make sessions exclusive.
- [verified voice.ts:160-163; Kotlin :75-77, :120-129] stop() arms a 1500 ms fallback that calls cancelSpeech(), which destroys whichever recogniser is current. A session started inside that window can be killed and then hang until MAX_SESSION_MS (3 min, :56).
- [verified voice.ts:165-172] cancel() never calls onEnd, so a promise wrapper must be resolved by whoever cancels.
- [verified voice.ts:132-135; voice.web.ts:76-84] Silence reaches callers as onError(<sentence>) followed by onEnd(''), which can't be told apart from real failures without string matching. Add a kind or code argument.
- [verified voice.web.ts:73, :84] Web onEnd returns finals only, so interim text is lost if the browser ends without isFinal. Whether Safari does that is unverified.
- [verified Kotlin :114-115] The silence extras are 2500/2000 ms. If the recogniser honours them, each turn waits about 2.5 s after you stop talking. Whether they are ignored is unverified.
- [verified javap android-36] In UtteranceProgressListener, onStart, onDone and onError(String) are abstract and onStop(String, boolean) is a no-op by default. Override onStop, or stopped and flushed utterances never report. onError(String) is deprecated but must still be overridden.
- [verified javap] speak(CharSequence, int, Bundle, String) returns SUCCESS (0) or ERROR (-1). Clip text to TextToSpeech.getMaxSpeechInputLength(); longer text is refused.
- [platform doc, not checked in source] OnInitListener may run before the TextToSpeech constructor returns on failure. Post to main before touching tts.
- [verified libs.versions.toml:4] targetSdk is 36. Without <queries> TTS_SERVICE, queryIntentServices(INTENT_ACTION_TTS_SERVICE) sees no engine. The int overload is deprecated from API 33 (use ResolveInfoFlags.of(0)).
- [verified naming] The recogniser uses stopSpeech/cancelSpeech and onSpeech* events; the new TTS uses stopSpeaking and onSpeak* events. The names are two letters apart, so comment both groups.
- [verified ai-bubble.tsx:66-72; buzz.web.ts:31-38] iOS Safari must first start speech from a gesture. The bubble opens on a PanResponder release, and later speak() calls run after awaits, so unlock on the first touch with the buzz.web.ts pattern. Whether that unlock works is unverified on the iPhone.
- [unverified, web] speechSynthesis quirks: Chrome getVoices() is empty until voiceschanged. cancel() fires 'interrupted'/'canceled' onerror on old utterances asynchronously. An utterance can lose onend if garbage-collected. Chrome desktop network voices are known to cut off long utterances (chunk by sentence). Safari may drop a speak() issued right after cancel(); add about 50 ms if that shows up.
- [unverified, iPhone] After webkitSpeechRecognition, iOS may route speechSynthesis quietly (record audio session). Check the volume after the first listen, and also with the ring switch on silent.
- [verified restAlert.ts:56 uses AppState; behaviour unverified] Android AppState is only active or background. Permission dialogs (voice.ts:72, restAlert.ts:80) pause the Activity, which RN is believed to report as 'background'. Don't end the loop then.
- [verified CLAUDE.md] The voice path has never run on hardware. The Pixel has the round-4 APK, and SayYourSet and the dictation restarts are untested there. Budget device time before relying on assumptions about beeps, echo or latency.
- [verified e2e/round5.js] Headless Chrome may never fire onend for speechSynthesis, so only the watchdog would end speak(). Fake window.speechSynthesis and SpeechSynthesisUtterance in the new suite, the same way round5.js fakes SpeechRecognition.
- [verified expo/package.json:87; APK dex] expo-keep-awake is a transitive dependency already in the APK. Using it from app code means adding it to package.json, which needs the user's OK first.
- [verified log-exercise.tsx:284-290] SayYourSet's Undo deletes the set and refreshes, but leaves running the rest timer and 'Rest's up' notification that the set started.
- [verified db.ts:1014] addWorkoutSet stamps Date.now() even when day is a past day. Sets are keyed by day; food logging uses timestampForDay instead.

## Recommendations

- Add TTS and setKeepScreenOn to the existing MacroSnapNativeModule: one rebuild, no npm package, no new permission. That means the TTS_SERVICE query, Events extended at :58, a lazily started TextToSpeech with QUEUE_FLUSH and USAGE_ASSISTANT/CONTENT_TYPE_SPEECH, transient may-duck focus held only while speaking, onSpeakStart/onSpeakDone/onSpeakError keyed by utteranceId, stopSpeaking, and OnDestroy shutdown through the module Handler.
- New files: src/lib/speech.ts and speech.web.ts (exactly speak/stop/speaking/available); src/lib/speechText.ts (forSpeech and isEcho, pure, with unit tests in e2e/unit); src/lib/keepAwake.ts and keepAwake.web.ts (setKeepScreenOn(on): Promise<void>).
- Small voice.ts / voice.web.ts changes, all backward compatible: a module-level exclusive owner (startVoice cancels the live session first; cancel already clears the fallback, :169); onReady?() (native onSpeechStart, web onstart); onError(message, kind?) for silence; web onEnd falling back to the last interim; an exported ensureMicPermission().
- Controller rule: listen only after speak() resolves plus 300 ms (native) or 400 ms (web); never speak while a VoiceHandle is live; retry once on native codes 5, 8 and 11; on web not-allowed or service-not-allowed, switch to the typed fallback.
- Confirmation prompts never contain their own confirm word. The app, not the model, words the confirm question for review cards and deletes, so an echo can never confirm itself. Test this on the Pixel speaker before shipping.
- Speak at most about 2 sentences (300 chars) and show the full say text on screen. Speak numbers in the user's unit with words ('grams', 'kilos'); storage stays kg.
- Hands-free: Android first. The iPhone stays tap-to-talk unless device tests show recognition restarts and the wake lock work in the home-screen app. Pause after about 2 min of silence, and stop on background (aware of permission prompts) and on unmount.
- Extract logSet (log-exercise.tsx:223-252) into a lib function so assistant set actions share the bodyweight and timed load rules. Undo = deleteWorkoutSet + updateGymWidget, plus cancelRestAlert if that set started the rest.
- Tests: an e2e suite faking speechSynthesis and SpeechRecognition (round5.js pattern), unit tests for forSpeech and isEcho, then npx tsc --noEmit and node e2e/unit.js.
- Before building on the design, test on the Pixel: echo at maximum speaker volume, the beep each listen, Spotify ducking or pausing, AirPods routing, a phone call interrupting, and the screen staying on only during hands-free.
