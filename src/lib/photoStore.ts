import { Directory, File, Paths } from 'expo-file-system';

import { prepareThumbnail } from './image';

/**
 * Stores a progress photo (native): a downscaled JPEG in the documents
 * directory. The web build stores it inline instead (photoStore.web.ts).
 */
export async function storeProgressPhoto(cameraUri: string): Promise<string> {
  const small = await prepareThumbnail(cameraUri, 900);
  const dir = new Directory(Paths.document, 'progress-photos');
  if (!dir.exists) dir.create();
  const dest = new File(dir, `progress-${Date.now()}.jpg`);
  new File(small).move(dest);
  return dest.uri;
}

export function removeStoredPhoto(uri: string): void {
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {
    // A stray file is harmless.
  }
}
