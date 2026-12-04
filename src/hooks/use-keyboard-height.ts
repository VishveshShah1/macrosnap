import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

/**
 * Current on-screen keyboard height, or 0 when hidden.
 *
 * `KeyboardAvoidingView` is not enough on this app: Expo SDK 54+ turns on
 * edge-to-edge by default, which stops Android resizing the window for the
 * keyboard, so `adjustResize` in the manifest no longer moves anything. Measuring
 * the keyboard directly works on both platforms and needs no native module.
 *
 * iOS gets the `will` events so the layout animates in step with the keyboard;
 * Android only reliably fires the `did` events.
 */
export function useKeyboardHeight(): number {
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const show = Keyboard.addListener(showEvent, (e) => {
      setHeight(e.endCoordinates?.height ?? 0);
    });
    const hide = Keyboard.addListener(hideEvent, () => setHeight(0));

    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return height;
}
