# StayBuddy → Room Directory: Complete UI Transformation Plan

> **Status: AUDIT COMPLETE — AWAITING APPROVAL**
> No code will be modified until this plan is approved.

---

## A. Complete Page Inventory

| # | Route / View | Current UI | Main Components | Functionality | Proposed Visual Transformation |
|---|---|---|---|---|---|
| 1 | `/` (Home) | Purple gradient hero, rounded cards, Inter font, framer-motion stagger animations | `Home.jsx` (450+ lines, self-contained) | Hero search (location/date/budget), How-It-Works 4-step, Featured rooms carousel, Testimonials, Trust badges | **Directory hero** with typewriter heading on dark felt, room photo with "VERIFIED" stamp, ledger-style search bar. Key-tag "How It Works" cards. Cork-board testimonials. Brass trust badges |
| 2 | `/listings` | Two-column layout: FilterSidebar (left) + PropertyCard grid | `Listings.jsx`, `FilterSidebar.jsx`, `PropertyCard.jsx` | Search, filter (location/price/capacity/amenities/sort), skeleton loading, pagination-like display | **Directory page**: parchment background, ledger sidebar filters, receipt-style room records with red "VERIFIED" stamps, brass dividers |
| 3 | `/property/:id` | Full-width hero image, thumbnail strip, booking form, review system, map placeholder | `PropertyDetails.jsx` (~420 lines) | Image gallery, property info, amenity grid, booking form (date+amount), reviews CRUD, owner contact, toast feedback | **Room dossier**: Folder-tab image viewer, typewriter specs sheet, paper booking slip, stamp-style reviews, brass-frame photo gallery |
| 4 | `/login` | Centered card on purple gradient, input-icon-left pattern | `Login.jsx` | Email/password auth, toggle password visibility, redirect to dashboard | **Directory card**: Paper form on felt background, stamped branding, brass-accent submit button |
| 5 | `/register` | Centered card on purple gradient, role selector (student/owner), conditional college field | `Register.jsx` | Role-based registration, form validation, auto-login after register | **Enrollment form**: Paper form, tabbed role selector as folder-tabs, wax-stamp submit |
| 6 | `/dashboard` | Role router → OwnerDashboard or StudentDashboard | `Dashboard.jsx` | Redirects based on `user.role` | No visual change (pure logic) |
| 7 | Dashboard Layout | Fixed sidebar + main content area, mobile hamburger with overlay | `DashboardLayout.jsx` | Responsive sidebar toggle, scroll management | **Directory sidebar**: Dark felt sidebar with brass nav items, parchment main area, cork-divider between sidebar and content |
| 8 | Owner: Overview | Stat cards (4), revenue AreaChart, booking PieChart, property list | `DashboardOverview.jsx`, `StatCard.jsx`, `Card.jsx` | API: `/properties/owner/me`, `/bookings/owner/stats`. Revenue chart, booking breakdown | **Ledger dashboard**: Brass-frame stat cards on paper, sepia-toned charts, directory-style property list |
| 9 | Owner: Properties | Property list (image + info + actions), mini stats, edit/delete modals | `OwnerProperties.jsx`, `ConfirmModal.jsx`, `EditPropertyModal.jsx` | CRUD properties, toggle availability, image reorder, cover selection | **Property register**: Ledger-row property entries, red/green stamps for status, paper modal forms |
| 10 | Owner: Add Property | Two-column: form (left) + live preview (right), drag-drop images, amenity toggles | `AddPropertyForm.jsx` | Property creation with image upload, live preview card | **Listing form**: Paper form with section dividers, receipt-style preview, brass upload zone |
| 11 | Owner: Bookings | Stat cards (3), filter tabs, data table with status actions | `Bookings.jsx`, `Badge.jsx`, `StatCard.jsx`, `EmptyState.jsx` | View bookings, confirm/reject/complete, filter by status | **Booking ledger**: Directory table with paper rows, stamp-style status badges, brass action buttons |
| 12 | Owner: Revenue | Stat cards (3), AreaChart, BarChart, transaction list | `Revenue.jsx` | Revenue calculations, chart rendering, transaction history | **Financial ledger**: Paper chart cards, receipt-style transactions, brass trend indicators |
| 13 | Owner: Profile | Avatar card + edit form (2-col) | `ProfilePage.jsx` | Profile CRUD: name/email/phone/college/bio | **Directory profile**: Paper card with wax-seal avatar, ledger edit form |
| 14 | Owner: Settings | Password change, notification toggles, danger zone | `Settings.jsx` | Password change API, local notif state, delete account placeholder | **Settings register**: Paper sections, toggle switches as brass latches, danger zone as red-bordered alert |
| 15 | Student: Overview | Welcome, 3 stat cards, recently viewed, saved rooms | `StudentOverview.jsx` | API: `/users/dashboard`, `/bookings/my`. Stats calculation | **Student directory**: Paper welcome banner, brass stat cards, ledger-style recent rooms |
| 16 | Student: Bookings | Current + past sections, stat cards, table for past bookings | `StudentBookings.jsx` | Booking status tracking, cancel functionality, night/spend calculation | **Booking history**: Paper booking cards with date stamps, ledger table for past stays |
| 17 | Student: Saved | Card grid with remove/view actions | `SavedRooms.jsx` | Wishlist CRUD via `/users/wishlist/:id` | **Pinned rooms**: Cork-board card layout, brass heart pins, paper room cards |
| 18 | Student: Profile | Same component as Owner profile | `ProfilePage.jsx` | Same API, conditional college field | Same as Owner profile |
| 19 | Student: Settings | Same component as Owner settings | `Settings.jsx` | Same functionality | Same as Owner settings |
| 20 | `*` (404) | Centered 404 with building icon, gradient background | `NotFound.jsx` | Links to Home and Listings | **Lost in the directory**: Vintage "room not found" with directory imagery |
| 21 | Modal: Generic | Centered overlay with backdrop blur, scroll lock | `Modal.jsx` | Body scroll lock, close on backdrop, animation | **Paper modal**: Parchment panel, brass close button, felt backdrop |
| 22 | Modal: Confirm Delete | Alert triangle icon, confirm/cancel buttons | `ConfirmModal.jsx` | Delete confirmation with body scroll lock | **Red stamp warning**: Danger stamp styling, paper modal |
| 23 | Modal: Edit Property | Full form with image management, drag-to-reorder | `EditPropertyModal.jsx` | Property editing with image upload/reorder/delete | **Property amendment form**: Paper form, brass upload zone |
| 24 | Dropdown: Profile | Avatar button → dropdown with nav links + logout | `ProfileDropdown.jsx` | Outside-click close, navigation, logout | **Directory card dropdown**: Paper panel, brass dividers |
| 25 | Toast Notifications | Fixed bottom-right, colored by type | `ToastContext.jsx` | Success/error/info/warning toasts with auto-dismiss | **Stamp notifications**: Paper toast with stamp-style type indicators |
| 26 | Navigation | Sticky top bar, mobile hamburger, AnimatePresence menu | `Navbar.jsx` | Auth-aware links, mobile menu, scroll-based styling | **Directory navigation**: Dark header bar, brass nav items, "List Your Room" as a red tag-button |

