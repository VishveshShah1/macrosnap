import { StyleSheet, Text, View } from 'react-native';

import { formatAmount } from '@/lib/micros';
import type { NutrientRow } from '@/lib/microReport';
import { RADIUS, SPACE, useTheme } from '@/lib/theme';

/** Colour for a row: reached, on the way, or barely started; ceilings flip. */
export function rowColour(row: NutrientRow, t: ReturnType<typeof useTheme>): string {
  if (row.overUl) return t.warn;
  if (row.target.kind === 'limit') return (row.ratio ?? 0) > 1 ? t.warn : t.accent;
  const r = row.ratio ?? 0;
  if (r >= 1) return t.accent;
  if (r >= 0.5) return '#60A5FA';
  return t.textFaint;
}

/** "358 / 1300 mg", the way Cronometer reads; vitamin D also in IU, as labels print it. */
function amountText(row: NutrientRow): string {
  const goal = row.target.amount;
  const base = `${formatAmount(row.amount)}${goal !== undefined ? ` / ${formatAmount(goal)}` : ''} ${row.def.unit}`;
  return row.def.key === 'vitamin_d_ug' ? `${base} (${Math.round(row.amount * 40)} IU)` : base;
}

/** One full-width row: "Calcium — 1,320 / 1,300 mg   102%" with a bar under it. */
export function NutrientBar({ row }: { row: NutrientRow }) {
  const t = useTheme();
  const goal = row.target.amount;
  const colour = rowColour(row, t);
  const pct = row.ratio !== null ? Math.round(row.ratio * 100) : null;

  return (
    <View style={{ marginBottom: SPACE.md }}>
      <View style={styles.line}>
        <Text style={{ color: t.text, fontSize: 14, fontWeight: '700', flexShrink: 1 }}>
          {row.def.label}
          <Text style={{ color: t.textDim, fontWeight: '500', fontSize: 13 }}>
            {'  '}
            {amountText(row)}
          </Text>
        </Text>
        {pct !== null ? (
          <Text style={{ color: colour, fontSize: 13, fontWeight: '800', marginLeft: SPACE.sm }}>{pct}%</Text>
        ) : null}
      </View>

      {goal !== undefined ? (
        <View style={[styles.track, { backgroundColor: t.cardAlt }]}>
          <View style={[styles.fill, { backgroundColor: colour, width: `${Math.min(100, (row.ratio ?? 0) * 100)}%` }]} />
        </View>
      ) : null}

      <Text style={{ color: t.textFaint, fontSize: 11, marginTop: 3 }}>
        {[
          row.target.kind === 'limit' ? 'keep under this' : null,
          row.target.kind === 'none' ? (row.def.note ?? 'no official target') : null,
          row.target.kind === 'ai' ? 'adequate intake' : null,
          row.overUl && row.target.ul !== undefined ? `above the safe upper limit of ${formatAmount(row.target.ul)} ${row.def.unit}` : null,
          row.coverage < 0.95 ? `measured in ${Math.round(row.coverage * 100)}% of today's food` : null,
        ]
          .filter(Boolean)
          .join(' · ')}
      </Text>
    </View>
  );
}

/** Compact tile for the Today card's highlighted grid. */
export function NutrientTile({ row }: { row: NutrientRow }) {
  const t = useTheme();
  const colour = rowColour(row, t);
  const pct = row.ratio !== null ? Math.round(row.ratio * 100) : 0;
  return (
    <View style={{ flex: 1, marginBottom: SPACE.md }}>
      <View style={styles.line}>
        <Text style={{ color: t.text, fontSize: 13, fontWeight: '600', flexShrink: 1 }} numberOfLines={1}>
          {row.def.label}
        </Text>
        <Text style={{ color: colour, fontSize: 12, fontWeight: '800', marginLeft: 4 }}>{pct}%</Text>
      </View>
      <View style={[styles.track, { backgroundColor: t.cardAlt }]}>
        <View style={[styles.fill, { backgroundColor: colour, width: `${Math.min(100, pct)}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  track: { height: 8, borderRadius: RADIUS.pill, overflow: 'hidden', marginTop: 6 },
  fill: { height: '100%', borderRadius: RADIUS.pill },
});
