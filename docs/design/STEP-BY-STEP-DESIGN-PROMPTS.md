# Step-by-Step Design Prompts — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Date | 2026-12-01 |
| Status | Working aid — **not** an approved decision source |
| Purpose | Copy one prompt at a time into OpenCode to design or review the application systematically |

## 0. How to use this file

- Use **one prompt at a time**. Wait for the response, review it, then continue.
- These prompts help you **design and review**. They do not authorize code changes.
- If a prompt would change an approved decision, the agent must stop and ask permission.
- For implementation, use the execution prompts in section 15, which follow `docs/execution/PROGRESS-TRACKER.md`.

```mermaid
flowchart TD
    P0[0 Ground rules] --> P1[1 Design brief]
    P1 --> P2[2 Architecture / modules]
    P2 --> P3[3 MongoDB design]
    P3 --> P4[4 REST API / OpenAPI]
    P4 --> P5[5 Screen map / user flows]
    P5 --> P6[6 Components / design system]
    P6 --> P7[7 Auth / RBAC]
    P7 --> P8[8 Booking + payment states]
    P8 --> P9[9 Concurrency / idempotency]
    P9 --> P10[10 Validation / errors]
    P10 --> P11[11 Notifications / audit]
    P11 --> P12[12 Testing design]
    P12 --> P13[13 Deployment / env]
    P13 --> P14[14 Implementation readiness]
    P14 --> P15[15 Task execution]
```

---

## Ground rules prompt — use before starting any design session

```text
Before responding, read AGENTS.md and the relevant approved docs under docs/.
Follow these rules:
1. Ask me one question at a time if anything is unclear.
2. Do not change approved decisions without my permission.
3. Do not introduce an unselected framework, library, payment provider, or feature.
4. Keep business logic out of route handlers.
5. Reference documents by path and ID instead of repeating large sections.
6. Explain anything technical in beginner-friendly language.
7. Do not write application code unless I explicitly ask for a specific approved task.
```

---

## 1. Design brief

```text
Read docs/PROJECT-SCOPE.md, docs/BUSINESS-RULES-AND-MODELS.md, docs/TECH-STACK.md,
docs/design/DESIGN-DIRECTION.md, and docs/planning/USE-CASES.md.

Produce a one-page design brief containing:
- project goal in plain language
- actors and what each actor can do
- approved scope and explicit out-of-scope items
- the domain modules involved
- the most important business rules (BR-1 to BR-12)
- open items that must not be invented

Do not propose new features. Cite the source file for each major statement.
```

**Expected output:** a concise brief you can use as a mental checklist.

---

## 2. Architecture and module boundaries

```text
Review docs/architecture/ARCHITECTURE.md, docs/architecture/C4-DIAGRAMS.md,
docs/architecture/MODULE-BOUNDARIES.md, and the accepted ADRs in docs/architecture/decisions/.

Explain the architecture as if I am a beginner:
- the two separate apps and why they are separate
- the modular monolith rule: Routes -> Services -> Data Access
- each backend module's responsibility
- which modules may call which other modules
- which rules are inherited/approved and which docs are still Proposed

Finish with a Mermaid flowchart of module dependencies. Do not change any decision.
```

**Expected output:** a clear module map and the call-direction rules.

---

## 3. MongoDB design review

```text
Read all files in docs/database/ and AGENTS.md.

Summarize the MongoDB design:
- which collections Better Auth owns and which the application owns
- why trains and schedules are separate
- how embedded travellers work
- the authoritative seat formula and atomic update rule
- unique/compound/partial/sparse indexes and what query each serves
- the hold, confirm and lazy-expiry transactions

Flag any mismatch between approved database docs and ADR-004 / ADR-009 status. Do not resolve it silently.
```

**Expected output:** a data-design checklist with transaction boundaries.

---

## 4. REST API and OpenAPI review

