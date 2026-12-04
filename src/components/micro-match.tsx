import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { suggestMatches } from '@/lib/microMatch';
import { loadNutrientDb } from '@/lib/nutrientDb';
import { GRADE_COLOUR, scoreFood, type FoodScore } from '@/lib/foodScore';
import type { DbFood, Match } from '@/lib/nutrientDb';
import type { FoodItem } from '@/lib/types';
import { RADIUS, SPACE, useTheme } from '@/lib/theme';

/**
 * Under each food on the review card: where its vitamins and minerals come
 * from, and a way to choose (or change) the USDA food it is matched to. This
 * is the user's check on the matcher, the same way the grams box is their
 * check on the portion estimate.
 */
export function MicroMatch({
  item,
  onPick,
  onClear,
}: {
  item: FoodItem;
  onPick: (food: DbFood) => void;
  onClear: () => void;
}) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(item.usda_query ?? item.name);
  const [results, setResults] = useState<Match[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setBusy(true);
    const id = setTimeout(() => {
      suggestMatches(query, 6)
        .then((r) => !cancelled && setResults(r))
        .catch(() => !cancelled && setResults([]))
        .finally(() => !cancelled && setBusy(false));
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [open, query]);

  const src = item.microSource;
  const measured = item.micros ? Object.keys(item.micros).length : 0;
  const line =
    src?.kind === 'usda'
      ? `${item.macrosFromUsda ? 'Macros + vitamins' : 'Vitamins'}: USDA · ${src.name}`
      : src?.kind === 'label'
        ? `From the label · ${measured} nutrient${measured === 1 ? '' : 's'} listed`
        : src?.kind === 'estimate'
          ? 'Old AI estimate'
          : 'No vitamin & mineral data';
  const missing = !item.micros;
  const action = src?.kind === 'usda' ? 'Change' : missing ? 'Find a match' : 'Match USDA';

  return (
    <View style={{ marginTop: SPACE.sm }}>
      <Pressable onPress={() => setOpen((v) => !v)} hitSlop={6} style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Ionicons name={missing ? 'alert-circle-outline' : 'flask-outline'} size={13} color={missing ? t.warn : t.textDim} />
        <Text style={{ color: missing ? t.warn : t.textDim, fontSize: 11, marginLeft: 5, flex: 1 }} numberOfLines={1}>
          {line}
        </Text>
        <FoodGradeChip item={item} />
        <Text style={{ color: t.accent, fontSize: 11, fontWeight: '700', marginLeft: SPACE.sm }}>{open ? 'Done' : action}</Text>
      </Pressable>

      {open ? (
        <View style={{ marginTop: SPACE.sm, borderWidth: 1, borderColor: t.border, borderRadius: RADIUS.md, padding: SPACE.sm }}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search USDA foods — e.g. chicken thigh roasted"
            placeholderTextColor={t.textFaint}
            autoCorrect={false}
            style={{ color: t.text, fontSize: 13, paddingVertical: 6, paddingHorizontal: 8, backgroundColor: t.cardAlt, borderRadius: RADIUS.sm, minWidth: 0 }}
          />
          {busy ? <ActivityIndicator color={t.accent} style={{ marginTop: SPACE.sm }} /> : null}
          {!busy && results.length === 0 ? (
            <Text style={{ color: t.textFaint, fontSize: 12, marginTop: SPACE.sm }}>No matches. Try fewer or more general words.</Text>
          ) : null}
          {results.map(({ food }) => {
            const chosen = src?.kind === 'usda' && src.fdcId === food.fdcId;
            return (
              <Pressable
                key={food.fdcId}
                onPress={() => {
                  onPick(food);
                  setOpen(false);
                }}
                style={{ paddingVertical: 7, borderTopWidth: 1, borderTopColor: t.border, flexDirection: 'row', alignItems: 'center' }}>
                <Text style={{ color: chosen ? t.accent : t.text, fontSize: 12, flex: 1 }} numberOfLines={2}>
                  {food.name}
                </Text>
                <Text style={{ color: t.textFaint, fontSize: 11, marginLeft: SPACE.sm }}>
                  {food.per100.kcal !== undefined ? `${Math.round(food.per100.kcal)} kcal/100g` : ''}
                </Text>
              </Pressable>
            );
          })}
          {item.micros ? (
            <Pressable
              onPress={() => {
                onClear();
                setOpen(false);
              }}
              style={{ paddingTop: SPACE.sm }}>
              <Text style={{ color: t.textFaint, fontSize: 11 }}>Remove vitamin & mineral data from this food</Text>
            </Pressable>
          ) : null}
          <Text style={{ color: t.textFaint, fontSize: 10, marginTop: SPACE.sm, lineHeight: 14 }}>
            {item.macrosFromUsda
              ? 'This food was described in words, so its calories and macros come from the USDA match too.'
              : 'Matching only sets the vitamins and minerals (and, for photo scans, potassium). Calories and macros stay as shown above.'}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

/**
 * The food's Nutri-Score grade (MyNetDiary calls this a Food Grade). Uses the
 * USDA category of its match where there is one: that decides drinks, fats,
 * red meat and whether it counts as fruit or vegetables.
 */
export function FoodGradeChip({ item }: { item: FoodItem }) {
  const [score, setScore] = useState<FoodScore | null>(null);
  const fdcId = item.microSource?.kind === 'usda' ? item.microSource.fdcId : null;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let category: string | undefined;
      if (fdcId) {
        try {
          category = (await loadNutrientDb()).byId.get(fdcId)?.category;
        } catch {
          category = undefined;
        }
      }
      if (!cancelled) setScore(scoreFood(item, category));
    })();
    return () => {
      cancelled = true;
    };
  }, [item, fdcId]);

  if (!score?.scored || !score.grade) return null;
  return (
    <View
      accessibilityLabel={`Nutri-Score ${score.grade}`}
      style={{ marginLeft: SPACE.sm, width: 18, height: 18, borderRadius: 4, backgroundColor: GRADE_COLOUR[score.grade], alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#fff', fontSize: 11, fontWeight: '900' }}>{score.grade}</Text>
    </View>
  );
}
