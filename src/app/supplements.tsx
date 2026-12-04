import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Banner, Button, Card, H2, Muted, Row, Screen } from '@/components/kit';
import { appDb, deleteMeal } from '@/lib/db';
import { useDataVersion } from '@/lib/dataVersion';
import { dayKey, prettyDay } from '@/lib/day';
import { prepareForVision } from '@/lib/image';
import type { NutrientKey } from '@/lib/micros';
import { pickPhotoUri } from '@/lib/pickPhoto';
import { useApp } from '@/lib/store';
import {
  deleteSupplement,
  getSupplements,
  logSupplement,
  readSupplementLabel,
  saveSupplement,
  setSupplementDaily,
  SUPPLEMENT_NUTRIENTS,
  supplementItem,
  supplementWarnings,
  toAppAmount,
  type ReadSupplement,
  type Supplement,
} from '@/lib/supplements';
import { RADIUS, SPACE, useTheme } from '@/lib/theme';
import type { FoodItem } from '@/lib/types';
import { describeApiError } from '@/lib/vision';

const COMMON = 8;

/** One line per nutrient a supplement carries: "Vitamin D 25 µg · Zinc 11 mg". */
function summary(item: FoodItem, max = 4): string {
  const parts: string[] = [];
  for (const n of SUPPLEMENT_NUTRIENTS) {
    const v = n.key === 'potassium_mg' ? item.potassium_mg : item.micros?.[n.key as keyof NonNullable<FoodItem['micros']>];
    if (typeof v === 'number' && v > 0) parts.push(`${n.label} ${Math.round(v * 100) / 100} ${n.unit}`);
  }
  if (!parts.length) return 'No tracked nutrients';
  return parts.length > max ? `${parts.slice(0, max).join(' · ')} +${parts.length - max} more` : parts.join(' · ');
}

/**
 * Supplements: save each one once (scan its label or type it in), then tap
 * "Took it" or let it log itself every day. Their vitamins and minerals count
 * toward the day's totals, and the supplement-only upper limits are checked.
 */
