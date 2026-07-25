---
name: harness-implement
description: Implement an approved spec in small verified slices while respecting project guidance, active decisions, tests, and scope boundaries. Use when spec/spec.md is confirmed and the user asks to build, fix, or change the described behavior.
---

# Harness Implement

Implement the active spec completely and keep every step verifiable.

## Preconditions

1. Read the full instruction chain, `spec/mission.md`, `spec/spec.md`, active
   decisions, and relevant learnings.
2. Inspect the code and existing tests before proposing new structure.
3. For frameworks or SDKs whose checked-in documentation may differ from model
   knowledge, read the local or official version-matched documentation first.
4. Refuse scope that conflicts with mission non-goals until the mission or spec
   is deliberately revised.

## Execution

1. Translate acceptance criteria into small implementation slices.
2. Identify the evidence that will prove each slice before editing.
3. For bugs or behavior-preserving refactors, add or identify a regression test
   before changing behavior.
4. Reuse current boundaries, utilities, patterns, and dependencies.
5. Implement the smallest complete slice.
6. Run the narrowest relevant check and fix failures before continuing.
7. Repeat until every acceptance criterion is satisfied.
8. Run the complete `$harness-verify` workflow.

## Records

- Record a learning after a non-obvious debugging result, repeated failure, or
  reusable pattern.
- Record a decision after choosing a dependency, data model, public interface,
  trust boundary, persistence strategy, or hard-to-reverse architecture.
- Do not record typos, import cleanup, or facts already documented.

## Completion

Report changed files, satisfied acceptance criteria, verification evidence,
known gaps, and remaining risks. Recommend `$harness-review`; do not silently
push or deploy.
