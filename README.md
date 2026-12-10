# Dev Core — Full-Stack Engineering Plugin for Antigravity

A portable, token-efficient full-stack engineering system for Google Antigravity combining **7 progressive-disclosure skills**, **5 specialist Antigravity subagents**, and an optional **OpenAI Codex CLI MCP bridge (`dev-core-codex`)** for cross-model planning and code/OWASP security review.

## What’s Included

### 6-Role Engineering Team
| Role | Engine / Model | Responsibility |
| :--- | :---: | :--- |
| **`dev-core-codex`** *(optional MCP)* | OpenAI Codex CLI | Non-trivial Planning & System Design, cross-model PR/OWASP audits, stubborn bug RCA, adversarial test plans (`read-only` default; opt-in `workspace-write`) |
| **`researcher`** | `flash` | Fast read-only codebase, schema & call-site discovery |
| **`frontend-engineer`** | `inherit` | Entire client app across Web (React/Next.js/Tailwind), React Native/Expo, Swift/SwiftUI, Kotlin/Compose (UI/UX, state, API hooks, Apple HIG / Liquid Glass, WCAG 2.2, Dynamic Type, RTL) |
| **`backend-engineer`** | `inherit` | Server APIs, DB schemas/migrations, auth/RBAC/RLS, core business logic, native data/service layers, DevOps |
| **`code-reviewer`** | `inherit` | Independent Staff-level code & OWASP security review (`read-only`) |
| **`qa-verifier`** | `flash` | Fresh build, lint, typecheck, test & emulator execution (`run-only`) |

### 7 On-Demand Skills (`≤ 95` lines per `SKILL.md`)
`skill-hub` · `fullstack-architect` · `uiux-design` (incl. Apple HIG & Vercel Web craft) · `code-optimization` · `debug-and-verify` · `tech-docs` · `multi-agent`

---

## Install on Any PC (macOS / Linux / Windows)

### Prerequisites
- **Node.js 18+** on `PATH` (for the zero-dependency `dev-core-codex` MCP bridge & test suite)
- *(Optional)* **OpenAI Codex CLI** (`npm i -g @openai/codex`) + `codex login` (uses your ChatGPT subscription or `OPENAI_API_KEY`)

> **No Codex CLI or OpenAI access on a work PC?** `dev-core` degrades gracefully: the Coordinator handles planning directly and `code-reviewer` handles reviews with zero setup required.

### 1. Clone into Antigravity’s Global Plugin Directory
**macOS / Linux:**
```bash
mkdir -p ~/.gemini/config/plugins
git clone <your-repo-url> ~/.gemini/config/plugins/dev-core
```

**Windows (PowerShell):**
```powershell
New-Item -ItemType Directory -Force "$HOME\.gemini\config\plugins"
git clone <your-repo-url> "$HOME\.gemini\config\plugins\dev-core"
```

*(Alternatively, install per-repository under `.agents/plugins/dev-core/`.)*

### 2. Optional: Enable Cross-Model Codex MCP
```bash
npm install -g @openai/codex
codex login
codex login status
```
`dev-core` auto-discovers `codex` from `PATH` as well as common Homebrew, nvm, Volta, fnm, and global npm locations.

---

## Optional Environment Variables
Configure in your shell or override in `mcp_config.json` only if needed:
- `CODEX_BIN`: Explicit path to the `codex` binary (auto-discovered by default).
- `DEV_CORE_CODEX_TIMEOUT_MS`: Per-call timeout in ms (default `150000`, clamped `5000–175000` to stay safely below Antigravity’s 180s MCP deadline).
- `DEV_CORE_CODEX_MAX_CONCURRENT`: Max parallel Codex subprocesses (default `2`, range `1–8`).

## Verify Installation / Run Tests
From the plugin root:
```bash
node --test tests/verify-plugin.mjs
```
Validates MCP protocol resilience, cancellation/timeout cleanup, sandbox enforcement, JSON/frontmatter integrity, `SKILL.md ≤ 95` line budgets, relative reference links, and zero hardcoded machine paths.

## Troubleshooting
- **`Codex CLI not found`**: Install with `npm i -g @openai/codex`, or set `CODEX_BIN` to the output of `which codex` (`where codex` on Windows).
- **`Codex CLI timed out`**: Scope the prompt to specific files and use `reasoning_effort: "medium"` for multi-file tasks (reserve `high` for narrow 1–5 file audits).
- **MCP tools not visible yet**: Refresh MCP servers in Antigravity (**Additional Options (...) > MCP Servers**) or start a new chat.
