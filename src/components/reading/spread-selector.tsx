"use client";

import { motion } from "framer-motion";
import { useReadingStore } from "@/stores/reading-store";
import { useReadingFlow } from "@/hooks/use-reading-flow";
import { SPREAD_CONFIGS } from "@/lib/tarot/spreads";
import type { SpreadType } from "@/types/reading";
import { useState } from "react";

// More mystical and thematic icons for each spread
const SPREAD_ICONS: Record<SpreadType, React.ReactNode> = {
  one_card: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-10 h-10">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18M3 12h18" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  three_card: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-10 h-10">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 12a8 8 0 0116 0M4 12a8 8 0 0016 0" />
      <circle cx="12" cy="12" r="8" strokeDasharray="4 4" />
      <circle cx="6" cy="12" r="2" fill="currentColor" />
      <circle cx="12" cy="12" r="2" fill="currentColor" />
      <circle cx="18" cy="12" r="2" fill="currentColor" />
    </svg>
  ),
  yes_no: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-10 h-10">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2L2 22h20L12 2z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v8M12 18h.01" />
    </svg>
  ),
  celtic_cross: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-10 h-10">
      <circle cx="12" cy="12" r="7" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 2v20M2 12h20" />
      <circle cx="12" cy="12" r="10" strokeDasharray="2 4" />
    </svg>
  ),
};

export function SpreadSelector() {
  const { setSpread } = useReadingStore();
  const { startReading } = useReadingFlow();

  const handleSelect = async (type: SpreadType, isPremium: boolean) => {
    if (isPremium) return;
    setSpread(type);
    useReadingStore.getState().setSpread(type);
    await startReading();
  };

  return (
    <div className="flex flex-col items-center gap-8 w-full max-w-4xl mx-auto px-4 py-8 relative z-10">
      <motion.div
        className="text-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <span className="inline-block text-3xl mb-3" style={{ filter: "drop-shadow(0 0 10px var(--mystic-400))" }}>
          ⊹
        </span>
        <h2 className="font-serif text-3xl md:text-4xl mb-3" style={{ color: "var(--gold-400)", textShadow: "0 2px 20px rgba(212,168,83,0.3)" }}>
          Nghi Thức Trải Bài
        </h2>
        <p className="text-[15px] font-medium tracking-wide max-w-lg mx-auto" style={{ color: "var(--star-200)", opacity: 0.8 }}>
          Mỗi cấu trúc trải bài là một chiếc chìa khóa khác nhau để mở khóa những luồng năng lượng từ câu hỏi của bạn.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
        {(Object.entries(SPREAD_CONFIGS) as [SpreadType, typeof SPREAD_CONFIGS[SpreadType]][]).map(
          ([type, config], idx) => (
            <SpreadCard
              key={type}
              spreadType={type}
              config={config}
              icon={SPREAD_ICONS[type]}
              onSelect={handleSelect}
              index={idx}
            />
          )
        )}
      </div>
    </div>
  );
}

interface SpreadCardProps {
  spreadType: SpreadType;
  config: { name_vi: string; card_count: number; description: string; premium: boolean };
  icon: React.ReactNode;
  onSelect: (type: SpreadType, isPremium: boolean) => void;
  index: number;
}

function SpreadCard({ spreadType, config, icon, onSelect, index }: SpreadCardProps) {
  const { premium } = config;
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.1 + index * 0.1 }}
    >
      <motion.div
        whileHover={!premium ? { scale: 1.02, translateY: -5 } : {}}
        whileTap={!premium ? { scale: 0.98 } : {}}
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        onClick={() => onSelect(spreadType, premium)}
        className={[
          "relative w-full h-full rounded-[1.5rem] p-6 flex flex-col items-center text-center transition-all duration-500 overflow-hidden",
          premium ? "opacity-60 cursor-not-allowed grayscale-[0.5]" : "cursor-pointer",
        ].join(" ")}
        style={{
          background: "linear-gradient(180deg, rgba(18,19,46,0.6), rgba(10,11,26,0.8))",
          border: isHovered && !premium ? "1px solid rgba(212,168,83,0.5)" : "1px solid rgba(139,92,246,0.2)",
          backdropFilter: "blur(12px)",
          boxShadow: isHovered && !premium
            ? "0 10px 40px rgba(0,0,0,0.5), inset 0 0 20px rgba(212,168,83,0.15)"
            : "0 4px 20px rgba(0,0,0,0.3)",
        }}
      >
        {/* Glow overlay */}
        {isHovered && !premium && (
          <div
            className="absolute inset-0 opacity-100 transition-opacity duration-700 pointer-events-none"
            style={{
              background: "radial-gradient(circle at center, rgba(139,92,246,0.1) 0%, transparent 70%)"
            }}
          />
        )}

        {/* Icon area */}
        <div
          className="w-20 h-20 rounded-full mb-5 flex items-center justify-center relative transition-transform duration-700"
          style={{
            background: "rgba(10,11,26,0.8)",
            border: `1px solid ${premium ? "rgba(255,255,255,0.1)" : isHovered ? "rgba(212,168,83,0.5)" : "rgba(139,92,246,0.4)"}`,
            color: premium ? "var(--star-200)" : isHovered ? "var(--gold-400)" : "var(--mystic-400)",
            boxShadow: isHovered && !premium ? "0 0 20px rgba(212,168,83,0.3), inset 0 0 15px rgba(212,168,83,0.2)" : "inset 0 0 10px rgba(139,92,246,0.1)",
            transform: isHovered && !premium ? "rotate(10deg) scale(1.1)" : "rotate(0deg) scale(1)"
          }}
        >
          {icon}
        </div>

        {/* Name + badge */}
        <div className="flex items-center justify-center gap-2 mb-2 w-full">
          <h3 className="font-serif text-xl font-bold tracking-tight" style={{ color: "var(--star-100)" }}>
            {config.name_vi}
          </h3>
          {premium && (
            <span
              className="text-xs px-2 py-0.5 rounded-full flex items-center gap-1"
              style={{ background: "rgba(212,168,83,0.15)", border: "1px solid rgba(212,168,83,0.3)", color: "var(--gold-400)" }}
            >
              🔒 Thần Bí
            </span>
          )}
        </div>

        {/* Card count */}
        <div className="flex items-center gap-1.5 mb-3 opacity-80" style={{ color: "var(--mystic-400)" }}>
          <span className="text-[10px] w-1.5 h-1.5 rounded-full bg-current" />
          <p className="text-xs font-medium tracking-widest uppercase">
            {config.card_count} Lá Bài
          </p>
          <span className="text-[10px] w-1.5 h-1.5 rounded-full bg-current" />
        </div>

        {/* Description */}
        <p className="text-sm leading-relaxed flex-1" style={{ color: "var(--star-200)", opacity: 0.7 }}>
          {config.description}
        </p>

        {/* Floating border line at bottom */}
        {!premium && (
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-[2px] opacity-0 group-hover:opacity-100 transition-all duration-500"
            style={{
              width: isHovered ? '40%' : '0%',
              opacity: isHovered ? 1 : 0,
              background: "linear-gradient(90deg, transparent, var(--gold-400), transparent)",
              boxShadow: "0 0 10px var(--gold-400)"
            }}
          />
        )}
      </motion.div>
    </motion.div>
  );
}
