import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

/**
 * Exported files (CSV, PDF) on Android: written to the cache, then handed to
 * the share sheet. Two steps, like backups, because the web build can only
 * open its share sheet straight from a tap (see shareFile.web.ts).
 */
export interface PreparedFile {
  uri: string;
  name: string;
  mimeType: string;
  bytes: number;
}

export async function prepareFile(name: string, content: string | Uint8Array, mimeType: string): Promise<PreparedFile> {
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  file.write(content);
  return { uri: file.uri, name, mimeType, bytes: typeof content === 'string' ? content.length : content.byteLength };
}

export async function shareFile(prepared: PreparedFile): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing is not available on this device.');
  await Sharing.shareAsync(prepared.uri, { mimeType: prepared.mimeType, dialogTitle: prepared.name });
}
