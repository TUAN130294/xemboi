# Phase 1: D1 Schema & Migration

**Priority:** High (blocking phases 2 & 3)
**Status:** Pending

## Context

- Existing migrations: `0001-initial-schema.sql`, `0002-add-subscriptions.sql`
- Pattern: sequential numbered SQL files in `migrations/`
- D1 binding: `DB` (see `wrangler.jsonc`)

## Requirements

- Store numerology calculation results + AI interpretation per user
- Store Tu Vi chart data + AI interpretation per user
- Index by `user_id` + `created_at` (same pattern as `readings` table)

## Schema Design

### `numerology_readings` table

```sql
CREATE TABLE IF NOT EXISTS numerology_readings (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  full_name TEXT NOT NULL,
  date_of_birth TEXT NOT NULL,           -- YYYY-MM-DD
  life_path_number INTEGER NOT NULL,
  destiny_number INTEGER NOT NULL,
  soul_urge_number INTEGER NOT NULL,
  personality_number INTEGER NOT NULL,
  calculation_result TEXT NOT NULL,       -- JSON: full breakdown
  ai_interpretation TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_numerology_user ON numerology_readings(user_id, created_at DESC);
```

### `tuvi_readings` table

```sql
CREATE TABLE IF NOT EXISTS tuvi_readings (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  date_of_birth TEXT NOT NULL,           -- YYYY-MM-DD
  birth_hour_index INTEGER NOT NULL,     -- 0-11 (Chinese double-hours)
  gender TEXT NOT NULL CHECK(gender IN ('male','female')),
  chart_data TEXT NOT NULL,              -- JSON: full iztro chart
  ai_interpretation TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_tuvi_user ON tuvi_readings(user_id, created_at DESC);
```

## Implementation Steps

1. Create `migrations/0003-add-numerology-tuvi.sql` with both tables
2. Run locally: `pnpm wrangler d1 execute tarot-vn-db --local --file=migrations/0003-add-numerology-tuvi.sql`
3. Run production: `pnpm wrangler d1 execute tarot-vn-db --file=migrations/0003-add-numerology-tuvi.sql`

## Files to Create

- `migrations/0003-add-numerology-tuvi.sql`

## Success Criteria

- [ ] Migration file created with both tables
- [ ] Tables created locally without errors
- [ ] Indexes exist on `user_id, created_at DESC`
