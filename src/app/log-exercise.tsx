import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Button, Card, H1, H2, Muted, Row, Screen } from '@/components/kit';
import { RestTimer, type RestCommand } from '@/components/rest-timer';
import { RulerPicker } from '@/components/ruler-picker';
import { ExerciseThumb } from '@/components/exercise-thumb';
import { MACRO, RADIUS, SPACE, useTheme } from '@/lib/theme';
import {
  addCardioEntry,
  currentBodyweightKg,
  deleteCardioEntry,
  deleteWorkoutSet,
  estimate1RM,
  getCardioForDay,
  getExercisePR,
  getExercisePRHistory,
  getExercises,
  getLastCardioFor,
  getLastSessionFor,
  getTargetSetsFor,
  getWorkoutForDay,
  type PRRecord,
} from '@/lib/db';
import { useDataVersion } from '@/lib/dataVersion';
import { logSetFor, undoLoggedSet } from '@/lib/gymActions';
import { getRestSeconds, setRestSeconds } from '@/lib/settings';
import { useApp } from '@/lib/store';
import { barStep, kgToUnit, unitToKg, type WeightUnit } from '@/lib/units';
import { prettyDay } from '@/lib/day';
import { bodyweightShare, EQUIPMENT_LABEL, KIND_LABEL, MUSCLE_LABEL, type Equipment, type ExerciseKind, type MuscleGroup } from '@/lib/exercises';
import { beats, formatDuration, loadLabel, setLabel } from '@/lib/setFormat';
import { ExerciseGuideCard } from '@/components/exercise-guide';
import type { CardioEntry, Exercise, SetType, WorkoutSet } from '@/lib/types';
import { BAR, platesPerSide, suggestNext, type Suggestion } from '@/lib/workout';
import { setSupersetFor } from '@/lib/db';
import { startVoice, voiceSupported, type VoiceHandle } from '@/lib/voice';
import {
  registerCardioScreen,
  registerExerciseScreen,
  type CardioScreenHandle,
  type ExerciseScreenHandle,
  type VoiceSetOutcome,
} from '@/lib/voiceRegistry';
import { parseSpokenSet, voiceExample } from '@/lib/voiceSet';
import { updateGymWidget } from '@/widget/update';

/** Keeps converted weights readable — 102.5 rather than 102.49999999. */
function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export default function LogExerciseScreen() {
  const t = useTheme();
  const router = useRouter();
  const { day, unit, setUnit } = useApp();
  const params = useLocalSearchParams<{ id?: string }>();
  const exerciseId = params.id ? parseInt(params.id, 10) : 0;

  const [exercise, setExercise] = useState<Exercise | null>(null);
  const dataVersion = useDataVersion();

  const load = useCallback(async () => {
    // Read, not only listed: the React Compiler memoizes a callback on what it reads, so a listed-only version would be
    // dropped and a voice change would never reload this (never true).
    if (dataVersion < 0) return;
    const exercises = await getExercises();
    setExercise(exercises.find((e) => e.id === exerciseId) ?? null);
  }, [exerciseId, dataVersion]);

  // On focus rather than mount: coming back from the photo screen has to pick
  // up the new picture without leaving and reopening the exercise.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (!exercise) {
    return (
      <Screen>
        <Muted>Loading…</Muted>
      </Screen>
    );
  }

  const isCardio = exercise.muscleGroup === 'cardio';

  return (
    <Screen edges={[]}>
      <Row>
        {/* Tap the thumbnail to photograph the actual machine at your gym. */}
        <Pressable
          onPress={() =>
            router.push({ pathname: '/exercise-photo', params: { id: String(exercise.id) } })
          }
          style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
          <ExerciseThumb exercise={exercise} size={54} />
          {!exercise.photoUri ? (
            <View style={[styles.cameraDot, { backgroundColor: t.accent, borderColor: t.bg }]}>
              <Ionicons name="camera" size={10} color={t.accentText} />
            </View>
          ) : null}
        </Pressable>
        <View style={{ flex: 1, marginLeft: SPACE.md, minWidth: 0 }}>
          <H1>{exercise.name}</H1>
          <Muted>
            {MUSCLE_LABEL[exercise.muscleGroup as MuscleGroup] ?? exercise.muscleGroup} ·{' '}
            {/* "Bodyweight · Bodyweight + added" says it twice; the kind is enough there. */}
            {exercise.kind !== 'weight' && exercise.equipment === 'bodyweight'
              ? KIND_LABEL[exercise.kind]
              : `${EQUIPMENT_LABEL[exercise.equipment as Equipment] ?? exercise.equipment}${exercise.kind !== 'weight' ? ` · ${KIND_LABEL[exercise.kind]}` : ''}`}
          </Muted>
        </View>
      </Row>

      {!isCardio ? <ExerciseGuideCard exercise={exercise} /> : null}

      {isCardio ? (
        <CardioPanel exercise={exercise} day={day} />
      ) : (
        <StrengthPanel
          exercise={exercise}
          day={day}
          unit={unit}
          setUnit={setUnit}
        />
      )}

      <Button title="Done" variant="ghost" onPress={() => router.back()} style={{ marginTop: SPACE.xl }} />
    </Screen>
  );
}

/* ------------------------------------------------------------- strength */

/** Ruler range and wording for the weight field, which means something different per kind. */
const WEIGHT_FIELD: Record<ExerciseKind, { label: string; maxKg: number; maxLb: number }> = {
  weight: { label: 'WEIGHT', maxKg: 320, maxLb: 700 },
  bodyweight: { label: 'ADDED WEIGHT', maxKg: 100, maxLb: 220 },
  assisted: { label: 'ASSIST', maxKg: 120, maxLb: 260 },
  timed: { label: 'ADDED WEIGHT (OPTIONAL)', maxKg: 60, maxLb: 130 },
};

