import { useState } from 'react';

/** Manages sequential card reveal state for tarot spreads */
export function useCardReveal(totalCards: number) {
  const [revealedCount, setRevealedCount] = useState(0);

  const revealNext = () =>
    setRevealedCount((prev) => Math.min(prev + 1, totalCards));

  const allRevealed = revealedCount >= totalCards;

  return { revealedCount, revealNext, allRevealed };
}
