# ADR-001: Modular Monolith Backend

**Status:** Accepted (product owner instructed modular monolith as default)

## Context
The backend must handle search, booking, seat safety, payments, catalog, and admin tasks. We are a beginner building a learning/portfolio project with modest traffic. The hardest problem is correct seat booking, not large-scale distribution.

## Decision
Build one Express application split into clearly separated modules. Modules do not reach into each other's data; services call the data layer only.

## Alternatives considered
- **Microservices:** separate small services. More flexible, but introduces network calls, distributed transactions, and much larger operational work.
- **Single unstructured app:** one codebase with no module boundaries. Simpler at first, but becomes confusing quickly.

## Trade-offs
- Advantage: one deploy, one transaction boundary, easier debugging.
- Disadvantage: scales as one unit; splitting later requires work.
- Microservices would make seat consistency harder, not easier.

## Consequences
We keep strong internal boundaries now so a future split is possible without rewriting business rules.
