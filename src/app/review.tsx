import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';

import { Banner, Button, Card, H2, Muted, Row, Screen } from '@/components/kit';
import { MACRO, MICRO, RADIUS, SPACE, useTheme } from '@/lib/theme';
import { clearPendingScan, getPendingScan } from '@/lib/pending';
import { timestampForDay } from '@/lib/logging';
import { addDays, dayKey, prettyDay } from '@/lib/day';
import { addMeal, getMealById, saveMeal, updateMeal } from '@/lib/db';
import { dietQualityWarnings, type Warning } from '@/lib/guards';
import { scaleItem, sumItems } from '@/lib/nutrition';
import { attachFood, detachFood, resolveWithIndex, withDatabaseMacros } from '@/lib/microMatch';
import { loadNutrientDb, type DbFood } from '@/lib/nutrientDb';
import { OilChoice } from '@/components/oil-choice';
import { changeOil, recipeById, recipeFood } from '@/lib/indianFood';
import type { OilLevel } from '@/data/indianDishes';
import { MicroMatch } from '@/components/micro-match';
import { MicButton, useVoiceInput, VoiceStatus } from '@/components/mic-button';
import { fixAnalysis } from '@/lib/aiFeatures';
import { prepareForVision } from '@/lib/image';
import { describeApiError } from '@/lib/vision';
import { useApp } from '@/lib/store';
import { CATEGORY_LABEL, MEAL_CATEGORIES, type FoodItem, type MealCategory } from '@/lib/types';

/**
 * One editable ingredient row. `uid` is a stable identity for React, `baseline`
 * is the untouched original used to rescale macros when grams change, and
 * `gramsText` is the raw text so the field can hold a partial number.
 */
interface Row {
  uid: string;
  item: FoodItem;
  baseline: FoodItem;
  gramsText: string;
}

let uidCounter = 0;

function makeRows(items: FoodItem[]): Row[] {
  return items.map((item) => ({
    uid: `row-${uidCounter++}`,
    item,
    baseline: item,
    gramsText: String(item.indian ? item.estimated_grams : Math.round(item.estimated_grams)),
  }));
}

