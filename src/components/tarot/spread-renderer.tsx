"use client";

import { type Card } from '@/types/card';
import { type DrawnCard, type SpreadType } from '@/types/reading';
import { SpreadOneCard } from './spread-one-card';
import { SpreadThreeCard } from './spread-three-card';
import { SpreadYesNo } from './spread-yes-no';
import { SpreadCelticCross } from './spread-celtic-cross';

interface SpreadRendererProps {
  spreadType: SpreadType;
  cards: DrawnCard[];
  cardData: Card[];
  onCardFlip: (index: number) => void;
  revealedCount: number;
}

/** Routes a spread_type to the correct layout component */
export function SpreadRenderer({
  spreadType,
  cards,
  cardData,
  onCardFlip,
  revealedCount,
}: SpreadRendererProps) {
  const sharedProps = { cards, cardData, onCardFlip, revealedCount };

  switch (spreadType) {
    case 'one_card':
      return <SpreadOneCard {...sharedProps} />;
    case 'three_card':
      return <SpreadThreeCard {...sharedProps} />;
    case 'yes_no':
      return <SpreadYesNo {...sharedProps} />;
    case 'celtic_cross':
      return <SpreadCelticCross {...sharedProps} />;
    default:
      return null;
  }
}
