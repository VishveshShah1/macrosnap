import * as SecureStore from 'expo-secure-store';

/**
 * Small key-value store for settings and API keys.
 *
 * Native uses the hardware-backed keystore. The web build resolves
 * `kv.web.ts` instead, because the keystore does not exist in a browser.
 */
export const kv = {
  get: (key: string): Promise<string | null> => SecureStore.getItemAsync(key),
  set: (key: string, value: string): Promise<void> => SecureStore.setItemAsync(key, value),
  remove: (key: string): Promise<void> => SecureStore.deleteItemAsync(key),
};
