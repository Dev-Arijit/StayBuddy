# StayBuddy mobile review

On a 390 × 844 screen, the stacked search, filter and view controls pushed the first property down to 436px. The original photo card took about 370px. The same record now starts at 288px and takes about 200px. Two complete results and part of a third fit before scrolling. Longer names can increase card height.

| Before | After |
| --- | --- |
| ![Original Explore](before-explore.png) | ![Compact Explore](after-explore.png) |

## Changes

- Phones default to List below 768px. An explicit URL view wins, followed by the saved choice for that screen class. Desktop still defaults to Grid. Thumbnails use 88–104px of layout width, reserve their aspect ratio and request smaller Cloudinary variants where supported. The first result loads eagerly. Other photos remain lazy.
- Cards reuse existing offers, pricing units, availability counts, accommodation tags and owner attribution. Save and Compare remain separate from the listing link. Search and AI share a row. Filters, sorting and view controls share another. The drawer scrolls independently with Reset and Apply in reach. Closing discards draft changes.
- Mobile navigation keeps Dashboard directly accessible. Owners can explore other listings through the menu. Home has a shorter hero, compact search and horizontal featured cards. Details uses a smaller gallery and booking controls in the page flow. Mobile booking and property forms use compact headings and spacing.
- Both dashboards use denser metrics, room inventory and booking rows with wrapping actions. Account information stacks, settings use a two-column tab layout and General offers Cancel for unsaved edits. Chat adapts to the available viewport height. Notifications, menus, dialogs, toasts and footer links adapt to small screens.
- Main touch targets are generally 44px with some 40px controls at narrow widths. Larger form text, labeled icon controls, dialog semantics, browser zoom and safe-area spacing support phone use. Existing themes, reduced-motion rules, APIs, booking rules and data models remain in place.
- The second screenshot review caught homepage photos stacking above their descriptions and a booking Details link occupying an entire row. Both were corrected. A further pass tightened the booking review and adjusted touch targets.

## Screenshots

Phone captures use 390 × 844. Desktop captures use a 1366 × 768 viewport saved at 72% scale.

| Screen | Phone | Desktop |
| --- | --- | --- |
| Explore | [Before](before-explore.png) · [After](after-explore.png) | [Before](before-explore-desktop.png) · [After](after-explore-desktop.png) |
| Filter drawer | [Before](before-filters.png) · [After](after-filters.png) | — |
| Home | [Before](before-home.png) · [After](after-home.png) | [Before](before-home-desktop.png) · [After](after-home-desktop.png) |
| Property details | [Before](before-details.png) · [After](after-details.png) | [Before](before-details-desktop.png) · [After](after-details-desktop.png) |
| Student dashboard | [Before](before-student.png) · [After](after-student.png) | [Before](before-student-desktop.png) · [After](after-student-desktop.png) |
| Owner dashboard | [Before](before-owner.png) · [After](after-owner.png) | [Before](before-owner-desktop.png) · [After](after-owner-desktop.png) |
| My properties | [Before](before-manage.png) · [After](after-manage.png) | — |
| My bookings | [Before](before-bookings.png) · [After](after-bookings.png) | — |
| Messages | [Before](before-messages.png) · [After](after-messages.png) | [Before](before-messages-desktop.png) · [After](after-messages-desktop.png) |
| Profile | [Before](before-profile.png) · [After](after-profile.png) | [Before](before-profile-desktop.png) · [After](after-profile-desktop.png) |
| Settings | [Before](before-settings.png) · [After](after-settings.png) | — |
| Performance and availability | [Before](before-analytics.png) · [After](after-analytics.png) | — |

Additional checks include [dark Explore](phone-dark.png), [long title and partial occupancy](long-title.png), [Home](small-home.png), [bookings](small-bookings.png), [analytics](small-analytics.png), [long message](long-message.png), [review](review.png) and [approval](approve.png).

## Verification

Used headless Chrome with touch emulation on phones, an isolated local API, a temporary MongoDB instance and separate test accounts. No genuine bookings or accounts were used.

- Light and Dark at 320 × 568, 360 × 800, 390 × 844, 430 × 932, 768 × 1024, 1024 × 768, 1366 × 768 and 1440 × 900. Automated width checks covered 41 route and role combinations. No document overflow was detected. Screenshots were reviewed for representative states.
- Public coverage included Home, Explore with default and explicit grid views, property details, login, student and owner registration, contact, help and the owners page. Both roles covered dashboard, bookings and detail, profile and edit, all four settings tabs, inbox, conversation and notifications. Student checks included Saved and booking request. Owner checks included properties, add, edit, analytics and confirmed bookings.
- Desktop comparison across seven pages found fewer than 0.2% of raw color channel values differed by more than five levels per page. Dynamic timestamps and dates vary across captures.
- Browser checks passed for both logins, role menus, dashboard drawers, account and notification dropdowns, homepage search, filtering, reset, discard, sorting, view selection, Save and Compare without navigation, gallery, contact owner, chat navigation and long-message delivery. A reduced 390 × 420 viewport kept the composer visible. Filter actions remained reachable at 390 × 385.
- Completed an exclusive booking through the phone UI including dates, review, submission, acceptance, cancellation request, approval and history removal. API checks with live browser observation covered shared and exclusive pricing, property edits, full listings disappearing, pending and rejected cancellations holding capacity, approval restoring capacity, and owner retention after cancelled and completed history removal.
- Profile edits, General saves, notification preference persistence, theme switching, refresh and emulated System changes passed. Student photo upload, replacement and removal propagated to the owner conversation.
- Frontend ESLint and Vite production build passed. All six Node tests in backend/test/account.test.js and backend/test/workflows.test.js passed with isolated data. No separate type-check script is configured.

## Limits

AI search displayed an error without a configured Gemini key. Successful AI filtering was not verified. Device checks used Chrome emulation and resized viewports. Physical Android and iOS keyboards, Safari, hardware safe areas, screen readers and production Cloudinary delivery remain unverified. Property edits were tested via API with browser layout checks for the editor.

## Files changed in this phase

- frontend/index.html
- frontend/src/main.jsx, mobile.css, secondary.css
- frontend/src/pages/Listings.jsx, Discovery.css, Home.css
- frontend/src/components/PropertyCard.jsx, RoomAvailability.jsx, FilterSidebar.jsx, Navbar.jsx
- frontend/src/components/dashboard/DashboardLayout.jsx, Dashboard.css, Account.css, ProfilePage.jsx
- docs/mobile/README.md and PNG evidence
