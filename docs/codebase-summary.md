# Codebase Summary

**Last Updated:** 2026-03-04
**Total LOC:** ~654 TypeScript + TSX files
**Framework:** Next.js 14 + TypeScript 5

## Directory Tree & File Purposes

### Root Configuration Files
```
tarot-vn/
├── package.json              — pnpm workspace, all dependencies listed
├── tsconfig.json             — TypeScript strict mode, path aliases (@/*)
├── next.config.ts            — Next.js webpack config, unoptimized images for Cloudflare
├── wrangler.jsonc            — Cloudflare Workers config, D1 binding, env vars
├── tailwind.config.ts        — Tailwind CSS 4 configuration
├── postcss.config.ts         — PostCSS pipeline for Tailwind
├── eslint.config.mjs         — ESLint 9 with Next.js rules
└── migrations/               — D1 SQL migrations (0001-0003)
```

### src/ — Application Source

#### src/app/ — Next.js App Router (Pages & API Routes)
```
src/app/
├── layout.tsx                  — Root layout, font/styles, providers
├── page.tsx                    — Home page, hero + feature cards
├── globals.css                 — Global Tailwind reset, custom variables
├── favicon.ico                 — App icon
│
├── api/                        — 12 API route handlers (all use withAuth)
│   ├── cards/route.ts              — GET /api/cards → seed/list card database
│   ├── daily-count/route.ts        — GET /api/daily-count → user's remaining reads
│   ├── journal/route.ts            — POST /api/journal → save mood + notes
│   ├── numerology/route.ts         — POST /api/numerology → calculate 4 numbers
│   ├── numerology/interpret/route.ts   — POST (SSE) → Gemini interpretation
│   ├── reading/route.ts            — POST /api/reading → create reading + draw
│   ├── reading/[id]/route.ts       — GET /api/reading/[id] → fetch single reading
│   ├── reading/chat/route.ts       — POST (SSE) → follow-up Q&A (max 5)
│   ├── reading/interpret/route.ts  — POST (SSE) → Gemini interpretation
│   ├── readings/route.ts           — GET /api/readings → user's reading history
│   ├── tu-vi/route.ts              — POST /api/tu-vi → save Tử Vi chart
│   └── tu-vi/interpret/route.ts    — POST (SSE) → Gemini chart interpretation
│
├── reading/                    — /reading page (tarot spread UI)
│   └── page.tsx                   — Spread selector, card draw, interpretation display
│
├── numerology/                 — /numerology page (calculator)
│   └── page.tsx                   — Input form, results grid display
│
├── tu-vi/                      — /tu-vi page (astrology)
│   └── page.tsx                   — Birth info input, chart grid display
│
├── history/                    — /history page (reading timeline)
│   └── page.tsx                   — Filter controls, timeline card list
│
└── journal/                    — /journal pages (mood + notes)
    ├── page.tsx                   — List all journal entries
    └── [reading-id]/page.tsx      — Edit/view single journal entry
```

#### src/components/ — React Components (60+ total)

