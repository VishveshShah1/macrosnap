import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';

import { exportSnapshot, restoreSnapshot, type RestoreReport } from './db';
import {
  backupFileName,
  exportSummary,
  parseBackup,
  type ExportResult,
  type PickedBackup,
} from './backupFormat';

export type { ExportResult, PickedBackup } from './backupFormat';

/**
 * Backup and restore (native).
 *
 * Everything lives in one SQLite file on one phone with no cloud sync, so a lost
 * or wiped device loses the lot. This writes a plain JSON snapshot you can send
 * to Drive, email, or anywhere else, and read back later. The web build uses
 * backup.web.ts, which has the same exports.
 */
export async function exportBackup(): Promise<ExportResult> {
  const snapshot = await exportSnapshot();
  const json = JSON.stringify(snapshot, null, 2);

  // Cache is fine: the file only needs to survive long enough to be shared out.
  const file = new File(Paths.cache, backupFileName());
  if (file.exists) file.delete();
  file.create();
  file.write(json);

  return exportSummary(snapshot, json, file.uri);
}

/** Hands the file to the OS share sheet — Drive, email, whatever is installed. */
export async function shareBackup(uri: string): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Sharing is not available on this device.');
  }
  await Sharing.shareAsync(uri, {
    mimeType: 'application/json',
    dialogTitle: 'Save your MacroSnap backup',
    UTI: 'public.json',
  });
}

/**
 * Step one of a restore: choose and read the file, without changing anything.
 * Picking comes before confirming because browsers only allow a file picker to
 * open during a tap, and a confirm dialog would use that tap up. Doing the same
 * on Android keeps one flow, and lets the confirmation say what the file holds.
 */
export async function pickBackup(): Promise<PickedBackup | null> {
  const picked = await DocumentPicker.getDocumentAsync({
    type: ['application/json', '*/*'],
    copyToCacheDirectory: true,
  });
  if (picked.canceled || !picked.assets?.length) return null;
  const text = await new File(picked.assets[0].uri).text();
  return parseBackup(text);
}

/** Step two: replace everything with the picked backup. Destructive. */
export function applyBackup(picked: PickedBackup): Promise<RestoreReport> {
  return restoreSnapshot(picked.snapshot);
}
