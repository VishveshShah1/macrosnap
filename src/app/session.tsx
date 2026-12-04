import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Banner, Button, Card, Chip, H2, Muted, Row, Screen } from '@/components/kit';
import { ExercisePicker } from '@/app/(tabs)/workouts';
import { confirmDestructive } from '@/lib/confirm';
import { getExercises, getWorkoutForDay } from '@/lib/db';
import { useDataVersion } from '@/lib/dataVersion';
import { dayKey } from '@/lib/day';
import { useApp } from '@/lib/store';
import { MACRO, RADIUS, SPACE, useTheme } from '@/lib/theme';
import type { Exercise, ExerciseSession } from '@/lib/types';
import { kgToUnit } from '@/lib/units';
import { setLabel } from '@/lib/setFormat';
import { updateGymWidget } from '@/widget/update';
import {
  discardSession,
  finishSession,
  getActiveSession,
  getSession,
  planWorkout,
  sessionSummary,
  startSession,
  type PlanFocus,
  type PlannedExercise,
  type SessionSummary,
  type WorkoutSession,
} from '@/lib/workout';

const FOCUSES: { id: PlanFocus; label: string }[] = [
  { id: 'auto', label: 'Best for recovery' },
  { id: 'push', label: 'Push' },
  { id: 'pull', label: 'Pull' },
  { id: 'legs', label: 'Legs' },
  { id: 'upper', label: 'Upper' },
  { id: 'full', label: 'Full body' },
];

