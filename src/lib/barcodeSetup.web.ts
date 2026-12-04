/**
 * Barcode scanning in the browser build.
 *
 * Safari (every iPhone browser) has no native BarcodeDetector, so expo-camera
 * falls back to the `barcode-detector` polyfill, whose ZXing decoder is
 * WebAssembly that it downloads from the jsDelivr CDN by default. That would
 * put third-party code on a page that holds the user's API keys, and the CSP
 * blocks it anyway — so the .wasm is copied into the build at
 * /vendor/zxing_reader.wasm (scripts/pwa-postbuild.js) and loaded from here.
 *
 * `barcode-detector` is deliberately NOT listed in package.json: this must
 * configure the exact copy expo-camera imports, which is the hoisted one.
 */
export const ZXING_WASM_URL = '/vendor/zxing_reader.wasm';

if (typeof globalThis !== 'undefined' && !('BarcodeDetector' in globalThis)) {
  import('barcode-detector')
    .then(({ setZXingModuleOverrides }) => {
      setZXingModuleOverrides({
        locateFile: (path: string, prefix: string) =>
          path.endsWith('.wasm') ? ZXING_WASM_URL : prefix + path,
      });
    })
    .catch(() => {
      // Scanning will report its own error if the decoder cannot load.
    });
}
