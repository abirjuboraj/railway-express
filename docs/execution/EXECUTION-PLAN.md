# Execution Plan — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Date | 2026-12-01 |
| Status | Approved by product owner on 2026-12-01 |
| Source of truth for task IDs | `docs/planning/DEVELOPMENT-BACKLOG.md` (65 tasks, `TS-001`…`TS-065`) |
| Confirmed capacity | Solo, part-time, 10–15 h/week; 2-week sprints (≈20–30 h/sprint) — reused from your earlier approval |
| Open gate | ADR-013 / TS-061 CI automation stays a gate until you approve |
| Related | `IMPLEMENTATION-ROADMAP.md`, `MILESTONE-PLAN.md`, `SPRINT-PLAN.md`, `TASK-DEPENDENCIES.md`, `RISK-REGISTER.md`, `PROGRESS-TRACKER.md` |

## 0. Purpose

This document turns the approved planning pack into an **actionable execution loop**. It does not redefine tasks or decisions; it validates the backlog, sets the order, defines how work is picked up, and explains how progress and blockers are tracked.

---

## 1. Backlog validation

### 1.1 What is correct

| Check | Result |
| --- | --- |
| Requirement coverage | Every approved scope item, BR-1…BR-12, role, API group, DB rule and UI rule has implementation **and** test mapping in `TRACEABILITY-MATRIX.md`. |
| Architecture compliance | Tasks follow **Routes → Services → Data Access**. No task asks a route to do business logic, Payment to change seats, or Catalog to call Booking. |
| Technology compliance | Only approved tools appear: Next.js, Express/TypeScript, MongoDB Atlas, Better Auth, shadcn/ui, Zod, Vitest, Supertest, Playwright, RTL. No new framework introduced. |
| Dependency sanity | Backend contracts precede dependent UI; auth precedes protected routes; hold precedes confirm/IPN; tests follow the code they verify. |
| Test coverage | TS-057…TS-060 and TS-064 cover every `AC-...`; TS-065 signs off traceability. |

### 1.2 Missing or intentionally absent work

| Item | Finding | Action |
| --- | --- | --- |
| Cancellation, refund, amendment, waitlist | Absent by design (BR-7, AC-NF-02). | No task. Tests assert absence (`TC-WF-08`, `TC-WF-11`, `TC-SEC-12`). |
| Seat numbers/classes, intermediate stations/routes | Absent by design (`DATABASE-DESIGN.md` section 5). | No task. Scope guard test `TC-WF-02`. |
| Real email/SMS | Out of scope. | No task; simulated notifications only. |
| Notification read/inbox API | DB collection exists but no approved endpoint. | No task; writes only. |
| Profile screen | Covered by Better Auth UI in TS-013. | No separate Express task. |
| CSRF mechanism | Security doc says token/origin check but contract has no header. | Decide inside TS-015/TS-016; no new task. |
| Rate-limit thresholds | Required but no numbers approved. | Decide inside TS-015/TS-062; no invented values. |
| Exact SSLCommerz IPN hash fields | OpenAPI uses generic names. | Confirm inside TS-041/TS-044. |
| Real Better Auth cookie name | OpenAPI assumes `better-auth.session_token`. | Verify inside TS-012/TS-015. |
| Vercel serverless wrapper | Approved assumption but tool not selected. | Choose inside TS-063; no new backend framework. |

### 1.3 Duplicated or overlapping tasks — intentional layering

| Task pair | Why it looks duplicated | Why it stays |
| --- | --- | --- |
| TS-034 / TS-036 | Both mention expiry. | TS-034 calls the expiry helper; TS-036 owns the transaction. Different responsibilities. |
| TS-037 / TS-039 | Both "My tickets". | TS-037 is API + ownership; TS-039 is the screen. |
| TS-050 / TS-052 | Both staff booking list. | TS-050 is endpoint; TS-052 is filter UI. |
| TS-043 / TS-044 | Both confirm a booking. | TS-043 = browser return; TS-044 = authoritative IPN. Both required by ADR-008. |
| TS-019 / TS-048 | Both train creation. | Backend route vs staff screen. |

### 1.4 Unclear tasks — clarified here

| Task | Clarification added in the execution roadmap |
| --- | --- |
| TS-010 | Hand-written TypeScript types matching `openAPI.yaml`; no code generation. |
| TS-011 | Helpers write append-only records; notification failure must not fail a booking, but audit failure on staff change must roll back. |
| TS-014 | Simulated reset = neutral UI + notification entry; no real email. |
| TS-028 | Light theme only; no dark theme, logo artwork or animation system. |
| TS-046 | Writes are triggered by domain events, not by a background worker. |
| TS-063 | Wrapper choice is an implementation detail; still Express, not a new framework. |

### 1.5 Tasks recommended for optional subtasks

These are already independently reviewable, but if a single sitting feels too large, split using these suggested subtasks (not added as official IDs unless you approve):

| Task | Suggested subtasks |
| --- | --- |
| TS-034 | (a) atomic counter repository method, (b) booking insert + fare snapshot, (c) transaction wrapper. |
| TS-043 | (a) provider validation call, (b) confirmation transaction, (c) idempotent response. |
| TS-044 | (a) hash/signature verification, (b) transaction lookup, (c) duplicate-safe response. |
| TS-058 | (a) last-seat race, (b) rollback test, (c) duplicate IPN test. |
| TS-060 | (a) smoke journey, (b) mobile viewport, (c) staff journey. |

