import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  BackHandler,
  Easing,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native';
import { usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import Svg, { Circle, Defs, LinearGradient, RadialGradient, Stop } from 'react-native-svg';

import { setScreenBottomRoom } from '@/components/kit';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import type { DoneChip, PendingConfirm, PendingFood, VoicePhase, VoiceTurn } from '@/lib/assistantTypes';
import { dayKey, prettyDay } from '@/lib/day';
import { useDataVersion } from '@/lib/dataVersion';
import { getCardioCaloriesForDay, getRoutines } from '@/lib/db';
import { dietQualityWarnings, type Warning } from '@/lib/guards';
import { sumItems } from '@/lib/nutrition';
import { useApp } from '@/lib/store';
import { getCycling, getExerciseAddBack, targetsForDay, type DayTargets } from '@/lib/targets';
import { GRADIENT, MACRO, RADIUS, SPACE, TAB_BAR_CLEARANCE, useTheme } from '@/lib/theme';
import { CATEGORY_LABEL, type UserProfile } from '@/lib/types';
import {
  cancelTap,
  closeVoice,
  confirmTap,
  dockVoice,
  editCardTap,
  handsFreeAvailable,
  isTabRoute,
  isVoicePauseRoute,
  openChip,
  openKeySetup,
  openVoice,
  retryMic,
  setHandsFree,
  setVoiceBridge,
  setVoiceReplies,
  setVoiceRoute,
  startTyping,
  submitText,
  tapOrb,
  undoChip,
  useVoiceModeView,
  voiceLevel,
  type VoiceModeView,
} from '@/lib/voiceMode';

/**
 * Talk to MacroSnap on screen: the voice sheet and the docked hands-free bar (approved mockup:
 * docs/ui-mockups/voice/voice-board.png). It only draws lib/voiceMode.ts's state and forwards taps; the conversation
 * itself lives there, so routes can change underneath without resetting it.
 *
 * Mounted once in the root layout as a sibling of the Stack (never around it), so it draws over every route. The
 * sheet is a plain absolute View rather than a <Modal>: a Modal is a separate window that would hide the screen a
 * reply opens. While docked the sheet is unmounted, so every label stays unique on screen.
 */

/** The app's mic-live red (mic-button.tsx, Say your set). */
const LISTENING = '#FF3B5C';
/** Dark icon colour on the gradient, the same in both themes (the AI bubble uses it too). */
const ON_GRADIENT = '#04221D';
const NATIVE_DRIVER = Platform.OS !== 'web';
const GYM_HINTS = ['same again', 'how long left?', 'next exercise', 'finish workout'];

/**
 * A "Try saying" example. Questions and screen opens are sent as typed requests. An example that would log or start
 * something only goes into the text box (`fill`), so a tap never saves an example's made-up number or meal: the person
 * edits it, or sends it themselves.
 */
interface Example {
  text: string;
  /** What the text box gets instead of sending (the weigh-in leaves the number to the person). */
  fill?: string;
}

const CONVERSATION_EXAMPLES: Example[] = [
  { text: 'How much protein is left?' },
  { text: 'Log a glass of water', fill: 'Log a glass of water' },
  { text: 'Open my weekly review' },
];

function tryExample(e: Example, fill: (text: string) => void): void {
  if (e.fill === undefined) submitText(e.text);
  else fill(e.fill);
}

export function VoiceLayer() {
  const app = useApp();
  const pathname = usePathname();
  const v = useVoiceModeView();
  const targets = useVoiceTargets(app.profile, v.open, app.day);
  const onboarding = pathname.split('/')[1] === 'onboarding';
  const hidden = !app.profile || !!app.dbError || onboarding;

  // The controller re-reads this before every action, so it always acts on the latest profile, unit, day and refresh.
  useEffect(() => {
    const profile = app.profile;
    if (!profile) {
      setVoiceBridge(null);
      return;
    }
    setVoiceBridge({
      profile,
      targets: targets ?? baseTargets(profile),
      unit: app.unit,
      day: app.day,
      pathname,
      refresh: app.refresh,
      setUnit: app.setUnit,
      setDay: app.setDay,
      hardcore: app.hardcore,
      setHardcoreMode: app.setHardcoreMode,
    });
  });

  useEffect(() => {
    setVoiceRoute(pathname);
  }, [pathname]);

  // Nothing may listen with nothing on screen (database error, no profile, first-run setup).
  useEffect(() => {
    if (hidden && v.open) closeVoice();
  }, [hidden, v.open]);

  if (hidden || !v.open) return null;
  if (v.docked && v.handsFree) {
    // Hands-free is paused on these routes (voiceMode.setVoiceRoute), so the bar can step aside.
    return isVoicePauseRoute(pathname) ? null : <DockedBar v={v} pathname={pathname} />;
  }
  return <VoiceSheet v={v} />;
}

/**
 * The targets for the day Today is showing (as Today passes it to useDayTargets), by the same recipe as
 * hooks/use-day-targets.ts; the planner's context labels them with that day and works out "left" against it. That
 * hook reloads on screen focus, which this overlay never gets, so this reloads when the sheet opens and after every
 * voice change instead.
 */
function useVoiceTargets(profile: UserProfile | null, open: boolean, viewedDay: string): DayTargets | null {
  const version = useDataVersion();
  const day = viewedDay || dayKey();
  const [targets, setTargets] = useState<DayTargets | null>(null);
  useEffect(() => {
    if (!profile || !open) return;
    let cancelled = false;
    (async () => {
      const [cycling, addBackPct, cardioKcal, routines] = await Promise.all([
        getCycling(),
        getExerciseAddBack(),
        getCardioCaloriesForDay(day),
        getRoutines(),
      ]);
      // Routine days are 1 = Monday … 7 = Sunday; JavaScript weekdays are 0 = Sunday.
      const trainingDays = cycling.useRoutines ? [...new Set(routines.flatMap((r) => r.days).map((d) => d % 7))] : cycling.trainingDays;
      const weekday = new Date(`${day}T12:00:00`).getDay();
      if (!cancelled) setTargets(targetsForDay(profile, { weekday, cycling, trainingDays, cardioKcal, addBackPct }));
    })().catch(() => {
      if (!cancelled) setTargets(null);
    });
    return () => {
      cancelled = true;
    };
  }, [profile, open, day, version]);
  return targets;
}

function baseTargets(profile: UserProfile): DayTargets {
  return {
    calories: profile.calorieTarget,
    protein: profile.proteinTarget,
    carbs: profile.carbTarget,
    fat: profile.fatTarget,
    notes: [],
    trainingDay: null,
    addedBack: 0,
  };
}

/* ------------------------------------------------------------------ the sheet */

function VoiceSheet({ v }: { v: VoiceModeView }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const keyboard = useKeyboardHeight();
  const [fade] = useState(() => new Animated.Value(0));
  const [rise] = useState(() => new Animated.Value(48));
  // The typed message, kept here so a "Try saying" example can fill it as the sheet switches to typing.
  const [draft, setDraft] = useState('');
  const fill = (text: string) => {
    setDraft(text);
    startTyping();
  };

  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 180, useNativeDriver: NATIVE_DRIVER }).start();
    Animated.spring(rise, { toValue: 0, friction: 8, tension: 70, useNativeDriver: NATIVE_DRIVER }).start();
  }, [fade, rise]);

  // Android back folds the sheet into the bar (hands-free, nothing waiting) or closes it, instead of popping the
  // screen underneath. Registered only while the sheet shows: back is never taken while docked.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!dockVoice()) closeVoice();
      return true;
    });
    return () => sub.remove();
  }, []);

  const firstView = !v.needsKey && v.turns.length === 0 && !v.typing && !v.noVoice && !v.micOff;
  const maxHeight = height - insets.top - SPACE.xxl;
  // The conversation keeps one height so the sheet doesn't jump as lines arrive; with the keyboard up it takes all it can.
  const conversationHeight = keyboard > 0 ? maxHeight : Math.min(maxHeight, Math.round(height * 0.72));
  const conversation = !v.needsKey && !firstView;

  return (
    <View style={[StyleSheet.absoluteFill, styles.layer]} pointerEvents="box-none">
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade }]}>
        <Pressable
          accessible={false}
          style={[StyleSheet.absoluteFill, { backgroundColor: t.overlay }]}
          onPress={() => {
            if (!dockVoice()) closeVoice();
          }}
        />
      </Animated.View>
      <Animated.View
        accessibilityLabel="Voice assistant"
        // The phase for screen readers and the e2e suite (react-native-web reads only aria-valuetext).
        accessibilityValue={{ text: v.phase }}
        aria-valuetext={v.phase}
        style={[
          styles.sheet,
          {
            backgroundColor: t.surface,
            borderColor: t.border,
            borderTopColor: t.highlight,
            maxHeight,
            paddingBottom: (keyboard > 0 ? keyboard : Math.max(insets.bottom, 12)) + SPACE.md,
            transform: [{ translateY: rise }],
          },
          conversation ? { height: conversationHeight } : null,
        ]}>
        <View style={[styles.grab, { backgroundColor: t.highlight }]} />
        <SheetHeader v={v} firstView={firstView} />
        {v.needsKey ? (
          <KeyCard />
        ) : firstView ? (
          <FirstView v={v} onFill={fill} />
        ) : (
          <Conversation v={v} draft={draft} setDraft={setDraft} onFill={fill} />
        )}
      </Animated.View>
    </View>
  );
}

