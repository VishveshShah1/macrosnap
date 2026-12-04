# MacroSnap

A personal photo-based calorie and macro tracker for Android. Point the camera at a meal, and Claude
estimates calories, protein, carbs, and fat for every component it can see. Built to be sideloaded
onto one phone — not a Play Store app.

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

## Setup

### Prerequisites (Windows)

| Requirement | Notes |
|---|---|
| Node.js LTS | v24 works |
| **JDK 17** | Gradle will not build on JDK 8. `winget install Microsoft.OpenJDK.17` |
| Android SDK | platform-tools, `platforms;android-36`, `build-tools;36.0.0` |
| `JAVA_HOME` / `ANDROID_HOME` | must be set |

The Android SDK licenses must be accepted before packages install. Piping `y` into
`sdkmanager.bat` does **not** work on Windows — write the license hash files directly into
`$ANDROID_HOME/licenses/` instead.

### Phone setup

1. Settings → About phone → tap **Build number** 7 times to unlock Developer Options
2. Settings → System → Developer options → enable **USB debugging**
3. Connect by USB, set the connection to **File transfer (MTP)** — charge-only hides the device
4. Accept the **"Allow USB debugging?"** prompt on the phone
5. Verify with `adb devices` — the device should be listed as `device`, not `unauthorized`

### Build and install

```bash
npx expo run:android --device
```

For a build that works **away from your laptop**, you need a release build — a debug APK streams its
JavaScript from Metro and shows an error screen once out of range:

```bash
cd android && ./gradlew assembleRelease
```

Then install it:

```bash
adb install -r android/app/build/outputs/apk/release/app-release.apk
```

### API keys

Open **Settings** in the app and paste:

- **Anthropic API key** — required for photo scanning. Get one at console.anthropic.com
- **USDA FoodData Central key** — optional; `DEMO_KEY` works for light use, a free key raises the
  limit to 1,000 requests/hour

Keys are stored in the Android keystore via `expo-secure-store`. They are never written to `.env`,
never baked into the APK, and never committed.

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
| Blank screen, no JS error | a dependency pulled in a Node built-in; check the bundle compiles: `curl "http://localhost:8081/.expo/.virtual-metro-entry.bundle?platform=android&dev=true"` |
| App shows error screen when away from laptop | it's a debug build; build release |
| Gradle can't find Java 17 | `JAVA_HOME` points at a JRE or JDK 8 |
| `eas build --local` fails | unsupported on Windows; use `npx expo run:android` |
