import { useCallback, useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { Button, Card, H2, Muted, Row, Screen } from '@/components/kit';
import { Ring } from '@/components/ring';
import { confirmDestructive } from '@/lib/confirm';
import { getDayLog } from '@/lib/db';
import { useDataVersion } from '@/lib/dataVersion';
import { dayKey } from '@/lib/day';
import {
  FAST_PROTOCOLS,
  deleteFast,
  endFast,
  fastHours,
  fastStage,
  fastingStreak,
  formatDuration,
  getActiveFast,
  getDefaultProtocol,
  getFastHistory,
  reachedGoal,
  setDefaultProtocol,
  startFast,
  type Fast,
  type FastProtocol,
} from '@/lib/fasting';
import { useApp } from '@/lib/store';
import { rescheduleAll } from '@/lib/reminders';
import { MACRO, RADIUS, SPACE, useTheme } from '@/lib/theme';

/** Intermittent fasting timer with protocols, history and streak. */
export default function FastingScreen() {
  const t = useTheme();
  const { profile } = useApp();
  const [active, setActive] = useState<Fast | null>(null);
  const [history, setHistory] = useState<Fast[]>([]);
  const [protocol, setProtocol] = useState<FastProtocol>(FAST_PROTOCOLS[2]);
  const [now, setNow] = useState(Date.now());
  const [lastMealTs, setLastMealTs] = useState<number | null>(null);

  const load = useCallback(async () => {
    setActive(await getActiveFast());
    setHistory(await getFastHistory());
    setProtocol(await getDefaultProtocol());
    const log = await getDayLog(dayKey());
    const last = log.entries.reduce<number | null>((m, e) => (m === null || e.timestamp > m ? e.timestamp : m), null);
    setLastMealTs(last);
  }, []);
  const dataVersion = useDataVersion();
  useFocusEffect(
    useCallback(() => {
      // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
      if (dataVersion < 0) return;
      load();
    }, [load, dataVersion]),
  );
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, []);

  const choose = async (p: FastProtocol) => {
    setProtocol(p);
    await setDefaultProtocol(p.id);
  };

  const begin = async (fromLastMeal: boolean) => {
    await startFast(protocol, fromLastMeal && lastMealTs ? lastMealTs : Date.now());
    // Arms the "fast complete" alert (Reminders → Alerts).
    await rescheduleAll().catch(() => undefined);
    await load();
  };

  const finish = async () => {
    if (!active) return;
    await endFast(active.id);
    await rescheduleAll().catch(() => undefined);
    await load();
  };

  const hours = active ? fastHours(active, now) : 0;
  const progress = active ? Math.min(1, hours / active.targetHours) : 0;
  const completed = history.filter((f) => reachedGoal(f));
  const streak = fastingStreak(history);
  const avg = history.length ? history.reduce((s, f) => s + fastHours(f), 0) / history.length : 0;
  const teen = (profile?.age ?? 30) < 18;

  return (
    <Screen edges={[]}>
      <Card style={{ alignItems: 'center', marginBottom: SPACE.md }}>
        <Ring progress={progress} size={200} stroke={16} color={progress >= 1 ? t.accent : MACRO.carbs}>
          <Text style={{ color: t.text, fontSize: 34, fontWeight: '800' }}>{active ? formatDuration(hours) : '0h 00m'}</Text>
          <Text style={{ color: t.textDim, fontSize: 13 }}>{active ? fastStage(hours) : 'Not fasting'}</Text>
          {active ? (
            <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 2 }}>
              goal {active.targetHours} h · started {new Date(active.startTs).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
            </Text>
          ) : null}
        </Ring>
        <View style={{ width: '100%', marginTop: SPACE.lg }}>
          {active ? (
            <Button title={progress >= 1 ? 'End fast — goal reached' : 'End fast now'} onPress={finish} variant={progress >= 1 ? 'primary' : 'secondary'} />
          ) : (
            <>
              <Button title={`Start a ${protocol.label} fast now`} onPress={() => begin(false)} />
              {lastMealTs ? (
                <Button
                  title={`Start from my last meal (${new Date(lastMealTs).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })})`}
                  variant="ghost"
                  onPress={() => begin(true)}
                  style={{ marginTop: SPACE.sm }}
                />
              ) : null}
            </>
          )}
        </View>
      </Card>

      {!active ? (
        <Card style={{ marginBottom: SPACE.md }}>
          <H2>Protocol</H2>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm, marginTop: SPACE.sm }}>
            {FAST_PROTOCOLS.map((p) => (
              <Pressable
                key={p.id}
                onPress={() => choose(p)}
                style={{ paddingHorizontal: 14, height: 34, borderRadius: RADIUS.pill, borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderColor: protocol.id === p.id ? t.accent : t.border, backgroundColor: protocol.id === p.id ? t.accent : t.cardAlt }}>
                <Text style={{ color: protocol.id === p.id ? t.accentText : t.text, fontWeight: '700', fontSize: 13 }}>{p.label}</Text>
              </Pressable>
            ))}
          </View>
          <Muted style={{ marginTop: SPACE.sm }}>{protocol.detail}</Muted>
          {teen && protocol.hours > 16 ? (
            <Text style={{ color: t.warn, fontSize: 12, marginTop: SPACE.sm, lineHeight: 17 }}>
              You&apos;re still growing — long fasts make it hard to eat enough to build muscle. 12–14 h overnight is plenty; check with a doctor before going longer.
            </Text>
          ) : null}
        </Card>
      ) : null}

      <Card style={{ marginBottom: SPACE.md }}>
        <H2>Stats</H2>
        <Row style={{ justifyContent: 'space-between', marginTop: SPACE.sm }}>
          <Stat label="Streak" value={`${streak} day${streak === 1 ? '' : 's'}`} />
          <Stat label="Goals hit" value={`${completed.length}/${history.length}`} />
          <Stat label="Average" value={history.length ? formatDuration(avg) : '—'} />
        </Row>
      </Card>

      <Card>
        <H2>History</H2>
        {history.length === 0 ? <Muted style={{ marginTop: 4 }}>Finished fasts show up here.</Muted> : null}
        {history.map((f) => (
          <Pressable
            key={f.id}
            onLongPress={() => confirmDestructive('Delete fast', 'Remove this fast from your history?', 'Delete', async () => {
              await deleteFast(f.id);
              await load();
            })}
            style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderTopWidth: 1, borderTopColor: t.border }}>
            <Text style={{ color: t.text, fontSize: 13 }}>
              {new Date(f.startTs).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
            </Text>
            <Text style={{ color: reachedGoal(f) ? t.accent : t.textDim, fontSize: 13, fontWeight: '700' }}>
              {formatDuration(fastHours(f))} / {f.targetHours} h
            </Text>
          </Pressable>
        ))}
        {history.length ? <Text style={{ color: t.textFaint, fontSize: 11, marginTop: SPACE.sm }}>Long-press a fast to delete it.</Text> : null}
      </Card>
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  const t = useTheme();
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <Text style={{ color: t.text, fontSize: 18, fontWeight: '800' }}>{value}</Text>
      <Text style={{ color: t.textFaint, fontSize: 11 }}>{label}</Text>
    </View>
  );
}
