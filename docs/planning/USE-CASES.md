# Use Cases — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Date | 2026-12-01 |
| Status | Approved by product owner on 2026-12-01 |
| Capacity assumption | Solo, part-time (10–15 h/week), 2-week sprints — assumption, not commitment |
| Sources | `docs/PROJECT-SCOPE.md`, `docs/BUSINESS-RULES-AND-MODELS.md`, `docs/design/`, `docs/database/`, `docs/architecture/`, `docs/api/` |

## 0. How to read this document

A **use case** is one goal an actor achieves with the system. IDs are `UC-01`…`UC-30`. Acceptance criteria for each are in `ACCEPTANCE-CRITERIA.md` with matching IDs (`AC-UC-xx-...`). No feature is included here unless an approved document supports it.

```mermaid
flowchart LR
    V[Visitor] --> UC01[UC-01 Search]
    P[Passenger] --> UC08[UC-08..17 Booking]
    O[Operator] --> UC19[UC-19..24 Catalog]
    A[Admin] --> UC25[UC-25..27 Users/Audit/Config]
    SSL[SSLCOMMERZ sandbox] --> UC13[UC-13 IPN]
    SYS[System timer / lazy expiry] --> UC14[UC-14 Expire hold]
```

**Actors**
- **Visitor** — may search, register, log in, request simulated reset.
- **Passenger** — authenticated end user; may book and view own tickets.
- **Operator** — staff; manages catalog and views bookings/dashboard.
- **Admin** — superset of Operator; manages users, config, audit.
- **SSLCOMMERZ sandbox** — external payment system; sends IPN and answers validation calls.
- **System (internal)** — lazy expiry, notifications, audit, idempotency enforcement.

---

## Actor: Visitor / Public

### UC-01 — Search trains
- **Primary actor:** Visitor
- **Domain module:** Search Service
- **Business goal:** Find available trains for a route and date.
- **Preconditions:** None.
- **Trigger:** Submits From, To, Date on the search form.
- **Main flow:** 1) Client validates shape/date window → 2) `GET /api/v1/search/trains` → 3) Service lazy-expires old holds, queries `schedules` snapshot by route+date+active, computes `available = capacity − held − sold` → 4) Returns sorted results.
- **Alternative:** No results → friendly empty state; different date/route.
- **Exceptions:** Past date, >60 days, same origin/destination → `400 VALIDATION_ERROR`.
- **Postconditions:** No data changed (except lazy-expired holds released).
- **Endpoints:** `GET /search/trains`, `GET /config/public`.
- **Related AC:** `AC-UC-01-01`…`AC-UC-01-04`.

### UC-02 — View train detail and availability
- **Primary actor:** Visitor
- **Domain module:** Search Service
- **Goal:** See route, times, fare and fresh seats left before booking.
- **Preconditions:** A schedule exists.
- **Trigger:** Clicks a result card.
- **Main flow:** `GET /schedules/{scheduleId}` and/or `GET /schedules/{scheduleId}/availability` → snapshot + counters returned.
- **Alternative:** Schedule deactivated between search and detail → `404`.
- **Exceptions:** Unknown id → `404 NOT_FOUND`.
- **Postconditions:** None.
- **Endpoints:** `GET /schedules/{id}`, `GET /schedules/{id}/availability`.
- **Related AC:** `AC-UC-02-01`…`AC-UC-02-03`.

### UC-03 — Switch language
- **Primary actor:** Visitor
- **Domain module:** i18n / frontend
- **Goal:** Read the site in Bengali or English.
- **Preconditions:** None.
- **Trigger:** Toggles language on any screen.
- **Main flow:** Dictionary switches; Asia/Dhaka dates and BDT amounts remain unchanged; missing key falls back to English.
- **Alternative:** Staff screens also follow the chosen language.
- **Exceptions:** Missing translation → English shown, no error.
- **Postconditions:** Preference kept for the session.
- **Endpoints:** None (client-side).
- **Related AC:** `AC-UC-03-01`…`AC-UC-03-02`.

---

