"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_TABS = [
  {
    href: "/",
    label: "Danh Mục",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 9.75L12 3l9 6.75V21a.75.75 0 01-.75.75H15v-6.75h-6V21H3.75A.75.75 0 013 21V9.75z" />
      </svg>
    ),
  },
  {
    href: "/reading",
    label: "Tarot",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
        <rect x="4" y="2" width="10" height="16" rx="2" />
        <path strokeLinecap="round" d="M8 18h8a2 2 0 002-2V6" />
      </svg>
    ),
  },
  {
    href: "/numerology",
    label: "Số Học",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
        <circle cx="12" cy="12" r="9" />
        <text x="12" y="16" textAnchor="middle" fontSize="10" fill="currentColor" stroke="none" className="font-bold">7</text>
      </svg>
    ),
  },
  {
    href: "/tu-vi",
    label: "Tử Vi",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l1.5 4.5H18l-3.75 2.7 1.5 4.5L12 12l-3.75 2.7 1.5-4.5L6 7.5h4.5z" />
      </svg>
    ),
  },
  {
    href: "/history",
    label: "Lịch sử",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
        <circle cx="12" cy="12" r="9" />
        <path strokeLinecap="round" d="M12 7v5l3 3" />
      </svg>
    ),
  },
];

/** Mobile-only fixed bottom navigation bar with 4 tabs */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden backdrop-blur-md bg-cosmic-800/80 border-t border-mystic-500/20 safe-area-inset-bottom"
    >
      <div className="flex items-center justify-around h-16 px-2">
        {NAV_TABS.map(({ href, label, icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              prefetch={false}
              className={[
                "flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-colors min-w-0",
                isActive
                  ? "text-gold-400"
                  : "text-star-200/50 hover:text-star-200/80",
              ].join(" ")}
            >
              {icon}
              <span className="text-[10px] font-medium truncate">{label}</span>
              {isActive && (
                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-gold-400" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
