import type { SQLiteDatabase } from 'expo-sqlite';

import { getDb } from './client';
import { seedDefaults } from './seed';

/**
 * Versioned migrations driven by PRAGMA user_version.
 * Each entry's `up` runs when the stored version is below its index+1.
 * Append new migrations to the END of this array — never reorder.
 */
const MIGRATIONS: { name: string; up: (db: SQLiteDatabase) => Promise<void> }[] = [
  {
    name: '001_initial',
    up: async (db) => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS accounts (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          type TEXT NOT NULL DEFAULT 'cash',
          balance REAL NOT NULL DEFAULT 0,
          color TEXT NOT NULL DEFAULT '#FF5E00',
          icon TEXT NOT NULL DEFAULT 'Wallet',
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS categories (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          icon TEXT NOT NULL DEFAULT 'Shapes',
          color TEXT NOT NULL DEFAULT '#9A9AA0',
          kind TEXT NOT NULL CHECK (kind IN ('income','expense')),
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS transactions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
          category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
          amount REAL NOT NULL,
          type TEXT NOT NULL CHECK (type IN ('income','expense')),
          note TEXT,
          date TEXT NOT NULL,
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS budgets (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
          amount REAL NOT NULL,
          month TEXT NOT NULL,
          created_at TEXT NOT NULL,
          UNIQUE (category_id, month)
        );

        CREATE TABLE IF NOT EXISTS settings (
          key TEXT PRIMARY KEY NOT NULL,
          value TEXT
        );

        CREATE INDEX IF NOT EXISTS idx_tx_date ON transactions(date);
        CREATE INDEX IF NOT EXISTS idx_tx_account ON transactions(account_id);
        CREATE INDEX IF NOT EXISTS idx_tx_category ON transactions(category_id);
      `);
    },
  },
];

/**
 * Runs any pending migrations then seeds defaults on first launch.
 * Idempotent — safe to call on every boot.
 */
export async function runMigrations(): Promise<void> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version;');
  const current = row?.user_version ?? 0;

  for (let i = current; i < MIGRATIONS.length; i++) {
    await MIGRATIONS[i].up(db);
    // PRAGMA can't be parameterized; version is a controlled integer.
    await db.execAsync(`PRAGMA user_version = ${i + 1};`);
  }

  await seedDefaults(db);
}

/** Drops all rows (keeps schema). Used by the reset-data action. */
export async function wipeAllData(): Promise<void> {
  const db = await getDb();
  await db.execAsync(`
    DELETE FROM transactions;
    DELETE FROM budgets;
    DELETE FROM categories;
    DELETE FROM accounts;
    DELETE FROM settings;
  `);
  await seedDefaults(db, { force: true });
}
