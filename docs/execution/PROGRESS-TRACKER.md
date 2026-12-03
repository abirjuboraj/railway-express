# Progress Tracker — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Date | 2026-12-01 |
| Status | Approved by product owner on 2026-12-01 |
| Source of truth | `docs/planning/DEVELOPMENT-BACKLOG.md` for task definitions, priority and effort |
| Initial state | `TS-001` = Ready; all others = Backlog (prerequisites not done) |

## 0. Status definitions

| Status | Meaning |
| --- | --- |
| **Backlog** | Prerequisites are not all `Done`. Cannot be selected. |
| **Ready** | All prerequisites `Done`; may be selected after product-owner approval. |
| **In Progress** | Approved and actively being worked on. Only one at a time. |
| **In Review** | Code complete; awaiting your review. |
| **Testing** | Tests/AC verification in progress. |
| **Blocked** | Stopped by an external dependency or decision; details required. |
| **Done** | DoD, linked AC and tests pass; evidence recorded. |

## 1. Update rules

1. Move a task one step at a time: `Backlog → Ready → In Progress → In Review → Testing → Done`.
2. Only one task may be `In Progress`.
3. To move to `Done`, fill **Evidence** with test IDs / PR or commit reference and the AC IDs verified.
4. If blocked, change status to `Blocked` and write: reason, owner, date, decision needed.
5. If scope changes, add a change-log entry below with affected task IDs and approval; do not edit task definitions silently.
6. Re-estimate only at sprint boundaries; record the reason in Notes.

---

## 2. Task tracker (initial state)

