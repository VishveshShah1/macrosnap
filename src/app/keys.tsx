import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import Ionicons from '@expo/vector-icons/Ionicons';

import { checkClaudeKey, checkGeminiKey, checkUsdaKey, type KeyCheck } from '@/lib/keyCheck';
import { getAnthropicKey, getUsdaKey, getVisionModelId, setAnthropicKey, setGeminiKey, setUsdaKey, setVisionModelId } from '@/lib/settings';
import { RADIUS, SPACE, useTheme } from '@/lib/theme';
import { DEFAULT_MODEL_ID, getModelSpec, VISION_MODELS } from '@/lib/vision';

/**
 * Step-by-step setup for the AI keys, for people who have never seen an API
 * key: one action per screen, a button that opens the right page, and a check
 * that the key works before moving on. Free path (Google Gemini) or paid
 * (Claude), then the optional free USDA key.
 */

type Path = 'gemini' | 'claude';
type StepId = 'intro' | 'g-open' | 'g-create' | 'g-copy' | 'g-paste' | 'c-open' | 'c-credit' | 'c-key' | 'c-paste' | 'u-ask' | 'u-open' | 'u-paste' | 'done';

const FLOWS: Record<Path, StepId[]> = {
  gemini: ['g-open', 'g-create', 'g-copy', 'g-paste', 'u-ask', 'u-open', 'u-paste'],
  claude: ['c-open', 'c-credit', 'c-key', 'c-paste', 'u-ask', 'u-open', 'u-paste'],
};

const URLS = {
  gemini: 'https://aistudio.google.com/apikey',
  claudeConsole: 'https://platform.claude.com',
  claudeBilling: 'https://platform.claude.com/settings/billing',
  claudeKeys: 'https://platform.claude.com/settings/keys',
  usda: 'https://fdc.nal.usda.gov/api-key-signup/',
};

/** Info screens: what to do, and the button that opens the page to do it on. */
const INFO: Partial<Record<StepId, { icon: keyof typeof Ionicons.glyphMap; title: string; body: string; tap?: string; open?: { label: string; url: string } }>> = {
  'g-open': {
    icon: 'logo-google',
    title: 'Open Google AI Studio',
    body: 'Sign in with your Google account. If it asks you to accept the terms, accept them.',
    open: { label: 'Open Google AI Studio', url: URLS.gemini },
  },
  'g-create': {
    icon: 'add-circle-outline',
    title: 'Create a key',
    body: 'Tap the button that says Create API key. If a key is already listed, Google made one for you, so use that.',
    tap: 'Create API key',
  },
  'g-copy': {
    icon: 'copy-outline',
    title: 'Copy the key',
    body: 'Tap the copy button next to your key. Then come back here.',
    tap: 'Copy',
  },
  'c-open': {
    icon: 'person-add-outline',
    title: 'Make a Claude account',
    body: 'Open the Claude Console and sign up with your email. It’s Anthropic’s site for developers.',
    open: { label: 'Open the Claude Console', url: URLS.claudeConsole },
  },
  'c-credit': {
    icon: 'card-outline',
    title: 'Add a little credit',
    body: 'Go to Billing and buy credit. $5 covers a few hundred food photos; you only pay for what you use.',
    open: { label: 'Open Billing', url: URLS.claudeBilling },
  },
  'c-key': {
    icon: 'key-outline',
    title: 'Create and copy a key',
    body: 'On the API keys page, tap Create key, name it MacroSnap, and copy it. You only get to see it once.',
    tap: 'Create key',
    open: { label: 'Open API keys', url: URLS.claudeKeys },
  },
  'u-open': {
    icon: 'document-text-outline',
    title: 'Fill in the USDA form',
    body: 'Type your name and email and submit. Your key shows up right away, and a copy goes to your email.',
    open: { label: 'Open the USDA form', url: URLS.usda },
  },
};

