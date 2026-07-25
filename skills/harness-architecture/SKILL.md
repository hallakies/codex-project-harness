---
name: harness-architecture
description: Make deliberate architecture and design decisions using reversibility, boundaries, evidence, and current scale. Use when choosing code placement, module boundaries, client versus server, persistence, APIs, dependencies, data models, or when a change could create long-lived coupling.
---

# Harness Architecture

Choose the simplest reversible structure that satisfies the active spec.

## Decision frame

1. Separate deterministic questions from judgment:
   - Deterministic: builds, types, tests, lint, schema validation.
   - Judgment: boundaries, storage, dependencies, sequencing, tradeoffs.
2. Read [decision-framework.md](references/decision-framework.md).
3. Narrow judgment calls to two or three viable options.
4. Compare current need, operational cost, failure modes, reversibility, and
   migration path.
5. Prefer existing project boundaries and dependencies unless evidence shows
   they cannot satisfy the spec.
6. Delay hard-to-reverse choices until requirements justify them.
7. Record a material choice with `$harness-decision`.

## Boundary rules

- Put rules and transformations in framework-light modules.
- Keep transport, UI, persistence, and external-service details at edges.
- Make dependencies point toward stable domain behavior.
- Add abstraction after a real second implementation or volatility boundary,
  not in anticipation of one.
- Keep public APIs smaller than internal implementation surfaces.
- Hide secrets and privileged operations behind server-side trust boundaries.
- Design migrations and rollback before changing durable data.

## Output

Return the selected option, why it wins now, rejected alternatives, constraints,
risks, rollback or migration path, and the condition that should trigger
reconsideration.
