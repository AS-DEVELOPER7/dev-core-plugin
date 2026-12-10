# Skill Standards & Token Budget (Context Engineering)

Standards for authoring, auditing, and evolving skills in the `dev-core` plugin so the environment stays fast, accurate, and low-token.

## 1. The 4-Bucket Context Engineering Framework
1. **Write**: Persist durable decisions/plans to concise files (`AGENTS.md`, ADRs, artifacts) instead of repeating them in chat.
2. **Select**: Use crisp YAML `description` triggers so only the exact skill needed is activated.
3. **Compress**: Keep `SKILL.md` strictly declarative (gates + checklists + reference index); mask verbose examples into `references/`.
4. **Isolate**: Keep unrelated domains in separate `references/*.md` files and separate subagent contexts so unused instructions cost **0 tokens**.

## 2. Hard Structural Limits
- **`SKILL.md` cap**: **≤ 95 lines** (~500–800 tokens max when loaded).
- **One-level progressive disclosure**: `SKILL.md` → `references/<topic>.md`. Never create multi-level nested doc trees (`references/a/b/c.md`) — 1-level index→target yields higher agent retrieval accuracy.
- **Prefix stability**: Keep `rules/AGENTS.md` under ~25 lines and rarely changing so prompt-cache prefixes stay hot.
- **Zero overlap**: Before adding a new skill, check if it belongs as a `references/<topic>.md` inside an existing `dev-core` skill.
- **No generic fluff**: Never document basic language syntax or generic platitudes the model already knows; capture exact specs, failure modes, and non-negotiable gates.

## 3. Frontmatter Precision Checklist
```yaml
---
name: lowercase-kebab-case
description: >-
  Third-person summary of WHAT it does and exact triggers for WHEN to use it.
---
```
- Name matches directory name exactly.
- Description includes concrete domain keywords (e.g., `OWASP`, `OKLCH`, `RFC 9457`, `Playwright`) so routing is unambiguous.

## 4. Quarterly Skill Audit Rubric
Run via `skill-hub`:
1. Run `node --test tests/verify-plugin.mjs` from the plugin root (checks `SKILL.md` ≤ 95 lines, valid JSON/frontmatter, zero broken relative links, zero hardcoded user paths, and MCP bridge regression tests).
2. Verify all `./references/*.md` links resolve with zero broken paths.
3. Check `~/.gemini/config/skills/` for loose duplicates that shadow or duplicate `dev-core`.
4. Prune any reference playbook that has become obsolete or superseded by newer standards.
