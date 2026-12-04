import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Button, Card, Field, H2, Muted, Row, Screen } from '@/components/kit';
import { RADIUS, SPACE, useTheme } from '@/lib/theme';
import { getExercises, getRoutines, saveRoutine, updateRoutine } from '@/lib/db';
import { DAY_NAMES } from '@/lib/routines';
import { matchesSearch } from '@/lib/search';
import { MUSCLE_LABEL, type MuscleGroup } from '@/lib/exercises';
import type { Exercise } from '@/lib/types';

const GROUPS: (MuscleGroup | 'all')[] = [
  'all',
  'chest',
  'back',
  'shoulders',
  'legs',
  'arms',
  'core',
  'cardio',
];

export default function RoutineBuilderScreen() {
  const t = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const editId = params.id ? parseInt(params.id, 10) : null;

  const [name, setName] = useState('');
  const [days, setDays] = useState<number[]>([]);
  const [targetSets, setTargetSets] = useState<Record<number, number>>({});
  const [selected, setSelected] = useState<number[]>([]);
  const [all, setAll] = useState<Exercise[]>([]);
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<MuscleGroup | 'all'>('all');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getExercises().then(setAll);
  }, []);

  useEffect(() => {
    if (editId === null) return;
    getRoutines().then((rs) => {
      const found = rs.find((r) => r.id === editId);
      if (found) {
        setName(found.name);
        setDays(found.days);
        setSelected(found.exerciseIds);
        setTargetSets(found.targetSets ?? {});
      }
    });
  }, [editId]);

  const byId = useMemo(() => new Map(all.map((e) => [e.id, e])), [all]);

  /** Set targets run 0-10; 0 means "no target", which is a valid choice. */
  const bumpSets = (id: number, delta: number) => {
    setTargetSets((prev) => {
      const next = Math.max(0, Math.min(10, (prev[id] ?? 0) + delta));
      const copy = { ...prev };
      if (next === 0) delete copy[id];
      else copy[id] = next;
      return copy;
    });
  };

  const filtered = useMemo(
    () =>
      all.filter(
        (e) => (group === 'all' || e.muscleGroup === group) && matchesSearch(e.name, query),
      ),
    [all, query, group],
  );

  const toggle = useCallback((id: number) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const move = (index: number, delta: number) => {
    setSelected((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const canSave = name.trim().length > 0 && selected.length > 0 && !saving;

  const commit = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      if (editId !== null) await updateRoutine(editId, name.trim(), days, selected, targetSets);
      else await saveRoutine(name.trim(), days, selected, targetSets, false);
      router.back();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen edges={[]}>
      <Field label="ROUTINE NAME" value={name} onChangeText={setName} placeholder="Push Day" />

      <Text style={{ color: t.textDim, fontSize: 12, fontWeight: '700', marginBottom: SPACE.sm }}>
        WHICH DAYS?
      </Text>
      <Muted>Pick as many as you like, or none to keep it unscheduled.</Muted>
      <Row style={{ flexWrap: 'wrap', marginTop: SPACE.sm, marginBottom: SPACE.lg }}>
        {DAY_NAMES.slice(1).map((label, i) => {
          const dow = i + 1;
          const on = days.includes(dow);
          return (
            <Pressable
              key={label}
              onPress={() =>
                setDays((prev) =>
                  prev.includes(dow)
                    ? prev.filter((d) => d !== dow)
                    : [...prev, dow].sort((a, b) => a - b),
                )
              }
              style={[
                styles.chip,
                {
                  backgroundColor: on ? t.accent : t.cardAlt,
                  borderColor: on ? t.accent : t.border,
                },
              ]}>
              <Text
                style={{ color: on ? t.accentText : t.text, fontWeight: '600', fontSize: 12 }}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </Row>

      <Card style={{ marginBottom: SPACE.lg }}>
        <H2>In this routine ({selected.length})</H2>
        {selected.length === 0 ? (
          <Muted>Pick exercises below. Order is the order you&apos;ll do them in.</Muted>
        ) : (
          <View style={{ marginTop: SPACE.sm }}>
            {selected.map((id, i) => {
              const ex = byId.get(id);
              if (!ex) return null;
              return (
                <Row key={id} style={{ paddingVertical: 7 }}>
                  <Text style={{ color: t.textFaint, fontSize: 12, width: 22 }}>{i + 1}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: t.text, fontSize: 13 }} numberOfLines={1}>
                      {ex.name}
                    </Text>
                  </View>

                  {/* Target sets for this machine. 0 means no target. */}
                  <Row style={{ marginRight: SPACE.sm }}>
                    <Pressable
                      onPress={() => bumpSets(id, -1)}
                      hitSlop={6}
                      style={[styles.setBtn, { borderColor: t.border, backgroundColor: t.cardAlt }]}>
                      <Ionicons name="remove" size={13} color={t.textDim} />
                    </Pressable>
                    <View style={styles.setCount}>
                      <Text style={{ color: (targetSets[id] ?? 0) > 0 ? t.text : t.textFaint, fontSize: 12, fontWeight: '700' }}>
                        {(targetSets[id] ?? 0) > 0 ? `${targetSets[id]}×` : '—'}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => bumpSets(id, 1)}
                      hitSlop={6}
                      style={[styles.setBtn, { borderColor: t.border, backgroundColor: t.cardAlt }]}>
                      <Ionicons name="add" size={13} color={t.accent} />
                    </Pressable>
                  </Row>

                  <Pressable onPress={() => move(i, -1)} hitSlop={6} style={{ paddingHorizontal: 4 }}>
                    <Ionicons name="chevron-up" size={16} color={i === 0 ? t.border : t.textFaint} />
                  </Pressable>
                  <Pressable onPress={() => move(i, 1)} hitSlop={6} style={{ paddingHorizontal: 4 }}>
                    <Ionicons
                      name="chevron-down"
                      size={16}
                      color={i === selected.length - 1 ? t.border : t.textFaint}
                    />
                  </Pressable>
                  <Pressable onPress={() => toggle(id)} hitSlop={6} style={{ paddingLeft: 4 }}>
                    <Ionicons name="close" size={16} color={t.textFaint} />
                  </Pressable>
                </Row>
              );
            })}
          </View>
        )}
      </Card>

      <View style={[styles.searchBox, { backgroundColor: t.card, borderColor: t.border }]}>
        <Ionicons name="search" size={15} color={t.textFaint} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Find an exercise"
          placeholderTextColor={t.textFaint}
          style={{ flex: 1, color: t.text, fontSize: 15, marginLeft: SPACE.sm, height: 44 }}
          autoCorrect={false}
        />
      </View>

      <Row style={{ flexWrap: 'wrap', marginTop: SPACE.md, marginBottom: SPACE.sm }}>
        {GROUPS.map((g) => (
          <Pressable
            key={g}
            onPress={() => setGroup(g)}
            style={[
              styles.chip,
              {
                backgroundColor: group === g ? t.accent : t.cardAlt,
                borderColor: group === g ? t.accent : t.border,
              },
            ]}>
            <Text
              style={{
                color: group === g ? t.accentText : t.text,
                fontWeight: '600',
                fontSize: 12,
              }}>
              {g === 'all' ? 'All' : MUSCLE_LABEL[g]}
            </Text>
          </Pressable>
        ))}
      </Row>

      {filtered.slice(0, 60).map((ex) => {
        const isIn = selected.includes(ex.id);
        return (
          <Pressable
            key={ex.id}
            onPress={() => toggle(ex.id)}
            style={({ pressed }) => [
              styles.pickRow,
              { borderColor: t.border, opacity: pressed ? 0.6 : 1 },
            ]}>
            <Ionicons
              name={isIn ? 'checkmark-circle' : 'ellipse-outline'}
              size={19}
              color={isIn ? t.accent : t.textFaint}
            />
            <Text style={{ color: t.text, fontSize: 14, marginLeft: SPACE.sm, flex: 1 }}>
              {ex.name}
            </Text>
          </Pressable>
        );
      })}

      <View style={{ marginTop: SPACE.xl, gap: SPACE.sm }}>
        <Button
          title={editId !== null ? 'Save changes' : 'Create routine'}
          onPress={commit}
          loading={saving}
          disabled={!canSave}
        />
        <Button title="Cancel" variant="ghost" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  setBtn: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setCount: { minWidth: 28, alignItems: 'center', justifyContent: 'center' },
  chip: {
    paddingHorizontal: SPACE.md,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    marginRight: SPACE.xs + 2,
    marginBottom: SPACE.xs + 2,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACE.md,
  },
  pickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingVertical: SPACE.md,
  },
});