## Actor: Visitor → Passenger (Better Auth)

### UC-04 — Register account
- **Primary actor:** Visitor
- **Domain module:** Session & RBAC (Better Auth)
- **Goal:** Create a Passenger account.
- **Preconditions:** Not logged in.
- **Trigger:** Submits name, email, password.
- **Main flow:** Better Auth validates → creates `user` with `role = Passenger`, `isActive = true` → session cookie issued → return to saved booking step.
- **Alternative:** Already logged in → redirect to previous page.
- **Exceptions:** Invalid/duplicate email or weak password → neutral field errors; no hint whether email exists.
- **Postconditions:** `user` record exists; session active.
- **Endpoints:** Better Auth `/api/auth/*` in Next.js (not Express).
- **Related AC:** `AC-UC-04-01`…`AC-UC-04-03`.

### UC-05 — Log in
- **Primary actor:** Visitor
- **Domain module:** Session & RBAC
- **Goal:** Obtain a valid session.
- **Preconditions:** Account exists and is active.
- **Trigger:** Submits credentials.
- **Main flow:** Better Auth verifies → `session` record in MongoDB → cookie sent → role shown in UI only.
- **Alternative:** Deactivated account → access denied.
- **Exceptions:** Wrong credentials → generic error.
- **Postconditions:** Session record exists; role read from MongoDB on later API calls.
- **Endpoints:** Better Auth `/api/auth/*`.
- **Related AC:** `AC-UC-05-01`…`AC-UC-05-03`.

### UC-06 — Log out
- **Primary actor:** Passenger / Operator / Admin
- **Domain module:** Session & RBAC
- **Goal:** Invalidate session immediately.
- **Preconditions:** Logged in.
- **Trigger:** Clicks Log out.
- **Main flow:** Better Auth deletes session → cookie cleared.
- **Exceptions:** Already logged out → return to public page.
- **Postconditions:** Session no longer valid; API returns `401` afterwards.
- **Related AC:** `AC-UC-06-01`.

### UC-07 — Request simulated password reset
- **Primary actor:** Visitor
- **Domain module:** Session & RBAC + Notification & Audit
- **Goal:** Complete the simulated reset flow without real email.
- **Preconditions:** None.
- **Trigger:** Requests reset with email.
- **Main flow:** Neutral confirmation shown → `PASSWORD_RESET` notification written → `verification` token managed by Better Auth.
- **Exceptions:** Unknown email → same neutral confirmation (no enumeration).
- **Postconditions:** Notification entry written; no email sent.
- **Related AC:** `AC-UC-07-01`…`AC-UC-07-02`.

---

## Actor: Passenger — Booking and tickets

### UC-08 — Choose tickets and review total
- **Primary actor:** Passenger
- **Domain module:** Booking Service (UI calculation)
- **Goal:** See `fare × quantity` before committing.
- **Preconditions:** Valid schedule detail loaded.
- **Trigger:** Changes quantity.
- **Main flow:** Client computes total from snapshot fare; checks `quantity ≤ available`.
- **Alternative:** Not enough seats → inline error, Book disabled.
- **Exceptions:** Quantity < 1 → validation error.
- **Postconditions:** None; no server write.
- **Related AC:** `AC-UC-08-01`…`AC-UC-08-02`.

### UC-09 — Enter traveller details
- **Primary actor:** Passenger
- **Domain module:** Booking Service
- **Goal:** Provide one record per ticket.
- **Preconditions:** Quantity chosen.
- **Trigger:** Submits traveller form.
- **Main flow:** `travellers.length == quantity`; fields: fullName, age 1–120, gender enum, optional idNumber.
- **Exceptions:** Missing/invalid field or count mismatch → `400 VALIDATION_ERROR`.
- **Postconditions:** Input ready for hold creation.
- **Endpoints:** `POST /bookings/holds` payload.
- **Related AC:** `AC-UC-09-01`…`AC-UC-09-02`.

