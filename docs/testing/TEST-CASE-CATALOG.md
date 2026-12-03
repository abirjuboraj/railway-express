# Test Case Catalog — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Date | 2026-12-01 |
| Status | Approved by product owner on 2026-12-01 |
| Sources | `docs/planning/ACCEPTANCE-CRITERIA.md`, `docs/planning/TRACEABILITY-MATRIX.md`, `docs/testing/TESTING-STRATEGY.md` |
| ID scheme | `TC-AC-...` one-to-one with acceptance criteria; supplementary `TC-WF-xx`, `TC-CON-xx`, `TC-SEC-xx`, `TC-PERF-xx` |

## 0. How to read the catalog

- **Level:** U=unit, I=integration, API=HTTP contract, C=component, E2E=browser, S=security/manual.
- Each scenario is written in **Given / When / Then** form where useful.
- `TC-WF`, `TC-CON`, `TC-SEC`, `TC-PERF` are supplementary tests that map back to the `AC` IDs in the planning pack.
- A test is not "done" until the failure path is asserted too, not just the happy path.

---

## 1. Critical business workflow scenarios

### TC-WF-01 — Train search by source, destination and date
**Maps to:** AC-UC-01-01…04, API-03 · **Levels:** API, E2E, C

| Case | Given / When / Then |
| --- | --- |
| Normal | Given active schedules Dhaka→Chattogram within 60 days, when `GET /search/trains` is called with those inputs, then only matching active schedules are returned with `availableSeats = capacity − held − sold` and `meta` page values. |
| Validation | Given a past date or a date >60 days ahead, when search is called, then `400 VALIDATION_ERROR` with field detail is returned and the UI shows an inline error. |
| Edge | Given origin = destination, when search is called, then `400 VALIDATION_ERROR`. |
| Alternative | Given no matching schedules, when results load, then a friendly empty state appears and no `Book` action is offered. |
| Edge | Given `sort=unknownField:asc`, when search is called, then `400 VALIDATION_ERROR` (whitelist enforced). |
| Component | Given a sold-out result card, when rendered, then `Book` is disabled and seats-left text reads zero. |

### TC-WF-02 — Route and intermediate station scope guard
**Maps to:** BR-12, AC-NF-02, `DATABASE-DESIGN.md` section 5 · **Levels:** API, S

> **Important:** The approved model has **no Stations, Routes, or route-stop collections** and no intermediate-station inventory. We do **not** invent a test for station-by-station booking.

| Case | Given / When / Then |
| --- | --- |
| Scope guard | Given any request containing `via`, `intermediateStations`, or `routeStops`, when sent to the API, then it is ignored/rejected by validation and no such field is stored. |
| Data model | Given a train document, when inspected, then only `origin` and `destination` text exist; no stop array exists. |
| UI guard | Given a search screen, when scanned, then no intermediate-station selector is present. |

### TC-WF-03 — Schedule and fare retrieval / snapshot
**Maps to:** AC-UC-02-01…03, AC-UC-10-06, AC-UC-20-01…03 · **Levels:** I, API

| Case | Given / When / Then |
| --- | --- |
| Normal | Given a schedule with a snapshot, when `GET /schedules/{id}` is called, then train number, name, route, times, fare and counters match the approved snapshot fields. |
| Freshness | Given a hold expired since last read, when availability is called, then counters reflect released seats (no cache). |
| Snapshot propagation | Given a train fare edited by an Operator, when schedules are read, then all snapshots show the new fare in the same committed transaction. |
| Fare lock | Given a booking created at fare 450, when the train fare later changes to 500, then the booking still shows `farePerTicketBDT=450` and correct total. |
| Failure | Given an unknown/deactivated schedule id, when detail is called, then `404 NOT_FOUND`. |

### TC-WF-04 — Seat availability
**Maps to:** AC-UC-01-01, AC-UC-14-02…03 · **Levels:** U, I, API

