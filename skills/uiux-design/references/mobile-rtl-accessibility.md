# Mobile Ergonomics, WCAG 2.2, Dynamic Type, Overrides & RTL

Single owner for keyboard/focus management, DOM reading order, system accessibility overrides, Dynamic Type / 200% zoom reflow, touch ergonomics, Safe Areas, RTL mirroring, and `Intl` localized formatting. *(Semantic haptics live in `apple-hig.md`.)*

## 1. System Accessibility Overrides (Always Override Aesthetics)
- **Reduce Transparency**: Replace translucent/blurred chrome with solid high-contrast surfaces:
  - *SwiftUI*: `@Environment(\.accessibilityReduceTransparency)` → swap glass/materials for solid system background.
  - *Web*: `@media (prefers-reduced-transparency: reduce)` + `@supports not (backdrop-filter: blur(1px))` → solid `var(--bg-card)` + `1px solid var(--border-subtle)`.
  - *React Native*: `AccessibilityInfo.isReduceTransparencyEnabled()` → solid surface fallback.
- **Increase Contrast**: Strengthen borders, dividers, and secondary labels (`color-grading-tokens.md`) via SwiftUI `@Environment(\.colorSchemeContrast) == .increased` or Web `@media (prefers-contrast: more)`.
- **Reduce Motion**: Disable parallax, scroll reveals, and refraction highlights; substitute quick cross-fades or instant state changes via SwiftUI `@Environment(\.accessibilityReduceMotion)`, Web `@media (prefers-reduced-motion: reduce)` / `useReducedMotion()`, RN `AccessibilityInfo.isReduceMotionEnabled()`, and Android `Settings.Global.ANIMATOR_DURATION_SCALE`.

## 2. Dynamic Type & 200% Zoom Reflow
- **Apple / SwiftUI**: Use semantic text styles (`.body`, `.headline`, `.title2`, `.caption`) and `@ScaledMetric` for custom spacing/icons; never fix container heights around scaling text. Reflow horizontal rows into vertical stacks when `dynamicTypeSize.isAccessibilitySize`.
- **Web**: Use `rem` typography and fluid containers so **200% browser zoom** reflows cleanly with zero horizontal scroll or clipped text.
- **React Native / Android**: Keep `allowFontScaling={true}` (never disable globally) and use `sp` on Android.

## 3. Keyboard, Focus Management & WCAG 2.2 Criteria
- **Focus Visibility & Grouping**: Never strip outlines without replacement. Prefer `:focus-visible` (and `:focus-within` for composite inputs/groups) so keyboard focus is unmistakably clear without noisy mouse rings:
  ```css
  :focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
  ```
- **SC 2.4.11 / 2.4.12 Focus Not Obscured**: Sticky headers, floating glass toolbars, and bottom sheets must never cover the focused element (`scroll-margin-top` on focusable anchors/inputs).
- **Modal-Only Focus Trapping & Restoration**: Trap keyboard focus strictly inside open modal dialogs/sheets, close on `Escape`, and restore focus to the triggering element on dismiss (WAI-ARIA authoring patterns).
- **DOM Reading Order & Semantics**: Keep DOM source order aligned with visual reading order (especially in CSS Grid / Bento layouts). Use native `<button>`, `<a href>`, `<dialog>`, `aria-label` on icon-only controls, and VoiceOver/TalkBack labels.
- **SC 2.5.8 Target Size**: ≥ **24×24 CSS px** Web baseline (recommended **40–44px** on touch web); **44×44pt (iOS)** and **48×48dp (Android)** native minimum.
- **SC 2.5.7 Dragging Movements & SC 3.3.7 Redundant Entry**: Provide single-pointer/tap alternatives (`+/-` buttons, menus) for every drag/swipe gesture, and never re-ask data already entered in the same flow.

## 4. Mobile Ergonomics & Safe Areas
- **Thumb Zone**: Place primary CTAs, sheets, and frequent actions in the lower 40%; keep back nav, title, and compact secondary controls on **one single top bar row**.
- **Safe Area Insets**:
  - *Web/PWA*: `env(safe-area-inset-top)` / `env(safe-area-inset-bottom)`.
  - *SwiftUI*: Respect safe areas on controls; use `.ignoresSafeArea()` only for edge-to-edge backgrounds/media.
  - *React Native*: `SafeAreaView` / `useSafeAreaInsets()`.
  - *Android*: `enableEdgeToEdge()` + `ViewCompat.setOnApplyWindowInsetsListener` consuming `systemBars() or displayCutout() or ime()`.

## 5. Multilingual, RTL (Arabic / Hebrew) & `Intl` Formatting
1. **Logical Spacing & Alignment Only**: CSS/Tailwind `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`; SwiftUI `.leading`/`.trailing`; Android `paddingStart`/`paddingEnd`, `android:supportsRtl="true"`, and `AppCompatDelegate.setApplicationLocales(...)` + `locales_config.xml`.
2. **Direction-Aware Iconography**:
   - **Flip in RTL** (`flipsForRightToLeftLayoutDirection`, `autoMirrored="true"`, `rtl:rotate-180`): Back/forward arrows, chevrons, breadcrumb carets, indent/list icons.
   - **Do NOT Flip in RTL**: Checkmarks, close `X`, search magnifying glass, media Play/Pause/Stop, clocks, brand logos.
3. **Expansion & Native Localization**: Allow **25–35% expansion** for Arabic/German/French strings (`min-width` + fluid wrapping, never fixed pixel widths). Format dates, times, numbers, and currencies via native locale APIs (`Intl.DateTimeFormat`, `Intl.NumberFormat`, Swift `FormatStyle`, Android `DateFormat`/`NumberFormat`) and localize separators (`", "` vs `"، "`).
