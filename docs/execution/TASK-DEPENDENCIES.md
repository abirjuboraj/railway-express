# Task Dependencies — Execution View

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Date | 2026-12-01 |
| Status | Approved by product owner on 2026-12-01 |
| Source | `docs/planning/TASK-DEPENDENCIES.md` (approved); this file adds execution readiness rules |
| Source of truth | `docs/planning/DEVELOPMENT-BACKLOG.md` for task IDs and base dependencies |

## 0. Readiness rule

A task is **Ready** only when **every predecessor is `Done`**, not merely started.

Next-task selection algorithm:
1. Filter `PROGRESS-TRACKER.md` for status `Ready`.
2. If multiple, choose highest priority (`P0` before `P1` before `P2`).
3. If priority ties, choose the lowest `TS-xxx` number.
4. Confirm the task does not wait on an external dependency or open gate.
5. Present it to the product owner and wait for approval.

**Ready at project start:** `TS-001` only. All other tasks are `Backlog` because at least one prerequisite is pending.

## 1. Dependency chains

```mermaid
flowchart TD
    TS001 --> TS002 --> TS004 --> TS005 --> TS018 --> TS025 --> TS034 --> TS035 --> TS042
    TS005 --> TS011 --> TS034
    TS012 --> TS015 --> TS016 --> TS035
    TS012 --> TS013 --> TS040
    TS028 --> TS013
    TS025 --> TS031 --> TS032 --> TS033 --> TS042
    TS034 --> TS043
    TS041 --> TS043
    TS043 --> TS044
    TS043 --> TS045 --> TS046
    TS047 --> TS048
    TS047 --> TS052
    TS050 --> TS052
    TS051 --> TS053
    TS056 --> TS057 --> TS062 --> TS063 --> TS064 --> TS065
    TS061 --> TS062
```

## 2. What must be completed first

| To start this | These must be `Done` |
| --- | --- |
| Any app work | TS-001 decisions recorded |
| Any database work | TS-002 skeleton, TS-004 Atlas |
| Any protected endpoint | TS-016 RBAC |
| Search UI | TS-025 search API + TS-030 layout |
| Hold API | TS-034 service + TS-016 RBAC + TS-008 error envelope |
| Browser confirm | TS-041 payment client + TS-034 hold service |
| IPN | TS-041 + TS-043 (same confirmation path) |
| Staff screens | TS-047 shell + their endpoints from Phase 3 |
| Automated tests | TS-056 gate closed (already done) and the code under test |
| CI pipeline | TS-057 tests + TS-061 decision |
| Deploy/sanity | TS-062 pipeline decision + TS-007 seed data |

## 3. Parallel tracks

| Track | Can run while | Constraint |
| --- | --- | --- |
| Frontend design system (TS-028…030) | Backend identity (TS-012…017) | Needs only TS-002 |
| Passenger UI (TS-031…033) | Payment backend (TS-041…046) | Needs search/detail endpoints and RBAC |
| Staff console (TS-047…055) | Payment work (TS-041…046) | Needs Phase 3 endpoints + TS-016 |
| Unit tests (TS-057) | Remaining UI work | Needs TS-034/036 and TS-056 |
| CI decision (TS-061) | Feature work | Needs only TS-001 |
| Documentation/traceability | Every sprint | Update incrementally, finalise in TS-065 |

## 4. Frontend/backend integration dependencies

| Integration point | Backend prerequisite | Frontend task | Contract source |
| --- | --- | --- | --- |
| Auth | TS-012, TS-015 | TS-013, TS-040 | Better Auth session cookie |
| Search | TS-025, TS-026, TS-027 | TS-031, TS-032 | `openAPI.yaml` schemas via TS-010 |
| Booking | TS-035, TS-037, TS-038 | TS-033, TS-034 UI, TS-039 | HoldResponse / TicketResponse |
| Payment | TS-041, TS-043, TS-044 | TS-042 | gatewayPageUrl + confirm |
| Staff | TS-019…024, TS-050, TS-051, TS-054, TS-055 | TS-047…053 | staff endpoints |

**Rule:** frontend work may start with TS-010 types and mocked responses, but a task is not `Done` until it passes against the real endpoint.

## 5. External integration dependencies

| Dependency | Needed by | Status | Blocker if missing |
| --- | --- | --- | --- |
| MongoDB Atlas cluster | TS-004 | Required | No schema/index/test work |
| SSLCOMMERZ sandbox credentials | TS-041 | Required | Payment initiation/verification cannot run; stub unit tests still possible |
| Vercel accounts for both apps | TS-063 | Required | No preview/production deployment |
| GitHub repo + Actions permission | TS-062, TS-063 | Gated by TS-061 | Manual test/deploy fallback |
| Product approval per task | Every task | Required | No work starts without approval |

## 6. Critical path

`TS-001 → TS-002 → TS-004 → TS-005 → TS-018 → TS-025 → TS-034 → TS-035 → TS-043 / TS-044 → TS-058 / TS-060 → TS-063 → TS-064 → TS-065`

**Near-critical chain:** `TS-012 → TS-015 → TS-016 → TS-035` merges into the critical path at the hold route. A slip there also delays payment.

## 7. Potential blockers and escalation

| Blocker | Affected tasks | Escalate when |
| --- | --- | --- |
| CI gate not approved (TS-061) | TS-062, TS-063 | At Sprint 9 start |
| Sandbox credentials unavailable | TS-041…044, TS-064 | At Sprint 6 start |
| Atlas free-tier/transaction limits | TS-004…006, TS-034…036 | First failed transaction test |
| Exact IPN field names unknown | TS-041, TS-044, TS-064 | Before writing verification logic |
| CSRF/rate-limit thresholds undecided | TS-015, TS-016, TS-062 | Before security test cases run |
| Serverless wrapper choice unclear | TS-063 | Before Vercel configuration |

## 8. Approval

This dependency view is proposed. It mirrors the approved planning dependency graph and adds execution readiness rules only.
