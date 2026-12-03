# Design Direction — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Stage | UI/UX design direction |
| Status | Approved by product owner |
| Version | 1.0 |
| Sources | `docs/PROJECT-SCOPE.md`, `docs/TECH-STACK.md`, `docs/BUSINESS-RULES-AND-MODELS.md` |

## 1. Design decisions

| Topic | Decision | Notes |
| --- | --- | --- |
| Overall style | **Clean and modern** | White space, simple cards, clear actions. Not formal, not playful. |
| Brand identity | **Original green + white** | Fresh, calm, Bangladesh-friendly. Must not copy official Bangladesh Railway branding. |
| Theme | **Light only** | White background, dark text, green action buttons. Easiest for forms and printable tickets. |
| Device priority | **Equal priority** — desktop, tablet, mobile | Each layout is designed intentionally; no squeezed-afterthought version. |
| Navigation | **Top menu for passengers; left sidebar for staff** | Passenger: Search trains, My tickets, Login, language toggle. Staff: Trains, Schedules, Bookings, Dashboard. |
| Typography | **Clean sans-serif with Bengali fallback** | Inter-like for English, Noto Sans Bengali or similar for Bengali. Large fare numbers, smaller muted times. |
| Component style | **Soft rounded cards** | ~8–12px corners, thin borders, very light shadows, green rounded buttons. |
| Accessibility | **WCAG 2.1 AA basics** | Keyboard navigation, visible focus, good contrast, labelled fields, readable sizes. |
| Inspiration | **Modern travel booking sites** | Direction only — clean flight/bus booking patterns. No direct copying. |

## 2. Visual examples

### Search result card (passenger)
A white rounded card with:

`Dhaka → Chattogram  ·  08:00–14:30  ·  ৳450  ·  42 seats left  ·  [Book]`

- Train name in bold, dark text.
- Route and times clearly separated.
- Fare large and prominent in BDT.
- Green rounded `Book` button; disabled/grey when no seats remain.

### Passenger screens
1. **Search** — prominent from/to/date form.
2. **Train detail** — route, times, fare, seats left.
3. **Travellers** — quantity, names/ages, total = fare × tickets.
4. **Payment** — clear note that SSLCOMMERZ **sandbox** is used and no real money moves.
5. **Ticket** — printable, reference number, labelled "Simulated — not valid for travel".

### Staff screens
- Left sidebar navigation.
- Simple tables for trains, schedules, bookings, and dashboard counts.

## 3. Design rules to carry forward

- Keep the two audiences visually separated: friendly and spacious for passengers, denser and table-focused for staff.
- Always show language toggle; Bengali and English must both be readable.
- Never imply official railway affiliation, and never suggest real payment is happening.
- Because there is no cancellation/refund/waitlist, do not show buttons or links for those actions.
- No seat numbers or classes — the UI shows only a seat count.

## 4. Out of scope for this design stage

- Detailed screen layouts, wireframes, colour hex values, spacing scale, and component library.
- Dark theme, illustrations, animation systems, and brand logo artwork.

## Approval

Approved by the product owner on 2026-11-28.
