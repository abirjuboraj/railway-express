# Milestone Plan — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Date | 2026-12-01 |
| Status | Approved by product owner on 2026-12-01 |
| Capacity assumption | Solo, part-time 10–15 h/week; 2-week sprints |
| Estimate status | Week ranges are **estimates**, not committed deadlines |
| Source | `docs/planning/MILESTONES-AND-ROADMAP.md` (approved) — this file adds execution tracking detail |

## 0. Timeline convention

- "Week 1" means the first week after you approve execution and pick up `TS-001`.
- Ranges use sprint boundaries (2 weeks each).
- Dates are intentionally not used because no calendar start date was provided.
- If capacity changes, re-baseline at the next sprint boundary.

| Milestone | Estimated weeks | Sprints |
| --- | --- | --- |
| M1 Ready to Build | Weeks 1–2 | S1 |
| M2 Identity + Passenger Foundation | Weeks 3–8 | S2–S4 |
| M3 Booking Core | Weeks 9–10 | S5 |
| M4 Payment + IPN | Weeks 11–12 | S6 |
| M5 Staff Console + Quality Start | Weeks 13–16 | S7–S8 |
| M6 Verified Demo | Weeks 17–20 | S9–S10 |

---

## M1 — Ready to Build

- **Objective:** Remove ambiguity and establish a working, safe technical base.
- **Deliverables:** Two-app skeleton, env templates, Atlas cluster, schemas/indexes, seed config, error envelope, Zod helper, `/health`, audit helpers, decision records.
- **Epics / tasks:** EP-01; TS-001…TS-011.
- **Dependencies:** Product approval of `docs/execution/`; Zod and testing stack already accepted; CI gate left open.
- **Completion criteria:** Both apps build; Atlas reachable; collections/indexes exist; `/health` ok; ADR-011/012 evidence recorded; ADR-013 visibly gated.
- **Estimated start/end:** Weeks 1–2 (estimate).

## M2 — Identity and Passenger Foundation

- **Objective:** Real accounts, server-side roles, approved visual system, and working catalog/search.
- **Deliverables:** Better Auth custom fields, RBAC middleware, register/login/logout/reset, theme/i18n/layouts, search/detail/traveller UI, catalog and search endpoints.
- **Epics / tasks:** EP-02, EP-03, EP-06; TS-012…TS-027, TS-028…TS-033.
- **Dependencies:** M1; RBAC before protected endpoints; contract types before UI calls.
- **Completion criteria:** AC-UC-01…09, AC-UC-19…22, AC-UC-28 and AC-NF-04 pass; a passenger can reach traveller input.
- **Estimated start/end:** Weeks 3–8 (estimate).

## M3 — Booking Core

- **Objective:** Prove the critical seat-safety rule.
- **Deliverables:** Hold service/route, lazy expiry, My tickets, printable ticket, resume flow.
- **Epics / tasks:** EP-04; TS-034…TS-040.
- **Dependencies:** M2 (RBAC, search, traveller UI).
- **Completion criteria:** AC-UC-10, AC-UC-14, AC-UC-16…18, AC-UC-30-01/02/04 pass; rollback and last-seat concurrency demonstrated.
- **Estimated start/end:** Weeks 9–10 (estimate).

## M4 — Payment and IPN

- **Objective:** Confirm sandbox payments through both approved paths exactly once.
- **Deliverables:** SSLCOMMERZ sandbox client, redirect, browser confirm, IPN callback, failure path, event records.
- **Epics / tasks:** EP-05; TS-041…TS-046.
- **Dependencies:** M3; sandbox credentials available.
- **Completion criteria:** AC-UC-11…15 and AC-UC-30-03 pass; browser-close case confirmed by IPN; no card data stored.
- **Estimated start/end:** Weeks 11–12 (estimate).

## M5 — Staff Console and Quality Start

- **Objective:** Complete Operator/Admin workflows and begin automated verification.
- **Deliverables:** Staff shell, train/schedule/bookings/dashboard/audit/config screens, unit tests.
- **Epics / tasks:** EP-07, part of EP-08; TS-047…TS-057.
- **Dependencies:** M2, M3; M4 for accurate booking statuses; ADR-012 accepted.
- **Completion criteria:** AC-UC-19…27 pass; Passenger denied staff access; unit tests pass; ADR-012 evidence recorded.
- **Estimated start/end:** Weeks 13–16 (estimate).

## M6 — Verified Demo

- **Objective:** Ship a traceable, working public showcase with sandbox-only payment.
- **Deliverables:** Integration/contract/browser tests, CI decision/pipeline, Vercel preview/production, demo seed, one real sandbox journey, sign-off pack.
- **Epics / tasks:** Remaining EP-08; TS-058…TS-065.
- **Dependencies:** M4, M5; CI gate TS-061 decision.
- **Completion criteria:** AC-NF-01…08 verified or waived with approval; one confirmed sandbox ticket printed; ADR-013 decision recorded; `TRACEABILITY-MATRIX.md` complete.
- **Estimated start/end:** Weeks 17–20 (estimate).

---

## Progress checkpoint rule

At the end of every milestone, update `PROGRESS-TRACKER.md` and record:
- tasks moved to `Done`
- open blockers with owner/date
- AC IDs verified
- any scope change with approval

Do not start the next milestone's dependent tasks until the previous milestone completion criteria are met. Parallel tasks whose prerequisites are already satisfied may continue.

## Approval

This milestone plan is proposed and uses the confirmed capacity assumption. Week ranges are planning estimates, not commitments.
