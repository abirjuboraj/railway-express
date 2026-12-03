# Sprint Plan — Execution View

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Date | 2026-12-01 |
| Status | Approved by product owner on 2026-12-01 |
| Capacity assumption | Solo, part-time 10–15 h/week; 2-week sprint → ~20–30 h |
| Estimate status | Workloads and week ranges are estimates, not commitments |
| Source | `docs/planning/SPRINT-PLAN.md` (approved); this file adds testing requirements and completion checks |

## 0. Sprint rules

1. Pick work only from `Ready` status in `PROGRESS-TRACKER.md`.
2. Only one task is `In Progress` at a time.
3. A sprint ends when its completion criteria pass, not merely when hours are spent.
4. Testing is part of each sprint; do not defer all testing to the end.
5. ADR-013 / TS-061 remains a gate. If it is not approved, record manual test/deploy results instead of assuming CI.

---

## Sprint 1 — Safe foundations (Weeks 1–2)

- **Goal:** Working base with no ambiguous tooling or data contract.
- **Selected tasks:** TS-001, TS-002, TS-003, TS-004, TS-005, TS-006, TS-007, TS-008, TS-009, TS-010, TS-011.
- **Estimated workload:** 26.5 h.
- **Expected deliverables:** Two buildable apps; env templates; Atlas DB; collections/indexes; seed config; error envelope; `/health`; audit helpers.
- **Testing requirements:** Build/typecheck both apps; connectivity test; validate error envelope and Zod rejection with one route; confirm no secrets in logs.
- **Completion criteria:** AC-NF-01, AC-UC-01-02, AC-UC-30-04 pass; ADR-011 and ADR-012 evidence recorded; ADR-013 visibly gated.

## Sprint 2 — Identity and UI base (Weeks 3–4)

- **Goal:** Real sessions, server-side roles, theme and layouts.
- **Selected tasks:** TS-012, TS-028, TS-013, TS-014, TS-015, TS-016, TS-017.
- **Estimated workload:** 26 h.
- **Expected deliverables:** Better Auth config; register/login/logout/reset; session middleware; RBAC; Admin user routes/screen; light green/white theme.
- **Testing requirements:** TC-SEC-01…06; neutral login/reset errors; role change effective next request; theme renders without dark mode.
- **Completion criteria:** AC-UC-04…07, AC-UC-25, AC-UC-28, AC-NF-04 pass.

## Sprint 3 — Catalog and search backend (Weeks 5–6)

- **Goal:** Staff can publish trains/schedules; public search works on fresh counters.
- **Selected tasks:** TS-018, TS-019, TS-020, TS-021, TS-022, TS-023, TS-024, TS-025, TS-026, TS-027.
- **Estimated workload:** 29 h.
- **Expected deliverables:** All `/admin/trains`, `/admin/schedules`, `/search/trains`, `/schedules/*`, `/config/public` endpoints.
- **Testing requirements:** TC-WF-01…04; duplicate train/date → 409; capacity 101 → 400; snapshot propagation transaction; index usage check.
- **Completion criteria:** AC-UC-01, AC-UC-02, AC-UC-19…22 pass; no cache; availability math correct.

## Sprint 4 — Passenger discovery and traveller input (Weeks 7–8)

- **Goal:** Visitors can search; passengers can prepare a booking.
- **Selected tasks:** TS-029, TS-030, TS-031, TS-032, TS-033.
- **Estimated workload:** 20 h.
- **Expected deliverables:** Language toggle, accessible layouts, search form/cards/sorting, detail page, traveller form + live total.
- **Testing requirements:** TC-WF-01 component cases; AC-UC-03, AC-UC-08/09; keyboard navigation; mobile viewport.
- **Completion criteria:** AC-UC-01-01/04, AC-UC-02, AC-UC-03, AC-UC-08, AC-UC-09 and AC-NF-04 basics pass.

## Sprint 5 — Booking and seat safety (Weeks 9–10)

