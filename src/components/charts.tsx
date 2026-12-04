import { Text, View } from 'react-native';
import Svg, { Circle, G, Line, Polyline, Rect } from 'react-native-svg';

import { Row } from '@/components/kit';
import { useTheme } from '@/lib/theme';

/**
 * Small, dependency-free charts for trackers and reports. Values are plotted
 * left (oldest) to right (newest); null leaves a gap in a line.
 */
export function LineChart({
  series,
  height = 120,
  format = (v: number) => String(Math.round(v * 10) / 10),
  reference,
}: {
  series: { values: (number | null)[]; color: string }[];
  height?: number;
  format?: (v: number) => string;
  /** A dashed horizontal guide, e.g. a target. */
  reference?: number;
}) {
  const t = useTheme();
  const width = 300;
  const pad = 8;
  const all = series.flatMap((s) => s.values.filter((v): v is number => v !== null));
  if (reference !== undefined) all.push(reference);
  if (all.length === 0) return null;
  const min = Math.min(...all);
  const max = Math.max(...all);
  const span = max - min || Math.max(1, Math.abs(max) * 0.1);
  const lo = min - span * 0.08;
  const hi = max + span * 0.08;
  const y = (v: number) => height - pad - ((v - lo) / (hi - lo)) * (height - pad * 2);

  return (
    <View>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        {reference !== undefined ? (
          <Line x1={0} y1={y(reference)} x2={width} y2={y(reference)} stroke={t.textFaint} strokeWidth={1} strokeDasharray="4,4" />
        ) : null}
        {series.map((s, si) => {
          const n = s.values.length;
          const x = (i: number) => (n === 1 ? width / 2 : (i / (n - 1)) * (width - pad * 2) + pad);
          // Split into runs so a missing day breaks the line instead of bridging it.
          const runs: { x: number; y: number }[][] = [];
          let cur: { x: number; y: number }[] = [];
          s.values.forEach((v, i) => {
            if (v === null) {
              if (cur.length) runs.push(cur);
              cur = [];
            } else cur.push({ x: x(i), y: y(v) });
          });
          if (cur.length) runs.push(cur);
          return (
            <G key={si}>
              {runs.map((run, ri) =>
                run.length > 1 ? (
                  <Polyline key={ri} points={run.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke={s.color} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round" />
                ) : null,
              )}
              {runs.flat().map((p, pi) => (
                <Circle key={`c${pi}`} cx={p.x} cy={p.y} r={2.4} fill={s.color} />
              ))}
            </G>
          );
        })}
      </Svg>
      <Row style={{ justifyContent: 'space-between', marginTop: 2 }}>
        <Text style={{ color: t.textFaint, fontSize: 10 }}>{format(min)}</Text>
        <Text style={{ color: t.textFaint, fontSize: 10 }}>{format(max)}</Text>
      </Row>
    </View>
  );
}

export function BarChart({ values, target, color, height = 110 }: { values: number[]; target?: number; color: string; height?: number }) {
  const t = useTheme();
  const width = 300;
  const max = Math.max((target ?? 0) * 1.2, ...values, 1);
  const gap = values.length > 40 ? 1 : 3;
  const barWidth = Math.max(1, (width - gap * (values.length - 1)) / Math.max(1, values.length));
  return (
    <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
      {values.map((v, i) => {
        const h = (v / max) * height;
        return (
          <Rect
            key={i}
            x={i * (barWidth + gap)}
            y={height - h}
            width={barWidth}
            height={Math.max(h, v > 0 ? 2 : 0)}
            rx={1.5}
            fill={v === 0 ? t.cardAlt : target && v > target * 1.1 ? '#F97316' : color}
          />
        );
      })}
      {target ? (
        <Line x1={0} y1={height - (target / max) * height} x2={width} y2={height - (target / max) * height} stroke={t.textFaint} strokeWidth={1} strokeDasharray="4,4" />
      ) : null}
    </Svg>
  );
}
