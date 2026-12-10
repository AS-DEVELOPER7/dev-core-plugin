# Dev Core — Full-Stack Engineering Plugin for Antigravity

A portable, token-efficient full-stack engineering system for **Google Antigravity** combining **7 progressive-disclosure skills**, **5 specialist Antigravity subagents**, and an optional **OpenAI Codex CLI MCP bridge (`dev-core-codex`)** for cross-model planning, system design, and OWASP security reviews.

## How It Works

```mermaid
flowchart LR
  U["User Request"] --> C["Antigravity Coordinator"]
  C -->|"Trivial <= 3 files"| FP["Fast Path (Direct Edit + Verify)"]
  C -->|"Broad Repo"| R["researcher (flash, read-only)"]
  R --> X["dev-core-codex MCP (read-only Plan & Design)"]
  C -->|"Non-trivial > 3 files"| X
  X --> A["User Plan Approval"]
  A --> FE["frontend-engineer (Web / RN / SwiftUI / Compose)"]
  A --> BE["backend-engineer (APIs / DB / Auth / DevOps)"]
  FE --> Q["qa-verifier (flash, Build & Tests)"]
  BE --> Q
  BE -->|"High-Risk / PR Review"| CR["dev-core-codex + code-reviewer (OWASP Audit)"]
```

---

## Install on Any PC (macOS, Linux, or Windows)

### Prerequisites
- **Google Antigravity** installed
- **Node.js 18+** on `PATH` (`node -v`) — `dev-core` has **zero npm dependencies**
- *(Optional)* **OpenAI Codex CLI** (`@openai/codex`) for cross-model planning & reviews

> **No Codex CLI or OpenAI access on a work PC?** `dev-core` degrades gracefully: the Coordinator plans directly and `code-reviewer` handles code/OWASP reviews with zero extra setup.

### 1. Clone into Antigravity’s Global Plugin Directory
Global installation enables `dev-core` across **all projects** on that PC automatically.

**macOS / Linux:**
```bash
mkdir -p ~/.gemini/config/plugins
git clone https://github.com/AS-DEVELOPER7/dev-core-plugin.git ~/.gemini/config/plugins/dev-core
```

**Windows (PowerShell):**
```powershell
New-Item -ItemType Directory -Force "$HOME\.gemini\config\plugins"
git clone https://github.com/AS-DEVELOPER7/dev-core-plugin.git "$HOME\.gemini\config\plugins\dev-core"
```

*(Optional — per-project install instead of global: clone into `<your-project>/.agents/plugins/dev-core`.)*

Antigravity auto-discovers and enables the plugin automatically. You can inspect or toggle it anytime under **Customizations > Plugins > dev-core**.

### 2. Activate OpenAI Codex MCP *(Optional, Recommended)*
Run these 3 commands on any PC where you want cross-model Codex support:

```bash
npm install -g @openai/codex
codex login
codex login status
```

- **No OpenAI API key needed** if you sign in with a ChatGPT account (Plus / Pro / Team / Enterprise) via `codex login`. *(Use `codex login --with-api-key` only if you prefer pay-as-you-go API billing.)*
- **Zero config edits needed:** `servers/codex-mcp-server.mjs` automatically discovers `codex` from `PATH`, Homebrew, `nvm`, Volta, `fnm`, and global `npm` folders across macOS, Linux, and Windows.
- **Activate in Antigravity:** If Antigravity was already open, refresh MCP servers under **Additional Options (...) > MCP Servers** or start a new chat. Look for `dev-core_dev-core-codex` exposing `codex` and `codex-reply`.

### 3. Verify Installation
From the cloned plugin directory:
```bash
node --test tests/verify-plugin.mjs
```
Expected result: `3/3` tests passing (`0` failed) — verifies JSON manifests, `SKILL.md ≤ 95` line budgets, frontmatter, relative links, zero hardcoded user paths, and MCP bridge crash/cancellation/sandbox safety.

### 4. Pull Future Updates on Any PC
```bash
cd ~/.gemini/config/plugins/dev-core && git pull
```

---

## How to Use Day-to-Day in Antigravity

`dev-core` enforces a **plan-first, right-sized routing workflow** automatically:

1. **Trivial edits (`≤ 3` files, minor UI/CSS tweaks, obvious bug fixes):** Runs directly in the Coordinator on the **fast path** (no Codex/subagent latency).
2. **Non-trivial work (`> 3` files, 0→1 architecture, DB migrations, auth, refactors):**
   - `researcher` (`flash`) maps real files/schemas → **`dev-core-codex` (`read-only`)** designs the architecture & execution plan → Coordinator presents the concise plan for your approval.
   - Once approved, **`frontend-engineer`** and/or **`backend-engineer`** implement disjoint slices while loading the mandatory domain playbooks (`Playbooks Applied` proof).
   - **`qa-verifier` (`flash`)** runs fresh builds, linters, typechecks, and tests.
