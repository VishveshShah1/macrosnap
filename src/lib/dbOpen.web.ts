import * as SQLite from 'expo-sqlite';

/**
 * Opening the database in the browser build.
 *
 * expo-sqlite keeps the database in the Origin Private File System through
 * sync access handles, and those are exclusive: one page at a time. So:
 *
 *  - A second tab or window can never open the database while the first has
 *    it. The page takes a Web Lock first and, if another copy of the app keeps
 *    holding it, says so instead of failing obscurely.
 *  - On a reload, the previous page's worker can still be letting go of its
 *    handles for a moment. If the new page loses that race, expo-sqlite's
 *    worker is stuck ("Invalid VFS state") for the rest of the page's life, so
 *    the only recovery is to reload — done automatically, a few times at most.
 */
const LOCK_NAME = 'macrosnap-database';
const RETRY_KEY = 'macrosnap-db-reloads';
const LOCK_WAIT_MS = 4000;
const MAX_RELOADS = 3;

export class DatabaseUnavailableError extends Error {
  name = 'DatabaseUnavailableError';
}

function acquireLock(): Promise<void> {
  const locks = typeof navigator !== 'undefined' ? navigator.locks : undefined;
  if (!locks) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), LOCK_WAIT_MS);
    locks
      .request(LOCK_NAME, { signal: abort.signal }, () => {
        clearTimeout(timer);
        resolve();
        // Held for the life of the page; the browser releases it when the page closes.
        return new Promise<never>(() => {});
      })
      .catch(() =>
        reject(
          new DatabaseUnavailableError(
            'MacroSnap is already open in another tab or window. Close the other one, then tap Try again.',
          ),
        ),
      );
  });
}

function reloadsSoFar(): number {
  try {
    return Number(sessionStorage.getItem(RETRY_KEY) || 0);
  } catch {
    return MAX_RELOADS;
  }
}

function setReloads(n: number): void {
  try {
    if (n > 0) sessionStorage.setItem(RETRY_KEY, String(n));
    else sessionStorage.removeItem(RETRY_KEY);
  } catch {
    // Without sessionStorage there is no safe way to count reloads, so none happen.
  }
}

/**
 * The error crosses the worker boundary as a plain message, so its type is
 * lost and the message is all there is to go on.
 */
function isHandleConflict(e: unknown): boolean {
  const text = e instanceof Error ? `${e.name} ${e.message}` : String(e);
  return /NoModificationAllowed|Access ?Handle|Invalid VFS state/i.test(text);
}

export async function openDatabase(name: string): Promise<SQLite.SQLiteDatabase> {
  await acquireLock();
  try {
    const db = await SQLite.openDatabaseAsync(name);
    setReloads(0);
    return db;
  } catch (e) {
    const attempt = reloadsSoFar();
    if (isHandleConflict(e) && attempt < MAX_RELOADS) {
      setReloads(attempt + 1);
      setTimeout(() => window.location.reload(), 300 * (attempt + 1));
      return new Promise<never>(() => {}); // the reload takes over from here
    }
    setReloads(0);
    throw new DatabaseUnavailableError(
      'Could not open your saved data. Close any other MacroSnap tabs or windows, then tap Try again.',
    );
  }
}