---

## B. Complete Functionality Inventory (Regression Checklist Source)

| # | Functionality | Implementation Location | Must Survive |
|---|---|---|---|
| 1 | **JWT Authentication** | `AuthContext.jsx`, `api.js` interceptors, `Login.jsx`, `Register.jsx` | ✅ |
| 2 | **Role-based routing** | `Dashboard.jsx` (student/owner), `ProtectedRoute` in `App.jsx` | ✅ |
| 3 | **Property search** | `Home.jsx` hero → navigates to `/listings?search=` | ✅ |
| 4 | **Filter & sort** | `FilterSidebar.jsx` state → `Listings.jsx` API params | ✅ |
| 5 | **Property CRUD** | `AddPropertyForm.jsx` (POST), `EditPropertyModal.jsx` (PUT), `OwnerProperties.jsx` (DELETE, PATCH availability) | ✅ |
| 6 | **Image upload** | `AddPropertyForm.jsx`, `EditPropertyModal.jsx` — FormData + `multipart/form-data` | ✅ |
| 7 | **Image drag-to-reorder** | `EditPropertyModal.jsx` — drag events, cover selection | ✅ |
| 8 | **Booking flow** | `PropertyDetails.jsx` — date selection + POST `/bookings` | ✅ |
| 9 | **Booking management** | `Bookings.jsx` (owner: confirm/reject/complete), `StudentBookings.jsx` (cancel) | ✅ |
| 10 | **Wishlist** | `PropertyCard.jsx` toggle, `SavedRooms.jsx` display, API PUT `/users/wishlist/:id` | ✅ |
| 11 | **Review system** | `PropertyDetails.jsx` — POST/DELETE `/properties/:id/reviews` | ✅ |
| 12 | **Profile management** | `ProfilePage.jsx` — PUT `/users/profile` | ✅ |
| 13 | **Password change** | `Settings.jsx` — PUT `/auth/change-password` | ✅ |
| 14 | **Revenue analytics** | `Revenue.jsx`, `DashboardOverview.jsx` — Recharts (AreaChart, BarChart, PieChart) | ✅ |
| 15 | **Notification preferences** | `Settings.jsx` — local state toggles | ✅ |
| 16 | **Toast feedback** | `ToastContext.jsx` — success/error/info/warning | ✅ |
| 17 | **Scroll management** | `ScrollToTop.jsx`, `BackToTop.jsx` (recently implemented) | ✅ |
| 18 | **401 auto-redirect** | `api.js` response interceptor | ✅ |

