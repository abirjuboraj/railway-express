# Authentication and Security

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Status | Mixed — Better Auth location, session check, and server-side role metadata approved; other RBAC details proposed |

## 1. How login works

Better Auth lives in the **Next.js website** (you approved this). It creates a session and stores it in MongoDB. The Express API reads that same session record when a request arrives.

```mermaid
flowchart TD
    A["User opens login / register"] --> B["Better Auth in Next.js"]
    B --> C["Session record stored in MongoDB"]
    C --> D["Browser receives session cookie"]
    D --> E["Browser calls Express API with cookie"]
    E --> F["Express reads session from MongoDB"]
    F --> G{"Session valid and user active?"}
    G -- No --> H["401 / 403 error"]
    G -- Yes --> I{"Role allowed for this action?"}
    I -- No --> J["403 Forbidden"]
    I -- Yes --> K["Request continues"]
```

**Why session, not pure JWT?** A session stored in the database can be revoked immediately when an Admin deactivates a user. That matches our rule about deactivated users losing access at once.

## 2. Roles (RBAC)

RBAC = Role-Based Access Control: permissions depend on the user's role, and the server decides — never the browser.

**Approved rule:** the authoritative role metadata lives in the **Better Auth user record in MongoDB**. Express reads it and enforces permissions. The browser may display a role for convenience but must never use it to decide access.

| Action | Visitor | Passenger | Operator | Admin |
| --- | --- | --- | --- | --- |
| Search trains | Yes | Yes | Yes | Yes |
| View ticket / book | No | Own only | Own only | Own only |
| Create/edit trains, schedules | No | No | Yes | Yes |
| View all bookings | No | No | Yes | Yes |
| Manage users and roles | No | No | No | Yes |
| View audit log | No | No | No | Yes |

## 3. Security rules

| Rule | How |
| --- | --- |
| Passwords | Handled by Better Auth; never stored or logged in plain text |
| Role metadata | Authoritative value in MongoDB user record; server-side only; client never decides access |
| Transport | HTTPS everywhere |
| Session cookies | HTTP-only, secure, same-site — JavaScript cannot steal them |
| Role checks | Server-side middleware on every protected route |
| Ownership | Booking and ticket routes check the booking belongs to the logged-in user |
| Input safety | Validate all inputs on the server (Zod proposed); never trust browser checks |
| CSRF | Protected cookie-based mutations (same-site cookie + token/origin check) |
| Rate limiting | On login, registration, search, and booking endpoints |
| Secrets | SSLCOMMERZ credentials and auth secret in environment variables only |
| Error messages | Generic login errors — do not reveal whether an email exists |
| Branding | Original green/white identity; no official railway affiliation |
| Payments | Sandbox only; no card data stored |

## 4. Important scenarios

| Scenario | Behaviour |
| --- | --- |
| Visitor clicks Book | Prompted to login/register; search preserved |
| Session expires mid-booking | Login prompt; hold still valid for its 10 minutes |
| User deactivated by Admin | Next request denied; active holds released by Admin action or lazy check |
| Passenger guesses another PNR | Denied — ownership checked |
| Passenger opens staff URL | Denied — role checked |

## 5. Visual summary

```mermaid
flowchart LR
    A["Browser"] -- "cookie" --> B["Next.js"]
    B -- "session lookup" --> C[("MongoDB sessions")]
    B -- "HTTPS JSON" --> D["Express"]
    D -- "reads same session" --> C
    D --> E{"Role allowed?"}
    E -- Yes --> F["Service runs"]
    E -- No --> G["403"]
```

## Approval

Role matrix and security details are proposed. Better Auth placement and MongoDB session checking are already approved.
