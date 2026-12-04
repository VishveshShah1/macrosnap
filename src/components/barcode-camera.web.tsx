import { useState } from 'react';
import { ActivityIndicator, Pressable, Text } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { decodeBarcode, pickImageFile } from '@/lib/pickPhoto';
import { SPACE, useTheme } from '@/lib/theme';

/**
 * Web: tap to photograph the barcode with the phone's own camera, then decode
 * the still. No live viewfinder, because a live camera makes iOS ask for
 * permission on every launch (see pickPhoto.web.ts).
 */
// Props are declared here, not imported: from a .web file, './barcode-camera'
// resolves back to this same file under Metro.
export function BarcodeCamera({ onScanned }: { onScanned: (result: { data: string }) => void }) {
  const t = useTheme();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const snap = async () => {
    if (busy) return;
    const file = await pickImageFile({ camera: true });
    if (!file) return;
    setBusy(true);
    setNote(null);
    try {
      const code = await decodeBarcode(file);
      if (code) onScanned({ data: code });
      else setNote('No barcode found in that photo. Get closer, keep it flat and in focus, and try again.');
    } catch {
      setNote('Could not read that photo. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Pressable
      onPress={snap}
      style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACE.lg, backgroundColor: t.cardAlt }}>
      {busy ? (
        <ActivityIndicator color={t.accent} />
      ) : (
        <Ionicons name="barcode-outline" size={36} color={t.accent} />
      )}
      <Text style={{ color: t.text, fontSize: 15, fontWeight: '700', marginTop: SPACE.sm }}>
        {busy ? 'Reading barcode…' : 'Tap to photograph the barcode'}
      </Text>
      <Text style={{ color: note ? t.warn : t.textDim, fontSize: 12, marginTop: 4, textAlign: 'center' }}>
        {note ?? 'Opens your camera. Fill the photo with the barcode.'}
      </Text>
    </Pressable>
  );
}
