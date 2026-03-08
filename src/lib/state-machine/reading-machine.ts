import type { MachineDefinition } from './types';
import { createStateMachine } from './create-state-machine';
import type { ReadingPhase } from '@/stores/reading-store';

export type ReadingEvent =
  | 'START'
  | 'SUBMIT_QUESTION'
  | 'SELECT_SPREAD'
  | 'SUBMIT_SELECTION'
  | 'CARDS_READY'
  | 'API_ERROR'
  | 'START_INTERPRET'
  | 'INTERPRET_DONE'
  | 'RESET';

export interface ReadingContext {
  question: string;
  spreadType: string | null;
  readingId: string | null;
}

const definition: MachineDefinition<ReadingPhase, ReadingEvent, ReadingContext> = {
  initial: 'idle',
  states: {
    idle: {
      on: {
        START: { target: 'question' },
      },
    },
    question: {
      on: {
        SUBMIT_QUESTION: {
          target: 'spread',
          guard: (ctx) => ctx.question.length > 3,
        },
        RESET: { target: 'idle' },
      },
    },
    spread: {
      on: {
        SELECT_SPREAD: {
          target: 'selecting',
          guard: (ctx) => ctx.spreadType !== null,
        },
        RESET: { target: 'idle' },
      },
    },
    selecting: {
      on: {
        SUBMIT_SELECTION: { target: 'manifesting' },
        RESET: { target: 'idle' },
      },
    },
    manifesting: {
      on: {
        CARDS_READY: { target: 'revealing' },
        API_ERROR: { target: 'spread' },
      },
    },
    revealing: {
      on: {
        START_INTERPRET: {
          target: 'interpreting',
          guard: (ctx) => ctx.readingId !== null,
        },
        RESET: { target: 'idle' },
      },
    },
    interpreting: {
      on: {
        INTERPRET_DONE: { target: 'complete' },
      },
    },
    complete: {
      on: {
        RESET: { target: 'idle' },
      },
    },
  },
};

export const readingMachine = createStateMachine(definition);