---

## C. Reference-to-Component Mapping

| Reference Element | Existing StayBuddy Component | Transformation Approach |
|---|---|---|
| **Directory hero** (dark felt bg, typewriter heading, verified stamp photo) | `Home.jsx` hero section (lines ~53-160) | Restyle: Dark bg, serif typewriter font, photo with stamp overlay |
| **Search panel** (location/move-in/budget on paper card) | `Home.jsx` search bar (lines ~130-155) | Restyle: Paper card, brass "FIND ROOMS" button, directory-style selects |
| **"Hassle-Free Living"** side card | No equivalent | New section within Home hero |
| **How-It-Works** key-tag cards (01-04 numbered circles) | `Home.jsx` How-It-Works section (lines ~160-230) | Restyle: Numbered brass circles, paper cards, key-tag visual |
| **Room record cards** (verified stamp, warm photo, details) | `PropertyCard.jsx` | Restyle: Paper card, red "VERIFIED" stamp, warm border, receipt-style info |
| **Room record thumbnails** (image gallery strip) | `PropertyDetails.jsx` image gallery | Restyle: Brass-framed thumbnails, folder-tab navigation |
| **Cork-board testimonials** | `Home.jsx` testimonials section (lines ~280-380) | Restyle: Cork/dark background, paper review cards, brass verified stamps |
| **Trust/stats banner** ("25,000+" counters) | `Home.jsx` trust section (lines ~380-440) | Restyle: Brass/dark panel with embossed counters, badge icons |
| **Footer trust badges** (✓ icons with labels) | `Footer.jsx` | Restyle: Paper badges with check-stamp icons |
| **Directory navigation** (dark top bar, brass links) | `Navbar.jsx` | Restyle: Dark bg, brass accent links, "List Your Room" red tag |
| **Paper form** (input fields with icons) | All form fields across Login, Register, Profile, Settings, Add/Edit Property | Restyle: Paper background, ink-colored labels, brass focus rings |
| **Verification stamp** (circular red/green stamp) | `Badge.jsx` variants | Restyle: Round stamp style, serif font, wax-seal appearance |
| **Directory sidebar** | `DashboardLayout.jsx` sidebar | Restyle: Dark felt sidebar, brass nav items, parchment border |
| **Ledger table** | `Table.jsx`, `Bookings.jsx`, `StudentBookings.jsx` | Restyle: Paper rows, ruled lines, stamp-style status |

---

## D. New Design System

### Color Tokens

