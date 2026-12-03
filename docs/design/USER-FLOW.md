# User Flows — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Stage | UI/UX — user flows |
| Status | Draft for review |
| Version | 1.0 |
| Sources | `docs/PROJECT-SCOPE.md`, `docs/TECH-STACK.md`, `docs/BUSINESS-RULES-AND-MODELS.md`, `docs/design/DESIGN-DIRECTION.md` |

## 0. How to read the diagrams

- A **rounded box** is a screen or an action.
- A **diamond** is a decision — the flow splits into Yes/No (or different paths).
- An **arrow** shows what happens next.
- "Sandbox" means SSLCOMMERZ test mode: **no real money moves**.

---

## 1. Passenger journey — high level

```mermaid
flowchart TD
    A["Passenger opens website"] --> B["Choose language: Bengali / English"]
    B --> C["Home / Search trains"]
    C --> D["Enter origin, destination, date"]
    D --> E["View results list"]
    E --> F{"Find a suitable train?"}
    F -- No --> G["Change search or see empty state"]
    G --> D
    F -- Yes --> H["Open train detail"]
    H --> I{"Logged in?"}
    I -- No --> J["Login or register"]
    J --> K["Return to booking with details kept"]
    I -- Yes --> K
    K --> L["Enter travellers and see total"]
    L --> M["10-minute seat hold starts"]
    M --> N["Pay via SSLCOMMERZ sandbox"]
    N --> O{"Payment successful?"}
    O -- No --> P["Show failure, hold still live until expiry"]
    O -- Yes --> Q["Booking CONFIRMED + PNR"]
    Q --> R["View / print simulated ticket"]
    R --> S["Find it later in My tickets"]
```

---

## 2. Entering the website

A visitor can look around without an account. The language toggle is available on every screen.

```mermaid
flowchart TD
    A["Open website"] --> B["Landing / search screen"]
    B --> C{"Choose language"}
    C -- Bengali --> D["Bengali labels"]
    C -- English --> E["English labels"]
    D --> F["Search form: From, To, Date"]
    E --> F
    F --> G{"Is this a staff member?"}
    G -- No --> H["Passenger top menu: Search trains, My tickets, Login"]
    G -- Yes --> I["Sign in then staff sidebar appears"]
```

**Notes**
- Passenger navigation: **top menu**.
- Staff navigation: **left sidebar**.
- Bengali and English must both be readable; missing translation falls back to English.

---

## 3. Train search and results

The search is the main entry point. Dates are limited to today up to 60 days ahead (BR-3).

```mermaid
flowchart TD
    A["Search form"] --> B["Enter From, To, Date"]
    B --> C{"Valid inputs?"}
    C -- "No: past date, >60 days, same From/To" --> D["Show inline validation errors"]
    D --> B
    C -- Yes --> E["Request results"]
    E --> F{"Any active trains on this route/date?"}
    F -- No --> G["Empty state: suggest another date or route"]
    G --> B
    F -- Yes --> H["Show result cards"]
    H --> I["Each card: train name, times, fare, seats left"]
    I --> J{"Seats left = 0?"}
    J -- Yes --> K["Mark sold out, disable Book"]
    J -- No --> L["Enable Book"]
    H --> M["Sort by departure time or fare"]
    M --> H
    L --> N["Open train detail"]
    K --> O["Choose another train"]
```

**Example result card**

`Dhaka → Chattogram · 08:00–14:30 · ৳450 · 42 seats left · [Book]`

---

## 4. Authentication

Booking requires an account; searching does not. If a guest clicks **Book**, we keep their search and return to it after login.

```mermaid
flowchart TD
    A["Guest clicks Book"] --> B{"Already has account?"}
    B -- Yes --> C["Login screen"]
    B -- No --> D["Register screen"]
    C --> E{"Correct credentials?"}
    E -- No --> F["Generic error: try again"]
    F --> C
    E -- Yes --> G["Session created by Better Auth"]
    D --> H{"Valid name, email, password?"}
    H -- No --> I["Show field errors"]
    I --> D
    H -- Yes --> G
    G --> J["Return to saved booking step"]
    J --> K["Express checks Better Auth session in MongoDB"]
    K --> L{"Allowed role?"}
    L -- Passenger --> M["Continue booking"]
    L -- Staff --> N["Open staff area"]
```

**Password reset (simulated):** request → neutral confirmation shown → event logged. No real email is sent.

---

## 5. Booking, hold and payment

This is the core railway workflow. Seats are held for **10 minutes** while payment happens (BR-5). Total = fare × tickets (BR-9).

