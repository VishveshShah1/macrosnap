import { Alert, Platform } from 'react-native';

/**
 * Asks before doing something destructive.
 *
 * Exists because `Alert.alert` is a silent no-op in react-native-web: on the web
 * build every delete, erase and restore button would simply stop working, with
 * no error anywhere. The browser's own confirm() is plain but it always works,
 * including in an iOS home-screen web app.
 */
export function confirmDestructive(
  title: string,
  message: string,
  actionLabel: string,
  onConfirm: () => void | Promise<void>,
): void {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`)) {
      void onConfirm();
    }
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: actionLabel, style: 'destructive', onPress: () => void onConfirm() },
  ]);
}
