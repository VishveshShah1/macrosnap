import { useSyncExternalStore } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { RADIUS, SPACE, TAB_BAR_CLEARANCE, useTheme } from '@/lib/theme';

/**
 * Real blur behind glass on the web (the browser composites it cheaply).
 * Native draws the same translucent fill without blur: over the smooth
 * backdrop gradient it reads the same, and Android blur is costly.
 */
export const webBlur = (px = 24) =>
  (Platform.OS === 'web' ? { backdropFilter: `blur(${px}px) saturate(140%)`, WebkitBackdropFilter: `blur(${px}px) saturate(140%)` } : {}) as ViewStyle;

/** Soft drop shadow for glass. Skipped on Android, where elevation on a translucent view shows through it. */
export const glassShadow = {} as ViewStyle; // flat Liftoff panels: no drop shadow

/** The lit background every screen sits on: three soft glows over near-black. */
export function Backdrop() {
  const t = useTheme();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <RadialGradient id="g1" cx="10%" cy="0%" rx="85%" ry="45%" fx="10%" fy="0%">
            <Stop offset="0" stopColor={t.glow1} stopOpacity={1} />
            <Stop offset="1" stopColor={t.glow1} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="g2" cx="100%" cy="32%" rx="75%" ry="40%" fx="100%" fy="32%">
            <Stop offset="0" stopColor={t.glow2} stopOpacity={0.95} />
            <Stop offset="1" stopColor={t.glow2} stopOpacity={0} />
          </RadialGradient>
          <RadialGradient id="g3" cx="25%" cy="100%" rx="80%" ry="42%" fx="25%" fy="100%">
            <Stop offset="0" stopColor={t.glow3} stopOpacity={1} />
            <Stop offset="1" stopColor={t.glow3} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={t.bg} />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#g1)" />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#g2)" />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#g3)" />
      </Svg>
    </View>
  );
}

/**
 * Extra room at the bottom of every scrolling Screen for UI that floats over it: the docked hands-free voice bar
 * publishes how far its top edge sits from the bottom of the window while it shows (0 when it doesn't), so the
 * last rows can still scroll clear of it. Plain module state: the bar lives outside the navigator.
 */
let floatingRoom = 0;
const roomListeners = new Set<() => void>();
const subscribeRoom = (listener: () => void) => {
  roomListeners.add(listener);
  return () => {
    roomListeners.delete(listener);
  };
};
const getFloatingRoom = () => floatingRoom;

export function setScreenBottomRoom(px: number): void {
  const next = Math.max(0, Math.round(px));
  if (next === floatingRoom) return;
  floatingRoom = next;
  for (const l of roomListeners) {
    try {
      l();
    } catch {
      // One broken listener must not stop the others.
    }
  }
}

export function Screen({
  children,
  scroll = true,
  edges = ['top'],
}: {
  children: React.ReactNode;
  scroll?: boolean;
  edges?: ('top' | 'bottom')[];
}) {
  const t = useTheme();
  const room = useSyncExternalStore(subscribeRoom, getFloatingRoom, getFloatingRoom);
  const body = scroll ? (
    <ScrollView
      // Clears the floating tab bar (harmless extra space on modal screens), or the voice bar while it shows.
      contentContainerStyle={{ padding: SPACE.lg, paddingBottom: Math.max(TAB_BAR_CLEARANCE, room) }}
      keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  ) : (
    <View style={{ flex: 1 }}>{children}</View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }} edges={edges}>
      <Backdrop />
      {body}
    </SafeAreaView>
  );
}

