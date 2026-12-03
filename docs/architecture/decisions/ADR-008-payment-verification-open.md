# ADR-008: Payment Verification Method

**Status:** Accepted by product owner on 2026-12-01 (previously Open)

## Context
After SSLCOMMERZ sandbox payment, our system must trust the result before confirming a booking. The product owner deferred this decision during architecture planning, then requested IPN callback endpoints during API design.

## Decision
Use **IPN + redirect validation**:
- SSLCommerz server-to-server IPN is the **authoritative** confirmation.
- The browser return is verified with a server-side validation call and is treated as a status view.
- Both paths use the same idempotency rules, so repeated callbacks or double-clicks create only one confirmation.

## Alternatives considered
- **Redirect + server-side validation only:** simpler, but confirmation waits if the browser closes.
- **IPN only:** relies completely on callback delivery.
- **Trust browser result only:** unsafe and rejected.

## Trade-offs
- Advantage: handles browser-close cases and keeps a fast UI confirmation path.
- Disadvantage: a public callback endpoint needs signature/hash verification and replay protection.

## Consequences
ADR-008 is closed. API design defines `POST /api/v1/payments/ipn` and `POST /api/v1/bookings/{bookingId}/confirm`. C4 diagrams and payment docs now include the callback path. No refunds are added.
