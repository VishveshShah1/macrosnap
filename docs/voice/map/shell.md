# APP SHELL AND UI CONVENTIONS: global voice-mode bottom sheet and docked hands-free bar (map key: shell)

_Written 2026-11-25 by a read-only reader of the code, for the Talk to MacroSnap build. Verify details against the source before relying on them._

## Summary

Mount the voice UI as one new component, `<VoiceLayer />`, in src/app/_layout.tsx. Put it right after `<AiBubble />` (line 152), inside `<DbErrorGate>` and `<AppProvider>`. It then sits beside `<Stack>`, exactly like AiBubble, and never wraps, replaces or keys the Stack (AGENTS.md:285-286; db-error-gate.tsx:12-15). expo-router's ExpoRoot already supplies SafeAreaProvider (node_modules/expo-router/build/ExpoRoot.js:79), so `useSafeAreaInsets()` works there.

**What the overlay covers.** On Android every native-stack presentation, including 'modal' and 'fullScreenModal', is a ScreenStackFragment in the same window (node_modules/react-native-screens/.../ScreenStack.kt:60-64). So an absolute sibling View draws above every route, /review and /coach included. The exceptions are windows of their own: RN `<Modal>` (workouts.tsx:436, workout-calendar.tsx:65), `Alert`, and `window.confirm`. That is why the sheet must be an absolute View and not a `<Modal>`.

**Global store.** Copy the only useSyncExternalStore store in the app: theme.ts:75-94 (`setAppearance`/`useAppearance`). Add restAlert.ts:23-43's try/catch per listener.

**App state.** `useApp()` (store.tsx:18-41) has no targets field. `useDayTargets` lives in src/hooks/use-day-targets.ts and only works inside a screen. `refresh()` re-reads only the store's `day` log and the streak, then updates both widgets. Everything else on the screens reloads on useFocusEffect, and an overlay never triggers focus, so the screen underneath needs a data-changed signal.

**Animation and styling.** Animation is RN core `Animated` only; reanimated 4.5.1 is installed but unused in src. Style rules:
- Floating UI uses `t.surface`, with `t.border` and `borderTopColor: t.highlight`.
- Scrim is `t.overlay`.
- Radius is `RADIUS.xl` (28); `RADIUS.pill` for bars.
- Spacing comes from `SPACE`.
- The listening red is '#FF3B5C'.
- kit.tsx has no Sheet, Modal, Toast or Txt component.
- There is no BackHandler and no AppState listener anywhere in src.

**Microphone.** There is one native SpeechRecognizer, and its events are global to the module. Starting a new recogniser silently kills the old one with no end event (MacroSnapNativeModule.kt:101, :147-148). So the voice mode must be the only mic owner and pause while any of the five screen mics is in use.

**Keep-awake and TTS.** expo-keep-awake 57.0.1 is a transitive dependency of expo. Its native module is already in the 2026-11-13 APK (classes5.dex), but it is not in package.json. Nothing provides text-to-speech today.

## Functions

### RootLayout (mount point) — src/app/_layout.tsx:14

```ts
export default function RootLayout()
```

**Purpose:** Provider tree: GestureHandlerRootView (:32) > ThemeProvider with navTheme from useTheme (:33) > AppProvider (:34) > StatusBar (:35) > DbErrorGate (:36) > [Stack (:37-150), AiBubble (:152)]. It calls useNotificationLinks() (:17) and restores the saved appearance (:19-23). Insert <VoiceLayer /> after <AiBubble /> at :152. Route presentations: 'modal' with a header for coach (:72-75, title 'Coach'), review, settings, glp1, session and the other routes; 'fullScreenModal' headerless for capture (:128) and keys (:137); onboarding has gestureEnabled false (:39). There is no unstable_settings or initialRouteName anywhere in src/app.

**Side effects:** None by itself. The VoiceLayer mounted here persists across every router.push/replace/dismissAll because it lives outside the Stack.

**Undo:** none

### DbErrorGate (overlay pattern to copy) — src/components/db-error-gate.tsx:17

```ts
export function DbErrorGate({ children }: { children: React.ReactNode })
```

**Purpose:** Renders <View style={{ flex: 1 }}>{children}{dbError ? overlay : null}</View>. The overlay style is { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100 } (:45), painted with t.bg. It overlays the navigator instead of unmounting it; unmounting makes expo-router fall back to the first route alphabetically.

**Side effects:** While dbError is set, the store keeps loading=true and profile stays null. Retry reloads the page on web and calls retryLoad() on native. The DB overlay has zIndex 100 but no elevation, so VoiceLayer must render nothing while dbError is set; on Android, any elevation would draw above this overlay.

**Undo:** none

### AiBubble — src/components/ai-bubble.tsx:24

```ts
export function AiBubble()
```

**Purpose:** Draggable gradient bubble, SIZE 56 and MARGIN 16. Corners tl/tr/bl/br are saved in kv 'macrosnap.aiCorner' (KEY :13, load :45-49, save :80). Spot positions (:32-39): top y = insets.top + 70; bottom y = height - 56 - Math.max(insets.bottom, 12) - 92; x = 16 or width - 72. A tap is a release with |dx|+|dy| < 6 (:70); it springs back and calls router.push('/coach') at :72, which is the line to change to openVoice(). Render guard at :86: if (!profile || HIDDEN.some((h) => pathname.startsWith(h))) return null. HIDDEN = ['/coach', '/onboarding', '/capture', '/scan', '/session', '/review', '/keys'] (:18). Style: zIndex 50; Android elevation 8, iOS/web teal shadow (:110-125). accessibilityLabel is 'Open AI assistant' (:92). The icon is Ionicons 'sparkles' 24 '#04221D' over an SVG LinearGradient with id 'aiGrad' using GRADIENT.

**Side effects:** Animated.ValueXY with useNativeDriver: false (PanResponder + Animated.event). It writes live.current during render (:42-43), so the React Compiler skips this component. Extend the :86 guard to return null while the voice sheet is open or hands-free is on.

**Undo:** none (the corner persists in kv)

### useApp / AppProvider — src/lib/store.tsx:167

