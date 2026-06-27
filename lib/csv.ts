import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { accountsRepo, categoriesRepo, transactionsRepo } from '@/db';

/** Escape a value for CSV (wrap in quotes, double inner quotes). */
function esc(value: string | number): string {
  const s = String(value ?? '');
  return `"${s.replace(/"/g, '""')}"`;
}

/**
 * Build a CSV of all transactions and open the OS share sheet.
 * Returns the file URI. Amounts are signed (expense negative).
 */
export async function exportTransactionsCsv(currency: string): Promise<string> {
  const [txs, accounts, categories] = await Promise.all([
    transactionsRepo.all(),
    accountsRepo.list(),
    categoriesRepo.list(),
  ]);
  const accName = new Map(accounts.map((a) => [a.id, a.name]));
  const catName = new Map(categories.map((c) => [c.id, c.name]));

  const header = ['Date', 'Type', 'Category', 'Wallet', 'Amount', 'Currency', 'Note'];
  const rows = txs.map((t) => [
    t.date,
    t.type,
    catName.get(t.category_id) ?? '',
    accName.get(t.account_id) ?? '',
    (t.type === 'expense' ? -t.amount : t.amount).toFixed(2),
    currency,
    t.note ?? '',
  ]);

  const csv = [header, ...rows].map((r) => r.map(esc).join(',')).join('\n');

  const file = new File(Paths.cache, `synccost-export-${Date.now()}.csv`);
  try {
    file.create({ overwrite: true });
  } catch {
    // already exists / will be overwritten by write
  }
  file.write(csv);

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, {
      mimeType: 'text/csv',
      dialogTitle: 'Export transactions',
      UTI: 'public.comma-separated-values-text',
    });
  }
  return file.uri;
}
