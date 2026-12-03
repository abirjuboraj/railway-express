# ADR-013: Vercel Deployment with GitHub Checks

**Status:** Proposed (Vercel itself is an approved assumption)

## Context
We assumed Vercel for both apps. We need a simple way to test and deploy without heavy infrastructure.

## Decision
Use Vercel Git integration for automatic builds and preview URLs. Use GitHub Actions only for lint, type check, and tests before merge.

## Alternatives considered
- **Self-hosted VPS:** more control but server, HTTPS, and update work.
- **Docker/Kubernetes:** unnecessary for this scale.
- **Manual uploads:** error-prone.

## Trade-offs
- Advantage: minimal operations; preview links for review.
- Disadvantage: vendor lock-in; Express needs a serverless wrapper; cold starts possible.

## Consequences
Secrets stay in Vercel environment settings. Database backups remain a known free-tier limitation.
