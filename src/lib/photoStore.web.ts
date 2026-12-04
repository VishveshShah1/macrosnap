import { prepareThumbnail } from './image';

/**
 * Stores a progress photo (web): inline as a data URI, since a browser has no
 * file system and blob: URLs die on reload. 720 px keeps each one ~60-90 KB.
 */
export async function storeProgressPhoto(cameraUri: string): Promise<string> {
  return prepareThumbnail(cameraUri, 720);
}

export function removeStoredPhoto(_uri: string): void {
  // Nothing on disk to clean up.
}
