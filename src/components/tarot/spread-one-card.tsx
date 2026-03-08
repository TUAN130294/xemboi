"use client";

import { type Card } from '@/types/card';
import { type DrawnCard } from '@/types/reading';
import { TarotCard } from './tarot-card';

interface SpreadOneCardProps {
  cards: DrawnCard[];
  cardData: Card[];
  onCardFlip: (index: number) => void;
  revealedCount: number;
}

/** Single card centered layout for one-card spreads */
export function SpreadOneCard({ cards, cardData, onCardFlip, revealedCount }: SpreadOneCardProps) {
  const drawn = cards[0];
  const card = drawn ? cardData.find((c) => c.id === drawn.card_id) : undefined;

  if (!drawn || !card) return null;

  return (
    <div className="flex items-center justify-center py-8">
      <TarotCard
        card={card}
        isFlipped={revealedCount > 0}
        isReversed={drawn.reversed}
        positionLabel={drawn.position_label}
        onFlip={() => onCardFlip(0)}
        delay={0}
      />
    </div>
  );
}