```ts
export function useApp(): AppState  // interface AppState { profile: UserProfile | null; log: DayLog | null; streak: number; day: string; loading: boolean; dbError: string | null; retryLoad: () => void; unit: WeightUnit; setUnit: (unit: WeightUnit) => Promise<void>; heightUnit: HeightUnit; setHeightUnit: (unit: HeightUnit) => Promise<void>; hardcore: boolean; setHardcoreMode: (on: boolean) => Promise<void>; setDay: (day: string) => void; refresh: () => Promise<void>; refreshAll: () => Promise<void>; }
```

**Purpose:** Global app context (provider at :45, interface at :18-41). It has NO targets field. `day` is the day Today is browsing (set by the day arrows), which can differ from dayKey(). It throws outside AppProvider (:169), so a module-level controller must receive refresh, refreshAll, profile, unit and day from VoiceLayer.

**Side effects:** refresh() (:99-105) runs getDayLog(day) and getStreak(), then void updateWidget(). updateWidget also runs updateGymWidget (widget/update.tsx:10-18). refreshAll() (:107-111) runs getProfile() and then refresh(); use it after a profile or target change. The initial load (:113-136) re-runs on [day, loadAttempt, backfilled].

**Undo:** none

### useDayTargets (screen-only) — src/hooks/use-day-targets.ts:16

```ts
export function useDayTargets(profile: UserProfile | null, day: string): DayTargets | null
```

**Purpose:** Day targets with calorie cycling and cardio add-back. It lives in src/hooks, not lib/targets.ts. It reloads through a useFocusEffect nonce (:20-24), so do not use it in the root overlay: the root layout never gains or loses focus. Non-hook recipe (:30-40): const [cycling, addBackPct, cardioKcal, routines] = await Promise.all([getCycling(), getExerciseAddBack(), getCardioCaloriesForDay(day), getRoutines()]); trainingDays = cycling.useRoutines ? [...new Set(routines.flatMap((r) => r.days).map((d) => d % 7))] : cycling.trainingDays; weekday = new Date(`${day}T12:00:00`).getDay(); targetsForDay(profile, { weekday, cycling, trainingDays, cardioKcal, addBackPct }).

**Side effects:** None. It returns null until loaded and falls back to the profile's base targets on error (:41-45). Signatures: getCardioCaloriesForDay(day: string): Promise<number> (db.ts:1440); getRoutines(): Promise<Routine[]> (db.ts:1552); getCycling (targets.ts:175); getExerciseAddBack (targets.ts:154).

**Undo:** none

### targetsForDay — src/lib/targets.ts:193

```ts
export function targetsForDay(profile: Pick<UserProfile, 'calorieTarget' | 'proteinTarget' | 'carbTarget' | 'fatTarget'>, opts: { weekday: number; cycling: CyclingConfig; trainingDays: number[]; cardioKcal: number; addBackPct: number }): DayTargets
```

**Purpose:** Pure function. DayTargets is { calories; protein; carbs; fat; notes: string[]; trainingDay: boolean | null; addedBack } (:178-187). Use it to compute what's left for spoken replies; voice never changes targets.

**Side effects:** none

**Undo:** none

### useTheme — src/lib/theme.ts:96

```ts
export function useTheme(): Palette & { isDark: boolean }
```

**Purpose:** Palette tokens: dark at :28-51, light at :53-71. Dark values: bg '#000000', card '#0F1116', cardAlt '#181B22', surface '#12141A' (opaque, for floating UI), border '#1F232B', highlight '#262A33', text '#FFFFFF', textDim '#9AA1AE', textFaint '#5F6675', accent '#5EEAD4', accentText '#04221D', danger '#FF3B5C', warn '#FFD23F', overlay 'rgba(0,0,0,0.7)'. Light: overlay 'rgba(0,0,0,0.4)', accent '#0D9488', danger '#E11D48'. Works anywhere, including the root layout.

**Side effects:** Follows useColorScheme() plus the manual appearance store.

**Undo:** none

### setAppearance / useAppearance (external store template) — src/lib/theme.ts:80

```ts
export function setAppearance(a: Appearance): void; export function useAppearance(): Appearance
```

**Purpose:** The codebase's only useSyncExternalStore store. Module state: let appearance; const listeners = new Set<() => void>() (:77-78). The setter assigns, then calls listeners.forEach((l) => l()). The hook (:85-94) is useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => appearance, () => appearance). Use this as the template for lib/voiceMode.ts.

**Side effects:** The snapshot here is a primitive. For an object state, replace the object on every change and never mutate it. Define subscribe at module level; the inline subscribe here re-subscribes on every render.

**Undo:** none

### Theme constants — src/lib/theme.ts:103

```ts
export const SPACE = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const; export const RADIUS = { sm: 10, md: 14, lg: 24, xl: 28, pill: 999 } as const; export const TAB_BAR_CLEARANCE = 110; export const GRADIENT = ['#5EEAD4', '#A78BFA'] as const; export const MACRO = { calories: '#5EEAD4', protein: '#FB7185', carbs: '#60A5FA', fat: '#FBBF24' } as const;
```

**Purpose:** Spacing, radius and colour tokens: GRADIENT at :26, MACRO at :11-16, TAB_BAR_CLEARANCE at :107. TAB_BAR_CLEARANCE is the bottom padding of every Screen ScrollView (kit.tsx:70).

**Side effects:** none

**Undo:** none

### Screen — src/components/kit.tsx:57

```ts
export function Screen({ children, scroll = true, edges = ['top'] }: { children: React.ReactNode; scroll?: boolean; edges?: ('top' | 'bottom')[] })
```

**Purpose:** SafeAreaView (bg t.bg) + Backdrop + ScrollView with padding SPACE.lg, paddingBottom TAB_BAR_CLEARANCE and keyboardShouldPersistTaps 'handled' (:67-72). Modal screens pass edges={[]}. Changing :70 adds clearance to every scroll screen at once (for example, plus the bar height while docked).

**Side effects:** none

**Undo:** none

### Card / Button / Chip — src/components/kit.tsx:101

```ts
export function Card({ children, style, onPress }: { children: React.ReactNode; style?: ViewStyle; onPress?: () => void }); export function Button({ title, onPress, variant = 'primary', loading = false, disabled = false, style }: { title: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'danger' | 'ghost'; loading?: boolean; disabled?: boolean; style?: ViewStyle }); export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void })
```

