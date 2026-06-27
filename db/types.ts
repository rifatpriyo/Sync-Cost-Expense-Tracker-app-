/** Entity types mirroring the SQLite schema. Repositories return these shapes. */

export type TxType = 'income' | 'expense';

export type Account = {
  id: number;
  name: string;
  type: string; // 'cash' | 'bank' | 'card' | 'savings' | ...
  /** Opening balance. Current balance = opening + net of transactions. */
  balance: number;
  color: string;
  icon: string; // lucide icon name
  created_at: string;
};

export type Category = {
  id: number;
  name: string;
  icon: string; // lucide icon name
  color: string;
  kind: TxType;
  created_at: string;
};

export type Transaction = {
  id: number;
  account_id: number;
  category_id: number;
  amount: number; // always positive; sign derived from `type`
  type: TxType;
  note: string | null;
  date: string; // ISO date (YYYY-MM-DD or full ISO)
  created_at: string;
};

export type Budget = {
  id: number;
  category_id: number;
  amount: number;
  month: string; // 'YYYY-MM'
  created_at: string;
};

/** A transaction joined with its category + account for display. */
export type TransactionWithMeta = Transaction & {
  category_name: string;
  category_icon: string;
  category_color: string;
  account_name: string;
};

/** Inputs for create/update (id & timestamps managed by the repo). */
export type NewTransaction = {
  account_id: number;
  category_id: number;
  amount: number;
  type: TxType;
  note?: string | null;
  date: string;
};

export type NewAccount = {
  name: string;
  type: string;
  balance?: number;
  color: string;
  icon: string;
};

export type NewCategory = {
  name: string;
  icon: string;
  color: string;
  kind: TxType;
};
