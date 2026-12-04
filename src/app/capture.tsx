import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Muted, Screen } from '@/components/kit';
import { finishCapture } from '@/lib/pickPhoto';
import { SPACE, useTheme } from '@/lib/theme';

/**
 * Native one-shot camera for features that just need a still: nutrition
 * labels, restaurant menus, progress photos. The caller awaits the photo via
 * pickPhotoUri() (pickPhoto.ts); the web build uses the system camera instead.
 */
export default function CaptureScreen() {
  const t = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ hint?: string; facing?: string }>();
  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [busy, setBusy] = useState(false);

  const cancel = () => {
    finishCapture(null);
    router.back();
  };

  const shoot = async () => {
    if (busy || !cameraRef.current) return;
    setBusy(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.9 });
      finishCapture(photo?.uri ?? null);
      router.back();
    } catch {
      setBusy(false);
    }
  };

  if (!permission?.granted) {
    return (
      <Screen>
        <Muted>The camera is needed to take this photo.</Muted>
        <Button title="Grant camera access" onPress={requestPermission} style={{ marginTop: SPACE.md }} />
        <Button title="Cancel" variant="ghost" onPress={cancel} style={{ marginTop: SPACE.sm }} />
      </Screen>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing={params.facing === 'front' ? 'front' : 'back'} />
      <SafeAreaView style={styles.overlay} edges={['top', 'bottom']}>
        <Text style={styles.hint}>{params.hint ?? 'Fill the frame'}</Text>
        <View style={{ flex: 1 }} />
        <View style={styles.controls}>
          <Pressable onPress={cancel} hitSlop={10}>
            <Text style={{ color: '#fff', fontSize: 15, fontWeight: '600' }}>Cancel</Text>
          </Pressable>
          <Pressable onPress={shoot} style={styles.shutter}>
            {busy ? <ActivityIndicator color={t.accent} /> : <View style={styles.shutterInner} />}
          </Pressable>
          <View style={{ width: 50 }} />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, padding: SPACE.lg },
  hint: { color: '#fff', textAlign: 'center', fontSize: 14, fontWeight: '600', marginTop: SPACE.md },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACE.lg },
  shutter: { width: 74, height: 74, borderRadius: 37, borderWidth: 4, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  shutterInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: '#fff' },
});
