# Payment and Notifications

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Status | Mixed — SSLCOMMERZ sandbox and IPN + redirect verification approved on 2026-12-01 |

## 1. Payment rules carried from approved docs

- Provider: **SSLCOMMERZ sandbox only**. Do not suggest another provider.
- No real money, no card data stored.
- Booking states: `HELD` → `CONFIRMED` after success, or `HELD` → `EXPIRED` after 10 minutes.
- Total = copied fare × tickets. No extra fee.
- No cancellation or refund in this version.
- Ticket shows "Simulated — not valid for travel".

## 2. Payment flow

```mermaid
sequenceDiagram
    participant P as Passenger
    participant W as Next.js website
    participant A as Express API
    participant D as MongoDB
    participant S as SSLCOMMERZ sandbox

    P->>W: Choose train, travellers, quantity
    W->>A: Create booking (HELD, 10-min expiry, idempotency key)
    A->>D: Atomic seat hold + save booking
    A-->>W: Booking id + payment URL
    W->>S: Redirect passenger to sandbox page
    P->>S: Pay with test credentials
    S-->>W: Return result to browser

    Note over W,A: Approved: IPN is authoritative; browser return is validated too
    W->>A: Ask to confirm booking
    A->>S: Validate result with SSLCOMMERZ API
    S-->>A: Verified status
    A->>D: Save Payment record + set CONFIRMED + generate reference
    A-->>W: Confirmation
    W-->>P: Printable simulated ticket
```

## 3. Verification decision (approved)

Approved on 2026-12-01: **IPN + redirect validation** (ADR-008).

- **IPN** (Instant Payment Notification, server-to-server from SSLCOMMERZ) is authoritative and handles browser-close cases.
- Browser return is validated with a server-side call and shown as a status view.
- Both paths use idempotency; neither can confirm twice.

| Option | Advantages | Disadvantages | Status |
| --- | --- | --- | --- |
| Redirect + server-side validation call | Secure enough for sandbox | Browser close delays confirmation | Included as secondary path |
| IPN callback | Confirmation completes even if browser closes | Public endpoint + signature checks | **Approved, authoritative** |
| Trust browser only | No work | Unsafe — can be faked | Rejected |

The API contract for both paths is in `docs/api/API_DESIGN.md` and `docs/api/openAPI.yaml`.

## 4. Idempotency

Idempotency means repeated requests have the same effect as one request.

| Situation | Protection |
| --- | --- |
| Passenger double-clicks Pay | Unique idempotency key on booking/payment |
| Browser retries confirm | If already `CONFIRMED`, return the same reference |
| Network error after payment | Retry with same key; no second seat decrement |
| Duplicate reference number | Retry generation until unique |

## 5. Refunds

**Refunds are out of scope.** No refund endpoint, no refund button, no refund logic. The Payment record only stores the sandbox result.

## 6. Notifications

Real email and SMS are out of scope. We only create simulated notification entries.

| Event | Notification behaviour |
| --- | --- |
| Booking confirmed | Log entry written, shown in activity/audit area if needed |
| Hold expired | Log entry written |
| Password reset requested | Neutral confirmation shown; event logged |
| Notification log fails | Booking still succeeds; error logged |

```mermaid
flowchart TD
    A["Domain event<br/>confirmed / expired / reset"] --> B["Notification & Audit Service"]
    B --> C["Write simulated notification entry"]
    B --> D["Write append-only audit entry"]
    C --> E["No real email or SMS sent"]
```

## 7. Data written by this module

| Collection | Fields |
| --- | --- |
| `payments` | booking reference, amount, status, SSLCOMMERZ transaction id, idempotency key |
| `audit_logs` | actor, action, target, time |
| Notification entries | event type, booking reference, time |

## Approval

Sandbox provider, no-refund rule, and IPN + redirect verification are approved. See ADR-008 and `docs/api/`.
