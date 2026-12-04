import { useSyncExternalStore } from 'react';

/**
 * A counter that goes up whenever the voice assistant changes data while a screen stays open underneath it.
 *
 * Screens load their data in useFocusEffect, and the voice sheet or hands-free bar never changes focus, so a screen
 * would keep showing what it loaded before the change. Screens add useDataVersion() to their focus loader's
 * dependencies; the assistant calls bumpDataVersion() once at the end of a turn that changed something (and after an Undo).
 */

let version = 0;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export function bumpDataVersion(): void {
  version += 1;
  for (const l of listeners) {
    try {
      l();
    } catch {
      // One broken listener must not stop the others.
    }
  }
}

export function getDataVersion(): number {
  return version;
}

/** Add the result to a focus loader's dependency list so it reloads after a voice change. */
export function useDataVersion(): number {
  return useSyncExternalStore(subscribe, getDataVersion, getDataVersion);
}