### UC-10 — Create seat hold (critical)
- **Primary actor:** Passenger
- **Domain module:** Booking Service + Data Access
- **Goal:** Reserve N seats for 10 minutes without double-booking.
- **Preconditions:** Logged in; active schedule; seats available.
- **Trigger:** `POST /bookings/holds` with `Idempotency-Key`.
- **Main flow:** Lazy-expire old holds → one atomic conditional update `held += N` only if `held+sold+N ≤ capacity` → insert `HELD` booking with fare snapshot, `expiresAt = now + holdMinutes`, unique key → return booking id + payment URL.
- **Alternative:** Same key replay → original response, `X-Idempotent-Replay: true`, no second hold.
- **Exceptions:** No seats → `409 INSUFFICIENT_SEATS`; expired/inactive schedule → `409/404`; unauthenticated → `401`.
- **Postconditions:** `held` increased by N; one `HELD` booking; payment session pending.
- **Endpoints:** `POST /bookings/holds`.
- **Related AC:** `AC-UC-10-01`…`AC-UC-10-07`.

### UC-11 — Pay via SSLCOMMERZ sandbox
- **Primary actor:** Passenger
- **Domain module:** Payment Service
- **Goal:** Complete sandbox payment; no real money.
- **Preconditions:** Live `HELD` booking and gateway URL.
- **Trigger:** Redirect to sandbox and use test credentials.
- **Main flow:** Browser leaves site → SSLCOMMERZ page shows sandbox notice → result returned to browser and IPN sent to API.
- **Alternative:** Browser closed before return → IPN still confirms (UC-13).
- **Exceptions:** Gateway unavailable → payment failure path (UC-15).
- **Postconditions:** Payment result available to API; booking still `HELD` until verified.
- **Endpoints:** `POST /bookings/holds` response contains `gatewayPageUrl`; external SSLCOMMERZ page.
- **Related AC:** `AC-UC-11-01`…`AC-UC-11-03`.

### UC-12 — Confirm after browser return
- **Primary actor:** Passenger
- **Domain module:** Payment Service + Booking Service
- **Goal:** Turn a verified payment into a confirmed ticket.
- **Preconditions:** Payment succeeded in sandbox; booking still live `HELD`.
- **Trigger:** `POST /bookings/{id}/confirm` with `valId`, `transactionId`, `amount`, same idempotency key.
- **Main flow:** Server validates result with SSLCOMMERZ → if success, short transaction: insert `SUCCESS` payment, move `held→sold`, set `CONFIRMED`, unique PNR, notification/audit → return ticket.
- **Alternative:** Already confirmed → same PNR returned, no new change.
- **Exceptions:** Amount mismatch, invalid `valId`, expired hold → `422`/`409`; no seat change on failure.
- **Postconditions:** Booking `CONFIRMED`; payment `SUCCESS`; seats sold.
- **Endpoints:** `POST /bookings/{id}/confirm`.
- **Related AC:** `AC-UC-12-01`…`AC-UC-12-06`.

### UC-13 — Receive authoritative IPN
- **Primary actor:** SSLCOMMERZ sandbox
- **Domain module:** Payment Service
- **Goal:** Confirm even when the browser disappears.
- **Preconditions:** SSLCOMMERZ has a result for a `tran_id`.
- **Trigger:** `POST /payments/ipn` form callback.
- **Main flow:** Verify signature/hash → find booking by transaction/idempotency → on valid success run same confirm transaction as UC-12 → respond `200 {received:true}`.
- **Alternative:** Duplicate callback → `200`, no second confirmation.
- **Exceptions:** Invalid hash → `401 INVALID_SIGNATURE`; failed status → payment `FAILED`, booking stays `HELD` until expiry.
- **Postconditions:** Same as UC-12 when valid.
- **Endpoints:** `POST /payments/ipn`.
- **Related AC:** `AC-UC-13-01`…`AC-UC-13-05`.

