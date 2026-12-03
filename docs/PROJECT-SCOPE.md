# Project Scope — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Stage | 1 — Scope and rules |
| Status | Approved by product owner |
| Version | 1.0 |

## What we are building

A railway ticket booking website for Bangladesh. A passenger searches for a train, books a ticket, pays through SSLCOMMERZ **sandbox**, and gets a ticket. Staff manage the trains.

## Goal

A professionally built learning/portfolio project — not a live public service handling real money.

## Users and roles

| Role | What they can do |
| --- | --- |
| **Visitor** | Search trains and see times, fares, and available seats. Cannot book. |
| **Passenger** | Register, log in, book tickets, pay via SSLCOMMERZ sandbox, view own tickets. |
| **Operator** | Add/edit trains and schedules, set seats and fares, view bookings. |
| **Admin** | Everything an Operator can do, plus manage user accounts and roles. |

## In scope (first version)

- Train search by origin, destination, and date.
- Train details: route, times, fare, available seats.
- Accounts: registration, login/logout, profile, password reset confirmation (simulated).
- Booking: choose number of tickets, enter passenger details, see fare total.
- **SSLCOMMERZ sandbox payment only** — test credentials, no real money moves.
- Ticket with a reference number, viewable and printable.
- Operator/Admin screens to manage trains, schedules, seats, fares, and bookings.
- Simple dashboard with booking count and seat occupancy.

## Simple business rules

- Maximum **100 seats per train**.
- **No seat classes** and **no seat numbers** — just a seat count.
- **No per-person ticket limit** — a passenger may book many tickets if seats remain.
- Booking window: today up to 60 days ahead.
- A booking can be **unpaid** (seat held briefly) or **confirmed** after payment.
- No cancellation, refund, amendment, or waitlist in this version.
- Times are in Bangladesh time (Asia/Dhaka); money is in BDT.

## Explicitly not in scope

- Real money or live SSLCOMMERZ merchant account.
- Official Bangladesh Railway data or any live railway API.
- Cancellation, refunds, waitlists, seat selection, seat classes.
- Real email/SMS delivery (messages are simulated/logged only).
- Native mobile apps, multiple countries, discounts, loyalty programs.

## Key assumptions

- An Operator enters all train and schedule data by hand; there is no external data feed.
- The tool stack, database, and deployment location are decided in Stage 2.
- Bengali and English text support is planned, subject to Stage 4 confirmation.

## Approval

Approved by the product owner on 2026-11-28. Next stage: technology choices.
