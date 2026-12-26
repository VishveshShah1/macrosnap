import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Banner, Button, Card, Field, H2, Muted, Row, Screen } from '@/components/kit';
import { VoiceTestCard } from '@/components/voice-test-card';
import { HouseholdOilCard } from '@/components/oil-choice';
import { HealthConnectCard } from '@/components/health-connect-card';
import { RADIUS, SPACE, setAppearance, useAppearance, useTheme, type Appearance } from '@/lib/theme';
import { kv } from '@/lib/kv';
import { APPEARANCE_KEY } from '@/lib/settings';
import { UNIT_LABEL, type WeightUnit } from '@/lib/units';
import {
  getAnthropicKey,
  getGeminiKey,
  getUsdaKey,
  getVisionModelId,
  maskKey,
  setAnthropicKey,
  setGeminiKey,
  setUsdaKey,
  setVisionModelId,
} from '@/lib/settings';
import { PROVIDER_LABEL, VISION_MODELS, getModelSpec, type Provider } from '@/lib/vision';
import { resetAll } from '@/lib/db';
import {
  applyBackup,
  exportBackup,
  pickBackup,
  shareBackup,
  type PickedBackup,
} from '@/lib/backup';
import { useApp } from '@/lib/store';
import { confirmDestructive } from '@/lib/confirm';
import { PUBLIK_ON, countUseOn, setCountUse, signOut } from '@/publik/account';

