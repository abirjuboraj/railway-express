# Module Boundaries

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Status | Proposed |
| Rule | **Routes → Services → Data Access**. A lower layer never calls a higher one. Only Data Access touches database collections directly. |

## 1. Module map

```mermaid
flowchart TD
    subgraph FE["Next.js website (separate app)"]
        FSearch["Search UI"]
        FBooking["Booking UI"]
        FAuth["Better Auth UI"]
        FStaff["Staff UI"]
        FI18n["i18n / language toggle"]
        FApi["API client"]
    end

    subgraph BE["Express API (modular monolith)"]
        Routes["HTTP Routes"]
        Session["Session & RBAC"]
        Catalog["Catalog Service"]
        SearchSvc["Search Service"]
        BookingSvc["Booking Service"]
        PaymentSvc["Payment Service"]
        Notify["Notification & Audit"]
        Admin["Admin & Reporting"]
        Data["Data Access (Mongoose)"]
    end

    DB[("MongoDB Atlas")]
    SSL["SSLCOMMERZ sandbox"]

    FSearch --> FApi
    FBooking --> FApi
    FAuth --> DB
    FStaff --> FApi
    FI18n --> FSearch
    FApi -- "HTTPS JSON" --> Routes
    Routes --> Session
    Session --> Data
    Routes --> SearchSvc
    Routes --> BookingSvc
    Routes --> Catalog
    Routes --> Admin
    SearchSvc --> Data
    Catalog --> Data
    BookingSvc --> Catalog
    BookingSvc --> PaymentSvc
    BookingSvc --> Notify
    BookingSvc --> Data
    PaymentSvc --> Data
    Admin --> Data
    Admin --> Notify
    Data --> DB
    FBooking --> SSL
    SSL -- "result to browser" --> FBooking
```

## 2. Frontend modules

| Module | Responsibility | Talks to |
| --- | --- | --- |
| Search UI | From/To/Date form, results cards, sorting, empty states | API client |
| Booking UI | Train detail, traveller form, total, hold countdown, payment redirect, ticket view | API client, SSLCOMMERZ sandbox |
| Better Auth UI | Login, register, logout, simulated password reset, session cookie | MongoDB (Better Auth) |
| Staff UI | Trains, Schedules, Bookings, Dashboard, Admin accounts, Audit | API client |
| i18n | Bengali/English dictionaries, language toggle, Asia/Dhaka dates, BDT amounts | All UI modules |
| API client | One place for HTTPS calls, errors, and types | Express Routes |

## 3. Backend modules

| Module | Responsibility | Depends on | Must not do |
| --- | --- | --- | --- |
| HTTP Routes | Parse request, choose one service, return JSON/error | Session, Services | Business calculations |
| Session & RBAC | Read Better Auth session from MongoDB; read authoritative role from user record; enforce permissions server-side | Data Access | Decide booking rules; trust role from browser |
| Catalog Service | Train/schedule CRUD, fare, capacity, active flag | Data Access | Sell seats |
| Search Service | Validate route/date, find active schedules, compute seats left | Data Access | Change data |
| Booking Service | Create HELD booking, snapshot fare, lazy expiry check, confirm, PNR, ownership checks | Catalog (read), Payment, Notify, Data Access | Call SSLCOMMERZ directly |
| Payment Service | SSLCOMMERZ sandbox request, idempotency, verification step | Data Access | Change seat counters |
| Notification & Audit | Simulated notification log, append-only audit entries | Data Access | Send real email/SMS |
| Admin & Reporting | User/role management, config, dashboard counts | Data Access, Notify | Book on behalf of passengers |
| Data Access | Mongoose models, atomic updates, transactions | MongoDB | Business decisions |

## 4. Communication rules

1. Website → API only over HTTPS JSON. No direct database writes from UI except Better Auth sessions.
2. One route calls **one main service**; cross-service work is orchestrated by Booking Service.
3. Services communicate by TypeScript function calls inside the same process — no internal HTTP.
4. Only Data Access knows collection names and field shapes.
5. Booking Service owns the seat-safety transaction; Payment Service never decrements seats.
6. Lazy expiry lives in Booking Service and runs before search/hold/confirm actions.
7. Audit entries are written by the service that made the change, through Notification & Audit.

## 5. Dependency rules to avoid spaghetti

| Rule | Reason |
| --- | --- |
| No service imports HTTP request/response objects | Keeps logic testable |
| No circular imports (e.g., Catalog → Booking → Catalog) | Booking reads Catalog; Catalog never calls Booking |
| Payment does not import Booking | Payment is a reusable tool, not an owner of bookings |
| Admin may read Booking data through Data Access, not by calling Booking Service for writes | Prevents accidental booking changes by staff |

## 6. Example: booking request path

```mermaid
sequenceDiagram
    participant UI as Booking UI
    participant R as HTTP Route
    participant S as Session & RBAC
    participant B as Booking Service
    participant C as Catalog Service
    participant P as Payment Service
    participant D as Data Access

    UI->>R: POST /bookings (train, quantity, travellers)
    R->>S: check session + role
    S->>D: read Better Auth session
    R->>B: createHold(input)
    B->>D: expire old holds (lazy)
    B->>C: read active schedule + fare
    C->>D: read schedule
    B->>D: atomic seat increment + save HELD booking
    B-->>R: hold id + payment URL
    R-->>UI: JSON
    UI->>P: redirect to SSLCOMMERZ sandbox
```

## Approval

Module boundaries are proposed and should be approved before implementation.
