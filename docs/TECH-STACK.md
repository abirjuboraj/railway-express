# Technology Stack — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Stage | 2 — Technology choices |
| Status | Approved by product owner |
| Version | 1.0 |

## Decisions

| Area | Decision | Note |
| --- | --- | --- |
| App structure | **Two separate apps**: website and ticket-office backend | Product owner asked to assume separate apps; can be revisited later. |
| Frontend | **Next.js** | Handles the search, booking, ticket, and staff screens. |
| Backend | **Node.js + Express + TypeScript** | Checks seats, saves bookings, talks to MongoDB and SSLCOMMERZ. |
| Database | **MongoDB Atlas free tier** | Chosen so seat updates can use transactions. |
| Login & roles | **Better Auth**, running in the Next.js website | Handles Passenger / Operator / Admin roles. |
| Session check | Express reads Better Auth sessions from MongoDB | Both apps share the database; no extra API call. |
| Payment provider | **SSLCOMMERZ sandbox only** | Fixed by product owner; no other provider will be suggested. |
| Deployment | **Vercel assumed** for both apps | Express will need a small serverless wrapper; confirm during build stage. |

## Deferred decisions

- **Validation tool** (for example Zod vs manual checks) — decide when designing forms and API inputs.
- **SSLCOMMERZ call method** (direct HTTPS vs helper package) — decide when designing the payment journey.
- **Testing tools** — decide before implementation begins.

## Notes for the beginner

- "Separate apps" means two projects that talk over the internet: the website sends requests to the ticket office.
- Better Auth lives in the website; the ticket office trusts it by reading the same session records in MongoDB.
- Only SSLCOMMERZ sandbox will be used. No real money moves.

## Approval

Approved by the product owner on 2026-11-28. Next stage: data and API design.
