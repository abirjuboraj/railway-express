# ADR-004: Mongoose as Query and Schema Layer

**Status:** Proposed

## Context
We approved MongoDB Atlas but not how code talks to it. The beginner needs clear schemas matching our approved domain models, while seat safety needs atomic updates.

## Decision
Use Mongoose for schemas and normal reads/writes. Use its atomic update capability for the critical seat counter operation.

## Alternatives considered
- **Native MongoDB driver:** more control and less overhead, but more manual validation and mapping for a beginner.
- **No schema layer:** faster to start, but inconsistent data risk.

## Trade-offs
- Advantage: readable schemas, built-in validation, still supports atomic updates and transactions.
- Disadvantage: extra dependency; critical operations must deliberately use atomic commands rather than document saves.

## Consequences
Only the Data Access module knows collection shapes. Services work with typed models, not raw database calls.
