/** Reading-related types for tarot spread sessions */

export type SpreadType = 'one_card' | 'three_card' | 'yes_no' | 'celtic_cross';

/** A position within a tarot spread layout */
export interface SpreadPosition {
  index: number;
  label_vi: string;
  label_en: string;
}

/** A single card drawn for a reading position */
export interface DrawnCard {
  card_id: number;
  position: number;
  reversed: boolean;
  position_label: string;
}

/** A complete tarot reading session */
export interface Reading {
  id: string;
  user_id: string;
  spread_type: SpreadType;
  question: string;
  cards_drawn: DrawnCard[];
  ai_interpretation?: string;
  created_at: string;
}
