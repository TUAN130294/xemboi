export interface NumerologyNumbers {
  mode?: 'single' | 'couple' | 'naming';
  // ── Core Idenity ────────────────────────────────────
  lifePathNumber: number;
  destinyNumber: number;
  soulUrgeNumber: number;
  personalityNumber: number;

  // ── Year Energy ──────────────────────────────────────
  personalYearNumber: number;
  worldYearNumber: number;

  // ── Advanced (raw sums for karmic debt) ─────────────
  lifePathRaw: number;
  destinyRaw: number;

  // ── Derived / Relational ─────────────────────────────
  maturityNumber: number;
  bridgeNumber: number;     // |Life Path − Destiny|
  hiddenPassionNumber: number; // Most frequent letter value in name
  rationalThoughtNumber: number; // birth month+day (unreduced)

  // ── Karmic Lessons (1-9 missing from name) ───────────
  karmicLessons: number[];

  // ── Inclusion Table (frequency of each digit 1-9 in name) ───────────────
  /** Maps digit 1-9 to how many letters in the name carry that value.
   *  Reveals personality intensity: high counts = dominant trait, 0 = karmic lesson. */
  inclusionTable: Record<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9, number>;

  // ── Life Cycles (3 major periods) ───────────────────
  lifeCycle1: number;
  lifeCycle2: number;
  lifeCycle3: number;

  // ── Pinnacles (4 peak periods) ───────────────────────
  pinnacle1: number;
  pinnacle2: number;
  pinnacle3: number;
  pinnacle4: number;

  // ── Pinnacle transition ages ─────────────────────────
  pinnacle1End: number;
  pinnacle2End: number;
  pinnacle3End: number;

  // ── Challenges (4 life challenges) ──────────────────
  challenge1: number;
  challenge2: number;
  challenge3: number; // main challenge
  challenge4: number;
}

export interface NumerologyReading extends NumerologyNumbers {
  id: string;
  fullName: string;
  dateOfBirth: string; // YYYY-MM-DD
  calculationResult: NumerologyNumbers;
  aiInterpretation?: string;
  createdAt: string;
}

export type NumerologyPhase = 'input' | 'calculating' | 'interpreting' | 'complete';
