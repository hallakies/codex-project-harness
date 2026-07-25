---
name: harness-ship
description: Prepare and execute a release by verifying, reviewing, committing, pushing, and checking the deployment or release result. Use only when the user asks to ship, release, publish, deploy, push, or otherwise deliver completed changes.
---

# Harness Ship

Ship only verified and reviewed work. Invocation authorizes normal release
steps, but not unrelated infrastructure or destructive changes.

## Gate

1. Run `$harness-verify`.
2. Run `$harness-review` if no current review covers the final diff.
3. Stop on Critical findings. Resolve or obtain an explicit risk decision for
   remaining Warnings.
4. Confirm the diff contains only intended files and no secrets, generated
   junk, or unrelated user changes.

## Delivery

1. Determine the repository's branch, remote, release, and deployment
   conventions from instructions and existing automation.
2. Stage only intended paths.
3. Create a commit whose first line states why the change exists. Include
   constraints, rejected alternatives, tests, and known gaps when they add
   durable value.
4. Push the current branch when requested by the ship action and an upstream is
   unambiguous.
5. Use the project's established release/deployment path. Do not invent a
   provider or create production infrastructure without authority.
6. Inspect CI or deployment status when a supported tool or command is
   available.

## Output

Report commit, branch, push target, release/deployment result, verification
evidence, and any follow-up. Record one non-duplicative learning if the release
revealed a reusable issue.
