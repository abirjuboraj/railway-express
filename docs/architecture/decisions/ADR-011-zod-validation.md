# ADR-011: Zod for Validation

**Status:** Accepted by product owner on 2026-12-01 (deferred earlier; approved during planning)

## Context
Forms and API inputs need checking: dates, quantities, traveller fields, roles. The tool was left open in earlier planning.

## Decision
Use Zod schemas shared between Next.js forms and Express routes. Server-side validation remains authoritative.

## Alternatives considered
- **Manual if-checks:** no library but easy to miss a rule on one side.
- **Joi:** mainly backend; would need different frontend rules.

## Trade-offs
- Advantage: one set of rules, clear error messages, TypeScript types from schemas.
- Disadvantage: schema definitions take some upfront effort.

## Consequences
Browser validation is only for user experience. The API repeats every check before changing data.
