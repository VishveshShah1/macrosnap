import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Polyline } from 'react-native-svg';

import {
  Banner,
  Button,
  Card,
  Chip,
  Field,
  H1,
  H2,
  LabelRow,
  Muted,
  Row,
  Screen,
  UnitToggle,
} from '@/components/kit';
import { MACRO, RADIUS, SPACE, useTheme } from '@/lib/theme';
import {
  buildTargetsFromPrefs,
  getBodyFatPct,
  getDietPreset,
  getEnergyMethod,
  setTargetsCustom,
  type DietPreset,
  type EnergyMethod,
} from '@/lib/targets';
import {
  ACTIVITY_LABELS,
  GOAL_LABELS,
  LEAN_BULK,
  clampLeanRate,
  dailyDeltaFor,
  leanBulkBand,
  projectWeight,
} from '@/lib/nutrition';
import { Slider } from '@/components/slider';
import { saveProfile } from '@/lib/db';
import { setLeanRecsDismissed, setTrainingDays } from '@/lib/settings';
import { aiKeyReady } from '@/lib/aiReady';
import { BodyMap } from '@/components/body-map';
import { loadNutrientDb } from '@/lib/nutrientDb';
import {
  DEFAULT_PERSONAL,
  INGREDIENT_GROUPS,
  KITCHEN,
  MUSCLE_LABEL,
  PHYSIQUES,
  RESTRICTIONS,
  getPersonal,
  mealIdeas,
  setPersonal,
  suggestSplit,
  type MealIdea,
  type Muscle,
  type Personal,
} from '@/lib/personal';
import { ftInToCm, kgToUnit, unitToKg } from '@/lib/units';
import { useApp } from '@/lib/store';
import type { Activity, Goal, Sex } from '@/lib/types';