```css
@theme {
  /* ═══ PRIMARY PALETTE (Room Directory) ═══ */
  --color-paper:          #FAF6F0;    /* Main background — warm parchment */
  --color-paper-card:     #FFFFFF;    /* Card surfaces */
  --color-paper-warm:     #F5EFE4;    /* Warm paper variant */
  --color-felt:           #2C2418;    /* Dark surfaces — rich brown-black */
  --color-felt-soft:      #3D3425;    /* Lighter felt */
  --color-felt-muted:     #4A3F30;    /* Muted felt for hover */
  --color-stamp:          #C43E2A;    /* Primary red accent — stamps, CTAs */
  --color-stamp-deep:     #A32E1C;    /* Darker stamp for hover */
  --color-stamp-light:    #F8E8E5;    /* Light stamp background */
  --color-brass:          #B8943E;    /* Brass accents — numbers, icons */
  --color-brass-light:    #D4B565;    /* Lighter brass */
  --color-brass-dim:      #8A6E2D;    /* Dimmer brass */
  --color-verified:       #2D7A3A;    /* Green verification */
  --color-verified-light: #E8F5E9;    /* Light verified bg */
  --color-ink:            #1A1610;    /* Primary text — deep ink */
  --color-ink-soft:       #5C5347;    /* Secondary text */
  --color-ink-muted:      #8B8177;    /* Muted text */
  --color-line:           #D9D0C3;    /* Borders — warm gray */
  --color-line-dark:      #B8AD9E;    /* Darker border */
  --color-cork:           #6B4C2F;    /* Cork-board backgrounds */
  --color-cork-light:     #DBC4A4;    /* Lighter cork */

  /* Functional (mapped to semantic roles) */
  --color-primary:        #C43E2A;    /* stamp-red as primary */
  --color-primary-hover:  #A32E1C;
  --color-secondary:      #B8943E;    /* brass as secondary */
  --color-success:        #2D7A3A;    /* verified green */
  --color-warning:        #B8943E;    /* brass doubles as warning */
  --color-danger:         #C43E2A;    /* stamp red */
  --color-bg:             #FAF6F0;    /* paper */
  --color-card:           #FFFFFF;    /* paper-card */
  --color-border:         #D9D0C3;    /* line */
  --color-text-primary:   #1A1610;    /* ink */
  --color-text-secondary: #5C5347;    /* ink-soft */
  --color-text-muted:     #8B8177;    /* ink-muted */
}
```

### Typography Tokens

```css
@theme {
  --font-sans:      "Inter", system-ui, sans-serif;            /* Body text */
  --font-display:   "Playfair Display", Georgia, serif;        /* Display headings */
  --font-heading:   "DM Serif Display", Georgia, serif;        /* Section headings */
  --font-mono:      "IBM Plex Mono", "Courier New", monospace; /* Typewriter elements, numbers */
}
```

**Typography scale:**
| Role | Font | Weight | Size | Letter-spacing | Use |
|------|------|--------|------|----------------|-----|
| Display | Playfair Display | 700-900 | 40-56px | -0.02em | Hero headings |
| Heading 1 | DM Serif Display | 400 | 28-36px | -0.01em | Page titles |
| Heading 2 | Inter | 700 | 20-24px | -0.01em | Section titles |
| Heading 3 | Inter | 600 | 16-18px | 0 | Card titles |
| Body | Inter | 400 | 14-16px | 0 | Paragraphs |
| Label | Inter | 600 | 10-11px | 0.12em (uppercase) | Form labels, categories |
| Mono | IBM Plex Mono | 500 | 12-14px | 0.05em | Numbers, prices, codes |

### Spacing Tokens (8pt grid maintained)

```
4px, 8px, 12px, 16px, 20px, 24px, 32px, 40px, 48px, 64px, 80px, 96px, 128px
```

### Radius Tokens

```css
--radius-sm:   4px;    /* Tags, small badges */
--radius-md:   8px;    /* Inputs, small cards */
--radius-lg:   12px;   /* Cards, modals */
--radius-xl:   16px;   /* Large cards */
--radius-pill:  9999px; /* Pill buttons */
```

> [!NOTE]
> Current radius values (8/12/16/20px) are larger and more "SaaS". The new system tightens radii for a more structured, directory/ledger feel. Cards go from `rounded-[16px]` to `rounded-xl` (12px) for a slightly sharper paper edge.

### Shadow Tokens

```css
--shadow-subtle:   0 1px 3px rgba(26, 22, 16, 0.06);
--shadow-card:     0 2px 8px rgba(26, 22, 16, 0.08), 0 1px 2px rgba(26, 22, 16, 0.04);
--shadow-elevated: 0 8px 24px rgba(26, 22, 16, 0.12);
--shadow-stamp:    inset 0 1px 2px rgba(26, 22, 16, 0.15);  /* For stamp/inset elements */
```

### Border Tokens

```css
--border-standard: 1px solid var(--color-line);
--border-dashed:   1px dashed var(--color-line-dark);
--border-dark:     1px solid var(--color-felt-soft);
--border-brass:    2px solid var(--color-brass);
```

---

## E. Page-by-Page Redesign Plan

### E1. Home Page