function StrengthPanel({
  exercise,
  day,
  unit,
  setUnit,
}: {
  exercise: Exercise;
  day: string;
  unit: 'kg' | 'lb';
  setUnit: (u: 'kg' | 'lb') => Promise<void>;
}) {
  const t = useTheme();
  const kind = exercise.kind;
  const timed = kind === 'timed';
  const bodyKind = kind === 'bodyweight' || kind === 'assisted';
  const share = bodyweightShare(exercise.name);
  const [todaySets, setTodaySets] = useState<WorkoutSet[]>([]);
  const [last, setLast] = useState<{ day: string; sets: WorkoutSet[] } | null>(null);
  const [pr, setPr] = useState<WorkoutSet | null>(null);
  const [prHistory, setPrHistory] = useState<PRRecord[]>([]);
  const [showAllPRs, setShowAllPRs] = useState(false);
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');
  const [seconds, setSeconds] = useState('');
  const [bodyweight, setBodyweight] = useState<number | null>(null);
  const [restSeconds, setRestSecondsState] = useState(120);
  // Rest started or stopped by the voice assistant through this screen's handle (sets start it in logSetFor).
  const [restCommand, setRestCommand] = useState<RestCommand | undefined>(undefined);
  const [target, setTarget] = useState<{ target: number; routineName: string } | null>(null);
  const [setType, setSetType] = useState<SetType>('normal');
  const [rpe, setRpe] = useState<number | null>(null);
  const [superset, setSuperset] = useState<string | null>(null);
  // Bumped by the voice assistant after it changes data (a set for this exercise logged another way, the rest length).
  const dataVersion = useDataVersion();

  const load = useCallback(async () => {
    // Read, not only listed, as above: the compiler skips this component today (its eslint-disable), but a set the
    // assistant logs for this exercise another way must reload the panel even if that changes (never true).
    if (dataVersion < 0) return;
    const [sessions, lastSession, best, history, setTarget_, bw] = await Promise.all([
      getWorkoutForDay(day),
      getLastSessionFor(exercise.id, day),
      getExercisePR(exercise.id),
      getExercisePRHistory(exercise.id),
      getTargetSetsFor(exercise.id, day),
      currentBodyweightKg(),
    ]);
    setTarget(setTarget_);
    const mine = sessions.find((s) => s.exercise.id === exercise.id)?.sets ?? [];
    setTodaySets(mine);
    // A Say-your-set line whose set is gone (deleted by voice) loses its Undo: after a voice Undo re-inserted that
    // same id, the stale button would delete it again. Lines without a logged set (what was missing) stay.
    setSpoken((s) => (s?.loggedId != null && !mine.some((x) => x.id === s.loggedId) ? null : s));
    setSuperset(mine.find((x) => x.superset)?.superset ?? null);
    setLast(lastSession);
    setPr(best);
    setPrHistory(history);
    setBodyweight(bw);
  }, [exercise.id, day, dataVersion]);

  useEffect(() => {
    load();
    getRestSeconds().then(setRestSecondsState);
  }, [load]);

  const suggestion: Suggestion | null = last ? suggestNext(last.sets, unit, kind) : null;

  /** What a logged set had on the weight ruler: the load, the weight added, or the assist. */
  const enteredKg = (s: WorkoutSet) => (bodyKind && s.bodyweightKg != null ? (s.addedKg ?? 0) : s.weightKg);
  /** Puts a set on the rulers, the weight in `u` (default: this render's unit; the voice assistant passes the unit the
   *  screen is about to show, when it switched units a moment ago). */
  const fill = (s: WorkoutSet, u: WeightUnit = unit) => {
    const entered = enteredKg(s);
    setWeight(entered > 0 ? String(round1(kgToUnit(entered, u))) : '');
    if (timed) setSeconds(s.durationS ? String(s.durationS) : '');
    else setReps(String(s.reps));
  };
  const applySuggestion = (sg: Suggestion) => {
    setWeight(sg.weight > 0 ? String(sg.weight) : '');
    if (timed) setSeconds(sg.seconds ? String(sg.seconds) : '');
    else setReps(String(sg.reps));
  };

  useEffect(() => {
    if (weight || reps || seconds) return;
    const source = [...todaySets].reverse().find((x) => x.setType !== 'warmup');
    if (source) fill(source);
    else if (suggestion) applySuggestion(suggestion);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todaySets, last, weight, reps, seconds, unit]);

  const weightN = parseFloat(weight);
  const repsN = parseInt(reps, 10);
  const secondsN = parseInt(seconds, 10);
  const needsBodyweight = bodyKind && bodyweight == null;
  const canAdd = !needsBodyweight && (timed ? Number.isFinite(secondsN) && secondsN > 0 : Number.isFinite(repsN) && repsN > 0);

  /**
   * Saves one set from what was entered (kg as entered: the load, the weight added, or the assist) through
   * logSetFor(), the set logger the voice assistant uses too: load rules, superset label, PR check, the rest start
   * (the timer below follows it through onRestChange) and the Gym widget, in one place.
   */
  const saveSet = async (
    v: { enteredKg: number; reps: number; seconds: number; type: SetType; rpe: number | null },
    fromAssistant = false,
    labelUnit: WeightUnit = unit,
  ): Promise<VoiceSetOutcome> => {
    const r = await logSetFor({
      exercise,
      enteredKg: v.enteredKg,
      reps: v.reps,
      seconds: v.seconds,
      setType: v.type,
      rpe: v.rpe,
      day,
      // The label's unit only: the load is already in kg.
      unit: labelUnit,
      // What the chips show: a pairing picked before the day's first set exists only here.
      superset,
      restSeconds,
      // No notification permission dialog in the middle of a voice conversation.
      askPermission: !fromAssistant,
    });
    if (r.ok) {
      // One-off tags reset after each set; the superset pairing stays.
      setSetType('normal');
      setRpe(null);
      await load();
    }
    return r;
  };

  const addSet = async () => {
    if (!canAdd) return;
    setSpoken(null);
    const r = await saveSet({ enteredKg: Number.isFinite(weightN) ? unitToKg(weightN, unit) : 0, reps: repsN, seconds: secondsN, type: setType, rpe });
    // Only when something changed underneath (the body weight went away since this screen loaded).
    if (!r.ok) setSpoken({ heard: '', error: r.error });
  };

  // "Say your set": what was heard, logged straight away with an Undo, or what was missing. Sets the voice assistant
  // logs for this exercise come through here too (the handle below), so they land exactly like Say your set.
  const [spoken, setSpoken] = useState<{ heard: string; loggedId?: number; label?: string; error?: string } | null>(null);
  /**
   * `unitOverride`: the unit the words are in, from the voice assistant. It can be newer than this render's `unit`:
   * "switch to pounds and log 135 for 10" reaches here before the screen re-renders in pounds. The spoken weight, the
   * example, the label and the weight written back to the ruler (which the next render shows in that unit) use it.
   */
  const spokenSet = async (
    heard: string,
    forcedType: SetType | null = null,
    fromAssistant = false,
    unitOverride?: WeightUnit,
  ): Promise<VoiceSetOutcome> => {
    const spokenUnit = unitOverride ?? unit;
    const example = voiceExample(kind, spokenUnit);
    const result = parseSpokenSet(heard, { unit: spokenUnit, kind });
    if (!result.ok) {
      const error = `${result.message} Try ${example}.`;
      setSpoken({ heard, error });
      return { ok: false, error };
    }
    if (needsBodyweight) {
      const error = 'Log your body weight first: it counts toward the load.';
      setSpoken({ heard, error });
      return { ok: false, error };
    }
    const p = result.set;
    // A weight not said comes off the ruler, which shows its number in this render's unit (what the person saw).
    const enteredKg = p.weightKg ?? (Number.isFinite(weightN) ? unitToKg(weightN, unit) : 0);
    const reps = p.reps ?? (p.same && Number.isFinite(repsN) && repsN > 0 ? repsN : null);
    const seconds = p.seconds ?? (p.same && Number.isFinite(secondsN) && secondsN > 0 ? secondsN : null);
    const showWeight = () => setWeight(enteredKg > 0 ? String(round1(kgToUnit(enteredKg, spokenUnit))) : '');
    if ((timed && seconds == null) || (!timed && reps == null)) {
      // Keep the weight that was heard, so tapping Add set (or saying the reps) finishes it.
      if (p.weightKg != null) showWeight();
      const ask = timed ? 'How long did you hold it?' : 'How many reps?';
      setSpoken({ heard, error: `${ask} Try ${example}.` });
      return { ok: false, error: ask };
    }
    // Leave the fields showing what was logged, so "same again" repeats it.
    showWeight();
    if (timed) setSeconds(String(seconds));
    else setReps(String(reps));
    // A set type said in the words wins, then one the assistant heard, then the chip.
    const r = await saveSet(
      { enteredKg, reps: reps ?? 0, seconds: seconds ?? 0, type: p.setType ?? forcedType ?? setType, rpe: p.rpe ?? rpe },
      fromAssistant,
      spokenUnit,
    );
    setSpoken(r.ok ? { heard, loggedId: r.id, label: r.label } : { heard, error: r.error });
    return r;
  };

  /** The voice assistant's "same again": the last set logged on this screen's day, once more (its set type kept, not its RPE). */
  const repeatLast = async (unitOverride?: WeightUnit): Promise<VoiceSetOutcome> => {
    const shownUnit = unitOverride ?? unit;
    const source = todaySets[todaySets.length - 1];
    if (!source) return { ok: false, error: `There isn't a set of ${exercise.name} to repeat yet.` };
    fill(source, shownUnit);
    const r = await saveSet({ enteredKg: enteredKg(source), reps: source.reps, seconds: source.durationS ?? 0, type: source.setType, rpe: null }, true, shownUnit);
    setSpoken(r.ok ? { heard: '', loggedId: r.id, label: r.label } : { heard: '', error: r.error });
    return r;
  };

  /** The voice assistant's Undo for a set it logged here: the set goes, and so does its rest if that is still running. */
  const undoVoiceSet = async (id: number) => {
    await undoLoggedSet(id);
    setSpoken((s) => (s?.loggedId === id ? null : s));
    await load();
  };

  const commandRest = (action: 'start' | 'stop', seconds?: number) =>
    setRestCommand((c) => ({ n: (c?.n ?? 0) + 1, action, seconds, askPermission: false }));

  // While this screen is in front, the voice assistant reaches it through a handle (voiceRegistry.ts). The handle
  // stays the same for this exercise; its methods read `live`, refreshed every render, so they always see the
  // current rulers, chips, day and body weight. Registered on focus rather than mount: a screen pushed on top (the
  // workout, another exercise) takes over, and coming back registers this one again.
  const live = useRef({ exercise, day, spokenSet, repeatLast, undoVoiceSet, commandRest });
  live.current = { exercise, day, spokenSet, repeatLast, undoVoiceSet, commandRest };
  useFocusEffect(
    useCallback(() => {
      const handle: ExerciseScreenHandle = {
        exerciseId: exercise.id,
        get name() {
          return live.current.exercise.name;
        },
        get kind() {
          return live.current.exercise.kind;
        },
        get day() {
          return live.current.day;
        },
        logSpoken: (text, type, unit) => live.current.spokenSet(text, type ?? null, true, unit),
        repeatLast: (unit) => live.current.repeatLast(unit),
        undoSet: (id) => live.current.undoVoiceSet(id),
        startRest: (seconds) => live.current.commandRest('start', seconds),
        stopRest: () => live.current.commandRest('stop'),
      };
      return registerExerciseScreen(handle);
    }, [exercise.id]),
  );
  const undoSpoken = async () => {
    if (spoken?.loggedId == null) return;
    await deleteWorkoutSet(spoken.loggedId);
    setSpoken(null);
    await load();
    void updateGymWidget();
  };

  const changeRest = async (s: number) => {
    const rounded = Math.round(s);
    setRestSecondsState(rounded);
    await setRestSeconds(rounded);
  };

  const workToday = todaySets.filter((x) => x.setType !== 'warmup');
  const todayVolume = workToday.reduce((s, x) => s + x.weightKg * x.reps, 0);
  const todayHeld = workToday.reduce((s, x) => s + (x.durationS ?? 0), 0);
  const field = WEIGHT_FIELD[kind];
  const bwText = bodyweight != null ? `${round1(kgToUnit(bodyweight, unit))} ${unit}` : null;
  const showPr = !!pr && (timed ? (pr.durationS ?? 0) > 0 : pr.weightKg > 0);

  const suggestionText = (sg: Suggestion) => {
    if (timed) return `${formatDuration(sg.seconds ?? 0)}${sg.weight > 0 ? ` · +${sg.weight} ${unit}` : ''}`;
    if (kind === 'bodyweight') return `BW${sg.weight > 0 ? ` + ${sg.weight} ${unit}` : ''} × ${sg.reps}`;
    if (kind === 'assisted') return `${sg.weight > 0 ? `Assist ${sg.weight} ${unit}` : 'No assist'} × ${sg.reps}`;
    return `${sg.weight > 0 ? `${sg.weight} ${unit} × ` : ''}${sg.reps}`;
  };

  return (
    <>
      {last ? (
        <Card style={{ marginTop: SPACE.lg, marginBottom: SPACE.md }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <H2>Last time</H2>
            <Text style={{ color: t.textFaint, fontSize: 12 }}>{prettyDay(last.day)}</Text>
          </Row>
          <View style={{ marginTop: SPACE.sm }}>
            {last.sets.map((s, i) => (
              <Row key={s.id} style={{ justifyContent: 'space-between', paddingVertical: 3 }}>
                <Text style={{ color: t.textFaint, fontSize: 12, width: 44 }}>Set {i + 1}</Text>
                <Text style={{ color: t.textDim, fontSize: 13, flex: 1 }}>{withReps(setLabel(s, kind, unit), timed)}</Text>
                <Pressable onPress={() => fill(s)} hitSlop={8}>
                  <Text style={{ color: t.accent, fontSize: 12, fontWeight: '700' }}>use</Text>
                </Pressable>
              </Row>
            ))}
          </View>
        </Card>
      ) : null}

      {showPr && pr ? (
        <Card style={{ marginBottom: SPACE.md }}>
          <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <Row>
              <Ionicons name="trophy" size={16} color={MACRO.fat} />
              <H2>{'  '}Personal record</H2>
            </Row>
            {prHistory.length > 1 ? (
              <Pressable onPress={() => setShowAllPRs((v) => !v)} hitSlop={8}>
                <Text style={{ color: t.accent, fontSize: 12, fontWeight: '700' }}>
                  {showAllPRs ? 'hide' : `${prHistory.length - 1} past`}
                </Text>
              </Pressable>
            ) : null}
          </Row>

          {timed ? (
            <>
              <Text style={{ color: MACRO.fat, fontSize: 30, fontWeight: '800', letterSpacing: -1, marginTop: SPACE.md }}>
                {formatDuration(pr.durationS ?? 0)}
              </Text>
              <Text style={{ color: t.textFaint, fontSize: 12, marginTop: 2 }}>
                longest hold{pr.weightKg > 0 ? ` with +${round1(kgToUnit(pr.weightKg, unit))} ${unit}` : ''}
                {prHistory.length > 0 ? ` · set on ${prettyDay(prHistory[prHistory.length - 1].day)}` : ''}
              </Text>
            </>
          ) : (
            <>
              <Row style={{ marginTop: SPACE.md, alignItems: 'baseline' }}>
                <Text style={{ color: MACRO.fat, fontSize: bodyKind ? 26 : 30, fontWeight: '800', letterSpacing: -1 }}>
                  {bodyKind ? loadLabel(pr, kind, unit) : round1(kgToUnit(pr.weightKg, unit))}
                </Text>
                <Text style={{ color: t.textDim, fontSize: 15, fontWeight: '700', marginLeft: 4 }}>
                  {bodyKind ? '' : `${unit} `}× {pr.reps}
                </Text>
              </Row>
              <Text style={{ color: t.textFaint, fontSize: 12, marginTop: 2 }}>
                est. 1 rep max {round1(kgToUnit(estimate1RM(pr.weightKg, pr.reps), unit))} {unit}
                {bodyKind ? ' incl. body weight' : ''}
                {prHistory.length > 0 ? ` · set on ${prettyDay(prHistory[prHistory.length - 1].day)}` : ''}
              </Text>
            </>
          )}

          {showAllPRs ? (
            <View style={{ marginTop: SPACE.lg, borderTopWidth: 1, borderTopColor: t.border, paddingTop: SPACE.md }}>
              <Text style={{ color: t.textDim, fontSize: 11, fontWeight: '700', marginBottom: SPACE.sm }}>
                EVERY RECORD, NEWEST FIRST
              </Text>
              {[...prHistory].reverse().map((record, i, arr) => {
                const previous = arr[i + 1];
                const gain = previous
                  ? timed
                    ? (record.set.durationS ?? 0) - (previous.set.durationS ?? 0)
                    : record.weightKg - previous.weightKg
                  : 0;
                return (
                  <Row key={`${record.day}-${i}`} style={{ justifyContent: 'space-between', paddingVertical: 5 }}>
                    <Text style={{ color: t.textFaint, fontSize: 12, width: 82 }}>
                      {prettyDay(record.day)}
                    </Text>
                    <Text
                      style={{
                        color: i === 0 ? t.text : t.textDim,
                        fontSize: 13,
                        fontWeight: i === 0 ? '700' : '500',
                        flex: 1,
                      }}>
                      {setLabel(record.set, kind, unit)}
                    </Text>
                    {gain > 0 ? (
                      <Text style={{ color: t.accent, fontSize: 12, fontWeight: '600' }}>
                        +{timed ? `${gain} s` : round1(kgToUnit(gain, unit))}
                      </Text>
                    ) : (
                      <Text style={{ color: t.textFaint, fontSize: 12 }}>{previous ? 'more reps' : 'first'}</Text>
                    )}
                  </Row>
                );
              })}
            </View>
          ) : null}
        </Card>
      ) : null}

      {suggestion ? (
        <Card style={{ marginBottom: SPACE.md }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: t.textDim, fontSize: 11, fontWeight: '700', letterSpacing: 0.4 }}>SUGGESTED TODAY</Text>
              <Text style={{ color: t.text, fontSize: 22, fontWeight: '800', marginTop: 2 }}>{suggestionText(suggestion)}</Text>
              <Text style={{ color: t.textDim, fontSize: 12, marginTop: 2, lineHeight: 17 }}>{suggestion.reason}</Text>
            </View>
            <Pressable onPress={() => applySuggestion(suggestion)} style={[styles.useBtn, { backgroundColor: t.accent }]}>
              <Text style={{ color: t.accentText, fontWeight: '800', fontSize: 13 }}>Use</Text>
            </Pressable>
          </Row>
        </Card>
      ) : null}

      <RestTimer seconds={restSeconds} onChangeSeconds={changeRest} command={restCommand} label={exercise.name} />

      <SayYourSet
        example={voiceExample(kind, unit)}
        spoken={spoken}
        onStart={() => setSpoken(null)}
        onHeard={(heard) => {
          void spokenSet(heard);
        }}
        onError={(error) => setSpoken({ heard: '', error })}
        onUndo={undoSpoken}
      />

      <Card style={{ marginBottom: SPACE.md }}>
        {timed ? (
          <>
            <Text style={[styles.inputLabel, { color: t.textDim, marginBottom: 0 }]}>TIME HELD</Text>
            <Row style={{ justifyContent: 'center', alignItems: 'baseline', marginTop: SPACE.xs }}>
              <TextInput
                value={seconds === '' ? '0' : seconds}
                onChangeText={setSeconds}
                keyboardType="number-pad"
                selectTextOnFocus
                accessibilityLabel="Seconds value"
                style={[styles.bigValue, { color: t.text, width: Math.max(1, (seconds || '0').length) * 25 + 10 }]}
              />
              <Text style={{ color: t.textDim, fontSize: 16, fontWeight: '700', marginLeft: 4 }}>s</Text>
              {Number.isFinite(secondsN) && secondsN >= 60 ? (
                <Text style={{ color: t.textFaint, fontSize: 14, fontWeight: '700', marginLeft: 8 }}>({formatDuration(secondsN)})</Text>
              ) : null}
            </Row>
            <RulerPicker
              label="Seconds"
              value={Number.isFinite(secondsN) ? secondsN : 0}
              onChange={(v) => setSeconds(String(v))}
              max={600}
              step={5}
              majorEvery={6}
              formatMajor={(v) => formatDuration(v)}
            />
            <HoldStopwatch onDone={(s) => setSeconds(String(s))} />
            <View style={{ height: SPACE.lg }} />
          </>
        ) : null}

        {/* Liftoff-style rulers: drag sideways to change, tap the number to type an exact value. */}
        <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={[styles.inputLabel, { color: t.textDim, marginBottom: 0 }]}>{field.label}</Text>
          <Row>
            {(['kg', 'lb'] as const).map((u) => (
              <Pressable
                key={u}
                onPress={() => setUnit(u)}
                hitSlop={6}
                style={[
                  styles.unitPill,
                  {
                    backgroundColor: unit === u ? t.accent : t.cardAlt,
                    borderColor: unit === u ? t.accent : t.border,
                  },
                ]}>
                <Text
                  style={{
                    color: unit === u ? t.accentText : t.textDim,
                    fontSize: 11,
                    fontWeight: '700',
                  }}>
                  {u.toUpperCase()}
                </Text>
              </Pressable>
            ))}
          </Row>
        </Row>
        {bodyKind ? (
          <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 4, lineHeight: 16 }}>
            {needsBodyweight
              ? 'Log your weight first: your body weight counts toward the load.'
              : kind === 'bodyweight'
                ? `Your body weight (${bwText}${share < 1 ? `, ${Math.round(share * 100)}% of it for push-ups` : ''}) counts too. Leave at 0 for bodyweight only.`
                : `The machine's counterweight: less assist is harder. Your body weight (${bwText}) counts too.`}
          </Text>
        ) : null}
        <Row style={{ justifyContent: 'center', alignItems: 'baseline', marginTop: SPACE.xs }}>
          {kind === 'bodyweight' ? <Text style={{ color: t.textDim, fontSize: 22, fontWeight: '800', marginRight: 6 }}>BW +</Text> : null}
          <TextInput
            value={weight === '' ? '0' : weight}
            onChangeText={setWeight}
            keyboardType="decimal-pad"
            selectTextOnFocus
            accessibilityLabel="Weight value"
            style={[styles.bigValue, { color: t.text, width: Math.max(1, (weight || '0').length) * 25 + 10 }]}
          />
          <Text style={{ color: t.textDim, fontSize: 16, fontWeight: '700', marginLeft: 4 }}>{unit}</Text>
        </Row>
        <RulerPicker
          label="Weight"
          value={Number.isFinite(weightN) ? weightN : 0}
          onChange={(v) => setWeight(String(v))}
          max={unit === 'lb' ? field.maxLb : field.maxKg}
          step={barStep(unit)}
          majorEvery={unit === 'lb' ? 5 : 4}
          formatMajor={(v) => String(Math.round(v))}
        />
        {kind === 'weight' && (exercise.equipment === 'barbell' || exercise.equipment === 'smith') && weightN > BAR[unit] ? (
          <PlatesLine total={weightN} unit={unit} />
        ) : null}

        {!timed ? (
          <>
            <Text style={[styles.inputLabel, { color: t.textDim, marginTop: SPACE.lg, marginBottom: 0 }]}>REPS</Text>
            <Row style={{ justifyContent: 'center', alignItems: 'baseline', marginTop: SPACE.xs }}>
              <TextInput
                value={reps === '' ? '0' : reps}
                onChangeText={setReps}
                keyboardType="number-pad"
                selectTextOnFocus
                accessibilityLabel="Reps value"
                style={[styles.bigValue, { color: t.text, width: Math.max(1, (reps || '0').length) * 25 + 10 }]}
              />
              <Text style={{ color: t.textDim, fontSize: 16, fontWeight: '700', marginLeft: 4 }}>reps</Text>
            </Row>
            <RulerPicker label="Reps" value={Number.isFinite(repsN) ? repsN : 0} onChange={(v) => setReps(String(v))} max={50} step={1} majorEvery={5} />
          </>
        ) : null}

        <Text style={[styles.inputLabel, { color: t.textDim, marginTop: SPACE.md }]}>SET TYPE</Text>
        <Row style={{ flexWrap: 'wrap', gap: 6 }}>
          {SET_TYPES.map((x) => (
            <MiniChip key={x.id} label={x.label} selected={setType === x.id} onPress={() => setSetType(x.id)} />
          ))}
        </Row>
        <Text style={[styles.inputLabel, { color: t.textDim, marginTop: SPACE.md }]}>RPE (OPTIONAL) · HOW HARD WAS IT?</Text>
        <Row style={{ flexWrap: 'wrap', gap: 6 }}>
          {RPES.map((r) => (
            <MiniChip key={r} label={String(r)} selected={rpe === r} onPress={() => setRpe(rpe === r ? null : r)} />
          ))}
        </Row>
        <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 4 }}>10 = nothing left · 9 = one more rep in the tank · 8 = two more</Text>
        <Text style={[styles.inputLabel, { color: t.textDim, marginTop: SPACE.md }]}>SUPERSET</Text>
        <Row style={{ flexWrap: 'wrap', gap: 6 }}>
          {[null, 'A', 'B', 'C'].map((g) => (
            <MiniChip
              key={g ?? 'none'}
              label={g ? `Superset ${g}` : 'None'}
              selected={superset === g}
              onPress={async () => {
                setSuperset(g);
                // Relabel today's sets too, so the pairing shows in the session.
                await setSupersetFor(exercise.id, day, g);
                await load();
              }}
            />
          ))}
        </Row>

        <Button title={timed ? 'Add hold' : 'Add set'} onPress={addSet} disabled={!canAdd} style={{ marginTop: SPACE.lg }} />
      </Card>

      <Row style={{ justifyContent: 'space-between', marginBottom: SPACE.sm }}>
        <Row>
          <H2>Today</H2>
          {target ? (
            <View
              style={[
                styles.targetBadge,
                {
                  borderColor: todaySets.length >= target.target ? t.accent : t.border,
                  backgroundColor: todaySets.length >= target.target ? `${t.accent}22` : t.cardAlt,
                },
              ]}>
              <Text
                style={{
                  color: todaySets.length >= target.target ? t.accent : t.textDim,
                  fontSize: 11,
                  fontWeight: '800',
                }}>
                {todaySets.length}/{target.target} sets
              </Text>
            </View>
          ) : null}
        </Row>
        {todaySets.length > 0 ? (
          <Text style={{ color: t.textDim, fontSize: 13, fontWeight: '600' }}>
            {timed ? `${formatDuration(todayHeld)} held` : `${Math.round(kgToUnit(todayVolume, unit))} ${unit} volume`}
          </Text>
        ) : null}
      </Row>
      {target && todaySets.length < target.target ? (
        <Muted>
          {target.target - todaySets.length} more to finish {target.routineName}.
        </Muted>
      ) : null}

      {todaySets.length === 0 ? (
        <Muted>No sets yet.</Muted>
      ) : (
        todaySets.map((s, i) => {
          const beatsLast = last?.sets.some((l) => beats(s, l, kind));
          const isPR = !!pr && pr.id === s.id;
          const label = setLabel(s, kind, unit);
          return (
            <Card key={s.id} style={{ marginBottom: SPACE.sm, padding: SPACE.md }}>
              <Row>
                <Text style={{ color: t.textFaint, fontSize: 12, width: 44 }}>Set {i + 1}</Text>
                <Text style={{ color: s.setType === 'warmup' ? t.textDim : t.text, fontSize: 15, fontWeight: '700', flex: 1 }}>
                  {withReps(label, timed)}
                  {s.rpe ? <Text style={{ color: t.textDim, fontSize: 12, fontWeight: '600' }}>{`  @${s.rpe}`}</Text> : null}
                </Text>
                {s.setType !== 'normal' ? (
                  <View style={[styles.typeTag, { borderColor: t.border, backgroundColor: t.cardAlt }]}>
                    <Text style={{ color: t.textDim, fontSize: 10, fontWeight: '800' }}>{SET_TYPES.find((x) => x.id === s.setType)?.short}</Text>
                  </View>
                ) : null}
                {isPR ? (
                  <View style={[styles.prBadge, { backgroundColor: `${MACRO.fat}22`, borderColor: MACRO.fat }]}>
                    <Ionicons name="trophy" size={11} color={MACRO.fat} />
                    <Text style={{ color: MACRO.fat, fontSize: 10, fontWeight: '800', marginLeft: 3 }}>PR</Text>
                  </View>
                ) : beatsLast ? (
                  <Ionicons name="trending-up" size={15} color={t.accent} />
                ) : null}
                <Pressable
                  onPress={async () => {
                    await deleteWorkoutSet(s.id);
                    await load();
                  }}
                  hitSlop={10}
                  style={{ marginLeft: SPACE.md }}>
                  <Ionicons name="close" size={16} color={t.textFaint} />
                </Pressable>
              </Row>
            </Card>
          );
        })
      )}
    </>
  );
}

