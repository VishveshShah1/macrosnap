import { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams, useNavigation, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';

import { Banner, Card, H2, Muted, Row, Screen } from '@/components/kit';
import { supplementWarnings } from '@/lib/supplements';
import { NutrientBar } from '@/components/nutrient-bars';
import { LIFE_STAGE_LABEL, lifeStage } from '@/lib/dri';
import { GROUP_LABEL, MICRO_DEFS, formatAmount, type MicroGroup, type NutrientKey } from '@/lib/micros';
import type { FoodItem } from '@/lib/types';
import { GROUPS, buildReport, contributors, targetContext, type GroupScore } from '@/lib/microReport';
import { prettyDay } from '@/lib/day';
import { useApp } from '@/lib/store';
import { RADIUS, SPACE, useTheme } from '@/lib/theme';
import { loadNutrientDb, type NutrientIndex } from '@/lib/nutrientDb';
import { foodsRichIn } from '@/lib/foodSuggestions';
import type { MicroKey } from '@/lib/micros';

/** Cronometer-style: for each of today's biggest gaps, everyday foods rich in it. */
function GapsCard({
  index,
  gaps,
  hasFood,
}: {
  index: NutrientIndex | null;
  gaps: { def: { key: NutrientKey; label: string; unit: string }; target: { amount?: number }; ratio: number | null }[];
  hasFood: boolean;
}) {
  const t = useTheme();
  if (!hasFood || !gaps.length) return null;
  return (
    <Card style={{ marginBottom: SPACE.md }}>
      <H2>Fill your gaps</H2>
      <Muted style={{ marginTop: 2, marginBottom: SPACE.sm }}>Everyday foods high in what you&apos;re lowest on today (USDA data, per 100 g).</Muted>
      {!index ? <Muted>Loading foods…</Muted> : null}
      {index
        ? gaps.map((g) => {
            const foods = foodsRichIn(index, g.def.key as MicroKey | 'potassium_mg', 4);
            return (
              <View key={g.def.key} style={{ paddingVertical: SPACE.sm, borderTopWidth: 1, borderTopColor: t.border }}>
                <Text style={{ color: t.text, fontWeight: '700' }}>
                  {g.def.label}
                  <Text style={{ color: t.warn, fontWeight: '600' }}>{`  ${Math.round((g.ratio ?? 0) * 100)}% of goal`}</Text>
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                  {foods.map((f) => (
                    <View key={f.food.fdcId} style={{ borderRadius: RADIUS.pill, borderWidth: 1, borderColor: t.border, backgroundColor: t.cardAlt, paddingHorizontal: 10, paddingVertical: 5 }}>
                      <Text style={{ color: t.text, fontSize: 12 }}>
                        {f.short}
                        <Text style={{ color: t.textDim }}>{`  ${formatAmount(f.per100g)} ${g.def.unit}`}</Text>
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            );
          })
        : null}
    </Card>
  );
}

const SECTIONS: MicroGroup[] = ['vitamin', 'mineral', 'detail', 'amino', 'antioxidant'];

/**
 * The full daily nutrient report: every vitamin and mineral against the
 * Dietary Reference Intakes for your age and sex, the group scores, and an
 * honest account of which foods had no data.
 */
export default function NutrientReportScreen() {
  const t = useTheme();
  const router = useRouter();
  const { profile, log, day } = useApp();
  // Only setParams is used: it updates this screen's own params.
  const navigation = useNavigation<{ setParams: (params: { group?: string }) => void }>();
  const params = useLocalSearchParams<{ group?: string }>();
  const [openGroup, setOpenGroup] = useState<string | null>(params.group ?? null);
  // A group sent over (a score tapped on Today, voice "what minerals am I low on") opens on every arrival, not only as
  // the first state, then is taken off this route so the same link still applies after a score was closed by hand.
  // The screen's own navigation, never router.setParams: on a cold start straight to this route the router throws.
  useEffect(() => {
    if (!params.group) return;
    if (GROUPS.some((g) => g.id === params.group)) setOpenGroup(params.group);
    navigation.setParams({ group: undefined });
  }, [params.group, navigation]);

  const items = useMemo(() => (log?.entries ?? []).flatMap((e) => e.items), [log]);
  const report = useMemo(() => (profile ? buildReport(items, targetContext(profile)) : null), [items, profile]);
  const [index, setIndex] = useState<NutrientIndex | null>(null);
  useEffect(() => {
    loadNutrientDb().then(setIndex).catch(() => undefined);
  }, []);

  if (!profile || !report) {
    return (
      <Screen>
        <Muted>Loading…</Muted>
      </Screen>
    );
  }

  const stage = LIFE_STAGE_LABEL[lifeStage(profile.age)];
  const quality = Math.round(report.quality);
  const suppCount = (log?.entries ?? []).filter((e) => e.category === 'supplements').length;
  const suppWarnings = supplementWarnings(items, profile.age);

  return (
    <Screen edges={[]}>
      <Text style={{ color: t.textDim, fontSize: 13, marginBottom: SPACE.md }}>{prettyDay(day)}</Text>

      {suppWarnings.map((w) => (
        <Banner key={w.label} tone="warn">
          {w.message}
        </Banner>
      ))}
      <Card onPress={() => router.push({ pathname: '/supplements', params: { day } })} style={{ marginBottom: SPACE.md, padding: SPACE.md }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Row style={{ flex: 1 }}>
            <Ionicons name="medkit-outline" size={16} color={t.accent} />
            <Text style={{ color: t.text, fontWeight: '700', fontSize: 15, marginLeft: 6 }}>Supplements</Text>
          </Row>
          <Text style={{ color: t.textDim, fontSize: 13 }}>{suppCount ? `${suppCount} logged` : 'Add yours'}</Text>
          <Ionicons name="chevron-forward" size={16} color={t.textFaint} style={{ marginLeft: 4 }} />
        </Row>
        <Text style={{ color: t.textFaint, fontSize: 12, marginTop: 4 }}>Vitamins and minerals from supplements count toward these totals.</Text>
      </Card>

      <Card style={{ marginBottom: SPACE.md }}>
        <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <H2>Data quality</H2>
          <Text style={{ color: quality >= 85 ? t.accent : t.warn, fontSize: 22, fontWeight: '800' }}>{quality}%</Text>
        </Row>
        <Muted style={{ marginTop: 4 }}>
          {report.totalCalories === 0
            ? 'Nothing logged yet today.'
            : quality >= 99
              ? 'Everything you ate today has lab-measured vitamin and mineral data.'
              : quality >= 85
              ? 'Almost everything you ate today has lab-measured vitamin and mineral data.'
              : 'Some of what you ate has no vitamin and mineral data, so the totals below undercount.'}
        </Muted>
        {report.missing.length > 0 ? (
          <View style={{ marginTop: SPACE.md }}>
            {report.missing.slice(0, 6).map((m, i) => (
              <Row key={`${m.name}-${i}`} style={{ marginBottom: 4 }}>
                <Ionicons
                  name={m.kind === 'none' ? 'alert-circle-outline' : 'information-circle-outline'}
                  size={14}
                  color={m.kind === 'none' ? t.warn : t.textFaint}
                />
                <Text style={{ color: t.textDim, fontSize: 12, marginLeft: 6, flex: 1 }} numberOfLines={1}>
                  {m.name}
                  <Text style={{ color: t.textFaint }}>
                    {' — '}
                    {m.kind === 'none' ? 'no data' : m.kind === 'label' ? 'label only (partial)' : 'old AI estimate'}
                  </Text>
                </Text>
              </Row>
            ))}
            <Text style={{ color: t.textFaint, fontSize: 11, marginTop: SPACE.sm, lineHeight: 16 }}>
              To fix one, tap that meal on Today, edit it, and pick a USDA match under the food.
            </Text>
          </View>
        ) : null}
      </Card>

      <Card style={{ marginBottom: SPACE.md }}>
        <H2>Nutrition scores</H2>
        <Muted style={{ marginBottom: SPACE.md }}>Tap a score to see what goes into it.</Muted>
        {report.groups.map((g) => (
          <GroupRow
            key={g.id}
            group={g}
            open={openGroup === g.id}
            onToggle={() => setOpenGroup((cur) => (cur === g.id ? null : g.id))}
            report={report}
            items={items}
          />
        ))}
      </Card>

      <GapsCard
        index={index}
        // The lowest vitamins and minerals with a daily goal, under half way there.
        gaps={MICRO_DEFS.filter((d) => (d.group === 'vitamin' || d.group === 'mineral' || d.key === 'fiber_g' || d.key === 'omega3_g') && d.key !== 'sodium_mg')
          .map((d) => report.rows[d.key])
          .filter((r) => r && (r.target.kind === 'rda' || r.target.kind === 'ai') && (r.ratio ?? 0) < 0.5)
          .sort((a, b) => (a.ratio ?? 0) - (b.ratio ?? 0))
          .slice(0, 4)}
        hasFood={report.totalCalories > 0}
      />

      {SECTIONS.map((section) => (
        <Card key={section} style={{ marginBottom: SPACE.md }}>
          <H2>{GROUP_LABEL[section]}</H2>
          <View style={{ marginTop: SPACE.md }}>
            {MICRO_DEFS.filter((d) => d.group === section).map((d) => (
              <TappableRow key={d.key} nutrient={d.key} report={report} items={items} />
            ))}
          </View>
        </Card>
      ))}

      <Text style={{ color: t.textFaint, fontSize: 11, lineHeight: 16, marginBottom: SPACE.xl }}>
        Targets are the Dietary Reference Intakes for {profile.sex === 'male' ? 'males' : 'females'} aged {stage}{' '}
        (US National Academies / Health Canada). Food data is lab-measured, from USDA FoodData Central,
        or from the product label for barcodes. Upper-limit warnings only appear where the limit applies to
        food; for magnesium, niacin, folate and vitamin E the limits cover supplements only.
      </Text>
    </Screen>
  );
}

function GroupRow({
  group,
  open,
  onToggle,
  report,
  items,
}: {
  group: GroupScore;
  open: boolean;
  onToggle: () => void;
  report: ReturnType<typeof buildReport>;
  items: FoodItem[];
}) {
  const t = useTheme();
  const score = Math.round(group.score);
  return (
    <View style={{ borderTopWidth: 1, borderTopColor: t.border, paddingVertical: SPACE.sm }}>
      <Pressable onPress={onToggle} style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={{ color: t.text, fontSize: 15, fontWeight: '600', flex: 1 }}>{group.label}</Text>
        <View style={{ width: 70, height: 6, borderRadius: RADIUS.pill, backgroundColor: t.cardAlt, overflow: 'hidden', marginRight: SPACE.sm }}>
          <View style={{ height: '100%', width: `${score}%`, backgroundColor: score >= 90 ? t.accent : '#60A5FA' }} />
        </View>
        <Text style={{ color: t.text, fontSize: 14, fontWeight: '800', width: 44, textAlign: 'right' }}>{score}%</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color={t.textFaint} style={{ marginLeft: 4 }} />
      </Pressable>
      {open ? (
        <View style={{ marginTop: SPACE.md }}>
          <Text style={{ color: t.textDim, fontSize: 12, lineHeight: 17, marginBottom: SPACE.md }}>
            {group.description} Each nutrient counts up to 100%; going over does not raise the score.
            Data quality for this group: {Math.round(group.quality)}%.
          </Text>
          {group.keys.map((k) => (
            <TappableRow key={k} nutrient={k} report={report} items={items} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

/** A nutrient row; tap it to see which of today's foods supplied it. */
function TappableRow({ nutrient, report, items }: { nutrient: NutrientKey; report: ReturnType<typeof buildReport>; items: FoodItem[] }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const row = report.rows[nutrient];
  const top = open ? contributors(items, nutrient) : [];
  return (
    <Pressable onPress={() => setOpen((v) => !v)}>
      <NutrientBar row={row} />
      {open ? (
        <View style={{ marginTop: -SPACE.sm, marginBottom: SPACE.md, paddingLeft: SPACE.md, borderLeftWidth: 2, borderLeftColor: t.border }}>
          {top.length === 0 ? (
            <Text style={{ color: t.textFaint, fontSize: 12 }}>No food today has this measured.</Text>
          ) : (
            top.map((c) => (
              <Text key={c.name} style={{ color: t.textDim, fontSize: 12, marginBottom: 2 }} numberOfLines={1}>
                {Math.round(c.share * 100)}% · {c.name} ({formatAmount(c.amount)} {row.def.unit})
              </Text>
            ))
          )}
        </View>
      ) : null}
    </Pressable>
  );
}
