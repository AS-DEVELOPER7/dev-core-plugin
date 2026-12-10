# Apple Human Interface Guidelines (HIG) Playbook

Apple-specific rules from the [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines) (Liquid Glass era, verified 2026) for **iOS, iPadOS, macOS, SwiftUI**, and HIG-inspired **Web / React Native**. Do **not** force Apple Liquid Glass onto Android Material apps. *(Appearance tokens live in `color-grading-tokens.md`; Dynamic Type & accessibility overrides in `mobile-rtl-accessibility.md`; shared hierarchy/copy in `modern-design-systems.md`.)*

## 1. Liquid Glass Material Discipline
- **Control vs Content Layer Separation**: Apply Liquid Glass **only** on floating **navigation & controls** (tab bars, sidebars, toolbars, popovers, transient active toggles/sliders). **Never** use Liquid Glass on content backgrounds, cards, lists, or media canvases, and **never stack glass on glass**.
- **Variants**: Use `Regular` (default, adapts blur/luminosity for legibility) over scrolling content; use `Clear` only over rich media and pair with a ~30–35% dark dimming scrim on bright backgrounds (project legibility policy).
- **Scroll Edge Effects**: Prefer automatic `scrollEdgeEffectStyle` (remove opaque custom bar backgrounds so native glass renders); override to `.soft` or `.hard` only when optical separation fails.
- **Fluid Morphing**: Group related floating glass controls in a shared container (`GlassEffectContainer` / `glassEffectID`) so capsules merge and morph seamlessly across layout transitions (e.g., iPad tab bar ↔ sidebar).

## 2. Edge-to-Edge Canvas & Concentric Geometry
- **Expansive Content**: Extend content edge-to-edge beneath floating chrome/sidebars using background extension effects; keep navigation chrome neutral.
- **Concentric Corner Radii**: Nested shapes must share a center with their parent container or device bezel — SwiftUI `ConcentricRectangle` + `.containerShape(...)`, or Web/RN `R_inner = max(0, R_outer - padding)`.

## 3. Apple Typography & SF Symbols
- **System Typefaces**: Use **SF Pro** (UI), **New York** (editorial), and **SF Mono** (code/tabular) on Apple platforms (use platform/project fonts on Web/Android).
- **SF Symbols**: Optically align symbol scale/weight with text; pick intentionally among the 4 rendering modes: *Monochrome*, *Hierarchical* (opacity depth), *Palette* (2–3 custom layer colors), or *Multicolor* (semantic accents).

## 4. Navigation, Modality, Progress & Haptics
- **Tab Bar vs Sidebar vs Toolbar**: **Tab Bars** switch top-level sections only (preserve each tab’s stack; never trigger actions; adapt to **Sidebar** on wide screens). **Toolbars** hold contextual actions for the current view.
- **Modality (Sparing)**: Use **Sheets** (with detents like `.medium`/`.large`) for self-contained tasks preserving parent context, **Popovers** for anchored wide-screen controls, and **Alerts** strictly for critical errors/confirmations. Always provide clear cancel/dismiss (`Escape`).
- **Onboarding**: Concise, skippable, immediate value — no launch rating prompts or legal walls; request permissions in context.
- **Progress Selection**: **Determinate** bar/ring when measurable; **Indeterminate** spinner or matched skeleton when unknown; truthful stage-specific copy (*"Validating schema..."*) for long/AI tasks.
- **Semantic Haptics**: Supplement—never replace—visible feedback: selection tick (tabs/pickers), light impact (toggles/snaps), notification (`success` / `warning` / `error`) for outcomes.

## 5. Cross-Platform Mapping & Availability Fallbacks
| HIG Concept | SwiftUI (Apple Native) | Web / CSS / React | React Native / Expo |
| :--- | :--- | :--- | :--- |
| **Liquid Glass** | `.glassEffect(.regular/.clear)` + `GlassEffectContainer` | `backdrop-filter: blur(18px) saturate(160%)` + 1px hairline + scrim *(approx.)* | `expo-blur` / native module |
| **Glass Morph** | `glassEffectID(_:in:)` / `glassEffectUnion` | Scoped Framer Motion `layoutId` | Reanimated shared layout |
| **Concentricity** | `ConcentricRectangle` + `.containerShape` | `max(0px, calc(var(--r-outer) - var(--pad)))` | `Math.max(0, outerR - pad)` |
| **Nav & Modals** | `TabView` (sidebar-adaptable), `.toolbar`, `.sheet` | `<nav>` / sidebar, `role="toolbar"`, `<dialog>` | Native tabs/drawer + sheet |
| **Haptics** | `.sensoryFeedback(...)` / `UIImpactFeedbackGenerator` | Visual/micro-motion fallback | `expo-haptics` (no-op fallback) |

- **Availability Guardrails**: Gate new SwiftUI glass/concentric APIs with `#available` (fall back to `.ultraThinMaterial` / rounded rects on older OS); on Web gate blur with `@supports (backdrop-filter: blur(1px))` and honor Reduce Transparency solid fallbacks (`mobile-rtl-accessibility.md`).
- **Sources**: [Materials](https://developer.apple.com/design/human-interface-guidelines/materials) · [Layout](https://developer.apple.com/design/human-interface-guidelines/layout) · [Scroll Views](https://developer.apple.com/design/human-interface-guidelines/scroll-views) · [Modality](https://developer.apple.com/design/human-interface-guidelines/modality)
