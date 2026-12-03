# Milestones and Roadmap — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Date | 2026-12-01 |
| Status | Approved by product owner on 2026-12-01 |
| Capacity assumption | Solo, part-time 10–15 h/week; 2-week sprints (~20–30 h/sprint) |
| Estimate status | All durations are **planning estimates**, not confirmed commitments |

## 0. Roadmap at a glance

```mermaid
flowchart LR
    M1[M1 Ready to Build<br/>S1] --> M2[M2 Identity + UI<br/>S2–S4]
    M2 --> M3[M3 Booking Core<br/>S5]
    M3 --> M4[M4 Payment + IPN<br/>S6]
    M4 --> M5[M5 Staff Console<br/>S7–S8]
    M5 --> M6[M6 Verified Demo<br/>S9–S10]
```

**Estimated calendar:** 10 sprints × 2 weeks = **~20 weeks part-time**. If capacity or sprint length changes, re-baseline; do not treat 20 weeks as a deadline.

---

## M1 — Ready to Build

- **Objective:** Remove ambiguity and create a safe technical base.
- **Sprints:** S1.
- **Included epics/tasks:** EP-01; TS-001…TS-011.
- **Deliverables:** Two-app skeleton, env templates, Atlas cluster, schemas/indexes, seed config, error envelope, Zod helper, health/logging, audit helpers, decision record.
- **Dependencies:** Product approval of this plan; Zod approval (already given) and explicit gating of testing/CI.
- **Completion criteria:** Both apps build; `/health` works; collections/indexes exist; AC-NF-01 and validation error criteria pass.
- **Estimated duration:** 2 weeks (1 sprint).

## M2 — Identity and Interface Ready

- **Objective:** Real accounts, server-side roles, and the approved passenger-facing look and feel.
- **Sprints:** S2, S3, S4.
- **Included epics/tasks:** EP-02, EP-06, EP-03 (S3), TS-012…TS-033.
- **Deliverables:** Better Auth with custom fields, RBAC middleware, register/login/logout/reset, shadcn theme, i18n, layouts, search/detail/traveller screens, catalog/search endpoints.
- **Dependencies:** M1.
- **Completion criteria:** AC-UC-01…09, AC-UC-19…22, AC-UC-28 and AC-NF-04 pass; a visitor can search and a passenger can reach traveller input.
- **Estimated duration:** 6 weeks (3 sprints).

## M3 — Booking Core Ready

- **Objective:** Prove the most critical rule: no double-booking.
- **Sprints:** S5.
- **Included epics/tasks:** EP-04; TS-034…TS-040.
- **Deliverables:** Hold service/route, lazy expiry, My tickets, printable ticket, resume flow.
- **Dependencies:** M2 (RBAC, search, traveller UI).
- **Completion criteria:** AC-UC-10, AC-UC-14, AC-UC-16…18, AC-UC-30-01/02/04 pass; rollback and last-seat concurrency demonstrated.
- **Estimated duration:** 2 weeks (1 sprint).

## M4 — Payment and IPN Ready

- **Objective:** Confirm sandbox payments through both approved paths exactly once.
- **Sprints:** S6.
- **Included epics/tasks:** EP-05; TS-041…TS-046.
- **Deliverables:** SSLCommerz sandbox client, redirect, browser-return confirm, IPN callback, failure path, event writes.
- **Dependencies:** M3; sandbox credentials from env.
- **Completion criteria:** AC-UC-11…15 and AC-UC-30-03 pass; browser-close case confirmed by IPN; no card data stored.
- **Estimated duration:** 2 weeks (1 sprint).

## M5 — Staff Console Ready

- **Objective:** Operators/Admins can perform every approved staff task.
- **Sprints:** S7, S8.
- **Included epics/tasks:** EP-07, part of EP-08; TS-047…TS-057.
- **Deliverables:** Staff shell, train/schedule/bookings/dashboard/audit/config/user screens, test-tool decision, unit tests.
- **Dependencies:** M2, M3; M4 for accurate booking statuses.
- **Completion criteria:** AC-UC-19…27 pass; Passenger role denied staff access; ADR-012 resolved; domain unit tests pass.
- **Estimated duration:** 4 weeks (2 sprints).

## M6 — Verified and Deployed Demo

