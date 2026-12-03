# Development Backlog — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Date | 2026-12-01 |
| Status | Approved by product owner on 2026-12-01 |
| Capacity assumption | Solo, part-time 10–15 h/week → ~20–30 h per 2-week sprint |
| Estimates | Planning estimates only, not commitments; re-estimate after each sprint |
| ID scheme | `TS-xxx` task; `UC-xx`, `AC-...`, `FE-xx`, `EP-xx` cross-referenced from other docs |

## 0. Priority key

- **P0** — blocks later work or a decision gate.
- **P1** — required for the approved MVP.
- **P2** — quality/handover, still required before sign-off.

Areas: **FE** frontend, **BE** backend, **DB** database, **INT** integration, **TEST** testing, **INFRA** infrastructure, **PM** product/decision.

---

## EP-01 — Foundations and governance

| ID | Title & description | Epic/Feature | UC / AC | Area | Depends on | Pri | Effort | Definition of Done |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TS-001 | Record tooling decisions: Zod accepted (ADR-011); testing stack accepted (ADR-012); CI remains an explicit gate | EP-01 / FE-01 | All AC (enabler) | PM | — | P0 | 1 h | ADR-011 and ADR-012 Accepted 2026-12-01; ADR-013 gated |
| TS-002 | Create two-app skeleton: Next.js website + Express/TypeScript API with build/typecheck scripts | EP-01 / FE-02 | AC-NF-01 | INFRA | TS-001 | P0 | 3 h | Both apps install, build and typecheck locally; two folders documented |
| TS-003 | Define environment variable names/templates (DB URL, auth secret, SSLCommerz sandbox id/secret, app URL, hold minutes); no real secrets | EP-01 / FE-02 | AC-NF-01, AC-UC-11-01 | INFRA | TS-002 | P0 | 2 h | `.env.example` files only; secrets absent from docs/repo |
| TS-004 | Provision MongoDB Atlas free-tier cluster and application DB user | EP-01 / FE-03 | AC-UC-10-01 | DB | TS-002 | P0 | 2 h | Connection succeeds from API; transactions supported (replica set) |
| TS-005 | Define Mongoose models/validators for `trains`, `schedules`, `bookings`, `payments`, `notifications`, `audit_logs`, `app_config` | EP-01 / FE-03 | AC-UC-10-06, AC-UC-29-01 | DB | TS-004 | P0 | 5 h | Schemas enforce approved enums, fare snapshot, embedded travellers, unique keys |
| TS-006 | Create approved unique/compound/partial/sparse indexes and collection validators | EP-01 / FE-03 | AC-UC-10-03, AC-UC-21-03 | DB | TS-005 | P0 | 3 h | Index list matches `INDEXING-STRATEGY.md`; no TTL index on expiry |
| TS-007 | Seed `app_config` keys and minimal demo train/schedule data | EP-01 / FE-03 | AC-UC-27-01 | DB | TS-006 | P1 | 2 h | `holdMinutes=10`, `bookingWindowDays=60`, `maxSeatsPerSchedule=100`, `serviceFeeBDT=0`; demo schedule searchable |
| TS-008 | Implement standard success/list/error envelope, correlation id and Zod validation helper at route boundary | EP-01 / FE-04 | AC-UC-01-02, AC-UC-09-02, AC-UC-30-04 | BE | TS-002, TS-001 | P0 | 3 h | Errors return `error{code,message,details,requestId}`; Zod used in first route |
| TS-009 | Implement `/health` and structured JSON request logging | EP-01 / FE-05 | AC-NF-01 | BE | TS-008 | P1 | 1.5 h | `/health` returns `ok`; logs contain route + correlation id, no secrets |
| TS-010 | Define shared TypeScript contract types matching `openAPI.yaml` (no code generation required) | EP-01 / FE-04 | All endpoint AC | BE | TS-002 | P1 | 2 h | Types exist for all request/response schemas in the approved spec |
| TS-011 | Implement notification and audit write helpers used by services | EP-01 / FE-05 | AC-UC-29-01…04 | BE | TS-005 | P1 | 2 h | Helpers insert append-only records; failure behaviour matches approved doc |

