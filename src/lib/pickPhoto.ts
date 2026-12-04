import { router } from 'expo-router';

/**
 * Native photo picking. Features that need a single still (labels, menus,
 * progress photos) open the /capture screen and await the photo here. The web
 * build uses the system camera through a file input instead (pickPhoto.web.ts).
 */
export interface PickOptions {
  camera: boolean;
  /** Shown over the viewfinder, e.g. "Fill the frame with the label". */
  hint?: string;
  facing?: 'front' | 'back';
}

let resolver: ((uri: string | null) => void) | null = null;

/** Called by the capture screen with the photo, or null when cancelled. */
export function finishCapture(uri: string | null): void {
  const r = resolver;
  resolver = null;
  r?.(uri);
}

export function pickPhotoUri(options: PickOptions): Promise<string | null> {
  // A second request cancels a stale one rather than leaving it hanging.
  finishCapture(null);
  return new Promise((resolve) => {
    resolver = resolve;
    router.push({ pathname: '/capture', params: { hint: options.hint ?? '', facing: options.facing ?? 'back' } });
  });
}

export function pickImageFile(_options: PickOptions): Promise<File | null> {
  return Promise.reject(new Error('pickImageFile is only used by the web build.'));
}

export function decodeBarcode(_file: Blob): Promise<string | null> {
  return Promise.reject(new Error('decodeBarcode is only used by the web build.'));
}