### UC-14 — Expire an unpaid hold (system)
- **Primary actor:** System (lazy trigger)
- **Domain module:** Booking Service
- **Goal:** Release seats from holds older than 10 minutes.
- **Preconditions:** `HELD` booking with `expiresAt < now`.
- **Trigger:** Next search, hold creation, or confirm action.
- **Main flow:** In one transaction mark `EXPIRED`, clear `expiresAt`, decrease `held`, write `HOLD_EXPIRED` notification.
- **Alternative:** No expired holds → continue without writes.
- **Exceptions:** Write conflict → retry transaction small number of times.
- **Postconditions:** Seats available again; hold can never be paid.
- **Endpoints:** Internal to Booking/Data Access; visible through `GET /search/trains`.
- **Related AC:** `AC-UC-14-01`…`AC-UC-14-04`.

### UC-15 — Handle payment failure and retry
- **Primary actor:** Passenger
- **Domain module:** Payment Service
- **Goal:** Understand failure without losing the hold prematurely.
- **Preconditions:** Failed sandbox result.
- **Trigger:** Failed verification or gateway error.
- **Main flow:** Insert payment `FAILED` (no seat change) → show friendly message → hold remains live until expiry.
- **Alternative:** Retry before expiry with same key → may succeed once.
- **Exceptions:** After expiry → `409 HOLD_EXPIRED`; restart booking.
- **Postconditions:** Failure record exists; no seats moved.
- **Endpoints:** `POST /bookings/{id}/confirm`, `GET /bookings/{id}/payment`.
- **Related AC:** `AC-UC-15-01`…`AC-UC-15-03`.

### UC-16 — View my tickets
- **Primary actor:** Passenger
- **Domain module:** Booking Service
- **Goal:** Find own bookings later.
- **Preconditions:** Logged in.
- **Trigger:** Opens My tickets.
- **Main flow:** `GET /bookings` filtered by `userId`, newest first, paginated; status filter.
- **Alternative:** No bookings → empty state.
- **Exceptions:** Direct id of someone else's booking → `403 FORBIDDEN`.
- **Postconditions:** None.
- **Endpoints:** `GET /bookings`, `GET /bookings/{id}`.
- **Related AC:** `AC-UC-16-01`…`AC-UC-16-03`.

### UC-17 — View / print simulated ticket
- **Primary actor:** Passenger
- **Domain module:** Booking Service
- **Goal:** See and print the ticket with PNR and simulated notice.
- **Preconditions:** Booking `CONFIRMED` and owned by user.
- **Trigger:** Opens ticket detail / clicks print.
- **Main flow:** `GET /bookings/{id}/ticket` returns journey, travellers, total, `reference`, notice `Simulated — not valid for travel`.
- **Exceptions:** `HELD`/`EXPIRED` booking → no ticket view.
- **Postconditions:** None.
- **Endpoints:** `GET /bookings/{id}/ticket`.
- **Related AC:** `AC-UC-17-01`…`AC-UC-17-03`.

### UC-18 — Resume booking after session expiry
- **Primary actor:** Passenger
- **Domain module:** Session & RBAC + Booking UI
- **Goal:** Log in again without losing the live hold.
- **Preconditions:** Hold still live; session expired mid-flow.
- **Trigger:** API returns `401` during booking.
- **Main flow:** Client preserves search/traveller state → login → retry original request with same idempotency key while hold live.
- **Alternative:** Hold expired meanwhile → show expiry message and restart.
- **Exceptions:** Repeated 401 → logout and restart login.
- **Postconditions:** None extra.
- **Related AC:** `AC-UC-18-01`…`AC-UC-18-02`.

---

## Actor: Operator

### UC-19 — Create train
- **Primary actor:** Operator
- **Domain module:** Catalog Service
- **Goal:** Add a reusable train definition.
- **Preconditions:** Operator/Admin session.
- **Trigger:** `POST /admin/trains`.
- **Main flow:** Validate unique `trainNumber`, route, times, fare > 0, `HH:mm` → insert `isActive: true` → audit `TRAIN_CREATED`.
- **Exceptions:** Duplicate number or bad input → `400/409`.
- **Postconditions:** Train exists; searchable once a schedule is added.
- **Endpoints:** `POST /admin/trains`.
- **Related AC:** `AC-UC-19-01`…`AC-UC-19-03`.