function SheetHeader({ v, firstView }: { v: VoiceModeView; firstView: boolean }) {
  const t = useTheme();
  // The first view shows the mic state up top; in a conversation the bottom pill shows it (one indicator at a time).
  const listeningHead = firstView && v.phase === 'listening';
  return (
    <View style={styles.head}>
      {listeningHead ? (
        <View style={styles.who}>
          <View style={styles.recDot} />
          <Text style={[styles.whoText, { color: LISTENING }]}>Listening</Text>
        </View>
      ) : (
        <View style={styles.who}>
          <GradientDot size={22} />
          <Text style={[styles.whoText, { color: t.text }]}>MacroSnap</Text>
        </View>
      )}
      <View style={styles.headButtons}>
        {v.turns.length > 0 ? (
          <IconButton
            icon={v.voiceReplies || v.handsFree ? 'volume-high-outline' : 'volume-mute-outline'}
            label="Voice replies"
            selected={v.voiceReplies || v.handsFree}
            // Hands-free always speaks: the read-back is how a misheard number gets caught.
            disabled={v.handsFree}
            onPress={() => setVoiceReplies(!v.voiceReplies)}
          />
        ) : null}
        {!v.noVoice && !v.needsKey && !v.typing ? <IconButton icon="keypad-outline" label="Type instead" onPress={startTyping} /> : null}
        <IconButton icon="close" label="Close voice assistant" onPress={closeVoice} />
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ first view */

function FirstView({ v, onFill }: { v: VoiceModeView; onFill: (text: string) => void }) {
  const t = useTheme();
  const { unit } = useApp();
  const examples: Example[] = [
    { text: 'How much protein is left?' },
    { text: 'Start push day', fill: 'Start push day' },
    { text: unit === 'lb' ? 'I weigh 160' : 'I weigh 72.4', fill: 'I weigh ' },
    { text: 'Log my usual oats', fill: 'Log my usual oats' },
    { text: 'Open my weekly review' },
  ];
  return (
    <ScrollView style={styles.shrink} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: SPACE.xs }}>
      <BigOrb phase={v.phase} />
      <LiveTranscript v={v} />
      {v.notice ? <NoticeLine v={v} /> : null}
      <Text style={[styles.label, { color: t.textDim }]}>TRY SAYING</Text>
      <View style={styles.chipWrap}>
        {examples.map((e) => (
          <HintChip key={e.text} text={e.text} fills={e.fill !== undefined} onPress={() => tryExample(e, onFill)} />
        ))}
      </View>
      {handsFreeAvailable() ? <HandsFreeRow v={v} /> : null}
    </ScrollView>
  );
}

