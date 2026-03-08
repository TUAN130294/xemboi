"use client";

import { useAuthStore } from "@/stores/auth-store";
import { useUiStore } from "@/stores/ui-store";
import { Button } from "@/components/ui/button";

/** Shows login button when logged out, user avatar/name when logged in */
export function AuthButton() {
  const { user, isLoading } = useAuthStore();
  const { openModal } = useUiStore();

  if (isLoading) {
    return (
      <div className="w-8 h-8 rounded-full bg-cosmic-700/50 animate-pulse" />
    );
  }

  if (!user) {
    return (
      <Button
        variant="secondary"
        size="sm"
        onClick={() => openModal("auth")}
        aria-label="Đăng nhập"
      >
        Đăng nhập
      </Button>
    );
  }

  const avatarUrl = user.user_metadata?.avatar_url as string | undefined;
  const displayName =
    (user.user_metadata?.full_name as string | undefined) ??
    user.email?.split("@")[0] ??
    "Người dùng";

  return (
    <button
      onClick={() => openModal("auth")}
      className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-cosmic-700/50 border border-mystic-500/20 hover:bg-cosmic-700 transition-colors"
      aria-label="Tài khoản của bạn"
    >
      {avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={avatarUrl}
          alt={displayName}
          className="w-6 h-6 rounded-full object-cover"
        />
      ) : (
        <div className="w-6 h-6 rounded-full bg-mystic-600 flex items-center justify-center text-xs font-bold text-star-100">
          {displayName[0].toUpperCase()}
        </div>
      )}
      <span className="hidden sm:block text-sm text-star-200 max-w-[100px] truncate">
        {displayName}
      </span>
    </button>
  );
}
