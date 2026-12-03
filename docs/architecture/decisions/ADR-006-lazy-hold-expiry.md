# ADR-006: Lazy Hold Expiry, No Background Worker

**Status:** Accepted (product owner chose this during architecture interview)

## Context
An unpaid booking holds seats for 10 minutes. We need those seats released, but we deploy to Vercel where long-running timers are unreliable.

## Decision
Check for expired holds when a user searches, starts a booking, or confirms payment. Mark expired bookings and release seats at that moment. No cron, queue, or worker in MVP.

## Alternatives considered
- **Scheduled job each minute:** more accurate release, but extra endpoint and config.
- **In-memory timer:** unreliable on serverless.

## Trade-offs
- Advantage: simplest infrastructure; no worker failures.
- Disadvantage: a seat may look held for a few minutes after expiry. Payment against an expired hold is still rejected.

## Consequences
The Booking Service owns expiry logic. Background processing stays empty until approved otherwise.