export default function SettingsScreen() {
  const t = useTheme();
  const router = useRouter();
  const { profile, refreshAll, unit, setUnit, hardcore, setHardcoreMode } = useApp();

  const [anthropicInput, setAnthropicInput] = useState('');
  const [geminiInput, setGeminiInput] = useState('');
  const [usdaInput, setUsdaInput] = useState('');
  const [storedAnthropic, setStoredAnthropic] = useState('');
  const [storedGemini, setStoredGemini] = useState('');
  const [storedUsda, setStoredUsda] = useState('');
  const [modelId, setModelId] = useState<string>('claude-sonnet-5');
  const [preferenceVersion, setPreferenceVersion] = useState(0);
  const [savedNote, setSavedNote] = useState('');
  const [busy, setBusy] = useState<'export' | 'import' | null>(null);
  const [backupNote, setBackupNote] = useState('');
  const [backupError, setBackupError] = useState(false);
  /** Web only: an exported file waiting for the tap that saves it. */
  const [readyBackup, setReadyBackup] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const [a, g, u, m] = await Promise.all([
        getAnthropicKey(),
        getGeminiKey(),
        getUsdaKey(),
        getVisionModelId(),
      ]);
      setStoredAnthropic(a);
      setStoredGemini(g);
      setStoredUsda(u);
      setModelId(m);
    })();
  }, []);

  // publik (Android only): the "Count app use" switch and Sign out.
  const [countUse, setCountUseState] = useState(true);
  const [publikNote, setPublikNote] = useState('');
  useEffect(() => {
    if (PUBLIK_ON) void countUseOn().then(setCountUseState);
  }, []);
  const toggleCountUse = () => {
    const next = !countUse;
    setCountUseState(next);
    void setCountUse(next).catch(() => setCountUseState(!next));
  };
  const confirmPublikSignOut = () =>
    confirmDestructive(
      'Sign out of publik?',
      'MacroSnap will ask you to sign in with publik the next time it opens. Your logs stay on this phone.',
      'Sign out',
      async () => {
        await signOut();
        setPublikNote('Signed out of publik. MacroSnap will ask you to sign in the next time it opens.');
      },
    );

  const spec = getModelSpec(modelId);
  const keyForSelected = spec.provider === 'google' ? storedGemini : storedAnthropic;
  const missingKey = !keyForSelected;

  const saveKeys = async () => {
    if (anthropicInput.trim()) {
      await setAnthropicKey(anthropicInput);
      setStoredAnthropic(anthropicInput.trim());
      setAnthropicInput('');
    }
    if (geminiInput.trim()) {
      await setGeminiKey(geminiInput);
      setStoredGemini(geminiInput.trim());
      setGeminiInput('');
    }
    if (usdaInput.trim()) {
      await setUsdaKey(usdaInput);
      setStoredUsda(usdaInput.trim());
      setUsdaInput('');
    }
    setSavedNote('Saved to the device keystore.');
    setTimeout(() => setSavedNote(''), 2500);
  };

  const pickModel = async (id: string) => {
    setModelId(id);
    await setVisionModelId(id);
  };

  const doExport = async () => {
    setBusy('export');
    setBackupError(false);
    setReadyBackup(null);
    try {
      const result = await exportBackup();
      const summary = `${result.counts.meals} meals, ${result.counts.sets} sets, ${result.counts.cardio} cardio sessions, ${result.counts.recipes} recipes — ${result.sizeKb} KB.`;
      if (Platform.OS === 'web') {
        // Safari only opens the share sheet during a tap, and the export above
        // was awaited — so the save gets its own button press.
        setReadyBackup(result.uri);
        setBackupNote(`${summary} Tap "Save backup file" to keep it.`);
      } else {
        setBackupNote(summary);
        await shareBackup(result.uri);
      }
    } catch (e) {
      setBackupError(true);
      setBackupNote(e instanceof Error ? e.message : 'Export failed.');
    } finally {
      setBusy(null);
    }
  };

  const saveReadyBackup = async () => {
    if (!readyBackup) return;
    try {
      await shareBackup(readyBackup);
    } catch (e) {
      setBackupError(true);
      setBackupNote(e instanceof Error ? e.message : 'Could not save the backup.');
    }
  };

  const doImport = async () => {
    setBackupError(false);
    let picked: PickedBackup | null;
    try {
      picked = await pickBackup();
    } catch (e) {
      setBackupError(true);
      setBackupNote(e instanceof Error ? e.message : 'Could not read that file.');
      return;
    }
    if (!picked) return;

    const when = picked.exportedAt
      ? new Date(picked.exportedAt).toLocaleDateString()
      : 'an unknown date';
    const c = picked.counts;
    const chosen = picked;
    confirmDestructive(
      'Restore this backup?',
      `From ${when}: ${c.meals} meals, ${c.sets} sets, ${c.recipes} recipes, ${c.routines} routines.\n\nThis replaces everything currently in the app — meals, workouts, PRs, recipes and your profile. It cannot be undone.`,
      'Restore',
      async () => {
        setBusy('import');
        try {
          const r = await applyBackup(chosen);
          setPreferenceVersion(v => v + 1);
          setBackupNote(
            `Restored ${r.meals} meals, ${r.workoutSets} sets, ${r.cardio} cardio, ${r.recipes} recipes, ${r.routines} routines.` +
              (r.skippedExercises > 0
                ? ` ${r.skippedExercises} entries referenced exercises that no longer exist and were skipped.`
                : ''),
          );
          await refreshAll();
        } catch (e) {
          setBackupError(true);
          setBackupNote(e instanceof Error ? e.message : 'Restore failed.');
        } finally {
          setBusy(null);
        }
      },
    );
  };

  const confirmReset = () => {
    confirmDestructive('Erase all data', 'This deletes every logged meal, saved meal, recipe, weight, and your profile. API keys are kept. This cannot be undone.', 'Erase', async () => {
            await resetAll();
            await refreshAll();
            if (router.canDismiss()) router.dismissAll();
            router.replace('/onboarding');
    });
  };

  const byProvider = (p: Provider) => VISION_MODELS.filter((m) => m.provider === p);

  return (
    <Screen edges={[]}>
      <AppearanceCard />
      <HouseholdOilCard key={'oil-' + preferenceVersion} />
      <VoiceTestCard key={'speech-' + preferenceVersion} />

      <Card style={{ marginBottom: SPACE.md }}>
        <H2>Units</H2>
        <Muted>Applies to bodyweight and every weight you lift.</Muted>
        <Row style={{ marginTop: SPACE.md }}>
          {(['kg', 'lb'] as WeightUnit[]).map((u) => (
            <Pressable
              key={u}
              onPress={() => setUnit(u)}
              style={{
                flex: 1,
                alignItems: 'center',
                paddingVertical: SPACE.md,
                borderRadius: RADIUS.md,
                borderWidth: unit === u ? 2 : 1,
                borderColor: unit === u ? t.accent : t.border,
                backgroundColor: unit === u ? `${t.accent}18` : t.cardAlt,
                marginRight: u === 'kg' ? SPACE.sm : 0,
              }}>
              <Text style={{ color: t.text, fontWeight: unit === u ? '700' : '500', fontSize: 14 }}>
                {UNIT_LABEL[u]}
              </Text>
            </Pressable>
          ))}
        </Row>
        <Muted>
          Existing entries are converted, not rewritten — everything is stored in kilograms
          underneath, so switching back and forth never loses precision.
        </Muted>
      </Card>

      <Card style={{ marginBottom: SPACE.md }}>
        <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flex: 1, paddingRight: SPACE.md }}>
            <H2>Hardcore dieting</H2>
            <Muted>
              Adds a Cronometer-style vitamin and mineral report to Today — every vitamin and mineral
              against the targets for your age and sex, plus immune, bone, electrolyte and other scores.
            </Muted>
          </View>
          <Pressable
            onPress={() => setHardcoreMode(!hardcore)}
            style={[
              styles.toggle,
              {
                backgroundColor: hardcore ? t.accent : t.cardAlt,
                borderColor: hardcore ? t.accent : t.border,
              },
            ]}>
            <View
              style={[
                styles.knob,
                {
                  backgroundColor: hardcore ? t.accentText : t.textFaint,
                  alignSelf: hardcore ? 'flex-end' : 'flex-start',
                },
              ]}
            />
          </Pressable>
        </Row>
        {hardcore ? (
          <Text style={{ color: t.textFaint, fontSize: 11, marginTop: SPACE.md, lineHeight: 16 }}>
            Every figure is lab-measured data from USDA FoodData Central (or the product label for
            barcodes), never an AI guess. Photo scans are matched to a USDA food you can check and change
            on the review card. Data is collected whether this is on or off, so turning it on later still
            shows past days.
          </Text>
        ) : null}
      </Card>

      <Card onPress={() => router.push('/keys')} style={{ marginBottom: SPACE.md, borderColor: missingKey ? t.accent : t.border, borderWidth: missingKey ? 2 : 1 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <H2>Set up AI keys, step by step</H2>
            <Muted style={{ marginTop: 2 }}>A short walkthrough for the free Gemini key, the optional Claude key and the free USDA key.</Muted>
          </View>
          <Ionicons name="chevron-forward" size={20} color={t.textFaint} />
        </Row>
      </Card>

      <Card style={{ marginBottom: SPACE.md }}>
        <H2>Vision model</H2>
        <Muted>Which model analyses your photos. You only need a key for the one you pick.</Muted>

        {missingKey ? (
          <View style={{ marginTop: SPACE.md }}>
            <Banner tone="danger">
              {spec.label} is selected but no {PROVIDER_LABEL[spec.provider]} key is saved. Scanning will
              fail until you add one below.
            </Banner>
          </View>
        ) : null}

        {(['anthropic', 'google'] as Provider[]).map((provider) => (
          <View key={provider} style={{ marginTop: SPACE.lg }}>
            <Text style={{ color: t.textDim, fontSize: 11, fontWeight: '700', letterSpacing: 0.4 }}>
              {PROVIDER_LABEL[provider].toUpperCase()}
            </Text>
            <View style={{ marginTop: SPACE.sm }}>
              {byProvider(provider).map((m) => {
                const selected = modelId === m.id;
                return (
                  <Card
                    key={m.id}
                    onPress={() => pickModel(m.id)}
                    style={{
                      marginBottom: SPACE.sm,
                      padding: SPACE.md,
                      borderWidth: selected ? 2 : 1,
                      borderColor: selected ? t.accent : t.border,
                    }}>
                    <Row style={{ justifyContent: 'space-between' }}>
                      <Text style={{ color: t.text, fontSize: 14, fontWeight: selected ? '700' : '500' }}>
                        {m.label}
                      </Text>
                      <Text
                        style={{
                          color: m.costPerScan === 0 ? t.accent : t.textFaint,
                          fontSize: 12,
                          fontWeight: '700',
                        }}>
                        {m.costPerScan === 0 ? 'FREE' : `~$${m.costPerScan.toFixed(3)}/scan`}
                      </Text>
                    </Row>
                    <Text style={{ color: t.textFaint, fontSize: 12, marginTop: 3, lineHeight: 17 }}>
                      {m.note}
                    </Text>
                  </Card>
                );
              })}
            </View>
          </View>
        ))}
      </Card>

      <Card style={{ marginBottom: SPACE.md }}>
        <H2>API keys</H2>
        <Muted>
          {Platform.OS === 'web'
            ? 'Saved on this device only, never sent anywhere except the AI or food service it belongs to.'
            : 'Stored in the Android keystore, never in the app bundle or in git.'}
        </Muted>

        <View style={{ marginTop: SPACE.lg }}>
          <KeyRow label="ANTHROPIC" stored={storedAnthropic} accent={t.accent} dim={t.textDim} danger={t.danger} />
          <Field
            label=""
            value={anthropicInput}
            onChangeText={setAnthropicInput}
            placeholder="sk-ant-..."
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
          />
          <KeyLink label="Get an Anthropic key (paid, needs credit)" url="https://console.anthropic.com/settings/keys" />

          <KeyRow label="GOOGLE GEMINI" stored={storedGemini} accent={t.accent} dim={t.textDim} danger={t.danger} />
          <Field
            label=""
            value={geminiInput}
            onChangeText={setGeminiInput}
            placeholder="Free key from aistudio.google.com"
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry
          />
          <KeyLink label="Get a free Google Gemini key" url="https://aistudio.google.com/apikey" />

          <KeyRow label="USDA FOODDATA" stored={storedUsda} accent={t.textDim} dim={t.textDim} danger={t.textDim} />
          <Field
            label=""
            value={usdaInput}
            onChangeText={setUsdaInput}
            placeholder="DEMO_KEY works for light use"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <KeyLink label="Get a free USDA key (emailed in a minute)" url="https://fdc.nal.usda.gov/api-key-signup" />

          <Button
            title="Save keys"
            onPress={saveKeys}
            disabled={!anthropicInput.trim() && !geminiInput.trim() && !usdaInput.trim()}
          />
          {savedNote ? (
            <Text style={{ color: t.accent, fontSize: 12, marginTop: SPACE.sm }}>{savedNote}</Text>
          ) : null}
        </View>
      </Card>

      {profile ? (
        <Card style={{ marginBottom: SPACE.md }}>
          <H2>Targets</H2>
          <Muted>
            {profile.calorieTarget} kcal · {profile.proteinTarget}g protein · {profile.carbTarget}g carbs ·{' '}
            {profile.fatTarget}g fat
          </Muted>
          <Button
            title="Recalculate targets"
            variant="secondary"
            onPress={() => router.push('/onboarding')}
            style={{ marginTop: SPACE.md }}
          />
          <Button
            title="Macros, formula, cycling & check-ins"
            variant="ghost"
            onPress={() => router.push('/targets')}
            style={{ marginTop: SPACE.sm }}
          />
          {profile.goal === 'lean_bulk' ? (
            <Button
              title="Lean bulk guide & programs"
              variant="ghost"
              onPress={() => router.push('/lean-bulk')}
              style={{ marginTop: SPACE.sm }}
            />
          ) : null}
        </Card>
      ) : null}

      <Card style={{ marginBottom: SPACE.md }}>
        <H2>Tools</H2>
        <Button title="Reminders" variant="secondary" onPress={() => router.push('/reminders')} style={{ marginTop: SPACE.md }} />
        <Button title="GLP-1 mode" variant="secondary" onPress={() => router.push('/glp1')} style={{ marginTop: SPACE.sm }} />
        <Button title="Blood sugar" variant="secondary" onPress={() => router.push('/glucose')} style={{ marginTop: SPACE.sm }} />
        <Button title="Export spreadsheets & PDF reports" variant="secondary" onPress={() => router.push('/export')} style={{ marginTop: SPACE.sm }} />
      </Card>

      <HealthConnectCard />

      <Card style={{ marginBottom: SPACE.xl }}>
        <H2>Accuracy</H2>
        <Muted>
          Photo estimates typically land within 35-40% of true calories, and every model under-estimates
          large portions. The only peer-reviewed head-to-head on this task put Claude well ahead of
          Gemini, so treat the free option as the budget choice rather than the accurate one. Correct the
          grams when a portion looks off — that rescales the macros with it.
        </Muted>
      </Card>

      <Card style={{ marginBottom: SPACE.md }}>
        <H2>Backup</H2>
        <Muted>
          Everything lives in one file on this phone. Nothing is synced anywhere, so a lost or wiped
          device loses all of it. Export writes a JSON file you can send to Drive or email.
        </Muted>

        {backupNote ? (
          <View style={{ marginTop: SPACE.md }}>
            <Banner tone={backupError ? 'danger' : 'info'}>{backupNote}</Banner>
          </View>
        ) : null}

        <Button
          title={busy === 'export' ? 'Exporting…' : 'Export a backup'}
          onPress={doExport}
          loading={busy === 'export'}
          disabled={busy !== null}
          style={{ marginTop: SPACE.md }}
        />
        {readyBackup ? (
          <Button
            title="Save backup file"
            onPress={saveReadyBackup}
            style={{ marginTop: SPACE.sm }}
          />
        ) : null}
        <Button
          title={busy === 'import' ? 'Restoring…' : 'Restore from a backup'}
          variant="secondary"
          onPress={doImport}
          disabled={busy !== null}
          style={{ marginTop: SPACE.sm }}
        />
      </Card>

      {PUBLIK_ON ? (
        <Card style={{ marginBottom: SPACE.md }}>
          <H2>publik</H2>
          <Muted>MacroSnap is listed on publik, and you sign in with your publik account when it opens.</Muted>
          <Row style={{ justifyContent: 'space-between', alignItems: 'center', marginTop: SPACE.md }}>
            <View style={{ flex: 1, paddingRight: SPACE.md }}>
              <Text style={{ color: t.text, fontSize: 15, fontWeight: '600' }}>Count app use</Text>
              <Muted>Tells publik when MacroSnap is open, so it can count its users. Nothing you log is sent.</Muted>
            </View>
            <Pressable
              accessibilityRole="switch"
              accessibilityLabel="Count app use"
              accessibilityState={{ checked: countUse }}
              onPress={toggleCountUse}
              style={[
                styles.toggle,
                {
                  backgroundColor: countUse ? t.accent : t.cardAlt,
                  borderColor: countUse ? t.accent : t.border,
                },
              ]}>
              <View
                style={[
                  styles.knob,
                  {
                    backgroundColor: countUse ? t.accentText : t.textFaint,
                    alignSelf: countUse ? 'flex-end' : 'flex-start',
                  },
                ]}
              />
            </Pressable>
          </Row>
          {publikNote ? (
            <View style={{ marginTop: SPACE.md }}>
              <Banner tone="info">{publikNote}</Banner>
            </View>
          ) : null}
          <Button
            title="Sign out of publik"
            variant="secondary"
            onPress={confirmPublikSignOut}
            style={{ marginTop: SPACE.md }}
          />
        </Card>
      ) : null}

      <Button title="Erase all data" variant="danger" onPress={confirmReset} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  toggle: {
    width: 52,
    height: 30,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    padding: 3,
    justifyContent: 'center',
  },
  knob: { width: 22, height: 22, borderRadius: 11 },
});

