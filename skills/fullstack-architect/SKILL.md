---
name: fullstack-architect
description: >-
  Full-stack system design and 0-to-1 greenfield implementation. Use when
  vibe-coding an app from scratch, designing backend APIs, database schemas,
  migrations, authentication/authorization, caching, background jobs, or
  production deployment readiness across Web, Mobile, and Backend stacks.
---

# Full-Stack Architect — 0→1 & Backend Systems

Design and build cohesive, production-grade full-stack applications without accumulating early technical debt.

## 1. Execution Protocol
1. **Clarify Scope & Constraints**: Lock down target platform(s), core user flows, auth model, data ownership/tenancy, and deployment target. Ask only high-leverage clarifying questions.
2. **Contract-First Design (Codex-Led Planning for Non-Trivial Systems)**:
   - For non-trivial architecture, schemas, or multi-module systems, feed verified context to `dev-core-codex` (`read-only`) to design domain entities, DB schema + indexes, API contracts (OpenAPI / typed schemas), and failure modes before scaffolding UI or handlers.
   - Choose a clean vertical-slice folder structure so each feature owns its route, validation, service, and tests.
3. **Build in Verifiable Vertical Slices**:
   - Deliver Slice 1 end-to-end (DB → Auth → API → UI → Tests) before expanding breadth.
   - Keep secrets in env vars (never committed), validate all inputs at boundaries, and use RFC 9457 error responses.
4. **Harden Before Launch**: Verify idempotency, rate limits, zero-downtime migrations, health checks, observability, and clean build/test runs.

## 2. Non-Negotiable Architecture Gates
- **APIs**: Typed boundary validation, cursor pagination on unbounded lists, RFC 9457 Problem Details errors, `Idempotency-Key` on state-changing retries.
- **Data**: Parameterized queries/ORMs, composite/partial indexes for hot paths, Expand-Contract zero-downtime migrations, no N+1 queries.
- **Auth**: OAuth 2.1 + PKCE (`S256`), Passkeys/WebAuthn preferred, short-lived JWTs + rotating refresh tokens with reuse detection, server-side RBAC/RLS.
- **Ops**: 12-factor config, structured OpenTelemetry logs/traces, `/healthz` + `/readyz` probes, graceful shutdown.

## 3. On-Demand References (Read Only What Applies)
- [Greenfield Vibe-Coding Blueprint (0→1)](./references/greenfield-vibe.md)
- [Modern Backend API Engineering](./references/backend-api.md)
- [Database, Indexing & Zero-Downtime Migrations](./references/database-data.md)
- [Modern Auth, Passkeys, OAuth 2.1 & Postgres RLS](./references/auth-identity.md)
- [DevOps & Production Reliability](./references/devops-reliability.md)
