import { useState } from 'react';
import { Platform, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Banner, Button, Card, Chip, H2, Muted, Row, Screen } from '@/components/kit';
import { addDays, dayKey, prettyDay } from '@/lib/day';
import {
  dailyNutritionCsv,
  doctorReportPdf,
  exportFileName,
  foodDiaryCsv,
  healthCsv,
  nutritionReportPdf,
  workoutsCsv,
} from '@/lib/exports';
import { prepareFile, shareFile, type PreparedFile } from '@/lib/shareFile';
import { useApp } from '@/lib/store';
import { SPACE, useTheme } from '@/lib/theme';

type Kind = 'diary' | 'daily' | 'health' | 'workouts' | 'nutrition-pdf' | 'doctor-pdf';

const RANGES = [
  { days: 7, label: '7 days' },
  { days: 30, label: '30 days' },
  { days: 90, label: '90 days' },
  { days: 365, label: '1 year' },
] as const;

const ITEMS: { kind: Kind; title: string; detail: string; icon: React.ComponentProps<typeof Ionicons>['name'] }[] = [
  { kind: 'nutrition-pdf', title: 'Nutrition report (PDF)', detail: 'Averages, day-by-day table, every nutrient vs target, top foods.', icon: 'document-text-outline' },
  { kind: 'doctor-pdf', title: 'Health summary for your doctor (PDF)', detail: 'Weight, blood pressure, blood sugar and A1C, GLP-1 doses and side effects, medications, nutrition.', icon: 'medkit-outline' },
  { kind: 'diary', title: 'Food diary (CSV)', detail: 'Every food you logged, with grams, macros and all nutrients.', icon: 'restaurant-outline' },
  { kind: 'daily', title: 'Daily nutrition (CSV)', detail: 'One row per day: calories, macros, water, weight, exercise, nutrients.', icon: 'grid-outline' },
  { kind: 'health', title: 'Health readings (CSV)', detail: 'Weigh-ins, trackers, glucose, doses, side effects, fasts.', icon: 'pulse-outline' },
  { kind: 'workouts', title: 'Workouts (CSV)', detail: 'Every strength set and cardio session.', icon: 'barbell-outline' },
];

/** Spreadsheets and PDF reports (MyNetDiary's reports and data export). */
export default function ExportScreen() {
  const t = useTheme();
  const { profile, unit } = useApp();
  const [days, setDays] = useState<number>(30);
  const [busy, setBusy] = useState<Kind | null>(null);
  const [ready, setReady] = useState<PreparedFile | null>(null);
  const [error, setError] = useState<string | null>(null);

  const to = dayKey();
  const from = addDays(to, -(days - 1));

  const make = async (kind: Kind) => {
    if (!profile) return;
    setBusy(kind);
    setError(null);
    setReady(null);
    try {
      let file: PreparedFile;
      if (kind === 'nutrition-pdf') file = await prepareFile(exportFileName('nutrition-report', from, to, 'pdf'), await nutritionReportPdf(from, to, profile, unit), 'application/pdf');
      else if (kind === 'doctor-pdf') file = await prepareFile(exportFileName('health-summary', from, to, 'pdf'), await doctorReportPdf(from, to, profile, unit), 'application/pdf');
      else {
        const csv =
          kind === 'diary' ? await foodDiaryCsv(from, to) : kind === 'daily' ? await dailyNutritionCsv(from, to, unit) : kind === 'health' ? await healthCsv(from, to, unit) : await workoutsCsv(from, to, unit);
        file = await prepareFile(exportFileName(kind === 'diary' ? 'food-diary' : kind === 'daily' ? 'daily-nutrition' : kind, from, to, 'csv'), csv, 'text/csv');
      }
      setReady(file);
      // Android can open the share sheet straight away; the web has to wait for a tap.
      if (Platform.OS !== 'web') await shareFile(file);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  };

  if (!profile) return null;

  return (
    <Screen edges={[]}>
      <H2>Period</H2>
      <Row style={{ gap: SPACE.sm, flexWrap: 'wrap', marginTop: SPACE.sm }}>
        {RANGES.map((r) => (
          <Chip key={r.days} label={r.label} selected={days === r.days} onPress={() => setDays(r.days)} />
        ))}
      </Row>
      <Muted style={{ marginTop: SPACE.xs, marginBottom: SPACE.md }}>
        {prettyDay(from)} – {prettyDay(to)}
      </Muted>

      {error ? <Banner tone="danger">{error}</Banner> : null}

      {ready ? (
        <Card style={{ marginBottom: SPACE.md }}>
          <Row>
            <Ionicons name="checkmark-circle" size={18} color={t.accent} />
            <Text style={{ color: t.text, fontWeight: '700', marginLeft: 6, flex: 1 }} numberOfLines={2}>
              {ready.name}
            </Text>
          </Row>
          <Muted style={{ marginTop: 2 }}>{Math.max(1, Math.round(ready.bytes / 1024))} KB · ready</Muted>
          <Button title="Save or share" onPress={() => void shareFile(ready).catch((e) => setError(String(e)))} style={{ marginTop: SPACE.md }} />
        </Card>
      ) : null}

      {ITEMS.map((item) => (
        <Card key={item.kind} onPress={busy ? undefined : () => void make(item.kind)} style={{ marginBottom: SPACE.sm }}>
          <Row style={{ alignItems: 'flex-start' }}>
            <Ionicons name={item.icon} size={20} color={t.accent} style={{ marginTop: 1 }} />
            <View style={{ flex: 1, marginLeft: SPACE.md }}>
              <Text style={{ color: t.text, fontWeight: '700', fontSize: 15 }}>{busy === item.kind ? 'Creating…' : item.title}</Text>
              <Text style={{ color: t.textDim, fontSize: 12, marginTop: 2, lineHeight: 17 }}>{item.detail}</Text>
            </View>
            <Ionicons name="download-outline" size={18} color={t.textFaint} />
          </Row>
        </Card>
      ))}

      <Muted style={{ marginTop: SPACE.md }}>
        CSV files open in Excel, Google Sheets and Numbers. The doctor summary is written for a clinician to skim and says the data
        is self-recorded. For a full copy of everything, use Settings → Backup.
      </Muted>
    </Screen>
  );
}