export default function SupplementsScreen() {
  const t = useTheme();
  const router = useRouter();
  const { profile, refresh } = useApp();
  const params = useLocalSearchParams<{ day?: string }>();
  const day = params.day && /^\d{4}-\d{2}-\d{2}$/.test(params.day) ? params.day : dayKey();
  const [saved, setSaved] = useState<Supplement[]>([]);
  const [today, setToday] = useState<{ id: number; title: string; items: FoodItem[] }[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [read, setRead] = useState<ReadSupplement | null>(null);
  const [manual, setManual] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const load = useCallback(async () => {
    setSaved(await getSupplements());
    const db = await appDb();
    const rows = await db.getAllAsync<{ id: number; title: string; items: string }>(
      "SELECT id, title, items FROM meals WHERE day = ? AND category = 'supplements' ORDER BY timestamp",
      [day],
    );
    setToday(rows.map((r) => ({ id: r.id, title: r.title, items: JSON.parse(r.items) as FoodItem[] })));
  }, [day]);

  const dataVersion = useDataVersion();
  useFocusEffect(
    useCallback(() => {
      // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
      if (dataVersion < 0) return;
      void load();
    }, [load, dataVersion]),
  );

  const warnings = supplementWarnings(today.flatMap((e) => e.items), profile?.age ?? 30);

  const took = async (s: Supplement) => {
    await logSupplement(s, day);
    setNote(`Logged ${s.name}${day === dayKey() ? '' : ` on ${prettyDay(day)}`}.`);
    await load();
    await refresh();
  };

  const scan = async () => {
    if (busy) return;
    setError(null);
    setNote(null);
    // The photo picker has to open straight from the tap (web rule), before any other await.
    const uri = await pickPhotoUri({ camera: true, hint: 'Fill the frame with the Supplement Facts panel' });
    if (!uri) return;
    setBusy(true);
    try {
      const prepared = await prepareForVision(uri);
      setRead(await readSupplementLabel(prepared.base64));
    } catch (e) {
      setError(describeApiError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen edges={[]}>
      <Muted>
        Vitamins and minerals from your supplements count toward your daily totals. Amounts come from the label you scan or type,
        never from a guess.
      </Muted>

      {warnings.map((w) => (
        <Banner key={w.label} tone="warn">
          {w.message}
        </Banner>
      ))}
      {error ? <Banner tone="danger">{error}</Banner> : null}
      {note ? <Banner tone="info">{note}</Banner> : null}

      <Card style={{ marginTop: SPACE.md, marginBottom: SPACE.md }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <H2>{day === dayKey() ? 'Taken today' : `Taken ${prettyDay(day)}`}</H2>
          <Text style={{ color: t.textFaint, fontSize: 12 }}>{today.length}</Text>
        </Row>
        {today.length === 0 ? (
          <Muted style={{ marginTop: 4 }}>Nothing yet. Tap “Took it” on a supplement below.</Muted>
        ) : (
          today.map((e) => (
            <Row key={e.id} style={{ justifyContent: 'space-between', paddingVertical: 6, borderTopWidth: 1, borderTopColor: t.border, marginTop: 6 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: t.text, fontWeight: '700' }}>{e.title}</Text>
                <Text style={{ color: t.textDim, fontSize: 12, marginTop: 2 }}>{summary(e.items[0] ?? ({} as FoodItem), 3)}</Text>
              </View>
              <Pressable
                onPress={async () => {
                  await deleteMeal(e.id);
                  await load();
                  await refresh();
                }}
                hitSlop={10}
                accessibilityLabel={`Remove ${e.title}`}>
                <Ionicons name="close" size={18} color={t.textFaint} />
              </Pressable>
            </Row>
          ))
        )}
      </Card>

      {read ? (
        <ReadCard
          read={read}
          onCancel={() => setRead(null)}
          onSave={async (name, daily) => {
            await saveSupplement({ name, serving: read.serving, item: { ...read.item, name }, daily });
            setRead(null);
            setNote(`Saved ${name}. Tap “Took it” to log it.`);
            await load();
          }}
        />
      ) : null}

      {manual ? (
        <ManualCard
          onCancel={() => setManual(false)}
          onSave={async (s) => {
            await saveSupplement(s);
            setManual(false);
            setNote(`Saved ${s.name}. Tap “Took it” to log it.`);
            await load();
          }}
        />
      ) : null}

      {!read && !manual ? (
        <Row style={{ gap: SPACE.sm, marginBottom: SPACE.md }}>
          <Button title={busy ? 'Reading label…' : 'Scan a label'} loading={busy} onPress={scan} style={{ flex: 1 }} />
          <Button title="Type it in" variant="secondary" onPress={() => setManual(true)} style={{ flex: 1 }} />
        </Row>
      ) : null}

      <H2>Your supplements</H2>
      {saved.length === 0 ? (
        <Muted style={{ marginTop: 4 }}>None saved yet. Scan the Supplement Facts panel on the bottle, or type the amounts in.</Muted>
      ) : (
        saved.map((s) => (
          <Card key={s.id} style={{ marginTop: SPACE.sm, padding: SPACE.md }}>
            <Row style={{ alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: t.text, fontWeight: '700', fontSize: 15 }}>{s.name}</Text>
                <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 1 }}>{s.serving || '1 serving'}</Text>
                <Text style={{ color: t.textDim, fontSize: 12, marginTop: 4, lineHeight: 17 }}>{summary(s.item)}</Text>
              </View>
              <Pressable onPress={() => took(s)} style={[styles.took, { backgroundColor: t.accent }]} accessibilityLabel={`Took ${s.name}`}>
                <Text style={{ color: t.accentText, fontWeight: '800', fontSize: 13 }}>Took it</Text>
              </Pressable>
            </Row>
            <Row style={{ justifyContent: 'space-between', marginTop: SPACE.sm }}>
              <Pressable
                onPress={async () => {
                  await setSupplementDaily(s.id, !s.daily);
                  await load();
                }}
                style={[styles.toggle, { borderColor: s.daily ? t.accent : t.border, backgroundColor: s.daily ? `${t.accent}22` : t.cardAlt }]}>
                <Ionicons name={s.daily ? 'checkmark-circle' : 'ellipse-outline'} size={15} color={s.daily ? t.accent : t.textFaint} />
                <Text style={{ color: s.daily ? t.accent : t.textDim, fontSize: 12, fontWeight: '700', marginLeft: 5 }}>Log every day</Text>
              </Pressable>
              <Pressable
                onPress={async () => {
                  await deleteSupplement(s.id);
                  await load();
                }}
                hitSlop={8}>
                <Text style={{ color: t.textFaint, fontSize: 12 }}>Delete</Text>
              </Pressable>
            </Row>
          </Card>
        ))
      )}

      <Muted style={{ marginTop: SPACE.lg }}>
        Some upper limits apply to supplements only (magnesium, niacin, folic acid, vitamin E, retinol), so the app checks those here.
        This is a tracker, not medical advice.
      </Muted>
      <Button title="See all vitamins and minerals" variant="ghost" onPress={() => router.push('/nutrients')} style={{ marginTop: SPACE.sm }} />
    </Screen>
  );
}

/** What the label scan read, to check before saving. */
function ReadCard({ read, onSave, onCancel }: { read: ReadSupplement; onSave: (name: string, daily: boolean) => void; onCancel: () => void }) {
  const t = useTheme();
  const [name, setName] = useState(read.name);
  const [daily, setDaily] = useState(false);
  return (
    <Card style={{ marginBottom: SPACE.md }}>
      <Text style={[styles.label, { color: t.textDim }]}>READ FROM THE LABEL · PER {read.serving.toUpperCase()}</Text>
      <TextInput value={name} onChangeText={setName} style={[styles.input, { color: t.text, borderColor: t.border, backgroundColor: t.cardAlt }]} />
      <View style={{ marginTop: SPACE.sm }}>
        {read.lines.map((l) => (
          <Row key={l.label} style={{ justifyContent: 'space-between', paddingVertical: 3 }}>
            <Text style={{ color: t.text, fontSize: 13 }}>{l.label}</Text>
            <Text style={{ color: t.textDim, fontSize: 13, fontWeight: '700' }}>
              {l.amount} {l.unit}
            </Text>
          </Row>
        ))}
      </View>
      {read.notes ? <Text style={{ color: t.textFaint, fontSize: 12, marginTop: SPACE.sm }}>{read.notes}</Text> : null}
      <Pressable onPress={() => setDaily((d) => !d)} style={[styles.toggle, { alignSelf: 'flex-start', marginTop: SPACE.md, borderColor: daily ? t.accent : t.border, backgroundColor: daily ? `${t.accent}22` : t.cardAlt }]}>
        <Ionicons name={daily ? 'checkmark-circle' : 'ellipse-outline'} size={15} color={daily ? t.accent : t.textFaint} />
        <Text style={{ color: daily ? t.accent : t.textDim, fontSize: 12, fontWeight: '700', marginLeft: 5 }}>Log every day</Text>
      </Pressable>
      <Row style={{ gap: SPACE.sm, marginTop: SPACE.md }}>
        <Button title="Save supplement" onPress={() => onSave(name.trim() || read.name, daily)} style={{ flex: 1 }} />
        <Button title="Cancel" variant="ghost" onPress={onCancel} style={{ flex: 1 }} />
      </Row>
    </Card>
  );
}

/** Typing a supplement in: name, serving, and the amounts printed on the bottle. */
function ManualCard({ onSave, onCancel }: { onSave: (s: Omit<Supplement, 'id'>) => void; onCancel: () => void }) {
  const t = useTheme();
  const [name, setName] = useState('');
  const [serving, setServing] = useState('1 capsule');
  const [amounts, setAmounts] = useState<Partial<Record<NutrientKey, string>>>({});
  const [iu, setIu] = useState<Partial<Record<NutrientKey, boolean>>>({});
  const [more, setMore] = useState(false);
  const [daily, setDaily] = useState(false);

  const values: Partial<Record<NutrientKey, number>> = {};
  for (const n of SUPPLEMENT_NUTRIENTS) {
    const raw = parseFloat(amounts[n.key] ?? '');
    if (!(raw > 0)) continue;
    const v = iu[n.key] ? toAppAmount(n.key, raw, 'IU') : raw;
    if (v != null) values[n.key] = v;
  }
  const canSave = name.trim().length > 0 && Object.keys(values).length > 0;

  return (
    <Card style={{ marginBottom: SPACE.md }}>
      <Text style={[styles.label, { color: t.textDim }]}>NAME</Text>
      <TextInput value={name} onChangeText={setName} placeholder="e.g. Vitamin D3" placeholderTextColor={t.textFaint} style={[styles.input, { color: t.text, borderColor: t.border, backgroundColor: t.cardAlt }]} />
      <Text style={[styles.label, { color: t.textDim, marginTop: SPACE.sm }]}>ONE SERVING</Text>
      <TextInput value={serving} onChangeText={setServing} placeholder="1 capsule" placeholderTextColor={t.textFaint} style={[styles.input, { color: t.text, borderColor: t.border, backgroundColor: t.cardAlt }]} />
      <Text style={[styles.label, { color: t.textDim, marginTop: SPACE.md }]}>AMOUNTS PER SERVING (FROM THE LABEL)</Text>
      {SUPPLEMENT_NUTRIENTS.slice(0, more ? undefined : COMMON).map((n) => (
        <Row key={n.key} style={{ marginTop: 6 }}>
          <Text style={{ color: t.text, fontSize: 13, flex: 1 }}>{n.label}</Text>
          <TextInput
            value={amounts[n.key] ?? ''}
            onChangeText={(v) => setAmounts((a) => ({ ...a, [n.key]: v }))}
            keyboardType="decimal-pad"
            placeholder="0"
            placeholderTextColor={t.textFaint}
            accessibilityLabel={`${n.label} amount`}
            style={[styles.amount, { color: t.text, borderColor: t.border, backgroundColor: t.cardAlt }]}
          />
          {n.iu ? (
            <Pressable onPress={() => setIu((m) => ({ ...m, [n.key]: !m[n.key] }))} style={[styles.unit, { borderColor: t.border }]} accessibilityLabel={`${n.label} unit`}>
              <Text style={{ color: t.accent, fontSize: 12, fontWeight: '700' }}>{iu[n.key] ? 'IU' : n.unit}</Text>
            </Pressable>
          ) : (
            <View style={[styles.unit, { borderColor: 'transparent' }]}>
              <Text style={{ color: t.textDim, fontSize: 12 }}>{n.unit}</Text>
            </View>
          )}
        </Row>
      ))}
      <Pressable onPress={() => setMore((m) => !m)} hitSlop={8} style={{ marginTop: SPACE.sm }}>
        <Text style={{ color: t.accent, fontSize: 12, fontWeight: '700' }}>{more ? 'Fewer nutrients' : `More nutrients (${SUPPLEMENT_NUTRIENTS.length - COMMON})`}</Text>
      </Pressable>
      <Text style={{ color: t.textFaint, fontSize: 11, marginTop: SPACE.sm, lineHeight: 16 }}>
        Tap the unit on vitamins D, A and E to enter IU; the app converts it. Folate is in µg DFE, as modern labels print it.
      </Text>
      <Pressable onPress={() => setDaily((d) => !d)} style={[styles.toggle, { alignSelf: 'flex-start', marginTop: SPACE.md, borderColor: daily ? t.accent : t.border, backgroundColor: daily ? `${t.accent}22` : t.cardAlt }]}>
        <Ionicons name={daily ? 'checkmark-circle' : 'ellipse-outline'} size={15} color={daily ? t.accent : t.textFaint} />
        <Text style={{ color: daily ? t.accent : t.textDim, fontSize: 12, fontWeight: '700', marginLeft: 5 }}>Log every day</Text>
      </Pressable>
      <Row style={{ gap: SPACE.sm, marginTop: SPACE.md }}>
        <Button
          title="Save supplement"
          disabled={!canSave}
          onPress={() => onSave({ name: name.trim(), serving: serving.trim(), item: supplementItem(name.trim(), values), daily })}
          style={{ flex: 1 }}
        />
        <Button title="Cancel" variant="ghost" onPress={onCancel} style={{ flex: 1 }} />
      </Row>
    </Card>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 11, fontWeight: '700', letterSpacing: 0.4 },
  input: { borderWidth: 1, borderRadius: RADIUS.sm, paddingHorizontal: SPACE.md, height: 42, fontSize: 15, marginTop: 6, minWidth: 0 },
  amount: { width: 84, height: 36, borderWidth: 1, borderRadius: RADIUS.sm, textAlign: 'right', paddingHorizontal: 8, fontSize: 14, fontWeight: '700' },
  unit: { width: 46, height: 36, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderRadius: RADIUS.sm, marginLeft: 6 },
  took: { paddingHorizontal: 14, height: 34, borderRadius: RADIUS.pill, alignItems: 'center', justifyContent: 'center', marginLeft: SPACE.sm },
  toggle: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: RADIUS.pill, paddingHorizontal: 10, height: 30 },
});
