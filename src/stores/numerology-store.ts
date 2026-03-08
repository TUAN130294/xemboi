import { create } from 'zustand';
import type { NumerologyPhase, NumerologyNumbers } from '@/types/numerology';
import { numerologyMachine, type NumerologyEvent } from '@/lib/state-machine/numerology-machine';
import type { NumerologyContext } from '@/lib/state-machine/numerology-machine';

interface NumerologyState {
  phase: NumerologyPhase;
  readingId: string | null;
  fullName: string;
  dateOfBirth: string;
  numbers: NumerologyNumbers | null;
  interpretation: string;

  /** Validated phase transition via state machine — prefer over setPhase */
  send: (event: NumerologyEvent) => boolean;
  /** @deprecated Use send() for validated transitions */
  setPhase: (phase: NumerologyPhase) => void;
  setReadingId: (id: string) => void;
  setInput: (fullName: string, dateOfBirth: string) => void;
  setNumbers: (numbers: NumerologyNumbers) => void;
  setInterpretation: (interpretation: string) => void;
  reset: () => void;
}

const defaultState = {
  phase: 'input' as NumerologyPhase,
  readingId: null,
  fullName: '',
  dateOfBirth: '',
  numbers: null,
  interpretation: '',
};

/** Zustand store for numerology reading session state */
export const useNumerologyStore = create<NumerologyState>((set, get) => ({
  ...defaultState,

  send: (event) => {
    const state = get();
    const ctx: NumerologyContext = { readingId: state.readingId };
    const result = numerologyMachine.transition(state.phase, event, ctx);
    if (!result) return false;
    set({ phase: result.phase });
    return true;
  },

  setPhase: (phase) => {
    if (process.env.NODE_ENV === 'development') {
      console.warn('[NumerologyStore] setPhase() is deprecated — use send() for validated transitions');
    }
    set({ phase });
  },
  setReadingId: (readingId) => set({ readingId }),
  setInput: (fullName, dateOfBirth) => set({ fullName, dateOfBirth }),
  setNumbers: (numbers) => set({ numbers }),
  setInterpretation: (interpretation) => set({ interpretation }),
  reset: () => set({ ...defaultState }),
}));
