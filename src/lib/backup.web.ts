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
 * Backup and restore (web).
 *
 * Matters more on the web than on Android: iOS can clear a web app's storage,
 * and deleting the home-screen icon deletes its data outright. A backup file in
 * Files or iCloud Drive is the only copy that survives either.
 */

// The prepared file, keyed by its object URL, until the user saves it.
const prepared = new Map<string, File>();

export async function exportBackup(): Promise<ExportResult> {
  const snapshot = await exportSnapshot();
  const json = JSON.stringify(snapshot, null, 2);
  const file = new File([json], backupFileName(), { type: 'application/json' });
  const uri = URL.createObjectURL(file);
  prepared.set(uri, file);
  return exportSummary(snapshot, json, uri);
}

/**
 * Saves the prepared file. Call this straight from a button press: Safari only
 * opens the share sheet during a tap, so it cannot follow an awaited export.
 *
 * On iPhone the share sheet offers "Save to Files", AirDrop, Drive and so on.
 * Where sharing files is unsupported it falls back to a normal download.
 */
export async function shareBackup(uri: string): Promise<void> {
  const file = prepared.get(uri);
  if (!file) throw new Error('That backup is no longer ready. Export it again.');

  const nav = navigator as Navigator & {
    canShare?: (data: { files: File[] }) => boolean;
  };
  if (nav.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: 'MacroSnap backup' });
      return;
    } catch (e) {
      // Closing the share sheet is not an error worth reporting.
      if (e instanceof DOMException && e.name === 'AbortError') return;
      // Anything else (e.g. lost tap permission) falls through to a download.
    }
  }

  const link = document.createElement('a');
  link.href = uri;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

/** Step one of a restore: choose and read the file, changing nothing. */
export async function pickBackup(): Promise<PickedBackup | null> {
  const picked = await DocumentPicker.getDocumentAsync({
    type: ['application/json', '*/*'],
    copyToCacheDirectory: false,
  });
  if (picked.canceled || !picked.assets?.length) return null;

  const asset = picked.assets[0] as DocumentPicker.DocumentPickerAsset & { file?: File };
  const text = asset.file ? await asset.file.text() : await (await fetch(asset.uri)).text();
  return parseBackup(text);
}

/** Step two: replace everything with the picked backup. Destructive. */
export function applyBackup(picked: PickedBackup): Promise<RestoreReport> {
  return restoreSnapshot(picked.snapshot);
}
