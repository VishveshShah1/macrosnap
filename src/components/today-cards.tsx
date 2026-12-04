import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Button, Card, H2, Muted, Row } from '@/components/kit';
import { checkinDue, estimateMaintenance, getCheckinState, rescaleMacros, setCheckinState, type AdaptiveEstimate } from '@/lib/adaptive';
import { useDataVersion } from '@/lib/dataVersion';
import { deleteMeal, updateTargets } from '@/lib/db';
import { dayKey } from '@/lib/day';
import { FAST_PROTOCOLS, fastHours, fastStage, formatDuration, getActiveFast, getFastHistory, type Fast } from '@/lib/fasting';
import { runAutolog } from '@/lib/logging';
import { runSupplementAutolog } from '@/lib/supplements';
import { getPlan, logPlanEntry, type PlanEntry } from '@/lib/planner';
import { getDoses, getGlp1Settings, medById, nextDose, type NextDose } from '@/lib/glp1';
import { formatGlucose, getGlucoseSettings, getReadings, statusOf, tagLabel, type GlucoseSettings, type Reading } from '@/lib/glucose';
import { formatMinutes } from '@/lib/remindersCore';
import { getBodyFatPct, getEnergyMethod, maintenance, type DayTargets } from '@/lib/targets';
import { CATEGORY_LABEL, type Totals, type UserProfile } from '@/lib/types';
import { MACRO, RADIUS, SPACE, useTheme } from '@/lib/theme';

/* ------------------------------------------------------------ tools row */

const TOOLS: { label: string; icon: React.ComponentProps<typeof Ionicons>['name']; href: string }[] = [
  { label: 'Coach', icon: 'sparkles-outline', href: '/coach' },
  { label: 'Planner', icon: 'calendar-outline', href: '/planner' },
  { label: 'Week review', icon: 'stats-chart-outline', href: '/week' },
  { label: 'Fasting', icon: 'timer-outline', href: '/fasting' },
  { label: 'Trackers', icon: 'pulse-outline', href: '/trackers' },
  { label: 'Photos', icon: 'images-outline', href: '/photos' },
  { label: 'Reports', icon: 'bar-chart-outline', href: '/report' },
  { label: 'Blood sugar', icon: 'water-outline', href: '/glucose' },
  { label: 'GLP-1', icon: 'medical-outline', href: '/glp1' },
  { label: 'Reminders', icon: 'notifications-outline', href: '/reminders' },
  { label: 'Export', icon: 'download-outline', href: '/export' },
];

export function ToolsRow() {
  const t = useTheme();
  const router = useRouter();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: SPACE.md }} contentContainerStyle={{ gap: SPACE.sm, paddingRight: SPACE.lg }}>
      {TOOLS.map((tool) => (
        <Pressable
          key={tool.href}
          onPress={() => router.push(tool.href as never)}
          style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, height: 34, borderRadius: RADIUS.pill, borderWidth: 1, borderColor: t.border, backgroundColor: t.cardAlt }}>
          <Ionicons name={tool.icon} size={14} color={t.accent} />
          <Text style={{ color: t.text, fontSize: 12, fontWeight: '700', marginLeft: 6 }}>{tool.label}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

/* ------------------------------------------------------------- fasting */

/** Shown when a fast is running, or you have fasted in the last two weeks. */
export function FastingCard() {
  const t = useTheme();
  const router = useRouter();
  const [active, setActive] = useState<Fast | null>(null);
  const [recent, setRecent] = useState(false);
  const [now, setNow] = useState(Date.now());
  const dataVersion = useDataVersion();

  useFocusEffect(
    useCallback(() => {
      // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
      if (dataVersion < 0) return;
      getActiveFast().then(setActive);
      getFastHistory(5).then((h) => setRecent(h.some((f) => Date.now() - f.startTs < 14 * 86_400_000)));
    }, [dataVersion]),
  );
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, [active]);

  if (!active && !recent) return null;
  if (!active) {
    return (
      <Card onPress={() => router.push('/fasting')} style={{ marginBottom: SPACE.md }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Row>
            <Ionicons name="timer-outline" size={16} color={MACRO.carbs} />
            <Text style={{ color: t.text, fontWeight: '700', marginLeft: 6 }}>Not fasting</Text>
          </Row>
          <Text style={{ color: t.accent, fontWeight: '700', fontSize: 12 }}>Start a fast ›</Text>
        </Row>
      </Card>
    );
  }
  const hours = fastHours(active, now);
  const pct = Math.min(1, hours / active.targetHours);
  const label = FAST_PROTOCOLS.find((p) => p.id === active.protocol)?.label ?? `${active.targetHours} h`;
  return (
    <Card onPress={() => router.push('/fasting')} style={{ marginBottom: SPACE.md }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Row>
          <Ionicons name="timer" size={16} color={MACRO.carbs} />
          <Text style={{ color: t.text, fontWeight: '700', marginLeft: 6 }}>Fasting · {label}</Text>
        </Row>
        <Text style={{ color: pct >= 1 ? t.accent : t.text, fontWeight: '800' }}>{formatDuration(hours)}</Text>
      </Row>
      <View style={{ height: 8, borderRadius: RADIUS.pill, backgroundColor: t.cardAlt, overflow: 'hidden', marginTop: SPACE.sm }}>
        <View style={{ height: '100%', width: `${pct * 100}%`, backgroundColor: pct >= 1 ? t.accent : MACRO.carbs }} />
      </View>
      <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 4 }}>
        {pct >= 1 ? 'Goal reached — end it whenever you eat.' : `${fastStage(hours)} · ${formatDuration(active.targetHours - hours)} to go`}
      </Text>
    </Card>
  );
}

