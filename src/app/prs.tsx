import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Card, H1, H2, Muted, Row, Screen } from '@/components/kit';
import { MACRO, RADIUS, SPACE, useTheme } from '@/lib/theme';
import { getAllPRs, getTimedBests, type ExercisePRSummary } from '@/lib/db';
import { formatDuration, loadLabel } from '@/lib/setFormat';
import { matchesSearch } from '@/lib/search';
import { ExerciseThumb } from '@/components/exercise-thumb';
import { kgToUnit } from '@/lib/units';
import { useApp } from '@/lib/store';
import { prettyDay } from '@/lib/day';
import { MUSCLE_LABEL, type MuscleGroup } from '@/lib/exercises';

type SortKey = 'name' | 'heaviest' | 'recent';

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'name', label: 'A–Z' },
  { key: 'heaviest', label: 'Heaviest' },
  { key: 'recent', label: 'Recent' },
];

export default function PRBoardScreen() {
  const t = useTheme();
  const router = useRouter();
  const { unit } = useApp();

  const [prs, setPrs] = useState<ExercisePRSummary[]>([]);
  const [holds, setHolds] = useState<ExercisePRSummary[]>([]);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('name');

  useFocusEffect(
    useCallback(() => {
      getAllPRs().then(setPrs);
      getTimedBests().then(setHolds);
    }, []),
  );

  const shown = useMemo(() => {
    const filtered = prs.filter((p) => matchesSearch(p.exercise.name, query));
    const sorted = [...filtered];
    if (sort === 'heaviest') sorted.sort((a, b) => b.best.weightKg - a.best.weightKg);
    else if (sort === 'recent') sorted.sort((a, b) => b.lastTrained.localeCompare(a.lastTrained));
    else sorted.sort((a, b) => a.exercise.name.localeCompare(b.exercise.name));
    return sorted;
  }, [prs, query, sort]);

  // Only real loads compete for heaviest: a pull-up's load is mostly your body weight.
  const heaviest = useMemo(
    () =>
      prs
        .filter((p) => p.exercise.kind === 'weight')
        .reduce<ExercisePRSummary | undefined>((best, p) => (p.best.weightKg > (best?.best.weightKg ?? 0) ? p : best), undefined),
    [prs],
  );

  return (
    <Screen edges={[]}>
      <H1>Personal records</H1>
      <Muted>
        Your heaviest logged set on every machine. Tap one to see its full history and add sets.
      </Muted>

      {prs.length === 0 && holds.length === 0 ? (
        <Card style={{ marginTop: SPACE.xl, alignItems: 'center', paddingVertical: SPACE.xl }}>
          <Ionicons name="trophy-outline" size={30} color={t.textFaint} />
          <Text style={{ color: t.text, fontWeight: '700', marginTop: SPACE.md, fontSize: 15 }}>
            No records yet
          </Text>
          <Muted>Log a weighted set and it shows up here</Muted>
        </Card>
      ) : (
        <>
          {heaviest ? (
            <Card style={{ marginTop: SPACE.lg, marginBottom: SPACE.md }}>
              <Text style={{ color: t.textDim, fontSize: 11, fontWeight: '700', letterSpacing: 0.4 }}>
                HEAVIEST LIFT OVERALL
              </Text>
              <Row style={{ alignItems: 'baseline', marginTop: SPACE.sm }}>
                <Text style={{ color: MACRO.fat, fontSize: 32, fontWeight: '800', letterSpacing: -1 }}>
                  {Math.round(kgToUnit(heaviest.best.weightKg, unit) * 10) / 10}
                </Text>
                <Text style={{ color: t.textDim, fontSize: 15, fontWeight: '700', marginLeft: 4 }}>
                  {unit} × {heaviest.best.reps}
                </Text>
              </Row>
              <Text style={{ color: t.text, fontSize: 14, fontWeight: '600', marginTop: 2 }}>
                {heaviest.exercise.name}
              </Text>
            </Card>
          ) : null}

          <View style={[styles.searchBox, { backgroundColor: t.card, borderColor: t.border }]}>
            <Ionicons name="search" size={15} color={t.textFaint} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Find a machine"
              placeholderTextColor={t.textFaint}
              style={{ flex: 1, color: t.text, fontSize: 15, marginLeft: SPACE.sm, height: 44 }}
              autoCorrect={false}
            />
          </View>

          <Row style={{ marginTop: SPACE.md, marginBottom: SPACE.lg }}>
            {SORTS.map((s) => (
              <Pressable
                key={s.key}
                onPress={() => setSort(s.key)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: sort === s.key ? t.accent : t.cardAlt,
                    borderColor: sort === s.key ? t.accent : t.border,
                  },
                ]}>
                <Text
                  style={{
                    color: sort === s.key ? t.accentText : t.text,
                    fontWeight: '700',
                    fontSize: 12,
                  }}>
                  {s.label}
                </Text>
              </Pressable>
            ))}
          </Row>

          {shown.map((p) => (
            <Card
              key={p.exercise.id}
              onPress={() =>
                router.push({ pathname: '/log-exercise', params: { id: String(p.exercise.id) } })
              }
              style={{ marginBottom: SPACE.sm, padding: SPACE.md }}>
              <Row>
                <ExerciseThumb exercise={p.exercise} size={40} />
                <View style={{ flex: 1, marginLeft: SPACE.md }}>
                  <Text style={{ color: t.text, fontWeight: '700', fontSize: 15 }} numberOfLines={1}>
                    {p.exercise.name}
                  </Text>
                  <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 2 }}>
                    {MUSCLE_LABEL[p.exercise.muscleGroup as MuscleGroup] ?? p.exercise.muscleGroup} ·{' '}
                    {p.sessions} session{p.sessions === 1 ? '' : 's'} · last {prettyDay(p.lastTrained)}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  {p.exercise.kind === 'bodyweight' || p.exercise.kind === 'assisted' ? (
                    <Text style={{ color: MACRO.fat, fontSize: 15, fontWeight: '800' }}>{loadLabel(p.best, p.exercise.kind, unit)}</Text>
                  ) : (
                    <Text style={{ color: MACRO.fat, fontSize: 17, fontWeight: '800' }}>
                      {Math.round(kgToUnit(p.best.weightKg, unit) * 10) / 10}
                      <Text style={{ fontSize: 12, color: t.textDim }}> {unit}</Text>
                    </Text>
                  )}
                  <Text style={{ color: t.textFaint, fontSize: 11 }}>
                    × {p.best.reps} · 1RM {Math.round(kgToUnit(p.e1rm, unit))}
                  </Text>
                </View>
              </Row>
            </Card>
          ))}

          {shown.length === 0 && prs.length > 0 ? <Muted>No machine matches that.</Muted> : null}

          {holds.length > 0 ? (
            <>
              <View style={{ marginTop: SPACE.lg, marginBottom: SPACE.sm }}>
                <H2>Longest holds</H2>
              </View>
              {holds
                .filter((h) => matchesSearch(h.exercise.name, query))
                .map((h) => (
                  <Card
                    key={h.exercise.id}
                    onPress={() => router.push({ pathname: '/log-exercise', params: { id: String(h.exercise.id) } })}
                    style={{ marginBottom: SPACE.sm, padding: SPACE.md }}>
                    <Row>
                      <ExerciseThumb exercise={h.exercise} size={40} />
                      <View style={{ flex: 1, marginLeft: SPACE.md }}>
                        <Text style={{ color: t.text, fontWeight: '700', fontSize: 15 }} numberOfLines={1}>
                          {h.exercise.name}
                        </Text>
                        <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 2 }}>
                          {h.sessions} session{h.sessions === 1 ? '' : 's'} · last {prettyDay(h.lastTrained)}
                        </Text>
                      </View>
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={{ color: MACRO.fat, fontSize: 17, fontWeight: '800' }}>{formatDuration(h.best.durationS ?? 0)}</Text>
                        <Text style={{ color: t.textFaint, fontSize: 11 }}>
                          {h.best.weightKg > 0 ? `+${Math.round(kgToUnit(h.best.weightKg, unit) * 10) / 10} ${unit}` : 'longest hold'}
                        </Text>
                      </View>
                    </Row>
                  </Card>
                ))}
            </>
          ) : null}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACE.md,
  },
  chip: {
    paddingHorizontal: SPACE.md,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    marginRight: SPACE.sm,
  },
});
