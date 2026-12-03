# Task Dependencies — Railway Ticket Booking System

| Field | Value |
| --- | --- |
| Version | 1.0 |
| Date | 2026-12-01 |
| Status | Approved by product owner on 2026-12-01 |
| Source of truth | `DEVELOPMENT-BACKLOG.md` for task IDs; this file only maps order |

## 0. Reading the dependency map

- **Predecessor** must be done before the task starts.
- **Successor** cannot start before this task is done.
- Where two tasks are in the same sprint, finish the predecessor first (for example, TS-028 before TS-013).
- No subtasks were created: every `TS-xxx` is already independently implementable and testable.

```mermaid
flowchart TD
    TS001 --> TS002 --> TS004 --> TS005 --> TS018 --> TS025 --> TS034 --> TS035 --> TS042
    TS005 --> TS011 --> TS034
    TS012 --> TS015 --> TS016 --> TS035
    TS012 --> TS013 --> TS040
    TS028 --> TS013
    TS025 --> TS031 --> TS032 --> TS033 --> TS042
    TS034 --> TS043
    TS041 --> TS043
    TS043 --> TS044
    TS043 --> TS045 --> TS046
    TS047 --> TS048
    TS047 --> TS052
    TS050 --> TS052
    TS051 --> TS053
    TS056 --> TS057 --> TS062 --> TS063 --> TS064 --> TS065
    TS058 --> TS060
    TS059 --> TS060
    TS061 --> TS062
```

---

## 1. Dependency table

| Task | Predecessors | Successors |
| --- | --- | --- |
| TS-001 | — | TS-002, TS-008, TS-056, TS-061 |
| TS-002 | TS-001 | TS-003, TS-004, TS-008, TS-010, TS-012, TS-028 |
| TS-003 | TS-002 | TS-041, TS-063 |
| TS-004 | TS-002 | TS-005, TS-012 |
| TS-005 | TS-004 | TS-006, TS-011, TS-018, TS-027, TS-037, TS-050, TS-051, TS-055 |
| TS-006 | TS-005 | TS-007 |
| TS-007 | TS-006 | TS-064 |
| TS-008 | TS-001, TS-002 | TS-009, TS-015, TS-035, TS-059 |
| TS-009 | TS-008 | — |
| TS-010 | TS-002 | TS-033 |
| TS-011 | TS-005 | TS-014, TS-025, TS-034, TS-046, TS-054 |
| TS-012 | TS-004, TS-002 | TS-013, TS-014, TS-015 |
| TS-013 | TS-012, TS-028 | TS-040, TS-060 |
| TS-014 | TS-012, TS-011 | — |
| TS-015 | TS-012, TS-008 | TS-016 |
| TS-016 | TS-015 | TS-017, TS-019, TS-022, TS-035, TS-037, TS-043, TS-047, TS-050, TS-054, TS-055, TS-059 |
| TS-017 | TS-016 | — |
| TS-018 | TS-005 | TS-019, TS-020, TS-021, TS-022, TS-023, TS-024, TS-025 |
| TS-019 | TS-018, TS-016 | TS-021, TS-048 |
| TS-020 | TS-018, TS-016 | TS-048 |
| TS-021 | TS-019, TS-018 | TS-048 |
| TS-022 | TS-018, TS-016 | TS-023, TS-024, TS-049 |
| TS-023 | TS-018 | TS-049 |
| TS-024 | TS-022 | TS-049 |
| TS-025 | TS-018, TS-011 | TS-026, TS-031, TS-034 |
| TS-026 | TS-025 | TS-032 |
| TS-027 | TS-005 | — |
| TS-028 | TS-002 | TS-013, TS-029 |
| TS-029 | TS-028 | TS-030 |
| TS-030 | TS-028, TS-029 | TS-031, TS-032, TS-038, TS-039, TS-047 |
| TS-031 | TS-030, TS-025 | TS-032, TS-060 |
| TS-032 | TS-031, TS-026 | TS-033, TS-060 |
| TS-033 | TS-032, TS-010 | TS-040, TS-042, TS-060 |
| TS-034 | TS-025, TS-018, TS-011 | TS-035, TS-036, TS-043, TS-057, TS-058 |
| TS-035 | TS-034, TS-016, TS-008 | TS-042, TS-060 |
| TS-036 | TS-034 | TS-043, TS-046, TS-057 |
| TS-037 | TS-016, TS-005 | TS-038, TS-039 |
| TS-038 | TS-037, TS-030 | TS-060 |
| TS-039 | TS-037, TS-030 | — |
| TS-040 | TS-013, TS-033 | — |
| TS-041 | TS-003, TS-005 | TS-042, TS-043, TS-044 |
| TS-042 | TS-035, TS-041, TS-033 | TS-060 |
| TS-043 | TS-041, TS-034, TS-016 | TS-044, TS-045, TS-046, TS-058, TS-060 |
| TS-044 | TS-041, TS-043 | TS-058 |
| TS-045 | TS-043 | TS-046 |
| TS-046 | TS-011, TS-036, TS-043, TS-045 | — |
| TS-047 | TS-030, TS-016 | TS-048, TS-049, TS-052, TS-053, TS-054, TS-055 |
| TS-048 | TS-019, TS-020, TS-021, TS-047 | — |
| TS-049 | TS-022, TS-023, TS-024, TS-047 | — |
| TS-050 | TS-005, TS-016 | TS-052 |
| TS-051 | TS-005 | TS-053 |
| TS-052 | TS-050, TS-047 | — |
| TS-053 | TS-051, TS-047 | — |
| TS-054 | TS-011, TS-016, TS-047 | — |
| TS-055 | TS-005, TS-016, TS-047 | — |
| TS-056 | TS-001 | TS-057, TS-058, TS-059, TS-060 |
| TS-057 | TS-034, TS-036, TS-056 | TS-062 |
| TS-058 | TS-043, TS-044, TS-056 | TS-060 |
| TS-059 | TS-008, TS-016, TS-056 | TS-060 |
| TS-060 | TS-013, TS-031, TS-032, TS-033, TS-035, TS-038, TS-042, TS-043, TS-056, TS-058, TS-059 | — |
| TS-061 | TS-001 | TS-062 |
| TS-062 | TS-057, TS-061 | TS-063 |
| TS-063 | TS-002, TS-062 | TS-064 |
| TS-064 | TS-007, TS-063 | TS-065 |
| TS-065 | TS-057…TS-064 | — |

