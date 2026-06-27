export { getDb, closeDb } from './client';
export { runMigrations, wipeAllData } from './schema';
export * from './types';

export { accountsRepo, type AccountWithBalance } from './repositories/accounts';
export { categoriesRepo } from './repositories/categories';
export {
  transactionsRepo,
  type TxFilter,
  type CategoryTotal,
} from './repositories/transactions';
export { budgetsRepo, type BudgetWithSpent } from './repositories/budgets';
export { settingsRepo } from './repositories/settings';

import { runMigrations } from './schema';

/** Initialize the database: run migrations + seed defaults. Call once on boot. */
export async function initDatabase(): Promise<void> {
  await runMigrations();
}
