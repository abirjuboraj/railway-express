# Traceability Matrix — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Date | 2026-12-01 |
| Status | Approved by product owner on 2026-12-01 |
| ID chain | Requirement → `UC-xx` → `AC-...` → `FE-xx` → `EP-xx` → `TS-xxx` → `TC-AC-...` |
| Test rule | Every `AC` has one test case `TC-<AC ID>`; ranges mean one test per ID in the range |

## 1. Coverage matrix

| Requirement (source) | Use cases | Acceptance criteria | Feature | Epic | Tasks | Test cases |
| --- | --- | --- | --- | --- | --- | --- |
| SCOPE-01 Search by origin/destination/date (`PROJECT-SCOPE.md`) | UC-01, UC-02 | AC-UC-01-01…04, AC-UC-02-01…03 | FE-14, FE-15, FE-33, FE-34 | EP-03, EP-06 | TS-025, TS-026, TS-031, TS-032 | TC-AC-UC-01-01…04, TC-AC-UC-02-01…03 |
| SCOPE-02 Train detail: route/times/fare/seats | UC-02 | AC-UC-02-01…03 | FE-15, FE-34 | EP-03, EP-06 | TS-026, TS-032 | TC-AC-UC-02-01…03 |
| SCOPE-03 Accounts: register/login/logout/profile/reset | UC-04–UC-07 | AC-UC-04-01…03, AC-UC-05-01…03, AC-UC-06-01, AC-UC-07-01…02 | FE-06, FE-07, FE-08 | EP-02 | TS-012, TS-013, TS-014 | TC-AC-UC-04-01…03, TC-AC-UC-05-01…03, TC-AC-UC-06-01, TC-AC-UC-07-01…02 |
| SCOPE-04 Booking quantity/travellers/total | UC-08, UC-09 | AC-UC-08-01…02, AC-UC-09-01…02 | FE-17 | EP-04 | TS-033 | TC-AC-UC-08-01…02, TC-AC-UC-09-01…02 |
| SCOPE-05 SSLCOMMERZ sandbox payment | UC-11–UC-13, UC-15 | AC-UC-11-01…03, AC-UC-12-01…06, AC-UC-13-01…05, AC-UC-15-01…03 | FE-24…FE-28 | EP-05 | TS-041…TS-045 | TC-AC-UC-11-01…03, TC-AC-UC-12-01…06, TC-AC-UC-13-01…05, TC-AC-UC-15-01…03 |
| SCOPE-06 Ticket with reference, view/print | UC-17 | AC-UC-17-01…03 | FE-22 | EP-04 | TS-038, TS-039 | TC-AC-UC-17-01…03 |
| SCOPE-07 Staff manage trains/schedules/seats/fares/bookings | UC-19–UC-23 | AC-UC-19-01…03, AC-UC-20-01…03, AC-UC-21-01…03, AC-UC-22-01…03, AC-UC-23-01…02 | FE-11, FE-12, FE-37…FE-39 | EP-03, EP-07 | TS-019…TS-024, TS-047…TS-050, TS-052 | TC-AC-UC-19-01…03 … TC-AC-UC-23-01…02 |
| SCOPE-08 Dashboard counts/occupancy | UC-24 | AC-UC-24-01…02 | FE-40 | EP-07 | TS-051, TS-053 | TC-AC-UC-24-01…02 |
| BR-01 Max 100 seats (`BUSINESS-RULES-AND-MODELS.md`) | UC-10, UC-21, UC-22 | AC-UC-10-01, AC-UC-21-02, AC-UC-22-01…02 | FE-12, FE-18 | EP-03, EP-04 | TS-005, TS-022, TS-024, TS-034 | TC-AC-UC-10-01, TC-AC-UC-21-02, TC-AC-UC-22-01…02 |
| BR-02 No classes/numbers | UC-02, UC-08 | AC-NF-02 | FE-30, FE-33, FE-34 | EP-06 | TS-028, TS-031, TS-032 | TC-AC-NF-02 |
| BR-03 Booking window today…+60 days | UC-01, UC-21 | AC-UC-01-02, AC-UC-21-01 | FE-14, FE-12 | EP-03 | TS-005, TS-025, TS-022 | TC-AC-UC-01-02, TC-AC-UC-21-01 |
| BR-04 No per-person limit | UC-08, UC-10 | AC-UC-08-02, AC-UC-10-01…03 | FE-17, FE-18 | EP-04 | TS-033, TS-034 | TC-AC-UC-08-02, TC-AC-UC-10-01…03 |
| BR-05 10-minute hold | UC-10, UC-14 | AC-UC-10-07, AC-UC-14-01…04 | FE-18, FE-19 | EP-04 | TS-005, TS-034, TS-036, TS-057 | TC-AC-UC-10-07, TC-AC-UC-14-01…04 |
| BR-06 States HELD → CONFIRMED / EXPIRED | UC-10, UC-12–UC-14 | AC-UC-10-01, AC-UC-12-01, AC-UC-13-01, AC-UC-14-01 | FE-18, FE-19, FE-26, FE-27 | EP-04, EP-05 | TS-034, TS-036, TS-043, TS-044 | TC-AC-UC-10-01, TC-AC-UC-12-01, TC-AC-UC-13-01, TC-AC-UC-14-01 |
| BR-07 No cancellation/refund/amendment/waitlist | UC-17 + UI guard | AC-NF-02 | FE-30…FE-35 | EP-06 | TS-028…TS-033, TS-038, TS-039 | TC-AC-NF-02 |
| BR-08 Fare snapshot | UC-10, UC-20 | AC-UC-10-06, AC-UC-20-03 | FE-13, FE-18 | EP-03, EP-04 | TS-021, TS-034 | TC-AC-UC-10-06, TC-AC-UC-20-03 |
| BR-09 Total = fare × tickets, no fee | UC-08 | AC-UC-08-01, AC-UC-27-01 | FE-17 | EP-04 | TS-007, TS-033 | TC-AC-UC-08-01, TC-AC-UC-27-01 |
| BR-10 BDT + Asia/Dhaka | UC-03, UC-17 | AC-UC-03-01, AC-NF-08 | FE-31, FE-35 | EP-06 | TS-029, TS-038 | TC-AC-UC-03-01, TC-AC-NF-08 |
| BR-11 SSLCOMMERZ sandbox only | UC-11, UC-13 | AC-NF-03, AC-UC-13-01 | FE-24, FE-25 | EP-05 | TS-003, TS-041, TS-042, TS-063 | TC-AC-NF-03, TC-AC-UC-13-01 |
| BR-12 Operator-managed catalog, no official API | UC-19–UC-22 | AC-UC-19-01, AC-UC-21-01 | FE-11, FE-12 | EP-03 | TS-019, TS-022 | TC-AC-UC-19-01, TC-AC-UC-21-01 |
| TECH-01 Separate apps (`TECH-STACK.md`) | — | AC-NF-01 | FE-02 | EP-01 | TS-002, TS-063 | TC-AC-NF-01 |
| TECH-02 Next.js + Express/TypeScript | — | AC-NF-01 | FE-02 | EP-01 | TS-002 | TC-AC-NF-01 |
| TECH-03 MongoDB Atlas + atomic counters | UC-10, UC-12, UC-14 | AC-UC-10-01…03, AC-UC-12-01, AC-UC-14-01; AC-NF-06 | FE-03, FE-18 | EP-01, EP-04 | TS-004…TS-006, TS-034, TS-036, TS-058 | TC-AC-UC-10-01…03, TC-AC-NF-06 |
| TECH-04 Better Auth sessions read by Express | UC-04–UC-06, UC-28 | AC-UC-05-01, AC-UC-06-01, AC-UC-28-01…02 | FE-06, FE-09 | EP-02 | TS-012, TS-015, TS-016 | TC-AC-UC-05-01, TC-AC-UC-06-01, TC-AC-UC-28-01…02 |
| AUTH-01 Server-side role metadata (ADR-014) | UC-25, UC-28 | AC-UC-25-01, AC-UC-28-01…04 | FE-09, FE-10 | EP-02 | TS-012, TS-016, TS-017 | TC-AC-UC-25-01, TC-AC-UC-28-01…04 |
| PAY-01 IPN + redirect validation (ADR-008) | UC-12, UC-13 | AC-UC-12-01…06, AC-UC-13-01…05 | FE-26, FE-27 | EP-05 | TS-041, TS-043, TS-044, TS-058 | TC-AC-UC-12-01…06, TC-AC-UC-13-01…05 |
| DB-01 No cache for availability, lazy expiry (ADR-006/009) | UC-01, UC-14 | AC-UC-01-04 (fresh counters), AC-UC-14-02…03 | FE-14, FE-19 | EP-03, EP-04 | TS-025, TS-036 | TC-AC-UC-01-04, TC-AC-UC-14-02…03 |
| API-01 REST `/api/v1` + OpenAPI (`docs/api/`) | All API UCs | All endpoint AC | FE-04 | EP-01 | TS-008, TS-010, TS-059 | TC-AC-* via contract suite |
| API-02 Idempotency | UC-10, UC-12, UC-13, UC-30 | AC-UC-10-04, AC-UC-12-02, AC-UC-13-03, AC-UC-30-01…04 | FE-18, FE-20, FE-26, FE-27 | EP-04, EP-05 | TS-008, TS-034, TS-035, TS-043, TS-044 | TC-AC-UC-30-01…04 etc. |
| API-03 Error envelope / pagination / sort | UC-01, UC-16, UC-23 | AC-UC-01-02, AC-UC-16-02, AC-UC-23-01 | FE-04 | EP-01 | TS-008, TS-020, TS-037, TS-050, TS-059 | TC-AC-UC-01-02, TC-AC-UC-16-02, TC-AC-UC-23-01 |
| UI-01 shadcn light green/white, bilingual, WCAG AA (`DESIGN-DIRECTION.md`) | UC-03 + all screens | AC-UC-03-01…02, AC-NF-04 | FE-30…FE-35 | EP-06 | TS-028…TS-033, TS-038 | TC-AC-UC-03-01…02, TC-AC-NF-04 |
| NF-01 Security | UC-28, UC-11 | AC-NF-01, AC-NF-03 | FE-09, FE-24 | EP-02, EP-05 | TS-003, TS-015, TS-016, TS-041, TS-062, TS-063 | TC-AC-NF-01, TC-AC-NF-03 |
| NF-05 Performance target | UC-01, UC-10 | AC-NF-05 | FE-14, FE-18 | EP-03, EP-04 | TS-007, TS-025, TS-034, TS-064 | TC-AC-NF-05 (measured with seed data) |

