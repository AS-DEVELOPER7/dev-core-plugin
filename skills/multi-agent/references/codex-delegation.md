# Codex CLI MCP Delegation Playbook (`dev-core-codex`)

How to combine **OpenAI Codex CLI (`dev-core-codex` MCP)** with Antigravity’s 5 specialist subagents (`researcher`, `frontend-engineer`, `backend-engineer`, `code-reviewer`, `qa-verifier`) using an **Architect–Executor** and **Cross-Model Maker-Checker** model.

## 1. Architect–Executor Division of Labor

- **Codex (`dev-core-codex`, `read-only` default)**: Owns **Planning & System Design** for non-trivial work (>3 files, 0→1 architecture, DB/auth, multi-file features, hard refactors), **Cross-Model PR/OWASP Reviews**, **Stubborn Bug RCA**, and **Adversarial Edge-Case Test Planning**.
- **Antigravity Coordinator & 5 Specialist Subagents**:
  - `researcher` (`flash`): Fast codebase/schema/call-site discovery to feed Codex real facts.
  - Coordinator (`inherit`): Clarifies user intent, presents Codex’s plan for explicit approval (Rule 1), handles trivial ≤3-file fast-path work, docs, and synthesizes findings.
  - `frontend-engineer` (`inherit`) + Browser subagent: Full client/frontend app across Web, React Native, SwiftUI, and Kotlin/Compose (UI/UX, state, client API hooks, a11y/RTL, colocated UI tests) + live browser checks.
  - `backend-engineer` (`inherit`): Server APIs, DB schemas/migrations, auth/RBAC/RLS, core logic, native data/service layers, DevOps, and colocated backend tests.
  - `code-reviewer` (`inherit`, read-only): P0-critical secondary Code & OWASP Security review.
  - `qa-verifier` (`flash`): Runs builds, linters, typechecks, and test suites for raw pass/fail proof.

## 2. 3-Tier Checker Gate (When Secondary/Checker Runs)

1. **Skip (Fast Path)**: Small edits/fixes (≤ 3 files), minor UI/CSS tweaks, routine bug fixes with obvious cause, repo discovery, build/test execution, docs.
2. **Always Run**:
   - 0→1 architecture & system design (Codex plans → Coordinator reviews & presents).
   - Auth, RBAC/RLS, payments, secrets, or database schema/migrations (Codex designs + audits final diff).
   - PR / Diff Code Review & OWASP Security Audit (Codex `read-only` primary + `code-reviewer` on P0-critical systems → Coordinator synthesizes & fixes if approved).
   - Any multi-slice or Codex-authored `workspace-write` change (Coordinator inspects `git diff` + `qa-verifier` runs suite).
   - Unit/integration test suite runs (`qa-verifier` executes suite).
3. **Conditional / Escalation Only**:
   - Complex frontend state/data architecture (Codex `read-only` plan; skip for pure styling).
   - Stubborn bugs (escalate to Codex RCA only after 1 failed attempt or for race conditions/flaky failures).
   - Hard refactors / performance tuning (Codex plan; checker always runs if Codex writes).
   - Browser visual checks (meaningful layout/responsive/interactive changes only).

## 3. MCP Tool Invocation & Safety Controls

- **Tools (`dev-core-codex`)**: `codex` (new session; returns `[threadId: ...]`) and `codex-reply` (follow-up turn using `threadId`).
- **Always pass `cwd`** set to the active workspace/project root.
- **Sandbox Policy**:
  - **Default**: `sandbox: "read-only"` (non-interactive via `codex exec`).
  - **Opt-In Write**: `sandbox: "workspace-write"` ONLY after explicit user approval in the plan, restricted to **strictly disjoint file paths** (never overlapping files Antigravity, `frontend-engineer`, or `backend-engineer` edits).
  - **Forbidden**: `danger-full-access` is blocked at the MCP bridge level.
- **Reasoning Effort & Timeout (`reasoning_effort`)**: Default to `medium` for multi-file plans, reviews, and test plans (keeps calls well inside the `150s` server / `180s` MCP client deadline); reserve `high` strictly for narrow 1–5 file security audits, migrations, or stubborn bugs.
- **Graceful Degradation (Codex Optional)**: If `dev-core-codex` is unavailable, `@openai/codex` is not installed/authenticated, or org policy restricts external OpenAI calls, never stall — fall back cleanly to Coordinator-led planning, `code-reviewer` (`inherit`) for reviews/audits, and `backend-engineer` / `frontend-engineer` for execution, noting the fallback in the plan.

## 4. Compact Codex Brief Template

Always send a self-contained brief with explicit playbook paths resolved from the active `dev-core` install root (Codex cannot see Antigravity chat history or auto-load `dev-core` skills):

```text
TASK TYPE: <System Design & Plan | Code & OWASP Review | Root-Cause Analysis | Edge-Case Test Plan | Opt-In Scoped Edit>
GOAL: <1-sentence concrete outcome>
VERIFIED CONTEXT (from researcher/files):
- <exact file:line paths, schemas, constraints>
SKILLS / PLAYBOOKS TO APPLY (Mandatory):
- <exact path(s) to the active dev-core plugin skills/... playbooks>
SCOPE: <exact paths to inspect — or exact disjoint paths allowed to edit if workspace-write; list exclusions>
REQUIREMENTS & GATES:
- Enforce all applicable gates from the listed playbooks (validation, RBAC/RLS, zero-downtime migrations, DRY, WCAG 2.2/RTL).
- Do NOT modify files (read-only) / Edit ONLY SCOPE paths (workspace-write).
RETURN FORMAT (Concise, ≤ 30 lines unless full architecture spec requested):
- Playbooks Applied + ordered plan / P0-P1-P2 findings with file:line / exact root cause & minimal fix.
```
