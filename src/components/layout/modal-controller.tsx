"use client";

import { useUiStore } from "@/stores/ui-store";
import { AuthModal } from "@/components/auth/auth-modal";

/**
 * Global modal controller — renders the correct modal based on ui-store activeModal.
 * Lives in layout.tsx so modals are available app-wide.
 */
export function ModalController() {
  const { activeModal } = useUiStore();

  if (activeModal === "auth") return <AuthModal />;

  return null;
}
