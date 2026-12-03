# Implementation Roadmap — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Date | 2026-12-01 |
| Status | Approved by product owner on 2026-12-01 |
| Source of truth | `docs/planning/DEVELOPMENT-BACKLOG.md` for IDs, priority, effort and base DoD |
| Companion | `TEST-CASE-CATALOG.md` for test IDs; `TASK-DEPENDENCIES.md` for full dependency graph |
| Note | This file adds **execution specifications** (objective, scope, endpoints/collections, tests) without rewriting the backlog definitions |

## 0. How to use the specifications

Pick a `Ready` task from `PROGRESS-TRACKER.md`. Read its row below. The row tells you what to build, what to touch, which AC/test cases prove it, and what "done" means. Prerequisites, priority and effort are repeated here so you do not need to open another file before starting.

**Legend:** `Prereq` = tasks that must be `Done` first. `Tests` = test case IDs from `TEST-CASE-CATALOG.md` or `TC-AC-...` from the traceability matrix.

---

## Phase 1 — Setup and database foundation

| Task | Objective / outcome | Module | Scope | Endpoints / collections | AC | Tests | Prereq | Effort | Pri | DoD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TS-001 | Make tooling status unambiguous | PM / governance | Record Zod + testing stack accepted; keep CI gated | ADR-011, ADR-012, ADR-013 | All (enabler) | — | — | 1 h | P0 | ADRs reflect decisions; CI gate visible |
| TS-002 | Both apps build locally | Infrastructure | Next.js app + Express/TypeScript app with build/typecheck scripts | — | AC-NF-01 | build check | TS-001 | 3 h | P0 | Two projects build; no mixed framework |
| TS-003 | Safe configuration names | Infrastructure | `.env.example` files with variable names only | env vars | AC-NF-01, AC-UC-11-01 | env template review | TS-002 | 2 h | P0 | No real secrets in repo/docs |
| TS-004 | Working Atlas connection | Database | Provision free cluster + DB user; confirm transactions | Atlas | AC-UC-10-01 | connectivity test | TS-002 | 2 h | P0 | API connects; replica set supports transactions |
| TS-005 | Domain shapes enforced | Data Access | Mongoose models + validators for 7 app collections | trains, schedules, bookings, payments, notifications, audit_logs, app_config | AC-UC-10-06, AC-UC-29-01 | TC-AC-UC-10-06, TC-AC-UC-29-01 | TS-004 | 5 h | P0 | Required fields/enums/unique keys match approved schemas |
| TS-006 | Query performance and uniqueness | Data Access | Create approved unique/compound/partial/sparse indexes | same 7 collections | AC-UC-10-03, AC-UC-21-03 | TC-AC-UC-10-03, TC-AC-UC-21-03 | TS-005 | 3 h | P0 | Index list matches `INDEXING-STRATEGY.md`; no TTL expiry index |
| TS-007 | Repeatable test/demo data | Database | Seed config keys + minimal train/schedule | app_config, trains, schedules | AC-UC-27-01 | TC-AC-UC-27-01 | TS-006 | 2 h | P1 | Four config keys correct; demo schedule searchable |
| TS-008 | One error/validation contract | Backend route layer | Success/list/error envelope, correlation id, Zod helper | all routes | AC-UC-01-02, AC-UC-09-02, AC-UC-30-04 | TC-AC-UC-01-02, TC-AC-UC-09-02, TC-AC-UC-30-04 | TS-001, TS-002 | 3 h | P0 | Errors have stable `code` + `requestId`; Zod used in first route |
| TS-009 | Observability baseline | Backend | `/health` + structured JSON logs | /health | AC-NF-01 | TC-AC-NF-01 | TS-008 | 1.5 h | P1 | Health returns ok; no secrets in logs |
| TS-010 | Shared contract types | Frontend/Backend | Hand-written TS types from `openAPI.yaml`; no codegen | all request/response schemas | all endpoint AC | contract compilation | TS-002 | 2 h | P1 | Types exist for every approved schema |
| TS-011 | Event record helpers | Notification & Audit | Append-only notification/audit insert helpers | notifications, audit_logs | AC-UC-29-01…04 | TC-AC-UC-29-01…04 | TS-005 | 2 h | P1 | Notification failure non-fatal; audit failure rolls back staff change |

---

## Phase 2 — Authentication and UI base

