# ADR-009: No Application-Level Cache in MVP

**Status:** Proposed

## Context
We could cache train lists or availability to speed up search. Our data is small, and stale availability could cause double-booking.

## Decision
No application cache in MVP. Only Vercel's static asset caching is used. Availability is always computed from the database.

## Alternatives considered
- **Cache train catalog:** faster reads but risks stale fare/active flag.
- **Cache availability:** fastest but dangerous — stale seat counts cause overselling.

## Trade-offs
- Advantage: correctness and simplicity.
- Disadvantage: slightly slower reads; acceptable at our scale.

## Consequences
If search becomes slow later, cache only the read-only train list with short expiry and explicit invalidation. Never cache seat counts.
