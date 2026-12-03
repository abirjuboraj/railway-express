# Transaction Workflows and Concurrency

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Status | Approved by product owner on 2026-11-28 |
| Applies to | MongoDB Atlas replica set (transactions supported), no background workers |

## 1. Simple words

- A **transaction** is a group of database changes that either all succeed or all fail together.
- An **atomic update** is one command that checks and changes data in a single step. Two people cannot both win the same last seat.
- A **write conflict** happens when two transactions try to change the same document at once. MongoDB may abort one; the application retries it.
- **Idempotency** means pressing the same button twice does not create two bookings.

## 2. The core seat rule

```mermaid
flowchart TD
    A["Want to hold N seats"] --> B["One atomic command on schedule document:<br/>increase held by N<br/>ONLY IF held + sold + N <= capacity"]
    B --> C{"Did it change the document?"}
    C -- Yes --> D["Continue: save HELD booking in same transaction"]
    C -- No --> E["Reject: not enough seats"]
```

`available = capacity − held − sold` is never cached and never calculated from a stale read.

---

## 3. Search (read-only)

```mermaid
flowchart TD
    A["Passenger searches From, To, Date"] --> B["Validate date window"]
    B --> C["Lazy-expire old holds first"]
    C --> D["Query schedules by snapshot route + date + active"]
    D --> E["Compute seats left = capacity - held - sold"]
    E --> F["Show results; disable Book when zero"]
```

- **No transaction needed** — only reads, except the lazy-expiry cleanup which writes.
- Uses the search compound index from `INDEXING-STRATEGY.md`.

---

## 4. Create a hold (transaction)

```mermaid
sequenceDiagram
    participant UI as Booking UI
    participant API as Express Booking Service
    participant DB as MongoDB

    UI->>API: POST hold(scheduleId, quantity, travellers)
    API->>DB: START TRANSACTION
    API->>DB: Lazy-expire old HELD bookings (release held seats)
    API->>DB: Atomic update schedule: held += quantity IF seats available
    alt No document changed
        DB-->>API: matchedCount = 0
        API->>DB: ABORT
        API-->>UI: Error: not enough seats
    else Document changed
        DB-->>API: matchedCount = 1
        API->>DB: Insert booking (HELD, fare snapshot, expiry, idempotencyKey)
        API->>DB: COMMIT
        API-->>UI: Hold id + SSLCOMMERZ sandbox payment URL
    end
```

**Why a transaction:** the seat counter change and booking insert must succeed together. If the insert fails, the seats must not stay held.

---

## 5. Confirm payment (transaction)

Verification method is still an **open decision**. The workflow below shows the proposed redirect-validation version; an approved future IPN would feed the same "verified result" step.

```mermaid
sequenceDiagram
    participant UI as Website
    participant API as Express
    participant SSL as SSLCOMMERZ sandbox
    participant DB as MongoDB

    UI->>API: Confirm booking (idempotencyKey)
    API->>DB: Load booking by key
    alt Already CONFIRMED
        DB-->>API: Existing reference
        API-->>UI: Return same ticket (no second change)
    else Status EXPIRED
        API-->>UI: Error: hold expired, start again
    else HELD and live
        API->>SSL: Verify payment result (method open)
        SSL-->>API: Verified status
        alt Verification failed
            API->>DB: Insert payment FAILED (no seat change)
            API-->>UI: Failure message; hold stays until expiry
        else Verification success
            API->>DB: START TRANSACTION
            API->>DB: Insert payment SUCCESS (unique key)
            API->>DB: Atomic update schedule: held -= quantity, sold += quantity
            API->>DB: Update booking: CONFIRMED, reference, confirmedAt, paymentId
            API->>DB: Insert notification + audit entry
            API->>DB: COMMIT
            API-->>UI: Ticket with PNR
        end
    end
```

**Why a transaction:** payment record, seat counters, booking status, PNR and audit must all agree. A partial update would create inconsistent data.

---

## 6. Lazy hold expiry (transaction)

Runs before search, hold creation and confirmation — no cron or worker.

```mermaid
flowchart TD
    A["Any booking action starts"] --> B["Find HELD bookings with expiresAt < now"]
    B --> C{"Any found?"}
    C -- No --> D["Continue action"]
    C -- Yes --> E["Start transaction"]
    E --> F["For each: set status EXPIRED, clear expiresAt"]
    F --> G["Decrease schedule held by that booking's quantity"]
    G --> H["Write HOLD_EXPIRED notification"]
    H --> I["Commit"]
    I --> D
```

- Uses the partial index on `{ status: 1, expiresAt: 1 }`.
- A passenger paying after expiry is rejected — an EXPIRED booking can never be confirmed.

---

## 7. Payment failure and retry

| Situation | Database behaviour |
| --- | --- |
| SSLCOMMERZ returns failed | Insert `payments` with status `FAILED`, keep booking `HELD` until expiry |
| Double-click Confirm | Unique `idempotencyKey` means only one payment and one seat move |
| Network error after success | Retry with same key returns the existing CONFIRMED booking and PNR |
| PNR collision | Retry reference generation; unique sparse index rejects duplicates |
| Transient write conflict | Retry the whole transaction a small number of times |

## 8. Data consistency rules

| Rule | Enforcement |
| --- | --- |
| No overselling | Atomic conditional update of `held` on schedule |
| `available` accurate | Derived from counters; never stored separately |
| Fare locked | `farePerTicketBDT` copied into booking at hold time |
| One payment per booking | Unique index on `payments.bookingId` |
| One booking per click | Unique index on `idempotencyKey` |
| Reference unique | Unique sparse index on `bookings.reference` |
| Audit truth | Written in the same transaction as the change |
| Role truth | Read from Better Auth `user` record on every protected request |

## 9. When NOT to use a transaction

| Operation | Reason |
| --- | --- |
| Search results | Read-only |
| Single schedule counter update used alone | Already atomic as one document command |
| Reading My tickets | Read-only |
| Notification read | Read-only |

## 10. MongoDB Atlas notes

- Transactions require a replica set — Atlas provides this.
- Keep transactions short: no external payment call inside the database transaction. Verify with SSLCOMMERZ first, then run the short transaction.
- Expect occasional transient errors; the application retries the transaction.
- Do not create collections at runtime; define them during setup with validators and indexes.
- Free-tier performance is adequate for the MVP; watch slow queries as data grows.

## 11. Visual summary of booking consistency

```mermaid
flowchart LR
    A["HELD booking"] --> B["held counter increased"]
    B --> C{"Payment verified?"}
    C -- No, expired --> D["EXPIRED - held released"]
    C -- Failed --> E["Payment FAILED - hold stays"]
    C -- Success --> F["held -> sold<br/>booking CONFIRMED<br/>payment SUCCESS"]
```

## Approval

Workflows are approved. They follow approved business rules: 10-minute hold, lazy expiry, sandbox payments, no refunds, no background workers.
