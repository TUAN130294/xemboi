# Phase 2: Numerology Feature

**Priority:** High
**Status:** Pending
**Depends on:** Phase 1

## Context

- [SSE pattern](../../src/app/api/reading/interpret/route.ts)
- [Zustand store pattern](../../src/stores/reading-store.ts)
- [AI prompt pattern](../../src/lib/ai/tarot-prompt.ts)
- [Stream display component](../../src/components/reading/ai-stream-display.tsx) — reusable

## Key Insights

- Pythagorean numerology: letters mapped to 1-9 (A=1..I=9, J=1..R=9, S=1..Z=8)
- Master numbers 11, 22, 33 preserved (not reduced)
- Life Path = reduce DOB digits; Destiny = full name; Soul Urge = vowels; Personality = consonants
- Vietnamese names: strip diacritics before mapping (normalize to ASCII)
- Pure JS — no external API or library needed

## Architecture

```
src/lib/numerology/
  pythagorean-calculator.ts    -- core number calculations
  numerology-meanings.ts       -- static keyword/positive/negative data per number (1-33)

src/lib/ai/
  numerology-prompt.ts         -- AI prompt builder for numerology interpretation

src/stores/
  numerology-store.ts          -- Zustand store (phases: idle → input → calculating → interpreting → complete)

src/types/
  numerology.ts                -- TypeScript types

src/app/numerology/
  page.tsx                     -- main page component

src/app/api/numerology/
  route.ts                     -- POST: save calculation to D1, return id
  interpret/route.ts           -- POST: SSE stream AI interpretation

src/components/numerology/
  numerology-input-form.tsx    -- name + DOB form
  numerology-result-card.tsx   -- single number card (number, keyword, +/-)
  numerology-results-grid.tsx  -- 4-card grid layout
```

## Numerology Calculation Logic (`pythagorean-calculator.ts`)

```
PYTHAGOREAN_MAP: A-I→1-9, J-R→1-9, S-Z→1-8
VOWELS: A, E, I, O, U

reduceToSingle(n): sum digits recursively, stop at 1-9 or master 11/22/33

lifePathNumber(dob): reduce day + reduce month + reduce year → reduce sum
destinyNumber(name): sum all letter values → reduce
soulUrgeNumber(name): sum vowel values → reduce
personalityNumber(name): sum consonant values → reduce
```

- Strip Vietnamese diacritics via `String.normalize('NFD').replace(/[\u0300-\u036f]/g, '')`
- Remove 'đ'/'Đ' → 'd'/'D' before mapping

## Static Meanings Data (`numerology-meanings.ts`)

Export `NUMEROLOGY_MEANINGS: Record<number, { keyword: string; positives: string[]; negatives: string[] }>` for numbers 1-9, 11, 22, 33. Vietnamese text.

## API Routes

### `POST /api/numerology` — Save calculation
- Auth: `withAuth`
- Body: `{ full_name, date_of_birth }`
- Calculate all 4 numbers server-side
- Insert into `numerology_readings`, return `{ id, life_path_number, destiny_number, soul_urge_number, personality_number }`

### `POST /api/numerology/interpret` — SSE AI stream
- Auth: `withAuth`
- Body: `{ numerology_reading_id }`
- Fetch row from D1, build prompt, stream Gemini response
- Save `ai_interpretation` to D1 on completion
- Same SSE format: `data: {"token":"..."}\n\n` / `data: {"done":true}\n\n`

## Zustand Store (`numerology-store.ts`)

```ts
type NumerologyPhase = 'idle' | 'input' | 'calculating' | 'interpreting' | 'complete';
// Fields: phase, readingId, fullName, dateOfBirth, results (4 numbers), interpretation
```

## Page Component (`/numerology/page.tsx`)

- Phase-based rendering (same pattern as `/reading/page.tsx` with `AnimatePresence`)
- `input` → `NumerologyInputForm`
- `calculating` → `LoadingSpinner` (brief, call API)
- `interpreting` → `NumerologyResultsGrid` + `AiStreamDisplay` (reuse existing)
- `complete` → Full results + interpretation + save/share actions

## AI Prompt (`numerology-prompt.ts`)

Vietnamese prompt. Input: name, DOB, 4 numbers with keywords. Request ~400 words interpretation covering each number's meaning, interactions, life guidance. Separate system prompt from tarot.

## Implementation Steps

1. Create `src/types/numerology.ts` — types
2. Create `src/lib/numerology/pythagorean-calculator.ts` — calculation logic
3. Create `src/lib/numerology/numerology-meanings.ts` — static meanings data
4. Create `src/lib/ai/numerology-prompt.ts` — AI prompt builder
5. Create `src/stores/numerology-store.ts` — Zustand store
6. Create `src/app/api/numerology/route.ts` — save endpoint
7. Create `src/app/api/numerology/interpret/route.ts` — SSE endpoint
8. Create `src/components/numerology/numerology-input-form.tsx`
9. Create `src/components/numerology/numerology-result-card.tsx`
10. Create `src/components/numerology/numerology-results-grid.tsx`
11. Create `src/app/numerology/page.tsx` — main page
12. Test: verify calculations for known inputs, SSE stream, D1 persistence

## Success Criteria

- [ ] 4 core numbers calculated correctly (verified against known values)
- [ ] Master numbers 11/22/33 preserved
- [ ] Vietnamese diacritics handled properly
- [ ] API saves to D1 and returns reading ID
- [ ] SSE streaming works with Gemini
- [ ] UI shows 4 result cards + streaming AI interpretation
- [ ] Mobile responsive with glassmorphism theme
