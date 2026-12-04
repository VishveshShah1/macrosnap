import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';

import { Button, Card, H1, Muted, Row, Screen } from '@/components/kit';
import { ExerciseThumb } from '@/components/exercise-thumb';
import { RADIUS, SPACE, useTheme } from '@/lib/theme';
import { getExercises } from '@/lib/db';
import { removeExercisePhoto, saveExercisePhoto } from '@/lib/exercisePhoto';
import type { Exercise } from '@/lib/types';
import { confirmDestructive } from '@/lib/confirm';
import { pickPhotoUri } from '@/lib/pickPhoto';

export default function ExercisePhotoScreen() {
  const t = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const exerciseId = params.id ? parseInt(params.id, 10) : 0;

  const cameraRef = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const all = await getExercises();
    setExercise(all.find((e) => e.id === exerciseId) ?? null);
  }, [exerciseId]);

  useEffect(() => {
    load();
  }, [load]);

  // The web build uses the phone's own camera app, which never asks for
  // permission (see pickPhoto.web.ts); native uses the live viewfinder.
  const isWeb = Platform.OS === 'web';

  const capture = async () => {
    if (busy || !exercise) return;
    let uri: string | null = null;
    if (isWeb) {
      uri = await pickPhotoUri({ camera: true }); // first await: still inside the tap
      if (!uri) return;
    } else if (!cameraRef.current) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (!uri) {
        const shot = await cameraRef.current!.takePictureAsync({ quality: 0.8 });
        if (!shot?.uri) throw new Error('The camera returned no image.');
        uri = shot.uri;
      }

      await saveExercisePhoto(exercise, uri);
      router.back();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save that photo.');
    } finally {
      setBusy(false);
    }
  };

  const removePhoto = () => {
    if (!exercise?.photoUri) return;
    confirmDestructive('Remove photo', `Remove the photo for ${exercise.name}?`, 'Remove', async () => {
      await removeExercisePhoto(exercise);
      await load();
    });
  };

  if (!exercise) {
    return (
      <Screen>
        <Muted>Loading…</Muted>
      </Screen>
    );
  }

  if (!isWeb && !permission?.granted) {
    return (
      <Screen>
        <H1>Photograph this machine</H1>
        <Muted>
          Take a picture of the actual {exercise.name.toLowerCase()} at your gym so you can spot it in
          the list. The photo stays on this phone.
        </Muted>
        <Button title="Grant camera access" onPress={requestPermission} style={{ marginTop: SPACE.lg }} />
      </Screen>
    );
  }

  return (
    <Screen edges={[]}>
      <Row style={{ marginBottom: SPACE.md }}>
        <ExerciseThumb exercise={exercise} size={44} />
        <View style={{ flex: 1, marginLeft: SPACE.md }}>
          <Text style={{ color: t.text, fontSize: 17, fontWeight: '700' }} numberOfLines={1}>
            {exercise.name}
          </Text>
          <Muted>{exercise.photoUri ? 'Replace the photo' : 'Add a photo'}</Muted>
        </View>
      </Row>

      {exercise.photoUri ? (
        <Card style={{ marginBottom: SPACE.md, padding: SPACE.md }}>
          <Row>
            <Image
              source={{ uri: exercise.photoUri }}
              style={{ width: 64, height: 64, borderRadius: RADIUS.sm }}
              contentFit="cover"
            />
            <View style={{ flex: 1, marginLeft: SPACE.md }}>
              <Text style={{ color: t.text, fontSize: 13, fontWeight: '600' }}>Current photo</Text>
              <Muted>Take another to replace it.</Muted>
            </View>
            <Pressable onPress={removePhoto} hitSlop={10}>
              <Ionicons name="trash-outline" size={18} color={t.textFaint} />
            </Pressable>
          </Row>
        </Card>
      ) : null}

      {isWeb ? (
        <Muted>Tap Take photo to open your camera. Get the whole machine in the shot.</Muted>
      ) : (
        <View style={[styles.viewfinder, { borderColor: t.border }]}>
          <CameraView ref={cameraRef} style={{ flex: 1 }} facing="back" mode="picture" />
        </View>
      )}

      {error ? (
        <Text style={{ color: t.danger, fontSize: 13, marginTop: SPACE.md }}>{error}</Text>
      ) : null}

      <Button
        title={busy ? 'Saving…' : 'Take photo'}
        onPress={capture}
        loading={busy}
        style={{ marginTop: SPACE.lg }}
      />
      <Button title="Cancel" variant="ghost" onPress={() => router.back()} style={{ marginTop: SPACE.sm }} />

      {busy ? <ActivityIndicator color={t.accent} style={{ marginTop: SPACE.md }} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  viewfinder: {
    height: 320,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
  },
});
