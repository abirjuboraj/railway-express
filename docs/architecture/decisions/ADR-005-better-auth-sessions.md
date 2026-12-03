# ADR-005: Better Auth in Frontend, Express Reads Sessions

**Status:** Accepted (approved by product owner)

## Context
Login and roles must be handled by Better Auth, running in the Next.js website. The separate Express API must still trust a logged-in caller. The product owner later specified that role metadata is managed server-side only.

## Decision
Better Auth creates and stores sessions in MongoDB. Express reads the same session records to identify the user. The authoritative role metadata lives in the Better Auth user record in MongoDB and is enforced only by the server; the browser never decides access.

## Alternatives considered
- **Pure JWT without database sessions:** stateless, but harder to revoke immediately.
- **Managed auth vendor:** would add an external service and reduce control.

## Trade-offs
- Advantage: one login system; instant revocation when Admin deactivates a user.
- Disadvantage: two apps share one database for sessions.

## Consequences
Role checks are server-side. Only Better Auth writes session records; the API only reads them. Role metadata is never trusted from the client.
