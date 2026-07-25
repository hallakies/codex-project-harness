# Review Profiles

Use only profiles relevant to the change. Evaluate violations; omit passing
checklist items.

## Code

- Type safety: unsafe casts, unchecked nulls, ambiguous contracts.
- Errors: swallowed failures, broad catches, unactionable errors.
- Boundaries: dependency direction, duplication, oversized responsibilities.
- Behavior: race conditions, stale state, compatibility breaks.
- Tests: missing regression, boundary, or failure-path coverage.

## Design

- Hierarchy: primary action and information order are obvious.
- States: empty, loading, error, success, disabled, and retry are designed.
- Interaction: keyboard, focus, touch target, and immediate feedback work.
- Responsive behavior: narrow and wide layouts remain usable.
- Accessibility: labels, semantics, contrast, motion, and non-color cues.

## Product

- Mission and explicit non-goals are respected.
- Every active acceptance criterion is satisfied.
- No unapproved scope creep or premature complexity was added.
- The main user path is short, recoverable, and understandable.

## Developer Experience

- Setup instructions match executable commands.
- Environment variables and prerequisites are discoverable.
- Public interfaces, names, and folder boundaries are predictable.
- Error messages tell maintainers what failed and what to do next.
- Documentation explains durable "why", not code-obvious "what".

## Customer Support

- User-facing errors use plain language and offer recovery.
- Destructive actions require confirmation or provide undo.
- Limits, validation, progress, and success are visible.
- New users can act from empty states without external help.
- User-controlled data can be recovered or exported when appropriate.

## Infrastructure

- Secrets stay server-side and examples stay synchronized.
- Builds, migrations, deploys, and rollbacks are safe.
- External calls have timeouts, bounded retries, and useful logs.
- Resource use, caching, indexes, and dependency size match expected scale.
- Compatibility and operational failure modes are understood.

## QA

- Happy path and acceptance criteria are demonstrably complete.
- Empty, long, invalid, repeated, concurrent, and boundary inputs are safe.
- Existing behavior is protected against regression.
- Tests assert outcomes instead of implementation trivia.
- Manual checks cover behavior automation cannot prove.

## Security

- Authentication and authorization are checked at trust boundaries.
- Inputs are validated; outputs are encoded for their context.
- Secrets, tokens, personal data, and logs are handled minimally.
- File paths, URLs, redirects, commands, and queries resist injection.
- Dependencies and external services receive only necessary privileges.
