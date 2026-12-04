import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Banner, Button, Card, Field, H2, Muted, Row, Screen } from '@/components/kit';
import { MACRO, RADIUS, SPACE, useTheme } from '@/lib/theme';
import { takePendingRecipe } from '@/lib/pending';
import {
  MIN_QUERY_LENGTH,
  SEARCH_DEBOUNCE_MS,
  searchUsdaCached,
  usdaToItem,
  type UsdaResult,
} from '@/lib/usda';
import { barcodeToItem, lookupBarcode, type BarcodeResult } from '@/lib/openfoodfacts';
import { BarcodeCamera } from '@/components/barcode-camera';
import {
  getRecipes,
  getSavedMeals,
  saveMeal,
  saveRecipe,
  updateRecipe,
  updateSavedMeal,
} from '@/lib/db';
import { sumItems } from '@/lib/nutrition';
import { CATEGORY_LABEL, MEAL_CATEGORIES, type FoodItem, type MealCategory } from '@/lib/types';

type Kind = 'meal' | 'recipe';

export default function BuilderScreen() {
  const t = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ kind?: string; id?: string }>();
  const kind: Kind = params.kind === 'recipe' ? 'recipe' : 'meal';
  const editingId = params.id ? parseInt(params.id, 10) : null;

  const [name, setName] = useState('');
  const [servings, setServings] = useState('1');
  const [notes, setNotes] = useState('');
  const [category, setCategory] = useState<MealCategory>('snack');
  const [items, setItems] = useState<FoodItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(editingId === null);

  // A recipe imported from text or a photo arrives pre-filled for checking.
  useEffect(() => {
    if (kind !== 'recipe' || editingId !== null) return;
    const imported = takePendingRecipe();
    if (!imported) return;
    setName(imported.name);
    setItems(imported.items);
    setServings(String(imported.servings));
    setNotes(imported.notes);
  }, [kind, editingId]);

  // Load the existing record when editing.
  useEffect(() => {
    if (editingId === null) return;
    (async () => {
      if (kind === 'meal') {
        const found = (await getSavedMeals()).find((m) => m.id === editingId);
        if (found) {
          setName(found.name);
          setItems(found.items);
          setCategory(found.defaultCategory);
        }
      } else {
        const found = (await getRecipes()).find((r) => r.id === editingId);
        if (found) {
          setName(found.name);
          setItems(found.items);
          setServings(String(found.servings));
          setNotes(found.notes ?? '');
        }
      }
      setLoaded(true);
    })();
  }, [editingId, kind]);

  const totals = useMemo(() => sumItems(items), [items]);
  const servingsN = parseFloat(servings);
  const perServing =
    kind === 'recipe' && Number.isFinite(servingsN) && servingsN > 0
      ? Math.round(totals.calories / servingsN)
      : null;

  const canSave = name.trim().length > 0 && items.length > 0 && !saving;

  const commit = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      if (kind === 'meal') {
        if (editingId !== null) await updateSavedMeal(editingId, name.trim(), items, category);
        else await saveMeal(name.trim(), items, category);
      } else {
        const s = Number.isFinite(servingsN) && servingsN > 0 ? servingsN : 1;
        if (editingId !== null) await updateRecipe(editingId, name.trim(), s, items, notes.trim() || undefined);
        else await saveRecipe(name.trim(), s, items, notes.trim() || undefined);
      }
      router.back();
    } finally {
      setSaving(false);
    }
  };

  if (!loaded) {
    return (
      <Screen>
        <ActivityIndicator color={t.accent} />
      </Screen>
    );
  }

  return (
    <Screen edges={[]}>
      <Field
        label={kind === 'meal' ? 'MEAL NAME' : 'RECIPE NAME'}
        value={name}
        onChangeText={setName}
        placeholder={kind === 'meal' ? 'Morning oats' : 'Chicken curry'}
      />

      {kind === 'recipe' ? (
        <>
          <Field
            label="HOW MANY SERVINGS DOES IT MAKE?"
            value={servings}
            onChangeText={setServings}
            keyboardType="decimal-pad"
            placeholder="4"
            suffix="servings"
          />
          <Muted>
            Enter the ingredients for the whole batch. Logging scales them to the servings you eat.
          </Muted>
          <View style={{ height: SPACE.lg }} />
        </>
      ) : (
        <>
          <Text style={{ color: t.textDim, fontSize: 12, fontWeight: '700', marginBottom: SPACE.sm }}>
            USUALLY EATEN AT
          </Text>
          <Row style={{ flexWrap: 'wrap', marginBottom: SPACE.lg }}>
            {MEAL_CATEGORIES.map((c) => (
              <Pressable
                key={c}
                onPress={() => setCategory(c)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: category === c ? t.accent : t.cardAlt,
                    borderColor: category === c ? t.accent : t.border,
                  },
                ]}>
                <Text
                  style={{
                    color: category === c ? t.accentText : t.text,
                    fontWeight: '600',
                    fontSize: 12,
                  }}>
                  {CATEGORY_LABEL[c]}
                </Text>
              </Pressable>
            ))}
          </Row>
        </>
      )}

      <Card style={{ marginBottom: SPACE.lg }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <H2>{kind === 'recipe' ? 'Whole batch' : 'Total'}</H2>
          {perServing != null ? (
            <Text style={{ color: t.accent, fontWeight: '700', fontSize: 13 }}>
              {perServing} kcal / serving
            </Text>
          ) : null}
        </Row>
        <Row style={{ justifyContent: 'space-between', marginTop: SPACE.md }}>
          <Metric label="kcal" value={Math.round(totals.calories)} color={MACRO.calories} />
          <Metric label="protein" value={Math.round(totals.protein_g)} color={MACRO.protein} suffix="g" />
          <Metric label="carbs" value={Math.round(totals.carbs_g)} color={MACRO.carbs} suffix="g" />
          <Metric label="fat" value={Math.round(totals.fat_g)} color={MACRO.fat} suffix="g" />
        </Row>
      </Card>

      <H2>{kind === 'recipe' ? 'Ingredients' : 'Items'}</H2>
      {items.length === 0 ? (
        <Muted>Add items below to build this up.</Muted>
      ) : (
        <View style={{ marginTop: SPACE.sm }}>
          {items.map((item, i) => (
            <Card key={`${i}-${item.name}`} style={{ marginBottom: SPACE.sm, padding: SPACE.md }}>
              <Row>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: t.text, fontWeight: '600', fontSize: 14 }} numberOfLines={2}>
                    {item.name}
                  </Text>
                  <Text style={{ color: t.textDim, fontSize: 12, marginTop: 3 }}>
                    {Math.round(item.estimated_grams)} g · {Math.round(item.calories)} kcal · P{' '}
                    {item.protein_g} · C {item.carbs_g} · F {item.fat_g}
                  </Text>
                </View>
                <Pressable
                  onPress={() => setItems((prev) => prev.filter((_, idx) => idx !== i))}
                  hitSlop={10}>
                  <Ionicons name="trash-outline" size={16} color={t.textFaint} />
                </Pressable>
              </Row>
            </Card>
          ))}
        </View>
      )}

      <View style={{ height: SPACE.lg }} />
      <IngredientPicker onAdd={(item) => setItems((prev) => [...prev, item])} />

      {kind === 'recipe' ? (
        <View style={{ marginTop: SPACE.lg }}>
          <Field
            label="NOTES (OPTIONAL)"
            value={notes}
            onChangeText={setNotes}
            placeholder="Method, tweaks, what to serve it with"
            multiline
            style={{ height: 80, textAlignVertical: 'top', paddingTop: SPACE.md }}
          />
        </View>
      ) : null}

      <View style={{ marginTop: SPACE.lg, gap: SPACE.sm }}>
        <Button
          title={editingId !== null ? 'Save changes' : kind === 'meal' ? 'Save meal' : 'Save recipe'}
          onPress={commit}
          loading={saving}
          disabled={!canSave}
        />
        <Button title="Cancel" variant="ghost" onPress={() => router.back()} />
      </View>
      {!canSave && !saving ? (
        <Muted style={{ marginTop: SPACE.sm } as never}>
          Give it a name and at least one item.
        </Muted>
      ) : null}
    </Screen>
  );
}