**Purpose:** Card (:101): RADIUS.lg (24), borderWidth 1, padding 18, bg t.card, border t.border, top border t.highlight, webBlur(); pressed opacity 0.75. Button (:124): height 52, RADIUS.lg, text 16/800; primary is accent on accentText; danger is t.danger with white text; secondary is cardAlt with a border; ghost is transparent; pressed scale 0.985; loading shows an ActivityIndicator. Chip (:180): pill, text 13/600, built-in marginRight/marginBottom SPACE.sm, no disabled prop.

**Side effects:** Cards are meant to sit on the backdrop. Inside a floating sheet, use t.cardAlt for inner tiles (AGENTS.md:129-131).

**Undo:** none

### Typography and layout helpers (H1, H2, Muted, Row, Banner, Field, Backdrop, webBlur) — src/components/kit.tsx:86

```ts
export function H1({ children }: { children: React.ReactNode }); export function H2({ children }: { children: React.ReactNode }); export function Muted({ children, style }: { children: React.ReactNode; style?: ViewStyle }); export function Row({ children, style }: { children: React.ReactNode; style?: ViewStyle }); export function Banner({ tone, children }: { tone: 'warn' | 'danger' | 'info'; children: React.ReactNode }); export function Field({ label, suffix, ...props }: TextInputProps & { label: string; suffix?: string }); export function Backdrop(); export const webBlur = (px = 24) => ViewStyle
```

**Purpose:** H1 34/900/-1.2 (:314). H2 18/800/-0.4 (:315). Muted 13/19 in textDim (:316). Row: flexDirection row, alignItems center (:293). Banner (:297): border `${color}66`, background `${color}1F`, RADIUS.lg, marginBottom SPACE.md; use tone 'danger' with describeApiError for AI errors. Field (:209): label 12/700, input height 48. Backdrop (:29): SVG with ids g1/g2/g3. webBlur (:22): backdropFilter on web only. glassShadow (:26) is an empty object. There is no Txt helper and no Sheet, Modal or Toast in kit.

**Side effects:** none

**Undo:** none

### useVoiceInput — src/components/mic-button.tsx:33

```ts
export function useVoiceInput(value: string, onChangeText: (text: string) => void, onDone?: (text: string) => void): VoiceInput
```

**Purpose:** Dictation into a text field. Speech is appended after the existing text (compose :11-15) with live partials. It runs continuously (no single option), so it re-listens after each phrase until the user goes quiet or taps stop. Status reads 'Listening… tap the mic when you’re done' or shows the error (:78). It suits typed fallbacks, not command turns.

**Side effects:** One startVoice session at a time; it cancels on unmount (:50). The level is an Animated.timing of 90 ms with useNativeDriver: true (:59). It is used by review fixVoice (review.tsx:75), coach ChatTab (coach.tsx:70), scan notes (scan.tsx:44) and DescribePanel (add-panels.tsx:31).

**Undo:** handle cancelled on unmount; none for text

### VoiceInput / MicButton / VoiceStatus — src/components/mic-button.tsx:90

```ts
export interface VoiceInput { supported: boolean; listening: boolean; status: string | null; error: string | null; level: Animated.Value; start(): void; stop(): void; toggle(): void; }  export function MicButton({ voice, size = 44, tone = 'auto', style }: { voice: VoiceInput; size?: number; tone?: 'auto' | 'dark'; style?: StyleProp<ViewStyle> })  export function VoiceStatus({ voice, tone = 'auto' }: { voice: VoiceInput; tone?: 'auto' | 'dark' })
```

**Purpose:** MicButton reads only voice.supported, listening, level and toggle. VoiceStatus reads only status and listening. A voice-mode controller can therefore implement VoiceInput (:17-27) and reuse both, for example <MicButton voice={ctrl} size={64} />. Idle state: cardAlt background, border, mic icon. Listening state: LISTENING '#FF3B5C' fill (:8, not exported), 'stop' icon, and a pulse ring (level interpolated 0..1 to scale 1..1.55, opacity 0.28). The icon is size*0.45. MicButton returns null when !supported (:103). VoiceStatus text is 12/600 with marginTop 6.

**Side effects:** none

**Undo:** none

### startVoice / voiceSupported — src/lib/voice.ts:82

```ts
export async function startVoice(cb: VoiceCallbacks, opts: VoiceOptions = {}): Promise<VoiceHandle | null>; export function voiceSupported(): boolean; interface VoiceCallbacks { onText(spoken: string): void; onLevel?(level: number): void; onError(message: string): void; onEnd(spoken: string): void; } interface VoiceOptions { single?: boolean; } interface VoiceHandle { stop(): void; cancel(): void; }
```

**Purpose:** Android: the MacroSnapNative SpeechRecognizer; asks for RECORD_AUDIO through micPermission (:69-79). With single: true the session ends after the first phrase (:127); use it for one utterance per turn, as SayYourSet does (log-exercise.tsx:722). Without it, the session restarts after each phrase (:129). MAX_SESSION_MS is 3 minutes (:56, :142). Web (voice.web.ts:50): Web Speech API with continuous = !single, interim results, lang = navigator.language. voiceSupported() is false without the native module or SpeechRecognition; some iOS home-screen apps lack it, so the sheet needs a typed fallback.

**Side effects:** On failure it calls onError and resolves null. stop() keeps the text so far (1.5 s fallback, :160-163); cancel() fires no further callbacks. Android events are module-wide with no session id (:100-140). Native startListening destroys the previous recogniser and emits nothing for it (MacroSnapNativeModule.kt:101, :147-148). A parallel JS session therefore never gets onEnd, receives the newer session's text, and in continuous mode restarts the recogniser on its onSpeechEnd (:121-129), which kills the other session again.

**Undo:** handle.cancel()

### CoachScreen / ChatTab — src/app/coach.tsx:66

```ts
export default function CoachScreen(); function ChatTab({ profile, targets, autoVoice = false }: Props & { autoVoice?: boolean })  // type Props = { profile: NonNullable<ReturnType<typeof useApp>['profile']>; targets: NonNullable<ReturnType<typeof useDayTargets>> } (:55)
```

