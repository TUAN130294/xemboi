# Numerology & Tu Vi Feature Implementation Plan

**Created:** 2026-03-04
**Status:** Pending
**Scope:** Add `/numerology` and `/tu-vi` pages with AI interpretation, D1 persistence

## Overview

Extend the Tarot VN app with two new divination features:
1. **Than So Hoc (Numerology)** — Pythagorean calculation, pure JS, 4 result cards + AI interpretation
2. **Tu Vi (Zi Wei Dou Shu)** — via `iztro` npm library, 12-palace grid + AI interpretation

Both follow existing patterns: Zustand stores, `useSseStream` hook, `withAuth` middleware, D1 persistence, glassmorphism UI.

## Architecture Decisions

- **AI prompts:** Separate prompt builders per feature (not shared with tarot)
- **API routes:** `/api/numerology/interpret` and `/api/tu-vi/interpret` (SSE, same pattern as `/api/reading/interpret`)
- **DB:** New `numerology_readings` and `tuvi_readings` tables in D1 via migration `0003`
- **Stores:** `numerology-store.ts` and `tuvi-store.ts` (Zustand, same pattern as `reading-store.ts`)
- **iztro:** Client-side chart generation (pure computation, no API calls)

## Phases

| # | Phase | File | Status |
|---|-------|------|--------|
| 1 | D1 Schema & Migration | `phase-01-db-schema.md` | Pending |
| 2 | Numerology Feature | `phase-02-numerology.md` | Pending |
| 3 | Tu Vi Feature | `phase-03-tuvi.md` | Pending |
| 4 | Navigation & Integration | `phase-04-navigation-integration.md` | Pending |

## Dependencies

- `iztro` npm package (for Tu Vi chart generation)
- No other new dependencies needed (Gemini client, SSE hook, auth middleware all reusable)

## Key Patterns to Follow

- SSE streaming: `src/app/api/reading/interpret/route.ts`
- Zustand store: `src/stores/reading-store.ts`
- Stream consumer hook: `src/hooks/use-sse-stream.ts`
- Auth middleware: `src/lib/auth/auth-middleware.ts` (`withAuth` HOF)
- AI prompt builder: `src/lib/ai/tarot-prompt.ts`
- D1 access: `src/lib/db/d1-client.ts` (`getD1()`)
