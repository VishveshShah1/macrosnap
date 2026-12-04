import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Button, Card, Field, H2, Muted, Row, Screen } from '@/components/kit';
import { useApp } from '@/lib/store';
import { useDataVersion } from '@/lib/dataVersion';
import { SPACE, useTheme } from '@/lib/theme';
import {
  GROUP_LABELS,
  addCustomTracker,
  allTrackers,
  formatEntry,
  latestEntries,
  type TrackerDef,
  type TrackerEntry,
} from '@/lib/trackers';

/** Every health tracker, grouped, with its latest reading. */
export default function TrackersScreen() {
  const t = useTheme();
  const router = useRouter();
  const { heightUnit } = useApp();
  const [defs, setDefs] = useState<TrackerDef[]>([]);
  const [latest, setLatest] = useState<Record<string, TrackerEntry>>({});
  const [adding, setAdding] = useState(false);
  const [label, setLabel] = useState('');
  const [unit, setUnit] = useState('');

  const load = useCallback(async () => {
    setDefs(await allTrackers());
    setLatest(await latestEntries());
  }, []);
  const dataVersion = useDataVersion();
  useFocusEffect(
    useCallback(() => {
      // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
      if (dataVersion < 0) return;
      load();
    }, [load, dataVersion]),
  );

  const imperial = heightUnit === 'ftin';
  const groups = [...new Set(defs.map((d) => d.group))];

  const create = async () => {
    if (!label.trim()) return;
    const id = await addCustomTracker(label, unit);
    setAdding(false);
    setLabel('');
    setUnit('');
    await load();
    router.push({ pathname: '/tracker', params: { id } });
  };

  return (
    <Screen edges={[]}>
      <Muted style={{ marginBottom: SPACE.md }}>
        Body weight lives on the Trends tab. Everything else you want to follow is here — tap one to log it and see
        its chart.
      </Muted>
      {groups.map((g) => (
        <Card key={g} style={{ marginBottom: SPACE.md }}>
          <H2>{GROUP_LABELS[g]}</H2>
          {defs
            .filter((d) => d.group === g)
            .map((d) => {
              const e = latest[d.id];
              return (
                <Pressable
                  key={d.id}
                  onPress={() => router.push({ pathname: '/tracker', params: { id: d.id } })}
                  style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderTopWidth: 1, borderTopColor: t.border }}>
                  <Text style={{ color: t.text, fontSize: 14, flex: 1 }}>{d.label}</Text>
                  <Text style={{ color: e ? t.text : t.textFaint, fontSize: 13, fontWeight: e ? '700' : '400', maxWidth: '50%' }} numberOfLines={1}>
                    {e ? formatEntry(d, e, imperial) : 'Not logged'}
                  </Text>
                  <Ionicons name="chevron-forward" size={16} color={t.textFaint} style={{ marginLeft: 6 }} />
                </Pressable>
              );
            })}
        </Card>
      ))}

      <Card>
        <H2>Add your own tracker</H2>
        {adding ? (
          <View style={{ marginTop: SPACE.md }}>
            <Field label="NAME" value={label} onChangeText={setLabel} placeholder="e.g. Grip strength" />
            <Field label="UNIT" value={unit} onChangeText={setUnit} placeholder="e.g. kg" autoCapitalize="none" />
            <Row style={{ gap: SPACE.sm }}>
              <Button title="Create" onPress={create} disabled={!label.trim()} style={{ flex: 1 }} />
              <Button title="Cancel" variant="ghost" onPress={() => setAdding(false)} style={{ flex: 1 }} />
            </Row>
          </View>
        ) : (
          <>
            <Muted style={{ marginTop: 4 }}>Anything with a number: grip strength, vertical jump, screen time…</Muted>
            <Button title="New tracker" variant="secondary" onPress={() => setAdding(true)} style={{ marginTop: SPACE.md }} />
          </>
        )}
      </Card>
    </Screen>
  );
}
