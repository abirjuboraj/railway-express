# Risk Register — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Date | 2026-12-01 |
| Status | Approved by product owner on 2026-12-01 |
| Scale | Impact / Likelihood: High, Medium, Low |
| Review point | Every sprint boundary; update `PROGRESS-TRACKER.md` with active blockers |

## 0. How to use this register

A risk is something that **might** go wrong. A blocker is a risk that **has** gone wrong and now stops a task. When a risk becomes a blocker, record it in `PROGRESS-TRACKER.md` with task ID, reason, owner and date.

---

## 1. Booking and seat concurrency

| ID | Risk | Impact | Likelihood | Mitigation | Related tasks / tests |
| --- | --- | --- | --- | --- | --- |
| R-01 | Two passengers reserve the last seat simultaneously | High | Medium | Atomic conditional update `held += N` only if `held+sold+N ≤ capacity`; transactions; concurrency test | TS-034, TS-035; TC-CON-01, TC-WF-05 |
| R-02 | Booking insert succeeds but counter update fails (or vice versa) | High | Low | Single MongoDB transaction; rollback test | TS-034; TC-CON-07 |
| R-03 | Expired hold released twice or released while being paid | High | Medium | Lazy expiry in one transaction; confirm checks status; race test | TS-036, TS-043; TC-CON-03, TC-CON-04 |
| R-04 | Idempotency key reuse creates two bookings/payments | High | Medium | Unique indexes on `bookings.idempotencyKey` and `payments.idempotencyKey`; replay header | TS-008, TS-035, TS-043; TC-CON-02, TC-CON-05 |
| R-05 | Availability shown stale | Medium | Medium | No cache; derived from counters on every read | TS-025; TC-WF-04 |

## 2. Payment verification and duplicate transactions

| ID | Risk | Impact | Likelihood | Mitigation | Related tasks / tests |
| --- | --- | --- | --- | --- | --- |
| R-06 | Fake callback confirms a ticket | High | Medium | Verify signature/hash with SSLCOMMERZ; never trust browser alone | TS-041, TS-043, TS-044; TC-WF-07, TC-WF-11 |
| R-07 | IPN and browser confirm both confirm | High | Medium | Shared confirmation transaction + unique transaction id/idempotency; duplicate-safe | TS-043, TS-044; TC-CON-06 |
| R-08 | Sandbox unreachable from Vercel | Medium | Medium | Validate in Sprint 6; redirect validation as secondary path; record environment failure separately | TS-041, TS-063, TS-064 |
| R-09 | Amount mismatch accepted | High | Low | Confirm compares posted amount to booking `totalBDT` before confirming | TS-043; TC-WF-06 |
| R-10 | Refund/cancellation assumed by tester or user | Medium | Medium | AC-NF-02 guard; explicit absence tests | TS-028…033, TS-038; TC-WF-08, TC-WF-11, TC-SEC-12 |

## 3. Authentication and authorization

| ID | Risk | Impact | Likelihood | Mitigation | Related tasks / tests |
| --- | --- | --- | --- | --- | --- |
| R-11 | Browser-supplied role trusted by API | High | Low | Role read from MongoDB `user` record on every protected request | TS-012, TS-015, TS-016; TC-SEC-01, TC-SEC-06 |
| R-12 | Passenger views another user's booking | High | Low | Ownership check using `booking.userId` on detail/ticket/payment routes | TS-037, TS-038; TC-SEC-04 |
| R-13 | Deactivated user keeps access | High | Low | Session lookup checks `isActive`; deactivation releases active holds | TS-015, TS-017; TC-SEC-01, TC-WF-13 |
| R-14 | CSRF mechanism undefined | Medium | Medium | Decide in TS-015/016; do not invent a header; security test TC-SEC-08 recorded as gap | TS-015, TS-016, TS-059 |
| R-15 | Rate-limit thresholds undefined | Medium | Medium | Decide in TS-015/062; no invented numbers | TS-015, TS-062; TC-SEC-09 |

## 4. MongoDB transaction consistency

