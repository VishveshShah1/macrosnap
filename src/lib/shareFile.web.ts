/**
 * Exported files (CSV, PDF) on the web. `shareFile` must run straight from a
 * tap: Safari only opens the share sheet during a user gesture, so the file is
 * built first (`prepareFile`) and shared on a second press.
 */
export interface PreparedFile {
  uri: string;
  name: string;
  mimeType: string;
  bytes: number;
}

const prepared = new Map<string, File>();

export async function prepareFile(name: string, content: string | Uint8Array, mimeType: string): Promise<PreparedFile> {
  // Copy into a plain ArrayBuffer-backed view; File rejects SharedArrayBuffer views.
  const part = typeof content === 'string' ? content : new Uint8Array(content);
  const file = new File([part], name, { type: mimeType });
  const uri = URL.createObjectURL(file);
  prepared.set(uri, file);
  return { uri, name, mimeType, bytes: file.size };
}

export async function shareFile(p: PreparedFile): Promise<void> {
  const file = prepared.get(p.uri);
  if (!file) throw new Error('That file is no longer ready. Create it again.');
  const nav = navigator as Navigator & { canShare?: (data: { files: File[] }) => boolean };
  if (nav.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: file.name });
      return;
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return;
    }
  }
  const link = document.createElement('a');
  link.href = p.uri;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
}
