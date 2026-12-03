# REST API Design — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Date | 2026-12-01 |
| Status | Approved by product owner on 2026-12-01 |
| Backend | Node.js + Express + TypeScript (approved; no other framework introduced) |
| Related spec | `docs/api/openAPI.yaml` |
| Sources | `docs/PROJECT-SCOPE.md`, `docs/BUSINESS-RULES-AND-MODELS.md`, `docs/architecture/MODULE-BOUNDARIES.md`, `docs/database/` (approved) |

## 1. Scope and principles

This document defines the HTTP contract between the Next.js website and the separate Express API. **Route handlers stay thin**: they parse input, check authentication, call one domain service, and map the result to HTTP. All business decisions live in the approved domain modules.

```mermaid
flowchart TD
    A["HTTP request"] --> B["Route handler<br/>parse + validate shape"]
    B --> C["Session & RBAC<br/>read Better Auth session from MongoDB"]
    C --> D["One domain service<br/>Search / Booking / Catalog / Payment / Admin"]
    D --> E["Data Access<br/>Mongoose models + transactions"]
    E --> F["JSON response or standard error"]
```

| Layer | Allowed | Not allowed |
| --- | --- | --- |
| Route handler | Parse params, validate shape, call service, map error | Fare math, seat rules, PNR generation, database writes |
| Session & RBAC | Read session, check `user.role` and `isActive` | Business decisions |
| Domain service | Business rules, orchestration | Reading HTTP request/response objects |
| Data Access | Collections, atomic updates, transactions | Business decisions |

## 2. Base URL and versioning

- Base path: **`/api/v1`**
- Versioning style: **URL versioning**. Future breaking changes use `/api/v2`; no header-based versioning.
- OpenAPI `servers` entry: `/api/v1`.
- Non-breaking additions (new optional fields, new endpoints) stay in v1.

## 3. Authentication and authorization

Authentication is **owned by Better Auth in the Next.js app**, not by Express. Better Auth writes `user`, `session`, `account`, `verification` collections. The browser sends the Better Auth session cookie to Express; Express looks up the session token in MongoDB and reads `user.role` and `user.isActive`.

**Rule from ADR-014:** role metadata is authoritative only on the server. The browser may display a role but cannot decide access.

| Endpoint group | Visitor | Passenger | Operator | Admin |
| --- | --- | --- | --- | --- |
| Public search, detail, availability, config | Yes | Yes | Yes | Yes |
| Passenger booking, My tickets | No | Yes | Yes (own only) | Yes (own only) |
| Staff catalog, schedules, bookings, dashboard | No | No | Yes | Yes |
| User/role management, audit, config write | No | No | No | Yes |
| SSLCommerz IPN callback | No cookie — verified by signature/hash | — | — | — |

Roles: `Passenger`, `Operator`, `Admin`. Operators/Admins are not allowed to create bookings for other passengers in MVP.

## 4. Standard response format

Success envelope:

```json
{
  "data": { "...": "..." },
  "meta": { "requestId": "req-8f3a" }
}
```

List envelope:

```json
{
  "data": [ { "...": "..." } ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 87,
    "totalPages": 5,
    "requestId": "req-8f3a"
  }
}
```

Error envelope:

```json
{
  "error": {
    "code": "INSUFFICIENT_SEATS",
    "message": "Not enough seats are available on this train.",
    "details": [ { "field": "quantity", "issue": "exceeds available seats" } ],
    "requestId": "req-8f3a"
  }
}
```

| HTTP status | Error code | Meaning |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Bad input shape or business validation |
| 401 | `UNAUTHENTICATED` | Missing/invalid session |
| 403 | `FORBIDDEN` | Role or ownership not allowed |
| 404 | `NOT_FOUND` | Resource does not exist |
| 409 | `CONFLICT` | Duplicate reference, concurrent booking conflict |
| 409 | `HOLD_EXPIRED` | Unpaid booking expired |
| 409 | `INSUFFICIENT_SEATS` | Seats unavailable |
| 422 | `PAYMENT_FAILED` | SSLCommerz verification failed |
| 429 | `RATE_LIMITED` | Too many attempts |
| 500 | `INTERNAL_ERROR` | Unexpected error; details stay in logs |

