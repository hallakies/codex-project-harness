---
name: harness-interview
description: Define or revise a project's durable mission through a one-question-at-a-time interview and write spec/mission.md. Use when starting a project, changing its audience or direction, or when meaningful product work lacks an agreed mission. This skill defines direction only and does not implement features.
---

# Harness Interview

Define the project compass. Do not implement code or write a feature spec.

## Preconditions

- Read the closest `AGENTS.md`.
- Read `spec/MISSION_TEMPLATE.md` and any existing `spec/mission.md`.
- Read active project-scope decisions when they exist.

## Interview

Ask one question at a time and pursue only unresolved ambiguity:

1. What is the product or project in one sentence?
2. Who is it for?
3. What problem does it solve or value does it create?
4. Which two or three principles must guide tradeoffs?
5. What is explicitly out of scope at the current stage?
6. Which stage best describes it: MVP, growth, scale, or maintenance?

Offer concrete alternatives when the user is unsure. Do not turn the interview
into a questionnaire dump.

## Output

1. Draft `spec/mission.md` using `spec/MISSION_TEMPLATE.md`.
2. Show the material choices and obtain confirmation before treating the
   mission as active.
3. Record confirmed core principles and non-goals in
   `decisions/YYYY-MM-DD-mission-<slug>.md` with `scope: project`.
4. If an earlier mission decision is replaced, mark it `superseded` and link
   the replacement.
5. End by directing the next feature through `$harness-spec`.
