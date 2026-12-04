import { useCallback, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { LineChart } from '@/components/charts';
import { Banner, Button, Card, Chip, H2, Muted, Row, Screen } from '@/components/kit';
import { getMealsForDay } from '@/lib/db';
import { useDataVersion } from '@/lib/dataVersion';
import { dayKey } from '@/lib/day';
import {
  GLUCOSE_TAGS,
  INSULIN_TAGS,
  MGDL_PER_MMOL,
  formatGlucose,
  getGlucoseSettings,
  getReadings,
  glucoseStats,
  lastDays,
  setGlucoseSettings,
  statusOf,
  tagLabel,
  type GlucoseSettings,
  type Reading,
} from '@/lib/glucose';
import { addTrackerEntry, getEntriesForDay, getTrackerEntries, type TrackerEntry } from '@/lib/trackers';
import { CATEGORY_LABEL, MEAL_CATEGORIES, type MealCategory, type MealEntry } from '@/lib/types';
import { MACRO, RADIUS, SPACE, useTheme } from '@/lib/theme';

const PERIODS = [14, 30, 90] as const;

/** Blood sugar: readings in context, time in range, estimated A1C, carbs per meal. */
export default function GlucoseScreen() {
  const t = useTheme();
  const router = useRouter();
  const [s, setS] = useState<GlucoseSettings | null>(null);
  const [period, setPeriod] = useState<number>(14);
  const [readings, setReadings] = useState<Reading[]>([]);
  const [todayMeals, setTodayMeals] = useState<MealEntry[]>([]);
  const [todayEntries, setTodayEntries] = useState<TrackerEntry[]>([]);
  const [labA1c, setLabA1c] = useState<TrackerEntry | null>(null);
  const [value, setValue] = useState('');
  const [tag, setTag] = useState<string>('before_meal');
  const [units, setUnits] = useState('');
  const [insulinTag, setInsulinTag] = useState<string>('rapid');
  const [note, setNote] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);

  const load = useCallback(async () => {
    const settings = await getGlucoseSettings();
    setS(settings);
    const [from, to] = lastDays(period);
    setReadings(await getReadings(from, to));
    setTodayMeals(await getMealsForDay(dayKey()));
    setTodayEntries((await getEntriesForDay(dayKey())).filter((e) => e.tracker === 'glucose' || e.tracker === 'insulin'));
    setLabA1c((await getTrackerEntries('a1c', 1))[0] ?? null);
  }, [period]);
  const dataVersion = useDataVersion();
  useFocusEffect(
    useCallback(() => {
      // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
      if (dataVersion < 0) return;
      load();
    }, [load, dataVersion]),
  );

  if (!s) return null;
  const save = async (next: GlucoseSettings) => {
    setS(next);
    await setGlucoseSettings(next);
  };

  const stats = glucoseStats(readings, s);
  const show = (mmol: number) => formatGlucose(mmol, s.unit);
  const shown = (mmol: number) => (s.unit === 'mgdl' ? mmol * MGDL_PER_MMOL : mmol);

  const logReading = async () => {
    const n = parseFloat(value.replace(',', '.'));
    if (!Number.isFinite(n)) return;
    const mmol = s.unit === 'mgdl' ? Math.round((n / MGDL_PER_MMOL) * 10) / 10 : n;
    if (mmol < 1 || mmol > 35) {
      setNote(`That looks off — expected ${s.unit === 'mgdl' ? '18–630 mg/dL' : '1–35 mmol/L'}.`);
      return;
    }
    await addTrackerEntry({ tracker: 'glucose', value: mmol, text: tag });
    setValue('');
    const st = statusOf(mmol, tag, s);
    setNote(
      st === 'low'
        ? `${show(mmol)} is low. If you feel shaky or sweaty, follow your low-blood-sugar plan (Diabetes Canada: 15 g of fast sugar, recheck in 15 minutes).`
        : st === 'high'
          ? `${show(mmol)} is above your target range.`
          : `${show(mmol)} — in range.`,
    );
    await load();
  };

  const logInsulin = async () => {
    const n = parseFloat(units.replace(',', '.'));
    if (!Number.isFinite(n) || n <= 0 || n > 300) return;
    await addTrackerEntry({ tracker: 'insulin', value: n, text: insulinTag });
    setUnits('');
    setNote(`${n} units logged.`);
    await load();
  };

  // Today's timeline: meals with their carbs, readings and insulin, by time.
  const timeline = [
    ...todayMeals.map((m) => ({ ts: m.timestamp, kind: 'meal' as const, text: `${m.title} · ${Math.round(m.totals.carbs_g)} g carbs` })),
    ...todayEntries.map((e) =>
      e.tracker === 'glucose'
        ? { ts: e.timestamp, kind: 'glucose' as const, text: `${show(e.value ?? 0)}${e.text ? ` · ${tagLabel(e.text)}` : ''}`, status: statusOf(e.value ?? 0, e.text, s) }
        : { ts: e.timestamp, kind: 'insulin' as const, text: `${e.value} units insulin${e.text ? ` · ${tagLabel(e.text)}` : ''}` },
    ),
  ].sort((a, b) => a.ts - b.ts);

  const carbsBy = (c: MealCategory) => todayMeals.filter((m) => m.category === c).reduce((sum, m) => sum + m.totals.carbs_g, 0);
  const numberInput = (v: string, onChange: (x: string) => void, placeholder: string, label: string) => (
    <TextInput
      value={v}
      onChangeText={onChange}
      keyboardType="decimal-pad"
      placeholder={placeholder}
      placeholderTextColor={t.textFaint}
      accessibilityLabel={label}
      style={{ flex: 1, minWidth: 0, height: 46, borderWidth: 1, borderColor: t.border, borderRadius: RADIUS.md, paddingHorizontal: SPACE.md, color: t.text, fontSize: 16, fontWeight: '700', backgroundColor: t.card }}
    />
  );

  return (
    <Screen edges={[]}>
      <Row style={{ justifyContent: 'space-between', marginBottom: SPACE.md }}>
        <Row style={{ gap: SPACE.sm }}>
          <Chip label="mmol/L" selected={s.unit === 'mmol'} onPress={() => void save({ ...s, unit: 'mmol' })} />
          <Chip label="mg/dL" selected={s.unit === 'mgdl'} onPress={() => void save({ ...s, unit: 'mgdl' })} />
        </Row>
        <Chip label={s.enabled ? 'On Today ✓' : 'Show on Today'} selected={s.enabled} onPress={() => void save({ ...s, enabled: !s.enabled })} />
      </Row>

      {note ? <Banner tone="info">{note}</Banner> : null}

      <Card style={{ marginBottom: SPACE.md }}>
        <H2>Log a reading</H2>
        <Row style={{ gap: SPACE.sm, marginTop: SPACE.md }}>
          {numberInput(value, setValue, s.unit === 'mgdl' ? 'mg/dL' : 'mmol/L', 'Blood glucose')}
          <Button title="Save" onPress={() => void logReading()} style={{ paddingHorizontal: SPACE.lg }} />
        </Row>
        <Row style={{ flexWrap: 'wrap', gap: SPACE.sm, marginTop: SPACE.sm }}>
          {GLUCOSE_TAGS.map((g) => (
            <Chip key={g.id} label={g.label} selected={tag === g.id} onPress={() => setTag(g.id)} />
          ))}
        </Row>
        <Text style={{ color: t.textDim, fontSize: 12, fontWeight: '700', marginTop: SPACE.lg }}>INSULIN (A RECORD ONLY)</Text>
        <Row style={{ gap: SPACE.sm, marginTop: SPACE.sm }}>
          {numberInput(units, setUnits, 'units', 'Insulin units')}
          <Button title="Log" variant="secondary" onPress={() => void logInsulin()} style={{ paddingHorizontal: SPACE.lg }} />
        </Row>
        <Row style={{ flexWrap: 'wrap', gap: SPACE.sm, marginTop: SPACE.sm }}>
          {INSULIN_TAGS.map((g) => (
            <Chip key={g.id} label={g.label} selected={insulinTag === g.id} onPress={() => setInsulinTag(g.id)} />
          ))}
        </Row>
      </Card>

      <Card style={{ marginBottom: SPACE.md }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <H2>Overview</H2>
          <Row style={{ gap: 6 }}>
            {PERIODS.map((p) => (
              <Chip key={p} label={`${p} d`} selected={period === p} onPress={() => setPeriod(p)} />
            ))}
          </Row>
        </Row>
        {stats ? (
          <>
            <Row style={{ justifyContent: 'space-between', marginTop: SPACE.md }}>
              <Stat label="Average" value={show(stats.mean)} />
              <Stat label="In range" value={`${Math.round(stats.inRangePct)}%`} />
              <Stat label="Low / high" value={`${stats.lows} / ${stats.highs}`} />
            </Row>
            <Row style={{ justifyContent: 'space-between', marginTop: SPACE.md }}>
              <Stat label="Readings" value={`${stats.count}`} />
              <Stat label="Estimated A1C" value={stats.estimatedA1c !== null ? `${stats.estimatedA1c.toFixed(1)}%` : '—'} />
              <Stat label="Last lab A1C" value={labA1c?.value != null ? `${labA1c.value}%` : '—'} />
            </Row>
            {readings.length >= 2 ? (
              <View style={{ marginTop: SPACE.md }}>
                <LineChart series={[{ values: readings.map((r) => shown(r.mmol)), color: MACRO.carbs }]} reference={shown(s.preHigh)} format={(v) => (s.unit === 'mgdl' ? `${Math.round(v)}` : v.toFixed(1))} />
              </View>
            ) : null}
            <Muted style={{ marginTop: SPACE.sm }}>
              {stats.estimatedA1c !== null
                ? 'Estimated A1C uses the ADAG formula on your average. Finger-stick readings cluster around meals, so your lab A1C is the number that counts.'
                : 'Estimated A1C appears after 2 weeks and 20 readings.'}{' '}
              Dashed line: top of your before-meal range.
            </Muted>
          </>
        ) : (
          <Muted style={{ marginTop: SPACE.sm }}>No readings in the last {period} days.</Muted>
        )}
      </Card>

      <Card style={{ marginBottom: SPACE.md }}>
        <H2>Today</H2>
        {timeline.length === 0 ? <Muted style={{ marginTop: 4 }}>Nothing logged yet today.</Muted> : null}
        {timeline.map((x, i) => (
          <Row key={i} style={{ paddingVertical: 7, borderTopWidth: 1, borderTopColor: t.border }}>
            <Text style={{ color: t.textFaint, fontSize: 12, width: 64 }}>{new Date(x.ts).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}</Text>
            <Ionicons
              name={x.kind === 'meal' ? 'restaurant-outline' : x.kind === 'glucose' ? 'water-outline' : 'medical-outline'}
              size={14}
              color={x.kind === 'glucose' ? ('status' in x && x.status !== 'in' ? t.warn : t.accent) : t.textDim}
            />
            <Text style={{ color: t.text, fontSize: 13, marginLeft: 8, flex: 1 }}>{x.text}</Text>
          </Row>
        ))}
      </Card>

      <Card style={{ marginBottom: SPACE.md }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <H2>Carbs by meal</H2>
          <Pressable onPress={() => setEditing((v) => !v)} hitSlop={8}>
            <Text style={{ color: t.accent, fontWeight: '700', fontSize: 13 }}>{editing ? 'Done' : 'Set budgets'}</Text>
          </Pressable>
        </Row>
        {MEAL_CATEGORIES.filter((c) => c !== 'uncategorized').map((c) => {
          const budget = s.carbBudget[c] ?? null;
          const carbs = carbsBy(c);
          return (
            <Row key={c} style={{ justifyContent: 'space-between', paddingVertical: 7, borderTopWidth: 1, borderTopColor: t.border }}>
              <Text style={{ color: t.text, fontSize: 14 }}>{CATEGORY_LABEL[c]}</Text>
              {editing ? (
                <NumberCell
                  initial={budget !== null ? String(budget) : ''}
                  label={`${CATEGORY_LABEL[c]} carb budget`}
                  placeholder="g"
                  onCommit={(n) => save({ ...s, carbBudget: { ...s.carbBudget, [c]: n !== null && n > 0 ? n : null } })}
                />
              ) : (
                <Text style={{ color: budget !== null && carbs > budget ? t.warn : t.textDim, fontSize: 14, fontWeight: '700' }}>
                  {Math.round(carbs)}
                  {budget !== null ? ` / ${budget}` : ''} g
                </Text>
              )}
            </Row>
          );
        })}
        <Muted style={{ marginTop: SPACE.sm }}>Carb budgets are ones your diabetes team gives you. Leave blank for none.</Muted>
      </Card>

      <Card style={{ marginBottom: SPACE.md }}>
        <H2>Target ranges (mmol/L)</H2>
        <Muted style={{ marginTop: 2 }}>
          Defaults are Diabetes Canada&apos;s targets for most adults with diabetes: 4.0–7.0 before meals and 5.0–10.0 two hours after.
          Use the ones your care team set.
        </Muted>
        {(
          [
            ['Before meals, low', 'preLow'],
            ['Before meals, high', 'preHigh'],
            ['After meals, low', 'postLow'],
            ['After meals, high', 'postHigh'],
          ] as const
        ).map(([label, key]) => (
          <Row key={key} style={{ justifyContent: 'space-between', paddingVertical: 6 }}>
            <Text style={{ color: t.text, fontSize: 14 }}>{label}</Text>
            <NumberCell
              initial={String(s[key])}
              label={label}
              onCommit={(n) => (n !== null && n > 1 && n < 30 ? save({ ...s, [key]: n }) : undefined)}
            />
          </Row>
        ))}
      </Card>

      <Button title="All glucose readings" variant="ghost" onPress={() => router.push({ pathname: '/tracker', params: { id: 'glucose' } })} />
    </Screen>
  );
}

/**
 * A small number box that saves as you type. Holds its own text so a
 * half-typed "7." is not snapped back; commits only parseable values
 * (an empty box commits null).
 */
function NumberCell({ initial, label, placeholder, onCommit }: { initial: string; label: string; placeholder?: string; onCommit: (n: number | null) => unknown }) {
  const t = useTheme();
  const [text, setText] = useState(initial);
  return (
    <TextInput
      value={text}
      onChangeText={(v) => {
        setText(v);
        const n = parseFloat(v.replace(',', '.'));
        if (v.trim() === '') void onCommit(null);
        else if (Number.isFinite(n)) void onCommit(n);
      }}
      keyboardType="decimal-pad"
      placeholder={placeholder}
      placeholderTextColor={t.textFaint}
      accessibilityLabel={label}
      style={{ width: 64, height: 34, borderWidth: 1, borderColor: t.border, borderRadius: RADIUS.sm, textAlign: 'right', paddingHorizontal: 8, color: t.text, backgroundColor: t.card }}
    />
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={{ color: t.text, fontSize: 16, fontWeight: '800' }}>{value}</Text>
      <Text style={{ color: t.textFaint, fontSize: 11 }}>{label}</Text>
    </View>
  );
}
