---
name: harness-verify
description: Run all project-configured type, lint, test, build, static, and diff checks and fix failures until they pass. Use after code changes, before claiming completion, before review, and before shipping.
---

# Harness Verify

Treat verification as evidence, not ceremony.

## Procedure

1. Read `.codex-harness/config.json`.
2. Run:

   ```bash
   node .codex-harness/scripts/verify-project.mjs
   ```

3. On failure, read the complete error, diagnose the root cause, make the
   smallest in-scope fix, and rerun the failing check.
4. Repeat until the complete verification command passes.
5. Compare `spec/spec.md` acceptance criteria with actual tests or manual
   evidence. Configured commands passing does not prove an untested criterion.
6. Run any required manual or browser checks and state exactly what was
   observed.

## Missing configuration

If `.codex-harness/config.json` is missing, use `$harness-init`. If a required
project check exists but is absent from the config, add it before claiming
completion. Do not install a new checker unless the user requested it or the
project already declares it.

## Output

List each check and result, manual evidence, gaps that could not be tested, and
remaining risk. Never say "done" while a required check is red.