**Purpose:** CoachScreen (:27) reads useLocalSearchParams<{ voice?: string }>() (:32) and shows a spinner until profile && targets are loaded (:34-40). Chips: Coach / Suggest meals / Menu scan. It passes autoVoice={voice === '1'} to ChatTab (:48). ChatTab: useVoiceInput(input, setInput) (:70); the autoVoice effect calls voice.start() once, if supported, guarded by the started ref (:72-77); getCoachHistory on mount (:82-84). send() (:86-102) stops the mic, appends the user message optimistically, then setMessages(await askCoach(profile, targets, text)); on error it shows <Banner tone='danger'>{describeApiError(e)}</Banner> and reloads the history. Message bubbles (:122-137): user is alignSelf flex-end, bg t.accent, text t.accentText; assistant is bg t.card with border 1 t.border; RADIUS.lg, padding SPACE.md, maxWidth '88%', text 14/20; while busy, ActivityIndicator in t.accent (:138).

**Side effects:** askCoach saves history to kv 'macrosnap.coachHistory' (max 40). The scroll ref (:80) is never attached to a ScrollView, so scrollToEnd (:100) does nothing; the voice sheet needs its own ScrollView ref. The autoVoice effect must be removed once voice mode handles voice=1.

**Undo:** clearCoachHistory() clears all of it; there is no per-message undo

### askCoach / getCoachHistory / clearCoachHistory — src/lib/coach.ts:203

```ts
export async function askCoach(profile: UserProfile, targets: DayTargets, question: string): Promise<CoachMessage[]>; export async function getCoachHistory(): Promise<CoachMessage[]>; export async function clearCoachHistory(): Promise<void>; export interface CoachMessage { role: 'user' | 'assistant'; text: string; at: number; }
```

**Purpose:** Free-text coach: chat() with COACH_PROMPT plus buildContext(profile, targets), the last 12 messages, and the new question. It returns the whole saved history. It is not structured: voice mode uses structured() for {say, actions[]} and should not route through askCoach.

**Side effects:** Writes kv 'macrosnap.coachHistory' (keeps the last 40; :35-43, :213).

**Undo:** clearCoachHistory() (all messages)

### confirmDestructive — src/lib/confirm.ts:11

```ts
export function confirmDestructive(title: string, message: string, actionLabel: string, onConfirm: () => void | Promise<void>): void
```

**Purpose:** Native: Alert with Cancel plus a destructive button. Web: a blocking window.confirm. Today uses it for meal deletes (index.tsx:156-161). Spoken delete confirms should be a 'confirm' phase inside the sheet; use this only as a tap fallback.

**Side effects:** The Alert or confirm dialog renders above the root overlay. window.confirm blocks JS, which also stalls speech and TTS callbacks.

**Undo:** none

### restDoneBuzz (only haptic/sound helper) — src/lib/buzz.ts:4

```ts
export function restDoneBuzz(): void
```

**Purpose:** Native: Vibration.vibrate([0, 400, 200, 400, 200, 400]). Web (buzz.web.ts:41): navigator.vibrate plus a 3-note WebAudio chime. buzz.web.ts unlocks its AudioContext on the first pointerdown/touchend (:31-39); copy that pattern to prime speechSynthesis on iOS. There is no short tick helper; add a buzz.ts/buzz.web.ts pair (a .web.ts file cannot import './buzz').

**Side effects:** none

**Undo:** none

### useKeyboardHeight — src/hooks/use-keyboard-height.ts:15

```ts
export function useKeyboardHeight(): number
```

**Purpose:** Returns the keyboard height, or 0. KeyboardAvoidingView does nothing on Android here because edge-to-edge is on (:7-10). Pattern: the scan notes sheet uses paddingBottom: keyboardHeight + SPACE.lg (scan.tsx:248). Hide the docked bar while this is > 0, the same way the tab bar uses tabBarHideOnKeyboard.

**Side effects:** none

**Undo:** none

### TabsLayout (floating tab bar geometry) — src/app/(tabs)/_layout.tsx:7

```ts
export default function TabsLayout()
```

**Purpose:** Floating tab bar: position absolute, marginHorizontal 16, bottom Math.max(insets.bottom, 12) (:27), height 66 (:28), radius 33, safeAreaInsets { bottom: 0 } (:14), tabBarHideOnKeyboard true (:23), bg '#0B0D11' in dark. Tab pathnames: '/' (Today), '/scan', '/search' (Add), '/workouts' (Gym), '/trends'. The top of the bar is Math.max(insets.bottom, 12) + 66 from the bottom edge.

**Side effects:** none

**Undo:** none

### useNotificationLinks (navigate from a root hook) — src/lib/notificationLinks.ts:10

```ts
export function useNotificationLinks(): void
```

**Purpose:** Pattern for imperative navigation outside a screen: import { router, useRootNavigationState } from 'expo-router'; const ready = !!useRootNavigationState()?.key; then router.push(url as never) once ready. Use the same readiness check before a module-level voice controller navigates on a cold start. The web stub is notificationLinks.web.ts:2.

**Side effects:** Clears the last notification response after navigating.

**Undo:** none

### onRestChange / setRestTimerOnScreen (listener-set and screen-flag pattern) — src/lib/restAlert.ts:26

```ts
export function onRestChange(fn: () => void): () => void; export function setRestTimerOnScreen(onScreen: boolean): void; export function inAppTimerHandlesAlert(): boolean
```

**Purpose:** A non-hook subscription with a Set of listeners and try/catch per listener (:23, :33-43). A screen tells the module it is in front (:50-57, which also reads AppState.currentState, the only AppState use in src). Templates: (a) review.tsx can register a 'spoken yes' handle with the voice store; (b) a data-changed signal for the overlay.

**Side effects:** none

**Undo:** none

### setPendingScan / getPendingScan / clearPendingScan — src/lib/pending.ts:42

```ts
export function setPendingScan(scan: PendingScan): void; export function getPendingScan(): PendingScan | null; export function clearPendingScan(): void; export function getLogDay(): string
```

**Purpose:** Module-level slot that hands a result to review.tsx, which reads it on mount (review.tsx:56). The PendingScan fields are listed at :12-23.