| Task | Objective / outcome | Module | Scope | Endpoints / collections | AC | Tests | Prereq | Effort | Pri | DoD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TS-012 | Roles stored server-side | Better Auth + DB | Configure custom `role`, `isActive`; verify cookie name | Better Auth `user`, `session` | AC-UC-04-01, AC-UC-25-01 | TC-SEC-01, TC-SEC-06 | TS-002, TS-004 | 3 h | P0 | New users Passenger/active; cookie name confirmed |
| TS-013 | Account flows work | Better Auth UI | Register/login/logout screens, neutral errors | Better Auth `/api/auth/*` | AC-UC-04…06 | TC-SEC-01…03 | TS-012, TS-028 | 5 h | P1 | Three flows pass; wrong credentials generic |
| TS-014 | Simulated reset complete | Better Auth UI | Neutral confirmation + notification entry | verification, notifications | AC-UC-07-01…02 | TC-AC-UC-07-01…02 | TS-011, TS-012 | 3 h | P2 | No email sent; same confirmation for any email |
| TS-015 | Sessions trusted by API | Session & RBAC | Token lookup, expiry, `isActive`, role from MongoDB | session, user | AC-UC-05-01, AC-UC-06-01 | TC-SEC-01, TC-SEC-02, TC-SEC-05 | TS-008, TS-012 | 4 h | P0 | 401 on invalid; deactivation immediate |
| TS-016 | Server decides access | Session & RBAC | RBAC matrix + ownership guards | all protected routes | AC-UC-28-01…04 | TC-SEC-03, TC-SEC-04 | TS-015 | 3 h | P0 | Wrong role/owner → 403; no browser-trusted role |
| TS-017 | Admin can manage users | Admin & Reporting | User list + role/active change + audit | admin/users, audit_logs | AC-UC-25, AC-NF-07 | TC-WF-13 | TS-016 | 5 h | P1 | Role effective next request; audit written |
| TS-028 | Approved visual system | Frontend design | shadcn/Tailwind light green/white theme, fonts | — | AC-NF-04, design direction | component render check | TS-002 | 3 h | P0 | No dark theme/official branding; accessible tokens |
| TS-029 | Bilingual UI works | i18n | Dictionaries + toggle + English fallback | — | AC-UC-03-01…02 | TC-WF-01 component | TS-028 | 4 h | P1 | Toggle works; BDT/dates unchanged |
| TS-030 | Correct navigation shell | Frontend layout | Passenger top menu, staff sidebar, focus states | — | AC-NF-04 | TC-SEC-12 | TS-028, TS-029 | 4 h | P1 | Keyboard reachable; role-aware shell |

---

## Phase 3 — Catalog and search

| Task | Objective / outcome | Module | Scope | Endpoints / collections | AC | Tests | Prereq | Effort | Pri | DoD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TS-018 | Catalog repository ready | Data Access | Find/insert/update methods for train and schedule | trains, schedules | AC-UC-19…22 | repository tests | TS-005 | 3 h | P0 | Only Data Access touches collections |
| TS-019 | Train creation works | Catalog Service | Zod validation, unique number, audit | POST /admin/trains; trains, audit_logs | AC-UC-19 | TC-WF-13 | TS-016, TS-018 | 3 h | P0 | Duplicate → 409; audit written |
| TS-020 | Train list works | Catalog Service | Pagination/sort whitelist | GET /admin/trains; trains | AC-UC-19-01 | TC-AC-UC-01-02 pattern | TS-016, TS-018 | 2 h | P1 | List envelope + meta; bad sort → 400 |
| TS-021 | Train edits stay consistent | Catalog Service | Update train + snapshots in one transaction | PATCH /admin/trains/{id}; trains, schedules | AC-UC-20 | TC-WF-03 | TS-018, TS-019 | 4 h | P1 | Snapshots updated atomically; bookings unchanged |
| TS-022 | Schedule creation works | Catalog Service | Snapshot copy, ≤100 capacity, date window, unique pair | POST /admin/schedules; schedules | AC-UC-21 | TC-WF-13 | TS-016, TS-018 | 4 h | P0 | Snapshot correct; 101 → 400; duplicate → 409 |
| TS-023 | Staff schedule list | Catalog Service | Filters by train/date | GET /admin/schedules; schedules | AC-UC-21 | TC-WF-13 | TS-018 | 2 h | P1 | Filters + pagination; staff only |
| TS-024 | Capacity edits are safe | Catalog Service | `capacity ≥ held+sold` guard, deactivate, audit | PATCH /admin/schedules/{id}; schedules, audit_logs | AC-UC-22 | TC-WF-13 | TS-022 | 3 h | P1 | Invalid capacity → 400; audit written |
| TS-025 | Public search works | Search Service | Lazy-expire trigger, index query, availability math | GET /search/trains; schedules | AC-UC-01, AC-UC-14-02 | TC-WF-01, TC-WF-04 | TS-011, TS-018 | 5 h | P0 | Uses approved index; no cache; fresh counters |
| TS-026 | Detail/availability endpoints | Search Service | Snapshot + counter reads | GET /schedules/{id}, /availability; schedules | AC-UC-02 | TC-WF-03, TC-WF-04 | TS-025 | 2 h | P1 | Unknown → 404; counters fresh |
| TS-027 | Public config endpoint | Admin & Reporting | Read four config keys | GET /config/public; app_config | AC-UC-27-01 | TC-AC-UC-27-01 | TS-005 | 1 h | P1 | Values reflect app_config |

