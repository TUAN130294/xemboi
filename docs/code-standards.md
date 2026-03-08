# Code Standards & Conventions

**Framework:** Next.js 14 + TypeScript 5 + Tailwind CSS 4
**Build Tool:** pnpm
**Strict Mode:** ✅ Enabled (noImplicitAny, strictNullChecks, etc.)

## File & Naming Conventions

### File Naming
- **Format:** kebab-case for all TypeScript/TSX files
- **Clarity:** Use long, descriptive names (OK if 30+ chars)
- **Purpose:** Self-documenting for LLM tools (Grep, Glob, Search)

**Examples:**
```
✅ use-reading-flow.ts           (hook, clear verb + noun)
✅ spread-celtic-cross.tsx       (component, clear layout type)
✅ pythagorean-calculator.ts     (library, clear algorithm)
✅ auth-middleware.ts            (middleware, clear purpose)
❌ hook.ts                       (too vague)
❌ ReadingFlow.ts               (CamelCase, Go against Next.js conventions)
```

### Directory Structure
```
src/
  app/              — Next.js App Router (pages & API routes)
  components/       — React components by feature (tarot/, numerology/, etc.)
  hooks/            — Custom React hooks (use-* prefix)
  lib/              — Business logic & utilities (no React dependencies)
  stores/           — Zustand state managers (no React dependencies)
  types/            — TypeScript interfaces & types
```

### Imports & Path Aliases
```typescript
// ✅ Use path alias for internal imports
import { usReadingFlow } from '@/hooks/use-reading-flow';
import { Reading } from '@/types/reading';
import { withAuth } from '@/lib/auth/auth-middleware';

// ❌ Avoid relative paths
import { useReadingFlow } from '../../../hooks/use-reading-flow';
```

## TypeScript Conventions

### Strict Mode Enabled
```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true
  }
}
```

### Type Definitions
Always define types, avoid `any`:

```typescript
// ✅ Explicit types
interface Card {
  id: number;
  name_vi: string;
  arcana: 'major' | 'minor';
  suit?: 'cups' | 'wands' | 'swords' | 'pentacles';
}

type SpreadType = 'one_card' | 'three_card' | 'yes_no' | 'celtic_cross';

// ❌ Avoid any
const cards: any[] = [...];  // WRONG
function interpret(data: any) { ... }  // WRONG
```

### Function Declarations
```typescript
// ✅ Explicit return types
function calculateLifePath(name: string, dob: string): number {
  return 7;
}

async function fetchReadings(userId: string): Promise<Reading[]> {
  const db = await getD1();
  return db.prepare(...).all();
}

// ❌ Implicit return types
function calculateLifePath(name, dob) { ... }
const fetch = async (userId) => { ... };
```

### Null/Undefined Safety
```typescript
// ✅ Use optional chaining & nullish coalescing
const name = user?.profile?.name ?? 'Anonymous';
const count = daily_reads?.count ?? 0;

if (!user) {
  throw new Error('User not found');
}

// ❌ Optional chaining without null checks
const name = user.profile.name;  // May throw
if (user) { ... }  // Doesn't narrow type
```

## React & Component Conventions

### Functional Components Only
```typescript
// ✅ Functional with hooks
export function TarotCard({ card, position }: TarotCardProps) {
  const [isRevealed, setIsRevealed] = useState(false);

  return (
    <div onClick={() => setIsRevealed(true)}>
      {isRevealed ? <CardFront /> : <CardBack />}
    </div>
  );
}

// ❌ Class components (legacy)
class TarotCard extends React.Component { ... }

// ❌ Missing prop types
export function TarotCard(props) { ... }
```

### Props Interface Pattern
```typescript
// ✅ Explicit props interface
interface TarotCardProps {
  card: Card;
  position: number;
  reversed?: boolean;
  onClick?: () => void;
}

export function TarotCard({ card, position, reversed = false, onClick }: TarotCardProps) {
  return <div>...</div>;
}

// ❌ Inline types or no types
export function TarotCard(props: { card: Card; position: number }) { ... }
```

### Hook Usage
```typescript
// ✅ Proper hook usage
export function ReadingPage() {
  const [question, setQuestion] = useState('');
  const { drawnCards, setDrawnCards } = useReadingFlow();

  useEffect(() => {
    // Side effect
  }, [drawnCards]);

  return <div>...</div>;
}

// ❌ Hooks in conditions
if (question) {
  useReadingFlow();  // WRONG! Violates Rules of Hooks
}
```

