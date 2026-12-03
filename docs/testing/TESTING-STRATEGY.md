# Testing Strategy — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Date | 2026-12-01 |
| Status | Approved by product owner on 2026-12-01 |
| Sources | `docs/PROJECT-SCOPE.md`, `docs/BUSINESS-RULES-AND-MODELS.md`, `docs/architecture/`, `docs/database/`, `docs/api/`, `docs/design/`, `docs/planning/` |
| Related | `docs/testing/TEST-CASE-CATALOG.md` |
| Tool gate | ADR-012 / TS-056 **closed** — Vitest + Supertest + Playwright + React Testing Library approved 2026-12-01 |

## 0. Beginner-friendly summary

Testing is how we prove the app does what the approved documents say. Because this system sells a limited number of seats, the most important tests are not "does the button look right" but **"can two people get the last seat?"**, **"does an expired hold ever get paid?"**, and **"can a fake payment callback confirm a ticket?"**.

We use a **test pyramid**: many cheap fast tests at the bottom, fewer slower tests at the top.

```mermaid
flowchart TD
    subgraph Pyramid["Testing pyramid"]
        U["Unit tests — many, fastest<br/>Vitest: fare/seat math, expiry, idempotency logic"]
        I["Integration tests — fewer<br/>Vitest + Supertest + Atlas test DB: transactions, repositories"]
        A["API / contract tests<br/>Supertest: schemas, 400/401/403, pagination"]
        C["Component tests<br/>Playwright / React Testing Library: shadcn UI"]
        E["End-to-end tests — fewest, slowest<br/>Playwright: search → book → pay → ticket"]
    end
    U --> I --> A --> C --> E
```

**Rule of thumb:** if a bug can be caught at a lower level, do not rely only on a browser test to catch it.

---

## 1. Testing approach and levels

| Level | Purpose | Scope in this project | Tool | Runs when |
| --- | --- | --- | --- | --- |
| **Unit** | Prove a single function/rule is correct in isolation | Fare total, available-seat math, date window, expiry timestamp, idempotency-key rules, error-code mapping | **Vitest** | On every code change |
| **Integration** | Prove modules work together with a real database | Repository operations, hold transaction, confirm transaction, lazy expiry, atomic `held` update, transaction rollback | **Vitest + Supertest + dedicated Atlas test DB** | On every code change; before merge |
| **API / contract** | Prove HTTP contract matches approved OpenAPI | Request validation, success/error envelopes, pagination, sorting whitelist, RBAC status codes | **Supertest** | Before merge |
| **Database** | Prove data invariants hold under real MongoDB behaviour | Unique train number, `(trainId, travelDate)`, `reference`, `idempotencyKey`, `transactionId`; counter guards; append-only audit | **Vitest against Atlas test DB** | With integration suite |
| **Frontend component** | Prove UI pieces render and respond correctly | Search card, traveller form, language toggle, ticket notice, disabled sold-out button, focus states | **Playwright component testing / React Testing Library** | Before merge |
| **End-to-end (E2E)** | Prove a real user journey works across both apps | Public search → login → hold → sandbox → confirm → ticket; staff catalog and booking list | **Playwright** | Nightly / before release; critical path on every PR |
| **Security** | Prove access rules and input safety | Session cookie, RBAC, ownership, invalid cookie, injection attempts, no secret/card leakage | Playwright negative tests + Supertest + manual checklist + `npm audit` | Before release and after auth changes |
| **Performance / load** | Measure speed and concurrency behaviour | Search latency, hold under concurrent requests, confirm latency, serverless cold start | Small Node script using built-in `fetch`; Vercel metrics | Before release; not a formal framework |
| **Regression** | Prove old behaviour still works after a change | Whole automated suite; tagged `smoke` and `full` | All above via CI (CI gate TS-061 still open) | Every PR; full suite before promotion |

### What we deliberately do not add in MVP

| Not added | Reason |
| --- | --- |
| Jest | We already approved Vitest for the same TypeScript toolchain. |
| Cypress | Playwright already covers real browser journeys. |
| mongodb-memory-server | Extra binary/complexity; approved Atlas test DB supports replica-set transactions. |
| k6 / Artillery / OWASP ZAP | New tools; use a small script and manual checklist until approved. |

---

## 2. Testing technologies — evaluation and recommendation

| Need | Recommendation | Why it fits the confirmed stack | Status |
| --- | --- | --- | --- |
| Unit + integration runner | **Vitest** | Native TypeScript/ESM, fast, works for backend and frontend | Approved (ADR-012) |
| HTTP API assertion | **Supertest** | Tests Express routes in-process without a browser; ideal for 400/401/403 and envelope checks | Approved as part of ADR-012 stack |
| Browser journeys | **Playwright** | Real Chromium clicks, desktop + mobile viewports, can also do API requests and component tests | Approved (ADR-012) |
| shadcn/Radix component rendering | **React Testing Library** | Checks accessible labels, roles and user-visible text rather than implementation details | Approved as part of ADR-012 stack |
| Database | **Dedicated MongoDB Atlas test database** | Same replica-set/transaction behaviour as production; no production data risk | Approved environment pattern (preview/test DB) |
| SSLCOMMERZ | **Sandbox only**, stubbed for most tests; one real sandbox journey in TS-064 | No real money; fast deterministic tests; real integration proven once | Approved rule (BR-11) |
| Performance | **Node script with built-in `fetch`** + Vercel metrics | No new framework; enough for the 2-second target and concurrency probes | Recommended, not a framework |
| Security baseline | Manual checklist + `npm audit` + negative tests | Catches obvious issues without introducing a new vendor | Recommended for MVP |
| CI | GitHub Actions once TS-061/ADR-013 is approved | Already proposed; runs lint/typecheck/tests before deploy | **Still gated** |