---

## Phase 4 — Passenger UI and booking safety

| Task | Objective / outcome | Module | Scope | Endpoints / collections | AC | Tests | Prereq | Effort | Pri | DoD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TS-029 | Language toggle | i18n | Listed in Phase 2; keep dependency order here | — | AC-UC-03 | TC-WF-01 | TS-028 | 4 h | P1 | See Phase 2 row |
| TS-030 | Layout shell | Frontend | Listed in Phase 2 | — | AC-NF-04 | TC-SEC-12 | TS-028, TS-029 | 4 h | P1 | See Phase 2 row |
| TS-031 | Search screen works | Search UI | Form, cards, sorting, empty state, sold-out guard | GET /search/trains | AC-UC-01, AC-UC-08-02 | TC-WF-01 | TS-025, TS-030 | 5 h | P1 | Responsive; inline errors; no seat-selection UI |
| TS-032 | Detail page works | Search UI | Route/times/fare/seats; guest Book → login | GET /schedules/{id} | AC-UC-02, AC-UC-08 | TC-WF-03 | TS-026, TS-031 | 3 h | P1 | Book entry respects login state |
| TS-033 | Traveller input complete | Booking UI | Quantity, traveller fields, live total | uses TS-010 types | AC-UC-08, AC-UC-09 | TC-AC-UC-08-01…02, TC-AC-UC-09-01…02 | TS-010, TS-032 | 4 h | P0 | Count mismatch blocks submit; total = fare×qty |
| TS-034 | Seats held safely | Booking Service | Lazy expiry, atomic counter, transaction, fare snapshot | POST /bookings/holds; schedules, bookings | AC-UC-10-01…03,06,07; AC-UC-30-01…02 | TC-WF-05, TC-CON-01, TC-CON-02 | TS-011, TS-018, TS-025 | 6 h | P0 | No oversell; rollback verified |
| TS-035 | Hold API usable | Route layer | Zod body, idempotency middleware, replay header | POST /bookings/holds; bookings | AC-UC-10-04,05,07; AC-UC-30-04 | TC-WF-05 | TS-008, TS-016, TS-034 | 3 h | P0 | Missing key → 400; replay header present |
| TS-036 | Lazy expiry service | Booking Service | EXPIRED + release + notification in one transaction | bookings, schedules, notifications | AC-UC-14-01…04 | TC-WF-08, TC-CON-03 | TS-034 | 4 h | P0 | No worker; expired cannot pay |
| TS-037 | Own booking reads | Booking Service | GET list/detail with ownership + pagination | GET /bookings, /bookings/{id}; bookings | AC-UC-16 | TC-SEC-04 | TS-005, TS-016 | 3 h | P1 | Other user → 403; meta correct |
| TS-038 | Ticket data + print view | Booking Service + UI | Ticket payload and printable component | GET /bookings/{id}/ticket | AC-UC-17 | TC-WF-12 | TS-030, TS-037 | 4 h | P1 | Simulated notice visible; non-confirmed rejected |
| TS-039 | My tickets screen | Booking UI | List + detail + print + empty state | uses TS-037 | AC-UC-16, AC-UC-17 | TC-WF-12 | TS-030, TS-037 | 3 h | P1 | Status filter and print work |
| TS-040 | Resume after 401 | Booking UI | Preserve state, retry with same key | uses TS-013, TS-033 | AC-UC-18 | TC-SEC-05 | TS-013, TS-033 | 3 h | P2 | Hold live → resume; expired → restart |