### Zustand Store Pattern
```typescript
// ✅ Zustand store with clear actions
interface ReadingStore {
  spreadType: SpreadType;
  drawnCards: DrawnCard[];
  setSpreadType: (type: SpreadType) => void;
  setDrawnCards: (cards: DrawnCard[]) => void;
  reset: () => void;
}

export const useReadingStore = create<ReadingStore>((set) => ({
  spreadType: 'one_card',
  drawnCards: [],
  setSpreadType: (type) => set({ spreadType: type }),
  setDrawnCards: (cards) => set({ drawnCards: cards }),
  reset: () => set({ spreadType: 'one_card', drawnCards: [] })
}));

// In component
const { spreadType, setSpreadType } = useReadingStore();
```

## API Route Conventions

### Route Handler Structure
```typescript
// ✅ Protected route with auth middleware
import { withAuth, type AuthenticatedRequest } from '@/lib/auth/auth-middleware';
import { NextResponse } from 'next/server';

export const POST = withAuth(async (req: AuthenticatedRequest, ctx) => {
  try {
    // Validate input
    const body = await req.json();
    if (!body.question) {
      return NextResponse.json(
        { error: 'Question required' },
        { status: 400 }
      );
    }

    // Process
    const result = await processReading(body, req.user.sub);

    // Return
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error('POST /api/reading failed:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
});
```

### SSE Streaming (Critical Pattern)
```typescript
// ✅ CORRECT: Get model BEFORE creating ReadableStream
import { getGeminiModel } from '@/lib/ai/gemini-client';

export const POST = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const model = await getGeminiModel();  // ← MUST BE BEFORE ReadableStream

    const stream = new ReadableStream({
      async start(controller) {
        try {
          const prompt = buildTarotPrompt(reading);
          const response = await model.generateContentStream(prompt);

          for await (const chunk of response.stream) {
            const text = chunk.text();
            controller.enqueue(text);
          }
          controller.close();
        } catch (e) {
          controller.error(e);
        }
      }
    });

    return new Response(stream, {
      headers: { 'Content-Type': 'text/event-stream' }
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
});

// ❌ WRONG: Create ReadableStream BEFORE getting model
const stream = new ReadableStream({
  async start(controller) {
    const model = await getGeminiModel();  // TOO LATE! Context lost
    ...
  }
});
```

### Database Access Pattern
```typescript
// ✅ Use prepared statements with .bind()
import { getD1 } from '@/lib/db/d1-client';

export const GET = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const db = await getD1();
    const readings = await db
      .prepare(`
        SELECT * FROM readings
        WHERE user_id = ?
        ORDER BY created_at DESC
        LIMIT 20
      `)
      .bind(req.user.sub)
      .all();

    return NextResponse.json(readings);
  } catch (error) {
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
});

// ❌ String concatenation (SQL injection risk)
const readings = await db.prepare(
  `SELECT * FROM readings WHERE user_id = '${userId}'`
).all();
```

## Tailwind CSS Conventions

### Class Organization
```typescript
// ✅ Group classes logically (layout, spacing, colors, effects)
<div className="flex flex-col items-center justify-center gap-4 p-6 bg-gradient-to-br from-purple-900 to-blue-900 rounded-lg shadow-xl">
  <h1 className="text-2xl font-bold text-white">Title</h1>
  <p className="text-sm text-gray-300">Description</p>
</div>

// ❌ Unsorted, hard to read
<div className="shadow-xl rounded-lg p-6 from-purple-900 bg-gradient-to-br justify-center to-blue-900 gap-4 flex-col items-center flex">
</div>
```

### Custom Utilities (tailwind.config.ts)
```typescript
// Define custom utilities for repeated patterns
export default {
  theme: {
    extend: {
      colors: {
        'cosmic': '#0a0e27',
        'mystical-gold': '#d4af37'
      },
      animation: {
        'card-flip': 'cardFlip 0.6s ease-in-out',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite'
      }
    }
  }
};

// Use in components
<div className="bg-cosmic text-mystical-gold animate-card-flip">
```

### Responsive Design
```typescript
// ✅ Mobile-first approach
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* 1 col on mobile, 2 on tablet, 3 on desktop */}
</div>

// ❌ Desktop-first
<div className="grid grid-cols-3 sm:grid-cols-2 xs:grid-cols-1">
  {/* Confusing priority */}
</div>
```

## Comments & Documentation

### JSDoc for Public APIs
```typescript
/**
 * Calculate Life Path number using Pythagorean system.
 * Adds digits of full name + date of birth until single digit.
 *
 * @param fullName - User's full name (supports Vietnamese diacritics)
 * @param dateOfBirth - ISO date string (YYYY-MM-DD)
 * @returns Life Path number (1-33, includes master numbers 11, 22, 33)
 *
 * @example
 * const lifePathNumber = calculateLifePath('Nguyễn Văn A', '1990-01-15');
 * // Returns: 7
 */
export function calculateLifePath(fullName: string, dateOfBirth: string): number {
  // Implementation
}
```