const LISTENING = '#FF3B5C';

/**
 * Between sets, tap and say the set ("80 kilos for 8"): it's logged as soon as
 * you stop talking, with an Undo in case it misheard. Hidden where the phone or
 * browser has no speech recogniser.
 */
function SayYourSet({
  example,
  spoken,
  onStart,
  onHeard,
  onError,
  onUndo,
}: {
  example: string;
  spoken: { heard: string; loggedId?: number; label?: string; error?: string } | null;
  onStart: () => void;
  onHeard: (text: string) => void;
  onError: (message: string) => void;
  onUndo: () => void;
}) {
  const t = useTheme();
  const [supported] = useState(voiceSupported);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState('');
  const [level] = useState(() => new Animated.Value(0));
  const handle = useRef<VoiceHandle | null>(null);
  useEffect(() => () => handle.current?.cancel(), []);
  if (!supported) return null;

  const toggle = async () => {
    if (handle.current) {
      handle.current.stop();
      return;
    }
    onStart();
    setHeard('');
    setListening(true);
    const h = await startVoice(
      {
        onText: setHeard,
        onLevel: (l) => Animated.timing(level, { toValue: l, duration: 90, useNativeDriver: true }).start(),
        onError,
        onEnd: (text) => {
          handle.current = null;
          setListening(false);
          level.setValue(0);
          if (text.trim()) onHeard(text);
        },
      },
      { single: true, vocabulary: 'gym' },
    );
    if (h) handle.current = h;
    else setListening(false);
  };

  const ring = level.interpolate({ inputRange: [0, 1], outputRange: [1, 1.5] });
  return (
    <Card style={{ marginBottom: SPACE.md, borderColor: listening ? LISTENING : t.border }}>
      <Pressable onPress={toggle} accessibilityRole="button" accessibilityLabel={listening ? 'Stop listening' : 'Say your set'}>
        <Row>
          <View style={{ width: 46, height: 46, alignItems: 'center', justifyContent: 'center' }}>
            {listening ? (
              <Animated.View
                pointerEvents="none"
                style={[StyleSheet.absoluteFill, { borderRadius: 23, backgroundColor: LISTENING, opacity: 0.28, transform: [{ scale: ring }] }]}
              />
            ) : null}
            <View style={{ width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: listening ? LISTENING : t.accent }}>
              <Ionicons name={listening ? 'stop' : 'mic'} size={22} color={listening ? '#fff' : t.accentText} />
            </View>
          </View>
          <View style={{ flex: 1, marginLeft: SPACE.md, minWidth: 0 }}>
            <Text style={{ color: listening ? LISTENING : t.text, fontWeight: '800', fontSize: 16 }}>
              {listening ? 'Listening…' : 'Say your set'}
            </Text>
            <Text style={{ color: t.textDim, fontSize: 13, marginTop: 2 }} numberOfLines={2}>
              {listening ? (heard ? `“${heard}”` : `Say ${example}`) : `Tap and say ${example}`}
            </Text>
          </View>
        </Row>
      </Pressable>
      {spoken && !listening ? (
        <View style={{ marginTop: SPACE.md, paddingTop: SPACE.md, borderTopWidth: 1, borderTopColor: t.border }}>
          {spoken.label ? (
            <Row style={{ justifyContent: 'space-between' }}>
              <Row style={{ flex: 1, minWidth: 0 }}>
                <Ionicons name="checkmark-circle" size={18} color="#3DDC97" />
                <Text style={{ color: t.text, fontWeight: '700', fontSize: 14, marginLeft: 6, flexShrink: 1 }}>Logged {spoken.label}</Text>
              </Row>
              <Pressable onPress={onUndo} hitSlop={10} accessibilityRole="button" accessibilityLabel="Undo the set you said">
                <Text style={{ color: t.accent, fontWeight: '800', fontSize: 14 }}>Undo</Text>
              </Pressable>
            </Row>
          ) : (
            <Row style={{ alignItems: 'flex-start' }}>
              <Ionicons name="alert-circle" size={18} color={t.warn} />
              <Text style={{ color: t.textDim, fontSize: 13, marginLeft: 6, flex: 1, lineHeight: 18 }}>{spoken.error}</Text>
            </Row>
          )}
          {spoken.heard ? <Text style={{ color: t.textFaint, fontSize: 12, marginTop: 4 }}>Heard “{spoken.heard}”</Text> : null}
        </View>
      ) : null}
    </Card>
  );
}

