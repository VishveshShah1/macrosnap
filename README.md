# MacroSnap

A personal photo-based calorie and macro tracker for Android. Point the camera at a meal, and Claude
estimates calories, protein, carbs, and fat for every component it can see. Built to be sideloaded
over USB, not a Play Store app.

## What it does

- **Photo scan** — capture a meal, get a per-component nutrition breakdown you can edit before saving
- **Barcode scan** — Open Food Facts lookup for packaged products
- **Manual search** — USDA FoodData Central, verified per-100g values
- **Daily dashboard** — calorie ring, macro bars, meals grouped by breakfast/lunch/dinner/snack
- **Trends** — 14-day calorie chart, weight line, logging streak, water tracking
- **Onboarding** — Mifflin-St Jeor TDEE, macro split, 12-week projection

## Accuracy, honestly

Photo-based estimates land within roughly 35–40% of true calories, and *every* vision model
systematically under-estimates large portions. MacroSnap is built around that limitation rather than
hiding it:

- The model is prompted to enumerate every visible component separately, including easily-missed
  energy like cooking oil and dressing.
- `guardAnalysis()` cross-checks stated calories against stated macros (4/4/9 kcal per gram) and
  overrides the calorie figure when they disagree by more than 25%. It also rejects anything denser
  than pure fat (>9.5 kcal/g) and flags implausible portions.
- Nothing is logged without passing through the review card, where editing an item's **grams
  rescales its calories and macros proportionally** — the single highest-value correction, because
  portion is where the models are weakest and the macro *ratios* are usually sound.
- A confidence percentage is shown, and low-confidence scans are visibly marked.

Adding a one-line hint before scanning ("grilled chicken, rice, olive oil") measurably reduces
calorie error versus the photo alone. The scan screen has a hint field for exactly this.

## Install on your Android phone

MacroSnap is not in the Play Store. You build it on a computer (Mac or Windows) and install it on your
phone over a USB cable. The first build can take 10 to 20 minutes; later ones are faster.

### 1. Install the tools

| Tool | Mac | Windows |
|---|---|---|
| Node.js 24 LTS | `brew install node@24`, or the installer from nodejs.org | the installer from nodejs.org |
| JDK 17 | `brew install --cask zulu@17` | `winget install Microsoft.OpenJDK.17` |
| Android Studio (for the Android SDK) | developer.android.com/studio | developer.android.com/studio |

In Android Studio, open **SDK Manager** and install Android SDK Platform 36, Android SDK Build-Tools
36.0.0, NDK 27.1.12297006, CMake 3.22.1 and Android SDK Platform-Tools. Then set `ANDROID_HOME` to
the SDK folder (Mac: `~/Library/Android/sdk`; Windows: `%LOCALAPPDATA%\Android\Sdk`), set
`JAVA_HOME` to JDK 17, and add the SDK's `platform-tools` folder to your `PATH` so `adb` works.

### 2. Get your phone ready

1. Settings → About phone → tap **Build number** 7 times to unlock Developer options.
2. Settings → System → Developer options → turn on **USB debugging**.
3. Connect the phone by USB and accept **Allow USB debugging?** on the phone. If it doesn't ask, set
   the USB connection to **File transfer**: charge-only hides the phone.
4. Run `adb devices`: your phone should be listed as `device`, not `unauthorized`.

### 3. Build and install

In a terminal, in this folder:

```bash
npm ci
npm run android:prebuild
npm run android:release
```

The first command installs the JavaScript packages, the second generates the Android project, and
the third builds the release version and installs it on the connected phone. A release build carries
all of its code, so the app keeps working away from your computer. To update, get the new code and
run the same three commands: your logs stay on the phone.

Prefer Android Studio? Run the first two commands, open the `android` folder in Android Studio and
press **Run**. From version 1.0.1 that installs an app that works on its own too.

### 4. Open MacroSnap

1. Tap **Sign in with publik** and sign in. It happens inside the app; no browser opens.
2. Answer the setup questions.
3. Add an AI key when the app asks. **Settings → Set up AI keys, step by step** walks you through a
   free Google Gemini key or a paid Claude key.

### API keys

- **Google Gemini** (free) or **Anthropic Claude** (paid): one of them powers photo scans, described
  meals and the voice assistant. The key guide in the app checks a key before saving it.
- **USDA FoodData Central** (optional): `DEMO_KEY` works for light use; a free key raises the limit
  to 1,000 requests/hour.

Keys are stored in the Android keystore via `expo-secure-store`. They are never written to `.env`,
never baked into the APK, and never committed. The only line in `.env` is publik's app token for
MacroSnap, which is public by design.

## Architecture

```
src/
  app/                    expo-router screens
    (tabs)/index.tsx      daily dashboard
    (tabs)/scan.tsx       camera capture -> Claude
    (tabs)/search.tsx     USDA search, barcode, favourites
    (tabs)/trends.tsx     charts, weight, streak
    review.tsx            editable result card (all logging funnels through here)
    onboarding.tsx        TDEE and macro targets
    settings.tsx          keys, model, reset
  lib/
    claude.ts             Messages API client (fetch), forced tool schema
    guards.ts             outlier and sanity checks
    nutrition.ts          Mifflin-St Jeor, macro split, projections
    db.ts                 SQLite schema and queries
    usda.ts               FoodData Central
    openfoodfacts.ts      barcode lookup
    image.ts              downscale to 1024px before upload
```

### Why `fetch` and not `@anthropic-ai/sdk`

The official TypeScript SDK **cannot run on React Native**. Its credential chain
(`core/credentials`, `internal/file-store`, `lib/credentials/*`) imports `node:fs`, and the package
ships no `react-native` entry point and no browser mapping for those modules. Metro fails with
`UnableToResolveError: node:fs`, and the symptom is a blank screen with no JavaScript error — the
bundle simply never loads.

`src/lib/claude.ts` therefore calls `POST /v1/messages` directly. The request shape mirrors what the
SDK would send: forced strict tool use for structured output, base64 image input, and
`output_config.effort` set to `medium` to keep scans responsive.

### Cost

A scan resizes the photo to 1024px on the long edge before upload — a raw 12MP Pixel photo would
cost ~16k image tokens for no accuracy gain. At that size a scan runs roughly $0.006 on Sonnet 5,
$0.012 on Opus 5, $0.002 on Haiku 4.5. The model is switchable in Settings.

## Troubleshooting

| Symptom | Cause |
|---|---|
| `adb devices` empty | charge-only cable, or USB mode not set to File transfer |
| Device shows `unauthorized` | the on-phone debugging prompt was not accepted |
| "This build has no publik app token" | the code is from before the token was added. Get the latest code (`git checkout main`, then `git pull`) and run the three commands in step 3 again |
| Stuck on the logo | version 1.0.0 installed with Android Studio's Run: that copy has no code of its own. Get the latest code as above and run the three commands in step 3 |
| Blank screen, no JS error | a dependency pulled in a Node built-in; check the bundle compiles: `curl "http://localhost:8081/.expo/.virtual-metro-entry.bundle?platform=android&dev=true"` |
| App shows error screen when away from laptop | it's a debug build; build release |
| Gradle can't find Java 17 | `JAVA_HOME` points at a JRE or JDK 8 |
| `eas build --local` fails | unsupported on Windows; use `npx expo run:android` |
