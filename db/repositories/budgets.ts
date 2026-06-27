import { getDb } from '../client';
import type { Budget } from '../types';

export type BudgetWithSpent = Budget & {
  category_name: string;
  category_color: string;
  category_icon: string;
  spent: number;
};

export const budgetsRepo = {
  /** Budgets for a month (YYYY-MM) joined with spending in that month. */
  async listForMonth(month: string, accountId?: number): Promise<BudgetWithSpent[]> {
    const db = await getDb();
    const accClause = accountId != null ? 'AND t.account_id = ?' : '';
    return db.getAllAsync<BudgetWithSpent>(
      `SELECT b.*, c.name AS category_name, c.color AS category_color, c.icon AS category_icon,
              COALESCE((
                SELECT SUM(t.amount) FROM transactions t
                WHERE t.category_id = b.category_id AND t.type = 'expense'
                  AND strftime('%Y-%m', t.date) = ? ${accClause}
              ), 0) AS spent
       FROM budgets b JOIN categories c ON c.id = b.category_id
       WHERE b.month = ?
       ORDER BY c.name ASC;`,
      // Note: the inner strftime param comes first, then b.month.
      accountId != null ? [month, accountId, month] : [month, month],
    );
  },

  async get(categoryId: number, month: string): Promise<Budget | null> {
    const db = await getDb();
    return db.getFirstAsync<Budget>(
      'SELECT * FROM budgets WHERE category_id = ? AND month = ?;',
      [categoryId, month],
    );
  },

  /** Create or update the budget for a category/month. */
  async upsert(categoryId: number, amount: number, month: string): Promise<void> {
    const db = await getDb();
    await db.runAsync(
      `INSERT INTO budgets (category_id, amount, month, created_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(category_id, month) DO UPDATE SET amount = excluded.amount;`,
      [categoryId, amount, month, new Date().toISOString()],
    );
  },

  async remove(id: number): Promise<void> {
    const db = await getDb();
    await db.runAsync('DELETE FROM budgets WHERE id = ?;', [id]);
  },
};
