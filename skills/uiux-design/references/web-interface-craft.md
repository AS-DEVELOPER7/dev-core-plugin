# Web Interface Craft & Browser Mechanics

Actionable browser engineering rules distilled from [Vercel Web Interface Guidelines](https://vercel.com/design/guidelines) for resilient, fast, native-feeling web apps. *(Shared visual/copy principles live in `modern-design-systems.md`; focus, DOM order, `Intl`, and WCAG rules live in `mobile-rtl-accessibility.md`.)*

## 1. URL as State & Navigation Integrity
- **Persist Shareable UI State in the URL**: Store active filters, search queries, tabs, sort order, pagination, and view modes in URL search params (e.g., `nuqs` in React/Next.js) so deep links, hard refreshes, and browser Back/Forward buttons work seamlessly.
- **URL Hygiene**: Never put secrets, PII, or transient keystroke drafts into URL parameters; debounce search query URL updates cleanly (`replaceState` for keystrokes, `pushState` for discrete tab/filter switches).

## 2. Optimistic UI & Async Mutation Safety
- **Optimistic Updates with Rollback**: For high-probability mutations (toggles, likes, reorders, quick edits), update UI immediately and reconcile asynchronously. If the server fails, **roll back cleanly** and surface an inline error or explicit Undo action.
- **Prevent Duplicate Submissions**: Guard submit buttons/handlers with an in-flight lock (`disabled` or `aria-disabled="true"` + guard in handler) on submit. **Preserve the button’s label** while showing a compact spinner/status (e.g., *"Saving..."*) so layout width doesn't jump.

## 3. Web Form Mechanics & Input Ergonomics
- **Native `<form>` Semantics**: Always wrap inputs and submit actions in a real `<form>` so `Enter` submits naturally and browser autofill triggers cleanly.
- **Label Association**: Bind every `<label htmlFor="...">` to its input so clicking the label focuses the control; prefer explicit visible labels above custom inputs rather than placeholder-only labels.
- **Correct Types & `autocomplete`**: Use semantic `type` (`email`, `tel`, `url`, `search`, `password`), `inputMode`, and standard `autocomplete` tokens (`email`, `username`, `current-password`, `new-password`, `one-time-code`, `street-address`).
- **Never Break User Tools**:
  - **Never block paste** (`onPaste` preventDefault) on password, confirmation, or OTP inputs — it breaks password managers.
  - **Never disable browser pinch-to-zoom** (`user-scalable=no` / `maximum-scale=1` is forbidden).
- **Prevent iOS Safari Auto-Zoom**: Keep `<input>`, `<textarea>`, and `<select>` font sizes **≥ 16px (`1rem`)** on mobile viewports so iOS Safari does not aggressively zoom/pan on focus.
- **Adjacent Inline Errors**: Render field validation errors directly adjacent to the offending input (`aria-describedby` + `aria-invalid="true"`), focus the first invalid field on failed submit, and clear errors as soon as the field becomes valid.
- **Safe Auto-Formatting**: Input formatters (phone numbers, cards, currency) MUST preserve caret position, IME composition (`compositionstart`/`compositionend`), paste, and native Undo (`Cmd/Ctrl+Z`).
- **Hydration-Safe Inputs**: Never overwrite user keystrokes typed before React hydration finishes; avoid mismatching SSR/CSR default values.

## 4. Web Rendering, Layout Stability & Performance
- **Zero Image CLS**: Always set explicit `width` and `height` (or `aspect-ratio`) on `<img>` and media containers; prioritize above-the-fold hero images (`priority` / `fetchPriority="high"`) and lazy-load below the fold.
- **Virtualize Long Collections**: Virtualize lists, tables, and dropdowns exceeding ~100–200 complex rows (`@tanstack/react-virtual` or equivalent) to keep DOM node count light and scroll frames locked at 60/120fps.
- **Flash-Free Startup**: Prevent theme/auth/layout flashes on hydration (inline blocking theme script or server cookie theme before first paint; geometry-matched skeletons for deferred regions).
- **Anti-Aliased Rendering**: Apply crisp web font smoothing (`-webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility;`) consistently on body text.