## EP-02 — Identity and access

| ID | Title & description | Epic/Feature | UC / AC | Area | Depends on | Pri | Effort | Definition of Done |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TS-012 | Configure Better Auth with custom `role` and `isActive` fields on `user` | EP-02 / FE-06 | AC-UC-04-01, AC-UC-25-01 | BE | TS-004, TS-002 | P0 | 3 h | New users default to Passenger/active; Better Auth owns its collections/indexes |
| TS-013 | Build register, login and logout screens with neutral errors | EP-02 / FE-07 | AC-UC-04…06 | FE | TS-012, TS-028 | P1 | 5 h | All three flows work; wrong credentials show generic error |
| TS-014 | Build simulated password reset request + `PASSWORD_RESET` notification | EP-02 / FE-08 | AC-UC-07 | FE | TS-012, TS-011 | P2 | 3 h | Same neutral confirmation for any email; notification written; no email sent |
| TS-015 | Implement Express session middleware: token lookup, expiry, `isActive`, role from MongoDB | EP-02 / FE-09 | AC-UC-05-01, AC-UC-06-01 | BE | TS-012, TS-008 | P0 | 4 h | Invalid session → 401; deactivated user denied on next request |
| TS-016 | Implement RBAC policy table and ownership guards for all protected routes | EP-02 / FE-09 | AC-UC-28-01…04 | BE | TS-015 | P0 | 3 h | Role matrix in `API_DESIGN.md` enforced; other user's booking → 403 |
| TS-017 | Implement Admin user list + role/active change with audit | EP-02 / FE-10 | AC-UC-25, AC-NF-07 | BE+FE | TS-016 | P1 | 5 h | `GET/PATCH /admin/users` work; role change effective next request; audit entry |

## EP-03 — Train catalog and search

| ID | Title & description | Epic/Feature | UC / AC | Area | Depends on | Pri | Effort | Definition of Done |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TS-018 | Implement catalog data-access methods (train/schedule find, insert, update) | EP-03 / FE-13 | AC-UC-19…22 | DB | TS-005 | P0 | 3 h | Only Data Access touches collections; methods usable by services |
| TS-019 | Implement `POST /admin/trains` with Zod validation and audit | EP-03 / FE-11 | AC-UC-19 | BE | TS-018, TS-016 | P0 | 3 h | Duplicate train number → 409; valid train created; audit written |
| TS-020 | Implement `GET /admin/trains` with page/limit/sort whitelist | EP-03 / FE-11 | AC-UC-19-01 | BE | TS-018, TS-016 | P1 | 2 h | List envelope with meta; unknown sort field → 400 |
| TS-021 | Implement `PATCH /admin/trains/{id}` incl. schedule snapshot propagation in one transaction | EP-03 / FE-11 | AC-UC-20 | BE | TS-019, TS-018 | P1 | 4 h | Editing train updates all snapshots atomically; confirmed bookings unchanged |
| TS-022 | Implement `POST /admin/schedules` with snapshot, ≤100 capacity, date window | EP-03 / FE-12 | AC-UC-21 | BE | TS-018, TS-016 | P0 | 4 h | Snapshot matches train; capacity 101 → 400; duplicate train/date → 409 |
| TS-023 | Implement `GET /admin/schedules` with trainId/travelDate filters | EP-03 / FE-12 | AC-UC-21 | BE | TS-018 | P1 | 2 h | Filters and pagination work; staff-only |
| TS-024 | Implement `PATCH /admin/schedules/{id}` with `capacity ≥ held+sold` guard | EP-03 / FE-12 | AC-UC-22 | BE | TS-022 | P1 | 3 h | Invalid capacity → 400; deactivation hides from search; audit written |
| TS-025 | Implement Search Service + `GET /search/trains`: lazy-expire trigger, compound index query, availability math | EP-03 / FE-14 | AC-UC-01, AC-UC-14-02 | BE | TS-018, TS-011 | P0 | 5 h | Results use approved index; availability = capacity−held−sold; no cache |
| TS-026 | Implement `GET /schedules/{id}` and `/availability` | EP-03 / FE-15 | AC-UC-02 | BE | TS-025 | P1 | 2 h | Unknown/deactivated → 404; counters fresh |
| TS-027 | Implement `GET /config/public` | EP-03 / FE-16 | AC-UC-27-01 | BE | TS-005 | P1 | 1 h | Returns holdMinutes/window/cap cap/fee from `app_config` |

