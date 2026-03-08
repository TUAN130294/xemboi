# System Architecture

**Last Updated:** 2026-03-04
**Deployment:** Cloudflare Workers (Edge Computing)
**Database:** SQLite via Cloudflare D1

## Architecture Diagram (ASCII)

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER BROWSER                             │
│  (React 19 + TypeScript, Zustand stores, Framer Motion)         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ HTTPS
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│               CLOUDFLARE GLOBAL EDGE NETWORK                     │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │        Cloudflare Workers (Serverless)                  │   │
│  │  • Route: /api/* → Next.js App Router handlers          │   │
│  │  • Route: /* → Static assets (HTML, CSS, JS, images)   │   │
│  │  • Response streaming (SSE for AI interpretations)      │   │
│  │  • JWT validation & anonymous fallback                 │   │
│  └─────────────────────────────────────────────────────────┘   │
│                              │                                   │
│                              ├──────────────┐                   │
│                              ▼              ▼                   │
│  ┌──────────────────┐  ┌──────────────────────────────────┐   │
│  │ D1 SQLite DB     │  │ Static Assets                     │   │
│  │  (Durable)       │  │ • /public/cards/*.jpg             │   │
│  │  • readings      │  │ • _next/static/*                 │   │
│  │  • cards         │  │ (Edge cache, 24hr TTL)           │   │
│  │  • journal       │  └──────────────────────────────────┘   │
│  │  • daily_reads   │                                         │
│  │  • subscriptions │                                         │
│  └──────────────────┘                                         │
│                                                                │
└─────────────────────────────────────────────────────────────────┘
                              │
                              └─────────────────┐
                                                ▼
                    ┌───────────────────────────────────────┐
                    │  EXTERNAL SERVICES (Internet)        │
                    ├───────────────────────────────────────┤
                    │ • Google Gemini 2.0-Flash-Lite API   │
                    │ • Supabase Auth (OAuth providers)    │
                    │ • (Future) Stripe Payments          │
                    └───────────────────────────────────────┘
```

## Data Flow: Tarot Reading → Interpretation

```
1. USER INITIATES READING
   ┌──────────────────────┐
   │ Select Spread Type   │
   │ (Optional: Question) │
   └──────────┬───────────┘
              │
              ▼
2. DRAW CARDS (Client-Side)
   ┌──────────────────────┐
   │ GET /api/cards       │◄─── Fetch deck (cached)
   │ Shuffle (Fisher-Yates)
   │ Draw N cards         │
   │ Zustand: update store
   └──────────┬───────────┘
              │
              ▼
3. DISPLAY CARDS (with animation)
   ┌──────────────────────┐
   │ <SpreadRenderer>     │
   │ <TarotCard>          │
   │ Framer Motion reveal │
   └──────────┬───────────┘
              │
              ▼
4. USER CLICKS "INTERPRET"
   ┌──────────────────────┐
   │ POST /api/reading    │◄─── Save reading, get ID
   │ readingStore update  │
   └──────────┬───────────┘
              │
              ▼
5. SSE STREAM INTERPRETATION
   ┌──────────────────────┐
   │ POST /api/reading/   │
   │   interpret          │
   │ (SSE ReadableStream) │
   │ withAuth()           │
   │ getGeminiModel()     │
   │ stream tokens →      │
   │   readingStore       │
   └──────────┬───────────┘
              │
              ▼
6. DISPLAY INTERPRETATION
   ┌──────────────────────┐
   │ <AIStreamDisplay>    │
   │ Token by token       │
   │ Smooth rendering     │
   └──────────┬───────────┘
              │
              ▼
7. FOLLOW-UP QUESTIONS (Optional, max 5)
   ┌──────────────────────┐
   │ POST /api/reading/   │
   │   chat               │
   │ (SSE stream)         │
   │ readingStore: add msg│
   └──────────┬───────────┘
              │
              ▼
8. SAVE JOURNAL ENTRY (Optional)
   ┌──────────────────────┐
   │ POST /api/journal    │
   │ mood + notes         │
   │ link to reading.id   │
   └──────────────────────┘
```

## SSE Streaming Pattern (Critical for Cloudflare)

### Why SSE?
- Avoids response body size limits
- Progressive rendering (user sees tokens arrive)
- Non-blocking UI (doesn't freeze during 10-second interpretation)

### Implementation
```typescript
// CORRECT: Get model BEFORE creating ReadableStream
async function POST(req: AuthenticatedRequest, ctx) {
  const model = await getGeminiModel();  // ← MUST BE HERE

  const stream = new ReadableStream({
    async start(controller) {
      try {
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
}
```

### Client-Side Consumption
```typescript
// Hook: useSSEStream
async function useSSEStream(url: string, method: 'POST'|'GET', body?: object) {
  const response = await fetch(url, {
    method,
    headers: { 'Authorization': `Bearer ${token}` },
    body: body ? JSON.stringify(body) : undefined
  });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value);
    setInterpretation(prev => prev + chunk);  // Zustand update
  }
}
```

## Authentication Flow

### JWT Verification
```
Browser Request
    │
    ├─ Header: Authorization: Bearer <jwt>
    │
    ▼
withAuth() HOF
    ├─ Extract token
    ├─ Call verifyJWT()
    │   ├─ Use jose library (JWKS from Supabase)
    │   └─ Return payload (sub, email, aud)
    ├─ Attach user to request
    └─ Call handler()

ERROR: No JWT?
    └─ Use ANONYMOUS_USER fallback
    └─ Continue (dev-friendly)
```

### Rate Limiting (Anonymous Bypass)
```typescript
async function checkDailyLimit(user_id: string) {
  // Bypass for anonymous users (dev/demo)
  if (user_id === 'anonymous') return true;

  const db = await getD1();
  const today = new Date().toISOString().split('T')[0];

  const row = await db
    .prepare(`SELECT count FROM daily_reads WHERE user_id = ? AND date = ?`)
    .bind(user_id, today)
    .first();

  const count = row?.count ?? 0;
  return count < 5;  // 5 free reads per day
}
```

## Database Architecture

### Schema (D1 SQLite)

**Table: cards**
```sql
CREATE TABLE cards (
  id INTEGER PRIMARY KEY,
  name_en TEXT,
  name_vi TEXT,
  arcana TEXT CHECK(arcana IN ('major', 'minor')),
  suit TEXT CHECK(suit IN ('cups', 'wands', 'swords', 'pentacles')),
  number INTEGER,
  image_key TEXT,
  meaning_upright_vi TEXT,
  meaning_reversed_vi TEXT,
  meaning_upright_en TEXT,
  meaning_reversed_en TEXT,
  keywords_vi TEXT DEFAULT '[]',
  keywords_en TEXT DEFAULT '[]'
);
```

**Table: readings**
```sql
CREATE TABLE readings (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  spread_type TEXT CHECK(spread_type IN ('one_card','three_card','yes_no','celtic_cross')),
  question TEXT,
  cards_drawn TEXT NOT NULL,  -- JSON array of DrawnCard
  ai_interpretation TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_readings_user ON readings(user_id, created_at DESC);
```

**Table: daily_reads (Rate Limiting)**
```sql
CREATE TABLE daily_reads (
  user_id TEXT NOT NULL,
  date TEXT NOT NULL,
  count INTEGER DEFAULT 0,
  PRIMARY KEY (user_id, date)
);
```

**Table: journal**
```sql
CREATE TABLE journal (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  reading_id TEXT REFERENCES readings(id),
  note TEXT,
  mood TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_journal_user ON journal(user_id, created_at DESC);
```

**Table: numerology_readings**
```sql
CREATE TABLE numerology_readings (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  full_name TEXT NOT NULL,
  date_of_birth TEXT NOT NULL,
  life_path_number INTEGER,
  destiny_number INTEGER,
  soul_urge_number INTEGER,
  personality_number INTEGER,
  calculation_result TEXT NOT NULL,  -- JSON
  ai_interpretation TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Table: tuvi_readings**
```sql
CREATE TABLE tuvi_readings (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  date_of_birth TEXT NOT NULL,
  birth_hour_index INTEGER,
  gender TEXT CHECK(gender IN ('male', 'female')),
  chart_data TEXT NOT NULL,  -- iztro chart JSON
  ai_interpretation TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Query Patterns

All queries use **prepared statements** for security:

```typescript
const db = await getD1();

// INSERT
const result = await db
  .prepare(`INSERT INTO readings (id, user_id, ...) VALUES (?, ?, ...)`)
  .bind(uuid, userId, ...)
  .run();

// SELECT
const row = await db
  .prepare(`SELECT * FROM readings WHERE id = ?`)
  .bind(readingId)
  .first();

// UPDATE
await db
  .prepare(`UPDATE readings SET ai_interpretation = ? WHERE id = ?`)
  .bind(interpretation, readingId)
  .run();
```

## State Machine Architecture

Uses custom lightweight FSM on Zustand (not XState). Located in `src/lib/state-machine/`.

**Core Files:**
- `types.ts` — Guard, TransitionAction, TransitionDef, MachineDefinition types
- `create-state-machine.ts` — `createStateMachine()` utility (~40 LOC)
- `reading-machine.ts` — Reading flow definition
- `numerology-machine.ts` — Numerology flow definition
- `tuvi-machine.ts` — Tử Vi flow definition

**Pattern:**
1. Define machine with states & transitions
2. Call `createStateMachine(definition)` in store
3. Transition via `machine.transition(phase, event, context)`
4. Guards validate context before transition
5. Actions (exception-only) return context patches

**State Flows:**
- **Reading:** `idle → question → spread → selecting → manifesting → revealing → interpreting → complete`
- **Numerology:** `input → calculating → interpreting → complete`
- **Tử Vi:** `input → generating → interpreting → complete`

## State Management (Zustand Stores)

### Reading Store (with State Machine)
```typescript
interface ReadingStore {
  // State
  spreadType: SpreadType;
  drawnCards: DrawnCard[];
  interpretation: string;
  chatMessages: ChatMessage[];
  phase: 'idle' | 'question' | 'spread' | 'selecting' | 'manifesting' | 'revealing' | 'interpreting' | 'complete';

  // Actions
  setSpreadType(type: SpreadType);
  setDrawnCards(cards: DrawnCard[]);
  appendInterpretation(text: string);
  addChatMessage(msg: ChatMessage);
  send(event: ReadingEvent);  // ← State machine transition
  reset();
}
```

### Numerology Store (with State Machine)
```typescript
interface NumerologyStore {
  // State
  input: { fullName: string; dateOfBirth: string };
  results: {
    lifePathNumber: number;
    destinyNumber: number;
    soulUrgeNumber: number;
    personalityNumber: number;
    maturityNumber?: number;
    bridgeNumber?: number;
    // ... advanced numbers
  };
  interpretation: string;
  phase: 'idle' | 'input' | 'calculating' | 'interpreting' | 'complete';

  // Actions
  setInput(input);
  setResults(results);
  setInterpretation(text);
  send(event: NumerologyEvent);  // ← State machine transition
}
```

**Advanced Numbers Included:**
- Maturity Number, Bridge Number
- Hidden Passion, Rational Thought
- Karmic Lessons, Inclusion Table
- Pinnacles, Challenges, Life Cycles
- Karmic Debt Detection (13, 14, 16, 19)

### Auth Store
```typescript
interface AuthStore {
  // State
  user: { sub: string; email: string } | null;
  token: string | null;
  isAuthenticated: boolean;
  tier: 'basic' | 'premium';

  // Actions
  login(provider: 'google' | 'github');
  logout();
  setUser(user);
}
```

### UI Store
```typescript
interface UIStore {
  // State
  modals: {
    auth: boolean;
    upgrade: boolean;
    cardDetail: boolean;
  };
  darkMode: boolean;
  loading: boolean;

  // Actions
  openModal(name);
  closeModal(name);
  toggleDarkMode();
}
```

## Component Hierarchy

```
<RootLayout>
  ├─ <AuthProvider>
  │   ├─ <Header>
  │   │   ├─ <Logo>
  │   │   └─ <AuthButton>
  │   │
  │   ├─ <CosmicBackground>
  │   ├─ <FogEffect>
  │   │
  │   ├─ <MainContent>
  │   │   ├─ <ReadingPage>
  │   │   │   ├─ <SpreadSelector>
  │   │   │   ├─ <QuestionInput>
  │   │   │   ├─ <SpreadRenderer>
  │   │   │   │   └─ <TarotCard> ×N
  │   │   │   ├─ <AIStreamDisplay>
  │   │   │   ├─ <ReadingActions>
  │   │   │   └─ <ReadingChat>
  │   │   │
  │   │   ├─ <NumerologyPage>
  │   │   │   ├─ <NumerologyInputForm>
  │   │   │   └─ <NumerologyResultsGrid>
  │   │   │       └─ <NumerologyResultCard> ×4
  │   │   │
  │   │   ├─ <TuviPage>
  │   │   │   ├─ <TuviInputForm>
  │   │   │   └─ <TuviChartGrid>
  │   │   │       └─ <TuviPalaceCell> ×12
  │   │   │
  │   │   └─ <HistoryPage>
  │   │       └─ <HistoryTimeline>
  │   │           └─ <HistoryCard> ×N
  │   │
  │   ├─ <BottomNav>
  │   │   ├─ Reading
  │   │   ├─ Numerology
  │   │   ├─ Tử Vi
  │   │   ├─ History
  │   │   └─ Journal
  │   │
  │   └─ <ModalController>
  │       ├─ <AuthModal>
  │       ├─ <PremiumGate>
  │       ├─ <CardDetailModal>
  │       └─ <UpgradeModal>
  │
  └─ <Toasts/Notifications>
```

## Chat Architecture (Multi-turn)

**Chat Routes:**
- `POST /api/reading/chat` — Follow-up questions on tarot reading (max 5)
- `POST /api/tu-vi/chat` — Follow-up questions on Tử Vi chart (max 5)

**Implementation:**
1. Accept `{ reading_id, message, history }` in request body
2. Fetch reading from D1 (includes cards, spread type, etc.)
3. Build system prompt with reading context
4. Create chat history: system acknowledgment + previous messages (last 8)
5. Call `model.startChat({ history })` then `chat.sendMessageStream(message)`
6. Stream response tokens back to client
7. Client appends to local chat history for next request

**Critical:** Sanitize message content (max 300 chars), limit history length (last 8 msgs), enforce max 5 follow-ups.

**System Prompts:** Direct Q&A focused, NOT verbose mystical responses. Include specific card names & palace names for relevance.

## API Contract Examples

### POST /api/reading — Create & Draw
```json
REQUEST:
{
  "spread_type": "three_card",
  "question": "What guidance do I need?"
}

RESPONSE:
{
  "id": "uuid-123",
  "spread_type": "three_card",
  "cards_drawn": [
    {
      "card_id": 15,
      "position": 0,
      "reversed": false,
      "position_label": "Past"
    },
    { "card_id": 32, "position": 1, "reversed": true, "position_label": "Present" },
    { "card_id": 7, "position": 2, "reversed": false, "position_label": "Future" }
  ],
  "created_at": "2026-03-04T22:45:00Z"
}
```

### POST /api/reading/interpret — SSE Stream
```
REQUEST:
{
  "reading_id": "uuid-123"
}

RESPONSE (text/event-stream):
The Three of Cups speaks to collaboration and celebration in your past...
This suggests a period of joy and connection...
Currently, you're in a phase of reflection or withdrawal...
[continues streaming...]
```

### POST /api/numerology — Calculate
```json
REQUEST:
{
  "full_name": "Nguyễn Văn A",
  "date_of_birth": "1990-01-15"
}

RESPONSE:
{
  "id": "uuid-456",
  "life_path_number": 7,
  "destiny_number": 11,
  "soul_urge_number": 4,
  "personality_number": 3,
  "calculation_result": {
    "fullName": "NGUYENVANA",
    "dateOfBirth": "1990-01-15",
    "...": "..."
  },
  "created_at": "2026-03-04T22:45:00Z"
}
```

### POST /api/tu-vi — Generate Chart
```json
REQUEST:
{
  "date_of_birth": "1990-01-15",
  "birth_hour_index": 3,
  "gender": "male"
}

RESPONSE:
{
  "id": "uuid-789",
  "chart_data": {
    "surnama": "...",
    "palaces": [
      { "index": 0, "name_vi": "Mệnh", "stars": ["..." ] },
      ...
    ]
  },
  "created_at": "2026-03-04T22:45:00Z"
}
```

## Security Model

### API Security
✅ **JWT Validation** — Every route protected by `withAuth()` middleware
✅ **Prepared Statements** — All DB queries use `.bind()` to prevent SQL injection
✅ **Rate Limiting** — 5 readings/day per user (enforced at DB level)
✅ **Secret Management** — API keys in Cloudflare environment (never in code)
✅ **HTTPS Only** — Cloudflare enforces TLS on all requests

### Client-Side Security
✅ **CSP Headers** — Next.js/Cloudflare handle Content-Security-Policy
✅ **XSS Prevention** — React auto-escapes JSX, no dangerouslySetInnerHTML
✅ **CORS** — Next.js API routes implicitly handle same-origin
✅ **Token Storage** — JWT in localStorage (consider httpOnly cookie in future)

## Performance Optimization

### Edge Caching
```
Static Assets (/public/cards/*, _next/static/*)
  └─ Cached by Cloudflare edge (24hr TTL, geographically distributed)

API Routes
  └─ NOT cached (user-specific, auth-protected)
```

### Database Indexing
```sql
-- Fast history queries
CREATE INDEX idx_readings_user ON readings(user_id, created_at DESC);
CREATE INDEX idx_journal_user ON journal(user_id, created_at DESC);
CREATE INDEX idx_numerology_user ON numerology_readings(user_id, created_at DESC);
```

### Frontend Optimization
- Code-splitting: Next.js App Router lazy loads per route
- Image optimization: Disabled (Cloudflare handles), unoptimized: true in config
- Tree-shaking: Zustand & framer-motion are leaf dependencies

## Deployment Pipeline

```
Local Dev (pnpm dev)
    ↓ (test locally)
wrangler preview (emulate Cloudflare)
    ↓ (test with D1, Workers runtime)
pnpm build:cf (OpenNext.js build)
    ├─ Generates .open-next/worker.js
    ├─ Generates .open-next/assets/
    └─ Outputs ready for Cloudflare
    ↓
wrangler deploy
    ├─ Uploads worker.js to Workers
    ├─ Uploads static assets to edge
    └─ Production: https://tarot-vn.anhtuanpsu.workers.dev
```

## Monitoring & Observability (Future)

- **Logs:** Cloudflare Tail (real-time), Workers Analytics
- **Errors:** Sentry integration (optional)
- **Performance:** Web Vitals tracking (CLS, LCP, FID)
- **Database:** D1 query analytics (Cloudflare dashboard)

---

**Diagram Legend:**
```
┌──────┐  = Component boundary
│      │
└──────┘

    ▼   = Data flow direction
    ▲
    ├   = Branch point
    └   = Connection
```
