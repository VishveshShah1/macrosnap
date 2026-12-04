import { useCallback, useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Banner, Button, Card, Chip, H2, Muted, Row, Screen } from '@/components/kit';
import { confirmDestructive } from '@/lib/confirm';
import { useDataVersion } from '@/lib/dataVersion';
import { dayKey, prettyDay } from '@/lib/day';
import {
  GLP1_MEDS,
  SEVERITY,
  SIDE_EFFECTS,
  SITES,
  deleteDose,
  getDoses,
  getGlp1Settings,
  getSideEffectsForDay,
  logDose,
  medById,
  nextDose,
  setGlp1Settings,
  setSideEffect,
  siteLabel,
  suggestSite,
  treatmentWeek,
  weightSinceStart,
  type Dose,
  type Glp1Settings,
} from '@/lib/glp1';
import { getReminderPrefs, saveReminderPrefs, WEEKDAYS, formatMinutes } from '@/lib/remindersCore';
import { ensurePermission, remindersSupported, rescheduleAll } from '@/lib/reminders';
import { useApp } from '@/lib/store';
import { RADIUS, SPACE, useTheme } from '@/lib/theme';
import { formatWeight } from '@/lib/units';

/** GLP-1 mode: medication, dose log with site rotation, side effects, progress. */
export default function Glp1Screen() {
  const t = useTheme();
  const { unit, profile, log, day } = useApp();
  const [s, setS] = useState<Glp1Settings | null>(null);
  const [doses, setDoses] = useState<Dose[]>([]);
  const [effects, setEffects] = useState<Record<string, number>>({});
  const [doseText, setDoseText] = useState('');
  const [site, setSite] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [since, setSince] = useState<{ startKg: number; nowKg: number; startDay: string } | null>(null);
  const [setup, setSetup] = useState(false);
  const [reminder, setReminder] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);

  const load = useCallback(async (fillForm: boolean) => {
    const settings = await getGlp1Settings();
    const list = await getDoses();
    setS(settings);
    setDoses(list);
    setEffects(await getSideEffectsForDay(dayKey()));
    // The form is filled on the first load, a fresh focus and after logging a dose, never when a voice change reloads
    // the lists under the sheet: that would overwrite a dose being typed.
    if (fillForm) {
      setDoseText(settings.doseMg !== null ? String(settings.doseMg) : '');
      setSite(suggestSite(list));
      if (!settings.enabled) setSetup(true);
    }
    setSince(await weightSinceStart(settings, list));
    setReminder((await getReminderPrefs()).glp1Dose);
  }, []);
  // True until the form is filled for this visit, and again once the screen loses focus. This focus effect never
  // changes, so its cleanup runs only on blur (the loader's cleanup below would also run on every data-version change).
  const formStale = useRef(true);
  useFocusEffect(
    useCallback(
      () => () => {
        formStale.current = true;
      },
      [],
    ),
  );
  const dataVersion = useDataVersion();
  useFocusEffect(
    useCallback(() => {
      // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
      if (dataVersion < 0) return;
      const fillForm = formStale.current;
      formStale.current = false;
      void load(fillForm);
    }, [load, dataVersion]),
  );

  if (!s) return null;
  const med = medById(s.medication);

  const update = async (patch: Partial<Glp1Settings>) => {
    const next = { ...s, ...patch };
    setS(next);
    await setGlp1Settings(next);
    await rescheduleAll();
  };

  const toggleReminder = async () => {
    const on = !reminder;
    if (on && !(await ensurePermission())) {
      setSaved('Notifications are blocked for MacroSnap. Allow them in Android settings.');
      return;
    }
    const prefs = await getReminderPrefs();
    await saveReminderPrefs({ ...prefs, glp1Dose: on });
    setReminder(on);
    await rescheduleAll();
  };

  const submitDose = async () => {
    const mg = parseFloat(doseText.replace(',', '.'));
    await logDose({ medication: s.medication, doseMg: Number.isFinite(mg) ? mg : null, site: med.injection ? site : null, note });
    // One update: two in a row would each start from the same stale settings.
    const patch: Partial<Glp1Settings> = {};
    if (!s.startDay) patch.startDay = dayKey();
    if (Number.isFinite(mg) && mg !== s.doseMg) patch.doseMg = mg;
    if (Object.keys(patch).length) await update(patch);
    setNote('');
    setSaved('Dose logged.');
    // Refill the form: the dose just logged, and the next site in the rotation.
    await load(true);
  };

  const next = nextDose(s, doses);
  const week = treatmentWeek(s, doses);
  const severe = Object.values(effects).some((v) => v >= 3);
  const proteinToday = log && day === dayKey() ? log.totals.protein_g : 0;
  const proteinLeft = profile ? Math.max(0, profile.proteinTarget - proteinToday) : 0;

  return (
    <Screen edges={[]}>
      {!s.enabled ? (
        <Card style={{ marginBottom: SPACE.md }}>
          <H2>GLP-1 mode</H2>
          <Muted style={{ marginTop: 4 }}>
            For people prescribed a GLP-1 medication (semaglutide, tirzepatide and similar). Logs each dose and injection site,
            reminds you when the next one is due, tracks side effects, and shifts Today&apos;s tips toward protein, fibre and
            fluids, which matter more when appetite drops. It records what your prescriber set; it never changes a dose.
          </Muted>
          <Button
            title="Turn on GLP-1 mode"
            // Starts the weekly schedule on today; change it under Medication & schedule.
            onPress={() => void update({ enabled: true, doseDay: ((new Date().getDay() + 6) % 7) + 1 })}
            style={{ marginTop: SPACE.md }}
          />
        </Card>
      ) : null}

      {saved ? <Banner tone="info">{saved}</Banner> : null}

      {s.enabled ? (
        <Card style={{ marginBottom: SPACE.md }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: t.textDim, fontSize: 12, fontWeight: '700' }}>{week ? `WEEK ${week}` : 'NEXT DOSE'}</Text>
              <Text style={{ color: t.text, fontSize: 20, fontWeight: '800', marginTop: 2 }}>
                {next.daysAway < 0 ? 'Dose overdue' : next.daysAway === 0 ? 'Dose due today' : `Next dose in ${next.daysAway} day${next.daysAway === 1 ? '' : 's'}`}
              </Text>
              <Muted style={{ marginTop: 2 }}>
                {next.due.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })} · {formatMinutes(s.doseMinutes)}
                {s.doseMg !== null ? ` · ${s.doseMg} mg` : ''}
              </Muted>
            </View>
            <Ionicons name="medical-outline" size={28} color={next.daysAway <= 0 ? t.warn : t.accent} />
          </Row>
          {next.daysAway < 0 ? (
            <Text style={{ color: t.warn, fontSize: 12, marginTop: SPACE.sm, lineHeight: 17 }}>
              {Math.abs(next.daysAway)} day{next.daysAway === -1 ? '' : 's'} past the schedule. Missed-dose rules differ between medications — follow the leaflet or ask your pharmacist.
            </Text>
          ) : null}
          {since ? (
            <Text style={{ color: t.textDim, fontSize: 13, marginTop: SPACE.sm }}>
              Weight since starting: {since.nowKg - since.startKg <= 0 ? '−' : '+'}
              {formatWeight(Math.abs(since.nowKg - since.startKg), unit)} (from {formatWeight(since.startKg, unit)} on {prettyDay(since.startDay)})
            </Text>
          ) : null}
        </Card>
      ) : null}

      {s.enabled ? (
        <Card style={{ marginBottom: SPACE.md }}>
          <H2>Log a dose</H2>
          <Row style={{ marginTop: SPACE.md, gap: SPACE.sm }}>
            <TextInput
              value={doseText}
              onChangeText={setDoseText}
              keyboardType="decimal-pad"
              placeholder="Dose"
              placeholderTextColor={t.textFaint}
              accessibilityLabel="Dose in milligrams"
              style={{ flex: 1, minWidth: 0, height: 46, borderWidth: 1, borderColor: t.border, borderRadius: RADIUS.md, paddingHorizontal: SPACE.md, color: t.text, fontSize: 16, fontWeight: '700', backgroundColor: t.card }}
            />
            <Text style={{ color: t.textDim }}>mg</Text>
          </Row>
          {med.injection ? (
            <>
              <Text style={{ color: t.textDim, fontSize: 12, fontWeight: '700', marginTop: SPACE.md }}>INJECTION SITE</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm, marginTop: SPACE.sm }}>
                {SITES.map((x) => (
                  <Chip key={x.id} label={x.id === suggestSite(doses) ? `${x.label} ★` : x.label} selected={site === x.id} onPress={() => setSite(x.id)} />
                ))}
              </View>
              <Muted style={{ marginTop: 4 }}>★ next in rotation: the spot you have gone longest without using.</Muted>
            </>
          ) : null}
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Note (optional)"
            placeholderTextColor={t.textFaint}
            style={{ marginTop: SPACE.md, height: 42, borderWidth: 1, borderColor: t.border, borderRadius: RADIUS.md, paddingHorizontal: SPACE.md, color: t.text, backgroundColor: t.card, minWidth: 0 }}
          />
          <Button title="Log dose" onPress={() => void submitDose()} style={{ marginTop: SPACE.md }} />
        </Card>
      ) : null}

      {s.enabled ? (
        <Card style={{ marginBottom: SPACE.md }}>
          <H2>How do you feel today?</H2>
          <Muted style={{ marginTop: 2, marginBottom: SPACE.sm }}>Tap to set how bad each one is. Shows up in the doctor report.</Muted>
          {SIDE_EFFECTS.map((e) => {
            const level = effects[e.id] ?? 0;
            return (
              <Row key={e.id} style={{ justifyContent: 'space-between', paddingVertical: 6, borderTopWidth: 1, borderTopColor: t.border }}>
                <Text style={{ color: t.text, fontSize: 14, flex: 1 }}>{e.label}</Text>
                <Row style={{ gap: 4 }}>
                  {SEVERITY.map((label, i) => (
                    <Pressable
                      key={label}
                      onPress={async () => {
                        await setSideEffect(dayKey(), e.id, i);
                        setEffects({ ...effects, [e.id]: i });
                      }}
                      accessibilityLabel={`${e.label}: ${label}`}
                      style={{ paddingHorizontal: 8, height: 28, borderRadius: RADIUS.pill, justifyContent: 'center', borderWidth: 1, borderColor: level === i ? (i >= 3 ? t.danger : i > 0 ? t.warn : t.accent) : t.border, backgroundColor: level === i ? (i >= 3 ? t.danger : i > 0 ? t.warn : t.cardAlt) : 'transparent' }}>
                      <Text style={{ color: level === i && i > 0 ? '#fff' : t.textDim, fontSize: 11, fontWeight: '700' }}>{label}</Text>
                    </Pressable>
                  ))}
                </Row>
              </Row>
            );
          })}
          {severe ? (
            <Banner tone="danger">
              Severe stomach pain that will not go away (with or without vomiting) can be pancreatitis, and repeated vomiting or
              diarrhea can dehydrate you. Contact your doctor, or get urgent care if it is bad.
            </Banner>
          ) : null}
        </Card>
      ) : null}

      {s.enabled ? (
        <Card style={{ marginBottom: SPACE.md }}>
          <H2>Eating on a GLP-1</H2>
          <Text style={{ color: t.textDim, fontSize: 13, lineHeight: 19, marginTop: 4 }}>
            • Protein first at each meal — it protects muscle while you lose weight.{proteinLeft > 0 ? ` ${Math.round(proteinLeft)} g to go today.` : ' Target hit today.'}
            {'\n'}• Smaller meals, eaten slowly; stop at the first sign of fullness. Greasy and very sweet foods often worsen nausea.
            {'\n'}• Fibre and fluids help with constipation — aim for your water goal even without thirst.
          </Text>
        </Card>
      ) : null}

      {s.enabled ? (
        <Card style={{ marginBottom: SPACE.md }}>
          <Pressable onPress={() => setSetup((v) => !v)}>
            <Row style={{ justifyContent: 'space-between' }}>
              <H2>Medication & schedule</H2>
              <Ionicons name={setup ? 'chevron-up' : 'chevron-down'} size={18} color={t.textDim} />
            </Row>
          </Pressable>
          {setup ? (
            <View style={{ marginTop: SPACE.sm }}>
              {GLP1_MEDS.map((m) => (
                <Pressable key={m.id} onPress={() => void update({ medication: m.id })} style={{ paddingVertical: 8, flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name={s.medication === m.id ? 'radio-button-on' : 'radio-button-off'} size={18} color={s.medication === m.id ? t.accent : t.textFaint} />
                  <Text style={{ color: t.text, marginLeft: 8, flex: 1 }}>{m.label}</Text>
                  <Text style={{ color: t.textFaint, fontSize: 11 }}>{m.frequency === 'weekly' ? 'weekly' : 'daily'}</Text>
                </Pressable>
              ))}
              {med.frequency === 'weekly' ? (
                <>
                  <Text style={{ color: t.textDim, fontSize: 12, fontWeight: '700', marginTop: SPACE.md }}>DOSE DAY</Text>
                  <Row style={{ flexWrap: 'wrap', gap: 6, marginTop: SPACE.sm }}>
                    {WEEKDAYS.map((d, i) => (
                      <Chip key={d} label={d} selected={s.doseDay === i + 1} onPress={() => void update({ doseDay: i + 1 })} />
                    ))}
                  </Row>
                </>
              ) : null}
              <Text style={{ color: t.textDim, fontSize: 12, fontWeight: '700', marginTop: SPACE.md }}>DOSE TIME</Text>
              <Row style={{ gap: SPACE.sm, marginTop: SPACE.sm }}>
                <Chip label="−30 min" selected={false} onPress={() => void update({ doseMinutes: (s.doseMinutes + 1410) % 1440 })} />
                <Text style={{ color: t.text, fontWeight: '800', fontSize: 16, minWidth: 80, textAlign: 'center' }}>{formatMinutes(s.doseMinutes)}</Text>
                <Chip label="+30 min" selected={false} onPress={() => void update({ doseMinutes: (s.doseMinutes + 30) % 1440 })} />
              </Row>
              <Row style={{ justifyContent: 'space-between', marginTop: SPACE.lg }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: t.text, fontWeight: '700' }}>Dose reminder</Text>
                  <Muted>{remindersSupported ? 'A notification at your dose time.' : 'Needs the Android app — iPhone web apps cannot schedule notifications.'}</Muted>
                </View>
                <Chip label={reminder ? 'On' : 'Off'} selected={reminder} onPress={() => void toggleReminder()} />
              </Row>
              <Button
                title="Turn off GLP-1 mode"
                variant="ghost"
                onPress={() => void update({ enabled: false })}
                style={{ marginTop: SPACE.lg }}
              />
            </View>
          ) : null}
        </Card>
      ) : null}

      {doses.length ? (
        <Card>
          <H2>Dose history</H2>
          {doses.slice(0, 30).map((d) => (
            <Row key={d.id} style={{ paddingVertical: 8, borderTopWidth: 1, borderTopColor: t.border }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: t.text, fontSize: 13, fontWeight: '700' }}>
                  {prettyDay(d.day)} · {new Date(d.timestamp).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
                  {d.doseMg !== null ? ` · ${d.doseMg} mg` : ''}
                </Text>
                <Text style={{ color: t.textDim, fontSize: 12 }}>{[siteLabel(d.site), d.note].filter(Boolean).join(' · ') || medById(d.medication).label}</Text>
              </View>
              <Pressable
                hitSlop={10}
                onPress={() => confirmDestructive('Delete dose', 'Remove this dose from the log?', 'Delete', async () => {
                  await deleteDose(d.id);
                  await load(false);
                })}>
                <Ionicons name="trash-outline" size={16} color={t.textFaint} />
              </Pressable>
            </Row>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}
