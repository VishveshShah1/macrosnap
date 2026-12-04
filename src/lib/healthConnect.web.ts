/**
 * Health Connect is Android-only, and a web app on iPhone cannot reach Apple
 * Health either. Same exports as healthConnect.ts so screens need no checks
 * beyond `healthConnectSupported`.
 */
export const healthConnectSupported = false;

export interface HcPrefs {
  enabled: boolean;
  lastSync: number | null;
  lastSummary: string | null;
}

export type HcAvailability = 'available' | 'needs_update' | 'unavailable';

export interface SyncResult {
  imported: Record<string, number>;
  written: Record<string, number>;
  summary: string;
}

export async function getHcPrefs(): Promise<HcPrefs> {
  return { enabled: false, lastSync: null, lastSummary: null };
}
export async function availability(): Promise<HcAvailability> {
  return 'unavailable';
}
export async function connect(): Promise<number> {
  return 0;
}
export async function disconnect(): Promise<void> {}
export function openSettings(): void {}
export async function sync(): Promise<SyncResult> {
  return { imported: {}, written: {}, summary: '' };
}
export async function autoSync(): Promise<boolean> {
  return false;
}