export default function OnboardingScreen() {
  const t = useTheme();
  const router = useRouter();
  const { refreshAll, unit, setUnit, heightUnit, setHeightUnit, profile } = useApp();

  // One question per screen; the plan is the step after the last question.
  const [stepIndex, setStepIndex] = useState(0);
  const [sex, setSex] = useState<Sex>(profile?.sex ?? 'male');
  const [age, setAge] = useState(profile ? String(profile.age) : '');
  const [height, setHeight] = useState(profile ? String(Math.round(profile.heightCm)) : '');
  const [heightFt, setHeightFt] = useState('');
  const [heightIn, setHeightIn] = useState('');
  const [weight, setWeight] = useState(profile ? String(Math.round(kgToUnit(profile.weightKg, unit) * 10) / 10) : '');
  const [activity, setActivity] = useState<Activity>(profile?.activity ?? 'light');
  const [personal, setPersonalState] = useState<Personal>(DEFAULT_PERSONAL);
  const [meals, setMeals] = useState<MealIdea[] | null>(null);
  const [customIngredient, setCustomIngredient] = useState('');
  useEffect(() => {
    getPersonal().then(setPersonalState);
  }, []);
  const patch = (x: Partial<Personal>) => setPersonalState((p) => ({ ...p, ...x }));
  const toggleIn = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const [goal, setGoal] = useState<Goal>(profile?.goal ?? 'maintain');
  /** Lean-bulk rate, always held in kg/week; the picker converts for display. */
  const [leanRate, setLeanRate] = useState<number>(
    clampLeanRate(profile?.leanRateKgPerWeek ?? LEAN_BULK.defaultKgPerWeek),
  );
  const [ratePeriod, setRatePeriod] = useState<'week' | 'month'>('week');
  const [saving, setSaving] = useState(false);

  const ageN = parseInt(age, 10);
  // Imperial height is two fields; metric is one. Both resolve to centimetres.
  const heightN =
    heightUnit === 'ftin'
      ? ftInToCm(parseFloat(heightFt) || 0, parseFloat(heightIn) || 0)
      : parseFloat(height);
  const weightEntered = parseFloat(weight);
  // The field is in the user's unit; every calculation below works in kilograms.
  const weightN = Number.isFinite(weightEntered) ? unitToKg(weightEntered, unit) : NaN;

  const valid =
    Number.isFinite(ageN) && ageN >= 13 && ageN <= 100 &&
    Number.isFinite(heightN) && heightN >= 120 && heightN <= 230 &&
    Number.isFinite(weightN) && weightN >= 30 && weightN <= 300;

  // Energy method, body fat and diet preset chosen under Settings → Targets.
  const [targetPrefs, setTargetPrefs] = useState<{ method: EnergyMethod; bodyFatPct: number; preset: DietPreset }>({
    method: 'mifflin',
    bodyFatPct: 0,
    preset: 'auto',
  });
  useEffect(() => {
    Promise.all([getEnergyMethod(), getBodyFatPct(), getDietPreset()]).then(([method, bodyFatPct, preset]) =>
      setTargetPrefs({ method, bodyFatPct, preset }),
    );
  }, []);

  const plan = useMemo(() => {
    if (!valid) return null;
    return buildTargetsFromPrefs({
      sex,
      age: ageN,
      heightCm: heightN,
      weightKg: weightN,
      activity,
      goal,
      leanRateKgPerWeek: leanRate,
    }, targetPrefs);
  }, [valid, sex, ageN, heightN, weightN, activity, goal, leanRate, targetPrefs]);

  const curve = useMemo(() => {
    if (!plan || !valid) return [];
    return projectWeight(weightN, plan.dailyDelta, 12);
  }, [plan, valid, weightN]);

  const commit = async () => {
    if (!plan || !valid) return;
    setSaving(true);
    try {
      await setTargetsCustom(false);
      await setPersonal(personal);
      await setTrainingDays(personal.days);
      await saveProfile({
        sex,
        age: ageN,
        heightCm: heightN,
        weightKg: weightN,
        activity,
        goal,
        calorieTarget: plan.calorieTarget,
        proteinTarget: plan.proteinTarget,
        carbTarget: plan.carbTarget,
        fatTarget: plan.fatTarget,
        potassiumTarget: plan.potassiumTarget,
        leanRateKgPerWeek: goal === 'lean_bulk' ? leanRate : undefined,
        createdAt: Date.now(),
      });
      // Choosing lean bulk is a fresh decision, so bring the workout
      // recommendations back even if they were closed before.
      if (goal === 'lean_bulk') await setLeanRecsDismissed(false);
      await refreshAll();
      // New people go straight to the key walkthrough; it takes them to Today when done.
      if (await aiKeyReady()) router.replace('/(tabs)');
      else router.replace({ pathname: '/keys', params: { from: 'onboarding' } });
    } finally {
      setSaving(false);
    }
  };

  // Meal ideas are worked out from USDA data once the plan screen opens.
  useEffect(() => {
    if (stepIndex < STEPS.length) return;
    loadNutrientDb()
      .then((idx) => setMeals(mealIdeas(personal, idx)))
      .catch(() => setMeals([]));
  }, [stepIndex, personal]);

  if (stepIndex >= STEPS.length && plan) {
    return (
      <Screen>
        <H1>Your plan</H1>
        <Muted>Calculated with the Mifflin-St Jeor equation. You can change any of it later.</Muted>

        {plan.flooredAt ? (
          <Banner tone="warn">
            Your goal would put you below {plan.flooredAt} kcal/day, which is not a safe target to hold.
            Raised to {plan.flooredAt}.
          </Banner>
        ) : null}

        <Card style={{ marginTop: SPACE.lg, marginBottom: SPACE.md, alignItems: 'center' }}>
          <Text style={{ color: t.textDim, fontSize: 12, fontWeight: '700', letterSpacing: 0.4 }}>
            DAILY TARGET
          </Text>
          <Text style={{ color: t.text, fontSize: 46, fontWeight: '800', letterSpacing: -1.5 }}>
            {plan.calorieTarget}
          </Text>
          <Text style={{ color: t.textDim, fontSize: 13 }}>kcal per day</Text>

          <Row style={{ marginTop: SPACE.lg, width: '100%', justifyContent: 'space-around' }}>
            <Target label="Protein" value={plan.proteinTarget} color={MACRO.protein} />
            <Target label="Carbs" value={plan.carbTarget} color={MACRO.carbs} />
            <Target label="Fat" value={plan.fatTarget} color={MACRO.fat} />
          </Row>
        </Card>

        <Card style={{ marginBottom: SPACE.md }}>
          <H2>How you got here</H2>
          <LineItem label="Basal metabolic rate" value={`${Math.round(plan.bmr)} kcal`} />
          <LineItem label="× activity level" value={`${Math.round(plan.tdee)} kcal maintenance`} />
          <LineItem
            label="Goal adjustment"
            value={`${plan.dailyDelta >= 0 ? '+' : ''}${plan.dailyDelta} kcal`}
          />
        </Card>

        {goal === 'lean_bulk' ? (
          <Card style={{ marginBottom: SPACE.md, borderColor: `${MACRO.protein}66` }}>
            <H2>Your lean bulk</H2>
            {(() => {
              const band = leanBulkBand(leanRate, weightN);
              const perMonth = leanRate * (30.4 / 7);
              return (
                <>
                  <LineItem
                    label="Rate of gain"
                    value={`${kgToUnit(leanRate, unit).toFixed(2)} ${unit}/wk · ${kgToUnit(perMonth, unit).toFixed(1)} ${unit}/mo`}
                  />
                  <LineItem label="Pace" value={`${band.label} · ${band.percentPerMonth.toFixed(1)}% bodyweight/mo`} />
                  <LineItem label="Protein" value={`${plan.proteinTarget} g (2 g per kg)`} />
                  <Text style={{ color: t.textDim, fontSize: 12, marginTop: SPACE.md, lineHeight: 17 }}>
                    A surplus only becomes muscle if your training asks for it. Recommended
                    workouts for a lean bulk are waiting on your Gym tab.
                  </Text>
                </>
              );
            })()}
          </Card>
        ) : null}

        {plan.dailyDelta !== 0 && curve.length > 1 ? (
          <Card style={{ marginBottom: SPACE.xl }}>
            <H2>Projected in 12 weeks</H2>
            <Muted>
              {kgToUnit(curve[0].kg, unit).toFixed(1)} {unit} →{' '}
              {kgToUnit(curve[curve.length - 1].kg, unit).toFixed(1)} {unit}, if you hold the target.
            </Muted>
            <View style={{ marginTop: SPACE.md }}>
              <ProjectionChart points={curve.map((c) => c.kg)} />
            </View>
          </Card>
        ) : null}

        <PlanExtras personal={personal} meals={meals} />

        <Button title="Start tracking" onPress={commit} loading={saving} />
        <Button
          title="Back"
          variant="ghost"
          onPress={() => setStepIndex(STEPS.length - 1)}
          style={{ marginTop: SPACE.sm }}
        />
      </Screen>
    );
  }

  const stepId = STEPS[Math.min(stepIndex, STEPS.length - 1)];
  const canContinue = stepId === 'about' ? Number.isFinite(ageN) && ageN >= 13 && ageN <= 100 : stepId === 'body' ? valid : true;
  const next = () => setStepIndex((i) => Math.min(STEPS.length, i + 1));
  const opt = (key: string, emoji: string, title: string, detail: string, selected: boolean, onPress: () => void) => (
    <OptionCard key={key} emoji={emoji} title={title} detail={detail} selected={selected} onPress={onPress} />
  );

  return (
    <Screen>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: t.cardAlt, overflow: 'hidden' }}>
        <View style={{ height: '100%', width: `${((stepIndex + 1) / (STEPS.length + 1)) * 100}%`, backgroundColor: t.accent, borderRadius: 3 }} />
      </View>
      <Text style={{ color: t.textFaint, fontSize: 12, fontWeight: '800', letterSpacing: 1, marginTop: SPACE.lg }}>
        STEP {stepIndex + 1} OF {STEPS.length}
      </Text>
      <Text style={[styles.question, { color: t.text }]}>{QUESTION[stepId].q}</Text>
      {QUESTION[stepId].sub ? <Muted style={{ marginTop: 6, marginBottom: SPACE.md }}>{QUESTION[stepId].sub}</Muted> : <View style={{ height: SPACE.md }} />}

      {stepId === 'goal'
        ? GOAL_ORDER.map((g) => (
            <View key={g}>
              {opt(g, GOAL_UI[g].emoji, GOAL_UI[g].title, GOAL_LABELS[g].split(' — ')[1] ?? GOAL_LABELS[g], goal === g, () => setGoal(g))}
              {/* Kept outside the pressable card: a slider inside a Pressable fights it for the touch. */}
              {g === 'lean_bulk' && goal === 'lean_bulk' ? (
                <LeanRatePicker rateKgPerWeek={leanRate} onChangeRate={setLeanRate} period={ratePeriod} onChangePeriod={setRatePeriod} unit={unit} weightKg={weightN} />
              ) : null}
            </View>
          ))
        : null}

      {stepId === 'about' ? (
        <>
          <Text style={styles.label}>SEX (FOR THE CALORIE FORMULA)</Text>
          <Row style={{ marginBottom: SPACE.lg }}>
            <Chip label="Male" selected={sex === 'male'} onPress={() => setSex('male')} />
            <Chip label="Female" selected={sex === 'female'} onPress={() => setSex('female')} />
          </Row>
          <Field label="AGE" value={age} onChangeText={setAge} keyboardType="number-pad" placeholder="30" suffix="years" />
        </>
      ) : null}

      {stepId === 'body' ? (
        <>
          <View style={{ marginBottom: SPACE.lg }}>
            <LabelRow label="HEIGHT">
              <UnitToggle options={[{ value: 'cm' as const, label: 'CM' }, { value: 'ftin' as const, label: 'FT + IN' }]} value={heightUnit} onChange={setHeightUnit} />
            </LabelRow>
            {heightUnit === 'ftin' ? (
              <Row style={{ gap: SPACE.md }}>
                <View style={{ flex: 1 }}>
                  <Field label="" value={heightFt} onChangeText={setHeightFt} keyboardType="number-pad" placeholder="5" suffix="ft" />
                </View>
                <View style={{ flex: 1 }}>
                  <Field label="" value={heightIn} onChangeText={setHeightIn} keyboardType="number-pad" placeholder="10" suffix="in" />
                </View>
              </Row>
            ) : (
              <Field label="" value={height} onChangeText={setHeight} keyboardType="decimal-pad" placeholder="175" suffix="cm" />
            )}
          </View>
          <LabelRow label="WEIGHT">
            <UnitToggle options={[{ value: 'kg' as const, label: 'KG' }, { value: 'lb' as const, label: 'LB' }]} value={unit} onChange={setUnit} />
          </LabelRow>
          <Field label="" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" placeholder={unit === 'lb' ? '154' : '70'} suffix={unit} />
          {!valid && (height || weight) ? (
            <Muted>
              Enter a realistic height ({heightUnit === 'ftin' ? "4′ to 7′6″" : '120-230 cm'}) and weight ({unit === 'lb' ? '66-660 lb' : '30-300 kg'}).
            </Muted>
          ) : null}
        </>
      ) : null}

      {stepId === 'activity'
        ? (Object.keys(ACTIVITY_LABELS) as Activity[]).map((a) =>
            opt(a, ACTIVITY_UI[a], ACTIVITY_LABELS[a].split(' — ')[0], ACTIVITY_LABELS[a].split(' — ')[1] ?? '', activity === a, () => setActivity(a)),
          )
        : null}

      {stepId === 'physique' ? PHYSIQUES.map((ph) => opt(ph.id, ph.emoji, ph.label, ph.detail, personal.physique === ph.id, () => patch({ physique: ph.id }))) : null}

      {stepId === 'focus' ? (
        <>
          <BodyMap
            width={140}
            colours={Object.fromEntries(personal.focus.map((m) => [m, t.accent]))}
            onPress={(m) => patch({ focus: toggleIn(personal.focus, m) as Muscle[] })}
          />
          <Row style={{ flexWrap: 'wrap', marginTop: SPACE.md }}>
            {(Object.keys(MUSCLE_LABEL) as Muscle[]).map((m) => (
              <Chip key={m} label={MUSCLE_LABEL[m]} selected={personal.focus.includes(m)} onPress={() => patch({ focus: toggleIn(personal.focus, m) as Muscle[] })} />
            ))}
          </Row>
        </>
      ) : null}

      {stepId === 'training' ? (
        <>
          <Text style={styles.label}>DAYS PER WEEK</Text>
          <Row style={{ gap: SPACE.sm, marginBottom: SPACE.lg }}>
            {[2, 3, 4, 5, 6].map((d) => (
              <Pressable key={d} onPress={() => patch({ days: d })} style={[styles.dayPill, { borderColor: personal.days === d ? t.accent : t.border, backgroundColor: personal.days === d ? t.accent : t.cardAlt }]}>
                <Text style={{ color: personal.days === d ? t.accentText : t.text, fontWeight: '800', fontSize: 16 }}>{d}</Text>
              </Pressable>
            ))}
          </Row>
          <Text style={styles.label}>EXPERIENCE</Text>
          {opt('beginner', '🌱', 'Beginner', 'Under 1 year of lifting', personal.experience === 'beginner', () => patch({ experience: 'beginner' }))}
          {opt('intermediate', '📈', 'Intermediate', '1-3 years, solid technique', personal.experience === 'intermediate', () => patch({ experience: 'intermediate' }))}
          {opt('advanced', '🔥', 'Advanced', '3+ years', personal.experience === 'advanced', () => patch({ experience: 'advanced' }))}
          <Text style={[styles.label, { marginTop: SPACE.md }]}>WHERE</Text>
          <Row>
            {(['gym', 'home', 'both'] as const).map((l) => (
              <Chip key={l} label={l === 'gym' ? 'Gym' : l === 'home' ? 'Home' : 'Both'} selected={personal.location === l} onPress={() => patch({ location: l })} />
            ))}
          </Row>
        </>
      ) : null}

      {stepId === 'diet' ? (
        <>
          <Row style={{ flexWrap: 'wrap' }}>
            {RESTRICTIONS.map((r) => (
              <Chip key={r} label={r} selected={personal.restrictions.includes(r)} onPress={() => patch({ restrictions: toggleIn(personal.restrictions, r) })} />
            ))}
          </Row>
          <Field label="ANYTHING ELSE?" value={personal.customRestriction} onChangeText={(v) => patch({ customRestriction: v })} placeholder="e.g. no mushrooms" />
        </>
      ) : null}

      {stepId === 'kitchen' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm }}>
          {KITCHEN.map((k) => {
            const on = personal.kitchen.includes(k.id);
            return (
              <Pressable key={k.id} onPress={() => patch({ kitchen: toggleIn(personal.kitchen, k.id) })} style={[styles.tile, { borderColor: on ? t.accent : t.border, backgroundColor: on ? `${t.accent}22` : t.card }]}>
                <Text style={{ fontSize: 26 }}>{k.emoji}</Text>
                <Text style={{ color: t.text, fontWeight: '800', fontSize: 12, marginTop: 4 }}>{k.label}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {stepId === 'pantry' ? (
        <>
          {INGREDIENT_GROUPS.map((g) => (
            <View key={g.title} style={{ marginBottom: SPACE.sm }}>
              <Text style={styles.label}>{g.title.toUpperCase()}</Text>
              <Row style={{ flexWrap: 'wrap' }}>
                {g.items.map((it) => (
                  <Chip key={it.id} label={it.label} selected={personal.ingredients.includes(it.id)} onPress={() => patch({ ingredients: toggleIn(personal.ingredients, it.id) })} />
                ))}
              </Row>
            </View>
          ))}
          <Row style={{ gap: SPACE.sm }}>
            <TextInput
              value={customIngredient}
              onChangeText={setCustomIngredient}
              placeholder="Add something else"
              placeholderTextColor={t.textFaint}
              style={{ flex: 1, minWidth: 0, height: 44, borderRadius: RADIUS.md, borderWidth: 1, borderColor: t.border, backgroundColor: t.cardAlt, color: t.text, paddingHorizontal: SPACE.md }}
            />
            <Button
              title="Add"
              variant="secondary"
              onPress={() => {
                const v = customIngredient.trim().toLowerCase();
                if (v) patch({ ingredients: [...new Set([...personal.ingredients, v])] });
                setCustomIngredient('');
              }}
              style={{ height: 44, paddingHorizontal: SPACE.lg }}
            />
          </Row>
          {personal.ingredients.filter((i) => !INGREDIENT_GROUPS.some((g) => g.items.some((x) => x.id === i))).length ? (
            <Muted style={{ marginTop: 6 }}>Also: {personal.ingredients.filter((i) => !INGREDIENT_GROUPS.some((g) => g.items.some((x) => x.id === i))).join(', ')}</Muted>
          ) : null}
        </>
      ) : null}

      <Button title={stepIndex === STEPS.length - 1 ? 'See my plan' : 'Continue'} onPress={next} disabled={!canContinue} style={{ marginTop: SPACE.xl }} />
      {stepIndex > 0 ? <Button title="Back" variant="ghost" onPress={() => setStepIndex((i) => i - 1)} style={{ marginTop: SPACE.sm }} /> : null}
    </Screen>
  );
}

const STEPS = ['goal', 'about', 'body', 'activity', 'physique', 'focus', 'training', 'diet', 'kitchen', 'pantry'] as const;
type StepId = (typeof STEPS)[number];
const QUESTION: Record<StepId, { q: string; sub?: string }> = {
  goal: { q: "What's your main goal?", sub: 'This sets your calories. You can change it any time.' },
  about: { q: 'A bit about you', sub: 'Used only to estimate your energy needs. Nothing leaves your phone.' },
  body: { q: 'Your height and weight' },
  activity: { q: 'How active is your day?', sub: 'Your job and lifestyle, plus training.' },
  physique: { q: 'What physique are you going for?', sub: 'Your split and exercise picks follow this.' },
  focus: { q: 'Which muscles do you want bigger?', sub: 'Tap the body or the names. Optional.' },
  training: { q: 'How do you train?' },
  diet: { q: 'Any dietary restrictions?', sub: 'Food ideas will respect these.' },
  kitchen: { q: "What's in your kitchen?", sub: 'So meal ideas only use what you can cook with.' },
  pantry: { q: 'What do you usually have at home?', sub: "Tap what's normally in your fridge and cupboard." },
};
const GOAL_ORDER: Goal[] = ['lean_bulk', 'lose', 'lose_slow', 'maintain', 'gain_slow', 'gain'];
const GOAL_UI: Record<Goal, { emoji: string; title: string }> = {
  lean_bulk: { emoji: '💪', title: 'Build muscle (lean bulk)' },
  lose: { emoji: '🔥', title: 'Lose fat' },
  lose_slow: { emoji: '🐢', title: 'Lose fat slowly' },
  maintain: { emoji: '⚖️', title: 'Maintain / recomp' },
  gain_slow: { emoji: '📈', title: 'Gain slowly' },
  gain: { emoji: '🍽️', title: 'Gain faster' },
};
const ACTIVITY_UI: Record<Activity, string> = { sedentary: '🪑', light: '🚶', moderate: '🏃', active: '🏋️', very_active: '⚒️' };

function OptionCard({ emoji, title, detail, selected, onPress }: { emoji: string; title: string; detail: string; selected: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[styles.option, { borderColor: selected ? t.accent : t.border, backgroundColor: selected ? `${t.accent}1A` : t.card }]}>
      <View style={[styles.emoji, { backgroundColor: t.cardAlt }]}>
        <Text style={{ fontSize: 22 }}>{emoji}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: t.text, fontSize: 16, fontWeight: '800' }}>{title}</Text>
        {detail ? <Text style={{ color: t.textDim, fontSize: 12, marginTop: 2 }}>{detail}</Text> : null}
      </View>
      <View style={[styles.check, { borderColor: selected ? t.accent : t.border, backgroundColor: selected ? t.accent : 'transparent' }]} />
    </Pressable>
  );
}

