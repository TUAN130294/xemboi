import { create } from 'zustand';
import type { TuViChart, TuViPhase } from '@/types/tuvi';
import { tuviMachine, type TuViEvent } from '@/lib/state-machine/tuvi-machine';
import type { TuViContext } from '@/lib/state-machine/tuvi-machine';

interface TuViState {
  phase: TuViPhase;
  readingId: string | null;
  dateOfBirth: string;
  birthHourIndex: number;
  gender: 'male' | 'female';
  tuviMode: 'lifetime' | 'yearly';
  chartData: TuViChart | null;
  interpretation: string;

  /** Validated phase transition via state machine — prefer over setPhase */
  send: (event: TuViEvent) => boolean;
  /** @deprecated Use send() for validated transitions */
  setPhase: (phase: TuViPhase) => void;
  setReadingId: (id: string) => void;
  setInput: (dateOfBirth: string, birthHourIndex: number, gender: 'male' | 'female', tuviMode: 'lifetime' | 'yearly') => void;
  setChartData: (chart: TuViChart) => void;
  setInterpretation: (text: string) => void;
  reset: () => void;
}

const defaultState = {
  phase: 'input' as TuViPhase,
  readingId: null,
  dateOfBirth: '',
  birthHourIndex: 0,
  gender: 'male' as const,
  tuviMode: 'lifetime' as const,
  chartData: null,
  interpretation: '',
};

/** Zustand store for Tử Vi Đẩu Số reading session state */
export const useTuViStore = create<TuViState>((set, get) => ({
  ...defaultState,

  send: (event) => {
    const state = get();
    const ctx: TuViContext = { readingId: state.readingId };
    const result = tuviMachine.transition(state.phase, event, ctx);
    if (!result) return false;
    set({ phase: result.phase });
    return true;
  },

  setPhase: (phase) => {
    if (process.env.NODE_ENV === 'development') {
      console.warn('[TuViStore] setPhase() is deprecated — use send() for validated transitions');
    }
    set({ phase });
  },
  setReadingId: (readingId) => set({ readingId }),
  setInput: (dateOfBirth, birthHourIndex, gender, tuviMode) =>
    set({ dateOfBirth, birthHourIndex, gender, tuviMode }),
  setChartData: (chartData) => set({ chartData }),
  setInterpretation: (interpretation) => set({ interpretation }),
  reset: () => set({ ...defaultState }),
}));