export default function ReviewScreen() {
  const t = useTheme();
  const router = useRouter();
  const { refresh } = useApp();
  const params = useLocalSearchParams<{ editId?: string }>();
  const editId = params.editId ? parseInt(params.editId, 10) : null;
  const isEditing = editId !== null && Number.isFinite(editId);

  const pending = isEditing ? null : getPendingScan();

  const [title, setTitle] = useState(pending?.title ?? '');
  const [category, setCategory] = useState<MealCategory>(pending?.category ?? 'snack');
  const [rows, setRows] = useState<Row[]>(() => makeRows(pending?.items ?? []));
  const [photoUri, setPhotoUri] = useState<string | null>(pending?.photoUri ?? null);
  const [confidence, setConfidence] = useState<number | null>(pending?.confidence ?? null);
  const [notes, setNotes] = useState<string | undefined>(pending?.notes);
  const [scanWarnings, setScanWarnings] = useState<Warning[]>(pending?.warnings ?? []);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  // When the food was eaten. Only written if touched, so a new scan still
  // gets the moment it was saved rather than the moment this screen opened.
  const [when, setWhen] = useState(() => (pending?.day ? timestampForDay(pending.day) : Date.now()));
  const [whenTouched, setWhenTouched] = useState(false);
  // "Fix this": tell the AI what it got wrong and it estimates the meal again.
  const [fixText, setFixText] = useState('');
  const [fixing, setFixing] = useState(false);
  const [fixNote, setFixNote] = useState<{ text: string; error?: boolean } | null>(null);
  const fixVoice = useVoiceInput(fixText, setFixText, undefined, true);
  const canFix = !isEditing && pending?.source === 'ai';

  // Editing an existing entry reuses this whole screen rather than a second one.
  useEffect(() => {
    if (!isEditing || editId === null) return;
    (async () => {
      const meal = await getMealById(editId);
      if (meal) {
        setTitle(meal.title);
        setCategory(meal.category);
        setRows(makeRows(meal.items));
        setPhotoUri(meal.photoUri);
        setConfidence(meal.confidence);
        setWhen(meal.timestamp);
        setScanWarnings([]);
      }
      setLoading(false);
    })();
  }, [isEditing, editId]);

  // Look up vitamins and minerals for every food that has a USDA hint, so the
  // card can show where they come from before anything is saved. Runs again
  // after a "fix this" brings new items.
  const [resolveTick, setResolveTick] = useState(0);
  useEffect(() => {
    if (loading) return;
    let cancelled = false;
    loadNutrientDb()
      .then((index) => {
        if (cancelled) return;
        setRows((prev) =>
          prev.map((r) =>
            r.item.microSource
              ? r
              : { ...r, item: resolveWithIndex(index, r.item), baseline: resolveWithIndex(index, r.baseline) },
          ),
        );
      })
      .catch(() => {
        // Without the database the card still works; foods just show no data.
      });
    return () => {
      cancelled = true;
    };
  }, [loading, resolveTick]);

  const items = useMemo(() => rows.map((r) => r.item), [rows]);
  const totals = useMemo(() => sumItems(items), [items]);
  // Recomputed live, so removing the doughnut clears its warning immediately.
  const qualityWarnings = useMemo(() => dietQualityWarnings(items), [items]);

  if (loading) {
    return (
      <Screen>
        <ActivityIndicator color={t.accent} />
      </Screen>
    );
  }

  if (!pending && !isEditing) {
    return (
      <Screen>
        <Muted>Nothing to review. Take a photo first.</Muted>
        <Button title="Back" variant="secondary" onPress={() => router.back()} style={{ marginTop: SPACE.lg }} />
      </Screen>
    );
  }

  /**
   * Re-scaling on gram edits is the single highest-value correction: portion is
   * where vision models are weakest, and the macro ratios they infer are usually
   * sound even when the mass is not.
   *
   * The typed text is held separately from the number so the field can be empty
   * or half-typed without the value snapping back to 0 under the cursor.
   */
  const setGrams = (uid: string, raw: string) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.uid !== uid) return row;
        const grams = parseFloat(raw);
        if (!Number.isFinite(grams) || !row.baseline.estimated_grams) {
          return { ...row, gramsText: raw };
        }
        const meta = row.baseline.indian;
        const recipe = meta && recipeById.get(meta.id);
        if (recipe && meta) {
          const item = { ...recipeFood(recipe, grams, meta.level, true), name: row.item.name };
          return { ...row, gramsText: raw, item };
        }
        const factor = grams / row.baseline.estimated_grams;
        // scaleItem rescales micronutrients too; they used to stay at the
        // original portion while the macros moved.
        return {
          ...row,
          gramsText: raw,
          item: { ...scaleItem(row.baseline, factor), name: row.item.name, estimated_grams: grams },
        };
      }),
    );
  };

  const setOil = (uid: string, level: OilLevel) => {
    setRows(prev => prev.map(row => {
      if (row.uid !== uid || !row.item.indian) return row;
      const item = changeOil(row.item, level);
      return { ...row, item, baseline: item, gramsText: String(item.estimated_grams) };
    }));
  };

  const setName = (uid: string, name: string) => {
    setRows((prev) =>
      prev.map((row) => (row.uid === uid ? { ...row, item: { ...row.item, name } } : row)),
    );
  };

  /** Pins a USDA food to one row. Photo scans also take the database potassium. */
  const pickMatch = (uid: string, food: DbFood) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.uid !== uid) return row;
        const opts = { replacePotassium: !!row.item.usda_query };
        // Described foods take their macros from the match too, so re-picking updates them.
        const apply = (it: FoodItem) => {
          const attached = attachFood(it, food, opts);
          return it.macrosFromUsda ? withDatabaseMacros(attached, food) : attached;
        };
        return { ...row, item: apply(row.item), baseline: apply(row.baseline) };
      }),
    );
  };

  const clearMatch = (uid: string) => {
    setRows((prev) =>
      prev.map((row) => (row.uid === uid ? { ...row, item: detachFood(row.item), baseline: detachFood(row.baseline) } : row)),
    );
  };

  const removeItem = (uid: string) => {
    setRows((prev) => prev.filter((row) => row.uid !== uid));
  };

  const runFix = async () => {
    if (!fixText.trim() || fixing) return;
    if (fixVoice.listening) fixVoice.stop();
    setFixing(true);
    setFixNote(null);
    try {
      const photoBase64 = photoUri ? (await prepareForVision(photoUri)).base64 : undefined;
      const { result, warnings } = await fixAnalysis({ title, items, correction: fixText, photoBase64 });
      if (result.items.length === 0) throw new Error(result.notes || 'The AI returned no foods. Try wording the correction differently.');
      setTitle(result.dish_name);
      setRows(makeRows(result.items));
      setConfidence(result.confidence);
      setNotes(result.notes);
      setScanWarnings(warnings);
      setFixText('');
      setFixNote({ text: 'Updated with your correction. Check it, then save.' });
      setResolveTick((n) => n + 1);
    } catch (e) {
      setFixNote({ text: describeApiError(e), error: true });
    } finally {
      setFixing(false);
    }
  };

  const save = async (alsoSaveAsMeal: boolean) => {
    if (items.length === 0) return;
    setSaving(true);
    try {
      if (isEditing && editId !== null) {
        await updateMeal(editId, { category, title: title.trim() || 'Meal', items, timestamp: whenTouched ? when : undefined });
      } else {
        await addMeal({
          category,
          title: title.trim() || 'Meal',
          items,
          photoUri,
          source: pending?.source ?? 'manual',
          confidence,
          // Past or future days come from the Add screen's day picker.
          timestamp: whenTouched ? when : pending?.day ? timestampForDay(pending.day) : undefined,
        });
      }
      if (alsoSaveAsMeal) await saveMeal(title.trim() || 'Meal', items, category);
      clearPendingScan();
      await refresh();
      if (router.canDismiss()) router.dismissAll();
      router.replace('/(tabs)');
    } finally {
      setSaving(false);
    }
  };

  const errors = [...scanWarnings, ...qualityWarnings].filter((w) => w.level === 'error');
  const warns = [...scanWarnings, ...qualityWarnings].filter((w) => w.level === 'warn');
  const confidencePct = confidence != null ? Math.round(confidence * 100) : null;

  return (
    <Screen edges={[]}>
      {photoUri ? (
        <Image source={{ uri: photoUri }} style={styles.hero} contentFit="cover" transition={150} />
      ) : null}

      {isEditing ? (
        <Banner tone="info">Editing a saved entry. Changes replace the original.</Banner>
      ) : null}

      {errors.map((w, i) => (
        <Banner key={`e${i}`} tone="danger">
          {w.message}
        </Banner>
      ))}
      {warns.map((w, i) => (
        <Banner key={`w${i}`} tone="warn">
          {w.message}
        </Banner>
      ))}

      <Card style={{ marginBottom: SPACE.md }}>
        <Text style={[styles.label, { color: t.textDim }]}>MEAL NAME</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          style={[styles.titleInput, { color: t.text, borderBottomColor: t.border }]}
          placeholder="Name this meal"
          placeholderTextColor={t.textFaint}
        />

        <Text style={[styles.label, { color: t.textDim, marginTop: SPACE.lg }]}>MEAL</Text>
        <Row style={{ flexWrap: 'wrap', marginTop: SPACE.sm }}>
          {MEAL_CATEGORIES.map((c) => (
            <Pressable
              key={c}
              onPress={() => setCategory(c)}
              style={[
                styles.catChip,
                {
                  backgroundColor: category === c ? t.accent : t.cardAlt,
                  borderColor: category === c ? t.accent : t.border,
                },
              ]}>
              <Text
                style={{
                  color: category === c ? t.accentText : t.text,
                  fontWeight: '600',
                  fontSize: 13,
                }}>
                {CATEGORY_LABEL[c]}
              </Text>
            </Pressable>
          ))}
        </Row>

        <Text style={[styles.label, { color: t.textDim, marginTop: SPACE.md }]}>WHEN</Text>
        <WhenPicker
          value={when}
          onChange={(ts) => {
            setWhen(ts);
            setWhenTouched(true);
          }}
        />
      </Card>

      <Card style={{ marginBottom: SPACE.md }}>
        <Row style={{ justifyContent: 'space-between', marginBottom: SPACE.md }}>
          <H2>Totals</H2>
          {confidencePct != null ? (
            <Text
              style={{
                color: confidencePct >= 70 ? t.accent : confidencePct >= 50 ? t.warn : t.danger,
                fontSize: 12,
                fontWeight: '700',
              }}>
              {confidencePct}% confidence
            </Text>
          ) : null}
        </Row>
        <Row style={{ justifyContent: 'space-between' }}>
          <Metric label="kcal" value={Math.round(totals.calories)} color={MACRO.calories} />
          <Metric label="protein" value={Math.round(totals.protein_g)} color={MACRO.protein} suffix="g" />
          <Metric label="carbs" value={Math.round(totals.carbs_g)} color={MACRO.carbs} suffix="g" />
          <Metric label="fat" value={Math.round(totals.fat_g)} color={MACRO.fat} suffix="g" />
        </Row>
        <Row style={{ justifyContent: 'space-between', marginTop: SPACE.md, paddingTop: SPACE.md, borderTopWidth: 1, borderTopColor: t.border }}>
          <Metric label="sugar" value={Math.round(totals.sugar_g)} color={MICRO.sugar} suffix="g" />
          <Metric label="sodium" value={Math.round(totals.sodium_mg)} color={MICRO.sodium} suffix="mg" />
          <Metric label="potassium" value={Math.round(totals.potassium_mg)} color={MICRO.potassium} suffix="mg" />
        </Row>
      </Card>

      <H2>Items</H2>
      <Muted>Adjust the grams and everything rescales with it.</Muted>

      <View style={{ marginTop: SPACE.md }}>
        {rows.map(({ uid, item, gramsText }) => (
          // Key must not depend on the text being edited, or every keystroke
          // remounts the input and steals focus.
          <Card key={uid} style={{ marginBottom: SPACE.sm, padding: SPACE.md }}>
            <Row style={{ alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}>
                <Row>
                  <TextInput
                    value={item.name}
                    onChangeText={(v) => setName(uid, v)}
                    style={{ color: t.text, fontWeight: '700', fontSize: 15, padding: 0, flex: 1 }}
                  />
                  {item.processing === 'ultra_processed' ? (
                    <View style={[styles.tag, { borderColor: t.warn }]}>
                      <Text style={{ color: t.warn, fontSize: 9, fontWeight: '800' }}>ULTRA</Text>
                    </View>
                  ) : null}
                </Row>
                <Text style={{ color: t.textDim, fontSize: 12, marginTop: 4 }}>
                  {Math.round(item.calories)} kcal · P {item.protein_g} · C {item.carbs_g} · F {item.fat_g}
                </Text>
                {(item.sugar_g ?? 0) > 0 || (item.sodium_mg ?? 0) > 0 ? (
                  <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 2 }}>
                    sugar {Math.round(item.sugar_g ?? 0)}g · sodium {Math.round(item.sodium_mg ?? 0)}mg ·
                    potassium {Math.round(item.potassium_mg ?? 0)}mg
                  </Text>
                ) : null}
                {item.indian ? <Text style={{ color: t.textDim, fontSize: 12, marginTop: 5 }}>
                  USDA recipe estimate
                </Text> : <MicroMatch item={item} onPick={(food) => pickMatch(uid, food)} onClear={() => clearMatch(uid)} />}
              </View>

              <View style={[styles.gramsBox, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
                <TextInput
                  value={gramsText}
                  onChangeText={(v) => setGrams(uid, v)}
                  keyboardType="numeric"
                  selectTextOnFocus
                  // A fixed width: a browser <input> otherwise claims ~20 characters and
                  // squeezes the food name and its USDA match off the card.
                  style={{ color: t.text, fontWeight: '700', fontSize: 14, width: 48, textAlign: 'right', padding: 0 }}
                />
                <Text style={{ color: t.textFaint, fontSize: 12, marginLeft: 2 }}>g</Text>
              </View>

              <Pressable onPress={() => removeItem(uid)} hitSlop={10} style={{ marginLeft: SPACE.sm, paddingTop: 2 }}>
                <Ionicons name="trash-outline" size={16} color={t.textFaint} />
              </Pressable>
            </Row>
            {item.indian?.level ? (
              <View style={{ marginTop: SPACE.md }}>
                <Muted>Cooking fat · {item.indian.weighed ? 'keeps the weight fixed' : 'keeps the base serving fixed'}</Muted>
                <OilChoice level={item.indian.level} choose={level => setOil(uid, level)} />
              </View>
            ) : null}
            {item.indian && recipeById.get(item.indian.id)?.estimated ? (
              <Text style={{ color: t.textDim, fontSize: 12, lineHeight: 17, marginTop: SPACE.sm }}>
                {recipeById.get(item.indian.id)?.estimated}
              </Text>
            ) : null}
          </Card>
        ))}
      </View>

      {canFix ? (
        <Card style={{ marginTop: SPACE.sm }}>
          <Text style={[styles.label, { color: t.textDim }]}>SOMETHING WRONG? TELL THE AI</Text>
          <Row style={{ marginTop: SPACE.sm, gap: SPACE.sm, alignItems: 'flex-end' }}>
            <TextInput
              value={fixText}
              onChangeText={setFixText}
              multiline
              placeholder="e.g. it was 2 eggs, not 3, and no butter on the toast"
              placeholderTextColor={t.textFaint}
              accessibilityLabel="Correction for the AI"
              style={[styles.fixInput, { color: t.text, borderColor: t.border, backgroundColor: t.cardAlt }]}
            />
            <MicButton voice={fixVoice} />
          </Row>
          <VoiceStatus voice={fixVoice} />
          {fixNote ? (
            <Text style={{ color: fixNote.error ? t.danger : t.accent, fontSize: 12, marginTop: SPACE.sm, lineHeight: 17 }}>{fixNote.text}</Text>
          ) : null}
          <Button
            title={fixing ? 'Fixing…' : 'Fix it'}
            variant="secondary"
            onPress={runFix}
            loading={fixing}
            disabled={!fixText.trim() || fixing}
            style={{ marginTop: SPACE.sm }}
          />
        </Card>
      ) : null}

      {notes ? (
        <Card style={{ marginTop: SPACE.sm }}>
          <Text style={[styles.label, { color: t.textDim }]}>MODEL NOTES</Text>
          <Text style={{ color: t.textDim, fontSize: 13, lineHeight: 19, marginTop: 6 }}>{notes}</Text>
        </Card>
      ) : null}

      <View style={{ marginTop: SPACE.xl, gap: SPACE.sm }}>
        <Button
          title={saving ? 'Saving…' : isEditing ? 'Save changes' : 'Save to log'}
          onPress={() => save(false)}
          loading={saving}
          disabled={items.length === 0}
        />
        {!isEditing ? (
          <Button
            title="Save, and keep as a reusable meal"
            variant="secondary"
            onPress={() => save(true)}
            disabled={items.length === 0 || saving}
          />
        ) : null}
        <Button
          title={isEditing ? 'Cancel' : 'Discard'}
          variant="ghost"
          onPress={() => {
            clearPendingScan();
            router.back();
          }}
        />
      </View>
    </Screen>
  );
}

