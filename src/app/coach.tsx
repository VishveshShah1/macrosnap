import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Banner, Button, Card, Chip, H2, Muted, Row, Screen } from '@/components/kit';
import { MicButton, useVoiceInput, VoiceStatus } from '@/components/mic-button';
import { useDayTargets } from '@/hooks/use-day-targets';
import { scanMenu, suggestMeals, type MenuDish } from '@/lib/aiFeatures';
import { askCoach, buildContext, clearCoachHistory, getCoachHistory, suggestionOptions, type CoachMessage, type OptionSource } from '@/lib/coach';
import { useDataVersion } from '@/lib/dataVersion';
import { dayKey, guessCategory } from '@/lib/day';
import { getDayLog } from '@/lib/db';
import { prepareForVision } from '@/lib/image';
import { logFoods } from '@/lib/logging';
import { matchDescribedItems } from '@/lib/microMatch';
import { setPendingScan } from '@/lib/pending';
import { pickPhotoUri } from '@/lib/pickPhoto';
import { scaleItem, sumItems } from '@/lib/nutrition';
import { useApp } from '@/lib/store';
import { MACRO, RADIUS, SPACE, useTheme } from '@/lib/theme';
import type { FoodItem } from '@/lib/types';
import { describeApiError } from '@/lib/vision';
import { openVoice } from '@/lib/voiceMode';

type Tab = 'chat' | 'suggest' | 'menu';

/** AI coach, meal suggestions and restaurant menu scan — MyNetDiary's Premium Plus, on your own key. */
export default function CoachScreen() {
  const { profile } = useApp();
  const targets = useDayTargets(profile, dayKey());
  const [tab, setTab] = useState<Tab>('chat');
  const router = useRouter();
  // The "Ask AI" home-screen shortcut (macrosnap://coach?voice=1) opens voice mode, not this screen: clear the
  // param so it fires once, open the sheet, and leave this screen. When the app was already open the shortcut pushed
  // this screen on top, so go back to where they were (replacing would stack another Today each time); on a cold
  // start there is nothing to go back to, so Today replaces it.
  const { voice, tab: tabParam } = useLocalSearchParams<{ voice?: string; tab?: string }>();
  useEffect(() => {
    if (voice !== '1' || !profile) return;
    router.setParams({ voice: undefined });
    openVoice({ source: 'shortcut' });
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  }, [voice, profile, router]);
  // "Meal suggestions" / "scan a menu" by voice open /coach?tab=suggest or ?tab=menu.
  useEffect(() => {
    if (tabParam === 'chat' || tabParam === 'suggest' || tabParam === 'menu') setTab(tabParam);
  }, [tabParam]);

  if (!profile || !targets) {
    return (
      <Screen edges={[]}>
        <ActivityIndicator />
      </Screen>
    );
  }
  return (
    <Screen edges={[]}>
      <Row style={{ gap: SPACE.sm, marginBottom: SPACE.md }}>
        <Chip label="Coach" selected={tab === 'chat'} onPress={() => setTab('chat')} />
        <Chip label="Suggest meals" selected={tab === 'suggest'} onPress={() => setTab('suggest')} />
        <Chip label="Menu scan" selected={tab === 'menu'} onPress={() => setTab('menu')} />
      </Row>
      {tab === 'chat' ? <ChatTab profile={profile} targets={targets} /> : null}
      {tab === 'suggest' ? <SuggestTab profile={profile} targets={targets} /> : null}
      {tab === 'menu' ? <MenuTab targets={targets} /> : null}
    </Screen>
  );
}

type Props = { profile: NonNullable<ReturnType<typeof useApp>['profile']>; targets: NonNullable<ReturnType<typeof useDayTargets>> };

/* ------------------------------------------------------------------- chat */

const STARTERS = [
  'How am I doing today?',
  'What should I eat for dinner to hit my protein?',
  'Why is my weight not moving?',
  'Which vitamins am I low on and what foods fix it?',
];

