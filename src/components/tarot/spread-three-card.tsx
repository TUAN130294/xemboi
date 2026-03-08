"use client";

import { type Card } from '@/types/card';
import { type DrawnCard } from '@/types/reading';
import { TarotCard } from './tarot-card';

interface SpreadThreeCardProps {
  cards: DrawnCard[];
  cardData: Card[];
  onCardFlip: (index: number) => void;
  revealedCount: number;
}

const DEFAULT_LABELS = ['Quá khứ', 'Hiện tại', 'Tương lai'];

/** Three-card horizontal row layout: Past | Present | Future */
export function SpreadThreeCard({
  cards,
  cardData,
  onCardFlip,
  revealedCount,
}: SpreadThreeCardProps) {
  return (
    <div className="flex flex-col items-center gap-4 py-6">
      <div className="flex flex-row items-end justify-center gap-3 md:gap-6">
        {cards.slice(0, 3).map((drawn, i) => {
          const card = cardData.find((c) => c.id === drawn.card_id);
          if (!card) return null;
          const label = drawn.position_label || DEFAULT_LABELS[i] || `Vị trí ${i + 1}`;
          return (
            <div key={i} className="flex flex-col items-center gap-1">
              <TarotCard
                card={card}
                isFlipped={revealedCount > i}
                isReversed={drawn.reversed}
                positionLabel=""
                onFlip={() => onCardFlip(i)}
                delay={i * 0.15}
              />
              <span
                className="text-xs font-medium mt-1"
                style={{ color: 'var(--mystic-400)' }}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