/** Split and meal ideas on the plan screen, from the personal answers. */
function PlanExtras({ personal, meals }: { personal: Personal; meals: MealIdea[] | null }) {
  const t = useTheme();
  const split = suggestSplit(personal);
  return (
    <>
      <Card style={{ marginBottom: SPACE.md }}>
        <Text style={styles.label}>YOUR SPLIT · {personal.days} DAYS</Text>
        <Text style={{ color: t.text, fontSize: 20, fontWeight: '900' }}>{split.name}</Text>
        <Row style={{ flexWrap: 'wrap', marginTop: SPACE.sm }}>
          {split.days.map((d, i) => (
            <Chip key={i} label={`${d.weekday} ${d.label}`} selected={false} onPress={() => undefined} />
          ))}
        </Row>
        <Muted>{split.why}</Muted>
        {personal.focus.length ? (
          <Muted style={{ marginTop: 4 }}>+2 extra sets a week each for {personal.focus.map((m) => MUSCLE_LABEL[m].toLowerCase()).join(', ')}.</Muted>
        ) : null}
      </Card>
      <Card style={{ marginBottom: SPACE.xl }}>
        <Text style={styles.label}>MEALS YOU CAN MAKE NOW</Text>
        {meals === null ? <Muted>Working them out…</Muted> : null}
        {meals && meals.length === 0 ? (
          <Muted>Add a few ingredients and kitchen tools (Back) to get meal ideas. You can also change them later in Settings.</Muted>
        ) : null}
        {meals?.map((m) => (
          <View key={m.name} style={{ paddingVertical: 8, borderTopWidth: 1, borderTopColor: t.border }}>
            <Text style={{ color: t.text, fontWeight: '800' }}>{m.name}</Text>
            <Text style={{ color: t.textDim, fontSize: 12, marginTop: 2 }}>
              {Math.round(m.calories)} kcal · P {Math.round(m.protein)} g · C {Math.round(m.carbs)} g · F {Math.round(m.fat)} g
              {m.equipment ? ` · ${KITCHEN.find((k) => k.id === m.equipment)?.label.toLowerCase()}` : ' · no cooking'}
            </Text>
            <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 2 }}>{m.parts.map((x) => `${x.grams} g ${x.label.split(',')[0].toLowerCase()}`).join(' + ')}</Text>
          </View>
        ))}
        {meals?.length ? <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 6 }}>Calories and macros from USDA data for each ingredient.</Text> : null}
      </Card>
    </>
  );
}