## EP-06 — Passenger UI/UX

| ID | Title & description | Epic/Feature | UC / AC | Area | Depends on | Pri | Effort | Definition of Done |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TS-028 | Set up shadcn/ui + Tailwind theme: light, green/white, rounded cards, fonts with Bengali fallback | EP-06 / FE-30 | AC-NF-04, design direction | FE | TS-002 | P0 | 3 h | Tokens/components render; no dark theme; no official branding |
| TS-029 | Implement Bengali/English dictionaries and language toggle with English fallback | EP-06 / FE-31 | AC-UC-03 | FE | TS-028 | P1 | 4 h | Toggle works on every screen; missing key falls back; BDT/dates unchanged |
| TS-030 | Build accessible layouts: passenger top menu, staff left sidebar, focus states | EP-06 / FE-32 | AC-NF-04 | FE | TS-028, TS-029 | P1 | 4 h | Keyboard navigation works; roles show the right shell |
| TS-031 | Build search form, result cards, sorting controls and empty state | EP-06 / FE-33 | AC-UC-01, AC-UC-08-02 | FE | TS-030, TS-025 | P1 | 5 h | Inline validation; sold-out cards disable Book; responsive on 3 breakpoints |
| TS-032 | Build train detail page with availability and Book entry | EP-06 / FE-34 | AC-UC-02, AC-UC-08 | FE | TS-031, TS-026 | P1 | 3 h | Shows route/times/fare/seats; guest clicking Book leads to login |

## EP-04 — Booking and seat safety

| ID | Title & description | Epic/Feature | UC / AC | Area | Depends on | Pri | Effort | Definition of Done |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TS-033 | Build traveller form with quantity, per-traveller fields and live total | EP-04 / FE-17 | AC-UC-08, AC-UC-09 | FE | TS-032, TS-010 | P0 | 4 h | Total = fare×qty; count mismatch blocks submit |
| TS-034 | Implement Booking Service `createHold`: lazy expiry, atomic counter update, transaction, fare snapshot | EP-04 / FE-18 | AC-UC-10-01…03,06,07; AC-UC-30-01…02 | BE | TS-025, TS-018, TS-011 | P0 | 6 h | One atomic `held` update; rollback on insert failure; no oversell in concurrency test |
| TS-035 | Implement `POST /bookings/holds` route with `Idempotency-Key` middleware | EP-04 / FE-20 | AC-UC-10-04,05,07; AC-UC-30-04 | BE | TS-034, TS-016, TS-008 | P0 | 3 h | Replay returns original response + `X-Idempotent-Replay`; missing key → 400 |
| TS-036 | Implement lazy expiry service and transaction used before search/hold/confirm | EP-04 / FE-19 | AC-UC-14-01…04 | BE | TS-034 | P0 | 4 h | EXPIRED + held released in one transaction; no worker/cron |
| TS-037 | Implement `GET /bookings`, `/bookings/{id}` with ownership and pagination | EP-04 / FE-21 | AC-UC-16 | BE | TS-016, TS-005 | P1 | 3 h | Own bookings only; other user → 403; meta counts correct |
| TS-038 | Implement `GET /bookings/{id}/ticket` and printable ticket component | EP-04 / FE-22 | AC-UC-17 | BE+FE | TS-037, TS-030 | P1 | 4 h | Ticket shows PNR and simulated notice; HELD/EXPIRED rejected |
| TS-039 | Build My tickets page (list + detail + print) | EP-04 / FE-21 | AC-UC-16, AC-UC-17 | FE | TS-037, TS-030 | P1 | 3 h | Status filter and print work; empty state present |
| TS-040 | Implement resume-after-session-expiry flow preserving client state | EP-04 / FE-23 | AC-UC-18 | FE | TS-013, TS-033 | P2 | 3 h | After 401, login returns to same step with same idempotency key |

