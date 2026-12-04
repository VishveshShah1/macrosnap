import { setExercisePhoto } from './db';
import { prepareThumbnail } from './image';
import type { Exercise } from './types';

/**
 * Machine photo storage (web). There is no file system in a browser, so the
 * downscaled photo is stored inline in the database as a data URI — about 25 KB
 * at 400px, which is fine for a list thumbnail and survives reloads, unlike a
 * blob: URL.
 */
export async function saveExercisePhoto(exercise: Exercise, cameraUri: string): Promise<void> {
  const dataUri = await prepareThumbnail(cameraUri, 400);
  await setExercisePhoto(exercise.id, dataUri);
}

export async function removeExercisePhoto(exercise: Exercise): Promise<void> {
  await setExercisePhoto(exercise.id, null);
}
