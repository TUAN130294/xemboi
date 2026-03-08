import type { Metadata } from "next";
import { EB_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth/auth-provider";
import { CosmicBackground } from "@/components/layout/cosmic-background";
import { FogEffect } from "@/components/layout/fog-effect";
import { Header } from "@/components/layout/header";
import { BottomNav } from "@/components/layout/bottom-nav";
import { AuthModal } from "@/components/auth/auth-modal";
import { ModalController } from "@/components/layout/modal-controller";

const ebGaramond = EB_Garamond({
  variable: "--font-eb-garamond",
  subsets: ["latin", "vietnamese"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "vietnamese"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tarot VN — Trải Bài Tarot Tiếng Việt",
  description:
    "Ứng dụng đọc bài Tarot bằng tiếng Việt với AI. 4 kiểu trải bài, giải nghĩa chuyên sâu.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="dark" suppressHydrationWarning>
      <body
        className={`${ebGaramond.variable} ${inter.variable} antialiased bg-cosmic-900 text-foreground min-h-screen`}
        suppressHydrationWarning
      >
        <AuthProvider>
          {/* Fixed decorative background layers */}
          <CosmicBackground />
          <FogEffect />

          {/* Fixed navigation */}
          <Header />

          {/* Main content — padded for fixed header/bottom nav */}
          <main className="relative z-10 pt-16 pb-16 md:pb-0 min-h-screen">
            {children}
          </main>

          {/* Mobile bottom nav */}
          <BottomNav />

          {/* Global modal controller */}
          <ModalController />
        </AuthProvider>
      </body>
    </html>
  );
}