## EP-05 — Payment and IPN

| ID | Title & description | Epic/Feature | UC / AC | Area | Depends on | Pri | Effort | Definition of Done |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TS-041 | Implement SSLCOMMERZ sandbox client: initiate session and validate result | EP-05 / FE-24 | AC-UC-11-01, AC-UC-12-04, AC-UC-13-02 | INT | TS-003, TS-005 | P0 | 5 h | Sandbox only; credentials from env; no card data stored/logged |
| TS-042 | Wire hold response to gateway URL + sandbox payment notice screen | EP-05 / FE-25 | AC-UC-11-01…02, AC-NF-03 | FE+INT | TS-035, TS-041, TS-033 | P0 | 3 h | Redirect works; page states no real money moves |
| TS-043 | Implement `POST /bookings/{id}/confirm` with validation, idempotency and confirmation transaction | EP-05 / FE-26 | AC-UC-12, AC-UC-30-03 | BE | TS-041, TS-034, TS-016 | P0 | 6 h | Success → CONFIRMED+PNR+sold; replay → same PNR; failure → no seat change |
| TS-044 | Implement `POST /payments/ipn`: signature/hash check, duplicate-safe authoritative confirmation | EP-05 / FE-27 | AC-UC-13 | BE+INT | TS-041, TS-043 | P0 | 6 h | Valid IPN confirms once; invalid hash → 401; duplicate → 200 no-op; no cookie needed |
| TS-045 | Implement payment failure path and `GET /bookings/{id}/payment` | EP-05 / FE-28 | AC-UC-15 | BE | TS-043 | P1 | 3 h | FAILED record written; hold stays live; after expiry → 409 |
| TS-046 | Write notification/audit entries on confirm, expire and payment failure | EP-05 / FE-29 | AC-UC-29 | BE | TS-011, TS-036, TS-043, TS-045 | P1 | 2 h | Events produce append-only records; notification failure does not fail booking |

## EP-07 — Staff console and reporting

| ID | Title & description | Epic/Feature | UC / AC | Area | Depends on | Pri | Effort | Definition of Done |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TS-047 | Build staff shell with left sidebar and role-aware navigation | EP-07 / FE-36 | AC-NF-04, UC-19…27 | FE | TS-030, TS-016 | P0 | 3 h | Passenger cannot see/enter staff area; links match approved staff screens |
| TS-048 | Build train management screen (list/create/edit/deactivate) | EP-07 / FE-37 | AC-UC-19…20 | FE | TS-019…021, TS-047 | P1 | 6 h | All four actions work; snapshot warning shown on edit |
| TS-049 | Build schedule management screen (list/create/edit/deactivate/capacity) | EP-07 / FE-38 | AC-UC-21…22 | FE | TS-022…024, TS-047 | P1 | 6 h | Capacity guard surfaced; duplication error readable |
| TS-050 | Implement `GET /admin/bookings` with filters and pagination | EP-07 / FE-39 | AC-UC-23 | BE | TS-005, TS-016 | P1 | 3 h | status/train/date filters work; non-staff → 403 |
| TS-051 | Implement `GET /admin/dashboard` counts and occupancy | EP-07 / FE-40 | AC-UC-24 | BE | TS-005 | P1 | 3 h | Counts and occupancy match DB; sandbox total labelled simulated |
| TS-052 | Build staff bookings filter screen | EP-07 / FE-39 | AC-UC-23-01 | FE | TS-050, TS-047 | P1 | 4 h | Filters, pagination and status badges work |
| TS-053 | Build dashboard screen | EP-07 / FE-40 | AC-UC-24 | FE | TS-051, TS-047 | P2 | 3 h | Counts and occupancy rendered from API |
| TS-054 | Implement `GET /admin/audit-logs` + Admin audit screen | EP-07 / FE-41, FE-42 | AC-UC-25-04, AC-UC-26 | BE+FE | TS-011, TS-016, TS-047 | P2 | 4 h | Append-only list newest first; non-admin → 403 |
| TS-055 | Implement `GET/PATCH /admin/config` + config screen | EP-07 / FE-43 | AC-UC-27 | BE+FE | TS-005, TS-016, TS-047 | P2 | 4 h | Type checks per key; public config reflects change; audit written |

