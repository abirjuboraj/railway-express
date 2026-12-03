# Epics and Features — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Date | 2026-12-01 |
| Status | Approved by product owner on 2026-12-01 |
| ID scheme | `EP-xx` epic, `FE-xx` feature; tasks are `TS-xxx` in `DEVELOPMENT-BACKLOG.md` |

## 0. Epic map

```mermaid
flowchart TD
    EP01[EP-01 Foundations] --> EP02[EP-02 Identity & Access]
    EP01 --> EP03[EP-03 Catalog & Search]
    EP01 --> EP06[EP-06 Passenger UI]
    EP02 --> EP04[EP-04 Booking & Seat Safety]
    EP03 --> EP04
    EP06 --> EP04
    EP04 --> EP05[EP-05 Payment & IPN]
    EP02 --> EP07[EP-07 Staff Console]
    EP03 --> EP07
    EP04 --> EP07
    EP01 --> EP08[EP-08 Quality & Deployment]
    EP05 --> EP08
    EP07 --> EP08
```

---

## EP-01 — Foundations and governance

- **Business objective:** Create a safe, consistent base so every later module follows the same contract and rules.
- **Scope:** Decision gates, two-app skeleton, environment names, MongoDB Atlas setup, collection validators/indexes, seed config, shared error envelope, Zod validation helper, health check, logging/audit scaffolding.
- **Features:**
  - **FE-01** Tooling decisions — Zod approved; testing tools and CI remain decision gates.
  - **FE-02** Two-app project skeleton (Next.js + Express/TypeScript) and env var templates.
  - **FE-03** Database provisioning, Mongoose models, validators, indexes, `app_config` seed.
  - **FE-04** OpenAPI-aligned contract types, standard success/error envelopes, Zod validation at route boundary.
  - **FE-05** Health endpoint, structured logs, audit/notification write helpers.
- **Related use cases:** UC-28, UC-29, UC-30 (enabling) and all others indirectly.
- **Dependencies:** None.
- **Definition of Done:** Both apps build locally; Atlas cluster reachable; collections/indexes exist; `/health` returns `ok`; error envelope and Zod helper are used in at least one route; decision gates recorded in `TRACEABILITY-MATRIX.md`.

## EP-02 — Identity and access

- **Business objective:** Authenticate users and enforce server-side roles and ownership.
- **Scope:** Better Auth custom fields (`role`, `isActive`), register/login/logout, simulated reset, Express session middleware, RBAC policy, Admin user management.
- **Features:**
  - **FE-06** Better Auth configuration with custom `user` fields.
  - **FE-07** Register / login / logout screens.
  - **FE-08** Simulated password reset with neutral confirmation and notification log.
  - **FE-09** Express session middleware and RBAC/ownership guards.
  - **FE-10** Admin user list and role/active management.
- **Related use cases:** UC-04–UC-07, UC-18, UC-25, UC-28.
- **Dependencies:** EP-01 (FE-03, FE-04, FE-05), EP-06 design system for screens.
- **Definition of Done:** A Passenger, Operator and Admin can log in; protected routes reject wrong role/owner with 401/403; deactivation takes effect on the next request; audit entry written for role change.

## EP-03 — Train catalog and search

- **Business objective:** Let staff publish train data and passengers find it reliably.
- **Scope:** Train CRUD, schedule CRUD with snapshot, capacity guard, public search/detail/availability, public config.
- **Features:**
  - **FE-11** Train create/list/edit/deactivate.
  - **FE-12** Schedule create/list/edit/deactivate with snapshot and ≤100 capacity.
  - **FE-13** Catalog data access methods and snapshot propagation transaction.
  - **FE-14** Public search with pagination/filter/sort and lazy-expiry trigger.
  - **FE-15** Train detail and availability endpoints.
  - **FE-16** Public configuration endpoint.
- **Related use cases:** UC-01, UC-02, UC-14, UC-19–UC-22.
- **Dependencies:** EP-01, EP-02 (RBAC for staff endpoints).
- **Definition of Done:** Operator can create train + schedule; it appears in search with correct availability; editing a train updates snapshots in one transaction; capacity >100 and duplicate train/date are rejected.

## EP-04 — Booking and seat safety

- **Business objective:** Hold seats safely for 10 minutes, expire lazily, and show tickets.
- **Scope:** Traveller form/total, hold creation with atomic counter + transaction, lazy expiry, My tickets, ticket view/print, session-resume alternative.
- **Features:**
  - **FE-17** Traveller form and live total calculation.
  - **FE-18** Booking Service `createHold` with atomic conditional update and transaction.
  - **FE-19** Lazy expiry service and transaction.
  - **FE-20** Hold route with idempotency middleware.
  - **FE-21** My tickets / booking detail with ownership.
  - **FE-22** Printable simulated ticket.
  - **FE-23** Resume booking after session expiry.
