# NAVIGATION, PLANNER, REMINDERS, SETTINGS (map key: nav)

_Written 2026-11-25 by a read-only reader of the code, for the Talk to MacroSnap build. Verify details against the source before relying on them._

## Summary

This is a read-only map. Paths are relative to macrosnap/ and line numbers are as read on 2026-11-25.

**Navigation**
- The root `<Stack>` (src/app/_layout.tsx:37-150) holds `(tabs)`: `/` Today, `/scan`, `/(tabs)/search` (titled 'Add'), `/workouts` (titled 'Gym') and `/trends`.
- Every other route is a modal. `/capture` and `/keys` are fullScreenModals without a header, and `/onboarding` has gestures turned off.
- Typed routes are switched on (app.json:114), but `.expo/types` has not been generated in this checkout. The app casts dynamic hrefs `as never` (today-cards.tsx:45).
- Three deep links already exist, all shortcut targets (plugins/withAndroidShortcuts.js:15-20):
  - `/?addWater=1` adds one cup to today, with an on-screen Undo (index.tsx:87-101).
  - `/session?start=1` starts a live session if none is running (session.tsx:77-81). This writes data.
  - `/coach?voice=1` starts dictation into the chat box (coach.tsx:72-77).
- Notification taps open `data.url` (notificationLinks.ts:10-21). Only `weekly-review` sets one (`/week`).
- The AI bubble is hidden on `/coach`, `/onboarding`, `/capture`, `/scan`, `/session`, `/review` and `/keys` (ai-bubble.tsx:18). AGENTS.md leaves out `/keys`. A tap on the bubble currently does `router.push('/coach')` (ai-bubble.tsx:72).

**Planner** (src/lib/planner.ts)
- These functions are plain SQLite calls with no store involvement. `addPlanEntry` and `addShoppingItem` return void, and `shoppingFromPlan` returns only a count.
- `logPlanEntry` calls `addMeal` directly, with no guard and no review card. That is safe only because plan items come from `suggestionOptions()`: saved meals, recipes and the menu library.
- Nothing exported resets `logged_id`, so undoing a logged plan entry takes a new helper.

