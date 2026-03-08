/** AI interpretation response types for SSE streaming */

export interface SSEToken {
  token: string;
}

export interface SSEDone {
  done: true;
  reading_id: string;
}

export type SSEMessage = SSEToken | SSEDone;

/** Card data enriched with position context for AI prompting */
export interface CardWithPosition {
  card_id: number;
  name_vi: string;
  meaning_upright_vi: string;
  meaning_reversed_vi: string;
  reversed: boolean;
  position_label: string;
}