```mermaid
flowchart TD
    A["Train detail"] --> B["Choose number of tickets"]
    B --> C{"Enough seats?"}
    C -- No --> D["Error: not enough seats"]
    D --> B
    C -- Yes --> E["Enter traveller details: name, age, gender, optional ID"]
    E --> F["Show total = fare x tickets"]
    F --> G["Create booking: status HELD, expiry in 10 min"]
    G --> H["Send passenger to SSLCOMMERZ sandbox page"]
    H --> I{"Pays in sandbox?"}
    I -- "No / abandoned" --> J["After 10 min: booking EXPIRED, seats released"]
    I -- Yes --> K["SSLCOMMERZ returns result to website"]
    K --> L["Express verifies result and payment record"]
    L --> M["Status CONFIRMED, PNR generated"]
    M --> N["Confirmation screen + printable ticket"]
```

### Payment sequence (who talks to whom)

```mermaid
sequenceDiagram
    participant P as Passenger
    participant W as Next.js website
    participant E as Express ticket office
    participant S as SSLCOMMERZ sandbox
    participant D as MongoDB

    P->>W: Click Book with travellers
    W->>E: Create booking (HELD, 10-min expiry)
    E->>D: Save booking + reduce available seats
    E-->>W: Booking reference + payment URL
    W->>S: Redirect passenger to sandbox
    P->>S: Pay with test credentials
    S-->>W: Return payment result
    W->>E: Ask to confirm booking
    E->>D: Check expiry + save Payment record
    E->>D: Set booking CONFIRMED + PNR
    E-->>W: Confirmation
    W-->>P: Ticket with PNR
```

**Important rules shown here**
- Only **sandbox** payment; no real money.
- Ticket is labelled **"Simulated — not valid for travel"**.
- No cancellation, refund, or waitlist buttons anywhere.

---

## 6. My tickets

```mermaid
flowchart TD
    A["Click My tickets"] --> B{"Logged in?"}
    B -- No --> C["Login first"]
    C --> A
    B -- Yes --> D["List only this passenger's bookings"]
    D --> E["Each row: PNR, train, date, status"]
    E --> F["Open ticket detail"]
    F --> G["Print / download simulated ticket"]
```

---

## 7. Failure and alternative paths

| Situation | What the user sees | Next step |
| --- | --- | --- |
| Invalid search date | Inline error | Fix date |
| No trains found | Friendly empty state | Try another route/date |
| Train sold out | Card marked unavailable | Choose another train |
| Not logged in when booking | Login/register, search kept | Continue booking after login |
| Session expires mid-booking | Login prompt | Log in and continue while hold is live |
| Hold expires (10 min) | "Hold expired" message | Start booking again |
| Sandbox payment fails | Failure message, hold still live until expiry | Retry payment |
| Account deactivated | Access denied | Contact admin outside the app |
| Bengali text missing | English text shown | Nothing needed |

---

## 8. Operator flow

Operators keep the catalog correct. They use the **left sidebar**.

```mermaid
flowchart TD
    A["Operator signs in"] --> B["Staff sidebar"]
    B --> C["Create / edit Train: number, route, times, fare"]
    C --> D["Create Schedule for a date"]
    D --> E["Set seats: maximum 100"]
    E --> F["Activate schedule"]
    F --> G["Verify it appears in passenger search"]
    B --> H["View bookings; filter by train, date, status"]
    B --> I["Dashboard: booking count, occupancy"]
    E --> J{"Lowering seats below already sold?"}
    J -- Yes --> K["Warning; confirmed bookings stay valid"]
    J -- No --> L["Save normally"]
```

---

## 9. Admin flow

Admin is a superset of Operator.

```mermaid
flowchart TD
    A["Admin signs in"] --> B["Staff sidebar"]
    B --> C["Everything an Operator can do"]
    B --> D["Manage users: create, change role, deactivate"]
    D --> E{"Deactivate user with active hold?"}
    E -- Yes --> F["Release that user's held seats"]
    E -- No --> G["Save normally"]
    B --> H["Change config: hold minutes, fare rules"]
    B --> I["View audit log: actor, action, target, time"]
```

---

## 10. Rules carried into these flows

- Public search; booking needs login.
- 100 seats maximum; no seat classes or numbers.
- 10-minute hold; `HELD → CONFIRMED` or `HELD → EXPIRED`.
- No cancellation, refund, amendment, or waitlist.
- SSLCOMMERZ sandbox only; no real money.
- Times in Asia/Dhaka; amounts in BDT.
- No official railway affiliation shown anywhere.

## 11. Review status

This document is ready for product owner review. Screen-level wireframes and visual layouts are not included here.