## 5. Validation

- Route handlers validate **shape** (types, required fields, enum values) with a shared schema layer. Zod is proposed but not yet approved; the contract itself is tool-neutral.
- Domain services re-check **business rules**: booking window, capacity, role, ownership, expiry.
- Never trust client-side checks. Payment callbacks are verified by provider signature/hash, not by trusting form fields.
- Validation errors return `400 VALIDATION_ERROR` with field-level `details`.

## 6. Pagination, filtering and sorting

| Parameter | Applies to | Default | Rules |
| --- | --- | --- | --- |
| `page` | All list endpoints | `1` | Integer ≥ 1 |
| `limit` | All list endpoints | `20` | Integer 1–100 |
| `sort` | All list endpoints | endpoint-specific | Comma-separated `field:asc|desc`; whitelist per endpoint |
| `origin`, `destination`, `travelDate` | Search | required for search | `travelDate` = `YYYY-MM-DD`, today…+60 days |
| `status` | Booking lists | none | `HELD`, `CONFIRMED`, `EXPIRED` |
| `trainId`, `userId` | Staff lists | none | ObjectId strings |

Sortable fields are whitelisted per endpoint (for example, search: `departureTime`, `fareBDT`; bookings: `createdAt`). Unknown sort fields return `400 VALIDATION_ERROR`.

## 7. Idempotency

| Operation | Protection |
| --- | --- |
| Create hold | `Idempotency-Key` header (UUID v4) required; unique on `bookings.idempotencyKey` |
| Confirm payment | Same header; unique on `payments.idempotencyKey` |
| IPN callback | Unique `payments.transactionId`; repeated callback returns `200` without re-confirming |

Replay behaviour: if the key already exists, the API returns the **original response** with header `X-Idempotent-Replay: true`. No second seat change or payment record is created.

## 8. Endpoint catalogue

All paths start with `/api/v1`.

| # | Method | Path | Role | Domain service | Purpose |
| --- | --- | --- | --- | --- | --- |
| 1 | GET | `/health` | Public | — | Liveness |
| 2 | GET | `/config/public` | Public | Admin & Reporting (read config) | holdMinutes, booking window, fee |
| 3 | GET | `/search/trains` | Public | Search Service | Search by origin/destination/date |
| 4 | GET | `/schedules/{scheduleId}` | Public | Search Service | Train detail |
| 5 | GET | `/schedules/{scheduleId}/availability` | Public | Search Service | Fresh seat count |
| 6 | POST | `/bookings/holds` | Passenger+ | Booking Service | Create HELD booking + payment session |
| 7 | GET | `/bookings` | Passenger+ | Booking Service | My tickets |
| 8 | GET | `/bookings/{bookingId}` | Owner / staff | Booking Service | Booking detail |
| 9 | GET | `/bookings/{bookingId}/ticket` | Owner / staff | Booking Service | Printable ticket data |
| 10 | POST | `/bookings/{bookingId}/confirm` | Passenger+ | Payment Service + Booking Service | Verify browser return, confirm |
| 11 | GET | `/bookings/{bookingId}/payment` | Owner / staff | Payment Service | Payment record |
| 12 | POST | `/payments/ipn` | SSLCommerz | Payment Service | Server-to-server callback |
| 13 | GET | `/admin/trains` | Operator+ | Catalog Service | Train list |
| 14 | POST | `/admin/trains` | Operator+ | Catalog Service | Create train |
| 15 | PATCH | `/admin/trains/{trainId}` | Operator+ | Catalog Service | Edit/deactivate train |
| 16 | GET | `/admin/schedules` | Operator+ | Catalog Service | Schedule list |
| 17 | POST | `/admin/schedules` | Operator+ | Catalog Service | Create schedule |
| 18 | PATCH | `/admin/schedules/{scheduleId}` | Operator+ | Catalog Service | Edit/deactivate/capacity |
| 19 | GET | `/admin/bookings` | Operator+ | Admin & Reporting | All bookings with filters |
| 20 | GET | `/admin/dashboard` | Operator+ | Admin & Reporting | Counts and occupancy |
| 21 | GET | `/admin/users` | Admin | Admin Service | User list |
| 22 | PATCH | `/admin/users/{userId}` | Admin | Admin Service | Change role / active flag |
| 23 | GET | `/admin/audit-logs` | Admin | Notification & Audit | Audit list |
| 24 | GET | `/admin/config` | Admin | Admin Service | Read config |
| 25 | PATCH | `/admin/config/{key}` | Admin | Admin Service | Update config |

