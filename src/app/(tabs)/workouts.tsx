import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Backdrop, Button, Card, H1, H2, Muted, Row, Screen } from '@/components/kit';
import { MACRO, RADIUS, SPACE, useTheme } from '@/lib/theme';
import { addCustomExercise, getCardioForDay, getExercises, getLastStrengthDayBefore, getWorkoutForDay } from '@/lib/db';
import { WorkoutCalendar } from '@/components/workout-calendar';
import { groupList, splitName } from '@/lib/split';
import { BodyPanel } from '@/components/muscle-map';
import { weeklyMuscleSets, type MuscleSets } from '@/lib/muscleVolume';
import { LiftPlateauCard } from '@/components/plateau-cards';
import { getActiveSession, levelFor, muscleLoads, partRanks, trainingStats, xpFor, type MuscleLoad, type PartRank, type WorkoutSession } from '@/lib/workout';
import { exercisesFor, getPersonal, MUSCLE_LABEL as FOCUS_LABEL, suggestSplit, type Personal } from '@/lib/personal';
import type { CardioEntry } from '@/lib/types';
import { useApp } from '@/lib/store';
import { useDataVersion } from '@/lib/dataVersion';
import { matchesSearch } from '@/lib/search';
import { ExerciseThumb } from '@/components/exercise-thumb';
import { LeanBulkCard } from '@/components/lean-bulk-card';
import { kgToUnit } from '@/lib/units';
import { setLabel } from '@/lib/setFormat';
import { addDays, dayKey, prettyDay } from '@/lib/day';
import {
  EQUIPMENT_LABEL,
  KIND_LABEL,
  MUSCLE_LABEL,
  type Equipment,
  type ExerciseKind,
  type MuscleGroup,
} from '@/lib/exercises';
import type { Exercise, ExerciseSession } from '@/lib/types';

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