| Case | Given / When / Then |
| --- | --- |
| Math | Given capacity 100, held 5, sold 40, when availability is computed, then available = 55. |
| Never negative | Given `held+sold` equals capacity, when availability is read, then available = 0 and `Book` is disabled. |
| Lazy expiry effect | Given one expired hold of 2 seats, when search runs, then availability increases by 2. |
| No cache | Given two rapid reads after a hold, when both return, then both reflect the new counter — no stale value. |

### TC-WF-05 — Temporary seat reservation (hold)
**Maps to:** AC-UC-10-01…07, AC-UC-30-01…04 · **Levels:** U, I, API, E2E

| Case | Given / When / Then |
| --- | --- |
| Normal | Given capacity 100, held 3, sold 40, when a hold for 2 seats succeeds, then `held=5`, one `HELD` booking exists, fare snapshot/total correct, `expiresAt ≈ now+10 min`. |
| Failure | Given only 1 seat left, when a hold for 2 is requested, then `409 INSUFFICIENT_SEATS` and no counter/booking change. |
| Rollback | Given booking insert is forced to fail, when the transaction ends, then `held` is unchanged. |
| Idempotency | Given the same `Idempotency-Key` is sent twice, when both finish, then one booking exists and the second response has `X-Idempotent-Replay: true`. |
| Missing key | Given no `Idempotency-Key`, when hold is called, then `400 VALIDATION_ERROR`. |
| Auth | Given no session, when hold is called, then `401`; given a Passenger calling a staff route, then `403`. |
| Edge | Given quantity > available but within capacity, when hold is called, then rejected atomically; no partial hold. |

### TC-WF-06 — Booking confirmation after browser return
**Maps to:** AC-UC-12-01…06 · **Levels:** I, API, E2E

| Case | Given / When / Then |
| --- | --- |
| Normal | Given live `HELD` booking and verified success with matching amount, when confirm is called, then payment `SUCCESS`, seats `held→sold`, booking `CONFIRMED`, unique PNR returned, notification/audit written. |
| Replay | Given already `CONFIRMED`, when confirm is called with same key, then same PNR returned and no second change. |
| Amount mismatch | Given amount differs from booking total, when confirm is called, then `422 PAYMENT_FAILED` and seats stay held. |
| Invalid validation id | Given invalid `valId`, when confirm is called, then `422` and no `SUCCESS` payment. |
| Expired | Given hold expired, when confirm is called, then `409 HOLD_EXPIRED`. |
| Failure record | Given verification fails, when confirm path runs, then `FAILED` payment exists and no seat change. |

### TC-WF-07 — SSLCommerz IPN and authoritative confirmation
**Maps to:** AC-UC-13-01…05, ADR-008 · **Levels:** I, API, INT

| Case | Given / When / Then |
| --- | --- |
| Normal | Given valid signed IPN with success status for a live booking, when `POST /payments/ipn` is called, then booking confirmed exactly once and `200 {received:true}` returned. |
| No cookie | Given no session cookie, when IPN is called, then it is accepted based on provider hash verification alone. |
| Invalid hash | Given a modified `ipnHash`, when IPN is called, then `401 INVALID_SIGNATURE` and no data changes. |
| Duplicate | Given the same IPN delivered 5 times, when all calls finish, then one payment/PNR exists and all return 200. |
| Provider failure/cancel | Given IPN reports failure or provider-cancelled status, when processed, then `FAILED` payment recorded, booking stays `HELD` until expiry, no seat move, no refund. |
| Browser-close | Given browser never returns but IPN succeeds, when user opens My tickets, then booking is `CONFIRMED`. |

### TC-WF-08 — Expiration, and the absence of cancellation
**Maps to:** AC-UC-14-01…04, AC-NF-02 · **Levels:** U, I, API, E2E

| Case | Given / When / Then |
| --- | --- |
| Normal expiry | Given a `HELD` booking past expiry, when search/hold/confirm action occurs, then booking `EXPIRED`, `expiresAt` cleared, `held` reduced, notification written. |
| No worker | Given no action for an hour, when nobody calls the API, then no cleanup occurs (lazy by design). |
| Expired cannot pay | Given `EXPIRED` booking, when confirm/IPN success arrives, then `409 HOLD_EXPIRED` and no confirmation. |
| No cancellation feature | Given any user or staff, when looking for cancel/amend endpoints or buttons, then none exist (AC-NF-02). |

