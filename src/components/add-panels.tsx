import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Banner, Button, Card, Muted, Row } from '@/components/kit';
import { describeMeal, importRecipe, readNutritionLabel } from '@/lib/aiFeatures';
import { useDataVersion } from '@/lib/dataVersion';
import { addDays, prettyDay } from '@/lib/day';
import { prepareForVision } from '@/lib/image';
import { copyMeals, getRecentFoods, logFoods, type RecentFood } from '@/lib/logging';
import { setPendingRecipe, setPendingScan } from '@/lib/pending';
import { pickPhotoUri } from '@/lib/pickPhoto';
import { RADIUS, SPACE, useTheme } from '@/lib/theme';
import type { MealCategory } from '@/lib/types';
import { describeApiError } from '@/lib/vision';
import { MicButton, useVoiceInput, VoiceStatus } from '@/components/mic-button';

/* ---------------------------------------------------------------- describe */

/**
 * Type (or dictate with the keyboard's microphone) what you ate. The model
 * splits it into foods with grams; each is matched to USDA for macros and
 * micros; the result lands on the review card like any scan.
 */
export function DescribePanel({ category, day }: { category: MealCategory; day: string }) {
  const t = useTheme();
  const router = useRouter();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const voice = useVoiceInput(text, setText);

  const go = async () => {
    if (!text.trim() || busy) return;
    if (voice.listening) voice.stop();
    setBusy(true);
    setError(null);
    try {
      const { result, warnings } = await describeMeal(text);
      if (result.items.length === 0) throw new Error(result.notes || 'No foods found in that description.');
      setPendingScan({
        title: result.dish_name,
        items: result.items,
        photoUri: null,
        confidence: result.confidence,
        source: 'ai',
        category,
        warnings,
        notes: result.notes,
        day,
      });
      setText('');
      router.push('/review');
    } catch (e) {
      setError(describeApiError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View>
      <Muted style={{ marginBottom: SPACE.sm }}>
        {voice.supported
          ? 'Describe it like you would to a friend, amounts and all. Tap the mic to say it instead of typing.'
          : 'Describe it like you would to a friend, amounts and all. Tap the microphone on your keyboard to say it instead of typing.'}
      </Muted>
      <View>
      <TextInput
        value={text}
        onChangeText={setText}
        multiline
        placeholder="e.g. 3 scrambled eggs, 2 slices of whole wheat toast with butter, and a medium double double"
        placeholderTextColor={t.textFaint}
        style={{
          minHeight: 110,
          color: t.text,
          fontSize: 15,
          lineHeight: 21,
          padding: SPACE.md,
          borderWidth: 1,
          borderColor: t.border,
          borderRadius: RADIUS.md,
          backgroundColor: t.card,
          textAlignVertical: 'top',
          minWidth: 0,
          paddingRight: voice.supported ? 58 : SPACE.md,
        }}
      />
      <MicButton voice={voice} style={{ position: 'absolute', right: 8, bottom: 8 }} />
      </View>
      <VoiceStatus voice={voice} />
      {error ? <Banner tone="danger">{error}</Banner> : null}
      <Button title={busy ? 'Working it out…' : 'Log this'} onPress={go} loading={busy} disabled={!text.trim()} style={{ marginTop: SPACE.md }} />
      <Text style={{ color: t.textFaint, fontSize: 11, marginTop: SPACE.sm, lineHeight: 16 }}>
        Uses your AI key from Settings. Foods it recognises are matched to USDA lab data for calories, macros and
        vitamins; you check everything on the next screen before it is logged.
      </Text>
    </View>
  );
}

/* ------------------------------------------------------------------ label */

/** Photograph a Nutrition Facts panel; the model transcribes it exactly. */
export function LabelPanel({ category, day }: { category: MealCategory; day: string }) {
  const t = useTheme();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const go = async () => {
    if (busy) return;
    setError(null);
    const uri = await pickPhotoUri({ camera: true, hint: 'Fill the frame with the Nutrition Facts panel' });
    if (!uri) return;
    setBusy(true);
    try {
      const prepared = await prepareForVision(uri);
      const label = await readNutritionLabel(prepared.base64);
      setPendingScan({
        title: label.item.name,
        items: [label.item],
        photoUri: null,
        confidence: null,
        source: 'barcode',
        category,
        warnings: [],
        notes: `Per serving as printed: ${label.servingDescription}. ${label.notes}`.trim(),
        day,
      });
      router.push('/review');
    } catch (e) {
      setError(describeApiError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View>
      <Pressable
        onPress={go}
        style={{ height: 170, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: t.border, backgroundColor: t.cardAlt, alignItems: 'center', justifyContent: 'center', padding: SPACE.lg, marginBottom: SPACE.md }}>
        {busy ? <ActivityIndicator color={t.accent} /> : <Ionicons name="document-text-outline" size={34} color={t.accent} />}
        <Text style={{ color: t.text, fontSize: 15, fontWeight: '700', marginTop: SPACE.sm }}>
          {busy ? 'Reading the label…' : 'Photograph a nutrition label'}
        </Text>
        <Text style={{ color: t.textDim, fontSize: 12, marginTop: 4, textAlign: 'center' }}>
          For products with no barcode match. Values are copied exactly as printed — nothing is guessed.
        </Text>
      </Pressable>
      {error ? <Banner tone="danger">{error}</Banner> : null}
      <Muted>
        Tip: after it is read, tick &quot;keep as a reusable meal&quot; on the next screen to save it as a custom food.
      </Muted>
    </View>
  );
}

/* ----------------------------------------------------------------- recent */

/** Foods you logged recently, one tap to log again, plus copying a whole day. */
export function RecentPanel({ category, day, onLogged }: { category: MealCategory; day: string; onLogged: () => Promise<void> }) {
  const t = useTheme();
  const [foods, setFoods] = useState<RecentFood[] | null>(null);
  const [justLogged, setJustLogged] = useState<string | null>(null);
  const [copyNote, setCopyNote] = useState<string | null>(null);
  // Bumped by the voice assistant after it changes data (a food re-logged or deleted by voice under the Add sheet).
  const dataVersion = useDataVersion();

  const load = useCallback(() => {
    // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
    if (dataVersion < 0) return;
    getRecentFoods().then(setFoods);
  }, [dataVersion]);
  // Load on first render as well as on focus: switching to this tab does not refocus the screen.
  useEffect(load, [load]);
  useFocusEffect(load);

  const logOne = async (f: RecentFood) => {
    await logFoods(day, category, f.item.name, [f.item]);
    await onLogged();
    const key = `${f.item.name}|${f.item.estimated_grams}`;
    setJustLogged(key);
    setTimeout(() => setJustLogged((k) => (k === key ? null : k)), 1600);
  };

  const copyYesterday = async () => {
    const from = addDays(day, -1);
    const n = await copyMeals(from, day);
    await onLogged();
    setCopyNote(n ? `Copied ${n} meal${n === 1 ? '' : 's'} from ${prettyDay(from).toLowerCase()}.` : `Nothing was logged ${prettyDay(from).toLowerCase()}.`);
  };

  return (
    <View>
      <Button title={`Copy all of ${prettyDay(addDays(day, -1)).toLowerCase()}'s meals`} variant="secondary" onPress={copyYesterday} />
      {copyNote ? <Text style={{ color: t.accent, fontSize: 12, marginTop: SPACE.sm }}>{copyNote}</Text> : null}
      <View style={{ height: SPACE.lg }} />
      {foods === null ? <ActivityIndicator color={t.accent} /> : null}
      {foods?.length === 0 ? <Muted>Foods you log show up here for one-tap re-logging.</Muted> : null}
      {foods?.map((f) => {
        const key = `${f.item.name}|${f.item.estimated_grams}`;
        const logged = justLogged === key;
        return (
          <Card key={key} onPress={() => logOne(f)} style={{ marginBottom: SPACE.sm, padding: SPACE.md }}>
            <Row>
              <View style={{ flex: 1 }}>
                <Text style={{ color: t.text, fontWeight: '700', fontSize: 14 }} numberOfLines={1}>
                  {f.item.name}
                </Text>
                <Text style={{ color: t.textDim, fontSize: 12, marginTop: 2 }}>
                  {Math.round(f.item.estimated_grams)} g · {Math.round(f.item.calories)} kcal · P {Math.round(f.item.protein_g)}
                  {f.timesLogged > 1 ? ` · logged ${f.timesLogged}×` : ''}
                </Text>
              </View>
              <Ionicons name={logged ? 'checkmark-circle' : 'add-circle-outline'} size={24} color={t.accent} />
            </Row>
          </Card>
        );
      })}
    </View>
  );
}

/* --------------------------------------------------------- recipe import */

/**
 * Paste a recipe (from a website, a message, anywhere) or photograph a
 * cookbook page. The model lists the ingredients in grams; each is matched to
 * USDA; the builder opens pre-filled so you can check it before saving.
 */
export function RecipeImport() {
  const t = useTheme();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (photo: boolean) => {
    if (busy) return;
    setError(null);
    let photoBase64: string | undefined;
    if (photo) {
      const uri = await pickPhotoUri({ camera: true, hint: 'Fit the whole recipe in the frame' });
      if (!uri) return;
      setBusy(true);
      photoBase64 = (await prepareForVision(uri)).base64;
    } else {
      if (!text.trim()) return;
      setBusy(true);
    }
    try {
      const r = await importRecipe({ text, photoBase64 });
      if (!r.items.length) throw new Error(r.notes || 'No ingredients found.');
      setPendingRecipe(r);
      setText('');
      setOpen(false);
      router.push({ pathname: '/builder', params: { kind: 'recipe' } });
    } catch (e) {
      setError(describeApiError(e));
    } finally {
      setBusy(false);
    }
  };

  if (!open) {
    return <Button title="Import a recipe" variant="secondary" onPress={() => setOpen(true)} style={{ marginBottom: SPACE.lg }} />;
  }
  return (
    <Card style={{ marginBottom: SPACE.lg }}>
      <Text style={{ color: t.text, fontWeight: '700', fontSize: 15 }}>Import a recipe</Text>
      <Muted style={{ marginTop: 2, marginBottom: SPACE.sm }}>
        Copy a recipe from any website or message and paste it here, ingredients and all.
      </Muted>
      <TextInput
        value={text}
        onChangeText={setText}
        multiline
        placeholder="Paste the recipe…"
        placeholderTextColor={t.textFaint}
        style={{ minHeight: 120, color: t.text, fontSize: 14, padding: SPACE.md, borderWidth: 1, borderColor: t.border, borderRadius: RADIUS.md, backgroundColor: t.cardAlt, textAlignVertical: 'top', minWidth: 0 }}
      />
      {error ? <Banner tone="danger">{error}</Banner> : null}
      <Row style={{ gap: SPACE.sm, marginTop: SPACE.md }}>
        <Button title={busy ? 'Reading…' : 'Import text'} onPress={() => run(false)} loading={busy} disabled={!text.trim()} style={{ flex: 1 }} />
        <Button title="From a photo" variant="secondary" onPress={() => run(true)} style={{ flex: 1 }} />
      </Row>
      <Pressable onPress={() => setOpen(false)} style={{ marginTop: SPACE.sm }}>
        <Text style={{ color: t.textDim, fontSize: 12 }}>Cancel</Text>
      </Pressable>
    </Card>
  );
}
