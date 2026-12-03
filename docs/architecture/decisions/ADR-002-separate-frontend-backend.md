# ADR-002: Separate Frontend and Backend Applications

**Status:** Accepted (approved in `docs/TECH-STACK.md`)

## Context
The product owner asked to assume two separate apps, and may revisit later. We need clear roles for website and ticket-office server.

## Decision
Next.js website and Express API are separate projects communicating over HTTPS JSON.

## Alternatives considered
- **One combined app:** simpler deploy, but contradicts approved direction.
- **Three or more apps:** unnecessary for MVP.

## Trade-offs
- Advantage: clear separation, realistic professional structure.
- Disadvantage: two deployments, CORS and config to manage.

## Consequences
The website handles Better Auth sessions; the API reads those sessions from MongoDB. This arrangement follows directly from the approved decision.
