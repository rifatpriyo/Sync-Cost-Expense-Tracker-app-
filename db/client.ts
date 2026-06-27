import * as SQLite from 'expo-sqlite';

const DB_NAME = 'synccost.db';

let dbInstance: SQLite.SQLiteDatabase | null = null;
// Tracks an in-flight open so concurrent callers share one handle (no double-open race).
let openPromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function open(): Promise<SQLite.SQLiteDatabase> {
  const db = await SQLite.openDatabaseAsync(DB_NAME);
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await db.execAsync('PRAGMA foreign_keys = ON;');
  dbInstance = db;
  return db;
}

/**
 * Returns the singleton database handle, opening it on first use.
 *
 * Guards against the classic init race: because opening is async, two concurrent
 * first-callers could both pass an `if (!dbInstance)` check and open the DB twice
 * (intermittent WAL locking / hangs). We memoize the in-flight open promise so all
 * callers await the same single open. All repositories go through this.
 */
export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) return dbInstance;
  if (!openPromise) {
    openPromise = open().finally(() => {
      openPromise = null;
    });
  }
  return openPromise;
}

/** Close + forget the handle (used by the reset-data flow). */
export async function closeDb(): Promise<void> {
  if (dbInstance) {
    const db = dbInstance;
    dbInstance = null;
    await db.closeAsync();
  }
}

export { DB_NAME };
