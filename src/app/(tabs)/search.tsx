import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { BarcodeCamera } from '@/components/barcode-camera';
import { useFocusEffect, useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Banner, Button, Card, H1, H2, Muted, Row, Screen } from '@/components/kit';
import { RADIUS, SPACE, useTheme } from '@/lib/theme';
import {
  MIN_QUERY_LENGTH,
  SEARCH_DEBOUNCE_MS,
  searchUsdaCached,
  usdaToItem,
  type UsdaResult,
} from '@/lib/usda';
import { barcodeToItem, lookupBarcode, type BarcodeResult } from '@/lib/openfoodfacts';
import { addMeal, deleteRecipe, deleteSavedMeal, getRecipes, getSavedMeals, scaleRecipe } from '@/lib/db';
import { setLogDay, setPendingScan } from '@/lib/pending';
import { getAutolog, setAutologRules, timestampForDay, type AutologRule } from '@/lib/logging';
import { DescribePanel, LabelPanel, RecentPanel, RecipeImport } from '@/components/add-panels';
import { useDataVersion } from '@/lib/dataVersion';
import { findLibraryItems, libraryItemToFood, libraryItemToFoods } from '@/lib/foodLibrary';
import { MenusPanel } from '@/components/menus-panel';
import { dayKey, guessCategory, prettyDay } from '@/lib/day';
import { useApp } from '@/lib/store';
import { CATEGORY_LABEL, MEAL_CATEGORIES, type MealCategory, type Recipe, type SavedMeal } from '@/lib/types';
import { confirmDestructive } from '@/lib/confirm';

type Mode = 'menus' | 'search' | 'describe' | 'barcode' | 'label' | 'recent' | 'saved' | 'recipes';
const MODES: Mode[] = ['menus', 'search', 'describe', 'barcode', 'label', 'recent', 'saved', 'recipes'];
const MODE_LABEL: Record<Mode, string> = {
  menus: 'Menus',
  search: 'Search',
  describe: 'Describe',
  barcode: 'Barcode',
  label: 'Label',
  recent: 'Recent',
  saved: 'Saved',
  recipes: 'Recipes',
};

