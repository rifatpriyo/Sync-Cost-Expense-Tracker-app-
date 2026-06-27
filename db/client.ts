import * as SQLite from 'expo-sqlite';

const DB_NAME = 'synccost.db';

let dbInstance: SQLite.SQLiteDatabase | null = null;

/**
 * Returns the singleton database handle, opening it on first use.
 * All repositories go through this — screens never touch SQLite directly.
 */
export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbInstance) {
    dbInstance = await SQLite.openDatabaseAsync(DB_NAME);
    await dbInstance.execAsync('PRAGMA journal_mode = WAL;');
    await dbInstance.execAsync('PRAGMA foreign_keys = ON;');
  }
  return dbInstance;
}

/** Close + forget the handle (used by the reset-data flow). */
export async function closeDb(): Promise<void> {
  if (dbInstance) {
    await dbInstance.closeAsync();
    dbInstance = null;
  }
}

export { DB_NAME };
