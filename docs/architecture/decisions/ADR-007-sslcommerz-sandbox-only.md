# ADR-007: SSLCOMMERZ Sandbox Only

**Status:** Accepted (fixed by product owner)

## Context
The project is a learning/portfolio build with no real money. The product owner specified SSLCOMMERZ as the payment provider and forbade suggesting replacements.

## Decision
Integrate only SSLCOMMERZ **sandbox**. No live merchant account, no card data stored, no refunds.

## Alternatives considered
- **Live SSLCOMMERZ:** rejected by scope — real money and business documents needed.
- **Another provider:** explicitly forbidden.

## Trade-offs
- Advantage: safe practice, realistic integration, no financial risk.
- Disadvantage: cannot validate real transactions.

## Consequences
Payment Module calls only sandbox endpoints. Ticket is labelled simulated. Verification method remains a separate open decision.
