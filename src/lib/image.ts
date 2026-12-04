import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

/**
 * Claude bills images at roughly width x height / 750 tokens, so a raw 12 MP
 * Pixel photo would cost ~16k tokens per scan for no accuracy gain. Downscaling
 * the long edge to 1024 keeps plate detail while cutting that by an order of
 * magnitude.
 */
export const MAX_EDGE = 1024;

export interface PreparedImage {
  base64: string;
  uri: string;
}

export async function prepareForVision(uri: string): Promise<PreparedImage> {
  const context = ImageManipulator.manipulate(uri);
  // Passing width alone preserves the aspect ratio.
  context.resize({ width: MAX_EDGE });

  const rendered = await context.renderAsync();
  const result = await rendered.saveAsync({
    format: SaveFormat.JPEG,
    compress: 0.7,
    base64: true,
  });

  if (!result.base64) {
    throw new Error('Could not encode the photo for analysis.');
  }
  return { base64: result.base64, uri: result.uri };
}

/** Native camera URIs are already file paths; kept for parity with image.web.ts. */
export function toDataUri(uri: string): string {
  return uri;
}

/** Downscaled machine photo. Native callers move the file into documents themselves. */
export async function prepareThumbnail(uri: string, width = 400): Promise<string> {
  const context = ImageManipulator.manipulate(uri);
  context.resize({ width });
  const rendered = await context.renderAsync();
  const small = await rendered.saveAsync({ format: SaveFormat.JPEG, compress: 0.7 });
  return small.uri;
}
