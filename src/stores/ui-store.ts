import { create } from "zustand";

export type ModalType = "auth" | "spread-info" | "card-detail" | null;

interface UiState {
  isMenuOpen: boolean;
  activeModal: ModalType;
  toggleMenu: () => void;
  openModal: (modal: ModalType) => void;
  closeModal: () => void;
}

/** Zustand store for UI state: menus and modals */
export const useUiStore = create<UiState>((set) => ({
  isMenuOpen: false,
  activeModal: null,

  toggleMenu: () => set((state) => ({ isMenuOpen: !state.isMenuOpen })),
  openModal: (activeModal) => set({ activeModal }),
  closeModal: () => set({ activeModal: null }),
}));
