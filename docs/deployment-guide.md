# Deployment Guide

**Production Environment:** Cloudflare Workers + D1 SQLite
**Production URL:** https://tarot-vn.anhtuanpsu.workers.dev
**Build Tool:** OpenNext.js (Next.js → Cloudflare adapter)

## Local Development Setup

### Prerequisites
- **Node.js:** v18+ (LTS recommended)
- **pnpm:** v8+ (package manager)
- **Wrangler:** v4.70+ (Cloudflare CLI, auto-installed via npm)
- **Git:** For version control

### Installation

```bash
# 1. Clone repository
git clone https://github.com/anhtuanpsu/tarot-vn.git
cd tarot-vn

# 2. Install dependencies
pnpm install

# 3. Create .env.local for local development
cat > .env.local << EOF
# Supabase (optional for local dev)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Google Gemini (required for AI interpretations)
GEMINI_API_KEY=your-gemini-api-key

# (Optional) Stripe for premium features
STRIPE_PUBLIC_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
EOF

# 4. Start local dev server
pnpm dev
# Open http://localhost:3000
```

### Environment Variables

#### Local Development (.env.local)
```bash
# Google Gemini API
GEMINI_API_KEY=AIzaSy...  # From https://aistudio.google.com

# Supabase (Optional - anonymous fallback works without it)
NEXT_PUBLIC_SUPABASE_URL=https://project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbG...

# Stripe (Optional - future payment integration)
STRIPE_PUBLIC_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
```

#### Production (Cloudflare Secrets)
Set via `wrangler secret put` (see Deployment section).

### Local Development Commands

```bash
# Dev server with hot reload
pnpm dev                    # http://localhost:3000

# Build for local testing
pnpm build                  # Generates .next/

# Emulate Cloudflare Workers locally
pnpm preview                # Emulates D1, Workers runtime
# Open http://localhost:8788

# Format & lint code
pnpm lint                   # ESLint check (no fix by default)

# Type checking
pnpm tsc --noEmit           # TypeScript check
```

## Database Setup (D1 SQLite)

### Initial Database Creation

```bash
# Create D1 database (if not exists)
wrangler d1 create tarot-vn-db

# Output will include:
# "database_id": "ace5d8f1-2b45-47d2-b9a3-2810ba9aef51"
```

### Update wrangler.jsonc

```json
{
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "tarot-vn-db",
      "database_id": "ace5d8f1-2b45-47d2-b9a3-2810ba9aef51"
    }
  ]
}
```

### Run Migrations

```bash
# Apply all migrations in order
wrangler d1 execute tarot-vn-db \
  --remote \
  --file=migrations/0001-initial-schema.sql

wrangler d1 execute tarot-vn-db \
  --remote \
  --file=migrations/0002-add-subscriptions.sql

wrangler d1 execute tarot-vn-db \
  --remote \
  --file=migrations/0003-add-numerology-tuvi.sql

# Verify schema
wrangler d1 execute tarot-vn-db --remote --command ".schema"
```

### Seed Card Data (Optional)

```bash
# If seed script exists, run:
wrangler d1 execute tarot-vn-db \
  --remote \
  --file=scripts/seed-cards.sql

# Or programmatically via POST /api/cards?seed=true
# (Only works in dev, requires admin token)
```

### Local D1 Testing

```bash
# Emulate D1 locally during pnpm preview
pnpm preview

# In another terminal, execute queries against local D1:
wrangler d1 execute tarot-vn-db --local --command "SELECT * FROM cards LIMIT 5"
```

## Building for Cloudflare

### Build Process

```bash
# 1. Build Next.js for Cloudflare Workers
pnpm build:cf

# Output:
# .open-next/
#   ├─ worker.js              (Cloudflare Worker entry point)
#   ├─ assets/                (Static files, deployed to edge)
#   └─ middleware.js          (SSR handler for dynamic routes)

# 2. The script calls: npx @opennextjs/cloudflare build
# This compiles Next.js to Cloudflare Workers format

# 3. Post-build processing (if scripts/post-build-cf.js exists)
node scripts/post-build-cf.js
```

### Build Configuration

**next.config.ts:**
```typescript
const nextConfig: NextConfig = {
  images: {
    unoptimized: true,  // ← Cloudflare handles optimization
  },
  bundlePagesRouterDependencies: true,  // Force webpack
};
```

**wrangler.jsonc:**
```jsonc
{
  "main": ".open-next/worker.js",
  "assets": {
    "directory": ".open-next/assets",
    "binding": "ASSETS"
  }
}
```

## Deployment to Production

### Prerequisites
- Cloudflare account with Workers enabled
- D1 database created (see Database Setup)
- Secrets configured (see below)
- **Important:** Update to OpenNext.js v4+ for Cloudflare compatibility

### Step 1: Configure Secrets

