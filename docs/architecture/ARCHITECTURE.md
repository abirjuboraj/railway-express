# System Architecture — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Status | **Proposed** — new decisions await approval; inherited decisions are already approved |
| Sources | `docs/PROJECT-SCOPE.md`, `docs/TECH-STACK.md`, `docs/BUSINESS-RULES-AND-MODELS.md`, `docs/design/DESIGN-DIRECTION.md`, `docs/design/USER-FLOW.md` |
| Related | `C4-DIAGRAMS.md`, `ARCHITECTURE-TRADEOFFS.md`, `TECHNOLOGY-STACK.md`, `MODULE-BOUNDARIES.md`, `DATABASE-AND-CACHING.md`, `AUTHENTICATION-AND-SECURITY.md`, `PAYMENT-AND-NOTIFICATIONS.md`, `BACKGROUND-PROCESSING.md`, `LOGGING-AND-MONITORING.md`, `SCALABILITY-AND-DEPLOYMENT.md`, `decisions/` |

## 1. What we are designing

A website where a passenger searches trains, holds seats for 10 minutes, pays through **SSLCOMMERZ sandbox**, and receives a simulated ticket. Operators manage trains and schedules; Admins manage accounts and audit records. There is no official railway API, no real money, no cancellation/refund/waitlist, and no seat numbers.

## 2. Simple words for the technical terms

| Term | Meaning here |
| --- | --- |
| **Modular monolith** | One backend application, but split into clearly separated parts (modules) that do not reach into each other's data. |
| **Microservice** | A separate small application for each job. More flexible, but much harder to run. |
| **Container** | A deployable piece, like the website, the API, or the database. |
| **Transaction** | A group of database changes that either all succeed or all fail together. |
| **Idempotency** | Pressing "Pay" twice must not create two bookings. |
| **IPN** | Instant Payment Notification — a server-to-server message from SSLCOMMERZ. |
| **Cache** | A temporary copy of data to make reads faster. We avoid it for seat counts because stale numbers cause double-booking. |

## 3. Architecture at a glance

```mermaid
flowchart TD
    subgraph Users
        P["Passenger"]
        O["Operator / Admin"]
    end

    subgraph OurSystem["Our system"]
        W["Next.js website<br/>search, booking, staff screens"]
        A["Express API<br/>modular monolith"]
        DB[("MongoDB Atlas<br/>catalog, bookings, payments,<br/>sessions, audit")]
    end

    Ext["SSLCOMMERZ sandbox<br/>external payment page"]

    P --> W
    O --> W
    W -- "HTTPS JSON" --> A
    A --> DB
    W --> Ext
    Ext -- "returns result to browser" --> W
```

## 4. Recommendations for the nine areas

| # | Area | Recommendation | Status |
| --- | --- | --- | --- |
| 1 | Application architecture | **Modular monolith** backend, with two separate apps (website + API) as already approved | Monolith accepted by instruction; separation approved earlier |
| 2 | Frontend & backend | Next.js (approved) + Express/TypeScript (approved); shadcn UI on Tailwind (approved), Zod (approved), Vitest + Supertest + Playwright + React Testing Library (approved 2026-12-01) | Approved |
| 3 | Module boundaries | HTTP → Services → Repositories; Booking orchestrates Catalog, Payment, Notification, Data | Proposed |
| 4 | Database & caching | MongoDB Atlas (approved); Mongoose schemas + atomic counters; **no application cache** in MVP | Mongoose/no-cache proposed |
| 5 | Auth & security | Better Auth in Next.js (approved); Express reads sessions from MongoDB (approved); role metadata server-side only (approved) | Proposed details |
| 6 | Payment & notifications | SSLCOMMERZ sandbox (approved); idempotency key; simulated notifications; IPN + redirect verification approved 2026-12-01 | Approved direction |
| 7 | Background processing | **No workers or queues**; lazy expiry on next action (you approved this) | Accepted |
| 8 | Logging & monitoring | Vercel logs + structured JSON logs + audit collection; no new monitoring vendor in MVP | Proposed |
| 9 | Scalability & deployment | Vercel for both apps; Express via serverless wrapper; Atlas free tier; Git-based CI | Proposed details |

Full reasoning is in `ARCHITECTURE-TRADEOFFS.md`. C4 diagrams are in `C4-DIAGRAMS.md`. Every significant decision has an ADR in `decisions/`.

## 5. Inherited decisions (not reopened)

- Two separate applications: website and ticket-office backend.
- Next.js for frontend; Node.js + Express + TypeScript for backend.
- MongoDB Atlas free tier; transactions needed for seat safety.
- Better Auth in Next.js; Express checks sessions in MongoDB.
- SSLCOMMERZ **sandbox only** — no other provider will be suggested.
- Vercel assumed for hosting both apps.
- 100 seats per schedule, seat counters, `HELD → CONFIRMED / EXPIRED`, no seat classes, no cancellation/refund/waitlist.
- Bengali + English, light theme, green/white original branding, WCAG AA basics.
- shadcn UI on Tailwind CSS for interface components.
- Role metadata is authoritative in the Better Auth user record in MongoDB and managed server-side only.

## 6. Open decisions (not invented)

1. ~~**Payment verification method** — resolved: IPN + redirect validation approved 2026-12-01 (ADR-008). API contract in `docs/api/`.~~
2. ~~**Validation tool** — Zod approved 2026-12-01 (ADR-011).~~
3. ~~**Testing tools** — Vitest + Supertest + Playwright + React Testing Library approved 2026-12-01 (ADR-012).~~
4. ~~**UI styling approach** — resolved: shadcn UI on Tailwind CSS is approved (ADR-010).~~

## 7. Approval

This document is a proposal. Mark it Accepted only after you approve the new decisions listed above.
