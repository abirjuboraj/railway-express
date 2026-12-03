# ADR-012: Testing Stack

**Status:** Accepted by product owner on 2026-12-01 (TS-056 gate closed)

## Context
Booking rules, concurrency and payment callbacks are risky. The product owner deferred testing tools during architecture planning and approved the recommended stack during testing-strategy design.

## Decision
Use this minimal stack:
- **Vitest** — unit and integration tests for domain rules, services and React components when paired with React Testing Library.
- **Supertest** — HTTP-level API tests against the Express app (no real browser needed).
- **Playwright** — end-to-end browser journeys on desktop/mobile, plus component testing with the same tool where useful.
- **React Testing Library** — rendering assertions for shadcn/ui components.
- **Dedicated MongoDB Atlas test database** — not production data; supports the transactions our design requires.

## Alternatives considered
- **Jest only:** familiar but does not cover real browser journeys.
- **Manual testing only:** simple but misses regressions.
- **mongodb-memory-server:** rejected for MVP — extra binary/complexity; Atlas test DB is already available and supports replica-set transactions.
- **Extra frameworks (Cypress, k6, ZAP):** not introduced in MVP; can be revisited with approval.

## Trade-offs
- Advantage: covers logic, API, components and real user paths with one familiar JavaScript/TypeScript toolchain.
- Disadvantage: four libraries to learn; Playwright runs slower than unit tests.

## Consequences
ADR-012 is closed. `docs/testing/TESTING-STRATEGY.md` defines levels, environments and CI usage. Tests run before deployment once CI gate ADR-013 / TS-061 is approved; until then they run locally and are recorded manually.