**Side effects:** setPendingScan stores { ...scan, day: scan.day ?? getLogDay() } (:43). Without an explicit day, a voice estimate inherits the Add screen's last day, which may be past or future, so pass day: dayKey(). Review's save (review.tsx:228-253) runs addMeal and refresh(), then router.dismissAll() and router.replace('/(tabs)').

**Undo:** clearPendingScan()

### Inline Undo patterns (water card, AutologBanner, SayYourSet) — src/app/(tabs)/index.tsx:243

```ts
export function AutologBanner({ onChanged }: { onChanged: () => Promise<void> }) (today-cards.tsx:172); function SayYourSet({ example, spoken, onStart, onHeard, onError, onUndo }: { example: string; spoken: { heard: string; loggedId?: number; label?: string; error?: string } | null; onStart: () => void; onHeard: (text: string) => void; onError: (message: string) => void; onUndo: () => void; }) (log-exercise.tsx:678)
```

**Purpose:** The app has no toast. Undo is an inline row that stays until it is used or dismissed. Water card (index.tsx:243-261): <Card style={{ marginBottom: SPACE.md, padding: SPACE.md }}>, a Row with justifyContent 'space-between', Ionicons 16 (MACRO.carbs), Text 13 in t.text, and Pressable hitSlop 8 with 'Undo' in t.accent 700/13. AutologBanner adds a close Ionicons 'close' 16 in textFaint (today-cards.tsx:204-206). SayYourSet result row (log-exercise.tsx:754-773): checkmark-circle 18 '#3DDC97', 'Logged {label}' 14/700, Undo 14/800 in accent; error row alert-circle in t.warn; 'Heard “…”' 12 in textFaint.

**Side effects:** Water: addWater(dayKey(), cup) then refresh() (index.tsx:94-99). Autolog: runAutolog then onChanged=refresh. Voice set: logSet, then updateGymWidget on undo.

**Undo:** Water: await addWater(dayKey(), -waterAdded); setWaterAdded(null); await refresh() (index.tsx:251-254). addWater clamps at 0 (db.ts:644-653), so store the applied delta (returned next minus the previous total). Autolog: for each id, await deleteMeal(id), then onChanged() (today-cards.tsx:190-194). Set: await deleteWorkoutSet(id); await load(); void updateGymWidget() (log-exercise.tsx:284-290).

### aiKeyReady / describeApiError — src/lib/aiReady.ts:5

```ts
export async function aiKeyReady(): Promise<boolean>; export function describeApiError(error: unknown): string (vision.ts:81)
```

**Purpose:** Check aiKeyReady() before the first structured() call. If it is false, close the sheet and router.push('/keys'), the same entry as Today's 'Turn on the AI' card (index.tsx:229-242); keys are never set by voice. describeApiError turns any AI error into text for <Banner tone='danger'> or for speaking.

**Side effects:** none

**Undo:** none

### expo-keep-awake (keep the screen on) — node_modules/expo-keep-awake/build/index.d.ts

```ts
export declare function activateKeepAwakeAsync(tag?: string): Promise<void>; export declare function deactivateKeepAwake(tag?: string): Promise<void>; export declare function useKeepAwake(tag?: string, options?: KeepAwakeOptions): void; export declare function isAvailableAsync(): Promise<boolean>; type KeepAwakeOptions = { suppressDeactivateWarnings?: boolean; listener?: KeepAwakeListener }
```

**Purpose:** Version 57.0.1, a dependency of expo@57.0.14 hoisted into node_modules. It is NOT in package.json and nothing in src uses it. Its native module, expo.modules.keepawake.KeepAwakeModule, is already compiled into android/app/build/outputs/apk/release/app-release.apk (classes5.dex), so no prebuild is needed. There is no other keep-screen-on mechanism (no FLAG_KEEP_SCREEN_ON in modules/macrosnap-native). Use the tag 'macrosnap-voice' while hands-free is on.

**Side effects:** Web uses navigator.wakeLock, which is released when the page is hidden; re-activate on AppState 'active'. On web, deactivate throws ERR_KEEP_AWAKE_TAG_INVALID if the tag never activated, so use .catch(() => {}) or { suppressDeactivateWarnings: true }. Permissions-Policy in public/_headers:15 does not restrict screen-wake-lock.

**Undo:** deactivateKeepAwake('macrosnap-voice').catch(() => {})

### WorkoutCalendar (visual recipe for a floating sheet) — src/components/workout-calendar.tsx:15

```ts
export function WorkoutCalendar({ visible, selected, onPick, onClose }: { visible: boolean; selected: string; onPick: (day: string) => void; onClose: () => void; })
```

**Purpose:** Container: RN <Modal transparent animationType='fade' onRequestClose={onClose}> (:65). Scrim: <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: t.overlay }]} onPress={onClose} /> (:66). Sheet: { borderRadius: RADIUS.xl, borderWidth: 1, padding: SPACE.lg } with backgroundColor t.surface, borderColor t.border, borderTopColor t.highlight (:68, :170). Copy the visuals, not the Modal container.

**Side effects:** onRequestClose is how in-screen RN modals handle the Android back button.

**Undo:** none

### kv — src/lib/kv.ts:9

```ts
export const kv = { get: (key: string): Promise<string | null> => SecureStore.getItemAsync(key), set: (key: string, value: string): Promise<void> => SecureStore.setItemAsync(key, value), remove: (key: string): Promise<void> => SecureStore.deleteItemAsync(key) }
```

**Purpose:** Use it to persist voice preferences under a 'macrosnap.*' key, for example 'macrosnap.voiceHandsFree'. Add such a key to BACKED_UP_PREFS (settings.ts:159-167) only if it should travel with backups; never add API keys there. The web build uses localStorage (kv.web.ts).

**Side effects:** none

**Undo:** kv.remove(key)

## Sequences

### Open voice mode from the bubble tap

