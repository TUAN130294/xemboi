import type { NumerologyNumbers } from '@/types/numerology';

/** Pythagorean letter-to-number map */
const LETTER_VALUES: Record<string, number> = {
  a: 1, b: 2, c: 3, d: 4, e: 5, f: 6, g: 7, h: 8, i: 9,
  j: 1, k: 2, l: 3, m: 4, n: 5, o: 6, p: 7, q: 8, r: 9,
  s: 1, t: 2, u: 3, v: 4, w: 5, x: 6, y: 7, z: 8,
};
const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);
const MASTER_NUMBERS = new Set([11, 22, 33]);
export const KARMIC_DEBT_NUMBERS = new Set([13, 14, 16, 19]);

function normalizeVietnamese(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .toLowerCase();
}

function sumDigits(n: number): number {
  return String(Math.abs(n)).split('').reduce((a, d) => a + Number(d), 0);
}

export function reduceToSingle(n: number): number {
  let cur = n;
  while (cur > 9 && !MASTER_NUMBERS.has(cur)) cur = sumDigits(cur);
  return cur;
}

// ── Core calculations ─────────────────────────────────────────────────────────

function lifePathWithRaw(dob: string) {
  const [y, m, d] = dob.split('-');
  const day = reduceToSingle(parseInt(d, 10));
  const month = reduceToSingle(parseInt(m, 10));
  const year = reduceToSingle(String(parseInt(y, 10)).split('').reduce((a, c) => a + Number(c), 0));
  // lifePathRaw: full digit sum of DD+MM+YYYY before any component reduction
  // Used for Karmic Debt detection (13/14/16/19 must be found in the unreduced total)
  const ddStr = String(parseInt(d, 10)).padStart(2, '0');
  const mmStr = String(parseInt(m, 10)).padStart(2, '0');
  const yyyyStr = String(parseInt(y, 10));
  const raw = (ddStr + mmStr + yyyyStr).split('').reduce((a, c) => a + Number(c), 0);
  return { value: reduceToSingle(day + month + year), raw };
}

function destinyWithRaw(name: string) {
  const n = normalizeVietnamese(name);
  const total = n.split('').reduce((a, c) => a + (LETTER_VALUES[c] ?? 0), 0);
  return { value: reduceToSingle(total), raw: total };
}

function soulUrge(name: string): number {
  const n = normalizeVietnamese(name);
  const total = n.split('').filter(c => VOWELS.has(c)).reduce((a, c) => a + (LETTER_VALUES[c] ?? 0), 0);
  return reduceToSingle(total || 1);
}

function personality(name: string): number {
  const n = normalizeVietnamese(name);
  const total = n.split('').filter(c => LETTER_VALUES[c] && !VOWELS.has(c)).reduce((a, c) => a + (LETTER_VALUES[c] ?? 0), 0);
  return reduceToSingle(total || 1);
}

function personalYear(dob: string, year: number): number {
  const [, m, d] = dob.split('-');
  return reduceToSingle(sumDigits(parseInt(d, 10)) + sumDigits(parseInt(m, 10)) + sumDigits(year));
}

function worldYear(year: number): number {
  return reduceToSingle(sumDigits(year));
}

// ── Advanced calculations ─────────────────────────────────────────────────────

/** Karmic Lessons: digit values 1-9 missing from the name */
function karmicLessons(name: string): number[] {
  const n = normalizeVietnamese(name);
  const present = new Set(n.split('').map(c => LETTER_VALUES[c]).filter(Boolean));
  return [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(v => !present.has(v));
}

/**
 * Inclusion Table: count how many letters in the name map to each digit 1-9.
 * High count = strong trait intensity; 0 = karmic lesson (also in karmicLessons).
 */
export function computeInclusionTable(
  name: string,
): Record<1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9, number> {
  const n = normalizeVietnamese(name);
  const table = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 } as Record<
    1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9,
    number
  >;
  for (const c of n) {
    const v = LETTER_VALUES[c] as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | undefined;
    if (v) table[v]++;
  }
  return table;
}

/** Hidden Passion: the digit value(s) that appear MOST frequently in the name */
function hiddenPassion(name: string): number {
  const n = normalizeVietnamese(name);
  const freq: Record<number, number> = {};
  for (const c of n) {
    const v = LETTER_VALUES[c];
    if (v) freq[v] = (freq[v] ?? 0) + 1;
  }
  let max = 0, passion = 1;
  for (const [k, cnt] of Object.entries(freq)) {
    if (cnt > max) { max = cnt; passion = Number(k); }
  }
  return passion;
}

