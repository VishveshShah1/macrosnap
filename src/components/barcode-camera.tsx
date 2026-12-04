import { CameraView, useCameraPermissions } from 'expo-camera';
import { View } from 'react-native';

import { Button, Muted } from '@/components/kit';
import { SPACE } from '@/lib/theme';

export interface BarcodeCameraProps {
  onScanned: (result: { data: string }) => void;
}

/** Native: a live viewfinder that fires as soon as a barcode is in frame. */
export function BarcodeCamera({ onScanned }: BarcodeCameraProps) {
  const [permission, requestPermission] = useCameraPermissions();
  if (!permission?.granted) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: SPACE.lg }}>
        <Muted>Barcode scanning needs camera access.</Muted>
        <Button title="Grant camera access" onPress={requestPermission} style={{ marginTop: SPACE.md }} />
      </View>
    );
  }
  return (
    <CameraView
      style={{ flex: 1 }}
      facing="back"
      barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39'] }}
      onBarcodeScanned={onScanned}
    />
  );
}
