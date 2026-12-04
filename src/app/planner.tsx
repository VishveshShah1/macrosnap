import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Banner, Button, Card, Chip, H2, Muted, Row, Screen } from '@/components/kit';
import { suggestionOptions, type OptionSource } from '@/lib/coach';
import { fillEmptyDays } from '@/lib/weekPlanFill';
import { scaleItem } from '@/lib/nutrition';
import { useDataVersion } from '@/lib/dataVersion';
import { addDays, dayKey, guessCategory, prettyDay } from '@/lib/day';
import {
  addPlanEntry,
  addShoppingItem,
  clearCheckedShopping,
  deletePlanEntry,
  deleteShoppingItem,
  getPlan,
  getShoppingList,
  logPlanEntry,
  shoppingFromPlan,
  toggleShoppingItem,
  type PlanEntry,
  type ShoppingItem,
} from '@/lib/planner';
import { matchesSearch } from '@/lib/search';
import { useApp } from '@/lib/store';
import { RADIUS, SPACE, useTheme } from '@/lib/theme';
import { CATEGORY_LABEL, MEAL_CATEGORIES, type MealCategory } from '@/lib/types';
import { sumItems } from '@/lib/nutrition';

/** Plan meals onto the week ahead, log them with a tap, and build a shopping list. */
export default function PlannerScreen() {
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<'plan' | 'shop'>(params.tab === 'shop' ? 'shop' : 'plan');
  // "Open my shopping list" by voice pushes /planner?tab=shop; a later push with the other tab switches it.
  useEffect(() => {
    if (params.tab === 'shop' || params.tab === 'plan') setTab(params.tab);
  }, [params.tab]);
  return (
    <Screen edges={[]}>
      <Row style={{ gap: SPACE.sm, marginBottom: SPACE.md }}>
        <Chip label="Meal plan" selected={tab === 'plan'} onPress={() => setTab('plan')} />
        <Chip label="Shopping list" selected={tab === 'shop'} onPress={() => setTab('shop')} />
      </Row>
      {tab === 'plan' ? <PlanTab /> : <ShopTab />}
    </Screen>
  );
}

/* ------------------------------------------------------------------- plan */

