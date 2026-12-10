# Web, Mobile & Backend Performance Tuning

Measure first, optimize verified bottlenecks, and enforce objective latency/frame-rate budgets.

## 1. Web — Core Web Vitals Budgets (CI & Production)
- **LCP (Largest Contentful Paint) < 2.5s**: Preload hero image (`fetchPriority="high"`), serve AVIF/WebP with explicit `width`/`height`, eliminate render-blocking CSS/JS, stream SSR where possible.
- **INP (Interaction to Next Paint) < 200ms** *(replaced FID)*: Break up long main-thread tasks (> 50ms), defer non-urgent work with `startTransition` / `requestIdleCallback`, avoid layout thrashing (batch DOM reads before writes).
- **CLS (Cumulative Layout Shift) < 0.1**: Reserve explicit aspect ratios/heights for media, skeletons, and async banners; use `font-display: swap` + metric-matched fallback fonts.
- **React/Next.js Hygiene**:
  - Dynamic-import heavy dialogs, charts, rich editors, and 3D canvases (`next/dynamic` / `React.lazy`).
  - Subscribe to narrow state slices (`useStore((s) => s.activeId)`), never entire root stores.
  - Virtualize lists/tables > 50–100 rows (`@tanstack/react-virtual`).
  - Don't wrap trivial primitives in `useMemo`; wrap callbacks only when passed to memoized children or effect deps.

## 2. Mobile — 60/120fps Ergonomics
- **React Native / Expo**:
  - Run gestures and animations on the native UI thread via **Reanimated Worklets** — never drive animations over the JS bridge.
  - Replace `FlatList` with Shopify **`FlashList`** for lists > 50 items with `estimatedItemSize`.
  - Dispose event listeners, timers, `AbortController`s, and image caches on unmount.
- **Android (Kotlin / Jetpack Compose)**:
  - Use **`derivedStateOf`** for scroll-derived UI toggles so composables don't recompose on every raw scroll pixel.
  - Always pass stable, unique **`key`** parameters to `LazyColumn`/`LazyRow` items and immutable models (`@Immutable`/`@Stable`).
  - Profile recompositions with Compose Compiler Metrics; run DB/network/Geocoder work on `Dispatchers.IO` inside `lifecycleScope` (auto-cancelled on destroy, never raw unmanaged `Thread {}`).

## 3. Backend & Data Layer
- **Connection Pooling**: Bound DB pools appropriately (PgBouncer / RDS Proxy for serverless); never open a new DB connection per request.
- **Eliminate N+1 & Over-Fetching**: Select only needed columns; batch related lookups (`IN` / `ANY` / DataLoader); inspect slow queries with `EXPLAIN (ANALYZE, BUFFERS)`.
- **Streaming & Compression**: Stream large CSV/JSON exports and file downloads instead of buffering whole payloads in RAM; enable Brotli/Gzip at the edge.
- **Async Offloading**: Move emails, PDF generation, webhooks, and AI calls out of the HTTP request path onto background queues.
