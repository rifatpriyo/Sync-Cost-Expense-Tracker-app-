import { create } from 'zustand';

import { settingsRepo, wipeAllData } from '@/db';
import { useFinanceStore } from './useFinanceStore';
import { ThemeMode, useThemeStore } from './useThemeStore';

type SettingsState = {
  ready: boolean;
  name: string;
  currency: string;
  theme: ThemeMode;
  onboardingDone: boolean;

  hydrate: () => Promise<void>;
  setName: (name: string) => Promise<void>;
  setCurrency: (currency: string) => Promise<void>;
  setTheme: (theme: ThemeMode) => Promise<void>;
  setOnboardingDone: (done: boolean) => Promise<void>;
  /** Wipe all financial data back to seeded defaults, keeping profile preferences. */
  resetAllData: () => Promise<void>;
};

function asMode(v: string | null): ThemeMode {
  return v === 'dark' || v === 'system' ? v : 'light';
}

/** App settings backed by the SQLite `settings` table; mirrors theme into the theme store. */
export const useSettingsStore = create<SettingsState>((set, get) => ({
  ready: false,
  name: '',
  currency: 'BDT',
  theme: 'light',
  onboardingDone: false,

  hydrate: async () => {
    const all = await settingsRepo.getAll();
    const theme = asMode(all.theme ?? 'light');
    useThemeStore.getState().setMode(theme);
    set({
      ready: true,
      name: all.name ?? '',
      currency: all.currency || 'BDT',
      theme,
      onboardingDone: all.onboarding_done === '1',
    });
  },

  setName: async (name) => {
    await settingsRepo.set('name', name);
    set({ name });
  },

  setCurrency: async (currency) => {
    await settingsRepo.set('currency', currency);
    set({ currency });
  },

  setTheme: async (theme) => {
    await settingsRepo.set('theme', theme);
    useThemeStore.getState().setMode(theme);
    set({ theme });
  },

  setOnboardingDone: async (done) => {
    await settingsRepo.set('onboarding_done', done ? '1' : '0');
    set({ onboardingDone: done });
  },

  resetAllData: async () => {
    const { name, currency, theme } = get();
    await wipeAllData(); // drops rows + re-seeds default wallet/categories/settings
    // Restore profile preferences (wipe reset them to defaults).
    await settingsRepo.set('name', name);
    await settingsRepo.set('currency', currency);
    await settingsRepo.set('theme', theme);
    await settingsRepo.set('onboarding_done', '1');
    set({ onboardingDone: true });
    await useFinanceStore.getState().refreshAll();
  },
}));