### Inline Comments (Sparingly)
```typescript
// ✅ Explain WHY, not WHAT
// Master number 11 is not reduced further to avoid losing numerological significance
if (sum === 11 || sum === 22 || sum === 33) {
  return sum;
}

// ❌ Obvious comments clutter code
// Check if sum is 11, 22, or 33
if (sum === 11 || sum === 22 || sum === 33) {
  return sum;  // Return the sum
}
```

### File Headers (Optional)
```typescript
/**
 * Pythagorean numerology calculator
 * Implements Life Path, Destiny, Soul Urge, and Personality numbers
 * Supports Vietnamese diacritics and master numbers (11, 22, 33)
 */

import { normalizeVietnamese } from './normalize-vietnamese';
// ...
```

## Error Handling

### Try-Catch in API Routes
```typescript
// ✅ Explicit error handling
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const body = await req.json();
    const result = await processReading(body);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error('POST /api/reading failed:', error);
    if (error instanceof ValidationError) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
});

// ❌ Silent failures
export const POST = withAuth(async (req) => {
  const result = await processReading(await req.json());
  return NextResponse.json(result);
});
```

### Fallback Interpretations
```typescript
// ✅ Graceful degradation when AI fails
async function getInterpretation(reading: Reading): Promise<string> {
  try {
    const model = await getGeminiModel();
    return await streamGeminiInterpretation(model, reading);
  } catch (error) {
    console.warn('Gemini failed, using fallback:', error);
    return getFallbackInterpretation(reading);
  }
}

// getFallbackInterpretation returns static meanings from database
```

## Security Practices

### Never Expose Secrets
```typescript
// ✅ Use Cloudflare environment variables
const apiKey = process.env.GEMINI_API_KEY;  // From wrangler secret
// OR from Cloudflare context in Cloudflare Workers

// ❌ Never hardcode or expose
const apiKey = 'AIzaSyC1234567890...';  // NEVER
```

### Prepared Statements Only
```typescript
// ✅ Always use .bind() for values
db.prepare('SELECT * FROM readings WHERE id = ?').bind(readingId).first();

// ❌ String concatenation
db.prepare(`SELECT * FROM readings WHERE id = '${readingId}'`).first();
```

### Rate Limiting Check
```typescript
// ✅ Check before processing
if (req.user.sub !== 'anonymous') {
  const hasLimit = await checkDailyLimit(req.user.sub);
  if (!hasLimit) {
    return NextResponse.json(
      { error: 'Daily reading limit reached' },
      { status: 429 }
    );
  }
}
```

## Performance Practices

### Component Size Limits
```
Goal: Keep components under 200 LOC for optimal context management

If component > 200 LOC:
  → Split into smaller, focused components
  → Extract hooks for complex state logic
  → Move business logic to lib/ utilities
```

### Lazy Loading
```typescript
// ✅ Use Next.js dynamic imports for heavy components
import dynamic from 'next/dynamic';

const CardDetailModal = dynamic(() => import('@/components/tarot/card-detail-modal'), {
  loading: () => <div>Loading...</div>
});

// Reduces initial bundle for pages that don't always show modal
```

### Avoid Prop Drilling
```typescript
// ✅ Use Zustand store for global state
const { interpretation, setInterpretation } = useReadingStore();

// ❌ Passing props through many levels
<ReadingPage interpretation={...} setInterpretation={...}>
  <ReadingResult interpretation={...}>
    <AIStreamDisplay interpretation={...} />
  </ReadingResult>
</ReadingPage>
```

## State Machine Pattern (Zustand + FSM)

Custom lightweight state machine on Zustand (not XState). Located in `src/lib/state-machine/`.

### Core Components

**types.ts:**
```typescript
export type Guard<TContext> = (context: TContext) => boolean;
export type TransitionAction<TContext> = (context: TContext) => Partial<TContext>;

export interface TransitionDef<TPhase, TContext> {
  target: TPhase;
  guard?: Guard<TContext>;
  action?: TransitionAction<TContext>;
}

export interface MachineDefinition<TPhase, TEvent, TContext> {
  initial: TPhase;
  states: Record<TPhase, { on: Partial<Record<TEvent, TransitionDef>> }>;
}
```

**create-state-machine.ts (~40 LOC):**
```typescript
export function createStateMachine<TPhase, TEvent, TContext>(
  definition: MachineDefinition<TPhase, TEvent, TContext>
) {
  return {
    transition(phase, event, context) {
      // Returns { phase: TPhase, patch: Partial<TContext> } or null
    },
    canTransition(phase, event, context) {
      // Returns boolean
    }
  };
}
```

### Machine Definitions

**Reading Flow:** `idle → question → spread → selecting → manifesting → revealing → interpreting → complete`

**Numerology Flow:** `input → calculating → interpreting → complete`

**Tử Vi Flow:** `input → generating → interpreting → complete`

### Usage in Stores

