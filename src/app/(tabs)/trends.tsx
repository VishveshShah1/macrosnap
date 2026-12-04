import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Svg, { Line, Polyline, Rect, Circle } from 'react-native-svg';
import Ionicons from '@expo/vector-icons/Ionicons';

import { useRouter } from 'expo-router';

import { Banner, Button, Card, Field, H1, H2, Muted, Row, Screen } from '@/components/kit';
import { MACRO, RADIUS, SPACE, useTheme } from '@/lib/theme';
import {
  getAllPRs,
  getDailyCalories,
  getExerciseProgress,
  getWeightGoal,
  getWeights,
  recordWeight,
  type ExercisePRSummary,
  type ProgressPoint,
} from '@/lib/db';
import { buildGoalPlan, type GoalPlan } from '@/lib/goal';
import { lastNDays, prettyDay } from '@/lib/day';
import { kgToUnit, unitToKg } from '@/lib/units';
import { useApp } from '@/lib/store';
import { useDataVersion } from '@/lib/dataVersion';
import type { WeightEntry, WeightGoal } from '@/lib/types';
import { trendWeights, weeklyRate } from '@/lib/trendWeight';

const WINDOW = 14;

export default function TrendsScreen() {
  const t = useTheme();
  const { profile, streak, refresh, unit } = useApp();

  const router = useRouter();
  const [calories, setCalories] = useState<Record<string, number>>({});
  const [weights, setWeights] = useState<WeightEntry[]>([]);
  const [goal, setGoal] = useState<WeightGoal | null>(null);
  const [weightInput, setWeightInput] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const days = lastNDays(WINDOW);
    const [cals, ws, g] = await Promise.all([getDailyCalories(days), getWeights(90), getWeightGoal()]);
    setCalories(cals);
    setWeights(ws);
    setGoal(g);
  }, []);

  const dataVersion = useDataVersion();
  useFocusEffect(
    useCallback(() => {
      // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
      if (dataVersion < 0) return;
      load();
    }, [load, dataVersion]),
  );

  const logWeight = async () => {
    const entered = parseFloat(weightInput);
    if (!Number.isFinite(entered) || entered <= 0) return;
    // Weights are always persisted in kilograms regardless of display unit.
    const kg = unitToKg(entered, unit);
    setSaving(true);
    try {
      await recordWeight(kg);
      setWeightInput('');
      await load();
      await refresh();
    } finally {
      setSaving(false);
    }
  };

  const days = lastNDays(WINDOW);
  const values = days.map((d) => calories[d] ?? 0);
  const logged = values.filter((v) => v > 0);
  const average = logged.length ? Math.round(logged.reduce((a, b) => a + b, 0) / logged.length) : 0;
  const target = profile?.calorieTarget ?? 0;

  const first = weights[0]?.weightKg;
  const latest = weights[weights.length - 1]?.weightKg;
  const change = first != null && latest != null ? latest - first : null;

  return (
    <Screen>
      <H1>Trends</H1>
      <Muted>Last {WINDOW} days</Muted>

      <Row style={{ gap: SPACE.sm, marginTop: SPACE.lg, marginBottom: SPACE.md }}>
        <Stat label="Streak" value={`${streak}`} unit="days" icon="flame" color={MACRO.calories} />
        <Stat label="Daily average" value={average ? `${average}` : '—'} unit="kcal" icon="analytics" color={MACRO.carbs} />
        <Stat
          label="Days logged"
          value={`${logged.length}`}
          unit={`of ${WINDOW}`}
          icon="checkmark-circle"
          color={t.accent}
        />
      </Row>

      <GoalCard
        goal={goal}
        weights={weights}
        onOpen={() => router.push('/goal')}
      />

      <Card style={{ marginBottom: SPACE.md }}>
        <H2>Calories per day</H2>
        <Muted>Dashed line is your {target} kcal target.</Muted>
        <View style={{ marginTop: SPACE.lg }}>
          <CalorieBars values={values} target={target} />
        </View>
      </Card>

      <LiftProgress unit={unit} />

      <Card style={{ marginBottom: SPACE.md }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <H2>Weight</H2>
          {change != null ? (
            <Text
              style={{
                color: change === 0 ? t.textDim : change < 0 ? t.accent : t.warn,
                fontWeight: '700',
                fontSize: 13,
              }}>
              {change > 0 ? '+' : ''}
              {kgToUnit(change, unit).toFixed(1)} {unit}
            </Text>
          ) : null}
        </Row>

        {weights.length >= 2 ? (
          <View style={{ marginTop: SPACE.sm }}>
            <TrendSummary entries={weights} unit={unit} />
            <WeightLine entries={weights} unit={unit} />
          </View>
        ) : (
          <Muted>Log at least two weigh-ins to see a trend.</Muted>
        )}

        <View style={{ marginTop: SPACE.lg }}>
          <Field
            label="LOG TODAY'S WEIGHT"
            value={weightInput}
            onChangeText={setWeightInput}
            keyboardType="decimal-pad"
            placeholder={latest ? kgToUnit(latest, unit).toFixed(1) : unit === 'lb' ? '154.0' : '70.0'}
            suffix={unit}
          />
          <Button title="Save weight" onPress={logWeight} loading={saving} disabled={!weightInput} />
        </View>
      </Card>
    </Screen>
  );
}

