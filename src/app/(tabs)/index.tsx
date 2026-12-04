import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Redirect, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';

import { Banner, Card, H1, H2, Muted, Row, Screen, webBlur } from '@/components/kit';
import { Ring } from '@/components/ring';
import { GRADIENT, MACRO, MICRO, RADIUS, SPACE, useTheme } from '@/lib/theme';
import { useApp } from '@/lib/store';
import { useDataVersion } from '@/lib/dataVersion';
import { addWater, deleteMeal } from '@/lib/db';
import { dayQualityWarnings, guardDayTotal } from '@/lib/guards';
import { SODIUM_WARN_MG, SUGAR_WARN_G } from '@/lib/nutrition';
import { HIGHLIGHTED, buildReport, targetContext } from '@/lib/microReport';
import { targetFor } from '@/lib/dri';
import { useDayTargets } from '@/hooks/use-day-targets';
import { defaultWaterGoalMl, getWaterCupMl, getWaterGoalMl } from '@/lib/targets';
import { AutologBanner, CheckinCard, FastingCard, Glp1Card, GlucoseCard, PlanCard, TipsCard, ToolsRow, dailyTips } from '@/components/today-cards';
import { getGlp1Settings } from '@/lib/glp1';
import { rescheduleAll } from '@/lib/reminders';
import { getSupplements } from '@/lib/supplements';
import { aiKeyReady } from '@/lib/aiReady';
import { autoSync } from '@/lib/healthConnect';
import { NutrientTile } from '@/components/nutrient-bars';
import { ProteinSpreadCard } from '@/components/protein-spread';
import { WeightPlateauCard } from '@/components/plateau-cards';
import { WeeklyReviewCard } from '@/components/weekly-review-card';
import { addDays, dayKey, prettyDay } from '@/lib/day';
import {
  CATEGORY_LABEL,
  DAY_SECTIONS,
  type FoodItem,
  type MealCategory,
  type MealEntry,
  type UserProfile,
} from '@/lib/types';
import { confirmDestructive } from '@/lib/confirm';

