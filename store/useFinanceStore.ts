import { create } from 'zustand';

import {
  AccountWithBalance,
  accountsRepo,
  Budget,
  budgetsRepo,
  BudgetWithSpent,
  Category,
  categoriesRepo,
  NewAccount,
  NewCategory,
  NewTransaction,
  transactionsRepo,
  TransactionWithMeta,
} from '@/db';

/** Current month key (YYYY-MM) in local time. */
function currentMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

const RECENT_LIMIT = 50;

type FinanceState = {
  ready: boolean;
  accounts: AccountWithBalance[];
  categories: Category[];
  transactions: TransactionWithMeta[];
  budgets: BudgetWithSpent[];
  totalBalance: number;
  /** null = aggregate across all wallets. */
  selectedAccountId: number | null;

  bootstrap: () => Promise<void>;
  refreshAll: () => Promise<void>;
  refreshAccounts: () => Promise<void>;
  refreshCategories: () => Promise<void>;
  refreshTransactions: () => Promise<void>;
  refreshBudgets: () => Promise<void>;

  selectAccount: (id: number | null) => Promise<void>;

  addTransaction: (data: NewTransaction) => Promise<void>;
  updateTransaction: (id: number, data: Partial<NewTransaction>) => Promise<void>;
  deleteTransaction: (id: number) => Promise<void>;

  addAccount: (data: NewAccount) => Promise<number>;
  updateAccount: (id: number, data: Partial<NewAccount>) => Promise<void>;
  deleteAccount: (id: number) => Promise<void>;

  addCategory: (data: NewCategory) => Promise<number>;
  updateCategory: (id: number, data: Partial<NewCategory>) => Promise<void>;
  deleteCategory: (id: number) => Promise<void>;

  setBudget: (categoryId: number, amount: number, month?: string) => Promise<void>;
  removeBudget: (id: number) => Promise<void>;

  // Derived helpers
  selectedBalance: () => number;
  getCategory: (id: number) => Category | undefined;
};

export const useFinanceStore = create<FinanceState>((set, get) => ({
  ready: false,
  accounts: [],
  categories: [],
  transactions: [],
  budgets: [],
  totalBalance: 0,
  selectedAccountId: null,

  bootstrap: async () => {
    await get().refreshAll();
    set({ ready: true });
  },

  refreshAll: async () => {
    await Promise.all([
      get().refreshAccounts(),
      get().refreshCategories(),
      get().refreshTransactions(),
      get().refreshBudgets(),
    ]);
  },

  refreshAccounts: async () => {
    const [accounts, totalBalance] = await Promise.all([
      accountsRepo.listWithBalance(),
      accountsRepo.totalBalance(),
    ]);
    set({ accounts, totalBalance });
  },

  refreshCategories: async () => {
    set({ categories: await categoriesRepo.list() });
  },

  refreshTransactions: async () => {
    const { selectedAccountId } = get();
    set({
      transactions: await transactionsRepo.list({
        accountId: selectedAccountId ?? undefined,
        limit: RECENT_LIMIT,
      }),
    });
  },

  refreshBudgets: async () => {
    const { selectedAccountId } = get();
    set({
      budgets: await budgetsRepo.listForMonth(currentMonth(), selectedAccountId ?? undefined),
    });
  },

  selectAccount: async (id) => {
    set({ selectedAccountId: id });
    await Promise.all([get().refreshTransactions(), get().refreshBudgets()]);
  },

  addTransaction: async (data) => {
    await transactionsRepo.create(data);
    await Promise.all([
      get().refreshAccounts(),
      get().refreshTransactions(),
      get().refreshBudgets(),
    ]);
  },

  updateTransaction: async (id, data) => {
    await transactionsRepo.update(id, data);
    await Promise.all([
      get().refreshAccounts(),
      get().refreshTransactions(),
      get().refreshBudgets(),
    ]);
  },

  deleteTransaction: async (id) => {
    await transactionsRepo.remove(id);
    await Promise.all([
      get().refreshAccounts(),
      get().refreshTransactions(),
      get().refreshBudgets(),
    ]);
  },

  addAccount: async (data) => {
    const id = await accountsRepo.create(data);
    await get().refreshAccounts();
    return id;
  },

  updateAccount: async (id, data) => {
    await accountsRepo.update(id, data);
    await get().refreshAccounts();
  },

  deleteAccount: async (id) => {
    await accountsRepo.remove(id);
    if (get().selectedAccountId === id) set({ selectedAccountId: null });
    await get().refreshAll();
  },

  addCategory: async (data) => {
    const id = await categoriesRepo.create(data);
    await get().refreshCategories();
    return id;
  },

  updateCategory: async (id, data) => {
    await categoriesRepo.update(id, data);
    await Promise.all([get().refreshCategories(), get().refreshTransactions()]);
  },

  deleteCategory: async (id) => {
    await categoriesRepo.remove(id);
    await get().refreshAll();
  },

  setBudget: async (categoryId, amount, month) => {
    await budgetsRepo.upsert(categoryId, amount, month ?? currentMonth());
    await get().refreshBudgets();
  },

  removeBudget: async (id) => {
    await budgetsRepo.remove(id);
    await get().refreshBudgets();
  },

  selectedBalance: () => {
    const { selectedAccountId, accounts, totalBalance } = get();
    if (selectedAccountId == null) return totalBalance;
    return accounts.find((a) => a.id === selectedAccountId)?.current ?? 0;
  },

  getCategory: (id) => get().categories.find((c) => c.id === id),
}));

export type { Budget };
