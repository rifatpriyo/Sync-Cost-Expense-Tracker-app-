import { getDb } from '../client';
import type { Account, NewAccount } from '../types';

export type AccountWithBalance = Account & { current: number };

/** Net-balance expression: opening balance + sum(income) - sum(expense). */
const CURRENT_EXPR = `
  a.balance + COALESCE((
    SELECT SUM(CASE WHEN t.type = 'income' THEN t.amount ELSE -t.amount END)
    FROM transactions t WHERE t.account_id = a.id
  ), 0)
`;

export const accountsRepo = {
  async list(): Promise<Account[]> {
    const db = await getDb();
    return db.getAllAsync<Account>('SELECT * FROM accounts ORDER BY id ASC;');
  },

  /** Accounts annotated with their live `current` balance. */
  async listWithBalance(): Promise<AccountWithBalance[]> {
    const db = await getDb();
    return db.getAllAsync<AccountWithBalance>(
      `SELECT a.*, ${CURRENT_EXPR} AS current FROM accounts a ORDER BY a.id ASC;`,
    );
  },

  async get(id: number): Promise<Account | null> {
    const db = await getDb();
    return db.getFirstAsync<Account>('SELECT * FROM accounts WHERE id = ?;', [id]);
  },

  async currentBalance(id: number): Promise<number> {
    const db = await getDb();
    const row = await db.getFirstAsync<{ current: number }>(
      `SELECT ${CURRENT_EXPR} AS current FROM accounts a WHERE a.id = ?;`,
      [id],
    );
    return row?.current ?? 0;
  },

  async totalBalance(): Promise<number> {
    const db = await getDb();
    const row = await db.getFirstAsync<{ total: number }>(
      `SELECT COALESCE(SUM(${CURRENT_EXPR}), 0) AS total FROM accounts a;`,
    );
    return row?.total ?? 0;
  },

  async create(data: NewAccount): Promise<number> {
    const db = await getDb();
    const res = await db.runAsync(
      'INSERT INTO accounts (name, type, balance, color, icon, created_at) VALUES (?, ?, ?, ?, ?, ?);',
      [data.name, data.type, data.balance ?? 0, data.color, data.icon, new Date().toISOString()],
    );
    return res.lastInsertRowId;
  },

  async update(id: number, data: Partial<NewAccount>): Promise<void> {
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
    await db.runAsync(`UPDATE accounts SET ${fields.join(', ')} WHERE id = ?;`, values);
  },

  async remove(id: number): Promise<void> {
    const db = await getDb();
    await db.runAsync('DELETE FROM accounts WHERE id = ?;', [id]);
  },

  async count(): Promise<number> {
    const db = await getDb();
    const row = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM accounts;');
    return row?.c ?? 0;
  },
};
