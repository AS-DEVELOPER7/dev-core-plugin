# Verification Gates & Pre-Release Checklist

Strict evidence rules to eliminate false completion claims and silent regressions.

## 1. Claim-to-Evidence Mapping
| Claim | Required Fresh Evidence | Insufficient (Reject) |
| :--- | :--- | :--- |
| **Tests pass** | Full test command output: exit code `0`, `0 failed` | Previous run, "should pass", partial filter |
| **Build succeeds** | Full build command (`assembleDebug`, `next build`, `tsc --noEmit`): exit code `0` | Linter only, "looks clean" |
| **Bug fixed** | Original repro passes + regression test verified red → green | Code edited, assumed fixed |
| **i18n / RTL complete** | Parity script (`0` missing keys across locales) + RTL layout check | Translated only 1 screen |
| **Subagent done** | Inspected actual `git diff` + verified build/tests | Trusting subagent summary blindly |

## 2. Red-Green Regression Protocol
For every bug fix:
1. Write (or run) a minimal test/repro that **fails** against the buggy code (proving it catches the bug).
2. Apply the minimal root-cause fix.
3. Re-run the test + full suite and verify **pass** (exit code `0`).

## 3. Pre-Release Diff Hygiene Audit
Before finalizing any PR or release:
- Inspect `git diff --stat` and `git diff` for accidental debug logs (`console.log`), commented-out dead code, hardcoded secrets/tokens, or unintended file edits.
- Confirm all new env vars are documented in `.env.example`.
- Confirm DB migrations are additive / Expand-Contract safe for rolling deploys.
- Confirm EN/AR (or all supported locales) have 100% key parity.
