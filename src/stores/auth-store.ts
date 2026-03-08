import { create } from "zustand";
import type { User, Session } from "@supabase/supabase-js";

interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isPremium: boolean;
  setSession: (session: Session | null) => void;
  clearSession: () => void;
  setLoading: (loading: boolean) => void;
}

/** Zustand store for Supabase auth state */
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  session: null,
  isLoading: true,
  isPremium: false,

  setSession: (session) =>
    set({
      session,
      user: session?.user ?? null,
      isLoading: false,
      // Basic premium check via user metadata
      isPremium: session?.user?.user_metadata?.is_premium === true,
    }),

  clearSession: () =>
    set({
      session: null,
      user: null,
      isLoading: false,
      isPremium: false,
    }),

  setLoading: (isLoading) => set({ isLoading }),
}));
