# ADR-010: shadcn UI with Tailwind CSS

**Status:** Accepted (product owner approved shadcn UI)

## Context
Approved design direction: clean modern travel style, green/white identity, light theme, equal device priority, soft rounded cards, WCAG AA basics. The initial proposal was Tailwind CSS with our own components. The product owner chose shadcn UI instead.

## Decision
Use **shadcn UI components built on Tailwind CSS**. Components are copied into our repository and customised locally to match the green/white design tokens. Tailwind remains the styling foundation.

## Alternatives considered
- **Tailwind + own components (initial proposal):** simpler, but we would build accessibility details ourselves.
- **Material/UI kit:** ready components but visually different from our clean travel style and heavier.
- **Plain CSS:** easy to read but slower to keep consistent.

## Trade-offs
- Advantage: accessible, consistent components (keyboard focus, labels) that fit our design direction.
- Disadvantage: more code lives in our repo; updates are manual; we must understand components to customise them.
- shadcn does not replace Tailwind — it uses it.

## Consequences
This ADR supersedes the earlier "Tailwind + own components" proposal. Design tokens stay in one place. Accessibility still needs testing. No new vendor service is introduced.