/** System / Dark / Light, saved and applied immediately. */
function AppearanceCard() {
  const t = useTheme();
  const mode = useAppearance();
  const choose = async (a: Appearance) => {
    setAppearance(a);
    await kv.set(APPEARANCE_KEY, a);
  };
  return (
    <Card style={{ marginBottom: SPACE.md }}>
      <H2>Appearance</H2>
      <View style={{ flexDirection: 'row', gap: SPACE.sm, marginTop: SPACE.md }}>
        {(['system', 'dark', 'light'] as Appearance[]).map((a) => (
          <Pressable
            key={a}
            onPress={() => void choose(a)}
            style={{ flex: 1, height: 40, borderRadius: RADIUS.pill, borderWidth: 1, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', backgroundColor: mode === a ? t.accent : t.cardAlt, borderColor: mode === a ? t.accent : t.border }}>
            <Ionicons name={a === 'system' ? 'phone-portrait-outline' : a === 'dark' ? 'moon-outline' : 'sunny-outline'} size={14} color={mode === a ? t.accentText : t.text} />
            <Text style={{ color: mode === a ? t.accentText : t.text, fontWeight: '700', fontSize: 13, marginLeft: 6 }}>
              {a === 'system' ? 'Auto' : a === 'dark' ? 'Dark' : 'Light'}
            </Text>
          </Pressable>
        ))}
      </View>
    </Card>
  );
}

function KeyRow({
  label,
  stored,
  accent,
  dim,
  danger,
}: {
  label: string;
  stored: string;
  accent: string;
  dim: string;
  danger: string;
}) {
  return (
    <Row style={{ justifyContent: 'space-between', marginBottom: SPACE.xs }}>
      <Text style={{ color: dim, fontSize: 12, fontWeight: '700' }}>{label}</Text>
      <Text style={{ color: stored ? accent : danger, fontSize: 12, fontWeight: '600' }}>
        {maskKey(stored)}
      </Text>
    </Row>
  );
}

/** Opens the page where that key is created, so nobody has to go hunting for it. */
function KeyLink({ label, url }: { label: string; url: string }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={() => void Linking.openURL(url)}
      hitSlop={6}
      style={{ flexDirection: 'row', alignItems: 'center', marginTop: -SPACE.xs, marginBottom: SPACE.md }}>
      <Ionicons name="open-outline" size={13} color={t.accent} />
      <Text style={{ color: t.accent, fontSize: 12, fontWeight: '600', marginLeft: 4 }}>{label}</Text>
    </Pressable>
  );
}
