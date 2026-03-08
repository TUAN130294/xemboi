"use client";

import { useState } from 'react';
import type { Reading, SpreadType } from '@/types/reading';

/** Spread type icons mapping */
const SPREAD_ICONS: Record<SpreadType, string> = {
  one_card: '🃏',
  three_card: '🎴',
  yes_no: '⚖️',
  celtic_cross: '✨',
};

/** Spread type Vietnamese labels */
const SPREAD_LABELS: Record<SpreadType, string> = {
  one_card: '1 Lá',
  three_card: '3 Lá',
  yes_no: 'Có/Không',
  celtic_cross: 'Celtic Cross',
};

interface HistoryCardProps {
  reading: Reading;
  isBlurred?: boolean;
}

/** Expandable reading card with glassmorphism style */
export function HistoryCard({ reading, isBlurred = false }: HistoryCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [showFull, setShowFull] = useState(false);

  const questionSnippet = reading.question?.slice(0, 80) ?? 'Không có câu hỏi';
  const hasLongInterpretation = (reading.ai_interpretation?.length ?? 0) > 200;
  const interpretationPreview = reading.ai_interpretation?.slice(0, 200);

  return (
    <div
      className={`glass rounded-xl p-4 transition-all duration-300 cursor-pointer
        hover:border-mystic-400/40 ${isBlurred ? 'relative overflow-hidden' : ''}`}
      onClick={() => !isBlurred && setExpanded(!expanded)}
    >
      {/* Collapsed header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-star-100 text-sm truncate">{questionSnippet}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-star-200/50">
              {SPREAD_ICONS[reading.spread_type]} {SPREAD_LABELS[reading.spread_type]}
            </span>
          </div>
        </div>
        <span className="text-lg flex-shrink-0 mt-0.5">
          {expanded ? '▲' : '▼'}
        </span>
      </div>

      {/* Expanded content */}
      {expanded && (
        <div className="mt-4 space-y-3 border-t border-mystic-500/20 pt-3">
          <p className="text-star-100 text-sm">{reading.question}</p>

          <div>
            <p className="text-gold-400 text-xs font-semibold mb-1">Các lá bài</p>
            <div className="flex flex-wrap gap-1">
              {reading.cards_drawn.map((card, i) => (
                <span
                  key={i}
                  className="text-xs px-2 py-0.5 rounded-full bg-cosmic-700/60 text-star-200 border border-mystic-500/20"
                >
                  {card.position_label} {card.reversed ? '(ngược)' : ''}
                </span>
              ))}
            </div>
          </div>

          {reading.ai_interpretation && (
            <div>
              <p className="text-gold-400 text-xs font-semibold mb-1">Giải nghĩa</p>
              <p className="text-star-200/80 text-sm leading-relaxed">
                {showFull ? reading.ai_interpretation : interpretationPreview}
                {hasLongInterpretation && !showFull && '...'}
              </p>
              {hasLongInterpretation && (
                <button
                  onClick={(e) => { e.stopPropagation(); setShowFull(!showFull); }}
                  className="text-gold-400 text-xs mt-1 hover:text-gold-300 transition-colors"
                >
                  {showFull ? 'Thu gọn' : 'Xem thêm'}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Blur overlay for non-premium */}
      {isBlurred && (
        <div className="absolute inset-0 backdrop-blur-sm bg-cosmic-900/60 rounded-xl
          flex items-center justify-center">
          <span className="text-star-200/60 text-xs">🔒 Chỉ dành cho Premium</span>
        </div>
      )}
    </div>
  );
}
