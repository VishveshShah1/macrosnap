/**
 * Long-press the MacroSnap icon on Android for four shortcuts: Scan food, Log
 * water, Start workout and Ask AI (opens the coach already listening).
 *
 * Static app shortcuts are plain Android resources (res/xml + strings +
 * drawables) referenced from the launcher activity, so this needs no package:
 * prebuild writes them into android/ every time, which is why they live in a
 * config plugin rather than in hand-edited files (android/ is regenerated).
 * Each shortcut is a deep link (macrosnap://…) that expo-router opens.
 */
const fs = require('fs');
const path = require('path');
const { withAndroidManifest, withDangerousMod } = require('expo/config-plugins');

const SHORTCUTS = [
  { id: 'scan', short: 'Scan food', long: 'Scan a meal', uri: 'macrosnap://scan', glyph: 'camera' },
  { id: 'water', short: 'Log water', long: 'Log a glass of water', uri: 'macrosnap://?addWater=1', glyph: 'drop' },
  { id: 'workout', short: 'Start workout', long: 'Start a workout', uri: 'macrosnap://session?start=1', glyph: 'dumbbell' },
  { id: 'coach', short: 'Ask AI', long: 'Ask your AI coach', uri: 'macrosnap://coach?voice=1', glyph: 'mic' },
];

// 24 × 24 glyphs, drawn into the middle of a 108 dp adaptive icon (×2, offset 30).
const GLYPHS = {
  camera:
    '<path android:fillColor="@color/ms_shortcut_fg" android:fillType="evenOdd" android:pathData="M9,3L7.2,5H4C2.9,5 2,5.9 2,7V19C2,20.1 2.9,21 4,21H20C21.1,21 22,20.1 22,19V7C22,5.9 21.1,5 20,5H16.8L15,3ZM12,8A5,5 0,1 1,11.99,8ZM12,10.2A2.8,2.8 0,1 0,12.01,10.2Z"/>',
  drop: '<path android:fillColor="@color/ms_shortcut_fg" android:pathData="M12,2C12,2 5,10 5,14.5C5,18.6 8.1,22 12,22C15.9,22 19,18.6 19,14.5C19,10 12,2 12,2Z"/>',
  dumbbell:
    '<path android:fillColor="@color/ms_shortcut_fg" android:pathData="M1.5,10H3.5V14H1.5ZM4,7.5H7V16.5H4ZM7.5,11H16.5V13H7.5ZM17,7.5H20V16.5H17ZM20.5,10H22.5V14H20.5Z"/>',
  mic:
    '<path android:fillColor="@color/ms_shortcut_fg" android:pathData="M12,14C13.66,14 15,12.66 15,11V5C15,3.34 13.66,2 12,2C10.34,2 9,3.34 9,5V11C9,12.66 10.34,14 12,14ZM17.3,11C17.3,14 14.76,16.1 12,16.1C9.24,16.1 6.7,14 6.7,11H5C5,14.41 7.72,17.23 11,17.72V21H13V17.72C16.28,17.24 19,14.42 19,11Z"/>',
};

const xml = (s) => `<?xml version="1.0" encoding="utf-8"?>\n${s}\n`;

function writeResources(projectRoot, packageName) {
  const res = path.join(projectRoot, 'android', 'app', 'src', 'main', 'res');
  const dir = (d) => {
    const p = path.join(res, d);
    fs.mkdirSync(p, { recursive: true });
    return p;
  };

  fs.writeFileSync(
    path.join(dir('values'), 'ms_shortcuts.xml'),
    xml(
      `<resources>\n  <color name="ms_shortcut_bg">#5EEAD4</color>\n  <color name="ms_shortcut_fg">#04221D</color>\n` +
        SHORTCUTS.map((s) => `  <string name="ms_shortcut_${s.id}_short">${s.short}</string>\n  <string name="ms_shortcut_${s.id}_long">${s.long}</string>`).join('\n') +
        '\n</resources>',
    ),
  );

  for (const s of SHORTCUTS) {
    fs.writeFileSync(
      path.join(dir('drawable'), `ms_shortcut_${s.id}_fg.xml`),
      xml(
        `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">\n` +
          `  <group android:translateX="30" android:translateY="30" android:scaleX="2" android:scaleY="2">\n    ${GLYPHS[s.glyph]}\n  </group>\n</vector>`,
      ),
    );
    fs.writeFileSync(
      path.join(dir('drawable'), `ms_shortcut_${s.id}.xml`),
      xml(
        `<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n  <background android:drawable="@color/ms_shortcut_bg"/>\n  <foreground android:drawable="@drawable/ms_shortcut_${s.id}_fg"/>\n</adaptive-icon>`,
      ),
    );
  }

  fs.writeFileSync(
    path.join(dir('xml'), 'ms_shortcuts.xml'),
    xml(
      `<shortcuts xmlns:android="http://schemas.android.com/apk/res/android">\n` +
        SHORTCUTS.map(
          (s) =>
            `  <shortcut android:shortcutId="${s.id}" android:enabled="true" android:icon="@drawable/ms_shortcut_${s.id}"\n` +
            `      android:shortcutShortLabel="@string/ms_shortcut_${s.id}_short" android:shortcutLongLabel="@string/ms_shortcut_${s.id}_long">\n` +
            `    <intent android:action="android.intent.action.VIEW" android:targetPackage="${packageName}"\n` +
            `        android:targetClass="${packageName}.MainActivity" android:data="${s.uri.replace(/&/g, '&amp;')}"/>\n` +
            `  </shortcut>`,
        ).join('\n') +
        '\n</shortcuts>',
    ),
  );
}

module.exports = function withAndroidShortcuts(config) {
  config = withDangerousMod(config, [
    'android',
    async (cfg) => {
      writeResources(cfg.modRequest.projectRoot, cfg.android?.package ?? 'com.vishvesh.macrosnap');
      return cfg;
    },
  ]);
  return withAndroidManifest(config, (cfg) => {
    const app = cfg.modResults.manifest.application?.[0];
    const main = app?.activity?.find((a) => a.$['android:name'] === '.MainActivity');
    if (main) {
      main['meta-data'] = (main['meta-data'] ?? []).filter((m) => m.$['android:name'] !== 'android.app.shortcuts');
      main['meta-data'].push({ $: { 'android:name': 'android.app.shortcuts', 'android:resource': '@xml/ms_shortcuts' } });
    }
    return cfg;
  });
};