Full request/response schemas are in `openAPI.yaml`.

## 9. Key request/response schemas (summary)

| Schema | Used by | Important fields |
| --- | --- | --- |
| `TrainSearchResult` | endpoint 3 | scheduleId, trainNumber, trainName, origin, destination, departureTime, arrivalTime, fareBDT, availableSeats |
| `HoldRequest` | endpoint 6 | scheduleId, quantity, travellers[], Idempotency-Key header |
| `HoldResponse` | endpoint 6 | bookingId, status `HELD`, expiresAt, totalBDT, payment.gatewayPageUrl |
| `ConfirmRequest` | endpoint 10 | `valId`, `transactionId`, amount |
| `TicketResponse` | endpoint 9 | reference, journey, travellers, totalBDT, simulated notice |
| `PaymentRecord` | endpoints 11, 12 | status, amountBDT, transactionId, provider, environment |
| `IpnPayload` | endpoint 12 | form fields: `tran_id`, `val_id`, `status`, `amount`, `ipnHash` |

## 10. Booking and seat reservation workflow

```mermaid
sequenceDiagram
    participant C as Next.js client
    participant R as Express route
    participant S as Session & RBAC
    participant B as Booking Service
    participant P as Payment Service
    participant D as MongoDB

    C->>R: POST /bookings/holds (Idempotency-Key)
    R->>S: check session + role
    R->>B: createHold(validated input)
    B->>D: lazy-expire old holds
    B->>D: atomic counter update + insert HELD booking
    B->>P: create SSLCommerz sandbox session
    P-->>B: gatewayPageUrl
    B-->>R: HoldResponse
    R-->>C: JSON + expiry
    C->>C: redirect to SSLCommerz sandbox
```

**Seat rule:** availability is always `capacity − held − sold`, read fresh from `schedules`. The hold uses one atomic conditional update; the amount is snapshotted into the booking (BR-8).

## 11. SSLCommerz callback / IPN workflow

```mermaid
sequenceDiagram
    participant S as SSLCommerz sandbox
    participant R as POST /payments/ipn
    participant P as Payment Service
    participant B as Booking Service
    participant D as MongoDB

    S->>R: form POST (tran_id, val_id, status, amount, ipnHash)
    R->>P: verify signature/hash with SSLCommerz
    alt Invalid signature
        P-->>R: reject
        R-->>S: 401 INVALID_SIGNATURE
    else Valid, duplicate callback
        P-->>R: transaction already recorded
        R-->>S: 200 received (no new changes)
    else Valid, new success
        P->>D: insert payment SUCCESS
        P->>B: confirm booking by transaction id
        B->>D: held -> sold, status CONFIRMED, PNR
        R-->>S: 200 received
    end
```

Browser return path: `POST /bookings/{bookingId}/confirm` uses `valId` + `transactionId` and the same idempotency rules. IPN is authoritative; the browser response is a status view.

## 12. Security notes

- IPN endpoint has **no cookie**; it is protected by signature/hash verification with SSLCommerz sandbox.
- Never store card data. `rawResponseSummary` contains non-sensitive fields only.
- Rate limit auth-adjacent and booking endpoints.
- Ownership checks on every passenger booking/ticket route.
- HTTPS only.

## 13. Approval

This API design is approved by the product owner on 2026-12-01. It closes ADR-008 with **IPN + redirect validation**. No endpoints were implemented.