| ID | Title | Status | Depends on (key) | AC | Tests | Evidence | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| TS-001 | Record tooling decisions | **Ready** | — | All (enabler) | ADR evidence | — | Zod/ADR-011 and testing/ADR-012 already accepted; verify evidence, keep ADR-013 gated, then mark Done. |
| TS-002 | Two-app skeleton | Backlog | TS-001 | AC-NF-01 | build check | — | Blocked by TS-001. |
| TS-003 | Env variable templates | Backlog | TS-002 | AC-NF-01, AC-UC-11-01 | template review | — | Blocked by TS-002. |
| TS-004 | Provision MongoDB Atlas | Backlog | TS-002 | AC-UC-10-01 | connectivity | — | External dependency: Atlas account. |
| TS-005 | Mongoose models/validators | Backlog | TS-004 | AC-UC-10-06, AC-UC-29-01 | TC-AC-UC-10-06, TC-AC-UC-29-01 | — | Blocked by TS-004. |
| TS-006 | Indexes + validators | Backlog | TS-005 | AC-UC-10-03, AC-UC-21-03 | TC-AC-UC-10-03, TC-AC-UC-21-03 | — | No TTL expiry index. |
| TS-007 | Seed config + demo data | Backlog | TS-006 | AC-UC-27-01 | TC-AC-UC-27-01 | — | Needed by TS-064. |
| TS-008 | Error envelope + Zod helper | Backlog | TS-001, TS-002 | AC-UC-01-02, AC-UC-09-02, AC-UC-30-04 | TC-AC-* | — | Blocked by TS-002. |
| TS-009 | Health + structured logs | Backlog | TS-008 | AC-NF-01 | TC-AC-NF-01 | — | Blocked by TS-008. |
| TS-010 | Shared contract types | Backlog | TS-002 | all endpoint AC | contract compile | — | Hand-written, no codegen. |
| TS-011 | Notification/audit helpers | Backlog | TS-005 | AC-UC-29-01…04 | TC-AC-UC-29-01…04 | — | Append-only. |
| TS-012 | Better Auth custom fields | Backlog | TS-002, TS-004 | AC-UC-04-01, AC-UC-25-01 | TC-SEC-01, TC-SEC-06 | — | Verify cookie name here. |
| TS-013 | Register/login/logout screens | Backlog | TS-012, TS-028 | AC-UC-04…06 | TC-SEC-01…03 | — | Depends on design system. |
| TS-014 | Simulated password reset | Backlog | TS-011, TS-012 | AC-UC-07-01…02 | TC-AC-UC-07-01…02 | — | No real email. |
| TS-015 | Express session middleware | Backlog | TS-008, TS-012 | AC-UC-05-01, AC-UC-06-01 | TC-SEC-01, TC-SEC-02, TC-SEC-05 | — | Decide CSRF/rate-limit details. |
| TS-016 | RBAC + ownership guards | Backlog | TS-015 | AC-UC-28-01…04 | TC-SEC-03, TC-SEC-04 | — | Blocks all protected routes. |
| TS-017 | Admin user management | Backlog | TS-016 | AC-UC-25, AC-NF-07 | TC-WF-13 | — | Role change effective next request. |
| TS-018 | Catalog data-access methods | Backlog | TS-005 | AC-UC-19…22 | repository tests | — | Data Access only. |
| TS-019 | POST /admin/trains | Backlog | TS-016, TS-018 | AC-UC-19 | TC-WF-13 | — | Duplicate → 409. |
| TS-020 | GET /admin/trains | Backlog | TS-016, TS-018 | AC-UC-19-01 | TC-AC-UC-01-02 pattern | — | Sort whitelist. |
| TS-021 | PATCH /admin/trains + snapshots | Backlog | TS-018, TS-019 | AC-UC-20 | TC-WF-03 | — | One transaction. |
| TS-022 | POST /admin/schedules | Backlog | TS-016, TS-018 | AC-UC-21 | TC-WF-13 | — | Capacity ≤100. |
| TS-023 | GET /admin/schedules | Backlog | TS-018 | AC-UC-21 | TC-WF-13 | — | Staff filters. |
| TS-024 | PATCH /admin/schedules | Backlog | TS-022 | AC-UC-22 | TC-WF-13 | — | capacity ≥ held+sold. |
| TS-025 | Search Service + search route | Backlog | TS-011, TS-018 | AC-UC-01, AC-UC-14-02 | TC-WF-01, TC-WF-04 | — | Critical path. |
| TS-026 | Schedule detail/availability | Backlog | TS-025 | AC-UC-02 | TC-WF-03, TC-WF-04 | — | Fresh counters. |
| TS-027 | GET /config/public | Backlog | TS-005 | AC-UC-27-01 | TC-AC-UC-27-01 | — | Four config keys. |
| TS-028 | shadcn/Tailwind theme | Backlog | TS-002 | AC-NF-04, design direction | component render | — | Light only. |
| TS-029 | i18n dictionaries + toggle | Backlog | TS-028 | AC-UC-03-01…02 | TC-WF-01 component | — | English fallback. |
| TS-030 | Accessible layouts | Backlog | TS-028, TS-029 | AC-NF-04 | TC-SEC-12 | — | Top menu + sidebar. |
| TS-031 | Search form/results UI | Backlog | TS-025, TS-030 | AC-UC-01, AC-UC-08-02 | TC-WF-01 | — | Sold-out disabled. |
| TS-032 | Train detail page | Backlog | TS-026, TS-031 | AC-UC-02, AC-UC-08 | TC-WF-03 | — | Guest Book → login. |
| TS-033 | Traveller form + total | Backlog | TS-010, TS-032 | AC-UC-08, AC-UC-09 | TC-AC-UC-08-01…02, TC-AC-UC-09-01…02 | — | Count must match quantity. |
| TS-034 | Booking Service createHold | Backlog | TS-011, TS-018, TS-025 | AC-UC-10-01…03,06,07; AC-UC-30-01…02 | TC-WF-05, TC-CON-01, TC-CON-02 | — | Critical path; no oversell. |
| TS-035 | POST /bookings/holds + idempotency | Backlog | TS-008, TS-016, TS-034 | AC-UC-10-04,05,07; AC-UC-30-04 | TC-WF-05 | — | Replay header. |
| TS-036 | Lazy expiry service | Backlog | TS-034 | AC-UC-14-01…04 | TC-WF-08, TC-CON-03 | — | No worker/cron. |
| TS-037 | Own booking reads | Backlog | TS-005, TS-016 | AC-UC-16 | TC-SEC-04 | — | Other user → 403. |
| TS-038 | Ticket data + print component | Backlog | TS-030, TS-037 | AC-UC-17 | TC-WF-12 | — | Simulated notice. |
| TS-039 | My tickets screen | Backlog | TS-030, TS-037 | AC-UC-16, AC-UC-17 | TC-WF-12 | — | Print works. |
| TS-040 | Resume after session expiry | Backlog | TS-013, TS-033 | AC-UC-18 | TC-SEC-05 | — | P2; may defer with approval. |
| TS-041 | SSLCOMMERZ sandbox client | Backlog | TS-003, TS-005 | AC-UC-11-01, AC-UC-12-04, AC-UC-13-02 | TC-WF-09, TC-WF-10 | — | External dependency: sandbox credentials. |
| TS-042 | Gateway redirect + notice | Backlog | TS-033, TS-035, TS-041 | AC-UC-11-01…02, AC-NF-03 | TC-WF-09, TC-WF-11 | — | No real money notice. |
| TS-043 | Browser-return confirm | Backlog | TS-016, TS-034, TS-041 | AC-UC-12, AC-UC-30-03 | TC-WF-06, TC-CON-05 | — | Critical path. |
| TS-044 | IPN callback | Backlog | TS-041, TS-043 | AC-UC-13 | TC-WF-07, TC-CON-06 | — | Invalid hash → 401. |
| TS-045 | Failure path + payment record | Backlog | TS-043 | AC-UC-15 | TC-WF-10 | — | Hold stays live. |
| TS-046 | Event notification/audit writes | Backlog | TS-011, TS-036, TS-043, TS-045 | AC-UC-29 | TC-WF-06, TC-WF-08 | — | No real delivery. |
| TS-047 | Staff shell/sidebar | Backlog | TS-016, TS-030 | AC-NF-04 | TC-SEC-03 | — | Blocks staff screens. |
| TS-048 | Train management screen | Backlog | TS-019…021, TS-047 | AC-UC-19…20 | TC-WF-13 | — | Snapshot warning. |
| TS-049 | Schedule management screen | Backlog | TS-022…024, TS-047 | AC-UC-21…22 | TC-WF-13 | — | Capacity guard. |
| TS-050 | GET /admin/bookings | Backlog | TS-005, TS-016 | AC-UC-23 | TC-WF-13 | — | Filters. |
| TS-051 | GET /admin/dashboard | Backlog | TS-005 | AC-UC-24 | TC-WF-13 | — | Counts/occupancy. |
| TS-052 | Staff bookings filter screen | Backlog | TS-047, TS-050 | AC-UC-23-01 | TC-WF-13 | — | Pagination UI. |
| TS-053 | Dashboard screen | Backlog | TS-047, TS-051 | AC-UC-24 | TC-WF-13 | — | P2; may defer. |
| TS-054 | Audit log API + screen | Backlog | TS-011, TS-016, TS-047 | AC-UC-25-04, AC-UC-26 | TC-SEC-11 | — | P2; append-only. |
| TS-055 | Config API + screen | Backlog | TS-005, TS-016, TS-047 | AC-UC-27 | TC-WF-13 | — | P2; type checks. |
| TS-056 | Testing tool gate | Backlog | TS-001 | all AC (verification) | ADR-012 evidence | — | Already accepted; verify and mark Done. |
| TS-057 | Domain unit tests | Backlog | TS-034, TS-036, TS-056 | AC-UC-08,10,14,30 | TC-AC-* | — | Rule inversion fails. |
| TS-058 | Integration/concurrency tests | Backlog | TS-043, TS-044, TS-056 | AC-UC-10,12,13,14; AC-NF-06 | TC-CON-01…09 | — | Atlas test DB. |
| TS-059 | API contract/auth tests | Backlog | TS-008, TS-016, TS-056 | AC-UC-01,16,28,30 | TC-SEC-01…04 | — | 400/401/403 shapes. |
| TS-060 | Browser journey tests | Backlog | TS-031…038, TS-042, TS-056, TS-058, TS-059 | UC-01…18, AC-NF-04 | TC-WF-01…13 | — | Desktop + mobile. |
| TS-061 | CI decision gate | Backlog | TS-001 | AC-NF-01 | ADR-013 decision | — | **Open gate** — do not assume CI. |
| TS-062 | GitHub Actions pipeline | Backlog | TS-057, TS-061 | AC-NF-01 | pipeline run | — | Blocked until TS-061 approved. |
| TS-063 | Vercel preview/prod | Backlog | TS-002, TS-062 | AC-NF-01,03,05 | TC-PERF-04 | — | External dependency: Vercel accounts. |
| TS-064 | Demo seed + sanity run | Backlog | TS-007, TS-063 | all approved AC | TC-PERF-01…04, TC-WF-10 | — | One real sandbox booking. |
| TS-065 | Traceability sign-off | Backlog | TS-057…064 | all requirements | TS-065 | — | Final acceptance. |

## 3. Change log

| Date | Change | Affected task IDs | Approved by |
| --- | --- | --- | --- |
| 2026-12-01 | Initial tracker created from approved backlog | TS-001…TS-065 | — |

## 4. Approval

This tracker is proposed. Once approved, `TS-001` is the only task you may select next; every other task becomes `Ready` only as its prerequisites reach `Done`.
