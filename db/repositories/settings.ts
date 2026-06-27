import { getDb } from '../client';

export const settingsRepo = {
  async getAll(): Promise<Record<string, string>> {
    const db = await getDb();
    const rows = await db.getAllAsync<{ key: string; value: string | null }>(
      'SELECT key, value FROM settings;',
    );
    const out: Record<string, string> = {};
    for (const r of rows) out[r.key] = r.value ?? '';
    return out;
  },

  async get(key: string): Promise<string | null> {
    const db = await getDb();
    const row = await db.getFirstAsync<{ value: string | null }>(
      'SELECT value FROM settings WHERE key = ?;',
      [key],
    );
    return row?.value ?? null;
  },

  async set(key: string, value: string): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?);',
      [key, value],
    );
  },
};
