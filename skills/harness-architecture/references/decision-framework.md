# Architecture Decision Framework

## Questions

1. What acceptance criterion requires this decision?
2. What is the smallest current scale and failure domain?
3. Which boundary owns the behavior or data?
4. Which options already fit the repository?
5. What new coupling, operations, security, or migration burden does each add?
6. How easily can each choice be reversed?
7. What evidence would make the more complex option necessary?

## Common choices

### Local versus durable storage

- Keep ephemeral or single-user state local when sharing and durability are not
  requirements.
- Add a database only for cross-device, multi-user, query, integrity, or
  durability requirements.

### Client versus server

- Keep presentation and local interaction at the client edge.
- Keep secrets, privileged data, authorization, durable writes, and untrusted
  external calls at a server boundary.

### Dependency versus local code

- Use local code for a small stable behavior.
- Add a dependency when it removes substantial complexity and has acceptable
  maintenance, security, licensing, and bundle/runtime cost.

### Split versus keep together

- Split when responsibilities change for different reasons, a boundary needs
  independent testing, or a second consumer exists.
- Keep together when separation would create indirection without independent
  behavior.

## Decision record

Capture decision, context, constraints, options, rejected alternatives,
reversibility, migration/rollback, confidence, and revisit trigger.
