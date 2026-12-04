import { useCallback, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Image } from 'expo-image';

import { Banner, Button, Card, Chip, H2, Muted, Row, Screen } from '@/components/kit';
import { confirmDestructive } from '@/lib/confirm';
import { prettyDay } from '@/lib/day';
import { pickPhotoUri } from '@/lib/pickPhoto';
import { POSES, addProgressPhoto, deleteProgressPhoto, getProgressPhotos, type Pose, type ProgressPhoto } from '@/lib/progressPhotos';
import { useApp } from '@/lib/store';
import { RADIUS, SPACE, useTheme } from '@/lib/theme';
import { kgToUnit } from '@/lib/units';

const POSE_LABEL: Record<Pose, string> = { front: 'Front', side: 'Side', back: 'Back' };

/** Progress photos with the weight on that date, and a side-by-side compare. */
export default function PhotosScreen() {
  const t = useTheme();
  const { unit } = useApp();
  const [pose, setPose] = useState<Pose>('front');
  const [photos, setPhotos] = useState<ProgressPhoto[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [compare, setCompare] = useState<number[]>([]);

  const load = useCallback(async () => {
    setPhotos(await getProgressPhotos());
  }, []);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const add = async (camera: boolean) => {
    if (busy) return;
    setError(null);
    const uri = await pickPhotoUri({ camera, hint: `${POSE_LABEL[pose]} pose — same spot and light each time` });
    if (!uri) return;
    setBusy(true);
    try {
      await addProgressPhoto(uri, pose);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save that photo.');
    } finally {
      setBusy(false);
    }
  };

  const shown = photos.filter((p) => p.pose === pose);
  const toggle = (id: number) =>
    setCompare((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id].slice(-2)));
  const pair = compare.map((id) => photos.find((p) => p.id === id)).filter((p): p is ProgressPhoto => !!p);
  const weight = (p: ProgressPhoto) => (p.weightKg != null ? `${kgToUnit(p.weightKg, unit).toFixed(1)} ${unit}` : 'no weigh-in');

  return (
    <Screen edges={[]}>
      <Row style={{ gap: SPACE.sm, marginBottom: SPACE.md }}>
        {POSES.map((p) => (
          <Chip key={p} label={POSE_LABEL[p]} selected={pose === p} onPress={() => setPose(p)} />
        ))}
      </Row>

      <Row style={{ gap: SPACE.sm }}>
        <Button title={busy ? 'Saving…' : 'Take photo'} onPress={() => add(true)} loading={busy} style={{ flex: 1 }} />
        {Platform.OS === 'web' ? <Button title="From library" variant="secondary" onPress={() => add(false)} style={{ flex: 1 }} /> : null}
      </Row>
      {error ? <Banner tone="danger">{error}</Banner> : null}
      <Muted style={{ marginTop: SPACE.sm, marginBottom: SPACE.md }}>
        Photos stay on this device. Tap two to compare them side by side.
      </Muted>

      {pair.length === 2 ? (
        <Card style={{ marginBottom: SPACE.md }}>
          <H2>Compare</H2>
          <Row style={{ gap: SPACE.sm, marginTop: SPACE.sm }}>
            {[...pair].sort((a, b) => a.day.localeCompare(b.day)).map((p) => (
              <View key={p.id} style={{ flex: 1 }}>
                <Image source={{ uri: p.uri }} style={{ width: '100%', aspectRatio: 3 / 4, borderRadius: RADIUS.md }} contentFit="cover" />
                <Text style={{ color: t.text, fontSize: 12, fontWeight: '700', marginTop: 4 }}>{prettyDay(p.day)}</Text>
                <Text style={{ color: t.textDim, fontSize: 12 }}>{weight(p)}</Text>
              </View>
            ))}
          </Row>
          {pair[0].weightKg != null && pair[1].weightKg != null ? (
            <Text style={{ color: t.textDim, fontSize: 12, marginTop: SPACE.sm }}>
              Change: {(() => {
                const [a, b] = [...pair].sort((x, y) => x.day.localeCompare(y.day));
                const d = kgToUnit(b.weightKg!, unit) - kgToUnit(a.weightKg!, unit);
                return `${d >= 0 ? '+' : ''}${d.toFixed(1)} ${unit}`;
              })()}
            </Text>
          ) : null}
        </Card>
      ) : null}

      {busy && !shown.length ? <ActivityIndicator color={t.accent} /> : null}
      {shown.length === 0 ? <Muted>No {POSE_LABEL[pose].toLowerCase()} photos yet.</Muted> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.sm }}>
        {shown.map((p) => {
          const selected = compare.includes(p.id);
          return (
            <Pressable
              key={p.id}
              onPress={() => toggle(p.id)}
              onLongPress={() => confirmDestructive('Delete photo', `Delete the ${POSE_LABEL[p.pose].toLowerCase()} photo from ${prettyDay(p.day)}?`, 'Delete', async () => {
                await deleteProgressPhoto(p);
                setCompare((c) => c.filter((x) => x !== p.id));
                await load();
              })}
              style={{ width: '31.5%' }}>
              <Image source={{ uri: p.uri }} style={{ width: '100%', aspectRatio: 3 / 4, borderRadius: RADIUS.md, borderWidth: selected ? 3 : 0, borderColor: t.accent }} contentFit="cover" />
              <Text style={{ color: t.textDim, fontSize: 11, marginTop: 2 }} numberOfLines={1}>
                {prettyDay(p.day)}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {shown.length ? <Text style={{ color: t.textFaint, fontSize: 11, marginTop: SPACE.md }}>Long-press a photo to delete it.</Text> : null}
    </Screen>
  );
}
