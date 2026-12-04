import { useCallback, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Card, H2, Muted, Row, Screen } from '@/components/kit';
import { RankEmblem } from '@/components/rank-emblem';
import { MUSCLE_LABEL } from '@/lib/exercises';
import { useApp } from '@/lib/store';
import { GRADIENT, RADIUS, SPACE, useTheme } from '@/lib/theme';
import { kgToUnit } from '@/lib/units';
import { badgesFor, levelFor, partRanks, TIER_COLOUR, TIERS, trainingStats, xpFor, type Badge, type PartRank, type TrainingStats } from '@/lib/workout';

/** Level, XP, a rank per muscle group and badges — Liftoff-style. */
export default function RanksScreen() {
  const t = useTheme();
  const { unit } = useApp();
  const [stats, setStats] = useState<TrainingStats | null>(null);
  const [ranks, setRanks] = useState<PartRank[]>([]);

  useFocusEffect(
    useCallback(() => {
      trainingStats().then(setStats);
      partRanks().then(setRanks);
    }, []),
  );

  if (!stats) return <Screen edges={[]}><ActivityIndicator color={t.accent} /></Screen>;
  const xp = xpFor(stats);
  const lvl = levelFor(xp);
  const badges = badgesFor(stats);
  const earned = badges.filter((b) => b.earned).length;

  return (
    <Screen edges={[]}>
      <Card style={{ marginBottom: SPACE.md }}>
        <Row style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <View>
            <Text style={{ color: t.textDim, fontSize: 12, fontWeight: '700', letterSpacing: 0.5 }}>LEVEL</Text>
            <Text style={{ color: t.text, fontSize: 48, fontWeight: '800', letterSpacing: -2, lineHeight: 52 }}>{lvl.level}</Text>
          </View>
          <Text style={{ color: t.textDim, fontSize: 13 }}>{xp.toLocaleString()} XP</Text>
        </Row>
        <View style={{ height: 10, borderRadius: 5, backgroundColor: t.cardAlt, overflow: 'hidden', marginTop: SPACE.sm }}>
          <View style={{ height: '100%', width: `${(lvl.into / lvl.span) * 100}%`, backgroundColor: GRADIENT[0], borderRadius: 5 }} />
        </View>
        <Text style={{ color: t.textFaint, fontSize: 12, marginTop: 4 }}>
          {lvl.span - lvl.into} XP to level {lvl.level + 1} · 10 per set, 50 per workout day, 100 per PR, 25 per finished session
        </Text>
        <Row style={{ justifyContent: 'space-around', marginTop: SPACE.md }}>
          <Mini label="workouts" value={stats.workouts} />
          <Mini label="sets" value={stats.workSets} />
          <Mini label="PRs" value={stats.prs} />
          <Mini label="week streak" value={stats.weekStreak} />
        </Row>
      </Card>

      <H2>Ranks</H2>
      <Muted style={{ marginBottom: SPACE.sm }}>
        From your best estimated 1-rep max in each group, compared with your bodyweight. Machine weights read heavier than free weights, so treat it as a game.
      </Muted>
      {ranks.map((r) => {
        const colour = r.tier ? TIER_COLOUR[r.tier] : t.textFaint;
        const next = r.tier ? TIERS[TIERS.indexOf(r.tier) + 1] : TIERS[0];
        return (
          <Card key={r.part} style={{ marginBottom: SPACE.sm, padding: SPACE.md }}>
            <Row>
              <RankEmblem colour={r.tier ? colour : '#6B7280'} muted={!r.tier} level={r.tier ? TIERS.indexOf(r.tier) : 0} size={72} />
              <View style={{ flex: 1, marginLeft: SPACE.md }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <Text style={{ color: t.text, fontWeight: '800', fontSize: 15 }}>{MUSCLE_LABEL[r.part]}</Text>
                  <Text style={{ color: colour, fontWeight: '800' }}>{r.tier ?? 'Unranked'}</Text>
                </Row>
                <View style={{ height: 6, borderRadius: 3, backgroundColor: t.cardAlt, overflow: 'hidden', marginTop: 6 }}>
                  <View style={{ height: '100%', width: `${r.progress * 100}%`, backgroundColor: colour }} />
                </View>
                <Text style={{ color: t.textDim, fontSize: 11, marginTop: 4 }}>
                  {r.bestExercise
                    ? `${r.bestExercise}: e1RM ${Math.round(kgToUnit(r.bestE1rmKg, unit))} ${unit} (${r.ratio.toFixed(2)}× bodyweight)${next ? ` · next: ${next}` : ''}`
                    : 'Log a weighted set to get ranked'}
                </Text>
              </View>
            </Row>
          </Card>
        );
      })}

      <Row style={{ justifyContent: 'space-between', marginTop: SPACE.md, marginBottom: SPACE.sm }}>
        <H2>Badges</H2>
        <Text style={{ color: t.textDim, fontSize: 13 }}>
          {earned}/{badges.length}
        </Text>
      </Row>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm }}>
        {badges.map((b) => (
          <BadgeTile key={b.id} b={b} />
        ))}
      </View>
    </Screen>
  );
}

function BadgeTile({ b }: { b: Badge }) {
  const t = useTheme();
  return (
    <View style={{ width: '31%', flexGrow: 1, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: b.earned ? t.accent : t.border, backgroundColor: b.earned ? `${t.accent}18` : t.card, padding: SPACE.sm, alignItems: 'center', opacity: b.earned ? 1 : 0.5 }}>
      <Ionicons name={b.icon as never} size={22} color={b.earned ? t.accent : t.textFaint} />
      <Text style={{ color: t.text, fontWeight: '800', fontSize: 12, marginTop: 4, textAlign: 'center' }}>{b.label}</Text>
      <Text style={{ color: t.textDim, fontSize: 10, textAlign: 'center', marginTop: 2 }}>{b.detail}</Text>
    </View>
  );
}

function Mini({ label, value }: { label: string; value: number }) {
  const t = useTheme();
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ color: t.text, fontSize: 18, fontWeight: '800' }}>{value}</Text>
      <Text style={{ color: t.textFaint, fontSize: 11 }}>{label}</Text>
    </View>
  );
}
