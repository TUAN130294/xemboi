# Tarot VN Project Overview

## Project Description

**Tarot VN** is a Vietnamese-focused web application for tarot reading, numerology calculations, and traditional Tử Vi Đẩu Số astrology consultations. The platform combines AI-powered interpretations (Google Gemini) with spiritual practices to provide users with meaningful personal insights.

**Production URL:** https://tarot-vn.anhtuanpsu.workers.dev

## Project Goals

1. **Primary:** Provide accessible, AI-enhanced spiritual guidance in Vietnamese
2. **Secondary:** Build scalable, serverless infrastructure on Cloudflare Workers
3. **Tertiary:** Implement modern React/Next.js patterns with strong type safety and UX polish

## Key Features

### 1. Tarot Reading
- **Spread Types:** Single card, 3-card, yes/no, Celtic Cross (10-card)
- **Card Deck:** Rider-Waite-Smith (78 cards), Vietnamese descriptions, reversible
- **AI Interpretation:** Google Gemini 2.5-Flash-Preview streams interpretations per spread
- **Follow-up Chat:** Up to 5 additional questions per reading with context (uses multi-turn chat history)
- **Card Library:** Full searchable card database with meanings & keywords
- **State Machine:** Custom lightweight FSM on Zustand for phase transitions (idle→question→spread→selecting→manifesting→revealing→interpreting→complete)

### 2. Numerology
- **System:** Pythagorean with master numbers (11, 22, 33)
- **Calculations:** 4 core + advanced numbers (Life Path, Destiny, Soul Urge, Personality, Maturity, Bridge, Hidden Passion, Rational Thought, Karmic Lessons, Pinnacles, Challenges, Life Cycles)
- **Advanced Numerology:** Inclusion table, karmic debt detection, pinnacle/challenge analysis, yearly pinnacle × year number analysis
- **Input:** Full name + date of birth, Vietnamese diacritics supported
- **Interpretations:** AI-generated with CHECKPOINT markers ensuring detailed per-chapter analysis (min 800-1000 words per chapter)
- **History:** Saved calculations with timestamps
- **State Machine:** Phase transitions (input→calculating→interpreting→complete)

### 3. Tử Vi Đẩu Số (Traditional Astrology)
- **Chart Generation:** iztro library for 12-palace grid generation
- **Input:** Date of birth, exact hour (12 time slots), gender
- **Rendering:** Client-side SVG grid with Vietnamese palace labels
- **Interpretations:** AI analysis of chart data & palace combinations via multi-turn chat
- **Storage:** Full chart JSON + AI interpretation
- **State Machine:** Phase transitions (input→generating→interpreting→complete)

### 4. User Management
- **Auth:** Optional Supabase OAuth (Google, GitHub), anonymous fallback for dev
- **Profiles:** Tracked via JWT sub claim or anonymous UUID
- **Rate Limiting:** 5 free readings per day (per user/IP), premium removes cap
- **Premium Tier:** Upgrade modal available in UI

### 5. Reading History
- **Features:** Timeline view, filter by spread type/date range, view details
- **Data:** Sortable reading list with preview cards & interpretations
- **Journal:** Mood + notes per reading, persistent storage

## Technology Stack

### Frontend
- **Framework:** Next.js 14 (App Router, React 19)
- **Language:** TypeScript 5
- **UI:** Tailwind CSS 4, Framer Motion (animations)
- **State Management:** Zustand 5 (reading, numerology, tuvi, auth, ui stores)
- **HTTP:** Native Fetch API with SSE streaming

### Backend
- **Compute:** Cloudflare Workers (via OpenNext.js)
- **Database:** Cloudflare D1 (SQLite)
- **AI:** Google Generative AI (Gemini 2.5-Flash-Preview-05-20, temp: 0.7, topP: 0.95, maxOutputTokens: 65536)
- **Chat:** Multi-turn via `startChat({ history })` + `sendMessageStream()` for context preservation
- **Auth:** Supabase JWT, custom jwt-verify middleware
- **Secrets:** Cloudflare environment variables (wrangler secret)

### Build & Deployment
- **Package Manager:** pnpm
- **Build:** Next.js with Webpack (Turbopack incompatible with Cloudflare)
- **Deployment:** Cloudflare Workers via OpenNext.js + wrangler CLI
- **CI/CD:** Manual deploy via `pnpm deploy` script

### Libraries
- `@google/generative-ai` (v0.24.1) — Gemini API client
- `@supabase/supabase-js` (v2.98.0) — Auth provider
- `iztro` (v2.5.8) — Tử Vi chart calculation
- `jose` (v6.1.3) — JWT handling
- `framer-motion` (v12.34.5) — UI animations

## Architecture Highlights

### Serverless-First
- **Zero cold starts** with Cloudflare Workers' global edge network
- **No server management** — focus on business logic
- **Built-in scalability** — automatic horizontal scaling

### AI Streaming (SSE)
- **Non-blocking UI:** Interpretations stream in real-time
- **Pattern:** Get Gemini model → Create ReadableStream → Pipe response
- **Critical:** Must call `getGeminiModel()` BEFORE `new ReadableStream()` for Cloudflare context

