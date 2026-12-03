# Acceptance Criteria — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Date | 2026-12-01 |
| Status | Approved by product owner on 2026-12-01 |
| Format | Given / When / Then |
| Test mapping | Each criterion `AC-...` has a matching test case `TC-AC-...` in `TRACEABILITY-MATRIX.md` |

## 0. How to use this document

A developer is done with a task only when every linked acceptance criterion passes. A tester can write one test case per `AC` ID. Criteria are tool-agnostic: the testing framework is a decision gate (`TS-057`).

---

## UC-01 — Search trains

- **AC-UC-01-01** — Given active schedules exist for Dhaka→Chattogram on a date within 60 days, when a visitor submits that search, then `GET /search/trains` returns only matching active schedules with `availableSeats = capacity − held − sold`.
- **AC-UC-01-02** — Given a past date or a date more than 60 days ahead, when the search is submitted, then the API returns `400 VALIDATION_ERROR` and the UI shows an inline error.
- **AC-UC-01-03** — Given origin equals destination, when search is submitted, then the API returns `400 VALIDATION_ERROR`.
- **AC-UC-01-04** — Given no matching schedules, when results load, then a friendly empty state appears and `Book` is not offered.

## UC-02 — Train detail and availability

- **AC-UC-02-01** — Given a schedule id, when detail is requested, then snapshot train name, route, times, fare and fresh counters are returned.
- **AC-UC-02-02** — Given an unknown or deactivated schedule id, when detail is requested, then `404 NOT_FOUND` is returned.
- **AC-UC-02-03** — Given a hold expired since the last search, when availability is requested, then the released seats are reflected (no cached value).

## UC-03 — Language toggle

- **AC-UC-03-01** — Given English labels, when the visitor switches to Bengali, then visible labels change to Bengali while amounts stay in BDT and dates in Asia/Dhaka.
- **AC-UC-03-02** — Given a missing Bengali key, when the screen renders, then English text is shown and no error appears.

## UC-04 — Register

- **AC-UC-04-01** — Given valid name/email/password, when registration completes, then a `user` record exists with `role = Passenger`, `isActive = true`, and a session cookie is issued.
- **AC-UC-04-02** — Given a duplicate email or weak password, when registration is submitted, then neutral field errors are shown and no account is created.
- **AC-UC-04-03** — Given an error response, when displayed, then it does not reveal whether the email already exists.

## UC-05 — Log in

- **AC-UC-05-01** — Given an active account, when credentials are correct, then a `session` record is stored in MongoDB and the browser receives the cookie.
- **AC-UC-05-02** — Given wrong credentials, when login is attempted, then a generic error is shown.
- **AC-UC-05-03** — Given `isActive = false`, when login is attempted, then access is denied and no usable session is created.

## UC-06 — Log out

- **AC-UC-06-01** — Given an active session, when logout is clicked, then the session is invalidated and the next protected API call returns `401 UNAUTHENTICATED`.

## UC-07 — Simulated password reset

- **AC-UC-07-01** — Given any email, when reset is requested, then the same neutral confirmation is shown and a `PASSWORD_RESET` notification entry is written.
- **AC-UC-07-02** — Given the flow completes, when logs are checked, then no real email or SMS was sent.

## UC-08 — Choose tickets and total

- **AC-UC-08-01** — Given fare 450 BDT, when quantity is 2, then the displayed total is 900 BDT before any server call.
- **AC-UC-08-02** — Given only 1 seat available, when quantity is 2, then `Book` is disabled and an inline "not enough seats" message appears.

## UC-09 — Traveller details

- **AC-UC-09-01** — Given quantity 2, when two valid travellers (name, age 1–120, gender enum, optional ID) are submitted, then validation passes.
- **AC-UC-09-02** — Given traveller count not equal to quantity, or an invalid age/gender, when hold is requested, then `400 VALIDATION_ERROR` with field details is returned.

## UC-10 — Create seat hold (critical)

