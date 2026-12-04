import { useCallback, useRef, useState } from 'react';
import { PanResponder, StyleSheet, Text, View } from 'react-native';
import { RADIUS, SPACE, useTheme } from '@/lib/theme';

interface SliderProps {
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  label?: string;
  /** Formats the big readout above the track. */
  format?: (value: number) => string;
  /** Optional captions under the two ends of the track. */
  minLabel?: string;
  maxLabel?: string;
  color?: string;
}

const THUMB = 28;

/**
 * Built on PanResponder rather than @react-native-community/slider on purpose:
 * pulling in a native module would force a full native rebuild of the APK for
 * what is a handful of lines of geometry.
 *
 * Three things here are load-bearing, and getting any of them wrong makes the
 * thumb jitter or jump:
 *
 *  1. Position comes from absolute page coordinates, never `locationX`.
 *     `locationX` is relative to whichever view received the touch, so as the
 *     thumb slid under the finger the origin kept changing and the value
 *     oscillated even with a stationary thumb.
 *  2. The responder is created exactly once. Rebuilding it when props change
 *     (`onChange` is usually a fresh arrow every render) tears down the active
 *     gesture mid-drag. Live values are read through refs instead.
 *  3. The gesture is captured and refuses termination, so the surrounding
 *     ScrollView cannot steal it halfway through a horizontal drag.
 */
export function Slider({
  min,
  max,
  step = 1,
  value,
  onChange,
  label,
  format,
  minLabel,
  maxLabel,
  color,
}: SliderProps) {
  const t = useTheme();
  const tint = color ?? t.accent;

  const trackRef = useRef<View>(null);
  const geometry = useRef({ pageX: 0, width: 0 });
  const [width, setWidth] = useState(0);
  const [dragging, setDragging] = useState(false);

  // Kept in refs so the one-time responder always sees current values.
  const configRef = useRef({ min, max, step, onChange });
  configRef.current = { min, max, step, onChange };

  const measure = useCallback(() => {
    trackRef.current?.measureInWindow((x, _y, w) => {
      if (w > 0) {
        geometry.current = { pageX: x, width: w };
        setWidth(w);
      }
    });
  }, []);

  // The responder is created once, so it reaches the latest measure via a ref.
  const measureRef = useRef(measure);
  measureRef.current = measure;

  const emitFromPageX = useCallback((pageX: number) => {
    const { pageX: originX, width: trackWidth } = geometry.current;
    const usable = trackWidth - THUMB;
    if (usable <= 0) return;

    const { min: lo, max: hi, step: inc, onChange: emit } = configRef.current;
    const local = pageX - originX - THUMB / 2;
    const ratio = Math.min(1, Math.max(0, local / usable));

    const raw = lo + ratio * (hi - lo);
    const stepped = Math.round(raw / inc) * inc;
    const bounded = Math.min(hi, Math.max(lo, stepped));
    // Kill floating point dust from stepping by fractional amounts.
    emit(Math.round(bounded * 1000) / 1000);
  }, []);

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: () => true,
      onMoveShouldSetPanResponder: () => true,
      // Claim the gesture before the parent ScrollView can.
      onMoveShouldSetPanResponderCapture: () => true,
      onPanResponderTerminationRequest: () => false,
      onShouldBlockNativeResponder: () => true,
      onPanResponderGrant: (e) => {
        setDragging(true);
        // Re-measure in case the page scrolled or rotated since layout.
        measureRef.current();
        emitFromPageX(e.nativeEvent.pageX);
      },
      // gestureState.moveX is absolute and stable across child views.
      onPanResponderMove: (_e, gesture) => emitFromPageX(gesture.moveX),
      onPanResponderRelease: () => setDragging(false),
      onPanResponderTerminate: () => setDragging(false),
    }),
  ).current;

  const ratio = max > min ? (value - min) / (max - min) : 0;
  const clamped = Math.min(1, Math.max(0, ratio));
  const thumbLeft = clamped * Math.max(0, width - THUMB);

  return (
    <View style={{ marginBottom: SPACE.lg }}>
      {label ? <Text style={[styles.label, { color: t.textDim }]}>{label}</Text> : null}
      <Text style={[styles.readout, { color: t.text }]}>
        {format ? format(value) : String(value)}
      </Text>

      <View
        ref={trackRef}
        style={styles.trackArea}
        onLayout={measure}
        {...responder.panHandlers}>
        {/* pointerEvents none everywhere below: touches must always land on the
            track container so the origin used for maths never changes. */}
        <View pointerEvents="none" style={[styles.track, { backgroundColor: t.cardAlt }]} />
        <View
          pointerEvents="none"
          style={[styles.track, styles.fill, { backgroundColor: tint, width: thumbLeft + THUMB / 2 }]}
        />
        <View
          pointerEvents="none"
          style={[
            styles.thumb,
            {
              left: thumbLeft,
              backgroundColor: tint,
              borderColor: t.bg,
              transform: [{ scale: dragging ? 1.15 : 1 }],
            },
          ]}
        />
      </View>

      {minLabel || maxLabel ? (
        <View style={styles.ends}>
          <Text style={{ color: t.textFaint, fontSize: 11 }}>{minLabel ?? ''}</Text>
          <Text style={{ color: t.textFaint, fontSize: 11 }}>{maxLabel ?? ''}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 12, fontWeight: '700', letterSpacing: 0.3, marginBottom: SPACE.xs },
  readout: { fontSize: 26, fontWeight: '800', letterSpacing: -0.6, marginBottom: SPACE.sm },
  // Generous height gives the thumb a comfortable touch target.
  trackArea: { height: 48, justifyContent: 'center' },
  track: { height: 6, borderRadius: RADIUS.pill, width: '100%' },
  fill: { position: 'absolute', left: 0 },
  thumb: {
    position: 'absolute',
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    borderWidth: 3,
  },
  ends: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 },
});
