"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/stores/auth-store";

interface AuthProviderProps {
  children: React.ReactNode;
}

/**
 * Client component that syncs Supabase auth state to Zustand store.
 * Uses dynamic import for supabase-client to avoid SSR prerender crashes
 * when NEXT_PUBLIC_SUPABASE_URL is not set at build time.
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const { setSession, clearSession } = useAuthStore();

  useEffect(() => {
    // Dynamic import prevents supabase from being evaluated during SSR/prerender
    import("@/lib/auth/supabase-client").then(({ supabase }) => {
      if (!supabase) {
        clearSession();
        return;
      }

      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session) setSession(session);
        else clearSession();
      });

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session) setSession(session);
        else clearSession();
      });

      return () => subscription.unsubscribe();
    });
  }, [setSession, clearSession]);

  return <>{children}</>;
}