- **AC-UC-10-01** — Given capacity 100, `held=3`, `sold=40`, when a hold for 2 seats succeeds, then `held` becomes 5 and exactly one `HELD` booking exists.
- **AC-UC-10-02** — Given the booking insert fails after the counter update, when the transaction ends, then the counter is unchanged (rollback).
- **AC-UC-10-03** — Given only 1 seat available, when a hold for 2 is requested, then `409 INSUFFICIENT_SEATS` is returned and no counter or booking changes.
- **AC-UC-10-04** — Given the same `Idempotency-Key` is sent twice, when both requests complete, then only one hold exists and the second response has `X-Idempotent-Replay: true`.
- **AC-UC-10-05** — Given a visitor (no session), when hold is requested, then `401` is returned; given a staff-only route misuse, then `403`.
- **AC-UC-10-06** — Given a schedule fare is later edited, when the booking is inspected, then `farePerTicketBDT` and `totalBDT` still equal the values at hold time.
- **AC-UC-10-07** — Given `holdMinutes = 10`, when the hold is created, then `expiresAt` is approximately 10 minutes after creation.

## UC-11 — Pay via sandbox

- **AC-UC-11-01** — Given a live hold, when the hold response is received, then it contains a sandbox `gatewayPageUrl` and the payment screen states no real money moves.
- **AC-UC-11-02** — Given the sandbox page, when test credentials are used, then a result is returned to the browser and an IPN is sent to the API.
- **AC-UC-11-03** — Given the browser closes before returning, when IPN arrives, then the booking can still be confirmed (see UC-13).

## UC-12 — Confirm after browser return

- **AC-UC-12-01** — Given a live `HELD` booking and a verified success result with matching amount, when confirm is called, then payment becomes `SUCCESS`, seats move `held→sold`, booking becomes `CONFIRMED`, and a unique PNR is returned.
- **AC-UC-12-02** — Given the booking is already `CONFIRMED`, when confirm is called with the same key, then the same PNR is returned and no second seat/payment change occurs.
- **AC-UC-12-03** — Given the posted amount differs from `totalBDT`, when confirm is called, then `422 PAYMENT_FAILED` is returned and seats remain held.
- **AC-UC-12-04** — Given an invalid `valId`, when confirm is called, then `422` is returned and no payment `SUCCESS` record is created.
- **AC-UC-12-05** — Given the hold has expired, when confirm is called, then `409 HOLD_EXPIRED` and no confirmation occurs.
- **AC-UC-12-06** — Given confirmation succeeds, when records are checked, then notification and audit entries exist and the payment environment is `sandbox`.

## UC-13 — IPN

- **AC-UC-13-01** — Given a valid signed IPN for a successful sandbox payment, when `POST /payments/ipn` is called, then the booking is confirmed exactly as in UC-12 and the endpoint returns `200 {received:true}`.
- **AC-UC-13-02** — Given an invalid signature/hash, when IPN is called, then `401 INVALID_SIGNATURE` is returned and no data changes.
- **AC-UC-13-03** — Given the same IPN is delivered twice, when both calls complete, then only one confirmation exists and both return `200`.
- **AC-UC-13-04** — Given an IPN reporting failure, when processed, then a `FAILED` payment record is written and the booking stays `HELD` until expiry.
- **AC-UC-13-05** — Given no session cookie, when IPN is called, then it is accepted based on provider verification alone.

## UC-14 — Lazy expiry

- **AC-UC-14-01** — Given a `HELD` booking with `expiresAt < now`, when any search/hold/confirm action starts, then the booking becomes `EXPIRED`, `expiresAt` is cleared, and `held` decreases by its quantity.
- **AC-UC-14-02** — Given expired holds and a new hold request, when the request is processed, then expiry runs before the seat check, so released seats can be reused.
- **AC-UC-14-03** — Given no background worker, when no user acts for an hour, then no automatic cleanup runs; seats release on the next action.
- **AC-UC-14-04** — Given a booking is `EXPIRED`, when payment confirmation is attempted, then `409 HOLD_EXPIRED` is returned.

## UC-15 — Payment failure and retry

