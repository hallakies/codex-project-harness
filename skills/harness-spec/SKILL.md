---
name: harness-spec
description: Turn a feature idea, bug fix, or maintenance outcome into a bounded executable spec in spec/spec.md. Use before substantive implementation when acceptance criteria, scope, constraints, verification, or rollback are not already explicit. This skill writes the spec and does not implement it.
---

# Harness Spec

Produce an implementation-ready feature spec without writing application code.

## Preconditions

1. Read `spec/mission.md`. If it is missing for meaningful product work, route
   to `$harness-interview`.
2. Read active decisions and relevant learnings.
3. Read `spec/SPEC_TEMPLATE.md`.

## Interview

Ask one question at a time:

1. What outcome should change for the user or system?
2. Who encounters it and in what context?
3. What are the three most important required behaviors?
4. What observable criteria prove completion?
5. Which constraints apply: data, auth, payments, integrations, latency,
   accessibility, privacy, compatibility, or cost?
6. What is explicitly out of scope?
7. Which automated and manual checks will prove the result?
8. What could fail, and how can the change be rolled back?

Challenge conflicts with mission non-goals. Move optional complexity out of
scope unless it is required for acceptance.

## Output

1. Write `spec/spec.md` with outcome, behavior, acceptance criteria,
   constraints, verification, exclusions, and rollback.
2. Map each acceptance criterion to at least one verification method.
3. Record material scope or dependency choices in `decisions/`.
4. Present the final scope for confirmation.
5. Stop after confirmation and direct implementation through
   `$harness-implement`.