- **Related use cases:** UC-08–UC-10, UC-14, UC-16–UC-18, UC-30.
- **Dependencies:** EP-02, EP-03, EP-06 (booking UI).
- **Definition of Done:** Concurrent holds for the last seat cannot oversell; rollback leaves counters unchanged; expired holds release seats; idempotent replay creates no second booking; ticket shows simulated notice.

## EP-05 — Payment and IPN

- **Business objective:** Confirm sandbox payments through both approved paths without double confirmation.
- **Scope:** SSLCOMMERZ sandbox client, redirect, browser-return validation, authoritative IPN, failure/retry, notification/audit on events.
- **Features:**
  - **FE-24** SSLCOMMERZ sandbox client (initiate + validate).
  - **FE-25** Sandbox payment page/redirect with no-real-money notice.
  - **FE-26** Browser-return confirmation.
  - **FE-27** IPN callback verification and authoritative confirmation.
  - **FE-28** Payment failure path and payment record view.
  - **FE-29** Event-driven notification/audit writes.
- **Related use cases:** UC-11–UC-15, UC-29, UC-30.
- **Dependencies:** EP-04, EP-01 (secrets, config).
- **Definition of Done:** Valid redirect and valid IPN each confirm once; invalid hash/amount fails without seat change; duplicate callback is a no-op; browser-close case is confirmed by IPN; no card data stored.

## EP-06 — Passenger UI/UX

- **Business objective:** Deliver the approved clean, modern, light, green/white, bilingual passenger experience.
- **Scope:** shadcn/Tailwind theme, i18n, layouts, search/detail/traveller/ticket screens, WCAG AA basics.
- **Features:**
  - **FE-30** Design tokens and shadcn/ui setup.
  - **FE-31** Bengali/English dictionaries and language toggle.
  - **FE-32** Accessible layouts: top menu for passengers, sidebar for staff.
  - **FE-33** Search form, result cards, sorting, empty states.
  - **FE-34** Train detail, traveller form, total, hold countdown.
  - **FE-35** Ticket and My tickets screens.
- **Related use cases:** UC-01–UC-03, UC-08, UC-09, UC-16–UC-18.
- **Dependencies:** EP-01; API contracts can be stubbed until EP-03/EP-04 land.
- **Definition of Done:** Screens work on desktop/tablet/mobile; keyboard reachable; Bengali and English readable; no cancellation/refund/seat-selection controls; branded original green/white.

## EP-07 — Staff console and reporting

- **Business objective:** Give Operator/Admin efficient tables and controls for approved staff work only.
- **Scope:** Staff shell, train/schedule screens, bookings filter, dashboard, audit, config, admin users.
- **Features:**
  - **FE-36** Staff shell with left sidebar.
  - **FE-37** Train management screen.
  - **FE-38** Schedule management screen.
  - **FE-39** Staff bookings filter screen.
  - **FE-40** Dashboard screen.
  - **FE-41** Admin user management screen.
  - **FE-42** Audit log screen.
  - **FE-43** Config screen.
- **Related use cases:** UC-19–UC-27.
- **Dependencies:** EP-02, EP-03, EP-04; EP-05 for booking status accuracy.
- **Definition of Done:** Staff can complete all approved tasks from the sidebar; Passenger role cannot access; every staff change writes audit; dashboard counts match database.

## EP-08 — Quality, deployment and handover

- **Business objective:** Prove the system works, deploy it safely, and leave a traceable record.
- **Scope:** Testing tool gate, unit/integration/contract/browser tests, CI gate, Vercel preview/production, demo seed run, sign-off.
- **Features:**
  - **FE-44** Testing tool decision gate.
  - **FE-45** Unit tests for domain rules.
  - **FE-46** Integration tests for transactions/concurrency.
  - **FE-47** API contract, auth and pagination tests.
  - **FE-48** Browser journey tests.
  - **FE-49** CI/CD decision gate and pipeline.
  - **FE-50** Preview/production deployment and env configuration.
  - **FE-51** Demo seed and end-to-end sanity run.
  - **FE-52** Traceability and sign-off pack.
- **Related use cases:** All UCs through verification.
- **Dependencies:** EP-04, EP-05, EP-07; gates from EP-01.
- **Definition of Done:** Every `AC` in `ACCEPTANCE-CRITERIA.md` has a passing test or recorded manual result; preview deployment works; production "demo" deploy uses sandbox only; traceability matrix has no unexplained gaps.

---

## Approval

This epic/feature breakdown is proposed. It is organised by approved domain modules and business workflows; no feature outside the approved scope is included. See `DEVELOPMENT-BACKLOG.md` for tasks and `SPRINT-PLAN.md` for sequence.
