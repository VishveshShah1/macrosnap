import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Card, Row } from '@/components/kit';
import { useDataVersion } from '@/lib/dataVersion';
import { SPACE, useTheme } from '@/lib/theme';
import { dismissReview, reviewCardDay, reviewDismissed, reviewWeek, savedReview, weekHasData, weekLabel } from '@/lib/weeklyReview';

/** Sunday to Tuesday on Today: your week in review is ready. */
export function WeeklyReviewCard() {
  const t = useTheme();
  const router = useRouter();
  const [card, setCard] = useState<{ week: string; headline: string | null } | null>(null);
  const dataVersion = useDataVersion();

  useFocusEffect(
    useCallback(() => {
      // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
      if (dataVersion < 0) return;
      let live = true;
      (async () => {
        if (!reviewCardDay()) return null;
        const w = reviewWeek();
        if (await reviewDismissed(w.start)) return null;
        const saved = await savedReview(w.start);
        if (saved) return { week: w.start, headline: saved.review.headline };
        return (await weekHasData(w.start, w.end)) ? { week: w.start, headline: null } : null;
      })()
        .then((c) => live && setCard(c))
        .catch(() => undefined);
      return () => {
        live = false;
      };
    }, [dataVersion]),
  );

  if (!card) return null;
  return (
    <Card onPress={() => router.push('/week')} style={{ marginBottom: SPACE.md, borderColor: t.accent, borderWidth: 1.5 }}>
      <Row style={{ alignItems: 'flex-start' }}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: `${t.accent}22`, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="calendar" size={19} color={t.accent} />
        </View>
        <View style={{ flex: 1, marginLeft: SPACE.md, minWidth: 0 }}>
          <Text style={{ color: t.textFaint, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 }}>{weekLabel(card.week).toUpperCase()}</Text>
          <Text style={{ color: t.text, fontWeight: '800', fontSize: 16, marginTop: 1 }}>Your week in review</Text>
          <Text style={{ color: t.textDim, fontSize: 13, marginTop: 2, lineHeight: 18 }} numberOfLines={2}>
            {card.headline ?? 'What went well, and the 3 things to change next week.'}
          </Text>
          <Text style={{ color: t.accent, fontWeight: '800', fontSize: 13, marginTop: SPACE.sm }}>Read it ›</Text>
        </View>
        <Pressable
          onPress={async () => {
            await dismissReview(card.week);
            setCard(null);
          }}
          hitSlop={10}
          accessibilityLabel="Hide this week's review">
          <Ionicons name="close" size={18} color={t.textFaint} />
        </Pressable>
      </Row>
    </Card>
  );
}
