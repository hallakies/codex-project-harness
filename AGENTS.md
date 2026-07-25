# Codex Project Harness

This repository distributes reusable Codex skills, hooks, and project
scaffolding. Keep the global and portable installation paths behaviorally
equivalent.

## Working agreements

- Do not make a skill depend on a specific application framework unless its
  description explicitly says so.
- Preserve existing user files when initializing a project. Merge marker-bound
  sections and refuse ambiguous overwrites.
- Keep project initialization idempotent.
- Add no runtime dependency without a concrete portability need.
- Run `npm test` and `npm run validate` after changing scripts, skills, hooks,
  templates, or the plugin manifest.
- Forward-test changed workflows in a disposable repository before release.

## Release checks

1. Validate every `SKILL.md` and `agents/openai.yaml`.
2. Validate `.codex-plugin/plugin.json` and hook JSON.
3. Test global installation against a temporary home.
4. Test portable initialization against both an empty repo and a repo with an
   existing `AGENTS.md`.
5. Confirm no generated test state is included in the repository.