function PlanTab() {
  const t = useTheme();
  const { profile, refresh } = useApp();
  const [start, setStart] = useState(dayKey());
  const [entries, setEntries] = useState<PlanEntry[]>([]);
  const [addingDay, setAddingDay] = useState<string | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiNote, setAiNote] = useState<{ text: string; error?: boolean } | null>(null);
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(start, i)), [start]);

  const load = useCallback(async () => {
    setEntries(await getPlan(days[0], days[6]));
  }, [days]);
  const dataVersion = useDataVersion();
  useFocusEffect(
    useCallback(() => {
      // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
      if (dataVersion < 0) return;
      load();
    }, [load, dataVersion]),
  );
  useEffect(() => {
    load();
  }, [load]);

  return (
    <View>
      <Row style={{ justifyContent: 'space-between', marginBottom: SPACE.md }}>
        <Pressable onPress={() => setStart(addDays(start, -7))} hitSlop={10}>
          <Ionicons name="chevron-back" size={20} color={t.text} />
        </Pressable>
        <Text style={{ color: t.text, fontWeight: '700' }}>
          {prettyDay(days[0])} – {prettyDay(days[6])}
        </Text>
        <Pressable onPress={() => setStart(addDays(start, 7))} hitSlop={10}>
          <Ionicons name="chevron-forward" size={20} color={t.text} />
        </Pressable>
      </Row>

      <Card style={{ marginBottom: SPACE.md }}>
        <Row>
          <Ionicons name="sparkles-outline" size={16} color={t.accent} />
          <Text style={{ color: t.text, fontWeight: '700', fontSize: 15, marginLeft: 6 }}>Plan this week with AI</Text>
        </Row>
        <Muted style={{ marginTop: 2 }}>
          Fills the empty days with meals from your saved meals, recipes and the menu library, sized to your targets. Uses your AI key.
        </Muted>
        {aiNote ? <Banner tone={aiNote.error ? 'danger' : 'info'}>{aiNote.text}</Banner> : null}
        <Button
          title={aiBusy ? 'Planning your week…' : 'Plan empty days'}
          variant="secondary"
          loading={aiBusy}
          disabled={!profile}
          onPress={async () => {
            if (!profile) return;
            const empty = days.filter((d) => !entries.some((e) => e.day === d));
            if (!empty.length) {
              setAiNote({ text: 'Every day this week already has meals planned. Clear a day to replan it.' });
              return;
            }
            setAiBusy(true);
            setAiNote(null);
            try {
              // lib/weekPlanFill.ts: the same steps the voice assistant's plan_week runs.
              const added = (await fillEmptyDays(empty, { calories: profile.calorieTarget, protein: profile.proteinTarget })).length;
              setAiNote({ text: added ? `Planned ${added} meals across ${empty.length} day${empty.length === 1 ? '' : 's'}.` : 'The AI did not pick anything from your options. Try again.' });
              await load();
            } catch (e) {
              setAiNote({ text: e instanceof Error ? e.message : String(e), error: true });
            } finally {
              setAiBusy(false);
            }
          }}
          style={{ marginTop: SPACE.sm }}
        />
      </Card>

      {days.map((d) => {
        const dayEntries = entries.filter((e) => e.day === d);
        const tot = sumItems(dayEntries.flatMap((e) => e.items));
        return (
          <Card key={d} style={{ marginBottom: SPACE.sm }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Text style={{ color: t.text, fontWeight: '700', fontSize: 15 }}>{prettyDay(d)}</Text>
              <Text style={{ color: t.textDim, fontSize: 12 }}>
                {Math.round(tot.calories)}
                {profile ? ` / ${profile.calorieTarget}` : ''} kcal · P {Math.round(tot.protein_g)}
              </Text>
            </Row>
            {dayEntries.map((e) => (
              <Row key={e.id} style={{ paddingVertical: 6, borderTopWidth: 1, borderTopColor: t.border, marginTop: 6 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: e.loggedId ? t.textFaint : t.text, fontSize: 13, fontWeight: '600', textDecorationLine: e.loggedId ? 'line-through' : 'none' }} numberOfLines={1}>
                    {e.title}
                  </Text>
                  <Text style={{ color: t.textFaint, fontSize: 11 }}>
                    {CATEGORY_LABEL[e.category]} · {Math.round(e.totals.calories)} kcal{e.loggedId ? ' · logged' : ''}
                  </Text>
                </View>
                {!e.loggedId && d <= dayKey() ? (
                  <Pressable
                    onPress={async () => {
                      await logPlanEntry(e);
                      await load();
                      await refresh();
                    }}
                    style={{ paddingHorizontal: 10, height: 28, borderRadius: RADIUS.pill, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', marginRight: SPACE.sm }}>
                    <Text style={{ color: t.accentText, fontSize: 12, fontWeight: '800' }}>Log</Text>
                  </Pressable>
                ) : null}
                <Pressable
                  hitSlop={10}
                  onPress={async () => {
                    await deletePlanEntry(e.id);
                    await load();
                  }}>
                  <Ionicons name="close" size={16} color={t.textFaint} />
                </Pressable>
              </Row>
            ))}
            {addingDay === d ? (
              <AddToPlan
                day={d}
                onDone={async () => {
                  setAddingDay(null);
                  await load();
                }}
              />
            ) : (
              <Pressable onPress={() => setAddingDay(d)} style={{ marginTop: SPACE.sm }}>
                <Text style={{ color: t.accent, fontSize: 13, fontWeight: '700' }}>+ Plan a meal</Text>
              </Pressable>
            )}
          </Card>
        );
      })}
      <Muted style={{ marginTop: SPACE.sm }}>
        Planned meals also appear on Today for their day, ready to log with one tap.
      </Muted>
    </View>
  );
}

function AddToPlan({ day, onDone }: { day: string; onDone: () => Promise<void> }) {
  const t = useTheme();
  const [options, setOptions] = useState<OptionSource[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<MealCategory>(guessCategory());

  useEffect(() => {
    suggestionOptions().then((m) => setOptions([...m.values()]));
  }, []);

  const shown = (query.trim().length >= 2 ? options.filter((o) => matchesSearch(o.option.label, query)) : options.filter((o) => !o.option.id.startsWith('lib-'))).slice(0, 12);

  return (
    <View style={{ marginTop: SPACE.sm, paddingTop: SPACE.sm, borderTopWidth: 1, borderTopColor: t.border }}>
      <Row style={{ flexWrap: 'wrap', gap: 6, marginBottom: SPACE.sm }}>
        {MEAL_CATEGORIES.map((c) => (
          <Chip key={c} label={CATEGORY_LABEL[c]} selected={category === c} onPress={() => setCategory(c)} />
        ))}
      </Row>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search saved meals, recipes and menus"
        placeholderTextColor={t.textFaint}
        style={{ height: 42, borderWidth: 1, borderColor: t.border, borderRadius: RADIUS.md, paddingHorizontal: SPACE.md, color: t.text, backgroundColor: t.cardAlt, minWidth: 0 }}
      />
      {shown.length === 0 ? (
        <Text style={{ color: t.textFaint, fontSize: 12, marginTop: SPACE.sm }}>
          {query ? 'No matches.' : 'Save meals or recipes first, or search the menu library.'}
        </Text>
      ) : null}
      {shown.map((o) => (
        <Pressable
          key={o.option.id}
          onPress={async () => {
            await addPlanEntry(day, category, o.title, o.items);
            await onDone();
          }}
          style={{ paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: t.border }}>
          <Text style={{ color: t.text, fontSize: 13 }} numberOfLines={1}>
            {o.option.label}
          </Text>
          <Text style={{ color: t.textFaint, fontSize: 11 }}>
            {Math.round(o.option.calories)} kcal · P {Math.round(o.option.protein_g)}
          </Text>
        </Pressable>
      ))}
      <Pressable onPress={onDone} style={{ marginTop: SPACE.sm }}>
        <Text style={{ color: t.textDim, fontSize: 12 }}>Cancel</Text>
      </Pressable>
    </View>
  );
}

/* ------------------------------------------------------------------- shop */

function ShopTab() {
  const t = useTheme();
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [name, setName] = useState('');
  const [note, setNote] = useState<string | null>(null);

  const load = useCallback(async () => {
    setItems(await getShoppingList());
  }, []);
  // The list loads on mount, so the version is what shows items added by voice while this tab is open.
  const dataVersion = useDataVersion();
  useEffect(() => {
    if (dataVersion < 0) return; // read, so the React Compiler keeps it
    load();
  }, [load, dataVersion]);

  const fromPlan = async () => {
    const n = await shoppingFromPlan(dayKey(), addDays(dayKey(), 6));
    setNote(n ? `Added ${n} ingredient${n === 1 ? '' : 's'} from the next 7 days of your plan.` : 'Nothing planned for the next 7 days yet.');
    await load();
  };

  return (
    <View>
      <Button title="Add everything planned this week" variant="secondary" onPress={fromPlan} />
      {note ? <Banner tone="info">{note}</Banner> : null}
      <Row style={{ gap: SPACE.sm, marginTop: SPACE.md }}>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Add an item"
          placeholderTextColor={t.textFaint}
          onSubmitEditing={async () => {
            if (!name.trim()) return;
            await addShoppingItem(name);
            setName('');
            await load();
          }}
          style={{ flex: 1, minWidth: 0, height: 44, borderWidth: 1, borderColor: t.border, borderRadius: RADIUS.md, paddingHorizontal: SPACE.md, color: t.text, backgroundColor: t.card }}
        />
        <Button
          title="Add"
          onPress={async () => {
            if (!name.trim()) return;
            await addShoppingItem(name);
            setName('');
            await load();
          }}
        />
      </Row>
      <Card style={{ marginTop: SPACE.md }}>
        {items.length === 0 ? <Muted>Your list is empty.</Muted> : null}
        {items.map((i) => (
          <Row key={i.id} style={{ paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: t.border }}>
            <Pressable
              onPress={async () => {
                await toggleShoppingItem(i.id, !i.checked);
                await load();
              }}
              hitSlop={8}
              style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              <Ionicons name={i.checked ? 'checkbox' : 'square-outline'} size={20} color={i.checked ? t.accent : t.textDim} />
              <Text style={{ color: i.checked ? t.textFaint : t.text, fontSize: 14, marginLeft: SPACE.sm, flex: 1, textDecorationLine: i.checked ? 'line-through' : 'none' }}>
                {i.name}
                {i.amount ? <Text style={{ color: t.textFaint }}> · {i.amount}</Text> : null}
              </Text>
            </Pressable>
            <Pressable
              hitSlop={10}
              onPress={async () => {
                await deleteShoppingItem(i.id);
                await load();
              }}>
              <Ionicons name="close" size={16} color={t.textFaint} />
            </Pressable>
          </Row>
        ))}
        {items.some((i) => i.checked) ? (
          <Pressable
            onPress={async () => {
              await clearCheckedShopping();
              await load();
            }}
            style={{ marginTop: SPACE.sm }}>
            <Text style={{ color: t.textDim, fontSize: 12 }}>Clear ticked items</Text>
          </Pressable>
        ) : null}
      </Card>
    </View>
  );
}
