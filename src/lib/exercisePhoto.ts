import { Directory, File, Paths } from 'expo-file-system';

import { setExercisePhoto } from './db';
import { prepareThumbnail } from './image';
import type { Exercise } from './types';

/**
 * Machine photo storage (native): downscaled JPEGs in the documents directory.
 * The web build uses exercisePhoto.web.ts, which stores the image inline.
 */
export async function saveExercisePhoto(exercise: Exercise, cameraUri: string): Promise<void> {
  const smallUri = await prepareThumbnail(cameraUri);

  // Document directory, not cache — the system may clear cache at any time.
  const dir = new Directory(Paths.document, 'exercise-photos');
  if (!dir.exists) dir.create();

  // A fresh filename each time: expo-image caches by URI, so reusing one name
  // would keep showing the previous photo after a replace.
  const destination = new File(dir, `exercise-${exercise.id}-${Date.now()}.jpg`);
  new File(smallUri).move(destination);

  const previous = exercise.photoUri;
  await setExercisePhoto(exercise.id, destination.uri);

  // Only delete the old file once the new one is safely recorded.
  if (previous && previous !== destination.uri) deleteQuietly(previous);
}

export async function removeExercisePhoto(exercise: Exercise): Promise<void> {
  if (exercise.photoUri) deleteQuietly(exercise.photoUri);
  await setExercisePhoto(exercise.id, null);
}

function deleteQuietly(uri: string): void {
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // A stale file left behind is harmless; a lost photo is not.
  }
}