/* ------------------------------------------------------ adaptive check-in */

/** Weekly: your logs and weigh-ins suggest a different maintenance. */
export function CheckinCard({ profile, onApplied }: { profile: UserProfile; onApplied: () => Promise<void> }) {
  const t = useTheme();
  const [est, setEst] = useState<AdaptiveEstimate | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [method, bodyFatPct, state] = await Promise.all([getEnergyMethod(), getBodyFatPct(), getCheckinState()]);
      const formula = maintenance({ ...profile, method, bodyFatPct }).tdee;
      const e = await estimateMaintenance(profile, formula);
      if (!cancelled && checkinDue(state, e)) setEst(e);
    })().catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [profile]);

  if (!est) return null;
  const up = est.suggestedTarget > est.currentTarget;
  const close = async (apply: boolean) => {
    if (apply) await updateTargets(rescaleMacros(profile, est.suggestedTarget));
    const s = await getCheckinState();
    await setCheckinState({ ...s, lastCheckin: dayKey() });
    setEst(null);
    if (apply) await onApplied();
  };
  return (
    <Card style={{ marginBottom: SPACE.md, borderColor: t.accent }}>
      <Row>
        <Ionicons name="analytics-outline" size={16} color={t.accent} />
        <H2>{'  '}Weekly check-in</H2>
      </Row>
      <Muted style={{ marginTop: 4 }}>
        Over {est.loggedDays} logged days you averaged {est.avgIntake} kcal while your weight trend moved{' '}
        {est.trendKgPerWeek >= 0 ? '+' : ''}
        {est.trendKgPerWeek} kg/week. That puts your real maintenance near {est.tdee} kcal.
      </Muted>
      <Text style={{ color: t.text, fontSize: 15, fontWeight: '700', marginTop: SPACE.sm }}>
        Suggested target: {est.suggestedTarget} kcal ({up ? '+' : ''}
        {est.suggestedTarget - est.currentTarget})
      </Text>
      {est.reasons.map((r) => (
        <Text key={r} style={{ color: t.textFaint, fontSize: 11, marginTop: 3 }}>
          {r}
        </Text>
      ))}
      <Row style={{ gap: SPACE.sm, marginTop: SPACE.md }}>
        <Button title="Apply" onPress={() => close(true)} style={{ flex: 1 }} />
        <Button title="Not now" variant="ghost" onPress={() => close(false)} style={{ flex: 1 }} />
      </Row>
    </Card>
  );
}

/* ------------------------------------------------------------- autolog */

