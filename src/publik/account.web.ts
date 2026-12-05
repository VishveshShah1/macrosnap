// The web build has no publik sign-in (see PublikGate.web.tsx), so Settings hides its publik card there.
export const PUBLIK_ON = false;

export async function countUseOn(): Promise<boolean> {
  return false;
}

export async function setCountUse(on: boolean): Promise<void> {
  void on;
}

export async function signOut(): Promise<void> {}
