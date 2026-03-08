# Debugger Report: Reading Page — Card Flip Does Nothing

**Date:** 2026-03-04
**Slug:** reading-flip-broken

---

## Executive Summary

Cards flip visually (Framer Motion 3D animation works) but nothing happens afterward because:

1. **`cardData` is always empty** — `setCardData` is never called anywhere after the API returns.
   All spread components (`SpreadOneCard`, `SpreadThreeCard`, etc.) do `cardData.find(c => c.id === drawn.card_id)` → always `undefined` → `return null` → **cards never render at all in the `revealing` phase**.

2. **`handleAllRevealed` is a dead function** — defined in the page but never connected to a state change; the `setTimeout` trick is fragile and the `allRevealed` dependency is stale inside the closure.

3. **`startInterpretation` sets phase to `"complete"` immediately** after `await startSse(...)`, which means it races with the SSE stream. The `useEffect` that persists `sseText` into the store runs _after_ phase transitions to `"complete"`, making interpretation state unreliable.

4. **Double `setSpread` call in `SpreadSelector`** — cosmetic but redundant.

---

## Root Causes in Detail

### Bug 1 (Critical): `cardData` never populated — cards never render

**File:** `src/hooks/use-reading-flow.ts`, lines 52–54

```ts
const data = await res.json();
setReadingId(data.id);
setCards(data.cards_drawn);          // ← DrawnCard[] stored
// setCardData(...)  ← NEVER CALLED
```

The API response from `POST /api/reading` returns only `cards_drawn` (array of `{ card_id, position, reversed, position_label }`). It does NOT return full `Card` objects (`name_en`, `name_vi`, `arcana`, `image_key`, etc.).

The store has `cardData: Card[]` and `setCardData` for full card objects, but `use-reading-flow.ts` never fetches from `/api/cards` and never calls `setCardData`.

Every spread component does:
```ts
const card = cardData.find((c) => c.id === drawn.card_id);  // cardData = []
if (!drawn || !card) return null;                            // always null
```

**Result:** `SpreadRenderer` renders nothing. The user sees the "Lật bài của bạn" heading but zero cards — nothing to click.

If any cards *are* visible (e.g., cached from a previous session), the flip fires `onFlip → revealNext()` which increments `revealedCount`, but `allRevealed` check inside `handleAllRevealed` is only called via `setTimeout(handleAllRevealed, 50)` using a **stale closure** — `allRevealed` is captured at render time before `revealNext()` has re-rendered the component, so it always reads the pre-click value.

---

### Bug 2 (Critical): `handleAllRevealed` stale closure + never triggers transition

**File:** `src/app/reading/page.tsx`, lines 39–43 and 127–129

```ts
// Defined once — allRevealed captured in closure at render time
const handleAllRevealed = () => {
  if (allRevealed && phase === "revealing") {   // stale allRevealed
    startInterpretation();
  }
};

// Called in onCardFlip:
onCardFlip={() => {
  revealNext();                              // schedules state update
  setTimeout(handleAllRevealed, 50);        // fires BEFORE React re-renders
}}
```

`revealNext()` calls `setRevealedCount(prev => ...)` — a React state update. React batches this; the component hasn't re-rendered yet when `setTimeout` fires 50ms later. `allRevealed` inside the closure is still `false` for the last card flip.

There is also a manual `<Button onClick={() => startInterpretation()}>` rendered when `allRevealed` is true — this *would* work as a fallback, but only if cards render (Bug 1 must be fixed first).

---

### Bug 3 (Moderate): `startInterpretation` sets phase to `"complete"` too early

**File:** `src/hooks/use-reading-flow.ts`, lines 58–74

```ts
const startInterpretation = useCallback(async () => {
  ...
  setPhase("interpreting");
  await startSse("/api/reading/interpret", ...);    // streams tokens
  useReadingStore.getState().setPhase("complete");  // fires as soon as stream ends
}, [startSse]);
```

And in `page.tsx`:
```ts
useEffect(() => {
  if (sseIsDone && sseText) {
    setInterpretation(sseText);     // runs after re-render cycle
  }
}, [sseIsDone, sseText, setInterpretation]);
```