export default function WorkoutsScreen() {
  const t = useTheme();
  const router = useRouter();
  const { day, setDay, unit } = useApp();

  const [sessions, setSessions] = useState<ExerciseSession[]>([]);
  const [cardio, setCardio] = useState<{ exercise: Exercise; entries: CardioEntry[] }[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [last, setLast] = useState<{ day: string; sessions: ExerciseSession[] } | null>(null);
  const [live, setLive] = useState<WorkoutSession | null>(null);
  const [loads, setLoads] = useState<MuscleLoad[]>([]);
  const [ranks, setRanks] = useState<PartRank[]>([]);
  const [muscleSets, setMuscleSets] = useState<MuscleSets>({});
  const [level, setLevel] = useState<{ level: number; xp: number } | null>(null);
  const [personal, setPersonalState] = useState<Personal | null>(null);
  const [now, setNow] = useState(Date.now());

  const dataVersion = useDataVersion();
  const load = useCallback(() => {
    // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
    if (dataVersion < 0) return;
    getWorkoutForDay(day).then(setSessions);
    getCardioForDay(day).then(setCardio);
    // The workout before this day, so you can see what you trained last time.
    getLastStrengthDayBefore(day).then(async (d) => setLast(d ? { day: d, sessions: await getWorkoutForDay(d) } : null));
    getActiveSession().then(setLive);
    muscleLoads().then(setLoads);
    weeklyMuscleSets().then(setMuscleSets).catch(() => undefined);
    partRanks().then(setRanks);
    trainingStats().then((s) => {
      const xp = xpFor(s);
      setLevel({ level: levelFor(xp).level, xp });
    });
    getPersonal().then(setPersonalState);
  }, [day, dataVersion]);
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [live]);

  useFocusEffect(load);

  const isToday = day === dayKey();
  const openByName = async (name: string) => {
    const ex = (await getExercises()).find((e) => e.name === name);
    if (ex) router.push({ pathname: '/log-exercise', params: { id: String(ex.id) } });
  };
  const totalVolume = sessions.reduce((s, x) => s + x.volume, 0);
  // Warm-ups don't count as work (same as volume and PRs).
  const totalSets = sessions.reduce((s, x) => s + x.sets.filter((set) => set.setType !== 'warmup').length, 0);
  const cardioMinutes = cardio.reduce(
    (s, g) => s + g.entries.reduce((m, e) => m + e.minutes, 0),
    0,
  );

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between', marginBottom: SPACE.md }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text numberOfLines={1} adjustsFontSizeToFit style={{ color: t.text, fontSize: 32, fontWeight: '800', letterSpacing: -1 }}>
            Gym
          </Text>
          <Muted>{prettyDay(day)}</Muted>
        </View>
        <Row>
          <Pressable
            onPress={() => router.push('/routines')}
            hitSlop={8}
            style={[styles.trophyBtn, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
            <Ionicons name="list" size={17} color={MACRO.carbs} />
          </Pressable>
          <Pressable
            onPress={() => router.push('/prs')}
            hitSlop={8}
            style={[styles.trophyBtn, { backgroundColor: t.cardAlt, borderColor: t.border, marginLeft: SPACE.xs }]}>
            <Ionicons name="trophy" size={17} color={MACRO.fat} />
          </Pressable>
          <Pressable
            onPress={() => router.push('/ranks')}
            hitSlop={8}
            accessibilityLabel="Ranks and badges"
            style={[styles.trophyBtn, { backgroundColor: t.cardAlt, borderColor: t.border, marginLeft: SPACE.xs }]}>
            <Ionicons name="shield" size={17} color={MACRO.protein} />
          </Pressable>
          <Pressable
            onPress={() => setPickerOpen(true)}
            style={[styles.addExercise, { backgroundColor: t.accent, marginLeft: SPACE.sm }]}>
            <Ionicons name="add" size={18} color={t.accentText} />
            <Text style={{ color: t.accentText, fontWeight: '700', fontSize: 13, marginLeft: 4 }}>
              Exercise
            </Text>
          </Pressable>
        </Row>
      </Row>

      <Row style={{ marginBottom: SPACE.lg }}>
        <Pressable
          onPress={() => setDay(addDays(day, -1))}
          style={[styles.navBtn, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
          <Ionicons name="chevron-back" size={18} color={t.text} />
        </Pressable>
        <Pressable
          onPress={() => setCalendarOpen(true)}
          accessibilityLabel="Open calendar"
          style={[styles.todayBtn, { backgroundColor: t.cardAlt, borderColor: t.border, flexDirection: 'row' }]}>
          <Ionicons name="calendar-outline" size={15} color={t.accent} />
          <Text style={{ color: t.text, fontWeight: '700', fontSize: 13, marginLeft: 6 }}>{prettyDay(day)}</Text>
          <Ionicons name="chevron-down" size={13} color={t.textDim} style={{ marginLeft: 4 }} />
        </Pressable>
        <Pressable
          disabled={isToday}
          onPress={() => setDay(addDays(day, 1))}
          style={[
            styles.navBtn,
            { backgroundColor: t.cardAlt, borderColor: t.border, opacity: isToday ? 0.35 : 1 },
          ]}>
          <Ionicons name="chevron-forward" size={18} color={t.text} />
        </Pressable>
      </Row>

      {!isToday ? (
        <Pressable onPress={() => setDay(dayKey())} style={{ alignSelf: 'center', marginTop: -SPACE.sm, marginBottom: SPACE.md }}>
          <Text style={{ color: t.accent, fontWeight: '700', fontSize: 13 }}>Back to today</Text>
        </Pressable>
      ) : null}

      {live ? (
        <Card onPress={() => router.push('/session')} style={{ marginBottom: SPACE.md, borderColor: t.accent }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <View>
              <Text style={{ color: t.accent, fontSize: 12, fontWeight: '800', letterSpacing: 0.4 }}>{(live.name ?? 'Workout').toUpperCase()} IN PROGRESS</Text>
              <Text style={{ color: t.text, fontSize: 26, fontWeight: '800', fontVariant: ['tabular-nums'] }}>
                {Math.floor((now - live.startTs) / 60000)}:{String(Math.floor(((now - live.startTs) / 1000) % 60)).padStart(2, '0')}
              </Text>
            </View>
            <Text style={{ color: t.accent, fontWeight: '800' }}>Resume ›</Text>
          </Row>
        </Card>
      ) : isToday ? (
        <Button title="Start workout" onPress={() => router.push('/session')} style={{ marginBottom: SPACE.md }} />
      ) : null}

      {isToday ? (
        <Card style={{ marginBottom: SPACE.md }}>
          <Row style={{ justifyContent: 'space-between', marginBottom: SPACE.sm }}>
            <View>
              <Text style={{ color: t.textDim, fontSize: 12, fontWeight: '800', letterSpacing: 0.5 }}>
                {level ? `LEVEL ${level.level} · ${level.xp.toLocaleString()} XP` : 'LEVEL 1 · 0 XP'}
              </Text>
              <Text style={{ color: t.text, fontSize: 22, fontWeight: '900' }}>Your body</Text>
            </View>
            <Pressable onPress={() => router.push('/ranks')} hitSlop={8}>
              <Text style={{ color: t.accent, fontWeight: '800', fontSize: 13 }}>Ranks & badges ›</Text>
            </Pressable>
          </Row>
          <BodyPanel loads={loads} ranks={ranks} xp={level?.xp ?? 0} muscleSets={muscleSets} />
        </Card>
      ) : null}

      {isToday ? <LiftPlateauCard /> : null}

      {isToday && personal && (personal.focus.length > 0 || personal.days) ? (
        <ForYouCard personal={personal} onPick={(name) => openByName(name)} />
      ) : null}

      {/* Renders nothing unless the goal is a lean bulk and it has not been closed. */}
      <LeanBulkCard />

      {last && last.sessions.length > 0 ? (
        <Card style={{ marginBottom: SPACE.lg }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: t.textDim, fontSize: 12, fontWeight: '700', letterSpacing: 0.4 }}>
                {isToday && sessions.length === 0 ? 'LAST WORKOUT' : 'PREVIOUS WORKOUT'}
              </Text>
              <Text style={{ color: t.text, fontSize: 20, fontWeight: '800', marginTop: 2 }}>{splitName(last.sessions)}</Text>
              <Text style={{ color: t.textDim, fontSize: 13, marginTop: 2 }}>
                {prettyDay(last.day)} · {groupList(last.sessions)}
              </Text>
            </View>
            <Pressable
              onPress={() => setDay(last.day)}
              style={[styles.trophyBtn, { width: undefined, paddingHorizontal: 12, backgroundColor: t.cardAlt, borderColor: t.border }]}>
              <Text style={{ color: t.accent, fontWeight: '700', fontSize: 12 }}>Open</Text>
            </Pressable>
          </Row>
          <View style={{ marginTop: SPACE.md, gap: 6 }}>
            {last.sessions.map((s) => (
              <Pressable
                key={s.exercise.id}
                // Opens the exercise for the day you're on, prefilled from last time.
                onPress={() => router.push({ pathname: '/log-exercise', params: { id: String(s.exercise.id) } })}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <Text style={{ color: t.text, fontSize: 14, flex: 1 }} numberOfLines={1}>
                    {s.exercise.name}
                  </Text>
                  <Text style={{ color: t.textDim, fontSize: 12 }}>
                    {s.sets.length} set{s.sets.length === 1 ? '' : 's'}
                    {s.bestSet ? ` · best ${setLabel(s.bestSet, s.exercise.kind, unit)}` : ''}
                  </Text>
                </Row>
              </Pressable>
            ))}
          </View>
        </Card>
      ) : null}

      {sessions.length > 0 ? (
        <Card style={{ marginBottom: SPACE.lg }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Metric label="exercises" value={String(sessions.length)} color={MACRO.protein} />
            <Metric label="sets" value={String(totalSets)} color={MACRO.carbs} />
            <Metric
              label="volume"
              value={`${Math.round(kgToUnit(totalVolume, unit))}`}
              unit={unit}
              color={MACRO.calories}
            />
          </Row>
        </Card>
      ) : null}

      {/* Cardio is summarised separately because time and distance do not belong
          in a sets-and-reps list. */}
      {cardio.length > 0 ? (
        <View style={{ marginBottom: SPACE.md }}>
          <Row style={{ justifyContent: 'space-between', marginBottom: SPACE.sm }}>
            <H2>Cardio</H2>
            <Text style={{ color: t.textDim, fontSize: 13, fontWeight: '600' }}>
              {Math.round(cardioMinutes)} min
            </Text>
          </Row>
          {cardio.map((g) => {
            const mins = g.entries.reduce((s, e) => s + e.minutes, 0);
            const km = g.entries.reduce((s, e) => s + e.distanceKm, 0);
            return (
              <Card
                key={g.exercise.id}
                onPress={() =>
                  router.push({ pathname: '/log-exercise', params: { id: String(g.exercise.id) } })
                }
                style={{ marginBottom: SPACE.sm, padding: SPACE.md }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: t.text, fontWeight: '700', fontSize: 15 }}>
                      {g.exercise.name}
                    </Text>
                    <Text style={{ color: t.textDim, fontSize: 12, marginTop: 2 }}>
                      {Math.round(mins)} min{km > 0 ? ` · ${km.toFixed(1)} km` : ''} ·{' '}
                      {g.entries.length} session{g.entries.length === 1 ? '' : 's'}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={t.textFaint} />
                </Row>
              </Card>
            );
          })}
        </View>
      ) : null}

      {sessions.length === 0 && cardio.length === 0 ? (
        <Card style={{ alignItems: 'center', paddingVertical: SPACE.xl }}>
          <Ionicons name="barbell-outline" size={30} color={t.textFaint} />
          <Text style={{ color: t.text, fontWeight: '700', marginTop: SPACE.md, fontSize: 15 }}>
            Nothing logged
          </Text>
          <Muted>Tap Exercise to start this session</Muted>
        </Card>
      ) : (
        sessions.map((s) => (
          <Card
            key={s.exercise.id}
            onPress={() => router.push({ pathname: '/log-exercise', params: { id: String(s.exercise.id) } })}
            style={{ marginBottom: SPACE.sm }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: t.text, fontWeight: '700', fontSize: 15 }}>{s.exercise.name}</Text>
                <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 2 }}>
                  {MUSCLE_LABEL[s.exercise.muscleGroup as MuscleGroup] ?? s.exercise.muscleGroup} ·{' '}
                  {EQUIPMENT_LABEL[s.exercise.equipment as Equipment] ?? s.exercise.equipment}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={t.textFaint} />
            </Row>

            <View style={{ marginTop: SPACE.md, gap: 4 }}>
              {s.sets.map((set) => (
                <Row key={set.id} style={{ justifyContent: 'space-between' }}>
                  <Text style={{ color: t.textFaint, fontSize: 12, width: 46 }}>Set {set.setIndex}</Text>
                  <Text style={{ color: t.text, fontSize: 13, fontWeight: '600' }}>{setLabel(set, s.exercise.kind, unit)}</Text>
                  <Text style={{ color: t.textFaint, fontSize: 12 }}>
                    {set.weightKg > 0 && set.reps > 0
                      ? `${Math.round(kgToUnit(set.weightKg * set.reps, unit))} ${unit}`
                      : '—'}
                  </Text>
                </Row>
              ))}
            </View>
          </Card>
        ))
      )}

      <WorkoutCalendar visible={calendarOpen} selected={day} onPick={setDay} onClose={() => setCalendarOpen(false)} />

      <ExercisePicker
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={(ex) => {
          setPickerOpen(false);
          router.push({ pathname: '/log-exercise', params: { id: String(ex.id) } });
        }}
      />
    </Screen>
  );
}

