import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Button, Card, H1, H2, Muted, Row, Screen } from '@/components/kit';
import { MACRO, RADIUS, SPACE, useTheme } from '@/lib/theme';
import { useApp } from '@/lib/store';
import { clampLeanRate, dailyDeltaFor } from '@/lib/nutrition';
import { getRoutines, getWeights } from '@/lib/db';
import { useDataVersion } from '@/lib/dataVersion';
import { getTrainingDays } from '@/lib/settings';
import {
  DAY_NAMES,
  LEAN_BULK_PROGRAMS,
  aestheticProgramFor,
  leanBulkProgramFor,
} from '@/lib/routines';
import {
  TIP_CATEGORY_LABEL,
  VOLUME_GROUPS,
  addProgramToRoutines,
  weeklySetsByMuscle,
  leanBulkCheckIn,
  leanBulkTips,
  type CheckIn,
  type TipCategory,
} from '@/lib/leanBulk';
import { kgToUnit } from '@/lib/units';

const CATEGORIES: TipCategory[] = ['training', 'aesthetics', 'food', 'cardio', 'recovery', 'tracking'];
const DAY_FILTERS = [0, 2, 3, 4, 5, 6];

export default function LeanBulkGuideScreen() {
  const t = useTheme();
  const router = useRouter();
  const { profile, unit } = useApp();
  // Opening from the "best for aesthetics" link lands on the aesthetics view.
  const params = useLocalSearchParams<{ focus?: string }>();
  const fromAesthetics = params.focus === 'aesthetics';

  const [category, setCategory] = useState<TipCategory>(fromAesthetics ? 'aesthetics' : 'training');
  const [aestheticOnly, setAestheticOnly] = useState(fromAesthetics);
  const [trainingDays, setTrainingDays] = useState(0);
  const [dayFilter, setDayFilter] = useState<number | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [checkIn, setCheckIn] = useState<CheckIn | null>(null);
  const [ownedNames, setOwnedNames] = useState<Set<string>>(new Set());
  const [busyId, setBusyId] = useState<string | null>(null);
  const [note, setNote] = useState<{ id: string; text: string } | null>(null);

  const load = useCallback(async () => {
    const [days, weights, routines] = await Promise.all([
      getTrainingDays(),
      getWeights(90),
      getRoutines(),
    ]);
    setTrainingDays(days);
    setOwnedNames(new Set(routines.map((r) => r.name)));
    if (profile) setCheckIn(leanBulkCheckIn(profile, weights));
  }, [profile]);

  const dataVersion = useDataVersion();
  useFocusEffect(
    useCallback(() => {
      // Never true: the React Compiler keeps only deps a callback reads, and a voice program add (or its Undo) must
      // show on the cards.
      if (dataVersion < 0) return;
      load();
    }, [load, dataVersion]),
  );

  const tips = useMemo(() => leanBulkTips(profile), [profile]);
  const recommended = leanBulkProgramFor(trainingDays);
  const bestAesthetic = aestheticProgramFor(trainingDays > 0 ? trainingDays : 4);

  // Default the filter to the days you actually train, so the list starts relevant.
  const activeFilter = dayFilter ?? (trainingDays > 0 ? Math.min(6, trainingDays) : 0);
  const featured = aestheticOnly ? bestAesthetic : recommended;
  const programs = LEAN_BULK_PROGRAMS.filter(
    (p) =>
      (activeFilter === 0 || p.daysPerWeek === activeFilter) &&
      (!aestheticOnly || p.tags.includes('Aesthetics')),
  ).sort((a, b) => (a.id === featured.id ? -1 : b.id === featured.id ? 1 : 0));

  if (!profile) {
    return (
      <Screen>
        <Muted>Loading…</Muted>
      </Screen>
    );
  }

  const rate = clampLeanRate(profile.leanRateKgPerWeek);
  const surplus = dailyDeltaFor('lean_bulk', rate);
  const isLeanBulk = profile.goal === 'lean_bulk';

  const checkColor =
    checkIn?.status === 'on-track'
      ? t.accent
      : checkIn?.status === 'no-data'
        ? t.textDim
        : checkIn?.status === 'too-fast'
          ? t.warn
          : MACRO.carbs;

  const add = async (programId: string) => {
    const program = LEAN_BULK_PROGRAMS.find((p) => p.id === programId);
    if (!program) return;
    setBusyId(programId);
    try {
      const added = (await addProgramToRoutines(program)).length;
      setNote({
        id: programId,
        text:
          added > 0
            ? `Added ${added} routine${added === 1 ? '' : 's'} with set targets. They are on your week in Routines.`
            : 'Already in your routines.',
      });
      await load();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Screen edges={[]}>
      <H1>Lean bulk guide</H1>
      {isLeanBulk ? (
        <Muted>
          +{kgToUnit(rate, unit).toFixed(2)} {unit}/week · +{surplus} kcal/day · {profile.proteinTarget} g
          protein
        </Muted>
      ) : (
        <Muted>
          Your goal is not set to lean bulk, so these numbers are not driving your targets. Switch in
          Settings → Recalculate targets.
        </Muted>
      )}

      {/* Live check-in against the real weight trend. */}
      {isLeanBulk && checkIn ? (
        <Card style={{ marginTop: SPACE.lg, borderColor: `${checkColor}66` }}>
          <Row style={{ alignItems: 'flex-start' }}>
            <Ionicons
              name={
                checkIn.status === 'on-track'
                  ? 'checkmark-circle'
                  : checkIn.status === 'no-data'
                    ? 'time-outline'
                    : 'trending-up'
              }
              size={20}
              color={checkColor}
            />
            <View style={{ flex: 1, marginLeft: SPACE.sm }}>
              <Text style={{ color: t.textDim, fontSize: 11, fontWeight: '700', letterSpacing: 0.4 }}>
                CHECK-IN
              </Text>
              <Text style={{ color: t.text, fontSize: 15, fontWeight: '700', marginTop: 2 }}>
                {checkIn.headline}
              </Text>
              {checkIn.actualKgPerWeek !== null ? (
                <Text style={{ color: t.textDim, fontSize: 12, marginTop: 2 }}>
                  Trend {checkIn.actualKgPerWeek >= 0 ? '+' : ''}
                  {kgToUnit(checkIn.actualKgPerWeek, unit).toFixed(2)} {unit}/wk vs target +
                  {kgToUnit(checkIn.targetKgPerWeek, unit).toFixed(2)} {unit}/wk
                </Text>
              ) : null}
              <Text style={{ color: t.textDim, fontSize: 13, marginTop: SPACE.sm, lineHeight: 18 }}>
                {checkIn.detail}
              </Text>
            </View>
          </Row>
        </Card>
      ) : null}

      {/* Tips, one category at a time so the screen stays readable. */}
      <View style={{ marginTop: SPACE.xl }}>
        <H2>Recommendations</H2>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginTop: SPACE.md }}
          contentContainerStyle={{ paddingRight: SPACE.lg }}>
          {CATEGORIES.map((c) => (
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
                  fontWeight: '700',
                  fontSize: 12,
                }}>
                {TIP_CATEGORY_LABEL[c]}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <Card style={{ marginTop: SPACE.sm }}>
          {tips[category].map((tip, i) => (
            <Row
              key={tip.title}
              style={{ alignItems: 'flex-start', marginTop: i === 0 ? 0 : SPACE.md }}>
              <Ionicons name="checkmark-circle" size={16} color={t.accent} style={{ marginTop: 1 }} />
              <View style={{ flex: 1, marginLeft: SPACE.sm }}>
                <Text style={{ color: t.text, fontSize: 14, fontWeight: '700' }}>{tip.title}</Text>
                <Text style={{ color: t.textDim, fontSize: 13, lineHeight: 18, marginTop: 1 }}>
                  {tip.detail}
                </Text>
              </View>
            </Row>
          ))}
        </Card>
      </View>

      {/* Program library. */}
      <View style={{ marginTop: SPACE.xl }}>
        <Row style={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
          <H2>Programs</H2>
          <Text style={{ color: t.textFaint, fontSize: 12 }}>
            {LEAN_BULK_PROGRAMS.length} to choose from
          </Text>
        </Row>
        <Muted>Pick by how many days you can train. Every one is built for muscle gain.</Muted>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginTop: SPACE.md, marginBottom: SPACE.sm }}
          contentContainerStyle={{ paddingRight: SPACE.lg }}>
          <Pressable
            onPress={() => setAestheticOnly((v) => !v)}
            style={[
              styles.chip,
              {
                backgroundColor: aestheticOnly ? MACRO.fat : t.cardAlt,
                borderColor: aestheticOnly ? MACRO.fat : t.border,
              },
            ]}>
            <Text
              style={{
                color: aestheticOnly ? '#1A1300' : t.text,
                fontWeight: '800',
                fontSize: 12,
              }}>
              ✦ Aesthetics
            </Text>
          </Pressable>
          {DAY_FILTERS.map((d) => (
            <Pressable
              key={d}
              onPress={() => setDayFilter(d)}
              style={[
                styles.chip,
                {
                  backgroundColor: activeFilter === d ? t.accent : t.cardAlt,
                  borderColor: activeFilter === d ? t.accent : t.border,
                },
              ]}>
              <Text
                style={{
                  color: activeFilter === d ? t.accentText : t.text,
                  fontWeight: '700',
                  fontSize: 12,
                }}>
                {d === 0 ? 'All' : `${d} days`}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {programs.map((program) => {
          const open = openId === program.id;
          const isRecommended = program.id === recommended.id && trainingDays > 0 && !aestheticOnly;
          const isBestAesthetic = program.id === bestAesthetic.id && aestheticOnly;
          const owned = program.days.every((d) => ownedNames.has(d.name));
          const totalSets = program.days.reduce(
            (sum, d) => sum + d.exercises.reduce((s, e) => s + e.sets, 0),
            0,
          );
          return (
            <Card
              key={program.id}
              style={{
                marginBottom: SPACE.sm,
                padding: SPACE.md,
                borderColor: isRecommended
                  ? `${MACRO.protein}88`
                  : isBestAesthetic
                    ? `${MACRO.fat}88`
                    : t.border,
              }}>
              <Pressable onPress={() => setOpenId(open ? null : program.id)}>
                <Row style={{ alignItems: 'flex-start' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: t.text, fontSize: 15, fontWeight: '700' }}>
                      {program.label}
                    </Text>
                    <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 2 }}>
                      {program.daysPerWeek} days · {totalSets} sets a week
                    </Text>
                  </View>
                  <Ionicons
                    name={open ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color={t.textFaint}
                  />
                </Row>
                <Row style={{ flexWrap: 'wrap', marginTop: SPACE.sm }}>
                  {isRecommended ? (
                    <View style={[styles.tag, { borderColor: MACRO.protein, backgroundColor: `${MACRO.protein}1F` }]}>
                      <Text style={{ color: MACRO.protein, fontSize: 10, fontWeight: '800' }}>
                        RECOMMENDED FOR YOU
                      </Text>
                    </View>
                  ) : null}
                  {isBestAesthetic ? (
                    <View style={[styles.tag, { borderColor: MACRO.fat, backgroundColor: `${MACRO.fat}1F` }]}>
                      <Text style={{ color: MACRO.fat, fontSize: 10, fontWeight: '800' }}>
                        BEST FOR AESTHETICS
                      </Text>
                    </View>
                  ) : null}
                  {owned ? (
                    <View style={[styles.tag, { borderColor: t.accent }]}>
                      <Text style={{ color: t.accent, fontSize: 10, fontWeight: '800' }}>ADDED</Text>
                    </View>
                  ) : null}
                  {program.tags.map((tag) => (
                    <View key={tag} style={[styles.tag, { borderColor: t.border }]}>
                      <Text style={{ color: t.textDim, fontSize: 10, fontWeight: '700' }}>{tag}</Text>
                    </View>
                  ))}
                </Row>
                <Text style={{ color: t.textDim, fontSize: 13, marginTop: SPACE.sm, lineHeight: 18 }}>
                  {program.summary}
                </Text>
              </Pressable>

              {open ? (
                <View style={{ marginTop: SPACE.sm }}>
                  <VolumeBars program={program} />
                  {program.days.map((day) => (
                    <View key={day.name} style={[styles.dayBlock, { borderTopColor: t.border }]}>
                      <Text style={{ color: t.text, fontSize: 13, fontWeight: '700' }}>
                        {DAY_NAMES[day.dayOfWeek]} · {day.name.replace('Lean Bulk · ', '')}
                      </Text>
                      {day.exercises.map((item) => (
                        <Row key={item.name} style={{ justifyContent: 'space-between', marginTop: 4 }}>
                          <Text style={{ color: t.textDim, fontSize: 12, flex: 1 }} numberOfLines={1}>
                            {item.name}
                          </Text>
                          <Text
                            style={{ color: t.text, fontSize: 12, fontWeight: '600', marginLeft: SPACE.sm }}>
                            {item.sets} × {item.reps}
                          </Text>
                        </Row>
                      ))}
                    </View>
                  ))}

                  <Button
                    title={
                      busyId === program.id
                        ? 'Adding…'
                        : owned
                          ? 'Already in your routines'
                          : 'Add to my routines'
                    }
                    onPress={() => add(program.id)}
                    loading={busyId === program.id}
                    disabled={owned || busyId !== null}
                    variant={owned ? 'secondary' : 'primary'}
                    style={{ marginTop: SPACE.md }}
                  />
                  {note?.id === program.id ? (
                    <Pressable onPress={() => router.push('/routines')} hitSlop={6}>
                      <Text style={{ color: t.accent, fontSize: 12, marginTop: SPACE.sm, lineHeight: 17 }}>
                        {note.text} Open Routines ›
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
              ) : null}
            </Card>
          );
        })}

        {programs.length === 0 ? (
          <Muted style={{ marginTop: SPACE.sm } as never}>
            No aesthetics program at {activeFilter} days. Try 3, 4, 5 or 6 days.
          </Muted>
        ) : null}

        {trainingDays === 0 ? (
          <Muted style={{ marginTop: SPACE.sm } as never}>
            Save how many days a week you train in Routines and the best match is flagged here.
          </Muted>
        ) : null}
      </View>

    </Screen>
  );
}

/**
 * Hard sets per muscle per week. The fastest way to see what a program is
 * really built for: a V-taper program should show shoulders and back on top.
 */
function VolumeBars({ program }: { program: (typeof LEAN_BULK_PROGRAMS)[number] }) {
  const t = useTheme();
  const sets = weeklySetsByMuscle(program);
  const max = Math.max(1, ...VOLUME_GROUPS.map((g) => sets[g.key]));
  return (
    <View style={[styles.volumeBox, { borderColor: t.border }]}>
      <Text style={{ color: t.textDim, fontSize: 11, fontWeight: '700', letterSpacing: 0.4 }}>
        HARD SETS PER WEEK
      </Text>
      {VOLUME_GROUPS.map((g) => (
        <Row key={g.key} style={{ marginTop: 6 }}>
          <Text style={{ color: t.textDim, fontSize: 12, width: 70 }}>{g.label}</Text>
          <View style={[styles.volumeTrack, { backgroundColor: t.cardAlt }]}>
            <View
              style={{
                height: '100%',
                width: `${(sets[g.key] / max) * 100}%`,
                borderRadius: RADIUS.pill,
                backgroundColor:
                  g.key === 'shoulders' || g.key === 'back' ? MACRO.fat : MACRO.carbs,
              }}
            />
          </View>
          <Text style={{ color: t.text, fontSize: 12, fontWeight: '700', width: 28, textAlign: 'right' }}>
            {sets[g.key]}
          </Text>
        </Row>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  volumeBox: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACE.md,
    marginBottom: SPACE.xs,
  },
  volumeTrack: {
    flex: 1,
    height: 6,
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
    marginHorizontal: SPACE.sm,
  },
  chip: {
    paddingHorizontal: SPACE.md,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    marginRight: SPACE.sm,
  },
  tag: {
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 7,
    paddingVertical: 2,
    marginRight: 6,
    marginBottom: 4,
  },
  dayBlock: {
    borderTopWidth: 1,
    marginTop: SPACE.sm,
    paddingTop: SPACE.sm,
  },
});
