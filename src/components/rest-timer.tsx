import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Slider } from '@/components/slider';
import { Card, Row } from '@/components/kit';
import { MACRO, RADIUS, SPACE, useTheme } from '@/lib/theme';
import { restDoneBuzz } from '@/lib/buzz';
import { activeRest, cancelRestAlert, onRestChange, scheduleRestAlert, setRestTimerOnScreen } from '@/lib/restAlert';
import { REST_MAX_SECONDS, REST_MIN_SECONDS } from '@/lib/workout';

// The range lives in workout.ts so the voice assistant clamps to the same values; kept exported from here too.
export { REST_MAX_SECONDS, REST_MIN_SECONDS };

/** A start or stop sent from outside the card (the voice assistant, through the Log sets screen). Each new `n` runs once. */
export interface RestCommand {
  n: number;
  action: 'start' | 'stop';
  /** Seconds to rest, already clamped by the sender. Default: the slider's length. */
  seconds?: number;
  /** False: don't pop the notification permission dialog (the voice assistant is mid-conversation). */
  askPermission?: boolean;
}

interface RestTimerProps {
  seconds: number;
  onChangeSeconds: (seconds: number) => void;
  /** Bumping this restarts the countdown with the slider's length. */
  restartSignal?: number;
  /** Start or stop from outside the card. */
  command?: RestCommand;
  /** The exercise being rested for, shown on the lock-screen alert. */
  label?: string;
}

// The rest that last buzzed. Two Log sets screens can be stacked (the voice assistant's "next exercise" opens one
// over another) and both follow the same rest: only the first to reach zero buzzes.
let lastBuzzedEnd = 0;

function format(total: number): string {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * Counts down between sets.
 *
 * On screen it buzzes with the Vibration API (a chime on web). On Android it
 * also puts a countdown on the lock screen and schedules a "Rest's up" alert
 * (restAlert.ts), so pocketing the phone or switching apps doesn't lose it.
 * The countdown is derived from a wall-clock end time rather than decremented
 * on a tick, so a slow or throttled interval cannot make it drift.
 *
 * The rest itself lives in restAlert.ts. A rest started or stopped anywhere else
 * (a set logged by the voice assistant, "stop the rest timer") reaches this card
 * through onRestChange, so the countdown, the buzz and the silenced notification
 * never disagree.
 */
export function RestTimer({ seconds, onChangeSeconds, restartSignal = 0, command, label }: RestTimerProps) {
  const t = useTheme();
  // Leaving the screen and coming back mid-rest picks the countdown up again.
  const [resumed] = useState(activeRest);
  const [remaining, setRemaining] = useState(() => (resumed ? Math.ceil((resumed.endsAt - Date.now()) / 1000) : 0));
  const [running, setRunning] = useState(!!resumed);
  // The length the countdown started from, for the progress bar; null = the slider's length (a resumed rest).
  const [startedWith, setStartedWith] = useState<number | null>(null);
  const endAtRef = useRef(resumed?.endsAt ?? 0);
  const firedRef = useRef(false);

  // The alert stays quiet only while this timer is actually in front of you.
  useFocusEffect(
    useCallback(() => {
      setRestTimerOnScreen(true);
      return () => setRestTimerOnScreen(false);
    }, []),
  );

  const start = useCallback(
    (duration: number, askPermission = true) => {
      endAtRef.current = Date.now() + duration * 1000;
      firedRef.current = false;
      setRemaining(duration);
      setStartedWith(duration);
      setRunning(true);
      scheduleRestAlert(endAtRef.current, label, { askPermission });
    },
    [label],
  );

  const stop = useCallback(() => {
    endAtRef.current = 0;
    setRunning(false);
    setRemaining(0);
    cancelRestAlert();
  }, []);

  // Restart whenever the parent asks to.
  const lastSignal = useRef(restartSignal);
  useEffect(() => {
    if (restartSignal !== lastSignal.current) {
      lastSignal.current = restartSignal;
      start(seconds);
    }
  }, [restartSignal, seconds, start]);

  // A start or stop sent by the parent (the voice assistant on Log sets).
  const lastCommand = useRef(command?.n);
  useEffect(() => {
    if (!command || command.n === lastCommand.current) return;
    lastCommand.current = command.n;
    if (command.action === 'start') start(command.seconds ?? seconds, command.askPermission ?? true);
    else stop();
  }, [command, seconds, start, stop]);

  // A rest started or stopped outside this card. Its own start/stop land here too and change nothing (same end time).
  useEffect(
    () =>
      onRestChange(() => {
        const rest = activeRest();
        if (rest) {
          if (rest.endsAt === endAtRef.current) return;
          const left = Math.max(1, Math.ceil((rest.endsAt - Date.now()) / 1000));
          endAtRef.current = rest.endsAt;
          firedRef.current = false;
          setRemaining(left);
          setStartedWith(left > seconds ? left : null);
          setRunning(true);
        } else if (endAtRef.current > Date.now()) {
          // Stopped before it ran out: stop quietly. (Running out is the interval's job, buzz included.)
          endAtRef.current = 0;
          setRunning(false);
          setRemaining(0);
        }
      }),
    [seconds],
  );

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0 && !firedRef.current) {
        firedRef.current = true;
        if (lastBuzzedEnd !== endAtRef.current) {
          lastBuzzedEnd = endAtRef.current;
          restDoneBuzz();
        }
        setRunning(false);
      }
    }, 250);
    return () => clearInterval(id);
  }, [running]);

  const total = startedWith ?? seconds;
  const progress = total > 0 ? remaining / total : 0;

  return (
    <Card style={{ marginBottom: SPACE.md }}>
      <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <Row>
          <Ionicons name="timer-outline" size={16} color={MACRO.carbs} />
          <Text style={{ color: t.text, fontSize: 15, fontWeight: '700', marginLeft: 6 }}>
            Rest timer
          </Text>
        </Row>

        {running ? (
          <Row>
            <Text style={{ color: MACRO.carbs, fontSize: 26, fontWeight: '800', letterSpacing: -0.5 }}>
              {format(remaining)}
            </Text>
            <Pressable onPress={stop} hitSlop={10} style={{ marginLeft: SPACE.md }}>
              <Ionicons name="close-circle" size={22} color={t.textFaint} />
            </Pressable>
          </Row>
        ) : (
          <Pressable
            onPress={() => start(seconds)}
            style={[styles.startBtn, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
            <Ionicons name="play" size={13} color={t.accent} />
            <Text style={{ color: t.accent, fontSize: 12, fontWeight: '700', marginLeft: 4 }}>
              {format(seconds)}
            </Text>
          </Pressable>
        )}
      </Row>

      {running ? (
        <View style={[styles.track, { backgroundColor: t.cardAlt }]}>
          <View
            style={{
              height: '100%',
              borderRadius: RADIUS.pill,
              backgroundColor: MACRO.carbs,
              width: `${Math.max(0, Math.min(1, progress)) * 100}%`,
            }}
          />
        </View>
      ) : (
        <View style={{ marginTop: SPACE.md }}>
          <Slider
            min={REST_MIN_SECONDS}
            max={REST_MAX_SECONDS}
            step={15}
            value={seconds}
            onChange={onChangeSeconds}
            format={(v) => format(Math.round(v))}
            minLabel="1:30"
            maxLabel="5:00"
            color={MACRO.carbs}
          />
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACE.md,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  track: { height: 6, borderRadius: RADIUS.pill, overflow: 'hidden', marginTop: SPACE.md },
});