export default function AddScreen() {
  const t = useTheme();
  const router = useRouter();
  // Only setParams is used: it updates this tab's own params.
  const navigation = useNavigation<{ setParams: (params: { mode?: string }) => void }>();
  const params = useLocalSearchParams<{ category?: string; day?: string; mode?: string }>();
  const { refresh } = useApp();

  const [mode, setMode] = useState<Mode>('menus');
  const [category, setCategory] = useState<MealCategory>(guessCategory());
  const [day, setDayState] = useState<string>(dayKey());

  // When Today's "+ Add" sends a section over, log into that section.
  useEffect(() => {
    const incoming = params.category as MealCategory | undefined;
    if (incoming && MEAL_CATEGORIES.includes(incoming)) setCategory(incoming);
  }, [params.category]);

  // A panel sent over (voice "open my saved meals", the barcode hand-off) is applied once and then taken off
  // this route. The tab stays mounted, so the same link sent again after a panel was tapped by hand would otherwise
  // change nothing. The screen's own navigation, not router.setParams: on a cold start straight to /search?mode=…
  // this runs before the root navigator is ready, and the router throws then.
  useEffect(() => {
    if (!params.mode) return;
    if ((MODES as string[]).includes(params.mode)) setMode(params.mode as Mode);
    navigation.setParams({ mode: undefined });
  }, [params.mode, navigation]);

  // Today's "+ Add" on a past (or planned future) day logs onto that day.
  useEffect(() => {
    setDayState(params.day && /^\d{4}-\d{2}-\d{2}$/.test(params.day) ? params.day : dayKey());
  }, [params.day]);
  useFocusEffect(
    useCallback(() => {
      setLogDay(day);
    }, [day]),
  );
  const isToday = day === dayKey();

  return (
    <Screen>
      <H1>Add food</H1>
      <Muted>
        Logging into {CATEGORY_LABEL[category].toLowerCase()}
        {isToday ? '' : ` · ${prettyDay(day)}`}
      </Muted>
      {!isToday ? (
        <Pressable onPress={() => setDayState(dayKey())} style={{ marginTop: SPACE.sm }}>
          <Banner tone="warn">
            Logging into {prettyDay(day)}, not today. Tap here to switch to today.
          </Banner>
        </Pressable>
      ) : null}

      <Row style={{ flexWrap: 'wrap', marginTop: SPACE.md }}>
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
                fontSize: 12,
              }}>
              {CATEGORY_LABEL[c]}
            </Text>
          </Pressable>
        ))}
      </Row>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginTop: SPACE.md, marginBottom: SPACE.lg }}
        contentContainerStyle={{ paddingRight: SPACE.lg }}>
        {MODES.map((m) => (
          <Pressable
            key={m}
            onPress={() => setMode(m)}
            style={[
              styles.segment,
              {
                backgroundColor: mode === m ? t.accent : t.cardAlt,
                borderColor: mode === m ? t.accent : t.border,
              },
            ]}>
            <Text
              style={{
                color: mode === m ? t.accentText : t.text,
                fontWeight: '700',
                fontSize: 12,
              }}>
              {MODE_LABEL[m]}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {mode === 'menus' ? <MenusPanel category={category} day={day} /> : null}
      {mode === 'search' ? <SearchPanel category={category} day={day} /> : null}
      {mode === 'describe' ? <DescribePanel category={category} day={day} /> : null}
      {mode === 'barcode' ? <BarcodePanel category={category} /> : null}
      {mode === 'label' ? <LabelPanel category={category} day={day} /> : null}
      {mode === 'recent' ? <RecentPanel category={category} day={day} onLogged={refresh} /> : null}
      {mode === 'saved' ? <SavedPanel category={category} day={day} onLogged={refresh} router={router} /> : null}
      {mode === 'recipes' ? <RecipesPanel category={category} day={day} onLogged={refresh} router={router} /> : null}
    </Screen>
  );
}

/* ---------------------------------------------------------------- search */

function SearchPanel({ category, day }: { category: MealCategory; day: string }) {
  const t = useTheme();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const recipes = query.trim().length >= 2 ? findLibraryItems(query, true, 8) : [];
  const [results, setResults] = useState<UsdaResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < MIN_QUERY_LENGTH) {
      setResults([]);
      setError(null);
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
  }, [query]);

  const pick = (result: UsdaResult) => {
    setPendingScan({
      title: result.description,
      items: [usdaToItem(result, 100)],
      photoUri: null,
      confidence: null,
      source: 'usda',
      category,
      warnings: [],
      notes: 'Per-100 g values from USDA FoodData Central. Set the grams you actually ate.',
    });
    router.push('/review');
  };

  return (
    <>
      <View style={[styles.searchBox, { backgroundColor: t.card, borderColor: t.border }]}>
        <Ionicons name="search" size={16} color={t.textFaint} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search recipes and USDA foods"
          placeholderTextColor={t.textFaint}
          style={{ flex: 1, color: t.text, fontSize: 15, marginLeft: SPACE.sm, height: 46 }}
          autoCorrect={false}
        />
        {loading ? <ActivityIndicator size="small" color={t.textFaint} /> : null}
      </View>

      {recipes.map(({ item, source }) => {
        const food = libraryItemToFood(item, 1);
        return (
          <Card key={item.recipe!.id} style={{ marginBottom: SPACE.sm, padding: SPACE.md }}
            onPress={() => {
              setPendingScan({ title: item.name, items: libraryItemToFoods(item, 1), category, day, source: 'manual', warnings: [],
                photoUri: null, confidence: null, notes: 'Home recipe estimate. Check portion size and cooking fat.' });
              router.push('/review');
            }}>
            <Text style={{ color: t.text, fontWeight: '700' }}>{item.name}</Text>
            <Muted>{source.name} · {food.calories} kcal per {item.unit} · {food.estimated_grams} g</Muted>
          </Card>
        );
      })}
      {error ? <Banner tone="danger">{error}</Banner> : null}
      {!recipes.length && results.length === 0 && query.trim().length >= MIN_QUERY_LENGTH && !loading && !error ? (
        <Muted>No matches. Try a simpler term.</Muted>
      ) : null}

      {results.map((r) => (
        <Card key={r.fdcId} onPress={() => pick(r)} style={{ marginBottom: SPACE.sm, padding: SPACE.md }}>
          <Text style={{ color: t.text, fontWeight: '600', fontSize: 14 }} numberOfLines={2}>
            {r.description}
          </Text>
          <Text style={{ color: t.textDim, fontSize: 12, marginTop: 4 }}>
            {r.brand ? `${r.brand} · ` : ''}
            {Math.round(r.per100g.calories)} kcal / 100 g · P {Math.round(r.per100g.protein_g)} · C{' '}
            {Math.round(r.per100g.carbs_g)} · F {Math.round(r.per100g.fat_g)}
          </Text>
        </Card>
      ))}
    </>
  );
}

