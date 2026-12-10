---
name: code-optimization
description: >-
  Full-stack code optimization, simplification, refactoring, code review, and
  OWASP security review. Use when auditing or refactoring existing code,
  removing dead or duplicated logic/styles, reviewing PRs/diffs, hardening
  security (Web, API, Mobile, DB), or tuning performance while strictly
  preserving functionality.
---

# Code Optimization, Review & Security Shield

A rigorous, evidence-based methodology for auditing, refactoring, reviewing, and securing full-stack codebases with zero functional regression.

## 1. Core Principles
1. **Strictly Objective**: Challenge risky or unnecessary changes with technical evidence. Never speculate — inspect source code first.
2. **Zero Functional Regression**: Deliver identical capability with less complexity, preserving all i18n/translation keys, accessibility, and edge cases.
3. **DRY First**: Reuse existing shared components, design tokens, and utilities before creating new ones.
4. **Security by Default**: Every refactor or review must strengthen boundary validation, server-side AuthZ, sanitization, idempotency, and PII/secret hygiene.
5. **Discuss & Plan First**: Present findings and proposed edits in plain language and wait for confirmation before modifying code.
6. **Evidence Before Assertions**: Prove dead code with repo-wide call-site searches (`grep -rn`) and verify every change with fresh lint, build, and test runs.

## 2. The 5-Phase Protocol
1. **Audit & Callers Map**: Trace call sites, schemas, and coupled imports.
2. **Interrogation Matrix**: Tag candidates `[DEAD]`, `[DUPLICATE_UI]`, `[DUPLICATE_LOGIC]`, `[REDUNDANT_CHECK]`, `[COMPLEXITY]`, `[PERF_RISK]`, `[SECURITY_RISK]`.
3. **Discuss & Plan First**: Summarize current state, action items, caller-safety proof, and expected impact. Wait for approval.
4. **Surgical Refactor**: Extract pure helpers, replace nested ternaries with lookup maps, consolidate repeated styles/tokens, harden security gates.
5. **Verify**: Run linter, typecheck, build, and test suite; inspect `git diff`.

## 3. On-Demand References (Read Only What Applies)
- [Full-Stack OWASP Security Shield (Top 10, API, ASVS 5.0)](./references/security-shield.md)
- [Staff Code Review Rubric (Google Practices & P0–P3)](./references/code-review-rubric.md)
- [Cross-Stack Refactoring & DRY Patterns](./references/patterns.md)
- [Web, Mobile & Backend Performance Tuning](./references/performance-tuning.md)
