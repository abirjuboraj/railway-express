# Sprint Plan — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Date | 2026-12-01 |
| Status | Approved by product owner on 2026-12-01 |
| Capacity assumption | **Solo, part-time, 10–15 h/week; 2-week sprints → ~20–30 h per sprint** |
| Important | Durations below are planning estimates derived from that assumption, **not commitments**. Re-estimate each sprint. |

## 0. Sprint sequencing rules

1. Decision gates come early: tooling in S1/S8/S9; no gate is silently assumed.
2. Backend contracts exist before UI depends on them where practical; UI design system runs in parallel from S2.
3. No sprint is packed beyond ~30 h; S10 intentionally holds contingency.
4. A sprint is accepted only when its linked acceptance criteria pass, not just when code exists.

```mermaid
flowchart LR
    S1 --> S2 --> S3 --> S4 --> S5 --> S6 --> S7 --> S8 --> S9 --> S10
    S2 -.design system parallel.-> S4
    S3 -.API contracts.-> S4
    S4 -.booking UI.-> S5
    S5 -.domain logic.-> S6
    S6 -.confirm logic.-> S8
    S7 -.staff screens.-> S8
```

---

## Sprint 1 — Safe foundations

- **Goal:** A working base with no ambiguous tooling or data contract.
- **Tasks:** TS-001, TS-002, TS-003, TS-004, TS-005, TS-006, TS-007, TS-008, TS-009, TS-010, TS-011.
- **Dependencies:** None (TS-001 first).
- **Estimated workload:** 26.5 h.
- **Expected outcome:** Two apps build; Atlas reachable; collections/indexes seeded; `/health` and error envelope work.
- **Sprint acceptance:** AC-NF-01; AC-UC-01-02 and AC-UC-30-04 (validation/error path); ADR-011 and ADR-012 Accepted; ADR-013 visibly gated.

## Sprint 2 — Identity and access

- **Goal:** Real sessions and enforced server-side roles.
- **Tasks:** TS-012, TS-028, TS-013, TS-014, TS-015, TS-016, TS-017.
- **Dependencies:** TS-002/004/005/008/011 from S1; TS-028 before TS-013.
- **Estimated workload:** 26 h.
- **Expected outcome:** Passenger/Operator/Admin can log in; staff can change user roles; wrong role/owner gets 403.
- **Sprint acceptance:** AC-UC-04…07, AC-UC-25, AC-UC-28; theme renders in light green/white.

## Sprint 3 — Catalog and search backend

- **Goal:** Staff can publish trains/schedules; public search works against fresh counters.
- **Tasks:** TS-018, TS-019, TS-020, TS-021, TS-022, TS-023, TS-024, TS-025, TS-026, TS-027.
- **Dependencies:** TS-005/016 from S1/S2.
- **Estimated workload:** 29 h.
- **Expected outcome:** All `/admin/trains`, `/admin/schedules`, `/search/trains`, `/schedules/*`, `/config/public` endpoints match OpenAPI.
- **Sprint acceptance:** AC-UC-01, AC-UC-02, AC-UC-19…22; capacity >100 and duplicate train/date rejected; search uses approved index.

## Sprint 4 — Passenger discovery and traveller input

- **Goal:** Visitors can search and passengers can prepare a booking.
- **Tasks:** TS-029, TS-030, TS-031, TS-032, TS-033.
- **Dependencies:** TS-028 (S2); TS-025/026/027 (S3); TS-010 for total types.
- **Estimated workload:** 20 h.
- **Expected outcome:** Responsive search/detail/traveller screens; language toggle; live total.
- **Sprint acceptance:** AC-UC-01-01/04, AC-UC-02, AC-UC-03, AC-UC-08, AC-UC-09; AC-NF-04 basics; no out-of-scope controls.

## Sprint 5 — Booking and seat safety

- **Goal:** Safe 10-minute holds with no overselling.
- **Tasks:** TS-034, TS-035, TS-036, TS-037, TS-038, TS-039, TS-040.
- **Dependencies:** TS-025 (S3), TS-033 (S4), TS-016 (S2).
- **Estimated workload:** 26 h.
- **Expected outcome:** Hold/create/expiry/My tickets/ticket routes and screens work.
- **Sprint acceptance:** AC-UC-10, AC-UC-14, AC-UC-16…18, AC-UC-30-01/02/04; rollback and last-seat concurrency verified.

## Sprint 6 — Payment and IPN

- **Goal:** Both approved verification paths confirm exactly once.
- **Tasks:** TS-041, TS-042, TS-043, TS-044, TS-045, TS-046.
- **Dependencies:** TS-003 (S1), TS-034/035/036 (S5).
- **Estimated workload:** 25 h.
- **Expected outcome:** Sandbox redirect, browser-return confirm and IPN callback all functional.
- **Sprint acceptance:** AC-UC-11…15, AC-UC-29, AC-UC-30-03; invalid hash/amount fails without seat change; browser-close case confirmed by IPN.

## Sprint 7 — Staff console core

- **Goal:** Operator can manage catalog and see bookings/dashboard data through the API.
- **Tasks:** TS-047, TS-048, TS-049, TS-050, TS-051.
- **Dependencies:** TS-019…024 (S3), TS-016 (S2), TS-030 (S4).
- **Estimated workload:** 21 h.
- **Expected outcome:** Staff shell, train/schedule screens, booking list endpoint, dashboard endpoint.
- **Sprint acceptance:** AC-UC-19…24; non-staff → 403; audit entries for changes.

## Sprint 8 — Staff admin screens and test gate

- **Goal:** Complete staff UI and choose the test approach.
- **Tasks:** TS-052, TS-053, TS-054, TS-055, TS-056, TS-057.
- **Dependencies:** TS-050/051/047 (S7), TS-034/036 (S5), TS-001.
- **Estimated workload:** 22 h.
- **Expected outcome:** Bookings filter, dashboard, audit and config screens; unit tests written.
- **Sprint acceptance:** AC-UC-23…27, AC-NF-07; ADR-012 resolved; domain unit tests pass.

## Sprint 9 — Verification suite and CI gate

- **Goal:** Prove correctness and decide automation.
- **Tasks:** TS-058, TS-059, TS-060, TS-061, TS-062.
- **Dependencies:** TS-043/044 (S6), TS-008/016 (S1/S2), TS-057/056 (S8).
- **Estimated workload:** 26 h.
- **Expected outcome:** Integration, contract and browser tests; CI gate resolved and pipeline configured.
- **Sprint acceptance:** AC-UC-10/12/13/14/28/30, AC-NF-06; ADR-013 resolved; PR checks block failures.

## Sprint 10 — Deploy, prove, sign off

- **Goal:** Public demo deployment and complete traceability.
- **Tasks:** TS-063, TS-064, TS-065.
- **Dependencies:** TS-062 (S9), TS-007 (S1), all feature tasks.
- **Estimated workload:** 9 h planned + ~10 h contingency = 19 h available capacity.
- **Expected outcome:** Preview and demo production deployments, one real sandbox journey, sign-off pack.
- **Sprint acceptance:** AC-NF-01…08 verified or explicitly waived; one confirmed sandbox ticket printed; traceability matrix has no unexplained gap.

## Approval

This sprint plan is proposed. It assumes the capacity confirmed by the product owner and must be re-baselined if capacity, tooling gates or scope change.
