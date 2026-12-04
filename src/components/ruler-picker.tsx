import { useEffect, useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, Vibration, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import { useTheme } from '@/lib/theme';

const SPACING = 14; // px between ticks

/**
 * A Liftoff-style ruler: drag it sideways and the value under the centre
 * marker changes, one tick per step, snapping into place when you let go.
 *
 * Built on a plain horizontal ScrollView (momentum and snapping come free on
 * both platforms; no native module). The value is derived from the scroll
 * offset, and external changes (prefill, unit switch) scroll it back into
 * place without echoing a change.
 */
export function RulerPicker({
  value,
  onChange,
  min = 0,
  max,
  step,
  majorEvery = 10,
  formatMajor = (v) => String(v),
  label,
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max: number;
  step: number;
  /** A taller, labelled tick every N steps. */
  majorEvery?: number;
  formatMajor?: (v: number) => string;
  /** Accessibility label. */
  label: string;
}) {
  const t = useTheme();
  const ref = useRef<ScrollView>(null);
  const [width, setWidth] = useState(0);
  const count = Math.round((max - min) / step) + 1;
  const indexOf = (v: number) => Math.max(0, Math.min(count - 1, Math.round((v - min) / step)));
  const current = useRef(indexOf(value));
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep the ruler in place when the value changes from outside (prefill,
  // typing, unit switch). Changes that came from scrolling already match, so
  // they never cause a jump mid-drag.
  useEffect(() => {
    const i = indexOf(value);
    if (i !== current.current) {
      current.current = i;
      ref.current?.scrollTo({ x: i * SPACING, animated: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, step, min, max]);
  // First layout: place the ruler on the starting value.
  useEffect(() => {
    if (width) ref.current?.scrollTo({ x: current.current * SPACING, animated: false });
  }, [width]);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    const i = Math.max(0, Math.min(count - 1, Math.round(x / SPACING)));
    if (i !== current.current) {
      current.current = i;
      onChange(Math.round((min + i * step) * 100) / 100);
      // A tiny click per step, like a physical dial (Android; iOS web cannot vibrate).
      if (Platform.OS === 'android') Vibration.vibrate(6);
    }
    // The web has no reliable end-of-drag event; snap once scrolling goes quiet.
    if (Platform.OS === 'web') {
      if (settle.current) clearTimeout(settle.current);
      settle.current = setTimeout(() => ref.current?.scrollTo({ x: current.current * SPACING, animated: true }), 140);
    }
  };

  const pad = width / 2;
  return (
    <View
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={styles.wrap}
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: String(value) }}>
      {width > 0 ? (
        <ScrollView
          ref={ref}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={SPACING}
          decelerationRate="fast"
          scrollEventThrottle={16}
          onScroll={onScroll}
          contentOffset={{ x: indexOf(value) * SPACING, y: 0 }}
          contentContainerStyle={{ paddingHorizontal: pad - 1 }}>
          {Array.from({ length: count }, (_, i) => {
            const major = i % majorEvery === 0;
            const mid = !major && majorEvery % 2 === 0 && i % (majorEvery / 2) === 0;
            return (
              <View key={i} style={{ width: SPACING, alignItems: 'flex-start' }}>
                <View style={{ width: 2, height: major ? 26 : mid ? 18 : 11, borderRadius: 1, backgroundColor: major ? t.text : t.textFaint, opacity: major ? 0.9 : 0.55 }} />
                {major ? (
                  <Text style={[styles.majorLabel, { color: t.textDim }]}>
                    {formatMajor(min + i * step)}
                  </Text>
                ) : null}
              </View>
            );
          })}
        </ScrollView>
      ) : null}
      {/* Centre marker */}
      <View pointerEvents="none" style={[styles.marker, { left: pad - 2, backgroundColor: t.accent }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { height: 58, justifyContent: 'flex-start', overflow: 'hidden' },
  marker: { position: 'absolute', top: -2, width: 4, height: 34, borderRadius: 2 },
  majorLabel: { position: 'absolute', top: 30, left: -19, width: 40, textAlign: 'center', fontSize: 10, fontWeight: '600' },
});
