# Staff Code Review Rubric (Google Engineering Practices + P0–P3)

Objective, high-signal review standard focused on improving overall code health over time — fast turnaround, zero ego, zero stylistic bike-shedding.

## 1. Prime Directive (Google Engineering Practices)
- Approve a change once it **definitely improves overall code health**, even if it isn't personally "perfect" — never block on personal style preferences not in a style guide.
- Distinguish clearly between **blocking defects** (`P0`/`P1`) and **non-blocking suggestions** (`P2`/`Nit`).
- Every finding MUST cite exact `file:line`, explain the concrete failure mode, and suggest a minimal fix.

## 2. Severity Classification
- **`P0 — Blocker (Must Fix Before Merge)`**:
  - Security vulnerability (BOLA/IDOR, injection, XSS/SSRF, leaked secrets/PII, broken AuthZ).
  - Data loss, corruption, destructive non-reversible migration, or crash on common path.
  - Broken build, failing tests, or clear functional regression.
- **`P1 — High (Fix Before Merge Unless Explicitly Deferred)`**:
  - Race conditions, missing idempotency on mutations, unhandled promise/network/null failures.
  - Severe performance regression (N+1 queries, unbounded memory/fetch, missing index on hot table, main-thread UI freeze).
  - Breaking API contract or backward-incompatible rolling deploy change.
  - Missing accessibility (WCAG 2.2) or broken i18n/RTL on user-facing UI.
- **`P2 — Medium (Recommended Cleanup)`**:
  - Duplicated logic/styles that should reuse existing utilities/components (DRY).
  - High cognitive complexity, deep nesting, dead code/unused props, missing regression test for edge case.
- **`Nit` (Optional)**: Naming polish or minor readability tweak — explicitly labeled `Nit:` so the author knows it is non-blocking.

## 3. Full-Stack Review Checklist
1. **Correctness & Edge Cases**: Empty arrays, `null`/`undefined`, zero/negative numbers, timezone/locale formatting, pagination boundaries, partial failures.
2. **Concurrency & State**: Check-then-act races, stale React closures, double-submit mutations, DB transaction scope (no HTTP inside DB tx), optimistic locking.
3. **Security & Privacy**: Input validation at boundary, server-side AuthZ, explicit output DTOs, sanitized HTML/SVG, no secrets/PII in logs.
4. **Performance & Resources**: N+1 queries, missing DB indexes, unclosed streams/cursors/listeners/coroutines, unnecessary re-renders, bundle bloat.
5. **Compatibility & Rollback**: Safe Expand-Contract DB migration, API backward compatibility for older mobile/web clients, feature flag or clean rollback path.
6. **Tests & Verification**: Does the diff include a test that would fail if the fix were reverted? Did the author run fresh build/lint/test commands?
