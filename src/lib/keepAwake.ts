import type { KeepAwakeModule } from './assistantTypes';
import { nativeModule } from './macrosnapNative';

/**
 * Keeps the screen on while hands-free voice is listening, so the phone on the gym bench doesn't lock between
 * sets. Android: the app window's FLAG_KEEP_SCREEN_ON, set by the local module (no wake-lock permission, and it
 * only acts while the app is on screen, so it costs nothing in the background). The module re-applies the flag when
 * the app comes back to the front, so the wish lasts until it is turned off.
 *
 * Best effort: on a build without the module, or with no window yet, the screen may simply dim as usual.
 * The web build has the same function in keepAwake.web.ts (the Screen Wake Lock API).
 */
export async function setKeepScreenOn(on: boolean): Promise<void> {
  const mod = nativeModule;
  if (!mod || typeof mod.setKeepScreenOn !== 'function') return;
  try {
    await mod.setKeepScreenOn(on);
  } catch {
    // Never fails the caller: a screen that dims is not worth an error.
  }
}

export const keepAwakeModule = { setKeepScreenOn } satisfies KeepAwakeModule;