### TC-WF-09 — Payment initiation
**Maps to:** AC-UC-11-01…03, AC-NF-03 · **Levels:** I, API, E2E

| Case | Given / When / Then |
| --- | --- |
| Normal | Given a live hold, when hold response is received, then it includes a sandbox `gatewayPageUrl` and a payment screen notice that no real money moves. |
| Sandbox only | Given any payment record, when inspected, then `provider=SSLCOMMERZ`, `environment=sandbox`. |
| Gateway down | Given SSLCommerz initiation fails, when hold is requested, then a friendly error is returned and seats are not held (transaction not committed). |
| Redirect | Given the gateway URL, when opened, then the SSLCommerz sandbox page loads; browser return lands on our confirmation page. |

### TC-WF-10 — Payment success, failure and cancellation
**Maps to:** AC-UC-11-02, AC-UC-15-01…03, AC-UC-13-04 · **Levels:** E2E, I

| Case | Given / When / Then |
| --- | --- |
| Success | Given test credentials, when sandbox payment succeeds, then both browser return and IPN can confirm exactly once. |
| Failure | Given sandbox reports failed, when result is processed, then failure shown, hold remains live until expiry, no seat change. |
| Provider cancellation | Given passenger cancels at the SSLCommerz page, when callback arrives with cancelled/failed status, then no booking confirmation and no refund; hold expires naturally. |
| Retry | Given hold still live after failure, when passenger retries with same key and valid result, then confirmation succeeds once. |
| After expiry | Given hold expired after failure, when retry is attempted, then `409 HOLD_EXPIRED`. |

### TC-WF-11 — Payment verification and refunds guard
**Maps to:** ADR-008, BR-7, AC-NF-03 · **Levels:** API, S

| Case | Given / When / Then |
| --- | --- |
| Verification present | Given any confirm or IPN request, when processed, then a server-side verification call/hash check happens; the browser result alone is never trusted. |
| No refund endpoint | Given any HTTP method on `/refund`, `/payments/refund`, or similar, when called, then `404` — no refund logic exists. |
| No refund UI | Given ticket and booking screens, when scanned, then no refund/cancellation button appears. |
| No card data | Given payment request/response/log, when inspected, then no card number or real credential is present. |

### TC-WF-12 — Passenger booking history
**Maps to:** AC-UC-16-01…03, AC-UC-17-01…03 · **Levels:** API, E2E

| Case | Given / When / Then |
| --- | --- |
| Normal | Given a passenger with 3 bookings, when My tickets opens, then only those 3 appear, newest first. |
| Pagination | Given 25 bookings, when page 2 with `limit=20` is requested, then correct slice and `meta` counts returned. |
| Filtering | Given `status=EXPIRED`, when list is filtered, then only expired bookings appear. |
| Ownership | Given another user's booking id, when detail/ticket is requested, then `403 FORBIDDEN`. |
| Ticket print | Given a `CONFIRMED` booking, when ticket is opened/printed, then PNR, journey, travellers, total and "Simulated — not valid for travel" are visible. |
| Non-confirmed | Given `HELD`/`EXPIRED`, when ticket is requested, then no printable ticket is returned. |

### TC-WF-13 — Administrative operations
**Maps to:** AC-UC-19…27, AC-NF-07 · **Levels:** API, E2E, S

