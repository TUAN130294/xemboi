/** Guard function — returns true to allow transition */
export type Guard<TContext> = (context: TContext) => boolean;

/**
 * Action function — returns partial context to merge after transition.
 * EXCEPTION-ONLY: Use actions sparingly for atomic context updates tied to a
 * transition (e.g. clearing transient state). Primary data flow should use
 * dedicated store setters; action is not a substitute for proper state management.
 */
export type TransitionAction<TContext> = (context: TContext) => Partial<TContext>;

/** Single transition definition */
export interface TransitionDef<TPhase extends string, TContext> {
  target: TPhase;
  guard?: Guard<TContext>;
  action?: TransitionAction<TContext>;
}

/** Full machine definition with states and transitions */
export interface MachineDefinition<
  TPhase extends string,
  TEvent extends string,
  TContext,
> {
  initial: TPhase;
  states: Record<TPhase, {
    on: Partial<Record<TEvent, TransitionDef<TPhase, TContext>>>;
  }>;
}

/** Result of a successful transition */
export interface TransitionResult<TPhase extends string, TContext> {
  phase: TPhase;
  /** Context patch from action — exception-only; prefer store setters for data flow */
  patch: Partial<TContext>;
}
