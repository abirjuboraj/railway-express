# Scalability and Deployment

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Status | Mixed — Vercel assumed; CI/CD and scaling details proposed |

## 1. Deployment picture

```mermaid
flowchart TD
    Dev["Developer pushes to GitHub"] --> Check["GitHub Actions: lint, typecheck, tests"]
    Check --> Vercel["Vercel deploys Next.js website"]
    Check --> Api["Vercel deploys Express API<br/>(serverless wrapper)"]
    Vercel --> DB[("MongoDB Atlas")]
    Api --> DB
    Vercel --> SSL["SSLCOMMERZ sandbox"]
    Api --> SSL
    Env["Environment variables<br/>secrets, DB URL, auth secret"] --> Vercel
    Env --> Api
```

## 2. Hosting decisions

| Item | Decision | Status |
| --- | --- | --- |
| Website | Vercel (Next.js) | Approved assumption |
| API | Vercel with a small serverless wrapper for Express | Approved assumption |
| Database | MongoDB Atlas free tier | Approved |
| Payment | SSLCOMMERZ sandbox | Approved and fixed |
| Background workers | None | Approved |
| Caching | None in MVP | Proposed |

**Note:** Express is not native to Vercel's serverless model. It needs a wrapper that turns each HTTP request into a function call. This is a known trade-off we accepted when assuming Vercel for both apps.

## 3. Environments

| Environment | Purpose | Data |
| --- | --- | --- |
| Local | Development on your computer | Local or Atlas dev database with fake data |
| Preview | Every pull request gets a URL | Separate Atlas database or collection prefix |
| Production (demo) | Public showcase | Atlas main cluster, sandbox payments only |

## 4. Environment variables (names only, no secrets here)

- MongoDB connection string
- Better Auth secret
- SSLCOMMERZ sandbox store id and secret key
- Hold duration (minutes)
- App URL / callback URL

Secrets live in Vercel settings, never in code or documentation.

## 5. CI/CD (proposed)

1. Push code to GitHub.
2. GitHub Actions runs lint, type check, and tests.
3. Vercel builds and deploys automatically.
4. Preview deployment created for each pull request.
5. Promote to production after you approve.

**Why not more?** No Docker, no Kubernetes, no separate pipeline tool — unnecessary for a learning project.

## 6. Backups

- Atlas free tier has limited backup capability — known limitation.
- Recommended later: periodic manual export of collections before major changes.
- Audit log is append-only, which helps recovery and investigation.

## 7. Scaling path (future only)

| Growth sign | Action | Approval needed |
| --- | --- | --- |
| Search slow with many schedules | Add indexes; cache read-only train list | Yes |
| Many concurrent bookings | Upgrade Atlas tier; keep atomic counters | Yes |
| Expiry accuracy needed | Add scheduled job | Yes |
| IPN required | Add callback route | Yes |
| Real payments | New approval — provider stays SSLCOMMERZ | Yes |

**We do not move to microservices** unless a specific requirement makes the monolith impossible. Scale hosting first.

## 8. Risks

| Risk | Mitigation |
| --- | --- |
| Serverless cold starts | Keep functions small; acceptable for demo |
| Function timeout on payment call | Keep external calls short; verify quickly |
| Shared database between two apps | Clear collection ownership; only Better Auth writes sessions |
| Free tier limits | Monitor Atlas usage; upgrade if needed |

## Approval

Vercel hosting is an approved assumption. CI/CD details and scaling path are proposed.
