import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import Svg, { Defs, LinearGradient, Circle, Stop } from 'react-native-svg';

import { kv } from '@/lib/kv';
import { primeSpeech } from '@/lib/speech';
import { useApp } from '@/lib/store';
import { GRADIENT } from '@/lib/theme';
import { openVoice, useVoiceMode } from '@/lib/voiceMode';

type Corner = 'tl' | 'tr' | 'bl' | 'br';
const KEY = 'macrosnap.aiCorner';
const SIZE = 56;
const MARGIN = 16;

// Screens where a floating button would cover something important.
const HIDDEN = ['/coach', '/onboarding', '/capture', '/scan', '/session', '/review', '/keys'];

/**
 * The AI assistant, always one tap away. Drag it anywhere; when you let go it
 * snaps to the nearest corner (top/bottom, left/right) and remembers it. A tap
 * opens Talk to MacroSnap (components/voice-mode.tsx), which listens at once.
 */
export function AiBubble() {
  const pathname = usePathname();
  const { profile } = useApp();
  const voice = useVoiceMode();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [corner, setCorner] = useState<Corner>('br');

  const spots = useMemo(() => {
    const left = MARGIN;
    const right = width - SIZE - MARGIN;
    const top = insets.top + 70;
    // Bottom corners sit above the floating tab bar.
    const bottom = height - SIZE - Math.max(insets.bottom, 12) - 92;
    return { tl: { x: left, y: top }, tr: { x: right, y: top }, bl: { x: left, y: bottom }, br: { x: right, y: bottom } };
  }, [width, height, insets.top, insets.bottom]);

  const pos = useRef(new Animated.ValueXY(spots.br)).current;
  const live = useRef({ corner, spots });
  live.current = { corner, spots };

  // The saved corner, read at start and again each time the voice sheet closes: a voice "move the bubble to the top
  // left" (or its Undo) writes it while the bubble is hidden. No saved corner (never moved, or an Undo removed it)
  // is the default.
  useEffect(() => {
    if (voice.open) return;
    kv.get(KEY)
      .then((v) => setCorner(v === 'tl' || v === 'tr' || v === 'bl' || v === 'br' ? v : 'br'))
      .catch(() => undefined);
  }, [voice.open]);
  // Keep it pinned to its corner when the corner or screen size changes.
  useEffect(() => {
    Animated.spring(pos, { toValue: spots[corner], useNativeDriver: false, friction: 7 }).start();
  }, [corner, spots, pos]);

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) + Math.abs(g.dy) > 4,
        onPanResponderGrant: () => {
          const s = live.current.spots[live.current.corner];
          pos.setOffset({ x: s.x, y: s.y });
          pos.setValue({ x: 0, y: 0 });
        },
        onPanResponderMove: Animated.event([null, { dx: pos.x, dy: pos.y }], { useNativeDriver: false }),
        onPanResponderRelease: (_, g) => {
          pos.flattenOffset();
          const { spots: sp, corner: c } = live.current;
          // A tap barely moves: open voice mode. Both calls stay synchronous inside this release: iOS only starts
          // speech, and the web only starts recognition, from inside a gesture.
          if (Math.abs(g.dx) + Math.abs(g.dy) < 6) {
            Animated.spring(pos, { toValue: sp[c], useNativeDriver: false }).start();
            primeSpeech();
            openVoice({ source: 'bubble' });
            return;
          }
          const x = sp[c].x + g.dx + SIZE / 2;
          const y = sp[c].y + g.dy + SIZE / 2;
          const next: Corner = `${y < (sp.tl.y + sp.bl.y + SIZE) / 2 ? 't' : 'b'}${x < (sp.tl.x + sp.tr.x + SIZE) / 2 ? 'l' : 'r'}` as Corner;
          setCorner(next);
          Animated.spring(pos, { toValue: sp[next], useNativeDriver: false, friction: 7 }).start();
          void kv.set(KEY, next);
        },
      }),
    [pos],
  );

  // The voice sheet or the hands-free bar takes the bubble's place while it shows.
  if (!profile || voice.open || HIDDEN.some((h) => pathname.startsWith(h))) return null;

  return (
    <Animated.View
      {...responder.panHandlers}
      accessibilityRole="button"
      accessibilityLabel="Open AI assistant"
      style={[styles.bubble, { transform: pos.getTranslateTransform() }]}>
      <Svg width={SIZE} height={SIZE} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="aiGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={GRADIENT[0]} />
            <Stop offset="1" stopColor={GRADIENT[1]} />
          </LinearGradient>
        </Defs>
        <Circle cx={SIZE / 2} cy={SIZE / 2} r={SIZE / 2} fill="url(#aiGrad)" />
      </Svg>
      <View pointerEvents="none">
        <Ionicons name="sparkles" size={24} color="#04221D" />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
    ...(Platform.OS === 'android'
      ? { elevation: 8 }
      : { shadowColor: '#5EEAD4', shadowOpacity: 0.45, shadowRadius: 14, shadowOffset: { width: 0, height: 4 } }),
  },
});
