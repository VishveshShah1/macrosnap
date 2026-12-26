import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Button, Card, H2, Muted, Row } from '@/components/kit';
import { MACRO, RADIUS, SPACE, useTheme } from '@/lib/theme';
import {
  findLibraryItems,
  FOOD_SOURCES,
  libraryItemToFood,
  type LibraryItem,
} from '@/lib/foodLibrary';
import { plateItems, recipeFood } from '@/lib/indianFood';
import { setPendingScan } from '@/lib/pending';
import type { MealCategory } from '@/lib/types';

/**
 * Whole-item foods counted in units rather than grams.
 *
 * Nobody knows what a Big Mac weighs or how many grams an egg is, so this picker
 * asks how many you had. Grams still ride along underneath so the review card,
 * the guards and the totals all keep working unchanged.
 */
export function MenusPanel({ category, day }: { category: MealCategory; day: string }) {
  const t = useTheme();
  const router = useRouter();
  const [sourceId, setSourceId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<LibraryItem | null>(null);
  const [size, setSize] = useState(0);
  const [count, setCount] = useState(1);

  const searching = query.trim().length >= 2;
  const results = searching
    ? findLibraryItems(query)
    : [];
  const source = FOOD_SOURCES.find((f) => f.id === sourceId) ?? null;

  const serving = picked?.recipe?.servings[size];
  const portion = (item: LibraryItem, n: number) => {
    if (!item.recipe || !serving) return libraryItemToFood(item, n);
    const food = recipeFood(item.recipe, n * serving.grams);
    return { ...food, name: n === 1 ? food.name : n + ' × ' + food.name };
  };
  const add = () => {
    if (!picked) return;
    setPendingScan({
      title: count === 1 ? picked.name : `${count} × ${picked.name}`,
      items: plateItems(portion(picked, count)),
      day,
      photoUri: null,
      confidence: null,
      source: 'manual',
      category,
      warnings: [],
      notes: picked.recipe ? 'Home recipe estimate. Review portions and cooking fat.' :
        'Published nutrition information, rounded. Chains reformulate and portions vary by country, so treat it as a good estimate.',
    });
    setPicked(null);
    setCount(1);
    router.push('/review');
  };

  // Step 2: how many of it did you have.
  if (picked) {
    const preview = portion(picked, count);
    const one = portion(picked, 1);
    return (
      <Card style={{ marginBottom: SPACE.md }}>
        <H2>{picked.name}</H2>
        <Muted>
          One {serving?.unit ?? picked.unit} is about {one.estimated_grams} g · {one.calories} kcal
        </Muted>
        {picked.recipe && picked.recipe.servings.length > 1 && (
          <Row style={{ flexWrap: 'wrap', gap: SPACE.sm, marginTop: SPACE.sm }}>
            {picked.recipe.servings.map((s, i) => (
              <Pressable key={i} onPress={() => setSize(i)} accessibilityRole="radio" accessibilityState={{ checked: size === i }} aria-checked={size === i}
                style={{ padding: SPACE.sm, borderRadius: RADIUS.md, borderWidth: 1, borderColor: size === i ? t.accent : t.border }}>
                <Text style={{ color: t.text }}>{s.label} · {s.grams} g</Text>
              </Pressable>
            ))}
          </Row>
        )}
        {picked.recipe?.estimated ? <Muted>{picked.recipe.estimated}</Muted> : picked.estimated ? (
          <View style={{ marginTop: SPACE.sm }}>
            <Text style={{ color: t.warn, fontSize: 12, lineHeight: 17 }}>
              Estimated — this item&apos;s nutrition is not published, so the figures are a
              considered guess rather than official data.
            </Text>
          </View>
        ) : null}

        <Text style={{ color: t.textDim, fontSize: 11, fontWeight: '700', marginTop: SPACE.lg }}>
          HOW MANY?
        </Text>
        <Row style={{ marginTop: SPACE.sm, alignItems: 'center' }}>
          <Pressable
            onPress={() => setCount((c) => Math.max(0.5, Math.round((c - 0.5) * 2) / 2))}
            style={[styles.countBtn, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
            <Ionicons name="remove" size={18} color={t.text} />
          </Pressable>
          <View style={{ alignItems: 'center', flex: 1 }}>
            <Text style={{ color: t.text, fontSize: 30, fontWeight: '800' }}>{count}</Text>
            <Text style={{ color: t.textFaint, fontSize: 12 }}>
              {serving?.unit ?? picked.unit}
              {count === 1 ? '' : 's'}
            </Text>
          </View>
          <Pressable
            onPress={() => setCount((c) => Math.min(20, Math.round((c + 0.5) * 2) / 2))}
            style={[styles.countBtn, { backgroundColor: t.accent, borderColor: t.accent }]}>
            <Ionicons name="add" size={18} color={t.accentText} />
          </Pressable>
        </Row>

        <Row style={{ justifyContent: 'space-between', marginTop: SPACE.lg }}>
          <Metric label="kcal" value={Math.round(preview.calories)} color={MACRO.calories} />
          <Metric label="protein" value={Math.round(preview.protein_g)} color={MACRO.protein} suffix="g" />
          <Metric label="carbs" value={Math.round(preview.carbs_g)} color={MACRO.carbs} suffix="g" />
          <Metric label="fat" value={Math.round(preview.fat_g)} color={MACRO.fat} suffix="g" />
        </Row>

        <Button title="Add to log" onPress={add} style={{ marginTop: SPACE.lg }} />
        <Button
          title="Back"
          variant="ghost"
          onPress={() => setPicked(null)}
          style={{ marginTop: SPACE.sm }}
        />
      </Card>
    );
  }

  return (
    <View>
      <View style={[styles.searchBox, { backgroundColor: t.card, borderColor: t.border }]}>
        <Ionicons name="search" size={16} color={t.textFaint} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search menus and recipes, e.g. bhindi"
          placeholderTextColor={t.textFaint}
          style={{ flex: 1, color: t.text, fontSize: 15, marginLeft: SPACE.sm, height: 46 }}
          autoCorrect={false}
        />
      </View>

      {searching ? (
        results.length === 0 ? (
          <Muted>Nothing matches. Try the AI scan or a barcode instead.</Muted>
        ) : (
          results.map((e, i) => (
            <Card
              key={`${e.source.id}-${e.item.name}-${i}`}
              onPress={() => {
                setPicked(e.item);
                setSize(0);
                setCount(1);
              }}
              style={{ marginBottom: SPACE.sm, padding: SPACE.md }}>
              <Row>
                <Text style={{ color: t.text, fontWeight: '600', fontSize: 14, flex: 1 }}>
                  {e.item.name}
                </Text>
                {e.item.estimated ? (
                  <View style={[styles.estBadge, { borderColor: t.warn }]}>
                    <Text style={{ color: t.warn, fontSize: 9, fontWeight: '800' }}>EST</Text>
                  </View>
                ) : null}
              </Row>
              <Text style={{ color: t.textDim, fontSize: 12, marginTop: 3 }}>
                {e.source.name} · {e.item.calories} kcal per {e.item.unit} · P {e.item.protein_g} · C{' '}
                {e.item.carbs_g} · F {e.item.fat_g}
              </Text>
            </Card>
          ))
        )
      ) : source ? (
        <>
          <Row style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACE.md }}>
            <View style={{ flex: 1 }}>
              <H2>{source.name}</H2>
              {source.note ? <Muted>{source.note}</Muted> : null}
            </View>
            <Pressable onPress={() => setSourceId(null)} hitSlop={8}>
              <Text style={{ color: t.accent, fontSize: 13, fontWeight: '700' }}>All menus</Text>
            </Pressable>
          </Row>
          {source.items.map((item) => (
            <Card
              key={item.name}
              onPress={() => {
                setPicked(item);
                setSize(0);
                setCount(1);
              }}
              style={{ marginBottom: SPACE.sm, padding: SPACE.md }}>
              <Row>
                <View style={{ flex: 1 }}>
                  <Row>
                    <Text style={{ color: t.text, fontWeight: '600', fontSize: 14, flex: 1 }}>
                      {item.name}
                    </Text>
                    {item.estimated ? (
                      <View style={[styles.estBadge, { borderColor: t.warn }]}>
                        <Text style={{ color: t.warn, fontSize: 9, fontWeight: '800' }}>EST</Text>
                      </View>
                    ) : null}
                  </Row>
                  <Text style={{ color: t.textDim, fontSize: 12, marginTop: 3 }}>
                    per {item.unit} · P {item.protein_g} · C {item.carbs_g} · F {item.fat_g}
                  </Text>
                </View>
                <Text style={{ color: MACRO.calories, fontSize: 16, fontWeight: '800' }}>
                  {item.calories}
                </Text>
              </Row>
            </Card>
          ))}
        </>
      ) : (
        <>
          <Muted>
            Choose a serving from a menu or home recipe. Indian dishes show normal oil here. Your household setting applies when you open a dish.
          </Muted>
          <View style={{ marginTop: SPACE.md }}>
            {FOOD_SOURCES.map((f) => (
              <Card
                key={f.id}
                onPress={() => setSourceId(f.id)}
                style={{ marginBottom: SPACE.sm, padding: SPACE.md }}>
                <Row>
                  <Ionicons
                    name={f.kind === 'basics' ? 'nutrition-outline' : 'fast-food-outline'}
                    size={20}
                    color={f.kind === 'basics' ? t.accent : MACRO.calories}
                  />
                  <View style={{ flex: 1, marginLeft: SPACE.md }}>
                    <Text style={{ color: t.text, fontWeight: '700', fontSize: 15 }}>{f.name}</Text>
                    <Text style={{ color: t.textFaint, fontSize: 12, marginTop: 2 }}>
                      {f.items.length} items{f.note ? ` · ${f.note}` : ''}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={t.textFaint} />
                </Row>
              </Card>
            ))}
          </View>
        </>
      )}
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
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACE.md,
    marginBottom: SPACE.md,
  },
  estBadge: {
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 5,
    paddingVertical: 1,
    marginLeft: 6,
  },
  countBtn: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
