import { shuffle } from './shuffle';
import { SPREAD_POSITIONS } from './spreads';
import type { DrawnCard, SpreadType } from '@/types/reading';

/** Draw and assign cards to spread positions with random reversal */
export function drawCards(cardIds: number[], spreadType: SpreadType, selectedIndices?: number[]): DrawnCard[] {
  const positions = SPREAD_POSITIONS[spreadType];
  const shuffled = shuffle(cardIds);
  const randomBytes = new Uint8Array(positions.length);
  crypto.getRandomValues(randomBytes);

  return positions.map((pos, i) => {
    // If user selected visual indices, pull those specific cards from the shuffled deck.
    // Fallback to sequential drawn cards if indices are missing or invalid.
    const deckIndex = selectedIndices && selectedIndices[i] !== undefined && selectedIndices[i] < shuffled.length
      ? selectedIndices[i]
      : i;

    return {
      card_id: shuffled[deckIndex],
      position: pos.index,
      reversed: randomBytes[i] > 127, // ~50% chance of reversal
      position_label: pos.label_vi,
    };
  });
}
