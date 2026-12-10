---
name: multi-agent
description: >-
  Token-efficient multi-agent orchestration using Context Engineering, the
  dev-core 5-subagent roster (researcher, frontend-engineer, backend-engineer,
  code-reviewer, qa-verifier), and the dev-core-codex MCP server
  (Architect/Planner & Cross-Model Reviewer). Use when coordinating planning,
  parallel frontend/backend slices, broad audits, or cross-model reviews.
---

# Multi-Agent — Token-Efficient Orchestration

Scale across large tasks with isolated contexts, clear domain ownership, mandatory playbook enforcement, and cross-model diversity while keeping coordinator context clean.

## 1. When to Stay Single-Agent vs Delegate
- **Fast Path — Single-Agent (Default)**: Trivial edits/fixes ≤ 3 files, minor UI/CSS tweaks, quick lookups, or docs. Zero subagent/MCP overhead.
- **Delegate to `dev-core-codex` MCP (`read-only` default)**:
  - Non-trivial **Planning & System Design** (> 3 files, 0→1 architecture, DB/auth, refactors).
  - **PR / Diff Code Review & OWASP Security Audit** (+ `code-reviewer` on P0-critical systems).
  - **Stubborn Bugs** (escalate after 1 failed fix or race/flaky bugs) & **Adversarial Edge-Case Test Plans**.
  - Opt-in `workspace-write` ONLY when explicitly approved in a plan on strictly disjoint paths.
- **Spawn Antigravity Subagents**:
  - Broad codebase/schema discovery → `researcher` (`flash`).
  - Frontend, mobile, or native UI/client app (Web, RN, SwiftUI, Compose) → `frontend-engineer` (`inherit`).
  - Backend APIs, DB migrations, auth/RBAC/RLS, core logic, DevOps → `backend-engineer` (`inherit`).
  - P0-critical secondary review → `code-reviewer` (`inherit`).
  - Build/lint/test/E2E/emulator verification runs → `qa-verifier` (`flash`).

## 2. Context Engineering & Playbook Guardrails
1. **Model Tiering**: Default `researcher`/`qa-verifier` to `flash`, `frontend-engineer`/`backend-engineer`/`code-reviewer` to `inherit`, and `dev-core-codex` to `sandbox: "read-only"`.
2. **Mandatory Best-Practice Playbooks**: Every subagent & Codex brief MUST list the exact applicable `dev-core` skill/reference paths (`SKILLS / PLAYBOOKS TO APPLY`), and agents MUST report `Playbooks Applied`.
3. **Context Isolation & Masking**: Pass only exact `file:line` context, constraints, and acceptance criteria; require compact returns (`≤ 30 lines`, `file:line`, exit codes).
4. **Disjoint Ownership**: Pair `frontend-engineer` (`client/**`) and `backend-engineer` (server/DB) on strictly non-overlapping paths; never overlap with opt-in `workspace-write` Codex.
5. **Reactive Wakeup**: Launch subagents and stop polling; wait for completion notifications.

## 3. On-Demand References (Read Only What Applies)
- [Codex CLI MCP Delegation Playbook](./references/codex-delegation.md)
- [Orchestration Topologies & Parallel Patterns](./references/orchestration-patterns.md)
- [Subagent Brief Templates & Token Budget Contracts](./references/prompt-and-budget-contracts.md)
