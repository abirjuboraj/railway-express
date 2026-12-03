# Architecture Trade-off Analysis

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Status | Proposed |
| Purpose | Explain why each recommendation was chosen — not because it is popular, but because it fits this project. |

## 1. How to read this

For each choice we compare:
- **Advantages / disadvantages** — what is good and bad.
- **Complexity** — how much work to build and run.
- **Cost & maintenance** — money and ongoing effort.
- **Performance & scalability** — speed and ability to grow.
- **Suitability** — fit for a learning/portfolio project with sandbox payments and 100 seats per train.

```mermaid
flowchart TD
    A["Need a decision"] --> B["Does an approved doc already decide it?"]
    B -- Yes --> C["Follow approved decision"]
    B -- No --> D["Does it add real value for our scale?"]
    D -- No --> E["Avoid it - keep MVP simple"]
    D -- Yes --> F["Compare alternatives, then propose"]
```

---

## 2. Application architecture

| Option | Advantages | Disadvantages | Complexity | Cost / maintenance | Performance / scale | Suitability |
| --- | --- | --- | --- | --- | --- | --- |
| **Modular monolith (recommended)** | One codebase, one deploy; modules stay tidy; easy to debug | Grows as one unit; later split needs work | Low | Low | Plenty for MVP; scale by upgrading hosting | **Best** — beginner-friendly and professional |
| Microservices | Independent scaling and deployments | Network calls, data consistency, monitoring, many repos | High | High | Strong at large scale | Overkill: 100 seats, sandbox payments, one team |

**Why:** our hardest problem is correct seat booking, not scale. A monolith lets us enforce rules inside one database transaction. Microservices would turn that into a distributed problem we do not need.

## 3. Frontend and backend separation

| Option | Advantages | Disadvantages | Suitability |
| --- | --- | --- | --- |
| **Two apps (already approved)** | Clear frontend/backend roles; matches real projects | Two deployments, CORS/config to manage | **Approved** — do not reopen |
| One combined app | Simpler deploy | You asked for separate apps | Not chosen |

## 4. Frontend technology

| Option | Advantages | Disadvantages | Suitability |
| --- | --- | --- | --- |
| **Next.js (approved)** | You chose it; good for screens and Better Auth | More concepts than plain React | **Approved** |
| Plain HTML/JS | Simplest | Hard to manage many screens | Not suitable |
| Different React framework | Similar result | Reopens approved choice | Not needed |

**UI styling (approved: shadcn UI)**
| Option | Advantages | Disadvantages | Suitability |
| --- | --- | --- | --- |
| **shadcn UI on Tailwind (approved)** | Accessible ready components; matches green/white design; consistent responsive styling | More code in our repo; manual updates; needs Tailwind knowledge | **Approved** |
| Tailwind + own components | Simpler repo, full control | We build accessibility details ourselves | Superseded proposal |
| Material/UI kit | Ready components | Heavy; conflicts with clean travel style | Not recommended |

## 5. Backend and API

| Option | Advantages | Disadvantages | Suitability |
| --- | --- | --- | --- |
| **Express + TypeScript REST JSON (approved)** | Simple, well understood, fits serverless wrapper | You organize structure yourself | **Approved** |
| NestJS | Strong structure | Many concepts upfront | Not needed |
| tRPC | Type-safe client | Ties apps together; less standard HTTP contract | Not needed |

## 6. Database and query approach

| Option | Advantages | Disadvantages | Suitability |
| --- | --- | --- | --- |
| **MongoDB Atlas (approved)** | Transactions available; you chose it; flexible documents | Needs care with atomic updates | **Approved** |
| SQL database | Strong relational model | Reopens approved choice; not needed | Not chosen |
| **Mongoose (proposed)** | Clear schemas matching our domain models; beginner-friendly; supports `$inc` and transactions | Extra dependency; use raw atomic ops for critical updates | **Recommended** |
| Native MongoDB driver | Full control, less overhead | More manual validation and mapping | Possible, but harder for a beginner |

**Double-booking comparison**

| Approach | Why not / why yes |
| --- | --- |
| Read seats, then write | **Unsafe** — two passengers can both read the same last seats |
| **Atomic conditional `$inc` (recommended)** | One database command checks and changes seats together; safe under concurrency |
| Row/document lock | Safe but more complex and harder on serverless |

## 7. Caching

| Option | Advantages | Disadvantages | Suitability |
| --- | --- | --- | --- |
| **No app cache (proposed)** | No stale seat counts; simplest correct system | Slightly slower reads | **Best for MVP** — data is small |
| Cache train catalog | Faster reads | Stale fares/active flags unless carefully invalidated | Future improvement |
| Cache availability | Very fast | **Dangerous** — stale numbers cause overselling | Do not do |

## 8. Authentication and sessions

| Option | Advantages | Disadvantages | Suitability |
| --- | --- | --- | --- |
| **Better Auth in Next.js + Express reads sessions (approved)** | You chose it; roles handled where login happens | Two apps share one auth database | **Approved** |
| JWT only | Stateless | Harder to revoke users instantly | Not chosen |
| Managed auth vendor | Less code | Extra vendor, less learning, role control issues | Not chosen |

## 9. Hold expiry and background work

| Option | Advantages | Disadvantages | Suitability |
| --- | --- | --- | --- |
| **Lazy check on next action (you approved)** | No worker, no cron, simplest infra | Seat may look held for a few minutes after expiry | **Approved** |
| Scheduled job each minute | More accurate release | Extra endpoint and platform config | Possible later |
| In-memory timer | Simple locally | Unreliable on serverless | Not suitable |

## 10. Payment verification

| Option | Advantages | Disadvantages | Suitability |
| --- | --- | --- | --- |
| **Redirect + server-side validation call (proposed)** | Secure enough for sandbox; no callback endpoint | Browser close delays confirmation | **Recommended default** |
| Also accept IPN | Completes payment even if browser closes | Public endpoint + signature checks | Add later if needed |
| Trust browser only | No work | Unsafe — can be faked | Reject |

**Status:** you chose to decide this later. No option is marked Accepted.

## 11. Monitoring and alerts

| Option | Advantages | Disadvantages | Suitability |
| --- | --- | --- | --- |
| **Vercel logs + structured JSON + audit collection (proposed)** | No new vendor; enough for demo | No fancy dashboards | **Best for MVP** |
| External error tracking tool | Better alerts | Extra service and cost | Add later if project grows |

## 12. Deployment

| Option | Advantages | Disadvantages | Suitability |
| --- | --- | --- | --- |
| **Vercel for both apps (approved assumption)** | Simple, Git-based, previews | Express needs serverless wrapper; cold starts | **Approved direction** |
| VPS / self-hosted | Full control | You manage server, HTTPS, updates | Too much ops work |
| Separate platforms per app | Natural fit for Express | Two setups to learn | Possible later |

## 13. Summary of recommendations

- Keep **one backend monolith**, **two apps**, **MongoDB with atomic counters**, **no cache**, **no workers**.
- Use **Better Auth** as approved; keep role checks on the server.
- Keep **SSLCOMMERZ sandbox** fixed; leave verification method open.
- Add tools only when they solve a real problem: Tailwind for consistency, Zod for validation, Vitest + Playwright for correctness.
