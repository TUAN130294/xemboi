import { create } from "zustand";
import type { SpreadType, DrawnCard } from "@/types/reading";
import type { Card } from "@/types/card";
import { readingMachine, type ReadingEvent } from "@/lib/state-machine/reading-machine";

export type ReadingPhase =
  | "idle"
  | "question"
  | "spread"
  | "selecting"
  | "manifesting"
  | "revealing"
  | "interpreting"
  | "complete";

interface ReadingState {
  /** Current phase of the reading flow */
  phase: ReadingPhase;
  /** Persisted reading ID returned from /api/reading */
  readingId: string | null;
  spreadType: SpreadType | null;
  question: string;
  drawnCards: DrawnCard[];
  /** Full card details fetched alongside drawnCards */
  cardData: Card[];
  interpretation: string;

  /** Validated phase transition via state machine — prefer over setPhase */
  send: (event: ReadingEvent) => boolean;
  /** @deprecated Use send() for validated transitions */
  setPhase: (phase: ReadingPhase) => void;
  setReadingId: (id: string) => void;
  setSpread: (spread: SpreadType) => void;
  setQuestion: (question: string) => void;
  setCards: (cards: DrawnCard[]) => void;
  setCardData: (cards: Card[]) => void;
  setInterpretation: (interpretation: string) => void;
  reset: () => void;
}

const defaultState = {
  phase: "idle" as ReadingPhase,
  readingId: null,
  spreadType: null,
  question: "",
  drawnCards: [],
  cardData: [],
  interpretation: "",
};

/** Zustand store for tarot reading session state */
export const useReadingStore = create<ReadingState>((set, get) => ({
  ...defaultState,

  send: (event) => {
    const state = get();
    const result = readingMachine.transition(state.phase, event, {
      question: state.question,
      spreadType: state.spreadType,
      readingId: state.readingId,
    });
    if (!result) return false;
    set({ phase: result.phase });
    return true;
  },

  setPhase: (phase) => {
    if (process.env.NODE_ENV === "development") {
      console.warn("[ReadingStore] setPhase() is deprecated — use send() for validated transitions");
    }
    set({ phase });
  },
  setReadingId: (readingId) => set({ readingId }),
  setSpread: (spreadType) => set({ spreadType }),
  setQuestion: (question) => set({ question }),
  setCards: (drawnCards) => set({ drawnCards }),
  setCardData: (cardData) => set({ cardData }),
  setInterpretation: (interpretation) => set({ interpretation }),

  reset: () => set({ ...defaultState }),
}));