/** USDA search, barcode scanning, and a manual fallback for building an item list. */
function IngredientPicker({ onAdd }: { onAdd: (item: FoodItem) => void }) {
  const t = useTheme();
  const [tab, setTab] = useState<'search' | 'barcode' | 'manual'>('search');

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<UsdaResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingResult, setPendingResult] = useState<UsdaResult | null>(null);
  const [grams, setGrams] = useState('100');
  const abortRef = useRef<AbortController | null>(null);

  const [mName, setMName] = useState('');
  const [mGrams, setMGrams] = useState('');
  const [mKcal, setMKcal] = useState('');
  const [mP, setMP] = useState('');
  const [mC, setMC] = useState('');
  const [mF, setMF] = useState('');

  useEffect(() => {
    if (tab !== 'search') return;
    const trimmed = query.trim();
    if (trimmed.length < MIN_QUERY_LENGTH) {
      setResults([]);
      return;
    }
    const handle = setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setLoading(true);
      setError(null);
      try {
        setResults(await searchUsdaCached(trimmed, controller.signal));
      } catch (e) {
        if ((e as Error).name !== 'AbortError') {
          setError(e instanceof Error ? e.message : 'Search failed.');
        }
      } finally {
        setLoading(false);
      }
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(handle);
  }, [query, tab]);

  const confirmUsda = () => {
    if (!pendingResult) return;
    const g = parseFloat(grams);
    if (!Number.isFinite(g) || g <= 0) return;
    onAdd(usdaToItem(pendingResult, g));
    setPendingResult(null);
    setGrams('100');
    setQuery('');
    setResults([]);
  };

  const addManual = () => {
    const kcal = parseFloat(mKcal);
    if (!mName.trim() || !Number.isFinite(kcal)) return;
    onAdd({
      name: mName.trim(),
      estimated_grams: parseFloat(mGrams) || 0,
      calories: kcal,
      protein_g: parseFloat(mP) || 0,
      carbs_g: parseFloat(mC) || 0,
      fat_g: parseFloat(mF) || 0,
    });
    setMName('');
    setMGrams('');
    setMKcal('');
    setMP('');
    setMC('');
    setMF('');
  };

  return (
    <Card>
      <Row style={{ marginBottom: SPACE.md, flexWrap: 'wrap' }}>
        {(['search', 'barcode', 'manual'] as const).map((s) => (
          <Pressable
            key={s}
            onPress={() => setTab(s)}
            style={[
              styles.chip,
              {
                backgroundColor: tab === s ? t.accent : t.cardAlt,
                borderColor: tab === s ? t.accent : t.border,
              },
            ]}>
            <Text
              style={{
                color: tab === s ? t.accentText : t.text,
                fontWeight: '700',
                fontSize: 12,
              }}>
              {s === 'search' ? 'USDA search' : s === 'barcode' ? 'Barcode' : 'Manual entry'}
            </Text>
          </Pressable>
        ))}
      </Row>

      {tab === 'barcode' ? <BarcodeAdder onAdd={onAdd} /> : null}

      {tab === 'search' ? (
        <>
          {pendingResult ? (
            <View>
              <Text style={{ color: t.text, fontWeight: '600', fontSize: 14 }} numberOfLines={2}>
                {pendingResult.description}
              </Text>
              <Text style={{ color: t.textDim, fontSize: 12, marginTop: 3, marginBottom: SPACE.md }}>
                {Math.round(pendingResult.per100g.calories)} kcal per 100 g
              </Text>
              <Row>
                <View style={[styles.gramsBox, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
                  <TextInput
                    value={grams}
                    onChangeText={setGrams}
                    keyboardType="decimal-pad"
                    selectTextOnFocus
                    style={{ color: t.text, fontWeight: '700', fontSize: 15, minWidth: 46, textAlign: 'center', padding: 0 }}
                  />
                  <Text style={{ color: t.textFaint, fontSize: 12 }}>g</Text>
                </View>
                <Button title="Add" onPress={confirmUsda} style={{ flex: 1, marginLeft: SPACE.sm }} />
              </Row>
              <Button
                title="Pick something else"
                variant="ghost"
                onPress={() => setPendingResult(null)}
                style={{ marginTop: SPACE.sm }}
              />
            </View>
          ) : (
            <>
              <View style={[styles.searchBox, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
                <Ionicons name="search" size={15} color={t.textFaint} />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Find an ingredient"
                  placeholderTextColor={t.textFaint}
                  style={{ flex: 1, color: t.text, fontSize: 14, marginLeft: SPACE.sm, height: 42 }}
                  autoCorrect={false}
                />
                {loading ? <ActivityIndicator size="small" color={t.textFaint} /> : null}
              </View>
              {error ? <Banner tone="danger">{error}</Banner> : null}
              {results.slice(0, 12).map((r) => (
                <Pressable
                  key={r.fdcId}
                  onPress={() => setPendingResult(r)}
                  style={({ pressed }) => [
                    styles.resultRow,
                    { borderColor: t.border, opacity: pressed ? 0.6 : 1 },
                  ]}>
                  <Text style={{ color: t.text, fontSize: 13 }} numberOfLines={2}>
                    {r.description}
                  </Text>
                  <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 2 }}>
                    {Math.round(r.per100g.calories)} kcal / 100 g
                  </Text>
                </Pressable>
              ))}
            </>
          )}
        </>
      ) : (
        <View>
          <Field label="NAME" value={mName} onChangeText={setMName} placeholder="Protein shake" />
          <Row style={{ gap: SPACE.sm }}>
            <View style={{ flex: 1 }}>
              <Field label="GRAMS" value={mGrams} onChangeText={setMGrams} keyboardType="decimal-pad" placeholder="300" />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="KCAL" value={mKcal} onChangeText={setMKcal} keyboardType="decimal-pad" placeholder="180" />
            </View>
          </Row>
          <Row style={{ gap: SPACE.sm }}>
            <View style={{ flex: 1 }}>
              <Field label="PROTEIN" value={mP} onChangeText={setMP} keyboardType="decimal-pad" placeholder="30" />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="CARBS" value={mC} onChangeText={setMC} keyboardType="decimal-pad" placeholder="8" />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="FAT" value={mF} onChangeText={setMF} keyboardType="decimal-pad" placeholder="3" />
            </View>
          </Row>
          <Button title="Add item" onPress={addManual} disabled={!mName.trim() || !mKcal} />
        </View>
      )}
    </Card>
  );
}

/**
 * Scans a product and adds it straight into the recipe. Ideal for a recipe built
 * from packaged ingredients — scan the pasta, the sauce, the cheese, done.
 */
function BarcodeAdder({ onAdd }: { onAdd: (item: FoodItem) => void }) {
  const t = useTheme();
  const [scanning, setScanning] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [found, setFound] = useState<BarcodeResult | null>(null);
  const [grams, setGrams] = useState('100');

  const onScanned = async ({ data }: { data: string }) => {
    if (busy || !scanning) return;
    setScanning(false);
    setBusy(true);
    setError(null);
    try {
      const result = await lookupBarcode(data);
      if (!result) setError(`No product found for barcode ${data}.`);
      else {
        setFound(result);
        setGrams(String(result.servingGrams ?? 100));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Lookup failed.');
    } finally {
      setBusy(false);
    }
  };

  const confirm = () => {
    if (!found) return;
    const g = parseFloat(grams);
    if (!Number.isFinite(g) || g <= 0) return;
    onAdd(barcodeToItem(found, g));
    setFound(null);
    setGrams('100');
    setScanning(true);
  };

  return (
    <View>
      <View style={[styles.scanner, { borderColor: t.border }]}>
        {scanning ? (
          <BarcodeCamera onScanned={onScanned} />
        ) : (
          <View style={[styles.scannerIdle, { backgroundColor: t.cardAlt }]}>
            {busy ? (
              <ActivityIndicator color={t.accent} />
            ) : (
              <Ionicons name="barcode-outline" size={28} color={t.textFaint} />
            )}
          </View>
        )}
      </View>

      {error ? <Banner tone="warn">{error}</Banner> : null}

      {found ? (
        <View>
          <Text style={{ color: t.text, fontWeight: '700', fontSize: 14 }} numberOfLines={2}>
            {found.name}
          </Text>
          <Text style={{ color: t.textDim, fontSize: 12, marginTop: 3, marginBottom: SPACE.md }}>
            {found.brand ? `${found.brand} · ` : ''}
            {found.per100g.calories} kcal per 100 g
          </Text>
          <Row>
            <View style={[styles.gramsBox, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
              <TextInput
                value={grams}
                onChangeText={setGrams}
                keyboardType="decimal-pad"
                selectTextOnFocus
                style={{ color: t.text, fontWeight: '700', fontSize: 15, minWidth: 46, textAlign: 'center', padding: 0 }}
              />
              <Text style={{ color: t.textFaint, fontSize: 12 }}>g</Text>
            </View>
            <Button title="Add to recipe" onPress={confirm} style={{ flex: 1, marginLeft: SPACE.sm }} />
          </Row>
        </View>
      ) : null}

      {!scanning && !found ? (
        <Button
          title="Scan another"
          variant="secondary"
          onPress={() => {
            setError(null);
            setScanning(true);
          }}
        />
      ) : null}
      {scanning ? <Muted>Point at a barcode — it adds straight into the list above.</Muted> : null}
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
        <Text style={{ fontSize: 12 }}>{suffix}</Text>
      </Text>
      <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 2 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: SPACE.md,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    marginRight: SPACE.xs + 2,
    marginBottom: SPACE.xs + 2,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACE.md,
    marginBottom: SPACE.sm,
  },
  resultRow: {
    borderTopWidth: 1,
    paddingVertical: SPACE.sm + 2,
  },
  scanner: {
    height: 200,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    marginBottom: SPACE.md,
  },
  scannerIdle: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  gramsBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.md,
    height: 50,
    paddingHorizontal: SPACE.md,
  },
});
