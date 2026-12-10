# Subagent Brief Templates & Token Budget Contracts

Exact Context Engineering and mandatory playbook-enforcement contracts to prevent context rot, skipped best practices, redundant reads, and runaway token bills.

## 1. 6-Role Model-Tiering & Playbook Table
| Role | Model | Tools | Mandatory Domain Playbooks (Open Only Needed) |
| :--- | :---: | :---: | :--- |
| **`researcher`** | `flash` | Read-only | Inspected domain skill; `tech-docs/references/doc-quality-rules.md` for docs. |
| **`frontend-engineer`** | `inherit` | Write + Run | `uiux-design/SKILL.md` + platform refs (`web-interface-craft.md`, `apple-hig.md`, `modern-design-systems.md`, `color-grading-tokens.md`, `mobile-rtl-accessibility.md`, `animations-scroll.md`, `interactive-3d-media.md`); `code-optimization` DRY/XSS. |
| **`backend-engineer`** | `inherit` | Write + Run | `fullstack-architect/SKILL.md` + refs (`backend-api.md`, `database-data.md`, `auth-identity.md`, `devops-reliability.md`, `greenfield-vibe.md`); `code-optimization` (`security-shield.md`, `patterns.md`, `performance-tuning.md`); `testing-strategy.md`. |
| **`code-reviewer`** | `inherit` | Read-only | `code-optimization/references/code-review-rubric.md` + `security-shield.md` (+ affected domain refs). |
| **`qa-verifier`** | `flash` | Run/Check | `debug-and-verify/references/verification-gates.md` (+ `testing-strategy.md`). |
| **`dev-core-codex`** | Codex MCP | `read-only` default | Explicit absolute paths passed in brief (architecture, OWASP review, RCA, or test strategy refs). |

## 2. Compact Subagent Brief Template
Pass ONLY what the subagent needs (never dump full conversation transcripts). Put critical constraints at the **top and bottom** (counters lost-in-the-middle):

```text
ROLE: <researcher | frontend-engineer | backend-engineer | code-reviewer | qa-verifier>
GOAL: <1-sentence concrete outcome>
SCOPE (OWNED FILES): <exact paths or globs; state explicit exclusions>
SKILLS / PLAYBOOKS TO APPLY (Mandatory):
- <exact path(s) to the active dev-core plugin skills/... playbooks>
CONSTRAINTS:
- Do not modify files outside SCOPE (or read-only if researcher/code-reviewer/qa-verifier).
- Enforce every applicable gate from the listed playbooks; if a required playbook is missing, report it.
DONE WHEN: <exact verifiable completion condition>
RETURN FORMAT: <≤ 30 lines: Playbooks Applied + file:line findings / files changed + command exit codes>
```

## 3. Observation Masking & Handoff Hygiene
- **Compress tool output**: Subagents must NEVER paste 500-line compiler logs, full JSON responses, or whole file contents into their final reply. Return only the failing assertion, exact `file:line`, and exit code.
- **Verify Playbook Proof**: Coordinator checks the `Playbooks Applied` line on every subagent return before accepting handoff.
- **Progress Artifacts**: For multi-hour or multi-session tasks, write a compact state checklist artifact (`plan.md` / `status.md`) so new sessions resume from state rather than re-reading history.
- **Batch Independent Tool Calls**: Read multiple independent files or run independent searches in parallel within a single turn to minimize turn-multiplier token overhead.
