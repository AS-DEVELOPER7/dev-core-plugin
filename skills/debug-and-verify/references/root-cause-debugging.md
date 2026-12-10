# Root-Cause Debugging Playbooks (Backend, Web, Mobile, Async)

Systematic isolation checklists to find the exact root cause quickly instead of shotgun-patching symptoms.

## 1. Universal Scientific Method
1. **Reproduce deterministically**: Capture exact input, env, user state, and stack trace.
2. **Form 1–2 falsifiable hypotheses** from actual evidence (logs, traces, DB state, git blame).
3. **Bisect / Isolate**: Binary-search code paths, feature flags, or commits (`git bisect`) until a single failing invariant is proven.
4. **Fix the cause, not the symptom**: Avoid silent `try/catch` swallowing, arbitrary `setTimeout`/`sleep` hacks, or broad null-coalescing masks.

## 2. Backend & Database Failure Playbook
- **5xx / Unexpected Crashes**: Check `trace_id` across structured logs → inspect boundary payload validation → check unhandled promise rejections / null dereferences.
- **Timeouts / Pool Exhaustion**: Inspect active DB locks (`pg_stat_activity`, `pg_locks`), missing indexes (`EXPLAIN ANALYZE`), HTTP calls accidentally running inside an open DB transaction, or unclosed connections.
- **Deadlocks / Race Conditions**: Check inconsistent lock acquisition order across transactions; verify optimistic locking (`version`) or `SELECT ... FOR UPDATE SKIP LOCKED`; verify idempotency keys on retries.

## 3. Frontend & Web Failure Playbook
- **Hydration Mismatch (Next.js/SSR)**: Check non-deterministic renders (`Date.now()`, `Math.random()`, `window`/`localStorage` read during render, locale-dependent formatting without fixed timezone).
- **Stale Closures / Infinite Effects**: Inspect `useEffect`/`useCallback` dependency arrays, missing `AbortController` cleanup on async fetches (out-of-order response overwriting newer state), or object/array literals recreated every render.
- **Layout Shift / Visual Glitches**: Inspect missing image dimensions, late web-font swap, unreserved skeleton heights, or z-index stacking context traps (`transform`/`backdrop-filter` creates a new stacking context).

## 4. Mobile Failure Playbook (Android Kotlin & React Native)
- **Android Crashes / ANRs**: Capture `adb logcat -d *:E`, check main-thread disk/network/Geocoder work (move to `Dispatchers.IO`), lifecycle leaks (unregistered listeners, background thread updating destroyed Activity), runtime permissions, or missing R8/ProGuard keep rules in release builds.
- **Emulator / Device Verification**: Inspect live UI hierarchy via `adb shell uiautomator dump`, verify SQLite state via `run-as <pkg>`, and check system providers (`content query`) directly.
- **React Native**: Check Metro cache staleness, native module linking after dependency upgrades, and worklet `'worklet'` directive errors in Reanimated.