---

## Phase 5 — Payment and IPN

| Task | Objective / outcome | Module | Scope | Endpoints / collections | AC | Tests | Prereq | Effort | Pri | DoD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TS-041 | Sandbox client ready | Payment Service | Initiate + validate; env credentials; no card data | payments; external SSLCOMMERZ | AC-UC-11-01, AC-UC-12-04, AC-UC-13-02 | TC-WF-09, TC-WF-10 | TS-003, TS-005 | 5 h | P0 | Sandbox only; fields confirmed |
| TS-042 | Payment redirect works | Booking UI + Integration | Gateway URL + no-real-money notice | hold response; external page | AC-UC-11-01…02, AC-NF-03 | TC-WF-09, TC-WF-11 | TS-033, TS-035, TS-041 | 3 h | P0 | Redirect lands on sandbox page |
| TS-043 | Browser-return confirm | Payment + Booking | Validation, idempotency, confirmation transaction | POST /bookings/{id}/confirm; bookings, payments, schedules | AC-UC-12, AC-UC-30-03 | TC-WF-06, TC-CON-05 | TS-016, TS-034, TS-041 | 6 h | P0 | One PNR; failure no seat change |
| TS-044 | IPN authoritative | Payment Service | Hash verify, duplicate-safe confirm, no cookie | POST /payments/ipn; payments, bookings | AC-UC-13 | TC-WF-07, TC-CON-06 | TS-041, TS-043 | 6 h | P0 | Invalid hash → 401; duplicate → 200 no-op |
| TS-045 | Failure path + record | Payment Service | FAILED payment, hold stays live, payment view | GET /bookings/{id}/payment; payments | AC-UC-15 | TC-WF-10 | TS-043 | 3 h | P1 | Retry before expiry works; after expiry 409 |
| TS-046 | Event records written | Notification & Audit | Confirm/expire/failure notifications + audit | notifications, audit_logs | AC-UC-29 | TC-WF-06, TC-WF-08 | TS-011, TS-036, TS-043, TS-045 | 2 h | P1 | No real email/SMS; append-only |

---

## Phase 6 — Staff console

| Task | Objective / outcome | Module | Scope | Endpoints / collections | AC | Tests | Prereq | Effort | Pri | DoD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TS-047 | Staff shell exists | Staff UI | Sidebar, role-aware navigation | — | AC-NF-04 | TC-SEC-03 | TS-016, TS-030 | 3 h | P0 | Passenger cannot enter staff area |
| TS-048 | Train management screen | Staff UI | List/create/edit/deactivate | admin/trains endpoints | AC-UC-19…20 | TC-WF-13 | TS-019…021, TS-047 | 6 h | P1 | Snapshot warning shown |
| TS-049 | Schedule management screen | Staff UI | List/create/edit/deactivate/capacity | admin/schedules endpoints | AC-UC-21…22 | TC-WF-13 | TS-022…024, TS-047 | 6 h | P1 | Capacity guard surfaced |
| TS-050 | Staff booking API | Admin & Reporting | GET /admin/bookings filters/pagination | bookings, schedules | AC-UC-23 | TC-WF-13 | TS-005, TS-016 | 3 h | P1 | Non-staff → 403 |
| TS-051 | Dashboard API | Admin & Reporting | Counts + occupancy + simulated total | bookings, payments, schedules | AC-UC-24 | TC-WF-13 | TS-005 | 3 h | P1 | Counts match DB |
| TS-052 | Booking filter screen | Staff UI | Filters, pagination, status badges | uses TS-050 | AC-UC-23-01 | TC-WF-13 | TS-047, TS-050 | 4 h | P1 | Filters work |
| TS-053 | Dashboard screen | Staff UI | Render counts/occupancy | uses TS-051 | AC-UC-24 | TC-WF-13 | TS-047, TS-051 | 3 h | P2 | Values match API |
| TS-054 | Audit screen + API | Notification & Audit | Append-only list, filters | GET /admin/audit-logs; audit_logs | AC-UC-26, AC-UC-25-04 | TC-SEC-11 | TS-011, TS-016, TS-047 | 4 h | P2 | Newest first; no write endpoint |
| TS-055 | Config screen + API | Admin & Reporting | GET/PATCH config with type checks | admin/config; app_config | AC-UC-27 | TC-WF-13 | TS-005, TS-016, TS-047 | 4 h | P2 | Public config reflects change |

