# Modern Full-Stack Testing Strategy (2025/2026)

Balanced, fast, flake-free testing architecture using Vitest, Testcontainers, Playwright, and automated Core Web Vitals CI gates.

## 1. The Balanced Testing Pyramid
- **Unit Tests (Fast, Sub-Second)**: Pure domain logic, state machines, validators, formatters, and capability helpers (Vitest / Pytest / JUnit).
- **Integration & API Tests (The Thick Middle — Highest ROI)**:
  - Backend routes tested against **real PostgreSQL / Redis via Testcontainers** with per-worker schema isolation (never mock SQL engines — mocks hide index, constraint, RLS, and query bugs).
  - UI component tests run in **Vitest Browser Mode** (real browser engine via Playwright provider instead of simulated JSDOM) to catch real CSS/layout/event bugs.
- **E2E & Performance Gates (Top — Critical Journeys Only)**: Auth, checkout, primary CRUD, and multi-step flows via **Playwright** with CI sharding.

## 2. Playwright Production Best Practices
- **Resilient Semantic Locators**: Always prefer `page.getByRole()`, `page.getByLabel()`, `page.getByText()` — never brittle CSS/XPath chains.
- **Auth Reuse**: Save logged-in sessions via `storageState` once per suite instead of logging in through the UI before every test.
- **Auto-Waiting Only**: Never use `page.waitForTimeout(3000)` — rely on Playwright's auto-waiting assertions (`await expect(locator).toBeVisible()`).

## 3. Automated Core Web Vitals (CWV) CI Gate in Playwright
Catch mobile performance regressions before production using CDP CPU throttling + mobile viewports:
```ts
import { test, expect } from "@playwright/test";

test("critical route meets mobile Core Web Vitals budgets", async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.setViewportSize({ width: 390, height: 844 });

  await page.goto("/dashboard", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /menu/i }).tap();

  const vitals = await page.evaluate(() => (window as any).__vitals);
  expect(vitals.lcp).toBeLessThan(2500); // Good LCP < 2.5s
  expect(vitals.inp).toBeLessThan(200);  // Good INP < 200ms
  expect(vitals.cls).toBeLessThan(0.1);  // Good CLS < 0.1
});
```

## 4. Mobile & Anti-Flakiness Discipline
- **Android**: Unit tests (`./gradlew testDebugUnitTest`), build verification (`./gradlew assembleDebug`), and live emulator smoke checks via `adb install -r` + `uiautomator dump` + `content query`.
- **Zero Flakiness Rules**: Freeze clocks with fake timers, seed deterministic fixtures per test, isolate DB schemas per worker, and mock only uncontrollable 3rd-party external HTTP APIs (MSW / WireMock).
