# Indexing Strategy

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Status | Approved by product owner on 2026-11-28 |
| Rule | Index the **actual queries** we run. Every index speeds up reads but slows down writes — do not add extras "just in case". |

## 1. Simple words

- An **index** is like the index of a book: MongoDB can find documents without reading every page.
- A **compound index** covers several fields used together in one query.
- A **unique index** forbids duplicate values (for example, two bookings with the same reference).
- A **sparse index** only includes documents that have the field.
- A **partial index** only includes documents matching a condition (for example, only `HELD` bookings).

```mermaid
flowchart TD
    A["Query: search trains"] --> B["Filter origin + destination + date + active"]
    B --> C["Use schedules search compound index"]
    D["Query: My tickets"] --> E["Filter userId, sort by createdAt"]
    E --> F["Use bookings userId+createdAt index"]
    G["Query: expired holds"] --> H["Only HELD with old expiry"]
    H --> I["Use partial status+expiresAt index"]
```

## 2. Better Auth collections

Better Auth creates and manages its own indexes (unique email, unique session token, user id lookups, etc.). **Do not add, remove or change them.** We only rely on them.

## 3. `trains`

| Index | Type | Purpose |
| --- | --- | --- |
| `trainNumber` | Unique | Prevent two trains with same number |
| `{ origin: 1, destination: 1, isActive: 1 }` | Compound | Catalog filters and admin lists |

No index on `fareBDT` alone — we do not sort by fare on this collection; search uses the schedule snapshot.

## 4. `schedules`

| Index | Type | Purpose |
| --- | --- | --- |
| `{ trainId: 1, travelDate: 1 }` | Unique compound | One run per train per date; fast catalog lookup |
| `{ "snapshot.origin": 1, "snapshot.destination": 1, travelDate: 1, isActive: 1 }` | Compound | **Primary search**: route + date + active |
| `{ travelDate: 1, isActive: 1 }` | Compound | Date-based dashboard and cleanup scans |
| `_id` | Default | Atomic seat update targets one schedule by id |

**Why this order:** origin and destination are equality filters; putting them first narrows results quickly, then date and active flag refine. Search never needs to read `trains` because of the snapshot.

## 5. `bookings`

| Index | Type | Purpose |
| --- | --- | --- |
| `{ userId: 1, createdAt: -1 }` | Compound | "My tickets" list, newest first |
| `{ scheduleId: 1, status: 1 }` | Compound | Operator booking list per train/date |
| `{ status: 1, expiresAt: 1 }` with partial filter `status = HELD` | Partial | Lazy expiry lookup — small and fast |
| `reference` | Unique sparse | PNR uniqueness; many HELD bookings have no reference |
| `idempotencyKey` | Unique | Double-submit protection |
| `{ userId: 1, status: 1 }` | Compound | Optional: filter own active bookings |

**Do not add a TTL index** on `expiresAt`. Expiry must also release seats, which a TTL delete cannot do. We use lazy expiry instead.

## 6. `payments`

| Index | Type | Purpose |
| --- | --- | --- |
| `bookingId` | Unique | One payment result per booking |
| `idempotencyKey` | Unique | Retry safety |
| `transactionId` | Unique sparse | SSLCOMMERZ transaction uniqueness when present |
| `{ status: 1, createdAt: -1 }` | Compound | Payment history / failed attempts |

No refund indexes — refunds are out of scope.

## 7. `notifications`

| Index | Type | Purpose |
| --- | --- | --- |
| `{ userId: 1, createdAt: -1 }` | Compound | User's notification list |
| `{ type: 1, createdAt: -1 }` | Compound | Filter by event type |

## 8. `audit_logs`

| Index | Type | Purpose |
| --- | --- | --- |
| `{ createdAt: -1 }` | Single | Admin audit list, newest first |
| `{ actorUserId: 1, createdAt: -1 }` | Compound | "What did this admin do?" |
| `{ targetType: 1, targetId: 1, createdAt: -1 }` | Compound | History of one train/schedule/user |

## 9. `app_config`

| Index | Type | Purpose |
| --- | --- | --- |
| `key` | Unique | Fast lookup by setting name |

## 10. Atlas performance notes

- Use MongoDB Atlas query plans to confirm searches use the intended index, not a collection scan.
- Keep the search compound index small: four fields is enough for our data size.
- Avoid indexing low-value fields alone (for example `isActive` by itself) — use them inside compound indexes.
- Too many indexes slow down booking writes. Add an index only when a real query needs it.
- The free tier has limits; monitor slow queries as data grows.
- Because availability is never cached, every search reads fresh data — the index makes this acceptable.

## 11. Index summary table

| Collection | Unique indexes | Important compound indexes |
| --- | --- | --- |
| `trains` | `trainNumber` | `origin + destination + isActive` |
| `schedules` | `trainId + travelDate` | `snapshot.origin + snapshot.destination + travelDate + isActive`; `travelDate + isActive` |
| `bookings` | `reference` (sparse), `idempotencyKey` | `userId + createdAt`, `scheduleId + status`, partial `status + expiresAt` |
| `payments` | `bookingId`, `idempotencyKey`, `transactionId` (sparse) | `status + createdAt` |
| `notifications` | — | `userId + createdAt`, `type + createdAt` |
| `audit_logs` | — | `createdAt`, `actorUserId + createdAt`, `targetType + targetId + createdAt` |
| `app_config` | `key` | — |

## Approval

Indexes are approved. They should be created with collection setup before any data is loaded.
