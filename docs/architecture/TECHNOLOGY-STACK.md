# Technology Stack

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Status | Mixed — Approved items come from `docs/TECH-STACK.md`; Proposed items await your approval |

## 1. Stack at a glance

```mermaid
flowchart TD
    subgraph Browser["Passenger / staff browser"]
        UI["Next.js screens<br/>Tailwind styling<br/>Better Auth login"]
    end

    subgraph Server["Vercel"]
        API["Express + TypeScript<br/>modular monolith"]
    end

    subgraph Data["MongoDB Atlas"]
        DB[("Collections:<br/>trains, schedules, bookings,<br/>payments, sessions, audit")]
    end

    PAY["SSLCOMMERZ sandbox"]

    UI -- "HTTPS JSON" --> API
    UI -- "session stored/read" --> DB
    API --> DB
    UI --> PAY
```

## 2. Decisions

| Area | Decision | Status | Why (simple reason) |
| --- | --- | --- | --- |
| App structure | Two separate apps: website + API | **Approved** | You asked for this; can be revisited later |
| Frontend framework | Next.js + React + TypeScript | **Approved** | You chose it |
| Backend | Node.js + Express + TypeScript | **Approved** | You chose it |
| API style | REST over HTTPS, JSON bodies | Proposed | Simple, standard, easy to test |
| Database | MongoDB Atlas free tier | **Approved** | You chose it; supports transactions |
| Query/schema layer | Mongoose | Proposed | Schemas match our domain models; atomic `$inc` still available |
| Authentication | Better Auth in Next.js | **Approved** | You chose it |
| Session check | Express reads Better Auth sessions from MongoDB | **Approved** | You chose it |
| Role control | Server-side RBAC for Passenger/Operator/Admin; authoritative role in Better Auth user record in MongoDB | **Approved** | Role metadata is server-side only; browser never decides roles |
| Styling | shadcn UI built on Tailwind CSS | **Approved** | Matches green/white design and provides accessible components |
| Validation | Zod, shared client/server | **Approved 2026-12-01** | Previously deferred; one set of rules avoids gaps |
| Testing | Vitest + Supertest + Playwright + React Testing Library | **Approved 2026-12-01** | Deferred earlier; now covers rules, API, components and real clicks |
| Payments | SSLCOMMERZ sandbox only | **Approved and fixed** | Do not suggest replacing it |
| Payment verification | Open decision | **Open** | You said we will set this later |
| Notifications | Simulated log entries only | **Approved scope** | Real email/SMS out of scope |
| Background jobs | None; lazy hold expiry | **Approved by you** | Keeps infrastructure minimal |
| Caching | No application cache in MVP | Proposed | Avoid stale seat counts |
| Hosting | Vercel for both apps | **Approved assumption** | Simple Git-based deployment |
| CI/CD | Vercel Git integration + GitHub Actions for tests | Proposed | Deploy on push; test before merge |
| Monitoring | Vercel logs + structured JSON + audit collection | Proposed | No extra vendor for MVP |

## 3. What "Proposed" means

Proposed items are recommendations, not decisions. They become Accepted only after you approve them. The architecture documents describe them as the intended design, but implementation should not treat them as final until approved.

## 4. Tools we deliberately avoid in MVP

| Tool/service | Why not now |
| --- | --- |
| Redis / cache service | Seat numbers must never be stale; adds infrastructure |
| Queue (BullMQ, SQS) | No workers needed with lazy expiry |
| External error tracking (Sentry) | Vercel logs are enough for a portfolio demo |
| Second payment provider | Forbidden by your rule |
| Microservice framework | Complexity not justified at our scale |

## Approval

New items in this table need your approval before being marked Accepted.