## EP-08 — Quality, deployment and handover

| ID | Title & description | Epic/Feature | UC / AC | Area | Depends on | Pri | Effort | Definition of Done |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TS-056 | Testing tool decision gate — approve or reject Vitest + Playwright (ADR-012) | EP-08 / FE-44 | All AC (verification) | PM | TS-001 | P0 | 1 h | **Closed 2026-12-01:** ADR-012 Accepted with Vitest + Supertest + Playwright + RTL |
| TS-057 | Unit tests for domain rules: fare math, seat math, expiry window, idempotency logic | EP-08 / FE-45 | AC-UC-08,10,14,30 | TEST | TS-034, TS-036, TS-056 | P1 | 6 h | Domain functions covered; tests fail if a rule is inverted |
| TS-058 | Integration tests for hold/confirm/IPN/expiry transactions and concurrency | EP-08 / FE-46 | AC-UC-10,12,13,14; AC-NF-06 | TEST | TS-043, TS-044, TS-056 | P1 | 8 h | Rollback, last-seat race and duplicate callback verified |
| TS-059 | API contract tests: error envelope, Zod validation, RBAC, ownership, pagination | EP-08 / FE-47 | AC-UC-01,16,28,30 | TEST | TS-008, TS-016, TS-056 | P1 | 5 h | 401/403/400 responses asserted against OpenAPI shapes |
| TS-060 | Browser journey tests: search → login → book → sandbox return → ticket | EP-08 / FE-48 | UC-01…18; AC-NF-04 | TEST | TS-031…038, TS-042, TS-056 | P1 | 8 h | Critical path passes on desktop and mobile viewport |
| TS-061 | CI/CD decision gate — approve or reject GitHub Actions + Vercel Git pipeline (ADR-013) | EP-08 / FE-49 | AC-NF-01 | PM | TS-001 | P0 | 1 h | ADR-013 Accepted or manual deployment plan approved |
| TS-062 | Configure GitHub Actions: lint, typecheck, tests on push/PR | EP-08 / FE-49 | AC-NF-01 | INFRA | TS-057, TS-061 | P1 | 4 h | PR checks run and block merge on failure |
| TS-063 | Configure Vercel preview/production deployments and environment variables for both apps | EP-08 / FE-50 | AC-NF-01, AC-NF-03, AC-NF-05 | INFRA | TS-002, TS-062 | P1 | 4 h | Preview URL works; production uses sandbox credentials only |
| TS-064 | Seed demo data and run end-to-end sanity check in preview | EP-08 / FE-51 | All approved AC | TEST | TS-007, TS-063 | P1 | 3 h | One real sandbox booking confirmed; ticket printed; results recorded |
| TS-065 | Complete traceability matrix and sign-off pack | EP-08 / FE-52 | All requirements | PM | TS-057…064 | P2 | 2 h | No unexplained gap; open items listed; approval recorded |

## Approval

This backlog is proposed. Every task is small enough to implement, review and test independently. Estimates assume the approved capacity assumption and will be re-estimated after each sprint.