```text
Read docs/api/API_DESIGN.md and docs/api/openAPI.yaml.

Produce an endpoint catalog grouped by:
- public
- passenger
- staff/admin
- payment/IPN

For each group list method, path, role, main service and AC IDs. Then explain:
- the standard success/list/error envelopes
- validation responsibilities at the route boundary
- idempotency rules for hold/confirm/IPN
- pagination, filtering and sorting rules
- which parts of openAPI.yaml are provisional and need sandbox verification

Do not add endpoints that are not in the approved spec.
```

**Expected output:** an API surface map ready for backend work.

---

## 5. Screen map and user flows

```text
Read docs/design/DESIGN-DIRECTION.md, docs/design/USER-FLOW.md, and
docs/planning/USE-CASES.md.

USER-FLOW.md is Draft, so treat it as design input only, not an approval source.

Create a screen map for:
- visitor search and detail
- passenger login/register, traveller form, payment notice, ticket, My tickets
- staff trains, schedules, bookings, dashboard
- admin users, audit, config

For each screen list the user goal, the API calls needed, and the out-of-scope controls that must NOT appear.
Use a Mermaid flowchart for the passenger journey.
```

**Expected output:** a screen-to-API map that respects the approved design direction.

---

## 6. Components and design system

```text
Using the approved stack (Next.js + shadcn/ui + Tailwind, light green/white, Bengali/English, WCAG AA basics),
propose a component tree for client/src/components/.

Group components into:
- ui/ (shadcn primitives)
- passenger/ (search, cards, traveller form, ticket)
- staff/ (tables, forms, dashboard)

For each component state its purpose and the shadcn/ui primitive it should build on.
Do not add dark theme, animation system, logo artwork, seat selectors, or cancellation/refund buttons.
```

**Expected output:** a component tree that fits the placeholder folders already created.

---

## 7. Authentication and RBAC design

```text
Read docs/architecture/AUTHENTICATION-AND-SECURITY.md, ADR-005, ADR-014, and docs/api/API_DESIGN.md.

Explain the login-to-API flow step by step:
- where Better Auth runs
- what is stored in MongoDB
- how Express reads the session cookie
- how role and isActive are enforced server-side
- how ownership checks work for bookings and tickets

List every endpoint group with the roles allowed. Flag unresolved CSRF and rate-limit details instead of inventing values.
```

**Expected output:** a security flow and role matrix you can verify against code later.

---

## 8. Booking and payment state machine

```text
Read docs/BUSINESS-RULES-AND-MODELS.md, docs/database/TRANSACTION-WORKFLOWS.md,
docs/architecture/PAYMENT-AND-NOTIFICATIONS.md, and ADR-008.

Draw a Mermaid state diagram for Booking: HELD -> CONFIRMED / EXPIRED.
Draw a second state diagram for Payment: PENDING -> SUCCESS / FAILED.

Explain:
- when the fare is snapshotted
- when seats move from held to sold
- why IPN is authoritative
- why browser return is still validated
- why no refund or cancellation state exists
- which writes must happen in one transaction
```

**Expected output:** two state diagrams and the transaction boundaries.

---

## 9. Concurrency and idempotency design

```text
Read docs/database/TRANSACTION-WORKFLOWS.md, docs/testing/TEST-CASE-CATALOG.md,
and TC-CON-01 to TC-CON-09.

Explain in beginner-friendly terms how we prevent two passengers from getting the last seat.
Then list the concurrency scenarios we must test, what each test asserts in the database, and why idempotency keys matter.

Do not propose a queue, worker, cron, cache, or new framework.
```

**Expected output:** a concurrency test design linked to the approved test IDs.

---

## 10. Validation and error-handling design

