---
name: harness-init
description: Initialize or refresh the Codex Project Harness in a software repository without overwriting existing project guidance. Use when a repository is new to the harness, when the user asks to set up Codex guardrails, or when a portable harness copy needs refreshing.
---

# Harness Init

Initialize the current repository with durable, stack-aware Codex guardrails.

## Procedure

1. Find the repository root and inspect existing `AGENTS.md`, `.codex/`,
   `.agents/`, package manifests, lockfiles, and verification scripts.
2. If `.codex-harness/config.json` exists, run `codex-harness status .` and
   report the current mode instead of blindly reinitializing.
3. Prefer the globally installed command:

   ```bash
   codex-harness init .
   ```

4. If `codex-harness` is unavailable but this skill came from a portable
   project copy, preserve the existing scaffold and explain that refreshes must
   run from the original harness repository:

   ```bash
   node /path/to/codex-project-harness/scripts/harness.mjs init --portable --refresh .
   ```

5. Read the generated `.codex-harness/config.json`. Verify that its commands
   match the project's actual toolchain; edit the config only when detection is
   incomplete.
6. Tell the user to review and trust the project hook with `/hooks`, then start
   a new Codex task so newly copied skills are discovered.

## Safety

- Preserve all content outside marker-bounded harness sections.
- Never replace an existing non-harness skill, hook, or script.
- Do not create a mission or feature spec on the user's behalf during init.
- Do not install dependencies merely to make a guessed verification command
  available.