export function H1({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return <Text style={[styles.h1, { color: t.text }]}>{children}</Text>;
}

export function H2({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return <Text style={[styles.h2, { color: t.text }]}>{children}</Text>;
}

export function Muted({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const t = useTheme();
  return <Text style={[styles.muted, { color: t.textDim }, style as never]}>{children}</Text>;
}

export function Card({
  children,
  style,
  onPress,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
}) {
  const t = useTheme();
  const content = (
    <View style={[styles.card, { backgroundColor: t.card, borderColor: t.border, borderTopColor: t.highlight }, glassShadow, webBlur(), style]}>
      {children}
    </View>
  );
  if (!onPress) return content;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.75 : 1 })}>
      {content}
    </Pressable>
  );
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const t = useTheme();
  const isDisabled = disabled || loading;

  const bg =
    variant === 'primary'
      ? t.accent
      : variant === 'danger'
        ? t.danger
        : variant === 'ghost'
          ? 'transparent'
          : t.cardAlt;
  const glass = variant === 'secondary' || variant === 'ghost';
  const fg =
    variant === 'primary' ? t.accentText : variant === 'danger' ? '#FFFFFF' : t.text;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: bg,
          borderColor: glass ? t.border : 'transparent',
          borderTopColor: glass ? t.highlight : 'transparent',
          borderWidth: glass ? 1 : 0,
          opacity: isDisabled ? 0.5 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed && !isDisabled ? 0.985 : 1 }],
        },
        glass ? webBlur(16) : null,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>
      )}
    </Pressable>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? t.accent : t.cardAlt,
          borderColor: selected ? t.accent : t.border,
          opacity: pressed ? 0.8 : 1,
        },
        selected ? null : webBlur(12),
      ]}>
      <Text style={{ color: selected ? t.accentText : t.text, fontWeight: '600', fontSize: 13 }}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Field({
  label,
  suffix,
  ...props
}: TextInputProps & { label: string; suffix?: string }) {
  const t = useTheme();
  return (
    <View style={{ marginBottom: SPACE.lg }}>
      <Text style={[styles.fieldLabel, { color: t.textDim }]}>{label}</Text>
      <View style={[styles.fieldWrap, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
        <TextInput
          placeholderTextColor={t.textFaint}
          {...props}
          style={[styles.input, { color: t.text }, props.style]}
        />
        {suffix ? <Text style={{ color: t.textFaint, fontSize: 14 }}>{suffix}</Text> : null}
      </View>
    </View>
  );
}

/**
 * Small inline unit switch, sized to sit on a field's label row.
 * Put it where the value is entered rather than only in Settings — that is
 * where someone notices they are in the wrong unit.
 */
export function UnitToggle<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row' }}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            hitSlop={6}
            style={[
              styles.unitPill,
              {
                backgroundColor: selected ? t.accent : t.cardAlt,
                borderColor: selected ? t.accent : t.border,
              },
            ]}>
            <Text
              style={{
                color: selected ? t.accentText : t.textDim,
                fontSize: 11,
                fontWeight: '700',
              }}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Field label with a unit switch on the right. */
export function LabelRow({
  label,
  children,
}: {
  label: string;
  children?: React.ReactNode;
}) {
  const t = useTheme();
  return (
    <View style={styles.labelRow}>
      <Text style={[styles.fieldLabel, { color: t.textDim, marginBottom: 0 }]}>{label}</Text>
      {children}
    </View>
  );
}

export function Row({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center' }, style]}>{children}</View>;
}

export function Banner({
  tone,
  children,
}: {
  tone: 'warn' | 'danger' | 'info';
  children: React.ReactNode;
}) {
  const t = useTheme();
  const color = tone === 'danger' ? t.danger : tone === 'warn' ? t.warn : t.accent;
  return (
    <View style={[styles.banner, { borderColor: `${color}66`, backgroundColor: `${color}1F` }, webBlur(12)]}>
      <Text style={{ color: t.text, fontSize: 13, lineHeight: 18 }}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 34, fontWeight: '900', letterSpacing: -1.2 },
  h2: { fontSize: 18, fontWeight: '800', letterSpacing: -0.4 },
  muted: { fontSize: 13, lineHeight: 19 },
  card: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACE.lg + 2,
  },
  button: {
    height: 52,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACE.lg,
  },
  buttonText: { fontSize: 16, fontWeight: '800', letterSpacing: -0.1 },
  chip: {
    paddingHorizontal: SPACE.md + 2,
    paddingVertical: SPACE.sm + 1,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    marginRight: SPACE.sm,
    marginBottom: SPACE.sm,
  },
  fieldLabel: { fontSize: 12, fontWeight: '700', marginBottom: SPACE.sm, letterSpacing: 0.3 },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACE.sm,
  },
  unitPill: {
    paddingHorizontal: SPACE.sm + 2,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    marginLeft: 4,
  },
  fieldWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACE.md,
  },
  input: { flex: 1, minWidth: 0, height: 48, fontSize: 16 },
  banner: {
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    padding: SPACE.md,
    marginBottom: SPACE.md,
  },
});
