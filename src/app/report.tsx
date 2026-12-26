import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';

import { BarChart, LineChart } from '@/components/charts';
import { Card, Chip, H2, Muted, Row, Screen } from '@/components/kit';
import { NutrientBar } from '@/components/nutrient-bars';
import { useDataVersion } from '@/lib/dataVersion';
import { addDays, dayKey, prettyDay } from '@/lib/day';
import { getMealsInRange, getWeights, getWorkoutDays } from '@/lib/db';
import { getFastHistory, reachedGoal } from '@/lib/fasting';
import { MICRO_DEFS, type NutrientKey } from '@/lib/micros';
import { buildReport, targetContext, type NutrientRow } from '@/lib/microReport';
import { sumItems } from '@/lib/nutrition';
import { useApp } from '@/lib/store';
import { MACRO, SPACE, useTheme } from '@/lib/theme';
import type { MealEntry, WeightEntry } from '@/lib/types';
import { kgToUnit } from '@/lib/units';

type Range = 7 | 30 | 90;

/** A ?range= sent with the link (voice "my report for the last 30 days" opens /report?range=30); null if it isn't one. */
function rangeParam(value: string | undefined): Range | null {
  const n = Number(value);
  return n === 7 || n === 30 || n === 90 ? n : null;
}

/** Averages and trends over any stretch of days — MyNetDiary's reports. */
export default function ReportScreen() {
  const t = useTheme();
  const router = useRouter();
  // Only setParams is used: it updates this screen's own params.
  const navigation = useNavigation<{ setParams: (params: { range?: string }) => void }>();
  const params = useLocalSearchParams<{ range?: string }>();
  const { profile, unit } = useApp();
  // Seeded from the link too, so a 30-day link loads 30 days straight away instead of 7 first.
  const [range, setRange] = useState<Range>(() => rangeParam(params.range) ?? 7);
  const [end, setEnd] = useState(dayKey());
  const [meals, setMeals] = useState<MealEntry[] | null>(null);
  const [weights, setWeights] = useState<WeightEntry[]>([]);
  const [workouts, setWorkouts] = useState(0);
  const [fasts, setFasts] = useState(0);
  const [showAllMicros, setShowAllMicros] = useState(false);

  // A range sent over is applied on every arrival, as the last N days up to today, then taken off this route, so the
  // same link sent again still applies after the chips were tapped by hand. The screen's own navigation, never
  // router.setParams: on a cold start straight to /report?range=… the router isn't ready yet and throws.
  useEffect(() => {
    if (!params.range) return;
    const sent = rangeParam(params.range);
    if (sent) {
      setRange(sent);
      setEnd(dayKey());
    }
    navigation.setParams({ range: undefined });
  }, [params.range, navigation]);

  const start = addDays(end, -(range - 1));
  const days = useMemo(() => Array.from({ length: range }, (_, i) => addDays(start, i)), [start, range]);

  // Bumped by the voice assistant after it changes data while this screen is open underneath it.
  const dataVersion = useDataVersion();
  // The period whose numbers are on screen: a new period shows the spinner, a reload after a voice change keeps the
  // numbers (and the scroll position) until the new ones arrive.
  const shownPeriod = useRef<string | null>(null);
  useEffect(() => {
    // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
    if (dataVersion < 0) return;
    let cancelled = false;
    const period = `${start}|${end}`;
    if (shownPeriod.current !== period) setMeals(null);
    (async () => {
      const [m, w, wd, f] = await Promise.all([getMealsInRange(start, end), getWeights(400), getWorkoutDays(400), getFastHistory(400)]);
      if (cancelled) return;
      shownPeriod.current = period;
      setMeals(m);
      setWeights(w.filter((x) => x.day >= start && x.day <= end).reverse());
      setWorkouts(wd.filter((d) => d >= start && d <= end).length);
      setFasts(f.filter((x) => reachedGoal(x) && x.endTs && dayKey(new Date(x.endTs)) >= start && dayKey(new Date(x.endTs)) <= end).length);
    })();
    return () => {
      cancelled = true;
    };
  }, [start, end, dataVersion]);

  const stats = useMemo(() => {
    if (!meals || !profile) return null;
    const byDay = new Map<string, MealEntry[]>();
    for (const m of meals) byDay.set(m.day, [...(byDay.get(m.day) ?? []), m]);
    const daily = days.map((d) => sumItems((byDay.get(d) ?? []).flatMap((m) => m.items)));
    const logged = daily.filter((d) => d.calories > 0);
    const n = logged.length;
    const avg = (k: 'calories' | 'protein_g' | 'carbs_g' | 'fat_g') => (n ? logged.reduce((s, d) => s + d[k], 0) / n : 0);
    const onTarget = logged.filter((d) => Math.abs(d.calories - profile.calorieTarget) <= profile.calorieTarget * 0.1).length;
    const items = meals.flatMap((m) => m.items);
    const report = buildReport(items, targetContext(profile));
    // Daily average of each nutrient over logged days.
    const perDay = Object.fromEntries(
      Object.entries(report.rows).map(([k, r]) => {
        const amount = n ? r.amount / n : 0;
        const goal = r.target.amount;
        return [k, { ...r, amount, ratio: goal ? amount / goal : null, overUl: r.target.ul !== undefined && amount > r.target.ul }];
      }),
    ) as Record<NutrientKey, NutrientRow>;
    const foods = new Map<string, number>();
    for (const it of items) {
      const name = it.name.replace(/^\d+(?:\.\d+)? × /, '');
      foods.set(name, (foods.get(name) ?? 0) + it.calories);
    }
    const topFoods = [...foods.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
    return { daily, n, avg, onTarget, perDay, quality: report.quality, topFoods, totalKcal: items.reduce((s, i) => s + i.calories, 0) };
  }, [meals, profile, days]);

  if (!profile) return null;

  const rows = stats
    ? MICRO_DEFS.filter((d) => stats.perDay[d.key].target.kind === 'rda' || stats.perDay[d.key].target.kind === 'ai')
        .map((d) => stats.perDay[d.key])
        .sort((a, b) => (a.ratio ?? 0) - (b.ratio ?? 0))
    : [];
  const weightChange = weights.length >= 2 ? kgToUnit(weights[weights.length - 1].weightKg, unit) - kgToUnit(weights[0].weightKg, unit) : null;

  return (
    <Screen edges={[]}>
      <Row style={{ gap: SPACE.sm, marginBottom: SPACE.sm }}>
        {([7, 30, 90] as Range[]).map((r) => (
          <Chip key={r} label={`${r} days`} selected={range === r} onPress={() => setRange(r)} />
        ))}
      </Row>
      <Row style={{ justifyContent: 'space-between', marginBottom: SPACE.md }}>
        <Pressable onPress={() => setEnd(addDays(end, -range))} hitSlop={10}>
          <Ionicons name="chevron-back" size={20} color={t.text} />
        </Pressable>
        <Text style={{ color: t.text, fontWeight: '700' }}>
          {prettyDay(start)} – {prettyDay(end)}
        </Text>
        <Pressable disabled={end >= dayKey()} onPress={() => setEnd(addDays(end, range) > dayKey() ? dayKey() : addDays(end, range))} hitSlop={10}>
          <Ionicons name="chevron-forward" size={20} color={end >= dayKey() ? t.textFaint : t.text} />
        </Pressable>
      </Row>

      <Pressable onPress={() => router.push('/export')} style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', marginTop: -SPACE.sm, marginBottom: SPACE.sm }}>
        <Ionicons name="download-outline" size={15} color={t.accent} />
        <Text style={{ color: t.accent, fontWeight: '700', fontSize: 13, marginLeft: 4 }}>PDF & spreadsheet export</Text>
      </Pressable>

      {!stats ? <ActivityIndicator color={t.accent} /> : null}
      {stats ? (
        <>
          <Card style={{ marginBottom: SPACE.md }}>
            <H2>Averages per logged day</H2>
            <Muted style={{ marginTop: 2 }}>
              {stats.n} of {range} days logged · {stats.onTarget} within 10% of your calorie target
            </Muted>
            {[
              ['Calories', stats.avg('calories'), profile.calorieTarget, 'kcal', MACRO.calories],
              ['Protein', stats.avg('protein_g'), profile.proteinTarget, 'g', MACRO.protein],
              ['Carbs', stats.avg('carbs_g'), profile.carbTarget, 'g', MACRO.carbs],
              ['Fat', stats.avg('fat_g'), profile.fatTarget, 'g', MACRO.fat],
            ].map(([label, value, target, u, colour]) => (
              <Row key={label as string} style={{ justifyContent: 'space-between', marginTop: SPACE.sm }}>
                <Text style={{ color: colour as string, fontWeight: '700' }}>{label as string}</Text>
                <Text style={{ color: t.text, fontWeight: '700' }}>
                  {Math.round(value as number)} <Text style={{ color: t.textFaint, fontWeight: '400' }}>/ {target as number} {u as string}</Text>
                </Text>
              </Row>
            ))}
          </Card>

          <Card style={{ marginBottom: SPACE.md }}>
            <H2>Calories</H2>
            <View style={{ marginTop: SPACE.sm }}>
              <BarChart values={stats.daily.map((d) => d.calories)} target={profile.calorieTarget} color={t.accent} />
            </View>
            <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 4 }}>Dashed line: your base target. Orange: over by 10%+.</Text>
          </Card>

          <Card style={{ marginBottom: SPACE.md }}>
            <H2>Protein</H2>
            <View style={{ marginTop: SPACE.sm }}>
              <LineChart series={[{ values: stats.daily.map((d) => (d.calories > 0 ? d.protein_g : null)), color: MACRO.protein }]} reference={profile.proteinTarget} format={(v) => `${Math.round(v)} g`} />
            </View>
          </Card>

          <Card style={{ marginBottom: SPACE.md }}>
            <H2>Progress</H2>
            <Row style={{ justifyContent: 'space-between', marginTop: SPACE.sm }}>
              <Mini label="Weight change" value={weightChange === null ? '—' : `${weightChange >= 0 ? '+' : ''}${weightChange.toFixed(1)} ${unit}`} />
              <Mini label="Gym sessions" value={String(workouts)} />
              <Mini label="Fasts completed" value={String(fasts)} />
            </Row>
            {weights.length >= 2 ? (
              <View style={{ marginTop: SPACE.md }}>
                <LineChart series={[{ values: weights.map((w) => kgToUnit(w.weightKg, unit)), color: MACRO.carbs }]} format={(v) => `${v.toFixed(1)} ${unit}`} />
              </View>
            ) : null}
          </Card>

          <Card style={{ marginBottom: SPACE.md }}>
            <H2>Vitamins & minerals (daily average)</H2>
            <Muted style={{ marginTop: 2, marginBottom: SPACE.md }}>
              Lowest first. Data quality over this period: {Math.round(stats.quality)}%.
            </Muted>
            {(showAllMicros ? rows : rows.slice(0, 8)).map((r) => (
              <NutrientBar key={r.def.key} row={r} />
            ))}
            {rows.length > 8 ? (
              <Pressable onPress={() => setShowAllMicros((v) => !v)}>
                <Text style={{ color: t.accent, fontSize: 13, fontWeight: '700' }}>{showAllMicros ? 'Show fewer' : `Show all ${rows.length}`}</Text>
              </Pressable>
            ) : null}
          </Card>

          <Card>
            <H2>Top foods by calories</H2>
            {stats.topFoods.map(([name, kcal]) => (
              <Row key={name} style={{ justifyContent: 'space-between', paddingVertical: 6, borderTopWidth: 1, borderTopColor: t.border }}>
                <Text style={{ color: t.text, fontSize: 13, flex: 1 }} numberOfLines={1}>
                  {name}
                </Text>
                <Text style={{ color: t.textDim, fontSize: 12 }}>
                  {Math.round(kcal)} kcal · {stats.totalKcal > 0 ? Math.round((kcal / stats.totalKcal) * 100) : 0}%
                </Text>
              </Row>
            ))}
            {stats.topFoods.length === 0 ? <Muted>Nothing logged in this period.</Muted> : null}
          </Card>
        </>
      ) : null}
    </Screen>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={{ color: t.text, fontSize: 17, fontWeight: '800' }}>{value}</Text>
      <Text style={{ color: t.textFaint, fontSize: 11 }}>{label}</Text>
    </View>
  );
}
