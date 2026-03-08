import type { MachineDefinition, TransitionResult } from './types';

/** Creates a lightweight state machine from a definition */
export function createStateMachine<
  TPhase extends string,
  TEvent extends string,
  TContext,
>(definition: MachineDefinition<TPhase, TEvent, TContext>) {
  return {
    /** Attempt a transition. Returns new phase + context patch, or null if invalid. */
    transition(
      currentPhase: TPhase,
      event: TEvent,
      context: TContext,
    ): TransitionResult<TPhase, TContext> | null {
      const stateNode = definition.states[currentPhase];
      if (!stateNode) return null;

      const transitionDef = stateNode.on[event];
      if (!transitionDef) {
        if (process.env.NODE_ENV === 'development') {
          console.warn(`[SM] Invalid transition: "${currentPhase}" + "${event}"`);
        }
        return null;
      }

      if (transitionDef.guard && !transitionDef.guard(context)) {
        if (process.env.NODE_ENV === 'development') {
          console.warn(`[SM] Guard blocked: "${currentPhase}" + "${event}"`);
        }
        return null;
      }

      const patch = transitionDef.action?.(context) ?? ({} as Partial<TContext>);
      return { phase: transitionDef.target, patch };
    },

    /** Check if a transition is valid without executing it */
    canTransition(
      currentPhase: TPhase,
      event: TEvent,
      context: TContext,
    ): boolean {
      const stateNode = definition.states[currentPhase];
      if (!stateNode) return false;
      const transitionDef = stateNode.on[event];
      if (!transitionDef) return false;
      if (transitionDef.guard && !transitionDef.guard(context)) return false;
      return true;
    },
  };
}
