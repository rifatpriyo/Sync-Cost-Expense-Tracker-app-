import { create } from 'zustand';

type SheetMode = 'add' | 'edit';

type UIState = {
  /** Add/Edit transaction sheet visibility + context. */
  sheetOpen: boolean;
  sheetMode: SheetMode;
  editingId: number | null;

  openAdd: () => void;
  openEdit: (id: number) => void;
  closeSheet: () => void;
};

/** Ephemeral UI state (not persisted) — drives the global transaction sheet + FAB. */
export const useUIStore = create<UIState>((set) => ({
  sheetOpen: false,
  sheetMode: 'add',
  editingId: null,

  openAdd: () => set({ sheetOpen: true, sheetMode: 'add', editingId: null }),
  openEdit: (id) => set({ sheetOpen: true, sheetMode: 'edit', editingId: id }),
  closeSheet: () => set({ sheetOpen: false, editingId: null }),
}));
