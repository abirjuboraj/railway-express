# ADR-003: MongoDB Atlas with Atomic Seat Counters

**Status:** Accepted (approved in `docs/TECH-STACK.md` and `docs/BUSINESS-RULES-AND-MODELS.md`)

## Context
Each train on a date has 100 seats, held and sold counters, and no seat numbers. Two passengers must never buy the last seats.

## Decision
Use MongoDB Atlas. Store `capacity`, `held`, `sold` on each schedule. Availability = capacity − held − sold. Change counters with one atomic conditional update inside a transaction.

## Alternatives considered
- **Read then write:** unsafe under concurrency.
- **SQL database:** would reopen an approved choice.
- **One document per seat:** more detailed but unnecessary without seat numbers.

## Trade-offs
- Advantage: simple counters, safe concurrency, fits approved domain model.
- Disadvantage: no individual seat assignment; acceptable because seat numbers are out of scope.

## Consequences
All seat changes flow through the Booking Service and Data Access layer. No cache may serve availability.
