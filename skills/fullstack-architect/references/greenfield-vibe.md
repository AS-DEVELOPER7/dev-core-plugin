# Greenfield Vibe-Coding Blueprint (0 → 1 Without Tech Debt)

How to scaffold and ship a complete full-stack application rapidly while keeping production-grade structure, security, and maintainability.

## 1. Vertical-Slice Architecture (Feature-First, Not Layer-Soup)
Avoid scattering a single feature across 10 distant folders. Co-locate each domain slice:
```text
src/
├── modules/
│   ├── auth/          # routes, service, repo, schema/zod, tests
│   ├── billing/       # routes, service, webhooks, idempotency, tests
│   └── projects/      # routes, service, repo, dto, tests
├── shared/
│   ├── db/            # client, migrations, transaction helpers
│   ├── http/          # RFC 9457 error handler, rate limiter, auth middleware
│   ├── telemetry/     # structured logger, OTel tracing
│   └── config/        # typed env validation (Zod/Pydantic) at boot
└── ui/ (or web/ / mobile/)
    ├── tokens/        # OKLCH color & typography CSS/theme tokens
    ├── components/    # shared atoms/molecules (Button, Input, Modal, EmptyState)
    └── features/      # feature views consuming typed API client
```

## 2. Modern Default Stack Choices (Pick Only What Fits)
- **Web Full-Stack (TS)**: Next.js App Router or Vite + React/TypeScript, Tailwind CSS v4 (OKLCH tokens), Zod validation, Drizzle/Prisma + PostgreSQL, Vitest + Playwright.
- **Standalone Backend**: Node/Fastify/Hono (TS), FastAPI (Python + Pydantic v2 + SQLAlchemy 2), or Go (`net/http`/`chi` + `sqlc`).
- **Mobile**: React Native + Expo (Reanimated, FlashList, Expo Router) or Native Android (Kotlin + Jetpack Compose/Material 3 + Room/Coroutines) / iOS (SwiftUI).

## 3. Fail-Fast Configuration & Secrets Hygiene
- Validate ALL environment variables at startup with a typed schema (Zod / Pydantic `BaseSettings`); crash immediately on boot if a required secret is missing.
- Commit `.env.example` with placeholder keys; add `.env*` (except `.env.example`) to `.gitignore` on commit 1.
- Never hardcode credentials, API keys, or production URLs in client bundles.

## 4. 0→1 Vertical-Slice Execution Sequence
1. **Slice 0 (Skeleton)**: Typed env config, DB connection + first migration, RFC 9457 error middleware, `/healthz`, linter/typecheck/test scripts.
2. **Slice 1 (Auth & Core Entity)**: End-to-end Auth + primary CRUD entity (DB → API → UI with all 5 states → 1 integration test). Verify live before moving on.
3. **Slice 2+ (Domain Features)**: Add each feature vertically with its own validation schema, authorization check, and regression test.
4. **Hardening Pass**: Run `dev-core-codex` (+ `code-reviewer` on P0-critical systems) against OWASP Security Shield + `qa-verifier` for full build/test/CWV check.

## 5. Common Vibe-Coding Traps to Prevent
- Skipping server-side authorization because "the UI hides the button."
- Letting AI dump business logic directly inside React components or route handlers instead of pure service modules.
- Returning raw ORM models (leaking `passwordHash`, internal flags) instead of explicit response DTOs.
- Deferring error states, loading skeletons, and empty states until "later."
