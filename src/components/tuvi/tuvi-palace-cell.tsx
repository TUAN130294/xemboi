'use client';

import type { TuViPalace } from '@/types/tuvi';
import { motion } from 'framer-motion';

interface TuViPalaceCellProps {
  palace: TuViPalace;
  index?: number;
}

/** Single palace cell for the Tử Vi 4×4 grid - Mystical styling */
export function TuViPalaceCell({ palace, index = 0 }: TuViPalaceCellProps) {
  const isSpecial = palace.isSoulPalace || palace.isBodyPalace;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      whileHover={{ scale: 1.05, zIndex: 10 }}
      className="flex flex-col p-3 h-full min-h-[120px] rounded-xl overflow-hidden relative cursor-pointer group"
      style={{
        background: isSpecial
          ? 'linear-gradient(135deg, rgba(212,168,83,0.15) 0%, rgba(139,92,246,0.1) 100%)'
          : 'rgba(18,19,46,0.6)',
        border: `1px solid ${isSpecial ? 'rgba(212,175,55,0.5)' : 'rgba(139,92,246,0.2)'}`,
        backdropFilter: 'blur(8px)',
        boxShadow: isSpecial ? '0 4px 15px rgba(212,168,83,0.1)' : 'none',
      }}
    >
      {/* Glow Hover Effect */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ background: isSpecial ? "radial-gradient(circle at center, rgba(212,168,83,0.2) 0%, transparent 70%)" : "radial-gradient(circle at center, rgba(139,92,246,0.2) 0%, transparent 70%)" }}
      />

      {/* Palace Header */}
      <div className="flex items-center justify-between mb-2 relative z-10 border-b pb-1.5" style={{ borderColor: isSpecial ? 'rgba(212,168,83,0.3)' : 'rgba(139,92,246,0.2)' }}>
        <span
          className="text-sm font-serif font-bold uppercase tracking-wider"
          style={{ color: isSpecial ? 'var(--gold-400)' : 'var(--star-100)', textShadow: isSpecial ? '0 0 10px rgba(212,168,83,0.5)' : 'none' }}
        >
          {palace.name}
        </span>
        <div className="flex gap-1">
          {palace.isSoulPalace && (
            <span
              className="text-[10px] px-1.5 py-0.5 rounded-sm uppercase tracking-widest font-bold"
              style={{
                background: 'rgba(212,175,55,0.2)',
                border: '1px solid rgba(212,175,55,0.4)',
                color: 'var(--gold-400)',
              }}
            >
              Mệnh
            </span>
          )}
          {palace.isBodyPalace && !palace.isSoulPalace && (
            <span
              className="text-[10px] px-1.5 py-0.5 rounded-sm uppercase tracking-widest font-bold"
              style={{
                background: 'rgba(56,189,248,0.2)',
                border: '1px solid rgba(56,189,248,0.4)',
                color: '#38bdf8',
              }}
            >
              Thân
            </span>
          )}
        </div>
      </div>

      {/* Major stars */}
      <div className="flex flex-col gap-1 relative z-10">
        {palace.majorStars.map((s, i) => (
          <span
            key={i}
            className="text-[13px] font-bold leading-tight flex items-baseline"
            style={{ color: 'var(--gold-400)' }}
          >
            {s.name}
            {s.brightness && (
              <span className="ml-1 opacity-70 text-[10px] font-semibold tracking-widest" style={{ color: 'var(--mystic-300)' }}>
                {s.brightness}
              </span>
            )}
          </span>
        ))}
        {palace.majorStars.length === 0 && (
          <span className="text-[10px] italic opacity-50 mt-1" style={{ color: 'var(--star-200)' }}>
            Vô Chính Diệu
          </span>
        )}
      </div>

      {/* Minor stars - styled more compactly */}
      <div className="mt-auto pt-3 grid grid-cols-2 gap-x-1 gap-y-1 relative z-10">
        {palace.minorStars.slice(0, 6).map((s, i) => (
          <span
            key={i}
            className="text-[10px] sm:text-[11px] leading-tight truncate"
            style={{ color: 'var(--star-200)', opacity: 0.8 }}
          >
            • {s.name}
          </span>
        ))}
        {palace.minorStars.length > 6 && (
          <span className="text-[10px] text-mystic-400 italic col-span-2 mt-1">+ {palace.minorStars.length - 6} sao</span>
        )}
      </div>
    </motion.div>
  );
}