/** What the mic hears: settled words bright, the ones still changing dim. */
function LiveTranscript({ v }: { v: VoiceModeView }) {
  const t = useTheme();
  if (v.phase === 'listening' && v.liveText) {
    const words = v.liveText.split(/\s+/).filter(Boolean);
    const settled = words.slice(0, v.liveStable).join(' ');
    const moving = words.slice(v.liveStable).join(' ');
    return (
      <Text style={[styles.said, { color: t.text }]}>
        {settled}
        {settled && moving ? ' ' : ''}
        <Text style={{ color: t.textFaint }}>{moving}</Text>
      </Text>
    );
  }
  const prompt = v.phase === 'listening' ? 'Go ahead…' : v.phase === 'paused' ? 'Paused' : 'Tap to talk';
  return <Text style={[styles.said, { color: t.textFaint }]}>{prompt}</Text>;
}

/** 0-1 for the orb ring: the mic level on Android, a timed pulse on the web (which reports no level). */
function useOrbPulse(active: boolean): Animated.Value {
  const [timed] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!active || Platform.OS !== 'web') return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(timed, { toValue: 1, duration: 650, easing: Easing.out(Easing.quad), useNativeDriver: false }),
        Animated.timing(timed, { toValue: 0, duration: 650, easing: Easing.in(Easing.quad), useNativeDriver: false }),
      ]),
    );
    loop.start();
    return () => {
      loop.stop();
      timed.setValue(0);
    };
  }, [active, timed]);
  return Platform.OS === 'web' ? timed : voiceLevel;
}

function BigOrb({ phase }: { phase: VoicePhase }) {
  const t = useTheme();
  const listening = phase === 'listening';
  const pulse = useOrbPulse(listening);
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.3] });
  const opacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.7] });
  return (
    <View style={styles.orbWrap}>
      <View style={[styles.ring, { width: 212, height: 212, borderColor: `${GRADIENT[1]}2E` }]} />
      <View style={[styles.ring, { width: 168, height: 168, borderColor: `${t.accent}61` }]} />
      {listening ? (
        <Animated.View pointerEvents="none" style={[styles.ring, { width: 140, height: 140, borderWidth: 3, borderColor: GRADIENT[0], opacity, transform: [{ scale }] }]} />
      ) : null}
      <Pressable
        onPress={tapOrb}
        accessibilityRole="button"
        accessibilityLabel={listening ? 'Stop MacroSnap listening' : 'Talk to MacroSnap'}
        style={({ pressed }) => [styles.orb, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
        <OrbFill size={128} id="voiceOrbBig" />
        <OrbIcon phase={phase} size={46} />
      </Pressable>
    </View>
  );
}

/** The gradient ball (the bubble's teal-to-violet, lit from the top left). Gradient ids are global on the web. */
function OrbFill({ size, id }: { size: number; id: string }) {
  return (
    <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
      <Defs>
        <RadialGradient id={`${id}Base`} cx="35%" cy="30%" rx="75%" ry="75%" fx="35%" fy="30%">
          <Stop offset="0.3" stopColor={GRADIENT[0]} />
          <Stop offset="1" stopColor={GRADIENT[1]} />
        </RadialGradient>
        <RadialGradient id={`${id}Hi`} cx="35%" cy="30%" rx="40%" ry="40%" fx="35%" fy="30%">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.35} />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={`url(#${id}Base)`} />
      <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={`url(#${id}Hi)`} />
    </Svg>
  );
}