- **AC-UC-15-01** — Given verification fails, when the failure path runs, then a `FAILED` payment record exists and seat counters are unchanged.
- **AC-UC-15-02** — Given the hold is still live, when the passenger retries with the same key and a valid result, then confirmation succeeds once.
- **AC-UC-15-03** — Given the hold expired after failure, when retry is attempted, then `409 HOLD_EXPIRED` and a new booking is required.

## UC-16 — My tickets

- **AC-UC-16-01** — Given a logged-in passenger with 3 bookings, when My tickets is opened, then exactly those 3 bookings are listed, newest first.
- **AC-UC-16-02** — Given more than 20 bookings, when page 2 is requested with `limit=20`, then the correct slice and `meta` counts are returned.
- **AC-UC-16-03** — Given another user's booking id, when detail is requested, then `403 FORBIDDEN`.

## UC-17 — Ticket view/print

- **AC-UC-17-01** — Given a `CONFIRMED` booking, when ticket is requested, then reference, route, times, travellers and total are shown.
- **AC-UC-17-02** — Given the ticket renders, when printed, then the notice "Simulated — not valid for travel" is visible.
- **AC-UC-17-03** — Given a `HELD` or `EXPIRED` booking, when ticket is requested, then `404`/`409` and no printable ticket is shown.

## UC-18 — Resume after session expiry

- **AC-UC-18-01** — Given a 401 during booking, when the user logs in again, then search and traveller entries are preserved and the original request can be retried with the same idempotency key.
- **AC-UC-18-02** — Given the hold expired while logging in, when retry occurs, then an expiry message is shown and a fresh booking is started.

## UC-19 — Create train

- **AC-UC-19-01** — Given valid train fields, when an Operator submits, then a train with `isActive=true` is created and audit `TRAIN_CREATED` is written.
- **AC-UC-19-02** — Given a duplicate `trainNumber`, when submitted, then `409 CONFLICT`.
- **AC-UC-19-03** — Given a Passenger session, when submitted, then `403 FORBIDDEN`.

## UC-20 — Edit/deactivate train

- **AC-UC-20-01** — Given a train with schedules, when its fare is edited, then all schedule snapshots update in the same transaction.
- **AC-UC-20-02** — Given a train is deactivated, when search runs, then its schedules no longer appear.
- **AC-UC-20-03** — Given confirmed bookings exist, when a train is edited, then those bookings keep their original fare snapshot.

## UC-21 — Create schedule

- **AC-UC-21-01** — Given a train and a date within 60 days, when a schedule is created with capacity 100, then snapshot fields match the train and `held=sold=0`.
- **AC-UC-21-02** — Given capacity 101, when submitted, then `400 VALIDATION_ERROR`.
- **AC-UC-21-03** — Given a schedule already exists for that train/date, when submitted, then `409 CONFLICT`.

## UC-22 — Edit/deactivate schedule

- **AC-UC-22-01** — Given capacity 80 and `sold=20`, when capacity is changed to 90, then the update succeeds.
- **AC-UC-22-02** — Given `held+sold = 60`, when capacity is set to 50, then `400 VALIDATION_ERROR` and confirmed bookings stay valid.
- **AC-UC-22-03** — Given a deactivation, when search runs, then the schedule is absent and an audit entry exists.

## UC-23 — Staff booking list

- **AC-UC-23-01** — Given staff session and filters `status=CONFIRMED`, `trainId`, `travelDate`, when list is requested, then only matching bookings with pagination metadata are returned.
- **AC-UC-23-02** — Given a Passenger session, when staff list is requested, then `403 FORBIDDEN`.

## UC-24 — Dashboard

- **AC-UC-24-01** — Given bookings in all three states, when dashboard is requested, then counts and simulated payment total are returned.
- **AC-UC-24-02** — Given occupancy data, when dashboard loads, then each train/date shows `sold` against `capacity`.

## UC-25 — Manage users

- **AC-UC-25-01** — Given an Admin session, when a user's role changes to Operator, then the next request uses the new role from MongoDB.
- **AC-UC-25-02** — Given a non-Admin session, when user management is attempted, then `403 FORBIDDEN`.
- **AC-UC-25-03** — Given a deactivated user with a live hold, when deactivation completes, then that hold is expired and its seats released.
- **AC-UC-25-04** — Given any role change, when audit is checked, then an `ROLE_CHANGED` entry exists with actor and target.