/** "60 kg × 8" reads better as "60 kg × 8 reps" in the log; holds and bare rep counts are left alone. */
function withReps(label: string, timed: boolean): string {
  return timed || label.endsWith('reps') ? label : `${label} reps`;
}

/** Times a hold: start when you get into position, stop when you drop. */
function HoldStopwatch({ onDone }: { onDone: (seconds: number) => void }) {
  const t = useTheme();
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (startedAt == null) return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [startedAt]);
  const elapsed = startedAt != null ? Math.max(0, Math.floor((now - startedAt) / 1000)) : 0;
  return (
    <Pressable
      onPress={() => {
        if (startedAt == null) {
          const at = Date.now();
          setStartedAt(at);
          setNow(at);
        } else {
          onDone(Math.max(1, Math.floor((Date.now() - startedAt) / 1000)));
          setStartedAt(null);
        }
      }}
      accessibilityLabel={startedAt == null ? 'Start timing the hold' : 'Stop timing the hold'}
      style={[styles.stopwatch, { backgroundColor: startedAt == null ? t.cardAlt : MACRO.protein, borderColor: startedAt == null ? t.border : MACRO.protein }]}>
      <Ionicons name={startedAt == null ? 'stopwatch-outline' : 'stop'} size={16} color={startedAt == null ? t.accent : '#fff'} />
      <Text style={{ color: startedAt == null ? t.accent : '#fff', fontWeight: '800', fontSize: 14, marginLeft: 6 }}>
        {startedAt == null ? 'Time my hold' : `Holding ${formatDuration(elapsed)} · tap to stop`}
      </Text>
    </Pressable>
  );
}

