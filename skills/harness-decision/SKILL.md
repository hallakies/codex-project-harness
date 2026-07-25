---
name: harness-decision
description: Record, list, search, or supersede durable product and technical decisions in decisions/. Use for material tradeoffs involving architecture, dependencies, data, interfaces, security, scope, or other choices whose rationale future maintainers will need.
---

# Harness Decision

Preserve why a choice was made, not merely what the code now does.

## Add

1. State the decision in one sentence.
2. Capture context, external constraints, and the forces that shaped it.
3. Record alternatives considered and why they were rejected.
4. Choose scope: `project`, `feature`, or `tech`.
5. State when the decision should be revisited.
6. Use `decisions/TEMPLATE.md` and write
   `decisions/YYYY-MM-DD-<slug>.md`.

Record automatically after a confirmed dependency, data model, public
interface, trust boundary, persistence, deployment, or major scope choice. Do
not record routine implementation details.

## Supersede

1. Mark the old record `status: superseded`.
2. Create a new active decision.
3. Add `supersedes: <old filename>` to the new record.
4. Preserve the old rationale for history.

## List and search

Show active decisions first. Label superseded records clearly and return
relevant rationale, alternatives, and revisit conditions.
