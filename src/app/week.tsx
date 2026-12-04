import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Button, Card, H2, Muted, Row, Screen } from '@/components/kit';
import { aiKeyReady } from '@/lib/aiReady';
import { addDays } from '@/lib/day';
import { useApp } from '@/lib/store';
import { MACRO, RADIUS, SPACE, useTheme } from '@/lib/theme';
import { kgToUnit } from '@/lib/units';
import {
  buildReview,
  dismissReview,
  reviewWeek,
  savedReview,
  savedReviews,
  weekLabel,
  type WeeklyReview,
  type WeekStats,
} from '@/lib/weeklyReview';

/**
 * The weekly review: the week's numbers, what went well, three things to
 * change, and one focus. Opens on the current week (written the first time
 * it's opened), with earlier weeks one tap away.
 */
export default function WeekScreen() {
  const t = useTheme();
  const router = useRouter();
  const { unit } = useApp();
  const params = useLocalSearchParams<{ week?: string }>();
  const current = reviewWeek();
  const [week, setWeek] = useState(params.week ?? current.start);
  const [review, setReview] = useState<WeeklyReview | null>(null);
  const [past, setPast] = useState<WeeklyReview[]>([]);
  const [state, setState] = useState<'loading' | 'writing' | 'ready' | 'empty'>('loading');
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiReady, setAiReady] = useState(false);

  const write = useCallback(
    async (start: string) => {
      setState('writing');
      setAiError(null);
      const res = await buildReview({ start, end: addDays(start, 6) }, unit);
      setReview(res.review);
      setAiError(res.aiError);
      setState(res.review ? 'ready' : 'empty');
      setPast(await savedReviews());
    },
    [unit],
  );

  useEffect(() => {
    let live = true;
    (async () => {
      setState('loading');
      setAiReady(await aiKeyReady().catch(() => false));
      const saved = await savedReview(week);
      setPast(await savedReviews());
      if (!live) return;
      if (saved) {
        setReview(saved);
        setState('ready');
      } else {
        await write(week);
      }
      // Reading it is the point of the Today card; it can go now.
      if (week === current.start) await dismissReview(week);
    })().catch(() => setState('empty'));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [week]);

  const weeks = [...new Set([current.start, ...past.map((p) => p.week)])].sort().reverse();

  return (
    <Screen edges={[]}>
      {weeks.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: SPACE.md }} contentContainerStyle={{ gap: SPACE.sm }}>
          {weeks.map((w) => (
            <Pressable
              key={w}
              onPress={() => setWeek(w)}
              style={{ paddingHorizontal: 12, height: 32, borderRadius: RADIUS.pill, justifyContent: 'center', borderWidth: 1, borderColor: w === week ? t.accent : t.border, backgroundColor: w === week ? t.accent : t.cardAlt }}>
              <Text style={{ color: w === week ? t.accentText : t.text, fontSize: 12, fontWeight: '700' }}>{weekLabel(w)}</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}

      <Text style={{ color: t.textFaint, fontSize: 12, fontWeight: '800', letterSpacing: 0.5 }}>{weekLabel(week).toUpperCase()}</Text>

      {state === 'loading' || state === 'writing' ? (
        <View style={{ alignItems: 'center', paddingVertical: SPACE.xl * 2 }}>
          <ActivityIndicator color={t.accent} />
          <Muted>{state === 'writing' ? (aiReady ? 'Reading your week and writing your review…' : 'Adding up your week…') : 'Loading…'}</Muted>
        </View>
      ) : state === 'empty' || !review ? (
        <Card style={{ marginTop: SPACE.md, alignItems: 'center', paddingVertical: SPACE.xl }}>
          <Ionicons name="calendar-outline" size={30} color={t.textFaint} />
          <Text style={{ color: t.text, fontWeight: '700', marginTop: SPACE.md, fontSize: 15 }}>Nothing logged that week</Text>
          <Muted>Log food or a workout and the review writes itself on Sunday.</Muted>
        </Card>
      ) : (
        <ReviewBody review={review} unit={unit} />
      )}

      {state === 'ready' && review ? (
        <>
          <Text style={{ color: t.textFaint, fontSize: 11, marginTop: SPACE.md, lineHeight: 16 }}>
            {review.source === 'ai'
              ? 'Written by your AI from the numbers above, nothing else. Not medical advice.'
              : 'Written from the numbers above by simple rules.'}
            {aiError ? ` The AI couldn’t write it this time (${aiError}).` : ''}
          </Text>
          {review.source !== 'ai' && !aiReady ? (
            <Pressable onPress={() => router.push('/keys')} hitSlop={6} style={{ marginTop: SPACE.sm }}>
              <Text style={{ color: t.accent, fontWeight: '800', fontSize: 13 }}>Turn on the AI for a personal review ›</Text>
            </Pressable>
          ) : null}
          {aiReady ? <Button title="Rewrite with the latest numbers" variant="ghost" onPress={() => write(week)} style={{ marginTop: SPACE.md }} /> : null}
        </>
      ) : null}
      <Button title="Done" onPress={() => router.back()} style={{ marginTop: SPACE.md }} />
    </Screen>
  );
}

function ReviewBody({ review, unit }: { review: WeeklyReview; unit: 'kg' | 'lb' }) {
  const t = useTheme();
  const { review: r, stats } = review;
  return (
    <>
      <Text style={{ color: t.text, fontSize: 22, fontWeight: '800', letterSpacing: -0.4, marginTop: 4, lineHeight: 28 }}>{r.headline}</Text>

      <StatGrid s={stats} unit={unit} />

      <View style={{ marginTop: SPACE.lg }}>
        <H2>What went well</H2>
      </View>
      <Card style={{ marginTop: SPACE.sm }}>
        {r.wins.map((w, i) => (
          <Row key={i} style={{ alignItems: 'flex-start', marginTop: i ? SPACE.md : 0 }}>
            <Ionicons name="checkmark-circle" size={20} color="#3DDC97" style={{ marginTop: 1 }} />
            <View style={{ flex: 1, marginLeft: SPACE.sm }}>
              <Text style={{ color: t.text, fontWeight: '700', fontSize: 15 }}>{w.title}</Text>
              <Text style={{ color: t.textDim, fontSize: 13, marginTop: 2, lineHeight: 18 }}>{w.detail}</Text>
            </View>
          </Row>
        ))}
      </Card>

      <View style={{ marginTop: SPACE.lg }}>
        <H2>3 things to change</H2>
      </View>
      {r.changes.map((c, i) => (
        <Card key={i} style={{ marginTop: SPACE.sm }}>
          <Row style={{ alignItems: 'flex-start' }}>
            <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: t.accentText, fontWeight: '900', fontSize: 13 }}>{i + 1}</Text>
            </View>
            <View style={{ flex: 1, marginLeft: SPACE.md }}>
              <Text style={{ color: t.text, fontWeight: '800', fontSize: 16 }}>{c.title}</Text>
              <Text style={{ color: t.textDim, fontSize: 13, marginTop: 4, lineHeight: 18 }}>{c.why}</Text>
              <Row style={{ alignItems: 'flex-start', marginTop: 6 }}>
                <Ionicons name="arrow-forward" size={14} color={t.accent} style={{ marginTop: 2 }} />
                <Text style={{ color: t.text, fontSize: 13, marginLeft: 6, flex: 1, lineHeight: 18 }}>{c.how}</Text>
              </Row>
            </View>
          </Row>
        </Card>
      ))}

      <View style={{ marginTop: SPACE.lg, padding: SPACE.md, borderRadius: RADIUS.lg, backgroundColor: `${t.accent}18`, borderWidth: 1, borderColor: `${t.accent}66` }}>
        <Text style={{ color: t.accent, fontSize: 11, fontWeight: '800', letterSpacing: 0.5 }}>NEXT WEEK’S FOCUS</Text>
        <Text style={{ color: t.text, fontSize: 16, fontWeight: '700', marginTop: 4, lineHeight: 22 }}>{r.focus}</Text>
      </View>
    </>
  );
}

