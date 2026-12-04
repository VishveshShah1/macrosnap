import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useDataVersion } from '@/lib/dataVersion';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Button, Card, H1, H2, Muted, Row, Screen } from '@/components/kit';
import { MACRO, RADIUS, SPACE, useTheme } from '@/lib/theme';
import {
  toggleRoutineDay,
  deleteRoutine,
  findExerciseIdsByName,
  getExercises,
  getRoutines,
  saveRoutine,
} from '@/lib/db';
import { DAY_NAMES, SPLIT_TEMPLATES, STANDALONE_TEMPLATES } from '@/lib/routines';
import { getTrainingDays, setTrainingDays } from '@/lib/settings';
import type { Exercise, Routine } from '@/lib/types';
import { confirmDestructive } from '@/lib/confirm';

export default function RoutinesScreen() {
  const t = useTheme();
  const router = useRouter();

  const [routines, setRoutines] = useState<Routine[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [daysPerWeek, setDaysPerWeek] = useState<number | null>(null);
  /** "No thanks" hides the suggestion but keeps the day count selected. */
  const [dismissedFor, setDismissedFor] = useState<number | null>(null);
  const [savedDays, setSavedDays] = useState<number | null>(null);
  const [savedNote, setSavedNote] = useState('');
  const [assigningDay, setAssigningDay] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  // A voice change (edit_routine) bumps the version: the list reloads while this screen stays open under the sheet.
  // Read, not only listed: the React Compiler drops a dependency nothing reads.
  const dataVersion = useDataVersion();
  const load = useCallback(() => {
    if (dataVersion < 0) return;
    getRoutines().then(setRoutines);
    getExercises().then(setExercises);
    // Restore the saved training-days choice so leaving the page does not lose it.
    getTrainingDays().then((days) => {
      if (days > 0) {
        setSavedDays(days);
        setDaysPerWeek((current) => current ?? days);
      }
    });
  }, [dataVersion]);
  useFocusEffect(load);

  const saveDays = async () => {
    if (!daysPerWeek) return;
    await setTrainingDays(daysPerWeek);
    setSavedDays(daysPerWeek);
    setSavedNote('Saved');
    setTimeout(() => setSavedNote(''), 2000);
  };

  const byId = new Map(exercises.map((e) => [e.id, e]));

  const applySplit = async (splitId: string) => {
    const split = SPLIT_TEMPLATES.find((s) => s.id === splitId);
    if (!split) return;
    setBusy(true);
    try {
      for (const routine of split.routines) {
        const ids = await findExerciseIdsByName(routine.exercises);
        if (ids.length > 0) await saveRoutine(routine.name, [routine.dayOfWeek], ids, {}, true);
      }
      setDismissedFor(daysPerWeek);
      load();
    } finally {
      setBusy(false);
    }
  };

  const addStandalone = async (name: string) => {
    const template = STANDALONE_TEMPLATES.find((s) => s.name === name);
    if (!template) return;
    setBusy(true);
    try {
      const ids = await findExerciseIdsByName(template.exercises);
      if (ids.length > 0) await saveRoutine(template.name, [], ids, {}, true);
      load();
    } finally {
      setBusy(false);
    }
  };

  const remove = (routine: Routine) => {
    confirmDestructive('Delete routine', `Remove "${routine.name}"?`, 'Delete', async () => {
          await deleteRoutine(routine.id);
          load();
    });
  };

  const candidateSplits =
    daysPerWeek && dismissedFor !== daysPerWeek
      ? SPLIT_TEMPLATES.filter((s) => s.daysPerWeek === daysPerWeek)
      : [];

  return (
    <Screen edges={[]}>
      <H1>Routines</H1>
      <Muted>
        A routine is a named list of exercises. Start one and every lift is a tap away, with last
        week&apos;s numbers already loaded.
      </Muted>

      {/* Split setup — the fastest path from nothing to a full week. */}
      <Card style={{ marginTop: SPACE.lg, marginBottom: SPACE.md }}>
        <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <H2>Build my week</H2>
          {savedDays ? (
            <Text style={{ color: t.textFaint, fontSize: 11, fontWeight: '600' }}>
              saved: {savedDays} days
            </Text>
          ) : null}
        </Row>
        <Muted>How many days a week do you want to train?</Muted>
        <Row style={{ flexWrap: 'wrap', marginTop: SPACE.md }}>
          {[2, 3, 4, 5, 6, 7].map((n) => (
            <Pressable
              key={n}
              onPress={() => {
                setDaysPerWeek(daysPerWeek === n ? null : n);
                // Re-tapping a day count should offer the split again.
                setDismissedFor(null);
              }}
              style={[
                styles.dayCount,
                {
                  backgroundColor: daysPerWeek === n ? t.accent : t.cardAlt,
                  borderColor: daysPerWeek === n ? t.accent : t.border,
                },
              ]}>
              <Text
                style={{
                  color: daysPerWeek === n ? t.accentText : t.text,
                  fontWeight: '800',
                  fontSize: 16,
                }}>
                {n}
              </Text>
            </Pressable>
          ))}
        </Row>

        {daysPerWeek ? (
          <Row style={{ alignItems: 'center', marginTop: SPACE.sm }}>
            <Button
              title={savedDays === daysPerWeek ? 'Saved' : `Save ${daysPerWeek} days a week`}
              variant={savedDays === daysPerWeek ? 'secondary' : 'primary'}
              onPress={saveDays}
              style={{ flex: 1 }}
            />
            {savedNote ? (
              <Text style={{ color: t.accent, fontSize: 12, fontWeight: '700', marginLeft: SPACE.md }}>
                {savedNote}
              </Text>
            ) : null}
          </Row>
        ) : null}

        {candidateSplits.map((split) => (
          <View
            key={split.id}
            style={[styles.splitCard, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
            <Text style={{ color: t.text, fontWeight: '700', fontSize: 15 }}>{split.label}</Text>
            <Text style={{ color: t.textDim, fontSize: 12, marginTop: 3, lineHeight: 17 }}>
              {split.summary}
            </Text>
            <Text style={{ color: t.textFaint, fontSize: 11, marginTop: SPACE.sm }}>
              {split.routines.map((r) => `${DAY_NAMES[r.dayOfWeek]} ${r.name}`).join(' · ')}
            </Text>
            <Button
              title={busy ? 'Adding…' : 'Use this split'}
              onPress={() => applySplit(split.id)}
              disabled={busy}
              style={{ marginTop: SPACE.md }}
            />
            <Button
              title="No thanks"
              variant="ghost"
              onPress={() => setDismissedFor(daysPerWeek)}
              style={{ marginTop: SPACE.sm }}
            />
          </View>
        ))}
      </Card>

      <Card style={{ marginBottom: SPACE.md }}>
        <H2>Add a single routine</H2>
        <Muted>Ready-made upper, lower and push/pull/legs days.</Muted>
        <Row style={{ flexWrap: 'wrap', marginTop: SPACE.md }}>
          {STANDALONE_TEMPLATES.map((s) => (
            <Pressable
              key={s.name}
              onPress={() => addStandalone(s.name)}
              disabled={busy}
              style={[styles.templateChip, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
              <Ionicons name="add" size={13} color={t.accent} />
              <Text style={{ color: t.text, fontSize: 12, fontWeight: '600', marginLeft: 4 }}>
                {s.name}
              </Text>
            </Pressable>
          ))}
        </Row>
        <Button
          title="Build my own"
          variant="secondary"
          onPress={() => router.push('/routine-builder')}
          style={{ marginTop: SPACE.md }}
        />
      </Card>

      {/* The week at a glance. Tap a day to put a routine on it. */}
      {routines.length > 0 ? (
        <Card style={{ marginBottom: SPACE.md }}>
          <H2>Your week</H2>
          <Muted>Tap a day to choose what you train.</Muted>
          <View style={{ marginTop: SPACE.md }}>
            {[1, 2, 3, 4, 5, 6, 7].map((dow) => {
              const onThisDay = routines.filter((r) => r.days.includes(dow));
              const picking = assigningDay === dow;
              return (
                <View key={dow}>
                  <Pressable
                    onPress={() => setAssigningDay(picking ? null : dow)}
                    style={({ pressed }) => [
                      styles.weekRow,
                      { borderColor: t.border, opacity: pressed ? 0.7 : 1 },
                    ]}>
                    <Text style={{ color: t.textDim, fontSize: 12, fontWeight: '700', width: 38 }}>
                      {DAY_NAMES[dow]}
                    </Text>
                    <View style={{ flex: 1 }}>
                      {onThisDay.length === 0 ? (
                        <Text style={{ color: t.textFaint, fontSize: 13 }}>Rest</Text>
                      ) : (
                        onThisDay.map((r) => (
                          <Text key={r.id} style={{ color: t.text, fontSize: 13, fontWeight: '600' }}>
                            {r.name}
                            <Text style={{ color: t.textFaint, fontWeight: '400' }}>
                              {'  '}
                              {r.exerciseIds.length} exercises
                            </Text>
                          </Text>
                        ))
                      )}
                    </View>
                    <Ionicons
                      name={picking ? 'chevron-up' : 'chevron-down'}
                      size={15}
                      color={t.textFaint}
                    />
                  </Pressable>

                  {picking ? (
                    <View style={{ paddingVertical: SPACE.sm, paddingLeft: 38 }}>
                      {routines.map((r) => {
                        const isHere = r.days.includes(dow);
                        return (
                          <Pressable
                            key={r.id}
                            onPress={async () => {
                              // Tapping an assigned routine takes it off the day.
                              await toggleRoutineDay(r.id, dow);
                              load();
                            }}
                            style={({ pressed }) => [
                              styles.assignRow,
                              { opacity: pressed ? 0.6 : 1 },
                            ]}>
                            <Ionicons
                              name={isHere ? 'checkmark-circle' : 'ellipse-outline'}
                              size={17}
                              color={isHere ? t.accent : t.textFaint}
                            />
                            <Text style={{ color: t.text, fontSize: 13, marginLeft: SPACE.sm, flex: 1 }}>
                              {r.name}
                            </Text>
                            {r.days.length > 0 && !isHere ? (
                              <Text style={{ color: t.textFaint, fontSize: 11 }}>
                                {r.days.map((d) => DAY_NAMES[d]).join(', ')}
                              </Text>
                            ) : null}
                          </Pressable>
                        );
                      })}
                      <Text style={{ color: t.textFaint, fontSize: 11, marginTop: SPACE.sm }}>
                        Tap a ticked routine to take it off this day. The same routine can run on
                        several days.
                      </Text>
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        </Card>
      ) : null}

      <H2>Your routines</H2>
      {routines.length === 0 ? (
        <Muted>None yet. Pick a split above, or build one from scratch.</Muted>
      ) : (
        <View style={{ marginTop: SPACE.sm }}>
          {routines.map((r) => {
            const open = expanded === r.id;
            const list = r.exerciseIds.map((id) => byId.get(id)).filter((e): e is Exercise => !!e);
            return (
              <Card key={r.id} style={{ marginBottom: SPACE.sm, padding: SPACE.md }}>
                {/* Name and controls own the top row; day badges wrap onto their
                    own line below, so a seven-day routine cannot squeeze the
                    name into the icons. */}
                <Row>
                  <Pressable style={{ flex: 1, minWidth: 0 }} onPress={() => setExpanded(open ? null : r.id)}>
                    <Text
                      style={{ color: t.text, fontWeight: '700', fontSize: 15 }}
                      numberOfLines={1}
                      ellipsizeMode="tail">
                      {r.name}
                    </Text>
                    <Text style={{ color: t.textDim, fontSize: 12, marginTop: 3 }}>
                      {list.length} exercise{list.length === 1 ? '' : 's'}
                      {(() => {
                        const total = list.reduce((sum, e) => sum + (r.targetSets[e.id] ?? 0), 0);
                        return total > 0 ? ` · ${total} sets` : '';
                      })()}
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => router.push({ pathname: '/routine-builder', params: { id: String(r.id) } })}
                    hitSlop={8}
                    style={{ paddingHorizontal: SPACE.sm }}>
                    <Ionicons name="create-outline" size={17} color={t.textFaint} />
                  </Pressable>
                  <Pressable onPress={() => remove(r)} hitSlop={8} style={{ paddingHorizontal: SPACE.sm }}>
                    <Ionicons name="trash-outline" size={16} color={t.textFaint} />
                  </Pressable>
                  <Pressable
                    onPress={() => setExpanded(open ? null : r.id)}
                    style={[styles.expandBtn, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
                    <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color={t.accent} />
                  </Pressable>
                </Row>

                {r.days.length > 0 ? (
                  <Row style={{ flexWrap: 'wrap', marginTop: SPACE.sm }}>
                    {/* A full week is one badge rather than seven. */}
                    {r.days.length === 7 ? (
                      <View
                        style={[
                          styles.dayBadge,
                          { backgroundColor: `${MACRO.carbs}22`, borderColor: MACRO.carbs },
                        ]}>
                        <Text style={{ color: MACRO.carbs, fontSize: 10, fontWeight: '800' }}>
                          EVERY DAY
                        </Text>
                      </View>
                    ) : (
                      r.days.map((d) => (
                        <View
                          key={d}
                          style={[
                            styles.dayBadge,
                            { backgroundColor: `${MACRO.carbs}22`, borderColor: MACRO.carbs },
                          ]}>
                          <Text style={{ color: MACRO.carbs, fontSize: 10, fontWeight: '800' }}>
                            {DAY_NAMES[d]}
                          </Text>
                        </View>
                      ))
                    )}
                  </Row>
                ) : null}

                {open ? (
                  <View style={{ marginTop: SPACE.md, borderTopWidth: 1, borderTopColor: t.border, paddingTop: SPACE.sm }}>
                    {list.map((ex) => (
                      <Pressable
                        key={ex.id}
                        onPress={() =>
                          router.push({ pathname: '/log-exercise', params: { id: String(ex.id) } })
                        }
                        style={({ pressed }) => [styles.exerciseRow, { opacity: pressed ? 0.6 : 1 }]}>
                        <Text style={{ color: t.text, fontSize: 13, flex: 1 }}>{ex.name}</Text>
                        <Ionicons name="chevron-forward" size={14} color={t.textFaint} />
                      </Pressable>
                    ))}
                  </View>
                ) : null}
              </Card>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  weekRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingVertical: SPACE.md,
  },
  assignRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
  },
  dayCount: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACE.sm,
  },
  splitCard: {
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACE.md,
    marginTop: SPACE.md,
  },
  templateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACE.md,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    marginRight: SPACE.sm,
    marginBottom: SPACE.sm,
  },
  dayBadge: {
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 7,
    paddingVertical: 2,
    marginRight: 6,
    // Badges wrap onto multiple lines, so they need vertical spacing too.
    marginBottom: 4,
  },
  expandBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACE.xs,
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
});