1. In ai-bubble.tsx:66-74 onPanResponderRelease, the tap branch (|dx|+|dy| < 6) keeps Animated.spring(pos, { toValue: sp[c], useNativeDriver: false }).start(). Replace router.push('/coach') at :72 with openVoice() from the new src/lib/voiceMode.ts. It is a module function, so the useMemo deps [pos, router] stay valid.
2. Still inside that synchronous release handler (web gesture rule, as for pickPhotoUri in AGENTS.md:103-104): if voiceSupported(), call startVoice({ onText, onLevel, onError, onEnd }, { single: true }) before any await. Prime web speechSynthesis here as well. If voice is unsupported, open the sheet in typed mode.
3. openVoice() runs patch({ open: true, phase: 'listening' }), which replaces the state object and notifies listeners. <VoiceLayer /> (mounted after <AiBubble /> at _layout.tsx:152) re-renders via useSyncExternalStore. AiBubble's guard at :86 also returns null while open || handsFree.
4. VoiceLayer reads useApp() and returns null if !profile || dbError. In an effect it registers the app bridge: registerVoiceApp({ profile, unit, day, refresh, refreshAll }).
5. Animate in with RN Animated: scrim Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }); sheet Animated.spring(translateY, { toValue: 0, friction: 7, useNativeDriver: true }). friction 7 matches ai-bubble.tsx:52.
6. While open, register the back handler: const sub = BackHandler.addEventListener('hardwareBackPress', () => { closeVoice(); return true; }); return () => sub.remove(). The handler registered last runs first, so it wins over the navigator's pop.
7. Before the first structured() call, check await aiKeyReady(). If it is false, show a Banner and button; the button runs closeVoice() then router.push('/keys').
8. While listening, show the heard text as “…” (the SayYourSet pattern) and an orb: <MicButton voice={ctrl} size={64} />, where ctrl implements VoiceInput, plus <VoiceStatus voice={ctrl} />.
9. onEnd(text) sets phase 'thinking' (ActivityIndicator in t.accent), calls structured(), and runs the actions. Then await bridge.refresh() and bumpDataVersion(). Then phase 'speaking' and TTS. Afterwards, if handsFree, call startVoice({ single: true }) again; otherwise go to 'idle', where tapping the orb talks again.
10. Close (X, scrim tap or back): handle.cancel(), stop TTS, deactivateKeepAwake('macrosnap-voice').catch(() => {}), patch({ open: false }). The bubble reappears unless handsFree is on, in which case the bar shows instead.

### Open voice mode from deep link coach?voice=1 / macrosnap://...

1. Entry: the Android static shortcut 'Ask AI' opens macrosnap://coach?voice=1 (plugins/withAndroidShortcuts.js:19; app.json scheme 'macrosnap', :8). Keep this URI. The shortcut XML is written at prebuild, and CI=1 npx expo prebuild wipes android/, including the 2026-11-13 APK that has not been installed yet. On web the same entry is /coach?voice=1.
2. expo-router opens /coach, a modal with the header 'Coach' (_layout.tsx:72-75). On a cold start there is no unstable_settings, so the stack may hold only /coach.
3. Remove ChatTab's autoVoice prop and effect (coach.tsx:48, :72-77). Otherwise two startVoice sessions fight over the single native recogniser.
4. In CoachScreen, before the early return at :34, mirror index.tsx:89-101 (addWater) and session.tsx:53/:78 (start): useEffect(() => { if (voice !== '1' || !profile) return; router.setParams({ voice: undefined }); openVoice({ autoListen: true }); if (router.canGoBack()) router.back(); else router.replace('/(tabs)'); }, [voice, profile]). The canGoBack check is the keys.tsx:116-117 pattern. Staying on /coach underneath also works.
5. VoiceLayer starts listening only once profile && !loading && !dbError (store.tsx:113-136). With no profile (onboarding), do nothing.
6. Android: call startVoice(cb, { single: true }) right away; no gesture is needed. On first use, micPermission (voice.ts:69-79) shows the RECORD_AUDIO prompt.
7. Web: a URL load is not a user gesture, so do not auto-start recognition or TTS. End in phase 'idle' with a large 'Tap to talk' orb whose onPress calls startVoice synchronously.
8. Optional generic link macrosnap://?voice=1, which lands on '/': handle it in index.tsx next to addWater (:89-101) with the same setParams-then-openVoice steps. It becomes a home-screen shortcut only after a prebuild.

### Show a docked hands-free bar while navigating between screens

1. Keep all session state (phase, VoiceHandle, receipts, pending confirm, the in-flight AI promise) in lib/voiceMode.ts, not in component state. VoiceLayer sits outside the Stack, so push, replace and dismissAll never reset it.
2. Turning hands-free on, setHandsFree(true): await activateKeepAwakeAsync('macrosnap-voice'). Add an AppState.addEventListener('change', (s) => (s === 'active' ? resumeListening() : pauseListening())) listener; nothing in src listens to AppState yet, and Android blocks the microphone for background apps. Turning it off: sub.remove() and deactivateKeepAwake('macrosnap-voice').catch(() => {}).
3. Collapse with patch({ open: false }) while handsFree stays true. VoiceLayer then renders the bar instead of the sheet, and AiBubble returns null, so the bar replaces the bubble.
4. Route rules come from usePathname() and are a separate list from the bubble's HIDDEN (ai-bubble.tsx:18). Hide the bar and stop listening on '/onboarding', '/keys' (keys are never set by voice), '/capture' (full-screen camera) and '/scan' (shutter row paddingBottom 84 at scan.tsx:315-321, plus its own notes mic). Keep it on '/review' (for the spoken 'yes' on the visible card), '/coach', '/session', '/log-exercise', the tabs and the other modals.
5. Geometry from useSafeAreaInsets() and useWindowDimensions(): position 'absolute', left SPACE.lg, right SPACE.lg, bottom Math.max(insets.bottom, 12) + 92, height about 52, borderRadius RADIUS.pill, bg t.surface, borderWidth 1, borderColor t.border, borderTopColor t.highlight, zIndex 50. That is the bubble's bottom-corner line (ai-bubble.tsx:37), 26 px above the tab bar's top (Math.max(insets.bottom, 12) + 66). Android elevation is fine on an opaque surface. No full-screen wrapper; if one is needed, give it pointerEvents='box-none'.
6. Return null for the bar while useKeyboardHeight() > 0.
7. Bar content: tapping the body calls openVoice() to expand. A left orb shows the phase (red '#FF3B5C' pulse while listening, ActivityIndicator in t.accent while thinking, speaking state). One line of text 13 (numberOfLines={1}) shows the heard or spoken text. The last receipt shows with its Undo. A stop icon calls setHandsFree(false).
8. Single mic owner: when a screen mic starts (review.tsx:75 fixVoice, coach.tsx:70, scan.tsx:44, add-panels.tsx:31, log-exercise.tsx:710 SayYourSet), hands-free goes to phase 'paused' and resumes after that session's onEnd. Enforce this in voice.ts so a new startVoice cancels the previous JS session and notifies voiceMode.
9. After each executed action: await bridge.refresh(), then bumpDataVersion(). Screens add the version to their useFocusEffect(useCallback(..., [version])) deps (today-cards.tsx:65/:280/:314/:354, use-day-targets.ts:20, index.tsx:66/:79, plateau-cards.tsx:71/:113, weekly-review-card.tsx:16, protein-spread.tsx:19). expo-router's useFocusEffect re-runs when its callback changes and the screen is focused.
10. Food on the review card: dock first, then setPendingScan({ ...estimate, day: dayKey(), source: 'ai' }), then router.push('/review'). review.tsx registers a voice handle on mount and clears it on unmount (the setRestTimerOnScreen pattern), so a spoken 'yes' calls its own save(false) (review.tsx:228-253, which ends with dismissAll and replace('/(tabs)')).
11. Optional: Screen (kit.tsx:70) adds the bar height to paddingBottom while docked, so the last content scrolls clear of the bar (it covers 92 to 144 px plus the inset from the bottom).