function StatGrid({ s, unit }: { s: WeekStats; unit: 'kg' | 'lb' }) {
  const t = useTheme();
  const r = Math.round;
  const trend = s.trendStart != null && s.trendEnd != null ? Math.round(kgToUnit(s.trendEnd - s.trendStart, unit) * 10) / 10 : null;
  const tiles: { label: string; value: string; sub: string; colour?: string }[] = [
    { label: 'Calories', value: s.avgKcal != null ? String(r(s.avgKcal)) : '–', sub: `a day · target ${s.calorieTarget}`, colour: MACRO.calories },
    { label: 'Protein', value: s.avgProtein != null ? `${r(s.avgProtein)} g` : '–', sub: `a day · target ${s.proteinTarget} g`, colour: MACRO.protein },
    { label: 'Days logged', value: `${s.daysLogged}/7`, sub: s.previous ? `${s.previous.daysLogged}/7 the week before` : 'food diary' },
    { label: 'Workouts', value: String(s.workouts), sub: `${s.workSets} working sets${s.cardioMinutes ? ` · ${r(s.cardioMinutes)} min cardio` : ''}`, colour: MACRO.carbs },
  ];
  if (trend !== null) tiles.push({ label: 'Trend weight', value: trend === 0 ? 'No change' : `${trend > 0 ? '+' : '−'}${Math.abs(trend)} ${unit}`, sub: `${s.weighIns} weigh-in${s.weighIns === 1 ? '' : 's'}` });
  if (s.prs.length) tiles.push({ label: 'New records', value: String(s.prs.length), sub: s.prs[0].name, colour: MACRO.fat });
  if (s.sleepAvg != null) tiles.push({ label: 'Sleep', value: `${Math.round(s.sleepAvg * 10) / 10} h`, sub: 'a night' });
  if (s.stepsAvg != null) tiles.push({ label: 'Steps', value: r(s.stepsAvg).toLocaleString('en-US'), sub: 'a day' });
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm, marginTop: SPACE.md }}>
      {tiles.map((x) => (
        <View key={x.label} style={{ width: '48%', flexGrow: 1, padding: SPACE.md, borderRadius: RADIUS.md, backgroundColor: t.card, borderWidth: 1, borderColor: t.border }}>
          <Text style={{ color: t.textDim, fontSize: 11, fontWeight: '700' }}>{x.label.toUpperCase()}</Text>
          <Text style={{ color: x.colour ?? t.text, fontSize: 22, fontWeight: '800', marginTop: 2 }}>{x.value}</Text>
          <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 1 }} numberOfLines={1}>
            {x.sub}
          </Text>
        </View>
      ))}
    </View>
  );
}