**Reminders**
- Settings are one JSON object: `ReminderPrefs {list: Reminder[]; fastEnd; glp1Dose}` (remindersCore.ts:8-42).
- There are 7 built-ins: breakfast, lunch, dinner, evening, water, weigh and weekly-review. Only weekly-review is on by default (Sun 18:00, `url '/week'`).
- Days run 1 = Mon … 7 = Sun, and `[]` means every day. Times are minutes after midnight.
- The write path is: read fresh → `ensurePermission()` if enabling (on refusal, don't save) → `saveReminderPrefs` → `rescheduleAll()`.
- `rescheduleAll()` cancels everything except `macrosnap-rest`. It returns 0 without permission and always returns 0 on web.

**Settings**
- Change units through `useApp().setUnit`, never `setWeightUnitPref`.
- Appearance needs both `setAppearance(a)` and `kv.set(APPEARANCE_KEY, a)`.
- `setRestSeconds` saves any value unclamped, but every read clamps to 90–300 s and the ruler's step is 15.
- Voice must never touch:
  - API keys.
  - The vision model: `structured()` itself runs on the selected model and its key (ai.ts:16-26).
  - Backup export or restore, `resetAll`, Health Connect permissions, export sharing.
  - Anything that saves targets: `/targets`, `/goal`, `/onboarding`, the check-in Apply.

**Native rebuild**
- Nothing in this area needs a prebuild. A JS change still needs a new release APK on Android, and `build:web` plus a deploy on web.
- There is no TTS anywhere: no expo-speech, and the Kotlin module only does speech recognition and the rest countdown.
- Adding TTS, or a new launcher shortcut, means prebuild + Gradle. Prebuild wipes `android/`, including the 2026-11-13 APK that is built but not yet installed.

## Functions

### addPlanEntry — src/lib/planner.ts:40

```ts
export async function addPlanEntry(day: string, category: MealCategory, title: string, items: FoodItem[]): Promise<void>
```

**Purpose:** Inserts one planned meal: a plan_entries row with day, category, title, items as JSON, logged_id NULL and created_at = Date.now(). Items must be ONE OptionSource's items, scaled with scaleItem.

**Side effects:** Only the INSERT. No ensureMicros: micros are resolved later, when logPlanEntry → addMeal runs. No useApp refresh is needed (the plan is not part of DayLog) and there is no widget. Visible screens do NOT update: Planner PlanTab reloads only on focus or mount (src/app/planner.tsx:57-67), and the Today PlanCard likewise (src/components/today-cards.tsx:351-355). Returns no id.

**Undo:** Snapshot `before = new Set((await getPlan(day, day)).map(e => e.id))`. After the insert, find the entry whose id is not in `before`, then call `deletePlanEntry(id)`. A JS-only change could instead return `lastInsertRowId`.

### getPlan — src/lib/planner.ts:51

```ts
export async function getPlan(fromDay: string, toDay: string): Promise<PlanEntry[]>
```

**Purpose:** Returns entries with fromDay <= day <= toDay, ordered by day then created_at. `PlanEntry {id, day, category, title, items, totals (sumItems), loggedId}` (planner.ts:11-19).

**Side effects:** Read-only.

**Undo:** none

### deletePlanEntry — src/lib/planner.ts:57

```ts
export async function deletePlanEntry(id: number): Promise<void>
```

**Purpose:** Hard DELETE of one plan row. The UI does this without a confirm (planner.tsx:167-174). By voice, any user-requested delete needs a spoken confirm; undoing the assistant's own add does not.

**Side effects:** Does not touch a meal already logged from this entry. Reload Planner and PlanCard afterwards.

**Undo:** Re-add from a snapshot: `addPlanEntry(e.day, e.category, e.title, e.items)`. This gets a new id, and any loggedId is lost.

### logPlanEntry — src/lib/planner.ts:63

```ts
export async function logPlanEntry(entry: PlanEntry): Promise<number>
```

**Purpose:** Calls `addMeal({category, title, items, source: 'manual', photoUri: null, confidence: null, timestamp: timestampForDay(entry.day)})`, then `UPDATE plan_entries SET logged_id`. Returns the meal id. The UI offers it only when `!e.loggedId && e.day <= dayKey()` (planner.tsx:156).

**Side effects:** addMeal runs ensureMicros (src/lib/db.ts:477-478). The caller must `await useApp().refresh()` (src/lib/store.tsx:99-105), which also calls updateWidget(). Reload Planner and PlanCard. There is NO guardAnalysis and NO review card, which is acceptable only because plan items are real saved-meal, recipe or library numbers.

**Undo:** `deleteMeal(mealId)` (src/lib/db.ts:587), plus clearing logged_id. No helper exists: use `(await appDb()).runAsync('UPDATE plan_entries SET logged_id = NULL WHERE id = ?', [entry.id])` or add `unlogPlanEntry`, then `refresh()`. deleteMeal on its own leaves the entry struck through as 'logged' and hidden from PlanCard, whose filter is loggedId === null (today-cards.tsx:352).

### getShoppingList — src/lib/planner.ts:87

```ts
export async function getShoppingList(): Promise<ShoppingItem[]>
```

**Purpose:** All items, ordered by checked then created_at. `ShoppingItem {id, name, amount, checked}` (planner.ts:80-85).

**Side effects:** Read-only.

**Undo:** none

### addShoppingItem — src/lib/planner.ts:95

```ts
export async function addShoppingItem(name: string, amount = ''): Promise<void>
```

**Purpose:** Inserts one line with name and amount trimmed and checked = 0. No dedupe. Amount is free text, e.g. '2 kg'.

**Side effects:** Nothing else. The Planner Shopping tab loads ONLY on mount (planner.tsx:262-267), so an open list goes stale. Returns no id.

**Undo:** Diff the `getShoppingList()` ids before and after, then call `deleteShoppingItem(id)` for each new id.

### toggleShoppingItem — src/lib/planner.ts:100

```ts
export async function toggleShoppingItem(id: number, checked: boolean): Promise<void>
```

**Purpose:** Ticks or unticks an item.

**Side effects:** none

**Undo:** `toggleShoppingItem(id, !checked)`

### deleteShoppingItem — src/lib/planner.ts:105

```ts
export async function deleteShoppingItem(id: number): Promise<void>
```

**Purpose:** Hard delete of one item. The UI has no confirm (planner.tsx:320-325); voice needs a spoken confirm when the user asks for the delete.

**Side effects:** none

**Undo:** `addShoppingItem(name, amount)` from a snapshot, then `toggleShoppingItem(newId, true)` if it was checked. The item gets a new id and sorts last.

### clearCheckedShopping — src/lib/planner.ts:110

```ts
export async function clearCheckedShopping(): Promise<void>
```

**Purpose:** Deletes every checked item. This is a delete, so it needs a spoken confirm.

**Side effects:** none

**Undo:** Before clearing, snapshot `(await getShoppingList()).filter(i => i.checked)`. To undo, re-add each item and toggle it checked.

### shoppingFromPlan — src/lib/planner.ts:119

```ts
export async function shoppingFromPlan(fromDay: string, toDay: string): Promise<number>
```

**Purpose:** For UNLOGGED plan entries in the range, sums item estimated_grams by name (a leading 'n × ' is stripped) and adds one line per name ('600 g'). Returns how many names were added. The UI uses the range dayKey()..addDays(dayKey(), 6) (planner.tsx:270).

**Side effects:** No dedupe against the existing list, so a second call doubles every line. The Shopping tab stays stale until remounted.

**Undo:** Diff the `getShoppingList()` ids before and after, then delete each new id.

### suggestionOptions — src/lib/coach.ts:227

```ts
export async function suggestionOptions(): Promise<Map<string, OptionSource>>
```

**Purpose:** The only legal sources for plan entries (planner.tsx:107-118, 207, 235). Ids are `saved-<id>` for saved meals (coach.ts:233), `recipe-<id>` for one recipe serving (234), and `lib-<index>` for the ~165-item menu library (235-237), where the index points into ALL_LIBRARY_ITEMS (src/lib/foodLibrary.ts:362). `OptionSource {option: {id, label, calories, protein_g, carbs_g, fat_g}; items (ONE serving); title}` (coach.ts:219-224).

**Side effects:** Read-only. It reads the DB and builds the whole library each call, so cache it for the duration of one voice turn.

**Undo:** none

### scaleItem / matchesSearch — src/lib/nutrition.ts:249 ; src/lib/search.ts:27

```ts
export function scaleItem(item: FoodItem, factor: number): FoodItem ; export function matchesSearch(haystack: string, query: string): boolean
```

**Purpose:** scaleItem is the only allowed way to scale portions: it carries micros and usda hints (AGENTS.md). matchesSearch is the planner's own option filter (planner.tsx:210): every query word in any order, with a run-together fallback.

**Side effects:** Pure.

**Undo:** none

### dayKey / addDays / prettyDay / guessCategory — src/lib/day.ts:3,10,21,33

```ts
export function dayKey(d: Date = new Date()): string ; export function addDays(key: string, delta: number): string ; export function prettyDay(key: string): string ; export function guessCategory(d: Date = new Date()): 'breakfast' | 'lunch' | 'dinner' | 'snack'
```

**Purpose:** Local-calendar 'YYYY-MM-DD' day keys. prettyDay returns 'Today', 'Yesterday' or 'Fri, Nov 28' for speech. guessCategory is the planner's default (planner.tsx:204) but is based on the CURRENT hour.

**Side effects:** Pure.

**Undo:** none

### getReminderPrefs — src/lib/remindersCore.ts:44

```ts
export async function getReminderPrefs(): Promise<ReminderPrefs>
```

**Purpose:** Reads 'macrosnap.reminders', shallow-merged with DEFAULT_PREFS via getJsonPref (src/lib/settings.ts:188-195), and appends any missing built-ins (46-48). Shape: `ReminderPrefs {list: Reminder[]; fastEnd: boolean; glp1Dose: boolean}`; `Reminder {id, label, body, minutes /*0-1439 after midnight*/, days /*1=Mon..7=Sun, []=every day*/, enabled, custom?, url?}` (8-28). Built-ins (32-40): breakfast 540, lunch 750, dinner 1110, evening 1260 ('End-of-day check'), water 900, weigh 450 on days [1]; all of these are off. weekly-review is 1080 on [7], ON, url '/week'. Defaults: fastEnd true, glp1Dose false (42).

**Side effects:** Read-only. Always re-read right before a write.

**Undo:** none

### saveReminderPrefs — src/lib/remindersCore.ts:51

```ts
export function saveReminderPrefs(p: ReminderPrefs): Promise<void>
```

**Purpose:** Writes the WHOLE prefs object as JSON. Saving schedules nothing until rescheduleAll() runs. Included in backups (settings.ts:165).

**Side effects:** Must be followed by rescheduleAll(). An open Reminders screen keeps stale local prefs (reminders.tsx:14, 19-23).

**Undo:** `saveReminderPrefs(prevSnapshot)`, then `rescheduleAll()`.

### rescheduleAll — src/lib/reminders.ts:77

```ts
export async function rescheduleAll(): Promise<number>
```

**Purpose:** Cancels every scheduled notification EXCEPT REST_NOTIFICATION_ID 'macrosnap-rest' (reminders.ts:29-36; src/lib/restAlert.ts:16), then schedules:
- each enabled reminder: DAILY when days is [] or all 7, otherwise one WEEKLY per day with the Expo weekday converted (55-74);
- the GLP-1 dose, only when prefs.glp1Dose && glp1.enabled, with time, day and dose from GLP-1 settings (95-100);
- the fast-complete alert (101-110).
Returns the number scheduled.

**Side effects:** Returns 0 WITHOUT asking when permission is not granted (85-86), and always returns 0 on web (src/lib/reminders.web.ts:12-14). Already runs at every launch from Today (src/app/(tabs)/index.tsx:54-60) and from fasting.tsx:67,74 and glp1.tsx:76,88. Never replace it with cancelAllScheduledNotificationsAsync.

**Undo:** Idempotent: restore the prefs and call it again.

### ensurePermission — src/lib/reminders.ts:39

```ts
export async function ensurePermission(): Promise<boolean>
```

**Purpose:** POST_NOTIFICATIONS check, then request; the OS dialog is for the user to answer. Returns false when permission is denied for good. The web stub returns false (reminders.web.ts:8-10). Call it only when ENABLING something (reminders.tsx:27-31, 39).

**Side effects:** May show the Android permission dialog. If it returns false, do NOT save; speak 'Notifications are blocked for MacroSnap. Turn them on in Android Settings → Apps → MacroSnap → Notifications.' (reminders.tsx:29)

**Undo:** none

### remindersSupported / formatMinutes / WEEKDAYS / sendTest — src/lib/reminders.ts:15,115 ; src/lib/remindersCore.ts:55,60 ; src/lib/reminders.web.ts:6

```ts
export const remindersSupported = true; (web: false) ; export function formatMinutes(minutes: number): string ; export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']; ; export async function sendTest(): Promise<void>
```

**Purpose:** `remindersSupported` gates the reply: on the iPhone PWA, settings save but never fire (reminders.tsx:51-56). `formatMinutes` gives the spoken time ('8:00 AM'). WEEKDAYS is indexed by day − 1. `sendTest` schedules a notification 3 s out and needs ensurePermission first (reminders.tsx:144-150).

**Side effects:** sendTest schedules one notification, which a rescheduleAll() within 3 s would cancel.

**Undo:** none

### useApp().setUnit — src/lib/store.tsx:29 (type), :84 (impl)

```ts
setUnit: (unit: WeightUnit) => Promise<void>   // export type WeightUnit = 'kg' | 'lb' (src/lib/units.ts:1)
```

**Purpose:** Sets the in-memory display unit, so every screen re-renders, then persists 'macrosnap.weightUnit' through setWeightUnitPref (settings.ts:77-79). The same setter backs the Settings toggle (settings.tsx:197) and the Log sets toggle (log-exercise.tsx:484).

**Side effects:** No data conversion: everything is stored in kg (settings.tsx:214-217). No widget update, because the widgets show no weights. Never call setWeightUnitPref directly: the store reads the unit only at mount (store.tsx:62-66), so it would stay stale until relaunch.

**Undo:** `setUnit(prev)`, with prev read from `useApp().unit` before the change.

### useApp().setHeightUnit / setHardcoreMode — src/lib/store.tsx:32/:89 ; :35/:94

```ts
setHeightUnit: (unit: HeightUnit) => Promise<void>   // 'cm' | 'ftin' (units.ts:7) ; setHardcoreMode: (on: boolean) => Promise<void>
```

**Purpose:** The height unit appears in the UI only in onboarding (onboarding.tsx:315). Hardcore mode shows or hides the full vitamin and mineral panel on Today (settings.tsx:220-257); it changes display only, since data is collected either way.

**Side effects:** Both persist to kv and update store state.

**Undo:** Call the same setter with the previous value.

### setAppearance (+ kv.set(APPEARANCE_KEY)) — src/lib/theme.ts:80 ; src/lib/settings.ts:169 ; src/lib/kv.ts:11

```ts
export function setAppearance(a: Appearance): void   // export type Appearance = 'system' | 'dark' | 'light' (theme.ts:76) ; export const APPEARANCE_KEY = 'macrosnap.appearance'; ; set: (key: string, value: string): Promise<void>
```

**Purpose:** setAppearance changes memory only: it sets a module variable and notifies the useTheme/useAppearance listeners (theme.ts:77-94), so the UI and nav chrome restyle at once (_layout.tsx:24-29). Persist it with `await kv.set(APPEARANCE_KEY, a)`, exactly as settings.tsx:486-489 does. Settings labels 'system' as 'Auto' (settings.tsx:501).

**Side effects:** Without the kv write the choice reverts at relaunch; the root layout re-applies only 'dark' or 'light' (_layout.tsx:19-23). There is no getter outside the hooks: use useAppearance() (theme.ts:85) or kv.get(APPEARANCE_KEY), where null means 'system'. Included in backups (settings.ts:165).

**Undo:** `setAppearance(prev)` + `kv.set(APPEARANCE_KEY, prev)`

### getRestSeconds / setRestSeconds — src/lib/settings.ts:126 ; :133

```ts
export async function getRestSeconds(): Promise<number> ; export async function setRestSeconds(seconds: number): Promise<void>
```

**Purpose:** The global rest length, 'macrosnap.restSeconds'. Default 120; reads are clamped to 90–300. The setter stores Math.round(seconds) with NO clamp. The ruler runs min 90, max 300, step 15 (src/components/rest-timer.tsx:12-13, 143-145).

**Side effects:** An open Log sets screen keeps its old value: it loads once (src/app/log-exercise.tsx:187-190) and changes only through changeRest (292-296). A running rest is unaffected. No widget. Included in backups (settings.ts:161).

**Undo:** `setRestSeconds(prev)`, with prev = `await getRestSeconds()` before the change.

### setVisionModelId (NOT VOICE) — src/lib/settings.ts:68

```ts
export async function setVisionModelId(id: string): Promise<void>
```

**Purpose:** Selects the model for scans AND for every structured()/chat() call, which use that provider's key (src/lib/ai.ts:16-31). The write is not validated. UI: settings.tsx:94-97.

**Side effects:** If voice switched to a provider with no key, every later utterance would fail, and the assistant couldn't switch back by voice. It can also move the user from free Gemini to paid Claude.

**Undo:** `setVisionModelId(prev)`

### setAnthropicKey / setGeminiKey / setUsdaKey (NEVER VOICE) — src/lib/settings.ts:23,35,53

```ts
export async function setAnthropicKey(key: string): Promise<void> ; export async function setGeminiKey(key: string): Promise<void> ; export async function setUsdaKey(key: string): Promise<void>
```

**Purpose:** API keys: SecureStore on native (src/lib/kv.ts:9-13), localStorage on web (kv.web.ts). An empty string REMOVES the key (settings.ts:24-26). Entry point is the /keys guide or the Settings key fields (settings.tsx:74-92, 324-377).

**Side effects:** Security-sensitive. Never put key values into the voice prompt or context, TTS output, or BACKED_UP_PREFS (settings.ts:155-167).

**Undo:** n/a

### resetAll / exportBackup / shareBackup / pickBackup / applyBackup (NEVER VOICE) — src/lib/db.ts:1998 ; src/lib/backup.ts:24,38,55,66

```ts
export async function resetAll(): Promise<void> ; export async function exportBackup(): Promise<ExportResult> ; export async function shareBackup(uri: string): Promise<void> ; export async function pickBackup(): Promise<PickedBackup | null> ; export function applyBackup(picked: PickedBackup): Promise<RestoreReport>
```

**Purpose:** Erase wipes everything, including EXTRA_TABLES with plan_entries and shopping_items (db.ts:1728). The UI flow is confirm → resetAll → refreshAll → dismissAll → replace('/onboarding') (settings.tsx:175-182). Restore replaces all data (settings.tsx:133-173). Export hands the full dataset to the OS share sheet (settings.tsx:99-121); on web, saving needs a second tap (106-110).

**Side effects:** Destructive, or sends data out of the app.

**Undo:** none

### Export screen file builders (NAVIGATE ONLY) — src/lib/exports.ts:55,100,120,149,238,325,532 ; src/lib/shareFile.ts:16,24

```ts
export async function foodDiaryCsv(from: string, to: string): Promise<string> ; export async function doctorReportPdf(from: string, to: string, profile: UserProfile, unit: WeightUnit): Promise<Uint8Array> ; export async function prepareFile(name: string, content: string | Uint8Array, mimeType: string): Promise<PreparedFile> ; export async function shareFile(prepared: PreparedFile): Promise<void>
```

**Purpose:** Builds CSVs and PDFs (export.tsx:50-72). On native the share sheet opens right away (export.tsx:66); on web it needs the 'Save or share' tap (export.tsx:99).

**Side effects:** Files leave the app; the doctor PDF includes GLP-1 doses, glucose and medications. Voice may only open /export.

**Undo:** none

### useNotificationLinks — src/lib/notificationLinks.ts:10

```ts
export function useNotificationLinks(): void
```

**Purpose:** Mounted at the root (_layout.tsx:17). On a DEFAULT tap of a notification whose data.url starts with '/', it calls router.push(url) once the root navigator is ready, then clears the last response (14-20). Only weekly-review carries a url ('/week'); rescheduleAll falls back to the default's url (reminders.ts:92). The web stub is a no-op (notificationLinks.web.ts:2).

**Side effects:** Navigation on a notification tap.

**Undo:** none

### addWater (behind /?addWater=1) — src/lib/db.ts:644

```ts
export async function addWater(day: string, deltaMl: number): Promise<number>
```

**Purpose:** The deep link adds ONE getWaterCupMl() cup to dayKey(), clears the param, refreshes, and shows an Undo card (index.tsx:87-101, 243-260). The total is clamped at 0. For a stated amount, call this function directly instead of using the link.

**Side effects:** `await useApp().refresh()` afterwards, which also updates the widget.

**Undo:** `addWater(sameDay, -deltaMl)`. Exact unless the total was clamped at 0.

### startSession / discardSession (behind /session?start=1) — src/lib/workout.ts:59 ; :74

```ts
export async function startSession(name: string | null = null, planned: PlannedExercise[] = []): Promise<WorkoutSession> ; export async function discardSession(id: number): Promise<void>
```

**Purpose:** start=1 creates a live session only when none is active (src/app/session.tsx:77-81) and then calls updateGymWidget() (83).

**Side effects:** Writes a workout_sessions row and refreshes the Gym widget.

**Undo:** `discardSession(id)` + `updateGymWidget()` (src/widget/update.tsx:21), but only if no sets were logged since.

### useApp().setDay / refresh — src/lib/store.tsx:36 ; :38/:99

```ts
setDay: (day: string) => void ; refresh: () => Promise<void>
```

**Purpose:** setDay changes which day Today shows; a store effect reloads it (store.tsx:113-136). Today allows days up to +30 (index.tsx:218). refresh re-reads DayLog and the streak for the store's current day and calls updateWidget() (99-105).

**Side effects:** Re-renders Today and updates the widget.

**Undo:** `setDay(prevDay)`

### router (expo-router 57.0.14) — node_modules/expo-router/build/global-state/router.d.ts:44-79

```ts
push: (href: Href, options?: NavigationOptions) => void; navigate: (href: Href, options?: NavigationOptions) => void; replace: (href: Href, options?: NavigationOptions) => void; dismissTo: (href: Href, options?: NavigationOptions) => void; dismissAll: () => void; canDismiss: () => boolean;
```

**Purpose:** Every non-tab screen is a modal on the root Stack (_layout.tsx:37-150), so push stacks modal on modal. The in-source way back to the tabs is `if (router.canDismiss()) router.dismissAll(); router.replace('/(tabs)')` (review.tsx:249-250; settings.tsx:179-180). Dynamic hrefs are cast `as never` (today-cards.tsx:45; notificationLinks.ts:18).

**Side effects:** Navigation only.

**Undo:** `router.back()`

## Sequences

### today

1. router.navigate('/'). From a modal: `if (router.canDismiss()) router.dismissAll(); router.replace('/(tabs)')` (review.tsx:249-250). Param `{ addWater: '1' }` adds ONE cup to today (index.tsx:87-101); prefer calling addWater directly.
2. Today tab (src/app/(tabs)/index.tsx): calorie ring, macros, meals by section, water, Planned card (269), tools row, check-in and weekly-review cards. Change the day with useApp().setDay, up to +30 days (218).
3. go to today; show my day; home screen; open my diary; back to today; show today's log; go home

### scan

1. /scan is a tab, deep link macrosnap://scan (withAndroidShortcuts.js:16). No in-source href precedent: from a modal, dismiss first, and test navigate vs push.
2. Photo-scan tab: live camera on native; on web a system-camera file input that needs a real tap (pickPhoto.web.ts:11-12). Resets the log day to today (scan.tsx:49). The result goes through setPendingScan → /review. The bubble is hidden here (ai-bubble.tsx:18).
3. scan my food; take a photo of my meal; open the camera; snap my lunch; scan a meal; photo log

### add

1. router.push({ pathname: '/(tabs)/search', params: { category?, day?, mode? } }) (index.tsx:171). category: breakfast|lunch|dinner|snack|uncategorized (search.tsx:58-62). day: 'YYYY-MM-DD', which sets setLogDay (69-76). mode: menus|search|describe|barcode|label|recent|saved|recipes, default menus (35-36, 64-66).
2. Add tab (titled 'Add'): restaurant menus, USDA search, describe a meal (AI → review card), barcode, nutrition label, recent foods, saved meals, recipes. Logs into the chosen section and day. Supplements go to /supplements instead (index.tsx:170).
3. add food; search for a food; describe what I ate; scan a barcode; open my saved meals; my recipes; recent foods; add something to dinner

### gym

1. /workouts is a tab titled 'Gym' ((tabs)/_layout.tsx:66-72). No in-source href precedent: dismiss modals first.
2. Gym tab: body map (Rank/Recovery/Volume), Start/Resume workout (→ /session), exercise picker (→ /log-exercise), cardio, lift-plateau cards, and links to /routines, /prs and /ranks (workouts.tsx:110-122).
3. open the gym; gym tab; show my workouts; body map; my training; muscle recovery

### trends

1. /trends is a tab. No in-source href precedent: dismiss modals first.
2. Trends tab: calories per day, weight log with 'Save weight' (recordWeight, trends.tsx:55-62), weight-goal card (→ /goal, 101), lean-bulk plan, lifts.
3. show my trends; weight chart; my progress; calorie history; weight trend; open trends

### settings

1. router.push('/settings') (index.tsx:192)
2. Settings modal: appearance, kg/lb, hardcore mode, key guide, vision model, API keys, targets links, tools (reminders, GLP-1, blood sugar, export), Health Connect, backup/restore, erase. FLAG: voice may open it but must never trigger keys, model, backup export or restore, or erase (settings.tsx:74-182, 259-377, 429-465).
3. open settings; app settings; preferences; settings page; open options; where are my settings

### planner

1. router.push('/planner') (today-cards.tsx:25, 365). No params. It opens the 'Meal plan' sub-tab; 'Shopping list' is local state (planner.tsx:33-40), so no param can open it.
2. Meal planner: 7 days from today with week arrows, plan from saved meals, recipes or the menu library, AI 'Plan empty days', Log a planned meal, shopping list. Reloads on focus; the shopping list loads on mount only.
3. open the meal planner; show my meal plan; plan my week; what's planned for tomorrow; shopping list; grocery list; meal prep

### reminders

1. router.push('/reminders') (settings.tsx:411; today-cards.tsx:33)
2. Reminders: built-in meal, water, weigh-in and weekly-review reminders plus custom ones (±15 min / ±1 h chips, weekday chips, delete for custom only), Fast-complete and GLP-1-dose alerts, test notification. On web, settings save but never fire (banner). Holds local prefs loaded on focus.
3. open reminders; show my reminders; notification settings; manage my alerts; my reminder times; reminder list

### export

1. router.push('/export') (settings.tsx:414; report.tsx:110; today-cards.tsx:34). No params: the 7/30/90/365-day period is local state (export.tsx:42, 79-83).
2. CSV exports (food diary, daily nutrition, health readings, workouts) and PDFs (nutrition report, health summary for a doctor). FLAG: navigate only. Files leave the app through the share sheet (export.tsx:66, 99).
3. export my data; make a PDF report; report for my doctor; export to a spreadsheet; download my food diary; CSV export

### coach

1. router.push('/coach'). `{ pathname: '/coach', params: { voice: '1' } }` starts dictation into the chat box; the user still sends (coach.tsx:31-32, 48, 72-77). The Coach / Suggest meals / Menu scan sub-tabs are local state with no param (coach.tsx:30, 43-50).
2. AI coach chat with full context, meal suggestions, restaurant menu scan. This is the bubble's current tap target (ai-bubble.tsx:72). The bubble is hidden here.
3. open the coach; chat with the coach; suggest meals; scan a restaurant menu; ask the AI coach; coaching

### week

1. router.push('/week'), or { pathname: '/week', params: { week: '<Monday YYYY-MM-DD>' } } (week.tsx:32-34; reviewWeek() weeklyReview.ts:81-85)
2. Weekly review: numbers, wins, 3 changes, focus. FLAG: opening a week that has no saved review WRITES one, with a structured() AI call on the user's key or a rule-based fallback (week.tsx:54-67), and dismisses the Today card (69).
3. weekly review; how was my week; week in review; last week's summary; show my weekly report; review my week

### fasting

1. router.push('/fasting') (today-cards.tsx:27, 80, 95)
2. Intermittent-fasting timer, protocols, history, streak. Start and end call rescheduleAll for the fast-complete alert (fasting.tsx:67, 74).
3. open fasting; fasting timer; how long have I fasted; intermittent fasting; my fast; fasting history

### trackers

1. router.push('/trackers') (today-cards.tsx:28)
2. Every health tracker, grouped (body, activity, vitals, labs, meds, wellbeing, custom), with its latest value. Create a custom tracker here (→ /tracker, trackers.tsx:50).
3. health trackers; open my trackers; body measurements; my vitals; steps and sleep; add a tracker

### tracker

1. router.push({ pathname: '/tracker', params: { id } }). id is REQUIRED and must be in allTrackers() (trackers.ts:94): body_fat, waist, hips, chest, shoulders, neck, arm, thigh, calf, steps, sleep, resting_hr, blood_pressure, glucose, ketones, a1c, cholesterol, insulin, medication, energy, mood, hunger, symptom (38-65), or custom_<base36> (100).
2. One tracker: log a value, chart, history (tracker.tsx:30). Insulin is record-only.
3. show my steps; open my sleep log; my waist measurements; blood pressure history; mood tracker; my resting heart rate

### photos

1. router.push('/photos') (today-cards.tsx:29)
2. Progress photos (front/side/back) with that day's weight, and a side-by-side compare. Taking a photo uses pickPhotoUri → /capture; on web it needs a real tap.
3. progress photos; take a progress photo; compare my photos; body pictures; open my photos

### report

1. router.push('/report') (today-cards.tsx:30; plateau-cards.tsx:99). The 7/30/90 range is local state (report.tsx:20).
2. Averages and trends over a stretch of days, with a link to /export.
3. open reports; my averages; 30-day report; nutrition averages; how have I eaten this month; show my report

### nutrients

1. router.push('/nutrients'), or { pathname: '/nutrients', params: { group } } where group is all|vitamins|minerals|electrolytes|immune|antioxidants|bone|metabolism (nutrients.tsx:75-76; microReport.ts:57-99; index.tsx:562)
2. Full daily vitamin and mineral report against the DRIs: group scores, data-quality coverage, USDA or label data only.
3. vitamins and minerals; nutrient report; micronutrients; what am I low on; show my minerals; electrolytes

### glucose

1. router.push('/glucose') (today-cards.tsx:31, 329; settings.tsx:413)
2. Blood sugar: readings in context, time in range, estimated A1C, carbs per meal. 'All glucose readings' → /tracker?id=glucose (glucose.tsx:272).
3. blood sugar; glucose readings; time in range; my A1C; open blood sugar; sugar levels

### glp1

1. router.push('/glp1') (today-cards.tsx:32, 293; settings.tsx:412)
2. GLP-1 mode: medication, dose log with site rotation, side effects, progress, dose-reminder toggle (glp1.tsx:79-89). Record only: it never computes or suggests a dose.
3. GLP-1 mode; my injections; dose log; log a side effect; open GLP-1; my medication log

### supplements

1. router.push('/supplements'), or { pathname: '/supplements', params: { day: 'YYYY-MM-DD' } } (supplements.tsx:53-54; index.tsx:170; nutrients.tsx:107)
2. Saved supplements (from a label scan or typed in), 'Took it', autolog, supplement-only upper-limit warnings. Logged as meals with category 'supplements'.
3. supplements; my supplement list; open supplements; supplement tracker; did I take my supplements; creatine

### targets

1. router.push('/targets') (settings.tsx:395)
2. Energy formula, diet presets, custom macros, calorie cycling, cardio add-back, adaptive check-in. These save through updateTargets (targets.tsx:92, 109, 323). FLAG: navigate only; no calorie-target changes by voice.
3. my targets; macro targets; calorie formula; calorie cycling; maintenance check-in; change my macros (open only)

### goal

1. router.push('/goal') (trends.tsx:101)
2. Weight goal: target weight and weeks. FLAG: saving calls updateCalorieTarget (goal.tsx:101), so navigate only.
3. weight goal; set a goal weight; target weight; my goal; goal weight

### lean-bulk

1. router.push('/lean-bulk'), or { pathname: '/lean-bulk', params: { focus: 'aesthetics' } } (lean-bulk.tsx:38-39; lean-bulk-card.tsx:142). Settings shows it only for goal lean_bulk (settings.tsx:398-405).
2. Lean-bulk guide: tips by category, programs by days per week.
3. lean bulk guide; bulking tips; lean bulk programs; aesthetics tips; how do I lean bulk

### session

1. router.push('/session'). { params: { start: '1' } } auto-starts a session if none is active; this WRITES data (session.tsx:77-81; undo with discardSession). { params: { summary: '<sessionId>' } } shows a finished session (71-75).
2. Live workout: clock, AI plan by focus, logged sets, finish/discard, summary. Calls updateGymWidget (83). The bubble is hidden (ai-bubble.tsx:18).
3. start a workout; begin my workout; resume my workout; I'm at the gym; start a session; workout timer

### routines

1. router.push('/routines') (workouts.tsx:110; lean-bulk.tsx:382)
2. Routines and the weekly split: 'Build my week' (setTrainingDays, routines.tsx:51), add a single routine, your week, your routines.
3. my routines; workout plans; my split; training program; open routines; build my week

### routine-builder

1. router.push('/routine-builder') for a new routine, or { params: { id: '<routineId>' } } to edit one (routine-builder.tsx:28; routines.tsx:210, 333)
2. Create or edit one routine.
3. new routine; build a routine; create a workout plan; edit my push day; make a leg day routine

### prs

1. router.push('/prs') (workouts.tsx:116)
2. Personal-records board (heaviest, recent), linking to /log-exercise.
3. personal records; my PRs; best lifts; show my records; heaviest lifts

### ranks

1. router.push('/ranks') (workouts.tsx:122)
2. Level, XP, a rank per muscle group, badges. Presented as a game.
3. ranks; my badges; what level am I; my XP; what rank am I

### log-exercise

1. router.push({ pathname: '/log-exercise', params: { id: String(exerciseId) } }). The id is REQUIRED and numeric (log-exercise.tsx:52-53); resolve it with getExercises() (db.ts:940). The session flow calls setDay(dayKey()) first so sets land on today (session.tsx:102-106).
2. Log sets for one exercise: rulers, kg/lb toggle (484), set type and RPE, 'Say your set' voice logging, rest timer (434), last time, PRs, how-to guide.
3. log bench press; open squats; record my deadlifts; log sets for curls; track my pull-ups

### exercise-photo

1. router.push({ pathname: '/exercise-photo', params: { id: String(exerciseId) } }) (log-exercise.tsx:86; exercise-photo.tsx:20)
2. Machine photo for an exercise, taken with pickPhotoUri (needs a tap on web).
3. add a machine photo; photo of this machine; change the exercise picture

### builder

1. router.push({ pathname: '/builder', params: { kind: 'meal' | 'recipe', id? } }) (builder.tsx:34-36; search.tsx:397, 436, 518, 545)
2. Build or edit a saved meal or a recipe.
3. create a saved meal; new recipe; edit my recipe; build a meal; save this combo

### keys

1. router.push('/keys'). { params: { from: 'onboarding' } } makes Done do replace('/(tabs)') (keys.tsx:101, 116-117). It is a fullScreenModal (_layout.tsx:137) and the bubble is hidden there (ai-bubble.tsx:18).
2. Step-by-step API-key setup (Gemini free, Claude paid, USDA). FLAG, security-adjacent: navigation only. The user pastes keys by hand; never send speech into key fields or setters.
3. set up my AI key; turn on the AI; add a Gemini key; key setup; connect Claude

### onboarding

1. /onboarding: DO NOT NAVIGATE BY VOICE. Gestures are off (_layout.tsx:39) and the bubble is hidden.
2. One-question-per-screen wizard. Finishing it rewrites the profile and the calorie and macro targets (Settings 'Recalculate targets', settings.tsx:389; reset lands here, 180).
3. (none: reply that the user can recalculate targets from Settings themselves)

### review

1. /review: never push it bare. Only after setPendingScan(scan) (pending.ts:42); otherwise it shows 'Nothing to review' (review.tsx:135-140). Or { params: { editId: String(mealId) } } to edit a logged meal (index.tsx:461; review.tsx:52-56).
2. The review card: the only path for AI-estimated food into the log, plus 'Fix this' (fixAnalysis). The bubble is hidden here (ai-bubble.tsx:18), yet the spoken 'yes' must work here.
3. (internal: reached through the food flow, not by request)

### capture

1. /capture: NEVER navigate directly. pickPhotoUri() (pickPhoto.ts:24-29) pushes it and awaits finishCapture; a bare push has no resolver (15-21).
2. Native one-shot still camera for labels, menus, progress photos and machine photos (capture.tsx:12-15). fullScreenModal (_layout.tsx:128).
3. (internal)

### Add a meal to the plan for a day

1. AI returns {action:'plan_meal', day, category, query, servings?}. category is one of MEAL_CATEGORIES (types.ts:4-10), never 'supplements'. The app resolves the day ('tomorrow', 'Friday') with dayKey()/addDays() (day.ts:3, 10) and keeps it within dayKey()..addDays(dayKey(), 30).
2. `const sources = await suggestionOptions()` (coach.ts:227). Rank the values with matchesSearch(o.option.label, query), the planner's own filter (planner.tsx:210), preferring saved- and recipe- ids over lib-. With 0 hits, say so and offer to open /planner. With several plausible hits, read out the labels with kcal and ask.
3. If nothing real matches, do NOT build items from an AI estimate. logPlanEntry later logs without the guard or the review card (planner.ts:63-76).
4. `servings = Math.min(3, Math.max(0.5, servings || 1))`; `items = src.items.map((it) => scaleItem(it, servings))`; `title = servings === 1 ? src.title : `${servings} × ${src.title}`` (planner.tsx:116-118)
5. `const before = new Set((await getPlan(day, day)).map((e) => e.id))` (planner.ts:51)
6. `await addPlanEntry(day, category, title, items)` (planner.ts:40)
7. `const added = (await getPlan(day, day)).find((e) => !before.has(e.id))`
8. Speak `Planned ${title} for ${prettyDay(day)}, ${CATEGORY_LABEL[category]}, ${Math.round(added.totals.calories)} kcal` (day.ts:21; types.ts:15-22) and show Undo.
9. No useApp refresh and no widget update. If /planner or the Today PlanCard is visible, force a reload, since they load only on focus or mount (planner.tsx:57-67; today-cards.tsx:351-355), e.g. by navigating to /planner.
10. Undo: `await deletePlanEntry(added.id)` (planner.ts:57), then reload.

### Log a planned meal ('I ate the planned lunch')

1. `const open = (await getPlan(dayKey(), dayKey())).filter((e) => e.loggedId === null)`, the same filter PlanCard uses (today-cards.tsx:352). Match on category or title.
2. Refuse future days. The UI offers Log only when e.day <= dayKey() (planner.tsx:156).
3. `const mealId = await logPlanEntry(entry)` (planner.ts:63). addMeal runs ensureMicros (db.ts:477-478); the timestamp is timestampForDay(entry.day) (logging.ts:13).
4. `await refresh()` from useApp (store.tsx:99-105), which also calls updateWidget(). Then speak the title and kcal and show Undo.
5. Undo: `await deleteMeal(mealId)` (db.ts:587); `await (await appDb()).runAsync('UPDATE plan_entries SET logged_id = NULL WHERE id = ?', [entry.id])` (no helper exists yet); `await refresh()`.

### Add items to the shopping list

1. AI returns {action:'shopping_add', items:[{name, amount?}]}. amount is free text ('2 kg', '1 dozen').
2. `const before = new Set((await getShoppingList()).map((i) => i.id))` (planner.ts:87)
3. Run `for (const it of items) await addShoppingItem(it.name, it.amount ?? '')` one at a time (planner.ts:95; trims, no dedupe).
4. `const added = (await getShoppingList()).filter((i) => !before.has(i.id))`. Speak 'Added eggs, milk and chicken.' and show Undo.
5. The Shopping tab loads only on mount (planner.tsx:262-267), so remount it (navigate to /planner, where the user taps 'Shopping list').
6. Undo: `for (const i of added) await deleteShoppingItem(i.id)` (planner.ts:105)
7. Variant 'add everything I planned this week': take the before-ids, run `n = await shoppingFromPlan(dayKey(), addDays(dayKey(), 6))` (planner.ts:119; the same range as planner.tsx:270). If n === 0, say 'Nothing planned for the next 7 days yet.' Undo deletes the new ids. A second run duplicates lines.
8. Tick an item: `toggleShoppingItem(id, true)` (planner.ts:100); undo by toggling back. Deleting one item, or clearCheckedShopping (110), is a delete: get a spoken confirm and snapshot the rows first, so Undo can re-add them (addShoppingItem + toggleShoppingItem).

### Set/enable a reminder at a time ('remind me to drink water at 8')

1. AI returns {action:'reminder_set', target, minutes, days?}. target is breakfast|lunch|dinner|evening|water|weigh|weekly-review|custom; minutes is an integer 0-1439; days uses 1=Mon..7=Sun. '8' could be am or pm: resolve it from context or ask, never guess silently.
2. `const prev = await getReminderPrefs()` (remindersCore.ts:44). Read fresh, right before writing; this is the undo snapshot.
3. `const next = { ...prev, list: prev.list.map((r) => (r.id === 'water' ? { ...r, enabled: true, minutes: 480, ...(days ? { days } : {}) } : r)) }`, matching patch() in reminders.tsx:38-39. Normalise days: sorted, unique, and all 7 become [] (reminders.tsx:90-93). Never store an empty selection to mean 'no days'.
4. Enabling only: `if (remindersSupported && !(await ensurePermission()))`, speak the blocked-notifications message (reminders.tsx:29) and STOP without saving (reminders.tsx:27-31; reminders.ts:39-44).
5. `await saveReminderPrefs(next)` (remindersCore.ts:51)
6. `const n = await rescheduleAll()` (reminders.ts:77). Never use cancelAllScheduledNotificationsAsync, which would kill the 'macrosnap-rest' alert (reminders.ts:29-36).
7. Speak `Water reminder on at ${formatMinutes(480)} every day` (remindersCore.ts:55; WEEKDAYS at 60 for day names). On web (!remindersSupported): 'Saved, but the iPhone web app can't send reminders.' On Android, if n is 0, say that nothing was scheduled.
8. Each reminder has a single time. 'Every two hours' or 'at 8, 12 and 4' means the built-in for one time plus custom reminders for the others (next sequence).
9. If /reminders is open, remount it, e.g. router.replace('/reminders'). Its local prefs are stale, and its next tap commits them over the voice change (reminders.tsx:14, 19-23, 27-36).
10. Undo: `await saveReminderPrefs(prev); await rescheduleAll();`

### Create a custom reminder ('remind me to take creatine at 9 pm')

1. AI returns {action:'reminder_set', target:'custom', label:'Take creatine', minutes:1260, days?}. The label is the user's own words; never compute a dose or time (GLP-1 rule).
2. `prev = await getReminderPrefs()`
3. `const r: Reminder = { id: `custom_${Date.now().toString(36)}`, label, body: label, minutes, days: days ?? [], enabled: true, custom: true }`, the shape from reminders.tsx:43. When creating several in one turn, add a counter suffix: ids made in the same millisecond collide (React key at reminders.tsx:62, and patch matches by id).
4. Check ensurePermission() first, as in the previous sequence, then `saveReminderPrefs({ ...prev, list: [...prev.list, r] })` → `rescheduleAll()`
5. Speak `I'll remind you to take creatine at ${formatMinutes(1260)} every day.` Undo: `saveReminderPrefs(prev)` + `rescheduleAll()`.

### Disable a reminder (and delete a custom one)

1. AI returns {action:'reminder_off', target: id | label | 'all'}. Resolve 'water reminder' to 'water'; match custom reminders by label.
2. `prev = await getReminderPrefs()`. Turning off: `next = { ...prev, list: prev.list.map((r) => (r.id === id ? { ...r, enabled: false } : r)) }`. No permission prompt, because reminders.tsx:39 asks only when enabled === true.
3. 'All reminders off' sets enabled: false on every list item in ONE save. Ask whether fastEnd and glp1Dose should go too.
4. The alerts are top-level booleans: `{ ...prev, fastEnd: false }` / `{ ...prev, glp1Dose: false }` (reminders.tsx:129, 136). glp1Dose is a toggle only. Its time, day and dose live in GLP-1 settings (doseMinutes, doseDay 1=Mon, doseMg; reminders.ts:95-99; glp1.ts:41-49), and it fires only while GLP-1 mode is on.
5. `saveReminderPrefs(next)` → `rescheduleAll()` → speak 'Water reminder off.' Undo: `saveReminderPrefs(prev)` + `rescheduleAll()`.
6. Deleting is for custom reminders only; built-ins can only be turned off (reminders.tsx:99-103). Get a spoken confirm first ('Delete the creatine reminder? Say yes.'), then `saveReminderPrefs({ ...prev, list: prev.list.filter((x) => x.id !== id) })` + `rescheduleAll()`. Undo restores prev.

### Change weight units kg/lb

1. AI returns {action:'set_weight_unit', unit:'kg'|'lb'}.
2. `const { unit: prev, setUnit } = useApp()` (store.tsx:28-29). If prev === unit, say 'Already in kilograms.'
3. `await setUnit(unit)` (store.tsx:84-87). Never setWeightUnitPref (settings.ts:77).
4. No data conversion and no widget update: all weights are stored in kg (settings.tsx:214-217) and the widgets show none.
5. Speak 'Weights now show in pounds.' Undo: `await setUnit(prev)`. Height is separate: `setHeightUnit('cm'|'ftin')` (store.tsx:89-92).

### Set appearance dark/light/system

1. AI returns {action:'set_appearance', mode:'system'|'dark'|'light'}. 'auto' or 'follow my phone' means 'system', which Settings labels 'Auto' (settings.tsx:501).
2. `const prev = ((await kv.get(APPEARANCE_KEY)) as Appearance | null) ?? 'system'` (settings.ts:169; kv.ts:10), or read useAppearance() (theme.ts:85).
3. `setAppearance(mode)` (theme.ts:80) re-themes instantly, including the nav chrome (_layout.tsx:24-29).
4. `await kv.set(APPEARANCE_KEY, mode)` is required for persistence (settings.tsx:486-489). At launch the root layout restores only dark or light (_layout.tsx:19-23).
5. Speak 'Dark mode on.' Undo: `setAppearance(prev)` + `kv.set(APPEARANCE_KEY, prev)`.

### Set rest timer length

1. AI returns {action:'set_rest_seconds', seconds}: 'two minutes' → 120, '2:30' → 150.
2. `const prev = await getRestSeconds()` (settings.ts:126)
3. `const v = Math.min(300, Math.max(90, Math.round(seconds / 15) * 15))`. These are REST_MIN_SECONDS, REST_MAX_SECONDS and the ruler step (rest-timer.tsx:12-13, 143-145); reads clamp the same way (settings.ts:126-131).
4. `await setRestSeconds(v)` (settings.ts:133)
5. Speak `Rest timer set to 2:00`, adding 'the shortest is 1:30' or 'the longest is 5:00' if clamped. An open Log sets screen keeps its old value until reopened (log-exercise.tsx:187-190). A running rest is unchanged. No widget.
6. Undo: `setRestSeconds(prev)`

### Open a screen by voice (navigation executor)

1. AI returns {action:'open', screen: <enum of route ids>, params?}. Only enum values: never router.push a string the model supplied.
2. Map the id to a literal Href from the table above. Validate params: 'YYYY-MM-DD' days, MealCategory, the mode enum, exercise ids resolved through getExercises(), tracker ids that exist in allTrackers().
3. Refuse onboarding, review and capture (internal). keys, settings, targets, goal and export are open-only.
4. Tabs (/, /scan, /search, /workouts, /trends) from a modal: `if (router.canDismiss()) router.dismissAll();` then navigate. The precedent is replace('/(tabs)') (review.tsx:249-250); per-tab hrefs are untested.
5. Modals: `router.push(href as never)` (today-cards.tsx:45). Repeated pushes stack modals, so test dismissTo or dismissAll first (router.d.ts:59-79).
6. Speak 'Opening the meal planner.' Undo: router.back().

### Deep-link equivalents (existing shortcuts)

1. 'Log a glass of water' is macrosnap://?addWater=1: index.tsx:87-101 adds exactly one getWaterCupMl() cup to dayKey() and shows Undo. For a stated amount, call `addWater(dayKey(), ml)` (db.ts:644) + `refresh()`; undo with `addWater(dayKey(), -ml)`.
2. 'Start a workout' is macrosnap://session?start=1, i.e. `router.push({ pathname: '/session', params: { start: '1' } })`. It creates a session only if none is active (session.tsx:77-81), then updateGymWidget (83). Undo: `discardSession(id)` (workout.ts:74) + `updateGymWidget()`.
3. 'Ask AI' is macrosnap://coach?voice=1: dictation in the coach chat (coach.tsx:72-77). It is separate from the new assistant: keep it or point it at the assistant.
4. 'Scan food' is macrosnap://scan → /scan.
5. Shortcuts are static Android resources written by plugins/withAndroidShortcuts.js:15-20. A new 'Talk to MacroSnap' shortcut means a plugin edit, then prebuild and a Gradle build.

### Show a different day on Today ('show me yesterday')

1. AI returns {action:'show_day', day}. The app resolves it, e.g. addDays(dayKey(), -1), and caps it at addDays(dayKey(), 30) (index.tsx:218).
2. `setDay(day)` from useApp (store.tsx:36; reload effect 113-136), then navigate to Today as in the navigation executor.
3. Speak 'Showing yesterday.' Undo: `setDay(prev)`. The Add screen's log day follows its own `day` param, not this one (search.tsx:69-76).

## Gotchas

- **Stale screens.** These hold local state that useApp().refresh() does not reach, and an overlay doesn't change focus:
- Planner PlanTab (focus/mount, planner.tsx:57-67)
- Shopping tab (MOUNT ONLY, planner.tsx:262-267)
- Today PlanCard (today-cards.tsx:351-355)
- Reminders (focus, reminders.tsx:19-23)
- the Log sets rest length (mount, log-exercise.tsx:187-190)

If the voice UI is a pushed modal, the focus-based screens reload when it is dismissed, but the mount-only ones still don't.
- **Reminders screen overwrites voice changes.** RemindersScreen.commit saves its whole local prefs object (reminders.tsx:27-36). A tap made after a voice change silently reverts that change, so remount /reminders after any voice reminder change.
- **Whole-object JSON prefs race.** Reminder prefs, like GLP-1 settings (see the comment at glp1.tsx:94), are read-modify-write JSON. Run the actions in one utterance sequentially, and batch reminder patches into ONE saveReminderPrefs plus ONE rescheduleAll.
- **rescheduleAll never asks for permission.** Without it, rescheduleAll() returns 0 silently (reminders.ts:85-86); on web it always returns 0. Call ensurePermission() before enabling anything, and speak from the returned count.
- **Never cancel all notifications.** Never call Notifications.cancelAllScheduledNotificationsAsync(). Only the filter in rescheduleAll keeps the rest alert 'macrosnap-rest' (reminders.ts:29-36; restAlert.ts:16).
- **Weekday numbering.**
- Reminders and GLP-1 use 1 = Mon … 7 = Sun (remindersCore.ts:14, 60; glp1.ts:167).
- Expo uses 1 = Sun, converted only inside reminders.ts:54-55.
- targets.tsx:42 has its own Sunday-first WEEKDAYS array. Don't mix them.
- **Reminder days and times.**
- days [] means every day. The UI never stores zero days, and all 7 are stored as [] (reminders.tsx:90-93).
- Each reminder has a single minutes-after-midnight time and no interval.
- Only custom reminders can be deleted (reminders.tsx:99-103).
- **Custom reminder ids can collide.** The id is `custom_${Date.now().toString(36)}` (reminders.tsx:43), so two created in the same millisecond get the same id. That means duplicate React keys, and patch/delete hits both.
- **Planner writes return no ids.** addPlanEntry and addShoppingItem return void and shoppingFromPlan returns only a count, so Undo needs an id diff, or a JS-only change that returns lastInsertRowId.
- **Undoing a logged plan entry.** logPlanEntry's undo needs logged_id cleared, and no helper exists. deleteMeal alone leaves the entry struck through and hidden from PlanCard for good.
- **logPlanEntry skips guardAnalysis and the review card** (planner.ts:63-76). It is safe only because plan items come from suggestionOptions(). Never put AI-estimated items into plan_entries.
- **lib-<i> option ids are array indexes** into ALL_LIBRARY_ITEMS (coach.ts:235-237; foodLibrary.ts:362). They are stable only within one build, so don't persist them.
- **Planner deletes have no confirm in the UI** (planner.tsx:167-174, 320-325, 330-337), so voice must confirm by speech. confirmDestructive (confirm.ts:11-27) opens Alert/window.confirm, which speech can't answer.
- **shoppingFromPlan doesn't dedupe.** A second run doubles every line. Entries already logged are skipped (planner.ts:120).
- **Weight units.**
- Writing setWeightUnitPref directly leaves the store's `unit` stale until relaunch; use useApp().setUnit (store.tsx:62-66, 84-87).
- If a voice unit change happens while a weight is typed on Log sets, the typed number is reinterpreted in the new unit at log time (log-exercise.tsx:257, 267).
- **Appearance is memory-only.** setAppearance keeps the value in a module variable (theme.ts:77-83); without kv.set(APPEARANCE_KEY) it is lost at relaunch. There is no exported getter outside the hooks.
- **Rest seconds clamp only on read.** setRestSeconds stores whatever it is given; storing 60 silently reads back as 90 (settings.ts:126-135).
- **The model setting drives the assistant itself.** structured() and chat() always use the selected vision model and its key (ai.ts:16-31), and setVisionModelId doesn't validate (settings.ts:68-70). A voice model switch can break the assistant or start spending on Claude.
- **The AI bubble disappears on key screens.**
- HIDDEN is ['/coach', '/onboarding', '/capture', '/scan', '/session', '/review', '/keys'], matched with startsWith (ai-bubble.tsx:18, 86).
- A voice controller inside AiBubble would unmount on /review (where the spoken 'yes' must work), /session and /scan.
- The bubble's tap currently does push('/coach') (ai-bubble.tsx:70-73).
- **Navigation stacks modals.**
- Every non-tab route is a modal on the root Stack (_layout.tsx:37-150), so voice navigation piles modals up.
- Typed routes are on (app.json:114), but `.expo/types` is missing in this checkout. Keep a literal whitelist and cast `as never`.
- **Sub-tabs aren't addressable:** planner Shopping list (planner.tsx:33), coach Suggest/Menu (coach.tsx:30), export period (export.tsx:42), report range (report.tsx:20).
- **Opening /week can cost an AI call.** If the week has no saved review, opening it runs one on the user's key and dismisses the Today card (week.tsx:54-69).
- **Routes that need setup first.** /review without setPendingScan shows 'Nothing to review' (review.tsx:135-140). /capture without pickPhotoUri has no resolver (pickPhoto.ts:15-29).
- **Web needs real taps.** The camera and file pickers need a tap before any await (pickPhoto.web.ts:11-12), and export/backup sharing needs a tap (export.tsx:99; settings.tsx:106-110). On web, voice can open these screens but can't finish these steps.
- **Deep links write.** addWater=1 always adds one cup to TODAY, not to the day Today is showing (index.tsx:91-99). session?start=1 inserts a workout_sessions row (session.tsx:77-81).
- **guessCategory uses the current clock hour** (day.ts:33-39), not the target day's meal. For a future day, ask for the meal or have the AI give it.
- **Restoring a backup doesn't re-arm reminders.** Reminder prefs are backed up (settings.ts:165), but nothing is scheduled until Today's launch-time rescheduleAll runs (index.tsx:54-60).

## Recommendations

- **JS-only helpers (no rebuild):**
- addPlanEntry and addShoppingItem return `result.lastInsertRowId` (Promise<number>).
- Add unlogPlanEntry(id: number) to planner.ts.
- Add one `updateReminder(patch, {enable})` path in reminders.ts that does fresh read → ensurePermission → save → rescheduleAll and returns {prev, scheduled}, used by both the screen and voice.
- **Fix the stale screens.** Add a small app-wide 'data changed' emitter, in the style of the theme listeners (theme.ts:77-94). Have Planner (both tabs), PlanCard, Reminders and the Log sets rest ruler subscribe to it; or remount them with a key. At minimum, navigate to the affected screen after a voice write.
- **Keep the voice schema closed:**
- route ids as an enum;
- reminder target as an enum of the 7 built-ins plus 'custom';
- minutes as an integer 0-1439, days as an array of 1-7;
- enums for units and appearance;
- rest seconds as an integer.

Leave keys, model, backup, restore, reset and target actions out of the schema entirely, so the model can't emit them.
- **Plan options.** Don't send all ~200 suggestionOptions in every utterance. Have the AI return a query, resolve it locally with matchesSearch, and confirm by voice when the match is ambiguous.
- **Reminder times.** Require am/pm or ask, and always read the time back with formatMinutes plus the day list.
- **Mount the voice controller at the root**, beside <AiBubble/> (_layout.tsx:152), so it survives /review, /session and /scan. Keep the HIDDEN logic for the button only.
- **Optional deep links.** If voice should open sub-tabs, add params such as /planner?tab=shop and /coach?tab=suggest|menu (JS only).
- **Native rebuild flags:**
- There is no TTS: no expo-speech in package.json:5-42, and the Kotlin module only exposes startSpeech/stopSpeech/cancelSpeech and the rest countdown (MacroSnapNativeModule.kt:58-83).
- Adding expo-speech (a new native package, so ask first per CLAUDE.md) or a TextToSpeech method in modules/macrosnap-native needs `CI=1 npx expo prebuild --platform android --no-install`, then `./gradlew assembleRelease`, then `adb install -r`.
- Prebuild wipes android/, including the 2026-11-13 APK that hasn't been installed yet, so install that first.
- A new launcher shortcut also needs a plugin edit plus prebuild.
- The mic permission is already declared (modules/macrosnap-native/android/src/main/AndroidManifest.xml:3).
- Everything in this area is JS-only: Android needs only a release Gradle build plus `adb install -r`, and web needs build:web plus a wrangler deploy.
- **Web is untested.** Whether the iPhone home-screen PWA can speak (speechSynthesis) and re-listen without a fresh tap is not covered anywhere in the code or tests. Test it on the iPhone before promising hands-free mode on web. Reminders never fire on web, so tell the user when they set one there.
- **Keep security-sensitive settings out of voice.** Voice may only open /settings, /keys, /targets, /goal and /export; it must never press their controls. Never pass speech or key values to setAnthropicKey, setGeminiKey or setUsdaKey, or into the AI context.
- **Undo snapshots.** Before every write, snapshot `prev`: the prefs object, unit, appearance, rest seconds, or the id sets. Keep it on that turn's Undo chip.
- **Tests.** Cover each action plus its undo with faked structured() responses, wrapping fetch the way e2e/assistant.js and round5.js do. Include the cases where permission is denied and where /reminders is open during a voice change.
