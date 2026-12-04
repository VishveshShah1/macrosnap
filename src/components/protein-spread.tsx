import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Card, H2, Row } from '@/components/kit';
import { useDataVersion } from '@/lib/dataVersion';
import { currentBodyweightKg } from '@/lib/db';
import { proteinSpread } from '@/lib/proteinSpread';
import { MACRO, RADIUS, SPACE, useTheme } from '@/lib/theme';
import { CATEGORY_LABEL, type MealEntry } from '@/lib/types';

/**
 * Whether each meal reached about 0.4 g of protein per kg of body weight.
 * Shown once something is logged for the day.
 */
export function ProteinSpreadCard({ entries, fallbackWeightKg }: { entries: MealEntry[]; fallbackWeightKg: number }) {
  const t = useTheme();
  const [weight, setWeight] = useState<number | null>(null);
  const dataVersion = useDataVersion();
  useFocusEffect(
    useCallback(() => {
      // Never true: the React Compiler keeps only deps a callback reads, and a voice change (a new weigh-in) must reload this.
      if (dataVersion < 0) return;
      currentBodyweightKg()
        .then((w) => setWeight(w ?? fallbackWeightKg))
        .catch(() => setWeight(fallbackWeightKg));
    }, [fallbackWeightKg, dataVersion]),
  );
  if (!weight) return null;
  const spread = proteinSpread(entries, weight);
  if (spread.logged === 0 || spread.target <= 0) return null;

  // The shortest logged meal gets one concrete fix.
  const short = spread.meals.filter((m) => m.logged && !m.hit).sort((a, b) => a.grams - b.grams)[0];
  return (
    <Card style={{ marginBottom: SPACE.md }}>
      <Row style={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
        <H2>Protein per meal</H2>
        <Text style={{ color: spread.hits >= 3 ? t.accent : t.textDim, fontSize: 12, fontWeight: '800' }}>
          {spread.hits} of {spread.logged} hit {spread.target} g
        </Text>
      </Row>
      <Row style={{ gap: SPACE.sm, marginTop: SPACE.md }}>
        {spread.meals.map((m) => {
          const pct = Math.min(1, m.grams / spread.target);
          return (
            <View
              key={m.category}
              accessibilityLabel={`${CATEGORY_LABEL[m.category]}: ${m.logged ? `${Math.round(m.grams)} grams of protein${m.hit ? ', target reached' : ''}` : 'nothing logged'}`}
              style={{ flex: 1, minWidth: 0, padding: SPACE.sm, borderRadius: RADIUS.md, backgroundColor: t.cardAlt, borderWidth: 1, borderColor: m.hit ? `${MACRO.protein}88` : t.border }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text numberOfLines={1} style={{ color: t.textDim, fontSize: 11, fontWeight: '700', flexShrink: 1 }}>
                  {CATEGORY_LABEL[m.category]}
                </Text>
                {m.hit ? <Ionicons name="checkmark-circle" size={13} color={MACRO.protein} /> : null}
              </Row>
              <Text style={{ color: m.logged ? t.text : t.textFaint, fontSize: 18, fontWeight: '800', marginTop: 2 }}>
                {m.logged ? Math.round(m.grams) : '–'}
                {m.logged ? <Text style={{ color: t.textDim, fontSize: 11, fontWeight: '700' }}> g</Text> : null}
              </Text>
              <View style={{ height: 5, borderRadius: 3, backgroundColor: t.isDark ? '#1C2029' : '#E2E6EC', marginTop: 6, overflow: 'hidden' }}>
                <View style={{ height: '100%', width: `${pct * 100}%`, backgroundColor: MACRO.protein, opacity: m.hit ? 1 : 0.55 }} />
              </View>
            </View>
          );
        })}
      </Row>
      {short ? (
        <Text style={{ color: t.textDim, fontSize: 12, marginTop: SPACE.md, lineHeight: 17 }}>
          {CATEGORY_LABEL[short.category]} had {Math.round(short.grams)} g. About {Math.max(1, Math.round(spread.target - short.grams))} g more there gets it
          to {spread.target} g: 2 eggs ≈ 12 g, a cup of Greek yogurt ≈ 17 g, a chicken breast ≈ 30 g.
        </Text>
      ) : null}
      <Text style={{ color: t.textFaint, fontSize: 11, marginTop: SPACE.sm, lineHeight: 16 }}>
        About 0.4 g per kg of body weight at each of 4 meals builds muscle best (Schoenfeld & Aragon, 2018).
      </Text>
    </Card>
  );
}