/* --------------------------------------------------------------- cardio */

/**
 * Cardio machines have no meaningful load, so logging them as weight x reps was
 * simply wrong. Time, distance and the console's level setting are what these
 * machines actually report.
 */
function CardioPanel({ exercise, day }: { exercise: Exercise; day: string }) {
  const t = useTheme();
  const [entries, setEntries] = useState<CardioEntry[]>([]);
  const [last, setLast] = useState<CardioEntry | null>(null);
  const [minutes, setMinutes] = useState('');
  const [distance, setDistance] = useState('');
  const [level, setLevel] = useState('');
  const [calories, setCalories] = useState('');
  const [floors, setFloors] = useState('');
  const [feet, setFeet] = useState('');

  // Stair machines report floors and feet climbed; distance is meaningless.
  const isStair = /stair|step/i.test(exercise.name);
  // Bumped by the voice assistant after it changes data (a cardio session logged by voice, or its Undo).
  const dataVersion = useDataVersion();

  const load = useCallback(async () => {
    // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
    if (dataVersion < 0) return;
    const [today, previous] = await Promise.all([
      getCardioForDay(day),
      getLastCardioFor(exercise.id, day),
    ]);
    setEntries(today.find((g) => g.exercise.id === exercise.id)?.entries ?? []);
    setLast(previous);
  }, [exercise.id, day, dataVersion]);

  useEffect(() => {
    load();
  }, [load]);

  // While this screen is in front, the voice assistant knows which machine it shows (voiceRegistry.ts): a session said
  // with no machine name goes to it, and "delete that session" finds its newest one. Registered on focus, like
  // StrengthPanel's handle: a screen pushed on top takes over, and coming back registers this one again. The name and
  // day are read through `live`, refreshed every render, so a day change shows without registering again.
  const live = useRef({ exercise, day });
  live.current = { exercise, day };
  useFocusEffect(
    useCallback(() => {
      const handle: CardioScreenHandle = {
        exerciseId: exercise.id,
        get name() {
          return live.current.exercise.name;
        },
        get day() {
          return live.current.day;
        },
      };
      return registerCardioScreen(handle);
    }, [exercise.id]),
  );

  useEffect(() => {
    if (minutes || distance || level || floors || feet) return;
    if (last) {
      setMinutes(String(last.minutes));
      setDistance(last.distanceKm ? String(last.distanceKm) : '');
      setLevel(last.level ? String(last.level) : '');
      setFloors(last.floors ? String(last.floors) : '');
      setFeet(last.feet ? String(last.feet) : '');
    }
  }, [last, minutes, distance, level, floors, feet]);

  const minutesN = parseFloat(minutes);
  const canAdd = Number.isFinite(minutesN) && minutesN > 0;

  const add = async () => {
    if (!canAdd) return;
    await addCardioEntry(
      exercise.id,
      {
        minutes: minutesN,
        distanceKm: parseFloat(distance) || 0,
        level: parseFloat(level) || 0,
        calories: parseFloat(calories) || 0,
        floors: parseFloat(floors) || 0,
        feet: parseFloat(feet) || 0,
      },
      day,
    );
    setMinutes('');
    setDistance('');
    setLevel('');
    setCalories('');
    setFloors('');
    setFeet('');
    await load();
  };

  const totalMinutes = entries.reduce((s, e) => s + e.minutes, 0);
  const totalDistance = entries.reduce((s, e) => s + e.distanceKm, 0);
  const totalCalories = entries.reduce((s, e) => s + e.calories, 0);
  const totalFloors = entries.reduce((s, e) => s + e.floors, 0);
  const pace = totalDistance > 0 ? totalMinutes / totalDistance : 0;

  return (
    <>
      {last ? (
        <Card style={{ marginTop: SPACE.lg, marginBottom: SPACE.md }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <H2>Last time</H2>
            <Text style={{ color: t.textFaint, fontSize: 12 }}>{prettyDay(last.day)}</Text>
          </Row>
          <Text style={{ color: t.textDim, fontSize: 13, marginTop: SPACE.sm }}>
            {last.minutes} min
            {last.floors ? ` · ${last.floors} floors` : ''}
            {last.feet ? ` · ${last.feet} ft` : ''}
            {last.distanceKm ? ` · ${last.distanceKm} km` : ''}
            {last.level ? ` · level ${last.level}` : ''}
            {last.calories ? ` · ${last.calories} kcal` : ''}
          </Text>
        </Card>
      ) : null}

      <Card style={{ marginTop: last ? 0 : SPACE.lg, marginBottom: SPACE.md }}>
        <Row style={{ gap: SPACE.sm }}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.inputLabel, { color: t.textDim }]}>MINUTES</Text>
            <TextInput
              value={minutes}
              onChangeText={setMinutes}
              keyboardType="decimal-pad"
              selectTextOnFocus
              placeholder="30"
              placeholderTextColor={t.textFaint}
              style={[styles.numInput, { color: t.text, backgroundColor: t.cardAlt, borderColor: t.border }]}
            />
          </View>
          {isStair ? (
            <View style={{ flex: 1 }}>
              <Text style={[styles.inputLabel, { color: t.textDim }]}>FLOORS</Text>
              <TextInput
                value={floors}
                onChangeText={setFloors}
                keyboardType="decimal-pad"
                selectTextOnFocus
                placeholder="60"
                placeholderTextColor={t.textFaint}
                style={[styles.numInput, { color: t.text, backgroundColor: t.cardAlt, borderColor: t.border }]}
              />
            </View>
          ) : (
            <View style={{ flex: 1 }}>
              <Text style={[styles.inputLabel, { color: t.textDim }]}>DISTANCE (KM)</Text>
              <TextInput
                value={distance}
                onChangeText={setDistance}
                keyboardType="decimal-pad"
                selectTextOnFocus
                placeholder="5.0"
                placeholderTextColor={t.textFaint}
                style={[styles.numInput, { color: t.text, backgroundColor: t.cardAlt, borderColor: t.border }]}
              />
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Text style={[styles.inputLabel, { color: t.textDim }]}>LEVEL</Text>
            <TextInput
              value={level}
              onChangeText={setLevel}
              keyboardType="decimal-pad"
              selectTextOnFocus
              placeholder="8"
              placeholderTextColor={t.textFaint}
              style={[styles.numInput, { color: t.text, backgroundColor: t.cardAlt, borderColor: t.border }]}
            />
          </View>
        </Row>

        <Row style={{ gap: SPACE.sm, marginTop: SPACE.md }}>
          {isStair ? (
            <View style={{ flex: 1 }}>
              <Text style={[styles.inputLabel, { color: t.textDim }]}>FEET CLIMBED</Text>
              <TextInput
                value={feet}
                onChangeText={setFeet}
                keyboardType="decimal-pad"
                selectTextOnFocus
                placeholder="600"
                placeholderTextColor={t.textFaint}
                style={[styles.numInput, { color: t.text, backgroundColor: t.cardAlt, borderColor: t.border }]}
              />
            </View>
          ) : null}
          <View style={{ flex: 1 }}>
            <Text style={[styles.inputLabel, { color: t.textDim }]}>CALORIES</Text>
            <TextInput
              value={calories}
              onChangeText={setCalories}
              keyboardType="decimal-pad"
              selectTextOnFocus
              placeholder="320"
              placeholderTextColor={t.textFaint}
              style={[styles.numInput, { color: t.text, backgroundColor: t.cardAlt, borderColor: t.border }]}
            />
          </View>
          {!isStair ? <View style={{ flex: 1 }} /> : null}
        </Row>

        <Muted>
          {isStair
            ? 'Log floors, feet, or both — whichever your machine shows. Calories come off the console.'
            : 'Level is the console’s resistance or incline setting. Calories come off the console too.'}
        </Muted>
        <Button title="Add session" onPress={add} disabled={!canAdd} style={{ marginTop: SPACE.md }} />
      </Card>

      <Row style={{ justifyContent: 'space-between', marginBottom: SPACE.sm }}>
        <H2>Today</H2>
        {entries.length > 0 ? (
          <Text style={{ color: t.textDim, fontSize: 13, fontWeight: '600' }}>
            {Math.round(totalMinutes)} min
            {totalFloors > 0 ? ` · ${Math.round(totalFloors)} floors` : ''}
            {totalDistance > 0 ? ` · ${totalDistance.toFixed(1)} km` : ''}
            {pace > 0 ? ` · ${pace.toFixed(1)} min/km` : ''}
            {totalCalories > 0 ? ` · ${Math.round(totalCalories)} kcal` : ''}
          </Text>
        ) : null}
      </Row>

      {entries.length === 0 ? (
        <Muted>Nothing logged yet.</Muted>
      ) : (
        entries.map((e, i) => (
          <Card key={e.id} style={{ marginBottom: SPACE.sm, padding: SPACE.md }}>
            <Row>
              <Text style={{ color: t.textFaint, fontSize: 12, width: 44 }}>#{i + 1}</Text>
              <Text style={{ color: t.text, fontSize: 15, fontWeight: '700', flex: 1 }}>
                {e.minutes} min
                {e.floors ? ` · ${e.floors} fl` : ''}
                {e.feet ? ` · ${e.feet} ft` : ''}
                {e.distanceKm ? ` · ${e.distanceKm} km` : ''}
                {e.level ? ` · lvl ${e.level}` : ''}
                {e.calories ? ` · ${e.calories} kcal` : ''}
              </Text>
              <Pressable
                onPress={async () => {
                  await deleteCardioEntry(e.id);
                  await load();
                }}
                hitSlop={10}>
                <Ionicons name="close" size={16} color={t.textFaint} />
              </Pressable>
            </Row>
          </Card>
        ))
      )}
    </>
  );
}

const SET_TYPES: { id: SetType; label: string; short: string }[] = [
  { id: 'normal', label: 'Working', short: '' },
  { id: 'warmup', label: 'Warm-up', short: 'WARM-UP' },
  { id: 'drop', label: 'Drop set', short: 'DROP' },
  { id: 'failure', label: 'To failure', short: 'FAILURE' },
];
const RPES = [6, 7, 7.5, 8, 8.5, 9, 9.5, 10];

function MiniChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{ paddingHorizontal: 10, height: 30, borderRadius: RADIUS.pill, borderWidth: 1, justifyContent: 'center', backgroundColor: selected ? t.accent : t.cardAlt, borderColor: selected ? t.accent : t.border }}>
      <Text style={{ color: selected ? t.accentText : t.text, fontSize: 12, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}

/** "Per side: 20 + 10 + 2.5" for barbell lifts on a standard bar. */
function PlatesLine({ total, unit }: { total: number; unit: 'kg' | 'lb' }) {
  const t = useTheme();
  const { plates, rest } = platesPerSide(total, unit);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginTop: 2, gap: 4 }}>
      <Text style={{ color: t.textDim, fontSize: 12 }}>Per side ({BAR[unit]} {unit} bar):</Text>
      {plates.map((pl, i) => (
        <View key={i} style={{ paddingHorizontal: 6, height: 20, borderRadius: 5, justifyContent: 'center', backgroundColor: t.cardAlt, borderWidth: 1, borderColor: t.border }}>
          <Text style={{ color: t.text, fontSize: 11, fontWeight: '800' }}>{pl}</Text>
        </View>
      ))}
      {rest > 0 ? <Text style={{ color: t.warn, fontSize: 11 }}>+{rest} {unit} can&apos;t be made</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  useBtn: { paddingHorizontal: 16, height: 36, borderRadius: RADIUS.pill, alignItems: 'center', justifyContent: 'center', marginLeft: SPACE.sm },
  stopwatch: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 40, borderRadius: RADIUS.pill, borderWidth: 1, marginTop: SPACE.sm },
  typeTag: { borderWidth: 1, borderRadius: RADIUS.pill, paddingHorizontal: 6, paddingVertical: 1, marginRight: 6 },
  cameraDot: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  targetBadge: {
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: SPACE.sm,
  },
  inputLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.3, marginBottom: SPACE.sm },
  bigValue: { fontSize: 40, fontWeight: '800', letterSpacing: -1, textAlign: 'center', padding: 0 },
  numInput: {
    flex: 1,
    // A browser <input> has an intrinsic ~20-character width that flex cannot
    // shrink below without this, which pushed the row off-screen on web.
    minWidth: 0,
    height: 44,
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '700',
    marginHorizontal: 4,
  },
  prBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  unitPill: {
    paddingHorizontal: SPACE.sm + 2,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    marginLeft: 4,
  },
});
