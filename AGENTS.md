# AGENTS.md — Central Project Instructions

## Project
- Railway Ticket Booking System for Bangladesh: a learning/portfolio demo, **not** a live real-money service.
- Approved stack: **Next.js** web app + **Express/TypeScript** API (separate apps), **MongoDB Atlas**, **Better Auth** in the web app, **shadcn/ui + Tailwind**, **Framer Motion** for the single hero animation, **Zod**, **Vitest + Supertest + Playwright + React Testing Library**, **Vercel assumed**, **SSLCOMMERZ sandbox only**.
- Repo has one Git root. `docs/` holds approved planning; `server/` is a partially built Express app with express, mongodb, dotenv, TypeScript and tsx, a verified Atlas connection via `server/.env`, and a Better Auth session module (`session.model/service/middleware/controller/routes`) that protects `GET /api/v1/trains` and exposes `GET /api/v1/session`. Both apps use `DB_NAME=railway-express` and the same `BETTER_AUTH_SECRET`; Better Auth signs the session cookie as `token.signature`, so Express verifies the HMAC before looking up the token; `client/railway-express/` is the Next.js app with premium homepage sections, a CC BY-SA 4.0 Bangladesh train photo whose visible credit must be preserved, and Better Auth sign-up/sign-in config using `lib/auth.ts`, `lib/auth-client.ts`, `/api/auth/[...all]`, `/signup`, and `/signin`. The navbar has one animated user dropdown (Dashboard, Update profile, Sign out). The Update profile page saves phone, age, gender and ID number through Better Auth `updateUser`; the booking form prefills Traveller 1 and contact info from those saved fields. Homepage search and the navbar **Find Trains** link submit to `/search` with URL query params and prefill the same shadcn form; with no query params `/search` lists all active trains from all routes via `GET /api/v1/search/trains`, and with `from`/`to` it lists public route results. Each result links to `/booking` preserving the search. Booking form saves through `POST /api/v1/bookings` with `Idempotency-Key`; new bookings are `HELD` with a temporary 30-second expiry for quick testing (product owner request, 2026-12-05), replacing the approved 10-minute value only for now. Book now saves the booking and redirects to `/payment?bookingId=...`; the payment review page calls `POST /api/v1/payments/init` with the saved booking and redirects to the SSLCOMMERZ sandbox GatewayPageURL. SSLCOMMERZ `success_url` points to the backend `GET|POST /api/v1/payments/success`; the backend extracts `val_id`, `tran_id`, `amount` and `status`, calls SSLCOMMERZ `validate()`, checks the provider transaction ID, validation ID, currency and amount against the saved booking, then sets the booking to `CONFIRMED` and creates a `payments` record with status `SUCCESS` and stores SSLCOMMERZ `bank_tran_id` as the payment `transactionId` (while `merchantTranId` keeps the booking-linked `tran_id`) before redirecting to `/payment/success?bookingId=...&bank_tran_id=...`; the success page shows that distinct bank transaction ID. The booking stays `HELD` until validation succeeds, and a provider-validated payment is confirmed even if the temporary 30-second hold expired (product owner request, 2026-12-08). `/payment/fail` and `/payment/cancel` show booking summaries and sandbox-safe result messages. Server-side IPN confirmation is still not connected and remains the approved authoritative path. `GET /api/v1/payments` is Admin-only and feeds `/dashboard/transactions`. Guest clicks Select are gated to `/signin?callbackURL=<booking URL>`. `/dashboard` is the single role-based dashboard: Passenger, Operator and Admin layouts with different links; `/admin` was removed. `/dashboard/users` changes user roles through `lib/api.ts`; `/dashboard/trains` is the owner-scoped My trains table with functional update, details and deactivate actions. Backend has an admin module (`admin.model/service/controller/routes`) with `requireAuth + requireRole('Admin')` before data retrieval, and a train-create API `POST /api/v1/trains` with `requireAuth + requireRole('Admin','Operator')`; the admin Trains page saves trains through `lib/api.ts` using shadcn Input/Label/Select/Button. Client auth env values are in `client/.env` (git-ignored). No root `package.json`, root lockfile, or nested client Git repo. No CI config or verified test suite exists yet.
- If future code/config conflicts with approved docs, stop and ask. Do not silently pick one.

## Non-negotiables
- Never change an approved architectural decision without the product owner's permission.
- Never introduce an unselected framework, library, payment provider, or extra service.
- Keep business logic out of route handlers.
- Follow existing database and API documentation exactly.
- Do not add cancellation, refunds, amendments, waitlists, seat numbers/classes, intermediate-station routing, real payments, real email/SMS, or official railway data.
- Explain important changes in beginner-friendly language.
- Use shadcn/ui components for UI primitives whenever a suitable one exists; do not hand-roll equivalent buttons, inputs, dialogs, menus or cards. Tailwind utilities are fine for layout and one-off styling.
- Keep all frontend API calls in `client/railway-express/lib/api.ts`; do not scatter `fetch` calls across components.

