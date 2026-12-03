# Logging and Monitoring

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Status | Proposed |

## 1. Simple words

- **Log** — a written record of something that happened.
- **Structured log** — a log written in a consistent format (JSON) so it is easy to search.
- **Audit log** — a permanent record of who changed what, used by Admin.
- **Health check** — a simple endpoint that says "I am running".
- **Alert** — a message when something is wrong.

## 2. What we use in MVP

```mermaid
flowchart TD
    A["Website + Express API"] --> B["Structured console logs<br/>(JSON)"]
    B --> C["Vercel runtime logs"]
    A --> D["Audit collection in MongoDB"]
    D --> E["Admin audit screen"]
    A --> F["Health endpoint /health"]
    F --> G["Vercel checks / status"]
```

| Need | Choice | Reason |
| --- | --- | --- |
| Application logs | Structured JSON to console, collected by Vercel | No extra vendor or cost |
| Error tracking | Log error type, route, booking id, correlation id | Enough to debug a demo |
| Performance | Vercel metrics + simple timing logs on search/confirm | Identifies slow paths |
| Audit log | MongoDB `audit_logs`, append-only | Required by Admin flows |
| Health check | `/health` endpoint returning basic status | Confirms API is alive |
| Alerts | Vercel's built-in notifications only | No pager/extra tool for MVP |

## 3. What we log

| Event | Details |
| --- | --- |
| Booking hold created | booking id, schedule, quantity, user |
| Hold expired lazily | booking id, seats released |
| Payment confirmed | booking id, SSLCOMMERZ transaction id, amount |
| Payment failed | booking id, error type — never card data |
| Login/register | user id, event type — never password |
| Catalog changes | actor, train/schedule, before/after summary |
| Role changes | actor, target user, old/new role |
| Unexpected errors | correlation id, route, short message, stack in logs only |

## 4. What we never log

- Passwords or password hashes.
- Card numbers or real payment credentials.
- Full national ID numbers (optional ID field) beyond what is needed.
- Official railway data claims — we show our own branding.

## 5. Error responses to users

Users see short, friendly messages. Detailed errors stay in logs. Example: "Payment could not be confirmed. Please try again." rather than a raw error code.

## 6. Limitations

- Vercel log retention depends on plan; for a portfolio demo that is acceptable.
- No external dashboard or on-call alerts in MVP.
- If the project becomes a real service, add an error-tracking tool and longer retention.

## Approval

This tooling is proposed. No new monitoring service should be added without approval.
