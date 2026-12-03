# Business Rules and Domain Models — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Stage | 3A — Business rules and domain models |
| Status | Approved by product owner |
| Version | 1.0 |

## 1. Business rules

| # | Rule | Simple explanation |
| --- | --- | --- |
| BR-1 | Maximum 100 seats per schedule | A train on one date can sell at most 100 tickets. |
| BR-2 | No seat classes or seat numbers | We only count seats; the passenger is not given a specific seat. |
| BR-3 | Booking window | A passenger may book only for today up to 60 days ahead. |
| BR-4 | No per-person limit | A passenger may book any number of tickets if enough seats remain. |
| BR-5 | 10-minute hold | An unpaid booking keeps seats for 10 minutes only. |
| BR-6 | Booking states | `HELD` → `CONFIRMED` after successful SSLCOMMERZ sandbox payment; `HELD` → `EXPIRED` if payment is not completed in time. |
| BR-7 | No changes after payment | No cancellation, refund, amendment, or waitlist in this version. |
| BR-8 | Fare snapshot | The fare is copied into the booking when it starts, so later fare edits do not change the passenger's total. |
| BR-9 | Total price | `fare × number of tickets`. No extra service fee in this version. |
| BR-10 | Money and time | Amounts in BDT; all dates and times in Asia/Dhaka. |
| BR-11 | Payment provider | SSLCOMMERZ **sandbox** only. No real money moves. |
| BR-12 | Data source | An Operator enters trains and schedules by hand; no official railway API. |

## 2. Domain models

### User
Owned by Better Auth. Fields we rely on: id, name, email, role (`Passenger`, `Operator`, `Admin`), active flag. Better Auth also stores login sessions; Express reads these from MongoDB.

### Train
A reusable service definition, written once:
- train number (unique), name, type (e.g. express/local)
- origin, destination
- departure time, arrival time
- fare per ticket (BDT)
- active flag

### Schedule
One date's run of a Train:
- train reference, travel date
- capacity (maximum 100)
- `held` — seats temporarily reserved by unpaid bookings
- `sold` — seats paid for
- active flag
- **Available seats = capacity − held − sold**

### Booking
One purchase by a Passenger:
- user reference, schedule reference
- status: `HELD`, `CONFIRMED`, or `EXPIRED`
- quantity (number of tickets)
- copied fare and total amount (from BR-8/BR-9)
- list of travellers inside the booking: name, age, gender, optional ID number
- created time, hold expiry time
- reference number shown to the passenger

### Payment
A separate record for the SSLCOMMERZ result:
- booking reference
- amount
- status (e.g. pending, success, failed)
- SSLCOMMERZ transaction ID

## 3. Why these choices

- **Train and Schedule are separate** so one train can run on many dates without retyping its details.
- **Seat counters** keep booking simple and let us prevent two passengers getting the same last seat.
- **Travellers inside the booking** avoids extra complexity we do not need yet.
- **Payment is separate** so we can see what SSLCOMMERZ reported for each attempt.

## Approval

Approved by the product owner on 2026-11-28.