const WAVE = [0.3, 0.62, 1, 0.62, 0.3];

function OrbIcon({ phase, size }: { phase: VoicePhase; size: number }) {
  if (phase === 'thinking') return <ActivityIndicator color={ON_GRADIENT} />;
  if (phase === 'speaking') return <Ionicons name="volume-high" size={size} color={ON_GRADIENT} />;
  if (phase !== 'listening') return <Ionicons name="mic" size={size} color={ON_GRADIENT} />;
  // A small waveform while listening, as in the mockup.
  const bar = Math.max(2, Math.round(size / 14));
  return (
    <View pointerEvents="none" style={{ flexDirection: 'row', alignItems: 'center', gap: bar, height: size }}>
      {WAVE.map((h, i) => (
        <View key={i} style={{ width: bar, height: Math.round(size * 0.8 * h), borderRadius: bar, backgroundColor: ON_GRADIENT }} />
      ))}
    </View>
  );
}

function MiniOrb({ v, size }: { v: VoiceModeView; size: number }) {
  const t = useTheme();
  const listening = v.phase === 'listening';
  const pulse = useOrbPulse(listening);
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.5] });
  return (
    <Pressable
      onPress={tapOrb}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={listening ? 'Stop MacroSnap listening' : 'Talk to MacroSnap'}
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {listening ? (
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { borderRadius: size / 2, backgroundColor: t.accent, opacity: 0.25, transform: [{ scale }] }]}
        />
      ) : null}
      <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
        <OrbFill size={size} id={`voiceOrb${size}`} />
        <OrbIcon phase={v.phase} size={Math.round(size * 0.42)} />
      </View>
    </Pressable>
  );
}

function GradientDot({ size }: { size: number }) {
  return (
    <Svg width={size} height={size}>
      <Defs>
        <LinearGradient id="voiceDot" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={GRADIENT[0]} />
          <Stop offset="1" stopColor={GRADIENT[1]} />
        </LinearGradient>
      </Defs>
      <Circle cx={size / 2} cy={size / 2} r={size / 2} fill="url(#voiceDot)" />
    </Svg>
  );
}

function HandsFreeRow({ v }: { v: VoiceModeView }) {
  const t = useTheme();
  return (
    <View style={[styles.hands, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
      <Ionicons name="headset-outline" size={24} color={t.accent} />
      <View style={{ flex: 1 }}>
        <Text style={{ color: t.text, fontSize: 16, fontWeight: '700' }}>Hands-free</Text>
        <Text style={{ color: t.textDim, fontSize: 13, marginTop: 2 }}>Keeps listening while MacroSnap is open</Text>
      </View>
      <HandsFreeSwitch on={v.handsFree} />
    </View>
  );
}

function HandsFreeSwitch({ on }: { on: boolean }) {
  const t = useTheme();
  return (
    <Switch
      value={on}
      onValueChange={setHandsFree}
      accessibilityLabel="Hands-free"
      trackColor={{ false: t.highlight, true: t.accent }}
      thumbColor={on ? ON_GRADIENT : t.textDim}
    />
  );
}

/* ------------------------------------------------------------------ conversation */

function Conversation({
  v,
  draft,
  setDraft,
  onFill,
}: {
  v: VoiceModeView;
  draft: string;
  setDraft: (text: string) => void;
  onFill: (text: string) => void;
}) {
  const t = useTheme();
  const scroll = useRef<ScrollView>(null);
  const typing = v.typing || v.noVoice || v.micOff;
  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        ref={scroll}
        style={{ flex: 1 }}
        contentContainerStyle={{ gap: SPACE.md, paddingVertical: SPACE.sm }}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}>
        {v.turns.length === 0 ? (
          <View>
            <Text style={[styles.label, { color: t.textDim, marginTop: SPACE.xs }]}>TRY SAYING</Text>
            <View style={styles.chipWrap}>
              {CONVERSATION_EXAMPLES.map((e) => (
                <HintChip key={e.text} text={e.text} fills={e.fill !== undefined} onPress={() => tryExample(e, onFill)} />
              ))}
            </View>
          </View>
        ) : null}
        {v.turns.map((turn) => (
          <TurnView key={turn.id} turn={turn} />
        ))}
        {v.pending?.kind === 'food' ? <FoodCard card={v.pending} busy={v.busy || v.phase === 'thinking'} /> : null}
        {v.pending?.kind === 'confirm' ? <ConfirmCard item={v.pending} busy={v.busy || v.phase === 'thinking'} /> : null}
        {v.phase === 'thinking' ? (
          <View style={styles.ai}>
            <GradientDot size={24} />
            <ActivityIndicator color={t.accent} style={{ alignSelf: 'flex-start', marginTop: 2 }} />
          </View>
        ) : null}
      </ScrollView>
      {v.notice ? <NoticeLine v={v} /> : null}
      {typing ? <TypeRow v={v} text={draft} setText={setDraft} /> : <ListenPill v={v} />}
    </View>
  );
}