---

## 2. External dependencies and decision gates

| Item | Needed by | Owner | Status / note |
| --- | --- | --- | --- |
| Approval of this planning pack | TS-001 | Product owner | Pending approval |
| Zod approval (ADR-011) | TS-008 | Product owner | Approved 2026-12-01 |
| Testing tool decision (ADR-012) | TS-056 → TS-057…060 | Product owner | Closed 2026-12-01 — ADR-012 Accepted |
| CI decision (ADR-013) | TS-061 → TS-062/063 | Product owner | Gate; not assumed |
| MongoDB Atlas account + free cluster | TS-004 | Product owner / developer | Required before DB tasks |
| SSLCOMMERZ sandbox credentials | TS-041 | Product owner | Required before payment integration |
| Vercel accounts for both apps | TS-063 | Product owner | Required before deployment |
| Approval of `USER-FLOW.md` (currently Draft) | Before using it as an AC source | Product owner | Flagged in traceability |

## 3. Critical path and near-critical chains

- **Critical path:** TS-001 → TS-002 → TS-004 → TS-005 → TS-018 → TS-025 → TS-034 → TS-035 → TS-043/044 → TS-058/060 → TS-063 → TS-064 → TS-065.
- **Auth chain merges at TS-035:** TS-004 → TS-012 → TS-015 → TS-016 → TS-035.
- **UI chain merges at TS-042/TS-060:** TS-002 → TS-028 → TS-029 → TS-030 → TS-031 → TS-032 → TS-033 → TS-042.
- **Staff chain is mostly parallel:** TS-047 → TS-048/049/052/053/054/055, but it needs TS-016 and the catalog endpoints from S3.

## 4. Re-sequencing guidance

If capacity drops, protect the critical path and defer P2 tasks (TS-014, TS-040, TS-053, TS-054, TS-055) only with product-owner approval. Never defer TS-034, TS-035, TS-043 or TS-044 — they enforce the approved seat-safety and payment rules.

## Approval

This dependency map is proposed and must stay consistent with `DEVELOPMENT-BACKLOG.md` and `SPRINT-PLAN.md` when tasks change.
