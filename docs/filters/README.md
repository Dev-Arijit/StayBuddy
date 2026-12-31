# Explore and booking lifecycle review

## Explore

The permanent sidebar consumed a desktop grid column. At 1366px, the same 12 local results now fit four across instead of three. The responsive grid uses the available content width. Phones still default to the horizontal list unless a view was selected.

| Before | After |
| --- | --- |
| ![Three-column Explore](before.png) | ![Four-column Explore](after.png) |

The baseline includes some photos still loading. The on-demand drawer uses the native modal, a scrollable body and a separate action footer. Its rent tracks start from the available result rates, with uncapped numeric inputs. Type, sharing and preference remain single-select. Four means exactly four occupants. All includes listings without a category. Each amenity has its own removable chip. The drawer edits a copy of the URL parameters. Clear all resets that draft. Apply commits it, resets pagination and preserves the search, sort and view. Close discards it.

[Public drawer](drawer.png) · [Applied chips](chips.png) · [Light drawer](light-drawer.png) · [Dark drawer](dark-drawer.png) · [320px drawer](small.png) · [Amenities](amenities.png) · [320px results](phone.png) · [Light list](light-list.png) · [Dark list](dark-list.png)

## Booking lifecycle and records

Previously, availability respected the checkout boundary while the durable status required an owner update. Both history controls also excluded rejected stays. Now the API reconciles confirmed stays at startup and every 60 seconds. For date-only inputs the existing UTC interval includes check-in and excludes checkout. The original dates and agreed prices remain. A new completedAt field stores the scheduled end for automatic completion or the actual checkout timestamp for early departures. A status and checkout index supports the sweep.

The scheduler and owner action share the property lock and a conditional booking update. That update records one completion event. The public inventory signal carries no identities. Existing private notices and history invalidations refresh authorized sessions. Occupancy is derived from reservations, without incrementing counters. Missing or invalid checkout dates require manual review and stay reserved until explicit owner checkout. A valid start date is required. A started stay may end early after owner confirmation of departure. Future stays cannot be checked out. Pending cancellation blocks early checkout and remains reserved until approval or the scheduled end. If the stay ends naturally first, the pending cancellation expires without being approved. Its request record remains.

The existing endpoints remain in place.

- PUT /api/bookings/:id/status accepts completed with confirmCheckout set to true for an owner-confirmed early departure.
- DELETE /api/bookings/:id/history sets hiddenByStudentAt for the authenticated student's completed, cancelled or rejected booking only. Owner records, rent, dates and capacity remain intact.
- PUT /api/bookings/:id/cancel guards against deciding an expired request. GET /api/bookings/my and /owner under the same prefix reflect persisted status and each role's visibility. Property search still uses the existing API.

[Owner checkout](checkout.png) · [Owner inventory](availability.png) · [Light history](history-1-1366.png) · [Dark history](history-2-1366.png) · [Phone history](history-1-390.png) · [Dark phone history](history-2-390.png) · [Removal confirmation](remove-1.png) · [Dark confirmation](remove-2.png)

## Local reconciliation

The first read-only scan found four confirmed records, one eligible and zero needing date review. The development server restarted during implementation and applied the startup sweep before the isolated tests ran. The booking ending 15 August 2026 now has one completion event. A repeat scan found three confirmed, zero eligible and zero needing date review. Before and after, inventory across 14 properties showed five peak reserved beds, 18 free beds and zero reported issues. Thirteen legacy listings have unspecified preferences. No category was guessed.

From the backend folder, run `node reconcileBookings.js` for the default dry run. Use `node reconcileBookings.js --apply` to persist eligible repairs and `node auditInventory.js` to inspect occupancy. A standalone script cannot publish to another process's in-memory event streams. The running API sends updates for its own writes and clients also periodically refresh. Sleeping hosts catch up on startup.

## Tests and boundaries

- ESLint and the normal Vite production build passed. No separate type-check script is defined.
- Seven Node tests passed in a temporary database. Coverage includes shared and exclusive occupancy, exact checkout boundary, concurrent sweeps, future reservations, malformed dates, pending cancellation, authorization, historical prices and retention after removal. The lifecycle integration test requires STAY_TEST=isolated and MONGO_URI=mongodb://127.0.0.1:27194/stay_lifecycle_test with a separate test API on port 5189 using that same disposable database. Run from the project root with `node --test --test-concurrency=1 backend/test/account.test.js backend/test/lifecycle.test.js backend/test/workflows.test.js`.
- Chrome checked Explore, the drawer, booking history and confirmation dialogs at 320, 390, 768, 1024, 1366, 1440 and 1920px in Light and Dark. No horizontal overflow was detected. A reduced 390 × 380 viewport checked drawer actions. These were emulated viewports, not real phone keyboards.
- Verified traditional search, price fields and slider, invalid dates and rent, property type, preference, sharing, mode, dates, available beds, amenities, individual chip removal, reset, discard, sorting, view selection, Save, Compare and browser Back from details. The isolated server had no Gemini key. Only AI Search error handling was verified. Pagination beyond the first 12 and physical Safari were not exercised.
- Verified owner checkout, student removal in each terminal tab, zero count after refresh, and one timed completion notification with live inventory and notice events. Browser workflow tests used disposable accounts. A second visual pass aligned selection rows and placed desktop history actions alongside each booking.

## Files

- backend/server.js, bookingLifecycle.js, reconcileBookings.js, inventory.js, auditInventory.js
- backend/models/Booking.js, controllers/bookingController.js, test/lifecycle.test.js
- frontend/src/pages/Listings.jsx, Discovery.css
- frontend/src/components/FilterSidebar.jsx, ui/Controls.jsx
- frontend/src/components/dashboard/Bookings.jsx, BookingActions.jsx, Dashboard.css
- frontend/src/index.css, mobile.css
- docs/filters/README.md and screenshots