function ChatTab({ profile, targets }: Props) {
  const t = useTheme();
  const [messages, setMessages] = useState<CoachMessage[]>([]);
  const [input, setInput] = useState('');
  const voice = useVoiceInput(input, setInput);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scroll = useRef<ScrollView>(null);

  // Bumped by the voice assistant after it changes data, so a voice "clear the coach chat" (or its Undo) shows here
  // under the sheet. Not while a question typed here is on its way: the reload would drop it from the screen, and the
  // answer brings the saved chat back anyway (then busy turns false and this reads it once more).
  const dataVersion = useDataVersion();
  useEffect(() => {
    // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
    if (dataVersion < 0) return;
    if (busy) return;
    let cancelled = false;
    void getCoachHistory().then((saved) => {
      if (!cancelled) setMessages(saved);
    });
    return () => {
      cancelled = true;
    };
  }, [dataVersion, busy]);

  const send = async (text: string) => {
    if (!text.trim() || busy) return;
    if (voice.listening) voice.stop();
    setBusy(true);
    setError(null);
    setMessages((m) => [...m, { role: 'user', text: text.trim(), at: Date.now() }]);
    setInput('');
    try {
      setMessages(await askCoach(profile, targets, text));
    } catch (e) {
      setError(describeApiError(e));
      setMessages(await getCoachHistory());
    } finally {
      setBusy(false);
      setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  return (
    <View>
      {messages.length === 0 ? (
        <Card style={{ marginBottom: SPACE.md }}>
          <H2>Ask your coach</H2>
          <Muted style={{ marginTop: 4 }}>
            It sees everything you&apos;ve logged — meals, vitamins, workouts, recovery, ranks, weight trend and health readings — plus your goals. Ask it anything or for feedback. Not medical advice.
          </Muted>
          <View style={{ marginTop: SPACE.md, gap: SPACE.sm }}>
            {STARTERS.map((s) => (
              <Pressable key={s} onPress={() => send(s)} style={{ padding: SPACE.sm, borderRadius: RADIUS.md, borderWidth: 1, borderColor: t.border }}>
                <Text style={{ color: t.text, fontSize: 13 }}>{s}</Text>
              </Pressable>
            ))}
          </View>
        </Card>
      ) : null}

      {messages.map((m) => (
        <View
          key={`${m.at}-${m.role}`}
          style={{
            alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
            maxWidth: '88%',
            backgroundColor: m.role === 'user' ? t.accent : t.card,
            borderColor: t.border,
            borderWidth: m.role === 'user' ? 0 : 1,
            borderRadius: RADIUS.lg,
            padding: SPACE.md,
            marginBottom: SPACE.sm,
          }}>
          <Text style={{ color: m.role === 'user' ? t.accentText : t.text, fontSize: 14, lineHeight: 20 }}>{m.text}</Text>
        </View>
      ))}
      {busy ? <ActivityIndicator color={t.accent} style={{ marginVertical: SPACE.md }} /> : null}
      {error ? <Banner tone="danger">{error}</Banner> : null}

      <Row style={{ marginTop: SPACE.md, gap: SPACE.sm, alignItems: 'flex-end' }}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Ask anything about your eating or training"
          placeholderTextColor={t.textFaint}
          multiline
          style={{ flex: 1, minWidth: 0, color: t.text, fontSize: 14, borderWidth: 1, borderColor: t.border, borderRadius: RADIUS.md, padding: SPACE.md, backgroundColor: t.card, maxHeight: 120 }}
        />
        <MicButton voice={voice} />
        <Pressable onPress={() => send(input)} disabled={!input.trim() || busy} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: input.trim() ? t.accent : t.cardAlt, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="arrow-up" size={20} color={input.trim() ? t.accentText : t.textFaint} />
        </Pressable>
      </Row>
      <VoiceStatus voice={voice} />
      {messages.length > 0 ? (
        <Pressable
          onPress={async () => {
            await clearCoachHistory();
            setMessages([]);
          }}
          style={{ marginTop: SPACE.md }}>
          <Text style={{ color: t.textFaint, fontSize: 12 }}>Clear conversation</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/* ---------------------------------------------------------------- suggest */

interface BuiltSuggestion {
  title: string;
  why: string;
  items: FoodItem[];
  ideas: string[];
}

function SuggestTab({ profile, targets }: Props) {
  const t = useTheme();
  const { refresh } = useApp();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [list, setList] = useState<BuiltSuggestion[] | null>(null);
  const [logged, setLogged] = useState<string | null>(null);

  const run = async () => {
    setBusy(true);
    setError(null);
    try {
      const options = await suggestionOptions();
      const context = await buildContext(profile, targets);
      const raw = await suggestMeals(context, [...options.values()].map((o) => o.option));
      setList(
        raw.map((s) => {
          const items: FoodItem[] = [];
          const ideas: string[] = [];
          for (const c of s.components) {
            const src: OptionSource | undefined = c.source === 'option' ? options.get(c.id) : undefined;
            if (!src) {
              ideas.push(c.id);
              continue;
            }
            const count = c.count > 0 ? c.count : 1;
            for (const it of src.items) items.push(count === 1 ? it : { ...scaleItem(it, count), name: `${count} × ${it.name}` });
          }
          return { title: s.title, why: s.why, items, ideas };
        }),
      );
    } catch (e) {
      setError(describeApiError(e));
    } finally {
      setBusy(false);
    }
  };

  const logIt = async (s: BuiltSuggestion) => {
    await logFoods(dayKey(), guessCategory(), s.title, s.items);
    await refresh();
    setLogged(s.title);
  };

  return (
    <View>
      <Muted style={{ marginBottom: SPACE.md }}>
        Ideas for the rest of today that fit what you have left, built from your saved meals, recipes and the menu
        library — so each one logs in a tap with real numbers.
      </Muted>
      <Button title={busy ? 'Thinking…' : list ? 'Suggest again' : 'Suggest meals'} onPress={run} loading={busy} />
      {error ? <Banner tone="danger">{error}</Banner> : null}
      {list?.map((s) => {
        const tot = sumItems(s.items);
        return (
          <Card key={s.title} style={{ marginTop: SPACE.md }}>
            <Text style={{ color: t.text, fontSize: 15, fontWeight: '700' }}>{s.title}</Text>
            <Text style={{ color: t.textDim, fontSize: 12, marginTop: 2 }}>{s.why}</Text>
            {s.items.map((it, i) => (
              <Text key={`${it.name}-${i}`} style={{ color: t.text, fontSize: 13, marginTop: 4 }}>
                • {it.name} — {Math.round(it.calories)} kcal, P {Math.round(it.protein_g)}
              </Text>
            ))}
            {s.ideas.map((idea) => (
              <Text key={idea} style={{ color: t.textFaint, fontSize: 12, marginTop: 4 }}>
                • {idea} (idea — log it yourself)
              </Text>
            ))}
            {s.items.length ? (
              <Row style={{ justifyContent: 'space-between', marginTop: SPACE.md }}>
                <Text style={{ color: MACRO.calories, fontWeight: '800' }}>
                  {Math.round(tot.calories)} kcal · P {Math.round(tot.protein_g)} · C {Math.round(tot.carbs_g)} · F {Math.round(tot.fat_g)}
                </Text>
                <Button title={logged === s.title ? 'Logged ✓' : 'Log it'} onPress={() => logIt(s)} disabled={logged === s.title} />
              </Row>
            ) : null}
          </Card>
        );
      })}
    </View>
  );
}

/* ------------------------------------------------------------------- menu */

function MenuTab({ targets }: { targets: Props['targets'] }) {
  const t = useTheme();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ restaurant: string; dishes: MenuDish[]; advice: string } | null>(null);

  const scan = async () => {
    if (busy) return;
    setError(null);
    const uri = await pickPhotoUri({ camera: true, hint: 'Fit the menu page in the frame' });
    if (!uri) return;
    setBusy(true);
    try {
      const log = await getDayLog(dayKey());
      const eaten = sumItems(log.entries.flatMap((e) => e.items));
      const left = `${Math.max(0, Math.round(targets.calories - eaten.calories))} kcal, protein ${Math.max(0, Math.round(targets.protein - eaten.protein_g))} g, carbs ${Math.max(0, Math.round(targets.carbs - eaten.carbs_g))} g, fat ${Math.max(0, Math.round(targets.fat - eaten.fat_g))} g`;
      const prepared = await prepareForVision(uri);
      setResult(await scanMenu(prepared.base64, left));
    } catch (e) {
      setError(describeApiError(e));
    } finally {
      setBusy(false);
    }
  };

  const logDish = async (d: MenuDish) => {
    const [item] = await matchDescribedItems([
      {
        name: d.name,
        estimated_grams: 350,
        calories: d.calories,
        protein_g: d.protein_g,
        carbs_g: d.carbs_g,
        fat_g: d.fat_g,
        processing: 'processed',
        refined_carbs: false,
        usda_query: d.usda_query,
      },
    ]);
    // Keep the menu's calories: the grams are a guess, so database macros would be too.
    const restored: FoodItem = { ...item, calories: d.calories, protein_g: d.protein_g, carbs_g: d.carbs_g, fat_g: d.fat_g, macrosFromUsda: undefined };
    setPendingScan({
      title: d.name,
      items: [restored],
      photoUri: null,
      confidence: 0.5,
      source: 'ai',
      category: guessCategory(),
      warnings: [],
      notes: `Estimated from the menu${result?.restaurant ? ` at ${result.restaurant}` : ''}. ${d.tweak ? `Tip: ${d.tweak}` : ''}`.trim(),
      day: dayKey(),
    });
    router.push('/review');
  };

  const fitColour = (f: MenuDish['fit']) => (f === 'great' ? t.accent : f === 'ok' ? MACRO.fat : t.danger);
  return (
    <View>
      <Muted style={{ marginBottom: SPACE.md }}>
        At a restaurant? Photograph the menu and get the dishes that fit what you have left today, best first.
      </Muted>
      <Button title={busy ? 'Reading the menu…' : 'Scan a menu'} onPress={scan} loading={busy} />
      {error ? <Banner tone="danger">{error}</Banner> : null}
      {result ? (
        <View style={{ marginTop: SPACE.md }}>
          {result.advice ? <Banner tone="info">{result.advice}</Banner> : null}
          {result.dishes.map((d) => (
            <Card key={d.name} onPress={() => logDish(d)} style={{ marginBottom: SPACE.sm }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={{ color: t.text, fontSize: 15, fontWeight: '700', flex: 1 }}>{d.name}</Text>
                <Text style={{ color: fitColour(d.fit), fontSize: 11, fontWeight: '800', marginLeft: SPACE.sm }}>{d.fit.toUpperCase()}</Text>
              </Row>
              <Text style={{ color: t.textDim, fontSize: 12, marginTop: 2 }}>
                ~{Math.round(d.calories)} kcal · P {Math.round(d.protein_g)} · C {Math.round(d.carbs_g)} · F {Math.round(d.fat_g)}
              </Text>
              <Text style={{ color: t.textDim, fontSize: 12, marginTop: 4 }}>{d.reason}</Text>
              {d.tweak ? <Text style={{ color: t.accent, fontSize: 12, marginTop: 2 }}>Tip: {d.tweak}</Text> : null}
              <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 4 }}>Tap to review and log</Text>
            </Card>
          ))}
        </View>
      ) : null}
    </View>
  );
}
