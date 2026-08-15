# Scroll Management & Scroll Behavior Overhaul

Fix scroll-to-top on route navigation and polish all scroll-related UX across StayBuddy.

## Root Cause Analysis

The app currently has **no scroll restoration logic whatsoever**. There are zero `scrollTo` calls in the entire codebase. The `html` element has `scroll-behavior: smooth` globally, and the `DashboardLayout` creates its own scrollable containers (`overflow-y: auto` on `<main>` and `<aside>`), so the browser's natural scroll position persists across route changes — causing the "opens already scrolled down" bug.

## Proposed Changes

### 1. ScrollToTop Component (Core Fix)

#### [NEW] [`ScrollToTop.jsx`](file:///c:/Users/DELL/OneDrive/ドキュメント/StayBuddy/frontend/src/components/ScrollToTop.jsx)

A centralized React Router integration component that:
- Listens to `location.pathname` changes via `useLocation()`
- On **new navigation** (PUSH / REPLACE): scrolls to `(0, 0)` instantly
- On **browser back/forward** (POP): uses `history.scrollRestoration = 'manual'` and lets the browser restore position naturally, or scrolls to top as fallback
- Uses `useNavigationType()` from React Router v7 to distinguish navigation types
- Uses `window.scrollTo(0, 0)` with `behavior: 'instant'` (not smooth) for route changes

#### [MODIFY] [`App.jsx`](file:///c:/Users/DELL/OneDrive/ドキュメント/StayBuddy/frontend/src/App.jsx)

- Import and render `<ScrollToTop />` inside `<AppContent>` (within the Router context, before `<Routes>`)
- Remove the unused `useEffect` import (line 1)

---

### 2. Global CSS Scroll Fixes

#### [MODIFY] [`index.css`](file:///c:/Users/DELL/OneDrive/ドキュメント/StayBuddy/frontend/src/index.css)

Changes in `@layer base`:

1. **Remove `scroll-behavior: smooth` from `html`** — This causes route changes to smooth-scroll instead of instantly appearing at top. Smooth scrolling should only be used for anchor links / back-to-top, applied via JavaScript where needed.

2. **Add `overflow-x: hidden` to `body`** — Prevents any component from accidentally causing horizontal page scroll.

3. **Add `scrollbar-gutter: stable` to `html`** — Prevents layout shift when scrollbars appear/disappear (e.g., modal open/close, short vs. long pages).

4. **Add `scroll-margin-top` for anchor targets** — Accounts for the sticky navbar (~57px) so anchor links don't hide behind it.

5. **Add `prefers-reduced-motion` media query** — Respects accessibility preferences by disabling smooth scroll and animations.

6. **Increase scrollbar width from 6px to 8px** — The current 6px is difficult to interact with.

---

### 3. DashboardLayout Scroll Fix

#### [MODIFY] [`DashboardLayout.jsx`](file:///c:/Users/DELL/OneDrive/ドキュメント/StayBuddy/frontend/src/components/dashboard/DashboardLayout.jsx)

**Problem**: The `<main>` element has `h-[calc(100vh-57px)] overflow-y-auto` which creates a **nested scroll container**. The `ScrollToTop` component calls `window.scrollTo(0, 0)` on the `window`, but the actual scrolling element is `<main>` — so `ScrollToTop` has no effect on dashboard pages.

**Fix**: 
- Remove `h-[calc(100vh-57px)]` and `overflow-y-auto` from `<main>`, let the page scroll naturally
- The sidebar already has `h-[calc(100vh-57px)]` with `overflow-y-auto` and is `sticky`/`fixed`, which is correct — it should scroll independently
- Change the sidebar from `fixed` on desktop to `sticky` positioning (it already has `md:sticky` essentially, but the class chain needs cleanup)
- This eliminates the double-scrollbar issue and makes `ScrollToTop` work for dashboard pages too

---

### 4. Modal Body Scroll Lock

#### [MODIFY] [`Modal.jsx`](file:///c:/Users/DELL/OneDrive/ドキュメント/StayBuddy/frontend/src/components/ui/Modal.jsx)

- When modal opens: set `document.body.style.overflow = 'hidden'` to lock background scrolling
- When modal closes: restore `document.body.style.overflow = ''`
- Use `useEffect` cleanup to ensure proper restoration
- Add focus trap with `role="dialog"`, `aria-modal="true"`

