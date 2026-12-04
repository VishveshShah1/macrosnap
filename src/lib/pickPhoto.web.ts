/**
 * Photos in the browser build come from the phone's own camera app, not a live
 * in-page camera.
 *
 * Why: iOS does not let a home-screen web app remember camera permission. It
 * asks again on every launch, and route changes inside the app can reset it
 * too (WebKit bugs 215884 and 327237). A file input with `capture` opens the
 * system camera instead, which needs no web permission at all, so it never
 * prompts.
 *
 * Must be called straight from a tap handler, before any `await`: browsers
 * only open a file picker during a user gesture.
 */
export interface PickOptions {
  /** true opens the camera directly; false offers the photo library. */
  camera: boolean;
  /** Native-only viewfinder hint; the system camera shows its own UI. */
  hint?: string;
  facing?: 'front' | 'back';
}

export function pickImageFile({ camera }: PickOptions): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    if (camera) input.setAttribute('capture', 'environment');
    input.style.display = 'none';

    let settled = false;
    const finish = (file: File | null) => {
      if (settled) return;
      settled = true;
      window.removeEventListener('focus', onFocus);
      input.remove();
      resolve(file);
    };
    // `cancel` is not fired everywhere; when the picker closes with nothing
    // chosen, the page regains focus and no `change` follows.
    const onFocus = () => setTimeout(() => finish(input.files?.[0] ?? null), 1000);

    input.addEventListener('change', () => finish(input.files?.[0] ?? null));
    input.addEventListener('cancel', () => finish(null));
    window.addEventListener('focus', onFocus);
    document.body.appendChild(input);
    input.click();
  });
}

/** Same as pickImageFile, as a URL the image tools can read. */
export async function pickPhotoUri(options: PickOptions): Promise<string | null> {
  const file = await pickImageFile(options);
  return file ? URL.createObjectURL(file) : null;
}

const BARCODE_FORMATS = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39'];

interface Detector {
  detect(source: ImageBitmapSource): Promise<{ rawValue: string }[]>;
}

/**
 * Reads a product barcode from a still photo. Uses the browser's own
 * BarcodeDetector where there is one, otherwise the bundled ZXing polyfill
 * (its decoder is self-hosted; see barcodeSetup.web.ts).
 */
export async function decodeBarcode(file: Blob): Promise<string | null> {
  const Native = (globalThis as { BarcodeDetector?: new (o: { formats: string[] }) => Detector })
    .BarcodeDetector;
  const Ctor = Native ?? ((await import('barcode-detector')).BarcodeDetector as unknown as new (o: {
    formats: string[];
  }) => Detector);
  const detector = new Ctor({ formats: BARCODE_FORMATS });
  const bitmap = await createImageBitmap(file);
  try {
    const codes = await detector.detect(bitmap);
    return codes.find((c) => c.rawValue)?.rawValue ?? null;
  } finally {
    bitmap.close();
  }
}