/* --------------------------------------------------------------- barcode */

function BarcodePanel({ category }: { category: MealCategory }) {
  const t = useTheme();
  const router = useRouter();
  const [scanning, setScanning] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [found, setFound] = useState<BarcodeResult | null>(null);

  const onScanned = async ({ data }: { data: string }) => {
    if (busy || !scanning) return;
    setScanning(false);
    setBusy(true);
    setError(null);
    try {
      const result = await lookupBarcode(data);
      if (!result) setError(`No product found for barcode ${data}.`);
      else setFound(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Lookup failed.');
    } finally {
      setBusy(false);
    }
  };

  const logIt = () => {
    if (!found) return;
    const grams = found.servingGrams ?? 100;
    setPendingScan({
      title: found.name,
      items: [barcodeToItem(found, grams)],
      photoUri: null,
      confidence: null,
      source: 'barcode',
      category,
      warnings: [],
      notes: found.servingGrams
        ? `Using the label serving size of ${found.servingGrams} g.`
        : 'No serving size on the label — defaulted to 100 g.',
    });
    setFound(null);
    setScanning(true);
    router.push('/review');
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
              <Ionicons name="barcode-outline" size={30} color={t.textFaint} />
            )}
          </View>
        )}
      </View>

      {error ? <Banner tone="warn">{error}</Banner> : null}

      {found ? (
        <Card style={{ marginBottom: SPACE.md }}>
          <H2>{found.name}</H2>
          {found.brand ? <Muted>{found.brand}</Muted> : null}
          <Text style={{ color: t.textDim, fontSize: 13, marginTop: SPACE.sm }}>
            {found.per100g.calories} kcal / 100 g
          </Text>
          <Button title="Add this" onPress={logIt} style={{ marginTop: SPACE.md }} />
        </Card>
      ) : null}

      {!scanning ? (
        <Button
          title="Scan another"
          variant="secondary"
          onPress={() => {
            setFound(null);
            setError(null);
            setScanning(true);
          }}
        />
      ) : (
        <Muted>Point the camera at a product barcode.</Muted>
      )}
    </View>
  );
}

/* ----------------------------------------------------------- saved meals */

