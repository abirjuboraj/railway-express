# Database Relationships and Access Patterns

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Status | Approved by product owner on 2026-11-28 |

## 1. Relationship diagram (ER-style)

```mermaid
erDiagram
    USER ||--o{ SESSION : "has"
    USER ||--o{ ACCOUNT : "authenticates with"
    USER ||--o{ BOOKING : "places"
    USER ||--o{ NOTIFICATION : "receives"
    USER ||--o{ AUDIT_LOG : "acts in"
    TRAIN ||--o{ SCHEDULE : "runs on dates"
    SCHEDULE ||--o{ BOOKING : "is booked for"
    BOOKING ||--o| PAYMENT : "has result"
    BOOKING ||--o{ NOTIFICATION : "generates"
    APP_CONFIG ||--o| SYSTEM : "configures"

    USER {
        ObjectId _id PK
        string email UK
        string role
        boolean isActive
    }
    SESSION {
        ObjectId _id PK
        string token UK
        ObjectId userId FK
        date expiresAt
    }
    ACCOUNT {
        ObjectId _id PK
        ObjectId userId FK
        string providerId
    }
    TRAIN {
        ObjectId _id PK
        string trainNumber UK
        string origin
        string destination
        number fareBDT
    }
    SCHEDULE {
        ObjectId _id PK
        ObjectId trainId FK
        string travelDate
        number capacity
        number held
        number sold
        object snapshot
    }
    BOOKING {
        ObjectId _id PK
        ObjectId userId FK
        ObjectId scheduleId FK
        string status
        number quantity
        array travellers
        string reference UK
        date expiresAt
    }
    PAYMENT {
        ObjectId _id PK
        ObjectId bookingId FK
        string status
        string transactionId UK
    }
    NOTIFICATION {
        ObjectId _id PK
        ObjectId userId FK
        string type
    }
    AUDIT_LOG {
        ObjectId _id PK
        ObjectId actorUserId FK
        string action
        date createdAt
    }
    APP_CONFIG {
        ObjectId _id PK
        string key UK
        mixed value
    }
```

**Reading the diagram:** `||--o{` means "one to many". One user can have many bookings; one schedule can have many bookings; one booking has at most one payment.

## 2. Ownership of relationships

| Relationship | Owner | Rule |
| --- | --- | --- |
| `user → session/account/verification` | **Better Auth** | Application only reads; never writes directly |
| `train → schedules` | Catalog Service | Schedule stores `trainId` and a snapshot |
| `schedule → bookings` | Booking Service | Booking stores `scheduleId`; schedule stores counters |
| `booking → payment` | Payment Service | Payment stores `bookingId`; booking stores optional `paymentId` |
| `booking → travellers` | Booking Service | Embedded array, not a reference |
| `user → bookings` | Booking Service | Ownership check on every passenger read |
| `user → audit_logs` | Notification & Audit | Append-only |

## 3. Access patterns

| Screen / action | Collections touched | Query shape (described, not code) |
| --- | --- | --- |
| Search trains | `schedules` only | Match `snapshot.origin`, `snapshot.destination`, `travelDate`, `isActive = true`; sort by departure/fare |
| Train detail | `schedules` (and optional `trains`) | Find by schedule id; show snapshot and availability |
| Register / login | Better Auth collections | Better Auth handles it |
| Protected API request | `session` → `user` | Read session by token, check expiry, read `isActive` and `role` |
| Create hold | `schedules` + `bookings` | Lazy-expire old holds; atomic counter update; insert HELD booking |
| Confirm payment | `bookings` + `payments` + `schedules` | Check hold live; insert payment; move held→sold; set PNR |
| My tickets | `bookings` | Filter by `userId`, sort by `createdAt` descending |
| Operator booking list | `bookings` + `schedules` | Filter by schedule/travel date/status via `scheduleId` or snapshot fields |
| Lazy expiry | `bookings` → `schedules` | Find `HELD` with `expiresAt` before now; mark EXPIRED; reduce `held` |
| Admin audit | `audit_logs` | Sort by `createdAt` descending; filter by actor or target |
| Settings | `app_config` | Read by `key` |

## 4. Why search does not read `trains`

Search is our most common read. If every search had to join `schedules` to `trains`, it would be slower and more complex. We therefore keep a small `snapshot` inside each schedule (train number, name, route text, times, fare). The `trains` collection remains the authoritative definition; Catalog Service updates snapshots whenever a train is edited.

**Trade-off:** duplicated train fields can become stale if an Operator changes a train without updating schedules. The Catalog Service must update both in one transaction. We accept this to keep search fast and simple.

## 5. Data that is intentionally NOT a relationship

| Item | Reason |
| --- | --- |
| Passengers collection | Travellers are embedded in the booking; no reuse needed |
| Seat documents | Counters replace seats; no seat numbers in scope |
| Refunds | Out of scope |
| Reviews | Future feature, not in MVP |
| Stations / routes | Origin and destination are text fields |

## Approval

Relationships and denormalisation are approved. Better Auth relationships are fixed by Better Auth and are not ours to change.
