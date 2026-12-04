import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Card, Row } from '@/components/kit';
import { useDataVersion } from '@/lib/dataVersion';
import { addDays, dayKey, prettyDay } from '@/lib/day';
import { detectPlateaus, type LiftPlateau, type PlateauReason, type WeightPlateau } from '@/lib/plateau';
import { getJsonPref, setJsonPref } from '@/lib/settings';
import { setLabel } from '@/lib/setFormat';
import { useApp } from '@/lib/store';
import { SPACE, useTheme } from '@/lib/theme';
import { kgToUnit } from '@/lib/units';

const DISMISSED_KEY = 'macrosnap.plateauDismissed';
/** A dismissed plateau stays hidden this long, then comes back if it's still there. */
const HIDE_DAYS = 14;
const AMBER = '#FFB547';

async function visible<T extends { key: string }>(items: T[]): Promise<T[]> {
  const dismissed = await getJsonPref<Record<string, string>>(DISMISSED_KEY, {});
  const cutoff = addDays(dayKey(), -HIDE_DAYS);
  return items.filter((p) => !dismissed[p.key] || dismissed[p.key] < cutoff);
}

async function dismiss(key: string): Promise<void> {
  const dismissed = await getJsonPref<Record<string, string>>(DISMISSED_KEY, {});
  // Old entries are dropped so the list doesn't grow forever.
  const cutoff = addDays(dayKey(), -60);
  const kept = Object.fromEntries(Object.entries(dismissed).filter(([, d]) => d >= cutoff));
  await setJsonPref(DISMISSED_KEY, { ...kept, [key]: dayKey() });
}

function Reasons({ reasons }: { reasons: PlateauReason[] }) {
  const t = useTheme();
  return (
    <View style={{ marginTop: SPACE.sm, gap: 8 }}>
      {reasons.map((r) => (
        <Row key={r.id} style={{ alignItems: 'flex-start' }}>
          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: AMBER, marginTop: 7, marginRight: 8 }} />
          <Text style={{ color: t.textDim, fontSize: 13, lineHeight: 19, flex: 1 }}>{r.text}</Text>
        </Row>
      ))}
    </View>
  );
}

function Header({ title, onClose }: { title: string; onClose: () => void }) {
  const t = useTheme();
  return (
    <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <Row style={{ flex: 1, minWidth: 0 }}>
        <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: `${AMBER}22`, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="pause" size={15} color={AMBER} />
        </View>
        <Text style={{ color: t.text, fontWeight: '800', fontSize: 15, marginLeft: 10, flex: 1 }}>{title}</Text>
      </Row>
      <Pressable onPress={onClose} hitSlop={10} accessibilityLabel="Hide for two weeks">
        <Ionicons name="close" size={18} color={t.textFaint} />
      </Pressable>
    </Row>
  );
}

/** Today: your weight has stalled against your goal, and why (from your logs). */
export function WeightPlateauCard() {
  const t = useTheme();
  const router = useRouter();
  const { unit } = useApp();
  const [plateau, setPlateau] = useState<WeightPlateau | null>(null);
  const dataVersion = useDataVersion();
  useFocusEffect(
    useCallback(() => {
      // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
      if (dataVersion < 0) return;
      let live = true;
      detectPlateaus()
        .then(async (p) => (p.weight ? (await visible([p.weight]))[0] ?? null : null))
        .then((w) => live && setPlateau(w))
        .catch(() => undefined);
      return () => {
        live = false;
      };
    }, [dataVersion]),
  );
  if (!plateau) return null;
  const rate = kgToUnit(plateau.rateKgPerWeek, unit);
  return (
    <Card style={{ marginBottom: SPACE.md, borderColor: `${AMBER}66` }}>
      <Header
        title={`Your weight has stalled for ${plateau.weeks} weeks`}
        onClose={async () => {
          await dismiss(plateau.key);
          setPlateau(null);
        }}
      />
      <Text style={{ color: t.textFaint, fontSize: 12, marginTop: 6 }}>
        Trend {rate >= 0 ? '+' : '−'}
        {Math.abs(Math.round(rate * 100) / 100)} {unit}/week, aiming to {plateau.direction}. Here’s what your logs show:
      </Text>
      <Reasons reasons={plateau.reasons} />
      <Pressable onPress={() => router.push('/report')} hitSlop={6} style={{ marginTop: SPACE.md }}>
        <Text style={{ color: t.accent, fontWeight: '800', fontSize: 13 }}>See your trends ›</Text>
      </Pressable>
    </Card>
  );
}

/** Gym tab: lifts with no new best in 3+ sessions, each with the likely reasons. */
export function LiftPlateauCard() {
  const t = useTheme();
  const router = useRouter();
  const { unit } = useApp();
  const [lifts, setLifts] = useState<LiftPlateau[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  const dataVersion = useDataVersion();
  useFocusEffect(
    useCallback(() => {
      // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
      if (dataVersion < 0) return;
      let live = true;
      detectPlateaus()
        .then((p) => visible(p.lifts))
        .then((l) => {
          if (!live) return;
          setLifts(l);
          setOpen((o) => (o != null && l.some((x) => x.exerciseId === o) ? o : (l[0]?.exerciseId ?? null)));
        })
        .catch(() => undefined);
      return () => {
        live = false;
      };
    }, [dataVersion]),
  );
  if (!lifts.length) return null;
  return (
    <Card style={{ marginBottom: SPACE.md, borderColor: `${AMBER}66` }}>
      <Header
        title={lifts.length === 1 ? `${lifts[0].name} has stalled` : `${lifts.length} lifts have stalled`}
        onClose={async () => {
          for (const l of lifts) await dismiss(l.key);
          setLifts([]);
        }}
      />
      {lifts.map((l) => {
        const expanded = open === l.exerciseId;
        return (
          <View key={l.key} style={{ marginTop: SPACE.md, paddingTop: lifts.length > 1 ? SPACE.sm : 0, borderTopWidth: lifts.length > 1 ? 1 : 0, borderTopColor: t.border }}>
            <Pressable onPress={() => setOpen(expanded ? null : l.exerciseId)} accessibilityRole="button" accessibilityState={{ expanded }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  {lifts.length > 1 ? <Text style={{ color: t.text, fontWeight: '700', fontSize: 14 }}>{l.name}</Text> : null}
                  <Text style={{ color: t.textFaint, fontSize: 12, marginTop: 2 }}>
                    Best {setLabel(l.best, l.kind, unit)} on {prettyDay(l.prDay)} · {l.sessionsSince} sessions since
                  </Text>
                </View>
                <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={16} color={t.textFaint} />
              </Row>
            </Pressable>
            {expanded ? (
              <>
                <Reasons reasons={l.reasons} />
                <Pressable onPress={() => router.push({ pathname: '/log-exercise', params: { id: String(l.exerciseId) } })} hitSlop={6} style={{ marginTop: SPACE.sm }}>
                  <Text style={{ color: t.accent, fontWeight: '800', fontSize: 13 }}>Open {l.name} ›</Text>
                </Pressable>
              </>
            ) : null}
          </View>
        );
      })}
    </Card>
  );
}