export default function TodayScreen() {
  const t = useTheme();
  const router = useRouter();
  const { profile, log, streak, day, setDay, loading, refresh, refreshAll, hardcore } = useApp();
  const allItems: FoodItem[] = useMemo(
    () => (log?.entries ?? []).flatMap((e) => e.items),
    [log],
  );

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  // Once per launch: re-arm reminders from current settings (a restored backup
  // brings settings but no scheduled alarms) and pull from Health Connect.
  useEffect(() => {
    void rescheduleAll().catch(() => undefined);
    void autoSync().then((synced) => (synced ? refreshAll() : undefined));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [glp1On, setGlp1On] = useState(false);
  const [hasSupplements, setHasSupplements] = useState(false);
  // Null until checked, so the setup card never flashes for people who have a key.
  const [aiReady, setAiReady] = useState<boolean | null>(null);
  const dataVersion = useDataVersion();
  useFocusEffect(
    useCallback(() => {
      // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
      if (dataVersion < 0) return;
      aiKeyReady().then(setAiReady).catch(() => setAiReady(true));
      getGlp1Settings().then((s) => setGlp1On(s.enabled));
      getSupplements().then((s) => setHasSupplements(s.length > 0)).catch(() => undefined);
    }, [dataVersion]),
  );

  // Base targets with calorie cycling and cardio add-back applied for this day.
  const dayTargets = useDayTargets(profile, day);

  const [waterGoal, setWaterGoal] = useState(2600);
  const [waterCup, setWaterCup] = useState(250);
  useFocusEffect(
    useCallback(() => {
      // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
      if (dataVersion < 0) return;
      if (!profile) return;
      getWaterGoalMl(defaultWaterGoalMl(profile.sex, profile.age)).then(setWaterGoal);
      getWaterCupMl().then(setWaterCup);
    }, [profile, dataVersion]),
  );

  // The "Log water" home-screen shortcut lands here with addWater=1: add one cup
  // to today, once, and offer to undo it.
  const params = useLocalSearchParams<{ addWater?: string }>();
  const [waterAdded, setWaterAdded] = useState<number | null>(null);
  useEffect(() => {
    if (params.addWater !== '1' || !profile) return;
    router.setParams({ addWater: undefined });
    (async () => {
      const cup = await getWaterCupMl();
      await addWater(dayKey(), cup);
      setWaterAdded(cup);
      await refresh();
    })().catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.addWater, profile]);

  if (loading) {
    return (
      <Screen>
        <Muted>Loading…</Muted>
      </Screen>
    );
  }
  if (!profile) return <Redirect href="/onboarding" />;

  const totals = log?.totals ?? {
    calories: 0,
    protein_g: 0,
    carbs_g: 0,
    fat_g: 0,
    sugar_g: 0,
    sodium_mg: 0,
    potassium_mg: 0,
  };
  const isToday = day === dayKey();
  const target = dayTargets ?? {
    calories: profile.calorieTarget,
    protein: profile.proteinTarget,
    carbs: profile.carbTarget,
    fat: profile.fatTarget,
    notes: [],
    trainingDay: null,
    addedBack: 0,
  };
  const remaining = target.calories - totals.calories;
  const progress = target.calories > 0 ? totals.calories / target.calories : 0;
  const dayWarning = guardDayTotal(totals.calories, target.calories);

  // Inputs for the daily analysis: fibre and saturated fat only count if some
  // food today actually has them measured.
  const sumMicro = (key: 'fiber_g' | 'saturated_fat_g') => {
    const vals = allItems.map((i) => i.micros?.[key]).filter((v): v is number => typeof v === 'number');
    return vals.length ? vals.reduce((a, b) => a + b, 0) : null;
  };
  const fiberToday = sumMicro('fiber_g');
  const tips = dailyTips({
    totals,
    targets: target,
    fiberG: fiberToday,
    fiberTarget: targetFor('fiber_g', targetContext(profile)).amount ?? 30,
    satFatG: sumMicro('saturated_fat_g'),
    satFatLimit: Math.round((target.calories * 0.1) / 9),
    waterMl: log?.waterMl ?? 0,
    isToday,
    anyLogged: allItems.length > 0,
    glp1: glp1On,
  });
  const qualityWarnings = dayQualityWarnings(totals);

  const onDelete = (entry: MealEntry) => {
    confirmDestructive('Delete entry', `Remove "${entry.title}" from ${prettyDay(day)}?`, 'Delete', async () => {
          await deleteMeal(entry.id);
          await refresh();
    });
  };

  const onWater = async (delta: number) => {
    await addWater(day, delta);
    await refresh();
  };

  /** Opens the add screen with this section pre-selected, so the entry lands here. */
  const addTo = (category: MealCategory) => {
    if (category === 'supplements') router.push({ pathname: '/supplements', params: { day } });
    else router.push({ pathname: '/(tabs)/search', params: { category, day } });
  };

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: SPACE.lg }}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: t.textDim, fontSize: 14, fontWeight: '500' }}>{longDate(day)}</Text>
          <H1>{prettyDay(day)}</H1>
          {streak === 0 ? <Muted>Log a meal to start a streak</Muted> : null}
        </View>
        <Row style={{ gap: SPACE.sm, marginBottom: 4 }}>
          {streak > 0 ? (
            <View style={[styles.glassPill, { backgroundColor: t.cardAlt, borderColor: t.border, borderTopColor: t.highlight }, webBlur(16)]}>
              <Ionicons name="flame" size={14} color="#FB923C" />
              <Text style={{ color: t.text, fontSize: 13, fontWeight: '700', marginLeft: 4 }}>
                {streak} day{streak === 1 ? '' : 's'}
              </Text>
            </View>
          ) : null}
          <Pressable
            onPress={() => router.push('/settings')}
            hitSlop={8}
            accessibilityLabel="Settings"
            style={({ pressed }) => [styles.glassRound, { backgroundColor: t.cardAlt, borderColor: t.border, borderTopColor: t.highlight, opacity: pressed ? 0.7 : 1 }, webBlur(16)]}>
            <Ionicons name="settings-outline" size={18} color={t.text} />
          </Pressable>
        </Row>
      </Row>

      {/* Day navigation doubles as history: every past day stays browsable. */}
      <Row style={{ marginBottom: SPACE.lg }}>
        <Pressable
          onPress={() => setDay(addDays(day, -1))}
          style={[styles.navBtn, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
          <Ionicons name="chevron-back" size={18} color={t.text} />
        </Pressable>
        {!isToday ? (
          <Pressable
            onPress={() => setDay(dayKey())}
            style={[styles.todayBtn, { backgroundColor: t.accent, borderColor: t.accent }]}>
            <Text style={{ color: t.accentText, fontWeight: '700', fontSize: 13 }}>Jump to today</Text>
          </Pressable>
        ) : (
          <View style={{ flex: 1 }} />
        )}
        <Pressable
          disabled={day >= addDays(dayKey(), 30)}
          onPress={() => setDay(addDays(day, 1))}
          style={[
            styles.navBtn,
            { backgroundColor: t.cardAlt, borderColor: t.border, opacity: day >= addDays(dayKey(), 30) ? 0.35 : 1 },
          ]}>
          <Ionicons name="chevron-forward" size={18} color={t.text} />
        </Pressable>
      </Row>

      <ToolsRow />
      {aiReady === false && isToday ? (
        <Card onPress={() => router.push('/keys')} style={{ marginBottom: SPACE.md, borderColor: t.accent, borderWidth: 1.5 }}>
          <Row>
            <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: `${t.accent}22`, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="sparkles" size={20} color={t.accent} />
            </View>
            <View style={{ flex: 1, marginLeft: SPACE.md }}>
              <Text style={{ color: t.text, fontWeight: '800', fontSize: 16 }}>Turn on the AI</Text>
              <Text style={{ color: t.textDim, fontSize: 13, marginTop: 2 }}>Photo scanning and the coach need a key. Free, about 2 minutes.</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={t.textFaint} />
          </Row>
        </Card>
      ) : null}
      {waterAdded ? (
        <Card style={{ marginBottom: SPACE.md, padding: SPACE.md }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Row style={{ flex: 1 }}>
              <Ionicons name="water" size={16} color={MACRO.carbs} />
              <Text style={{ color: t.text, fontSize: 13, marginLeft: 6 }}>Added a glass of water ({waterAdded} ml).</Text>
            </Row>
            <Pressable
              onPress={async () => {
                await addWater(dayKey(), -waterAdded);
                setWaterAdded(null);
                await refresh();
              }}
              hitSlop={8}>
              <Text style={{ color: t.accent, fontWeight: '700', fontSize: 13 }}>Undo</Text>
            </Pressable>
          </Row>
        </Card>
      ) : null}
      {isToday ? <AutologBanner onChanged={refresh} /> : null}
      {isToday ? <WeeklyReviewCard /> : null}
      {isToday ? <CheckinCard profile={profile} onApplied={refreshAll} /> : null}
      {isToday ? <WeightPlateauCard /> : null}
      {isToday ? <FastingCard /> : null}
      {isToday ? <Glp1Card /> : null}
      {isToday ? <GlucoseCard /> : null}
      <PlanCard day={day} onLogged={refresh} />

      {dayWarning ? <Banner tone="warn">{dayWarning.message}</Banner> : null}
      {qualityWarnings.map((w, i) => (
        <Banner key={`q${i}`} tone={w.level === 'error' ? 'danger' : 'warn'}>
          {w.message}
        </Banner>
      ))}

      <Card style={{ marginBottom: SPACE.md }}>
        <Row style={{ gap: SPACE.lg }}>
          <Ring progress={progress} size={128} stroke={14} gradient={remaining >= 0 ? GRADIENT : [t.warn, MACRO.protein]}>
            <Text style={{ color: t.text, fontSize: 20, fontWeight: '800' }}>{Math.round(progress * 100)}%</Text>
          </Ring>
          <View style={{ flex: 1 }}>
            <Text style={{ color: t.textDim, fontSize: 14 }}>{remaining >= 0 ? 'Remaining' : 'Over target'}</Text>
            <Text style={[styles.bigNumber, { color: remaining >= 0 ? t.text : t.warn }]}>{Math.round(Math.abs(remaining))}</Text>
            <Text style={{ color: t.textDim, fontSize: 13, fontWeight: '600' }}>{remaining >= 0 ? 'kcal left' : 'kcal over'}</Text>
            <Text style={{ color: t.textFaint, fontSize: 12, marginTop: 2 }}>
              {Math.round(totals.calories)} / {target.calories} eaten
            </Text>
          </View>
        </Row>
        {target.notes.map((n) => (
          <Text key={n} style={{ color: t.textFaint, fontSize: 11, marginTop: SPACE.sm }}>
            {n}
          </Text>
        ))}
      </Card>

      <Row style={{ gap: SPACE.sm, marginBottom: fiberToday !== null ? SPACE.xs : SPACE.md }}>
        <MacroTile label="Protein" value={totals.protein_g} target={target.protein} color={MACRO.protein} />
        <MacroTile label="Carbs" value={totals.carbs_g} target={target.carbs} color={MACRO.carbs} />
        <MacroTile label="Fat" value={totals.fat_g} target={target.fat} color={MACRO.fat} />
      </Row>
      {fiberToday !== null ? (
        <Text style={{ color: t.textFaint, fontSize: 11, marginBottom: SPACE.md, marginLeft: 4 }}>
          Net carbs {Math.max(0, Math.round(totals.carbs_g - fiberToday))} g (carbs − {Math.round(fiberToday)} g fibre)
        </Text>
      ) : null}

      <ProteinSpreadCard entries={log?.entries ?? []} fallbackWeightKg={profile.weightKg} />

      {/* Sugar and sodium are shown without targets on purpose: a daily
          allowance for either reads as permission to consume it. Potassium is
          the opposite — most people fall short, so it gets a goal. */}
      <Card style={{ marginBottom: SPACE.md }}>
        <H2>Minerals & sugar</H2>

        <View style={{ marginTop: SPACE.md }}>
          <Row style={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Row>
              <Text style={{ color: MICRO.potassium, fontSize: 12, fontWeight: '700' }}>POTASSIUM</Text>
              <Text style={{ color: t.textFaint, fontSize: 11, marginLeft: 6 }}>
                {totals.potassium_mg >= profile.potassiumTarget ? 'target met' : 'aim higher'}
              </Text>
            </Row>
            <Text style={{ color: t.text, fontSize: 12, fontWeight: '700' }}>
              {Math.round(totals.potassium_mg)}
              <Text style={{ color: t.textFaint }}>/{profile.potassiumTarget} mg</Text>
            </Text>
          </Row>
          <View style={[styles.microTrack, { backgroundColor: t.cardAlt }]}>
            <View
              style={{
                height: '100%',
                borderRadius: RADIUS.pill,
                backgroundColor: MICRO.potassium,
                width: `${Math.min(100, (totals.potassium_mg / Math.max(1, profile.potassiumTarget)) * 100)}%`,
              }}
            />
          </View>
        </View>

        <Row style={{ marginTop: SPACE.lg, gap: SPACE.md }}>
          <MicroTile
            label="SUGAR"
            value={`${Math.round(totals.sugar_g)}`}
            unit="g"
            note={`≈ ${Math.round(totals.sugar_g / 4)} tsp`}
            color={MICRO.sugar}
            elevated={totals.sugar_g > SUGAR_WARN_G}
          />
          <MicroTile
            label="SODIUM"
            value={`${Math.round(totals.sodium_mg)}`}
            unit="mg"
            note={`≈ ${(totals.sodium_mg / 400).toFixed(1)} g salt`}
            color={MICRO.sodium}
            elevated={totals.sodium_mg > SODIUM_WARN_MG}
          />
        </Row>
      </Card>

      {/* Energy burned is neither a mineral nor a sugar, so it stands alone. */}
      <Card style={{ marginBottom: SPACE.md }}>
        <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <H2>Energy burned</H2>
            <Muted>
              {(log?.burnedCalories ?? 0) > 0
                ? `Net ${Math.round(totals.calories - (log?.burnedCalories ?? 0))} kcal after cardio`
                : 'Logged from cardio machines'}
            </Muted>
          </View>
          <Row style={{ alignItems: 'baseline' }}>
            <Text style={{ color: MACRO.calories, fontSize: 26, fontWeight: '800' }}>
              {Math.round(log?.burnedCalories ?? 0)}
            </Text>
            <Text style={{ color: t.textDim, fontSize: 13, fontWeight: '600', marginLeft: 3 }}>
              kcal
            </Text>
          </Row>
        </Row>
        {(log?.burnedCalories ?? 0) > 0 ? (
          <Text style={{ color: t.textFaint, fontSize: 11, marginTop: SPACE.sm, lineHeight: 16 }}>
            Your calorie target already accounts for training through your activity level — don&apos;t
            eat these back on top.
          </Text>
        ) : null}
      </Card>

      <TipsCard tips={tips} />
      {hardcore ? <NutrientsCard items={allItems} profile={profile} /> : null}

      <Card style={{ marginBottom: SPACE.lg }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <View>
            <H2>Water</H2>
            <Muted>
              {((log?.waterMl ?? 0) / 1000).toFixed(2)} / {(waterGoal / 1000).toFixed(1)} L · {waterCup} ml cups
            </Muted>
          </View>
          <Row>
            <Pressable
              onPress={() => onWater(-waterCup)}
              style={[styles.waterBtn, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
              <Ionicons name="remove" size={18} color={t.text} />
            </Pressable>
            <Pressable
              onPress={() => onWater(waterCup)}
              style={[
                styles.waterBtn,
                { backgroundColor: t.accent, borderColor: t.accent, marginLeft: SPACE.sm },
              ]}>
              <Ionicons name="add" size={18} color={t.accentText} />
            </Pressable>
          </Row>
        </Row>
      </Card>

      {/* Every section is always present, so there is an obvious place to add
          food even when that part of the day is still empty. */}
      {DAY_SECTIONS.map((category) => {
        const entries = (log?.entries ?? []).filter((e) => e.category === category);
        const kcal = Math.round(entries.reduce((s, e) => s + e.totals.calories, 0));
        // Supplements only get a section once you use them.
        if (category === 'supplements' && entries.length === 0 && !hasSupplements) return null;

        return (
          <View key={category} style={{ marginBottom: SPACE.lg }}>
            <Row style={{ justifyContent: 'space-between', marginBottom: SPACE.sm }}>
              <Row>
                <H2>{CATEGORY_LABEL[category]}</H2>
                {entries.length > 0 ? (
                  <Text style={{ color: t.textFaint, fontSize: 13, marginLeft: SPACE.sm }}>
                    {kcal} kcal
                  </Text>
                ) : null}
              </Row>
              <Pressable
                onPress={() => addTo(category)}
                hitSlop={10}
                style={[styles.addBtn, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
                <Ionicons name="add" size={16} color={t.accent} />
                <Text style={{ color: t.accent, fontWeight: '700', fontSize: 12, marginLeft: 3 }}>
                  Add
                </Text>
              </Pressable>
            </Row>

            {entries.length === 0 ? (
              <Pressable onPress={() => addTo(category)}>
                <View style={[styles.emptySection, { borderColor: t.border }]}>
                  <Text style={{ color: t.textFaint, fontSize: 13 }}>Nothing logged</Text>
                </View>
              </Pressable>
            ) : (
              entries.map((entry) => (
                <Card
                  key={entry.id}
                  onPress={() =>
                    router.push({ pathname: '/review', params: { editId: String(entry.id) } })
                  }
                  style={{ marginBottom: SPACE.sm, padding: SPACE.md }}>
                  <Row>
                    {entry.photoUri ? (
                      <Image
                        source={{ uri: entry.photoUri }}
                        style={styles.thumb}
                        contentFit="cover"
                        transition={120}
                      />
                    ) : (
                      <View style={[styles.thumb, styles.thumbFallback, { backgroundColor: t.cardAlt }]}>
                        <Ionicons
                          name={
                            entry.source === 'barcode'
                              ? 'barcode-outline'
                              : entry.source === 'manual'
                                ? 'bookmark-outline'
                                : entry.source === 'supplement'
                                  ? 'medkit-outline'
                                  : 'nutrition-outline'
                          }
                          size={20}
                          color={t.textFaint}
                        />
                      </View>
                    )}
                    <View style={{ flex: 1, marginLeft: SPACE.md }}>
                      <Text style={{ color: t.text, fontWeight: '700', fontSize: 15 }} numberOfLines={1}>
                        {entry.title}
                      </Text>
                      <Text style={{ color: t.textDim, fontSize: 12, marginTop: 2 }}>
                        {new Date(entry.timestamp).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })} ·{' '}
                        {Math.round(entry.totals.calories)} kcal · P {Math.round(entry.totals.protein_g)} · C{' '}
                        {Math.round(entry.totals.carbs_g)} · F {Math.round(entry.totals.fat_g)}
                      </Text>
                      {entry.confidence != null && entry.confidence < 0.6 ? (
                        <Text style={{ color: t.warn, fontSize: 11, marginTop: 2 }}>
                          Low confidence estimate
                        </Text>
                      ) : null}
                    </View>
                    <Pressable onPress={() => onDelete(entry)} hitSlop={10}>
                      <Ionicons name="close" size={18} color={t.textFaint} />
                    </Pressable>
                  </Row>
                </Card>
              ))
            )}
          </View>
        );
      })}
    </Screen>
  );
}

/**
 * Hardcore mode's nutrient card, modelled on Cronometer's daily report: the
 * eight highlighted targets, the group scores, and how much of the day has
 * real data. Everything comes from USDA or product labels (see micros.ts).
 */
function NutrientsCard({ items, profile }: { items: FoodItem[]; profile: UserProfile }) {
  const t = useTheme();
  const router = useRouter();
  const report = useMemo(() => buildReport(items, targetContext(profile)), [items, profile]);
  const quality = Math.round(report.quality);
  const highlighted = HIGHLIGHTED.map((k) => report.rows[k]);
  const pairs = [0, 2, 4, 6].map((i) => highlighted.slice(i, i + 2));

  return (
    <Card style={{ marginBottom: SPACE.md }}>
      <Pressable onPress={() => router.push('/nutrients')}>
        <Row style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACE.md }}>
          <View style={{ flex: 1 }}>
            <Row>
              <Ionicons name="flask" size={15} color={MICRO.potassium} />
              <H2>{'  '}Vitamins & minerals</H2>
            </Row>
            <Muted>
              {report.totalCalories === 0
                ? 'Log food to see your vitamins and minerals.'
                : `Data quality ${quality}% · ${Math.round(report.groups[0].score)}% of all targets`}
            </Muted>
          </View>
          <Ionicons name="chevron-forward" size={18} color={t.textDim} />
        </Row>

        {pairs.map((pair, i) => (
          <Row key={i} style={{ gap: SPACE.lg }}>
            {pair.map((row) => (
              <NutrientTile key={row.def.key} row={row} />
            ))}
          </Row>
        ))}
      </Pressable>

      <Row style={{ flexWrap: 'wrap', gap: SPACE.sm, marginTop: SPACE.xs }}>
        {report.groups.slice(1).map((g) => (
          <Pressable
            key={g.id}
            onPress={() => router.push({ pathname: '/nutrients', params: { group: g.id } })}
            style={[styles.scoreChip, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
            <Text style={{ color: t.textDim, fontSize: 12, fontWeight: '600' }}>
              {g.label} <Text style={{ color: g.score >= 90 ? t.accent : t.text, fontWeight: '800' }}>{Math.round(g.score)}%</Text>
            </Text>
          </Pressable>
        ))}
      </Row>

      {report.missing.some((m) => m.kind === 'none') ? (
        <Text style={{ color: t.warn, fontSize: 11, marginTop: SPACE.md, lineHeight: 16 }}>
          {report.missing.filter((m) => m.kind === 'none').length} food
          {report.missing.filter((m) => m.kind === 'none').length === 1 ? ' has' : 's have'} no vitamin data yet —
          open the report to see which.
        </Text>
      ) : null}
    </Card>
  );
}

/** Untargeted readout — a number and context, deliberately not a progress bar. */
function MicroTile({
  label,
  value,
  unit,
  note,
  color,
  elevated,
}: {
  label: string;
  value: string;
  unit: string;
  note: string;
  color: string;
  elevated: boolean;
}) {
  const t = useTheme();
  return (
    <View
      style={[
        styles.microTile,
        { backgroundColor: t.cardAlt, borderColor: elevated ? t.warn : t.border },
      ]}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Text style={{ color, fontSize: 11, fontWeight: '700', letterSpacing: 0.3 }}>{label}</Text>
        {elevated ? <Ionicons name="warning" size={12} color={t.warn} /> : null}
      </Row>
      <Text style={{ color: t.text, fontSize: 21, fontWeight: '800', marginTop: 4 }}>
        {value}
        <Text style={{ fontSize: 12, color: t.textDim }}> {unit}</Text>
      </Text>
      <Text style={{ color: t.textFaint, fontSize: 11 }}>{note}</Text>
    </View>
  );
}

/** "Tuesday, Nov 5" over the day title. */
function longDate(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
}

/** One macro as its own glass tile: amount over target with a bar. */
function MacroTile({ label, value, target, color }: { label: string; value: number; target: number; color: string }) {
  const t = useTheme();
  const pct = target > 0 ? Math.max(0, Math.min(value / target, 1)) : 0;
  const over = target > 0 && value > target * 1.05;
  return (
    <View style={[styles.macroTile, { backgroundColor: t.card, borderColor: t.border, borderTopColor: t.highlight }, webBlur()]}>
      <Text style={{ color: t.textDim, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: over ? t.warn : t.text, fontSize: 20, fontWeight: '800', marginTop: 2 }} numberOfLines={1}>
        {Math.round(value)}
        <Text style={{ color: t.textFaint, fontSize: 12, fontWeight: '600' }}> /{Math.round(target)}g</Text>
      </Text>
      <View style={[styles.tileTrack, { backgroundColor: t.cardAlt }]}>
        <View style={{ height: '100%', width: `${pct * 100}%`, borderRadius: RADIUS.pill, backgroundColor: color }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bigNumber: { fontSize: 46, fontWeight: '800', letterSpacing: -1.8, lineHeight: 52 },
  glassPill: { flexDirection: 'row', alignItems: 'center', height: 36, paddingHorizontal: 12, borderRadius: RADIUS.pill, borderWidth: 1 },
  glassRound: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  macroTile: { flex: 1, borderRadius: RADIUS.lg, borderWidth: 1, padding: SPACE.md + 2 },
  tileTrack: { height: 6, borderRadius: RADIUS.pill, overflow: 'hidden', marginTop: 10 },
  microTrack: { height: 6, borderRadius: RADIUS.pill, overflow: 'hidden', marginTop: 6 },
  scoreChip: { borderWidth: 1, borderRadius: RADIUS.pill, paddingHorizontal: 10, paddingVertical: 5 },
  microTile: {
    flex: 1,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACE.md,
  },
  waterBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtn: {
    width: 44,
    height: 36,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayBtn: {
    flex: 1,
    marginHorizontal: SPACE.sm,
    height: 36,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACE.md,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  emptySection: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: RADIUS.md,
    paddingVertical: SPACE.lg,
    alignItems: 'center',
  },
  thumb: { width: 46, height: 46, borderRadius: RADIUS.sm },
  thumbFallback: { alignItems: 'center', justifyContent: 'center' },
});