---

## 2. Test suite mapping

| Test task | Test cases covered | Purpose |
| --- | --- | --- |
| TS-057 Unit tests | TC-AC-UC-08, TC-AC-UC-10, TC-AC-UC-14, TC-AC-UC-30 | Domain rules in isolation |
| TS-058 Integration tests | TC-AC-UC-10, TC-AC-UC-12, TC-AC-UC-13, TC-AC-UC-14, TC-AC-NF-06 | Transactions, rollback, concurrency, duplicate IPN |
| TS-059 API contract tests | TC-AC-UC-01, TC-AC-UC-16, TC-AC-UC-23, TC-AC-UC-28, TC-AC-UC-30 | HTTP shapes, 400/401/403, pagination |
| TS-060 Browser tests | TC-AC-UC-01…18, TC-AC-NF-04 | Real user journeys on desktop/mobile |
| TS-064 Sanity run | All approved AC, especially TC-AC-NF-01…05 | One real sandbox booking on preview/prod |

## 3. Precision notes for acceptance criteria

- **AC-UC-10-07 and AC-UC-27-01** say "approximately". For testing, use a tolerance of **±30 seconds** from the configured `holdMinutes`. This makes them objectively verifiable.
- **AC-NF-05** is a target, not a commitment: measure with the seed data created in TS-007; record actual values in TS-064.
- **AC-UC-11-02 and AC-UC-13-01** depend on the external SSLCOMMERZ sandbox being reachable; record environment failures separately from product defects.