/**
 * Progress toward the weight goal. Shows the plan's required pace next to the
 * pace actually being achieved, because that gap is the only number that tells
 * you whether to change anything.
 */
function GoalCard({
  goal,
  weights,
  onOpen,
}: {
  goal: WeightGoal | null;
  weights: WeightEntry[];
  onOpen: () => void;
}) {
  const t = useTheme();
  const { profile, unit } = useApp();

  if (!goal || !profile) {
    return (
      <Card onPress={onOpen} style={{ marginBottom: SPACE.md }}>
        <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <H2>Set a weight goal</H2>
            <Muted>Pick a target and a date. Your daily calories adjust to hit it.</Muted>
          </View>
          <Ionicons name="chevron-forward" size={20} color={t.textFaint} />
        </Row>
      </Card>
    );
  }

  const current = weights.length ? weights[weights.length - 1].weightKg : profile.weightKg;
  const plan: GoalPlan = buildGoalPlan(profile, goal, current, weights);

  const total = goal.targetWeightKg - goal.startWeightKg;
  const done = current - goal.startWeightKg;
  const pct = total !== 0 ? Math.max(0, Math.min(1, done / total)) : 0;

  const statusColor =
    plan.feasibility === 'past'
      ? t.danger
      : plan.onTrack === false
        ? t.warn
        : plan.onTrack
          ? t.accent
          : t.textDim;

  return (
    <Card onPress={onOpen} style={{ marginBottom: SPACE.md }}>
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <H2>{plan.headline}</H2>
          <Muted>
            {kgToUnit(current, unit).toFixed(1)} {unit} now · target{' '}
            {kgToUnit(goal.targetWeightKg, unit).toFixed(1)} {unit} by {prettyDay(goal.targetDate)}
          </Muted>
        </View>
        <Ionicons name="chevron-forward" size={20} color={t.textFaint} />
      </Row>

      <View style={[styles.goalTrack, { backgroundColor: t.cardAlt }]}>
        <View style={[styles.goalFill, { width: `${pct * 100}%`, backgroundColor: t.accent }]} />
      </View>
      <Row style={{ justifyContent: 'space-between', marginTop: 4 }}>
        <Text style={{ color: t.textFaint, fontSize: 11 }}>
          {kgToUnit(goal.startWeightKg, unit).toFixed(1)} {unit}
        </Text>
        <Text style={{ color: t.textDim, fontSize: 11, fontWeight: '700' }}>
          {Math.round(pct * 100)}%
        </Text>
        <Text style={{ color: t.textFaint, fontSize: 11 }}>
          {kgToUnit(goal.targetWeightKg, unit).toFixed(1)} {unit}
        </Text>
      </Row>

      <Row style={{ marginTop: SPACE.md, justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: t.textFaint, fontSize: 10, fontWeight: '700' }}>PLAN NEEDS</Text>
          <Text style={{ color: t.text, fontSize: 14, fontWeight: '700', marginTop: 2 }}>
            {plan.requiredKgPerWeek >= 0 ? '+' : ''}
            {kgToUnit(plan.requiredKgPerWeek, unit).toFixed(2)} {unit}/wk
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: t.textFaint, fontSize: 10, fontWeight: '700' }}>YOU ARE DOING</Text>
          <Text style={{ color: statusColor, fontSize: 14, fontWeight: '700', marginTop: 2 }}>
            {plan.actualKgPerWeek === null
              ? 'not enough data'
              : `${plan.actualKgPerWeek >= 0 ? '+' : ''}${kgToUnit(plan.actualKgPerWeek, unit).toFixed(2)} ${unit}/wk`}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: t.textFaint, fontSize: 10, fontWeight: '700' }}>DAYS LEFT</Text>
          <Text style={{ color: t.text, fontSize: 14, fontWeight: '700', marginTop: 2 }}>
            {Math.max(0, plan.daysRemaining)}
          </Text>
        </View>
      </Row>

      {plan.onTrack === false ? (
        <View style={{ marginTop: SPACE.md }}>
          <Banner tone="warn">
            Behind the pace this goal needs. Either tighten the daily target or push the date back —
            tap to adjust.
          </Banner>
        </View>
      ) : null}
    </Card>
  );
}