1. **Layout**: Full-width hero with dark felt background (left text, right room photo). Below: paper-textured sections.
2. **Visual hierarchy**: Serif display heading → search bar → key-tag How-It-Works → featured rooms → cork-board testimonials → brass trust stats
3. **Components to reuse**: All — restructure JSX, restyle classes
4. **Components to redesign**: Hero section completely, property cards, testimonial cards, trust section
5. **New styling**: Dark hero (`bg-felt`), `font-display` for heading, red stamp CTA, warm shadows, cork background for testimonials
6. **Responsive**: Hero stacks vertically below `md`. Room cards → 2-col at `md`, 1-col at `sm`.
7. **Functionality preserved**: Search navigation, featured rooms API, testimonials display
8. **Regression risks**: Hero search must still navigate to `/listings?search=`, featured rooms must still link to `/property/:id`

### E2. Listings Page

1. **Layout**: Sticky filter sidebar + scrolling card grid (current structure preserved)
2. **Visual hierarchy**: Paper background, ledger-style sidebar, receipt-style room cards
3. **Components**: Restyle `FilterSidebar.jsx` + `PropertyCard.jsx`
4. **New styling**: Warm paper bg, sidebar on slightly darker paper, stamp badges, brass price tags
5. **Responsive**: Sidebar drawer on mobile (already implemented), cards → 2-col → 1-col
6. **Functionality preserved**: All filters, sort, search, skeleton loading
7. **Regression risks**: FilterSidebar state must stay intact, API query params unchanged

### E3. Property Details Page

1. **Layout**: Image gallery (folder-tab thumbnails), info sections, booking form, reviews
2. **Visual hierarchy**: Photo dossier → property specs sheet → booking slip → reviews
3. **Components**: Restyle all sections within `PropertyDetails.jsx`
4. **New styling**: Brass-framed gallery, paper info cards, receipt-style booking form, stamp reviews
5. **Responsive**: Gallery → single image on mobile, booking form below content
6. **Functionality preserved**: All booking, review CRUD, contact clicks, view tracking
7. **Regression risks**: Booking form date validation, review star rating, owner contact modal

### E4. Login & Register Pages

1. **Layout**: Centered paper form on warm felt background
2. **Visual hierarchy**: Brass branding → paper form card → stamp submit button
3. **Components**: Restyle `Login.jsx`, `Register.jsx`
4. **New styling**: Dark felt bg, paper form card, serif brand text, brass input focus, stamp-red submit
5. **Responsive**: Form stretches to `max-w-md`/`max-w-lg`, all fields stack naturally
6. **Functionality preserved**: All auth logic, role selector, conditional fields, validation
7. **Regression risks**: Password visibility toggle, role-conditional fields in Register, auto-login

### E5. Dashboard Layout + All Dashboard Views

1. **Layout**: Dark felt sidebar + parchment content area
2. **Visual hierarchy**: Brass nav items with active indicator → paper content cards
3. **Components**: Restyle `DashboardLayout.jsx`, all tab components
4. **New styling**: Sidebar = `bg-felt`, nav items = brass on hover/active, content = `bg-paper`
5. **Responsive**: Mobile menu overlay (already implemented), content adapts to width
6. **Functionality preserved**: All tab switching, API calls, charts, CRUD operations
7. **Regression risks**: Chart colors must update from purple to sepia/brass, stat card colors

### E6. Owner Dashboard Sub-views

**Overview**: Brass-frame stat cards, sepia-toned charts (replace `#6D28D9` gradient with warm tones), paper property list rows.

**Properties**: Ledger-style property rows with stamp availability badges, brass action buttons. Modals restyle to paper.

**Add Property**: Paper form sections with brass section headers, receipt preview card.

**Bookings**: Ledger table with paper rows, stamp status badges, brass action links.

**Revenue**: Warm-toned charts, receipt-style transaction rows, brass stat indicators.

### E7. Student Dashboard Sub-views

**Overview**: Paper welcome card, brass stat cards, ledger-style recent rooms.

**Bookings**: Paper booking cards for current stays, ledger table for past. Stamp status badges.

**Saved Rooms**: Cork-board layout, paper room cards with brass heart pins.

---

## F. Responsive Strategy

