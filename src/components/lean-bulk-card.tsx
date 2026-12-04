import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Button, Card, Muted, Row } from '@/components/kit';
import { MACRO, RADIUS, SPACE, useTheme } from '@/lib/theme';
import { useApp } from '@/lib/store';
import { clampLeanRate, dailyDeltaFor } from '@/lib/nutrition';
import { getRoutines, getWeights } from '@/lib/db';
import { getLeanRecsDismissed, getTrainingDays, setLeanRecsDismissed } from '@/lib/settings';
import { LEAN_BULK_PROGRAMS, aestheticProgramFor, leanBulkProgramFor } from '@/lib/routines';
import { addProgramToRoutines, leanBulkCheckIn, type CheckIn } from '@/lib/leanBulk';
import { kgToUnit } from '@/lib/units';

/**
 * Lean bulk summary on the Gym tab. Deliberately compact — the full set of
 * recommendations and the program library live on the guide screen, so this
 * card does not push your actual workout off the top of the page.
 *
 * The X hides it for good. Choosing lean bulk again in your targets brings it
 * back, since that is a fresh decision worth a fresh prompt.
 */
export function LeanBulkCard() {
  const t = useTheme();
  const router = useRouter();
  const { profile, unit } = useApp();

  // null while loading, so the card never flashes up and then vanishes.
  const [dismissed, setDismissed] = useState<boolean | null>(null);
  const [trainingDays, setTrainingDays] = useState(0);
  const [checkIn, setCheckIn] = useState<CheckIn | null>(null);
  const [owned, setOwned] = useState(false);
  const [adding, setAdding] = useState(false);

  const isLeanBulk = profile?.goal === 'lean_bulk';

  useFocusEffect(
    useCallback(() => {
      if (!profile || profile.goal !== 'lean_bulk') return;
      (async () => {
        const [gone, days, weights, routines] = await Promise.all([
          getLeanRecsDismissed(),
          getTrainingDays(),
          getWeights(90),
          getRoutines(),
        ]);
        setDismissed(gone);
        setTrainingDays(days);
        setCheckIn(leanBulkCheckIn(profile, weights));
        const program = leanBulkProgramFor(days);
        const names = new Set(routines.map((r) => r.name));
        setOwned(program.days.every((d) => names.has(d.name)));
      })();
    }, [profile]),
  );

  if (!profile || !isLeanBulk || dismissed !== false) return null;

  const program = leanBulkProgramFor(trainingDays);
  const rate = clampLeanRate(profile.leanRateKgPerWeek);
  const surplus = dailyDeltaFor('lean_bulk', rate);

  const checkColor =
    checkIn?.status === 'on-track'
      ? t.accent
      : checkIn?.status === 'too-fast'
        ? t.warn
        : checkIn?.status === 'no-data'
          ? t.textDim
          : MACRO.carbs;

  const dismiss = async () => {
    setDismissed(true);
    await setLeanRecsDismissed(true);
  };

  const add = async () => {
    setAdding(true);
    try {
      await addProgramToRoutines(program);
      setOwned(true);
    } finally {
      setAdding(false);
    }
  };

  return (
    <Card style={{ marginBottom: SPACE.lg, borderColor: `${MACRO.protein}66` }}>
      <Row style={{ alignItems: 'flex-start' }}>
        <View style={[styles.iconTile, { backgroundColor: `${MACRO.protein}1F` }]}>
          <Ionicons name="barbell" size={18} color={MACRO.protein} />
        </View>
        <View style={{ flex: 1, marginLeft: SPACE.md }}>
          <Text style={{ color: t.text, fontSize: 16, fontWeight: '800' }}>Your lean bulk</Text>
          <Text style={{ color: t.textDim, fontSize: 12, marginTop: 2 }}>
            +{kgToUnit(rate, unit).toFixed(2)} {unit}/week · +{surplus} kcal/day ·{' '}
            {profile.proteinTarget} g protein
          </Text>
        </View>
        <Pressable
          onPress={dismiss}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Dismiss lean bulk recommendations"
          style={[styles.closeBtn, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
          <Ionicons name="close" size={16} color={t.textDim} />
        </Pressable>
      </Row>

      {checkIn ? (
        <View style={[styles.checkIn, { borderColor: `${checkColor}55`, backgroundColor: `${checkColor}12` }]}>
          <Text style={{ color: checkColor, fontSize: 13, fontWeight: '700' }}>{checkIn.headline}</Text>
          <Text style={{ color: t.textDim, fontSize: 12, marginTop: 2, lineHeight: 17 }}>
            {checkIn.detail}
          </Text>
        </View>
      ) : null}

      <View style={[styles.programBox, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
        <Text style={{ color: t.textDim, fontSize: 11, fontWeight: '700', letterSpacing: 0.4 }}>
          RECOMMENDED PROGRAM
        </Text>
        <Text style={{ color: t.text, fontSize: 15, fontWeight: '700', marginTop: 4 }}>
          {program.label}
        </Text>
        <Text style={{ color: t.textDim, fontSize: 12, marginTop: 2, lineHeight: 17 }}>
          {program.summary}
        </Text>
        <Button
          title={adding ? 'Adding…' : owned ? 'In your routines' : 'Add to my routines'}
          onPress={add}
          loading={adding}
          disabled={owned || adding}
          variant={owned ? 'secondary' : 'primary'}
          style={{ marginTop: SPACE.md }}
        />
      </View>

      {/* Straight into the V-taper programs and aesthetics tips. */}
      <Pressable
        onPress={() => router.push({ pathname: '/lean-bulk', params: { focus: 'aesthetics' } })}
        style={({ pressed }) => [
          styles.aestheticLink,
          { borderColor: `${MACRO.fat}66`, backgroundColor: `${MACRO.fat}14`, opacity: pressed ? 0.7 : 1 },
        ]}>
        <Text style={{ color: MACRO.fat, fontSize: 14, fontWeight: '800' }}>✦</Text>
        <View style={{ flex: 1, marginLeft: SPACE.sm }}>
          <Text style={{ color: t.text, fontSize: 13, fontWeight: '700' }}>Best for aesthetics</Text>
          <Text style={{ color: t.textDim, fontSize: 12, marginTop: 1 }}>
            {aestheticProgramFor(trainingDays > 0 ? trainingDays : 4).label} + V-taper tips
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={t.textFaint} />
      </Pressable>

      <Button
        title={`All recommendations & ${LEAN_BULK_PROGRAMS.length} programs`}
        variant="ghost"
        onPress={() => router.push('/lean-bulk')}
        style={{ marginTop: SPACE.sm }}
      />

      <Muted style={{ marginTop: SPACE.sm } as never}>
        Tap the X to hide this. The full guide stays in Settings → Targets.
      </Muted>
    </Card>
  );
}

const styles = StyleSheet.create({
  iconTile: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACE.sm,
  },
  checkIn: {
    marginTop: SPACE.md,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACE.md,
  },
  aestheticLink: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACE.md,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACE.md,
  },
  programBox: {
    marginTop: SPACE.md,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACE.md,
  },
});