const clock = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h ? `${h}:` : ''}${String(m).padStart(h ? 2 : 1, '0')}:${String(sec).padStart(2, '0')}`;
};

/** Live workout: a running clock, the plan, everything logged so far, and a summary at the end. */
export default function SessionScreen() {
  const t = useTheme();
  const router = useRouter();
  const { setDay, unit } = useApp();
  const params = useLocalSearchParams<{ summary?: string; start?: string }>();
  // The "Start workout" home-screen shortcut opens here with start=1.
  const autoStarted = useRef(false);
  const [active, setActive] = useState<WorkoutSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessions, setSessions] = useState<ExerciseSession[]>([]);
  const [exercises, setExercises] = useState<Map<number, Exercise>>(new Map());
  const [now, setNow] = useState(Date.now());
  const [pickerOpen, setPickerOpen] = useState(false);
  const [focus, setFocus] = useState<PlanFocus>('auto');
  const [minutes, setMinutes] = useState(60);
  const [plan, setPlan] = useState<{ name: string; planned: PlannedExercise[] } | null>(null);
  const [planning, setPlanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<{ s: WorkoutSession; sum: SessionSummary } | null>(null);

  const load = useCallback(async () => {
    setExercises(new Map((await getExercises()).map((e) => [e.id, e])));
    if (params.summary) {
      // A finished session shows its summary (Finish here, or "finish my workout" by voice). One that is live again
      // (the voice Undo on that finish reopened it) or gone falls through to the live view below.
      const s = await getSession(Number(params.summary));
      if (s && s.endTs != null) {
        setSummary({ s, sum: await sessionSummary(s) });
        setLoading(false);
        return;
      }
    }
    setSummary(null);
    let a = await getActiveSession();
    if (params.start === '1' && !autoStarted.current) {
      // Only on the first load, whether or not a workout was already running: a later reload (a voice discard bumps
      // the data version) must never start a new empty workout on a screen a stale widget opened with start=1.
      autoStarted.current = true;
      if (!a) a = await startSession();
    }
    setActive(a);
    void updateGymWidget();
    if (a) {
      const all = await getWorkoutForDay(a.day);
      // Only what was logged since the session started.
      setSessions(all.map((x) => ({ ...x, sets: x.sets.filter((st) => st.timestamp >= a.startTs) })).filter((x) => x.sets.length));
    }
    setLoading(false);
  }, [params.summary, params.start]);
  const dataVersion = useDataVersion();
  useFocusEffect(
    useCallback(() => {
      // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
      if (dataVersion < 0) return;
      load();
    }, [load, dataVersion]),
  );
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);

  const openExercise = (id: number) => {
    // Sessions log to today, whatever day the Gym tab was showing.
    setDay(dayKey());
    router.push({ pathname: '/log-exercise', params: { id: String(id) } });
  };

  if (loading) return <Screen edges={[]}><ActivityIndicator color={t.accent} /></Screen>;

  /* ---------------------------------------------------------- summary */
  if (summary) {
    const { s, sum } = summary;
    return (
      <Screen edges={[]}>
        <Card style={{ marginBottom: SPACE.md, alignItems: 'center' }}>
          <Ionicons name="checkmark-circle" size={40} color={t.accent} />
          <Text style={{ color: t.text, fontSize: 24, fontWeight: '800', marginTop: SPACE.sm }}>{s.name ?? 'Workout'} done</Text>
          <Muted>{sum.muscles.join(' · ') || 'No sets logged'}</Muted>
          <Row style={{ justifyContent: 'space-around', alignSelf: 'stretch', marginTop: SPACE.lg }}>
            <Stat label="minutes" value={String(sum.minutes)} />
            <Stat label="sets" value={String(sum.workSets)} />
            <Stat label={`${unit} volume`} value={String(Math.round(kgToUnit(sum.volumeKg, unit)))} />
            <Stat label="PRs" value={String(sum.prs)} colour={sum.prs ? MACRO.fat : undefined} />
          </Row>
        </Card>
        {sum.exercises.map((e) => (
          <Card key={e.exercise.id} style={{ marginBottom: SPACE.sm, padding: SPACE.md }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Text style={{ color: t.text, fontWeight: '700', flex: 1 }}>{e.exercise.name}</Text>
              {e.pr ? (
                <Row>
                  <Ionicons name="trophy" size={13} color={MACRO.fat} />
                  <Text style={{ color: MACRO.fat, fontWeight: '800', fontSize: 11, marginLeft: 3 }}>PR</Text>
                </Row>
              ) : null}
            </Row>
            <Text style={{ color: t.textDim, fontSize: 12, marginTop: 2 }}>
              {e.sets} set{e.sets === 1 ? '' : 's'}
              {e.best ? ` · best ${setLabel(e.best, e.exercise.kind, unit)}` : ''}
            </Text>
          </Card>
        ))}
        <Button title="Done" onPress={() => router.back()} style={{ marginTop: SPACE.md }} />
      </Screen>
    );
  }

  /* ------------------------------------------------------- not started */
  if (!active) {
    return (
      <Screen edges={[]}>
        {error ? <Banner tone="danger">{error}</Banner> : null}
        <Card style={{ marginBottom: SPACE.md }}>
          <H2>Start a workout</H2>
          <Muted style={{ marginTop: 2 }}>A clock runs while you train; finish to get a summary, PRs and XP.</Muted>
          <Button title="Start empty workout" onPress={async () => { setActive(await startSession()); void updateGymWidget(); }} style={{ marginTop: SPACE.md }} />
        </Card>

        <Card style={{ marginBottom: SPACE.md }}>
          <Row>
            <Ionicons name="sparkles-outline" size={16} color={t.accent} />
            <Text style={{ color: t.text, fontWeight: '700', fontSize: 17, marginLeft: 6 }}>Plan it with AI</Text>
          </Row>
          <Muted style={{ marginTop: 2 }}>Builds a session from your exercise list around what&apos;s recovered and what you did lately. Uses your AI key.</Muted>
          <Text style={{ color: t.textDim, fontSize: 12, fontWeight: '700', marginTop: SPACE.md }}>FOCUS</Text>
          <Row style={{ flexWrap: 'wrap', marginTop: SPACE.sm }}>
            {FOCUSES.map((f) => (
              <Chip key={f.id} label={f.label} selected={focus === f.id} onPress={() => setFocus(f.id)} />
            ))}
          </Row>
          <Text style={{ color: t.textDim, fontSize: 12, fontWeight: '700', marginTop: SPACE.sm }}>TIME</Text>
          <Row style={{ flexWrap: 'wrap', marginTop: SPACE.sm }}>
            {[30, 45, 60, 75, 90].map((m) => (
              <Chip key={m} label={`${m} min`} selected={minutes === m} onPress={() => setMinutes(m)} />
            ))}
          </Row>
          <Button
            title={planning ? 'Planning…' : plan ? 'Plan again' : 'Plan my workout'}
            variant="secondary"
            loading={planning}
            onPress={async () => {
              setPlanning(true);
              setError(null);
              try {
                setPlan(await planWorkout(focus, minutes));
              } catch (e) {
                setError(e instanceof Error ? e.message : String(e));
              } finally {
                setPlanning(false);
              }
            }}
            style={{ marginTop: SPACE.sm }}
          />
          {plan ? (
            <View style={{ marginTop: SPACE.md }}>
              <Text style={{ color: t.text, fontSize: 20, fontWeight: '800' }}>{plan.name}</Text>
              {plan.planned.map((p, i) => (
                <View key={i} style={{ paddingVertical: 7, borderTopWidth: 1, borderTopColor: t.border }}>
                  <Row style={{ justifyContent: 'space-between' }}>
                    <Text style={{ color: t.text, fontWeight: '700', flex: 1 }}>{exercises.get(p.exerciseId)?.name}</Text>
                    <Text style={{ color: t.textDim, fontWeight: '700' }}>
                      {p.sets} × {p.reps}{exercises.get(p.exerciseId)?.kind === 'timed' ? ' s' : ''}
                    </Text>
                  </Row>
                  {p.note ? <Text style={{ color: t.textDim, fontSize: 12, marginTop: 2 }}>{p.note}</Text> : null}
                </View>
              ))}
              <Button title="Start this workout" onPress={async () => { setActive(await startSession(plan.name, plan.planned)); setPlan(null); void updateGymWidget(); }} style={{ marginTop: SPACE.md }} />
            </View>
          ) : null}
        </Card>
      </Screen>
    );
  }

  /* ------------------------------------------------------------- live */
  const logged = new Map(sessions.map((s) => [s.exercise.id, s]));
  const extra = sessions.filter((s) => !active.planned.some((p) => p.exerciseId === s.exercise.id));
  const workSets = sessions.reduce((a, s) => a + s.sets.filter((x) => x.setType !== 'warmup').length, 0);
  const volume = sessions.reduce((a, s) => a + s.sets.filter((x) => x.setType !== 'warmup').reduce((v, x) => v + x.weightKg * x.reps, 0), 0);

  const row = (exId: number, target?: PlannedExercise) => {
    const s = logged.get(exId);
    const done = s ? s.sets.filter((x) => x.setType !== 'warmup').length : 0;
    const ss = s?.sets.find((x) => x.superset)?.superset;
    const complete = target ? done >= target.sets : done > 0;
    return (
      <Card key={exId} onPress={() => openExercise(exId)} style={{ marginBottom: SPACE.sm, padding: SPACE.md }}>
        <Row>
          <Ionicons name={complete ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={complete ? t.accent : t.textFaint} />
          <View style={{ flex: 1, marginLeft: SPACE.sm }}>
            <Row>
              {ss ? (
                <View style={{ backgroundColor: MACRO.carbs, borderRadius: 6, paddingHorizontal: 5, marginRight: 6 }}>
                  <Text style={{ color: '#fff', fontSize: 10, fontWeight: '800' }}>{ss}</Text>
                </View>
              ) : null}
              <Text style={{ color: t.text, fontWeight: '700', fontSize: 15, flex: 1 }} numberOfLines={1}>
                {exercises.get(exId)?.name ?? 'Exercise'}
              </Text>
            </Row>
            <Text style={{ color: t.textDim, fontSize: 12, marginTop: 2 }}>
              {target ? `${done}/${target.sets} sets · target ${target.reps}${exercises.get(exId)?.kind === 'timed' ? ' s' : ' reps'}` : `${done} set${done === 1 ? '' : 's'}`}
              {s?.bestSet ? ` · best ${setLabel(s.bestSet, s.exercise.kind, unit)}` : ''}
            </Text>
            {target?.note ? <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 2 }}>{target.note}</Text> : null}
          </View>
          <Ionicons name="chevron-forward" size={16} color={t.textFaint} />
        </Row>
      </Card>
    );
  };

  return (
    <Screen edges={[]}>
      <Card style={{ marginBottom: SPACE.md, alignItems: 'center' }}>
        <Text style={{ color: t.textDim, fontSize: 12, fontWeight: '700', letterSpacing: 0.5 }}>{(active.name ?? 'Workout').toUpperCase()} · IN PROGRESS</Text>
        <Text style={{ color: t.text, fontSize: 52, fontWeight: '800', letterSpacing: -2, fontVariant: ['tabular-nums'] }}>{clock(now - active.startTs)}</Text>
        <Row style={{ justifyContent: 'space-around', alignSelf: 'stretch', marginTop: SPACE.sm }}>
          <Stat label="exercises" value={String(sessions.length)} />
          <Stat label="sets" value={String(workSets)} />
          <Stat label={`${unit} volume`} value={String(Math.round(kgToUnit(volume, unit)))} />
        </Row>
      </Card>

      {active.planned.length ? <H2>Plan</H2> : null}
      <View style={{ marginTop: active.planned.length ? SPACE.sm : 0 }}>{active.planned.map((p) => row(p.exerciseId, p))}</View>
      {extra.length ? <H2>Also logged</H2> : null}
      <View style={{ marginTop: extra.length ? SPACE.sm : 0 }}>{extra.map((s) => row(s.exercise.id))}</View>
      {!active.planned.length && !extra.length ? <Muted style={{ marginBottom: SPACE.md }}>Add your first exercise. Pair two with the Superset chips on the Log sets screen.</Muted> : null}

      <Pressable onPress={() => setPickerOpen(true)} style={[{ height: 48, borderRadius: RADIUS.lg, borderWidth: 1, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', borderColor: t.border, marginBottom: SPACE.lg }]}>
        <Ionicons name="add" size={18} color={t.accent} />
        <Text style={{ color: t.accent, fontWeight: '700', marginLeft: 4 }}>Add exercise</Text>
      </Pressable>

      <Button
        title="Finish workout"
        onPress={async () => {
          await finishSession(active.id);
          void updateGymWidget();
          router.replace({ pathname: '/session', params: { summary: String(active.id) } });
        }}
      />
      <Button
        title="Discard workout"
        variant="ghost"
        onPress={() =>
          confirmDestructive('Discard workout', 'Stop this session? Sets you logged stay in your log.', 'Discard', async () => {
            await discardSession(active.id);
            void updateGymWidget();
            router.back();
          })
        }
        style={{ marginTop: SPACE.sm }}
      />

      <ExercisePicker
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onPick={(ex) => {
          setPickerOpen(false);
          openExercise(ex.id);
        }}
      />
    </Screen>
  );
}

function Stat({ label, value, colour }: { label: string; value: string; colour?: string }) {
  const t = useTheme();
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ color: colour ?? t.text, fontSize: 20, fontWeight: '800' }}>{value}</Text>
      <Text style={{ color: t.textFaint, fontSize: 11 }}>{label}</Text>
    </View>
  );
}
