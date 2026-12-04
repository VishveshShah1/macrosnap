import { appDb, getWeights } from './db';
import { dayKey } from './day';
import { removeStoredPhoto, storeProgressPhoto } from './photoStore';

/**
 * Progress photos — front, side and back — with the body weight recorded
 * nearest that day, for side-by-side comparison over time.
 */
export type Pose = 'front' | 'side' | 'back';
export const POSES: Pose[] = ['front', 'side', 'back'];

export interface ProgressPhoto {
  id: number;
  day: string;
  uri: string;
  pose: Pose;
  timestamp: number;
  /** Weight logged closest to this day (within 7 days), kg. */
  weightKg: number | null;
}

export async function addProgressPhoto(cameraUri: string, pose: Pose, day = dayKey()): Promise<void> {
  const uri = await storeProgressPhoto(cameraUri);
  const db = await appDb();
  await db.runAsync('INSERT INTO progress_photos (day, uri, pose, timestamp) VALUES (?, ?, ?, ?)', [day, uri, pose, Date.now()]);
}

export async function deleteProgressPhoto(photo: ProgressPhoto): Promise<void> {
  const db = await appDb();
  await db.runAsync('DELETE FROM progress_photos WHERE id = ?', [photo.id]);
  removeStoredPhoto(photo.uri);
}

export async function getProgressPhotos(): Promise<ProgressPhoto[]> {
  const db = await appDb();
  const rows = await db.getAllAsync<{ id: number; day: string; uri: string; pose: string; timestamp: number }>(
    'SELECT * FROM progress_photos ORDER BY day DESC, timestamp DESC',
  );
  const weights = await getWeights(500);
  const nearest = (day: string): number | null => {
    const t = Date.parse(`${day}T12:00:00`);
    let best: { d: number; kg: number } | null = null;
    for (const w of weights) {
      const d = Math.abs(Date.parse(`${w.day}T12:00:00`) - t) / 86_400_000;
      if (d <= 7 && (!best || d < best.d)) best = { d, kg: w.weightKg };
    }
    return best?.kg ?? null;
  };
  return rows.map((r) => ({ ...r, pose: r.pose as Pose, weightKg: nearest(r.day) }));
}