```bash
# Set Gemini API key
wrangler secret put GEMINI_API_KEY
# Paste your API key when prompted

# Set Supabase keys (if using authentication)
wrangler secret put NEXT_PUBLIC_SUPABASE_URL
wrangler secret put NEXT_PUBLIC_SUPABASE_ANON_KEY

# Verify secrets are set
wrangler secret list
```

### Step 2: Build

```bash
# Build Next.js for Cloudflare
pnpm build:cf

# Verify output exists
ls -la .open-next/
```

### Step 3: Deploy

```bash
# Option A: Using deployment script (recommended)
pnpm deploy
# Internally runs: node scripts/post-build-cf.js && wrangler deploy

# Option B: Manual deployment
wrangler deploy --yes

# Output:
# ✓ Uploaded tarot-vn
# ✓ Published to https://tarot-vn.anhtuanpsu.workers.dev
```

### Step 4: Verify Deployment

```bash
# Test the deployed site
curl https://tarot-vn.anhtuanpsu.workers.dev/

# Test an API route
curl -X GET https://tarot-vn.anhtuanpsu.workers.dev/api/cards \
  -H "Authorization: Bearer anonymous"

# Check logs
wrangler tail --env production
```

## Environment Variables & Secrets Management

### Cloudflare Environment Variables (wrangler.jsonc)

```json
{
  "vars": {
    "NEXT_PUBLIC_SUPABASE_URL": "https://project.supabase.co",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY": "eyJhbG..."
  }
}
```

### Cloudflare Secrets (Sensitive)

```bash
# Set via CLI
wrangler secret put GEMINI_API_KEY

# List all secrets
wrangler secret list

# Delete a secret
wrangler secret delete GEMINI_API_KEY
```

### Accessing in Code

**In Server-Side Routes (API):**
```typescript
import { getCloudflareContext } from '@opennextjs/cloudflare';

async function POST(req: AuthenticatedRequest) {
  const { env } = await getCloudflareContext({ async: true });

  // Access secret
  const apiKey = (env as CloudflareEnv).GEMINI_API_KEY;

  // Access variable
  const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
}
```

**In Client-Side Code:**
```typescript
// Only NEXT_PUBLIC_* variables are accessible
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
```

## Database Migrations

### Creating New Migrations

```bash
# 1. Create new migration file
cat > migrations/0004-add-feature-xyz.sql << 'EOF'
-- Migration 0004: Add feature XYZ

ALTER TABLE readings ADD COLUMN feature_data TEXT;

CREATE INDEX IF NOT EXISTS idx_readings_feature
  ON readings(feature_data);
EOF

# 2. Test locally
wrangler d1 execute tarot-vn-db --local --file=migrations/0004-add-feature-xyz.sql

# 3. Apply to production
wrangler d1 execute tarot-vn-db --remote --file=migrations/0004-add-feature-xyz.sql

# 4. Commit to git
git add migrations/0004-add-feature-xyz.sql
git commit -m "feat(db): add feature XYZ migration"
```

### Migration Best Practices

✅ **DO:**
- Use `IF NOT EXISTS` to make migrations idempotent
- Include clear comments in SQL
- Test locally before production
- Keep migrations small and focused
- Use `PRAGMA foreign_keys = ON` for referential integrity

❌ **DON'T:**
- Drop tables without backup
- Change column types without testing
- Mix multiple unrelated changes
- Deploy untested migrations

## Troubleshooting

### Issue: Local dev server won't start

```bash
# Clear cache
rm -rf .next/ node_modules/.vite
pnpm install
pnpm dev
```

### Issue: D1 database not connecting

```bash
# Check binding in wrangler.jsonc
wrangler d1 info tarot-vn-db

# Test connection locally
pnpm preview  # Should show D1 binding

# Verify in API route
# getD1() should return valid binding
```

### Issue: Gemini API key not working

```bash
# Verify key is set
wrangler secret list
# Should show GEMINI_API_KEY

# Test locally with .env.local
GEMINI_API_KEY=your-key pnpm preview

# Check API key permissions
# Visit: https://aistudio.google.com/app/apikey
# Ensure "Gemini 2.5 Flash Preview" is enabled
# (Upgraded from Gemini 2.0 Flash Lite to Gemini 2.5 Flash Preview for better multi-turn reasoning)
```

### Model Configuration

**Current Model:** `gemini-2.5-flash-preview-05-20`
**Previous:** `gemini-3.1-flash-lite-preview`

**Configuration (src/lib/ai/gemini-client.ts):**
```typescript
generationConfig: {
  temperature: 0.7,        // Increased from 0.4 for more nuanced responses
  topP: 0.95,              // Increased from 0.9 for better diversity
  maxOutputTokens: 65536
}
```

**Why Upgraded:** Gemini 2.5 Flash provides superior multi-turn chat reasoning for follow-up questions, advanced numerology analysis with CHECKPOINT markers, and better context retention.

### Issue: SSE stream not working

**Symptom:** Interpretation shows nothing, or "TypeError: body is null"

