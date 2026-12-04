/**
 * Web variant of the key-value store.
 *
 * Browsers have no equivalent of the Android keystore, so values live in
 * localStorage, scoped to this site's origin. That is weaker than native: any
 * script running on the page could read an API key. The site loads no
 * third-party scripts, which is what keeps that acceptable — keep it that way.
 *
 * Every access is wrapped, because Safari throws on localStorage in some
 * private-browsing and storage-blocked modes rather than returning null.
 */
function storage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export const kv = {
  async get(key: string): Promise<string | null> {
    try {
      return storage()?.getItem(key) ?? null;
    } catch {
      return null;
    }
  },
  async set(key: string, value: string): Promise<void> {
    try {
      storage()?.setItem(key, value);
    } catch {
      // Storage full or blocked — the setting just will not persist.
    }
  },
  async remove(key: string): Promise<void> {
    try {
      storage()?.removeItem(key);
    } catch {
      // Nothing to clear.
    }
  },
};
