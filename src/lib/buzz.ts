import { Vibration } from 'react-native';

/** Rest-timer finished. Three short pulses — noticeable without being alarming in a gym. */
export function restDoneBuzz(): void {
  Vibration.vibrate([0, 400, 200, 400, 200, 400]);
}