## Structure and module boundaries
- Keep **two separate apps**: website (Next.js, Better Auth UI) and API (Express modular monolith). Website calls API over HTTPS JSON; both use the same MongoDB. Do not merge them into one app.
- Backend layering: **Routes → Services → Data Access**. Routes parse/validate, call one service and map errors; services own business rules; only Data Access touches collections.
- Backend modules: **Session & RBAC, Catalog, Search, Booking, Payment, Notification & Audit, Admin & Reporting**. Booking orchestrates Catalog/Payment/Notify; Payment never changes seats; Admin never books; Catalog never calls Booking.
- Frontend modules: Search UI, Booking UI, Better Auth UI, Staff UI, i18n, API client.
- Details: `docs/architecture/MODULE-BOUNDARIES.md`, `docs/architecture/C4-DIAGRAMS.md`.

## MongoDB and Better Auth conventions
- Better Auth owns `user`, `session`, `account`, `verification`. Application owns `trains`, `schedules`, `bookings`, `payments`, `notifications`, `audit_logs`, `app_config`.
- Seats are counters: `capacity`, `held`, `sold`; `available = capacity − held − sold`. Use atomic conditional updates and transactions for hold/confirm/expiry.
- No application cache, no TTL expiry index, no workers/cron/queues; expiry is lazy on the next action.
- Authoritative role/`isActive` lives in the Better Auth `user` record in MongoDB. Express reads session + role on every protected request; the browser never decides access.
- Details: `docs/database/`, `docs/architecture/AUTHENTICATION-AND-SECURITY.md`.

## API, validation, security and errors
- Base path `/api/v1`; contract source `docs/api/openAPI.yaml`. Keep route handlers thin.
- Use Zod validation at the boundary; standard success/list/error envelopes; stable error codes and `requestId`.
- `Idempotency-Key` is required on hold/confirm; replay returns the original response with `X-Idempotent-Replay: true`.
- Enforce RBAC (Passenger/Operator/Admin) and ownership server-side. HTTPS, HTTP-only secure same-site cookie, generic login errors, no secrets/card data/full ID numbers in logs or responses.
- Payment is SSLCOMMERZ **sandbox only**. IPN is authoritative; browser return is also validated. Verification stays outside the DB transaction. No refunds.
- Details: `docs/api/API_DESIGN.md`, `docs/architecture/PAYMENT-AND-NOTIFICATIONS.md`, ADR-008/011/014.

## Testing and code quality
- Approved tools only: Vitest, Supertest, Playwright, React Testing Library, dedicated MongoDB Atlas **test** database. No Jest, Cypress, k6, ZAP, in-memory MongoDB, or new libraries without approval.
- Tests use test data only, assert failure paths, and verify DB counters/statuses after concurrent operations. Scenario IDs are in `docs/testing/TEST-CASE-CATALOG.md`.
- Performance numbers in `AC-NF-05` are targets, not commitments. CI is **not** assumed — ADR-013 / `TS-061` is still a gate.
- After implementation, run the relevant typecheck/lint/tests/checks once scripts exist; until then record manual checks as evidence.

## Workflow
1. Read the relevant approved documentation before starting a task.
2. Select the highest-priority `Ready` task from `docs/execution/PROGRESS-TRACKER.md`; initially only `TS-001` is Ready.
3. Explain its objective, affected modules and approach in beginner-friendly language; **wait for approval**.
4. Implement only that task and its agreed subtasks. Only one task may be `In Progress`.
5. Run checks/tests, verify linked `AC-...`/`TC-...`, then update status and evidence.
6. Statuses: `Backlog`, `Ready`, `In Progress`, `In Review`, `Testing`, `Blocked`, `Done`.

## Naming and coding practices
- Use exact approved terms: collection/field names, role enum, booking/payment statuses, error codes, route paths and OpenAPI schema names.
- IDs: `TS-001`, `UC-01`, `AC-UC-01-01`, `EP-xx`, `FE-xx`, `TC-...`. Do not invent competing IDs.
- Dates are `YYYY-MM-DD`, times `HH:mm` in Asia/Dhaka; money is integer BDT.
- Services must not import HTTP request/response objects. Avoid circular imports. Keep external payment calls out of DB transactions.

## Documentation maintenance
- Preserve approved status lines and approval dates; do not rewrite approved decisions.
- Do not duplicate planning content — reference `docs/planning/`, `docs/execution/` and `docs/testing/`.
- `docs/design/USER-FLOW.md` is Draft and several architecture docs/ADRs are Proposed. ADR-004/009 lag behind the approved database pack; ADR-013 is open. Flag conflicts in `docs/planning/TRACEABILITY-MATRIX.md`; do not resolve silently.
- Update `PROGRESS-TRACKER.md` and traceability when work closes; update this file if verified repo state changes.
