---
name: harness-learn
description: Record, list, or search durable project learnings in learnings/. Use after solving a non-obvious bug, discovering a reusable project pattern or tool constraint, preventing a repeated mistake, or when the user asks what the project has learned.
---

# Harness Learn

Store only knowledge likely to change future work.

## Add

1. Capture the situation, the non-obvious learning, and what to do next time.
2. Classify it as `bug`, `pattern`, `tool`, or `tip`.
3. Use `learnings/TEMPLATE.md`.
4. Write `learnings/YYYY-MM-DD-<slug>.md` with `source: manual` or the active
   harness workflow.
5. Search for an existing equivalent first; update it instead of duplicating.

Record automatically, without interrupting the user, after:

- Diagnosing and fixing a non-obvious failure.
- Correcting a failed verification through reusable insight.
- Discovering a repository-specific constraint.
- Finding the same mistake a second time.

Do not record typos, transient command output, generic programming knowledge,
or speculation.

## List and search

- List learnings newest first with date, category, source, and title.
- Search filenames and content, rank exact and active-context matches first,
  and summarize rather than dumping files.
- Read relevant learnings at the start of related implementation or
  maintenance work.