| Case | Given / When / Then |
| --- | --- |
| Train CRUD | Given Operator session, when train is created/listed/edited/deactivated, then each operation succeeds, duplicate number → 409, audit entry written. |
| Schedule CRUD | Given Operator session, when schedule is created with capacity 101, then `400`; duplicate train/date → 409; edit below `held+sold` → 400. |
| Snapshot | Given train edit, when schedules are read, then snapshots updated in one transaction. |
| Booking list | Given staff filters, when `GET /admin/bookings` is called, then matching bookings with pagination are returned; Passenger → 403. |
| Dashboard | Given bookings in all states, when dashboard loads, then counts and occupancy match DB. |
| User roles | Given Admin session, when role changes, then next request uses new server-side role; non-admin → 403; audit entry exists. |
| Deactivate with hold | Given user has live hold, when deactivated, then hold expires and seats released. |
| Config | Given Admin changes `holdMinutes`, when new hold is created, then expiry reflects new value; wrong type → 400. |
| Audit | Given staff actions, when audit opens, then append-only entries appear newest first; no update/delete endpoint exists. |

---

## 2. Concurrency and data consistency scenarios

All concurrency tests run against the **Atlas test DB** with built-in `fetch` and `Promise.all` (no new framework). Repeat enough times to expose races.

```mermaid
sequenceDiagram
    participant T as Test runner
    participant A as Express API (test)
    participant D as Atlas test DB
    T->>A: N parallel holds, same schedule, 1 seat
    A->>D: N atomic conditional updates
    D-->>A: exactly 1 matchedCount = 1
    A-->>T: 1 success + N-1 INSUFFICIENT_SEATS
    T->>D: assert held=1, sold=0, bookings=1
```

| ID | Maps to | Scenario | Verification |
| --- | --- | --- | --- |
| **TC-CON-01** | AC-UC-10-01…03, AC-NF-06 | 10 parallel holds for the **last seat** on one schedule. | Exactly 1 `201`, 9 `409`; `held=1`, `sold=0`, one `HELD` booking; no negative availability. |
| **TC-CON-02** | AC-UC-30-01…02 | Two holds with the **same idempotency key** at the same moment. | One booking; `held` increased once; both responses same booking id; one has replay header. |
| **TC-CON-03** | AC-UC-14-01…04 | Expired hold cleanup racing a new hold that needs those seats. | Expiry transaction commits first; new hold succeeds using released seats; counters never exceed capacity. |
| **TC-CON-04** | BR-5/6 | Confirm request racing with expiry on the same booking. | Exactly one outcome: either `CONFIRMED` with `held→sold`, or `EXPIRED` with seats released — never both. |
| **TC-CON-05** | AC-UC-12-02, AC-UC-30-03 | 5 parallel confirm requests with same key and valid result. | One payment, one PNR, one seat move; others replay same result. |
| **TC-CON-06** | AC-UC-13-03 | IPN delivered 10 times concurrently with browser confirm. | One confirmation total; all callbacks return 200; no duplicate payment record. |
| **TC-CON-07** | AC-NF-06 | Force transient write conflict during hold/confirm. | Service retries; either full commit or full rollback; no partial booking/payment/counter state. |
| **TC-CON-08** | BR-6, DB consistency | After mixed holds/confirms/expiries, assert `booking.status`, `payment.status` and `schedule` counters all agree. | `CONFIRMED` count = `sold`; `HELD` count = `held`; `EXPIRED` contributes to neither. |
| **TC-CON-09** | AC-UC-25-03 | Admin deactivates a user while that user's hold is being confirmed. | Deactivation wins or confirmation wins, but never a confirmed booking for a deactivated user with inconsistent counters. |

**Race-test rule:** never assert only HTTP status. Always query the test DB afterwards and assert counters, booking statuses and payment records together.

---

## 3. Authentication and security scenarios

