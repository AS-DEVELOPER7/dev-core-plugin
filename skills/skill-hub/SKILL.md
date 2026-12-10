---
name: skill-hub
description: >-
  Central skill manager and task router for dev-core. Use to route any coding,
  architecture, UI/UX, review, debugging, or documentation request to the right
  skill and reference playbook, or to create, audit, prune, and optimize skills
  under strict token budgets.
---

# Skill Hub — Central Router & Skill Governance

Use this skill as the single control plane for routing complex work and maintaining a lean, zero-bloat skill ecosystem.

## 1. Quick Routing Table
| Task Domain | Primary Skill | Open Only Needed Reference(s) |
| :--- | :--- | :--- |
| **0→1 app / vibe-coding / backend / DB / auth / DevOps** | `fullstack-architect` | `greenfield-vibe.md`, `backend-api.md`, `database-data.md`, `auth-identity.md`, `devops-reliability.md` |
| **Refactor / simplify / code review / security audit / perf** | `code-optimization` | `security-shield.md`, `code-review-rubric.md`, `patterns.md`, `performance-tuning.md` |
| **Web, Mobile, or Apple-native UI/UX / HIG / Forms / RTL** | `uiux-design` | `web-interface-craft.md`, `apple-hig.md`, `modern-design-systems.md`, `color-grading-tokens.md`, `animations-scroll.md`, `interactive-3d-media.md`, `mobile-rtl-accessibility.md` |
| **Bug investigation / test suites / release verification** | `debug-and-verify` | `root-cause-debugging.md`, `testing-strategy.md`, `verification-gates.md` |
| **README / ADR / OpenAPI / runbook / changelog** | `tech-docs` | `doc-templates.md`, `doc-quality-rules.md` |
| **Multi-module parallel work / Codex & subagent orchestration** | `multi-agent` | `codex-delegation.md`, `orchestration-patterns.md`, `prompt-and-budget-contracts.md` |

## 2. Managing & Auditing Skills
When the user asks to add, update, or clean up skills:
1. **Inventory first**: Check the active `dev-core` plugin `skills/` directory and workspace `.agents/skills/` for overlaps.
2. **Enforce Token Hygiene**:
   - Every `SKILL.md` MUST stay **≤ 95 lines** (gates, checklists, reference index only).
   - Move bulky examples, templates, and deep specs to `references/*.md` (one-level progressive disclosure).
   - Never duplicate built-in Antigravity skills or general LLM knowledge.
3. **Prefer extending over proliferating**: Add a new `references/<topic>.md` to an existing skill before creating a new top-level skill.
4. **Verify**: Check line counts (`wc -l`) and confirm all relative reference links resolve.

## 3. On-Demand References
- [Skill Standards & Token Budget](./references/skill-standards.md)
- [Full Scenario Routing Playbook](./references/routing-playbook.md)