3. **3-Tier Checker Gate:**
   - **Skip (Fast Path):** `≤ 3`-file edits, minor CSS tweaks, routine bug fixes, repo lookups, docs.
   - **Always Check:** 0→1 architecture, auth/RBAC/RLS/payments, DB migrations, PR/OWASP audits, and any opt-in `workspace-write` Codex edits.
   - **Conditional Escalation:** Stubborn bugs (escalates to Codex RCA after 1 failed attempt or for race/flaky bugs), complex UI state architecture, and non-trivial browser UI checks.

### Example Prompts
- *"Design a 0→1 architecture and vertical-slice plan for a multi-tenant SaaS app with Postgres RLS."*
- *"Build the Week 2 interactive lesson screen following Apple HIG / Liquid Glass and WCAG 2.2."*
- *"Run an independent cross-model PR and OWASP security review on my uncommitted changes."*
- *"Refactor the order service and add adversarial edge-case unit and integration tests."*

### Privacy & Local Storage (Codex MCP)
- **MCP process:** Runs **100% locally** over `stdio` on your machine.
- **Session history:** Stored locally in `~/.codex/sessions/` (same store as the Codex IDE extension; does not create cloud chats in ChatGPT web). Pass `ephemeral: true` to skip saving local rollout files.
- **Model inference:** Prompts and inspected code snippets are sent to OpenAI for inference under your OpenAI/ChatGPT account privacy policy.
- **Sandbox safety:** Defaults strictly to `sandbox: "read-only"`; `workspace-write` is opt-in only after explicit plan approval on disjoint files; `danger-full-access` is blocked at the bridge level.

---

## Reference

### 6-Role Engineering Team
| Role | Engine / Model | Scope & Owned Files |
| :--- | :---: | :--- |
| **`dev-core-codex`** *(MCP)* | OpenAI Codex CLI | Planning & system design, cross-model PR/OWASP review, stubborn bug RCA, edge-case test plans |
| **`researcher`** | `flash` | Read-only codebase, schema & call-site discovery |
| **`frontend-engineer`** | `inherit` | Full client app across Web (React/Next.js/Tailwind), React Native/Expo, Swift/SwiftUI, Kotlin/Compose (UI/UX, state, API hooks, animations, 3D, a11y, Dynamic Type, RTL, colocated UI tests) |
| **`backend-engineer`** | `inherit` | Server APIs (`app/api/**`, Express/FastAPI/Go), DB schemas/migrations, auth/RBAC/RLS, business logic, native data/service layers, DevOps, colocated backend tests |
| **`code-reviewer`** | `inherit` | Read-only Staff Code & OWASP Top 10 / ASVS 5.0 security audit |
| **`qa-verifier`** | `flash` | Run-only builds, linters, typechecks, test suites & emulator checks |

### 7 Progressive-Disclosure Skills (`≤ 95` lines per `SKILL.md`)
| Skill | Covers |
| :--- | :--- |
| `skill-hub` | Central scenario router, token hygiene, and skill auditing |
| `fullstack-architect` | 0→1 greenfield architecture, REST/tRPC APIs, Postgres/indexing/zero-downtime migrations, OAuth 2.1/Passkeys/RLS, DevOps |
| `uiux-design` | Apple HIG / Liquid Glass, Vercel Web Interface Guidelines (forms, URL state, optimistic UI), Bento grids, OKLCH & vibrancy tokens, scroll/spring animations, 3D, WCAG 2.2, Dynamic Type, `Intl` & RTL |
| `code-optimization` | DRY/refactoring patterns, Google code review rubric, OWASP Top 10 / API Top 10 / ASVS 5.0, performance tuning |
| `debug-and-verify` | Root-cause debugging, unit/integration/E2E testing strategy, evidence-before-claims verification gates |
| `tech-docs` | Diátaxis READMEs, MADR 4.0 ADRs, OpenAPI 3.1 specs, runbooks, changelogs |
| `multi-agent` | 6-role topologies, Codex MCP delegation (`codex-delegation.md`), compact brief & token contracts |

### Optional Environment Variables
Set in your shell (or override in `mcp_config.json`) only when needed:

| Variable | Default | Range / Notes |
| :--- | :--- | :--- |
| `CODEX_BIN` | Auto-discovered | Explicit path to `codex` binary (`codex.exe` or `codex.js` on Windows) |
| `DEV_CORE_CODEX_TIMEOUT_MS` | `150000` ms | Clamped `5000`–`175000` ms (stays safely below Antigravity’s 180s MCP deadline) |
| `DEV_CORE_CODEX_MAX_CONCURRENT` | `2` | Clamped `1`–`8` parallel Codex subprocesses |

### Troubleshooting
- **`Codex CLI not found`**: Run `npm i -g @openai/codex` and `codex login`, or set `CODEX_BIN` to the output of `which codex` (`where codex` on Windows).
- **`Codex CLI timed out`**: Scope the prompt to specific files and use `reasoning_effort: "medium"` for multi-file plans/audits (reserve `high` for narrow 1–5 file audits).
- **MCP tools not showing up**: Open **Additional Options (...) > MCP Servers** in Antigravity to refresh, or start a new chat.
- **Work PC blocks OpenAI**: Do nothing — `dev-core` automatically uses Coordinator planning + `code-reviewer` without Codex.

## License
[MIT](./LICENSE)
