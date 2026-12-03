# Background Processing

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Status | Mostly approved — lazy expiry chosen by you; other items are proposed consequences |

## 1. Simple words

- **Background job** — work done without the user waiting, like a cleaning task.
- **Queue** — a waiting list of jobs for workers.
- **Scheduled job (cron)** — a task that runs automatically at set times.

## 2. Decision: no workers in MVP

You chose **lazy expiry**: expired seats are released when someone next searches or tries to pay. Therefore we do **not** need a worker container, a queue, or a cron job in this version.

```mermaid
flowchart TD
    A["Hold created - 10 minutes"] --> B["Time passes"]
    B --> C{"Does anyone act?"}
    C -- "Search or pay attempt" --> D["Booking Service checks expiry first"]
    D --> E{"Expired?"}
    E -- Yes --> F["Mark EXPIRED, release held seats"]
    E -- No --> G["Continue normally"]
    C -- "Nobody acts" --> H["Nothing runs - seats stay held until next check"]
```

**Trade-off you accepted:** a seat may look unavailable for a few minutes after expiry. Seats are safe — an expired hold can never be paid.

## 3. What runs when

| Need | Mechanism in MVP | Why |
| --- | --- | --- |
| Booking expiration | Lazy check in Booking Service | No extra infrastructure |
| Temporary seat reservation | `held` counter on schedule, atomic update | Safe and simple |
| Payment verification | Triggered when passenger returns from SSLCOMMERZ (method still open) | No polling needed |
| Notifications | Written during the request that caused the event | Simulated only |
| Audit log | Written by the service making the change | Immediate and traceable |
| Scheduled jobs | **None** | Would add complexity without benefit |
| Queues | **None** | No long-running work to queue |

## 4. When we might add background work later

| Future need | Possible tool | Only if approved |
| --- | --- | --- |
| Release holds exactly on time | Vercel Cron or scheduled endpoint | Yes — changes architecture |
| IPN from SSLCOMMERZ | Public callback route, no queue needed | Yes — verification decision |
| Real email/SMS | Queue + provider | Yes — currently out of scope |
| Large reports | Scheduled job | Yes — currently out of scope |

## 5. Consequences

- Simpler deployment: two apps plus a database only.
- Fewer failure points: no worker crashes or missed jobs.
- Slightly stale seat counts in the short term — acceptable for a sandbox demo.
- If traffic grows, revisit exact-time expiry with a scheduled job.

## Visual summary

```mermaid
flowchart LR
    A["Search request"] --> B["Expiry check"]
    C["Booking request"] --> B
    D["Payment confirm"] --> B
    B --> E["Release expired holds"]
    E --> F["Continue request"]
```

## Approval

Lazy expiry is approved. "No queues, no cron, no workers" is a consequence and remains open to change if you approve future work.