```typescript
// In reading-store.ts
const machine = createStateMachine(readingMachineDefinition);

// Transition on event
const result = machine.transition(phase, event, context);
if (result) {
  setPhase(result.phase);
  // Apply context patch if needed
}

// Check before UI action
const canInterpret = machine.canTransition(phase, 'request_interpretation', context);
```

### Guards & Actions

Guards validate context before transition (e.g., ensure cards drawn before interpreting):
```typescript
guard: (ctx) => ctx.drawnCards.length > 0
```

Actions (exception-only) return partial context to merge:
```typescript
action: (ctx) => ({ interpretation: '' })  // Clear on reset
```

## Chat History Pattern (Multi-turn)

For follow-up questions (reading, tu-vi), implement multi-turn chat:

```typescript
// Build chat history from previous exchanges
const chatHistory: { role: 'user' | 'model'; parts: { text: string }[] }[] = [
  { role: 'user', parts: [{ text: systemContext }] },
  { role: 'model', parts: [{ text: 'acknowledgment' }] }
];

// Add previous messages (limit to last 8)
for (const msg of history.slice(-8)) {
  chatHistory.push({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: sanitize(msg.content, 500) }]
  });
}

// Critical: startChat first, then sendMessageStream
const model = await getGeminiModel();
const chat = model.startChat({ history: chatHistory });
const result = await chat.sendMessageStream(userMessage);

// Stream tokens
for await (const chunk of result.stream) {
  const text = chunk.text();
  if (text) enqueue({ token: text });
}
```

## Gemini Model Configuration

**File:** `src/lib/ai/gemini-client.ts`

```typescript
const model = genAI.getGenerativeModel({
  model: 'gemini-2.5-flash-preview-05-20',
  generationConfig: {
    temperature: 0.7,  // Balanced: creative but focused
    topP: 0.95,        // Diverse sampling
    maxOutputTokens: 65536
  }
});
```

**Key Update:** Upgraded from `gemini-3.1-flash-lite-preview` (temp: 0.4, topP: 0.9) to `gemini-2.5-flash-preview-05-20` (temp: 0.7, topP: 0.95) for higher quality multi-turn reasoning.

## Testing (Future Standard)

When tests are added, follow these conventions:

```typescript
// File: src/__tests__/lib/pythagorean-calculator.test.ts
import { calculateLifePath } from '@/lib/numerology/pythagorean-calculator';

describe('pythagorean-calculator', () => {
  it('should calculate Life Path number correctly', () => {
    const result = calculateLifePath('John Doe', '1990-01-15');
    expect(result).toBe(7);
  });

  it('should preserve master numbers (11, 22, 33)', () => {
    const result = calculateLifePath('Name', '1999-12-29');  // sum = 11
    expect(result).toBe(11);
  });

  it('should handle Vietnamese diacritics', () => {
    const result1 = calculateLifePath('Nguyễn', '1990-01-15');
    const result2 = calculateLifePath('Nguyen', '1990-01-15');
    // Diacritics should not affect result
  });
});
```

## Commit Message Conventions

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation only
- `style:` Formatting (no logic change)
- `refactor:` Code restructure (no feature change)
- `perf:` Performance improvement
- `test:` Test-related
- `chore:` Build, deps, config

### Examples
```
feat(reading): add Celtic Cross spread support

- Implement 10-position spread layout
- Add position labels (Situation, Challenge, etc.)
- Update card drawing logic

Closes #42

---

fix(auth): prevent race condition in JWT verification

The verifyJWT function could return undefined if called concurrently.
Add mutex lock via Zustand actions.

---

docs(api): update API contract for /reading/interpret SSE format
```

## Linting & Formatting

### ESLint Configuration
```javascript
// .eslintrc.mjs
export default [
  {
    rules: {
      '@next/next/no-html-link-for-pages': 'error',
      'react/no-unescaped-entities': 'off'
    }
  }
];
```

### Pre-commit Hook (Optional Future)
```bash
#!/bin/sh
pnpm lint --fix
pnpm build --webpack
```

## Code Review Checklist

Before merging, ensure:

- ✅ TypeScript strict mode — No `any`, proper types
- ✅ File naming — kebab-case, descriptive
- ✅ Component size — < 200 LOC
- ✅ Props interface — Explicit TarotCardProps-style naming
- ✅ SSE routes — Model fetched before ReadableStream
- ✅ DB queries — Prepared statements with .bind()
- ✅ Error handling — Try-catch, graceful fallbacks
- ✅ Comments — JSDoc for public APIs, no obvious comments
- ✅ Security — No secrets in code, rate limit checks
- ✅ Performance — No prop drilling, Zustand for global state
- ✅ Tests pass — (when added)
- ✅ No console.log in prod code — Use proper logging

---

**Last Updated:** 2026-03-04