---

## Phase 7 — Quality and gates

| Task | Objective / outcome | Module | Scope | Endpoints / collections | AC | Tests | Prereq | Effort | Pri | DoD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TS-056 | Test gate closed | PM | ADR-012 accepted with approved stack | — | all AC (verification) | — | TS-001 | 1 h | P0 | ADR-012 Accepted |
| TS-057 | Domain rules proven | Testing | Fare/seat/expiry/idempotency unit tests | — | AC-UC-08,10,14,30 | TC-AC-* | TS-034, TS-036, TS-056 | 6 h | P1 | Rule inversion fails tests |
| TS-058 | Transactions proven | Testing | Rollback, last-seat race, duplicate IPN | Atlas test DB | AC-UC-10,12,13,14; AC-NF-06 | TC-CON-01…09 | TS-043, TS-044, TS-056 | 8 h | P1 | Counters/statuses consistent |
| TS-059 | HTTP contract proven | Testing | Error envelope, Zod, RBAC, ownership, pagination | all endpoints | AC-UC-01,16,28,30 | TC-SEC-01…04 | TS-008, TS-016, TS-056 | 5 h | P1 | 400/401/403 shapes asserted |
| TS-060 | User journeys proven | Testing | Search→book→pay→ticket + staff, desktop/mobile | E2E | UC-01…18, AC-NF-04 | TC-WF-01…13 | TS-031…038, TS-042, TS-056, TS-058, TS-059 | 8 h | P1 | Critical path passes |
| TS-061 | CI gate | PM | Decide ADR-013; keep gate until approval | — | AC-NF-01 | — | TS-001 | 1 h | P0 | Decision recorded |
| TS-062 | CI pipeline | Infrastructure | GitHub Actions lint/typecheck/tests | repo | AC-NF-01 | pipeline run | TS-057, TS-061 | 4 h | P1 | Failed checks block merge |

---

## Phase 8 — Deployment and sign-off

| Task | Objective / outcome | Module | Scope | Endpoints / collections | AC | Tests | Prereq | Effort | Pri | DoD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TS-063 | Deployable preview/prod | Infrastructure | Vercel two apps, env vars, Express wrapper choice | both apps, Atlas | AC-NF-01,03,05 | TC-PERF-04 | TS-002, TS-062 | 4 h | P1 | Sandbox creds only; preview works |
| TS-064 | Real sanity run | Testing | Seed + one real sandbox booking + print ticket | full stack | all approved AC | TC-PERF-01…04, TC-WF-10 | TS-007, TS-063 | 3 h | P1 | One confirmed ticket; results recorded |
| TS-065 | Traceability sign-off | PM | Complete matrix, open items, evidence | docs | all requirements | TS-065 | TS-057…064 | 2 h | P2 | No unexplained gap |

---

## 1. Integration checkpoints

| Checkpoint | After task | What must be true |
| --- | --- | --- |
| Data contract | TS-006 | Collections/indexes exist; no production data. |
| Auth contract | TS-016 | Same session/role visible from Next.js and Express. |
| Search contract | TS-025 | Search result shape matches OpenAPI and uses fresh counters. |
| Hold contract | TS-035 | Gateway URL returned; idempotency replay works. |
| Payment contract | TS-044 | Browser and IPN paths converge on one confirmation transaction. |
| Staff contract | TS-055 | All staff screens have working endpoints and audit. |
| Release contract | TS-064 | One real sandbox journey passes on preview/production. |

## 2. Parallel work guidance

- Phase 2 design tasks (TS-028…030) can run alongside backend identity work (TS-012…017) after TS-002.
- Phase 6 staff screens can run alongside Phase 5 payment work once Phase 3 endpoints exist.
- TS-056 and TS-061 decisions can be taken early; they do not block feature code.
- TS-057 unit tests can begin as soon as TS-034/TS-036 are done, before all screens exist.

## 3. Critical path

`TS-001 → TS-002 → TS-004 → TS-005 → TS-018 → TS-025 → TS-034 → TS-035 → TS-043 / TS-044 → TS-058 / TS-060 → TS-063 → TS-064 → TS-065`

A delay in this chain delays the whole estimated finish. See `TASK-DEPENDENCIES.md` for the full graph.

## 4. Approval

This roadmap is proposed. It adds execution detail only; the approved backlog remains the source of truth for task IDs and acceptance criteria.