| Breakpoint | Layout Behavior |
|---|---|
| **≥1440px** | Max-width content (1280px), comfortable spacing, full sidebar, 4-col property grid |
| **≥1280px** | Standard desktop, 3-4 col property grid, sidebar visible |
| **≥1024px** | Dashboard sidebar visible, 3-col property grid, 2-col form layouts |
| **≥768px** | Dashboard sidebar → hamburger drawer, 2-col property grid, forms keep 2-col |
| **≥480px** | Full-width cards, hero stacks vertically, forms → single column |
| **≥375px** | Minimum supported width, all horizontal scrolls eliminated, tap targets ≥44px |

**Responsive transformations (not just scaling):**
- Navbar: Desktop horizontal links → Mobile hamburger with felt overlay panel
- FilterSidebar: Desktop sticky sidebar → Mobile full-screen drawer
- Property grid: 4-col → 3-col → 2-col → 1-col
- Dashboard: Sidebar + content → Tab bar + content
- Charts: Maintain fixed height, let width adapt via `ResponsiveContainer`
- Forms: 2-col grid → 1-col stack below `md`

---

## G. Scrolling Strategy

*Already implemented in previous session. Current state:*

| Behavior | Implementation | Status |
|---|---|---|
| Route change → top | `ScrollToTop.jsx` | ✅ Done |
| Browser back → restore | `history.scrollRestoration = "auto"` | ✅ Done |
| Same-page anchor | JS `behavior: "smooth"` | ✅ Done |
| Modal → lock body | `Modal.jsx`, `ConfirmModal.jsx`, `EditPropertyModal.jsx` | ✅ Done |
| Dashboard sidebar | Sticky with own overflow-y | ✅ Done |
| FilterSidebar | Sticky positioning | ✅ Done |
| Back-to-top button | `BackToTop.jsx` | ✅ Done |
| Horizontal overflow | `overflow-x: hidden` on body | ✅ Done |
| `prefers-reduced-motion` | CSS media query | ✅ Done |
| `scrollbar-gutter: stable` | Global CSS | ✅ Done |

> [!NOTE]
> No scrolling changes needed for the redesign. The architecture is already production-grade. The visual restyling of the BackToTop button (primary → brass accent) is included in the component restyle.

---

## H. Form / Input Strategy

### Current Problem

Icons inside inputs use absolute positioning with classes `input-icon-left` / `input-icon-right` and `input-has-icon-left` / `input-has-icon-right`. The CSS definitions (in `index.css`) set `padding-left: 38px` for left icons and `padding-right: 38px` for right icons. This works but has the following issues:

1. **Tight spacing**: 38px padding barely clears a 16px icon at `left: 12px`, causing visual crowding
2. **Inconsistent usage**: Some forms use the `Input.jsx` component, others use raw HTML `<input>` with manual icon placement
3. **No textarea support**: Textareas don't use the icon system
4. **No select support**: Select dropdowns use `input-base` but no icon architecture

### New Architecture

**One reusable `FormField` component** replacing all variants:

```
<FormField
  label="Email Address"
  icon={Mail}               // left icon (optional)
  rightIcon={Eye}            // right icon (optional, e.g. password toggle)
  onRightIconClick={toggle}  // right icon action
  error="Invalid email"      // error message
  success={true}             // success state
  disabled={false}
  loading={false}
  as="input" | "textarea" | "select"
  ...inputProps
/>
```

**CSS changes for the new design:**
- Input: Paper background (`bg-paper-warm`), ink text, warm `border-line`, brass focus ring (`focus:border-brass`)
- Left icon padding: Increase to `44px` to prevent collision
- Label: Uppercase Inter 10px, ink-muted color, `letter-spacing: 0.12em`
- Error: Stamp-red text with subtle animation
- Focus: Brass border (`border-brass`) + warm glow shadow

**Implementation approach:**
1. Create new `FormField.jsx` as the universal input wrapper
2. Update `index.css` input utility classes for new design
3. Migrate all forms gradually (Login, Register, Profile, Settings, AddProperty, EditProperty, search fields)
4. Keep backward compatibility — old `input-base` class still works during migration

---

## I. Functional Regression Checklist

