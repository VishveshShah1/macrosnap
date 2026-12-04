import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useFocusEffect, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Muted, Row, Screen } from '@/components/kit';
import { RADIUS, SPACE, useTheme } from '@/lib/theme';
import { prepareForVision } from '@/lib/image';
import { analysePhoto, describeApiError, getModelSpec } from '@/lib/vision';
import { getKeyForProvider, getVisionModelId } from '@/lib/settings';
import { guardAnalysis } from '@/lib/guards';
import { fromAnalysis, setLogDay, setPendingScan } from '@/lib/pending';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { pickPhotoUri } from '@/lib/pickPhoto';
import { guessCategory } from '@/lib/day';
import { MicButton, useVoiceInput, VoiceStatus } from '@/components/mic-button';

export default function ScanScreen() {
  const t = useTheme();
  const router = useRouter();
  const cameraRef = useRef<CameraView>(null);

  const [permission, requestPermission] = useCameraPermissions();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [hint, setHint] = useState('');
  const [showHint, setShowHint] = useState(false);
  // Opened by the mic button: listen instead of popping the keyboard.
  const [speaking, setSpeaking] = useState(false);
  const keyboardHeight = useKeyboardHeight();
  const voice = useVoiceInput(hint, setHint);

  // Photos are of what you are eating now: always file them under today.
  useFocusEffect(
    useCallback(() => {
      setLogDay(null);
    }, []),
  );

  const dismissNotes = () => {
    Keyboard.dismiss();
    if (voice.listening) voice.stop();
    setShowHint(false);
    setSpeaking(false);
  };

  const speakNotes = () => {
    setSpeaking(true);
    setShowHint(true);
    voice.start();
  };

  // The web build never uses the live camera (see pickPhoto.web.ts), so it
  // never needs, or asks for, camera permission.
  const isWeb = Platform.OS === 'web';

  if (!isWeb && !permission) {
    return (
      <Screen>
        <ActivityIndicator color={t.accent} />
      </Screen>
    );
  }

  if (!isWeb && !permission?.granted) {
    return (
      <Screen>
        <View style={{ paddingVertical: SPACE.xxl }}>
          <Ionicons name="camera-outline" size={40} color={t.textFaint} />
          <Text style={{ color: t.text, fontSize: 20, fontWeight: '800', marginTop: SPACE.lg }}>
            Camera access needed
          </Text>
          <Muted style={{ marginTop: SPACE.sm, marginBottom: SPACE.xl } as never}>
            MacroSnap analyses a photo of your meal to estimate calories and macros. The photo is sent
            to the Anthropic API for analysis and stored only on this device.
          </Muted>
          <Button title="Grant camera access" onPress={requestPermission} />
        </View>
      </Screen>
    );
  }

  const capture = async (fromLibrary = false) => {
    if (busy) return;
    if (isWeb) {
      // Opens the phone's own camera (or library). Called before any other
      // await so the browser still counts it as part of the tap.
      const uri = await pickPhotoUri({ camera: !fromLibrary });
      if (uri) await analyse(async () => uri);
      return;
    }
    if (!cameraRef.current) return;
    const camera = cameraRef.current;
    await analyse(async () => {
      setStatus('Capturing…');
      const photo = await camera.takePictureAsync({ quality: 0.85 });
      if (!photo?.uri) throw new Error('The camera returned no image.');
      return photo.uri;
    });
  };

  const analyse = async (getUri: () => Promise<string>) => {
    setError(null);
    setBusy(true);
    if (voice.listening) voice.stop();

    try {
      const uri = await getUri();
      setStatus('Preparing image…');
      const prepared = await prepareForVision(uri);

      const modelId = await getVisionModelId();
      const spec = getModelSpec(modelId);
      const apiKey = await getKeyForProvider(spec.provider);

      setStatus(`Asking ${spec.label}…`);
      const analysis = await analysePhoto({
        apiKey,
        base64Image: prepared.base64,
        mediaType: 'image/jpeg',
        modelId,
        provider: spec.provider,
        hint: hint.trim() || undefined,
      });

      const { result, warnings } = guardAnalysis(analysis);
      setPendingScan(
        fromAnalysis(result, {
          photoUri: prepared.uri,
          category: guessCategory(),
          warnings,
        }),
      );
      setHint('');
      setShowHint(false);
      router.push('/review');
    } catch (e) {
      setError(describeApiError(e));
    } finally {
      setBusy(false);
      setStatus('');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      {isWeb ? (
        <View style={styles.webStage}>
          <Ionicons name="camera-outline" size={44} color="rgba(255,255,255,0.35)" />
          <Text style={styles.webStageText}>
            Tap the shutter to open your camera,{'\n'}or the photo icon to pick from your library.
          </Text>
        </View>
      ) : (
        <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back" mode="picture" />
      )}

      <SafeAreaView style={styles.overlay} edges={['top', 'bottom']}>
        <View style={styles.topBar}>
          <View style={styles.pill}>
            <Ionicons name="scan-outline" size={14} color="#fff" />
            <Text style={styles.pillText}>{isWeb ? 'Get the whole plate in the photo' : 'Fill the frame with your meal'}</Text>
          </View>
        </View>

        <View style={{ flex: 1 }} />

        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {error ? (
            <View style={[styles.errorBox, { borderColor: t.danger }]}>
              <Text style={styles.errorText}>{error}</Text>
              {/* A missing key is the most common first-day problem: offer the walkthrough right here. */}
              {/API key set/.test(error) ? (
                <Pressable onPress={() => router.push('/keys')} style={{ marginTop: 10, alignSelf: 'flex-start', backgroundColor: t.accent, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 }}>
                  <Text style={{ color: t.accentText, fontWeight: '800' }}>Set up the AI (2 min)</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}

          {/* Notes are the cheapest accuracy win available, so they get a
              permanent bar rather than hiding behind an icon. The editor itself
              is a separate overlay so the keyboard cannot cover it. */}
          <Pressable onPress={() => setShowHint(true)} style={styles.notesBar}>
            <Ionicons
              name={hint ? 'document-text' : 'document-text-outline'}
              size={15}
              color={hint ? t.accent : 'rgba(255,255,255,0.8)'}
            />
            <Text
              style={[styles.notesBarText, hint ? { color: '#fff' } : null]}
              numberOfLines={1}>
              {hint || 'Add notes for the AI — ingredients, portions, how it was cooked'}
            </Text>
            <Ionicons name="chevron-forward" size={14} color="rgba(255,255,255,0.5)" />
          </Pressable>

          <View style={styles.controls}>
            <Pressable
              onPress={() => setShowHint((v) => !v)}
              style={[styles.sideBtn, hint ? { backgroundColor: t.accent } : null]}
              hitSlop={8}>
              <Ionicons name="create-outline" size={20} color={hint ? t.accentText : '#fff'} />
            </Pressable>

            <Pressable onPress={() => capture()} disabled={busy} style={styles.shutterOuter}>
              <View style={[styles.shutterInner, busy && { backgroundColor: t.accent }]}>
                {busy ? <ActivityIndicator color="#fff" /> : null}
              </View>
            </Pressable>

            {isWeb ? (
              <Pressable onPress={() => capture(true)} disabled={busy} style={styles.sideBtn} hitSlop={8}>
                <Ionicons name="images-outline" size={20} color="#fff" />
              </Pressable>
            ) : voice.supported ? (
              // Say the notes instead of typing them.
              <Pressable onPress={speakNotes} disabled={busy} style={styles.sideBtn} hitSlop={8} accessibilityLabel="Say notes for the AI">
                <Ionicons name="mic-outline" size={21} color="#fff" />
              </Pressable>
            ) : (
              <View style={styles.sideBtn} />
            )}
          </View>

          <Text style={styles.statusText}>{busy ? status : hint ? `Hint: ${hint}` : ' '}</Text>
        </KeyboardAvoidingView>
      </SafeAreaView>

      {/* Notes editor. Sits above everything and is pushed up by exactly the
          measured keyboard height, so what you type is always visible. */}
      {showHint ? (
        <View style={styles.noteScrim}>
          <Pressable style={StyleSheet.absoluteFill} onPress={dismissNotes} />
          <View style={[styles.noteSheet, { paddingBottom: keyboardHeight + SPACE.lg }]}>
            <Row style={{ justifyContent: 'space-between', marginBottom: SPACE.sm }}>
              <Text style={styles.noteTitle}>Notes for the AI</Text>
              <Pressable onPress={dismissNotes} hitSlop={10}>
                <Text style={{ color: t.accent, fontSize: 15, fontWeight: '700' }}>Done</Text>
              </Pressable>
            </Row>

            <Row style={{ alignItems: 'center', gap: SPACE.sm, marginBottom: SPACE.sm }}>
              <MicButton voice={voice} size={40} tone="dark" />
              <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, flex: 1 }}>
                {voice.supported ? (voice.listening ? 'Listening… say what’s in it and how much' : 'Tap the mic to say it instead of typing') : ''}
              </Text>
            </Row>
            <TextInput
              value={hint}
              onChangeText={setHint}
              autoFocus={!speaking}
              multiline
              placeholder="e.g. grilled chicken thigh, 1 cup basmati rice, cooked in 2 tbsp olive oil"
              placeholderTextColor="rgba(255,255,255,0.4)"
              style={styles.hintInput}
              returnKeyType="done"
              blurOnSubmit
              onSubmitEditing={dismissNotes}
            />
            {voice.error ? <VoiceStatus voice={voice} tone="dark" /> : null}
            <Text style={styles.hintHelp}>
              Naming the ingredients and rough portions measurably cuts calorie error — it is the
              single cheapest accuracy win in the app.
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  webStage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACE.xl,
  },
  webStageText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: SPACE.md,
  },
  overlay: { flex: 1, justifyContent: 'space-between' },
  topBar: { alignItems: 'center', paddingTop: SPACE.md },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm,
    borderRadius: RADIUS.pill,
  },
  pillText: { color: '#fff', fontSize: 12, marginLeft: 6, fontWeight: '600' },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACE.xxl,
    // Lifts the shutter clear of the floating tab bar.
    paddingBottom: 84,
  },
  shutterOuter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  noteScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.82)',
    justifyContent: 'flex-end',
  },
  noteSheet: {
    paddingHorizontal: SPACE.lg,
    paddingTop: SPACE.lg,
  },
  noteTitle: { color: '#fff', fontSize: 15, fontWeight: '700' },
  hintInput: {
    backgroundColor: 'rgba(0,0,0,0.75)',
    borderRadius: RADIUS.md,
    color: '#fff',
    paddingHorizontal: SPACE.md,
    paddingTop: SPACE.md,
    paddingBottom: SPACE.md,
    minHeight: 72,
    fontSize: 15,
    textAlignVertical: 'top',
  },
  notesBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACE.lg,
    marginBottom: SPACE.md,
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm + 2,
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  notesBarText: {
    flex: 1,
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    marginHorizontal: SPACE.sm,
  },
  hintHelp: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 11,
    marginTop: 6,
    paddingHorizontal: 2,
  },
  errorBox: {
    marginHorizontal: SPACE.lg,
    marginBottom: SPACE.md,
    backgroundColor: 'rgba(0,0,0,0.75)',
    borderWidth: 1,
    borderRadius: RADIUS.md,
    padding: SPACE.md,
  },
  errorText: { color: '#fff', fontSize: 13, lineHeight: 18 },
  statusText: {
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
    fontSize: 12,
    height: 18,
    marginBottom: SPACE.sm,
  },
});