`setPhase("complete")` fires synchronously after `startSse` resolves. The `useEffect` that saves the interpretation text runs in the *next render cycle*. This is a race: the `ReadingResult` component could mount before `interpretation` is set in the store.

---

### Bug 4 (Minor): Double `setSpread` in `SpreadSelector`

**File:** `src/components/reading/spread-selector.tsx`, lines 22–26

```ts
const handleSelect = async (type: SpreadType, isPremium: boolean) => {
  if (isPremium) return;
  setSpread(type);                                    // ← first call (reactive)
  useReadingStore.getState().setSpread(type);         // ← second call (getState)
  await startReading();
};
```

Both calls do the same thing. No functional bug, but the comment in `use-reading-flow.ts` explains this was added because `startReading` uses `getState()` — the first `setSpread(type)` (from hook) is actually sufficient since Zustand `set()` is synchronous. Remove the second line.

---

## Exact Code Fixes

### Fix 1 — Fetch card data after drawing and populate `cardData`

**File:** `src/hooks/use-reading-flow.ts`

After `setCards(data.cards_drawn)`, fetch the full card details from `/api/cards` filtered by the drawn card IDs, then call `setCardData`.

Replace lines 52–56:
```ts
// BEFORE
const data = await res.json();
setReadingId(data.id);
setCards(data.cards_drawn);
// Phase transitions to 'revealing' after shuffle animation completes (via onComplete)
```

With:
```ts
// AFTER
const data = await res.json();
setReadingId(data.id);

const drawnCards: DrawnCard[] = data.cards_drawn;
setCards(drawnCards);

// Fetch full card details for the drawn card IDs
const cardIds = drawnCards.map((c: DrawnCard) => c.card_id).join(',');
try {
  const cardsRes = await fetch(`/api/cards?ids=${cardIds}`, { headers });
  if (cardsRes.ok) {
    const cardsData = await cardsRes.json();
    setCardData(cardsData.cards);
  }
} catch {
  // non-fatal: cards will render as null without card details
}
// Phase transitions to 'revealing' after shuffle animation completes (via onComplete)
```

Also update the destructuring at the top of `startReading` to include `setCardData`:
```ts
// BEFORE
const { spreadType, question, setPhase, setReadingId, setCards } =
  useReadingStore.getState();

// AFTER
const { spreadType, question, setPhase, setReadingId, setCards, setCardData } =
  useReadingStore.getState();
```

Also add the import for `DrawnCard` at the top if not already present:
```ts
// The file already uses DrawnCard indirectly; add explicit import if needed
import type { DrawnCard } from '@/types/reading';
```

**BUT WAIT** — the `/api/cards` route currently only supports `?arcana=` filter, not `?ids=`. You need to either:

**(Option A — simpler):** Fetch all cards once and filter client-side:
```ts
const cardsRes = await fetch('/api/cards', { headers });
if (cardsRes.ok) {
  const cardsData = await cardsRes.json();
  const drawnIds = new Set(drawnCards.map((c: DrawnCard) => c.card_id));
  setCardData(cardsData.cards.filter((c: Card) => drawnIds.has(c.id)));
}
```

**(Option B — efficient):** Add `?ids=` support to `/api/cards` route (recommended for production).

Option A is safe to ship now.

---

### Fix 2 — Fix `handleAllRevealed` stale closure

**File:** `src/app/reading/page.tsx`

Remove the `handleAllRevealed` function entirely. The `<Button>` fallback already covers the flow. Just add a `useEffect` that watches `allRevealed`:

```ts
// REMOVE this entire function (lines 39-43):
const handleAllRevealed = () => {
  if (allRevealed && phase === "revealing") {
    startInterpretation();
  }
};
```

Change `onCardFlip` in the `SpreadRenderer` (lines 127–130):
```ts
// BEFORE
onCardFlip={() => {
  revealNext();
  setTimeout(handleAllRevealed, 50);
}}

// AFTER
onCardFlip={() => {
  revealNext();
}}
```