function TurnView({ turn }: { turn: VoiceTurn }) {
  const t = useTheme();
  if (turn.role === 'user') {
    return (
      <View style={[styles.me, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
        <Text style={{ color: t.text, fontSize: 16, lineHeight: 22 }}>{turn.text}</Text>
      </View>
    );
  }
  if (!turn.text && !turn.chips.length) return null;
  return (
    <View style={{ gap: SPACE.sm }}>
      {turn.chips.map((c) => (
        <ChipRow key={c.id} chip={c} />
      ))}
      {turn.text ? (
        <View style={styles.ai}>
          <GradientDot size={24} />
          <Text style={{ flex: 1, color: t.text, fontSize: 17, lineHeight: 24, fontWeight: '500' }}>{turn.text}</Text>
        </View>
      ) : null}
    </View>
  );
}

/** A "done" row: what happened, with Undo (once) and/or Open. */
function ChipRow({ chip, compact = false }: { chip: DoneChip; compact?: boolean }) {
  const t = useTheme();
  return (
    <View style={[styles.done, compact ? styles.doneCompact : null, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
      <View style={[styles.check, { backgroundColor: `${t.accent}29` }]}>
        <Ionicons name={chip.kind === 'open' ? 'arrow-forward' : 'checkmark'} size={14} color={t.accent} />
      </View>
      <Text style={{ flex: 1, color: t.text, fontSize: compact ? 14 : 15 }} numberOfLines={compact ? 1 : 2}>
        {chip.title}
        {chip.detail ? <Text style={{ color: t.textDim }}>{`  ${chip.detail}`}</Text> : null}
      </Text>
      {chip.undone ? (
        <Text style={{ color: t.textDim, fontSize: 14, fontWeight: '700' }}>Undone</Text>
      ) : chip.undo ? (
        <LinkButton label={`Undo ${chip.title}`} text="Undo" onPress={() => undoChip(chip.id)} />
      ) : null}
      {chip.openHref && !chip.undone ? <LinkButton label={`Open ${chip.title}`} text="Open ›" onPress={() => openChip(chip.id)} /> : null}
    </View>
  );
}

const byLevel = (a: Warning, b: Warning) => (a.level === b.level ? 0 : a.level === 'error' ? -1 : 1);

/** The estimate waiting for a yes: the review card's numbers in small. Nothing is saved from here but Log it / yes. */
function FoodCard({ card, busy }: { card: PendingFood; busy: boolean }) {
  const t = useTheme();
  const items = card.analysis.items;
  const totals = sumItems(items);
  // The guard's warnings as stored, plus the diet-quality ones worked out fresh, errors first (as the review card).
  const warnings = [...card.guardWarnings, ...dietQualityWarnings(items)].sort(byLevel);
  const fromUsda = items.some((i) => i.microSource?.kind === 'usda');
  const dayLabel = card.day !== dayKey() ? prettyDay(card.day) : null;
  const note = [card.notes, fromUsda ? 'Vitamins and minerals from USDA.' : null, 'Nothing is saved until you say yes.']
    .filter(Boolean)
    .join(' ');
  return (
    <View accessibilityLabel="Food card" style={[styles.card, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
      <View style={styles.cardHead}>
        <Text style={{ color: t.text, fontSize: 18, fontWeight: '900' }}>{CATEGORY_LABEL[card.meal]}</Text>
        <View style={[styles.pill, { backgroundColor: t.card }]}>
          <Text style={{ color: t.textDim, fontSize: 12, fontWeight: '700' }}>{dayLabel ?? 'Check it'}</Text>
        </View>
        <Text style={{ marginLeft: 'auto', color: t.text, fontSize: 18, fontWeight: '900' }}>{Math.round(totals.calories)} kcal</Text>
      </View>
      {items.map((item, i) => (
        <View key={`${i}-${item.name}`} style={[styles.item, { borderTopColor: t.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: t.text, fontSize: 15 }}>{item.name}</Text>
            <Text style={{ color: t.textDim, fontSize: 13, marginTop: 2 }}>{Math.round(item.estimated_grams)} g{item.indian?.level ? ' · ' + item.indian.level + ' oil' : ''}</Text>
          </View>
          <Text style={{ color: t.text, fontSize: 15, fontWeight: '700' }}>{Math.round(item.calories)}</Text>
        </View>
      ))}
      <View style={[styles.macros, { borderTopColor: t.border }]}>
        <MacroDot color={MACRO.protein} label="P" grams={totals.protein_g} />
        <MacroDot color={MACRO.carbs} label="C" grams={totals.carbs_g} />
        <MacroDot color={MACRO.fat} label="F" grams={totals.fat_g} />
      </View>
      {warnings.map((w, i) => (
        <View key={`${i}-${w.message}`} style={styles.warning}>
          <Ionicons name="alert-circle" size={16} color={w.level === 'error' ? t.danger : t.warn} />
          <Text style={{ flex: 1, color: t.text, fontSize: 13, lineHeight: 18 }}>{w.message}</Text>
        </View>
      ))}
      <Text style={{ color: t.textFaint, fontSize: 12, marginTop: SPACE.sm }}>{note}</Text>
      <SheetButton label="Log it" variant="primary" onPress={confirmTap} disabled={busy || items.length === 0} style={{ marginTop: SPACE.md }} />
      <View style={styles.buttonRow}>
        <SheetButton label="Edit on full card" variant="secondary" onPress={editCardTap} disabled={busy} style={{ flex: 1 }} />
        <SheetButton label="Cancel food" variant="ghost" onPress={cancelTap} disabled={busy} style={{ flex: 1 }} />
      </View>
    </View>
  );
}

function MacroDot({ color, label, grams }: { color: string; label: string; grams: number }) {
  const t = useTheme();
  return (
    <View style={styles.macro}>
      <View style={[styles.macroDot, { backgroundColor: color }]} />
      <Text style={{ color: t.text, fontSize: 14, fontWeight: '700' }}>{`${label} ${Math.round(grams)} g`}</Text>
    </View>
  );
}

/** A question that needs a yes first (deleting something that already existed). */
function ConfirmCard({ item, busy }: { item: PendingConfirm; busy: boolean }) {
  const t = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
      <View style={styles.warning}>
        <Ionicons name="help-circle-outline" size={20} color={t.warn} />
        <Text style={{ flex: 1, color: t.text, fontSize: 16, lineHeight: 22, fontWeight: '700' }}>{item.question}</Text>
      </View>
      <View style={styles.buttonRow}>
        <SheetButton label="Confirm" variant="danger" onPress={confirmTap} disabled={busy} style={{ flex: 1 }} />
        <SheetButton label="Keep it" variant="secondary" onPress={cancelTap} disabled={busy} style={{ flex: 1 }} />
      </View>
    </View>
  );
}

function KeyCard() {
  const t = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: t.cardAlt, borderColor: t.border, marginTop: SPACE.sm }]}>
      <Ionicons name="key-outline" size={24} color={t.accent} />
      <Text style={{ color: t.text, fontSize: 22, fontWeight: '900', letterSpacing: -0.4, marginTop: SPACE.sm }}>
        Talk to MacroSnap needs an AI key.
      </Text>
      <Text style={{ color: t.textDim, fontSize: 14, lineHeight: 20, marginTop: SPACE.xs }}>It uses the same key as photo scans.</Text>
      <SheetButton label="Set up AI key" variant="primary" onPress={openKeySetup} style={{ marginTop: SPACE.lg }} />
    </View>
  );
}

/* ------------------------------------------------------------------ bottom of the sheet */

function TypeRow({ v, text, setText }: { v: VoiceModeView; text: string; setText: (text: string) => void }) {
  const t = useTheme();
  const canSend = !!text.trim() && v.phase !== 'thinking';
  const send = () => {
    if (!canSend) return;
    const said = text.trim();
    setText('');
    submitText(said);
  };
  return (
    <View style={[styles.typeRow, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
      <TextInput
        value={text}
        onChangeText={setText}
        onSubmitEditing={send}
        submitBehavior="submit"
        returnKeyType="send"
        autoFocus
        placeholder="Type to MacroSnap"
        placeholderTextColor={t.textFaint}
        accessibilityLabel="Voice message"
        style={[styles.input, { color: t.text }]}
      />
      <Pressable
        onPress={send}
        disabled={!canSend}
        accessibilityRole="button"
        accessibilityLabel="Send"
        accessibilityState={{ disabled: !canSend }}
        style={[styles.send, { backgroundColor: t.accent, opacity: canSend ? 1 : 0.45 }]}>
        <Ionicons name="arrow-up" size={20} color={t.accentText} />
      </Pressable>
      {!v.noVoice && !v.micOff ? <MiniOrb v={v} size={40} /> : null}
    </View>
  );
}

function pillStatus(v: VoiceModeView): string {
  switch (v.phase) {
    case 'listening':
      if (v.liveText) return `“${v.liveText}”`;
      if (v.pending?.kind === 'food') return 'say “yes” or “make it three eggs”';
      if (v.pending) return 'say “yes” or “no”';
      return 'Stops when you go quiet';
    case 'thinking':
      return 'Thinking…';
    case 'speaking':
      return 'Tap the orb to talk over it';
    case 'paused':
      return 'Tap to resume';
    default:
      return 'Tap to talk';
  }
}

function ListenPill({ v }: { v: VoiceModeView }) {
  const t = useTheme();
  const listening = v.phase === 'listening';
  return (
    <View style={[styles.pillBar, { backgroundColor: t.cardAlt, borderColor: t.border }]}>
      <View style={styles.pillText}>
        {listening ? (
          <>
            <View style={styles.recDot} />
            <Text style={{ color: LISTENING, fontSize: 14, fontWeight: '700' }}>Listening</Text>
          </>
        ) : null}
        {v.phase === 'thinking' ? <ActivityIndicator size="small" color={t.accent} /> : null}
        <Text numberOfLines={1} style={{ flex: 1, color: t.textDim, fontSize: 14 }}>
          {pillStatus(v)}
        </Text>
      </View>
      <MiniOrb v={v} size={46} />
    </View>
  );
}

function NoticeLine({ v }: { v: VoiceModeView }) {
  const t = useTheme();
  return (
    <View style={styles.notice}>
      <Ionicons name={v.micOff ? 'mic-off-outline' : 'information-circle-outline'} size={16} color={t.textDim} />
      <Text style={{ flex: 1, color: t.textDim, fontSize: 13, lineHeight: 18 }}>{v.notice}</Text>
      {v.micOff ? <LinkButton label="Try the mic again" text="Try the mic again" onPress={retryMic} /> : null}
    </View>
  );
}

/* ------------------------------------------------------------------ the docked bar */

/** The newest chip of the newest reply, for the bar's second line. */
function latestChip(turns: VoiceTurn[]): DoneChip | null {
  for (let i = turns.length - 1; i >= 0; i--) {
    if (turns[i].role !== 'assistant') continue;
    const chips = turns[i].chips;
    return chips.length ? chips[chips.length - 1] : null;
  }
  return null;
}

function lastHeard(turns: VoiceTurn[]): string | null {
  for (let i = turns.length - 1; i >= 0; i--) if (turns[i].role === 'user') return turns[i].text;
  return null;
}

/** Hands-free folded down: at most two rows (plus gym hints on the gym screens), clear of the floating tab bar. */
function DockedBar({ v, pathname }: { v: VoiceModeView; pathname: string }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardHeight();
  const [barHeight, setBarHeight] = useState(96);
  const tabBarTop = Math.max(insets.bottom, 12) + 66; // (tabs)/_layout.tsx: bottom max(inset, 12), height 66
  // Above the keyboard while typing (one row), above the tab bar on tab screens, else just above the bottom edge.
  const compact = keyboard > 0;
  const bottom = compact
    ? keyboard + SPACE.sm
    : isTabRoute(pathname)
      ? Math.max(TAB_BAR_CLEARANCE, tabBarTop + SPACE.sm)
      : Math.max(insets.bottom, 12) + SPACE.sm;

  // Screens scroll their last rows clear of the bar while it shows.
  useEffect(() => {
    setScreenBottomRoom(compact ? 0 : bottom + barHeight + SPACE.md);
  }, [compact, bottom, barHeight]);
  useEffect(() => () => setScreenBottomRoom(0), []);

  const chip = latestChip(v.turns);
  const heard = v.phase === 'listening' && v.liveText ? v.liveText : lastHeard(v.turns);
  const listening = v.phase === 'listening';
  const status = listening ? 'listening' : v.phase === 'idle' ? 'tap to talk' : v.phase;
  const gym = pathname === '/log-exercise' || pathname === '/session';

  return (
    <View
      onLayout={(e) => setBarHeight(Math.round(e.nativeEvent.layout.height))}
      style={[styles.bar, { bottom, backgroundColor: t.surface, borderColor: t.border, borderTopColor: t.highlight }]}>
      <View style={styles.barTop}>
        <MiniOrb v={v} size={40} />
        <Pressable
          onPress={() => openVoice({ source: 'bar' })}
          accessibilityRole="button"
          accessibilityLabel="Open voice assistant"
          accessibilityValue={{ text: v.phase }}
          aria-valuetext={v.phase}
          style={styles.barOpen}>
          <Text numberOfLines={1} style={{ color: t.text, fontSize: 16, fontWeight: '900' }}>
            Hands-free
            <Text style={{ color: listening ? LISTENING : t.textDim, fontSize: 13, fontWeight: '600' }}>{`  ● ${status}`}</Text>
          </Text>
        </Pressable>
        <HandsFreeSwitch on={v.handsFree} />
      </View>
      {compact ? null : v.notice ? (
        <Text numberOfLines={1} style={[styles.barLine, { color: t.textDim }]}>
          {v.notice}
        </Text>
      ) : chip ? (
        <ChipRow chip={chip} compact />
      ) : heard ? (
        <Text numberOfLines={1} style={[styles.barLine, { color: t.textDim }]}>{`Heard “${heard}”`}</Text>
      ) : null}
      {!compact && gym ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.barHints}>
          {GYM_HINTS.map((h) => (
            <HintChip key={h} text={`“${h}”`} small onPress={() => submitText(h)} />
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}

/* ------------------------------------------------------------------ small parts */

function IconButton({
  icon,
  label,
  onPress,
  selected,
  disabled = false,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
  selected?: boolean;
  disabled?: boolean;
}) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, ...(selected === undefined ? {} : { selected }) }}
      style={({ pressed }) => [
        styles.iconButton,
        { backgroundColor: t.cardAlt, borderColor: t.border, opacity: disabled ? 0.5 : pressed ? 0.75 : 1 },
      ]}>
      <Ionicons name={icon} size={19} color={selected ? t.accent : t.textDim} />
    </Pressable>
  );
}

function LinkButton({ label, text, onPress }: { label: string; text: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button" accessibilityLabel={label}>
      <Text style={{ color: t.accent, fontSize: 14, fontWeight: '900' }}>{text}</Text>
    </Pressable>
  );
}

function HintChip({ text, onPress, small = false, fills = false }: { text: string; onPress: () => void; small?: boolean; fills?: boolean }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      // An example that would log or start something goes into the text box instead of being sent.
      accessibilityHint={fills ? 'Puts it in the text box to change or send' : undefined}
      style={({ pressed }) => [
        small ? styles.hintSmall : styles.hint,
        { backgroundColor: t.cardAlt, borderColor: t.border, opacity: pressed ? 0.8 : 1 },
      ]}>
      <Text style={{ color: small ? t.textDim : t.text, fontSize: small ? 13 : 14, fontWeight: '500' }}>{text}</Text>
    </Pressable>
  );
}

/** kit's Button has no accessibility label; these need exact ones for screen readers and the e2e suite. */
function SheetButton({
  label,
  onPress,
  variant,
  disabled = false,
  style,
}: {
  label: string;
  onPress: () => void;
  variant: 'primary' | 'secondary' | 'danger' | 'ghost';
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const t = useTheme();
  const bg = variant === 'primary' ? t.accent : variant === 'danger' ? t.danger : variant === 'secondary' ? t.card : 'transparent';
  const fg = variant === 'primary' ? t.accentText : variant === 'danger' ? '#FFFFFF' : t.text;
  const outlined = variant === 'secondary' || variant === 'ghost';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: bg,
          borderColor: outlined ? t.border : 'transparent',
          borderWidth: outlined ? 1 : 0,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed && !disabled ? 0.985 : 1 }],
        },
        style,
      ]}>
      <Text style={{ color: fg, fontSize: 15, fontWeight: '800' }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  layer: { zIndex: 60, ...(Platform.OS === 'android' ? { elevation: 12 } : null) },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    paddingHorizontal: SPACE.lg + 4,
    paddingTop: SPACE.sm + 2,
  },
  grab: { width: 38, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: SPACE.md },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACE.sm },
  who: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  whoText: { fontSize: 16, fontWeight: '700' },
  recDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: LISTENING },
  headButtons: { flexDirection: 'row', gap: SPACE.sm },
  iconButton: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  shrink: { flexShrink: 1 },
  orbWrap: { height: 230, alignItems: 'center', justifyContent: 'center', marginTop: SPACE.xs },
  ring: { position: 'absolute', borderRadius: 999, borderWidth: 2 },
  orb: { width: 128, height: 128, borderRadius: 64, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  said: { fontSize: 28, lineHeight: 34, fontWeight: '900', letterSpacing: -0.4, textAlign: 'center', paddingHorizontal: SPACE.xs },
  label: { fontSize: 12, fontWeight: '700', letterSpacing: 1.2, marginTop: SPACE.xl, marginBottom: SPACE.sm + 2 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm },
  hint: { borderWidth: 1, borderRadius: RADIUS.pill, paddingHorizontal: 14, paddingVertical: 10 },
  hintSmall: { borderWidth: 1, borderRadius: RADIUS.pill, paddingHorizontal: 11, paddingVertical: 7 },
  hands: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    borderWidth: 1,
    borderRadius: 22,
    paddingHorizontal: SPACE.lg,
    paddingVertical: 14,
    marginTop: SPACE.lg,
  },
  me: {
    alignSelf: 'flex-end',
    maxWidth: '82%',
    borderWidth: 1,
    borderRadius: 20,
    borderBottomRightRadius: 6,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  ai: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  done: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 11 },
  doneCompact: { marginTop: SPACE.sm, paddingVertical: 8 },
  check: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  card: { borderWidth: 1, borderRadius: RADIUS.lg, padding: SPACE.lg },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, marginBottom: SPACE.md },
  pill: { borderRadius: RADIUS.pill, paddingHorizontal: 9, paddingVertical: 4 },
  item: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md, paddingVertical: 9, borderTopWidth: 1 },
  macros: { flexDirection: 'row', gap: SPACE.lg, paddingTop: 10, borderTopWidth: 1 },
  macro: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  macroDot: { width: 8, height: 8, borderRadius: 4 },
  warning: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.sm, marginTop: SPACE.sm },
  buttonRow: { flexDirection: 'row', gap: SPACE.sm, marginTop: SPACE.sm },
  button: { height: 44, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACE.md },
  typeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    paddingLeft: SPACE.lg,
    paddingRight: 6,
    minHeight: 56,
    marginTop: SPACE.sm,
  },
  // Browser inputs in a flex row need minWidth 0 (AGENTS.md).
  input: { flex: 1, minWidth: 0, fontSize: 16, paddingVertical: 10 },
  send: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  pillBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.md,
    borderWidth: 1,
    borderRadius: RADIUS.pill,
    height: 64,
    paddingLeft: SPACE.lg + 4,
    paddingRight: 9,
    marginTop: SPACE.sm,
  },
  pillText: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  notice: { flexDirection: 'row', alignItems: 'center', gap: SPACE.sm, paddingVertical: SPACE.sm },
  bar: {
    position: 'absolute',
    left: SPACE.md,
    right: SPACE.md,
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.md - 2,
    zIndex: 55,
    ...(Platform.OS === 'android' ? { elevation: 10 } : null),
  },
  barTop: { flexDirection: 'row', alignItems: 'center', gap: SPACE.md },
  barOpen: { flex: 1, minHeight: 40, justifyContent: 'center' },
  barLine: { fontSize: 14, marginTop: SPACE.sm, marginHorizontal: 2 },
  barHints: { gap: SPACE.sm, paddingTop: SPACE.sm },
});