| # | Test | Page | Expected Outcome |
|---|---|---|---|
| 1 | Register as student | `/register` | Account created, auto-login, redirected to `/dashboard` |
| 2 | Register as owner | `/register` | Account created, auto-login, redirected to `/dashboard` |
| 3 | Login with credentials | `/login` | Authenticated, token stored, redirected to `/dashboard` |
| 4 | Logout | Any authenticated page | Token cleared, redirected to `/` |
| 5 | Navigate all routes | All | Pages load, scroll to top, no console errors |
| 6 | Search from Home hero | `/` | Redirected to `/listings?search=...` |
| 7 | Filter properties | `/listings` | API re-fetches with params, cards update |
| 8 | Sort properties | `/listings` | Results reorder correctly |
| 9 | View property details | `/property/:id` | Images, info, amenities, reviews render |
| 10 | Book a property | `/property/:id` | Booking created, toast shown, status=pending |
| 11 | Submit a review | `/property/:id` | Review added, rating updates, toast |
| 12 | Delete a review | `/property/:id` | Review removed, rating recalculates |
| 13 | Toggle wishlist | `PropertyCard` | Heart toggles, toast feedback |
| 14 | Add property (owner) | Owner Dashboard → Add | Property created with images, toast success |
| 15 | Edit property (owner) | Owner Dashboard → Properties | Modal opens, changes saved |
| 16 | Delete property (owner) | Owner Dashboard → Properties | Confirm modal, property removed |
| 17 | Toggle availability | Owner Dashboard → Properties | Status flips, badge updates |
| 18 | Confirm/reject booking | Owner Dashboard → Bookings | Status updates, toast |
| 19 | Cancel booking (student) | Student Dashboard → Bookings | Status → cancelled |
| 20 | Update profile | Dashboard → Profile | API saved, context updated |
| 21 | Change password | Dashboard → Settings | API success, form cleared |
| 22 | Revenue charts render | Owner Dashboard → Revenue | Recharts render without errors |
| 23 | Mobile navigation | All pages (≤768px) | Hamburger menu works, sidebar toggle works |
| 24 | Modal scroll lock | Any modal | Background doesn't scroll |
| 25 | 401 token expiry | Any authenticated action | Redirected to `/login` |

---

## J. Implementation Order

### Phase 1: Design System Foundation
1. **`index.css`** — Replace all `@theme` color/typography/spacing tokens
2. **`index.html`** — Add Google Fonts: Playfair Display, DM Serif Display, IBM Plex Mono
3. **`index.css`** — Update all `@layer base` styles (body, scrollbar, input, button utilities)
4. **`index.css`** — Update all `@layer components` styles (btn-primary, btn-secondary, input-base, card-base)

### Phase 2: Global Chrome
5. **`Navbar.jsx`** — Dark felt bar, brass links, stamp-red CTA
6. **`Footer.jsx`** — Warm paper footer, brass accents
7. **`BackToTop.jsx`** — Brass accent button
8. **`ProfileDropdown.jsx`** — Paper dropdown, brass items

### Phase 3: Shared Components
9. **`FormField.jsx`** [NEW] — Universal input component
10. **`Badge.jsx`** — Stamp-style badges
11. **`Button.jsx`** — Stamp/brass button variants
12. **`Card.jsx`** — Paper card with warm shadow
13. **`StatCard.jsx`** — Brass-frame stat card
14. **`EmptyState.jsx`** — Directory-style empty state
15. **`Modal.jsx`** — Paper modal, brass close
16. **`Table.jsx`** — Ledger-style table
17. **`Skeleton.jsx`** — Warm-toned loading skeleton
18. **`PropertyCard.jsx`** — Receipt-style room card with VERIFIED stamp
19. **`PageTransition.jsx`** — Maintain, retime if needed

### Phase 4: Home Page
20. **`Home.jsx`** — Complete section-by-section redesign (hero, search, how-it-works, featured, testimonials, trust)

### Phase 5: Listings + Details
21. **`FilterSidebar.jsx`** — Ledger-style filters
22. **`Listings.jsx`** — Paper background, directory layout
23. **`PropertyDetails.jsx`** — Dossier-style layout

### Phase 6: Auth Pages
24. **`Login.jsx`** — Paper form on felt
25. **`Register.jsx`** — Paper enrollment form

### Phase 7: Dashboard
26. **`DashboardLayout.jsx`** — Felt sidebar, paper content
27. **`DashboardOverview.jsx`** — Sepia charts, brass stats
28. **`OwnerProperties.jsx`** — Ledger property list
29. **`AddPropertyForm.jsx`** — Paper form, receipt preview
30. **`Bookings.jsx`** — Ledger table
31. **`Revenue.jsx`** — Warm charts, receipt transactions
32. **`ProfilePage.jsx`** — Paper profile card
33. **`Settings.jsx`** — Paper settings sections
34. **`EditPropertyModal.jsx`** — Paper form modal
35. **`ConfirmModal.jsx`** — Stamp-warning modal

