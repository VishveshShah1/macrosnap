import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Stop } from 'react-native-svg';
import { MACRO, RADIUS, SPACE, useTheme } from '@/lib/theme';

interface RingProps {
  /** 0..1+, values above 1 mean the target was exceeded. */
  progress: number;
  size?: number;
  stroke?: number;
  color?: string;
  trackColor?: string;
  /** Two colours for a gradient arc; overrides `color`. */
  gradient?: readonly [string, string];
  children?: React.ReactNode;
}

export function Ring({ progress, size = 180, stroke = 14, color, trackColor, gradient, children }: RingProps) {
  const t = useTheme();
  const ringColor = color ?? MACRO.calories;
  const track = trackColor ?? t.cardAlt;

  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  // Cap the drawn arc at a full circle; overage is communicated in the label.
  const clamped = Math.max(0, Math.min(progress, 1));
  const dash = circumference * clamped;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        {gradient ? (
          <Defs>
            <LinearGradient id="ringGradient" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={gradient[0]} />
              <Stop offset="1" stopColor={gradient[1]} />
            </LinearGradient>
          </Defs>
        ) : null}
        {/* Rotate so the arc starts at 12 o'clock rather than 3 o'clock. */}
        <G rotation={-90} origin={`${size / 2}, ${size / 2}`}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={track}
            strokeWidth={stroke}
            fill="none"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={gradient ? 'url(#ringGradient)' : ringColor}
            strokeWidth={stroke}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${dash}, ${circumference}`}
          />
        </G>
      </Svg>
      <View style={StyleSheet.absoluteFill}>
        <View style={styles.center}>{children}</View>
      </View>
    </View>
  );
}

interface MacroBarProps {
  label: string;
  value: number;
  target: number;
  color: string;
  unit?: string;
}

export function MacroBar({ label, value, target, color, unit = 'g' }: MacroBarProps) {
  const t = useTheme();
  const pct = target > 0 ? Math.max(0, Math.min(value / target, 1)) : 0;
  const over = target > 0 && value > target;

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.macroHeader}>
        <Text style={[styles.macroLabel, { color: t.textDim }]}>{label}</Text>
        <Text style={[styles.macroValue, { color: over ? t.warn : t.text }]}>
          {Math.round(value)}
          <Text style={{ color: t.textFaint }}>
            /{Math.round(target)}
            {unit}
          </Text>
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: t.cardAlt }]}>
        <View style={[styles.fill, { width: `${pct * 100}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  macroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: SPACE.xs + 2,
  },
  macroLabel: { fontSize: 12, fontWeight: '600', letterSpacing: 0.3 },
  macroValue: { fontSize: 12, fontWeight: '700' },
  track: { height: 6, borderRadius: RADIUS.pill, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: RADIUS.pill },
});
