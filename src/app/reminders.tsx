import { useCallback, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Banner, Button, Card, Chip, H2, Muted, Row, Screen } from '@/components/kit';
import { ensurePermission, remindersSupported, rescheduleAll, sendTest } from '@/lib/reminders';
import { WEEKDAYS, formatMinutes, getReminderPrefs, saveReminderPrefs, type Reminder, type ReminderPrefs } from '@/lib/remindersCore';
import { useDataVersion } from '@/lib/dataVersion';
import { RADIUS, SPACE, useTheme } from '@/lib/theme';

/** Meal, water, weigh-in and custom reminders, plus fast-complete and GLP-1 dose alerts. */
export default function RemindersScreen() {
  const t = useTheme();
  const [prefs, setPrefs] = useState<ReminderPrefs | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [newLabel, setNewLabel] = useState('');

  const dataVersion = useDataVersion();
  useFocusEffect(
    useCallback(() => {
      // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
      if (dataVersion < 0) return;
      getReminderPrefs().then(setPrefs);
    }, [dataVersion]),
  );

  if (!prefs) return null;

  const commit = async (next: ReminderPrefs, askPermission = false) => {
    if (askPermission && remindersSupported && !(await ensurePermission())) {
      setNote('Notifications are blocked for MacroSnap. Turn them on in Android Settings → Apps → MacroSnap → Notifications.');
      return;
    }
    setPrefs(next);
    await saveReminderPrefs(next);
    const n = await rescheduleAll();
    if (remindersSupported) setNote(n ? `${n} reminder${n === 1 ? '' : 's'} scheduled.` : 'No reminders on.');
  };

  const patch = (id: string, change: Partial<Reminder>) =>
    commit({ ...prefs, list: prefs.list.map((r) => (r.id === id ? { ...r, ...change } : r)) }, change.enabled === true);

  const addCustom = () => {
    if (!newLabel.trim()) return;
    const r: Reminder = { id: `custom_${Date.now().toString(36)}`, label: newLabel.trim(), body: newLabel.trim(), minutes: 12 * 60, days: [], enabled: true, custom: true };
    setNewLabel('');
    setOpen(r.id);
    void commit({ ...prefs, list: [...prefs.list, r] }, true);
  };

  return (
    <Screen edges={[]}>
      {!remindersSupported ? (
        <Banner tone="warn">
          The iPhone web app cannot send reminders: iOS only delivers notifications to home-screen apps through a push server, and
          MacroSnap keeps everything on your phone. Settings saved here carry over to the Android app in a backup.
        </Banner>
      ) : null}
      {note ? <Banner tone="info">{note}</Banner> : null}

      <Card style={{ marginBottom: SPACE.md }}>
        <H2>Reminders</H2>
        {prefs.list.map((r) => (
          <View key={r.id} style={{ borderTopWidth: 1, borderTopColor: t.border, paddingVertical: SPACE.sm }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Pressable onPress={() => setOpen(open === r.id ? null : r.id)} style={{ flex: 1 }}>
                <Text style={{ color: t.text, fontWeight: '700', fontSize: 15 }}>{r.label}</Text>
                <Text style={{ color: t.textDim, fontSize: 12 }}>
                  {formatMinutes(r.minutes)} · {r.days.length === 0 || r.days.length === 7 ? 'every day' : r.days.map((d) => WEEKDAYS[d - 1]).join(', ')}
                </Text>
              </Pressable>
              <Chip label={r.enabled ? 'On' : 'Off'} selected={r.enabled} onPress={() => void patch(r.id, { enabled: !r.enabled })} />
            </Row>
            {open === r.id ? (
              <View style={{ marginTop: SPACE.sm }}>
                <Row style={{ gap: SPACE.sm }}>
                  <Chip label="−1 h" selected={false} onPress={() => void patch(r.id, { minutes: (r.minutes + 1380) % 1440 })} />
                  <Chip label="−15" selected={false} onPress={() => void patch(r.id, { minutes: (r.minutes + 1425) % 1440 })} />
                  <Text style={{ color: t.text, fontWeight: '800', minWidth: 72, textAlign: 'center' }}>{formatMinutes(r.minutes)}</Text>
                  <Chip label="+15" selected={false} onPress={() => void patch(r.id, { minutes: (r.minutes + 15) % 1440 })} />
                  <Chip label="+1 h" selected={false} onPress={() => void patch(r.id, { minutes: (r.minutes + 60) % 1440 })} />
                </Row>
                <Row style={{ flexWrap: 'wrap', gap: 6, marginTop: SPACE.sm }}>
                  {WEEKDAYS.map((d, i) => {
                    const on = r.days.length === 0 || r.days.includes(i + 1);
                    return (
                      <Chip
                        key={d}
                        label={d}
                        selected={on}
                        onPress={() => {
                          const all = r.days.length === 0 ? [1, 2, 3, 4, 5, 6, 7] : r.days;
                          const days = on ? all.filter((x) => x !== i + 1) : [...all, i + 1].sort();
                          if (days.length === 0) return;
                          void patch(r.id, { days: days.length === 7 ? [] : days });
                        }}
                      />
                    );
                  })}
                </Row>
                {r.custom ? (
                  <Pressable onPress={() => void commit({ ...prefs, list: prefs.list.filter((x) => x.id !== r.id) })} style={{ marginTop: SPACE.sm }}>
                    <Text style={{ color: t.danger, fontWeight: '700', fontSize: 13 }}>Delete this reminder</Text>
                  </Pressable>
                ) : null}
              </View>
            ) : null}
          </View>
        ))}
        <Row style={{ gap: SPACE.sm, marginTop: SPACE.md }}>
          <TextInput
            value={newLabel}
            onChangeText={setNewLabel}
            placeholder="New reminder, e.g. Take creatine"
            placeholderTextColor={t.textFaint}
            style={{ flex: 1, minWidth: 0, height: 42, borderWidth: 1, borderColor: t.border, borderRadius: RADIUS.md, paddingHorizontal: SPACE.md, color: t.text, backgroundColor: t.card }}
          />
          <Pressable onPress={addCustom} accessibilityLabel="Add reminder" style={{ width: 42, height: 42, borderRadius: RADIUS.md, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="add" size={22} color={t.accentText} />
          </Pressable>
        </Row>
      </Card>

      <Card style={{ marginBottom: SPACE.md }}>
        <H2>Alerts</H2>
        <Row style={{ justifyContent: 'space-between', paddingVertical: SPACE.sm }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: t.text, fontWeight: '700' }}>Fast complete</Text>
            <Muted>When a running fast reaches its goal.</Muted>
          </View>
          <Chip label={prefs.fastEnd ? 'On' : 'Off'} selected={prefs.fastEnd} onPress={() => void commit({ ...prefs, fastEnd: !prefs.fastEnd }, !prefs.fastEnd)} />
        </Row>
        <Row style={{ justifyContent: 'space-between', paddingVertical: SPACE.sm, borderTopWidth: 1, borderTopColor: t.border }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: t.text, fontWeight: '700' }}>GLP-1 dose</Text>
            <Muted>At the day and time set in GLP-1 mode.</Muted>
          </View>
          <Chip label={prefs.glp1Dose ? 'On' : 'Off'} selected={prefs.glp1Dose} onPress={() => void commit({ ...prefs, glp1Dose: !prefs.glp1Dose }, !prefs.glp1Dose)} />
        </Row>
      </Card>

      {remindersSupported ? (
        <Button
          title="Send a test notification"
          variant="ghost"
          onPress={async () => {
            if (!(await ensurePermission())) {
              setNote('Notifications are blocked for MacroSnap. Turn them on in Android Settings.');
              return;
            }
            await sendTest();
            setNote('A test notification arrives in a few seconds.');
          }}
        />
      ) : null}
    </Screen>
  );
}