**layout/** — Persistent UI shells
- `header.tsx` — Nav bar, logo, auth button
- `bottom-nav.tsx` — Mobile footer tabs (reading, numerology, tu-vi, history, journal)
- `cosmic-background.tsx` — Animated gradient background (Framer Motion)
- `fog-effect.tsx` — Parallax fog overlay
- `modal-controller.tsx` — Global modal render point

**tarot/** — Card rendering & spread layouts
- `card-front.tsx` — Front face with suit/number/image
- `card-back.tsx` — Ornate back pattern
- `tarot-card.tsx` — Interactive card (clickable, animates on reveal)
- `card-detail-modal.tsx` — Full card meanings (upright/reversed)
- `shuffle-animation.tsx` — Shuffle card animation (Framer Motion)
- `spread-renderer.tsx` — Generic spread layout wrapper
- `spread-one-card.tsx` — Single card position
- `spread-three-card.tsx` — 3-card spread (Past/Present/Future)
- `spread-yes-no.tsx` — Yes/No spread (2 cards, yes/no labels)
- `spread-celtic-cross.tsx` — 10-card Celtic Cross positions

**reading/** — Tarot session UI
- `spread-selector.tsx` — Button group: 1-card, 3-card, yes/no, celtic-cross
- `question-input.tsx` — Text input for user question (optional)
- `reading-actions.tsx` — Buttons: Draw Cards, Interpret, Save, Chat
- `reading-result.tsx` — Display drawn cards, interpretation, rating
- `reading-chat.tsx` — Follow-up Q&A with message history (max 5)
- `ai-stream-display.tsx` — Renders SSE stream tokens as they arrive

**numerology/** — Calculator & results
- `numerology-input-form.tsx` — Name, DOB input, form validation
- `numerology-result-card.tsx` — Single number card (title, meaning, interpretation)
- `numerology-results-grid.tsx` — 4-grid layout (Life Path, Destiny, Soul Urge, Personality)

**tuvi/** — Tử Vi astrology
- `tuvi-input-form.tsx` — Birth date, hour (12 slots), gender selector
- `tuvi-chart-grid.tsx` — SVG 12-palace grid renderer
- `tuvi-palace-cell.tsx` — Single palace cell (index, name_vi, icons)

**reading/** (premium features)
- `premium-gate.tsx` — Modal: "Upgrade to Premium"
- `daily-count-badge.tsx` — Shows remaining reads (x/5), red if 0
- `upgrade-modal.tsx` — Upgrade CTA with pricing

**auth/** — Authentication UI
- `auth-button.tsx` — "Sign In / Sign Out" button
- `auth-modal.tsx` — Supabase OAuth providers (Google, GitHub)

**ui/** — Reusable base components
- `button.tsx` — Tailwind-styled button (variants: primary, secondary, ghost)
- `card-container.tsx` — Rounded card wrapper with shadow
- `loading-spinner.tsx` — Rotating SVG loader

#### src/lib/ — Business Logic & Utilities

**state-machine/** — Custom lightweight FSM (NOT XState)
- `types.ts` — Guard, TransitionAction, TransitionDef, MachineDefinition types
- `create-state-machine.ts` — `createStateMachine()` utility (~40 LOC)
- `reading-machine.ts` — Reading flow definition (8 states)
- `numerology-machine.ts` — Numerology flow definition (4 states)
- `tuvi-machine.ts` — Tử Vi flow definition (4 states)

**ai/** — AI interpretation
- `gemini-client.ts` — Get Gemini 2.5-Flash-Preview model (temp: 0.7, topP: 0.95, maxOutputTokens: 65536)
- `tarot-prompt.ts` — System prompt for tarot interpretations
- `numerology-prompt.ts` — System prompt with CHECKPOINT markers + per-chapter word minimums (800-1000 words)
- `numerology-couple-prompt.ts` — Couple compatibility analysis (10000-12000 words)
- `numerology-yearly-prompt.ts` — Yearly pinnacle × year number analysis
- `tuvi-prompt.ts` — System prompt for Tử Vi analysis
- `fallback-interpretation.ts` — Default interpretations if API fails

**auth/** — Authentication & JWT
- `auth-middleware.ts` — `withAuth()` HOF, JWT verification, anonymous fallback
- `auth-provider.tsx` — Supabase context provider
- `jwt-verify.ts` — Parse & verify JWT from Authorization header
- `supabase-client.ts` — Supabase JS client init

**db/** — Database access
- `d1-client.ts` — Get D1 database instance from Cloudflare context

**tarot/** — Card logic
- `draw.ts` — Draw N cards from deck, random selection
- `shuffle.ts` — Fisher-Yates shuffle algorithm
- `spreads.ts` — Spread type → positions mapping (1, 3, 2, 10 cards)
- `rate-limiter.ts` — Check daily_reads table, enforce 5/day limit
- `card-image-path.ts` — Map card ID to `/public/cards/{arcana}/{suit}/*.jpg`

**numerology/** — Numerology calculation
- `pythagorean-calculator.ts` — Compute Life Path, Destiny, Soul Urge, Personality + advanced numbers (Maturity, Bridge, Hidden Passion, Rational Thought, Karmic Lessons, Pinnacles, Challenges, Life Cycles, Inclusion Table)
- `numerology-meanings.ts` — Meanings for numbers 1-33 (including master numbers)
- **Advanced Numbers:** Karmic debt detection (13, 14, 16, 19), pinnacle age ranges, challenge numbers, life cycle months

**tuvi/** — Tử Vi calculation
- `tuvi-chart-generator.ts` — iztro.astro.solar_date() → chart object
- `tuvi-palace-labels.ts` — 12-palace names in Vietnamese

**storage/** — R2 bucket (commented out)
- `r2-client.ts` — Cloudflare R2 client (unused, R2 bucket not yet enabled)

#### src/hooks/ — Custom React Hooks

- `use-reading-flow.ts` — Zustand reading store, phase transitions (idle→input→drawing→interpreting→complete)
- `use-sse-stream.ts` — SSE fetch + token accumulation, cancellation support
- `use-card-reveal.ts` — Framer Motion card reveal animation controller
- `use-infinite-scroll.ts` — Intersection Observer for lazy history loading

#### src/stores/ — Zustand State Management (5 stores)

- `reading-store.ts` — Tarot reading state: spread type, drawn cards, interpretation, chat messages
- `numerology-store.ts` — Numerology calculations: input, results, interpretation
- `tuvi-store.ts` — Tử Vi state: input (DOB, hour, gender), chart data, interpretation
- `auth-store.ts` — User: id, email, token, subscription tier, login/logout actions
- `ui-store.ts` — Global UI: modals (auth, upgrade, card-detail), dark mode, loading states

#### src/types/ — TypeScript Definitions

- `reading.ts` — SpreadType, DrawnCard, Reading interface
- `card.ts` — Card, CardMeaning interface (EN + VI)
- `numerology.ts` — NumerologyInput, NumerologyResult interface
- `tuvi.ts` — TuviInput, TuviChart, TuviPalace interface
- `ai.ts` — AIStreamOptions, AIResponse interface
- `env.d.ts` — CloudflareEnv (D1, GEMINI_API_KEY)

## File Statistics by Category

| Category | Count | Avg LOC | Total LOC | Purpose |
|----------|-------|---------|-----------|---------|
| API Routes | 12 | 40-80 | ~600 | Request handlers, SSE, auth-protected |
| Components | 60+ | 50-150 | ~200 | React UI, animations, forms |
| Hooks | 4 | 30-60 | ~150 | Custom React logic, SSE, animations |
| Stores | 5 | 30-80 | ~250 | Zustand state machines |
| Libraries | 20 | 20-50 | ~350 | Business logic, AI, DB, auth |
| Types | 6 | 20-40 | ~100 | TypeScript interfaces |
| Pages | 6 | 40-100 | ~400 | Next.js routes |
| **Total** | **113+** | — | **~654** | Strict TS, Tailwind, Framer Motion |

## Key Module Dependencies

### API Routes → Libraries
```
POST /api/reading/interpret
  ├─ withAuth()                 [auth-middleware]
  ├─ getGeminiModel()           [gemini-client]
  ├─ readingStore.interpretation [reading-store]
  └─ ReadableStream (SSE)       [native]

POST /api/numerology
  ├─ withAuth()
  ├─ pythagoreanCalculator()    [numerology-calculator]
  ├─ getD1()                    [d1-client]
  └─ prepared statement insert
```

### Components → Stores + Hooks
```
<ReadingPage>
  ├─ useReadingFlow()           [reading-store hook]
  ├─ useSSEStream()             [sse hook]
  ├─ useCardReveal()            [framer motion]
  ├─ <SpreadRenderer>
  │   └─ <TarotCard> ×N         [card animation]
  └─ <AIStreamDisplay>          [token display]
```

### Database Schema Access
```
lib/db/d1-client.ts
  ├─ readings          [tarot readings]
  ├─ numerology_readings
  ├─ tuvi_readings
  ├─ daily_reads       [rate limit]
  ├─ journal           [mood + notes]
  └─ cards             [deck metadata]
```

## Code Standards Applied

✅ **TypeScript Strict Mode** — `noImplicitAny`, `strictNullChecks` enabled
✅ **File Size:** All files under 200 LOC (split large files)
✅ **Naming:** kebab-case for files, camelCase for vars/functions
✅ **Components:** Functional with hooks, no class components
✅ **State:** Zustand for global, useState for local UI state
✅ **Error Handling:** try-catch in API routes, fallback interpretations
✅ **Security:** Prepared statements (D1), JWT validation (auth-middleware)
✅ **Comments:** JSDoc on public functions, inline comments for complex logic

## Build Artifacts

**Generated During Build:**
- `.next/` — Next.js build output (local dev)
- `.open-next/` — OpenNext.js build output (Cloudflare)
  - `worker.js` — Cloudflare Worker entry point
  - `assets/` — Static files (cards, CSS, JS)

**Not Committed:**
- `node_modules/` — pnpm dependencies
- `.env.local` — Local development secrets (git-ignored)

## Migration Files

| File | Purpose | Tables Created |
|------|---------|-----------------|
| `0001-initial-schema.sql` | Core tarot + journal | cards, readings, daily_reads, journal |
| `0002-add-subscriptions.sql` | Premium features | subscriptions |
| `0003-add-numerology-tuvi.sql` | Numerology + Tử Vi | numerology_readings, tuvi_readings |

Run with: `wrangler d1 execute tarot-vn-db --remote --file=migrations/XXXX.sql`

## Public Assets

```
public/
├── cards/
│   ├── major/          — 22 major arcana JPGs (0-21)
│   └── minor/
│       ├── cups/       — 14 cups cards
│       ├── wands/      — 14 wands cards
│       ├── swords/     — 14 swords cards
│       └── pentacles/  — 14 pentacles cards
└── fonts/             — (if custom fonts used)
```

**Total Cards:** 78 RWS images (JPG format)
**Naming:** `{number}-{name}.jpg` (e.g., `0-the-fool.jpg`, `1-cups-ace.jpg`)

## Development Workflow Example

```bash
# 1. Local dev with Next.js
pnpm dev                          # Start :3000

# 2. Test Cloudflare emulation
pnpm preview                      # Wrangler emulates Workers + D1

# 3. Build for Cloudflare
pnpm build:cf                     # OpenNext.js → .open-next/

# 4. Deploy to production
pnpm deploy                       # wrangler deploy to Workers

# 5. Database migrations
wrangler d1 execute tarot-vn-db \
  --remote \
  --file=migrations/0003-add-numerology-tuvi.sql
```

## Performance Profile

| Metric | Target | Notes |
|--------|--------|-------|
| Initial Load | <2s | Cloudflare edge, optimized assets |
| SSE Token Latency | <500ms | Gemini API → user UI |
| D1 Query | <100ms | Indexed on user_id + created_at |
| Card Draw | <50ms | In-memory shuffle, no DB |
| Numerology Calc | <10ms | Pure JavaScript |
| Tử Vi Chart Gen | <100ms | iztro library computation |

## Known Limitations & TODOs

1. **R2 Bucket:** Commented out in wrangler.jsonc (not yet configured)
2. **Subscriptions Table:** Created but payment integration missing
3. **Localization:** UI mostly Vietnamese, could be more modular
4. **Mobile UI:** Responsive but not mobile-first optimized
5. **Testing:** No unit/integration tests yet (future: Vitest, MSW)
6. **Analytics:** No event tracking (future: Cloudflare Analytics)