### Phase 8: Student Dashboard
36. **`StudentOverview.jsx`** — Paper welcome, brass stats
37. **`StudentBookings.jsx`** — Paper booking cards
38. **`SavedRooms.jsx`** — Cork-board cards

---

## K. Potential Risks

| Risk | Mitigation |
|---|---|
| **Recharts color hardcoded** (`#6D28D9`) | Global find-replace chart gradient/stroke colors with new brass/sepia tokens |
| **Tailwind v4 `@theme` override** | All current color tokens must be replaced in-place; Tailwind v4's `@theme` is the single source of truth |
| **Google Fonts performance** | Preconnect already exists. Add `display=swap` to all font URLs. Consider subsetting |
| **PropertyCard white bg hardcoded** | `bg-white` in `PropertyCard.jsx` line 53 needs → `bg-card` or `bg-paper-card` |
| **Toast styles hardcoded** | `ToastContext.jsx` uses hardcoded Tailwind colors (emerald, red, amber) that must be remapped |
| **Chart tooltip styles hardcoded** | `DashboardOverview.jsx` and `Revenue.jsx` have inline `contentStyle` objects with white/gray colors |
| **Dark mode not planned** | Current design is light-only. No dark mode variant is requested or planned |
| **`clsx` dependency** | Already installed, will continue using it |
| **Framer-motion animations** | Keep all existing animations, just update color/shadow values |
| **`input-icon-left` collision** | Will be fixed as part of the FormField component (Phase 3) |

---

## L. Files / Components Expected to Change

### New Files (2)
| File | Purpose |
|---|---|
| `components/ui/FormField.jsx` | Universal form input component |
| *Google Fonts addition to `index.html`* | Playfair Display, DM Serif Display, IBM Plex Mono |

### Modified Files (35)

| File | Change Type |
|---|---|
| `index.html` | Add 3 Google Font links |
| `index.css` | Complete token overhaul + utility class restyle (~500 lines) |
| `App.jsx` | Minor (no visual change expected) |
| `Navbar.jsx` | Full restyle |
| `Footer.jsx` | Full restyle |
| `BackToTop.jsx` | Color update |
| `ScrollToTop.jsx` | No change needed |
| `ProfileDropdown.jsx` | Restyle |
| `PropertyCard.jsx` | Full restyle |
| `FilterSidebar.jsx` | Restyle |
| `Home.jsx` | Full restyle (largest change) |
| `Listings.jsx` | Restyle |
| `PropertyDetails.jsx` | Full restyle |
| `Login.jsx` | Restyle |
| `Register.jsx` | Restyle |
| `NotFound.jsx` | Restyle |
| `Dashboard.jsx` | No change needed (pure logic) |
| `DashboardLayout.jsx` | Restyle |
| `DashboardOverview.jsx` | Restyle + chart colors |
| `OwnerProperties.jsx` | Restyle |
| `AddPropertyForm.jsx` | Restyle |
| `EditPropertyModal.jsx` | Restyle |
| `ConfirmModal.jsx` | Restyle |
| `Bookings.jsx` | Restyle |
| `Revenue.jsx` | Restyle + chart colors |
| `ProfilePage.jsx` | Restyle |
| `Settings.jsx` | Restyle |
| `StudentOverview.jsx` | Restyle |
| `StudentBookings.jsx` | Restyle |
| `SavedRooms.jsx` | Restyle |
| `Badge.jsx` | Restyle variants |
| `Button.jsx` | Restyle variants |
| `Card.jsx` | Restyle |
| `EmptyState.jsx` | Restyle |
| `Input.jsx` | May be deprecated in favor of `FormField.jsx` |
| `Modal.jsx` | Restyle |
| `StatCard.jsx` | Restyle |
| `Skeleton.jsx` | Restyle |
| `Table.jsx` | Restyle |
| `PageTransition.jsx` | No change needed |
| `ToastContext.jsx` | Restyle toast colors |
| `OwnerDashboard.jsx` | Minor class updates |
| `StudentDashboard.jsx` | Minor class updates |
