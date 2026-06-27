import { getDb } from '../client';
import type { NewTransaction, Transaction, TransactionWithMeta, TxType } from '../types';

export type TxFilter = {
  accountId?: number;
  type?: TxType;
  categoryId?: number;
  search?: string;
  /** Inclusive ISO date bounds (YYYY-MM-DD). */
  startDate?: string;
  endDate?: string;
  limit?: number;
};

const META_SELECT = `
  SELECT t.*, c.name AS category_name, c.icon AS category_icon,
         c.color AS category_color, a.name AS account_name
  FROM transactions t
  JOIN categories c ON c.id = t.category_id
  JOIN accounts a ON a.id = t.account_id
`;

/** Builds a WHERE clause + bound params from a filter. */
function buildWhere(filter: TxFilter): { clause: string; params: (string | number)[] } {
  const parts: string[] = [];
  const params: (string | number)[] = [];
  if (filter.accountId != null) {
    parts.push('t.account_id = ?');
    params.push(filter.accountId);
  }
  if (filter.type) {
    parts.push('t.type = ?');
    params.push(filter.type);
  }
  if (filter.categoryId != null) {
    parts.push('t.category_id = ?');
    params.push(filter.categoryId);
  }
  if (filter.startDate) {
    parts.push('t.date >= ?');
    params.push(filter.startDate);
  }
  if (filter.endDate) {
    parts.push('t.date <= ?');
    params.push(filter.endDate);
  }
  if (filter.search) {
    parts.push('(t.note LIKE ? OR c.name LIKE ?)');
    params.push(`%${filter.search}%`, `%${filter.search}%`);
  }
  return { clause: parts.length ? `WHERE ${parts.join(' AND ')}` : '', params };
}

export type CategoryTotal = {
  category_id: number;
  category_name: string;
  category_color: string;
  category_icon: string;
  total: number;
};

export const transactionsRepo = {
  async list(filter: TxFilter = {}): Promise<TransactionWithMeta[]> {
    const db = await getDb();
    const { clause, params } = buildWhere(filter);
    const limit = filter.limit ? `LIMIT ${Math.trunc(filter.limit)}` : '';
    return db.getAllAsync<TransactionWithMeta>(
      `${META_SELECT} ${clause} ORDER BY t.date DESC, t.id DESC ${limit};`,
      params,
    );
  },

  async get(id: number): Promise<TransactionWithMeta | null> {
    const db = await getDb();
    return db.getFirstAsync<TransactionWithMeta>(`${META_SELECT} WHERE t.id = ?;`, [id]);
  },

  async create(data: NewTransaction): Promise<number> {
    const db = await getDb();
    const res = await db.runAsync(
      'INSERT INTO transactions (account_id, category_id, amount, type, note, date, created_at) VALUES (?, ?, ?, ?, ?, ?, ?);',
      [
        data.account_id,
        data.category_id,
        data.amount,
        data.type,
        data.note ?? null,
        data.date,
        new Date().toISOString(),
      ],
    );
    return res.lastInsertRowId;
  },

  async update(id: number, data: Partial<NewTransaction>): Promise<void> {
    const db = await getDb();
    const fields: string[] = [];
    const values: (string | number | null)[] = [];
    for (const [k, v] of Object.entries(data)) {
      if (v === undefined) continue;
      fields.push(`${k} = ?`);
      values.push(v as string | number | null);
    }
    if (!fields.length) return;
    values.push(id);
    await db.runAsync(`UPDATE transactions SET ${fields.join(', ')} WHERE id = ?;`, values);
  },

  async remove(id: number): Promise<void> {
    const db = await getDb();
    await db.runAsync('DELETE FROM transactions WHERE id = ?;', [id]);
  },

  /** Income + expense totals for a date range (optionally scoped to an account). */
  async summary(
    startDate: string,
    endDate: string,
    accountId?: number,
  ): Promise<{ income: number; expense: number }> {
    const db = await getDb();
    const accClause = accountId != null ? 'AND account_id = ?' : '';
    const params: (string | number)[] = [startDate, endDate];
    if (accountId != null) params.push(accountId);
    const rows = await db.getAllAsync<{ type: TxType; total: number }>(
      `SELECT type, SUM(amount) AS total FROM transactions
       WHERE date >= ? AND date <= ? ${accClause} GROUP BY type;`,
      params,
    );
    let income = 0;
    let expense = 0;
    for (const r of rows) {
      if (r.type === 'income') income = r.total;
      else expense = r.total;
    }
    return { income, expense };
  },

  /** Totals grouped by category for a range & type — powers donut + top spending. */
  async byCategory(
    startDate: string,
    endDate: string,
    type: TxType,
    accountId?: number,
  ): Promise<CategoryTotal[]> {
    const db = await getDb();
    const accClause = accountId != null ? 'AND t.account_id = ?' : '';
    const params: (string | number)[] = [type, startDate, endDate];
    if (accountId != null) params.push(accountId);
    return db.getAllAsync<CategoryTotal>(
      `SELECT c.id AS category_id, c.name AS category_name, c.color AS category_color,
              c.icon AS category_icon, SUM(t.amount) AS total
       FROM transactions t JOIN categories c ON c.id = t.category_id
       WHERE t.type = ? AND t.date >= ? AND t.date <= ? ${accClause}
       GROUP BY c.id ORDER BY total DESC;`,
      params,
    );
  },

  /**
   * Time-bucketed totals for the line chart.
   * `groupFormat` is an SQLite strftime format: '%Y-%m-%d' (day) or '%Y-%m' (month).
   */
  async series(
    startDate: string,
    endDate: string,
    groupFormat: string,
    type: TxType,
    accountId?: number,
  ): Promise<{ bucket: string; total: number }[]> {
    const db = await getDb();
    const accClause = accountId != null ? 'AND account_id = ?' : '';
    const params: (string | number)[] = [groupFormat, type, startDate, endDate];
    if (accountId != null) params.push(accountId);
    return db.getAllAsync<{ bucket: string; total: number }>(
      `SELECT strftime(?, date) AS bucket, SUM(amount) AS total
       FROM transactions
       WHERE type = ? AND date >= ? AND date <= ? ${accClause}
       GROUP BY bucket ORDER BY bucket ASC;`,
      params,
    );
  },

  async count(): Promise<number> {
    const db = await getDb();
    const row = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM transactions;');
    return row?.c ?? 0;
  },

  /** All rows (no meta) for CSV export. */
  async all(): Promise<Transaction[]> {
    const db = await getDb();
    return db.getAllAsync<Transaction>('SELECT * FROM transactions ORDER BY date DESC, id DESC;');
  },
};
