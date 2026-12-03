# MongoDB Database Design — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Status | Approved by product owner on 2026-11-28 |
| Sources | `docs/PROJECT-SCOPE.md`, `docs/BUSINESS-RULES-AND-MODELS.md`, `docs/TECH-STACK.md`, `docs/architecture/` (all approved sections) |
| Database | MongoDB Atlas |
| Auth | Better Auth (MongoDB adapter) |

## 1. What this design must support

A passenger searches trains by origin, destination and date; holds seats for 10 minutes; pays in SSLCOMMERZ **sandbox**; receives a printed-style simulated ticket. Operators manage trains and schedules; Admins manage users and audit records.

Key approved rules that shape the database:

- Max **100 seats** per schedule; **no seat numbers or classes**.
- `available = capacity − held − sold`.
- Booking states: `HELD → CONFIRMED` or `HELD → EXPIRED`.
- Fare is copied into the booking when it starts.
- No cancellation, refund, waitlist, real email/SMS, or official railway API.
- Hold expiry is **lazy** — checked on the next search or payment action.
- Role metadata lives in the Better Auth user record and is enforced server-side only.

## 2. Confirmed technology decisions (not reopened)

| Decision | Status |
| --- | --- |
| MongoDB Atlas | Confirmed |
| Better Auth with MongoDB adapter | Confirmed |
| Separate client and server projects | Confirmed |
| shadcn/ui frontend | Confirmed |
| SSLCOMMERZ sandbox only | Confirmed |

## 3. Collection groups

```mermaid
flowchart TD
    subgraph Auth["Better Auth-managed - DO NOT REDESIGN"]
        USERS[("user")]
        SESSIONS[("session")]
        ACCOUNTS[("account")]
        VERIFY[("verification")]
    end

    subgraph App["Application-managed"]
        TRAINS[("trains")]
        SCHEDULES[("schedules")]
        BOOKINGS[("bookings<br/>travellers embedded")]
        PAYMENTS[("payments")]
        NOTIFICATIONS[("notifications")]
        AUDIT[("audit_logs")]
        CONFIG[("app_config")]
    end

    USERS --> BOOKINGS
    USERS --> AUDIT
    USERS --> NOTIFICATIONS
    TRAINS --> SCHEDULES
    SCHEDULES --> BOOKINGS
    BOOKINGS --> PAYMENTS
    BOOKINGS --> NOTIFICATIONS
```

## 4. Collection summary

| Collection | Managed by | Purpose |
| --- | --- | --- |
| `user`, `session`, `account`, `verification` | **Better Auth** | Login, sessions, credentials, reset tokens |
| `trains` | Application | Reusable train definition: number, route text, times, fare |
| `schedules` | Application | One date's trip with seat counters and a search snapshot |
| `bookings` | Application | Purchase: status, quantity, fare snapshot, embedded travellers |
| `payments` | Application | SSLCOMMERZ sandbox result per booking |
| `notifications` | Application | Simulated notification entries (no real delivery) |
| `audit_logs` | Application | Append-only record of staff/admin actions |
| `app_config` | Application | Simple settings such as hold duration |

## 5. Entities deliberately NOT created as collections

| Entity you listed | Decision | Why |
| --- | --- | --- |
| Coaches, Seats, Seat reservations | **No separate collection** | Approved scope has no seat numbers/classes. Seats are counters; a temporary reservation is a `HELD` booking plus `held` counter. |
| Refunds | **No collection** | Out of scope (BR-7). No refund status, endpoint, or history. |
| Reviews / feedback | **No collection now** | Not approved. You said we may add it in the future. |
| Stations, Routes, route stops | **No collections** | Approved model uses origin/destination text. No per-segment inventory exists. |
| Passengers | **Embedded** in `bookings.travellers` | Travellers are only used inside one booking; no reuse needed. |
| Fare information | **Fields**, not a collection | One fare per train; copied into schedule and booking snapshots. |
| Trips | **Same as `schedules`** | A schedule *is* the trip on a date. |

## 6. Design principles

1. **One authoritative seat counter.** The `schedules` document is the only place that decides availability.
2. **Atomic check-and-change.** Never read seats then write; use one conditional update (see `TRANSACTION-WORKFLOWS.md`).
3. **Embedded travellers, referenced other data.** Small lists live inside the booking; trains, schedules and users are referenced by id.
4. **Denormalised search snapshot.** Each schedule carries a small copy of train name, route text, times and fare so search needs one collection. The `trains` document remains authoritative; Catalog Service updates snapshots when a train changes.
5. **No cache for availability.** Stale seat counts would cause double-booking.
6. **Append-only audit.** Audit records are never updated or deleted by the application.
7. **Server-side roles only.** `user.role` is authoritative in MongoDB; the browser never decides permissions.

## 7. Data types and formats

| Concept | Format |
| --- | --- |
| Ids | MongoDB `ObjectId` |
| Money | Integer BDT (taka), no decimals needed in MVP |
| Travel date | String `YYYY-MM-DD` in Asia/Dhaka |
| Times | String `HH:mm` in Asia/Dhaka |
| Timestamps | UTC ISO date strings from the server |
| Reference (PNR) | Short uppercase string, unique |
| Status | Uppercase enum strings |

## 8. Related documents

- `COLLECTION-SCHEMAS.md` — fields, examples, validation, indexes per collection
- `DATABASE-RELATIONSHIPS.md` — relationship diagram and access patterns
- `INDEXING-STRATEGY.md` — indexes and why they exist
- `TRANSACTION-WORKFLOWS.md` — hold, confirm, expiry, payment flows and concurrency

## Approval

This design is approved by the product owner on 2026-11-28. Snapshot denormalisation, embedded travellers and collection omissions are accepted.