/** Your split from onboarding, and the best exercises for the muscles you want to grow. */
function ForYouCard({ personal, onPick }: { personal: Personal; onPick: (name: string) => void }) {
  const t = useTheme();
  const split = suggestSplit(personal);
  const todayShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];
  const today = split.days.find((d) => d.weekday === todayShort);
  return (
    <Card style={{ marginBottom: SPACE.md }}>
      <Text style={{ color: t.textDim, fontSize: 12, fontWeight: '800', letterSpacing: 0.5 }}>YOUR SPLIT · {personal.days} DAYS</Text>
      <Text style={{ color: t.text, fontSize: 18, fontWeight: '900', marginTop: 2 }}>{split.name}</Text>
      <Text style={{ color: today ? t.accent : t.textDim, fontSize: 13, fontWeight: '700', marginTop: 2 }}>
        {today ? `Today: ${today.label}` : 'Rest day today'} · {split.days.map((d) => `${d.weekday} ${d.label}`).join(' · ')}
      </Text>
      {personal.focus.length ? (
        <View style={{ marginTop: SPACE.md, gap: 8 }}>
          <Text style={{ color: t.textDim, fontSize: 12, fontWeight: '800' }}>TO GROW YOUR PRIORITY MUSCLES</Text>
          {personal.focus.slice(0, 4).map((m) => (
            <View key={m}>
              <Text style={{ color: t.text, fontWeight: '700', fontSize: 13 }}>{FOCUS_LABEL[m]}</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
                {exercisesFor(m, personal.location).map((name) => (
                  <Pressable key={name} onPress={() => onPick(name)} style={{ paddingHorizontal: 10, height: 28, borderRadius: 14, justifyContent: 'center', backgroundColor: t.cardAlt, borderWidth: 1, borderColor: t.border }}>
                    <Text style={{ color: t.text, fontSize: 12, fontWeight: '600' }}>{name}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ))}
        </View>
      ) : null}
    </Card>
  );
}

export function ExercisePicker({
  visible,
  onClose,
  onPick,
}: {
  visible: boolean;
  onClose: () => void;
  onPick: (ex: Exercise) => void;
}) {
  const t = useTheme();
  const [all, setAll] = useState<Exercise[]>([]);
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<MuscleGroup | 'all'>('all');
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newGroup, setNewGroup] = useState<MuscleGroup>('chest');
  const [newEquipment, setNewEquipment] = useState<Equipment>('machine');
  const [newKind, setNewKind] = useState<ExerciseKind>('weight');

  // create_exercise by voice bumps the version, so a new custom exercise shows here while the picker is open.
  const pickerVersion = useDataVersion();
  const load = useCallback(() => {
    if (pickerVersion < 0) return;
    getExercises().then(setAll);
  }, [pickerVersion]);
  useFocusEffect(load);

  const filtered = useMemo(
    () =>
      all.filter(
        (e) => (group === 'all' || e.muscleGroup === group) && matchesSearch(e.name, query),
      ),
    [all, query, group],
  );

  const createIt = async () => {
    if (!newName.trim()) return;
    await addCustomExercise(newName.trim(), newGroup, newEquipment, newGroup === 'cardio' ? 'weight' : newKind);
    setNewName('');
    setCreating(false);
    const refreshed = await getExercises();
    setAll(refreshed);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} transparent={false}>
      <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: SPACE.xxl + SPACE.lg }}>
        <Backdrop />
        <View style={{ paddingHorizontal: SPACE.lg }}>
          <Row style={{ justifyContent: 'space-between', marginBottom: SPACE.md }}>
            <H2>Pick an exercise</H2>
            <Pressable onPress={onClose} hitSlop={12}>
              <Ionicons name="close" size={22} color={t.textDim} />
            </Pressable>
          </Row>

          <View style={[styles.searchBox, { backgroundColor: t.card, borderColor: t.border }]}>
            <Ionicons name="search" size={15} color={t.textFaint} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search machines and lifts"
              placeholderTextColor={t.textFaint}
              style={{ flex: 1, color: t.text, fontSize: 15, marginLeft: SPACE.sm, height: 44 }}
              autoCorrect={false}
            />
          </View>

          <Row style={{ flexWrap: 'wrap', marginTop: SPACE.md }}>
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
        </View>

        <Screen>
          {creating ? (
            <Card style={{ marginBottom: SPACE.md }}>
              <H2>New exercise</H2>
              <View style={[styles.searchBox, { backgroundColor: t.cardAlt, borderColor: t.border, marginTop: SPACE.md }]}>
                <TextInput
                  value={newName}
                  onChangeText={setNewName}
                  placeholder="Exercise name"
                  placeholderTextColor={t.textFaint}
                  style={{ flex: 1, color: t.text, fontSize: 15, height: 44 }}
                  autoFocus
                />
              </View>
              <Row style={{ flexWrap: 'wrap', marginTop: SPACE.md }}>
                {(Object.keys(MUSCLE_LABEL) as MuscleGroup[]).map((g) => (
                  <Pressable
                    key={g}
                    onPress={() => setNewGroup(g)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: newGroup === g ? t.accent : t.cardAlt,
                        borderColor: newGroup === g ? t.accent : t.border,
                      },
                    ]}>
                    <Text style={{ color: newGroup === g ? t.accentText : t.text, fontSize: 12, fontWeight: '600' }}>
                      {MUSCLE_LABEL[g]}
                    </Text>
                  </Pressable>
                ))}
              </Row>
              <Row style={{ flexWrap: 'wrap', marginTop: SPACE.sm }}>
                {(Object.keys(EQUIPMENT_LABEL) as Equipment[]).map((eq) => (
                  <Pressable
                    key={eq}
                    onPress={() => setNewEquipment(eq)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: newEquipment === eq ? t.accent : t.cardAlt,
                        borderColor: newEquipment === eq ? t.accent : t.border,
                      },
                    ]}>
                    <Text style={{ color: newEquipment === eq ? t.accentText : t.text, fontSize: 12, fontWeight: '600' }}>
                      {EQUIPMENT_LABEL[eq]}
                    </Text>
                  </Pressable>
                ))}
              </Row>
              {newGroup !== 'cardio' ? (
                <>
                  <Text style={{ color: t.textDim, fontSize: 11, fontWeight: '700', marginTop: SPACE.md }}>HOW IT&apos;S MEASURED</Text>
                  <Row style={{ flexWrap: 'wrap', marginTop: SPACE.sm }}>
                    {(Object.keys(KIND_LABEL) as ExerciseKind[]).map((k) => (
                      <Pressable
                        key={k}
                        onPress={() => setNewKind(k)}
                        style={[
                          styles.chip,
                          {
                            backgroundColor: newKind === k ? t.accent : t.cardAlt,
                            borderColor: newKind === k ? t.accent : t.border,
                          },
                        ]}>
                        <Text style={{ color: newKind === k ? t.accentText : t.text, fontSize: 12, fontWeight: '600' }}>{KIND_LABEL[k]}</Text>
                      </Pressable>
                    ))}
                  </Row>
                </>
              ) : null}
              <Row style={{ marginTop: SPACE.md, gap: SPACE.sm }}>
                <Button title="Add" onPress={createIt} disabled={!newName.trim()} style={{ flex: 1 }} />
                <Button title="Cancel" variant="ghost" onPress={() => setCreating(false)} style={{ flex: 1 }} />
              </Row>
            </Card>
          ) : (
            <Button
              title="Machine not listed? Add your own"
              variant="secondary"
              onPress={() => setCreating(true)}
              style={{ marginBottom: SPACE.md }}
            />
          )}

          {filtered.map((ex) => (
            <Card key={ex.id} onPress={() => onPick(ex)} style={{ marginBottom: SPACE.sm, padding: SPACE.md }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <ExerciseThumb exercise={ex} size={40} />
                <View style={{ flex: 1, marginLeft: SPACE.md }}>
                  <Text style={{ color: t.text, fontWeight: '600', fontSize: 14 }}>{ex.name}</Text>
                  <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 2 }}>
                    {MUSCLE_LABEL[ex.muscleGroup as MuscleGroup] ?? ex.muscleGroup} ·{' '}
                    {EQUIPMENT_LABEL[ex.equipment as Equipment] ?? ex.equipment}
                    {ex.isCustom ? ' · custom' : ''}
                  </Text>
                </View>
                <Ionicons name="add-circle-outline" size={20} color={t.accent} />
              </Row>
            </Card>
          ))}
          {filtered.length === 0 ? <Muted>No match. Add it as a custom exercise.</Muted> : null}
        </Screen>
      </View>
    </Modal>
  );
}

function Metric({
  label,
  value,
  unit,
  color,
}: {
  label: string;
  value: string;
  unit?: string;
  color: string;
}) {
  const t = useTheme();
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <Text style={{ color, fontSize: 20, fontWeight: '800' }}>
        {value}
        {unit ? <Text style={{ fontSize: 12 }}>{unit}</Text> : null}
      </Text>
      <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 2 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  addExercise: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm,
    borderRadius: RADIUS.pill,
  },
  trophyBtn: {
    width: 38,
    height: 34,
    borderRadius: RADIUS.pill,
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
});
