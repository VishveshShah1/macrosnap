import * as SQLite from 'expo-sqlite';

/** Native: one process owns the database file; nothing to coordinate. See dbOpen.web.ts. */
export function openDatabase(name: string): Promise<SQLite.SQLiteDatabase> {
  return SQLite.openDatabaseAsync(name);
}
