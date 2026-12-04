import { useEffect, useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import {
  Banner,
  Button,
  Card,
  H1,
  H2,
  LabelRow,
  Muted,
  Row,
  Screen,
  UnitToggle,
} from '@/components/kit';
import { Slider } from '@/components/slider';
import { MACRO, SPACE, useTheme } from '@/lib/theme';
import { buildGoalPlan, safeLossKgPerWeek, SAFE_GAIN_KG_PER_WEEK } from '@/lib/goal';
import { clearWeightGoal, getWeightGoal, getWeights, saveWeightGoal, updateCalorieTarget } from '@/lib/db';
import { useApp } from '@/lib/store';
import { addDays, dayKey, prettyDay } from '@/lib/day';
import { bodyStep, kgToUnit, unitToKg } from '@/lib/units';
import type { WeightEntry } from '@/lib/types';

export default function GoalScreen() {
  const t = useTheme();
  const router = useRouter();
  const { profile, refreshAll, unit, setUnit } = useApp();

  const [weights, setWeights] = useState<WeightEntry[]>([]);
  const [targetWeight, setTargetWeight] = useState<number>(profile?.weightKg ?? 70);
  const [weeks, setWeeks] = useState(12);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasExisting, setHasExisting] = useState(false);

  const currentWeight = weights.length ? weights[weights.length - 1].weightKg : (profile?.weightKg ?? 70);

  useEffect(() => {
    (async () => {
      const [ws, existing] = await Promise.all([getWeights(90), getWeightGoal()]);
      setWeights(ws);
      const current = ws.length ? ws[ws.length - 1].weightKg : (profile?.weightKg ?? 70);
      if (existing) {
        setHasExisting(true);
        setTargetWeight(existing.targetWeightKg);
        const days = Math.max(
          1,
          Math.round(
            (new Date(existing.targetDate).getTime() - new Date(dayKey()).getTime()) / 86_400_000,
          ),
        );
        setWeeks(Math.min(104, Math.max(2, Math.round(days / 7))));
      } else {
        setTargetWeight(Math.round(current * 2) / 2);
      }
      setLoaded(true);
    })();
  }, [profile?.weightKg]);

  const targetDate = useMemo(() => addDays(dayKey(), weeks * 7), [weeks]);

  const plan = useMemo(() => {
    if (!profile || !loaded) return null;
    return buildGoalPlan(
      profile,
      {
        targetWeightKg: targetWeight,
        targetDate,
        startWeightKg: currentWeight,
        startDate: dayKey(),
        createdAt: Date.now(),
      },
      currentWeight,
      weights,
    );
  }, [profile, loaded, targetWeight, targetDate, currentWeight, weights]);

  if (!profile || !loaded) {
    return (
      <Screen>
        <Muted>Loading…</Muted>
      </Screen>
    );
  }

  const commit = async () => {
    if (!plan) return;
    setSaving(true);
    try {
      await saveWeightGoal({
        targetWeightKg: targetWeight,
        targetDate,
        startWeightKg: currentWeight,
        startDate: dayKey(),
        createdAt: Date.now(),
      });
      // This is what makes the goal actually do something: the daily target moves.
      await updateCalorieTarget(plan.adjustedCalorieTarget);
      await refreshAll();
      router.back();
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setSaving(true);
    try {
      await clearWeightGoal();
      await refreshAll();
      router.back();
    } finally {
      setSaving(false);
    }
  };

  const losing = targetWeight < currentWeight;
  const safeRate = losing ? safeLossKgPerWeek(currentWeight) : SAFE_GAIN_KG_PER_WEEK;

  const tone =
    plan?.feasibility === 'unsafe' ? 'danger' : plan?.feasibility === 'aggressive' ? 'warn' : 'info';

  return (
    <Screen edges={[]}>
      <H1>Weight goal</H1>
      <Muted>
        Currently {kgToUnit(currentWeight, unit).toFixed(1)} {unit}. Set a target and a date, and your daily calories
        adjust to match.
      </Muted>

      <Card style={{ marginTop: SPACE.lg, marginBottom: SPACE.md }}>
        {/* Slider works entirely in the display unit; state stays canonical kg. */}
        <LabelRow label="TARGET WEIGHT">
          <UnitToggle
            options={[
              { value: 'kg' as const, label: 'KG' },
              { value: 'lb' as const, label: 'LB' },
            ]}
            value={unit}
            onChange={setUnit}
          />
        </LabelRow>
        <Slider
          min={Math.round(kgToUnit(Math.max(35, currentWeight - 40), unit))}
          max={Math.round(kgToUnit(currentWeight + 40, unit))}
          step={bodyStep(unit)}
          value={kgToUnit(targetWeight, unit)}
          onChange={(v) => setTargetWeight(unitToKg(v, unit))}
          format={(v) => `${v.toFixed(1)} ${unit}`}
          minLabel={`${Math.round(kgToUnit(Math.max(35, currentWeight - 40), unit))} ${unit}`}
          maxLabel={`${Math.round(kgToUnit(currentWeight + 40, unit))} ${unit}`}
          color={losing ? MACRO.carbs : MACRO.calories}
        />

        <Slider
          label="BY WHEN"
          min={2}
          max={104}
          step={1}
          value={weeks}
          onChange={setWeeks}
          format={(v) => `${v} week${v === 1 ? '' : 's'} — ${prettyDay(addDays(dayKey(), v * 7))}`}
          minLabel="2 weeks"
          maxLabel="2 years"
        />
      </Card>

      {plan ? (
        <>
          <Card style={{ marginBottom: SPACE.md }}>
            <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}>
                <H2>{plan.headline}</H2>
                <Text style={{ color: t.textDim, fontSize: 13, marginTop: 4, lineHeight: 19 }}>
                  {plan.detail}
                </Text>
              </View>
            </Row>

            <Row style={{ marginTop: SPACE.lg, justifyContent: 'space-between' }}>
              <Stat
                label="daily target"
                value={`${plan.adjustedCalorieTarget}`}
                unit="kcal"
                color={MACRO.calories}
              />
              <Stat
                label="vs maintenance"
                value={`${plan.requiredDailyDelta >= 0 ? '+' : ''}${Math.round(plan.requiredDailyDelta)}`}
                unit="kcal"
                color={plan.requiredDailyDelta < 0 ? MACRO.carbs : MACRO.protein}
              />
              <Stat
                label="pace"
                value={`${plan.requiredKgPerWeek >= 0 ? '+' : ''}${kgToUnit(plan.requiredKgPerWeek, unit).toFixed(2)}`}
                unit={`${unit}/wk`}
                color={MACRO.fat}
              />
            </Row>
          </Card>

          {plan.cappedBy ? (
            <Banner tone={tone as 'warn' | 'danger' | 'info'}>
              {plan.cappedBy === 'safe-rate'
                ? `Capped at the safe limit of ${kgToUnit(safeRate, unit).toFixed(2)} ${unit}/week. Losing faster than about 1% of bodyweight per week costs muscle, not just fat.`
                : `Held at the minimum safe intake. Eating less than this is not something the app will plan for.`}
              {plan.projectedDate ? ` On this plan you would get there around ${plan.projectedDate}.` : ''}
            </Banner>
          ) : plan.feasibility === 'aggressive' ? (
            <Banner tone="warn">
              This is near the fastest safe pace. Doable, but expect hunger and keep protein high.
            </Banner>
          ) : plan.feasibility === 'reached' ? (
            <Banner tone="info">You are already at this weight.</Banner>
          ) : (
            <Banner tone="info">
              A sustainable pace. Log your weight regularly and the app will tell you if you drift off
              track.
            </Banner>
          )}

          {plan.actualKgPerWeek !== null ? (
            <Card style={{ marginBottom: SPACE.md }}>
              <Row>
                <Ionicons
                  name={plan.onTrack ? 'trending-down' : 'alert-circle-outline'}
                  size={18}
                  color={plan.onTrack ? t.accent : t.warn}
                />
                <Text style={{ color: t.text, fontSize: 13, marginLeft: SPACE.sm, flex: 1, lineHeight: 19 }}>
                  Your actual pace over recent weigh-ins is{' '}
                  <Text style={{ fontWeight: '700' }}>
                    {plan.actualKgPerWeek >= 0 ? '+' : ''}
                    {kgToUnit(plan.actualKgPerWeek, unit).toFixed(2)} {unit}/week
                  </Text>
                  {plan.onTrack ? ' — on track.' : ' — behind what this plan needs.'}
                </Text>
              </Row>
            </Card>
          ) : (
            <Muted>Log your weight a few times over a week and the app can compare plan to reality.</Muted>
          )}
        </>
      ) : null}

      <View style={{ marginTop: SPACE.lg, gap: SPACE.sm }}>
        <Button
          title={hasExisting ? 'Update goal' : 'Set goal'}
          onPress={commit}
          loading={saving}
          disabled={!plan || plan.feasibility === 'past'}
        />
        {hasExisting ? (
          <Button title="Remove goal" variant="ghost" onPress={remove} disabled={saving} />
        ) : null}
        <Button title="Cancel" variant="ghost" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}

function Stat({
  label,
  value,
  unit,
  color,
}: {
  label: string;
  value: string;
  unit: string;
  color: string;
}) {
  const t = useTheme();
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <Text style={{ color, fontSize: 20, fontWeight: '800' }}>{value}</Text>
      <Text style={{ color: t.textFaint, fontSize: 10 }}>{unit}</Text>
      <Text style={{ color: t.textDim, fontSize: 10, marginTop: 3, fontWeight: '600' }}>{label}</Text>
    </View>
  );
}
