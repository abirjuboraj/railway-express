# ADR-014: Role Metadata Managed Server-Side Only

**Status:** Accepted (product owner approved on 2026-11-28)

## Context
Our system has three roles: Passenger, Operator, Admin. Client-side role checks can be bypassed, and role metadata sent to the browser could be tampered with. The product owner requires role metadata to be managed on the server only.

## Decision
Role definitions, assignments, and changes are owned and stored **server-side** in MongoDB through Better Auth and the Admin API. The browser may receive only display-only information needed to render the right menu. Every protected action checks the role again on the server from the session record.

## Alternatives considered
- **Client-side role metadata:** faster to render menus, but unsafe — users can change it.
- **Embedding role only in a JWT:** harder to revoke immediately and still risks client tampering.

## Trade-offs
- Advantage: secure, immediately revocable, consistent with better-auth sessions already approved.
- Disadvantage: one extra server check per protected request; UI must not rely on client role for access decisions.

## Consequences
Admin manages roles through the server API. Express Session & RBAC middleware is the only authority for permissions. Audit log records every role change with actor and time.
