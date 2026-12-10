---
name: debug-and-verify
description: >-
  Root-cause debugging, full-stack testing strategy, and strict
  evidence-before-completion verification. Use when investigating bugs, flaky
  tests, crashes, performance regressions, writing unit/integration/E2E tests,
  or before claiming any fix, build, or test passes.
---

# Debug & Verify — Root-Cause & Evidence Gate

Never guess a fix and never claim success without fresh command proof.

## 1. The Iron Law (Verification Gate)
```text
NO COMPLETION CLAIMS WITHOUT FRESH VERIFICATION EVIDENCE
```
Before stating something is fixed, passing, or complete:
1. **Identify** the exact command that proves the claim (build, lint, typecheck, test suite, or live device/emulator check).
2. **Run** the full command fresh after your final edit.
3. **Read** the complete output, exit code, and failure counts.
4. **Report** the exact verified result — never extrapolate or say "should pass".

## 2. 4-Step Root-Cause Debugging Protocol
1. **Reproduce**: Trigger the exact failure deterministically (minimal test, curl, or ADB step).
2. **Isolate**: Narrow down with binary search, logs, stack traces, or call-site inspection until the single root cause is proven — never patch symptoms.
3. **Minimal Fix**: Apply the smallest clean fix that resolves the root cause without breaking adjacent invariants.
4. **Regression Guard**: Verify the original symptom passes AND add/run a regression test (red → green) so it cannot silently return.

## 3. On-Demand References (Read Only What Applies)
- [Root-Cause Debugging Playbooks (Backend, Web, Mobile, Async)](./references/root-cause-debugging.md)
- [Modern Testing Strategy (Vitest, Testcontainers, Playwright CWV)](./references/testing-strategy.md)
- [Verification Gates & Pre-Release Checklist](./references/verification-gates.md)
