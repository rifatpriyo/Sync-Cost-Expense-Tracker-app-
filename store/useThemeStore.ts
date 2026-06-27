import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark' | 'system';

type ThemeState = {
  mode: ThemeMode;
  /** Set the preferred theme mode. Persisted to settings DB by the settings layer. */
  setMode: (mode: ThemeMode) => void;
};

/**
 * Canonical theme-mode state. The ThemeProvider reads this and combines it with
 * the OS color scheme to produce the active palette. The settings store hydrates
 * `mode` from SQLite on boot and persists changes (wired in Phase 2/9).
 */
export const useThemeStore = create<ThemeState>((set) => ({
  mode: 'light',
  setMode: (mode) => set({ mode }),
}));
