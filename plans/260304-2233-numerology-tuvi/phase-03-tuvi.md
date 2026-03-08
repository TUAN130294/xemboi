# Phase 3: Tu Vi (Zi Wei Dou Shu) Feature

**Priority:** High
**Status:** Pending
**Depends on:** Phase 1

## Context

- [SSE pattern](../../src/app/api/reading/interpret/route.ts)
- `iztro` npm library: generates Zi Wei Dou Shu charts from birth data
- [iztro docs](https://github.com/SylarLong/iztro) — `astro.astrolabeBySolarDate()`

## Key Insights

- `iztro` is pure JS, runs client-side or server-side — no external API
- Input: solar date (YYYY-M-D), hour index (0-11), gender ('male'/'female')
- Output: `FunctionalAstrolabe` with 12 palaces, each containing stars with brightness levels
- Chinese double-hours: Tý(0), Sửu(1), Dần(2), Mão(3), Thìn(4), Tỵ(5), Ngọ(6), Mùi(7), Thân(8), Dậu(9), Tuất(10), Hợi(11)
- Chart is computationally intensive but fast (~ms) — generate on client, send to server for save

## Architecture

```
src/lib/tuvi/
  tuvi-chart-generator.ts      -- wrapper around iztro API
  tuvi-palace-labels.ts        -- Vietnamese labels for 12 palaces & stars

src/lib/ai/
  tuvi-prompt.ts               -- AI prompt builder for Tu Vi interpretation

src/stores/
  tuvi-store.ts                -- Zustand store

src/types/
  tuvi.ts                      -- TypeScript types

src/app/tu-vi/
  page.tsx                     -- main page

src/app/api/tu-vi/
  route.ts                     -- POST: save chart to D1
  interpret/route.ts           -- POST: SSE AI interpretation

src/components/tuvi/
  tuvi-input-form.tsx          -- DOB + hour + gender form
  tuvi-palace-cell.tsx         -- single palace cell with stars
  tuvi-chart-grid.tsx          -- 12-palace grid layout
```

## iztro Integration (`tuvi-chart-generator.ts`)

```ts
import { astro } from 'iztro';

export function generateTuViChart(solarDate: string, hourIndex: number, gender: 'male' | 'female') {
  const astrolabe = astro.astrolabeBySolarDate(solarDate, hourIndex, gender === 'male' ? '男' : '女');
  return {
    palaces: astrolabe.palaces.map(p => ({
      name: p.name,          // Chinese palace name
      majorStars: p.majorStars.map(s => ({ name: s.name, brightness: s.brightness })),
      minorStars: p.minorStars.map(s => ({ name: s.name, brightness: s.brightness })),
      // ... additional fields as needed
    })),
    soulPalace: astrolabe.soul,
    bodyPalace: astrolabe.body,
  };
}
```

- Map Chinese palace/star names → Vietnamese using static lookup in `tuvi-palace-labels.ts`

## Vietnamese Palace Labels (`tuvi-palace-labels.ts`)

12 palaces: Mệnh, Huynh Đệ, Phu Thê, Tử Tức, Tài Bạch, Tật Ách, Thiên Di, Nô Bộc, Quan Lộc, Điền Trạch, Phúc Đức, Phụ Mẫu

Map Chinese names from iztro output → Vietnamese display names.

## API Routes

### `POST /api/tu-vi` — Save chart
- Auth: `withAuth`
- Body: `{ date_of_birth, birth_hour_index, gender, chart_data }` (chart generated client-side)
- Insert into `tuvi_readings`, return `{ id }`

### `POST /api/tu-vi/interpret` — SSE AI stream
- Auth: `withAuth`
- Body: `{ tuvi_reading_id }`
- Fetch row from D1, build prompt from `chart_data` JSON, stream Gemini
- Save `ai_interpretation` on completion

## Zustand Store (`tuvi-store.ts`)

```ts
type TuViPhase = 'idle' | 'input' | 'generating' | 'interpreting' | 'complete';
// Fields: phase, readingId, dateOfBirth, birthHourIndex, gender, chartData, interpretation
```

## 12-Palace Grid Layout (`tuvi-chart-grid.tsx`)

Traditional 4x4 grid with center empty (or info area):

```
|  巳  |  午  |  未  |  申  |
|  辰  |           |  酉  |
|  卯  |           |  戌  |
|  寅  |  丑  |  子  |  亥  |
```

CSS Grid: `grid-cols-4 grid-rows-4`, center 2x2 spans for chart title/summary. Each cell shows palace name (Vietnamese), major stars, minor stars with brightness indicators.

## AI Prompt (`tuvi-prompt.ts`)

Vietnamese prompt. System: "Tu Vi expert" persona. Input: birth info, 12 palaces with stars. Request comprehensive interpretation covering Menh cung (life palace), key palaces, star interactions. ~500 words.

## Implementation Steps

1. Install `iztro`: `pnpm add iztro`
2. Create `src/types/tuvi.ts`
3. Create `src/lib/tuvi/tuvi-chart-generator.ts`
4. Create `src/lib/tuvi/tuvi-palace-labels.ts` — Vietnamese mappings
5. Create `src/lib/ai/tuvi-prompt.ts`
6. Create `src/stores/tuvi-store.ts`
7. Create `src/app/api/tu-vi/route.ts`
8. Create `src/app/api/tu-vi/interpret/route.ts`
9. Create `src/components/tuvi/tuvi-input-form.tsx`
10. Create `src/components/tuvi/tuvi-palace-cell.tsx`
11. Create `src/components/tuvi/tuvi-chart-grid.tsx`
12. Create `src/app/tu-vi/page.tsx`
13. Test: verify chart generation for known birth data, grid layout, SSE, D1 save

## Risk Assessment

- **iztro bundle size:** Library may be large; use dynamic import (`next/dynamic`) to code-split
- **iztro Cloudflare Workers compat:** Chart generation should happen client-side to avoid Workers runtime issues; only JSON saved server-side
- **Chinese→Vietnamese mapping:** May need manual verification of star name translations

## Success Criteria

- [ ] iztro generates correct charts for known birth data
- [ ] 12-palace grid renders correctly on desktop and mobile
- [ ] Vietnamese labels display for all palaces and major stars
- [ ] API saves chart JSON to D1
- [ ] SSE streaming AI interpretation works
- [ ] Mobile responsive with glassmorphism theme