### Show an executed exact-number action with Undo (receipt) in the sheet or bar

1. Execute the action and record exactly what was applied. Example: const before = log?.waterMl; const next = await addWater(dayKey(), ml); applied = next - before. addWater clamps at 0 (db.ts:644-653).
2. Run await bridge.refresh(), which re-reads the store day's log and the streak and updates both widgets (store.tsx:99-105). For gym writes, also run void updateGymWidget(). Then bumpDataVersion().
3. Push a receipt into the store, for example { id, label: 'Added 250 ml of water', undo: () => addWater(day, -applied) }.
4. Render it like index.tsx:243-261: Card with padding SPACE.md; Row with justifyContent 'space-between'; icon 16; Text 13 in t.text; Pressable hitSlop 8 with 'Undo' in t.accent 700/13; optional close Ionicons 'close' 16 in textFaint (today-cards.tsx:204-206). Inside the sheet, use bg t.cardAlt.
5. On an Undo tap or a spoken 'undo': await receipt.undo(); await bridge.refresh(); bumpDataVersion(); then remove the receipt.

## Gotchas

- Never unmount, replace, wrap conditionally or key the root <Stack>; expo-router falls back to the first route alphabetically and rewrites the URL (AGENTS.md:285-286). The voice UI must be a sibling overlay like DbErrorGate and AiBubble.
- RN <Modal> (workouts.tsx:436 exercise picker; workout-calendar.tsx:65), Alert.alert and web window.confirm render in their own windows ABOVE the root overlay. Native-stack 'modal' and 'fullScreenModal' on Android are same-window fragments (react-native-screens ScreenStack.kt:60-64), so the overlay covers /review and /coach. Dock or close the sheet before router.push('/review'). iOS native would differ, but iOS is PWA-only.
- On Android, elevation beats zIndex. The bubble has elevation 8 (ai-bubble.tsx:122). The DB error overlay has zIndex 100 and no elevation (db-error-gate.tsx:45). So either hide the bubble while the sheet is open or give the sheet elevation above 8, and render nothing while dbError is set.
- Single SpeechRecognizer with module-wide events. Native startListening destroys the previous recogniser and emits no end event for it (MacroSnapNativeModule.kt:101, :120-129, :147-148). JS sessions filter events only by their own active flag (voice.ts:100-140). Running hands-free alongside any screen mic crosses the transcripts, and continuous sessions keep restarting each other (voice.ts:121-129). Keep one owner: add a module-level current session in voice.ts that cancels the previous one, and pause hands-free.
- No AppState listener exists (the only use is restAlert.ts:56, reading AppState.currentState). Android blocks microphone capture in the background, and no foreground service exists, so hands-free must stop on 'background'/'inactive' and resume on 'active'.
- There is no BackHandler anywhere in src, and predictiveBackGestureEnabled is false (app.json:21). Without a hardwareBackPress handler, Android back pops the screen under the open sheet, or backgrounds the app from Today.
- An overlay never fires focus or blur. Most screen data reloads only in useFocusEffect: the GLP-1, glucose, fasting and plan cards, plateau and weekly-review cards, protein spread, useDayTargets, and index.tsx :66/:79. refresh() updates only log, streak and widgets, so voice-logged doses, fasts, trackers and sets will not appear underneath without a data-version signal.
- useApp() has no targets field. useDayTargets is in src/hooks and depends on screen focus, so compute targets per utterance with the recipe from use-day-targets.ts:30-40.
- refresh() loads the store's `day`, which is the day Today is browsing and may not be today. A voice action logged to dayKey() will not show while the user is viewing another day; say 'today' in replies, or log to `day` deliberately.
- setPendingScan defaults day to getLogDay(), the Add screen's last day (pending.ts:43). Pass day: dayKey(), or the day the user said.
- Web gesture rule: start speech and the first TTS synchronously inside the tap or release handler, never in an effect. A deep link has no gesture, so on web it must end in 'Tap to talk'. iOS Safari may also refuse to restart recognition without a gesture, which limits hands-free on the PWA.
- Changing the bubble tap breaks e2e/assistant.js:58-68, which clicks the bubble and expects 'Coach'. AGENTS.md:259-264 ('opens /coach') also needs updating. e2e already fakes SpeechRecognition (round4.js:48-50) and fetch for new tests.
- React Compiler is on (app.json:115, babel-plugin-react-compiler installed). Keep render pure, with no ref writes during render (ai-bubble.tsx:42-43 does write one, so the compiler skips that component). Return a stable snapshot from useSyncExternalStore: replace the object, never mutate it.
- react-native-reanimated 4.5.1 and react-native-worklets 0.10.1 are installed but unused in src. The convention is RN Animated: spring friction 7 with useNativeDriver false for PanResponder position, and timing 90 ms with useNativeDriver true for the level pulse.
- No text-to-speech exists anywhere: no expo-speech in node_modules, no TextToSpeech in modules/macrosnap-native, nothing in the APK dex. Adding it is new native work, and CLAUDE.md:47 says to ask first. If it goes into the Kotlin module, its manifest needs <queries><intent><action android:name='android.intent.action.TTS_SERVICE'/></intent></queries>, like the existing RecognitionService query (AndroidManifest.xml:8-13). Web can use window.speechSynthesis. Stop listening while speaking, or the recogniser hears the reply.
- expo-keep-awake is only reachable as a hoisted transitive dependency; add it with npx expo install expo-keep-awake. That needs no prebuild, since it is already linked, but it is a native package, so ask the user first (CLAUDE.md:47).
- The bubble's HIDDEN check uses pathname.startsWith (ai-bubble.tsx:86) and covers /keys, which AGENTS.md omits. Being hidden for the bubble is not the same as hidden for the bar: the bar must stay on /review for the spoken 'yes'.
- The LISTENING colour '#FF3B5C' is duplicated (mic-button.tsx:8, log-exercise.tsx:671) and not exported. It equals the dark t.danger but not the light one (#E11D48).
- SVG gradient ids are global on web: the bubble uses 'aiGrad' and every Screen's Backdrop uses 'g1' to 'g3'. Give any new gradient in the sheet a unique id.
- kit.tsx has no Sheet, Modal, Toast or Txt component; build the sheet by hand. Floating UI must use t.surface, not t.card (AGENTS.md:129-131). Inside the sheet, use t.cardAlt for inner tiles and chat bubbles; coach bubbles use t.card, which sits close to surface.
- In ChatTab the scroll ref is never attached (coach.tsx:80, :100), so it does not auto-scroll. The sheet's message list needs its own ScrollView ref.

## Recommendations

- Create src/lib/voiceMode.ts on the theme.ts:75-94 pattern. Module state: let state: VoiceModeState = { open: false, handsFree: false, phase: 'idle', heard: '', say: null, receipts: [], confirm: null, error: null }. Define const listeners = new Set<() => void>() and a module-level subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); }. patch(p) does state = { ...state, ...p } and then notifies each listener inside try/catch (restAlert.ts:36-42). Export useVoiceMode() = useSyncExternalStore(subscribe, () => state, () => state), plus getVoiceMode, openVoice, closeVoice, setHandsFree, pauseListening, resumeListening, registerVoiceApp(bridge) and bumpDataVersion/useDataVersion.
- Create src/components/voice-layer.tsx exporting VoiceLayer(), and mount it after <AiBubble /> at _layout.tsx:152. It uses useVoiceMode, useApp, useTheme, useSafeAreaInsets, useWindowDimensions, usePathname and useKeyboardHeight. It returns null when !profile || dbError, renders the sheet when open, and renders the bar when handsFree && !open && the route is allowed. Its effect registers { profile, unit, heightUnit, day, refresh, refreshAll } as the app bridge, because module code cannot call useApp.
- Sheet: absolute scrim Pressable (t.overlay; tap docks when hands-free, otherwise closes). Below it, an absolute sheet with left 0, right 0, bottom 0, bg t.surface, borderWidth 1, borderColor t.border, borderTopColor t.highlight, borderTopLeftRadius and borderTopRightRadius RADIUS.xl, padding SPACE.lg, paddingBottom Math.max(keyboardHeight, Math.max(insets.bottom, 12)) + SPACE.lg, maxHeight height - insets.top - SPACE.xxl, zIndex 60, Android elevation 12. Header row: H2 title plus Ionicons 'close' 22 in textDim, hitSlop 12. Then a ScrollView of turns (coach bubble style, inner fill cardAlt), the receipts, the orb, VoiceStatus, and a typed fallback input with MicButton hidden.
- AiBubble: tap calls openVoice() at :72, and the :86 guard adds || open || handsFree. If the chat screen should stay one tap away, add a 'Chat' button inside the sheet that runs router.push('/coach'). Update e2e/assistant.js:58-68 and AGENTS.md:259-264.
- Deep link: keep macrosnap://coach?voice=1. Handle it in CoachScreen with router.setParams({ voice: undefined }), then openVoice(), then back or replace('/(tabs)'), and delete ChatTab's autoVoice. Do not change the shortcut URI; that requires a prebuild that wipes the uninstalled APK.
- Mic ownership in voice.ts: keep let current: VoiceHandle | null. A new startVoice() cancels current (which removes its subscriptions) and calls voiceMode.onForeignMic(owner). Hands-free resumes only after the foreign session's onEnd. Use { single: true } for each command turn.
- Lifecycle: hands-free on activates keep-awake and adds the AppState listener; off, closeVoice, a hidden route or background deactivates keep-awake (with .catch), runs handle.cancel(), stops TTS and removes the listener. Pause listening while TTS speaks and while the 'confirm' phase waits for a spoken yes or no.
- Data refresh: after every executed action, call bridge.refresh() (the widgets come with it), plus updateGymWidget() for gym writes, then bumpDataVersion(). Add useDataVersion() to the useCallback deps of the focus effects on the Today cards and in useDayTargets, so the screen under the overlay reloads.
- Review flow coexistence: dock, setPendingScan({ ..., day: dayKey() }), router.push('/review'). Add a registerReviewVoice({ save, fix }) handle that review.tsx sets on mount and clears on unmount (restAlert's setRestTimerOnScreen pattern). Spoken 'yes' then calls the review's own save(false), so the review card remains the only path into the database.
- Undo UI: copy the inline row from index.tsx:243-261 and SayYourSet (log-exercise.tsx:754-773), with green '#3DDC97' for the logged checkmark. Keep the last receipt visible in the bar and all of this session's receipts in the sheet. Every undo calls refresh() and bumpDataVersion().
- Ask the user before adding expo-keep-awake to package.json (no prebuild needed) and before choosing a TTS route (expo-speech, or TextToSpeech in the local Kotlin module). Both are native additions under CLAUDE.md:47.
