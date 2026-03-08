"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUiStore } from "@/stores/ui-store";
import { AuthButton } from "@/components/auth/auth-button";

const NAV_LINKS = [
  { href: "/", label: "Danh Mục" },
  { href: "/reading", label: "Tarot" },
  { href: "/numerology", label: "Thần Số Học" },
  { href: "/tu-vi", label: "Tử Vi" },
  { href: "/history", label: "Lịch sử" },
  { href: "/journal", label: "Nhật ký" },
];

/** Site header with glassmorphism, desktop nav, mobile hamburger */
export function Header() {
  const pathname = usePathname();
  const { isMenuOpen, toggleMenu, closeModal } = useUiStore();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-cosmic-800/30 border-b border-mystic-500/20">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link
          href="/"
          className="font-serif text-2xl text-gold-400 tracking-wide hover:text-gold-300 transition-colors shrink-0"
          onClick={() => closeModal()}
        >
          Tarot VN
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              prefetch={false}
              className={[
                "px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                pathname === href
                  ? "text-gold-400 bg-gold-400/10"
                  : "text-star-200/70 hover:text-star-100 hover:bg-cosmic-700/50",
              ].join(" ")}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Right: auth + hamburger */}
        <div className="flex items-center gap-3">
          <AuthButton />
          {/* Hamburger — mobile only */}
          <button
            aria-label={isMenuOpen ? "Đóng menu" : "Mở menu"}
            onClick={toggleMenu}
            className="md:hidden flex flex-col gap-1.5 p-2 rounded-lg hover:bg-cosmic-700/50 transition-colors"
          >
            <span className={["block w-5 h-0.5 bg-star-200 transition-transform duration-200", isMenuOpen ? "translate-y-2 rotate-45" : ""].join(" ")} />
            <span className={["block w-5 h-0.5 bg-star-200 transition-opacity duration-200", isMenuOpen ? "opacity-0" : ""].join(" ")} />
            <span className={["block w-5 h-0.5 bg-star-200 transition-transform duration-200", isMenuOpen ? "-translate-y-2 -rotate-45" : ""].join(" ")} />
          </button>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-mystic-500/20 bg-cosmic-800/95 backdrop-blur-md">
          <nav className="flex flex-col px-4 py-3 gap-1">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                prefetch={false}
                onClick={toggleMenu}
                className={[
                  "px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                  pathname === href
                    ? "text-gold-400 bg-gold-400/10"
                    : "text-star-200/70 hover:text-star-100 hover:bg-cosmic-700/50",
                ].join(" ")}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