---

## 2. Implementation phases

Phases are dependency-driven, not a rigid menu. They follow the approved critical path.

```mermaid
flowchart LR
    PH1[Phase 1 Setup & DB<br/>TS-001…011] --> PH2[Phase 2 Auth + UI base<br/>TS-012…017, 028…030]
    PH2 --> PH3[Phase 3 Catalog + Search<br/>TS-018…027]
    PH3 --> PH4[Phase 4 Passenger UI + Booking<br/>TS-029…040]
    PH4 --> PH5[Phase 5 Payment + IPN<br/>TS-041…046]
    PH3 --> PH6[Phase 6 Staff Console<br/>TS-047…055]
    PH5 --> PH7[Phase 7 Quality<br/>TS-056…062]
    PH6 --> PH7
    PH7 --> PH8[Phase 8 Deploy + Sign-off<br/>TS-063…065]
```

| Phase | Objective | Tasks | Why this order |
| --- | --- | --- | --- |
| 1 — Setup & DB foundation | Remove ambiguity; create safe data/contract base | TS-001…TS-011 | Everything depends on contract, schema and error handling. |
| 2 — Auth & UI base | Sessions, roles, theme and layouts | TS-012…TS-017, TS-028…TS-030 | Protected routes and all screens need these. |
| 3 — Catalog & Search | Staff can publish; passengers can find trains | TS-018…TS-027 | Booking needs a schedule to hold. |
| 4 — Passenger UI + Booking | Safe holds, expiry, tickets | TS-029…TS-040 | Most critical business rule lives here. |
| 5 — Payment & IPN | Confirm sandbox payments once | TS-041…TS-046 | Cannot pay before a hold exists. |
| 6 — Staff Console | Complete Operator/Admin workflows | TS-047…TS-055 | Can run in parallel with Phase 5 after Phase 3. |
| 7 — Quality | Prove correctness and close gates | TS-056…TS-062 | Tests need the code they verify. |
| 8 — Deploy & Sign-off | Public demo and traceability | TS-063…TS-065 | Final integration and proof. |

---

## 3. Development workflow (follow this for every task)

1. **Select** the next highest-priority task whose prerequisites are `Done`. Use `PROGRESS-TRACKER.md`; if ties exist, prefer lower task ID.
2. **Explain** to the product owner: objective, expected outcome, affected modules/files, endpoints/collections, AC IDs, tests, and implementation approach. Use `IMPLEMENTATION-ROADMAP.md` task spec.
3. **Wait for approval** before touching code. No task starts without explicit approval.
4. **Implement only that task and its agreed subtasks.** Do not combine unrelated tasks.
5. **Run quality checks:** typecheck, lint, unit/integration/API tests linked to the task; no secrets or production data.
6. **Verify acceptance criteria** from `ACCEPTANCE-CRITERIA.md` and test cases from `TEST-CASE-CATALOG.md`.
7. **Update documentation and status:** move task to `Done`, record evidence, note blockers or scope changes in `PROGRESS-TRACKER.md`.
8. **Proceed** to the next ready task.

**Small-change rule:** one task = one reviewable change. If a task turns into more than one independent concern, stop and ask before splitting.

---

## 4. Progress tracking convention

Statuses (exact values to use in `PROGRESS-TRACKER.md`):

| Status | Meaning |
| --- | --- |
| **Backlog** | Task exists but a prerequisite is not done. |
| **Ready** | All prerequisites are `Done`; task may be selected after approval. |
| **In Progress** | Approved and being worked on right now. Only one task at a time. |
| **In Review** | Code complete; waiting for your review. |
| **Testing** | Under test; AC/Test cases being verified. |
| **Blocked** | Cannot continue; blocker recorded with owner and date. |
| **Done** | All DoD items and linked AC/test cases pass; evidence recorded. |

**Tracking rules**
- Only one `In Progress` task at a time.
- Moving to `Done` requires evidence: test result IDs, commit/PR reference, AC IDs verified.
- A blocker must state: task ID, reason, owner, date, and expected decision needed.
- Scope changes never happen silently: log them in the change log with affected task IDs and approval.
- Re-estimate only at sprint boundaries; record the reason.

---

## 5. Quality gates

| Gate | Applies to | Requirement |
| --- | --- | --- |
| Code gate | Every task | Typecheck + lint clean; no new framework. |
| Test gate | Every task | Linked `AC-...` and `TC-...` pass. |
| Security gate | Auth/payment/deploy tasks | No secret/card leakage; RBAC/ownership tests pass. |
| Data gate | DB/transaction tasks | Counters and statuses consistent after test; no production data used. |
| Gate task | TS-056 / TS-061 | Decision recorded before dependent work starts. |
| Sign-off | TS-065 | Traceability matrix has no unexplained gap. |

---

## 6. What is not included here

No application code, package installation, endpoint implementation, schema creation, deployment action or framework change is included. This is an execution plan only. The only documents created are the seven files under `docs/execution/`.

## 7. Approval

This execution plan is proposed. It reuses the confirmed capacity assumption and keeps ADR-013 as a gate. Approval is required before task execution begins.