/**
 * Day and time the food was eaten. Arrows move the day (up to 30 days ahead,
 * like the planner); the steppers move the time within that day.
 */
function WhenPicker({ value, onChange }: { value: number; onChange: (ts: number) => void }) {
  const t = useTheme();
  const d = new Date(value);
  const day = dayKey(d);
  const lastDay = addDays(dayKey(), 30);

  const shiftDay = (delta: number) => {
    const next = new Date(value);
    next.setDate(next.getDate() + delta);
    if (dayKey(next) > lastDay) return;
    onChange(next.getTime());
  };
  const shiftMinutes = (delta: number) => {
    const minutes = Math.min(23 * 60 + 59, Math.max(0, d.getHours() * 60 + d.getMinutes() + delta));
    const next = new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(minutes / 60), minutes % 60);
    onChange(next.getTime());
  };
  const time = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  const step = (label: string, delta: number) => (
    <Pressable
      key={label}
      onPress={() => shiftMinutes(delta)}
      accessibilityLabel={`${delta > 0 ? 'Later' : 'Earlier'} by ${label.replace(/[−+]/, '')}`}
      style={[styles.stepBtn, { borderColor: t.border, backgroundColor: t.cardAlt }]}>
      <Text style={{ color: t.text, fontSize: 12, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={{ marginTop: SPACE.sm, gap: SPACE.sm }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Pressable onPress={() => shiftDay(-1)} hitSlop={10} accessibilityLabel="Previous day">
          <Ionicons name="chevron-back" size={18} color={t.text} />
        </Pressable>
        <Text style={{ color: t.text, fontWeight: '700' }}>{prettyDay(day)}</Text>
        <Pressable onPress={() => shiftDay(1)} hitSlop={10} disabled={day >= lastDay} accessibilityLabel="Next day">
          <Ionicons name="chevron-forward" size={18} color={day >= lastDay ? t.textFaint : t.text} />
        </Pressable>
      </Row>
      <Row style={{ justifyContent: 'space-between' }}>
        {step('−1h', -60)}
        {step('−15m', -15)}
        <Text style={{ color: t.text, fontSize: 16, fontWeight: '800', minWidth: 76, textAlign: 'center' }}>{time}</Text>
        {step('+15m', 15)}
        {step('+1h', 60)}
      </Row>
    </View>
  );
}

function Metric({
  label,
  value,
  color,
  suffix = '',
}: {
  label: string;
  value: number;
  color: string;
  suffix?: string;
}) {
  const t = useTheme();
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <Text style={{ color, fontSize: 19, fontWeight: '800' }}>
        {value}
        <Text style={{ fontSize: 11 }}>{suffix}</Text>
      </Text>
      <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 2 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { width: '100%', height: 190, borderRadius: RADIUS.lg, marginBottom: SPACE.md },
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 0.4 },
  titleInput: { fontSize: 18, fontWeight: '700', borderBottomWidth: 1, paddingVertical: SPACE.sm },
  fixInput: { flex: 1, minWidth: 0, minHeight: 44, maxHeight: 120, borderWidth: 1, borderRadius: RADIUS.md, paddingHorizontal: SPACE.md, paddingVertical: 10, fontSize: 14 },
  catChip: {
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    marginRight: SPACE.sm,
    marginBottom: SPACE.sm,
  },
  gramsBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACE.sm,
    height: 34,
    marginLeft: SPACE.sm,
  },
  stepBtn: {
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tag: {
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 5,
    paddingVertical: 1,
    marginLeft: 6,
  },
});
