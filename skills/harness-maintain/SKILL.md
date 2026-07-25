---
name: harness-maintain
description: Assess and improve an existing project's health through bounded maintenance work such as dependency hygiene, dead-code removal, test gaps, documentation drift, performance risks, and operational readiness. Use for maintenance audits, upgrade preparation, recurring project health work, or "keep this project healthy" requests.
---

# Harness Maintain

Improve project health without turning maintenance into an uncontrolled
rewrite.

## Audit

1. Read mission, active decisions, recent learnings, project instructions, and
   the verification config.
2. Establish a green baseline with `$harness-verify`; distinguish pre-existing
   failures from new ones.
3. Inspect only evidence-backed areas:
   - Dependency age, advisories, and unused packages.
   - Dead code, duplication, stale flags, and obsolete compatibility layers.
   - Missing regression tests around frequently changed behavior.
   - Documentation and environment-example drift.
   - Slow checks, hot paths, unbounded work, and operational blind spots.
4. Rank findings by user impact, likelihood, repair cost, and reversibility.

## Execute

1. Write or confirm a bounded maintenance spec for anything beyond trivial
   housekeeping.
2. Protect behavior with tests before cleanup or refactoring.
3. Make one concern-focused change at a time.
4. Prefer deletion and existing patterns over new abstraction.
5. Do not combine framework upgrades, feature work, and broad refactors in one
   change unless inseparable.
6. Run narrow checks after each slice and full `$harness-verify` at the end.
7. Run `$harness-review` before release.

## Output

Report baseline, prioritized findings, changes made, deleted or simplified
elements, verification evidence, deferred work, and remaining risk.
