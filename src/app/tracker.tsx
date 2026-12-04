import { useCallback, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { LineChart } from '@/components/charts';
import { Banner, Button, Card, Chip, H2, Muted, Row, Screen } from '@/components/kit';
import { confirmDestructive } from '@/lib/confirm';
import { useDataVersion } from '@/lib/dataVersion';
import { dayKey, prettyDay } from '@/lib/day';
import { setBodyFatPct } from '@/lib/targets';
import { getGlucoseSettings, MGDL_PER_MMOL, type GlucoseSettings } from '@/lib/glucose';
import { useApp } from '@/lib/store';
import { MACRO, RADIUS, SPACE, useTheme } from '@/lib/theme';
import {
  addTrackerEntry,
  allTrackers,
  deleteCustomTracker,
  deleteTrackerEntry,
  formatEntry,
  getTrackerEntries,
  type TrackerDef,
  type TrackerEntry,
} from '@/lib/trackers';

/** One tracker: log a value, see the chart and the history. */
export default function TrackerScreen() {
  const t = useTheme();
  const router = useRouter();
  const navigation = useNavigation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { heightUnit } = useApp();
  const imperial = heightUnit === 'ftin';

  const [def, setDef] = useState<TrackerDef | null>(null);
  const [entries, setEntries] = useState<TrackerEntry[]>([]);
  const [v1, setV1] = useState('');
  const [v2, setV2] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [tag, setTag] = useState<string | null>(null);
  const [glucoseUnit, setGlucoseUnit] = useState<GlucoseSettings['unit']>('mmol');

  const load = useCallback(async () => {
    const d = (await allTrackers()).find((x) => x.id === id) ?? null;
    setDef(d);
    if (d) navigation.setOptions({ title: d.label });
    if (d?.id === 'glucose') setGlucoseUnit((await getGlucoseSettings()).unit);
    setEntries(await getTrackerEntries(String(id)));
  }, [id, navigation]);
  const dataVersion = useDataVersion();
  useFocusEffect(
    useCallback(() => {
      // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
      if (dataVersion < 0) return;
      load();
    }, [load, dataVersion]),
  );

  if (!def) {
    return (
      <Screen edges={[]}>
        <Muted>Loading…</Muted>
      </Screen>
    );
  }

  const mgdl = def.id === 'glucose' && glucoseUnit === 'mgdl';
  const unitShown = def.length && imperial ? 'in' : mgdl ? 'mg/dL' : def.unit;
  const toStored = (n: number) => (def.length && imperial ? n * 2.54 : mgdl ? Math.round((n / MGDL_PER_MMOL) * 10) / 10 : n);

  const save = async () => {
    setError(null);
    if (def.kind === 'text') {
      if (!text.trim()) return;
      await addTrackerEntry({ tracker: def.id, day: dayKey(), text: text.trim() });
      setText('');
    } else {
      const a = parseFloat(v1.replace(',', '.'));
      const b = def.kind === 'pair' ? parseFloat(v2.replace(',', '.')) : undefined;
      if (!Number.isFinite(a) || (def.kind === 'pair' && !Number.isFinite(b))) {
        setError('Enter a number.');
        return;
      }
      const stored = toStored(a);
      if ((def.min !== undefined && stored < def.min) || (def.max !== undefined && stored > def.max)) {
        const range = mgdl
          ? `${Math.round((def.min ?? 0) * MGDL_PER_MMOL)}–${Math.round((def.max ?? 0) * MGDL_PER_MMOL)} mg/dL`
          : `${def.min}–${def.max} ${def.unit}`;
        setError(`That looks off — expected ${range}.`);
        return;
      }
      await addTrackerEntry({ tracker: def.id, day: dayKey(), value: stored, value2: b ?? null, text: def.tags ? tag : null });
      // Body fat feeds the Katch-McArdle calorie method.
      if (def.id === 'body_fat') await setBodyFatPct(stored);
      setV1('');
      setV2('');
    }
    await load();
  };

  const chronological = [...entries].reverse();
  const numeric = def.kind !== 'text' && chronological.length >= 2;
  const display = (n: number) => (def.length && imperial ? n / 2.54 : mgdl ? n * MGDL_PER_MMOL : n);

  const input = (value: string, onChange: (s: string) => void, placeholder: string) => (
    <TextInput
      value={value}
      onChangeText={onChange}
      keyboardType="decimal-pad"
      placeholder={placeholder}
      placeholderTextColor={t.textFaint}
      style={{ flex: 1, minWidth: 0, height: 48, borderWidth: 1, borderColor: t.border, borderRadius: RADIUS.md, paddingHorizontal: SPACE.md, color: t.text, fontSize: 17, fontWeight: '700', backgroundColor: t.card }}
    />
  );

  return (
    <Screen edges={[]}>
      {def.help ? <Muted style={{ marginBottom: SPACE.md }}>{def.help}</Muted> : null}

      <Card style={{ marginBottom: SPACE.md }}>
        <H2>Log today</H2>
        <View style={{ marginTop: SPACE.md }}>
          {def.kind === 'text' ? (
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder={def.textLabel ?? 'Note'}
              placeholderTextColor={t.textFaint}
              style={{ height: 48, borderWidth: 1, borderColor: t.border, borderRadius: RADIUS.md, paddingHorizontal: SPACE.md, color: t.text, fontSize: 15, backgroundColor: t.card, minWidth: 0 }}
            />
          ) : def.kind === 'scale' ? (
            <Row style={{ gap: SPACE.sm }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Pressable
                  key={n}
                  onPress={() => setV1(String(n))}
                  style={{ flex: 1, height: 48, borderRadius: RADIUS.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderColor: v1 === String(n) ? t.accent : t.border, backgroundColor: v1 === String(n) ? t.accent : t.card }}>
                  <Text style={{ color: v1 === String(n) ? t.accentText : t.text, fontWeight: '800', fontSize: 16 }}>{n}</Text>
                </Pressable>
              ))}
            </Row>
          ) : (
            <Row style={{ gap: SPACE.sm }}>
              {input(v1, setV1, def.kind === 'pair' ? 'Systolic' : unitShown)}
              {def.kind === 'pair' ? <Text style={{ color: t.textDim, fontSize: 20 }}>/</Text> : null}
              {def.kind === 'pair' ? input(v2, setV2, 'Diastolic') : null}
              <Text style={{ color: t.textDim, fontSize: 13 }}>{unitShown}</Text>
            </Row>
          )}
          {def.tags ? (
            <Row style={{ flexWrap: 'wrap', gap: SPACE.sm, marginTop: SPACE.md }}>
              {def.tags.map((tg) => (
                <Chip key={tg.id} label={tg.label} selected={tag === tg.id} onPress={() => setTag(tag === tg.id ? null : tg.id)} />
              ))}
            </Row>
          ) : null}
          {error ? <Banner tone="warn">{error}</Banner> : null}
          <Button title="Save" onPress={save} style={{ marginTop: SPACE.md }} />
          {def.id === 'glucose' || def.id === 'insulin' ? (
            <Button title="Blood sugar overview" variant="ghost" onPress={() => router.push('/glucose')} style={{ marginTop: SPACE.sm }} />
          ) : null}
        </View>
      </Card>

      {numeric ? (
        <Card style={{ marginBottom: SPACE.md }}>
          <H2>Trend</H2>
          <View style={{ marginTop: SPACE.sm }}>
            <LineChart
              series={[
                { values: chronological.map((e) => (e.value == null ? null : display(e.value))), color: MACRO.carbs },
                ...(def.kind === 'pair' ? [{ values: chronological.map((e) => e.value2), color: MACRO.protein }] : []),
              ]}
              format={(v) => `${Math.round(v * 10) / 10} ${unitShown}`}
            />
          </View>
          <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 4 }}>
            {prettyDay(chronological[0].day)} → {prettyDay(chronological[chronological.length - 1].day)}
          </Text>
        </Card>
      ) : null}

      <Card style={{ marginBottom: SPACE.md }}>
        <H2>History</H2>
        {entries.length === 0 ? <Muted style={{ marginTop: 4 }}>Nothing logged yet.</Muted> : null}
        {entries.map((e) => (
          <Row key={e.id} style={{ paddingVertical: 8, borderTopWidth: 1, borderTopColor: t.border }}>
            <Text style={{ color: t.textDim, fontSize: 13, width: 110 }}>
              {prettyDay(e.day)}
              {def.tags ? `
${new Date(e.timestamp).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}` : ''}
            </Text>
            <Text style={{ color: t.text, fontSize: 13, fontWeight: '600', flex: 1 }}>{formatEntry(def, e, imperial)}</Text>
            <Pressable
              hitSlop={10}
              onPress={() => confirmDestructive('Delete entry', 'Remove this entry?', 'Delete', async () => {
                await deleteTrackerEntry(e.id);
                await load();
              })}>
              <Ionicons name="trash-outline" size={16} color={t.textFaint} />
            </Pressable>
          </Row>
        ))}
      </Card>

      {def.group === 'custom' ? (
        <Button
          title="Delete this tracker"
          variant="danger"
          onPress={() => confirmDestructive('Delete tracker', `Delete "${def.label}" and all its entries?`, 'Delete', async () => {
            await deleteCustomTracker(def.id);
            router.back();
          })}
        />
      ) : null}
    </Screen>
  );
}
