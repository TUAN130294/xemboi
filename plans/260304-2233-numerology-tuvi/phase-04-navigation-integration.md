# Phase 4: Navigation & Integration

**Priority:** Medium
**Status:** Pending
**Depends on:** Phases 2 & 3

## Context

- [Header nav](../../src/components/layout/header.tsx) — `NAV_LINKS` array, desktop + mobile menu
- [Bottom nav](../../src/components/layout/bottom-nav.tsx) — `NAV_TABS` array, mobile-only, 4 tabs with SVG icons

## Requirements

- Add "Than So Hoc" and "Tu Vi" links to both navigation components
- Maintain mobile-friendly layout (bottom nav may need dropdown or scroll for 6 items)
- Consistent glassmorphism styling

## Implementation

### Header (`header.tsx`)

Add 2 entries to `NAV_LINKS`:

```ts
const NAV_LINKS = [
  { href: "/", label: "Trang chu" },
  { href: "/reading", label: "Rut Bai" },
  { href: "/numerology", label: "Than So Hoc" },
  { href: "/tu-vi", label: "Tu Vi" },
  { href: "/history", label: "Lich su" },
  { href: "/journal", label: "Nhat ky" },
];
```

Desktop nav already uses flex wrap — 6 items should fit. Mobile dropdown also auto-renders all items.

### Bottom Nav (`bottom-nav.tsx`)

Currently 4 tabs. Adding 2 more = 6 tabs. Options:

**Option A (recommended):** Replace bottom nav items — keep 5 most important:
- Home, Rut Bai, Than So Hoc, Tu Vi, Profile
- Move History + Journal to profile page or header-only

**Option B:** Keep 4 tabs, add a "More" menu tab that expands upward with Numerology, Tu Vi, History, Journal.

**Decision:** Go with **Option A** — simpler, KISS. 5 tabs fit mobile well. History/Journal accessible from header menu.

```ts
const NAV_TABS = [
  { href: "/", label: "Trang chu", icon: /* home */ },
  { href: "/reading", label: "Rut Bai", icon: /* cards */ },
  { href: "/numerology", label: "Than So", icon: /* hash/numbers */ },
  { href: "/tu-vi", label: "Tu Vi", icon: /* stars */ },
  { href: "/profile", label: "Toi", icon: /* user */ },
];
```

### New SVG Icons

- Numerology: hash/number grid icon
- Tu Vi: constellation/stars icon

### Active Route Matching

Current: exact `pathname === href`. Keep same pattern — `/numerology` and `/tu-vi` are top-level routes.

## Implementation Steps

1. Update `src/components/layout/header.tsx` — add 2 nav links
2. Update `src/components/layout/bottom-nav.tsx` — replace with 5 tabs (add Numerology + Tu Vi, remove History)
3. Add SVG icons for new tabs
4. Verify active state highlighting works for new routes
5. Test mobile menu dropdown with 6 items
6. Test bottom nav with 5 tabs on small screens (320px+)

## Files to Modify

- `src/components/layout/header.tsx`
- `src/components/layout/bottom-nav.tsx`

## Success Criteria

- [ ] Header shows all 6 nav links on desktop
- [ ] Mobile hamburger menu shows all 6 links
- [ ] Bottom nav shows 5 tabs with correct icons
- [ ] Active state highlights correctly on new routes
- [ ] Layout does not overflow on 320px-width screens

## Unresolved Questions

1. Should History/Journal remain in bottom nav (6 tabs) or move to header-only? Recommended: header-only for less common features, keep bottom nav at 5 tabs.