**Solution:**
```typescript
// WRONG: Initialize ReadableStream inside getResponse
const stream = new ReadableStream({
  async start(controller) {
    const model = await getGeminiModel();  // ← TOO LATE
  }
});

// CORRECT: Get model before ReadableStream
const model = await getGeminiModel();  // ← FIRST
const stream = new ReadableStream({
  async start(controller) {
    // Now use model
  }
});
```

### Issue: Cloudflare timeout (60s limit)

**Symptom:** Long-running AI interpretation gets cut off

**Solution:**
- SSE streams are designed to avoid 60s timeout
- Ensure stream tokens arrive frequently (every 1-2 seconds)
- Implement client-side timeout handling:

```typescript
const abortController = new AbortController();
const timeout = setTimeout(() => abortController.abort(), 55000);  // 55s

fetch('/api/reading/interpret', { signal: abortController.signal });
```

### Issue: Static assets not serving

```bash
# Check .open-next/assets exists
ls -la .open-next/assets/

# Verify wrangler.jsonc assets config
cat wrangler.jsonc | grep -A2 "assets"

# Re-deploy if missing
pnpm build:cf
pnpm deploy
```

## Performance Monitoring

### Cloudflare Analytics

```bash
# View real-time logs
wrangler tail --env production

# Check worker metrics (via Cloudflare Dashboard)
# Workers → Analytics → tarot-vn
# View: Requests, CPU Time, Status Codes
```

### D1 Query Performance

```bash
# Analyze slow queries
wrangler d1 execute tarot-vn-db --remote \
  --command "EXPLAIN QUERY PLAN SELECT * FROM readings WHERE user_id = ?"

# Verify indexes exist
wrangler d1 execute tarot-vn-db --remote \
  --command ".indexes"
```

### Web Vitals (Client-Side)

Add to `src/lib/analytics.ts`:

```typescript
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

getCLS(console.log);  // Cumulative Layout Shift
getFID(console.log);  // First Input Delay
getFCP(console.log);  // First Contentful Paint
getLCP(console.log);  // Largest Contentful Paint
getTTFB(console.log); // Time to First Byte
```

## Scaling & Cost Optimization

### Cloudflare Workers Pricing
- **Requests:** 100,000 free/day, then $0.50 per million
- **CPU Time:** 50ms/request free, then charged per millisecond
- **Durable Objects:** $0.15/GB-month (not used currently)
- **D1 Database:** $0.75 per million reads + $1.50 per million writes

### Cost Optimization
✅ **Enable Caching:**
```typescript
// Cache card library (rarely changes)
response.headers.set('Cache-Control', 'public, max-age=86400');  // 24 hours
```

✅ **Reduce Database Queries:**
- Load all 78 cards on app start, cache in Zustand
- Batch journal entries before writing

✅ **Optimize Bundle Size:**
```bash
# Analyze bundle
npm install -g webpack-bundle-analyzer
# (future: integrate with build)
```

## Rollback & Emergency Procedures

### Rollback to Previous Version

```bash
# Option 1: Revert code & re-deploy
git revert HEAD
pnpm build:cf
pnpm deploy

# Option 2: Check git history
git log --oneline  # Find previous good commit
git checkout abc123
pnpm build:cf
pnpm deploy

# Option 3: Use Cloudflare Worker Versions
# (Manual via Cloudflare Dashboard → Workers → Versions)
```

### Emergency: Disable AI Interpretations

If Gemini API is down:

```typescript
// In lib/ai/gemini-client.ts
export async function getGeminiModel() {
  throw new Error('AI service temporarily disabled');
}

// Falls back to getFallbackInterpretation() automatically
// Users see static meanings instead of AI
```

### Emergency: Database Issue

```bash
# Backup current database
wrangler d1 export tarot-vn-db > backup-2026-03-04.sql

# Restore from backup (if corrupted)
wrangler d1 execute tarot-vn-db --remote --file=backup-2026-03-04.sql
```

## Post-Deployment Checklist

- [ ] Verify all 3 features work (Tarot, Numerology, Tử Vi)
- [ ] Test card draw + interpretation (SSE streaming)
- [ ] Test numerology calculation
- [ ] Test history/journal save & load
- [ ] Check mobile responsiveness
- [ ] Monitor error logs for 24 hours
- [ ] Verify rate limiting (5 reads/day)
- [ ] Test anonymous fallback (no auth)
- [ ] Check Cloudflare Analytics dashboard
- [ ] Document any issues in GitHub Issues

## Maintenance Schedule

### Daily
- Monitor Cloudflare tail logs for errors
- Check D1 query performance

### Weekly
- Review error rates in Cloudflare Analytics
- Check Web Vitals metrics
- Verify backups (if enabled)

### Monthly
- Dependency updates (pnpm update)
- Security patches
- Review user feedback
- Optimize slow queries

### Quarterly
- Major version upgrades (Next.js, React, TypeScript)
- Full regression testing
- Performance profiling

---

**Last Updated:** 2026-03-04
**Maintained by:** anhtuanpsu
**Support:** GitHub Issues or email
