"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { type Card } from '@/types/card';
import { type DrawnCard } from '@/types/reading';
import { TarotCard } from './tarot-card';

interface SpreadYesNoProps {
  cards: DrawnCard[];
  cardData: Card[];
  onCardFlip: (index: number) => void;
  revealedCount: number;
}

/** Yes/No spread — single card with animated verdict banner after reveal */
export function SpreadYesNo({ cards, cardData, onCardFlip, revealedCount }: SpreadYesNoProps) {
  const drawn = cards[0];
  const card = drawn ? cardData.find((c) => c.id === drawn.card_id) : undefined;

  if (!drawn || !card) return null;

  const isRevealed = revealedCount > 0;
  const isYes = isRevealed && !drawn.reversed;

  return (
    <div className="flex flex-col items-center gap-6 py-8">
      <TarotCard
        card={card}
        isFlipped={isRevealed}
        isReversed={drawn.reversed}
        positionLabel={drawn.position_label}
        onFlip={() => onCardFlip(0)}
        delay={0}
      />

      <AnimatePresence>
        {isRevealed && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="px-8 py-3 rounded-2xl text-xl font-bold tracking-wide shadow-lg"
            style={
              isYes
                ? {
                    background: 'rgba(22,163,74,0.85)',
                    border: '1px solid rgba(34,197,94,0.6)',
                    color: '#fff',
                    boxShadow: '0 0 20px rgba(22,163,74,0.4)',
                  }
                : {
                    background: 'rgba(220,38,38,0.85)',
                    border: '1px solid rgba(248,113,113,0.6)',
                    color: '#fff',
                    boxShadow: '0 0 20px rgba(220,38,38,0.4)',
                  }
            }
          >
            {isYes ? 'Có ✓' : 'Không ✗'}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