#### [MODIFY] [`EditPropertyModal.jsx`](file:///c:/Users/DELL/OneDrive/ドキュメント/StayBuddy/frontend/src/components/dashboard/EditPropertyModal.jsx)

- Same body scroll lock pattern (this modal doesn't use the reusable `Modal.jsx`)

#### [MODIFY] [`ConfirmModal.jsx`](file:///c:/Users/DELL/OneDrive/ドキュメント/StayBuddy/frontend/src/components/dashboard/ConfirmModal.jsx)

- Same body scroll lock pattern

---

### 5. FilterSidebar Scroll Behavior

#### [MODIFY] [`FilterSidebar.jsx`](file:///c:/Users/DELL/OneDrive/ドキュメント/StayBuddy/frontend/src/components/FilterSidebar.jsx)

- Change from `h-full overflow-y-auto` to `sticky top-[57px] h-[calc(100vh-57px)] overflow-y-auto` so the filter sidebar sticks beside content while the main page scrolls naturally
- This matches the professional sidebar/content scroll pattern requested

---

### 6. Listings Page Layout Fix  

#### [MODIFY] [`Listings.jsx`](file:///c:/Users/DELL/OneDrive/ドキュメント/StayBuddy/frontend/src/pages/Listings.jsx)

- The `<div className="flex min-h-screen">` container wrapping FilterSidebar + content is fine, but `min-h-screen` on the outer wrapper can now work properly since we're removing the nested scroll from DashboardLayout.

---

### 7. Back to Top Button

#### [NEW] [`BackToTop.jsx`](file:///c:/Users/DELL/OneDrive/ドキュメント/StayBuddy/frontend/src/components/BackToTop.jsx)

- A subtle floating "↑" button that appears after scrolling 400px
- Uses smooth scroll (`behavior: 'smooth'`) for this specific interaction
- Styled to match the app's design language (primary color, rounded, subtle shadow)
- Hidden on short pages, shown on long ones
- Works on desktop and mobile
- Respects `prefers-reduced-motion`

#### [MODIFY] [`App.jsx`](file:///c:/Users/DELL/OneDrive/ドキュメント/StayBuddy/frontend/src/App.jsx)

- Render `<BackToTop />` globally (only shows on non-auth, non-dashboard pages where natural page scroll exists)

---

### 8. Dashboard Tab Change → Scroll Content to Top

#### [MODIFY] [`OwnerDashboard.jsx`](file:///c:/Users/DELL/OneDrive/ドキュメント/StayBuddy/frontend/src/pages/OwnerDashboard.jsx)

- When `activeTab` changes, scroll the window to top so the new tab content starts at the top

#### [MODIFY] [`StudentDashboard.jsx`](file:///c:/Users/DELL/OneDrive/ドキュメント/StayBuddy/frontend/src/pages/StudentDashboard.jsx)

- Same — scroll to top on tab change

---

## Summary of All Files

| File | Action | Purpose |
|------|--------|---------|
| `ScrollToTop.jsx` | NEW | Central scroll-to-top on route change |
| `BackToTop.jsx` | NEW | Floating back-to-top button |
| `App.jsx` | MODIFY | Wire in ScrollToTop + BackToTop |
| `index.css` | MODIFY | Fix global scroll behavior, scrollbar gutter, reduced-motion |
| `DashboardLayout.jsx` | MODIFY | Remove nested scroll container from main |
| `Modal.jsx` | MODIFY | Body scroll lock when open |
| `EditPropertyModal.jsx` | MODIFY | Body scroll lock |
| `ConfirmModal.jsx` | MODIFY | Body scroll lock |
| `FilterSidebar.jsx` | MODIFY | Sticky positioning |
| `OwnerDashboard.jsx` | MODIFY | Scroll to top on tab change |
| `StudentDashboard.jsx` | MODIFY | Scroll to top on tab change |

## Verification Plan

### Manual Verification
1. Navigate: Home → Listings → PropertyDetails → Dashboard → Login → Register → NotFound — each should open at scroll position (0, 0)
2. Browser Back from PropertyDetails to Listings — should restore previous scroll position
3. Dashboard tab switching — content should start at top
4. Open/close modals — background should not scroll, no layout jump
5. Resize to mobile — no horizontal scrollbar, touch scrolling works naturally
6. Filter sidebar on Listings page — should stick while content scrolls
7. Long PropertyDetails page — Back to Top button should appear after scrolling down
8. Check reduced-motion preference — animations and smooth scrolling should be disabled