const WEEKS_PER_MONTH = 30.4 / 7;

/**
 * Rate picker for a lean bulk. The rate is stored in kg/week; the slider works in
 * whatever the user reads naturally — kg or lb, per week or per month — and
 * converts back on every change, so switching views never drifts the value.
 */
function LeanRatePicker({
  rateKgPerWeek,
  onChangeRate,
  period,
  onChangePeriod,
  unit,
  weightKg,
}: {
  rateKgPerWeek: number;
  onChangeRate: (kgPerWeek: number) => void;
  period: 'week' | 'month';
  onChangePeriod: (p: 'week' | 'month') => void;
  unit: 'kg' | 'lb';
  weightKg: number;
}) {
  const t = useTheme();
  const factor = period === 'month' ? WEEKS_PER_MONTH : 1;
  const toDisplay = (kgPerWeek: number) => kgToUnit(kgPerWeek * factor, unit);

  // Steps sized so every notch is a meaningful change in the unit shown.
  const step =
    period === 'week' ? (unit === 'kg' ? 0.05 : 0.1) : unit === 'kg' ? 0.1 : 0.25;
  const min = Math.ceil(toDisplay(LEAN_BULK.minKgPerWeek) / step) * step;
  const max = Math.floor(toDisplay(LEAN_BULK.maxKgPerWeek) / step) * step;

  const band = Number.isFinite(weightKg) ? leanBulkBand(rateKgPerWeek, weightKg) : null;
  const surplus = dailyDeltaFor('lean_bulk', rateKgPerWeek);
  const bandColor =
    band?.band === 'aggressive' ? t.danger : band?.band === 'fast' ? t.warn : t.accent;

  return (
    <View style={[styles.ratePanel, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
      <LabelRow label="HOW FAST?">
        <UnitToggle
          options={[
            { value: 'week' as const, label: 'PER WEEK' },
            { value: 'month' as const, label: 'PER MONTH' },
          ]}
          value={period}
          onChange={onChangePeriod}
        />
      </LabelRow>

      <Slider
        min={min}
        max={max}
        step={step}
        value={toDisplay(rateKgPerWeek)}
        onChange={(v) => onChangeRate(clampLeanRate(unitToKg(v, unit) / factor))}
        format={(v) => `${v.toFixed(2)} ${unit} / ${period}`}
        minLabel={`${min.toFixed(2)} ${unit}`}
        maxLabel={`${max.toFixed(2)} ${unit}`}
        color={MACRO.protein}
      />

      <Text style={{ color: t.text, fontSize: 13, fontWeight: '700' }}>
        +{surplus} kcal a day over maintenance
      </Text>
      {band ? (
        <>
          <Text style={{ color: bandColor, fontSize: 13, fontWeight: '700', marginTop: SPACE.sm }}>
            {band.label} · {band.percentPerMonth.toFixed(1)}% of bodyweight a month
          </Text>
          <Text style={{ color: t.textDim, fontSize: 12, marginTop: 2, lineHeight: 17 }}>
            {band.detail}
          </Text>
        </>
      ) : (
        <Text style={{ color: t.textFaint, fontSize: 12, marginTop: SPACE.sm }}>
          Enter your weight above to see how lean this pace is for you.
        </Text>
      )}
    </View>
  );
}

function Target({ label, value, color }: { label: string; value: number; color: string }) {
  const t = useTheme();
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ color, fontSize: 22, fontWeight: '800' }}>
        {value}
        <Text style={{ fontSize: 13 }}>g</Text>
      </Text>
      <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 2 }}>{label}</Text>
    </View>
  );
}

