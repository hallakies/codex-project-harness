---
name: harness-review
description: Review current changes through automatically selected code, design, product, developer-experience, customer-support, infrastructure, QA, and security profiles. Use before release, when the user requests a code or product review, or when risk warrants an independent findings-first assessment. Review only unless the user also asks for fixes.
---

# Harness Review

Review changed behavior and report actionable findings before summaries.

## Scope

1. Collect unstaged, staged, untracked, and branch changes.
2. Read `spec/mission.md`, `spec/spec.md`, relevant decisions, and project
   instructions.
3. Read [profiles.md](references/profiles.md) completely.
4. Select profiles from changed paths and risk:
   - Code for source changes.
   - Design and customer-support for user-facing UI.
   - Product for mission, spec, or scope changes.
   - Developer experience for setup, docs, scripts, and public APIs.
   - Infrastructure for server, dependency, environment, database, or deploy
     changes.
   - QA for behavior and test changes.
   - Security for auth, input, secrets, permissions, external calls, and
     sensitive data.
5. Use all profiles only when the user explicitly requests a comprehensive
   audit or change breadth warrants it.

## Method

- Verify claims against exact files, lines, and runnable evidence.
- Report only defects, risks, regressions, or concrete omissions.
- Do not report style preferences already enforced by tools.
- Classify findings:
  - Critical: security, data loss, production outage, or core spec failure.
  - Warning: likely bug, regression, missing edge handling, or maintainability
    risk.
  - Suggestion: optional improvement with clear value.
- Resolve profile conflicts in this order: safety, correctness, user
  experience, mission alignment, maintainability.

## Output

For each finding, include severity, file and line, evidence, impact, and the
smallest safe fix. Finish with counts by profile and one verdict:

- Green: no blocking findings.
- Yellow: fix warnings before release.
- Red: stop and resolve critical findings.

If there are no findings, say so and state residual testing gaps. Do not modify
code unless explicitly asked.
