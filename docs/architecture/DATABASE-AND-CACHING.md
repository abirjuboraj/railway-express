# Database and Caching

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Status | Mixed — MongoDB Atlas approved; Mongoose and no-cache are proposed |

## 1. Collections (logical view)

```mermaid
flowchart TD
    U[("users + sessions<br/>Better Auth")] --> B[("bookings")]
    T[("trains")] --> S[("schedules")]
    S --> B
    B --> P[("payments")]
    B --> TR["travellers<br/>embedded in booking"]
    A[("audit_logs")] --> X["Admin actions"]
    C[("app_config")] --> Y["hold minutes, service settings"]
```

| Collection | Written by | Key fields from approved models |
| --- | --- | --- |
| `users`, `sessions` | Better Auth | id, email, role, active flag, session token |
| `trains` | Catalog Service | number (unique), name, type, route, times, fare, active |
| `schedules` | Catalog Service | train reference, travel date, capacity (≤100), `held`, `sold`, active |
| `bookings` | Booking Service | user, schedule, status (`HELD`/`CONFIRMED`/`EXPIRED`), quantity, fare snapshot, total, travellers, expiry, reference |
| `payments` | Payment Service | booking, amount, status, SSLCOMMERZ transaction id |
| `audit_logs` | Notification & Audit | actor, action, target, time |
| `app_config` | Admin Service | hold minutes, other simple settings |

## 2. Query approach (proposed: Mongoose)

Mongoose gives us schemas that match the approved domain models and is friendlier for a beginner. For the critical seat operation we use MongoDB's atomic update command directly through Mongoose — we describe the *behaviour*, not write code here.

**Why not read-then-write?**

```mermaid
flowchart TD
    A["Passenger A reads 1 seat left"] --> B["Passenger B reads 1 seat left"]
    B --> C["A writes booking"]
    C --> D["B writes booking"]
    D --> E["2 tickets sold, 1 seat — WRONG"]
```

**Recommended: atomic conditional update**

```mermaid
flowchart TD
    A["Request: hold N seats"] --> B["One database command:<br/>increase held by N<br/>ONLY IF capacity - held - sold >= N"]
    B --> C{"Command changed a document?"}
    C -- Yes --> D["Save HELD booking + travellers"]
    C -- No --> E["Return 'not enough seats'"]
    D --> F["Commit transaction"]
```

Because the check and the change happen in **one** database command, two passengers cannot both take the last seat.

## 3. Transactions and consistency

| Situation | Rule |
| --- | --- |
| Creating a hold | Increase `held`, save booking and travellers, all in one transaction |
| Confirming after payment | Check hold not expired, save Payment, move seats from `held` to `sold`, set `CONFIRMED` and reference number, all in one transaction |
| Expiring a hold | Mark booking `EXPIRED`, decrease `held`, in one transaction |
| Fare changed by Operator | Booking keeps its copied fare (BR-8) — never recalculate |
| Payment pressed twice | Unique idempotency key on booking/payment; second attempt returns same result |
| Reference number collision | Retry generation until unique; database has a unique constraint |

## 4. Double-booking prevention summary

1. **Single source of truth:** `available = capacity − held − sold`.
2. **Atomic check-and-update** on the schedule document.
3. **Transactions** around multi-document changes.
4. **Unique constraints** for train number, booking reference, idempotency key.
5. **No cache** for availability, so everyone sees the same number.

## 5. Caching strategy (proposed: none in MVP)

| Cache idea | Decision | Reason |
| --- | --- | --- |
| Static assets (JS/CSS) | Yes — handled by Vercel | Safe, not user data |
| Train catalog | No | Small data; avoiding stale fare/active flag is more valuable |
| Availability / seat counts | **Never** | Stale numbers cause overselling |
| Session lookup | No | Must reflect deactivated users immediately |

**When to revisit:** if search becomes slow with many schedules, we can cache only the read-only train list with a short time-to-live and an explicit invalidation when an Operator saves a train. Availability stays uncached.

## 6. Backup and data safety

- MongoDB Atlas free tier has limited backup options; note this as a known limitation.
- Before public launch, consider an occasional manual export of collections.
- Audit log is append-only: no update or delete through the application.

## Approval

Mongoose and no-cache are proposals. MongoDB Atlas and atomic seat counters follow approved rules.