function SavedPanel({
  category,
  day,
  onLogged,
  router,
}: {
  category: MealCategory;
  day: string;
  onLogged: () => Promise<void>;
  router: ReturnType<typeof useRouter>;
}) {
  const t = useTheme();
  const [meals, setMeals] = useState<SavedMeal[]>([]);
  const [justLogged, setJustLogged] = useState<number | null>(null);

  const [rules, setRules] = useState<AutologRule[]>([]);
  // Bumped by the voice assistant after it changes data (a meal saved by voice, or its Undo).
  const dataVersion = useDataVersion();
  const load = useCallback(() => {
    // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
    if (dataVersion < 0) return;
    getSavedMeals().then(setMeals);
    getAutolog().then((a) => setRules(a.rules));
  }, [dataVersion]);
  useFocusEffect(load);

  /** Auto-log: this saved meal logs itself every day into the chosen section. */
  const toggleAutolog = async (meal: SavedMeal) => {
    const has = rules.some((r) => r.savedMealId === meal.id);
    const next = has
      ? rules.filter((r) => r.savedMealId !== meal.id)
      : [...rules, { savedMealId: meal.id, category, weekdays: [0, 1, 2, 3, 4, 5, 6] }];
    setRules(next);
    await setAutologRules(next);
  };

  const logIt = async (meal: SavedMeal) => {
    await addMeal({
      category,
      title: meal.name,
      items: meal.items,
      source: 'manual',
      photoUri: null,
      confidence: null,
      timestamp: timestampForDay(day),
    });
    await onLogged();
    setJustLogged(meal.id);
    setTimeout(() => setJustLogged(null), 1800);
  };

  const remove = (meal: SavedMeal) => {
    confirmDestructive('Delete saved meal', `Remove "${meal.name}"?`, 'Delete', async () => {
          await deleteSavedMeal(meal.id);
          load();
    });
  };

  return (
    <View>
      <Button
        title="Build a new saved meal"
        onPress={() => router.push({ pathname: '/builder', params: { kind: 'meal' } })}
        style={{ marginBottom: SPACE.lg }}
      />

      {meals.length === 0 ? (
        <Muted>
          Nothing saved yet. Build a meal you eat often and it becomes a one-tap log — or tick
          &quot;save as a meal&quot; after any scan.
        </Muted>
      ) : null}
      {meals.length > 0 ? (
        <Text style={{ color: t.textFaint, fontSize: 11, marginBottom: SPACE.sm }}>
          Tap the repeat icon to auto-log a meal every day (morning coffee, a daily shake). Today shows it with an undo.
        </Text>
      ) : null}
      {meals.length === 0 ? null : (
        meals.map((m) => {
          const kcal = Math.round(m.items.reduce((s, i) => s + i.calories, 0));
          const logged = justLogged === m.id;
          return (
            <Card key={m.id} style={{ marginBottom: SPACE.sm, padding: SPACE.md }}>
              <Row>
                <Pressable style={{ flex: 1 }} onPress={() => logIt(m)}>
                  <Text style={{ color: t.text, fontWeight: '700', fontSize: 15 }}>{m.name}</Text>
                  <Text style={{ color: t.textDim, fontSize: 12, marginTop: 3 }}>
                    {m.items.length} item{m.items.length === 1 ? '' : 's'} · {kcal} kcal
                  </Text>
                  {rules.find((r) => r.savedMealId === m.id) ? (
                    <Text style={{ color: t.accent, fontSize: 11, marginTop: 2 }}>
                      Auto-logs every day to {CATEGORY_LABEL[rules.find((r) => r.savedMealId === m.id)!.category].toLowerCase()}
                    </Text>
                  ) : null}
                </Pressable>

                <Pressable onPress={() => toggleAutolog(m)} hitSlop={8} style={{ paddingHorizontal: SPACE.sm }} accessibilityLabel="Auto-log every day">
                  <Ionicons name="repeat" size={18} color={rules.some((r) => r.savedMealId === m.id) ? t.accent : t.textFaint} />
                </Pressable>

                <Pressable
                  onPress={() => router.push({ pathname: '/builder', params: { kind: 'meal', id: String(m.id) } })}
                  hitSlop={8}
                  style={{ paddingHorizontal: SPACE.sm }}>
                  <Ionicons name="create-outline" size={17} color={t.textFaint} />
                </Pressable>
                <Pressable onPress={() => remove(m)} hitSlop={8} style={{ paddingHorizontal: SPACE.sm }}>
                  <Ionicons name="trash-outline" size={16} color={t.textFaint} />
                </Pressable>

                <Pressable
                  onPress={() => logIt(m)}
                  style={[
                    styles.quickAdd,
                    { backgroundColor: logged ? t.accent : t.cardAlt, borderColor: logged ? t.accent : t.border },
                  ]}>
                  <Ionicons
                    name={logged ? 'checkmark' : 'add'}
                    size={18}
                    color={logged ? t.accentText : t.accent}
                  />
                </Pressable>
              </Row>
            </Card>
          );
        })
      )}
    </View>
  );
}

/* --------------------------------------------------------------- recipes */