/**
 * Per-machine strength progression.
 *
 * Plots the heaviest set of each training day rather than every set, because a
 * warm-up set is noise — what you want to see is whether the top end is moving.
 */
function LiftProgress({ unit }: { unit: 'kg' | 'lb' }) {
  const t = useTheme();
  const [summaries, setSummaries] = useState<ExercisePRSummary[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [points, setPoints] = useState<ProgressPoint[]>([]);
  const [metric, setMetric] = useState<'top' | 'e1rm' | 'volume'>('top');
  const dataVersion = useDataVersion();

  useFocusEffect(
    useCallback(() => {
      // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
      if (dataVersion < 0) return;
      getAllPRs().then((all) => {
        // Most recently trained first — that is what you want to check on.
        const sorted = [...all].sort((a, b) => b.lastTrained.localeCompare(a.lastTrained));
        setSummaries(sorted);
        setSelected((current) => current ?? sorted[0]?.exercise.id ?? null);
      });
    }, [dataVersion]),
  );

  useEffect(() => {
    if (selected == null) return;
    getExerciseProgress(selected).then(setPoints);
  }, [selected]);

  if (summaries.length === 0) {
    return (
      <Card style={{ marginBottom: SPACE.md }}>
        <H2>Lifts</H2>
        <Muted>Log some weighted sets and your progression shows up here.</Muted>
      </Card>
    );
  }

  const active = summaries.find((s) => s.exercise.id === selected);
  const values = points.map((p) =>
    metric === 'top'
      ? kgToUnit(p.topWeightKg, unit)
      : metric === 'e1rm'
        ? kgToUnit(p.e1rm, unit)
        : kgToUnit(p.volume, unit),
  );
  const first = values[0] ?? 0;
  const latest = values[values.length - 1] ?? 0;
  const change = latest - first;

  return (
    <Card style={{ marginBottom: SPACE.md }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <H2>Lifts</H2>
        {points.length >= 2 ? (
          <Text
            style={{
              color: change > 0 ? t.accent : change < 0 ? t.warn : t.textDim,
              fontWeight: '700',
              fontSize: 13,
            }}>
            {change > 0 ? '+' : ''}
            {Math.round(change * 10) / 10} {metric === 'volume' ? unit : unit}
          </Text>
        ) : null}
      </Row>

      <View style={{ marginTop: SPACE.sm }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {summaries.map((s) => (
            <Pressable
              key={s.exercise.id}
              onPress={() => setSelected(s.exercise.id)}
              style={[
                styles.exChip,
                {
                  backgroundColor: selected === s.exercise.id ? t.accent : t.cardAlt,
                  borderColor: selected === s.exercise.id ? t.accent : t.border,
                },
              ]}>
              <Text
                style={{
                  color: selected === s.exercise.id ? t.accentText : t.text,
                  fontSize: 12,
                  fontWeight: '600',
                }}>
                {s.exercise.name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <Row style={{ marginTop: SPACE.md }}>
        {(
          [
            { key: 'top', label: 'Top set' },
            { key: 'e1rm', label: 'Est. 1RM' },
            { key: 'volume', label: 'Volume' },
          ] as const
        ).map((m) => (
          <Pressable
            key={m.key}
            onPress={() => setMetric(m.key)}
            style={[
              styles.metricChip,
              {
                backgroundColor: metric === m.key ? `${MACRO.protein}22` : 'transparent',
                borderColor: metric === m.key ? MACRO.protein : t.border,
              },
            ]}>
            <Text
              style={{
                color: metric === m.key ? MACRO.protein : t.textDim,
                fontSize: 11,
                fontWeight: '700',
              }}>
              {m.label}
            </Text>
          </Pressable>
        ))}
      </Row>

      {points.length < 2 ? (
        <Muted>
          {active ? `Only one session logged for ${active.exercise.name}.` : ''} Log it again to see a
          trend.
        </Muted>
      ) : (
        <View style={{ marginTop: SPACE.lg }}>
          <ProgressLine values={values} labels={points.map((p) => p.day)} />
          <Row style={{ justifyContent: 'space-between', marginTop: 4 }}>
            <Text style={{ color: t.textFaint, fontSize: 11 }}>{prettyDay(points[0].day)}</Text>
            <Text style={{ color: t.textFaint, fontSize: 11 }}>
              {prettyDay(points[points.length - 1].day)}
            </Text>
          </Row>
          <Text style={{ color: t.textDim, fontSize: 12, marginTop: SPACE.sm }}>
            {points.length} sessions · now {Math.round(latest * 10) / 10} {unit}
            {metric !== 'volume' ? ` · best ${Math.round(Math.max(...values) * 10) / 10} ${unit}` : ''}
          </Text>
        </View>
      )}
    </Card>
  );
}

function ProgressLine({ values, labels }: { values: number[]; labels: string[] }) {
  const t = useTheme();
  const width = 300;
  const height = 120;
  const pad = 8;

  const min = Math.min(...values);
  const max = Math.max(...values);
  // A flat series would divide by zero; give it a band so the line sits centred.
  const span = max - min || Math.max(1, max * 0.1);
  const lo = min - span * 0.1;
  const hi = max + span * 0.1;

  const coords = values.map((v, i) => {
    const x = values.length === 1 ? width / 2 : (i / (values.length - 1)) * (width - pad * 2) + pad;
    const y = height - pad - ((v - lo) / (hi - lo)) * (height - pad * 2);
    return { x, y };
  });

  return (
    <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
      <Polyline
        points={coords.map((c) => `${c.x},${c.y}`).join(' ')}
        fill="none"
        stroke={MACRO.protein}
        strokeWidth={2.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {coords.map((c, i) => (
        <Circle
          key={`${labels[i]}-${i}`}
          cx={c.x}
          cy={c.y}
          r={i === coords.length - 1 ? 4 : 2.5}
          fill={MACRO.protein}
        />
      ))}
    </Svg>
  );
}

function Stat({
  label,
  value,
  unit,
  icon,
  color,
}: {
  label: string;
  value: string;
  unit: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}) {
  const t = useTheme();
  return (
    <View style={[styles.stat, { backgroundColor: t.card, borderColor: t.border }]}>
      <Ionicons name={icon} size={16} color={color} />
      <Text style={{ color: t.text, fontSize: 20, fontWeight: '800', marginTop: 6 }}>{value}</Text>
      <Text style={{ color: t.textFaint, fontSize: 10 }}>{unit}</Text>
      <Text style={{ color: t.textDim, fontSize: 10, marginTop: 4, fontWeight: '600' }}>{label}</Text>
    </View>
  );
}

function CalorieBars({ values, target }: { values: number[]; target: number }) {
  const t = useTheme();
  const width = 300;
  const height = 120;
  const max = Math.max(target * 1.25, ...values, 1);
  const gap = 4;
  const barWidth = (width - gap * (values.length - 1)) / values.length;
  const targetY = height - (target / max) * height;

  return (
    <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
      {values.map((v, i) => {
        const h = (v / max) * height;
        const over = target > 0 && v > target;
        return (
          <Rect
            key={i}
            x={i * (barWidth + gap)}
            y={height - h}
            width={barWidth}
            height={Math.max(h, v > 0 ? 2 : 0)}
            rx={2}
            fill={v === 0 ? t.cardAlt : over ? MACRO.calories : t.accent}
          />
        );
      })}
      {target > 0 ? (
        <Line
          x1={0}
          y1={targetY}
          x2={width}
          y2={targetY}
          stroke={t.textFaint}
          strokeWidth={1}
          strokeDasharray="4,4"
        />
      ) : null}
    </Svg>
  );
}

/** Trend weight now and its weekly rate — the number to judge progress by. */
function TrendSummary({ entries, unit }: { entries: WeightEntry[]; unit: 'kg' | 'lb' }) {
  const t = useTheme();
  const points = trendWeights(entries);
  const last = points[points.length - 1];
  const rate = weeklyRate(points);
  return (
    <View style={{ marginBottom: SPACE.md }}>
      <Row style={{ alignItems: 'baseline' }}>
        <Text style={{ color: t.text, fontSize: 28, fontWeight: '800', letterSpacing: -1 }}>{kgToUnit(last.trendKg, unit).toFixed(1)}</Text>
        <Text style={{ color: t.textDim, fontSize: 14, fontWeight: '700', marginLeft: 4 }}>{unit} trend</Text>
        {rate !== null ? (
          <Text style={{ color: Math.abs(rate) < 0.05 ? t.textDim : rate < 0 ? t.accent : t.warn, fontSize: 13, fontWeight: '700', marginLeft: SPACE.md }}>
            {rate > 0 ? '+' : ''}
            {kgToUnit(rate, unit).toFixed(2)} {unit}/week
          </Text>
        ) : null}
      </Row>
      <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 2 }}>
        Smoothed so daily water swings don&apos;t fool you. Dots are scale readings, the line is the trend.
      </Text>
    </View>
  );
}

function WeightLine({ entries, unit }: { entries: WeightEntry[]; unit: 'kg' | 'lb' }) {
  const t = useTheme();
  const width = 300;
  const height = 120;
  const pad = 6;

  const points = trendWeights(entries);
  const all = points.flatMap((p) => [p.scaleKg, p.trendKg]);
  const min = Math.min(...all);
  const max = Math.max(...all);
  const span = max - min || 1;
  const x = (i: number) => (points.length === 1 ? width / 2 : (i / (points.length - 1)) * (width - pad * 2) + pad);
  const y = (kg: number) => height - pad - ((kg - min) / span) * (height - pad * 2);

  return (
    <View>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        {points.map((p, i) => (
          <Circle key={i} cx={x(i)} cy={y(p.scaleKg)} r={2.6} fill={t.textFaint} />
        ))}
        <Polyline
          points={points.map((p, i) => `${x(i)},${y(p.trendKg)}`).join(' ')}
          fill="none"
          stroke={MACRO.calories}
          strokeWidth={2.5}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </Svg>
      <Row style={{ justifyContent: 'space-between', marginTop: 4 }}>
        <Text style={{ color: t.textFaint, fontSize: 11 }}>
          {kgToUnit(min, unit).toFixed(1)} {unit}
        </Text>
        <Text style={{ color: t.textFaint, fontSize: 11 }}>
          {kgToUnit(max, unit).toFixed(1)} {unit}
        </Text>
      </Row>
    </View>
  );
}

const styles = StyleSheet.create({
  exChip: {
    paddingHorizontal: SPACE.md,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    marginRight: SPACE.sm,
  },
  metricChip: {
    paddingHorizontal: SPACE.md,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    marginRight: SPACE.sm,
  },
  goalTrack: { height: 8, borderRadius: RADIUS.pill, overflow: 'hidden', marginTop: SPACE.lg },
  goalFill: { height: '100%', borderRadius: RADIUS.pill },
  stat: {
    flex: 1,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACE.md,
    alignItems: 'flex-start',
  },
});