| ID | Risk | Impact | Likelihood | Mitigation | Related tasks / tests |
| --- | --- | --- | --- | --- | --- |
| R-16 | Atlas free tier not replica-set / transactions unsupported | High | Low | Verify at TS-004; use Atlas, not standalone local Mongo | TS-004; connectivity test |
| R-17 | Transient write conflict not retried | Medium | Medium | Small retry loop around transactions; retry test | TS-034, TS-036, TS-043; TC-CON-07 |
| R-18 | Unique indexes missing → duplicate train/reference/transaction | High | Low | Create indexes at TS-006 before data load; assert in tests | TS-005, TS-006 |
| R-19 | Audit write fails but staff change commits | Medium | Low | Audit written in same transaction; rollback test | TS-011, TS-017, TS-021; TC-AC-UC-29-04 |
| R-20 | Snapshot drift after train edit | Medium | Medium | Update all schedule snapshots in one transaction | TS-021; TC-WF-03 |

## 5. SSLCOMMERZ integration

| ID | Risk | Impact | Likelihood | Mitigation | Related tasks / tests |
| --- | --- | --- | --- | --- | --- |
| R-21 | IPN hash/field names differ from assumed OpenAPI names | High | Medium | Confirm real sandbox fields during TS-041; update spec only with approval | TS-041, TS-044, TS-064 |
| R-22 | Browser-close payment never confirms | Medium | Medium | IPN is authoritative; test browser-close case | TS-044; TC-WF-07 |
| R-23 | Card data accidentally logged | High | Low | Never log raw provider response with sensitive fields; log test asserts no card data | TS-041, TS-009; TC-SEC-10 |
| R-24 | Provider cancel treated as success | High | Low | Only verified success confirms; cancel/failed → no seat change, no refund | TS-043, TS-044, TS-045; TC-WF-10 |

## 6. Vercel deployment constraints

| ID | Risk | Impact | Likelihood | Mitigation | Related tasks / tests |
| --- | --- | --- | --- | --- | --- |
| R-25 | Express not native to serverless | Medium | Medium | Small serverless wrapper chosen in TS-063; no new backend framework | TS-063; TC-PERF-04 |
| R-26 | Cold starts slow first request | Low | High | Measure and document as accepted trade-off; keep functions small | TS-063, TS-064; TC-PERF-04 |
| R-27 | Secrets misconfigured between local/preview/prod | High | Medium | `.env.example` names only; Vercel settings; sandbox-only credentials | TS-003, TS-063; TC-SEC-10 |
| R-28 | CI gate not approved | Medium | Medium | Keep TS-061 open; manual test/deploy fallback recorded | TS-061, TS-062 |

## 7. External service failures and performance

| ID | Risk | Impact | Likelihood | Mitigation | Related tasks / tests |
| --- | --- | --- | --- | --- | --- |
| R-29 | SSLCOMMERZ slow/hanging | Medium | Medium | Keep verification call outside DB transaction; short timeout; friendly error | TS-041, TS-043; TC-PERF-03 |
| R-30 | Search slow with many schedules | Medium | Low | Approved compound index; measure with seed data; no cache | TS-006, TS-025; TC-PERF-01 |
| R-31 | Atlas free-tier limits | Medium | Low | Monitor usage; manual export before major changes; known backup limitation | TS-004, TS-064 |
| R-32 | Part-time capacity slips | Medium | Medium | Re-estimate at sprint boundary; defer only P2 tasks with approval | All tasks; sprint reviews |

## 8. Documentation and scope risks

| ID | Risk | Impact | Likelihood | Mitigation | Related tasks / tests |
| --- | --- | --- | --- | --- | --- |
| R-33 | Draft `USER-FLOW.md` treated as approved requirement | Medium | Medium | Use only as design input; conflicts listed in `TRACEABILITY-MATRIX.md` | TS-065 |
| R-34 | Scope creep (refund, cancellation, seat numbers, real payments) | High | Medium | AC-NF-02 guard; one-task-at-a-time rule; approval required for new features | TS-028…033, TS-038, TS-065 |
| R-35 | Stale docs still say "payment verification open" | Low | Low | Follow ADR-008; editorial fixes flagged, not invented | TS-065; traceability item 5 |

## 9. Priority watchlist

Top risks to review every sprint: **R-01, R-02, R-03, R-06, R-07, R-11, R-16, R-21, R-34**. These protect seat safety, payment truth, role truth and scope.

## Approval

This risk register is proposed. Risks become blockers only when they actually stop a task; record that transition in `PROGRESS-TRACKER.md`.
