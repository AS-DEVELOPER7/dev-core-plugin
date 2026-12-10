---
name: uiux-design
description: >-
  Current-era UI/UX design system for Web, Mobile, and Apple platforms (React,
  Next.js, React Native, Expo, iOS, iPadOS, macOS, SwiftUI, Android Compose).
  Use when designing or polishing interfaces, Apple HIG / Liquid Glass, Vercel
  Web Interface Guidelines (forms, URL state, optimistic UI), visual hierarchy
  & 8pt rhythm, Bento grids, OKLCH & vibrancy tokens, scroll/spring animations,
  Spline/Three.js 3D, WCAG 2.2 / Dynamic Type accessibility, or LTR/RTL polish.
---

# UI/UX Design System — Web, Mobile & Apple HIG Craft

Build cohesive, accessible, 60/120fps interfaces with crisp visual hierarchy, resilient browser/native interactions, semantic tokens, and zero style duplication.

## 1. Non-Negotiable UI/UX Gates
1. **Platform-First & DRY Tokens**: Identify target platform(s), deployment target, and existing shared components/tokens before authoring UI. Prefer native controls; never copy-paste utility bloat or magic hex colors, and never force Apple Liquid Glass onto Android Material apps.
2. **Hierarchy, Copy & 5 Component States**: Enforce one focal point per section, 8pt rhythm, clear button hierarchy, actionable copy, and all 5 states (**Default**, **Hover/Focus/Active**, **Loading**, **Empty**, **Error**) per `modern-design-systems.md`.
3. **Platform Mechanics (Load Only What Applies)**:
   - *Web apps/forms*: Apply URL state, optimistic rollback, duplicate-submit locks, native `<form>`/paste/zoom/≥16px mobile input craft, and zero-CLS rendering (`web-interface-craft.md`).
   - *Apple-native / Liquid Glass*: Enforce strict control-vs-content glass separation, concentric radii, navigation/modality roles, progress selection, and semantic haptics (`apple-hig.md`).
4. **Adaptive Appearance, Motion & Accessibility**: Use semantic Light/Dark/Increased Contrast tokens + `color-scheme` (`color-grading-tokens.md`), forbid `transition: all` (`animations-scroll.md`), and verify focus, Dynamic Type/200% zoom, system overrides (**Reduce Transparency**, **Increase Contrast**, **Reduce Motion**), Safe Areas, `Intl`, and RTL via `mobile-rtl-accessibility.md`.

## 2. Pre-Flight Checklist
- [ ] Identified platform(s), OS/browser fallbacks, and reused existing components/tokens?
- [ ] Clear focal point, spacing rhythm, button hierarchy, actionable copy, and all 5 states implemented?
- [ ] Web forms/URL state/optimistic rollback verified (`web-interface-craft.md`) or Apple HIG glass/concentric/modality rules verified (`apple-hig.md`)?
- [ ] Appearance tokens, focus rings, system overrides, Dynamic Type/zoom, targets, and RTL verified?
- [ ] Motion avoids `transition: all` and stays on compositor/UI thread?

## 3. On-Demand References (Read Only What Applies)
- [Web Interface Craft (Vercel: URL State, Forms, Optimistic UI, Zero-CLS)](./references/web-interface-craft.md)
- [Apple Human Interface Guidelines (Liquid Glass, Concentricity, Patterns, SwiftUI)](./references/apple-hig.md)
- [Modern Design Systems (58 UI Rules, Hierarchy, Bento, Copy & 5 States)](./references/modern-design-systems.md)
- [OKLCH Color Grading, Vibrancy & Adaptive Tokens](./references/color-grading-tokens.md)
- [Scroll-Driven, Parallax & Spring Animations](./references/animations-scroll.md)
- [Interactive 3D & WebGL (Spline & React Three Fiber)](./references/interactive-3d-media.md)
- [Mobile Ergonomics, WCAG 2.2, Dynamic Type, Overrides, Intl & RTL](./references/mobile-rtl-accessibility.md)
