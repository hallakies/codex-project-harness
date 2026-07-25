---
name: harness-help
description: Inspect the current repository and give a concise state-aware next step for the Codex Project Harness. Use when the user asks what to do next, how the harness works, which harness skill to use, or says they are blocked or unsure.
---

# Harness Help

Inspect quietly, then give the smallest useful next action.

## Inspect

- Harness config and installed mode.
- `spec/mission.md` and `spec/spec.md`.
- Git status and current branch.
- Latest verification record.
- Active decisions and recent learnings.
- Available project verification commands.

## Route

- No harness config: `$harness-init`.
- No mission and meaningful product work: `$harness-interview`.
- Mission but no active spec: `$harness-spec`.
- Confirmed spec with incomplete criteria: `$harness-implement`.
- Changed code without current green evidence: `$harness-verify`.
- Green verification without final review: `$harness-review`.
- Approved and ready for delivery: `$harness-ship`.
- General health or dependency work: `$harness-maintain`.
- Architecture choice: `$harness-architecture`.
- Reusable discovery: `$harness-learn`.
- Material tradeoff: `$harness-decision`.

Answer the user's specific question first. Do not dump the entire manual unless
asked.