```text
Read docs/api/API_DESIGN.md, ADR-011, and docs/planning/ACCEPTANCE-CRITERIA.md.

Design the validation and error-handling contract:
- what Zod validates at the route boundary
- what services re-check as business rules
- the exact error envelope shape
- which error codes we use and when
- how requestId/correlationId appears in logs and responses
- examples for VALIDATION_ERROR, INSUFFICIENT_SEATS, HOLD_EXPIRED, and FORBIDDEN

Do not invent new error codes outside the approved set.
```

**Expected output:** a concrete validation/error guide for developers.

---

## 11. Notification and audit design

```text
Read docs/database/COLLECTION-SCHEMAS.md sections B5/B6 and docs/architecture/PAYMENT-AND-NOTIFICATIONS.md.

List every event that writes a notification or audit entry, who writes it, and whether it is part of the same transaction.
Explain the rule that notification failure must not fail booking, but audit failure on a staff change must roll back.
Confirm that no real email/SMS is sent and no read/inbox endpoint is in MVP.
```

**Expected output:** an event-to-collection map.

---

## 12. Testing design walkthrough

```text
Read docs/testing/TESTING-STRATEGY.md and docs/testing/TEST-CASE-CATALOG.md.

Walk me through the testing pyramid:
- what Vitest covers
- what Supertest covers
- what Playwright covers
- what React Testing Library covers
- how the Atlas test DB is used
- what must be stubbed and what must never be stubbed

Then list the minimum tests required before a booking feature can be marked Done.
```

**Expected output:** a test-readiness checklist for each task.

---

## 13. Deployment and environment design

```text
Read docs/architecture/SCALABILITY-AND-DEPLOYMENT.md, ADR-013, and AGENTS.md.

Explain the planned deployment of the two apps on Vercel and the Atlas test/prod database separation.
List environment variable names from client/.env.example and server/.env.example, grouped by app.
State clearly that ADR-013 is still a gate and that the Express serverless wrapper choice is open in TS-063.
Do not choose a wrapper or add CI yet.
```

**Expected output:** an environment/deployment checklist.

---

## 14. Implementation readiness check

```text
Read docs/execution/EXECUTION-PLAN.md, docs/execution/IMPLEMENTATION-ROADMAP.md,
docs/execution/PROGRESS-TRACKER.md, and docs/planning/DEVELOPMENT-BACKLOG.md.

Tell me:
- which task is currently Ready
- what its prerequisites are
- which AC IDs and TC IDs will verify it
- what files/modules it is likely to touch based only on the approved structure
- what I should review before approving it

Do not mark any task Done and do not write code.
```

**Expected output:** a ready-task briefing.

---

## 15. Task execution prompt template

Use this after choosing a specific `TS-xxx` from `PROGRESS-TRACKER.md`.

```text
I want to start {{TS-ID}}: {{task title}}.

Before changing anything:
1. Read AGENTS.md, the task row in docs/planning/DEVELOPMENT-BACKLOG.md,
   its spec in docs/execution/IMPLEMENTATION-ROADMAP.md, and the linked AC/test cases.
2. Explain the objective, affected modules/files, endpoints/collections, and implementation approach.
3. List the tests we will run.
4. Wait for my approval.

After I approve, implement only this task and its agreed subtasks. Run relevant checks/tests,
verify the linked AC IDs, update docs/execution/PROGRESS-TRACKER.md with status and evidence,
then stop. Do not start the next task.
```

---

## 16. Post-task documentation prompt

```text
Review the completed {{TS-ID}} work against its DoD, AC IDs and TC IDs.
Update docs/execution/PROGRESS-TRACKER.md with:
- final status
- evidence (test IDs, commit/PR reference)
- any blocker or scope change

If a repository-state fact changed, update AGENTS.md.
If a requirement became covered or a conflict was resolved, update docs/planning/TRACEABILITY-MATRIX.md.
Do not rewrite approved decisions or create duplicate planning documents.
```

**Expected output:** clean tracker and traceability after each task.

---

## Approval

This prompt file is a working aid. It does not change any approved decision. Use it one prompt at a time, and require approval before implementation.