### UC-20 — Edit or deactivate train
- **Primary actor:** Operator
- **Domain module:** Catalog Service
- **Goal:** Keep catalog current without breaking sold tickets.
- **Preconditions:** Train exists.
- **Trigger:** `PATCH /admin/trains/{id}`.
- **Main flow:** Update train and all schedule snapshots in one transaction; audit change.
- **Alternative:** Deactivate → hidden from search; existing confirmed tickets unchanged.
- **Exceptions:** Capacity/fare conflict → validation error.
- **Postconditions:** Snapshots consistent with train.
- **Endpoints:** `PATCH /admin/trains/{id}`.
- **Related AC:** `AC-UC-20-01`…`AC-UC-20-03`.

### UC-21 — Create schedule
- **Primary actor:** Operator
- **Domain module:** Catalog Service
- **Goal:** Offer a train on a date with seat capacity.
- **Preconditions:** Train exists; date within 60 days.
- **Trigger:** `POST /admin/schedules`.
- **Main flow:** Copy train fields into `snapshot`; set `capacity ≤ 100`, `held=0`, `sold=0`, `isActive` → unique `(trainId, travelDate)`.
- **Exceptions:** Duplicate date or capacity >100 → `400/409`.
- **Postconditions:** Schedule visible in search.
- **Endpoints:** `POST /admin/schedules`.
- **Related AC:** `AC-UC-21-01`…`AC-UC-21-03`.

### UC-22 — Edit / deactivate schedule and capacity
- **Primary actor:** Operator
- **Domain module:** Catalog Service
- **Goal:** Adjust inventory safely.
- **Preconditions:** Schedule exists.
- **Trigger:** `PATCH /admin/schedules/{id}`.
- **Main flow:** Update capacity/active; audit change.
- **Alternative:** Lower capacity below `sold` → warn; confirmed bookings remain valid (cannot reduce below sold).
- **Exceptions:** `capacity < held + sold` → `400 VALIDATION_ERROR`.
- **Postconditions:** Counters remain consistent.
- **Endpoints:** `PATCH /admin/schedules/{id}`.
- **Related AC:** `AC-UC-22-01`…`AC-UC-22-03`.

### UC-23 — View all bookings with filters
- **Primary actor:** Operator
- **Domain module:** Admin & Reporting
- **Goal:** Inspect bookings by train/date/status.
- **Preconditions:** Staff session.
- **Trigger:** `GET /admin/bookings` with filters.
- **Main flow:** Paginated list using `bookings` + schedule lookup; sort by `createdAt`.
- **Exceptions:** Non-staff → `403`.
- **Postconditions:** None.
- **Endpoints:** `GET /admin/bookings`.
- **Related AC:** `AC-UC-23-01`…`AC-UC-23-02`.

### UC-24 — View dashboard
- **Primary actor:** Operator
- **Domain module:** Admin & Reporting
- **Goal:** See booking count and occupancy.
- **Preconditions:** Staff session.
- **Trigger:** `GET /admin/dashboard`.
- **Main flow:** Counts by status, simulated payment total, occupancy per train/date.
- **Exceptions:** Non-staff → `403`.
- **Postconditions:** None.
- **Endpoints:** `GET /admin/dashboard`.
- **Related AC:** `AC-UC-24-01`…`AC-UC-24-02`.

---

## Actor: Admin

### UC-25 — Manage users and roles
- **Primary actor:** Admin
- **Domain module:** Admin & Reporting
- **Goal:** Change role or deactivate an account.
- **Preconditions:** Admin session.
- **Trigger:** `PATCH /admin/users/{id}`.
- **Main flow:** Validate role enum/isActive → update Better Auth `user` record → role change effective on next request → audit `ROLE_CHANGED`.
- **Alternative:** Deactivating a user with an active hold releases that hold's seats.
- **Exceptions:** Non-admin → `403`; unknown user → `404`.
- **Postconditions:** User record updated; sessions lose access immediately if deactivated.
- **Endpoints:** `GET /admin/users`, `PATCH /admin/users/{id}`.
- **Related AC:** `AC-UC-25-01`…`AC-UC-25-04`.

