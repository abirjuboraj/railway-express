# C4 Architecture Diagrams

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Status | Proposed |
| Note | Diagrams describe the proposed architecture. C4 = Context → Container → Component, zooming in one level at a time. |

## Level 1 — System Context

Shows who uses the system and the one external system we depend on.

```mermaid
C4Context
    title Level 1 - System Context: Railway Ticket Booking System

    Person(passenger, "Passenger", "Searches trains, books tickets, pays in SSLCOMMERZ sandbox, views ticket")
    Person(staff, "Operator / Admin", "Manages trains, schedules, bookings, accounts and audit")

    System(booking, "Railway Ticket Booking System", "Search, book, sandbox payment, simulated ticket, staff console")

    System_Ext(ssl, "SSLCOMMERZ sandbox", "External payment page. Test mode only - no real money moves")

    Rel(passenger, booking, "Uses website to search, book and pay")
    Rel(staff, booking, "Uses staff console to manage data")
    Rel(booking, ssl, "Redirects passenger to pay and verifies result")
```

**Key point:** there is **no official Bangladesh Railway system** connected. All train data is entered by an Operator.

---

## Level 2 — Containers

Shows the deployable pieces. There is **no background worker** because hold expiry is lazy (you approved this).

```mermaid
C4Container
    title Level 2 - Containers: Railway Ticket Booking System

    Person(passenger, "Passenger", "Uses browser or phone")
    Person(staff, "Operator / Admin", "Uses staff screens")

    Container_Boundary(system, "Railway Ticket Booking System") {
        Container(web, "Next.js website", "TypeScript, React", "Passenger screens, staff console, Better Auth login, language toggle")
        Container(api, "Express API", "Node.js, TypeScript", "Modular monolith: search, booking, catalog, payment, admin, audit")
        ContainerDb(db, "MongoDB Atlas", "Document database", "Trains, schedules, bookings, payments, Better Auth sessions, audit log")
    }

    System_Ext(ssl, "SSLCOMMERZ sandbox", "External hosted payment page")

    Rel(passenger, web, "Uses", "HTTPS")
    Rel(staff, web, "Uses", "HTTPS")
    Rel(web, api, "Calls JSON API", "HTTPS")
    Rel(web, db, "Better Auth stores/reads sessions", "MongoDB driver")
    Rel(api, db, "Reads and writes application data + sessions", "MongoDB driver")
    Rel(web, ssl, "Redirects passenger to pay", "HTTPS")
    Rel(ssl, web, "Returns payment result to browser", "HTTPS")
```

**Why no worker container:** an expired hold is released the next time someone searches or tries to pay. That keeps the MVP simpler and fits serverless hosting.

---

## Level 3 — Components (Express API)

Zooms into the backend. Arrows show which module calls which. The rule is: **Routes → Services → Data Access**, never the other way around.

```mermaid
C4Component
    title Level 3 - Components: Express API modular monolith

    Container_Boundary(api, "Express API (one deployment)") {
        Component(routes, "HTTP Routes", "Express", "Parse input, call one service, return JSON or error")
        Component(session, "Session & RBAC", "Middleware", "Reads Better Auth session from MongoDB, checks Passenger/Operator/Admin")
        Component(catalog, "Catalog Module", "Service", "Trains, dated schedules, fares, seat capacity, active flag")
        Component(search, "Search Module", "Service", "Validate route/date, find active schedules, compute seats left")
        Component(booking, "Booking Module", "Service", "Create HELD booking, snapshot fare, check expiry, confirm, PNR")
        Component(payment, "Payment Module", "Service", "SSLCOMMERZ sandbox request, idempotency, verification step")
        Component(notify, "Notification & Audit", "Service", "Log simulated notifications and append-only audit entries")
        Component(admin, "Admin & Reporting", "Service", "Users, roles, config, booking dashboard")
        ComponentDb(data, "Data Access", "Mongoose models", "Atomic counters and transactions; only module that writes schema")
    }

    Rel(routes, session, "checks identity and role")
    Rel(routes, search, "search requests")
    Rel(routes, booking, "booking requests")
    Rel(routes, catalog, "staff catalog requests")
    Rel(routes, admin, "staff admin requests")
    Rel(booking, catalog, "reads schedule and fare")
    Rel(booking, payment, "starts/confirms payment")
    Rel(booking, notify, "writes audit on confirm")
    Rel(payment, data, "saves Payment record")
    Rel(search, data, "reads availability")
    Rel(catalog, data, "writes catalog")
    Rel(admin, data, "writes users and config")
    Rel(admin, notify, "writes audit")
    Rel(session, data, "reads sessions")
```

---

## Consistency between the diagrams

| Item | Context (L1) | Container (L2) | Component (L3) |
| --- | --- | --- | --- |
| Payment | External SSLCOMMERZ sandbox | Website redirects, API verifies | Payment Module handles it |
| Login | Not shown | Better Auth in website, sessions in MongoDB | Session & RBAC middleware reads sessions; authoritative role comes from the MongoDB user record and is enforced server-side only |
| Seat safety | Implied by booking | MongoDB transactions | Booking + Data Access use atomic counters |
| Expiry | Not shown | No worker container | Booking Module checks expiry lazily |
| Audit | Not shown | Stored in MongoDB | Notification & Audit module writes it |

## Note on future diagrams

If you later approve IPN callbacks, a new small container or route appears in Level 2, and the Payment Module gains an IPN handler in Level 3. Until then, no such component exists.