export function AutologBanner({ onChanged }: { onChanged: () => Promise<void> }) {
  const t = useTheme();
  const [logged, setLogged] = useState<{ names: string[]; mealIds: number[] } | null>(null);

  useEffect(() => {
    // Runs once per day; later mounts get an empty result and show nothing.
    Promise.all([runAutolog(), runSupplementAutolog(dayKey()).catch(() => ({ names: [], mealIds: [] }))])
      .then(async ([meals, supps]) => {
        const r = { names: [...meals.names, ...supps.names], mealIds: [...meals.mealIds, ...supps.mealIds] };
        if (r.names.length) {
          setLogged(r);
          await onChanged();
        }
      })
      .catch(() => {});
  }, [onChanged]);

  if (!logged) return null;
  const undo = async () => {
    for (const id of logged.mealIds) await deleteMeal(id);
    setLogged(null);
    await onChanged();
  };
  return (
    <Card style={{ marginBottom: SPACE.md }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Text style={{ color: t.text, fontSize: 13, flex: 1 }}>
          Auto-logged: {logged.names.join(', ')}
        </Text>
        <Pressable onPress={undo} hitSlop={8}>
          <Text style={{ color: t.accent, fontWeight: '700', fontSize: 13, marginLeft: SPACE.sm }}>Undo</Text>
        </Pressable>
        <Pressable onPress={() => setLogged(null)} hitSlop={8} style={{ marginLeft: SPACE.md }}>
          <Ionicons name="close" size={16} color={t.textFaint} />
        </Pressable>
      </Row>
    </Card>
  );
}

/* ---------------------------------------------------------------- tips */

export interface TipInput {
  totals: Totals;
  targets: DayTargets;
  fiberG: number | null;
  fiberTarget: number;
  satFatG: number | null;
  satFatLimit: number;
  waterMl: number;
  isToday: boolean;
  anyLogged: boolean;
  /** GLP-1 mode: appetite is low, so protein and fluids matter more. */
  glp1?: boolean;
}

/** Plain, practical nudges from today's numbers — MyNetDiary's daily analysis. */
export function dailyTips(i: TipInput, hour = new Date().getHours()): string[] {
  const tips: string[] = [];
  if (!i.anyLogged) return tips;
  const late = !i.isToday || hour >= 16;
  const proteinGap = i.targets.protein - i.totals.protein_g;
  if (i.glp1 && hour >= 12 && proteinGap > i.targets.protein * 0.5) {
    tips.push(`On a GLP-1, protein protects muscle while you lose weight — ${Math.round(proteinGap)} g to go. Eat the protein part of each meal first.`);
  }
  if (late && proteinGap > i.targets.protein * 0.3) {
    tips.push(`${Math.round(proteinGap)} g of protein to go. A cup of Greek yogurt adds ~23 g, a chicken breast ~50 g, a scoop of whey ~24 g.`);
  }
  if (late && i.fiberG !== null && i.fiberG < i.fiberTarget * 0.5) {
    tips.push(`Fibre is at ${Math.round(i.fiberG)} g of ${i.fiberTarget}. Oats, beans, berries, whole-grain bread and vegetables are the easy wins.`);
  }
  if (i.satFatG !== null && i.satFatG > i.satFatLimit) {
    tips.push(`Saturated fat is ${Math.round(i.satFatG)} g, over the ~${i.satFatLimit} g guide. Leaner meat, less cheese and butter, or olive oil instead bring it down.`);
  }
  if (i.isToday && hour >= 15 && i.waterMl < 1000) tips.push('Under a litre of water so far — have a glass with your next meal.');
  if (i.totals.calories > i.targets.calories * 1.15) {
    tips.push('Over target today. One day does not decide your progress — the weekly average is what counts.');
  } else if ((!i.isToday || hour >= 21) && i.totals.calories < i.targets.calories * 0.7) {
    tips.push('Well under target. Eating too little stalls training progress; add a snack if you are still hungry.');
  }
  return tips.slice(0, 2);
}

export function TipsCard({ tips }: { tips: string[] }) {
  const t = useTheme();
  if (!tips.length) return null;
  return (
    <Card style={{ marginBottom: SPACE.md }}>
      <Row style={{ marginBottom: 6 }}>
        <Ionicons name="bulb-outline" size={15} color={MACRO.fat} />
        <Text style={{ color: t.text, fontWeight: '700', marginLeft: 6 }}>Today&apos;s analysis</Text>
      </Row>
      {tips.map((tip) => (
        <Text key={tip} style={{ color: t.textDim, fontSize: 13, lineHeight: 19, marginTop: 4 }}>
          • {tip}
        </Text>
      ))}
    </Card>
  );
}

/* ---------------------------------------------------------------- GLP-1 */

/** Next dose at a glance, when GLP-1 mode is on. */
export function Glp1Card() {
  const t = useTheme();
  const router = useRouter();
  const [state, setState] = useState<{ next: NextDose; label: string; minutes: number } | null>(null);
  const dataVersion = useDataVersion();
  useFocusEffect(
    useCallback(() => {
      // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
      if (dataVersion < 0) return;
      (async () => {
        const s = await getGlp1Settings();
        if (!s.enabled) return setState(null);
        setState({ next: nextDose(s, await getDoses(5)), label: medById(s.medication).label.split(' (')[0], minutes: s.doseMinutes });
      })();
    }, [dataVersion]),
  );
  if (!state) return null;
  const { next } = state;
  const due = next.daysAway <= 0;
  return (
    <Card onPress={() => router.push('/glp1')} style={{ marginBottom: SPACE.md }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Row style={{ flex: 1 }}>
          <Ionicons name="medical-outline" size={16} color={due ? t.warn : t.accent} />
          <Text style={{ color: t.text, fontWeight: '700', marginLeft: 6, flex: 1 }} numberOfLines={1}>
            {next.daysAway < 0 ? 'GLP-1 dose overdue' : next.daysAway === 0 ? `GLP-1 dose due today · ${formatMinutes(state.minutes)}` : `Next ${state.label} dose in ${next.daysAway} d`}
          </Text>
        </Row>
        <Text style={{ color: t.accent, fontWeight: '700', fontSize: 12 }}>{due ? 'Log ›' : 'Open ›'}</Text>
      </Row>
    </Card>
  );
}

/* ---------------------------------------------------------- blood sugar */

/** Latest reading and how today's are doing, when blood sugar is on Today. */
export function GlucoseCard() {
  const t = useTheme();
  const router = useRouter();
  const [state, setState] = useState<{ s: GlucoseSettings; today: Reading[] } | null>(null);
  const dataVersion = useDataVersion();
  useFocusEffect(
    useCallback(() => {
      // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
      if (dataVersion < 0) return;
      (async () => {
        const s = await getGlucoseSettings();
        if (!s.enabled) return setState(null);
        setState({ s, today: await getReadings(dayKey(), dayKey()) });
      })();
    }, [dataVersion]),
  );
  if (!state) return null;
  const { s, today } = state;
  const last = today[today.length - 1];
  const inRange = today.filter((r) => statusOf(r.mmol, r.tag, s) === 'in').length;
  const lastStatus = last ? statusOf(last.mmol, last.tag, s) : null;
  return (
    <Card onPress={() => router.push('/glucose')} style={{ marginBottom: SPACE.md }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Row style={{ flex: 1 }}>
          <Ionicons name="water-outline" size={16} color={lastStatus && lastStatus !== 'in' ? t.warn : t.accent} />
          <Text style={{ color: t.text, fontWeight: '700', marginLeft: 6, flex: 1 }} numberOfLines={1}>
            {last
              ? `${formatGlucose(last.mmol, s.unit)}${last.tag ? ` · ${tagLabel(last.tag).toLowerCase()}` : ''} · ${new Date(last.timestamp).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}`
              : 'No blood sugar reading today'}
          </Text>
        </Row>
        <Text style={{ color: t.accent, fontWeight: '700', fontSize: 12 }}>{today.length ? `${inRange}/${today.length} in range` : 'Log ›'}</Text>
      </Row>
    </Card>
  );
}

/* ----------------------------------------------------------------- plan */

export function PlanCard({ day, onLogged }: { day: string; onLogged: () => Promise<void> }) {
  const t = useTheme();
  const router = useRouter();
  const [entries, setEntries] = useState<PlanEntry[]>([]);
  const dataVersion = useDataVersion();
  const load = useCallback(() => {
    // Never true: the React Compiler keeps only deps a callback reads, and a voice change must reload this.
    if (dataVersion < 0) return;
    getPlan(day, day).then((e) => setEntries(e.filter((x) => x.loggedId === null)));
  }, [day, dataVersion]);
  useFocusEffect(load);
  useEffect(load, [load]);

  if (!entries.length) return null;
  return (
    <Card style={{ marginBottom: SPACE.md }}>
      <Row style={{ justifyContent: 'space-between', marginBottom: SPACE.sm }}>
        <Row>
          <Ionicons name="calendar-outline" size={15} color={t.accent} />
          <Text style={{ color: t.text, fontWeight: '700', marginLeft: 6 }}>Planned</Text>
        </Row>
        <Pressable onPress={() => router.push('/planner')} hitSlop={8}>
          <Text style={{ color: t.accent, fontSize: 12, fontWeight: '700' }}>Planner ›</Text>
        </Pressable>
      </Row>
      {entries.map((e) => (
        <Row key={e.id} style={{ paddingVertical: 6, borderTopWidth: 1, borderTopColor: t.border }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: t.text, fontSize: 13, fontWeight: '600' }} numberOfLines={1}>
              {e.title}
            </Text>
            <Text style={{ color: t.textFaint, fontSize: 11 }}>
              {CATEGORY_LABEL[e.category]} · {Math.round(e.totals.calories)} kcal · P {Math.round(e.totals.protein_g)}
            </Text>
          </View>
          <Pressable
            onPress={async () => {
              await logPlanEntry(e);
              load();
              await onLogged();
            }}
            style={{ paddingHorizontal: 12, height: 30, borderRadius: RADIUS.pill, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: t.accentText, fontSize: 12, fontWeight: '800' }}>Log</Text>
          </Pressable>
        </Row>
      ))}
    </Card>
  );
}