---

## 3. Test environments and data

| Environment | Purpose | Data |
| --- | --- | --- |
| **Local** | Developer runs unit/integration tests | Dedicated Atlas test DB or local test DB name; never production |
| **Test DB (Atlas)** | Automated suite | Seed data from TS-007 + known users (Passenger, Operator, Admin) |
| **Preview (Vercel)** | E2E against deployed apps | Separate Atlas DB / collection prefix; sandbox SSLCOMMERZ |
| **Demo production** | Final sanity run only | Sandbox credentials only; no live merchant account |

**Seed data requirements for repeatable tests**
- Trains: at least two routes, e.g. Dhaka→Chattogram and Dhaka→Sylhet.
- Schedules: dated within the 60-day window, one with capacity 1 for last-seat tests, one with capacity 100.
- Users: one active Passenger, one inactive Passenger, one Operator, one Admin.
- Config: `holdMinutes=10`, `bookingWindowDays=60`, `maxSeatsPerSchedule=100`, `serviceFeeBDT=0`.

**Reset rule:** every integration/concurrency test must start from a known counter state or clean up its own documents. Tests must never assume leftover data.

---

## 4. Unit and integration testing approach

### 4.1 Isolation rules

| Code under test | Technique | What we avoid |
| --- | --- | --- |
| Pure domain functions (fare, seat math, date window, PNR format) | No mocks; direct Vitest calls | Database and HTTP |
| Booking/Payment services | Inject fake repository and fake SSLCommerz client via dependency injection | Real network calls in unit tests |
| Repository / Data Access | Real Atlas test DB, wrapped in a transaction that is rolled back where possible | Mocking Mongoose behaviour we need to trust |
| Route handlers | Supertest with real app, real test DB, stubbed external payment client | Starting a separate server process for every test |
| Frontend components | RTL/Playwright with rendered props and mocked API client | Real payment page in component tests |
| E2E | Real apps + Atlas test DB + SSLCOMMERZ sandbox (or stubbed provider for speed) | Production data |

### 4.2 What each layer must prove

- **Domain logic:** BR-1…BR-10 are enforced even if the UI is bypassed.
- **Repository:** unique indexes actually reject duplicates; atomic conditional update returns `matchedCount = 0` when seats are short.
- **Validation:** Zod rejects bad types, bad enums, missing `Idempotency-Key`, wrong date format.
- **Auth/RBAC:** middleware reads the role from MongoDB, not from the browser; ownership uses `booking.userId`.
- **Module interactions:** Booking calls Catalog (read) and Payment (initiate/confirm); Payment never touches seat counters; Catalog never calls Booking.
- **Transactions:** hold, confirm and expiry commit fully or roll back fully; write conflicts are retried a small number of times.
- **Error handling:** every failure returns the approved error envelope with a stable `code` and `requestId`; details are never leaked to the user.

### 4.3 Mocks and stubs — boundaries

```mermaid
flowchart LR
    T[Vitest test] --> S[Service]
    S --> FR[Fake Repository]
    S --> FP[Fake Payment Client]
    S --> FN[Fake Notifier]
    T2[Supertest test] --> R[Real Express app]
    R --> DB[(Atlas test DB)]
    R --> SP[Stubbed SSLCommerz client]
```

**Never stub:** MongoDB atomic behaviour in concurrency tests, Better Auth session lookup in security tests, or the unique-index checks. Those are exactly the things we must verify for real.

---

## 5. Entry and exit criteria

### Entry criteria for a test task
- Related task `TS-xxx` is code-complete and typechecks.
- Test database is reachable and seeded.
- Relevant AC IDs from `ACCEPTANCE-CRITERIA.md` are identified.

### Exit criteria (Definition of Done for testing)
- Every linked `AC-...` has a passing `TC-...`.
- No test writes to production data or logs secrets/card data.
- Failure messages are asserted, not just success messages.
- Concurrent tests are repeated enough times to expose races (recommended: at least 20 iterations locally, 100 in CI if runtime allows).
- Results recorded for TS-065 traceability sign-off.

---

## 6. CI and regression strategy

- **Every PR:** lint → typecheck → Vitest unit → Supertest API → Playwright critical path (smoke).
- **Before release:** full Playwright suite, concurrency suite, security checklist, performance probe.
- **Tags:** `smoke` (fast, critical path), `full` (all), `slow` (concurrency/performance), `manual` (sandbox real payment, security checklist).
- CI automation itself depends on **TS-061 / ADR-013**, which is still open. Until approved, run the same commands locally and record results in TS-065. No CI behaviour is assumed.

---

## 7. Traceability and out-of-scope guard

This strategy uses the IDs from `docs/planning/`:
- `AC-...` → test case `TC-AC-...` (one-to-one from `TRACEABILITY-MATRIX.md`).
- New supplementary IDs: `TC-WF-xx` workflows, `TC-CON-xx` concurrency, `TC-SEC-xx` security, `TC-PERF-xx` performance. Each maps back to AC IDs in `TEST-CASE-CATALOG.md`.

**Out-of-scope assertions (do not invent tests for features we do not have):**
- No cancellation endpoint, refund endpoint, amendment or waitlist — `AC-NF-02`.
- No seat numbers or classes — `AC-NF-02`.
- No Stations/Routes/intermediate-stop collections — origin/destination are text fields only (`DATABASE-DESIGN.md` section 5).
- No real money or card data — `AC-NF-03`.
- No official Bangladesh Railway data — operator-managed catalog (BR-12).

## 8. Approval

This strategy is proposed. Tool selection is already approved (ADR-012); CI automation remains gated by ADR-013. Detailed scenarios are in `TEST-CASE-CATALOG.md`.
