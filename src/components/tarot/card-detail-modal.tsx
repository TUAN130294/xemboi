"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { type Card } from '@/types/card';

interface CardDetailModalProps {
  card: Card;
  isReversed: boolean;
  positionLabel: string;
  onClose: () => void;
}

/** Glassmorphism modal showing full card meaning, keywords, and position context */
export function CardDetailModal({ card, isReversed, positionLabel, onClose }: CardDetailModalProps) {
  const meaning = isReversed ? card.meaning_reversed_vi : card.meaning_upright_vi;
  const keywords = isReversed ? card.keywords_vi : card.keywords_vi;

  return (
    <AnimatePresence>
      {/* Backdrop */}
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <div className="absolute inset-0" style={{ background: 'rgba(10,11,26,0.75)' }} />

        {/* Modal panel */}
        <motion.div
          className="glass-strong relative w-full max-w-md rounded-2xl p-6 shadow-2xl"
          initial={{ opacity: 0, scale: 0.92, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 16 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full transition-colors"
            style={{
              background: 'rgba(59,63,122,0.5)',
              color: 'var(--star-200)',
            }}
            aria-label="Đóng"
          >
            ✕
          </button>

          {/* Position label */}
          {positionLabel && (
            <p className="text-xs uppercase tracking-widest mb-1" style={{ color: 'var(--mystic-400)' }}>
              {positionLabel}
            </p>
          )}

          {/* Card image placeholder */}
          <div
            className="w-full h-36 rounded-xl mb-4 flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, var(--cosmic-700), var(--cosmic-600))',
              border: '1px solid rgba(212,168,83,0.3)',
            }}
          >
            <span style={{ color: 'var(--gold-400)', fontSize: '2rem' }}>✦</span>
          </div>

          {/* Card name */}
          <h2 className="font-serif text-xl mb-0.5" style={{ color: 'var(--gold-400)' }}>
            {card.name_vi}
          </h2>
          <p className="text-sm mb-1" style={{ color: 'var(--star-200)', opacity: 0.6 }}>
            {card.name_en}
          </p>

          {/* Reversed badge */}
          {isReversed && (
            <span
              className="inline-block text-xs px-2 py-0.5 rounded-full mb-3"
              style={{ background: 'rgba(220,38,38,0.7)', color: '#fff' }}
            >
              Ngược
            </span>
          )}

          {/* Meaning */}
          <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--star-200)' }}>
            {meaning}
          </p>

          {/* Keywords */}
          {keywords.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {keywords.map((kw) => (
                <span
                  key={kw}
                  className="text-xs px-2 py-0.5 rounded-full"
                  style={{
                    background: 'rgba(139,92,246,0.2)',
                    border: '1px solid rgba(139,92,246,0.35)',
                    color: 'var(--mystic-400)',
                  }}
                >
                  {kw}
                </span>
              ))}
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
