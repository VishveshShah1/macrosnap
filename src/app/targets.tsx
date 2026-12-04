import { useCallback, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useDataVersion } from '@/lib/dataVersion';

import { Banner, Button, Card, Chip, H2, Muted, Row, Screen } from '@/components/kit';
import { estimateMaintenance, getCheckinState, rescaleMacros, setCheckinState, type AdaptiveEstimate } from '@/lib/adaptive';
import { getRoutines, updateTargets } from '@/lib/db';
import { dayKey } from '@/lib/day';
import { useApp } from '@/lib/store';
import {
  DEFAULT_CYCLING,
  defaultWaterGoalMl,
  getWaterCupMl,
  getWaterGoalMl,
  setWaterCupMl,
  setWaterGoalMl,
  DIET_PRESETS,
  ENERGY_METHODS,
  buildTargetsFromPrefs,
  getBodyFatPct,
  getCycling,
  getDietPreset,
  getEnergyMethod,
  getExerciseAddBack,
  getTargetsCustom,
  gramsFromSplit,
  maintenance,
  setBodyFatPct,
  setCycling,
  setDietPreset,
  setEnergyMethod,
  setExerciseAddBack,
  setTargetsCustom,
  splitFromGrams,
  targetsForDay,
  type CyclingConfig,
  type DietPreset,
  type EnergyMethod,
} from '@/lib/targets';
import { RADIUS, SPACE, useTheme } from '@/lib/theme';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Everything about targets: formula, diet, custom macros, cycling, add-back, adaptive check-ins. */
export default function TargetsScreen() {
  const t = useTheme();
  const { profile, refreshAll } = useApp();
  const [method, setMethodState] = useState<EnergyMethod>('mifflin');
  const [bodyFat, setBodyFat] = useState('');
  const [preset, setPresetState] = useState<DietPreset>('auto');
  const [custom, setCustom] = useState(false);
  const [mode, setMode] = useState<'grams' | 'percent'>('grams');
  const [kcal, setKcal] = useState('');
  const [p, setP] = useState('');
  const [c, setC] = useState('');
  const [f, setF] = useState('');
  const [cycling, setCyclingState] = useState<CyclingConfig>(DEFAULT_CYCLING);
  const [routineDays, setRoutineDays] = useState<number[]>([]);
  const [addBack, setAddBack] = useState(0);
  const [checkin, setCheckin] = useState(true);
  const [estimate, setEstimate] = useState<AdaptiveEstimate | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!profile) return;
    setMethodState(await getEnergyMethod());
    const bf = await getBodyFatPct();
    setBodyFat(bf ? String(bf) : '');
    setPresetState(await getDietPreset());
    setCustom(await getTargetsCustom());
    setCyclingState(await getCycling());
    setRoutineDays([...new Set((await getRoutines()).flatMap((r) => r.days).map((d) => d % 7))].sort());
    setAddBack(await getExerciseAddBack());
    setCheckin((await getCheckinState()).enabled);
    setKcal(String(profile.calorieTarget));
    setP(String(profile.proteinTarget));
    setC(String(profile.carbTarget));
    setF(String(profile.fatTarget));
  }, [profile]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (!profile) return null;
  const bf = parseFloat(bodyFat) || 0;

  /* ----- formula + preset */
  const recalc = async () => {
    const plan = buildTargetsFromPrefs(profile, { method, bodyFatPct: bf, preset });
    await updateTargets(plan);
    await setTargetsCustom(false);
    await refreshAll();
    setNote(`Targets recalculated: ${plan.calorieTarget} kcal, P ${plan.proteinTarget} / C ${plan.carbTarget} / F ${plan.fatTarget} g.`);
  };

  /* ----- custom */
  const kcalN = parseFloat(kcal) || 0;
  const values = [parseFloat(p) || 0, parseFloat(c) || 0, parseFloat(f) || 0];
  const grams = mode === 'grams' ? { protein: values[0], carbs: values[1], fat: values[2] } : gramsFromSplit(kcalN, values as [number, number, number]);
  const macroKcal = grams.protein * 4 + grams.carbs * 4 + grams.fat * 9;
  const pctSum = mode === 'percent' ? values[0] + values[1] + values[2] : null;
  const saveCustom = async () => {
    if (kcalN < 1000 || kcalN > 6000) {
      setNote('Calories should be between 1000 and 6000.');
      return;
    }
    await updateTargets({ calorieTarget: kcalN, proteinTarget: grams.protein, carbTarget: grams.carbs, fatTarget: grams.fat });
    await setTargetsCustom(true);
    await refreshAll();
    setNote('Custom targets saved.');
  };
  const switchMode = (m: 'grams' | 'percent') => {
    if (m === mode) return;
    if (m === 'percent') {
      const split = splitFromGrams(values[0], values[1], values[2]);
      setP(String(split[0]));
      setC(String(split[1]));
      setF(String(split[2]));
    } else {
      setP(String(grams.protein));
      setC(String(grams.carbs));
      setF(String(grams.fat));
    }
    setMode(m);
  };

  /* ----- cycling */
  const updateCycling = async (next: CyclingConfig) => {
    setCyclingState(next);
    await setCycling(next);
  };
  const cycleDays = cycling.useRoutines ? routineDays : cycling.trainingDays;
  const train = targetsForDay(profile, { weekday: cycleDays[0] ?? 1, cycling: { ...cycling, enabled: true }, trainingDays: cycleDays, cardioKcal: 0, addBackPct: 0 });
  const rest = targetsForDay(profile, { weekday: [0, 1, 2, 3, 4, 5, 6].find((d) => !cycleDays.includes(d)) ?? 0, cycling: { ...cycling, enabled: true }, trainingDays: cycleDays, cardioKcal: 0, addBackPct: 0 });

  const runCheckin = async () => {
    const formula = maintenance({ ...profile, method, bodyFatPct: bf }).tdee;
    setEstimate(await estimateMaintenance(profile, formula));
  };

  const num = (value: string, onChange: (s: string) => void, label: string, suffix: string) => (
    <View style={{ flex: 1 }}>
      <Text style={{ color: t.textDim, fontSize: 11, fontWeight: '700', marginBottom: 4 }}>{label}</Text>
      <Row style={{ borderWidth: 1, borderColor: t.border, borderRadius: RADIUS.md, backgroundColor: t.card, paddingHorizontal: SPACE.sm, height: 46 }}>
        <TextInput value={value} onChangeText={onChange} keyboardType="decimal-pad" style={{ flex: 1, minWidth: 0, color: t.text, fontSize: 16, fontWeight: '700' }} />
        <Text style={{ color: t.textFaint, fontSize: 12 }}>{suffix}</Text>
      </Row>
    </View>
  );

  return (
    <Screen edges={[]}>
      {note ? <Banner tone="info">{note}</Banner> : null}

      <Card style={{ marginBottom: SPACE.md }}>
        <H2>Calorie formula</H2>
        <Muted style={{ marginTop: 2 }}>How your maintenance (TDEE) is estimated before your own data takes over.</Muted>
        {ENERGY_METHODS.map((m) => {
          const tdee = Math.round(maintenance({ ...profile, method: m.id, bodyFatPct: bf }).tdee);
          const needsBf = m.id === 'katch' && !(bf > 2);
          const sel = method === m.id;
          return (
            <Pressable
              key={m.id}
              onPress={async () => {
                setMethodState(m.id);
                await setEnergyMethod(m.id);
              }}
              style={{ padding: SPACE.md, borderRadius: RADIUS.md, borderWidth: 1, borderColor: sel ? t.accent : t.border, marginTop: SPACE.sm }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={{ color: t.text, fontWeight: '700', flex: 1 }}>{m.label}</Text>
                <Text style={{ color: sel ? t.accent : t.textDim, fontWeight: '800' }}>{needsBf ? 'needs body fat' : `${tdee} kcal`}</Text>
              </Row>
              <Text style={{ color: t.textDim, fontSize: 12, marginTop: 2 }}>{m.detail}</Text>
            </Pressable>
          );
        })}
        <View style={{ marginTop: SPACE.md }}>
          {num(bodyFat, setBodyFat, 'BODY FAT % (FOR KATCH-MCARDLE)', '%')}
          <Button
            title="Save body fat"
            variant="ghost"
            onPress={async () => {
              if (bf > 2 && bf < 70) await setBodyFatPct(bf);
            }}
          />
        </View>
      </Card>

      <Card style={{ marginBottom: SPACE.md }}>
        <H2>Diet</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm, marginTop: SPACE.sm }}>
          {DIET_PRESETS.map((d) => (
            <Chip
              key={d.id}
              label={d.label}
              selected={preset === d.id}
              onPress={async () => {
                setPresetState(d.id);
                await setDietPreset(d.id);
              }}
            />
          ))}
        </View>
        <Muted style={{ marginTop: SPACE.sm }}>{DIET_PRESETS.find((d) => d.id === preset)?.detail}</Muted>
        <Button title="Recalculate my targets" onPress={recalc} style={{ marginTop: SPACE.md }} />
        {custom ? <Text style={{ color: t.warn, fontSize: 12, marginTop: SPACE.sm }}>This replaces your custom targets.</Text> : null}
      </Card>

      <Card style={{ marginBottom: SPACE.md }}>
        <H2>Custom targets</H2>
        <Row style={{ gap: SPACE.sm, marginTop: SPACE.sm }}>
          <Chip label="Grams" selected={mode === 'grams'} onPress={() => switchMode('grams')} />
          <Chip label="% of calories" selected={mode === 'percent'} onPress={() => switchMode('percent')} />
        </Row>
        <View style={{ marginTop: SPACE.md }}>{num(kcal, setKcal, 'CALORIES', 'kcal')}</View>
        <Row style={{ gap: SPACE.sm, marginTop: SPACE.sm }}>
          {num(p, setP, 'PROTEIN', mode === 'grams' ? 'g' : '%')}
          {num(c, setC, 'CARBS', mode === 'grams' ? 'g' : '%')}
          {num(f, setF, 'FAT', mode === 'grams' ? 'g' : '%')}
        </Row>
        <Text style={{ color: t.textFaint, fontSize: 12, marginTop: SPACE.sm }}>
          {mode === 'percent'
            ? `= P ${grams.protein} g · C ${grams.carbs} g · F ${grams.fat} g${pctSum !== 100 ? ` · shares add to ${pctSum}%, not 100%` : ''}`
            : `Macros add to ${Math.round(macroKcal)} kcal${Math.abs(macroKcal - kcalN) > 50 ? ` — ${Math.round(macroKcal - kcalN)} off your calorie target` : ''}`}
        </Text>
        <Button title="Save custom targets" onPress={saveCustom} style={{ marginTop: SPACE.md }} />
      </Card>

      <Card style={{ marginBottom: SPACE.md }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <H2>Calorie cycling</H2>
          <Chip label={cycling.enabled ? 'On' : 'Off'} selected={cycling.enabled} onPress={() => updateCycling({ ...cycling, enabled: !cycling.enabled })} />
        </Row>
        <Muted style={{ marginTop: 2 }}>More food on training days, less on rest days — same weekly total. The difference comes from carbs.</Muted>
        <Row style={{ gap: SPACE.sm, marginTop: SPACE.md }}>
          <Chip label="Use my gym routine days" selected={cycling.useRoutines} onPress={() => updateCycling({ ...cycling, useRoutines: true })} />
          <Chip label="Pick days" selected={!cycling.useRoutines} onPress={() => updateCycling({ ...cycling, useRoutines: false })} />
        </Row>
        {cycling.useRoutines && routineDays.length === 0 ? (
          <Text style={{ color: t.warn, fontSize: 12, marginTop: SPACE.sm }}>None of your routines are scheduled on a weekday yet (Gym → Routines).</Text>
        ) : null}
        {!cycling.useRoutines ? (
          <Row style={{ flexWrap: 'wrap', gap: 6, marginTop: SPACE.sm }}>
            {WEEKDAYS.map((w, i) => (
              <Chip
                key={w}
                label={w}
                selected={cycling.trainingDays.includes(i)}
                onPress={() => updateCycling({ ...cycling, trainingDays: cycling.trainingDays.includes(i) ? cycling.trainingDays.filter((d) => d !== i) : [...cycling.trainingDays, i].sort() })}
              />
            ))}
          </Row>
        ) : (
          <Text style={{ color: t.textDim, fontSize: 12, marginTop: SPACE.sm }}>Training days: {routineDays.map((d) => WEEKDAYS[d]).join(', ') || '—'}</Text>
        )}
        <Row style={{ flexWrap: 'wrap', gap: 6, marginTop: SPACE.md }}>
          {[150, 250, 350, 500].map((k) => (
            <Chip key={k} label={`+${k} kcal`} selected={cycling.shiftKcal === k} onPress={() => updateCycling({ ...cycling, shiftKcal: k })} />
          ))}
        </Row>
        {cycleDays.length > 0 && cycleDays.length < 7 ? (
          <Text style={{ color: t.text, fontSize: 13, marginTop: SPACE.md }}>
            Training day {train.calories} kcal (carbs {train.carbs} g) · rest day {rest.calories} kcal (carbs {rest.carbs} g)
          </Text>
        ) : null}
      </Card>

      <Card style={{ marginBottom: SPACE.md }}>
        <H2>Cardio calories</H2>
        <Muted style={{ marginTop: 2 }}>
          How much of the cardio you log is added back to the day&apos;s budget. Your activity level already counts normal training, so 0–50% is usual.
        </Muted>
        <Row style={{ flexWrap: 'wrap', gap: 6, marginTop: SPACE.sm }}>
          {[0, 25, 50, 75, 100].map((pct) => (
            <Chip
              key={pct}
              label={`${pct}%`}
              selected={addBack === pct}
              onPress={async () => {
                setAddBack(pct);
                await setExerciseAddBack(pct);
              }}
            />
          ))}
        </Row>
      </Card>

      <WaterCard sex={profile.sex} age={profile.age} />

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <H2>Adaptive check-in</H2>
          <Chip
            label={checkin ? 'On' : 'Off'}
            selected={checkin}
            onPress={async () => {
              const s = await getCheckinState();
              await setCheckinState({ ...s, enabled: !checkin });
              setCheckin(!checkin);
            }}
          />
        </Row>
        <Muted style={{ marginTop: 2 }}>
          Once a week, Today compares what you ate with how your weight actually moved and suggests a new calorie target. Nothing changes until you tap Apply.
        </Muted>
        <Button title="Check now" variant="secondary" onPress={runCheckin} style={{ marginTop: SPACE.md }} />
        {estimate ? (
          <View style={{ marginTop: SPACE.md }}>
            {estimate.ok ? (
              <>
                <Text style={{ color: t.text, fontSize: 13, lineHeight: 19 }}>
                  {estimate.loggedDays} logged days averaging {estimate.avgIntake} kcal; weight trend {estimate.trendKgPerWeek >= 0 ? '+' : ''}
                  {estimate.trendKgPerWeek} kg/week. Measured maintenance {estimate.measuredTdee} kcal → blended {estimate.tdee} kcal.
                </Text>
                <Text style={{ color: t.text, fontWeight: '700', marginTop: SPACE.sm }}>Suggested target: {estimate.suggestedTarget} kcal</Text>
                {estimate.suggestedTarget !== profile.calorieTarget ? (
                  <Button
                    title="Apply"
                    onPress={async () => {
                      await updateTargets(rescaleMacros(profile, estimate.suggestedTarget));
                      const s = await getCheckinState();
                      await setCheckinState({ ...s, lastCheckin: dayKey() });
                      await refreshAll();
                      setNote(`Calorie target set to ${estimate.suggestedTarget} kcal.`);
                      setEstimate(null);
                    }}
                    style={{ marginTop: SPACE.sm }}
                  />
                ) : null}
              </>
            ) : null}
            {estimate.reasons.map((r) => (
              <Text key={r} style={{ color: t.textFaint, fontSize: 12, marginTop: 4 }}>
                • {r}
              </Text>
            ))}
          </View>
        ) : null}
      </Card>
    </Screen>
  );
}


