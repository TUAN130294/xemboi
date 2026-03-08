"use client";

import { motion } from 'framer-motion';
import { type Card } from '@/types/card';
import { CardBack } from './card-back';
import { CardFront } from './card-front';

interface TarotCardProps {
  card: Card;
  isFlipped: boolean;
  isReversed: boolean;
  positionLabel: string;
  onFlip: () => void;
  delay?: number;
}

/** 3D flip tarot card — back face shown until flipped, then front reveals */
export function TarotCard({
  card,
  isFlipped,
  isReversed,
  positionLabel,
  onFlip,
  delay = 0,
}: TarotCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: 'easeOut' }}
      className="flex flex-col items-center gap-2"
    >
      {/* Perspective container */}
      <div
        className="relative cursor-pointer w-28 h-44 sm:w-36 sm:h-56 md:w-52 md:h-80 lg:w-64 lg:h-[26rem] flex-shrink-0"
        style={{ perspective: '1200px' }}
        onClick={!isFlipped ? onFlip : undefined}
        role="button"
        aria-label={isFlipped ? card.name_vi : `Lật bài: ${positionLabel}`}
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && !isFlipped && onFlip()}
      >
        {/* Inner rotating container */}
        <motion.div
          className="relative w-full h-full"
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Back face */}
          <div
            className="absolute inset-0"
            style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
          >
            <CardBack positionLabel={positionLabel} />
          </div>

          {/* Front face */}
          <div
            className="absolute inset-0"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
          >
            <CardFront card={card} isReversed={isReversed} />
          </div>
        </motion.div>
      </div>

      {/* Position label below card */}
      {positionLabel && (
        <p
          className="text-xs text-center max-w-[8rem] md:max-w-[11rem] leading-tight"
          style={{ color: 'var(--mystic-400)' }}
        >
          {positionLabel}
        </p>
      )}
    </motion.div>
  );
}
