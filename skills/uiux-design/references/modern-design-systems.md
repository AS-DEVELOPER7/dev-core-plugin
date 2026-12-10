# Modern Design Systems (Hierarchy, Rhythm, Copy & States)

Shared visual composition, layout hierarchy, and copy craft combining **Bento architecture** and [58 Rules for Stunning & Effective UI Design](https://uxdesign.cc/58-rules-for-stunning-and-effective-user-interface-design-ea4b93f931f6). *(Apple Liquid Glass & progress selection live in `apple-hig.md`; browser form/URL mechanics in `web-interface-craft.md`; focus/DOM order in `mobile-rtl-accessibility.md`.)*

## 1. Visual Hierarchy, Essentialism & Layout Rhythm
- **One Focal Point & Essentialism**: Every screen or section needs **one dominant focal point**. Strip decorative clutter—every border, icon, badge, and divider must earn its place; use **progressive disclosure** for advanced options.
- **Familiarity Before Novelty**: Introduce visual polish without breaking established navigation or interaction mental models. Match scanning rhythm to content density (**F-pattern** for text/lists/dashboards, **Z-pattern** for focused landing/hero views).
- **8pt Spacing Rhythm & Gestalt Proximity**: Default to an **8pt spacing scale** (`4 / 8 / 12 / 16 / 24 / 32 / 48 / 64px` with native/a11y exceptions). Keep tighter gaps *inside* related groups (label + input) and generously wider gaps *between* unrelated blocks; embrace negative space.
- **Bento Grids**: Use asymmetric Bento cards (`grid-template-columns: repeat(12, minmax(0, 1fr))`, uniform `16–24px` gutters, concentric nested radii) that collapse cleanly to 2-column tablet and 1-column mobile without clipping.
- **Enterprise SaaS vs Consumer**: *SaaS* favors crisp hairline dividers, split-pane master-detail density, and semantic status badges; *Consumer* favors generous whitespace, restrained chrome, and bold editorial staging.

## 2. Typography & Resilient Text Craft
- **Constrained Scale & Families**: Limit projects to **1–2 font families** (load a single variable `.woff2` on Web; prefer system fonts on native apps) and a disciplined **6–8 step type scale** (`clamp()` fluid sizing on Web, Dynamic Type on Apple):
  ```css
  :root {
    --text-display: clamp(2.25rem, 1.5rem + 3vw, 4.25rem);
    --text-heading: clamp(1.375rem, 1.1rem + 1.2vw, 2rem);
    --text-body: clamp(1rem, 0.95rem + 0.2vw, 1.0625rem);
  }
  ```
- **Legibility & Stability**: Default to body ≥ `16px` desktop, weight **≥ 400** (headings `500–600`, respecting native/a11y exceptions), tight display leading (`1.1`, `-0.025em` tracking), comfortable body leading (`1.5–1.65`), `text-wrap: balance` on headings (no widows/orphans), and `font-variant-numeric: tabular-nums` for numbers/prices/tables.
- **No Weight Shift on Interaction**: Never change `font-weight` on hover/active/selected states—it causes horizontal jitter.
- **Graceful Overflow**: Truncate/clamp extreme user strings (`text-overflow: ellipsis` / `line-clamp`) cleanly, but **never** truncate essential instructions, labels, or error messages.

## 3. Buttons, Custom Forms & Actionable Copy
- **Explicit Button Hierarchy**: One **Primary** solid brand CTA per section; **Secondary** outlined/tinted; **Ghost** for tertiary actions; **Destructive** (semantic danger tint + confirmation) for irreversible actions.
- **Vertical Custom Forms**: Stack custom forms in a **single vertical column** with visible labels above inputs and **smart defaults** (pre-selected sensible options) to minimize friction. *(Preserve idiomatic native `Form` layouts on Apple platforms.)*
- **Actionable Copy & Micro-Signals**:
  - Use explicit verb-object labels (**"Save API Key"**, **"Delete Project"**) — never generic *"Submit"* or *"OK"*.
  - Append ellipsis `…` to actions that open a follow-up dialog or run asynchronously (**"Rename…"**, **"Saving…"**).
  - Prefer concise **inline helper text** over hidden tooltips (reserve tooltips for secondary clarification only).

## 4. The 5 Mandatory Component States
Every interactive or data-driven view MUST handle all 5 states:
1. **Default**: Clear primary vs secondary visual hierarchy.
2. **Hover / Focus / Active**: Immediate micro-tint/elevation, unobstructed focus indicator (`mobile-rtl-accessibility.md`), tactile press (`scale(0.97)`).
3. **Loading**: Geometry-matched skeleton (zero CLS) or HIG-appropriate determinate/contextual progress (`apple-hig.md`).
4. **Empty**: Concise explanation + clean icon + single primary CTA.
5. **Error**: Non-blocking inline error with human copy + 1-click Retry.