## 4. Missing requirements, conflicts and gaps

These are **not silently resolved**:

1. **`USER-FLOW.md` is still Draft**, while `DESIGN-DIRECTION.md` is Approved. This plan uses the flows as design input only, not as an authoritative acceptance source. Approval is needed before treating its statements as requirements. (The user's request said "approved UI/UX design documentation"; only the design direction is approved.)
2. **"Project specification and requirements" naming gap.** The user referenced these, but the actual approved files are `PROJECT-SCOPE.md` and `BUSINESS-RULES-AND-MODELS.md`; earlier `PROJECT-SPECIFICATION.md` / `REQUIREMENTS.md` were deleted. No content is missing from this plan, but the naming should be confirmed.
3. **Admin "create user accounts" conflict.** `USER-FLOW.md` (Draft) mentions Admin can create users; the approved API has only `GET/PATCH /admin/users`, and accounts are created through Better Auth registration. This plan does **not** include Admin-created accounts. Confirm if this is intended.
4. **Config "fare rules" conflict.** `USER-FLOW.md` mentions "fare rules"; approved `app_config` keys are `holdMinutes`, `bookingWindowDays`, `maxSeatsPerSchedule`, `serviceFeeBDT`. Only those keys are in scope.
5. **Stale "open verification" notes remain in several docs** after ADR-008 was approved: `TECHNOLOGY-STACK.md` line 49, `BACKGROUND-PROCESSING.md` line 37, `TRANSACTION-WORKFLOWS.md` section 5, and `C4-DIAGRAMS.md` note about future IPN. This plan follows ADR-008 (IPN + redirect validation); those docs need an editorial update.
6. **ADR status mismatch.** `ADR-004` (Mongoose) and `ADR-009` (no cache) are still Proposed, yet the approved database pack already mandates atomic counters and no cache. The plan follows the approved database docs and flags the ADRs for status alignment.
7. **Bengali/English confirmation.** `PROJECT-SCOPE.md` says bilingual support is "subject to Stage 4 confirmation", while the approved `DESIGN-DIRECTION.md` requires the toggle. This plan follows the approved design direction; confirm scope if needed.
8. **CSRF mechanism unspecified.** `AUTHENTICATION-AND-SECURITY.md` says same-site cookie + token/origin check, but no header/token contract is defined in `openAPI.yaml`. Decide during TS-015/TS-016; no value was invented.
9. **Rate-limit thresholds unspecified.** Security doc requires rate limiting but gives no numbers. Decide during TS-015/TS-062; no thresholds assumed.
10. **Session cookie name assumed.** `openAPI.yaml` uses `better-auth.session_token`; verify the real Better Auth cookie name during TS-012/TS-015.
11. **SSLCommerz IPN field names are generic.** The approved OpenAPI uses `tran_id`, `val_id`, `status`, `amount`, `ipnHash`; confirm actual sandbox hash/validation fields during TS-041/TS-044.
12. **Vercel serverless wrapper not selected.** `TECH-STACK.md` says "a small serverless wrapper; confirm during build stage". Choose during TS-063; no new backend framework is introduced.
13. **Notification read API absent.** Database design includes `notifications`, but no read endpoint is approved. This plan writes notifications only; no user notification inbox is included.
14. **Profile screen.** `PROJECT-SCOPE.md` mentions profile; no Express endpoint exists. It is covered by Better Auth UI in FE-07; no separate AC was invented.
15. **No cancellation use case.** The user's instruction mentions "booking expiration and cancellation"; approved scope explicitly excludes cancellation. Only `HELD → EXPIRED` is modelled; AC-NF-02 guards against a cancellation feature appearing.
16. **Estimates are assumptions.** All hours and the ~20-week roadmap derive from the confirmed solo part-time / 2-week-sprint assumption. They are planning estimates, not commitments.

## 5. Approval

This matrix is proposed. Once approved, no requirement may be marked covered without a passing `TC-...` result recorded in TS-065.