const PASTE: Partial<Record<StepId, { kind: 'gemini' | 'claude' | 'usda'; title: string; placeholder: string }>> = {
  'g-paste': { kind: 'gemini', title: 'Paste your Gemini key', placeholder: 'Paste the key here' },
  'c-paste': { kind: 'claude', title: 'Paste your Claude key', placeholder: 'sk-ant-…' },
  'u-paste': { kind: 'usda', title: 'Paste your USDA key', placeholder: 'Paste the key here' },
};

async function openPage(url: string) {
  try {
    await WebBrowser.openBrowserAsync(url);
  } catch {
    await Linking.openURL(url);
  }
}

export default function KeySetupScreen() {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const [path, setPath] = useState<Path | null>(null);
  const [step, setStep] = useState<StepId>('intro');
  const [done, setDone] = useState<{ ai: Path | null; usda: boolean }>({ ai: null, usda: false });
  // A USDA key saved before counts on the last screen too.
  useEffect(() => {
    getUsdaKey().then((k) => {
      if (k && k !== 'DEMO_KEY') setDone((d) => ({ ...d, usda: true }));
    });
  }, []);

  const flow = path ? FLOWS[path] : [];
  const index = flow.indexOf(step);

  const leave = () => {
    if (from === 'onboarding' || !router.canGoBack()) router.replace('/(tabs)');
    else router.back();
  };
  const next = () => {
    if (index >= 0 && index < flow.length - 1) setStep(flow[index + 1]);
    else setStep('done');
  };
  const back = () => {
    if (step === 'done') setStep(flow[flow.length - 1] ?? 'intro');
    else if (index > 0) setStep(flow[index - 1]);
    else {
      setStep('intro');
      setPath(null);
    }
  };

  /** Saves a working key and points the photo scanner at a provider that has one. */
  const saved = async (kind: 'gemini' | 'claude' | 'usda', key: string) => {
    if (kind === 'usda') {
      await setUsdaKey(key);
      setDone((d) => ({ ...d, usda: true }));
      return;
    }
    const current = getModelSpec(await getVisionModelId());
    if (kind === 'gemini') {
      await setGeminiKey(key);
      if (current.provider !== 'google' && !(await getAnthropicKey())) {
        const gemini = VISION_MODELS.find((m) => m.provider === 'google');
        if (gemini) await setVisionModelId(gemini.id);
      }
    } else {
      await setAnthropicKey(key);
      if (current.provider !== 'anthropic') await setVisionModelId(DEFAULT_MODEL_ID);
    }
    setDone((d) => ({ ...d, ai: kind }));
  };

  const info = INFO[step];
  const paste = PASTE[step];

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.top, { paddingTop: insets.top + SPACE.sm }]}>
        {step !== 'intro' ? (
          <Pressable onPress={back} hitSlop={12} accessibilityLabel="Back">
            <Ionicons name="chevron-back" size={24} color={t.text} />
          </Pressable>
        ) : (
          <View style={{ width: 24 }} />
        )}
        <View style={styles.dots}>
          {flow.map((s, i) => (
            <View key={s} style={[styles.dot, { backgroundColor: i <= index || step === 'done' ? t.accent : t.cardAlt, width: i === index ? 22 : 8 }]} />
          ))}
        </View>
        {step !== 'done' && step !== 'intro' ? (
          <Pressable onPress={leave} hitSlop={12} accessibilityLabel="Set up later">
            <Text style={{ color: t.textDim, fontWeight: '700' }}>Later</Text>
          </Pressable>
        ) : (
          <View style={{ width: 40 }} />
        )}
      </View>

      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + SPACE.xl }]} keyboardShouldPersistTaps="handled">
        {step === 'intro' ? (
          <Intro
            onPick={(p) => {
              setPath(p);
              setStep(FLOWS[p][0]);
            }}
            onLater={leave}
          />
        ) : null}

        {info ? (
          <InfoStep
            key={step}
            {...info}
            onNext={next}
            nextLabel={info.open ? 'Done, next' : 'Next'}
          />
        ) : null}

        {step === 'u-ask' ? (
          <UsdaAsk onYes={next} onSkip={() => setStep('done')} />
        ) : null}

        {paste ? (
          <PasteStep
            key={step}
            {...paste}
            onSaved={async (key) => {
              await saved(paste.kind, key);
            }}
            onNext={next}
            onNeedCredit={() => setStep('c-credit')}
          />
        ) : null}

        {step === 'done' ? <Done ai={done.ai} usda={done.usda} onFinish={leave} /> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/* ------------------------------------------------------------- screens */

function Intro({ onPick, onLater }: { onPick: (p: Path) => void; onLater: () => void }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1 }}>
      <BigIcon name="sparkles" />
      <Text style={[styles.title, { color: t.text }]}>Turn on the AI</Text>
      <Text style={[styles.text, { color: t.textDim }]}>
        Photo scanning and the coach run on an AI key that belongs to you. It takes about two minutes, and there’s a free option.
      </Text>

      <Choice
        badge="FREE"
        badgeColour={t.accent}
        title="Google Gemini"
        line="No card needed. Good for everyday logging."
        recommended
        onPress={() => onPick('gemini')}
      />
      <Choice
        badge="PAID"
        badgeColour="#A78BFA"
        title="Claude"
        line="The most accurate. Pay as you go, about a cent or two per photo."
        onPress={() => onPick('claude')}
      />
      <View style={{ flex: 1, minHeight: SPACE.xl }} />
      <BigButton label="Not now" secondary onPress={onLater} />
    </View>
  );
}

