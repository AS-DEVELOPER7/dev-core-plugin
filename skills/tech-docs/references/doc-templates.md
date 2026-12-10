# Documentation Templates (Diátaxis, MADR 4.0, OpenAPI 3.1, Runbooks)

Industry-standard templates structured around user intent and machine-readability.

## 1. Diátaxis 4-Quadrant Structure
Never mix these four modes in a single document:
- **Tutorial** *(Learning-oriented)*: Guided hands-on path from zero to first working result.
- **How-to Guide** *(Goal-oriented)*: Concise recipe solving one specific real-world task.
- **Reference** *(Information-oriented)*: Exact, dry specs (OpenAPI 3.1, CLI flags, env vars, DB schema).
- **Explanation** *(Understanding-oriented)*: Architecture, trade-offs, and "why" (ADRs, design docs).

## 2. MADR 4.0 (Architecture Decision Record)
```markdown
# [ADR-0001] Short Title of Decision
- **Status**: Proposed | Accepted | Deprecated | Superseded by ADR-XXXX
- **Date**: YYYY-MM-DD

## Context and Problem Statement
2–3 sentences describing the technical/business context and exact problem.

## Decision Drivers
- Driver 1 (e.g., zero-downtime migration requirement)
- Driver 2 (e.g., strict multi-tenant isolation)

## Considered Options
1. Option A
2. Option B

## Decision Outcome
Chosen option: **Option A**, because [concise rationale].

### Consequences
- **Good**: ...
- **Bad / Trade-offs**: ...

## Pros and Cons of Options
### Option A
- Good, because ...
- Bad, because ...
```

## 3. OpenAPI 3.1 Snippet (JSON Schema Draft 2020-12 + Webhooks)
```yaml
openapi: 3.1.0
info:
  title: Service API
  version: 1.0.0
paths:
  /v1/orders:
    post:
      summary: Create order (idempotent)
      parameters:
        - name: Idempotency-Key
          in: header
          required: true
          schema: { type: string, format: uuid }
      responses:
        "201":
          description: Created
        "422":
          description: Validation error (RFC 9457)
          content:
            application/problem+json:
              schema: { $ref: "#/components/schemas/ProblemDetails" }
webhooks:
  orderStatusChanged:
    post:
      summary: Async order status webhook (HMAC-SHA256 signed)
components:
  schemas:
    ProblemDetails:
      type: object
      required: [type, title, status]
      properties:
        type: { type: string, format: uri }
        title: { type: string }
        status: { type: integer }
        detail: { type: [string, "null"] } # OpenAPI 3.1 JSON Schema nullability
```

## 4. Operational Runbook & Postmortem Essentials
- **Runbook**: Alert trigger → Impact → Immediate Triage Commands (copy-pasteable) → Mitigation/Rollback Steps → Escalation Owner.
- **Blameless Postmortem**: Summary & Severity → Timeline (UTC) → Root Cause (5 Whys) → What Went Well / Poorly → Action Items (Owner + Due Date).