- **Goal:** Safe 10-minute holds with no overselling.
- **Selected tasks:** TS-034, TS-035, TS-036, TS-037, TS-038, TS-039, TS-040.
- **Estimated workload:** 26 h.
- **Expected deliverables:** Hold service/route, lazy expiry, own-booking reads, printable ticket, resume flow.
- **Testing requirements:** TC-WF-05, TC-WF-08, TC-WF-12; TC-CON-01…03; rollback test; atomic counter verification.
- **Completion criteria:** AC-UC-10, AC-UC-14, AC-UC-16…18, AC-UC-30-01/02/04 pass.

## Sprint 6 — Payment and IPN (Weeks 11–12)

- **Goal:** Both approved verification paths confirm exactly once.
- **Selected tasks:** TS-041, TS-042, TS-043, TS-044, TS-045, TS-046.
- **Estimated workload:** 25 h.
- **Expected deliverables:** Sandbox client, redirect, browser confirm, IPN callback, failure path, event writes.
- **Testing requirements:** TC-WF-06…11; TC-CON-04…06; invalid hash/amount tests; browser-close IPN test; stub provider for unit/integration.
- **Completion criteria:** AC-UC-11…15, AC-UC-29, AC-UC-30-03 pass; no card data stored.

## Sprint 7 — Staff console core (Weeks 13–14)

- **Goal:** Operator can manage catalog and see bookings/dashboard data.
- **Selected tasks:** TS-047, TS-048, TS-049, TS-050, TS-051.
- **Estimated workload:** 21 h.
- **Expected deliverables:** Staff shell, train/schedule screens, booking list endpoint, dashboard endpoint.
- **Testing requirements:** TC-WF-13 subset; Passenger → 403; audit entries for staff changes.
- **Completion criteria:** AC-UC-19…24 pass; staff navigation reachable only by staff.

## Sprint 8 — Staff admin screens and unit tests (Weeks 15–16)

- **Goal:** Finish staff UI and prove domain rules.
- **Selected tasks:** TS-052, TS-053, TS-054, TS-055, TS-056, TS-057.
- **Estimated workload:** 22 h.
- **Expected deliverables:** Bookings filter, dashboard, audit and config screens; unit test suite.
- **Testing requirements:** TC-WF-13 remainder; TC-SEC-11; ADR-012 evidence; unit tests for fare/seat/expiry/idempotency.
- **Completion criteria:** AC-UC-23…27, AC-NF-07 pass; ADR-012 recorded; domain unit tests pass.

## Sprint 9 — Verification suite and CI gate (Weeks 17–18)

- **Goal:** Prove correctness and resolve the CI decision.
- **Selected tasks:** TS-058, TS-059, TS-060, TS-061, TS-062.
- **Estimated workload:** 26 h.
- **Expected deliverables:** Integration, API contract and browser tests; ADR-013 decision; pipeline if approved.
- **Testing requirements:** TC-CON-01…09, TC-SEC-01…04, TC-WF-01…13, TC-PERF-02; full last-seat race and duplicate IPN.
- **Completion criteria:** AC-UC-10/12/13/14/28/30 and AC-NF-06 pass; ADR-013 decision recorded; failed checks block merge if CI approved.

## Sprint 10 — Deploy, prove, sign off (Weeks 19–20)

- **Goal:** Public demo deployment and complete traceability.
- **Selected tasks:** TS-063, TS-064, TS-065.
- **Estimated workload:** 9 h planned + ~10 h contingency = 19 h available.
- **Expected deliverables:** Vercel preview/production, env vars, demo seed, one real sandbox journey, sign-off pack.
- **Testing requirements:** TC-PERF-01…04, TC-WF-10, security checklist; one confirmed and printed ticket.
- **Completion criteria:** AC-NF-01…08 verified or explicitly waived; traceability matrix complete; all open items listed.

## Approval

This sprint plan is proposed. It uses the confirmed capacity assumption and keeps ADR-013 as a decision gate. Week numbers are estimates, not commitments.
