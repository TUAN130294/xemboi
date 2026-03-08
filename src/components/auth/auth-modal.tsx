"use client";

import { useState, type FormEvent } from "react";
import { useUiStore } from "@/stores/ui-store";
import { Button } from "@/components/ui/button";

type Tab = "login" | "signup";

/** Lazily loads supabase to avoid SSR prerender crash when env vars are absent */
async function getSupabase() {
  const { supabase } = await import("@/lib/auth/supabase-client");
  if (!supabase) throw new Error("Supabase chưa được cấu hình. Vui lòng đặt NEXT_PUBLIC_SUPABASE_URL trong .env.local");
  return supabase;
}

/** Glassmorphism auth modal with email/password and Google OAuth */
export function AuthModal() {
  const { closeModal } = useUiStore();
  const [tab, setTab] = useState<Tab>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    try {
      const supabase = await getSupabase();
      if (tab === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        closeModal();
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setMessage({ type: "success", text: "Kiểm tra email để xác nhận tài khoản!" });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Đã xảy ra lỗi";
      setMessage({ type: "error", text: msg });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogle = async () => {
    setIsLoading(true);
    try {
      const supabase = await getSupabase();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin },
      });
      if (error) throw error;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Đã xảy ra lỗi";
      setMessage({ type: "error", text: msg });
      setIsLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Đăng nhập / Đăng ký"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-cosmic-900/80 backdrop-blur-sm"
        onClick={closeModal}
      />

      {/* Modal panel */}
      <div className="relative w-full max-w-md bg-cosmic-800/90 backdrop-blur-md border border-mystic-500/30 rounded-2xl shadow-2xl shadow-cosmic-900/80 p-8">
        {/* Close button */}
        <button
          onClick={closeModal}
          className="absolute top-4 right-4 text-star-200/50 hover:text-star-200 transition-colors"
          aria-label="Đóng"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <h2 className="font-serif text-2xl text-gold-400 text-center mb-6">
          {tab === "login" ? "Chào mừng trở lại" : "Tạo tài khoản"}
        </h2>

        {/* Tabs */}
        <div className="flex rounded-xl bg-cosmic-900/50 p-1 mb-6">
          {(["login", "signup"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => { setTab(t); setMessage(null); }}
              className={[
                "flex-1 py-2 text-sm font-medium rounded-lg transition-colors",
                tab === t
                  ? "bg-mystic-600 text-star-100"
                  : "text-star-200/60 hover:text-star-200",
              ].join(" ")}
            >
              {t === "login" ? "Đăng nhập" : "Đăng ký"}
            </button>
          ))}
        </div>

        {/* Message toast */}
        {message && (
          <div className={[
            "mb-4 px-4 py-3 rounded-lg text-sm",
            message.type === "error"
              ? "bg-red-900/40 text-red-300 border border-red-500/30"
              : "bg-green-900/40 text-green-300 border border-green-500/30",
          ].join(" ")}>
            {message.text}
          </div>
        )}

        {/* Email/password form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs text-star-200/60 mb-1.5" htmlFor="auth-email">
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ten@email.com"
              className="w-full px-4 py-2.5 rounded-lg bg-cosmic-900/60 border border-mystic-500/20 text-star-100 placeholder-star-200/30 focus:outline-none focus:border-mystic-400/60 transition-colors text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-star-200/60 mb-1.5" htmlFor="auth-password">
              Mật khẩu
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-lg bg-cosmic-900/60 border border-mystic-500/20 text-star-100 placeholder-star-200/30 focus:outline-none focus:border-mystic-400/60 transition-colors text-sm"
            />
          </div>
          <Button type="submit" variant="primary" size="md" isLoading={isLoading} className="w-full mt-1">
            {tab === "login" ? "Đăng nhập" : "Tạo tài khoản"}
          </Button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-mystic-500/20" />
          <span className="text-xs text-star-200/40">hoặc</span>
          <div className="flex-1 h-px bg-mystic-500/20" />
        </div>

        {/* Google OAuth */}
        <button
          onClick={handleGoogle}
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-lg border border-mystic-500/20 bg-cosmic-900/40 text-star-200 hover:bg-cosmic-700/50 transition-colors text-sm font-medium disabled:opacity-50"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Tiếp tục với Google
        </button>
      </div>
    </div>
  );
}
