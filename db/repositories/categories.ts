import { getDb } from '../client';
import type { Category, NewCategory, TxType } from '../types';

export const categoriesRepo = {
  async list(): Promise<Category[]> {
    const db = await getDb();
    return db.getAllAsync<Category>('SELECT * FROM categories ORDER BY kind DESC, name ASC;');
  },

  async listByKind(kind: TxType): Promise<Category[]> {
    const db = await getDb();
    return db.getAllAsync<Category>(
      'SELECT * FROM categories WHERE kind = ? ORDER BY name ASC;',
      [kind],
    );
  },

  async get(id: number): Promise<Category | null> {
    const db = await getDb();
    return db.getFirstAsync<Category>('SELECT * FROM categories WHERE id = ?;', [id]);
  },

  async create(data: NewCategory): Promise<number> {
    const db = await getDb();
    const res = await db.runAsync(
      'INSERT INTO categories (name, icon, color, kind, created_at) VALUES (?, ?, ?, ?, ?);',
      [data.name, data.icon, data.color, data.kind, new Date().toISOString()],
    );
    return res.lastInsertRowId;
  },

  async update(id: number, data: Partial<NewCategory>): Promise<void> {
    const db = await getDb();
    const fields: string[] = [];
    const values: (string | number)[] = [];
    for (const [k, v] of Object.entries(data)) {
      if (v === undefined) continue;
      fields.push(`${k} = ?`);
      values.push(v as string | number);
    }
    if (!fields.length) return;
    values.push(id);
    await db.runAsync(`UPDATE categories SET ${fields.join(', ')} WHERE id = ?;`, values);
  },

  async remove(id: number): Promise<void> {
    const db = await getDb();
    await db.runAsync('DELETE FROM categories WHERE id = ?;', [id]);
  },
};
