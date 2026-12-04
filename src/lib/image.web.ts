import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

/**
 * Web variant of image preparation.
 *
 * Two differences from native:
 *  - The camera hands back base64 rather than a file path, sometimes without the
 *    `data:` prefix the image tools need.
 *  - The stored photo must be self-contained data. A `blob:` URL — what the
 *    browser would otherwise hand back — dies on the next reload, which would
 *    leave every logged meal with a broken image.
 *
 * The photo kept for the log is a small thumbnail so it does not bloat the
 * database; the full 1024px version is only sent to the vision model.
 */
export const MAX_EDGE = 1024;
const STORED_EDGE = 360;

export interface PreparedImage {
  base64: string;
  uri: string;
}

export function toDataUri(uri: string): string {
  if (uri.startsWith('data:') || uri.startsWith('blob:') || uri.startsWith('http')) return uri;
  return `data:image/jpeg;base64,${uri}`;
}

async function encode(uri: string, width: number, compress: number): Promise<string> {
  const context = ImageManipulator.manipulate(uri);
  context.resize({ width });
  const rendered = await context.renderAsync();
  const result = await rendered.saveAsync({ format: SaveFormat.JPEG, compress, base64: true });
  if (!result.base64) throw new Error('Could not encode the photo.');
  return result.base64;
}

export async function prepareForVision(uri: string): Promise<PreparedImage> {
  const source = toDataUri(uri);
  const [full, thumb] = await Promise.all([
    encode(source, MAX_EDGE, 0.7),
    encode(source, STORED_EDGE, 0.6),
  ]);
  return { base64: full, uri: `data:image/jpeg;base64,${thumb}` };
}

/** Machine photo for the exercise list, stored inline as a data URI. */
export async function prepareThumbnail(uri: string, width = 400): Promise<string> {
  return `data:image/jpeg;base64,${await encode(toDataUri(uri), width, 0.7)}`;
}
