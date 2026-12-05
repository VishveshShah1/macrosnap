// The web build (the iPhone home-screen app) has no publik sign-in: publik lists the Android app only.
import type { ReactNode } from 'react';

export function PublikGate({ children }: { children: ReactNode; onPassed?: (gate: never) => void }) {
  return <>{children}</>;
}