function RecipesPanel({
  category,
  day,
  onLogged,
  router,
}: {
  category: MealCategory;
  day: string;
  onLogged: () => Promise<void>;
  router: ReturnType<typeof useRouter>;
}) {
  const t = useTheme();
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [openId, setOpenId] = useState<number | null>(null);
  const [servings, setServings] = useState('1');
  // Bumped by the voice assistant after it changes data.
  const dataVersion = useDataVersion();

  const load = useCallback(() => {
    // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
    if (dataVersion < 0) return;
    getRecipes().then(setRecipes);
  }, [dataVersion]);
  useFocusEffect(load);

  const logIt = async (recipe: Recipe) => {
    const eaten = parseFloat(servings);
    if (!Number.isFinite(eaten) || eaten <= 0) return;
    const items = scaleRecipe(recipe, eaten);
    await addMeal({
      category,
      title: eaten === 1 ? recipe.name : `${recipe.name} (${eaten} servings)`,
      items,
      source: 'manual',
      photoUri: null,
      confidence: null,
      timestamp: timestampForDay(day),
    });
    await onLogged();
    setOpenId(null);
    setServings('1');
  };

  const remove = (recipe: Recipe) => {
    confirmDestructive('Delete recipe', `Remove "${recipe.name}"?`, 'Delete', async () => {
          await deleteRecipe(recipe.id);
          load();
    });
  };

  return (
    <View>
      <Button
        title="Create a recipe"
        onPress={() => router.push({ pathname: '/builder', params: { kind: 'recipe' } })}
        style={{ marginBottom: SPACE.sm }}
      />
      <RecipeImport />

      {recipes.length === 0 ? (
        <Muted>
          No recipes yet. Save what you cook once with its ingredients and how many servings it makes;
          logging then scales it to however much you actually ate.
        </Muted>
      ) : (
        recipes.map((r) => {
          const totalKcal = Math.round(r.items.reduce((s, i) => s + i.calories, 0));
          const perServing = r.servings > 0 ? Math.round(totalKcal / r.servings) : totalKcal;
          const open = openId === r.id;

          return (
            <Card key={r.id} style={{ marginBottom: SPACE.sm, padding: SPACE.md }}>
              <Row>
                <Pressable style={{ flex: 1 }} onPress={() => setOpenId(open ? null : r.id)}>
                  <Text style={{ color: t.text, fontWeight: '700', fontSize: 15 }}>{r.name}</Text>
                  <Text style={{ color: t.textDim, fontSize: 12, marginTop: 3 }}>
                    {perServing} kcal per serving · makes {r.servings} · {r.items.length} ingredient
                    {r.items.length === 1 ? '' : 's'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => router.push({ pathname: '/builder', params: { kind: 'recipe', id: String(r.id) } })}
                  hitSlop={8}
                  style={{ paddingHorizontal: SPACE.sm }}>
                  <Ionicons name="create-outline" size={17} color={t.textFaint} />
                </Pressable>
                <Pressable onPress={() => remove(r)} hitSlop={8} style={{ paddingHorizontal: SPACE.sm }}>
                  <Ionicons name="trash-outline" size={16} color={t.textFaint} />
                </Pressable>
                <Pressable
                  onPress={() => setOpenId(open ? null : r.id)}
                  style={[styles.quickAdd, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
                  <Ionicons name={open ? 'chevron-up' : 'add'} size={18} color={t.accent} />
                </Pressable>
              </Row>

              {open ? (
                <View style={{ marginTop: SPACE.md, borderTopWidth: 1, borderTopColor: t.border, paddingTop: SPACE.md }}>
                  <Text style={{ color: t.textDim, fontSize: 12, fontWeight: '700', marginBottom: SPACE.sm }}>
                    HOW MANY SERVINGS DID YOU EAT?
                  </Text>
                  <Row>
                    <View style={[styles.servingsBox, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
                      <TextInput
                        value={servings}
                        onChangeText={setServings}
                        keyboardType="decimal-pad"
                        selectTextOnFocus
                        style={{ color: t.text, fontSize: 16, fontWeight: '700', minWidth: 50, textAlign: 'center', padding: 0 }}
                      />
                    </View>
                    <Button
                      title={`Log ${Math.round(perServing * (parseFloat(servings) || 0))} kcal`}
                      onPress={() => logIt(r)}
                      style={{ flex: 1, marginLeft: SPACE.sm }}
                    />
                  </Row>
                  {r.notes ? (
                    <Text style={{ color: t.textDim, fontSize: 12, marginTop: SPACE.md, lineHeight: 18 }}>
                      {r.notes}
                    </Text>
                  ) : null}
                </View>
              ) : null}
            </Card>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  segment: {
    alignItems: 'center',
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm + 2,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    marginRight: SPACE.xs + 2,
  },
  catChip: {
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
    marginBottom: SPACE.md,
  },
  scanner: {
    height: 220,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    marginBottom: SPACE.md,
  },
  scannerIdle: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  quickAdd: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACE.xs,
  },
  servingsBox: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACE.md,
  },
});