### Database
- **SQLite via D1:** Familiar SQL dialect, migrations in `.sql` files
- **Prepared Statements:** All queries use `.prepare().bind().run()` for safety
- **Indexes:** User queries optimized with `idx_readings_user`, `idx_journal_user`, etc.

### Authentication
- **JWT via Supabase:** Optional integration, fallback to anonymous user
- **Middleware:** `withAuth()` HOF validates Authorization header, attaches user to request
- **Rate Limiting:** Bypassed for anonymous users (dev-friendly)

## User Flows

### Reading Flow
1. User selects spread type on `/reading`
2. Optional: Enter question
3. Click "Draw Cards" → Shuffle animation → Cards reveal
4. Click "Interpret" → Gemini streams interpretation (5-10 seconds)
5. Optional: Ask up to 5 follow-up questions (max 1000 chars each)
6. Save to history with optional journal entry

### Numerology Flow
1. Fill form: Name (Vietnamese supported), Date of birth
2. Click "Calculate" → Pythagorean algorithm computes 4 numbers
3. View results: 4 cards display meanings, AI interpretation below
4. Save to history (auto-saves with timestamp)

### Tử Vi Flow
1. Select date, birth hour (12 slots), gender on `/tu-vi`
2. Click "Generate Chart" → iztro processes, SVG grid renders
3. View 12 palaces, click cell for details (name_vi, index, meaning)
4. Click "Get Interpretation" → Gemini analyzes chart
5. Save with full chart JSON

## Database Schema

### Core Tables
- **cards:** Card metadata (78 RWS cards), EN + VI meanings
- **readings:** Tarot readings with spread type, drawn cards JSON, AI interpretation
- **daily_reads:** Rate limit tracking (user_id + date → count)
- **journal:** Mood + notes per reading, linked to reading.id

### Extended Tables
- **numerology_readings:** Life Path, Destiny, Soul Urge, Personality numbers + interpretation
- **tuvi_readings:** Birth data, chart JSON, AI interpretation
- **subscriptions:** User tier (basic/premium), expiry date (future)

## Security & Performance

### Security
- **JWT Validation:** All API routes protected by `withAuth()` middleware
- **SQL Injection:** Prevented via prepared statements
- **Secrets:** API keys stored in Cloudflare environment, never in code
- **CORS:** Handled by Next.js, Cloudflare Workers transparent
- **Rate Limiting:** IP-based (via user_id or anonymous), 5 reads/day free

### Performance
- **Edge Caching:** Cloudflare automatically caches static assets
- **SSE Streaming:** Avoids response body size limits, progressive rendering
- **Lazy Loading:** Components code-split by route
- **Images:** Card JPGs stored in `/public/cards/{arcana}/{suit}/`, unoptimized (Cloudflare handles)
- **Database:** Indexes on user_id + created_at for fast history queries

## Deployment Architecture

```
┌─────────────┐         ┌──────────────┐         ┌──────────────┐
│  User (EN)  │────────▶│ Cloudflare   │────────▶│  D1 SQLite   │
│  Browser    │         │ Workers      │         │  Database    │
└─────────────┘         └──────────────┘         └──────────────┘
       │                        │                        │
       │ SSE /interpret         │ JWT verify             │ Queries
       │                        │                        │
       └────────────────────────┼────────────────────────┘
                                │
                     ┌──────────────────┐
                     │ Google Gemini    │
                     │ 2.0-Flash-Lite   │
                     │ (Streaming)      │
                     └──────────────────┘
```

## Development Workflow

1. **Local Dev:** `pnpm dev` → Next.js dev server on :3000
2. **Emulation:** `pnpm preview` → wrangler emulates Cloudflare environment
3. **Build:** `pnpm build:cf` → OpenNext.js builds for Cloudflare
4. **Deploy:** `pnpm deploy` → Runs post-build script + wrangler deploy
5. **Database:** `wrangler d1 execute tarot-vn-db --remote --file=migrations/XXXX.sql`

## Success Metrics

- ✅ **Load Time:** < 2s (Cloudflare edge, optimized assets)
- ✅ **AI Streaming:** First token < 500ms (Gemini latency)
- ✅ **Uptime:** 99.9% (Cloudflare SLA)
- ✅ **TypeScript Coverage:** 95%+ (strict mode enabled)
- ✅ **Accessibility:** WCAG 2.1 AA (semantic HTML, ARIA labels)

## Roadmap Highlights

**Current Phase:** Feature-complete MVP with all core systems
- ✅ Tarot reading (4 spreads, AI, chat)
- ✅ Numerology (Pythagorean, Vietnamese)
- ✅ Tử Vi (iztro, 12 palaces, Vietnamese labels)
- ✅ History + Journal
- ✅ Rate limiting + Premium gates
- ⏳ Enhanced UI polish (animations, transitions)
- ⏳ Localization (Vietnamese menus finalized)

**Future Ideas (Not Implemented)**
- Social sharing (reading summaries)
- Subscription payments (Stripe integration)
- Real user analytics (Cloudflare Analytics)
- Mobile app (React Native, shared types)
- Offline mode (PWA, IndexedDB cache)

## Team & Contribution

**Maintainer:** anhtuanpsu
**License:** MIT (inferred)
**Contributions:** Follow TypeScript strict mode, Tailwind conventions, commit message format
