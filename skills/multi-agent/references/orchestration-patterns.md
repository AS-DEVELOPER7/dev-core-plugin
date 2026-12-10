# Multi-Agent Orchestration Topologies & Patterns

When to stay single-agent and how to orchestrate `dev-core-codex` (MCP), `researcher`, `frontend-engineer`, `backend-engineer`, `code-reviewer`, and `qa-verifier` cleanly on complex projects.

## 1. Decision Matrix: Fast Path vs Multi-Agent
| Task Shape | Topology | Why |
| :--- | :--- | :--- |
| **1–3 files, trivial fix, minor CSS tweak** | **Fast Path (Coordinator only)** | Subagent/MCP spawn latency exceeds doing it directly. |
| **Large unfamiliar repo / cross-cutting audit** | `Coordinator → researcher (flash)` | Isolates noisy search/read turns; returns ≤30-line map. |
| **0→1 architecture / full-stack feature (>3 files)** | `researcher (flash) → Codex (read-only plan) → Approval → parallel frontend-engineer + backend-engineer (inherit) → qa-verifier (flash)` | Architect–Executor split with clean client vs server boundaries. |
| **Auth, RBAC, DB migrations, or high-risk refactor** | `Codex (plan) → backend-engineer (inherit) → Codex (read-only diff review) → qa-verifier (flash)` | Cross-model maker-checker catches blind spots before merge. |
| **PR / Diff review & OWASP audit** | `Codex (read-only) [+ code-reviewer (inherit) if P0] → Coordinator synthesizes & fixes` | True cross-model diversity eliminates same-family blind spots. |
| **Parallel Full-Stack (UI + Backend/Tests)** | `Codex (contract plan) → frontend-engineer (UI) + backend-engineer or opt-in Codex (Backend/Tests) → qa-verifier (flash)` | Parallelizes cleanly across strictly disjoint directories. |
| **Many identical per-file migrations (10+)** | `run_workflow` fan-out or sharded `backend-engineer` / `frontend-engineer` | Programmatic orchestration beats manual sequential turns. |

## 2. Core Topologies

### A. Architect–Executor (Codex Plan → Parallel Client & Server Build)
1. Spawn 1–2 `researcher` (`flash`) agents in parallel if codebase context is broad.
2. Invoke `dev-core-codex` (`sandbox: "read-only"`) with verified context + required skill playbook paths to produce architecture, schemas/contracts, edge cases, and an ordered plan.
3. Coordinator reviews Codex's plan, presents a concise plan + routing summary to the user, and waits for explicit approval.
4. Author shared contract files first, then fan out disjoint slices to `frontend-engineer` (`client/**`, UI/mobile/native client) and `backend-engineer` (server APIs, DB, auth, services) — or opt-in `workspace-write` Codex only if approved.
5. Run `qa-verifier` (`flash`) for fresh build/lint/test proof (plus `browser` subagent for non-trivial web UI changes).

### B. Cross-Model Maker-Checker Loop
1. `backend-engineer` and/or `frontend-engineer` (`inherit`) implement the approved slice and run targeted unit checks.
2. `dev-core-codex` (`read-only`) audits `git diff` against `code-review-rubric.md` + `security-shield.md` (add `code-reviewer` on `inherit` for P0-critical systems).
3. Coordinator synthesizes findings and resolves any `P0`/`P1` issues.
4. `qa-verifier` (`flash`) runs the final full build, lint, and test suite and reports raw pass/fail proof.

## 3. Conflict-Prevention & Playbook Rules
- Assign **explicit disjoint file/folder boundaries** to every parallel writer (e.g., `frontend-engineer` owns `client/**` or SwiftUI/Compose views; `backend-engineer` owns `server/**`, `app/api/**`, DB migrations).
- Shared contract files (API types, OpenAPI spec, DB schema) are authored **first** before fanning out parallel writers.
- Every brief MUST list the exact `dev-core` skill playbooks to load, and writers MUST report `Playbooks Applied`.
- Whenever Codex uses `workspace-write`, Coordinator MUST inspect `git diff` and run `qa-verifier` (`flash`) before reporting done.
- Never poll subagents in a loop — launch them and end the turn to wait for reactive wakeup.
