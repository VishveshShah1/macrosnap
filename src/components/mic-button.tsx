import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { useTheme } from '@/lib/theme';
import { startVoice, voiceSupported, type VoiceHandle } from '@/lib/voice';

const LISTENING = '#FF3B5C';

/** Joins what was already typed with what was just said. */
function compose(base: string, spoken: string): string {
  if (!spoken) return base;
  if (!base) return spoken.charAt(0).toUpperCase() + spoken.slice(1);
  return `${base} ${spoken}`;
}

export interface VoiceInput {
  supported: boolean;
  listening: boolean;
  /** "Listening…" while on, an error if one happened, otherwise null. */
  status: string | null;
  error: string | null;
  level: Animated.Value;
  start(): void;
  stop(): void;
  toggle(): void;
}

/**
 * Voice typing into a text field: what you say is added after what is already
 * there, live, while you talk. `onDone` fires with the final text when you stop.
 */
export function useVoiceInput(value: string, onChangeText: (text: string) => void, onDone?: (text: string) => void, meal = false): VoiceInput {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const handle = useRef<VoiceHandle | null>(null);
  const base = useRef('');
  const latest = useRef(value);
  const [level] = useState(() => new Animated.Value(0));
  const [supported] = useState(voiceSupported);
  // Callbacks change every render; the session must always call the newest ones.
  const change = useRef(onChangeText);
  const done = useRef(onDone);
  useEffect(() => {
    latest.current = value;
    change.current = onChangeText;
    done.current = onDone;
  });

  useEffect(() => () => handle.current?.cancel(), []);

  const start = useCallback(async () => {
    if (handle.current) return;
    setError(null);
    base.current = latest.current.trimEnd();
    setListening(true);
    const h = await startVoice({
      onText: (spoken) => change.current(compose(base.current, spoken)),
      onLevel: (l) => Animated.timing(level, { toValue: l, duration: 90, useNativeDriver: true }).start(),
      onError: (message) => setError(message),
      onEnd: (spoken) => {
        handle.current = null;
        setListening(false);
        level.setValue(0);
        done.current?.(compose(base.current, spoken));
      },
    }, meal ? { vocabulary: 'meal' } : {});
    if (h) handle.current = h;
    else setListening(false);
  }, [level, meal]);

  const stop = useCallback(() => handle.current?.stop(), []);

  return {
    supported,
    listening,
    error,
    status: listening ? 'Listening… tap the mic when you’re done' : error,
    level,
    start,
    stop,
    toggle: () => (handle.current ? stop() : start()),
  };
}

/**
 * The mic button. Grey when idle, red and pulsing with your voice while it
 * listens. Renders nothing where voice typing is unavailable.
 */
export function MicButton({
  voice,
  size = 44,
  tone = 'auto',
  style,
}: {
  voice: VoiceInput;
  size?: number;
  /** 'dark' for use over the camera, where the theme's colours don't apply. */
  tone?: 'auto' | 'dark';
  style?: StyleProp<ViewStyle>;
}) {
  const t = useTheme();
  if (!voice.supported) return null;
  const idleBg = tone === 'dark' ? 'rgba(255,255,255,0.14)' : t.cardAlt;
  const idleIcon = tone === 'dark' ? '#fff' : t.text;
  const ring = voice.level.interpolate({ inputRange: [0, 1], outputRange: [1, 1.55] });
  return (
    <Pressable
      onPress={voice.toggle}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={voice.listening ? 'Stop voice typing' : 'Voice typing'}
      style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
      {voice.listening ? (
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { borderRadius: size / 2, backgroundColor: LISTENING, opacity: 0.28, transform: [{ scale: ring }] }]}
        />
      ) : null}
      <Animated.View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: voice.listening ? LISTENING : idleBg,
          borderWidth: tone === 'dark' || voice.listening ? 0 : 1,
          borderColor: t.border,
        }}>
        <Ionicons name={voice.listening ? 'stop' : 'mic'} size={size * 0.45} color={voice.listening ? '#fff' : idleIcon} />
      </Animated.View>
    </Pressable>
  );
}

/** One line under a field: "Listening…" or what went wrong. */
export function VoiceStatus({ voice, tone = 'auto' }: { voice: VoiceInput; tone?: 'auto' | 'dark' }) {
  const t = useTheme();
  if (!voice.status) return null;
  const colour = voice.listening ? LISTENING : tone === 'dark' ? 'rgba(255,255,255,0.75)' : t.textDim;
  return <Text style={{ color: colour, fontSize: 12, fontWeight: '600', marginTop: 6 }}>{voice.status}</Text>;
}