- **Objective:** Ship a traceable, working public showcase with sandbox-only payment.
- **Sprints:** S9, S10.
- **Included epics/tasks:** Remaining EP-08; TS-058…TS-065.
- **Deliverables:** Integration/contract/browser tests, CI gate + pipeline, Vercel preview/production, demo seed, one real sandbox journey, sign-off pack.
- **Dependencies:** M4, M5; CI decision gate.
- **Completion criteria:** AC-NF-01…08 verified or explicitly waived; one confirmed sandbox ticket printed; ADR-013 resolved; traceability matrix complete.
- **Estimated duration:** 4 weeks (2 sprints).

---

## Critical path

```mermaid
flowchart TD
    A[TS-001 decisions] --> B[TS-002 skeleton]
    B --> C[TS-004 Atlas]
    C --> D[TS-005 models]
    D --> E[TS-018 catalog data]
    E --> F[TS-025 search]
    F --> G[TS-034 createHold]
    G --> H[TS-035 hold route]
    H --> I[TS-043 confirm]
    H --> J[TS-044 IPN]
    I --> K[TS-058 integration tests]
    J --> K
    K --> L[TS-060 browser tests]
    L --> M[TS-063 deploy]
    M --> N[TS-064 sanity run]
    N --> O[TS-065 sign-off]
    S[TS-012/015/016 auth] --> H
```

**Critical path tasks:** TS-001 → TS-002 → TS-004 → TS-005 → TS-018 → TS-025 → TS-034 → TS-035 → TS-043/044 → TS-058/060 → TS-063 → TS-064 → TS-065. A slip in any of these moves the whole estimated finish.

## Parallelizable work

| Track | Can run alongside | Reason |
| --- | --- | --- |
| Passenger UI (EP-06, TS-028…033) | Backend identity/catalog (EP-02/EP-03) | UI can use shared contract types from TS-010 |
| Test design / gate (TS-056) | Feature implementation | Gate is a decision, not code |
| Staff screens (TS-047…055) | Payment work (TS-041…046) | Different modules, same database contract |
| CI gate/pipeline (TS-061/062) | Late feature tests | Pipeline can be prepared before every suite exists |
| Documentation/traceability | Every sprint | Cross-references can be updated incrementally |

## Major integration points

| # | Integration | When | Risk if missed |
| --- | --- | --- | --- |
| 1 | Better Auth session in MongoDB read by Express | S2 | RBAC fails; role mismatch |
| 2 | Train edit → schedule snapshot propagation | S3 | Stale search results and fares |
| 3 | Hold response → SSLCommerz gateway URL | S5–S6 | Passenger cannot pay |
| 4 | IPN callback → booking confirmation | S6 | Browser-close payments never confirm |
| 5 | Staff RBAC across Next.js and Express | S7 | Passenger reaches staff screens/API |
| 6 | Vercel deployment of two apps + Atlas | S9–S10 | Preview/prod behave differently from local |

## Testing and deployment activities

- **S8:** unit tests for domain rules after testing gate.
- **S9:** integration (transactions/concurrency), API contract (401/403/400/pagination), browser journey (desktop + mobile).
- **S10:** configure preview/production, seed demo data, run one real sandbox booking, print ticket, sign off.

## Risks that could delay delivery

| Risk | Likelihood | Mitigation |
| --- | --- | --- |
| CI gate not approved | Medium | Testing gate closed 2026-12-01 (ADR-012); CI gate TS-061 still open — escalate early |
| SSLCommerz sandbox credentials or IPN not reachable from Vercel | Medium | Validate in S6 with a real test transaction; keep redirect validation as secondary path |
| Serverless cold starts / function timeout on payment call | Medium | Keep external verification short; measure in S9; accept for demo |
| Atlas free-tier limits / no full backup | Low–Medium | Monitor usage; manual export before major changes (known limitation) |
| Snapshot drift after train edit | Low | Snapshot propagation transaction in TS-021 with integration test |
| Part-time capacity changes | Medium | Re-estimate each sprint; drop only P2 items with approval |
| `USER-FLOW.md` still Draft | Low | Treat as design input only; flag in traceability; get approval before using it as acceptance source |
| Scope creep (cancellation/refund/waitlist/seat numbers/real payments) | Medium | Explicit out-of-scope guard in AC-NF-02 and UI reviews |
| Bengali translation gaps | Low | English fallback already approved; no blocking dependency |
| Architecture docs mostly Proposed | Medium | Only inherited/accepted decisions are binding; gate proposed items in EP-01 |

## Approval

This roadmap is proposed. It uses the confirmed part-time capacity assumption and clearly separates estimates from commitments. Approval is required before execution begins.
