import type { MachineDefinition } from './types';
import { createStateMachine } from './create-state-machine';
import type { NumerologyPhase } from '@/types/numerology';

export type NumerologyEvent =
  | 'SUBMIT_INPUT'
  | 'CALC_DONE'
  | 'API_ERROR'
  | 'INTERPRET_DONE'
  | 'RESET';

export interface NumerologyContext {
  readingId: string | null;
}

const definition: MachineDefinition<NumerologyPhase, NumerologyEvent, NumerologyContext> = {
  initial: 'input',
  states: {
    input: {
      on: {
        SUBMIT_INPUT: { target: 'calculating' },
      },
    },
    calculating: {
      on: {
        // Guard: readingId must be set before moving to interpretation
        CALC_DONE: { target: 'interpreting', guard: (ctx) => ctx.readingId !== null },
        API_ERROR: { target: 'input' },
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

export const numerologyMachine = createStateMachine(definition);