/** Bridge Number: absolute difference between Life Path and Destiny */
function bridge(lp: number, dest: number): number {
  return Math.abs(lp - dest);
}

/** Rational Thought Number: birth month + day (reduce but keep master) */
function rationalThought(dob: string): number {
  const [, m, d] = dob.split('-');
  return reduceToSingle(parseInt(m, 10) + parseInt(d, 10));
}

/**
 * Pinnacles:
 *  P1 = day + month
 *  P2 = day + year
 *  P3 = P1 + P2
 *  P4 = month + year
 * Each reduced to single / master.
 * Transition ages: 36-LP, +9, +9 (4th continues)
 */
function pinnacles(dob: string, lp: number) {
  const [y, m, d] = dob.split('-');
  const dayR = reduceToSingle(parseInt(d, 10));
  const monthR = reduceToSingle(parseInt(m, 10));
  const yearR = reduceToSingle(String(parseInt(y, 10)).split('').reduce((a, c) => a + Number(c), 0));
  const p1 = reduceToSingle(dayR + monthR);
  const p2 = reduceToSingle(dayR + yearR);
  const p3 = reduceToSingle(p1 + p2);
  const p4 = reduceToSingle(monthR + yearR);
  const t1 = 36 - lp;
  return { p1, p2, p3, p4, t1, t2: t1 + 9, t3: t1 + 18 };
}

/**
 * Challenges:
 *  C1 = |day - month|
 *  C2 = |day - year|
 *  C3 = |C1 - C2|  (main challenge)
 *  C4 = |month - year|
 * Challenges are NOT reduced — they stay 0-9.
 */
function challenges(dob: string) {
  const [y, m, d] = dob.split('-');
  const dayR = reduceToSingle(parseInt(d, 10));
  const monthR = reduceToSingle(parseInt(m, 10));
  const yearR = reduceToSingle(String(parseInt(y, 10)).split('').reduce((a, c) => a + Number(c), 0));
  const c1 = Math.abs(dayR - monthR);
  const c2 = Math.abs(dayR - yearR);
  const c3 = Math.abs(c1 - c2);
  const c4 = Math.abs(monthR - yearR);
  return { c1, c2, c3, c4 };
}

/**
 * Life Cycles (3 major periods):
 *  Period 1: Month of birth (lasts until 36-LP)
 *  Period 2: Day of birth   (next 27 years)
 *  Period 3: Year of birth  (remains)
 * Each reduced.
 */
function lifeCycles(dob: string) {
  const [y, m, d] = dob.split('-');
  const lc1 = reduceToSingle(parseInt(m, 10));
  const lc2 = reduceToSingle(parseInt(d, 10));
  const lc3 = reduceToSingle(String(parseInt(y, 10)).split('').reduce((a, c) => a + Number(c), 0));
  return { lc1, lc2, lc3 };
}

// ── Master calculator ─────────────────────────────────────────────────────────

export function calculateNumerology(fullName: string, dob: string): NumerologyNumbers {
  const year = new Date().getFullYear();

  const lpResult = lifePathWithRaw(dob);
  const destResult = destinyWithRaw(fullName);
  const lp = lpResult.value;
  const dest = destResult.value;

  const { p1, p2, p3, p4, t1, t2, t3 } = pinnacles(dob, lp);
  const { c1, c2, c3, c4 } = challenges(dob);
  const { lc1, lc2, lc3 } = lifeCycles(dob);

  return {
    lifePathNumber: lp,
    destinyNumber: dest,
    soulUrgeNumber: soulUrge(fullName),
    personalityNumber: personality(fullName),
    personalYearNumber: personalYear(dob, year),
    worldYearNumber: worldYear(year),
    lifePathRaw: lpResult.raw,
    destinyRaw: destResult.raw,
    maturityNumber: reduceToSingle(lp + dest),
    bridgeNumber: bridge(lp, dest),
    hiddenPassionNumber: hiddenPassion(fullName),
    rationalThoughtNumber: rationalThought(dob),
    karmicLessons: karmicLessons(fullName),
    inclusionTable: computeInclusionTable(fullName),
    lifeCycle1: lc1,
    lifeCycle2: lc2,
    lifeCycle3: lc3,
    pinnacle1: p1,
    pinnacle2: p2,
    pinnacle3: p3,
    pinnacle4: p4,
    pinnacle1End: t1,
    pinnacle2End: t2,
    pinnacle3End: t3,
    challenge1: c1,
    challenge2: c2,
    challenge3: c3,
    challenge4: c4,
  };
}