### UC-26 — View audit log
- **Primary actor:** Admin
- **Domain module:** Notification & Audit
- **Goal:** Investigate staff/admin changes.
- **Preconditions:** Admin session.
- **Trigger:** `GET /admin/audit-logs`.
- **Main flow:** Append-only entries sorted by `createdAt`, filter by actor/target.
- **Exceptions:** Non-admin → `403`.
- **Postconditions:** None; no update/delete API exists.
- **Endpoints:** `GET /admin/audit-logs`.
- **Related AC:** `AC-UC-26-01`…`AC-UC-26-02`.

### UC-27 — Update configuration
- **Primary actor:** Admin
- **Domain module:** Admin & Reporting
- **Goal:** Change hold minutes, window, capacity cap, fee (MVP fee = 0).
- **Preconditions:** Admin session.
- **Trigger:** `PATCH /admin/config/{key}`.
- **Main flow:** Type-check value per key → update `app_config` → audit `CONFIG_UPDATED`.
- **Alternative:** Public config endpoint reflects new values.
- **Exceptions:** Unknown key or wrong type → `400`.
- **Postconditions:** Services read new value on next action.
- **Endpoints:** `GET/PATCH /admin/config`, `GET /config/public`.
- **Related AC:** `AC-UC-27-01`…`AC-UC-27-03`.

---

## Cross-cutting / system use cases

### UC-28 — Enforce RBAC and ownership
- **Primary actor:** System (Session & RBAC middleware)
- **Domain module:** Session & RBAC
- **Goal:** Server decides access; browser never does.
- **Preconditions:** Request to protected endpoint.
- **Trigger:** Any protected API call.
- **Main flow:** Read session token → check expiry → read `user.role/isActive` from MongoDB → compare to endpoint policy → ownership check for passenger bookings.
- **Exceptions:** Missing/invalid → `401`; wrong role/owner → `403`.
- **Postconditions:** Request allowed or denied.
- **Endpoints:** All protected `/api/v1` routes.
- **Related AC:** `AC-UC-28-01`…`AC-UC-28-04`.

### UC-29 — Write simulated notification and audit
- **Primary actor:** System
- **Domain module:** Notification & Audit
- **Goal:** Create traceable records without real delivery.
- **Preconditions:** Domain event occurred (confirm, expire, password reset, staff change).
- **Trigger:** Service calls notification helper.
- **Main flow:** Insert `notifications` and/or `audit_logs` entry; no email/SMS.
- **Alternative:** Notification write fails → booking still succeeds; error logged.
- **Exceptions:** Audit write fails on staff change → roll back the staff change transaction.
- **Postconditions:** Append-only records exist.
- **Related AC:** `AC-UC-29-01`…`AC-UC-29-04`.

### UC-30 — Prevent duplicate requests
- **Primary actor:** System
- **Domain module:** Booking / Payment
- **Goal:** Double-click or retry must not create two bookings or payments.
- **Preconditions:** `Idempotency-Key` on hold/confirm; unique transaction id on IPN.
- **Trigger:** Repeated request with same key.
- **Main flow:** Unique index detects duplicate → return original stored response with `X-Idempotent-Replay: true`.
- **Alternatives:** Concurrent first-time requests → one wins, other gets same response or `409` without extra seat change.
- **Exceptions:** Missing key → `400 VALIDATION_ERROR`.
- **Postconditions:** At most one seat change per key.
- **Endpoints:** `POST /bookings/holds`, `POST /bookings/{id}/confirm`, `POST /payments/ipn`.
- **Related AC:** `AC-UC-30-01`…`AC-UC-30-04`.

## Approval

Approved by the product owner on 2026-12-01. This use-case set contains no cancellation, refund, waitlist, seat selection, real payment, or official railway data features because those are out of scope. See `ACCEPTANCE-CRITERIA.md` for tests and `TRACEABILITY-MATRIX.md` for requirement coverage.