function LineItem({ label, value }: { label: string; value: string }) {
  const t = useTheme();
  return (
    <Row style={{ justifyContent: 'space-between', marginTop: SPACE.sm }}>
      <Text style={{ color: t.textDim, fontSize: 13 }}>{label}</Text>
      <Text style={{ color: t.text, fontSize: 13, fontWeight: '600' }}>{value}</Text>
    </Row>
  );
}

function ProjectionChart({ points }: { points: number[] }) {
  const width = 300;
  const height = 90;
  const pad = 6;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;

  const coords = points.map((kg, i) => {
    const x = (i / (points.length - 1)) * (width - pad * 2) + pad;
    const y = height - pad - ((kg - min) / span) * (height - pad * 2);
    return `${x},${y}`;
  });

  return (
    <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
      <Polyline
        points={coords.join(' ')}
        fill="none"
        stroke={MACRO.carbs}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  question: { fontSize: 30, fontWeight: '900', letterSpacing: -0.8, lineHeight: 34, marginTop: 4, color: undefined },
  label: { fontSize: 12, fontWeight: '800', letterSpacing: 0.6, marginBottom: SPACE.sm, color: '#8B92A0' },
  option: { flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1.5, borderRadius: 18, padding: 14, marginBottom: SPACE.sm },
  emoji: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  check: { width: 22, height: 22, borderRadius: 11, borderWidth: 2 },
  dayPill: { flex: 1, height: 48, borderRadius: 14, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  tile: { width: '31%', flexGrow: 1, height: 92, borderRadius: 18, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  ratePanel: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACE.md,
    marginTop: -SPACE.xs,
    marginBottom: SPACE.md,
  },
});
