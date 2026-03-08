import type { MachineDefinition } from './types';
import { createStateMachine } from './create-state-machine';
import type { TuViPhase } from '@/types/tuvi';

export type TuViEvent =
  | 'SUBMIT_INPUT'
  | 'CHART_READY'
  | 'START_INTERPRET'
  | 'API_ERROR'
  | 'INTERPRET_DONE'
  | 'RESET';

export interface TuViContext {
  readingId: string | null;
}

const definition: MachineDefinition<TuViPhase, TuViEvent, TuViContext> = {
  initial: 'input',
  states: {
    input: {
      on: {
        SUBMIT_INPUT: { target: 'generating' },
      },
    },
    generating: {
      on: {
        // Guard: readingId must be set (chart persisted) before showing chart_ready
        CHART_READY: { target: 'chart_ready', guard: (ctx) => ctx.readingId !== null },
        API_ERROR: { target: 'input' },
      },
    },
    chart_ready: {
      on: {
        // Guard: readingId required to initiate AI interpretation
        START_INTERPRET: { target: 'interpreting', guard: (ctx) => ctx.readingId !== null },
        RESET: { target: 'input' },
      },
    },
    interpreting: {
      on: {
        INTERPRET_DONE: { target: 'complete' },
      },
    },
    complete: {
      on: {
        RESET: { target: 'input' },
      },
    },
  },
};

export const tuviMachine = createStateMachine(definition);