The `<Button>` on line 133–135 remains as the user's explicit trigger. This is actually better UX — user sees all flipped cards, then taps "Giải nghĩa bài".

If auto-advance is desired, add a `useEffect` instead (no stale closure issue):
```ts
useEffect(() => {
  if (allRevealed && phase === "revealing") {
    startInterpretation();
  }
}, [allRevealed, phase, startInterpretation]);
```

---

### Fix 3 — Prevent premature `"complete"` phase before interpretation saves

**File:** `src/hooks/use-reading-flow.ts`

Remove the `setPhase("complete")` from `startInterpretation`. Let the `useEffect` in `page.tsx` drive that transition instead.

```ts
// BEFORE (lines 58-74)
const startInterpretation = useCallback(async () => {
  const session = useAuthStore.getState().session;
  const { readingId, setPhase } = useReadingStore.getState();
  if (!readingId) return;
  setPhase("interpreting");
  const token = session?.access_token;
  await startSse(
    "/api/reading/interpret",
    { reading_id: readingId, is_premium: false },
    token
  );
  useReadingStore.getState().setPhase("complete");  // ← REMOVE THIS
}, [startSse]);
```

```ts
// AFTER
const startInterpretation = useCallback(async () => {
  const session = useAuthStore.getState().session;
  const { readingId, setPhase } = useReadingStore.getState();
  if (!readingId) return;
  setPhase("interpreting");
  const token = session?.access_token;
  await startSse(
    "/api/reading/interpret",
    { reading_id: readingId, is_premium: false },
    token
  );
  // Phase transitions to "complete" via useEffect in page.tsx once sseIsDone + sseText settle
}, [startSse]);
```

Then update `page.tsx` `useEffect` (lines 32–36) to also transition to `"complete"`:
```ts
// BEFORE
useEffect(() => {
  if (sseIsDone && sseText) {
    setInterpretation(sseText);
  }
}, [sseIsDone, sseText, setInterpretation]);

// AFTER
useEffect(() => {
  if (sseIsDone && sseText) {
    setInterpretation(sseText);
    setPhase("complete");
  }
}, [sseIsDone, sseText, setInterpretation, setPhase]);
```

---

### Fix 4 — Remove double `setSpread` (minor cleanup)

**File:** `src/components/reading/spread-selector.tsx`, lines 22–27

```ts
// BEFORE
const handleSelect = async (type: SpreadType, isPremium: boolean) => {
  if (isPremium) return;
  setSpread(type);
  useReadingStore.getState().setSpread(type);
  await startReading();
};

// AFTER
const handleSelect = async (type: SpreadType, isPremium: boolean) => {
  if (isPremium) return;
  useReadingStore.getState().setSpread(type);
  await startReading();
};
```

(Remove the hook-bound `setSpread` call and the `setSpread` destructure from `useReadingStore` since `startReading` calls `getState()` directly.)

---

## Summary of Files to Edit

| File | Fix | Priority |
|------|-----|----------|
| `src/hooks/use-reading-flow.ts` | Fetch `/api/cards`, call `setCardData`, remove premature `setPhase("complete")` | **Critical** |
| `src/app/reading/page.tsx` | Remove stale `handleAllRevealed`, add `setPhase("complete")` to SSE useEffect | **Critical** |
| `src/components/reading/spread-selector.tsx` | Remove duplicate `setSpread` call | Minor |

---

## Unresolved Questions

1. **`/api/cards` response size** — fetching all 78 tarot cards on every reading is acceptable (small payload ~50KB), but Option B (`?ids=` filter) is cleaner for production.
2. **`keywords_vi`/`keywords_en` type** — `/api/cards` returns raw DB rows; if `keywords_vi` is stored as JSON string in D1, the `Card` type expects `string[]` but will receive `string`. May need `JSON.parse` in the cards API or client-side normalization.
3. **Anonymous auth `readingId` ownership** — `POST /api/reading/interpret` queries `WHERE id = ? AND user_id = ?`. Anonymous users get a stable `sub` from JWT. If the JWT changes between page loads (e.g., new anonymous token), the interpret call will 404. Not blocking, but worth monitoring.