## UC-26 — Audit log

- **AC-UC-26-01** — Given staff actions occurred, when Admin opens audit, then entries appear newest first with actor, action, target and time.
- **AC-UC-26-02** — Given an entry exists, when any API call attempts update/delete, then no such endpoint exists and the record is unchanged.

## UC-27 — Configuration

- **AC-UC-27-01** — Given Admin changes `holdMinutes` to 15, when a new hold is created, then `expiresAt` is about 15 minutes later and public config reflects 15.
- **AC-UC-27-02** — Given a string is posted to a numeric key, when config is updated, then `400 VALIDATION_ERROR`.
- **AC-UC-27-03** — Given a non-Admin session, when config update is attempted, then `403 FORBIDDEN`.

## UC-28 — RBAC and ownership

- **AC-UC-28-01** — Given a valid session with the required role, when a protected route is called, then the service executes.
- **AC-UC-28-02** — Given no/invalid cookie, when a protected route is called, then `401 UNAUTHENTICATED`.
- **AC-UC-28-03** — Given a Passenger calls an Operator/Admin route, then `403 FORBIDDEN`.
- **AC-UC-28-04** — Given a Passenger guesses another PNR, then `403 FORBIDDEN`; role/ownership is decided only by the server.

## UC-29 — Notifications and audit

- **AC-UC-29-01** — Given a booking is confirmed, when the transaction commits, then a `BOOKING_CONFIRMED` notification exists.
- **AC-UC-29-02** — Given any simulated notification, when logs are checked, then no real email/SMS was sent.
- **AC-UC-29-03** — Given a notification write fails, when booking confirmation runs, then the booking still succeeds and the failure is logged.
- **AC-UC-29-04** — Given a staff change whose audit write fails, when the transaction ends, then the staff change is rolled back.

## UC-30 — Idempotency and duplicates

- **AC-UC-30-01** — Given two hold requests with the same key arrive sequentially, when both finish, then `held` increased once and one booking exists.
- **AC-UC-30-02** — Given two hold requests with the same key arrive concurrently for the last seat, when both finish, then only one succeeds and no oversell occurs.
- **AC-UC-30-03** — Given two confirm requests with the same key, when both finish, then one payment and one PNR exist.
- **AC-UC-30-04** — Given a request without `Idempotency-Key`, when hold/confirm is called, then `400 VALIDATION_ERROR`.

---

## Non-functional acceptance criteria

- **AC-NF-01 (Security)** — Given any request, when it travels between browser and API, then HTTPS is used; session cookie is HTTP-only, secure and same-site; no password, card data or full ID number appears in logs or API responses.
- **AC-NF-02 (Business rule guard)** — Given the shipped UI, when scanned, then no cancellation, refund, amendment, waitlist, seat number or seat class control exists.
- **AC-NF-03 (Payment safety)** — Given any payment record, when inspected, then `provider = SSLCOMMERZ` and `environment = sandbox`; no real money moves.
- **AC-NF-04 (Accessibility)** — Given a keyboard-only user, when completing search→book→ticket, then all controls are reachable, focus is visible, fields are labelled, and contrast meets WCAG 2.1 AA basics.
- **AC-NF-05 (Performance target)** — Given demo seed data (≤ a few hundred schedules), when search or hold is called, then the response completes within 2 seconds on the chosen hosting; this is a target, not a commitment, and must be measured.
- **AC-NF-06 (Reliability)** — Given a transient MongoDB write conflict during hold/confirm/expiry, when the service retries a small number of times, then either the full transaction commits or none of it does.
- **AC-NF-07 (Traceability)** — Given a staff/admin change, when audit is queried, then an append-only entry identifies actor, role, action, target and time.
- **AC-NF-08 (Time and money)** — Given any displayed date/time or amount, when checked, then dates/times are Asia/Dhaka and amounts are integer BDT.

## Approval

These criteria are proposed. Tool-specific test code is intentionally deferred (`TS-057`); the criteria themselves are tool-neutral and independently verifiable.