function Choice({ badge, badgeColour, title, line, recommended, onPress }: { badge: string; badgeColour: string; title: string; line: string; recommended?: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${badge.toLowerCase()}`}
      style={({ pressed }) => [styles.choice, { backgroundColor: t.card, borderColor: recommended ? t.accent : t.border, opacity: pressed ? 0.85 : 1 }]}>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={[styles.badge, { backgroundColor: `${badgeColour}22` }]}>
            <Text style={{ color: badgeColour, fontSize: 11, fontWeight: '900', letterSpacing: 0.6 }}>{badge}</Text>
          </View>
          {recommended ? <Text style={{ color: t.textFaint, fontSize: 12, fontWeight: '700' }}>Start here</Text> : null}
        </View>
        <Text style={{ color: t.text, fontSize: 20, fontWeight: '800', marginTop: 8 }}>{title}</Text>
        <Text style={{ color: t.textDim, fontSize: 14, marginTop: 2, lineHeight: 20 }}>{line}</Text>
      </View>
      <Ionicons name="chevron-forward" size={22} color={t.textFaint} />
    </Pressable>
  );
}

function InfoStep({ icon, title, body, tap, open, onNext, nextLabel }: { icon: keyof typeof Ionicons.glyphMap; title: string; body: string; tap?: string; open?: { label: string; url: string }; onNext: () => void; nextLabel: string }) {
  const t = useTheme();
  const [opened, setOpened] = useState(false);
  return (
    <StepLayout
      actions={
        <>
          {open ? (
            <BigButton
              label={open.label}
              icon="open-outline"
              onPress={async () => {
                await openPage(open.url);
                setOpened(true);
              }}
            />
          ) : null}
          <BigButton label={nextLabel} secondary={!!open && !opened} onPress={onNext} />
        </>
      }>
      <BigIcon name={icon} />
      <Text style={[styles.title, { color: t.text }]}>{title}</Text>
      <Text style={[styles.text, { color: t.textDim }]}>{body}</Text>
      {tap ? (
        // What the button on that page looks like, so it's easy to spot.
        <View style={{ marginTop: SPACE.lg }}>
          <Text style={[styles.hint, { color: t.textFaint }]}>LOOK FOR THIS BUTTON</Text>
          <View style={[styles.fakeButton, { borderColor: t.accent, marginTop: SPACE.sm }]}>
            <Text style={{ color: t.text, fontWeight: '800', fontSize: 15 }}>{tap}</Text>
          </View>
        </View>
      ) : null}
    </StepLayout>
  );
}

function UsdaAsk({ onYes, onSkip }: { onYes: () => void; onSkip: () => void }) {
  const t = useTheme();
  return (
    <StepLayout
      actions={
        <>
          <BigButton label="Get the free USDA key" onPress={onYes} />
          <BigButton label="Skip" secondary onPress={onSkip} />
        </>
      }>
      <BigIcon name="nutrition-outline" />
      <Text style={[styles.title, { color: t.text }]}>One more free key?</Text>
      <Text style={[styles.text, { color: t.textDim }]}>
        It lets MacroSnap search millions of packaged foods online. Lab data for 7,800 everyday foods already works without it.
      </Text>
    </StepLayout>
  );
}

function PasteStep({ kind, title, placeholder, onSaved, onNext, onNeedCredit }: { kind: 'gemini' | 'claude' | 'usda'; title: string; placeholder: string; onSaved: (key: string) => Promise<void>; onNext: () => void; onNeedCredit: () => void }) {
  const t = useTheme();
  const [key, setKey] = useState('');
  const [state, setState] = useState<'idle' | 'checking' | 'ok'>('idle');
  const [result, setResult] = useState<KeyCheck | null>(null);

  // A key pasted earlier (e.g. coming back to this screen) shows as already saved.
  useEffect(() => {
    if (kind !== 'usda') return;
    getUsdaKey().then((k) => {
      if (k && k !== 'DEMO_KEY') setKey(k);
    });
  }, [kind]);

  const check = async () => {
    const trimmed = key.trim();
    if (!trimmed) return;
    setState('checking');
    setResult(null);
    const r = kind === 'gemini' ? await checkGeminiKey(trimmed) : kind === 'claude' ? await checkClaudeKey(trimmed) : await checkUsdaKey(trimmed);
    if (r.ok) {
      await onSaved(trimmed);
      setState('ok');
    } else {
      setState('idle');
    }
    setResult(r);
  };

  if (state === 'ok') {
    return (
      <StepLayout actions={<BigButton label="Next" onPress={onNext} />}>
        <BigIcon name="checkmark-circle" colour="#3DDC97" />
        <Text style={[styles.title, { color: t.text }]}>Key works</Text>
        <Text style={[styles.text, { color: t.textDim }]}>Saved securely on this device. Nobody else sees it.</Text>
      </StepLayout>
    );
  }

  return (
    <StepLayout
      actions={
        <>
          <BigButton label={state === 'checking' ? 'Checking…' : 'Check key'} loading={state === 'checking'} disabled={!key.trim()} onPress={check} />
          {result && !result.ok && result.needsCredit ? <BigButton label="Go back to Billing" secondary onPress={onNeedCredit} /> : null}
        </>
      }>
      <BigIcon name="clipboard-outline" />
      <Text style={[styles.title, { color: t.text }]}>{title}</Text>
      <Text style={[styles.text, { color: t.textDim }]}>
        {Platform.OS === 'web' ? 'Click the box and paste (Ctrl+V, or long-press on a phone).' : 'Press and hold the box, then tap Paste.'}
      </Text>
      <TextInput
        value={key}
        onChangeText={(v) => {
          setKey(v);
          setResult(null);
        }}
        placeholder={placeholder}
        placeholderTextColor={t.textFaint}
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        accessibilityLabel={title}
        style={[styles.keyInput, { color: t.text, backgroundColor: t.card, borderColor: result && !result.ok ? t.danger : t.border }]}
      />
      {result && !result.ok ? <Text style={{ color: t.danger, fontSize: 14, marginTop: SPACE.sm, lineHeight: 20 }}>{result.message}</Text> : null}
    </StepLayout>
  );
}

function Done({ ai, usda, onFinish }: { ai: Path | null; usda: boolean; onFinish: () => void }) {
  const t = useTheme();
  const row = (on: boolean, label: string, off: string) => (
    <View style={styles.doneRow} key={label}>
      <Ionicons name={on ? 'checkmark-circle' : 'remove-circle-outline'} size={22} color={on ? '#3DDC97' : t.textFaint} />
      <Text style={{ color: on ? t.text : t.textDim, fontSize: 16, marginLeft: 10, flex: 1 }}>{on ? label : off}</Text>
    </View>
  );
  return (
    <StepLayout actions={<BigButton label="Start using MacroSnap" onPress={onFinish} />}>
      <BigIcon name={ai ? 'rocket-outline' : 'time-outline'} colour={ai ? '#3DDC97' : undefined} />
      <Text style={[styles.title, { color: t.text }]}>{ai ? 'You’re all set' : 'Nearly there'}</Text>
      <Text style={[styles.text, { color: t.textDim }]}>
        {ai ? 'Take a photo of your next meal to try it.' : 'You can finish this any time from Settings.'}
      </Text>
      <View style={{ marginTop: SPACE.lg, gap: SPACE.sm }}>
        {row(!!ai, `Photo scanning with ${ai === 'claude' ? 'Claude' : 'Gemini'}`, 'Photo scanning (needs an AI key)')}
        {row(!!ai, 'AI coach and meal ideas', 'AI coach (needs an AI key)')}
        {row(usda, 'Packaged-food search', 'Packaged-food search: basic (add the USDA key later)')}
      </View>
    </StepLayout>
  );
}

/* --------------------------------------------------------------- parts */

/** Words at the top, the buttons at the bottom where a thumb reaches them. */
function StepLayout({ children, actions }: { children: React.ReactNode; actions: React.ReactNode }) {
  return (
    <View style={{ flex: 1 }}>
      <View>{children}</View>
      <View style={{ flex: 1, minHeight: SPACE.xl }} />
      <View>{actions}</View>
    </View>
  );
}

function BigIcon({ name, colour }: { name: keyof typeof Ionicons.glyphMap; colour?: string }) {
  const t = useTheme();
  const c = colour ?? t.accent;
  return (
    <View style={[styles.bigIcon, { backgroundColor: `${c}1F` }]}>
      <Ionicons name={name} size={40} color={c} />
    </View>
  );
}

function BigButton({ label, onPress, secondary, disabled, loading, icon }: { label: string; onPress: () => void; secondary?: boolean; disabled?: boolean; loading?: boolean; icon?: keyof typeof Ionicons.glyphMap }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.bigButton,
        {
          backgroundColor: secondary ? 'transparent' : t.accent,
          borderColor: secondary ? t.border : t.accent,
          opacity: disabled ? 0.4 : pressed ? 0.85 : 1,
        },
      ]}>
      {loading ? <ActivityIndicator color={secondary ? t.text : t.accentText} style={{ marginRight: 8 }} /> : null}
      {icon && !loading ? <Ionicons name={icon} size={18} color={secondary ? t.text : t.accentText} style={{ marginRight: 8 }} /> : null}
      <Text style={{ color: secondary ? t.text : t.accentText, fontWeight: '800', fontSize: 17 }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACE.lg, paddingBottom: SPACE.sm },
  dots: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  dot: { height: 8, borderRadius: 4 },
  body: { paddingHorizontal: SPACE.lg, paddingTop: SPACE.xl, flexGrow: 1 },
  bigIcon: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center', marginBottom: SPACE.lg },
  title: { fontSize: 30, fontWeight: '900', letterSpacing: -0.5 },
  text: { fontSize: 17, lineHeight: 25, marginTop: SPACE.sm },
  choice: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: RADIUS.lg, padding: SPACE.lg, marginTop: SPACE.md },
  badge: { borderRadius: RADIUS.pill, paddingHorizontal: 8, paddingVertical: 3 },
  hint: { fontSize: 11, fontWeight: '800', letterSpacing: 0.8 },
  fakeButton: { alignSelf: 'flex-start', borderWidth: 2, borderRadius: RADIUS.pill, paddingHorizontal: 18, paddingVertical: 10 },
  keyInput: { marginTop: SPACE.lg, borderWidth: 1.5, borderRadius: RADIUS.md, paddingHorizontal: SPACE.md, height: 56, fontSize: 16, fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }), minWidth: 0 },
  bigButton: { height: 56, borderRadius: RADIUS.pill, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', marginTop: SPACE.sm },
  doneRow: { flexDirection: 'row', alignItems: 'center' },
});
