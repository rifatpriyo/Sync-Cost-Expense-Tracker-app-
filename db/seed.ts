import type { SQLiteDatabase } from 'expo-sqlite';

/** Default expense + income categories (icon names map to lucide via the icon registry). */
const DEFAULT_CATEGORIES: { name: string; icon: string; color: string; kind: 'income' | 'expense' }[] = [
  // expense
  { name: 'Food', icon: 'Utensils', color: '#FF8A00', kind: 'expense' },
  { name: 'Transport', icon: 'Car', color: '#3B82F6', kind: 'expense' },
  { name: 'Shopping', icon: 'ShoppingBag', color: '#A855F7', kind: 'expense' },
  { name: 'Groceries', icon: 'ShoppingCart', color: '#22C58B', kind: 'expense' },
  { name: 'Bills', icon: 'ReceiptText', color: '#14B8A6', kind: 'expense' },
  { name: 'Subscriptions', icon: 'Repeat', color: '#EC4899', kind: 'expense' },
  { name: 'Entertainment', icon: 'Clapperboard', color: '#6366F1', kind: 'expense' },
  { name: 'Health', icon: 'HeartPulse', color: '#FF5247', kind: 'expense' },
  { name: 'Travel', icon: 'Plane', color: '#0EA5E9', kind: 'expense' },
  { name: 'Other', icon: 'Shapes', color: '#9A9AA0', kind: 'expense' },
  // income
  { name: 'Salary', icon: 'Banknote', color: '#22C58B', kind: 'income' },
  { name: 'Business', icon: 'Briefcase', color: '#3B82F6', kind: 'income' },
  { name: 'Gifts', icon: 'Gift', color: '#EC4899', kind: 'income' },
  { name: 'Investments', icon: 'TrendingUp', color: '#14B8A6', kind: 'income' },
  { name: 'Other Income', icon: 'PlusCircle', color: '#9A9AA0', kind: 'income' },
];

const DEFAULT_SETTINGS: Record<string, string> = {
  name: '',
  currency: 'BDT',
  theme: 'light',
  onboarding_done: '0',
};

/**
 * Seeds the default wallet, categories, and settings if missing.
 * `force` re-seeds even when rows exist (used after a data wipe).
 */
export async function seedDefaults(
  db: SQLiteDatabase,
  opts: { force?: boolean } = {},
): Promise<void> {
  const now = new Date().toISOString();

  // --- categories ---
  const catCount = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM categories;');
  if (opts.force || (catCount?.c ?? 0) === 0) {
    for (const cat of DEFAULT_CATEGORIES) {
      await db.runAsync(
        'INSERT INTO categories (name, icon, color, kind, created_at) VALUES (?, ?, ?, ?, ?);',
        [cat.name, cat.icon, cat.color, cat.kind, now],
      );
    }
  }

  // --- default wallet ---
  const accCount = await db.getFirstAsync<{ c: number }>('SELECT COUNT(*) AS c FROM accounts;');
  if (opts.force || (accCount?.c ?? 0) === 0) {
    await db.runAsync(
      'INSERT INTO accounts (name, type, balance, color, icon, created_at) VALUES (?, ?, ?, ?, ?, ?);',
      ['My Wallet', 'cash', 0, '#1F1F1F', 'Wallet', now],
    );
  }

  // --- settings (only fill missing keys) ---
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    if (opts.force) {
      await db.runAsync(
        'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?);',
        [key, value],
      );
    } else {
      await db.runAsync(
        'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?);',
        [key, value],
      );
    }
  }
}