function WaterCard({ sex, age }: { sex: 'male' | 'female'; age: number }) {
  const t = useTheme();
  const fallback = defaultWaterGoalMl(sex, age);
  const [goal, setGoal] = useState(fallback);
  const [cup, setCup] = useState(250);
  // "My glass is 500 ml" by voice (set_glass_size) bumps the version, so the chips follow while this screen is open.
  const dataVersion = useDataVersion();
  useFocusEffect(
    useCallback(() => {
      if (dataVersion < 0) return;
      getWaterGoalMl(fallback).then(setGoal);
      getWaterCupMl().then(setCup);
    }, [fallback, dataVersion]),
  );
  return (
    <Card style={{ marginBottom: SPACE.md }}>
      <H2>Water</H2>
      <Muted style={{ marginTop: 2 }}>
        Default goal is the official intake from drinks for your age and sex ({(fallback / 1000).toFixed(1)} L); food supplies the rest.
      </Muted>
      <Text style={{ color: t.textDim, fontSize: 11, fontWeight: '700', marginTop: SPACE.md }}>DAILY GOAL</Text>
      <Row style={{ flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
        {[1500, 2000, 2500, fallback, 3000, 3500].filter((v, i, a) => a.indexOf(v) === i).sort((a, b) => a - b).map((ml) => (
          <Chip
            key={ml}
            label={`${(ml / 1000).toFixed(1)} L`}
            selected={goal === ml}
            onPress={async () => {
              setGoal(ml);
              await setWaterGoalMl(ml);
            }}
          />
        ))}
      </Row>
      <Text style={{ color: t.textDim, fontSize: 11, fontWeight: '700', marginTop: SPACE.md }}>CUP SIZE</Text>
      <Row style={{ flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
        {[150, 250, 355, 500, 750].map((ml) => (
          <Chip
            key={ml}
            label={`${ml} ml`}
            selected={cup === ml}
            onPress={async () => {
              setCup(ml);
              await setWaterCupMl(ml);
            }}
          />
        ))}
      </Row>
    </Card>
  );
}