| ID | Maps to | Given / When / Then |
| --- | --- | --- |
| **TC-SEC-01** | AC-UC-05-01, AC-UC-28-01 | Given valid Better Auth session cookie, when protected API is called, then session is looked up in MongoDB and request proceeds with server-side role. |
| **TC-SEC-02** | AC-UC-28-02 | Given no cookie, when protected API is called, then `401 UNAUTHENTICATED`. |
| **TC-SEC-03** | AC-UC-28-03 | Given Passenger cookie, when Operator/Admin endpoint is called, then `403 FORBIDDEN`. |
| **TC-SEC-04** | AC-UC-16-03, AC-UC-28-04 | Given passenger A, when booking id of passenger B is requested, then `403`; guessing PNR also denied. |
| **TC-SEC-05** | AC-UC-06-01, session expiry | Given session deleted/expired mid-booking, when API is called, then `401`; client preserves state and can resume after login while hold is live. |
| **TC-SEC-06** | AC-UC-28-02 | Given a manipulated/expired/unknown cookie value, when API is called, then `401`; no role is taken from browser payload. |
| **TC-SEC-07** | AC-UC-01-02, AC-UC-09-02 | Given malicious input such as `{"$ne":null}` in a string field, when validation runs, then `400 VALIDATION_ERROR`; no NoSQL operator is passed to MongoDB. |
| **TC-SEC-08** | CSRF gap (traceability item 8) | Given a cross-origin mutation without approved origin/CSRF protection, when sent, then rejected once the mechanism is decided in TS-015/016. Currently recorded as a gap, not silently assumed. |
| **TC-SEC-09** | Rate-limit gap (item 9) | Given repeated login/search/booking calls, when thresholds are approved, then `429 RATE_LIMITED`; no threshold invented before approval. |
| **TC-SEC-10** | AC-NF-01, AC-NF-03 | Given logs and responses, when inspected, then no password, password hash, card data, full ID number or secret appears. |
| **TC-SEC-11** | AC-UC-26-02, AC-NF-07 | Given an audit entry, when any update/delete is attempted, then no such endpoint exists and the record is unchanged. |
| **TC-SEC-12** | AC-NF-02 | Given any screen/API, when searched, then no cancellation, refund, waitlist, seat number, seat class or official-railway claim is present. |

**Login error rule:** wrong password and unknown email must produce the same neutral message (AC-UC-04-03, AC-UC-07-01).

---

## 4. Performance and load scenarios

Targets are estimates from AC-NF-05, not commitments. Measure with seed data and record actual numbers in TS-064.

| ID | Maps to | Scenario | Target / note |
| --- | --- | --- | --- |
| **TC-PERF-01** | AC-NF-05 | Search with a few hundred schedules, 20 parallel requests. | Each response < 2 s; check query uses the approved compound index, not a collection scan. |
| **TC-PERF-02** | TC-CON-01 | 50 parallel holds on a 100-seat schedule. | No oversell; p95 acceptable for demo; record actual latency. |
| **TC-PERF-03** | AC-UC-12 | Confirm + IPN under moderate repetition. | External verification call short; DB transaction stays brief; no network call inside the transaction. |
| **TC-PERF-04** | Deployment risk | Vercel cold start on the Express serverless wrapper. | Measure first request after idle; note as known trade-off, not a defect. |

---

## 5. Regression and release suite

| Suite | Contents | When |
| --- | --- | --- |
| **smoke** | TC-WF-01, 05, 06, 07, 12 + login + RBAC happy path | Every PR |
| **full** | All `TC-AC-...`, `TC-WF-xx`, `TC-CON-xx`, `TC-SEC-xx` | Before release / TS-064 |
| **slow** | TC-CON-01…09, TC-PERF-01…04 | Nightly or manual before demo |
| **manual** | One real SSLCommerz sandbox booking, printed ticket, security checklist | TS-064 sign-off |

---

## 6. Traceability summary

| Catalog section | Planning link | Verification destination |
| --- | --- | --- |
| Workflow scenarios | `AC-UC-01…30`, `AC-NF-01…08` | TS-057…TS-060, TS-064 |
| Concurrency | AC-UC-10/12/13/14, AC-NF-06 | TS-058 |
| Security | AC-UC-04…07, 16, 25…28, AC-NF-01…03 | TS-059, TS-060, manual checklist |
| Performance | AC-NF-05 | TS-064 |
| Sign-off | All requirements | TS-065 `TRACEABILITY-MATRIX.md` |

## 7. Approval

This catalog is proposed. Tool selection is approved (ADR-012); CI automation remains gated by ADR-013. No tests exist yet — this is a design, not implementation.
