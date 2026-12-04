import { useCallback, useState } from 'react';
import { Text } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { Banner, Button, Card, H2, Muted } from '@/components/kit';
import {
  availability,
  connect,
  disconnect,
  getHcPrefs,
  healthConnectSupported,
  missingPermissions,
  openSettings,
  sync,
  type HcAvailability,
  type HcPrefs,
} from '@/lib/healthConnect';
import { useApp } from '@/lib/store';
import { SPACE, useTheme } from '@/lib/theme';

/** Settings → Health Connect (Android only; renders nothing on the web). */
export function HealthConnectCard() {
  const t = useTheme();
  const { refreshAll } = useApp();
  const [avail, setAvail] = useState<HcAvailability | null>(null);
  const [prefs, setPrefs] = useState<HcPrefs | null>(null);
  const [missing, setMissing] = useState(0);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; error?: boolean } | null>(null);

  const load = useCallback(async () => {
    const a = await availability();
    setAvail(a);
    const p = await getHcPrefs();
    setPrefs(p);
    setMissing(a === 'available' && p.enabled ? await missingPermissions() : 0);
  }, []);
  useFocusEffect(
    useCallback(() => {
      if (healthConnectSupported) void load();
    }, [load]),
  );

  if (!healthConnectSupported || !avail || !prefs) return null;

  const run = async (fn: () => Promise<string>) => {
    setBusy(true);
    setNote(null);
    try {
      setNote({ text: await fn() });
      await refreshAll();
    } catch (e) {
      setNote({ text: e instanceof Error ? e.message : String(e), error: true });
    } finally {
      setBusy(false);
      await load();
    }
  };

  return (
    <Card style={{ marginBottom: SPACE.md }}>
      <H2>Health Connect</H2>
      <Muted style={{ marginTop: 2 }}>
        Brings in steps, weight, body fat, sleep, resting heart rate, blood pressure and blood glucose from your watch, scale and
        other apps, and sends your meals (with nutrients), water, weigh-ins and workouts out. Syncs the last week each time you open the app.
      </Muted>
      {note ? <Banner tone={note.error ? 'danger' : 'info'}>{note.text}</Banner> : null}
      {avail === 'unavailable' ? (
        <Text style={{ color: t.warn, marginTop: SPACE.sm }}>Health Connect isn&apos;t available on this phone.</Text>
      ) : avail === 'needs_update' ? (
        <Text style={{ color: t.warn, marginTop: SPACE.sm }}>Health Connect needs an update from the Play Store first.</Text>
      ) : prefs.enabled ? (
        <>
          <Text style={{ color: t.textDim, fontSize: 12, marginTop: SPACE.sm }}>
            {prefs.lastSync
              ? `Last sync ${new Date(prefs.lastSync).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })} · ${prefs.lastSummary ?? ''}`
              : 'Not synced yet.'}
          </Text>
          {missing > 0 ? (
            <Button
              title="Allow new data (workouts)"
              onPress={() =>
                void run(async () => {
                  await connect();
                  return (await sync(30)).summary;
                })
              }
              style={{ marginTop: SPACE.md }}
            />
          ) : null}
          <Button
            title={busy ? 'Syncing…' : 'Sync now (last 30 days)'}
            loading={busy}
            onPress={() => void run(async () => (await sync(30)).summary)}
            style={{ marginTop: SPACE.md }}
          />
          <Button title="Choose what to share" variant="secondary" onPress={openSettings} style={{ marginTop: SPACE.sm }} />
          <Button
            title="Stop syncing"
            variant="ghost"
            onPress={() =>
              void run(async () => {
                await disconnect();
                return 'Sync is off. To remove access completely, use "Choose what to share".';
              })
            }
            style={{ marginTop: SPACE.sm }}
          />
        </>
      ) : (
        <Button
          title={busy ? 'Connecting…' : 'Connect Health Connect'}
          loading={busy}
          onPress={() =>
            void run(async () => {
              const n = await connect();
              if (n === 0) return 'No permissions were granted. Tap Connect again to choose.';
              return `Connected (${n} permissions). ${(await sync(30)).summary}`;
            })
          }
          style={{ marginTop: SPACE.md }}
        />
      )}
    </Card>
  );
}
