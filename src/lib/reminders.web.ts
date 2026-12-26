/**
 * The web build cannot schedule notifications: iOS only delivers them to a
 * home-screen app through a push server, and MacroSnap has no server. The
 * screen still shows the settings (they travel in backups to the Android app).
 */
export const remindersSupported = false;

export async function ensurePermission(): Promise<boolean> {
  return false;
}

export async function notificationsAllowed(): Promise<boolean> {
  return false;
}

export async function rescheduleAll(): Promise<number> {
  return 0;
}

export async function sendTest(): Promise<void> {}
